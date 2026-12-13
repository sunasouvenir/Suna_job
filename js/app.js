/* 꿈의 정원 마을 — 화면 */
(function () {
  const D = window.D, A = window.A, S = window.Store;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = A.esc;
  const app = $('#app');

  /* ---------- 기기에 기억하기 ---------- */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 무시 */ } },
  };
  const sessions = () => LS.get('dreamgarden.session', {});
  const mySession = code => sessions()[code] || null;
  function setSession(code, s) { const all = sessions(); if (s) all[code] = s; else delete all[code]; LS.set('dreamgarden.session', all); }

  const st = { code: null, cls: null, me: null, ans: {}, gname: '', step: 0, village: null, visit: null, view: null, timer: null };

  /* ---------- 공통 조각 ---------- */
  function toast(msg, kind = '') {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.className = 'show ' + kind; t.textContent = msg;
    clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = ''; }, 2600);
  }
  const errMsg = e => (e && e.message) || '잠시 후 다시 해 주세요.';
  function stopPolling() { clearInterval(st.timer); st.timer = null; }
  function baseUrl() { return location.href.split('#')[0].split('?')[0]; }
  function linkFor(code) { return baseUrl() + '?c=' + code; }
  function setUrl(code) {
    try { if (/^https?:/.test(location.protocol)) history.replaceState(null, '', code ? '?c=' + code : location.pathname); } catch (e) { /* 액자 안에서는 무시 */ }
  }
  const modeBadge = () => S.mode === 'local' ? `<span class="mode">체험 모드 · 이 기기에만 저장돼요</span>` : '';

  /* ---------- 입체(3D) 화면 ---------- */
  const can3D = () => !!(window.G3 && window.G3.ok());
  const use3D = () => can3D() && LS.get('dreamgarden.view', '3d') !== '2d';
  const viewBtn = () => can3D() ? `<button class="vtog" data-act="toggle3d" aria-label="${use3D() ? '그림으로 보기' : '입체로 보기'}">${use3D() ? '그림으로' : '입체 3D'}</button>` : '';
  // host 안에 정원을 그림: 입체로 볼 수 있으면 3D, 아니면 그림(SVG)
  function paintGarden(host, ans, seed, opts = {}) {
    if (!host) return null;
    if (use3D()) {
      host.innerHTML = ''; host.classList.add('g3host');
      try {
        const h = window.G3.garden(host, ans, seed, opts);
        if (h) {
          h.ready.catch(err => console.warn(err));
          if (opts.hint !== false) {
            host.insertAdjacentHTML('beforeend', `<span class="g3hint" aria-hidden="true">${opts.hint || '끌어서 빙글 돌려 보세요'}</span>`);
            h.view.canvas.addEventListener('pointerdown', () => { const t = host.querySelector('.g3hint'); if (t) t.classList.add('off'); }, { once: true });
          }
          if (opts.toggle !== false) host.insertAdjacentHTML('beforeend', viewBtn());
          return h;
        }
      } catch (err) { console.warn(err); }
      host.classList.remove('g3host');
    }
    host.innerHTML = A.garden(ans, seed, { label: opts.label }).svg + (opts.toggle !== false ? viewBtn() : '');
    return null;
  }
  const live = h => h && h.view && !h.view.dead;

  /* ================= 첫 화면 ================= */
  function home(err) {
    stopPolling(); st.view = 'home'; st.g3 = null;
    const sample = { likes: ['draw', 'music', 'plant'], values: ['friend'], place: 'river', things: ['dog', 'kite'], traits: ['kind', 'active'], color: 'pink', job: 'vet' };
    app.innerHTML = `
      <main class="home">
        <section class="hero">
          <div class="hero-art" id="heroArt"></div>
          <div class="hero-text">
            <h1>우리 반<br>꿈의 정원 마을</h1>
            <p>좋아하는 것, 소중한 마음, 성격, 꿈의 직업을 답하면 나만의 정원이 자라요. 완성하면 반 친구들의 정원이 모여 하나의 마을이 돼요.</p>
            ${modeBadge()}
          </div>
        </section>
        <section class="cards">
          <form class="panel" id="f-code">
            <h2>마을 코드로 들어가기</h2>
            <p class="sub">선생님이 알려 준 코드나 QR 코드로 들어와요.</p>
            <label class="fld"><span>마을 코드</span><input id="i-code" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="예: K7P2Q" value="${S.mode === 'local' ? '' : ''}"></label>
            ${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}
            <button class="btn primary" type="submit">들어가기</button>
          </form>
          <div class="panel">
            <h2>선생님이라면</h2>
            <p class="sub">새 마을을 만들면 QR 코드가 생겨요. 10~40명이 한 마을에 살 수 있어요.</p>
            <button class="btn" data-act="teacher-new">새 마을 만들기</button>
            <button class="btn ghost" data-act="teacher-manage">우리 마을 관리하기</button>
          </div>
          ${S.mode === 'local' ? `<div class="panel try">
            <h2>먼저 체험해 보기</h2>
            <p class="sub">예시 친구 14명이 사는 체험 마을이에요. 내 정원을 만들어 넣어 볼 수 있어요.</p>
            <button class="btn leaf" data-act="demo">체험 마을로 가기</button>
          </div>` : ''}
        </section>
      </main>`;
    paintGarden($('#heroArt'), sample, 'hero', { label: '꿈의 정원 예시', autoRotate: true, zoom: false, pan: false, hint: false, toggle: false, rotate: false, radius: 6.6 });
    $('#f-code').onsubmit = e => { e.preventDefault(); const c = $('#i-code').value.trim().toUpperCase(); if (c) openClass(c); };
  }

  async function openClass(code, then) {
    try {
      const cls = await S.getClass(code);
      if (!cls) return home(S.ERR.NO_CLASS);
      st.code = cls.code; st.cls = cls; setUrl(cls.code);
      const s = mySession(cls.code);
      if (then) return then();
      if (s) return resume(s);
      join();
    } catch (e) { home(errMsg(e)); }
  }

  async function resume(s) {
    try {
      const g = await S.join(st.code, s.name, s.pin);
      st.me = { id: g.id, name: g.name, pin: s.pin, locked: g.locked };
      if (g.locked) return village();
      st.ans = g.answers || {}; st.gname = g.gardenName || ''; st.step = firstOpenStep(st.ans);
      if (!Array.isArray(st.ans.deco)) {
        // 예전 방식(자동) 정원은 지금 모습 그대로 직접 꾸미기로 옮겨 줌
        if (st.step === 5) { const ad = A.autoDeco(st.ans, st.me.id); st.ans.deco = ad.deco; st.ans.tiles = ad.tiles; }
        else st.ans.deco = [];
      }
      if (!st.ans.tiles || typeof st.ans.tiles !== 'object') st.ans.tiles = {};
      build();
    } catch (e) { setSession(st.code, null); join(errMsg(e)); }
  }

  /* ================= 학생 입장 ================= */
  function join(err) {
    stopPolling(); st.view = 'join';
    app.innerHTML = `
      <main class="join">
        <header class="bar"><button class="icon-btn" data-act="home" aria-label="처음으로">‹</button><b>${esc(st.cls.name)}</b><span></span></header>
        <form class="panel narrow" id="f-join">
          <h2>내 정원 만들기</h2>
          <p class="sub">이름과 나만 아는 비밀 숫자 4자리를 정해요. 다른 기기에서 다시 들어올 때 필요해요.</p>
          <label class="fld"><span>이름</span><input id="i-name" maxlength="12" autocomplete="off" placeholder="예: 김하늘" required></label>
          <label class="fld"><span>비밀 숫자 4자리</span><input id="i-pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" placeholder="● ● ● ●" required></label>
          ${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}
          <button class="btn primary" type="submit">시작하기</button>
          <p class="sub small">이미 만든 정원이 있다면 같은 이름과 비밀 숫자로 들어오면 이어서 할 수 있어요.</p>
        </form>
        <div class="center"><button class="btn ghost" data-act="peek">마을 먼저 구경하기</button></div>
        ${S.mode === 'local' && st.code === 'DEMO' ? `<p class="center sub small">체험 마을의 예시 친구는 비밀 숫자 1234로 들어갈 수 있어요.</p>` : ''}
      </main>`;
    $('#f-join').onsubmit = async e => {
      e.preventDefault();
      const name = $('#i-name').value.trim(), pin = $('#i-pin').value.trim();
      if (!name) return join('이름을 적어 주세요.');
      if (!/^\d{4}$/.test(pin)) return join('비밀 숫자는 숫자 4자리예요.');
      setSession(st.code, { name, pin });
      resume({ name, pin });
    };
    setTimeout(() => { const n = $('#i-name'); if (n) n.focus(); }, 50);
  }

  /* ================= 정원 꾸미기 ================= */
  function firstOpenStep(a) {
    if (!(a.likes || []).length) return 0;
    if (!(a.values || []).length) return 1;
    if (!a.place) return 2;
    if (!(a.traits || []).length || !a.color) return 3;
    if (!a.job && !a.jobText) return 4;
    return 5;
  }
  function stepReady(i, a) {
    if (i === 0) return (a.likes || []).length > 0;
    if (i === 1) return (a.values || []).length > 0;
    if (i === 2) return !!a.place;
    if (i === 3) return (a.traits || []).length > 0 && !!a.color;
    if (i === 4) return !!(a.job && a.job !== 'custom') || !!(a.jobText || '').trim();
    return true;
  }
  const chip = (group, id, label, on, extra = '') => `<button type="button" class="chip${on ? ' on' : ''}" data-pick="${group}" data-id="${esc(id)}" aria-pressed="${on}">${extra}${esc(label)}</button>`;

  function stepBody(i) {
    const a = st.ans;
    if (i === 0) return `<div class="chips">${D.likes.map(l => chip('likes', l.id, l.label, (a.likes || []).includes(l.id))).join('')}</div>
      <label class="fld"><span>또 좋아하거나 잘하는 것 (선택)</span><input data-text="likesText" maxlength="30" value="${esc(a.likesText || '')}" placeholder="예: 레고로 성 만들기"></label>`;
    if (i === 1) return `<div class="vals">${D.values.map(v => `<button type="button" class="val${(a.values || []).includes(v.id) ? ' on' : ''}" data-pick="values" data-id="${v.id}" aria-pressed="${(a.values || []).includes(v.id)}"><b>${v.label}</b><span>${v.desc}</span></button>`).join('')}</div>`;
    if (i === 2) return `<h4>나를 닮은 장소 · 자주 가는 곳</h4><div class="chips">${D.places.map(p => chip('place', p.id, p.label, a.place === p.id)).join('')}</div>
      <h4>갖고 싶은 물건 · 나를 나타내는 물건</h4><div class="chips">${D.things.map(t => chip('things', t.id, t.label, (a.things || []).includes(t.id))).join('')}</div>`;
    if (i === 3) return `<div class="chips">${D.traits.map(t => chip('traits', t.id, t.label, (a.traits || []).includes(t.id), `<i class="dots">${t.trees.slice(0, 3).map(c => `<i style="background:${c}"></i>`).join('')}</i>`)).join('')}</div>
      <h4>내가 좋아하는 색</h4><div class="swatches">${D.colors.map(c => `<button type="button" class="sw${a.color === c.id ? ' on' : ''}" data-pick="color" data-id="${c.id}" aria-pressed="${a.color === c.id}" title="${c.label}"><i style="background:${c.hex}"></i><span>${c.label}</span></button>`).join('')}</div>`;
    if (i === 4) {
      const m = a.job === 'custom' ? (D.matchJob(a.jobText) || D.dreamJob) : null;
      return `<div class="jobs">${D.jobs.map(j => `<button type="button" class="job${a.job === j.id ? ' on' : ''}" data-pick="job" data-id="${j.id}" aria-pressed="${a.job === j.id}"><i class="sym" style="--c:${j.roof}"><svg viewBox="-13 -13 26 26">${A.sym(j.sym, 1)}</svg></i>${j.name}</button>`).join('')}</div>
        <label class="fld"><span>목록에 없으면 직접 적어요</span><input data-text="jobText" maxlength="20" value="${esc(a.job === 'custom' ? a.jobText || '' : '')}" placeholder="예: 동물 사진작가, 곤충 박사"></label>
        <p class="match" id="match">${m ? (m === D.dreamJob ? `‘${esc(a.jobText)}’만의 특별한 꿈의 집이 지어져요.` : `‘${esc(a.jobText)}’에는 <b>${m.name}</b>의 집과 도구가 어울려요.`) : ''}</p>
        <label class="fld"><span>왜 이 일을 하고 싶나요? (선택)</span><input data-text="jobWhy" maxlength="40" value="${esc(a.jobWhy || '')}" placeholder="예: 아픈 동물을 돕고 싶어서"></label>`;
    }
    return '';
  }
  const LIMIT = { likes: 3, values: 2, things: 2, traits: 2 };

  function build() {
    stopPolling(); st.view = 'build';
    const i = st.step;
    const total = D.steps.length;
    const stepInfo = D.steps[i];
    app.innerHTML = `
      <main class="build${i === 5 ? ' decor' : ''}">
        <header class="bar">
          <button class="icon-btn" data-act="leave-build" aria-label="마을로">‹</button>
          <b>${esc(st.me.name)}의 정원</b>
          <ol class="steps" aria-label="진행">${[0, 1, 2, 3, 4, 5, 6].map(k => `<li class="${k < i ? 'done' : k === i ? 'now' : ''}" ${k === 5 ? 'title="직접 꾸미기"' : ''}>${k < 5 ? k + 1 : k === 5 ? '꾸' : '★'}</li>`).join('')}</ol>
        </header>
        <section class="stage" aria-live="polite">
          <div class="stage-frame" id="stage"></div>
          <div class="stage-tag">${esc(st.gname || st.me.name + '의 정원')}${D.jobTitle(st.ans) ? ` · <b>${esc(D.jobTitle(st.ans))}</b>` : ''}</div>
        </section>
        <section class="panel qpanel" id="q">
          ${i < total ? `
            <p class="qno">질문 ${stepInfo.no} / ${total}</p>
            <h2>${stepInfo.title}</h2>
            <p class="ask">${stepInfo.ask}</p>
            <p class="effect"><svg viewBox="-12 -12 24 24" width="18" height="18" aria-hidden="true">${A.sym('flower', .9)}</svg>${stepInfo.effect} <em>${stepInfo.hint}</em></p>
            <div class="body">${stepBody(i)}</div>
          ` : i === 5 ? decoBody() : finalBody()}
          <div class="nav">
            ${i > 0 ? `<button class="btn ghost" data-act="prev">이전</button>` : '<span></span>'}
            ${i < total ? `<button class="btn primary" data-act="next" ${stepReady(i, st.ans) ? '' : 'disabled'}>${i === total - 1 ? '꾸미러 가기' : '다음'}</button>` : i === 5 ? `<button class="btn primary" data-act="next">다 꾸몄어요</button>` : ''}
          </div>
        </section>
      </main>`;
    st.g3 = paintGarden($('#stage'), st.ans, st.me.id, stageOpts());
    bindBuild();
  }
  function stageOpts() {
    const o = { label: st.me.name + '의 정원' };
    if (st.step === 5) {
      o.hint = '끌면 빙글 돌고, 톡 누르면 놓여요';
      o.onTap = (i, j) => placeAt(i, j);
      o.onHover = (i, j) => A.reserved(i, j) || (A.isPath(i, j) && !DK.tool.startsWith('X'));
    }
    return o;
  }
  function gardenSvg() { return A.garden(st.ans, st.me.id, { label: st.me.name + '의 정원' }).svg; }
  function refreshStage(prevUsed) {
    const stage = $('#stage');
    if (live(st.g3)) st.g3.set(st.ans);
    else {
      const oldKeys = new Set([...stage.querySelectorAll('[data-k]')].map(e => e.dataset.k));
      stage.innerHTML = gardenSvg() + viewBtn();
      stage.querySelectorAll('[data-k]').forEach(e => { if (!oldKeys.has(e.dataset.k)) e.classList.add('popin'); });
    }
    const tag = $('.stage-tag'); if (tag) tag.innerHTML = `${esc(st.gname || st.me.name + '의 정원')}${D.jobTitle(st.ans) ? ` · <b>${esc(D.jobTitle(st.ans))}</b>` : ''}`;
    if (prevUsed) {
      const now = A.unlocked(st.ans);
      const added = now.filter(x => !prevUsed.includes(x));
      if (added.length) toast('꾸미기 상자에 생겼어요: ' + [...new Set(added)].slice(0, 6).join(', ') + (added.length > 6 ? ' …' : ''), 'leaf');
    }
    const nx = $('[data-act="next"]'); if (nx) nx.disabled = !stepReady(st.step, st.ans);
  }
  function bindBuild() {
    const q = $('#q');
    q.addEventListener('click', e => {
      const b = e.target.closest('[data-pick]'); if (!b) return;
      const g = b.dataset.pick, id = b.dataset.id, a = st.ans;
      const before = A.unlocked(a);
      if (LIMIT[g]) {
        const arr = (a[g] || []).slice(); const k = arr.indexOf(id);
        if (k >= 0) arr.splice(k, 1); else { if (arr.length >= LIMIT[g]) { toast(`최대 ${LIMIT[g]}개까지 고를 수 있어요. 하나를 먼저 빼 주세요.`); return; } arr.push(id); }
        a[g] = arr;
        b.classList.toggle('on', arr.includes(id)); b.setAttribute('aria-pressed', arr.includes(id));
      } else {
        a[g] = a[g] === id ? null : id;
        if (g === 'job') { if (a.job) a.jobText = ''; const inp = q.querySelector('[data-text="jobText"]'); if (inp) inp.value = ''; const m = $('#match'); if (m) m.textContent = ''; }
        q.querySelectorAll(`[data-pick="${g}"]`).forEach(x => { const on = a[g] === x.dataset.id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      }
      refreshStage(before);
    });
    q.addEventListener('input', e => {
      const t = e.target.dataset.text; if (!t) return;
      const a = st.ans; a[t] = e.target.value;
      if (t === 'jobText') {
        if (e.target.value.trim()) { a.job = 'custom'; q.querySelectorAll('[data-pick="job"]').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', false); }); }
        else if (a.job === 'custom') a.job = null;
        const m = D.matchJob(a.jobText), el = $('#match');
        if (el) el.innerHTML = a.jobText && a.jobText.trim() ? (m ? `‘${esc(a.jobText)}’에는 <b>${m.name}</b>의 집과 도구가 어울려요.` : `‘${esc(a.jobText)}’만의 특별한 꿈의 집이 지어져요.`) : '';
        clearTimeout(bindBuild.h); bindBuild.h = setTimeout(() => refreshStage(), 350);
      }
      if (t === 'gname') { st.gname = e.target.value; const tag = $('.stage-tag'); if (tag) tag.firstChild && (tag.innerHTML = `${esc(st.gname || st.me.name + '의 정원')}${D.jobTitle(st.ans) ? ` · <b>${esc(D.jobTitle(st.ans))}</b>` : ''}`); }
      const nx = $('[data-act="next"]'); if (nx) nx.disabled = !stepReady(st.step, st.ans);
    });
    if (st.step === 5) { bindDeco(); fitThumbs($('#deco')); }
    if (st.step === 6) bindStamp();
  }

  /* ---------- 직접 꾸미기 ---------- */
  const DK = { tab: 'trees', tool: 'T.round', tcolor: '#86bb5a', fcolor: '#f28bb6', undo: [] };
  const hex6 = c => c.replace('#', '').toLowerCase();
  function toolId() {
    const t = DK.tool;
    if (t.startsWith('T.')) return t + '.' + hex6(DK.tcolor);
    if (t.startsWith('F.')) return t + '.' + hex6(t === 'F.sunflower' ? '#f5c842' : t === 'F.lavender' ? '#9a6fd6' : DK.fcolor);
    return t;
  }
  function decoBody() {
    return `
      <p class="qno">6단계 · 직접 꾸미기</p>
      <h2>내 손으로 정원 꾸미기</h2>
      <p class="ask">꾸미기 상자에서 하나 고르고, 위 정원의 땅을 콕 눌러 놓아요. 같은 걸 다시 누르면 빠지고, 다른 걸 고르고 누르면 바뀌어요.</p>
      <div id="deco">${decoInner()}</div>`;
  }
  function decoInner() {
    const pal = A.palette(st.ans), ctx = A.decoCtx(st.ans, st.me.id);
    const tabs = [['trees', '나무'], ['flowers', '꽃 · 풀'], ['ground', '땅'], ['job', '내 꿈'], ['story', '나의 이야기'], ['general', '소품']];
    const item = (id, label, thumbId, extra = '', on = DK.tool === id) => `<button type="button" class="ditem${on ? ' on' : ''}" data-tool="${id}" ${extra} aria-pressed="${on}"><i>${A.thumb(thumbId || id, ctx)}</i><span>${esc(label)}</span></button>`;
    const swatch = (attr, cur, cols) => `<div class="dswatch" role="group" aria-label="색 고르기">${cols.map(c => `<button type="button" class="sw${cur === c ? ' on' : ''}" data-${attr}="${c}" aria-label="색 ${c}" aria-pressed="${cur === c}"><i style="background:${A.tone(c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c)}"></i></button>`).join('')}</div>`;
    let body = '';
    if (DK.tab === 'trees') {
      body = (pal.mine.length ? `<h4>내 성격에 어울리는 나무</h4><div class="dgrid">${pal.mine.flatMap(m => m.colors.map(c => item('T.' + m.shape, (pal.trees.find(t => t.id === 'T.' + m.shape) || { label: '나무' }).label, 'T.' + m.shape + '.' + hex6(c), `data-color="${c}"`, DK.tool === 'T.' + m.shape && DK.tcolor === c))).join('')}</div>` : '') +
        `<h4>나무 색</h4>${swatch('tcolor', DK.tcolor, pal.treeColors)}<h4>나무 모양</h4><div class="dgrid">${pal.trees.map(t => item(t.id, t.label, t.id + '.' + hex6(DK.tcolor))).join('')}</div>`;
    } else if (DK.tab === 'flowers') {
      body = `<h4>꽃 색</h4>${swatch('fcolor', DK.fcolor, pal.flowerColors)}<h4>꽃</h4><div class="dgrid">${pal.flowers.map(f => item(f.id, f.label, f.id + '.' + hex6(f.id === 'F.sunflower' ? '#f5c842' : f.id === 'F.lavender' ? '#9a6fd6' : DK.fcolor))).join('')}</div>
        <h4>풀 · 돌</h4><div class="dgrid">${pal.nature.map(n => item(n.id, n.label)).join('')}</div>`;
    } else if (DK.tab === 'ground') {
      body = `<p class="sub small">땅을 칠하는 붓이에요. 연못을 만들거나 돌길을 이어 보세요.</p><div class="dgrid">${pal.ground.map(g => item(g.id, g.label)).join('')}</div>`;
    } else if (DK.tab === 'job') {
      body = pal.job.length ? `<p class="sub small"><b>${esc(pal.jobName)}</b>의 꿈에서 나온 물건이에요.</p><div class="dgrid">${pal.job.map(x => item(x.id, x.label)).join('')}</div>` : `<p class="sub">꿈 직업을 고르면 여기에 직업 물건이 생겨요.</p>`;
    } else if (DK.tab === 'story') {
      body = pal.story.length ? `<p class="sub small">좋아하는 것, 소중한 마음, 닮은 장소와 물건에서 나온 것이에요.</p><div class="dgrid">${pal.story.map(x => item(x.id, x.label)).join('')}</div>` : `<p class="sub">질문에 답하면 여기에 물건이 생겨요.</p>`;
    } else body = `<div class="dgrid">${pal.general.map(x => item(x.id, x.label)).join('')}</div>`;
    const n = st.ans.deco.length;
    return `
      <div class="dtabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" class="chip${DK.tab === k ? ' on' : ''}" data-tab="${k}" aria-selected="${DK.tab === k}">${l}</button>`).join('')}</div>
      <div class="dtools">
        <button type="button" class="btn sm${DK.tool === 'X' ? ' leaf' : ''}" data-tool="X" aria-pressed="${DK.tool === 'X'}">지우개</button>
        <button type="button" class="btn sm" data-dact="undo" ${DK.undo.length ? '' : 'disabled'}>되돌리기</button>
        <button type="button" class="btn sm" data-dact="auto">추천대로 채우기</button>
        <button type="button" class="btn sm ghost" data-dact="clear" ${n || Object.keys(st.ans.tiles).length ? '' : 'disabled'}>모두 지우기</button>
        <span class="dcount">${n} / ${A.MAX_DECO}</span>
      </div>
      <div class="dbody">${body}</div>`;
  }
  function renderDeco() { const el = $('#deco'); if (el) { el.innerHTML = decoInner(); fitThumbs(el); } }
  // 작은 그림이 칸에 꽉 차도록 viewBox 맞추기
  function fitThumbs(root) {
    root.querySelectorAll('.ditem svg').forEach(svg => {
      const g = svg.querySelector('.th'); if (!g) return;
      try {
        const b = g.getBBox(); if (!b.width || !b.height) return;
        const pad = 3, w = Math.max(b.width, b.height * 1.1) + pad * 2, h = Math.max(b.height, b.width / 1.1) + pad * 2;
        svg.setAttribute('viewBox', `${(b.x + b.width / 2 - w / 2).toFixed(1)} ${(b.y + b.height / 2 - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
      } catch (e) { /* 화면에 없을 때 */ }
    });
  }
  function snapshot() { DK.undo.push(JSON.stringify({ deco: st.ans.deco, tiles: st.ans.tiles })); if (DK.undo.length > 40) DK.undo.shift(); }
  let decoSaveT = 0;
  function decoChanged() { refreshStage(); renderDeco(); clearTimeout(decoSaveT); decoSaveT = setTimeout(saveDraft, 1500); }
  function placeAt(i, j) {
    const a = st.ans, key = i + ',' + j, tool = DK.tool;
    if (A.reserved(i, j)) return toast('여기는 집과 간판 자리예요.');
    const onPath = A.isPath(i, j), idx = a.deco.findIndex(e => e[0] === i && e[1] === j);
    if (tool === 'X') {
      if (idx < 0 && !a.tiles[key]) return;
      snapshot();
      if (idx >= 0) a.deco.splice(idx, 1); else delete a.tiles[key];
      return decoChanged();
    }
    if (tool.startsWith('G.')) {
      if (onPath) return toast('집으로 가는 길은 그대로 두어요.');
      const t = tool.slice(2);
      if ((t === 'g' && !a.tiles[key]) || a.tiles[key] === t) return;
      snapshot();
      if (t === 'g') delete a.tiles[key]; else { a.tiles[key] = t; if (t === 'w' && idx >= 0) a.deco.splice(idx, 1); }
      return decoChanged();
    }
    if (onPath) return toast('길 위에는 놓을 수 없어요. 길 옆 땅에 놓아 보세요.');
    if (a.tiles[key] === 'w') return toast('물 위에는 놓을 수 없어요.');
    const id = toolId();
    snapshot();
    if (idx >= 0 && a.deco[idx][2] === id) a.deco.splice(idx, 1);
    else if (idx >= 0) a.deco[idx] = [i, j, id];
    else { if (a.deco.length >= A.MAX_DECO) { DK.undo.pop(); return toast(`정원에는 ${A.MAX_DECO}개까지 놓을 수 있어요. 지우개로 하나를 빼 주세요.`); } a.deco.push([i, j, id]); }
    decoChanged();
  }
  function bindDeco() {
    const stage = $('#stage');
    if (!live(st.g3)) bindDecoSvg(stage);
    bindDecoPanel();
  }
  function bindDecoSvg(stage) {
    const tileAt = e => {
      const svg = stage.querySelector('svg'); if (!svg) return null;
      const m = svg.getScreenCTM(); if (!m) return null;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      return A.pick(p.x, p.y);
    };
    stage.addEventListener('click', e => { const t = tileAt(e); if (t) placeAt(t.i, t.j); });
    stage.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const svg = stage.querySelector('svg'); if (!svg) return;
      const old = svg.querySelector('.cursor'); if (old) old.remove();
      const t = tileAt(e); if (!t) return;
      svg.insertAdjacentHTML('beforeend', A.tileOutline(t.i, t.j, A.reserved(t.i, t.j) || (A.isPath(t.i, t.j) && !DK.tool.startsWith('X'))));
    });
    stage.addEventListener('pointerleave', () => { const c = stage.querySelector('.cursor'); if (c) c.remove(); });
  }
  function bindDecoPanel() {
    $('#q').addEventListener('click', e => {
      const tab = e.target.closest('[data-tab]'); if (tab) { DK.tab = tab.dataset.tab; return renderDeco(); }
      const tl = e.target.closest('[data-tool]');
      if (tl) { DK.tool = tl.dataset.tool; if (tl.dataset.color) DK.tcolor = tl.dataset.color; return renderDeco(); }
      const tc = e.target.closest('[data-tcolor]'); if (tc) { DK.tcolor = tc.dataset.tcolor; if (!DK.tool.startsWith('T.')) DK.tool = 'T.round'; return renderDeco(); }
      const fc = e.target.closest('[data-fcolor]'); if (fc) { DK.fcolor = fc.dataset.fcolor; if (!DK.tool.startsWith('F.') || DK.tool === 'F.sunflower' || DK.tool === 'F.lavender') DK.tool = 'F.daisy'; return renderDeco(); }
      const da = e.target.closest('[data-dact]'); if (!da) return;
      const a = st.ans, act = da.dataset.dact;
      if (act === 'undo') { const prev = DK.undo.pop(); if (!prev) return; const o = JSON.parse(prev); a.deco = o.deco; a.tiles = o.tiles; return decoChanged(); }
      if (act === 'auto') {
        if (a.deco.length && !confirm('지금 꾸민 것 대신 추천 배치로 채울까요? 되돌리기로 돌아올 수 있어요.')) return;
        snapshot(); const ad = A.autoDeco(a, st.me.id); a.deco = ad.deco; a.tiles = ad.tiles;
        toast('추천대로 채웠어요. 마음에 안 드는 건 바꾸거나 지워 보세요.', 'leaf');
        return decoChanged();
      }
      if (act === 'clear') { if (!confirm('놓은 것을 모두 지울까요? 되돌리기로 돌아올 수 있어요.')) return; snapshot(); a.deco = []; a.tiles = {}; return decoChanged(); }
    });
  }
  function saveDraft() { return S.save(st.me.id, st.me.pin, st.gname, st.ans, false).catch(e => toast(errMsg(e), 'bad')); }

  function finalBody() {
    const job = D.jobTitle(st.ans);
    const sugg = [`${st.me.name}의 ${job || '꿈'} 정원`, `반짝이는 ${job || '꿈'}의 집`, `${st.me.name}네 비밀 정원`];
    const used = [...new Set(A.used(st.ans, st.me.id))];
    return `
      <p class="qno">마지막 단계</p>
      <h2>정원 이름 짓고 약속하기</h2>
      <label class="fld"><span>정원 이름</span><input data-text="gname" maxlength="24" value="${esc(st.gname)}" placeholder="${esc(sugg[0])}"></label>
      <div class="chips">${sugg.map(s => `<button type="button" class="chip" data-sugg="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div class="made"><h4>내 정원에 있는 것</h4><p>${used.map(u => `<span>${esc(u)}</span>`).join('')}</p></div>
      <div class="promise">
        <p class="vow">나는 내 정원을 정성껏 완성했어요.<br><b>완성한 정원은 다시 고치지 않을게요.</b><br>친구들의 정원도 소중히 구경할게요.</p>
        <button class="stamp" id="stamp" aria-label="약속 도장 누르고 있기"><span class="ring"></span><span class="ink">약속</span><span class="slbl">꾹 누르고 있기</span></button>
      </div>`;
  }
  function bindStamp() {
    $('#q').addEventListener('click', e => {
      const s = e.target.closest('[data-sugg]'); if (!s) return;
      st.gname = s.dataset.sugg; const inp = $('[data-text="gname"]'); if (inp) inp.value = st.gname;
      const tag = $('.stage-tag'); if (tag) tag.innerHTML = `${esc(st.gname)}${D.jobTitle(st.ans) ? ` · <b>${esc(D.jobTitle(st.ans))}</b>` : ''}`;
    });
    const b = $('#stamp'); let t0 = 0, raf = 0, done = false;
    const HOLD = 1100;
    function tick() { const p = Math.min(1, (performance.now() - t0) / HOLD); b.style.setProperty('--p', p); if (p >= 1) { finish(); return; } raf = requestAnimationFrame(tick); }
    function start(e) { if (done) return; e.preventDefault(); t0 = performance.now(); b.classList.add('hold'); raf = requestAnimationFrame(tick); }
    function stop() { if (done) return; cancelAnimationFrame(raf); b.classList.remove('hold'); b.style.setProperty('--p', 0); }
    b.addEventListener('pointerdown', start); b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); b.addEventListener('pointercancel', stop);
    b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) start(e); });
    b.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') stop(); });
    async function finish() {
      done = true; cancelAnimationFrame(raf); b.classList.add('stamped');
      if (!st.gname.trim()) st.gname = `${st.me.name}의 ${D.jobTitle(st.ans) || '꿈'} 정원`;
      try {
        await S.save(st.me.id, st.me.pin, st.gname, st.ans, true);
        st.me.locked = true;
        setTimeout(celebrate, 500);
      } catch (e) { done = false; b.classList.remove('stamped', 'hold'); toast(errMsg(e), 'bad'); }
    }
  }
  function celebrate() {
    app.innerHTML = `
      <main class="finish">
        <div class="confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * .25}s;--c:${['#e5534b', '#f5c842', '#6ec6f0', '#7cc26a', '#f28bb6', '#9a6fd6'][i % 6]}"></i>`).join('')}</div>
        <section class="panel narrow center">
          <div class="seal">약속</div>
          <h2>${esc(st.gname)} 완성!</h2>
          <p class="sub">약속 도장을 찍었어요. 이제 내 정원이 우리 반 마을에 자리를 잡아요.</p>
          <div class="done-art" id="doneArt"></div>
          <button class="btn primary big" data-act="to-village">나가기 · 우리 반 마을 보러 가기</button>
        </section>
      </main>`;
    st.view = 'finish';
    paintGarden($('#doneArt'), st.ans, st.me.id, { label: st.me.name + '의 정원', autoRotate: true });
  }

  /* ================= 마을 ================= */
  async function village(opts = {}) {
    stopPolling(); st.view = 'village';
    app.innerHTML = `
      <main class="village">
        <header class="bar vbar">
          <button class="icon-btn" data-act="home" aria-label="처음으로">‹</button>
          <div class="ttl"><b>${esc(st.cls.name)}</b><span id="vcount">마을을 불러오는 중…</span></div>
          <button class="icon-btn" data-act="share" aria-label="QR 코드 보기">QR</button>
        </header>
        <div class="map" id="map"><div class="world" id="world"></div><div class="labels" id="labels"></div><div class="loading" id="vload">마을을 짓는 중…</div>${viewBtn()}</div>
        <nav class="toolbar" aria-label="마을 메뉴">
          <button data-act="fit"><svg viewBox="-12 -12 24 24">${A.sym('flower', .9)}</svg>전체 보기</button>
          ${st.me ? `<button data-act="mine"><svg viewBox="-12 -12 24 24">${A.sym('star', .9)}</svg>${st.me.locked ? '내 정원' : '꾸미기'}</button>` : `<button data-act="start"><svg viewBox="-12 -12 24 24">${A.sym('star', .9)}</svg>내 정원 만들기</button>`}
          <button data-act="list"><svg viewBox="-12 -12 24 24">${A.sym('book', .9)}</svg>친구 목록</button>
          <button data-act="random"><svg viewBox="-12 -12 24 24">${A.sym('paw', .9)}</svg>놀러 가기</button>
        </nav>
      </main>`;
    try {
      const v = await S.village(st.code);
      st.village = v; st.cls = v.class;
      drawVillage(opts);
      st.timer = setInterval(pollVillage, S.mode === 'online' ? 12000 : 30000);
    } catch (e) { $('#vload').textContent = errMsg(e); }
  }
  const sig = v => v.gardens.map(g => g.id + (g.locked ? 1 : 0)).join('|');
  async function pollVillage() {
    if (st.view !== 'village' || document.hidden) return;
    try {
      const v = await S.village(st.code);
      const changed = sig(v) !== sig(st.village);
      st.village = v;
      if (changed) drawVillage({ keep: true }); else drawLabels();
      if (st.visit) refreshVisit();
    } catch (e) { /* 다음에 다시 */ }
  }
  const vw = { s: 1, tx: 0, ty: 0, data: null, g3: null };
  function drawVillage(opts = {}) {
    const v = st.village;
    const done0 = v.gardens.filter(g => g.locked).length;
    $('#vcount').textContent = `정원 ${done0}곳 완성 · ${v.gardens.length - done0}곳 공사 중`;
    if (use3D()) {
      try {
        if (opts.keep && live(vw.g3)) vw.g3.set(v.gardens, { keep: true }).then(() => drawLabels());
        else {
          const w = $('#world'); w.innerHTML = ''; w.className = 'world g3w'; w.style.transform = '';
          vw.data = null;
          vw.g3 = window.G3.village(w, v.gardens, { className: v.class.name, seed: v.class.code, focus: opts.focusMe && st.me ? st.me.id : null, onPick: id => openVisit(id) });
          if (!vw.g3) throw new Error('3D 없음');
          vw.g3.view.onMove = placeLabels;
          $('#map').classList.add('g3map');
          $('#labels').onclick = e => { const t = e.target.closest('[data-id]'); if (t) openVisit(t.dataset.id); };
          w.insertAdjacentHTML('beforeend', `<span class="g3hint" aria-hidden="true">한 손가락: 빙글 돌리기 · 두 손가락: 확대·이동</span>`);
          vw.g3.view.canvas.addEventListener('pointerdown', () => { const t = w.querySelector('.g3hint'); if (t) t.classList.add('off'); }, { once: true });
          vw.g3.ready.then(() => { $('#vload').hidden = true; drawLabels(); if (opts.focusMe) toast('내 정원이 마을에 생겼어요!', 'leaf'); }).catch(err => { $('#vload').textContent = errMsg(err); });
        }
        drawLabels();
        return;
      } catch (err) { console.warn(err); vw.g3 = null; $('#map').classList.remove('g3map'); $('#world').className = 'world'; }
    }
    vw.g3 = null;
    const keep = opts.keep && vw.data;
    const data = A.village(v.gardens, { className: v.class.name, seed: v.class.code });
    vw.data = data;
    $('#world').innerHTML = data.svg;
    $('#vload').hidden = true;
    if (!keep) {
      const map = $('#map'), W = map.clientWidth, H = map.clientHeight;
      const fit = Math.min(W / data.vb.w, H / data.vb.h);
      const myLot = st.me && data.lots.find(l => l.id === st.me.id);
      if (opts.focusMe && myLot) center(myLot.cx, myLot.cy, Math.max(0.34, fit));
      else if (fit >= 0.15) { vw.s = fit; vw.tx = (W - data.vb.w * fit) / 2; vw.ty = (H - data.vb.h * fit) / 2; }
      else center(data.plaza.x, data.plaza.y, 0.26);
    }
    applyView(); drawLabels(); bindMap();
    if (opts.focusMe) { toast('내 정원이 마을에 생겼어요!', 'leaf'); const el = $(`.lot[data-id="${st.me.id}"]`); if (el) el.classList.add('new'); }
  }
  function center(x, y, s) { const map = $('#map'); vw.s = s; vw.tx = map.clientWidth / 2 - (x - vw.data.vb.x) * s; vw.ty = map.clientHeight / 2 - (y - vw.data.vb.y) * s; }
  function applyView() { $('#world').style.transform = `translate(${vw.tx}px,${vw.ty}px) scale(${vw.s})`; placeLabels(); }
  function drawLabels() {
    const v = st.village, byId = Object.fromEntries(v.gardens.map(g => [g.id, g]));
    const L = $('#labels'); if (!L) return;
    const lots = vw.g3 ? v.gardens.map(g => ({ id: g.id, x: 0, y: 0 })) : vw.data ? vw.data.lots.filter(l => l.id) : [];
    L.innerHTML = lots.map(l => {
      const g = byId[l.id]; if (!g) return '';
      const mine = st.me && st.me.id === g.id;
      const job = g.locked ? D.jobTitle(g.answers) : '';
      const jo = g.locked ? D.job(g.answers) : null;
      return `<button class="lbl${mine ? ' mine' : ''}${g.locked ? '' : ' wip'}" data-id="${esc(g.id)}" data-x="${l.x}" data-y="${l.y}">
        ${jo ? `<i class="sym" style="--c:${jo.roof}"><svg viewBox="-13 -13 26 26">${A.sym(jo.sym, 1)}</svg></i>` : ''}
        <span><b>${esc(g.name)}</b>${g.locked ? `<em>${esc(job)}</em>` : '<em>공사 중</em>'}</span>
        ${g.locked ? `<small>${A.heart(12)}${g.hearts.length}</small>` : ''}</button>`;
    }).join('');
    placeLabels();
  }
  function placeLabels() {
    const L = $('#labels'); if (!L) return;
    if (live(vw.g3)) {
      const d = vw.g3.zoom();
      L.className = 'labels' + (d > 150 ? ' tiny' : d > 70 ? ' small' : '');
      for (const el of L.children) {
        const p = vw.g3.lotScreen(el.dataset.id);
        if (!p || !p.on) { el.style.visibility = 'hidden'; continue; }
        el.style.visibility = '';
        el.style.zIndex = String(2000 - Math.round(p.d * 4));
        el.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px) translate(-50%,-100%)`;
      }
      return;
    }
    if (!vw.data) return;
    L.className = 'labels' + (vw.s < 0.11 ? ' tiny' : vw.s < 0.2 ? ' small' : '');
    for (const el of L.children) {
      const x = vw.tx + (+el.dataset.x - vw.data.vb.x) * vw.s, y = vw.ty + (+el.dataset.y - vw.data.vb.y) * vw.s;
      el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;
    }
  }
  function bindMap() {
    const map = $('#map'); if (map.dataset.bound) return; map.dataset.bound = 1;
    const pts = new Map(); let moved = 0, downTarget = null, last = null;
    const clampS = s => Math.max(0.05, Math.min(1.6, s));
    function zoomAt(px, py, ns) { ns = clampS(ns); const k = ns / vw.s; vw.tx = px - (px - vw.tx) * k; vw.ty = py - (py - vw.ty) * k; vw.s = ns; applyView(); }
    map.addEventListener('pointerdown', e => {
      if (e.target.closest('.vtog')) return;
      map.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = 0; downTarget = e.target; }
      $('#world').classList.add('moving'); last = null;
    });
    map.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const p = pts.get(e.pointerId), dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (pts.size === 1) { vw.tx += dx; vw.ty += dy; moved += Math.abs(dx) + Math.abs(dy); applyView(); }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = map.getBoundingClientRect();
        if (last) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, vw.s * d / last);
        last = d; moved += 10;
      }
    });
    function up(e) {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId); last = null;
      if (pts.size === 0) {
        $('#world').classList.remove('moving');
        if (moved < 8 && downTarget) { const t = downTarget.closest('[data-id]'); if (t) openVisit(t.dataset.id); }
        downTarget = null;
      }
    }
    map.addEventListener('pointerup', up); map.addEventListener('pointercancel', up);
    map.addEventListener('wheel', e => { e.preventDefault(); const r = map.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, vw.s * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    window.addEventListener('resize', () => { if (st.view === 'village') placeLabels(); });
  }

  /* ---------- 친구 정원 놀러 가기 ---------- */
  function openVisit(id) { st.visit = id; refreshVisit(true); }
  function closeVisit() { st.visit = null; const o = $('#visit'); if (o) o.remove(); }
  function refreshVisit(first, redraw) {
    const list = st.village.gardens;
    const g = list.find(x => x.id === st.visit); if (!g) return closeVisit();
    let o = $('#visit');
    if (!o) { o = document.createElement('div'); o.id = 'visit'; o.className = 'visit'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o); o.addEventListener('click', visitClick); }
    const mine = st.me && st.me.id === g.id;
    const canReact = st.me && st.me.locked && !mine && g.locked;
    const a = g.answers || {};
    const nm = (arr, src) => (arr || []).map(id => (src.find(x => x.id === id) || {}).label).filter(Boolean).join(', ');
    const job = D.jobTitle(a), jo = D.job(a);
    const hearted = st.me && g.hearts.includes(st.me.id);
    const counts = {}; g.reactions.forEach(r => { counts[r.face] = (counts[r.face] || 0) + 1; });
    const myFaces = st.me ? g.reactions.filter(r => r.from === st.me.id).map(r => r.face) : [];
    const ready = g.locked;
    const done = list.filter(x => x.locked);
    const oldArt = o.querySelector('.vart');
    const reuse = !redraw && oldArt && oldArt.dataset.id === g.id && oldArt.dataset.lk === String(!!ready) && oldArt.classList.contains('g3host');
    o.innerHTML = `
      <div class="visit-in">
        <header class="vhead">
          <div class="card">
            ${jo ? `<i class="sym big" style="--c:${jo.roof}"><svg viewBox="-13 -13 26 26">${A.sym(jo.sym, 1)}</svg></i>` : ''}
            <div><b>${esc(g.name)}</b>${mine ? ' <span class="me">나</span>' : ''}<span>${ready ? esc(g.gardenName || g.name + '의 정원') : '아직 정원을 꾸미는 중이에요'}</span>${job ? `<em>꿈: ${esc(job)}</em>` : ''}</div>
          </div>
          <button class="icon-btn close" data-v="close" aria-label="닫기">✕</button>
        </header>
        <div class="vart" data-id="${esc(g.id)}" data-lk="${!!ready}"></div>
        ${ready ? `
        <div class="react">
          <button class="heart${hearted ? ' on' : ''}" data-v="heart" ${canReact ? '' : 'disabled'} aria-pressed="${!!hearted}">${A.heart(26, true)}<b>${g.hearts.length}</b></button>
          <div class="faces" role="group" aria-label="표정 남기기">${D.faces.map(f => `<button class="face${myFaces.includes(f.id) ? ' on' : ''}" data-v="face" data-f="${f.id}" ${canReact ? '' : 'disabled'} aria-pressed="${myFaces.includes(f.id)}" title="${f.label}">${A.face(f.id, 34)}<span>${f.label}</span><b>${counts[f.id] || ''}</b></button>`).join('')}</div>
          ${!st.me ? `<p class="sub small">내 정원을 완성하면 하트와 표정을 남길 수 있어요.</p>` : mine ? `<p class="sub small">친구들이 남긴 하트와 표정이에요.</p>` : !st.me.locked ? `<p class="sub small">내 정원을 완성하고 약속 도장을 찍으면 하트와 표정을 남길 수 있어요.</p>` : `<p class="sub small">말 대신 표정으로 마음을 전해요. 다시 누르면 취소돼요.</p>`}
        </div>
        <dl class="about">
          <div><dt>좋아하는 것</dt><dd>${esc([nm(a.likes, D.likes), a.likesText].filter(Boolean).join(', ')) || '-'}</dd></div>
          <div><dt>소중한 마음</dt><dd>${esc(nm(a.values, D.values)) || '-'}</dd></div>
          <div><dt>나를 닮은 곳 · 물건</dt><dd>${esc([nm([a.place], D.places), nm(a.things, D.things)].filter(Boolean).join(' · ')) || '-'}</dd></div>
          <div><dt>성격</dt><dd>${esc(nm(a.traits, D.traits)) || '-'}</dd></div>
          <div><dt>꿈</dt><dd>${esc(job || '-')}${a.jobWhy ? ` — ${esc(a.jobWhy)}` : ''}</dd></div>
        </dl>` : ''}
        ${done.length > 1 ? `<div class="vnav"><button class="btn ghost" data-v="prev">‹ 옆집</button><button class="btn ghost" data-v="next">옆집 ›</button></div>` : ''}
      </div>`;
    const slot = o.querySelector('.vart');
    if (reuse) slot.replaceWith(oldArt);
    else paintGarden(slot, ready ? a : {}, g.id, { label: ready ? g.name + '의 정원' : '공사 중' });
    if (first) { o.scrollTop = 0; const c = o.querySelector('.close'); if (c) c.focus(); }
  }
  async function visitClick(e) {
    const b = e.target.closest('[data-v]');
    if (!b) { if (e.target.id === 'visit') closeVisit(); return; }
    const act = b.dataset.v, g = st.village.gardens.find(x => x.id === st.visit);
    if (act === 'close') return closeVisit();
    if (act === 'prev' || act === 'next') {
      const done = st.village.gardens.filter(x => x.locked);
      let k = done.findIndex(x => x.id === st.visit); k = (k + (act === 'next' ? 1 : -1) + done.length) % done.length;
      st.visit = done[k].id; return refreshVisit(true);
    }
    if (!st.me || !g) return;
    try {
      b.disabled = true;
      if (act === 'heart') {
        const on = await S.toggleHeart(st.me.id, st.me.pin, g.id);
        g.hearts = g.hearts.filter(x => x !== st.me.id); if (on) g.hearts.push(st.me.id);
        if (on) burst(b);
      }
      if (act === 'face') {
        const f = b.dataset.f, on = await S.toggleReaction(st.me.id, st.me.pin, g.id, f);
        g.reactions = g.reactions.filter(r => !(r.from === st.me.id && r.face === f)); if (on) { g.reactions.push({ from: st.me.id, face: f }); burst(b); }
      }
      refreshVisit(); drawLabels();
    } catch (err) { b.disabled = false; toast(errMsg(err), 'bad'); }
  }
  function burst(el) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 6; i++) { const s = document.createElement('i'); s.className = 'pop-heart'; s.innerHTML = A.heart(14); s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + 'px'; s.style.setProperty('--dx', (i - 2.5) * 14 + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 900); }
  }

  /* ---------- 친구 목록 ---------- */
  function friendList() {
    const v = st.village; if (!v) return;
    let o = document.createElement('div'); o.className = 'visit'; o.id = 'flist';
    const rows = v.gardens.slice().sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    o.innerHTML = `<div class="visit-in"><header class="vhead"><div class="card"><div><b>우리 반 친구들</b><span>${v.gardens.length}명</span></div></div><button class="icon-btn close" data-l="close" aria-label="닫기">✕</button></header>
      <ul class="flist">${rows.map(g => { const jo = g.locked ? D.job(g.answers) : null; return `<li><button data-l="go" data-id="${esc(g.id)}">${jo ? `<i class="sym" style="--c:${jo.roof}"><svg viewBox="-13 -13 26 26">${A.sym(jo.sym, 1)}</svg></i>` : '<i class="sym wip"></i>'}<span><b>${esc(g.name)}</b><em>${g.locked ? esc(D.jobTitle(g.answers)) + ' · ' + esc(g.gardenName) : '공사 중'}</em></span>${g.locked ? `<small>${A.heart(12)} ${g.hearts.length}</small>` : ''}</button></li>`; }).join('')}</ul></div>`;
    document.body.appendChild(o);
    o.addEventListener('click', e => {
      const b = e.target.closest('[data-l]'); if (!b) { if (e.target === o) o.remove(); return; }
      if (b.dataset.l === 'close') o.remove();
      if (b.dataset.l === 'go') { o.remove(); openVisit(b.dataset.id); }
    });
  }

  /* ================= 선생님 ================= */
  function teacherNew(err) {
    stopPolling(); st.view = 'teacher';
    app.innerHTML = `
      <main class="join">
        <header class="bar"><button class="icon-btn" data-act="home" aria-label="처음으로">‹</button><b>새 마을 만들기</b><span></span></header>
        <form class="panel narrow" id="f-new">
          <h2>우리 반 마을 만들기</h2>
          <p class="sub">마을 이름과 선생님 비밀 숫자를 정하면, 학생들이 들어올 QR 코드가 만들어져요.</p>
          <label class="fld"><span>마을 이름</span><input id="i-cname" maxlength="40" placeholder="예: 6학년 2반 꿈마을" required></label>
          <label class="fld"><span>선생님 비밀 숫자 4자리</span><input id="i-tpin" inputmode="numeric" maxlength="4" placeholder="관리할 때 써요" required></label>
          ${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}
          <button class="btn primary" type="submit">마을 만들기</button>
          ${S.mode === 'local' ? `<p class="sub small">지금은 체험 모드라 이 기기에서만 보여요. 반 전체가 쓰려면 README의 ‘온라인 연결’을 따라 주세요.</p>` : ''}
        </form>
      </main>`;
    $('#f-new').onsubmit = async e => {
      e.preventDefault();
      const n = $('#i-cname').value.trim(), p = $('#i-tpin').value.trim();
      if (!n) return teacherNew('마을 이름을 적어 주세요.');
      if (!/^\d{4}$/.test(p)) return teacherNew('비밀 숫자는 숫자 4자리예요.');
      try { const code = await S.createClass(n, p); st.code = code; st.cls = { code, name: n }; setUrl(code); qrScreen(true); }
      catch (err2) { teacherNew(errMsg(err2)); }
    };
  }
  function qrSvg(text) { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); }
  function qrScreen(fresh) {
    stopPolling(); closeVisit(); st.view = 'qr';
    const link = linkFor(st.code);
    app.innerHTML = `
      <main class="join qr">
        <header class="bar"><button class="icon-btn" data-act="${fresh ? 'home' : 'to-village'}" aria-label="뒤로">‹</button><b>${esc(st.cls.name)}</b><span></span></header>
        <section class="panel narrow center">
          ${fresh ? `<h2>마을이 생겼어요!</h2>` : `<h2>마을 들어오는 길</h2>`}
          <p class="sub">휴대폰 카메라로 QR 코드를 찍으면 바로 들어올 수 있어요.</p>
          <div class="qrbox">${qrSvg(link)}</div>
          <p class="code">마을 코드 <b>${esc(st.code)}</b></p>
          <p class="link"><span id="lnk">${esc(link)}</span></p>
          <div class="row"><button class="btn" data-act="copy">주소 복사</button><button class="btn ghost" data-act="print">인쇄</button></div>
          <button class="btn primary" data-act="to-village">마을 보러 가기</button>
          ${fresh ? `<button class="btn ghost" data-act="teacher-manage-this">학생 정원 관리하기</button>` : ''}
        </section>
      </main>`;
  }
  function teacherManage(err) {
    stopPolling(); st.view = 'manage';
    app.innerHTML = `
      <main class="join">
        <header class="bar"><button class="icon-btn" data-act="home" aria-label="처음으로">‹</button><b>마을 관리</b><span></span></header>
        <form class="panel narrow" id="f-man">
          <h2>선생님 확인</h2>
          <label class="fld"><span>마을 코드</span><input id="i-mcode" maxlength="6" value="${esc(st.code || '')}" autocapitalize="characters" required></label>
          <label class="fld"><span>선생님 비밀 숫자</span><input id="i-mpin" inputmode="numeric" maxlength="4" required></label>
          ${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}
          <button class="btn primary" type="submit">관리하기</button>
          ${S.mode === 'local' ? `<p class="sub small">체험 마을 코드 DEMO, 비밀 숫자 0000</p>` : ''}
        </form>
      </main>`;
    $('#f-man').onsubmit = async e => {
      e.preventDefault();
      const c = $('#i-mcode').value.trim().toUpperCase(), p = $('#i-mpin').value.trim();
      try { const ok = await S.teacherCheck(c, p); if (!ok) return teacherManage(S.ERR.WRONG_PIN); const cls = await S.getClass(c); st.code = c; st.cls = cls; st.tpin = p; manageList(); }
      catch (err2) { teacherManage(errMsg(err2)); }
    };
  }
  async function manageList(msg) {
    st.view = 'manage';
    let v; try { v = await S.village(st.code); } catch (e) { return teacherManage(errMsg(e)); }
    st.village = v;
    app.innerHTML = `
      <main class="join">
        <header class="bar"><button class="icon-btn" data-act="home" aria-label="처음으로">‹</button><b>${esc(v.class.name)} 관리</b><span></span></header>
        <section class="panel wide">
          <div class="row between"><h2>학생 정원 ${v.gardens.length}곳</h2><div class="row"><button class="btn" data-act="qr">QR 코드</button><button class="btn ghost" data-act="to-village">마을 보기</button></div></div>
          <p class="sub">완성: ${v.gardens.filter(g => g.locked).length}곳. 학생이 고치고 싶어 하면 ‘다시 꾸미기 허락’을 눌러 주세요.</p>
          ${msg ? `<p class="ok" role="status">${esc(msg)}</p>` : ''}
          <table class="mtable stack"><thead><tr><th>이름</th><th>꿈</th><th>상태</th><th>하트</th><th>관리</th></tr></thead><tbody>
          ${v.gardens.map(g => `<tr><td>${esc(g.name)}</td><td>${esc(g.locked ? D.jobTitle(g.answers) : '-')}</td><td>${g.locked ? '완성' : '꾸미는 중'}</td><td>${g.hearts.length}</td>
            <td class="acts">${g.locked ? `<button class="btn sm" data-m="unlock" data-id="${esc(g.id)}">다시 꾸미기 허락</button>` : ''}<button class="btn sm ghost" data-m="pin" data-id="${esc(g.id)}">비밀 숫자 바꾸기</button><button class="btn sm danger" data-m="del" data-id="${esc(g.id)}">삭제</button></td></tr>`).join('') || '<tr><td colspan="5">아직 들어온 학생이 없어요.</td></tr>'}
          </tbody></table>
        </section>
      </main>`;
    $('.mtable').addEventListener('click', async e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      const id = b.dataset.id, g = v.gardens.find(x => x.id === id);
      try {
        if (b.dataset.m === 'unlock') { await S.teacherUnlock(st.code, st.tpin, id); return manageList(`${g.name} 학생이 다시 꾸밀 수 있어요.`); }
        if (b.dataset.m === 'del') {
          if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '정말 삭제?'; return; }
          await S.teacherDelete(st.code, st.tpin, id); return manageList(`${g.name} 학생의 정원을 지웠어요.`);
        }
        if (b.dataset.m === 'pin') {
          const td = b.parentElement;
          td.innerHTML = `<form class="row pinf"><input inputmode="numeric" maxlength="4" placeholder="새 4자리" aria-label="새 비밀 숫자"><button class="btn sm">저장</button></form>`;
          const f = td.querySelector('form'); f.querySelector('input').focus();
          f.onsubmit = async ev => { ev.preventDefault(); const n = f.querySelector('input').value.trim(); try { await S.teacherResetPin(st.code, st.tpin, id, n); manageList(`${g.name} 학생의 비밀 숫자를 ${n}(으)로 바꿨어요.`); } catch (er) { toast(errMsg(er), 'bad'); } };
        }
      } catch (er) { toast(errMsg(er), 'bad'); }
    });
  }

  // 보기 방식(입체/그림)을 바꾼 뒤 지금 화면을 다시 그림
  function rerender() {
    toast(use3D() ? '입체(3D)로 볼게요. 끌어서 빙글 돌려 보세요.' : '그림으로 볼게요.', 'leaf');
    if (st.visit && $('#visit')) refreshVisit(true, true);
    if (st.view === 'build') return build();
    if (st.view === 'village') { vw.g3 = null; vw.data = null; return village(); }
    if (st.view === 'finish') return celebrate();
    if (st.view === 'home') return home();
  }

  /* ================= 버튼 ================= */
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'home') { st.code = null; st.me = null; closeVisit(); setUrl(null); return home(); }
    if (act === 'demo') return openClass('DEMO');
    if (act === 'teacher-new') return teacherNew();
    if (act === 'teacher-manage') return teacherManage();
    if (act === 'teacher-manage-this') return teacherManage();
    if (act === 'qr' || act === 'share') return qrScreen(false);
    if (act === 'peek') { st.me = null; return village(); }
    if (act === 'start') return join();
    if (act === 'prev') { st.step = Math.max(0, st.step - 1); return build(); }
    if (act === 'next') { if (!stepReady(st.step, st.ans) || st.step >= 6) return; st.step++; saveDraft(); build(); window.scrollTo(0, 0); return; }
    if (act === 'leave-build') { await saveDraft(); return village(); }
    if (act === 'to-village') return village({ focusMe: !!(st.me && st.me.locked) });
    if (act === 'toggle3d') { LS.set('dreamgarden.view', use3D() ? '2d' : '3d'); return rerender(); }
    if (act === 'fit' && live(vw.g3)) return vw.g3.fit();
    if (act === 'fit' && vw.data) { const m = $('#map'); const s = Math.min(m.clientWidth / vw.data.vb.w, m.clientHeight / vw.data.vb.h); vw.s = s; vw.tx = (m.clientWidth - vw.data.vb.w * s) / 2; vw.ty = (m.clientHeight - vw.data.vb.h * s) / 2; return applyView(); }
    if (act === 'mine' && st.me) {
      if (!st.me.locked) { const s = mySession(st.code); return s ? resume(s) : join(); }
      if (live(vw.g3)) vw.g3.focus(st.me.id);
      const l = vw.data && vw.data.lots.find(x => x.id === st.me.id); if (l) { center(l.cx, l.cy, Math.max(vw.s, 0.34)); applyView(); }
      return openVisit(st.me.id);
    }
    if (act === 'list') return friendList();
    if (act === 'random' && st.village) { const pool = st.village.gardens.filter(g => g.locked && (!st.me || g.id !== st.me.id)); if (!pool.length) return toast('아직 완성된 친구 정원이 없어요.'); return openVisit(pool[Math.floor(Math.random() * pool.length)].id); }
    if (act === 'copy') { try { await navigator.clipboard.writeText(linkFor(st.code)); toast('주소를 복사했어요.', 'leaf'); } catch (err) { toast('복사가 막혀 있어요. 주소를 길게 눌러 복사해 주세요.'); } return; }
    if (act === 'print') { try { window.print(); } catch (err) { toast('여기서는 인쇄할 수 없어요. 화면을 캡처해 주세요.'); } return; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const f = $('#flist'); if (f) f.remove(); else closeVisit(); } });

  /* ================= 시작 ================= */
  function boot() {
    let code = null;
    try { code = new URLSearchParams(location.search).get('c'); } catch (e) { /* 무시 */ }
    const h = (location.hash || '').match(/^#c-([A-Za-z0-9]{4,6})$/); if (!code && h) code = h[1];
    if (code) openClass(code.toUpperCase()); else home();
  }
  // 3D 모듈(js/g3.js)은 문서를 다 읽은 뒤 실행되므로 그때 시작
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
