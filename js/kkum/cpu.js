// Orthographic triangle renderer for school devices without WebGL2.
function software(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 let W,H,buf,pix,depth
 const mat=new T.Matrix4(),world=new T.Matrix4(),pv=new T.Matrix4(),inst=new T.Matrix4(),col=new T.Color(),rgb=new T.Color(),nmat=new T.Matrix3()
 let xs=new Float32Array(512),ys=xs.slice(),zs=xs.slice(),lights=xs.slice()
 function resize(w,h){W=canvas.width=Math.max(1,Math.round(w));H=canvas.height=Math.max(1,Math.round(h));buf=ctx.createImageData(W,H);pix=new Uint32Array(buf.data.buffer);depth=new Float32Array(W*H)}
 function draw(o,c){const glass=o.material.transparent&&o.material.opacity<1
 let geo=o.geometry,attr=geo.attributes.position,pts=attr.array,norm=geo.attributes.normal.array,idx=geo.index?.array
 mat.multiplyMatrices(pv,world)
 const e=mat.elements,wh=W/2,hh=H/2
 let cx=(e[12]+1)*wh,cy=(1-e[13])*hh
 if(cx+(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))*W<0||cx-(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))*W>W||cy+(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))*H<0||cy-(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))*H>H)return
 if(attr.count>xs.length){xs=new Float32Array(attr.count);ys=xs.slice();zs=xs.slice();lights=xs.slice()}
 nmat.getNormalMatrix(world)
 let m=nmat.elements
 let a0=e[0]*wh,a1=e[4]*wh,a2=e[8]*wh,b0=-e[1]*hh,b1=-e[5]*hh,b2=-e[9]*hh
 for(let j=0,i=0;i<attr.count;i++,j+=3){
 let x=pts[j],y=pts[j+1],z=pts[j+2]
 xs[i]=cx+x*a0+y*a1+z*a2;ys[i]=cy+x*b0+y*b1+z*b2;zs[i]=x*e[2]+y*e[6]+z*e[10]+e[14]
 x=norm[j];y=norm[j+1];z=norm[j+2]
 let nx=x*m[0]+y*m[3]+z*m[6],ny=x*m[1]+y*m[4]+z*m[7],nz=x*m[2]+y*m[5]+z*m[8]
 lights[i]=.855+.19*Math.max(0,(-.48*nx+.78*ny+.39*nz)/Math.sqrt(nx*nx+ny*ny+nz*nz))
 }
 rgb.copy(c).convertLinearToSRGB()
 let red=rgb.r*255,green=rgb.g*255,blue=rgb.b*255
 let N=idx?idx.length:attr.count
 for(let k=0;k<N;k+=3){
 let a=idx?idx[k]:k,b=idx?idx[k+1]:k+1,d=idx?idx[k+2]:k+2
 let x=xs[a],y=ys[a],x1=xs[b],y1=ys[b],x2=xs[d],y2=ys[d],dx=x1-x,dy=y1-y,fx=x2-x,fy=y2-y,det=dx*fy-dy*fx
 if(det>=-.001)continue
 let start=Math.max(0,Math.ceil(Math.min(y,y1,y2))),end=Math.min(H-1,Math.floor(Math.max(y,y1,y2)))
 if(end<start)continue
 let l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),r=Math.min(W-1,Math.floor(Math.max(x,x1,x2)))
 if(r<l)continue
 let du=fy/det,dv=-dy/det,zz=zs[a],zu=zs[b]-zz,zv=zs[d]-zz
 let light=(lights[a]+lights[b]+lights[d])/3
 let color=0xff000000|(Math.min(255,blue*light)<<16)|(Math.min(255,green*light)<<8)|Math.min(255,red*light)
 for(let row=start;row<=end;row++){
 let u=(l-x)*du-(row-y)*fx/det,v=(l-x)*dv+(row-y)*dx/det,offset=row*W+l
 for(let i=l;i<=r;i++,offset++,u+=du,v+=dv){
 if(u<-.00001||v<-.00001||u+v>1.00001)continue
 let val=zz+zu*u+zv*v
 if(val<depth[offset]){if(glass){const old=pix[offset];pix[offset]=(old>>>24)<255?0x5de2e4a5:0xff000000|(((old&0xfcfcfc)>>>2)*3+((color&0xfcfcfc)>>>2))}else{depth[offset]=val;pix[offset]=color}}
 }
 }
 }
 }
 function render(scene,camera){
 scene.updateMatrixWorld();pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 depth.fill(1);pix.fill(scene.background?0xffc9dfd9:0)
 for(let translucent of [false,true])scene.traverseVisible(o=>{if(!o.isMesh||!!o.material.transparent!==translucent)return
 if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,inst);world.multiplyMatrices(o.matrixWorld,inst);o.getColorAt(i,col);draw(o,col)}}
 else{world.copy(o.matrixWorld);draw(o,o.material.color)}})
 let limit=Math.max(.001,(camera.right-camera.left)/W*.021)
 for(let i=0;i<pix.length-W;i++){
 if(depth[i+1]-depth[i]>limit||depth[i+W]-depth[i]>limit){let v=pix[i];pix[i]=0xff000000|(((v&0xfefefe)>>>1)+((v&0xfcfcfc)>>>2)+0x181411)}
 }
 ctx.putImageData(buf,0,0)
 }
 return {domElement:canvas,setPixelRatio(){},setSize:resize,render}
}
