{
// ─────────────────────────────────────────────
// 말문: 레벨 테스트 · 단계별 퀴즈 · 오답 학습 · 간격 반복 복습
// ─────────────────────────────────────────────
const W = window.WORDS, LV = window.LEVELS;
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
const fresh = () => ({ v: 1, style: 'sent', answer: 'mix', at: 0, level: 0, goal: 10, xp: 0, streak: 0, lastDay: '', days: {}, cards: {}, wrong: {}, recent: [], slow: false, extra: 0, topic: 'all' });
let S = fresh();
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) S = Object.assign(fresh(), j); } catch (e) {}
// 답하는 방식: random(고르기·쓰기 랜덤, 기본) · mix(단계별) · write(쓰기만)
// 단어 목록이 바뀌면 사라진 단어의 기록은 정리해요
const fixPick = () => {
  if (!S.pick) S.pick = S.answer === 'write' ? 'write' : 'random';
  if (!['all', '토익', '스피치'].includes(S.topic)) S.topic = 'all';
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
async function push() {
  if (!docRef) return;
  if (saving) { again = true; return; }
  saving = true;
  try { await docRef.set({ s: JSON.stringify(S), at: S.at }); setSync('계정에 저장됨'); }
  catch (e) { setSync('계정 저장 실패 · 이 기기에는 저장됨'); }
  saving = false;
  if (again) { again = false; push(); }
}

// ── 오디오(발음 듣기)·받아쓰기(따라 말하기)
let tts = null, dict = null;
const canSpeak = () => !!tts || 'speechSynthesis' in window;
async function speak(text) {
  if (tts) {
    try { await tts.speak(text, { language: 'en', rate: .9 }); return; }
    catch (e) { if (e && e.code === 'not_granted') tts = null; else return; }
  }
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}
const MIC = { partial() {}, final() {}, state() {} };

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
const inTopic = x => S.topic === 'all' || x.tag === S.topic;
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
  for (const s of ['home', 'learn', 'wrong', 'list', 'guide']) $('#v-' + s).classList.toggle('hide', s !== v);
  document.body.dataset.v = v;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', String(b.dataset.tab === v)));
  scrollTo(0, 0);
}
function go(t) { tab = t; sess = null; pt = null; show(t); render(); }
function render() { if (tab === 'home') home(); else if (tab === 'wrong') wrongView(); else if (tab === 'list') listView(); }
let tt = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.remove('hide'); clearTimeout(tt); tt = setTimeout(() => el.classList.add('hide'), 3200); }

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
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>'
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
          <span class="lvn">${esc(lvName(S.level))} · ${pg.done}/${pg.total}${S.topic === 'all' ? '' : ' · ' + esc(S.topic) + '만'}</span></div>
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

  el.innerHTML = `<div class="grid"><div class="side">${main}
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
        ${canSpeak() ? `<button class="spk lt" data-say="${esc(plain(te))}">${ICON}예문 듣기</button>` : ''}</div>
      <div class="card"><div class="hd"><h3>설정</h3><span>말문을 내 방식대로</span></div>
        <div class="srow">${ic('text')}<div><b>학습 방식</b><span>${S.style === 'sent' ? '새 단어를 예문 빈칸에서 먼저 추측해요' : '뜻과 예문 카드를 먼저 보고 퀴즈로 익혀요'}</span>${seg('style', S.style === 'sent' ? 'sent' : 'card', [['sent', '문장으로'], ['card', '단어 카드로']])}</div></div>
        <div class="srow">${ic('pen')}<div><b>답하는 방식</b><span>${S.pick === 'write' ? '추측할 때만 고르고 나머지는 직접 써요' : S.pick === 'mix' ? '처음엔 고르고, 익숙해지면 써요' : '고르기와 쓰기가 랜덤으로 섞여요'} · 문제마다 바꿀 수 있어요</span>${seg('answer', S.pick, [['random', '랜덤'], ['mix', '단계별'], ['write', '쓰기만']])}</div></div>
        <div class="srow">${ic('tag')}<div><b>공부할 주제</b><span>${S.topic === '토익' ? '토익 빈출 업무 어휘만 새로 배워요' : S.topic === '스피치' ? '발표·연설·토론 표현만 새로 배워요' : '레벨마다 토익 96개, 스피치 54개를 섞어요'} · 복습은 주제와 상관없이 나와요</span>${seg('topic', S.topic, [['all', '전체'], ['토익', '토익만'], ['스피치', '스피치만']])}</div></div>
        <div class="srow">${ic('flag')}<div><b>하루 새 단어</b><span>목표가 클수록 레벨이 빨리 올라요</span>${seg('goal', S.goal, [5, 10, 15, 20].map(g => [g, g + '개']))}</div></div>
        ${S.level ? `<button class="srow" id="b-place">${ic('gauge')}<div><b>레벨 다시 측정</b><span>10문제 · 지금 ${S.level}레벨 ${esc(lvName(S.level))}</span></div>${ic('chev', 'ic chev')}</button>` : ''}</div>
    </div></div>`;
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
  <div class="meta">${esc(x.pos)} · ${x.lv}레벨 · ${esc(x.tag)}</div>
  <div class="ko">${esc(x.ko)}</div>
  ${x.ss.map(s => `<p class="sent">${marked(s)}</p><p class="meta">${esc(s.ko)}</p>`).join('')}
  <div class="tip">${esc(x.tip)}</div>
  <div class="row">${spkBtn(x.w)}${x.ss.map((s, i) => spkBtn(plain(s), `예문 ${i + 1} 듣기`)).join('')}</div>`;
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
  frame(`<div class="q">${label}${body}</div><div id="fb"></div>`);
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
      ${inSent ? `<p>${marked(sent)}</p>${BARE.includes(s.type) ? `<p class="meta">${esc(sent.ko)}</p>` : ''}` : ''}
      <p class="next">${esc(res.text)}${g ? ` · +${g === 3 ? 15 : 10} XP` : ''}</p></div>`;
  } else {
    let cmp = '';
    if (info.chosen) cmp = `<div class="cmp"><div><small>내가 고른 답</small><b>${esc(info.chosen.w)}</b><br>${esc(info.chosen.ko)}</div><div><small>정답</small><b>${esc(x.w)}</b><br>${esc(x.ko)}</div></div>`;
    if (info.typed) cmp = `<p class="meta">내 답: ${esc(info.typed)}</p><p class="diff">${diffHtml(diff(info.typed, info.target).ops)}</p><p class="meta">노랑은 빠졌거나 바꿔야 할 글자, 빨간 줄은 지울 글자예요.</p>`;
    if (info.heard != null) cmp = `<p class="meta">들린 말: ${esc(info.heard || '(인식된 말 없음)')}</p>`;
    h = `<div class="fb bad"><h3>정답: ${esc(x.w)}</h3>
      <p>${esc(x.pos)} · <b>${esc(x.ko)}</b></p>${cmp}
      <p>${marked(sent)}</p><p class="meta">${esc(sent.ko)}</p>
      ${other ? `<p class="meta" style="margin-top:12px">다른 예문</p><p>${marked(other)}</p><p class="meta">${esc(other.ko)}</p>` : ''}
      <div class="tip">${c && c.lapses >= 4 ? '<b>집중 단어</b> · ' : ''}${esc(x.tip)}</div>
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
const toks = t => t.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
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
      <div class="row">${[['', '모든 주제'], ['토익', '토익'], ['스피치', '스피치']].map(([k, l]) => `<button class="chip" data-tp="${k}" aria-pressed="${lf.tp === k}">${l}</button>`).join('')}</div></div><div class="list" id="ll"></div>`;
    el.dataset.ready = '1';
  }
  document.querySelectorAll('[data-lv]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.lv === lf.lv)));
  document.querySelectorAll('[data-tp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tp === lf.tp)));
  const q = lf.q.toLowerCase();
  const rows = W.filter(x => (!lf.lv || x.lv === lf.lv) && (!lf.tp || x.tag === lf.tp) && (!q || x.w.includes(q) || x.ko.includes(q)));
  $('#ll').innerHTML = rows.length ? rows.map(x => { const c = S.cards[x.w], st = stage(c);
    const nx = c && c.st === 'review' ? Math.round((c.due - sod()) / 864e5) : null;
    return `<div class="item"><h3>${esc(x.w)} <small>${x.lv}레벨 · ${esc(x.tag)}</small></h3><p><b>${esc(x.ko)}</b> · ${esc(x.pos)}</p>
      <p><span class="tag" style="${st ? `background:${SCOL[st]};color:${st === 1 ? '#1d1b3a' : '#fff'}` : ''}">${STAGES[st]}</span>
      ${nx != null ? `<span class="meta"> · ${nx <= 0 ? '오늘 복습' : nx + '일 뒤 복습'}</span>` : ''}</p></div>`; }).join('')
    : '<div class="empty"><b>찾는 단어가 없어요</b>검색어를 바꿔 보세요.</div>';
}
addEventListener('claude:export', e => e.detail.setRows('#ll', W.map(x => { const c = S.cards[x.w]; return { 단어: x.w, 레벨: x.lv, 주제: x.tag, 품사: x.pos, 뜻: x.ko, 예문: x.ss.map(plain).join(' / '), 해석: x.ss.map(o => o.ko).join(' / '), 단계: STAGES[stage(c)], '다음 복습': c && c.st === 'review' ? dkey(c.due) : '' }; })));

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
document.addEventListener('submit', e => { if (e.target.id === 'tf') { e.preventDefault(); if (sess && !sess.answered) checkTyped(); } });
document.addEventListener('input', e => { if (e.target.id === 'lq') { lf.q = e.target.value.trim(); listView(); } });
document.addEventListener('keydown', e => {
  if (tab !== 'learn' || e.target.tagName === 'INPUT') return;
  const n = +e.key;
  if (n >= 1 && n <= 4) { const b = document.querySelector(`[data-oi="${n - 1}"]:not(:disabled),[data-pi="${n - 1}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } }
  else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const b = $('[data-next]'); if (b) { e.preventDefault(); b.click(); } }
});
MIC.partial = ({ text }) => { if (!sess) return; sess.partial = text; const h = $('#heard'); if (h) h.textContent = (sess.heard + ' ' + text).trim(); };
MIC.final = ({ text }) => { if (!sess) return; sess.heard = (sess.heard + ' ' + text).trim(); sess.partial = ''; const h = $('#heard'); if (h) h.textContent = sess.heard; };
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
      const remote = snap.exists ? snap.data() : null;
      if (remote && remote.at > (S.at || 0)) {
        const j = JSON.parse(remote.s);
        if (j && j.v === 1) { S = Object.assign(fresh(), j); fixPick(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (!sess && !pt) render(); }
      }
      docRef = ref; setSync('계정에 저장됨');
      const cached = snap.metadata && snap.metadata.fromCache;
      if (!cached && S.at && (!remote || S.at > remote.at)) push();
    } catch (e) { setSync('이 기기에 저장 중'); }
  })();
}
}
