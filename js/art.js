/* 꿈의 정원 마을 — 아이소메트릭 그림 그리기 (SVG) */
(function () {
  const A = {};
  const INK = '#3a3024';
  const HW = 32, HH = 16; // 타일 반너비/반높이
  const N = 10;           // 정원 한 변 타일 수
  A.N = N;

  /* ---------- 도구 ---------- */
  function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = hash(seed) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  A.rng = rng;
  function sh(hex, a) {
    let n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    const t = a < 0 ? 0 : 255, p = Math.abs(a);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  A.sh = sh;
  const f1 = n => Math.round(n * 10) / 10;
  const lp = (x, y, z = 0) => [(x - y) * HW, (x + y) * HH - z];
  A.lp = lp;
  const P = (x, y, z) => { const q = lp(x, y, z); return f1(q[0]) + ',' + f1(q[1]); };
  const pts = a => a.map(p => P(p[0], p[1], p[2] || 0)).join(' ');
  const SW = 'stroke="' + INK + '" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';
  const pg = (a, f, o = '') => `<polygon points="${pts(a)}" fill="${f}" ${SW} ${o}/>`;
  const pgn = (a, f, o = '') => `<polygon points="${pts(a)}" fill="${f}" ${o}/>`;
  const sp = (a, f, o = '') => `<polygon points="${a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="${f}" ${SW} ${o}/>`;
  const C = (x, y, r, f, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" ${SW} ${o}/>`;
  const Cn = (x, y, r, f, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" ${o}/>`;
  const E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${SW} ${o}/>`;
  const En = (x, y, rx, ry, f, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${o}/>`;
  const R = (x, y, w, h, f, rx = 0, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${f}" ${SW} ${o}/>`;
  const Ln = (x1, y1, x2, y2, c = INK, w = 1.5) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const Pa = (d, f = 'none', o = '') => `<path d="${d}" fill="${f}" ${SW} ${o}/>`;
  const G = (x, y, s, inner, o = '') => `<g transform="translate(${f1(x)},${f1(y)})${s && s !== 1 ? ' scale(' + s + ')' : ''}" ${o}>${inner}</g>`;
  const shadow = (rx = 14, ry = 7) => `<ellipse cx="0" cy="1" rx="${rx}" ry="${ry}" fill="#24361a" opacity=".22"/>`;
  function bx(x, y, z, w, d, h, c, o = {}) {
    const top = o.top || sh(c, .16), L = o.left || c, Rr = o.right || sh(c, -.16);
    return pg([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], L) +
      pg([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], Rr) +
      (o.noTop ? '' : pg([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top));
  }
  // 동그라미 여러 개를 하나의 덩어리처럼 (외곽선 한 번)
  function blob(cs, fill, hl) {
    let o = '', f = '', h = '';
    for (const c of cs) { o += Cn(c[0], c[1], c[2] + 1.5, INK); f += Cn(c[0], c[1], c[2], fill); }
    if (hl !== false) {
      const top = cs.slice().sort((a, b) => a[1] - b[1]).slice(0, 2);
      for (const c of top) h += Cn(c[0] - c[2] * .3, c[1] - c[2] * .3, c[2] * .42, sh(fill, .28), 'opacity=".8"');
      const bot = cs.slice().sort((a, b) => b[1] - a[1])[0];
      h += Cn(bot[0] + bot[2] * .25, bot[1] + bot[2] * .2, bot[2] * .55, sh(fill, -.14), 'opacity=".55"');
    }
    return o + f + h;
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.esc = esc;

  /* ---------- 간판 그림 ---------- */
  const SYM = {
    paw: () => En(0, 3, 5, 4, INK) + Cn(-6, -3, 2.2, INK) + Cn(-2, -6.5, 2.2, INK) + Cn(2.5, -6.5, 2.2, INK) + Cn(6.5, -3, 2.2, INK),
    cross: () => `<path d="M-2.8,-8h5.6v5.2h5.2v5.6h-5.2v5.2h-5.6v-5.2h-5.2v-5.6h5.2z" fill="#e5484d" ${SW}/>`,
    tooth: () => Pa('M-6,-6 C-6,-10 -1,-9 0,-7 C1,-9 6,-10 6,-6 C6,-1 4,1 3.5,7 C3,9 1.5,8 1,5 C0.5,2 -0.5,2 -1,5 C-1.5,8 -3,9 -3.5,7 C-4,1 -6,-1 -6,-6z', '#fff'),
    pill: () => `<g transform="rotate(-35)">${R(-8, -3.5, 16, 7, '#fff', 3.5)}<path d="M0,-3.5h4.5a3.5,3.5 0 0 1 0,7h-4.5z" fill="#e5484d" ${SW}/></g>`,
    apple: () => C(0, 1, 7, '#e5484d') + Pa('M0,-6 q1,-4 4,-4', 'none') + `<path d="M1,-6 q4,-5 7,-2 q-4,3 -7,2z" fill="#5bb55b" ${SW}/>`,
    flask: () => Pa('M-2.5,-8h5v5l5,9a2,2 0 0 1 -2,3h-11a2,2 0 0 1 -2,-3l5,-9z', '#fff') + Pa('M-5.5,2h11l2,4a2,2 0 0 1 -2,3h-11a2,2 0 0 1 -2,-3z', '#7ad0a8'),
    rocket: () => Pa('M0,-10 C5,-6 5,2 3,6h-6C-5,2 -5,-6 0,-10z', '#fff') + Pa('M-3,3l-4,5l4,-1z', '#e5484d') + Pa('M3,3l4,5l-4,-1z', '#e5484d') + C(0, -3, 2, '#6ec6f0'),
    plane: () => Pa('M-9,1 L8,-1 C10,-1 10,2 8,2 L-9,3z', '#fff') + Pa('M-1,0 L-5,-7 L-2,-7 L3,0z', '#6ec6f0') + Pa('M-1,2 L-5,9 L-2,9 L3,2z', '#6ec6f0') + Pa('M-8,1 L-10,-4 L-7,-4 L-5,1z', '#e5484d'),
    code: () => `<text x="0" y="4" font-size="13" font-weight="900" text-anchor="middle" fill="#3d6fd1" font-family="monospace">&lt;/&gt;</text>`,
    game: () => R(-9, -5, 18, 10, '#7a5cc7', 5) + Ln(-5, -2, -5, 2, '#fff', 1.8) + Ln(-7, 0, -3, 0, '#fff', 1.8) + Cn(4, -1, 1.5, '#ffd23f') + Cn(6.5, 1.5, 1.5, '#ff7b54'),
    gear: () => `<circle r="6.5" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="2.6 2.5"/>` + C(0, 0, 5.5, '#f0a030') + C(0, 0, 2, '#fff'),
    ruler: () => Pa('M-8,7 L-8,-8 L7,7z', '#f5c842') + Pa('M-5,4 L-5,-1 L0,4z', '#fff') + Ln(-8, -4, -6, -4) + Ln(-8, 0, -6, 0) + Ln(-8, 4, -6, 4),
    palette: () => Pa('M0,-8 C8,-8 10,-2 8,2 C6,6 2,2 1,5 C0,9 -4,9 -7,6 C-11,1 -8,-8 0,-8z', '#f5deb3') + Cn(-4, -3, 1.8, '#e5484d') + Cn(0, -5, 1.8, '#3d6fd1') + Cn(4, -3, 1.8, '#5bb55b') + Cn(-4, 2, 1.8, '#f5c842'),
    hanger: () => Pa('M0,-8 a2.5,2.5 0 1 1 2.5,2.5 v1.5 L9,4 h-18 L-2.5,-4') + Ln(-9, 4, 9, 4),
    pen: () => `<g transform="rotate(40)">${R(-2.5, -9, 5, 14, '#f5c842', 1)}${Pa('M-2.5,5 L0,10 L2.5,5z', '#f3d9b1')}${R(-2.5, -11, 5, 3, '#f28bb6', 1)}</g>`,
    book: () => Pa('M0,-5 C-3,-8 -7,-8 -9,-7 V6 C-7,5 -3,5 0,8z', '#fff') + Pa('M0,-5 C3,-8 7,-8 9,-7 V6 C7,5 3,5 0,8z', '#fff') + Ln(-6, -3, -2, -2, '#9aa', 1) + Ln(2, -2, 6, -3, '#9aa', 1),
    camera: () => R(-9, -5, 18, 12, '#555b66', 2) + R(-4, -8, 7, 4, '#555b66', 1) + C(0, 1, 4.2, '#9fd3f0') + Cn(5.5, -2.5, 1.2, '#ffd23f'),
    play: () => R(-9, -6, 18, 12, '#ff4e45', 4) + `<path d="M-2.5,-3.5 L4,0 L-2.5,3.5z" fill="#fff"/>`,
    note: () => Pa('M-2,5 V-7 L7,-9 V3', 'none', 'stroke-width="2"') + E(-4.5, 5, 3, 2.3, INK) + E(4.5, 3, 3, 2.3, INK),
    star: () => sp(star5(0, 0, 9, 4), '#f5c842'),
    mask: () => Pa('M-8,-6 C-3,-9 3,-9 8,-6 C8,3 4,8 0,8 C-4,8 -8,3 -8,-6z', '#fff') + En(-3.5, -2, 1.8, 1.2, INK) + En(3.5, -2, 1.8, 1.2, INK) + Pa('M-4,3 Q0,6.5 4,3', 'none'),
    ball: () => C(0, 0, 8, '#fff') + sp(pent(0, 0, 3.4), INK) + Ln(0, -3.4, 0, -8) + Ln(3.2, -1, 7.5, -2.5) + Ln(-3.2, -1, -7.5, -2.5) + Ln(2, 2.8, 4.5, 6.5) + Ln(-2, 2.8, -4.5, 6.5),
    chefhat: () => blob([[-5, -3, 4.5], [0, -6, 5], [5, -3, 4.5]], '#fff', false) + R(-6, -1, 12, 7, '#fff', 1),
    bread: () => Pa('M-9,3 C-10,-6 10,-6 9,3z', '#d9a05b') + Pa('M-4,-3 l2,3 M0,-4 l2,3 M4,-3 l2,3', 'none'),
    cup: () => Pa('M-7,-4 h12 v6 a6,6 0 0 1 -12,0z', '#fff') + Pa('M5,-2 a3,3 0 0 1 0,5', 'none') + Pa('M-3,-6 q2,-2 0,-4 M1,-6 q2,-2 0,-4', 'none', 'stroke="#a0703f"'),
    flower: () => [0, 72, 144, 216, 288].map(a => Cn(Math.cos(a * Math.PI / 180) * 4.5, Math.sin(a * Math.PI / 180) * 4.5, 3.6, '#f28bb6', SW)).join('') + C(0, 0, 2.6, '#f5c842'),
    wheat: () => Ln(0, 9, 0, -9, INK, 1.6) + [-6, -2, 2].map(y => E(-2.6, y, 2, 3.2, '#e8c15a', 'transform="rotate(-25 -2.6 ' + y + ')"') + E(2.6, y, 2, 3.2, '#e8c15a', 'transform="rotate(25 2.6 ' + y + ')"')).join(''),
    badge: () => sp(star5(0, 0, 9.5, 5.5), '#f5c842') + C(0, 0, 3, '#3d6fd1'),
    flame: () => Pa('M0,-10 C6,-4 8,1 6,5 C4,9 -4,9 -6,5 C-8,1 -4,-2 -2,-6 C-1,-3 1,-2 0,-10z', '#ff7b2e') + Pa('M0,-2 C3,1 3,4 2,6 C1,7 -1,7 -2,6 C-3,4 -2,2 0,-2z', '#ffd23f'),
    scale: () => Ln(0, -8, 0, 7) + Ln(-8, -5, 8, -5) + Ln(-6, 7, 6, 7, INK, 2) + Pa('M-11,1 l3,-6 l3,6z', '#f5c842') + Pa('M5,1 l3,-6 l3,6z', '#f5c842'),
    fish: () => Pa('M-8,0 C-4,-6 4,-6 7,0 C4,6 -4,6 -8,0z', '#f28c38') + Pa('M6,0 L11,-5 L11,5z', '#f28c38') + Cn(-3.5, -1, 1.3, INK),
    bone: () => Pa('M-6,-2 h12 a3,3 0 1 1 2,-3 a3,3 0 1 1 0,8 a3,3 0 1 1 -2,-3 h-12 a3,3 0 1 1 -2,3 a3,3 0 1 1 0,-8 a3,3 0 1 1 2,3z', '#fff8e6'),
    scissors: () => C(-4, 5, 3, '#4c9ed9') + C(4, 5, 3, '#4c9ed9') + Ln(-2, 3, 5, -9, INK, 2) + Ln(2, 3, -5, -9, INK, 2),
  };
  function star5(cx, cy, R1, r1) { const a = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? r1 : R1, t = -Math.PI / 2 + i * Math.PI / 5; a.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return a; }
  function pent(cx, cy, r) { const a = []; for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * 2 * Math.PI / 5; a.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return a; }
  A.sym = (name, size = 1) => `<g transform="scale(${size})">${(SYM[name] || SYM.star)()}</g>`;
  const emblem = (x, y, sym, r = 13, ring = '#fff8e6') => G(x, y, 1, C(0, 0, r, ring) + Cn(0, 0, r - 3, 'none', `stroke="${INK}" stroke-width=".8" stroke-dasharray="2 2"`) + A.sym(sym, r / 12.5));

  /* ---------- 나무 ---------- */
  const TRUNK = '#8a5a35';
  function trunk(h = 20, w = 6) { return Pa(`M${-w / 2},0 L${-w / 2 + 1},${-h} L${w / 2 - 1},${-h} L${w / 2},0z`, TRUNK); }
  const TREES = {
    round: c => trunk(20) + blob([[0, -36, 15], [-12, -27, 11], [12, -28, 11], [-6, -45, 10], [7, -44, 10]], c),
    pine: c => trunk(12, 5) + [[-62, 12], [-48, 16], [-33, 19]].map(([y, w]) => `<path d="M0,${y - 14} L${w},${y + 6} L0,${y + 9} z" fill="${sh(c, -.12)}" ${SW}/><path d="M0,${y - 14} L${-w},${y + 6} L0,${y + 9} z" fill="${c}" ${SW}/>`).join(''),
    blossom: c => trunk(18) + blob([[0, -34, 13], [-13, -28, 10], [13, -28, 10], [-8, -43, 10], [8, -43, 10], [0, -48, 8]], c) + [[-8, -36], [6, -30], [2, -44], [-12, -27], [11, -38]].map(([x, y]) => Cn(x, y, 1.8, '#fff')).join(''),
    mushroom: c => R(-5, -26, 10, 26, '#f3e8d0', 4) + Pa('M-22,-22 C-22,-46 22,-46 22,-22 C14,-18 -14,-18 -22,-22z', c) + Cn(-9, -31, 3.5, '#fff') + Cn(4, -37, 4.2, '#fff') + Cn(12, -27, 2.6, '#fff'),
    maple: c => trunk(20) + blob([[0, -38, 13], [-13, -30, 10], [13, -31, 10], [-7, -47, 9], [8, -47, 9], [0, -24, 9]], c) + [[-6, -36], [5, -28], [6, -44], [-11, -27]].map(([x, y]) => `<path d="M${x},${y} l2,-3 l2,3 l-2,2z" fill="${sh(c, -.25)}"/>`).join(''),
    topiary: c => Ln(0, 0, 0, -40, TRUNK, 3) + R(-7, -6, 14, 7, '#c57b4f', 2) + blob([[0, -16, 9]], c) + blob([[0, -33, 7.5]], c) + blob([[0, -46, 5.5]], c),
    lollipop: c => Ln(0, 0, 0, -26, '#f6f3ea', 4) + C(0, -40, 15, c) + Pa('M0,-40 m-1,0 a2,2 0 1 1 3,0 a5,5 0 1 1 -8,0 a8,8 0 1 1 13,0 a11,11 0 1 1 -16,2', 'none', 'stroke="#fff" stroke-width="2.4" opacity=".85"'),
    wisteria: c => trunk(22) + blob([[0, -38, 14], [-12, -31, 10], [12, -31, 10]], '#8cbf6a') + [-13, -7, -1, 6, 12].map((x, i) => R(x - 2.5, -30 + (i % 2) * 3, 5, 14 + (i % 3) * 4, c, 2.5)).join(''),
    swirl: c => trunk(20) + blob([[0, -36, 14], [-12, -28, 10], [12, -28, 10], [0, -48, 9]], c) + Pa('M0,-36 m-1,0 a2,2 0 1 1 3,0 a5,5 0 1 1 -8,0 a8,8 0 1 1 13,1', 'none', 'stroke="#fff" stroke-width="2" opacity=".8"'),
    tall: c => trunk(12, 5) + E(0, -42, 11, 30, c) + En(-4, -52, 3.5, 12, sh(c, .25), 'opacity=".8"'),
    willow: c => trunk(24) + blob([[0, -40, 15], [-13, -32, 10], [13, -32, 10]], c) + [-15, -9, -3, 3, 9, 15].map(x => Pa(`M${x},-34 q${x > 0 ? 3 : -3},12 ${x > 0 ? 1 : -1},22`, 'none', `stroke="${sh(c, -.2)}" stroke-width="2"`)).join(''),
  };
  function tree(shape, color, s = 1) { return shadow(16 * s, 7 * s) + `<g transform="scale(${s})">${(TREES[shape] || TREES.round)(color)}</g>`; }
  A.tree = tree;
  const bush = (c, s = 1) => shadow(12 * s, 5 * s) + `<g transform="scale(${s})">${blob([[0, -9, 8], [-8, -5, 6.5], [8, -5, 6.5]], c)}</g>`;
  const flowerAt = (x, y, c) => Ln(x, y, x, y - 5, '#4f7a2e', 1.2) + [0, 90, 180, 270].map(a => Cn(x + Math.cos(a * Math.PI / 180) * 2.2, y - 7 + Math.sin(a * Math.PI / 180) * 2.2, 2.1, c, `stroke="${INK}" stroke-width=".6"`)).join('') + Cn(x, y - 7, 1.3, '#ffd23f');
  const tuft = (x, y, c) => `<path d="M${x - 4},${y} l1.5,-5 l1.5,5 l1.5,-6 l1.5,6 l1.5,-4" fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rock = (s = 1) => `<g transform="scale(${s})">${Pa('M-9,0 C-10,-7 -4,-10 1,-9 C7,-8 10,-4 9,0z', '#a6a69a')}${Pa('M-5,-6 C-2,-8 2,-8 4,-6', 'none', 'stroke="#fff" opacity=".6"')}</g>`;

  /* ---------- 소품 (직업 · 좋아하는 것 · 물건) ---------- */
  function car(body, opts = {}) {
    let s = shadow(30, 12);
    const wheels = [[-0.45, 0.32], [0.4, 0.32]].map(([x, y]) => { const q = lp(x, y, 4); return E(q[0], q[1], 4.5, 5, '#2b2b2b'); }).join('');
    s += [[-0.45, -0.32], [0.4, -0.32]].map(([x, y]) => { const q = lp(x, y, 4); return E(q[0], q[1], 4.5, 5, '#2b2b2b'); }).join('');
    s += bx(-0.6, -0.3, 4, 1.2, 0.6, 14, body);
    s += bx(opts.cabX ?? 0.1, -0.28, 18, opts.cabW ?? 0.45, 0.56, 11, opts.cab || body);
    const cx = opts.cabX ?? 0.1, cw = opts.cabW ?? 0.45;
    s += pg([[cx + cw, -0.2, 20], [cx + cw, 0.2, 20], [cx + cw, 0.2, 27], [cx + cw, -0.2, 27]], '#a9d8f0');
    s += wheels;
    if (opts.extra) s += opts.extra;
    return s;
  }
  const SP = {
    easel: c => shadow(14, 6) + Ln(-9, 0, -2, -40, '#8a5a35', 2.5) + Ln(9, 0, 2, -40, '#8a5a35', 2.5) + Ln(0, -2, 0, -36, '#8a5a35', 2.5) + R(-13, -42, 26, 22, '#fffdf6', 1) + Pa('M-8,-28 C-4,-38 4,-24 9,-35', 'none', `stroke="${c.fav}" stroke-width="3"`) + Cn(-5, -35, 3, '#6ec6f0') + Cn(6, -26, 2.5, '#f5c842') + R(-12, -20, 24, 3, '#8a5a35'),
    piano: c => shadow(22, 9) + bx(-0.45, -0.2, 0, 0.9, 0.42, 32, '#3b2f2f') + pg([[-0.45, 0.22, 20], [0.45, 0.22, 20], [0.45, 0.42, 20], [-0.45, 0.42, 20]], '#fff') + bx(-0.45, 0.22, 0, 0.9, 0.2, 18, '#3b2f2f', { noTop: true }) + [1, 2, 3, 4, 5, 6].map(i => `<line ${seg([-0.45 + i * 0.13, 0.22, 20], [-0.45 + i * 0.13, 0.42, 20])} stroke="${INK}" stroke-width=".8"/>`).join('') + G(0, -48, 1, A.sym('note', .8)),
    goal: c => shadow(28, 8) + Pa('M-26,-2 L-26,-28 L22,-36 L22,-10', 'none', 'stroke="#fff" stroke-width="3.5"') + Pa('M-26,-2 L-26,-28 L22,-36 L22,-10', 'none', 'stroke="' + INK + '" stroke-width="1" opacity=".6"') + [0, 1, 2, 3, 4].map(i => Ln(-22 + i * 9.5, -29 - i * 1.4, -22 + i * 9.5, -4 - i * 1.4, '#fff', .8)).join('') + [0, 1, 2].map(i => Ln(-26, -20 + i * 7, 22, -28 + i * 7, '#fff', .8)).join('') + G(14, 8, 1, SYM.ball()),
    books: c => shadow(16, 7) + bx(-0.3, -0.2, 0, 0.55, 0.4, 7, '#e5534b') + bx(-0.26, -0.18, 7, 0.5, 0.36, 6, '#3d6fd1') + bx(-0.3, -0.2, 13, 0.54, 0.4, 7, '#f5c842') + bx(-0.22, -0.15, 20, 0.44, 0.3, 5, c.fav) + G(10, -6, 1, SYM.book()),
    grill: c => shadow(16, 6) + Ln(-8, 0, -4, -14, INK, 2) + Ln(8, 0, 4, -14, INK, 2) + Ln(0, 2, 0, -14, INK, 2) + Pa('M-14,-18 C-14,-4 14,-4 14,-18z', '#2f2f2f') + E(0, -18, 14, 5, '#4a4a4a') + R(-9, -22, 8, 3.2, '#c9553b', 1.5) + R(1, -21, 8, 3.2, '#c9553b', 1.5) + `<path class="smoke" d="M-3,-28 q-4,-6 0,-12 q4,-6 0,-12" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>`,
    flask: c => shadow(18, 8) + bx(-0.35, -0.25, 0, 0.7, 0.5, 18, '#b9875a') + G(-6, -24, 1, SYM.flask()) + G(10, -26, .8, R(-2, -10, 4, 14, '#bfe3ef', 2) + R(-2, -2, 4, 6, c.fav, 2)) + G(-14, -21, .7, C(0, 0, 5, '#bfe3ef') + C(0, 1, 3, '#9a6fd6')),
    doghouse: c => shadow(18, 8) + bx(-0.32, -0.3, 0, 0.64, 0.6, 18, '#d9a066') + pg([[-0.32, 0.3, 18], [0.32, 0.3, 18], [0.32, 0.38, 30], [-0.32, 0.38, 30]], '#e5534b') + pg([[-0.38, 0.3, 18], [-0.38, -0.36, 18], [-0.38, 0, 30]], '#d9a066') + (() => { const q = lp(0, 0.3, 0); return Pa(`M${f1(q[0] - 5)},${f1(q[1] - 2)} v-8 a5,5 0 0 1 10,-2 v8z`, '#3a2a1e'); })(),
    dog: c => shadow(11, 4) + E(0, -9, 10, 6, '#e0b07a') + R(-8, -6, 3, 7, '#e0b07a', 1.5) + R(5, -6, 3, 7, '#e0b07a', 1.5) + Pa('M-10,-11 q-6,-6 -3,-10', 'none', 'stroke-width="2.5"') + C(9, -17, 6.5, '#e0b07a') + E(13, -22, 2.5, 5, '#a8713f', 'transform="rotate(25 13 -22)"') + Cn(11, -18, 1.2, INK) + Cn(15.2, -15.5, 1.4, INK),
    cat: c => shadow(9, 4) + Pa('M-7,0 C-9,-12 -4,-16 0,-16 C4,-16 9,-12 7,0z', '#9a9a9a') + Pa('M7,-2 q8,0 6,-10', 'none', 'stroke-width="2.5"') + C(0, -20, 6, '#9a9a9a') + Pa('M-5,-23 l-1,-7 l5,4z', '#9a9a9a') + Pa('M5,-23 l1,-7 l-5,4z', '#9a9a9a') + Cn(-2, -20, 1, INK) + Cn(2, -20, 1, INK),
    bunny: c => shadow(9, 4) + E(0, -7, 8, 7, '#fff') + C(4, -15, 5, '#fff') + E(2, -25, 2, 6, '#fff') + E(6.5, -25, 2, 6, '#fff') + En(2, -25, .8, 4, '#f7b6c8') + Cn(5.5, -15.5, 1, INK) + C(-7, -6, 2.5, '#fff'),
    veggie: c => shadow(26, 10) + bx(-0.55, -0.35, 0, 1.1, 0.7, 5, '#8a5a35', { top: '#6b4428' }) + [-0.35, 0, 0.35].map(x => [-0.18, 0.18].map(y => { const q = lp(x, y, 5); return x === 0 ? C(q[0], q[1] - 3, 4, '#7cc26a') + Cn(q[0] - 1, q[1] - 4, 1.5, '#b3e39f') : Pa(`M${f1(q[0])},${f1(q[1])} l-3,-8 M${f1(q[0])},${f1(q[1])} l0,-9 M${f1(q[0])},${f1(q[1])} l3,-8`, 'none', 'stroke="#4f9a3a" stroke-width="2"') + Cn(q[0], q[1], 2, '#f28c38'); }).join('')).join(''),
    computer: c => shadow(20, 8) + bx(-0.4, -0.25, 0, 0.8, 0.5, 16, '#c9a27a') + bx(-0.15, -0.08, 16, 0.3, 0.06, 3, '#555') + pg([[-0.32, 0.02, 19], [0.32, 0.02, 19], [0.32, 0.02, 36], [-0.32, 0.02, 36]], '#2f3a4a') + pgn([[-0.28, 0.02, 21], [0.28, 0.02, 21], [0.28, 0.02, 34], [-0.28, 0.02, 34]], '#6fd3ff', 'opacity=".9"') + pg([[-0.22, 0.12, 16.5], [0.22, 0.12, 16.5], [0.22, 0.22, 16.5], [-0.22, 0.22, 16.5]], '#eee'),
    arcade: c => shadow(14, 6) + bx(-0.22, -0.22, 0, 0.44, 0.44, 40, '#7a5cc7') + pg([[-0.18, 0.22, 24], [0.18, 0.22, 24], [0.18, 0.22, 36], [-0.18, 0.22, 36]], '#2b2b44') + pgn([[-0.15, 0.22, 26], [0.15, 0.22, 26], [0.15, 0.22, 34], [-0.15, 0.22, 34]], '#7ef0c8', 'class="blink"') + (() => { const q = lp(0, 0.22, 18); return Cn(q[0] - 4, q[1], 2, '#ff5a4e') + Cn(q[0] + 4, q[1] - 2, 2, '#ffd23f'); })(),
    stage: c => shadow(30, 12) + bx(-0.6, -0.5, 0, 1.2, 1.0, 8, '#b9875a') + G(-26, -30, 1, Ln(0, 30, 0, 0, INK, 2) + Pa('M-5,0 h10 l4,8 h-18z', '#555') ) + G(24, -40, 1, Ln(0, 40, 0, 0, INK, 2) + Pa('M-5,0 h10 l4,8 h-18z', '#555')) + `<path d="M-26,-22 L-10,4 L8,4z" fill="#fff3a0" opacity=".45"/>` + G(4, -26, 1, A.sym('note', .9)),
    workbench: c => shadow(22, 9) + bx(-0.45, -0.25, 0, 0.9, 0.5, 16, '#a8743f') + (() => { const q = lp(0, 0, 16); return G(q[0], q[1], 1, Ln(-10, -2, 0, -6, '#777', 3) + R(-2, -9, 7, 4, '#666', 1) + R(4, -4, 12, 3, '#e8c99a', 1)); })(),
    blocks: c => shadow(18, 7) + bx(-0.3, -0.1, 0, 0.3, 0.3, 14, '#e5534b') + bx(0, -0.1, 0, 0.3, 0.3, 14, '#3d6fd1') + bx(-0.15, 0.1, 0, 0.3, 0.3, 14, '#f5c842') + bx(-0.15, -0.05, 14, 0.3, 0.3, 14, '#5bb55b'),
    desk: c => shadow(18, 7) + bx(-0.35, -0.22, 0, 0.7, 0.44, 15, '#b9875a') + (() => { const q = lp(0, 0, 15); return G(q[0], q[1], 1, `<path d="M-12,-2 l12,-6 l8,4 l-12,6z" fill="#fff" ${SW}/>` + Ln(6, -4, 12, -16, INK, 1.6) + Pa('M12,-16 l-4,0 l2,-5z', c.fav)); })(),
    tripod: c => shadow(12, 5) + Ln(0, -24, -9, 0, INK, 1.8) + Ln(0, -24, 9, 0, INK, 1.8) + Ln(0, -24, 2, 2, INK, 1.8) + G(0, -30, 1, SYM.camera()),
    signpost: c => shadow(8, 4) + R(-2, -44, 4, 44, '#8a5a35') + Pa('M-16,-42 h22 l5,4 l-5,4 h-22z', '#f5c842') + Pa('M16,-32 h-22 l-5,4 l5,4 h22z', '#6ec6f0') + Pa('M-14,-20 h20 l5,4 l-5,4 h-20z', c.fav),
    swing: c => shadow(24, 8) + Ln(-20, 0, -14, -42, '#8a5a35', 3) + Ln(-8, 0, -14, -42, '#8a5a35', 3) + Ln(20, -6, 14, -48, '#8a5a35', 3) + Ln(8, -6, 14, -48, '#8a5a35', 3) + Ln(-14, -42, 14, -48, '#8a5a35', 3.5) + `<g class="swing">${Ln(-4, -44, -4, -14, INK, 1)}${Ln(6, -46, 6, -16, INK, 1)}${R(-7, -16, 16, 4, c.fav, 1)}</g>`,
    giftbox: c => shadow(12, 5) + bx(-0.2, -0.2, 0, 0.4, 0.4, 16, c.fav) + (() => { const q = lp(0, 0, 16); return Pa(`M${q[0]},${q[1]} c-6,-8 -10,-2 0,0 c6,-8 10,-2 0,0`, '#fff'); })() + pgn([[-0.03, 0.2, 0], [0.03, 0.2, 0], [0.03, 0.2, 16], [-0.03, 0.2, 16]], '#fff'),
    friendbench: c => shadow(28, 10) + Pa('M-26,0 C-26,-52 26,-52 26,0', 'none', 'stroke="#6aa84f" stroke-width="5"') + [-24, -20, -12, -2, 9, 18, 24].map((x, i) => Cn(x, -Math.sqrt(Math.max(0, 676 - x * x)) * 1.35 + 2, 3, i % 2 ? c.fav : '#fff', SW)).join('') + bx(-0.32, -0.08, 0, 0.64, 0.2, 8, '#b9875a') + bx(-0.32, -0.12, 8, 0.64, 0.06, 10, '#b9875a') + G(0, -18, .7, Pa('M0,4 C-8,-2 -6,-9 0,-5 C6,-9 8,-2 0,4z', '#f28bb6')),
    familytree: c => tree('round', c.tree0 || '#6aa84f', 1.45) + Ln(-4, -36, -4, -12, INK, 1) + Ln(8, -37, 8, -13, INK, 1) + R(-7, -13, 18, 3.5, '#b9875a', 1),
    fountain: c => shadow(30, 12) + E(0, -4, 28, 12, '#cfc8b8') + En(0, -6, 23, 9, '#6ec6f0') + R(-3, -26, 6, 20, '#cfc8b8') + E(0, -26, 9, 3.5, '#cfc8b8') + `<g class="spray">${Pa('M0,-28 C-6,-44 -14,-34 -16,-12', 'none', 'stroke="#bfe9ff" stroke-width="2.5"')}${Pa('M0,-28 C6,-44 14,-34 16,-12', 'none', 'stroke="#bfe9ff" stroke-width="2.5"')}</g>` + Cn(0, -32, 3.5, '#bfe9ff'),
    windmill: c => shadow(18, 7) + Pa('M-12,0 L-7,-54 L7,-54 L12,0z', '#f6f3ea') + Pa('M-9,-54 L0,-66 L9,-54z', c.fav) + R(-4, -14, 8, 14, '#8a5a35', 3) + `<g class="spin" style="transform-origin:0px -54px">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 0 -54)">${R(-3, -84, 6, 28, '#fffdf6')}${Ln(0, -84, 0, -56)}</g>`).join('')}</g>` + C(0, -54, 3, INK),
    flagrock: c => shadow(22, 9) + Pa('M-22,0 C-22,-14 -12,-22 -2,-22 C10,-22 22,-12 22,0z', '#a6a69a') + Pa('M-12,-14 C-8,-18 -2,-19 3,-18', 'none', 'stroke="#fff" opacity=".6"') + Ln(2, -20, 2, -58, INK, 2) + `<path class="flag" d="M2,-58 q10,-4 20,0 q-10,4 -20,0 v14 q10,-4 20,0 v-14" fill="${c.fav}" ${SW}/>`,
    birdhouse: c => shadow(10, 4) + R(-2, -40, 4, 40, '#8a5a35') + R(-9, -56, 18, 16, c.fav, 1) + Pa('M-12,-55 L0,-66 L12,-55z', '#c8553d') + C(0, -48, 3, INK) + G(16, -60, 1, `<g class="bob">${E(0, 0, 5, 3.5, '#6ec6f0')}${Cn(4, -2, 2.5, '#6ec6f0', SW)}${Pa('M6,-2 l3,1 l-3,1z', '#f5c842')}</g>`),
    balloons: c => shadow(8, 3) + ['#e5534b', '#f5c842', '#6ec6f0', c.fav, '#9a6fd6'].map((col, i) => { const x = [-14, -4, 6, 14, 0][i], y = [-56, -66, -60, -50, -48][i]; return Ln(0, 0, x, y + 8, INK, .8) + `<g class="bob" style="animation-delay:${i * .4}s">${E(x, y, 7, 9, col)}${Cn(x - 2, y - 3, 2, '#fff', 'opacity=".6"')}</g>`; }).join(''),
    sprout: c => shadow(18, 7) + Pa('M-14,0 C-14,-8 14,-8 14,0z', '#8a5a35') + Pa('M0,-2 C-2,-20 2,-34 0,-44', 'none', 'stroke="#4f9a3a" stroke-width="4"') + Pa('M0,-40 C-6,-56 -26,-56 -28,-48 C-20,-38 -8,-38 0,-40z', '#7cc26a') + Pa('M0,-30 C8,-46 26,-46 28,-38 C20,-28 8,-28 0,-30z', '#8fd37a'),
    recycle: c => shadow(26, 9) + bx(-0.55, -0.15, 0, 0.3, 0.3, 18, '#5bb55b') + bx(-0.2, -0.15, 0, 0.3, 0.3, 18, '#3d6fd1') + bx(0.15, -0.15, 0, 0.3, 0.3, 18, '#f5c842') + G(22, 14, .6, tree('round', '#7cc26a', 1)),
    scale: c => shadow(16, 7) + bx(-0.22, -0.22, 0, 0.44, 0.44, 16, '#e8e2d0') + G(0, -16, 1, Ln(0, 0, 0, -30, '#b8902a', 3) + Ln(-18, -28, 18, -28, '#b8902a', 3) + Ln(-18, -28, -18, -16, INK, .8) + Ln(18, -28, 18, -16, INK, .8) + Pa('M-25,-16 h14 a7,4 0 0 1 -14,0z', '#e7c04a') + Pa('M11,-16 h14 a7,4 0 0 1 -14,0z', '#e7c04a') + C(0, -31, 3, '#e7c04a')),
    dove: c => shadow(16, 7) + bx(-0.22, -0.22, 0, 0.44, 0.44, 20, '#e8e2d0') + G(0, -24, 1, Pa('M-14,-6 C-8,-14 6,-14 10,-8 L16,-10 L12,-4 C8,2 -6,2 -14,-6z', '#fff') + Pa('M-4,-10 C-2,-22 8,-24 10,-18 C6,-14 2,-10 -4,-10z', '#fff') + Cn(-9, -7, 1, INK) + Pa('M-15,-6 l-4,1 l4,1z', '#f5c842') + Pa('M-18,-4 q-4,4 -2,8', 'none', 'stroke="#5bb55b" stroke-width="2"')),
    well: c => shadow(20, 8) + R(-14, -16, 28, 16, '#b9b3a4', 2) + E(0, -16, 14, 5, '#8f8a7c') + En(0, -16, 10, 3, '#3d6fd1') + Ln(-12, -16, -12, -46, '#8a5a35', 3) + Ln(12, -16, 12, -46, '#8a5a35', 3) + Pa('M-18,-44 L0,-58 L18,-44z', c.fav) + G(0, -66, 1, `<g class="twinkle">${sp(star5(0, 0, 7, 3), '#ffe066')}</g>`),
    ambulance: c => car('#ffffff', { cab: '#ffffff', extra: (() => { const q = lp(-0.2, 0.3, 12); return G(q[0], q[1], .7, SYM.cross()); })() + pgn([[-0.6, 0.3, 6], [0.6, 0.3, 6], [0.6, 0.3, 8], [-0.6, 0.3, 8]], '#e5484d') + (() => { const q = lp(0.3, 0, 30); return R(q[0] - 4, q[1] - 3, 8, 4, '#e5484d', 1, 'class="blink"'); })() }),
    policecar: c => car('#f4f6fb', { cab: '#2f5aa8', extra: pgn([[-0.6, 0.3, 8], [0.6, 0.3, 8], [0.6, 0.3, 12], [-0.6, 0.3, 12]], '#2f5aa8') + (() => { const q = lp(0.32, 0, 30); return R(q[0] - 6, q[1] - 3, 6, 4, '#e5484d', 1, 'class="blink"') + R(q[0], q[1] - 3, 6, 4, '#3d6fd1', 1); })() }),
    firetruck: c => car('#d43d2f', { cab: '#d43d2f', cabX: 0.2, cabW: 0.38, extra: (() => { const a = lp(-0.55, 0, 20), b = lp(0.15, 0, 26); return Ln(a[0], a[1], b[0], b[1], '#ddd', 5) + Ln(a[0], a[1], b[0], b[1], INK, 1); })() }),
    firstaid: c => shadow(10, 4) + bx(-0.18, -0.14, 0, 0.36, 0.28, 12, '#ffffff') + (() => { const q = lp(0, 0, 12); return G(q[0], q[1], .55, `<g transform="scale(1,.5) rotate(45)">${SYM.cross()}</g>`); })(),
    toothstatue: c => shadow(14, 6) + bx(-0.2, -0.2, 0, 0.4, 0.4, 14, '#e8e2d0') + G(0, -32, 1.8, SYM.tooth() + Cn(-2, -3, .8, INK) + Cn(2, -3, .8, INK) + Pa('M-2,0 q2,2 4,0', 'none', 'stroke-width=".8"')),
    chalkboard: c => shadow(16, 6) + Ln(-12, 0, -10, -38, '#8a5a35', 2.5) + Ln(12, 0, 10, -38, '#8a5a35', 2.5) + R(-16, -40, 32, 24, '#2f5d46', 1) + `<text x="0" y="-24" font-size="10" fill="#fff" text-anchor="middle" font-family="sans-serif">ㄱㄴ 1+2</text>`,
    globe: c => shadow(10, 4) + R(-6, -4, 12, 4, '#8a5a35', 1) + Ln(0, -4, 0, -10, INK, 2) + C(0, -22, 12, '#6ec6f0') + Pa('M-8,-28 q4,-2 6,2 q-2,4 -6,2z M2,-20 q6,-2 7,3 q-3,5 -7,1z', '#7cc26a') + Pa('M-12,-26 a14,14 0 0 1 22,14', 'none', 'stroke="#b8902a" stroke-width="2"'),
    dish: c => shadow(12, 5) + R(-3, -26, 6, 26, '#b9b3a4') + `<g transform="rotate(-25 0 -34)">${E(0, -34, 16, 8, '#eef0f5')}${Ln(0, -34, 0, -48)}${Cn(0, -48, 2.5, '#e5534b', SW)}</g>`,
    telescope: c => shadow(12, 5) + Ln(0, -20, -9, 0, INK, 1.8) + Ln(0, -20, 9, 0, INK, 1.8) + Ln(0, -20, 0, 2, INK, 1.8) + `<g transform="rotate(-30 0 -22)">${R(-16, -27, 32, 10, '#3d6fd1', 4)}${R(14, -28, 5, 12, '#2c4f99', 2)}</g>`,
    rocket: c => shadow(18, 7) + Pa('M-12,0 L-8,-8 L8,-8 L12,0z', '#999') + Pa('M0,-78 C12,-66 13,-30 9,-12 H-9 C-13,-30 -12,-66 0,-78z', '#f6f3ea') + Pa('M0,-78 C6,-72 9,-66 10,-60 H-10 C-9,-66 -6,-72 0,-78z', '#e5484d') + Pa('M-9,-24 L-18,-6 L-9,-12z', '#e5484d') + Pa('M9,-24 L18,-6 L9,-12z', '#e5484d') + C(0, -46, 5, '#6ec6f0') + `<g class="flick">${Pa('M-6,-8 Q0,8 6,-8z', '#ffb02e')}</g>`,
    plane: c => shadow(34, 10) + Pa('M-36,2 C-30,-10 24,-14 32,-8 C36,-4 30,2 20,2z', '#f6f3ea') + Pa('M-6,-6 L-26,12 L-14,12 L8,-4z', '#4a7fc1') + Pa('M-4,-8 L4,-24 L12,-24 L8,-8z', '#4a7fc1') + Pa('M-34,0 L-38,-16 L-30,-16 L-26,-4z', '#e5484d') + [-8, 0, 8, 16].map(x => Cn(x, -6, 2, '#6ec6f0', SW)).join('') + `<g class="spin" style="transform-origin:33px -5px">${Ln(33, -14, 33, 4, INK, 2)}</g>`,
    windsock: c => shadow(6, 3) + Ln(0, 0, 0, -50, INK, 2) + `<g class="flag">${Pa('M0,-50 L22,-46 L22,-38 L0,-40z', '#ff7b2e')}${Pa('M8,-48.5 L14,-47.5 L14,-38.5 L8,-39.5z', '#fff', 'stroke-width=".8"')}</g>`,
    robot: c => shadow(12, 5) + bx(-0.16, -0.12, 0, 0.32, 0.24, 22, '#b9c2cc') + bx(-0.12, -0.1, 22, 0.24, 0.2, 14, '#d6dde4') + (() => { const q = lp(0, 0.1, 29); return Cn(q[0] - 4, q[1], 2, '#6fd3ff', SW) + Cn(q[0] + 4, q[1], 2, '#6fd3ff', SW); })() + Ln(0, -38, 0, -46, INK, 1.5) + `<circle class="blink" cx="0" cy="-47" r="2.5" fill="#e5484d" ${SW}/>`,
    crane: c => shadow(14, 6) + bx(-0.1, -0.1, 0, 0.2, 0.2, 6, '#999') + Pa('M-5,-6 L-5,-92 M5,-6 L5,-92', 'none', 'stroke="#f0a030" stroke-width="3"') + [0, 1, 2, 3, 4, 5, 6].map(i => Ln(-5, -10 - i * 12, 5, -22 - i * 12, '#f0a030', 1.5)).join('') + Ln(-20, -92, 46, -92, '#f0a030', 4) + Ln(40, -92, 40, -62, INK, 1) + R(34, -62, 12, 10, '#e5534b', 1),
    sculpture: c => shadow(12, 5) + bx(-0.18, -0.18, 0, 0.36, 0.36, 12, '#e8e2d0') + Pa('M-6,-12 C-14,-30 4,-34 0,-44 C10,-38 12,-24 2,-20 C-2,-18 4,-12 4,-12z', c.fav),
    mannequin: c => shadow(10, 4) + Ln(0, 0, 0, -16, INK, 2) + Ln(-6, 0, 6, 0, INK, 2) + Pa('M-8,-16 L-6,-38 C-6,-44 6,-44 6,-38 L8,-16z', c.fav) + E(0, -44, 4, 2.5, '#e8e2d0') + Ln(-6, -36, 6, -36, '#fff', 1.5),
    rack: c => shadow(20, 6) + Ln(-18, 0, -18, -40, INK, 2) + Ln(18, 0, 18, -40, INK, 2) + Ln(-20, -40, 20, -40, INK, 2) + ['#f28bb6', c.fav, '#6ec6f0'].map((col, i) => Pa(`M${-12 + i * 11},-40 v3 l-5,6 v12 h10 v-12 l-5,-6`, col)).join(''),
    bigbook: c => shadow(18, 6) + Pa('M0,-6 C-8,-12 -18,-12 -22,-8 V-44 C-18,-48 -8,-48 0,-42z', '#fff') + Pa('M0,-6 C8,-12 18,-12 22,-8 V-44 C18,-48 8,-48 0,-42z', '#fff') + R(-18, -40, 7, 8, '#6ec6f0') + R(-10, -38, 7, 8, c.fav) + R(4, -40, 14, 8, '#f5c842') + R(4, -28, 14, 8, '#5bb55b') + R(-18, -28, 15, 8, '#f28bb6'),
    spotlight: c => shadow(10, 4) + Ln(0, 0, -6, -12, INK, 2) + Ln(0, 0, 6, -12, INK, 2) + Ln(0, -12, 0, -26, INK, 2) + R(-8, -36, 14, 10, '#555', 3) + `<path d="M6,-34 L40,-58 L40,-8z" fill="#fff3a0" opacity=".35"/>`,
    ringlight: c => shadow(8, 3) + Ln(0, 0, -6, -4, INK, 2) + Ln(0, 0, 6, -4, INK, 2) + Ln(0, -2, 0, -36, INK, 2) + `<circle cx="0" cy="-46" r="11" fill="none" stroke="${INK}" stroke-width="6.5"/><circle cx="0" cy="-46" r="11" fill="none" stroke="#fffbe0" stroke-width="4"/>` + R(-3.5, -51, 7, 11, '#333', 1.5),
    mic: c => shadow(8, 3) + Ln(-6, 0, 6, 0, INK, 2) + Ln(0, 0, 0, -36, '#555', 2) + R(-3.5, -46, 7, 11, '#444', 3.5) + E(0, -46, 4.5, 4, '#bbb') + Pa('M0,0 q14,4 18,-2', 'none'),
    speaker: c => shadow(12, 5) + bx(-0.16, -0.16, 0, 0.32, 0.32, 30, '#2b2b2b') + (() => { const q = lp(0, 0.16, 20), r2 = lp(0, 0.16, 8); return E(q[0], q[1] - 1, 5, 6, '#555') + E(r2[0], r2[1] - 1, 4, 4.5, '#555'); })() + `<g class="bob">${G(16, -40, .7, SYM.note())}</g>`,
    discoball: c => shadow(10, 4) + Ln(0, 0, 0, -36, INK, 2) + Ln(-8, 0, 8, 0, INK, 2) + C(0, -46, 11, '#d6dde4') + Pa('M-11,-46 h22 M0,-57 v22 M-9,-52 h18 M-9,-40 h18', 'none', 'stroke-width=".8"') + `<g class="twinkle">${sp(star5(12, -58, 5, 2), '#fff')}${sp(star5(-12, -36, 4, 1.6), '#fff')}</g>`,
    clapper: c => shadow(14, 5) + R(-14, -24, 28, 22, '#2b2b2b', 1) + `<g transform="rotate(-14 -14 -24)">${R(-14, -31, 28, 7, '#2b2b2b', 1)}${[0, 1, 2, 3].map(i => `<path d="M${-10 + i * 7},-31 l4,0 l-3,7 l-4,0z" fill="#fff"/>`).join('')}</g>` + Ln(-10, -14, 10, -14, '#fff', 1) + Ln(-10, -8, 6, -8, '#fff', 1),
    trophy: c => shadow(10, 4) + R(-8, -8, 16, 8, '#8a5a35', 1) + Pa('M-12,-38 h24 C12,-24 6,-20 0,-20 C-6,-20 -12,-24 -12,-38z', '#f0c43a') + R(-2, -20, 4, 12, '#f0c43a') + Pa('M-12,-34 c-8,0 -8,10 0,9 M12,-34 c8,0 8,10 0,9', 'none', 'stroke-width="2"') + `<g class="twinkle">${sp(star5(-4, -32, 3, 1.3), '#fff')}</g>`,
    ball: c => shadow(7, 3) + G(0, -8, 1, SYM.ball()),
    parasol: c => shadow(24, 9) + E(0, -14, 13, 6, '#fff') + Ln(0, -14, 0, 0, INK, 2) + Ln(0, -14, 0, -46, INK, 2) + Pa('M-28,-38 Q0,-62 28,-38 Q0,-44 -28,-38z', c.fav) + Pa('M-10,-41 Q-6,-56 0,-52 M10,-41 Q6,-56 0,-52', 'none', 'stroke="#fff" stroke-width="3"') + R(-24, -14, 8, 12, '#b9875a', 1) + R(16, -14, 8, 12, '#b9875a', 1) + Cn(-3, -17, 2.5, '#fff', SW) + Cn(4, -16, 2.5, '#fff', SW),
    breadstall: c => shadow(22, 8) + bx(-0.4, -0.25, 0, 0.8, 0.5, 18, '#b9875a') + (() => { const q = lp(0, 0, 18); return G(q[0], q[1], .7, SYM.bread() + G(14, 4, 1, SYM.bread())); })() + Ln(-26, 0, -26, -42, INK, 2) + Ln(22, -6, 22, -46, INK, 2) + Pa('M-30,-40 L26,-48 L28,-38 L-28,-30z', '#e2603e') + Pa('M-16,-42 l2,10 M-2,-44 l2,10 M12,-46 l2,10', 'none', 'stroke="#fff" stroke-width="3"'),
    coffeecart: c => shadow(22, 8) + bx(-0.35, -0.2, 6, 0.7, 0.4, 16, '#7a5236') + C(-14, 0, 6, '#555') + C(12, 4, 6, '#555') + Ln(0, -22, 0, -52, INK, 2) + Pa('M-24,-46 Q0,-66 24,-46z', '#f6f3ea') + Pa('M-8,-49 Q0,-62 8,-49', 'none', 'stroke="#7a5236" stroke-width="3"') + G(8, -30, .7, SYM.cup()),
    flowercart: c => shadow(22, 8) + bx(-0.38, -0.2, 6, 0.76, 0.4, 12, '#b9875a') + C(-16, 0, 6, '#8a5a35') + C(12, 4, 6, '#8a5a35') + [[-14, -24], [-6, -28], [2, -26], [10, -30], [-2, -34], [14, -24]].map(([x, y], i) => Cn(x, y, 5, ['#f28bb6', '#ffd23f', '#e5534b', c.fav, '#fff', '#9a6fd6'][i], SW) + Cn(x, y, 1.6, '#ffd23f')).join(''),
    potplant: c => shadow(10, 4) + Pa('M-8,-14 h16 l-3,14 h-10z', '#c8703f') + blob([[0, -22, 7], [-7, -18, 5], [7, -18, 5]], '#6aa84f'),
    scarecrow: c => shadow(10, 4) + Ln(0, 0, 0, -48, '#8a5a35', 3) + Ln(-18, -34, 18, -34, '#8a5a35', 3) + Pa('M-14,-36 h28 l-4,18 h-20z', '#6ec6f0') + C(0, -44, 7, '#f5deb3') + Pa('M-14,-48 h28 l-6,-4 h-16z', '#e8c15a') + R(-7, -56, 14, 6, '#e8c15a', 2) + Cn(-2.5, -44, 1, INK) + Cn(2.5, -44, 1, INK),
    haybale: c => shadow(16, 6) + R(-14, -20, 28, 20, '#e8c15a', 2) + E(14, -10, 5, 10, '#d6ab3f') + Ln(-10, -14, 10, -14, '#b88a2a', 1) + Ln(-10, -6, 10, -6, '#b88a2a', 1),
    cone: c => shadow(7, 3) + R(-8, -3, 16, 3, '#ff7b2e', 1) + Pa('M-6,-3 L-2,-20 L2,-20 L6,-3z', '#ff7b2e') + Pa('M-4.5,-9 L4.5,-9 L3.6,-13 L-3.6,-13z', '#fff', 'stroke-width=".6"'),
    hydrant: c => shadow(7, 3) + R(-5, -18, 10, 18, '#d43d2f', 2) + Pa('M-6,-18 a6,5 0 0 1 12,0z', '#d43d2f') + R(-9, -13, 18, 4, '#d43d2f', 2),
    bench: c => shadow(18, 6) + bx(-0.3, -0.08, 6, 0.6, 0.18, 3, '#b9875a') + bx(-0.3, -0.12, 9, 0.6, 0.05, 10, '#b9875a') + Ln(-14, 0, -14, -6) + Ln(12, 2, 12, -6),
    digsite: c => pgn([[-0.45, -0.45, 0], [0.45, -0.45, 0], [0.45, 0.45, 0], [-0.45, 0.45, 0]], '#e2c48a', `stroke="#b89a5e" stroke-width="1.2"`) + [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]].map(([x, y]) => { const q = lp(x, y); return R(q[0] - 1.5, q[1] - 10, 3, 10, '#8a5a35'); }).join('') + G(-6, 2, 1, SYM.bone()) + G(10, -4, .7, SYM.bone()) + Ln(16, 4, 26, -18, '#8a5a35', 2.5) + Pa('M14,2 l6,6 l4,-4 z', '#aaa'),
    chest: c => shadow(14, 5) + bx(-0.22, -0.15, 0, 0.44, 0.3, 12, '#8a5a35') + (() => { const a = lp(-0.22, 0.15, 12), b = lp(0.22, 0.15, 12); return Pa(`M${f1(a[0])},${f1(a[1])} C${f1(a[0])},${f1(a[1] - 12)} ${f1(b[0])},${f1(b[1] - 12)} ${f1(b[0])},${f1(b[1])}z`, '#a8743f'); })() + Cn(0, -12, 2.5, '#f0c43a', SW) + `<g class="twinkle">${sp(star5(10, -24, 4, 1.6), '#ffe066')}</g>`,
    barberpole: c => shadow(7, 3) + R(-5, -40, 10, 36, '#fff', 4) + [0, 1, 2, 3].map(i => `<path d="M-5,${-36 + i * 9} l10,-6 v3 l-10,6z" fill="${i % 2 ? '#3d6fd1' : '#e5484d'}"/>`).join('') + C(0, -42, 5, '#d6dde4') + R(-6, -6, 12, 6, '#d6dde4', 2),
    aquarium: c => shadow(22, 8) + bx(-0.4, -0.2, 0, 0.8, 0.4, 6, '#555') + pgn([[-0.38, 0.18, 6], [0.38, 0.18, 6], [0.38, 0.18, 28], [-0.38, 0.18, 28]], '#6ec6f0', 'opacity=".75"') + pgn([[0.38, -0.18, 6], [0.38, 0.18, 6], [0.38, 0.18, 28], [0.38, -0.18, 28]], '#4fa8d8', 'opacity=".75"') + pg([[-0.38, 0.18, 6], [0.38, 0.18, 6], [0.38, 0.18, 28], [-0.38, 0.18, 28]], 'none') + pg([[0.38, -0.18, 6], [0.38, 0.18, 6], [0.38, 0.18, 28], [0.38, -0.18, 28]], 'none') + `<g class="bob">${G(-6, -12, .6, SYM.fish())}${G(8, -20, .45, `<g transform="scale(-1,1)">${SYM.fish()}</g>`)}</g>`,
    fishbowl: c => shadow(10, 4) + R(-10, -10, 20, 10, '#b9875a', 1) + C(0, -22, 12, '#bfe9ff', 'opacity=".9"') + En(0, -24, 10, 3, '#fff', 'opacity=".5"') + G(0, -20, .5, `<g class="bob">${SYM.fish()}</g>`),
    flagpole: c => shadow(8, 3) + R(-5, -4, 10, 4, '#b9b3a4', 1) + Ln(0, -4, 0, -66, INK, 2.2) + Cn(0, -67, 2.5, '#f0c43a', SW) + `<path class="flag" d="M0,-64 q11,-4 24,0 v14 q-12,-4 -24,0z" fill="${c.fav}" ${SW}/>`,
    mailbox: c => shadow(7, 3) + R(-2, -22, 4, 22, '#8a5a35') + Pa('M-8,-22 v-8 a8,8 0 0 1 16,0 v8z', c.fav) + R(7, -36, 2, 8, '#e5484d'),
    bike: c => shadow(18, 5) + `<circle cx="-12" cy="-8" r="8" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="-8" r="8" fill="none" stroke="${INK}" stroke-width="2"/>` + Pa('M-12,-8 L-2,-8 L6,-20 L-6,-20 z M6,-20 L12,-8 M-2,-8 L-6,-22 M6,-20 L5,-26', 'none', `stroke="${c.fav}" stroke-width="2.5"`) + R(-10, -24, 8, 3, INK, 1.5) + Ln(3, -26, 8, -27, INK, 2),
    guitar: c => shadow(8, 3) + `<g transform="rotate(-12)">${Pa('M0,-6 C-10,-6 -10,-16 -5,-18 C-8,-22 -6,-30 0,-30 C6,-30 8,-22 5,-18 C10,-16 10,-6 0,-6z', '#d9873a')}${C(0, -18, 2.5, INK)}${R(-1.5, -52, 3, 24, '#5a3a20')}${R(-3, -58, 6, 7, '#5a3a20', 1)}</g>`,
    kite: c => shadow(4, 2) + `<path d="M0,0 C10,-20 -6,-40 14,-62" fill="none" stroke="${INK}" stroke-width=".8"/>` + `<g class="bob">${sp([[14, -82], [26, -66], [14, -54], [4, -66]], c.fav)}${Ln(14, -82, 14, -54, INK, .8)}${Ln(4, -66, 26, -66, INK, .8)}${Pa('M14,-54 q-6,6 0,10 q6,4 0,10', 'none')}${sp([[12, -48], [16, -48], [14, -45]], '#ffd23f')}</g>`,
    balloon: c => shadow(6, 2) + R(-3, -4, 6, 4, '#888', 1) + [c.fav, '#ffd23f', '#6ec6f0'].map((col, i) => Ln(0, -4, [-8, 2, 10][i], [-42, -52, -40][i] + 8, INK, .7) + `<g class="bob" style="animation-delay:${i * .5}s">${E([-8, 2, 10][i], [-42, -52, -40][i], 6, 8, col)}</g>`).join(''),
    teddy: c => shadow(10, 4) + E(0, -9, 8, 9, '#b9875a') + C(-7, -2, 3.5, '#b9875a') + C(7, -2, 3.5, '#b9875a') + C(0, -23, 7, '#b9875a') + C(-6, -29, 3, '#b9875a') + C(6, -29, 3, '#b9875a') + E(0, -21, 3, 2.2, '#f3dcb8') + Cn(-2.5, -24, 1, INK) + Cn(2.5, -24, 1, INK) + Pa('M-4,-16 l4,2 l4,-2 l-1,4 l-3,-1 l-3,1z', c.fav),
    skateboard: c => shadow(16, 5) + Pa('M-18,-6 C-20,-10 -16,-12 -12,-11 L14,-14 C18,-15 20,-11 18,-8 L-14,-4 C-17,-4 -18,-5 -18,-6z', c.fav) + Cn(-12, -3, 2.5, '#333') + Cn(12, -6, 2.5, '#333'),
    lamp: c => shadow(7, 3) + R(-2, -56, 4, 56, '#3b4a52') + Pa('M-8,-56 h16 l-3,-10 h-10z', '#3b4a52') + Cn(0, -60, 4, '#ffe9a0', 'class="glow"') + R(-5, -3, 10, 3, '#3b4a52'),
    slide: c => shadow(26, 9) + Ln(-20, 0, -20, -40, '#e5534b', 3) + Ln(-10, 0, -10, -40, '#e5534b', 3) + [0, 1, 2, 3].map(i => Ln(-20, -8 - i * 9, -10, -8 - i * 9, '#e5534b', 2)).join('') + R(-22, -44, 16, 6, '#e5534b', 2) + Pa('M-8,-42 L24,-6 L24,0 L16,0 L-8,-34z', '#f5c842'),
    kiosk: c => shadow(26, 10) + bx(-0.5, -0.4, 0, 1.0, 0.8, 4, '#b9b3a4') + [[-0.42, -0.32], [0.42, -0.32], [0.42, 0.32], [-0.42, 0.32]].map(([x, y]) => { const q = lp(x, y, 4); return R(q[0] - 2, q[1] - 34, 4, 34, '#8a5a35'); }).join('') + bx(-0.2, -0.3, 4, 0.4, 0.15, 22, '#a8743f') + (() => { const t = lp(0, 0, 58); return sp([[t[0], t[1] - 10], [t[0] + 48, t[1] + 22], [t[0], t[1] + 40], [t[0] - 48, t[1] + 22]], '#5b8a4a') + G(0, -64, .8, SYM.book()); })(),
    hammock: c => shadow(26, 8) + Ln(-24, 0, -22, -36, '#8a5a35', 3.5) + Ln(24, 4, 22, -34, '#8a5a35', 3.5) + Pa('M-22,-28 Q0,-2 22,-26 L22,-22 Q0,4 -22,-24z', c.fav) + Pa('M-12,-18 Q0,-8 12,-17', 'none', 'stroke="#fff" stroke-width="2"'),
    tent: c => shadow(30, 10) + pg([[-0.5, -0.45, 0], [0.5, -0.45, 0], [0.5, 0, 34], [-0.5, 0, 34]], sh(c.fav, -.15)) + pg([[-0.5, 0.45, 0], [0.5, 0.45, 0], [0.5, 0, 34], [-0.5, 0, 34]], c.fav) + pg([[0.5, -0.45, 0], [0.5, 0.45, 0], [0.5, 0, 34]], sh(c.fav, .2)) + pgn([[0.5, -0.15, 0], [0.5, 0.15, 0], [0.5, 0, 22]], '#3a2a1e'),
    campfire: c => shadow(12, 5) + [0, 60, 120].map(a => `<g transform="rotate(${a - 60} 0 -3)">${R(-11, -5, 22, 4, '#8a5a35', 2)}</g>`).join('') + `<g class="flick">${Pa('M0,-26 C6,-18 9,-12 7,-6 C5,-2 -5,-2 -7,-6 C-9,-12 -4,-14 -2,-20 C-1,-16 1,-16 0,-26z', '#ff7b2e')}${Pa('M0,-14 C3,-10 3,-7 2,-5 C1,-4 -1,-4 -2,-5 C-3,-7 -2,-9 0,-14z', '#ffd23f')}</g>`,
    beachumbrella: c => shadow(22, 8) + `<path d="M-18,4 l20,-10 l16,8 l-20,10z" fill="${c.fav}" ${SW}/>` + Ln(0, 0, 4, -44, INK, 2) + Pa('M-22,-34 Q4,-62 30,-36 Q4,-42 -22,-34z', '#ff7b7b') + Pa('M-6,-38 Q0,-56 6,-50 M14,-38 Q10,-54 6,-50', 'none', 'stroke="#fff" stroke-width="3.5"'),
    hill: c => shadow(40, 14) + bx(-0.9, -0.9, 0, 1.8, 1.8, 18, '#8a6a48', { top: c.grass }) + bx(-0.5, -0.6, 18, 1.1, 1.1, 16, '#8a6a48', { top: sh(c.grass, .06) }) + (() => { const q = lp(0.05, -0.05, 34); return G(q[0], q[1], .9, tree('pine', c.tree0 || '#3f7d6e', 1)) + G(q[0] + 26, q[1] + 16, .7, rock()); })(),
    jobsign: c => shadow(18, 6) + R(-19, -30, 4, 30, '#8a5a35') + R(15, -30, 4, 30, '#8a5a35') + R(-24, -50, 48, 26, c.roof, 3) + R(-20, -47, 40, 20, '#fff8e6', 2) + G(0, -37, .85, A.sym(c.sym)),
  };
  A.SP = SP;
  A.hasProp = k => !!SP[k];

  /* ---------- 집 ---------- */
  function door(Y, xm, w, h, col) { return pg([[xm - w / 2, Y, 0], [xm + w / 2, Y, 0], [xm + w / 2, Y, h], [xm - w / 2, Y, h]], col) + (() => { const q = lp(xm + w / 2 - 0.07, Y, h * 0.45); return Cn(q[0], q[1], 1.5, '#f0c43a'); })(); }
  function winY(Y, x1, x2, z1, z2, glass = '#bfe3ef') { const xm = (x1 + x2) / 2, zm = (z1 + z2) / 2; return pg([[x1, Y, z1], [x2, Y, z1], [x2, Y, z2], [x1, Y, z2]], glass) + pgn([[xm, Y, z1], [xm, Y, z2], [xm, Y, z2], [xm, Y, z1]], 'none', `stroke="${INK}" stroke-width="1"`) + `<line ${seg([x1, Y, zm], [x2, Y, zm])} stroke="${INK}" stroke-width="1"/>` + `<line ${seg([xm, Y, z1], [xm, Y, z2])} stroke="${INK}" stroke-width="1"/>`; }
  function winX(X, y1, y2, z1, z2, glass = '#bfe3ef') { const ym = (y1 + y2) / 2, zm = (z1 + z2) / 2; return pg([[X, y1, z1], [X, y2, z1], [X, y2, z2], [X, y1, z2]], glass) + `<line ${seg([X, y1, zm], [X, y2, zm])} stroke="${INK}" stroke-width="1"/>` + `<line ${seg([X, ym, z1], [X, ym, z2])} stroke="${INK}" stroke-width="1"/>`; }
  function seg(a, b) { const p = lp(...a), q = lp(...b); return `x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"`; }
  function walls(x, y, w, d, h, c) { return pg([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], c) + pg([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], sh(c, -.14)); }
  // 박공 지붕: 용마루가 x축 방향
  function gable(x, y, w, d, h, rh, roof, wall, o = {}) {
    const ym = y + d / 2, ov = 0.18, X = x + w;
    let s = '';
    s += pg([[x - ov, y - ov, h - 4], [X + ov, y - ov, h - 4], [X + ov, ym, h + rh], [x - ov, ym, h + rh]], sh(roof, -.22));
    if (o.chimney) s += bx(x + 0.5, y + 0.25, h, 0.35, 0.35, rh + 12, '#b5654a');
    s += pg([[x, y + d, 0], [X, y + d, 0], [X, y + d, h], [x, y + d, h]], wall);
    s += pg([[X, y, 0], [X, y + d, 0], [X, y + d, h], [X, ym, h + rh], [X, y, h]], sh(wall, -.12));
    if (o.gableWin) { const q = lp(X, ym, h + rh * 0.42); s += C(q[0], q[1], 7, '#bfe3ef') + Ln(q[0] - 7, q[1], q[0] + 7, q[1], INK, 1); }
    if (o.emblem) { const q = lp(X, ym, h + rh * 0.45); s += emblem(q[0], q[1], o.emblem, 12); }
    s += pg([[x - ov, ym, h + rh], [X + ov, ym, h + rh], [X + ov, y + d + ov, h - 4], [x - ov, y + d + ov, h - 4]], roof);
    // 지붕 줄무늬
    for (let k = 1; k < 4; k++) { const t = k / 4; s += `<line ${seg([x - ov, ym + (d / 2 + ov) * t, h + rh - (rh + 4) * t], [X + ov, ym + (d / 2 + ov) * t, h + rh - (rh + 4) * t])} stroke="${sh(roof, -.25)}" stroke-width="1"/>`; }
    return s;
  }
  function flatTop(x, y, w, d, h, wall, trim) {
    return bx(x - 0.06, y - 0.06, h, w + 0.12, d + 0.12, 6, trim, { top: sh(wall, -.05) }) + pgn([[x + 0.1, y + 0.1, h + 6], [x + w - 0.1, y + 0.1, h + 6], [x + w - 0.1, y + d - 0.1, h + 6], [x + 0.1, y + d - 0.1, h + 6]], sh(wall, -.15));
  }
  function cylinder(cx, cy, r, z0, h, col) {
    const c0 = lp(cx, cy, z0), rx = r * HW * 1.414, ry = r * HH * 1.414;
    return `<path d="M${f1(c0[0] - rx)},${f1(c0[1])} v${-h} a${f1(rx)},${f1(ry)} 0 0 1 ${f1(2 * rx)},0 v${h} a${f1(rx)},${f1(ry)} 0 0 1 ${f1(-2 * rx)},0z" fill="${col}" ${SW}/>` +
      `<path d="M${f1(c0[0] + rx * .3)},${f1(c0[1] + ry * .95)} v${-h} a${f1(rx)},${f1(ry)} 0 0 0 ${f1(rx * .7)},${f1(-ry * .95)} v${h}z" fill="${sh(col, -.15)}"/>` +
      E(c0[0], c0[1] - h, rx, ry, sh(col, .12));
  }
  const HOUSE = {
    cottage(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 44;
      return gable(x, y, w, d, h, 34, o.roof, o.wall, { chimney: true, emblem: o.sym }) + door(y + d, x + w / 2, 0.42, 28, o.fav) + winY(y + d, x + 0.3, x + 0.8, 16, 32) + winY(y + d, x + w - 0.8, x + w - 0.3, 16, 32) + winX(x + w, y + 0.4, y + 0.95, 16, 32) + flowerbox(x + 0.3, x + 0.8, y + d, o.flower) + flowerbox(x + w - 0.8, x + w - 0.3, y + d, o.flower);
    },
    shop(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 46;
      let s = gable(x, y, w, d, h, 30, o.roof, o.wall, { chimney: o.sym === 'bread' || o.sym === 'chefhat', emblem: o.sym });
      s += door(y + d, x + w * 0.72, 0.42, 30, sh(o.roof, -.2)) + winY(y + d, x + 0.25, x + 1.45, 8, 32, '#d8f0f7') + winX(x + w, y + 0.4, y + 1.1, 16, 34);
      // 줄무늬 차양
      const Y = y + d, z1 = 38, z2 = 28;
      for (let i = 0; i < 6; i++) { const a = x + 0.1 + i * 0.4, b = a + 0.4; s += pg([[a, Y, z1], [b, Y, z1], [b, Y + 0.45, z2], [a, Y + 0.45, z2]], i % 2 ? '#fff' : o.roof); }
      return s;
    },
    studio(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 46;
      let s = gable(x, y, w, d, h, 36, o.roof, o.wall, { emblem: o.sym });
      s += pg([[x + 0.5, y + d * 0.55, h + 36 * 0.9 - 30], [x + 1.6, y + d * 0.55, h + 36 * 0.9 - 30], [x + 1.6, y + d * 0.92, h + 4], [x + 0.5, y + d * 0.92, h + 4]], '#cfeaf5');
      s += door(y + d, x + w * 0.7, 0.42, 28, o.fav) + winY(y + d, x + 0.25, x + 1.3, 10, 34, '#d8f0f7') + winX(x + w, y + 0.4, y + 1.1, 14, 34);
      return s;
    },
    school(o) {
      const x = 1.0, y = 1.3, w = 3.0, d = 2.3, h = 44;
      let s = gable(x, y, w, d, h, 30, o.roof, o.wall, {});
      s += door(y + d, x + w / 2, 0.5, 30, '#8a5a35');
      [0.25, 0.75, 2.05, 2.55].forEach(a => { s += winY(y + d, x + a, x + a + 0.38, 16, 32); });
      s += winX(x + w, y + 0.5, y + 1.0, 16, 32);
      // 종탑
      const bxx = x + w / 2 - 0.25, byy = y + d / 2 - 0.25;
      s += bx(bxx, byy, h + 26, 0.5, 0.5, 26, o.wall);
      const t = lp(bxx + 0.25, byy + 0.25, h + 76);
      const a = lp(bxx - 0.05, byy + 0.55, h + 52), b = lp(bxx + 0.55, byy + 0.55, h + 52), cc = lp(bxx + 0.55, byy - 0.05, h + 52);
      s += sp([[t[0], t[1]], [a[0], a[1]], [b[0], b[1]]], o.roof) + sp([[t[0], t[1]], [b[0], b[1]], [cc[0], cc[1]]], sh(o.roof, -.2));
      const q = lp(bxx + 0.25, byy + 0.5, h + 40); s += emblem(q[0] - 4, q[1], o.sym, 10);
      return s;
    },
    barn(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 40;
      let s = gable(x, y, w, d, h, 40, o.roof, o.wall, { emblem: o.sym });
      const Y = y + d, xm = x + w / 2;
      s += pg([[xm - 0.45, Y, 0], [xm + 0.45, Y, 0], [xm + 0.45, Y, 32], [xm - 0.45, Y, 32]], '#fff');
      s += pg([[xm - 0.38, Y, 0], [xm + 0.38, Y, 0], [xm + 0.38, Y, 28], [xm - 0.38, Y, 28]], sh(o.wall, -.1));
      s += `<line ${seg([xm - 0.38, Y, 0], [xm + 0.38, Y, 28])} stroke="#fff" stroke-width="3"/><line ${seg([xm + 0.38, Y, 0], [xm - 0.38, Y, 28])} stroke="#fff" stroke-width="3"/>`;
      s += winX(x + w, y + 0.5, y + 1.1, 14, 30, '#f6e7b8');
      return s;
    },
    hospital(o) {
      const x = 1.1, y = 1.2, w = 2.8, d = 2.6, h = 58;
      let s = walls(x, y, w, d, h, o.wall);
      s += pgn([[x, y + d, h - 10], [x + w, y + d, h - 10], [x + w, y + d, h - 4], [x, y + d, h - 4]], o.roof) + pgn([[x + w, y, h - 10], [x + w, y + d, h - 10], [x + w, y + d, h - 4], [x + w, y, h - 4]], sh(o.roof, -.15));
      s += flatTop(x, y, w, d, h, o.wall, o.wall);
      s += door(y + d, x + w / 2, 0.6, 26, '#cfeaf5');
      s += pg([[x + w / 2 - 0.5, y + d + 0.3, 28], [x + w / 2 + 0.5, y + d + 0.3, 28], [x + w / 2 + 0.5, y + d, 30], [x + w / 2 - 0.5, y + d, 30]], o.roof);
      [0.25, 2.1].forEach(a => { s += winY(y + d, x + a, x + a + 0.45, 12, 26); s += winY(y + d, x + a, x + a + 0.45, 32, 44); });
      [0.3, 1.0, 1.7].forEach(a => { s += winX(x + w, y + a, y + a + 0.45, 32, 44); s += winX(x + w, y + a, y + a + 0.45, 12, 26); });
      // 옥상 간판
      const q = lp(x + w / 2, y + d / 2, h + 6);
      s += Ln(q[0] - 10, q[1], q[0] - 10, q[1] - 22, INK, 2) + Ln(q[0] + 10, q[1], q[0] + 10, q[1] - 22, INK, 2) + emblem(q[0], q[1] - 32, o.sym, 17);
      return s;
    },
    lab(o) {
      const x = 1.1, y = 1.3, w = 2.8, d = 2.4, h = 50;
      let s = walls(x, y, w, d, h, o.wall);
      s += pgn([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, 6], [x, y + d, 6]], o.roof) + pgn([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, 6], [x + w, y, 6]], sh(o.roof, -.15));
      s += flatTop(x, y, w, d, h, o.wall, o.roof);
      s += door(y + d, x + 0.6, 0.45, 28, o.roof);
      s += pg([[x + 1.2, y + d, 14], [x + 2.6, y + d, 14], [x + 2.6, y + d, 40], [x + 1.2, y + d, 40]], '#9fd8f2') + pgn([[x + 1.4, y + d, 18], [x + 1.6, y + d, 18], [x + 1.9, y + d, 36], [x + 1.7, y + d, 36]], '#fff', 'opacity=".6"');
      s += winX(x + w, y + 0.4, y + 1.0, 18, 38) + winX(x + w, y + 1.3, y + 1.9, 18, 38);
      const q = lp(x + 0.8, y + 0.8, h + 6); s += G(q[0], q[1], .9, SP.dish({}));
      const e = lp(x + w - 0.6, y + d - 0.4, h + 6); s += Ln(e[0], e[1], e[0], e[1] - 24, INK, 2) + emblem(e[0], e[1] - 34, o.sym, 14);
      return s;
    },
    dome(o) {
      let s = bx(2.6, 1.0, 0, 1.4, 1.2, 30, o.wall) + door(2.2, 3.3, 0.36, 22, o.fav);
      s += cylinder(2.2, 2.3, 1.05, 0, 40, o.wall);
      const c0 = lp(2.2, 2.3, 40), rx = 1.05 * HW * 1.414, ry = 1.05 * HH * 1.414;
      s += `<path d="M${f1(c0[0] - rx)},${f1(c0[1])} a${f1(rx)},${f1(rx * .9)} 0 0 1 ${f1(2 * rx)},0 a${f1(rx)},${f1(ry)} 0 0 1 ${f1(-2 * rx)},0z" fill="${o.roof}" ${SW}/>`;
      s += `<path d="M${f1(c0[0] - 4)},${f1(c0[1] - rx * .86)} h8 v${f1(rx * .86 - 2)} h-8z" fill="#2b2f4a" ${SW}/>`;
      s += `<g transform="rotate(-30 ${f1(c0[0])} ${f1(c0[1] - 30)})">${R(c0[0] - 4, c0[1] - 54, 8, 26, '#d6dde4', 2)}</g>`;
      const dq = lp(2.2, 3.35, 0); s += Pa(`M${f1(dq[0] - 6)},${f1(dq[1] - 2)} v-16 a6,6 0 0 1 12,0 v16z`, o.fav);
      s += emblem(c0[0] - 30, c0[1] + 2, o.sym, 12);
      return s;
    },
    tower(o) {
      let s = bx(2.6, 1.6, 0, 1.2, 1.2, 28, o.wall) + gable(2.6, 1.6, 1.2, 1.2, 28, 18, o.roof, o.wall, {});
      s += cylinder(2.0, 2.2, 0.85, 0, 86, o.wall);
      const c0 = lp(2.0, 2.2, 86), rx = 0.85 * HW * 1.414 + 6;
      s += `<path d="M${f1(c0[0] - rx)},${f1(c0[1])} L${f1(c0[0])},${f1(c0[1] - 60)} L${f1(c0[0] + rx)},${f1(c0[1])} a${f1(rx)},${f1(rx / 2)} 0 0 1 ${f1(-2 * rx)},0z" fill="${o.roof}" ${SW}/>`;
      const w1 = lp(2.0, 3.0, 50); s += R(w1[0] - 6, w1[1] - 12, 12, 16, '#f6e7b8', 6);
      const w2 = lp(2.0, 3.0, 20); s += Pa(`M${f1(w2[0] - 7)},${f1(w2[1] + 20)} v-16 a7,7 0 0 1 14,0 v16z`, o.fav);
      s += emblem(c0[0], c0[1] - 22, o.sym, 11);
      return s;
    },
    stage(o) {
      const x = 0.9, y = 1.3, w = 3.2;
      let s = pg([[x, y + 0.2, 0], [x + w, y + 0.2, 0], [x + w, y + 0.2, 74], [x, y + 0.2, 74]], o.wall);
      s += pg([[x + w, y - 0.1, 0], [x + w, y + 0.2, 0], [x + w, y + 0.2, 74], [x + w, y - 0.1, 74]], sh(o.wall, -.2));
      s += pg([[x - 0.1, y + 0.2, 74], [x + w + 0.1, y + 0.2, 74], [x + w + 0.1, y + 0.2, 90], [x - 0.1, y + 0.2, 90]], o.roof);
      const q = lp(x + w / 2, y + 0.2, 82); s += emblem(q[0], q[1], o.sym, 14);
      // 커튼
      s += pg([[x + 0.1, y + 0.22, 8], [x + 0.75, y + 0.22, 8], [x + 0.45, y + 0.22, 40], [x + 0.75, y + 0.22, 72], [x + 0.1, y + 0.22, 72]], '#d43d3d');
      s += pg([[x + w - 0.75, y + 0.22, 8], [x + w - 0.1, y + 0.22, 8], [x + w - 0.1, y + 0.22, 72], [x + w - 0.75, y + 0.22, 72], [x + w - 0.45, y + 0.22, 40]], '#d43d3d');
      s += bx(x, y + 0.2, 0, w, 2.1, 10, '#b9875a');
      [0.5, 1.6, 2.7].forEach((a, i) => { const t = lp(x + a, y + 0.6, 10); s += `<circle class="twinkle" style="animation-delay:${i * .3}s" cx="${f1(t[0])}" cy="${f1(t[1] - 52)}" r="3" fill="#fff3a0"/>`; });
      const m = lp(x + w / 2, y + 1.3, 10); s += G(m[0], m[1], 1, SP.mic({}));
      return s;
    },
    gym(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.2, h = 40;
      let s = walls(x, y, w, d, h, o.wall) + flatTop(x, y, w, d, h, o.wall, o.roof);
      s += pgn([[x, y + d, 14], [x + w, y + d, 14], [x + w, y + d, 20], [x, y + d, 20]], o.roof);
      s += door(y + d, x + 0.6, 0.5, 26, '#cfeaf5') + winY(y + d, x + 1.3, x + 2.3, 22, 34) + winX(x + w, y + 0.4, y + 1.6, 22, 34);
      const q = lp(x + w / 2, y + d / 2, h + 6);
      s += R(q[0] - 30, q[1] - 34, 60, 26, '#2b2b2b', 3) + `<text x="${f1(q[0])}" y="${f1(q[1] - 16)}" font-size="13" text-anchor="middle" fill="#ffd23f" font-family="monospace" font-weight="700">3:2</text>` + Ln(q[0] - 20, q[1] - 8, q[0] - 20, q[1], INK, 2) + Ln(q[0] + 20, q[1] - 8, q[0] + 20, q[1], INK, 2);
      s += emblem(q[0] + 44, q[1] - 6, o.sym, 12);
      return s;
    },
    greenhouse(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 34;
      let s = '';
      s += `<g opacity=".95">` + gable(x, y, w, d, h, 26, '#cdebd6', '#dff3e6', {}) + `</g>`;
      [0.5, 1.3, 2.1].forEach(a => { const q = lp(x + a, y + d - 0.6, 0); s += G(q[0], q[1], .7, blob([[0, -12, 8], [-7, -7, 6], [7, -7, 6]], '#6aa84f')) + Cn(q[0] - 3, q[1] - 14, 2.5, o.flower, SW) + Cn(q[0] + 4, q[1] - 10, 2.5, '#fff', SW); });
      for (let i = 1; i < 6; i++) s += `<line ${seg([x + i * w / 6, y + d, 0], [x + i * w / 6, y + d, h])} stroke="${INK}" stroke-width="1"/>`;
      s += door(y + d, x + w * 0.5, 0.42, 26, '#bfe3ef');
      const q = lp(x + w, y + d / 2, h + 14); s += emblem(q[0], q[1], o.sym, 12);
      return s;
    },
    station(o) {
      const x = 1.0, y = 1.2, w = 3.0, d = 2.6, h = 50;
      let s = bx(x + 0.2, y + 0.1, 0, 0.7, 0.7, 92, sh(o.wall, -.05));
      s += walls(x, y, w, d, h, o.wall) + flatTop(x, y, w, d, h, o.wall, o.roof);
      s += pgn([[x, y + d, h - 12], [x + w, y + d, h - 12], [x + w, y + d, h - 4], [x, y + d, h - 4]], o.roof);
      // 차고 문
      [0.25, 1.4].forEach(a => { s += pg([[x + a, y + d, 0], [x + a + 0.95, y + d, 0], [x + a + 0.95, y + d, 32], [x + a, y + d, 32]], '#d6dde4'); for (let k = 1; k < 5; k++) s += `<line ${seg([x + a, y + d, k * 6.4], [x + a + 0.95, y + d, k * 6.4])} stroke="${INK}" stroke-width=".8"/>`; });
      s += door(y + d, x + 2.7, 0.34, 26, o.roof);
      s += winX(x + w, y + 0.5, y + 1.2, 16, 34) + winX(x + w, y + 1.5, y + 2.2, 16, 34);
      const q = lp(x + w / 2 + 0.4, y + d / 2, h + 6); s += R(q[0] - 7, q[1] - 10, 14, 10, '#e5484d', 3, 'class="blink"');
      const e = lp(x + w, y + d, h - 26); s += emblem(e[0] - 26, e[1] - 10, o.sym, 13);
      return s;
    },
    court(o) {
      const x = 1.1, y = 1.2, w = 2.8, d = 2.2, h = 46;
      let s = gable(x, y, w, d + 0.5, h, 20, o.roof, o.wall, { emblem: o.sym });
      s += bx(x - 0.1, y + d + 0.2, 0, w + 0.2, 0.5, 6, '#e8e2d0');
      [0.3, 1.0, 1.8, 2.5].forEach(a => { const q = lp(x + a, y + d + 0.45, 6); s += R(q[0] - 4, q[1] - h + 6, 8, h - 6, '#f6f3ea'); });
      s += door(y + d + 0.5, x + w / 2, 0.36, 26, '#8a5a35');
      return s;
    },
    hangar(o) {
      const x = 1.0, y = 1.2, w = 3.0, d = 2.6, r = d / 2, hz = 56;
      let s = '';
      const pts2 = []; for (let i = 0; i <= 10; i++) { const t = Math.PI * i / 10; pts2.push([y + r + Math.cos(t) * r, Math.sin(t) * hz]); }
      for (let i = 10; i > 0; i--) { const a = pts2[i], b = pts2[i - 1]; s += pg([[x, a[0], a[1]], [x + w, a[0], a[1]], [x + w, b[0], b[1]], [x, b[0], b[1]]], i % 2 ? o.roof : sh(o.roof, -.08)); }
      s += pg(pts2.map(p => [x + w, p[0], p[1]]), o.wall);
      s += pg([[x + w, y + 0.5, 0], [x + w, y + d - 0.5, 0], [x + w, y + d - 0.5, 36], [x + w, y + 0.5, 36]], '#d6dde4');
      for (let k = 1; k < 6; k++) s += `<line ${seg([x + w, y + 0.5, k * 6], [x + w, y + d - 0.5, k * 6])} stroke="${INK}" stroke-width=".8"/>`;
      const q = lp(x + w, y + r, 46); s += emblem(q[0], q[1], o.sym, 11);
      return s;
    },
    flat(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 52;
      let s = walls(x, y, w, d, h, o.wall) + flatTop(x, y, w, d, h, o.wall, o.roof);
      s += pg([[x + 0.2, y + d, 10], [x + 1.8, y + d, 10], [x + 1.8, y + d, 44], [x + 0.2, y + d, 44]], '#9fd8f2') + door(y + d, x + 2.2, 0.42, 28, o.roof) + winX(x + w, y + 0.4, y + 1.0, 20, 42) + winX(x + w, y + 1.3, y + 1.9, 20, 42);
      const q = lp(x + w / 2, y + d / 2, h + 6);
      s += Ln(q[0] - 18, q[1], q[0] - 18, q[1] - 14, INK, 2) + Ln(q[0] + 18, q[1], q[0] + 18, q[1] - 14, INK, 2) + R(q[0] - 30, q[1] - 40, 60, 28, o.roof, 4) + G(q[0], q[1] - 26, 1, `<rect x="-12" y="-9" width="24" height="18" rx="4" fill="#fff8e6" ${SW}/>` + A.sym(o.sym, .8));
      return s;
    },
  };
  function flowerbox(x1, x2, Y, col) {
    let s = pg([[x1 - 0.04, Y, 12], [x2 + 0.04, Y, 12], [x2 + 0.04, Y + 0.1, 12], [x2 + 0.04, Y + 0.1, 7], [x1 - 0.04, Y + 0.1, 7], [x1 - 0.04, Y, 7]], '#a8743f');
    for (let i = 0; i < 4; i++) { const q = lp(x1 + (x2 - x1) * (i + 0.5) / 4, Y + 0.05, 14); s += Cn(q[0], q[1], 2.6, i % 2 ? col : '#7cc26a', `stroke="${INK}" stroke-width=".7"`); }
    return s;
  }
  A.house = function (job, fav, flower) {
    const st = HOUSE[job.style] ? job.style : 'cottage';
    return HOUSE[st]({ wall: job.wall, roof: job.roof, sym: job.sym, fav, flower: flower || fav });
  };

  /* ---------- 공사 중 집 (아직 정원을 고르는 중) ---------- */
  function construction() {
    let s = '';
    s += bx(1.3, 1.4, 0, 2.4, 2.2, 6, '#c9b48a');
    [[1.4, 1.5], [3.5, 1.5], [3.5, 3.4], [1.4, 3.4]].forEach(([x, y]) => { const q = lp(x, y, 6); s += R(q[0] - 1.5, q[1] - 46, 3, 46, '#d6a85a'); });
    [20, 40].forEach(z => { s += `<line ${seg([1.4, 3.4, z + 6], [3.5, 3.4, z + 6])} stroke="#d6a85a" stroke-width="3"/><line ${seg([3.5, 1.5, z + 6], [3.5, 3.4, z + 6])} stroke="#d6a85a" stroke-width="3"/>`; });
    const q = lp(4.3, 4.3, 0); s += G(q[0], q[1], 1, SP.cone({})) + G(q[0] - 30, q[1] + 4, 1, SP.cone({}));
    const c = lp(2.5, 2.5, 6); s += G(c[0], c[1], .8, SP.crane({}));
    return s;
  }

  /* ---------- 정원 설계 ---------- */
  const PATH = [[2, 4], [2, 5], [3, 5], [3, 6], [4, 6], [5, 6], [5, 7], [6, 7], [7, 7], [7, 8], [8, 8], [8, 9], [9, 9]];
  const BASE_GRASS = '#8fbf5a';
  const DEFAULT_TREES = ['#6aa84f', '#7fb85a', '#5a9a4a'];

  function plan(ans, seed) {
    ans = ans || {};
    const r = rng(seed + '|garden');
    const D = window.D;
    const traits = (ans.traits || []).map(id => D.traits.find(t => t.id === id)).filter(Boolean);
    const favObj = D.colors.find(c => c.id === ans.color);
    const fav = favObj ? favObj.hex : '#f28bb6';
    let grass = BASE_GRASS;
    traits.forEach(t => { grass = sh(grass, t.grass); });
    if (traits.some(t => t.id === 'calm')) grass = '#7fb65e';
    const treeSets = traits.length ? traits.map(t => ({ shape: t.shape, cols: t.trees })) : [{ shape: 'round', cols: DEFAULT_TREES }];
    const flowerCols = traits.length ? [...new Set(traits.flatMap(t => t.flowers).concat([fav]))] : ['#fff', '#ffd23f', fav];
    const job = D.job(ans);
    const occ = Array.from({ length: N }, () => Array(N).fill(0));
    const items = []; // {x,y,svg,d}
    const ground = []; // 바닥 위에 깔리는 것
    const tileType = {}; // 'path' | 'water' | 'sand'
    const used = []; // 무엇이 놓였는지 (설명용)
    PATH.forEach(([i, j]) => { tileType[i + ',' + j] = 'path'; occ[i][j] = 2; });
    // 집 자리
    for (let i = 1; i <= 3; i++) for (let j = 1; j <= 3; j++) occ[i][j] = 1;
    const free = (i, j, w = 1, h = 1) => { for (let a = i; a < i + w; a++) for (let b = j; b < j + h; b++) { if (a < 0 || b < 0 || a >= N || b >= N || occ[a][b]) return false; } return true; };
    const take = (i, j, w = 1, h = 1) => { for (let a = i; a < i + w; a++) for (let b = j; b < j + h; b++) occ[a][b] = 1; };
    function spot(prefs, w = 1, h = 1) {
      for (const [i, j] of prefs) if (free(i, j, w, h)) { take(i, j, w, h); return [i, j]; }
      const [pi, pj] = prefs[0] || [5, 5];
      let best = null, bd = 1e9;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (free(i, j, w, h)) { const dd = (i - pi) ** 2 + (j - pj) ** 2 + r() * 0.5; if (dd < bd) { bd = dd; best = [i, j]; } }
      if (best) take(best[0], best[1], w, h);
      return best;
    }
    const ctx = { fav, grass, tree0: treeSets[0].cols[0], roof: job ? job.roof : '#5aa469', sym: job ? job.sym : 'star', flower: flowerCols[0] };
    function put(name, prefs, w = 1, h = 1, scale, label) {
      if (scale == null) scale = (w > 1 || name === 'hill' || name === 'jobsign') ? 1.15 : 1.3;
      if (!SP[name]) return null;
      const s = spot(prefs, w, h); if (!s) return null;
      const cx = s[0] + w / 2, cy = s[1] + h / 2, q = lp(cx, cy);
      items.push({ d: cx + cy, svg: G(q[0], q[1], scale, `<g data-k="${name}">${SP[name](ctx)}</g>`) });
      if (label) used.push(label);
      return s;
    }

    // 3. 장소 → 지형 (왼쪽 모서리)
    const place = ans.place;
    if (place === 'sea') {
      [[0, 7], [0, 8], [0, 9], [1, 8], [1, 9], [2, 9]].forEach(([i, j]) => { tileType[i + ',' + j] = 'water'; occ[i][j] = 1; });
      [[1, 7], [2, 8], [3, 9], [0, 6], [1, 6], [2, 7], [3, 8]].forEach(([i, j]) => { if (!occ[i][j]) { tileType[i + ',' + j] = 'sand'; } });
      put('beachumbrella', [[2, 7], [1, 6]]);
    } else if (place === 'river') {
      [[0, 7], [1, 7], [0, 8], [1, 8], [2, 8], [1, 9]].forEach(([i, j]) => { tileType[i + ',' + j] = 'water'; occ[i][j] = 1; });
      put('bench', [[2, 7], [3, 8]]);
    } else if (place === 'mountain') put('hill', [[0, 7], [1, 7]], 2, 2);
    else if (place === 'playground') { put('slide', [[1, 7], [1, 8]]); put('swing', [[0, 8], [2, 8]]); }
    else if (place === 'library') put('kiosk', [[1, 7], [1, 8]]);
    else if (place === 'home') { put('hammock', [[1, 7], [1, 8]]); put('lamp', [[0, 9], [3, 9]]); }
    else if (place === 'park') { put('bench', [[1, 7]]); put('lamp', [[0, 8]]); put('lamp', [[3, 8], [2, 9]]); }
    else if (place === 'camping') { put('tent', [[1, 7], [0, 7]]); put('campfire', [[2, 8], [1, 9]]); }
    else if (place === 'cafe') put('parasol', [[1, 7], [1, 8]]);
    else if (place === 'space') { put('telescope', [[1, 7]]); put('lamp', [[0, 8]]); }
    else if (place === 'school') put('flagpole', [[1, 7], [0, 8]]);
    if (place) used.push(((D.places.find(p => p.id === place) || {}).item) || '');

    // 5. 직업 → 집 + 간판 + 도구
    if (job) {
      items.push({ d: 5.2, svg: `<g data-k="house-${job.id}-${fav}">${A.house(job, fav, flowerCols[0])}</g>` });
      put('jobsign', [[3, 4], [4, 4]]);
      put('mailbox', [[1, 4], [0, 4]]);
      const jslots = [[4, 1], [4, 3], [0, 5], [5, 1], [4, 0], [1, 5], [6, 4]];
      job.props.forEach((p, k) => put(p, jslots.slice(k).concat(jslots.slice(0, k))));
      used.push(...job.items);
    } else {
      items.push({ d: 5.2, svg: `<g>${construction()}</g>` });
    }

    // 2. 가치 → 한가운데 상징물
    (ans.values || []).forEach((id, k) => {
      const v = D.values.find(x => x.id === id); if (!v) return;
      const big = ['familytree', 'fountain', 'friendbench', 'recycle'].includes(v.prop);
      put(v.prop, k === 0 ? [[6, 2], [6, 3], [5, 2]] : [[3, 7], [2, 6], [7, 4]], big ? 2 : 1, big ? 2 : 1, 1, v.item);
    });

    // 1. 좋아하는 것 → 소품
    const likeSlots = [[8, 2], [7, 5], [5, 4], [8, 5], [6, 8], [4, 8], [9, 3], [8, 0], [5, 9]];
    (ans.likes || []).forEach((id, k) => { const l = D.likes.find(x => x.id === id); if (l) put(l.prop, likeSlots.slice(k * 2).concat(likeSlots), 1, 1, 1, l.item); });
    // 3-2. 물건 → 소품
    const thingSlots = [[6, 9], [9, 6], [4, 7], [8, 6], [9, 4], [3, 9]];
    (ans.things || []).forEach((id, k) => { const t = D.things.find(x => x.id === id); if (t) put(t.prop, thingSlots.slice(k * 2).concat(thingSlots), 1, 1, 1, t.label); });

    // 4. 성격 → 나무 (뒤쪽 가장자리와 빈 곳)
    const treeSlots = [[0, 0], [0, 2], [2, 0], [0, 4], [4, 0], [6, 0], [0, 6], [9, 0], [0, 9], [8, 1], [7, 0], [5, 0], [1, 0], [0, 1], [0, 3], [3, 0], [9, 1]];
    let nTrees = 8 + (place === 'forest' ? 6 : 0) + (traits.some(t => t.id === 'calm' || t.id === 'gentle') ? 2 : 0);
    let ti = 0;
    for (const [i, j] of treeSlots) {
      if (ti >= nTrees) break;
      if (!free(i, j)) continue;
      take(i, j);
      const set = treeSets[ti % treeSets.length], col = set.cols[Math.floor(r() * set.cols.length)];
      const q = lp(i + 0.5 + (r() - .5) * .3, j + 0.5 + (r() - .5) * .3);
      items.push({ d: i + j + 1, svg: G(q[0], q[1], 1.15 + r() * 0.4, `<g data-k="t-${set.shape}-${col}-${i}-${j}">${tree(set.shape, col, 1)}</g>`) });
      ti++;
    }
    if (place === 'forest') {
      for (let n = 0; n < 7; n++) {
        const s = spot([[1 + Math.floor(r() * 3), 6 + Math.floor(r() * 4)]]); if (!s) break;
        const set = treeSets[n % treeSets.length], col = set.cols[n % set.cols.length];
        const q = lp(s[0] + 0.5, s[1] + 0.5); items.push({ d: s[0] + s[1] + 1, svg: G(q[0], q[1], 0.8 + r() * 0.3, tree(n % 2 ? 'pine' : set.shape, n % 2 ? '#3f7d6e' : col, 1)) });
      }
    }
    // 꼼꼼해요 → 앞쪽 가장자리에 다듬은 울타리
    const neat = traits.some(t => t.id === 'neat');
    // 덤불, 꽃, 풀
    const bushCol = sh(grass, -.22);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (occ[i][j]) continue;
      const front = i === N - 1 || j === N - 1;
      const q = lp(i + 0.5, j + 0.5);
      const roll = r();
      if (front && neat) { items.push({ d: i + j + .5, svg: G(q[0], q[1], 1, shadow(14, 6) + blob([[0, -10, 10]], sh(grass, -.22))) }); continue; }
      if (roll < 0.16) items.push({ d: i + j + .5, svg: G(q[0], q[1], 0.8 + r() * 0.4, bush(r() < .5 ? bushCol : sh(bushCol, .08))) });
      else if (roll < 0.62) {
        let f = '';
        const n = 3 + Math.floor(r() * 5);
        for (let k = 0; k < n; k++) f += flowerAt((r() - .5) * 34, (r() - .5) * 14, flowerCols[Math.floor(r() * flowerCols.length)]);
        items.push({ d: i + j + .4, svg: G(q[0], q[1], 1, f) });
      } else if (roll < 0.7) items.push({ d: i + j + .4, svg: G(q[0], q[1], 0.7 + r() * .5, rock()) });
    }

    // 분위기 (움직이는 것)
    const amb = traits.map(t => t.ambient);
    return { items, ground, tileType, grass, fav, flowerCols, amb, used: used.filter(Boolean), job, r };
  }

  /* ---------- 섬(땅) 그리기 ---------- */
  function island(grass, tileType, r, opts = {}) {
    const Dp = opts.depth || 34;
    let s = '';
    const soil = '#7a5638', soilL = '#8f6845';
    // 옆면
    s += pg([[0, N, 0], [N, N, 0], [N, N, -Dp], [0, N, -Dp]], soilL);
    s += pg([[N, 0, 0], [N, N, 0], [N, N, -Dp], [N, 0, -Dp]], soil);
    if (!opts.lite) {
      for (let k = 0; k < 14; k++) { const t = r() * N; const z = -6 - r() * (Dp - 12); const q = k % 2 ? lp(t, N, z) : lp(N, t, z); s += En(q[0], q[1], 3 + r() * 3, 2 + r() * 1.5, '#a58a6a', `stroke="${INK}" stroke-width=".8"`); }
      s += `<path d="M${P(0, N, -Dp * .55)} ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => 'L' + P(t, N, -Dp * .55 + (t % 2 ? 3 : -2))).join(' ')} ${[9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(t => 'L' + P(N, t, -Dp * .55 + (t % 2 ? 3 : -2))).join(' ')}" fill="none" stroke="${sh(soil, -.25)}" stroke-width="1.2"/>`;
    }
    // 잔디 가장자리 물결
    const lip = sh(grass, -.18);
    let l = '';
    for (let t = 0.25; t < N; t += 0.5) { const a = lp(t, N, -2), b = lp(N, t, -2); l += Cn(a[0], a[1], 6.2, lip) + Cn(b[0], b[1], 6.2, lip); }
    s += `<g stroke="${INK}" stroke-width="1.1">${l}</g>`;
    // 윗면
    s += pg([[0, 0, 0], [N, 0, 0], [N, N, 0], [0, N, 0]], grass);
    let tiles = '';
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const tt = tileType[i + ',' + j];
      const quad = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      if (tt === 'path') tiles += pgn(quad.map(([a, b]) => [a + (a > i ? -.04 : .04), b + (b > j ? -.04 : .04)]), '#ead6a6', 'stroke="#c9ae78" stroke-width="1.2"');
      else if (tt === 'water') tiles += pgn(quad, '#6ec6f0', 'stroke="#55acd6" stroke-width="1"');
      else if (tt === 'sand') tiles += pgn(quad, '#f3e2b5', 'stroke="#dcc48c" stroke-width="1"');
      else if (!opts.lite) { const v = r(); if (v < 0.35) tiles += pgn(quad, sh(grass, v < 0.17 ? .07 : -.05)); }
    }
    s += tiles;
    // 바둑판 선
    let gl = '';
    for (let k = 1; k < N; k++) gl += `<line ${seg([k, 0, 0], [k, N, 0])}/><line ${seg([0, k, 0], [N, k, 0])}/>`;
    s += `<g stroke="#2f4a1a" stroke-width="1" opacity=".13">${gl}</g>`;
    if (!opts.lite) {
      // 오솔길 위 돌멩이 & 물 물결
      for (const key in tileType) {
        const [i, j] = key.split(',').map(Number), q = lp(i + 0.5, j + 0.5);
        if (tileType[key] === 'path') s += En(q[0] - 6 + r() * 12, q[1] - 2 + r() * 4, 2.5, 1.5, '#d2b98a');
        if (tileType[key] === 'water') s += `<path class="wave" d="M${f1(q[0] - 10)},${f1(q[1])} q5,-3 10,0 t10,0" fill="none" stroke="#e8f8ff" stroke-width="1.5"/>`;
      }
      for (let k = 0; k < 40; k++) { const i = Math.floor(r() * N), j = Math.floor(r() * N); if (tileType[i + ',' + j]) continue; const q = lp(i + r(), j + r()); s += tuft(q[0], q[1], sh(grass, -.3)); }
      // 물 가장자리 연잎
      for (const key in tileType) if (tileType[key] === 'water' && r() < .4) { const [i, j] = key.split(',').map(Number), q = lp(i + 0.3 + r() * .4, j + 0.3 + r() * .4); s += En(q[0], q[1], 5, 2.6, '#7cc26a', `stroke="${INK}" stroke-width=".8"`); }
    }
    return s;
  }

  function ambient(kinds, r) {
    let s = '';
    const uniq = [...new Set(kinds)];
    uniq.forEach(k => {
      for (let n = 0; n < 5; n++) {
        const x = -260 + r() * 520, y = -60 + r() * 260, dl = (r() * 6).toFixed(1);
        const at = (cls, inner, dy = 0) => `<g transform="translate(${f1(x)},${f1(y + dy)})"><g class="amb ${cls}" style="animation-delay:-${dl}s">${inner}</g></g>`;
        if (k === 'butterfly') s += at('fly', `<g class="flap"><path d="M0,0 C-7,-8 -9,2 0,1 C9,2 7,-8 0,0z" fill="${['#ffd23f', '#ff9ec4', '#fff'][n % 3]}" stroke="${INK}" stroke-width=".8"/></g>`);
        if (k === 'firefly') s += at('glowdot', `<circle r="2.6" fill="#fff59a"/>`);
        if (k === 'petal') s += at('fall', `<ellipse rx="3" ry="2" fill="#ffc2d6" stroke="${INK}" stroke-width=".5"/>`, -120);
        if (k === 'leaf') s += at('fall', `<path d="M0,0 q4,-5 8,0 q-4,5 -8,0z" fill="#f2a03d" stroke="${INK}" stroke-width=".5"/>`, -120);
        if (k === 'sparkle') s += at('twinkle', sp(star5(0, 0, 5, 1.8), '#fff7b0'));
        if (k === 'bubble') s += at('rise', `<circle r="${f1(3 + r() * 4)}" fill="#e8f8ff" fill-opacity=".5" stroke="#9fd3f0" stroke-width="1"/>`, 60);
        if (k === 'bird' && n < 3) s += at('glide', `<path d="M-7,0 q3,-4 7,0 q4,-4 7,0" fill="none" stroke="${INK}" stroke-width="1.6"/>`, -110);
      }
    });
    return `<g class="ambient" pointer-events="none">${s}</g>`;
  }

  // 정원 하나의 <g> (원점은 섬 꼭대기 모서리)
  A.gardenGroup = function (ans, seed, opts = {}) {
    const p = plan(ans, seed);
    const r = rng(seed + '|island');
    let s = island(p.grass, p.tileType, r, opts);
    p.items.sort((a, b) => a.d - b.d);
    s += p.items.map(it => it.svg).join('');
    if (!opts.lite && !opts.noAmbient) s += ambient(p.amb, r);
    return { svg: s, plan: p };
  };
  A.garden = function (ans, seed, opts = {}) {
    const g = A.gardenGroup(ans, seed, opts);
    const vb = opts.viewBox || '-336 -118 672 486';
    return { svg: `<svg class="garden-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(opts.label || '정원')}">${g.svg}</svg>`, plan: g.plan };
  };
  A.used = function (ans, seed) { return plan(ans, seed).used; };

  /* ---------- 마을 ---------- */
  const ROAD = 3, S = N + ROAD, MARGIN = 5;
  A.villageLayout = function (count) {
    let k = 3; while (k * k - 1 < count) k++;
    const c = Math.floor(k / 2);
    const cells = [];
    for (let bi = 0; bi < k; bi++) for (let bj = 0; bj < k; bj++) if (!(bi === c && bj === c)) cells.push({ bi, bj, dist: Math.hypot(bi - c, bj - c), ang: Math.atan2(bj - c, bi - c) });
    cells.sort((a, b) => a.dist - b.dist || a.ang - b.ang);
    return { k, c, cells };
  };
  A.village = function (gardens, opts = {}) {
    const L = A.villageLayout(gardens.length);
    const { k, c } = L;
    const span = k * S - ROAD;
    const r = rng('village|' + (opts.seed || ''));
    const lots = [];
    const ents = [];
    let ground = '';
    const lo = -MARGIN, hi = span + MARGIN;
    // 바닥: 숲 잔디 → 길
    ground += pg([[lo, lo, 0], [hi, lo, 0], [hi, hi, 0], [lo, hi, 0]], '#7fb65e');
    ground += pg([[lo, hi, 0], [hi, hi, 0], [hi, hi, -30], [lo, hi, -30]], '#8f6845') + pg([[hi, lo, 0], [hi, hi, 0], [hi, hi, -30], [hi, lo, -30]], '#7a5638');
    ground += pgn([[-1.2, -1.2, 0], [span + 1.2, -1.2, 0], [span + 1.2, span + 1.2, 0], [-1.2, span + 1.2, 0]], '#efe4c8', `stroke="${INK}" stroke-width="1.3"`);
    let gl = '';
    for (let t = -1; t <= span + 1; t += 1) gl += `<line ${seg([t, -1.2, 0], [t, span + 1.2, 0])}/><line ${seg([-1.2, t, 0], [span + 1.2, t, 0])}/>`;
    ground += `<g stroke="#b8a77f" stroke-width="1" opacity=".35">${gl}</g>`;
    // 광장
    const pc = c * S + N / 2;
    const pq = lp(pc, pc);
    const prx = (N / 2 + 0.8) * HW * 1.414, pry = (N / 2 + 0.8) * HH * 1.414;
    ground += En(pq[0], pq[1], prx, pry, '#e6d6ae', `stroke="${INK}" stroke-width="1.5"`) + En(pq[0], pq[1], prx * .72, pry * .72, 'none', `stroke="#c9b27e" stroke-width="2" stroke-dasharray="10 8"`);
    for (let a = 0; a < 12; a++) { const t = a / 12 * Math.PI * 2; ground += En(pq[0] + Math.cos(t) * prx * .86, pq[1] + Math.sin(t) * pry * .86, 9, 4.5, '#d2bf90'); }
    ents.push({ d: pc * 2 - 1, svg: G(pq[0] - 60, pq[1] - 10, 2.2, SP.fountain({ fav: '#6ec6f0' })) });
    ents.push({ d: pc * 2 - 3, svg: G(pq[0] + 90, pq[1] - 40, 2, tree('round', '#6aa84f', 1)) });
    ents.push({ d: pc * 2 + 2, svg: G(pq[0] + 40, pq[1] + 70, 1.6, SP.bench({})) });
    ents.push({ d: pc * 2 + 2, svg: G(pq[0] - 120, pq[1] + 40, 1.6, SP.lamp({})) });
    ents.push({ d: pc * 2 + 3, svg: G(pq[0] + 150, pq[1] + 20, 1.6, SP.lamp({})) });
    // 학급 간판
    const signName = esc(opts.className || '우리 반 마을');
    ents.push({ d: pc * 2 + 4, svg: G(pq[0], pq[1] + 120, 1, R(-4, -70, 8, 70, '#8a5a35') + R(-150, -128, 300, 64, '#f6ecd6', 8) + R(-142, -120, 284, 48, 'none', 5, 'stroke-dasharray="4 4"') + `<text x="0" y="-86" font-size="30" text-anchor="middle" fill="${INK}" font-family="Jua, 'Gowun Dodum', sans-serif">${signName}</text>`) });
    // 길가 가로등과 꽃
    for (let bi = 0; bi <= k; bi++) for (let bj = 0; bj <= k; bj++) {
      const x = bi * S - ROAD / 2, y = bj * S - ROAD / 2;
      if (x < 0 || y < 0 || x > span || y > span) continue;
      const q = lp(x, y);
      ents.push({ d: x + y, svg: G(q[0] + 40, q[1], 1.3, SP.lamp({})) });
    }
    // 집터
    L.cells.forEach((cell, idx) => {
      const ox = cell.bi * S, oy = cell.bj * S;
      const g = gardens[idx];
      const q = lp(ox, oy);
      let inner;
      if (g) {
        if (g.locked) inner = A.gardenGroup(g.answers, g.id, { lite: true, depth: 18 }).svg;
        else inner = A.gardenGroup({}, g.id, { lite: true, depth: 18 }).svg;
      } else {
        inner = emptyLot(r);
      }
      const top = lp(ox + 2.5, oy + 2.5, 150);
      ents.push({ d: ox + oy + N, svg: `<g class="lot${g ? ' has' : ''}" ${g ? `data-id="${esc(g.id)}"` : ''} transform="translate(${f1(q[0])},${f1(q[1])})">${inner}${g ? `<polygon class="hit" points="${pts([[0, 0, 0], [N, 0, 0], [N, N, 0], [0, N, 0]])}" fill="transparent"/>` : ''}</g>` });
      lots.push({ id: g ? g.id : null, x: top[0], y: top[1], cx: lp(ox + N / 2, oy + N / 2)[0], cy: lp(ox + N / 2, oy + N / 2)[1] });
    });
    // 숲 테두리
    const forestCols = ['#5a9a4a', '#6aa84f', '#3f7d6e', '#7fb85a', '#4d8a3c', '#e0b23a', '#d9493a', '#f4a6c0'];
    for (let x = lo + 0.5; x < hi; x += 1.6) for (let y = lo + 0.5; y < hi; y += 1.6) {
      const inside = x > -2 && y > -2 && x < span + 2 && y < span + 2;
      if (inside) continue;
      const jx = x + (r() - .5) * .8, jy = y + (r() - .5) * .8;
      const q = lp(jx, jy);
      const col = forestCols[r() < .82 ? Math.floor(r() * 5) : 5 + Math.floor(r() * 3)];
      ents.push({ d: jx + jy, svg: G(q[0], q[1], 1.1 + r() * .5, tree(r() < .45 ? 'pine' : 'round', col, 1)) });
    }
    ents.sort((a, b) => a.d - b.d);
    const tl = lp(lo, hi), br = lp(hi, lo), t0 = lp(lo, lo), b0 = lp(hi, hi);
    const vb = { x: tl[0] - 40, y: t0[1] - 140, w: br[0] - tl[0] + 80, h: b0[1] - t0[1] + 200 };
    const svg = `<svg class="village-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" width="${vb.w}" height="${vb.h}">${ground}${ents.map(e => e.svg).join('')}</svg>`;
    return { svg, lots, vb, plaza: { x: pq[0], y: pq[1] } };
  };
  function emptyLot(r) {
    let s = pg([[0.5, 0.5, 0], [N - 0.5, 0.5, 0], [N - 0.5, N - 0.5, 0], [0.5, N - 0.5, 0]], '#9cc96c');
    for (let n = 0; n < 7; n++) { const i = 1 + r() * (N - 2), j = 1 + r() * (N - 2), q = lp(i, j); s += G(q[0], q[1], .9 + r() * .4, n % 3 ? bush('#6aa84f') : tree('round', '#7fb85a', 1)); }
    const q = lp(N / 2, N / 2); s += G(q[0], q[1], 1.2, R(-2, -30, 4, 30, '#8a5a35') + R(-30, -46, 60, 22, '#f6ecd6', 3) + `<text x="0" y="-31" font-size="12" text-anchor="middle" fill="${INK}" font-family="Jua, sans-serif">빈 집터</text>`);
    return s;
  }

  /* ---------- 표정 댓글 얼굴 ---------- */
  A.face = function (id, size = 40) {
    const sk = '#ffd76a';
    const eyes = {
      smile: Pa('M-9,-3 q3,-4 6,0 M3,-3 q3,-4 6,0', 'none', 'stroke-width="2.2"'),
      love: [-6, 6].map(x => G(x, -3, .55, Pa('M0,4 C-8,-2 -6,-9 0,-5 C6,-9 8,-2 0,4z', '#e5484d'))).join(''),
      wow: En(-6, -4, 2.4, 3.2, INK) + En(6, -4, 2.4, 3.2, INK),
      star: [-6, 6].map(x => sp(star5(x, -4, 5, 2.2), '#ff9f1c')).join(''),
      lol: Pa('M-10,-6 l5,3 l-5,3 M10,-6 l-5,3 l5,3', 'none', 'stroke-width="2.2"'),
      touched: En(-6, -4, 2.4, 2.8, INK) + En(6, -4, 2.4, 2.8, INK) + Pa('M-9,0 q-2,6 0,8 q2,-2 0,-8z', '#6ec6f0', 'stroke-width=".8"') + Pa('M9,0 q-2,6 0,8 q2,-2 0,-8z', '#6ec6f0', 'stroke-width=".8"'),
      cool: Pa('M-13,-7 h26 v3 l-2,0 q-1,6 -7,6 q-4,0 -5,-6 h-0 q-1,6 -5,6 q-6,0 -7,-6 l-0,0z', '#2b2b2b'),
      cheer: Pa('M-10,-8 l7,3 M10,-8 l-7,3', 'none', 'stroke-width="2"') + Cn(-6, -2, 2, INK) + Cn(6, -2, 2, INK),
    };
    const mouth = {
      smile: Pa('M-7,4 q7,7 14,0', 'none', 'stroke-width="2.2"'),
      love: Pa('M-7,4 q7,8 14,0z', '#c43d4b'),
      wow: E(0, 7, 3.6, 4.5, '#7a2b2b'),
      star: Pa('M-8,3 q8,10 16,0z', '#c43d4b'),
      lol: Pa('M-9,2 q9,13 18,0z', '#c43d4b') + Pa('M-5,7 q5,3 10,0', 'none', 'stroke="#ff9eb0" stroke-width="2"'),
      touched: Pa('M-5,8 q5,-4 10,0', 'none', 'stroke-width="2"'),
      cool: Pa('M-6,6 q6,4 12,-1', 'none', 'stroke-width="2.2"'),
      cheer: Pa('M-7,4 q7,8 14,0z', '#c43d4b'),
    };
    const blush = Cn(-11, 3, 3.2, '#ff9eb0', 'opacity=".7"') + Cn(11, 3, 3.2, '#ff9eb0', 'opacity=".7"');
    return `<svg viewBox="-20 -20 40 40" width="${size}" height="${size}" aria-hidden="true">${C(0, 0, 17, sk)}${id !== 'cool' ? blush : ''}${eyes[id] || eyes.smile}${mouth[id] || mouth.smile}</svg>`;
  };
  A.heart = (size = 22, filled = true) => `<svg viewBox="-12 -12 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="M0,9 C-14,0 -10,-12 0,-5 C10,-12 14,0 0,9z" fill="${filled ? '#e5484d' : 'none'}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

  window.A = A;
})();
