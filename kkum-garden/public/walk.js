// The empty erasure list marks a still-untouched entrance. An edit detaches it.
function entrance(r){
 const theta=(r[5]||0)*Math.PI/4,dx=Math.sin(theta)/.0944,dz=Math.cos(theta)/.0646
 const top=r[2]<0
 let reach=Infinity
 for(const [v,d,min,max] of [[r[1],dx,top?5:0,top?76:100],[r[2],dz,top?-51:0,top?-1:100]]){
 if(Math.abs(d)>.00001)reach=Math.min(reach,((d>0?max:min)-v)/d)
 }
 const pt=t=>[Math.round(r[1]+dx*t),Math.round(r[2]+dz*t)]
 return [0,0,[pt(Math.max(0,Math.min(reach-.52,1.42*r[3]/66))),pt(reach)],[]]
}
function syncEntry(){
 const roads=a[9].paths,r=houseRow()
 const i=roads.findIndex(p=>p[0]===0&&!p[1]&&p[2].length===2&&p[3]?.length===0)
 if(i<0)return
 if(!r)roads.splice(i,1)
 else roads[i]=entrance(r)
}
function touchRoad(x,z){
 for(const p of a[9].paths){
 if(p[0]>1||(p[2][0][1]<0)!==upper)continue
 const c=World.pathCurve(p);if(!c)continue
 const n=Math.min(500,Math.ceil(c.getLength()/.12))
 for(let j=0;j<=n;j++){
 if(inGap(p[3]||[],j/n))continue
 const v=c.getPointAt(j/n)
 if(Math.hypot((x-50)*.0944-v.x,(z-50)*.0646-v.z)>.49)continue
 chooseCat(14);startBrush(p[0]);return true
 }
 }
 return false
}
function routeCard(i){
 const symbol=['🏡','🎨']
 const image=i<11?World.sampleThumb(i):'<span class="toolArt">'+symbol[i-11]+'</span>'
 return btn(image+'<span>'+[...routeNames,'정원 예시','정원 색'][i]+'</span>',i===11?'templateBox()':i===12?'gardenPaint()':'startBrush('+i+')','pick '+(brush===i?'picked green':''))
}

const walkSteps=[
 ['돌길','집 앞에 길이 있어. 돌길을 누르고 쭉 그어 봐.'],
 ['부분 지우개','바꾸고 싶은 곳만 문질러 지워. 다시 돌길로 이을 수 있어.'],
 ['한 손가락','정원을 한 손가락으로 쓸면 보는 방향이 돌아가.'],
 ['두 손가락','두 손가락을 나란히 밀면 화면이 움직여. 벌리면 확대돼.'],
 ['내 목록','아래 ‘내 목록’을 열고 옮길 물건을 골라 봐. 지금은 벤치 1을 고를게.'],
 ['하나만 옮기기','어디서든 한 손가락으로 끌어 봐. 벤치 1만 움직여. 다 옮기면 왼쪽 ‘이동 끝’!'],
 ['회전','벤치를 톡 누르고 왼쪽 ‘회전’을 누르면 벤치만 돌아가.'],
 ['색상','왼쪽 ‘색상’을 눌러 색을 바꿔 봐. 집은 ‘집 색상’에서 골라.'],
 ['꾹 누르기','전에 놓은 물건도 꾹 누르면 바로 옮길 수 있어. 옮긴 뒤엔 ‘이동 끝’을 눌러 줘.'],
 ['삭제','고른 물건만 ‘삭제’로 지울 수 있어. 실수했다면 ‘실행 취소’를 눌러 봐.']
]
let lessonWalk=null
function startWalk(){
 if(lessonWalk||mode!=='studio'||drawing)return
 localStorage.setItem(saveKey+'-walk2','1')
 $('.toast')?.remove()
 const studio=$('.studio'),field=$('.field')
 if(brush>=0){stopBrush();draw()}
 const panel=document.createElement('section')
 panel.className='walkPanel'
 panel.innerHTML='<div class="walkTop"><b></b>'+btn('건너뛰기','endWalk()')+'</div><strong aria-live="polite"></strong><div class="walkTools"></div><div class="walkNav">'+btn('‹ 이전','walkPage(-1)')+btn('한 번 더','walkPage(0)')+btn('다음 ›','walkPage(1)','green')+'</div>'
 const pointer=document.createElement('div')
 pointer.className='walkHand';pointer.innerHTML='<i></i><svg viewBox="0 0 54 60"><path fill="#fff9e8" stroke="#315543" stroke-width="2.4" d="M14 32V7a5 5 0 0 1 10 0v13q6-4 10 2 7-2 9 4 8-1 8 8l-3 17-5 6H20L3 36q-4-9 4-9Z"/></svg>'
 const second=pointer.cloneNode(true),rail=document.createElement('div')
 second.classList.add('secondFinger');rail.className='walkRail';rail.inert=true
 studio.append(panel,pointer,second,rail);studio.classList.add('teaching')
 $('.studio .paper').inert=true;field.inert=true
 lessonWalk={index:0,second,rail,studio,field,panel,pointer,restore:World.teachView(),house:[houseRow()?.[0]??0,50,34,28,0]}
 walkPage(0)
}
function endWalk(){
 const w=lessonWalk;if(!w)return
 lessonWalk=null;cancelAnimationFrame(w.frame)
 w.second.remove();w.rail.remove();w.panel.remove();w.pointer.remove();w.studio.classList.remove('teaching')
 if(!w.studio.isConnected||mode!=='studio')return
 w.field.inert=false;$('.studio .paper').inert=false
 draw();w.restore()
}
function walkPage(delta){
 const w=lessonWalk;if(!w)return
 cancelAnimationFrame(w.frame)
 const j=w.index=Math.max(0,w.index+delta)
 if(j>=walkSteps.length)return endWalk()
 const [title,text]=walkSteps[j],{panel,pointer,field,house}=w
 panel.querySelector('b').textContent='따라 보기  '+(j+1)+' / '+walkSteps.length+'  ·  '+title
 panel.querySelector('strong').textContent=text
 panel.querySelector('.walkNav button').disabled=!j
 panel.querySelector('.green').textContent=j===walkSteps.length-1?'직접 해 볼래!':'다음 ›'
 const tray=panel.querySelector('.walkTools')
 const {rail,second}=w
 World.teachGesture(0,0)
 second.style.display=j===3?'block':'none'
 const options=j<2?[World.sampleThumb(0)+'돌길',World.sampleThumb(10)+'부분 지우개']:j<4?['한 손가락 · 회전','두 손가락 · 이동']:['내 목록',World.thumb(11)+'벤치 1',World.thumb(11)+'벤치 2']
 tray.innerHTML=options.map((v,i)=>'<span class="'+(j>=4&&i?'miniPick':'')+'">'+v+'</span>').join('')
 rail.innerHTML=j>=4?(j===5||j===8?railTool('done','이동 끝',''):railTool('move','이동',''))+railTool('turn','회전','')+railTool('paint','색상','')+railTool('bin','삭제','')+railTool('undo','실행 취소',''):''
 if(j===9)rail.scrollTop=rail.scrollHeight
 let start,last=''
 const len=[4300,4200,3400,3400,4100,5800,3500,3500,4600,3600][j]
 function tick(now){
 if(lessonWalk!==w||!w.studio.isConnected||mode!=='studio'||$('#rain'))return endWalk()
 start??=now
 let t=(now-start)/len
 if(t>=1)return walkPage(1)
 const p=Math.min(1,Math.max(0,(t-.36)/.46)),u=p*p*(3-2*p)
 const line=entrance(house),bench=[11,65,61,14,0]
 let tool=tray.children[j%2]
 let goal=[65,61],touch=false,pointTool=false,selected=false
 const roads=[line],items=[house,bench]
 if(j<2){
 pointTool=t<.25;touch=t>.1&&t<.25||t>.36&&t<.83
 if(!j){
 goal=[Math.round(50-25*u),Math.round(70-13*u*u)]
 if(u>.08)roads.push([0,0,[[50,70],goal]])
 }else{
 goal=[50,Math.round(69+13*u)]
 if(t>.36)line[3]=[3600,Math.round(4700+u*2400)]
 }
 }else if(j<4){
 World.teachGesture(j===2?-.85*u:-.85,j===3?1.5*u:0)
 touch=t>.2&&t<.85
 }else{
 items.push([11,82,61,14,0])
 selected=j!==4||t>.55
 if(j===4){
 pointTool=true;tool=tray.children[t<.4?0:1]
 touch=t>.14&&t<.3||t>.54&&t<.74
 }else if(j===5){
 bench[1]-=Math.round(6*u);bench[2]+=Math.round(17*u)
 goal=[82-6*u,61+17*u];touch=t>.23&&t<.82||t>.88&&t<.98
 pointTool=t>.84;tool=rail.children[0]
 }else{
 bench[1]=59;bench[2]=78
 if(j>=7||t>.57)bench[5]=1
 if(j>=8||j===7&&t>.57)bench[4]=155
 if(j===8||j===9){const v=j===9?1:u;bench[1]+=Math.round(15*v);bench[2]+=Math.round(4*v)}
 goal=bench.slice(1,3)
 selected=t>.15
 pointTool=t>.39;touch=t>.14&&t<.29||t>.55&&t<.71
 if(j===8){selected=t>.31;pointTool=t>.83;touch=t>.09&&t<.82||t>.89}
 tool=rail.children[[1,2,0,3][j-6]]
 if(j===9&&t>.57){items.splice(1,1);selected=false}
 }
 }
 const sig=JSON.stringify([items,roads,selected])
 if(sig!==last){
 last=sig
 World.update(items,selected?1:-1,a[6],{...profession(a),design:{...newDesign(),paths:roads}},0,false)
 }
 const tr=tool.getBoundingClientRect(),fr=field.getBoundingClientRect(),pt=World.gardenPoint(...goal,j<2?.09:.28)
 const gesture=j===2||j===3
 for(const hand of [pointer,second]){
 hand.style.left=(gesture?fr.left+fr.width*(.34+.26*u):pointTool?tr.left+tr.width*.5:fr.left+pt[0])+'px'
 hand.style.top=(gesture?fr.top+fr.height*.58:pointTool?tr.top+tr.height*.5:fr.top+pt[1])+'px'
 hand.classList.toggle('press',touch)
 }
 if(j<4)tool.classList.toggle('active',t>.1)
 else{
 tray.children[0].classList.toggle('active',j>4||t>.14)
 tray.children[1].classList.toggle('active',selected)
 if(pointTool&&tool.parentNode===rail)tool.classList.toggle('active',touch||t>.65)
 }
 w.frame=requestAnimationFrame(tick)
 }
 w.frame=requestAnimationFrame(tick)
}
