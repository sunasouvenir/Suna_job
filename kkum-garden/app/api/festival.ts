import {assess} from '../../lib/growth.js'
import {gardenInterests} from '../../lib/interests.js'
const jobs=[
 ['수의사','흰 가운을 입기도 해요','청진기로 심장 소리를 들어요','아픈 동물을 진료해요'],
 ['도예가','손으로 모양을 만들어요','흙과 유약을 다뤄요','가마에서 그릇을 구워요'],
 ['웹툰 작가','이야기를 상상해요','인물의 표정과 대사를 그려요','화면을 내리며 읽는 만화를 연재해요'],
 ['기상 예보관','숫자와 지도를 읽어요','구름을 찍은 위성 사진을 살펴요','내일 비가 올지 알려 줘요'],
 ['조경가','사람이 쉴 곳을 그려요','볕이 드는 방향과 식물을 살펴요','공원과 정원을 설계해요'],
 ['AI 개발자','문제를 작은 단계로 나눠요','컴퓨터에 많은 예를 보여 줘요','스스로 패턴을 배우는 모델을 만들어요'],
 ['음향 감독','작은 차이에도 귀를 기울여요','공연장에서 마이크와 장비를 조절해요','악기와 목소리가 조화롭게 들리게 해요'],
 ['제빵사','재료를 정확히 재요','반죽이 부풀 때까지 기다려요','오븐에서 빵을 구워요']
]
const polls=[['소방관','용기','협력','침착함','책임감'],['수의사','공감','관찰력','끈기','정직'],['AI 개발자','공정성','호기심','책임감','소통'],['도예가','인내','창의성','집중력','도전']]
const topics:[string,RegExp][]=[['동물','동물|반려|강아지|고양이|토끼|수의'],['미술','그림|그리기|미술|웹툰|만화|디자인'],['운동','운동|스포츠|축구|농구|야구|수영|체육|배드민턴|달리기'],['음악','음악|노래|피아노|악기|기타|작곡'],['게임','게임|게이머'],['만들기','만들기|공예|도자기|조립'],['요리','요리|빵|쿠키|베이킹']].map(([s,re])=>[s,new RegExp(re)])
const shuffle=(xs:string[])=>{let a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const fail=(error:string)=>Response.json({error},{status:400})
const json=(v:any)=>Response.json({...v,now:Date.now()})
type Run=(s:string,...params:any[])=>any
export async function festival(run:Run,room:string,owner:string,teacher:boolean,goal:number,p:any,phase?:number){
 const {op,target,kind,choice,slot,piece,round}=p
 const tally=async()=>{
 const rows=(await run('SELECT material,hue,tone,ornate,owner=? mine FROM plaza_votes WHERE room=? ORDER BY owner',owner,room).all()).results
 const totals=[4,5,2,2].map(n=>Array(n).fill(0))
 let ballot=null
 for(const row of rows){
 const v=[row.material,row.hue,row.tone,row.ornate]
 v.forEach((x,i)=>{if(x>=0)totals[i][x]++})
 if(row.mine)ballot=v
 }
 return {totals,n:totals[0].reduce((a,b)=>a+b,0),ballot,seed:parseInt(room.slice(0,6),16)}
 }
 if(op==='plazaPoll')return json(await tally())
 if(op==='votePlaza'&&phase===5&&await run('SELECT room FROM premieres WHERE room=?',room).first())return fail('투표가 끝났어요.')
 if(op==='votePlaza'){
 const v=p.ballot
 if(teacher||!Array.isArray(v)||v.length!==4||![4,5,2,2].every((n,i)=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<n))return fail('소재, 색 계열, 색조, 광장 모양을 하나씩 골라 줘.')
 const result=await run(`INSERT INTO plaza_votes SELECT ?,?,?,?,?,?
 WHERE (EXISTS(SELECT 1 FROM gardens WHERE room=? AND owner=?)
 OR EXISTS(SELECT 1 FROM replies WHERE room=? AND owner=? AND q=4)
 OR (NOT EXISTS(SELECT 1 FROM lessons WHERE room=?) AND EXISTS(SELECT 1 FROM progress WHERE room=? AND owner=? AND stage=5)))
 AND (EXISTS(SELECT 1 FROM plaza_votes WHERE room=? AND owner=?) OR (SELECT COUNT(*) FROM plaza_votes WHERE room=?)<(SELECT cap FROM rooms WHERE id=?))
 ON CONFLICT(room,owner) DO UPDATE SET material=excluded.material,hue=excluded.hue,tone=excluded.tone,ornate=excluded.ornate`,room,owner,...v,room,owner,room,owner,room,room,owner,room,owner,room,room).run()
 if(!result.meta.changes)return fail('내 정원 꾸미기에서 잠시 후 다시 참여해 줘.')
 return json(await tally())
 }
 const stat=await run('SELECT COUNT(*) n FROM gardens WHERE room=?',room).first()
 const live=phase===5?await run('SELECT start FROM premieres WHERE room=?',room).first():null
 if(live&&op==='votePlaza')return fail('질문 시간 투표가 끝났어요.')
 if(live&&op==='launch'&&(!live.start||Date.now()<live.start+28000))return fail('별 잡기 이후에 시작해 주세요.')
 if(live&&op==='festival'&&(!live.start||Date.now()<live.start+25000))return json({open:true,n:stat.n})
 if(!live&&stat.n<goal)return op==='festival'?json({open:false,n:stat.n}):fail('반 목표가 채워지면 열려요.')
 if(['prepareQuiz','quizMenu','launch','spot','endGame'].includes(op)&&!teacher)return fail('반을 만든 선생님만 할 수 있어요.')
 if(op==='festival' && !p.active){
 const r=await run('SELECT id FROM festivals WHERE room=?',room).first()
 if(!r)return json({open:true,n:stat.n})
 }
 const gardens=async()=> (await run('SELECT id,nickname,answers,owner=? mine FROM gardens WHERE room=? ORDER BY rowid',owner,room).all()).results.map((v:any)=>({...v,a:JSON.parse(v.answers)}))
 if(['plaza','putPiece','removePiece'].includes(op)){
 const list=await gardens(),g=list.find((v:any)=>v.mine)
 const earned:number[]=[]
 if(g){
 const dream=gardenInterests([null,null,null,null,g.a[4]]).dream
 earned.push(dream)
 const inventory=gardenInterests(g.a)
 for(const n of [95,96,97])if(inventory.allows(n))earned.push(n)
 const inbox=await run('SELECT DISTINCT kind FROM gifts WHERE room=? AND target=? ORDER BY kind',room,g.id).all()
 for(const row of inbox.results)earned.push(98+row.kind)
 }
 if(op!=='plaza'){
 if(!Number.isInteger(slot)||slot<0||slot>=40)return fail('자리를 확인해 줘.')
 if(op==='removePiece'){
 const del=await run('DELETE FROM square WHERE room=? AND slot=? AND garden=? AND (garden=? OR ?=1)',room,slot,target,g?.id||'',+teacher).run()
 if(!del.meta.changes)return fail('내가 올린 장식만 지울 수 있어.')
 }else{
 if(!g||!Number.isInteger(piece)||!earned.includes(-piece))return fail('내 보물함에서 얻은 선물만 전시할 수 있어.')
 const put=await run('INSERT OR IGNORE INTO square SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM square WHERE room=? AND slot=? AND garden<>?) ON CONFLICT(room,garden) DO UPDATE SET slot=excluded.slot,piece=excluded.piece',room,slot,g.id,piece,room,slot,g.id).run()
 if(!put.meta.changes)return fail('친구가 먼저 놓았어. 빈자리를 다시 골라 줘.')
 }}
 const places=(await run('SELECT slot,garden,piece FROM square WHERE room=? ORDER BY slot',room).all()).results
 const writing=list.reduce((s:number,v:any)=>s+assess(v.a).total,0)
 const play=(await run('SELECT COALESCE(SUM(points),0) total FROM guesses WHERE room=?',room).first()).total
 const score=writing+play
 return json({earned,poll:await tally(),stars:list.length,places,writing,play,score,level:score>=goal*16?3:score>=goal*10?2:1,goal,n:list.length})
 }
 if(op==='quizMenu'||op==='launch'||op==='prepareQuiz'){
 const list=live?(await run('SELECT f.id,f.reply job,f.why,r.reply interest FROM replies f JOIN replies r ON r.room=f.room AND r.owner=f.owner AND r.q=0 WHERE f.room=? AND f.q=4',room).all()).results.map((r:any)=>({id:r.id,a:{0:r.interest,4:r.job,10:{4:r.why}}})):await gardens()
 const dreams=list.map((v:any)=>({key:v.id,job:v.a[4],why:v.a[10]?.[4]})).filter((x:any)=>x.why&&x.job.length<=30&&!/모르겠|미정|고민 중/.test(x.job))
 const counts=topics.map(([label,re],i)=>({label,i,n:list.filter((v:any)=>re.test(String(v.a[0]).replace(/\s/g,''))).length}))
 if(op==='quizMenu')return json({jobs:jobs.map(x=>x[0]),polls:polls.map(x=>x[0]),dreams,counts})
 let prompt='',hints:string[]=[],options:string[]=[],answer=''
 if(kind===0&&jobs[target]&&Number.isInteger(target)){
 const [job,...lines]=jobs[target];answer=job;hints=lines;prompt='힌트를 보고 직업을 맞혀 봐!'
 }else if(kind===1){
 const x=dreams.find((x:any)=>x.key===target)
 if(!x)return fail('함께 읽을 꿈을 골라 주세요.')
 answer=x.job;prompt='“'+x.why+'”'
 }else if(kind===2&&Number.isInteger(target)&&counts[target]){
 const t=counts[target];prompt='참여한 '+list.length+'명 중 첫 답에 ‘'+t.label+'’ 관련 표현을 쓴 친구는 몇 명일까?'
 const base=Math.max(0,Math.min(list.length-3,t.n-Math.floor(Math.random()*4)))
 options=Array.from({length:4},(_,i)=>base+i+'명');answer=t.n+'명'
 }else if(kind===3&&Number.isInteger(target)&&polls[target]){
 const [job,...values]=polls[target];prompt=job+'에게 가장 필요한 마음은 무엇일까?';options=values
 }else return fail('문제를 다시 골라 주세요.')
 if(kind<2)options=shuffle([answer,...shuffle(jobs.map(x=>x[0]).filter(x=>!answer.includes(x))).slice(0,3)])
 const quiz=JSON.stringify({prompt,kind,hints,options,correct:options.indexOf(answer)})
 if(options.length!==4)return fail('다른 꿈을 골라 주세요.')
 if(op==='prepareQuiz'){
 const res=await run('UPDATE premieres SET quiz=? WHERE room=? AND start=0',quiz,room).run()
 return res.meta.changes?json({ok:true}):fail('이미 시작했어요.')
 }
 const started=Date.now()+5000
 const launch=await run("INSERT INTO festivals VALUES(?,?,?,?,'','') ON CONFLICT(room) DO UPDATE SET id=excluded.id,started=excluded.started,quiz=excluded.quiz,speaker='',status='' WHERE festivals.started<=?",room,crypto.randomUUID(),started,quiz,Date.now()-20000).run()
 if(!launch.meta.changes)return fail('결과를 5초 동안 함께 본 뒤 시작해 주세요.')
 }
 const r=await run('SELECT * FROM festivals WHERE room=?',room).first()
 if(!r)return json({open:true,n:stat.n})
 if(['pick','spot','say','endGame'].includes(op)&&r.id!==round)return fail('이미 끝난 라운드예요.')
 const q=JSON.parse(r.quiz),elapsed=Date.now()-r.started,done=elapsed>=15000
 if(op==='endGame'){
 await run('DELETE FROM festivals WHERE room=? AND id=?',room,r.id).run()
 return json({open:true,n:stat.n})
 }
 if(op==='pick'){
 if(teacher||done||elapsed<0||!Number.isInteger(choice)||choice<0||choice>3)return fail('지금은 답을 제출할 수 없어요.')
 const person=await run('SELECT nickname FROM gardens WHERE room=? AND owner=? UNION ALL SELECT nickname FROM replies WHERE room=? AND owner=? AND q=0 UNION ALL SELECT nickname FROM progress WHERE room=? AND owner=? LIMIT 1',room,owner,room,owner,room,owner).first()
 if(!person)return fail('먼저 별명으로 수업에 참여해 줘.')
 const points=q.kind===3?2:choice===q.correct?Math.max(1,15-Math.floor(elapsed/1000)):0
 await run('INSERT OR IGNORE INTO guesses SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM festivals WHERE room=? AND id=?)',room,r.id,owner,crypto.randomUUID(),person.nickname,choice,points,room,r.id).run()
 }
 if(op==='spot'){
 if(!done||q.kind!==3)return fail('투표 결과에서 발표자를 골라 주세요.')
 await run("UPDATE festivals SET speaker=?,status='' WHERE room=? AND id=? AND EXISTS(SELECT 1 FROM guesses WHERE room=? AND round=? AND id=?)",target,room,r.id,room,r.id,target).run()
 r.speaker=target;r.status=''
 }
 if(op==='say'&&['yes','pass'].includes(choice)){
 await run('UPDATE festivals SET status=? WHERE room=? AND id=? AND speaker IN (SELECT id FROM guesses WHERE room=? AND round=? AND owner=?)',choice,room,r.id,room,r.id,owner).run()
 return json({ok:true})
 }
 const rows=(await run('SELECT id,nickname,choice,points,owner=? mine FROM guesses WHERE room=? AND round=?',owner,room,r.id).all()).results
 const me=rows.find((v:any)=>v.mine)
 const totals=[0,0,0,0]
 for(const v of rows)totals[v.choice]++
 return json({open:true,n:stat.n,id:r.id,started:r.started,kind:q.kind,done,count:rows.length,choice:me?.choice,
 ...(elapsed>=0?{prompt:q.prompt,options:q.options,hints:q.hints.slice(0,1+Math.floor(elapsed/5000))}:{}),
 ...(done?{correct:q.correct,totals,points:me?.points,speaker:teacher?r.speaker:undefined,called:!!me&&me.id===r.speaker,status:teacher||me?.id===r.speaker?r.status:undefined,roster:teacher&&q.kind===3?rows:undefined}:{})})
}
