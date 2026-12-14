const trades=[
 ['색채 · 표현 · 관찰',[84,85,40,16,41],'#d47755'],
 ['훈련 · 팀워크',[17,46,31],'#48875c'],
 ['리듬 · 공연',[18,42,43],'#9367a2'],
 ['배움 · 이야기',[19,41,47],'#8d604b'],
 ['코딩 · 문제 해결',[20,47,88,30],'#5779a2'],
 ['레시피 · 맛',[21,44,45,92],'#c66442'],
 ['건강 · 치료',[22,36,29],'#4499a4'],
 ['진료 · 생명 · 돌봄',[90,23,32,37,33,34,35,36,39,22],'#3c9181'],
 ['관측 · 우주',[24,26,89],'#525e96'],
 ['촬영 · 편집',[25,42,47],'#95688d'],
 ['비행 · 여행',[26,24,47],'#508cb1'],
 ['구조 · 안전',[27,22,79],'#c74636'],
 ['생태 · 성장',[94,28,14,62,64,65],'#599555'],
 ['실험 · 발견',[29,19,89],'#5867a1'],
 ['설계 · 자동화',[30,20,89],'#557f8c'],
 ['기획 · 도전',[31,47,19],'#965269'],
 ['안전 · 순찰 · 시민 보호',[86,87,57,79],'#30527f'],
 ['데이터 · 학습 · 인공지능',[88,89,30,20,47],'#4b609d'],
 ['원두 · 향 · 휴식',[92,45,44,11],'#397563'],
 ['흙 · 물레 · 유약',[93,28,84,85],'#588582']]
const homes={
 0:['꽃 아치 현관',1,[51,78,49]],1:['별빛 관측길',3,[24,79,57]],2:['작은 가게 앞뜰',1,[81,11,92]],3:['유리 온실 식물원',1,[94,59,78]],
 66:['성곽 수로',2,[15,57,83]],67:['산장 숲길',0,[6,48,79]],68:['테라스 작업실',0,[11,79,94]],69:['등대 물길',2,[15,79,9]],
 70:['버섯 숲',1,[13,12,82]],71:['한옥 물소리 뜰',2,[83,91,15,61]],72:['풍차 들판',1,[59,62,48]],73:['별 궤도 정원',3,[24,79,89]],74:['나무 위 쉼터',0,[82,81,52]]
}
const routeNames=['돌길','꽃길','꽃 화단','물길','흰 울타리','생울타리','돌다리','잔디','클로버','나무다리','부분 지우개']
const swatchNames=['살구','벽돌','별빛','비취','라일락','꿀빛','크림','밤색','장미','하늘','연두','모래','복숭아','레몬','쑥','솔잎','청록','자두','산딸기','라벤더']
let brush=-1,stroke=null,drawing=false,lastPos=null
function newDesign(){return {paths:[],flower:'#f48e9b',road:'#efdcb7',badge:'',theme:false}}
function houseRow(){return pieces.find(r=>World.isHome(r[0]))}
function profile(){
 let m=gardenInterests(a)
 let words=[...new Set(m.hits.map(v=>v.word))]
 return '<div class="profile"><b>'+esc(words.slice(0,3).join(' · ')||'나의 관심사')+'</b>'+btn('추천 이유 보기','ideas()')+'</div>'
}
function decorButtons(ids){
 return '<div class="swatches">'+ids.map(n=>btn(World.thumb(n)+labels[n],'closeBox();addItem('+n+')','pick')).join('')+'</div>'
}
function ideas(){
 let h=houseRow(),m=h&&homes[h[0]],match=gardenInterests(a)
 let parts=match.hits.map(hit=>'<h3>'+Q[hit.index][0]+(hit.why?'의 이유':'')+' · ‘'+esc(hit.word)+'’</h3>'+decorButtons(hit.items)).join('')
 let garden=m?m[2].filter(n=>match.allows(n)&&!match.props.includes(n)):[]
 box('<h2>내 이야기에서 찾은 소품</h2><p>답변과 이유에 쓴 말에서 찾았어. 마음에 드는 것만 골라 봐.</p>'+(parts||'<p>아직 연결되는 소품이 없어. 좋아하는 활동이나 물건을 더 구체적으로 적어 봐.</p>')+(garden.length?'<h3>'+m[0]+' · 기본 꾸미기</h3>'+decorButtons(garden):'')+'<div class="row">'+(match.ids.length?btn('지붕 상징','signBox()'):'')+(h&&profession(a).kind>=0?btn(a[9].theme?'현관 장식 떼기':'직업 문장 달기','facade()','green')+btn('직업 색 조합','tradePaint()'):'')+(h?btn('정원 예시','templateBox()'):'')+btn('닫기','closeBox()')+'</div>')
}
function facade(){stash();a[9].theme=!a[9].theme;closeBox();draw()}
function tradePaint(){focusIdx=pieces.indexOf(houseRow());paintBox();dye.splice(0,3,'#fff1d9',trades[profession(a).kind]?.[2]||'#789476','#ad7952');selectPart(1)}
let eraseKind=-1,changed=false,anchor=null,previous=null,dragged=false,paintFrame=0
const ERASE=10
function paintTab(){
 return '<div class="routeTools">'+[0,10,1,2,3,4,5,6,7,8,9,11,12].map(routeCard).join('')+'</div>'
}
function brushBar(){
 let common=btn('실행 취소','undo()')
 if(brush===ERASE)return '<b>부분 지우개</b><select aria-label="지울 재료" onchange="eraseKind=Number(this.value)">'+['모든 재료',...routeNames.slice(0,10)].map((t,j)=>'<option value="'+(j-1)+'" '+(eraseKind===j-1?'selected':'')+'>'+t+'</option>').join('')+'</select><span>지울 곳을 톡 누르거나 쓸어 줘</span>'+btn('지우기 끝','finishStroke()','green')+common
 return '<b>'+routeNames[brush]+'</b><span>같은 선을 누르고 이어 그려 봐</span>'+btn('부분 지우개','startBrush(10)')+btn('고리로 연결','finishStroke(true)','',stroke?.[2].length>=3?'':'disabled')+btn('그리기 끝','finishStroke()','green')+common
}
function gardenPaint(){
 let h=houseRow();if(h){focusIdx=pieces.indexOf(h);paintBox(9)}else note('먼저 집을 선택해 줘.')
}
function startBrush(k){
 let old=brush
 stopBrush()
 if(k===ERASE)eraseKind=old>=0&&old<10?old:-1
 if(k===0||k===1)note('돌길도 수정할 수 있어. 끝에서 이어 그리거나 부분 지우개로 지워 봐.')
 else if(k!==ERASE)note(routeNames[k]+' · 손가락으로 쭉 그려 봐. 돌길도 부분 지우개로 고칠 수 있어.')
 focusIdx=-1;brush=k;draw()
}
function stopBrush(){brush=-1;stroke=null;drawing=false;lastPos=null;anchor=null;previous=null;changed=false;dragged=false}
function finishStroke(close=false){
 if(close&&stroke&&stroke[2].length>=3){stash();stroke[1]=1}
 stopBrush();draw()
}
function templateBox(){
 let h=houseRow(),m=h&&homes[h[0]]
 box('<h2>정원 꾸미기 예시</h2><p>마음에 드는 부분을 찾아 내 방식으로 그려 봐. 예시를 봐도 내 정원은 그대로야.</p>'+(m?'<p>'+labels[h[0]]+'에 어울리는 아이디어 · '+m[0]+'</p>':'')+'<div class="lookbook">'+['꽃길 오두막 · 돌길 양옆에 작은 꽃을 심어 봐.','물의 정원 · 물길을 고리로 잇고 다리를 그려 봐.','계단식 물길 · 위층과 아래층에 다른 식물을 심어 봐.'].map((t,i)=>'<figure><img src="/plan'+i+'.png" alt="'+t+'"><figcaption>'+t+'</figcaption></figure>').join('')+'</div>'+btn('내 정원으로','closeBox()','green'))
}
const dist2d=(p,q)=>Math.hypot((p[0]-q[0])*.0944,(p[1]-q[1])*.0646)
function ptGrid(x,y){
 return [Math.round(Math.max(upper?5:0,Math.min(upper?76:100,x))),Math.round(Math.max(upper?-51:0,Math.min(upper?-1:100,y)))]
}
function repaint(){
 if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;if(mode==='studio'&&brush>=0)draw()})
}
function rememberPaint(){if(!changed){stash();changed=true}}
function endpoint(v,skip=null,r=.42){
 let best=null
 for(let p of a[9].paths){
 if(p===skip||p[3]?.length||p[0]!==brush||p[1]||(p[2][0][1]<0)!==upper)continue
 for(let end of [false,true]){
 let point=p[2].at(end?-1:0),d=dist2d(point,v)
 if(d<r){best={p,end,point};r=d}
 }}
 return best
}
function branchPoint(v,skip=null){
 let result=null,best=.24
 for(let p of a[9].paths){
 if(p===skip||p[0]!==brush||(p[2][0][1]<0)!==upper)continue
 let c=World.pathCurve(p);if(!c)continue
 if(p[3])for(const mark of p[3]){
 let q=c.getPointAt(mark/10000),pt=ptGrid(q.x/.0944+50,q.z/.0646+50),d=dist2d(v,pt)
 if(d<.34&&d<best+.10){result=pt;best=.001}
 }
 let count=Math.min(640,Math.ceil(c.getLength()/.09))
 for(let j=0;j<=count;j++){
 if(p[3]&&inGap(p[3],j/count))continue
 let q=c.getPointAt(j/count),pt=ptGrid(q.x/.0944+50,q.z/.0646+50),d=dist2d(v,pt)
 if(d<best){result=pt;best=d}
 }}
 return result
}
function thin(pts,eps=.067){
 if(pts.length<3)return pts
 let p=pts[0],q=pts.at(-1),dx=(q[0]-p[0])*.0944,dz=(q[1]-p[1])*.0646,max=eps,mid=0
 for(let j=1;j<pts.length-1;j++){
 let x=(pts[j][0]-p[0])*.0944,z=(pts[j][1]-p[1])*.0646,t=Math.min(1,Math.max(0,(x*dx+z*dz)/(dx*dx+dz*dz||1)))
 let d=Math.hypot(x-t*dx,z-t*dz);if(d>max){max=d;mid=j}
 }
 return mid?[...thin(pts.slice(0,mid+1),eps).slice(0,-1),...thin(pts.slice(mid),eps)]:[p,q]
}
function compactLine(pts){
 for(let e=.07;pts.length>64;e*=1.4)pts=thin(pts,e)
 return pts
}
// Keep the original spline. Store hidden arc-length intervals in ten-thousandths.
function inGap(gaps,t){
 for(let i=0;i<gaps.length;i+=2)if(t*10000>=gaps[i]&&t*10000<=gaps[i+1])return true
 return false
}
const samplesByPoints=new WeakMap()
function cutLine(path,v){
 let points=path[2],sample=samplesByPoints.get(points)
 if(!sample){
 let c=World.pathCurve(path);if(!c)return [path]
 let L=c.getLength(),N=Math.min(6000,Math.max(8,Math.ceil(L/.033)))
 sample={L,dots:c.getSpacedPoints(N).map(q=>[q.x/.0944+50,q.z/.0646+50])}
 samplesByPoints.set(points,sample)
 }
 const {L,dots}=sample,N=dots.length-1,prior=path[3]||[],intervals=[]
 for(let j=0;j<prior.length;j+=2)intervals.push([prior[j],prior[j+1]])
 let start=-1
 for(let j=0;j<=N+1;j++){
 if(j<=N&&dist2d(v,dots[j])<=(path[0]<=1?.47:.31)){if(start<0)start=j}
 else if(start>=0){
 intervals.push([Math.max(0,Math.floor((start-.5)*10000/N)),Math.min(10000,Math.ceil((j-.5)*10000/N))])
 start=-1
 }}
 if(intervals.length===prior.length/2)return [path]
 intervals.sort((a,b)=>a[0]-b[0])
 let out=[]
 for(let [lo,hi] of intervals){
 if(out.length&&lo<=out.at(-1)+1)out[out.length-1]=Math.max(hi,out.at(-1))
 else out.push(lo,hi)
 }
 if(out.length===2&&out[0]===0&&out[1]===10000)return []
 if(out.length>128||out.join()===prior.join())return [path]
 return [[path[0],path[1],points,out]]
}
function eraseAt(v){
 let result=[],dirty=false
 for(let p of a[9].paths){
 if((p[2][0][1]<0)!==upper||eraseKind!==-1&&p[0]!==eraseKind){result.push(p);continue}
 let parts=cutLine(p,v)
 if(parts[0]!==p)dirty=true
 result.push(...parts)
 }
 if(dirty){rememberPaint();a[9].paths=result}

 for(let j=pieces.length-1;j>=0;j--){
 let [n,x,y]=pieces[j],kind=({14:2,10:2,15:9,48:4,49:4,50:5,58:0,62:2,63:2,64:2,65:2,75:7,76:8,77:7})[n]
 if(kind===undefined||(y<0)!==upper||eraseKind!==-1&&eraseKind!==kind||dist2d([x,y],v)>.32)continue
 rememberPaint();pieces.splice(j,1)
 }
}
function ink(x,y,op){
 if(brush<0)return
 let v=ptGrid(x,y),end=op==='end',lines=a[9].paths
 if(op==='start'){if(dragged){stroke=null;lastPos=null;anchor=null}drawing=true;changed=false;previous=null;dragged=false}
 if(!drawing)return
 if(brush===ERASE){
 if(!previous||dist2d(v,previous)>.09){
 let p=previous||v,n=Math.max(1,Math.ceil(dist2d(p,v)/.17))
 for(let j=1;j<=n;j++)eraseAt([p[0]+(v[0]-p[0])*j/n,p[1]+(v[1]-p[1])*j/n])
 previous=v
 }
 if(end){drawing=false;draw()}else if(changed)repaint()
 return
 }
 if(op==='start'){
 let near=endpoint(v),fork=near?null:branchPoint(v)
 if(near){anchor=near;lastPos=near.point;stroke=null}
 else if(fork){lastPos=fork;anchor=null;stroke=null}
 else if(!lastPos&&!stroke){lastPos=v;anchor=null}
 previous=v
 }
 if(!previous)return
 if(dist2d(v,previous)>.125)dragged=true
 let last=stroke?.[2].at(-1)||lastPos
 if(!last){drawing=false;return}
 let target=end&&dragged?endpoint(v,stroke||anchor?.p,.39):null
 if(target)v=target.point
 else if(end&&dragged)v=branchPoint(v,stroke||anchor?.p)||v
 if(dist2d(last,v)>=(op==='drag'?.22:.115)){
 if(!stroke){
 if(!anchor&&lines.length>=64){drawing=false;lastPos=null;return note('새 선은 64개까지야. 가까운 끝에서 이어 그려 줘.')}
 rememberPaint()
 if(anchor){stroke=anchor.p;if(stroke[3]?.length===0)stroke.pop();samplesByPoints.delete(stroke[2]);if(!anchor.end)stroke[2].reverse();anchor=null}
 else{stroke=[brush,0,[lastPos]];lines.push(stroke)}
 }
 rememberPaint();stroke[2].push(v);stroke[2]=compactLine(stroke[2]);lastPos=null
 if(!end)repaint()
 }
 if(end){
 if(stroke&&changed){
 if(dragged&&stroke[2].length>2&&dist2d(stroke[2].at(-1),v)<.115)stroke[2][stroke[2].length-1]=v
 if(target&&target.p!==stroke&&lines.includes(target.p)){
 let rest=target.p[2].slice();if(target.end)rest.reverse()
 stroke[2][stroke[2].length-1]=target.point;stroke[2]=compactLine(stroke[2].concat(rest.slice(1)));lines.splice(lines.indexOf(target.p),1);stroke=null
 }else if(stroke[2].length>4&&dist2d(stroke[2][0],v)<.25&&dragged){
 stroke[2].pop();stroke[1]=1;stroke=null
 }
 }
 drawing=false;draw()
 }
}
