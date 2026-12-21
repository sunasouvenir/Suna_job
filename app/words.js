// 말문 단어 데이터
// 레벨별 파일(words/lv1.js ~ lv6.js)이 addWords(레벨, 텍스트)로 단어를 더합니다.
// 한 줄 = 한 단어: 단어|품사|뜻|예문1|해석1|예문2|해석2|기억 팁
// 예문에서 *별표* 안이 빈칸으로 가려지는 부분입니다.
window.LEVELS = [
  { lv: 1, name: '기초', desc: '일상 회화의 뼈대가 되는 단어' },
  { lv: 2, name: '초급', desc: '중학교 수준, 자주 쓰는 동사·형용사' },
  { lv: 3, name: '중급', desc: '고등학교 수준, 글과 대화에 두루' },
  { lv: 4, name: '중상급', desc: '수능 빈출, 추상적인 개념' },
  { lv: 5, name: '상급', desc: '토익·토플, 업무와 학술' },
  { lv: 6, name: '고급', desc: '원어민이 글에서 쓰는 어휘' }
];
window.WORDS = [];
window.addWords = (lv, text) => {
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    const [w, pos, ko, e1, k1, e2, k2, tip] = t.split('|').map(s => s.trim());
    const ss = [{ en: e1, ko: k1 }];
    if (e2) ss.push({ en: e2, ko: k2 });
    window.WORDS.push({ w, lv, pos, ko, ss, tip });
  }
};
