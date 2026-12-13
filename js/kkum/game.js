const $=s=>document.querySelector(s),root=$('#root'),params=new URLSearchParams(location.search),room=params.get('r'),teacher=params.has('show'),demo=!room,saveKey='garden-'+(room||'demo'),key=localStorage.gardenID||=crypto.randomUUID()
let state=JSON.parse(localStorage.getItem(saveKey)||'{}'),a=state.a||[],step=state.step||0,nick=state.nick||'',mode='edit',town={name:'체험 마을',cap:40,list:[]},busy=false,vis,scale=1,timer,req=0
const qr=document.createElement('script');qr.src='js/kkum/qr.js';document.head.append(qr)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const Q=[
['흥미와 강점','무엇을 좋아하거나 잘하나요?','시간 가는 줄 모르고 하거나, 친구들이 잘한다고 말해 주는 걸 적어 봐요.','그림 그리기|운동하기|음악|책 읽기|게임|요리하기|동물 돌보기|실험하기',[16,17,18,19,20,21,23,29]],
['가치관','나에게 가장 소중한 건 뭘까요?','두 가지 중 하나를 골라야 할 때, 내 선택의 기준이 되는 게 가치관이에요.','우정|자유|성장|행복|도전|배려|안정|창의성',[13,26,4,10,31,12,0,16]],
['나의 상징','나를 닮은 장소나 물건은 무엇인가요?','자주 가는 장소나 갖고 싶은 물건 중 나를 떠올리게 하는 걸 적어 봐요.','우리 집|도서관|숲속|물가|운동장|카메라|망원경|컴퓨터',[0,19,6,9,17,25,24,20]],
['성격','평소 나는 어떤 사람인가요?','친구들과 어울릴 때나 혼자 시간을 보낼 때 자주 보이는 모습을 떠올려 봐요.','차분해요|활발해요|다정해요|꼼꼼해요|호기심 가득|긍정적|용감해요|상상력 가득',[6,7,5,4,13,14,31,1]],
['직업과 꿈','어떤 일을 해 보고 싶나요?','직업은 내가 가진 힘을 세상에 쓰는 방법이에요. 아직 고민 중이라면 ‘탐색 중’도 좋아요.']]
const items='이젤|축구 골대|기타|책과 펜|컴퓨터|요리 냄비|구급 가방|강아지|망원경|영화 카메라|비행기|소방차|꽃병|현미경|로봇|트로피'.split('|')
const jobs=[/그림|미술|디자|화가|웹툰|만화|일러|도예|공예|건축|패션|뷰티|미용|메이크업/,/운동|축구|야구|농구|체육|스포츠|선수|태권|수영|댄서/,/음악|가수|아이돌|작곡|피아|밴드|래퍼|기타|성악/,/교사|선생|교수|작가|소설|사서|기자|변호|법|판사|검사|공무원|통역|번역|교육|상담/,/개발|컴퓨터|코딩|프로그|게이머|게임|보안|데이터|소프트/,/요리|제빵|제과|셰프|쉐프|파티시|베이커|바리스타/,/의사|간호|약사|의료|치료|한의|치과|보건/,/수의|동물|사육|반려|강아지|애견/,/우주|천문|별|탐색/,/유튜|크리에|방송|배우|감독|영화|영상|사진|PD|피디|아나운서|스트리머/i,/항공|비행|승무|조종|파일럿|여행/,/소방|구조|응급/,/꽃|플로리|농|식물|정원|환경|조경/,/과학|연구|화학|생물|실험/,/로봇|기계|인공지능|엔지니어|공학|자동차|AI/i,/사업|경영|대표|사장|CEO|기업|회계|금융/i]
function match(v){let s=v.replaceAll(' ','');return /수의|동물|펫|반려/.test(s)?7:/도예|도자기|공예/.test(s)?12:/웹툰|만화|미술/.test(s)?0:/야구|농구|축구|운동선수/.test(s)?1:/프로게이머|게임/.test(s)?4:jobs.findIndex(r=>r.test(s))}
const icon=(n,w='40px',x,y,h=0,c='')=>'<i aria-hidden="true" class="sprite '+(n>=32?'more ':n>=16?'item ':'')+c+'" style="--pos:'+(n%4*100/3)+'% '+(Math.floor(n%16/4)*100/3)+'%;--w:'+w+';--x:'+x+'%;--y:'+y+'%;--h:'+h+'deg"></i>'
const btn=(label,act,cls='',extra='')=>'<button class="'+cls+'" onclick="'+act+'" '+extra+'>'+label+'</button>'
const opt=(i,label,sel)=>'<option value="'+i+'" '+(sel===i?'selected':'')+'>'+esc(label)+'</option>'
const filter='<svg style="position:absolute;width:0;height:0"><filter id="cut" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="1.32" intercept="-.29"/></feComponentTransfer></filter></svg>'
const qrIcon='<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M2 2h5v5H2zM13 2h5v5h-5zM2 13h5v5H2zM12 11v4h3v3m3-7v3m-7 3v2m6-1h2"/></svg>'
function head(){
return filter+'<header><div class="brand">'+icon(13,'47px')+'꿈뜰<small>'+esc(demo?'나의 꿈 정원':town.name)+'</small></div><div class="tools">'+(mode==='town'?btn('정원 '+town.list.length+' / '+town.cap,'findFriend()'):btn(icon(0,'28px')+(demo?'체험 마을':'우리 반 마을'),'village()'))+(demo||teacher?btn(qrIcon+(teacher?' 입장 QR':' 수업용 QR'),teacher?'invite()':'createBox()'):'')+'</div></header>'}
function note(msg){$('.toast')?.remove();let el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),3500)}
function closeBox(){$('.modal')?.remove()}
function box(html){closeBox();document.body.insertAdjacentHTML('beforeend','<div class="modal"><section role="dialog" aria-modal="true" class="paper">'+html+'</section></div>')}
function save(){localStorage.setItem(saveKey,JSON.stringify({a,step,nick,studio:mode==='studio'}))}
function theme(b){const [l,v,p,t,d,j]=b;return {home:j==null?0:[0,0,1,1,1,2,3,0,1,0,1,0,3,3,1,2][j],tree:[6,7,5,4,6,5,7,4][t]??5,hue:[10,0,-6,0,42,45,-23,145][t]||0,extra:[11,15,4,10,8,12,9,13][v]??14,place:[10,19,6,9,17,25,24,20][p]??9,like:Q[0][4][l]??13}}
const labels=['꽃집 오두막','별빛 천문대','빵집','유리 온실','느티나무','벚나무','전나무','단풍나무','분수','연못','꽃밭','벤치','목도리 토끼','버섯 친구','들꽃','나무다리',...items,'삼색 고양이','반려 간식','사료 그릇','강아지 집','청진기','낮잠 고양이','당근 토끼','이동장','팔레트','스케치북','헤드폰','드럼','딸기 케이크','빵 바구니','농구 골대','노트북']
const sets=[[16,40,41,25,28],[17,46,31,42],[18,42,43,25],[19,41,47,11],[20,47,42,30],[21,44,45,2],[22,36,29,19],[23,32,33,34,35,36,37,38,39,22],[24,1,26,29],[25,42,47,41],[26,24,1,47],[27,22,36,31],[28,3,10,14,4],[29,19,47,24],[30,47,20,29],[31,47,19,0]]
labels.push('목장 울타리','흰 울타리','생울타리','꽃 아치','그네','미끄럼틀','시소','모래 놀이터','풍차','가로등','디딤돌','텃밭','사과나무','사이프러스','해바라기','데이지','라벤더','튤립')
labels.push('숲속 성','삼각 산장','테라스 하우스','등대 집','버섯 집','한옥','풍차 집','별빛 천문대','나무 위 오두막')
labels.push('풀잎','클로버 풀밭','억새풀')
labels[1]='별빛 탑집';labels[10]='나무 화단'
const groups=['꿈 추천','나의 답','집','나무·꽃','동물·돌봄','정원','예술·운동','일과 생활','배치 목록','울타리','놀이터','잔디','꽃밭']
let pieces=Array.isArray(a[5])?a[5]:[],focusIdx=-1,cat=0,undoStack=[],drag=null
a[5]=pieces;a[6]??=0;a[7]??=-1
function choices(){
 let [l,v,p,t,d]=a
 let text=[l,v,p,t,...pickLabels(a)].join(' '),fav=[]
 for(let [re,ids] of [[/동물|반려|강아지|고양이|돌보|배려|다정/,[23,32,33,37,38]],[/숲|나무|자연|초록|차분|산책/,[4,6,10,9]],[/행복|긍정|꽃|사랑|밝/,[5,14,28,7]],[/우정|친구|가족|안정|집|편안/,[0,11,12]],[/자유|여행|비행|모험/,[26,15]],[/그리|그림|미술|창의|만들/,[16,40,41]],[/책|도서|공부|글/,[19,41,47]],[/노래|음악|춤|악기/,[42,43,18]],[/바다|물가|강가|수영/,[9,15,8]],[/공놀이|축구|체육|운동|농구|도전|활발/,[17,46,31]],[/게임|컴퓨터|코딩/,[20,47,30]],[/음식|요리|빵/,[21,44,45]],[/호기심|실험|우주|별/,[24,29,1]],[/카메라|영화|사진/,[25,42]]])if(re.test(text))fav.push(...ids)
 if(!fav.length)fav=[4,9,10,11,12,13,14,15]
 return [sets[match(d||'')]||[16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31],[...new Set(fav)],[0,72,3,74,73,2,66,67,68,69,70,71,1],[4,5,6,7,60,61,10,14,75,76,77,28],[23,32,33,34,35,36,37,38,39,12,22],[8,9,10,11,13,14,15,56,57,58,59],[16,40,41,18,42,43,25,17,46,31],[19,20,21,22,24,26,27,29,30,44,45,47],pieces.map(r=>r[0]),[48,49,50,51],[52,53,54,55,17,46],[0,1,2,3,4,5],[14,75,76,77,62,63,64,65,10,28]][cat]
}
function stash(){undoStack.push(JSON.stringify([pieces,a[6],a[7]]));if(undoStack.length>45)undoStack.shift()}
function undo(){if(!undoStack.length)return;[pieces,a[6],a[7]]=JSON.parse(undoStack.pop());a[5]=pieces;focusIdx=-1;draw()}
function addItem(n){
 const house=World.isHome(n),idx=house?pieces.findIndex(q=>World.isHome(q[0])):-1
 if(pieces.length>=42&&idx<0)return note('한 정원에 최대 42개까지 놓을 수 있어요.')
 const size=house?36:n<8||n===60||n===61?24:n>=48&&n<=59?17:[8,9,10,11,15,35].includes(n)?18:14
 let r=idx<0?[n,50,36,size,0]:pieces[idx].slice();r[0]=n
 let pos=World.beside(pieces,r,focusIdx)
 if(!house&&!pos){
 const spots=[[19,34],[80,34],[34,72],[65,72],[13,73],[88,73],[50,86],[30,15],[69,15],[82,59],[18,57]]
 if([48,49,50,51].includes(n))spots.unshift([24,91],[77,91],[49,90])
 for(let [x,y] of spots){pos=World.findSpace(pieces,r,idx,x,y,.34);if(pos)break}
 }
 pos??=World.findSpace(pieces,r,idx)
 if(!pos)return note('빈자리가 부족해요. 칸 맞춤을 끄거나 소품을 줄여 보세요.')
 stash();r[1]=pos[0];r[2]=pos[1]
 if(idx>=0){pieces[idx]=r;focusIdx=idx}
 else if(house){pieces.unshift(r);focusIdx=0}
 else focusIdx=pieces.push(r)-1
 draw()
}
function extendPlant(){
 let r=pieces[focusIdx]?.slice()
 if(!r||!World.isPlant(r[0]))return
 if(pieces.length>=42)return note('한 정원에 최대 42개까지 놓을 수 있어요.')
 let p=World.beside(pieces,r,focusIdx)
 if(!p)return note('옆에 빈자리가 없어요. 다른 꽃이나 풀을 골라 주세요.')
 stash();r[1]=p[0];r[2]=p[1];focusIdx=pieces.push(r)-1;draw()
}
function change(action){
 let old=pieces[focusIdx];if(!old)return
 let r=old.slice()
 if(action==='remove'){stash();pieces.splice(focusIdx,1);focusIdx=-1;draw();return}
 if(action==='rotate')r[5]=((r[5]||0)+1)%8
 else if(action==='color')r[4]=(r[4]+30)%360
 else r[3]=Math.min(40,Math.max(7,r[3]+action))
 let pos=action==="color"?[r[1],r[2]]:World.findSpace(pieces,r,focusIdx,r[1],r[2],.86)
 if(!pos)return note('다른 소품과 겹쳐요. 여유 있는 곳으로 옮겨 주세요.')
 stash();r[1]=pos[0];r[2]=pos[1];pieces[focusIdx]=r;draw()
}
function bound(r,x,y){
 const pt=World.findSpace(pieces,r,pieces.indexOf(r),x,y)
 if(pt){r[1]=pt[0];r[2]=pt[1]}
}
function profession(data){
 return {title:data[4]||'',kind:Number.isInteger(data[7])&&data[7]>=0?data[7]:match(data[4]||'')}
}
function signBox(){
 let selected=profession(a).kind
 box('<h2>우리 집 직업 장식</h2><p>간판에는 직접 쓴 꿈이 표시돼요. 지붕 위 상징은 바꿀 수 있어요.</p><div class="swatches">'+items.map((v,i)=>btn(World.thumb(i+16)+['팔레트','운동공','기타','책','컴퓨터','요리사 모자','의료 십자','강아지와 고양이','망원경','카메라','비행기','소방차','꽃병','현미경','로봇','트로피'][i],'setSign('+i+')','pick '+(selected===i?'picked':''))).join('')+'</div><div class="row">'+btn('추천으로','setSign(-1)')+btn('닫기','closeBox()')+'</div>')
}
function setSign(i){stash();a[7]=i;closeBox();draw()}
function selectPiece(i){focusIdx=i;draw()}
function draw(){
 save()
 let palette=$('#palette'),scroll=palette.scrollLeft
 World.update(pieces,focusIdx,a[6],profession(a))
 let r=pieces[focusIdx]
 $('#actions').innerHTML=(r?'<b>'+labels[r[0]]+'</b>'+(World.isPlant(r[0])?btn('옆에 잇기','extendPlant()','green'):'')+(World.isHome(r[0])?btn('직업 장식','signBox()')+btn('집 색칠하기','paintBox()','green'):'')+[['작게','-2'],['크게','2'],['회전',"'rotate'"],...(World.isHome(r[0])?[]:[['색상',"'color'"]]),['삭제',"'remove'"]].map(([label,arg])=>btn(label,'change('+arg+')')).join(''):'<span>집을 고르면 직업 간판과 지붕 장식이 생겨요.</span>')+btn('실행 취소','undo()','',undoStack.length?'':'disabled')
 palette.innerHTML=cat===11?World.grass.map((c,i)=>btn('<i class="swatch" style="background:'+c+'"></i>'+['봄 잔디','민트 잔디','황금 억새','클로버','푸른 풀숲','꽃잔디'][i],'setGrass('+i+')','pick '+(a[6]===i?'picked':''))).join(''):choices().map((n,i)=>btn(World.thumb(n)+labels[n],cat===8?'selectPiece('+i+')':'addItem('+n+')','pick '+(cat===8&&i===focusIdx?'picked':''))).join('')||'<p>아직 놓은 소품이 없어요.</p>'
 palette.scrollLeft=scroll
 $('#total').textContent=pieces.length+' / 42'
}
function setGrass(i){stash();a[6]=i;draw()}
let dye,part
function paintBox(k=7){
 let r=pieces[focusIdx]
 dye=World.colors(r);part=k-6
 let names=r[0]===3?['창틀','지붕 틀','목재']:['벽','지붕','포인트']
 box('<div class="dye"><h2>'+labels[r[0]]+' 색칠하기</h2><canvas id="model" width="360" height="240"></canvas><div class="parts">'+names.map((name,i)=>btn('<i></i>'+name,'selectPart('+i+')')).join('')+'</div><div class="tones">'+World.paints.concat(['#f6d6c8','#f4cf76','#719558','#465c48','#365257','#594753','#915365','#dba3ce']).map((c,i)=>btn('',"tint(this.dataset.color)",'tone','style="background:'+c+'" data-color="'+c+'" aria-label="'+['살구','벽돌','별빛','비취','라일락','꿀빛','크림','밤색','장미','하늘','연두','모래','복숭아','레몬','쑥','솔잎','청록','자두','산딸기','라벤더'][i]+'"')).join('')+'</div><div class="mix"><label><input id="customDye" type="color" oninput="tint(this.value)"> 직접 선택</label>'+btn('기본색','resetDye()')+'</div><div class="apply">'+btn('취소','closeBox()')+btn('색 적용','applyDye()','green')+'</div></div>')
 selectPart(part)
}
function selectPart(i){
 part=i
 document.querySelectorAll('.parts button').forEach((el,j)=>{el.classList.toggle('green',i===j);el.firstChild.style.background=dye[j]})
 document.querySelectorAll('.tone').forEach(el=>el.classList.toggle('chosen',el.dataset.color===dye[i]))
 $('#customDye').value=dye[i]
 World.preview($('#model'),pieces[focusIdx][0],...dye)
}
function tint(color){dye[part]=color;selectPart(part)}
function resetDye(){dye=World.colors([pieces[focusIdx][0]]);selectPart(part)}
function applyDye(){stash();let r=pieces[focusIdx];r[5]??=0;r.splice(6,3,...dye);draw();closeBox()}
function chooseCat(i){cat=i;document.querySelectorAll('#cats button').forEach(e=>e.classList.toggle('green',i===+e.dataset.cat));$('#palette').scrollLeft=0;draw()}
function wide(button){
 let large=$('.studio').classList.toggle('wide')
 button.textContent=large?'소품 열기':'넓게 보기'
 World.resize()
}
function toggleGrid(el){
 let on=World.toggleGrid()
 el.textContent=on?'칸 맞춤 켜짐':'칸 맞춤 꺼짐'
 el.classList.toggle('green',on);el.setAttribute('aria-pressed',String(on));draw()
}
function studio(){
 mode='studio';pieces=a[5]=World.arrange(pieces)
 root.innerHTML=head()+'<div class="studio"><div class="field space"><button class="gridmode green" aria-pressed="true" onclick="toggleGrid(this)">칸 맞춤 켜짐</button></div><section class="paper"><div class="step">'+esc(a[4])+'의 정원 <small id="total"></small></div><div id="actions"></div><div id="cats">'+[0,1,2,11,3,12,9,10,5,4,6,7,8].map(i=>btn(groups[i],'chooseCat('+i+')',i===cat?'green':'','data-cat='+i)).join('')+'</div><div id="palette"></div><div class="foot">'+btn('답변 수정','edit()')+''+btn('넓게 보기','wide(this)')+''+btn('완성하기','confirmGarden()','green')+'</div></section></div>'
 World.setup($('.field'),'studio',pieces,{job:profession(a),move:(i,x,y,first)=>{if(first)stash();bound(pieces[i],x,y)},select:selectPiece})
 draw()
}
const examplesText=['동물과 놀 때가 가장 좋아요. 친구들 얘기도 잘 들어줘요.','힘들 때 서로 도와주는 우정이 소중해요.','집 앞 작은 공원에 있는 나무 벤치요.','처음엔 조용하지만 친해지면 장난이 많아요.','수의사']
function answer(b,i){return typeof b[i]==='number'?Q[i][3].split('|')[b[i]]:b[i]||''}
for(let i=0;i<4;i++)if(typeof a[i]==='number')a[i]=answer(a,i)
const JOBS=[['화가',0],['운동선수',1],['음악가',2],['선생님',3],['프로그래머',4],['요리사',5],['의사',6],['수의사',7],['천문학자',8],['유튜버',9],['비행기 조종사',10],['소방관',11],['플로리스트',12],['과학자',13],['로봇 공학자',14],['사장님',15]]
const WHY=['왜 ‘{}’을(를) 골랐나요? 언제 그런지 한 줄로 적어 봐요.','‘{}’이(가) 소중하다고 느낀 일이 있었나요?','‘{}’이(가) 왜 나를 닮았나요?','‘{}’ 모습이 드러난 순간을 하나 적어 봐요.']
function picks(b=a){if(!Array.isArray(b[8]))b[8]=[[],[],[],[],[]];return b[8]}
function pickLabels(b){return Array.isArray(b[8])?b[8].slice(0,4).flatMap((ks,i)=>(ks||[]).map(k=>Q[i][3].split('|')[k])):[]}
function whyHint(){
 let ks=picks()[step],opts=Q[step][3].split('|')
 return ks.length?WHY[step].replace('{}',ks.map(k=>opts[k]).join('·'))+' 예) '+examplesText[step]:'먼저 위에서 나와 닮은 것을 1~2개 골라 줘. 그다음 왜 골랐는지 적어요.'
}
function edit(){
 let keepView=mode==='edit'&&$('.vista canvas');mode='edit';let q=Q[step],last=step===4,ks=picks()[step]
 let chips=last?'<div class="choices jobs" role="group" aria-label="꿈 직업 고르기">'+JOBS.map(([n,k],i)=>btn(icon(16+k)+esc(n),'pickJob('+i+')','pick'+(a[4]===n?' picked':''),'aria-pressed="'+(a[4]===n)+'"')).join('')+'</div>'
  :'<div class="choices" role="group" aria-label="'+q[0]+' 고르기">'+q[3].split('|').map((n,k)=>btn(icon(q[4][k])+esc(n),'pickChip('+k+')','pick'+(ks.includes(k)?' picked':''),'aria-pressed="'+ks.includes(k)+'"')).join('')+'</div>'
 let markup=head()+'<div class="writing"><div class="space vista"></div><section class="paper story"><div class="step">'+(step+1)+' / 5　'+q[0]+'　'+'●'.repeat(step+1)+'○'.repeat(4-step)+'</div><h1>'+q[1]+'</h1><p>'+q[2]+(last?'':' <b class="howto">고르고, 왜 그런지 한 줄 적어요.</b>')+'</p>'+chips+'<div class="answers">'+(last?'<input id="entry" aria-label="꿈" maxlength="20" placeholder="목록에 없으면 직접 적어요. 예) 동물 사진작가" value="'+esc(a[4])+'"><input aria-label="별명" maxlength="8" placeholder="별명 (실명 제외)" value="'+esc(nick)+'" oninput="nick=this.value.trim();save()"></div><div class="answers"><textarea id="why" maxlength="120" aria-label="이 꿈을 고른 까닭" placeholder="왜 이 일을 하고 싶나요? 내가 좋아하는 것·잘하는 것과 이어서 적어 봐요. 예) 동물을 좋아하고 다정해서 아픈 강아지를 치료해 주고 싶어요.">'+esc(a[9])+'</textarea>':'<textarea id="entry" maxlength="120" aria-label="'+q[0]+' 까닭" placeholder="'+esc(whyHint())+'">'+esc(a[step])+'</textarea>')+'</div><div class="foot">'+(step?btn('이전','step--;edit()'):'<span class="muted">나의 이야기</span>')+'<span class="muted">친구들이 읽을 수 있어요. 개인정보는 빼 주세요.</span>'+btn(last?'꾸미러 가기':'다음','next()','green')+'</div></section></div>'
 if(keepView){let t=document.createElement('template');t.innerHTML=markup;$('.story').replaceWith(t.content.querySelector('.story'))}else root.innerHTML=markup
 $('#entry').oninput=e=>{if(step===4){a[7]=-1;document.querySelectorAll('.jobs .pick').forEach(el=>{let on=el.textContent===e.target.value.trim();el.classList.toggle('picked',on);el.setAttribute('aria-pressed',on)})}a[step]=e.target.value;save()}
 if(last)$('#why').oninput=e=>{a[9]=e.target.value;save()}
 save();if(!keepView)World.setup($('.vista'),'intro',sampleTown(),{keep:true})
}
function pickChip(k){
 let ks=picks()[step],i=ks.indexOf(k)
 if(i>=0)ks.splice(i,1);else{if(ks.length>=2)return note('2개까지 고를 수 있어. 하나를 먼저 빼 줘.');ks.push(k)}
 document.querySelectorAll('.choices .pick').forEach((el,j)=>{let on=ks.includes(j);el.classList.toggle('picked',on);el.setAttribute('aria-pressed',on)})
 $('#entry').placeholder=whyHint();save()
 if(ks.length&&!$('#entry').value.trim())$('#entry').focus({preventScroll:true})
}
function pickJob(i){
 let [n,k]=JOBS[i];a[4]=n;a[7]=k;$('#entry').value=n
 document.querySelectorAll('.jobs .pick').forEach((el,j)=>{el.classList.toggle('picked',i===j);el.setAttribute('aria-pressed',i===j)})
 save();if(!$('#why').value.trim())$('#why').focus({preventScroll:true})
}
// 대충 쓴 답 걸러 내기: 비어 있으면 '', 다시 써야 하면 안내 문장
const BAD=['몰라','모름','모르겠','그냥','아무거나','없음','없어','대충','귀찮','몰루','패스','pass','asdf','qwer','ㅇㅇ']
function checkLine(t,others=[]){
 t=String(t||'').trim();let c=t.replace(/\s+/g,''),han=(t.match(/[가-힣]/g)||[]).length,jamo=(t.match(/[ㄱ-ㅎㅏ-ㅣ]/g)||[]).length
 if(!t)return '내 이야기를 한 줄 적어 줘.'
 if(/(.)\1{3,}/.test(c))return '같은 글자만 계속 쓰지 말고, 내 생각을 문장으로 적어 줘.'
 if(jamo>=3&&jamo>han/2)return 'ㅋㅋ, ㅎㅎ 말고 낱말로 적어 줘.'
 if(c.length>=6&&new Set(c).size/c.length<.35)return '같은 말이 반복돼. 진짜 이유를 적어 줘.'
 let bad=BAD.find(w=>c.toLowerCase().includes(w));if(bad&&han<14)return '‘'+bad+'’ 대신, 왜 그렇게 생각했는지 적어 줘.'
 if(examplesText.some(x=>x.replace(/\s/g,'')===c))return '예시를 그대로 쓰지 말고 내 이야기로 바꿔 줘.'
 if(others.some(o=>String(o||'').replace(/\s/g,'')===c))return '다른 질문에 쓴 답과 똑같아. 이 질문에 맞게 새로 적어 줘.'
 if(han<8)return '조금만 더 자세히! 지금 '+han+'글자예요. 8글자 넘게 적어 줘.'
 return ''
}
function sampleTown(){return Array.from({length:12},(_,i)=>i===0||i===6||i===7?null:{a:[0,0,0,0,'',[[[0,0,1,2,3][i%5],48,40,32,0],[4+i%4,21,65,18,0],[10,76,70,14,0]]]})}
function next(){
 let v=(a[step]||'').trim(),pii=/@|(?:[0-9][ .-]*){7}|https?:|[<>]/i
 if(step<4){
  if(!picks()[step].length)return note('위에서 나와 닮은 것을 1~2개 골라 줘.')
  let m=checkLine(v,[0,1,2,3,9].filter(i=>i!==step).map(i=>a[i]))
  if(m){$('#entry').focus();return note(m)}
 }else if(!v)return note('꿈 직업을 고르거나 직접 적어 줘.')
 if(pii.test(v))return note('개인정보와 링크는 빼고 적어 줘.')
 if(step===4&&a[4]!==v)a[7]=-1
 a[step]=v
 if(step<4){step++;return edit()}
 let w=(a[9]||'').trim(),m=checkLine(w,a.slice(0,4))
 if(m){$('#why').focus();return note(m==='내 이야기를 한 줄 적어 줘.'?'왜 이 꿈을 골랐는지 한 줄 적어 줘.':m)}
 if(pii.test(w))return note('개인정보와 링크는 빼고 적어 줘.')
 a[9]=w
 if(!nick||!(/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ·&+.-]+$/.test(nick))||/[0-9]{5}/.test(nick))return note('개인정보 없이 별명을 적어 줘.')
 cat=pieces.some(r=>World.isHome(r[0]))?0:2;save();studio()
}
function confirmGarden(){
 if(!pieces.some(r=>World.isHome(r[0]))){if($('.studio.wide'))wide($('.studio .foot button:nth-child(2)'));chooseCat(2);return note('우리 반 마을에 들어갈 집을 골라 줘.')}
 box(icon(12,'74px')+'<h2>'+esc(nick)+'의 정원</h2><p>'+summary(a)+'</p><p>'+(demo?'체험 정원은 이 기기에만 저장돼요.':'반 링크가 있는 사람에게 별명과 답이 보여요. 이름, 전화번호 등 개인정보는 빼 주세요.')+'</p><label><input type="checkbox" onchange="document.querySelector(&quot;#finish&quot;).disabled=!this.checked"> 완성한 정원은 다시 고치지 않기로 약속해요.</label><div class="row">'+btn('다시 보기','closeBox()')+btn('완성하고 나가기','finish()','green','disabled id="finish"')+'</div>')
}
function summary(b){return '<div class="readback">'+Q.map((q,i)=>{let ks=Array.isArray(b[8])&&i<4?b[8][i]||[]:[],chip=ks.map(k=>q[3].split('|')[k]).join(' · ');return '<div><b>'+q[0]+'</b>'+(chip?'<em>'+esc(chip)+'</em>':'')+'<span>'+esc(answer(b,i))+(i===4&&b[9]?'\n'+esc(b[9]):'')+'</span></div>'}).join('')+'</div>'}
async function api(op,data={}){return KkumApi(op,{key,room,...data})}
function home(){return location.href.split('#')[0].split('?')[0]}
function sample(id,name,a,mine=false){return {id,name,a,mine,h:0,heart:0,face:0,f:[0,0,0,0,0,0]}}
function examples(){town.list=['초코','보리','달콩','새싹','솜이','초롱','나루','토리','윤슬','라온'].map((v,i)=>sample('s'+i,v,[i%8,i*3%8,(i+2)%8,i%8,['화가','축구 선수','천문학자','수의사','요리사','과학자','개발자','플로리스트','소방관','작가'][i],[0,1,8,7,5,13,4,12,11,3][i]]));if(localStorage.demoGarden)town.list=JSON.parse(localStorage.demoGarden)}
const mine=()=>town.list.find(g=>g.mine)
async function finish(){
 if(busy)return;busy=true;req++
 try{if(demo){if(!mine())town.list.push(sample('me',nick,[...a],true));localStorage.demoGarden=JSON.stringify(town.list)}else town=await api('finish',{name:nick,a});closeBox();village();note('정원이 완성됐어! 친구 집에 놀러 가 봐.')}catch(e){note(e.message)}finally{busy=false}
}
function village(keep=false){
 mode='town';vis=null
 root.innerHTML=head()+'<div class="space town"></div><div class="worldbar">'+btn('친구 찾기','findFriend()')+(!teacher?btn(mine()?'내 정원':'정원 만들기',mine()?'visit(mine().id)':step===4&&nick&&a[4]?'next()':'edit()','green'):'')+'</div><div class="tip">빈 땅을 끌어 360° 회전 · 집을 눌러 방문</div>'
 World.setup($('.town'),'town',town.list,{keep,enter:visit})
}
function findFriend(){box('<h2>'+esc(town.name)+'</h2><p>'+town.list.length+'명이 정원을 완성했어요.</p><div class="row">'+town.list.map(g=>btn(esc(g.name),'closeBox();visit(\''+g.id+'\')')).join('')+'</div><div class="row">'+btn('닫기','closeBox()','green')+'</div>')}
function visit(id){
 let g=town.list.find(x=>x.id===id);vis=id;mode='visit'
 root.innerHTML=head()+'<div class="writing visit"><div class="space vista"></div><section class="paper"><div class="step">'+esc(g.name)+'의 정원</div><h1>'+esc(g.a[4])+'</h1>'+btn('정원 이야기','readStory()')+'<div class="row faces">'+['♥','😊','😍','😮','😎','🥰'].map((v,i)=>btn(v+' '+(i?g.f[i]:g.h),'react('+i+')',(i?g.face===i:g.heart)?'picked':'',g.mine||(!demo&&!mine())?'disabled':'')).join('')+'</div><div class="row">'+btn('마을로','village()','green')+(demo&&g.mine?btn('새 체험 시작','restart()'):!mine()&&!teacher?btn('내 정원 만들기','edit()'):'')+'</div></section></div>'
 let layout=Array.isArray(g.a[5])?g.a[5]:[[theme(g.a).home,50,37,32,0],[theme(g.a).tree,22,39,20,0],[16+g.a[5],62,74,16,0],[theme(g.a).extra,81,52,15,0],[theme(g.a).like,31,73,12,0]]
 World.setup($('.vista'),'visit',World.arrange(layout),{keep:true,grass:g.a[6],job:profession(g.a)})
}
function readStory(){let g=town.list.find(x=>x.id===vis);box('<h2>'+esc(g.name)+'의 이야기</h2>'+summary(g.a)+btn('닫기','closeBox()','green'))}
function restart(){if(confirm('이 기기의 체험을 초기화할까요?')){localStorage.removeItem('demoGarden');localStorage.removeItem(saveKey);location.reload()}}
async function react(i){
 if(busy)return;busy=true;req++;let g=town.list.find(x=>x.id===vis),heart=i?g.heart:1-g.heart,face=i?(i===g.face?0:i):g.face
 try{if(demo){g.h=heart;g.heart=heart;g.f.fill(0);g.face=face;if(face)g.f[face]=1;localStorage.demoGarden=JSON.stringify(town.list)}else town=await api('react',{target:g.id,heart,face});if(mode==='visit')visit(vis)}catch(e){note(e.message)}finally{busy=false}
}
function createBox(){
 let rooms=JSON.parse(localStorage.classes||'[]')
 box('<h2>우리 반 마을 만들기</h2><p>반마다 새 QR을 만들어 주세요.<br>체험용 정원은 포함되지 않아요.</p>'+(KkumApi.mode==='local'?'<p style="color:#9a4f2d">지금은 온라인 연결 전이라, 이 기기에서만 열리는 마을이 만들어져요. 반 전체가 쓰려면 README의 ‘온라인 연결’을 따라 주세요.</p>':'')+'<label>반 이름<input id="className" maxlength="16" value="1학년 1반"></label><label>최대 인원 (10~40명)<input id="cap" type="number" min="10" max="40" value="30"></label><div class="row">'+btn('취소','closeBox()')+btn('QR 만들기','createRoom()','green')+'</div>'+(rooms.length?'<p>이 기기에서 만든 마을</p>'+rooms.map(r=>'<a style="display:block;color:#35623d" href="?r='+r.id+'&show=1">'+esc(r.name)+'</a>').join(''):''))
}
async function createRoom(){if(busy)return;busy=true;try{let name=$('#className').value.trim(),cap=Number($('#cap').value),r=await api('create',{name,cap});localStorage.classes=JSON.stringify([{name,id:r.id},...JSON.parse(localStorage.classes||'[]')]);location.href='?r='+r.id+'&show=1'}catch(e){note(e.message)}finally{busy=false}}
function invite(){
 let link=home()+'?r='+room
 box('<h2>'+esc(town.name)+' 입장</h2><canvas></canvas><p>학생 기기로 QR을 찍어 주세요.<br>링크는 우리 반에서만 공유해 주세요.</p><div class="row">'+btn('링크 복사','copyLink()')+btn('마을 보기','closeBox()','green')+'</div><p><a href="'+home()+'" style="color:#376444">다른 반 만들기</a></p>')
 if(!window.QR){qr.onload=()=>{if($('.modal canvas'))invite()};return}
 let q=new QR(0,1);q.addData(link);q.make();let n=q.getModuleCount(),c=$('.modal canvas'),ctx=c.getContext('2d');c.width=c.height=(n+8)*8;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))ctx.fillRect((j+4)*8,(i+4)*8,8,8)
}
async function copyLink(){let s=home()+'?r='+room;try{await navigator.clipboard.writeText(s);note('학생용 주소를 복사했어요.')}catch{prompt('학생용 링크',s)}}
async function start(){
 try{if(demo)examples();else town=await api('list')
 if(teacher||mine()){village();if(teacher)invite()}else if(state.studio&&nick&&a[4]&&a.slice(0,4).every(Boolean))studio();else edit()
 if(!demo)setInterval(async()=>{if(document.hidden||busy||['edit','studio'].includes(mode))return;let id=++req;try{let r=await api('list');if(req!==id)return;let changed=town.list.length!==r.list.length,prev=JSON.stringify(town.list.find(g=>g.id===vis));town=r;if(mode==='town'&&changed)village(true);if(mode==='visit'&&prev!==JSON.stringify(town.list.find(g=>g.id===vis)))visit(vis)}catch{note('연결을 다시 확인하고 있어요.')}},6000)
 }catch(e){box('<p>'+esc(e.message)+'</p>'+btn('다시 시도','location.reload()'))}
}
start()
