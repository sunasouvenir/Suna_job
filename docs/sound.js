// 게임 소리: 음악과 효과음을 파일 없이 직접 만듭니다. 선생님 화면과 혼자 하기에서만 나고 학생 태블릿은 조용합니다
// 숫자는 음 높이(69가 라)이고 0은 쉼표. 한 줄이 두 마디입니다
const tunes=[
 [69,0,72,71,0,69,0,64,65,0,69,67,0,62,0,64],
 [69,0,72,74,0,76,0,72,74,0,71,72,0,69,0,0],
 [76,0,75,76,0,72,0,69,74,0,73,74,0,71,0,67],
 [65,0,69,72,0,71,0,69,68,0,71,74,0,76,0,0]]
const basses=[
 [45,0,52,0,45,0,51,52,41,0,48,0,43,0,50,47],
 [45,0,52,0,45,0,52,0,43,0,50,0,45,0,52,40],
 [45,0,52,0,45,0,52,0,50,0,57,0,43,0,50,0],
 [41,0,48,0,41,0,48,0,40,0,47,0,40,0,44,47]]
const pitch=n=>440*2**((n-69)/12)
function makeAudio(ctx){
 const out=ctx.createDynamicsCompressor(),vol=ctx.createGain();vol.gain.value=.9;out.connect(vol).connect(ctx.destination)
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 let mode='',bed=null,step=0,next=0
 function tone(f,at,len,v,type='triangle',to=out,slide=0){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,at);if(slide)o.frequency.exponentialRampToValueAtTime(slide,at+len*.8)
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.006);g.gain.exponentialRampToValueAtTime(.0008,at+len);o.connect(g).connect(to);o.start(at);o.stop(at+len+.02)
 }
 function hiss(at,len,v,f0,f1,to=out){
  const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;b.type='bandpass';b.Q.value=1.2;b.frequency.setValueAtTime(f0,at);b.frequency.exponentialRampToValueAtTime(f1,at+len)
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+len*.35);g.gain.exponentialRampToValueAtTime(.0008,at+len);s.connect(b).connect(g).connect(to);s.start(at,Math.random()*.3,len+.02)
 }
 const run=(list,at,gap,len,v,type)=>list.forEach((n,i)=>tone(pitch(n),at+i*gap,len,v,type))
 const sounds={
  pick:at=>tone(660,at,.14,.3,'sine',out,990),
  turn:at=>{for(const [i,h] of [[0,[75,69]],[.13,[76,70]]])for(const n of h){tone(pitch(n),at+i,.42,.3,'sawtooth');tone(pitch(n-12),at+i,.42,.26,'square')}},
  caught:at=>{tone(520,at,.24,.85,'triangle',out,150);hiss(at,.07,.7,1800,900);run([88,85,88,91],at+.16,.08,.35,.16,'sine')},
  throw:at=>{hiss(at,.6,.75,500,3200);tone(330,at+.72,.2,.5,'triangle',out,120);hiss(at+.72,.12,.6,1500,500)},
  item:at=>run([76,81,85,88],at,.07,.4,.24,'sine'),
  tick:at=>{tone(660,at,.22,.4,'square');tone(1320,at,.12,.12,'sine')},
  start:at=>{run([67,72,76,79],at,.09,.3,.34,'square');for(const n of [72,76,79,84])tone(pitch(n),at+.38,.8,.22,'triangle')},
  win:at=>{run([67,67,67,72],at,.14,.24,.34,'square');for(const [i,h] of [[.62,[65,69,77]],[.9,[67,71,79]],[1.2,[72,76,84]]])for(const n of h)tone(pitch(n),at+i,i>1?1.4:.3,.24,'triangle');run([84,88,91,96],at+1.3,.09,.5,.14,'sine')},
  heart:at=>{for(const [i,v] of [[0,.95],[.19,.65]]){tone(150,at+i,.17,v,'triangle',out,60);tone(300,at+i,.05,v*.35,'triangle',out,120)}}
 }
 return {ctx,vol,
  play(name,at=ctx.currentTime+.01){sounds[name](at)},
  // '' 끄기, 'soft' 잔잔하게, 'play' 보통, 'rush' 집중 감시
  music(m,at=ctx.currentTime){
   if(m===mode)return
   if(m&&mode&&bed){mode=m;bed.gain.setTargetAtTime(m==='soft'?.42:.8,at,.1);return}
   if(bed){bed.gain.cancelScheduledValues(at);bed.gain.setTargetAtTime(0,at,.012);const old=bed;bed=null;if(ctx.state==='running')setTimeout(()=>old.disconnect(),900)}
   mode=m;if(!m)return
   bed=ctx.createGain();bed.gain.setValueAtTime(m==='soft'?.42:.8,at);bed.connect(out);next=at+.06;step=Math.ceil(step/16)*16
  },
  pump(until){
   if(!bed)return
   if(next<ctx.currentTime-.3)next=ctx.currentTime+.05
   while(next<until){
    const rush=mode==='rush',beat=60/(rush?150:112)/2,k=step%16,p=Math.floor(step/16)%tunes.length,up=rush?3:0,n=tunes[p][k],b=basses[p][k]
    if(b){tone(pitch(b+12+up),next,.3,.34,'triangle',bed);tone(pitch(b+up),next,.34,.3,'sine',bed)}
    if(n){tone(pitch(n+up),next,.3,.3,'triangle',bed);tone(pitch(n+12+up),next,.12,.07,'sine',bed)}
    if(rush||step%4===2)hiss(next,.05,rush&&step%2?.1:.18,6000,7500,bed)
    if(rush&&step%4===0)tone(150,next,.12,.4,'sine',bed,60)
    next+=beat;step++
   }
  }}
}
// 지금 화면에서 무슨 일이 있는지 보고 소리를 고릅니다
let audio=null,soundOn=false,heard={},beat=0
function wakeAudio(){if(!soundOn)return;audio??=makeAudio(new AudioContext());if(audio.ctx.state!=='running')audio.ctx.resume().catch(()=>{})}
function sound(name){if(soundOn&&audio?.ctx.state==='running')audio.play(name)}
function hearNow(){
 if(network){const s=packet;if(!host||!s)return {};const live=s.phase==='play'
  return {phase:s.phase,digit:s.phase==='count'?Math.ceil(3-s.age-(clock()-prevShot)):0,round:s.round,show:s.phase==='rank'?awardStep(s,s.age+clock()-prevShot):null,live,watch:live&&s.watch,rush:live&&s.rushAt>=0,caught:live&&s.watch&&s.at-s.stage>=cfg.grace&&s.players.some(p=>p.until>s.turn),shot:game.shots.at(-1)?.at??-1}}
 if(bigScreen)return {phase:'play',live:!mon.pause,watch:mon.watch,caught:mon.watch&&mon.checked&&pupils.some(p=>p.until>mon.turn),shot:-1}
 if(film)return {phase:'movie'}
 if(!tabletMode||G.waiting||G.pause||G.finished)return {phase:'off'}
 return {phase:'play',live:true,watch:G.facing,rush:G.rushAt>=0,caught:G.release>G.turns,shot:G.fly?.at??-1,item:G.itemId}
}
function soundFrame(){
 if(!soundOn||audio?.ctx.state!=='running')return
 const n=hearNow(),o=heard;heard=n
 if(n.digit>0&&n.digit!==o.digit)audio.play('tick')
 if(n.phase==='play'&&o.phase==='count')audio.play('start')
 if(n.phase==='movie'&&o.phase==='play')audio.play('item')
 if(n.show&&n.show.n!==(o.show?.n??-1)&&n.show.n<99)audio.play(n.show.kind==='first'?'win':n.show.kind==='intro'?'start':n.show.item.kind==='caught'?'caught':'item')
 if(n.live&&o.live){
  if(n.watch&&!o.watch){audio.play('turn');beat=audio.ctx.currentTime+.5}
  if(n.caught&&!o.caught)audio.play('caught')
  if(n.shot>o.shot)audio.play('throw')
  if(n.item>o.item)audio.play('item')
 }
 if(n.live&&n.watch&&n.rush&&audio.ctx.currentTime>=beat){beat=audio.ctx.currentTime+.75;audio.play('heart')}
 audio.music(n.live?n.watch?'':n.rush?'rush':'play':n.phase==='movie'||n.show&&n.show.kind!=='done'?'soft':'')
 audio.pump(audio.ctx.currentTime+.3)
}
setInterval(soundFrame,40)
document.addEventListener('pointerdown',wakeAudio,true);document.addEventListener('click',wakeAudio,true);document.addEventListener('keydown',wakeAudio,true)
