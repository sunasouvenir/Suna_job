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
