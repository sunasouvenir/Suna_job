const dewGoods=[
 ['☁️','구름 위의 집','폭신한 구름이 집을 받쳐 하늘로 띄워 줘. 정원을 꾸밀 때 집을 고르면 그 집도 함께 떠올라.'],
 ['✨','별빛 반짝임','집과 정원 곳곳에 작은 금빛 별들이 반짝여.'],
 ['🦋','나비 산책','하늘빛, 복숭아빛 나비들이 날개를 팔랑이며 정원을 돌아다녀.'],
 ['🐠','꼬마 물고기','연못과 직접 그린 물길에 물고기가 헤엄쳐. 글쓰기 화면에서는 작은 연못이 생겨. 정원에서는 연못을 놓거나 물길을 그려 줘.'],
 ['🌸','꽃잎 소나기','살랑이는 바람을 따라 분홍 꽃잎이 천천히 내려와.'],
 ['🫧','비눗방울','오색빛 테두리의 투명한 방울이 둥실둥실 피어올라.'],
 ['🌈','비 온 뒤 무지개','정원 뒤편에 부드러운 일곱 빛깔 무지개가 걸려.']
]
const purse=()=>a[9].fx??=[]
const balance=()=>(dewTrial?6:assess(a).total)-purse().reduce((s,k)=>s+dewCosts[Math.abs(k)-1],0)
const dewPrice=n=>n<0?'💧 '+(-n)+'개 부족':'💧×'+n
let guideTimer
function dewGuide(){
 // 글을 쓰는 도중이 아니라 첫 질문 화면에 들어올 때 한 번만 보여 줌
 if(mode!=='edit'||localStorage.getItem(saveKey+'-dewSeen')||step!==0)return
 if(guideTimer)return
 guideTimer=setTimeout(()=>{
 guideTimer=null
 if(mode!=='edit'||step!==0||$('.modal')||localStorage.getItem(saveKey+'-dewSeen'))return
 box('<div class="dewIntro"><span>💧</span><h2>물방울을 모아 봐!</h2><p>내 생각과 그 이유를 <b>구체적으로</b> 적으면 물방울을 얻어요!</p><p>집 주변에서 일렁이는 방울을 눌러 선물을 골라 봐요! 🍃🤍</p>'+btn('확인','acceptDew()','green')+'</div>')
  document.querySelector('.dewIntro button')?.focus()
 },900)
}
function acceptDew(){localStorage.setItem(saveKey+'-dewSeen','1');closeBox();$('#entry')?.focus()}
function showDew(place){
 if(!place)return
 let ring=place.querySelector('.dewOrbit')
 const cash=balance(),sig=cash+':'+purse().join(',')
 if(!ring){
 ring=document.createElement('div');ring.className='dewOrbit'
 place.append(ring)
 }
 if(ring.dataset.state===sig)return
 ring.dataset.state=sig
 ring.innerHTML=dewGoods.map(([icon,name],i)=>{
 const on=purse().includes(i+1),off=purse().includes(-i-1),price=dewCosts[i]
 const state=on?'using':off?'sleep':cash>=price?'canBuy':'later'
 const label=on?'사용 중':off?'꺼짐':dewPrice(price)
 return '<button type="button" class="dropOrb '+state+'" style="--n:'+(i+1)+';--delay:-'+(i*.68)+'s" title="'+name+'" aria-label="'+name+' '+label+'" onclick="inspectPrize('+i+')"><span><i>'+icon+'</i></span><b>'+label+'</b></button>'
 }).join('')
}
function wetGarden(){return pieces.some(r=>r[0]===9)||a[9].paths.some(p=>p[0]===3)}
function inspectPrize(i){
 const [icon,name,desc]=dewGoods[i],cost=dewCosts[i],on=purse().includes(i+1),owned=on||purse().includes(-i-1)
 const act=(label,op,cls='')=>btn(label,"useDew("+i+",'"+op+"')",cls)
 box('<div class="dewIntro"><span>'+icon+'</span><h2>'+name+'</h2><p>'+desc+'</p><b>가격 '+dewPrice(cost)+'　·　잔액 '+dewPrice(balance())+'</b>'+(owned?'':balance()<cost?'<p>물방울 '+(cost-balance())+'개가 더 필요해.</p>':'<p>구매 후 '+dewPrice(balance()-cost)+' 남아.</p>')+'<div class="row">'+btn('돌아가기','closeBox()')+(owned?act('돌려주기','refund')+act(on?'끄기':'켜기','toggle','green'):balance()>=cost?act('구매하기','buy','green'):'')+'</div></div>')
}
function useDew(i,op){
 if(!['edit','waiting','studio'].includes(mode)||!dewGoods[i])return
 const bag=purse(),id=i+1,k=bag.findIndex(n=>Math.abs(n)===id)
 if(op==='buy'){
 if(k>=0||balance()<dewCosts[i])return
 bag.push(id)
 }else if(k<0)return
 else if(op==='refund')bag.splice(k,1)
 else bag[k]*=-1
 closeBox();if(!dewTrial)save()
 if(mode==='studio')draw()
 else progressDew()
 const hint=mode==='studio'&&bag.includes(id)&&(id===4&&!wetGarden()?'연못을 놓거나 물길을 그려 줘.':id===1&&!houseRow()?'집을 고르면 구름 위로 떠올라.':'')
 if(op==='buy')World.deliver(dewGoods[i][1],hint)
 else note(hint||(op==='refund'?dewPrice(dewCosts[i])+' 돌려받았어.':bag.includes(id)?'효과를 켰어.':'효과를 껐어.'))
}
function adjustDew(resume){
 if(balance()>=0)return true
 let remain=balance(),items=[]
 for(const k of purse().slice().reverse()){
 const i=Math.abs(k)-1
 remain+=dewCosts[i];items.push(dewGoods[i][1])
 if(remain>=0)break
 }
 box('<h2>물방울 '+(-balance())+'개가 부족해요</h2><p>글을 고치면서 물방울이 줄었어. 이유를 더 적거나 아래 선물을 돌려주면 계속할 수 있어.</p><b>'+items.join(' · ')+'</b><div class="row">'+btn('다시 쓸래','closeBox();edit()')+btn('돌려주고 계속','returnDew();'+resume,'green')+'</div>')
 return false
}
function returnDew(){
 while(balance()<0&&purse().length)purse().pop()
 closeBox();if(!dewTrial)save()
}
function tryDew(){
 mode='waiting';a[9]=newDesign()
 root.innerHTML='<div class="writing growPage trial"><div class="space vista"></div>'+scoreBanner()+'<section class="paper story"><div class="step">성장 선물 체험</div><h1>일렁이는 물방울을 눌러 봐!</h1><p>체험용 6방울로 선물을 골라 봐. 산 선물을 다시 누르면 돌려줄 수도 있어.</p><div class="row">'+btn('처음부터','tryDew()')+'<a class="green" href="/class?rehearse=1">발표 · 별 잡기 연습 ↗</a></div></section></div>'
 World.setup($('.vista'),'intro',[],{})
 progressDew()
}
