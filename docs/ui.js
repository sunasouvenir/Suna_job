// 화면 글자, 버튼, 표시를 그리는 파일입니다. 색은 짙은 청록·크림색·흙색만 씁니다.
const INK='#1b2b30',DEEP='#25413f',PAPER='#f1e6d0',SOFT='#dfdcb6',EDGE='#5c7675',RED='#c9573a',CHALK='#eef1e2'
const F=(w,s,h)=>`${w} ${s}px ${h?'HamL,Ham':'GotL,Got'}`
function T(s,x,y,size,o={}){c.save();c.font=F(o.w||(o.h?800:700),size,o.h);c.textAlign=o.al||'center';c.textBaseline='middle';c.letterSpacing=(o.ls||0)+'px';if(o.sh){c.shadowColor=o.sh;c.shadowBlur=o.sb||12;c.shadowOffsetY=1}c.globalAlpha=o.a??1;c.fillStyle=o.fill||INK;c.fillText(s,x,y);let w=c.measureText(s).width;c.restore();return w}
const chalk=(s,x,y,size,o={})=>T(s,x,y,size,{fill:CHALK,...o})
function panel(x,y,w,h,rad=14,fill){c.save();c.shadowColor='#0c1a1e70';c.shadowBlur=20;c.shadowOffsetY=8;let q=c.createLinearGradient(x,y,x+w*.4,y+h);q.addColorStop(0,INK);q.addColorStop(1,DEEP);c.fillStyle=fill||q;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill();c.restore();c.save();c.strokeStyle=fill?'#ffffff40':EDGE;c.lineWidth=2;c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,rad-1);c.stroke();c.restore()}
function btn(x,y,w,h,s,main,size=27){panel(x,y,w,h,Math.min(14,h*.26),main?PAPER:0);T(s,x+w/2,y+h/2+1,size,{fill:main?INK:PAPER,ls:.5})}
function chev(x,y,d,s,col=PAPER,w=3.5){c.save();c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-d*s*.5,y-s);c.lineTo(x+d*s*.5,y);c.lineTo(x-d*s*.5,y+s);c.stroke();c.restore()}
// 선생님 시선: 감은 눈 → 뜬 눈
function eye(x,y,s,open,col){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=c.fillStyle=col;c.lineWidth=3.2;c.lineCap='round';if(open){c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(0,-21,20,0);c.quadraticCurveTo(0,21,-20,0);c.closePath();c.stroke();c.beginPath();c.arc(0,0,6.5,0,7);c.fill()}else{c.beginPath();c.moveTo(-20,-3);c.quadraticCurveTo(0,14,20,-3);c.stroke();for(let [a,b,u,v] of [[-13,4,-17,10],[-4.5,7,-6,14],[4.5,7,6,14],[13,4,17,10]]){c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()}}c.restore()}
function ring(x,y,r,p,on){c.save();c.lineCap='butt';c.lineWidth=on?7:4;c.strokeStyle=on?'#1b2b3038':'#1b2b302b';c.beginPath();c.arc(x,y,r,0,7);c.stroke();if(p>0){c.strokeStyle=on?RED:'#1b2b30d0';c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+p*Math.PI*2);c.stroke()}c.restore()}
function nameCard(x,y,n,held,score,sc){T(held?n+'  −'+(-score):n,x,y+1,Math.min(27,22/sc),{fill:held?'#b5260f':'#4a2a14',ls:.4})}
function faceIcon(i,x,y,r){c.save();c.translate(x,y);oval(0,0,r,r,'#e9dcc4');c.beginPath();c.arc(0,0,r,0,7);c.clip();let [xx,yy]=fit[i],k=(r+1)/(i===0?92:i===4?147:126);c.scale(k,k);c.translate(-xx*.48,-yy-18);let o=[hats[i],spec[i],neck[i]];hats[i]=spec[i]=neck[i]=0;animal(i,0,443,1,-i*1.76/3.3);[hats[i],spec[i],neck[i]]=o;c.restore()}

const timeText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
// 작은 자막
function label(s,x,y,size){c.font=F(700,size);let w=c.measureText(s).width+size*1.7,h=size*2;panel(x-w/2,y-h/2,w,h,Math.min(14,h*.26));T(s,x,y+1,size,{fill:PAPER})}
// 집중 감시: 화면 가장자리가 심장 박동처럼 은은하게 달아오릅니다
function rushGlow(t){let a=.3+.25*Math.max(0,S(t*7.4)),q=(x,y,X,Y,...b)=>{let k=c.createLinearGradient(x,y,X,Y);k.addColorStop(0,'#d9482b');k.addColorStop(1,'#d9482b00');c.fillStyle=k;c.fillRect(...b)};c.save();c.globalAlpha=a;q(0,0,70,0,0,0,70,900);q(1600,0,1530,0,1530,0,70,900);q(0,0,0,50,0,0,1600,50);q(0,900,0,850,0,850,1600,50);c.restore()}
function deskHud(g,hint,secs){
 let rush=g.rushAt>=0&&!g.finished;if(rush)rushGlow(g.time)
 for(let [x,y,R] of [[0,0,330],[1600,0,300]]){let q=c.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'#14242ac0');q.addColorStop(.55,'#14242a6c');q.addColorStop(1,'#14242a00');c.fillStyle=q;c.fillRect(x-R,0,2*R,R)}
 let name=studentMode?profile?.name||packet.players.find(p=>p.id===myid).name:animals[selected]
 if(!studentMode)chev(46,56,-1,11)
 T(name,studentMode?36:74,57,31,{fill:PAPER,al:'left',sh:'#0009'});T('감점 '+(-g.points),studentMode?38:76,96,20,{fill:PAPER,w:500,al:'left',a:.92,sh:'#000b'})
 if(studentMode)T(roomCode+'번 방',1564,57,24,{fill:PAPER,al:'right',sh:'#0009'})
 else if(g.pause){c.fillStyle=PAPER;c.beginPath();c.moveTo(1536,41);c.lineTo(1560,56);c.lineTo(1536,71);c.fill()}
 else if(!g.waiting){c.fillStyle=PAPER;c.fillRect(1536,42,6,28);c.fillRect(1550,42,6,28)}
 chalk(timeText(secs),640,92,62,{h:1,ls:1,...(rush?{fill:'#ffb08f'}:{})});chalk(rush?'집중 감시':'남은 시간',640,139,19,{w:500,a:.9})
 if(!g.view){let red=g.facing||caught();c.font=F(700,28);let w=c.measureText(hint).width+58,x=800-w/2;panel(x-26,266,w+52,60,14,red?RED:0);eye(x+21,296,1,red,PAPER);T(hint,x+58,297,27,{al:'left',fill:PAPER})}
}
const ringSize=[98,112,118,120,98]
let doneAt=[]
function itemDone(i){let at=doneAt[i]??=clock(),u=clock()-at;if(u<.9){let [X,Y]=spots[i];for(let q=0;q<8;q++){let a=q*Math.PI/4+.3,R=40+70*Math.sqrt(u/.9);star(X+R*Math.cos(a),Y-14+R*S(a),14*(1-u/.9),u*3,1,q%2)}}let [x,y]=spots[i];ring(x,y-14,52,1,false);c.save();c.strokeStyle='#1b2b30d0';c.lineWidth=5;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-17,y-13);c.lineTo(x-4,y);c.lineTo(x+20,y-27);c.stroke();c.restore();T(items[i],x,y+62,22,{a:.75})}
function itemName(i){doneAt[i]=undefined;let [x,y]=spots[i],r=ringSize[i];T(items[i],i===3?x-70:x,y-17+r+(i===3?16:24),25,{fill:active===i?RED:INK})
 if(active===i&&G.holdStart>=0){let h=G.time-G.holdStart,v=speed(i,h);if(v>1){let at=boost.find(b=>b[1]===v)[0],k=1+.35*Math.max(0,1-(h-at)/.25);c.save();c.translate(x+r*.72,y-17-r*.78);c.scale(k,k);panel(-44,-25,88,50,14,RED);T('×'+v,0,1,27,{fill:PAPER});c.restore()}}}
let stepSeen=-1,stepAt=-9
function paintSteps(q){let X=590,W=420,cut=[0,.3,.75,1],cur=q>=1?3:q<.3?0:q<.75?1:2,now=clock();if(cur!==stepSeen){if(stepSeen>=0&&cur===stepSeen+1)stepAt=now;stepSeen=cur}
 panel(X-28,774,W+56,82,16);['스케치','채색','라인'].forEach((n,i)=>{let a=X+W*cut[i]+(i?5:0),b=X+W*cut[i+1]-(i<2?5:0),p=Math.max(0,Math.min(1,(q-cut[i])/(cut[i+1]-cut[i])));c.fillStyle='#f1e6d02b';c.beginPath();c.roundRect(a,794,b-a,8,4);c.fill();if(p>0){c.fillStyle=i===cur?'#e88a63':PAPER;c.beginPath();c.roundRect(a,794,Math.max(8,(b-a)*p),8,4);c.fill()}T(n,(a+b)/2,829,21,{fill:i===cur?PAPER:SOFT,a:i>cur?.6:1,w:i===cur?700:500})})
 let u=now-stepAt;if(u<1.5){let k=Math.min(1,u/.2),o=u>1.1?1-(u-1.1)/.4:1;c.save();c.globalAlpha=o;c.translate(800,752-10*k);c.scale(.85+.15*k,.85+.15*k);panel(-104,-26,208,52,14,PAPER);T(['','스케치 완성','채색 완성','그림 완성'][stepSeen],0,1,28,{fill:INK});for(let i=0;i<6;i++)star((i<3?-1:1)*(126+(i%3)*22),[-14,12,-4][i%3],(8+4*S(u*9+i))*k,0,.95,true);c.restore()}}
function sheet(title,line,main,extra){{let q=c.createLinearGradient(0,0,0,900);q.addColorStop(0,'#1b2b30ee');q.addColorStop(1,'#25413fe0');c.fillStyle=q;c.fillRect(0,0,1600,900)};T(title,800,312,62,{h:1,fill:PAPER});T(line,800,404,27,{w:500,fill:SOFT});if(extra){T(extra,800,508,26,{fill:PAPER});c.fillStyle=PAPER;c.fillRect(740,528,120,2)}btn(650,566,300,76,main,1,30)}
// 꾸미기: 장식을 모두 그림으로 펼쳐 놓습니다.
const cells=[];{let x=64;[4,3,6].forEach((n,j)=>{for(let k=0;k<n;k++)cells.push({j,k,x:x+k*84});x+=n*84+34})}
const decoIcon=[[-1,0,1,2],[-1,3,4],[-1,6,5,7,8,-2]]
function closetHud(){
 let web=window.gamePage
 if(!studentMode&&!web)chev(52,70,-1,12)
 T('누구로 할까?',studentMode||web?64:86,72,46,{h:1,al:'left',fill:PAPER,sh:'#000a',sb:16})
 {let q=c.createLinearGradient(0,640,500,900);q.addColorStop(0,INK);q.addColorStop(1,DEEP);c.fillStyle=q;c.fillRect(0,640,1600,260)}
 lineup.forEach((i,j)=>{let on=i===selected,x=104+j*139.2;c.save();if(!on)c.globalAlpha=.66;faceIcon(i,x,700,on?46:40);c.restore();if(on){c.strokeStyle=PAPER;c.lineWidth=3;c.beginPath();c.arc(x,700,53,0,7);c.stroke()}})
 c.fillStyle='#f1e6d024';c.fillRect(64,766,1472,1.5)
 ;['모자','안경','목 장식'].forEach((n,j)=>{let x=cells.find(q=>q.j===j).x,k=sets[j][1][selected],w=T(n,x,790,19,{al:'left',fill:SOFT,w:500,a:.8});if(k)T(sets[j][2][k],x+w+12,790,19,{al:'left',fill:PAPER})})
 for(let {j,k,x} of cells){let on=sets[j][1][selected]===k,d=decoIcon[j][k],y=808,m=38
  c.fillStyle=on?'#f1e6d0':'#f1e6d012';c.beginPath();c.roundRect(x+1,y+1,74,74,12);c.fill();if(!on){c.strokeStyle=EDGE;c.lineWidth=2;c.stroke()}
  if(d===-1){c.strokeStyle=on?INK:'#f1e6d0a0';c.lineWidth=3;c.beginPath();c.arc(x+m,y+m,15,0,7);c.moveTo(x+m-10.6,y+m+10.6);c.lineTo(x+m+10.6,y+m-10.6);c.stroke()}
  else if(d===-2){let old=neck[1];neck[1]=5;c.save();c.translate(x+m-5,y+24);c.scale(.36,.36);scarf(1,{neck:0});c.restore();neck[1]=old}
  else{let [,,w,h]=parts[d],z=Math.min(64/w,58/h);item3(d,x+m,y+m,w*z,h*z,0,0)}}
 T('모두 벗기',1424,790,20,{fill:PAPER,w:500,a:.85});btn(1312,812,224,68,studentMode?'별명 정하기':'이 친구로 시작',1,27)
}
function closetPick(x,y){
 if(x<330&&y<110&&!studentMode&&!window.gamePage){location.href='index.html';return}
 if(y>=770){
  if(x>=1290){if(y<806){for(let [,a] of sets)a[selected]=0}else if(studentMode)panelTo('student');else enterDesk();return}
  let q=cells.find(q=>x>=q.x-4&&x<q.x+80);if(q&&y>800)sets[q.j][1][selected]=q.k;return
 }
 if(y>640){let j=Math.round((x-104)/139.2);if(j>=0&&j<11)selectPet(lineup[j]);return}
 if(y<232)return
 let hit=lineup.findIndex((i,j)=>Math.abs(seatX(distSeat(j-rollNow))-x)<70);if(hit>=0)selectPet(lineup[hit])
}
// 교실 모니터
const countWord=n=>n===20?'스무':['','열','스물','서른'][Math.floor(n/10)]+['','한','두','세','네','다섯','여섯','일곱','여덟','아홉'][n%10]
function classHud(m,t,num,total,queued){
 logo(588,121,56,CHALK,'#ffb59f');chalk('도자기 채색 시간',588,168,19,{w:500,a:.85});chalk(total+'명 · '+cfg.name+(queued?' · 대기 '+queued+'명':''),588,198,19,{w:500,a:.85})
 let rush=m.rushAt>=0;if(rush)rushGlow(t)
 chalk(timeText(Math.max(0,Math.ceil(cfg.limit-t))),1074,112,44,{h:1,...(rush?{fill:'#ffb08f'}:{})});chalk(rush?'집중 감시':'남은 시간',1074,150,18,{w:500,a:.9})
 if(rush&&!m.watch&&t-m.rushAt<2.6){panel(640,348,320,80,16,RED);T('집중 감시 시작!',800,390,40,{h:1,fill:PAPER})}
 if(!host){btn(1172,22,196,54,m.watch?'살펴보는 중':'돌아보게 하기',0,23);btn(1386,22,190,54,m.pause?'계속 보기':'잠깐 멈춤',0,23);btn(1386,88,190,54,'혼자 하기',0,23)}
}
function classCall(m,num){if(!m.watch)return;let s=!m.checked?(cfg.pretend?'그림 그리는 척!':'손 떼!'):num?countWord(num)+' 명 들켰다':'아무도 안 들켰다';c.font=F(800,44,1);let w=c.measureText(s).width+56;panel(800-w/2-8,350,w+16,78,16,m.checked?0:RED);T(s,800,390,44,{h:1,fill:PAPER})}

// 들키는 순간: 뿅망치를 맞고 머리 둘레에 별이 돕니다. (0,0)은 캐릭터 발끝, 크기는 책상에 앉은 캐릭터 기준
const bonks=new Map()
function bonkAge(id,until){let b=bonks.get(id);if(!b||b.until!==until)bonks.set(id,b={until,at:clock()});return clock()-b.at}
function star(x,y,r,rot,a,four){if(r<=0||a<=0)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rot);c.beginPath();let n=four?4:5,inner=four?.26:.5;for(let i=0;i<n*2;i++){let q=i*Math.PI/n-Math.PI/2,R=i%2?r*inner:r;c.lineTo(R*Math.cos(q),R*S(q))}c.closePath();c.lineJoin='round'
 c.shadowColor='#ffb300';c.shadowBlur=r*.9;c.strokeStyle='#a85a08';c.lineWidth=r*.24;if(!four)c.stroke();c.fillStyle=four?'#fffbe0':'#ffcf33';c.fill();c.shadowBlur=0
 if(!four){c.globalAlpha*=.75;oval(-r*.2,-r*.28,r*.2,r*.13,'#fff')}c.restore()}
function hammer(age){
 let down=Math.min(1,age/.15),up=Math.max(0,(age-.3)/.2);if(up>=1)return
 let turn=up?-.9*up:-1.5*(1-down*down),flat=age>.15&&age<.27?.68:1
 c.save();c.globalAlpha*=1-up;c.translate(92,-136);c.rotate(-turn);c.translate(-92,0)
 c.shadowColor='#3a1a0a55';c.shadowBlur=6;c.shadowOffsetY=3
 box(6,-29,92,9,4,grad(-29,9,'#ffe07a','#d9920f'));c.translate(0,-2);c.scale(1,flat)
 box(-19,-50,38,40,5,horizontal(-19,38,'#a3180f','#ff6a4d','#e02f1d','#8e1009'));c.shadowColor='transparent';for(let i=0;i<4;i++)line(-17,-43+i*8,17,-43+i*8,1.6,'#7d0d0780')
 box(-23,-57,46,10,4,horizontal(-23,46,'#c98208','#ffe684','#f6b81f','#b06c05'));box(-23,-13,46,10,4,horizontal(-23,46,'#c98208','#ffe684','#f6b81f','#b06c05'));c.restore()}
function dizzy(age,seed=0){
 let t=age-.15,cy=-128
 if(t>0){
  if(t<.35){let k=t/.35;c.save();c.globalAlpha*=1-k;for(let i=0;i<8;i++){let a=-Math.PI+i*Math.PI/7,r=34+46*k;line(r*Math.cos(a),cy+r*S(a)*.8,(r+15)*Math.cos(a),cy+(r+15)*S(a)*.8,4,'#fff3b0')}c.restore()}
  let grow=Math.min(1,t/.25),pop=1+.6*Math.max(0,1-t/.4)
  for(let i=0;i<4;i++){let a=t*3.1+i*Math.PI/2+seed,z=S(a);star(68*pop*Math.cos(a),cy+17*z-6,(13+4*z)*grow,t*2+i,.82+.18*z)}
  for(let i=0;i<5;i++){let q=S(t*5.2+i*2.3+seed);star([-86,84,-60,58,2][i],cy+[34,26,-28,-34,-46][i],Math.max(0,q)*14*grow,0,.95,true)}
 }
 hammer(age)
}

// 제목: '쉿!'은 작게 기울여 '선생님' 위에 얹습니다. x는 가운데
function logo(x,y,size,col=PAPER,hush=RED){c.save();c.font=`400 ${size}px LogoL,Logo`;c.textAlign='left';c.textBaseline='alphabetic';let s='선생님 몰래!',w=c.measureText(s).width;c.translate(x-w/2,y+size*.24);c.fillStyle=col;c.fillText(s,0,0);c.translate(size*.13,-size*.66);c.rotate(-.19);c.font=`400 ${size*.54}px LogoL,Logo`;c.fillStyle=hush;c.fillText('쉿!',0,0);c.restore()}

// 아이템: 1 분필 가루, 2 물감 폭탄, 3 종이비행기 떼
const itemWord=['','분필 가루','물감 폭탄','종이비행기'],paints=['#e2574c','#f3b63c','#4d8fd6','#59a86a','#a56ac4']
const hashN=i=>{let v=S(i*127.1+11.7)*43758.5;return v-Math.floor(v)}
function puff(x,y,r,a){let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(250,249,244,${a})`);q.addColorStop(.55,`rgba(243,241,234,${a*.82})`);q.addColorStop(1,'rgba(240,238,230,0)');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}
function splat(x,y,r,col,seed){c.save();c.translate(x,y);let N=11,pt=[];for(let i=0;i<N*2;i++){let a=i*Math.PI/N+.25*(hashN(i+seed*5)-.5),d=r*(i%2?.8+.42*hashN(i+seed*9):.66+.06*hashN(i+seed));pt.push([d*Math.cos(a),d*S(a)])}
 let q=c.createRadialGradient(-r*.3,-r*.38,r*.05,0,0,r*1.15);q.addColorStop(0,'#ffffff8c');q.addColorStop(.32,'#ffffff1c');q.addColorStop(.75,'#00000000');q.addColorStop(1,'#00000038')
 c.shadowColor='#0004';c.shadowBlur=9;c.shadowOffsetY=4;c.fillStyle=col;c.beginPath();let m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.moveTo(...m(pt.at(-1),pt[0]));pt.forEach((p,i)=>c.quadraticCurveTo(...p,...m(p,pt[(i+1)%pt.length])))
 c.closePath();for(let i=0;i<2;i++){let X=r*(-.34+.62*i+.1*hashN(seed+i)),L=r*(.75+.5*hashN(i+seed*3)),w=r*.085;c.moveTo(X-w*1.8,r*.3);c.quadraticCurveTo(X-w,r*.6,X-w,L);c.arc(X,L,w*1.35,Math.PI*.8,Math.PI*.2,true);c.quadraticCurveTo(X+w,r*.6,X+w*1.8,r*.3)}
 c.fill();c.shadowColor='transparent';c.fillStyle=q;c.fill()
 for(let i=0;i<3;i++){let a=6.28*hashN(i+seed*13),d=r*(1.15+.25*hashN(i+seed)),z=r*(.05+.07*hashN(i*3+seed));oval(d*Math.cos(a),d*S(a),z,z,col)}
 c.globalAlpha*=.6;c.save();c.rotate(-.6);oval(-r*.12,-r*.46,r*.19,r*.055,'#fff');c.restore();c.restore()}
function plane(x,y,k,a,flip=1){c.save();c.translate(x,y);c.scale(k*flip,k);c.rotate(a);c.shadowColor='#1b2b3050';c.shadowBlur=10;c.shadowOffsetY=6;let f=(col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([X,Y])=>c.lineTo(X,Y));c.closePath();c.fill();c.shadowColor='transparent'};f('#fffdf6',[60,-6],[-58,-44],[-34,0]);f('#d9d6cc',[60,-6],[-34,0],[-40,26]);f('#f3f0e6',[60,-6],[-40,26],[-14,12]);f('#ebe7da',[60,-6],[-14,12],[-52,44],[-34,0]);c.restore()}
function itemIcon(k,x,y,z){c.save();c.translate(x,y);c.scale(z,z)
 if(k===1){puff(8,6,34,.95);puff(-14,12,24,.9);c.rotate(-.7);c.shadowColor='#0004';c.shadowBlur=5;box(-24,-8,48,16,5,grad(-8,16,'#ffffff','#d9d8cf'));c.shadowColor='transparent';oval(24,0,3.5,7.5,'#f7f6ef')}
 else if(k===2){splat(0,-3,27,paints[0],1);oval(15,-15,8,8,paints[1]);oval(-17,12,6,6,paints[2])}
 else plane(-2,2,.5,-.35)
 c.restore()}
// 맞은 태블릿: 선생님과 칠판 쪽만 가립니다. 문지르면 옅어집니다
function blind(g){let h=g.hit,u=g.time-h.at,t=g.time,a=Math.min(1,u/.18)*Math.min(1,(h.end-t)/.5)*(1-g.wipe),x0=460,w=680
 c.save();c.beginPath();c.rect(0,0,1600,268);c.clip();c.globalAlpha=a
 if(h.k===1){for(let i=0;i<22;i++)puff(x0+w*hashN(i)+26*S(t*.9+i),18+235*hashN(i+40)+14*S(t*1.3+i*2),125+55*hashN(i+80),.7);for(let i=0;i<26;i++)oval(x0+w*hashN(i+9),(270*hashN(i+19)+t*38)%270,2+2*hashN(i),2+2*hashN(i),'#ffffffd0')}
 else if(h.k===2){for(let i=0;i<14;i++){let pop=Math.min(1,Math.max(0,(u-i*.045)/.14));if(pop)splat(x0+30+(w-60)*((i*5%14)/13),(i%2?62:176)+36*hashN(i+5)+3*u,(104+26*hashN(i+30))*pop,paints[i%5],i+1)}}
 else for(let i=0;i<34;i++){let v=230+150*hashN(i),X=((i*173+t*v)%1840)-120;plane(X,14+240*((i*7%34)/33)+16*S(t*3+i),1.55+.5*hashN(i+3),-.12+.18*S(t*2+i))}
 c.restore()}
function itemHud(g){
 let has=g.item>0,now=clock(),z=has?1+.05*S(now*6):1
 panel(36,776,246,84,18,has?PAPER:0);c.save();if(!has)c.globalAlpha=.4;itemIcon(g.item||3,84,818,.92*z);c.restore()
 if(has){T(itemWord[g.item],128,802,22,{al:'left',fill:INK});T(studentMode&&wantFire===g.itemId?'날아가는 중':'눌러서 쏘기',128,833,19,{al:'left',fill:'#b5432a'})}
 else{T('아이템 없음',128,803,19,{al:'left',fill:PAPER,a:.8});T('늦게 뗄수록 기회!',128,831,17,{al:'left',fill:SOFT,w:500})}
 if(g.fly){let u=(now-g.fly.at)/.7;if(u<1){let e=1-(1-u)**2;c.save();c.translate(84+1000*e,818-640*e-150*S(Math.PI*u));c.rotate(u*5*(g.fly.k<3));itemIcon(g.fly.k,0,0,1.5-.6*u);c.restore()}else if(!studentMode&&u<3.2)for(let i=0;i<4;i++)star(1070+62*Math.cos(now*3+i*1.57),70+16*S(now*3+i*1.57),13,now*2+i,Math.min(1,3.2-u))}
 if(g.toast){let u=now-g.toast.at;if(u<2){let a=Math.min(1,u/.15,(2-u)/.3);c.save();c.globalAlpha=a;c.font=F(700,27);let w=c.measureText(g.toast.s).width+54;panel(800-w/2,342+10*(1-a),w,58,15,PAPER);T(g.toast.s,800,372+10*(1-a),27,{fill:INK});c.restore()}}
}
// 교실 모니터: 날아가는 아이템과 맞은 친구 머리 위 표시
let shotHeard=0
function shotsHud(shots,pupils,t){
 for(let p of pupils){let h=p.hit,s=seatAt.get(p.id);if(!h||!s||t<h.at||t>h.end)continue;let [x,y,k]=s;c.save();c.translate(x,y-150*k);c.scale(k,k);c.globalAlpha=Math.min(1,(h.end-t)/.4);if(h.k===1)for(let i=0;i<5;i++)puff(-44+22*i,20+9*S(t*2+i),44,.55);else if(h.k===2)for(let i=0;i<3;i++)splat(-34+34*i,16+12*(i%2),22,paints[i],i+2);else for(let i=0;i<3;i++)plane(64*Math.cos(t*2.6+i*2.1),14+16*S(t*2.6+i*2.1),.42,0,S(t*2.6+i*2.1)>0?-1:1);itemIcon(h.k,0,-22+4*S(t*5),.8);c.restore()}
 for(let s of shots){let u=(t-s.at)/.8,a=seatAt.get(s.from),b=seatAt.get(s.to);if(u<0||u>=1||!a||!b)continue;if(s.at>shotHeard||s.at<shotHeard-20){shotHeard=s.at;chime(1.7)}
  let x=a[0]+(b[0]-a[0])*u,A=a[1]-90*a[2],B=b[1]-110*b[2],y=A+(B-A)*u-190*S(Math.PI*u);for(let i=1;i<6;i++){let v=Math.max(0,u-i*.035);oval(a[0]+(b[0]-a[0])*v,A+(B-A)*v-190*S(Math.PI*v),9-i*1.4,9-i*1.4,`rgba(255,248,220,${.6-i*.1})`)}
  c.save();c.translate(x,y);if(s.k<3)c.rotate(u*7);itemIcon(s.k,0,0,1.25);c.restore()}
}
