// 반(room)마다 작은 SQLite DB를 함수 메모리에 두고, 바뀐 행만 Firestore에 저장한다.
// - 서버 코드(app/api/core.ts)는 Cloudflare D1 때와 같은 SQL을 그대로 쓴다.
// - Firestore: rooms/{반}/rows/{표_rowid} = {t:표, r:rowid, d:{열:값}}
//   반을 처음 열 때만 rows를 한 번 읽어 오고, 그 뒤로는 바뀐 행만 쓴다(읽기 비용 거의 없음).
// - 함수 인스턴스는 1개(maxInstances:1)로 두고, 같은 반 요청은 한 줄로 세워 차례로 처리한다.
// - 혹시 인스턴스가 잠깐 2개가 되어도 epoch 번호로 옛 데이터를 쓰거나 보여 주지 않게 막는다.
import initSqlJs from 'sql.js'
import type {Database,SqlJsStatic,SqlValue} from 'sql.js'
import type {Firestore} from 'firebase-admin/firestore'
import SCHEMA from '../../LOCAL-INIT.sql'

const TABLES=[...SCHEMA.matchAll(/CREATE TABLE `(\w+)`/g)].map(m=>m[1])
const EVICT_MS=30*60_000   // 30분 동안 안 쓴 반은 메모리에서 내림

let engine:Promise<SqlJsStatic>|undefined
const sql=()=>engine||=initSqlJs()

function blank(S:SqlJsStatic){
 const db=new S.Database()
 db.run('PRAGMA recursive_triggers=ON') // INSERT OR REPLACE로 지워지는 행도 기록되게
 db.exec(SCHEMA)
 db.run('CREATE TABLE _changes(tbl TEXT NOT NULL,rid INTEGER NOT NULL)')
 return db
}
function watch(db:Database){
 for(const t of TABLES)db.exec(
  `CREATE TRIGGER _i_${t} AFTER INSERT ON \`${t}\` BEGIN INSERT INTO _changes VALUES('${t}',NEW.rowid); END;`+
  `CREATE TRIGGER _u_${t} AFTER UPDATE ON \`${t}\` BEGIN INSERT INTO _changes VALUES('${t}',OLD.rowid); INSERT INTO _changes VALUES('${t}',NEW.rowid); END;`+
  `CREATE TRIGGER _d_${t} AFTER DELETE ON \`${t}\` BEGIN INSERT INTO _changes VALUES('${t}',OLD.rowid); END;`)
}
const rowsOf=(fs:Firestore,room:string)=>fs.collection('rooms').doc(room).collection('rows')

async function load(fs:Firestore,room:string){
 const db=blank(await sql())
 const snap=await rowsOf(fs,room).get()
 const rows=snap.docs.map(d=>d.data() as {t:string,r:number,d:Record<string,SqlValue>}).filter(x=>TABLES.includes(x.t)).sort((a,b)=>a.r-b.r)
 for(const {t,r,d} of rows){
  const cols=Object.keys(d).filter(c=>/^\w+$/.test(c))
  db.run(`INSERT INTO \`${t}\`(rowid${cols.map(c=>',`'+c+'`').join('')}) VALUES(?${',?'.repeat(cols.length)})`,[r,...cols.map(c=>d[c])])
 }
 watch(db)
 return db
}

const ME=crypto.randomUUID() // 이 함수 인스턴스의 이름
class Conflict extends Error{}
const metaOf=(fs:Firestore,room:string)=>fs.collection('rooms').doc(room)

// 이 인스턴스가 반을 맡는다는 표시(epoch)를 하나 올리고 새 번호를 받는다.
// 다른 인스턴스가 같은 반을 맡고 있었다면, 그쪽은 다음 요청에서 번호가 바뀐 걸 보고 다시 읽는다.
async function take(fs:Firestore,room:string){
 return fs.runTransaction(async tx=>{
  const m=await tx.get(metaOf(fs,room))
  const epoch=(m.get('epoch')||0)+1
  tx.set(metaOf(fs,room),{epoch,holder:ME},{merge:true})
  return epoch as number
 })
}

// 바뀐 행을 Firestore에 저장. 저장하는 순간에도 이 인스턴스가 반을 맡고 있는지(epoch) 확인한다.
async function flush(fs:Firestore,room:string,db:Database,epoch:number){
 const found=db.exec('SELECT DISTINCT tbl,rid FROM _changes')
 if(!found.length)return
 const writes:[string,number,Record<string,SqlValue>|null][]=[]
 for(const [t,r] of found[0].values as [string,number][]){
  const st=db.prepare(`SELECT * FROM \`${t}\` WHERE rowid=?`)
  st.bind([r]);writes.push([t,r,st.step()?st.getAsObject():null]);st.free()
 }
 if(writes.length>400)throw Error('too many changes')
 await fs.runTransaction(async tx=>{
  const m=await tx.get(metaOf(fs,room))
  if(m.get('epoch')!==epoch)throw new Conflict()
  for(const [t,r,row] of writes){
   const ref=rowsOf(fs,room).doc(t+'_'+r)
   if(row)tx.set(ref,{t,r,d:row});else tx.delete(ref)
   if(row&&t==='rooms')tx.set(metaOf(fs,room),{name:row.name,cap:row.cap,created:Date.now()},{merge:true})
   // 정원 QR(?g=정원id)로 어느 반인지 찾기 위한 색인
   if(row&&t==='gardens')tx.set(fs.collection('gardenIndex').doc(String(row.id)),{room})
  }
 })
}

type Entry={db:Database|null,epoch:number,used:number,busy:number,chain:Promise<unknown>}
const rooms=new Map<string,Entry>()

function evict(){
 const now=Date.now()
 for(const [id,e] of rooms)if(!e.busy&&now-e.used>EVICT_MS){e.db?.close();rooms.delete(id)}
}

// 같은 반 요청을 한 줄로 세워 실행하고, 바뀐 행을 Firestore에 저장한다.
// - 요청마다 반의 epoch를 한 번 읽어(읽기 1회) 다른 인스턴스가 맡았는지 확인 → 그렇다면 다시 읽어 옴
// - 저장 직전에도 epoch를 확인. 그사이 바뀌었으면 메모리 변경을 되돌리고, 다시 읽어서 한 번 더 실행
// - 없는 반(create가 아닌데 Firestore에 반이 없음)은 빈 임시 DB로 처리해 오류 문구만 돌려줌
export function withRoom<T>(fs:Firestore,room:string,fn:(db:Database)=>Promise<T>,opts:{create?:boolean}={}):Promise<T>{
 evict()
 let e=rooms.get(room)
 if(!e){e={db:null,epoch:0,used:0,busy:0,chain:Promise.resolve()};rooms.set(room,e)}
 const entry=e
 entry.busy++
 const job=entry.chain.then(async()=>{
  for(let attempt=0;;attempt++){
   const m=await metaOf(fs,room).get()
   if(!m.exists&&!opts.create){
    entry.db?.close();entry.db=null
    const db=await scratch();try{return await fn(db)}finally{db.close()}
   }
   if(!entry.db||m.get('epoch')!==entry.epoch){
    entry.db?.close();entry.db=null
    entry.epoch=await take(fs,room)
    entry.db=await load(fs,room)
   }
   entry.used=Date.now()
   const db=entry.db
   db.run('SAVEPOINT op')
   let out:T,failed:unknown=null
   try{out=await fn(db)}catch(err){failed=err}
   try{
    await flush(fs,room,db,entry.epoch)
    db.run('DELETE FROM _changes');db.run('RELEASE op')
   }catch(err){
    db.run('ROLLBACK TO op');db.run('RELEASE op')
    db.close();entry.db=null
    if(err instanceof Conflict&&attempt<2)continue
    throw err
   }
   if(failed)throw failed
   return out!
  }
 }).finally(()=>{entry.busy--})
 entry.chain=job.catch(()=>{})
 return job
}

// 빈 임시 DB: 잘못된 반 주소 등에서 서버 코드가 같은 오류 문구를 내도록
export async function scratch(){return blank(await sql())}

// Cloudflare D1과 같은 모양(prepare().bind().first/all/run, batch)으로 감싸기
export function d1(db:Database){
 const norm=(v:unknown[])=>v.map(x=>x===undefined?null:typeof x==='boolean'?+x:x) as SqlValue[]
 const stmt=(q:string,v:SqlValue[])=>{
  const exec=()=>{db.run(q,v);return {meta:{changes:db.getRowsModified()}}}
  return {
   async first(){const st=db.prepare(q);try{st.bind(v);return st.step()?st.getAsObject():null}finally{st.free()}},
   async all(){const st=db.prepare(q),results=[];try{st.bind(v);while(st.step())results.push(st.getAsObject())}finally{st.free()}return {results}},
   async run(){return exec()},
   exec
  }
 }
 return {
  prepare:(q:string)=>({bind:(...v:unknown[])=>stmt(q,norm(v))}),
  async batch(list:{exec:()=>{meta:{changes:number}}}[]){
   db.run('SAVEPOINT batch')
   try{const out=list.map(s=>s.exec());db.run('RELEASE batch');return out}
   catch(err){db.run('ROLLBACK TO batch');db.run('RELEASE batch');throw err}
  }
 }
}

// 학생이 올린 그림(배지) 보관: rooms/{반}/pictures/{id} = {b:바이트}
export function pictures(fs:Firestore,room:string){
 const doc=(key:string)=>fs.collection('rooms').doc(room).collection('pictures').doc(key.split('/').pop()!)
 return {
  async put(key:string,bytes:Uint8Array){await doc(key).set({b:Buffer.from(bytes)})},
  async get(key:string){
   const d=await doc(key).get();if(!d.exists)return null
   const b=d.get('b') as Buffer
   return {arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
  },
  async delete(key:string){await doc(key).delete()}
 }
}
