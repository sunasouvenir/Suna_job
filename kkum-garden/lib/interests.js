import {assess,levels} from './growth.js'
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
export function gardenInterests(data){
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
export function counts(list){
 const meadow=list.filter(r=>meadowKinds.has(r[0])).length
 return {meadow,items:list.length-meadow}
}
