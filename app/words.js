// 말문 단어 데이터
// 레벨별 파일(words/lv1.js ~ lv6.js)이 addWords(레벨, 텍스트)로 단어를 더합니다.
// 한 줄 = 한 단어: 단어|품사|뜻|예문1|해석1|예문2|해석2|기억 팁|주제(토익·스피치)
// 예문에서 *별표* 안이 빈칸으로 가려지는 부분입니다.
window.LEVELS = [
  { lv: 1, name: '기초', desc: '토익 500점대 · 사무실 기본어와 발표 첫걸음' },
  { lv: 2, name: '초급', desc: '토익 600점대 · 회의·채용 어휘와 발표 기본 표현' },
  { lv: 3, name: '중급', desc: '토익 700점대 · 실적·인사 어휘와 설득하는 발표' },
  { lv: 4, name: '중상급', desc: '토익 800점대 · 계약·규정 어휘와 논리적인 스피치' },
  { lv: 5, name: '상급', desc: '토익 900점대 · 재무·경영 어휘와 토론 표현' },
  { lv: 6, name: '고급', desc: '토익 고득점 · 경제 기사 어휘와 고급 연설 표현' }
];
window.WORDS = [];
window.addWords = (lv, text) => {
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    const [w, pos, ko, e1, k1, e2, k2, tip, tag] = t.split('|').map(s => s.trim());
    const ss = [{ en: e1, ko: k1 }];
    if (e2) ss.push({ en: e2, ko: k2 });
    window.WORDS.push({ w, lv, pos, ko, ss, tip, tag: tag || '토익' });
  }
};
