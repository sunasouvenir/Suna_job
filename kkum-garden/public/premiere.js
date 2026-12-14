// One choice per writing stage, stored with that student's submission.
function stageVote(){
 const groups=[[],[0],[1,2],[3]][step],set=squareVote.sets
 const row=k=>'<div class="opts">'+set[k].map((v,j)=>'<label><input required type="radio" name="q'+k+'" value="'+j+'"><span>'+(k===1?'<i></i>':k===0?['🌳 ','⛲ ','🌷 ','🏛️ '][j]:k===3?['◯ ','□ '][j]:'')+v+'</span></label>').join('')+'</div>'
 const d=document.createElement('dialog');d.id='ballot'
 d.innerHTML='<button class="exit" aria-label="돌아가기">×</button><small>우리 반 광장 · '+step+' / 3</small><h2>'+['','어떤 소재로 광장을 만들까?','포인트 색을 두 가지 골라 줘!','어떤 선으로 다듬을까?'][step]+'</h2><form>'+groups.map(k=>['','<h3>색 계열 하나</h3>','<h3>색조 하나</h3>',''][k]+row(k)).join('')+'<button class="send">내 답과 한 표 보내기</button></form>'
 document.body.append(d);d.onclose=()=>d.remove();d.querySelector('.exit').onclick=()=>d.close()
 const form=d.querySelector('form')
 form.onchange=()=>d.querySelectorAll('i').forEach((e,i)=>e.innerHTML=squareVote.swatch(i,+form.elements.q2.value).map(c=>'<em style="background:'+c+'"></em>').join(''))
 form.onchange()
 form.onsubmit=e=>{e.preventDefault();const vote=groups.map(k=>+form.elements['q'+k].value);d.close();handIn(vote)}
 d.showModal()
}
const rehearsing=()=>demo&&params.has('rehearse')
let cinema=false,filmMode='close',filmTime=0,screenState={},showOffset=0,showSeq=0,showTimer,previewSent='',lastFilm=0,rafFilm,latestPoll,feedId=0
const showNow=()=>Date.now()+showOffset
const preparing=()=>together()&&town.phase===5&&!screenState.legacy&&!screenState.start
const plazaLabel=['숲의 뜰','물빛 분수','꽃의 정원','별의 신전']
const atRest=[0,1.6,-2.9,.17,.73,35]
function playFilm(style){
 route=null;filmMode=style;filmTime=performance.now()
 const e=$('#reel')
 if(!e)return
 if(style==='movie')burst(e);else e.querySelector('.impact')?.remove()
 e.dataset.mode=style
 updateFilmBar();if($('#movieWorld')?._signature)paintFilm()
}
function burst(e){
 e.querySelector('.impact')?.remove()
 const b=document.createElement('div');b.className='impact'
 for(let i=0;i<10;i++){
 const bank=document.createElement('div')
 bank.className='mistBank'
 bank.style.cssText='--sx:'+(i%2?-1:1)+';--rise:'+(-32+(i*17)%57)+'vh;--delay:'+(.12*(i%5))+'s;top:'+(-36+(i%5)*14)+'%;left:'+(i%2?-23:12)+'%'
 b.append(bank)
 }
 for(let i=0;i<36;i++){
 const x=document.createElement('i')
 x.style.cssText='left:'+(6+i*37%89)+'%;top:'+(10+i*17%84)+'%;animation-delay:'+(.55+i%8*.19)+'s'
 x.textContent='✦';b.append(x)
 }
 e.append(b);setTimeout(()=>b.remove(),5600)
}
// Hermite interpolation with shared, slope-limited tangents at each shot boundary.
function glide(keys,t){
 let i=0
 while(i<keys.length-2&&keys[i+1][0]<t)i++
 const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/dt))
 if(u===1)return b.slice(1)
 return a.slice(1).map((v,j)=>{
 const k=j+1
 function slope(n){
 if(!n||n===keys.length-1)return 0
 const l=keys[n-1],m=keys[n],r=keys[n+1]
 const x=(m[k]-l[k])/(m[0]-l[0]),y=(r[k]-m[k])/(r[0]-m[0])
 return x*y<=0?0:2*x*y/(x+y)
 }
 return v+(b[k]-v)*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*slope(i)-u*slope(i+1))
 })
}
let route=null
function cameraPath(t){
 const grid=World.plan(town.cap),wide=[0,1,0,.12,.97,Math.max(grid.w,grid.h)*1.2],tau=2*Math.PI
 if(filmMode==='close')return atRest
 if(filmMode==='wide')return wide
 if(filmMode==='movie')return glide([
 [0,0,1,3,-.74,.99,49],[3,0,1.5,1,-.34,.69,34],
 [6,0,1.8,0,.75,.48,27],[10,0,2,0,2.78,.61,30],
 [13,0,1.6,-1.1,4.45,.77,31],[16,-3,1.4,-2,5.74,.49,19],
 [18.2,1.5,1.8,-6,6.06,.45,17],[20,1,2.9,-12.9,6.35,.48,19],
 [24,0,1.6,-2.9,tau+.17,.73,35]],t)
 const lap=Math.floor(t/40),s=t%40
 if(!route||route.lap!==lap){
 const drafts=new Set(screenState.drafts?.map(([i])=>i)),plots=villagePlots()
 const has=grid.cells.map((_,i)=>!!plots[i]||drafts.has(i))
 const polar=c=>Math.atan2(c.z,c.x)
 const all=grid.cells.map((c,i)=>({...c,i})).sort((a,b)=>polar(a)-polar(b))
 const live=all.filter(c=>has[c.i]),pool=live.length>=3?live:all
 const first=(lap*3)%pool.length,group=[pool[first]]
 // Prefer immediate neighbours in the same ring, and hold the path during edits.
 for(let j=1;j<3;j++){
 const prev=group.at(-1)
 const distance=c=>Math.hypot(c.x-prev.x,c.z-prev.z)+((polar(c)-polar(prev)+tau)%tau>Math.PI?7:0)
 group.push(pool.filter(c=>!group.includes(c)).sort((a,b)=>distance(a)-distance(b))[0])
 }
 const [a,b,c]=group,face=c=>c.turn+(Math.cos(c.turn)<-.2?Math.PI:0)
 const wrap=(angle,origin)=>origin+Math.atan2(Math.sin(angle-origin),Math.cos(angle-origin))
 const A=wrap(face(a),wide[3]),B=wrap(face(b),A),C=wrap(face(c),B),end=wrap(wide[3],C+tau)
 const start=lap?wide:atRest
 route={lap,keys:[[0,...start],[7,a.x,1.3,a.z,A-.21,.63,21],[13,b.x,1.5,b.z,B,.61,21],
 [19,c.x,1.35,c.z,C,.62,20],[25,c.x,1.35,c.z,C+Math.PI,.54,20],
 [31,c.x,1.35,c.z,C+tau,.62,20],[39,0,1,0,end,wide[4],wide[5]],[40,0,1,0,end,wide[4],wide[5]]]}
 }
 return glide(route.keys,s)
}
function animateFilm(time){
 const el=$('#movieWorld');if(!el)return
 if(!document.getElementById('rain')&&time-lastFilm>=32&&(!['close','wide'].includes(filmMode)||el.dataset.still!==filmMode)){
 World.film(cameraPath(Math.max(0,(time-filmTime)/1000)));lastFilm=time;el.dataset.still=filmMode
 }
 if(filmMode==='movie'&&time-filmTime>=24000)playFilm('close')
 rafFilm=requestAnimationFrame(animateFilm)
}
function updateFilmBar(){
 const d=deskData,b=$('#filmBar');if(!b||!d)return
 const complete=d.phase===5,s=screenState
 const label=complete?'우리 반 광장':Q[d.q][1]
 const action=(title,v)=>btn(title,"playFilm('"+v+"')",v===filmMode?'green':'')
 const html='<div><small>'+esc(town.name)+'　·　'+(complete?'✦ 완성 '+(s.done||0)+' / '+(s.n||town.cap):[1,2,3,4,5][d.q]+' / 5　·　제출 '+d.submitted+'명')+'</small><h2>'+label+'</h2></div><div>'+
 (complete?action('광장','close')+action('전체 보기','wide')+action('자동','auto')+action('다시 상영','movie')+(rehearsing()?btn('별 잡기 연습','testPlane()','green'):btn(preparing()?'게임 예약':'히든 게임','gamesHome(true)')):'')+
 (rehearsing()?btn('다른 광장','testPlaza()'):btn('답변 지도','cinema=false;paintDesk()'))+(d.phase===d.q?btn(d.q===4?'광장 완성':'다음 질문','confirmNext()','green'):'')+btn('전체 화면','atlasScreen()')+ (rehearsing()?btn('수업 입구',"location.href='/teacher.html'"):btn('교사용','toggleStage()'))+'</div>'
 if(b.innerHTML!==html&&b.dataset.str!==html){b.dataset.str=html;b.innerHTML=html}
}
function lessonPlaza(d){
 if(d.phase===5&&d.q===4&&squareScene())return squareScene()
 const stage=d.q,raw=latestPoll||squareData?.poll
 const poll=stage&&raw?.n?{n:raw.n,seed:raw.seed,totals:raw.totals.map((v,i)=>stage>=[1,2,2,3][i]?v:v.map(()=>0))}:null
 const build=d.phase===5&&stage===4?null:{q:stage,part:Math.max(0,Math.min(6,Math.ceil(6*d.submitted/Math.max(1,town.cap))))}
 if(build&&stage===1&&!poll)build.part=0
 return {level:build?0:1,poll,items:[],stars:0,build,seedling:!build&&!poll}
}
function showReel(el,d){
 let first=!$('#reel')
 if(first){
 delete el.dataset.view
 el.innerHTML='<div class="classAtlas" id="reel"><div id="filmBar"></div><div id="movieWorld"></div><div class="flightSky"></div><div id="filmFoot"></div></div>'
 const sky=$('.flightSky')
 sky.innerHTML=Array.from({length:22},(_,i)=>'<b style="left:'+(16+i*31%68)+'%;top:'+(16+i*17%63)+'%;animation-delay:-'+i*.47+'s">✦</b>').join('')
 cancelAnimationFrame(rafFilm);rafFilm=requestAnimationFrame(animateFilm)
 if(d.phase<5)playFilm('close')
 else if(filmMode==='movie')playFilm('movie')
 }
 $('#reel').classList.toggle('complete',d.phase===5)
 updateFilmBar()
 if(d.phase===5){paintFilm();return}
 paintFilm()
}
function paintFilm(){
 const el=$('#movieWorld'),d=deskData,s=screenState
 if(!el||!d)return
 const end=d.phase===5,plaza=lessonPlaza(d),p=plaza.poll
 const plan=squareVote.plan(p),plots=villagePlots()
 if(end)for(const [seat,[arr,grass,floor,design]] of s.drafts||[]){
 if(!plots[seat])plots[seat]={id:'plot'+seat,a:['','','','','',arr,grass,-1,floor,design]}
 }
 const summary=p?.n?['풀과 나무','물길','꽃밭','대리석'][plan.main]+'　·　'+plan.mix.map((v,i)=>squareVote.sets[0][i]+' '+Math.round(v*100)+'%').join('　')+[1,2,3].map(i=>p.totals[i].some(Boolean)?'　·　'+squareVote.sets[i][plan.wins[i]]:'').join(''):'첫 소재 투표를 기다리고 있어요'
 const full=s.n&&s.done===s.n
 if(full&&!el.dataset.celebrated){burst($('#reel'));el.dataset.celebrated=1}
 $('#filmFoot').textContent=end?(full?'✦ 모두의 별이 모였어요!　':filmMode==='movie'?'우리 반 광장이 피어나고 있어요　': '광장 확인 '+(s.ok||0)+'명　')+(s.start?'':s.invited?'게임 준비 '+s.ready+' / '+s.n:'정원 절반 이상 '+(s.half||0)+'명　·　'+gameTitles[s.kind||0]+' 예약'):(['① 나무 아래 돌을 깔아요','② 풀과 화단이 자라요','③ 꽃이 물들어요','④ 광장의 선을 그려요','⑤ 벤치와 가로등을 세워요'][d.q]+(d.q?'　·　'+summary:''))
 const signature=JSON.stringify([end,plaza,plots.map(g=>g?.a.slice(5,10))])
 if(el._signature===signature)return
 el._signature=signature
 World.setup(el,'town',plots,{film:true,birds:end,plaza});el.dataset.still=''
 World.film(cameraPath(Math.max(0,(performance.now()-filmTime)/1000)))
}
let gardenWait=false,showAck=false,seenGarden=false,catchCount=0,catchTimer,roundOrigin=0
function welcomeGarden(){
 if(screenState.legacy||seenGarden||screenState.seen){studio();return}
 gardenWait=true;mode='waitingFilm'
 root.innerHTML='<div class="welcomeSky"><div class="space" id="welcomeWorld"></div><div id="welcomeText">교실 화면을 봐 줘. 우리 반 광장이 열리고 있어! ✨</div></div>'
 syncShow()
}
function enterGarden(){
 if(!gardenWait)return
 gardenWait=false;seenGarden=true;save();studio();syncShow()
}
function previewModel(){
 if(mode!=='studio'||!houseRow()||drawing)return null
 const d=a[9],arr=[houseRow(),...pieces.filter(x=>!World.isHome(x[0])).slice(0,31)]
 return [arr,a[6],a[8],{flower:d.flower,road:d.road,badge:'',paths:d.paths.slice(0,8)}]
}
async function syncShow(){
 clearTimeout(showTimer)
 const id=++showSeq
 try{
 if(town.phase!==5||document.hidden)return
 const model=previewModel(),str=JSON.stringify(model),now=Date.now()
 const payload={model:model&&str!==previewSent?model:null,ready:showAck&&!screenState.acked,seen:seenGarden&&!screenState.seen,caught:catchCount>0&&catchCount!==screenState.score?catchCount:0}
 let pushed=true
 const s=await api('scene',payload).catch(err=>{
 if(!payload.model)throw err
 pushed=false;return api('scene',{...payload,model:null})
 })
 if(id!==showSeq)return
 if(s.legacy){screenState=s;if(gardenWait)enterGarden();return}
 if(model&&pushed)previewSent=str
 showOffset=s.now-(now+Date.now())/2
 const prev=screenState;screenState=s
 if(gardenWait){
 const e=$('#welcomeWorld')
 if(e&&!e.dataset.loaded){
 const poll=await api('plazaPoll');e.dataset.loaded=1
 if(e.isConnected)World.setup(e,'plaza',[],{plaza:{level:1,stars:0,items:[],poll}})
 }
 if(s.seen)enterGarden()
 else if(showNow()-s.epoch>=24000&&!$('#welcomeText button')&&$('#welcomeText'))$('#welcomeText').innerHTML='<h2>우리 반 광장이 완성되었습니다!</h2>이제 나만의 정원과 집을 꾸며 주세요 ✨<br>'+btn('확인','enterGarden()','green')
 }
 if(lead()){
 updateFilmBar();paintFilm()
 if(s.start&&!prev.start&&festMenu)leaveFest()
 }
 if(s.invited)starNotice(s)
 if(s.start&&!roundOrigin&&showNow()<s.start+25000){
 roundOrigin=s.start;catchCount=Math.max(catchCount,s.score||0)
 clearInterval(catchTimer);catchTimer=setInterval(starTick,60);starTick()
 }
 }catch(err){if(gardenWait&&$('#welcomeText')&&!$('#welcomeText button'))$('#welcomeText').textContent='광장에 다시 연결하고 있어요…'}
 finally{if(id===showSeq&&!screenState.legacy){
 const time=showNow()-screenState.start
 showTimer=setTimeout(syncShow,screenState.start&&time>=0&&time<25000?1100:screenState.invited&&!screenState.start||gardenWait?1400:3500)
 }}
}
function starNotice(s){
 let bar=$('#planeNote')
 if(s.start){bar?.remove();if(showNow()>=s.start+25000)root.inert=false;return}
 if(!bar){
 bar=document.createElement('aside');bar.id='planeNote';bar.setAttribute('role','status')
 bar.innerHTML='<div class="airMail">'+paperFlight+'<div class="letterBody"></div></div>'
 document.body.append(bar)
 }
 const letter=(title,body,action='')=>'<div><strong>'+title+'</strong><small>'+body+'</small></div>'+action
 const count=s.ready+' / '+s.n+'명 준비 완료'
 const contents=lead()?letter('히든 게임 준비 중',count)
 :s.acked?letter('정원을 잠시 멈췄어',count)
 :showAck?letter('히든 게임','준비 신호를 보내고 있어…')
 :localStorage[saveKey+'-plane']?letter('히든 게임','준비되면 정원을 잠시 멈춰 줘.',btn('Ⅱ 일시정지','pauseGarden()','green'))
 :letter('히든 게임 초대장','다 같이 20초 동안 별을 잡아 보자!',btn('확인','readPlane()','green'))
 if(bar.dataset.label!==contents){bar.dataset.label=contents;bar.querySelector('.letterBody').innerHTML=contents}
 if(s.acked&&!lead())root.inert=true
}
function readPlane(){localStorage[saveKey+'-plane']=1;starNotice(screenState)}
function pauseGarden(){
 if(rehearsing()){finishStars();roundOrigin=showNow()+3000;catchCount=0;catchTimer=setInterval(starTick,60);starTick();return}
 if(drawing)return note('그리기를 마치고 눌러 줘.')
 if(mode==='studio')save()
 showAck=true;starNotice(screenState);syncShow()
}
function finishStars(){
 clearInterval(catchTimer);$('#rain')?.remove();$('#planeNote')?.remove();root.inert=false
}
// Keep the same scattered burst on every student's screen.
function starBurst(wave){
 const n=7+Math.floor(wave/3)*2,gap=86/(n-1)
 let seed=0x713b2f ^ Math.imul(wave+1,0x9e3779b1)
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const first=Math.floor(rand()*n)
 return Array.from({length:n},(_,lane)=>{
 const mid=7+lane*gap
 const clamp=x=>Math.max(6.5,Math.min(93.5,x))
 const left=clamp(mid+(rand()-.5)*gap*.49)
 const end=clamp(mid+(rand()-.5)*gap*.82)
 const delay=lane===first?0:Math.round(40+rand()*540)
 const life=Math.round(1760-46*wave+rand()*645)
 return {left,lean:end-left,delay,life,turn:Math.round((rand()-.5)*225)}
 })
}
function starTick(){
 const elapsed=showNow()-roundOrigin
 if(elapsed>=25000){finishStars();if(rehearsing()){teacher=true;roundOrigin=0;playFilm('close')}else pollGame();return}
 let e=$('#rain')
 if(!e){
 $('#ballot')?.close();e=document.createElement('div');e.id='rain';document.body.append(e)
 e.innerHTML=storySky()+'<div class="catchTitle"><b>쏟아지는 별을 잡아 줘!</b><strong></strong><small></small></div><div id="skyCatch"></div>'
 }
 const stage=$('#skyCatch')
 if(elapsed>=20000){
 const rank=rehearsing()?[{name:'나',count:catchCount,me:true},...['초코','보리','달콩','새싹'].map((name,i)=>({name,count:14+i*9}))].sort((a,b)=>b.count-a.count):screenState.rank||[]
 if(!rank.length){stage.innerHTML='';e.querySelector('b').textContent='별을 세고 있어요…';return}
 const sig=JSON.stringify(rank)
 if(stage.dataset.rank!==sig){
 e.classList.add('scored');stage.dataset.rank=sig;e.querySelector('b').textContent='우리 반 별 잡기 순위'
 stage.innerHTML='<div class="rankList">'+rank.map((r,i)=>'<div class="'+(r.me?'myRank':'')+'" style="animation-delay:'+i*.044+'s">'+(rank.findIndex(x=>x.count===r.count)+1)+'위　'+esc(r.name)+' <b>★ '+r.count+'</b></div>').join('')+'</div>'
 e.querySelector('small').textContent=rehearsing()?'연습용 순위 · 곧 광장으로 돌아가요':'곧 진로 퀴즈가 시작돼요'
 e.querySelector('strong').textContent=lead()?'총 '+rank.reduce((n,r)=>n+r.count,0)+'개':(rank.findIndex(x=>x.count===(rank.find(r=>r.me)?.count||0))+1)+'위 · '+catchCount+'개'
 }
 return
 }
 e.querySelector('strong').textContent=elapsed<0?Math.ceil(-elapsed/1000)+'초 후 시작':Math.ceil((20000-elapsed)/1000)+'초'
 e.querySelector('small').textContent=lead()?'각자 화면에서 떨어지는 별을 톡톡 눌러요!':'모은 별　★ '+catchCount
 if(elapsed<0)return

 const wave=Math.min(10,Math.floor(elapsed/1800))
 if(+stage.dataset.wave===wave)return
 stage.dataset.wave=wave
 for(const {left,lean,delay,life,turn} of starBurst(wave)){
 const age=elapsed-wave*1800-delay
 if(age>=life)continue
 const b=document.createElement('button')
 b.className='catchStar';b.setAttribute('aria-label','별 잡기')
 b.innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true"><use href="#inkStar"/></svg>'
 b.style.cssText='left:'+left+'%;--lean:'+lean+'vw;--turn:'+turn+'deg;animation-duration:'+life+'ms;animation-delay:'+(-age)+'ms'
 b.onpointerdown=ev=>{
 if(lead()||b.disabled||showNow()-roundOrigin>=20000)return
 ev.preventDefault();b.disabled=true;catchCount++;e.querySelector('small').textContent='모은 별　★ '+catchCount
 b.classList.add('caught');b.innerHTML='<span>✦ +1</span>'
 setTimeout(()=>b.remove(),350)
 if(!rehearsing()&&showNow()-roundOrigin>19300)syncShow()
 }
 b.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' ')b.onpointerdown(ev)}
 b.onanimationend=ev=>{if(ev.target===b)b.remove()};stage.append(b)
 }
}
function practiceShow(){
 examples();town.list=town.list.filter(g=>!g.mine)
 town.name='연습 마을';town.cap=25;town.canReview=true;town.phase=5;town.waiting=0
 teacher=true;mode='town';root.innerHTML=''
 box('<div id="desk"></div>');projecting=cinema=true;fest={open:true}
 squareData={level:2,places:[],stars:town.list.length,poll:{n:10,totals:[[1,6,2,1],[0,2,5,3,0],[2,8],[6,4]]}}
 screenState={n:25,done:town.list.length,half:20,ok:25}
 deskData={q:4,phase:5,rows:[],waiting:[]}
 paintDesk();if(params.has('plane'))testPlane();else playFilm('movie')
}
function testPlaza(){
 const p=squareData.poll
 p.totals[0].unshift(p.totals[0].pop());paintFilm()
}
function testPlane(){
 $('#planeNote')?.remove();teacher=false;playFilm('close');localStorage.removeItem(saveKey+'-plane')
 starNotice({ready:24,n:25})
}
