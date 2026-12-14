(()=>{const frames=[
 ['나는 ___을 할 때 시간 가는 줄 몰라요.','그때 ___해서 마음이 ___해요.'],
 ['무언가를 고를 때 나는 ___을 먼저 생각해요.','___했던 날, 그게 중요하다는 걸 알았어요.'],
 ['나를 닮은 장소나 물건은 ___이에요.','___을 보면 내가 ___했던 때가 떠올라요.'],
 ['친구들과 있을 때 나는 주로 ___해요.','한번은 ___할 때 내가 먼저 ___했어요.'],
 ['나는 언젠가 ___하는 일을 해 보고 싶어요.','내가 좋아하는 ___과 소중한 ___을 이어 보고 싶어요.']
]
const prizes=['달그네 벚꽃나무','나비의 유리 정자','별폭포 공중성']
const levels=[3,7,12]
const clean=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'')
// 욕설·비하 표현: 친구가 읽는 글이라 하나라도 있으면 물방울 0개 + 제출 차단 (서버도 같은 함수로 다시 확인)
const rudeWords=/씨발|시발(?!점)|씨바|씨빨|ㅅㅂ|ㅆㅂ|병신|븅신|빙신|ㅂㅅ|좆|존나|졸라|ㅈㄴ|개새|개색|이새끼|저새끼|그새끼|ㅅㄲ|미친놈|미친년|미친새|ㅁㅊ|지랄|ㅈㄹ|닥쳐|꺼져|뒤져|죽여버|느금|니애미|니엄마|애미|애비|엠창|찐따|틀딱|급식충|등신|멍청이|돼지같|돼지새|fuck|shit|bitch/i
function unkind(s){
 return rudeWords.test(String(s??'').normalize('NFC').replace(/[\s.,·_~!?*^'"-]/g,''))
}
// ㅋㅋ·ㅎㅎ는 clean()에서 지워져서 검사를 그냥 통과했었음 → 원문에서 따로 확인
const laughing=s=>/[ㅋㅎ]\s*[ㅋㅎ]/.test(String(s??''))
const skeletons=frames.flat().map(clean)
function weak(s){
 const t=clean(s)
 return !t||unkind(s)||laughing(s)||/테스트|(?:[0-9][ .-]*){7}|@|https?:/i.test(String(s??''))||/^(?:(?:잘)?몰라(?:요)?|그냥|아무거나|키키|하하|히히|글쎄|음|아직|모르겠(?:다|어요|습니다)?|없어(?:요)?)+$/.test(t)||/_{2,}|□|…{2,}/.test(s)||skeletons.includes(t)||/^(?:몰라|그냥|모르겠|잘모르겠|딱히없|없어|없음|모름|글쎄|안알려|키키|테스트|아무거나|귀찮|잘몰라|몰루|모르|음|응|네|아니|ㅇㅇ|하하|히히|크크|안녕)(?:요|다|어요|습니다|는데|데|임|서|서요|용|죠|에요|이요)?$/.test(t)||/^(..?)\1{2,}$/.test(t)||/^(.{3,})\1+$/.test(t)||/(.)\1{5}/.test(t)||/^\d+$/.test(t)
}
function assess(data){
 const seen=new Set()
 const rows=frames.map((_,i)=>{
 let x=String(data[i]??''),y=String(data[10]?.[i]??''),v=clean(x),w=clean(y)
 let copiedEntry=v.length>=8&&seen.has(v)
 let repeat=(v&&v===w)||copiedEntry||(w.length>=5&&seen.has(w))
 seen.add(v);seen.add(w)
 const bad=weak(x)||weak(y)||repeat
 const short=v.length<2||w.length<8
 // 세 번째 물방울: 이유에 경험·까닭·느낌이 담겼는지. 예전엔 낱말 목록이 좁아서
 // "조용한 곳에서 책을 읽으면 마음이 편안해지고…"처럼 구체적인 이유도 2방울에 머물렀음.
 const detail=/때|적에|적이|날|면|어서|아서|여서|해서|라서|니까|보니|때문|덕분|위해|려고|싶|했|었|았|였|처음|지난|작년|예전|어제|어릴|매일|자주|항상|가끔|친구|가족|함께|느꼈|느낌|마음|뿌듯|기뻤|기쁘|즐거|즐겁|행복|편안|편해|설레|신나|재미|힘들|슬펐/.test(y)
 const points=bad||w.length<3?0:1+Number(w.length>=8&&v.length+w.length>=14)+Number(w.length>=14&&v.length+w.length>=25&&detail)
 return {bad:!!bad,repeat:!!repeat,rude:unkind(x)||unkind(y),laugh:laughing(x)||laughing(y),short,points,len:w.length,field:weak(x)||copiedEntry?'entry':'because'}
 })
 return {rows,total:rows.reduce((t,r)=>t+r.points,0)}
}

// Stable 1-based effect identifiers. Negative entries are owned but switched off.
const dewCosts=[4,2,3,3,2,2,3]
function validDew(data){
 const ids=data[9]?.fx
 if(ids===undefined)return true
 return Array.isArray(ids)&&ids.length<=dewCosts.length&&ids.every(n=>Number.isInteger(n)&&Math.abs(n)>0&&Math.abs(n)<=dewCosts.length)&&new Set(ids.map(Math.abs)).size===ids.length&&ids.reduce((sum,n)=>sum+dewCosts[Math.abs(n)-1],0)<=assess(data).total
}


// Prop identifiers are shared with the 3D catalog. Only ordinary landscaping is unrestricted.
const garden=new Set([0,1,2,3,4,5,6,7,8,9,10,11,13,14,15,28,91,94,...Array.from({length:36},(_,i)=>48+i)])
const rules=[
 [7,/수의사|수의학|동물병원|동물보건|동물간호/,[90,23,32,36,39,22,33,34,35,37,38,12]],
 [16,/경찰|형사|지구대|순경|과학수사|범죄수사|범죄심리/,[86,87]],
 [11,/소방|구급대|응급구조|구조대/,[27,22]],
 [19,/도예|도자|물레|핸드페인팅|점토|세라믹/,[93,84,85,40,28]],
 [17,/인공지능|머신러닝|딥러닝|데이터과학|프롬프트|(?<![a-z])ai(?![a-z])/i,[88,89,20,47]],
 [18,/바리스타|커피|카페|라떼/,[92]],
 [8,/천문|우주|망원경|별자리|별보기|별관찰|행성|은하/,[24]],
 [10,/항공|비행|조종사|승무원|파일럿|여행|공항/,[26]],
 [14,/로봇|기계공학|자동화|메카트로닉스/,[30,20,47]],
 [0,/그림|그리기|그릴때|그리는|그려요|그리면|드로잉|수채화|미술|디자인|디자이너|(?<![영동만통대])화가(?!나|났|많)|웹툰|만화|일러스트|공예|패션|스케치|물감|채색|낙서|애니메이션/,[84,85,40,16,41]],
 [9,/사진|카메라/,[25]],
 [9,/유튜|크리에이터|영화|영상|촬영|방송|배우|아나운서|스트리머|영상편집|피디|^pd$/i,[25,42,47]],
 [1,/축구|풋살/,[17,31]],
 [1,/농구/,[46,31]],
 [1,/운동|스포츠|체육|공놀이/,[17,46,31]],
 [1,/야구|배구|테니스|배드민턴|달리기|수영|태권도|육상|탁구|양궁/,[31]],
 [2,/음악|작곡|악기|가수|아이돌|밴드|노래|래퍼|피아노|드럼|기타연주|기타치|^기타$|힙합|보컬|뮤지컬/,[18,42,43]],
 [2,/댄스|댄서|춤추|춤을|무용/,[42]],
 [4,/개발자|코딩|컴퓨터|노트북|소프트웨어|프로그래|앱개발|웹개발|보안|데이터분석|알고리즘/,[20,47]],
 [4,/게이머|게임|이스포츠/,[20,42,47]],
 [5,/요리|셰프|쉐프|음식|조리사|주방/,[21,44,45]],
 [5,/베이킹|제빵|빵집|빵굽|빵만들|빵을|베이커|제과|케이크|디저트|파티시에/,[44,45,21]],
 [6,/(?<!수)의사|(?<!동물)간호|약사|의료|한의학|치과|물리치료|작업치료|보건실|(?<!동물)병원/,[22,36]],
 [7,/반려동물|동물|펫시터|사육사|동물원/,[23,32,37,38,12,33,34,35,39,90]],
 [7,/강아지|멍멍|반려견|애견|댕댕|개훈련/,[23,35,33,34,39,90]],
 [7,/고양이|반려묘|냥이|야옹/,[32,37,33,34,39,90]],
 [7,/토끼/,[12,38]],
 [12,/꽃|식물|정원|조경|원예|텃밭|농부|플로리스트|환경|산림|자연|농업/,[94,28,14,62,64,65,59]],
 [13,/실험|현미경|생물학|화학|생명과학|연구원|(?<!데이터)(?<!수사)과학(?!수사)/,[29,19]],
 [3,/독서|도서관|책읽|책을|서점|사서|책방|글쓰|글을|소설|시인|문학|(?<!웹툰)(?<!만화)(?<!그림)(?<!사진)작가|(?<!연)기자|번역|통역|변호사|판사|검사로|^검사$|^책$/,[19,41]],
 [3,/교사|선생님|교수|교육|가르치|상담|공부|수학/,[19,41]],
 [15,/사업가|창업|경영|기업가|사장님|회계|금융|ceo/i,[47,19]],
 [-1,/건축|인테리어|설계|건물/,[41,47]],
 [-1,/헤드폰|이어폰/,[42]]
]
const legacy=[
 ['그림 그리기','운동하기','음악','책 읽기','게임','요리하기','동물 돌보기','실험하기'],
 [],['우리 집','도서관','숲속','물가','운동장','카메라','망원경','컴퓨터'],[]
]
function gardenInterests(data){
 const ids=new Set(),props=new Set(),hits=[]
 for(const index of [4,0,2,1,3]){
  const value=typeof data[index]==='number'?legacy[index]?.[data[index]]:data[index]
  for(const [why,text] of [[false,value],[true,data[10]?.[index]]]){
   if(!text)continue
   const clean=String(text).normalize('NFC').replace(/\s+/g,'')
   for(const [kind,pattern,items] of rules){
    const found=pattern.exec(clean)
    if(!found)continue
    const word=found[0],after=clean.slice(found.index+word.length)
    if(/^(?:은|는|을|를|이|가|도)?(?:싫|별로|말고|아니|되고싶지않|안좋아|좋아하지않|관심없|관심이없)/.test(after))continue
    if(kind>=0)ids.add(kind)
    let selected=items
    if(kind===1&&/축구|농구|풋살|야구|태권도|수영|배구|테니스/.test(clean)&&/운동|스포츠|체육|공놀이/.test(word))selected=[31]
    if(kind===7&&word==='동물'&&/강아지|고양이|토끼/.test(clean)&&!/동물병원|반려동물|동물원/.test(clean))continue
    const fresh=selected.filter(n=>!props.has(n))
    if(!fresh.length)continue
    fresh.forEach(n=>props.add(n))
    hits.push({index,why,word,items:fresh})
   }
  }
 }
 const score=assess(data).total
 const job=String(data[4]||'').trim(),group=[...ids][0]
 const dream=[101,103,104,102,103,105,102,101,102,103,105,105,101,103,103,104,105,103,104,101][group]??101+Array.from(job).reduce((v,c)=>v+c.charCodeAt(0),0)%5
 return {dream,ids:[...ids],props:[...props],hits,allows:n=>garden.has(n)||props.has(n)||(n>=95&&score>=levels[n-95])}
}

const meadowKinds=new Set([14,62,63,64,65,75,76,77])
function counts(list){
 const meadow=list.filter(r=>meadowKinds.has(r[0])).length
 return {meadow,items:list.length-meadow}
}

Object.assign(window,{gardenInterests,counts,assess,unkind,laughing,framesList:frames,levels,prizes,dewCosts})})();
var T=(()=>{var Eh=Object.defineProperty;var Im=Object.getOwnPropertyDescriptor;var Pm=Object.getOwnPropertyNames;var Lm=Object.prototype.hasOwnProperty;var Dm=(s,t)=>{for(var e in t)Eh(s,e,{get:t[e],enumerable:!0})},Um=(s,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Pm(t))!Lm.call(s,i)&&i!==e&&Eh(s,i,{get:()=>t[i],enumerable:!(n=Im(t,i))||n.enumerable});return s};var Nm=s=>Um(Eh({},"__esModule",{value:!0}),s);var eM={};Dm(eM,{ACESFilmicToneMapping:()=>Zu,AddEquation:()=>Kn,AddOperation:()=>Wu,AdditiveAnimationBlendMode:()=>ph,AdditiveBlending:()=>ih,AgXToneMapping:()=>$u,AlphaFormat:()=>uh,AlwaysCompare:()=>ud,AlwaysDepth:()=>fo,AlwaysStencilFunc:()=>Zl,AmbientLight:()=>ja,AnimationAction:()=>ho,AnimationClip:()=>Ei,AnimationLoader:()=>fc,AnimationMixer:()=>Ac,AnimationObjectGroup:()=>Tc,AnimationUtils:()=>dc,ArcCurve:()=>xa,ArrayCamera:()=>ao,ArrowHelper:()=>$c,AttachedBindMode:()=>Yl,Audio:()=>lo,AudioAnalyser:()=>Ec,AudioContext:()=>gr,AudioListener:()=>Sc,AudioLoader:()=>yc,AxesHelper:()=>Kc,BackSide:()=>Oe,BasicDepthPacking:()=>nd,BasicShadowMap:()=>ep,BatchedMesh:()=>ha,Bone:()=>Js,BooleanKeyframeTrack:()=>Un,Box2:()=>Oc,Box3:()=>Ee,Box3Helper:()=>Zc,BoxGeometry:()=>_i,BoxHelper:()=>Yc,BufferAttribute:()=>ne,BufferGeometry:()=>Gt,BufferGeometryLoader:()=>ro,ByteType:()=>oh,Cache:()=>Mn,Camera:()=>Zi,CameraHelper:()=>qc,CanvasTexture:()=>hc,CapsuleGeometry:()=>pa,CatmullRomCurve3:()=>va,CineonToneMapping:()=>Yu,CircleGeometry:()=>ma,ClampToEdgeWrapping:()=>nn,Clock:()=>oo,Color:()=>gt,ColorKeyframeTrack:()=>fr,ColorManagement:()=>$t,CompressedArrayTexture:()=>lc,CompressedCubeTexture:()=>cc,CompressedTexture:()=>Ki,CompressedTextureLoader:()=>pc,ConeGeometry:()=>tr,ConstantAlphaFactor:()=>ku,ConstantColorFactor:()=>zu,Controls:()=>jc,CubeCamera:()=>jr,CubeReflectionMapping:()=>Bn,CubeRefractionMapping:()=>ni,CubeTexture:()=>xi,CubeTextureLoader:()=>mc,CubeUVReflectionMapping:()=>is,CubicBezierCurve:()=>er,CubicBezierCurve3:()=>ya,CubicInterpolant:()=>Xa,CullFaceBack:()=>eh,CullFaceFront:()=>bu,CullFaceFrontBack:()=>tp,CullFaceNone:()=>Su,Curve:()=>Ke,CurvePath:()=>Sa,CustomBlending:()=>Tu,CustomToneMapping:()=>Ju,CylinderGeometry:()=>js,Cylindrical:()=>Nc,Data3DTexture:()=>qi,DataArrayTexture:()=>Xi,DataTexture:()=>rn,DataTextureLoader:()=>gc,DataUtils:()=>Kl,DecrementStencilOp:()=>mp,DecrementWrapStencilOp:()=>_p,DefaultLoadingManager:()=>vd,DepthFormat:()=>Hi,DepthStencilFormat:()=>ls,DepthTexture:()=>Ks,DetachedBindMode:()=>Qu,DirectionalLight:()=>Qa,DirectionalLightHelper:()=>Xc,DiscreteInterpolant:()=>qa,DodecahedronGeometry:()=>ga,DoubleSide:()=>An,DstAlphaFactor:()=>Uu,DstColorFactor:()=>Fu,DynamicCopyUsage:()=>Lp,DynamicDrawUsage:()=>Ap,DynamicReadUsage:()=>Rp,EdgesGeometry:()=>_a,EllipseCurve:()=>Qi,EqualCompare:()=>od,EqualDepth:()=>mo,EqualStencilFunc:()=>Mp,EquirectangularReflectionMapping:()=>xr,EquirectangularRefractionMapping:()=>vr,Euler:()=>Je,EventDispatcher:()=>an,ExternalTexture:()=>Qs,ExtrudeGeometry:()=>Aa,FileLoader:()=>fn,Float16BufferAttribute:()=>ic,Float32BufferAttribute:()=>vt,FloatType:()=>Ge,Fog:()=>na,FogExp2:()=>ea,FramebufferTexture:()=>oc,FrontSide:()=>Dn,Frustum:()=>ti,FrustumArray:()=>ca,GLBufferAttribute:()=>Pc,GLSL1:()=>Up,GLSL3:()=>gh,GreaterCompare:()=>ld,GreaterDepth:()=>_o,GreaterEqualCompare:()=>hd,GreaterEqualDepth:()=>go,GreaterEqualStencilFunc:()=>Tp,GreaterStencilFunc:()=>bp,GridHelper:()=>Gc,Group:()=>Jn,HalfFloatType:()=>as,HemisphereLight:()=>Za,HemisphereLightHelper:()=>Hc,IcosahedronGeometry:()=>wa,ImageBitmapLoader:()=>vc,ImageLoader:()=>Ti,ImageUtils:()=>Qr,IncrementStencilOp:()=>pp,IncrementWrapStencilOp:()=>gp,InstancedBufferAttribute:()=>jn,InstancedBufferGeometry:()=>so,InstancedInterleavedBuffer:()=>Ic,InstancedMesh:()=>la,Int16BufferAttribute:()=>ec,Int32BufferAttribute:()=>nc,Int8BufferAttribute:()=>Ql,IntType:()=>yo,InterleavedBuffer:()=>$i,InterleavedBufferAttribute:()=>vi,Interpolant:()=>yi,InterpolateDiscrete:()=>zs,InterpolateLinear:()=>Kr,InterpolateSmooth:()=>Xr,InterpolationSamplingMode:()=>Op,InterpolationSamplingType:()=>Fp,InvertStencilOp:()=>xp,KeepStencilOp:()=>ui,KeyframeTrack:()=>We,LOD:()=>ra,LatheGeometry:()=>Ca,Layers:()=>Yi,LessCompare:()=>ad,LessDepth:()=>po,LessEqualCompare:()=>mh,LessEqualDepth:()=>mi,LessEqualStencilFunc:()=>Sp,LessStencilFunc:()=>yp,Light:()=>En,LightProbe:()=>no,Line:()=>bn,Line3:()=>Bc,LineBasicMaterial:()=>Ie,LineCurve:()=>nr,LineCurve3:()=>Ma,LineDashedMaterial:()=>Wa,LineLoop:()=>ua,LineSegments:()=>ln,LinearFilter:()=>Se,LinearInterpolant:()=>dr,LinearMipMapLinearFilter:()=>rp,LinearMipMapNearestFilter:()=>sp,LinearMipmapLinearFilter:()=>wn,LinearMipmapNearestFilter:()=>yr,LinearSRGBColorSpace:()=>gi,LinearToneMapping:()=>Xu,LinearTransfer:()=>ks,Loader:()=>Le,LoaderUtils:()=>mr,LoadingManager:()=>pr,LoopOnce:()=>ju,LoopPingPong:()=>ed,LoopRepeat:()=>td,MOUSE:()=>Qf,Material:()=>Te,MaterialLoader:()=>io,MathUtils:()=>Bp,Matrix2:()=>Fc,Matrix3:()=>Vt,Matrix4:()=>Ot,MaxEquation:()=>Ru,Mesh:()=>me,MeshBasicMaterial:()=>Sn,MeshDepthMaterial:()=>hr,MeshDistanceMaterial:()=>ur,MeshLambertMaterial:()=>Ha,MeshMatcapMaterial:()=>Ga,MeshNormalMaterial:()=>ka,MeshPhongMaterial:()=>za,MeshPhysicalMaterial:()=>Ba,MeshStandardMaterial:()=>cr,MeshToonMaterial:()=>Va,MinEquation:()=>Cu,MirroredRepeatWrapping:()=>Bs,MixOperation:()=>Gu,MultiplyBlending:()=>rh,MultiplyOperation:()=>_r,NearestFilter:()=>Re,NearestMipMapLinearFilter:()=>ip,NearestMipMapNearestFilter:()=>np,NearestMipmapLinearFilter:()=>ss,NearestMipmapNearestFilter:()=>ah,NeutralToneMapping:()=>Ku,NeverCompare:()=>rd,NeverDepth:()=>uo,NeverStencilFunc:()=>vp,NoBlending:()=>Fn,NoColorSpace:()=>Vn,NoToneMapping:()=>On,NormalAnimationBlendMode:()=>tl,NormalBlending:()=>pi,NotEqualCompare:()=>cd,NotEqualDepth:()=>xo,NotEqualStencilFunc:()=>Ep,NumberKeyframeTrack:()=>Mi,Object3D:()=>ee,ObjectLoader:()=>xc,ObjectSpaceNormalMap:()=>sd,OctahedronGeometry:()=>or,OneFactor:()=>Pu,OneMinusConstantAlphaFactor:()=>Hu,OneMinusConstantColorFactor:()=>Vu,OneMinusDstAlphaFactor:()=>Nu,OneMinusDstColorFactor:()=>Ou,OneMinusSrcAlphaFactor:()=>$r,OneMinusSrcColorFactor:()=>Du,OrthographicCamera:()=>ns,PCFShadowMap:()=>nh,PCFSoftShadowMap:()=>Eu,PMREMGenerator:()=>nl,Path:()=>ji,PerspectiveCamera:()=>Me,Plane:()=>xn,PlaneGeometry:()=>es,PlaneHelper:()=>Jc,PointLight:()=>Ka,PointLightHelper:()=>kc,Points:()=>da,PointsMaterial:()=>$s,PolarGridHelper:()=>Wc,PolyhedronGeometry:()=>ei,PositionalAudio:()=>bc,PropertyBinding:()=>se,PropertyMixer:()=>co,QuadraticBezierCurve:()=>ir,QuadraticBezierCurve3:()=>sr,Quaternion:()=>Pe,QuaternionKeyframeTrack:()=>Si,QuaternionLinearInterpolant:()=>Ya,RED_GREEN_RGTC2_Format:()=>Qo,RED_RGTC1_Format:()=>$o,REVISION:()=>Mu,RGBADepthPacking:()=>id,RGBAFormat:()=>Fe,RGBAIntegerFormat:()=>To,RGBA_ASTC_10x10_Format:()=>Wo,RGBA_ASTC_10x5_Format:()=>ko,RGBA_ASTC_10x6_Format:()=>Ho,RGBA_ASTC_10x8_Format:()=>Go,RGBA_ASTC_12x10_Format:()=>Xo,RGBA_ASTC_12x12_Format:()=>qo,RGBA_ASTC_4x4_Format:()=>Do,RGBA_ASTC_5x4_Format:()=>Uo,RGBA_ASTC_5x5_Format:()=>No,RGBA_ASTC_6x5_Format:()=>Fo,RGBA_ASTC_6x6_Format:()=>Oo,RGBA_ASTC_8x5_Format:()=>Bo,RGBA_ASTC_8x6_Format:()=>zo,RGBA_ASTC_8x8_Format:()=>Vo,RGBA_BPTC_Format:()=>Yo,RGBA_ETC2_EAC_Format:()=>Lo,RGBA_PVRTC_2BPPV1_Format:()=>Ro,RGBA_PVRTC_4BPPV1_Format:()=>Co,RGBA_S3TC_DXT1_Format:()=>br,RGBA_S3TC_DXT3_Format:()=>Er,RGBA_S3TC_DXT5_Format:()=>Tr,RGBDepthPacking:()=>hp,RGBFormat:()=>dh,RGBIntegerFormat:()=>ap,RGB_BPTC_SIGNED_Format:()=>Zo,RGB_BPTC_UNSIGNED_Format:()=>Jo,RGB_ETC1_Format:()=>Io,RGB_ETC2_Format:()=>Po,RGB_PVRTC_2BPPV1_Format:()=>wo,RGB_PVRTC_4BPPV1_Format:()=>Ao,RGB_S3TC_DXT1_Format:()=>Sr,RGDepthPacking:()=>up,RGFormat:()=>fh,RGIntegerFormat:()=>Eo,RawShaderMaterial:()=>Oa,Ray:()=>Qn,Raycaster:()=>Lc,RectAreaLight:()=>to,RedFormat:()=>bo,RedIntegerFormat:()=>Mr,ReinhardToneMapping:()=>qu,RenderTarget:()=>Xs,RenderTarget3D:()=>wc,RepeatWrapping:()=>Os,ReplaceStencilOp:()=>fp,ReverseSubtractEquation:()=>wu,RingGeometry:()=>Ra,SIGNED_RED_GREEN_RGTC2_Format:()=>jo,SIGNED_RED_RGTC1_Format:()=>Ko,SRGBColorSpace:()=>ke,SRGBTransfer:()=>re,Scene:()=>ia,ShaderChunk:()=>Yt,ShaderLib:()=>Cn,ShaderMaterial:()=>$e,ShadowMaterial:()=>Fa,Shape:()=>Ln,ShapeGeometry:()=>Ia,ShapePath:()=>Qc,ShapeUtils:()=>dn,ShortType:()=>lh,Skeleton:()=>oa,SkeletonHelper:()=>Vc,SkinnedMesh:()=>aa,Source:()=>yn,Sphere:()=>be,SphereGeometry:()=>lr,Spherical:()=>Uc,SphericalHarmonics3:()=>eo,SplineCurve:()=>rr,SpotLight:()=>$a,SpotLightHelper:()=>zc,Sprite:()=>sa,SpriteMaterial:()=>Zs,SrcAlphaFactor:()=>Jr,SrcAlphaSaturateFactor:()=>Bu,SrcColorFactor:()=>Lu,StaticCopyUsage:()=>Pp,StaticDrawUsage:()=>Hs,StaticReadUsage:()=>Cp,StereoCamera:()=>Mc,StreamCopyUsage:()=>Dp,StreamDrawUsage:()=>wp,StreamReadUsage:()=>Ip,StringKeyframeTrack:()=>Nn,SubtractEquation:()=>Au,SubtractiveBlending:()=>sh,TOUCH:()=>jf,TangentSpaceNormalMap:()=>ii,TetrahedronGeometry:()=>Pa,Texture:()=>ve,TextureLoader:()=>_c,TextureUtils:()=>th,Timer:()=>Dc,TimestampQuery:()=>Np,TorusGeometry:()=>La,TorusKnotGeometry:()=>Da,Triangle:()=>vn,TriangleFanDrawMode:()=>cp,TriangleStripDrawMode:()=>lp,TrianglesDrawMode:()=>op,TubeGeometry:()=>Ua,UVMapping:()=>vo,Uint16BufferAttribute:()=>qs,Uint32BufferAttribute:()=>Ys,Uint8BufferAttribute:()=>jl,Uint8ClampedBufferAttribute:()=>tc,Uniform:()=>Cc,UniformsGroup:()=>Rc,UniformsLib:()=>ft,UniformsUtils:()=>gd,UnsignedByteType:()=>pn,UnsignedInt101111Type:()=>hh,UnsignedInt248Type:()=>os,UnsignedInt5999Type:()=>ch,UnsignedIntType:()=>zn,UnsignedShort4444Type:()=>Mo,UnsignedShort5551Type:()=>So,UnsignedShortType:()=>rs,VSMShadowMap:()=>Tn,Vector2:()=>Q,Vector3:()=>C,Vector4:()=>Qt,VectorKeyframeTrack:()=>bi,VideoFrameTexture:()=>ac,VideoTexture:()=>fa,WebGL3DRenderTarget:()=>$l,WebGLArrayRenderTarget:()=>Jl,WebGLCoordinateSystem:()=>Ze,WebGLCubeRenderTarget:()=>ta,WebGLRenderTarget:()=>on,WebGLRenderer:()=>Fd,WebGLUtils:()=>bm,WebGPUCoordinateSystem:()=>Gi,WebXRController:()=>Ji,WireframeGeometry:()=>Na,WrapAroundEnding:()=>Vs,ZeroCurvatureEnding:()=>di,ZeroFactor:()=>Iu,ZeroSlopeEnding:()=>fi,ZeroStencilOp:()=>dp,createCanvasElement:()=>pd});var Mu="180",Qf={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},jf={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Su=0,eh=1,bu=2,tp=3,ep=0,nh=1,Eu=2,Tn=3,Dn=0,Oe=1,An=2,Fn=0,pi=1,ih=2,sh=3,rh=4,Tu=5,Kn=100,Au=101,wu=102,Cu=103,Ru=104,Iu=200,Pu=201,Lu=202,Du=203,Jr=204,$r=205,Uu=206,Nu=207,Fu=208,Ou=209,Bu=210,zu=211,Vu=212,ku=213,Hu=214,uo=0,fo=1,po=2,mi=3,mo=4,go=5,_o=6,xo=7,_r=0,Gu=1,Wu=2,On=0,Xu=1,qu=2,Yu=3,Zu=4,Ju=5,$u=6,Ku=7,Yl="attached",Qu="detached",vo=300,Bn=301,ni=302,xr=303,vr=304,is=306,Os=1e3,nn=1001,Bs=1002,Re=1003,ah=1004,np=1004,ss=1005,ip=1005,Se=1006,yr=1007,sp=1007,wn=1008,rp=1008,pn=1009,oh=1010,lh=1011,rs=1012,yo=1013,zn=1014,Ge=1015,as=1016,Mo=1017,So=1018,os=1020,ch=35902,hh=35899,uh=1021,dh=1022,Fe=1023,Hi=1026,ls=1027,bo=1028,Mr=1029,fh=1030,Eo=1031,ap=1032,To=1033,Sr=33776,br=33777,Er=33778,Tr=33779,Ao=35840,wo=35841,Co=35842,Ro=35843,Io=36196,Po=37492,Lo=37496,Do=37808,Uo=37809,No=37810,Fo=37811,Oo=37812,Bo=37813,zo=37814,Vo=37815,ko=37816,Ho=37817,Go=37818,Wo=37819,Xo=37820,qo=37821,Yo=36492,Zo=36494,Jo=36495,$o=36283,Ko=36284,Qo=36285,jo=36286,ju=2200,td=2201,ed=2202,zs=2300,Kr=2301,Xr=2302,di=2400,fi=2401,Vs=2402,tl=2500,ph=2501,op=0,lp=1,cp=2,nd=3200,id=3201,hp=3202,up=3203,ii=0,sd=1,Vn="",ke="srgb",gi="srgb-linear",ks="linear",re="srgb",dp=0,ui=7680,fp=7681,pp=7682,mp=7683,gp=34055,_p=34056,xp=5386,vp=512,yp=513,Mp=514,Sp=515,bp=516,Ep=517,Tp=518,Zl=519,rd=512,ad=513,od=514,mh=515,ld=516,cd=517,hd=518,ud=519,Hs=35044,Ap=35048,wp=35040,Cp=35045,Rp=35049,Ip=35041,Pp=35046,Lp=35050,Dp=35042,Up="100",gh="300 es",Ze=2e3,Gi=2001,Np={COMPUTE:"compute",RENDER:"render"},Fp={PERSPECTIVE:"perspective",LINEAR:"linear",FLAT:"flat"},Op={NORMAL:"normal",CENTROID:"centroid",SAMPLE:"sample",FIRST:"first",EITHER:"either"},an=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},De=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wd=1234567,ki=Math.PI/180,Wi=180/Math.PI;function sn(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(De[s&255]+De[s>>8&255]+De[s>>16&255]+De[s>>24&255]+"-"+De[t&255]+De[t>>8&255]+"-"+De[t>>16&15|64]+De[t>>24&255]+"-"+De[e&63|128]+De[e>>8&255]+"-"+De[e>>16&255]+De[e>>24&255]+De[n&255]+De[n>>8&255]+De[n>>16&255]+De[n>>24&255]).toLowerCase()}function Nt(s,t,e){return Math.max(t,Math.min(e,s))}function dd(s,t){return(s%t+t)%t}function Fm(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Om(s,t,e){return s!==t?(e-s)/(t-s):0}function qr(s,t,e){return(1-e)*s+e*t}function Bm(s,t,e,n){return qr(s,t,1-Math.exp(-e*n))}function zm(s,t=1){return t-Math.abs(dd(s,t*2)-t)}function Vm(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function km(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Hm(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Gm(s,t){return s+Math.random()*(t-s)}function Wm(s){return s*(.5-Math.random())}function Xm(s){s!==void 0&&(Wd=s);let t=Wd+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function qm(s){return s*ki}function Ym(s){return s*Wi}function Zm(s){return(s&s-1)===0&&s!==0}function Jm(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function $m(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Km(s,t,e,n,i){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*m,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*m,o*c);break;case"ZYZ":s.set(l*m,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function He(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Xt(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var Bp={DEG2RAD:ki,RAD2DEG:Wi,generateUUID:sn,clamp:Nt,euclideanModulo:dd,mapLinear:Fm,inverseLerp:Om,lerp:qr,damp:Bm,pingpong:zm,smoothstep:Vm,smootherstep:km,randInt:Hm,randFloat:Gm,randFloatSpread:Wm,seededRandom:Xm,degToRad:qm,radToDeg:Ym,isPowerOfTwo:Zm,ceilPowerOfTwo:Jm,floorPowerOfTwo:$m,setQuaternionFromProperEuler:Km,normalize:Xt,denormalize:He},Q=class s{constructor(t=0,e=0){s.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Nt(this.x,t.x,e.x),this.y=Nt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Nt(this.x,t,e),this.y=Nt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Nt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Nt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Pe=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],m=r[a+2],_=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=m,t[e+3]=_;return}if(u!==_||l!==d||c!==f||h!==m){let g=1-o,p=l*d+c*f+h*m+u*_,y=p>=0?1:-1,v=1-p*p;if(v>Number.EPSILON){let A=Math.sqrt(v),T=Math.atan2(A,p*y);g=Math.sin(g*T)/A,o=Math.sin(o*T)/A}let x=o*y;if(l=l*g+d*x,c=c*g+f*x,h=h*g+m*x,u=u*g+_*x,g===1-o){let A=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=A,c*=A,h*=A,u*=A}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*f-c*d,t[e+1]=l*m+h*d+c*u-o*f,t[e+2]=c*m+h*f+o*d-l*u,t[e+3]=h*m-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Nt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class s{constructor(t=0,e=0,n=0){s.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Xd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Xd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Nt(this.x,t.x,e.x),this.y=Nt(this.y,t.y,e.y),this.z=Nt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Nt(this.x,t,e),this.y=Nt(this.y,t,e),this.z=Nt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Nt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Th.copy(this).projectOnVector(t),this.sub(Th)}reflect(t){return this.sub(Th.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Nt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Th=new C,Xd=new Pe,Vt=class s{constructor(t,e,n,i,r,a,o,l,c){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],_=i[0],g=i[3],p=i[6],y=i[1],v=i[4],x=i[7],A=i[2],T=i[5],R=i[8];return r[0]=a*_+o*y+l*A,r[3]=a*g+o*v+l*T,r[6]=a*p+o*x+l*R,r[1]=c*_+h*y+u*A,r[4]=c*g+h*v+u*T,r[7]=c*p+h*x+u*R,r[2]=d*_+f*y+m*A,r[5]=d*g+f*v+m*T,r[8]=d*p+f*x+m*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,m=e*u+n*d+i*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return t[0]=u*_,t[1]=(i*c-h*n)*_,t[2]=(o*n-i*a)*_,t[3]=d*_,t[4]=(h*e-i*l)*_,t[5]=(i*r-o*e)*_,t[6]=f*_,t[7]=(n*l-c*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Ah.makeScale(t,e)),this}rotate(t){return this.premultiply(Ah.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ah.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ah=new Vt;function fd(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var Qm={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};function Ns(s,t){return new Qm[s](t)}function Gs(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function pd(){let s=Gs("canvas");return s.style.display="block",s}var qd={};function Ws(s){s in qd||(qd[s]=!0,console.warn(s))}function zp(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Yd=new Vt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Zd=new Vt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function jm(){let s={enabled:!0,workingColorSpace:gi,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===re&&(i.r=$n(i.r),i.g=$n(i.g),i.b=$n(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===re&&(i.r=Fs(i.r),i.g=Fs(i.g),i.b=Fs(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Vn?ks:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return Ws("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return Ws("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[gi]:{primaries:t,whitePoint:n,transfer:ks,toXYZ:Yd,fromXYZ:Zd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ke},outputColorSpaceConfig:{drawingBufferColorSpace:ke}},[ke]:{primaries:t,whitePoint:n,transfer:re,toXYZ:Yd,fromXYZ:Zd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ke}}}),s}var $t=jm();function $n(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Fs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ms,Qr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ms===void 0&&(ms=Gs("canvas")),ms.width=t.width,ms.height=t.height;let i=ms.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=ms}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Gs("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=$n(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor($n(e[n]/255)*255):e[n]=$n(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},tg=0,yn=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:tg++}),this.uuid=sn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(wh(i[a].image)):r.push(wh(i[a]))}else r=wh(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function wh(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Qr.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var eg=0,Ch=new C,ve=class s extends an{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=nn,i=nn,r=Se,a=wn,o=Fe,l=pn,c=s.DEFAULT_ANISOTROPY,h=Vn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=sn(),this.name="",this.source=new yn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Q(0,0),this.repeat=new Q(1,1),this.center=new Q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Vt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ch).x}get height(){return this.source.getSize(Ch).y}get depth(){return this.source.getSize(Ch).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==vo)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Os:t.x=t.x-Math.floor(t.x);break;case nn:t.x=t.x<0?0:1;break;case Bs:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Os:t.y=t.y-Math.floor(t.y);break;case nn:t.y=t.y<0?0:1;break;case Bs:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ve.DEFAULT_IMAGE=null;ve.DEFAULT_MAPPING=vo;ve.DEFAULT_ANISOTROPY=1;var Qt=class s{constructor(t=0,e=0,n=0,i=1){s.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],_=l[2],g=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(c+1)/2,x=(f+1)/2,A=(p+1)/2,T=(h+d)/4,R=(u+_)/4,I=(m+g)/4;return v>x&&v>A?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=T/n,r=R/n):x>A?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=T/i,r=I/i):A<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(A),n=R/r,i=I/r),this.set(n,i,r,e),this}let y=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(u-_)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Nt(this.x,t.x,e.x),this.y=Nt(this.y,t.y,e.y),this.z=Nt(this.z,t.z,e.z),this.w=Nt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Nt(this.x,t,e),this.y=Nt(this.y,t,e),this.z=Nt(this.z,t,e),this.w=Nt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Nt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Xs=class extends an{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Se,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Qt(0,0,t,e),this.scissorTest=!1,this.viewport=new Qt(0,0,t,e);let i={width:t,height:e,depth:n.depth},r=new ve(i);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:Se,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isArrayTexture=this.textures[i].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new yn(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},on=class extends Xs{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Xi=class extends ve{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Re,this.minFilter=Re,this.wrapR=nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Jl=class extends on{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new Xi(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},qi=class extends ve{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Re,this.minFilter=Re,this.wrapR=nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},$l=class extends on{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new qi(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},Ee=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,mn):mn.fromBufferAttribute(r,a),mn.applyMatrix4(t.matrixWorld),this.expandByPoint(mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),rl.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),rl.copy(n.boundingBox)),rl.applyMatrix4(t.matrixWorld),this.union(rl)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,mn),mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Pr),al.subVectors(this.max,Pr),gs.subVectors(t.a,Pr),_s.subVectors(t.b,Pr),xs.subVectors(t.c,Pr),si.subVectors(_s,gs),ri.subVectors(xs,_s),Ci.subVectors(gs,xs);let e=[0,-si.z,si.y,0,-ri.z,ri.y,0,-Ci.z,Ci.y,si.z,0,-si.x,ri.z,0,-ri.x,Ci.z,0,-Ci.x,-si.y,si.x,0,-ri.y,ri.x,0,-Ci.y,Ci.x,0];return!Rh(e,gs,_s,xs,al)||(e=[1,0,0,0,1,0,0,0,1],!Rh(e,gs,_s,xs,al))?!1:(ol.crossVectors(si,ri),e=[ol.x,ol.y,ol.z],Rh(e,gs,_s,xs,al))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Hn=[new C,new C,new C,new C,new C,new C,new C,new C],mn=new C,rl=new Ee,gs=new C,_s=new C,xs=new C,si=new C,ri=new C,Ci=new C,Pr=new C,al=new C,ol=new C,Ri=new C;function Rh(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Ri.fromArray(s,r);let o=i.x*Math.abs(Ri.x)+i.y*Math.abs(Ri.y)+i.z*Math.abs(Ri.z),l=t.dot(Ri),c=e.dot(Ri),h=n.dot(Ri);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ng=new Ee,Lr=new C,Ih=new C,be=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):ng.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Lr.subVectors(t,this.center);let e=Lr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Lr,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ih.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Lr.copy(t.center).add(Ih)),this.expandByPoint(Lr.copy(t.center).sub(Ih))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Gn=new C,Ph=new C,ll=new C,ai=new C,Lh=new C,cl=new C,Dh=new C,Qn=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gn.copy(this.origin).addScaledVector(this.direction,e),Gn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Ph.copy(t).add(e).multiplyScalar(.5),ll.copy(e).sub(t).normalize(),ai.copy(this.origin).sub(Ph);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ll),o=ai.dot(this.direction),l=-ai.dot(ll),c=ai.lengthSq(),h=Math.abs(1-a*a),u,d,f,m;if(h>0)if(u=a*l-o,d=a*o-l,m=r*h,u>=0)if(d>=-m)if(d<=m){let _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ph).addScaledVector(ll,d),f}intersectSphere(t,e){Gn.subVectors(t.center,this.origin);let n=Gn.dot(this.direction),i=Gn.dot(Gn)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Gn)!==null}intersectTriangle(t,e,n,i,r){Lh.subVectors(e,t),cl.subVectors(n,t),Dh.crossVectors(Lh,cl);let a=this.direction.dot(Dh),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ai.subVectors(this.origin,t);let l=o*this.direction.dot(cl.crossVectors(ai,cl));if(l<0)return null;let c=o*this.direction.dot(Lh.cross(ai));if(c<0||l+c>a)return null;let h=-o*ai.dot(Dh);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ot=class s{constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,m,_,g){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,m,_,g)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,m,_,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=_,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/vs.setFromMatrixColumn(t,0).length(),r=1/vs.setFromMatrixColumn(t,1).length(),a=1/vs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+m*c,e[5]=d-_*c,e[9]=-o*l,e[2]=_-d*c,e[6]=m+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,m=c*h,_=c*u;e[0]=d+_*o,e[4]=m*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-m,e[6]=_+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,m=c*h,_=c*u;e[0]=d-_*o,e[4]=-a*u,e[8]=m+f*o,e[1]=f+m*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=m*c-f,e[8]=d*c+_,e[1]=l*u,e[5]=_*c+d,e[9]=f*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-d*u,e[8]=m*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+m,e[10]=d-_*u}else if(t.order==="XZY"){let d=a*l,f=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+_,e[5]=a*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ig,t,sg)}lookAt(t,e,n){let i=this.elements;return tn.subVectors(t,e),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),oi.crossVectors(n,tn),oi.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),oi.crossVectors(n,tn)),oi.normalize(),hl.crossVectors(tn,oi),i[0]=oi.x,i[4]=hl.x,i[8]=tn.x,i[1]=oi.y,i[5]=hl.y,i[9]=tn.y,i[2]=oi.z,i[6]=hl.z,i[10]=tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],_=n[6],g=n[10],p=n[14],y=n[3],v=n[7],x=n[11],A=n[15],T=i[0],R=i[4],I=i[8],b=i[12],S=i[1],L=i[5],F=i[9],z=i[13],G=i[2],q=i[6],W=i[10],nt=i[14],H=i[3],ut=i[7],xt=i[11],St=i[15];return r[0]=a*T+o*S+l*G+c*H,r[4]=a*R+o*L+l*q+c*ut,r[8]=a*I+o*F+l*W+c*xt,r[12]=a*b+o*z+l*nt+c*St,r[1]=h*T+u*S+d*G+f*H,r[5]=h*R+u*L+d*q+f*ut,r[9]=h*I+u*F+d*W+f*xt,r[13]=h*b+u*z+d*nt+f*St,r[2]=m*T+_*S+g*G+p*H,r[6]=m*R+_*L+g*q+p*ut,r[10]=m*I+_*F+g*W+p*xt,r[14]=m*b+_*z+g*nt+p*St,r[3]=y*T+v*S+x*G+A*H,r[7]=y*R+v*L+x*q+A*ut,r[11]=y*I+v*F+x*W+A*xt,r[15]=y*b+v*z+x*nt+A*St,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],_=t[7],g=t[11],p=t[15];return m*(+r*l*u-i*c*u-r*o*d+n*c*d+i*o*f-n*l*f)+_*(+e*l*f-e*c*d+r*a*d-i*a*f+i*c*h-r*l*h)+g*(+e*c*u-e*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+p*(-i*o*h-e*l*u+e*o*d+i*a*u-n*a*d+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],_=t[13],g=t[14],p=t[15],y=u*g*c-_*d*c+_*l*f-o*g*f-u*l*p+o*d*p,v=m*d*c-h*g*c-m*l*f+a*g*f+h*l*p-a*d*p,x=h*_*c-m*u*c+m*o*f-a*_*f-h*o*p+a*u*p,A=m*u*l-h*_*l-m*o*d+a*_*d+h*o*g-a*u*g,T=e*y+n*v+i*x+r*A;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/T;return t[0]=y*R,t[1]=(_*d*r-u*g*r-_*i*f+n*g*f+u*i*p-n*d*p)*R,t[2]=(o*g*r-_*l*r+_*i*c-n*g*c-o*i*p+n*l*p)*R,t[3]=(u*l*r-o*d*r-u*i*c+n*d*c+o*i*f-n*l*f)*R,t[4]=v*R,t[5]=(h*g*r-m*d*r+m*i*f-e*g*f-h*i*p+e*d*p)*R,t[6]=(m*l*r-a*g*r-m*i*c+e*g*c+a*i*p-e*l*p)*R,t[7]=(a*d*r-h*l*r+h*i*c-e*d*c-a*i*f+e*l*f)*R,t[8]=x*R,t[9]=(m*u*r-h*_*r-m*n*f+e*_*f+h*n*p-e*u*p)*R,t[10]=(a*_*r-m*o*r+m*n*c-e*_*c-a*n*p+e*o*p)*R,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*R,t[12]=A*R,t[13]=(h*_*i-m*u*i+m*n*d-e*_*d-h*n*g+e*u*g)*R,t[14]=(m*o*i-a*_*i-m*n*l+e*_*l+a*n*g-e*o*g)*R,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*d+e*o*d)*R,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,m=r*u,_=a*h,g=a*u,p=o*u,y=l*c,v=l*h,x=l*u,A=n.x,T=n.y,R=n.z;return i[0]=(1-(_+p))*A,i[1]=(f+x)*A,i[2]=(m-v)*A,i[3]=0,i[4]=(f-x)*T,i[5]=(1-(d+p))*T,i[6]=(g+y)*T,i[7]=0,i[8]=(m+v)*R,i[9]=(g-y)*R,i[10]=(1-(d+_))*R,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,r=vs.set(i[0],i[1],i[2]).length(),a=vs.set(i[4],i[5],i[6]).length(),o=vs.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],gn.copy(this);let c=1/r,h=1/a,u=1/o;return gn.elements[0]*=c,gn.elements[1]*=c,gn.elements[2]*=c,gn.elements[4]*=h,gn.elements[5]*=h,gn.elements[6]*=h,gn.elements[8]*=u,gn.elements[9]*=u,gn.elements[10]*=u,e.setFromRotationMatrix(gn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=Ze,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),m,_;if(l)m=r/(a-r),_=a*r/(a-r);else if(o===Ze)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===Gi)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Ze,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),m,_;if(l)m=1/(a-r),_=a/(a-r);else if(o===Ze)m=-2/(a-r),_=-(a+r)/(a-r);else if(o===Gi)m=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},vs=new C,gn=new Ot,ig=new C(0,0,0),sg=new C(1,1,1),oi=new C,hl=new C,tn=new C,Jd=new Ot,$d=new Pe,Je=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Nt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Nt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Jd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Jd,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return $d.setFromEuler(this),this.setFromQuaternion($d,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Je.DEFAULT_ORDER="XYZ";var Yi=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},rg=0,Kd=new C,ys=new Pe,Wn=new Ot,ul=new C,Dr=new C,ag=new C,og=new Pe,Qd=new C(1,0,0),jd=new C(0,1,0),tf=new C(0,0,1),ef={type:"added"},lg={type:"removed"},Ms={type:"childadded",child:null},Uh={type:"childremoved",child:null},ee=class s extends an{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rg++}),this.uuid=sn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new C,e=new Je,n=new Pe,i=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ot},normalMatrix:{value:new Vt}}),this.matrix=new Ot,this.matrixWorld=new Ot,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Yi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ys.setFromAxisAngle(t,e),this.quaternion.multiply(ys),this}rotateOnWorldAxis(t,e){return ys.setFromAxisAngle(t,e),this.quaternion.premultiply(ys),this}rotateX(t){return this.rotateOnAxis(Qd,t)}rotateY(t){return this.rotateOnAxis(jd,t)}rotateZ(t){return this.rotateOnAxis(tf,t)}translateOnAxis(t,e){return Kd.copy(t).applyQuaternion(this.quaternion),this.position.add(Kd.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Qd,t)}translateY(t){return this.translateOnAxis(jd,t)}translateZ(t){return this.translateOnAxis(tf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Wn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ul.copy(t):ul.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Dr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wn.lookAt(Dr,ul,this.up):Wn.lookAt(ul,Dr,this.up),this.quaternion.setFromRotationMatrix(Wn),i&&(Wn.extractRotation(i.matrixWorld),ys.setFromRotationMatrix(Wn),this.quaternion.premultiply(ys.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ef),Ms.child=t,this.dispatchEvent(Ms),Ms.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(lg),Uh.child=t,this.dispatchEvent(Uh),Uh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Wn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Wn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Wn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ef),Ms.child=t,this.dispatchEvent(Ms),Ms.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Dr,t,ag),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Dr,og,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};ee.DEFAULT_UP=new C(0,1,0);ee.DEFAULT_MATRIX_AUTO_UPDATE=!0;ee.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _n=new C,Xn=new C,Nh=new C,qn=new C,Ss=new C,bs=new C,nf=new C,Fh=new C,Oh=new C,Bh=new C,zh=new Qt,Vh=new Qt,kh=new Qt,vn=class s{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),_n.subVectors(t,e),i.cross(_n);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){_n.subVectors(i,e),Xn.subVectors(n,e),Nh.subVectors(t,e);let a=_n.dot(_n),o=_n.dot(Xn),l=_n.dot(Nh),c=Xn.dot(Xn),h=Xn.dot(Nh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,m=(a*h-o*l)*d;return r.set(1-f-m,m,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,qn)===null?!1:qn.x>=0&&qn.y>=0&&qn.x+qn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,qn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,qn.x),l.addScaledVector(a,qn.y),l.addScaledVector(o,qn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return zh.setScalar(0),Vh.setScalar(0),kh.setScalar(0),zh.fromBufferAttribute(t,e),Vh.fromBufferAttribute(t,n),kh.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(zh,r.x),a.addScaledVector(Vh,r.y),a.addScaledVector(kh,r.z),a}static isFrontFacing(t,e,n,i){return _n.subVectors(n,e),Xn.subVectors(t,e),_n.cross(Xn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return _n.subVectors(this.c,this.b),Xn.subVectors(this.a,this.b),_n.cross(Xn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;Ss.subVectors(i,n),bs.subVectors(r,n),Fh.subVectors(t,n);let l=Ss.dot(Fh),c=bs.dot(Fh);if(l<=0&&c<=0)return e.copy(n);Oh.subVectors(t,i);let h=Ss.dot(Oh),u=bs.dot(Oh);if(h>=0&&u<=h)return e.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Ss,a);Bh.subVectors(t,r);let f=Ss.dot(Bh),m=bs.dot(Bh);if(m>=0&&f<=m)return e.copy(r);let _=f*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(bs,o);let g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return nf.subVectors(r,i),o=(u-h)/(u-h+(f-m)),e.copy(i).addScaledVector(nf,o);let p=1/(g+_+d);return a=_*p,o=d*p,e.copy(n).addScaledVector(Ss,a).addScaledVector(bs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Vp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},dl={h:0,s:0,l:0};function Hh(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var gt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ke){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,$t.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=$t.workingColorSpace){return this.r=t,this.g=e,this.b=n,$t.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=$t.workingColorSpace){if(t=dd(t,1),e=Nt(e,0,1),n=Nt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Hh(a,r,t+1/3),this.g=Hh(a,r,t),this.b=Hh(a,r,t-1/3)}return $t.colorSpaceToWorking(this,i),this}setStyle(t,e=ke){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ke){let n=Vp[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=$n(t.r),this.g=$n(t.g),this.b=$n(t.b),this}copyLinearToSRGB(t){return this.r=Fs(t.r),this.g=Fs(t.g),this.b=Fs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ke){return $t.workingToColorSpace(Ue.copy(this),t),Math.round(Nt(Ue.r*255,0,255))*65536+Math.round(Nt(Ue.g*255,0,255))*256+Math.round(Nt(Ue.b*255,0,255))}getHexString(t=ke){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=$t.workingColorSpace){$t.workingToColorSpace(Ue.copy(this),e);let n=Ue.r,i=Ue.g,r=Ue.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=$t.workingColorSpace){return $t.workingToColorSpace(Ue.copy(this),e),t.r=Ue.r,t.g=Ue.g,t.b=Ue.b,t}getStyle(t=ke){$t.workingToColorSpace(Ue.copy(this),t);let e=Ue.r,n=Ue.g,i=Ue.b;return t!==ke?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(li),this.setHSL(li.h+t,li.s+e,li.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(li),t.getHSL(dl);let n=qr(li.h,dl.h,e),i=qr(li.s,dl.s,e),r=qr(li.l,dl.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ue=new gt;gt.NAMES=Vp;var cg=0,Te=class extends an{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cg++}),this.uuid=sn(),this.name="",this.type="Material",this.blending=pi,this.side=Dn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Jr,this.blendDst=$r,this.blendEquation=Kn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new gt(0,0,0),this.blendAlpha=0,this.depthFunc=mi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Zl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ui,this.stencilZFail=ui,this.stencilZPass=ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==pi&&(n.blending=this.blending),this.side!==Dn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Jr&&(n.blendSrc=this.blendSrc),this.blendDst!==$r&&(n.blendDst=this.blendDst),this.blendEquation!==Kn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==mi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Zl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ui&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ui&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ui&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Sn=class extends Te{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Je,this.combine=_r,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Zn=hg();function hg(){let s=new ArrayBuffer(4),t=new Float32Array(s),e=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function Ye(s){Math.abs(s)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),s=Nt(s,-65504,65504),Zn.floatView[0]=s;let t=Zn.uint32View[0],e=t>>23&511;return Zn.baseTable[e]+((t&8388607)>>Zn.shiftTable[e])}function Gr(s){let t=s>>10;return Zn.uint32View[0]=Zn.mantissaTable[Zn.offsetTable[t]+(s&1023)]+Zn.exponentTable[t],Zn.floatView[0]}var Kl=class{static toHalfFloat(t){return Ye(t)}static fromHalfFloat(t){return Gr(t)}},ye=new C,fl=new Q,ug=0,ne=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ug++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Hs,this.updateRanges=[],this.gpuType=Ge,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)fl.fromBufferAttribute(this,e),fl.applyMatrix3(t),this.setXY(e,fl.x,fl.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix3(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix4(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyNormalMatrix(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.transformDirection(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=He(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Xt(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=He(e,this.array)),e}setX(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=He(e,this.array)),e}setY(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=He(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=He(e,this.array)),e}setW(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array),i=Xt(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array),i=Xt(i,this.array),r=Xt(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Hs&&(t.usage=this.usage),t}},Ql=class extends ne{constructor(t,e,n){super(new Int8Array(t),e,n)}},jl=class extends ne{constructor(t,e,n){super(new Uint8Array(t),e,n)}},tc=class extends ne{constructor(t,e,n){super(new Uint8ClampedArray(t),e,n)}},ec=class extends ne{constructor(t,e,n){super(new Int16Array(t),e,n)}},qs=class extends ne{constructor(t,e,n){super(new Uint16Array(t),e,n)}},nc=class extends ne{constructor(t,e,n){super(new Int32Array(t),e,n)}},Ys=class extends ne{constructor(t,e,n){super(new Uint32Array(t),e,n)}},ic=class extends ne{constructor(t,e,n){super(new Uint16Array(t),e,n),this.isFloat16BufferAttribute=!0}getX(t){let e=Gr(this.array[t*this.itemSize]);return this.normalized&&(e=He(e,this.array)),e}setX(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize]=Ye(e),this}getY(t){let e=Gr(this.array[t*this.itemSize+1]);return this.normalized&&(e=He(e,this.array)),e}setY(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize+1]=Ye(e),this}getZ(t){let e=Gr(this.array[t*this.itemSize+2]);return this.normalized&&(e=He(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize+2]=Ye(e),this}getW(t){let e=Gr(this.array[t*this.itemSize+3]);return this.normalized&&(e=He(e,this.array)),e}setW(t,e){return this.normalized&&(e=Xt(e,this.array)),this.array[t*this.itemSize+3]=Ye(e),this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array)),this.array[t+0]=Ye(e),this.array[t+1]=Ye(n),this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array),i=Xt(i,this.array)),this.array[t+0]=Ye(e),this.array[t+1]=Ye(n),this.array[t+2]=Ye(i),this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array),i=Xt(i,this.array),r=Xt(r,this.array)),this.array[t+0]=Ye(e),this.array[t+1]=Ye(n),this.array[t+2]=Ye(i),this.array[t+3]=Ye(r),this}},vt=class extends ne{constructor(t,e,n){super(new Float32Array(t),e,n)}},dg=0,un=new Ot,Gh=new ee,Es=new C,en=new Ee,Ur=new Ee,Ce=new C,Gt=class s extends an{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dg++}),this.uuid=sn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(fd(t)?Ys:qs)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Vt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return un.makeRotationFromQuaternion(t),this.applyMatrix4(un),this}rotateX(t){return un.makeRotationX(t),this.applyMatrix4(un),this}rotateY(t){return un.makeRotationY(t),this.applyMatrix4(un),this}rotateZ(t){return un.makeRotationZ(t),this.applyMatrix4(un),this}translate(t,e,n){return un.makeTranslation(t,e,n),this.applyMatrix4(un),this}scale(t,e,n){return un.makeScale(t,e,n),this.applyMatrix4(un),this}lookAt(t){return Gh.lookAt(t),Gh.updateMatrix(),this.applyMatrix4(Gh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Es).negate(),this.translate(Es.x,Es.y,Es.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new vt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ee);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(Ce.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Ce),Ce.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Ce)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new be);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(en.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ur.setFromBufferAttribute(o),this.morphTargetsRelative?(Ce.addVectors(en.min,Ur.min),en.expandByPoint(Ce),Ce.addVectors(en.max,Ur.max),en.expandByPoint(Ce)):(en.expandByPoint(Ur.min),en.expandByPoint(Ur.max))}en.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ce.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ce));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ce.fromBufferAttribute(o,c),l&&(Es.fromBufferAttribute(t,c),Ce.add(Es)),i=Math.max(i,n.distanceToSquared(Ce))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ne(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<n.count;I++)o[I]=new C,l[I]=new C;let c=new C,h=new C,u=new C,d=new Q,f=new Q,m=new Q,_=new C,g=new C;function p(I,b,S){c.fromBufferAttribute(n,I),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,S),d.fromBufferAttribute(r,I),f.fromBufferAttribute(r,b),m.fromBufferAttribute(r,S),h.sub(c),u.sub(c),f.sub(d),m.sub(d);let L=1/(f.x*m.y-m.x*f.y);isFinite(L)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-f.y).multiplyScalar(L),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-m.x).multiplyScalar(L),o[I].add(_),o[b].add(_),o[S].add(_),l[I].add(g),l[b].add(g),l[S].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let I=0,b=y.length;I<b;++I){let S=y[I],L=S.start,F=S.count;for(let z=L,G=L+F;z<G;z+=3)p(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let v=new C,x=new C,A=new C,T=new C;function R(I){A.fromBufferAttribute(i,I),T.copy(A);let b=o[I];v.copy(b),v.sub(A.multiplyScalar(A.dot(b))).normalize(),x.crossVectors(T,b);let L=x.dot(l[I])<0?-1:1;a.setXYZW(I,v.x,v.y,v.z,L)}for(let I=0,b=y.length;I<b;++I){let S=y[I],L=S.start,F=S.count;for(let z=L,G=L+F;z<G;z+=3)R(t.getX(z+0)),R(t.getX(z+1)),R(t.getX(z+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ne(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new C,r=new C,a=new C,o=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let d=0,f=t.count;d<f;d+=3){let m=t.getX(d+0),_=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ce.fromBufferAttribute(t,e),Ce.normalize(),t.setXYZ(e,Ce.x,Ce.y,Ce.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new ne(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},sf=new Ot,Ii=new Qn,pl=new be,rf=new C,ml=new C,gl=new C,_l=new C,Wh=new C,xl=new C,af=new C,vl=new C,me=class extends ee{constructor(t=new Gt,e=new Sn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){xl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Wh.fromBufferAttribute(u,t),a?xl.addScaledVector(Wh,h):xl.addScaledVector(Wh.sub(e),h))}e.add(xl)}return e}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pl.copy(n.boundingSphere),pl.applyMatrix4(r),Ii.copy(t.ray).recast(t.near),!(pl.containsPoint(Ii.origin)===!1&&(Ii.intersectSphere(pl,rf)===null||Ii.origin.distanceToSquared(rf)>(t.far-t.near)**2))&&(sf.copy(r).invert(),Ii.copy(t.ray).applyMatrix4(sf),!(n.boundingBox!==null&&Ii.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ii)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let g=d[m],p=a[g.materialIndex],y=Math.max(g.start,f.start),v=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let x=y,A=v;x<A;x+=3){let T=o.getX(x),R=o.getX(x+1),I=o.getX(x+2);i=yl(this,p,t,n,c,h,u,T,R,I),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let g=m,p=_;g<p;g+=3){let y=o.getX(g),v=o.getX(g+1),x=o.getX(g+2);i=yl(this,a,t,n,c,h,u,y,v,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){let g=d[m],p=a[g.materialIndex],y=Math.max(g.start,f.start),v=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let x=y,A=v;x<A;x+=3){let T=x,R=x+1,I=x+2;i=yl(this,p,t,n,c,h,u,T,R,I),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=m,p=_;g<p;g+=3){let y=g,v=g+1,x=g+2;i=yl(this,a,t,n,c,h,u,y,v,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function fg(s,t,e,n,i,r,a,o){let l;if(t.side===Oe?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Dn,o),l===null)return null;vl.copy(o),vl.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(vl);return c<e.near||c>e.far?null:{distance:c,point:vl.clone(),object:s}}function yl(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,ml),s.getVertexPosition(l,gl),s.getVertexPosition(c,_l);let h=fg(s,t,e,n,ml,gl,_l,af);if(h){let u=new C;vn.getBarycoord(af,ml,gl,_l,u),i&&(h.uv=vn.getInterpolatedAttribute(i,o,l,c,u,new Q)),r&&(h.uv1=vn.getInterpolatedAttribute(r,o,l,c,u,new Q)),a&&(h.normal=vn.getInterpolatedAttribute(a,o,l,c,u,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new C,materialIndex:0};vn.getNormal(ml,gl,_l,d.normal),h.face=d,h.barycoord=u}return h}var _i=class s extends Gt{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new vt(c,3)),this.setAttribute("normal",new vt(h,3)),this.setAttribute("uv",new vt(u,2));function m(_,g,p,y,v,x,A,T,R,I,b){let S=x/R,L=A/I,F=x/2,z=A/2,G=T/2,q=R+1,W=I+1,nt=0,H=0,ut=new C;for(let xt=0;xt<W;xt++){let St=xt*L-z;for(let Wt=0;Wt<q;Wt++){let Kt=Wt*S-F;ut[_]=Kt*y,ut[g]=St*v,ut[p]=G,c.push(ut.x,ut.y,ut.z),ut[_]=0,ut[g]=0,ut[p]=T>0?1:-1,h.push(ut.x,ut.y,ut.z),u.push(Wt/R),u.push(1-xt/I),nt+=1}}for(let xt=0;xt<I;xt++)for(let St=0;St<R;St++){let Wt=d+St+q*xt,Kt=d+St+q*(xt+1),ae=d+(St+1)+q*(xt+1),jt=d+(St+1)+q*xt;l.push(Wt,Kt,jt),l.push(Kt,ae,jt),H+=6}o.addGroup(f,H,b),f+=H,d+=nt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function cs(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Be(s){let t={};for(let e=0;e<s.length;e++){let n=cs(s[e]);for(let i in n)t[i]=n[i]}return t}function pg(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function md(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:$t.workingColorSpace}var gd={clone:cs,merge:Be},mg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$e=class extends Te{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=mg,this.fragmentShader=gg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=cs(t.uniforms),this.uniformsGroups=pg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Zi=class extends ee{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ot,this.projectionMatrix=new Ot,this.projectionMatrixInverse=new Ot,this.coordinateSystem=Ze,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ci=new C,of=new Q,lf=new Q,Me=class extends Zi{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Wi*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ki*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Wi*2*Math.atan(Math.tan(ki*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ci.x,ci.y).multiplyScalar(-t/ci.z),ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ci.x,ci.y).multiplyScalar(-t/ci.z)}getViewSize(t,e){return this.getViewBounds(t,of,lf),e.subVectors(lf,of)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ki*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ts=-90,As=1,jr=class extends ee{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Me(Ts,As,t,e);i.layers=this.layers,this.add(i);let r=new Me(Ts,As,t,e);r.layers=this.layers,this.add(r);let a=new Me(Ts,As,t,e);a.layers=this.layers,this.add(a);let o=new Me(Ts,As,t,e);o.layers=this.layers,this.add(o);let l=new Me(Ts,As,t,e);l.layers=this.layers,this.add(l);let c=new Me(Ts,As,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Ze)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Gi)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},xi=class extends ve{constructor(t=[],e=Bn,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ta=class extends on{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new xi(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new _i(5,5,5),r=new $e({name:"CubemapFromEquirect",uniforms:cs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:Fn});r.uniforms.tEquirect.value=e;let a=new me(i,r),o=e.minFilter;return e.minFilter===wn&&(e.minFilter=Se),new jr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},Jn=class extends ee{constructor(){super(),this.isGroup=!0,this.type="Group"}},_g={type:"move"},Ji=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let _ of t.hand.values()){let g=e.getJointPose(_,n),p=this._getHandJoint(c,_);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(_g)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Jn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},ea=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new gt(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},na=class s{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new gt(t),this.near=e,this.far=n}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ia=class extends ee{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Je,this.environmentIntensity=1,this.environmentRotation=new Je,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},$i=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Hs,this.updateRanges=[],this.version=0,this.uuid=sn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=sn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=sn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ve=new C,vi=class s{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=He(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Xt(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=Xt(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=Xt(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=Xt(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=Xt(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=He(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=He(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=He(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=He(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array),i=Xt(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=Xt(e,this.array),n=Xt(n,this.array),i=Xt(i,this.array),r=Xt(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new ne(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Zs=class extends Te{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new gt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ws,Nr=new C,Cs=new C,Rs=new C,Is=new Q,Fr=new Q,kp=new Ot,Ml=new C,Or=new C,Sl=new C,cf=new Q,Xh=new Q,hf=new Q,sa=class extends ee{constructor(t=new Zs){if(super(),this.isSprite=!0,this.type="Sprite",ws===void 0){ws=new Gt;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new $i(e,5);ws.setIndex([0,1,2,0,2,3]),ws.setAttribute("position",new vi(n,3,0,!1)),ws.setAttribute("uv",new vi(n,2,3,!1))}this.geometry=ws,this.material=t,this.center=new Q(.5,.5),this.count=1}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Cs.setFromMatrixScale(this.matrixWorld),kp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Rs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Cs.multiplyScalar(-Rs.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;bl(Ml.set(-.5,-.5,0),Rs,a,Cs,i,r),bl(Or.set(.5,-.5,0),Rs,a,Cs,i,r),bl(Sl.set(.5,.5,0),Rs,a,Cs,i,r),cf.set(0,0),Xh.set(1,0),hf.set(1,1);let o=t.ray.intersectTriangle(Ml,Or,Sl,!1,Nr);if(o===null&&(bl(Or.set(-.5,.5,0),Rs,a,Cs,i,r),Xh.set(0,1),o=t.ray.intersectTriangle(Ml,Sl,Or,!1,Nr),o===null))return;let l=t.ray.origin.distanceTo(Nr);l<t.near||l>t.far||e.push({distance:l,point:Nr.clone(),uv:vn.getInterpolation(Nr,Ml,Or,Sl,cf,Xh,hf,new Q),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function bl(s,t,e,n,i,r){Is.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Fr.x=r*Is.x-i*Is.y,Fr.y=i*Is.x+r*Is.y):Fr.copy(Is),s.copy(t),s.x+=Fr.x,s.y+=Fr.y,s.applyMatrix4(kp)}var El=new C,uf=new C,ra=class extends ee{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0}copy(t){super.copy(t,!1);let e=t.levels;for(let n=0,i=e.length;n<i;n++){let r=e[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=t.autoUpdate,this}addLevel(t,e=0,n=0){e=Math.abs(e);let i=this.levels,r;for(r=0;r<i.length&&!(e<i[r].distance);r++);return i.splice(r,0,{distance:e,hysteresis:n,object:t}),this.add(t),this}removeLevel(t){let e=this.levels;for(let n=0;n<e.length;n++)if(e[n].distance===t){let i=e.splice(n,1);return this.remove(i[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(t){let e=this.levels;if(e.length>0){let n,i;for(n=1,i=e.length;n<i;n++){let r=e[n].distance;if(e[n].object.visible&&(r-=r*e[n].hysteresis),t<r)break}return e[n-1].object}return null}raycast(t,e){if(this.levels.length>0){El.setFromMatrixPosition(this.matrixWorld);let i=t.ray.origin.distanceTo(El);this.getObjectForDistance(i).raycast(t,e)}}update(t){let e=this.levels;if(e.length>1){El.setFromMatrixPosition(t.matrixWorld),uf.setFromMatrixPosition(this.matrixWorld);let n=El.distanceTo(uf)/t.zoom;e[0].object.visible=!0;let i,r;for(i=1,r=e.length;i<r;i++){let a=e[i].distance;if(e[i].object.visible&&(a-=a*e[i].hysteresis),n>=a)e[i-1].object.visible=!1,e[i].object.visible=!0;else break}for(this._currentLevel=i-1;i<r;i++)e[i].object.visible=!1}}toJSON(t){let e=super.toJSON(t);this.autoUpdate===!1&&(e.object.autoUpdate=!1),e.object.levels=[];let n=this.levels;for(let i=0,r=n.length;i<r;i++){let a=n[i];e.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return e}},df=new C,ff=new Qt,pf=new Qt,xg=new C,mf=new Ot,Tl=new C,qh=new be,gf=new Ot,Yh=new Qn,aa=class extends me{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Yl,this.bindMatrix=new Ot,this.bindMatrixInverse=new Ot,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ee),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Tl),this.boundingBox.expandByPoint(Tl)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new be),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Tl),this.boundingSphere.expandByPoint(Tl)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),qh.copy(this.boundingSphere),qh.applyMatrix4(i),t.ray.intersectsSphere(qh)!==!1&&(gf.copy(i).invert(),Yh.copy(t.ray).applyMatrix4(gf),!(this.boundingBox!==null&&Yh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Yh)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new Qt,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Yl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Qu?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;ff.fromBufferAttribute(i.attributes.skinIndex,t),pf.fromBufferAttribute(i.attributes.skinWeight,t),df.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){let a=pf.getComponent(r);if(a!==0){let o=ff.getComponent(r);mf.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(xg.copy(df).applyMatrix4(mf),a)}}return e.applyMatrix4(this.bindMatrixInverse)}},Js=class extends ee{constructor(){super(),this.isBone=!0,this.type="Bone"}},rn=class extends ve{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Re,h=Re,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},_f=new Ot,vg=new Ot,oa=class s{constructor(t=[],e=[]){this.uuid=sn(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ot)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new Ot;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:vg;_f.multiplyMatrices(o,e[r]),_f.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new rn(e,t,t,Fe,Ge);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Js),this.bones.push(a),this.boneInverses.push(new Ot().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},jn=class extends ne{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ps=new Ot,xf=new Ot,Al=[],vf=new Ee,yg=new Ot,Br=new me,zr=new be,la=class extends me{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new jn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,yg)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ee),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ps),vf.copy(t.boundingBox).applyMatrix4(Ps),this.boundingBox.union(vf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new be),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ps),zr.copy(t.boundingSphere).applyMatrix4(Ps),this.boundingSphere.union(zr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Br.geometry=this.geometry,Br.material=this.material,Br.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zr.copy(this.boundingSphere),zr.applyMatrix4(n),t.ray.intersectsSphere(zr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Ps),xf.multiplyMatrices(n,Ps),Br.matrixWorld=xf,Br.raycast(t,Al);for(let a=0,o=Al.length;a<o;a++){let l=Al[a];l.instanceId=r,l.object=this,e.push(l)}Al.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new jn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new rn(new Float32Array(i*this.count),i,this.count,bo,Ge));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Zh=new C,Mg=new C,Sg=new Vt,xn=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Zh.subVectors(n,e).cross(Mg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Zh),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Sg.getNormalMatrix(t),i=this.coplanarPoint(Zh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Pi=new be,bg=new Q(.5,.5),wl=new C,ti=class{constructor(t=new xn,e=new xn,n=new xn,i=new xn,r=new xn,a=new xn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ze,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],_=r[9],g=r[10],p=r[11],y=r[12],v=r[13],x=r[14],A=r[15];if(i[0].setComponents(c-a,f-h,p-m,A-y).normalize(),i[1].setComponents(c+a,f+h,p+m,A+y).normalize(),i[2].setComponents(c+o,f+u,p+_,A+v).normalize(),i[3].setComponents(c-o,f-u,p-_,A-v).normalize(),n)i[4].setComponents(l,d,g,x).normalize(),i[5].setComponents(c-l,f-d,p-g,A-x).normalize();else if(i[4].setComponents(c-l,f-d,p-g,A-x).normalize(),e===Ze)i[5].setComponents(c+l,f+d,p+g,A+x).normalize();else if(e===Gi)i[5].setComponents(l,d,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Pi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Pi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Pi)}intersectsSprite(t){Pi.center.set(0,0,0);let e=bg.distanceTo(t.center);return Pi.radius=.7071067811865476+e,Pi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Pi)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(wl.x=i.normal.x>0?t.max.x:t.min.x,wl.y=i.normal.y>0?t.max.y:t.min.y,wl.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(wl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},In=new Ot,Pn=new ti,ca=class s{constructor(){this.coordinateSystem=Ze}intersectsObject(t,e){if(!e.isArrayCamera||e.cameras.length===0)return!1;for(let n=0;n<e.cameras.length;n++){let i=e.cameras[n];if(In.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),Pn.setFromProjectionMatrix(In,i.coordinateSystem,i.reversedDepth),Pn.intersectsObject(t))return!0}return!1}intersectsSprite(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let n=0;n<e.cameras.length;n++){let i=e.cameras[n];if(In.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),Pn.setFromProjectionMatrix(In,i.coordinateSystem,i.reversedDepth),Pn.intersectsSprite(t))return!0}return!1}intersectsSphere(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let n=0;n<e.cameras.length;n++){let i=e.cameras[n];if(In.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),Pn.setFromProjectionMatrix(In,i.coordinateSystem,i.reversedDepth),Pn.intersectsSphere(t))return!0}return!1}intersectsBox(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let n=0;n<e.cameras.length;n++){let i=e.cameras[n];if(In.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),Pn.setFromProjectionMatrix(In,i.coordinateSystem,i.reversedDepth),Pn.intersectsBox(t))return!0}return!1}containsPoint(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let n=0;n<e.cameras.length;n++){let i=e.cameras[n];if(In.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),Pn.setFromProjectionMatrix(In,i.coordinateSystem,i.reversedDepth),Pn.containsPoint(t))return!0}return!1}clone(){return new s}};function Jh(s,t){return s-t}function Eg(s,t){return s.z-t.z}function Tg(s,t){return t.z-s.z}var cu=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n,i){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=t,o.count=e,o.z=n,o.index=i}reset(){this.list.length=0,this.index=0}},qe=new Ot,Ag=new gt(1,1,1),yf=new ti,wg=new ca,Cl=new Ee,Li=new be,Vr=new C,Mf=new C,Cg=new C,$h=new cu,Ne=new me,Rl=[];function Rg(s,t,e=0){let n=t.itemSize;if(s.isInterleavedBufferAttribute||s.array.constructor!==t.array.constructor){let i=s.count;for(let r=0;r<i;r++)for(let a=0;a<n;a++)t.setComponent(r+e,a,s.getComponent(r,a))}else t.array.set(s.array,e*n);t.needsUpdate=!0}function Di(s,t){if(s.constructor!==t.constructor){let e=Math.min(s.length,t.length);for(let n=0;n<e;n++)t[n]=s[n]}else{let e=Math.min(s.length,t.length);t.set(new s.constructor(s.buffer,0,e))}}var ha=class extends me{constructor(t,e,n=e*2,i){super(new Gt,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawInstances=null,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new rn(e,t,t,Fe,Ge);this._matricesTexture=n}_initIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t),n=new rn(e,t,t,Mr,zn);this._indirectTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new rn(e,t,t,Fe,Ge);n.colorSpace=$t.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let a=t.getAttribute(r),{array:o,itemSize:l,normalized:c}=a,h=new o.constructor(n*l),u=new ne(h,l,c);e.setAttribute(r,u)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(i):new Uint16Array(i);e.setIndex(new ne(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let i=t.getAttribute(n),r=e.getAttribute(n);if(i.itemSize!==r.itemSize||i.normalized!==r.normalized)throw new Error("THREE.BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}validateInstanceId(t){let e=this._instanceInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${t}. Instance is either out of range or has been deleted.`)}validateGeometryId(t){let e=this._geometryInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${t}. Geometry is either out of range or has been deleted.`)}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ee);let t=this.boundingBox,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,qe),this.getBoundingBoxAt(r,Cl).applyMatrix4(qe),t.union(Cl)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new be);let t=this.boundingSphere,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,qe),this.getBoundingSphereAt(r,Li).applyMatrix4(qe),t.union(Li)}}addInstance(t){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},i=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(Jh),i=this._availableInstanceIds.shift(),this._instanceInfo[i]=n):(i=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;qe.identity().toArray(r.image.data,i*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(Ag.toArray(a.image.data,i*4),a.needsUpdate=!0),this._visibilityChanged=!0,i}addGeometry(t,e=-1,n=-1){this._initializeGeometry(t),this._validateGeometry(t);let i={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;i.vertexStart=this._nextVertexStart,i.reservedVertexCount=e===-1?t.getAttribute("position").count:e;let a=t.getIndex();if(a!==null&&(i.indexStart=this._nextIndexStart,i.reservedIndexCount=n===-1?a.count:n),i.indexStart!==-1&&i.indexStart+i.reservedIndexCount>this._maxIndexCount||i.vertexStart+i.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let l;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(Jh),l=this._availableGeometryIds.shift(),r[l]=i):(l=this._geometryCount,this._geometryCount++,r.push(i)),this.setGeometryAt(l,t),this._nextIndexStart=i.indexStart+i.reservedIndexCount,this._nextVertexStart=i.vertexStart+i.reservedVertexCount,l}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,i=n.getIndex()!==null,r=n.getIndex(),a=e.getIndex(),o=this._geometryInfo[t];if(i&&a.count>o.reservedIndexCount||e.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let l=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=e.getAttribute("position").count;for(let h in n.attributes){let u=e.getAttribute(h),d=n.getAttribute(h);Rg(u,d,l);let f=u.itemSize;for(let m=u.count,_=c;m<_;m++){let g=l+m;for(let p=0;p<f;p++)d.setComponent(g,p,0)}d.needsUpdate=!0,d.addUpdateRange(l*f,c*f)}if(i){let h=o.indexStart,u=o.reservedIndexCount;o.indexCount=e.getIndex().count;for(let d=0;d<a.count;d++)r.setX(h+d,l+a.getX(d));for(let d=a.count,f=u;d<f;d++)r.setX(h+d,l);r.needsUpdate=!0,r.addUpdateRange(h,o.reservedIndexCount)}return o.start=i?o.indexStart:o.vertexStart,o.count=i?o.indexCount:o.vertexCount,o.boundingBox=null,e.boundingBox!==null&&(o.boundingBox=e.boundingBox.clone()),o.boundingSphere=null,e.boundingSphere!==null&&(o.boundingSphere=e.boundingSphere.clone()),this._visibilityChanged=!0,t}deleteGeometry(t){let e=this._geometryInfo;if(t>=e.length||e[t].active===!1)return this;let n=this._instanceInfo;for(let i=0,r=n.length;i<r;i++)n[i].active&&n[i].geometryIndex===t&&this.deleteInstance(i);return e[t].active=!1,this._availableGeometryIds.push(t),this._visibilityChanged=!0,this}deleteInstance(t){return this.validateInstanceId(t),this._instanceInfo[t].active=!1,this._availableInstanceIds.push(t),this._visibilityChanged=!0,this}optimize(){let t=0,e=0,n=this._geometryInfo,i=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let l=i[a],c=n[l];if(c.active!==!1){if(r.index!==null){if(c.indexStart!==e){let{indexStart:h,vertexStart:u,reservedIndexCount:d}=c,f=r.index,m=f.array,_=t-u;for(let g=h;g<h+d;g++)m[g]=m[g]+_;f.array.copyWithin(e,h,h+d),f.addUpdateRange(e,d),c.indexStart=e}e+=c.reservedIndexCount}if(c.vertexStart!==t){let{vertexStart:h,reservedVertexCount:u}=c,d=r.attributes;for(let f in d){let m=d[f],{array:_,itemSize:g}=m;_.copyWithin(t*g,h*g,(h+u)*g),m.addUpdateRange(t*g,u*g)}c.vertexStart=t}t+=c.reservedVertexCount,c.start=r.index?c.indexStart:c.vertexStart,this._nextIndexStart=r.index?c.indexStart+c.reservedIndexCount:0,this._nextVertexStart=c.vertexStart+c.reservedVertexCount}}return this}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingBox===null){let r=new Ee,a=n.index,o=n.attributes.position;for(let l=i.start,c=i.start+i.count;l<c;l++){let h=l;a&&(h=a.getX(h)),r.expandByPoint(Vr.fromBufferAttribute(o,h))}i.boundingBox=r}return e.copy(i.boundingBox),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingSphere===null){let r=new be;this.getBoundingBoxAt(t,Cl),Cl.getCenter(r.center);let a=n.index,o=n.attributes.position,l=0;for(let c=i.start,h=i.start+i.count;c<h;c++){let u=c;a&&(u=a.getX(u)),Vr.fromBufferAttribute(o,u),l=Math.max(l,r.center.distanceToSquared(Vr))}r.radius=Math.sqrt(l),i.boundingSphere=r}return e.copy(i.boundingSphere),e}setMatrixAt(t,e){this.validateInstanceId(t);let n=this._matricesTexture,i=this._matricesTexture.image.data;return e.toArray(i,t*16),n.needsUpdate=!0,this}getMatrixAt(t,e){return this.validateInstanceId(t),e.fromArray(this._matricesTexture.image.data,t*16)}setColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null&&this._initColorsTexture(),e.toArray(this._colorsTexture.image.data,t*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(t,e){return this.validateInstanceId(t),e.fromArray(this._colorsTexture.image.data,t*4)}setVisibleAt(t,e){return this.validateInstanceId(t),this._instanceInfo[t].visible===e?this:(this._instanceInfo[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){return this.validateInstanceId(t),this._instanceInfo[t].visible}setGeometryIdAt(t,e){return this.validateInstanceId(t),this.validateGeometryId(e),this._instanceInfo[t].geometryIndex=e,this}getGeometryIdAt(t){return this.validateInstanceId(t),this._instanceInfo[t].geometryIndex}getGeometryRangeAt(t,e={}){this.validateGeometryId(t);let n=this._geometryInfo[t];return e.vertexStart=n.vertexStart,e.vertexCount=n.vertexCount,e.reservedVertexCount=n.reservedVertexCount,e.indexStart=n.indexStart,e.indexCount=n.indexCount,e.reservedIndexCount=n.reservedIndexCount,e.start=n.start,e.count=n.count,e}setInstanceCount(t){let e=this._availableInstanceIds,n=this._instanceInfo;for(e.sort(Jh);e[e.length-1]===n.length-1;)n.pop(),e.pop();if(t<n.length)throw new Error(`BatchedMesh: Instance ids outside the range ${t} are being used. Cannot shrink instance count.`);let i=new Int32Array(t),r=new Int32Array(t);Di(this._multiDrawCounts,i),Di(this._multiDrawStarts,r),this._multiDrawCounts=i,this._multiDrawStarts=r,this._maxInstanceCount=t;let a=this._indirectTexture,o=this._matricesTexture,l=this._colorsTexture;a.dispose(),this._initIndirectTexture(),Di(a.image.data,this._indirectTexture.image.data),o.dispose(),this._initMatricesTexture(),Di(o.image.data,this._matricesTexture.image.data),l&&(l.dispose(),this._initColorsTexture(),Di(l.image.data,this._colorsTexture.image.data))}setGeometrySize(t,e){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>t)throw new Error(`BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(l=>l.indexStart+l.reservedIndexCount))>e)throw new Error(`BatchedMesh: Geometry index values are being used outside the range ${e}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=t,this._maxIndexCount=e,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new Gt,this._initializeGeometry(r));let a=this.geometry;r.index&&Di(r.index.array,a.index.array);for(let o in r.attributes)Di(r.attributes[o].array,a.attributes[o].array)}raycast(t,e){let n=this._instanceInfo,i=this._geometryInfo,r=this.matrixWorld,a=this.geometry;Ne.material=this.material,Ne.geometry.index=a.index,Ne.geometry.attributes=a.attributes,Ne.geometry.boundingBox===null&&(Ne.geometry.boundingBox=new Ee),Ne.geometry.boundingSphere===null&&(Ne.geometry.boundingSphere=new be);for(let o=0,l=n.length;o<l;o++){if(!n[o].visible||!n[o].active)continue;let c=n[o].geometryIndex,h=i[c];Ne.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(o,Ne.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,Ne.geometry.boundingBox),this.getBoundingSphereAt(c,Ne.geometry.boundingSphere),Ne.raycast(t,Rl);for(let u=0,d=Rl.length;u<d;u++){let f=Rl[u];f.object=this,f.batchId=o,e.push(f)}Rl.length=0}Ne.material=null,Ne.geometry.index=null,Ne.geometry.attributes={},Ne.geometry.setDrawRange(0,1/0)}copy(t){return super.copy(t),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this._geometryInfo=t._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox!==null?e.boundingBox.clone():null,boundingSphere:e.boundingSphere!==null?e.boundingSphere.clone():null})),this._instanceInfo=t._instanceInfo.map(e=>({...e})),this._availableInstanceIds=t._availableInstanceIds.slice(),this._availableGeometryIds=t._availableGeometryIds.slice(),this._nextIndexStart=t._nextIndexStart,this._nextVertexStart=t._nextVertexStart,this._geometryCount=t._geometryCount,this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._indirectTexture=t._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null)}onBeforeRender(t,e,n,i,r){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=i.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,l=this._instanceInfo,c=this._multiDrawStarts,h=this._multiDrawCounts,u=this._geometryInfo,d=this.perObjectFrustumCulled,f=this._indirectTexture,m=f.image.data,_=n.isArrayCamera?wg:yf;d&&!n.isArrayCamera&&(qe.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),yf.setFromProjectionMatrix(qe,n.coordinateSystem,n.reversedDepth));let g=0;if(this.sortObjects){qe.copy(this.matrixWorld).invert(),Vr.setFromMatrixPosition(n.matrixWorld).applyMatrix4(qe),Mf.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(qe);for(let v=0,x=l.length;v<x;v++)if(l[v].visible&&l[v].active){let A=l[v].geometryIndex;this.getMatrixAt(v,qe),this.getBoundingSphereAt(A,Li).applyMatrix4(qe);let T=!1;if(d&&(T=!_.intersectsSphere(Li,n)),!T){let R=u[A],I=Cg.subVectors(Li.center,Vr).dot(Mf);$h.push(R.start,R.count,I,v)}}let p=$h.list,y=this.customSort;y===null?p.sort(r.transparent?Tg:Eg):y.call(this,p,n);for(let v=0,x=p.length;v<x;v++){let A=p[v];c[g]=A.start*o,h[g]=A.count,m[g]=A.index,g++}$h.reset()}else for(let p=0,y=l.length;p<y;p++)if(l[p].visible&&l[p].active){let v=l[p].geometryIndex,x=!1;if(d&&(this.getMatrixAt(p,qe),this.getBoundingSphereAt(v,Li).applyMatrix4(qe),x=!_.intersectsSphere(Li,n)),!x){let A=u[v];c[g]=A.start*o,h[g]=A.count,m[g]=p,g++}}f.needsUpdate=!0,this._multiDrawCount=g,this._visibilityChanged=!1}onBeforeShadow(t,e,n,i,r,a){this.onBeforeRender(t,null,i,r,a)}},Ie=class extends Te{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new gt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},sc=new C,rc=new C,Sf=new Ot,kr=new Qn,Il=new be,Kh=new C,bf=new C,bn=class extends ee{constructor(t=new Gt,e=new Ie){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)sc.fromBufferAttribute(e,i-1),rc.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=sc.distanceTo(rc);t.setAttribute("lineDistance",new vt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Il.copy(n.boundingSphere),Il.applyMatrix4(i),Il.radius+=r,t.ray.intersectsSphere(Il)===!1)return;Sf.copy(i).invert(),kr.copy(t.ray).applyMatrix4(Sf);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let _=f,g=m-1;_<g;_+=c){let p=h.getX(_),y=h.getX(_+1),v=Pl(this,t,kr,l,p,y,_);v&&e.push(v)}if(this.isLineLoop){let _=h.getX(m-1),g=h.getX(f),p=Pl(this,t,kr,l,_,g,m-1);p&&e.push(p)}}else{let f=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let _=f,g=m-1;_<g;_+=c){let p=Pl(this,t,kr,l,_,_+1,_);p&&e.push(p)}if(this.isLineLoop){let _=Pl(this,t,kr,l,m-1,f,m-1);_&&e.push(_)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Pl(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(sc.fromBufferAttribute(o,i),rc.fromBufferAttribute(o,r),e.distanceSqToSegment(sc,rc,Kh,bf)>n)return;Kh.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Kh);if(!(c<t.near||c>t.far))return{distance:c,point:bf.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Ef=new C,Tf=new C,ln=class extends bn{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Ef.fromBufferAttribute(e,i),Tf.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Ef.distanceTo(Tf);t.setAttribute("lineDistance",new vt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ua=class extends bn{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},$s=class extends Te{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new gt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Af=new Ot,hu=new Qn,Ll=new be,Dl=new C,da=class extends ee{constructor(t=new Gt,e=new $s){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ll.copy(n.boundingSphere),Ll.applyMatrix4(i),Ll.radius+=r,t.ray.intersectsSphere(Ll)===!1)return;Af.copy(i).invert(),hu.copy(t.ray).applyMatrix4(Af);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let m=d,_=f;m<_;m++){let g=c.getX(m);Dl.fromBufferAttribute(u,g),wf(Dl,g,l,i,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let m=d,_=f;m<_;m++)Dl.fromBufferAttribute(u,m),wf(Dl,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function wf(s,t,e,n,i,r,a){let o=hu.distanceSqToPoint(s);if(o<e){let l=new C;hu.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var fa=class extends ve{constructor(t,e,n,i,r=Se,a=Se,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;let h=this;function u(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u))}clone(){return new this.constructor(this.image).copy(this)}update(){let t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),super.dispose()}},ac=class extends fa{constructor(t,e,n,i,r,a,o,l){super({},t,e,n,i,r,a,o,l),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(t){this.image=t,this.needsUpdate=!0}},oc=class extends ve{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=Re,this.minFilter=Re,this.generateMipmaps=!1,this.needsUpdate=!0}},Ki=class extends ve{constructor(t,e,n,i,r,a,o,l,c,h,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isCompressedTexture=!0,this.image={width:e,height:n},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}},lc=class extends Ki{constructor(t,e,n,i,r,a){super(t,e,n,r,a),this.isCompressedArrayTexture=!0,this.image.depth=i,this.wrapR=nn,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},cc=class extends Ki{constructor(t,e,n){super(void 0,t[0].width,t[0].height,e,n,Bn),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=t}},hc=class extends ve{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ks=class extends ve{constructor(t,e,n=zn,i,r,a,o=Re,l=Re,c,h=Hi,u=1){if(h!==Hi&&h!==ls)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new yn(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Qs=class extends ve{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},pa=class s extends Gt{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,m=n*2+r,_=i+1,g=new C,p=new C;for(let y=0;y<=m;y++){let v=0,x=0,A=0,T=0;if(y<=n){let b=y/n,S=b*Math.PI/2;x=-h-t*Math.cos(S),A=t*Math.sin(S),T=-t*Math.cos(S),v=b*u}else if(y<=n+r){let b=(y-n)/r;x=-h+b*e,A=t,T=0,v=u+b*d}else{let b=(y-n-r)/n,S=b*Math.PI/2;x=h+t*Math.sin(S),A=t*Math.cos(S),T=t*Math.sin(S),v=u+d+b*u}let R=Math.max(0,Math.min(1,v/f)),I=0;y===0?I=.5/i:y===m&&(I=-.5/i);for(let b=0;b<=i;b++){let S=b/i,L=S*Math.PI*2,F=Math.sin(L),z=Math.cos(L);p.x=-A*z,p.y=x,p.z=A*F,o.push(p.x,p.y,p.z),g.set(-A*z,T,A*F),g.normalize(),l.push(g.x,g.y,g.z),c.push(S+I,R)}if(y>0){let b=(y-1)*_;for(let S=0;S<i;S++){let L=b+S,F=b+S+1,z=y*_+S,G=y*_+S+1;a.push(L,F,z),a.push(F,G,z)}}}this.setIndex(a),this.setAttribute("position",new vt(o,3)),this.setAttribute("normal",new vt(l,3)),this.setAttribute("uv",new vt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},ma=class s extends Gt{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new C,h=new Q;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new vt(a,3)),this.setAttribute("normal",new vt(o,3)),this.setAttribute("uv",new vt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},js=class s extends Gt{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,_=[],g=n/2,p=0;y(),a===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new vt(u,3)),this.setAttribute("normal",new vt(d,3)),this.setAttribute("uv",new vt(f,2));function y(){let x=new C,A=new C,T=0,R=(e-t)/n;for(let I=0;I<=r;I++){let b=[],S=I/r,L=S*(e-t)+t;for(let F=0;F<=i;F++){let z=F/i,G=z*l+o,q=Math.sin(G),W=Math.cos(G);A.x=L*q,A.y=-S*n+g,A.z=L*W,u.push(A.x,A.y,A.z),x.set(q,R,W).normalize(),d.push(x.x,x.y,x.z),f.push(z,1-S),b.push(m++)}_.push(b)}for(let I=0;I<i;I++)for(let b=0;b<r;b++){let S=_[b][I],L=_[b+1][I],F=_[b+1][I+1],z=_[b][I+1];(t>0||b!==0)&&(h.push(S,L,z),T+=3),(e>0||b!==r-1)&&(h.push(L,F,z),T+=3)}c.addGroup(p,T,0),p+=T}function v(x){let A=m,T=new Q,R=new C,I=0,b=x===!0?t:e,S=x===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,g*S,0),d.push(0,S,0),f.push(.5,.5),m++;let L=m;for(let F=0;F<=i;F++){let G=F/i*l+o,q=Math.cos(G),W=Math.sin(G);R.x=b*W,R.y=g*S,R.z=b*q,u.push(R.x,R.y,R.z),d.push(0,S,0),T.x=q*.5+.5,T.y=W*.5*S+.5,f.push(T.x,T.y),m++}for(let F=0;F<i;F++){let z=A+F,G=L+F;x===!0?h.push(G,G+1,z):h.push(G+1,G,z),I+=3}c.addGroup(p,I,x===!0?1:2),p+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},tr=class s extends js{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ei=class s extends Gt{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new vt(r,3)),this.setAttribute("normal",new vt(r.slice(),3)),this.setAttribute("uv",new vt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let v=new C,x=new C,A=new C;for(let T=0;T<e.length;T+=3)f(e[T+0],v),f(e[T+1],x),f(e[T+2],A),l(v,x,A,y)}function l(y,v,x,A){let T=A+1,R=[];for(let I=0;I<=T;I++){R[I]=[];let b=y.clone().lerp(x,I/T),S=v.clone().lerp(x,I/T),L=T-I;for(let F=0;F<=L;F++)F===0&&I===T?R[I][F]=b:R[I][F]=b.clone().lerp(S,F/L)}for(let I=0;I<T;I++)for(let b=0;b<2*(T-I)-1;b++){let S=Math.floor(b/2);b%2===0?(d(R[I][S+1]),d(R[I+1][S]),d(R[I][S])):(d(R[I][S+1]),d(R[I+1][S+1]),d(R[I+1][S]))}}function c(y){let v=new C;for(let x=0;x<r.length;x+=3)v.x=r[x+0],v.y=r[x+1],v.z=r[x+2],v.normalize().multiplyScalar(y),r[x+0]=v.x,r[x+1]=v.y,r[x+2]=v.z}function h(){let y=new C;for(let v=0;v<r.length;v+=3){y.x=r[v+0],y.y=r[v+1],y.z=r[v+2];let x=g(y)/2/Math.PI+.5,A=p(y)/Math.PI+.5;a.push(x,1-A)}m(),u()}function u(){for(let y=0;y<a.length;y+=6){let v=a[y+0],x=a[y+2],A=a[y+4],T=Math.max(v,x,A),R=Math.min(v,x,A);T>.9&&R<.1&&(v<.2&&(a[y+0]+=1),x<.2&&(a[y+2]+=1),A<.2&&(a[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function f(y,v){let x=y*3;v.x=t[x+0],v.y=t[x+1],v.z=t[x+2]}function m(){let y=new C,v=new C,x=new C,A=new C,T=new Q,R=new Q,I=new Q;for(let b=0,S=0;b<r.length;b+=9,S+=6){y.set(r[b+0],r[b+1],r[b+2]),v.set(r[b+3],r[b+4],r[b+5]),x.set(r[b+6],r[b+7],r[b+8]),T.set(a[S+0],a[S+1]),R.set(a[S+2],a[S+3]),I.set(a[S+4],a[S+5]),A.copy(y).add(v).add(x).divideScalar(3);let L=g(A);_(T,S+0,y,L),_(R,S+2,v,L),_(I,S+4,x,L)}}function _(y,v,x,A){A<0&&y.x===1&&(a[v]=y.x-1),x.x===0&&x.z===0&&(a[v]=A/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.details)}},ga=class s extends ei{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Ul=new C,Nl=new C,Qh=new C,Fl=new vn,_a=class extends Gt{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let i=Math.pow(10,4),r=Math.cos(ki*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),d={},f=[];for(let m=0;m<l;m+=3){a?(c[0]=a.getX(m),c[1]=a.getX(m+1),c[2]=a.getX(m+2)):(c[0]=m,c[1]=m+1,c[2]=m+2);let{a:_,b:g,c:p}=Fl;if(_.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),p.fromBufferAttribute(o,c[2]),Fl.getNormal(Qh),u[0]=`${Math.round(_.x*i)},${Math.round(_.y*i)},${Math.round(_.z*i)}`,u[1]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,u[2]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let y=0;y<3;y++){let v=(y+1)%3,x=u[y],A=u[v],T=Fl[h[y]],R=Fl[h[v]],I=`${x}_${A}`,b=`${A}_${x}`;b in d&&d[b]?(Qh.dot(d[b].normal)<=r&&(f.push(T.x,T.y,T.z),f.push(R.x,R.y,R.z)),d[b]=null):I in d||(d[I]={index0:c[y],index1:c[v],normal:Qh.clone()})}}for(let m in d)if(d[m]){let{index0:_,index1:g}=d[m];Ul.fromBufferAttribute(o,_),Nl.fromBufferAttribute(o,g),f.push(Ul.x,Ul.y,Ul.z),f.push(Nl.x,Nl.y,Nl.z)}this.setAttribute("position",new vt(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},Ke=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new Q:new C);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new C,i=[],r=[],a=[],o=new C,l=new Ot;for(let f=0;f<=t;f++){let m=f/t;i[f]=this.getTangentAt(m,new C)}r[0]=new C,a[0]=new C;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Nt(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(Nt(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],f*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Qi=class extends Ke{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Q){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},xa=class extends Qi{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function _d(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var Ol=new C,jh=new _d,tu=new _d,eu=new _d,va=class extends Ke{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new C){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(Ol.subVectors(i[0],i[1]).add(i[0]),c=Ol);let u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(Ol.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Ol),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),jh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,_,g),tu.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,_,g),eu.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(jh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),tu.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),eu.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(jh.calc(l),tu.calc(l),eu.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new C().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Cf(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function Ig(s,t){let e=1-s;return e*e*t}function Pg(s,t){return 2*(1-s)*s*t}function Lg(s,t){return s*s*t}function Yr(s,t,e,n){return Ig(s,t)+Pg(s,e)+Lg(s,n)}function Dg(s,t){let e=1-s;return e*e*e*t}function Ug(s,t){let e=1-s;return 3*e*e*s*t}function Ng(s,t){return 3*(1-s)*s*s*t}function Fg(s,t){return s*s*s*t}function Zr(s,t,e,n,i){return Dg(s,t)+Ug(s,e)+Ng(s,n)+Fg(s,i)}var er=class extends Ke{constructor(t=new Q,e=new Q,n=new Q,i=new Q){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new Q){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Zr(t,i.x,r.x,a.x,o.x),Zr(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ya=class extends Ke{constructor(t=new C,e=new C,n=new C,i=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new C){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Zr(t,i.x,r.x,a.x,o.x),Zr(t,i.y,r.y,a.y,o.y),Zr(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},nr=class extends Ke{constructor(t=new Q,e=new Q){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Q){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Q){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ma=class extends Ke{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ir=class extends Ke{constructor(t=new Q,e=new Q,n=new Q){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Q){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Yr(t,i.x,r.x,a.x),Yr(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},sr=class extends Ke{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Yr(t,i.x,r.x,a.x),Yr(t,i.y,r.y,a.y),Yr(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},rr=class extends Ke{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Q){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Cf(o,l.x,c.x,h.x,u.x),Cf(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new Q().fromArray(i))}return this}},uc=Object.freeze({__proto__:null,ArcCurve:xa,CatmullRomCurve3:va,CubicBezierCurve:er,CubicBezierCurve3:ya,EllipseCurve:Qi,LineCurve:nr,LineCurve3:Ma,QuadraticBezierCurve:ir,QuadraticBezierCurve3:sr,SplineCurve:rr}),Sa=class extends Ke{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new uc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new uc[i.type]().fromJSON(i))}return this}},ji=class extends Sa{constructor(t){super(),this.type="Path",this.currentPoint=new Q,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new nr(this.currentPoint.clone(),new Q(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let r=new ir(this.currentPoint.clone(),new Q(t,e),new Q(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){let o=new er(this.currentPoint.clone(),new Q(t,e),new Q(n,i),new Q(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new rr(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){let c=new Qi(t,e,n,i,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Ln=class extends ji{constructor(t){super(t),this.uuid=sn(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new ji().fromJSON(i))}return this}};function Og(s,t,e=2){let n=t&&t.length,i=n?t[0]*e:s.length,r=Hp(s,0,i,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=Hg(s,t,r,e)),s.length>80*e){o=1/0,l=1/0;let h=-1/0,u=-1/0;for(let d=e;d<i;d+=e){let f=s[d],m=s[d+1];f<o&&(o=f),m<l&&(l=m),f>h&&(h=f),m>u&&(u=m)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return ba(r,a,e,o,l,c,0),a}function Hp(s,t,e,n,i){let r;if(i===jg(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=Rf(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Rf(a/n|0,s[a],s[a+1],r);return r&&ar(r,r.next)&&(Ta(r),r=r.next),r}function ts(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(ar(e,e.next)||pe(e.prev,e,e.next)===0)){if(Ta(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ba(s,t,e,n,i,r,a){if(!s)return;!a&&r&&Yg(s,n,i,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?zg(s,n,i,r):Bg(s)){t.push(l.i,s.i,c.i),Ta(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=Vg(ts(s),t),ba(s,t,e,n,i,r,2)):a===2&&kg(s,t,e,n,i,r):ba(ts(s),t,e,n,i,r,1);break}}}function Bg(s){let t=s.prev,e=s,n=s.next;if(pe(t,e,n)>=0)return!1;let i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),u=Math.min(o,l,c),d=Math.max(i,r,a),f=Math.max(o,l,c),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Wr(i,o,r,l,a,c,m.x,m.y)&&pe(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function zg(s,t,e,n){let i=s.prev,r=s,a=s.next;if(pe(i,r,a)>=0)return!1;let o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=Math.min(o,l,c),m=Math.min(h,u,d),_=Math.max(o,l,c),g=Math.max(h,u,d),p=uu(f,m,t,e,n),y=uu(_,g,t,e,n),v=s.prevZ,x=s.nextZ;for(;v&&v.z>=p&&x&&x.z<=y;){if(v.x>=f&&v.x<=_&&v.y>=m&&v.y<=g&&v!==i&&v!==a&&Wr(o,h,l,u,c,d,v.x,v.y)&&pe(v.prev,v,v.next)>=0||(v=v.prevZ,x.x>=f&&x.x<=_&&x.y>=m&&x.y<=g&&x!==i&&x!==a&&Wr(o,h,l,u,c,d,x.x,x.y)&&pe(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;v&&v.z>=p;){if(v.x>=f&&v.x<=_&&v.y>=m&&v.y<=g&&v!==i&&v!==a&&Wr(o,h,l,u,c,d,v.x,v.y)&&pe(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;x&&x.z<=y;){if(x.x>=f&&x.x<=_&&x.y>=m&&x.y<=g&&x!==i&&x!==a&&Wr(o,h,l,u,c,d,x.x,x.y)&&pe(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Vg(s,t){let e=s;do{let n=e.prev,i=e.next.next;!ar(n,i)&&Wp(n,e,e.next,i)&&Ea(n,i)&&Ea(i,n)&&(t.push(n.i,e.i,i.i),Ta(e),Ta(e.next),e=s=i),e=e.next}while(e!==s);return ts(e)}function kg(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&$g(a,o)){let l=Xp(a,o);a=ts(a,a.next),l=ts(l,l.next),ba(a,t,e,n,i,r,0),ba(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function Hg(s,t,e,n){let i=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Hp(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Jg(c))}i.sort(Gg);for(let r=0;r<i.length;r++)e=Wg(i[r],e);return e}function Gg(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function Wg(s,t){let e=Xg(s,t);if(!e)return t;let n=Xp(e,s);return ts(n,n.next),ts(e,e.next)}function Xg(s,t){let e=t,n=s.x,i=s.y,r=-1/0,a;if(ar(s,e))return e;do{if(ar(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Gp(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){let u=Math.abs(i-e.y)/(n-e.x);Ea(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&qg(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function qg(s,t){return pe(s.prev,s,t.prev)<0&&pe(t.next,s,s.next)<0}function Yg(s,t,e,n){let i=s;do i.z===0&&(i.z=uu(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Zg(i)}function Zg(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function uu(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Jg(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Gp(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function Wr(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&Gp(s,t,e,n,i,r,a,o)}function $g(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Kg(s,t)&&(Ea(s,t)&&Ea(t,s)&&Qg(s,t)&&(pe(s.prev,s,t.prev)||pe(s,t.prev,t))||ar(s,t)&&pe(s.prev,s,s.next)>0&&pe(t.prev,t,t.next)>0)}function pe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function ar(s,t){return s.x===t.x&&s.y===t.y}function Wp(s,t,e,n){let i=zl(pe(s,t,e)),r=zl(pe(s,t,n)),a=zl(pe(e,n,s)),o=zl(pe(e,n,t));return!!(i!==r&&a!==o||i===0&&Bl(s,e,t)||r===0&&Bl(s,n,t)||a===0&&Bl(e,s,n)||o===0&&Bl(e,t,n))}function Bl(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function zl(s){return s>0?1:s<0?-1:0}function Kg(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Wp(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Ea(s,t){return pe(s.prev,s,s.next)<0?pe(s,t,s.next)>=0&&pe(s,s.prev,t)>=0:pe(s,t,s.prev)<0||pe(s,s.next,t)<0}function Qg(s,t){let e=s,n=!1,i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Xp(s,t){let e=du(s.i,s.x,s.y),n=du(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Rf(s,t,e,n){let i=du(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Ta(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function du(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function jg(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}var fu=class{static triangulate(t,e,n=2){return Og(t,e,n)}},dn=class s{static area(t){let e=t.length,n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let n=[],i=[],r=[];If(t),Pf(n,t);let a=t.length;e.forEach(If);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,Pf(n,e[l]);let o=fu.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function If(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Pf(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var Aa=class s extends Gt{constructor(t=new Ln([new Q(.5,.5),new Q(-.5,.5),new Q(-.5,-.5),new Q(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new vt(i,3)),this.setAttribute("uv",new vt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:f-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:t_,v,x=!1,A,T,R,I;p&&(v=p.getSpacedPoints(h),x=!0,d=!1,A=p.computeFrenetFrames(h,!1),T=new C,R=new C,I=new C),d||(g=0,f=0,m=0,_=0);let b=o.extractPoints(c),S=b.shape,L=b.holes;if(!dn.isClockWise(S)){S=S.reverse();for(let tt=0,$=L.length;tt<$;tt++){let J=L[tt];dn.isClockWise(J)&&(L[tt]=J.reverse())}}function z(tt){let J=10000000000000001e-36,Z=tt[0];for(let ct=1;ct<=tt.length;ct++){let it=ct%tt.length,ht=tt[it],kt=ht.x-Z.x,zt=ht.y-Z.y,w=kt*kt+zt*zt,M=Math.max(Math.abs(ht.x),Math.abs(ht.y),Math.abs(Z.x),Math.abs(Z.y)),O=J*M*M;if(w<=O){tt.splice(it,1),ct--;continue}Z=ht}}z(S),L.forEach(z);let G=L.length,q=S;for(let tt=0;tt<G;tt++){let $=L[tt];S=S.concat($)}function W(tt,$,J){return $||console.error("THREE.ExtrudeGeometry: vec does not exist"),tt.clone().addScaledVector($,J)}let nt=S.length;function H(tt,$,J){let Z,ct,it,ht=tt.x-$.x,kt=tt.y-$.y,zt=J.x-tt.x,w=J.y-tt.y,M=ht*ht+kt*kt,O=ht*w-kt*zt;if(Math.abs(O)>Number.EPSILON){let k=Math.sqrt(M),j=Math.sqrt(zt*zt+w*w),X=$.x-kt/k,Rt=$.y+ht/k,lt=J.x-w/j,At=J.y+zt/j,wt=((lt-X)*w-(At-Rt)*zt)/(ht*w-kt*zt);Z=X+ht*wt-tt.x,ct=Rt+kt*wt-tt.y;let st=Z*Z+ct*ct;if(st<=2)return new Q(Z,ct);it=Math.sqrt(st/2)}else{let k=!1;ht>Number.EPSILON?zt>Number.EPSILON&&(k=!0):ht<-Number.EPSILON?zt<-Number.EPSILON&&(k=!0):Math.sign(kt)===Math.sign(w)&&(k=!0),k?(Z=-kt,ct=ht,it=Math.sqrt(M)):(Z=ht,ct=kt,it=Math.sqrt(M/2))}return new Q(Z/it,ct/it)}let ut=[];for(let tt=0,$=q.length,J=$-1,Z=tt+1;tt<$;tt++,J++,Z++)J===$&&(J=0),Z===$&&(Z=0),ut[tt]=H(q[tt],q[J],q[Z]);let xt=[],St,Wt=ut.concat();for(let tt=0,$=G;tt<$;tt++){let J=L[tt];St=[];for(let Z=0,ct=J.length,it=ct-1,ht=Z+1;Z<ct;Z++,it++,ht++)it===ct&&(it=0),ht===ct&&(ht=0),St[Z]=H(J[Z],J[it],J[ht]);xt.push(St),Wt=Wt.concat(St)}let Kt;if(g===0)Kt=dn.triangulateShape(q,L);else{let tt=[],$=[];for(let J=0;J<g;J++){let Z=J/g,ct=f*Math.cos(Z*Math.PI/2),it=m*Math.sin(Z*Math.PI/2)+_;for(let ht=0,kt=q.length;ht<kt;ht++){let zt=W(q[ht],ut[ht],it);Pt(zt.x,zt.y,-ct),Z===0&&tt.push(zt)}for(let ht=0,kt=G;ht<kt;ht++){let zt=L[ht];St=xt[ht];let w=[];for(let M=0,O=zt.length;M<O;M++){let k=W(zt[M],St[M],it);Pt(k.x,k.y,-ct),Z===0&&w.push(k)}Z===0&&$.push(w)}}Kt=dn.triangulateShape(tt,$)}let ae=Kt.length,jt=m+_;for(let tt=0;tt<nt;tt++){let $=d?W(S[tt],Wt[tt],jt):S[tt];x?(R.copy(A.normals[0]).multiplyScalar($.x),T.copy(A.binormals[0]).multiplyScalar($.y),I.copy(v[0]).add(R).add(T),Pt(I.x,I.y,I.z)):Pt($.x,$.y,0)}for(let tt=1;tt<=h;tt++)for(let $=0;$<nt;$++){let J=d?W(S[$],Wt[$],jt):S[$];x?(R.copy(A.normals[tt]).multiplyScalar(J.x),T.copy(A.binormals[tt]).multiplyScalar(J.y),I.copy(v[tt]).add(R).add(T),Pt(I.x,I.y,I.z)):Pt(J.x,J.y,u/h*tt)}for(let tt=g-1;tt>=0;tt--){let $=tt/g,J=f*Math.cos($*Math.PI/2),Z=m*Math.sin($*Math.PI/2)+_;for(let ct=0,it=q.length;ct<it;ct++){let ht=W(q[ct],ut[ct],Z);Pt(ht.x,ht.y,u+J)}for(let ct=0,it=L.length;ct<it;ct++){let ht=L[ct];St=xt[ct];for(let kt=0,zt=ht.length;kt<zt;kt++){let w=W(ht[kt],St[kt],Z);x?Pt(w.x,w.y+v[h-1].y,v[h-1].x+J):Pt(w.x,w.y,u+J)}}}Y(),et();function Y(){let tt=i.length/3;if(d){let $=0,J=nt*$;for(let Z=0;Z<ae;Z++){let ct=Kt[Z];Tt(ct[2]+J,ct[1]+J,ct[0]+J)}$=h+g*2,J=nt*$;for(let Z=0;Z<ae;Z++){let ct=Kt[Z];Tt(ct[0]+J,ct[1]+J,ct[2]+J)}}else{for(let $=0;$<ae;$++){let J=Kt[$];Tt(J[2],J[1],J[0])}for(let $=0;$<ae;$++){let J=Kt[$];Tt(J[0]+nt*h,J[1]+nt*h,J[2]+nt*h)}}n.addGroup(tt,i.length/3-tt,0)}function et(){let tt=i.length/3,$=0;Mt(q,$),$+=q.length;for(let J=0,Z=L.length;J<Z;J++){let ct=L[J];Mt(ct,$),$+=ct.length}n.addGroup(tt,i.length/3-tt,1)}function Mt(tt,$){let J=tt.length;for(;--J>=0;){let Z=J,ct=J-1;ct<0&&(ct=tt.length-1);for(let it=0,ht=h+g*2;it<ht;it++){let kt=nt*it,zt=nt*(it+1),w=$+Z+kt,M=$+ct+kt,O=$+ct+zt,k=$+Z+zt;Zt(w,M,O,k)}}}function Pt(tt,$,J){l.push(tt),l.push($),l.push(J)}function Tt(tt,$,J){ce(tt),ce($),ce(J);let Z=i.length/3,ct=y.generateTopUV(n,i,Z-3,Z-2,Z-1);P(ct[0]),P(ct[1]),P(ct[2])}function Zt(tt,$,J,Z){ce(tt),ce($),ce(Z),ce($),ce(J),ce(Z);let ct=i.length/3,it=y.generateSideWallUV(n,i,ct-6,ct-3,ct-2,ct-1);P(it[0]),P(it[1]),P(it[3]),P(it[1]),P(it[2]),P(it[3])}function ce(tt){i.push(l[tt*3+0]),i.push(l[tt*3+1]),i.push(l[tt*3+2])}function P(tt){r.push(tt.x),r.push(tt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return e_(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new uc[i.type]().fromJSON(i)),new s(n,t.options)}},t_={generateTopUV:function(s,t,e,n,i){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new Q(r,a),new Q(o,l),new Q(c,h)]},generateSideWallUV:function(s,t,e,n,i,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[i*3],f=t[i*3+1],m=t[i*3+2],_=t[r*3],g=t[r*3+1],p=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new Q(a,1-l),new Q(c,1-u),new Q(d,1-m),new Q(_,1-p)]:[new Q(o,1-l),new Q(h,1-u),new Q(f,1-m),new Q(g,1-p)]}};function e_(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var wa=class s extends ei{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Ca=class s extends Gt{constructor(t=[new Q(0,-.5),new Q(.5,0),new Q(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Nt(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new C,d=new Q,f=new C,m=new C,_=new C,g=0,p=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,f.x=p*1,f.y=-g,f.z=p*0,_.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:l.push(_.x,_.y,_.z);break;default:g=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,f.x=p*1,f.y=-g,f.z=p*0,m.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),l.push(f.x,f.y,f.z),_.copy(m)}for(let y=0;y<=e;y++){let v=n+y*h*i,x=Math.sin(v),A=Math.cos(v);for(let T=0;T<=t.length-1;T++){u.x=t[T].x*x,u.y=t[T].y,u.z=t[T].x*A,a.push(u.x,u.y,u.z),d.x=y/e,d.y=T/(t.length-1),o.push(d.x,d.y);let R=l[3*T+0]*x,I=l[3*T+1],b=l[3*T+0]*A;c.push(R,I,b)}}for(let y=0;y<e;y++)for(let v=0;v<t.length-1;v++){let x=v+y*t.length,A=x,T=x+t.length,R=x+t.length+1,I=x+1;r.push(A,T,I),r.push(R,I,T)}this.setIndex(r),this.setAttribute("position",new vt(a,3)),this.setAttribute("uv",new vt(o,2)),this.setAttribute("normal",new vt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}},or=class s extends ei{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},es=class s extends Gt{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],m=[],_=[],g=[];for(let p=0;p<h;p++){let y=p*d-a;for(let v=0;v<c;v++){let x=v*u-r;m.push(x,-y,0),_.push(0,0,1),g.push(v/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){let v=y+c*p,x=y+c*(p+1),A=y+1+c*(p+1),T=y+1+c*p;f.push(v,x,T),f.push(x,A,T)}this.setIndex(f),this.setAttribute("position",new vt(m,3)),this.setAttribute("normal",new vt(_,3)),this.setAttribute("uv",new vt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},Ra=class s extends Gt{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);let o=[],l=[],c=[],h=[],u=t,d=(e-t)/i,f=new C,m=new Q;for(let _=0;_<=i;_++){for(let g=0;g<=n;g++){let p=r+g/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),m.x=(f.x/e+1)/2,m.y=(f.y/e+1)/2,h.push(m.x,m.y)}u+=d}for(let _=0;_<i;_++){let g=_*(n+1);for(let p=0;p<n;p++){let y=p+g,v=y,x=y+n+1,A=y+n+2,T=y+1;o.push(v,x,T),o.push(x,A,T)}}this.setIndex(o),this.setAttribute("position",new vt(l,3)),this.setAttribute("normal",new vt(c,3)),this.setAttribute("uv",new vt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Ia=class s extends Gt{constructor(t=new Ln([new Q(0,.5),new Q(-.5,-.5),new Q(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],i=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new vt(i,3)),this.setAttribute("normal",new vt(r,3)),this.setAttribute("uv",new vt(a,2));function c(h){let u=i.length/3,d=h.extractPoints(e),f=d.shape,m=d.holes;dn.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,p=m.length;g<p;g++){let y=m[g];dn.isClockWise(y)===!0&&(m[g]=y.reverse())}let _=dn.triangulateShape(f,m);for(let g=0,p=m.length;g<p;g++){let y=m[g];f=f.concat(y)}for(let g=0,p=f.length;g<p;g++){let y=f[g];i.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let g=0,p=_.length;g<p;g++){let y=_[g],v=y[0]+u,x=y[1]+u,A=y[2]+u;n.push(v,x,A),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return n_(e,t)}static fromJSON(t,e){let n=[];for(let i=0,r=t.shapes.length;i<r;i++){let a=e[t.shapes[i]];n.push(a)}return new s(n,t.curveSegments)}};function n_(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){let i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}var lr=class s extends Gt{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new C,d=new C,f=[],m=[],_=[],g=[];for(let p=0;p<=n;p++){let y=[],v=p/n,x=0;p===0&&a===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let A=0;A<=e;A++){let T=A/e;u.x=-t*Math.cos(i+T*r)*Math.sin(a+v*o),u.y=t*Math.cos(a+v*o),u.z=t*Math.sin(i+T*r)*Math.sin(a+v*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),g.push(T+x,1-v),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){let v=h[p][y+1],x=h[p][y],A=h[p+1][y],T=h[p+1][y+1];(p!==0||a>0)&&f.push(v,x,T),(p!==n-1||l<Math.PI)&&f.push(x,A,T)}this.setIndex(f),this.setAttribute("position",new vt(m,3)),this.setAttribute("normal",new vt(_,3)),this.setAttribute("uv",new vt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Pa=class s extends ei{constructor(t=1,e=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],i=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,i,t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},La=class s extends Gt{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);let a=[],o=[],l=[],c=[],h=new C,u=new C,d=new C;for(let f=0;f<=n;f++)for(let m=0;m<=i;m++){let _=m/i*r,g=f/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(m/i),c.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=i;m++){let _=(i+1)*f+m-1,g=(i+1)*(f-1)+m-1,p=(i+1)*(f-1)+m,y=(i+1)*f+m;a.push(_,g,y),a.push(g,p,y)}this.setIndex(a),this.setAttribute("position",new vt(o,3)),this.setAttribute("normal",new vt(l,3)),this.setAttribute("uv",new vt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}},Da=class s extends Gt{constructor(t=1,e=.4,n=64,i=8,r=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:n,radialSegments:i,p:r,q:a},n=Math.floor(n),i=Math.floor(i);let o=[],l=[],c=[],h=[],u=new C,d=new C,f=new C,m=new C,_=new C,g=new C,p=new C;for(let v=0;v<=n;++v){let x=v/n*r*Math.PI*2;y(x,r,a,t,f),y(x+.01,r,a,t,m),g.subVectors(m,f),p.addVectors(m,f),_.crossVectors(g,p),p.crossVectors(_,g),_.normalize(),p.normalize();for(let A=0;A<=i;++A){let T=A/i*Math.PI*2,R=-e*Math.cos(T),I=e*Math.sin(T);u.x=f.x+(R*p.x+I*_.x),u.y=f.y+(R*p.y+I*_.y),u.z=f.z+(R*p.z+I*_.z),l.push(u.x,u.y,u.z),d.subVectors(u,f).normalize(),c.push(d.x,d.y,d.z),h.push(v/n),h.push(A/i)}}for(let v=1;v<=n;v++)for(let x=1;x<=i;x++){let A=(i+1)*(v-1)+(x-1),T=(i+1)*v+(x-1),R=(i+1)*v+x,I=(i+1)*(v-1)+x;o.push(A,T,I),o.push(T,R,I)}this.setIndex(o),this.setAttribute("position",new vt(l,3)),this.setAttribute("normal",new vt(c,3)),this.setAttribute("uv",new vt(h,2));function y(v,x,A,T,R){let I=Math.cos(v),b=Math.sin(v),S=A/x*v,L=Math.cos(S);R.x=T*(2+L)*.5*I,R.y=T*(2+L)*b*.5,R.z=T*Math.sin(S)*.5}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},Ua=class s extends Gt{constructor(t=new sr(new C(-1,-1,0),new C(-1,1,0),new C(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new C,l=new C,c=new Q,h=new C,u=[],d=[],f=[],m=[];_(),this.setIndex(m),this.setAttribute("position",new vt(u,3)),this.setAttribute("normal",new vt(d,3)),this.setAttribute("uv",new vt(f,2));function _(){for(let v=0;v<e;v++)g(v);g(r===!1?e:0),y(),p()}function g(v){h=t.getPointAt(v/e,h);let x=a.normals[v],A=a.binormals[v];for(let T=0;T<=i;T++){let R=T/i*Math.PI*2,I=Math.sin(R),b=-Math.cos(R);l.x=b*x.x+I*A.x,l.y=b*x.y+I*A.y,l.z=b*x.z+I*A.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let v=1;v<=e;v++)for(let x=1;x<=i;x++){let A=(i+1)*(v-1)+(x-1),T=(i+1)*v+(x-1),R=(i+1)*v+x,I=(i+1)*(v-1)+x;m.push(A,T,I),m.push(T,R,I)}}function y(){for(let v=0;v<=e;v++)for(let x=0;x<=i;x++)c.x=v/e,c.y=x/i,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new uc[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Na=class extends Gt{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],n=new Set,i=new C,r=new C;if(t.index!==null){let a=t.attributes.position,o=t.index,l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let u=l[c],d=u.start,f=u.count;for(let m=d,_=d+f;m<_;m+=3)for(let g=0;g<3;g++){let p=o.getX(m+g),y=o.getX(m+(g+1)%3);i.fromBufferAttribute(a,p),r.fromBufferAttribute(a,y),Lf(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}}else{let a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,u=3*o+(c+1)%3;i.fromBufferAttribute(a,h),r.fromBufferAttribute(a,u),Lf(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}this.setAttribute("position",new vt(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function Lf(s,t,e){let n=`${s.x},${s.y},${s.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${s.x},${s.y},${s.z}`;return e.has(n)===!0||e.has(i)===!0?!1:(e.add(n),e.add(i),!0)}var Df=Object.freeze({__proto__:null,BoxGeometry:_i,CapsuleGeometry:pa,CircleGeometry:ma,ConeGeometry:tr,CylinderGeometry:js,DodecahedronGeometry:ga,EdgesGeometry:_a,ExtrudeGeometry:Aa,IcosahedronGeometry:wa,LatheGeometry:Ca,OctahedronGeometry:or,PlaneGeometry:es,PolyhedronGeometry:ei,RingGeometry:Ra,ShapeGeometry:Ia,SphereGeometry:lr,TetrahedronGeometry:Pa,TorusGeometry:La,TorusKnotGeometry:Da,TubeGeometry:Ua,WireframeGeometry:Na}),Fa=class extends Te{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new gt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}},Oa=class extends $e{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},cr=class extends Te{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new gt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new gt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ii,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Je,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ba=class extends cr{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Q(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Nt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new gt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new gt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new gt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},za=class extends Te{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new gt(16777215),this.specular=new gt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new gt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ii,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Je,this.combine=_r,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Va=class extends Te{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new gt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new gt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ii,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},ka=class extends Te{constructor(t){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ii,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(t)}copy(t){return super.copy(t),this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this}},Ha=class extends Te{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new gt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ii,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Je,this.combine=_r,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},hr=class extends Te{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=nd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ur=class extends Te{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Ga=class extends Te{constructor(t){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new gt(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ii,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={MATCAP:""},this.color.copy(t.color),this.matcap=t.matcap,this.map=t.map,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.flatShading=t.flatShading,this.fog=t.fog,this}},Wa=class extends Ie{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function Vi(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function qp(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Yp(s){function t(i,r){return s[i]-s[r]}let e=s.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function pu(s,t,e){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let o=e[r]*t;for(let l=0;l!==t;++l)i[a++]=s[o+l]}return i}function xd(s,t,e,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(t.push(r.time),e.push(...a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(t.push(r.time),a.toArray(e,e.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(t.push(r.time),e.push(a)),r=s[i++];while(r!==void 0)}function i_(s,t,e,n,i=30){let r=s.clone();r.name=t;let a=[];for(let l=0;l<r.tracks.length;++l){let c=r.tracks[l],h=c.getValueSize(),u=[],d=[];for(let f=0;f<c.times.length;++f){let m=c.times[f]*i;if(!(m<e||m>=n)){u.push(c.times[f]);for(let _=0;_<h;++_)d.push(c.values[f*h+_])}}u.length!==0&&(c.times=Vi(u,c.times.constructor),c.values=Vi(d,c.values.constructor),a.push(c))}r.tracks=a;let o=1/0;for(let l=0;l<r.tracks.length;++l)o>r.tracks[l].times[0]&&(o=r.tracks[l].times[0]);for(let l=0;l<r.tracks.length;++l)r.tracks[l].shift(-1*o);return r.resetDuration(),r}function s_(s,t=0,e=s,n=30){n<=0&&(n=30);let i=e.tracks.length,r=t/n;for(let a=0;a<i;++a){let o=e.tracks[a],l=o.ValueTypeName;if(l==="bool"||l==="string")continue;let c=s.tracks.find(function(p){return p.name===o.name&&p.ValueTypeName===l});if(c===void 0)continue;let h=0,u=o.getValueSize();o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(h=u/3);let d=0,f=c.getValueSize();c.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(d=f/3);let m=o.times.length-1,_;if(r<=o.times[0]){let p=h,y=u-h;_=o.values.slice(p,y)}else if(r>=o.times[m]){let p=m*u+h,y=p+u-h;_=o.values.slice(p,y)}else{let p=o.createInterpolant(),y=h,v=u-h;p.evaluate(r),_=p.resultBuffer.slice(y,v)}l==="quaternion"&&new Pe().fromArray(_).normalize().conjugate().toArray(_);let g=c.times.length;for(let p=0;p<g;++p){let y=p*f+d;if(l==="quaternion")Pe.multiplyQuaternionsFlat(c.values,y,_,0,c.values,y);else{let v=f-d*2;for(let x=0;x<v;++x)c.values[y+x]-=_[x]}}}return s.blendMode=ph,s}var dc=class{static convertArray(t,e){return Vi(t,e)}static isTypedArray(t){return qp(t)}static getKeyframeOrder(t){return Yp(t)}static sortedArray(t,e,n){return pu(t,e,n)}static flattenJSON(t,e,n,i){xd(t,e,n,i)}static subclip(t,e,n,i,r=30){return i_(t,e,n,i,r)}static makeClipAdditive(t,e=0,n=t,i=30){return s_(t,e,n,i)}},yi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Xa=class extends yi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:di,endingEnd:di}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case fi:r=t,o=2*e-n;break;case Vs:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case fi:a=t,l=2*n-e;break;case Vs:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-e)/(i-e),_=m*m,g=_*m,p=-d*g+2*d*_-d*m,y=(1+d)*g+(-1.5-2*d)*_+(-.5+d)*m+1,v=(-1-f)*g+(1.5+f)*_+.5*m,x=f*g-f*_;for(let A=0;A!==o;++A)r[A]=p*a[h+A]+y*a[c+A]+v*a[l+A]+x*a[u+A];return r}},dr=class extends yi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},qa=class extends yi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},We=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Vi(e,this.TimeBufferType),this.values=Vi(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Vi(t.times,Array),values:Vi(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new qa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new dr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Xa(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case zs:e=this.InterpolantFactoryMethodDiscrete;break;case Kr:e=this.InterpolantFactoryMethodLinear;break;case Xr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return zs;case this.InterpolantFactoryMethodLinear:return Kr;case this.InterpolantFactoryMethodSmooth:return Xr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&qp(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Xr,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let _=e[u+m];if(_!==e[d+m]||_!==e[f+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};We.prototype.ValueTypeName="";We.prototype.TimeBufferType=Float32Array;We.prototype.ValueBufferType=Float32Array;We.prototype.DefaultInterpolation=Kr;var Un=class extends We{constructor(t,e,n){super(t,e,n)}};Un.prototype.ValueTypeName="bool";Un.prototype.ValueBufferType=Array;Un.prototype.DefaultInterpolation=zs;Un.prototype.InterpolantFactoryMethodLinear=void 0;Un.prototype.InterpolantFactoryMethodSmooth=void 0;var fr=class extends We{constructor(t,e,n,i){super(t,e,n,i)}};fr.prototype.ValueTypeName="color";var Mi=class extends We{constructor(t,e,n,i){super(t,e,n,i)}};Mi.prototype.ValueTypeName="number";var Ya=class extends yi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)Pe.slerpFlat(r,0,a,c-o,a,c,l);return r}},Si=class extends We{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Ya(this.times,this.values,this.getValueSize(),t)}};Si.prototype.ValueTypeName="quaternion";Si.prototype.InterpolantFactoryMethodSmooth=void 0;var Nn=class extends We{constructor(t,e,n){super(t,e,n)}};Nn.prototype.ValueTypeName="string";Nn.prototype.ValueBufferType=Array;Nn.prototype.DefaultInterpolation=zs;Nn.prototype.InterpolantFactoryMethodLinear=void 0;Nn.prototype.InterpolantFactoryMethodSmooth=void 0;var bi=class extends We{constructor(t,e,n,i){super(t,e,n,i)}};bi.prototype.ValueTypeName="vector";var Ei=class{constructor(t="",e=-1,n=[],i=tl){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=sn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(a_(n[a]).scale(i));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r.userData=JSON.parse(t.userData||"{}"),r}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let r=0,a=n.length;r!==a;++r)e.push(We.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let r=e.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=Yp(l);l=pu(l,1,h),c=pu(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Mi(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=i[u];d||(i[u]=d=[]),d.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return a}static parseAnimation(t,e){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!t)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(u,d,f,m,_){if(f.length!==0){let g=[],p=[];xd(f,g,p,m),g.length!==0&&_.push(new u(d,g,p))}},i=[],r=t.name||"default",a=t.fps||30,o=t.blendMode,l=t.length||-1,c=t.hierarchy||[];for(let u=0;u<c.length;u++){let d=c[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let f={},m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let _=0;_<d[m].morphTargets.length;_++)f[d[m].morphTargets[_]]=-1;for(let _ in f){let g=[],p=[];for(let y=0;y!==d[m].morphTargets.length;++y){let v=d[m];g.push(v.time),p.push(v.morphTarget===_?1:0)}i.push(new Mi(".morphTargetInfluence["+_+"]",g,p))}l=f.length*a}else{let f=".bones["+e[u].name+"]";n(bi,f+".position",d,"pos",i),n(Si,f+".quaternion",d,"rot",i),n(bi,f+".scale",d,"scl",i)}}return i.length===0?null:new this(r,l,i,o)}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function r_(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Mi;case"vector":case"vector2":case"vector3":case"vector4":return bi;case"color":return fr;case"quaternion":return Si;case"bool":case"boolean":return Un;case"string":return Nn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function a_(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=r_(s.type);if(s.times===void 0){let e=[],n=[];xd(s.keys,e,n,"value"),s.times=e,s.values=n}return t.parse!==void 0?t.parse(s):new t(s.name,s.times,s.values,s.interpolation)}var Mn={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(this.files[s]=t)},get:function(s){if(this.enabled!==!1)return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}},pr=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},vd=new pr,Le=class{constructor(t){this.manager=t!==void 0?t:vd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Le.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yn={},mu=class extends Error{constructor(t,e){super(t),this.response=e}},fn=class extends Le{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=Mn.get(`file:${t}`);if(r!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0),r;if(Yn[t]!==void 0){Yn[t].push({onLoad:e,onProgress:n,onError:i});return}Yn[t]=[],Yn[t].push({onLoad:e,onProgress:n,onError:i});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Yn[t],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,_=0,g=new ReadableStream({start(p){y();function y(){u.read().then(({done:v,value:x})=>{if(v)p.close();else{_+=x.byteLength;let A=new ProgressEvent("progress",{lengthComputable:m,loaded:_,total:f});for(let T=0,R=h.length;T<R;T++){let I=h[T];I.onProgress&&I.onProgress(A)}p.enqueue(x),y()}},v=>{p.error(v)})}}});return new Response(g)}else throw new mu(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{Mn.add(`file:${t}`,c);let h=Yn[t];delete Yn[t];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Yn[t];if(h===void 0)throw this.manager.itemError(t),c;delete Yn[t];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},fc=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new fn(this.manager);a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):console.error(l),r.manager.itemError(t)}},n,i)}parse(t){let e=[];for(let n=0;n<t.length;n++){let i=Ei.parse(t[n]);e.push(i)}return e}},pc=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=this,a=[],o=new Ki,l=new fn(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(r.withCredentials);let c=0;function h(u){l.load(t[u],function(d){let f=r.parse(d,!0);a[u]={width:f.width,height:f.height,format:f.format,mipmaps:f.mipmaps},c+=1,c===6&&(f.mipmapCount===1&&(o.minFilter=Se),o.image=a,o.format=f.format,o.needsUpdate=!0,e&&e(o))},n,i)}if(Array.isArray(t))for(let u=0,d=t.length;u<d;++u)h(u);else l.load(t,function(u){let d=r.parse(u,!0);if(d.isCubemap){let f=d.mipmaps.length/d.mipmapCount;for(let m=0;m<f;m++){a[m]={mipmaps:[]};for(let _=0;_<d.mipmapCount;_++)a[m].mipmaps.push(d.mipmaps[m*d.mipmapCount+_]),a[m].format=d.format,a[m].width=d.width,a[m].height=d.height}o.image=a}else o.image.width=d.width,o.image.height=d.height,o.mipmaps=d.mipmaps;d.mipmapCount===1&&(o.minFilter=Se),o.format=d.format,o.needsUpdate=!0,e&&e(o)},n,i);return o}},Ls=new WeakMap,Ti=class extends Le{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=Mn.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let u=Ls.get(a);u===void 0&&(u=[],Ls.set(a,u)),u.push({onLoad:e,onError:i})}return a}let o=Gs("img");function l(){h(),e&&e(this);let u=Ls.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}Ls.delete(this),r.manager.itemEnd(t)}function c(u){h(),i&&i(u),Mn.remove(`image:${t}`);let d=Ls.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}Ls.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Mn.add(`image:${t}`,o),r.manager.itemStart(t),o.src=t,o}},mc=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=new xi;r.colorSpace=ke;let a=new Ti(this.manager);a.setCrossOrigin(this.crossOrigin),a.setPath(this.path);let o=0;function l(c){a.load(t[c],function(h){r.images[c]=h,o++,o===6&&(r.needsUpdate=!0,e&&e(r))},void 0,i)}for(let c=0;c<t.length;++c)l(c);return r}},gc=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new rn,o=new fn(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(t,function(l){let c;try{c=r.parse(l)}catch(h){if(i!==void 0)i(h);else{console.error(h);return}}c.image!==void 0?a.image=c.image:c.data!==void 0&&(a.image.width=c.width,a.image.height=c.height,a.image.data=c.data),a.wrapS=c.wrapS!==void 0?c.wrapS:nn,a.wrapT=c.wrapT!==void 0?c.wrapT:nn,a.magFilter=c.magFilter!==void 0?c.magFilter:Se,a.minFilter=c.minFilter!==void 0?c.minFilter:Se,a.anisotropy=c.anisotropy!==void 0?c.anisotropy:1,c.colorSpace!==void 0&&(a.colorSpace=c.colorSpace),c.flipY!==void 0&&(a.flipY=c.flipY),c.format!==void 0&&(a.format=c.format),c.type!==void 0&&(a.type=c.type),c.mipmaps!==void 0&&(a.mipmaps=c.mipmaps,a.minFilter=wn),c.mipmapCount===1&&(a.minFilter=Se),c.generateMipmaps!==void 0&&(a.generateMipmaps=c.generateMipmaps),a.needsUpdate=!0,e&&e(a,c)},n,i),a}},_c=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=new ve,a=new Ti(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},En=class extends ee{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new gt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Za=class extends En{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ee.DEFAULT_UP),this.updateMatrix(),this.groundColor=new gt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},nu=new Ot,Uf=new C,Nf=new C,Ja=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Q(512,512),this.mapType=pn,this.map=null,this.mapPass=null,this.matrix=new Ot,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ti,this._frameExtents=new Q(1,1),this._viewportCount=1,this._viewports=[new Qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Uf.setFromMatrixPosition(t.matrixWorld),e.position.copy(Uf),Nf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Nf),e.updateMatrixWorld(),nu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(nu,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(nu)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},gu=class extends Ja{constructor(){super(new Me(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Wi*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}},$a=class extends En{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(ee.DEFAULT_UP),this.updateMatrix(),this.target=new ee,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new gu}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Ff=new Ot,Hr=new C,iu=new C,_u=class extends Ja{constructor(){super(new Me(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Q(4,2),this._viewportCount=6,this._viewports=[new Qt(2,1,1,1),new Qt(0,1,1,1),new Qt(3,1,1,1),new Qt(1,1,1,1),new Qt(3,0,1,1),new Qt(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,i=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Hr.setFromMatrixPosition(t.matrixWorld),n.position.copy(Hr),iu.copy(n.position),iu.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(iu),n.updateMatrixWorld(),i.makeTranslation(-Hr.x,-Hr.y,-Hr.z),Ff.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ff,n.coordinateSystem,n.reversedDepth)}},Ka=class extends En{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new _u}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},ns=class extends Zi{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},xu=class extends Ja{constructor(){super(new ns(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Qa=class extends En{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ee.DEFAULT_UP),this.updateMatrix(),this.target=new ee,this.shadow=new xu}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},ja=class extends En{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}},to=class extends En{constructor(t,e,n=10,i=10){super(t,e),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=n,this.height=i}get power(){return this.intensity*this.width*this.height*Math.PI}set power(t){this.intensity=t/(this.width*this.height*Math.PI)}copy(t){return super.copy(t),this.width=t.width,this.height=t.height,this}toJSON(t){let e=super.toJSON(t);return e.object.width=this.width,e.object.height=this.height,e}},eo=class{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let t=0;t<9;t++)this.coefficients.push(new C)}set(t){for(let e=0;e<9;e++)this.coefficients[e].copy(t[e]);return this}zero(){for(let t=0;t<9;t++)this.coefficients[t].set(0,0,0);return this}getAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.282095),e.addScaledVector(a[1],.488603*i),e.addScaledVector(a[2],.488603*r),e.addScaledVector(a[3],.488603*n),e.addScaledVector(a[4],1.092548*(n*i)),e.addScaledVector(a[5],1.092548*(i*r)),e.addScaledVector(a[6],.315392*(3*r*r-1)),e.addScaledVector(a[7],1.092548*(n*r)),e.addScaledVector(a[8],.546274*(n*n-i*i)),e}getIrradianceAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.886227),e.addScaledVector(a[1],2*.511664*i),e.addScaledVector(a[2],2*.511664*r),e.addScaledVector(a[3],2*.511664*n),e.addScaledVector(a[4],2*.429043*n*i),e.addScaledVector(a[5],2*.429043*i*r),e.addScaledVector(a[6],.743125*r*r-.247708),e.addScaledVector(a[7],2*.429043*n*r),e.addScaledVector(a[8],.429043*(n*n-i*i)),e}add(t){for(let e=0;e<9;e++)this.coefficients[e].add(t.coefficients[e]);return this}addScaledSH(t,e){for(let n=0;n<9;n++)this.coefficients[n].addScaledVector(t.coefficients[n],e);return this}scale(t){for(let e=0;e<9;e++)this.coefficients[e].multiplyScalar(t);return this}lerp(t,e){for(let n=0;n<9;n++)this.coefficients[n].lerp(t.coefficients[n],e);return this}equals(t){for(let e=0;e<9;e++)if(!this.coefficients[e].equals(t.coefficients[e]))return!1;return!0}copy(t){return this.set(t.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(t,e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].fromArray(t,e+i*3);return this}toArray(t=[],e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].toArray(t,e+i*3);return t}static getBasisAt(t,e){let n=t.x,i=t.y,r=t.z;e[0]=.282095,e[1]=.488603*i,e[2]=.488603*r,e[3]=.488603*n,e[4]=1.092548*n*i,e[5]=1.092548*i*r,e[6]=.315392*(3*r*r-1),e[7]=1.092548*n*r,e[8]=.546274*(n*n-i*i)}},no=class extends En{constructor(t=new eo,e=1){super(void 0,e),this.isLightProbe=!0,this.sh=t}copy(t){return super.copy(t),this.sh.copy(t.sh),this}fromJSON(t){return this.intensity=t.intensity,this.sh.fromArray(t.sh),this}toJSON(t){let e=super.toJSON(t);return e.object.sh=this.sh.toArray(),e}},io=class s extends Le{constructor(t){super(t),this.textures={}}load(t,e,n,i){let r=this,a=new fn(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):console.error(l),r.manager.itemError(t)}},n,i)}parse(t){let e=this.textures;function n(r){return e[r]===void 0&&console.warn("THREE.MaterialLoader: Undefined texture",r),e[r]}let i=this.createMaterialFromType(t.type);if(t.uuid!==void 0&&(i.uuid=t.uuid),t.name!==void 0&&(i.name=t.name),t.color!==void 0&&i.color!==void 0&&i.color.setHex(t.color),t.roughness!==void 0&&(i.roughness=t.roughness),t.metalness!==void 0&&(i.metalness=t.metalness),t.sheen!==void 0&&(i.sheen=t.sheen),t.sheenColor!==void 0&&(i.sheenColor=new gt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(i.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&i.emissive!==void 0&&i.emissive.setHex(t.emissive),t.specular!==void 0&&i.specular!==void 0&&i.specular.setHex(t.specular),t.specularIntensity!==void 0&&(i.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&i.specularColor!==void 0&&i.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(i.shininess=t.shininess),t.clearcoat!==void 0&&(i.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(i.dispersion=t.dispersion),t.iridescence!==void 0&&(i.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(i.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(i.transmission=t.transmission),t.thickness!==void 0&&(i.thickness=t.thickness),t.attenuationDistance!==void 0&&(i.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&i.attenuationColor!==void 0&&i.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(i.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(i.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(i.fog=t.fog),t.flatShading!==void 0&&(i.flatShading=t.flatShading),t.blending!==void 0&&(i.blending=t.blending),t.combine!==void 0&&(i.combine=t.combine),t.side!==void 0&&(i.side=t.side),t.shadowSide!==void 0&&(i.shadowSide=t.shadowSide),t.opacity!==void 0&&(i.opacity=t.opacity),t.transparent!==void 0&&(i.transparent=t.transparent),t.alphaTest!==void 0&&(i.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(i.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(i.depthFunc=t.depthFunc),t.depthTest!==void 0&&(i.depthTest=t.depthTest),t.depthWrite!==void 0&&(i.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(i.colorWrite=t.colorWrite),t.blendSrc!==void 0&&(i.blendSrc=t.blendSrc),t.blendDst!==void 0&&(i.blendDst=t.blendDst),t.blendEquation!==void 0&&(i.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(i.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(i.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(i.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&i.blendColor!==void 0&&i.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(i.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(i.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(i.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(i.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(i.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(i.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(i.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(i.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(i.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(i.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(i.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(i.rotation=t.rotation),t.linewidth!==void 0&&(i.linewidth=t.linewidth),t.dashSize!==void 0&&(i.dashSize=t.dashSize),t.gapSize!==void 0&&(i.gapSize=t.gapSize),t.scale!==void 0&&(i.scale=t.scale),t.polygonOffset!==void 0&&(i.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(i.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(i.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(i.dithering=t.dithering),t.alphaToCoverage!==void 0&&(i.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(i.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(i.forceSinglePass=t.forceSinglePass),t.visible!==void 0&&(i.visible=t.visible),t.toneMapped!==void 0&&(i.toneMapped=t.toneMapped),t.userData!==void 0&&(i.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?i.vertexColors=t.vertexColors>0:i.vertexColors=t.vertexColors),t.uniforms!==void 0)for(let r in t.uniforms){let a=t.uniforms[r];switch(i.uniforms[r]={},a.type){case"t":i.uniforms[r].value=n(a.value);break;case"c":i.uniforms[r].value=new gt().setHex(a.value);break;case"v2":i.uniforms[r].value=new Q().fromArray(a.value);break;case"v3":i.uniforms[r].value=new C().fromArray(a.value);break;case"v4":i.uniforms[r].value=new Qt().fromArray(a.value);break;case"m3":i.uniforms[r].value=new Vt().fromArray(a.value);break;case"m4":i.uniforms[r].value=new Ot().fromArray(a.value);break;default:i.uniforms[r].value=a.value}}if(t.defines!==void 0&&(i.defines=t.defines),t.vertexShader!==void 0&&(i.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(i.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(i.glslVersion=t.glslVersion),t.extensions!==void 0)for(let r in t.extensions)i.extensions[r]=t.extensions[r];if(t.lights!==void 0&&(i.lights=t.lights),t.clipping!==void 0&&(i.clipping=t.clipping),t.size!==void 0&&(i.size=t.size),t.sizeAttenuation!==void 0&&(i.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(i.map=n(t.map)),t.matcap!==void 0&&(i.matcap=n(t.matcap)),t.alphaMap!==void 0&&(i.alphaMap=n(t.alphaMap)),t.bumpMap!==void 0&&(i.bumpMap=n(t.bumpMap)),t.bumpScale!==void 0&&(i.bumpScale=t.bumpScale),t.normalMap!==void 0&&(i.normalMap=n(t.normalMap)),t.normalMapType!==void 0&&(i.normalMapType=t.normalMapType),t.normalScale!==void 0){let r=t.normalScale;Array.isArray(r)===!1&&(r=[r,r]),i.normalScale=new Q().fromArray(r)}return t.displacementMap!==void 0&&(i.displacementMap=n(t.displacementMap)),t.displacementScale!==void 0&&(i.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(i.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(i.roughnessMap=n(t.roughnessMap)),t.metalnessMap!==void 0&&(i.metalnessMap=n(t.metalnessMap)),t.emissiveMap!==void 0&&(i.emissiveMap=n(t.emissiveMap)),t.emissiveIntensity!==void 0&&(i.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(i.specularMap=n(t.specularMap)),t.specularIntensityMap!==void 0&&(i.specularIntensityMap=n(t.specularIntensityMap)),t.specularColorMap!==void 0&&(i.specularColorMap=n(t.specularColorMap)),t.envMap!==void 0&&(i.envMap=n(t.envMap)),t.envMapRotation!==void 0&&i.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(i.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(i.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(i.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(i.lightMap=n(t.lightMap)),t.lightMapIntensity!==void 0&&(i.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(i.aoMap=n(t.aoMap)),t.aoMapIntensity!==void 0&&(i.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(i.gradientMap=n(t.gradientMap)),t.clearcoatMap!==void 0&&(i.clearcoatMap=n(t.clearcoatMap)),t.clearcoatRoughnessMap!==void 0&&(i.clearcoatRoughnessMap=n(t.clearcoatRoughnessMap)),t.clearcoatNormalMap!==void 0&&(i.clearcoatNormalMap=n(t.clearcoatNormalMap)),t.clearcoatNormalScale!==void 0&&(i.clearcoatNormalScale=new Q().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(i.iridescenceMap=n(t.iridescenceMap)),t.iridescenceThicknessMap!==void 0&&(i.iridescenceThicknessMap=n(t.iridescenceThicknessMap)),t.transmissionMap!==void 0&&(i.transmissionMap=n(t.transmissionMap)),t.thicknessMap!==void 0&&(i.thicknessMap=n(t.thicknessMap)),t.anisotropyMap!==void 0&&(i.anisotropyMap=n(t.anisotropyMap)),t.sheenColorMap!==void 0&&(i.sheenColorMap=n(t.sheenColorMap)),t.sheenRoughnessMap!==void 0&&(i.sheenRoughnessMap=n(t.sheenRoughnessMap)),i}setTextures(t){return this.textures=t,this}createMaterialFromType(t){return s.createMaterialFromType(t)}static createMaterialFromType(t){let e={ShadowMaterial:Fa,SpriteMaterial:Zs,RawShaderMaterial:Oa,ShaderMaterial:$e,PointsMaterial:$s,MeshPhysicalMaterial:Ba,MeshStandardMaterial:cr,MeshPhongMaterial:za,MeshToonMaterial:Va,MeshNormalMaterial:ka,MeshLambertMaterial:Ha,MeshDepthMaterial:hr,MeshDistanceMaterial:ur,MeshBasicMaterial:Sn,MeshMatcapMaterial:Ga,LineDashedMaterial:Wa,LineBasicMaterial:Ie,Material:Te};return new e[t]}},mr=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}},so=class extends Gt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},ro=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new fn(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):console.error(l),r.manager.itemError(t)}},n,i)}parse(t){let e={},n={};function i(f,m){if(e[m]!==void 0)return e[m];let g=f.interleavedBuffers[m],p=r(f,g.buffer),y=Ns(g.type,p),v=new $i(y,g.stride);return v.uuid=g.uuid,e[m]=v,v}function r(f,m){if(n[m]!==void 0)return n[m];let g=f.arrayBuffers[m],p=new Uint32Array(g).buffer;return n[m]=p,p}let a=t.isInstancedBufferGeometry?new so:new Gt,o=t.data.index;if(o!==void 0){let f=Ns(o.type,o.array);a.setIndex(new ne(f,1))}let l=t.data.attributes;for(let f in l){let m=l[f],_;if(m.isInterleavedBufferAttribute){let g=i(t.data,m.data);_=new vi(g,m.itemSize,m.offset,m.normalized)}else{let g=Ns(m.type,m.array),p=m.isInstancedBufferAttribute?jn:ne;_=new p(g,m.itemSize,m.normalized)}m.name!==void 0&&(_.name=m.name),m.usage!==void 0&&_.setUsage(m.usage),a.setAttribute(f,_)}let c=t.data.morphAttributes;if(c)for(let f in c){let m=c[f],_=[];for(let g=0,p=m.length;g<p;g++){let y=m[g],v;if(y.isInterleavedBufferAttribute){let x=i(t.data,y.data);v=new vi(x,y.itemSize,y.offset,y.normalized)}else{let x=Ns(y.type,y.array);v=new ne(x,y.itemSize,y.normalized)}y.name!==void 0&&(v.name=y.name),_.push(v)}a.morphAttributes[f]=_}t.data.morphTargetsRelative&&(a.morphTargetsRelative=!0);let u=t.data.groups||t.data.drawcalls||t.data.offsets;if(u!==void 0)for(let f=0,m=u.length;f!==m;++f){let _=u[f];a.addGroup(_.start,_.count,_.materialIndex)}let d=t.data.boundingSphere;return d!==void 0&&(a.boundingSphere=new be().fromJSON(d)),t.name&&(a.name=t.name),t.userData&&(a.userData=t.userData),a}},xc=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=this,a=this.path===""?mr.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||a;let o=new fn(this.manager);o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(t,function(l){let c=null;try{c=JSON.parse(l)}catch(u){i!==void 0&&i(u),console.error("THREE:ObjectLoader: Can't parse "+t+".",u.message);return}let h=c.metadata;if(h===void 0||h.type===void 0||h.type.toLowerCase()==="geometry"){i!==void 0&&i(new Error("THREE.ObjectLoader: Can't load "+t)),console.error("THREE.ObjectLoader: Can't load "+t);return}r.parse(c,e)},n,i)}async loadAsync(t,e){let n=this,i=this.path===""?mr.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||i;let r=new fn(this.manager);r.setPath(this.path),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials);let a=await r.loadAsync(t,e),o=JSON.parse(a),l=o.metadata;if(l===void 0||l.type===void 0||l.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+t);return await n.parseAsync(o)}parse(t,e){let n=this.parseAnimations(t.animations),i=this.parseShapes(t.shapes),r=this.parseGeometries(t.geometries,i),a=this.parseImages(t.images,function(){e!==void 0&&e(c)}),o=this.parseTextures(t.textures,a),l=this.parseMaterials(t.materials,o),c=this.parseObject(t.object,r,l,o,n),h=this.parseSkeletons(t.skeletons,c);if(this.bindSkeletons(c,h),this.bindLightTargets(c),e!==void 0){let u=!1;for(let d in a)if(a[d].data instanceof HTMLImageElement){u=!0;break}u===!1&&e(c)}return c}async parseAsync(t){let e=this.parseAnimations(t.animations),n=this.parseShapes(t.shapes),i=this.parseGeometries(t.geometries,n),r=await this.parseImagesAsync(t.images),a=this.parseTextures(t.textures,r),o=this.parseMaterials(t.materials,a),l=this.parseObject(t.object,i,o,a,e),c=this.parseSkeletons(t.skeletons,l);return this.bindSkeletons(l,c),this.bindLightTargets(l),l}parseShapes(t){let e={};if(t!==void 0)for(let n=0,i=t.length;n<i;n++){let r=new Ln().fromJSON(t[n]);e[r.uuid]=r}return e}parseSkeletons(t,e){let n={},i={};if(e.traverse(function(r){r.isBone&&(i[r.uuid]=r)}),t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=new oa().fromJSON(t[r],i);n[o.uuid]=o}return n}parseGeometries(t,e){let n={};if(t!==void 0){let i=new ro;for(let r=0,a=t.length;r<a;r++){let o,l=t[r];switch(l.type){case"BufferGeometry":case"InstancedBufferGeometry":o=i.parse(l);break;default:l.type in Df?o=Df[l.type].fromJSON(l,e):console.warn(`THREE.ObjectLoader: Unsupported geometry type "${l.type}"`)}o.uuid=l.uuid,l.name!==void 0&&(o.name=l.name),l.userData!==void 0&&(o.userData=l.userData),n[l.uuid]=o}}return n}parseMaterials(t,e){let n={},i={};if(t!==void 0){let r=new io;r.setTextures(e);for(let a=0,o=t.length;a<o;a++){let l=t[a];n[l.uuid]===void 0&&(n[l.uuid]=r.parse(l)),i[l.uuid]=n[l.uuid]}}return i}parseAnimations(t){let e={};if(t!==void 0)for(let n=0;n<t.length;n++){let i=t[n],r=Ei.parse(i);e[r.uuid]=r}return e}parseImages(t,e){let n=this,i={},r;function a(l){return n.manager.itemStart(l),r.load(l,function(){n.manager.itemEnd(l)},void 0,function(){n.manager.itemError(l),n.manager.itemEnd(l)})}function o(l){if(typeof l=="string"){let c=l,h=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(c)?c:n.resourcePath+c;return a(h)}else return l.data?{data:Ns(l.type,l.data),width:l.width,height:l.height}:null}if(t!==void 0&&t.length>0){let l=new pr(e);r=new Ti(l),r.setCrossOrigin(this.crossOrigin);for(let c=0,h=t.length;c<h;c++){let u=t[c],d=u.url;if(Array.isArray(d)){let f=[];for(let m=0,_=d.length;m<_;m++){let g=d[m],p=o(g);p!==null&&(p instanceof HTMLImageElement?f.push(p):f.push(new rn(p.data,p.width,p.height)))}i[u.uuid]=new yn(f)}else{let f=o(u.url);i[u.uuid]=new yn(f)}}}return i}async parseImagesAsync(t){let e=this,n={},i;async function r(a){if(typeof a=="string"){let o=a,l=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(o)?o:e.resourcePath+o;return await i.loadAsync(l)}else return a.data?{data:Ns(a.type,a.data),width:a.width,height:a.height}:null}if(t!==void 0&&t.length>0){i=new Ti(this.manager),i.setCrossOrigin(this.crossOrigin);for(let a=0,o=t.length;a<o;a++){let l=t[a],c=l.url;if(Array.isArray(c)){let h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u],m=await r(f);m!==null&&(m instanceof HTMLImageElement?h.push(m):h.push(new rn(m.data,m.width,m.height)))}n[l.uuid]=new yn(h)}else{let h=await r(l.url);n[l.uuid]=new yn(h)}}}return n}parseTextures(t,e){function n(r,a){return typeof r=="number"?r:(console.warn("THREE.ObjectLoader.parseTexture: Constant should be in numeric form.",r),a[r])}let i={};if(t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=t[r];o.image===void 0&&console.warn('THREE.ObjectLoader: No "image" specified for',o.uuid),e[o.image]===void 0&&console.warn("THREE.ObjectLoader: Undefined image",o.image);let l=e[o.image],c=l.data,h;Array.isArray(c)?(h=new xi,c.length===6&&(h.needsUpdate=!0)):(c&&c.data?h=new rn:h=new ve,c&&(h.needsUpdate=!0)),h.source=l,h.uuid=o.uuid,o.name!==void 0&&(h.name=o.name),o.mapping!==void 0&&(h.mapping=n(o.mapping,o_)),o.channel!==void 0&&(h.channel=o.channel),o.offset!==void 0&&h.offset.fromArray(o.offset),o.repeat!==void 0&&h.repeat.fromArray(o.repeat),o.center!==void 0&&h.center.fromArray(o.center),o.rotation!==void 0&&(h.rotation=o.rotation),o.wrap!==void 0&&(h.wrapS=n(o.wrap[0],Of),h.wrapT=n(o.wrap[1],Of)),o.format!==void 0&&(h.format=o.format),o.internalFormat!==void 0&&(h.internalFormat=o.internalFormat),o.type!==void 0&&(h.type=o.type),o.colorSpace!==void 0&&(h.colorSpace=o.colorSpace),o.minFilter!==void 0&&(h.minFilter=n(o.minFilter,Bf)),o.magFilter!==void 0&&(h.magFilter=n(o.magFilter,Bf)),o.anisotropy!==void 0&&(h.anisotropy=o.anisotropy),o.flipY!==void 0&&(h.flipY=o.flipY),o.generateMipmaps!==void 0&&(h.generateMipmaps=o.generateMipmaps),o.premultiplyAlpha!==void 0&&(h.premultiplyAlpha=o.premultiplyAlpha),o.unpackAlignment!==void 0&&(h.unpackAlignment=o.unpackAlignment),o.compareFunction!==void 0&&(h.compareFunction=o.compareFunction),o.userData!==void 0&&(h.userData=o.userData),i[o.uuid]=h}return i}parseObject(t,e,n,i,r){let a;function o(d){return e[d]===void 0&&console.warn("THREE.ObjectLoader: Undefined geometry",d),e[d]}function l(d){if(d!==void 0){if(Array.isArray(d)){let f=[];for(let m=0,_=d.length;m<_;m++){let g=d[m];n[g]===void 0&&console.warn("THREE.ObjectLoader: Undefined material",g),f.push(n[g])}return f}return n[d]===void 0&&console.warn("THREE.ObjectLoader: Undefined material",d),n[d]}}function c(d){return i[d]===void 0&&console.warn("THREE.ObjectLoader: Undefined texture",d),i[d]}let h,u;switch(t.type){case"Scene":a=new ia,t.background!==void 0&&(Number.isInteger(t.background)?a.background=new gt(t.background):a.background=c(t.background)),t.environment!==void 0&&(a.environment=c(t.environment)),t.fog!==void 0&&(t.fog.type==="Fog"?a.fog=new na(t.fog.color,t.fog.near,t.fog.far):t.fog.type==="FogExp2"&&(a.fog=new ea(t.fog.color,t.fog.density)),t.fog.name!==""&&(a.fog.name=t.fog.name)),t.backgroundBlurriness!==void 0&&(a.backgroundBlurriness=t.backgroundBlurriness),t.backgroundIntensity!==void 0&&(a.backgroundIntensity=t.backgroundIntensity),t.backgroundRotation!==void 0&&a.backgroundRotation.fromArray(t.backgroundRotation),t.environmentIntensity!==void 0&&(a.environmentIntensity=t.environmentIntensity),t.environmentRotation!==void 0&&a.environmentRotation.fromArray(t.environmentRotation);break;case"PerspectiveCamera":a=new Me(t.fov,t.aspect,t.near,t.far),t.focus!==void 0&&(a.focus=t.focus),t.zoom!==void 0&&(a.zoom=t.zoom),t.filmGauge!==void 0&&(a.filmGauge=t.filmGauge),t.filmOffset!==void 0&&(a.filmOffset=t.filmOffset),t.view!==void 0&&(a.view=Object.assign({},t.view));break;case"OrthographicCamera":a=new ns(t.left,t.right,t.top,t.bottom,t.near,t.far),t.zoom!==void 0&&(a.zoom=t.zoom),t.view!==void 0&&(a.view=Object.assign({},t.view));break;case"AmbientLight":a=new ja(t.color,t.intensity);break;case"DirectionalLight":a=new Qa(t.color,t.intensity),a.target=t.target||"";break;case"PointLight":a=new Ka(t.color,t.intensity,t.distance,t.decay);break;case"RectAreaLight":a=new to(t.color,t.intensity,t.width,t.height);break;case"SpotLight":a=new $a(t.color,t.intensity,t.distance,t.angle,t.penumbra,t.decay),a.target=t.target||"";break;case"HemisphereLight":a=new Za(t.color,t.groundColor,t.intensity);break;case"LightProbe":a=new no().fromJSON(t);break;case"SkinnedMesh":h=o(t.geometry),u=l(t.material),a=new aa(h,u),t.bindMode!==void 0&&(a.bindMode=t.bindMode),t.bindMatrix!==void 0&&a.bindMatrix.fromArray(t.bindMatrix),t.skeleton!==void 0&&(a.skeleton=t.skeleton);break;case"Mesh":h=o(t.geometry),u=l(t.material),a=new me(h,u);break;case"InstancedMesh":h=o(t.geometry),u=l(t.material);let d=t.count,f=t.instanceMatrix,m=t.instanceColor;a=new la(h,u,d),a.instanceMatrix=new jn(new Float32Array(f.array),16),m!==void 0&&(a.instanceColor=new jn(new Float32Array(m.array),m.itemSize));break;case"BatchedMesh":h=o(t.geometry),u=l(t.material),a=new ha(t.maxInstanceCount,t.maxVertexCount,t.maxIndexCount,u),a.geometry=h,a.perObjectFrustumCulled=t.perObjectFrustumCulled,a.sortObjects=t.sortObjects,a._drawRanges=t.drawRanges,a._reservedRanges=t.reservedRanges,a._geometryInfo=t.geometryInfo.map(_=>{let g=null,p=null;return _.boundingBox!==void 0&&(g=new Ee().fromJSON(_.boundingBox)),_.boundingSphere!==void 0&&(p=new be().fromJSON(_.boundingSphere)),{..._,boundingBox:g,boundingSphere:p}}),a._instanceInfo=t.instanceInfo,a._availableInstanceIds=t._availableInstanceIds,a._availableGeometryIds=t._availableGeometryIds,a._nextIndexStart=t.nextIndexStart,a._nextVertexStart=t.nextVertexStart,a._geometryCount=t.geometryCount,a._maxInstanceCount=t.maxInstanceCount,a._maxVertexCount=t.maxVertexCount,a._maxIndexCount=t.maxIndexCount,a._geometryInitialized=t.geometryInitialized,a._matricesTexture=c(t.matricesTexture.uuid),a._indirectTexture=c(t.indirectTexture.uuid),t.colorsTexture!==void 0&&(a._colorsTexture=c(t.colorsTexture.uuid)),t.boundingSphere!==void 0&&(a.boundingSphere=new be().fromJSON(t.boundingSphere)),t.boundingBox!==void 0&&(a.boundingBox=new Ee().fromJSON(t.boundingBox));break;case"LOD":a=new ra;break;case"Line":a=new bn(o(t.geometry),l(t.material));break;case"LineLoop":a=new ua(o(t.geometry),l(t.material));break;case"LineSegments":a=new ln(o(t.geometry),l(t.material));break;case"PointCloud":case"Points":a=new da(o(t.geometry),l(t.material));break;case"Sprite":a=new sa(l(t.material));break;case"Group":a=new Jn;break;case"Bone":a=new Js;break;default:a=new ee}if(a.uuid=t.uuid,t.name!==void 0&&(a.name=t.name),t.matrix!==void 0?(a.matrix.fromArray(t.matrix),t.matrixAutoUpdate!==void 0&&(a.matrixAutoUpdate=t.matrixAutoUpdate),a.matrixAutoUpdate&&a.matrix.decompose(a.position,a.quaternion,a.scale)):(t.position!==void 0&&a.position.fromArray(t.position),t.rotation!==void 0&&a.rotation.fromArray(t.rotation),t.quaternion!==void 0&&a.quaternion.fromArray(t.quaternion),t.scale!==void 0&&a.scale.fromArray(t.scale)),t.up!==void 0&&a.up.fromArray(t.up),t.castShadow!==void 0&&(a.castShadow=t.castShadow),t.receiveShadow!==void 0&&(a.receiveShadow=t.receiveShadow),t.shadow&&(t.shadow.intensity!==void 0&&(a.shadow.intensity=t.shadow.intensity),t.shadow.bias!==void 0&&(a.shadow.bias=t.shadow.bias),t.shadow.normalBias!==void 0&&(a.shadow.normalBias=t.shadow.normalBias),t.shadow.radius!==void 0&&(a.shadow.radius=t.shadow.radius),t.shadow.mapSize!==void 0&&a.shadow.mapSize.fromArray(t.shadow.mapSize),t.shadow.camera!==void 0&&(a.shadow.camera=this.parseObject(t.shadow.camera))),t.visible!==void 0&&(a.visible=t.visible),t.frustumCulled!==void 0&&(a.frustumCulled=t.frustumCulled),t.renderOrder!==void 0&&(a.renderOrder=t.renderOrder),t.userData!==void 0&&(a.userData=t.userData),t.layers!==void 0&&(a.layers.mask=t.layers),t.children!==void 0){let d=t.children;for(let f=0;f<d.length;f++)a.add(this.parseObject(d[f],e,n,i,r))}if(t.animations!==void 0){let d=t.animations;for(let f=0;f<d.length;f++){let m=d[f];a.animations.push(r[m])}}if(t.type==="LOD"){t.autoUpdate!==void 0&&(a.autoUpdate=t.autoUpdate);let d=t.levels;for(let f=0;f<d.length;f++){let m=d[f],_=a.getObjectByProperty("uuid",m.object);_!==void 0&&a.addLevel(_,m.distance,m.hysteresis)}}return a}bindSkeletons(t,e){Object.keys(e).length!==0&&t.traverse(function(n){if(n.isSkinnedMesh===!0&&n.skeleton!==void 0){let i=e[n.skeleton];i===void 0?console.warn("THREE.ObjectLoader: No skeleton found with UUID:",n.skeleton):n.bind(i,n.bindMatrix)}})}bindLightTargets(t){t.traverse(function(e){if(e.isDirectionalLight||e.isSpotLight){let n=e.target,i=t.getObjectByProperty("uuid",n);i!==void 0?e.target=i:e.target=new ee}})}},o_={UVMapping:vo,CubeReflectionMapping:Bn,CubeRefractionMapping:ni,EquirectangularReflectionMapping:xr,EquirectangularRefractionMapping:vr,CubeUVReflectionMapping:is},Of={RepeatWrapping:Os,ClampToEdgeWrapping:nn,MirroredRepeatWrapping:Bs},Bf={NearestFilter:Re,NearestMipmapNearestFilter:ah,NearestMipmapLinearFilter:ss,LinearFilter:Se,LinearMipmapNearestFilter:yr,LinearMipmapLinearFilter:wn},su=new WeakMap,vc=class extends Le{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=Mn.get(`image-bitmap:${t}`);if(a!==void 0){if(r.manager.itemStart(t),a.then){a.then(c=>{if(su.has(a)===!0)i&&i(su.get(a)),r.manager.itemError(t),r.manager.itemEnd(t);else return e&&e(c),r.manager.itemEnd(t),c});return}return setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Mn.add(`image-bitmap:${t}`,c),e&&e(c),r.manager.itemEnd(t),c}).catch(function(c){i&&i(c),su.set(l,c),Mn.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});Mn.add(`image-bitmap:${t}`,l),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Vl,gr=class{static getContext(){return Vl===void 0&&(Vl=new(window.AudioContext||window.webkitAudioContext)),Vl}static setContext(t){Vl=t}},yc=class extends Le{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new fn(this.manager);a.setResponseType("arraybuffer"),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(l){try{let c=l.slice(0);gr.getContext().decodeAudioData(c,function(u){e(u)}).catch(o)}catch(c){o(c)}},n,i);function o(l){i?i(l):console.error(l),r.manager.itemError(t)}}},zf=new Ot,Vf=new Ot,Ui=new Ot,Mc=class{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new Me,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new Me,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(t){let e=this._cache;if(e.focus!==t.focus||e.fov!==t.fov||e.aspect!==t.aspect*this.aspect||e.near!==t.near||e.far!==t.far||e.zoom!==t.zoom||e.eyeSep!==this.eyeSep){e.focus=t.focus,e.fov=t.fov,e.aspect=t.aspect*this.aspect,e.near=t.near,e.far=t.far,e.zoom=t.zoom,e.eyeSep=this.eyeSep,Ui.copy(t.projectionMatrix);let i=e.eyeSep/2,r=i*e.near/e.focus,a=e.near*Math.tan(ki*e.fov*.5)/e.zoom,o,l;Vf.elements[12]=-i,zf.elements[12]=i,o=-a*e.aspect+r,l=a*e.aspect+r,Ui.elements[0]=2*e.near/(l-o),Ui.elements[8]=(l+o)/(l-o),this.cameraL.projectionMatrix.copy(Ui),o=-a*e.aspect-r,l=a*e.aspect-r,Ui.elements[0]=2*e.near/(l-o),Ui.elements[8]=(l+o)/(l-o),this.cameraR.projectionMatrix.copy(Ui)}this.cameraL.matrixWorld.copy(t.matrixWorld).multiply(Vf),this.cameraR.matrixWorld.copy(t.matrixWorld).multiply(zf)}},ao=class extends Me{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}},oo=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=performance.now();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}},Ni=new C,ru=new Pe,l_=new C,Fi=new C,Oi=new C,Sc=class extends ee{constructor(){super(),this.type="AudioListener",this.context=gr.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._clock=new oo}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(t){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=t,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}updateMatrixWorld(t){super.updateMatrixWorld(t);let e=this.context.listener;if(this.timeDelta=this._clock.getDelta(),this.matrixWorld.decompose(Ni,ru,l_),Fi.set(0,0,-1).applyQuaternion(ru),Oi.set(0,1,0).applyQuaternion(ru),e.positionX){let n=this.context.currentTime+this.timeDelta;e.positionX.linearRampToValueAtTime(Ni.x,n),e.positionY.linearRampToValueAtTime(Ni.y,n),e.positionZ.linearRampToValueAtTime(Ni.z,n),e.forwardX.linearRampToValueAtTime(Fi.x,n),e.forwardY.linearRampToValueAtTime(Fi.y,n),e.forwardZ.linearRampToValueAtTime(Fi.z,n),e.upX.linearRampToValueAtTime(Oi.x,n),e.upY.linearRampToValueAtTime(Oi.y,n),e.upZ.linearRampToValueAtTime(Oi.z,n)}else e.setPosition(Ni.x,Ni.y,Ni.z),e.setOrientation(Fi.x,Fi.y,Fi.z,Oi.x,Oi.y,Oi.z)}},lo=class extends ee{constructor(t){super(),this.type="Audio",this.listener=t,this.context=t.context,this.gain=this.context.createGain(),this.gain.connect(t.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(t){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=t,this.connect(),this}setMediaElementSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(t),this.connect(),this}setMediaStreamSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(t),this.connect(),this}setBuffer(t){return this.buffer=t,this.sourceType="buffer",this.autoplay&&this.play(),this}play(t=0){if(this.isPlaying===!0){console.warn("THREE.Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+t;let e=this.context.createBufferSource();return e.buffer=this.buffer,e.loop=this.loop,e.loopStart=this.loopStart,e.loopEnd=this.loopEnd,e.onended=this.onEnded.bind(this),e.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=e,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(t=0){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+t),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].connect(this.filters[t]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].disconnect(this.filters[t]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(t){return t||(t=[]),this._connected===!0?(this.disconnect(),this.filters=t.slice(),this.connect()):this.filters=t.slice(),this}setDetune(t){return this.detune=t,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(t){return this.setFilters(t?[t]:[])}setPlaybackRate(t){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this.playbackRate=t,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(console.warn("THREE.Audio: this Audio has no playback control."),!1):this.loop}setLoop(t){if(this.hasPlaybackControl===!1){console.warn("THREE.Audio: this Audio has no playback control.");return}return this.loop=t,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(t){return this.loopStart=t,this}setLoopEnd(t){return this.loopEnd=t,this}getVolume(){return this.gain.gain.value}setVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}copy(t,e){return super.copy(t,e),t.sourceType!=="buffer"?(console.warn("THREE.Audio: Audio source type cannot be copied."),this):(this.autoplay=t.autoplay,this.buffer=t.buffer,this.detune=t.detune,this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this.offset=t.offset,this.duration=t.duration,this.playbackRate=t.playbackRate,this.hasPlaybackControl=t.hasPlaybackControl,this.sourceType=t.sourceType,this.filters=t.filters.slice(),this)}clone(t){return new this.constructor(this.listener).copy(this,t)}},Bi=new C,kf=new Pe,c_=new C,zi=new C,bc=class extends lo{constructor(t){super(t),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){return super.connect(),this.panner.connect(this.gain),this}disconnect(){return super.disconnect(),this.panner.disconnect(this.gain),this}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(t){return this.panner.refDistance=t,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(t){return this.panner.rolloffFactor=t,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(t){return this.panner.distanceModel=t,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(t){return this.panner.maxDistance=t,this}setDirectionalCone(t,e,n){return this.panner.coneInnerAngle=t,this.panner.coneOuterAngle=e,this.panner.coneOuterGain=n,this}updateMatrixWorld(t){if(super.updateMatrixWorld(t),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(Bi,kf,c_),zi.set(0,0,1).applyQuaternion(kf);let e=this.panner;if(e.positionX){let n=this.context.currentTime+this.listener.timeDelta;e.positionX.linearRampToValueAtTime(Bi.x,n),e.positionY.linearRampToValueAtTime(Bi.y,n),e.positionZ.linearRampToValueAtTime(Bi.z,n),e.orientationX.linearRampToValueAtTime(zi.x,n),e.orientationY.linearRampToValueAtTime(zi.y,n),e.orientationZ.linearRampToValueAtTime(zi.z,n)}else e.setPosition(Bi.x,Bi.y,Bi.z),e.setOrientation(zi.x,zi.y,zi.z)}},Ec=class{constructor(t,e=2048){this.analyser=t.context.createAnalyser(),this.analyser.fftSize=e,this.data=new Uint8Array(this.analyser.frequencyBinCount),t.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let t=0,e=this.getFrequencyData();for(let n=0;n<e.length;n++)t+=e[n];return t/e.length}},co=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,r,a;switch(e){case"quaternion":i=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,r=t*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[r+o]=n[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(n,r,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=e*this._origIndex;this._mixBufferRegion(n,i,l,1-r,e)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let r=n,a=i;r!==a;++r)e[r]=e[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,r){if(i>=.5)for(let a=0;a!==r;++a)t[e+a]=t[n+a]}_slerp(t,e,n,i){Pe.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,r){let a=this._workIndex*r;Pe.multiplyQuaternionsFlat(t,a,t,e,t,n),Pe.slerpFlat(t,e,t,e,t,a,i)}_lerp(t,e,n,i,r){let a=1-i;for(let o=0;o!==r;++o){let l=e+o;t[l]=t[l]*a+t[n+o]*i}}_lerpAdditive(t,e,n,i,r){for(let a=0;a!==r;++a){let o=e+a;t[o]=t[o]+t[n+a]*i}}},yd="\\[\\]\\.:\\/",h_=new RegExp("["+yd+"]","g"),Md="[^"+yd+"]",u_="[^"+yd.replace("\\.","")+"]",d_=/((?:WC+[\/:])*)/.source.replace("WC",Md),f_=/(WCOD+)?/.source.replace("WCOD",u_),p_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Md),m_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Md),g_=new RegExp("^"+d_+f_+p_+m_+"$"),__=["material","materials","bones","map"],vu=class{constructor(t,e,n){let i=n||se.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},se=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(h_,"")}static parseTrackName(t){let e=g_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);__.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};se.Composite=vu;se.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};se.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};se.prototype.GetterByBindingType=[se.prototype._getValue_direct,se.prototype._getValue_array,se.prototype._getValue_arrayElement,se.prototype._getValue_toArray];se.prototype.SetterByBindingTypeAndVersioning=[[se.prototype._setValue_direct,se.prototype._setValue_direct_setNeedsUpdate,se.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[se.prototype._setValue_array,se.prototype._setValue_array_setNeedsUpdate,se.prototype._setValue_array_setMatrixWorldNeedsUpdate],[se.prototype._setValue_arrayElement,se.prototype._setValue_arrayElement_setNeedsUpdate,se.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[se.prototype._setValue_fromArray,se.prototype._setValue_fromArray_setNeedsUpdate,se.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Tc=class{constructor(){this.isAnimationObjectGroup=!0,this.uuid=sn(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;let t={};this._indicesByUUID=t;for(let n=0,i=arguments.length;n!==i;++n)t[arguments[n].uuid]=n;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};let e=this;this.stats={objects:{get total(){return e._objects.length},get inUse(){return this.total-e.nCachedObjects_}},get bindingsPerObject(){return e._bindings.length}}}add(){let t=this._objects,e=this._indicesByUUID,n=this._paths,i=this._parsedPaths,r=this._bindings,a=r.length,o,l=t.length,c=this.nCachedObjects_;for(let h=0,u=arguments.length;h!==u;++h){let d=arguments[h],f=d.uuid,m=e[f];if(m===void 0){m=l++,e[f]=m,t.push(d);for(let _=0,g=a;_!==g;++_)r[_].push(new se(d,n[_],i[_]))}else if(m<c){o=t[m];let _=--c,g=t[_];e[g.uuid]=m,t[m]=g,e[f]=_,t[_]=d;for(let p=0,y=a;p!==y;++p){let v=r[p],x=v[_],A=v[m];v[m]=x,A===void 0&&(A=new se(d,n[p],i[p])),v[_]=A}}else t[m]!==o&&console.error("THREE.AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=c}remove(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_;for(let a=0,o=arguments.length;a!==o;++a){let l=arguments[a],c=l.uuid,h=e[c];if(h!==void 0&&h>=r){let u=r++,d=t[u];e[d.uuid]=h,t[h]=d,e[c]=u,t[u]=l;for(let f=0,m=i;f!==m;++f){let _=n[f],g=_[u],p=_[h];_[h]=g,_[u]=p}}}this.nCachedObjects_=r}uncache(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_,a=t.length;for(let o=0,l=arguments.length;o!==l;++o){let c=arguments[o],h=c.uuid,u=e[h];if(u!==void 0)if(delete e[h],u<r){let d=--r,f=t[d],m=--a,_=t[m];e[f.uuid]=u,t[u]=f,e[_.uuid]=d,t[d]=_,t.pop();for(let g=0,p=i;g!==p;++g){let y=n[g],v=y[d],x=y[m];y[u]=v,y[d]=x,y.pop()}}else{let d=--a,f=t[d];d>0&&(e[f.uuid]=u),t[u]=f,t.pop();for(let m=0,_=i;m!==_;++m){let g=n[m];g[u]=g[d],g.pop()}}}this.nCachedObjects_=r}subscribe_(t,e){let n=this._bindingsIndicesByPath,i=n[t],r=this._bindings;if(i!==void 0)return r[i];let a=this._paths,o=this._parsedPaths,l=this._objects,c=l.length,h=this.nCachedObjects_,u=new Array(c);i=r.length,n[t]=i,a.push(t),o.push(e),r.push(u);for(let d=h,f=l.length;d!==f;++d){let m=l[d];u[d]=new se(m,t,e)}return u}unsubscribe_(t){let e=this._bindingsIndicesByPath,n=e[t];if(n!==void 0){let i=this._paths,r=this._parsedPaths,a=this._bindings,o=a.length-1,l=a[o],c=t[o];e[c]=n,a[n]=l,a.pop(),r[n]=r[o],r.pop(),i[n]=i[o],i.pop()}}},ho=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let r=e.tracks,a=r.length,o=new Array(a),l={endingStart:di,endingEnd:di};for(let c=0;c!==a;++c){let h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=td,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,r=t._clip.duration,a=r/i,o=i/r;t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,r=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=t/a,c[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let r=this._startTime;if(r!==null){let l=(t-r)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case ph:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case tl:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopWarping(),e===0?this.paused=!0:this.timeScale=e)}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,r=this._loopCount,a=n===ed;if(t===0)return r===-1?i:a&&(r&1)===1?e-i:i;if(n===ju){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(r===-1&&(t>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(a&&(r&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings;n?(i.endingStart=fi,i.endingEnd=fi):(t?i.endingStart=this.zeroSlopeAtStart?fi:di:i.endingStart=Vs,e?i.endingEnd=this.zeroSlopeAtEnd?fi:di:i.endingEnd=Vs)}_scheduleFading(t,e,n){let i=this._mixer,r=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=e,o[1]=r+t,l[1]=n,this}},x_=new Float32Array(1),Ac=class extends an{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,r=i.length,a=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==r;++u){let d=i[u],f=d.name,m=h[f];if(m!==void 0)++m.referenceCount,a[u]=m;else{if(m=a[u],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,f));continue}let _=e&&e._propertyBindings[u].binding.parsedPath;m=new co(se.create(n,f,_),d.ValueTypeName,d.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,f),a[u]=m}o[u].resultBuffer=m.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,r=this._actionsByClip[i];this._bindAction(t,r&&r.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,r=this._actionsByClip,a=r[e];if(a===void 0)a={knownActions:[t],actionByRoot:{}},t._byClipCacheIndex=0,r[e]=a;else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),a.actionByRoot[n]=t}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let r=t._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let u=o.actionByRoot,d=(t._localRoot||this._root).uuid;delete u[d],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,r=this._bindings,a=i[e];a===void 0&&(a={},i[e]=a),a[n]=t,t._cacheIndex=r.length,r.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[i],l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),delete o[r],Object.keys(o).length===0&&delete a[i]}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new dr(new Float32Array(2),new Float32Array(2),1,x_),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,r=e[i];t.__cacheIndex=i,e[i]=t,r.__cacheIndex=n,e[n]=r}clipAction(t,e,n){let i=e||this._root,r=i.uuid,a=typeof t=="string"?Ei.findByName(i,t):t,o=a!==null?a.uuid:t,l=this._actionsByClip[o],c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=tl),l!==void 0){let u=l.actionByRoot[r];if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new ho(this,a,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(t,e){let n=e||this._root,i=n.uuid,r=typeof t=="string"?Ei.findByName(n,t):t,a=r?r.uuid:t,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,r=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(i,t,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,l=o[e];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let i=this._bindingsByRootAndName,r=i[e];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}},wc=class extends Xs{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isRenderTarget3D=!0,this.depth=n,this.texture=new qi(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},Cc=class s{constructor(t){this.value=t}clone(){return new s(this.value.clone===void 0?this.value:this.value.clone())}},v_=0,Rc=class extends an{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:v_++}),this.name="",this.usage=Hs,this.uniforms=[]}add(t){return this.uniforms.push(t),this}remove(t){let e=this.uniforms.indexOf(t);return e!==-1&&this.uniforms.splice(e,1),this}setName(t){return this.name=t,this}setUsage(t){return this.usage=t,this}dispose(){this.dispatchEvent({type:"dispose"})}copy(t){this.name=t.name,this.usage=t.usage;let e=t.uniforms;this.uniforms.length=0;for(let n=0,i=e.length;n<i;n++){let r=Array.isArray(e[n])?e[n]:[e[n]];for(let a=0;a<r.length;a++)this.uniforms.push(r[a].clone())}return this}clone(){return new this.constructor().copy(this)}},Ic=class extends $i{constructor(t,e,n=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){let e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){let e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}},Pc=class{constructor(t,e,n,i,r,a=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=t,this.type=e,this.itemSize=n,this.elementSize=i,this.count=r,this.normalized=a,this.version=0}set needsUpdate(t){t===!0&&this.version++}setBuffer(t){return this.buffer=t,this}setType(t,e){return this.type=t,this.elementSize=e,this}setItemSize(t){return this.itemSize=t,this}setCount(t){return this.count=t,this}},Hf=new Ot,Lc=class{constructor(t,e,n=0,i=1/0){this.ray=new Qn(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Yi,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Hf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Hf),this}intersectObject(t,e=!0,n=[]){return yu(t,this,n,e),n.sort(Gf),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)yu(t[i],this,n,e);return n.sort(Gf),n}};function Gf(s,t){return s.distance-t.distance}function yu(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let a=0,o=r.length;a<o;a++)yu(r[a],t,e,!0)}}var Dc=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=y_.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function y_(){this._document.hidden===!1&&this.reset()}var Uc=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Nt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Nt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},Nc=class{constructor(t=1,e=0,n=0){this.radius=t,this.theta=e,this.y=n}set(t,e,n){return this.radius=t,this.theta=e,this.y=n,this}copy(t){return this.radius=t.radius,this.theta=t.theta,this.y=t.y,this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+n*n),this.theta=Math.atan2(t,n),this.y=e,this}clone(){return new this.constructor().copy(this)}},Fc=class s{constructor(t,e,n,i){s.prototype.isMatrix2=!0,this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}},Wf=new Q,Oc=class{constructor(t=new Q(1/0,1/0),e=new Q(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Wf.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Wf).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Xf=new C,kl=new C,Ds=new C,Us=new C,au=new C,M_=new C,S_=new C,Bc=class{constructor(t=new C,e=new C){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Xf.subVectors(t,this.start),kl.subVectors(this.end,this.start);let n=kl.dot(kl),r=kl.dot(Xf)/n;return e&&(r=Nt(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}distanceSqToLine3(t,e=M_,n=S_){let i=10000000000000001e-32,r,a,o=this.start,l=t.start,c=this.end,h=t.end;Ds.subVectors(c,o),Us.subVectors(h,l),au.subVectors(o,l);let u=Ds.dot(Ds),d=Us.dot(Us),f=Us.dot(au);if(u<=i&&d<=i)return e.copy(o),n.copy(l),e.sub(n),e.dot(e);if(u<=i)r=0,a=f/d,a=Nt(a,0,1);else{let m=Ds.dot(au);if(d<=i)a=0,r=Nt(-m/u,0,1);else{let _=Ds.dot(Us),g=u*d-_*_;g!==0?r=Nt((_*f-m*d)/g,0,1):r=0,a=(_*r+f)/d,a<0?(a=0,r=Nt(-m/u,0,1)):a>1&&(a=1,r=Nt((_-m)/u,0,1))}}return e.copy(o).add(Ds.multiplyScalar(r)),n.copy(l).add(Us.multiplyScalar(a)),e.sub(n),e.dot(e)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},qf=new C,zc=class extends ee{constructor(t,e){super(),this.light=t,this.matrixAutoUpdate=!1,this.color=e,this.type="SpotLightHelper";let n=new Gt,i=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let a=0,o=1,l=32;a<l;a++,o++){let c=a/l*Math.PI*2,h=o/l*Math.PI*2;i.push(Math.cos(c),Math.sin(c),1,Math.cos(h),Math.sin(h),1)}n.setAttribute("position",new vt(i,3));let r=new Ie({fog:!1,toneMapped:!1});this.cone=new ln(n,r),this.add(this.cone),this.update()}dispose(){this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorld.copy(this.light.matrixWorld);let t=this.light.distance?this.light.distance:1e3,e=t*Math.tan(this.light.angle);this.cone.scale.set(e,e,t),qf.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(qf),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}},hi=new C,Hl=new Ot,ou=new Ot,Vc=class extends ln{constructor(t){let e=Zp(t),n=new Gt,i=[],r=[];for(let c=0;c<e.length;c++){let h=e[c];h.parent&&h.parent.isBone&&(i.push(0,0,0),i.push(0,0,0),r.push(0,0,0),r.push(0,0,0))}n.setAttribute("position",new vt(i,3)),n.setAttribute("color",new vt(r,3));let a=new Ie({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,a),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=t,this.bones=e,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1;let o=new gt(255),l=new gt(65280);this.setColors(o,l)}updateMatrixWorld(t){let e=this.bones,n=this.geometry,i=n.getAttribute("position");ou.copy(this.root.matrixWorld).invert();for(let r=0,a=0;r<e.length;r++){let o=e[r];o.parent&&o.parent.isBone&&(Hl.multiplyMatrices(ou,o.matrixWorld),hi.setFromMatrixPosition(Hl),i.setXYZ(a,hi.x,hi.y,hi.z),Hl.multiplyMatrices(ou,o.parent.matrixWorld),hi.setFromMatrixPosition(Hl),i.setXYZ(a+1,hi.x,hi.y,hi.z),a+=2)}n.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(t)}setColors(t,e){let i=this.geometry.getAttribute("color");for(let r=0;r<i.count;r+=2)i.setXYZ(r,t.r,t.g,t.b),i.setXYZ(r+1,e.r,e.g,e.b);return i.needsUpdate=!0,this}dispose(){this.geometry.dispose(),this.material.dispose()}};function Zp(s){let t=[];s.isBone===!0&&t.push(s);for(let e=0;e<s.children.length;e++)t.push(...Zp(s.children[e]));return t}var kc=class extends me{constructor(t,e,n){let i=new lr(e,4,2),r=new Sn({wireframe:!0,fog:!1,toneMapped:!1});super(i,r),this.light=t,this.color=n,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){this.geometry.dispose(),this.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}},b_=new C,Yf=new gt,Zf=new gt,Hc=class extends ee{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="HemisphereLightHelper";let i=new or(e);i.rotateY(Math.PI*.5),this.material=new Sn({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);let r=i.getAttribute("position"),a=new Float32Array(r.count*3);i.setAttribute("color",new ne(a,3)),this.add(new me(i,this.material)),this.update()}dispose(){this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){let t=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{let e=t.geometry.getAttribute("color");Yf.copy(this.light.color),Zf.copy(this.light.groundColor);for(let n=0,i=e.count;n<i;n++){let r=n<i/2?Yf:Zf;e.setXYZ(n,r.r,r.g,r.b)}e.needsUpdate=!0}this.light.updateWorldMatrix(!0,!1),t.lookAt(b_.setFromMatrixPosition(this.light.matrixWorld).negate())}},Gc=class extends ln{constructor(t=10,e=10,n=4473924,i=8947848){n=new gt(n),i=new gt(i);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let d=0,f=0,m=-o;d<=e;d++,m+=a){l.push(-o,0,m,o,0,m),l.push(m,0,-o,m,0,o);let _=d===r?n:i;_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3}let h=new Gt;h.setAttribute("position",new vt(l,3)),h.setAttribute("color",new vt(c,3));let u=new Ie({vertexColors:!0,toneMapped:!1});super(h,u),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}},Wc=class extends ln{constructor(t=10,e=16,n=8,i=64,r=4473924,a=8947848){r=new gt(r),a=new gt(a);let o=[],l=[];if(e>1)for(let u=0;u<e;u++){let d=u/e*(Math.PI*2),f=Math.sin(d)*t,m=Math.cos(d)*t;o.push(0,0,0),o.push(f,0,m);let _=u&1?r:a;l.push(_.r,_.g,_.b),l.push(_.r,_.g,_.b)}for(let u=0;u<n;u++){let d=u&1?r:a,f=t-t/n*u;for(let m=0;m<i;m++){let _=m/i*(Math.PI*2),g=Math.sin(_)*f,p=Math.cos(_)*f;o.push(g,0,p),l.push(d.r,d.g,d.b),_=(m+1)/i*(Math.PI*2),g=Math.sin(_)*f,p=Math.cos(_)*f,o.push(g,0,p),l.push(d.r,d.g,d.b)}}let c=new Gt;c.setAttribute("position",new vt(o,3)),c.setAttribute("color",new vt(l,3));let h=new Ie({vertexColors:!0,toneMapped:!1});super(c,h),this.type="PolarGridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}},Jf=new C,Gl=new C,$f=new C,Xc=class extends ee{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="DirectionalLightHelper",e===void 0&&(e=1);let i=new Gt;i.setAttribute("position",new vt([-e,e,0,e,e,0,e,-e,0,-e,-e,0,-e,e,0],3));let r=new Ie({fog:!1,toneMapped:!1});this.lightPlane=new bn(i,r),this.add(this.lightPlane),i=new Gt,i.setAttribute("position",new vt([0,0,0,0,0,1],3)),this.targetLine=new bn(i,r),this.add(this.targetLine),this.update()}dispose(){this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),Jf.setFromMatrixPosition(this.light.matrixWorld),Gl.setFromMatrixPosition(this.light.target.matrixWorld),$f.subVectors(Gl,Jf),this.lightPlane.lookAt(Gl),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(Gl),this.targetLine.scale.z=$f.length()}},Wl=new C,_e=new Zi,qc=class extends ln{constructor(t){let e=new Gt,n=new Ie({color:16777215,vertexColors:!0,toneMapped:!1}),i=[],r=[],a={};o("n1","n2"),o("n2","n4"),o("n4","n3"),o("n3","n1"),o("f1","f2"),o("f2","f4"),o("f4","f3"),o("f3","f1"),o("n1","f1"),o("n2","f2"),o("n3","f3"),o("n4","f4"),o("p","n1"),o("p","n2"),o("p","n3"),o("p","n4"),o("u1","u2"),o("u2","u3"),o("u3","u1"),o("c","t"),o("p","c"),o("cn1","cn2"),o("cn3","cn4"),o("cf1","cf2"),o("cf3","cf4");function o(m,_){l(m),l(_)}function l(m){i.push(0,0,0),r.push(0,0,0),a[m]===void 0&&(a[m]=[]),a[m].push(i.length/3-1)}e.setAttribute("position",new vt(i,3)),e.setAttribute("color",new vt(r,3)),super(e,n),this.type="CameraHelper",this.camera=t,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=a,this.update();let c=new gt(16755200),h=new gt(16711680),u=new gt(43775),d=new gt(16777215),f=new gt(3355443);this.setColors(c,h,u,d,f)}setColors(t,e,n,i,r){let o=this.geometry.getAttribute("color");return o.setXYZ(0,t.r,t.g,t.b),o.setXYZ(1,t.r,t.g,t.b),o.setXYZ(2,t.r,t.g,t.b),o.setXYZ(3,t.r,t.g,t.b),o.setXYZ(4,t.r,t.g,t.b),o.setXYZ(5,t.r,t.g,t.b),o.setXYZ(6,t.r,t.g,t.b),o.setXYZ(7,t.r,t.g,t.b),o.setXYZ(8,t.r,t.g,t.b),o.setXYZ(9,t.r,t.g,t.b),o.setXYZ(10,t.r,t.g,t.b),o.setXYZ(11,t.r,t.g,t.b),o.setXYZ(12,t.r,t.g,t.b),o.setXYZ(13,t.r,t.g,t.b),o.setXYZ(14,t.r,t.g,t.b),o.setXYZ(15,t.r,t.g,t.b),o.setXYZ(16,t.r,t.g,t.b),o.setXYZ(17,t.r,t.g,t.b),o.setXYZ(18,t.r,t.g,t.b),o.setXYZ(19,t.r,t.g,t.b),o.setXYZ(20,t.r,t.g,t.b),o.setXYZ(21,t.r,t.g,t.b),o.setXYZ(22,t.r,t.g,t.b),o.setXYZ(23,t.r,t.g,t.b),o.setXYZ(24,e.r,e.g,e.b),o.setXYZ(25,e.r,e.g,e.b),o.setXYZ(26,e.r,e.g,e.b),o.setXYZ(27,e.r,e.g,e.b),o.setXYZ(28,e.r,e.g,e.b),o.setXYZ(29,e.r,e.g,e.b),o.setXYZ(30,e.r,e.g,e.b),o.setXYZ(31,e.r,e.g,e.b),o.setXYZ(32,n.r,n.g,n.b),o.setXYZ(33,n.r,n.g,n.b),o.setXYZ(34,n.r,n.g,n.b),o.setXYZ(35,n.r,n.g,n.b),o.setXYZ(36,n.r,n.g,n.b),o.setXYZ(37,n.r,n.g,n.b),o.setXYZ(38,i.r,i.g,i.b),o.setXYZ(39,i.r,i.g,i.b),o.setXYZ(40,r.r,r.g,r.b),o.setXYZ(41,r.r,r.g,r.b),o.setXYZ(42,r.r,r.g,r.b),o.setXYZ(43,r.r,r.g,r.b),o.setXYZ(44,r.r,r.g,r.b),o.setXYZ(45,r.r,r.g,r.b),o.setXYZ(46,r.r,r.g,r.b),o.setXYZ(47,r.r,r.g,r.b),o.setXYZ(48,r.r,r.g,r.b),o.setXYZ(49,r.r,r.g,r.b),o.needsUpdate=!0,this}update(){let t=this.geometry,e=this.pointMap,n=1,i=1,r,a;if(_e.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse),this.camera.reversedDepth===!0)r=1,a=0;else if(this.camera.coordinateSystem===Ze)r=-1,a=1;else if(this.camera.coordinateSystem===Gi)r=0,a=1;else throw new Error("THREE.CameraHelper.update(): Invalid coordinate system: "+this.camera.coordinateSystem);xe("c",e,t,_e,0,0,r),xe("t",e,t,_e,0,0,a),xe("n1",e,t,_e,-n,-i,r),xe("n2",e,t,_e,n,-i,r),xe("n3",e,t,_e,-n,i,r),xe("n4",e,t,_e,n,i,r),xe("f1",e,t,_e,-n,-i,a),xe("f2",e,t,_e,n,-i,a),xe("f3",e,t,_e,-n,i,a),xe("f4",e,t,_e,n,i,a),xe("u1",e,t,_e,n*.7,i*1.1,r),xe("u2",e,t,_e,-n*.7,i*1.1,r),xe("u3",e,t,_e,0,i*2,r),xe("cf1",e,t,_e,-n,0,a),xe("cf2",e,t,_e,n,0,a),xe("cf3",e,t,_e,0,-i,a),xe("cf4",e,t,_e,0,i,a),xe("cn1",e,t,_e,-n,0,r),xe("cn2",e,t,_e,n,0,r),xe("cn3",e,t,_e,0,-i,r),xe("cn4",e,t,_e,0,i,r),t.getAttribute("position").needsUpdate=!0}dispose(){this.geometry.dispose(),this.material.dispose()}};function xe(s,t,e,n,i,r,a){Wl.set(i,r,a).unproject(n);let o=t[s];if(o!==void 0){let l=e.getAttribute("position");for(let c=0,h=o.length;c<h;c++)l.setXYZ(o[c],Wl.x,Wl.y,Wl.z)}}var Xl=new Ee,Yc=class extends ln{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=new Float32Array(24),r=new Gt;r.setIndex(new ne(n,1)),r.setAttribute("position",new ne(i,3)),super(r,new Ie({color:e,toneMapped:!1})),this.object=t,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&Xl.setFromObject(this.object),Xl.isEmpty())return;let t=Xl.min,e=Xl.max,n=this.geometry.attributes.position,i=n.array;i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=t.x,i[4]=e.y,i[5]=e.z,i[6]=t.x,i[7]=t.y,i[8]=e.z,i[9]=e.x,i[10]=t.y,i[11]=e.z,i[12]=e.x,i[13]=e.y,i[14]=t.z,i[15]=t.x,i[16]=e.y,i[17]=t.z,i[18]=t.x,i[19]=t.y,i[20]=t.z,i[21]=e.x,i[22]=t.y,i[23]=t.z,n.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(t){return this.object=t,this.update(),this}copy(t,e){return super.copy(t,e),this.object=t.object,this}dispose(){this.geometry.dispose(),this.material.dispose()}},Zc=class extends ln{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],r=new Gt;r.setIndex(new ne(n,1)),r.setAttribute("position",new vt(i,3)),super(r,new Ie({color:e,toneMapped:!1})),this.box=t,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(t){let e=this.box;e.isEmpty()||(e.getCenter(this.position),e.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(t))}dispose(){this.geometry.dispose(),this.material.dispose()}},Jc=class extends bn{constructor(t,e=1,n=16776960){let i=n,r=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],a=new Gt;a.setAttribute("position",new vt(r,3)),a.computeBoundingSphere(),super(a,new Ie({color:i,toneMapped:!1})),this.type="PlaneHelper",this.plane=t,this.size=e;let o=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],l=new Gt;l.setAttribute("position",new vt(o,3)),l.computeBoundingSphere(),this.add(new me(l,new Sn({color:i,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(t){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(t)}dispose(){this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}},Kf=new C,ql,lu,$c=class extends ee{constructor(t=new C(0,0,1),e=new C(0,0,0),n=1,i=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",ql===void 0&&(ql=new Gt,ql.setAttribute("position",new vt([0,0,0,0,1,0],3)),lu=new tr(.5,1,5,1),lu.translate(0,-.5,0)),this.position.copy(e),this.line=new bn(ql,new Ie({color:i,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new me(lu,new Sn({color:i,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{Kf.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(Kf,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}},Kc=class extends ln{constructor(t=1){let e=[0,0,0,t,0,0,0,0,0,0,t,0,0,0,0,0,0,t],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],i=new Gt;i.setAttribute("position",new vt(e,3)),i.setAttribute("color",new vt(n,3));let r=new Ie({vertexColors:!0,toneMapped:!1});super(i,r),this.type="AxesHelper"}setColors(t,e,n){let i=new gt,r=this.geometry.attributes.color.array;return i.set(t),i.toArray(r,0),i.toArray(r,3),i.set(e),i.toArray(r,6),i.toArray(r,9),i.set(n),i.toArray(r,12),i.toArray(r,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){this.geometry.dispose(),this.material.dispose()}},Qc=class{constructor(){this.type="ShapePath",this.color=new gt,this.subPaths=[],this.currentPath=null}moveTo(t,e){return this.currentPath=new ji,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,i){return this.currentPath.quadraticCurveTo(t,e,n,i),this}bezierCurveTo(t,e,n,i,r,a){return this.currentPath.bezierCurveTo(t,e,n,i,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(t){function e(p){let y=[];for(let v=0,x=p.length;v<x;v++){let A=p[v],T=new Ln;T.curves=A.curves,y.push(T)}return y}function n(p,y){let v=y.length,x=!1;for(let A=v-1,T=0;T<v;A=T++){let R=y[A],I=y[T],b=I.x-R.x,S=I.y-R.y;if(Math.abs(S)>Number.EPSILON){if(S<0&&(R=y[T],b=-b,I=y[A],S=-S),p.y<R.y||p.y>I.y)continue;if(p.y===R.y){if(p.x===R.x)return!0}else{let L=S*(p.x-R.x)-b*(p.y-R.y);if(L===0)return!0;if(L<0)continue;x=!x}}else{if(p.y!==R.y)continue;if(I.x<=p.x&&p.x<=R.x||R.x<=p.x&&p.x<=I.x)return!0}}return x}let i=dn.isClockWise,r=this.subPaths;if(r.length===0)return[];let a,o,l,c=[];if(r.length===1)return o=r[0],l=new Ln,l.curves=o.curves,c.push(l),c;let h=!i(r[0].getPoints());h=t?!h:h;let u=[],d=[],f=[],m=0,_;d[m]=void 0,f[m]=[];for(let p=0,y=r.length;p<y;p++)o=r[p],_=o.getPoints(),a=i(_),a=t?!a:a,a?(!h&&d[m]&&m++,d[m]={s:new Ln,p:_},d[m].s.curves=o.curves,h&&m++,f[m]=[]):f[m].push({h:o,p:_[0]});if(!d[0])return e(r);if(d.length>1){let p=!1,y=0;for(let v=0,x=d.length;v<x;v++)u[v]=[];for(let v=0,x=d.length;v<x;v++){let A=f[v];for(let T=0;T<A.length;T++){let R=A[T],I=!0;for(let b=0;b<d.length;b++)n(R.p,d[b].p)&&(v!==b&&y++,I?(I=!1,u[b].push(R)):p=!0);I&&u[v].push(R)}}y>0&&p===!1&&(f=u)}let g;for(let p=0,y=d.length;p<y;p++){l=d[p].s,c.push(l),g=f[p];for(let v=0,x=g.length;v<x;v++)l.holes.push(g[v].h)}return c}},jc=class extends an{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function E_(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2):(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0),s}function T_(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0):(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2),s}function A_(s){return s.repeat.x=1,s.repeat.y=1,s.offset.x=0,s.offset.y=0,s}function _h(s,t,e,n){let i=w_(n);switch(e){case uh:return s*t;case bo:return s*t/i.components*i.byteLength;case Mr:return s*t/i.components*i.byteLength;case fh:return s*t*2/i.components*i.byteLength;case Eo:return s*t*2/i.components*i.byteLength;case dh:return s*t*3/i.components*i.byteLength;case Fe:return s*t*4/i.components*i.byteLength;case To:return s*t*4/i.components*i.byteLength;case Sr:case br:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Er:case Tr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case wo:case Ro:return Math.max(s,16)*Math.max(t,8)/4;case Ao:case Co:return Math.max(s,8)*Math.max(t,8)/2;case Io:case Po:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Lo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Do:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Uo:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case No:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Fo:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Oo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Bo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case zo:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Vo:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ko:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Ho:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Go:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Wo:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Xo:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case qo:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Yo:case Zo:case Jo:return Math.ceil(s/4)*Math.ceil(t/4)*16;case $o:case Ko:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Qo:case jo:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function w_(s){switch(s){case pn:case oh:return{byteLength:1,components:1};case rs:case lh:case as:return{byteLength:2,components:1};case Mo:case So:return{byteLength:2,components:4};case zn:case yo:case Ge:return{byteLength:4,components:1};case ch:case hh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}var th=class{static contain(t,e){return E_(t,e)}static cover(t,e){return T_(t,e)}static fill(t){return A_(t)}static getByteLength(t,e,n,i){return _h(t,e,n,i)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function xm(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function C_(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],_=u[f];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let _=u[f];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var R_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,I_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,P_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,L_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,D_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,U_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,N_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,F_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,O_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,B_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,z_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,V_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,k_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,H_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,G_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,W_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,X_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,q_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Y_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Z_=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,J_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,K_=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Q_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,j_=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,t0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,e0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,n0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,i0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,s0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,r0="gl_FragColor = linearToOutputTexel( gl_FragColor );",a0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,o0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,l0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,c0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,h0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,u0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,d0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,f0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,p0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,m0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,g0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,_0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,x0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,v0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,y0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,M0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,S0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,b0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,E0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,T0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,A0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,w0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,C0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,R0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,I0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,P0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,L0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,D0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,U0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,N0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,F0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,O0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,B0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,z0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,V0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,k0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,H0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,G0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,W0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,X0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,q0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Y0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,J0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,K0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Q0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,j0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ex=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,nx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ix=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,sx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ax=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ox=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,ux=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,dx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,fx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,px=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,mx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_x=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,xx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,vx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,yx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Mx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Sx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,bx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ex=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ax=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,wx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Cx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ix=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Px=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ux=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Nx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Fx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ox=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Bx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,kx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Gx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Yx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Jx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$x=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,jx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ev=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,iv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,av=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ov=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Yt={alphahash_fragment:R_,alphahash_pars_fragment:I_,alphamap_fragment:P_,alphamap_pars_fragment:L_,alphatest_fragment:D_,alphatest_pars_fragment:U_,aomap_fragment:N_,aomap_pars_fragment:F_,batching_pars_vertex:O_,batching_vertex:B_,begin_vertex:z_,beginnormal_vertex:V_,bsdfs:k_,iridescence_fragment:H_,bumpmap_pars_fragment:G_,clipping_planes_fragment:W_,clipping_planes_pars_fragment:X_,clipping_planes_pars_vertex:q_,clipping_planes_vertex:Y_,color_fragment:Z_,color_pars_fragment:J_,color_pars_vertex:$_,color_vertex:K_,common:Q_,cube_uv_reflection_fragment:j_,defaultnormal_vertex:t0,displacementmap_pars_vertex:e0,displacementmap_vertex:n0,emissivemap_fragment:i0,emissivemap_pars_fragment:s0,colorspace_fragment:r0,colorspace_pars_fragment:a0,envmap_fragment:o0,envmap_common_pars_fragment:l0,envmap_pars_fragment:c0,envmap_pars_vertex:h0,envmap_physical_pars_fragment:M0,envmap_vertex:u0,fog_vertex:d0,fog_pars_vertex:f0,fog_fragment:p0,fog_pars_fragment:m0,gradientmap_pars_fragment:g0,lightmap_pars_fragment:_0,lights_lambert_fragment:x0,lights_lambert_pars_fragment:v0,lights_pars_begin:y0,lights_toon_fragment:S0,lights_toon_pars_fragment:b0,lights_phong_fragment:E0,lights_phong_pars_fragment:T0,lights_physical_fragment:A0,lights_physical_pars_fragment:w0,lights_fragment_begin:C0,lights_fragment_maps:R0,lights_fragment_end:I0,logdepthbuf_fragment:P0,logdepthbuf_pars_fragment:L0,logdepthbuf_pars_vertex:D0,logdepthbuf_vertex:U0,map_fragment:N0,map_pars_fragment:F0,map_particle_fragment:O0,map_particle_pars_fragment:B0,metalnessmap_fragment:z0,metalnessmap_pars_fragment:V0,morphinstance_vertex:k0,morphcolor_vertex:H0,morphnormal_vertex:G0,morphtarget_pars_vertex:W0,morphtarget_vertex:X0,normal_fragment_begin:q0,normal_fragment_maps:Y0,normal_pars_fragment:Z0,normal_pars_vertex:J0,normal_vertex:$0,normalmap_pars_fragment:K0,clearcoat_normal_fragment_begin:Q0,clearcoat_normal_fragment_maps:j0,clearcoat_pars_fragment:tx,iridescence_pars_fragment:ex,opaque_fragment:nx,packing:ix,premultiplied_alpha_fragment:sx,project_vertex:rx,dithering_fragment:ax,dithering_pars_fragment:ox,roughnessmap_fragment:lx,roughnessmap_pars_fragment:cx,shadowmap_pars_fragment:hx,shadowmap_pars_vertex:ux,shadowmap_vertex:dx,shadowmask_pars_fragment:fx,skinbase_vertex:px,skinning_pars_vertex:mx,skinning_vertex:gx,skinnormal_vertex:_x,specularmap_fragment:xx,specularmap_pars_fragment:vx,tonemapping_fragment:yx,tonemapping_pars_fragment:Mx,transmission_fragment:Sx,transmission_pars_fragment:bx,uv_pars_fragment:Ex,uv_pars_vertex:Tx,uv_vertex:Ax,worldpos_vertex:wx,background_vert:Cx,background_frag:Rx,backgroundCube_vert:Ix,backgroundCube_frag:Px,cube_vert:Lx,cube_frag:Dx,depth_vert:Ux,depth_frag:Nx,distanceRGBA_vert:Fx,distanceRGBA_frag:Ox,equirect_vert:Bx,equirect_frag:zx,linedashed_vert:Vx,linedashed_frag:kx,meshbasic_vert:Hx,meshbasic_frag:Gx,meshlambert_vert:Wx,meshlambert_frag:Xx,meshmatcap_vert:qx,meshmatcap_frag:Yx,meshnormal_vert:Zx,meshnormal_frag:Jx,meshphong_vert:$x,meshphong_frag:Kx,meshphysical_vert:Qx,meshphysical_frag:jx,meshtoon_vert:tv,meshtoon_frag:ev,points_vert:nv,points_frag:iv,shadow_vert:sv,shadow_frag:rv,sprite_vert:av,sprite_frag:ov},ft={common:{diffuse:{value:new gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Vt}},envmap:{envMap:{value:null},envMapRotation:{value:new Vt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Vt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Vt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Vt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Vt},normalScale:{value:new Q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Vt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Vt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Vt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Vt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new gt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0},uvTransform:{value:new Vt}},sprite:{diffuse:{value:new gt(16777215)},opacity:{value:1},center:{value:new Q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}}},Cn={basic:{uniforms:Be([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:Be([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new gt(0)}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:Be([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new gt(0)},specular:{value:new gt(1118481)},shininess:{value:30}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:Be([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:Be([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new gt(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:Be([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:Be([ft.points,ft.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:Be([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:Be([ft.common,ft.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:Be([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:Be([ft.sprite,ft.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Vt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Vt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distanceRGBA:{uniforms:Be([ft.common,ft.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distanceRGBA_vert,fragmentShader:Yt.distanceRGBA_frag},shadow:{uniforms:Be([ft.lights,ft.fog,{color:{value:new gt(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};Cn.physical={uniforms:Be([Cn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Vt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Vt},clearcoatNormalScale:{value:new Q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Vt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Vt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Vt},sheen:{value:0},sheenColor:{value:new gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Vt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Vt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Vt},transmissionSamplerSize:{value:new Q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Vt},attenuationDistance:{value:0},attenuationColor:{value:new gt(0)},specularColor:{value:new gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Vt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Vt},anisotropyVector:{value:new Q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Vt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};var xh={r:0,b:0,g:0},hs=new Je,lv=new Ot;function cv(s,t,e,n,i,r,a){let o=new gt(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function m(v){let x=v.isScene===!0?v.background:null;return x&&x.isTexture&&(x=(v.backgroundBlurriness>0?e:t).get(x)),x}function _(v){let x=!1,A=m(v);A===null?p(o,l):A&&A.isColor&&(p(A,1),x=!0);let T=s.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(v,x){let A=m(x);A&&(A.isCubeTexture||A.mapping===is)?(h===void 0&&(h=new me(new _i(1,1,1),new $e({name:"BackgroundCubeMaterial",uniforms:cs(Cn.backgroundCube.uniforms),vertexShader:Cn.backgroundCube.vertexShader,fragmentShader:Cn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,R,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),hs.copy(x.backgroundRotation),hs.x*=-1,hs.y*=-1,hs.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(hs.y*=-1,hs.z*=-1),h.material.uniforms.envMap.value=A,h.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(lv.makeRotationFromEuler(hs)),h.material.toneMapped=$t.getTransfer(A.colorSpace)!==re,(u!==A||d!==A.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,u=A,d=A.version,f=s.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new me(new es(2,2),new $e({name:"BackgroundMaterial",uniforms:cs(Cn.background.uniforms),vertexShader:Cn.background.vertexShader,fragmentShader:Cn.background.fragmentShader,side:Dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=$t.getTransfer(A.colorSpace)!==re,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(u!==A||d!==A.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,u=A,d=A.version,f=s.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function p(v,x){v.getRGB(xh,md(s)),n.buffers.color.setClear(xh.r,xh.g,xh.b,x,a)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,x=1){o.set(v),l=x,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,p(o,l)},render:_,addToRenderList:g,dispose:y}}function hv(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,a=!1;function o(S,L,F,z,G){let q=!1,W=u(z,F,L);r!==W&&(r=W,c(r.object)),q=f(S,z,F,G),q&&m(S,z,F,G),G!==null&&t.update(G,s.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,x(S,L,F,z),G!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return s.createVertexArray()}function c(S){return s.bindVertexArray(S)}function h(S){return s.deleteVertexArray(S)}function u(S,L,F){let z=F.wireframe===!0,G=n[S.id];G===void 0&&(G={},n[S.id]=G);let q=G[L.id];q===void 0&&(q={},G[L.id]=q);let W=q[z];return W===void 0&&(W=d(l()),q[z]=W),W}function d(S){let L=[],F=[],z=[];for(let G=0;G<e;G++)L[G]=0,F[G]=0,z[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:F,attributeDivisors:z,object:S,attributes:{},index:null}}function f(S,L,F,z){let G=r.attributes,q=L.attributes,W=0,nt=F.getAttributes();for(let H in nt)if(nt[H].location>=0){let xt=G[H],St=q[H];if(St===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(St=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(St=S.instanceColor)),xt===void 0||xt.attribute!==St||St&&xt.data!==St.data)return!0;W++}return r.attributesNum!==W||r.index!==z}function m(S,L,F,z){let G={},q=L.attributes,W=0,nt=F.getAttributes();for(let H in nt)if(nt[H].location>=0){let xt=q[H];xt===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(xt=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(xt=S.instanceColor));let St={};St.attribute=xt,xt&&xt.data&&(St.data=xt.data),G[H]=St,W++}r.attributes=G,r.attributesNum=W,r.index=z}function _(){let S=r.newAttributes;for(let L=0,F=S.length;L<F;L++)S[L]=0}function g(S){p(S,0)}function p(S,L){let F=r.newAttributes,z=r.enabledAttributes,G=r.attributeDivisors;F[S]=1,z[S]===0&&(s.enableVertexAttribArray(S),z[S]=1),G[S]!==L&&(s.vertexAttribDivisor(S,L),G[S]=L)}function y(){let S=r.newAttributes,L=r.enabledAttributes;for(let F=0,z=L.length;F<z;F++)L[F]!==S[F]&&(s.disableVertexAttribArray(F),L[F]=0)}function v(S,L,F,z,G,q,W){W===!0?s.vertexAttribIPointer(S,L,F,G,q):s.vertexAttribPointer(S,L,F,z,G,q)}function x(S,L,F,z){_();let G=z.attributes,q=F.getAttributes(),W=L.defaultAttributeValues;for(let nt in q){let H=q[nt];if(H.location>=0){let ut=G[nt];if(ut===void 0&&(nt==="instanceMatrix"&&S.instanceMatrix&&(ut=S.instanceMatrix),nt==="instanceColor"&&S.instanceColor&&(ut=S.instanceColor)),ut!==void 0){let xt=ut.normalized,St=ut.itemSize,Wt=t.get(ut);if(Wt===void 0)continue;let Kt=Wt.buffer,ae=Wt.type,jt=Wt.bytesPerElement,Y=ae===s.INT||ae===s.UNSIGNED_INT||ut.gpuType===yo;if(ut.isInterleavedBufferAttribute){let et=ut.data,Mt=et.stride,Pt=ut.offset;if(et.isInstancedInterleavedBuffer){for(let Tt=0;Tt<H.locationSize;Tt++)p(H.location+Tt,et.meshPerAttribute);S.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=et.meshPerAttribute*et.count)}else for(let Tt=0;Tt<H.locationSize;Tt++)g(H.location+Tt);s.bindBuffer(s.ARRAY_BUFFER,Kt);for(let Tt=0;Tt<H.locationSize;Tt++)v(H.location+Tt,St/H.locationSize,ae,xt,Mt*jt,(Pt+St/H.locationSize*Tt)*jt,Y)}else{if(ut.isInstancedBufferAttribute){for(let et=0;et<H.locationSize;et++)p(H.location+et,ut.meshPerAttribute);S.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let et=0;et<H.locationSize;et++)g(H.location+et);s.bindBuffer(s.ARRAY_BUFFER,Kt);for(let et=0;et<H.locationSize;et++)v(H.location+et,St/H.locationSize,ae,xt,St*jt,St/H.locationSize*et*jt,Y)}}else if(W!==void 0){let xt=W[nt];if(xt!==void 0)switch(xt.length){case 2:s.vertexAttrib2fv(H.location,xt);break;case 3:s.vertexAttrib3fv(H.location,xt);break;case 4:s.vertexAttrib4fv(H.location,xt);break;default:s.vertexAttrib1fv(H.location,xt)}}}}y()}function A(){I();for(let S in n){let L=n[S];for(let F in L){let z=L[F];for(let G in z)h(z[G].object),delete z[G];delete L[F]}delete n[S]}}function T(S){if(n[S.id]===void 0)return;let L=n[S.id];for(let F in L){let z=L[F];for(let G in z)h(z[G].object),delete z[G];delete L[F]}delete n[S.id]}function R(S){for(let L in n){let F=n[L];if(F[S.id]===void 0)continue;let z=F[S.id];for(let G in z)h(z[G].object),delete z[G];delete F[S.id]}}function I(){b(),a=!0,r!==i&&(r=i,c(r.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:I,resetDefaultState:b,dispose:A,releaseStatesOfGeometry:T,releaseStatesOfProgram:R,initAttributes:_,enableAttribute:g,disableUnusedAttributes:y}}function uv(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let m=0;m<u;m++)f+=h[m];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<c.length;m++)a(c[m],h[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*d[_];e.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function dv(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(R){return!(R!==Fe&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let I=R===as&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==pn&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Ge&&!I)}function l(R){if(R==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),v=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),A=m>0,T=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:A,maxSamples:T}}function fv(s){let t=this,e=null,n=0,i=!1,r=!1,a=new xn,o=new Vt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,p=s.get(u);if(!i||m===null||m.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,v=y*4,x=p.clippingState||null;l.value=x,x=h(m,d,v,f);for(let A=0;A!==v;++A)x[A]=e[A];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,m){let _=u!==null?u.length:0,g=null;if(_!==0){if(g=l.value,m!==!0||g===null){let p=f+_*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<p)&&(g=new Float32Array(p));for(let v=0,x=f;v!==_;++v,x+=4)a.copy(u[v]).applyMatrix4(y,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function pv(s){let t=new WeakMap;function e(a,o){return o===xr?a.mapping=Bn:o===vr&&(a.mapping=ni),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===xr||o===vr)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new ta(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){let o=a.target;o.removeEventListener("dispose",i);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var wr=4,Jp=[.125,.215,.35,.446,.526,.582],fs=20,Sd=new ns,$p=new gt,bd=null,Ed=0,Td=0,Ad=!1,ds=(1+Math.sqrt(5))/2,Ar=1/ds,Kp=[new C(-ds,Ar,0),new C(ds,Ar,0),new C(-Ar,0,ds),new C(Ar,0,ds),new C(0,ds,-Ar),new C(0,ds,Ar),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)],mv=new C,nl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=mv}=r;bd=this._renderer.getRenderTarget(),Ed=this._renderer.getActiveCubeFace(),Td=this._renderer.getActiveMipmapLevel(),Ad=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=tm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=jp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(bd,Ed,Td),this._renderer.xr.enabled=Ad,t.scissorTest=!1,vh(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Bn||t.mapping===ni?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),bd=this._renderer.getRenderTarget(),Ed=this._renderer.getActiveCubeFace(),Td=this._renderer.getActiveMipmapLevel(),Ad=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Se,minFilter:Se,generateMipmaps:!1,type:as,format:Fe,colorSpace:gi,depthBuffer:!1},i=Qp(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Qp(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=gv(r)),this._blurMaterial=_v(r,t,e)}return i}_compileMaterial(t){let e=new me(this._lodPlanes[0],t);this._renderer.compile(e,Sd)}_sceneToCubeUV(t,e,n,i,r){let l=new Me(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor($p),u.toneMapping=On,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(i),u.clearDepth(),u.setRenderTarget(null));let _=new Sn({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),g=new me(new _i,_),p=!1,y=t.background;y?y.isColor&&(_.color.copy(y),t.background=null,p=!0):(_.color.copy($p),p=!0);for(let v=0;v<6;v++){let x=v%3;x===0?(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[v],r.y,r.z)):x===1?(l.up.set(0,0,c[v]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[v],r.z)):(l.up.set(0,c[v],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[v]));let A=this._cubeSize;vh(i,x*A,v>2?A:0,A,A),u.setRenderTarget(i),p&&u.render(g,l),u.render(t,l)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=f,u.autoClear=d,t.background=y}_textureToCubeUV(t,e){let n=this._renderer,i=t.mapping===Bn||t.mapping===ni;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=tm()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=jp());let r=i?this._cubemapMaterial:this._equirectMaterial,a=new me(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;vh(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Sd)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let i=this._lodPlanes.length;for(let r=1;r<i;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Kp[(i-r-1)%Kp.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new me(this._lodPlanes[i],c),d=c.uniforms,f=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*fs-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):fs;g>fs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${fs}`);let p=[],y=0;for(let R=0;R<fs;++R){let I=R/_,b=Math.exp(-I*I/2);p.push(b),R===0?y+=b:R<g&&(y+=2*b)}for(let R=0;R<p.length;R++)p[R]=p[R]/y;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:v}=this;d.dTheta.value=m,d.mipInt.value=v-n;let x=this._sizeLods[i],A=3*x*(i>v-wr?i-v+wr:0),T=4*(this._cubeSize-x);vh(e,A,T,3*x,2*x),l.setRenderTarget(e),l.render(u,Sd)}};function gv(s){let t=[],e=[],n=[],i=s,r=s-wr+1+Jp.length;for(let a=0;a<r;a++){let o=Math.pow(2,i);e.push(o);let l=1/o;a>s-wr?l=Jp[a-s+wr-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,m=6,_=3,g=2,p=1,y=new Float32Array(_*m*f),v=new Float32Array(g*m*f),x=new Float32Array(p*m*f);for(let T=0;T<f;T++){let R=T%3*2/3-1,I=T>2?0:-1,b=[R,I,0,R+2/3,I,0,R+2/3,I+1,0,R,I,0,R+2/3,I+1,0,R,I+1,0];y.set(b,_*m*T),v.set(d,g*m*T);let S=[T,T,T,T,T,T];x.set(S,p*m*T)}let A=new Gt;A.setAttribute("position",new ne(y,_)),A.setAttribute("uv",new ne(v,g)),A.setAttribute("faceIndex",new ne(x,p)),t.push(A),i>wr&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Qp(s,t,e){let n=new on(s,t,e);return n.texture.mapping=is,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function vh(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function _v(s,t,e){let n=new Float32Array(fs),i=new C(0,1,0);return new $e({name:"SphericalGaussianBlur",defines:{n:fs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Od(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function jp(){return new $e({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Od(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function tm(){return new $e({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Od(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function Od(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function xv(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===xr||l===vr,h=l===Bn||l===ni;if(c||h){let u=t.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new nl(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{let f=o.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new nl(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function vv(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&Ws("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function yv(s,t,e,n){let i={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let m in d.attributes)t.remove(d.attributes[m]);d.removeEventListener("dispose",a),delete i[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let f in d)t.update(d[f],s.ARRAY_BUFFER)}function c(u){let d=[],f=u.index,m=u.attributes.position,_=0;if(f!==null){let y=f.array;_=f.version;for(let v=0,x=y.length;v<x;v+=3){let A=y[v+0],T=y[v+1],R=y[v+2];d.push(A,T,T,R,R,A)}}else if(m!==void 0){let y=m.array;_=m.version;for(let v=0,x=y.length/3-1;v<x;v+=3){let A=v+0,T=v+1,R=v+2;d.push(A,T,T,R,R,A)}}else return;let g=new(fd(d)?Ys:qs)(d,1);g.version=_;let p=r.get(u);p&&t.remove(p),r.set(u,g)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Mv(s,t,e){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){s.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,m){m!==0&&(s.drawElementsInstanced(n,f,r,d*a,m),e.update(f,n,m))}function h(d,f,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,m);let g=0;for(let p=0;p<m;p++)g+=f[p];e.update(g,n,1)}function u(d,f,m,_){if(m===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],_[p]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,_,0,m);let p=0;for(let y=0;y<m;y++)p+=f[y]*_[y];e.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Sv(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function bv(s,t,e){let n=new WeakMap,i=new Qt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let b=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",b)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],v=0;f===!0&&(v=1),m===!0&&(v=2),_===!0&&(v=3);let x=o.attributes.position.count*v,A=1;x>t.maxTextureSize&&(A=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let T=new Float32Array(x*A*4*u),R=new Xi(T,x,A,u);R.type=Ge,R.needsUpdate=!0;let I=v*4;for(let S=0;S<u;S++){let L=g[S],F=p[S],z=y[S],G=x*A*4*S;for(let q=0;q<L.count;q++){let W=q*I;f===!0&&(i.fromBufferAttribute(L,q),T[G+W+0]=i.x,T[G+W+1]=i.y,T[G+W+2]=i.z,T[G+W+3]=0),m===!0&&(i.fromBufferAttribute(F,q),T[G+W+4]=i.x,T[G+W+5]=i.y,T[G+W+6]=i.z,T[G+W+7]=0),_===!0&&(i.fromBufferAttribute(z,q),T[G+W+8]=i.x,T[G+W+9]=i.y,T[G+W+10]=i.z,T[G+W+11]=z.itemSize===4?i.w:1)}}d={count:u,texture:R,size:new Q(x,A)},n.set(o,d),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Ev(s,t,e,n){let i=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function a(){i=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var vm=new ve,em=new Ks(1,1),ym=new Xi,Mm=new qi,Sm=new xi,nm=[],im=[],sm=new Float32Array(16),rm=new Float32Array(9),am=new Float32Array(4);function Rr(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=nm[i];if(r===void 0&&(r=new Float32Array(i),nm[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ae(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function we(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Mh(s,t){let e=im[t];e===void 0&&(e=new Int32Array(t),im[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Tv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Av(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2fv(this.addr,t),we(e,t)}}function wv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ae(e,t))return;s.uniform3fv(this.addr,t),we(e,t)}}function Cv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4fv(this.addr,t),we(e,t)}}function Rv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),we(e,t)}else{if(Ae(e,n))return;am.set(n),s.uniformMatrix2fv(this.addr,!1,am),we(e,n)}}function Iv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),we(e,t)}else{if(Ae(e,n))return;rm.set(n),s.uniformMatrix3fv(this.addr,!1,rm),we(e,n)}}function Pv(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),we(e,t)}else{if(Ae(e,n))return;sm.set(n),s.uniformMatrix4fv(this.addr,!1,sm),we(e,n)}}function Lv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Dv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2iv(this.addr,t),we(e,t)}}function Uv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3iv(this.addr,t),we(e,t)}}function Nv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4iv(this.addr,t),we(e,t)}}function Fv(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Ov(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2uiv(this.addr,t),we(e,t)}}function Bv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3uiv(this.addr,t),we(e,t)}}function zv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4uiv(this.addr,t),we(e,t)}}function Vv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(em.compareFunction=mh,r=em):r=vm,e.setTexture2D(t||r,i)}function kv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Mm,i)}function Hv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Sm,i)}function Gv(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||ym,i)}function Wv(s){switch(s){case 5126:return Tv;case 35664:return Av;case 35665:return wv;case 35666:return Cv;case 35674:return Rv;case 35675:return Iv;case 35676:return Pv;case 5124:case 35670:return Lv;case 35667:case 35671:return Dv;case 35668:case 35672:return Uv;case 35669:case 35673:return Nv;case 5125:return Fv;case 36294:return Ov;case 36295:return Bv;case 36296:return zv;case 35678:case 36198:case 36298:case 36306:case 35682:return Vv;case 35679:case 36299:case 36307:return kv;case 35680:case 36300:case 36308:case 36293:return Hv;case 36289:case 36303:case 36311:case 36292:return Gv}}function Xv(s,t){s.uniform1fv(this.addr,t)}function qv(s,t){let e=Rr(t,this.size,2);s.uniform2fv(this.addr,e)}function Yv(s,t){let e=Rr(t,this.size,3);s.uniform3fv(this.addr,e)}function Zv(s,t){let e=Rr(t,this.size,4);s.uniform4fv(this.addr,e)}function Jv(s,t){let e=Rr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function $v(s,t){let e=Rr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Kv(s,t){let e=Rr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Qv(s,t){s.uniform1iv(this.addr,t)}function jv(s,t){s.uniform2iv(this.addr,t)}function ty(s,t){s.uniform3iv(this.addr,t)}function ey(s,t){s.uniform4iv(this.addr,t)}function ny(s,t){s.uniform1uiv(this.addr,t)}function iy(s,t){s.uniform2uiv(this.addr,t)}function sy(s,t){s.uniform3uiv(this.addr,t)}function ry(s,t){s.uniform4uiv(this.addr,t)}function ay(s,t,e){let n=this.cache,i=t.length,r=Mh(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),we(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||vm,r[a])}function oy(s,t,e){let n=this.cache,i=t.length,r=Mh(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),we(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Mm,r[a])}function ly(s,t,e){let n=this.cache,i=t.length,r=Mh(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),we(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||Sm,r[a])}function cy(s,t,e){let n=this.cache,i=t.length,r=Mh(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),we(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||ym,r[a])}function hy(s){switch(s){case 5126:return Xv;case 35664:return qv;case 35665:return Yv;case 35666:return Zv;case 35674:return Jv;case 35675:return $v;case 35676:return Kv;case 5124:case 35670:return Qv;case 35667:case 35671:return jv;case 35668:case 35672:return ty;case 35669:case 35673:return ey;case 5125:return ny;case 36294:return iy;case 36295:return sy;case 36296:return ry;case 35678:case 36198:case 36298:case 36306:case 35682:return ay;case 35679:case 36299:case 36307:return oy;case 35680:case 36300:case 36308:case 36293:return ly;case 36289:case 36303:case 36311:case 36292:return cy}}var Cd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Wv(e.type)}},Rd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=hy(e.type)}},Id=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},wd=/(\w+)(\])?(\[|\.)?/g;function om(s,t){s.seq.push(t),s.map[t.id]=t}function uy(s,t,e){let n=s.name,i=n.length;for(wd.lastIndex=0;;){let r=wd.exec(n),a=wd.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){om(e,c===void 0?new Cd(o,s,t):new Rd(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Id(o),om(e,u)),e=u}}}var Cr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);uy(r,a,this)}}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function lm(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var dy=37297,fy=0;function py(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var cm=new Vt;function my(s){$t._getMatrix(cm,$t.workingColorSpace,s);let t=`mat3( ${cm.elements.map(e=>e.toFixed(4))} )`;switch($t.getTransfer(s)){case ks:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function hm(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+py(s.getShaderSource(t),o)}else return r}function gy(s,t){let e=my(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function _y(s,t){let e;switch(t){case Xu:e="Linear";break;case qu:e="Reinhard";break;case Yu:e="Cineon";break;case Zu:e="ACESFilmic";break;case $u:e="AgX";break;case Ku:e="Neutral";break;case Ju:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var yh=new C;function xy(){$t.getLuminanceCoefficients(yh);let s=yh.x.toFixed(4),t=yh.y.toFixed(4),e=yh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function vy(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(el).join(`
`)}function yy(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function My(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function el(s){return s!==""}function um(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function dm(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Sy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Pd(s){return s.replace(Sy,Ey)}var by=new Map;function Ey(s,t){let e=Yt[t];if(e===void 0){let n=by.get(t);if(n!==void 0)e=Yt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Pd(e)}var Ty=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fm(s){return s.replace(Ty,Ay)}function Ay(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function pm(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function wy(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===nh?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===Eu?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Tn&&(t="SHADOWMAP_TYPE_VSM"),t}function Cy(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Bn:case ni:t="ENVMAP_TYPE_CUBE";break;case is:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Ry(s){let t="ENVMAP_MODE_REFLECTION";return s.envMap&&s.envMapMode===ni&&(t="ENVMAP_MODE_REFRACTION"),t}function Iy(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case _r:t="ENVMAP_BLENDING_MULTIPLY";break;case Gu:t="ENVMAP_BLENDING_MIX";break;case Wu:t="ENVMAP_BLENDING_ADD";break}return t}function Py(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Ly(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=wy(e),c=Cy(e),h=Ry(e),u=Iy(e),d=Py(e),f=vy(e),m=yy(r),_=i.createProgram(),g,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(el).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(el).join(`
`),p.length>0&&(p+=`
`)):(g=[pm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(el).join(`
`),p=[pm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==On?"#define TONE_MAPPING":"",e.toneMapping!==On?Yt.tonemapping_pars_fragment:"",e.toneMapping!==On?_y("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,gy("linearToOutputTexel",e.outputColorSpace),xy(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(el).join(`
`)),a=Pd(a),a=um(a,e),a=dm(a,e),o=Pd(o),o=um(o,e),o=dm(o,e),a=fm(a),o=fm(o),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===gh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===gh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let v=y+g+a,x=y+p+o,A=lm(i,i.VERTEX_SHADER,v),T=lm(i,i.FRAGMENT_SHADER,x);i.attachShader(_,A),i.attachShader(_,T),e.index0AttributeName!==void 0?i.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function R(L){if(s.debug.checkShaderErrors){let F=i.getProgramInfoLog(_)||"",z=i.getShaderInfoLog(A)||"",G=i.getShaderInfoLog(T)||"",q=F.trim(),W=z.trim(),nt=G.trim(),H=!0,ut=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(H=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,A,T);else{let xt=hm(i,A,"vertex"),St=hm(i,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+q+`
`+xt+`
`+St)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(W===""||nt==="")&&(ut=!1);ut&&(L.diagnostics={runnable:H,programLog:q,vertexShader:{log:W,prefix:g},fragmentShader:{log:nt,prefix:p}})}i.deleteShader(A),i.deleteShader(T),I=new Cr(i,_),b=My(i,_)}let I;this.getUniforms=function(){return I===void 0&&R(this),I};let b;this.getAttributes=function(){return b===void 0&&R(this),b};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=i.getProgramParameter(_,dy)),S},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=fy++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=A,this.fragmentShader=T,this}var Dy=0,Ld=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Dd(t),e.set(t,n)),n}},Dd=class{constructor(t){this.id=Dy++,this.code=t,this.usedTimes=0}};function Uy(s,t,e,n,i,r,a){let o=new Yi,l=new Ld,c=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures,f=i.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return c.add(b),b===0?"uv":`uv${b}`}function g(b,S,L,F,z){let G=F.fog,q=z.geometry,W=b.isMeshStandardMaterial?F.environment:null,nt=(b.isMeshStandardMaterial?e:t).get(b.envMap||W),H=nt&&nt.mapping===is?nt.image.height:null,ut=m[b.type];b.precision!==null&&(f=i.getMaxPrecision(b.precision),f!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead."));let xt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,St=xt!==void 0?xt.length:0,Wt=0;q.morphAttributes.position!==void 0&&(Wt=1),q.morphAttributes.normal!==void 0&&(Wt=2),q.morphAttributes.color!==void 0&&(Wt=3);let Kt,ae,jt,Y;if(ut){let ie=Cn[ut];Kt=ie.vertexShader,ae=ie.fragmentShader}else Kt=b.vertexShader,ae=b.fragmentShader,l.update(b),jt=l.getVertexShaderID(b),Y=l.getFragmentShaderID(b);let et=s.getRenderTarget(),Mt=s.state.buffers.depth.getReversed(),Pt=z.isInstancedMesh===!0,Tt=z.isBatchedMesh===!0,Zt=!!b.map,ce=!!b.matcap,P=!!nt,tt=!!b.aoMap,$=!!b.lightMap,J=!!b.bumpMap,Z=!!b.normalMap,ct=!!b.displacementMap,it=!!b.emissiveMap,ht=!!b.metalnessMap,kt=!!b.roughnessMap,zt=b.anisotropy>0,w=b.clearcoat>0,M=b.dispersion>0,O=b.iridescence>0,k=b.sheen>0,j=b.transmission>0,X=zt&&!!b.anisotropyMap,Rt=w&&!!b.clearcoatMap,lt=w&&!!b.clearcoatNormalMap,At=w&&!!b.clearcoatRoughnessMap,wt=O&&!!b.iridescenceMap,st=O&&!!b.iridescenceThicknessMap,_t=k&&!!b.sheenColorMap,Ft=k&&!!b.sheenRoughnessMap,It=!!b.specularMap,pt=!!b.specularColorMap,qt=!!b.specularIntensityMap,D=j&&!!b.transmissionMap,ot=j&&!!b.thicknessMap,dt=!!b.gradientMap,bt=!!b.alphaMap,rt=b.alphaTest>0,K=!!b.alphaHash,Ct=!!b.extensions,Ht=On;b.toneMapped&&(et===null||et.isXRRenderTarget===!0)&&(Ht=s.toneMapping);let he={shaderID:ut,shaderType:b.type,shaderName:b.name,vertexShader:Kt,fragmentShader:ae,defines:b.defines,customVertexShaderID:jt,customFragmentShaderID:Y,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:Tt,batchingColor:Tt&&z._colorsTexture!==null,instancing:Pt,instancingColor:Pt&&z.instanceColor!==null,instancingMorph:Pt&&z.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:et===null?s.outputColorSpace:et.isXRRenderTarget===!0?et.texture.colorSpace:gi,alphaToCoverage:!!b.alphaToCoverage,map:Zt,matcap:ce,envMap:P,envMapMode:P&&nt.mapping,envMapCubeUVHeight:H,aoMap:tt,lightMap:$,bumpMap:J,normalMap:Z,displacementMap:d&&ct,emissiveMap:it,normalMapObjectSpace:Z&&b.normalMapType===sd,normalMapTangentSpace:Z&&b.normalMapType===ii,metalnessMap:ht,roughnessMap:kt,anisotropy:zt,anisotropyMap:X,clearcoat:w,clearcoatMap:Rt,clearcoatNormalMap:lt,clearcoatRoughnessMap:At,dispersion:M,iridescence:O,iridescenceMap:wt,iridescenceThicknessMap:st,sheen:k,sheenColorMap:_t,sheenRoughnessMap:Ft,specularMap:It,specularColorMap:pt,specularIntensityMap:qt,transmission:j,transmissionMap:D,thicknessMap:ot,gradientMap:dt,opaque:b.transparent===!1&&b.blending===pi&&b.alphaToCoverage===!1,alphaMap:bt,alphaTest:rt,alphaHash:K,combine:b.combine,mapUv:Zt&&_(b.map.channel),aoMapUv:tt&&_(b.aoMap.channel),lightMapUv:$&&_(b.lightMap.channel),bumpMapUv:J&&_(b.bumpMap.channel),normalMapUv:Z&&_(b.normalMap.channel),displacementMapUv:ct&&_(b.displacementMap.channel),emissiveMapUv:it&&_(b.emissiveMap.channel),metalnessMapUv:ht&&_(b.metalnessMap.channel),roughnessMapUv:kt&&_(b.roughnessMap.channel),anisotropyMapUv:X&&_(b.anisotropyMap.channel),clearcoatMapUv:Rt&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:lt&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:At&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:wt&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:st&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:_t&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:Ft&&_(b.sheenRoughnessMap.channel),specularMapUv:It&&_(b.specularMap.channel),specularColorMapUv:pt&&_(b.specularColorMap.channel),specularIntensityMapUv:qt&&_(b.specularIntensityMap.channel),transmissionMapUv:D&&_(b.transmissionMap.channel),thicknessMapUv:ot&&_(b.thicknessMap.channel),alphaMapUv:bt&&_(b.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(Z||zt),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!q.attributes.uv&&(Zt||bt),fog:!!G,useFog:b.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Mt,skinning:z.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:St,morphTextureStride:Wt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&L.length>0,shadowMapType:s.shadowMap.type,toneMapping:Ht,decodeVideoTexture:Zt&&b.map.isVideoTexture===!0&&$t.getTransfer(b.map.colorSpace)===re,decodeVideoTextureEmissive:it&&b.emissiveMap.isVideoTexture===!0&&$t.getTransfer(b.emissiveMap.colorSpace)===re,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===An,flipSided:b.side===Oe,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Ct&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ct&&b.extensions.multiDraw===!0||Tt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return he.vertexUv1s=c.has(1),he.vertexUv2s=c.has(2),he.vertexUv3s=c.has(3),c.clear(),he}function p(b){let S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(let L in b.defines)S.push(L),S.push(b.defines[L]);return b.isRawShaderMaterial===!1&&(y(S,b),v(S,b),S.push(s.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function y(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function v(b,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),S.gradientMap&&o.enable(22),b.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),b.push(o.mask)}function x(b){let S=m[b.type],L;if(S){let F=Cn[S];L=gd.clone(F.uniforms)}else L=b.uniforms;return L}function A(b,S){let L;for(let F=0,z=h.length;F<z;F++){let G=h[F];if(G.cacheKey===S){L=G,++L.usedTimes;break}}return L===void 0&&(L=new Ly(s,S,b,r),h.push(L)),L}function T(b){if(--b.usedTimes===0){let S=h.indexOf(b);h[S]=h[h.length-1],h.pop(),b.destroy()}}function R(b){l.remove(b)}function I(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:x,acquireProgram:A,releaseProgram:T,releaseShaderCache:R,programs:h,dispose:I}}function Ny(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function Fy(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function mm(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function gm(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,d,f,m,_,g){let p=s[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},s[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=_,p.group=g),t++,p}function o(u,d,f,m,_,g){let p=a(u,d,f,m,_,g);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function l(u,d,f,m,_,g){let p=a(u,d,f,m,_,g);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||Fy),n.length>1&&n.sort(d||mm),i.length>1&&i.sort(d||mm)}function h(){for(let u=t,d=s.length;u<d;u++){let f=s[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function Oy(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new gm,s.set(n,[a])):i>=r.length?(a=new gm,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function By(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new gt};break;case"SpotLight":e={position:new C,direction:new C,color:new gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new gt,groundColor:new gt};break;case"RectAreaLight":e={color:new gt,position:new C,halfWidth:new C,halfHeight:new C};break}return s[t.id]=e,e}}}function zy(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var Vy=0;function ky(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Hy(s){let t=new By,e=zy(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new C);let i=new C,r=new Ot,a=new Ot;function o(c){let h=0,u=0,d=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let f=0,m=0,_=0,g=0,p=0,y=0,v=0,x=0,A=0,T=0,R=0;c.sort(ky);for(let b=0,S=c.length;b<S;b++){let L=c[b],F=L.color,z=L.intensity,G=L.distance,q=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=F.r*z,u+=F.g*z,d+=F.b*z;else if(L.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(L.sh.coefficients[W],z);R++}else if(L.isDirectionalLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let nt=L.shadow,H=e.get(L);H.shadowIntensity=nt.intensity,H.shadowBias=nt.bias,H.shadowNormalBias=nt.normalBias,H.shadowRadius=nt.radius,H.shadowMapSize=nt.mapSize,n.directionalShadow[f]=H,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=L.shadow.matrix,y++}n.directional[f]=W,f++}else if(L.isSpotLight){let W=t.get(L);W.position.setFromMatrixPosition(L.matrixWorld),W.color.copy(F).multiplyScalar(z),W.distance=G,W.coneCos=Math.cos(L.angle),W.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),W.decay=L.decay,n.spot[_]=W;let nt=L.shadow;if(L.map&&(n.spotLightMap[A]=L.map,A++,nt.updateMatrices(L),L.castShadow&&T++),n.spotLightMatrix[_]=nt.matrix,L.castShadow){let H=e.get(L);H.shadowIntensity=nt.intensity,H.shadowBias=nt.bias,H.shadowNormalBias=nt.normalBias,H.shadowRadius=nt.radius,H.shadowMapSize=nt.mapSize,n.spotShadow[_]=H,n.spotShadowMap[_]=q,x++}_++}else if(L.isRectAreaLight){let W=t.get(L);W.color.copy(F).multiplyScalar(z),W.halfWidth.set(L.width*.5,0,0),W.halfHeight.set(0,L.height*.5,0),n.rectArea[g]=W,g++}else if(L.isPointLight){let W=t.get(L);if(W.color.copy(L.color).multiplyScalar(L.intensity),W.distance=L.distance,W.decay=L.decay,L.castShadow){let nt=L.shadow,H=e.get(L);H.shadowIntensity=nt.intensity,H.shadowBias=nt.bias,H.shadowNormalBias=nt.normalBias,H.shadowRadius=nt.radius,H.shadowMapSize=nt.mapSize,H.shadowCameraNear=nt.camera.near,H.shadowCameraFar=nt.camera.far,n.pointShadow[m]=H,n.pointShadowMap[m]=q,n.pointShadowMatrix[m]=L.shadow.matrix,v++}n.point[m]=W,m++}else if(L.isHemisphereLight){let W=t.get(L);W.skyColor.copy(L.color).multiplyScalar(z),W.groundColor.copy(L.groundColor).multiplyScalar(z),n.hemi[p]=W,p++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ft.LTC_FLOAT_1,n.rectAreaLTC2=ft.LTC_FLOAT_2):(n.rectAreaLTC1=ft.LTC_HALF_1,n.rectAreaLTC2=ft.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let I=n.hash;(I.directionalLength!==f||I.pointLength!==m||I.spotLength!==_||I.rectAreaLength!==g||I.hemiLength!==p||I.numDirectionalShadows!==y||I.numPointShadows!==v||I.numSpotShadows!==x||I.numSpotMaps!==A||I.numLightProbes!==R)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=x+A-T,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=R,I.directionalLength=f,I.pointLength=m,I.spotLength=_,I.rectAreaLength=g,I.hemiLength=p,I.numDirectionalShadows=y,I.numPointShadows=v,I.numSpotShadows=x,I.numSpotMaps=A,I.numLightProbes=R,n.version=Vy++)}function l(c,h){let u=0,d=0,f=0,m=0,_=0,g=h.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){let v=c[p];if(v.isDirectionalLight){let x=n.directional[u];x.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),u++}else if(v.isSpotLight){let x=n.spot[f];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),f++}else if(v.isRectAreaLight){let x=n.rectArea[m];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),a.identity(),r.copy(v.matrixWorld),r.premultiply(g),a.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),m++}else if(v.isPointLight){let x=n.point[d];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),d++}else if(v.isHemisphereLight){let x=n.hemi[_];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:o,setupView:l,state:n}}function _m(s){let t=new Hy(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Gy(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new _m(s),t.set(i,[o])):r>=a.length?(o=new _m(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Wy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Xy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function qy(s,t,e){let n=new ti,i=new Q,r=new Q,a=new Qt,o=new hr({depthPacking:id}),l=new ur,c={},h=e.maxTextureSize,u={[Dn]:Oe,[Oe]:Dn,[An]:An},d=new $e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Q},radius:{value:4}},vertexShader:Wy,fragmentShader:Xy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new Gt;m.setAttribute("position",new ne(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new me(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=nh;let p=this.type;this.render=function(T,R,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;let b=s.getRenderTarget(),S=s.getActiveCubeFace(),L=s.getActiveMipmapLevel(),F=s.state;F.setBlending(Fn),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let z=p!==Tn&&this.type===Tn,G=p===Tn&&this.type!==Tn;for(let q=0,W=T.length;q<W;q++){let nt=T[q],H=nt.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",nt,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;i.copy(H.mapSize);let ut=H.getFrameExtents();if(i.multiply(ut),r.copy(H.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/ut.x),i.x=r.x*ut.x,H.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/ut.y),i.y=r.y*ut.y,H.mapSize.y=r.y)),H.map===null||z===!0||G===!0){let St=this.type!==Tn?{minFilter:Re,magFilter:Re}:{};H.map!==null&&H.map.dispose(),H.map=new on(i.x,i.y,St),H.map.texture.name=nt.name+".shadowMap",H.camera.updateProjectionMatrix()}s.setRenderTarget(H.map),s.clear();let xt=H.getViewportCount();for(let St=0;St<xt;St++){let Wt=H.getViewport(St);a.set(r.x*Wt.x,r.y*Wt.y,r.x*Wt.z,r.y*Wt.w),F.viewport(a),H.updateMatrices(nt,St),n=H.getFrustum(),x(R,I,H.camera,nt,this.type)}H.isPointLightShadow!==!0&&this.type===Tn&&y(H,I),H.needsUpdate=!1}p=this.type,g.needsUpdate=!1,s.setRenderTarget(b,S,L)};function y(T,R){let I=t.update(_);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new on(i.x,i.y)),d.uniforms.shadow_pass.value=T.map.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(R,null,I,d,_,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(R,null,I,f,_,null)}function v(T,R,I,b){let S=null,L=I.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(L!==void 0)S=L;else if(S=I.isPointLight===!0?l:o,s.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let F=S.uuid,z=R.uuid,G=c[F];G===void 0&&(G={},c[F]=G);let q=G[z];q===void 0&&(q=S.clone(),G[z]=q,R.addEventListener("dispose",A)),S=q}if(S.visible=R.visible,S.wireframe=R.wireframe,b===Tn?S.side=R.shadowSide!==null?R.shadowSide:R.side:S.side=R.shadowSide!==null?R.shadowSide:u[R.side],S.alphaMap=R.alphaMap,S.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,S.map=R.map,S.clipShadows=R.clipShadows,S.clippingPlanes=R.clippingPlanes,S.clipIntersection=R.clipIntersection,S.displacementMap=R.displacementMap,S.displacementScale=R.displacementScale,S.displacementBias=R.displacementBias,S.wireframeLinewidth=R.wireframeLinewidth,S.linewidth=R.linewidth,I.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let F=s.properties.get(S);F.light=I}return S}function x(T,R,I,b,S){if(T.visible===!1)return;if(T.layers.test(R.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&S===Tn)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,T.matrixWorld);let z=t.update(T),G=T.material;if(Array.isArray(G)){let q=z.groups;for(let W=0,nt=q.length;W<nt;W++){let H=q[W],ut=G[H.materialIndex];if(ut&&ut.visible){let xt=v(T,ut,b,S);T.onBeforeShadow(s,T,R,I,z,xt,H),s.renderBufferDirect(I,null,z,xt,T,H),T.onAfterShadow(s,T,R,I,z,xt,H)}}}else if(G.visible){let q=v(T,G,b,S);T.onBeforeShadow(s,T,R,I,z,q,null),s.renderBufferDirect(I,null,z,q,T,null),T.onAfterShadow(s,T,R,I,z,q,null)}}let F=T.children;for(let z=0,G=F.length;z<G;z++)x(F[z],R,I,b,S)}function A(T){T.target.removeEventListener("dispose",A);for(let I in c){let b=c[I],S=T.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}var Yy={[uo]:fo,[po]:_o,[mo]:xo,[mi]:go,[fo]:uo,[_o]:po,[xo]:mo,[go]:mi};function Zy(s,t){function e(){let D=!1,ot=new Qt,dt=null,bt=new Qt(0,0,0,0);return{setMask:function(rt){dt!==rt&&!D&&(s.colorMask(rt,rt,rt,rt),dt=rt)},setLocked:function(rt){D=rt},setClear:function(rt,K,Ct,Ht,he){he===!0&&(rt*=Ht,K*=Ht,Ct*=Ht),ot.set(rt,K,Ct,Ht),bt.equals(ot)===!1&&(s.clearColor(rt,K,Ct,Ht),bt.copy(ot))},reset:function(){D=!1,dt=null,bt.set(-1,0,0,0)}}}function n(){let D=!1,ot=!1,dt=null,bt=null,rt=null;return{setReversed:function(K){if(ot!==K){let Ct=t.get("EXT_clip_control");K?Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.ZERO_TO_ONE_EXT):Ct.clipControlEXT(Ct.LOWER_LEFT_EXT,Ct.NEGATIVE_ONE_TO_ONE_EXT),ot=K;let Ht=rt;rt=null,this.setClear(Ht)}},getReversed:function(){return ot},setTest:function(K){K?et(s.DEPTH_TEST):Mt(s.DEPTH_TEST)},setMask:function(K){dt!==K&&!D&&(s.depthMask(K),dt=K)},setFunc:function(K){if(ot&&(K=Yy[K]),bt!==K){switch(K){case uo:s.depthFunc(s.NEVER);break;case fo:s.depthFunc(s.ALWAYS);break;case po:s.depthFunc(s.LESS);break;case mi:s.depthFunc(s.LEQUAL);break;case mo:s.depthFunc(s.EQUAL);break;case go:s.depthFunc(s.GEQUAL);break;case _o:s.depthFunc(s.GREATER);break;case xo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}bt=K}},setLocked:function(K){D=K},setClear:function(K){rt!==K&&(ot&&(K=1-K),s.clearDepth(K),rt=K)},reset:function(){D=!1,dt=null,bt=null,rt=null,ot=!1}}}function i(){let D=!1,ot=null,dt=null,bt=null,rt=null,K=null,Ct=null,Ht=null,he=null;return{setTest:function(ie){D||(ie?et(s.STENCIL_TEST):Mt(s.STENCIL_TEST))},setMask:function(ie){ot!==ie&&!D&&(s.stencilMask(ie),ot=ie)},setFunc:function(ie,kn,Rn){(dt!==ie||bt!==kn||rt!==Rn)&&(s.stencilFunc(ie,kn,Rn),dt=ie,bt=kn,rt=Rn)},setOp:function(ie,kn,Rn){(K!==ie||Ct!==kn||Ht!==Rn)&&(s.stencilOp(ie,kn,Rn),K=ie,Ct=kn,Ht=Rn)},setLocked:function(ie){D=ie},setClear:function(ie){he!==ie&&(s.clearStencil(ie),he=ie)},reset:function(){D=!1,ot=null,dt=null,bt=null,rt=null,K=null,Ct=null,Ht=null,he=null}}}let r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,f=[],m=null,_=!1,g=null,p=null,y=null,v=null,x=null,A=null,T=null,R=new gt(0,0,0),I=0,b=!1,S=null,L=null,F=null,z=null,G=null,q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,nt=0,H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?(nt=parseFloat(/^WebGL (\d)/.exec(H)[1]),W=nt>=1):H.indexOf("OpenGL ES")!==-1&&(nt=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),W=nt>=2);let ut=null,xt={},St=s.getParameter(s.SCISSOR_BOX),Wt=s.getParameter(s.VIEWPORT),Kt=new Qt().fromArray(St),ae=new Qt().fromArray(Wt);function jt(D,ot,dt,bt){let rt=new Uint8Array(4),K=s.createTexture();s.bindTexture(D,K),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ct=0;Ct<dt;Ct++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(ot,0,s.RGBA,1,1,bt,0,s.RGBA,s.UNSIGNED_BYTE,rt):s.texImage2D(ot+Ct,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,rt);return K}let Y={};Y[s.TEXTURE_2D]=jt(s.TEXTURE_2D,s.TEXTURE_2D,1),Y[s.TEXTURE_CUBE_MAP]=jt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[s.TEXTURE_2D_ARRAY]=jt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Y[s.TEXTURE_3D]=jt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),et(s.DEPTH_TEST),a.setFunc(mi),J(!1),Z(eh),et(s.CULL_FACE),tt(Fn);function et(D){h[D]!==!0&&(s.enable(D),h[D]=!0)}function Mt(D){h[D]!==!1&&(s.disable(D),h[D]=!1)}function Pt(D,ot){return u[D]!==ot?(s.bindFramebuffer(D,ot),u[D]=ot,D===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ot),D===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ot),!0):!1}function Tt(D,ot){let dt=f,bt=!1;if(D){dt=d.get(ot),dt===void 0&&(dt=[],d.set(ot,dt));let rt=D.textures;if(dt.length!==rt.length||dt[0]!==s.COLOR_ATTACHMENT0){for(let K=0,Ct=rt.length;K<Ct;K++)dt[K]=s.COLOR_ATTACHMENT0+K;dt.length=rt.length,bt=!0}}else dt[0]!==s.BACK&&(dt[0]=s.BACK,bt=!0);bt&&s.drawBuffers(dt)}function Zt(D){return m!==D?(s.useProgram(D),m=D,!0):!1}let ce={[Kn]:s.FUNC_ADD,[Au]:s.FUNC_SUBTRACT,[wu]:s.FUNC_REVERSE_SUBTRACT};ce[Cu]=s.MIN,ce[Ru]=s.MAX;let P={[Iu]:s.ZERO,[Pu]:s.ONE,[Lu]:s.SRC_COLOR,[Jr]:s.SRC_ALPHA,[Bu]:s.SRC_ALPHA_SATURATE,[Fu]:s.DST_COLOR,[Uu]:s.DST_ALPHA,[Du]:s.ONE_MINUS_SRC_COLOR,[$r]:s.ONE_MINUS_SRC_ALPHA,[Ou]:s.ONE_MINUS_DST_COLOR,[Nu]:s.ONE_MINUS_DST_ALPHA,[zu]:s.CONSTANT_COLOR,[Vu]:s.ONE_MINUS_CONSTANT_COLOR,[ku]:s.CONSTANT_ALPHA,[Hu]:s.ONE_MINUS_CONSTANT_ALPHA};function tt(D,ot,dt,bt,rt,K,Ct,Ht,he,ie){if(D===Fn){_===!0&&(Mt(s.BLEND),_=!1);return}if(_===!1&&(et(s.BLEND),_=!0),D!==Tu){if(D!==g||ie!==b){if((p!==Kn||x!==Kn)&&(s.blendEquation(s.FUNC_ADD),p=Kn,x=Kn),ie)switch(D){case pi:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ih:s.blendFunc(s.ONE,s.ONE);break;case sh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case rh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case pi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ih:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case sh:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case rh:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}y=null,v=null,A=null,T=null,R.set(0,0,0),I=0,g=D,b=ie}return}rt=rt||ot,K=K||dt,Ct=Ct||bt,(ot!==p||rt!==x)&&(s.blendEquationSeparate(ce[ot],ce[rt]),p=ot,x=rt),(dt!==y||bt!==v||K!==A||Ct!==T)&&(s.blendFuncSeparate(P[dt],P[bt],P[K],P[Ct]),y=dt,v=bt,A=K,T=Ct),(Ht.equals(R)===!1||he!==I)&&(s.blendColor(Ht.r,Ht.g,Ht.b,he),R.copy(Ht),I=he),g=D,b=!1}function $(D,ot){D.side===An?Mt(s.CULL_FACE):et(s.CULL_FACE);let dt=D.side===Oe;ot&&(dt=!dt),J(dt),D.blending===pi&&D.transparent===!1?tt(Fn):tt(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let bt=D.stencilWrite;o.setTest(bt),bt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),it(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?et(s.SAMPLE_ALPHA_TO_COVERAGE):Mt(s.SAMPLE_ALPHA_TO_COVERAGE)}function J(D){S!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),S=D)}function Z(D){D!==Su?(et(s.CULL_FACE),D!==L&&(D===eh?s.cullFace(s.BACK):D===bu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Mt(s.CULL_FACE),L=D}function ct(D){D!==F&&(W&&s.lineWidth(D),F=D)}function it(D,ot,dt){D?(et(s.POLYGON_OFFSET_FILL),(z!==ot||G!==dt)&&(s.polygonOffset(ot,dt),z=ot,G=dt)):Mt(s.POLYGON_OFFSET_FILL)}function ht(D){D?et(s.SCISSOR_TEST):Mt(s.SCISSOR_TEST)}function kt(D){D===void 0&&(D=s.TEXTURE0+q-1),ut!==D&&(s.activeTexture(D),ut=D)}function zt(D,ot,dt){dt===void 0&&(ut===null?dt=s.TEXTURE0+q-1:dt=ut);let bt=xt[dt];bt===void 0&&(bt={type:void 0,texture:void 0},xt[dt]=bt),(bt.type!==D||bt.texture!==ot)&&(ut!==dt&&(s.activeTexture(dt),ut=dt),s.bindTexture(D,ot||Y[D]),bt.type=D,bt.texture=ot)}function w(){let D=xt[ut];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function M(){try{s.compressedTexImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function O(){try{s.compressedTexImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function k(){try{s.texSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function j(){try{s.texSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function X(){try{s.compressedTexSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Rt(){try{s.compressedTexSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function lt(){try{s.texStorage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function At(){try{s.texStorage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function wt(){try{s.texImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function st(){try{s.texImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function _t(D){Kt.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),Kt.copy(D))}function Ft(D){ae.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),ae.copy(D))}function It(D,ot){let dt=c.get(ot);dt===void 0&&(dt=new WeakMap,c.set(ot,dt));let bt=dt.get(D);bt===void 0&&(bt=s.getUniformBlockIndex(ot,D.name),dt.set(D,bt))}function pt(D,ot){let bt=c.get(ot).get(D);l.get(ot)!==bt&&(s.uniformBlockBinding(ot,bt,D.__bindingPointIndex),l.set(ot,bt))}function qt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},ut=null,xt={},u={},d=new WeakMap,f=[],m=null,_=!1,g=null,p=null,y=null,v=null,x=null,A=null,T=null,R=new gt(0,0,0),I=0,b=!1,S=null,L=null,F=null,z=null,G=null,Kt.set(0,0,s.canvas.width,s.canvas.height),ae.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:et,disable:Mt,bindFramebuffer:Pt,drawBuffers:Tt,useProgram:Zt,setBlending:tt,setMaterial:$,setFlipSided:J,setCullFace:Z,setLineWidth:ct,setPolygonOffset:it,setScissorTest:ht,activeTexture:kt,bindTexture:zt,unbindTexture:w,compressedTexImage2D:M,compressedTexImage3D:O,texImage2D:wt,texImage3D:st,updateUBOMapping:It,uniformBlockBinding:pt,texStorage2D:lt,texStorage3D:At,texSubImage2D:k,texSubImage3D:j,compressedTexSubImage2D:X,compressedTexSubImage3D:Rt,scissor:_t,viewport:Ft,reset:qt}}function Jy(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Q,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(w,M){return f?new OffscreenCanvas(w,M):Gs("canvas")}function _(w,M,O){let k=1,j=zt(w);if((j.width>O||j.height>O)&&(k=O/Math.max(j.width,j.height)),k<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){let X=Math.floor(k*j.width),Rt=Math.floor(k*j.height);u===void 0&&(u=m(X,Rt));let lt=M?m(X,Rt):u;return lt.width=X,lt.height=Rt,lt.getContext("2d").drawImage(w,0,0,X,Rt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+X+"x"+Rt+")."),lt}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),w;return w}function g(w){return w.generateMipmaps}function p(w){s.generateMipmap(w)}function y(w){return w.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?s.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function v(w,M,O,k,j=!1){if(w!==null){if(s[w]!==void 0)return s[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let X=M;if(M===s.RED&&(O===s.FLOAT&&(X=s.R32F),O===s.HALF_FLOAT&&(X=s.R16F),O===s.UNSIGNED_BYTE&&(X=s.R8)),M===s.RED_INTEGER&&(O===s.UNSIGNED_BYTE&&(X=s.R8UI),O===s.UNSIGNED_SHORT&&(X=s.R16UI),O===s.UNSIGNED_INT&&(X=s.R32UI),O===s.BYTE&&(X=s.R8I),O===s.SHORT&&(X=s.R16I),O===s.INT&&(X=s.R32I)),M===s.RG&&(O===s.FLOAT&&(X=s.RG32F),O===s.HALF_FLOAT&&(X=s.RG16F),O===s.UNSIGNED_BYTE&&(X=s.RG8)),M===s.RG_INTEGER&&(O===s.UNSIGNED_BYTE&&(X=s.RG8UI),O===s.UNSIGNED_SHORT&&(X=s.RG16UI),O===s.UNSIGNED_INT&&(X=s.RG32UI),O===s.BYTE&&(X=s.RG8I),O===s.SHORT&&(X=s.RG16I),O===s.INT&&(X=s.RG32I)),M===s.RGB_INTEGER&&(O===s.UNSIGNED_BYTE&&(X=s.RGB8UI),O===s.UNSIGNED_SHORT&&(X=s.RGB16UI),O===s.UNSIGNED_INT&&(X=s.RGB32UI),O===s.BYTE&&(X=s.RGB8I),O===s.SHORT&&(X=s.RGB16I),O===s.INT&&(X=s.RGB32I)),M===s.RGBA_INTEGER&&(O===s.UNSIGNED_BYTE&&(X=s.RGBA8UI),O===s.UNSIGNED_SHORT&&(X=s.RGBA16UI),O===s.UNSIGNED_INT&&(X=s.RGBA32UI),O===s.BYTE&&(X=s.RGBA8I),O===s.SHORT&&(X=s.RGBA16I),O===s.INT&&(X=s.RGBA32I)),M===s.RGB&&(O===s.UNSIGNED_INT_5_9_9_9_REV&&(X=s.RGB9_E5),O===s.UNSIGNED_INT_10F_11F_11F_REV&&(X=s.R11F_G11F_B10F)),M===s.RGBA){let Rt=j?ks:$t.getTransfer(k);O===s.FLOAT&&(X=s.RGBA32F),O===s.HALF_FLOAT&&(X=s.RGBA16F),O===s.UNSIGNED_BYTE&&(X=Rt===re?s.SRGB8_ALPHA8:s.RGBA8),O===s.UNSIGNED_SHORT_4_4_4_4&&(X=s.RGBA4),O===s.UNSIGNED_SHORT_5_5_5_1&&(X=s.RGB5_A1)}return(X===s.R16F||X===s.R32F||X===s.RG16F||X===s.RG32F||X===s.RGBA16F||X===s.RGBA32F)&&t.get("EXT_color_buffer_float"),X}function x(w,M){let O;return w?M===null||M===zn||M===os?O=s.DEPTH24_STENCIL8:M===Ge?O=s.DEPTH32F_STENCIL8:M===rs&&(O=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===zn||M===os?O=s.DEPTH_COMPONENT24:M===Ge?O=s.DEPTH_COMPONENT32F:M===rs&&(O=s.DEPTH_COMPONENT16),O}function A(w,M){return g(w)===!0||w.isFramebufferTexture&&w.minFilter!==Re&&w.minFilter!==Se?Math.log2(Math.max(M.width,M.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?M.mipmaps.length:1}function T(w){let M=w.target;M.removeEventListener("dispose",T),I(M),M.isVideoTexture&&h.delete(M)}function R(w){let M=w.target;M.removeEventListener("dispose",R),S(M)}function I(w){let M=n.get(w);if(M.__webglInit===void 0)return;let O=w.source,k=d.get(O);if(k){let j=k[M.__cacheKey];j.usedTimes--,j.usedTimes===0&&b(w),Object.keys(k).length===0&&d.delete(O)}n.remove(w)}function b(w){let M=n.get(w);s.deleteTexture(M.__webglTexture);let O=w.source,k=d.get(O);delete k[M.__cacheKey],a.memory.textures--}function S(w){let M=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let k=0;k<6;k++){if(Array.isArray(M.__webglFramebuffer[k]))for(let j=0;j<M.__webglFramebuffer[k].length;j++)s.deleteFramebuffer(M.__webglFramebuffer[k][j]);else s.deleteFramebuffer(M.__webglFramebuffer[k]);M.__webglDepthbuffer&&s.deleteRenderbuffer(M.__webglDepthbuffer[k])}else{if(Array.isArray(M.__webglFramebuffer))for(let k=0;k<M.__webglFramebuffer.length;k++)s.deleteFramebuffer(M.__webglFramebuffer[k]);else s.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&s.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&s.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let k=0;k<M.__webglColorRenderbuffer.length;k++)M.__webglColorRenderbuffer[k]&&s.deleteRenderbuffer(M.__webglColorRenderbuffer[k]);M.__webglDepthRenderbuffer&&s.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let O=w.textures;for(let k=0,j=O.length;k<j;k++){let X=n.get(O[k]);X.__webglTexture&&(s.deleteTexture(X.__webglTexture),a.memory.textures--),n.remove(O[k])}n.remove(w)}let L=0;function F(){L=0}function z(){let w=L;return w>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+i.maxTextures),L+=1,w}function G(w){let M=[];return M.push(w.wrapS),M.push(w.wrapT),M.push(w.wrapR||0),M.push(w.magFilter),M.push(w.minFilter),M.push(w.anisotropy),M.push(w.internalFormat),M.push(w.format),M.push(w.type),M.push(w.generateMipmaps),M.push(w.premultiplyAlpha),M.push(w.flipY),M.push(w.unpackAlignment),M.push(w.colorSpace),M.join()}function q(w,M){let O=n.get(w);if(w.isVideoTexture&&ht(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&O.__version!==w.version){let k=w.image;if(k===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(k.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(O,w,M);return}}else w.isExternalTexture&&(O.__webglTexture=w.sourceTexture?w.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,O.__webglTexture,s.TEXTURE0+M)}function W(w,M){let O=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&O.__version!==w.version){Y(O,w,M);return}e.bindTexture(s.TEXTURE_2D_ARRAY,O.__webglTexture,s.TEXTURE0+M)}function nt(w,M){let O=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&O.__version!==w.version){Y(O,w,M);return}e.bindTexture(s.TEXTURE_3D,O.__webglTexture,s.TEXTURE0+M)}function H(w,M){let O=n.get(w);if(w.version>0&&O.__version!==w.version){et(O,w,M);return}e.bindTexture(s.TEXTURE_CUBE_MAP,O.__webglTexture,s.TEXTURE0+M)}let ut={[Os]:s.REPEAT,[nn]:s.CLAMP_TO_EDGE,[Bs]:s.MIRRORED_REPEAT},xt={[Re]:s.NEAREST,[ah]:s.NEAREST_MIPMAP_NEAREST,[ss]:s.NEAREST_MIPMAP_LINEAR,[Se]:s.LINEAR,[yr]:s.LINEAR_MIPMAP_NEAREST,[wn]:s.LINEAR_MIPMAP_LINEAR},St={[rd]:s.NEVER,[ud]:s.ALWAYS,[ad]:s.LESS,[mh]:s.LEQUAL,[od]:s.EQUAL,[hd]:s.GEQUAL,[ld]:s.GREATER,[cd]:s.NOTEQUAL};function Wt(w,M){if(M.type===Ge&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===Se||M.magFilter===yr||M.magFilter===ss||M.magFilter===wn||M.minFilter===Se||M.minFilter===yr||M.minFilter===ss||M.minFilter===wn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(w,s.TEXTURE_WRAP_S,ut[M.wrapS]),s.texParameteri(w,s.TEXTURE_WRAP_T,ut[M.wrapT]),(w===s.TEXTURE_3D||w===s.TEXTURE_2D_ARRAY)&&s.texParameteri(w,s.TEXTURE_WRAP_R,ut[M.wrapR]),s.texParameteri(w,s.TEXTURE_MAG_FILTER,xt[M.magFilter]),s.texParameteri(w,s.TEXTURE_MIN_FILTER,xt[M.minFilter]),M.compareFunction&&(s.texParameteri(w,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(w,s.TEXTURE_COMPARE_FUNC,St[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Re||M.minFilter!==ss&&M.minFilter!==wn||M.type===Ge&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let O=t.get("EXT_texture_filter_anisotropic");s.texParameterf(w,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,i.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function Kt(w,M){let O=!1;w.__webglInit===void 0&&(w.__webglInit=!0,M.addEventListener("dispose",T));let k=M.source,j=d.get(k);j===void 0&&(j={},d.set(k,j));let X=G(M);if(X!==w.__cacheKey){j[X]===void 0&&(j[X]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,O=!0),j[X].usedTimes++;let Rt=j[w.__cacheKey];Rt!==void 0&&(j[w.__cacheKey].usedTimes--,Rt.usedTimes===0&&b(M)),w.__cacheKey=X,w.__webglTexture=j[X].texture}return O}function ae(w,M,O){return Math.floor(Math.floor(w/O)/M)}function jt(w,M,O,k){let X=w.updateRanges;if(X.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,M.width,M.height,O,k,M.data);else{X.sort((st,_t)=>st.start-_t.start);let Rt=0;for(let st=1;st<X.length;st++){let _t=X[Rt],Ft=X[st],It=_t.start+_t.count,pt=ae(Ft.start,M.width,4),qt=ae(_t.start,M.width,4);Ft.start<=It+1&&pt===qt&&ae(Ft.start+Ft.count-1,M.width,4)===pt?_t.count=Math.max(_t.count,Ft.start+Ft.count-_t.start):(++Rt,X[Rt]=Ft)}X.length=Rt+1;let lt=s.getParameter(s.UNPACK_ROW_LENGTH),At=s.getParameter(s.UNPACK_SKIP_PIXELS),wt=s.getParameter(s.UNPACK_SKIP_ROWS);s.pixelStorei(s.UNPACK_ROW_LENGTH,M.width);for(let st=0,_t=X.length;st<_t;st++){let Ft=X[st],It=Math.floor(Ft.start/4),pt=Math.ceil(Ft.count/4),qt=It%M.width,D=Math.floor(It/M.width),ot=pt,dt=1;s.pixelStorei(s.UNPACK_SKIP_PIXELS,qt),s.pixelStorei(s.UNPACK_SKIP_ROWS,D),e.texSubImage2D(s.TEXTURE_2D,0,qt,D,ot,dt,O,k,M.data)}w.clearUpdateRanges(),s.pixelStorei(s.UNPACK_ROW_LENGTH,lt),s.pixelStorei(s.UNPACK_SKIP_PIXELS,At),s.pixelStorei(s.UNPACK_SKIP_ROWS,wt)}}function Y(w,M,O){let k=s.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(k=s.TEXTURE_2D_ARRAY),M.isData3DTexture&&(k=s.TEXTURE_3D);let j=Kt(w,M),X=M.source;e.bindTexture(k,w.__webglTexture,s.TEXTURE0+O);let Rt=n.get(X);if(X.version!==Rt.__version||j===!0){e.activeTexture(s.TEXTURE0+O);let lt=$t.getPrimaries($t.workingColorSpace),At=M.colorSpace===Vn?null:$t.getPrimaries(M.colorSpace),wt=M.colorSpace===Vn||lt===At?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,M.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,M.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);let st=_(M.image,!1,i.maxTextureSize);st=kt(M,st);let _t=r.convert(M.format,M.colorSpace),Ft=r.convert(M.type),It=v(M.internalFormat,_t,Ft,M.colorSpace,M.isVideoTexture);Wt(k,M);let pt,qt=M.mipmaps,D=M.isVideoTexture!==!0,ot=Rt.__version===void 0||j===!0,dt=X.dataReady,bt=A(M,st);if(M.isDepthTexture)It=x(M.format===ls,M.type),ot&&(D?e.texStorage2D(s.TEXTURE_2D,1,It,st.width,st.height):e.texImage2D(s.TEXTURE_2D,0,It,st.width,st.height,0,_t,Ft,null));else if(M.isDataTexture)if(qt.length>0){D&&ot&&e.texStorage2D(s.TEXTURE_2D,bt,It,qt[0].width,qt[0].height);for(let rt=0,K=qt.length;rt<K;rt++)pt=qt[rt],D?dt&&e.texSubImage2D(s.TEXTURE_2D,rt,0,0,pt.width,pt.height,_t,Ft,pt.data):e.texImage2D(s.TEXTURE_2D,rt,It,pt.width,pt.height,0,_t,Ft,pt.data);M.generateMipmaps=!1}else D?(ot&&e.texStorage2D(s.TEXTURE_2D,bt,It,st.width,st.height),dt&&jt(M,st,_t,Ft)):e.texImage2D(s.TEXTURE_2D,0,It,st.width,st.height,0,_t,Ft,st.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){D&&ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,bt,It,qt[0].width,qt[0].height,st.depth);for(let rt=0,K=qt.length;rt<K;rt++)if(pt=qt[rt],M.format!==Fe)if(_t!==null)if(D){if(dt)if(M.layerUpdates.size>0){let Ct=_h(pt.width,pt.height,M.format,M.type);for(let Ht of M.layerUpdates){let he=pt.data.subarray(Ht*Ct/pt.data.BYTES_PER_ELEMENT,(Ht+1)*Ct/pt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,rt,0,0,Ht,pt.width,pt.height,1,_t,he)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,rt,0,0,0,pt.width,pt.height,st.depth,_t,pt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,rt,It,pt.width,pt.height,st.depth,0,pt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else D?dt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,rt,0,0,0,pt.width,pt.height,st.depth,_t,Ft,pt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,rt,It,pt.width,pt.height,st.depth,0,_t,Ft,pt.data)}else{D&&ot&&e.texStorage2D(s.TEXTURE_2D,bt,It,qt[0].width,qt[0].height);for(let rt=0,K=qt.length;rt<K;rt++)pt=qt[rt],M.format!==Fe?_t!==null?D?dt&&e.compressedTexSubImage2D(s.TEXTURE_2D,rt,0,0,pt.width,pt.height,_t,pt.data):e.compressedTexImage2D(s.TEXTURE_2D,rt,It,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):D?dt&&e.texSubImage2D(s.TEXTURE_2D,rt,0,0,pt.width,pt.height,_t,Ft,pt.data):e.texImage2D(s.TEXTURE_2D,rt,It,pt.width,pt.height,0,_t,Ft,pt.data)}else if(M.isDataArrayTexture)if(D){if(ot&&e.texStorage3D(s.TEXTURE_2D_ARRAY,bt,It,st.width,st.height,st.depth),dt)if(M.layerUpdates.size>0){let rt=_h(st.width,st.height,M.format,M.type);for(let K of M.layerUpdates){let Ct=st.data.subarray(K*rt/st.data.BYTES_PER_ELEMENT,(K+1)*rt/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,K,st.width,st.height,1,_t,Ft,Ct)}M.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,_t,Ft,st.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,It,st.width,st.height,st.depth,0,_t,Ft,st.data);else if(M.isData3DTexture)D?(ot&&e.texStorage3D(s.TEXTURE_3D,bt,It,st.width,st.height,st.depth),dt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,_t,Ft,st.data)):e.texImage3D(s.TEXTURE_3D,0,It,st.width,st.height,st.depth,0,_t,Ft,st.data);else if(M.isFramebufferTexture){if(ot)if(D)e.texStorage2D(s.TEXTURE_2D,bt,It,st.width,st.height);else{let rt=st.width,K=st.height;for(let Ct=0;Ct<bt;Ct++)e.texImage2D(s.TEXTURE_2D,Ct,It,rt,K,0,_t,Ft,null),rt>>=1,K>>=1}}else if(qt.length>0){if(D&&ot){let rt=zt(qt[0]);e.texStorage2D(s.TEXTURE_2D,bt,It,rt.width,rt.height)}for(let rt=0,K=qt.length;rt<K;rt++)pt=qt[rt],D?dt&&e.texSubImage2D(s.TEXTURE_2D,rt,0,0,_t,Ft,pt):e.texImage2D(s.TEXTURE_2D,rt,It,_t,Ft,pt);M.generateMipmaps=!1}else if(D){if(ot){let rt=zt(st);e.texStorage2D(s.TEXTURE_2D,bt,It,rt.width,rt.height)}dt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,_t,Ft,st)}else e.texImage2D(s.TEXTURE_2D,0,It,_t,Ft,st);g(M)&&p(k),Rt.__version=X.version,M.onUpdate&&M.onUpdate(M)}w.__version=M.version}function et(w,M,O){if(M.image.length!==6)return;let k=Kt(w,M),j=M.source;e.bindTexture(s.TEXTURE_CUBE_MAP,w.__webglTexture,s.TEXTURE0+O);let X=n.get(j);if(j.version!==X.__version||k===!0){e.activeTexture(s.TEXTURE0+O);let Rt=$t.getPrimaries($t.workingColorSpace),lt=M.colorSpace===Vn?null:$t.getPrimaries(M.colorSpace),At=M.colorSpace===Vn||Rt===lt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,M.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,M.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,At);let wt=M.isCompressedTexture||M.image[0].isCompressedTexture,st=M.image[0]&&M.image[0].isDataTexture,_t=[];for(let K=0;K<6;K++)!wt&&!st?_t[K]=_(M.image[K],!0,i.maxCubemapSize):_t[K]=st?M.image[K].image:M.image[K],_t[K]=kt(M,_t[K]);let Ft=_t[0],It=r.convert(M.format,M.colorSpace),pt=r.convert(M.type),qt=v(M.internalFormat,It,pt,M.colorSpace),D=M.isVideoTexture!==!0,ot=X.__version===void 0||k===!0,dt=j.dataReady,bt=A(M,Ft);Wt(s.TEXTURE_CUBE_MAP,M);let rt;if(wt){D&&ot&&e.texStorage2D(s.TEXTURE_CUBE_MAP,bt,qt,Ft.width,Ft.height);for(let K=0;K<6;K++){rt=_t[K].mipmaps;for(let Ct=0;Ct<rt.length;Ct++){let Ht=rt[Ct];M.format!==Fe?It!==null?D?dt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct,0,0,Ht.width,Ht.height,It,Ht.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct,qt,Ht.width,Ht.height,0,Ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):D?dt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct,0,0,Ht.width,Ht.height,It,pt,Ht.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct,qt,Ht.width,Ht.height,0,It,pt,Ht.data)}}}else{if(rt=M.mipmaps,D&&ot){rt.length>0&&bt++;let K=zt(_t[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,bt,qt,K.width,K.height)}for(let K=0;K<6;K++)if(st){D?dt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,_t[K].width,_t[K].height,It,pt,_t[K].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,qt,_t[K].width,_t[K].height,0,It,pt,_t[K].data);for(let Ct=0;Ct<rt.length;Ct++){let he=rt[Ct].image[K].image;D?dt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct+1,0,0,he.width,he.height,It,pt,he.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct+1,qt,he.width,he.height,0,It,pt,he.data)}}else{D?dt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,It,pt,_t[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,qt,It,pt,_t[K]);for(let Ct=0;Ct<rt.length;Ct++){let Ht=rt[Ct];D?dt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct+1,0,0,It,pt,Ht.image[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,Ct+1,qt,It,pt,Ht.image[K])}}}g(M)&&p(s.TEXTURE_CUBE_MAP),X.__version=j.version,M.onUpdate&&M.onUpdate(M)}w.__version=M.version}function Mt(w,M,O,k,j,X){let Rt=r.convert(O.format,O.colorSpace),lt=r.convert(O.type),At=v(O.internalFormat,Rt,lt,O.colorSpace),wt=n.get(M),st=n.get(O);if(st.__renderTarget=M,!wt.__hasExternalTextures){let _t=Math.max(1,M.width>>X),Ft=Math.max(1,M.height>>X);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?e.texImage3D(j,X,At,_t,Ft,M.depth,0,Rt,lt,null):e.texImage2D(j,X,At,_t,Ft,0,Rt,lt,null)}e.bindFramebuffer(s.FRAMEBUFFER,w),it(M)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,k,j,st.__webglTexture,0,ct(M)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,k,j,st.__webglTexture,X),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Pt(w,M,O){if(s.bindRenderbuffer(s.RENDERBUFFER,w),M.depthBuffer){let k=M.depthTexture,j=k&&k.isDepthTexture?k.type:null,X=x(M.stencilBuffer,j),Rt=M.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,lt=ct(M);it(M)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,lt,X,M.width,M.height):O?s.renderbufferStorageMultisample(s.RENDERBUFFER,lt,X,M.width,M.height):s.renderbufferStorage(s.RENDERBUFFER,X,M.width,M.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Rt,s.RENDERBUFFER,w)}else{let k=M.textures;for(let j=0;j<k.length;j++){let X=k[j],Rt=r.convert(X.format,X.colorSpace),lt=r.convert(X.type),At=v(X.internalFormat,Rt,lt,X.colorSpace),wt=ct(M);O&&it(M)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,wt,At,M.width,M.height):it(M)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,wt,At,M.width,M.height):s.renderbufferStorage(s.RENDERBUFFER,At,M.width,M.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Tt(w,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,w),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let k=n.get(M.depthTexture);k.__renderTarget=M,(!k.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),q(M.depthTexture,0);let j=k.__webglTexture,X=ct(M);if(M.depthTexture.format===Hi)it(M)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,j,0,X):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,j,0);else if(M.depthTexture.format===ls)it(M)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,j,0,X):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,j,0);else throw new Error("Unknown depthTexture format")}function Zt(w){let M=n.get(w),O=w.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==w.depthTexture){let k=w.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),k){let j=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,k.removeEventListener("dispose",j)};k.addEventListener("dispose",j),M.__depthDisposeCallback=j}M.__boundDepthTexture=k}if(w.depthTexture&&!M.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");let k=w.texture.mipmaps;k&&k.length>0?Tt(M.__webglFramebuffer[0],w):Tt(M.__webglFramebuffer,w)}else if(O){M.__webglDepthbuffer=[];for(let k=0;k<6;k++)if(e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer[k]),M.__webglDepthbuffer[k]===void 0)M.__webglDepthbuffer[k]=s.createRenderbuffer(),Pt(M.__webglDepthbuffer[k],w,!1);else{let j=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,X=M.__webglDepthbuffer[k];s.bindRenderbuffer(s.RENDERBUFFER,X),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,X)}}else{let k=w.texture.mipmaps;if(k&&k.length>0?e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=s.createRenderbuffer(),Pt(M.__webglDepthbuffer,w,!1);else{let j=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,X=M.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,X),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,X)}}e.bindFramebuffer(s.FRAMEBUFFER,null)}function ce(w,M,O){let k=n.get(w);M!==void 0&&Mt(k.__webglFramebuffer,w,w.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),O!==void 0&&Zt(w)}function P(w){let M=w.texture,O=n.get(w),k=n.get(M);w.addEventListener("dispose",R);let j=w.textures,X=w.isWebGLCubeRenderTarget===!0,Rt=j.length>1;if(Rt||(k.__webglTexture===void 0&&(k.__webglTexture=s.createTexture()),k.__version=M.version,a.memory.textures++),X){O.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer[lt]=[];for(let At=0;At<M.mipmaps.length;At++)O.__webglFramebuffer[lt][At]=s.createFramebuffer()}else O.__webglFramebuffer[lt]=s.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer=[];for(let lt=0;lt<M.mipmaps.length;lt++)O.__webglFramebuffer[lt]=s.createFramebuffer()}else O.__webglFramebuffer=s.createFramebuffer();if(Rt)for(let lt=0,At=j.length;lt<At;lt++){let wt=n.get(j[lt]);wt.__webglTexture===void 0&&(wt.__webglTexture=s.createTexture(),a.memory.textures++)}if(w.samples>0&&it(w)===!1){O.__webglMultisampledFramebuffer=s.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let lt=0;lt<j.length;lt++){let At=j[lt];O.__webglColorRenderbuffer[lt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,O.__webglColorRenderbuffer[lt]);let wt=r.convert(At.format,At.colorSpace),st=r.convert(At.type),_t=v(At.internalFormat,wt,st,At.colorSpace,w.isXRRenderTarget===!0),Ft=ct(w);s.renderbufferStorageMultisample(s.RENDERBUFFER,Ft,_t,w.width,w.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,O.__webglColorRenderbuffer[lt])}s.bindRenderbuffer(s.RENDERBUFFER,null),w.depthBuffer&&(O.__webglDepthRenderbuffer=s.createRenderbuffer(),Pt(O.__webglDepthRenderbuffer,w,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(X){e.bindTexture(s.TEXTURE_CUBE_MAP,k.__webglTexture),Wt(s.TEXTURE_CUBE_MAP,M);for(let lt=0;lt<6;lt++)if(M.mipmaps&&M.mipmaps.length>0)for(let At=0;At<M.mipmaps.length;At++)Mt(O.__webglFramebuffer[lt][At],w,M,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,At);else Mt(O.__webglFramebuffer[lt],w,M,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);g(M)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Rt){for(let lt=0,At=j.length;lt<At;lt++){let wt=j[lt],st=n.get(wt),_t=s.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(_t=w.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(_t,st.__webglTexture),Wt(_t,wt),Mt(O.__webglFramebuffer,w,wt,s.COLOR_ATTACHMENT0+lt,_t,0),g(wt)&&p(_t)}e.unbindTexture()}else{let lt=s.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(lt=w.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(lt,k.__webglTexture),Wt(lt,M),M.mipmaps&&M.mipmaps.length>0)for(let At=0;At<M.mipmaps.length;At++)Mt(O.__webglFramebuffer[At],w,M,s.COLOR_ATTACHMENT0,lt,At);else Mt(O.__webglFramebuffer,w,M,s.COLOR_ATTACHMENT0,lt,0);g(M)&&p(lt),e.unbindTexture()}w.depthBuffer&&Zt(w)}function tt(w){let M=w.textures;for(let O=0,k=M.length;O<k;O++){let j=M[O];if(g(j)){let X=y(w),Rt=n.get(j).__webglTexture;e.bindTexture(X,Rt),p(X),e.unbindTexture()}}}let $=[],J=[];function Z(w){if(w.samples>0){if(it(w)===!1){let M=w.textures,O=w.width,k=w.height,j=s.COLOR_BUFFER_BIT,X=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Rt=n.get(w),lt=M.length>1;if(lt)for(let wt=0;wt<M.length;wt++)e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Rt.__webglMultisampledFramebuffer);let At=w.texture.mipmaps;At&&At.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Rt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Rt.__webglFramebuffer);for(let wt=0;wt<M.length;wt++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),lt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Rt.__webglColorRenderbuffer[wt]);let st=n.get(M[wt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,st,0)}s.blitFramebuffer(0,0,O,k,0,0,O,k,j,s.NEAREST),l===!0&&($.length=0,J.length=0,$.push(s.COLOR_ATTACHMENT0+wt),w.depthBuffer&&w.resolveDepthBuffer===!1&&($.push(X),J.push(X),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,J)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,$))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),lt)for(let wt=0;wt<M.length;wt++){e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.RENDERBUFFER,Rt.__webglColorRenderbuffer[wt]);let st=n.get(M[wt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Rt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.TEXTURE_2D,st,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Rt.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&l){let M=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[M])}}}function ct(w){return Math.min(i.maxSamples,w.samples)}function it(w){let M=n.get(w);return w.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function ht(w){let M=a.render.frame;h.get(w)!==M&&(h.set(w,M),w.update())}function kt(w,M){let O=w.colorSpace,k=w.format,j=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||O!==gi&&O!==Vn&&($t.getTransfer(O)===re?(k!==Fe||j!==pn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),M}function zt(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(c.width=w.naturalWidth||w.width,c.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(c.width=w.displayWidth,c.height=w.displayHeight):(c.width=w.width,c.height=w.height),c}this.allocateTextureUnit=z,this.resetTextureUnits=F,this.setTexture2D=q,this.setTexture2DArray=W,this.setTexture3D=nt,this.setTextureCube=H,this.rebindTextures=ce,this.setupRenderTarget=P,this.updateRenderTargetMipmap=tt,this.updateMultisampleRenderTarget=Z,this.setupDepthRenderbuffer=Zt,this.setupFrameBufferTexture=Mt,this.useMultisampledRTT=it}function bm(s,t){function e(n,i=Vn){let r,a=$t.getTransfer(i);if(n===pn)return s.UNSIGNED_BYTE;if(n===Mo)return s.UNSIGNED_SHORT_4_4_4_4;if(n===So)return s.UNSIGNED_SHORT_5_5_5_1;if(n===ch)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===hh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===oh)return s.BYTE;if(n===lh)return s.SHORT;if(n===rs)return s.UNSIGNED_SHORT;if(n===yo)return s.INT;if(n===zn)return s.UNSIGNED_INT;if(n===Ge)return s.FLOAT;if(n===as)return s.HALF_FLOAT;if(n===uh)return s.ALPHA;if(n===dh)return s.RGB;if(n===Fe)return s.RGBA;if(n===Hi)return s.DEPTH_COMPONENT;if(n===ls)return s.DEPTH_STENCIL;if(n===bo)return s.RED;if(n===Mr)return s.RED_INTEGER;if(n===fh)return s.RG;if(n===Eo)return s.RG_INTEGER;if(n===To)return s.RGBA_INTEGER;if(n===Sr||n===br||n===Er||n===Tr)if(a===re)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Sr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Er)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Sr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Er)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ao||n===wo||n===Co||n===Ro)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ao)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===wo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Co)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ro)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Io||n===Po||n===Lo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Io||n===Po)return a===re?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Lo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Do||n===Uo||n===No||n===Fo||n===Oo||n===Bo||n===zo||n===Vo||n===ko||n===Ho||n===Go||n===Wo||n===Xo||n===qo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Do)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Uo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===No)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Fo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Oo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Bo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===zo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Vo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ko)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ho)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Go)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Wo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Xo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===qo)return a===re?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Yo||n===Zo||n===Jo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Yo)return a===re?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Zo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Jo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===$o||n===Ko||n===Qo||n===jo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===$o)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ko)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Qo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===jo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===os?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var $y=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ky=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ud=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Qs(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new $e({vertexShader:$y,fragmentShader:Ky,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new me(new es(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Nd=class extends an{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,_=typeof XRWebGLBinding<"u",g=new Ud,p={},y=e.getContextAttributes(),v=null,x=null,A=[],T=[],R=new Q,I=null,b=new Me;b.viewport=new Qt;let S=new Me;S.viewport=new Qt;let L=[b,S],F=new ao,z=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let et=A[Y];return et===void 0&&(et=new Ji,A[Y]=et),et.getTargetRaySpace()},this.getControllerGrip=function(Y){let et=A[Y];return et===void 0&&(et=new Ji,A[Y]=et),et.getGripSpace()},this.getHand=function(Y){let et=A[Y];return et===void 0&&(et=new Ji,A[Y]=et),et.getHandSpace()};function q(Y){let et=T.indexOf(Y.inputSource);if(et===-1)return;let Mt=A[et];Mt!==void 0&&(Mt.update(Y.inputSource,Y.frame,c||a),Mt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function W(){i.removeEventListener("select",q),i.removeEventListener("selectstart",q),i.removeEventListener("selectend",q),i.removeEventListener("squeeze",q),i.removeEventListener("squeezestart",q),i.removeEventListener("squeezeend",q),i.removeEventListener("end",W),i.removeEventListener("inputsourceschange",nt);for(let Y=0;Y<A.length;Y++){let et=T[Y];et!==null&&(T[Y]=null,A[Y].disconnect(et))}z=null,G=null,g.reset();for(let Y in p)delete p[Y];t.setRenderTarget(v),f=null,d=null,u=null,i=null,x=null,jt.stop(),n.isPresenting=!1,t.setPixelRatio(I),t.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(v=t.getRenderTarget(),i.addEventListener("select",q),i.addEventListener("selectstart",q),i.addEventListener("selectend",q),i.addEventListener("squeeze",q),i.addEventListener("squeezestart",q),i.addEventListener("squeezeend",q),i.addEventListener("end",W),i.addEventListener("inputsourceschange",nt),y.xrCompatible!==!0&&await e.makeXRCompatible(),I=t.getPixelRatio(),t.getSize(R),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,Pt=null,Tt=null;y.depth&&(Tt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=y.stencil?ls:Hi,Pt=y.stencil?os:zn);let Zt={colorFormat:e.RGBA8,depthFormat:Tt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Zt),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),x=new on(d.textureWidth,d.textureHeight,{format:Fe,type:pn,depthTexture:new Ks(d.textureWidth,d.textureHeight,Pt,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let Mt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,Mt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new on(f.framebufferWidth,f.framebufferHeight,{format:Fe,type:pn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),jt.setContext(i),jt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function nt(Y){for(let et=0;et<Y.removed.length;et++){let Mt=Y.removed[et],Pt=T.indexOf(Mt);Pt>=0&&(T[Pt]=null,A[Pt].disconnect(Mt))}for(let et=0;et<Y.added.length;et++){let Mt=Y.added[et],Pt=T.indexOf(Mt);if(Pt===-1){for(let Zt=0;Zt<A.length;Zt++)if(Zt>=T.length){T.push(Mt),Pt=Zt;break}else if(T[Zt]===null){T[Zt]=Mt,Pt=Zt;break}if(Pt===-1)break}let Tt=A[Pt];Tt&&Tt.connect(Mt)}}let H=new C,ut=new C;function xt(Y,et,Mt){H.setFromMatrixPosition(et.matrixWorld),ut.setFromMatrixPosition(Mt.matrixWorld);let Pt=H.distanceTo(ut),Tt=et.projectionMatrix.elements,Zt=Mt.projectionMatrix.elements,ce=Tt[14]/(Tt[10]-1),P=Tt[14]/(Tt[10]+1),tt=(Tt[9]+1)/Tt[5],$=(Tt[9]-1)/Tt[5],J=(Tt[8]-1)/Tt[0],Z=(Zt[8]+1)/Zt[0],ct=ce*J,it=ce*Z,ht=Pt/(-J+Z),kt=ht*-J;if(et.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(kt),Y.translateZ(ht),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Tt[10]===-1)Y.projectionMatrix.copy(et.projectionMatrix),Y.projectionMatrixInverse.copy(et.projectionMatrixInverse);else{let zt=ce+ht,w=P+ht,M=ct-kt,O=it+(Pt-kt),k=tt*P/w*zt,j=$*P/w*zt;Y.projectionMatrix.makePerspective(M,O,k,j,zt,w),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function St(Y,et){et===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(et.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let et=Y.near,Mt=Y.far;g.texture!==null&&(g.depthNear>0&&(et=g.depthNear),g.depthFar>0&&(Mt=g.depthFar)),F.near=S.near=b.near=et,F.far=S.far=b.far=Mt,(z!==F.near||G!==F.far)&&(i.updateRenderState({depthNear:F.near,depthFar:F.far}),z=F.near,G=F.far),F.layers.mask=Y.layers.mask|6,b.layers.mask=F.layers.mask&3,S.layers.mask=F.layers.mask&5;let Pt=Y.parent,Tt=F.cameras;St(F,Pt);for(let Zt=0;Zt<Tt.length;Zt++)St(Tt[Zt],Pt);Tt.length===2?xt(F,b,S):F.projectionMatrix.copy(b.projectionMatrix),Wt(Y,F,Pt)};function Wt(Y,et,Mt){Mt===null?Y.matrix.copy(et.matrixWorld):(Y.matrix.copy(Mt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(et.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(et.projectionMatrix),Y.projectionMatrixInverse.copy(et.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Wi*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(F)},this.getCameraTexture=function(Y){return p[Y]};let Kt=null;function ae(Y,et){if(h=et.getViewerPose(c||a),m=et,h!==null){let Mt=h.views;f!==null&&(t.setRenderTargetFramebuffer(x,f.framebuffer),t.setRenderTarget(x));let Pt=!1;Mt.length!==F.cameras.length&&(F.cameras.length=0,Pt=!0);for(let P=0;P<Mt.length;P++){let tt=Mt[P],$=null;if(f!==null)$=f.getViewport(tt);else{let Z=u.getViewSubImage(d,tt);$=Z.viewport,P===0&&(t.setRenderTargetTextures(x,Z.colorTexture,Z.depthStencilTexture),t.setRenderTarget(x))}let J=L[P];J===void 0&&(J=new Me,J.layers.enable(P),J.viewport=new Qt,L[P]=J),J.matrix.fromArray(tt.transform.matrix),J.matrix.decompose(J.position,J.quaternion,J.scale),J.projectionMatrix.fromArray(tt.projectionMatrix),J.projectionMatrixInverse.copy(J.projectionMatrix).invert(),J.viewport.set($.x,$.y,$.width,$.height),P===0&&(F.matrix.copy(J.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),Pt===!0&&F.cameras.push(J)}let Tt=i.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&_){u=n.getBinding();let P=u.getDepthInformation(Mt[0]);P&&P.isValid&&P.texture&&g.init(P,i.renderState)}if(Tt&&Tt.includes("camera-access")&&_){t.state.unbindTexture(),u=n.getBinding();for(let P=0;P<Mt.length;P++){let tt=Mt[P].camera;if(tt){let $=p[tt];$||($=new Qs,p[tt]=$);let J=u.getCameraImage(tt);$.sourceTexture=J}}}}for(let Mt=0;Mt<A.length;Mt++){let Pt=T[Mt],Tt=A[Mt];Pt!==null&&Tt!==void 0&&Tt.update(Pt,et,c||a)}Kt&&Kt(Y,et),et.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:et}),m=null}let jt=new xm;jt.setAnimationLoop(ae),this.setAnimationLoop=function(Y){Kt=Y},this.dispose=function(){}}},us=new Je,Qy=new Ot;function jy(s,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,md(s)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,y,v,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p)):p.isMeshStandardMaterial?(r(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,x)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),_(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,y,v):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Oe&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Oe&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let y=t.get(p),v=y.envMap,x=y.envMapRotation;v&&(g.envMap.value=v,us.copy(x),us.x*=-1,us.y*=-1,us.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(us.y*=-1,us.z*=-1),g.envMapRotation.value.setFromMatrix4(Qy.makeRotationFromEuler(us)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,y,v){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*y,g.scale.value=v*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,y){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Oe&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function _(g,p){let y=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function tM(s,t,e,n){let i={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,v){let x=v.program;n.uniformBlockBinding(y,x)}function c(y,v){let x=i[y.id];x===void 0&&(m(y),x=h(y),i[y.id]=x,y.addEventListener("dispose",g));let A=v.program;n.updateUBOMapping(y,A);let T=t.render.frame;r[y.id]!==T&&(d(y),r[y.id]=T)}function h(y){let v=u();y.__bindingPointIndex=v;let x=s.createBuffer(),A=y.__size,T=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,A,T),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,v,x),x}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){let v=i[y.id],x=y.uniforms,A=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,v);for(let T=0,R=x.length;T<R;T++){let I=Array.isArray(x[T])?x[T]:[x[T]];for(let b=0,S=I.length;b<S;b++){let L=I[b];if(f(L,T,b,A)===!0){let F=L.__offset,z=Array.isArray(L.value)?L.value:[L.value],G=0;for(let q=0;q<z.length;q++){let W=z[q],nt=_(W);typeof W=="number"||typeof W=="boolean"?(L.__data[0]=W,s.bufferSubData(s.UNIFORM_BUFFER,F+G,L.__data)):W.isMatrix3?(L.__data[0]=W.elements[0],L.__data[1]=W.elements[1],L.__data[2]=W.elements[2],L.__data[3]=0,L.__data[4]=W.elements[3],L.__data[5]=W.elements[4],L.__data[6]=W.elements[5],L.__data[7]=0,L.__data[8]=W.elements[6],L.__data[9]=W.elements[7],L.__data[10]=W.elements[8],L.__data[11]=0):(W.toArray(L.__data,G),G+=nt.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,F,L.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(y,v,x,A){let T=y.value,R=v+"_"+x;if(A[R]===void 0)return typeof T=="number"||typeof T=="boolean"?A[R]=T:A[R]=T.clone(),!0;{let I=A[R];if(typeof T=="number"||typeof T=="boolean"){if(I!==T)return A[R]=T,!0}else if(I.equals(T)===!1)return I.copy(T),!0}return!1}function m(y){let v=y.uniforms,x=0,A=16;for(let R=0,I=v.length;R<I;R++){let b=Array.isArray(v[R])?v[R]:[v[R]];for(let S=0,L=b.length;S<L;S++){let F=b[S],z=Array.isArray(F.value)?F.value:[F.value];for(let G=0,q=z.length;G<q;G++){let W=z[G],nt=_(W),H=x%A,ut=H%nt.boundary,xt=H+ut;x+=ut,xt!==0&&A-xt<nt.storage&&(x+=A-xt),F.__data=new Float32Array(nt.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=x,x+=nt.storage}}}let T=x%A;return T>0&&(x+=A-T),y.__size=x,y.__cache={},this}function _(y){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=48,v.storage=48):y.isMatrix4?(v.boundary=64,v.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),v}function g(y){let v=y.target;v.removeEventListener("dispose",g);let x=a.indexOf(v.__bindingPointIndex);a.splice(x,1),s.deleteBuffer(i[v.id]),delete i[v.id],delete r[v.id]}function p(){for(let y in i)s.deleteBuffer(i[y]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}var Fd=class{constructor(t={}){let{canvas:e=pd(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let m=new Uint32Array(4),_=new Int32Array(4),g=null,p=null,y=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=On,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let x=this,A=!1;this._outputColorSpace=ke;let T=0,R=0,I=null,b=-1,S=null,L=new Qt,F=new Qt,z=null,G=new gt(0),q=0,W=e.width,nt=e.height,H=1,ut=null,xt=null,St=new Qt(0,0,W,nt),Wt=new Qt(0,0,W,nt),Kt=!1,ae=new ti,jt=!1,Y=!1,et=new Ot,Mt=new C,Pt=new Qt,Tt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Zt=!1;function ce(){return I===null?H:1}let P=n;function tt(E,U){return e.getContext(E,U)}try{let E={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",dt,!1),e.addEventListener("webglcontextrestored",bt,!1),e.addEventListener("webglcontextcreationerror",rt,!1),P===null){let U="webgl2";if(P=tt(U,E),P===null)throw tt(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let $,J,Z,ct,it,ht,kt,zt,w,M,O,k,j,X,Rt,lt,At,wt,st,_t,Ft,It,pt,qt;function D(){$=new vv(P),$.init(),It=new bm(P,$),J=new dv(P,$,t,It),Z=new Zy(P,$),J.reversedDepthBuffer&&d&&Z.buffers.depth.setReversed(!0),ct=new Sv(P),it=new Ny,ht=new Jy(P,$,Z,it,J,It,ct),kt=new pv(x),zt=new xv(x),w=new C_(P),pt=new hv(P,w),M=new yv(P,w,ct,pt),O=new Ev(P,M,w,ct),st=new bv(P,J,ht),lt=new fv(it),k=new Uy(x,kt,zt,$,J,pt,lt),j=new jy(x,it),X=new Oy,Rt=new Gy($),wt=new cv(x,kt,zt,Z,O,f,l),At=new qy(x,O,J),qt=new tM(P,ct,J,Z),_t=new uv(P,$,ct),Ft=new Mv(P,$,ct),ct.programs=k.programs,x.capabilities=J,x.extensions=$,x.properties=it,x.renderLists=X,x.shadowMap=At,x.state=Z,x.info=ct}D();let ot=new Nd(x,P);this.xr=ot,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let E=$.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=$.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(E){E!==void 0&&(H=E,this.setSize(W,nt,!1))},this.getSize=function(E){return E.set(W,nt)},this.setSize=function(E,U,B=!0){if(ot.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=E,nt=U,e.width=Math.floor(E*H),e.height=Math.floor(U*H),B===!0&&(e.style.width=E+"px",e.style.height=U+"px"),this.setViewport(0,0,E,U)},this.getDrawingBufferSize=function(E){return E.set(W*H,nt*H).floor()},this.setDrawingBufferSize=function(E,U,B){W=E,nt=U,H=B,e.width=Math.floor(E*B),e.height=Math.floor(U*B),this.setViewport(0,0,E,U)},this.getCurrentViewport=function(E){return E.copy(L)},this.getViewport=function(E){return E.copy(St)},this.setViewport=function(E,U,B,V){E.isVector4?St.set(E.x,E.y,E.z,E.w):St.set(E,U,B,V),Z.viewport(L.copy(St).multiplyScalar(H).round())},this.getScissor=function(E){return E.copy(Wt)},this.setScissor=function(E,U,B,V){E.isVector4?Wt.set(E.x,E.y,E.z,E.w):Wt.set(E,U,B,V),Z.scissor(F.copy(Wt).multiplyScalar(H).round())},this.getScissorTest=function(){return Kt},this.setScissorTest=function(E){Z.setScissorTest(Kt=E)},this.setOpaqueSort=function(E){ut=E},this.setTransparentSort=function(E){xt=E},this.getClearColor=function(E){return E.copy(wt.getClearColor())},this.setClearColor=function(){wt.setClearColor(...arguments)},this.getClearAlpha=function(){return wt.getClearAlpha()},this.setClearAlpha=function(){wt.setClearAlpha(...arguments)},this.clear=function(E=!0,U=!0,B=!0){let V=0;if(E){let N=!1;if(I!==null){let at=I.texture.format;N=at===To||at===Eo||at===Mr}if(N){let at=I.texture.type,mt=at===pn||at===zn||at===rs||at===os||at===Mo||at===So,Et=wt.getClearColor(),yt=wt.getClearAlpha(),Ut=Et.r,Bt=Et.g,Lt=Et.b;mt?(m[0]=Ut,m[1]=Bt,m[2]=Lt,m[3]=yt,P.clearBufferuiv(P.COLOR,0,m)):(_[0]=Ut,_[1]=Bt,_[2]=Lt,_[3]=yt,P.clearBufferiv(P.COLOR,0,_))}else V|=P.COLOR_BUFFER_BIT}U&&(V|=P.DEPTH_BUFFER_BIT),B&&(V|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",dt,!1),e.removeEventListener("webglcontextrestored",bt,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),wt.dispose(),X.dispose(),Rt.dispose(),it.dispose(),kt.dispose(),zt.dispose(),O.dispose(),pt.dispose(),qt.dispose(),k.dispose(),ot.dispose(),ot.removeEventListener("sessionstart",Rn),ot.removeEventListener("sessionend",Bd),Ai.stop()};function dt(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function bt(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let E=ct.autoReset,U=At.enabled,B=At.autoUpdate,V=At.needsUpdate,N=At.type;D(),ct.autoReset=E,At.enabled=U,At.autoUpdate=B,At.needsUpdate=V,At.type=N}function rt(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function K(E){let U=E.target;U.removeEventListener("dispose",K),Ct(U)}function Ct(E){Ht(E),it.remove(E)}function Ht(E){let U=it.get(E).programs;U!==void 0&&(U.forEach(function(B){k.releaseProgram(B)}),E.isShaderMaterial&&k.releaseShaderCache(E))}this.renderBufferDirect=function(E,U,B,V,N,at){U===null&&(U=Tt);let mt=N.isMesh&&N.matrixWorld.determinant()<0,Et=Em(E,U,B,V,N);Z.setMaterial(V,mt);let yt=B.index,Ut=1;if(V.wireframe===!0){if(yt=M.getWireframeAttribute(B),yt===void 0)return;Ut=2}let Bt=B.drawRange,Lt=B.attributes.position,Jt=Bt.start*Ut,oe=(Bt.start+Bt.count)*Ut;at!==null&&(Jt=Math.max(Jt,at.start*Ut),oe=Math.min(oe,(at.start+at.count)*Ut)),yt!==null?(Jt=Math.max(Jt,0),oe=Math.min(oe,yt.count)):Lt!=null&&(Jt=Math.max(Jt,0),oe=Math.min(oe,Lt.count));let ge=oe-Jt;if(ge<0||ge===1/0)return;pt.setup(N,V,Et,B,yt);let ue,le=_t;if(yt!==null&&(ue=w.get(yt),le=Ft,le.setIndex(ue)),N.isMesh)V.wireframe===!0?(Z.setLineWidth(V.wireframeLinewidth*ce()),le.setMode(P.LINES)):le.setMode(P.TRIANGLES);else if(N.isLine){let Dt=V.linewidth;Dt===void 0&&(Dt=1),Z.setLineWidth(Dt*ce()),N.isLineSegments?le.setMode(P.LINES):N.isLineLoop?le.setMode(P.LINE_LOOP):le.setMode(P.LINE_STRIP)}else N.isPoints?le.setMode(P.POINTS):N.isSprite&&le.setMode(P.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Ws("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),le.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if($.get("WEBGL_multi_draw"))le.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let Dt=N._multiDrawStarts,de=N._multiDrawCounts,te=N._multiDrawCount,Qe=yt?w.get(yt).bytesPerElement:1,ps=it.get(V).currentProgram.getUniforms();for(let je=0;je<te;je++)ps.setValue(P,"_gl_DrawID",je),le.render(Dt[je]/Qe,de[je])}else if(N.isInstancedMesh)le.renderInstances(Jt,ge,N.count);else if(B.isInstancedBufferGeometry){let Dt=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,de=Math.min(B.instanceCount,Dt);le.renderInstances(Jt,ge,de)}else le.render(Jt,ge)};function he(E,U,B){E.transparent===!0&&E.side===An&&E.forceSinglePass===!1?(E.side=Oe,E.needsUpdate=!0,sl(E,U,B),E.side=Dn,E.needsUpdate=!0,sl(E,U,B),E.side=An):sl(E,U,B)}this.compile=function(E,U,B=null){B===null&&(B=E),p=Rt.get(B),p.init(U),v.push(p),B.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),E!==B&&E.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();let V=new Set;return E.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let at=N.material;if(at)if(Array.isArray(at))for(let mt=0;mt<at.length;mt++){let Et=at[mt];he(Et,B,N),V.add(Et)}else he(at,B,N),V.add(at)}),p=v.pop(),V},this.compileAsync=function(E,U,B=null){let V=this.compile(E,U,B);return new Promise(N=>{function at(){if(V.forEach(function(mt){it.get(mt).currentProgram.isReady()&&V.delete(mt)}),V.size===0){N(E);return}setTimeout(at,10)}$.get("KHR_parallel_shader_compile")!==null?at():setTimeout(at,10)})};let ie=null;function kn(E){ie&&ie(E)}function Rn(){Ai.stop()}function Bd(){Ai.start()}let Ai=new xm;Ai.setAnimationLoop(kn),typeof self<"u"&&Ai.setContext(self),this.setAnimationLoop=function(E){ie=E,ot.setAnimationLoop(E),E===null?Ai.stop():Ai.start()},ot.addEventListener("sessionstart",Rn),ot.addEventListener("sessionend",Bd),this.render=function(E,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(U),U=ot.getCamera()),E.isScene===!0&&E.onBeforeRender(x,E,U,I),p=Rt.get(E,v.length),p.init(U),v.push(p),et.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),ae.setFromProjectionMatrix(et,Ze,U.reversedDepth),Y=this.localClippingEnabled,jt=lt.init(this.clippingPlanes,Y),g=X.get(E,y.length),g.init(),y.push(g),ot.enabled===!0&&ot.isPresenting===!0){let at=x.xr.getDepthSensingMesh();at!==null&&Sh(at,U,-1/0,x.sortObjects)}Sh(E,U,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(ut,xt),Zt=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,Zt&&wt.addToRenderList(g,E),this.info.render.frame++,jt===!0&&lt.beginShadows();let B=p.state.shadowsArray;At.render(B,E,U),jt===!0&&lt.endShadows(),this.info.autoReset===!0&&this.info.reset();let V=g.opaque,N=g.transmissive;if(p.setupLights(),U.isArrayCamera){let at=U.cameras;if(N.length>0)for(let mt=0,Et=at.length;mt<Et;mt++){let yt=at[mt];Vd(V,N,E,yt)}Zt&&wt.render(E);for(let mt=0,Et=at.length;mt<Et;mt++){let yt=at[mt];zd(g,E,yt,yt.viewport)}}else N.length>0&&Vd(V,N,E,U),Zt&&wt.render(E),zd(g,E,U);I!==null&&R===0&&(ht.updateMultisampleRenderTarget(I),ht.updateRenderTargetMipmap(I)),E.isScene===!0&&E.onAfterRender(x,E,U),pt.resetDefaultState(),b=-1,S=null,v.pop(),v.length>0?(p=v[v.length-1],jt===!0&&lt.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?g=y[y.length-1]:g=null};function Sh(E,U,B,V){if(E.visible===!1)return;if(E.layers.test(U.layers)){if(E.isGroup)B=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(U);else if(E.isLight)p.pushLight(E),E.castShadow&&p.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||ae.intersectsSprite(E)){V&&Pt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(et);let mt=O.update(E),Et=E.material;Et.visible&&g.push(E,mt,Et,B,Pt.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||ae.intersectsObject(E))){let mt=O.update(E),Et=E.material;if(V&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Pt.copy(E.boundingSphere.center)):(mt.boundingSphere===null&&mt.computeBoundingSphere(),Pt.copy(mt.boundingSphere.center)),Pt.applyMatrix4(E.matrixWorld).applyMatrix4(et)),Array.isArray(Et)){let yt=mt.groups;for(let Ut=0,Bt=yt.length;Ut<Bt;Ut++){let Lt=yt[Ut],Jt=Et[Lt.materialIndex];Jt&&Jt.visible&&g.push(E,mt,Jt,B,Pt.z,Lt)}}else Et.visible&&g.push(E,mt,Et,B,Pt.z,null)}}let at=E.children;for(let mt=0,Et=at.length;mt<Et;mt++)Sh(at[mt],U,B,V)}function zd(E,U,B,V){let N=E.opaque,at=E.transmissive,mt=E.transparent;p.setupLightsView(B),jt===!0&&lt.setGlobalState(x.clippingPlanes,B),V&&Z.viewport(L.copy(V)),N.length>0&&il(N,U,B),at.length>0&&il(at,U,B),mt.length>0&&il(mt,U,B),Z.buffers.depth.setTest(!0),Z.buffers.depth.setMask(!0),Z.buffers.color.setMask(!0),Z.setPolygonOffset(!1)}function Vd(E,U,B,V){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[V.id]===void 0&&(p.state.transmissionRenderTarget[V.id]=new on(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")||$.has("EXT_color_buffer_float")?as:pn,minFilter:wn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:$t.workingColorSpace}));let at=p.state.transmissionRenderTarget[V.id],mt=V.viewport||L;at.setSize(mt.z*x.transmissionResolutionScale,mt.w*x.transmissionResolutionScale);let Et=x.getRenderTarget(),yt=x.getActiveCubeFace(),Ut=x.getActiveMipmapLevel();x.setRenderTarget(at),x.getClearColor(G),q=x.getClearAlpha(),q<1&&x.setClearColor(16777215,.5),x.clear(),Zt&&wt.render(B);let Bt=x.toneMapping;x.toneMapping=On;let Lt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),p.setupLightsView(V),jt===!0&&lt.setGlobalState(x.clippingPlanes,V),il(E,B,V),ht.updateMultisampleRenderTarget(at),ht.updateRenderTargetMipmap(at),$.has("WEBGL_multisampled_render_to_texture")===!1){let Jt=!1;for(let oe=0,ge=U.length;oe<ge;oe++){let ue=U[oe],le=ue.object,Dt=ue.geometry,de=ue.material,te=ue.group;if(de.side===An&&le.layers.test(V.layers)){let Qe=de.side;de.side=Oe,de.needsUpdate=!0,kd(le,B,V,Dt,de,te),de.side=Qe,de.needsUpdate=!0,Jt=!0}}Jt===!0&&(ht.updateMultisampleRenderTarget(at),ht.updateRenderTargetMipmap(at))}x.setRenderTarget(Et,yt,Ut),x.setClearColor(G,q),Lt!==void 0&&(V.viewport=Lt),x.toneMapping=Bt}function il(E,U,B){let V=U.isScene===!0?U.overrideMaterial:null;for(let N=0,at=E.length;N<at;N++){let mt=E[N],Et=mt.object,yt=mt.geometry,Ut=mt.group,Bt=mt.material;Bt.allowOverride===!0&&V!==null&&(Bt=V),Et.layers.test(B.layers)&&kd(Et,U,B,yt,Bt,Ut)}}function kd(E,U,B,V,N,at){E.onBeforeRender(x,U,B,V,N,at),E.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),N.onBeforeRender(x,U,B,V,E,at),N.transparent===!0&&N.side===An&&N.forceSinglePass===!1?(N.side=Oe,N.needsUpdate=!0,x.renderBufferDirect(B,U,V,N,E,at),N.side=Dn,N.needsUpdate=!0,x.renderBufferDirect(B,U,V,N,E,at),N.side=An):x.renderBufferDirect(B,U,V,N,E,at),E.onAfterRender(x,U,B,V,N,at)}function sl(E,U,B){U.isScene!==!0&&(U=Tt);let V=it.get(E),N=p.state.lights,at=p.state.shadowsArray,mt=N.state.version,Et=k.getParameters(E,N.state,at,U,B),yt=k.getProgramCacheKey(Et),Ut=V.programs;V.environment=E.isMeshStandardMaterial?U.environment:null,V.fog=U.fog,V.envMap=(E.isMeshStandardMaterial?zt:kt).get(E.envMap||V.environment),V.envMapRotation=V.environment!==null&&E.envMap===null?U.environmentRotation:E.envMapRotation,Ut===void 0&&(E.addEventListener("dispose",K),Ut=new Map,V.programs=Ut);let Bt=Ut.get(yt);if(Bt!==void 0){if(V.currentProgram===Bt&&V.lightsStateVersion===mt)return Gd(E,Et),Bt}else Et.uniforms=k.getUniforms(E),E.onBeforeCompile(Et,x),Bt=k.acquireProgram(Et,yt),Ut.set(yt,Bt),V.uniforms=Et.uniforms;let Lt=V.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Lt.clippingPlanes=lt.uniform),Gd(E,Et),V.needsLights=Am(E),V.lightsStateVersion=mt,V.needsLights&&(Lt.ambientLightColor.value=N.state.ambient,Lt.lightProbe.value=N.state.probe,Lt.directionalLights.value=N.state.directional,Lt.directionalLightShadows.value=N.state.directionalShadow,Lt.spotLights.value=N.state.spot,Lt.spotLightShadows.value=N.state.spotShadow,Lt.rectAreaLights.value=N.state.rectArea,Lt.ltc_1.value=N.state.rectAreaLTC1,Lt.ltc_2.value=N.state.rectAreaLTC2,Lt.pointLights.value=N.state.point,Lt.pointLightShadows.value=N.state.pointShadow,Lt.hemisphereLights.value=N.state.hemi,Lt.directionalShadowMap.value=N.state.directionalShadowMap,Lt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Lt.spotShadowMap.value=N.state.spotShadowMap,Lt.spotLightMatrix.value=N.state.spotLightMatrix,Lt.spotLightMap.value=N.state.spotLightMap,Lt.pointShadowMap.value=N.state.pointShadowMap,Lt.pointShadowMatrix.value=N.state.pointShadowMatrix),V.currentProgram=Bt,V.uniformsList=null,Bt}function Hd(E){if(E.uniformsList===null){let U=E.currentProgram.getUniforms();E.uniformsList=Cr.seqWithValue(U.seq,E.uniforms)}return E.uniformsList}function Gd(E,U){let B=it.get(E);B.outputColorSpace=U.outputColorSpace,B.batching=U.batching,B.batchingColor=U.batchingColor,B.instancing=U.instancing,B.instancingColor=U.instancingColor,B.instancingMorph=U.instancingMorph,B.skinning=U.skinning,B.morphTargets=U.morphTargets,B.morphNormals=U.morphNormals,B.morphColors=U.morphColors,B.morphTargetsCount=U.morphTargetsCount,B.numClippingPlanes=U.numClippingPlanes,B.numIntersection=U.numClipIntersection,B.vertexAlphas=U.vertexAlphas,B.vertexTangents=U.vertexTangents,B.toneMapping=U.toneMapping}function Em(E,U,B,V,N){U.isScene!==!0&&(U=Tt),ht.resetTextureUnits();let at=U.fog,mt=V.isMeshStandardMaterial?U.environment:null,Et=I===null?x.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:gi,yt=(V.isMeshStandardMaterial?zt:kt).get(V.envMap||mt),Ut=V.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,Bt=!!B.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Lt=!!B.morphAttributes.position,Jt=!!B.morphAttributes.normal,oe=!!B.morphAttributes.color,ge=On;V.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(ge=x.toneMapping);let ue=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,le=ue!==void 0?ue.length:0,Dt=it.get(V),de=p.state.lights;if(jt===!0&&(Y===!0||E!==S)){let ze=E===S&&V.id===b;lt.setState(V,E,ze)}let te=!1;V.version===Dt.__version?(Dt.needsLights&&Dt.lightsStateVersion!==de.state.version||Dt.outputColorSpace!==Et||N.isBatchedMesh&&Dt.batching===!1||!N.isBatchedMesh&&Dt.batching===!0||N.isBatchedMesh&&Dt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Dt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Dt.instancing===!1||!N.isInstancedMesh&&Dt.instancing===!0||N.isSkinnedMesh&&Dt.skinning===!1||!N.isSkinnedMesh&&Dt.skinning===!0||N.isInstancedMesh&&Dt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Dt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Dt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Dt.instancingMorph===!1&&N.morphTexture!==null||Dt.envMap!==yt||V.fog===!0&&Dt.fog!==at||Dt.numClippingPlanes!==void 0&&(Dt.numClippingPlanes!==lt.numPlanes||Dt.numIntersection!==lt.numIntersection)||Dt.vertexAlphas!==Ut||Dt.vertexTangents!==Bt||Dt.morphTargets!==Lt||Dt.morphNormals!==Jt||Dt.morphColors!==oe||Dt.toneMapping!==ge||Dt.morphTargetsCount!==le)&&(te=!0):(te=!0,Dt.__version=V.version);let Qe=Dt.currentProgram;te===!0&&(Qe=sl(V,U,N));let ps=!1,je=!1,Ir=!1,fe=Qe.getUniforms(),cn=Dt.uniforms;if(Z.useProgram(Qe.program)&&(ps=!0,je=!0,Ir=!0),V.id!==b&&(b=V.id,je=!0),ps||S!==E){Z.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),fe.setValue(P,"projectionMatrix",E.projectionMatrix),fe.setValue(P,"viewMatrix",E.matrixWorldInverse);let Xe=fe.map.cameraPosition;Xe!==void 0&&Xe.setValue(P,Mt.setFromMatrixPosition(E.matrixWorld)),J.logarithmicDepthBuffer&&fe.setValue(P,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&fe.setValue(P,"isOrthographic",E.isOrthographicCamera===!0),S!==E&&(S=E,je=!0,Ir=!0)}if(N.isSkinnedMesh){fe.setOptional(P,N,"bindMatrix"),fe.setOptional(P,N,"bindMatrixInverse");let ze=N.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),fe.setValue(P,"boneTexture",ze.boneTexture,ht))}N.isBatchedMesh&&(fe.setOptional(P,N,"batchingTexture"),fe.setValue(P,"batchingTexture",N._matricesTexture,ht),fe.setOptional(P,N,"batchingIdTexture"),fe.setValue(P,"batchingIdTexture",N._indirectTexture,ht),fe.setOptional(P,N,"batchingColorTexture"),N._colorsTexture!==null&&fe.setValue(P,"batchingColorTexture",N._colorsTexture,ht));let hn=B.morphAttributes;if((hn.position!==void 0||hn.normal!==void 0||hn.color!==void 0)&&st.update(N,B,Qe),(je||Dt.receiveShadow!==N.receiveShadow)&&(Dt.receiveShadow=N.receiveShadow,fe.setValue(P,"receiveShadow",N.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(cn.envMap.value=yt,cn.flipEnvMap.value=yt.isCubeTexture&&yt.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&U.environment!==null&&(cn.envMapIntensity.value=U.environmentIntensity),je&&(fe.setValue(P,"toneMappingExposure",x.toneMappingExposure),Dt.needsLights&&Tm(cn,Ir),at&&V.fog===!0&&j.refreshFogUniforms(cn,at),j.refreshMaterialUniforms(cn,V,H,nt,p.state.transmissionRenderTarget[E.id]),Cr.upload(P,Hd(Dt),cn,ht)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Cr.upload(P,Hd(Dt),cn,ht),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&fe.setValue(P,"center",N.center),fe.setValue(P,"modelViewMatrix",N.modelViewMatrix),fe.setValue(P,"normalMatrix",N.normalMatrix),fe.setValue(P,"modelMatrix",N.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){let ze=V.uniformsGroups;for(let Xe=0,bh=ze.length;Xe<bh;Xe++){let wi=ze[Xe];qt.update(wi,Qe),qt.bind(wi,Qe)}}return Qe}function Tm(E,U){E.ambientLightColor.needsUpdate=U,E.lightProbe.needsUpdate=U,E.directionalLights.needsUpdate=U,E.directionalLightShadows.needsUpdate=U,E.pointLights.needsUpdate=U,E.pointLightShadows.needsUpdate=U,E.spotLights.needsUpdate=U,E.spotLightShadows.needsUpdate=U,E.rectAreaLights.needsUpdate=U,E.hemisphereLights.needsUpdate=U}function Am(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(E,U,B){let V=it.get(E);V.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),it.get(E.texture).__webglTexture=U,it.get(E.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:B,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,U){let B=it.get(E);B.__webglFramebuffer=U,B.__useDefaultFramebuffer=U===void 0};let wm=P.createFramebuffer();this.setRenderTarget=function(E,U=0,B=0){I=E,T=U,R=B;let V=!0,N=null,at=!1,mt=!1;if(E){let yt=it.get(E);if(yt.__useDefaultFramebuffer!==void 0)Z.bindFramebuffer(P.FRAMEBUFFER,null),V=!1;else if(yt.__webglFramebuffer===void 0)ht.setupRenderTarget(E);else if(yt.__hasExternalTextures)ht.rebindTextures(E,it.get(E.texture).__webglTexture,it.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Lt=E.depthTexture;if(yt.__boundDepthTexture!==Lt){if(Lt!==null&&it.has(Lt)&&(E.width!==Lt.image.width||E.height!==Lt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");ht.setupDepthRenderbuffer(E)}}let Ut=E.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(mt=!0);let Bt=it.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Bt[U])?N=Bt[U][B]:N=Bt[U],at=!0):E.samples>0&&ht.useMultisampledRTT(E)===!1?N=it.get(E).__webglMultisampledFramebuffer:Array.isArray(Bt)?N=Bt[B]:N=Bt,L.copy(E.viewport),F.copy(E.scissor),z=E.scissorTest}else L.copy(St).multiplyScalar(H).floor(),F.copy(Wt).multiplyScalar(H).floor(),z=Kt;if(B!==0&&(N=wm),Z.bindFramebuffer(P.FRAMEBUFFER,N)&&V&&Z.drawBuffers(E,N),Z.viewport(L),Z.scissor(F),Z.setScissorTest(z),at){let yt=it.get(E.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+U,yt.__webglTexture,B)}else if(mt){let yt=U;for(let Ut=0;Ut<E.textures.length;Ut++){let Bt=it.get(E.textures[Ut]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+Ut,Bt.__webglTexture,B,yt)}}else if(E!==null&&B!==0){let yt=it.get(E.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,yt.__webglTexture,B)}b=-1},this.readRenderTargetPixels=function(E,U,B,V,N,at,mt,Et=0){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=it.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&mt!==void 0&&(yt=yt[mt]),yt){Z.bindFramebuffer(P.FRAMEBUFFER,yt);try{let Ut=E.textures[Et],Bt=Ut.format,Lt=Ut.type;if(!J.textureFormatReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!J.textureTypeReadable(Lt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=E.width-V&&B>=0&&B<=E.height-N&&(E.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Et),P.readPixels(U,B,V,N,It.convert(Bt),It.convert(Lt),at))}finally{let Ut=I!==null?it.get(I).__webglFramebuffer:null;Z.bindFramebuffer(P.FRAMEBUFFER,Ut)}}},this.readRenderTargetPixelsAsync=async function(E,U,B,V,N,at,mt,Et=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=it.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&mt!==void 0&&(yt=yt[mt]),yt)if(U>=0&&U<=E.width-V&&B>=0&&B<=E.height-N){Z.bindFramebuffer(P.FRAMEBUFFER,yt);let Ut=E.textures[Et],Bt=Ut.format,Lt=Ut.type;if(!J.textureFormatReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!J.textureTypeReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Jt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Jt),P.bufferData(P.PIXEL_PACK_BUFFER,at.byteLength,P.STREAM_READ),E.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+Et),P.readPixels(U,B,V,N,It.convert(Bt),It.convert(Lt),0);let oe=I!==null?it.get(I).__webglFramebuffer:null;Z.bindFramebuffer(P.FRAMEBUFFER,oe);let ge=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await zp(P,ge,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Jt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,at),P.deleteBuffer(Jt),P.deleteSync(ge),at}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,U=null,B=0){let V=Math.pow(2,-B),N=Math.floor(E.image.width*V),at=Math.floor(E.image.height*V),mt=U!==null?U.x:0,Et=U!==null?U.y:0;ht.setTexture2D(E,0),P.copyTexSubImage2D(P.TEXTURE_2D,B,0,0,mt,Et,N,at),Z.unbindTexture()};let Cm=P.createFramebuffer(),Rm=P.createFramebuffer();this.copyTextureToTexture=function(E,U,B=null,V=null,N=0,at=null){at===null&&(N!==0?(Ws("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),at=N,N=0):at=0);let mt,Et,yt,Ut,Bt,Lt,Jt,oe,ge,ue=E.isCompressedTexture?E.mipmaps[at]:E.image;if(B!==null)mt=B.max.x-B.min.x,Et=B.max.y-B.min.y,yt=B.isBox3?B.max.z-B.min.z:1,Ut=B.min.x,Bt=B.min.y,Lt=B.isBox3?B.min.z:0;else{let hn=Math.pow(2,-N);mt=Math.floor(ue.width*hn),Et=Math.floor(ue.height*hn),E.isDataArrayTexture?yt=ue.depth:E.isData3DTexture?yt=Math.floor(ue.depth*hn):yt=1,Ut=0,Bt=0,Lt=0}V!==null?(Jt=V.x,oe=V.y,ge=V.z):(Jt=0,oe=0,ge=0);let le=It.convert(U.format),Dt=It.convert(U.type),de;U.isData3DTexture?(ht.setTexture3D(U,0),de=P.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(ht.setTexture2DArray(U,0),de=P.TEXTURE_2D_ARRAY):(ht.setTexture2D(U,0),de=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,U.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,U.unpackAlignment);let te=P.getParameter(P.UNPACK_ROW_LENGTH),Qe=P.getParameter(P.UNPACK_IMAGE_HEIGHT),ps=P.getParameter(P.UNPACK_SKIP_PIXELS),je=P.getParameter(P.UNPACK_SKIP_ROWS),Ir=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,ue.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,ue.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Ut),P.pixelStorei(P.UNPACK_SKIP_ROWS,Bt),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Lt);let fe=E.isDataArrayTexture||E.isData3DTexture,cn=U.isDataArrayTexture||U.isData3DTexture;if(E.isDepthTexture){let hn=it.get(E),ze=it.get(U),Xe=it.get(hn.__renderTarget),bh=it.get(ze.__renderTarget);Z.bindFramebuffer(P.READ_FRAMEBUFFER,Xe.__webglFramebuffer),Z.bindFramebuffer(P.DRAW_FRAMEBUFFER,bh.__webglFramebuffer);for(let wi=0;wi<yt;wi++)fe&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,it.get(E).__webglTexture,N,Lt+wi),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,it.get(U).__webglTexture,at,ge+wi)),P.blitFramebuffer(Ut,Bt,mt,Et,Jt,oe,mt,Et,P.DEPTH_BUFFER_BIT,P.NEAREST);Z.bindFramebuffer(P.READ_FRAMEBUFFER,null),Z.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(N!==0||E.isRenderTargetTexture||it.has(E)){let hn=it.get(E),ze=it.get(U);Z.bindFramebuffer(P.READ_FRAMEBUFFER,Cm),Z.bindFramebuffer(P.DRAW_FRAMEBUFFER,Rm);for(let Xe=0;Xe<yt;Xe++)fe?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,hn.__webglTexture,N,Lt+Xe):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,hn.__webglTexture,N),cn?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,ze.__webglTexture,at,ge+Xe):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,ze.__webglTexture,at),N!==0?P.blitFramebuffer(Ut,Bt,mt,Et,Jt,oe,mt,Et,P.COLOR_BUFFER_BIT,P.NEAREST):cn?P.copyTexSubImage3D(de,at,Jt,oe,ge+Xe,Ut,Bt,mt,Et):P.copyTexSubImage2D(de,at,Jt,oe,Ut,Bt,mt,Et);Z.bindFramebuffer(P.READ_FRAMEBUFFER,null),Z.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else cn?E.isDataTexture||E.isData3DTexture?P.texSubImage3D(de,at,Jt,oe,ge,mt,Et,yt,le,Dt,ue.data):U.isCompressedArrayTexture?P.compressedTexSubImage3D(de,at,Jt,oe,ge,mt,Et,yt,le,ue.data):P.texSubImage3D(de,at,Jt,oe,ge,mt,Et,yt,le,Dt,ue):E.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,at,Jt,oe,mt,Et,le,Dt,ue.data):E.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,at,Jt,oe,ue.width,ue.height,le,ue.data):P.texSubImage2D(P.TEXTURE_2D,at,Jt,oe,mt,Et,le,Dt,ue);P.pixelStorei(P.UNPACK_ROW_LENGTH,te),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Qe),P.pixelStorei(P.UNPACK_SKIP_PIXELS,ps),P.pixelStorei(P.UNPACK_SKIP_ROWS,je),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Ir),at===0&&U.generateMipmaps&&P.generateMipmap(de),Z.unbindTexture()},this.initRenderTarget=function(E){it.get(E).__webglFramebuffer===void 0&&ht.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?ht.setTextureCube(E,0):E.isData3DTexture?ht.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?ht.setTexture2DArray(E,0):ht.setTexture2D(E,0),Z.unbindTexture()},this.resetState=function(){T=0,R=0,I=null,Z.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ze}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=$t._getDrawingBufferColorSpace(t),e.unpackColorSpace=$t._getUnpackColorSpace()}};return Nm(eM);})();
/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */

;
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

;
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

;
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

;
const trades=[
 ['색채 · 표현 · 관찰',[84,85,40,16,41],'#d47755'],
 ['훈련 · 팀워크',[17,46,31],'#48875c'],
 ['리듬 · 공연',[18,42,43],'#9367a2'],
 ['배움 · 이야기',[19,41,47],'#8d604b'],
 ['코딩 · 문제 해결',[20,47,88,30],'#5779a2'],
 ['레시피 · 맛',[21,44,45,92],'#c66442'],
 ['건강 · 치료',[22,36,29],'#4499a4'],
 ['진료 · 생명 · 돌봄',[90,23,32,37,33,34,35,36,39,22],'#3c9181'],
 ['관측 · 우주',[24,26,89],'#525e96'],
 ['촬영 · 편집',[25,42,47],'#95688d'],
 ['비행 · 여행',[26,24,47],'#508cb1'],
 ['구조 · 안전',[27,22,79],'#c74636'],
 ['생태 · 성장',[94,28,14,62,64,65],'#599555'],
 ['실험 · 발견',[29,19,89],'#5867a1'],
 ['설계 · 자동화',[30,20,89],'#557f8c'],
 ['기획 · 도전',[31,47,19],'#965269'],
 ['안전 · 순찰 · 시민 보호',[86,87,57,79],'#30527f'],
 ['데이터 · 학습 · 인공지능',[88,89,30,20,47],'#4b609d'],
 ['원두 · 향 · 휴식',[92,45,44,11],'#397563'],
 ['흙 · 물레 · 유약',[93,28,84,85],'#588582']]
const homes={
 0:['꽃 아치 현관',1,[51,78,49]],1:['별빛 관측길',3,[24,79,57]],2:['작은 가게 앞뜰',1,[81,11,92]],3:['유리 온실 식물원',1,[94,59,78]],
 66:['성곽 수로',2,[15,57,83]],67:['산장 숲길',0,[6,48,79]],68:['테라스 작업실',0,[11,79,94]],69:['등대 물길',2,[15,79,9]],
 70:['버섯 숲',1,[13,12,82]],71:['한옥 물소리 뜰',2,[83,91,15,61]],72:['풍차 들판',1,[59,62,48]],73:['별 궤도 정원',3,[24,79,89]],74:['나무 위 쉼터',0,[82,81,52]]
}
const routeNames=['돌길','꽃길','꽃 화단','물길','흰 울타리','생울타리','돌다리','잔디','클로버','나무다리','부분 지우개']
const swatchNames=['살구','벽돌','별빛','비취','라일락','꿀빛','크림','밤색','장미','하늘','연두','모래','복숭아','레몬','쑥','솔잎','청록','자두','산딸기','라벤더']
let brush=-1,stroke=null,drawing=false,lastPos=null
function newDesign(){return {paths:[],flower:'#f48e9b',road:'#efdcb7',badge:'',theme:false}}
function houseRow(){return pieces.find(r=>World.isHome(r[0]))}
function profile(){
 let m=gardenInterests(a)
 let words=[...new Set(m.hits.map(v=>v.word))]
 return '<div class="profile"><b>'+esc(words.slice(0,3).join(' · ')||'나의 관심사')+'</b>'+btn('추천 이유 보기','ideas()')+'</div>'
}
function decorButtons(ids){
 return '<div class="swatches">'+ids.map(n=>btn(World.thumb(n)+labels[n],'closeBox();addItem('+n+')','pick')).join('')+'</div>'
}
function ideas(){
 let h=houseRow(),m=h&&homes[h[0]],match=gardenInterests(a)
 let parts=match.hits.map(hit=>'<h3>'+Q[hit.index][0]+(hit.why?'의 이유':'')+' · ‘'+esc(hit.word)+'’</h3>'+decorButtons(hit.items)).join('')
 let garden=m?m[2].filter(n=>match.allows(n)&&!match.props.includes(n)):[]
 box('<h2>내 이야기에서 찾은 소품</h2><p>답변과 이유에 쓴 말에서 찾았어. 마음에 드는 것만 골라 봐.</p>'+(parts||'<p>아직 연결되는 소품이 없어. 좋아하는 활동이나 물건을 더 구체적으로 적어 봐.</p>')+(garden.length?'<h3>'+m[0]+' · 기본 꾸미기</h3>'+decorButtons(garden):'')+'<div class="row">'+(match.ids.length?btn('지붕 상징','signBox()'):'')+(h&&profession(a).kind>=0?btn(a[9].theme?'현관 장식 떼기':'직업 문장 달기','facade()','green')+btn('직업 색 조합','tradePaint()'):'')+(h?btn('정원 예시','templateBox()'):'')+btn('닫기','closeBox()')+'</div>')
}
function facade(){stash();a[9].theme=!a[9].theme;closeBox();draw()}
function tradePaint(){focusIdx=pieces.indexOf(houseRow());paintBox();dye.splice(0,3,'#fff1d9',trades[profession(a).kind]?.[2]||'#789476','#ad7952');selectPart(1)}
let eraseKind=-1,changed=false,anchor=null,previous=null,dragged=false,paintFrame=0
const ERASE=10
function paintTab(){
 return '<div class="routeTools">'+[0,10,1,2,3,4,5,6,7,8,9,11,12].map(routeCard).join('')+'</div>'
}
function brushBar(){
 let common=btn('실행 취소','undo()')
 if(brush===ERASE)return '<b>부분 지우개</b><select aria-label="지울 재료" onchange="eraseKind=Number(this.value)">'+['모든 재료',...routeNames.slice(0,10)].map((t,j)=>'<option value="'+(j-1)+'" '+(eraseKind===j-1?'selected':'')+'>'+t+'</option>').join('')+'</select><span>지울 곳을 톡 누르거나 쓸어 줘</span>'+btn('지우기 끝','finishStroke()','green')+common
 return '<b>'+routeNames[brush]+'</b><span>같은 선을 누르고 이어 그려 봐</span>'+btn('부분 지우개','startBrush(10)')+btn('고리로 연결','finishStroke(true)','',stroke?.[2].length>=3?'':'disabled')+btn('그리기 끝','finishStroke()','green')+common
}
function gardenPaint(){
 let h=houseRow();if(h){focusIdx=pieces.indexOf(h);paintBox(9)}else note('먼저 집을 선택해 줘.')
}
function startBrush(k){
 let old=brush
 stopBrush()
 if(k===ERASE)eraseKind=old>=0&&old<10?old:-1
 if(k===0||k===1)note('돌길도 수정할 수 있어. 끝에서 이어 그리거나 부분 지우개로 지워 봐.')
 else if(k!==ERASE)note(routeNames[k]+' · 손가락으로 쭉 그려 봐. 돌길도 부분 지우개로 고칠 수 있어.')
 focusIdx=-1;brush=k;draw()
}
function stopBrush(){brush=-1;stroke=null;drawing=false;lastPos=null;anchor=null;previous=null;changed=false;dragged=false}
function finishStroke(close=false){
 if(close&&stroke&&stroke[2].length>=3){stash();stroke[1]=1}
 stopBrush();draw()
}
function templateBox(){
 let h=houseRow(),m=h&&homes[h[0]]
 box('<h2>정원 꾸미기 예시</h2><p>마음에 드는 부분을 찾아 내 방식으로 그려 봐. 예시를 봐도 내 정원은 그대로야.</p>'+(m?'<p>'+labels[h[0]]+'에 어울리는 아이디어 · '+m[0]+'</p>':'')+'<div class="lookbook">'+['꽃길 오두막 · 돌길 양옆에 작은 꽃을 심어 봐.','물의 정원 · 물길을 고리로 잇고 다리를 그려 봐.','계단식 물길 · 위층과 아래층에 다른 식물을 심어 봐.'].map((t,i)=>'<figure><img src="/plan'+i+'.png" alt="'+t+'"><figcaption>'+t+'</figcaption></figure>').join('')+'</div>'+btn('내 정원으로','closeBox()','green'))
}
const dist2d=(p,q)=>Math.hypot((p[0]-q[0])*.0944,(p[1]-q[1])*.0646)
function ptGrid(x,y){
 return [Math.round(Math.max(upper?5:0,Math.min(upper?76:100,x))),Math.round(Math.max(upper?-51:0,Math.min(upper?-1:100,y)))]
}
function repaint(){
 if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;if(mode==='studio'&&brush>=0)draw()})
}
function rememberPaint(){if(!changed){stash();changed=true}}
function endpoint(v,skip=null,r=.42){
 let best=null
 for(let p of a[9].paths){
 if(p===skip||p[3]?.length||p[0]!==brush||p[1]||(p[2][0][1]<0)!==upper)continue
 for(let end of [false,true]){
 let point=p[2].at(end?-1:0),d=dist2d(point,v)
 if(d<r){best={p,end,point};r=d}
 }}
 return best
}
function branchPoint(v,skip=null){
 let result=null,best=.24
 for(let p of a[9].paths){
 if(p===skip||p[0]!==brush||(p[2][0][1]<0)!==upper)continue
 let c=World.pathCurve(p);if(!c)continue
 if(p[3])for(const mark of p[3]){
 let q=c.getPointAt(mark/10000),pt=ptGrid(q.x/.0944+50,q.z/.0646+50),d=dist2d(v,pt)
 if(d<.34&&d<best+.10){result=pt;best=.001}
 }
 let count=Math.min(640,Math.ceil(c.getLength()/.09))
 for(let j=0;j<=count;j++){
 if(p[3]&&inGap(p[3],j/count))continue
 let q=c.getPointAt(j/count),pt=ptGrid(q.x/.0944+50,q.z/.0646+50),d=dist2d(v,pt)
 if(d<best){result=pt;best=d}
 }}
 return result
}
function thin(pts,eps=.067){
 if(pts.length<3)return pts
 let p=pts[0],q=pts.at(-1),dx=(q[0]-p[0])*.0944,dz=(q[1]-p[1])*.0646,max=eps,mid=0
 for(let j=1;j<pts.length-1;j++){
 let x=(pts[j][0]-p[0])*.0944,z=(pts[j][1]-p[1])*.0646,t=Math.min(1,Math.max(0,(x*dx+z*dz)/(dx*dx+dz*dz||1)))
 let d=Math.hypot(x-t*dx,z-t*dz);if(d>max){max=d;mid=j}
 }
 return mid?[...thin(pts.slice(0,mid+1),eps).slice(0,-1),...thin(pts.slice(mid),eps)]:[p,q]
}
function compactLine(pts){
 for(let e=.07;pts.length>64;e*=1.4)pts=thin(pts,e)
 return pts
}
// Keep the original spline. Store hidden arc-length intervals in ten-thousandths.
function inGap(gaps,t){
 for(let i=0;i<gaps.length;i+=2)if(t*10000>=gaps[i]&&t*10000<=gaps[i+1])return true
 return false
}
const samplesByPoints=new WeakMap()
function cutLine(path,v){
 let points=path[2],sample=samplesByPoints.get(points)
 if(!sample){
 let c=World.pathCurve(path);if(!c)return [path]
 let L=c.getLength(),N=Math.min(6000,Math.max(8,Math.ceil(L/.033)))
 sample={L,dots:c.getSpacedPoints(N).map(q=>[q.x/.0944+50,q.z/.0646+50])}
 samplesByPoints.set(points,sample)
 }
 const {L,dots}=sample,N=dots.length-1,prior=path[3]||[],intervals=[]
 for(let j=0;j<prior.length;j+=2)intervals.push([prior[j],prior[j+1]])
 let start=-1
 for(let j=0;j<=N+1;j++){
 if(j<=N&&dist2d(v,dots[j])<=(path[0]<=1?.47:.31)){if(start<0)start=j}
 else if(start>=0){
 intervals.push([Math.max(0,Math.floor((start-.5)*10000/N)),Math.min(10000,Math.ceil((j-.5)*10000/N))])
 start=-1
 }}
 if(intervals.length===prior.length/2)return [path]
 intervals.sort((a,b)=>a[0]-b[0])
 let out=[]
 for(let [lo,hi] of intervals){
 if(out.length&&lo<=out.at(-1)+1)out[out.length-1]=Math.max(hi,out.at(-1))
 else out.push(lo,hi)
 }
 if(out.length===2&&out[0]===0&&out[1]===10000)return []
 if(out.length>128||out.join()===prior.join())return [path]
 return [[path[0],path[1],points,out]]
}
function eraseAt(v){
 let result=[],dirty=false
 for(let p of a[9].paths){
 if((p[2][0][1]<0)!==upper||eraseKind!==-1&&p[0]!==eraseKind){result.push(p);continue}
 let parts=cutLine(p,v)
 if(parts[0]!==p)dirty=true
 result.push(...parts)
 }
 if(dirty){rememberPaint();a[9].paths=result}

 for(let j=pieces.length-1;j>=0;j--){
 let [n,x,y]=pieces[j],kind=({14:2,10:2,15:9,48:4,49:4,50:5,58:0,62:2,63:2,64:2,65:2,75:7,76:8,77:7})[n]
 if(kind===undefined||(y<0)!==upper||eraseKind!==-1&&eraseKind!==kind||dist2d([x,y],v)>.32)continue
 rememberPaint();pieces.splice(j,1)
 }
}
function ink(x,y,op){
 if(brush<0)return
 let v=ptGrid(x,y),end=op==='end',lines=a[9].paths
 if(op==='start'){if(dragged){stroke=null;lastPos=null;anchor=null}drawing=true;changed=false;previous=null;dragged=false}
 if(!drawing)return
 if(brush===ERASE){
 if(!previous||dist2d(v,previous)>.09){
 let p=previous||v,n=Math.max(1,Math.ceil(dist2d(p,v)/.17))
 for(let j=1;j<=n;j++)eraseAt([p[0]+(v[0]-p[0])*j/n,p[1]+(v[1]-p[1])*j/n])
 previous=v
 }
 if(end){drawing=false;draw()}else if(changed)repaint()
 return
 }
 if(op==='start'){
 let near=endpoint(v),fork=near?null:branchPoint(v)
 if(near){anchor=near;lastPos=near.point;stroke=null}
 else if(fork){lastPos=fork;anchor=null;stroke=null}
 else if(!lastPos&&!stroke){lastPos=v;anchor=null}
 previous=v
 }
 if(!previous)return
 if(dist2d(v,previous)>.125)dragged=true
 let last=stroke?.[2].at(-1)||lastPos
 if(!last){drawing=false;return}
 let target=end&&dragged?endpoint(v,stroke||anchor?.p,.39):null
 if(target)v=target.point
 else if(end&&dragged)v=branchPoint(v,stroke||anchor?.p)||v
 if(dist2d(last,v)>=(op==='drag'?.22:.115)){
 if(!stroke){
 if(!anchor&&lines.length>=64){drawing=false;lastPos=null;return note('새 선은 64개까지야. 가까운 끝에서 이어 그려 줘.')}
 rememberPaint()
 if(anchor){stroke=anchor.p;if(stroke[3]?.length===0)stroke.pop();samplesByPoints.delete(stroke[2]);if(!anchor.end)stroke[2].reverse();anchor=null}
 else{stroke=[brush,0,[lastPos]];lines.push(stroke)}
 }
 rememberPaint();stroke[2].push(v);stroke[2]=compactLine(stroke[2]);lastPos=null
 if(!end)repaint()
 }
 if(end){
 if(stroke&&changed){
 if(dragged&&stroke[2].length>2&&dist2d(stroke[2].at(-1),v)<.115)stroke[2][stroke[2].length-1]=v
 if(target&&target.p!==stroke&&lines.includes(target.p)){
 let rest=target.p[2].slice();if(target.end)rest.reverse()
 stroke[2][stroke[2].length-1]=target.point;stroke[2]=compactLine(stroke[2].concat(rest.slice(1)));lines.splice(lines.indexOf(target.p),1);stroke=null
 }else if(stroke[2].length>4&&dist2d(stroke[2][0],v)<.25&&dragged){
 stroke[2].pop();stroke[1]=1;stroke=null
 }
 }
 drawing=false;draw()
 }
}

;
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

;
const prompts=[['왜 좋아하거나 잘하게 됐어?'],['왜 그게 너에게 중요해?'],['왜 그 장소나 물건이 너를 닮았어?'],['왜 그렇게 생각해? 한 장면을 떠올려 봐.'],['왜 이 꿈이 끌려? 앞에서 쓴 말과 이어 봐.']]
const careers=[
 ['수의사',/동물|강아지|고양이|반려|생명|펫/,/돌보|배려|치료|아픈|건강|꼼꼼|과학/,'아픈 동물을 진찰하고 치료해','동물병원에서 보호자에게 물어볼 질문 3개 적기'],
 ['반려동물 행동지도사',/동물|반려|강아지|고양이|훈련/,/기다|인내|관찰|차분|친구|공감|다정/,'동물의 행동을 관찰하고 보호자와 소통해','동물 영상에서 몸짓과 감정의 단서 두 가지 찾기'],
 ['웹툰 작가',/그림|만화|웹툰|그리|낙서|미술|캐릭터/,/표현|이야기|창의|상상|자유|혼자/,'그림과 이야기로 마음을 전해','오늘의 감정을 네 컷 만화로 그리기'],
 ['도예가',/도자|그림|그리|미술|만들|공예|클레이|손재주|꾸미/,/끈기|집중|꼼꼼|정성|차분|선물|행복/,'흙으로 형태를 만들고 색과 무늬를 입혀','소중한 사람에게 줄 접시에 나를 닮은 무늬 그리기'],
 ['상담 교사',/상담|얘기|이야기|고민|들어|친구|대화/,/우정|공감|배려|경청|다정|이해|도움/,'학생의 고민을 듣고 해결 방법을 함께 찾아','친구의 말을 듣고 내 말로 요약해 확인하기'],
 ['게임 기획자',/게임|놀이|보드|퍼즐|컴퓨터/,/재미|창의|규칙|팀|협동|상상/,'사람들이 함께 즐길 규칙과 세계를 만들어','모두가 참여할 수 있는 게임 규칙 한 가지 바꾸기'],
 ['AI 개발자',/인공지능|AI|컴퓨터|코딩|수학|데이터|프로그래밍/i,/호기심|분석|문제|도전|해결|논리/,'데이터로 컴퓨터가 규칙을 배우게 해','그림 10장을 분류하고 헷갈린 사례의 기준 고쳐 보기'],
 ['로봇 엔지니어',/로봇|기계|조립|레고|코딩|발명|과학/,/도전|도움|탐구|꼼꼼|창의|편리/,'사람의 일을 돕는 로봇을 설계해','교실에서 반복하는 일을 도울 로봇 스케치하기'],
 ['경찰관',/경찰|추리|수사|안전|지키|불공평/,/정의|공정|용기|안전|책임|용감/,'사람들의 안전을 지키고 갈등 해결을 도와','우리 학교에서 더 안전해지면 좋을 곳을 지도에 표시하기'],
 ['스포츠 지도사',/운동|축구|수영|농구|체육|야구|스포츠|달리/,/팀|활발|우정|협동|성장|끈기/,'동작을 가르치고 팀의 성장을 도와','처음 하는 친구를 위한 운동 설명서 세 줄 쓰기'],
 ['조경 디자이너',/정원|식물|꽃|공원|나무|자연|숲|환경|산책/,/휴식|평화|편안|창의|배려|꾸미/,'사람과 자연이 함께하는 공간을 설계해','학교에 모두가 쉬기 좋은 정원 그리기'],
 ['영상 감독',/영화|영상|카메라|사진|유튜|편집|촬영/,/표현|협력|창의|감동|상상/,'장면과 소리로 이야기를 전해','같은 물건을 다른 각도에서 세 번 찍어 비교하기'],
 ['작곡가',/노래|음악|기타|피아노|악기|작곡|리듬/,/자유|표현|위로|기쁨|감정/,'소리와 리듬으로 감정을 표현해','오늘 기분을 책상 위 리듬으로 표현하기'],
 ['요리사',/요리|음식|간식|먹|주방|베이킹|빵/,/행복|나눔|배려|정성|창의/,'사람의 취향에 맞는 음식을 만들어','친구가 좋아하는 재료로 한 끼 메뉴 짜기'],
 ['과학 연구원',/과학|실험|우주|별자리|망원경|연구|수학/,/관찰|분석|궁금|호기심|끈기|탐구/,'궁금한 것을 관찰과 실험으로 확인해','주변 현상 하나를 골라 예상과 관찰 결과 비교하기'],
 ['작가',/글|독서|소설|도서관|책|읽|시인/,/상상|조용|차분|표현|자유/,'경험과 상상을 글로 풀어내','친구의 꿈이 이루어진 하루를 세 문장으로 쓰기'],
 ['간호사',/건강|병원|간호|치료|돌보|아픈/,/생명|배려|책임|다정|꼼꼼/,'환자의 변화를 살피고 회복을 도와','처음 병원에 온 사람을 위한 안내문 써 보기'],
 ['건축가',/건축|건물|공간|집을|설계|블록/,/안정|편안|창의|꼼꼼|안전/,'생활에 맞는 건물과 공간을 설계해','모두가 편하게 쓸 수 있는 교실 평면도 그리기']
]
function suggest(b){
 const inputs=prompts.slice(0,4).map((_,i)=>[answer(b,i),b[10]?.[i]||''].join(' '))
 return careers.map(([name,interest,value],i)=>{
 let score=0,hits=[]
 inputs.forEach((s,j)=>{for(let [re,w] of [[interest,[8,3,5,2][j]],[value,[2,6,1,4][j]]]){
 let m=s.match(re);if(m){score+=w;hits.push(Q[j][0]+' ‘'+m[0]+'’');break}
 }})
 return {i,score,hits}
 }).sort((x,y)=>y.score-x.score).slice(0,3)
}
function dreamChoices(){
 let cards=suggest(a)
 return '<div class="clues"><b>내가 좋아하는 것</b> '+esc(answer(a,0))+'<br><b>내가 중요하게 여기는 것</b> '+esc(answer(a,1))+'</div><details class="examplesOnly"><summary>생각이 막힐 때만 직업 예시 보기</summary><p>예시는 힌트야. 어떤 점이 끌리는지 생각하고 위에 직접 적어 봐.</p><div class="dreams">'+cards.map(({i,hits})=>'<article class="dream"><b>'+careers[i][0]+'</b><small>'+esc(hits.join(' · ')||'새롭게 탐색해 볼 일')+'</small>'+careers[i][3]+'</article>').join('')+'</div>'+btn('다른 직업 살펴보기','moreDreams()')+'</details>'
}
function moreDreams(){box('<h2>어떤 일이 궁금해?</h2><div class="readback">'+careers.map(([n,,,d])=>'<div><b>'+n+'</b>'+d+'</div>').join('')+'</div>'+btn('직접 쓰러 가기',"closeBox();document.getElementById('entry').focus()",'green'))}
function bookKey(){return saveKey+'-steps'}
function notes(){return JSON.parse(localStorage.getItem(bookKey())||'{}')}
function tasks(g){
 let b=g.a,n=b[4],job=careers.find(c=>n.includes(c[0]))||careers.find(c=>c[1].test(n))
 return [job?.[4]||n+'에 대해 궁금한 질문 세 가지 만들기', '친구가 중요하게 여긴 ‘'+answer(b,1)+'’을 내 생활에서 실천할 방법 하나 써 보기','내 관심사와 친구의 꿈을 합친 새 직업을 그림으로 표현하기']
}
function learn(g){
 if(teacher||g.mine)return ''
 let choices=Q.map(([title],i)=>g.a[10]?.[i]?'<option value="'+i+'" '+(i===4?'selected':'')+'>'+title+' · '+esc(g.a[10][i].slice(0,22))+'</option>':'').join('')
 return (choices?'<label>마음에 남은 이유는?<select id="reasonPick">'+choices+'</select></label>':'')+'<h3>나도 해 보고 싶은 건?</h3><p>한 가지 골라 봐. 이 기기의 도전 노트에만 저장돼.</p><div class="tryList">'+tasks(g).map((t,i)=>btn(esc(t),'takeStep('+i+')')).join('')+'</div>'
}
function takeStep(i){
 let g=town.list.find(g=>g.id===vis),book=notes()
 if(!g||g.mine)return
 book[g.id]={i,why:Number($('#reasonPick')?.value||4),done:false};localStorage.setItem(bookKey(),JSON.stringify(book));showBook()
}
function markStep(id,remove){
 let book=notes();if(remove)delete book[id];else book[id].done=!book[id].done
 localStorage.setItem(bookKey(),JSON.stringify(book));showBook()
}
function showBook(){
 let book=notes()
 box('<h2>나의 도전 노트</h2><p>친구의 정원에서 찾은 작은 도전 · 이 기기에만 저장돼.</p><div class="readback">'+(town.list.filter(g=>book[g.id]).map(g=>{
 let {i,done,why}=book[g.id],line=g.a[10]?.[why]
 return '<div><b>'+esc(g.name)+' · '+esc(g.a[4])+'</b>'+(line?'<small>마음에 남은 이유 · '+esc(line)+'</small>':'')+esc(tasks(g)[i])+'<p>'+btn(done?'✓ 해냈어':'해냈어 표시',"markStep('"+g.id+"',false)",done?'green':'')+btn('지우기',"markStep('"+g.id+"',true)")+'</p></div>'
 }).join('')||'친구 정원에서 ‘이유 읽고 도전하기’를 눌러 봐.')+'</div>'+btn('닫기','closeBox()','green'))
}
function related(v){
 let group=[
 [/동물|반려|수의|강아지|고양이/,'수의사 · 동물보건사 · 반려동물 행동지도사'],
 [/미술|그림|화가|디자인|웹툰|도예|작가/,'일러스트레이터 · 웹툰 작가 · 도예가'],
 [/경찰|수사|형사/,'경찰관 · 과학수사관 · 범죄심리분석관'],
 [/게임|개발|컴퓨터|코딩|AI|인공지능|로봇/i,'게임 기획자 · AI 개발자 · 로봇 엔지니어'],
 [/의사|간호|병원|치료|약사/,'의사 · 간호사 · 물리치료사'],
 [/운동|체육|축구|야구|농구|스포츠/,'운동선수 · 스포츠 지도사 · 스포츠 해설가'],
 [/요리|제빵|제과|음식|셰프/,'요리사 · 제과제빵사 · 식품 연구원'],
 [/교사|선생|상담|교육/,'상담 교사 · 진로 상담사 · 교육 콘텐츠 기획자'],
 [/음악|가수|작곡|아이돌/,'작곡가 · 가수 · 음향 엔지니어'],
 [/영상|유튜|배우|영화/,'영상 감독 · 배우 · 영상 편집자'],
 [/연구|과학|우주/,'연구원 · 천문학자 · 과학 기자'],
 [/정원|식물|꽃|조경/,'조경 디자이너 · 플로리스트 · 식물 연구원'],
 [/건축|인테리어/,'건축가 · 실내 디자이너 · 도시계획가']
 ].find(([re])=>re.test(v))
 return group?'함께 알아볼 직업　'+group[1]:''
}

;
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

;
const stageNames=['흥미와 강점','가치관','나의 상징','성격','직업과 꿈','정원 꾸미기','마을 둘러보기','완성']
const presents=['🌷 응원 튤립','🍀 행운의 클로버','🌟 반짝이는 별']
const nicknameOK=()=>/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ·&+.-]{1,8}$/.test(nick)&&!/[0-9]{4}/.test(nick)&&!unkind(nick)
// 성+두 글자(예: 김민수)처럼 실명으로 보이는 별명은 한 번 확인
const realNameLike=s=>/^[김이박최정강조윤장임한오서신권황안송전홍][가-힣]{2}$/.test(String(s||'').trim())
const stuckTries=[]
let growObserver,fallTimer,lastDew=0,quietTimer,syncDelay,syncing=false,boardTimer
function scoreBanner(){
 return '<section class="bloomHud"><b id="bloomText"></b><progress id="bloomMeter" max="15" value="0"></progress><small id="bloomHint"></small></section><div id="prizeFall" aria-live="polite"></div>'
}
function hintRow(i){
 const item=assess(a).rows[i],text=String(a[i]||'').trim(),why=a[10][i].trim()
 const norm=s=>String(s||'').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase()
 const same=town.list.some(g=>!g.mine&&[text,why].some(v=>norm(v).length>=13&&[...g.a.slice(0,5),...(g.a[10]||[])].some(t=>norm(t)===norm(v))))
 if(item.rude)return '친구들이 함께 읽는 글이야. 친구가 읽어도 괜찮은 말로 바꿔 볼까?'
 if(item.laugh)return 'ㅋㅋ, ㅎㅎ 같은 웃음 표시는 빼고 네 말로 적어 볼까?'
 if(same||item.repeat)return '비슷한 문장이 있네. 너에게만 있었던 장면을 한 가지 떠올려 볼까?'
 if(!text||!why)return '먼저 떠오른 말과 그 이유를 한 줄씩 적어 볼까?'
 if(item.bad)return '괜찮아, 천천히 생각해 보자. 최근에 기억나는 일부터 네 말로 적어 볼까?'
 if(item.short)return ['그때 가장 즐거웠던 순간은 언제였어?','그게 중요하다고 느낀 날이 있었어?','그곳이나 물건에 담긴 추억이 있어?','그런 성격이 드러난 순간을 떠올려 볼까?','어떤 경험 때문에 그 일이 궁금해졌어?'][i]
 return ''
}
function writingHelp(){
 const msg=hintRow(step)
 if(!msg)return false
 const r=assess(a).rows[step]
 // 진심이지만 짧은 답("가족 / 그냥요")에 갇히지 않게: 같은 문항에서 두 번 막히면 물방울 없이 넘어갈 수 있음. 욕설·웃음 표시는 계속 막음.
 stuckTries[step]=(stuckTries[step]||0)+1
 const letGo=!r.bad||(!r.rude&&!r.laugh&&stuckTries[step]>=3)
 box('<div class="encourage">🌱</div><h2>조금만 더 생각해 볼까?</h2><p>'+msg+'</p><div class="row">'+btn('조금 더 쓸래',"closeBox();document.getElementById('"+r.field+"').focus()" ,'green')+(letGo?btn(r.bad?'이대로 낼게 (물방울 없이)':'내 생각은 이대로 좋아','closeBox();next(true)'):'')+'</div>'+(r.bad&&letGo?'<small>막히면 선생님께 손을 들어 도움을 받아도 좋아.</small>':''))
 return true
}
function progressDew(animate=false){
 const {total,rows}=dewTrial?{total:6}:assess(a),tier=levels.filter(x=>x<=total).length
 let el=$('#bloomText');if(!el)return
 el.textContent='내 물방울 '+dewPrice(balance())
 $('#bloomMeter').value=total
 $('#bloomHint').textContent=['씨앗','새싹','꽃봉오리','활짝 핀 정원'][tier]+' · 누적 '+total+'/15'
 try{World.grow(total,purse())}catch(err){console.warn(err)}
 showDew($('.vista'))
 clearTimeout(fallTimer)
 if(total<lastDew||!animate){$('#prizeFall').innerHTML='';lastDew=total}
 if(animate&&total>lastDew){

 fallTimer=setTimeout(()=>{
 if(mode!=='edit'||!$('#prizeFall')||total!==assess(a).total)return
 $('#prizeFall').innerHTML='<div class="fall">💧<strong>+'+(total-lastDew)+'방울</strong></div>'
 lastDew=total
 },420)
 }
 let feed=$('#writingHint')
 if(feed)feed.textContent=rows[step].points===3?'경험과 이유가 잘 보여! 이 질문에서 3방울을 모았어.':rows[step].points?'💧 '+rows[step].points+' / 3 · 언제, 왜 그랬는지도 떠올려 봐.':''
 clearTimeout(quietTimer)
 if(animate)quietTimer=setTimeout(()=>{
 if(mode==='edit'&&feed&&a[step]&&(a[10][step]||rows[step].bad))feed.textContent=hintRow(step)||feed.textContent
 },1250)
}
function classGoal(){return town.goal||Math.ceil(town.cap*.6)}
function classButton(){
 return btn('🌱 반 목표 '+Math.min(town.list.length,classGoal())+'/'+classGoal()+' · 선물함 '+(town.gifts||[]).filter(x=>!x.sent).length,'giftBox()','goalButton')
}
function giftBox(id){
 const g=town.list.find(x=>x.id===id),open=town.list.length>=classGoal()
 let gifts=town.gifts||[],inbox=gifts.filter(x=>!x.sent)
 const sent=gifts.find(x=>x.sent&&x.target===id)
 let content=!open?'정원 '+(classGoal()-town.list.length)+'개가 더 피면 선물을 주고받을 수 있어!':teacher?'목표 달성! 완성한 친구끼리 선물을 보낼 수 있어.':!mine()?'내 정원을 완성하면 친구에게 선물을 보낼 수 있어.':g&&!g.mine?(sent?'이미 '+presents[sent.kind]+' 선물을 보냈어.':'<b>'+esc(g.name)+'에게 보낼 선물</b><div class="tryList">'+presents.map((s,i)=>btn(s,"giveGift('"+g.id+"',"+i+")")).join('')+'</div>한 친구에게 한 번만 보낼 수 있어.'):'친구 정원에서 선물하기를 눌러 봐.'
 box('<h2>우리 반 꽃피우기</h2><p>완성한 정원 '+town.list.length+'개 · 목표 '+classGoal()+'개</p><progress max="'+classGoal()+'" value="'+Math.min(classGoal(),town.list.length)+'"></progress><div class="giftCopy">'+content+'</div>'+(!teacher?'<h3>내가 받은 선물</h3><div class="readback">'+(inbox.map(d=>'<div>'+presents[d.kind]+' · '+esc(d.sender)+'에게서</div>').join('')||'아직 도착한 선물이 없어.')+'</div>':'')+btn('닫기','closeBox()','green'))
}
async function giveGift(target,kind){
 if(busy||!mine()||mine().id===target||town.list.length<classGoal())return
 busy=true;req++
 try{
 if(demo){town.gifts??=[];if(!town.gifts.some(x=>x.target===target))town.gifts.push({sent:1,target,kind});localStorage.setItem(saveKey+'-gifts',JSON.stringify(town.gifts))}
 else town=await api('gift',{target,kind})
 closeBox();note('선물을 보냈어! '+presents[kind])
 }catch(e){note(e.message)}finally{busy=false}
}
function queuePulse(){clearTimeout(syncDelay);syncDelay=setTimeout(pulse,750)}
async function pulse(){
 if(syncing||teacher||demo||!town.enabled||!nicknameOK()||document.hidden||mine())return
 syncing=true
 try{
 let rows=assess(a).rows
 const out=await api('pulse',{name:nick,stage:mode==='edit'||mode==='waiting'?step:mode==='studio'?5:6,lengths:rows.map(r=>r.len),flags:rows.reduce((v,r,i)=>r.bad&&(a[i]||r.len)?v|(1<<i):v,0)})
 if(out.finishedCount>town.list.length&&mode==='edit'){
 const updated=await api('list')
 if(mode==='edit'&&!mine()&&updated.list.length>=town.list.length)town=updated
 }
 if(out.ping&&out.ping!==localStorage.getItem(saveKey+'-ping')&&!mine()){
 let el=$('#teacherPing')
 if(!el){el=document.createElement('aside');el.id='teacherPing';el.setAttribute('role','alert');document.body.append(el)}
 el.innerHTML='<b>🌱 선생님과 다시 생각해 보기</b><p>'+(out.question+1)+'번 '+stageNames[out.question]+'에서 언제 그랬는지 한 장면만 더 떠올려 볼까?</p>'+btn('다시 생각해 보기','rethink('+out.question+')','green')+btn('확인했어요','this.parentElement.remove()')
 localStorage.setItem(saveKey+'-ping',out.ping)
 }
 }catch{if($('#pulseState'))$('#pulseState').textContent='연결 확인 중'}finally{syncing=false}
}
function rethink(i){
 $('#teacherPing')?.remove()
 if(mine())return
 if(inClass()&&(!accepted(i)&&i>step))return note('지금 질문부터 제출해 줘.');turnSeq++;closeBox();step=i;edit();$('#because').focus()
}
function board(){
 if(!teacher||!town.canReview)return
 box('<h2>우리 반 실시간 현황</h2>'+btn('문항별 답변과 수업 진행','lessonDesk()','green')+'<p id="boardState">불러오는 중…</p><small>주황색은 이유가 8자 미만이거나 반복 표현이 있는 문항이에요. 숫자는 공백을 제외한 글자 수예요. 문항 버튼을 누르면 그 학생에게 ‘다시 생각해 보기’가 바로 전송돼요.</small><div id="boardRows"></div>'+btn('닫기','closeBox()'))
 clearInterval(boardTimer);refreshBoard();boardTimer=setInterval(refreshBoard,5000)
}
async function refreshBoard(){
 let el=$('#boardRows')
 if(!el){clearInterval(boardTimer);return}
 if(document.hidden)return
 try{
 let {rows,now}=await api('board');if(!el.isConnected)return
 $('#boardState').textContent='참여 '+rows.length+'명 · 완성 '+rows.filter(r=>r.stage===7).length+'명 · 5초마다 갱신'
 el.innerHTML=rows.map(r=>{
 let sizes=JSON.parse(r.lengths)
 let questions=sizes.map((n,i)=>{
 let started=n>0||i<r.stage&&r.stage!==6||(r.flags&(1<<i))
 if(!started&&i!==r.stage)return ''
 let weak=started&&(n<8||(r.flags&(1<<i)))
 return btn((i+1)+'번 '+n+'자',"askAgain('"+r.id+"',"+i+")",weak?'weak':'')
 }).join('')
 return '<article><b>'+esc(r.nickname)+'</b> · '+(r.stage<5?(r.stage+1)+'/5 ':'')+stageNames[r.stage]+(r.stage<7&&now-r.stamp>30000?' · 연결 확인 필요':'')+'<div>'+questions+'</div></article>'
 }).join('')||'<p>학생이 별명을 쓰면 여기에 나타나요.</p>'
 }catch{if(el.isConnected)$('#boardState').textContent='잠시 후 다시 연결할게요.'}
}
async function askAgain(target,question){
 try{await api('nudge',{target,question});note((question+1)+'번 다시 생각해 보기를 보냈어요.')}catch(e){note(e.message)}
}

;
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

;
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

;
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

;
// Ink-and-watercolour scenery, kept separate from the touch targets.
function storySky(){
 const stars=Array.from({length:64},(_,i)=>'<i style="left:'+(i*47%101)+'%;top:'+(i*67%97)+'%;font-size:'+(i%5===1?18:9)+'px;animation-delay:-'+i*.3+'s">✦</i>').join('')
 return `<div class="storybook" aria-hidden="true">
 <svg width="0" height="0"><defs>
 <filter id="paperGrain"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter>
 <linearGradient id="milk" x2="0" y2="1"><stop stop-color="#fffef4"/><stop offset=".76" stop-color="#fff"/><stop offset="1" stop-color="#d3e3fb"/></linearGradient>
 <g id="puffArt" fill="url(#milk)" stroke="#607f9b" stroke-width="1.6" stroke-linecap="round">
 <path d="M4 94Q20 88 39 88Q40 58 70 62C73 32 90 22 113 31C140 -12 203 -6 215 49Q244 38 252 68Q278 62 281 84L316 92Q158 96 4 94Z"/>
 <path d="M69 62q12 -2 15 5M112 32q7 3 9 15M216 48l-2 10M8 99l82 -2m144 1 45 1" fill="none" opacity=".65"/></g>
 <g id="inkStar"><path d="M30 3Q34 17 38 22L57 21 42 34 48 55 30 42 12 54 18 33 3 20 24 22Z" fill="#ffe692" stroke="#635944" stroke-linejoin="round" stroke-width="1.65"/><path d="M25 24L30 10 31 24 51 23 36 28 32 37 29 28 11 23Z" fill="#fff8cf"/></g>
 </defs></svg>
 ${stars}
 <svg class="cloudSketch leftCloud" viewBox="0 0 330 180"><use href="#puffArt"/><use href="#puffArt" transform="translate(133 99) scale(.51)"/></svg>
 <svg class="cloudSketch rightCloud" viewBox="0 0 330 210"><use href="#puffArt" transform="translate(10 75)"/><use href="#puffArt" transform="scale(.58)"/></svg>
 <svg class="grain" width="100%" height="100%"><rect width="100%" height="100%" filter="url(#paperGrain)"/></svg>
 </div>`
}
const paperFlight='<div class="letterPlane" aria-hidden="true"><i></i><i></i><i></i><i></i></div><b aria-hidden="true">✦</b><b aria-hidden="true">✧</b><b aria-hidden="true">✦</b>'

;
// One choice per writing stage, stored with that student's submission.
function stageVote(){
 const groups=[[],[0],[1,2],[3]][step],set=squareVote.sets
 const row=k=>'<div class="opts">'+set[k].map((v,j)=>'<label><input required type="radio" name="q'+k+'" value="'+j+'"><span>'+(k===1?'<i></i>':k===0?['🌳 ','⛲ ','🌷 ','🏛️ '][j]:k===3?['◯ ','□ '][j]:'')+v+'</span></label>').join('')+'</div>'
 const d=document.createElement('dialog');d.id='ballot'
 d.innerHTML='<button class="exit" aria-label="돌아가기">×</button><small>우리 반 광장 · '+step+' / 3</small><h2>'+['','어떤 소재로 광장을 만들까?','포인트 색을 두 가지 골라 줘!','어떤 선으로 다듬을까?'][step]+'</h2><form>'+groups.map(k=>['','<h3>색 계열 하나</h3>','<h3>색조 하나</h3>',''][k]+row(k)).join('')+'<button class="send">내 답과 한 표 보내기</button></form>'
 document.body.append(d);d.onclose=()=>d.remove();d.querySelector('.exit').onclick=()=>d.close()
 const form=d.querySelector('form')
 form.onchange=()=>d.querySelectorAll('i').forEach((e,i)=>e.innerHTML=squareVote.swatch(i,+form.elements.q2.value).map(c=>'<em style="background:'+c+'"></em>').join(''))
 form.onchange()
 form.onsubmit=e=>{e.preventDefault();const vote=groups.map(k=>+form.elements['q'+k].value);d.close();handIn(vote)}
 d.showModal()
}
const rehearsing=()=>demo&&params.has('rehearse')
let cinema=false,filmMode='close',filmTime=0,screenState={},showOffset=0,showSeq=0,showTimer,previewSent='',lastFilm=0,rafFilm,latestPoll,feedId=0
const showNow=()=>Date.now()+showOffset
const preparing=()=>together()&&town.phase===5&&!screenState.legacy&&!screenState.start
const plazaLabel=['숲의 뜰','물빛 분수','꽃의 정원','별의 신전']
const atRest=[0,1.6,-2.9,.17,.73,35]
function playFilm(style){
 route=null;filmMode=style;filmTime=performance.now()
 const e=$('#reel')
 if(!e)return
 if(style==='movie')burst(e);else e.querySelector('.impact')?.remove()
 e.dataset.mode=style
 updateFilmBar();if($('#movieWorld')?._signature)paintFilm()
}
function burst(e){
 e.querySelector('.impact')?.remove()
 const b=document.createElement('div');b.className='impact'
 for(let i=0;i<10;i++){
 const bank=document.createElement('div')
 bank.className='mistBank'
 bank.style.cssText='--sx:'+(i%2?-1:1)+';--rise:'+(-32+(i*17)%57)+'vh;--delay:'+(.12*(i%5))+'s;top:'+(-36+(i%5)*14)+'%;left:'+(i%2?-23:12)+'%'
 b.append(bank)
 }
 for(let i=0;i<36;i++){
 const x=document.createElement('i')
 x.style.cssText='left:'+(6+i*37%89)+'%;top:'+(10+i*17%84)+'%;animation-delay:'+(.55+i%8*.19)+'s'
 x.textContent='✦';b.append(x)
 }
 e.append(b);setTimeout(()=>b.remove(),5600)
}
// Hermite interpolation with shared, slope-limited tangents at each shot boundary.
function glide(keys,t){
 let i=0
 while(i<keys.length-2&&keys[i+1][0]<t)i++
 const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/dt))
 if(u===1)return b.slice(1)
 return a.slice(1).map((v,j)=>{
 const k=j+1
 function slope(n){
 if(!n||n===keys.length-1)return 0
 const l=keys[n-1],m=keys[n],r=keys[n+1]
 const x=(m[k]-l[k])/(m[0]-l[0]),y=(r[k]-m[k])/(r[0]-m[0])
 return x*y<=0?0:2*x*y/(x+y)
 }
 return v+(b[k]-v)*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*slope(i)-u*slope(i+1))
 })
}
let route=null
function cameraPath(t){
 const grid=World.plan(town.cap),wide=[0,1,0,.12,.97,Math.max(grid.w,grid.h)*1.2],tau=2*Math.PI
 if(filmMode==='close')return atRest
 if(filmMode==='wide')return wide
 if(filmMode==='movie')return glide([
 [0,0,1,3,-.74,.99,49],[3,0,1.5,1,-.34,.69,34],
 [6,0,1.8,0,.75,.48,27],[10,0,2,0,2.78,.61,30],
 [13,0,1.6,-1.1,4.45,.77,31],[16,-3,1.4,-2,5.74,.49,19],
 [18.2,1.5,1.8,-6,6.06,.45,17],[20,1,2.9,-12.9,6.35,.48,19],
 [24,0,1.6,-2.9,tau+.17,.73,35]],t)
 const lap=Math.floor(t/40),s=t%40
 if(!route||route.lap!==lap){
 const drafts=new Set(screenState.drafts?.map(([i])=>i)),plots=villagePlots()
 const has=grid.cells.map((_,i)=>!!plots[i]||drafts.has(i))
 const polar=c=>Math.atan2(c.z,c.x)
 const all=grid.cells.map((c,i)=>({...c,i})).sort((a,b)=>polar(a)-polar(b))
 const live=all.filter(c=>has[c.i]),pool=live.length>=3?live:all
 const first=(lap*3)%pool.length,group=[pool[first]]
 // Prefer immediate neighbours in the same ring, and hold the path during edits.
 for(let j=1;j<3;j++){
 const prev=group.at(-1)
 const distance=c=>Math.hypot(c.x-prev.x,c.z-prev.z)+((polar(c)-polar(prev)+tau)%tau>Math.PI?7:0)
 group.push(pool.filter(c=>!group.includes(c)).sort((a,b)=>distance(a)-distance(b))[0])
 }
 const [a,b,c]=group,face=c=>c.turn+(Math.cos(c.turn)<-.2?Math.PI:0)
 const wrap=(angle,origin)=>origin+Math.atan2(Math.sin(angle-origin),Math.cos(angle-origin))
 const A=wrap(face(a),wide[3]),B=wrap(face(b),A),C=wrap(face(c),B),end=wrap(wide[3],C+tau)
 const start=lap?wide:atRest
 route={lap,keys:[[0,...start],[7,a.x,1.3,a.z,A-.21,.63,21],[13,b.x,1.5,b.z,B,.61,21],
 [19,c.x,1.35,c.z,C,.62,20],[25,c.x,1.35,c.z,C+Math.PI,.54,20],
 [31,c.x,1.35,c.z,C+tau,.62,20],[39,0,1,0,end,wide[4],wide[5]],[40,0,1,0,end,wide[4],wide[5]]]}
 }
 return glide(route.keys,s)
}
function animateFilm(time){
 const el=$('#movieWorld');if(!el)return
 if(!document.getElementById('rain')&&time-lastFilm>=32&&(!['close','wide'].includes(filmMode)||el.dataset.still!==filmMode)){
 World.film(cameraPath(Math.max(0,(time-filmTime)/1000)));lastFilm=time;el.dataset.still=filmMode
 }
 if(filmMode==='movie'&&time-filmTime>=24000)playFilm('close')
 rafFilm=requestAnimationFrame(animateFilm)
}
function updateFilmBar(){
 const d=deskData,b=$('#filmBar');if(!b||!d)return
 const complete=d.phase===5,s=screenState
 const label=complete?'우리 반 광장':Q[d.q][1]
 const action=(title,v)=>btn(title,"playFilm('"+v+"')",v===filmMode?'green':'')
 const html='<div><small>'+esc(town.name)+'　·　'+(complete?'✦ 완성 '+(s.done||0)+' / '+(s.n||town.cap):[1,2,3,4,5][d.q]+' / 5　·　제출 '+d.submitted+'명')+'</small><h2>'+label+'</h2></div><div>'+
 (complete?action('광장','close')+action('전체 보기','wide')+action('자동','auto')+action('다시 상영','movie')+(rehearsing()?btn('별 잡기 연습','testPlane()','green'):btn(preparing()?'게임 예약':'히든 게임','gamesHome(true)')):'')+
 (rehearsing()?btn('다른 광장','testPlaza()'):btn('답변 지도','cinema=false;paintDesk()'))+(d.phase===d.q?btn(d.q===4?'광장 완성':'다음 질문','confirmNext()','green'):'')+btn('전체 화면','atlasScreen()')+ (rehearsing()?btn('수업 입구',"location.href='/teacher.html'"):btn('교사용','toggleStage()'))+'</div>'
 if(b.innerHTML!==html&&b.dataset.str!==html){b.dataset.str=html;b.innerHTML=html}
}
function lessonPlaza(d){
 if(d.phase===5&&d.q===4&&squareScene())return squareScene()
 const stage=d.q,raw=latestPoll||squareData?.poll
 const poll=stage&&raw?.n?{n:raw.n,seed:raw.seed,totals:raw.totals.map((v,i)=>stage>=[1,2,2,3][i]?v:v.map(()=>0))}:null
 const build=d.phase===5&&stage===4?null:{q:stage,part:Math.max(0,Math.min(6,Math.ceil(6*d.submitted/Math.max(1,town.cap))))}
 if(build&&stage===1&&!poll)build.part=0
 return {level:build?0:1,poll,items:[],stars:0,build,seedling:!build&&!poll}
}
function showReel(el,d){
 let first=!$('#reel')
 if(first){
 delete el.dataset.view
 el.innerHTML='<div class="classAtlas" id="reel"><div id="filmBar"></div><div id="movieWorld"></div><div class="flightSky"></div><div id="filmFoot"></div></div>'
 const sky=$('.flightSky')
 sky.innerHTML=Array.from({length:22},(_,i)=>'<b style="left:'+(16+i*31%68)+'%;top:'+(16+i*17%63)+'%;animation-delay:-'+i*.47+'s">✦</b>').join('')
 cancelAnimationFrame(rafFilm);rafFilm=requestAnimationFrame(animateFilm)
 if(d.phase<5)playFilm('close')
 else if(filmMode==='movie')playFilm('movie')
 }
 $('#reel').classList.toggle('complete',d.phase===5)
 updateFilmBar()
 if(d.phase===5){paintFilm();return}
 paintFilm()
}
function paintFilm(){
 const el=$('#movieWorld'),d=deskData,s=screenState
 if(!el||!d)return
 const end=d.phase===5,plaza=lessonPlaza(d),p=plaza.poll
 const plan=squareVote.plan(p),plots=villagePlots()
 if(end)for(const [seat,[arr,grass,floor,design]] of s.drafts||[]){
 if(!plots[seat])plots[seat]={id:'plot'+seat,a:['','','','','',arr,grass,-1,floor,design]}
 }
 const summary=p?.n?['풀과 나무','물길','꽃밭','대리석'][plan.main]+'　·　'+plan.mix.map((v,i)=>squareVote.sets[0][i]+' '+Math.round(v*100)+'%').join('　')+[1,2,3].map(i=>p.totals[i].some(Boolean)?'　·　'+squareVote.sets[i][plan.wins[i]]:'').join(''):'첫 소재 투표를 기다리고 있어요'
 const full=s.n&&s.done===s.n
 if(full&&!el.dataset.celebrated){burst($('#reel'));el.dataset.celebrated=1}
 $('#filmFoot').textContent=end?(full?'✦ 모두의 별이 모였어요!　':filmMode==='movie'?'우리 반 광장이 피어나고 있어요　': '광장 확인 '+(s.ok||0)+'명　')+(s.start?'':s.invited?'게임 준비 '+s.ready+' / '+s.n:'정원 절반 이상 '+(s.half||0)+'명　·　'+gameTitles[s.kind||0]+' 예약'):(['① 나무 아래 돌을 깔아요','② 풀과 화단이 자라요','③ 꽃이 물들어요','④ 광장의 선을 그려요','⑤ 벤치와 가로등을 세워요'][d.q]+(d.q?'　·　'+summary:''))
 const signature=JSON.stringify([end,plaza,plots.map(g=>g?.a.slice(5,10))])
 if(el._signature===signature)return
 el._signature=signature
 World.setup(el,'town',plots,{film:true,birds:end,plaza});el.dataset.still=''
 World.film(cameraPath(Math.max(0,(performance.now()-filmTime)/1000)))
}
let gardenWait=false,showAck=false,seenGarden=false,catchCount=0,catchTimer,roundOrigin=0
function welcomeGarden(){
 if(screenState.legacy||seenGarden||screenState.seen){studio();return}
 gardenWait=true;mode='waitingFilm'
 root.innerHTML='<div class="welcomeSky"><div class="space" id="welcomeWorld"></div><div id="welcomeText">교실 화면을 봐 줘. 우리 반 광장이 열리고 있어! ✨</div></div>'
 syncShow()
}
function enterGarden(){
 if(!gardenWait)return
 gardenWait=false;seenGarden=true;save();studio();syncShow()
}
function previewModel(){
 if(mode!=='studio'||!houseRow()||drawing)return null
 const d=a[9],arr=[houseRow(),...pieces.filter(x=>!World.isHome(x[0])).slice(0,31)]
 return [arr,a[6],a[8],{flower:d.flower,road:d.road,badge:'',paths:d.paths.slice(0,8)}]
}
async function syncShow(){
 clearTimeout(showTimer)
 const id=++showSeq
 try{
 if(town.phase!==5||document.hidden)return
 const model=previewModel(),str=JSON.stringify(model),now=Date.now()
 const payload={model:model&&str!==previewSent?model:null,ready:showAck&&!screenState.acked,seen:seenGarden&&!screenState.seen,caught:catchCount>0&&catchCount!==screenState.score?catchCount:0}
 let pushed=true
 const s=await api('scene',payload).catch(err=>{
 if(!payload.model)throw err
 pushed=false;return api('scene',{...payload,model:null})
 })
 if(id!==showSeq)return
 if(s.legacy){screenState=s;if(gardenWait)enterGarden();return}
 if(model&&pushed)previewSent=str
 showOffset=s.now-(now+Date.now())/2
 const prev=screenState;screenState=s
 if(gardenWait){
 const e=$('#welcomeWorld')
 if(e&&!e.dataset.loaded){
 const poll=await api('plazaPoll');e.dataset.loaded=1
 if(e.isConnected)World.setup(e,'plaza',[],{plaza:{level:1,stars:0,items:[],poll}})
 }
 if(s.seen)enterGarden()
 else if(showNow()-s.epoch>=24000&&!$('#welcomeText button')&&$('#welcomeText'))$('#welcomeText').innerHTML='<h2>우리 반 광장이 완성되었습니다!</h2>이제 나만의 정원과 집을 꾸며 주세요 ✨<br>'+btn('확인','enterGarden()','green')
 }
 if(lead()){
 updateFilmBar();paintFilm()
 if(s.start&&!prev.start&&festMenu)leaveFest()
 }
 if(s.invited)starNotice(s)
 if(s.start&&!roundOrigin&&showNow()<s.start+25000){
 roundOrigin=s.start;catchCount=Math.max(catchCount,s.score||0)
 clearInterval(catchTimer);catchTimer=setInterval(starTick,60);starTick()
 }
 }catch(err){if(gardenWait&&$('#welcomeText')&&!$('#welcomeText button'))$('#welcomeText').textContent='광장에 다시 연결하고 있어요…'}
 finally{if(id===showSeq&&!screenState.legacy){
 const time=showNow()-screenState.start
 showTimer=setTimeout(syncShow,screenState.start&&time>=0&&time<25000?1100:screenState.invited&&!screenState.start||gardenWait?1400:3500)
 }}
}
function starNotice(s){
 let bar=$('#planeNote')
 if(s.start){bar?.remove();if(showNow()>=s.start+25000)root.inert=false;return}
 if(!bar){
 bar=document.createElement('aside');bar.id='planeNote';bar.setAttribute('role','status')
 bar.innerHTML='<div class="airMail">'+paperFlight+'<div class="letterBody"></div></div>'
 document.body.append(bar)
 }
 const letter=(title,body,action='')=>'<div><strong>'+title+'</strong><small>'+body+'</small></div>'+action
 const count=s.ready+' / '+s.n+'명 준비 완료'
 const contents=lead()?letter('히든 게임 준비 중',count)
 :s.acked?letter('정원을 잠시 멈췄어',count)
 :showAck?letter('히든 게임','준비 신호를 보내고 있어…')
 :localStorage[saveKey+'-plane']?letter('히든 게임','준비되면 정원을 잠시 멈춰 줘.',btn('Ⅱ 일시정지','pauseGarden()','green'))
 :letter('히든 게임 초대장','다 같이 20초 동안 별을 잡아 보자!',btn('확인','readPlane()','green'))
 if(bar.dataset.label!==contents){bar.dataset.label=contents;bar.querySelector('.letterBody').innerHTML=contents}
 if(s.acked&&!lead())root.inert=true
}
function readPlane(){localStorage[saveKey+'-plane']=1;starNotice(screenState)}
function pauseGarden(){
 if(rehearsing()){finishStars();roundOrigin=showNow()+3000;catchCount=0;catchTimer=setInterval(starTick,60);starTick();return}
 if(drawing)return note('그리기를 마치고 눌러 줘.')
 if(mode==='studio')save()
 showAck=true;starNotice(screenState);syncShow()
}
function finishStars(){
 clearInterval(catchTimer);$('#rain')?.remove();$('#planeNote')?.remove();root.inert=false
}
// Keep the same scattered burst on every student's screen.
function starBurst(wave){
 const n=7+Math.floor(wave/3)*2,gap=86/(n-1)
 let seed=0x713b2f ^ Math.imul(wave+1,0x9e3779b1)
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const first=Math.floor(rand()*n)
 return Array.from({length:n},(_,lane)=>{
 const mid=7+lane*gap
 const clamp=x=>Math.max(6.5,Math.min(93.5,x))
 const left=clamp(mid+(rand()-.5)*gap*.49)
 const end=clamp(mid+(rand()-.5)*gap*.82)
 const delay=lane===first?0:Math.round(40+rand()*540)
 const life=Math.round(1760-46*wave+rand()*645)
 return {left,lean:end-left,delay,life,turn:Math.round((rand()-.5)*225)}
 })
}
function starTick(){
 const elapsed=showNow()-roundOrigin
 if(elapsed>=25000){finishStars();if(rehearsing()){teacher=true;roundOrigin=0;playFilm('close')}else pollGame();return}
 let e=$('#rain')
 if(!e){
 $('#ballot')?.close();e=document.createElement('div');e.id='rain';document.body.append(e)
 e.innerHTML=storySky()+'<div class="catchTitle"><b>쏟아지는 별을 잡아 줘!</b><strong></strong><small></small></div><div id="skyCatch"></div>'
 }
 const stage=$('#skyCatch')
 if(elapsed>=20000){
 const rank=rehearsing()?[{name:'나',count:catchCount,me:true},...['초코','보리','달콩','새싹'].map((name,i)=>({name,count:14+i*9}))].sort((a,b)=>b.count-a.count):screenState.rank||[]
 if(!rank.length){stage.innerHTML='';e.querySelector('b').textContent='별을 세고 있어요…';return}
 const sig=JSON.stringify(rank)
 if(stage.dataset.rank!==sig){
 e.classList.add('scored');stage.dataset.rank=sig;e.querySelector('b').textContent='우리 반 별 잡기 순위'
 stage.innerHTML='<div class="rankList">'+rank.map((r,i)=>'<div class="'+(r.me?'myRank':'')+'" style="animation-delay:'+i*.044+'s">'+(rank.findIndex(x=>x.count===r.count)+1)+'위　'+esc(r.name)+' <b>★ '+r.count+'</b></div>').join('')+'</div>'
 e.querySelector('small').textContent=rehearsing()?'연습용 순위 · 곧 광장으로 돌아가요':'곧 진로 퀴즈가 시작돼요'
 e.querySelector('strong').textContent=lead()?'총 '+rank.reduce((n,r)=>n+r.count,0)+'개':(rank.findIndex(x=>x.count===(rank.find(r=>r.me)?.count||0))+1)+'위 · '+catchCount+'개'
 }
 return
 }
 e.querySelector('strong').textContent=elapsed<0?Math.ceil(-elapsed/1000)+'초 후 시작':Math.ceil((20000-elapsed)/1000)+'초'
 e.querySelector('small').textContent=lead()?'각자 화면에서 떨어지는 별을 톡톡 눌러요!':'모은 별　★ '+catchCount
 if(elapsed<0)return

 const wave=Math.min(10,Math.floor(elapsed/1800))
 if(+stage.dataset.wave===wave)return
 stage.dataset.wave=wave
 for(const {left,lean,delay,life,turn} of starBurst(wave)){
 const age=elapsed-wave*1800-delay
 if(age>=life)continue
 const b=document.createElement('button')
 b.className='catchStar';b.setAttribute('aria-label','별 잡기')
 b.innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true"><use href="#inkStar"/></svg>'
 b.style.cssText='left:'+left+'%;--lean:'+lean+'vw;--turn:'+turn+'deg;animation-duration:'+life+'ms;animation-delay:'+(-age)+'ms'
 b.onpointerdown=ev=>{
 if(lead()||b.disabled||showNow()-roundOrigin>=20000)return
 ev.preventDefault();b.disabled=true;catchCount++;e.querySelector('small').textContent='모은 별　★ '+catchCount
 b.classList.add('caught');b.innerHTML='<span>✦ +1</span>'
 setTimeout(()=>b.remove(),350)
 if(!rehearsing()&&showNow()-roundOrigin>19300)syncShow()
 }
 b.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' ')b.onpointerdown(ev)}
 b.onanimationend=ev=>{if(ev.target===b)b.remove()};stage.append(b)
 }
}
function practiceShow(){
 examples();town.list=town.list.filter(g=>!g.mine)
 town.name='연습 마을';town.cap=25;town.canReview=true;town.phase=5;town.waiting=0
 teacher=true;mode='town';root.innerHTML=''
 box('<div id="desk"></div>');projecting=cinema=true;fest={open:true}
 squareData={level:2,places:[],stars:town.list.length,poll:{n:10,totals:[[1,6,2,1],[0,2,5,3,0],[2,8],[6,4]]}}
 screenState={n:25,done:town.list.length,half:20,ok:25}
 deskData={q:4,phase:5,rows:[],waiting:[]}
 paintDesk();if(params.has('plane'))testPlane();else playFilm('movie')
}
function testPlaza(){
 const p=squareData.poll
 p.totals[0].unshift(p.totals[0].pop());paintFilm()
}
function testPlane(){
 $('#planeNote')?.remove();teacher=false;playFilm('close');localStorage.removeItem(saveKey+'-plane')
 starNotice({ready:24,n:25})
}

;
// Movement is explicitly latched to one list entry until "이동 끝".
let moveOnly=false
function lockPiece(i){
 if(!pieces[i])return
 stopBrush();moveOnly=true;selectPiece(i)
}
function releasePiece(){
 moveOnly=false;draw()
}
function showList(){
 if($('.studio.wide'))wide($('.studio .foot button:nth-child(2)'))
 chooseCat(8)
}
function pieceTitle(i){
 const r=pieces[i]
 if(!r)return ''
 const copies=pieces.filter(q=>q[0]===r[0])
 return labels[r[0]]+(copies.length>1?' '+(copies.indexOf(r)+1):'')
}
const toolPaths={
 move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
 done:'M4 12l5 5L20 6',
 turn:'M20 4v6h-6M20 10a8.5 8.5 0 1 0 0 6',
 paint:'M20 14c4-10-10-16-16-7-5 8 2 15 8 14 4-1-4-7 4-7h4M7 11h.8M10 7h.8M15 7h.8M17 10h.8',
 bin:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 undo:'M10 5l-7 6 7 6M4 11h10q7 0 7 8',
 big:'M4 12h16M12 4v16',small:'M4 12h16',
 list:'M4 5h1M4 12h1M4 19h1M9 5h11M9 12h11M9 19h11',
 join:'M10 7V5h10v10h-2M4 9h10v10H4zM6 14h6M9 11v6',
 floor:'M3 19h6v-5h6V9h6M3 10l7-7M4 3h6v6',
 detail:'M12 2l2.7 7 7.3.4-5.6 4.8 2.1 7.2-6.5-4-6.5 4 2.1-7.2L2 9.4 9.3 9z',
 badge:'M4 7h16v13H4zM9 7V4h6v3M4 12h16M11 11v3h2v-3'
}
function railTool(icon,name,action,disabled=false){
 const art='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+toolPaths[icon]+'"/></svg>'
 return btn(art+'<span>'+name+'</span>',action,'editTool '+icon,disabled?'disabled':'')
}
function editRail(r){
 const action=$('#actions'),hint=$('#gestureHint')
 if(!r||brush>=0)moveOnly=false
 const home=r&&World.isHome(r[0]),t=railTool
 const common=t('undo','실행 취소','undo()',!undoStack.length)
 const key=brush>=0?"brush":moveOnly?"move"+focusIdx:focusIdx
 const scroll=action.dataset.key===String(key)?action.scrollTop:0
 action.dataset.key=key
 action.classList.toggle('painting',brush>=0)
 hint.textContent=brush>=0?'한 손가락으로 그리기 · 두 손가락으로 화면 이동':moveOnly?pieceTitle(focusIdx)+'만 이동 중 · 끝나면 왼쪽 ✓':cat===8&&focusIdx<0?pieces.length?'옮길 물건을 아래 목록에서 골라 봐.':'먼저 집이나 소품을 놓아 봐.':'한 손가락으로 회전 · 두 손가락으로 화면 이동'
 $('.field').classList.toggle('movingPiece',moveOnly)
 if(brush>=0)action.innerHTML=brushBar()
 else if(!r)action.innerHTML=t('list','내 목록','showList()')+common
 else action.innerHTML=(moveOnly?t('done','이동 끝','releasePiece()'):t('move','이동','lockPiece(focusIdx)'))+
 t('turn','회전',"change('rotate')")+t('paint',home?'집 색상':'색상',home?'paintBox()':"change('color')")+
 t('bin','삭제',"change('remove')")+common+t('big','크게','change(2)')+t('small','작게','change(-2)')+
 (a[8]?t('floor',upper?'1층으로':'2층으로','transfer()'):'')+
 (World.isPlant(r[0])?t('join','옆에 잇기','extendPlant()'):'')+
 (home?t('detail','맞춤 장식','ideas()')+t('badge','직업 장식','signBox()'):'')
 action.scrollTop=scroll
}

;
// The empty erasure list marks a still-untouched entrance. An edit detaches it.
function entrance(r){
 const theta=(r[5]||0)*Math.PI/4,dx=Math.sin(theta)/.0944,dz=Math.cos(theta)/.0646
 const top=r[2]<0
 let reach=Infinity
 for(const [v,d,min,max] of [[r[1],dx,top?5:0,top?76:100],[r[2],dz,top?-51:0,top?-1:100]]){
 if(Math.abs(d)>.00001)reach=Math.min(reach,((d>0?max:min)-v)/d)
 }
 const pt=t=>[Math.round(r[1]+dx*t),Math.round(r[2]+dz*t)]
 return [0,0,[pt(Math.max(0,Math.min(reach-.52,1.42*r[3]/66))),pt(reach)],[]]
}
function syncEntry(){
 const roads=a[9].paths,r=houseRow()
 const i=roads.findIndex(p=>p[0]===0&&!p[1]&&p[2].length===2&&p[3]?.length===0)
 if(i<0)return
 if(!r)roads.splice(i,1)
 else roads[i]=entrance(r)
}
function touchRoad(x,z){
 for(const p of a[9].paths){
 if(p[0]>1||(p[2][0][1]<0)!==upper)continue
 const c=World.pathCurve(p);if(!c)continue
 const n=Math.min(500,Math.ceil(c.getLength()/.12))
 for(let j=0;j<=n;j++){
 if(inGap(p[3]||[],j/n))continue
 const v=c.getPointAt(j/n)
 if(Math.hypot((x-50)*.0944-v.x,(z-50)*.0646-v.z)>.49)continue
 chooseCat(14);startBrush(p[0]);return true
 }
 }
 return false
}
function routeCard(i){
 const symbol=['🏡','🎨']
 const image=i<11?World.sampleThumb(i):'<span class="toolArt">'+symbol[i-11]+'</span>'
 return btn(image+'<span>'+[...routeNames,'정원 예시','정원 색'][i]+'</span>',i===11?'templateBox()':i===12?'gardenPaint()':'startBrush('+i+')','pick '+(brush===i?'picked green':''))
}

const walkSteps=[
 ['돌길','집 앞에 길이 있어. 돌길을 누르고 쭉 그어 봐.'],
 ['부분 지우개','바꾸고 싶은 곳만 문질러 지워. 다시 돌길로 이을 수 있어.'],
 ['한 손가락','정원을 한 손가락으로 쓸면 보는 방향이 돌아가.'],
 ['두 손가락','두 손가락을 나란히 밀면 화면이 움직여. 벌리면 확대돼.'],
 ['내 목록','아래 ‘내 목록’을 열고 옮길 물건을 골라 봐. 지금은 벤치 1을 고를게.'],
 ['하나만 옮기기','어디서든 한 손가락으로 끌어 봐. 벤치 1만 움직여. 다 옮기면 왼쪽 ‘이동 끝’!'],
 ['회전','벤치를 톡 누르고 왼쪽 ‘회전’을 누르면 벤치만 돌아가.'],
 ['색상','왼쪽 ‘색상’을 눌러 색을 바꿔 봐. 집은 ‘집 색상’에서 골라.'],
 ['꾹 누르기','전에 놓은 물건도 꾹 누르면 바로 옮길 수 있어. 옮긴 뒤엔 ‘이동 끝’을 눌러 줘.'],
 ['삭제','고른 물건만 ‘삭제’로 지울 수 있어. 실수했다면 ‘실행 취소’를 눌러 봐.']
]
let lessonWalk=null
function startWalk(){
 if(lessonWalk||mode!=='studio'||drawing)return
 localStorage.setItem(saveKey+'-walk2','1')
 $('.toast')?.remove()
 const studio=$('.studio'),field=$('.field')
 if(brush>=0){stopBrush();draw()}
 const panel=document.createElement('section')
 panel.className='walkPanel'
 panel.innerHTML='<div class="walkTop"><b></b>'+btn('건너뛰기','endWalk()')+'</div><strong aria-live="polite"></strong><div class="walkTools"></div><div class="walkNav">'+btn('‹ 이전','walkPage(-1)')+btn('한 번 더','walkPage(0)')+btn('다음 ›','walkPage(1)','green')+'</div>'
 const pointer=document.createElement('div')
 pointer.className='walkHand';pointer.innerHTML='<i></i><svg viewBox="0 0 54 60"><path fill="#fff9e8" stroke="#315543" stroke-width="2.4" d="M14 32V7a5 5 0 0 1 10 0v13q6-4 10 2 7-2 9 4 8-1 8 8l-3 17-5 6H20L3 36q-4-9 4-9Z"/></svg>'
 const second=pointer.cloneNode(true),rail=document.createElement('div')
 second.classList.add('secondFinger');rail.className='walkRail';rail.inert=true
 studio.append(panel,pointer,second,rail);studio.classList.add('teaching')
 $('.studio .paper').inert=true;field.inert=true
 lessonWalk={index:0,second,rail,studio,field,panel,pointer,restore:World.teachView(),house:[houseRow()?.[0]??0,50,34,28,0]}
 walkPage(0)
}
function endWalk(){
 const w=lessonWalk;if(!w)return
 lessonWalk=null;cancelAnimationFrame(w.frame)
 w.second.remove();w.rail.remove();w.panel.remove();w.pointer.remove();w.studio.classList.remove('teaching')
 if(!w.studio.isConnected||mode!=='studio')return
 w.field.inert=false;$('.studio .paper').inert=false
 draw();w.restore()
}
function walkPage(delta){
 const w=lessonWalk;if(!w)return
 cancelAnimationFrame(w.frame)
 const j=w.index=Math.max(0,w.index+delta)
 if(j>=walkSteps.length)return endWalk()
 const [title,text]=walkSteps[j],{panel,pointer,field,house}=w
 panel.querySelector('b').textContent='따라 보기  '+(j+1)+' / '+walkSteps.length+'  ·  '+title
 panel.querySelector('strong').textContent=text
 panel.querySelector('.walkNav button').disabled=!j
 panel.querySelector('.green').textContent=j===walkSteps.length-1?'직접 해 볼래!':'다음 ›'
 const tray=panel.querySelector('.walkTools')
 const {rail,second}=w
 World.teachGesture(0,0)
 second.style.display=j===3?'block':'none'
 const options=j<2?[World.sampleThumb(0)+'돌길',World.sampleThumb(10)+'부분 지우개']:j<4?['한 손가락 · 회전','두 손가락 · 이동']:['내 목록',World.thumb(11)+'벤치 1',World.thumb(11)+'벤치 2']
 tray.innerHTML=options.map((v,i)=>'<span class="'+(j>=4&&i?'miniPick':'')+'">'+v+'</span>').join('')
 rail.innerHTML=j>=4?(j===5||j===8?railTool('done','이동 끝',''):railTool('move','이동',''))+railTool('turn','회전','')+railTool('paint','색상','')+railTool('bin','삭제','')+railTool('undo','실행 취소',''):''
 if(j===9)rail.scrollTop=rail.scrollHeight
 let start,last=''
 const len=[4300,4200,3400,3400,4100,5800,3500,3500,4600,3600][j]
 function tick(now){
 if(lessonWalk!==w||!w.studio.isConnected||mode!=='studio'||$('#rain'))return endWalk()
 start??=now
 let t=(now-start)/len
 if(t>=1)return walkPage(1)
 const p=Math.min(1,Math.max(0,(t-.36)/.46)),u=p*p*(3-2*p)
 const line=entrance(house),bench=[11,65,61,14,0]
 let tool=tray.children[j%2]
 let goal=[65,61],touch=false,pointTool=false,selected=false
 const roads=[line],items=[house,bench]
 if(j<2){
 pointTool=t<.25;touch=t>.1&&t<.25||t>.36&&t<.83
 if(!j){
 goal=[Math.round(50-25*u),Math.round(70-13*u*u)]
 if(u>.08)roads.push([0,0,[[50,70],goal]])
 }else{
 goal=[50,Math.round(69+13*u)]
 if(t>.36)line[3]=[3600,Math.round(4700+u*2400)]
 }
 }else if(j<4){
 World.teachGesture(j===2?-.85*u:-.85,j===3?1.5*u:0)
 touch=t>.2&&t<.85
 }else{
 items.push([11,82,61,14,0])
 selected=j!==4||t>.55
 if(j===4){
 pointTool=true;tool=tray.children[t<.4?0:1]
 touch=t>.14&&t<.3||t>.54&&t<.74
 }else if(j===5){
 bench[1]-=Math.round(6*u);bench[2]+=Math.round(17*u)
 goal=[82-6*u,61+17*u];touch=t>.23&&t<.82||t>.88&&t<.98
 pointTool=t>.84;tool=rail.children[0]
 }else{
 bench[1]=59;bench[2]=78
 if(j>=7||t>.57)bench[5]=1
 if(j>=8||j===7&&t>.57)bench[4]=155
 if(j===8||j===9){const v=j===9?1:u;bench[1]+=Math.round(15*v);bench[2]+=Math.round(4*v)}
 goal=bench.slice(1,3)
 selected=t>.15
 pointTool=t>.39;touch=t>.14&&t<.29||t>.55&&t<.71
 if(j===8){selected=t>.31;pointTool=t>.83;touch=t>.09&&t<.82||t>.89}
 tool=rail.children[[1,2,0,3][j-6]]
 if(j===9&&t>.57){items.splice(1,1);selected=false}
 }
 }
 const sig=JSON.stringify([items,roads,selected])
 if(sig!==last){
 last=sig
 World.update(items,selected?1:-1,a[6],{...profession(a),design:{...newDesign(),paths:roads}},0,false)
 }
 const tr=tool.getBoundingClientRect(),fr=field.getBoundingClientRect(),pt=World.gardenPoint(...goal,j<2?.09:.28)
 const gesture=j===2||j===3
 for(const hand of [pointer,second]){
 hand.style.left=(gesture?fr.left+fr.width*(.34+.26*u):pointTool?tr.left+tr.width*.5:fr.left+pt[0])+'px'
 hand.style.top=(gesture?fr.top+fr.height*.58:pointTool?tr.top+tr.height*.5:fr.top+pt[1])+'px'
 hand.classList.toggle('press',touch)
 }
 if(j<4)tool.classList.toggle('active',t>.1)
 else{
 tray.children[0].classList.toggle('active',j>4||t>.14)
 tray.children[1].classList.toggle('active',selected)
 if(pointTool&&tool.parentNode===rail)tool.classList.toggle('active',touch||t>.65)
 }
 w.frame=requestAnimationFrame(tick)
 }
 w.frame=requestAnimationFrame(tick)
}

;
function readGardenData(k,init){
 try{
 const value=JSON.parse(localStorage.getItem(k)||'null')
 if(Array.isArray(init))return Array.isArray(value)?value:init
 if(value&&typeof value==='object'&&Array.isArray(value.a)&&Number.isInteger(value.step)&&value.step>=0&&value.step<5)return value
 }catch{}
 return init
}
const $=s=>document.querySelector(s),root=$('#root'),params=new URLSearchParams(location.search),room=params.get('r'),requestedTeacher=params.has('show'),demo=!room,gardenTrial=demo&&params.has('garden'),saveKey='garden-'+(room||(gardenTrial?'practice-garden':'demo')),key=localStorage.gardenID||=crypto.randomUUID()
let teacher=requestedTeacher
let state=readGardenData(saveKey,{}),a=state.a||[],step=state.step||0,nick=state.nick||'',mode='edit',town={name:'체험 마을',cap:40,list:[]},busy=false,vis,scale=1,timer,req=0
const qr=document.createElement('script');qr.src='/qr.js';document.head.append(qr)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const Q=[
['흥미와 강점','무엇을 좋아하거나 잘하나요?','시간 가는 줄 모르고 하거나, 친구들이 잘한다고 말해 주는 걸 적어 봐요.','그림 그리기|운동하기|음악|책 읽기|게임|요리하기|동물 돌보기|실험하기',[16,17,18,19,20,21,23,29]],
['가치관','나에게 가장 소중한 건 뭘까요?','두 가지 중 하나를 골라야 할 때, 내 선택의 기준이 되는 게 가치관이에요.','우정|자유|성장|행복|도전|배려|안정|창의성',[13,26,4,10,31,12,0,16]],
['나의 상징','나를 닮은 장소나 물건은 무엇인가요?','자주 가는 장소나 갖고 싶은 물건 중 나를 떠올리게 하는 걸 적어 봐요.','우리 집|도서관|숲속|물가|운동장|카메라|망원경|컴퓨터',[0,19,6,9,17,25,24,20]],
['성격','평소 나는 어떤 사람인가요?','친구들과 어울릴 때나 혼자 시간을 보낼 때 자주 보이는 모습을 떠올려 봐요.','차분해요|활발해요|다정해요|꼼꼼해요|호기심 가득|긍정적|용감해요|상상력 가득',[6,7,5,4,13,14,31,1]],
['직업과 꿈','어떤 일을 해 보고 싶나요?','꿈이나 해 보고 싶은 일을 네 말로 적어 봐. 아직 모르겠다면 궁금한 일부터 써도 좋아.']]
const items='이젤|축구 골대|기타|책과 펜|컴퓨터|요리 냄비|구급 가방|강아지|망원경|영화 카메라|비행기|소방차|꽃병|현미경|로봇|트로피'.split('|')
const icon=(n,w='40px',x,y,h=0,c='')=>'<i aria-hidden="true" class="sprite '+(n>=32?'more ':n>=16?'item ':'')+c+'" style="--pos:'+(n%4*100/3)+'% '+(Math.floor(n%16/4)*100/3)+'%;--w:'+w+';--x:'+x+'%;--y:'+y+'%;--h:'+h+'deg"></i>'
const btn=(label,act,cls='',extra='')=>'<button class="'+cls+'" onclick="'+act+'" '+extra+'>'+label+'</button>'
const opt=(i,label,sel)=>'<option value="'+i+'" '+(sel===i?'selected':'')+'>'+esc(label)+'</option>'
const filter='<svg style="position:absolute;width:0;height:0"><filter id="cut" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="1.32" intercept="-.29"/></feComponentTransfer></filter></svg>'
const qrIcon='<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M2 2h5v5H2zM13 2h5v5h-5zM2 13h5v5H2zM12 11v4h3v3m3-7v3m-7 3v2m6-1h2"/></svg>'
function head(){
return filter+'<header><div class="brand">'+icon(13,'47px')+'꿈뜰<small>'+esc(demo?'나의 꿈 정원':town.name)+'</small></div><div class="tools">'+(!demo&&(mode==='studio'||mode==='town'&&(mine()||teacher))?btn(teacher||together()?'투표 결과':'광장 투표','openBallot()'):'')+(inClass()&&town.phase<5?'<strong class="jointTag">함께 쓰는 중</strong>':mode==='town'?btn('정원 '+town.list.length+' / '+town.cap,'findFriend()'):btn(icon(0,'28px')+(demo?'체험 마을':'우리 반 마을'),'village()'))+(teacher&&town.canReview?btn('수업 진행','lessonDesk()','green')+btn('현황판','board()','green')+btn('그림 '+town.waiting,'reviews()','green','id="reviewCount"'):'')+(demo||teacher?btn(qrIcon+(teacher?' 입장 QR':' 수업용 QR'),teacher?'invite()':'createBox()'):'')+'</div></header>'}
function note(msg){$('.toast')?.remove();let el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),3500)}
function closeBox(){const restore=!!($('#mapScene')||$('#reel'));$('.modal')?.remove();if(restore){projecting=false;village()}}
function box(html){closeBox();document.body.insertAdjacentHTML('beforeend','<div class="modal"><section role="dialog" aria-modal="true" class="paper">'+html+'</section></div>')}
function save(){localStorage.setItem(saveKey,JSON.stringify({a,step,nick,studio:mode==='studio'}))}
function theme(b){const [l,v,p,t,d,j]=b;return {home:j==null?0:[0,0,1,1,1,2,3,0,1,0,1,0,3,3,1,2][j],tree:[6,7,5,4,6,5,7,4][t]??5,hue:[10,0,-6,0,42,45,-23,145][t]||0,extra:[11,15,4,10,8,12,9,13][v]??14,place:[10,19,6,9,17,25,24,20][p]??9,like:Q[0][4][l]??13}}
const labels=['꽃집 오두막','별빛 천문대','빵집','유리 온실','느티나무','벚나무','전나무','단풍나무','분수','연못','꽃밭','벤치','목도리 토끼','버섯 친구','들꽃','나무다리',...items,'삼색 고양이','반려 간식','사료 그릇','강아지 집','청진기','낮잠 고양이','당근 토끼','이동장','팔레트','스케치북','헤드폰','드럼','딸기 케이크','빵 바구니','농구 골대','노트북']
labels.push('목장 울타리','흰 울타리','생울타리','꽃 아치','그네','미끄럼틀','시소','모래 놀이터','풍차','가로등','디딤돌','텃밭','사과나무','사이프러스','해바라기','데이지','라벤더','튤립')
labels.push('숲속 성','삼각 산장','테라스 하우스','등대 집','버섯 집','한옥','풍차 집','별빛 천문대','나무 위 오두막')
labels.push('풀잎','클로버 풀밭','억새풀')
labels.push('꽃바구니','반딧불 등','우체통','삼각 깃발','새집')
labels.push('정자','붓꽂이','물감 통','경찰 문장','순찰차','AI 칩','신경망','발바닥 표지','폭포','커피 잔','도자기','새싹 화분')
labels.push(...prizes);labels[1]='별빛 탑집';labels[10]='나무 화단'
labels.push('응원 튤립','행운의 클로버','반짝이는 별','새벽 나비','달빛 요람','수정 정원','햇살 하프','소원 등대')
const groups=['내 관심사','나의 답','집','나무·꽃','동물·돌봄','정원','예술·운동','일과 생활','내 목록','울타리','놀이터','잔디','꽃밭','작은 장식','길·풀·지우개','직업 소품']
let pieces=Array.isArray(a[5])?a[5]:[],focusIdx=-1,cat=0,undoStack=[],drag=null
a[5]=pieces;a[6]??=0;a[7]??=-1
function choices(){
 const m=gardenInterests(a)
 if(cat===0)return m.props
 if(cat===8)return pieces.map(r=>r[0])
 const plain={2:[0,72,3,74,73,2,66,67,68,69,70,71,1],3:[4,5,6,7,60,61,10,14,75,76,77,28],5:[83,91,8,9,10,11,13,14,15,56,57,58,59],9:[48,49,50,51],10:[52,53,54,55],12:[14,75,76,77,62,63,64,65,10,28],13:[78,79,80,81,82,94]}
 return (plain[cat]||[]).filter(m.allows)
}
let upper=false
a[8]??=0;a[9]??=newDesign();a[10]??=Array(5).fill('')
function floorPanel(){
 const busyTop=(pieces.some(r=>r[2]<0)||a[9].paths.some(q=>q[2][0][1]<0))
 box('<h2>계단 정원</h2><p>1층 뒤에 15 × 7칸의 작은 정원을 더해요.<br>높이를 바꿔도 위층에 둔 물건은 그대로예요.</p><div class="deckChoices">'+[0,1,2].map((k)=>btn('<svg viewBox="0 0 110 78" width="94" aria-hidden="true"><path fill="#acbd80" d="M3 51l56-20 48 17-55 24z"/><g transform="translate(0 '+(-k*12)+')"><path fill="#bc8963" d="M14 46l42 14 33-13v'+k*12+'l-33 13-42-14z"/><path fill="#689669" d="M14 46l35-13 40 14-33 13z"/><circle cx="40" cy="41" r="8" fill="#44846b"/><circle cx="53" cy="46" r="6" fill="#edada1"/>'+Array.from({length:k*3},(_,i)=>'<path transform="translate('+(-i*2)+' '+i*5+')" fill="#f5d79b" stroke="#ad7855" d="M76 53l13-5 8 3-14 5z"/>').join('')+'</g></svg>'+['평지','낮은 단','높은 복층'][k],'setLevel('+k+')',k===a[8]?'green':'',!k&&busyTop?'disabled':'')).join('')+'</div>'+(busyTop?'<p>평지로 바꾸려면 2층의 물건을 먼저 옮기고 2층의 선도 지워 줘.</p>':'')+'<div class="row">'+btn('소품 한 번에 줄이기','compactGarden()')+btn('닫기','closeBox()')+'</div>')
}
function compactGarden(){
 stash()
 for(let r of pieces)if(!World.isHome(r[0])&&!World.isPlant(r[0]))r[3]=Math.max(5,Math.round(r[3]*.8))
 closeBox();draw();note('집과 식물은 그대로 두고 소품 크기를 줄였어. 실행 취소로 되돌릴 수 있어.')
}
function setLevel(k){stopBrush();
 if(!k&&(pieces.some(r=>r[2]<0)||a[9].paths.some(q=>q[2][0][1]<0)))return
 if(a[8]!==k)stash()
 a[8]=k;closeBox();switchFloor(!!k)
}
function switchFloor(top){stopBrush();
 upper=!!(top&&a[8]);focusIdx=-1;draw()
}
function transfer(){
 let r=pieces[focusIdx].slice(),top=r[2]>=0
 r[2]=top?-27:50
 let xy=World.findSpace(pieces,r,focusIdx,top?40:50,r[2])
 if(!xy)return note('옮길 자리가 부족해. 먼저 크기를 줄여 줘.')
 stash();r[1]=xy[0];r[2]=xy[1];pieces[focusIdx]=r;upper=top;draw()
}
const schemes=[['살구빛','#fff1da','#de835a','#769876'],['숲속','#e5dbb9','#40765f','#ab7044'],['노을','#fee1bc','#bd6365','#704d54'],['별밤','#d2dce5','#485a87','#cf9759'],['라일락','#f6e3e4','#9079b0','#708e95']]
function applyScheme(i){dye.splice(0,3,...schemes[i].slice(1));selectPart(1)}

function stash(){undoStack.push(JSON.stringify([pieces,a[6],a[7],a[8],upper,a[9]]));if(undoStack.length>45)undoStack.shift()}
function undo(){const keepFx=purse();stopBrush();if(!undoStack.length)return;[pieces,a[6],a[7],a[8],upper,a[9]]=JSON.parse(undoStack.pop());a[9].fx=keepFx;a[5]=pieces;focusIdx=-1;draw()}
function limitReached(n){
 let c=counts([...pieces,[n]])
 if(c.meadow>240){note('풀과 들꽃은 별도로 240개까지 놓을 수 있어. 길·풀 메뉴에서 선으로 이어 그려 봐.');return true}
 if(c.items>120){note('일반 소품 120개를 다 놓았어. 풀과 들꽃은 더 심을 수 있어.');return true}
 return false
}
function addItem(n){
 if(!gardenInterests(a).allows(n))return note('내 답변과 연결되는 소품만 놓을 수 있어.')
 const house=World.isHome(n),idx=house?pieces.findIndex(q=>World.isHome(q[0])):-1
 if(idx<0&&limitReached(n))return
 const size=n>=95?21:house?28:n<8||n===60||n===61?18:World.isPlant(n)?10:n>=48&&n<=59?13:[8,9,11,15,35].includes(n)?14:11
 let r=idx<0?[n,50,36,size,0]:pieces[idx].slice();r[0]=n
 if(idx<0||(r[2]<0)!==upper){r[1]=upper?40:50;r[2]=upper?-27:36}
 let pos=World.beside(pieces,r,focusIdx)
 if(!house&&!pos){
 const spots=upper?[[40,-27],[17,-27],[64,-27]]:[[19,34],[80,34],[34,72],[65,72],[13,73],[88,73],[50,86],[30,15],[69,15],[82,59],[18,57]]
 if(!upper&&[48,49,50,51].includes(n))spots.unshift([24,91],[77,91],[49,90])
 for(let [x,y] of spots){pos=World.findSpace(pieces,r,idx,x,y,.34);if(pos)break}
 }
 pos??=World.findSpace(pieces,r,idx)
 if(!pos)return note('빈자리가 부족해요. 칸 맞춤을 끄거나 소품을 줄여 보세요.')
 moveOnly=false;stash();r[1]=pos[0];r[2]=pos[1]
 if(idx>=0){pieces[idx]=r;focusIdx=idx}
 else if(house){pieces.unshift(r);focusIdx=0}
 else focusIdx=pieces.push(r)-1
 if(house){
 if(idx<0&&!a[9].paths.some(p=>p[0]<2)&&a[9].paths.length<64)a[9].paths.unshift(entrance(r))
 chooseCat(gardenTrial?14:0)
 }else draw()
 // 처음 놓을 때 따라 보기 10단계가 바로 시작되던 것 → 사용법 버튼만 알려 주고, 원할 때 시작
 if(!localStorage.getItem(saveKey+'-walk2')){localStorage.setItem(saveKey+'-walk2','1');note('처음이라면 아래 ▶ 사용법을 눌러 따라 해 봐!');const how=[...document.querySelectorAll('.studio .foot button')].find(b=>b.textContent.includes('사용법'));how?.classList.add('nudge');setTimeout(()=>how?.classList.remove('nudge'),6000)}
 else if(house)note('돌길도 고칠 수 있어! 길을 눌러 이어 그리거나 부분 지우개를 써 봐.')
}
function extendPlant(){
 moveOnly=false
 let r=pieces[focusIdx]?.slice()
 if(!r||!World.isPlant(r[0]))return
 if(limitReached(r[0]))return
 let p=World.beside(pieces,r,focusIdx)
 if(!p)return note('옆에 빈자리가 없어요. 다른 꽃이나 풀을 골라 주세요.')
 stash();r[1]=p[0];r[2]=p[1];focusIdx=pieces.push(r)-1;draw()
}
function change(action){
 let old=pieces[focusIdx];if(!old)return
 let r=old.slice()
 if(action==='remove'){stash();pieces.splice(focusIdx,1);focusIdx=-1;draw();return}
 if(action==='rotate')r[5]=((r[5]||0)+1)%8
 else if(action==='color')r[4]=(r[4]+30)%360
 else r[3]=Math.min(40,Math.max(5,r[3]+action))
 let pos=action==="color"?[r[1],r[2]]:World.findSpace(pieces,r,focusIdx,r[1],r[2],.86)
 if(!pos)return note('다른 소품과 겹쳐요. 여유 있는 곳으로 옮겨 주세요.')
 stash();r[1]=pos[0];r[2]=pos[1];pieces[focusIdx]=r;draw()
}
function bound(r,x,y){
 const pt=World.findSpace(pieces,r,pieces.indexOf(r),x,y,.58)
 if(pt){r[1]=pt[0];r[2]=pt[1]}
}
function profession(data){
 return {design:data[9],title:data[4]||'',kind:Number.isInteger(data[7])&&data[7]>=0?data[7]:gardenInterests([null,null,null,null,data[4]]).ids[0]??-1}
}
function signBox(){
 let selected=profession(a).kind
 box('<h2>우리 집 직업 장식</h2><p>내가 쓴 답과 이유에 연결된 상징만 고를 수 있어.</p><div class="swatches">'+gardenInterests(a).ids.map(i=>btn(World.thumb([86,88,92,93][i-16]??i+16)+['팔레트','운동공','기타','책','컴퓨터','요리사 모자','의료 십자','강아지와 고양이','망원경','카메라','비행기','소방차','꽃병','현미경','로봇','트로피','경찰 문장','AI 칩','커피 잔','도자기'][i],'setSign('+i+')','pick '+(selected===i?'picked':''))).join('')+'</div><div class="row">'+btn('기본으로','setSign(-1)')+btn('닫기','closeBox()')+'</div>')
}
function setSign(i){if(i!==-1&&!gardenInterests(a).ids.includes(i))return;stash();a[7]=i;closeBox();draw()}
function selectPiece(i){if(pieces[i])upper=pieces[i][2]<0;focusIdx=i;draw()}
function draw(){
 syncEntry()
 save()
 const tag=$('.pieceName')
 if(tag)tag.textContent=pieceTitle(focusIdx)
 let palette=$('#palette'),scroll=palette.scrollLeft,vertical=palette.scrollTop
 World.update(pieces,focusIdx,a[6],profession(a),a[8],upper)
 $('#levels').innerHTML=(a[8]?btn('1층','switchFloor(false)',upper?'':'green')+btn('2층','switchFloor(true)',upper?'green':''):'')+btn(a[8]?'높이 설정':'＋ 2층 만들기','floorPanel()')
 let r=pieces[focusIdx]
 editRail(r)
 palette.innerHTML=cat===14?paintTab():(cat===0?profile():'')+(cat===11?World.grass.map((c,i)=>btn(World.sampleThumb(i,true)+['봄 잔디','민트 잔디','황금 억새','클로버','푸른 풀숲','꽃잔디'][i],'setGrass('+i+')','pick '+(a[6]===i?'picked':''))).join(''):choices().map((n,i)=>btn(World.thumb(n)+(cat===8?pieceTitle(i)+(a[8]?(pieces[i][2]<0?' · 2층':' · 1층'):''):labels[n]),cat===8?'lockPiece('+i+')':'addItem('+n+')','pick '+(cat===8&&i===focusIdx?'picked':''))).join('')||(cat===0?'<p class="noMatch">연결되는 소품을 찾지 못했어. 답변 수정에서 좋아하는 활동을 자세히 적어 봐.</p>':'<p>아직 놓은 소품이 없어요.</p>'))
 palette.scrollLeft=scroll;palette.scrollTop=vertical
 let used=counts(pieces);$('#total').textContent='소품 '+used.items+'/120 · 풀·들꽃 '+used.meadow+'/240'
 $('#logoBtn').textContent=town.badge?.status==='approved'?'그림 간판 ✓':town.badge?.status==='pending'?'간판 확인 중':'그림 간판'
}
function setGrass(i){stash();a[6]=i;draw()}
let dye,part
function paintBox(k=7){
 let r=pieces[focusIdx]
 dye=[...World.colors(r),a[9].flower,a[9].road];part=k-6
 let names=r[0]===3?['창틀','지붕 틀','목재']:['벽','지붕','포인트']
 names.push('꽃길','길바닥')
 box('<div class="dye"><h2>'+labels[r[0]]+' 색칠하기</h2><canvas id="model" width="360" height="240"></canvas><div class="parts">'+names.map((name,i)=>btn('<i></i>'+name,'selectPart('+i+')')).join('')+'</div><div class="schemes">'+schemes.map(([name,w,c,b],i)=>btn('<i style="background:linear-gradient(115deg,'+w+' 30%,'+c+' 30% 70%,'+b+' 70%)"></i>'+name,'applyScheme('+i+')')).join('')+'</div><div id="dyeNote"></div><div class="tones">'+World.paints.concat(['#f6d6c8','#f4cf76','#719558','#465c48','#365257','#594753','#915365','#dba3ce']).map((c,i)=>btn('<i style="background:'+c+'"></i>'+swatchNames[i],"tint(this.dataset.color)",'tone','data-color="'+c+'" aria-label="'+['살구','벽돌','별빛','비취','라일락','꿀빛','크림','밤색','장미','하늘','연두','모래','복숭아','레몬','쑥','솔잎','청록','자두','산딸기','라벤더'][i]+'"')).join('')+'</div><div class="mix"><label><input id="customDye" type="color" oninput="tint(this.value)"> 직접 선택</label>'+btn('기본색','resetDye()')+'</div><div class="apply">'+btn('취소','closeBox()')+btn('색 적용','applyDye()','green')+'</div></div>')
 selectPart(part)
}
function selectPart(i){
 part=i
 document.querySelectorAll('.parts button').forEach((el,j)=>{el.classList.toggle('green',i===j);el.firstChild.style.background=dye[j]})
 document.querySelectorAll('.tone').forEach(el=>el.classList.toggle('chosen',el.dataset.color===dye[i]))
 $('#dyeNote').textContent=['집의 벽 또는 창틀','지붕과 지붕 틀','문·난간·나무 장식','직접 그린 꽃길과 화단','직접 그린 돌길과 꽃길 바닥'][i]+' · '+dye[i].toUpperCase()
 $('#customDye').value=dye[i]
 World.preview($('#model'),pieces[focusIdx][0],...dye)
}
function tint(color){dye[part]=color;selectPart(part)}
function resetDye(){dye=[...World.colors([pieces[focusIdx][0]]),'#f48e9b','#efdcb7'];selectPart(part)}
function applyDye(){stash();let r=pieces[focusIdx];r[5]??=0;r.splice(6,3,...dye.slice(0,3));a[9].flower=dye[3];a[9].road=dye[4];draw();closeBox()}
function chooseCat(i){if(i===8)focusIdx=-1;moveOnly=false;stopBrush();cat=i;document.querySelectorAll('#cats [data-cat]').forEach(e=>e.classList.toggle('green',i===+e.dataset.cat));$('#palette').scrollLeft=0;draw()
 if(i===14)note('처음 깔린 돌길도 바꿀 수 있어. 길을 누르거나 부분 지우개로 지워 봐.')}
function wide(button){
 let large=$('.studio').classList.toggle('wide')
 button.textContent=large?'소품 열기':'넓게 보기'
 World.resize()
}
function toggleGrid(el){
 let on=World.toggleGrid()
 el.textContent=on?'칸 맞춤 켜짐':'칸 맞춤 꺼짐'
 el.classList.toggle('green',on);el.setAttribute('aria-pressed',String(on));draw()
}
let trayObserver
function resetTrial(){
 if(!confirm('이 기기의 연습 정원만 비우고 다시 시작할까?'))return
 localStorage.removeItem(saveKey);localStorage.removeItem(saveKey+'-walk2');location.reload()
}
function studio(accept=false){
 moveOnly=false
 if(!adjustDew('studio()'))return
 if(inClass()&&(town.phase<5||[0,1,2,3,4].some(changedAnswer)))return joinRound()
 const allowed=gardenInterests(a),drop=pieces.filter(r=>!allowed.allows(r[0])),removeSign=a[7]>=0&&!allowed.ids.includes(a[7])
 if(drop.length||removeSign){
 if(!accept){
 const names=[...new Set(drop.map(r=>labels[r[0]]))]
 if(removeSign)names.push('지붕 상징')
 return box('<h2>새 답변에 맞춰 정리할까?</h2><p>지금 답변이나 물방울 수에 맞지 않는 장식이 있어. 계속하면 아래 장식만 정원에서 빠져.</p><p><b>'+esc(names.join(' · '))+'</b></p><div class="row">'+btn('답변 다시 보기','closeBox();step=0;edit()')+btn('정리하고 계속','closeBox();studio(true)','green')+'</div>')
 }
 pieces=a[5]=pieces.filter(r=>allowed.allows(r[0]))
 if(removeSign)a[7]=-1
 focusIdx=-1
 }
 undoStack=[]

 stopBrush();mode='studio';promptVote();queuePulse();upper=!!(a[8]&&pieces[focusIdx]?.[2]<0);pieces=a[5]=World.arrange(pieces)
 root.innerHTML=(gardenTrial?'<header><div class="brand">정원 꾸미기 연습</div></header>':head())+'<div class="studio"><div class="field space"><div id="actions" role="group" aria-label="물건 편집"></div><div id="gestureHint"></div><span class="pieceName" hidden></span><div id="levels"></div><button class="gridmode green" aria-pressed="true" onclick="toggleGrid(this)">칸 맞춤 켜짐</button></div><section class="paper"><div class="step">'+esc(nick||'나')+'의 정원 <small id="total"></small></div><div id="cats"><button onclick="badgeBox()" id="logoBtn">그림 간판</button>'+[8,0,2,14,13,11,3,12,9,10,5].map(i=>btn(groups[i],'chooseCat('+i+')',i===cat?'green':'','data-cat='+i)).join('')+'</div><div id="palette"></div><div class="foot">'+(gardenTrial?btn('처음부터','resetTrial()'):btn('답변 수정','edit()'))+''+btn('넓게 보기','wide(this)')+''+btn('▶ 사용법','startWalk()')+(gardenTrial?btn('연습 저장','save();note(\'이 기기에 연습 정원을 저장했어.\')','green'):btn('완성하기','confirmGarden()','green'))+'</div></section></div>'
 if(typeof ResizeObserver!=='undefined'){
 trayObserver?.disconnect()
 const studioEl=$('.studio'),tray=$('.studio .paper')
 trayObserver=new ResizeObserver(()=>{
 if(!studioEl.isConnected)return trayObserver.disconnect()
 studioEl.style.setProperty('--tray',(tray.offsetHeight+36)+'px')
 World.resize()
 })
 trayObserver.observe(tray);trayObserver.observe($('.field'))
 }
 for(let e of [$('#cats'),$('#palette')])e.onwheel=ev=>{if(e.scrollWidth>e.clientWidth&&ev.deltaY){e.scrollLeft+=ev.deltaY;ev.preventDefault()}}
 World.setup($('.field'),'studio',pieces,{job:profession(a),level:a[8],upper,painting:()=>brush>=0,ink,tapPath:touchRoad,locked:()=>moveOnly?focusIdx:-1,held:lockPiece,clearSelection:()=>selectPiece(-1),move:(i,x,y,first)=>{if(first)stash();bound(pieces[i],x,y)},select:selectPiece})
 draw()
}
function answer(b,i){return typeof b[i]==='number'?Q[i][3].split('|')[b[i]]:b[i]||''}
for(let i=0;i<4;i++)if(typeof a[i]==='number')a[i]=answer(a,i)
function edit(){
 let keepView=mode==='edit'&&$('.vista canvas');mode='edit';let q=Q[step],last=step===4
 let named=(step===0||!nicknameOK())&&!(inClass()&&accepted(0))
 let markup=head()+'<div class="writing growPage"><div class="space vista"></div>'+scoreBanner()+'<section class="paper story"><div class="step">'+(step+1)+' / 5　'+q[0]+'　'+'●'.repeat(step+1)+'○'.repeat(4-step)+'</div>'+(named?'<label class="nickname">별명 <input id="nickField" maxlength="8" placeholder="실명 대신 별명" value="'+esc(nick)+'" oninput="nick=this.value.trim();save();queuePulse()"></label>':'')+(inClass()?'<p class="roundGuide">선생님과 함께 쓰기 · '+(town.phase===5?'정원 꾸미기 열림':(town.phase+1)+'번 진행 중')+'</p>':'')+'<h1>'+q[1]+'</h1><p>'+q[2]+'</p><label class="starter" for="entry"><b>문장 시작 도우미</b> '+framesList[step][0]+'</label><div class="answers"><textarea id="entry" maxlength="'+(last?60:120)+'" aria-label="'+q[0]+'" placeholder="떠오르는 말부터 직접 적어 봐.">'+esc(a[step])+'</textarea></div><label class="why" for="because"><b>한 줄 이유</b> '+prompts[step][0]+'</label><div class="answers"><textarea id="because" maxlength="100" placeholder="'+framesList[step][1]+'">'+esc(a[10][step])+'</textarea></div><div id="writingHint" aria-live="polite"></div>'+(last?'<div id="related" class="related">'+related(a[4])+'</div>'+dreamChoices():'')+'<div class="foot">'+(step?btn('이전','step--;edit()'):'<span class="muted">나의 이야기</span>')+'<span class="muted">'+(inClass()?'제출하면 선생님이 읽고 별명 없이 반과 나눌 수 있어. 완성 후엔 별명도 보여.':'완성하면 반 친구들이 읽을 수 있어.')+' 개인정보는 빼 줘.</span>'+btn(inClass()?(accepted(step)?'다시 제출하기':'제출하기'):last?'꾸미러 가기':'다음','next()','green','id="handIn"')+'</div></section></div>'
 if(keepView){let t=document.createElement('template');t.innerHTML=markup;$('.story').replaceWith(t.content.querySelector('.story'));$('#prizeFall').innerHTML=''}else root.innerHTML=markup
 $('#because').oninput=e=>{a[10][step]=e.target.value;save();if(!e.isComposing)progressDew(true);queuePulse()}
 $('#entry').oninput=e=>{if(last)$('#related').textContent=related(e.target.value);a[step]=e.target.value;save();if(!e.isComposing)progressDew(true);queuePulse()}
 $('#entry').oncompositionend=$('#because').oncompositionend=()=>progressDew(true);root.scrollTop=0;save();if(!keepView)try{World.setup($('.vista'),'intro',[],{keep:true})}catch(err){console.warn(err);$('.vista').style.background='center/cover url(/forest.png)'}
 if(typeof ResizeObserver!=='undefined'){growObserver?.disconnect();growObserver=new ResizeObserver(()=>{if(mode==='edit')World.resize()});growObserver.observe($('.vista'))}
 progressDew();queuePulse();dewGuide()
}
function keepNick(skipHint){localStorage.setItem(saveKey+'-nickOK',nick);closeBox();next(skipHint)}
function next(skipHint=false){
 clearTimeout(guideTimer);guideTimer=null
 let v=String(a[step]||'').trim(),why=a[10][step].trim()
 // 별명 칸이 맨 위에 있으니 별명부터 확인
 if(!nicknameOK()){note(unkind(nick)?'친구가 들어도 괜찮은 별명으로 바꿔 줘.':'별명을 먼저 정해 볼까? 실명과 연락처(숫자 4자리 이상)는 빼 줘.');$('#nickField')?.focus();return}
 if(realNameLike(nick)&&localStorage.getItem(saveKey+'-nickOK')!==nick){
  box('<h2>혹시 진짜 이름이야?</h2><p>「'+esc(nick)+'」이 실명처럼 보여서 한 번 물어볼게. 반 친구들이 볼 수 있으니 실명이면 별명으로 바꿔 줘.</p><div class="row">'+btn('별명 바꿀게',"closeBox();document.getElementById('nickField')?.focus()",'green')+btn('실명 아니야','keepNick('+skipHint+')')+'</div>')
  return
 }
 if(v&&!why){$('#because')?.focus();return note('왜 그런지 한 줄만 적어 줘.')}
 if(!v)return note('내 이야기를 한 줄 적어 줘.')
 if(/@|(?:[0-9][ .-]*){7}|https?:|[<>]/i.test(v+' '+why))return note('개인정보와 링크는 빼고 적어 줘.')
 if(unkind(v)||unkind(why)){writingHelp();return}
 if(!skipHint&&writingHelp())return
 a[step]=v;a[10][step]=why
 if(!adjustDew('next(true)'))return
 if(inClass())return step>=1&&step<=3?stageVote():handIn()
 if(step<4){step++;return edit()}
 if(!nick||!(/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ·&+.-]+$/.test(nick))||/[0-9]{5}/.test(nick))return note('개인정보 없이 별명을 적어 줘.')
 if(needsWhy())return
 cat=pieces.some(r=>World.isHome(r[0]))?0:2;save();studio()
}
function needsWhy(){
 let i=a[10].findIndex(t=>!t.trim())
 if(i<0)return false
 step=i;edit();note('이유를 한 줄씩 더 적어 줘.');return true
}
function confirmGarden(skip=false){
 if(needsWhy())return
 stopBrush()
 if(!skip&&town.badge&&town.badge.status!=='rejected'&&!a[9].badge)return box('<h2>그림 간판을 확인해 줘</h2><p>완성하고 나가면 나중에 그림을 달 수 없어.</p>'+btn('간판 확인','closeBox();badgeBox()','green')+btn('그림 없이 계속','confirmGarden(true)')+btn('닫기','closeBox()'))
 if(!pieces.some(r=>World.isHome(r[0]))){if($('.studio.wide'))wide($('.studio .foot button:nth-child(2)'));chooseCat(2);return note('우리 반 마을에 들어갈 집을 골라 줘.')}
 box(icon(12,'74px')+'<h2>'+esc(nick)+'의 정원</h2><p>'+summary(a)+'</p><p>'+(demo?'체험 정원은 이 기기에만 저장돼요.':'반 링크가 있는 사람에게 별명과 답이 보여요. 이름, 전화번호 등 개인정보는 빼 주세요.')+'</p><label><input type="checkbox" onchange="document.querySelector(&quot;#finish&quot;).disabled=!this.checked"> 완성한 정원은 다시 고치지 않기로 약속해요.</label><div class="row">'+btn('다시 보기','closeBox()')+btn('완성하고 나가기','finish()','green','disabled id="finish"')+'</div>')
}
function summary(b){return '<div class="readback">'+Q.map((q,i)=>'<div><b>'+q[0]+'</b><span>'+esc(answer(b,i))+'</span>'+(b[10]?.[i]?'<small>이유 · '+esc(b[10][i])+'</small>':'')+'</div>').join('')+'</div>'}
// 글을 쓰는 동안(태블릿 화면 키보드) 정원 그림을 접음. 바로 펼치면 레이아웃이 움직여 '제출하기' 누름이 빗나가서 조금 늦게 펼침.
let typingTimer
const typingField=e=>e?.matches?.('.growPage .story textarea,.growPage .story input')
document.addEventListener('focusin',e=>{if(typingField(e.target)){clearTimeout(typingTimer);document.body.classList.add('typing')}})
document.addEventListener('focusout',e=>{if(typingField(e.target)){clearTimeout(typingTimer);typingTimer=setTimeout(()=>{if(!typingField(document.activeElement))document.body.classList.remove('typing')},450)}})
// 꾸미는 중인 정원을 서버에 중간 저장. 이 기기에 저장된 게 없으면(브라우저 변경·저장소 삭제) 서버 것으로 이어서 꾸밈.
let draftSent='',draftBusy=false
function restoreDraft(d){
 if(!d||!Array.isArray(d.a)||teacher||mine()||(Array.isArray(a[5])&&a[5].length))return
 for(const i of [5,6,7,8,9])if(d.a[i]!==undefined)a[i]=d.a[i]
 if(!together()){
  for(let i=0;i<5;i++)if(!a[i]&&d.a[i])a[i]=d.a[i]
  if(Array.isArray(d.a[10])&&!a[10].some(Boolean))a[10]=d.a[10]
  if(!nick&&d.nick)nick=d.nick
  state.studio=true
 }
 pieces=Array.isArray(a[5])?a[5]:[];a[5]=pieces
 draftSent=JSON.stringify([nick,a]);save()
}
async function pushDraft(){
 if(demo||teacher||mine()||mode!=='studio'||draftBusy||!nick||!pieces.length)return
 const str=JSON.stringify([nick,a])
 if(str===draftSent)return
 draftBusy=true
 try{await api('draft',{a,name:nick});draftSent=str}catch{}finally{draftBusy=false}
}
async function api(op,data={}){
 let res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key,room,...data})})
 if(!res.headers.get('content-type')?.includes('json'))throw Error('서버에 연결하지 못했어. 새로고침해 줘.')
 let r=await res.json();if(r.error)throw Error(r.error);return r
}
function sample(id,name,a,mine=false){return {id,name,a,mine,h:0,heart:0,face:0,f:[0,0,0,0,0,0]}}
function examples(){town.list=['초코','보리','달콩','새싹','솜이','초롱','나루','토리','윤슬','라온'].map((v,i)=>sample('s'+i,v,[i%8,i*3%8,(i+2)%8,i%8,['화가','축구 선수','천문학자','수의사','요리사','과학자','개발자','플로리스트','소방관','작가'][i],[0,1,8,7,5,13,4,12,11,3][i]]))
 for(let i of [0,2,3,7]){
 let data=town.list[i].a,j=data[5]
 data[5]=[[[0,0,73,3,0,0,0,72][i],42,42,27,0],[16+j,66,67,12,0],[5,18,60,17,0],[11,40,-27,13,0],[78,20,-27,12,0],[79,60,-27,12,0],[81,40,-41,14,0],[14,64,30,14,0]]
 data.push(i===3?1:0,j,i%2?1:2)
 }
 const prior=readGardenData('demoGarden',[]);if(prior.length&&prior.every(g=>Array.isArray(g?.a)))town.list=prior
 const whys=['말로 표현하기 어려운 기분을 색으로 전하고 싶어.','동료와 패스를 주고받으며 한 골을 만드는 게 즐거워.','멀리 있는 별의 빛이 어떻게 여기까지 오는지 궁금해.','아픈 동물은 말로 설명하기 어려우니까 작은 변화도 알아채 주고 싶어.','내가 만든 음식을 나눠 먹을 때 행복했어.','예상과 다른 실험 결과가 나오면 이유를 찾고 싶어져.','친구가 불편해하는 일을 프로그램으로 쉽게 만들고 싶어.','꽃으로 축하하는 마음을 표현해 보고 싶어.','위험한 순간에 서로 돕는 모습이 기억에 남았어.','내가 만든 이야기로 누군가를 위로하고 싶어.']
 town.list.forEach((g,i)=>{if(!g.mine&&whys[i]){
 const clues=[['그림 그리기','표현','스케치북','상상력이 풍부해'],['축구','협동','운동장','활발해'],['별 보기','탐구','망원경','호기심이 많아'],['동물 돌보기','배려','동물병원','세심해'],['요리','나눔','주방','다정해'],['실험','도전','과학실','궁금한 게 많아'],['코딩','도움','컴퓨터','끈기 있어'],['꽃꽂이','행복','꽃집','차분해'],['달리기','안전','소방서','용감해'],['책 읽기','공감','도서관','상상력이 많아']]
 if(!Array.isArray(g.a[5])){let t=theme(g.a),j=g.a[5];g.a[5]=[[t.home,50,37,32,0],[t.tree,22,39,20,0],[16+j,62,74,16,0],[t.extra,81,52,15,0],[t.like,31,73,12,0]]}g.a.splice(0,4,...clues[i])
 g.a[10]=['','','','',whys[i]]
 }})
}
const mine=()=>town.list.find(g=>g.mine)
async function finish(){
 if(busy)return;busy=true;req++
 try{if(demo){if(!mine())town.list.push(sample('me',nick,[...a],true));localStorage.demoGarden=JSON.stringify(town.list)}else town=await api('finish',{name:nick,a});closeBox();village()
 if(demo)note('정원이 완성됐어! 친구 집에 놀러 가 봐.')
 else{
 const id=gardenInterests([null,null,null,null,a[4]]).dream
 box('<div class="dreamPrize"><small>꿈 정원 완성 선물</small><h2>'+labels[id]+' 획득!</h2>'+World.thumb(id)+'<p>'+esc(nick||'나')+'의 꿈을 담은 보물이야.<br>우리 반 광장에서 <b>꿈 완성</b> 표시를 찾아봐.</p>'+'<div class="row">'+btn('마을 둘러보기','closeBox()','green')+(demo?'':btn('내 정원 QR','gardenQR()'))+'</div></div>')
 }}catch(e){note(e.message)}finally{busy=false}
}
function villagePlots(){
 if(!together())return demo?town.list:Array.from({length:town.cap},(_,i)=>town.list[i])
 const plots=Array(town.cap)
 for(const g of town.list)if(Number.isInteger(g.seat))plots[g.seat]=g
 return plots
}
function trail(){
 box('<h2>숲길 따라 옆 마을로</h2><p>선생님이 공유한 다른 반의 꿈뜰 입장 링크를 붙여 넣어 줘. 완성된 마을만 구경할 수 있어.</p><input id="trailLink" type="url" placeholder="다른 반 입장 링크" aria-label="다른 반 입장 링크" style="width:100%"><p id="trailHint" role="status"></p><div class="row">'+btn('취소','closeBox()')+btn('마을 구경하기','followTrail(this)','green')+'</div>')
}
async function followTrail(button){
 const hint=$('#trailHint')
 let dest
 try{
 const u=new URL($('#trailLink').value.trim())
 dest=u.searchParams.get('r')
 if(u.origin!==location.origin||!['/','/class.html'].includes(u.pathname)||!/^([a-f0-9-]{36})$/.test(dest))throw Error()
 }catch{hint.textContent='꿈뜰 입장 링크를 다시 확인해 줘.';return}
 if(dest===room){hint.textContent='여기는 우리 마을이야. 다른 반 링크를 넣어 줘.';return}
 button.disabled=true;hint.textContent='숲길을 걷고 있어…'
 try{
 const other=await api('list',{room:dest})
 if(!other.list.length){hint.textContent='아직 완성된 정원이 없어. 조금 뒤에 다시 와 줘.';return}
 const sq=await api('plaza',{room:dest}).catch(()=>null)
 if(!hint.isConnected||mode!=='town')return
 const plots=Array(other.cap)
 other.list.forEach((g,i)=>plots[g.seat??i]=g)
 const plaza=sq&&{level:sq.level,poll:sq.poll,stars:sq.stars,items:sq.places.map(v=>({...v,row:squareItem(other.list.find(g=>g.id===v.garden),v.piece)}))}
 closeBox();mode='walk'
 root.innerHTML='<header><div class="brand">'+esc(other.name)+' · 구경 중</div>'+btn('우리 마을로','village()','green')+'</header><div class="space town"></div>'
 World.setup($('.town'),'town',plots,{plaza,back:true,travel:()=>village(),enter:id=>{const g=other.list.find(v=>v.id===id);note(g.name+' · '+g.a[4])},onSquare:()=>note(other.name+'의 광장이야.')})
 }catch(e){hint.textContent=e.message}finally{button.disabled=false}
}
function village(keep=false){
 const pins=keep&&$('.town')?.classList.contains('showPins');mode='town';vis=null;queuePulse();if(mine())$('#teacherPing')?.remove()
 root.innerHTML=head()+classButton()+'<div id="eventTools"></div>'+'<div class="space town"></div><div class="worldbar">'+btn('친구 찾기','findFriend()')+(teacher?'':btn('도전 노트','showBook()'))+(!teacher?btn(mine()?'내 정원':'정원 만들기',mine()?'visit(mine().id)':inClass()?'joinRound()':step===4&&nick&&a[4]?'next()':'edit()','green'):'')+'</div><div class="tip">빈 땅을 끌어 360° 회전 · 집을 눌러 방문</div>'
 if(pins)$('.town').classList.add('showPins');festivalBar();World.setup($('.town'),'town',villagePlots(),{keep,enter:visit,plaza:squareScene(),travel:trail})
}
function findFriend(){box('<h2>'+esc(town.name)+'</h2><p>'+town.list.length+'명이 정원을 완성했어요.</p><div class="row">'+town.list.map(g=>btn(esc(g.name),'closeBox();visit(\''+g.id+'\')')).join('')+'</div><div class="row">'+btn('닫기','closeBox()','green')+'</div>')}
function visit(id){
 let g=town.list.find(x=>x.id===id);vis=id;mode='visit'
 root.innerHTML=head()+'<div class="writing visit"><div class="space vista"></div><section class="paper"><div class="step">'+esc(g.name)+'의 정원</div><h1>'+esc(g.a[4])+'</h1>'+btn(g.mine||teacher?'정원 이야기':'이유 읽고 도전하기','readStory()','green')+'<div class="row faces">'+['♥','😊','😍','😮','😎','🥰'].map((v,i)=>btn(v+' '+(i?g.f[i]:g.h),'react('+i+')',(i?g.face===i:g.heart)?'picked':'',g.mine||(!demo&&!mine())?'disabled':'')).join('')+'</div><div class="row">'+btn('마을로','village()','green')+(!teacher&&mine()?btn(g.mine?'선물함':'선물하기',"giftBox('"+id+"')"):'')+(g.mine&&!demo?btn('정원 QR','gardenQR()'):'')+(demo&&g.mine?btn('새 체험 시작','restart()'):!mine()&&!teacher?btn('내 정원 만들기','edit()'):'')+'</div></section></div>'
 let layout=Array.isArray(g.a[5])?g.a[5]:[[theme(g.a).home,50,37,32,0],[theme(g.a).tree,22,39,20,0],[16+g.a[5],62,74,16,0],[theme(g.a).extra,81,52,15,0],[theme(g.a).like,31,73,12,0]]
 World.setup($('.vista'),'visit',World.arrange(layout),{keep:true,level:g.a[8],grass:g.a[6],job:profession(g.a)})
}
// ── 정원 QR 카드: 가족·친구가 찍으면 이 정원 하나만 보기 전용으로 열림 (반 입장 코드는 담지 않음) ──
const sharedGardenId=()=>{const g=params.get('g');return /^[a-f0-9-]{36}$/.test(g||'')?g:''}
const sharedLink=id=>location.origin+'/class.html?g='+id
function drawQR(canvas,link,cell=8){
 const q=new QR(0,1);q.addData(link);q.make();const n=q.getModuleCount(),ctx=canvas.getContext('2d')
 canvas.width=canvas.height=(n+8)*cell;ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black'
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))ctx.fillRect((j+4)*cell,(i+4)*cell,cell,cell)
}
function gardenQR(){
 const g=mine();if(!g)return note('정원을 완성하면 QR을 받을 수 있어.')
 box('<div class="gardenQR"><small>꿈뜰 · '+esc(town.name)+'</small><h2>'+esc(g.name)+'의 꿈 정원</h2><p class="dreamLine">'+esc(g.a[4])+'</p><canvas id="gardenQRcode" aria-label="내 정원 QR"></canvas><p>QR을 찍으면 <b>내 정원과 답</b>을 볼 수 있어. 보기만 할 수 있어.<br><small>가족에게 보여 주고 싶은 사람에게만 공유해 줘.</small></p><div class="row">'+btn('이미지로 저장','saveGardenCard()','green')+btn('닫기','closeBox()')+'</div></div>')
 const draw=()=>drawQR($('#gardenQRcode'),sharedLink(g.id),7)
 if(window.QR)draw();else qr.addEventListener('load',draw,{once:true})
}
function wrapText(ctx,text,x,y,max,line){
 let row='',rows=[]
 for(const ch of String(text)){if(ctx.measureText(row+ch).width>max&&row){rows.push(row);row=ch}else row+=ch}
 if(row)rows.push(row)
 rows.slice(0,3).forEach((r,i)=>ctx.fillText(r,x,y+i*line));return rows.slice(0,3).length*line
}
function saveGardenCard(){
 const g=mine();if(!g||!window.QR)return
 const c=document.createElement('canvas'),ctx=c.getContext('2d'),W=720,H=980;c.width=W;c.height=H
 const qrc=document.createElement('canvas');drawQR(qrc,sharedLink(g.id),10)
 ctx.fillStyle='#fdf3dc';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#563622';ctx.lineWidth=8;ctx.strokeRect(14,14,W-28,H-28);ctx.strokeStyle='#b48f59';ctx.lineWidth=2;ctx.strokeRect(30,30,W-60,H-60)
 ctx.textAlign='center';ctx.fillStyle='#557151';ctx.font='bold 26px system-ui,sans-serif';ctx.fillText('꿈뜰 · '+town.name,W/2,92)
 ctx.fillStyle='#274333';ctx.font='bold 46px system-ui,sans-serif';ctx.fillText(g.name+'의 꿈 정원',W/2,160)
 ctx.fillStyle='#44331f';ctx.font='28px system-ui,sans-serif';const used=wrapText(ctx,g.a[4],W/2,222,W-140,40)
 const size=440,top=222+used+20;ctx.drawImage(qrc,(W-size)/2,top,size,size)
 ctx.fillStyle='#5b6f55';ctx.font='24px system-ui,sans-serif';ctx.fillText('QR을 찍으면 내 정원과 답을 볼 수 있어요',W/2,top+size+52)
 ctx.fillStyle='#326447';ctx.font='bold 28px system-ui,sans-serif';ctx.fillText('꿈은 자라고 있어요 🌱',W/2,Math.max(top+size+120,H-78))
 c.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.download='꿈뜰_'+g.name+'_정원QR.png';a.href=u;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},'image/png')
 note('정원 QR 이미지를 저장했어. 안 보이면 다운로드 폴더를 확인해 줘.')
}
async function showShared(){
 document.body.classList.add('sharedGarden')
 try{
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'garden',key,garden:sharedGardenId()})})
  const d=await res.json().catch(()=>({error:'서버에 연결하지 못했어요. 새로고침해 주세요.'}))
  if(!d.garden)throw Error(d.error||'정원을 찾지 못했어요.')
  const g=d.garden;town={name:d.name,cap:0,list:[g],phase:null};vis=g.id;mode='shared'
  root.innerHTML='<header><div class="brand">'+icon(13,'47px')+'꿈뜰<small>'+esc(d.name)+'</small></div></header><div class="writing visit"><div class="space vista"></div><section class="paper"><div class="step">'+esc(g.name)+'의 꿈 정원</div><h1>'+esc(g.a[4])+'</h1>'+btn('정원 이야기 읽기','readStory()','green')+'<p class="sharedNote">중학교 진로 수업에서 만든 정원이에요. 보기 전용 화면이에요.</p></section></div>'
  const layout=Array.isArray(g.a[5])?g.a[5]:[[theme(g.a).home,50,37,32,0]]
  World.setup($('.vista'),'visit',World.arrange(layout),{keep:true,level:g.a[8],grass:g.a[6],job:profession(g.a)})
 }catch(e){root.innerHTML='<div class="paper" style="margin:12vh auto;max-width:380px"><h2>꿈뜰</h2><p>'+esc(e.message)+'</p></div>'}
}
function readStory(){let g=town.list.find(x=>x.id===vis);box('<h2>'+esc(g.name)+'의 이야기</h2>'+summary(g.a)+(mode==='shared'?'':learn(g))+btn('닫기','closeBox()','green'))}
function restart(){if(confirm('이 기기의 체험을 초기화할까요?')){localStorage.removeItem(saveKey+'-dewSeen');localStorage.removeItem(saveKey+'-gifts');localStorage.removeItem(bookKey());localStorage.removeItem('demoGarden');localStorage.removeItem(saveKey);location.reload()}}
async function react(i){
 if(busy)return;busy=true;req++;let g=town.list.find(x=>x.id===vis),heart=i?g.heart:1-g.heart,face=i?(i===g.face?0:i):g.face
 try{if(demo){g.h=heart;g.heart=heart;g.f.fill(0);g.face=face;if(face)g.f[face]=1;localStorage.demoGarden=JSON.stringify(town.list)}else town=await api('react',{target:g.id,heart,face});if(mode==='visit')visit(vis)}catch(e){note(e.message)}finally{busy=false}
}
function createBox(){
 let rooms=readGardenData('classes',[])
 box('<h2>우리 반 마을 만들기</h2><p>선생님이 한 질문씩 열고 제출한 답을 함께 읽어요. 최대 인원의 60%가 완성하면 선물하기가 열려요.<br>체험용 정원은 포함되지 않아요.</p><label>반 이름<input id="className" maxlength="16" value="1학년 1반"></label><label>최대 인원 (10~40명)<input id="cap" type="number" min="10" max="40" value="30"></label><label class="jointCheck"><input type="checkbox" checked id="joint"> 선생님과 한 문항씩 진행</label><div class="row">'+btn('취소','closeBox()')+btn('QR 만들기','createRoom()','green')+'</div>'+(rooms.length?'<p>이 기기에서 만든 마을</p>'+rooms.map(r=>'<a style="display:block;color:#35623d" href="?r='+r.id+'&show=1">'+esc(r.name)+'</a>').join(''):''))
}
async function createRoom(){if(busy)return;busy=true;try{let name=$('#className').value.trim(),cap=Number($('#cap').value),r=await api('create',{name,cap,together:$('#joint').checked});localStorage.classes=JSON.stringify([{name,id:r.id},...readGardenData('classes',[])]);location.href='?r='+r.id+'&show=1'}catch(e){note(e.message)}finally{busy=false}}
// ── 인쇄용 반 현수막: 반 이름, 마을 전경, 완성한 정원(별명·꿈), 반 입장 QR을 가로 한 장에 ──
async function classBanner(){
 closeBox()
 if(mode!=='town')village()
 await new Promise(r=>setTimeout(r,800))
 const shot=World.snapshot?.()||'',list=town.list,today=new Date()
 const date=today.getFullYear()+'. '+(today.getMonth()+1)+'. '+today.getDate()+'.'
 $('#banner')?.remove()
 const el=document.createElement('div');el.id='banner';el.setAttribute('role','dialog');el.setAttribute('aria-label','반 현수막 미리보기')
 el.innerHTML='<div class="bannerBar">'+btn('인쇄 · PDF로 저장','window.print()','green')+'<label><input type="checkbox" id="bannerQR" checked> 반 입장 QR 넣기</label>'+btn('닫기',"$('#banner').remove()")+'<small>가로 방향으로 인쇄돼요. QR을 찍으면 우리 반에 들어올 수 있으니, 교실 밖에 붙일 때는 QR을 빼 주세요.</small></div>'
 +'<div class="bannerSheet'+(list.length>24?' many':'')+'"><div class="bannerHead"><small>꿈뜰 · 우리 반 진로 수업</small><h1>'+esc(town.name)+' 꿈마을</h1><p>함께 키운 꿈 정원 '+list.length+'개 · '+date+'</p></div>'
 +'<div class="bannerBody"><figure>'+(shot?'<img src="'+shot+'" alt="우리 반 마을 전경">':'<div class="noShot">마을 그림을 불러오지 못했어요</div>')+'</figure>'
 +(list.length?'<ol class="bannerDreams">'+list.map(g=>'<li><b>'+esc(g.name)+'</b><span>'+esc(g.a[4])+'</span></li>').join('')+'</ol>':'<p class="bannerEmpty">아직 완성한 정원이 없어요. 학생들이 정원을 완성하면 여기에 별명과 꿈이 모여요.</p>')
 +'</div><div class="bannerFoot"><span>꿈은 자라고 있어요 🌱</span><span class="bannerQRbox"><canvas id="bannerCode" aria-label="반 입장 QR"></canvas><small>우리 반 마을</small></span></div></div>'
 document.body.append(el)
 const draw=()=>drawQR($('#bannerCode'),location.origin+'/class.html?r='+room,6)
 if(window.QR)draw();else qr.addEventListener('load',draw,{once:true})
 $('#bannerQR').onchange=e=>el.classList.toggle('noQR',!e.target.checked)
}
function invite(){
 let link=location.origin+'/class.html?r='+room
 box('<h2>'+esc(town.name)+' 입장</h2><canvas id="qrCanvas"></canvas><p>학생 기기로 QR을 찍어 주세요.<br>링크는 우리 반에서만 공유해 주세요. 반 목표는 정원 '+classGoal()+'개예요.</p><div class="row">'+btn('링크 복사','copyLink()')+btn('마을 보기','closeBox()','green')+(town.canReview?btn('수업 진행','lessonDesk()','green')+btn('실시간 현황판','board()')+btn('반 현수막','classBanner()'):'')+'</div><p><a href="/" style="color:#376444">다른 반 만들기</a></p>')
 if(!window.QR){qr.onload=()=>{if($('#qrCanvas'))invite()};return}
 let q=new QR(0,1);q.addData(link);q.make();let n=q.getModuleCount(),c=$('#qrCanvas'),ctx=c.getContext('2d');c.width=c.height=(n+8)*8;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))ctx.fillRect((j+4)*8,(i+4)*8,8,8)
}
async function copyLink(){let s=location.origin+'/class.html?r='+room;try{await navigator.clipboard.writeText(s);note('학생용 주소를 복사했어요.')}catch{prompt('학생용 링크',s)}}
const dewTrial=demo&&params.get("dew")==="1"
async function start(){
 if(sharedGardenId())return showShared()
 if(demo&&typeof startSimulation==="function")return startSimulation()
 if(gardenTrial){
 examples();a[4]='연습';nick='연습';cat=houseRow()?14:2
 return studio()
 }
 if(dewTrial)return tryDew()
 if(rehearsing())return practiceShow()
 try{if(demo){examples();town.goal=6;town.gifts=readGardenData(saveKey+'-gifts',[])}else town=await api('list')
 teacher=requestedTeacher&&(!town.enabled||town.canReview)
 restoreDraft(town.draft)
 // 반을 만든 기기에서 학생 링크를 열면 서버가 학생 제출을 막음 → 헷갈리지 않게 바로 안내
 if(!requestedTeacher&&town.canReview&&together()&&!mine()){
  box('<h2>여기는 선생님 기기예요</h2><p>이 기기로 반을 만들었어요. 같은 기기에서는 학생으로 답을 낼 수 없어요.<br>학생 화면은 다른 폰이나 태블릿에서 QR을 찍어 확인해 주세요.</p><div class="row">'+btn('선생님 화면 열기',"location.search+='&show=1'",'green')+'</div>')
  return
 }
 if(teacher||mine()){village();if(teacher)invite()}else if(inClass())await joinRound();else if(state.studio&&nick&&a[4]&&a.slice(0,4).every(Boolean))studio();else edit()
 if(!demo){setInterval(pushDraft,8000);document.addEventListener('visibilitychange',()=>{if(document.hidden)pushDraft()});pollGame();if(together())syncShow();setInterval(tickGame,200);setInterval(pollBadge,6500);setInterval(pulse,5000);setInterval(refreshWaiting,3000)}
 if(!demo)setInterval(async()=>{if(fest.open&&['town','plaza'].includes(mode))loadSquare();if(document.hidden||busy||['edit','studio','waiting'].includes(mode))return;let id=++req;try{let r=await api('list');if(req!==id)return;let changed=town.list.length!==r.list.length||town.gifts?.length!==r.gifts?.length,prev=JSON.stringify(town.list.find(g=>g.id===vis));town=r;updateReview();if(mode==='town'&&changed&&!$('#mapScene')&&!$('#reel'))village(true);if(mode==='visit'&&prev!==JSON.stringify(town.list.find(g=>g.id===vis)))visit(vis)}catch{note('연결을 다시 확인하고 있어요.')}},6000)
 }catch(e){box('<p>'+esc(e.message)+'</p>'+btn('다시 시도','location.reload()'))}
}
start()
