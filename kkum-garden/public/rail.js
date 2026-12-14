// Movement is explicitly latched to one list entry until "이동 끝".
let moveOnly=false
function lockPiece(i){
 if(!pieces[i])return
 stopBrush();moveOnly=true;selectPiece(i)
}
function releasePiece(){
 moveOnly=false;draw()
}
function showList(){
 if($('.studio.wide'))wide($('.studio .foot button:nth-child(2)'))
 chooseCat(8)
}
function pieceTitle(i){
 const r=pieces[i]
 if(!r)return ''
 const copies=pieces.filter(q=>q[0]===r[0])
 return labels[r[0]]+(copies.length>1?' '+(copies.indexOf(r)+1):'')
}
const toolPaths={
 move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
 done:'M4 12l5 5L20 6',
 turn:'M20 4v6h-6M20 10a8.5 8.5 0 1 0 0 6',
 paint:'M20 14c4-10-10-16-16-7-5 8 2 15 8 14 4-1-4-7 4-7h4M7 11h.8M10 7h.8M15 7h.8M17 10h.8',
 bin:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 undo:'M10 5l-7 6 7 6M4 11h10q7 0 7 8',
 big:'M4 12h16M12 4v16',small:'M4 12h16',
 list:'M4 5h1M4 12h1M4 19h1M9 5h11M9 12h11M9 19h11',
 join:'M10 7V5h10v10h-2M4 9h10v10H4zM6 14h6M9 11v6',
 floor:'M3 19h6v-5h6V9h6M3 10l7-7M4 3h6v6',
 detail:'M12 2l2.7 7 7.3.4-5.6 4.8 2.1 7.2-6.5-4-6.5 4 2.1-7.2L2 9.4 9.3 9z',
 badge:'M4 7h16v13H4zM9 7V4h6v3M4 12h16M11 11v3h2v-3'
}
function railTool(icon,name,action,disabled=false){
 const art='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+toolPaths[icon]+'"/></svg>'
 return btn(art+'<span>'+name+'</span>',action,'editTool '+icon,disabled?'disabled':'')
}
function editRail(r){
 const action=$('#actions'),hint=$('#gestureHint')
 if(!r||brush>=0)moveOnly=false
 const home=r&&World.isHome(r[0]),t=railTool
 const common=t('undo','실행 취소','undo()',!undoStack.length)
 const key=brush>=0?"brush":moveOnly?"move"+focusIdx:focusIdx
 const scroll=action.dataset.key===String(key)?action.scrollTop:0
 action.dataset.key=key
 action.classList.toggle('painting',brush>=0)
 hint.textContent=brush>=0?'한 손가락으로 그리기 · 두 손가락으로 화면 이동':moveOnly?pieceTitle(focusIdx)+'만 이동 중 · 끝나면 왼쪽 ✓':cat===8&&focusIdx<0?pieces.length?'옮길 물건을 아래 목록에서 골라 봐.':'먼저 집이나 소품을 놓아 봐.':'한 손가락으로 회전 · 두 손가락으로 화면 이동'
 $('.field').classList.toggle('movingPiece',moveOnly)
 if(brush>=0)action.innerHTML=brushBar()
 else if(!r)action.innerHTML=t('list','내 목록','showList()')+common
 else action.innerHTML=(moveOnly?t('done','이동 끝','releasePiece()'):t('move','이동','lockPiece(focusIdx)'))+
 t('turn','회전',"change('rotate')")+t('paint',home?'집 색상':'색상',home?'paintBox()':"change('color')")+
 t('bin','삭제',"change('remove')")+common+t('big','크게','change(2)')+t('small','작게','change(-2)')+
 (a[8]?t('floor',upper?'1층으로':'2층으로','transfer()'):'')+
 (World.isPlant(r[0])?t('join','옆에 잇기','extendPlant()'):'')+
 (home?t('detail','맞춤 장식','ideas()')+t('badge','직업 장식','signBox()'):'')
 action.scrollTop=scroll
}
