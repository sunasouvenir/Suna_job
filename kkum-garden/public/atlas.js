// The presentation and the finished gardens share the same plots and camera coordinates.
let atlasLive=false,atlasFocus=null,atlasImmediate=false
const skyColors=['#fdb526','#e95a7e','#32b8dd','#9763e7','#23bc8d','#ff743a','#6172eb','#b6cf39','#ea65c0','#36ccc7','#d28040','#ac65ad','#aaac24','#6396dd','#ce4260','#608e35','#9876c0','#49b685','#f09570','#41a0a6']
const starCache=new Map()
function atlasTopics(rows){
 const topics=themes(rows)
 const key=room+'-'+deskData.q
 if(!starCache.has(key))starCache.set(key,new Map())
 const colors=starCache.get(key),used=new Set(topics.map(([name])=>colors.get(name)))
 return topics.map(([name,rs])=>{
 if(!colors.has(name)){
 const c=skyColors.find(c=>!used.has(c))||skyColors[0]
 for(const [n,v] of colors)if(v===c)colors.delete(n)
 colors.set(name,c);used.add(c)
 }
 return {name,rs,color:colors.get(name),count:rs.length}
 })
}
function skyStar(t,legend=false){
 const k=Math.sqrt((t.count-2)/38)
 return '<i class="skyStar" aria-hidden="true" style="--star:'+t.color+';--size:'+(legend?19:19+33*k)+'px;--speed:'+(2.5-1.4*k)+'s;--glow:'+(3+8*k)+'px">★</i>'
}
function atlasSelect(id){atlasFocus=id;atlasImmediate=true;paintDesk()}
function atlasFilter(i){deskFilter=atlasTopics(eligibleRows())[i]?.name||'';paintDesk()}
function atlasScreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>note('브라우저의 전체 화면을 이용해 주세요.'))
}
function atlasReceive(){
 if(!atlasLive&&!confirm('새 답변이 검토 전에도 별명 없이 화면에 표시돼요. 실시간으로 받을까요?'))return
 atlasLive=!atlasLive;paintDesk();refreshDesk()
}
function atlasUpdate(sel,html){
 let e=$(sel);if(e.dataset.html!==html){e.innerHTML=html;e.dataset.html=html}
}
function paintAtlas(el,d){
 const rows=eligibleRows(),topics=atlasTopics(rows),grid=World.plan(town.cap),current=d.phase===d.q
 if(!el.querySelector('#mapScene')){
 delete el.dataset.view
 el.innerHTML='<div class="classAtlas"><div id="skyBar"></div><div id="plotArea"><div id="mapScene"></div><div id="mapNotes"></div></div><div id="starKey"></div><div id="bigRead"></div></div>'

 }
 const topic=topics.find(t=>t.name===deskFilter)
 if(!topic)deskFilter=''
 atlasUpdate('#skyBar','<div><small>'+esc(town.name)+'　·　'+(d.q+1)+' / 5　·　제출 '+d.submitted+'명 / 참여 '+d.joined+'명</small><h2>'+esc(Q[d.q][1])+'</h2></div><div>'+
 btn(atlasLive?'실시간 받는 중':'실시간 받기','atlasReceive()',atlasLive?'green':'')+
 (current?btn('답 뽑기','drawAnswer()','',rows.length?'':'disabled')+btn(d.q===4?'정원 열기':'다음 질문','confirmNext()','green'):'')+
 btn('광장 보기','cinema=true;paintDesk()')+btn('전체 화면','atlasScreen()')+(d.card?btn('함께 읽기 종료',"publishCard('clearCard')"):'')+btn('교사용','toggleStage()')+'</div>')
 const notes=rows.map(r=>{
 const [x,y]=grid.point(r.seat),matches=topics.filter(t=>t.rs.includes(r)),dim=topic&&!matches.includes(topic)
 if(topic&&!dim)matches.sort((a,b)=>Number(b===topic)-Number(a===topic))
 const stars=matches.slice(0,2).map(t=>skyStar(t)).join('')
 return '<button class="plotNote'+(dim?' dim':topic?' lit':'')+'" style="left:'+x+'%;top:'+y+'%;--pw:'+1190/grid.w+'%;--mh:'+960/grid.h+'cqh;--ph:'+960/grid.h+'%" title="'+esc(r.reply)+'" onclick="atlasSelect(\''+r.id+'\')"><span>'+esc(r.reply)+'</span><aside>'+stars+'</aside></button>'
 }).join('')
 atlasUpdate('#mapNotes',notes||'<div class="skyHint">'+(atlasLive?'친구들의 이야기를 기다리고 있어요':'교사용에서 답을 확인하거나 실시간 받기를 켜 주세요.')+'</div>')
 atlasUpdate('#starKey','<div>'+btn('전체 '+rows.length,'atlasFilter(-1)',topic?'':'green')+topics.map((t,i)=>btn(skyStar(t,true)+esc(t.name)+' '+t.count+'명','atlasFilter('+i+')',t===topic?'green':'')).join('')+'</div><small>'+(topic?'같은 ‘'+esc(topic.name)+'’ 이야기를 쓴 친구들의 이유도 비슷할까?':topics.length?'같은 색은 비슷한 주제예요. 친구가 많을수록 별이 커져요. 안내판을 눌러 이유를 읽어 보세요.':'두 명 이상 같은 단어나 관련된 주제를 쓰면 별이 빛나요.')+'</small>')
 const scene=$('#mapScene'),plaza=lessonPlaza(d)
 if(!scene.querySelector('canvas'))World.setup(scene,'atlas',villagePlots(),{plaza})
 else World.updateAtlasGarden(plaza)
 const r=rows.find(v=>v.id===atlasFocus),card=d.card?.id===atlasFocus?d.card:null
 if(!r&&!card){atlasUpdate('#bigRead','');return}
 const why=card&&!atlasImmediate?card.why:r?.why||card?.why
 const buttons=card?(!card.why?btn('이유 공개',"publishCard('showReason')",'green'):'')+btn('함께 읽기 종료',"publishCard('clearCard')"):current?btn('학생 기기에도 공유',"atlasShare('"+r.id+"')",'green'):''
 atlasUpdate('#bigRead','<div class="readingShade"><article><div class="topicChips">'+topics.filter(t=>t.rs.includes(r)).map(t=>'<span>'+skyStar(t,true)+esc(t.name)+' · '+t.count+'명</span>').join('')+'</div><small>'+esc(Q[d.q][1])+'</small><h2>'+esc(card?.reply||r.reply)+'</h2><p>'+esc(why||'이 친구가 이렇게 쓴 이유는 뭘까?')+'</p>'+(card?votes(card):'')+'<footer>'+buttons+btn('마을로 돌아가기','atlasSelect(null)')+'</footer></article></div>')
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&projecting&&atlasFocus)atlasSelect(null)})
async function atlasShare(id){
 const question=deskData.q
 try{
 ++deskSeq
 await api('showCard',{question,target:id})
 await api('showReason',{question,target:id})
 await refreshDesk()
 }catch(e){note(e.message)}
}
