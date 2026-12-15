// sql.js DB를 Cloudflare D1과 같은 모양(prepare().bind().first/all/run, batch)으로 감싸기.
// Firebase 함수(roomdb.ts)와 브라우저 미리보기(preview/)가 함께 씀.
import type {Database,SqlValue} from 'sql.js'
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

