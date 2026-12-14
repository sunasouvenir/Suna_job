const gameTitles=['직업 스무고개','누구의 꿈일까요?','우리 반을 맞혀 봐','이 직업에 필요한 마음']
let fest={},lastRound='',offsetMs=0,festSeq=0,festTimer,festMenu,festKind=0,festPaused=false,festSending=false
const lead=()=>teacher&&town.canReview
function festLayer(html){
 let e=$('#festival')
 if(!e){e=document.createElement('div');e.id='festival';document.body.append(e)}
 if(e.dataset.html!==html){
 const y=e.scrollTop
 e.innerHTML=html;e.dataset.html=html;e.scrollTop=y
 }
}
function festivalBar(){
 const el=$('#eventTools')
 if(!el)return
 const html=fest.open?btn('✦ 히든 게임', 'gamesHome()','green')+btn('⛲ 우리 반 광장','openSquare()'):''
 if(el.innerHTML!==html&&el.dataset.live!==html){el.innerHTML=html;el.dataset.live=html}
}
function leaveFest(){
 $('#festival')?.remove();festMenu=null;festPaused=false
 if(fest.id&&fest.done)lastRound=fest.id
}
async function pollGame(){
 clearTimeout(festTimer)
 try{
 if(!document.hidden&&!festSending){
 const id=++festSeq,start=Date.now(),data=await api('festival',{active:!!fest.id})
 if(id===festSeq)applyFest(data,start)
 }
 }catch{if($('#gameClock'))$('#gameClock').textContent='다시 연결 중'}
 finally{clearTimeout(festTimer);const delay=fest.id&&!fest.done?Math.max(120,Math.min(1150,5000-((gameTime()+5000)%5000)+20)):fest.id&&fest.kind===3?1700:3000
 festTimer=setTimeout(pollGame,delay)}
}
function applyFest(d,start){
 if(together()&&town.phase===5&&d.id)finishStars()
 const prev=fest
 fest=d;offsetMs=d.now-(start+Date.now())/2;festivalBar()
 if(!d.open)return
 if(!prev.open){
 loadSquare()
 if(!together()&&!localStorage[saveKey+'-unlock']){
 localStorage[saveKey+'-unlock']='1'
 let e=document.createElement('div');e.className='unlocked';e.setAttribute('role','status')
 e.innerHTML='<b>✦ 히든 게임이 열렸어요!</b><br>반 목표 달성 · 우리 반 광장도 열렸어요.<br>'+(lead()?btn('게임 고르기','this.parentElement.remove();gamesHome()','green'):'선생님이 시작하면 함께 만나요.')+btn('확인','this.parentElement.remove()')
 document.body.append(e);setTimeout(()=>e.remove(),8500)
 }}
 if(!d.id){if(prev.id&&!festMenu)leaveFest();return}
 if(prev.id!==d.id){
 if(!d.done)$('#ballot')?.close?.()
 $('.unlocked')?.remove();festMenu=null;festPaused=false
 if(d.done&&d.now-d.started>22500)lastRound=d.id
 }
 if(d.called&&(!prev.called||prev.status)&&!d.status)lastRound=''
 if(d.done&&!prev.done)loadSquare()
 if(!lead()&&d.done&&d.now-d.started>22500&&!(d.called&&!d.status)&&lastRound!==d.id&&!festPaused)leaveFest()
 if(!festMenu&&lastRound!==d.id)renderRound()
}
async function festAction(op,extra={}){
 if(festSending)return
 festSending=true;++festSeq
 try{
 const start=Date.now(),d=await api(op,{round:fest.id,...extra})
 if(d.error)throw Error(d.error)
 if(op==='launch'||op==='endGame'){festMenu=null;lastRound='';leaveFest();lastRound=''}
 if(op!=='say')applyFest(d,start)
 }catch(err){const e=$('#festError');if(e)e.textContent=err.message;else note(err.message)}
 finally{festSending=false;pollGame()}
}
async function gamesHome(menu=false){
 if(!menu&&fest.id){festPaused=true;lastRound='';renderRound();return}
 if(!lead())return note('선생님이 시작하면 자동으로 열려. 지금은 광장에서 놀자!')
 try{const data=await api('quizMenu');if(fest.id&&!fest.done)return
 festMenu=data;chooseGame(0)
 }catch(e){note(e.message)}
}
function chooseGame(k){
 festKind=k
 const m=festMenu
 const opts=[m.jobs,m.dreams.map(x=>x.job+' · '+x.why.slice(0,30)),m.counts.map(x=>x.label+' · '+x.n+'명'),m.polls][k]
 festLayer('<section class="playPaper"><small>우리 반 히든 게임　·　선생님용</small><h2>함께 할 게임을 골라 주세요</h2><div class="quizGrid">'+gameTitles.map((s,i)=>btn('0'+(i+1)+'　'+s,'chooseGame('+i+')',k===i?'green':'')).join('')+'</div><p>'+['5초마다 힌트 공개 · 빠른 정답일수록 최대 15점','별명은 표시되지 않아요. 글 속 이름과 개인 정보를 확인한 뒤 골라 주세요.','첫 답변에서 관련 단어를 센 결과예요.','정답 없이 각자 2점 · 투표 후 발표자를 고를 수 있어요.'][k]+'</p>'+(opts.length?'<select aria-label="문제 선택" id="quizSelect" onchange="previewDream()">'+opts.map((s,i)=>opt(i,s,0)).join('')+'</select><p id="dreamLine"></p>':'<p>이유를 적고 완성한 꿈이 아직 없어요.</p>')+'<p id="festError"></p><footer>'+btn('닫기','leaveFest()')+(opts.length?btn(preparing()?'별 잡기 다음 문제로 예약':'5초 후 다 같이 시작','startFest()','green'):'')+'</footer></section>')
 previewDream()
}
function previewDream(){if(festKind===1&&$('#dreamLine'))$('#dreamLine').textContent=festMenu.dreams[+$('#quizSelect').value].why}
function startFest(){
 const i=+$('#quizSelect').value
 if(preparing())return api('prepareQuiz',{kind:festKind,target:festKind===1?festMenu.dreams[i].key:i}).then(()=>{leaveFest();note('별 잡기 다음 게임을 예약했어요.');syncShow()}).catch(e=>note(e.message))
 festAction('launch',{kind:festKind,target:festKind===1?festMenu.dreams[i].key:i})
}
function gameTime(){return Date.now()+offsetMs-fest.started}
function renderRound(){
 const d=fest,elapsed=gameTime(),vote=d.kind===3
 let html='<section class="playPaper"><small>✦ '+gameTitles[d.kind]+'　·　'+esc(town.name)+'</small>'
 if(!d.options)html+='<h2>모두 준비됐나요?</h2><strong id="gameClock"></strong><p>15초 동안 한 번만 고를 수 있어요.</p>'
 else{
 html+='<div class="clockLine"><b id="gameClock"></b><b>'+d.count+'명 참여</b></div><h2>'+esc(d.prompt)+'</h2>'
 if(d.kind===0)html+='<ol>'+d.hints.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'
 html+='<div class="quizGrid">'+d.options.map((s,i)=>{
 const right=d.done&&i===d.correct,percent=d.done?Math.round(d.totals[i]*100/Math.max(1,d.count)):0
 return btn((right?'✓ ':d.choice===i?'내 선택 · ':'')+esc(s)+(d.done?'<small>'+d.totals[i]+'명 · '+percent+'%</small>':''),"festAction('pick',{choice:"+i+"})",right?'correct':d.choice===i?'chosen':'',(d.done||lead()||d.choice!=null||elapsed>=15000?'disabled ':'')+'style="--pct:'+percent+'%"')
 }).join('')+'</div>'
 if(!d.done)html+='<p>'+(lead()?'학생 기기에서 답을 골라 주세요.':d.choice==null?(vote?'나에게 중요한 가치를 하나 골라 봐.':'먼저 맞힐수록 점수가 높아져!'):'제출 완료! 잠시 후 함께 확인해요.')+'</p>'
 else{
 html+='<p>'+(vote?'정답은 없어요. 그 마음이 왜 필요할까요?':'정답은 <b>'+esc(d.options[d.correct])+'</b>')+(d.points!=null?'　내 점수 +'+d.points:'')+'</p>'
 if(d.called)html+='<div class="callout"><b>선생님이 나를 초대했어요!</b><p>'+esc(d.options[d.choice])+'을(를) 고른 이유를 들려줄래요?</p>'+(d.status?d.status==='yes'?'이제 내 차례예요.':'이번에는 듣기로 했어요.':btn('내가 이야기해 볼게요', "festAction('say',{choice:'yes'})",'green')+btn('이번엔 들을게요',"festAction('say',{choice:'pass'})"))+'</div>'
 if(lead()&&vote){
 const speaker=d.roster.find(v=>v.id===d.speaker)
 html+='<details id="speakerList" '+($('#speakerList')?.open?'open':'')+'><summary>발표자 지정 · 별명 보기</summary>'+d.roster.map(v=>btn(esc(v.nickname)+' · '+esc(d.options[v.choice]),"festAction('spot',{target:'"+v.id+"'})",v.id===d.speaker?'green':'')).join('')+'</details>'+(speaker?'<p>'+esc(speaker.nickname)+' · '+(d.status==='yes'?'발표할게요':d.status==='pass'?'이번엔 들을게요':'초대했어요')+'</p>':'')
 }
 html+='<footer>'+(lead()?btn('모두 마을로',"festAction('endGame')")+btn('다음 라운드','gamesHome(true)','green',elapsed>=20000?'':'disabled'):btn('돌아가기','leaveFest()','green'))+'</footer>'
 }}
 festLayer(html+'<div id="festError"></div></section>');tickGame()
}
function tickGame(){
 const el=$('#gameClock');if(!el||!fest.id)return
 const t=gameTime()
 el.textContent=fest.done?'결과 공개':!fest.options?Math.max(0,Math.ceil(-t/1000))+'초 후 시작':Math.max(0,Math.ceil((15000-t)/1000))+'초'
 if(t>=15000&&!fest.done)document.querySelectorAll('#festival .quizGrid button').forEach(b=>b.disabled=true)
}
let squareBusy=false,squareData=null,squareSeq=0,selectedDisplay=-1,placeObserver
function squareItem(g,piece){return piece<0?[-piece,0,0,20,0]:g?.a[5][piece]}
function squareScene(){
 if(!squareData||!fest.open)return null
 return {level:squareData.level,poll:squareData.poll,stars:squareData.stars,items:squareData.places.map(v=>({...v,row:squareItem(town.list.find(g=>g.id===v.garden),v.piece)}))}
}
async function loadSquare(op='plaza',params={}){
 if(!fest.open||document.hidden||op==='plaza'&&squareBusy)return
 if(op!=='plaza')squareBusy=true
 const id=++squareSeq
 try{
 const d=await api(op,params)
 if(id!==squareSeq)return
 if(town.list.length<d.n){const t=await api('list');if(id!==squareSeq)return;town=t}
 const changed=JSON.stringify(d.earned)!==JSON.stringify(squareData?.earned)||d.stars!==squareData?.stars||JSON.stringify(d.poll)!==JSON.stringify(squareData?.poll)||JSON.stringify(squareData?.places)!==JSON.stringify(d.places)||d.level!==squareData?.level||d.n!==squareData?.n
 if(d.stars>(squareData?.stars||0)&&['town','plaza'].includes(mode))note('정원이 완성돼 광장에 황금별이 떴어!')
 squareData=d
 if(op!=='plaza'){selectedDisplay=-1;closeBox();note(op==='putPiece'?'우리 반 광장에 놓았어!':'광장에서 장식을 치웠어요.')}
 if(mode==='plaza')drawSquare(changed||op!=='plaza')
 else if(mode==='town'&&changed){if($('#mapScene'))World.setup($('#mapScene'),'atlas',villagePlots(),{plaza:squareScene()});else if(!$('#reel'))village(true)}
 }catch(e){if(op!=='plaza'||mode==='plaza')note(e.message)}finally{if(op!=='plaza')squareBusy=false}
}
function openSquare(){
 if(!squareData){loadSquare().then(()=>{if(squareData)openSquare()});return}
 mode='plaza';selectedDisplay=-1
 root.innerHTML='<div id="courtyard"><div class="sqHead">'+btn('← 마을','exitSquare()')+'<div id="sqTitle"></div>'+btn(lead()||together()||!mine()?'투표 결과':'광장 투표','openBallot()')+btn('성장 기록','squareStats()')+'</div><div class="space" id="squareWorld"></div><div id="sqTray"></div></div>'
 placeObserver?.disconnect()
 placeObserver=new ResizeObserver(()=>{if(mode==='plaza'){World.resize();squareTargets()}})
 placeObserver.observe($('#squareWorld'));drawSquare(true);loadSquare()
}
function exitSquare(){placeObserver?.disconnect();village()}
function squareStats(){
 const d=squareData
 box('<h2>우리 반이 키운 광장</h2>'+squareVote.report(d.poll)+'<p>✦ 황금별 '+(d.stars||0)+'개 · 완성한 정원마다 별이 하나씩 떠요.</p><p>정원 글쓰기 '+d.writing+'점 ＋ 히든 게임 '+d.play+'점</p><p>1단계 · 반 목표를 채우면 우리 반 조형물이 나타나요.<br>2단계 · '+d.goal*10+'점에 꽃나무가 자라요.<br>3단계 · '+d.goal*16+'점에 황금 전구가 켜져요.</p><p>완성한 정원의 물방울과 퀴즈 점수가 쌓여요. 마음 투표는 참여하면 2점이에요.</p>'+btn('닫기','closeBox()','green'))
}
function drawSquare(rebuild){
 const el=$('#squareWorld'),d=squareData
 if(!el)return
 $('#sqTitle').innerHTML='<b>'+esc(town.name)+' · '+['숲의 뜰','물빛 분수','꽃의 정원','별의 신전'][squareVote.plan(d.poll).main]+' · '+d.level+'단계</b><br>'+d.score+'점　·　장식 '+d.places.length+'개'
 if(rebuild){el.innerHTML='';World.setup(el,'plaza',[],{plaza:squareScene()})}
 const choices=(d.earned||[]).map(n=>({row:[n],i:-n}))
 const message=lead()?'장식을 누르면 만든 친구를 확인하거나 삭제할 수 있어요.':!mine()?'내 정원을 완성하면 장식을 놓을 수 있어.':!choices.length?'정원에 전시할 소품이 없어. 친구들이 만든 광장을 구경해 봐.':selectedDisplay===-1?'내가 얻은 보물 하나를 골라 봐. 전시해도 내 보물함에 남아.':'빈 곳의 ＋를 누르면 내 장식이 그 자리로 이동해.'
 if(rebuild||!$('#sqTray').innerHTML)$('#sqTray').innerHTML='<div>'+message+'</div><div class="sqItems">'+choices.map(({row,i})=>btn(World.thumb(row[0])+"<small>"+(row[0]>=101?"꿈 완성":row[0]>=98?"친구 선물":"글쓰기")+"</small><br>"+(labels[row[0]]||prizes[row[0]-95]||'소품'),'chooseDisplay('+i+')',selectedDisplay===i?'green':'')).join('')+'</div>'
 if(rebuild)squareTargets()
}
function chooseDisplay(i){selectedDisplay=i;$('#sqTray').innerHTML='';drawSquare(false);squareTargets()}
function squareTargets(){
 const el=$('#squareWorld');if(!el)return
 el.querySelectorAll('.sqDot').forEach(e=>e.remove())
 const scale=Math.min(el.clientWidth/31,el.clientHeight/27)
 for(let i=0;i<40;i++){
 const place=squareData.places.find(p=>p.slot===i)
 if(!place&&selectedDisplay===-1)continue
 const [x,z,y]=World.squarePoint(i),e=document.createElement('button')
 e.className='sqDot'+(place?' occupied':'');e.textContent=place?'':'＋'
 e.style.cssText='left:'+(el.clientWidth/2+x*scale)+'px;top:'+(el.clientHeight/2+((z+3.32)*Math.sin(.68)-(y+(selectedDisplay===-1&&place?1:.48))*Math.cos(.68))*scale)+'px;width:'+scale*1.76+'px;height:'+scale*1.76+'px'
 e.setAttribute('aria-label',i+1+'번 '+(place?'장식 보기':'놓기'))
 e.onclick=()=>displaySlot(i);el.append(e)
 }
}
function displaySlot(slot){
 const v=squareData.places.find(p=>p.slot===slot)
 if(squareBusy)return
 if(!v)return loadSquare('putPiece',{slot,piece:selectedDisplay})
 const g=town.list.find(g=>g.id===v.garden)
 if(!g)return loadSquare()
 const n=squareItem(g,v.piece)[0]
 box('<h2>'+esc(g.name)+'의 '+esc(labels[n]||prizes[n-95]||'장식')+'</h2>'+World.thumb(n)+'<p>개인 정원은 그대로 유지돼요.</p>'+(g.mine||lead()?btn('광장에서 삭제',"loadSquare('removePiece',{slot:"+slot+",target:'"+g.id+"'})"):'')+(g.mine&&selectedDisplay!==-1?btn('이 장식으로 교체',"displayReplace("+slot+")",'green'):'')+btn('닫기','closeBox()'))
}
function displayReplace(slot){loadSquare('putPiece',{slot,piece:selectedDisplay})}

async function openBallot(){
 try{
 const d=await api('plazaPoll')
 squareVote.open(d,async ballot=>{
 const result=await api('votePlaza',{ballot})
 localStorage.setItem(saveKey+'-voted','1')
 if(fest.open)loadSquare()
 return result
 },together()||lead()||(!mine()&&mode!=='studio'))
 }catch(e){note(e.message)}
}
function promptVote(){
 if(demo||teacher||together()||localStorage.getItem(saveKey+'-voted'))return
 setTimeout(()=>{
 if(mode!=='studio'||$('#festival')||$('.modal')||$('#ballot')||localStorage.getItem(saveKey+'-voted'))return
 const b=document.createElement('button')
 b.className='toast';b.textContent='우리 반 광장에 의견을 낼 수 있어! 어떤 느낌을 원해?  ›'
 b.style.cssText='pointer-events:auto;white-space:normal;max-width:86vw'
 b.onclick=()=>{b.remove();openBallot()}
 $('.studio')?.append(b);setTimeout(()=>b.remove(),9000)
 },4600)
}
