{
// ─────────────────────────────────────────────
// 말문: 레벨 테스트 · 단계별 퀴즈 · 오답 학습 · 간격 반복 복습
// ─────────────────────────────────────────────
const W = window.WORDS, LV = window.LEVELS;
const MS = window.MASTER || [], ETY = window.ETY || {}; // 마스터 코스 · 단어 조합 이야기
const DI = window.DICT || {}; // 문장 속 단어 사전 (단어장 밖의 단어)
const byW = Object.fromEntries(W.map(x => [x.w, x]));
const KEY = 'malmun.v1';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dkey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const sod = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addDays = (t, n) => { const d = new Date(sod(t)); d.setDate(d.getDate() + n); return d.getTime(); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lvName = n => (LV.find(l => l.lv === n) || LV[0]).name;

// ── 상태
const STAGES = ['새 단어', '학습 중', '익숙해짐', '장기 기억'];
const SCOL = ['var(--line)', 'var(--sun)', 'var(--red)', '#2f6fdb'];
const fresh = () => ({ v: 1, style: 'sent', answer: 'mix', at: 0, level: 0, goal: 10, xp: 0, streak: 0, lastDay: '', days: {}, cards: {}, wrong: {}, recent: [], slow: false, extra: 0, topic: 'all', px: { lr: 1, lh: [], sh: [], g: {}, gs: 0, gh: [], r: {}, gl: 0, rl: 0, gm: {} } });
let S = fresh();
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) S = Object.assign(fresh(), j); } catch (e) {}
// 답하는 방식: random(고르기·쓰기 랜덤, 기본) · mix(단계별) · write(쓰기만)
// 단어 목록이 바뀌면 사라진 단어의 기록은 정리해요
const fixPick = () => {
  if (!S.pick) S.pick = S.answer === 'write' ? 'write' : 'random';
  if (!['all', '토익', '스피치'].includes(S.topic)) S.topic = 'all';
  S.px = Object.assign({ lr: 1, lh: [], sh: [], g: {}, gs: 0, gh: [], r: {}, gl: 0, rl: 0, gm: {} }, S.px || {}); // 실전 연습 기록
  S.px.ms = Object.assign({ s: {}, it: {} }, S.px.ms || {}); // 마스터 코스: 단계(s)·표현(it) 기록
  for (const k of ['cards', 'wrong']) for (const w of Object.keys(S[k])) if (!byW[w]) delete S[k][w];
};
fixPick();

// ── 저장: 이 기기(localStorage) + 로그인 시 계정(db)
let docRef = null, saving = false, again = false, timer = 0;
const setSync = t => { $('#sync').textContent = t; };
function save() {
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  clearTimeout(timer); timer = setTimeout(push, 800);
}
let remoteS = null, pendingS = null, lastAt = 0;
// 다른 폰의 기록과 합치기: 단어마다 더 최근에 공부한 쪽을 쓰고, 아무것도 버리지 않아요
function mergeState(a, b) {
  if (!b) return a; if (!a) return b;
  const nw = (a.at || 0) >= (b.at || 0) ? a : b, od = nw === a ? b : a;
  const out = JSON.parse(JSON.stringify(nw)), O = JSON.parse(JSON.stringify(od));
  const lt = c => c ? (c.last || c.seen || 0) : -1;
  out.cards = out.cards || {}; out.wrong = out.wrong || {};
  for (const w of new Set([...Object.keys(O.cards || {}), ...Object.keys(O.wrong || {})])) {
    if (lt((O.cards || {})[w]) > lt(out.cards[w])) {
      if (O.cards[w]) out.cards[w] = O.cards[w];
      if ((O.wrong || {})[w]) out.wrong[w] = O.wrong[w]; else delete out.wrong[w];
    } else if (!out.cards[w] && (O.wrong || {})[w] && !out.wrong[w]) out.wrong[w] = O.wrong[w];
  }
  out.days = out.days || {};
  for (const [d, r] of Object.entries(O.days || {})) {
    if (!out.days[d]) { out.days[d] = r; continue; }
    for (const [k, v] of Object.entries(r)) if (typeof v === 'number') out.days[d][k] = Math.max(out.days[d][k] || 0, v);
  }
  out.xp = Math.max(out.xp || 0, O.xp || 0); out.level = Math.max(out.level || 0, O.level || 0);
  if ((O.lastDay || '') > (out.lastDay || '')) { out.lastDay = O.lastDay; out.streak = O.streak; }
  else if (O.lastDay === out.lastDay) out.streak = Math.max(out.streak || 0, O.streak || 0);
  const X = out.px = out.px || {}, Y = O.px || {};
  X.g = Object.assign({}, Y.g || {}, X.g || {}); X.gs = Math.max(X.gs || 0, Y.gs || 0);
  X.r = X.r || {}; for (const [k, v] of Object.entries(Y.r || {})) if (!X.r[k] || (v.at || 0) > (X.r[k].at || 0)) X.r[k] = v;
  for (const k of ['lh', 'sh', 'gh']) { const m = new Map(); for (const h of [...(Y[k] || []), ...(X[k] || [])]) m.set(h.at, h); X[k] = [...m.values()].sort((p, q) => p.at - q.at).slice(-30); }
  const ga = X.gm || {}, gb = Y.gm || {};
  X.gm = { mb: Math.min(ga.mb || 1e9, gb.mb || 1e9) < 1e9 ? Math.min(ga.mb || 1e9, gb.mb || 1e9) : undefined, sb: Math.max(ga.sb || 0, gb.sb || 0), sc: Math.max(ga.sc || 0, gb.sc || 0), n: Math.max(ga.n || 0, gb.n || 0), bb: Math.max(ga.bb || 0, gb.bb || 0) };
  // 마스터 코스: 레슨 수·시험 최고점은 큰 값, 졸업은 한쪽이라도 했으면, 표현 기록은 더 많이 푼 쪽
  const ma = X.ms || {}, mb = Y.ms || {}, ms = { s: {}, it: Object.assign({}, mb.it || {}) };
  for (const [k, v] of Object.entries(ma.it || {})) if (!ms.it[k] || (v.n || 0) >= (ms.it[k].n || 0)) ms.it[k] = v;
  for (const k of new Set([...Object.keys(ma.s || {}), ...Object.keys(mb.s || {})])) {
    const u = (ma.s || {})[k] || {}, v = (mb.s || {})[k] || {};
    ms.s[k] = { l: Math.max(u.l || 0, v.l || 0), best: Math.max(u.best || 0, v.best || 0), pass: !!(u.pass || v.pass), at: Math.max(u.at || 0, v.at || 0) };
  }
  const dn = [ma.done, mb.done].filter(Boolean); if (dn.length) ms.done = Math.min(...dn);
  X.ms = ms;
  out.at = Math.max(a.at || 0, b.at || 0);
  return out;
}
const busy = () => !!(sess || pt || dr);
// 어느 폰이 쓴 기록인지 구분하고, 내용이 실제로 달라졌는지 비교해요(서로 계속 저장하는 일을 막아요)
const devId = Math.random().toString(36).slice(2);
let ready = false;
const fp = x => JSON.stringify([Object.keys(x.cards || {}).sort().map(w => [w, x.cards[w].last || x.cards[w].seen || 0, x.cards[w].reps]), Object.keys(x.wrong || {}).sort(), x.xp || 0, x.level || 0, Object.keys((x.px || {}).g || {}).length, Object.keys((x.px || {}).r || {}).length, Object.values(((x.px || {}).ms || {}).it || {}).reduce((a, r) => a + (r.n || 0), 0), Object.values(((x.px || {}).ms || {}).s || {}).map(r => (r.l || 0) + (r.pass ? 10 : 0) + (r.best || 0)).join()]);
// 다른 폰에서 저장한 기록이 오면: 공부 중이면 끝난 뒤에, 아니면 바로 합쳐요
function takeRemote(r) {
  if (!r || (r.by === devId && r.at === lastAt)) return;
  let j; try { j = JSON.parse(r.s); } catch (e) { return; }
  if (!j || j.v !== 1) return;
  remoteS = j;
  const m = mergeState(S, j);
  if (fp(m) !== fp(S)) { pendingS = j; flushRemote(); }
  else if (fp(m) !== fp(j)) push();
}
function flushRemote() {
  if (!pendingS || busy()) return;
  const before = Object.keys(S.cards).length;
  S = Object.assign(fresh(), mergeState(S, pendingS)); pendingS = null; fixPick();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  const got = Object.keys(S.cards).length - before;
  setSync(got > 0 ? `다른 기기 기록을 합쳤어요 (+${got}단어)` : '다른 기기와 맞췄어요');
  render();
  if (fp(S) !== fp(remoteS || {})) push();
}
// 서버의 최신 기록을 한 번이라도 받은 뒤에만 저장해요(오래된 기록으로 덮어쓰지 않게)
function onFresh(sn) {
  if (sn.metadata && sn.metadata.fromCache) return;
  const first = !ready; ready = true;
  if (sn.exists) takeRemote(sn.data());
  if (first && S.at && (!remoteS || fp(mergeState(S, remoteS)) !== fp(remoteS))) push();
}
async function push() {
  if (!docRef || !ready) return;
  if (saving) { again = true; return; }
  saving = true;
  try { const m = mergeState(S, remoteS); lastAt = m.at; await docRef.set({ s: JSON.stringify(m), at: m.at, by: devId }); remoteS = m; setSync('계정에 저장됨 · 다른 폰과 이어져요'); }
  catch (e) { setSync('계정 저장 실패 · 이 기기에는 저장됨'); }
  saving = false;
  if (again) { again = false; push(); }
}

// ── 오디오(발음 듣기)·받아쓰기(따라 말하기)
let tts = null, dict = null;
// 안드로이드 앱(APK)에서는 폰의 기본 음성 읽기·음성 인식을 씁니다
const NATIVE = window.MalmunApp || null;
const canSpeak = () => !!tts || !!NATIVE || 'speechSynthesis' in window;
async function speak(text, rate = .9) {
  if (NATIVE) { try { NATIVE.speak(String(text), rate); } catch (e) {} return; }
  if (tts) {
    try { await tts.speak(text, { language: 'en', rate }); return; }
    catch (e) { if (e && e.code === 'not_granted') tts = null; else return; }
  }
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}
const MIC = { partial() {}, final() {}, state() {} };
// claude.ai 밖(파일로 열기 등)에서는 브라우저 음성 인식이 있으면 그걸 씁니다
function webDict() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null;
  let r = null; const cb = { p() {}, f() {}, s() {} };
  return {
    start() { return new Promise((res, rej) => {
      r = new R(); r.lang = 'en-US'; r.interimResults = true; r.continuous = true;
      r.onresult = e => { let mid = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) cb.f({ text: t }); else mid += t; } cb.p({ text: mid }); };
      r.onstart = () => { cb.s({ state: 'listening' }); res(); };
      r.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') rej({ code: 'not_granted' }); };
      r.onend = () => cb.s({ state: 'idle' });
      try { r.start(); } catch (e) { rej(e); }
    }); },
    stop() { try { if (r) r.stop(); } catch (e) {} return Promise.resolve(); },
    onPartial(f) { cb.p = f; }, onFinal(f) { cb.f = f; }, onState(f) { cb.s = f; }
  };
}
// 안드로이드 앱: 폰의 음성 인식. 네이티브 쪽이 window.__mn으로 결과를 보내요
function nativeDict() {
  const cb = { p() {}, f() {}, s() {} }; let wait = null;
  window.__mn = {
    partial: t => cb.p({ text: t }), final: t => cb.f({ text: t }),
    state: st => { if (st === 'listening' && wait) { wait.res(); wait = null; } cb.s({ state: st }); },
    error: code => { if (wait) { wait.rej({ code }); wait = null; } cb.s({ state: 'idle' }); }
  };
  return {
    start() { return new Promise((res, rej) => { wait = { res, rej }; try { NATIVE.startListen(); } catch (e) { wait = null; rej(e); } }); },
    stop() { try { NATIVE.stopListen(); } catch (e) {} return Promise.resolve(); },
    onPartial(f) { cb.p = f; }, onFinal(f) { cb.f = f; }, onState(f) { cb.s = f; }
  };
}
if (NATIVE) setTimeout(() => setSync('이 폰에 저장 중'), 0);
if (!window.claude) { dict = NATIVE ? (NATIVE.hasMic() ? nativeDict() : null) : webDict(); if (dict) { dict.onPartial(e => MIC.partial(e)); dict.onFinal(e => MIC.final(e)); dict.onState(e => MIC.state(e)); } }

// ── 카드 상태와 통계
const dayRec = () => S.days[dkey()] || (S.days[dkey()] = { xp: 0, n: 0, r: 0, c: 0, t: 0 });
const stage = c => !c ? 0 : c.st === 'learn' ? 1 : c.iv < 3 ? 1 : c.iv < 21 ? 2 : 3;
const acc = () => S.recent.length ? S.recent.reduce((a, b) => a + b, 0) / S.recent.length : null;
function mode() { const a = acc(); if (S.recent.length < 10) return 'mid'; return a >= .85 ? 'hard' : a < .6 ? 'easy' : 'mid'; }
function streakNow() { const k = dkey(), y = dkey(addDays(Date.now(), -1)); return S.lastDay === k || S.lastDay === y ? S.streak : 0; }
function dueWords() {
  const now = Date.now();
  return Object.entries(S.cards).filter(([w, c]) => byW[w] && (c.st === 'learn' || c.due <= now)).sort((a, b) => a[1].due - b[1].due).map(([w]) => w);
}
function newQuota() {
  const t = S.days[dkey()];
  const g = (S.slow ? Math.ceil(S.goal / 2) : S.goal) + (S.extra || 0);
  return Math.max(0, g - (t ? t.n : 0));
}
// 주제: all(전체) · 토익 · 스피치
// 토익 실전: 토익 단어 중 시험 범위를 넘는 고급 단어(adv)는 빼요
const inTopic = x => S.topic === 'all' || (x.tag === S.topic && !(S.topic === '토익' && x.adv));
const ADVN = W.filter(x => x.adv && x.tag === '토익').length;
function nextNew(n) {
  const out = [];
  for (let lv = S.level || 1; lv <= 6 && out.length < n; lv++)
    for (const x of shuffle(W.filter(y => y.lv === lv && inTopic(y) && !S.cards[y.w]))) if (out.length < n) out.push(x.w);
  return out;
}
// 레벨 진행: 지금 레벨에서 (고른 주제의) 아직 안 배운 단어 수
function lvProgress() {
  const all = W.filter(x => x.lv === S.level && inTopic(x));
  const left = all.filter(x => !S.cards[x.w]).length;
  return { total: all.length, left, done: all.length - left };
}

// ── 간격 반복 채점 (0 틀림 · 1 어려움 · 2 보통 · 3 쉬움)
function grade(c, g) {
  const now = Date.now();
  c.last = now;
  if (g === 0) {
    if (c.st !== 'learn') { c.lapses++; c.ease = Math.max(1.3, c.ease - .2); c.reps = Math.max(0, c.reps - 2); c.re = true; }
    c.st = 'learn'; c.step = c.re ? 1 : 0; c.due = now;
    return { again: true, text: '3문제 뒤에 다시 나와요 · 오답노트에 저장했어요' };
  }
  if (c.st === 'learn') {
    c.step++;
    if (c.step < 2) return { again: true, text: '한 번 더 맞히면 복습 일정에 들어가요' };
    c.st = 'review'; c.iv = c.re ? 1 : g === 3 ? 3 : 1; c.re = false; c.due = addDays(now, c.iv);
    return { again: false, text: `${c.iv}일 뒤에 복습해요` };
  }
  if (g === 1) { c.iv = Math.max(c.iv + 1, Math.round(c.iv * 1.2)); c.ease = Math.max(1.3, c.ease - .15); }
  else if (g === 2) c.iv = Math.max(c.iv + 1, Math.round(c.iv * c.ease));
  else { c.iv = Math.max(c.iv + 1, Math.round(c.iv * c.ease * 1.3)); c.ease = Math.min(3, c.ease + .15); }
  c.iv = Math.min(180, c.iv); c.reps++; c.due = addDays(now, c.iv);
  return { again: false, text: `${c.iv}일 뒤에 복습해요` };
}

// ── 문제 유형 사다리
// 단어 카드 방식: 뜻 → 단어 → 듣기 → 빈칸 → 철자 → 빈칸 쓰기
// 문장 방식: (추측) → 빈칸(해석 있음) → 빈칸(문맥만) → 문장 듣고 빈칸 → 빈칸 쓰기 → 빈칸 쓰기(문맥만)
// 같은 단계의 고르기 문제와 쓰기 문제 짝
const TO_TYPE = { cloze: 'clozeType', clozeBare: 'clozeTypeBare', listenSent: 'listenType', word: 'spell', meaning: 'spell', listen: 'listenType' };
const TO_PICK = { clozeType: 'cloze', clozeTypeBare: 'clozeBare', listenType: 'listenSent', spell: 'word' };
function qtype(c) {
  const t = baseType(c);
  if (S.pick !== 'random') return t;
  // 랜덤: 단계에 맞는 문제를 정한 뒤, 반반 확률로 고르기/쓰기를 바꿉니다
  if (Math.random() < .5) return TO_TYPE[t] || TO_PICK[t] || t;
  return t;
}
function baseType(c) {
  let t;
  if (S.pick === 'write') {
    // 직접 쓰기: 모든 문제를 입력으로 (처음 만나는 추측만 고르기)
    if (c.st === 'learn') return S.style === 'sent' ? (c.step === 0 ? 'clozeType' : 'clozeTypeBare') : (c.step === 0 ? 'spell' : 'clozeType');
    const ladder = S.style === 'sent' ? ['clozeTypeBare', 'listenType', 'spell', 'clozeType'] : ['listenType', 'clozeType', 'spell', 'clozeTypeBare'];
    if (c.reps < 4) t = ladder[c.reps];
    else { const cyc = ['clozeTypeBare', 'listenType', 'clozeType', 'spell']; if (dict) cyc.push('speak'); t = cyc[c.reps % cyc.length]; }
    if (t === 'listenType' && !canSpeak()) t = 'clozeTypeBare';
    return t;
  }
  if (S.style === 'sent') {
    if (c.st === 'learn') return c.step === 0 ? 'cloze' : 'clozeBare';
    const ladder = ['clozeBare', 'listenSent', 'clozeType', 'clozeTypeBare'];
    if (c.reps < 4) t = ladder[c.reps];
    else { const cyc = ['clozeTypeBare', 'listenSent', 'clozeBare', 'listenType', 'clozeType']; if (dict) cyc.push('speak'); t = cyc[c.reps % cyc.length]; }
    if (t === 'listenSent' && !canSpeak()) t = 'clozeBare';
    if (t === 'listenType' && !canSpeak()) t = 'clozeTypeBare';
    return t;
  }
  if (c.st === 'learn') return c.step === 0 ? 'meaning' : 'word';
  const ladder = ['listen', 'cloze', 'spell', 'clozeType'];
  if (c.reps < 4) t = ladder[c.reps];
  else { const cyc = ['spell', 'clozeType', 'listen', 'cloze']; if (dict) cyc.push('speak'); t = cyc[c.reps % cyc.length]; }
  if (t === 'listen' && !canSpeak()) t = 'cloze';
  return t;
}
// 문제마다 쓸 예문: 추측은 1번, 처음 학습은 2번, 이후 번갈아
// 예문 고르기: 새 단어는 예문 1로 추측 → 예문 2 → 예문 1, 복습은 예문을 돌아가며
function sentIdx(c, t, n = 2) {
  if (t === 'guess') return 0;
  if (!c) return 0;
  if (c.st === 'learn') return c.step === 0 ? 1 : 0;
  return (c.reps + 2) % n;
}
const QNAME = { guess: '문맥으로 추측하기', meaning: '뜻 고르기', word: '단어 고르기', listen: '듣고 뜻 고르기', cloze: '빈칸 고르기', clozeBare: '문맥만 보고 고르기', listenSent: '문장 듣고 빈칸 고르기', spell: '철자 쓰기', clozeType: '빈칸 쓰기', clozeTypeBare: '문맥만 보고 쓰기', listenType: '문장 듣고 쓰기', speak: '따라 말하기' };
const CLOZE = ['guess', 'cloze', 'clozeBare', 'listenSent', 'clozeType', 'clozeTypeBare', 'listenType'];
const BARE = ['clozeBare', 'clozeTypeBare', 'listenSent', 'listenType'];

// ── 보기 만들기: 정답률이 높을수록 헷갈리는 보기
const sim = (a, b) => (a[0] === b[0] ? 2 : 0) + (a.slice(-3) === b.slice(-3) ? 2 : 0) - Math.abs(a.length - b.length) * .3;
// 빈칸 문제는 품사를 맞춰서 문법만으로 찍을 수 없게 합니다.
// 추측 문제는 이미 배운 단어를 보기로 넣어서 지워 가며 고를 수 있게 합니다.
const pos1 = y => y.pos.split('·')[0];
function distractors(x, n = 3, t = '') {
  const m = mode(), pool = W.filter(y => y.w !== x.w && y.ko !== x.ko);
  const same = y => pos1(y) === pos1(x);
  let pri;
  if (t === 'guess') pri = shuffle(pool.filter(y => same(y) && S.cards[y.w] && y.lv <= x.lv)).slice(0, 2).concat(shuffle(pool.filter(y => same(y) && y.lv === x.lv)));
  else if (CLOZE.includes(t)) pri = m === 'hard' ? pool.filter(y => same(y) && Math.abs(y.lv - x.lv) <= 1).sort((a, b) => sim(b.w, x.w) - sim(a.w, x.w)).slice(0, 6)
    : pool.filter(y => same(y) && (m === 'easy' ? Math.abs(y.lv - x.lv) <= 2 : y.lv === x.lv));
  else pri = m === 'hard' ? pool.filter(y => y.pos === x.pos && Math.abs(y.lv - x.lv) <= 1).sort((a, b) => sim(b.w, x.w) - sim(a.w, x.w)).slice(0, 6)
    : m === 'easy' ? pool.filter(y => y.pos !== x.pos) : pool.filter(y => y.lv === x.lv);
  if (t !== 'guess') pri = shuffle(pri);
  if (CLOZE.includes(t)) pri = pri.concat(shuffle(pool.filter(same)));
  const out = [];
  for (const y of [...pri, ...shuffle(pool)]) { if (out.length >= n) break; if (!out.includes(y)) out.push(y); }
  return out;
}

// ── 철자 비교 (편집 거리 + 역추적)
function diff(a, b) {
  const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) d[i][0] = i;
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const ops = []; let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { ops.push(a[i - 1] === b[j - 1] ? { t: 'k', c: b[j - 1] } : { t: 's', a: a[i - 1], c: b[j - 1] }); i--; j--; }
    else if (j > 0 && d[i][j] === d[i][j - 1] + 1) { ops.push({ t: 'm', c: b[j - 1] }); j--; }
    else { ops.push({ t: 'e', a: a[i - 1] }); i--; }
  }
  return { dist: d[n][m], ops: ops.reverse() };
}
const diffHtml = ops => ops.map(o => o.t === 'k' ? esc(o.c) : o.t === 's' ? `<span class="s">${esc(o.a)}</span><span class="m">${esc(o.c)}</span>` : o.t === 'm' ? `<span class="m">${esc(o.c)}</span>` : `<span class="e">${esc(o.a)}</span>`).join('');

// 예문 s = { en: '... *단어* ...', ko: '해석' }
const form = s => (s.en.match(/\*(.+?)\*/) || [, ''])[1];
const blank = s => esc(s.en).replace(/\*(.+?)\*/, '<u>&nbsp;</u>');
const marked = s => esc(s.en).replace(/\*(.+?)\*/, '<mark>$1</mark>');
const plain = s => s.en.replace(/\*/g, '');
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="2"/></svg>';
const MICI = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const spkBtn = (text, label = '발음 듣기') => canSpeak() ? `<button class="spk" data-say="${esc(text)}">${ICON}${label}</button>` : '';

// ── 화면 전환
let tab = 'home', sess = null, pt = null;
function show(v) {
  for (const s of ['home', 'learn', 'wrong', 'list', 'guide', 'drill', 'master']) $('#v-' + s).classList.toggle('hide', s !== v);
  document.body.dataset.v = v;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', String(b.dataset.tab === v)));
  scrollTo(0, 0);
}
window.malmunBack = () => {
  const q = document.querySelector('#v-learn:not(.hide) [data-quit], #v-learn:not(.hide) [data-dquit], #v-learn:not(.hide) [data-tquit], #v-learn:not(.hide) [data-mquit]');
  if (q) { q.click(); return true; }
  if (tab !== 'home') { go('home'); return true; }
  return false;
};
function go(t) { tab = t; sess = null; pt = null; dr = null; clearInterval(dtick); show(t); render(); }
function render() { if (pendingS && !busy()) return flushRemote(); if (tab === 'home') home(); else if (tab === 'wrong') wrongView(); else if (tab === 'list') listView(); else if (tab === 'drill') drillView(); else if (tab === 'master') masterView(); }
let tt = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.remove('hide'); clearTimeout(tt); tt = setTimeout(() => el.classList.add('hide'), 3200); }

// ── 문장 속 단어: 문제 단어 말고도 문장에 나오는 단어의 뜻을 알려줘요
// 단어장 단어면 단어장 뜻·레벨을, 아니면 문장 속 단어 사전(drills/dict.js)의 뜻을 보여줘요
const wHas = x => !!byW[x] || !!DI[x];
function lookW(tok) {
  const b = window.lemmaOf ? window.lemmaOf(tok, wHas) : (wHas(tok.toLowerCase()) ? tok.toLowerCase() : null);
  if (!b) return /^[A-Z]/.test(tok) && tok.length > 1 ? { w: tok, base: tok, ko: '이름이나 고유명사 (사람·회사·장소)', prop: true } : null;
  const x = byW[b];
  if (x) return { w: tok, base: b, ko: x.ko, pos: x.pos, lv: x.lv, app: true };
  return { w: tok, base: b, ko: DI[b].ko, basic: DI[b].basic };
}
// 모를 수도 있는 단어: 기초 단어·고유명사가 아니고, 단어장 단어라면 아직 "익숙해짐" 전인 것
const unknownW = e => e && !e.prop && !e.basic && (!e.app || stage(S.cards[e.base]) < 2);
const toksOf = t => String(t).replace(/[’]/g, "'").match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
function sentWords(text, exclude = [], title = '문장 속 단어', fold = false) {
  const ex = new Set(exclude.flatMap(toksOf).map(w => w.toLowerCase()));
  const exB = new Set([...ex].map(w => (lookW(w) || {}).base).filter(Boolean));
  const seen = new Set(), list = [];
  for (const t of toksOf(text)) {
    const e = lookW(t); if (!unknownW(e)) continue;
    if (ex.has(t.toLowerCase()) || exB.has(e.base) || seen.has(e.base)) continue;
    seen.add(e.base); list.push(e);
  }
  if (!list.length) return '';
  const chips = list.map(e => `<button class="chip swc" data-say="${esc(e.base)}" aria-label="${esc(e.base)} 발음 듣기"><b>${esc(e.w.toLowerCase() === e.base ? e.base : `${e.w.toLowerCase()} → ${e.base}`)}</b> ${esc(e.ko)}${e.app ? `<small>${e.lv}레벨</small>` : ''}</button>`).join('');
  return fold ? `<details class="swd"><summary>${esc(title)} ${list.length}개 보기</summary><div class="vchips">${chips}</div></details>`
    : `<div class="swl"><p class="meta">${esc(title)} · 누르면 소리가 나와요</p><div class="vchips">${chips}</div></div>`;
}
// 문장 속 영어 단어를 눌러서 뜻을 볼 수 있게 감싸요. 화면이 바뀔 때마다 새 문장만 처리해요
const TW_SEL = '.sent, .fs, .ex, .psg, .rqq';
function tapWords(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('u, button, input, .tw, details') ? NodeFilter.FILTER_REJECT : /[A-Za-z]{2}/.test(n.nodeValue) || /\b[aI]\b/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const v = n.nodeValue, frag = document.createDocumentFragment(); let last = 0, hit = false;
    v.replace(/[A-Za-z]+(?:['’][A-Za-z]+)?/g, (tok, at) => {
      const e = (tok.length > 1 || /^[aI]$/.test(tok)) && lookW(tok); if (!e) return tok;
      hit = true;
      if (at > last) frag.appendChild(document.createTextNode(v.slice(last, at)));
      const sp = document.createElement('span');
      sp.className = 'tw' + (unknownW(e) ? ' tu' : ''); sp.textContent = tok; sp.dataset.w = tok; sp.tabIndex = 0; sp.setAttribute('role', 'button');
      frag.appendChild(sp); last = at + tok.length; return tok;
    });
    if (!hit) continue;
    if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
    n.parentNode.replaceChild(frag, n);
  }
}
function tapScan() { document.querySelectorAll('main ' + TW_SEL.split(', ').join(':not([data-tw]), main ') + ':not([data-tw])').forEach(el => { el.dataset.tw = '1'; tapWords(el); }); }
new MutationObserver(() => tapScan()).observe(document.querySelector('main'), { childList: true, subtree: true });
// 뜻 말풍선
const wpop = document.createElement('div');
wpop.id = 'wpop'; wpop.className = 'wpop hide'; wpop.setAttribute('role', 'dialog'); wpop.setAttribute('aria-live', 'polite');
document.body.appendChild(wpop);
function showPop(sp) {
  const e = lookW(sp.dataset.w); if (!e) return;
  const diff = !e.prop && e.w.toLowerCase() !== e.base;
  wpop.innerHTML = `<div class="wph"><b>${esc(e.prop ? e.w : e.base)}</b>${diff ? `<span>${esc(e.w)}의 원형</span>` : ''}</div>
    <p>${e.pos ? `<i>${esc(e.pos)}</i> ` : ''}${esc(e.ko)}</p>
    <div class="wpf"><small>${e.app ? `단어장 ${e.lv}레벨 단어${S.cards[e.base] ? ` · ${STAGES[stage(S.cards[e.base])]}` : ' · 아직 안 배움'}` : e.prop ? '고유명사' : e.basic ? '기초 단어' : '문장 속 단어'}</small>${!e.prop && canSpeak() ? `<button class="spk sm" data-say="${esc(e.base)}" aria-label="${esc(e.base)} 발음 듣기">${ICON}</button>` : ''}</div>`;
  wpop.classList.remove('hide');
  const r = sp.getBoundingClientRect(), w = Math.min(280, innerWidth - 24);
  wpop.style.width = w + 'px';
  const h = wpop.offsetHeight;
  let top = r.bottom + 8; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
  wpop.style.top = top + 'px'; wpop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
  document.querySelectorAll('.tw.on').forEach(x => x.classList.remove('on')); sp.classList.add('on');
}
const hidePop = () => { wpop.classList.add('hide'); document.querySelectorAll('.tw.on').forEach(x => x.classList.remove('on')); };
document.addEventListener('click', e => {
  const sp = e.target.closest('.tw'); if (sp) { e.preventDefault(); return showPop(sp); }
  if (!e.target.closest('#wpop')) hidePop();
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') hidePop(); if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('tw')) { e.preventDefault(); e.stopPropagation(); showPop(e.target); } }, true);
addEventListener('scroll', hidePop, { passive: true });
addEventListener('resize', hidePop);

// ── 홈
const IC = {
  flame: '<path d="M12 3c.8 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-1.9.9-3.2 1.9-4.2.3 1.6 1 2.5 2 2.8-.6-2.8-.1-5.6.6-8.1z"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19l7-7"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20"/>',
  text: '<path d="M4 6h16M4 11h16M4 16h10"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13 7l4 4"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  gauge: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M6 12.5l4 4 8-9"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
  ear: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="13" width="4" height="7" rx="1.5"/><rect x="16.5" y="13" width="4" height="7" rx="1.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3z"/>',
  swap: '<path d="M7 7h12l-3.5-3.5M17 17H5l3.5 3.5"/>',
  crown: '<path d="M3.5 8.5l4.5 3.5L12 5l4 7 4.5-3.5L19 19H5z"/>',
  lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  puzzle: '<path d="M4 4h6.5v3a1.75 1.75 0 1 0 3.5 0V4H20v16h-6v-3a1.75 1.75 0 1 0-3.5 0v3H4z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  split: '<path d="M12 21v-8M12 13 6 5M12 13l6-8"/><path d="M4 7.5 6 5l2.5 1.5M15.5 6.5 18 5l2 2.5"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  chat: '<path d="M4 5h16v11H9.5L4 20z"/><path d="M8 9.5h8M8 12.5h5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'
};
const ic = (k, c = 'ic') => `<i class="${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></i>`;
const ring = p => { const r = 52, C = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="tr"/>${p > 0 ? `<circle cx="60" cy="60" r="${r}" class="pr" stroke-dasharray="${(C * Math.min(1, p)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}</svg>`; };
const md = t => { const d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const ART = `<svg class="art" viewBox="0 0 300 260" aria-hidden="true">
  <ellipse cx="165" cy="244" rx="110" ry="10" fill="#1d1b3a" opacity=".1"/>
  <g transform="rotate(-16 150 150)"><rect x="70" y="56" width="150" height="190" rx="18" fill="#e9ad1c"/><rect x="70" y="50" width="150" height="190" rx="18" fill="#ffc83d"/></g>
  <g transform="rotate(7 160 150)"><rect x="92" y="62" width="150" height="190" rx="18" fill="#d9d2ca"/><rect x="92" y="56" width="150" height="190" rx="18" fill="#fff" stroke="#e6dfd8" stroke-width="2"/>
    <text x="167" y="140" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="600" font-size="48" fill="#1d1b3a">Aa</text>
    <rect x="122" y="168" width="90" height="10" rx="5" fill="#ff5a36"/><rect x="132" y="190" width="70" height="8" rx="4" fill="#e6dfd8"/></g>
  <path d="M196 20h80a16 16 0 0 1 16 16v34a16 16 0 0 1-16 16h-44l-22 18v-18h-14a16 16 0 0 1-16-16V36a16 16 0 0 1 16-16z" fill="#ff5a36"/>
  <path d="M206 60c8-12 16-12 24 0s16 12 24 0s12-8 18-4" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
</svg>`;

function home() {
  const el = $('#v-home');
  const t = S.days[dkey()] || { xp: 0, n: 0, r: 0, c: 0, t: 0 };
  const due = dueWords().length, nq = Math.min(newQuota(), nextNew(99).length);
  const pg = lvProgress(), perDay = S.slow ? Math.ceil(S.goal / 2) : S.goal;
  const learned = Object.keys(S.cards).length, a = acc(), nWrong = Object.keys(S.wrong).length;
  const hr = new Date().getHours();
  const hello = hr < 11 ? '좋은 아침이에요' : hr < 17 ? '좋은 오후예요' : '좋은 저녁이에요';
  // 7일 예보
  const fc = [];
  for (let i = 0; i < 7; i++) {
    const end = addDays(Date.now(), i + 1);
    const n = Object.values(S.cards).filter(c => (i === 0 ? true : c.due >= addDays(Date.now(), i)) && c.due < end && c.st !== 'learn').length + (i === 0 ? Object.values(S.cards).filter(c => c.st === 'learn').length : 0);
    fc.push({ n, l: i === 0 ? '오늘' : WD[new Date(end - 1).getDay()] });
  }
  const mx = Math.max(1, ...fc.map(f => f.n));
  const cnt = [0, 0, 0, 0];
  for (const x of W) cnt[stage(S.cards[x.w])]++;
  // 지난 7일
  const week = [];
  for (let i = 6; i >= 0; i--) { const d = addDays(Date.now(), -i), r = S.days[dkey(d)]; week.push({ l: WD[new Date(d).getDay()], t: r ? r.t : 0, now: i === 0 }); }
  const wmx = Math.max(1, ...week.map(d => d.t)), wsum = week.reduce((s, d) => s + d.t, 0), wdays = week.filter(d => d.t).length;
  const seg = (attr, cur, items) => `<div class="seg">${items.map(([k, l]) => `<button class="chip" data-${attr}="${k}" aria-pressed="${String(cur) === String(k)}">${l}</button>`).join('')}</div>`;

  let main;
  if (!S.level) {
    main = `<div class="card today">
      <p class="hello">${hello}</p>
      <h1>레벨부터 찾아볼까요?</h1>
      <p class="sub">토익 500점대부터 고득점까지, 6단계 중 내 자리를 먼저 찾아요.</p>
      <div class="gauge">
        <div class="rg">${ring(0)}<div><b>?</b><span>시작 레벨</span></div></div>
        <div class="gl"><strong>10문제면 정해져요</strong><span>맞히면 더 어려운 단어, 틀리면 더 쉬운 단어가 나와요.</span></div>
        ${ART}
      </div>
      <div class="quad">
        <div>${ic('target')}<b>10문제</b><span>레벨 테스트</span></div>
        <div>${ic('flag')}<b>6단계</b><span>레벨</span></div>
        <div>${ic('book')}<b>${W.length}개</b><span>단어</span></div>
        <div>${ic('tag')}<b>2가지</b><span>토익·스피치</span></div>
      </div>
      <div class="go"><span>레벨 테스트 · 약 2분</span><h2>내 수준에 맞는 단어부터</h2>
        <p>결과 레벨의 단어부터 하루 ${S.goal}개씩 배워요.</p>
        <div class="row"><button class="btn" id="b-place">레벨 테스트 시작 →</button><button class="btn ghost sm" id="b-l1">기초부터 바로 시작</button></div></div>
    </div>`;
  } else {
    const doneToday = !due && !nq;
    const p = pg.done / Math.max(1, pg.total);
    const mins = Math.max(1, Math.round((due + nq * 4) * 10 / 60));
    const tl = [
      { on: !due, b: due ? `복습 ${due}개` : '복습 끝', s: due ? '잊기 직전의 단어부터 풀어요' : '오늘 복습할 단어를 다 풀었어요', go: due ? 'b-start' : '' },
      { on: !nq, b: nq ? `새 단어 ${nq}개` : '새 단어 끝', s: nq ? (S.style === 'sent' ? '예문 빈칸에서 먼저 추측해요' : '소개 카드를 보고 퀴즈로 익혀요') : `오늘 ${t.n}개를 배웠어요 · 5개 더 하기`, go: nq ? 'b-start' : 'b-more' },
      { on: false, b: '오답 연습', s: nWrong ? `오답노트 ${nWrong}개 · 복습 일정은 그대로예요` : '아직 틀린 단어가 없어요', go: nWrong ? 'b-wp' : '' },
      { on: false, b: '내일 복습', s: `${fc[1].n}개가 기다리고 있어요`, go: '' }
    ];
    main = `<div class="card today">
      <p class="hello">${hello}</p>
      <h1>${doneToday ? '오늘 학습을 마쳤어요' : `오늘 복습 ${due}개, 새 단어 ${nq}개`}</h1>
      <p class="sub">${doneToday ? '내일 복습할 단어가 기다리고 있어요.' : '복습을 먼저 풀고 새 단어로 넘어가요.'}</p>
      <div class="gauge">
        <div class="rg">${ring(p)}<div><b>${Math.round(p * 100)}<small>%</small></b><span>${S.level}레벨 진도</span></div></div>
        <div class="gl">${pg.left ? `<strong>${pg.left}개 더 배우면 ${S.level < 6 ? '레벨 업' : '완주'}</strong><span>${S.level < 6 ? `다음은 ${S.level + 1}레벨 ${esc(lvName(S.level + 1))} · ` : ''}하루 ${perDay}개면 약 ${Math.ceil(pg.left / perDay)}일</span>`
          : `<strong>${S.level < 6 ? '다음 학습에서 레벨 업' : '6레벨까지 모두 배웠어요'}</strong><span>${S.level < 6 ? '이 레벨 단어를 모두 배웠어요' : '이제 복습으로 기억을 굳혀요'}</span>`}
          <span class="lvn">${esc(lvName(S.level))} · ${pg.done}/${pg.total}${S.topic === 'all' ? '' : S.topic === '토익' ? ' · 토익 실전' : ' · 스피치만'}</span></div>
        ${ART}
      </div>
      <div class="quad">
        <div>${ic('flame')}<b>${streakNow()}일</b><span>연속 학습</span></div>
        <div>${ic('leaf')}<b>${t.n}/${perDay}</b><span>오늘 새 단어</span></div>
        <div>${ic('target')}<b>${a == null ? '–' : Math.round(a * 100) + '%'}</b><span>최근 정답률</span></div>
        <div>${ic('book')}<b>${learned}</b><span>배운 단어</span></div>
      </div>
      ${S.slow ? '<p class="note">천천히 모드: 최근 정답률이 60%보다 낮아서 새 단어를 절반으로 줄이고 복습에 집중하고 있어요.</p>' : ''}
      <div class="go"><span>오늘의 학습 · 약 ${doneToday ? 3 : mins}분</span>
        <h2>${doneToday ? '새 단어 5개 더 배워 볼까요?' : `복습 ${due}개 + 새 단어 ${nq}개`}</h2>
        <p>${doneToday ? '목표는 채웠어요. 더 하면 레벨 업이 빨라져요.' : `${S.style === 'sent' ? '예문 빈칸' : '단어 카드'} · ${S.pick === 'write' ? '직접 쓰기' : S.pick === 'mix' ? '단계별' : '고르기·쓰기 랜덤'}`}</p>
        ${doneToday ? '<button class="btn" id="b-more">새 단어 5개 더 →</button>' : '<button class="btn" id="b-start">학습 시작 →</button>'}</div>
      <div class="hd"><h3>오늘</h3><span>${md(Date.now())} ${WD[new Date().getDay()]}요일</span></div>
      <div class="tl">${tl.map(r => `<button ${r.go ? `data-go="${r.go}"` : 'disabled'}><i class="ck${r.on ? ' on' : ''}">${r.on ? `<svg viewBox="0 0 24 24" aria-hidden="true">${IC.check}</svg>` : ''}</i><span><b>${r.b}</b><small>${r.s}</small></span>${r.go ? ic('chev', 'ic chev') : '<i></i>'}</button>`).join('')}</div>
    </div>`;
  }

  // 오늘의 단어: 배운 단어 중에서 날마다 하나 (없으면 지금 레벨 단어)
  const pool = learned ? Object.keys(S.cards).sort() : W.filter(x => x.lv === (S.level || 1)).map(x => x.w);
  const dn = Math.floor(sod() / 864e5), tw = byW[pool[dn % pool.length]], te = tw.ss[dn % tw.ss.length];

  el.innerHTML = `<div class="grid"><div class="side">${main}${S.level ? premCard() : ''}
      <div class="card"><div class="hd"><h3>기억 현황</h3><span>${learned}/${W.length}</span></div>
        <div class="fc">${fc.map(f => `<div><em>${f.n}</em><i style="height:${f.n / mx * 80}%"></i>${f.l}</div>`).join('')}</div>
        <p class="note">앞으로 7일 동안의 복습 예보</p>
        <div class="mast">${cnt.map((n, i) => `<i style="width:${n / W.length * 100}%;background:${SCOL[i]}"></i>`).join('')}</div>
        <div class="legend">${cnt.map((n, i) => `<span><i style="background:${SCOL[i]}"></i>${STAGES[i]} ${n}</span>`).join('')}</div></div>
    </div>
    <div class="side">
      <div class="card"><div class="hd"><h3>이번 주</h3><span>${md(addDays(Date.now(), -6))} – ${md(Date.now())}</span></div>
        <div class="wk">${week.map(d => `<div class="${d.now ? 'now' : ''}"><small>${d.l}</small><i class="ck${d.t ? ' on' : ''}">${d.t ? `<svg viewBox="0 0 24 24" aria-hidden="true">${IC.check}</svg>` : ''}</i><span class="col"><b style="height:${Math.max(8, d.t / wmx * 100)}%"></b></span><em>${d.t}</em></div>`).join('')}</div>
        <p class="note">${wsum ? `이번 주 ${wsum}문제 · ${wdays}일 공부했어요` : '이번 주 첫 학습을 시작해 보세요'}</p></div>
      <div class="card deep"><div class="hd"><h3>오늘의 단어</h3><span>${tw.lv}레벨 · ${esc(tw.tag)}</span></div>
        <div class="dw"><div><div class="w">${esc(tw.w)}</div><p>${esc(tw.pos)} · ${esc(tw.ko)}</p></div>${canSpeak() ? `<button class="play" data-say="${esc(tw.w)}" aria-label="${esc(tw.w)} 발음 듣기">${IC.play.replace('<path', '<svg viewBox="0 0 24 24" aria-hidden="true"><path') + '</svg>'}</button>` : ''}</div>
        <p class="ex">${marked(te)}</p><p class="exk">${esc(te.ko)}</p>
        ${ETY[tw.w] ? `<p class="dety"><b>${ETY[tw.w].parts.length > 1 ? esc(ETY[tw.w].parts.join(' + ')) : '단어 이야기'}</b> ${esc(ETY[tw.w].story)}</p>` : ''}
        ${canSpeak() ? `<button class="spk lt" data-say="${esc(plain(te))}">${ICON}예문 듣기</button>` : ''}</div>
      <div class="card"><div class="hd"><h3>실전 연습</h3><span>듣기 · 말하기 · 문법 · 독해</span></div>
        ${readiness().slice(1).map(r => `<button class="srow" data-dgo="${r.k}">${ic(r.ic)}<div><b>${r.t}</b><span>${esc(r.v)}</span></div>${ic('chev', 'ic chev')}</button>`).join('')}
        <button class="btn ghost sm" data-tab="drill" style="margin-top:12px">토익 준비도 보기</button></div>
      <div class="card"><div class="hd"><h3>설정</h3><span>말문을 내 방식대로</span></div>
        <div class="srow">${ic('text')}<div><b>학습 방식</b><span>${S.style === 'sent' ? '새 단어를 예문 빈칸에서 먼저 추측해요' : '뜻과 예문 카드를 먼저 보고 퀴즈로 익혀요'}</span>${seg('style', S.style === 'sent' ? 'sent' : 'card', [['sent', '문장으로'], ['card', '단어 카드로']])}</div></div>
        <div class="srow">${ic('pen')}<div><b>답하는 방식</b><span>${S.pick === 'write' ? '추측할 때만 고르고 나머지는 직접 써요' : S.pick === 'mix' ? '처음엔 고르고, 익숙해지면 써요' : '고르기와 쓰기가 랜덤으로 섞여요'} · 문제마다 바꿀 수 있어요</span>${seg('answer', S.pick, [['random', '랜덤'], ['mix', '단계별'], ['write', '쓰기만']])}</div></div>
        <div class="srow">${ic('tag')}<div><b>공부할 주제</b><span>${S.topic === '토익' ? `시험에 실제로 나오는 업무 어휘만 배워요(토익 범위를 넘는 고급 단어 ${ADVN}개는 빼요)` : S.topic === '스피치' ? '발표·연설·토론 표현만 새로 배워요' : '레벨마다 토익 96개, 스피치 54개를 섞어요(5·6레벨 일부는 고급 단어)'} · 복습은 주제와 상관없이 나와요</span>${seg('topic', S.topic, [['all', '전체'], ['토익', '토익 실전'], ['스피치', '스피치만']])}</div></div>
        <div class="srow">${ic('flag')}<div><b>하루 새 단어</b><span>목표가 클수록 레벨이 빨리 올라요</span>${seg('goal', S.goal, [5, 10, 15, 20].map(g => [g, g + '개']))}</div></div>
        <button class="srow" id="b-xfer">${ic('swap')}<div><b>기록 옮기기</b><span>${NATIVE ? '앱 ↔ claude.ai, 다른 폰으로 기록을 코드로 옮겨요' : '안드로이드 앱이나 다른 폰으로 기록을 코드로 옮겨요'}</span></div>${ic('chev', 'ic chev')}</button>
        ${S.level ? `<button class="srow" id="b-place">${ic('gauge')}<div><b>레벨 다시 측정</b><span>10문제 · 지금 ${S.level}레벨 ${esc(lvName(S.level))}</span></div>${ic('chev', 'ic chev')}</button>` : ''}</div>
    </div></div>`;
}


// ── 기록 옮기기: 지금 기록을 코드로 만들고, 받은 코드는 지금 기록과 합쳐요(덮어쓰지 않아요)
const XPRE = 'MALMUN1:';
const toCode = () => XPRE + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function fromCode(t) {
  t = (t || '').replace(/\s+/g, ''); const i = t.indexOf(XPRE); if (i < 0) return null;
  try { const j = JSON.parse(decodeURIComponent(escape(atob(t.slice(i + XPRE.length))))); return j && j.v === 1 ? j : null; } catch (e) { return null; }
}
function xferView(msg = '') {
  tab = 'learn'; sess = null; pt = null; dr = null; show('learn');
  const n = Object.keys(S.cards).length;
  $('#v-learn').innerHTML = `<div class="learn"><div class="top"><button class="x" data-tquit aria-label="닫기">✕</button><b style="flex:1">기록 옮기기</b></div>
    <div class="q"><span class="qtype">1. 이 기기의 기록 보내기</span>
      <p>배운 단어 ${n}개, 오답노트, 실전 연습·게임 기록이 코드 하나에 들어 있어요. 복사해서 다른 폰이나 앱의 "기록 옮기기"에 붙여 넣으세요. 메신저 나에게 보내기를 쓰면 편해요.</p>
      <textarea id="xout" class="xcode" readonly rows="4">${toCode()}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn" id="b-xcopy">코드 복사</button></div>
    </div>
    <div class="q" style="margin-top:16px"><span class="qtype">2. 다른 기기의 기록 받기</span>
      <p>받은 코드를 붙여 넣으면 지금 기록과 합쳐요. 단어마다 더 최근에 공부한 쪽을 쓰고, 지금 기록은 지워지지 않아요.</p>
      <textarea id="xin" class="xcode" rows="4" placeholder="MALMUN1: 로 시작하는 코드를 붙여 넣으세요"></textarea>
      <div class="row" style="margin-top:10px"><button class="btn" id="b-xin">가져와서 합치기</button></div>
      <p class="note" id="xmsg" role="status">${esc(msg)}</p>
    </div></div>`;
}
function xferCopy() {
  const el = $('#xout'), code = el.value, done = () => { $('#b-xcopy').textContent = '복사했어요'; };
  if (NATIVE && NATIVE.copy) { try { NATIVE.copy(code); return done(); } catch (e) {} }
  el.focus(); el.select();
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => { try { document.execCommand('copy'); done(); } catch (e) { $('#xmsg').textContent = '자동 복사가 막혔어요. 코드를 길게 눌러 전체 선택 후 복사하세요.'; } });
  else { try { document.execCommand('copy'); done(); } catch (e) {} }
}
function xferIn() {
  const j = fromCode($('#xin').value);
  if (!j) { $('#xmsg').textContent = '코드를 읽지 못했어요. MALMUN1: 부터 끝까지 빠짐없이 붙여 넣었는지 확인해 주세요.'; return; }
  const before = Object.keys(S.cards).length;
  S = Object.assign(fresh(), mergeState(S, j)); fixPick(); save();
  xferView(`합쳤어요. 배운 단어 ${before}개 → ${Object.keys(S.cards).length}개`);
}

// ── 레벨 테스트
function startPlace() { tab = 'learn'; pt = { lv: 2, n: 0, hist: [], used: new Set() }; show('learn'); placeQ(); }
function placeQ() {
  const pool = W.filter(x => x.lv === pt.lv && !pt.used.has(x.w));
  const x = shuffle(pool.length ? pool : W.filter(y => y.lv === pt.lv))[0];
  pt.used.add(x.w); pt.x = x; pt.busy = false;
  const opts = shuffle([x, ...shuffle(W.filter(y => y.lv === x.lv && y.w !== x.w)).slice(0, 3)]);
  pt.opts = opts;
  $('#v-learn').innerHTML = `<div class="learn place">
    <div class="top"><button class="x" data-quit aria-label="그만하기">✕</button><div class="bar"><i style="width:${pt.n * 10}%"></i></div><span class="meta">${pt.n + 1}/10</span></div>
    <div class="q"><span class="qtype">레벨 테스트</span>
      <div class="word">${esc(x.w)}</div><div class="meta">${esc(x.pos)} · 알맞은 뜻을 고르세요</div>
      <div class="opts">${opts.map((o, i) => `<button class="opt" data-pi="${i}"><kbd>${i + 1}</kbd>${esc(o.ko)}</button>`).join('')}</div>
      <button class="idk" data-pi="-1">모르겠어요</button>
      <div class="lv">${LV.map(l => `<i class="${l.lv <= pt.lv ? 'on' : ''}"></i>`).join('')}</div>
      <div class="meta">지금 묻는 단어: ${pt.lv}레벨 ${esc(lvName(pt.lv))}</div>
    </div></div>`;
}
function placeAnswer(i) {
  if (pt.busy) return; pt.busy = true;
  const ok = i >= 0 && pt.opts[i] === pt.x;
  document.querySelectorAll('[data-pi]').forEach(b => { b.disabled = true; const k = +b.dataset.pi; if (k >= 0 && pt.opts[k] === pt.x) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); });
  pt.hist.push({ lv: pt.lv, ok }); pt.n++;
  pt.lv = ok ? Math.min(6, pt.lv + 1) : Math.max(1, pt.lv - 1);
  setTimeout(() => pt && (pt.n >= 10 ? placeDone() : placeQ()), 750);
}
function placeDone() {
  const last = pt.hist.slice(-6);
  let lv = Math.round(last.reduce((a, h) => a + h.lv, 0) / last.length);
  if (pt.hist.slice(-3).every(h => h.ok && h.lv === 6)) lv = 6;
  lv = Math.max(1, Math.min(6, lv));
  const right = pt.hist.filter(h => h.ok).length;
  S.level = lv; save();
  const L = LV.find(l => l.lv === lv);
  $('#v-learn').innerHTML = `<div class="learn place"><div class="q done">
    <span class="qtype">레벨 테스트 결과</span>
    <div class="big" style="margin:16px 0 6px">${lv}레벨 · ${esc(L.name)}</div>
    <p class="meta">${esc(L.desc)} · 10문제 중 ${right}개 정답</p>
    <div class="lv">${LV.map(l => `<i class="${l.lv <= lv ? 'on' : ''}"></i>`).join('')}</div>
    <p>이 레벨의 단어부터 하루 ${S.goal}개씩 배워요. 레벨 단어를 다 배우면 자동으로 다음 레벨로 올라가요.</p>
    <div class="row" style="justify-content:center"><button class="btn" id="b-start">바로 학습 시작</button><button class="btn ghost sm" data-quit>홈으로</button></div>
  </div></div>`;
  pt = null;
}

// ── 학습 세션
function startSession(practice) {
  let q = [];
  if (practice) {
    q = shuffle(practice).slice(0, 20).map(w => ({ w, p: true }));
  } else {
    const rev = dueWords().slice(0, 40), nw = nextNew(newQuota());
    if (!rev.length && !nw.length) { toast('지금은 풀 단어가 없어요'); return; }
    let ri = 0, ni = 0;
    while (ri < rev.length || ni < nw.length) {
      for (let k = 0; k < 2 && ri < rev.length; k++) q.push({ w: rev[ri++] });
      if (ni < nw.length) { const w = nw[ni++]; q.push({ w, intro: true }, { w }); }
    }
  }
  tab = 'learn';
  sess = { q, i: 0, right: 0, wrong: 0, xp: 0, newN: 0, revN: 0, missed: new Set(), practice: !!practice, seen: new Set() };
  show('learn'); step();
}
function frame(inner) {
  const s = sess, pct = Math.round(s.i / s.q.length * 100);
  $('#v-learn').innerHTML = `<div class="learn">
    <div class="top"><button class="x" data-quit aria-label="그만하기">✕</button><div class="bar"><i style="width:${pct}%"></i></div><span class="meta">${s.i}/${s.q.length}</span></div>
    ${inner}</div>`;
}
// 글자 칸: 처음 n글자만 보이고 나머지는 밑줄
const pattern = (w, n) => [...w].map((ch, i) => `<i${i < n ? ' class="on"' : ''}>${i < n ? esc(ch) : ''}</i>`).join('');
// 단어 카드: 단어·뜻·예문 세 개·팁
const wordCard = x => `<div class="word">${esc(x.w)}</div>
  <div class="meta">${esc(x.pos)} · ${x.lv}레벨 · ${esc(x.tag)}${x.adv ? ' · <span class="tag adv">고급 · 토익 범위 밖</span>' : ''}</div>
  <div class="ko">${esc(x.ko)}</div>
  ${x.ss.map(s => `<p class="sent">${marked(s)}</p><p class="meta">${esc(s.ko)}</p>`).join('')}
  ${sentWords(x.ss.map(plain).join(' '), [x.w], '예문 속 단어')}
  <div class="tip">${esc(x.tip)}</div>${etyBox(x.w)}
  <div class="row">${spkBtn(x.w)}${x.ss.map((s, i) => spkBtn(plain(s), `예문 ${i + 1} 듣기`)).join('')}</div>`;
// 단어 조합: 조각 + 조각 = 단어, 그리고 재밌는 어원 이야기
function etyBox(w) {
  const e = ETY[w]; if (!e) return '';
  const many = e.parts.length > 1;
  return `<div class="ety"><div class="ehd">${ic('puzzle')}<b>${many ? '단어 조합' : '단어 이야기'}</b></div>
    ${many ? `<div class="eparts">${e.parts.map((p, i) => `${i ? '<span class="eplus">+</span>' : ''}<span class="ep"><b>${esc(p)}</b><small>${esc(e.means[i])}</small></span>`).join('')}<span class="eplus">=</span><span class="ep ew"><b>${esc(w)}</b></span></div>` : ''}
    <p>${esc(e.story)}</p></div>`;
}
function newCard(x) {
  if (S.cards[x.w]) return;
  S.cards[x.w] = { st: 'learn', step: 0, iv: 0, ease: 2.5, due: Date.now(), reps: 0, lapses: 0, seen: Date.now(), re: false };
  dayRec().n++; sess.newN++;
  if (x.lv > S.level) { S.level = x.lv; toast(`레벨 업! 이제 ${x.lv}레벨 ${lvName(x.lv)} 단어를 배워요`); }
  save();
}
function step() {
  const s = sess;
  if (s.i >= s.q.length) return finish();
  const it = s.q[s.i], x = byW[it.w];
  s.answered = false; s.t0 = performance.now(); s.cur = it; s.x = x; s.opts = []; s.hints = 0; s.target = '';
  let t;
  if (it.intro) {
    if (S.style !== 'sent' || S.cards[x.w]) {
      newCard(x);
      frame(`<div class="q intro"><span class="qtype">새 단어</span>${wordCard(x)}
        <div class="row" style="margin-top:20px"><button class="btn" data-next>외웠어요, 문제 풀기</button></div></div>`);
      if (canSpeak()) speak(x.w);
      return;
    }
    t = 'guess';
  } else {
    const c = S.cards[x.w];
    const again = s.seen.has(x.w);
    t = it.p ? (S.pick === 'write' || (S.pick === 'random' && Math.random() < .5) ? (again ? 'clozeTypeBare' : (S.style === 'sent' ? 'clozeType' : 'spell')) : S.style === 'sent' ? (again ? 'clozeType' : 'cloze') : (again ? 'spell' : 'word')) : qtype(c);
    if (it.force) t = it.force;
  }
  const c = S.cards[x.w];
  s.type = t; s.seen.add(x.w);
  const sent = s.sent = x.ss[it.p ? Math.floor(Math.random() * x.ss.length) : sentIdx(c, t, x.ss.length)] || x.ss[0];
  const sw = TO_TYPE[t] ? `<button class="sw" data-switch="${TO_TYPE[t]}">${PEN}직접 쓰기로</button>`
    : TO_PICK[t] ? `<button class="sw" data-switch="${TO_PICK[t]}">보기에서 고르기</button>` : '';
  const label = `<div class="qhead"><span class="qtype">${QNAME[t]}${t === 'guess' ? ` · 새 단어 ${x.lv}레벨` : ''}${c && c.lapses >= 4 ? ' · 집중 단어' : ''}${it.p ? ' · 오답 연습' : ''}</span>${sw}</div>`;
  const blankP = `<p class="sent">${blank(sent)}</p>`;
  let body = '';
  if (['meaning', 'word', 'listen', 'guess', 'cloze', 'clozeBare', 'listenSent'].includes(t)) {
    const opts = shuffle([x, ...distractors(x, 3, t)]); s.opts = opts;
    if (t === 'guess') newCard(x);
    const isKo = t === 'meaning' || t === 'listen';
    const prompt = t === 'meaning' ? `<div class="word">${esc(x.w)}</div><div class="meta">${esc(x.pos)} · 알맞은 뜻을 고르세요</div><div class="row" style="margin-top:10px">${spkBtn(x.w)}</div>`
      : t === 'word' ? `<div class="ko">${esc(x.ko)}</div><div class="meta">${esc(x.pos)} · 이 뜻의 영어 단어를 고르세요</div>`
      : t === 'listen' ? `<button class="spk huge" data-say="${esc(x.w)}" aria-label="다시 듣기">${ICON}</button><div class="meta" style="text-align:center">단어를 듣고 뜻을 고르세요 · 버튼을 누르면 다시 들려요</div>`
      : t === 'guess' ? `${blankP}<div class="meta">${esc(sent.ko)}</div><div class="hint">처음 만나는 단어예요. 해석을 보고 빈칸에 들어갈 단어를 추측해 보세요. 아는 단어부터 지워 가면 쉬워요.${S.pick === 'write' ? ' 처음 한 번만 고르고, 다음부터는 직접 써요.' : ''}</div>`
      : t === 'cloze' ? `${blankP}<div class="meta">${esc(sent.ko)}</div><div class="hint">빈칸에 들어갈 단어 (보기는 원형)</div>`
      : t === 'clozeBare' ? `${blankP}<div class="hint">해석 없이 문맥만 보고 고르세요 (보기는 원형)</div>`
      : `<button class="spk huge" data-say="${esc(plain(sent))}" aria-label="문장 다시 듣기">${ICON}</button>${blankP}<div class="hint">문장을 듣고 빈칸에 들린 단어를 고르세요 (보기는 원형)</div>`;
    body = `${prompt}<div class="opts">${opts.map((o, i) => `<button class="opt" data-oi="${i}"><kbd>${i + 1}</kbd>${esc(isKo ? o.ko : o.w)}</button>`).join('')}</div>
      <button class="idk" data-oi="-1">모르겠어요</button>`;
  } else if (['spell', 'clozeType', 'clozeTypeBare', 'listenType'].includes(t)) {
    const target = (t === 'spell' ? x.w : form(sent)).toLowerCase();
    s.target = target; s.hints = 1;
    const prompt = t === 'spell' ? `<div class="ko">${esc(x.ko)}</div><div class="meta">${esc(x.pos)} · 영어로 쓰세요</div>`
      : t === 'clozeType' ? `${blankP}<div class="meta">${esc(sent.ko)}</div>`
      : t === 'listenType' ? `<button class="spk huge" data-say="${esc(plain(sent))}" aria-label="문장 다시 듣기">${ICON}</button>${blankP}<div class="meta">문장을 듣고 빈칸에 들린 단어를 쓰세요</div>`
      : `${blankP}<div class="meta">${esc(x.pos)} · 해석 없이 문맥만 보고 쓰세요</div>`;
    body = `${prompt}<div class="pat" id="pat" aria-label="글자 수 힌트">${pattern(target, 1)}</div>
      <form class="type" id="tf"><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="답 입력" placeholder="여기에 쓰세요"><button class="btn sm">확인</button></form>
      <div class="hint">${target.length}글자${t !== 'spell' ? ' · 원형으로 써도 정답' : ''} · 엔터로 제출</div>
      <div class="row"><button class="idk" data-hint>힌트: 한 글자 더 보기</button><button class="idk" data-idk>모르겠어요</button></div>`;
  } else if (t === 'speak') {
    s.heard = ''; s.partial = '';
    body = `<p class="sent">${marked(sent)}</p><div class="meta">${esc(sent.ko)}</div>
      <div class="row" style="margin-top:14px">${spkBtn(plain(sent), '예문 듣기')}</div>
      <button class="spk huge" id="mic" aria-label="말하기 시작">${MICI}</button>
      <p class="meta" id="heard" style="text-align:center">마이크를 누르고 예문을 소리 내 읽으세요</p>
      <div class="row" style="justify-content:center"><button class="btn sm" id="b-check">확인</button><button class="idk" data-skip>말하기 어려워요 · 빈칸 쓰기로</button></div>`;
  }
  const peek = ['guess', 'cloze', 'clozeBare', 'clozeType', 'clozeTypeBare', 'speak'].includes(t) ? sentWords(plain(sent), [x.w, form(sent)], '문장 속 모르는 단어', true) : '';
  frame(`<div class="q">${label}${body}${peek}</div><div id="fb"></div>`);
  if (t === 'listen') speak(x.w);
  if (t === 'listenSent' || t === 'listenType') speak(plain(sent));
  const ti = $('#ti'); if (ti) ti.focus();
}

function markOpts(x, chosen) {
  document.querySelectorAll('[data-oi]').forEach(b => { b.disabled = true; const k = +b.dataset.oi; if (k >= 0 && sess.opts[k] === x) b.classList.add('ok'); else if (chosen && sess.opts[k] === chosen) b.classList.add('bad'); });
}
function answer(ok, info = {}) {
  const s = sess; if (s.answered) return; s.answered = true;
  const x = s.x, c = S.cards[x.w], sec = (performance.now() - s.t0) / 1000;
  if (s.type === 'guess') {
    // 추측은 채점하지 않고, 맞히든 틀리든 단어 카드를 펼쳐 보여줍니다.
    if (ok) { s.xp += 5; S.xp += 5; dayRec().xp += 5; save(); }
    markOpts(x, info.chosen);
    const cmp = info.chosen ? `<div class="cmp"><div><small>내가 고른 단어</small><b>${esc(info.chosen.w)}</b><br>${esc(info.chosen.ko)}</div><div><small>빈칸의 단어</small><b>${esc(x.w)}</b><br>${esc(x.ko)}</div></div>` : '';
    $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'new'}"><h3>${ok ? '문맥으로 맞혔어요! +5 XP' : '빈칸의 단어는 이거예요'}</h3>${cmp}${wordCard(x)}
      <p class="next">이제 다른 예문으로 확인해요</p></div>
      <div class="row" style="margin-top:14px"><button class="btn" data-next>외웠어요, 다른 문장으로</button></div>`;
    $('[data-next]').focus({ preventScroll: true });
    $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (canSpeak()) speak(x.w);
    return;
  }
  const typing = ['spell', 'clozeType', 'clozeTypeBare', 'listenType', 'speak'].includes(s.type);
  const hinted = typing && s.hints > 1;
  let g = 0;
  if (ok) { g = info.near ? 1 : sec <= (typing ? 8 : 4) ? 3 : sec <= (typing ? 20 : 10) ? 2 : 1; if (s.type === 'speak' || s.type === 'listenSent') g = Math.max(2, g); if (hinted) g = 1; }
  let res;
  if (s.cur.p) res = { again: !ok, text: ok ? '연습 정답 (복습 일정은 그대로예요)' : '이 연습에서 다시 나와요' };
  else {
    const wasReview = c.st === 'review';
    res = grade(c, g);
    S.recent = [...S.recent, ok ? 1 : 0].slice(-20);
    const d = dayRec(); d.t++; if (ok) d.c++; if (wasReview) d.r++;
    if (wasReview) s.revN++;
  }
  if (ok) { s.right++; const xp = 10 + (g === 3 ? 5 : 0); s.xp += xp; S.xp += xp; dayRec().xp += xp; }
  else {
    s.wrong++; s.missed.add(x.w);
    S.wrong[x.w] = { n: ((S.wrong[x.w] || {}).n || 0) + 1, at: Date.now(), last: info.typed || (info.chosen ? (s.type === 'meaning' || s.type === 'listen' ? info.chosen.ko : info.chosen.w) : '모르겠어요') };
  }
  if (res.again) s.q.splice(Math.min(s.q.length, s.i + 4), 0, { w: x.w, p: s.cur.p });
  save();
  markOpts(x, info.chosen);
  const inp = $('#ti'); if (inp) inp.disabled = true;
  feedback(ok, g, info, res);
}

function feedback(ok, g, info, res) {
  const s = sess, x = s.x, c = S.cards[x.w], sent = s.sent;
  const inSent = CLOZE.includes(s.type) || s.type === 'speak';
  const other = x.ss.find(o => o !== sent);
  let h;
  if (ok) {
    const why = info.near ? '정답이지만 오타가 있어요' : s.hints > 1 && s.type !== 'speak' && s.target ? `정답! 힌트 ${s.hints - 1}개를 써서 조금 일찍 다시 나와요` : g === 3 ? '빠르게 맞혔어요' : g === 1 ? '정답! 조금 오래 걸렸어요' : '정답!';
    h = `<div class="fb ok"><h3>${why}</h3>
      <p><b>${esc(x.w)}</b> · ${esc(x.pos)} · ${esc(x.ko)}</p>
      ${info.near ? `<p class="diff">${diffHtml(diff(info.typed, info.target).ops)}</p>` : ''}
      ${inSent ? `<p class="fs">${marked(sent)}</p>${BARE.includes(s.type) ? `<p class="meta">${esc(sent.ko)}</p>` : ''}${sentWords(plain(sent), [x.w])}` : ''}
      <p class="next">${esc(res.text)}${g ? ` · +${g === 3 ? 15 : 10} XP` : ''}</p></div>`;
  } else {
    let cmp = '';
    if (info.chosen) cmp = `<div class="cmp"><div><small>내가 고른 답</small><b>${esc(info.chosen.w)}</b><br>${esc(info.chosen.ko)}</div><div><small>정답</small><b>${esc(x.w)}</b><br>${esc(x.ko)}</div></div>`;
    if (info.typed) cmp = `<p class="meta">내 답: ${esc(info.typed)}</p><p class="diff">${diffHtml(diff(info.typed, info.target).ops)}</p><p class="meta">노랑은 빠졌거나 바꿔야 할 글자, 빨간 줄은 지울 글자예요.</p>`;
    if (info.heard != null) cmp = `<p class="meta">들린 말: ${esc(info.heard || '(인식된 말 없음)')}</p>`;
    h = `<div class="fb bad"><h3>정답: ${esc(x.w)}</h3>
      <p>${esc(x.pos)} · <b>${esc(x.ko)}</b></p>${cmp}
      <p class="fs">${marked(sent)}</p><p class="meta">${esc(sent.ko)}</p>${sentWords(plain(sent), [x.w])}
      ${other ? `<p class="meta" style="margin-top:12px">다른 예문</p><p class="fs">${marked(other)}</p><p class="meta">${esc(other.ko)}</p>` : ''}
      <div class="tip">${c && c.lapses >= 4 ? '<b>집중 단어</b> · ' : ''}${esc(x.tip)}</div>${etyBox(x.w)}
      <div class="row">${spkBtn(x.w)}${spkBtn(plain(sent), '예문 듣기')}</div>
      <p class="next">${esc(res.text)}</p></div>`;
  }
  $('#fb').innerHTML = h + `<div class="row" style="margin-top:14px"><button class="btn" data-next>계속하기</button></div>`;
  $('[data-next]').focus({ preventScroll: true });
  $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function checkTyped() {
  const s = sess, x = s.x, v = $('#ti').value.trim().toLowerCase();
  if (!v) return;
  const f = form(s.sent).toLowerCase();
  const targets = s.type === 'spell' ? [x.w] : [x.w, f];
  let best = null;
  for (const t of targets) { const d = diff(v, t).dist; if (!best || d < best.d) best = { d, t }; }
  if (best.d === 0) answer(true, {});
  else if (best.d === 1 && best.t.length >= 5) answer(true, { near: true, typed: v, target: best.t });
  else answer(false, { typed: v, target: s.type === 'spell' ? x.w : f });
}
const toks = t => t.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
function checkSpeech() {
  const s = sess, x = s.x;
  const heard = (s.heard + ' ' + s.partial).trim();
  if (dict) dict.stop().catch(() => {});
  const want = toks(plain(s.sent)), got = new Set(toks(heard));
  const hit = want.filter(w => got.has(w)).length / want.length;
  const keyOk = got.has(form(s.sent).toLowerCase()) || got.has(x.w);
  answer(hit >= .7 && keyOk, { heard });
}

function finish() {
  const s = sess, total = s.right + s.wrong, rate = total ? s.right / total : 1;
  const msgs = [];
  if (!s.practice) {
    S.xp += 20; dayRec().xp += 20; s.xp += 20;
    const k = dkey();
    if (S.lastDay !== k) { S.streak = S.lastDay === dkey(addDays(Date.now(), -1)) ? S.streak + 1 : 1; S.lastDay = k; }
    S.extra = 0;
    if (total >= 5 && rate < .6 && !S.slow) { S.slow = true; msgs.push('정답률이 60%보다 낮아서 내일은 새 단어를 절반으로 줄이고 복습에 집중할게요.'); }
    else if (S.slow && rate >= .75) { S.slow = false; msgs.push('정답률이 회복됐어요. 내일부터 원래 목표로 돌아가요.'); }
    if (mode() === 'hard') msgs.push('최근 정답률이 85% 이상이라 더 헷갈리는 보기를 내고 있어요.');
    save();
  }
  const missed = [...s.missed];
  $('#v-learn').innerHTML = `<div class="learn"><div class="q done">
    <span class="qtype">${s.practice ? '오답 연습 완료' : '학습 완료'}</span>
    <div class="big" style="margin:16px 0 8px">${s.practice ? '오답을 다시 짚었어요' : `${streakNow()}일째 학습 완료!`}</div>
    <div class="stats">
      <div class="stat"><b>${Math.round(rate * 100)}%</b><span>정답률</span></div>
      <div class="stat"><b>${s.practice ? s.q.length : s.newN + '·' + s.revN}</b><span>${s.practice ? '문제' : '새 단어·복습'}</span></div>
      <div class="stat"><b>+${s.xp}</b><span>XP</span></div>
    </div>
    ${msgs.map(m => `<p class="note">${esc(m)}</p>`).join('')}
    ${missed.length ? `<p>이번에 틀린 단어: ${missed.map(w => `<b>${esc(w)}</b>`).join(', ')}</p>` : '<p>틀린 단어 없이 끝냈어요.</p>'}
    <div class="row" style="justify-content:center;margin-top:16px">
      ${missed.length ? '<button class="btn" id="b-redo">틀린 단어 다시 풀기</button>' : ''}
      <button class="btn ${missed.length ? 'ghost sm' : ''}" data-quit>홈으로</button></div>
  </div></div>`;
  s.done = missed;
}

// ── 오답노트
function wrongView() {
  const el = $('#v-wrong');
  const rows = Object.entries(S.wrong).sort((a, b) => b[1].at - a[1].at);
  if (!rows.length) { el.innerHTML = `<div class="empty"><b>아직 틀린 단어가 없어요</b>학습하다 틀린 단어가 여기에 모여요. 내가 고른 답과 함께 보여줘요.</div>`; return; }
  el.innerHTML = `<div class="toolbar"><h2 style="font-size:32px;flex:1">오답노트 ${rows.length}개</h2><button class="btn" id="b-wp">오답 연습 (최대 20개)</button></div>
    <p class="note" style="margin-top:-6px">오답 연습은 복습 일정을 바꾸지 않아요. 일정은 매일 학습에서 조정돼요.</p>
    <div class="list">${rows.map(([w, r]) => { const x = byW[w], c = S.cards[w]; if (!x) return ''; return `<div class="item">
      <h3>${esc(w)} <small>${r.n}번 틀림</small></h3>
      <p><b>${esc(x.ko)}</b> · ${esc(x.pos)}</p>
      <p class="meta">마지막 내 답: ${esc(r.last || '')}</p>
      <p class="meta">${marked(x.ss[0])}</p>
      <p>${c && c.lapses >= 4 ? '<span class="tag hot">집중 단어</span> ' : ''}<span class="tag">${STAGES[stage(c)]}</span></p></div>`; }).join('')}</div>`;
}

// ── 단어장
let lf = { q: '', lv: 0, tp: '' };
function listView() {
  const el = $('#v-list');
  if (!el.dataset.ready) {
    el.innerHTML = `<div class="toolbar"><input id="lq" type="search" placeholder="단어나 뜻 검색" aria-label="검색">
      <div class="row">${[0, ...LV.map(l => l.lv)].map(l => `<button class="chip" data-lv="${l}" aria-pressed="${lf.lv === l}">${l ? l + ' ' + esc(lvName(l)) : '전체'}</button>`).join('')}</div>
      <div class="row">${[['', '모든 주제'], ['토익', '토익'], ['스피치', '스피치'], ['고급', '고급']].map(([k, l]) => `<button class="chip" data-tp="${k}" aria-pressed="${lf.tp === k}">${l}</button>`).join('')}</div></div><div class="list" id="ll"></div>`;
    el.dataset.ready = '1';
  }
  document.querySelectorAll('[data-lv]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.lv === lf.lv)));
  document.querySelectorAll('[data-tp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tp === lf.tp)));
  const q = lf.q.toLowerCase();
  const rows = W.filter(x => (!lf.lv || x.lv === lf.lv) && (!lf.tp || (lf.tp === '고급' ? x.adv : x.tag === lf.tp)) && (!q || x.w.includes(q) || x.ko.includes(q)));
  $('#ll').innerHTML = rows.length ? rows.map(x => { const c = S.cards[x.w], st = stage(c);
    const nx = c && c.st === 'review' ? Math.round((c.due - sod()) / 864e5) : null;
    return `<div class="item"><h3>${esc(x.w)} <small>${x.lv}레벨 · ${esc(x.tag)}${x.adv ? ' · 고급' : ''}</small></h3><p><b>${esc(x.ko)}</b> · ${esc(x.pos)}</p>
      <p><span class="tag" style="${st ? `background:${SCOL[st]};color:${st === 1 ? '#1d1b3a' : '#fff'}` : ''}">${STAGES[st]}</span>
      ${nx != null ? `<span class="meta"> · ${nx <= 0 ? '오늘 복습' : nx + '일 뒤 복습'}</span>` : ''}</p></div>`; }).join('')
    : '<div class="empty"><b>찾는 단어가 없어요</b>검색어를 바꿔 보세요.</div>';
}
addEventListener('claude:export', e => e.detail.setRows('#ll', W.map(x => { const c = S.cards[x.w]; return { 단어: x.w, 레벨: x.lv, 주제: x.tag, 품사: x.pos, 뜻: x.ko, 예문: x.ss.map(plain).join(' / '), 해석: x.ss.map(o => o.ko).join(' / '), 단계: STAGES[stage(c)], '다음 복습': c && c.st === 'review' ? dkey(c.due) : '' }; })));

// ── 실전 연습: 듣기 · 말하기 · 문법(Part 5) · 독해(Part 7)
// 단어 앱이 못 채우는 네 가지(듣기 속도, 말하기, 문법, 긴 지문 읽기)를 시험·실제 상황 형식으로 연습해요.
const GR = window.GRAMMAR || [], RD = window.READING || [];
const RATES = [0.8, 0.9, 1, 1.1, 1.25, 1.4], RATE_GOAL = 3; // 1.0배 = 보통 원어민 속도, 목표 1.1배
const rlabel = r => (r === 1 ? '1.0' : String(r)) + '배';
const WPM_GOAL = 150; // 토익 Part 7을 시간 안에 풀려면 분당 150단어 안팎이 필요해요
let dr = null, dtick = 0;
// 문법·독해 단계: 1 초급 · 2 중급 · 3 고급. 처음에는 단어 레벨에 맞춰 시작하고, 잘하면 올라가요
const LV3N = ['', '초급', '중급', '고급'];
const lv3 = () => (S.level || 1) <= 2 ? 1 : S.level <= 4 ? 2 : 3;
const gLv = () => S.px.gl || lv3(), rLv = () => S.px.rl || lv3();
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const mmss = s => Math.floor(s / 60) + ':' + pad(Math.floor(s % 60));
const pick1 = a => a[Math.floor(Math.random() * a.length)];
const stemOf = w => w.length > 4 ? w.slice(0, w.length - (/[ey]$/.test(w) ? 1 : 0)) : w;
// 순서를 지키며 겹치는 단어(LCS): 몇 단어를 맞게 썼는지·말했는지
function lcsHit(want, got) {
  const m = want.length, n = got.length, d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = want[i - 1] === got[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
  const hit = new Array(m).fill(false); let i = m, j = n;
  while (i && j) { if (want[i - 1] === got[j - 1]) { hit[i - 1] = true; i--; j--; } else if (d[i - 1][j] >= d[i][j - 1]) i--; else j--; }
  return { n: d[m][n], hit };
}
const wdiff = (want, r) => `<p class="wdiff">${want.map((w, i) => r.hit[i] ? esc(w) : `<span class="m">${esc(w)}</span>`).join(' ')}</p>`;
// 배운 단어의 예문으로 연습해요 (배운 단어가 적으면 지금 레벨까지의 단어)
function sentPool() {
  let ws = Object.keys(S.cards).filter(w => byW[w]);
  if (ws.length < 12) ws = W.filter(x => x.lv <= Math.max(1, S.level || 1)).map(x => x.w);
  return ws;
}
function drFrame(inner) {
  const pct = Math.round(dr.i / dr.n * 100);
  $('#v-learn').innerHTML = `<div class="learn">
    <div class="top"><button class="x" ${dr.back === 'master' ? 'data-mquit' : 'data-dquit'} aria-label="그만하기">✕</button><div class="bar"><i style="width:${pct}%"></i></div><span class="meta">${dr.i}/${dr.n}</span></div>
    ${inner}</div>`;
}
function drBegin(d) { clearInterval(dtick); sess = null; pt = null; dr = d; tab = 'learn'; show('learn'); }
function drCount(ok) { const d = dayRec(); d.t++; dr.done++; if (ok) { d.c++; dr.right++; S.xp += 5; d.xp += 5; } }
const nextRow = (label = '계속하기') => `<div class="row" style="margin-top:14px"><button class="btn" data-dnext>${label}</button></div>`;
function drShowFb(h, label) { $('#fb').innerHTML = h + nextRow(label); const n = $('[data-dnext]'); if (n) n.focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
function drNext() { dr.i++; ({ lis: lisStep, spk: spkStep, gram: gramStep, ms: msStep, mx: msStep, build: buildStep })[dr.kind](); }
function drDone(title, stats, msgs, extra = '') {
  clearInterval(dtick);
  const k = dr.kind; dr = null; save();
  $('#v-learn').innerHTML = `<div class="learn"><div class="q done">
    <span class="qtype">${esc(title)}</span>
    <div class="stats">${stats.map(([b, l]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(l)}</span></div>`).join('')}</div>
    ${msgs.filter(Boolean).map(m => `<p class="note">${esc(m)}</p>`).join('')}${extra}
    <div class="row" style="justify-content:center;margin-top:18px"><button class="btn" data-dgo="${k}">한 번 더</button><button class="btn ghost sm" data-dquit>실전 연습으로</button></div>
  </div></div>`;
}
function tickStart() {
  clearInterval(dtick);
  dtick = setInterval(() => {
    const el = $('#tm'); if (!el || !dr || !dr.cur || dr.cur.answered) return clearInterval(dtick);
    const s = (Date.now() - dr.cur.t0) / 1000;
    el.textContent = mmss(s) + ' · 목표 ' + mmss(dr.goal); el.classList.toggle('over', s > dr.goal);
  }, 1000);
}

// ── 듣기 훈련: 글자 없이 소리만 듣고 풀기. 잘 들으면 다음 회차 속도가 올라가요
function startListen() {
  if (!canSpeak()) { toast('이 기기에서는 소리를 낼 수 없어요'); return; }
  const pool = sentPool();
  const items = shuffle(pool).slice(0, 10).map((w, i) => { const x = byW[w]; return { x, s: pick1(x.ss), t: i % (S.px.lr >= RATE_GOAL ? 2 : 3) === (S.px.lr >= RATE_GOAL ? 1 : 2) ? 'dict' : 'mean' }; });
  drBegin({ kind: 'lis', items, pool, i: 0, n: items.length, right: 0, done: 0, plays: 0, rate: RATES[S.px.lr] });
  lisStep();
}
function lisPlay(r) { const it = dr.items[dr.i]; if (!r) dr.cur.plays++; speak(plain(it.s), r || dr.rate); const p = $('#plays'); if (p && !dr.cur.answered) p.textContent = `${dr.cur.plays}번 들었어요 · 한 번에 알아듣는 게 목표예요`; }
function lisStep() {
  if (dr.i >= dr.n) return lisDone();
  const it = dr.items[dr.i]; dr.cur = { plays: 0, answered: false, pick: null };
  const head = `<div class="qhead"><span class="qtype">듣기 훈련 · ${rlabel(dr.rate)} · ${it.t === 'mean' ? '듣고 뜻 고르기' : '문장 받아쓰기'}</span></div>`;
  const play = `<button class="spk huge" data-lplay aria-label="문장 다시 듣기">${ICON}</button><p class="meta" style="text-align:center" id="plays">글자 없이 소리만 듣고 풀어요</p>`;
  let body;
  if (it.t === 'mean') {
    const others = shuffle(dr.pool.filter(w => w !== it.x.w)).slice(0, 3).map(w => pick1(byW[w].ss));
    const opts = dr.cur.opts = shuffle([it.s, ...others]);
    body = `<div class="opts">${opts.map((o, i) => `<button class="opt" data-di="${i}"><kbd>${i + 1}</kbd>${esc(o.ko)}</button>`).join('')}</div><button class="idk" data-di="-1">잘 안 들려요</button>`;
  } else {
    body = `<form class="type" id="df"><input id="dti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="들린 문장" placeholder="들린 문장을 그대로 쓰세요"><button class="btn sm">확인</button></form>
      <div class="hint">${toks(plain(it.s)).length}단어 · 대소문자와 문장 부호는 안 봐요 · 80% 이상 맞으면 정답</div>
      <button class="idk" data-dgive>잘 안 들려요</button>`;
  }
  drFrame(`<div class="q">${head}${play}${body}</div><div id="fb"></div>`);
  lisPlay();
  const ti = $('#dti'); if (ti) ti.focus();
}
function lisAnswer(ok, extra = '') {
  const it = dr.items[dr.i]; dr.cur.answered = true; drCount(ok); dr.plays += dr.cur.plays;
  document.querySelectorAll('[data-di]').forEach(b => { b.disabled = true; const k = +b.dataset.di; if (k >= 0 && dr.cur.opts && dr.cur.opts[k] === it.s) b.classList.add('ok'); else if (k >= 0 && k === dr.cur.pick) b.classList.add('bad'); });
  const ti = $('#dti'); if (ti) ti.disabled = true;
  save();
  drShowFb(`<div class="fb ${ok ? 'ok' : 'bad'}"><h3>${ok ? (dr.cur.plays <= 1 ? '한 번에 알아들었어요' : '정답!') : '이렇게 말했어요'}</h3>${extra}
    <p class="sent">${marked(it.s)}</p><p class="meta">${esc(it.s.ko)}</p>
    <div class="row"><button class="spk" data-lagain>${ICON}다시 듣기 (${rlabel(dr.rate)})</button><button class="spk" data-lslow>${ICON}느리게 듣기</button></div>
    ${ok ? '' : '<p class="next">글자를 보면서 한 번 더 들어 보세요. 소리와 글자를 맞춰 보면 다음엔 들려요.</p>'}</div>`);
}
function lisCheck() {
  const it = dr.items[dr.i], v = $('#dti').value.trim(); if (!v) return;
  const want = toks(plain(it.s)), r = lcsHit(want, toks(v));
  lisAnswer(r.n / want.length >= .8, `<p class="meta">내 답: ${esc(v)}</p>${wdiff(want, r)}<p class="meta">맞힌 단어 ${r.n}/${want.length}${r.n < want.length ? ' · 노란 단어를 놓쳤어요' : ''}</p>`);
}
function lisDone() {
  const acc = dr.done ? dr.right / dr.done : 0, ap = dr.plays / Math.max(1, dr.done), li = S.px.lr;
  let msg = '';
  if (dr.done >= 6) {
    if (acc >= .8 && ap <= 1.6 && li < RATES.length - 1) { S.px.lr = li + 1; msg = `잘 들었어요. 다음 듣기는 ${rlabel(RATES[li + 1])}로 빨라져요.`; }
    else if (acc < .5 && li > 0) { S.px.lr = li - 1; msg = `조금 빨랐어요. 다음 듣기는 ${rlabel(RATES[li - 1])}로 천천히 해요.`; }
    else msg = `다음에도 ${rlabel(RATES[li])}로 연습해요. 정답률 80% 이상에 다시 듣기를 줄이면 빨라져요.`;
    S.px.lh.push({ at: Date.now(), acc, r: RATES[li] }); S.px.lh = S.px.lh.slice(-30);
  }
  drDone('듣기 훈련 완료', [[Math.round(acc * 100) + '%', '정답률'], [ap.toFixed(1) + '번', '문장당 들은 횟수'], [rlabel(RATES[li]), '이번 속도']],
    [msg, '1.0배가 보통 원어민 속도예요. 1.1배를 편하게 알아들으면 토익 듣기 속도에 여유가 생겨요.']);
}

// ── 말하기: 따라 말하기 → 해석 보고 말하기 → 단어로 내 문장 만들기
const SPKN = { shadow: '따라 말하기', trans: '해석 보고 영어로 말하기', free: '이 단어로 내 문장 말하기' };
function startSpeak() {
  const good = S.px.sh.length >= 2 && avg(S.px.sh.slice(-2).map(h => h.acc)) >= .75;
  const types = good ? ['shadow', 'shadow', 'trans', 'trans', 'trans', 'free', 'free', 'free'] : ['shadow', 'shadow', 'shadow', 'trans', 'trans', 'trans', 'free', 'free'];
  const items = shuffle(sentPool()).slice(0, 8).map((w, i) => { const x = byW[w]; return { x, s: pick1(x.ss), t: types[i] }; });
  drBegin({ kind: 'spk', items, i: 0, n: items.length, right: 0, done: 0, heard: '', partial: '' });
  spkStep();
}
function spkStep() {
  if (dr.i >= dr.n) return spkDone();
  const it = dr.items[dr.i]; dr.cur = { answered: false }; dr.heard = ''; dr.partial = '';
  const head = `<div class="qhead"><span class="qtype">말하기 · ${SPKN[it.t]}</span></div>`;
  const prompt = it.t === 'shadow' ? `<p class="sent">${marked(it.s)}</p><p class="meta">${esc(it.s.ko)}</p><div class="row" style="margin-top:12px">${spkBtn(plain(it.s), '예문 듣기')}</div><div class="hint">먼저 듣고, 같은 속도와 억양으로 따라 말하세요.</div>`
    : it.t === 'trans' ? `<p class="sent">${esc(it.s.ko)}</p><div class="meta">핵심 단어: <b>${esc(it.x.w)}</b> · ${esc(it.x.ko)}</div><div class="hint">해석을 보고 영어로 말하세요. 예문과 똑같지 않아도 핵심 단어를 넣고 60% 이상 비슷하면 정답이에요.</div>`
    : `<div class="word">${esc(it.x.w)}</div><div class="meta">${esc(it.x.pos)} · ${esc(it.x.ko)}</div><div class="hint">이 단어를 넣어 다섯 단어 이상인 내 문장을 말하세요. 회의나 이메일 상황을 떠올리면 쉬워요.</div>`;
  const ctrl = dict ? `<button class="spk huge" id="mic" aria-label="말하기 시작">${MICI}</button>
      <p class="meta" id="heard" style="text-align:center">마이크를 누르고 말하세요. 다 말하면 확인을 누르세요.</p>
      <div class="row" style="justify-content:center"><button class="btn sm" id="b-dcheck">확인</button><button class="idk" data-dself>마이크 없이 하기</button></div>`
    : `<p class="meta" style="text-align:center;margin-top:18px">이 기기에서는 음성 인식을 쓸 수 없어요. 소리 내어 말한 다음 예시와 비교해 보세요.</p>
      <div class="row" style="justify-content:center"><button class="btn sm" data-dself>말했어요 · 예시 보기</button></div>`;
  drFrame(`<div class="q">${head}${prompt}${ctrl}</div><div id="fb"></div>`);
}
function spkRef(it) {
  return it.t === 'free' ? `<p class="meta" style="margin-top:10px">예문과 비교해 보세요</p>${it.x.ss.map(s => `<p>${marked(s)}</p>`).join('')}`
    : `<p class="sent">${marked(it.s)}</p><p class="meta">${esc(it.s.ko)}</p>`;
}
function spkCheck() {
  const it = dr.items[dr.i], heard = (dr.heard + ' ' + dr.partial).trim();
  if (dict) dict.stop().catch(() => {});
  const got = toks(heard), want = toks(plain(it.s)), f = form(it.s).toLowerCase();
  const keyOk = got.some(t => t === f || t.startsWith(stemOf(it.x.w)));
  const r = lcsHit(want, got), p = r.n / want.length;
  const ok = it.t === 'shadow' ? p >= .7 && keyOk : it.t === 'trans' ? p >= .6 && keyOk : keyOk && got.length >= 5;
  dr.cur.answered = true; drCount(ok); save();
  const detail = it.t === 'free' ? `<p class="meta">${keyOk ? '핵심 단어를 넣었어요' : '핵심 단어가 안 들렸어요'} · ${got.length}단어${got.length < 5 ? ' (다섯 단어 이상으로)' : ''}</p>`
    : `${wdiff(want, r)}<p class="meta">예문과 겹친 단어 ${r.n}/${want.length}${keyOk ? '' : ' · 핵심 단어가 안 들렸어요'}</p>`;
  const title = ok ? { shadow: '잘 따라 했어요', trans: '잘 말했어요', free: '좋은 문장이에요' }[it.t] : '한 번 더 들어 보고 말해 보세요';
  drShowFb(`<div class="fb ${ok ? 'ok' : 'bad'}"><h3>${title}</h3><p class="meta">들린 말: ${esc(heard || '(인식된 말 없음)')}</p>${detail}${spkRef(it)}
    <div class="row">${spkBtn(plain(it.s), '예문 듣기')}</div></div>`);
}
// 마이크 없이: 소리 내어 말한 뒤 예시를 보고 스스로 채점
function spkSelf() {
  const it = dr.items[dr.i]; if (dict) dict.stop().catch(() => {});
  dr.cur.answered = true;
  $('#fb').innerHTML = `<div class="fb new"><h3>예시와 비교해 보세요</h3>${spkRef(it)}<div class="row">${spkBtn(plain(it.s), '예문 듣기')}</div></div>
    <div class="row" style="margin-top:14px"><button class="btn" data-dselfok="1">비슷하게 말했어요</button><button class="btn ghost sm" data-dselfok="0">막혔어요</button></div>`;
  $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function spkDone() {
  const acc = dr.done ? dr.right / dr.done : 0;
  if (dr.done) { S.px.sh.push({ at: Date.now(), acc }); S.px.sh = S.px.sh.slice(-30); }
  drDone('말하기 완료', [[Math.round(acc * 100) + '%', '잘 말한 비율'], [String(dr.done), '문장'], ['3단계', '따라→해석→내 문장']],
    [acc >= .75 ? '배운 단어가 입에서 나오고 있어요. 내 문장 만들기를 늘리면 실제 회화에 가까워져요.' : '막힌 문장은 예문 듣기를 두세 번 따라 한 다음 다시 말해 보세요. 따라 말하기가 쌓이면 해석 보고 말하기가 쉬워져요.']);
}

// ── 문법 (토익 Part 5): 틀린 문제는 다음 회차에, 약한 유형은 먼저
function typeAcc() {
  const t = {};
  for (const q of GR) { const r = S.px.g[q.id]; if (!r) continue; const o = t[q.type] || (t[q.type] = { n: 0, ok: 0 }); o.n += r.n; o.ok += r.ok; }
  for (const k in t) t[k].p = t[k].ok / t[k].n;
  return t;
}
function startGram() {
  if (!GR.length) return;
  const P = S.px; P.gs++; P.gl = gLv();
  const L = P.gl, ta = typeAcc(), pa = q => ta[q.type] ? ta[q.type].p : .5;
  // 틀린 문제 복습(최대 3) → 지금 단계의 새 문제(약한 유형부터, 7문제까지) → 아래 단계 새 문제 → 오래된 복습
  const due = shuffle(GR.filter(q => q.lv <= L && P.g[q.id] && P.g[q.id].miss && P.g[q.id].due <= P.gs)).slice(0, 3);
  const at = shuffle(GR.filter(q => q.lv === L && !P.g[q.id])).sort((a, b) => pa(a) - pa(b));
  const low = shuffle(GR.filter(q => q.lv < L && !P.g[q.id]));
  const seen = GR.filter(q => q.lv <= L && P.g[q.id] && !due.includes(q)).sort((a, b) => P.g[a.id].due - P.g[b.id].due);
  const pickd = [...due];
  for (const q of at) if (pickd.length < 7) pickd.push(q);
  for (const q of [...low, ...at, ...seen]) if (pickd.length < 10 && !pickd.includes(q)) pickd.push(q);
  const items = shuffle(pickd).map(q => ({ q, order: shuffle([0, 1, 2, 3]) }));
  drBegin({ kind: 'gram', items, i: 0, n: items.length, right: 0, done: 0, secs: [], miss: [], goal: 20, lv: L, atN: 0, atOk: 0 });
  gramStep();
}
function gramStep() {
  if (dr.i >= dr.n) return gramDone();
  const it = dr.items[dr.i], q = it.q; dr.cur = { answered: false, t0: Date.now() };
  const again = S.px.g[q.id] && S.px.g[q.id].miss;
  drFrame(`<div class="q"><div class="qhead"><span class="qtype">문법 ${LV3N[q.lv]} · ${esc(q.type)}${again ? ' · 지난번에 틀린 문제' : ''}</span><span class="tm" id="tm">0:00 · 목표 0:20</span></div>
    <p class="sent">${esc(q.q).replace('___', '<u>&nbsp;</u>')}</p>
    <div class="opts">${it.order.map((k, i) => `<button class="opt" data-di="${i}"><kbd>${i + 1}</kbd>${esc(q.opts[k])}</button>`).join('')}</div>
    <button class="idk" data-di="-1">모르겠어요</button>${sentWords(q.q.replace('___', ' '), q.opts, '문장 속 모르는 단어', true)}</div><div id="fb"></div>`);
  tickStart();
}
function gramAnswer(k) {
  const it = dr.items[dr.i], q = it.q, sec = (Date.now() - dr.cur.t0) / 1000;
  dr.cur.answered = true; clearInterval(dtick);
  const chosen = k >= 0 ? it.order[k] : -1, ok = chosen === q.a;
  document.querySelectorAll('[data-di]').forEach(b => { b.disabled = true; const j = +b.dataset.di; if (j >= 0 && it.order[j] === q.a) b.classList.add('ok'); else if (j >= 0 && j === k) b.classList.add('bad'); });
  drCount(ok); dr.secs.push(sec);
  if (q.lv === dr.lv) { dr.atN++; if (ok) dr.atOk++; }
  const r = S.px.g[q.id] || (S.px.g[q.id] = { n: 0, ok: 0, miss: false, due: 0 });
  r.n++;
  if (ok) { r.ok++; r.due = S.px.gs + (r.miss ? 3 : 8); r.miss = false; } else { r.miss = true; r.due = S.px.gs + 1; dr.miss.push(q.type); }
  save();
  const full = esc(q.q).replace('___', `<mark>${esc(q.opts[q.a])}</mark>`);
  drShowFb(`<div class="fb ${ok ? 'ok' : 'bad'}"><h3>${ok ? `정답 · ${Math.round(sec)}초` : `정답: ${esc(q.opts[q.a])}`}</h3>
    <p class="sent">${full}</p>${sentWords(q.q.replace('___', ' '), [q.opts[q.a]])}<div class="tip">${esc(q.ex)}</div>
    ${sec > 20 ? `<p class="next">${Math.round(sec)}초 걸렸어요. Part 5는 한 문제 20초 안팎으로 풀어야 독해 시간이 남아요.</p>` : ''}
    ${ok ? '' : '<p class="next">이 문제는 다음 문법 연습에서 다시 나와요.</p>'}</div>`);
}
function gramDone() {
  const acc = dr.done ? dr.right / dr.done : 0, sec = avg(dr.secs) || 0;
  const P = S.px, L = dr.lv, atAcc = dr.atN ? dr.atOk / dr.atN : acc;
  let lvMsg = '';
  if (dr.done) { P.gh.push({ at: Date.now(), acc, sec, lv: L }); P.gh = P.gh.slice(-30); }
  if (dr.atN >= 5 && atAcc >= .8 && L < 3) { P.gl = L + 1; lvMsg = `${LV3N[L]} 문제를 ${Math.round(atAcc * 100)}% 맞혔어요. 다음 문법은 ${LV3N[L + 1]} 문제가 나와요.`; }
  else if (dr.done >= 6 && acc < .5 && L > 1) { P.gl = L - 1; lvMsg = `조금 어려웠어요. 다음 문법은 ${LV3N[L - 1]} 문제로 다지고 다시 올라가요.`; }
  else lvMsg = L < 3 ? `지금 ${LV3N[L]} 단계예요. ${LV3N[L]} 문제를 80% 이상 맞히면 ${LV3N[L + 1]}으로 올라가요.` : '고급 단계예요. 도치, 가정법, 짝꿍 어휘까지 토익 고득점 유형이에요.';
  const weak = [...new Set(dr.miss)];
  const seen = GR.filter(q => S.px.g[q.id]).length;
  drDone('문법 연습 완료', [[Math.round(acc * 100) + '%', '정답률'], [Math.round(sec) + '초', '문제당 평균'], [`${seen}/${GR.length}`, '풀어 본 문제']],
    [lvMsg, weak.length ? `다시 볼 유형: ${weak.join(', ')}. 틀린 문제는 다음 회차에 다시 나와요.` : '틀린 문제 없이 끝냈어요.', sec > 20 ? '정답률을 지키면서 문제당 20초를 목표로 속도를 올려 보세요.' : '']);
}

// ── 독해 (토익 Part 7): 시간을 재고 분당 읽은 단어 수를 기록
const wcount = t => t.split(/\s+/).filter(Boolean).length;
function wordsIn(text) {
  const lt = ' ' + text.toLowerCase().replace(/[^a-z]+/g, ' ') + ' ';
  return W.filter(x => x.w.length > 4 ? lt.includes(' ' + stemOf(x.w)) : lt.includes(' ' + x.w + ' ') || lt.includes(' ' + x.w + 's ')).sort((a, b) => b.lv - a.lv).slice(0, 12); // 어려운 단어부터
}
function startRead(id) {
  if (!RD.length) return;
  const P = S.px, R = P.r; P.rl = rLv();
  // 지금 단계의 안 읽은 지문 → 아래 단계의 안 읽은 지문 → 정답률이 낮았던 지문
  let p = id ? RD.find(x => x.id === id) : RD.find(x => x.lv === P.rl && !R[x.id]) || RD.find(x => x.lv < P.rl && !R[x.id]);
  if (!p) p = RD.filter(x => x.lv <= P.rl).sort((a, b) => R[a.id].ok / R[a.id].n - R[b.id].ok / R[b.id].n || R[a.id].at - R[b.id].at)[0];
  const qs = p.qs.map(q => ({ q: q[0], o: q[1], a: q[2] - 1, ex: q[3], order: q[4] ? [0, 1, 2, 3] : shuffle([0, 1, 2, 3]), pick: -1 }));
  drBegin({ kind: 'read', p, qs, i: 0, n: qs.length, right: 0, done: 0, goal: qs.length * 60, cur: { answered: false, t0: Date.now() } });
  const paras = p.text.split(/\n\s*\n/).map(t => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('');
  drFrame(`<div class="q read"><div class="qhead"><span class="qtype">독해 ${LV3N[p.lv]} · ${esc(p.kind)} · ${wcount(p.text)}단어</span><span class="tm" id="tm">0:00 · 목표 ${mmss(dr.goal)}</span></div>
    <div class="psg">${paras}</div>
    ${qs.map((q, qi) => `<div class="rq"><p class="rqq"><b>${qi + 1}.</b> ${esc(q.q)}</p><div class="opts">${q.order.map((k, i) => `<button class="opt" data-ri="${qi}:${i}" aria-pressed="false"><kbd>${'ABCD'[i]}</kbd>${esc(q.o[k])}</button>`).join('')}</div></div>`).join('')}
    <div class="row" style="margin-top:18px"><button class="btn" id="b-rsub" disabled>답 제출</button><span class="meta" id="rleft">${qs.length}문제 남음</span></div></div><div id="fb"></div>`);
  tickStart();
}
function readPick(qi, i) {
  if (dr.cur.answered) return;
  dr.qs[qi].pick = i;
  document.querySelectorAll(`[data-ri^="${qi}:"]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ri === qi + ':' + i)));
  const left = dr.qs.filter(q => q.pick < 0).length;
  dr.i = dr.n - left; $('.top .bar i').style.width = Math.round(dr.i / dr.n * 100) + '%'; $('.top .meta').textContent = dr.i + '/' + dr.n;
  $('#rleft').textContent = left ? left + '문제 남음' : '다 골랐어요';
  $('#b-rsub').disabled = !!left;
}
function readSubmit() {
  const p = dr.p, sec = Math.max(1, (Date.now() - dr.cur.t0) / 1000); dr.cur.answered = true; clearInterval(dtick);
  let ok = 0;
  dr.qs.forEach((q, qi) => {
    const good = q.order[q.pick] === q.a; if (good) ok++; drCount(good);
    document.querySelectorAll(`[data-ri^="${qi}:"]`).forEach(b => { b.disabled = true; const i = +b.dataset.ri.split(':')[1]; if (q.order[i] === q.a) b.classList.add('ok'); else if (i === q.pick) b.classList.add('bad'); });
  });
  const wpm = wcount(p.text) / (sec / 60), n = dr.qs.length, real = wpm <= 450; // 분당 450단어보다 빠르면 읽지 않고 고른 것으로 보고 속도 기록에서 빼요
  S.px.r[p.id] = { ok, n, sec: Math.round(sec), wpm: real ? Math.round(wpm) : null, at: Date.now() };
  // 단계 조정: 지금 단계 지문 최근 두 개를 모두 80% 이상 맞히면 올라가고, 두 개 모두 50%보다 낮으면 내려가요
  const L = S.px.rl, mine = RD.filter(x => x.lv === L && S.px.r[x.id]).map(x => S.px.r[x.id]).sort((a, b) => a.at - b.at).slice(-2);
  let lvMsg = '';
  if (p.lv === L && mine.length === 2 && mine.every(r => r.ok / r.n >= .8) && L < 3) { S.px.rl = L + 1; lvMsg = `${LV3N[L]} 지문 두 개를 잘 풀었어요. 다음 지문은 ${LV3N[L + 1]}${L + 1 === 3 ? '(이중 지문, 문장 넣기)' : ''}으로 올라가요.`; }
  else if (p.lv === L && mine.length === 2 && mine.every(r => r.ok / r.n < .5) && L > 1) { S.px.rl = L - 1; lvMsg = `다음 지문은 ${LV3N[L - 1]}으로 다지고 다시 올라가요.`; }
  save();
  const vocab = wordsIn(p.text);
  $('#fb').innerHTML = `<div class="fb ${ok === n ? 'ok' : 'bad'}"><h3>${ok}/${n} 정답 · ${mmss(sec)}</h3>
    <p>${!real ? '너무 빨리 풀어서 이번 속도는 기록하지 않았어요. 지문을 읽고 풀어 보세요.' : `분당 <b>${Math.round(wpm)}</b>단어 · ${sec > dr.goal ? `목표(${mmss(dr.goal)})보다 ${mmss(sec - dr.goal)} 더 걸렸어요` : ok === n ? '토익 속도 안에 다 맞혔어요' : '시간은 충분해요. 속도보다 정확도를 먼저 올려 보세요'}`}</p>
    ${dr.qs.map((q, qi) => `<p class="meta" style="margin-top:10px"><b>${qi + 1}. ${q.order[q.pick] === q.a ? '정답' : '오답 · 정답은 ' + esc(q.o[q.a])}</b></p><p>${esc(q.ex)}</p>`).join('')}
    ${vocab.length ? `<p class="meta" style="margin-top:14px">이 지문에 나온 단어장 단어</p><div class="vchips">${vocab.map(x => `<span><b>${esc(x.w)}</b> ${esc(x.ko)}</span>`).join('')}</div>` : ''}
    ${lvMsg ? `<p><b>${esc(lvMsg)}</b></p>` : ''}
    <p class="next">토익 Part 7은 문제당 1분 안팎이에요. 처음엔 정확하게, 익숙해지면 분당 ${WPM_GOAL}단어를 목표로 하세요.</p></div>
    <div class="row" style="margin-top:14px"><button class="btn" data-dgo="read">다음 지문</button><button class="btn ghost sm" data-dquit>실전 연습으로</button></div>`;
  $('#fb').scrollIntoView({ block: 'start', behavior: 'smooth' });
  dr = { kind: 'read', over: true };
}

// ── 실전 연습 화면: 토익 준비도 + 네 가지 연습
function readiness() {
  const P = S.px, toe = W.filter(x => x.tag === '토익' && !x.adv), toeK = toe.filter(x => stage(S.cards[x.w]) >= 2).length;
  const ga = avg(P.gh.slice(-3).map(h => h.acc)), gseen = GR.filter(q => P.g[q.id]).length;
  const rds = Object.values(P.r).sort((a, b) => a.at - b.at), rw = avg(rds.filter(r => r.wpm).slice(-3).map(r => r.wpm)), racc = avg(rds.slice(-3).map(r => r.ok / r.n));
  const sa = avg(P.sh.slice(-3).map(h => h.acc));
  return [
    { k: 'word', ic: 'book', t: '토익 단어', p: toeK / toe.length, v: `${toeK}/${toe.length}개 익숙해짐`, n: '토익 실전 단어 중 "익숙해짐" 이상' },
    { k: 'lis', ic: 'ear', t: '듣기 속도', p: Math.min(1, (P.lr + 1) / (RATE_GOAL + 1)), v: `${rlabel(RATES[P.lr])} · 목표 ${rlabel(RATES[RATE_GOAL])}`, n: P.lh.length ? `${P.lh.length}회 연습` : '아직 안 해 봤어요' },
    { k: 'gram', ic: 'check', t: '문법', p: ga == null ? 0 : (gLv() - 1 + ga) / 3, v: ga == null ? `${LV3N[gLv()]}부터 시작` : `${LV3N[gLv()]} · 최근 정답률 ${Math.round(ga * 100)}%`, n: `${gseen}/${GR.length}문제 풀어 봄 · 초급→중급→고급` },
    { k: 'read', ic: 'clock', t: '독해', p: racc == null ? 0 : (rLv() - 1 + (rw == null ? .5 : Math.min(1, rw / WPM_GOAL)) * racc) / 3,
      v: racc == null ? `${LV3N[rLv()]}부터 시작` : `${LV3N[rLv()]} · ${rw == null ? `정답률 ${Math.round(racc * 100)}%` : `분당 ${Math.round(rw)}단어`}`,
      n: racc == null ? `${RD.length}개 지문 · 초급→중급→고급` : `최근 정답률 ${Math.round(racc * 100)}% · ${rds.length}/${RD.length}개 읽음 · ${rw == null ? '속도는 지문을 다 읽고 풀면 기록돼요' : `목표 분당 ${WPM_GOAL}단어`}` },
    { k: 'spk', ic: 'mic', t: '말하기', p: sa ?? 0, v: sa == null ? '아직 안 해 봤어요' : `최근 ${Math.round(sa * 100)}% 잘 말함`, n: dict ? '음성 인식으로 채점' : '스스로 비교해서 채점' }
  ];
}
// ── 단어 게임: 초급도 놀듯이. 배운 단어로, 배운 단어가 적으면 지금 레벨 단어로 해요
const G_ROUNDS = 3, G_PAIRS = 6, SPEED_SECS = 60;
function gamePool() {
  let ws = Object.keys(S.cards).filter(w => byW[w]).map(w => byW[w]);
  if (ws.length < 12) ws = W.filter(x => x.lv === Math.max(1, S.level || 1));
  return ws;
}
const missChips = ws => ws.length ? `<p class="meta" style="margin-top:14px">헷갈린 단어 · 누르면 소리가 나와요</p><div class="vchips">${ws.map(w => `<button class="chip" data-say="${esc(w)}"><b>${esc(w)}</b> ${esc(byW[w].ko)}</button>`).join('')}</div>` : '';
// 짝 맞추기: 영어와 뜻을 짝지어 없애요. 6쌍씩 3판, 걸린 시간이 기록이에요
function startMatch() {
  const seen = new Set(), words = [];
  for (const x of shuffle(gamePool())) if (words.length < G_ROUNDS * G_PAIRS && !seen.has(x.ko)) { seen.add(x.ko); words.push(x.w); }
  drBegin({ kind: 'match', words, i: 0, n: Math.ceil(words.length / G_PAIRS), right: 0, done: 0, miss: 0, combo: 0, best: 0, bad: new Set(), t0: Date.now(), sel: null, cur: {} });
  matchRound();
  dtick = setInterval(() => { const el = $('#tm'); if (!el || !dr || dr.kind !== 'match') return clearInterval(dtick); el.textContent = mmss((Date.now() - dr.t0) / 1000); }, 500);
}
const comboTxt = c => c >= 3 ? `${c}연속!` : '';
function matchRound() {
  const ws = dr.words.slice(dr.i * G_PAIRS, dr.i * G_PAIRS + G_PAIRS);
  dr.left = ws.length; dr.sel = null;
  const tile = (side, w) => `<button class="tile${side === 'k' ? ' kr' : ''}" data-mt="${side}:${esc(w)}">${esc(side === 'k' ? byW[w].ko : w)}</button>`;
  drFrame(`<div class="q game"><div class="qhead"><span class="qtype">짝 맞추기 · ${dr.i + 1}/${dr.n}판</span><span class="tm" id="tm">${mmss((Date.now() - dr.t0) / 1000)}</span></div>
    <p class="gsub">영어와 뜻을 하나씩 눌러 짝을 지어요. <b class="combo" id="gcombo">${comboTxt(dr.combo)}</b></p>
    <div class="mgrid"><div>${shuffle([...ws]).map(w => tile('e', w)).join('')}</div><div>${shuffle([...ws]).map(w => tile('k', w)).join('')}</div></div></div>`);
}
function matchTap(b) {
  if (b.disabled) return;
  const side = b.dataset.mt[0], w = b.dataset.mt.slice(2), s = dr.sel;
  if (side === 'e' && canSpeak()) speak(w);
  if (!s || s.side === side) { if (s) s.b.classList.remove('on'); dr.sel = { side, w, b }; b.classList.add('on'); return; }
  dr.sel = null; s.b.classList.remove('on');
  if (s.w === w) {
    drCount(!dr.bad.has(w));
    [s.b, b].forEach(t => { t.classList.add('ok'); t.disabled = true; });
    dr.combo++; dr.best = Math.max(dr.best, dr.combo);
    if (!--dr.left) setTimeout(() => { if (!dr || dr.kind !== 'match') return; dr.i++; dr.i < dr.n ? matchRound() : matchEnd(); }, 350);
  } else {
    dr.miss++; dr.combo = 0; dr.bad.add(s.w); dr.bad.add(w);
    [s.b, b].forEach(t => { t.classList.add('bad'); setTimeout(() => t.classList.remove('bad'), 450); });
  }
  const c = $('#gcombo'); if (c) c.textContent = comboTxt(dr.combo);
}
function matchEnd() {
  const sec = Math.round((Date.now() - dr.t0) / 1000), g = S.px.gm, full = dr.words.length === G_ROUNDS * G_PAIRS;
  const prev = g.mb, rec = full && (!prev || sec < prev); if (rec) g.mb = sec;
  g.n = (g.n || 0) + 1;
  const missed = [...dr.bad].filter(w => byW[w]);
  drDone('짝 맞추기 끝', [[mmss(sec), '걸린 시간'], [String(dr.miss), '틀린 짝'], [`${dr.best}연속`, '최고 콤보']],
    [rec ? (prev ? `새 기록이에요! 지난 기록 ${mmss(prev)}보다 ${prev - sec}초 빨라요.` : '첫 기록을 세웠어요. 다음엔 이 기록을 깨 보세요!') : g.mb ? `최고 기록은 ${mmss(g.mb)}예요.` : '',
     dr.miss ? '헷갈린 단어는 아래에서 다시 들어 보세요.' : '한 번도 안 틀렸어요. 완벽해요!'], missChips(missed));
}
// 60초 스피드 퀴즈: 시간 안에 최대한 많이. 연속으로 맞히면 점수가 2배, 3배
const mult = c => c >= 10 ? 3 : c >= 5 ? 2 : 1;
function startSpeed() {
  drBegin({ kind: 'speed', pool: gamePool(), i: 0, n: 1, right: 0, done: 0, score: 0, combo: 0, best: 0, missed: [], t0: Date.now(), cur: {} });
  speedStep();
  dtick = setInterval(() => {
    if (!dr || dr.kind !== 'speed') return clearInterval(dtick);
    const left = SPEED_SECS - (Date.now() - dr.t0) / 1000; if (left <= 0) return speedEnd();
    speedClock(left);
  }, 200);
}
function speedClock(left) {
  const el = $('#tm'); if (el) { el.textContent = Math.ceil(left) + '초'; el.classList.toggle('over', left <= 10); }
  const bar = $('#v-learn .bar i'); if (bar) bar.style.width = Math.max(0, left / SPEED_SECS * 100) + '%';
}
function speedStep() {
  const prev = dr.cur.x; let x = pick1(dr.pool);
  for (let k = 0; k < 5 && prev && x.w === prev.w; k++) x = pick1(dr.pool);
  const p0 = x.pos.split('·')[0], ok = y => y.w !== x.w && y.ko !== x.ko;
  let dis = shuffle(W.filter(y => ok(y) && y.lv === x.lv && y.pos.split('·')[0] === p0)).slice(0, 3);
  if (dis.length < 3) dis = dis.concat(shuffle(W.filter(y => ok(y) && !dis.includes(y))).slice(0, 3 - dis.length));
  const rev = dr.done % 3 === 2, opts = shuffle([x, ...dis]);
  dr.cur = { x, opts, rev, answered: false };
  drFrame(`<div class="q game"><div class="qhead"><span class="qtype">60초 스피드 퀴즈 · ${rev ? '뜻 보고 영어 고르기' : '영어 보고 뜻 고르기'}</span><span class="tm" id="tm"></span></div>
    <p class="gsub"><b id="gscore">${dr.score}점</b> <b class="combo">${dr.combo >= 3 ? `${dr.combo}연속 · 점수 ${mult(dr.combo)}배` : ''}</b></p>
    <div class="gword${rev ? ' kr' : ''}">${esc(rev ? x.ko : x.w)}</div>
    <div class="opts">${opts.map((o, i) => `<button class="opt" data-si="${i}"><kbd>${i + 1}</kbd>${esc(rev ? o.w : o.ko)}</button>`).join('')}</div></div>`);
  $('#v-learn .top .meta').textContent = dr.score + '점';
  speedClock(SPEED_SECS - (Date.now() - dr.t0) / 1000);
}
function speedAnswer(i) {
  if (dr.cur.answered) return; dr.cur.answered = true;
  const { x, opts } = dr.cur, ok = opts[i] === x;
  drCount(ok);
  document.querySelectorAll('[data-si]').forEach((b, j) => { b.disabled = true; if (opts[j] === x) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
  if (ok) { dr.combo++; dr.best = Math.max(dr.best, dr.combo); dr.score += 10 * mult(dr.combo); }
  else { dr.combo = 0; if (!dr.missed.includes(x.w)) dr.missed.push(x.w); }
  setTimeout(() => { if (dr && dr.kind === 'speed' && !dr.over) speedStep(); }, ok ? 250 : 900);
}
function speedEnd() {
  clearInterval(dtick); dr.over = true;
  const g = S.px.gm, prev = g.sb || 0, rec = dr.score > prev && dr.done > 0;
  if (rec) g.sb = dr.score; g.sc = Math.max(g.sc || 0, dr.best); g.n = (g.n || 0) + 1;
  drDone('60초 끝!', [[`${dr.score}점`, '점수'], [`${dr.right}/${dr.done}`, '맞힌 문제'], [`${dr.best}연속`, '최고 콤보']],
    [rec ? (prev ? `새 기록이에요! 지난 기록 ${prev}점을 넘었어요.` : '첫 기록을 세웠어요. 다음엔 이 점수를 넘어 보세요!') : prev ? `최고 기록은 ${prev}점이에요.` : '',
     '5연속이면 점수 2배, 10연속이면 3배예요. 빠르게, 그리고 정확하게!'], missChips(dr.missed));
}

// ── 단어 조립: 조각을 순서대로 눌러 단어를 만들어요. 배운 단어가 있으면 그 단어부터
function buildPool() {
  const all = Object.keys(ETY).filter(w => ETY[w].parts.length > 1 && byW[w]);
  const known = all.filter(w => S.cards[w]);
  if (known.length >= 8) return known;
  const near = all.filter(w => byW[w].lv <= Math.max(2, (S.level || 1) + 1));
  const pool = [...new Set([...known, ...near])];
  return pool.length >= 8 ? pool : all;
}
function startBuild() {
  const words = shuffle(buildPool()).slice(0, 8);
  drBegin({ kind: 'build', words, i: 0, n: words.length, right: 0, done: 0, score: 0, bad: [], cur: {} });
  buildStep();
}
function buildStep() {
  if (dr.i >= dr.n) return buildEnd();
  const w = dr.words[dr.i], e = ETY[w], x = byW[w];
  const others = [...new Set(Object.values(ETY).filter(o => o !== e && o.parts.length > 1).flatMap(o => o.parts))].filter(p => p.length > 1 && !e.parts.includes(p));
  const tiles = shuffle([...e.parts, ...shuffle(others).slice(0, 2)]);
  dr.cur = { w, e, tiles, got: 0, mistakes: 0, answered: false };
  drFrame(`<div class="q game"><div class="qhead"><span class="qtype">단어 조립 · ${dr.i + 1}/${dr.n}</span><span class="tm">${dr.score}점</span></div>
    <p class="gsub">조각을 순서대로 눌러 이 뜻의 단어를 완성해요.</p>
    <div class="gword kr">${esc(x.ko)}</div>
    <p class="bhint">조각의 뜻: ${e.means.map(esc).join(' + ')}</p>
    <div class="bslots" id="bslots" aria-live="polite">${e.parts.map(() => '<span class="bs"></span>').join('')}</div>
    <div class="btiles">${tiles.map((t, j) => `<button class="tile bt" data-bt="${j}">${esc(t)}</button>`).join('')}</div>
    <div class="row" style="justify-content:center"><button class="idk" data-bgive>모르겠어요 · 정답 보기</button></div></div><div id="fb"></div>`);
}
function buildTap(b) {
  const c = dr.cur; if (c.answered || b.disabled) return;
  const t = c.tiles[+b.dataset.bt];
  if (t === c.e.parts[c.got]) {
    b.disabled = true; b.classList.add('ok');
    const sl = document.querySelectorAll('#bslots .bs')[c.got]; sl.textContent = t; sl.classList.add('on');
    if (++c.got === c.e.parts.length) buildDone(true);
  } else { c.mistakes++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 450); }
}
function buildDone(made) {
  const c = dr.cur; c.answered = true;
  document.querySelectorAll('[data-bt],[data-bgive]').forEach(b => { b.disabled = true; });
  if (!made) document.querySelectorAll('#bslots .bs').forEach((sl, k) => { if (!sl.textContent) { sl.textContent = c.e.parts[k]; sl.classList.add('miss'); } });
  const clean = made && c.mistakes <= 1, pts = made ? Math.max(4, 10 - c.mistakes * 3) : 0;
  drCount(clean); dr.score += pts; if (!clean) dr.bad.push(c.w);
  save();
  if (canSpeak()) speak(c.w);
  drShowFb(`<div class="fb ${made ? 'ok' : 'bad'}"><h3>${made ? (c.mistakes ? `완성! +${pts}점` : `한 번에 완성! +${pts}점`) : `정답은 ${esc(c.w)}`}</h3>
    <p><b>${esc(c.w)}</b> · ${esc(byW[c.w].pos)} · ${esc(byW[c.w].ko)}</p>${etyBox(c.w)}</div>`, dr.i + 1 < dr.n ? '다음 단어' : '결과 보기');
}
function buildEnd() {
  const g = S.px.gm, prev = g.bb || 0, rec = dr.score > prev;
  if (rec) g.bb = dr.score; g.n = (g.n || 0) + 1;
  const parts = new Set(dr.words.flatMap(w => ETY[w].parts)).size;
  drDone('단어 조립 끝', [[`${dr.score}점`, '점수'], [`${dr.right}/${dr.done}`, '깔끔하게 완성'], [`${parts}개`, '만난 조각']],
    [rec ? (prev ? `새 기록이에요! 지난 최고 ${prev}점을 넘었어요.` : '첫 기록을 세웠어요. 다음엔 이 점수를 넘어 보세요!') : `최고 기록은 ${prev}점이에요.`,
     '조각의 뜻을 알면 처음 보는 단어도 뜻을 짐작할 수 있어요. pre-는 "미리", re-는 "다시", -able은 "~할 수 있는"처럼요.'], missChips(dr.bad));
}

// ── 말문 프리미엄 · 마스터 코스: 7단계 × (레슨 3개 + 졸업 시험). 80% 이상이면 졸업, 다음 단계가 열려요
const MS_L = 8, MS_EXAM = 12, MS_PASS = .8;
// 받침이 있으면 앞 조사(이·을·은), 없으면 뒤 조사(가·를·는)
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? a : b; };
const msGet = id => S.px.ms.s[id] || { l: 0, best: 0, pass: false, at: 0 };
const msRec = id => S.px.ms.s[id] || (S.px.ms.s[id] = { l: 0, best: 0, pass: false, at: 0 });
const msOpen = i => i === 0 || msGet(MS[i - 1].id).pass;
const msLessons = st => Math.ceil(st.items.length / MS_L);
function msNext() {
  for (let i = 0; i < MS.length; i++) {
    const st = MS[i], r = msGet(st.id);
    if (r.pass) continue;
    return r.l < msLessons(st) ? { st, kind: 'lesson', l: r.l } : { st, kind: 'exam' };
  }
  return { kind: 'done' };
}
const msGo = nx => nx.kind === 'done' ? '' : `${nx.st.id}:${nx.kind === 'exam' ? 'x' : nx.l}`;
const msNextLabel = nx => nx.kind === 'done' ? '7단계를 모두 졸업했어요' : nx.kind === 'exam' ? `${nx.st.n}단계 졸업 시험 보기` : `${nx.st.n}단계 레슨 ${nx.l + 1} 시작`;
// 마스터 지수: 단어·실전·마스터 코스를 합친 0~100점
const TIERS = [[0, '입문'], [20, '기초'], [40, '중급'], [60, '상급'], [80, '고급'], [95, '마스터']];
function masterIndex() {
  const rd = Object.fromEntries(readiness().map(r => [r.k, Math.max(0, Math.min(1, r.p || 0))]));
  const known = W.filter(x => stage(S.cards[x.w]) >= 2).length;
  const passN = MS.filter(st => msGet(st.id).pass).length;
  const msP = MS.length ? MS.reduce((a, st) => { const r = msGet(st.id); return a + (r.pass ? 1 : Math.min(r.l, msLessons(st)) / msLessons(st) * .6); }, 0) / MS.length : 0;
  const parts = [
    { t: '단어', p: known / W.length, w: 30, v: `익숙해진 단어 ${known}/${W.length}` },
    { t: '문법 · 독해', p: (rd.gram + rd.read) / 2, w: 20, v: `문법 ${LV3N[gLv()]} · 독해 ${LV3N[rLv()]}` },
    { t: '듣기 · 말하기', p: (rd.lis + rd.spk) / 2, w: 15, v: '실전 탭의 듣기 속도와 말하기 점수' },
    { t: '마스터 코스', p: msP, w: 35, v: `${passN}/${MS.length}단계 졸업` }
  ];
  let score = Math.round(parts.reduce((a, x) => a + x.p * x.w, 0));
  if (passN < MS.length) score = Math.min(score, 94); // 마스터 등급은 7단계를 모두 졸업해야 받아요
  const tier = TIERS.filter(t => score >= t[0]).pop()[1], nextT = TIERS.find(t => t[0] > score);
  return { score, tier, nextT, parts, passN };
}
function premCard() {
  const mi = masterIndex(), nx = msNext();
  return `<div class="card prem"><div class="hd"><h3>${ic('crown')}말문 프리미엄</h3><span>마스터 코스 7단계</span></div>
    <div class="pmini"><div class="pscore"><b>${mi.score}</b><small>마스터 지수</small></div>
      <div class="pinfo"><b>${esc(mi.tier)}${mi.nextT ? ` · ${mi.nextT[0] - mi.score}점 더 모으면 ${mi.nextT[1]}` : ''}</b><span>${nx.kind === 'done' ? '마스터 코스를 졸업했어요' : `다음: ${nx.st.n}단계 ${esc(nx.st.name)}`}</span><div class="rbar gold"><i style="width:${mi.score}%"></i></div></div></div>
    <div class="row"><button class="btn sm gold" data-tab="master">마스터 코스 열기</button>${nx.kind !== 'done' ? `<button class="btn ghost sm" data-mgo="${msGo(nx)}">${msNextLabel(nx)}</button>` : ''}</div></div>`;
}
function masterView() {
  const el = $('#v-master'), mi = masterIndex(), nx = msNext(), M = S.px.ms;
  const stCard = (st, i) => {
    const r = msGet(st.id), open = msOpen(i), L = msLessons(st), done = Math.min(r.l, L);
    const state = r.pass ? 'pass' : open ? 'open' : 'lock';
    const btn = !open ? `<span class="note">${i}단계 졸업 시험을 통과하면 열려요</span>`
      : r.pass ? `<button class="btn ghost sm" data-mgo="${st.id}:r">약한 표현 복습</button><button class="btn ghost sm" data-mgo="${st.id}:x">시험 다시 보기</button>`
      : done < L ? `<button class="btn sm${nx.st === st ? ' gold' : ''}" data-mgo="${st.id}:${done}">레슨 ${done + 1} 시작</button>${done ? `<button class="btn ghost sm" data-mgo="${st.id}:r">배운 표현 복습</button>` : ''}`
      : `<button class="btn sm gold" data-mgo="${st.id}:x">졸업 시험 보기</button><button class="btn ghost sm" data-mgo="${st.id}:r">시험 전 복습</button>`;
    const prog = r.pass ? `졸업 · 시험 최고 ${Math.round(r.best * 100)}%` : !open ? `표현 ${st.items.length}개 · 레슨 ${L}개 · 졸업 시험` : done < L ? `레슨 ${done}/${L} · 표현 ${st.items.length}개` : r.best ? `시험 최고 ${Math.round(r.best * 100)}% · 80%면 졸업` : '레슨을 다 들었어요. 졸업 시험만 남았어요';
    return `<li class="stage ${state}"><div class="snum" aria-hidden="true">${r.pass ? ic('check') : open ? st.n : ic('lock')}</div>
      <div class="sbody"><div class="stt">${ic(st.ic)}<b>${st.n}단계 · ${esc(st.name)}</b><span>${esc(st.en)}</span></div>
        <p>${esc(st.sub)}</p>
        <div class="sprog" aria-label="${esc(prog)}">${Array.from({ length: L }, (_, k) => `<i class="${k < done ? 'on' : ''}"></i>`).join('')}<i class="ex${r.pass ? ' on' : ''}"></i><span>${esc(prog)}</span></div>
        <div class="row">${btn}</div></div></li>`;
  };
  const certOk = !!M.done;
  const avgBest = MS.length ? Math.round(MS.reduce((a, st) => a + (msGet(st.id).best || 0), 0) / MS.length * 100) : 0;
  const cert = certOk ? `<div class="card cert"><div class="seal">${ic('crown')}</div><span class="pbadge">CERTIFICATE</span><h2>${mi.score >= 95 ? '말문 마스터' : '마스터 코스 졸업'}</h2>
      <p>짝꿍 표현과 구동사부터 격식 있는 설득의 말까지, 마스터 코스 7단계를 모두 졸업했어요.</p>
      <p class="note">${mi.score >= 95 ? '단어, 실전, 마스터 코스를 모두 채워 최고 등급 "마스터"에 올랐어요.' : `단어와 실전 연습까지 채워 마스터 지수 95점을 넘기면 최고 등급 "말문 마스터"가 돼요. 지금 ${mi.score}점이에요.`}</p>
      <div class="stats"><div class="stat"><b>${MS.length}/${MS.length}</b><span>졸업한 단계</span></div><div class="stat"><b>${avgBest}%</b><span>시험 평균 최고점</span></div><div class="stat"><b>${mi.score}</b><span>마스터 지수</span></div></div>
      <p class="note">${new Date(M.done).getFullYear()}년 ${md(M.done)} 인증 · 말문</p></div>`
    : `<div class="card cert lock"><div class="seal">${ic('crown')}</div><span class="pbadge">CERTIFICATE</span><h2>마스터 코스 졸업 인증서</h2>
      <p>7단계 졸업 시험을 모두 통과하면 여기에 인증서가 나와요. 지금 ${mi.passN}/${MS.length}단계 졸업했어요.</p>
      <div class="cdots">${MS.map(st => `<span class="${msGet(st.id).pass ? 'on' : ''}">${msGet(st.id).pass ? ic('check') : st.n}</span>`).join('')}</div></div>`;
  el.innerHTML = `<div class="dhead"><h2>마스터 코스</h2><p>단어와 시험 영어를 넘어, 원어민처럼 자연스럽게 말하고 쓰는 7단계예요. 단계마다 레슨 3개(표현 24개)를 배우고, 졸업 시험에서 80% 이상 맞히면 다음 단계가 열려요.</p></div>
    <div class="grid"><div class="side">
      <div class="card prem hero"><span class="pbadge">${ic('crown')}PREMIUM</span>
        <div class="gauge"><div class="rg">${ring(mi.score / 100)}<div><b>${mi.score}</b><span>마스터 지수</span></div></div>
          <div class="gl"><strong>${esc(mi.tier)} 단계</strong><span>${mi.nextT ? `${mi.nextT[0] - mi.score}점 더 모으면 ${mi.nextT[1]}${mi.nextT[1] === '마스터' ? ' (7단계 모두 졸업해야 해요)' : ''}` : '최고 등급이에요. 복습으로 실력을 지켜요'}</span></div></div>
        <div class="mparts">${mi.parts.map(x => `<div class="mpart"><div class="rt"><b>${x.t}</b><span>${Math.round(x.p * 100)}% · 비중 ${x.w}</span></div><div class="rbar gold"><i style="width:${Math.round(x.p * 100)}%"></i></div><small>${esc(x.v)}</small></div>`).join('')}</div>
        ${nx.kind !== 'done' ? `<div class="row" style="margin-top:14px"><button class="btn gold" data-mgo="${msGo(nx)}">${msNextLabel(nx)} →</button></div>` : ''}
        <p class="note">마스터 지수는 단어(30) · 문법과 독해(20) · 듣기와 말하기(15) · 마스터 코스(35)를 합친 점수예요. 시험 점수 예측은 아니에요.</p></div>
      ${certOk ? cert : ''}
    </div><div class="side">
      <ol class="road">${MS.map(stCard).join('')}</ol>
      ${certOk ? '' : cert}
    </div></div>`;
}
const blankQ = it => esc(it.q).replace('___', '<u class="mb">&nbsp;</u>');
const fillQ = it => esc(it.q).replace('___', `<mark>${esc(it.a)}</mark>`);
const fullQ = it => it.q.replace('___', it.a);
const sayT = it => { const t = it.t.replace(/~/g, '').replace(/\s*·\s*/g, ', ').trim(); return /^[A-Za-z ,'?!.-]+$/.test(t) && !/p\.p/.test(it.t) ? t : ''; };
const normA = t => String(t).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
function msStart(id, mode) {
  const st = MS.find(s => s.id === id); if (!st) return;
  const I = S.px.ms.it;
  let items, learn = false, title;
  if (mode === 'x') { items = shuffle(st.items).slice(0, MS_EXAM); title = `${st.n}단계 졸업 시험`; }
  else if (mode === 'r') {
    const lvN = Math.min(msGet(st.id).l || 0, msLessons(st)) * MS_L || st.items.length;
    const w = new Map(st.items.slice(0, msGet(st.id).pass ? st.items.length : lvN).map(it => { const r = I[it.id]; return [it, !r ? .5 : (r.miss ? 1 : 0) + (1 - r.ok / r.n) + Math.random() * .2]; }));
    items = [...w.keys()].sort((a, b) => w.get(b) - w.get(a)).slice(0, MS_L); title = `${st.n}단계 복습`;
  } else { const k = +mode; items = st.items.slice(k * MS_L, k * MS_L + MS_L); learn = true; title = `${st.n}단계 · 레슨 ${k + 1}`; }
  const steps = [...(learn ? items.map(it => ({ t: 'learn', it })) : []), ...shuffle(items).map(it => ({ t: 'quiz', it }))];
  drBegin({ kind: mode === 'x' ? 'mx' : 'ms', back: 'master', st, mode, title, steps, i: 0, n: steps.length, right: 0, done: 0, miss: [], re: new Set(), cur: {} });
  msStep();
}
function msStep() {
  if (dr.i >= dr.steps.length) return msDone();
  const s = dr.steps[dr.i], it = s.it;
  dr.n = dr.steps.length;
  if (s.t === 'learn') {
    dr.cur = { answered: true };
    const say = sayT(it);
    drFrame(`<div class="q mcard"><div class="qhead"><span class="qtype pq">${esc(dr.title)} · 새 표현 ${dr.i + 1}/${dr.steps.filter(x => x.t === 'learn').length}</span></div>
      <div class="mt">${esc(it.t)}</div><div class="ko">${esc(it.ko)}</div>
      <p class="sent">${fillQ(it)}</p><p class="meta">${esc(it.qko)}</p>${sentWords(it.q.replace('___', ' '), [it.a])}
      <div class="tip">${esc(it.tip)}</div>
      <div class="row">${say ? spkBtn(say, '표현 듣기') : ''}${spkBtn(fullQ(it), '예문 듣기')}</div></div><div id="fb"></div>`);
    drShowFb('', '알겠어요, 다음');
    if (canSpeak()) speak(fullQ(it));
    return;
  }
  if (s.typing == null) s.typing = dr.kind === 'mx' && it.a.length <= 14 && Math.random() < .4;
  if (!s.opts) s.opts = shuffle([it.a, ...it.wrong]);
  dr.cur = { answered: false, it, s };
  const head = `<div class="qhead"><span class="qtype pq">${esc(dr.title)}${s.re ? ' · 한 번 더' : ''}</span>${dr.kind === 'mx' ? `<span class="tm">${dr.right}/${dr.done} 정답</span>` : ''}</div>`;
  const body = `<p class="sent">${blankQ(it)}</p><p class="meta">${esc(it.qko)}</p>` + (s.typing
    ? `<form class="type" id="mf"><input id="mi" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="빈칸에 들어갈 말" placeholder="빈칸에 들어갈 말"><button class="btn sm">확인</button></form>
       <div class="hint">직접 써 보세요 · 첫 글자 <b>${esc(it.a[0])}</b> · ${it.a.replace(/ /g, '').length}글자${/ /.test(it.a) ? ` · ${it.a.split(' ').length}단어` : ''}</div>
       <div class="row"><button class="idk" data-mi="-1">모르겠어요</button></div>`
    : `<div class="opts">${s.opts.map((o, i) => `<button class="opt" data-mi="${i}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join('')}</div>
       <button class="idk" data-mi="-1">모르겠어요</button>`);
  drFrame(`<div class="q">${head}${body}${sentWords(it.q.replace('___', ' '), [it.a, ...it.wrong], '문장 속 모르는 단어', true)}</div><div id="fb"></div>`);
  const inp = $('#mi'); if (inp) inp.focus();
}
function msAnswer(k, typed) {
  const c = dr.cur; if (!c || c.answered || !c.it) return; c.answered = true;
  const { it, s } = c;
  const ok = typed != null ? normA(typed) === normA(it.a) : k >= 0 && s.opts[k] === it.a;
  document.querySelectorAll('[data-mi]').forEach(b => { b.disabled = true; const j = +b.dataset.mi; if (j >= 0 && s.opts[j] === it.a) b.classList.add('ok'); else if (j >= 0 && j === k) b.classList.add('bad'); });
  const inp = $('#mi'); if (inp) inp.disabled = true;
  // 처음 푼 문제만 기록해요. 레슨에서 틀린 표현은 끝에 한 번 더 나와요
  if (!s.re) {
    drCount(ok);
    const r = S.px.ms.it[it.id] || (S.px.ms.it[it.id] = { n: 0, ok: 0, miss: false });
    r.n++; if (ok) { r.ok++; r.miss = false; } else r.miss = true;
  }
  if (!ok) {
    if (!dr.miss.includes(it)) dr.miss.push(it);
    if (dr.kind === 'ms' && !dr.re.has(it.id)) { dr.re.add(it.id); dr.steps.push({ t: 'quiz', it, re: true }); dr.n = dr.steps.length; }
  }
  save();
  drShowFb(`<div class="fb ${ok ? 'ok' : 'bad'}"><h3>${ok ? '정답!' : `정답: ${esc(it.a)}`}</h3>
    ${typed != null && !ok ? `<p class="meta">내 답: ${esc(typed)}</p>` : ''}
    <p><b>${esc(it.t)}</b> · ${esc(it.ko)}</p>
    <p class="sent">${fillQ(it)}</p>${sentWords(it.q.replace('___', ' '), [it.a])}
    <div class="tip">${esc(it.tip)}</div>
    <div class="row">${spkBtn(fullQ(it), '예문 듣기')}</div>
    ${!ok && dr.kind === 'ms' && !s.re ? '<p class="next">이 표현은 이번 레슨 끝에 한 번 더 나와요.</p>' : ''}</div>`);
}
function msDone() {
  const st = dr.st, mode = dr.mode, kind = dr.kind, acc = dr.done ? dr.right / dr.done : 0, missed = dr.miss, r = msRec(st.id);
  let head = '', msgs = [], badge = '', cert = false;
  const pct = Math.round(acc * 100), need = Math.ceil(MS_EXAM * MS_PASS);
  if (kind === 'mx') {
    const first = !r.pass; r.best = Math.max(r.best || 0, acc);
    if (acc >= MS_PASS) {
      r.pass = true; r.at = r.at || Date.now();
      if (MS.every(x => msGet(x.id).pass) && !S.px.ms.done) { S.px.ms.done = Date.now(); cert = true; }
      head = first ? `${st.n}단계 졸업!` : `${st.n}단계 시험 통과`;
      badge = `<div class="seal big">${ic(cert ? 'crown' : 'check')}</div>`;
      const nxt = MS[MS.indexOf(st) + 1];
      msgs = [cert ? '7단계를 모두 졸업했어요. 마스터 코스 졸업 인증서가 나왔어요!' : first && nxt ? `${nxt.n}단계 "${nxt.name}"${josa(nxt.name, '이', '가')} 열렸어요.` : '실력이 그대로예요. 잊지 않게 가끔 복습해요.'];
    } else {
      head = '아깝다! 조금만 더';
      msgs = [`${MS_EXAM}문제 중 ${need}문제(80%)부터 졸업이에요. 이번엔 ${dr.right}문제 맞혔어요.`, '틀린 표현을 복습하고 다시 도전해 보세요. 시험은 볼 때마다 문제가 바뀌어요.'];
    }
  } else if (/^\d+$/.test(mode)) {
    r.l = Math.max(r.l || 0, +mode + 1);
    head = `${dr.title} 완료`;
    msgs = [r.l >= msLessons(st) && !r.pass ? `${st.n}단계 레슨을 다 들었어요. 이제 졸업 시험이 열렸어요!` : `${missed.length ? '틀린 표현은 복습 레슨에서 다시 나와요.' : '한 번도 안 틀렸어요. 완벽해요!'}`];
  } else { head = `${dr.title} 완료`; msgs = [missed.length ? '아직 헷갈리는 표현이 있어요. 다음 복습에서 다시 나와요.' : '복습한 표현을 모두 맞혔어요.']; }
  dr = null; save();
  const nx = msNext();
  const again = kind === 'mx' && acc < MS_PASS ? `<button class="btn gold" data-mgo="${st.id}:r">틀린 표현 복습</button><button class="btn ghost sm" data-mgo="${st.id}:x">다시 도전</button>`
    : nx.kind !== 'done' ? `<button class="btn gold" data-mgo="${msGo(nx)}">${msNextLabel(nx)}</button>` : '';
  $('#v-learn').innerHTML = `<div class="learn"><div class="q done${cert ? ' cert' : ''}">${badge}
    <span class="qtype pq">${esc(st.n + '단계 · ' + st.name)}</span><h2 class="mh">${esc(head)}</h2>
    <div class="stats"><div class="stat"><b>${pct}%</b><span>${kind === 'mx' ? '시험 점수' : '처음 맞힌 비율'}</span></div><div class="stat"><b>${missed.length}</b><span>헷갈린 표현</span></div><div class="stat"><b>${masterIndex().score}</b><span>마스터 지수</span></div></div>
    ${msgs.filter(Boolean).map(m => `<p class="note">${esc(m)}</p>`).join('')}
    ${missed.length ? `<p class="meta" style="margin-top:14px">헷갈린 표현</p><div class="mlist">${missed.map(it => `<div><b>${esc(it.t)}</b><span>${esc(it.ko)}</span></div>`).join('')}</div>` : ''}
    <div class="row" style="justify-content:center;margin-top:18px">${again}<button class="btn ghost sm" data-mquit>마스터 코스로</button></div>
  </div></div>`;
}

function drillView() {
  const el = $('#v-drill'), P = S.px, rows = readiness();
  const pr = rows.filter(r => r.k !== 'word').sort((a, b) => a.p - b.p)[0].k;
  const cards = [
    { k: 'lis', ic: 'ear', t: '듣기 훈련', d: '글자 없이 소리만 듣고 뜻 고르기와 문장 받아쓰기. 잘 들으면 속도가 0.8배에서 1.4배까지 올라가고, 배운 단어의 예문이라 레벨이 오를수록 문장도 어려워져요.', s: `지금 ${rlabel(RATES[P.lr])} · 10문장 · 약 4분`, off: !canSpeak() && '이 기기에서는 소리를 낼 수 없어요' },
    { k: 'spk', ic: 'mic', t: '말하기', d: '따라 말하기 → 해석 보고 영어로 말하기 → 단어로 내 문장 만들기. 배운 단어를 입으로 꺼내는 연습이에요.', s: `8문장 · 약 5분 · ${dict ? '음성 인식으로 채점' : '마이크가 없으면 예시와 비교'}` },
    { k: 'gram', ic: 'check', t: '문법 · Part 5', d: `토익 빈칸 문법 ${GR.length}문제, ${new Set(GR.map(q => q.type)).size}가지 유형. 초급 기본 자리 문제부터 고급 도치·가정법·짝꿍 어휘까지, 80% 이상 맞히면 단계가 올라가요.`, s: `지금 ${LV3N[gLv()]} · 10문제 · 한 문제 20초 목표` },
    { k: 'read', ic: 'clock', t: '독해 · Part 7', d: `지문 ${RD.length}개: 초급 짧은 공지부터 고급 이중 지문·문장 넣기·의도 파악까지. 시간을 재고 분당 읽은 단어 수를 보여줘요.`, s: `지금 ${LV3N[rLv()]} · 지문 1개 · 문제당 1분 목표` }
  ];
  const g = P.gm, card = c => `<div class="card dcard${c.k === pr ? ' rec' : ''}">
        <div class="dt">${ic(c.ic)}<h3>${c.t}</h3>${c.k === pr ? '<span class="tag hot">오늘 추천</span>' : ''}</div>
        <p>${c.d}</p><p class="note">${c.off || c.s}</p>
        <button class="btn sm" data-dgo="${c.k}"${c.off ? ' disabled' : ''}>${c.b || '시작'}</button></div>`;
  const games = [
    { k: 'match', ic: 'grid', t: '짝 맞추기', d: '영어 단어와 뜻을 짝지어 하나씩 없애요. 영어를 누르면 소리도 나와요. 빠를수록 좋은 기록!', s: g.mb ? `최고 기록 ${mmss(g.mb)} · 6쌍 × 3판` : '6쌍 × 3판 · 약 2분', b: '놀이 시작' },
    { k: 'build', ic: 'puzzle', t: '단어 조립', d: 'dead + line = deadline처럼 조각을 순서대로 맞춰 단어를 만들어요. 조각마다 숨은 뜻과 재밌는 단어 이야기가 나와요.', s: g.bb ? `최고 ${g.bb}점 · 8단어` : `${Object.values(ETY).filter(e => e.parts.length > 1).length}개 단어 중 8개 · 약 3분`, b: '놀이 시작' },
    { k: 'speed', ic: 'bolt', t: '60초 스피드 퀴즈', d: '60초 안에 최대한 많이 맞혀요. 5연속이면 점수 2배, 10연속이면 3배!', s: g.sb ? `최고 ${g.sb}점 · 최고 콤보 ${g.sc || 0}연속` : '60초 · 연속 정답 보너스', b: '놀이 시작' }
  ];
  // 초급(1·2레벨)이거나 배운 단어가 적으면 단어 게임을 맨 위에 보여줘요
  const beg = (S.level || 1) <= 2 && Object.keys(S.cards).length < 150;
  const gameSec = `<div class="dhead gh"><h3>단어 게임</h3><p>초급도 가볍게! 배운 단어로, 처음이면 지금 레벨 단어로 놀듯이 익혀요.</p></div>
      <div class="dgrid">${games.map(card).join('')}</div>`;
  el.innerHTML = `<div class="dhead"><h2>실전 연습</h2><p>단어를 시험 문제와 실제 말하기로 이어 주는 네 가지 연습과, 놀듯이 단어를 익히는 게임이 있어요. 하루 하나씩, 추천부터 해 보세요.</p></div>
    <div class="grid"><div class="side">
      ${beg ? gameSec + `<div class="dhead gh"><h3>토익 실전</h3><p>단어가 익숙해지면 시험 형식으로 넘어가요. 문법과 독해는 초급부터 시작해요.</p></div>` : ''}
      <div class="dgrid">${cards.map(card).join('')}</div>
      ${beg ? '' : gameSec}
    </div><div class="side">
      <div class="card"><div class="hd"><h3>토익 준비도</h3><span>점수 예측이 아니에요</span></div>
        ${rows.map(r => `<div class="rrow">${ic(r.ic)}<div><div class="rt"><b>${r.t}</b><span>${esc(r.v)}</span></div><div class="rbar"><i style="width:${Math.round(Math.min(1, r.p) * 100)}%"></i></div><small>${esc(r.n)}</small></div></div>`).join('')}
        <p class="note">시험에 필요한 다섯 가지가 얼마나 준비됐는지 보여줘요. 막대가 고르게 차야 점수가 안정적으로 올라요.</p></div>
    </div></div>`;
}

// 좁은 화면에서 세로로 쌓이는 표: 각 칸에 열 제목을 붙여요
document.querySelectorAll('table.stack').forEach(t => {
  const h = [...t.querySelectorAll('thead th')].map(th => th.textContent);
  t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { td.dataset.l = h[i] || ''; }));
});

// ── 이벤트
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) return go(b.dataset.tab);
  if (b.dataset.say) return speak(b.dataset.say);
  // 실전 연습
  if (b.id === 'b-xfer') return xferView();
  if (b.hasAttribute('data-tquit')) return go('home');
  if (b.id === 'b-xcopy') return xferCopy();
  if (b.id === 'b-xin') return xferIn();
  if (b.hasAttribute('data-dquit')) { clearInterval(dtick); if (dict) dict.stop().catch(() => {}); return go('drill'); }
  if (b.dataset.dgo) { const k = b.dataset.dgo; return k === 'lis' ? startListen() : k === 'spk' ? startSpeak() : k === 'gram' ? startGram() : k === 'match' ? startMatch() : k === 'speed' ? startSpeed() : k === 'build' ? startBuild() : startRead(); }
  if (b.dataset.mgo) { const [id, m] = b.dataset.mgo.split(':'); return msStart(id, m); }
  if (b.hasAttribute('data-mquit')) { clearInterval(dtick); return go('master'); }
  if (dr && !dr.over) {
    if (b.dataset.mt && dr.kind === 'match') return matchTap(b);
    if (b.dataset.si != null && dr.kind === 'speed') return speedAnswer(+b.dataset.si);
    if (b.dataset.mi != null && (dr.kind === 'ms' || dr.kind === 'mx')) return msAnswer(+b.dataset.mi);
    if (b.dataset.bt != null && dr.kind === 'build') return buildTap(b);
    if (b.hasAttribute('data-bgive') && dr.kind === 'build' && !dr.cur.answered) return buildDone(false);
    if (b.hasAttribute('data-dnext')) return drNext();
    if (b.dataset.di != null && !dr.cur.answered) { const k = +b.dataset.di; if (dr.kind === 'gram') return gramAnswer(k); dr.cur.pick = k; return lisAnswer(k >= 0 && dr.cur.opts[k] === dr.items[dr.i].s); }
    if (b.hasAttribute('data-lplay')) return lisPlay();
    if (b.hasAttribute('data-lagain')) return speak(plain(dr.items[dr.i].s), dr.rate);
    if (b.hasAttribute('data-lslow')) return speak(plain(dr.items[dr.i].s), .8);
    if (b.hasAttribute('data-dgive') && !dr.cur.answered) return lisAnswer(false);
    if (b.dataset.ri) { const [q, i] = b.dataset.ri.split(':').map(Number); return readPick(q, i); }
    if (b.id === 'b-rsub') return readSubmit();
    if (b.id === 'b-dcheck' && !dr.cur.answered) return spkCheck();
    if (b.hasAttribute('data-dself') && !dr.cur.answered) return spkSelf();
    if (b.dataset.dselfok) { drCount(b.dataset.dselfok === '1'); save(); return drNext(); }
    if (b.id === 'mic') {
      if (!dict || dr.cur.answered) return;
      if (b.dataset.on) { dict.stop().catch(() => {}); return; }
      dr.heard = ''; dr.partial = '';
      dict.start().catch(err => { if (err && err.code === 'not_granted') { dict = null; spkStep(); } });
      return;
    }
  }
  if (b.dataset.answer) { S.pick = b.dataset.answer; save(); return home(); }
  if (b.dataset.switch && sess && !sess.answered) { sess.q[sess.i].force = b.dataset.switch; return step(); }
  if (b.dataset.topic) { S.topic = b.dataset.topic; save(); return home(); }
  if (b.dataset.tp != null) { lf.tp = b.dataset.tp; return listView(); }
  if (b.dataset.style) { S.style = b.dataset.style; save(); return home(); }
  if (b.dataset.goal) { S.goal = +b.dataset.goal; save(); return home(); }
  if (b.dataset.lv != null) { lf.lv = +b.dataset.lv; return listView(); }
  if (b.hasAttribute('data-quit')) { if (dict) dict.stop().catch(() => {}); return go('home'); }
  if (b.hasAttribute('data-next')) { if (sess) { sess.i++; step(); } return; }
  if (b.dataset.pi != null && pt) return placeAnswer(+b.dataset.pi);
  if (b.dataset.oi != null && sess && !sess.answered) { const k = +b.dataset.oi; const ch = k >= 0 ? sess.opts[k] : null; return answer(ch === sess.x, { chosen: ch && ch !== sess.x ? ch : null }); }
  if (b.hasAttribute('data-idk') && sess && !sess.answered) return answer(false, {});
  if (b.hasAttribute('data-hint') && sess && !sess.answered) {
    if (sess.hints < sess.target.length - 1) sess.hints++;
    $('#pat').innerHTML = pattern(sess.target, sess.hints);
    if (sess.hints >= sess.target.length - 1) b.disabled = true;
    return $('#ti').focus();
  }
  if (b.hasAttribute('data-skip') && sess) { if (dict) dict.stop().catch(() => {}); sess.q[sess.i].force = S.style === 'sent' ? 'clozeType' : 'spell'; return step(); }
  switch (b.dataset.go || b.id) {
    case 'b-place': return startPlace();
    case 'b-l1': S.level = 1; save(); return startSession();
    case 'b-start': return startSession();
    case 'b-more': S.extra = (S.extra || 0) + 5; save(); return startSession();
    case 'b-redo': return startSession(sess.done);
    case 'b-wp': return startSession(Object.keys(S.wrong));
    case 'b-check': return sess && !sess.answered && checkSpeech();
    case 'mic': {
      if (!dict) return;
      if (b.dataset.on) { dict.stop().catch(() => {}); return; }
      sess.heard = ''; sess.partial = '';
      dict.start().catch(err => { if (err && err.code === 'not_granted') { dict = null; sess.q[sess.i].force = S.style === 'sent' ? 'clozeType' : 'spell'; step(); } });
      return;
    }
  }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'tf') { e.preventDefault(); if (sess && !sess.answered) checkTyped(); }
  if (e.target.id === 'mf') { e.preventDefault(); const v = $('#mi').value.trim(); if (v && dr && dr.cur && !dr.cur.answered) msAnswer(-1, v); }
  if (e.target.id === 'df') { e.preventDefault(); if (dr && dr.cur && !dr.cur.answered) lisCheck(); }
});
document.addEventListener('input', e => { if (e.target.id === 'lq') { lf.q = e.target.value.trim(); listView(); } });
document.addEventListener('keydown', e => {
  if (tab !== 'learn' || e.target.tagName === 'INPUT') return;
  const n = +e.key;
  if (n >= 1 && n <= 4) { const b = document.querySelector(`[data-oi="${n - 1}"]:not(:disabled),[data-pi="${n - 1}"]:not(:disabled),[data-di="${n - 1}"]:not(:disabled),[data-si="${n - 1}"]:not(:disabled),[data-mi="${n - 1}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } }
  else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const b = $('[data-next],[data-dnext]'); if (b) { e.preventDefault(); b.click(); } }
});
MIC.partial = ({ text }) => { const m = sess || dr; if (!m) return; m.partial = text; const h = $('#heard'); if (h) h.textContent = (m.heard + ' ' + text).trim(); };
MIC.final = ({ text }) => { const m = sess || dr; if (!m) return; m.heard = (m.heard + ' ' + text).trim(); m.partial = ''; const h = $('#heard'); if (h) h.textContent = m.heard; };
MIC.state = ({ state }) => { const m = $('#mic'); if (!m) return; const on = state === 'listening'; m.style.background = on ? 'var(--red)' : ''; if (on) m.dataset.on = '1'; else delete m.dataset.on; m.setAttribute('aria-label', on ? '말하기 멈추기' : '말하기 시작'); };

render();

// ── 플랫폼 기능은 준비되는 대로 켭니다 (없어도 앱은 동작)
if (window.claude && claude.use) {
  claude.use('tts').then(t => { tts = t; if (tab === 'home') home(); }).catch(() => {});
  claude.use('dictation').then(d => {
    dict = d; if (!d) return;
    d.onPartial(e => MIC.partial(e)); d.onFinal(e => MIC.final(e)); d.onState(e => MIC.state(e));
  }).catch(() => {});
  (async () => {
    try {
      const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!d || !u) return;
      const id = await u.id(); if (!id) return;
      const ref = d.doc('data/users/' + id + '/progress');
      let to; const snap = await Promise.race([ref.get(), new Promise((_, r) => { to = setTimeout(() => r(new Error('timeout')), 10000); })]);
      clearTimeout(to);
      docRef = ref; setSync('계정에 저장됨 · 다른 폰과 이어져요');
      onFresh(snap);
      // 다른 폰에서 공부하면 바로 받아요. 앱 화면으로 돌아왔을 때도 한 번 더 확인해요
      ref.onSnapshot(onFresh, () => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') { clearTimeout(timer); push(); return; }
        ref.get().then(onFresh).catch(() => {});
      });
    } catch (e) { setSync('이 기기에만 저장 중'); }
  })();
}
}
