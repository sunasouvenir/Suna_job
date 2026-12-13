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
function thumb(n){
 if(!thumbs[n]){
 let s=new T.Scene(),v=new T.OrthographicCamera(-1,1,1,-1,.1,80),r=software(),p=node(s);prop(p,n,0)
 let bb=new T.Box3().setFromObject(p),mid=bb.getCenter(new V()),size=bb.getSize(new V()),width=Math.max(size.x,size.y,size.z)*.71
 v.position.set(6,5,11).add(mid);v.lookAt(mid);v.left=-width;v.right=width;v.top=width;v.bottom=-width;v.updateProjectionMatrix();v.updateMatrixWorld()
 r.setSize(100,100);r.render(s,v);thumbs[n]=r.domElement.toDataURL()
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

function prop(g,n,h,wall=-1,roofId=-1,accent=-1){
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
 if(n>=75)return grassPatch(g,n)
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
function clear(p){p?.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isLineSegments&&!Object.values(edges).includes(o.geometry))o.geometry.dispose()});p?.clear()}
// Garden coordinates use one shared scale in the editor, visit and village.
const lotW=9.44,lotD=6.46,Xunit=lotW/100,Zunit=lotD/100
const factor=n=>.5/(isHome(n)?33:n<8?21:n===15?51:n===8?28:17)
const boundsCache=new Map()
function extent(n,rot=0){
 let key=n*8+rot
 if(!boundsCache.has(key)){
 let g=new T.Group(),prev=seed;seed=103
 prop(g,n,0);seed=prev
 if(isHome(n))box(g,cream,0,3,.08,4.45,6.3,[70,71].includes(n)?6.12:[72,73].includes(n)?5.12:4.73)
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
let snap=true
const pitch=7*Zunit
const isPlant=n=>[10,14,50,62,63,64,65,75,76,77].includes(n)
function grassPatch(g,n){
 ball(g,'#739959',0,.13,0,1.82,.26,1.54)
 for(let i=0;i<9;i++){
 let x=.63*cos(i*2.4),z=.48*sin(i*2.4),y=.53+.17*sin(i*5)
 let q=node(g,x,0,z,i*2.4)
 if(n===76){
 for(let j=0;j<3;j++)ball(q,j%2?'#6d9f58':'#95bc67',.16*cos(j*2.094),.31+i*.012,.16*sin(j*2.094),.34,.16,.34)
 if(i%3===0)ball(q,cream,0,.55,0,.18)
 }else{
 for(let k of [-1,0,1])mesh(q,'t',k===0?'#91af59':'#639257',k*.11,y*.5,0,.22,y,.18).rotation.z=-k*.48
 if(n===77){cyl(q,leaf,0,y*.81,0,.047,y*1.62);ball(q,i%2?'#f6db89':'#fff0bf',0,y*1.65,0,.18,.49,.17).rotation.z=.32}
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
 if(!ref||!isPlant(ref[0])||!isPlant(r[0]))return null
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
function connectPlants(parent,list){
 let areas=list.map(area),count=0
 for(let i=0;i<list.length;i++){
 let a=list[i]
 if(!isPlant(a[0]))continue
 for(let j=0;j<i;j++){
 let b=list[j];if(!isPlant(b[0]))continue
 let link=seam(areas[i],areas[j])
 if(!link||blocked(link.box,areas,i,j))continue
 let {d,lo,hi,gap,box:B,L,R}=link,t=2-d
 let left=L===areas[i]?a:b,right=left===a?b:a
 let q=node(parent,(B[0]+B[1]-lotW)/2,.04,(B[2]+B[3]-lotD)/2,d?-pi/2:0)
 let w=hi-lo,reach=Math.min(.32,(L[d+1]-L[d])*.43,(R[d+1]-R[d])*.43)
 let length=gap+2*reach,height=Math.min(.22,w*.58,Math.min(a[3],b[3])*.014)
 let rows=Math.max(1,Math.ceil(w/.31))
 // Low ground cover spans the full gap, with a scalloped layer of foliage on top.
 ball(q,'#749653',0,.053,0,length*1.13,.112,w)
 for(let k=0;k<rows;k++){
 let z=((k+.5)/rows-.5)*w,depth=(w/rows)*(rows===1?1:1.28)
 for(let side of [-1,1]){
 let r=side<0?left:right,n=r[0],h=r[4]||0
 let y=height*(n===50?1.51:n===14||n===10?1.13:.75)
 let x=side*length*.218
 ball(q,hue(k%2?'#78a257':'#84af60',h),x,y*.63,z,length*.77,y*1.41,depth)
 ball(q,hue('#a0c56a',h),x*.81,y*1.21,z,length*.45,y*.56,depth*.76).rotation.z=side*.26
 if(bloomColor[n]&&(rows===1||k%2===(side>0?0:1))){
 let size=Math.min(.144,depth*.57,length*.33)
 ball(q,hue(bloomColor[n],h),x,y*1.55,z,size,size*.84,size)
 }
 }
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
 list.forEach((o,i)=>{if(i!==idx){let q=area(o),pad=isPlant(r[0])&&isPlant(o[0])?.005:.052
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
 list.forEach(r=>r[3]=Math.max(7,Math.floor(r[3]*.85)))
 }
 return list
}
const emblemIds=[40,17,18,19,20,44,22,23,24,25,26,27,28,29,30,31]
const accents=['#bd634a','#377565','#87588c','#855132','#3b6494','#a45147','#297e77','#407469','#495780','#7a544c','#3f7288','#c44339','#5b7944','#416a92','#427687','#936634']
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
 if(n===0)for(let j=-3;j<=3;j++)box(g,j%2?co:cream,j*.36,1.98,1.88,.36,.14,.9).rotation.x=.24
 for(let side of [-1,1]){
 let panel=node(g,n===1?.24:0,(n===74?4.12:n===72?2.45:H+.56),side*([70,71].includes(n)?2.76:n===72||n===73?2.24:1.91),side<0?pi:0,n===3||n===72?.79:1)
 if(n>=66&&n!==72)for(let x of [-.68,.68]){let d=[70,71].includes(n)?1.54:.95;box(panel,wood,x,0,-d/2,.115,.15,d)}
 box(panel,ink,0,0,0,3.14,.94,.16,true)
 box(panel,co,0,0,.09,3.04,.84,.05)
 for(let x of [-1.39,1.39])ball(panel,gold,x,0,.14,.095)
 if(t===7){let paw=node(panel,-1.08,0,.15);ball(paw,cream,0,-.09,0,.33,.24,.06);for(let j=-1;j<=1;j++)ball(paw,cream,j*.15,.12-.05*Math.abs(j),0,.12,.16,.06)}
 if(active==='studio'||active==='visit'){
 let el=document.createElement('span');el.className='jobSign';el.textContent=job.title;host.append(el)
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

function landscape(list,small){
 let p=node(scene),count=list.length,C=small?1:Math.max(3,Math.ceil(Math.sqrt(Math.max(count,9)*.84))),R=small?1:Math.max(2,Math.ceil(Math.max(6,count)/C)),W=C*12,D=R*10+6
 base=small?12.65:Math.max(W+5,D*1.25)
 box(p,'#acc186',0,-.32,0,250,.55,250)
 let river=small?7:0
 box(p,'#8abecb',0,-.012,river,210,.08,4.85)
 for(let i=0;i<340;i++)box(p,i%3?'#b1d8dd':'#daedf0',(rnd()-.5)*(W+33),.034,river+(rnd()-.5)*4.7,.17+rnd()*.85,.01,.048)
 for(let side of [-1,1]){
 box(p,'#e8d6b2',0,.012,river+side*2.46,W+30,.14,.21)
 for(let j=0;j<62;j++){let x=(rnd()-.5)*(W+15);if(Math.abs(x)>2)bush(p,x,river+side*2.76,.49)}
 }
 for(let i=0;i<=C;i++){
 let x=i*12-W/2
 box(p,'#efdfbd',x,-.014,0,1.93,.04,D+15)
 if(!small&&i>0&&i<C)bridge(p,x,0)
 }
 for(let j=0;j<R;j++){
 let side=j<R/2?-1:1,z=small?0:(j-Math.ceil(R/2)+.5)*10+side*2.63
 let path=z-side*3.89
 box(p,'#f4e6c8',0,-.017,path,W+14,.054,1.84)
 for(let i=0;i<C;i++){
 let x=(i-(C-1)/2)*12,g=list[j*C+i],turn=small||side===-1?0:pi
 let plot=node(p,x,0,z,turn)
 box(plot,['#bacd8b','#b1c480','#aec58a'][(i+j)%3],-.0,-.012,0,10,.043,6.91)
 if(!small){fence(plot,-4.93,0,6.72,pi/2);fence(plot,0,-3.4,9.74)}
 if(!small&&!g)for(let k=-4;k<=4;k++){bush(plot,k,-3.11,.5+rnd()*.4);if(Math.abs(k)>2)bush(plot,k,3.03,.45)}
 if(small){
 for(let i=-5;i<=5;i++)bush(plot,i,-3.98,.6)
 for(let x of [-4.85,4.85])tree(plot,x,-4.6,2,.85)
 continue}
 if(!g)for(let t of [-1,1])tree(plot,t*4.2,-2.39,(i+j+t+4)%3,.75+rnd()*.41)
 if(g){
 let arr=Array.isArray(g.a[5])?g.a[5]:[[[0,1,2,3][(j*C+i)%4],50,36,32,0],[4+(i+j)%4,22,42,18,0],[16+g.a[5],71,72,15,0]]
 if(active==='town')arr=arrange(arr)
 lawn(plot,g.a[6]||0);let home=arr.find(e=>isHome(e[0]))||[0,50,40,31,0],hx=(home[1]-50)*Xunit,hz=(home[2]-50)*Zunit
 box(plot,'#efdfc1',hx,.023,(hz+3.62)/2,1.29,.018,3.65-hz)
 for(let [n,X,Y,w,h,rot=0,wall,roof,accent] of arr){let o=node(plot,(X-50)*Xunit,.04,(Y-50)*Zunit,rot*pi/4,active==='intro'?w/(isHome(n)?34:n<8?23:20):w*factor(n));prop(o,n,h,wall,roof,accent);if(isHome(n)&&active==='town')career(o,n,profession(g.a))}
 if(active==='town')connectPlants(plot,arr)
 let pos=new V(x+hx*cos(turn),home[3]*.101+.45,z+hz*cos(turn))
 gardens.push({pos,id:g.id,x,z,g})
 }else if((j*C+i)%3===0)mill(plot,0,0,0,.87)
 else if((j*C+i)%3===1)fountain(plot)
 else field(plot,0,0)
 }}
 for(let i=0;i<Math.max(125,C*62);i++){
 let x=(rnd()-.5)*(W+24),z=(rnd()-.5)*(D+21)
 if(Math.abs(x)<W/2+2&&Math.abs(z)<D/2+2||Math.abs(z-river)<3)continue
 tree(p,x,z,rnd()>.42?2:0,.72+rnd()*1.07)
 }
 if(!small){
 for(let x=-W/2;x<=W/2;x+=12){for(let z of [-3.74,3.74]){let lamp=node(p,x+1.06,0,z-.81,0,.81);extra(lamp,57,0)}}
 for(let i=0;i<30;i++)tree(p,-W/2-3-rnd()*4,-6-rnd()*14,2,.83+rnd()*.97)
 }
 if(small){mill(p,-8,-4,.4,.96);field(p,8,-4);bridge(p,0,river)}
 else {mill(p,-W/2-2.6,-4,.55,1.32);mill(p,W/2+1.75,5,-1,1.12);field(p,-W/2-4,5);field(p,W/2+4,-5)}
 bake(p)
}
function field(p,x,z){box(p,'#a38b63',x,.018,z,4.8,.05,4.2);for(let i=-2;i<=2;i++){box(p,'#907954',x+i,.07,z,.65,.1,4);for(let j=-1;j<=1;j++){ball(p,i%2?'#e0964f':'#81a363',x+i,.41,z+j*1.24,.8,.73,.8);cyl(p,leaf,x+i,.8,z+j*1.24,.13,.25)}}}
function schedule(){if(!dirty){dirty=true;requestAnimationFrame(render)}}
function camera(){
 let ratio=host.clientWidth/Math.max(1,host.clientHeight),w=Math.max(base,base*ratio*(active==='town'?.59:active==='studio'||active==='visit'?.674:.525))/zoom
 cam.left=-w/2;cam.right=w/2;cam.top=w/ratio/2;cam.bottom=-cam.top
 cam.position.set(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(95).add(target)
 cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function render(){
 dirty=false;if(!host?.isConnected)return
 camera();renderer.render(scene,cam);projectSigns()
 let width=host.clientWidth,height=host.clientHeight,placed=[]
 for(let {pos,el} of labels){let v=pos.clone().project(cam),x=(1+v.x)*width/2,y=(1-v.y)*height/2
 el.style.left=x+'px';el.style.top=y+'px';let hide=placed.some(([a,b])=>Math.abs(a-x)<121&&Math.abs(b-y)<51)
 el.hidden=hide;if(!hide)placed.push([x,y])}
}
function resize(){if(host?.isConnected){renderer.setSize(host.clientWidth,host.clientHeight);schedule()}}
function pointer(e){
 let r=host.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam)
 return {pt:ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V()),ray}
}
function update(arr,idx,grassId,job){currentJob=job;
 if(!host?.isConnected||active!=='studio')return
 plaques.forEach(x=>x.el.remove());plaques=[];clear(group);objects=[];selection=idx;lawn(group,grassId);if(active==="studio"&&snap)grid(group);currentList=arr;joining=null;joinKey=null;refreshPlants()
 arr.forEach(([n,x,y,w,h,rot=0,wall,roof,accent],i)=>{
 let g=node(group,(x-50)*Xunit,.04,(y-50)*Zunit,rot*pi/4,w*factor(n))
 prop(g,n,h,wall,roof,accent);if(isHome(n))career(g,n,currentJob);g.userData.index=i;objects.push(g)
 if(i===idx){let ring=new T.Mesh(ringGeo,ringMat);ring.rotation.x=-pi/2;ring.position.y=.055;ring.scale.setScalar(isHome(n)?2.42:1.22);g.add(ring)}
 })
 group.updateMatrixWorld(true);schedule()
}
const ringGeo=new T.RingGeometry(.94,1,48),ringMat=new T.MeshBasicMaterial({color:'#fff8a0',side:T.DoubleSide})
function setup(place,kind,list,opts={}){
 let small=['studio','visit'].includes(kind),same=active===kind
 if(!renderer){try{renderer=new T.WebGLRenderer({antialias:true,alpha:false})}catch{renderer=software()};renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));window.addEventListener('resize',resize)}
 plaques=[];currentJob=opts.job;clear(scene);host=place;active=kind;snap=true;ready=true;seed=109;labels=[];gardens=[];objects=[]
 host.prepend(renderer.domElement)
 scene=new T.Scene();scene.background=new T.Color('#cadab3');scene.fog=new T.Fog('#e4e6c3',100,145)
 cam=new T.OrthographicCamera(-1,1,1,-1,.1,250)
 if(!same||!opts.keep){angle=kind==='studio'?.28:.62;tilt=kind==='studio'?.71:.59;target.set(0,small?.86:1,kind==="town"&&list.length>6&&Math.ceil(list.length/Math.max(3,Math.ceil(Math.sqrt(Math.max(list.length,9)*.84))))%2?-5:0);zoom=kind==='intro'?1.38:1;pan=false}
 scene.add(new T.HemisphereLight(0xfff6eb,0xffecd9,1.99));let sun=new T.DirectionalLight(0xfff3dd,1.64);sun.position.set(-6,10,5);scene.add(sun)
  
 landscape(list,small);group=node(scene)
 if(kind==='intro'){base=40;target.set(-17,0,-6.4)}
 if(kind==='town')for(let g of gardens){
 let el=document.createElement('button');el.className='pin'+(g.g.mine?' my':'');let strong=document.createElement('strong');strong.textContent=g.g.a[4];el.append(strong,document.createTextNode(g.g.name));el.title=g.g.name+' · '+g.g.a[4];el.onclick=()=>opts.enter(g.id);host.append(el);labels.push({pos:g.pos,el})}
 if(kind==='visit'){lawn(group,opts.grass||0);connectPlants(group,list);for(let [n,x,y,w,h,rot=0,wall,roof,accent] of list){let g=node(group,(x-50)*Xunit,.04,(y-50)*Zunit,rot*pi/4,w*factor(n));prop(g,n,h,wall,roof,accent);if(isHome(n))career(g,n,currentJob)}}
 if(kind!=='intro'){
 let tools=document.createElement('div');tools.className='camtools'
 for(let [title,action] of [...(small?[[ '위에서',()=>{angle=0;tilt=1.565;zoom=1;target.set(0,0,0)}]]:[]),['↶',()=>angle-=pi/4],['↷',()=>angle+=pi/4],['＋',()=>zoom=Math.min(4,zoom*1.23)],['−',()=>zoom=Math.max(.48,zoom/1.23)],['이동',el=>{pan=!pan;el.textContent=pan?'회전':'이동';el.classList.toggle('green',pan)}],['처음',()=>{zoom=1;angle=small?.28:.62;tilt=small?.76:.59;target.set(0,small?.86:1,kind==="town"&&list.length>6&&Math.ceil(list.length/Math.max(3,Math.ceil(Math.sqrt(Math.max(list.length,9)*.84))))%2?-5:0)}]]){
 let el=document.createElement('button');el.textContent=title;el.onclick=()=>{action(el);schedule()};tools.append(el)}
 host.append(tools)}
 resize();camera()
 let cv=renderer.domElement,ptr=new Map(),hand=null,dist=()=>{let [a,b]=[...ptr.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 cv.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.48,4);schedule()}
 cv.oncontextmenu=e=>e.preventDefault()
 cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,e)
 if(ptr.size>1){hand=null;return}
 let {pt,ray}=pointer(e),idx=-1
 if(kind==='studio'&&!pan){let o=ray.intersectObjects(objects,true)[0]?.object;while(o&&o.parent!==group)o=o.parent;if(o)idx=o.userData.index}
 hand={pt,origin:idx>=0?currentList[idx].slice():null,x:e.clientX,y:e.clientY,idx,moved:false,move:pan||e.button===2||e.shiftKey}
 }
 cv.onpointermove=e=>{
 if(!ptr.has(e.pointerId))return
 if(ptr.size>1){let d=dist();ptr.set(e.pointerId,e);zoom=T.MathUtils.clamp(zoom*dist()/Math.max(1,d),.48,4);schedule();return}
 ptr.set(e.pointerId,e);if(!hand)return
 let dx=e.clientX-hand.x,dy=e.clientY-hand.y
 if(!hand.moved&&Math.hypot(dx,dy)<4)return
 if(hand.idx>=0){let pt=pointer(e).pt;opts.move(hand.idx,hand.origin[1]+(pt.x-hand.pt.x)/Xunit,hand.origin[2]+(pt.z-hand.pt.z)/Zunit,!hand.moved);let o=objects[hand.idx],r=currentList[hand.idx];o.position.x=(r[1]-50)*Xunit;o.position.z=(r[2]-50)*Zunit;refreshPlants()}
 else if(hand.move){let delta=hand.pt.clone().sub(pointer(e).pt);target.add(delta);target.x=T.MathUtils.clamp(target.x,-base,base);target.z=T.MathUtils.clamp(target.z,-base,base)}
 else{angle-=dx*.009;tilt=T.MathUtils.clamp(tilt+dy*.006,.24,1.36)}
 hand.x=e.clientX;hand.y=e.clientY;hand.moved=true;camera();schedule()
 }
 cv.onpointerup=e=>{
 ptr.delete(e.pointerId);if(!hand)return
 let {pt}=pointer(e)
 if(hand.idx>=0)opts.select(hand.idx)
 else if(!hand.moved&&kind==='town'){let g=gardens.find(g=>Math.abs(pt.x-g.x)<5.1&&Math.abs(pt.z-g.z)<3.65);if(g)opts.enter(g.id)}
 else if(!hand.moved&&kind==='studio'&&selection>=0&&!pan){opts.move(selection,pt.x/Xunit+50,pt.z/Zunit+50,true);opts.select(selection)}
 hand=null}
 cv.onpointercancel=e=>{ptr.delete(e.pointerId);hand=null}
}
return {resize,setup,update,thumb,grass,paints,findSpace,arrange,area,isHome,toggleGrid,colors,preview,isPlant,beside}
})()
