/* 꿈의 정원 마을 — 진로 수업 자료
 * - 직업마다: 하는 일, 어울리는 흥미·성격·가치, 관련 과목
 * - 질문마다 "왜?" 한 줄: 생각을 끌어내는 도움말과 문장 시작 도우미
 * - 대충 쓴 답(ㅋㅋㅋ, 아무거나, 같은 말 반복…)을 부드럽게 걸러 내는 검사
 */
(function () {
  const D = window.D;

  // does: 하는 일 / fit: 어울리는 흥미(likes)·성격(traits)·가치(values) / subj: 관련 과목
  const J = (does, likes, traits, values, subj) => ({ does, fit: { likes, traits, values }, subj });
  D.jobInfo = {
    vet: J('아픈 동물을 진찰하고 치료해요.', ['animal', 'science', 'help'], ['kind', 'calm', 'warm'], ['care'], ['과학', '국어']),
    doctor: J('아픈 사람을 진찰하고 낫도록 도와요.', ['science', 'help', 'read'], ['calm', 'neat', 'warm'], ['care', 'growth'], ['과학', '체육']),
    nurse: J('환자 곁에서 돌보고 의사와 함께 치료를 도와요.', ['help', 'science', 'play'], ['kind', 'warm', 'neat'], ['care', 'friend'], ['과학', '도덕']),
    dentist: J('이와 잇몸을 살피고 아프지 않게 치료해요.', ['science', 'make', 'help'], ['neat', 'calm', 'kind'], ['care'], ['과학', '미술']),
    pharmacist: J('약을 짓고, 약을 어떻게 먹어야 하는지 알려 줘요.', ['science', 'help', 'math'], ['neat', 'calm', 'kind'], ['care', 'honest'], ['과학', '수학']),
    teacher: J('학생들이 배우고 자라도록 가르치고 도와요.', ['read', 'help', 'write'], ['warm', 'leader', 'kind'], ['growth', 'fair'], ['국어', '모든 과목']),
    scientist: J('궁금한 것을 실험하고 관찰해서 새로운 사실을 밝혀요.', ['science', 'math', 'read'], ['curious', 'neat', 'calm'], ['growth', 'challenge'], ['과학', '수학']),
    astronaut: J('우주선을 타고 우주에서 연구하고 탐험해요.', ['science', 'sport', 'travel'], ['brave', 'curious', 'calm'], ['challenge', 'dream'], ['과학', '체육', '영어']),
    pilot: J('비행기를 조종해 사람과 물건을 안전하게 옮겨요.', ['travel', 'science', 'game'], ['calm', 'brave', 'neat'], ['challenge', 'free'], ['과학', '영어']),
    programmer: J('컴퓨터가 일하도록 프로그램을 만들어요.', ['computer', 'math', 'game'], ['curious', 'neat', 'creative'], ['growth', 'challenge'], ['수학', '실과']),
    gamedev: J('사람들이 즐길 게임을 기획하고 만들어요.', ['game', 'computer', 'draw'], ['creative', 'curious', 'funny'], ['happy', 'challenge'], ['수학', '미술', '실과']),
    engineer: J('로봇과 기계를 설계하고 만들어 고쳐요.', ['make', 'science', 'math'], ['curious', 'neat', 'creative'], ['growth', 'challenge'], ['과학', '수학', '실과']),
    architect: J('사람이 살고 일할 건물을 설계해요.', ['draw', 'make', 'math'], ['creative', 'neat', 'calm'], ['dream', 'care'], ['수학', '미술']),
    artist: J('그림과 조각으로 생각과 느낌을 표현해요.', ['draw', 'make', 'photo'], ['creative', 'gentle', 'shy'], ['free', 'happy'], ['미술']),
    designer: J('옷·물건·포스터를 보기 좋고 쓰기 편하게 꾸며요.', ['draw', 'make', 'photo'], ['creative', 'neat', 'curious'], ['free', 'happy'], ['미술', '실과']),
    webtoon: J('이야기를 만들고 그림으로 그려 만화를 연재해요.', ['draw', 'write', 'read'], ['creative', 'funny', 'shy'], ['free', 'dream'], ['미술', '국어']),
    writer: J('이야기와 글을 써서 책으로 만들어요.', ['write', 'read'], ['creative', 'calm', 'shy'], ['free', 'dream'], ['국어']),
    photographer: J('사진기로 순간을 담아 사람들에게 보여 줘요.', ['photo', 'travel', 'draw'], ['curious', 'creative', 'calm'], ['free', 'happy'], ['미술', '과학']),
    youtuber: J('영상을 기획하고 찍고 편집해 사람들과 나눠요.', ['photo', 'computer', 'play'], ['funny', 'active', 'creative'], ['happy', 'free'], ['국어', '미술', '실과']),
    singer: J('노래로 사람들에게 기쁨과 위로를 전해요.', ['music', 'dance'], ['active', 'brave', 'warm'], ['happy', 'dream'], ['음악']),
    musician: J('악기를 연주하고 곡을 만들어요.', ['music', 'math'], ['creative', 'calm', 'neat'], ['happy', 'growth'], ['음악', '수학']),
    dancer: J('몸짓과 춤으로 이야기를 표현해요.', ['dance', 'music', 'sport'], ['active', 'brave', 'creative'], ['free', 'happy'], ['체육', '음악']),
    actor: J('다른 사람이 되어 연기로 이야기를 전해요.', ['play', 'read', 'dance'], ['funny', 'brave', 'creative'], ['happy', 'dream'], ['국어', '음악']),
    athlete: J('꾸준히 훈련해서 경기에 나가 실력을 겨뤄요.', ['sport', 'play'], ['active', 'brave', 'leader'], ['challenge', 'growth'], ['체육']),
    chef: J('맛있고 건강한 음식을 만들어 대접해요.', ['cook', 'make'], ['creative', 'neat', 'warm'], ['happy', 'care'], ['실과', '과학']),
    baker: J('빵과 과자를 정확한 양과 온도로 구워요.', ['cook', 'make', 'math'], ['neat', 'warm', 'gentle'], ['happy', 'care'], ['실과', '수학']),
    barista: J('커피와 음료를 만들고 손님을 반갑게 맞아요.', ['cook', 'play'], ['warm', 'neat', 'calm'], ['happy', 'friend'], ['실과', '과학']),
    florist: J('꽃을 기르고 골라 아름다운 꽃다발을 만들어요.', ['plant', 'draw', 'make'], ['gentle', 'creative', 'kind'], ['happy', 'earth'], ['과학', '미술']),
    farmer: J('곡식과 채소, 과일을 기르고 가꿔요.', ['plant', 'animal', 'cook'], ['gentle', 'calm', 'neat'], ['earth', 'growth'], ['과학', '실과']),
    police: J('사람들이 안전하게 지내도록 지키고 질서를 잡아요.', ['sport', 'help'], ['brave', 'leader', 'neat'], ['fair', 'honest'], ['사회', '체육', '도덕']),
    firefighter: J('불을 끄고 위험에 빠진 사람을 구해요.', ['sport', 'help'], ['brave', 'active', 'warm'], ['care', 'challenge'], ['체육', '과학']),
    lawyer: J('법을 바탕으로 억울한 사람을 돕고 바르게 판단하도록 해요.', ['read', 'write', 'help'], ['leader', 'neat', 'calm'], ['fair', 'honest'], ['국어', '사회']),
    zookeeper: J('동물원 동물을 먹이고 돌보며 건강을 살펴요.', ['animal', 'plant', 'help'], ['kind', 'gentle', 'active'], ['care', 'earth'], ['과학']),
    marine: J('바다 생물과 바다 환경을 연구해요.', ['animal', 'science', 'travel'], ['curious', 'calm', 'brave'], ['earth', 'growth'], ['과학', '영어']),
    archaeologist: J('땅속 유물을 찾아 옛날 사람들의 삶을 밝혀요.', ['read', 'travel', 'science'], ['curious', 'neat', 'calm'], ['growth', 'challenge'], ['사회', '과학']),
    hairdresser: J('머리카락을 자르고 손질해 멋지게 꾸며 줘요.', ['make', 'draw', 'play'], ['creative', 'warm', 'neat'], ['happy', 'friend'], ['미술', '실과']),
    ceo: J('회사를 세워 사람들과 함께 새로운 일을 이끌어요.', ['math', 'play', 'help'], ['leader', 'brave', 'creative'], ['challenge', 'dream'], ['사회', '수학', '국어']),
  };
  D.jobInfoOf = a => {
    const j = D.job(a);
    if (j && D.jobInfo[j.id] && a.job !== 'custom') return D.jobInfo[j.id];
    if (j && j.id !== 'dream' && D.jobInfo[j.id]) return D.jobInfo[j.id];
    return null;
  };
  // 내 답과 직업의 이어짐
  D.links = function (a) {
    const info = D.jobInfoOf(a); if (!info) return [];
    const out = [];
    (a.likes || []).forEach(id => { if (info.fit.likes.includes(id)) out.push(D.likes.find(x => x.id === id).label); });
    (a.traits || []).forEach(id => { if (info.fit.traits.includes(id)) out.push(D.traits.find(x => x.id === id).label); });
    (a.values || []).forEach(id => { if (info.fit.values.includes(id)) out.push(D.values.find(x => x.id === id).label); });
    return out;
  };

  /* ---------- 질문마다 "왜?" 한 줄 ---------- */
  D.whySteps = ['likes', 'values', 'place', 'traits', 'job', 'plan'];
  D.why = {
    likes: { q: '그중 하나를 골라, 언제 그걸 하는지 적어 봐요.', ph: '예: 주말마다 동생이랑 레고로 성을 만들 때 시간 가는 줄 몰라요.', starters: ['나는 ~할 때 시간 가는 줄 몰라요.', '친구들이 내가 ~을 잘한다고 해요.', '처음 ~을 해 봤을 때'] },
    values: { q: '그 마음이 소중하다고 느낀 일이 있었나요?', ph: '예: 친구가 힘들 때 같이 있어 줬더니 고맙다고 해서 우정이 소중하다고 느꼈어요.', starters: ['~했을 때 이 마음이 소중하다고 느꼈어요.', '나는 ~한 사람이 되고 싶어요.', '이 마음이 없으면 ~'] },
    place: { q: '그곳이나 물건이 왜 나를 닮았나요?', ph: '예: 바다는 넓고 시원해서 마음이 편해지는 내 모습과 닮았어요.', starters: ['그곳에 가면 나는 ~', '이 물건은 내가 ~해서 골랐어요.', '~이 나와 닮았어요.'] },
    traits: { q: '내 성격이 드러난 순간을 하나 적어 봐요.', ph: '예: 모둠 활동 때 아무도 발표를 안 하려고 해서 내가 먼저 손을 들었어요.', starters: ['~했을 때 내 성격이 보였어요.', '친구들은 나에게 ~라고 말해요.', '나는 ~할 때 ~해요.'] },
    job: { q: '왜 이 일을 하고 싶나요? 이 일과 나의 좋은 점은 어떻게 이어지나요?', ph: '예: 동물을 좋아하고 다정해서, 아픈 강아지를 치료해 주는 수의사가 되고 싶어요.', starters: ['나는 ~을 좋아하니까', '이 일을 하면 ~을 도울 수 있어요.', '~을 보고 이 꿈이 생겼어요.'] },
    plan: { q: '꿈을 위해 이번 주에 할 수 있는 작은 실천 한 가지를 적어요.', ph: '예: 이번 주에 동물에 관한 책 한 권을 도서관에서 빌려 읽을게요.', starters: ['이번 주에 ~을 해 볼게요.', '매일 ~분씩 ~할게요.', '~에게 ~에 대해 물어볼게요.'] },
  };

  /* ---------- 대충 쓴 답 걸러 내기 ---------- */
  const BAD_WORDS = ['몰라', '모름', '그냥', '아무거나', '없음', '없어요', '없다', '대충', '귀찮', '몰루', '아무도', 'ㅇㅇ', '할말없', '패스', 'pass', 'asdf', 'qwer', '1234'];
  // 결과: { ok, level(0~3), msg }
  D.checkWhy = function (text, key, others) {
    const t = String(text || '').trim();
    const han = (t.match(/[가-힣]/g) || []).length;
    const jamo = (t.match(/[ㄱ-ㅎㅏ-ㅣ]/g) || []).length;
    const compact = t.replace(/\s+/g, '');
    const uniq = new Set(compact).size;
    if (!t) return { ok: false, level: 0, msg: '한 줄로 생각을 적어 주면 다음으로 갈 수 있어요.' };
    if (/(.)\1{3,}/.test(compact)) return { ok: false, level: 0, msg: '같은 글자가 계속 이어져요. 내 생각을 문장으로 적어 볼까요?' };
    if (jamo >= 3 && jamo > han / 2) return { ok: false, level: 0, msg: 'ㅋㅋ, ㅎㅎ 같은 글자 말고 낱말로 적어 주세요.' };
    if (compact.length >= 6 && uniq / compact.length < .35) return { ok: false, level: 0, msg: '같은 말이 반복돼요. 진짜 이유를 적어 볼까요?' };
    const bad = BAD_WORDS.find(w => compact.toLowerCase().includes(w));
    if (bad && han < 14) return { ok: false, level: 0, msg: `‘${bad}’ 대신, 왜 그렇게 생각했는지 적어 볼까요?` };
    const info = D.why[key];
    if (info && t === info.ph) return { ok: false, level: 0, msg: '예시를 그대로 쓰지 말고 내 이야기로 바꿔 써요.' };
    if (info && info.starters.some(s => t.replace(/\s/g, '') === s.replace(/\s/g, ''))) return { ok: false, level: 0, msg: '문장 도우미의 ~ 부분을 내 이야기로 채워요.' };
    if (/~/.test(t)) return { ok: false, level: 1, msg: '~ 부분을 내 이야기로 바꿔 채워요.' };
    if (others && others.some(o => o && o.trim() && o.trim() === t)) return { ok: false, level: 1, msg: '다른 질문에 쓴 답과 똑같아요. 이 질문에 맞게 새로 적어요.' };
    if (han < 8) return { ok: false, level: 1, msg: `조금만 더! 한 줄을 끝까지 적어요. (${han}/8글자)` };
    const rich = han >= 22 || /(때문|왜냐하면|그래서|해서|라서|니까|때\s|했을|할 때|봤|었어)/.test(t);
    if (han >= 30 && rich) return { ok: true, level: 3, msg: '와, 생각이 쑥쑥 자랐어요! 친구들이 읽으면 나를 잘 알게 될 거예요.' };
    if (rich) return { ok: true, level: 2, msg: '좋아요! 이유가 잘 드러났어요.' };
    return { ok: true, level: 2, msg: '좋아요! ‘왜냐하면’이나 ‘~할 때’를 넣으면 더 멋진 답이 돼요.' };
  };

  // 정원 하나의 물방울 수 (좋은 생각 = 1, 아주 깊은 생각 = 2)
  D.dropsOf = function (a) {
    const w = (a && a.why) || {};
    let n = 0;
    D.whySteps.forEach(k => { const r = D.checkWhy(w[k], k); if (r.ok) n += r.level >= 3 ? 2 : 1; });
    return n;
  };
  D.dropGoal = n => Math.max(12, n * 7);
})();
