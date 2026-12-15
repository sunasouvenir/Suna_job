import {validDew,unkind} from '../../lib/growth.js'
import {festival} from './festival'
import {gardenInterests,counts} from '../../lib/interests.js'
const error=(message:string)=>Response.json({error:message},{status:400})
const valid=(s:unknown,n:number)=>typeof s==='string'&&s.trim().length>0&&s.length<=n&&/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ·&+.-]+$/.test(s)&&!/[0-9]{5}/.test(s)
const prose=(v:unknown,max:number)=>typeof v==='string'&&!!v.trim()&&v.length<=max&&!/@|(?:[0-9][ .-]*){7}|https?:|[<>]/i.test(v)
// 별명: 숫자 4자리 이상(전화번호 일부) 금지 + 욕설 금지
const nick=(s:unknown)=>valid(s,8)&&!/[0-9]{4}/.test(s as string)&&!unkind(s)
const num=(x:number,n:number)=>Number.isInteger(x)&&x>=0&&x<n
function layout(v:unknown,level=0){
 return Array.isArray(v)&&v.length>0&&v.length<=360&&v.every(r=>Array.isArray(r)&&[5,6,8,9].includes(r.length)&&num(r[0],98)&&(r.length<6||num(r[5],8))&&(r.length<8||r.slice(6).every((x:unknown)=>typeof x==='string'?/^#[0-9a-f]{6}$/i.test(x):typeof x==='number'&&num(x+1,13)))&&num(r[1],101)&&(num(r[2],101)||(level>0&&num(-r[2]-1,51)))&&num(r[3],41)&&r[3]>=5&&num(r[4],360))&&counts(v).items<=120&&counts(v).meadow<=240&&v.filter(r=>r[0]<4||(r[0]>=66&&r[0]<=74)).length===1
}
const uuid=(s:unknown)=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s)
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).join('-')
function design(d:any,level:number){
 if(!d||typeof d!=='object'||(d.theme!==undefined&&typeof d.theme!=='boolean')||Object.keys(d).some(k=>!['paths','flower','road','badge','theme','fx'].includes(k))||![d.flower,d.road].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))||!(d.badge===''||uuid(d.badge)))return false
 return Array.isArray(d.paths)&&d.paths.length<=64&&d.paths.every((q:any)=>Array.isArray(q)&&(q.length===3||q.length===4&&Array.isArray(q[3])&&q[3].length<=128&&q[3].length%2===0&&q[3].every((v:number,i:number)=>num(v,10001)&&(!i||v>q[3][i-1])))&&num(q[0],10)&&num(q[1],2)&&Array.isArray(q[2])&&q[2].length>1&&q[2].length<=64&&q[2].every((p:any)=>Array.isArray(p)&&p.length===2&&num(p[0],101)&&(q[2][0]?.[1]<0?level>0&&num(-p[1]-1,51)&&p[0]>=5&&p[0]<=76:num(p[1],101))))
}
// 저장소(DB)와 그림 보관함은 밖에서 넣어 줌: Cloudflare(route.ts) 또는 Firebase 함수(functions/).
export type Ctx={db:D1Database,store?:R2Bucket,newId?:string}
export async function handle(payload:any,ctx:Ctx):Promise<Response>{
 if(!payload||typeof payload!=='object')return error('잘못된 요청')
 const {room,key,op,name,cap,a,target,heart,face,pixels,decision,stage,lengths,flags,question,kind,reply,why,together}=payload
 const db=ctx.db
 const run=(q:string,...v:any[])=>db.prepare(q).bind(...v)
 if(!uuid(key))return error('입장 키가 없어요.')
 if(op==='create'){
 if(!valid(name,16)||!num(cap,41)||cap<10)return error('반 이름과 정원 수를 확인해 줘.')
 const id=ctx.newId||crypto.randomUUID()
 await db.batch([run('INSERT INTO rooms VALUES(?,?,?)',id,name,cap),run('INSERT INTO teachers VALUES(?,?)',id,await digest(id+key)),...(together===false?[]:[run("INSERT INTO lessons VALUES(?,0,'',0)",id)])])
 return Response.json({id})
 }
 // 정원 QR(보기 전용): 반 입장 코드 없이 정원 id만으로 그 정원 하나만 보여 줌. 반에 들어가거나 글을 쓸 수는 없음.
 if(op==='garden'){
 if(!uuid(payload.garden))return error('정원 QR을 다시 확인해 줘.')
 const g=await run('SELECT g.id,g.nickname,g.answers,r.name AS room FROM gardens g JOIN rooms r ON r.id=g.room WHERE g.id=?',payload.garden).first<any>()
 if(!g)return error('정원을 찾지 못했어. QR을 다시 확인해 줘.')
 const answers=JSON.parse(g.answers);if(answers[9]&&typeof answers[9]==='object')answers[9]={...answers[9],badge:''}
 return Response.json({name:g.room,garden:{id:g.id,name:g.nickname,a:answers}},{headers:{'Cache-Control':'private, no-store'}})
 }
 if(!/^[a-f0-9-]{36}$/.test(room)||!/^[a-f0-9-]{36}$/.test(key))return error('입장 링크를 확인해 줘.')
 const info=await run('SELECT name,cap FROM rooms WHERE id=?',room).first()
 if(!info)return error('마을을 찾지 못했어. QR을 다시 확인해 줘.')
 const owner=await digest(room+key)
 const manager=await run('SELECT owner FROM teachers WHERE room=?',room).first<{owner:string}>()
 const canReview=manager?.owner===owner
 type Lesson={phase:number,spot:string,reveal:number}
 let lesson=await run('SELECT phase,spot,reveal FROM lessons WHERE room=?',room).first<Lesson>()
 // First submission order is stable across answer revisions and garden completion.
 const seatMap=async()=>new Map((await run('SELECT owner FROM replies WHERE room=? AND q=0 ORDER BY rowid',room).all<{owner:string}>()).results.map((r,i)=>[r.owner,i]))
 const adminOps=['startTogether','showReplies','advance','showCard','showReason','clearCard']
 if(adminOps.includes(op)&&!canReview)return error('반을 만든 선생님만 진행할 수 있어요.')
 if(op==='startTogether'){
 const ok=await run("INSERT OR IGNORE INTO lessons SELECT ?,0,'',0 WHERE NOT EXISTS(SELECT 1 FROM gardens WHERE room=?)",room,room).run()
 if(!ok.meta.changes&&!lesson)return error('완성한 정원이 있는 반은 기존 흐름을 유지해요. 새 수업용 QR을 만들어 주세요.')
 return Response.json({phase:0})
 }
 if(op==='advance'||op==='showCard'||op==='showReason'||op==='clearCard'){
 if(!lesson||!num(question,5)||question!==lesson.phase)return error('진행 중인 질문을 확인해 주세요.')
 let command
 if(op==='advance')command=run("UPDATE lessons SET phase=phase+1,spot='',reveal=0 WHERE room=? AND phase=?",room,question)
 else if(op==='clearCard')command=run("UPDATE lessons SET spot='',reveal=0 WHERE room=? AND phase=? AND spot=?",room,question,target)
 else if(op==='showReason')command=run('UPDATE lessons SET reveal=1 WHERE room=? AND phase=? AND spot=?',room,question,target)
 else command=run('UPDATE lessons SET spot=?,reveal=0 WHERE room=? AND phase=? AND EXISTS(SELECT 1 FROM replies WHERE id=? AND room=? AND q=?)',target,room,question,target,room,question)
 const updated=op==='advance'&&question===4?(await db.batch([command,run("INSERT OR IGNORE INTO premieres VALUES(?,?,0,0,'')",room,Date.now())]))[0]:await command.run()
 if(!updated.meta.changes)return error('답변이 바뀌었어요. 새로 확인해 주세요.')
 return Response.json({ok:true})
 }
 if(op==='answer'){
 if(canReview)return error('이 기기는 반을 만든 선생님 기기예요. 학생 답은 다른 기기에서 내 주세요.')
 if(!lesson||!num(question,5)||question>lesson.phase)return error('선생님이 질문을 열면 제출할 수 있어.')
 if(!nick(name)||!prose(reply,question===4?60:120)||!prose(why,100))return error('별명, 답변과 이유를 다시 확인해 줘.')
 if(unkind(reply)||unkind(why))return error('친구가 읽어도 괜찮은 말로 바꿔 줘.')
 const choice=payload.vote
 const part=[[],[0],[1,2],[3],[]][question]
 if(choice!==undefined&&(!Array.isArray(choice)||choice.length!==part.length||part.some((k,i)=>!num(choice[i],[4,5,2,2][k]))))return error('이번 질문의 투표 항목을 골라 줘.')
 const saved=await run(`INSERT INTO replies(room,owner,q,id,nickname,reply,why)
 SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM gardens WHERE room=? AND owner=?)
 AND (SELECT COUNT(*) FROM replies WHERE room=? AND owner=? AND q<?)=?
 AND NOT EXISTS(SELECT 1 FROM replies WHERE room=? AND owner<>? AND nickname=?)
 AND NOT EXISTS(SELECT 1 FROM replies WHERE room=? AND owner=? AND nickname<>?)
 AND (EXISTS(SELECT 1 FROM replies WHERE room=? AND owner=?) OR (SELECT COUNT(*) FROM replies WHERE room=? AND q=0)<?)
 ON CONFLICT(room,owner,q) DO UPDATE SET reply=excluded.reply,why=excluded.why,id=excluded.id
 WHERE replies.id<>(SELECT spot FROM lessons WHERE room=replies.room)`,
 room,owner,question,crypto.randomUUID(),name,reply,why,room,owner,room,owner,question,question,room,owner,name,room,owner,name,room,owner,room,info.cap).run()
 if(!saved.meta.changes){
 const old=await run('SELECT id,reply,why FROM replies WHERE room=? AND owner=? AND q=?',room,owner,question).first()
 if(!old&&question===0)return error('이미 사용 중인 별명이거나 정원이 가득 찼어. 별명을 다시 확인해 줘.')
 if(old?.reply!==reply||old?.why!==why)return error(old?.id===lesson.spot?'이 답을 함께 읽는 중이야. 발표가 끝나면 수정해 줘.':'앞 문항을 먼저 제출해 줘. 새로고침하면 제출한 내용부터 이어갈 수 있어.')
 }
 if(choice&&part.length){
 const fields=['material','hue','tone','ornate']
 const values=fields.map((_,i)=>choice[part.indexOf(i)]??-1)
 await run('INSERT INTO plaza_votes VALUES(?,?,?,?,?,?) ON CONFLICT(room,owner) DO UPDATE SET '+part.map(i=>fields[i]+'=excluded.'+fields[i]).join(','),room,owner,...values).run()
 }
 }
 if(op==='voice'){
 if(!lesson||canReview||!num(kind,3)||!uuid(target))return error('함께 읽는 답을 확인해 줘.')
 const voted=await run(`INSERT OR REPLACE INTO voices SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM lessons l JOIN replies r ON r.room=l.room AND r.q=l.phase AND r.owner=? WHERE l.room=? AND l.spot=?)`,target,owner,kind,owner,room,target).run()
 if(!voted.meta.changes)return error('지금 질문을 제출한 뒤에 참여할 수 있어.')
 }
 // 꾸미는 중인 정원 중간 저장: 완성 전에 브라우저가 바뀌거나 저장소가 지워져도 이어서 꾸밀 수 있게.
 if(op==='draft'){
 if(canReview)return error('선생님 기기에서는 정원을 저장하지 않아요.')
 if(lesson&&lesson.phase!==5)return error('정원 시간이 아직 열리지 않았어요.')
 const body=JSON.stringify(a)
 if(!nick(name)||!Array.isArray(a)||a.length<6||a.length>11||!Array.isArray(a[5])||body.length>120000)return error('정원을 저장하지 못했어. 다시 시도해 줘.')
 await run('INSERT INTO drafts SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM gardens WHERE room=? AND owner=?) ON CONFLICT(room,owner) DO UPDATE SET answers=excluded.answers,stamp=excluded.stamp',room,owner,JSON.stringify({nick:name,a}),Date.now(),room,owner).run()
 return Response.json({ok:true})
 }
 if(['showReplies','clock','answer','voice'].includes(op)){
 if(!lesson)return Response.json({phase:null})
 const phase=lesson.phase,priv=op==='showReplies'
 const q=priv&&num(question,5)?Math.min(question,phase):Math.min(4,phase)
 const stats=await run(`SELECT COUNT(*) AS submitted,
 (SELECT COUNT(*) FROM (SELECT owner FROM progress WHERE room=? AND stamp>? UNION SELECT owner FROM replies WHERE room=?)) AS joined
 FROM replies WHERE room=? AND q=?`,room,Date.now()-90000,room,room,q).first()
 const mine=priv?[]:(await run('SELECT q,reply,why,nickname FROM replies WHERE room=? AND owner=? ORDER BY q',room,owner).all<any>()).results
 let card=null
 if(lesson.spot&&q===phase&&(priv||mine.length>q)){
 const spot=await run('SELECT id,reply,why FROM replies WHERE room=? AND q=? AND id=?',room,q,lesson.spot).first()
 if(spot){
 const votes=await run('SELECT kind,COUNT(*) AS n,MAX(actor=?) AS own FROM voices WHERE target=? GROUP BY kind',owner,lesson.spot).all<any>()
 card={id:spot.id,reply:spot.reply,why:lesson.reveal?spot.why:null,votes:votes.results}
 }}
 if(priv){
 const rows=(await run(`SELECT r.owner,r.id,r.nickname,r.reply,r.why,p.id AS person FROM replies r LEFT JOIN progress p ON r.room=p.room AND r.owner=p.owner WHERE r.room=? AND r.q=? ORDER BY r.rowid`,room,q).all<any>()).results
 const waiting=(await run(`SELECT p.nickname FROM progress p WHERE p.room=? AND p.stamp>? AND NOT EXISTS(SELECT 1 FROM replies r WHERE r.room=p.room AND r.owner=p.owner AND r.q=?)`,room,Date.now()-90000,q).all<any>()).results
 const seats=await seatMap()
 return Response.json({phase,q,...stats,rows:rows.map(({owner,...r})=>({...r,seat:seats.get(owner)})),card,waiting})
 }
 return Response.json({phase,q,...stats,mine,card})
 }
 if(op==='scene'){
 if(lesson?.phase!==5)return error('정원 시간이 아직 열리지 않았어요.')
 let event:any=await run('SELECT * FROM premieres WHERE room=?',room).first()
 if(!event)return Response.json({legacy:true})
 const now=Date.now()
 if(!canReview){
 const {model,ready,seen,caught}=payload
 let preview='',half=0
 if(model){
 if(!Array.isArray(model)||model.length!==4||!num(model[1],12)||!num(model[2],4)||!layout(model[0],model[2])||!design(model[3],model[2])||model[3].badge!==''||model[3].fx!==undefined||JSON.stringify(model).length>16000)return error('배치를 다시 확인해 줘.')
 half=+(model[0].length+model[3].paths.length>=4)
 preview=JSON.stringify(model)
 }
 const waves=Math.max(0,Math.min(11,Math.floor((now-event.start)/1800)+1))
 const spawned=Array.from({length:waves},(_,i)=>7+2*Math.floor(i/3)).reduce((x,y)=>x+y,0)
 const score=event.start&&now>=event.start&&now<=event.start+22500&&num(caught,spawned+1)?caught:0
 if(model||ready||seen||score){
 await run(`INSERT INTO builders SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM replies WHERE room=? AND owner=? AND q=4)
 ON CONFLICT(room,owner) DO UPDATE SET seen=max(seen,excluded.seen),half=max(half,excluded.half),ready=max(ready,excluded.ready),caught=max(caught,excluded.caught),model=coalesce(nullif(excluded.model,''),model)`,
 room,owner,+!!seen,half,+(!!ready&&!!event.invited&&!event.start),score,preview,room,owner).run()
 }}
 const people=(await run(`SELECT r.nickname,r.owner=? me,b.seen,b.ready,b.caught,b.half,g.id finished,${canReview?'b.model':'NULL model'}
 FROM replies r LEFT JOIN builders b ON b.room=r.room AND b.owner=r.owner LEFT JOIN gardens g ON g.room=r.room AND g.owner=r.owner WHERE r.room=? AND r.q=0 ORDER BY r.rowid`,owner,room).all<any>()).results
 const n=people.length,ready=people.filter(x=>x.ready).length,half=people.filter(x=>x.half||x.finished).length,me=people.find(x=>x.me)
 if(!event.invited&&n&&half*100>=85*n){
 await run('UPDATE premieres SET invited=1 WHERE room=?',room).run();event.invited=1
 }
 if(event.invited&&!event.start&&ready===n&&n){
 const quiz=event.quiz||JSON.stringify({prompt:'힌트를 보고 직업을 맞혀 봐!',kind:0,hints:['흙을 만져요','그릇에 무늬를 그려요','가마에서 작품을 구워요'],options:['조경가','도예가','작곡가','수의사'],correct:1})
 await db.batch([run('UPDATE premieres SET start=?,quiz=? WHERE room=? AND start=0',now+5000,quiz,room),
 run("INSERT OR IGNORE INTO festivals SELECT room,?,start+28000,quiz,'','' FROM premieres WHERE room=?",crypto.randomUUID(),room)])
 event=await run('SELECT * FROM premieres WHERE room=?',room).first()
 }
 const rank=event.start&&now>=event.start+20000&&now<event.start+33000?people.map(x=>({name:x.nickname,me:x.me,count:x.caught||0})).sort((a,b)=>b.count-a.count):null
 return Response.json({now,epoch:event.epoch,start:event.start,invited:event.invited,n,half,ready,rank,seen:me?.seen,acked:me?.ready,score:me?.caught,done:people.filter(x=>x.finished).length,ok:people.filter(x=>x.seen).length,
 ...(canReview?{kind:event.quiz?JSON.parse(event.quiz).kind:0,drafts:people.map((x,i)=>x.model&&!x.finished?[i,JSON.parse(x.model)]:null).filter(Boolean)}:{})})
 }
 const goal=Math.ceil(Number(info.cap)*.6)
 if(["prepareQuiz","votePlaza","plazaPoll","festival","quizMenu","launch","pick","spot","say","endGame","plaza","putPiece","removePiece"].includes(op))return festival(run,room,owner,canReview,goal,payload,lesson?.phase)
 if(op==='pulse'){
 if(canReview||!manager||!nick(name)||!num(stage,7)||!num(flags,32)||!Array.isArray(lengths)||lengths.length!==5||!lengths.every(n=>num(n,101)))return error('별명과 진행 단계를 확인해 줘.')
 if(await run('SELECT id FROM gardens WHERE room=? AND owner=?',room,owner).first())return Response.json({finished:true})
 await run(`INSERT INTO progress(room,owner,id,nickname,stage,lengths,flags,stamp,ping,question)
 SELECT ?,?,?,?,?,?,?,?,'',0 WHERE (SELECT COUNT(*) FROM progress WHERE room=?)<? OR EXISTS(SELECT 1 FROM progress WHERE room=? AND owner=?)
 ON CONFLICT(room,owner) DO UPDATE SET nickname=excluded.nickname,stage=excluded.stage,lengths=excluded.lengths,flags=excluded.flags,stamp=excluded.stamp`,room,owner,crypto.randomUUID(),name,stage,JSON.stringify(lengths),flags,Date.now(),room,Number(info.cap)*3,room,owner).run()
 const row=await run('SELECT ping,question,(SELECT COUNT(*) FROM gardens WHERE room=?) AS finishedCount FROM progress WHERE room=? AND owner=?',room,room,owner).first()
 return Response.json(row||{})
 }
 if(op==='board'||op==='nudge'){
 if(!canReview)return error('반을 만든 선생님만 확인할 수 있어요.')
 if(op==='nudge'){
 if(!uuid(target)||!num(question,5)||(lesson&&question>lesson.phase))return error('질문을 선택해 주세요.')
 const sent=await run("UPDATE progress SET ping=?,question=? WHERE room=? AND id=? AND NOT EXISTS(SELECT 1 FROM gardens WHERE gardens.room=progress.room AND gardens.owner=progress.owner)",crypto.randomUUID(),question,room,target).run()
 if(!sent.meta.changes)return error('이미 완성했거나 학생을 찾지 못했어요.')
 return Response.json({sent:true})
 }
 const rows=await run(`SELECT p.id,p.nickname,p.stage,p.lengths,p.flags,p.stamp FROM progress p WHERE p.room=? AND NOT EXISTS(SELECT 1 FROM gardens g WHERE g.room=p.room AND g.owner=p.owner)
 UNION ALL SELECT id,nickname,7,'[]',0,0 FROM gardens WHERE room=? ORDER BY stage,nickname`,room,room).all<any>()
 return Response.json({rows:rows.results,now:Date.now()})
 }
 if(op==='gift'){
 if(!uuid(target)||!num(kind,3))return error('선물을 골라 줘.')
 const result=await run(`INSERT OR IGNORE INTO gifts SELECT ?,s.id,t.id,? FROM gardens s JOIN gardens t ON t.room=s.room WHERE s.room=? AND s.owner=? AND t.id=? AND s.id<>t.id AND (SELECT COUNT(*) FROM gardens WHERE room=?)>=?`,room,kind,room,owner,target,room,goal).run()
 if(!result.meta.changes)return error('우리 반 목표와 이미 보낸 선물을 확인해 줘.')
 }
 const badge=await run('SELECT id,status,attempt FROM badges WHERE room=? AND owner=?',room,owner).first<{id:string,status:string,attempt:number}>()
 const store=ctx.store
 if(op==='queue'||op==='decide'){
 if(!canReview)return error('반을 만든 기기에서만 확인할 수 있어요.')
 if(op==='decide'){
 if(!uuid(target)||!['approved','rejected'].includes(decision))return error('다시 확인해 주세요.')
 const result=await run("UPDATE badges SET status=? WHERE room=? AND id=? AND status='pending'",decision,room,target).run()
 if(result.meta.changes&&decision==='rejected')await store?.delete(room+'/'+target)
 }
 const {results}=await run("SELECT id,nickname FROM badges WHERE room=? AND status='pending' ORDER BY rowid",room).all()
 return Response.json({requests:results})
 }
 if(op==='picture'){
 if(!uuid(target)||!store)return error('이미지가 없어요.')
 const check=await run("SELECT 1 FROM badges b WHERE b.room=? AND b.id=? AND b.status!='rejected' AND (b.owner=? OR ?=1 OR (b.status='approved' AND EXISTS(SELECT 1 FROM gardens g WHERE g.room=b.room AND g.owner=b.owner AND json_extract(g.answers,'$[9].badge')=b.id)))",room,target,owner,canReview?1:0).first()
 if(!check)return error('볼 수 없는 이미지예요.')
 const file=await store.get(room+'/'+target)
 if(!file)return error('이미지가 없어요.')
 const bytes=new Uint8Array(await file.arrayBuffer())
 return Response.json({pixels:btoa(String.fromCharCode(...bytes))},{headers:{'Cache-Control':'private, no-store'}})
 }
 if(op==='submit'){
 if(!store||!manager||canReview)return error('새 수업용 QR로 입장한 학생만 제출할 수 있어요.')
 if(!nick(name)||typeof pixels!=='string'||pixels.length!==36864||!/^[A-Za-z0-9+/]+$/.test(pixels))return error('이미지를 다시 잘라 주세요.')
 if(badge?.status==='pending')return error('이미 선생님이 확인 중이에요.')
 const id=crypto.randomUUID()
 await store.put(room+'/'+id,Uint8Array.from(atob(pixels),c=>c.charCodeAt(0)))
 const result=await run(`INSERT INTO badges(room,owner,id,nickname,status,attempt)
 SELECT ?,?,?,?,'pending',1 WHERE NOT EXISTS(SELECT 1 FROM gardens WHERE room=? AND owner=?)
 AND ((SELECT count(*) FROM badges WHERE room=?)<? OR EXISTS(SELECT 1 FROM badges WHERE room=? AND owner=?))
 ON CONFLICT(room,owner) DO UPDATE SET id=excluded.id,nickname=excluded.nickname,status='pending',attempt=attempt+1 WHERE badges.status!='pending' AND badges.attempt<12`,room,owner,id,name,room,owner,room,Number(info.cap)*2,room,owner).run()
 if(!result.meta.changes){await store.delete(room+'/'+id);return error('제출 가능 횟수나 마을 상태를 확인해 주세요.')}
 if(badge)await store.delete(room+'/'+badge.id)
 return Response.json({badge:{id,status:'pending'}})
 }
 if(op==='status')return Response.json({badge})
 if(op==='finish'){
 if(!nick(name)||!Array.isArray(a)||![6,7,8,9,10,11].includes(a.length)||(a.length===11&&(!Array.isArray(a[10])||a[10].length!==5||!a[10].every((w:unknown)=>prose(w,100))))||(a.length>=10&&!design(a[9],a[8]))||(a.length>=9&&!num(a[8],3))||(a.length>=8&&!num(a[7]+1,21))||(a.length>=7&&!num(a[6],6))||!a.slice(0,4).every(x=>prose(x,120)||num(x,8))||!prose(a[4],60)||!layout(a[5],a[8]))return error('답변과 별명에 개인정보나 링크가 있는지 확인해 줘.')
 if([...a.slice(0,5),...(Array.isArray(a[10])?a[10]:[])].some((t:unknown)=>typeof t==='string'&&unkind(t)))return error('친구가 읽어도 괜찮은 말로 바꿔 줘.')
 if(lesson){
 const submitted=await run('SELECT q,reply,why,nickname FROM replies WHERE room=? AND owner=? ORDER BY q',room,owner).all<any>()
 if(lesson.phase!==5||submitted.results.length!==5||submitted.results.some(r=>r.reply!==a[r.q]||r.why!==a[10]?.[r.q]||r.nickname!==name))return error('다섯 답변을 제출하고 선생님이 꾸미기를 열 때까지 기다려 줘.')
 }
 if(!validDew(a))return error('물방울 잔액을 확인해 줘.')
 const interests=gardenInterests(a)
 if(a[5].some((r:number[])=>!interests.allows(r[0]))||(a[7]>=0&&!interests.ids.includes(a[7])))return error('답변과 연결된 소품과 지붕 장식만 남겨 줘. 새로고침하면 목록이 갱신돼.')
 const used=a[9]?.badge||''
 if(used&&(badge?.status!=='approved'||badge.id!==used))return error('선생님이 승인한 이미지인지 확인해 줘.')
 const done=await run("INSERT OR IGNORE INTO gardens SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM gardens WHERE room=?) < ? AND NOT EXISTS(SELECT 1 FROM gardens WHERE room=? AND nickname=?) AND (?='' OR EXISTS(SELECT 1 FROM badges WHERE room=? AND owner=? AND id=? AND status='approved'))",crypto.randomUUID(),room,owner,name,JSON.stringify(a),room,info.cap,room,name,used,room,owner,used).run()
 if(!done.meta.changes&&!await run('SELECT id FROM gardens WHERE room=? AND owner=?',room,owner).first())return error('이미 있는 별명이거나 마을이 가득 찼어.')
 await run('DELETE FROM drafts WHERE room=? AND owner=?',room,owner).run()
 }
 if(op==='react'&&num(heart,2)&&num(face,6)){
 await run('INSERT OR REPLACE INTO reactions SELECT id,?,?,? FROM gardens WHERE room=? AND id=? AND owner<>? AND EXISTS(SELECT 1 FROM gardens WHERE room=? AND owner=?)',owner,heart,face,room,target,owner,room,owner).run()
 }
 const positions=lesson?await seatMap():null
 const {results}=await run('SELECT g.owner,g.id,g.nickname as name,g.answers,g.owner=? as mine,r.actor=? as own,r.heart,r.face FROM gardens g LEFT JOIN reactions r ON g.id=r.target WHERE g.room=? ORDER BY g.rowid',owner,owner,room).all<any>()
 const list=new Map()
 for(const r of results){
 if(!list.has(r.id))list.set(r.id,{seat:positions?.get(r.owner),id:r.id,name:r.name,a:JSON.parse(r.answers),mine:r.mine,h:0,f:[0,0,0,0,0,0],heart:0,face:0})
 const g=list.get(r.id);g.h+=r.heart||0;if(r.face)g.f[r.face]++
 if(r.own){g.heart=r.heart;g.face=r.face}
 }
 const waiting=canReview?await run("SELECT count(*) AS n FROM badges WHERE room=? AND status='pending'",room).first<{n:number}>():null
 const deliveries=await run(`SELECT t.id AS target,s.nickname AS sender,d.kind,s.owner=? AS sent FROM gifts d JOIN gardens s ON s.id=d.sender JOIN gardens t ON t.id=d.target WHERE d.room=? AND (t.owner=? OR s.owner=?)`,owner,room,owner,owner).all<any>()
 const draftRow=op==='list'&&!canReview&&!results.some(r=>r.mine)?await run('SELECT answers FROM drafts WHERE room=? AND owner=?',room,owner).first<{answers:string}>():null
 const draft=draftRow?JSON.parse(draftRow.answers):null
 return Response.json({...info,phase:lesson?.phase??null,goal,gifts:deliveries.results,canReview,waiting:waiting?.n||0,enabled:!!manager,badge,draft,list:Array.from(list.values())})
}
