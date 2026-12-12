/* 꿈의 정원 마을 — 데이터 저장
 * - config.js 에 Supabase 주소/키가 있으면: 온라인(반 친구들과 함께) 모드
 * - 없으면: 체험 모드 (이 기기 안에만 저장, 예시 친구들이 미리 살고 있음)
 */
(function () {
  const cfg = window.GARDEN_CONFIG || {};
  const online = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);

  /* ---------- 공통 ---------- */
  const ERR = {
    WRONG_PIN: '비밀 숫자가 맞지 않아요.',
    NO_CLASS: '그런 마을 코드가 없어요. 선생님께 받은 코드를 확인해 주세요.',
    LOCKED: '이미 완성해서 약속한 정원은 고칠 수 없어요.',
    BAD_INPUT: '입력한 내용을 다시 확인해 주세요.',
    SELF: '내 정원에는 하트를 줄 수 없어요.',
    NOT_READY: '아직 완성되지 않은 정원이에요.',
    NETWORK: '인터넷 연결을 확인해 주세요.',
    FULL: '마을이 꽉 찼어요 (최대 48명).',
  };
  function fail(code) { const e = new Error(ERR[code] || code); e.code = code; throw e; }
  const pinOk = p => /^\d{4}$/.test(String(p || ''));
  const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);

  /* ---------- 체험 모드 (localStorage) ---------- */
  function Local() {
    const KEY = 'dreamgarden.v1';
    let mem = null;
    function load() {
      if (mem) return mem;
      try { mem = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { mem = null; }
      if (!mem || !mem.classes) mem = { classes: {}, gardens: {}, hearts: [], reactions: [] };
      if (!mem.classes.DEMO) seedDemo(mem);
      return mem;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 저장 불가: 메모리에만 */ } }
    const uid = () => 'g' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    const delay = v => new Promise(res => setTimeout(() => res(v), 60));
    function code() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 5; i++) c += a[Math.floor(Math.random() * a.length)]; return c; }
    function village(c) {
      const m = load();
      const cls = m.classes[c]; if (!cls) fail('NO_CLASS');
      const gs = Object.values(m.gardens).filter(g => g.classCode === c).sort((a, b) => a.createdAt - b.createdAt).map(g => ({
        id: g.id, name: g.name, gardenName: g.gardenName, answers: g.answers, locked: g.locked, createdAt: g.createdAt,
        hearts: m.hearts.filter(h => h.g === g.id).map(h => h.f),
        reactions: m.reactions.filter(x => x.g === g.id).map(x => ({ from: x.f, face: x.face })),
      }));
      return { class: { code: cls.code, name: cls.name }, gardens: gs };
    }
    function me(id, pin) { const g = load().gardens[id]; if (!g) fail('BAD_INPUT'); if (g.pin !== String(pin)) fail('WRONG_PIN'); return g; }
    return {
      mode: 'local',
      async createClass(name, tpin) {
        name = clean(name, 40); if (!name || !pinOk(tpin)) fail('BAD_INPUT');
        const m = load(); let c; do c = code(); while (m.classes[c]);
        m.classes[c] = { code: c, name, tpin: String(tpin), createdAt: Date.now() }; save();
        return delay(c);
      },
      async getClass(c) { const cls = load().classes[String(c || '').toUpperCase()]; return delay(cls ? { code: cls.code, name: cls.name } : null); },
      async village(c) { return delay(village(String(c).toUpperCase())); },
      async join(c, name, pin) {
        c = String(c).toUpperCase(); name = clean(name, 12);
        if (!name || !pinOk(pin)) fail('BAD_INPUT');
        const m = load(); if (!m.classes[c]) fail('NO_CLASS');
        let g = Object.values(m.gardens).find(x => x.classCode === c && x.name === name);
        if (g) { if (g.pin !== String(pin)) fail('WRONG_PIN'); }
        else {
          if (Object.values(m.gardens).filter(x => x.classCode === c).length >= 48) fail('FULL');
          g = { id: uid(), classCode: c, name, pin: String(pin), gardenName: '', answers: {}, locked: false, createdAt: Date.now() };
          m.gardens[g.id] = g; save();
        }
        return delay({ id: g.id, name: g.name, gardenName: g.gardenName, answers: g.answers, locked: g.locked });
      },
      async save(id, pin, gardenName, answers, lock) {
        const g = me(id, pin); if (g.locked) fail('LOCKED');
        g.gardenName = clean(gardenName, 24); g.answers = answers || {}; if (lock) g.locked = true; save();
        return delay({ ok: true, locked: g.locked });
      },
      async toggleHeart(from, pin, target) {
        const f = me(from, pin), m = load(), t = m.gardens[target];
        if (!t || t.classCode !== f.classCode) fail('BAD_INPUT'); if (from === target) fail('SELF'); if (!t.locked) fail('NOT_READY');
        const i = m.hearts.findIndex(h => h.g === target && h.f === from);
        if (i >= 0) m.hearts.splice(i, 1); else m.hearts.push({ g: target, f: from });
        save(); return delay(i < 0);
      },
      async toggleReaction(from, pin, target, face) {
        const f = me(from, pin), m = load(), t = m.gardens[target];
        if (!t || t.classCode !== f.classCode) fail('BAD_INPUT'); if (!t.locked) fail('NOT_READY');
        if (!window.D.faces.some(x => x.id === face)) fail('BAD_INPUT');
        const i = m.reactions.findIndex(x => x.g === target && x.f === from && x.face === face);
        if (i >= 0) m.reactions.splice(i, 1); else m.reactions.push({ g: target, f: from, face });
        save(); return delay(i < 0);
      },
      async teacherCheck(c, tpin) { const cls = load().classes[String(c).toUpperCase()]; if (!cls) fail('NO_CLASS'); return delay(cls.tpin === String(tpin)); },
      async teacherUnlock(c, tpin, id) { if (!(await this.teacherCheck(c, tpin))) fail('WRONG_PIN'); const g = load().gardens[id]; if (g) { g.locked = false; save(); } return true; },
      async teacherDelete(c, tpin, id) {
        if (!(await this.teacherCheck(c, tpin))) fail('WRONG_PIN'); const m = load();
        delete m.gardens[id]; m.hearts = m.hearts.filter(h => h.g !== id && h.f !== id); m.reactions = m.reactions.filter(x => x.g !== id && x.f !== id); save(); return true;
      },
      async teacherResetPin(c, tpin, id, npin) { if (!(await this.teacherCheck(c, tpin))) fail('WRONG_PIN'); if (!pinOk(npin)) fail('BAD_INPUT'); const g = load().gardens[id]; if (g) { g.pin = String(npin); save(); } return true; },
    };
  }

  // 체험 마을에 미리 사는 예시 친구들
  function seedDemo(m) {
    m.classes.DEMO = { code: 'DEMO', name: '햇살초 4학년 2반 (체험)', tpin: '0000', createdAt: 1 };
    const kids = [
      ['서윤', '분홍 꽃 동물병원', { likes: ['animal', 'draw'], values: ['care', 'family'], place: 'park', things: ['dog', 'cat'], traits: ['kind', 'shy'], color: 'pink', job: 'vet', jobWhy: '아픈 동물을 낫게 해 주고 싶어요' }],
      ['도윤', '별 보는 천문대', { likes: ['science', 'read'], values: ['dream', 'challenge'], place: 'space', things: ['telescope', 'robot'], traits: ['curious', 'calm'], color: 'blue', job: 'astronaut', jobWhy: '달에 가 보고 싶어요' }],
      ['하준', '불꽃 소방서', { likes: ['sport', 'help'], values: ['challenge', 'care'], place: 'camping', things: ['trophy'], traits: ['brave', 'leader'], color: 'red', job: 'firefighter', jobWhy: '사람들을 구하고 싶어요' }],
      ['지아', '반짝 무대', { likes: ['dance', 'music'], values: ['happy', 'free'], place: 'playground', things: ['balloon', 'kite'], traits: ['funny', 'active'], color: 'purple', job: 'singer' }],
      ['시우', '코딩 연구실', { likes: ['computer', 'math', 'game'], values: ['growth'], place: 'library', things: ['robot'], traits: ['curious', 'neat'], color: 'sky', job: 'programmer' }],
      ['하은', '달콤 빵집', { likes: ['cook', 'make'], values: ['happy', 'friend'], place: 'cafe', things: ['teddy'], traits: ['warm', 'kind'], color: 'yellow', job: 'baker' }],
      ['주원', '푸른 바다 연구소', { likes: ['animal', 'science'], values: ['earth'], place: 'sea', things: ['fishbowl'], traits: ['calm', 'gentle'], color: 'sky', job: 'marine' }],
      ['수아', '무지개 화실', { likes: ['draw', 'make', 'photo'], values: ['free', 'dream'], place: 'forest', things: ['camera'], traits: ['creative', 'shy'], color: 'orange', job: 'artist' }],
      ['예준', '골대 클럽하우스', { likes: ['sport', 'play'], values: ['friend', 'challenge'], place: 'park', things: ['ball', 'bike'], traits: ['active', 'leader'], color: 'green', job: 'athlete' }],
      ['아린', '작은 학교', { likes: ['read', 'write', 'help'], values: ['fair', 'care'], place: 'school', things: ['chest'], traits: ['warm', 'neat'], color: 'brown', job: 'teacher' }],
      ['건우', '정의의 경찰서', { likes: ['sport', 'help'], values: ['fair', 'honest'], place: 'mountain', things: ['skate'], traits: ['brave', 'neat'], color: 'blue', job: 'police' }],
      ['나은', '꽃향기 온실', { likes: ['plant', 'draw'], values: ['earth', 'peace'], place: 'river', things: ['bunny'], traits: ['gentle', 'kind'], color: 'pink', job: 'florist' }],
      ['로운', '하늘길 격납고', { likes: ['travel', 'make'], values: ['free'], place: 'mountain', things: ['kite'], traits: ['brave', 'curious'], color: 'orange', job: 'pilot' }],
      ['채원', '이야기 탑', { likes: ['write', 'read'], values: ['dream', 'peace'], place: 'home', things: ['teddy', 'cat'], traits: ['shy', 'creative'], color: 'purple', job: 'writer' }],
    ];
    const t0 = 100;
    kids.forEach(([name, gn, ans], i) => {
      const id = 'demo' + i;
      m.gardens[id] = { id, classCode: 'DEMO', name, pin: '1234', gardenName: gn, answers: ans, locked: true, createdAt: t0 + i };
    });
    m.gardens.demo_wip = { id: 'demo_wip', classCode: 'DEMO', name: '민준', pin: '1234', gardenName: '', answers: {}, locked: false, createdAt: t0 + 20 };
    const faces = ['smile', 'love', 'wow', 'star', 'lol', 'touched', 'cool', 'cheer'];
    let n = 0;
    for (let i = 0; i < kids.length; i++) for (let j = 0; j < kids.length; j++) {
      if (i === j) continue; n++;
      if ((i * 7 + j * 3) % 5 < 2) m.hearts.push({ g: 'demo' + i, f: 'demo' + j });
      if ((i * 5 + j * 11) % 7 === 0) m.reactions.push({ g: 'demo' + i, f: 'demo' + j, face: faces[(i + j) % 8] });
    }
  }

  /* ---------- 온라인 모드 (Supabase) ---------- */
  function Online() {
    const url = cfg.supabaseUrl.replace(/\/+$/, ''), key = cfg.supabaseAnonKey;
    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (!/^sb_/.test(key)) headers.Authorization = 'Bearer ' + key;
    async function rpc(fn, args) {
      let res;
      try { res = await fetch(url + '/rest/v1/rpc/' + fn, { method: 'POST', headers, body: JSON.stringify(args || {}) }); }
      catch (e) { fail('NETWORK'); }
      const txt = await res.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { j = txt; }
      if (!res.ok) { const msg = (j && j.message) || ''; const c = Object.keys(ERR).find(k => msg.includes(k)); fail(c || 'NETWORK'); }
      return j;
    }
    return {
      mode: 'online',
      createClass: (name, tpin) => rpc('create_class', { p_name: clean(name, 40), p_pin: String(tpin) }),
      getClass: c => rpc('get_class', { p_code: String(c).toUpperCase() }),
      village: c => rpc('get_village', { p_code: String(c).toUpperCase() }),
      join: (c, name, pin) => rpc('join_garden', { p_code: String(c).toUpperCase(), p_name: clean(name, 12), p_pin: String(pin) }),
      save: (id, pin, gn, ans, lock) => rpc('save_garden', { p_id: id, p_pin: String(pin), p_garden_name: clean(gn, 24), p_answers: ans || {}, p_lock: !!lock }),
      toggleHeart: (from, pin, target) => rpc('toggle_heart', { p_from: from, p_pin: String(pin), p_target: target }),
      toggleReaction: (from, pin, target, face) => rpc('toggle_reaction', { p_from: from, p_pin: String(pin), p_target: target, p_face: face }),
      teacherCheck: (c, tpin) => rpc('teacher_check', { p_code: String(c).toUpperCase(), p_pin: String(tpin) }),
      teacherUnlock: (c, tpin, id) => rpc('teacher_unlock', { p_code: String(c).toUpperCase(), p_pin: String(tpin), p_id: id }),
      teacherDelete: (c, tpin, id) => rpc('teacher_delete', { p_code: String(c).toUpperCase(), p_pin: String(tpin), p_id: id }),
      teacherResetPin: (c, tpin, id, npin) => rpc('teacher_reset_pin', { p_code: String(c).toUpperCase(), p_pin: String(tpin), p_id: id, p_new: String(npin) }),
    };
  }

  window.Store = online ? Online() : Local();
  window.Store.ERR = ERR;
})();
