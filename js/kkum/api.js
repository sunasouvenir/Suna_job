/* 꿈뜰 — 마을 데이터 연결
 * js/config.js 에 Supabase 주소와 공개 키가 있으면: 온라인(반 친구들이 각자 기기로 같은 마을)
 * 비어 있으면: 이 기기 브라우저에만 저장 (같은 기기의 여러 탭에서는 같은 마을이 보여요)
 *
 * 화면(game.js)은 KkumApi(op, {key, room, ...}) 하나로만 부르고, 돌려받는 모양은 두 방식이 같아요.
 *   list   → { name, cap, list:[{ id, name, a, mine, h, heart, face, f:[0,n1..n5] }] }
 *   finish → { name, a }        → list 와 같은 모양
 *   react  → { target, heart, face } → list 와 같은 모양
 *   create → { name, cap }      → { id }
 */
(function () {
  const cfg = window.GARDEN_CONFIG || {};
  const online = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const MAX_BYTES = 20000;
  const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

  function fail(msg) { throw new Error(msg); }

  /* ---------- 이 기기에만 저장 ---------- */
  const KEY = 'kkum.rooms';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const store = db => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { fail('이 기기에 저장할 공간이 부족해요.'); } };
  const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

  function town(r, key) {
    return {
      name: r.name, cap: r.cap,
      list: r.gardens.map(g => {
        const rs = r.reacts.filter(x => x.g === g.id), me = rs.find(x => x.key === key) || {};
        const f = [0, 0, 0, 0, 0, 0]; rs.forEach(x => { if (x.face > 0 && x.face < 6) f[x.face]++; });
        return { id: g.id, name: g.name, a: g.a, mine: g.key === key, h: rs.filter(x => x.heart).length, heart: me.heart ? 1 : 0, face: me.face || 0, f };
      }),
    };
  }

  async function local(op, d) {
    const db = load();
    if (op === 'create') {
      const name = clean(d.name, 16), cap = Math.round(Number(d.cap));
      if (!name) fail('반 이름을 적어 줘.');
      if (!(cap >= 10 && cap <= 40)) fail('최대 인원은 10명에서 40명 사이로 정해 줘.');
      let id; do id = rid(8); while (db[id]);
      db[id] = { name, cap, gardens: [], reacts: [], at: Date.now() };
      store(db); return { id };
    }
    const r = db[d.room]; if (!r) fail('마을을 찾지 못했어. 선생님께 받은 링크를 확인해 줘.');
    if (op === 'list') return town(r, d.key);
    if (op === 'finish') {
      const name = clean(d.name, 8);
      if (!name) fail('별명을 적어 줘.');
      if (!Array.isArray(d.a) || JSON.stringify(d.a).length > MAX_BYTES) fail('정원이 너무 커요. 소품을 조금 줄여 줘.');
      if (r.gardens.some(g => g.key === d.key)) fail('이미 완성한 정원이에요.');
      if (r.gardens.length >= r.cap) fail('마을이 가득 찼어요. 선생님께 알려 줘.');
      r.gardens.push({ id: rid(10), key: d.key, name, a: d.a, at: Date.now() });
      store(db); return town(r, d.key);
    }
    if (op === 'react') {
      const t = r.gardens.find(g => g.id === d.target); if (!t) fail('정원을 찾지 못했어.');
      if (t.key === d.key) fail('내 정원에는 마음을 남길 수 없어.');
      if (!r.gardens.some(g => g.key === d.key)) fail('내 정원을 완성하면 마음을 남길 수 있어.');
      const face = Math.max(0, Math.min(5, Math.round(Number(d.face) || 0))), heart = d.heart ? 1 : 0;
      r.reacts = r.reacts.filter(x => !(x.g === t.id && x.key === d.key));
      if (heart || face) r.reacts.push({ g: t.id, key: d.key, heart, face });
      store(db); return town(r, d.key);
    }
    fail('알 수 없는 요청이에요.');
  }

  /* ---------- 온라인 (Supabase 함수 kkum 하나로) ---------- */
  async function remote(op, d) {
    const url = cfg.supabaseUrl.replace(/\/+$/, '') + '/rest/v1/rpc/kkum', key = cfg.supabaseAnonKey;
    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (!/^sb_/.test(key)) headers.Authorization = 'Bearer ' + key;
    let res;
    try { res = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ p: Object.assign({ op }, d) }) }); }
    catch (e) { fail('서버에 연결하지 못했어. 인터넷을 확인해 줘.'); }
    let j = null; try { j = await res.json(); } catch (e) { /* 아래에서 처리 */ }
    if (!res.ok || !j) fail('서버에 연결하지 못했어. 새로고침해 줘.');
    if (j.error) fail(j.error);
    return j;
  }

  window.KkumApi = (op, d) => (online ? remote : local)(op, d || {});
  window.KkumApi.mode = online ? 'online' : 'local';
})();
