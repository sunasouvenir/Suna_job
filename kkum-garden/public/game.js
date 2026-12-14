function readGardenData(k,init){
 try{
 const value=JSON.parse(localStorage.getItem(k)||'null')
 if(Array.isArray(init))return Array.isArray(value)?value:init
 if(value&&typeof value==='object'&&Array.isArray(value.a)&&Number.isInteger(value.step)&&value.step>=0&&value.step<5)return value
 }catch{}
 return init
}
const $=s=>document.querySelector(s),root=$('#root'),params=new URLSearchParams(location.search),room=params.get('r'),requestedTeacher=params.has('show'),demo=!room,gardenTrial=demo&&params.has('garden'),saveKey='garden-'+(room||(gardenTrial?'practice-garden':'demo')),key=localStorage.gardenID||=crypto.randomUUID()
let teacher=requestedTeacher
let state=readGardenData(saveKey,{}),a=state.a||[],step=state.step||0,nick=state.nick||'',mode='edit',town={name:'체험 마을',cap:40,list:[]},busy=false,vis,scale=1,timer,req=0
const qr=document.createElement('script');qr.src='/qr.js';document.head.append(qr)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const Q=[
['흥미와 강점','무엇을 좋아하거나 잘하나요?','시간 가는 줄 모르고 하거나, 친구들이 잘한다고 말해 주는 걸 적어 봐요.','그림 그리기|운동하기|음악|책 읽기|게임|요리하기|동물 돌보기|실험하기',[16,17,18,19,20,21,23,29]],
['가치관','나에게 가장 소중한 건 뭘까요?','두 가지 중 하나를 골라야 할 때, 내 선택의 기준이 되는 게 가치관이에요.','우정|자유|성장|행복|도전|배려|안정|창의성',[13,26,4,10,31,12,0,16]],
['나의 상징','나를 닮은 장소나 물건은 무엇인가요?','자주 가는 장소나 갖고 싶은 물건 중 나를 떠올리게 하는 걸 적어 봐요.','우리 집|도서관|숲속|물가|운동장|카메라|망원경|컴퓨터',[0,19,6,9,17,25,24,20]],
['성격','평소 나는 어떤 사람인가요?','친구들과 어울릴 때나 혼자 시간을 보낼 때 자주 보이는 모습을 떠올려 봐요.','차분해요|활발해요|다정해요|꼼꼼해요|호기심 가득|긍정적|용감해요|상상력 가득',[6,7,5,4,13,14,31,1]],
['직업과 꿈','어떤 일을 해 보고 싶나요?','꿈이나 해 보고 싶은 일을 네 말로 적어 봐. 아직 모르겠다면 궁금한 일부터 써도 좋아.']]
const items='이젤|축구 골대|기타|책과 펜|컴퓨터|요리 냄비|구급 가방|강아지|망원경|영화 카메라|비행기|소방차|꽃병|현미경|로봇|트로피'.split('|')
const icon=(n,w='40px',x,y,h=0,c='')=>'<i aria-hidden="true" class="sprite '+(n>=32?'more ':n>=16?'item ':'')+c+'" style="--pos:'+(n%4*100/3)+'% '+(Math.floor(n%16/4)*100/3)+'%;--w:'+w+';--x:'+x+'%;--y:'+y+'%;--h:'+h+'deg"></i>'
const btn=(label,act,cls='',extra='')=>'<button class="'+cls+'" onclick="'+act+'" '+extra+'>'+label+'</button>'
const opt=(i,label,sel)=>'<option value="'+i+'" '+(sel===i?'selected':'')+'>'+esc(label)+'</option>'
const filter='<svg style="position:absolute;width:0;height:0"><filter id="cut" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="1.32" intercept="-.29"/></feComponentTransfer></filter></svg>'
const qrIcon='<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M2 2h5v5H2zM13 2h5v5h-5zM2 13h5v5H2zM12 11v4h3v3m3-7v3m-7 3v2m6-1h2"/></svg>'
function head(){
return filter+'<header><div class="brand">'+icon(13,'47px')+'꿈뜰<small>'+esc(demo?'나의 꿈 정원':town.name)+'</small></div><div class="tools">'+(!demo&&(mode==='studio'||mode==='town'&&(mine()||teacher))?btn(teacher||together()?'투표 결과':'광장 투표','openBallot()'):'')+(inClass()&&town.phase<5?'<strong class="jointTag">함께 쓰는 중</strong>':mode==='town'?btn('정원 '+town.list.length+' / '+town.cap,'findFriend()'):btn(icon(0,'28px')+(demo?'체험 마을':'우리 반 마을'),'village()'))+(teacher&&town.canReview?btn('수업 진행','lessonDesk()','green')+btn('현황판','board()','green')+btn('그림 '+town.waiting,'reviews()','green','id="reviewCount"'):'')+(demo||teacher?btn(qrIcon+(teacher?' 입장 QR':' 수업용 QR'),teacher?'invite()':'createBox()'):'')+'</div></header>'}
function note(msg){$('.toast')?.remove();let el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),3500)}
function closeBox(){const restore=!!($('#mapScene')||$('#reel'));$('.modal')?.remove();if(restore){projecting=false;village()}}
function box(html){closeBox();document.body.insertAdjacentHTML('beforeend','<div class="modal"><section role="dialog" aria-modal="true" class="paper">'+html+'</section></div>')}
function save(){localStorage.setItem(saveKey,JSON.stringify({a,step,nick,studio:mode==='studio'}))}
function theme(b){const [l,v,p,t,d,j]=b;return {home:j==null?0:[0,0,1,1,1,2,3,0,1,0,1,0,3,3,1,2][j],tree:[6,7,5,4,6,5,7,4][t]??5,hue:[10,0,-6,0,42,45,-23,145][t]||0,extra:[11,15,4,10,8,12,9,13][v]??14,place:[10,19,6,9,17,25,24,20][p]??9,like:Q[0][4][l]??13}}
const labels=['꽃집 오두막','별빛 천문대','빵집','유리 온실','느티나무','벚나무','전나무','단풍나무','분수','연못','꽃밭','벤치','목도리 토끼','버섯 친구','들꽃','나무다리',...items,'삼색 고양이','반려 간식','사료 그릇','강아지 집','청진기','낮잠 고양이','당근 토끼','이동장','팔레트','스케치북','헤드폰','드럼','딸기 케이크','빵 바구니','농구 골대','노트북']
labels.push('목장 울타리','흰 울타리','생울타리','꽃 아치','그네','미끄럼틀','시소','모래 놀이터','풍차','가로등','디딤돌','텃밭','사과나무','사이프러스','해바라기','데이지','라벤더','튤립')
labels.push('숲속 성','삼각 산장','테라스 하우스','등대 집','버섯 집','한옥','풍차 집','별빛 천문대','나무 위 오두막')
labels.push('풀잎','클로버 풀밭','억새풀')
labels.push('꽃바구니','반딧불 등','우체통','삼각 깃발','새집')
labels.push('정자','붓꽂이','물감 통','경찰 문장','순찰차','AI 칩','신경망','발바닥 표지','폭포','커피 잔','도자기','새싹 화분')
labels.push(...prizes);labels[1]='별빛 탑집';labels[10]='나무 화단'
labels.push('응원 튤립','행운의 클로버','반짝이는 별','새벽 나비','달빛 요람','수정 정원','햇살 하프','소원 등대')
const groups=['내 관심사','나의 답','집','나무·꽃','동물·돌봄','정원','예술·운동','일과 생활','내 목록','울타리','놀이터','잔디','꽃밭','작은 장식','길·풀·지우개','직업 소품']
let pieces=Array.isArray(a[5])?a[5]:[],focusIdx=-1,cat=0,undoStack=[],drag=null
a[5]=pieces;a[6]??=0;a[7]??=-1
function choices(){
 const m=gardenInterests(a)
 if(cat===0)return m.props
 if(cat===8)return pieces.map(r=>r[0])
 const plain={2:[0,72,3,74,73,2,66,67,68,69,70,71,1],3:[4,5,6,7,60,61,10,14,75,76,77,28],5:[83,91,8,9,10,11,13,14,15,56,57,58,59],9:[48,49,50,51],10:[52,53,54,55],12:[14,75,76,77,62,63,64,65,10,28],13:[78,79,80,81,82,94]}
 return (plain[cat]||[]).filter(m.allows)
}
let upper=false
a[8]??=0;a[9]??=newDesign();a[10]??=Array(5).fill('')
function floorPanel(){
 const busyTop=(pieces.some(r=>r[2]<0)||a[9].paths.some(q=>q[2][0][1]<0))
 box('<h2>계단 정원</h2><p>1층 뒤에 15 × 7칸의 작은 정원을 더해요.<br>높이를 바꿔도 위층에 둔 물건은 그대로예요.</p><div class="deckChoices">'+[0,1,2].map((k)=>btn('<svg viewBox="0 0 110 78" width="94" aria-hidden="true"><path fill="#acbd80" d="M3 51l56-20 48 17-55 24z"/><g transform="translate(0 '+(-k*12)+')"><path fill="#bc8963" d="M14 46l42 14 33-13v'+k*12+'l-33 13-42-14z"/><path fill="#689669" d="M14 46l35-13 40 14-33 13z"/><circle cx="40" cy="41" r="8" fill="#44846b"/><circle cx="53" cy="46" r="6" fill="#edada1"/>'+Array.from({length:k*3},(_,i)=>'<path transform="translate('+(-i*2)+' '+i*5+')" fill="#f5d79b" stroke="#ad7855" d="M76 53l13-5 8 3-14 5z"/>').join('')+'</g></svg>'+['평지','낮은 단','높은 복층'][k],'setLevel('+k+')',k===a[8]?'green':'',!k&&busyTop?'disabled':'')).join('')+'</div>'+(busyTop?'<p>평지로 바꾸려면 2층의 물건을 먼저 옮기고 2층의 선도 지워 줘.</p>':'')+'<div class="row">'+btn('소품 한 번에 줄이기','compactGarden()')+btn('닫기','closeBox()')+'</div>')
}
function compactGarden(){
 stash()
 for(let r of pieces)if(!World.isHome(r[0])&&!World.isPlant(r[0]))r[3]=Math.max(5,Math.round(r[3]*.8))
 closeBox();draw();note('집과 식물은 그대로 두고 소품 크기를 줄였어. 실행 취소로 되돌릴 수 있어.')
}
function setLevel(k){stopBrush();
 if(!k&&(pieces.some(r=>r[2]<0)||a[9].paths.some(q=>q[2][0][1]<0)))return
 if(a[8]!==k)stash()
 a[8]=k;closeBox();switchFloor(!!k)
}
function switchFloor(top){stopBrush();
 upper=!!(top&&a[8]);focusIdx=-1;draw()
}
function transfer(){
 let r=pieces[focusIdx].slice(),top=r[2]>=0
 r[2]=top?-27:50
 let xy=World.findSpace(pieces,r,focusIdx,top?40:50,r[2])
 if(!xy)return note('옮길 자리가 부족해. 먼저 크기를 줄여 줘.')
 stash();r[1]=xy[0];r[2]=xy[1];pieces[focusIdx]=r;upper=top;draw()
}
const schemes=[['살구빛','#fff1da','#de835a','#769876'],['숲속','#e5dbb9','#40765f','#ab7044'],['노을','#fee1bc','#bd6365','#704d54'],['별밤','#d2dce5','#485a87','#cf9759'],['라일락','#f6e3e4','#9079b0','#708e95']]
function applyScheme(i){dye.splice(0,3,...schemes[i].slice(1));selectPart(1)}

function stash(){undoStack.push(JSON.stringify([pieces,a[6],a[7],a[8],upper,a[9]]));if(undoStack.length>45)undoStack.shift()}
function undo(){const keepFx=purse();stopBrush();if(!undoStack.length)return;[pieces,a[6],a[7],a[8],upper,a[9]]=JSON.parse(undoStack.pop());a[9].fx=keepFx;a[5]=pieces;focusIdx=-1;draw()}
function limitReached(n){
 let c=counts([...pieces,[n]])
 if(c.meadow>240){note('풀과 들꽃은 별도로 240개까지 놓을 수 있어. 길·풀 메뉴에서 선으로 이어 그려 봐.');return true}
 if(c.items>120){note('일반 소품 120개를 다 놓았어. 풀과 들꽃은 더 심을 수 있어.');return true}
 return false
}
function addItem(n){
 if(!gardenInterests(a).allows(n))return note('내 답변과 연결되는 소품만 놓을 수 있어.')
 const house=World.isHome(n),idx=house?pieces.findIndex(q=>World.isHome(q[0])):-1
 if(idx<0&&limitReached(n))return
 const size=n>=95?21:house?28:n<8||n===60||n===61?18:World.isPlant(n)?10:n>=48&&n<=59?13:[8,9,11,15,35].includes(n)?14:11
 let r=idx<0?[n,50,36,size,0]:pieces[idx].slice();r[0]=n
 if(idx<0||(r[2]<0)!==upper){r[1]=upper?40:50;r[2]=upper?-27:36}
 let pos=World.beside(pieces,r,focusIdx)
 if(!house&&!pos){
 const spots=upper?[[40,-27],[17,-27],[64,-27]]:[[19,34],[80,34],[34,72],[65,72],[13,73],[88,73],[50,86],[30,15],[69,15],[82,59],[18,57]]
 if(!upper&&[48,49,50,51].includes(n))spots.unshift([24,91],[77,91],[49,90])
 for(let [x,y] of spots){pos=World.findSpace(pieces,r,idx,x,y,.34);if(pos)break}
 }
 pos??=World.findSpace(pieces,r,idx)
 if(!pos)return note('빈자리가 부족해요. 칸 맞춤을 끄거나 소품을 줄여 보세요.')
 moveOnly=false;stash();r[1]=pos[0];r[2]=pos[1]
 if(idx>=0){pieces[idx]=r;focusIdx=idx}
 else if(house){pieces.unshift(r);focusIdx=0}
 else focusIdx=pieces.push(r)-1
 if(house){
 if(idx<0&&!a[9].paths.some(p=>p[0]<2)&&a[9].paths.length<64)a[9].paths.unshift(entrance(r))
 chooseCat(gardenTrial?14:0)
 }else draw()
 // 처음 놓을 때 따라 보기 10단계가 바로 시작되던 것 → 사용법 버튼만 알려 주고, 원할 때 시작
 if(!localStorage.getItem(saveKey+'-walk2')){localStorage.setItem(saveKey+'-walk2','1');note('처음이라면 아래 ▶ 사용법을 눌러 따라 해 봐!');const how=[...document.querySelectorAll('.studio .foot button')].find(b=>b.textContent.includes('사용법'));how?.classList.add('nudge');setTimeout(()=>how?.classList.remove('nudge'),6000)}
 else if(house)note('돌길도 고칠 수 있어! 길을 눌러 이어 그리거나 부분 지우개를 써 봐.')
}
function extendPlant(){
 moveOnly=false
 let r=pieces[focusIdx]?.slice()
 if(!r||!World.isPlant(r[0]))return
 if(limitReached(r[0]))return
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
 else r[3]=Math.min(40,Math.max(5,r[3]+action))
 let pos=action==="color"?[r[1],r[2]]:World.findSpace(pieces,r,focusIdx,r[1],r[2],.86)
 if(!pos)return note('다른 소품과 겹쳐요. 여유 있는 곳으로 옮겨 주세요.')
 stash();r[1]=pos[0];r[2]=pos[1];pieces[focusIdx]=r;draw()
}
function bound(r,x,y){
 const pt=World.findSpace(pieces,r,pieces.indexOf(r),x,y,.58)
 if(pt){r[1]=pt[0];r[2]=pt[1]}
}
function profession(data){
 return {design:data[9],title:data[4]||'',kind:Number.isInteger(data[7])&&data[7]>=0?data[7]:gardenInterests([null,null,null,null,data[4]]).ids[0]??-1}
}
function signBox(){
 let selected=profession(a).kind
 box('<h2>우리 집 직업 장식</h2><p>내가 쓴 답과 이유에 연결된 상징만 고를 수 있어.</p><div class="swatches">'+gardenInterests(a).ids.map(i=>btn(World.thumb([86,88,92,93][i-16]??i+16)+['팔레트','운동공','기타','책','컴퓨터','요리사 모자','의료 십자','강아지와 고양이','망원경','카메라','비행기','소방차','꽃병','현미경','로봇','트로피','경찰 문장','AI 칩','커피 잔','도자기'][i],'setSign('+i+')','pick '+(selected===i?'picked':''))).join('')+'</div><div class="row">'+btn('기본으로','setSign(-1)')+btn('닫기','closeBox()')+'</div>')
}
function setSign(i){if(i!==-1&&!gardenInterests(a).ids.includes(i))return;stash();a[7]=i;closeBox();draw()}
function selectPiece(i){if(pieces[i])upper=pieces[i][2]<0;focusIdx=i;draw()}
function draw(){
 syncEntry()
 save()
 const tag=$('.pieceName')
 if(tag)tag.textContent=pieceTitle(focusIdx)
 let palette=$('#palette'),scroll=palette.scrollLeft,vertical=palette.scrollTop
 World.update(pieces,focusIdx,a[6],profession(a),a[8],upper)
 $('#levels').innerHTML=(a[8]?btn('1층','switchFloor(false)',upper?'':'green')+btn('2층','switchFloor(true)',upper?'green':''):'')+btn(a[8]?'높이 설정':'＋ 2층 만들기','floorPanel()')
 let r=pieces[focusIdx]
 editRail(r)
 palette.innerHTML=cat===14?paintTab():(cat===0?profile():'')+(cat===11?World.grass.map((c,i)=>btn(World.sampleThumb(i,true)+['봄 잔디','민트 잔디','황금 억새','클로버','푸른 풀숲','꽃잔디'][i],'setGrass('+i+')','pick '+(a[6]===i?'picked':''))).join(''):choices().map((n,i)=>btn(World.thumb(n)+(cat===8?pieceTitle(i)+(a[8]?(pieces[i][2]<0?' · 2층':' · 1층'):''):labels[n]),cat===8?'lockPiece('+i+')':'addItem('+n+')','pick '+(cat===8&&i===focusIdx?'picked':''))).join('')||(cat===0?'<p class="noMatch">연결되는 소품을 찾지 못했어. 답변 수정에서 좋아하는 활동을 자세히 적어 봐.</p>':'<p>아직 놓은 소품이 없어요.</p>'))
 palette.scrollLeft=scroll;palette.scrollTop=vertical
 let used=counts(pieces);$('#total').textContent='소품 '+used.items+'/120 · 풀·들꽃 '+used.meadow+'/240'
 $('#logoBtn').textContent=town.badge?.status==='approved'?'그림 간판 ✓':town.badge?.status==='pending'?'간판 확인 중':'그림 간판'
}
function setGrass(i){stash();a[6]=i;draw()}
let dye,part
function paintBox(k=7){
 let r=pieces[focusIdx]
 dye=[...World.colors(r),a[9].flower,a[9].road];part=k-6
 let names=r[0]===3?['창틀','지붕 틀','목재']:['벽','지붕','포인트']
 names.push('꽃길','길바닥')
 box('<div class="dye"><h2>'+labels[r[0]]+' 색칠하기</h2><canvas id="model" width="360" height="240"></canvas><div class="parts">'+names.map((name,i)=>btn('<i></i>'+name,'selectPart('+i+')')).join('')+'</div><div class="schemes">'+schemes.map(([name,w,c,b],i)=>btn('<i style="background:linear-gradient(115deg,'+w+' 30%,'+c+' 30% 70%,'+b+' 70%)"></i>'+name,'applyScheme('+i+')')).join('')+'</div><div id="dyeNote"></div><div class="tones">'+World.paints.concat(['#f6d6c8','#f4cf76','#719558','#465c48','#365257','#594753','#915365','#dba3ce']).map((c,i)=>btn('<i style="background:'+c+'"></i>'+swatchNames[i],"tint(this.dataset.color)",'tone','data-color="'+c+'" aria-label="'+['살구','벽돌','별빛','비취','라일락','꿀빛','크림','밤색','장미','하늘','연두','모래','복숭아','레몬','쑥','솔잎','청록','자두','산딸기','라벤더'][i]+'"')).join('')+'</div><div class="mix"><label><input id="customDye" type="color" oninput="tint(this.value)"> 직접 선택</label>'+btn('기본색','resetDye()')+'</div><div class="apply">'+btn('취소','closeBox()')+btn('색 적용','applyDye()','green')+'</div></div>')
 selectPart(part)
}
function selectPart(i){
 part=i
 document.querySelectorAll('.parts button').forEach((el,j)=>{el.classList.toggle('green',i===j);el.firstChild.style.background=dye[j]})
 document.querySelectorAll('.tone').forEach(el=>el.classList.toggle('chosen',el.dataset.color===dye[i]))
 $('#dyeNote').textContent=['집의 벽 또는 창틀','지붕과 지붕 틀','문·난간·나무 장식','직접 그린 꽃길과 화단','직접 그린 돌길과 꽃길 바닥'][i]+' · '+dye[i].toUpperCase()
 $('#customDye').value=dye[i]
 World.preview($('#model'),pieces[focusIdx][0],...dye)
}
function tint(color){dye[part]=color;selectPart(part)}
function resetDye(){dye=[...World.colors([pieces[focusIdx][0]]),'#f48e9b','#efdcb7'];selectPart(part)}
function applyDye(){stash();let r=pieces[focusIdx];r[5]??=0;r.splice(6,3,...dye.slice(0,3));a[9].flower=dye[3];a[9].road=dye[4];draw();closeBox()}
function chooseCat(i){if(i===8)focusIdx=-1;moveOnly=false;stopBrush();cat=i;document.querySelectorAll('#cats [data-cat]').forEach(e=>e.classList.toggle('green',i===+e.dataset.cat));$('#palette').scrollLeft=0;draw()
 if(i===14)note('처음 깔린 돌길도 바꿀 수 있어. 길을 누르거나 부분 지우개로 지워 봐.')}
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
let trayObserver
function resetTrial(){
 if(!confirm('이 기기의 연습 정원만 비우고 다시 시작할까?'))return
 localStorage.removeItem(saveKey);localStorage.removeItem(saveKey+'-walk2');location.reload()
}
function studio(accept=false){
 moveOnly=false
 if(!adjustDew('studio()'))return
 if(inClass()&&(town.phase<5||[0,1,2,3,4].some(changedAnswer)))return joinRound()
 const allowed=gardenInterests(a),drop=pieces.filter(r=>!allowed.allows(r[0])),removeSign=a[7]>=0&&!allowed.ids.includes(a[7])
 if(drop.length||removeSign){
 if(!accept){
 const names=[...new Set(drop.map(r=>labels[r[0]]))]
 if(removeSign)names.push('지붕 상징')
 return box('<h2>새 답변에 맞춰 정리할까?</h2><p>지금 답변이나 물방울 수에 맞지 않는 장식이 있어. 계속하면 아래 장식만 정원에서 빠져.</p><p><b>'+esc(names.join(' · '))+'</b></p><div class="row">'+btn('답변 다시 보기','closeBox();step=0;edit()')+btn('정리하고 계속','closeBox();studio(true)','green')+'</div>')
 }
 pieces=a[5]=pieces.filter(r=>allowed.allows(r[0]))
 if(removeSign)a[7]=-1
 focusIdx=-1
 }
 undoStack=[]

 stopBrush();mode='studio';promptVote();queuePulse();upper=!!(a[8]&&pieces[focusIdx]?.[2]<0);pieces=a[5]=World.arrange(pieces)
 root.innerHTML=(gardenTrial?'<header><div class="brand">정원 꾸미기 연습</div></header>':head())+'<div class="studio"><div class="field space"><div id="actions" role="group" aria-label="물건 편집"></div><div id="gestureHint"></div><span class="pieceName" hidden></span><div id="levels"></div><button class="gridmode green" aria-pressed="true" onclick="toggleGrid(this)">칸 맞춤 켜짐</button></div><section class="paper"><div class="step">'+esc(nick||'나')+'의 정원 <small id="total"></small></div><div id="cats"><button onclick="badgeBox()" id="logoBtn">그림 간판</button>'+[8,0,2,14,13,11,3,12,9,10,5].map(i=>btn(groups[i],'chooseCat('+i+')',i===cat?'green':'','data-cat='+i)).join('')+'</div><div id="palette"></div><div class="foot">'+(gardenTrial?btn('처음부터','resetTrial()'):btn('답변 수정','edit()'))+''+btn('넓게 보기','wide(this)')+''+btn('▶ 사용법','startWalk()')+(gardenTrial?btn('연습 저장','save();note(\'이 기기에 연습 정원을 저장했어.\')','green'):btn('완성하기','confirmGarden()','green'))+'</div></section></div>'
 if(typeof ResizeObserver!=='undefined'){
 trayObserver?.disconnect()
 const studioEl=$('.studio'),tray=$('.studio .paper')
 trayObserver=new ResizeObserver(()=>{
 if(!studioEl.isConnected)return trayObserver.disconnect()
 studioEl.style.setProperty('--tray',(tray.offsetHeight+36)+'px')
 World.resize()
 })
 trayObserver.observe(tray);trayObserver.observe($('.field'))
 }
 for(let e of [$('#cats'),$('#palette')])e.onwheel=ev=>{if(e.scrollWidth>e.clientWidth&&ev.deltaY){e.scrollLeft+=ev.deltaY;ev.preventDefault()}}
 World.setup($('.field'),'studio',pieces,{job:profession(a),level:a[8],upper,painting:()=>brush>=0,ink,tapPath:touchRoad,locked:()=>moveOnly?focusIdx:-1,held:lockPiece,clearSelection:()=>selectPiece(-1),move:(i,x,y,first)=>{if(first)stash();bound(pieces[i],x,y)},select:selectPiece})
 draw()
}
function answer(b,i){return typeof b[i]==='number'?Q[i][3].split('|')[b[i]]:b[i]||''}
for(let i=0;i<4;i++)if(typeof a[i]==='number')a[i]=answer(a,i)
function edit(){
 let keepView=mode==='edit'&&$('.vista canvas');mode='edit';let q=Q[step],last=step===4
 let named=(step===0||!nicknameOK())&&!(inClass()&&accepted(0))
 let markup=head()+'<div class="writing growPage"><div class="space vista"></div>'+scoreBanner()+'<section class="paper story"><div class="step">'+(step+1)+' / 5　'+q[0]+'　'+'●'.repeat(step+1)+'○'.repeat(4-step)+'</div>'+(named?'<label class="nickname">별명 <input id="nickField" maxlength="8" placeholder="실명 대신 별명" value="'+esc(nick)+'" oninput="nick=this.value.trim();save();queuePulse()"></label>':'')+(inClass()?'<p class="roundGuide">선생님과 함께 쓰기 · '+(town.phase===5?'정원 꾸미기 열림':(town.phase+1)+'번 진행 중')+'</p>':'')+'<h1>'+q[1]+'</h1><p>'+q[2]+'</p><label class="starter" for="entry"><b>문장 시작 도우미</b> '+framesList[step][0]+'</label><div class="answers"><textarea id="entry" maxlength="'+(last?60:120)+'" aria-label="'+q[0]+'" placeholder="떠오르는 말부터 직접 적어 봐.">'+esc(a[step])+'</textarea></div><label class="why" for="because"><b>한 줄 이유</b> '+prompts[step][0]+'</label><div class="answers"><textarea id="because" maxlength="100" placeholder="'+framesList[step][1]+'">'+esc(a[10][step])+'</textarea></div><div id="writingHint" aria-live="polite"></div>'+(last?'<div id="related" class="related">'+related(a[4])+'</div>'+dreamChoices():'')+'<div class="foot">'+(step?btn('이전','step--;edit()'):'<span class="muted">나의 이야기</span>')+'<span class="muted">'+(inClass()?'제출하면 선생님이 읽고 별명 없이 반과 나눌 수 있어. 완성 후엔 별명도 보여.':'완성하면 반 친구들이 읽을 수 있어.')+' 개인정보는 빼 줘.</span>'+btn(inClass()?(accepted(step)?'다시 제출하기':'제출하기'):last?'꾸미러 가기':'다음','next()','green','id="handIn"')+'</div></section></div>'
 if(keepView){let t=document.createElement('template');t.innerHTML=markup;$('.story').replaceWith(t.content.querySelector('.story'));$('#prizeFall').innerHTML=''}else root.innerHTML=markup
 $('#because').oninput=e=>{a[10][step]=e.target.value;save();if(!e.isComposing)progressDew(true);queuePulse()}
 $('#entry').oninput=e=>{if(last)$('#related').textContent=related(e.target.value);a[step]=e.target.value;save();if(!e.isComposing)progressDew(true);queuePulse()}
 $('#entry').oncompositionend=$('#because').oncompositionend=()=>progressDew(true);root.scrollTop=0;save();if(!keepView)try{World.setup($('.vista'),'intro',[],{keep:true})}catch(err){console.warn(err);$('.vista').style.background='center/cover url(/forest.png)'}
 if(typeof ResizeObserver!=='undefined'){growObserver?.disconnect();growObserver=new ResizeObserver(()=>{if(mode==='edit')World.resize()});growObserver.observe($('.vista'))}
 progressDew();queuePulse();dewGuide()
}
function keepNick(skipHint){localStorage.setItem(saveKey+'-nickOK',nick);closeBox();next(skipHint)}
function next(skipHint=false){
 clearTimeout(guideTimer);guideTimer=null
 let v=String(a[step]||'').trim(),why=a[10][step].trim()
 // 별명 칸이 맨 위에 있으니 별명부터 확인
 if(!nicknameOK()){note(unkind(nick)?'친구가 들어도 괜찮은 별명으로 바꿔 줘.':'별명을 먼저 정해 볼까? 실명과 연락처(숫자 4자리 이상)는 빼 줘.');$('#nickField')?.focus();return}
 if(realNameLike(nick)&&localStorage.getItem(saveKey+'-nickOK')!==nick){
  box('<h2>혹시 진짜 이름이야?</h2><p>「'+esc(nick)+'」이 실명처럼 보여서 한 번 물어볼게. 반 친구들이 볼 수 있으니 실명이면 별명으로 바꿔 줘.</p><div class="row">'+btn('별명 바꿀게',"closeBox();document.getElementById('nickField')?.focus()",'green')+btn('실명 아니야','keepNick('+skipHint+')')+'</div>')
  return
 }
 if(v&&!why){$('#because')?.focus();return note('왜 그런지 한 줄만 적어 줘.')}
 if(!v)return note('내 이야기를 한 줄 적어 줘.')
 if(/@|(?:[0-9][ .-]*){7}|https?:|[<>]/i.test(v+' '+why))return note('개인정보와 링크는 빼고 적어 줘.')
 if(unkind(v)||unkind(why)){writingHelp();return}
 if(!skipHint&&writingHelp())return
 a[step]=v;a[10][step]=why
 if(!adjustDew('next(true)'))return
 if(inClass())return step>=1&&step<=3?stageVote():handIn()
 if(step<4){step++;return edit()}
 if(!nick||!(/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ·&+.-]+$/.test(nick))||/[0-9]{5}/.test(nick))return note('개인정보 없이 별명을 적어 줘.')
 if(needsWhy())return
 cat=pieces.some(r=>World.isHome(r[0]))?0:2;save();studio()
}
function needsWhy(){
 let i=a[10].findIndex(t=>!t.trim())
 if(i<0)return false
 step=i;edit();note('이유를 한 줄씩 더 적어 줘.');return true
}
function confirmGarden(skip=false){
 if(needsWhy())return
 stopBrush()
 if(!skip&&town.badge&&town.badge.status!=='rejected'&&!a[9].badge)return box('<h2>그림 간판을 확인해 줘</h2><p>완성하고 나가면 나중에 그림을 달 수 없어.</p>'+btn('간판 확인','closeBox();badgeBox()','green')+btn('그림 없이 계속','confirmGarden(true)')+btn('닫기','closeBox()'))
 if(!pieces.some(r=>World.isHome(r[0]))){if($('.studio.wide'))wide($('.studio .foot button:nth-child(2)'));chooseCat(2);return note('우리 반 마을에 들어갈 집을 골라 줘.')}
 box(icon(12,'74px')+'<h2>'+esc(nick)+'의 정원</h2><p>'+summary(a)+'</p><p>'+(demo?'체험 정원은 이 기기에만 저장돼요.':'반 링크가 있는 사람에게 별명과 답이 보여요. 이름, 전화번호 등 개인정보는 빼 주세요.')+'</p><label><input type="checkbox" onchange="document.querySelector(&quot;#finish&quot;).disabled=!this.checked"> 완성한 정원은 다시 고치지 않기로 약속해요.</label><div class="row">'+btn('다시 보기','closeBox()')+btn('완성하고 나가기','finish()','green','disabled id="finish"')+'</div>')
}
function summary(b){return '<div class="readback">'+Q.map((q,i)=>'<div><b>'+q[0]+'</b><span>'+esc(answer(b,i))+'</span>'+(b[10]?.[i]?'<small>이유 · '+esc(b[10][i])+'</small>':'')+'</div>').join('')+'</div>'}
// 글을 쓰는 동안(태블릿 화면 키보드) 정원 그림을 접음. 바로 펼치면 레이아웃이 움직여 '제출하기' 누름이 빗나가서 조금 늦게 펼침.
let typingTimer
const typingField=e=>e?.matches?.('.growPage .story textarea,.growPage .story input')
document.addEventListener('focusin',e=>{if(typingField(e.target)){clearTimeout(typingTimer);document.body.classList.add('typing')}})
document.addEventListener('focusout',e=>{if(typingField(e.target)){clearTimeout(typingTimer);typingTimer=setTimeout(()=>{if(!typingField(document.activeElement))document.body.classList.remove('typing')},450)}})
// 꾸미는 중인 정원을 서버에 중간 저장. 이 기기에 저장된 게 없으면(브라우저 변경·저장소 삭제) 서버 것으로 이어서 꾸밈.
let draftSent='',draftBusy=false
function restoreDraft(d){
 if(!d||!Array.isArray(d.a)||teacher||mine()||(Array.isArray(a[5])&&a[5].length))return
 for(const i of [5,6,7,8,9])if(d.a[i]!==undefined)a[i]=d.a[i]
 if(!together()){
  for(let i=0;i<5;i++)if(!a[i]&&d.a[i])a[i]=d.a[i]
  if(Array.isArray(d.a[10])&&!a[10].some(Boolean))a[10]=d.a[10]
  if(!nick&&d.nick)nick=d.nick
  state.studio=true
 }
 pieces=Array.isArray(a[5])?a[5]:[];a[5]=pieces
 draftSent=JSON.stringify([nick,a]);save()
}
async function pushDraft(){
 if(demo||teacher||mine()||mode!=='studio'||draftBusy||!nick||!pieces.length)return
 const str=JSON.stringify([nick,a])
 if(str===draftSent)return
 draftBusy=true
 try{await api('draft',{a,name:nick});draftSent=str}catch{}finally{draftBusy=false}
}
async function api(op,data={}){
 let res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key,room,...data})})
 if(!res.headers.get('content-type')?.includes('json'))throw Error('서버에 연결하지 못했어. 새로고침해 줘.')
 let r=await res.json();if(r.error)throw Error(r.error);return r
}
function sample(id,name,a,mine=false){return {id,name,a,mine,h:0,heart:0,face:0,f:[0,0,0,0,0,0]}}
function examples(){town.list=['초코','보리','달콩','새싹','솜이','초롱','나루','토리','윤슬','라온'].map((v,i)=>sample('s'+i,v,[i%8,i*3%8,(i+2)%8,i%8,['화가','축구 선수','천문학자','수의사','요리사','과학자','개발자','플로리스트','소방관','작가'][i],[0,1,8,7,5,13,4,12,11,3][i]]))
 for(let i of [0,2,3,7]){
 let data=town.list[i].a,j=data[5]
 data[5]=[[[0,0,73,3,0,0,0,72][i],42,42,27,0],[16+j,66,67,12,0],[5,18,60,17,0],[11,40,-27,13,0],[78,20,-27,12,0],[79,60,-27,12,0],[81,40,-41,14,0],[14,64,30,14,0]]
 data.push(i===3?1:0,j,i%2?1:2)
 }
 const prior=readGardenData('demoGarden',[]);if(prior.length&&prior.every(g=>Array.isArray(g?.a)))town.list=prior
 const whys=['말로 표현하기 어려운 기분을 색으로 전하고 싶어.','동료와 패스를 주고받으며 한 골을 만드는 게 즐거워.','멀리 있는 별의 빛이 어떻게 여기까지 오는지 궁금해.','아픈 동물은 말로 설명하기 어려우니까 작은 변화도 알아채 주고 싶어.','내가 만든 음식을 나눠 먹을 때 행복했어.','예상과 다른 실험 결과가 나오면 이유를 찾고 싶어져.','친구가 불편해하는 일을 프로그램으로 쉽게 만들고 싶어.','꽃으로 축하하는 마음을 표현해 보고 싶어.','위험한 순간에 서로 돕는 모습이 기억에 남았어.','내가 만든 이야기로 누군가를 위로하고 싶어.']
 town.list.forEach((g,i)=>{if(!g.mine&&whys[i]){
 const clues=[['그림 그리기','표현','스케치북','상상력이 풍부해'],['축구','협동','운동장','활발해'],['별 보기','탐구','망원경','호기심이 많아'],['동물 돌보기','배려','동물병원','세심해'],['요리','나눔','주방','다정해'],['실험','도전','과학실','궁금한 게 많아'],['코딩','도움','컴퓨터','끈기 있어'],['꽃꽂이','행복','꽃집','차분해'],['달리기','안전','소방서','용감해'],['책 읽기','공감','도서관','상상력이 많아']]
 if(!Array.isArray(g.a[5])){let t=theme(g.a),j=g.a[5];g.a[5]=[[t.home,50,37,32,0],[t.tree,22,39,20,0],[16+j,62,74,16,0],[t.extra,81,52,15,0],[t.like,31,73,12,0]]}g.a.splice(0,4,...clues[i])
 g.a[10]=['','','','',whys[i]]
 }})
}
const mine=()=>town.list.find(g=>g.mine)
async function finish(){
 if(busy)return;busy=true;req++
 try{if(demo){if(!mine())town.list.push(sample('me',nick,[...a],true));localStorage.demoGarden=JSON.stringify(town.list)}else town=await api('finish',{name:nick,a});closeBox();village()
 if(demo)note('정원이 완성됐어! 친구 집에 놀러 가 봐.')
 else{
 const id=gardenInterests([null,null,null,null,a[4]]).dream
 box('<div class="dreamPrize"><small>꿈 정원 완성 선물</small><h2>'+labels[id]+' 획득!</h2>'+World.thumb(id)+'<p>'+esc(nick||'나')+'의 꿈을 담은 보물이야.<br>우리 반 광장에서 <b>꿈 완성</b> 표시를 찾아봐.</p>'+'<div class="row">'+btn('마을 둘러보기','closeBox()','green')+(demo?'':btn('내 정원 QR','gardenQR()'))+'</div></div>')
 }}catch(e){note(e.message)}finally{busy=false}
}
function villagePlots(){
 if(!together())return demo?town.list:Array.from({length:town.cap},(_,i)=>town.list[i])
 const plots=Array(town.cap)
 for(const g of town.list)if(Number.isInteger(g.seat))plots[g.seat]=g
 return plots
}
function trail(){
 box('<h2>숲길 따라 옆 마을로</h2><p>선생님이 공유한 다른 반의 꿈뜰 입장 링크를 붙여 넣어 줘. 완성된 마을만 구경할 수 있어.</p><input id="trailLink" type="url" placeholder="다른 반 입장 링크" aria-label="다른 반 입장 링크" style="width:100%"><p id="trailHint" role="status"></p><div class="row">'+btn('취소','closeBox()')+btn('마을 구경하기','followTrail(this)','green')+'</div>')
}
async function followTrail(button){
 const hint=$('#trailHint')
 let dest
 try{
 const u=new URL($('#trailLink').value.trim())
 dest=u.searchParams.get('r')
 if(u.origin!==location.origin||!['/','/class.html'].includes(u.pathname)||!/^([a-f0-9-]{36})$/.test(dest))throw Error()
 }catch{hint.textContent='꿈뜰 입장 링크를 다시 확인해 줘.';return}
 if(dest===room){hint.textContent='여기는 우리 마을이야. 다른 반 링크를 넣어 줘.';return}
 button.disabled=true;hint.textContent='숲길을 걷고 있어…'
 try{
 const other=await api('list',{room:dest})
 if(!other.list.length){hint.textContent='아직 완성된 정원이 없어. 조금 뒤에 다시 와 줘.';return}
 const sq=await api('plaza',{room:dest}).catch(()=>null)
 if(!hint.isConnected||mode!=='town')return
 const plots=Array(other.cap)
 other.list.forEach((g,i)=>plots[g.seat??i]=g)
 const plaza=sq&&{level:sq.level,poll:sq.poll,stars:sq.stars,items:sq.places.map(v=>({...v,row:squareItem(other.list.find(g=>g.id===v.garden),v.piece)}))}
 closeBox();mode='walk'
 root.innerHTML='<header><div class="brand">'+esc(other.name)+' · 구경 중</div>'+btn('우리 마을로','village()','green')+'</header><div class="space town"></div>'
 World.setup($('.town'),'town',plots,{plaza,back:true,travel:()=>village(),enter:id=>{const g=other.list.find(v=>v.id===id);note(g.name+' · '+g.a[4])},onSquare:()=>note(other.name+'의 광장이야.')})
 }catch(e){hint.textContent=e.message}finally{button.disabled=false}
}
function village(keep=false){
 const pins=keep&&$('.town')?.classList.contains('showPins');mode='town';vis=null;queuePulse();if(mine())$('#teacherPing')?.remove()
 root.innerHTML=head()+classButton()+'<div id="eventTools"></div>'+'<div class="space town"></div><div class="worldbar">'+btn('친구 찾기','findFriend()')+(teacher?'':btn('도전 노트','showBook()'))+(!teacher?btn(mine()?'내 정원':'정원 만들기',mine()?'visit(mine().id)':inClass()?'joinRound()':step===4&&nick&&a[4]?'next()':'edit()','green'):'')+'</div><div class="tip">빈 땅을 끌어 360° 회전 · 집을 눌러 방문</div>'
 if(pins)$('.town').classList.add('showPins');festivalBar();World.setup($('.town'),'town',villagePlots(),{keep,enter:visit,plaza:squareScene(),travel:trail})
}
function findFriend(){box('<h2>'+esc(town.name)+'</h2><p>'+town.list.length+'명이 정원을 완성했어요.</p><div class="row">'+town.list.map(g=>btn(esc(g.name),'closeBox();visit(\''+g.id+'\')')).join('')+'</div><div class="row">'+btn('닫기','closeBox()','green')+'</div>')}
function visit(id){
 let g=town.list.find(x=>x.id===id);vis=id;mode='visit'
 root.innerHTML=head()+'<div class="writing visit"><div class="space vista"></div><section class="paper"><div class="step">'+esc(g.name)+'의 정원</div><h1>'+esc(g.a[4])+'</h1>'+btn(g.mine||teacher?'정원 이야기':'이유 읽고 도전하기','readStory()','green')+'<div class="row faces">'+['♥','😊','😍','😮','😎','🥰'].map((v,i)=>btn(v+' '+(i?g.f[i]:g.h),'react('+i+')',(i?g.face===i:g.heart)?'picked':'',g.mine||(!demo&&!mine())?'disabled':'')).join('')+'</div><div class="row">'+btn('마을로','village()','green')+(!teacher&&mine()?btn(g.mine?'선물함':'선물하기',"giftBox('"+id+"')"):'')+(g.mine&&!demo?btn('정원 QR','gardenQR()'):'')+(demo&&g.mine?btn('새 체험 시작','restart()'):!mine()&&!teacher?btn('내 정원 만들기','edit()'):'')+'</div></section></div>'
 let layout=Array.isArray(g.a[5])?g.a[5]:[[theme(g.a).home,50,37,32,0],[theme(g.a).tree,22,39,20,0],[16+g.a[5],62,74,16,0],[theme(g.a).extra,81,52,15,0],[theme(g.a).like,31,73,12,0]]
 World.setup($('.vista'),'visit',World.arrange(layout),{keep:true,level:g.a[8],grass:g.a[6],job:profession(g.a)})
}
// ── 정원 QR 카드: 가족·친구가 찍으면 이 정원 하나만 보기 전용으로 열림 (반 입장 코드는 담지 않음) ──
const sharedGardenId=()=>{const g=params.get('g');return /^[a-f0-9-]{36}$/.test(g||'')?g:''}
const sharedLink=id=>location.origin+'/class.html?g='+id
function drawQR(canvas,link,cell=8){
 const q=new QR(0,1);q.addData(link);q.make();const n=q.getModuleCount(),ctx=canvas.getContext('2d')
 canvas.width=canvas.height=(n+8)*cell;ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black'
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))ctx.fillRect((j+4)*cell,(i+4)*cell,cell,cell)
}
function gardenQR(){
 const g=mine();if(!g)return note('정원을 완성하면 QR을 받을 수 있어.')
 box('<div class="gardenQR"><small>꿈뜰 · '+esc(town.name)+'</small><h2>'+esc(g.name)+'의 꿈 정원</h2><p class="dreamLine">'+esc(g.a[4])+'</p><canvas id="gardenQRcode" aria-label="내 정원 QR"></canvas><p>QR을 찍으면 <b>내 정원과 답</b>을 볼 수 있어. 보기만 할 수 있어.<br><small>가족에게 보여 주고 싶은 사람에게만 공유해 줘.</small></p><div class="row">'+btn('이미지로 저장','saveGardenCard()','green')+btn('닫기','closeBox()')+'</div></div>')
 const draw=()=>drawQR($('#gardenQRcode'),sharedLink(g.id),7)
 if(window.QR)draw();else qr.addEventListener('load',draw,{once:true})
}
function wrapText(ctx,text,x,y,max,line){
 let row='',rows=[]
 for(const ch of String(text)){if(ctx.measureText(row+ch).width>max&&row){rows.push(row);row=ch}else row+=ch}
 if(row)rows.push(row)
 rows.slice(0,3).forEach((r,i)=>ctx.fillText(r,x,y+i*line));return rows.slice(0,3).length*line
}
function saveGardenCard(){
 const g=mine();if(!g||!window.QR)return
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),W=720,H=980;c.width=W;c.height=H
 const qrc=document.createElement('canvas');drawQR(qrc,sharedLink(g.id),10)
 ctx.fillStyle='#fdf3dc';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#563622';ctx.lineWidth=8;ctx.strokeRect(14,14,W-28,H-28);ctx.strokeStyle='#b48f59';ctx.lineWidth=2;ctx.strokeRect(30,30,W-60,H-60)
 ctx.textAlign='center';ctx.fillStyle='#557151';ctx.font='bold 26px system-ui,sans-serif';ctx.fillText('꿈뜰 · '+town.name,W/2,92)
 ctx.fillStyle='#274333';ctx.font='bold 46px system-ui,sans-serif';ctx.fillText(g.name+'의 꿈 정원',W/2,160)
 ctx.fillStyle='#44331f';ctx.font='28px system-ui,sans-serif';const used=wrapText(ctx,g.a[4],W/2,222,W-140,40)
 const size=440,top=222+used+20;ctx.drawImage(qrc,(W-size)/2,top,size,size)
 ctx.fillStyle='#5b6f55';ctx.font='24px system-ui,sans-serif';ctx.fillText('QR을 찍으면 내 정원과 답을 볼 수 있어요',W/2,top+size+52)
 ctx.fillStyle='#326447';ctx.font='bold 28px system-ui,sans-serif';ctx.fillText('꿈은 자라고 있어요 🌱',W/2,Math.max(top+size+120,H-78))
 c.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.download='꿈뜰_'+g.name+'_정원QR.png';a.href=u;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},'image/png')
 note('정원 QR 이미지를 저장했어. 안 보이면 다운로드 폴더를 확인해 줘.')
}
async function showShared(){
 document.body.classList.add('sharedGarden')
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'garden',key,garden:sharedGardenId()})})
  const d=await res.json().catch(()=>({error:'서버에 연결하지 못했어요. 새로고침해 주세요.'}))
  if(!d.garden)throw Error(d.error||'정원을 찾지 못했어요.')
  const g=d.garden;town={name:d.name,cap:0,list:[g],phase:null};vis=g.id;mode='shared'
  root.innerHTML='<header><div class="brand">'+icon(13,'47px')+'꿈뜰<small>'+esc(d.name)+'</small></div></header><div class="writing visit"><div class="space vista"></div><section class="paper"><div class="step">'+esc(g.name)+'의 꿈 정원</div><h1>'+esc(g.a[4])+'</h1>'+btn('정원 이야기 읽기','readStory()','green')+'<p class="sharedNote">중학교 진로 수업에서 만든 정원이에요. 보기 전용 화면이에요.</p></section></div>'
  const layout=Array.isArray(g.a[5])?g.a[5]:[[theme(g.a).home,50,37,32,0]]
  World.setup($('.vista'),'visit',World.arrange(layout),{keep:true,level:g.a[8],grass:g.a[6],job:profession(g.a)})
 }catch(e){root.innerHTML='<div class="paper" style="margin:12vh auto;max-width:380px"><h2>꿈뜰</h2><p>'+esc(e.message)+'</p></div>'}
}
function readStory(){let g=town.list.find(x=>x.id===vis);box('<h2>'+esc(g.name)+'의 이야기</h2>'+summary(g.a)+(mode==='shared'?'':learn(g))+btn('닫기','closeBox()','green'))}
function restart(){if(confirm('이 기기의 체험을 초기화할까요?')){localStorage.removeItem(saveKey+'-dewSeen');localStorage.removeItem(saveKey+'-gifts');localStorage.removeItem(bookKey());localStorage.removeItem('demoGarden');localStorage.removeItem(saveKey);location.reload()}}
async function react(i){
 if(busy)return;busy=true;req++;let g=town.list.find(x=>x.id===vis),heart=i?g.heart:1-g.heart,face=i?(i===g.face?0:i):g.face
 try{if(demo){g.h=heart;g.heart=heart;g.f.fill(0);g.face=face;if(face)g.f[face]=1;localStorage.demoGarden=JSON.stringify(town.list)}else town=await api('react',{target:g.id,heart,face});if(mode==='visit')visit(vis)}catch(e){note(e.message)}finally{busy=false}
}
function createBox(){
 let rooms=readGardenData('classes',[])
 box('<h2>우리 반 마을 만들기</h2><p>선생님이 한 질문씩 열고 제출한 답을 함께 읽어요. 최대 인원의 60%가 완성하면 선물하기가 열려요.<br>체험용 정원은 포함되지 않아요.</p><label>반 이름<input id="className" maxlength="16" value="1학년 1반"></label><label>최대 인원 (10~40명)<input id="cap" type="number" min="10" max="40" value="30"></label><label class="jointCheck"><input type="checkbox" checked id="joint"> 선생님과 한 문항씩 진행</label><div class="row">'+btn('취소','closeBox()')+btn('QR 만들기','createRoom()','green')+'</div>'+(rooms.length?'<p>이 기기에서 만든 마을</p>'+rooms.map(r=>'<a style="display:block;color:#35623d" href="?r='+r.id+'&show=1">'+esc(r.name)+'</a>').join(''):''))
}
async function createRoom(){if(busy)return;busy=true;try{let name=$('#className').value.trim(),cap=Number($('#cap').value),r=await api('create',{name,cap,together:$('#joint').checked});localStorage.classes=JSON.stringify([{name,id:r.id},...readGardenData('classes',[])]);location.href='?r='+r.id+'&show=1'}catch(e){note(e.message)}finally{busy=false}}
// ── 인쇄용 반 현수막: 반 이름, 마을 전경, 완성한 정원(별명·꿈), 반 입장 QR을 가로 한 장에 ──
async function classBanner(){
 closeBox()
 if(mode!=='town')village()
 await new Promise(r=>setTimeout(r,800))
 const shot=World.snapshot?.()||'',list=town.list,today=new Date()
 const date=today.getFullYear()+'. '+(today.getMonth()+1)+'. '+today.getDate()+'.'
 $('#banner')?.remove()
 const el=document.createElement('div');el.id='banner';el.setAttribute('role','dialog');el.setAttribute('aria-label','반 현수막 미리보기')
 el.innerHTML='<div class="bannerBar">'+btn('인쇄 · PDF로 저장','window.print()','green')+'<label><input type="checkbox" id="bannerQR" checked> 반 입장 QR 넣기</label>'+btn('닫기',"$('#banner').remove()")+'<small>가로 방향으로 인쇄돼요. QR을 찍으면 우리 반에 들어올 수 있으니, 교실 밖에 붙일 때는 QR을 빼 주세요.</small></div>'
 +'<div class="bannerSheet'+(list.length>24?' many':'')+'"><div class="bannerHead"><small>꿈뜰 · 우리 반 진로 수업</small><h1>'+esc(town.name)+' 꿈마을</h1><p>함께 키운 꿈 정원 '+list.length+'개 · '+date+'</p></div>'
 +'<div class="bannerBody"><figure>'+(shot?'<img src="'+shot+'" alt="우리 반 마을 전경">':'<div class="noShot">마을 그림을 불러오지 못했어요</div>')+'</figure>'
 +(list.length?'<ol class="bannerDreams">'+list.map(g=>'<li><b>'+esc(g.name)+'</b><span>'+esc(g.a[4])+'</span></li>').join('')+'</ol>':'<p class="bannerEmpty">아직 완성한 정원이 없어요. 학생들이 정원을 완성하면 여기에 별명과 꿈이 모여요.</p>')
 +'</div><div class="bannerFoot"><span>꿈은 자라고 있어요 🌱</span><span class="bannerQRbox"><canvas id="bannerCode" aria-label="반 입장 QR"></canvas><small>우리 반 마을</small></span></div></div>'
 document.body.append(el)
 const draw=()=>drawQR($('#bannerCode'),location.origin+'/class.html?r='+room,6)
 if(window.QR)draw();else qr.addEventListener('load',draw,{once:true})
 $('#bannerQR').onchange=e=>el.classList.toggle('noQR',!e.target.checked)
}
function invite(){
 let link=location.origin+'/class.html?r='+room
 box('<h2>'+esc(town.name)+' 입장</h2><canvas id="qrCanvas"></canvas><p>학생 기기로 QR을 찍어 주세요.<br>링크는 우리 반에서만 공유해 주세요. 반 목표는 정원 '+classGoal()+'개예요.</p><div class="row">'+btn('링크 복사','copyLink()')+btn('마을 보기','closeBox()','green')+(town.canReview?btn('수업 진행','lessonDesk()','green')+btn('실시간 현황판','board()')+btn('반 현수막','classBanner()'):'')+'</div><p><a href="/" style="color:#376444">다른 반 만들기</a></p>')
 if(!window.QR){qr.onload=()=>{if($('#qrCanvas'))invite()};return}
 let q=new QR(0,1);q.addData(link);q.make();let n=q.getModuleCount(),c=$('#qrCanvas'),ctx=c.getContext('2d');c.width=c.height=(n+8)*8;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))ctx.fillRect((j+4)*8,(i+4)*8,8,8)
}
async function copyLink(){let s=location.origin+'/class.html?r='+room;try{await navigator.clipboard.writeText(s);note('학생용 주소를 복사했어요.')}catch{prompt('학생용 링크',s)}}
const dewTrial=demo&&params.get("dew")==="1"
async function start(){
 if(sharedGardenId())return showShared()
 if(demo&&typeof startSimulation==="function")return startSimulation()
 if(gardenTrial){
 examples();a[4]='연습';nick='연습';cat=houseRow()?14:2
 return studio()
 }
 if(dewTrial)return tryDew()
 if(rehearsing())return practiceShow()
 try{if(demo){examples();town.goal=6;town.gifts=readGardenData(saveKey+'-gifts',[])}else town=await api('list')
 teacher=requestedTeacher&&(!town.enabled||town.canReview)
 restoreDraft(town.draft)
 // 반을 만든 기기에서 학생 링크를 열면 서버가 학생 제출을 막음 → 헷갈리지 않게 바로 안내
 if(!requestedTeacher&&town.canReview&&together()&&!mine()){
  box('<h2>여기는 선생님 기기예요</h2><p>이 기기로 반을 만들었어요. 같은 기기에서는 학생으로 답을 낼 수 없어요.<br>학생 화면은 다른 폰이나 태블릿에서 QR을 찍어 확인해 주세요.</p><div class="row">'+btn('선생님 화면 열기',"location.search+='&show=1'",'green')+'</div>')
  return
 }
 if(teacher||mine()){village();if(teacher)invite()}else if(inClass())await joinRound();else if(state.studio&&nick&&a[4]&&a.slice(0,4).every(Boolean))studio();else edit()
 if(!demo){setInterval(pushDraft,8000);document.addEventListener('visibilitychange',()=>{if(document.hidden)pushDraft()});pollGame();if(together())syncShow();setInterval(tickGame,200);setInterval(pollBadge,6500);setInterval(pulse,5000);setInterval(refreshWaiting,3000)}
 if(!demo)setInterval(async()=>{if(fest.open&&['town','plaza'].includes(mode))loadSquare();if(document.hidden||busy||['edit','studio','waiting'].includes(mode))return;let id=++req;try{let r=await api('list');if(req!==id)return;let changed=town.list.length!==r.list.length||town.gifts?.length!==r.gifts?.length,prev=JSON.stringify(town.list.find(g=>g.id===vis));town=r;updateReview();if(mode==='town'&&changed&&!$('#mapScene')&&!$('#reel'))village(true);if(mode==='visit'&&prev!==JSON.stringify(town.list.find(g=>g.id===vis)))visit(vis)}catch{note('연결을 다시 확인하고 있어요.')}},6000)
 }catch(e){box('<p>'+esc(e.message)+'</p>'+btn('다시 시도','location.reload()'))}
}
start()
