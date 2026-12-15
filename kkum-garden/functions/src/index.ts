// 꿈뜰 서버(Firebase 함수). 화면은 지금처럼 POST /api 로 부르고, 처리는 app/api/core.ts 가 한다.
import {onRequest} from 'firebase-functions/v2/https'
import {initializeApp} from 'firebase-admin/app'
import {getFirestore} from 'firebase-admin/firestore'
import {handle} from '../../app/api/core'
import {withRoom,scratch,d1,pictures} from './roomdb'

initializeApp()
const fs=getFirestore()
fs.settings({ignoreUndefinedProperties:true})
const uuid=(s:unknown):s is string=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s)

export const api=onRequest({
 region:'asia-northeast3',   // 서울
 maxInstances:1,             // 반 데이터를 한 곳(메모리)에서 처리하므로 1대로 고정
 concurrency:80,
 cpu:1,
 memory:'512MiB',
 timeoutSeconds:30,
 invoker:'public'
},async(req,res)=>{
 res.set('Cache-Control','no-store')
 try{
  if(req.method!=='POST'||!String(req.headers['content-type']||'').includes('application/json')){res.status(400).json({error:'잘못된 요청'});return}
  const p=req.body
  if(!p||typeof p!=='object'||Array.isArray(p)){res.status(400).json({error:'잘못된 요청'});return}
  let room:unknown=p.room,newId:string|undefined
  if(p.op==='create')room=newId=crypto.randomUUID()
  else if(p.op==='garden'&&uuid(p.garden)){
   const hit=await fs.collection('gardenIndex').doc(p.garden).get()
   room=hit.exists?hit.get('room'):undefined
  }
  const response=uuid(room)
   ?await withRoom(fs,room,db=>handle(p,{db:d1(db) as any,store:pictures(fs,room as string) as any,newId}),{create:!!newId})
   :await (async()=>{const db=await scratch();try{return await handle(p,{db:d1(db) as any})}finally{db.close()}})()
  const body=await response.text()
  if(response.status>=400)console.warn('api',String(p.op).slice(0,20),response.status,body.slice(0,120)) // 오류 문구만 기록(학생 글은 기록 안 함)
  res.status(response.status)
  const type=response.headers.get('content-type');if(type)res.set('Content-Type',type)
  res.send(body)
 }catch(err){
  console.error(err)
  res.status(500).json({error:'잠시 연결이 불안정해. 다시 시도해 줘.'})
 }
})
