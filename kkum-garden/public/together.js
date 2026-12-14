// All students follow the room's server-side question number, including after a reload.
let roundState=null,turnSeq=0,liveQuestion=-1,deskData=null,deskTimer=0,deskSeq=0,deskFilter='',projecting=false,privateNames=false
const together=()=>!demo&&town.phase!=null
const inClass=()=>together()&&!teacher&&!mine()
const signals=['🙌 나도 그래','💭 궁금해','✨ 새로워']
const discussions=['비슷한 활동을 좋아해도 즐거운 순간은 어떻게 다를까?','두 가지가 모두 소중할 때 무엇을 먼저 선택할까?','같은 물건이 두 사람에게 다르게 다가오는 이유는 뭘까?','이 성격은 어떤 상황에서 강점이 될까?','이 꿈과 전혀 다른 일에서도 같은 가치를 실천할 수 있을까?']
const promptNames=['좋아하는 것','소중한 가치','장소·물건','나의 성격','나의 꿈']
function accepted(i){return roundState?.mine?.find(x=>x.q===i)}
function changedAnswer(i){
 const old=accepted(i)
 return !old||a[i]!==old.reply||a[10][i]!==old.why
}
function followRound(data,initial=false){
 if(!data||data.phase==null||mine()||teacher)return
 roundState=data;town.phase=data.phase
 for(const r of data.mine){
 nick=r.nickname
 if(initial&&(!a[r.q]||!a[10][r.q])||!initial&&r.q===step){a[r.q]=r.reply;a[10][r.q]=r.why}
 }
 let missing=Array.from({length:5},(_,i)=>i).find(i=>changedAnswer(i))
 if(missing!==undefined&&missing<=data.phase){
 step=missing;edit();return
 }
 if(data.phase===5){
 step=4;cat=houseRow()?0:2;save();welcomeGarden();return
 }
 step=data.phase;waitForClass()
}
async function joinRound(){
 const id=++turnSeq
 try{let d=await api('clock');if(id===turnSeq)followRound(d,true)}
 catch(e){box('<h2>수업에 다시 연결할게.</h2><p>'+esc(e.message)+'</p>'+btn('다시 연결','closeBox();joinRound()','green'))}
}
async function handIn(vote){
 if(busy)return
 const q=step,id=++turnSeq
 busy=true;save()
 let submit=$('#handIn')
 if(submit){submit.disabled=true;submit.textContent='제출 중…'}
 for(let e of document.querySelectorAll('.story textarea,.story input,.story button'))e.disabled=true
 try{
 let d=await api('answer',{vote,name:nick,question:q,reply:a[q],why:a[10][q]})
 if(id===turnSeq){followRound(d);if(d.phase>q)note((q+1)+'번 제출 완료!')}
 }catch(e){note(e.message)}finally{
 busy=false
 if(submit?.isConnected){
 for(let e of document.querySelectorAll('.story textarea,.story input,.story button'))e.disabled=false
 submit.textContent='제출하기'
 }}
}
function votes(card,canVote=false){
 return '<div class="signals">'+signals.map((s,i)=>{
 let v=card.votes.find(x=>x.kind===i)
 return canVote?btn(s+' '+(v?.n||0),'sendVoice('+i+')',v?.own?'green':''):'<span>'+s+' '+(v?.n||0)+'</span>'
 }).join('')+'</div>'
}
function spotlight(card,canVote=false){
 return '<article class="spot"><small>함께 읽는 익명 답변</small><h2>'+esc(card.reply)+'</h2>'+(card.why?'<p><b>이유</b> '+esc(card.why)+'</p>':'<p>이 친구가 이렇게 쓴 이유는 뭘까?</p>')+votes(card,canVote)+'</article>'
}
function waitForClass(){
 mode='waiting';save();queuePulse()
 root.innerHTML=head()+'<div class="writing growPage"><div class="space vista"></div>'+scoreBanner()+'<section class="paper story waiting"><div class="step">'+(step+1)+' / 5 · '+promptNames[step]+' 제출 완료</div><h1>친구들의 생각을 모으고 있어.</h1><div id="sharedTurn"></div><small id="linkStatus">선생님이 다음 활동을 열면 자동으로 넘어가.</small><div class="row">'+btn('내 답 다시 보기','reviewMine()')+btn('연결 확인','refreshWaiting()')+'</div></section></div>'
 World.setup($('.vista'),'intro',[],{keep:true});progressDew()
 if(typeof ResizeObserver!=='undefined'){growObserver?.disconnect();growObserver=new ResizeObserver(()=>{if(mode==='waiting')World.resize()});growObserver.observe($('.vista'))}
 showWaiting()
}
function reviewMine(){
 let r=accepted(step);if(!r)return
 box('<h2>내가 쓴 이야기</h2><p>'+esc(r.reply)+'</p><p>'+esc(r.why)+'</p>'+btn('수정하기','closeBox();turnSeq++;edit()')+btn('닫기','closeBox()','green'))
}
function showWaiting(){
 let e=$('#sharedTurn'),d=roundState
 if(!e||!d)return
 let html='<div class="roundCount">제출 '+d.submitted+'명 · 참여 '+d.joined+'명</div><progress max="'+Math.max(1,d.joined)+'" value="'+d.submitted+'"></progress>'+(d.card?spotlight(d.card,true):'<p>'+discussions[step]+'</p>')
 if(e.dataset.content!==html){e.innerHTML=html;e.dataset.content=html}
}
async function refreshWaiting(){
 if(mode!=='waiting'||document.hidden||busy)return
 let id=++turnSeq
 try{
 const d=await api('clock')
 if(mode!=='waiting'||id!==turnSeq)return
 if(d.phase!==step){closeBox();followRound(d);return}
 roundState=d;showWaiting()
 $('#linkStatus').textContent='선생님이 다음 활동을 열면 자동으로 넘어가.'
 }catch{if($('#linkStatus'))$('#linkStatus').textContent='연결을 확인 중이야. 제출한 답은 저장돼 있어.'}
}
async function sendVoice(kind){
 if(busy||!roundState?.card)return
 busy=true;turnSeq++
 try{let d=await api('voice',{target:roundState.card.id,kind})
 if(mode==='waiting'){if(d.phase!==step)followRound(d);else{roundState=d;showWaiting()}}
 }catch(e){note(e.message)}finally{busy=false}
}
const motifs=[
 ['그림·미술',/그림|그리기|그리는|미술|웹툰|만화|디자인|일러스트/],['운동',/운동|스포츠|체육|축구|농구|야구|배드민턴|수영|달리기/],['음악',/노래|음악|악기|가수|피아노|작곡/],['게임',/게임|게이머/],['동물',/동물|강아지|반려|고양이|수의사/],['독서·글쓰기',/독서|책읽|글쓰|소설|작가/],['요리',/요리|베이킹|제빵|음식/],['만들기',/만들기|만드는|조립|공예|도예|도자기/],
 ['친구·우정',/친구|우정/],['가족',/가족|부모님|엄마|아빠/],['배려·도움',/배려|돕는|도움|도와|돌보|존중/],['자유',/자유/],['행복·즐거움',/행복|즐거움|즐겁|재미/],['건강',/건강/],['성장·도전',/도전|성장|노력|발전/],['믿음·정직',/정직|믿음|신뢰|솔직/],['돈·안정',/안정|경제|돈/],
 ['집·내 방',/우리집|내방|집에서|집이|^집$/],['학교',/학교|교실/],['자연',/자연|공원|나무|꽃|숲|바다|하늘/],['조용·차분',/조용|차분|내향/],['활발·긍정',/활발|긍정|외향|밝은/],['꼼꼼함',/꼼꼼|세심|신중/],['공감',/공감|경청|들어주|다정/],['과학·기술',/과학|개발자|코딩|컴퓨터|로봇|인공지능|AI/i],['의료',/간호|병원|의료|(?<!수)의사/],['교육',/교사|선생님|교육|가르치/]
]
function themes(rows){
 const groups=new Map()
 for(let r of rows){
 const plain=r.reply.normalize('NFC').replace(/\s+/g,'')
 let labels=motifs.filter(([,re])=>re.test(plain)).map(([s])=>s)
 const short=plain.replace(/[.!?。~]+$/,'').replace(/(이에요|입니다|예요|이요|이야|입니다만|을좋아해요|를좋아해요|하기|이되고싶어요|가되고싶어요|되고싶어요|입니다)$/,'')
 if(short.length>0&&short.length<=12&&!labels.some(l=>l.includes(short)))labels.push(short)
 for(let word of r.reply.normalize('NFC').match(/[가-힣a-zA-Z]{2,}/g)||[]){
 const stem=word.replace(/(에서|에게|하고|이랑|처럼|으로|이에요|입니다|예요|을|를|은|는|가|이|과|와|도|에)$/,'')
 if(stem.length>=2&&!/^(저는|나는|제가|내가|정말|너무|가장|자주|좋아|해요|있어|없어|하는|하고|싶어|것이|때문|많이|시간|같이|함께|좋은|있는|소중|생각|중요|하는것|나의|같아|그냥)/.test(stem)&&!labels.includes(stem))labels.push(stem)
 }
 for(let label of new Set(labels)){if(!groups.has(label))groups.set(label,[]);groups.get(label).push(r)}
 }
 const seen=new Set()
 return [...groups].filter(([,v])=>v.length>=2).sort((a,b)=>b[1].length-a[1].length).filter(([,v])=>{let ids=v.map(r=>r.id).join();if(seen.has(ids))return false;seen.add(ids);return true}).slice(0,20)
}
function lessonDesk(){
 if(!teacher||!town.canReview)return
 if(town.phase==null){
 box('<h2>함께 진행하기</h2>'+(town.list.length?'<p>완성한 정원이 있는 반은 기존 진행 방식을 유지해요. 새 반에서 함께 진행할 수 있어요.</p>':'<p>이 반도 1번부터 함께 제출할 수 있어요. 이미 접속한 학생에게는 새로고침을 안내해 주세요. 시작하면 이 반은 계속 한 문항씩 함께 진행해요.</p>'+btn('함께 시작','beginClass()','green'))+btn('닫기','closeBox()'));return
 }
 cinema=false;atlasFocus=null;atlasLive=false;privateNames=false;projecting=false;deskData=null;liveQuestion=-1;deskFilter=''
 box('<div id="desk"><p>답변을 모으고 있어요…</p></div>')
 clearInterval(deskTimer);refreshDesk();deskTimer=setInterval(refreshDesk,3200)
}
async function beginClass(){
 try{await api('startTogether');town.phase=0;lessonDesk()}catch(e){note(e.message)}
}
async function refreshDesk(){
 const el=$('#desk')
 if(!el){clearInterval(deskTimer);return}
 if(document.hidden)return
 let id=++deskSeq
 try{
 const [d,poll]=await Promise.all([api('showReplies',{question:liveQuestion}),api('plazaPoll').catch(()=>null)])
 if(id!==deskSeq||!el.isConnected)return
 if(poll)latestPoll=poll
 if(projecting&&!cinema&&!atlasLive&&deskData?.q===d.q)d.rows=deskData.rows
 deskData=d;town.phase=d.phase;paintDesk()
 }catch{delete el.dataset.view;if(el.isConnected&&!$('#mapScene')&&!$('#reel'))el.innerHTML='<p>연결을 다시 확인하고 있어요.</p>'+btn('다시 확인','refreshDesk()')+btn('닫기','closeBox()')}
}
function chooseRound(q){liveQuestion=q;deskFilter='';privateNames=false;projecting=false;refreshDesk()}
function toggleStage(){
 projecting=!projecting;cinema=projecting;privateNames=false;deskFilter='';atlasLive=false;atlasFocus=null
 paintDesk();if(!projecting)refreshDesk()
}
// 발표 제외 목록은 선생님 기기에 저장해서 새로고침해도 유지
// (saveKey는 game.js에서 나중에 정의되므로 처음 쓸 때 불러옴)
const skippedCards=new Set()
let skipsLoaded=false
function loadSkips(){
 if(skipsLoaded)return;skipsLoaded=true
 try{JSON.parse(localStorage.getItem(saveKey+'-skipped')||'[]').forEach(id=>skippedCards.add(id))}catch{}
}
function skipCard(id){
 loadSkips()
 if(skippedCards.has(id))skippedCards.delete(id);else skippedCards.add(id)
 try{localStorage.setItem(saveKey+'-skipped',JSON.stringify([...skippedCards]))}catch{}
 deskFilter='';paintDesk()
}
function eligibleRows(){loadSkips();return deskData.rows.filter(r=>!skippedCards.has(r.id))}
function paintDesk(){
 loadSkips()
 const el=$('#desk'),d=deskData;if(!d||!el)return
 if(projecting&&cinema)return showReel(el,d)
 if(el.querySelector('#reel')){el.innerHTML='';delete el.dataset.view;if(!projecting)village()}
 if(projecting)return paintAtlas(el,d)
 if(el.querySelector('#mapScene')){el.innerHTML='';delete el.dataset.view;village()}
 let q=d.q,now=d.phase===q,rows=projecting?eligibleRows():d.rows,topics=themes(rows),filtered=topics.find(([v])=>v===deskFilter)?.[1]||rows
 const names=privateNames&&!projecting,canOpen=now&&d.phase<5
 let html='<div class="deskBar"><b>🌿 '+esc(town.name)+' · '+(d.phase===5?'정원 꾸미는 중':(d.phase+1)+'번 진행 중')+'</b><div>'+(!projecting?btn(names?'별명 숨기기':'선생님용 별명 보기','privateNames=!privateNames;paintDesk()'):'')+btn(projecting?'교사용으로':'마을 발표 화면','toggleStage()','green')+btn('닫기','closeBox()')+'</div></div>'
 if(!projecting)html+='<div class="lessonTabs">'+promptNames.map((t,i)=>btn((i+1)+' '+t,'chooseRound('+i+')',i===q?'green':'',i>d.phase?'disabled':'')).join('')+'</div>'
 html+='<h2>'+Q[q][1]+'</h2><div class="deskStats"><strong>제출 '+d.submitted+'명 / 참여 '+d.joined+'명</strong>　반 정원 '+town.cap+'명'+(d.joined&&d.joined===d.submitted?'　🌼 참여자 모두 제출!':'')+'</div><progress max="'+Math.max(1,d.joined)+'" value="'+d.submitted+'"></progress>'
 if(names)html+='<p>아직 작성 중　'+(d.waiting.map(r=>esc(r.nickname)).join(' · ')||'없음')+'</p>'
 if(canOpen)html+='<div class="row">'+btn('답 하나 뽑기','drawAnswer()','',filtered.some(r=>!skippedCards.has(r.id))?'':'disabled')+(d.card?btn('함께 읽기 종료','publishCard("clearCard")'.replaceAll('"','&quot;')):'')+btn(q===4?'정원 꾸미기 열기':(q+2)+'번 질문 열기','confirmNext()','green')+'</div>'
 if(d.card)html+=spotlight(d.card)+(d.card.why?'':btn('친구들에게 이유 공개',"publishCard('showReason')",'green'))
 html+='<p class="talkPrompt">'+discussions[q]+'</p>'
 html+='<h3>우리 반에서 자주 나온 이야기</h3><div class="themeRow">'+btn('전체 '+rows.length,'filterTopic(-1)',deskFilter?'':'green')+topics.map(([v,rs],i)=>btn(esc(v)+' · '+rs.length+'명','filterTopic('+i+')',v===deskFilter?'green':'')).join('')+'</div><small>'+(topics.length?'답변에 나온 주제별 인원이에요. 한 사람이 여러 주제에 포함될 수 있어요.':'같은 단어나 비슷한 주제가 두 번 나오면 여기에 모여요.')+'</small>'
 if(!projecting)html+=' <small>이름 등 개인 정보가 적힌 답은 발표 전에 제외해 주세요. 제외한 답은 이 기기에 저장돼서 새로고침해도 뽑기와 발표에서 계속 빠져요.</small>';if(projecting)html+='<p>발표 화면은 별명을 숨기고 열 때의 답 모음을 유지해요. 학생 기기에는 함께 읽는 답 하나만 보여요.</p>'
 if(!projecting||!d.card)html+='<div class="answerCards">'+filtered.map((r,i)=>'<article>'+(names?'<small>'+esc(r.nickname)+'</small>':'')+'<b>'+esc(r.reply)+'</b>'+(projecting?'<details><summary>이유 생각해 보기</summary>'+esc(r.why)+'</details>':'<p>'+esc(r.why)+'</p>')+'<div class="cardActions">'+(!projecting&&r.id!==d.card?.id?btn(skippedCards.has(r.id)?'발표에서 제외됨 · 다시 포함':'발표 제외',"skipCard('"+r.id+"')"):'')+(canOpen&&!skippedCards.has(r.id)?btn('함께 읽기' ,"publishCard('showCard','"+r.id+"')"):'')+(names&&r.person&&d.phase<5?btn('다시 생각해 보기',"askAgain('"+r.person+"',"+q+")"):'')+'</div></article>').join('')+'</div>'
 if(projecting&&!rows.length)html+='<p>발표할 답변이 없어요. 교사용으로 돌아가 새 답변을 확인해 주세요.</p>';else if(!d.rows.length)html+='<p>학생들이 제출하면 답과 이유가 여기에 나타나요.</p>'
 if(el.dataset.view!==html){let y=el.parentElement.scrollTop;el.innerHTML=html;el.dataset.view=html;el.parentElement.scrollTop=y}
}
function filterTopic(i){deskFilter=themes(projecting?eligibleRows():deskData.rows)[i]?.[0]||'';paintDesk()}
function drawAnswer(){
 const pool=themes(deskData.rows).find(([s])=>s===deskFilter)?.[1]||deskData.rows
 const fresh=pool.filter(x=>!skippedCards.has(x.id)&&x.id!==deskData.card?.id)
 if(fresh.length)publishCard('showCard',fresh[Math.floor(Math.random()*fresh.length)].id);else note('다른 답이 아직 없어요.')
}
async function publishCard(op,id=deskData.card?.id){
 try{++deskSeq;await api(op,{question:deskData.q,target:id});if(op==='showCard'){cinema=false;projecting=true;privateNames=false;atlasFocus=id;atlasImmediate=false}if(op==='clearCard')atlasFocus=null;await refreshDesk();if($('#desk'))$('#desk').parentElement.scrollTop=0}catch(e){note(e.message)}
}
// 브라우저 기본 확인 창 대신 수업 진행 화면 안에서 한 번 더 물어봄 (화면이 3.2초마다 다시 그려져도 유지)
// (수업 진행 화면·마을 발표 화면·광장 화면 어디서 눌러도 같은 확인 창. 화면이 다시 그려져도 사라지지 않게 body에 따로 띄움)
function confirmNext(){
 const d=deskData;if(!d)return
 $('#askNext')?.remove()
 const q=d.q,label=q===4?'정원 꾸미기 열기':(q+2)+'번 질문 열기'
 const el=document.createElement('div');el.id='askNext';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','다음 활동 열기 확인')
 el.innerHTML='<section class="askNext"><p><b>'+(q+1)+'번에 '+d.submitted+'명이 제출했어요.</b><br>'+(q===4?'정원 꾸미기를':'다음 질문을')+' 열까요?</p><small>아직 쓰는 친구는 제출한 뒤 따라올 수 있어요.</small><div class="row">'+btn('취소',"$('#askNext').remove()")+btn(label,'openNext('+q+')','green')+'</div></section>'
 document.body.append(el);el.querySelector('button.green').focus()
}
function openNext(q){$('#askNext')?.remove();if(q===deskData?.q)advanceRound(q)}
async function advanceRound(q){
 try{++deskSeq;await api('advance',{question:q});if(q===4){cinema=projecting=true;playFilm('movie');pollGame()}atlasFocus=null;atlasLive=false;privateNames=false;liveQuestion=-1;deskFilter='';await refreshDesk();if($('#desk'))$('#desk').parentElement.scrollTop=0}catch(e){note(e.message)}
}
