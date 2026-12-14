const World=(()=>{
const pi=Math.PI,V=T.Vector3,cos=Math.cos,sin=Math.sin
let currentList,renderer,scene,cam,host,active,group,controls,display,angle=.6,tilt=.59,zoom=1,base=32,target=new V(),dirty=false,seed=1,labels=[],objects=[],gardens=[],pan=false,selection=-1,ready=false
const palette=['#da8c62','#798aab','#c97366','#80a599'],cream='#ffefd9',wood='#946950',ink='#725846',white='#fff9e8',leaf='#80a069',sky='#9ed6db',pink='#ecadac',gold='#eeb454'
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const geos={},mats={},edges={},lineMat=new T.LineBasicMaterial({color:'#644d42',transparent:true,opacity:.39})
function node(p,x=0,y=0,z=0,ry=0,s=1){let o=new T.Group();p.add(o);o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);return o}
function mesh(p,k,col,x,y,z,w,h,d,outline=false){
 let m=new T.Mesh(geos[k],mats[col]??=new T.MeshLambertMaterial({color:col}))
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m)
 if(outline)m.add(new T.LineSegments(edges[k]??=new T.EdgesGeometry(geos[k],32),lineMat))
 return m
}
geos.b=new T.BoxGeometry();geos.s=new T.SphereGeometry(.5,9,7);geos.c=new T.CylinderGeometry(.5,.5,1,16);geos.t=new T.CylinderGeometry(.01,.5,1,9);geos.m=new T.CylinderGeometry(.29,.5,1,12)
let sh=new T.Shape();sh.moveTo(-.5,0);sh.lineTo(.5,0);sh.lineTo(0,1);sh.closePath()
geos.g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});geos.g.translate(0,0,-.5)
const box=(p,c,x,y,z,w,h,d,l)=>mesh(p,'b',c,x,y,z,w,h,d,l),ball=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,'s',c,x,y,z,w,h,d),cyl=(p,c,x,y,z,w,h,d=w)=>mesh(p,'c',c,x,y,z,w,h,d)
function beam(p,c,x,y,z,X,Y,Z,w){let v=new V(X-x,Y-y,Z-z),m=box(p,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,v.length(),w);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return m}
function shade(p,x,z,w,d=w){ball(p,'#91a36d',x+.15,.028,z-.07,w,.034,d)}
function hue(c,h){return '#'+new T.Color(c).offsetHSL(h/360,0,0).getHexString()}
function tree(p,x,z,type=0,s=1,h=0){
 let g=node(p,x,0,z,0,s),c=hue(['#84a46e','#e9aba6','#507f69','#c5b265'][type],h)
 shade(g,0,0,1.65,1.24);cyl(g,wood,0,.82,0,.19,1.63)
 if(type===2){
 for(let j=0;j<3;j++)mesh(g,'t',hue(c,j*3),0,1.66+j*.69,0,1.45-j*.28,2.65-j*.25,1.45-j*.28)
 }else{
 for(let j=0;j<9;j++){let a=j*2.4,r=j<6?.63:.34;ball(g,j%3===0?hue(c,8):c,r*cos(a),1.75+j*.107,r*sin(a),1.28,1.34,1.23)}
 for(let j=0;j<12;j++)ball(g,type===1?'#ffdbbe':'#b8cc89',.99*cos(j*2.4),1.99+rnd()*.83,.99*sin(j*2.4),.13+rnd()*.18)
 }}
function bush(p,x,z,s=.5){ball(p,'#73955d',x,s*.36,z,s*1.4,s,s*1.3);ball(p,'#98b875',x+.19,s*.62,z,s*.81,s*.74,s);for(let j=0;j<3;j++)ball(p,[white,'#f3b59e','#f7db81'][j],x+(rnd()-.5)*s,s*.83,z+(rnd()-.5)*s,.13)}
function fence(p,x,z,len,rot=0){let g=node(p,x,0,z,rot);for(let i=0;i<=Math.ceil(len/1.25);i++)box(g,'#ae8864',len*(i/Math.ceil(len/1.25)-.5),.35,0,.11,.7,.11);for(let y of [.24,.51])box(g,'#caa17c',0,y,0,len,.098,.08)}
function windowPane(g,x,y,z,w=.65,h=.89){
 box(g,wood,x,y,z,w+.12,h+.12,.09,true);box(g,'#6e8585',x,y,z+.06,w,h,.06)
 box(g,cream,x,y,z+.1,.053,h,.045);box(g,cream,x,y+.05,z+.1,w,.054,.045);box(g,white,x,y-h/2-.07,z+.05,w+.21,.12,.22)
}
const isHome=n=>n<4||(n>=66&&n<=74)
const paneMat=new T.MeshBasicMaterial({color:'#9ae6e6',transparent:true,opacity:.28,depthWrite:false})
geos.glassGable=geos.g.clone()
const glassBatch=paneMat.clone();glassBatch.color.set(0xffffff)
geos.pane=new T.BoxGeometry()
function pane(g,x,y,z,w,h,d){
 let o=new T.Mesh(geos.pane,paneMat);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
function planter(p,x,y,z,size=1,bloom=0){
 let g=node(p,x,y,z,0,size)
 mesh(g,'m','#c16f4e',0,.21,0,.51,.42,.51).rotation.x=pi
 cyl(g,'#e59a72',0,.406,0,.57,.1);cyl(g,'#6b503a',0,.462,0,.47,.025)
 for(let k=0;k<5;k++){
 let q=node(g,0,.43,0,k*pi*.4)
 ball(q,['#40845c','#70ae64','#90ba52'][k%3],.15,.23+k*.039,0,.23,.66,.17).rotation.z=-.66
 }
 if(bloom){cyl(g,leaf,0,.91,0,.045,.9);for(let i=0;i<5;i++)ball(g,bloom,.13*cos(i*1.257),1.31+.13*sin(i*1.257),0,.206);ball(g,gold,0,1.31,.09,.15)}
}
function greenhouse(g,wall,roof){
 const trim=paint(wall)||'#327963',cap=paint(roof)||'#609987',mint='#e1ffef'
 box(g,'#c49270',0,.15,0,4.06,.3,3.57,true)
 box(g,'#d4bf91',0,.316,0,3.91,.05,3.38)
 for(let i=-2;i<=2;i++)box(g,'#f7e4bc',0,.36,i*.62,.91,.046,.52)
 for(let k of [-1,1]){
 let x=k*1.98
 pane(g,x,1.4,0,.022,2.13,3.43)
 for(let j=-2;j<=2;j+=2)box(g,trim,x,1.4,j*.855,.089,2.23,.086)
 for(let y of [.37,2.42])box(g,trim,x,y,0,.107,.09,3.54)
 for(let z of [-1.21,.49])beam(g,mint,x+k*.017,1.54,z,x+k*.017,2.24,z+.43,.036)
 // Framed sloping glass roof, continuous ridge and clerestory glazing
 let slope=Math.atan2(1.46,2.07)
 pane(g,k*1.035,3.15,0,2.536,.024,3.68).rotation.z=-k*slope
 for(let j=-2;j<=2;j+=2)beam(g,cap,0,3.88,j*.91,k*2.1,2.396,j*.91,.10)
 for(let d of [.58,1])box(g,cap,k*2.07*d,3.88-d*1.46,0,.09,.09,3.74)
 for(let j of [-1.63,-.76,1.02]){
 beam(g,mint,k*.18,3.774,j,k*.85,3.303,j+.41,.046)
 beam(g,mint,k*.5,3.55,j-.044,k*.81,3.337,j+.14,.021)}
 let z=k*1.725
 pane(g,0,1.39,z,3.93,2.1,.024)
 for(let j=-2;j<=2;j++){
 let a=j*.66,top=3.84-Math.abs(a)*.705
 box(g,trim,a,(top+.3)/2,z,.071,top-.3,.08)
 }
 for(let j of [-1,1]){
 let q=new T.Mesh(geos.glassGable,paneMat);q.position.set(0,2.43,z);q.scale.set(3.96,1.41,.024);if(j===1)g.add(q)
 box(g,trim,j*1.33,1.36,z,1.31,.081,.091)
 }
 for(let y of [.39,2.43])box(g,trim,0,y,z,4.05,.12,.12)
 box(g,wood,k*1.23,.78,0,1.04,.105,2.91)
 for(let j of [-1,1])box(g,wood,k*1.23,.56,j*1.28,.88,.47,.1)
 for(let i=-1;i<=1;i++)planter(g,k*1.24,.83,i*.94,.89,[gold,'#ff857b','#fee8ca'][i+1])
 for(let j=0;j<6;j++)ball(g,j%2?'#50a26b':'#6fbe79',k*1.73,2.72-j*.16,-.42+.102*sin(j*2.7),.22,.29,.18)
 }
 box(g,cap,0,3.91,0,.16,.15,3.82)
 for(let x of [-.3,.3]){box(g,trim,x,1.35,1.79,.62,.062,.09);ball(g,gold,Math.sign(x)*.113,1.22,1.84,.111)}
 box(g,cream,0,.13,1.96,1.69,.26,.44,true)
}
function specialHouse(g,n,wall,roof){
 let w=paint(wall)||[cream,'#e7b47c','#fff8ed','#fff7df','#f7e0bf','#fff3d7'][n-66]
 let c=paint(roof)||['#7a80b3','#446a63','#64778d','#cb594b','#ce6451','#495d72'][n-66]
 function door(z,x=0){
 box(g,wood,x,.86,z,.93,1.72,.12,true)
 box(g,ink,x,1.22,z+.071,.6,.56,.05)
 box(g,'#9cc9ce',x,1.22,z+.11,.52,.45,.04)
 ball(g,gold,x+.3,.71,z+.1,.129)
 box(g,'#e5c9a1',x,.11,z+.17,1.17,.22,.49,true)
 }
 if(n===66){
 box(g,w,0,1.71,0,3.37,3.42,2.97,true)
 box(g,c,0,3.47,0,3.58,.26,3.1,true)
 for(let j=-2;j<=2;j++)for(let k of [-1,1])box(g,w,j*.69,3.81,k*1.36,.42,.5,.34,true)
 for(let x of [-1.67,1.67])for(let z of [-1.13,1.13]){
 cyl(g,w,x,1.8,z,1.21,3.6);cyl(g,c,x,3.61,z,1.46,.23)
 mesh(g,'t',c,x,4.41,z,1.56,1.61,1.56,true);ball(g,gold,x,5.27,z,.175)
 for(let y of [1,2.63])box(g,ink,x,y,z+Math.sign(z)*.59,.25,.6,.06)
 }
 door(1.53);for(let x of [-.76,.76])windowPane(g,x,1.23,1.5,.32,.7)
 }else if(n===67){
 mesh(g,'g',w,0,.12,0,4.54,4.21,3.11,true)
 for(let k of [-1,1]){
 box(g,c,k*1.17,2.18,0,4.97,.2,3.76,true).rotation.z=-k*1.075
 for(let z of [-1.86,1.86])beam(g,wood,0,4.4,z,2.39*k,.01,z,.159)
 for(let z of [-1.28,-.61,.06,.73,1.4])beam(g,hue(c,8),k*.11,4.42,z,k*2.46,.128,z,.051)
 windowPane(g,k*.97,1.05,1.57,.52,1.1)
 }
 box(g,wood,0,.105,0,4.8,.21,3.84,true);door(1.61)
 }else if(n===68){
 box(g,w,0,1,0,4,2,3.11,true);box(g,c,0,2.05,0,4.4,.21,3.42,true)
 box(g,w,-.43,2.95,-.29,3.09,1.72,2.51,true)
 box(g,c,-.43,3.86,-.29,3.44,.23,2.77,true)
 for(let i of [-1.49,-.54,.42])windowPane(g,i,2.93,.98,.79,1.23)
 for(let x of [-1,1]){let f=node(g,2.01*x,0,0,x*pi/2);windowPane(f,0,1,0,2.4,1.38)}
 door(1.58,-1.22);windowPane(g,.61,1.07,1.58,2.16,1.41)
 for(let i=0;i<4;i++)box(g,wood,-.37+i*.52,1.1,1.72,.05,1.48,.06)
 planter(g,1.61,2.19,-.73,.76,gold)
 }else if(n===69){
 mesh(g,'m',w,0,2,0,3.41,4,3.41,true)
 for(let y of [.61,2.8,3.91])cyl(g,c,0,y,0,3.65-y*.35,.36)
 cyl(g,ink,0,4.06,0,2.85,.19)
 cyl(g,'#f8d780',0,4.49,0,1.83,.77)
 for(let i=0;i<8;i++)cyl(g,ink,cos(i*pi/4)*.94,4.46,sin(i*pi/4)*.94,.09,.87)
 mesh(g,'t',c,0,5.16,0,2.67,.79,2.67)
 for(let k of [-1,1]){let f=node(g,k*1.44,0,0,k*pi/2);windowPane(f,0,1.81,0,.46,.76)}
 door(1.67)
 }else if(n===70){
 cyl(g,w,0,1.26,0,3.28,2.52)
 cyl(g,cream,0,2.5,0,4.61,.36)
 ball(g,c,0,2.78,0,4.95,2.91,4.95)
 for(let i=0;i<12;i++){let a=i*pi/6,y=i%2?3.1:3.72,d=i%2?2.38:1.84;ball(g,white,d*cos(a),y,d*sin(a),.44,.34,.44)}
 for(let i of [-1,1]){let f=node(g,0,0,0,i*1.03);windowPane(f,0,1.25,1.61,.65,.67)}
 door(1.66)
 }else{
 box(g,w,0,1.37,0,4.1,2.65,2.87,true);box(g,wood,0,.21,0,4.59,.42,3.45)
 for(let x of [-1.94,-.65,.65,1.94])box(g,wood,x,1.53,1.57,.17,2.57,.19,true)
 for(let j=-1;j<=1;j++){let x=1.29*j;box(g,'#f9e5b9',x,1.42,1.46,1.12,1.83,.11);for(let i=-2;i<=2;i++)box(g,wood,x+i*.22,1.42,1.54,.043,1.9,.04);for(let i=-2;i<=2;i++)box(g,wood,x,1.42+i*.39,1.54,1.13,.046,.05)}
 for(let i=-8;i<=8;i++){let x=i*.3,lift=.36*(i/8)**4
 for(let k of [-1,1]){let z=k*1.97;let y=2.56+lift
 box(g,c,x,(3.89+y)/2,z/2,.325, .14,Math.hypot(z,3.89-y)).rotation.x=k*Math.atan((3.89-y)/1.97)
 beam(g,hue(c,5),x,3.99,0,x,y+.11,z,.1)
 }}
 box(g,c,0,4.02,0,5.2,.2,.19)
 }
}

function cottage(p,type,h=0,wall=-1,roofId=-1){
 let plaster=paint(wall)||cream
 let c=paint(roofId)||hue(palette[type],h),H=type===1?2.76:2.17
 shade(p,0,0,5,3.9);box(p,'#bca58c',0,.16,0,3.66,.32,2.97,true)
 box(p,plaster,0,H/2+.14,0,3.55,H,2.86,true)
 mesh(p,'g',plaster,0,H+.13,0,3.55,1.66,2.86,true)
 for(let sign of [-1,1]){
 let roof=box(p,c,sign*.98,H+.94,0,2.77,.18,3.4,true);roof.rotation.z=-sign*.74
 for(let j=-7;j<=7;j++){let strip=box(p,hue(c,4),sign*.98,H+1.036,j*.216,2.76,.045,.039);strip.rotation.z=-sign*.74}
 for(let z of [-1.7,1.7])beam(p,'#a27960',0,H+1.84,z,sign*2,H+.04,z,.13)
 let wall=node(p,1.78*sign,0,0,sign*pi/2)
 for(let k of [-.71,.71])windowPane(wall,k,1.23,0,.62,type===3?1.4:.82)
 }
 cyl(p,wood,0,H+1.87,0,.17,3.52).rotation.x=pi/2
 for(let x of [-1.16,1.16]){windowPane(p,x,1.21,1.44);box(p,wood,x,.7,1.62,.91,.21,.29);for(let i=-1;i<=1;i++)ball(p,i===0?pink:leaf,x+i*.28,.89,1.68,.32)}
 box(p,ink,0,.94,1.46,1.01,1.73,.13,true);box(p,type===3?'#548f83':'#af7952',0,.92,1.55,.82,1.6,.09)
 for(let i=-2;i<=2;i++)box(p,wood,i*.16,.87,1.609,.018,1.45,.022)
 ball(p,gold,.27,.92,1.67,.12)
 box(p,'#e0caae',0,.105,1.79,1.38,.21,.61,true)
 windowPane(p,0,H+.58,1.45,.55,.61)
 box(p,'#c8aa8d',.97,H+1.31,-.67,.52,1.98,.54,true);box(p,cream,.97,H+2.29,-.67,.65,.22,.67,true);box(p,ink,.97,H+2.41,-.67,.44,.04,.44)
 let back=node(p,0,0,-1.45,pi);for(let x of [-.92,.92])windowPane(back,x,1.3,0)
 if(type===1){
 let tower=node(p,-1.66,0,.89);cyl(tower,plaster,0,1.8,0,1.77,3.6);mesh(tower,'t',c,0,4.57,0,2.41,2.11,2.41,true);ball(tower,gold,0,5.55,0,.22);windowPane(tower,0,2.64,.89,.44,.63)
 }
 if(type===2)for(let i=-4;i<=4;i++)box(p,i%2?white:c,i*.35,1.98,1.86,.35,.14,.91).rotation.x=.26
}
function mill(p,x,z,rot=0,s=1){
 let g=node(p,x,0,z,rot,s);shade(g,0,0,4)
 mesh(g,'m',cream,0,2.52,0,3.05,5.04,3.05,true)
 mesh(g,'t','#cb805b',0,5.66,0,2.72,1.75,2.72,true)
 for(let i=0;i<8;i++){let q=node(g,0,0,0,i*pi/4);beam(q,wood,0,.02,1.53,0,5,.91,.115)}
 box(g,ink,0,.77,1.42,.85,1.54,.16);ball(g,ink,0,1.5,1.415,.86,.88,.14)
 let hub=node(g,0,4.27,1.63);hub.rotation.z=.65
 for(let k=0;k<4;k++){
 let r=node(hub);r.rotation.z=k*pi/2;box(r,ink,0,1.54,0,.127,3.08,.12)
 box(r,white,.36,1.93,0,.76,2.35,.09,true)
 for(let i=0;i<=6;i++)box(r,wood,.36,.76+i*.39,.07,.79,.043,.04)
 for(let i=0;i<3;i++)box(r,wood,.36*i,1.93,.08,.05,2.42,.04)}
 ball(hub,wood,0,0,.1,.56)
}
function bridge(p,x,z){let g=node(p,x,0,z);for(let i=-8;i<=8;i++)box(g,'#c99c72',0,.11+.22*cos(i*.19),i*.34,2.68,.2,.331,true)
 for(let side of [-1,1]){for(let i=-2;i<=2;i++)box(g,wood,1.27*side,.52,i*1.28,.15,1.16,.15);box(g,wood,side*1.27,1.04,0,.15,.12,5.42)}}
function fountain(p){for(let [y,r] of [[.2,3.6],[1.13,1.8],[1.86,.9]]){cyl(p,'#d6c7ad',0,y,0,r,.28);cyl(p,sky,0,y+.16,0,r*.9,.09);cyl(p,cream,0,y+.39,0,.4,.8)}ball(p,'#a5dfdf',0,2.47,0,.5)}
const grass=['#b5c984','#83af87','#d4c47d','#96b672','#95b999','#c1ca8a']
const paints=['#e28b64','#be6664','#758db2','#679a85','#b590ae','#e6b75e','#fff1da','#84634c','#e8b4ac','#95b9c4','#bac994','#fae2b4']
// Taper the planted verge around the stairs, paths and occupied cells.
function meadowEdge(parent,k,arr,design){
 const bed=node(parent),occupied=arr.map(area),reserved=[]
 for(const path of design?.paths||[]){
 const c=pathCurve(path);if(!c)continue
 const pts=c.getSpacedPoints(Math.min(180,Math.ceil(c.getLength()/.22)))
 pts.forEach((v,j)=>{if(!inGap(path[3]||[],j/(pts.length-1))&&(Math.abs(v.x)>3.55||v.z< -2.45))reserved.push(v)})
 }
 const old=seed;seed=801
 function patch(x,z,size,h=0){
 if(occupied.some(([a,b,c,d])=>x+4.72>a-.21&&x+4.72<b+.21&&z+3.23>c-.21&&z+3.23<d+.21)||reserved.some(v=>Math.hypot(v.x-x,v.z-z)<.6))return
 const tuft=node(bed,x,h+.025,z,0,size)
 for(let j=0;j<6;j++){
 const t=j*2.4
 const m=ball(tuft,['#608e4b','#84ad58','#a6be5f'][j%3],.12*cos(t),.1,.12*sin(t),.14,.21+.16*rnd(),.13)
 m.rotation.z=-.93*cos(t);m.rotation.x=.93*sin(t)
 }
 if(rnd()<.64){
 const col=[cream,'#ffa5a1',white,'#ffcf59','#eaa0b9'][Math.floor(5*rnd())]
 for(let j=0;j<5;j++)ball(tuft,col,.068*cos(j*1.257),.238,.068*sin(j*1.257),.105,.09,.105)
 ball(tuft,gold,0,.264,0,.095)
 }
 }
 for(const side of [-1,1]){
 for(let i=0;i<30;i++){
 const z=-3.17+i*.207
 const s=(.78+.23*cos(i*.53)+.14*sin(i*1.73))*(k&&z<-1.6?.68:1)
 patch(side*(4.79-.06*sin(i)),z,s)
 if(i%6<4)patch(side*(4.56+.08*cos(i*3)),z+.07,s*.7)
 }
 }
 for(let j=-20;j<=20;j++){
 const x=j*.23
 if(!k)patch(x,-3.2+.086*sin(j*1.9),.85+.27*cos(j*.74))
 else if(x> -4.1&&x<2.25)patch(x,-6.24,.66,rise(k))
 }
 seed=old;bake(bed)
}
function lawn(p,id){
 box(p,grass[id]||grass[0],0,.011,0,9.83,.022,6.82)
 for(let j=0;j<65;j++){
 let x=4.69*sin(j*89.31),z=3.1*cos(j*32.43)
 if(id===3||id===5){for(let i=-1;i<2;i++)ball(p,id===3?'#719757':'#b4c378',x+i*.057,.069,z+.03*Math.abs(i),.13,.069,.13);if(id===5&&j%2)ball(p,j%3?white:gold,x,.118,z,.14,.09,.14)}
 else if(id===4||id===2)mesh(p,'t',id===4?'#649477':'#d9b566',x,.153,z,.113,.38,.09).rotation.z=sin(j)*.36
 else ball(p,id?'#76a67b':'#aaca7a',x,.035,z,.22,.025,.094)
 }
}
function extra(g,n,h){
 let c=hue('#d88868',h),v=hue('#698d5a',h)
 if(n===48){fence(g,0,0,3);return}
 if(n===49){for(let j=-4;j<=4;j++){box(g,cream,j*.35,.57,0,.26,1.14,.15,true);mesh(g,'t',cream,j*.35,1.23,0,.32,.24,.19)}for(let y of [.34,.78])box(g,wood,0,y,-.115,3.17,.14,.11);return}
 if(n===50){for(let i=-2;i<=2;i++)bush(g,i*.55,0,.91);return}
 if(n===51){for(let i of [-1,1])box(g,wood,i*.95,1.32,0,.18,2.64,.18);box(g,wood,0,2.57,0,2.5,.22,.5);for(let i=-3;i<=3;i++)bush(node(g,i*.37,2.63,0),0,0,.46);return}
 if(n===52){for(let i of [-1,1])for(let j of [-1,1])beam(g,wood,i*1.3,0,j*.94,i*1.3,2.54,0,.14);box(g,c,0,2.54,0,3.22,.19,.19,true)
 for(let x of [-.62,.62]){for(let j of [-.39,.39])beam(g,ink,x+j,.57,.22,x+j,2.54,0,.042);box(g,x<0?sky:gold,x,.52,.22,.92,.12,.58,true)}return}
 if(n===53){for(let x of [-.5,.5]){box(g,wood,x,1,-.94,.13,2,.13);beam(g,sky,x,2.23,-.83,x,.24,1.32,.14)}
 for(let j=0;j<5;j++)box(g,wood,0,.4*j+.2,-.94,1.1,.1,.13)
 box(g,c,0,1.03,.23,1,.14,3.04,true).rotation.x=.744;box(g,c,0,.095,1.52,1,.12,.56);return}
 if(n===54){mesh(g,'g',gold,0,0,0,.82,.84,.64);let r=node(g,0,.85,0);r.rotation.z=.21;box(r,wood,0,0,0,3.3,.17,.55,true);for(let i of [-1,1]){box(r,c,i*1.35,.12,0,.6,.14,.62);box(r,sky,i*.97,.32,0,.1,.51,.1)}return}
 if(n===55){box(g,'#f6d495',0,.1,0,3,.17,2.2);for(let i of [-1,1]){box(g,c,i*1.5,.18,0,.15,.36,2.35);box(g,wood,0,.18,i*1.1,3,.36,.15)}cyl(g,wood,.7,1,0,.11,2);mesh(g,'t',c,.7,2.06,0,2.54,.82,2.54);ball(g,sky,-.72,.48,.16,.61);return}
 if(n===56){mill(g,0,0,0,.57);return}
 if(n===57){cyl(g,ink,0,1.27,0,.14,2.54);box(g,'#ffe393',0,2.63,0,.56,.74,.56,true);mesh(g,'t',wood,0,3.2,0,.94,.52,.94);return}
 if(n===58){for(let j=-2;j<=2;j++)cyl(g,'#d4c6a8',j*.14,.07,j*.56,.7,.14,.52);return}
 if(n===59){field(g,0,0);return}
 if(n===60){tree(g,0,0,0,1,h);for(let j=0;j<10;j++)ball(g,c,1.16*cos(j*2.4),1.79+.083*j,1.16*sin(j*2.4),.3);return}
 if(n===61){cyl(g,wood,0,.8,0,.21,1.6);ball(g,v,0,2.32,0,1.26,3.94,1.28);return}
 for(let i=-1;i<=1;i++){
 let x=i*.57,y=1.23-.28*Math.abs(i),z=i*.25
 ball(g,i?leaf:"#709553",x,.119,z,.81,.264,.59)
 cyl(g,leaf,x,y/2,z,.073,y);ball(g,v,x-.11,y*.42,z,.46,.18,.25).rotation.z=-.52
 if(n===64){for(let j=0;j<5;j++)ball(g,hue('#ae8bc0',h),x,y+.14*j,z,.42-j*.05,.25,.29)}
 else if(n===65){ball(g,c,x,y,z,.56,.63,.56);for(let j of [-1,1])ball(g,pink,x+j*.18,y+.18,z,.26,.52,.4)}
 else{for(let j=0;j<8;j++)ball(g,n===62?hue('#efbe47',h):white,x+.27*cos(j*pi/4),y+.27*sin(j*pi/4),z,.29);ball(g,n===62?wood:gold,x,y,z+.04,.45)}
 }
}
const thumbs={}
function sampleThumb(k,turf=false){
 const key=(turf?'lawn':'path')+k
 if(!thumbs[key]){
 const s=new T.Scene(),r=software(),v=new T.OrthographicCamera(-1.42,1.42,1.42,-1.42,.1,80)
 const p=node(s),old=seed;seed=335
 if(turf){
 box(p,grass[k],0,0,0,2,.14,1.78)
 for(let i=0;i<20;i++){
 const x=(rnd()-.5)*1.65,z=(rnd()-.5)*1.4
 if(k===5||k===3){for(let a=0;a<3;a++)ball(p,'#679653',x+.064*cos(a*2.1),.118,z+.064*sin(a*2.1),.13,.07,.13)
 if(k===5)ball(p,i%2?cream:pink,x,.19,z,.15)}
 else mesh(p,'t',['#79a94d','#46a381','#f9d578','','#49846b'][k],x,.16,z,.1,k===2||k===4?.55:.23,.09).rotation.z=.32
 }
 }else if(k===10){
 box(p,'#ef9689',.28,.24,0,1.17,.44,.76);box(p,cream,-.61,.24,0,.61,.44,.76)
 }else{
 box(p,'#b5cd83',0,-.045,0,1.55,.116,2.18)
 paths(p,{paths:[[k,0,[[50,34],[50,66]]]],flower:'#fa888c',road:'#eedab6'},0)
 }
 if(!turf&&[2,7,8].includes(k)){
 v.left=-.85;v.right=.85;v.top=.85;v.bottom=-.85
 }
 v.position.set(5,9,6);v.lookAt(0,.13,0);v.updateProjectionMatrix();v.updateMatrixWorld()
 r.setSize(124,124);r.render(s,v);thumbs[key]=r.domElement.toDataURL();clear(p);seed=old
 }
 return '<img alt="" src="'+thumbs[key]+'">'
}
function gardenPoint(x,z,h=.1){
 camera()
 const v=new V((x-50)*Xunit,h+floorY(z),(z-50)*Zunit).project(cam)
 return [(1+v.x)*host.clientWidth/2,(1-v.y)*host.clientHeight/2]
}
function thumb(n){
 if(!thumbs[n]){
 let s=new T.Scene(),v=new T.OrthographicCamera(-1,1,1,-1,.1,80),r=software(),p=node(s);prop(p,n,0)
 let bb=new T.Box3().setFromObject(p),mid=bb.getCenter(new V()),size=bb.getSize(new V()),width=Math.max(size.x,size.y,size.z)*.71
 v.position.set(6,5,11).add(mid);v.lookAt(mid);v.left=-width;v.right=width;v.top=width;v.bottom=-width;v.updateProjectionMatrix();v.updateMatrixWorld()
 r.setSize(n>=95?320:100,n>=95?320:100);r.render(s,v);thumbs[n]=r.domElement.toDataURL()
 }
 return '<img width="46" height="46" alt="" src="'+thumbs[n]+'">'
}
function paint(value){return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:paints[value]}
const colorDefaults={
0:[cream,'#da8c62','#729578'],1:['#f7e6d3','#798aab','#a35c57'],2:['#ffdfad','#c97366','#814f3b'],3:['#ecddba','#598e7d','#a76853'],
66:[cream,'#7a80b3','#cb6375'],67:['#e7b47c','#446a63','#a94937'],68:['#fff8ed','#64778d','#ae7052'],69:['#fff7df','#cb594b','#406f79'],70:['#f7e0bf','#ce6451','#618e73'],71:['#fff3d7','#495d72','#a05c43'],72:['#ffeed2','#bd6b42','#779484'],73:['#ead7c4','#526b97','#b06848'],74:['#dfad78','#60815b','#c36a4f']}
function colors(r){return colorDefaults[r[0]].map((v,i)=>paint(r[6+i])||v)}
function roseBed(g,x,y,z,d=1,rot=0){
 let p=node(g,x,y,z,rot,d)
 box(p,'#b77852',0,0,0,1.21,.24,.36,true)
 box(p,'#e0b486',0,.11,0,1.27,.08,.41)
 for(let i=-2;i<=2;i++){let u=i*.235
 ball(p,i%2?'#679657':'#87b461',u,.23,0,.38,.34,.41)
 ball(p,[pink,'#fff4cb','#f57d69',gold,'#fff4cb'][i+2],u,.36+.074*cos(i*4),.09,.215,.2,.23)}
}
function lantern(g,x,y,z,cap=ink){
 cyl(g,cap,x,y+.26,z,.054,.39)
 cyl(g,'#ffe5a0',x,y,z,.24,.32)
 mesh(g,'m',cap,x,y+.2,z,.35,.13,.35)
 cyl(g,cap,x,y-.18,z,.28,.08)
}
function arch(g,x,y,z,a,s=1){
 let q=node(g,x,y,z,0,s)
 for(let [color,d,b] of [[ink,1.19,0],[a,1,.07]]){
 box(q,color,0,.65,b,d,1.3,.13);cyl(q,color,0,1.3,b,d,.13).rotation.x=pi/2}
 for(let [color,d,b] of [[cream,.51,.16],['#604d41',.38,.19]])cyl(q,color,0,1.23,b,d,.042).rotation.x=pi/2
 box(q,cream,0,1.23,.22,.4,.042,.02);box(q,cream,0,1.23,.22,.042,.4,.02)
 ball(q,gold,.31,.64,.16,.145)
}
function details(g,n,w,c,a){
 if(n===3){
 for(let k of [-1,1]){
 box(g,a,k*1.98,.56,0,.14,.56,3.53,true)
 box(g,w,k*1.98,.86,0,.22,.09,3.63)
 box(g,a,k*1.34,.56,1.76,1.35,.56,.11,true)
 roseBed(g,k*1.28,.75,1.96,.89)
 roseBed(g,k*2.12,.82,.1,1.38,k*pi/2)
 for(let i=0;i<7;i++){let x=k*(1.92-.065*sin(i*2)-Math.max(0,i-4)*.26),y=1+i*.32
 ball(g,i%2?'#719f58':'#91b76c',x,y,1.87,.35,.45,.32)
 if(i%2)ball(g,i===3?cream:pink,x-.08*k,y,2,.26)}
 box(g,a,k*.59,1.19,1.84,.092,1.88,.12)
 lantern(g,k*.81,1.77,1.98,a)}
 for(let i=-4;i<=4;i++){box(g,i%2?cream:c,i*.18,2.16,1.99,.18,.09,.56).rotation.x=.26
 ball(g,i%2?cream:c,i*.18,2.05,2.24,.185,.24,.1)}
 for(let i=-3;i<=3;i++)ball(g,gold,0,4.04,i*.53,.125)
 return
 }
 if(n===0){
 arch(g,0,.19,1.58,a,.91)
 for(let k of [-1,1]){
 roseBed(g,k*1.21,.61,1.77,.96)
 for(let i=0;i<7;i++){let x=k*(1.83-.09*sin(i*2)-Math.max(0,i-4)*.26),y=.32+i*.39
 ball(g,i%2?'#638454':'#92ab5f',x,y,1.57,.48,.53,.45)
 if(i%2)ball(g,i===1?pink:'#ffe5b1',x,y,1.81,.285)}
 for(let x of [-.47,.47])box(g,a,k*1.16+x,1.23,1.51,.19,.89,.1)}
 }else if(n===1){
 for(let i=0;i<8;i++){let q=node(g,-1.66,0,.89,i*pi/4)
 box(q,gold,0,3.57,.92,.78,.11,.13);ball(q,gold,0,3.37,.895,.115)}
 arch(g,0,.18,1.6,a,.92);lantern(g,.7,1.53,1.77)
 for(let j=0;j<5;j++)ball(g,gold,1.17+.36*cos(j*1.257),1.21+.35*sin(j*1.257),1.62,.13)
 }else if(n===2){
 for(let i=-4;i<=4;i++)ball(g,i%2?white:c,i*.35,1.78,2.28,.354,.35,.145)
 for(let k of [-1,1]){
 box(g,a,k*1.24,.47,1.8,1.24,.89,.68,true);box(g,'#e2ba79',k*1.24,.94,1.8,1.34,.12,.75)
 for(let i=-1;i<=1;i++){let x=k*1.24+i*.38
 ball(g,'#cd8037',x,1.11,1.84,.36,.28,.56)
 for(let j=-1;j<=1;j++)box(g,'#ffe3a4',x,1.24,1.84+j*.117,.2,.032,.044).rotation.y=.31}}
 }else if(n===66){
 for(let k of [-1,1]){cyl(g,wood,k*1.67,5.6,1.13,.051,.82)
 mesh(g,'g',a,k*1.67,5.7,1.13,.47,.79,.061).rotation.z=-pi/2
 box(g,a,k*1.67,1.81,1.76,.64,.91,.055);box(g,gold,k*1.67,1.8,1.8,.28,.28,.045).rotation.z=.785}
 arch(g,0,.22,1.68,a,.97)
 }else if(n===67){
 for(let k of [-1,1]){
 roseBed(g,k*1.26,.35,1.94,.92)
 for(let i=0;i<5;i++)ball(g,i%2?gold:cream,k*(.73+i*.31),3.08-i*.56,1.99,.141)}
 arch(g,0,.21,1.76,a,.95)
 }else if(n===68){
 for(let i=0;i<10;i++)box(g,a,-1.95+i*.34,2.47,1.33,.057,.72,.055)
 box(g,a,-.43,2.8,1.33,3.23,.08,.11)
 for(let i=0;i<5;i++)box(g,a,-1.78+i*.27,1.86,1.86,.13,.12,.88)
 roseBed(g,.78,.29,1.85,1.45);roseBed(g,-1.37,2.26,1.48,.91)
 }else if(n===69){
 for(let j=0;j<16;j++){let q=node(g,0,0,0,j*pi/8)
 cyl(q,a,0,4.39,1.36,.046,.61);box(q,a,0,4.67,1.36,.57,.07,.07)}
 arch(g,0,.19,1.8,a,.92)
 for(let k of [-1,1])lantern(g,k*.73,1.46,1.47)
 }else if(n===70){
 arch(g,0,.16,1.79,a,1.02)
 for(let k of [-1,1]){roseBed(g,k*1.16,.29,1.22,.8,k*.72);lantern(g,k*.81,1.59,1.55,a)}
 }else if(n===71){
 for(let k of [-1,1]){lantern(g,k*1.86,2.02,1.92,a)
 box(g,a,k*1.31,.71,1.84,1.57,.081,.1)
 for(let j=0;j<5;j++)box(g,a,k*(.58+j*.37),.48,1.84,.068,.48,.068)}
 for(let i=0;i<2;i++)box(g,'#bfa48b',0,.1+i*.2,2.04-i*.28,1.2,.2,.36)
 }
}
function newHome(g,n,w,c,a){
 if(n===72){
 mesh(g,'m',w,0,2,0,3.48,4,3.48,true)
 mesh(g,'t',c,0,4.71,0,2.92,1.62,2.92,true)
 for(let j=0;j<10;j++){let q=node(g,0,0,0,j*pi/5);beam(q,a,0,0,1.75,0,4,1.02,.122)}
 arch(g,0,.06,1.72,a,.94)
 for(let k of [-1,1]){let q=node(g,0,0,0,k*1.08);windowPane(q,0,1.24,1.54);roseBed(q,0,.74,1.68,.91)}
 let hub=node(g,0,3.61,1.79);hub.rotation.z=.69
 for(let j=0;j<4;j++){let p=node(hub);p.rotation.z=j*pi/2
 box(p,wood,0,1.32,0,.124,2.64,.12);box(p,cream,.29,1.72,0,.58,1.86,.085,true)
 for(let i=0;i<6;i++)box(p,a,.29,.82+i*.36,.056,.61,.061,.05)
 box(p,a,.57,1.72,.05,.059,1.88,.059)}
 ball(hub,gold,0,0,.15,.48)
 }else if(n===73){
 cyl(g,w,0,1.36,0,3.8,2.72);cyl(g,a,0,.18,0,4.05,.31)
 ball(g,c,0,2.77,0,3.93,3.94,3.93)
 cyl(g,a,0,2.79,0,4.21,.26)
 for(let i=0;i<12;i++){let q=node(g,0,0,0,i*pi/6)
 if(i%2)windowPane(q,0,1.42,1.875,.53,1.16)
 for(let j=0;j<4;j++){let u=j*pi/8,v=u+pi/8;beam(q,gold,0,2.78+1.98*sin(u),1.98*cos(u),0,2.78+1.98*sin(v),1.98*cos(v),.058)}}
 let scope=node(g,1.58,3.96,.11);scope.rotation.z=-1.04
 cyl(scope,ink,0,0,0,.59,2.43);for(let y of [.52,1.16])cyl(scope,gold,0,y,0,.71,.21);cyl(scope,sky,0,1.28,0,.56,.083)
 arch(g,0,.29,1.91,a,1.08)
 }else{
 mesh(g,'m',wood,0,1,0,1.6,2,1.6)
 for(let k of [-1,1]){
 beam(g,wood,0,.4,0,k*1.61,1.87,0,.32)
 for(let j=0;j<4;j++)ball(g,j%2?'#8db766':'#679260',k*(1.49+.39*sin(j*2)),1.7+j*.92,-1.03+.41*cos(j*3),1.64,1.74,1.55)}
 cyl(g,a,0,1.83,0,4.81,.29)
 box(g,w,0,3.01,0,3.06,2.06,2.74,true)
 mesh(g,'g',w,0,4.03,0,3.06,1.24,2.74)
 for(let k of [-1,1]){
 box(g,c,k*.94,4.5,0,2.5,.2,3.39,true).rotation.z=-k*.69
 windowPane(g,k*.96,3.15,1.38,.59,.73)
 roseBed(g,k*1.04,2.58,1.59,.78)
 beam(g,wood,k*.37,.02,2.52,k*.37,2,2,.094)}
 for(let i=1;i<=6;i++)box(g,'#d49c68',0,i*.28,2.52-i*.071,.82,.095,.2)
 arch(g,0,1.97,1.43,a,.92)
 for(let i=0;i<13;i++){let q=node(g,0,0,0,.51+i*(2*pi-1.02)/12)
 cyl(q,a,0,2.29,2.25,.074,.68)
 if(i<12)beam(q,a,0,2.61,2.25,.96,2.61,2.04,.084)}
 }
}
function preview(canvas,n,w,c,a){
 let scene=new T.Scene(),g=node(scene),v=new T.OrthographicCamera(-1,1,1,-1,.1,80)
 prop(g,n,0,w,c,a)
 let b=new T.Box3().setFromObject(g),mid=b.getCenter(new V()),d=b.getSize(new V()),h=Math.max(d.y,d.x,d.z)*.7
 v.position.set(5,4,11).add(mid);v.lookAt(mid);v.left=-h*1.5;v.right=h*1.5;v.top=h;v.bottom=-h;v.updateProjectionMatrix();v.updateMatrixWorld()
 let render=software();render.setSize(360,240);render.render(scene,v)
 let ctx=canvas.getContext('2d');ctx.clearRect(0,0,360,240);ctx.drawImage(render.domElement,0,0)
}

function atelier(g,n){
 const navy='#315580',teal='#389b98',red='#d16d57',dark='#443c48'
 if(n===83){
 let wall=cream,trim='#b99153',roof='#338f83',stone='#c6a781'
  function gazebo(x,z,s=1,y=.04){
 let a=node(g,x,y,z,0,s)
 cyl(a,stone,0,.1,0,2.28,.18);cyl(a,cream,0,.21,0,2.13,.13)
 for(let i=0;i<8;i++){
 let q=node(a,0,0,0,(i+.5)*pi/4)
 cyl(q,wall,0,1.12,.9,.094,1.83);cyl(q,trim,0,.34,.9,.18,.23)
 for(let h of [1.84,1.92])cyl(q,trim,0,h,.9,.18,.061)
 if(i!==7&&i!==3){for(let h of [.34,.7])beam(q,wall,0,h,.9,.64,h,.64,.064)
 for(let j=1;j<5;j++)cyl(q,wall,j*.128,.51,.9-j*.052,.036,.36)}
 beam(q,trim,0,2.04,1.15,0,2.79,0,.049)}
 cyl(a,trim,0,1.99,0,2.49,.12)
 mesh(a,'m',roof,0,2.252,0,2.59,.5,2.59)
 mesh(a,'t',roof,0,2.705,0,1.57,.48,1.57)
 for(let i=0;i<8;i++){let q=node(a,0,0,0,(i+.5)*pi/4);beam(q,wall,0,2.04,1.28,0,2.5,.764,.052);beam(q,wall,0,2.5,.764,0,2.955,0,.042)}
 cyl(a,trim,0,2.996,0,.064,.34);ball(a,gold,0,3.2,0,.17)
 }

 gazebo(0,0,1,0)
 }else if(n===84){
 cyl(g,teal,0,.52,0,1.09,1);cyl(g,gold,0,.98,0,1.15,.1)
 for(let i=-1;i<2;i++){let p=node(g,i*.22,.77,0);p.rotation.z=-.31*i
 cyl(p,wood,0,.68,0,.135,1.42);cyl(p,cream,0,1.25,0,.18,.32)
 ball(p,[red,gold,navy][i+1],0,1.62,0,.26,.51,.27)}
 }else if(n===85){
 for(let i=-1;i<2;i++){let p=node(g,i*.82,0,i===0?.23:0)
 cyl(p,cream,0,.48,0,.79,.96);cyl(p,[red,teal,gold][i+1],0,.48,0,.81,.56);cyl(p,ink,0,1,0,.82,.09);cyl(p,[red,teal,gold][i+1],0,1.054,0,.71,.04)}
 }else if(n===86){
 cyl(g,navy,0,.1,0,1.62,.2)
 for(let [col,w,z] of [[gold,1.87,0],[navy,1.57,.08]]){
 box(g,col,0,1.53,z,w,1.26,.16)
 mesh(g,'g',col,0,.94,z,w,.86,.16).rotation.z=pi}
 for(let i=0;i<5;i++){let q=node(g,0,1.31,.21);q.rotation.z=1.257*i;mesh(q,'g',gold,0,.09,0,.44,.61,.08)}ball(g,gold,0,1.3,.2,.49)
 }else if(n===87){
 box(g,cream,0,.52,0,2.7,.77,1.39,true);box(g,navy,0,.58,0,2.73,.31,1.42)
 box(g,'#7195a0',0,1.12,0,1.62,.64,1.29);box(g,white,0,1.45,0,1.68,.11,1.38)
 for(let i of [-1,1]){box(g,i<0?red:navy,0,1.6,.29*i,.33,.21,.54)
 for(let k of [-1,1]){cyl(g,dark,i*.87,.32,k*.69,.64,.19).rotation.x=pi/2;ball(g,gold,0,.59,k*.73,.33,.32,.045);ball(g,cream,i*.87,.32,k*.8,.27,.27,.04)}}
 }else if(n===88){
 box(g,navy,0,1.07,0,1.9,1.75,.58);box(g,teal,0,1.07,.31,1.57,1.43,.06)
 for(let k of [-1,1])for(let j=-2;j<=2;j++){box(g,gold,k*1.05,1.07+j*.29,0,.31,.096,.13);box(g,gold,j*.31,1.07+k*.96,0,.094,.22,.13)}
 for(let k of [-1,1])beam(g,cream,-.24,.0+1.49,.39,-.24+k*.33,.64,.39,.125)
 box(g,cream,-.24,.93,.39,.41,.115,.13);box(g,cream,.39,1.06,.39,.13,.94,.13)
 }else if(n===89){
 cyl(g,navy,0,.1,0,1.8,.2);cyl(g,wood,0,.6,0,.14,1.14)
 for(let i=0;i<7;i++){let x=.99*cos(i*.898),y=1.36+.99*sin(i*.898);beam(g,teal,0,1.36,0,x,y,0,.092);ball(g,i%2?gold:'#a588cc',x,y,0,.39)}
 ball(g,navy,0,1.36,0,.8)
 }else if(n===90){
 cyl(g,wood,0,.56,0,.14,1.12);box(g,teal,0,1.45,0,1.79,1.52,.21,true)
 ball(g,cream,0,1.26,.16,.84,.6,.2);for(let i=-1;i<=1;i++)ball(g,cream,.43*i,1.87-.12*Math.abs(i),.15,.34,.41,.19)
 }else if(n===91){
 for(let i=-4;i<=4;i++)box(g,i%2?'#8fd9da':'#6dc4c9',i*.17,1.42,0,.18,2.84,.27)
 for(let k of [-1,1])for(let j=0;j<6;j++)ball(g,j%2?'#869d86':'#b3b6a5',k*.9,.29+j*.46,-.04,.52,.61,.68)
 for(let i=-3;i<=3;i++)ball(g,white,i*.23,.14,.18,.41,.26,.39)
 }else if(n===92){
 cyl(g,cream,0,.1,0,2.3,.2);cyl(g,teal,0,.68,0,1.49,1.13);cyl(g,cream,0,1.24,0,1.6,.13);cyl(g,'#805437',0,1.32,0,1.41,.04)
 for(let i=0;i<12;i++)ball(g,cream,.83+.39*cos(i*.524),.74+.38*sin(i*.524),0,.19)
 }else if(n===93){
 cyl(g,wood,0,.13,0,2.05,.26);ball(g,'#86c1bc',0,1,0,1.64,1.66,1.64);cyl(g,'#86c1bc',0,1.78,0,.92,.55);cyl(g,cream,0,2,0,1.17,.16);cyl(g,ink,0,2.09,0,.93,.02)
 }else planter(g,0,0,0,1.6,pink)
}
const slabShape=new T.Shape()
;[[-.49,-.31],[-.37,-.49],[.31,-.49],[.48,-.35],[.49,.28],[.36,.48],[-.31,.49],[-.49,.32]].forEach(([x,y],i)=>i?slabShape.lineTo(x,y):slabShape.moveTo(x,y))
slabShape.closePath()
geos.slab=new T.ExtrudeGeometry(slabShape,{depth:1,bevelEnabled:false})
geos.slab.translate(0,0,-.5);geos.slab.rotateX(-pi/2)
function pathCurve([k,loop,pts]){
 let top=pts[0][1]<0,pad=[.46,.68,.2,.46,.12,.19,.45,.18,.18,.43][k],bound=(v,a,b)=>Math.min(b,Math.max(a,v))
 const endPad=k===0&&pts.every(q=>q[0]===pts[0][0])?.06:pad
 let points=pts.map(([x,y])=>new V(bound((x-50)*Xunit,(top?-4.29:-4.88)+pad,(top?2.48:4.88)-pad),0,bound((y-50)*Zunit,(top?-6.54:-3.39)+endPad,(top?-3.4:3.39)-endPad))).filter((v,i,a)=>!i||v.distanceTo(a[i-1])>.04)
 if(loop&&points.length>2&&points.at(-1).distanceTo(points[0])<.04)points.pop()
 if(points.length>=2)return new T.CatmullRomCurve3(points,!!loop&&points.length>=3)
}
function paths(parent,data,level,mini=false){
 if(!data?.paths?.length)return
 let g=node(parent),flower=data.flower,pave=data.road,water='#65c5cb',borders=true,palette1=['#528450','#6f9e47','#87b757','#387954','#9dc765']
  function curve(points,closed=false){return new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)),closed)}
 function ring(x,z,r){return curve(Array.from({length:28},(_,i)=>[x+r*cos(i*pi/14),z+r*sin(i*pi/14)]),true)}
 function sample(c,t,off=0){let a=c.getPointAt(t),v=c.getTangentAt(t);return [a.x-v.z*off,a.z+v.x*off,Math.atan2(v.x,v.z)]}
 let hidden=()=>false,crosses=()=>false
 function strip(c,w,y,col,off=0){
 let N=Math.ceil(c.getLength()*10),pts=[]
 for(let i=0;i<=N;i++)for(let d of [-.5,.5]){
 let [x,z]=sample(c,i/N,off+d*w);pts.push([x,y,z])}
 let pos=[]
 for(let i=0;i<N*2;i+=2)if(!hidden((i+1)/(N*2)))for(let j of [0,1,2,1,3,2])pos.push(...pts[i+j])
 if(!pos.length)return
 let geo=new T.BufferGeometry();geo.userData.path=true;geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals()
 let m=new T.Mesh(geo,mats[col]??=new T.MeshLambertMaterial({color:col}));g.add(m)
 }
 function road(c,w=.76,y=.034){
 strip(c,w+.09,y,'#b79d77');strip(c,w,y+.004,pave)
 let n=Math.min(60,Math.round(c.getLength()/.36))
 for(let i=1;i<n;i++){let [x,z,r]=sample(c,i/n);box(g,'#d1bd98',x,y+.008,z,w,.005,.012).rotation.y=r}
 if(w>.56)strip(c,.012,y+.012,'#d1bd98')
 }
 function bloom(x,y,z,size,col){
 let q=node(g,x,y,z,rnd()*pi,size);q.rotation.x=.15+rnd()*.55
 if(mini){ball(q,col,0,0,0,1.47,.73,1.47);return}
 for(let j=0;j<5;j++)ball(q,col,.45*cos(j*1.257),0,.45*sin(j*1.257),.75,.44,.75)
 ball(q,'#ffbe48',0,.18,0,.6,.34,.6)
 }
 function bed(c,off=0,y=.034,w=.35,col=flower){
 if(!borders)return

 strip(c,w*.73,y,'#779653',off)
 let n=Math.min(mini?42:152,Math.ceil(c.getLength()/(mini?.26:.096)))
 for(let i=0;i<n;i++){
 seed=1879+17*i+Math.round((off+1)*3643);if(hidden((i+.4)/n))continue
 let [x,z]=sample(c,(i+.4)/n,off+(rnd()-.5)*w*.33)
 for(let k=mini?0:-1;k<=1;k++){
 let a=rnd()*6.28
 let f=mesh(g,'t',palette1[Math.floor(rnd()*5)],x+cos(a)*.053,y+.034,z+sin(a)*.053,.088,.081+rnd()*.044,.063)
 f.rotation.z=cos(a)*.94;f.rotation.x=sin(a)*.94
 }
 if(i%2===0)bloom(x,y+.096+rnd()*.022,z,.055+rnd()*.014,i%8===2?cream:i%10===0?'#ffd76f':col)
 }}
 function stream(c,w,y=.035){
 strip(c,w+.17,y,'#77a287');strip(c,w+.074,y+.008,'#a0e3dc');strip(c,w,y+.012,water)
 for(let i=0;i<Math.min(64,c.getLength()*5);i++){let t=rnd(),[x,z,r]=sample(c,t,(rnd()-.5)*w*.89),size=.11+rnd()*.18;if(hidden(t))continue;box(g,'#c2f0e5',x,y+.018,z,.02,.006,size).rotation.y=r}
 }
 let before=seed;seed=137
 for(let [k,loop,pts,gaps=[]] of data.paths){
 hidden=t=>inGap(gaps,t)
 crosses=(a,b)=>gaps.some((v,i)=>i%2===0&&v<=b*10000&&gaps[i+1]>=a*10000)
 seed=137+pts[0][0]*83+(pts[0][1]+60)*23+k*11
 let top=pts[0][1]<0
 if(top&&!level)continue
 let c=pathCurve([k,loop,pts]);if(!c)continue
 let y=(top?rise(level):0)+.043,L=c.getLength()
 if(k===0||k===1){
 // Split each course at a different joint. Small bevels catch the light.
 const n=Math.min(155,Math.max(1,Math.round(L/.345))),w=.89
 const tones=[-.04,.033,.071,-.012,.054].map(l=>'#'+new T.Color(pave).offsetHSL(0,0,l).getHexString())
 const clay='#'+new T.Color(pave).offsetHSL(0,-.12,-.16).getHexString()
 for(let j=0;j<n;j++){
 const t=(j+.5)/n
 if(hidden(t))continue
 const split=(j%2?.34:.64)+.065*sin(j*4.9)
 const [x,z,theta]=sample(c,t)
 const bend=c.getTangentAt((j+.95)/n).sub(c.getTangentAt((j+.05)/n))
 const curve=bend.x*cos(theta)-bend.z*sin(theta)
 for(const [u,v] of [[0,split],[split,1]]){
 const off=((u+v)/2-.5)*w
 const q=node(g,x+off*cos(theta),y,z-off*sin(theta),theta+.024*sin(7*j+v))
 const width=(v-u)*w-.012,d=Math.max(.055,L/n-Math.max(-.115,Math.min(.15,curve*off)))
 mesh(q,'slab',tones[(j*3+(u?2:0))%5],0,.052+.004*sin(j+u),0,width,.055,d*.94)
 if(!mini)mesh(q,'slab',clay,0,.024,0,width+.012,.044,d*.98)
 }
 }
 if(k===1){bed(c,.539,y+.008,.21);bed(c,-.539,y+.008,.21)}
 }
 if(k===2)bed(c,0,y+.006,.29)
 if(k===6||k===9){
 let stone=k===6,n=Math.max(1,Math.min(160,Math.round(L/(stone?.28:.17)))),posts=Math.max(1,Math.min(68,Math.ceil(L/.61)))
 let base=stone?'#948c82':'#875434',cap=stone?'#ded7c5':'#dda875'
 let arch=t=>y+.105+Math.min(.23,L*.1)*sin(pi*t)
 for(let i=0;i<n;i++){
 if(hidden((i+.5)/n))continue
 let t=(i+.5)/n,[x,z,r]=sample(c,t),q=node(g,x,arch(t),z,r)
 q.rotation.x=-Math.atan((arch((i+1)/n)-arch(i/n))*n/L)
 box(q,base,0,-.046,0,.74,.115,L/n*1.035)
 box(q,stone?['#ded6c7','#c8bfae','#ece6d4'][i%3]:i%2?cap:'#c08d5b',0,.03,0,.74,.06,L/n*.93)
 }
 for(let side of [-.335,.335]){
 let prev
 for(let j=0;j<=posts;j++){
 if(hidden(j/posts)){prev=null;continue}
 let t=j/posts,[x,z]=sample(c,t,side),h=arch(t)
 box(g,base,x,h+.135,z,.085,.37,.085)
 box(g,cap,x,h+.34,z,.124,.06,.124)
 if(prev&&!crosses((j-1)/posts,t))beam(g,cap,...prev,x,h+.275,z,.064)
 prev=[x,h+.275,z]
 }}
 }
 if(k===7||k===8){
 let n=Math.max(2,Math.min(mini?52:154,Math.ceil(L/(mini?.19:.085))))
 for(let i=0;i<n;i++){
 if(hidden((i+.5)/n))continue
 let [x,z,r]=sample(c,(i+.5)/n)
 let patch=node(g,x,y+.005,z,r)
 for(let a of (mini?[0]:[-1,0,1])){
 let u=.086*a+.012*cos(i*5+a),v=.027*sin(i*7+a*4)
 if(k===8&&!mini){
 for(let j=0;j<3;j++){let b=j*2*pi/3+i;ball(patch,['#689d54','#88b464','#79ab58'][(i+1+a)%3],u+.023*cos(b),.032,v+.023*sin(b),.06,.024,.057)}
 if(i%8===3&&a===0)ball(patch,cream,u,.064,v,.044)
 }else mesh(patch,'t',i%3?'#75a257':'#96b962',u,.033,v,mini?.14:.079,.092+.021*cos(i+a),.079).rotation.z=.36*sin(i+a)
 }}
 }
 if(k===3)stream(c,.71,y+.014)
 if(k===4){let n=Math.min(55,Math.ceil(c.getLength()/.34))
 for(let j=0;j<=n;j++){if(hidden(j/n))continue;let [x,z,r]=sample(c,j/n);box(g,cream,x,y+.21,z,.11,.43,.15).rotation.y=r
 if(j&&!crosses((j-1)/n,j/n)){let [u,v]=sample(c,(j-1)/n);for(let a of [.16,.33])beam(g,cream,x,y+a,z,u,y+a,v,.071)}}}
 if(k===5){let n=Math.min(60,Math.ceil(c.getLength()/.31));for(let j=0;j<=n;j++){if(hidden(j/n))continue;let [x,z,r]=sample(c,j/n);box(g,j%2?'#688e53':'#779d5a',x,y+.16,z,.37,.325,.43).rotation.y=r}}
 }
 seed=before
 if(!mini&&['studio','visit'].includes(active))bake(g)
}

// The reward pieces use their own materials, silhouettes and miniatures on the village map.
let glimmers=[],effectTimer=0
function shimmer(g,n){
 if(!renderer?.isWebGLRenderer||!['studio','visit','intro'].includes(active)||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||glimmers.length>=9)return
 let group=node(g),bits=[]
 for(let j=0;j<12;j++){
 let bit=ball(group,n===95?(j%2?'#fff5df':'#ffaec2'):n===96?'#ffef93':j%2?'#dcffff':'#fffba7',0,0,0,.101)
 bits.push(bit)
 }
 let wings=[]
 g.traverse(o=>{if(o.userData.flutter)wings.push(o)})
 glimmers.push(t=>{
 for(let j=0;j<bits.length;j++){
 let bit=bits[j],p=(t*(n===97?.72:.234)+j*.38197)%1,q=j*2.4+t*.83
 if(n===95){
 bit.position.set(sin(q*.71+j)*1.6,.16+(1-p)*2.74,cos(j*2.39)*.75+.45+.19*sin(q))
 bit.rotation.set(q,.3,t*2.6+j);bit.scale.set(.137,.064,.098)
 }else if(n===96){
 bit.position.set(1.52*sin(q),.64+3*p,1.52*cos(q))
 bit.scale.setScalar(.045+.093*sin(p*pi))
 }else if(j%2){
 bit.position.set(sin(j*8)*.435,2.15-p*1.75,1.45+.15*p);bit.scale.set(.048,.28,.048)
 }else{
 bit.position.set(1.69*sin(q),1.39+.27*sin(2*q),1.69*cos(q));bit.scale.setScalar(.119)
 }
 }
 for(const w of wings)w.rotation.y=w.userData.flutter*(.39+.39*sin(3.62*t))
 })
}
function treasure(g,n){
 const mini=active==='town'&&g.parent?.parent,brass='#c48143',gilt='#ffcf69',sun='#fff3a0',mint='#327974',jade='#52c2af',rose='#fa87a7',milk='#fff2df',plum='#734d64',lilac='#aa91dd',pool='#58c9e1'
 function star(q,x,y,z,s,c=sun){
 let a=node(q,x,y,z,0,s)
 if(mini){ball(a,c,0,0,0,.62);return}
 for(let k=0;k<5;k++){let arm=node(a);arm.rotation.z=k*2*pi/5;mesh(arm,'t',c,0,.22,0,.39,.64,.24)}
 }
 function moon(q,x,y,z,s){
 let a=node(q,x,y,z,0,s)
 for(let j=0;j<=18;j++){
 let t=.94+4.24*j/18,d=.05+.34*sin(pi*j/18)
 ball(a,gilt,cos(t),sin(t),0,d+.016,d+.045,d)
 ball(a,sun,cos(t)+.04,sin(t),.068,d*.85,d,d*.76)
 }
 }
 function jewel(q,x,y,z,s,c){
 let a=node(q,x,y,z,0,s)
 mesh(a,'t',milk,0,.28,0,.83,.56,.83)
 mesh(a,'t',c,0,-.43,0,.83,.86,.83).rotation.x=pi
 cyl(a,gilt,0,0,0,.85,.068)
 }
 function floret(q,x,y,z,s,c){
 let a=node(q,x,y,z,.2,s);a.rotation.x=-.55
 if(mini){ball(a,c,0,0,0,1.24);return}
 for(let j=0;j<5;j++)ball(a,c,.39*cos(j*1.257),.39*sin(j*1.257),0,.61,.61,.43)
 ball(a,gilt,0,0,.18,.41)
 }
 function rim(q,r,y,h,c){cyl(q,c,0,y,0,2*r,h)}
 if(n>=98){
 rim(g,.91,.11,.22,brass);rim(g,.84,.26,.16,gilt);rim(g,.74,.38,.13,mint)
 cyl(g,gilt,0,1,0,.13,1.3)
 if(n===98){
 for(let i=-1;i<=1;i++){
 beam(g,mint,0,.4,0,.53*i,1.8-.36*Math.abs(i),0,.11)
 for(let j=-1;j<=1;j++)ball(g,j?rose:'#ffbec8',i*.53+j*.15,1.99-.36*Math.abs(i),j?0:.11,.37,.75,.36).rotation.z=-j*.38
 }
 }else if(n===99){
 for(let i=0;i<4;i++){const q=node(g,0,1.59,0);q.rotation.z=pi*i/2+.68;for(let s of [-1,1])ball(q,i%2?jade:'#7ac643',s*.2,.51,0,.54,.86,.39).rotation.z=-s*.34}
 ball(g,gilt,0,1.6,.15,.33)
 }else if(n===100){star(g,0,1.58,0,2,gilt);ball(g,sun,0,1.59,.15,.57)}
 else if(n===101){
 for(let s of [-1,1]){for(let j of [0,1]){
 ball(g,j?lilac:rose,.61*s,1.23+j*.85,0,1.37,.89,.32).rotation.z=s*(j?.78:-.47)
 ball(g,milk,.81*s,1.1+j*1.19,.16,.42,.38,.09)}
 beam(g,brass,0,1.83,0,s*.34,2.5,0,.06)}
 ball(g,gilt,0,1.63,0,.29,1.47,.53)
 }else if(n===102){moon(g,0,1.53,0,1.08);star(g,.3,1.51,0,1.11,rose)}
 else if(n===103){for(let i=-1;i<=1;i++)jewel(g,.62*i,1.62-.42*Math.abs(i),0,i?.97:1.72,i?pool:lilac)}
 else if(n===104){
 for(let s of [-1,1]){beam(g,brass,0,.49,0,s*.82,1.18,0,.24);beam(g,gilt,s*.82,1.18,0,s*.61,2.51,0,.21);ball(g,rose,s*.61,2.51,0,.35)}
 beam(g,gilt,-.7,2,0,.7,2,0,.14)
 for(let j=-2;j<=2;j++)cyl(g,sun,j*.23,1.46,0,.046,1.17)
 }else{
 mesh(g,'m',milk,0,1,0,1.1,1.45,1.1);rim(g,.62,1.68,.19,plum);rim(g,.41,2,.53,sun)
 mesh(g,'t',rose,0,2.53,0,1.39,.69,1.39);star(g,0,2.97,0,.54)
 }
 return
 }
 if(n===95){
 rim(g,1.52,.098,.18,'#729472');rim(g,1.46,.194,.068,'#a5c37b')
 for(let i=0;i<17;i++){
 let a=i*2.38,r=1.27*Math.sqrt((i+.1)/17)
 ball(g,i%2?'#ffc3cf':milk,cos(a)*r,.236,sin(a)*r,.121,.029,.068).rotation.y=a
 }
 let bark='#8b5448'
 for(let d of [-1,1]){
 beam(g,bark,d*.79,.15,-.44,d*1.07,1.48,-.42,.28)
 beam(g,bark,d*1.07,1.44,-.42,d*.64,2.39,-.4,.24)
 beam(g,bark,d,1.31,-.42,d*1.45,2.21,-.26,.16)
 for(let j=0;j<4;j++){
 let x=d*(.86+.17*j),y=2.43-.15*j
 cyl(g,brass,x,y-.32,0,.024,.76);ball(g,rose,x,y-.72,0,.12,.23,.12)
 if(j%2===0)star(g,x,y-.9,0,.25)
 }}
 beam(g,bark,-1.1,2.37,-.35,1.1,2.37,-.35,.17)
 for(let i=0;i<30;i++){
 let a=i*2.4,r=Math.sqrt(i/30),x=1.43*cos(a)*r,z=.93*sin(a)*r-.27,y=3.03-.83*r*r+.09*sin(i*4)
 let c=['#f896ad','#ffb1be','#ffcad0','#f990ac','#ffc1c5'][i%5]
 ball(g,c,x,y,z,1.02,.79,.89)
 if(!mini||i%3===0)floret(g,x,y+.22,z+.32,.225,i%2?milk:'#ffe1cf')
 }
 for(let d of [-1,1])beam(g,brass,d*.42,2.48,.52,d*.42,.68,.52,.032)
 box(g,brass,0,.63,.52,1.13,.13,.5);box(g,rose,0,.724,.52,1.07,.1,.44)
 moon(g,-.05,1.38,.39,.71);star(g,.2,1.45,.59,.48)
 for(let j=0;j<14;j++){
 let a=j*.35+.78
 let x=1.31*sin(a),z=1.27*cos(a)
 ball(g,mint,x,.3,z,.46,.31,.44);floret(g,x,.47,z,.21,j%2?milk:rose)
 }
 for(let j=0;j<6;j++)star(g,1.65*sin(j*2),2.87+.8*cos(j*3),.98*cos(j),.27)
 }else if(n===96){
 for(let j=0;j<3;j++)rim(g,1.56-.11*j,.092+j*.137,.154,j===1?brass:milk)
 rim(g,1.21,.46,.042,jade);rim(g,.92,.5,.07,milk)
 for(let j=0;j<8;j++){
 let q=node(g,0,0,0,j*pi/4+pi/8)
 cyl(q,milk,0,1.38,1.21,.124,1.91)
 for(let y of [.59,2.11])cyl(q,gilt,0,y,1.21,.232,.171)
 for(let m=0;m<4;m++){
 let a=m*1.7
 ball(q,mint,.1*cos(a),.79+.3*m,1.21+.09*sin(a),.196,.26,.132)
 if(!mini)floret(q,.11*cos(a),.89+.3*m,1.29,.143,m%2?rose:lilac)
 }
 let last
 for(let l=0;l<=5;l++){
 let t=l*pi/10,pt=[0,2.31+1.11*sin(t),1.39*cos(t)]
 if(last)beam(q,gilt,...last,...pt,.061)
 last=pt
 }
 }
 rim(g,1.45,2.3,.154,mint);rim(g,1.51,2.39,.062,gilt)
 for(let j=0;j<4;j++){let t=j*pi/8;rim(g,1.355*cos(t),2.53+.877*sin(t),.296,[jade,'#72d6d6','#80ddcf','#c4f4df'][j])}
 for(let j=0;j<16;j++){
 let q=node(g,0,0,0,j*pi/8)
 ball(q,j%2?jade:mint,0,2.32,1.37,.46,.44,.28)
 if(!mini)jewel(q,0,2.035,1.39,.161,lilac)
 }
 cyl(g,gilt,0,3.49,0,.18,.3)
 for(let d of [-1,1]){
 let q=node(g,0,3.64,0,d*.48);q.userData.flutter=d
 for(let i=0;i<2;i++){
 let x=d*(i?.34:.46),y=i?-.2:.24
 let a=node(q,x,y,0);a.rotation.z=-d*(i?1.96:.76)
 ball(a,plum,0,0,0,.72,1.27,.186);ball(a,i?rose:lilac,0,0,.047,.6,1.13,.166)
 ball(a,milk,0,.26,.13,.22,.27,.06);ball(a,gilt,0,-.19,.13,.14,.18,.05)
 }
 beam(g,brass,0,3.82,0,d*.22,4.24,0,.032);ball(g,sun,d*.22,4.24,0,.12)
 }
 ball(g,brass,0,3.71,0,.21,.91,.21)
 jewel(g,0,1.27,0,.76,'#61c6cb')
 }else{
 rim(g,1.64,.106,.205,'#8780aa');rim(g,1.59,.207,.095,gilt);rim(g,1.51,.263,.091,pool)
 for(let j=0;j<15;j++){
 let t=2*pi*j/15,x=1.48*cos(t),z=1.48*sin(t)
 ball(g,j%2?'#bca9d9':'#a5a2d6',x,.247,z,.43,.27,.39)
 if(j%3===1)jewel(g,x,.57,z,.303,'#8a82de')
 }
 let a=node(g,0,2.04,-.09)
 mesh(a,'t','#786690',0,-.53,0,2.59,1,2.59).rotation.x=pi
 rim(a,1.39,-.083,.215,'#9782bb');rim(a,1.436,.033,.065,gilt);rim(a,1.36,.121,.131,'#83bfac')
 for(let d of [-1,0,1]){
 let q=node(a,d*.79,0,d?.18:-.25,0,d?.68:1)
 cyl(q,milk,0,.79,0,.98,1.42);cyl(q,gilt,0,1.5,0,1.14,.14)
 for(let j=0;j<6;j++){
 let w=node(q,0,0,0,j*pi/3)
 box(w,plum,0,.94,.479,.218,.437,.047);box(w,sun,0,.94,.498,.132,.336,.047)
 }
 for(let j=0;j<3;j++)mesh(q,'t',['#6754a6','#9674c9','#ac9ce6'][j],0,2.085+j*.27,0,1.32-j*.34,1.19-j*.28,1.32-j*.34)
 if(!d){
 box(q,brass,0,.49,.51,.48,.67,.125);ball(q,brass,0,.79,.51,.49,.48,.127)
 box(q,plum,0,.48,.565,.36,.616,.119);ball(q,plum,0,.768,.565,.37,.35,.12)
 box(q,gilt,0,.5,.633,.019,.63,.016);star(q,0,.664,.642,.16)
 for(let i=0;i<4;i++)box(q,i%2?milk:'#ded3fc',0,.238-.013*i,.71+i*.139,.49+.077*i,.086,.149)
 }
 star(q,0,3.13,0,.51)
 }
 for(let j=0;j<16;j++){let t=j*2*pi/16;if(sin(t)>.83)continue;ball(a,j%2?'#dfd3ed':milk,1.26*cos(t),.2,1.18*sin(t),.66,.43,.61)}
 for(let d of [-1,1])for(let i=0;i<4;i++){
 let x=d*(.47+.18*i),z=1.04-.133*i
 ball(a,mint,x,.27,z,.32,.21,.37)
 floret(a,x,.413,z,.176,i%2?rose:sun)
 }
 for(let i=-3;i<=3;i++){
 let x=i*.141,z=1.326-.039*Math.abs(i)
 box(g,['#9cecf3','#61d6f1','#d6ffff','#7cdafa'][(i+3)&3],x,1.225,z,.155,1.84,.22)
 ball(g,'#e5fffa',x,.36,z,.34,.29+.1*cos(i*5),.39)
 }
 for(let j=0;j<8;j++){
 let t=2*pi*j/8
 star(g,1.49*cos(t),1.18+.26*sin(t*3),1.23*sin(t),.31)
 }
 moon(a,-1.22,1.78,-.23,.53)
 }
}
let bloomCount=-1
let dewSignature='',landing
function cloud(g,fx){
 if(!fx?.includes(1))return
 const y=g.position.y
 g.position.y+=1.58
 const q=node(g,0,0,0)
 for(let j=0;j<12;j++){
 const a=j*pi/6
 ball(q,j%3?'#fffafa':'#e4edff',1.86*cos(a),-.23+.12*cos(a*3),1.68*sin(a),1.73,1.14+.35*sin(a*5),1.69)
 }
 ball(q,'#dee5ff',0,-.29,0,4.22,.91,3.63)
 if(active==='town')return
 const move=t=>g.position.y=y+1.58+.115*sin(1.7*t)
 glimmers.push(move)
}
function gardenMagic(p,fx=[],arr=[],design,preview=false){
 const home=arr.find(r=>isHome(r[0]))
 const x=home?(home[1]-50)*Xunit:0,z=home?(home[2]-50)*Zunit:preview?-.85:0,y=home?floorY(home[2]):0
 const size=home?home[3]*factor(home[0]):.814,turn=(home?.[5]||0)*pi/4
 landing=new V(x+sin(turn)*size*2.5,y+.1,z+cos(turn)*size*2.5)
 const updates=[]
 if(fx.includes(7)){
 const q=node(p,0,0,preview?-2.86:level?-6.44:-3.27)
 ;['#ff857d','#ffbd74','#ffe68d','#99da99','#75ddea','#93afff','#cb9bed'].forEach((c,j)=>{
 const r=4.02-j*.126
 for(let k=0;k<30;k++){
 const a=k*pi/30,b=a+pi/30
 beam(q,c,r*cos(a),.14+.83*r*sin(a),0,r*cos(b),.14+.83*r*sin(b),0,.14)
 }})
 for(const s of [-1,1])for(let i=-1;i<=1;i++)ball(q,'#fff9ed',s*3.67+i*.45,.27,0,.99,i?.54:.92,.72)
 }
 if(fx.includes(2))for(let i=0;i<17;i++){
 const q=node(p,x+2.55*cos(i*2.4),y+.85+i%5*.53,z+1.86*sin(i*2.4))
 for(let k=0;k<3;k++)ball(q,k?'#fff5a6':'#ffdc71',0,0,0,k===0?.45:.067,k===1?.6:.067,k===2?.45:.067)
 updates.push(t=>{q.scale.setScalar(.05+.97*Math.pow(.5+.5*sin(3*t+i*3.8),2));q.rotation.y=t*.7})
 }
 if(fx.includes(3))for(let i=0;i<4;i++){
 const q=node(p),wings=[]
 ball(q,'#563849',0,0,0,.072,.09,.32)
 for(const s of [-1,1]){
 const wing=node(q);wings.push(wing)
 for(const k of [-1,1]){
 const c=['#43c9ff','#ff9762','#bb89ff','#ffb3d2'][i],r=k<0?.32:.25
 ball(wing,'#513d57',s*r*.6,0,k*.12,r+.05,.046,r+.04)
 ball(wing,c,s*r*.6,.023,k*.12,r,.055,r*.92)
 ball(wing,'#fffbd6',s*r*.86,.05,k*.15,.08,.033,.081)
 }}
 updates.push(t=>{let a=t*(.58+i*.083)+i*1.65;q.position.set(3.58*sin(a),.98+.6*i+.37*sin(3*a),1.2+1.61*cos(a*2+i));q.rotation.y=Math.atan2(3.58*cos(a),-3.22*sin(a*2+i));wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.58+.55*sin(t*12+i)))})
 }
 if(fx.includes(4)){
 function koi(g,i,scale=1){
 const q=node(g,0,0,0,0,scale),c=['#ff762e','#fff7df','#ffb32d'][i%3]
 ball(q,c,0,0,0,.19,.13,.42)
 ball(q,i%2?'#ff6a36':'#fffbe5',0,.038,.04,.18,.1,.115)
 for(let s of [-1,1]){
 ball(q,c,s*.056,0,-.24,.11,.056,.19).rotation.y=-s*.6
 ball(q,'#383432',s*.063,.047,.123,.039)
 }
 return q
 }
 const ponds=arr.filter(r=>r[0]===9)
 if(preview){prop(node(p,-2.67,0,.56,0,1.03),9,0);ponds.push([9,50-2.67/Xunit,50+.56/Zunit,1.03/factor(9)])}
 for(const r of ponds.slice(0,5)){
 const g=node(p,(r[1]-50)*Xunit,floorY(r[2]),(r[2]-50)*Zunit,0,r[3]*factor(9))
 for(let i=0;i<3;i++){const q=koi(g,i);updates.push(t=>{const a=t*.88+i*2.1;q.position.set(.7*sin(a),.323,.53*cos(a));q.rotation.y=a+pi/2+.17*sin(t*8)})}
 }
 if(!preview)for(const path of (design?.paths||[]).filter(r=>r[0]===3).slice(0,7)){
 const curve=pathCurve(path);if(!curve)continue
 const h=floorY(path[2][0][1])+.097,L=curve.getLength()
 for(let i=0;i<Math.min(4,Math.ceil(L/2));i++){
 const q=koi(p,i,.73)
 updates.push(t=>{const a=t*.84/Math.max(1,L)+i*1.59,u=.5-.48*cos(a),v=curve.getPointAt(u),d=curve.getTangentAt(u)
 q.visible=!inGap(path[3]||[],u);q.position.set(v.x,h,v.z);q.rotation.y=Math.atan2(d.x,d.z)+(sin(a)<0?pi:0)+.13*sin(t*10)})
 }}
 }
 if(fx.includes(5))for(let i=0;i<30;i++){
 const q=ball(p,i%2?'#ff92ab':'#ffccd6',0,0,0,.2,.048,.125)
 updates.push(t=>{let a=(i*.618+t*.177)%1;q.position.set(3.9*sin(i*5.7)+.85*sin(a*5),4.7*(1-a),2.6*cos(i*2.4)+.38*cos(a*8));q.rotation.set(i+3*t,2*t,i+t)})
 }
 if(fx.includes(6))for(let i=0;i<9;i++){
 const q=node(p,0,0,0,0,.68+i%3*.24)
 for(let j=0;j<14;j++){const a=pi*j/7,b=a+pi/7;beam(q,['#affbff','#ffcff5','#fff9be'][Math.floor(j/5)],.24*cos(a),.24*sin(a),0,.24*cos(b),.24*sin(b),0,.032)}
 ball(q,'#ffffff',-.095,.127,0,.092,.054,.05)
 updates.push(t=>{q.position.set(3.51*sin(i*2)+.37*sin(2*t+i),.19+4.32*((.13*t+i*.618)%1),1+1.51*cos(i*7));q.quaternion.copy(cam.quaternion)})
 }
 if(updates.length){
 const animate=t=>updates.forEach(f=>f(t))
 animate(performance.now()/1000);glimmers.push(animate)
 }
}
let deliveryRoot
function deliver(name,hint){
 if(!host||!landing)return
 camera()
 deliveryRoot?.removeFromParent()
 const world=scene,origin=landing.clone(),unit=Math.min(2.5,Math.max(.8,cam.top*.34))
 const baseNode=deliveryRoot=node(world,origin.x,origin.y,origin.z,angle-.43,unit)
 const gift=node(baseNode),ribbon='#ffcf58',trim='#fff0a8'
 box(gift,'#da4862',0,.42,0,1.08,.84,1.08,true)
 box(gift,'#ff7780',0,.87,0,1.18,.22,1.18,true)
 for(let i=0;i<2;i++){
 const wrap=node(gift,0,0,0,i*pi/2)
 box(wrap,ribbon,0,.42,0,.205,.84,1.096)
 box(wrap,trim,0,.88,0,.203,.232,1.198)
 }
 for(let side of [-1,1]){
 const loop=node(gift,0,1,0,side*.14)
 let prev
 for(let j=0;j<=16;j++){
 const t=j*pi/8,x=.248*(1-cos(t)),pos=[side*x,.47*x+.116*sin(t),0]
 if(prev)beam(loop,j<8?trim:ribbon,...prev,...pos,.076)
 prev=pos
 }
 box(loop,ribbon,side*.2,.037,.21,.13,.048,.52).rotation.y=side*.69
 }
 ball(gift,ribbon,0,1.09,0,.25,.23,.27)
 const shadow=ball(baseNode,'#9b845e',0,-.04,0,1,.03,1)
 const dust=Array.from({length:32},(_,i)=>{
 const spark=i%2,o=node(baseNode)
 if(spark){
 for(const r of [0,pi/2])ball(o,i%3?trim:white,0,0,0,.06,.36,.06).rotation.z=r
 }else ball(o,i%4?'#fff1cf':'#e8d1ac',0,0,0,.51,.32,.46)
 return o
 })
 const start=performance.now(),height=cam.top*2.6/unit
 let announced=false
 function drop(now){
 if(world!==scene||baseNode!==deliveryRoot||!host.isConnected)return
 const t=Math.max(0,(now-start)/1000),f=Math.min(1,t/.84),u=Math.max(0,t-.84)
 if(t>2.75){world.remove(baseNode);deliveryRoot=null;schedule();return}
 const bounce=Math.abs(sin(u*9))*Math.exp(-5*u),end=Math.min(1,(2.75-t)/.38)
 gift.position.y=height*(1-f*f)+.69*bounce
 gift.rotation.y=(1-f)*2.37;gift.rotation.z=.22*sin(pi*f)+bounce*.22
 const squash=f<1?0:.18*Math.exp(-10*u)*cos(u*18)
 gift.scale.set((1+squash)*end,(1-squash)*end,end)
 shadow.scale.set(1.43*(.32+.68*f)*end,.03,1.21*(.32+.68*f)*end)
 dust.forEach((o,i)=>{
 const p=Math.min(1,u/(i%2?1.19:.75)),a=i*2.4,r=.43+(1-(1-p)**3)*(1+i%5*.22)
 o.visible=p>0&&p<1
 o.position.set(r*cos(a),i%2?.31+sin(p*2.6)*(1+i%4*.46):.14+p*.31,r*sin(a))
 o.scale.setScalar(sin(p*pi)**.6);o.rotation.z=i%2?p*2:0
 })
 if(u>.35&&!announced){announced=true;note(name+' 도착!'+(hint?' '+hint:''))}
 schedule();requestAnimationFrame(drop)
 }
 drop(start)
}
function grow(score,fx=[]){
 if(active==='intro'&&dewSignature!==fx.join(',')){bloomCount=-1;dewSignature=fx.join(',')}

 if(active!=='intro'||score===bloomCount)return
 target.y=fx.includes(1)?1.94:fx.includes(7)?1.46:1.02;glimmers=[];bloomCount=score;clear(group);seed=351
 lawn(group,0);box(group,'#f5dfb0',0,.044,1.87,1.09,.049,3.09)

 for(let d of [-1,1]){
 tree(group,3.7*d,-1.84,2,.7)
 for(let j=0;j<5;j++)bush(group,d*(1.38+j*.58),-2.8,.72)
 }
 for(let j=0;j<15;j++){
 let side=j%2?1:-1,x=side*(.85+(Math.floor(j/2)%4)*.72),z=1.72+Math.floor(j/8)*.87
 if(j<score){
 let q=node(group,x,0,z,0,.43)
 cyl(q,leaf,0,.58,0,.09,1.18)
 for(let k of [-1,1])ball(q,leaf,k*.24,.51,0,.63,.21,.29).rotation.z=k*.47
 for(let m=0;m<6;m++)ball(q,[cream,pink,gold,'#d1a1ee'][j%4],.22*cos(m*pi/3),1.21+.2*sin(m*pi/3),0,.32)
 ball(q,'#ef9d48',0,1.21,.09,.34)
 }else ball(group,'#a9935a',x,.057,z,.22,.14,.18)
 }
 bake(group)
 const cottagePreview=node(group,0,0,-.85,0,.814)
 prop(cottagePreview,0,0);cloud(cottagePreview,fx)
 gardenMagic(group,fx,[],null,true)
 schedule()
}
function prop(g,n,h,wall=-1,roofId=-1,accent=-1){
 const prior=seed;seed=103+n*719
 try{return buildProp(g,n,h,wall,roofId,accent)}finally{seed=prior}
}
function buildProp(g,n,h,wall,roofId,accent){
 if(isHome(n)){
 let [w,c,a]=colors([n,0,0,0,0,0,wall,roofId,accent])
 if(n>=72)return newHome(g,n,w,c,a)
 if(n===3)greenhouse(g,w,c)
 else if(n>=66)specialHouse(g,n,w,c)
 else cottage(g,n,h,w,c)
 return details(g,n,w,c,a)
 }
 if(h&&n>=4){
   prop(g,n,0,wall,roofId)
   g.traverse(o=>{if(o.isMesh&&o.material.color){let co=hue('#'+o.material.color.getHexString(),h);o.material=mats[co]??=new T.MeshLambertMaterial({color:co})}})
   return
 }
 if(n>=95)return treasure(g,n)
 if(n>=83)return atelier(g,n)
 if(n>=78)return smallDecor(g,n)
 if(n===14||n>=75||n>=62&&n<=65)return grassPatch(g,n)
 if(n>=48)return extra(g,n,h)

 if(n<8)return tree(g,0,0,n-4,1,h)
 shade(g,0,0,1.9,1.29)
 let c=hue(['#c66e5d','#7193aa','#d2a04e','#799f80'][n%4],h),b=(co,x,y,z,w,a,d)=>box(g,co,x,y,z,w,a,d,true),o=(co,x,y,z,w,a,d)=>ball(g,co,x,y,z,w,a,d),u=(co,x,y,z,w,a)=>cyl(g,co,x,y,z,w,a)
 if(n===8)return fountain(g)
 if(n===9){u('#cab89b',0,.11,0,2.6,.18);u(sky,0,.22,0,2.37,.08);for(let i=0;i<6;i++)o(leaf,.8*cos(i),.27,.7*sin(i),.47,.08,.45);o(pink,.7,.39,0,.32);return}
 if(n===15)return bridge(g,0,0)
 if([10,14,28].includes(n)){if(n===10)b(wood,0,.28,0,2,.56,1);if(n===28){u(c,0,.44,0,.85,.9);for(let i=-1;i<=1;i++){beam(g,leaf,0,.86,0,i*.42,1.44,0,.055);o(i?pink:gold,i*.42,1.5,0,.57)}return}for(let i=0;i<9;i++)bush(g,.63*cos(i*2.4),.21*sin(i*2.4),.72+(.22*cos(i)));for(let i=0;i<8;i++)o(i%2?c:gold,.75*cos(i),.84+.16*cos(i),.33*sin(i),.34);return}
 if(n===11){b(wood,0,.61,0,2,.17,.87);b(c,0,1.14,-.36,2,.53,.14);for(let x of [-.77,.77])b(wood,x,.32,0,.15,.64,.72);return}
 if(n===13){for(let x of [-.5,.34]){u(cream,x,.37,0,.43,.74);o('#da6854',x,.82,0,.94,.61,.94);o(white,x,1,.27,.18)}return}
 if([12,23,32,37,38].includes(n)){
 let cat=n===32||n===37,dog=n===23,f=hue(cat?'#e8af79':dog?'#ce9056':'#fff2db',h)
 o(f,0,.57,0,1.08,1.14,.9);o(cream,0,.52,.31,.69,.76,.49);o(f,0,1.25,.04,1.26,1.08,1.08)
 for(let x of [-1,1]){o(ink,x*.24,1.31,.55,.10,.15,.1);o(pink,x*.38,1.17,.46,.14,.1,.08);o(cream,x*.32,.16,.32,.42,.29,.45)
 if(cat)mesh(g,'t',f,.39*x,1.75,0,.48,.66,.52).rotation.z=-x*.28
 else o(dog?wood:f,x*(dog?.58:.25),dog?1.26:1.98,0,.37,dog?.9:1,.36).rotation.z=x*.16}
 o(cream,0,1.14,.54,.41,.27,.18);o(ink,0,1.2,.64,.15,.11,.09);u(c,0,.86,0,.96,.15);o(gold,0,.81,.49,.14)
 if(n===37)u(pink,0,.18,0,1.66,.38);return
 }
 if(n===33||n===34||n===21){u(c,0,.29,0,1.52,.6);if(n===33){u('#f4dcaf',0,.89,0,1.32,.85);u(wood,0,1.39,0,1.4,.2);o(white,0,.88,.67,.42)}else for(let i=0;i<11;i++)o(i%2?wood:gold,.45*cos(i*2),.58+.12*sin(i),.43*sin(i*2),.4);return}
 if(n===35||n===39){b(c,0,.61,0,1.64,1.22,1.37);b(ink,0,.49,.7,.82,.99,.07);if(n===35)mesh(g,'g',wood,0,1.19,0,2,.8,1.69);else for(let i=-2;i<=2;i++)b(cream,.16*i,.5,.76,.04,1,.06);return}
 if(n===22||n===36){b(cream,0,.69,0,1.85,1.3,.72);b(leaf,0,.68,.38,.74,.23,.08);b(leaf,0,.68,.38,.23,.75,.08);b(wood,0,1.45,0,.85,.3,.26);if(n===36){for(let i=0;i<14;i++)o(ink,.77*cos(i*.3-.49),.7-.53*sin(i*.3-.49),.54,.22);o(c,.74,.99,.6,.45)}return}
 if(n===16||n===41){for(let x of [-1,1])beam(g,wood,.72*x,0,0,.14*x,2.31,0,.12);b(white,0,1.32,.12,1.88,1.36,.14);b(sky,0,1.32,.21,1.69,1.18,.04);o(gold,.39,1.53,.25,.44);o(leaf,-.31,1.04,.27,1.12,.53,.09);return}
 if(n===17||n===46){if(n===17){for(let x of [-1,1])b(white,x,.73,0,.13,1.46,.13);b(white,0,1.46,0,2.13,.13,.13);for(let i=-4;i<=4;i++)b(cream,i*.2,.69,-.09,.026,1.38,.03)}
 else{b(wood,0,1,0,.1,2,.1);b(white,0,2,0,1.4,.84,.12);u(c,0,1.86,.39,.7,.1)}
 o(n===17?white:'#e78d45',.36,.43,.56,.87);for(let j=0;j<5;j++)o(ink,.36+.39*cos(j*1.26),.43+.39*sin(j*1.26),.72,.18);return}
 if(n===18){o(wood,0,.62,0,1.12,1.24,.49);o(wood,0,1.11,0,.83,.82,.41);b(ink,0,1.72,0,.23,1.6,.15);o(ink,0,.87,.24,.36,.36,.08);return}
 if(n===19){for(let i=0;i<4;i++){b([wood,leaf,c,pink][i],0,.17+i*.34,0,1.65,.31,1.25);b(cream,0,.17+i*.34,.04,1.62,.19,1.24)}return}
 if(n===20||n===47||n===30){b(c,0,.19,0,1.94,.38,1.12);b(ink,0,1,-.28,2,1.37,.24);b(sky,0,1,-.14,1.75,1.16,.05);for(let x of [-.4,.4])o(ink,x,1,-.08,.17);if(n===30){u(ink,0,1.94,0,.09,.64);o(pink,0,2.23,0,.29)}return}
 if(n===24||n===25||n===29){for(let x of [-.71,.71])beam(g,wood,x,0,0,0,1.41,0,.12);b(c,0,1.51,0,1.41,.78,.61);u(ink,0,1.53,.48,.63,.85).rotation.x=pi/2;o(sky,0,1.54,.91,.51,.51,.12);if(n===25)for(let x of [-.43,.43])o(wood,x,2.23,0,.76,.76,.36);if(n===24)g.rotateX(-.35);return}
 if(n===26){o(white,0,.75,0,.66,.66,2.45);b(c,0,.79,0,2.87,.14,.57);b(c,0,1.09,-.96,.12,.72,.47);return}
 if(n===27){b('#d3614e',0,.78,0,2.24,1.22,1.21);b(sky,.63,1.02,0,.78,.59,1.25);for(let x of [-.7,.7])for(let z of [-.61,.61])o(ink,x,.29,z,.56,.56,.18);return}
 if(n===31){u(wood,0,.15,0,1,.3);u(gold,0,.71,0,.29,1.2);mesh(g,'m',gold,0,1.38,0,1.46,1.21,1.46).rotation.z=pi;return}
 if(n===40){o(wood,0,.17,0,2,.35,1.59);for(let j=0;j<5;j++)o([pink,sky,leaf,gold,cream][j],.71*cos(j),.34,.53*sin(j),.35,.19,.35);return}
 if(n===42){for(let i=0;i<=12;i++)o(c,.76*cos(i*pi/12),.65+.86*sin(i*pi/12),0,.26);for(let x of [-.74,.74])o(ink,x,.54,0,.54,.99,.82);return}
 if(n===43){for(let x of [-.59,.59]){u(c,x,.53,0,1.08,1.06);u(white,x,1.08,0,1.12,.07)}return}
 u(n===44?cream:wood,0,.43,0,1.85,.82);for(let i=0;i<7;i++)o(n===44?'#d85c4c':gold,.68*cos(i),.93,.63*sin(i),.39,.52,.37)
}
function bake(p){
 p.updateMatrixWorld(true)
 let batches=new Map(),lines=[]
 p.traverse(o=>{
 if(o.isMesh){let b=batches.get(o.geometry)||[];b.push(o);batches.set(o.geometry,b)}
 if(o.isLineSegments){let a=o.geometry.attributes.position,v=new V();for(let j=0;j<a.count;j++){v.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld);lines.push(v.x,v.y,v.z)}}
 })
 p.clear()
 for(let [geo,b] of batches){let m=new T.InstancedMesh(geo,(geo===geos.pane||geo===geos.glassGable)?glassBatch:plain,b.length);
 b.forEach((o,i)=>{m.setMatrixAt(i,o.matrixWorld);m.setColorAt(i,o.material.color)});p.add(m)}
 if(lines.length){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lines,3));p.add(new T.LineSegments(g,lineMat))}
}
const plain=new T.MeshLambertMaterial()
function clear(p){p?.traverse(o=>{if(o.geometry?.userData.path)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.isLineSegments&&!Object.values(edges).includes(o.geometry))o.geometry.dispose()});p?.clear()}
// Garden coordinates use one shared scale in the editor, visit and village.
const lotW=9.44,lotD=6.46,Xunit=lotW/100,Zunit=lotD/100
const factor=n=>.5/(isHome(n)?33:n<8?21:n===15?51:n===8?28:17)
const boundsCache=new Map()
function extent(n,rot=0){
 let key=n*8+rot
 if(!boundsCache.has(key)){
 let g=new T.Group(),prev=seed;seed=103
 prop(g,n,0);seed=prev
 if(isHome(n))box(g,cream,0,3,.08,4.45,6.3,[70,71].includes(n)?6.12:5.12)
 g.rotation.y=rot*pi/4
 let b=new T.Box3().setFromObject(g)
 let pad=[10,14,50,51].includes(n)?.21:.04
 boundsCache.set(key,[b.min.x-pad,b.max.x+pad,b.min.z-pad,b.max.z+pad])
 }
 return boundsCache.get(key)
}
function area(r){
 let b=extent(r[0],r[5]),s=r[3]*factor(r[0]),x=r[1]*Xunit,z=r[2]*Zunit
 return [x+s*b[0],x+s*b[1],z+s*b[2],z+s*b[3]]
}
// The back terrace has its own rows (-48 .. -6). Existing plots keep all 21 x 15 cells.
let level=0,up=false
const rise=k=>[0,1.12,1.86][k]||0
const floorY=(y,k=level)=>.04+(y<0?rise(k):0)
function terrace(p,k,id,show=false){
 if(!k)return
 const h=rise(k),x=-2*pitch,z=-11*pitch,w=15*pitch,d=7*pitch
 let g=node(p,x,0,z)
 // Stone terrace with a grass lip and timber landing
 box(g,'#a58264',0,h/2-.04,0,w+.14,h-.04,d+.14)
 for(let j=0;j<(k===2?4:3);j++){
 let dy=h/(k===2?4:3)
 for(let i=0;i<9;i++){
 let a=-w/2+i*w/9,b=a+w/9
 box(g,['#c6a884','#d5bc97','#ba9f7c'][(i+j*2)%3],(a+b)/2,(j+.5)*dy-.04,d/2+.048,b-a-.018,dy-.015,.12)}
 }
 box(g,'#8ca367',0,h-.088,0,w+.21,.16,d+.18)
 box(g,grass[id]||grass[0],0,h,0,w+.19,.044,d+.17)
 for(let side of [-1,1]){
 let u=side*(w/2+.045)
 fence(g,u,-.02,side<0?d:1.83,pi/2)
 if(side>0)g.children.at(-1).position.z+=.59
 }
 for(let c of g.children)if(c.isGroup)c.position.y+=h
 fence(g,0,-d/2-.04,w);g.children.at(-1).position.y+=h
 let run=2.08,sx=w/2+.84
 box(g,wood,sx,h/2,-1.055,1.65,h,1.14)
 for(let i=0;i<5;i++)box(g,'#e6b683',sx,h+.017,-1.49+i*.22,1.67,.05,.208)
 let steps=k===1?6:9
 for(let i=0;i<steps;i++){
 let z0=d/2-(i+.5)*run/steps,y=h*(i+1)/(steps+1)
 box(g,'#a06d4e',sx,y/2,z0,1.52,y,run/steps+.01)
 box(g,'#e2b07a',sx,y,z0,1.61,.067,run/steps+.018)
 }
 for(let u of [sx+.73,sx-.72]){
 for(let i=0;i<=3;i++)box(g,wood,u,.29+h*i/3,d/2-i*run/3,.085,.63,.085)
 beam(g,'#915c3b',u,.59,d/2,u,h+.59,d/2-run,.11)}
 for(let u of [-w/2,w/2,sx+.73]){box(g,wood,u,h+.37,-d/2,.095,.76,.095);lantern(g,u,h+.86,-d/2)}
 for(let j=0;j<5;j++){let u=-2.88+j*1.37
 for(let i=0;i<4;i++){ball(g,i%2?'#628c50':'#80ac60',u+sin(i*2)*.1,h-.09-i*.14,d/2+.109,.32,.28,.11)
 if(i===1)ball(g,j%2?pink:cream,u+.12,h-.26,d/2+.13,.095)}}
 if(show){
 for(let j=-7;j<=8;j++)box(g,'#fff8cf',(j-.5)*pitch,h+.032,0,.018,.006,d)
 for(let j=-3;j<=4;j++)box(g,'#fff8cf',0,h+.032,(j-.5)*pitch,w,.006,.018)}
}
function smallDecor(g,n){
 if(n===78){
 cyl(g,'#b97b49',0,.315,0,1.29,.62)
 for(let y of [.14,.38,.6])cyl(g,'#efba7b',0,y,0,1.35,.067)
 for(let i=0;i<10;i++)beam(g,wood,.61*cos(i*pi/10),.57+.89*sin(i*pi/10),0,.61*cos((i+1)*pi/10),.57+.89*sin((i+1)*pi/10),0,.073)
 for(let i=0;i<8;i++){let x=.49*cos(i*.785),z=.49*sin(i*.785);ball(g,leaf,x,.69,z,.53,.43,.5);ball(g,[cream,pink,gold][i%3],x,.87+.14*cos(i*3),z,.36)}
 }else if(n===79){
 cyl(g,wood,0,.12,0,.84,.24);cyl(g,ink,0,.44,0,.18,.56)
 ball(g,'#ffdf8c',0,.92,0,.83,.86,.83)
 mesh(g,'m','#477765',0,1.36,0,1.1,.31,1.1);ball(g,gold,0,1.62,0,.2)
 }else if(n===80){
 box(g,wood,0,.63,0,.18,1.24,.18);box(g,'#b45244',0,1.28,0,1.17,.72,.83,true)
 cyl(g,'#d56954',0,1.64,0,.85,1.17).rotation.z=pi/2
 box(g,cream,0,1.42,.43,.8,.27,.045);box(g,ink,0,1.45,.46,.68,.065,.025)
 ball(g,gold,.38,1.13,.44,.112)
 }else if(n===81){
 for(let k of [-1,1])cyl(g,wood,k*1.15,.92,0,.088,1.84)
 for(let j=-4;j<=4;j++){let y=1.49+.017*j*j
 beam(g,ink,j*.25,y,0,(j+1)*.25,1.49+.017*(j+1)**2,0,.034)
 mesh(g,'t',[pink,cream,'#84b3a0',gold][j+4&3],j*.25,y-.16,0,.28,.36,.13).rotation.x=pi}
 }else{
 box(g,'#dfaf75',0,.87,0,.19,1.74,.19);box(g,cream,0,1.45,0,1,1,.86,true)
 for(let i of [-1,1])box(g,'#629994',i*.31,2.11,0,.92,.13,1.1).rotation.z=-i*.65
 cyl(g,ink,0,1.53,.44,.42,.08).rotation.x=pi/2
 box(g,wood,0,1.19,.58,.09,.09,.42)}
}

let snap=true
const pitch=7*Zunit
const isPlant=n=>[10,14,50,62,63,64,65,75,76,77].includes(n)
function grassPatch(g,n){
 let flower=({14:'#ffaf99',62:'#ffc24b',63:cream,64:'#b7a3e4',65:'#eb8d91'})[n]
 for(let i=0;i<12;i++){
 let q=node(g,((i%4)-1.5)*.39+.048*sin(i),0,(Math.floor(i/4)-1)*.355+.045*cos(3*i),i*2.4)
 if(n===76){
 for(let j=0;j<3;j++)ball(q,i%2?'#72a559':'#91b964',.088*cos(j*2.094),.119+.013*sin(i),.088*sin(j*2.094),.211,.086,.207)
 if(i%5===2)ball(q,cream,0,.19,0,.119)
 }else{
 for(let k of [-1,0,1])mesh(q,'t',k?'#679654':'#8db25f',k*.087,.119,0,.16,.29+.064*sin(i),.122).rotation.z=-k*.51
 if(n===77){mesh(q,'t','#dfce85',0,.27,0,.117,.41,.122).rotation.z=.21}
 if(flower&&i%2===0){
 let y=.31+.035*sin(i)
 cyl(q,leaf,0,y/2,0,.038,y)
 for(let j=0;j<5;j++)ball(q,flower,.091*cos(j*1.257),y,.091*sin(j*1.257),.145,.08,.145)
 ball(q,gold,0,y+.038,0,.115)
 }
 }
 }
}
// Find a shared edge from the occupied footprints, including resized and rotated pieces.
function seam(a,b){
 for(let d of [0,2]){
 let t=2-d,L=a[d]<b[d]?a:b,R=L===a?b:a
 let lo=Math.max(L[t],R[t]),hi=Math.min(L[t+1],R[t+1])
 let gap=R[d]-L[d+1]
 if(gap<-.0001||gap>pitch+.052||hi-lo<.095)continue
 let box=d===0?[L[1],R[0],lo,hi]:[lo,hi,L[3],R[2]]
 return {d,lo,hi,gap,box,L,R}
 }
}
function blocked(box,areas,i,j){
 return areas.some((v,k)=>k!==i&&k!==j&&box[1]>v[0]&&box[0]<v[1]&&box[3]>v[2]&&box[2]<v[3])
}
function beside(list,r,idx){
 let ref=list[idx]
 if(!ref||(ref[2]<0)!==(r[2]<0)||!isPlant(ref[0])||!isPlant(r[0]))return null
 let areas=list.map(area),a=areas[idx],b=area(r)
 for(let [d,dir] of [[0,1],[2,1],[0,-1],[2,-1]]){
 let axis=d?2:1
 let edge=dir>0?a[d+1]-b[d]:a[d]-b[d+1]
 let xy=ref.slice(1,3)
 xy[axis-1]=r[axis]+(edge+dir*.055)/(d?Zunit:Xunit)
 let pos=findSpace(list,r,-1,...xy,.59)
 if(!pos)continue
 let v=r.slice();v[1]=pos[0];v[2]=pos[1]
 let link=seam(a,area(v))
 if(link&&link.d===d&&!blocked(link.box,areas,idx,-1))return pos
 }
 return null
}
const bloomColor={10:'#ed9a83',14:'#ffda71',62:'#f6b638',63:'#fffbed',64:'#b398d6',65:'#f58483',76:'#fffbda',77:'#f0d591'}
function connectPlants(parent,list,k=level){
 let areas=list.map(area),count=0
 for(let i=0;i<list.length;i++){
 let a=list[i]
 if(!isPlant(a[0]))continue
 for(let j=0;j<i;j++){
 let b=list[j];if((a[2]<0)!==(b[2]<0)||!isPlant(b[0]))continue
 let link=seam(areas[i],areas[j])
 if(!link||blocked(link.box,areas,i,j))continue
 let {d,lo,hi,gap,box:B,L,R}=link,t=2-d
 let left=L===areas[i]?a:b,right=left===a?b:a
 let q=node(parent,(B[0]+B[1]-lotW)/2,floorY(a[2],k),(B[2]+B[3]-lotD)/2,d?-pi/2:0)
 let w=hi-lo,reach=Math.min(.32,(L[d+1]-L[d])*.43,(R[d+1]-R[d])*.43)
 let length=gap+2*reach,height=Math.min(.22,w*.58,Math.min(a[3],b[3])*.014)
 if(active==='town'){box(q,'#81a862',0,.048,0,length,.067,w);continue}
 let rows=Math.max(1,Math.ceil(w/.16)),cols=Math.max(2,Math.ceil(length/.14))
 for(let k=0;k<rows;k++)for(let u=0;u<cols;u++){
 let r=u*2<cols?left:right,n=r[0],x=((u+.5)/cols-.5)*length,z=((k+.5)/rows-.5)*w
 let m=mesh(q,'t',hue(k%2?'#7fa157':'#619051',r[4]),x,.051,z,.123,.108+.021*cos(u*7+k),.122)
 m.rotation.z=.51*sin(k+u);if((k+u)%3===0&&bloomColor[n])ball(q,hue(bloomColor[n],r[4]),x,.114,z,.075,.049,.074)
 }
 count++
 }}
 return count
}
let joining,joinKey
function refreshPlants(){
 let key=currentList.map(r=>r.slice(0,6).join(',')).join(';')
 if(key===joinKey)return
 joinKey=key
 if(joining)group.remove(joining)
 joining=node(group)
 connectPlants(joining,currentList)
}

function toggleGrid(){snap=!snap;return snap}
function grid(p){
 for(let j=-10;j<=11;j++)box(p,'#fff8d6',(j-.5)*pitch,.032,0,.018,.005,15*pitch)
 for(let j=-7;j<=8;j++)box(p,'#fff8d6',0,.032,(j-.5)*pitch,21*pitch,.005,.018)
}
const columns=Array.from({length:21},(_,j)=>50+Math.round((j-10)*pitch/Xunit))
function findSpace(list,r,idx,x=r[1],y=r[2],limit=Infinity,snapping=active==='studio'&&snap){
 const b=extent(r[0],r[5]),s=r[3]*factor(r[0]),others=[]
 let loX=Math.ceil((.02-s*b[0])/Xunit),hiX=Math.floor((lotW-.02-s*b[1])/Xunit),loZ=Math.ceil((.02-s*b[2])/Zunit),hiZ=Math.floor((lotD-.02-s*b[3])/Zunit)
 if(r[2]<0){
 loX=Math.ceil((lotW/2-9.5*pitch+.058-s*b[0])/Xunit)
 hiX=Math.floor((lotW/2+5.5*pitch-.058-s*b[1])/Xunit)
 loZ=Math.ceil((-51.5*Zunit+.058-s*b[2])/Zunit)
 hiZ=Math.floor((-2.5*Zunit-.058-s*b[3])/Zunit)
 }
 list.forEach((o,i)=>{if(i!==idx&&(o[2]<0)===(r[2]<0)){let q=area(o),pad=isPlant(r[0])&&isPlant(o[0])?.005:.026
 others.push([(q[0]-s*b[1]-pad)/Xunit,(q[1]-s*b[0]+pad)/Xunit,(q[2]-s*b[3]-pad)/Zunit,(q[3]-s*b[2]+pad)/Zunit])}})
 const test=(u,v)=>{for(let j=0;j<others.length;j++){let t=others[j];if(u>t[0]&&u<t[1]&&v>t[2]&&v<t[3])return false}return true}
 let xs
 if(snapping){
 xs=columns.filter(u=>u>=loX&&u<=hiX)
 if(!xs.length)return null
 x=xs.reduce((a,b)=>Math.abs(x-a)<=Math.abs(x-b)?a:b)
 loZ=50+7*Math.ceil((loZ-50)/7);hiZ=50+7*Math.floor((hiZ-50)/7)
 y=50+7*Math.round((y-50)/7)
 }
 if(loX>hiX||loZ>hiZ)return null
 x=Math.min(hiX,Math.max(loX,Math.round(x)));y=Math.min(hiZ,Math.max(loZ,Math.round(y)))
 if(test(x,y))return [x,y]
 let best=limit*limit,pos=null
 for(let v=loZ;v<=hiZ;v+=snapping?7:1){
 let dz=((v-y)*Zunit)**2;if(dz>=best)continue
 for(let k=0;k<(snapping?xs.length:hiX-loX+1);k++){let u=snapping?xs[k]:loX+k
 let dist=((u-x)*Xunit)**2+dz
 if(dist<best&&test(u,v)){pos=[u,v];best=dist}
 }}
 return pos
}
function arrange(source){
 const list=source.map(r=>r.slice())
 for(let reduction=0;reduction<10;reduction++){
 let occupied=[],ok=true
 for(let r of [...list].sort((a,b)=>(isHome(a[0])?-1:isHome(b[0])?1:b[3]-a[3]))){
 let pt=findSpace(occupied,r,-1,r[1],r[2],Infinity,false)
 if(!pt){ok=false;break}
 r[1]=pt[0];r[2]=pt[1];occupied.push(r)
 }
 if(ok)return list
 list.forEach(r=>r[3]=Math.max(5,Math.floor(r[3]*.85)))
 }
 return list
}
const emblemIds=[40,17,18,19,20,44,22,23,24,25,26,27,28,29,30,31,86,88,92,93]
const accents=['#bd634a','#377565','#87588c','#855132','#3b6494','#a45147','#297e77','#407469','#495780','#7a544c','#3f7288','#c44339','#5b7944','#416a92','#427687','#936634','#285489','#386783','#32755f','#447b79']
let plaques=[],currentJob=null
function career(g,n,job){
 if(!job?.title)return
 const t=job.kind,co=accents[t]||'#506c57',H=n===1?2.76:2.17
 // A roof sculpture, storefront canopy and double-sided enamel nameplate.
 const mount=node(g,0,({3:4,66:3.72,67:4.48,68:4.03,69:5.56,70:4.22,71:4.17,72:5.55,73:4.82,74:5.37})[n]??H+1.98,.2)
 cyl(mount,ink,0,0,0,1.95,.17);cyl(mount,co,0,.12,0,1.79,.14)
 if(t===7){
 for(let side of [-1,1]){let pet=node(mount,side*.46,.18,0,side*.16,.85);prop(pet,side<0?23:32,0)}
 }else if(t===6){
 box(mount,white,0,1,0,1.74,1.74,.38,true)
 for(let side of [-1,1]){box(mount,co,0,1,.22*side,.46,1.38,.11);box(mount,co,0,1,.22*side,1.38,.46,.11)}
 }else if(t===1){
 ball(mount,white,0,1.11,0,1.96)
 for(let j=0;j<7;j++)ball(mount,ink,.88*cos(j*2*pi/7),1.11,.88*sin(j*2*pi/7),.44)
 for(let s of [-1,1])ball(mount,ink,0,1.11+.88*s,0,.48)
 }else if(t===5){
 cyl(mount,cream,0,.63,0,1.42,.97)
 for(let j=-1;j<=1;j++)ball(mount,white,j*.53,1.48-Math.abs(j)*.16,0,1.17,1.19,1.02)
 cyl(mount,co,0,.32,0,1.47,.2)
 }else if(t===0){
 let p=node(mount,0,1.05,0,0,1.12);p.rotation.x=1.21;prop(p,40,0)
 }else if(t>=0){
 let obj=node(mount);prop(obj,emblemIds[t],0)
 let bounds=new T.Box3().setFromObject(obj),d=bounds.getSize(new V()),s=1.94/Math.max(d.x,d.y,d.z)
 obj.scale.setScalar(s);obj.position.y=.19-bounds.min.y*s
 }else{
 for(let k=0;k<5;k++){let o=node(mount,0,1,0);o.rotation.z=k*2*pi/5;mesh(o,'t',gold,0,.41,0,.8,1.24,.5)}
 }
 if(job.design?.theme){
 let sym=emblemIds[t]??94
 for(let dir of [-1,1]){
 let q=node(g,dir*(n===69?1.22:n===3?1.61:1.45),1.32,n===70?1.96:1.89)
 let shadeColor=accents[t]||'#547a60'
 cyl(q,wood,0,-.6,0,.068,1.39)
 cyl(q,gold,0,0,0,.93,.11).rotation.x=pi/2
 cyl(q,shadeColor,0,0,.06,.828,.11).rotation.x=pi/2
 let logo=node(q);prop(logo,sym,0)
 let bb=new T.Box3().setFromObject(logo),scale=.635/Math.max(...bb.getSize(new V()).toArray())
 logo.scale.setScalar(scale);logo.position.copy(bb.getCenter(new V())).multiplyScalar(-scale);logo.position.z+=.22
 }}
 if(n===0)for(let j=-3;j<=3;j++)box(g,j%2?co:cream,j*.36,1.98,1.88,.36,.14,.9).rotation.x=.24
 for(let side of [-1,1]){
 let panel=node(g,n===1?.24:0,(n===74?4.12:n===72?2.45:H+.56),side*([70,71].includes(n)?2.76:n===72||n===73?2.24:1.91),side<0?pi:0,n===3||n===72?.79:1)
 if(n>=66&&n!==72)for(let x of [-.68,.68]){let d=[70,71].includes(n)?1.54:.95;box(panel,wood,x,0,-d/2,.115,.15,d)}
 box(panel,ink,0,0,0,3.14,.94,.16,true)
 box(panel,co,0,0,.09,3.04,.84,.05)
 for(let x of [-1.39,1.39])ball(panel,gold,x,0,.14,.095)
 if(t===7){let paw=node(panel,-1.08,0,.15);ball(paw,cream,0,-.09,0,.33,.24,.06);for(let j=-1;j<=1;j++)ball(paw,cream,j*.15,.12-.05*Math.abs(j),0,.12,.16,.06)}
 if(active==='studio'||active==='visit'){
 let el=document.createElement('span');el.className='jobSign';el.textContent=job.title;if(job.design?.badge)addBadge(el,job.design.badge);host.append(el)
 plaques.push({panel,el,paw:t===7})
 }
 }
}
function projectSigns(){
 for(let {panel,el,paw} of plaques){
 const pos=(x,y)=>new V(x,y,.158).applyMatrix4(panel.matrixWorld).project(cam)
 const W=host.clientWidth/2,H=host.clientHeight/2
 let a=pos(paw?-.8:-1.31,.36),b=pos(1.31,.36),d=pos(paw?-.8:-1.31,-.36)
 let xx=(b.x-a.x)*W/320,yx=(a.y-b.y)*H/320,xy=(d.x-a.x)*W/80,yy=(a.y-d.y)*H/80
 el.hidden=xx*yy-xy*yx<.003
 if(el.hidden)continue
 el.style.fontSize=Math.min(61,Math.floor((el.textContent.length>8?590:305)/el.textContent.length))+'px'
 el.style.transform='matrix('+[xx,yx,xy,yy,(1+a.x)*W,(1-a.y)*H].join(',')+')'
 }
}

let atlas,atlasGarden,projectionObserver
function updateAtlasGarden(data){
 if(active!=='atlas'||!atlasGarden)return
 const signature=JSON.stringify(data)
 if(atlasGarden.userData.signature===signature)return
 const prev=seed;seed=109
 clear(atlasGarden);courtyard(atlasGarden,data,false);bake(atlasGarden)
 seed=prev;atlasGarden.userData.signature=signature;schedule()
}
let tourId=null,townFrame
function plan(n){
 const count=Math.max(1,n),inner=count<=16?count:Math.max(8,Math.round(count*.4)),outer=count-inner
 const extra=Math.max(0,inner-12)*1.84,edge=extra+Math.max(0,outer-19)*1.17
 const rings=[[inner,30+extra,26+extra],...(outer?[[outer,44+edge,40+edge]]:[])]
 const cells=[]
 for(let [num,rx,rz] of rings){
 const seats=Array.from({length:num},(_,k)=>{
 const a=2*pi*(k+(rx>40?.5:0)+(num>=14?.021:.046)*sin(2*pi*k*3/num+.6))/num
 const shift=.47+.51*cos(5*a+.41)+.23*sin(3*a)
 const lean=.085*sin(3*a+.4)
 return {x:(rx+shift)*sin(a),z:-(rz+shift)*cos(a),turn:lean-Math.atan2(rz*sin(a),rx*cos(a))}
 })
 // Spread early arrivals across all sides without changing assigned seats.
 for(let j=0;j<Math.ceil(num/4);j++)for(let k=0;k<4;k++){
 const id=Math.floor(num*k/4)+j
 if(id<Math.floor(num*(k+1)/4))cells.push(seats[id])
 }
 }
 const w=gridSize(0),h=gridSize(1)
 function gridSize(i){return 2*rings.at(-1)[i+1]+19}
 return {w,h,mid:0,cols:7,rings,cells,point(i){
 const {x,z}=cells[i]
 return [50+x*100/w,50+z*100/h]
 }}
}
function villageGround(p,grid,plaza){
 const [,rx,rz]=grid.rings.at(-1),[,ix,iz]=grid.rings[0]
 // Choose the gap nearest the northeast diagonal on the outermost loop.
 const ring=grid.cells.slice(-grid.rings.at(-1)[0]).map(g=>Math.atan2(g.x,-g.z)).sort((a,b)=>a-b)
 const theta=ring.map((a,i)=>(a+(ring[i+1]??ring[0]+2*pi))/2).sort((a,b)=>Math.abs(a-.82)-Math.abs(b-.82))[0]
 const dx=sin(theta),dz=-cos(theta),radius=1/Math.hypot(dx/rx,dz/rz)
 const offset=(x,z)=>x*dx+z*dz-radius
 const cross=(x,z)=>x*dz-z*dx
 const lane=(x,z,pad=0)=>offset(x,z)>-5.7&&Math.abs(cross(x,z))<2.2+pad
 grid.lane=lane
 const road=node(p,dx*(radius-5.3),0,dz*(radius-5.3),Math.atan2(dx,dz))
 box(road,'#d2b483',0,.009,78,4.45,.022,156)
 box(road,'#f5dfb6',0,.027,78,4.02,.022,156)
 for(const side of [-1,1]){
 for(let t=11;t<36;t+=9){
 fence(road,side*2.64,t,5,pi/2)
 bush(road,side*2.95,t+3,1.1)
 }
 const x=side*2.66
 cyl(road,wood,x,1.51,9,.29,3.02)
 cyl(road,'#614430',x,2.96,9,.72,.18)
 ball(road,'#ffe8a3',x,3.48,9,.75,1,.75)
 mesh(road,'t','#395c4f',x,4.16,9,1.12,.74,1.12)
 }
 box(p,'#527f5e',0,-.59,0,310,.77,310)
 cyl(p,'#a8c27e',0,-.24,0,2*rx+15,.25,2*rz+15)
 const oval=(x,z,c,y)=>{const a=cyl(p,c,0,y*.37+(grid.rings.length>1&&x<ix?.022:0),0,x*2,.009,z*2);a.geometry=geos.oval??=new T.CylinderGeometry(.5,.5,1,96)}
 for(const [,x,z] of grid.rings.slice().reverse()){
 oval(x-4,z-4,'#cfb990',-.084);oval(x-4.24,z-4.24,'#f6e4bc',-.069)
 oval(x-6.42,z-6.42,'#d1b88f',-.057);oval(x-6.65,z-6.65,'#a9c27b',-.047)
 }
 for(let i=0;i<4;i++){
 const g=node(p,0,0,0,i*pi/2)
 const end=(i%2?ix:iz)-5.3
 box(g,'#f6e4bc',0,.012,(end+10)/2,3.48,.05,end-10)
 for(let s of [-1,1])for(let k=0;k<(i%2?4:3);k++){
 const z=(i%2?20:16)+k*1.08
 ball(g,'#659450',2*s,.27,z,.83,.7,1.33)
 ball(g,k%2?'#ffc377':'#fff2db',s*2,.64,z,.3)
 }
 }
 for(let i=0;i<4;i++){
 const q=node(p,0,0,0,i*pi/2+pi/4)
 for(let k=0;k<4;k++){
 const x=(k-1.5)*2.28
 tree(q,x,18.45-.09*x*x,k===1?1:k%2?0:2,.73+k*.05)
 bush(q,x,19.35,.88)
 }
 }
 // Short crosswalks centred between two neighbouring gardens, ending on the outer loop.
 if(grid.rings.length===2)for(let i=0;i<4;i++){
 const num=grid.rings[0][0],a=2*pi*(Math.floor(num*i/4)+.5)/num
 const dx=(rx-ix)*sin(a),dz=-(rz-iz)*cos(a)
 const q=node(p,((rx+ix)/2-5.3)*sin(a),0,-((rz+iz)/2-5.3)*cos(a),Math.atan2(dx,dz))
 box(q,'#f6e4bc',0,.006,0,1.76,.012,Math.hypot(dx,dz)+.18)
 }
 // Irregular grassy fringe, low at the front to keep the homes visible.
 for(let i=0;i<190;i++){
 const a=2*pi*i/190,dr=sin(7*a)*.91+sin(a*17)*.54
 for(let j=0;j<2;j++){
 const r=7.62+dr+rnd()*1.55+j*2.24
 const x=(rx+r)*sin(a),z=(rz+r)*cos(a)
 if(lane(x,z,1.65))continue
 if(j&&i%2===0||!j&&i%3===0)tree(p,x,z,i%13===0?1:i%4?0:2,(.79+.59*rnd())*(.89-.18*cos(a)))
 else ball(p,['#64935c','#7eab62','#568958','#95b95e'][i%4],x,.55,z,3.3,2.01,3.05)
 }
 if(i%2===0){
 const r=12.32+dr+1.34*sin(a*33)
 if(lane((rx+r)*sin(a),(rz+r)*cos(a),1.65))continue
 const h=.86+.31*cos(3*a)
 const g=node(p,(rx+r)*sin(a),0,(rz+r)*cos(a),0,h)
 for(let k=0;k<3;k++)mesh(g,'t',['#275a45','#326c52','#407759'][k],0,1.38+k*1.14,0,3.04-k*.54,3.58,3.04-k*.54)
 }
 const x=(rx+6.28+dr)*sin(a),z=(rz+6.28+dr)*cos(a)
 if(lane(x,z,.55))continue
 for(let j=-1;j<=1;j++)mesh(p,'t',j?'#719a49':'#8fb852',x+j*.21,.23,z,.36,.72,.27).rotation.z=-j*.44
 if(i%3===0)ball(p,i%2?'#fff1c0':'#f6ad88',x,.55,z,.35)
 }
 // Extend the woodland to both sides without touching the gardens or the road network.
 const prevSeed=seed
 seed=3629
 geos.crown??=new T.SphereGeometry(.5,7,5)
 for(const side of [-1,1]){
 for(let row=-Math.ceil((rz+23)/4.1);row<=Math.ceil((rz+23)/4.1);row++){
 const z0=row*4.1+side*1.2
 const edge=(rx+12)*Math.sqrt(Math.max(0,1-(z0/(rz+12))**2))
 const first=Math.max(edge,rx*.29+6*sin(row*.7+side))
 for(let i=0;i<22;i++){
 const x=side*(first+i*4.6+rnd()*2.9),z=z0+3*(rnd()-.5)
 const d=Math.hypot(x/(rx+12),z/(rz+12))
 if(d<.99||lane(x,z,3.3))continue
 const glade=sin(.21*x+.12*z)+cos(.29*z-.1*x)
 if(i>2&&rnd()<.28+.27*glade+.019*i)continue
 const h=(3.4+2.8*rnd())*(z>0?.84:1),w=h*(.83+.32*rnd())
 mesh(p,'crown',glade>.3?'#608d5e':'#49795a',x,-.27,z,w*1.94,.42,w*1.42)
 if(rnd()<.44){
 for(let k=0;k<3;k++)mesh(p,'t',['#26593f','#327354','#4d8a60'][k],x,h*(.28+k*.204),z,w*(.73-k*.13),h*.66,w*(.73-k*.13))
 }else{
 const c=glade>.3?['#4b8052','#64975e','#86ad67']:['#396e50','#48855a','#649963']
 for(let k=0;k<3;k++)mesh(p,'crown',c[k],x+w*(k===1?.2:-.1),h*(.32+.18*k),z+w*(k===1?.09:-.07),w*(1-.17*k),h*.64,w*(1-.13*k))
 }
 }
 }
 }
 seed=prevSeed
 if(active==='atlas')return
 if(plaza)courtyard(p,plaza,false)
 else{
 cyl(p,'#f4e4bf',0,.01,0,27,.11)
 cyl(p,'#bad08d',0,.05,0,24,.13)
 tree(p,0,0,1,2.75)
 for(let k=0;k<16;k++)bush(p,6*cos(k*pi/8),6*sin(k*pi/8),.87)
 }
}
// Use the same 40 seats in all layouts, but give each park its own walks and levels.
let parkKind=1,parkRound=true
function squarePoint(i,k=parkKind){
 const s=i%2?1:-1,j=Math.floor(i/2),u=j%10
 if(k!==3){
 if(i<16){let a=(i+.5)*pi/8;return [6.84*sin(a),6.84*cos(a),.19]}
 let a=(i%4)*pi/2,x=(Math.floor((i-16)/4)-2.5)*3.42
 if(k===2&&parkRound){a+=x*.077;return [11.37*sin(a),11.37*cos(a),.19]}
 return [10.69*sin(a)+x*cos(a),10.69*cos(a)-x*sin(a),.19]
 }
 return [s*(j<10?5.45:10.35),-10.8+u*2.4,u<=2?2.24:u<=5?1.15:.13]
}
function formalGarden(p,plan,stars,tier){
 const {mix,colors:C,rounded:soft,main}=plan,[forest,water,bloom,rock]=mix
 // Paving, perimeter, beds, water features and centre follow the material.
 const rounded=main===2, poolCurves=main===1||rounded
 const form=poolCurves?cyl:(g,c,x,y,z,w,h,d=w)=>box(g,c,x,y,z,w,h,d)
 const squareEdge=a=>1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
 const ivory='#fff4dc',stone='#c5b9ae',brass='#cf9042',pond='#38c1c9',jade='#397e48',lime='#7eb242'
 const dark='#25634c',moss='#65a240',pool='#178fa7',foam='#a9ffff',sand='#ead3a5'
 function rose(g,x,y,z,s,k){
 const h=node(g,x,y,z,0,s)
 for(let i=0;i<5;i++)ball(h,C[k%C.length],.27*cos(i*1.257),0,.27*sin(i*1.257),.54,.51,.54)
 ball(h,'#ffe6a3',0,.18,0,.49)
 }
 function garland(g,x,y,z,len,n){
 for(let i=0;i<n;i++){
 const u=x+len*((i+.5)/n-.5)
 ball(g,i%2?jade:moss,u,y,z,.96,.63,.89)
 if(i%2===0)rose(g,u,y+.28,z+.14,.48+bloom*.25,i)
 }
 }
 function hedge(g,x,z,w,d,h=1){
 box(g,dark,x,h*.47,z,w,h,.99*d)
 box(g,moss,x,h*.95,z,w+.03,.24,d)
 box(g,'#99c64c',x,h+.1,z,w*.98,.09,d*.86)
 }
 function gate(g,x,z,col,h=2.4,r=1.78){
 for(const s of [-1,1]){
 box(g,col,x+s*r,h/2,z,.67,h,.67)
 for(const y of [.29,h-.13])box(g,ivory,x+s*r,y,z,.89,.29,.86)
 }
 if(!rounded){box(g,col,x,h+.4,z,r*2+.65,.81,.69);ball(g,gold,x,h+.91,z,.58);return}
 for(let j=0;j<16;j++){
 const a=j*pi/16,b=a+pi/16
 beam(g,col,x+r*cos(a),h+r*sin(a),z,x+r*cos(b),h+r*sin(b),z,.61)

 }
 ball(g,gold,x,h+r+.28,z,.58)
 }
 function post(g,x,y,z,h=2){
 cyl(g,brass,x,y+h/2,z,.12,h);cyl(g,dark,x,y+.19,z,.4,.4)
 ball(g,'#fff4af',x,y+h,z,.54,.67,.54)
 mesh(g,'t',brass,x,y+h+.41,z,.71,.39,.71)

 }
 function spout(g,x,y,z,h){
 for(let j=0;j<5;j++){
 const a=1.257*j
 ball(g,j%2?foam:'#7febe9',x+.15*cos(a),y+h*.38,z+.15*sin(a),.19,h*(j===0?1.25:.83),.19).rotation.z=cos(a)*.15
 ball(g,white,x+.24*cos(a),y+h*(.71+.11*sin(a)),z+.24*sin(a),.135)
 }
 }
 function tiles(g,x,y,z,w,d,col){
 box(g,col,x,y-.12,z,w,.24,d)
 for(let a=1;a<w;a+=1.45)box(g,'#c9b899',x-w/2+a,y+.016,z,.032,.018,d)
 for(let a=1;a<d;a+=1.45)box(g,'#c9b899',x,y+.02,z-d/2+a,w,.02,.03)
 }
 function seat(g,x,z,a){
 const b=node(g,x,.2,z,a)
 for(let s of [-1,1]){
 box(b,'#42534c',s*1.12,.39,0,.13,.73,.99)
 box(b,'#42534c',s*1.12,.96,-.42,.1,1.01,.1)
 box(b,brass,s*1.12,.94,0,.13,.12,1)
 }
 for(let j=0;j<4;j++)box(b,'#b27a51',0,.68,j*.24-.36,2.45,.13,.21)
 for(let j=0;j<3;j++)box(b,j===1?'#bc8056':'#da9d68',0,.94+j*.23,-.51,2.42,.18,.12)
 for(let s of [-1,1])box(b,C[s+1],s*.78,1,-.17,.52,.46,.23).rotation.x=-.22
 }
 // Keep the same tree and planting positions until the final unveiling.
 if(plan.build){
 const {q,part}=plan.build
 const ground=['#e6dabd','#e9dac3','#efdfcb','#f8eedc'][main]
 const blocks=q===0?part:6
 if(blocks){
 const width=3+blocks*1.5
 cyl(p,'#b5a180',0,.025,0,width+.55,.16)
 cyl(p,ivory,0,.13,0,width+.31,.11)
 cyl(p,'#efdfc1',0,.206,0,width,.085)
 }
 if(q>1||q===1&&part>0){
 const wide=12+(q===1?part:6)*2.35
 if(main===2){
 cyl(p,ivory,0,.015,0,wide+.5,.16)
 cyl(p,ground,0,.107,0,wide,.08)
 }else{
 box(p,ivory,0,.005,0,wide+.55,.14,wide+.55)
 tiles(p,0,.12,0,wide,wide,ground)
 }
 for(let j=0;j<4;j++){
 const side=node(p,0,0,0,pi*j/2)
 const green=q===1?part/6:1
 if(green>0){
 const color=q>2||q===2&&part>0
 const shaped=q>3||q===3&&part>0
 const arc=shaped?soft:main===2
 const bed=node(side,7.12,.17,7.12,arc?pi/4:0,green)
 const bedShape=arc?cyl:box
 const w=main===2?5.1:4.6
 bedShape(bed,'#b49d76',0,.09,0,w+.25,.2,3.38)
 bedShape(bed,ivory,0,.22,0,w+.15,.15,3.26)
 bedShape(bed,'#70a45a',0,.316,0,w,.08,3.08)
 for(let k=0;k<24;k++){
 const a=k*pi/12,r=arc?1:squareEdge(a)
 const x=sin(a)*r*(w/2-.36),z=cos(a)*r*1.15
 ball(bed,[jade,moss,'#81ad50'][k%3],x,.49,z,.91,.63,.83)
 if(color&&k%2===0&&k%12<(q===2?part:6)*2)rose(bed,x,.84,z,.47+bloom*.19,k/2)
 }
 if(main===1)cyl(bed,pond,0,.42,0,2.72,.13,1.58)
 if(main===0)ball(bed,jade,0,.77,0,1.87,1.43,1.48)
 if(main===3){cyl(bed,stone,0,.53,0,1.6,.41);cyl(bed,ivory,0,.81,0,1.35,.24)}
 if(main===2&&color)rose(bed,0,.92,0,1.09,j)
 }
 if(q>=2){
 for(const s of [-1,1]){
 const strip=node(side,s*7.56,.15,11.77)
 for(let k=0;k<(q===2?part:6)*2;k++){
 const x=s*(k-5.5)*.67
 ball(strip,k%2?jade:moss,x,.32,0,.93,.68,1.12)
 if(k%2===0)rose(strip,x,.64,0,.49,k)
 }
 }
 }
 if(q>=3){
 for(let k=0;k<(q===3?part:6)*4;k++){
 const a=(k-11.5)*pi/48
 const mark=soft?node(side,0,0,0,a):node(side,(k-11.5)*.785,0,0)
 box(mark,'#bc985c',0,.166,9.38,soft?.63:.79,.035,.16)
 box(mark,ivory,0,.17,9.61,soft?.65:.79,.042,.21)
 if(k%4===1)box(mark,brass,0,.2,9.4,.38,.04,.38).rotation.y=pi/4
 }
 for(const s of [-1,1]){
 for(let k=0;k<(q===3?part:6)*2;k++){
 let t=3.22+k*.78
 const h=soft?node(side,0,0,0,s*t/13.32):node(side,s*t,0,0)
 box(h,ivory,0,.29,13.25,.8,.32,1.16)
 if(main===1)box(h,pond,0,.47,13.25,.8,.09,.83)
 else if(main===3)box(h,stone,0,.58,13.25,.79,.28,.74)
 else hedge(h,0,13.25,.8,.85,.77)
 }
 }
 }
 if(q===4){
 if(part>=1)seat(side,0,8.32,pi)
 for(const s of [-1,1]){
 if(part>=2)post(side,s*2.63,.14,12.88,2.12)
 if(part>=3)garland(side,s*2.41,.46,8.31,1.44,3)
 }
 if(part>=4)for(let k=0;k<4;k++)box(side,k%2?'#c3b092':ivory,0,.105-k*.102,13.31+k*.41,4.36+k*.15,.17,.47)
 if(part>=5)tree(side,10.53,9.42,2,1.02)
 if(part>=6)tree(side,9.37,10.35,2,.73)
 }
 }
 }
 const base=node(p,0,blocks?.26:0,0)
 if(blocks){cyl(base,ivory,0,.04,0,4.33,.16);cyl(base,'#93b863',0,.14,0,4.04,.12)}
 tree(base,0,0,1,3.52)
 return
 }
 // The outer borders share the same vote allocation, irrespective of the central landmark.
 const counts=mix.map(v=>Math.floor(v*48))
 for(const i of [0,1,2,3].sort((a,b)=>(mix[b]*48-counts[b])-(mix[a]*48-counts[a])).slice(0,48-counts.reduce((a,b)=>a+b)))counts[i]++
 const bays=counts.flatMap((n,k)=>Array(n).fill(k))
 for(let j=0;j<48;j++){
 const t=Math.floor(j/4),a=j%4*pi/2,v=(t-5.5)*1.93+Math.sign(t-5.5)*.94
 const x=main===2&&rounded?13.68*sin(a+v*.095):v*cos(a)+13.34*sin(a),z=main===2&&rounded?13.68*cos(a+v*.095):13.34*cos(a)-v*sin(a)
 const g=node(p,x,main===3?(z<-4?2.24:z<3?1.15:.13):.14,z,main===2&&rounded?a+v*.095:a)
 const k=bays[j],w=main===2&&rounded?2.5:1.93
 box(g,ivory,0,.14,0,w,.32,1.24)
 if(k===0){
 hedge(g,0,0,w,1.19,.85+forest)
 if(t%3===1)mesh(g,'t',dark,0,1.56,0,1.34,2.61,1.34)
 }else if(k===1){
 box(g,pond,0,.33,0,w,.11,1.05)
 if(t%3===1)spout(g,0,.38,0,1.4)
 }else if(k===2)garland(g,0,.54,0,w,4)
 else{
 for(let x of [-.74,-.25,.25,.74]){cyl(g,stone,x,.65,0,.19,.77);ball(g,ivory,x,.7,0,.37)}
 box(g,ivory,0,1.06,0,w,.22,.58)
 if(t%2)ball(g,brass,0,1.32,0,.37)
 }
 }
 // A single continuous moulding around the lobes, including the inside bends.
 function medallion(g,n,y,r,h,c,depth=1){
 if(!poolCurves)return box(g,c,0,y+h/2,0,r*1.76,h,r*1.76*depth)
 const key='petals'+n+soft
 if(!geos[key]){
 const shape=new T.Shape()
 for(let i=0;i<144;i++){
 const a=2*pi*i/144,f=cos(a*n),radius=1+(soft?.16:.104)*f-.036*cos(2*n*a)
 shape[i?'lineTo':'moveTo'](radius*cos(a),radius*sin(a))
 }
 shape.closePath()
 geos[key]=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).rotateX(-pi/2)
 }
 mesh(g,key,c,0,y,0,r,h,r*depth)
 }
 if(main!==3){
 function bouquet(g,x,z,h=0){
 cyl(g,'#99846b',x,h+.12,z,.91,.24)
 cyl(g,ivory,x,h+.3,z,.57,.43)
 mesh(g,'m',ivory,x,h+.56,z,1.14,.53,1.14).rotation.x=pi
 cyl(g,brass,x,h+.8,z,1.16,.078)
 ball(g,jade,x,h+1,z,1.25,.71,1.25)
 for(let i=0;i<8;i++)rose(g,x+.48*cos(i*2.4),h+1.19+i*.021,z+.48*sin(i*2.4),.4,i)
 rose(g,x,h+1.51,z,.54,1)
 }
 function parterre(g,x,z,w,d){
 if(main===0&&!soft){w*=.93;d*=1.09}
 const q=node(g,x,.16,z),oval=main!==1,bed=oval?cyl:box
 for(const [y,h,c,t] of [[0,.17,'#b59f7d',1],[.14,.13,ivory,.97],[.25,.12,'#598448',.9]])bed(q,c,0,y,0,w*t,h,d*t)
 for(let i=0;i<23;i++){
 const a=i*2*pi/23,edge=oval?1:squareEdge(a)
 ball(q,i%2?moss:jade,w*.374*edge*sin(a),.41,d*.374*edge*cos(a),.92,.57,.85)
 if(i%2===0||bloom>.28)rose(q,w*.4*edge*sin(a),.68,d*.4*edge*cos(a),.39+bloom*.24,i)
 }
 return q
 }
 function spire(q,x,z,h){
 cyl(q,'#886444',x,.77,z,.22,1.55)
 for(let j=0;j<3;j++)mesh(q,'t',j%2?'#367858':'#48895a',x,1.4+h*j*.23,z,1.48-j*.27,h*.71,1.48-j*.27)
 }
 const flagstone=['#e5d4b9','#e9dac3','#efe1ca'][main]
 const shape=main===2?6:4
 const stoneFace=main===2?'#efdfcb':flagstone
 // Open paved centre, curved inlay and four low garden rooms.
 if(main===2&&rounded){
 cyl(p,'#89a65d',0,-.21,0,28.7,.54)
 cyl(p,ivory,0,.042,0,26.21,.11)
 cyl(p,stoneFace,0,.092,0,25.81,.07)
 }else{
 box(p,'#b8a485',0,-.25,0,27.34,.47,27.34)
 tiles(p,0,.12,0,26.79,26.79,stoneFace)
 }
 for(let i=0;i<4;i++){
 const wing=node(p,0,0,0,i*pi/2)
 for(let j=0;j<4;j++)box(wing,j%2?'#c3b092':'#f6e8cb',0,.105-j*.102,13.31+j*.41,4.36+j*.15,.17,.47)
 for(let s of [-1,1])post(wing,s*2.48,.16,13.26,1.93)
 if(main===1||main===0)for(let side of [-1,1]){
 garland(wing,side*7.52,.44,11.82,8.02,14)
 }
 }
 for(let i=0;i<4;i++){
 const wing=node(p,0,0,0,i*pi/2)
 if(!plan.linePending&&soft){
 for(let j=0;j<24;j++){
 const arc=node(wing,0,0,0,(j-11.5)*pi/48)
 box(arc,'#bda786',0,.166,9.38,.63,.035,.16)
 box(arc,'#fff0d3',0,.161,9.61,.65,.04,.2)
 if(j%4===1)box(arc,'#cba970',0,.191,9.4,.41,.034,.41).rotation.y=pi/4
 }
 }else if(!plan.linePending)for(let j=0;j<6;j++){
 let x=(j-2.5)*3.16
 box(wing,'#bda786',x,.166,9.38,3.14,.035,.16)
 box(wing,'#fff0d3',x,.161,9.61,3.14,.04,.2)
 box(wing,'#cba970',x,.191,9.4,.41,.034,.41).rotation.y=pi/4
 }
 const q=node(wing,7.16,0,7.16,rounded?pi/4:0)
 if(main===0){
 hedge(wing,7.1,8.81,4.11,.79,.86);hedge(wing,8.81,7.08,.79,3.92,.86)
 const h=parterre(wing,7.07,7.07,3.65,3.65)
 cyl(h,wood,0,1.06,0,.27,1.47)
 ball(h,'#49864c',0,1.98,0,1.87,1.99,1.87);ball(h,'#75aa4e',0,2.55,0,1.53,1.21,1.53)
 }else if(main===1){
 const h=parterre(q,0,-.18,4.5,3.13)
 spire(h,0,0,2.63)
 }else{
 const h=parterre(q,0,-.64,4.65,2.56)
 for(let j=-1;j<2;j++)ball(h,C[j+1],j*.71,.86,0,.92,.72,.91)
 }
 if(main===1){
 for(let j=0;j<3;j++)form(wing,[stone,ivory,pond][j],0,.26+j*.117,5.92,1.72-j*.18,.19)
 spout(wing,0,.58,5.92,1.17)
 }else if(main===0){
 seat(wing,0,8.74,pi)
 for(let s of [-1,1])bouquet(wing,1.93*s,8.64,.15)
 }else{
 for(let s of [-1,1])bouquet(wing,2.03*s,8.67,.15)
 seat(wing,0,8.82,pi)
 }
 if(main!==2){
 const side=node(wing,0,0,12.33)
 for(let s of [-1,1]){
 if(main===0){hedge(side,s*7.74,0,9.42,.78,1.03);garland(side,s*7.74,1.03,.06,8.77,14)}
 else{box(side,ivory,s*7.26,.24,0,8.22,.34,1.04);box(side,pond,s*7.26,.435,0,7.92,.09,.69)}
 }
 if(main===0&&i!==0)gate(side,0,0,jade,1.75,1.55)
 if(main===1&&i===2){for(let j=0;j<3;j++){
 const w=5.8-j*.75,y=1.02+j*.67,z=.68*j
 box(side,stone,0,y/2,z,w+.58,y,1.02)
 box(side,pond,0,y,z,w,.12,.94)
 for(let k=0;k<23;k++)box(side,k%2?'#73d9df':'#b9f4ee',w*(k/22-.5),y-.32,z-.51,w/22,.77,.13)
 }}
 }
 }
 if(main===1)for(let s of [-1,1]){
 seat(p,8.63*s,0,-s*pi/2)
 for(let z of [-2.19,2.19])bouquet(p,8.67*s,z,.15)
 }
 if(main===0){
 const r=3.28+.93*forest
 for(const [y,c,f] of [[.17,'#ae946e',1.03],[.31,ivory,1],[.45,'#72954b',.93],[.53,'#338d83',.74],[.6,pond,.69]])medallion(p,4,y,r*f,.15,c)
 for(let i=0;i<36;i++){
 const a=i*pi/18,t=r*(rounded?.8+.12*cos(a*4):.72*squareEdge(a))
 ball(p,jade,t*cos(a),.7,t*sin(a),.8,.58,.78)
 if(i%2)rose(p,t*cos(a),.93,t*sin(a),.42,i)
 }
 form(p,ivory,0,.82,0,3.66,.39)
 for(let i=0;i<5;i++){
 const q=node(p,0,.99,0,pi*i/2+.785),r=i===4?0:1.16,h=i===4?2.86:1.38
 cyl(q,dark,0,h/2,r,1.22,h)
 cyl(q,moss,0,h,r,1.44,.26)
 mesh(q,'t','#448340',0,h+.74,r,1.38,1.65,1.38)
 ball(q,gold,0,h+1.58,r,.19)
 }
 }else if(main===1){
 const r=3.56+1.33*water
 for(let [y,f,c] of [[.16,1.06,'#ad9977'],[.27,1.033,'#c3ab84'],[.43,1,ivory],[.48,.936,pool],[.52,.903,'#41c3c9']])medallion(p,4,y,r*f,.18,c)
 for(let i=0;i<4;i++){
 const g=node(p,0,0,0,pi/4+pi*i/2)
 bouquet(g,0,poolCurves?3.92:r*1.22,poolCurves?.3:.57)
 for(let j=0;j<4;j++){
 let x=(j%2?-1:1)*(1.71+j*.22),z=1.65+j*.17
 cyl(g,j%2?'#6c9c4e':'#8ab75a',x,.725,z,.38+j*.09,.047)
 if(j%2)rose(g,x,.84,z,.42,j)
 }
 }
 for(let j=0;j<2;j++){
 const y=.69+1.15*j,d=3.67-j*1.41
 cyl(p,ivory,0,y+.41,0,.78,.94)
 if(poolCurves)mesh(p,'m','#e0c9a6',0,y+.77,0,d,.56,d).rotation.x=pi
 else box(p,'#e0c9a6',0,y+.77,0,d,.56,d)
 form(p,ivory,0,y+1.02,0,d+.18,.13);form(p,pond,0,y+1.11,0,d-.13,.09)
 for(let i=0;i<8;i++)ball(node(p,0,0,0,i*pi/4),foam,0,y+.59,d/2*(poolCurves?1:squareEdge(i*pi/4)),.087,1.11,.1).rotation.x=-.21
 }
 spout(p,0,3,0,1.51)
 }else{
 for(let [y,r,c] of [[.16,4.97,'#c8a988'],[.32,4.86,ivory],[.48,4.61,'#8eaf64'],[.57,3.54,ivory]])medallion(p,6,y,r,.17,c)
 for(let i=0;i<6;i++){
 const g=rounded?node(p,0,0,0,i*pi/3):node(p,0,0,0,[0,0,1,2,2,3][i]*pi/2)
 const x=rounded||i%3===2?0:i%3===0?-1.85:1.85
 garland(g,x,.83,rounded?4.43:3.88,2.4,5)
 for(let j=-1;j<=1;j++)rose(g,x+j*.55,1.17,rounded?4.73:4,.6,i+j+1)
 }
 form(p,stone,0,.78,0,5.21,.17);form(p,ivory,0,.9,0,4.94,.17)
 for(let i=0;i<8;i++){
 const g=node(p,0,0,0,(i+.5)*pi/4)
 cyl(g,'#487466',0,2.17,2.19,.13,2.61)
 for(let y of [1.12,3.39])cyl(g,brass,0,y,2.19,.31,.22)
 }
 form(p,brass,0,3.56,0,5.47,.16)
 if(!rounded){
 for(let j=0;j<9;j++)box(p,'#559e92',0,3.72+j*.17,0,5.45-j*.55,.18,5.45-j*.55)
 for(let x of [-1,1])for(let z of [-1,1])beam(p,ivory,x*2.72,3.76,z*2.72,0,5.28,0,.11)
 }else{
 ball(p,'#559e92',0,3.55,0,5.41,3.35,5.41)
 for(let i=0;i<10;i++){
 const g=node(p,0,0,0,i*pi/5)
 for(let j=0;j<7;j++){
 const a=j*pi/14,b=(j+1)*pi/14
 beam(g,ivory,0,3.56+1.68*sin(a),2.71*cos(a),0,3.56+1.68*sin(b),2.71*cos(b),.07)
 }
 }
 }
 ball(p,gold,0,5.4,0,.36)
 }
 }else{
 // Tiered belvedere, broad processional steps and a gilded armillary.
 for(const [z,h,d] of [[8.11,.13,11.27],[.1,1.15,7.45],[-8.67,2.24,10.34]]){
 box(p,stone,0,h/2-.26,z,27.5,h+.34,d)
 tiles(p,0,h,z,27.48,d,'#f8eedc')
 for(let s of [-1,1]){
 for(let x of [4.16,6.63,9.09,11.59])box(p,brass,s*x,h+.037,z,.12,.055,d)
 for(let t of [-1,1]){
 const x=s*7.87
 form(p,'#b0a697',x,h+.16,z+t*d*.26,2.05,.34,d*.45)
 form(p,water>.15?pond:jade,x,h+.35,z+t*d*.26,1.76,.13,d*.42)
 if(water>.15)spout(p,x,h+.42,z+t*d*.26,1.36)
 else garland(p,x,h+.61,z+t*d*.26,1.44,3)
 }
 }
 }
 for(let [z,h] of [[3.67,.13],[-3.52,1.15]]){
 for(let j=0;j<7;j++){
 if(rounded){
 for(let k=-10;k<=10;k++){
 const x=.38*k,dz=.88*(1-x*x/15)
 const f=node(p,x,h+j*.155,z+2.55-.44*j+dz,Math.atan(1.76*x/15))
 box(f,stone,0,0,0,.46,.25,.51)
 box(f,ivory,0,.16,0,.46,.09,.51)
 }
 }else{
 box(p,stone,0,h+j*.155,z+2.55-.44*j,7.77,.25,.52)
 box(p,ivory,0,h+j*.155+.16,z+2.55-.44*j,7.96,.09,.55)
 }
 }
 for(let s of [-1,1]){
 beam(p,ivory,3.88*s,h+.4,z+2.8,3.88*s,h+1.54,z,.46)
 post(p,3.89*s,h,z+2.73,2.42)
 }
 }
 for(let j=-4;j<=4;j++){
 const x=j*2.74,z=-12.55
 for(let [d,y,h,c] of [[1.37,2.47,.55,stone],[1.19,2.86,.24,ivory],[.82,4.92,4.14,ivory],[.94,6.86,.21,brass],[1.31,7.13,.41,ivory]])cyl(p,c,x,y,z,d,h)
 if(j<4)beam(p,ivory,x,7.57,z,x+2.74,7.57,-12.55,.81)
 if(j%2===0){ball(p,gold,x,8.23,z,.73);garland(p,x,3.11,z+.93,1.94,4)}

 }
 for(let s of [-1,1]){
 tree(node(p,0,2.24),s*12.26,-5.55,2,1.36);tree(node(p,0,1.15),s*12.26,.08,2,1.18)
 for(let z of [6.1,11.59]){const g=node(p,s*7.89,0,z);hedge(g,0,0,1.69,1.56,.72);garland(g,0,.94,0,1.51,3)}
 }
 const g=node(p,0,2.24,-7.33)
 for(let [d,y,c] of [[6.4,.15,stone],[5.92,.43,ivory],[4.9,.74,brass],[4.38,.94,ivory],[2.78,1.25,stone],[2.41,1.62,ivory]])(soft?cyl:box)(g,c,0,y,0,d,.37,d)
 for(let i=0;i<3;i++){
 const q=node(g,0,4.16,0,i*.91);q.rotation.z=.64+i*.65;q.rotation.x=.36*i
 for(let j=0;j<32;j++){
 let a=j*pi/16,b=a+pi/16,r=2.21+.14*i
 beam(q,i===1?ivory:brass,r*cos(a),r*sin(a),0,r*cos(b),r*sin(b),0,.18)
 if(j%8===0)ball(q,gold,r*cos(a),r*sin(a),0,.42)
 }
 }
 ball(g,'#f6bc4d',0,4.16,0,2.13)
 for(let i=0;i<8;i++){let a=node(p,0,.22,9.83,pi*i/4);mesh(a,'g',i%2?brass:'#766d66',0,0,0,1.43,3.1,.06).rotation.x=pi/2}
 }
 for(let s of [-1,1]){
 if(tier>=1){
 const gate=node(p,s*3.8,0,11.85)
 cyl(gate,ivory,0,.28,0,.85,.55)
 cyl(gate,brass,0,2.1,0,.115,3.85)
 ball(gate,gold,0,4.06,0,.31)
 box(gate,C[0],s*.59,3.35,0,1.16,1.14,.08)
 box(gate,C[1],s*.59,2.87,0,1.16,.16,.09)
 box(gate,ivory,s*.59,3.39,0,.4,.4,.11).rotation.z=.785
 }
 if(tier>=2){for(let j=0;j<3;j++)tree(p,s*(11.66+j*.94),-13.61-j%2,1,.76+j*.16)}
 if(tier>=3){
 const g=node(p,s*12.73,0,0)
 for(let z of [-9,0,9])post(g,0,main===3?(z<0?2.3:z===0?1.15:.14):.14,z,3.42)
 for(let j=0;j<32;j++){
 let z=-9+j*.5625;ball(g,j%2?gold:cream,0,3.53-.72*sin(j*pi/16)+(main===3?1-z*.115:0),z,.24)
 }
 }
 }
 for(let i=0;i<stars;i++){
 const a=2*pi*i/stars,g=main===3?node(p,6.5*sin(a),4.26+.6*cos(4*a),5.42*cos(a)-1,0,stars>24?.72:1):node(p,7.5*sin(a),3.65+.42*cos(3*a),6.35*cos(a),0,stars>24?.65:.84);g.rotation.y=a
 for(let k=0;k<5;k++){const ray=node(g);ray.rotation.z=k*pi*.4;mesh(ray,'t','#ffbc30',0,.26,0,.46,.74,.38)}
 ball(g,'#fff2a7',0,0,.14,.35)
 }
}
function courtyard(parent,data,large){
 const p=node(parent,0,large?0:.28,0,0,large?1:.79),tier=data.level,plan=squareVote.plan(data.poll)
 parkKind=plan.main;parkRound=plan.main===2
 plan.linePending=!!data.poll?.totals?.[3]&&!data.poll.totals[3].some(Boolean)
 if(data.build){
 plan.build=data.build
 formalGarden(p,plan,0,0)
 return
 }
 if(data.seedling){
 tree(p,0,1.8,1,4.6)
 return
 }else formalGarden(p,plan,data.stars||0,tier)
 for(let i=0;i<40;i++){
 const [x,z,y]=squarePoint(i)
 if(data.items.some(v=>v.slot===i)){
 cyl(p,'#bda487',x,y+.068,z,1.54,.12);cyl(p,'#fff0cd',x,y+.16,z,1.4,.08)
 }
 const row=data.items.find(v=>v.slot===i)?.row
 if(!row)continue
 const [n,,,w,h,rot=0,wall,roof,accent]=row
 const item=node(p,x,y+.21,z,rot*pi/4)
 prop(item,n,h,wall,roof,accent)
 const bounds=new T.Box3().setFromObject(item).getSize(new V())
 item.scale.setScalar((large?1:.97)*1.78/Math.max(bounds.x,bounds.y,bounds.z,.1))
 }
 promenade(p,tier,plan,large)
}
function promenade(p,level,plan,large){
 const limestone='#f5ead2',stone='#b7a893',slate='#526383',brass='#d69d4f',pine='#296955'
 if(large)box(p,'#87a770',0,-.65,0,130,.5,130)
 // Four broad approaches and clipped parterres.
 for(let i=0;i<4;i++){
 const wing=node(p,0,0,0,i*pi/2)
 if(large)box(wing,'#dccdb3',0,-.34,-21,8.4,.22,21)
 for(let side of [-1,1]){
 if(large)for(let x of [3.23,3.69])box(wing,limestone,x*side,-.2,-21,.16,.1,21)
 if(large&&i%2===0)for(let j=0;j<6;j++)tree(wing,side*(5.15+j*2.55),-21,j%2?2:0,1.2)
 }
 const garden=plan.main===2?node(wing,12.5,-.22,-12.5,-pi/4):node(wing,15.34,-.22,-12.35,pi/2,.58)
 for(const [w,d,c,h] of [[12.9,6.1,stone,.22],[12.5,5.8,limestone,.32],[11.9,5.25,'#71a569',.42]])box(garden,c,0,h/2,0,w,h,d)
 for(const s of [-1,1]){
 box(garden,pine,0,.64,s*2.34,11.75,.52,.46)
 box(garden,pine,s*5.62,.64,0,.45,.52,4.7)
 for(let k=0;k<15;k++){
 let x=k*.69-4.83
 ball(garden,plan.colors[k%3],x,.79,s*1.87,.61,.47,.61)
 }
 for(let j=0;j<2;j++){
 const x=s*(2.1+3*j)
 tree(garden,x,0,0,j?2:level>=2?1:0,j?1.06:.74)
 }
 }
 cyl(garden,limestone,0,.59,0,2.45,.49)
 cyl(garden,'#66bec4',0,.86,0,2.13,.1)
 cyl(garden,brass,0,1.09,0,.35,.51)
 ball(garden,limestone,0,1.51,0,.67)
 for(const side of [-1,1]){
 const lamp=node(wing,side*4.22,0,-14.35)
 cyl(lamp,stone,0,.24,0,.85,.58);cyl(lamp,pine,0,1.62,0,.17,2.7)
 for(let k of [-1,0,1]){
 beam(lamp,pine,0,2.1,0,k*.54,2.7,0,.1)
 const y=k?2.88:3.36
 cyl(lamp,brass,k*.54,y-.29,0,.37,.12)
 ball(lamp,'#fff2b5',k*.54,y,0,.51,.72,.51)
 mesh(lamp,'t',pine,k*.54,y+.42,0,.62,.35,.62)
 }
 for(let j=0;j<4;j++)bush(wing,side*(4.95+j*.8),-14.2,.85)
 }
 }
 function manor(x,z,turn,w,c,tower=false){
 const wing=node(p,x,-.34,z,turn)
 const h=tower?5.5:3.72
 box(wing,'#ecdabe',0,h/2,0,w,h,4.2,true)
 for(let y of [.29,h-.22,h])box(wing,limestone,0,y,0,w+.45,.19,4.65,true)
 for(let j=0;j<9;j++)box(wing,c,0,h+.16+j*.196,0,w+.58-j*.15,.217,4.72-j*.34)
 box(wing,c,0,h+1.95,0,w-.55,.13,1.98)
 box(wing,brass,0,h+2.04,0,w-.55,.07,.11)
 for(let end of [-1,1]){
 box(wing,limestone,end*(w/2-.8),h+2.1,0,.52,.96,.68)
 box(wing,stone,end*(w/2-.8),h+2.62,0,.69,.16,.81)
 }
 for(let j=0;j<Math.round(w/1.6);j++){
 const s=(j+.5)*w/Math.round(w/1.6)-w/2
 windowPane(wing,s,1.33,2.13,.78,1.59)
 if(!tower)windowPane(wing,s,2.96,2.13,.71,.79)
 for(let y of [.3,h-.42])box(wing,limestone,s-.74,y,2.31,.49,.24,.49)
 cyl(wing,limestone,s-.74,h*.46,2.31,.28,h-.6)
 box(wing,limestone,s,h+.56,1.88,.95,1,.64)
 windowPane(wing,s,h+.56,2.21,.52,.64)
 mesh(wing,'g',slate,s,h+1.04,1.9,1.2,.48,.88)
 }
 if(tower){
 for(let j=0;j<4;j++)box(wing,limestone,0,.12+j*.16,3.49-j*.32,w+.58-j*.17,.18,1.25)
 box(wing,pine,0,1.57,2.44,1.79,2.22,.21)
 for(let y of [3.05,3.24])box(wing,stone,0,y,2.46,w+.2,.15,.85)
 for(const [r,col,d] of [[2.12,brass,2.23],[1.87,slate,2.29],[1.62,cream,2.35]])cyl(wing,col,0,4.31,d,r,.14).rotation.x=pi/2
 beam(wing,ink,0,4.31,2.46,0,4.96,2.46,.09);beam(wing,ink,0,4.31,2.46,.43,4.13,2.46,.1)
 mesh(wing,'t',slate,0,h+2.33,0,2.53,2.4,2.53)
 ball(wing,brass,0,h+3.6,0,.38)
 }
 }
 for(let side of [-1,1]){
 manor(side*7.35,-19.75,-side*.09,10.1,slate)
 if(large)for(let j=0;j<12;j++){
 const x=side*(17+rnd()*7),z=(j<6?-1:1)*(5+rnd()*8)
 tree(p,x,z,j%3===1?2:0,.79+.43*rnd())
 }
 if(large)for(let j=0;j<9;j++)tree(p,side*(15+j%3*2.7),-18+j*.55,j%3,.95)
 }
 manor(0,-18.7,0,4.86,slate,true)
 for(let side of [-1,1]){
 box(p,stone,side*(large?16:10),-.24,17,large?26:14,.31,4.55)
 box(p,'#71bccd',side*(large?16:10),-.035,17,large?26:14,.18,4.11)
 for(let k=0;k<45;k++)box(p,'#b3e3ea',side*(3.5+rnd()*(large?24:13)),.07,15.2+3.6*rnd(),.4+rnd(),.02,.052)
 for(let j=0;j<(large?14:11);j++)bush(p,side*(4+j*1.13),15,.68)
 }
 for(let side of [-1,1]){
 if(large)for(let x of [23,25,27,29,31,33])for(let z of [-15,-12,-9,-6,-3,4,7,10,13]){
 tree(p,x*side,-.01+z+rnd(),rnd()<.48?2:0,1+rnd()*.39)
 }
 for(let i=0;i<18;i++)bush(p,side*(4+i*1.22),-22.7,1.16)
 }
 bridge(p,0,17)
}
function soloLandscape(){
 const p=node(scene),W=13.5,D=19.6
 base=12.65
 box(p,'#acc186',0,-.32,0,250,.55,250)
 const river=7
 box(p,'#8abecb',0,-.012,river,210,.08,4.85)
 for(let i=0;i<340;i++)box(p,i%3?'#b1d8dd':'#daedf0',(rnd()-.5)*(W+33),.034,river+(rnd()-.5)*4.7,.17+rnd()*.85,.01,.048)
 for(let side of [-1,1]){
 box(p,'#e8d6b2',0,.012,river+side*2.46,W+30,.14,.21)
 for(let j=0;j<62;j++){let x=(rnd()-.5)*(W+15);if(Math.abs(x)>2)bush(p,x,river+side*2.76,.49)}
 }
 for(let x of [-W/2,W/2])box(p,'#efdfbd',x,-.014,0,1.93,.04,D+15)
 box(p,'#f4e6c8',0,-.017,3.89,W+14,.054,1.84)
 const plot=node(p)
 box(plot,'#bacd8b',0,-.012,0,10,.043,6.91)
 for(let t=-5;t<=5;t++)bush(plot,t,-7.24,.6)
 for(let x of [-4.85,4.85])tree(plot,x,-7.6,2,.85)
 for(let i=0;i<125;i++){
 let x=(rnd()-.5)*(W+24),z=(rnd()-.5)*(D+21)
 if(Math.abs(x)<W/2+2&&Math.abs(z)<D/2+2||Math.abs(z-river)<3)continue
 tree(p,x,z,rnd()>.42?2:0,.72+rnd()*1.07)
 }
 mill(p,-8.8,-5,.4,.96);field(p,8,-4);bridge(p,0,7)
 bake(p)
}
function landscape(list,small,plaza){
 if(small)return soloLandscape()
 const p=node(scene),grid=plan(list.length),C=grid.cols
 townFrame=grid; base=grid.w
 villageGround(p,grid,plaza)
 for(let seat=0;seat<list.length;seat++){
 const {x,z,turn}=grid.cells[seat],i=seat,j=0,g=list[seat]
 let plot=node(p,x,0,z,turn)
 cyl(plot,'#789f5b',0,-.061,0,12.34,.15,9.04)
 cyl(plot,grass[g?.a[6]]||'#b9cb85',0,.006,0,12.14,.029,8.83)
 box(plot,'#f6e4bc',0,.004,3.99,1.47,.04,1.41)
 for(let t of [-1,1]){
 for(let j=0;j<6;j++){
 const a=.31+j*.27
 const x=5.65*t*sin(a),z=4.04*cos(a)
 ball(plot,j%2?'#6f9955':'#62864e',x,.31,z,1.11,.59,1.03)
 if(j%2)for(let l=-1;l<2;l++)ball(plot,['#ffe9bd','#ffaaa1','#fff9da'][(seat+j)%3],x+l*.23,.59,z,.24)
 }
 if(!g?.a[8])tree(plot,t*4.41,-2.38,(seat+(t===1?1:0))%3,.69)
 }
 if(!g)for(let k=-4;k<=4;k++){bush(plot,k,-3.11,.5+rnd()*.4);if(Math.abs(k)>2)bush(plot,k,3.03,.45)}
 if(!g)for(let t of [-1,1])tree(plot,t*4.2,-2.39,(i+j+t+4)%3,.75+rnd()*.41)
 if(g){
 let arr=Array.isArray(g.a[5])?g.a[5]:[[[0,1,2,3][(j*C+i)%4],50,36,32,0],[4+(i+j)%4,22,42,18,0],[16+g.a[5],71,72,15,0]]
 if(active==='town')arr=arrange(arr)
 terrace(plot,g.a[8],g.a[6]);let home=arr.find(e=>isHome(e[0]))||[0,50,40,31,0],hx=(home[1]-50)*Xunit,hz=(home[2]-50)*Zunit
 if(!g.a[9])box(plot,'#efdfc1',hx,.023,(Math.max(hz,-3.2)+3.62)/2,1.29,.018,3.65-Math.max(hz,-3.2))
 for(let [n,X,Y,w,h,rot=0,wall,roof,accent] of arr){let o=node(plot,(X-50)*Xunit,floorY(Y,g.a[8]||0),(Y-50)*Zunit,rot*pi/4+(isHome(n)&&cos(turn)<-.2?pi:0),isHome(n)?Math.max(.92,Math.min(1.15,w*factor(n)*1.48)):w*factor(n));if(active==='town'&&[14,62,63,64,65,75,76,77].includes(n)){
 box(o,hue('#81a862',h),0,.081,0,1.49,.15,1.24)
 if(n<75)ball(o,hue(bloomColor[n]||pink,h),0,.26,0,.64,.25,.54)
 }else prop(o,n,h,wall,roof,accent);if(isHome(n)&&active==='town'){career(o,n,profession(g.a));cloud(o,g.a[9]?.fx)}}
 if(active==='town'){connectPlants(plot,arr,g.a[8]||0);paths(plot,g.a[9],g.a[8],true)}
 let pos=new V(x+hx*cos(turn)+hz*sin(turn),5.1+floorY(home[2],g.a[8]||0),z+hz*cos(turn)-hx*sin(turn))
 gardens.push({pos,id:g.id,x,z,g,turn})
 }else if(seat>=list.length){
 for(let k=-1;k<=1;k++)tree(plot,k*2.5,k%2,Math.abs(k),.93)
 }else if(seat%3===0)mill(plot,0,0,0,.87)
 else if(seat%3===1)prop(plot,11,0)
 else field(plot,0,0)
 }
 bake(p)
}
function field(p,x,z){box(p,'#a38b63',x,.018,z,4.8,.05,4.2);for(let i=-2;i<=2;i++){box(p,'#907954',x+i,.07,z,.65,.1,4);for(let j=-1;j<=1;j++){ball(p,i%2?'#e0964f':'#81a363',x+i,.41,z+j*1.24,.8,.73,.8);cyl(p,leaf,x+i,.8,z+j*1.24,.13,.25)}}}
function schedule(){if(!dirty){dirty=true;requestAnimationFrame(render)}}
// Each flock travels along a straight line in the same world as the rooftops.
function migratingBirds(parent){
 for(let i=0;i<5;i++){
 const bird=node(parent),wings=[]
 ball(bird,'#fff9e8',0,0,0,.46,.45,1.16)
 ball(bird,'#fffdf5',0,.17,.48,.42,.42,.46)
 mesh(bird,'t','#e79d43',0,.14,.79,.18,.28,.18).rotation.x=pi/2
 for(const sign of [-1,1]){
 ball(bird,'#364655',.175*sign,.22,.56,.063)
 ball(bird,'#adbdce',.1*sign,0,-.57,.25,.12,.68).rotation.y=-sign*.25
 const upper=node(bird,sign*.13,.035,.04),tip=node(upper,sign*.64,0,-.04)
 ball(upper,'#fffdf1',sign*.37,0,0,.91,.15,.64)
 for(let j=0;j<4;j++){
 const feather=ball(tip,j===3?'#8599b6':j===2?'#cbd7e3':'#fffef6',sign*(.22+j*.028),0,-.3+j*.132,.67+j*.09,.095,.225)
 feather.rotation.y=sign*(.78-j*.13)
 }
 wings.push([upper,tip,sign])
 }
 glimmers.push(t=>{
 const cycle=Math.floor(t/21),u=(t%21)/16-i*.033
 bird.visible=u>0&&u<1
 if(!bird.visible)return
 const dir=cycle%2?1:-1,dx=dir*49,dz=cycle%3===1?-32:24
 bird.position.set(dx*(u-.5),6.5+i*.29+u*1.2,dz*(u-.5)+((i%2?1:-1)*i)*1.04)
 bird.rotation.y=Math.atan2(dx,dz)
 bird.scale.setScalar(Math.min(1,u*9,(1-u)*9)*(.54+i*.025))
 const beat=t*5.3+i*.8,effort=.42+.4*cos(t*1.38+i*.4)
 for(const [a,b,sign] of wings){
 a.rotation.z=sign*(.16+effort*sin(beat))
 b.rotation.z=sign*(-.15+.47*effort*sin(beat-1.15))
 }
 })
 }
}

let shot=null
function film(frame){
 if(!host?.isConnected||active!=='town')return
 shot=frame;schedule()
}
function camera(){
 let ratio=host.clientWidth/Math.max(1,host.clientHeight),w=Math.max(base,base*ratio*(active==='town'?.59:active==='studio'||active==='visit'?.674:.65))/zoom
 if(active==='town'&&townFrame){
 let wX=26,wZ=24
 for(const {x,z} of townFrame.cells){
 wX=Math.max(wX,Math.abs(x*cos(angle)-z*sin(angle)))
 wZ=Math.max(wZ,Math.abs(x*sin(angle)+z*cos(angle)))
 }
 w=2*Math.max(wX+15,ratio*((wZ+13)*sin(tilt)+4*cos(tilt)))/zoom
 }
 if(shot&&active==='town'){
 const [x,y,z,a,t,span]=shot
 angle=a;tilt=t;target.set(x,y,z)
 w=span>0?Math.max(span,span*.68*ratio):w
 }
 if(active==='plaza')w=Math.max(31,27*ratio)
 cam.left=-w/2;cam.right=w/2;cam.top=w/ratio/2;cam.bottom=-cam.top
 if(active==='atlas'){
 // Fit both axes with a single scale. Keep the notes in the projected ground rectangle.
 angle=0;tilt=Math.asin(.78)
 const span=Math.max(atlas.w,atlas.h*sin(tilt)*ratio)
 cam.right=span/2;cam.left=-cam.right;cam.top=span/ratio/2;cam.bottom=-cam.top
 const notes=document.getElementById('mapNotes')
 if(notes){
 notes.style.width=100*atlas.w/span+'%'
 notes.style.height=100*atlas.h*sin(tilt)*ratio/span+'%'
 }
 target.set(0,0,atlas.mid)
 }
 cam.position.set(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(95).add(target)
 cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function render(){
 dirty=false;if(!host?.isConnected)return
 if(typeof document.getElementById==='function'&&document.getElementById('rain')){
 if(!effectTimer)effectTimer=setTimeout(()=>{effectTimer=0;schedule()},250)
 return
 }
 if(glimmers.length){
 let t=performance.now()/1000;for(let animate of glimmers)animate(t)
 if(!effectTimer)effectTimer=setTimeout(()=>{effectTimer=0;if(glimmers.length)schedule()},renderer.isWebGLRenderer?32:110)
 }
 camera();renderer.render(scene,cam);projectSigns()
 if(active==='studio'){
 const tag=host.querySelector('.pieceName'),r=currentList?.[selection]
 if(tag){tag.hidden=!r
 if(r){
 const [x,y]=gardenPoint(r[1],r[2],isHome(r[0])?r[3]*.06:.51)
 tag.style.left=Math.min(host.clientWidth-68,Math.max(68,x))+'px'
 tag.style.top=Math.max(110,y-13)+'px'
 }}
 }
 let width=host.clientWidth,height=host.clientHeight,placed=[]
 for(let {pos,el} of labels){let v=pos.clone().project(cam),x=(1+v.x)*width/2,y=(1-v.y)*height/2
 el.style.left=x+'px';el.style.top=y+'px';let hide=placed.some(([a,b])=>Math.abs(a-x)<121&&Math.abs(b-y)<51)
 el.hidden=hide;if(!hide)placed.push([x,y])}
}
function resize(){if(host?.isConnected){renderer.setSize(host.clientWidth,host.clientHeight);schedule()}}
function pointer(e){
 let r=host.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam)
 return {pt:ray.ray.intersectPlane(new T.Plane(new V(0,1,0),up?-rise(level):0),new V()),ray}
}
function update(arr,idx,grassId,job,k=0,upper=false){currentJob=job;
 if(active==='studio'&&(k!==level||up!==upper)){level=k;up=upper;frameGarden()}

 if(!host?.isConnected||active!=='studio')return
 plaques.forEach(x=>x.el.remove());glimmers=[];plaques=[];clear(group);objects=[];selection=idx;lawn(group,grassId);meadowEdge(group,level,arr,job?.design);terrace(group,level,grassId,snap&&up);if(active==="studio"&&snap&&!up)grid(group);paths(group,job?.design,level);currentList=arr;joining=null;joinKey=null;refreshPlants()
 arr.forEach(([n,x,y,w,h,rot=0,wall,roof,accent],i)=>{
 let g=node(group,(x-50)*Xunit,floorY(y),(y-50)*Zunit,rot*pi/4,w*factor(n))
 prop(g,n,h,wall,roof,accent);if(n>=95)shimmer(g,n);if(isHome(n)){career(g,n,currentJob);cloud(g,currentJob?.design?.fx)};g.userData.index=i;objects.push(g)
 if(i===idx){let ring=new T.Mesh(ringGeo,ringMat);ring.rotation.x=-pi/2;ring.position.y=.055;ring.scale.setScalar(isHome(n)?2.42:1.22);g.add(ring)}
 })
 gardenMagic(group,job?.design?.fx,arr,job?.design)
 group.updateMatrixWorld(true);schedule()
}
const ringGeo=new T.RingGeometry(.94,1,48),ringMat=new T.MeshBasicMaterial({color:'#fff8a0',side:T.DoubleSide})
function frameGarden(top=false){
 base=level?16.2:12.65;zoom=1;angle=top?0:.22;tilt=top?1.565:.7
 target.set(0,top?0:level?1.23:.86,level?-1.81:0)
 if(up){target.set(-.9,rise(level)+.57,-4.54);zoom=1.55;tilt=top?1.565:.98}
}
function setup(place,kind,list,opts={}){
 let small=['studio','visit'].includes(kind),same=active===kind
 if(!renderer){try{renderer=new T.WebGLRenderer({antialias:true,alpha:false})}catch{renderer=software()};renderer.setPixelRatio(Math.min(devicePixelRatio,typeof navigator!=='undefined'&&navigator.maxTouchPoints?1.35:1.65));window.addEventListener('resize',resize)}
 deliveryRoot=null;shot=null;glimmers=[];plaques=[];currentJob=opts.job;clear(scene);host=place;active=kind;level=opts.level||0;up=!!opts.upper;snap=true;ready=true;seed=109;labels=[];gardens=[];objects=[]
 projectionObserver?.disconnect();atlasGarden=null
 host.prepend(renderer.domElement)
 if((kind==='atlas'||opts.film)&&typeof ResizeObserver!=='undefined'){
 projectionObserver=new ResizeObserver(()=>{if(host===place)resize()})
 projectionObserver.observe(place)
 }
 scene=new T.Scene();scene.background=new T.Color('#cadab3');scene.fog=new T.Fog('#e4e6c3',100,145)
 cam=new T.OrthographicCamera(-1,1,1,-1,.1,250)
 if(!same||!opts.keep){tourId=null;angle=kind==='town'?0:kind==='studio'?.28:.62;tilt=kind==='town'?.78:kind==='studio'?.71:.59;target.set(0,small?.86:1,0);zoom=kind==='intro'?1.38:1;pan=false}
 scene.add(new T.HemisphereLight(0xfff6eb,0xffecd9,1.99));let sun=new T.DirectionalLight(0xfff3dd,1.64);sun.position.set(-6,10,5);scene.add(sun)
  
 if(kind==='plaza'){
 const p=node(scene);courtyard(p,opts.plaza,true);bake(p);migratingBirds(scene);angle=0;tilt=.68;target.set(0,0,-3.32);zoom=1;base=24;resize();return
 }
 landscape(list,small||kind==='intro',opts.plaza);group=node(scene);if(small&&level&&(!same||!opts.keep))frameGarden()
 if(opts.film){if(opts.birds)migratingBirds(scene);resize();return}
 if(kind==='intro'){base=11.55;zoom=1;angle=.33;tilt=.53;target.set(0,1.02,0);bloomCount=-1}
 if(kind==='town')for(let g of gardens){
 let el=document.createElement('button');el.className='pin'+(g.g.mine?' my':'');let strong=document.createElement('strong');strong.textContent=g.g.a[4];if(g.g.a[9]?.badge)addBadge(strong,g.g.a[9].badge);el.append(strong,document.createTextNode(g.g.name));el.title=g.g.name+' · '+g.g.a[4];el.onclick=()=>opts.enter(g.id);host.append(el);labels.push({pos:g.pos,el})}
 if(kind==='visit'){lawn(group,opts.grass||0);meadowEdge(group,level,list,currentJob?.design);terrace(group,level,opts.grass);connectPlants(group,list);paths(group,currentJob?.design,level);for(let [n,x,y,w,h,rot=0,wall,roof,accent] of list){let g=node(group,(x-50)*Xunit,floorY(y),(y-50)*Zunit,rot*pi/4,w*factor(n));prop(g,n,h,wall,roof,accent);if(n>=95)shimmer(g,n);if(isHome(n)){career(g,n,currentJob);cloud(g,currentJob?.design?.fx)}}}
 if(kind==='visit')gardenMagic(group,currentJob?.design?.fx,list,currentJob?.design)
 if(kind==='atlas'){
 atlas=plan(list.length);atlasGarden=node(scene)
 updateAtlasGarden(opts.plaza||{level:0,seedling:true,items:[]});resize();return
 }
 if(kind!=='intro'){
 function focusHouse(step){
 if(!gardens.length)return
 const i=gardens.findIndex(g=>g.id===tourId)
 const next=gardens[(i+step+gardens.length)%gardens.length]
 tourId=next.id;target.set(next.x,1.45,next.z);zoom=3.8;tilt=.7
 angle=next.turn+(cos(next.turn)<-.2?pi:0)+.22
 pan=false
 }
 let tools=document.createElement('div');tools.className='camtools'
 for(let [title,action] of [...(kind==='town'?[['별명',()=>host.classList.toggle('showPins')],...(gardens.length?[['집 보기',el=>{focusHouse(1);el.textContent='다음 집';host.classList.toggle('showPins',true)}]]:[])]:[]),...(small?[[ '위에서',()=>{frameGarden(true)}]]:[]),['↶',()=>angle-=pi/4],['↷',()=>angle+=pi/4],['＋',()=>zoom=Math.min(4,zoom*1.23)],['−',()=>zoom=Math.max(.48,zoom/1.23)],['이동',el=>{pan=!pan;el.textContent=pan?'회전':'이동';el.classList.toggle('green',pan)}],['처음',()=>{if(small)return frameGarden();if(tourId!=null){host.classList.toggle('showPins',false);tools.children[1].textContent='집 보기'}tourId=null;pan=false;zoom=1;angle=kind==='town'?0:small?.28:.62;tilt=kind==='town'?.78:small?.76:.59;target.set(0,small?.86:1,0)}]]){
 if(kind==='studio'&&['이동','↷','↶'].includes(title))continue
 let el=document.createElement('button');el.textContent=title
 // 회전 기호(↶ ↷)가 기기 글꼴에 따라 작거나 흐리게 보여서 그림 아이콘으로 바꿈
 if(title==='↶'||title==='↷'){el.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(title==='↷'?' style="transform:scaleX(-1)"':'')+'><path d="M4 4v6h6M4.6 15a8 8 0 1 0 1.8-8.3L4 10"/></svg>';el.setAttribute('aria-label',title==='↶'?'왼쪽으로 돌리기':'오른쪽으로 돌리기');el.title=el.getAttribute('aria-label')}
 el.onclick=()=>{action(el);camera();schedule()};tools.append(el)}
 if(kind==='town'&&opts.travel){
 const link=document.createElement('button');link.textContent=opts.back?'돌아가기':'옆 마을 ↗';link.onclick=opts.travel;tools.append(link)
 }
 host.append(tools)}
 resize();camera()
 let cv=renderer.domElement,ptr=new Map(),hand=null,dist=()=>{let [a,b]=[...ptr.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 cv.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.48,4);schedule()}
 cv.oncontextmenu=e=>e.preventDefault()
 let hold
 function releaseHold(){clearTimeout(hold)}
 function midpoint(){
 const [a,b]=ptr.values()
 return {clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2}
 }
 function interrupt(){
 releaseHold()
 const h=hand;hand=null
 if(h?.drawing&&!h.pending)opts.ink(h.last.x/Xunit+50,h.last.z/Zunit+50,'end')
 else if(h?.drag&&h.moved)opts.select(h.idx)
 }
 function paintStart(){
 hand.pending=false
 opts.ink(hand.pt.x/Xunit+50,hand.pt.z/Zunit+50,'start')
 }
 cv.onpointerdown=e=>{
 releaseHold()
 cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,e)
 if(ptr.size>1){interrupt();return}
 let {pt,ray}=pointer(e),idx=-1
 if(kind==='studio'&&opts.painting?.()){
 hand={drawing:true,pending:true,pt,last:pt}
 if(e.pointerType!=='touch')paintStart()
 return
 }
 const move=pan||e.button===2||e.shiftKey
 const locked=kind==='studio'&&!move?(opts.locked?.()??-1):-1
 if(locked>=0&&currentList[locked])idx=locked
 else if(kind==='studio'&&!move){
 let o=ray.intersectObjects(objects.filter((o,i)=>(currentList[i][2]<0)===up),true)[0]?.object
 while(o&&o.parent!==group)o=o.parent
 if(o)idx=o.userData.index
 }
 hand={pt,origin:idx>=0?currentList[idx].slice():null,x:e.clientX,y:e.clientY,idx,moved:false,drag:locked>=0,move}
 if(idx>=0&&!hand.drag)hold=setTimeout(()=>{
 if(host===place&&hand&&!hand.moved&&hand.idx===idx&&ptr.size===1){
 hand.drag=true;opts.held?.(idx)
 }
 },480)
 }
 cv.onpointermove=e=>{
 if(!ptr.has(e.pointerId))return
 if(ptr.size>1){
 const d=dist(),before=kind==='studio'?pointer(midpoint()).pt:null
 ptr.set(e.pointerId,e)
 if(d>8)zoom=T.MathUtils.clamp(zoom*Math.max(8,dist())/d,.48,4)
 camera()
 if(before){
 target.add(before.sub(pointer(midpoint()).pt))
 target.x=T.MathUtils.clamp(target.x,-base,base)
 target.z=T.MathUtils.clamp(target.z,-base,base)
 camera()
 }
 schedule();return
 }
 ptr.set(e.pointerId,e);if(!hand)return
 if(hand.drawing){
 let {pt}=pointer(e)
 if(hand.pending){
 if(pt.distanceTo(hand.pt)<.075)return
 releaseHold();paintStart()
 }
 hand.last=pt;opts.ink(pt.x/Xunit+50,pt.z/Zunit+50,'drag');return
 }
 let dx=e.clientX-hand.x,dy=e.clientY-hand.y
 if(!hand.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?7:4))return
 releaseHold()
 if(hand.drag){
 if(opts.locked?.()!==hand.idx){interrupt();return}
 const pt=pointer(e).pt,i=hand.idx
 opts.move(i,hand.origin[1]+(pt.x-hand.pt.x)/Xunit,hand.origin[2]+(pt.z-hand.pt.z)/Zunit,!hand.moved)
 const o=objects[i],r=currentList[i]
 o.position.x=(r[1]-50)*Xunit;o.position.z=(r[2]-50)*Zunit;refreshPlants()
 }
 else if(hand.move){let delta=hand.pt.clone().sub(pointer(e).pt);target.add(delta);target.x=T.MathUtils.clamp(target.x,-base,base);target.z=T.MathUtils.clamp(target.z,-base,base)}
 else{angle-=dx*.009;tilt=T.MathUtils.clamp(tilt+dy*.006,.24,1.36)}
 hand.x=e.clientX;hand.y=e.clientY;hand.moved=true;camera();schedule()
 }
 cv.onpointerup=e=>{
 releaseHold()
 ptr.delete(e.pointerId);if(!hand)return
 let {pt}=pointer(e)
 if(hand.drawing){if(hand.pending)paintStart();opts.ink(pt.x/Xunit+50,pt.z/Zunit+50,"end");hand=null;return}
 if(hand.idx>=0&&(!hand.moved||hand.drag))opts.select(hand.idx)
 else if(!hand.moved&&kind==='town'){
 if(opts.travel&&townFrame.lane(pt.x,pt.z,.35)){hand=null;return opts.travel()}
 const near=gardens.find(g=>{
 const {x,y}=g.pos.clone().add(new V(0,-2.7,0)).project(cam)
 const r=cv.getBoundingClientRect(),k=r.width/(cam.right-cam.left)
 return Math.hypot(e.clientX-r.left-(x+1)*r.width/2,e.clientY-r.top-(1-y)*r.height/2)<2.85*k
 })
 if(near){hand=null;return opts.enter(near.id)}
 if(opts.plaza&&Math.abs(pt.x)<13.68&&Math.abs(pt.z)<18.2){hand=null;return opts.onSquare?opts.onSquare():openSquare()}
 let g=gardens.find(g=>{
 const dx=pt.x-g.x,dz=pt.z-g.z,u=dx*cos(g.turn)-dz*sin(g.turn),v=dx*sin(g.turn)+dz*cos(g.turn)
 return Math.abs(u)<5.89&&v<4.28&&v>(g.g.a[8]?-7:-4.28)
 });if(g)opts.enter(g.id)}
 else if(!hand.moved&&kind==='studio'&&!hand.move&&opts.tapPath?.(pt.x/Xunit+50,pt.z/Zunit+50)){hand=null;return}
 else if(!hand.moved&&kind==='studio'&&selection>=0&&!pan)opts.clearSelection?.()
 hand=null}
 cv.onpointercancel=cv.onlostpointercapture=e=>{if(ptr.delete(e.pointerId))interrupt()}
}
function teachGesture(turn,shift){
 angle=.22+turn;target.x=-shift;target.z=shift*.25;camera();schedule()
}
function teachView(){
 const state={angle,tilt,zoom,base,target:target.clone(),pan}
 level=0;up=false;frameGarden();camera()
 return ()=>{angle=state.angle;tilt=state.tilt;zoom=state.zoom;base=state.base;target.copy(state.target);pan=state.pan;schedule()}
}
// 현수막용: 지금 보이는 장면을 한 장의 그림으로
function snapshot(){try{if(!renderer||!host?.isConnected)return '';camera();renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.9)}catch{return ''}}
return {snapshot,updateAtlasGarden,teachGesture,teachView,sampleThumb,gardenPoint,film,deliver,resize,setup,squarePoint,plan,update,thumb,grass,paints,findSpace,arrange,area,isHome,toggleGrid,colors,preview,isPlant,beside,paths,pathCurve,grow}
})()
