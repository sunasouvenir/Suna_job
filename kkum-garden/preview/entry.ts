// 브라우저 미리보기: 서버(app/api/core.ts)를 브라우저 안에서 돌린다.
// - fetch('/api') 를 가로채서 sql.js(SQLite)로 처리, 데이터는 이 브라우저(localStorage)에 저장
// - 아래쪽 '미리보기' 단추로 선생님/학생 기기를 번갈아 볼 수 있음
import {handle} from '../app/api/core'
import {d1} from '../functions/src/d1'
import SCHEMA from '../LOCAL-INIT.sql'
declare const initSqlJs:any
const W=window as any
const store=(()=>{const m=new Map<string,string>();return {
 get:(k:string)=>{try{return localStorage.getItem(k)}catch{return m.get(k)??null}},
 set:(k:string,v:string)=>{try{localStorage.setItem(k,v)}catch{m.set(k,v)}},
 del:(k:string)=>{try{localStorage.removeItem(k)}catch{m.delete(k)}}
}})()

// 역할(기기)마다 다른 기기 키
type Role='teacher'|'s1'|'s2'|'s3'
const names:Record<Role,string>={teacher:'선생님',s1:'학생 1',s2:'학생 2',s3:'학생 3'}
const roles:Record<Role,string>=JSON.parse(store.get('kk-roles')||'null')||Object.fromEntries((Object.keys(names) as Role[]).map(r=>[r,crypto.randomUUID()]))
store.set('kk-roles',JSON.stringify(roles))
let role=(store.get('kk-role') as Role)||'teacher'
if(!roles[role])role='teacher'
store.set('gardenID',roles[role])

// 주소창 대신 쓰는 ?r=반&show=1 (미리보기 화면은 주소를 바꿀 수 없어서)
const KK={
 search:store.get('kk-search')||'',
 go(q:string){store.set('kk-search',q.startsWith('?')||!q?q:'?'+q);location.reload()},
 role(r:Role){
  const p=new URLSearchParams(KK.search);p.delete('g')
  if(r==='teacher'&&p.has('r'))p.set('show','1');else p.delete('show')
  store.set('kk-role',r);store.set('gardenID',roles[r]);const s=p.toString();store.set('kk-search',s?'?'+s:'');location.reload()
 },
 reset(){for(const k of ['kk-db','kk-search','kk-role','kk-roles','gardenID'])store.del(k);
  try{for(const k of Object.keys(localStorage))if(/^garden-|^demoGarden|^classes|^kk-/.test(k))localStorage.removeItem(k)}catch{};location.reload()}
}
W.KK=KK

// 가짜 서버
let ready:Promise<any>|undefined
const toB64=(u:Uint8Array)=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s)}
async function open(){
 const SQL=await initSqlJs()
 const saved=store.get('kk-db')
 if(saved)try{return new SQL.Database(Uint8Array.from(atob(saved),c=>c.charCodeAt(0)))}catch{}
 const db=new SQL.Database();db.exec(SCHEMA);db.exec('CREATE TABLE _pictures(k TEXT PRIMARY KEY,b TEXT NOT NULL)');return db
}
const pictures=(db:any)=>({
 async put(k:string,u:Uint8Array){db.run('INSERT OR REPLACE INTO _pictures VALUES(?,?)',[k,toB64(u)])},
 async get(k:string){const r=db.exec('SELECT b FROM _pictures WHERE k=?',[k]);if(!r.length)return null;const u=Uint8Array.from(atob(r[0].values[0][0]),c=>c.charCodeAt(0));return {arrayBuffer:async()=>u.buffer}},
 async delete(k:string){db.run('DELETE FROM _pictures WHERE k=?',[k])}
})
let chain:Promise<unknown>=Promise.resolve()
const realFetch=W.fetch.bind(W)
W.fetch=(url:any,opts:any={})=>{
 if(String(url)!=='/api')return realFetch(url,opts)
 const job=chain.then(async()=>{
  const db=await (ready||=open())
  const before=db.exec('SELECT total_changes()')[0].values[0][0]
  let res:Response
  try{res=await handle(JSON.parse(opts.body||'{}'),{db:d1(db) as any,store:pictures(db) as any})}
  catch(e){console.error(e);res=Response.json({error:'미리보기 오류: '+(e as Error).message},{status:500})}
  if(db.exec('SELECT total_changes()')[0].values[0][0]!==before){try{store.set('kk-db',toB64(db.export()))}catch(e){console.warn('저장 공간이 모자라요',e)}}
  await new Promise(r=>setTimeout(r,60)) // 실제 서버처럼 아주 조금 기다림
  return res
 })
 chain=job.catch(()=>{})
 return job
}

// 아래쪽 미리보기 단추
addEventListener('DOMContentLoaded',()=>{
 const bar=document.createElement('div');bar.id='kkBar'
 const inRoom=new URLSearchParams(KK.search).has('r')
 bar.innerHTML='<button type="button" id="kkToggle" aria-expanded="false">미리보기 · '+names[role]+' ▾</button><div id="kkMenu" hidden>'+
  (inRoom?'<p>어느 기기로 볼까요?</p>'+(Object.keys(names) as Role[]).map(r=>'<button type="button" data-role="'+r+'"'+(r===role?' aria-current="true"':'')+'>'+names[r]+(r==='teacher'?' (반을 만든 기기)':'')+'</button>').join(''):'<p>먼저 \'수업용 QR\'로 반을 만들면 선생님·학생 기기를 번갈아 볼 수 있어요.</p>')+
  '<button type="button" data-reset>처음부터 다시</button><small>데이터는 이 브라우저에만 저장돼요.</small></div>'
 document.body.appendChild(bar)
 const menu=bar.querySelector('#kkMenu') as HTMLElement,tog=bar.querySelector('#kkToggle') as HTMLElement
 tog.onclick=()=>{menu.hidden=!menu.hidden;tog.setAttribute('aria-expanded',String(!menu.hidden))}
 bar.onclick=e=>{const b=(e.target as HTMLElement).closest('button');if(!b)return
  if(b.dataset.role)KK.role(b.dataset.role as Role)
  if(b.hasAttribute('data-reset')&&confirmReset())KK.reset()}
 let armed=false
 function confirmReset(){const b=bar.querySelector('[data-reset]') as HTMLElement;if(armed)return true;armed=true;b.textContent='한 번 더 누르면 모두 지워져요';setTimeout(()=>{armed=false;b.textContent='처음부터 다시'},3000);return false}
})
