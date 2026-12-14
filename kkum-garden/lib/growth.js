export const frames=[
 ['나는 ___을 할 때 시간 가는 줄 몰라요.','그때 ___해서 마음이 ___해요.'],
 ['무언가를 고를 때 나는 ___을 먼저 생각해요.','___했던 날, 그게 중요하다는 걸 알았어요.'],
 ['나를 닮은 장소나 물건은 ___이에요.','___을 보면 내가 ___했던 때가 떠올라요.'],
 ['친구들과 있을 때 나는 주로 ___해요.','한번은 ___할 때 내가 먼저 ___했어요.'],
 ['나는 언젠가 ___하는 일을 해 보고 싶어요.','내가 좋아하는 ___과 소중한 ___을 이어 보고 싶어요.']
]
export const prizes=['달그네 벚꽃나무','나비의 유리 정자','별폭포 공중성']
export const levels=[3,7,12]
const clean=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'')
// 욕설·비하 표현: 친구가 읽는 글이라 하나라도 있으면 물방울 0개 + 제출 차단 (서버도 같은 함수로 다시 확인)
const rudeWords=/씨발|시발(?!점)|씨바|씨빨|ㅅㅂ|ㅆㅂ|병신|븅신|빙신|ㅂㅅ|좆|존나|졸라|ㅈㄴ|개새|개색|이새끼|저새끼|그새끼|ㅅㄲ|미친놈|미친년|미친새|ㅁㅊ|지랄|ㅈㄹ|닥쳐|꺼져|뒤져|죽여버|느금|니애미|니엄마|애미|애비|엠창|찐따|틀딱|급식충|등신|멍청이|돼지같|돼지새|fuck|shit|bitch/i
export function unkind(s){
 return rudeWords.test(String(s??'').normalize('NFC').replace(/[\s.,·_~!?*^'"-]/g,''))
}
// ㅋㅋ·ㅎㅎ는 clean()에서 지워져서 검사를 그냥 통과했었음 → 원문에서 따로 확인
export const laughing=s=>/[ㅋㅎ]\s*[ㅋㅎ]/.test(String(s??''))
const skeletons=frames.flat().map(clean)
function weak(s){
 const t=clean(s)
 return !t||unkind(s)||laughing(s)||/테스트|(?:[0-9][ .-]*){7}|@|https?:/i.test(String(s??''))||/^(?:(?:잘)?몰라(?:요)?|그냥|아무거나|키키|하하|히히|글쎄|음|아직|모르겠(?:다|어요|습니다)?|없어(?:요)?)+$/.test(t)||/_{2,}|□|…{2,}/.test(s)||skeletons.includes(t)||/^(?:몰라|그냥|모르겠|잘모르겠|딱히없|없어|없음|모름|글쎄|안알려|키키|테스트|아무거나|귀찮|잘몰라|몰루|모르|음|응|네|아니|ㅇㅇ|하하|히히|크크|안녕)(?:요|다|어요|습니다|는데|데|임|서|서요|용|죠|에요|이요)?$/.test(t)||/^(..?)\1{2,}$/.test(t)||/^(.{3,})\1+$/.test(t)||/(.)\1{5}/.test(t)||/^\d+$/.test(t)
}
export function assess(data){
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
export const dewCosts=[4,2,3,3,2,2,3]
export function validDew(data){
 const ids=data[9]?.fx
 if(ids===undefined)return true
 return Array.isArray(ids)&&ids.length<=dewCosts.length&&ids.every(n=>Number.isInteger(n)&&Math.abs(n)>0&&Math.abs(n)<=dewCosts.length)&&new Set(ids.map(Math.abs)).size===ids.length&&ids.reduce((sum,n)=>sum+dewCosts[Math.abs(n)-1],0)<=assess(data).total
}
