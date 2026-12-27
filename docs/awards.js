// 딴짓 시상식: 한 판이 끝나면 모두에게 웃긴 별명을 하나씩 줍니다. 말을 바꾸고 싶으면 아래 글자만 고치면 됩니다
const topTitles=['딴짓계의 전설','선생님 속인 2인자','몰래 하기 국가대표']
// 특별상: 도자기 그림을 가장 먼저 완성한 친구 (아무도 못 끝내면 가장 많이 그린 친구)
const artTitle='그림 모범생'
function artistOf(people){
 const done=people.filter(p=>p.st.art>=0).sort((a,b)=>a.st.art-b.st.art)[0]
 if(done){const s=Math.floor(done.st.art);return [done,(s>=60?Math.floor(s/60)+'분 ':'')+s%60+'초 만에 완성']}
 const most=people.filter(p=>p.pr[5]>=.01).sort((a,b)=>b.pr[5]-a.pr[5])[0]
 return most&&[most,'그림 '+Math.floor(most.pr[5]*100)+'%로 최고']
}
// [별명, 고르는 값(클수록 받음, 0 이하면 아무도 안 받음), 이유]
const funOf=p=>p.pr.slice(0,5).reduce((a,b)=>a+b,0)
const specials=[
 ['선생님 단골손님',p=>p.st.caught-1,p=>p.st.caught+'번이나 들켰어요','caught'],
 ['교실 말썽 대장',p=>p.st.shots-1,p=>'아이템을 '+p.st.shots+'번 명중시켰어요'],
 ['아이템 자석',p=>p.st.took-1,p=>'아이템을 '+p.st.took+'번이나 맞았어요'],
 ['간 큰 사람',p=>p.st.close-1,p=>'들키기 직전에 '+p.st.close+'번 탈출했어요'],
 ['투명 인간',p=>p.st.caught?0:1+funOf(p),()=>'한 번도 안 들켰어요'],
 ['혼자 진짜 수업한 사람',p=>p.pr[5]>=.5?p.pr[5]-funOf(p)/5:0,p=>'그림을 '+Math.floor(p.pr[5]*100)+'%나 그렸어요'],
 ['손이 안 떨어지는 사람',p=>p.st.hold-5,p=>'한 번에 '+Math.floor(p.st.hold)+'초나 딴짓했어요']]
// 남은 친구는 가장 많이 한 딴짓에 맞는 별명을 받습니다: 사탕, 과자, 게임기, 만화책, 젤리, 그림
const likes=[
 ['사탕 밀수범','사탕 감별사','사탕 하나만 더','볼 빵빵 사탕파','사탕 숨기기 달인'],
 ['과자 실종 사건 범인','바삭 소리의 주인공','과자 부스러기 주인','과자 소믈리에','책상 밑 간식 부자'],
 ['책상 밑 프로게이머','한 판만 더 하는 중','몰래 게임 특기생','손가락이 바쁜 사람','게임기 지킴이'],
 ['만화책 평론가','다음 권 기다리는 중','만화책 완독 요정','교과서인 척 만화책','만화책 도서관장'],
 ['젤리 수집가','말랑말랑 젤리파','젤리 곰 구조대장','젤리 한 봉지 순삭','쫀득한 집중력'],
 ['접시와 한 몸','의외로 모범생','붓을 놓지 않는 손','도자기에 진심','선생님의 희망']]
const likeWhy=[['사탕을','먹었어요'],['과자를','먹었어요'],['게임을','깼어요'],['만화책을','읽었어요'],['젤리를','먹었어요'],['그림을','그렸어요']]
let awardMemo={}
function awardsOf(s){
 if(awardMemo.round===s.round&&awardMemo.n===s.rank.length)return awardMemo
 const people=s.rank.map(id=>s.players.find(p=>p.id===id)).filter(Boolean),got=new Map(),stage=[],left=people.slice(3)
 const give=(p,title,why,kind)=>{got.set(p.id,{p,title,why,kind,rank:people.indexOf(p)+1});return got.get(p.id)}
 people.slice(0,3).forEach((p,j)=>give(p,topTitles[j],Math.floor(p.pr.reduce((a,b)=>a+b,0)*100/6)+'% 완성'))
 // 특별상은 1~3등도 함께 받을 수 있습니다
 const art=artistOf(people);let artist=null
 if(art){artist={p:art[0],title:artTitle,why:art[1],special:true};if(left.includes(art[0])){left.splice(left.indexOf(art[0]),1);artist=Object.assign(give(art[0],artTitle,art[1]),{special:true})}}
 for(const [title,score,why,kind] of specials){
  const best=left.filter(p=>score(p)>0).sort((a,b)=>score(b)-score(a))[0];if(!best)continue
  left.splice(left.indexOf(best),1);stage.push(give(best,title,why(best),kind))
 }
 if(left.length>1){const p=left.reduce((a,b)=>funOf(b)<funOf(a)?b:a);left.splice(left.indexOf(p),1);give(p,'세상 착한 학생','딴짓을 별로 못 했어요')}
 const used=likes.map(()=>0)
 for(const p of left){
  const order=p.pr.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]),i=order.find(i=>used[i]<likes[i].length)??0
  give(p,likes[i][used[i]++%likes[i].length],likeWhy[i][0]+' '+Math.floor(p.pr[i]*100)+'% '+likeWhy[i][1])
 }
 return awardMemo={round:s.round,n:s.rank.length,people,got,artist,stage:artist?[...stage.slice(0,4),artist]:stage.slice(0,5)}
}
// 순서: 제목 → 웃긴 상(최대 4개) → 특별상 → 3등 → 2등 → 1등 → 전원
const INTRO=2,EACH=2.7,FIRST=4.2
function awardStep(s,age){
 const a=awardsOf(s),top=a.people.slice(0,3).reverse().map(p=>a.got.get(p.id)),list=[...a.stage,...top]
 if(age<INTRO)return {n:0,u:age,kind:'intro'}
 const j=Math.floor((age-INTRO)/EACH);if(j<list.length-1)return {n:j+1,u:age-INTRO-j*EACH,item:list[j],kind:j<a.stage.length?'award':'top'}
 const u=age-INTRO-(list.length-1)*EACH;if(u<FIRST&&list.length)return {n:list.length,u,item:list.at(-1),kind:'first'}
 return {n:99,u:u-FIRST,kind:'done'}
}
function fitText(s,x,y,size,max,o){c.font=F(o.w||(o.h?800:700),size,o.h);const w=c.measureText(s).width;T(s,x,y,Math.min(size,size*max/w),o)}
function confetti(t,n=70){c.save();for(let i=0;i<n;i++){const v=.55+(i*37%50)/90,y=((t*v*330+i*173)%1080)-90,x=(i*211%1640)-20+30*S(t*2+i);c.save();c.translate(x,y);c.rotate(t*3*v+i);c.fillStyle=['#e88a63','#f1e6d0','#8fc4b7','#e9c46a','#c9573a'][i%5];c.fillRect(-9,-5,18,10);c.restore()}c.restore()}
function standee(p,x,y,k,t,up){setStyle(p);if(up){c.save();c.translate(x,y);c.scale(k*.95,k*.95);raised(p.i,t);c.restore()}else animal(p.i,x,y,k,t)}
// 1등 춤: 발을 붙이고 좌우로 흔들흔들, 박자마자 통통
function dance(p,x,y,k,t,big=1){
 const w=S(t*7),hop=Math.abs(Math.cos(t*7)),sq=.05*big*(hop-.5)
 c.save();c.translate(x+w*26*k*big,y-hop*20*k*big);c.rotate(w*.13*big);c.scale(1-sq,1+sq);standee(p,0,0,k,t);c.restore()
}
function awardShow(s,age,t){
 const a=awardsOf(s),st=awardStep(s,age),pop=Math.min(1,st.u/.28),q=1-(1-pop)**3
 c.drawImage(pics[4],0,0,1600,900);c.fillStyle='#1b2b30b8';c.fillRect(0,0,1600,900)
 if(st.kind==='intro'){c.save();c.translate(800,430);c.scale(.8+.2*q,.8+.2*q);T('딴짓 시상식',0,0,150,{h:1,fill:PAPER,a:q});T('오늘 누가 제일 잘 놀았을까요?',0,125,46,{fill:'#ffa67e',a:q});c.restore();return}
 if(st.kind==='done'){awardBoard(a,t);return}
 const it=st.item,first=st.kind==='first',glow=c.createRadialGradient(470,520,30,470,520,470);glow.addColorStop(0,first?'#ffe9b0cc':'#f1e6d088');glow.addColorStop(1,'#f1e6d000');c.fillStyle=glow;c.fillRect(0,0,1000,900)
 c.save();c.globalAlpha=q;c.fillStyle='#0c1a1e70';c.beginPath();c.ellipse(470,806,210,34,0,0,7);c.fill();if(first)dance(it.p,470,800+60*(1-q),1.28,t);else standee(it.p,470,800+60*(1-q),1.28,t,it.kind==='caught');c.restore()
 const x=1110+80*(1-q),o={a:q};panel(770+80*(1-q),200,690,480,26)
 if(st.kind==='award')T(it.special?'특별상':'웃긴 상',x,262,it.special?48:36,{fill:it.special?'#e9c46a':SOFT,...o});else T(it.rank+'등',x,272,first?92:74,{h:1,fill:'#e9c46a',...o})
 fitText(it.title,x,first?390:380,82,620,{h:1,fill:'#ffa67e',...o});fitText(it.p.name,x,505,72,600,{h:1,fill:PAPER,...o});fitText(it.why,x,602,38,620,{fill:SOFT,...o})
 if(first)confetti(t)
}
function awardBoard(a,t){
 T('오늘의 딴짓 시상식',800,54,52,{h:1,fill:PAPER})
 // 윗줄: 1등, 2등, 3등, 그 옆에 특별상
 const top=a.people.slice(0,3).map(p=>a.got.get(p.id)),cards=a.artist?[...top,a.artist]:top,rest=a.people.slice(3).filter(p=>p.id!==a.artist?.p.id).sort((p,q)=>p.name.localeCompare(q.name,'ko'))
 const m=cards.length,big=!rest.length,H=big?560:290,gap0=m>3?16:30,w=m>3?363:480,x0=800-(m*w+(m-1)*gap0)/2,z=w/480
 cards.forEach((it,j)=>{
  const p=it.p,art=it===a.artist,lead=!j&&!art,x=x0+j*(w+gap0),y=big?170:104,k=big?.72*Math.min(1,z*1.15):m>3?.4:.5
  panel(x,y,w,H,20,lead?PAPER:art?'#2f6b5e':0)
  const ink=lead?INK:PAPER,soft=lead?'#4a5a5c':SOFT,hot=lead?RED:art?'#ffe2a3':'#ffa67e',head=art?'특별상':it.rank+'등'
  c.save();c.beginPath();c.roundRect(x,y,w,H,20);c.clip();(lead?dance:standee)(p,big?x+w/2:x+122*z-(m>3?14:0),y+(big?395:H-14),k,t+j,lead?(big||m<4?.7:.4):0);c.restore()
  const X=big?x+w/2:x+340*z+(m>3?4:0),Y=big?y+410:y,wide=big?w-36:w-232*z-18
  if(big){fitText(head+'  '+p.name,X,Y+26,46,wide,{h:1,fill:ink});fitText(it.title,X,Y+84,36,wide,{fill:hot});fitText(it.why,X,Y+126,24,wide,{fill:soft})}
  else{fitText(head,X,Y+60,56,wide,{h:1,fill:lead?RED:'#e9c46a'});fitText(p.name,X,Y+136,46,wide,{h:1,fill:ink});fitText(it.title,X,Y+200,30,wide,{fill:hot});fitText(it.why,X,Y+244,24,wide,{fill:soft})}
 })
 const n=rest.length;if(!n)return
 const cols=n<=3?n:n<=8?4:n<=15?5:n<=24?5:6,rows=Math.ceil(n/cols),gap=12,W=Math.min(420,(1500-gap*(cols-1))/cols),h=Math.min(150,(458-gap*(rows-1))/rows)
 rest.forEach((p,j)=>{const it=a.got.get(p.id),r=Math.floor(j/cols),inRow=r===rows-1?n-r*cols:cols,x=800-(inRow*W+(inRow-1)*gap)/2+(j%cols)*(W+gap),y=418+r*(h+gap),f=Math.min(1,h/90),pw=h*.86
  panel(x,y,W,h,14);c.save();c.beginPath();c.roundRect(x,y,W,h,14);c.clip();standee(p,x+pw*.62,y+h*1.42,h/330,t+j*.7);c.restore()
  const X=x+pw*1.2,m=W-pw*1.2-14;fitText(p.name,X,y+h*.31,Math.max(23,28*f),m,{h:1,fill:PAPER,al:'left'});fitText(it.title,X,y+h*.7,Math.max(21,26*f),m,{fill:'#ffa67e',al:'left'})})
}
