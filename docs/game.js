
const pics=assets.map(src=>Object.assign(new Image(),{src})),c=cv.getContext('2d'),animals='오리 너구리 펭귄 판다 양 다람쥐 부엉이 두더지 수달 악어 고양이'.split(' '),S=Math.sin;
let selected=0,dress=true,order=[1,2,3,4,9,0,10,8,5,6,7],hats=Array(11).fill(0),spec=Array(11).fill(0),neck=Array(11).fill(0),seen=[],start=0,delay=6,look=2.6,trick=true,manual=0,now=0;
function button(parent,name,fn){let b=document.createElement('button');b.textContent=name;b.onclick=()=>{fn();sync()};parent.append(b)}
animals.forEach((n,i)=>button(names,n,()=>{selected=i;dress=true}))
const sets=[[wear,hats,['모자 없음','빨간 모자','베레모','왕관']],[eyes,spec,['안경 없음','선글라스','동글안경']],[jewels,neck,['목 장식 없음','방울 목걸이','금목걸이','나비넥타이','리본','목도리']]]
for(let [el,arr,labels] of sets)labels.forEach((n,i)=>button(el,n,()=>arr[selected]=i))
clearAll.onclick=()=>{for(let [,arr] of sets)arr[selected]=0;sync()}
function sync(){panel.hidden=!dress;[...names.children].forEach((b,i)=>b.classList.toggle('on',selected==i));for(let [el,arr] of sets)[...el.children].forEach((b,i)=>{b.classList.toggle('on',arr[selected]==i);b.setAttribute('aria-pressed',arr[selected]==i)});room.className=dress?'':'on';closet.className=dress?'on':''}
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function peek(){seen=shuffle(order.slice(0,8)).slice(0,2+Math.floor(Math.random()*3))}
function reset(){start=now;delay=4+5*Math.random();look=2+Math.random();trick=Math.random()<.55;manual=0;peek()}
room.onclick=()=>{location.href="monitor.html";return;dress=false;if(!order.slice(0,8).includes(selected))[order[5],order[order.indexOf(selected)]]=[selected,order[5]];reset();if(!seen.includes(selected))seen[0]=selected;seen=[...new Set(seen)];sync()}
closet.onclick=()=>{dress=true;sync()};mix.onclick=()=>{shuffle(order);dress=false;reset();sync()}
turn.onclick=()=>{dress=false;start=now-delay+.34;manual=0;sync()};fake.onclick=()=>{dress=false;reset();trick=true;manual=now+.8;sync()}
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function line(x,y,a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function grad(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function scarf(i,face){
let n=neck[i]
if(n){
c.save();if(face){c.translate(14,face.neck);c.scale(i===0?.66:1,1)}else {c.translate([0,3,-6,-4,0,-2,0,0,0,6,1][i],[188,209,188,208,188,208,184,199,192,185,192][i]);c.scale([.47,.94,.78,.94,1.03,.92,1.03,.96,.90,.83,.86][i],1)}
let gold=grad(-8,70,'#ffe693','#b36415'),ruby=grad(-12,49,'#ff795f','#851c23')
function loop(d,w,col){c.beginPath();c.moveTo(-84,-9);c.quadraticCurveTo(-72,d,-31,d);c.quadraticCurveTo(30,d,84,-10);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}
if(n<=2){let d=n==1?14:46;loop(d,n==1?14:10,n==1?ruby:gold);if(n==2){loop(d,3,'#ffec9d');}c.translate(-31,d);line(0,0,0,12,7,'#f8c65c');oval(0,27,21,22,'#8a4d20');oval(0,25,20,20,n==1?ruby:gold);if(n==1){oval(1,34,4,4,'#401418');line(2,34,8,43,3,'#401418')}else{oval(0,25,15,15,'#ffe090');oval(0,25,12,12,'#db9234')}oval(-7,15,6,4,'#fffad7')}
if(n==3||n==4){let ink=n==3?'#187476':'#996aba';loop(5,8,ink);c.translate(-26,8);for(let j of [-1,1]){c.save();c.rotate(j*.44);if(n==4)line(0,4,0,46,11,ink);c.restore();oval(j*23,0,23,19,grad(-20,40,n==3?'#81e7db':'#ebc8ff',ink));if(n==4)oval(j*26,0,12,9,'#76489a')}oval(0,0,13,14,ink)}
if(n==5){box(24,0,31,91,9,'#9c2938');for(let y of [30,58])box(24,y,31,11,1,'#ffa93c');loop(15,38,'#91253a');for(let x of [-69,-32,6,49])line(x-4,x==49?-12:-3,x+2,x==49?19:29,11,'#ffb34c')}
c.restore()}
}
const parts=[[2,66,408,287],[429,85,410,274],[857,74,384,279],[20,527,378,192],[430,524,392,191],[865,444,372,346],[18,898,390,305],[423,881,402,267],[844,862,403,338]]
function item3(n,x,y,w,h,angle=0,shadow=1){
 c.save();c.translate(x,y);c.rotate(angle)
 if(shadow){c.shadowColor='#3f170f65';c.shadowBlur=Math.max(2,w*.04);c.shadowOffsetY=w*.03}
 c.drawImage(pics[13],...parts[n],-w/2,-h/2,w,h);c.restore()
}
const fit=[
 [-17,79,123,48,166,91,151],
 [-22,111,139,63,207,161,193],
 [-32,97,144,54,187,137,184],
 [-41,109,144,69,207,162,196],
 [-44,94,135,57,187,150,185],
 [-29,97,145,64,210,157,181],
 [-24,102,155,71,191,176,188],
 [-29,101,139,59,187,144,180],
 [-31,89,173,53,192,148,205],
 [-15,72,116,48,180,149,171],
 [-30,94,122,55,187,144,173]]
function costume(i,face){
 let [x,y,w,top,yn,nw,hw]=fit[i],n=neck[i],g=spec[i],h=hats[i]
 if(face){x=0;y=face.eye;w=[168,158,165,162,156,172,156,153,190,147,151][i];top=face.hat-6;yn=face.neck;nw=i?160:98;hw=i?191:166}
 let a=face?0:.055,center=face?0:(i===0?-2:-6)
 if(n===5)scarf(i,face)
 if(n===1)item3(6,center,yn+nw*.175,nw,nw*.56,-a)
 if(n===2)item3(5,center,yn+nw*.33,nw,nw*.81,-a)
 if(n===3||n===4)item3(n===3?7:8,center+x*.4,yn+14,i?84:68,n===3?50:65,-a)
 if(g)item3(g===1?3:4,x+4,y,w,w*.48,a)
 if(h===1)item3(0,center-6,top-hw*.205,hw,hw*.58,-.08)
 if(h===2)item3(1,center,top-hw*.155+(i===7?23:0),hw*.96,hw*.46,-.13)
 if(h===3)item3(2,center,top-hw*.19,hw*.70,hw*.50,-.06)
}
function animal(i,x,y,k,t,act=-1,holding=act>=0){
c.save();c.translate(x,y);c.scale(k,k);let p=3.3*t+i*1.76;c.rotate(.046*S(p));c.translate(0,-443-5*S(p*2))
c.save()
if(holding){
 let w=[64,94,92,95,115,96,103,103,91,96,92][i]
 c.beginPath();c.moveTo(-222,-50);c.lineTo(222,-50);c.lineTo(222,196);c.lineTo(w-19,207);c.bezierCurveTo(w+4,267,w+6,338,w-1,364);c.lineTo(w-1,449);c.lineTo(-w+1,449);c.lineTo(-w+1,364);c.bezierCurveTo(-w-6,338,-w-4,267,19-w,207);c.lineTo(-222,196);c.closePath();c.clip()
}
let cell={10:[100,0],9:[559,0],8:[1014,0],2:[106,512],4:[548,512],6:[994,512]}[i]
if(i===8)c.drawImage(pics[9],20,70,535,810,-147,0,294,445)
else if(!i)c.drawImage(pics[5],-120,0,240,443)
else if(cell)c.drawImage(pics[2],...cell,416,512,-169,0,338,429)
else c.drawImage(pics[1],i%4*443.5,Math.floor(i/4)*443.5,443,443,-221,0,443,443)
c.restore();costume(i)
if(act>=0)work(i,[5,2,3,1,0,4][act],t)
c.restore()}
function rabbit(p,t,e){
let b=pics[3],w=b.width/3,H=b.height,A=w*p;
c.save();c.translate(800,463);c.scale(.438,.438);c.rotate(p==0?.035*S(5*t):0);c.translate(-w/2,-H)
let split=H*.182;
c.drawImage(b,A,split,w,H-split,0,split,w,H-split)
c.save();c.translate(0,split);c.transform(1,0,.035*S(6*t),.72+.51*e+.025*S(6*t),0,0);c.drawImage(b,A,0,w,split+1,0,-split,w,split+1);c.restore()
c.restore()}
let xs=[369,648,952,1231,185,499,1101,1415],actions=[0,4,2,5,1,3,0,2]
const lineup=[1,2,3,4,5,0,6,7,8,9,10],tones=['#83cfea','#f6b271','#a5d8dd','#eeab9c','#bcb2ee','#efc787','#98cdbf','#beb6e1','#f4cb76','#c5dc89','#f5b798']
let rollTo=5,rollNow=5,lastTick=0
const loopIndex=x=>(x%11+11)%11
const distSeat=x=>((x+16.5)%11+11)%11-5.5
const seatX=d=>800+d*129+82*Math.max(-1,Math.min(1,d))
function selectPet(i){sound('pick');selected=i;rollTo+=distSeat(lineup.indexOf(i)-rollTo);if(studentMode)choose();else sync()}
function closetScene(t){
 let dt=Math.min(.1,Math.max(0,t-lastTick));lastTick=t
 rollNow+=(rollTo-rollNow)*(1-Math.exp(-11*dt))
 if(Math.abs(rollTo-rollNow)<.002)rollNow=rollTo
 c.drawImage(pics[4],0,0,1600,720)
 c.fillStyle=grad(0,640,'#1b2b3066','#25413f14');c.fillRect(0,0,1600,640)
 let seats=lineup.map((i,j)=>[i,distSeat(j-rollNow)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
 for(let [i,d] of seats){
  let focus=Math.max(0,1-Math.abs(d)),x=seatX(d),z=.444+.50*focus,y=541+15*focus
  c.save();c.globalAlpha=Math.min(1,(5.5-Math.abs(d))*3)
  footprint(x,y-5,181*z,26*z);oval(x,y-6,103*z,10*z,'#743e272d')
  animal(i,x,y+[24,14,24,14,26,14,24,14,14,24,24][i]*z,z,t)
  c.restore()
 }
 closetHud()
}
const picked=(x,y)=>closetPick(x,y)
function render(t){closetScene(t)}
cv.onclick=ev=>{if(!tabletMode||studentMode&&mode==='closet')picked(...ptr(ev))}

const colors=['#db4141','#294ea6','#f1bb18','#308b53','#79402c','#f77729','#282731','#54baf0'],items=['사탕','과자','게임기','만화책','젤리','접시'],spots=[[375,388,229],[223,628,226],[1192,452,246],[1406,682,224],[1150,714,184],[800,542,520]]
let tabletMode=true,G,active=-1,pid=null,pen=0,free=false,strokes=[],tip=null
const clock=()=>performance.now()/1000,rand=([a,b])=>a+Math.random()*(b-a)
function stop(){active=-1;if(!rub)pid=null;tip=null} // 문지르는 손가락은 놓치지 않습니다
// 게임 규칙: 혼자 하기와 우리 반 게임이 같은 함수를 씁니다.
function planBoard(at,heat,last,random=Math.random){ // 끝이 가까울수록 짧아지고, 가끔 돌아섰다가 바로 다시 봅니다
 let double=at>0&&!last&&random()<cfg.double,[a,b]=cfg.board,end=at+(double?.9+.5*random():(a+(b-a)*random())*(1-cfg.ramp*heat))
 return {double,end,fake:!double&&random()<cfg.fakeChance?at+(end-at)*.5:-99}
}
function heatOf(at,list){return Math.min(1,Math.max(at/cfg.limit,...list.map(pr=>pr.reduce((a,b)=>a+b,0)/6)))}
const rushNow=(at,heat)=>cfg.limit-at<=60||heat>=.8
function speed(n,h){let v=1;if(n<5)for(let [s,k] of boost)if(h>=s-1e-6)v=k;return v}
function nextBoost(n,h){return n<5?boost.map(b=>b[0]).find(s=>s>h+1e-6)??Infinity:Infinity}
function heldWork(n,h){if(n>4)return h;let sum=0;boost.forEach(([s,k],i)=>{let e=boost[i+1]?.[0]??Infinity;sum+=Math.max(0,Math.min(h,e)-s)*k});return sum}
const BAIT=.8 // 맞은 친구가 이만큼 딴짓하면 선생님이 곧 돌아봅니다
const hitOn=g=>!!g.hit&&g.time>=g.hit.at&&g.time<g.hit.end&&g.wiped!==g.hit.n
function nextBoard(at){let heat=at?heatOf(at,[G.progress]):0,p=planBoard(at,heat,G.double);G.facing=false;G.since=at;G.end=p.end;G.fake=p.fake;G.double=p.double}
function newRound(wait=true){rub=null;doneAt=[];stepSeen=-1;stop();strokes=[];G={auto:0,time:0,last:clock(),progress:[0,0,0,0,0,0],points:0,turns:0,release:0,waiting:wait,finished:false,pause:false,rushAt:-1,double:false,item:0,itemId:0,hit:null,wiped:0,wipe:0,safe:0,nextHit:rand([12,20]),esc:-1,judged:true,baitOk:0,gifted:false,toast:null,fly:null};nextBoard(0)}
function caught(){if(!G.release)bonks.delete('me');return G.release>0}
function detect(){let g=G;if(!g.facing||g.time<g.since+cfg.grace-1e-6||caught())return;let fun=active>=0&&active<5
if(fun||cfg.pretend&&active!==5){g.caughtAt=g.time;g.points--;g.lostFun=fun;if(fun)g.progress[active]=Math.max(0,g.progress[active]-cfg.loss);g.release=g.turns+1;stop()}
else if(!g.judged){g.judged=true;if(g.esc>=g.since+cfg.grace*.3&&!g.item)gain('아슬아슬 탈출! 아이템 획득')}}
function gain(s){G.item=1+Math.floor(Math.random()*3);G.itemId++;toast(s)}
function toast(s){G.toast={s,at:clock()}}
function escape(){let g=G;if(g.facing&&active>=0&&active<5&&g.time<g.since+cfg.grace&&g.time-g.holdStart>=1)g.esc=g.time}
function soloItems(){let g=G,fun=active>=0&&active<5 // 혼자 할 때는 아이템이 가끔 날아옵니다
if(g.time>=g.nextHit){if(!caught())g.hit={k:1+Math.floor(Math.random()*3),at:g.time,end:g.time+cfg.blind,n:(g.hit?.n||0)+1,bait:false};g.nextHit=g.time+cfg.blind+rand([12,20])}
if(hitOn(g)&&!g.hit.bait&&!g.facing&&fun&&g.time>=Math.max(g.hit.at,g.holdStart)+BAIT&&g.time>=g.since+1.2){g.hit.bait=true;g.end=Math.min(g.end,g.time+.7);g.fake=-99}}
function shoot(){let g=G;if(!g.item||caught())return
if(studentMode){wantFire=g.itemId;fireAt=clock();send('fire',{item:g.itemId});return}
g.fly={k:g.item,at:clock()};g.item=0;if(!g.facing){g.end+=2.5;g.fake=-99}toast('앞자리 친구 명중! 선생님이 한눈파는 중')}
function step(t){if(studentMode){remoteTime();return}if(film)return;
let g=G,dt=Math.max(0,t-g.last);g.last=t
if(g.waiting||g.pause||g.finished)return
let target=Math.min(cfg.limit,g.time+dt)
while(g.time<target){
soloItems();detect()
let boundary=g.facing&&g.time<g.since+cfg.grace?g.since+cfg.grace:g.end
let to=Math.min(target,boundary),id=active,held=g.time-g.holdStart
if(id>=0)to=Math.min(to,g.holdStart+nextBoost(id,held))
if(id===5&&!free)g.auto=Math.min(1,g.auto+(to-g.time)/cfg.paint);if(id>=0){let d=id==5?cfg.paint:cfg.fun;g.progress[id]=Math.min(1,g.progress[id]+(to-g.time)*speed(id,held)/d);if(g.progress[id]>=1-1e-9){g.progress[id]=1;if(!(id===5&&cfg.pretend))stop();if(id<5&&!g.gifted){g.gifted=true;if(!g.item)gain('첫 딴짓 완성! 아이템 획득')}}}
g.time=to;if(g.rushAt<0&&rushNow(to,heatOf(to,[g.progress])))g.rushAt=to
if(g.progress.every(x=>x>=1)||to>=cfg.limit){g.finished=true;stop();if(g.progress.every(x=>x===1))showEnd(true);break}
if(to>=g.end){if(g.facing){if(g.release===g.turns)g.release=0;nextBoard(to)}else{g.facing=true;g.judged=false;g.turns++;g.since=to;g.end=to+rand(cfg.watch)}}
detect()
}}
const ptr=e=>{let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*1600/r.width,(e.clientY-r.top)*900/r.height]}
function enterDesk(){tabletMode=true;document.body.classList.add('desk');G.last=clock();G.pause=false}
function leaveDesk(){stop();tabletMode=false;document.body.classList.add('desk');dress=true;sync();play.textContent='태블릿으로 돌아가기';if(G.finished){newRound();play.textContent='태블릿 시작'}}
function pauseGame(){if(network){if(studentMode&&active>=0){input(-1);stop()}return}if(film)return;if(tabletMode&&!G.waiting&&!G.finished){step(clock());stop();G.pause=true}}
window.addEventListener('blur',pauseGame);document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()})
// 꾹 눌러도 브라우저의 선택 표시, 돋보기, 메뉴가 나오지 않게 합니다. 별명 칸은 그대로 둡니다
for(let k of ['contextmenu','selectstart','dragstart'])document.addEventListener(k,e=>{if(e.target.closest?.('input,a')&&k!=='dragstart')return;e.preventDefault()})
for(let k of ['touchstart','touchmove'])cv.addEventListener(k,e=>{if(e.cancelable&&tabletMode&&!(studentMode&&mode))e.preventDefault()},{passive:false}) // 캐릭터 고르기는 클릭을 쓰므로 막지 않습니다
cv.onpointerdown=e=>{
if(studentMode&&mode)return
let desk=tabletMode&&!bigScreen&&!film&&!G.pause&&!G.finished&&!G.view&&!G.waiting
if(desk&&G.item){let [x,y]=ptr(e);if(x<300&&y>762){e.preventDefault();step(clock());shoot();return}}
if(!tabletMode||pid!==null||!e.isPrimary||e.button!==0)return
e.preventDefault();let [x,y]=ptr(e)
if(host||studentMode&&(mode||!connected||clock()-lastHeard>4))return
if(bigScreen){
 if(y<83&&x>1370)mon.pause=!mon.pause
 else if(y<83&&x>1155&&!mon.watch){mon.pause=false;mon.next=mon.at+.24;mon.fake=-99}
 else if(y>=83&&y<150&&x>1350)location.href='태블릿미리보기.html'
 return
}
if(!film&&G.waiting&&x>1340&&y>90&&y<174){location.href='모니터미리보기.html';return}

if(film){if(x>1325&&y<120)closeEnd();return}
step(clock());if(film)return
if(desk&&hitOn(G)&&y<268&&x>300&&x<1400){pid=e.pointerId;rub=[x,y];cv.setPointerCapture(pid);return}
if(studentMode&&(y<170||y>818&&x>1270))return
if(x>1270&&y>818&&!caught()&&!G.pause&&!G.view){showEnd();return}

if(x<253&&y<108){leaveDesk();return}
if(x>1410&&y<109&&!G.waiting&&!G.finished){G.pause=!G.pause;stop();return}
if(G.finished&&(G.view||y>470&&y<546)){G.view=!G.view;return}if(G.finished||G.pause){if(x>510&&x<1090&&y>526&&y<701){if(G.finished)newRound(false);else G.pause=false}return}
if(caught())return
let id=spots.findIndex(([a,b,w],i)=>Math.abs(x-a)<(i==5?244:w*.56)&&Math.abs(y-b)<(i==5?212:117))
if(id<0||G.progress[id]>=1&&!(id===5&&cfg.pretend))return
G.waiting=false;G.holdStart=G.time;active=id;pid=e.pointerId;cv.setPointerCapture(pid);if(studentMode)input(id);else detect()
}
let rub=null,wantFire=0,fireAt=0,wipeSent=0
function release(e){if(tabletMode&&e.pointerId===pid){step(clock());if(rub){rub=null;pid=null;return}if(studentMode)input(-1);else escape();stop()}}
cv.onpointermove=e=>{ // 가려진 화면을 문질러 닦기
if(!rub||e.pointerId!==pid)return;let [x,y]=ptr(e);if(!hitOn(G)){rub=null;pid=null;return}
G.wipe=Math.min(1,G.wipe+Math.min(160,Math.hypot(x-rub[0],y-rub[1]))/3200);rub=[x,y]
if(G.wipe>=1){G.wiped=G.hit.n;rub=null;pid=null;toast('깨끗해졌다!');if(studentMode)send('wipe',{n:G.wiped})}}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=release
function meter(x,y,w,p,color){box(x,y,w,12,6,'#152b4070');if(p>0)box(x,y,w*p,12,6,color)}
function percent(v){return Math.floor(100*v)+'%'}
function drawDish(x,y,k){
c.save();c.translate(x,y);c.scale(k,k*.86);c.shadowColor='#6c390c66';c.shadowBlur=18;c.shadowOffsetY=12;c.drawImage(pics[7],1024,512,510,510,-259,-255,558,558);c.restore()
}
function dish(t,sample=false){
drawDish(800,542,1);c.save();c.beginPath();c.roundRect(602,371,396,342,40);c.clip()
let p=G.progress[5],q=sample?1:G.auto,bx=800,by=542,tint='#256988'
if(sample||!free||G.auto>0){
// 접시 그림: 스케치(0~30%) → 채색(30~75%) → 마지막 라인(75~100%) 순서로, 단계마다 위에서부터 나타납니다.
const ph=336,pw=ph*pics[14].naturalWidth/pics[14].naturalHeight*1.16,px=800-pw/2,py=374
const steps=[[0,.3],[.3,.75],[.75,1]].map(([a,b])=>Math.max(0,Math.min(1,(q-a)/(b-a)))),now=q<.3?0:q<.75?1:2
function layer(n,from,to,alpha=1){if(to<=from)return;c.save();c.beginPath();c.rect(px,py+ph*from,pw,ph*(to-from));c.clip();c.globalAlpha=alpha;c.drawImage(pics[14+n],px,py,pw,ph);c.restore()}
c.save();c.globalCompositeOperation='multiply'
layer(0,steps[2],steps[0]);layer(1,0,steps[1]);layer(2,0,steps[2])
c.restore();bx=800+105*S(t*6);by=py+ph*steps[now];tint=['#6b6862','#7f9fd6','#8a5527'][now]
}
for(let a of strokes){let [x,y]=a.pts[0];c.strokeStyle=a.color;c.lineJoin=c.lineCap='round';c.lineWidth=10;c.beginPath();c.moveTo(x,y);for(let v of a.pts)c.lineTo(...v);c.stroke();oval(x,y,5,5,a.color)}
c.restore()
if(active==5){if(tip)[bx,by]=tip;line(bx+23,by-26,bx+150,by-155,13,'#70291d');line(bx+13,by-15,bx+42,by-46,14,'#b6c8cf');line(bx,by,bx+16,by-18,11,free?colors[pen]:tint)}
}
function portrait(i,t,penalty){
 const g=G,age=Math.max(0,g.time-(g.caughtAt||0)),p=penalty?1-Math.pow(1-Math.min(1,age/.36),3):0
 const x=420+380*p,y=148+385*p,r=129+84*p
 c.save();c.translate(x,y);c.scale(r/180,r/180)
 c.shadowColor='#41261059';c.shadowBlur=17;c.shadowOffsetY=7
 oval(0,0,181,181,'#f7efe0');c.shadowColor='transparent'
 oval(0,0,181,181,penalty?'#c9402a':'#f7efe0')
 oval(0,0,174,174,grad(-170,335,penalty?'#ff976d':'#70cbea',penalty?'#ffd58a':'#e0f6ff'))
 c.clip()
 const row=Math.floor(i/4),col=i%4,act=active
 const pulse=Math.sin(t*7),v=Math.sin(t*3.7),hat=hats[i]
 if(penalty){
   // Keep the complete pose together and sway about the base of the torso.
   const y0=[0,352,710][row],height=[341,339,344][row]
   const sway=.078*S(3.7*t+i*1.76)+.012*S(7.4*t)
   c.translate(0,186+3*v)
   c.rotate(sway)
   c.translate(0,-height+(hat?15:0))
   c.drawImage(pics[8],362*col,y0,362,height,-181,0,362,height)
   costume(i,{
     eye:[127,145,146,144,499,491,495,489,832,816,846][i]-y0,
     hat:[81,95,106,96,447,444,454,465,803,788,799][i]-y0,
     neck:[235,239,238,241,592,586,592,575,946,939,952][i]-y0
   })
   c.restore()
   return
 }
 c.translate(0,3*v)
 c.rotate(act==3?.075*S(t*3):act==2?.035*pulse:.03*v)
 c.scale(1.09,1.09);c.translate(0,(hat?-139:-161))
 animal(i,0,443,1,t)
 if(act>=0)work(i,act,Math.max(0,t-g.holdStart),g.progress[act],false)
 c.restore()
}
const coats=['#fff0d8','#80513c','#504c55','#443735','#f8e7ca','#d9924f','#bf804d','#4a4551','#814733','#88ad46','#f4a442']
function plush(x,y,w,h,col,a=0){
 c.save();c.translate(x,y);c.rotate(a);c.scale(w,h)
 let fill=c.createRadialGradient(-.33,-.5,.05,0,0,1.17)
 fill.addColorStop(0,col);fill.addColorStop(.62,col);fill.addColorStop(1,col)
 oval(0,0,1,1,fill);oval(0,0,1,1,grad(-1,2,'#ffffff45','#32110d60'));c.restore()
}
function limb(i,d,x,y,front,angle=0){
 let color=coats[i],ax=d*(i===0?63:91),ay=i===0?226:218
 let ex=ax+d*18,ey=Math.max(ay+37,y+19)
 if(!front){
  c.save();c.lineWidth=46;c.lineCap='round';c.strokeStyle=color;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(ex+d*32,ey+26,x,y);c.stroke()
  c.strokeStyle=grad(ay-48,145,'#ffffff30','#38161550');c.stroke();c.restore()
 }else{
  c.save();c.shadowColor='#35170d4a';c.shadowBlur=6;c.shadowOffsetY=4
  let paw=i==7?'#f49a74':i==10?'#ffe7c0':color
  plush(x,y,32,24,paw,angle||-d*.54)
  c.shadowColor='transparent'
  plush(x-13*d,y-12,13,12,paw);c.restore()
 }
}
function object(id,w,h){
 let [x,y,sw,sh]=[[22,109,488,287],[538,39,434,416],[1016,124,502,265],[12,533,508,439],[575,514,357,462],[1024,514,475,463]][id]
 c.drawImage(pics[7],x,y,sw,sh,-w/2,-h/2,w,h)
}
function work(i,id,t,amount=0,hands=true){
 let s=S(t*6),v=S(t*3.4),q=S(t*11),mouthX=[-49,-46,-44,-51,-44,-49,-41,-86,-30,-19,-44][i],mouthY=[143,163,122,161,140,144,132,164,157,161,143][i]
 let x=-14,y=242,angle=.05*v,lx=-93,rx=86,ly=249,ry=245
 const snack=id===0||id===1||id===4
 let bite=.5+.5*S(t*(id===4?6.5:4.6)-Math.PI/2)
 let size=(id==0?104:id==1?86:72)*(1-.42*amount)
 if(snack){
   x=-9+(mouthX+9)*bite;y=249+(mouthY+13-249)*bite;angle=.17*v
   lx=x-size*.39;rx=x+size*.39;ly=y+size*.26;ry=ly+5
 }else if(id===2){
   y=222+4*q;angle=.11*s;lx=x-83;rx=x+83;ly=y-83*angle+7;ry=y+83*angle+5
 }else if(id===3){
   y=219+4*v;angle=.055*v;lx=x-88;rx=x+88;ly=y+30-88*angle;ry=y+30+88*angle
 }else{
   x=-8;y=263;lx=-88;ly=260;rx=42+32*s;ry=196+7*q
 }
 if(hands)for(let side of [-1,1])limb(i,side,side<0?lx:rx,side<0?ly:ry,false)
 c.save();c.translate(x,y);c.rotate(angle);c.shadowColor='#44221144';c.shadowBlur=5;c.shadowOffsetY=4
 if(snack){
   c.save()
   if(id==1){c.beginPath();c.rect(-size,-size,2*size,2*size);for(let j=0;j<Math.floor(amount*4);j++){let a=j*1.8;c.moveTo(size*(.48*Math.cos(a)+.18),size*.48*S(a));c.arc(size*.48*Math.cos(a),size*.48*S(a),size*.18,0,Math.PI*2)}c.clip('evenodd')}
   object(id,size,id===0?size*.6:id===4?size*1.2:size);c.restore()
   if(bite>.7)for(let j=0;j<4;j++)oval(30+j*8,12+27*S(t*8+j),3,3,id==4?'#c9f46f':'#ffd585')
 }else if(id==2){object(2,215,108);oval(80,-12,6,6,q>0?'#fffcb0':'#ffb396')}
 else if(id==3){
   let page=(t*.67)%1,opening=Math.min(1,.25+4*t)
   c.scale(opening,1);object(3,216,129);c.shadowColor='transparent'
   if(page<.32){let z=Math.PI*page/.32;c.fillStyle='#fff9ed';c.beginPath();c.moveTo(0,-51);c.lineTo(99*Math.cos(z),-55-20*S(z));c.lineTo(99*Math.cos(z),46-21*S(z));c.lineTo(0,59);c.fill()}
 }else{
   object(5,182,79);c.shadowColor='transparent'
   let X=rx-x-46,Y=ry-y+58
   c.strokeStyle=free?colors[pen]:'#48a7bf';c.lineWidth=7;c.beginPath();c.ellipse(0,0,35,13,0,0,Math.PI*2);c.stroke()
   line(X,Y,X+110,Y-139,10,'#812d20');line(X+6,Y-8,X+25,Y-32,11,'#becbd2');line(X,Y,X+8,Y-10,8,c.strokeStyle=free?colors[pen]:'#287692')
 }
 c.restore()
 if(!hands)return;limb(i,-1,lx,ly,true);limb(i,1,rx,ry,true)
 if(id===2){plush(lx+13,ly-9+3*q,12,14,coats[i]);plush(rx-12,ry-8-4*q,12,14,coats[i])}
}
function breeze(t,board=false){
 c.save()
 const length=board?410:253
 for(let n=0;n<6;n++){
  let start=n*15+2,billow=48+32*S(t*1.7+n*.15)+9*S(t*3.1),end=start+billow+10*n
  let y=length-8*S(n*1.7+t*1.5)
  c.beginPath();c.moveTo(start,0);c.bezierCurveTo(start-8,90,end-75,y*.69,end,y)
  c.quadraticCurveTo(end+17,y+8,end+32,y-8)
  c.bezierCurveTo(end-31,y*.68,start+12,62,start+18,0)
  c.fillStyle=n%2?'#ffffff85':'#e7f6ff8a';c.fill();c.strokeStyle='#ffffffa0';c.lineWidth=1.4;c.stroke()
 }
 c.restore()
}
function friend(t){
 c.save();c.beginPath();c.rect(937,9,288,260);c.clip();c.translate(1056,296);c.rotate(.037*S(2.4*t))
 c.drawImage(pics[10],0,627,627,627,-152,-247+4*S(3*t),304,304);c.restore()
}
let film=null
const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
function showEnd(auto=false){stop();film={at:clock(),auto,sample:!G.auto&&!strokes.length}}
function closeEnd(){film=null;G.last=clock()}
function showPlate(x,y,k,t){
 c.save();c.translate(x,y);c.scale(k,k*1.15);c.translate(-800,-542);dish(t,film.sample);c.restore()
}
function sleeve(i,d,b){
 let row=i>>2,sy=[0,352,710][row],w=[111,146,146,147,132,143,137,146,145,149,145][i],top=[114,114,118,114,105,109,99,94,121,105,115][i]
 c.save();c.translate(d*(i?70:46),230);c.scale(d,1)
 c.rotate((i?2.55:2.30)+.023*d*b)
 c.scale(1.17,.77);c.translate(-w+32,-top-101)
 c.beginPath()
 c.moveTo(w-52,top+86)
 c.bezierCurveTo(w-49,top+69,w-27,top+46,w-24,top+22)
 c.bezierCurveTo(w-16,top-13,w+29,top-11,w+29,top+29)
 c.bezierCurveTo(w+27,top+69,w+5,top+106,w-19,top+121)
 c.quadraticCurveTo(w-66,top+134,w-52,top+86);c.clip()
 c.drawImage(pics[8],(i%4)*362,sy,362,340,-181,0,362,340)
 c.restore()
}

function washing(t){
 let bob=S(t*10)*4

 c.save();c.translate(selected?105:92,266+bob);c.rotate(.045*S(t*10))
 let red=c.createLinearGradient(-50,0,50,0)
 ;['#ad101d','#fc4c41','#e9292e','#a2091d','#70071c'].forEach((v,i)=>red.addColorStop(i/4,v))
 c.beginPath();c.moveTo(-51,-53);c.lineTo(-39,51);c.bezierCurveTo(-36,73,36,73,39,51);c.lineTo(51,-53);c.fillStyle=red;c.fill()
 for(let j=-4;j<=4;j++)line(j*10,-34,j*7.6,50-6*(j/4)**2,2,'#ffefdf32')
 oval(0,-53,53,18,'#fff8ed');oval(0,-53,49,15,grad(-68,30,'#6d1228','#ca8174'));oval(0,-48,44,10,'#856566')
 for(let d of [-1,1]){
 c.save();c.translate(12*d,-48);c.rotate(d*.19+.14+.04*S(10*t))
 line(0,0,0,-106,8,d>0?'#be4420':'#392639');line(-2,0,-2,-103,2,'#ffffff50')
 line(0,-96,0,-121,8,'#85808a');line(-2,-96,-2,-121,2,'#fff4d4')
 c.beginPath();c.moveTo(-5,-122);c.quadraticCurveTo(-8,-135,1,-148);c.quadraticCurveTo(7,-136,5,-122);c.fillStyle=grad(-148,26,'#3e2016','#bb7235');c.fill();c.restore()
 }
 c.restore()
 c.save();c.translate(selected?-105:-93,275-bob);c.rotate(.16+.07*S(t*10))
 oval(0,7,86,60,'#b3a491');oval(0,0,86,60,grad(-60,120,'#fffefa','#e4dfd7'))
 oval(0,0,36,25,grad(-25,50,'#c6b8a9','#fffefa'))
 ;['#e98066','#e7bc55','#5aa970','#7bbecf','#455884','#95514b','#de8041','#413445'].forEach((color,j)=>{
 let a=j*Math.PI/4,x=60*Math.cos(a),y=40*Math.sin(a)
 oval(x,y,16,12,'#fff');oval(x,y-1,16,11,'#bdb2a2');oval(x,y+1,14,9,color);oval(x+4,y-2,6,2,'#ffffff55')
 });c.restore()
 for(let d of [-1,1])sleeve(selected,d,bob)
}
function hero(x,y,k,t,carry){
 c.save();c.translate(x,y);c.scale(-k,k);c.rotate(.04*S(10*t));animal(selected,0,0,1,t,-1,!!carry)
 if(carry){
  c.translate(0,-443);if(carry==='wash'){washing(t);c.restore();return}let w=86,h=257
  for(let d of [-1,1])limb(selected,d,d*w,h,false)
  {c.save();c.scale(-1,1);showPlate(0,226,.375,t);c.restore()}
  for(let d of [-1,1])limb(selected,d,d*w,h,true)
 }
 c.restore()
}
function movie(now){
 let t=now-film.at
 if(t>=11.5){closeEnd();return}
 if(t<7.5){
  c.drawImage(pics[4],0,0,1600,900)
  let a=smooth(t/2.6),pass=smooth((t-2.6)/1.15),cheer=smooth((t-4.25)/.4),x=85+445*a
  oval(1060,781,161,25,'#623b2035');oval(x,784,123,19,'#623b2033')
  c.drawImage(pics[10],cheer>.4?627:0,0,627,627,730,126-13*cheer*Math.abs(S(t*7)),674,674)
  hero(x,798-(1-a)*Math.abs(S(t*10))*18,1.04,t,t<2.6?'plate':'')
  if(t>=2.6){let zoom=smooth((t-4)/.8);showPlate(530+pass*425-zoom*113,571-144*pass-90*S(pass*Math.PI)+zoom*138,.39+.25*zoom,t)}
  label(t<2.6?'선생님, 다 그렸어요!':t<4.5?'어디 한번 볼까?':'우와! 정말 멋지게 그렸네!',800,88,40,'#fff7df','#4c3019')
  if(t>4.4)for(let j=0;j<12;j++){let a=j*.524,r=204+15*S(t*4+j),x=842+r*Math.cos(a),y=565+r*S(a),m=6+5*S(t*5+j);line(x-m,y,x+m,y,4,'#ffdb50');line(x,y-m,x,y+m,4,'#fff8c1')}
 }else{
  let p=(t-7.5)/4,enter=smooth((p-.78)/.22),x=-90+1480*Math.min(1,p/.91),y=805-190*enter
  c.drawImage(pics[11],0,0,1600,900);breeze(t,true)
  c.save();c.globalAlpha=1-smooth((p-.92)/.08);oval(x,y-7,104,16,'#59320b38');hero(x,y-14*Math.abs(S(t*10)),.94-.41*enter,t,'wash');c.restore()
  label('붓 씻으러 화장실로 총총!',620,106,37)
 }
 if(!host)label('건너뛰기',1460,65,27);meter(70,861,1460,t/11.5,PAPER)
}
function desk(t){
step(t);if(film){movie(t);return}let g=G,u=g.time-g.since,f=g.time-g.fake,e=g.facing?1:Math.max(0,Math.min(1,6*(g.time-g.end+.34)),Math.min(1,6*(f+.3),5*(.68-f)))
c.drawImage(pics[6],0,0,1600,900);breeze(t);friend(t)
c.save();c.beginPath();c.rect(550,0,500,272);c.clip();c.strokeStyle='#fffdeaac';c.lineWidth=4;c.beginPath();c.ellipse(922,119,40,29,0,0,Math.min(6.28,g.time*2.2));c.stroke();c.translate(800,345);c.scale(.94,.94);c.translate(-800,-463);rabbit(g.facing?2:(f>=0&&f<.48||g.end-g.time<.17)?1:0,g.time,e);c.restore()
let secs=Math.max(0,Math.ceil(cfg.limit-g.time)),cnt=g.progress.slice(0,5).filter(v=>v>=1).length
if(!caught()||g.finished||g.pause)portrait(selected,g.time,false)
let hint=g.finished?'결과 보기':g.waiting?'접시나 간식을 꾹 눌러 봐':caught()?(cfg.pretend&&!g.lostFun?'들켰다! 접시를 눌렀어야지':cfg.loss?'들켰다! 게이지도 줄었어':'들켰다. 1점 감점'):hitOn(g)?(studentMode?'안 보여! 앞에 큰 화면을 봐':'안 보여! 문질러서 닦아'):g.facing?(cfg.pretend?(active===5?'좋아, 그대로 누르고 있어':'빨리 접시를 눌러!'):u<cfg.grace?'손 떼!':'그림은 그려도 돼'):g.rushAt>=0&&g.time-g.rushAt<2.5?'집중 감시 시작!':active>=0?['사탕 먹는 중','과자 먹는 중','게임 중','만화 읽는 중','젤리 먹는 중','그림 그리는 중'][active]:'선생님이 칠판 보는 중'
if(g.hit&&g.hit.n!==g.seen){g.seen=g.hit.n;g.wipe=0}
if(hitOn(g)&&!g.finished&&!g.pause)blind(g)
deskHud(g,hint,secs)
dish(t)
for(let i=0;i<5;i++){let [x,y,w]=spots[i],p=g.progress[i];if(p===1){itemDone(i);continue}
ring(x,y-17,ringSize[i],p,active===i)
c.save();c.translate(x,y-17);c.rotate((i%2?-.13:.12)+(active===i?.09*S(t*10):0));let d=w*(active===i?1.09+.04*S(t*13):1);c.shadowColor='#67331166';c.shadowBlur=11;c.shadowOffsetY=10;c.drawImage(pics[7],[0,512,1017,0,530][i],Math.floor(i/3)*512,[512,475,518,519,461][i],510,-d/2,-d/2,d,d);c.restore()
itemName(i)}
if(!caught()||g.finished||g.pause)paintSteps(g.progress[5])
if(!studentMode&&!caught()&&!g.pause&&!g.view&&!g.finished)btn(1400,826,164,52,'제출하기')
if(caught()&&!g.finished&&!g.pause){
c.save();c.translate(800,729);c.scale(1.16,1.16);raised(selected,g.time);c.scale(2.3,2.3);dizzy(bonkAge('me',g.release));c.restore()
label(g.turns===g.release?'칠판을 보시면 다시 시작!':'다음 감시가 끝날 때까지 손 들기',800,801,31)
}
if(!g.waiting&&!g.finished&&!g.pause)itemHud(g)
if(g.finished&&g.view){label('화면을 누르면 결과로 돌아가요',800,288,30);return}if(g.finished||g.pause){let line='도자기 '+percent(g.progress[5])+'   딴짓 '+cnt+'개   감점 '+(-g.points);if(g.pause)sheet('잠깐 쉬는 중',line,'계속하기');else{sheet(g.progress.every(v=>v===1)?(g.points?'작품 완성':'들키지 않고 완성'):'시간이 다 됐다',line,'한 판 더','내 작품 보기');btn(1400,826,164,52,'제출하기')}}
}
const demoNames='콩떡 모찌 초코 우유 뚜비 뽀송 구름 망고 두부 보리 호두 감자 딸기 새싹 뭉치 몽글 냥냥 단추 밤톨 푸딩 소금 치즈 후추 만두 꽥꽥'.split(' ')
const pupils=demoNames.map((name,j)=>({name,i:(j*7+1)%11,until:0,score:0}))
const outfits='103 022 300 014 201 120 003 212 324 101 020 304 112 223 001 210 302 124 312 004 221 113 200 012 102'.split(' ')
pupils.forEach((p,j)=>p.style=outfits[j].split('').map(Number))
;[pupils[14].i,pupils[24].i]=[pupils[24].i,pupils[14].i]
let mon={at:0,watch:false,turn:0,next:4.5,prev:clock(),pause:false}
function lesson(){
 let m=mon,avail=shuffle(pupils.filter(p=>p.until===0))
 avail.forEach((p,n)=>{p.act=n%7===6?5:n%6;p.slip=n<6;p.offset=Math.random()*4})
 m.fake=Math.random()<.65?m.at+(m.next-m.at)*.51:-10
}
lesson()
pupils.forEach((p,j)=>{p.offset=j*.27;p.act=[2,5,1,5,3,0,5,4,1,5,4,3,5,1,2,5,4,0,2,1,3,5,0,4,5][j];p.slip=[2,8,11,16,20,23].includes(j)})
mon.fake=2;mon.next=5
function checkClass(){
 let m=mon
 if(m.watch)return
 m.turn++;m.watch=true;m.since=m.at;m.next=m.at+rand(cfg.watch);m.checked=false
}
function horizontal(x,w,...colors){
 let g=c.createLinearGradient(x,0,x+w,0);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
}
function footprint(x,y,w,h){
 c.save();c.translate(x,y);c.scale(w,h)
 let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#29375161');g.addColorStop(.65,'#40526b30');g.addColorStop(1,'#31537900');oval(0,0,1,1,g);c.restore()
}
function underDesk(shift){
 footprint(shift+10,104,144,45);footprint(shift+14,113,118,23)
 for(let side of [-1,1]){
  let x=side*62+shift*.24
  box(x-5,3,10,87,4,horizontal(x-5,10,'#827874','#ffefdc','#b7aea4','#757579'))
  box(x-6,82,12,11,4,'#4a535b')
 }
 box(-59,-52,118,62,16,grad(-52,59,'#fff5d0','#c77a38'))
 box(-56,-49,112,49,14,grad(-49,55,'#e6a462','#a06739'))
 for(let x of [-49,49])box(x-4,-42,8,74,4,horizontal(x-4,8,'#867466','#fffbec','#ad9683'))
}
function solid(a,dy,ink){
 c.beginPath()
 let next=a[0],prev=a[3]
 c.moveTo((prev[0]+next[0])/2,(prev[1]+next[1])/2+dy)
 for(let i=0;i<4;i++){
  let [x,y]=a[i],b=a[(i+1)%4];c.arcTo(x,y+dy,b[0],b[1]+dy,6)
 }
 c.closePath();c.fillStyle=ink;c.fill()
}
function bench(shift,depth,p,held,j,act,sc){
 let board=[[-74,0],[74,0],[shift+81,depth],[shift-81,depth]]
 let ox=shift
 for(let d of [-1,1]){
   let x=ox+66*d
   footprint(x,119,17,5)
   box(x-6,depth,12,121-depth,5,horizontal(x-6,12,'#8d8886','#fffcec','#ebdfcc','#9b918a','#646773'))
   box(x-6,111,12,12,4,grad(111,12,'#596474','#343b47'))
   line(x-3,78,x-3,109,1.4,'#fff8dc')
 }
 box(ox-74,depth+7,148,40,7,grad(depth,40,'#6c4530','#b46e3a'))
 box(ox-72,depth+10,144,34,6,grad(depth+8,37,'#b9763f','#edb071'))
 for(let x of [ox-64,ox+64]){oval(x,depth+29,3.2,3.2,'#905732');oval(x-1,depth+28,2.3,2.3,'#ffde97')}
 solid(board,12,'#97582e')
 solid(board,10,grad(0,depth+11,'#ffc57b','#d8813d'))
 solid(board,4,'#f8b45e')
 solid(board,1,'#fff3cc')
 solid(board,0,grad(0,depth,'#f4b46f','#ffdd9c'))
 c.save();c.clip()
 for(let i=0;i<21;i++){
  let a=(i*17+j*11)%33/33,b=(i*23+j*3)%107-78
  line(b+ox*a,a*depth,b+ox*a+24+i%4*11,a*depth+.3,.65,i%2?'#9a4f141b':'#ffffff48')
 }
 c.fillStyle=horizontal(-85,185,'#fffbd796','#ffdd9c05','#ffd39d50')
 c.fillRect(-150,0,300,depth)
 footprint(0,0,70,depth*.66)
 c.restore()
 line(ox-73,depth,ox+73,depth,2,'#fff1c7')
 c.save();c.translate(shift*.48,depth*.5)
 if(act!==5){
  footprint(1,3,39,13)
  c.drawImage(pics[7],1024,514,475,463,-32,-depth*.32,64,depth*.62)
  oval(0,0,7,3,['#9fc9cd','#f6b987','#a5bfe1','#c2d7ab'][j%4])
 }
 let xx=(j%4===1?-1:1)*51
 if(j%3!==0){
  footprint(xx+2,5,14,6)
  box(xx-7,-11,14,17,3,horizontal(xx-7,14,'#ad3d32','#ff7862','#b33120'))
  oval(xx,-11,7,3,'#ffe7d6');oval(xx,-11,5.6,2.2,'#703d32')
  line(xx,-10,xx+7,-28,2.6,'#704124');line(xx-2,-10,xx-4,-24,2,'#30384a')
 }else{
  c.save();c.translate(xx,1);c.rotate(-.12);c.drawImage(pics[7],1024,514,475,463,-14,-7,28,14)
  for(let a=0;a<4;a++)oval(-7+a*4,1,1.9,1.5,['#e25b40','#ffb12b','#359581','#5364aa'][a]);c.restore()
 }
 c.restore()
 nameCard(ox,depth+26,p.name,held,p.score,sc)
}
function raised(i,t){
 let r=i>>2,sy=[0,352,710][r],h=[341,339,344][r]
 c.save();c.rotate(.078*S(3.7*t+i*1.76));c.translate(0,-h)
 c.drawImage(pics[8],362*(i%4),sy,362,h,-181,0,362,h)
 costume(i,{eye:[127,145,146,144,499,491,495,489,832,816,846][i]-sy,hat:[81,95,106,96,447,444,454,465,803,788,799][i]-sy,neck:[235,239,238,241,592,586,592,575,946,939,952][i]-sy})
 c.restore()
}
function monitor(t){
 let m=mon
 if(!m.pause)m.at+=Math.min(.1,t-m.prev)
 m.prev=t;t=m.at
 if(t>=m.next){
 if(!m.watch)checkClass()
 else{m.watch=false;for(let p of pupils)if(p.until<=m.turn)p.until=0;m.next=t+rand(cfg.board);lesson()}
 }
 let u=t-m.since,f=t-m.fake,half=!m.watch&&(m.next-t<.19||f>=0&&f<.48)
 if(m.watch&&!m.checked&&u>=cfg.grace){
 m.checked=true;for(let p of pupils)if(!p.until&&p.slip&&p.act<5){p.until=m.turn+1;p.score--}
 }
 classroom(m,t,pupils,25,0)
}
const seatAt=new Map()
function classroom(m,t,pupils,total,queued){
let u=t-m.since,f=t-m.fake,half=!m.watch&&(m.next-t<.19||f>=0&&f<.48)
let num=pupils.filter(p=>p.until).length,held2=[]
 c.drawImage(pics[12],0,0,1600,900)
 c.save();c.scale(.83,.7);breeze(t);c.restore()
 footprint(800,331,115,20)
 c.save();c.translate(800,345);c.scale(.86,.86);c.translate(-800,-463)
 rabbit(m.watch?2:half?1:0,t,m.watch?1:Math.max(0,Math.min(1,6*(t-m.next+.37)),Math.min(1,6*(f+.3),5*(.68-f))))
 c.restore()
 c.strokeStyle='#fffbd7bb';c.lineWidth=4;c.beginPath();c.ellipse(961,168,57,43,0,0,Math.min(6.28,(t%5)*2));c.stroke()
 classHud(m,t,num,host?pupils.filter(p=>p.on).length:total,queued)
 pupils.forEach((p,j)=>{
 const n=pupils.length
 let counts=n===25?[10,8,7]:n>18?[Math.ceil(n/3),Math.round(n/3),Math.floor(n/3)]:n>9?[0,Math.ceil(n/2),Math.floor(n/2)]:[0,0,n]
 let row=j<counts[0]?0:j<counts[0]+counts[1]?1:2
 let k=j-(row?counts[0]:0)-(row===2?counts[1]:0),cols=counts[row]
 let y=[302,493,744][row],gap=Math.min([128,175,218][row],(row?1520:1380)/cols)
 let x=800+(k-(cols-1)/2)*gap
 if(row===0){
  let h=Math.ceil(cols/2),side=k>=h?1:-1
  x=800+side*(143+(side===1?k-h:h-1-k)*gap)
 }
 let scale=Math.min([.67,.895,1.155][row],gap/189)
 if(m.shots)seatAt.set(p.id,[x,y,scale])
 let shift=(x-800)*[.043,.052,.058][row]/scale,depth=[29,37,45][row]
 const held=!!p.until,age=t+p.offset,act=held?-1:host?p.act:m.watch&&!p.slip&&u>.40&&p.act<5?5:p.act
 c.save();c.translate(x,y);c.scale(scale,scale)
 setStyle(p);if(host&&!p.on)c.globalAlpha=.55
 underDesk(shift)
 c.save();c.beginPath();c.rect(-94,-184,188,186);c.clip()
 c.translate(0,3);let sc=held?.432:[.47,.457,.465][row];c.scale(sc,sc)
 if(held)raised(p.i,age)
 else{
  c.translate(0,-308+5*S(age*4))
  animal(p.i,0,443,1,age,-1,act>=0)
  if(act>=0)work(p.i,act,age,host?p.pr[act]:.16)
 }
 c.restore()
 bench(shift,depth,p,held,j,act,scale);if(held)held2.push([x,y,scale,p,j]);c.restore()
 })
 for(let [x,y,k,p,j] of held2){c.save();c.translate(x,y);c.scale(k,k);dizzy(bonkAge(p.id||p.name,p.until),j);c.restore()}
 if(m.shots)shotsHud(m.shots,pupils,t)
 classCall(m,num)
}
const page=decodeURIComponent(location.pathname.split('/').pop()),demo=page==='모니터미리보기.html',solo=page==='태블릿미리보기.html';const bigScreen=demo||page==='monitor.html'||location.hash==='#monitor'
function makeClass(config,random=Math.random){
 const seats=new Map(),pick=([a,b])=>a+(b-a)*random(),zero=()=>[0,0,0,0,0,0]
 let phase='wait',since=0,last=0,at=0,stage=0,end=0,turn=0,watch=false,fake=-10,round=0,rank=[],rushAt=-1,double=false,intro=0
 const noItem=()=>({item:0,gift:0,gifted:false,hit:null,safe:0,esc:-1,sent:null,st:{caught:0,shots:0,took:0,close:0,hold:0,art:-1}}),shots=[]
 let judged=true,baitOk=0,hits=0,shotOk=0
 const online=()=>[...seats.values()].filter(p=>p.on), team=()=>[...seats.values()].filter(p=>p.in)
 function join(id,data,time){
  let p=seats.get(id)
  if(p){if(!p.on&&online().length>=30)return '교실이 가득 찼어.';p.on=true;p.left=0;return ''}
  if(online().length>=30)return '교실이 가득 찼어.'
  let name=String(data.name||'').trim()
  if(!/^[가-힣0-9]{1,5}$/.test(name))return '별명은 한글이나 숫자 다섯 글자까지 가능해.'
  if([...seats.values()].some(q=>q.name===name))return '이미 쓰는 별명이야. 다른 별명을 골라 줘.'
  let i=Number.isInteger(data.i)&&data.i>=0&&data.i<11?data.i:0
  let style=[3,2,5].map((max,j)=>Number.isInteger(data.style?.[j])&&data.style[j]<=max&&data.style[j]>=0?data.style[j]:0)
  p={id,name,i,style,on:true,in:false,ready:false,act:-1,points:0,until:0,pr:zero(),seq:0,itemId:0,...noItem()}
  seats.set(id,p);return ''
 }
 function leave(id,time){let p=seats.get(id);if(p){p.on=false;p.left=time;p.act=-1}}
 function board(){
  let p=planBoard(at,at?heatOf(at,team().map(p=>p.pr)):0,double,random);watch=false;stage=at;end=p.end;fake=p.fake;double=p.double
  for(let p of team())if(p.until<=turn)p.until=0
 }
 function begin(t){
  round++;phase='play';since=t;at=0;turn=0;rank=[];rushAt=-1;double=false;judged=true;baitOk=8;shotOk=0;shots.length=0
  for(let p of seats.values())Object.assign(p,{in:p.on&&p.ready,act:-1,points:0,pr:zero(),until:0,seq:0,...noItem()})
  board()
 }
 function catchOne(p){
  if(!watch||at<stage+config.grace-1e-6||p.until||!p.on)return
  let fun=p.act>=0&&p.act<5
  if(!fun&&!(config.pretend&&p.act!==5))return // 어려움에서는 접시를 누르고 있지 않아도 들킵니다
  p.st.caught++;if(fun)p.st.hold=Math.max(p.st.hold,at-p.held)
  p.until=turn+1;if(fun)p.pr[p.act]=Math.max(0,p.pr[p.act]-config.loss);p.act=-1;p.points--
 }
 // 아이템: 들키기 직전에 가장 늦게 뗀 몇 명과, 딴짓 하나를 처음 끝낸 친구가 얻습니다
 function give(p){p.item=1+Math.floor(random()*3);p.itemId++}
 function judge(){
  judged=true;const list=team().filter(p=>p.on&&!p.until&&!p.item&&p.esc>=stage).sort((a,b)=>b.esc-a.esc)
  for(let p of list.slice(0,Math.max(1,Math.ceil(team().length/14))))give(p)
 }
 function fire(id,itemId){ // 맞는 친구는 무작위. 이미 맞았거나 방금 맞은 친구는 빠집니다
  let p=seats.get(id);if(phase!=='play'||!p?.in||!p.on||!p.item||p.itemId!==itemId||p.until||at<shotOk)return false
  let others=team().filter(q=>q.on&&q!==p),open=others.filter(q=>!q.until&&at>=q.safe)
  if(!open.length||others.filter(q=>q.hit&&at<q.hit.end).length>=Math.ceil(others.length/4))return false
  let q=open[Math.floor(random()*open.length)]
  q.hit={k:p.item,at:at+.8,end:at+.8+config.blind,n:++hits};q.safe=q.hit.end+10;q.bait=false;p.st.shots++;q.st.took++
  shots.push({from:id,to:q.id,k:p.item,at});if(shots.length>12)shots.shift()
  shotOk=at+1.2;p.item=0;p.sent={name:q.name,n:hits};return true
 }
 function wipe(id,n){let p=seats.get(id);if(p?.hit?.n===n&&at<p.hit.end)p.hit.end=at}
 const baitTime=p=>!watch&&p.hit&&!p.bait&&p.act>=0&&p.act<5&&!p.until?Math.max(Math.max(p.hit.at,p.held)+BAIT,stage+1.2,baitOk):Infinity
 function bait(p){let b=baitTime(p);if(at>=b-1e-6&&at<p.hit.end){p.bait=true;end=Math.min(end,at+.7);fake=-99;baitOk=end+config.calm}}
 function act(id,n,seq,r,t){
  let p=seats.get(id)
  if(!p?.in||!p.on||phase!=='play'||r!==round||!Number.isSafeInteger(seq)||seq<=p.seq||!Number.isInteger(n)||n< -1||n>5)return
  if(watch&&at<stage+config.grace&&p.act>=0&&p.act<5&&!(n>=0&&n<5)&&at-p.held>=1){p.esc=at;if(at>=stage+config.grace*.45)p.st.close++}
  if(p.act>=0&&p.act<5&&n!==p.act)p.st.hold=Math.max(p.st.hold,at-p.held)
  p.seq=seq;p.act=p.until||p.pr[n]===1&&!(n===5&&config.pretend)?-1:n;p.held=at;p.expires=t+4
  catchOne(p)
 }
 function finish(t){
  const sum=p=>p.pr.reduce((a,b)=>a+b,0)
  rank=team().sort((a,b)=>sum(b)-sum(a)||b.points-a.points).map(p=>p.id)
  for(let p of team())p.act=-1
  phase='movie';since=t
 }
 // 첫 판은 선생님이 시작하기를 눌러야 시작합니다. 준비한 친구만 들어가고 나머지는 다음 판에 함께합니다
 const canStart=()=>online().filter(p=>p.ready).length>=2
 // 설명 영상 길이를 주면 영상부터 보고, 그동안 교실에 있던 친구는 모두 준비한 것으로 칩니다
 function start(t,film=0){if(phase==='wait'&&canStart()){intro=film;phase=film?'intro':'count';since=t;return true}return false}
 function endIntro(t){if(phase!=='intro')return;for(let p of seats.values())if(p.on)p.ready=true;phase='count';since=t}
 // 시상식은 저절로 넘어가지 않습니다. 바로 보기는 전원 화면으로, 한 판 더는 3·2·1로 갑니다
 function endShow(t){if(phase==='rank')since=t-999}
 function again(t){
  if(phase!=='rank'||online().length<2)return false
  for(let p of seats.values()){p.in=false;p.ready=p.on;p.until=0;p.pr=zero();p.points=0}
  phase='count';since=t;return true
 }
 function tick(t){
  let dt=Math.max(0,t-last);last=t
  for(let [id,p] of seats)if(!p.on&&!p.in&&t-p.left>25)seats.delete(id)
  let list=online()
  if(phase==='intro'){if(t-since>=intro)endIntro(t);return} // 잠깐 끊겨도 영상은 이어지고, 두 명이 안 되면 숫자를 셀 때 대기 화면으로 돌아갑니다
  if(phase==='wait'||phase==='count'){
   // 숫자를 세는 동안 잠깐 끊긴 친구는 4초까지 기다려 줍니다
   if(phase==='count'&&[...seats.values()].filter(p=>p.ready&&(p.on||t-p.left<4)).length<2)phase='wait'
   if(phase==='count'&&t-since>=3&&canStart())begin(t)
   return
  }
  if(phase==='movie'){if(t-since>=11.5){phase='rank';since=t}return}
  if(phase==='rank')return
  let players=team()
  if(!players.some(p=>p.on)&&players.every(p=>t-p.left>25)){
   phase='wait';for(let p of seats.values()){p.in=false;p.ready=p.on}return
  }
  let goal=Math.min(config.limit,at+dt)
  while(at<goal){
   let next=Math.min(goal,end)
   if(watch&&at<stage+config.grace)next=Math.min(next,stage+config.grace)
   for(let p of players){
    catchOne(p)
    if(p.act!==-1){
     const n=p.act,d=n===5?config.paint:config.fun
     if(p.pr[n]<1)next=Math.min(next,at+(1-p.pr[n])*d/speed(n,at-p.held),p.held+nextBoost(n,at-p.held))
     bait(p);let b=baitTime(p);if(b>at+1e-6&&b<p.hit?.end)next=Math.min(next,b);next=Math.min(next,Math.max(at,end))
     if(p.expires<=t-(goal-at))p.act=-1
     else next=Math.min(next,goal+p.expires-t)
    }
   }
   for(let p of players)if(p.act!==-1){
    const n=p.act,d=n===5?config.paint:config.fun
    p.pr[n]=Math.min(1,p.pr[n]+Math.max(0,next-at)*speed(n,at-p.held)/d)
    if(p.pr[n]>=1-1e-8){p.pr[n]=1;if(n===5&&p.st.art<0)p.st.art=next;if(!(n===5&&config.pretend))p.act=-1;if(n<5&&!p.gifted){p.gifted=true;p.gift=1}}
    if(p.expires<=t-(goal-next)+1e-7)p.act=-1
   }
   at=next;if(rushAt<0&&rushNow(at,heatOf(at,players.map(p=>p.pr))))rushAt=at
   if(players.some(p=>p.pr.every(v=>v===1))||at>=config.limit){finish(t);return}
   if(at>=end){if(watch)board();else{watch=true;judged=false;turn++;stage=at;end=at+pick(config.watch);fake=-10}}
   for(let p of players){catchOne(p);if(p.gift&&!p.item&&!p.until){p.gift=0;give(p)}}
   if(watch&&!judged&&at>=stage+config.grace-1e-6)judge()
  }
 }
 function state(t){return {rushAt,phase,age:t-since,round,at,stage,end,turn,watch,fake,rank,players:[...seats.values()].filter(p=>p.on||p.in).map(({id,name,i,style,on,ready,act,points,until,pr,seq,...p})=>({id,name,i,style,on,ready,act,points,until,item:p.item,itemId:p.itemId,hit:p.hit&&{...p.hit},sent:p.sent,pr:pr.map(v=>Math.floor(v*10000)/10000),seq,in:p.in,...(phase==='rank'?{st:p.st}:{})}))}}
 return {seats,shots,start,endIntro,endShow,again,join,act,fire,wipe,leave,tick,state}
}

const $=id=>document.getElementById(id), args=new URLSearchParams(location.search), hash=new URLSearchParams(location.hash.slice(1))
const host=bigScreen&&!demo&&!args.has('demo'),studentMode=page==='student.html',testMode=args.has('test'),network=host||studentMode
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),v=>v.toString(36)).join('')
let uidKey='seat-'+(hash.get('r')||'manual'),myid=studentMode&&sessionStorage.getItem(uidKey)||uid()
if(studentMode)sessionStorage.setItem(uidKey,myid)
let owner=host?myid:hash.get('h'),roomCode='',ref='',key='',channel,client,connected=false,game,packet,joined=false,lastHeard=0,seq=0,revision=0,baseTime=clock(),savedRound=-1,profile,prevShot=0,dirty=true,lastPhase='',lastUi='',wireAt=0,mode='',localBus,retryTimer,readyState=false,wantReady=null,readyAt=0,localPeers=new Map(),lastPulse=0
const cfgOK=()=>/^[a-z0-9]{10,40}$/.test(ref)&&/^sb_publishable_[a-zA-Z0-9_-]{15,160}$/.test(key)
function panelTo(id){
 if(mode===id)return
 mode=id;$('ui').hidden=!id||id==='closet';$('ui').classList.toggle('pick',id==='student')
 for(let el of $('ui').querySelectorAll('section'))el.hidden=el.id!==id
}
function msg(s){$('notice').textContent=s;$('notice').hidden=!s}
function buttonText(el,v){if(el.textContent!==v)el.textContent=v}
function initNet(){
 if(!network)return
 document.title=host?'쉿! 선생님 몰래! · 실시간 교실':'쉿! 선생님 몰래! · 학생 입장'
 $('inQR').onclick=()=>$('inQR').classList.toggle('large')
 let saved=JSON.parse((studentMode?sessionStorage.getItem('artjoin'):null)||localStorage.getItem('artpublic')||'{}')
 const preset=(String(room_connection.address).match(/^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/)||[])[1]||''
 ref=hash.get('p')||preset||saved.ref||'';key=hash.get('k')||(preset?room_connection.key:'')||saved.key||''
 if(host){
  $('addr').value=ref?'https://'+ref+'.supabase.co':'';$('pubkey').value=key
  $('hostForm').onsubmit=e=>{
   e.preventDefault();ref=($('addr').value.trim().match(/^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/)||[])[1]||''
   key=$('pubkey').value.trim()
   if(!cfgOK()){$('setupmsg').textContent='프로젝트 주소와 공개용 키를 확인해 주세요.';return}
   openRoom()
  }
  $('startBtn').onclick=()=>{if(connected&&!guideWait()&&game?.start(clock(),$('guideOn').checked?guideFilm.length:0))dirty=true}
  $('showBtn').onclick=()=>{if(connected&&(showKind==='again'?game.again(clock()):(game.endShow(clock()),true)))dirty=true}
  $('guideOn').onchange=()=>{dirty=true;if($('guideOn').checked)loadGuide()}
  $('resetRoom').onclick=()=>{if(confirm('이 방을 닫으면 이번 판의 기록이 사라져요. 닫을까요?'))location.href='index.html'}
  if(testMode||cfgOK())openRoom();else panelTo('setup') // 연결 정보가 있으면 바로 큐알코드를 띄웁니다
 }else{
  if(!testMode&&!cfgOK()){$('problem').textContent='먼저 모니터의 큐알코드를 찍어 줘.';$('joinBtn').disabled=true}
  $('again').onclick=()=>panelTo('closet');$('roomNo').value=hash.get('r')||''
  for(let i=0;i<animals.length;i++)button($('options'),animals[i],()=>{selected=i;choose()})
  for(let [idx,el] of ['hatbtn','eyebtn','neckbtn'].entries())$(el).onclick=()=>{let [,arr,list]=sets[idx];arr[selected]=(arr[selected]+1)%list.length;choose()}
  choose();panelTo('closet')
  $('reg').onsubmit=e=>{
   e.preventDefault();let name=$('nick').value.trim()
   if(!/^[가-힣0-9]{1,5}$/.test(name)){$('problem').textContent='별명은 한글이나 숫자로 써 줘.';return}
   if(hash.get('r')&&hash.get('r')!==$('roomNo').value){$('problem').textContent='초대받은 방 코드와 달라. 모니터의 큐알코드를 다시 찍어 줘.';return}
   roomCode=$('roomNo').value;profile={name,i:selected,style:sets.map(([,a])=>a[selected])}
   $('joinBtn').disabled=true;$('problem').textContent='교실을 찾고 있어…';connect()
  }
  $('readyBtn').onclick=()=>{wantReady=!readyState;readyAt=clock();send('ready',{value:wantReady});$('readyBtn').disabled=true;setTimeout(()=>$('readyBtn').disabled=false,650)}
  $('outBtn').onclick=()=>{send('leave');sessionStorage.removeItem(uidKey);location.reload()}
  if(hash.get('r')&&(testMode||cfgOK())&&sessionStorage.getItem('resume-'+myid)===owner){$('cover').hidden=true;
   profile={resume:true};roomCode=hash.get('r');$('joinBtn').disabled=true;connect()
  }
 }
}
function choose(){
 $('who').textContent=animals[selected]
 Array.from($('options').children).forEach((b,i)=>b.className=selected===i?'on':'')
 ;['hatbtn','eyebtn','neckbtn'].forEach((el,j)=>$(el).textContent=sets[j][2][sets[j][1][selected]])
}
function openRoom(){
 roomCode=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000)
 for(let el of document.querySelectorAll('.lvnote'))el.textContent=cfg.note;game=makeClass(cfg);$('codeText').textContent=roomCode;$('smcode').textContent='방 '+roomCode
 let url=new URL('student.html',location.href)
 if(testMode)url.search='?test'
 url.hash=new URLSearchParams({r:roomCode,h:owner,...(testMode?{}:{p:ref,k:key})})
 $('linkin').href=url.href
 if(testMode){$('qr').hidden=true;$('invite').textContent='같은 브라우저에서 학생 화면을 두 번 열어 주세요.'}
 else for(let id of ['qr','smallqr'])drawQR($(id),url.href,{width:560,margin:4,errorCorrectionLevel:'M'})
 $('linkin').hidden=true;$('qr').hidden=true;$('invite').hidden=true
 panelTo('lobby');connect()
}
function send(kind,data={}){
 if(!connected)return
 const payload={kind,id:myid,host:owner,...data}
 if(testMode){localBus.postMessage(payload);return}
 channel.send({type:'broadcast',event:'game',payload}).then(status=>{if(status!=='ok'&&kind==='act'&&data.seq===seq)msg('연결 확인 중…')}).catch(()=>{})
}
function announce(){
 if(!host){send('join',{profile});wireAt=clock()}
}
function connect(){
 msg('교실 연결 중…')
 if(testMode){
  if(localBus)localBus.close()
  localBus=new BroadcastChannel('art-test-'+roomCode);localBus.onmessage=e=>receive(e.data);connected=true;msg('');announce();return
 }
 connected=false;const old=client;client=null;if(old)old.disconnect()
 if(retryTimer)clearTimeout(retryTimer)
 const socket=new RoomClient('wss://'+ref+'.supabase.co/realtime/v1',{params:{apikey:key},timeout:8000})
 client=socket
 const ch=socket.channel('pottery-'+roomCode,{config:{presence:{key:myid,enabled:host},broadcast:{ack:true,self:false}}})
 channel=ch
 ch.on('broadcast',{event:'game'},({payload})=>{if(client===socket)receive(payload)})

 if(host)ch.on('presence',{event:'sync'},()=>{
  if(client!==socket||!host)return
  let list=ch.presenceState()
  if(!list[myid])return
  for(let p of game.seats.values())if(!list[p.id]&&p.on)game.leave(p.id,clock())
  for(let [id,entries] of Object.entries(list))if(id!==myid&&entries.some(e=>e.role==='teacher')){msg('방 코드가 겹쳤어요. 방을 닫고 다시 열어 주세요.');connected=false}
  dirty=true
 })
 ch.subscribe(async status=>{
  if(client!==socket)return
  if(status==='SUBSCRIBED'){
   let ok=await ch.track({role:host?'teacher':'student'})
   if(client!==socket)return
   if(ok==='ok'){
    connected=true;clearTimeout(retryTimer);msg('');dirty=true
    if(host){try{localStorage.setItem('artpublic',JSON.stringify({ref,key}))}catch{}}
    else announce()
    return
   }
  }
  connected=false;msg('연결을 다시 시도해요. 프로젝트 주소와 공개용 키, 인터넷을 확인해 주세요.')
  if(!host)stop()
  clearTimeout(retryTimer);retryTimer=setTimeout(connect,4500)
 })
}
function receive(d){
 if(!d||typeof d.id!=='string'||d.id.length>45||d.id===myid||!connected)return
 const t=clock()
 if(host){
  if(d.host&&d.host!==owner)return
  game.tick(t)
  let p=game.seats.get(d.id)
  if(d.kind==='join'&&d.profile){
   let problem=game.join(d.id,d.profile,t)
   if(problem){send('error',{to:d.id,problem});return}
   localPeers.set(d.id,t);dirty=true
  }else if(p&&p.on){
   localPeers.set(d.id,t)
   if(d.kind==='plate'&&packet?.phase==='movie'&&d.round===packet.round&&packet.rank[0]===d.id&&Array.isArray(d.lines)){
    strokes=d.lines.slice(0,350).filter(a=>Array.isArray(a)&&Number.isInteger(a[0])&&colors[a[0]]&&Array.isArray(a[1])).map(([n,pts])=>({color:colors[n],pts:pts.slice(0,161).filter(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&v[0]>=550&&v[0]<=1050&&v[1]>=315&&v[1]<=760)})).filter(a=>a.pts.length)
    free=!!strokes.length;G.auto=Number.isFinite(d.auto)?Math.max(0,Math.min(1,d.auto)):0
   }
   if(d.kind==='leave'){game.leave(d.id,t);if(!p.in)p.ready=false}
   if(d.kind==='ready'&&!p.in)p.ready=d.value===true
   if(d.kind==='fire'&&Number.isSafeInteger(d.item))game.fire(d.id,d.item)
   if(d.kind==='wipe')game.wipe(d.id,d.n)
   if(d.kind==='act')game.act(d.id,d.act,d.seq,d.round,t)
   if(d.kind==='pulse'&&p.seq===d.seq&&d.round===packet?.round){if(d.act===p.act)p.expires=t+4;else if(d.act===-1)p.act=-1}
   dirty=true
  }
 }else{
  if(owner&&d.id!==owner)return
  if(d.kind==='error'&&d.to===myid){
   sessionStorage.removeItem('resume-'+myid);profile=null;$('problem').textContent=d.problem;$('joinBtn').disabled=false;msg('');panelTo('student');return
  }
  if(d.kind!=='state'||!Array.isArray(d.s?.players)||d.rev<=revision||!profile)return
  owner=d.id;revision=d.rev;lastHeard=t
  let me=d.s.players.find(x=>x.id===myid&&x.on)
  if(!me){if(t-wireAt>1.2)announce();return}
  joined=true;sessionStorage.setItem('resume-'+myid,owner)
  if(!testMode)sessionStorage.setItem('artjoin',JSON.stringify({ref,key}))
  packet=d.s;baseTime=t;msg('')
  applyStudent(me)
 }
}
let sharedRound=-1
function applyStudent(p){
 let s=packet
 if(s.phase==='movie'&&s.rank[0]===myid&&sharedRound!==s.round&&strokes.length){
  const lines=strokes.slice(-350).map(a=>[colors.indexOf(a.color),a.pts.filter((v,i)=>i%Math.ceil(a.pts.length/160)===0||i===a.pts.length-1).map(([x,y])=>[Math.round(x),Math.round(y)])])
  send('plate',{lines,auto:G.auto,round:s.round});sharedRound=s.round
 }
 if(s.guide)loadGuide()
 selected=p.i;sets.forEach(([,a],j)=>a[selected]=p.style[j])
 if(savedRound!==s.round){newRound();savedRound=s.round;seq=p.seq;free=false}
 if(s.phase==='play'&&p.in){
  panelTo('');let g=G
  if(p.until&&!g.release)g.caughtAt=s.at
  Object.assign(g,{waiting:false,progress:p.pr.slice(),points:p.points,turns:s.turn,release:p.until,facing:s.watch,time:s.at,since:s.stage,end:s.end,fake:s.fake,rushAt:s.rushAt,hit:p.hit})
  if(p.until&&g.caughtSeen!==p.until){g.caughtSeen=p.until;g.lostFun=active>=0&&active<5}
  if(p.item&&p.itemId!==g.itemId)toast('아이템 획득! 왼쪽 아래를 눌러 쏴')
  g.item=p.item;g.itemId=p.itemId
  if(p.sent&&p.sent.n!==g.sentN){g.sentN=p.sent.n;g.fly={k:g.lastItem||1,at:clock()};toast(p.sent.name+'에게 명중!')}
  if(p.item)g.lastItem=p.item
  if(!free)g.auto=p.pr[5]
  if(p.until||p.seq>=seq&&p.act===-1)stop()
  if(p.act>=0&&active<0&&p.seq>=seq)input(-1)
  seq=Math.max(seq,p.seq)
  return
 }
 stop();panelTo('waiting')
 $('myname').textContent=p.name+' · '+animals[p.i]+' · '+roomCode+'번 방'
 let lobby=s.phase==='wait'||s.phase==='count'||s.phase==='intro',n=s.players.filter(q=>q.on).length
 readyState=p.ready;if(!lobby||s.phase==='intro')wantReady=null;else if(wantReady!==null&&p.ready!==wantReady&&clock()-readyAt>1){readyAt=clock();send('ready',{value:wantReady})} // 준비 신호가 사라지면 다시 보냅니다
 $('outBtn').hidden=!lobby&&p.in // 접시를 누르던 손가락이 나가기를 누르지 않게, 방금 한 판을 한 친구에게는 숨깁니다
 $('readyBtn').hidden=!lobby;$('readyBtn').textContent=p.ready?'준비 취소':'준비 완료'
 const show=s.phase==='rank'&&p.in&&awardStep(s,s.age).kind==='done'?awardsOf(s).got.get(myid):null
 $('statusText').textContent=lobby?(s.phase==='count'?Math.max(1,Math.ceil(3-s.age))+'초 뒤 시작':p.ready?'선생님을 기다리는 중':'준비됐어?'):show?show.title:p.in?'앞 화면을 봐 줘!':'다음 판에 함께해!'
 if($('rule2'))$('rule2').textContent=lobby?cfg.note:''
 $('info').textContent=lobby?n+'명 입장 · '+s.players.filter(q=>q.ready&&q.on).length+'명 준비':show?(show.rank<4?show.rank+'등 · ':'')+show.why+(show.rank<4&&awardsOf(s).artist?.p.id===myid?' · 특별상 '+artTitle:''):p.in?(s.phase==='rank'?'딴짓 시상식을 하고 있어.':'곧 딴짓 시상식이 시작돼.'):'선생님이 한 판 더를 누르면 시작해.'
}
function input(n){
 if(!connected||mode||!studentMode)return
 send('act',{act:n,seq:++seq,round:savedRound});lastPulse=clock()
}
function remoteTime(){
 if(!packet)return
 G.time=Math.min(packet.end,packet.at+Math.max(0,clock()-baseTime))
 if(active>=0){
  let p=packet.players.find(x=>x.id===myid)
  let h=Math.max(0,G.time-G.holdStart),h0=Math.max(0,packet.at-G.holdStart)
  G.progress[active]=Math.min(1,p.pr[active]+Math.max(0,heldWork(active,h)-heldWork(active,h0))/(active===5?cfg.paint:cfg.fun))
  if(active===5&&!free)G.auto=G.progress[5]
 }
}
// 설명 영상, 3·2·1, START! 를 보여주는 막. 시간은 모니터가 정하고 태블릿은 거기에 맞춥니다
let guideSrc='',guideBusy=false,guideBad=false,guideBox,guideSeek=0,guideTry=0
const guideWait=()=>$('guideOn').checked&&!guideSrc
function loadGuide(){
 if(guideSrc||guideBusy||guideBad&&!host)return
 guideBusy=true;guideBad=false
 fetch(host?guideFilm.teacher:guideFilm.student).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{guideSrc=URL.createObjectURL(b)}).catch(()=>{guideBad=true;if(host)$('guideOn').checked=false}).finally(()=>{guideBusy=false;dirty=true})
}
function guideFrame(s,t,wait){
 let age=wait?0:s.phase==='play'?s.at+(host?0:t-baseTime):s.age+(host?0:t-baseTime)
 let step=wait||!s?'':s.phase==='intro'?'film':s.phase==='count'?'count':s.phase==='play'&&age<1.1&&(host||!mode)?'go':''
 if(!step&&!guideBox)return
 if(!guideBox){
  guideBox=document.createElement('div');guideBox.id='film';guideBox.innerHTML='<video playsinline disablepictureinpicture></video><b></b><p></p><button type=button>영상 건너뛰기</button>'
  document.body.append(guideBox);let v=guideBox.firstChild;v.muted=!host
  guideBox.lastChild.hidden=!host;guideBox.lastChild.onclick=()=>{game.endIntro(clock());dirty=true}
  guideBox.onclick=()=>{if(guideBox.className==='film'&&v.paused)v.play().catch(()=>{})}
 }
 let v=guideBox.firstChild,big=guideBox.children[1],note=guideBox.children[2]
 if(guideBox.className!==step){
  guideBox.className=step
  if(step==='film'){v.src=guideSrc||(host?guideFilm.teacher:guideFilm.student);guideSeek=guideTry=0}
  else if(v.src){v.pause();v.removeAttribute('src');v.load()}
 }
 if(step==='film'){
  if(v.paused&&!v.ended&&!v.error&&t-guideTry>1){guideTry=t;v.play().catch(e=>{if(host&&e.name==='NotAllowedError')v.muted=true})}
  if(v.readyState&&!v.ended&&Math.abs(v.currentTime-age)>.8&&t-guideSeek>2.5){guideSeek=t;v.currentTime=Math.min(age,guideFilm.length-.1)}
  buttonText(note,v.error?(host?'영상을 틀 수 없어요. 건너뛰기를 눌러 주세요.':'앞의 큰 화면을 봐 줘!'):v.paused&&!v.ended&&age>2.5?(host?'화면을 누르면 영상이 나와요':'화면을 톡 누르면 영상이 나와!'):'')
 }else buttonText(note,step==='count'?'곧 시작해요':'')
 buttonText(big,step==='count'?String(Math.max(1,Math.ceil(3-age))):step==='go'?'START!':'')
}
function setStyle(p){sets.forEach(([,a],j)=>a[p.i]=p.style[j])}
let showKind=''
function showBtn(kind,n=0){
 const b=$('showBtn');if(kind!==showKind){showKind=kind;b.hidden=!kind;buttonText(b,kind==='again'?'한 판 더':'바로 보기');b.className=kind==='again'?'go':''}
 b.disabled=kind==='again'&&n<2
}
function hostView(s,t){
 if(s.phase!=='rank')showBtn('')
 let list=s.players.filter(p=>p.on)
 $('inQR').hidden=testMode||s.phase!=='play'
 if(s.phase==='wait'||s.phase==='count'||s.phase==='intro'){
  panelTo('lobby')
  $('linkin').hidden=!testMode||!connected;$('qr').hidden=testMode||!connected;$('invite').hidden=!connected
  buttonText($('roomTitle'),!connected?'연결 중…':s.phase==='count'?Math.max(1,Math.ceil(3-s.age))+'초 뒤 시작':'친구들을 기다려요')
  buttonText($('count'),'입장 '+list.length+' / 30　준비 '+list.filter(p=>p.ready).length+'명')
  let yes=list.filter(p=>p.ready).length,late=list.length-yes
  $('startBtn').disabled=!connected||s.phase!=='wait'||yes<2||guideWait();$('guideOn').disabled=s.phase!=='wait'
  buttonText($('rule'),s.phase==='count'?'준비한 친구 '+yes+'명이 시작해요.':yes<2?'두 명 이상 준비하면 시작할 수 있어요.':guideWait()?'설명 영상을 준비하고 있어요…':guideBad?'설명 영상을 불러오지 못했어요. 다시 체크하거나 영상 없이 시작하세요.':$('guideOn').checked?'영상을 다 보면 들어와 있는 친구 모두 함께 시작해요.':late?'아직 준비 안 한 친구가 '+late+'명 있어요. 지금 시작하면 다음 판부터 함께해요.':'모두 준비됐어요!')
  let key=list.map(p=>p.name+p.ready).join(',')
  if(key!==lastUi){lastUi=key;$('roll').replaceChildren(...list.map(p=>{let el=document.createElement('span');el.textContent=p.name+(p.ready?' ✓':'');el.className=p.ready?'ok':'';return el}))}
  return
 }
 if(s.phase==='rank'){
  panelTo('');film=null;const age=s.age,done=awardStep(s,age).kind==='done';awardShow(s,age,t);showBtn(done?'again':'skip',list.length);return
 }
 panelTo('')
 if(s.phase==='movie'){
  let win=s.players.find(p=>p.id===s.rank[0]);selected=win.i;setStyle(win)
  if(lastPhase!=='movie'){strokes=[];free=false;G.auto=0}
  film={at:t-s.age,sample:!strokes.length};movie(t);label(win.name+'의 작품',170,65,25);return
 }
 film=null
 let players=s.players.filter(p=>p.in)
 let m={watch:s.watch,turn:s.turn,next:s.end,checked:s.at-s.stage>=cfg.grace,since:s.stage,fake:s.fake,rushAt:s.rushAt,shots:game.shots}
 classroom(m,s.at,players.map((p,j)=>({...p,offset:j*.68,score:p.points})),list.length, list.filter(p=>!p.in).length)
}
function studentGuide(t){if(packet&&joined)guideFrame(packet,t);else if(guideBox)guideFrame(null,t,true)}
function networkFrame(t){
 if(host){
  if(!game)return
  if(connected){
   if(testMode)for(let p of game.seats.values())if(p.on&&t-localPeers.get(p.id)>8)game.leave(p.id,t)
   game.tick(t)
  }
  let s=game.state(t);s.guide=$('guideOn').checked&&!guideBusy
  let edge=!packet||s.phase!==lastPhase||s.turn!==packet.turn||s.watch!==packet.watch||s.players.some((p,i)=>p.until!==packet.players[i]?.until||p.act!==packet.players[i]?.act||p.item!==packet.players[i]?.item||p.hit?.n!==packet.players[i]?.hit?.n)
  const critical=!packet||s.phase!==lastPhase||s.turn!==packet.turn||s.watch!==packet.watch
  if(connected&&(critical||t-prevShot>(edge?.12:dirty?.28:s.phase==='count'?.35:1.1))){
    packet=s;send('state',{s,rev:++revision});dirty=false;prevShot=t
  }
  hostView(s,t);guideFrame(s,t);lastPhase=s.phase
 }else if(studentGuide(t),mode==='closet'){closetScene(t)}else if(mode==='student'){
  c.clearRect(0,0,1600,900);animal(selected,250,519,1.04,t)
  const ctx=$('doll').getContext('2d');ctx.clearRect(0,0,500,555);ctx.drawImage(cv,0,0,500,555,0,0,500,555)
 }else if(!mode&&packet)desk(t)
}
setInterval(()=>{
 if(!studentMode||!profile||!connected)return
 let t=clock()
 if(!joined&&t-wireAt>2){announce();$('problem').textContent='방을 찾는 중이야. 모니터에서 새로 찍어 봐.'}
 if(joined&&t-lastHeard>4){msg('모니터와 다시 연결 중…');stop();if(t-wireAt>2)announce()}
 if(wantFire&&G.item&&G.itemId===wantFire){if(t-fireAt>1){fireAt=t;send('fire',{item:wantFire})}}else wantFire=0
 if(joined&&t-lastPulse>2&&(testMode||active!==-1)){
  send('pulse',{act:active,seq,round:savedRound});lastPulse=t
 }
},500)
window.addEventListener('pagehide',()=>{if(studentMode&&joined)send('leave')})
window.addEventListener('pageshow',e=>{if(e.persisted&&studentMode&&profile)announce()})
if(host)setInterval(()=>{if(document.hidden&&game)networkFrame(clock())},100)

let audioButton=document.createElement('button')
audioButton.id='snd'
soundOn=host // 선생님 화면은 처음부터 켜져 있고, 첫 클릭 뒤부터 소리가 납니다
audioButton.textContent=soundOn?'소리 끄기':'소리 켜기'
audioButton.onclick=()=>{soundOn=!soundOn;audioButton.textContent=soundOn?'소리 끄기':'소리 켜기';if(soundOn){wakeAudio();heard={}}else audio?.ctx.suspend()}
if(bigScreen||solo)document.body.appendChild(audioButton);if(solo)audioButton.className='top'
newRound();play.onclick=enterDesk;enterDesk()
if(bigScreen)document.title='쉿! 선생님 몰래! · 모의 교실 시안 2'


sync();initNet();if(solo)leaveDesk();seen=[0,9,10];let live=true;Promise.all([...pics.map(i=>i.decode()),...['20px Logo','20px LogoL','500 20px Got','700 20px Got','500 20px GotL','700 20px GotL','800 20px Ham','800 20px HamL'].map(f=>document.fonts.load(f,'선A').catch(()=>{}))]).then(()=>{let b=performance.now();function loop(){if(live){network?networkFrame(clock()):bigScreen?monitor(clock()):tabletMode?desk(clock()):render((performance.now()-b)/1000);requestAnimationFrame(loop)}}loop();window.ready=true;document.getElementById('loading').remove()}).catch(()=>{document.getElementById('loading').innerHTML='그림을 불러오지 못했어요<br><button onclick="location.reload()">다시 열기</button>'})
