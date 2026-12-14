const squareVote=(()=>{
const sets=[['숲과 풀','물','꽃','대리석'],['무채색','밝은 색','차가운 색','따뜻한 색','편안한 색'],['원색','파스텔톤'],['라운드형 · 화려','직선형 · 심플']]
const colors=[['#242630','#ffffff','#96979e'],['#ef2845','#ff66af','#ffafbe'],['#2559e5','#8536de','#399cf9'],['#ffbd10','#fa7019','#ffe130'],['#209142','#8cc933','#ffdb27']]
function swatch(i,t){return colors[i].map(c=>t?'#'+c.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*.45+140).toString(16)).join(''):c)}
function plan(d){
 if(!d?.n)return {mix:[.18,.5,.15,.17],main:1,colors:swatch(1,1),rounded:true}
 const wins=d.totals.map((row,i)=>{if(!row.some(Boolean))return [0,4,1,1][i];let a=row.map((_,k)=>k).filter(k=>row[k]===Math.max(...row));return a[((d.seed||0)+i)%a.length]})
 return {mix:d.totals[0].map(x=>x/d.n),main:wins[0],colors:d.totals[1].some(Boolean)?swatch(wins[1],wins[2]):['#fffbe5','#e9decb','#f7f0d3'],rounded:!wins[3],wins}
}
function report(d){
 if(!d?.n)return '<p>첫 투표를 기다리고 있어요.</p>'
 const {mix,wins}=plan(d),v=mix.map(x=>x*100),a=v.map(Math.floor)
 for(let i of [0,1,2,3].sort((i,j)=>(v[j]-a[j])-(v[i]-a[i])).slice(0,100-a.reduce((x,y)=>x+y)))a[i]++
 return '<b>'+d.n+'명 참여 · '+wins.map((x,i)=>sets[i][x]).join(' / ')+'</b><div class="ratios">'+a.map((x,i)=>'<span>'+sets[0][i]+' '+x+'%</span>').join('')+'</div>'
}
function open(d,submit,readOnly=false,done=false){
 document.querySelector('#ballot')?.remove()
 const el=document.createElement('dialog');el.id='ballot';document.body.append(el)
 const outline=k=>'<svg width="62" height="44" viewBox="0 0 64 48" aria-hidden="true" style="display:block;margin:0 auto 6px"><path fill="none" stroke="currentColor" stroke-width="2.4" d="'+(k?'M6 5H58V43H6Z M19 12H45V36H19Z':'M32 3 C42 3 41 11 49 11 A13 13 0 0 1 49 37 C41 37 42 45 32 45 C22 45 23 37 15 37 A13 13 0 0 1 15 11 C23 11 22 3 32 3Z M32 13 A11 11 0 1 1 31.99 13Z')+'"/></svg>'
 const row=i=>'<div class="opts">'+(i===3?[1,0]:sets[i].map((_,k)=>k)).map(k=>'<label><input type="radio" required name="q'+i+'" value="'+k+'" '+(d?.ballot?.[i]===k?'checked':'')+'><span>'+(i===1?'<i></i>':i===3?outline(k):'')+sets[i][k]+(i===0?'<small>'+['숲의 뜰','물빛 분수','꽃의 정원','별의 신전'][k]+'</small>':'')+'</span></label>').join('')+'</div>'
 el.innerHTML='<button class="exit" aria-label="닫기">×</button><h2>'+(done?'한 표를 보탰어!':readOnly?'우리 반 투표 결과':'어떤 광장을 만들까?')+'</h2>'+(readOnly||done?report(d)+'<p>소재는 득표율대로 섞고, 가장 많은 표를 받은 소재가 중앙을 장식해요. 동점이면 반마다 정해진 추첨 순서를 따라요.</p>'+sets.slice(1).map((r,i)=>'<p>'+r.map((s,j)=>s+' '+d.totals[i+1][j]+'표').join(' · ')+'</p>').join('')+'<button class="send">확인</button>':'<form><h3>1. 어떤 풍경을 보고 싶어?</h3>'+row(0)+'<h3>2. 포인트 색상은 두 가지를 꼭 골라 줘!</h3><p>색 계열 하나와 색조 하나를 선택해. 꽃과 깃발에만 물들어.</p>'+row(1)+row(2)+'<h3>3. 광장은 어떤 선으로 마무리할까?</h3><p>색과 장식 수는 같아. 소재가 큰 모양을 정해. 세부 윤곽은 어떻게 다듬을까?</p>'+row(3)+'<p>다시 투표하면 내 한 표만 바뀌어.</p><button class="send">우리 반 광장에 의견 보내기</button></form>')
 el.onclose=()=>el.remove();el.querySelector('.exit').onclick=()=>el.close()
 const form=el.querySelector('form')
 if(form){
 const paint=()=>el.querySelectorAll('i').forEach((e,i)=>e.innerHTML=swatch(i,+form.elements.q2.value).map(c=>'<em style="background:'+c+'"></em>').join(''))
 form.onchange=paint;paint()
 form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true
 try{const r=await submit(sets.map((_,i)=>+form.elements['q'+i].value));if(el.isConnected)open(r,submit,false,true)}
 catch(err){b.disabled=false;b.textContent=err.message+' · 다시 보내기'}}
 }else el.querySelector('.send').onclick=()=>el.close()
 el.showModal()
}
return {open,plan,report,sets,swatch}
})()
