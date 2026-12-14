const pictures=new Map()
function addBadge(parent,id){
 if(!id)return
 let el=document.createElement('canvas');el.width=el.height=96;el.className='badgePic';el.setAttribute('aria-label','정원 로고');parent.prepend(el)
 if(!pictures.has(id))pictures.set(id,api('picture',{target:id}).then(x=>x.pixels))
 pictures.get(id).then(encoded=>{
 const raw=atob(encoded),ctx=el.getContext('2d'),im=ctx.createImageData(96,96)
 for(let i=0;i<9216;i++){for(let j=0;j<3;j++)im.data[i*4+j]=raw.charCodeAt(3*i+j);im.data[i*4+3]=255}
 ctx.putImageData(im,0,0);el.dataset.ready='yes'
 }).catch(()=>{pictures.delete(id);el.replaceWith('이미지를 열지 못했어요')})
}
let cropSource,cropData,checking=false
async function badgeBox(){
 if(demo||!town.enabled)return box('<h2>내 그림 간판</h2><p>학생이 파일을 고르고 잘라서 보내면 선생님이 확인한 뒤 간판에 달 수 있어요.</p><p>새로 만든 수업용 QR에서 사용할 수 있어요. 체험 마을과 이전 반에서는 사진을 보내지 않아요.</p>'+btn('닫기','closeBox()'))
 try{town.badge=(await api('status')).badge}catch(e){return note(e.message)}
 let b=town.badge,s=b?.status
 box('<h2>내 그림 간판</h2><div id="badgeStatus"></div><div id="artArea"></div>'+btn('닫기','closeBox()'))
 if(s==='pending'||s==='approved')addBadge($('#badgeStatus'),b.id)
 if(s==='pending'){
 $('#badgeStatus').insertAdjacentHTML('beforeend','<p>선생님이 확인 중이에요. 다른 꾸미기를 계속해도 돼요.</p>'+btn('다시 확인','badgeBox()'));return}
 if(s==='approved')$('#badgeStatus').insertAdjacentHTML('beforeend','<p>승인된 그림이에요.</p>'+btn(a[9].badge===b.id?'간판에서 떼기':'우리 집 간판에 달기','toggleBadge()','green'))
 if(s==='rejected')$('#badgeStatus').textContent='다른 이미지로 다시 요청해 줘.'
 $('#artArea').innerHTML='<p>직접 그렸거나 사용할 수 있는 이미지를 골라 줘. 인터넷에서 저장한 파일이나 복사한 그림도 돼. 얼굴·이름·연락처는 빼 줘.</p><label class="filePick">이미지 선택<input type="file" accept="image/png,image/jpeg,image/webp" onchange="readArt(this.files[0])"></label><div id="cropArea"></div>'
}
function toggleBadge(){a[9].badge=a[9].badge?'':town.badge.id;undoStack=[];closeBox();draw()}
document.addEventListener('paste',e=>{if($('#artArea')&&e.clipboardData?.files[0]){e.preventDefault();readArt(e.clipboardData.files[0])}})
async function readArt(file){
 if(!file)return
 if(file.size>12582912||!['image/jpeg','image/png','image/webp'].includes(file.type))return note('12MB 이하의 JPG, PNG, WebP를 골라 줘.')
 try{
 let img=await createImageBitmap(file)
 if(!$('#cropArea')){img.close();return}
 cropSource?.close();cropSource=img
 $('#cropArea').innerHTML='<canvas id="crop" width="288" height="288"></canvas>'+['확대','좌우','위아래'].map((label,i)=>'<label>'+label+'<input id="sl'+i+'" type="range" min="'+(i?0:100)+'" max="'+(i?100:420)+'" value="'+(i?50:100)+'" oninput="paintCrop()"></label>').join('')+'<p>잘린 그림만 선생님께 보내요. 다시 보내면 이전 승인은 사라져요. 승인 후 간판에 달고 완성하면 반 링크를 가진 사람이 볼 수 있어요.</p>'+btn('선생님께 확인받기','sendArt(this)','green')
 let x,y,l,t,cv=$('#crop')
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;l=+$('#sl1').value;t=+$('#sl2').value}
 cv.onpointermove=e=>{if(!cv.hasPointerCapture(e.pointerId))return
 let d=cropData;$('#sl1').value=l-(e.clientX-x)*100*d/cv.clientWidth/Math.max(1,img.width-d);$('#sl2').value=t-(e.clientY-y)*100*d/cv.clientHeight/Math.max(1,img.height-d);paintCrop()}
 paintCrop()
 }catch{note('그림을 열 수 없어요. 다른 파일을 골라 줘.')}
}
function paintCrop(){
 let img=cropSource,c=$('#crop').getContext('2d'),d=cropData=Math.min(img.width,img.height)*100/$('#sl0').value
 c.fillStyle='#fffaf1';c.fillRect(0,0,288,288)
 c.drawImage(img,(img.width-d)*$('#sl1').value/100,(img.height-d)*$('#sl2').value/100,d,d,0,0,288,288)
}
async function sendArt(button){
 button.disabled=true
 let c=document.createElement('canvas');c.width=c.height=96
 let ctx=c.getContext('2d');ctx.drawImage($('#crop'),0,0,96,96)
 let rgba=ctx.getImageData(0,0,96,96).data
 let pixels=btoa(String.fromCharCode(...rgba.filter((_,i)=>i%4!==3)))
 try{
 town.badge=(await api('submit',{name:nick,pixels})).badge;a[9].badge='';undoStack=[];closeBox();draw();note('선생님께 보냈어. 승인되면 그림 간판을 다시 열어 줘.')
 }catch(e){button.disabled=false;note(e.message)}
}
async function reviews(button,decision){
 try{
 if(button){let parent=button.closest('article');if(!parent.querySelector('[data-ready=yes]'))return note('그림을 먼저 불러와 주세요.');button.disabled=true}
 let {requests}=await api(button?'decide':'queue',button?{target:button.dataset.id,decision}:{})
 town.waiting=requests.length;updateReview()
 box('<h2>그림 확인 · '+requests.length+'건</h2><p>학생 얼굴, 연락처, 부적절한 표현과 사용 권한을 확인해 주세요. 승인된 그림만 학생이 간판에 달 수 있어요.</p><div id="reviewList"></div><div class="row">'+btn('새로고침','reviews()')+btn('닫기','closeBox()')+'</div>')
 for(let r of requests){let row=document.createElement('article')
 row.innerHTML='<b>'+esc(r.nickname)+'</b>'+btn('승인',"reviews(this,'approved')",'green','data-id="'+r.id+'"')+btn('다시 요청',"reviews(this,'rejected')",'','data-id="'+r.id+'"')
 $('#reviewList').append(row);addBadge(row,r.id)}
 }catch(e){if(button)button.disabled=false;note(e.message)}
}
function updateReview(){if($('#reviewCount'))$('#reviewCount').textContent='그림 '+(town.waiting||0)}
async function pollBadge(){
 if(checking||demo||!town.enabled||teacher||document.hidden||mode!=='studio'||town.badge?.status!=='pending')return
 checking=true
 try{let {badge}=await api('status');if(badge&&badge.status!=='pending'){
 town.badge=badge;note(badge.status==='approved'?'그림 승인 완료! 그림 간판에서 달아 줘.':'그림 간판에서 다른 이미지를 보내 줘.')
 if($('#badgeStatus'))badgeBox();else if(mode==='studio')draw()
 }}catch{}finally{checking=false}
}
