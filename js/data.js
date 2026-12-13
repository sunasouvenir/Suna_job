/* 꿈의 정원 마을 — 질문, 선택지, 직업 사전 */
(function () {
  const D = {};

  // 1. 내가 좋아하는 것 · 잘하는 것  → 정원 곳곳의 놀이 도구/물건
  D.likes = [
    { id: 'draw', label: '그림 그리기', prop: 'easel', item: '이젤' },
    { id: 'music', label: '노래·악기', prop: 'piano', item: '피아노' },
    { id: 'sport', label: '운동', prop: 'goal', item: '축구 골대' },
    { id: 'read', label: '책 읽기', prop: 'books', item: '책 더미' },
    { id: 'cook', label: '요리', prop: 'grill', item: '바비큐 그릴' },
    { id: 'science', label: '과학·실험', prop: 'flask', item: '실험 탁자' },
    { id: 'animal', label: '동물 돌보기', prop: 'doghouse', item: '강아지 집' },
    { id: 'plant', label: '식물 키우기', prop: 'veggie', item: '텃밭' },
    { id: 'computer', label: '컴퓨터·코딩', prop: 'computer', item: '컴퓨터 책상' },
    { id: 'game', label: '게임', prop: 'arcade', item: '오락기' },
    { id: 'dance', label: '춤', prop: 'stage', item: '작은 무대' },
    { id: 'make', label: '만들기', prop: 'workbench', item: '작업대' },
    { id: 'math', label: '수학·퍼즐', prop: 'blocks', item: '퍼즐 블록' },
    { id: 'write', label: '글쓰기', prop: 'desk', item: '글쓰기 책상' },
    { id: 'photo', label: '사진 찍기', prop: 'tripod', item: '카메라' },
    { id: 'travel', label: '여행', prop: 'signpost', item: '여행 표지판' },
    { id: 'play', label: '친구랑 놀기', prop: 'swing', item: '그네' },
    { id: 'help', label: '남 돕기', prop: 'giftbox', item: '선물 상자' },
  ];

  // 2. 가치관 → 정원 한가운데 상징물
  D.values = [
    { id: 'friend', label: '우정', desc: '친구와 함께하는 마음', prop: 'friendbench', item: '우정 벤치' },
    { id: 'family', label: '가족', desc: '가족을 아끼는 마음', prop: 'familytree', item: '그네 달린 큰 나무' },
    { id: 'honest', label: '정직', desc: '거짓 없이 솔직한 마음', prop: 'fountain', item: '맑은 분수' },
    { id: 'free', label: '자유', desc: '내 생각대로 펼치는 마음', prop: 'windmill', item: '풍차' },
    { id: 'challenge', label: '도전', desc: '어려워도 해보는 마음', prop: 'flagrock', item: '깃발 바위' },
    { id: 'care', label: '배려', desc: '남을 먼저 생각하는 마음', prop: 'birdhouse', item: '새집' },
    { id: 'happy', label: '행복', desc: '즐겁게 사는 마음', prop: 'balloons', item: '풍선 다발' },
    { id: 'growth', label: '성장', desc: '어제보다 자라는 마음', prop: 'sprout', item: '커다란 새싹' },
    { id: 'earth', label: '환경', desc: '지구를 지키는 마음', prop: 'recycle', item: '분리수거함과 묘목' },
    { id: 'fair', label: '공정', desc: '모두에게 똑같이 대하는 마음', prop: 'scale', item: '저울 조각상' },
    { id: 'peace', label: '평화', desc: '다투지 않고 사이좋은 마음', prop: 'dove', item: '비둘기 조각상' },
    { id: 'dream', label: '꿈', desc: '꿈을 꾸고 키우는 마음', prop: 'well', item: '소원 우물' },
  ];

  // 3-1. 나를 닮은 장소 → 땅 모양/지형
  D.places = [
    { id: 'sea', label: '바다', item: '작은 바닷가' },
    { id: 'mountain', label: '산', item: '언덕' },
    { id: 'forest', label: '숲', item: '울창한 숲' },
    { id: 'river', label: '강·호수', item: '연못과 다리' },
    { id: 'playground', label: '놀이터', item: '미끄럼틀' },
    { id: 'library', label: '도서관', item: '책 정자' },
    { id: 'home', label: '내 방·우리 집', item: '해먹' },
    { id: 'park', label: '공원', item: '가로등과 벤치' },
    { id: 'camping', label: '캠핑장', item: '텐트와 모닥불' },
    { id: 'cafe', label: '카페', item: '파라솔 테이블' },
    { id: 'space', label: '하늘·우주', item: '별 망원경' },
    { id: 'school', label: '학교', item: '깃대' },
  ];

  // 3-2. 갖고 싶은 물건 / 나를 상징하는 물건 → 소품
  D.things = [
    { id: 'bike', label: '자전거', prop: 'bike' },
    { id: 'guitar', label: '기타', prop: 'guitar' },
    { id: 'camera', label: '카메라', prop: 'tripod' },
    { id: 'dog', label: '강아지', prop: 'dog' },
    { id: 'cat', label: '고양이', prop: 'cat' },
    { id: 'bunny', label: '토끼', prop: 'bunny' },
    { id: 'telescope', label: '망원경', prop: 'telescope' },
    { id: 'kite', label: '연', prop: 'kite' },
    { id: 'balloon', label: '풍선', prop: 'balloon' },
    { id: 'chest', label: '보물 상자', prop: 'chest' },
    { id: 'teddy', label: '곰 인형', prop: 'teddy' },
    { id: 'skate', label: '스케이트보드', prop: 'skateboard' },
    { id: 'robot', label: '로봇', prop: 'robot' },
    { id: 'fishbowl', label: '어항', prop: 'fishbowl' },
    { id: 'ball', label: '공', prop: 'ball' },
    { id: 'trophy', label: '트로피', prop: 'trophy' },
  ];

  // 4. 성격 → 나무 모양·색, 꽃, 분위기(움직이는 것들)
  D.traits = [
    { id: 'active', label: '활발해요', trees: ['#f2b33d', '#9cc94a', '#e8892f'], shape: 'round', flowers: ['#ffd23f', '#ff7b54'], ambient: 'butterfly', grass: 0.04 },
    { id: 'calm', label: '차분해요', trees: ['#3f7d6e', '#5a9a8a', '#2f6a5f'], shape: 'pine', flowers: ['#8fb8e8', '#f5f5f0'], ambient: 'firefly', grass: -0.02 },
    { id: 'kind', label: '다정해요', trees: ['#f4a6c0', '#f7c6d6', '#e98aab'], shape: 'blossom', flowers: ['#ff9ec4', '#fff4f8'], ambient: 'petal', grass: 0.02 },
    { id: 'curious', label: '호기심이 많아요', trees: ['#4fb5a8', '#8a76c9', '#65c1d6'], shape: 'mushroom', flowers: ['#7fd6e0', '#b89cf0'], ambient: 'sparkle', grass: 0 },
    { id: 'brave', label: '용감해요', trees: ['#d9493a', '#e8792f', '#b8382c'], shape: 'maple', flowers: ['#ff5a4e', '#ffb347'], ambient: 'leaf', grass: 0.03 },
    { id: 'neat', label: '꼼꼼해요', trees: ['#5e9a4a', '#78b356', '#4d8a3c'], shape: 'topiary', flowers: ['#ffffff', '#f6d860'], ambient: 'bird', grass: 0 },
    { id: 'funny', label: '엉뚱해요', trees: ['#ff8fb1', '#7ed6c1', '#ffd166', '#a78bfa'], shape: 'lollipop', flowers: ['#ff8fb1', '#7ed6c1'], ambient: 'bubble', grass: 0.03 },
    { id: 'shy', label: '수줍어요', trees: ['#b9a3e3', '#d7c6f2', '#9d86d1'], shape: 'wisteria', flowers: ['#d7c6f2', '#fbe3f0'], ambient: 'petal', grass: 0.01 },
    { id: 'creative', label: '상상력이 풍부해요', trees: ['#ff7b7b', '#ffc35c', '#7bd389', '#6fb7ff', '#b28bff'], shape: 'swirl', flowers: ['#ff7b7b', '#6fb7ff'], ambient: 'sparkle', grass: 0.02 },
    { id: 'leader', label: '앞장서요', trees: ['#e0b23a', '#c99a2e', '#f0c75a'], shape: 'tall', flowers: ['#f6d860', '#ff9f43'], ambient: 'bird', grass: 0.03 },
    { id: 'gentle', label: '느긋해요', trees: ['#8cc084', '#a9d18e', '#76a96b'], shape: 'willow', flowers: ['#f9f3c8', '#c6e6a5'], ambient: 'firefly', grass: 0 },
    { id: 'warm', label: '마음이 따뜻해요', trees: ['#f39a5b', '#f7c873', '#e7744a'], shape: 'round', flowers: ['#ffb07c', '#ffe08a'], ambient: 'leaf', grass: 0.04 },
  ];

  // 좋아하는 색 → 꽃, 문, 우체통, 깃발 색
  D.colors = [
    { id: 'red', label: '빨강', hex: '#e5534b' },
    { id: 'orange', label: '주황', hex: '#f28c38' },
    { id: 'yellow', label: '노랑', hex: '#f5c842' },
    { id: 'green', label: '초록', hex: '#5bb55b' },
    { id: 'sky', label: '하늘', hex: '#6ec6f0' },
    { id: 'blue', label: '파랑', hex: '#3d6fd1' },
    { id: 'purple', label: '보라', hex: '#9a6fd6' },
    { id: 'pink', label: '분홍', hex: '#f28bb6' },
    { id: 'brown', label: '갈색', hex: '#a0703f' },
    { id: 'white', label: '하양', hex: '#f6f3ea' },
  ];

  // 5. 직업 → 집 모양, 간판 그림, 직업 도구
  // style: 집 모양 / sym: 간판 그림 / props: 직업 아이템
  D.jobs = [
    { id: 'vet', name: '수의사', kw: ['수의사', '동물병원', '동물 병원', '동물의사', '동물 의사'], style: 'hospital', wall: '#fff6e8', roof: '#5fb7a8', sym: 'paw', props: ['doghouse', 'cat', 'dog'], items: ['동물 병원', '강아지 집', '고양이', '강아지'] },
    { id: 'doctor', name: '의사', kw: ['의사', '병원', '외과', '소아과', '한의사'], style: 'hospital', wall: '#ffffff', roof: '#e8554e', sym: 'cross', props: ['ambulance', 'firstaid'], items: ['병원', '구급차', '구급상자'] },
    { id: 'nurse', name: '간호사', kw: ['간호사', '간호'], style: 'hospital', wall: '#fffafc', roof: '#f28fae', sym: 'cross', props: ['firstaid', 'bench', 'potplant'], items: ['보건소', '구급상자', '쉼터 벤치'] },
    { id: 'dentist', name: '치과의사', kw: ['치과', '치아', '이빨'], style: 'hospital', wall: '#f4fbff', roof: '#7cc6e8', sym: 'tooth', props: ['toothstatue', 'firstaid'], items: ['치과', '이빨 조각상'] },
    { id: 'pharmacist', name: '약사', kw: ['약사', '약국', '제약'], style: 'shop', wall: '#f4fbf2', roof: '#59b36b', sym: 'pill', props: ['veggie', 'firstaid'], items: ['약국', '약초밭', '구급상자'] },
    { id: 'teacher', name: '선생님', kw: ['선생님', '교사', '교수', '강사', '선생'], style: 'school', wall: '#f3e3c3', roof: '#c8553d', sym: 'apple', props: ['chalkboard', 'globe', 'books'], items: ['작은 학교', '칠판', '지구본', '책 더미'] },
    { id: 'scientist', name: '과학자', kw: ['과학자', '연구원', '박사', '화학', '물리', '생물학'], style: 'lab', wall: '#e9eef2', roof: '#6c8fb3', sym: 'flask', props: ['flask', 'dish', 'telescope'], items: ['연구소', '실험 탁자', '안테나', '망원경'] },
    { id: 'astronaut', name: '우주비행사', kw: ['우주', '천문', '로켓'], style: 'dome', wall: '#e6e9f2', roof: '#5b6fb5', sym: 'rocket', props: ['rocket', 'telescope'], items: ['천문대', '로켓', '망원경'] },
    { id: 'pilot', name: '비행기 조종사', kw: ['조종사', '파일럿', '비행기', '승무원', '항공'], style: 'hangar', wall: '#dfe7ee', roof: '#4a7fc1', sym: 'plane', props: ['plane', 'windsock'], items: ['격납고', '비행기', '바람자루'] },
    { id: 'programmer', name: '프로그래머', kw: ['프로그래머', '개발자', '코딩', '코더', '소프트웨어', 'ai', '인공지능', '해커', '화이트해커'], style: 'lab', wall: '#eef0f5', roof: '#3b4a6b', sym: 'code', props: ['computer', 'dish', 'robot'], items: ['코딩 연구실', '컴퓨터', '위성 안테나', '로봇'] },
    { id: 'gamedev', name: '게임 개발자', kw: ['게임', '프로게이머', '게이머', 'e스포츠'], style: 'lab', wall: '#f1ecfb', roof: '#7a5cc7', sym: 'game', props: ['arcade', 'computer'], items: ['게임 스튜디오', '오락기', '컴퓨터'] },
    { id: 'engineer', name: '로봇 공학자', kw: ['로봇', '공학', '엔지니어', '기계', '발명가', '발명'], style: 'lab', wall: '#eceff1', roof: '#f0a030', sym: 'gear', props: ['robot', 'workbench'], items: ['발명 공방', '로봇', '작업대'] },
    { id: 'architect', name: '건축가', kw: ['건축', '설계', '인테리어', '목수'], style: 'studio', wall: '#f5efe2', roof: '#d08a3c', sym: 'ruler', props: ['crane', 'blocks'], items: ['설계 사무소', '크레인', '블록'] },
    { id: 'artist', name: '화가', kw: ['화가', '미술', '그림', '조각가', '예술가'], style: 'studio', wall: '#fff3e0', roof: '#e06c5b', sym: 'palette', props: ['easel', 'sculpture'], items: ['화실', '이젤', '조각상'] },
    { id: 'designer', name: '디자이너', kw: ['디자이너', '디자인', '패션', '모델', '옷'], style: 'shop', wall: '#fff0f5', roof: '#d76fa0', sym: 'hanger', props: ['mannequin', 'rack'], items: ['디자인 숍', '마네킹', '옷걸이'] },
    { id: 'webtoon', name: '웹툰 작가', kw: ['웹툰', '만화', '애니메이션', '일러스트'], style: 'studio', wall: '#fffbe8', roof: '#4bb3c6', sym: 'pen', props: ['desk', 'bigbook'], items: ['만화 작업실', '작업 책상', '커다란 만화책'] },
    { id: 'writer', name: '작가', kw: ['작가', '소설', '시인', '기자', '작사'], style: 'tower', wall: '#efe6d2', roof: '#6b5aa6', sym: 'book', props: ['books', 'desk'], items: ['글쓰는 탑', '책 더미', '글쓰기 책상'] },
    { id: 'photographer', name: '사진작가', kw: ['사진', '포토', '카메라맨', '촬영'], style: 'studio', wall: '#f2f2f2', roof: '#555b66', sym: 'camera', props: ['tripod', 'spotlight'], items: ['사진관', '카메라', '조명'] },
    { id: 'youtuber', name: '유튜버', kw: ['유튜버', '크리에이터', '스트리머', '방송', 'pd', '피디', '아나운서'], style: 'flat', wall: '#fff', roof: '#ff4e45', sym: 'play', props: ['tripod', 'ringlight'], items: ['방송 스튜디오', '카메라', '링 조명'] },
    { id: 'singer', name: '가수', kw: ['가수', '아이돌', '보컬', '노래'], style: 'stage', wall: '#3d2a5c', roof: '#e84a8a', sym: 'note', props: ['mic', 'speaker'], items: ['공연 무대', '마이크', '스피커'] },
    { id: 'musician', name: '음악가', kw: ['음악', '피아니스트', '바이올린', '작곡', '연주', '밴드', '기타리스트'], style: 'cottage', wall: '#f7ecd8', roof: '#3f5ea8', sym: 'note', props: ['piano', 'guitar'], items: ['음악의 집', '피아노', '기타'] },
    { id: 'dancer', name: '댄서', kw: ['댄서', '춤', '발레', '안무'], style: 'stage', wall: '#2f3a5c', roof: '#ffb02e', sym: 'star', props: ['speaker', 'discoball'], items: ['댄스 무대', '스피커', '미러볼'] },
    { id: 'actor', name: '배우', kw: ['배우', '연기', '뮤지컬', '감독', '영화'], style: 'stage', wall: '#5a1f2a', roof: '#d43d3d', sym: 'mask', props: ['clapper', 'spotlight'], items: ['극장 무대', '슬레이트', '조명'] },
    { id: 'athlete', name: '운동선수', kw: ['선수', '축구', '야구', '농구', '배구', '수영', '태권도', '운동', '체육', '코치', '감독님'], style: 'gym', wall: '#eef3f8', roof: '#2e8b57', sym: 'ball', props: ['goal', 'trophy', 'ball'], items: ['운동 클럽하우스', '골대', '트로피', '공'] },
    { id: 'chef', name: '요리사', kw: ['요리사', '셰프', '쉐프', '요리', '식당'], style: 'shop', wall: '#fffaf0', roof: '#e2603e', sym: 'chefhat', props: ['grill', 'parasol'], items: ['레스토랑', '그릴', '야외 테이블'] },
    { id: 'baker', name: '제빵사', kw: ['제빵', '빵', '파티시에', '케이크', '디저트', '제과'], style: 'shop', wall: '#fff3e2', roof: '#c9874a', sym: 'bread', props: ['breadstall', 'parasol'], items: ['빵집', '빵 진열대', '야외 테이블'] },
    { id: 'barista', name: '바리스타', kw: ['바리스타', '카페', '커피'], style: 'shop', wall: '#f6eee3', roof: '#7a5236', sym: 'cup', props: ['coffeecart', 'parasol'], items: ['카페', '커피 수레', '야외 테이블'] },
    { id: 'florist', name: '플로리스트', kw: ['플로리스트', '꽃집', '꽃', '조경', '정원사'], style: 'greenhouse', wall: '#e6f4ea', roof: '#7cc48a', sym: 'flower', props: ['flowercart', 'potplant'], items: ['온실 꽃집', '꽃수레', '화분'] },
    { id: 'farmer', name: '농부', kw: ['농부', '농사', '농업', '스마트팜', '목장'], style: 'barn', wall: '#c94a3a', roof: '#7a3b2e', sym: 'wheat', props: ['veggie', 'scarecrow', 'haybale'], items: ['빨간 헛간', '텃밭', '허수아비', '건초'] },
    { id: 'police', name: '경찰관', kw: ['경찰', '형사', '탐정', '경호'], style: 'station', wall: '#e8eef7', roof: '#2f5aa8', sym: 'badge', props: ['policecar', 'cone'], items: ['경찰서', '경찰차', '고깔'] },
    { id: 'firefighter', name: '소방관', kw: ['소방', '구조대', '119'], style: 'station', wall: '#f4e6e0', roof: '#d43d2f', sym: 'flame', props: ['firetruck', 'hydrant'], items: ['소방서', '소방차', '소화전'] },
    { id: 'lawyer', name: '변호사', kw: ['변호사', '판사', '검사', '법', '정치', '대통령', '국회의원', '외교관'], style: 'court', wall: '#f1ede4', roof: '#8a7a5c', sym: 'scale', props: ['scale', 'bench'], items: ['법원', '저울 조각상', '벤치'] },
    { id: 'zookeeper', name: '사육사', kw: ['사육사', '동물원', '조련사', '곤충'], style: 'barn', wall: '#e9c46a', roof: '#6b8f3a', sym: 'paw', props: ['bunny', 'dog', 'haybale'], items: ['동물 우리', '토끼', '강아지', '건초'] },
    { id: 'marine', name: '해양생물학자', kw: ['해양', '바다', '물고기', '아쿠아리움', '잠수', '선장', '어부'], style: 'cottage', wall: '#e3f3f7', roof: '#2f8fb5', sym: 'fish', props: ['aquarium', 'fishbowl'], items: ['바닷가 연구소', '수족관', '어항'] },
    { id: 'archaeologist', name: '고고학자', kw: ['고고학', '공룡', '화석', '역사', '탐험'], style: 'cottage', wall: '#efe0c2', roof: '#9a6a3a', sym: 'bone', props: ['digsite', 'chest'], items: ['탐험가 오두막', '발굴 현장', '보물 상자'] },
    { id: 'hairdresser', name: '미용사', kw: ['미용', '헤어', '메이크업', '네일'], style: 'shop', wall: '#fdf2f6', roof: '#4c9ed9', sym: 'scissors', props: ['barberpole', 'potplant'], items: ['미용실', '이발소 기둥', '화분'] },
    { id: 'ceo', name: '사장님', kw: ['사장', 'ceo', '회사', '사업', '창업', '대표'], style: 'flat', wall: '#f4f1ea', roof: '#2f4858', sym: 'star', props: ['flagpole', 'giftbox'], items: ['우리 회사', '깃대', '선물 상자'] },
  ];
  D.dreamJob = { id: 'dream', name: '꿈의 직업', kw: [], style: 'cottage', wall: '#f7ecd8', roof: '#5aa469', sym: 'star', props: ['signpost'], items: ['꿈의 집', '표지판'] };

  // 직업 이름이나 직접 쓴 글에서 어울리는 직업 찾기
  D.matchJob = function (text) {
    const t = String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!t) return null;
    let best = null, bestLen = 0;
    for (const j of D.jobs) {
      for (const k of [j.name, ...j.kw]) {
        const kk = k.toLowerCase();
        if (t.includes(kk) && kk.length > bestLen) { best = j; bestLen = kk.length; }
      }
    }
    return best;
  };
  D.job = function (a) {
    if (!a) return null;
    if (a.job && a.job !== 'custom') return D.jobs.find(j => j.id === a.job) || null;
    if (a.jobText) return D.matchJob(a.jobText) || D.dreamJob;
    return null;
  };
  D.jobTitle = function (a) {
    if (!a) return '';
    if (a.job === 'custom' || (!a.job && a.jobText)) return (a.jobText || '').trim();
    const j = D.job(a);
    return j ? j.name : '';
  };

  // 표정 댓글 (글 대신 표정만)
  D.faces = [
    { id: 'smile', label: '좋아요' },
    { id: 'love', label: '반했어요' },
    { id: 'wow', label: '우와' },
    { id: 'star', label: '최고예요' },
    { id: 'lol', label: '재밌어요' },
    { id: 'touched', label: '감동이에요' },
    { id: 'cool', label: '멋져요' },
    { id: 'cheer', label: '응원해요' },
  ];

  D.steps = [
    {
      key: 'likes', no: 1, title: '내가 좋아하는 것 · 잘하는 것',
      ask: '시간 가는 줄 모르고 하는 일이 있나요? 칭찬을 자주 듣는 일은요?',
      effect: '고른 것들이 꾸미기 상자에 들어가요. 마지막에 내가 원하는 곳에 놓아요.',
      hint: '최대 3개까지 골라요',
    },
    {
      key: 'values', no: 2, title: '내가 소중하게 생각하는 것',
      ask: '무언가를 고를 때 가장 먼저 떠오르는 마음은 무엇인가요? 이런 걸 가치관이라고 해요.',
      effect: '소중한 마음을 담은 상징물이 꾸미기 상자에 생겨요.',
      hint: '최대 2개까지 골라요',
    },
    {
      key: 'place', no: 3, title: '나를 닮은 장소 · 갖고 싶은 물건',
      ask: '자주 가는 곳, 가 보고 싶은 곳, 또는 나를 떠올리게 하는 물건은 무엇인가요?',
      effect: '닮은 장소와 아끼는 물건이 꾸미기 상자에 생겨요.',
      hint: '장소 1개, 물건은 최대 2개',
    },
    {
      key: 'traits', no: 4, title: '나의 성격',
      ask: '친구들은 나를 어떤 사람이라고 말하나요? 내가 생각하는 나는 어떤가요?',
      effect: '성격에 어울리는 나무가 생기고, 잔디 색과 정원 분위기가 달라져요.',
      hint: '성격 최대 2개, 좋아하는 색 1개',
    },
    {
      key: 'job', no: 5, title: '나의 꿈 직업',
      ask: '어른이 되면 어떤 일을 하고 싶나요? 목록에 없으면 직접 적어도 돼요.',
      effect: '직업에 어울리는 집이 지어지고, 일하는 도구들이 꾸미기 상자에 생겨요.',
      hint: '1개를 고르거나 직접 적어요',
    },
  ];

  window.D = D;
})();
