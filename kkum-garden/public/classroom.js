const stageNames=['흥미와 강점','가치관','나의 상징','성격','직업과 꿈','정원 꾸미기','마을 둘러보기','완성']
const presents=['🌷 응원 튤립','🍀 행운의 클로버','🌟 반짝이는 별']
const nicknameOK=()=>/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ·&+.-]{1,8}$/.test(nick)&&!/[0-9]{4}/.test(nick)&&!unkind(nick)
// 성+두 글자(예: 김민수)처럼 실명으로 보이는 별명은 한 번 확인
const realNameLike=s=>/^[김이박최정강조윤장임한오서신권황안송전홍][가-힣]{2}$/.test(String(s||'').trim())
const stuckTries=[]
let growObserver,fallTimer,lastDew=0,quietTimer,syncDelay,syncing=false,boardTimer
function scoreBanner(){
 return '<section class="bloomHud"><b id="bloomText"></b><progress id="bloomMeter" max="15" value="0"></progress><small id="bloomHint"></small></section><div id="prizeFall" aria-live="polite"></div>'
}
function hintRow(i){
 const item=assess(a).rows[i],text=String(a[i]||'').trim(),why=a[10][i].trim()
 const norm=s=>String(s||'').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase()
 const same=town.list.some(g=>!g.mine&&[text,why].some(v=>norm(v).length>=13&&[...g.a.slice(0,5),...(g.a[10]||[])].some(t=>norm(t)===norm(v))))
 if(item.rude)return '친구들이 함께 읽는 글이야. 친구가 읽어도 괜찮은 말로 바꿔 볼까?'
 if(item.laugh)return 'ㅋㅋ, ㅎㅎ 같은 웃음 표시는 빼고 네 말로 적어 볼까?'
 if(same||item.repeat)return '비슷한 문장이 있네. 너에게만 있었던 장면을 한 가지 떠올려 볼까?'
 if(!text||!why)return '먼저 떠오른 말과 그 이유를 한 줄씩 적어 볼까?'
 if(item.bad)return '괜찮아, 천천히 생각해 보자. 최근에 기억나는 일부터 네 말로 적어 볼까?'
 if(item.short)return ['그때 가장 즐거웠던 순간은 언제였어?','그게 중요하다고 느낀 날이 있었어?','그곳이나 물건에 담긴 추억이 있어?','그런 성격이 드러난 순간을 떠올려 볼까?','어떤 경험 때문에 그 일이 궁금해졌어?'][i]
 return ''
}
function writingHelp(){
 const msg=hintRow(step)
 if(!msg)return false
 const r=assess(a).rows[step]
 // 진심이지만 짧은 답("가족 / 그냥요")에 갇히지 않게: 같은 문항에서 두 번 막히면 물방울 없이 넘어갈 수 있음. 욕설·웃음 표시는 계속 막음.
 stuckTries[step]=(stuckTries[step]||0)+1
 const letGo=!r.bad||(!r.rude&&!r.laugh&&stuckTries[step]>=3)
 box('<div class="encourage">🌱</div><h2>조금만 더 생각해 볼까?</h2><p>'+msg+'</p><div class="row">'+btn('조금 더 쓸래',"closeBox();document.getElementById('"+r.field+"').focus()" ,'green')+(letGo?btn(r.bad?'이대로 낼게 (물방울 없이)':'내 생각은 이대로 좋아','closeBox();next(true)'):'')+'</div>'+(r.bad&&letGo?'<small>막히면 선생님께 손을 들어 도움을 받아도 좋아.</small>':''))
 return true
}
function progressDew(animate=false){
 const {total,rows}=dewTrial?{total:6}:assess(a),tier=levels.filter(x=>x<=total).length
 let el=$('#bloomText');if(!el)return
 el.textContent='내 물방울 '+dewPrice(balance())
 $('#bloomMeter').value=total
 $('#bloomHint').textContent=['씨앗','새싹','꽃봉오리','활짝 핀 정원'][tier]+' · 누적 '+total+'/15'
 try{World.grow(total,purse())}catch(err){console.warn(err)}
 showDew($('.vista'))
 clearTimeout(fallTimer)
 if(total<lastDew||!animate){$('#prizeFall').innerHTML='';lastDew=total}
 if(animate&&total>lastDew){

 fallTimer=setTimeout(()=>{
 if(mode!=='edit'||!$('#prizeFall')||total!==assess(a).total)return
 $('#prizeFall').innerHTML='<div class="fall">💧<strong>+'+(total-lastDew)+'방울</strong></div>'
 lastDew=total
 },420)
 }
 let feed=$('#writingHint')
 if(feed)feed.textContent=rows[step].points===3?'경험과 이유가 잘 보여! 이 질문에서 3방울을 모았어.':rows[step].points?'💧 '+rows[step].points+' / 3 · 언제, 왜 그랬는지도 떠올려 봐.':''
 clearTimeout(quietTimer)
 if(animate)quietTimer=setTimeout(()=>{
 if(mode==='edit'&&feed&&a[step]&&(a[10][step]||rows[step].bad))feed.textContent=hintRow(step)||feed.textContent
 },1250)
}
function classGoal(){return town.goal||Math.ceil(town.cap*.6)}
function classButton(){
 return btn('🌱 반 목표 '+Math.min(town.list.length,classGoal())+'/'+classGoal()+' · 선물함 '+(town.gifts||[]).filter(x=>!x.sent).length,'giftBox()','goalButton')
}
function giftBox(id){
 const g=town.list.find(x=>x.id===id),open=town.list.length>=classGoal()
 let gifts=town.gifts||[],inbox=gifts.filter(x=>!x.sent)
 const sent=gifts.find(x=>x.sent&&x.target===id)
 let content=!open?'정원 '+(classGoal()-town.list.length)+'개가 더 피면 선물을 주고받을 수 있어!':teacher?'목표 달성! 완성한 친구끼리 선물을 보낼 수 있어.':!mine()?'내 정원을 완성하면 친구에게 선물을 보낼 수 있어.':g&&!g.mine?(sent?'이미 '+presents[sent.kind]+' 선물을 보냈어.':'<b>'+esc(g.name)+'에게 보낼 선물</b><div class="tryList">'+presents.map((s,i)=>btn(s,"giveGift('"+g.id+"',"+i+")")).join('')+'</div>한 친구에게 한 번만 보낼 수 있어.'):'친구 정원에서 선물하기를 눌러 봐.'
 box('<h2>우리 반 꽃피우기</h2><p>완성한 정원 '+town.list.length+'개 · 목표 '+classGoal()+'개</p><progress max="'+classGoal()+'" value="'+Math.min(classGoal(),town.list.length)+'"></progress><div class="giftCopy">'+content+'</div>'+(!teacher?'<h3>내가 받은 선물</h3><div class="readback">'+(inbox.map(d=>'<div>'+presents[d.kind]+' · '+esc(d.sender)+'에게서</div>').join('')||'아직 도착한 선물이 없어.')+'</div>':'')+btn('닫기','closeBox()','green'))
}
async function giveGift(target,kind){
 if(busy||!mine()||mine().id===target||town.list.length<classGoal())return
 busy=true;req++
 try{
 if(demo){town.gifts??=[];if(!town.gifts.some(x=>x.target===target))town.gifts.push({sent:1,target,kind});localStorage.setItem(saveKey+'-gifts',JSON.stringify(town.gifts))}
 else town=await api('gift',{target,kind})
 closeBox();note('선물을 보냈어! '+presents[kind])
 }catch(e){note(e.message)}finally{busy=false}
}
function queuePulse(){clearTimeout(syncDelay);syncDelay=setTimeout(pulse,750)}
async function pulse(){
 if(syncing||teacher||demo||!town.enabled||!nicknameOK()||document.hidden||mine())return
 syncing=true
 try{
 let rows=assess(a).rows
 const out=await api('pulse',{name:nick,stage:mode==='edit'||mode==='waiting'?step:mode==='studio'?5:6,lengths:rows.map(r=>r.len),flags:rows.reduce((v,r,i)=>r.bad&&(a[i]||r.len)?v|(1<<i):v,0)})
 if(out.finishedCount>town.list.length&&mode==='edit'){
 const updated=await api('list')
 if(mode==='edit'&&!mine()&&updated.list.length>=town.list.length)town=updated
 }
 if(out.ping&&out.ping!==localStorage.getItem(saveKey+'-ping')&&!mine()){
 let el=$('#teacherPing')
 if(!el){el=document.createElement('aside');el.id='teacherPing';el.setAttribute('role','alert');document.body.append(el)}
 el.innerHTML='<b>🌱 선생님과 다시 생각해 보기</b><p>'+(out.question+1)+'번 '+stageNames[out.question]+'에서 언제 그랬는지 한 장면만 더 떠올려 볼까?</p>'+btn('다시 생각해 보기','rethink('+out.question+')','green')+btn('확인했어요','this.parentElement.remove()')
 localStorage.setItem(saveKey+'-ping',out.ping)
 }
 }catch{if($('#pulseState'))$('#pulseState').textContent='연결 확인 중'}finally{syncing=false}
}
function rethink(i){
 $('#teacherPing')?.remove()
 if(mine())return
 if(inClass()&&(!accepted(i)&&i>step))return note('지금 질문부터 제출해 줘.');turnSeq++;closeBox();step=i;edit();$('#because').focus()
}
function board(){
 if(!teacher||!town.canReview)return
 box('<h2>우리 반 실시간 현황</h2>'+btn('문항별 답변과 수업 진행','lessonDesk()','green')+'<p id="boardState">불러오는 중…</p><small>주황색은 이유가 8자 미만이거나 반복 표현이 있는 문항이에요. 숫자는 공백을 제외한 글자 수예요. 문항 버튼을 누르면 그 학생에게 ‘다시 생각해 보기’가 바로 전송돼요.</small><div id="boardRows"></div>'+btn('닫기','closeBox()'))
 clearInterval(boardTimer);refreshBoard();boardTimer=setInterval(refreshBoard,5000)
}
async function refreshBoard(){
 let el=$('#boardRows')
 if(!el){clearInterval(boardTimer);return}
 if(document.hidden)return
 try{
 let {rows,now}=await api('board');if(!el.isConnected)return
 $('#boardState').textContent='참여 '+rows.length+'명 · 완성 '+rows.filter(r=>r.stage===7).length+'명 · 5초마다 갱신'
 el.innerHTML=rows.map(r=>{
 let sizes=JSON.parse(r.lengths)
 let questions=sizes.map((n,i)=>{
 let started=n>0||i<r.stage&&r.stage!==6||(r.flags&(1<<i))
 if(!started&&i!==r.stage)return ''
 let weak=started&&(n<8||(r.flags&(1<<i)))
 return btn((i+1)+'번 '+n+'자',"askAgain('"+r.id+"',"+i+")",weak?'weak':'')
 }).join('')
 return '<article><b>'+esc(r.nickname)+'</b> · '+(r.stage<5?(r.stage+1)+'/5 ':'')+stageNames[r.stage]+(r.stage<7&&now-r.stamp>30000?' · 연결 확인 필요':'')+'<div>'+questions+'</div></article>'
 }).join('')||'<p>학생이 별명을 쓰면 여기에 나타나요.</p>'
 }catch{if(el.isConnected)$('#boardState').textContent='잠시 후 다시 연결할게요.'}
}
async function askAgain(target,question){
 try{await api('nudge',{target,question});note((question+1)+'번 다시 생각해 보기를 보냈어요.')}catch(e){note(e.message)}
}
