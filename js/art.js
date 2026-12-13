/* 꿈의 정원 마을 — 아이소메트릭 그림 그리기 (SVG) */
(function () {
  const A = {};
  const INK = '#6b4c3b';
  const HW = 32, HH = 16; // 타일 반너비/반높이
  const N = 10;           // 정원 한 변 타일 수
  A.N = N;
  let LITE = false;

  /* ---------- 도구 ---------- */
  function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = hash(seed) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  A.rng = rng;
  function sh(hex, a) {
    if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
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
  const SW = 'stroke="' + INK + '" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"';
  // 선 색은 채우는 색을 진하게 한 색 (삽화처럼 부드러운 테두리)
  const LC = {};
  function lineOf(f) {
    if (LC[f]) return LC[f];
    let c = INK;
    if (/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/i.test(f)) {
      const a = sh(f, -.42), n1 = parseInt(a.slice(1), 16), n2 = parseInt(INK.slice(1), 16), m = .35;
      const mix = (s1, s2) => Math.round(((n1 >> s1) & 255) * (1 - m) + ((n2 >> s2) & 255) * m);
      c = '#' + ((1 << 24) | (mix(16, 16) << 16) | (mix(8, 8) << 8) | mix(0, 0)).toString(16).slice(1);
    } else if (f === 'url(#dgWin)') c = '#7d8e98';
    return (LC[f] = c);
  }
  const SWf = f => `stroke="${lineOf(f)}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
  const pg = (a, f, o = '') => `<polygon points="${pts(a)}" fill="${f}" ${o} ${SWf(f)}/>`;
  const pgn = (a, f, o = '') => `<polygon points="${pts(a)}" fill="${f}" ${o}/>`;
  const sp = (a, f, o = '') => `<polygon points="${a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="${f}" ${o} ${SWf(f)}/>`;
  const C = (x, y, r, f, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" ${o} ${SWf(f)}/>`;
  const Cn = (x, y, r, f, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" ${o}/>`;
  const E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${o} ${SWf(f)}/>`;
  const En = (x, y, rx, ry, f, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${o}/>`;
  const R = (x, y, w, h, f, rx = 0, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${f}" ${o} ${SWf(f)}/>`;
  const Ln = (x1, y1, x2, y2, c = INK, w = 1.5) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const Pa = (d, f = 'none', o = '') => `<path d="${d}" fill="${f}" ${o} ${f === 'none' ? SW : SWf(f)}/>`;
  const Ps = (d, c, w = 1.5, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  const G = (x, y, s, inner, o = '') => `<g transform="translate(${f1(x)},${f1(y)})${s && s !== 1 ? ' scale(' + s + ')' : ''}" ${o}>${inner}</g>`;
  let NOSH = false, S3 = null;
  const shadow = (rx = 14, ry = 7) => NOSH ? '' : `<ellipse cx="${f1(rx * .45)}" cy="1.5" rx="${f1(rx * 1.3)}" ry="${f1(ry * 1.2)}" fill="url(#dgShadow)"/><ellipse cx="${f1(rx * .12)}" cy=".6" rx="${f1(rx * .62)}" ry="${f1(ry * .55)}" fill="#3d5a22" opacity=".16"/>`;
  // 면 위에 빛/그림자 덧칠
  const lit = (a, f, g) => pgn(a, f) + pg(a, `url(#${g})`);
  function bx(x, y, z, w, d, h, c, o = {}) {
    const top = o.top || sh(c, .16), L = o.left || c, Rr = o.right || sh(c, -.16);
    return lit([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], L, 'dgL') +
      lit([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], Rr, 'dgR') +
      (o.noTop ? '' : lit([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top, 'dgT'));
  }
  // 동그라미 여러 개를 하나의 덩어리처럼 (외곽선 한 번)
  // 잎 덩어리: 가장자리가 몽글몽글한(잎사귀 무늬) 원
  function scallop(cx, cy, r, ph = 0) {
    const n = Math.max(5, Math.round(r / (LITE ? 2.6 : 1.7))), st = Math.PI * 2 / n;
    let d = '';
    for (let k = 0; k <= n; k++) {
      const a = ph + k * st, x = cx + Math.cos(a) * r * .9, y = cy + Math.sin(a) * r * .9;
      if (!k) { d = `M${f1(x)},${f1(y)}`; continue; }
      const m = a - st / 2, w = r * (1.13 + ((k * 7 + Math.round(r)) % 3) * .03);
      d += ` Q${f1(cx + Math.cos(m) * w)},${f1(cy + Math.sin(m) * w)} ${f1(x)},${f1(y)}`;
    }
    return d + 'z';
  }
  function blob(cs, fill, hl) {
    if (hl === false) {
      let o = '', f = '';
      for (const c of cs) o += Cn(c[0], c[1], c[2] + 1, lineOf(fill));
      for (const c of cs) f += Cn(c[0], c[1], c[2], fill);
      return o + f;
    }
    const line = lineOf(fill), dark = sh(fill, -.16), lite = sh(fill, .2), deep = sh(fill, -.3);
    const ord = cs.slice().sort((a, b) => b[1] - a[1]);
    const ph = c => (c[0] * 1.3 + c[1] * .7) % 6.28;
    let o = '', f = '', m = '', h = '', t = '';
    for (const c of ord) o += scallop(c[0], c[1], c[2] + 1.1, ph(c)) + ' ';
    for (const c of ord) f += scallop(c[0], c[1], c[2], ph(c)) + ' ';
    for (const c of ord) m += scallop(c[0] - c[2] * .14, c[1] - c[2] * .2, c[2] * .76, ph(c) + .4) + ' ';
    if (!LITE) {
      for (const c of cs) {
        if (c[2] > 5) h += scallop(c[0] - c[2] * .32, c[1] - c[2] * .36, c[2] * .36, ph(c) + 1) + ' ';
        if (c[2] > 6) t += `M${f1(c[0] + c[2] * .2)},${f1(c[1] + c[2] * .45)} q2,-2.4 4,0 M${f1(c[0] - c[2] * .5)},${f1(c[1] + c[2] * .2)} q2,-2.4 4,0 `;
      }
    }
    return `<path d="${o}" fill="${line}"/><path d="${f}" fill="${dark}"/><path d="${m}" fill="${fill}"/>` + (h ? `<path d="${h}" fill="${lite}" opacity=".9"/>` : '') + (t ? `<path d="${t}" stroke="${deep}" stroke-width=".9" fill="none" opacity=".55" stroke-linecap="round"/>` : '');
  }
  A.defs = `<defs>
<radialGradient id="dgS" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe8" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2a14" stop-opacity=".2"/></radialGradient>
<linearGradient id="dgL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8" stop-opacity=".14"/><stop offset="1" stop-color="#5a3f20" stop-opacity=".06"/></linearGradient>
<linearGradient id="dgR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3520" stop-opacity=".1"/><stop offset="1" stop-color="#4a3520" stop-opacity=".22"/></linearGradient>
<linearGradient id="dgT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe8" stop-opacity=".28"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></linearGradient>
<linearGradient id="dgSoilL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08a62"/><stop offset="1" stop-color="#8a6848"/></linearGradient>
<linearGradient id="dgSoilR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93704f"/><stop offset="1" stop-color="#6e5238"/></linearGradient>
<linearGradient id="dgWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2e8f2"/><stop offset=".6" stop-color="#93cde4"/><stop offset="1" stop-color="#78b8d8"/></linearGradient>
<radialGradient id="dgGrass" cx=".45" cy=".25" r=".95"><stop offset="0" stop-color="#fffbe0" stop-opacity=".3"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3d5a22" stop-opacity=".1"/></radialGradient>
<radialGradient id="dgGlow"><stop offset="0" stop-color="#fff4b8" stop-opacity=".95"/><stop offset="1" stop-color="#fff4b8" stop-opacity="0"/></radialGradient>
<linearGradient id="dgWin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4f0f2"/><stop offset=".45" stop-color="#a9c2cf"/><stop offset="1" stop-color="#7f98aa"/></linearGradient>
<radialGradient id="dgShadow"><stop offset="0" stop-color="#3d5a22" stop-opacity=".26"/><stop offset=".6" stop-color="#3d5a22" stop-opacity=".1"/><stop offset="1" stop-color="#3d5a22" stop-opacity="0"/></radialGradient>
<radialGradient id="dgIsle"><stop offset="0" stop-color="#3d5a22" stop-opacity=".22"/><stop offset="1" stop-color="#3d5a22" stop-opacity="0"/></radialGradient>
<pattern id="dgTile" width="9" height="6" patternUnits="userSpaceOnUse"><path d="M0,5.5 h9 M2,0 v5.5 M6.5,0 v5.5" stroke="#000" stroke-opacity=".12" stroke-width=".8" fill="none"/></pattern>
</defs>`;
  // 동화책 같은 차분한 색감: 채도를 살짝 낮추고 따뜻한 종이색을 섞음
  const TONE = {};
  function tone(hex) {
    if (TONE[hex]) return TONE[hex];
    let n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const l = .299 * r + .587 * g + .114 * b, k = .8;
    r = l + (r - l) * k; g = l + (g - l) * k; b = l + (b - l) * k;
    const m = .07; r = r * (1 - m) + .96 * m; g = g * (1 - m) + .91 * m; b = b * (1 - m) + .8 * m;
    const c = v => Math.max(0, Math.min(255, Math.round(v * 255)));
    return (TONE[hex] = '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1));
  }
  const toned = svg => svg.replace(/#[0-9a-fA-F]{6}\b/g, tone);
  A.tone = tone;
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
  const TRUNK = '#8f5d37';
  function trunk(h = 20, w = 6) {
    return Pa(`M${-w / 2 - 3},0 q3,-1 3,-6 L${-w / 2 + .8},${-h} L${w / 2 - .8},${-h} L${w / 2},-6 q0,5 3,6z`, TRUNK) +
      Ps(`M${w / 2 - 1.6},${-h + 2} L${w / 2 - .4},-5`, '#5e3b20', 2, 'opacity=".55"') + Ps(`M${-w / 2 + 2},${-h * .6} l1,4`, '#c08a5a', 1.2, 'opacity=".8"');
  }
  const leafMarks = (pts2, c) => pts2.map(([x, y]) => Ps(`M${x - 2.5},${y} q2.5,2.5 5,0`, sh(c, -.28), 1.3, 'opacity=".75"')).join('');
  const TREES = {
    round: c => trunk(22) + blob([[0, -26, 10], [-12, -27, 9], [12, -28, 9], [-15, -37, 8], [15, -38, 8], [-6, -40, 10], [7, -42, 10], [0, -52, 9]], c),
    pine: c => trunk(12, 5) + [[-66, 11], [-51, 15], [-35, 19]].map(([y, w]) => {
      const tri = `M0,${y - 16} C${w * .4},${y - 6} ${w},${y + 4} ${w},${y + 6} Q0,${y + 13} ${-w},${y + 6} C${-w},${y + 4} ${-w * .4},${y - 6} 0,${y - 16}z`;
      return `<path d="${tri}" fill="${c}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M0,${y - 15} C${w * .4},${y - 6} ${w},${y + 4} ${w},${y + 6} Q${w * .5},${y + 10} 0,${y + 11}z" fill="#14260a" opacity=".2"/><path d="M-2,${y - 11} C${-w * .4},${y - 4} ${-w * .7},${y + 1} ${-w * .75},${y + 3}" fill="none" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>`;
    }).join(''),
    blossom: c => trunk(20) + blob([[0, -32, 12], [-13, -28, 10], [13, -28, 10], [-8, -42, 10], [8, -43, 10], [0, -50, 8]], c) + [[-8, -36, '#fff'], [6, -30, '#fff'], [2, -44, sh(c, -.2)], [-12, -27, sh(c, -.2)], [11, -38, '#fff'], [-3, -27, '#fff'], [9, -47, sh(c, -.2)]].map(([x, y, k]) => Cn(x, y, 2, k) + Cn(x, y, .8, '#ffd23f')).join(''),
    mushroom: c => R(-5.5, -26, 11, 26, '#f6ecd6', 5) + R(-5.5, -26, 11, 26, 'url(#dgL)', 5) +
      Pa('M-23,-22 C-23,-49 23,-49 23,-22 C14,-16 -14,-16 -23,-22z', c) + Pa('M-23,-22 C-23,-49 23,-49 23,-22 C14,-16 -14,-16 -23,-22z', 'url(#dgS)') +
      E(-9, -33, 4, 3, '#fff') + E(5, -39, 4.6, 3.4, '#fff') + E(13, -28, 2.8, 2.2, '#fff') + E(-15, -25, 2.4, 1.8, '#fff') + En(-8, -41, 6, 2.5, '#fff', 'opacity=".4"'),
    maple: c => trunk(20) + blob([[0, -36, 12], [-13, -29, 10], [13, -30, 10], [-7, -46, 9], [8, -46, 9], [0, -24, 9]], c) + [[-6, -36], [5, -28], [6, -44], [-11, -27], [0, -50]].map(([x, y]) => `<path d="M${x},${y} l2.4,-3.2 l2.4,3.2 l-2.4,2.4z" fill="${sh(c, -.28)}" opacity=".8"/>`).join(''),
    topiary: c => Ln(0, 0, 0, -44, '#8f5d37', 3.2) + Pa('M-9,-9 h18 l-2.5,9 h-13z', '#d0814f') + Pa('M-9,-9 h18 l-2.5,9 h-13z', 'url(#dgR)') + blob([[0, -19, 9.5]], c) + blob([[0, -35, 8]], c) + blob([[0, -48, 6]], c),
    lollipop: c => Ln(0, 0, 0, -26, '#f6f3ea', 4.5) + C(0, -40, 15.5, c) + Cn(0, -40, 15.5, 'url(#dgS)') + Ps('M0,-40 m-1,0 a2,2 0 1 1 3,0 a5,5 0 1 1 -8,0 a8,8 0 1 1 13,0 a11,11 0 1 1 -16,2', '#fff', 2.6, 'opacity=".85"'),
    wisteria: c => trunk(22) + blob([[0, -38, 14], [-12, -31, 10], [12, -31, 10]], '#8cbf6a') + [-13, -7, -1, 6, 12].map((x, i) => { const y = -30 + (i % 2) * 3, h = 14 + (i % 3) * 4; return R(x - 3, y, 6, h, c, 3) + R(x - 3, y, 6, h, 'url(#dgS)', 3) + Cn(x - 1, y + 3, 1.2, '#fff', 'opacity=".7"'); }).join(''),
    swirl: c => trunk(20) + blob([[0, -36, 14], [-12, -28, 10], [12, -28, 10], [0, -48, 9]], c) + Ps('M0,-36 m-1,0 a2,2 0 1 1 3,0 a5,5 0 1 1 -8,0 a8,8 0 1 1 13,1', '#fff', 2.2, 'opacity=".8"'),
    tall: c => cypress(c, 1.1),
    cypress: c => cypress(c, 1),
    fruit: c => trunk(20) + blob([[0, -26, 10], [-12, -27, 9], [12, -28, 9], [-6, -40, 10], [7, -42, 10], [0, -50, 8]], c) + [[-8, -30], [6, -26], [2, -42], [-12, -38], [11, -36], [-2, -50]].map(([x, y]) => C(x, y, 2.6, '#e5534b', 'stroke-width=".7"') + Cn(x - .8, y - .9, .8, '#fff', 'opacity=".7"')).join(''),
    willow: c => trunk(24) + blob([[0, -40, 15], [-13, -32, 10], [13, -32, 10]], c) + [-15, -9, -3, 3, 9, 15].map(x => Ps(`M${x},-34 q${x > 0 ? 3 : -3},12 ${x > 0 ? 1 : -1},22`, sh(c, -.22), 2.4)).join(''),
  };
  // 사이프러스(길쭉한 측백나무): 동화책 마을의 상징
  function cypress(c, w = 1) {
    const W = 10.5 * w, H = 80, n = 11;
    const wd = t => W * Math.min(1, .78 + t * 1.1) * Math.pow(1 - t, .72);
    const yAt = t => -7 - t * H;
    let right = '', left = '';
    for (let k = 1; k <= n; k++) {
      const t0 = (k - 1) / n, t1 = k / n, tm = (t0 + t1) / 2;
      right += ` Q${f1(wd(tm) * 1.2 + .6)},${f1(yAt(tm))} ${f1(wd(t1))},${f1(yAt(t1))}`;
    }
    for (let k = n; k >= 1; k--) {
      const t0 = k / n, t1 = (k - 1) / n, tm = (t0 + t1) / 2;
      left += ` Q${f1(-wd(tm) * 1.2 - .6)},${f1(yAt(tm))} ${f1(-wd(t1))},${f1(yAt(t1))}`;
    }
    const out = `M${f1(wd(0))},${f1(yAt(0))}${right}${left} Q0,${f1(yAt(0) + 4)} ${f1(wd(0))},${f1(yAt(0))}z`;
    let shade = `M0,${f1(yAt(0) + 3)} L${f1(wd(0))},${f1(yAt(0))}${right} C${f1(W * .15)},${f1(yAt(.6))} ${f1(W * .35)},${f1(yAt(.3))} 0,${f1(yAt(0) + 3)}z`;
    let fe = '', fl = '';
    for (let k = 0; k < 9; k++) {
      const t = .06 + k * .1, y = yAt(t), ww = wd(t);
      fe += `M${f1(ww * .15)},${f1(y + 2)} q${f1(ww * .3)},-5 ${f1(ww * .65)},-3 `;
      if (k < 8) fl += `M${f1(-ww * .7)},${f1(y - 2)} q${f1(ww * .25)},-5 ${f1(ww * .55)},-4 `;
    }
    return R(-1.8, -9, 3.6, 9, TRUNK) + `<path d="${out}" fill="${c}" stroke="${lineOf(c)}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="${shade}" fill="${sh(c, -.2)}"/>` + `<path d="${fe}" stroke="${sh(c, -.34)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>` +
      `<path d="${fl}" stroke="${sh(c, .28)}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>`;
  }
  function tree(shape, color, s = 1) { return shadow(16 * s, 7 * s) + `<g transform="scale(${s})">${(TREES[shape] || TREES.round)(color)}</g>`; }
  A.tree = tree;
  const bush = (c, s = 1) => shadow(12 * s, 5 * s) + `<g transform="scale(${s})">${blob([[0, -10, 8.5], [-8, -5.5, 6.5], [8, -5.5, 6.5]], c)}</g>`;
  const flowerAt = (x, y, c, k = 0) => {
    const stem = Ps(`M${f1(x)},${f1(y)} q-1,-4 0,-7`, '#4f8a35', 1.4) + `<path d="M${f1(x)},${f1(y - 2)} q-5,-1 -5,-4 q4,0 5,4z" fill="#6fae4c"/>`;
    if (k % 3 === 2) return stem + Pa(`M${f1(x - 3)},${f1(y - 7)} q0,-6 3,-7 q3,1 3,7 q-3,2 -6,0z`, c, 'stroke-width=".8"');
    return stem + [0, 72, 144, 216, 288].map(a => Cn(x + Math.cos(a * Math.PI / 180) * 2.4, y - 8 + Math.sin(a * Math.PI / 180) * 2.4, 2.1, c, `stroke="${INK}" stroke-width=".55"`)).join('') + Cn(x, y - 8, 1.4, '#ffd23f') + Cn(x - .8, y - 9, .7, '#fff');
  };
  const tuft = (x, y, c) => `<path d="M${f1(x - 5)},${f1(y)} q1,-5 -1,-8 q3,3 3,8 q0,-6 2,-10 q1,5 0,10 q2,-4 4,-6 q-1,4 -2,6z" fill="${c}"/><path d="M${f1(x - 1)},${f1(y - 1)} q0,-5 2,-9" stroke="${sh(c, .35)}" stroke-width="1" fill="none" opacity=".8"/>`;
  const rock = (s = 1) => `<g transform="scale(${s})">${shadow(10, 4)}${Pa('M-10,0 C-11,-8 -4,-12 2,-11 C8,-10 11,-5 10,0 C5,2 -5,2 -10,0z', '#b4b1a2')}${Pa('M-10,0 C-11,-8 -4,-12 2,-11 C8,-10 11,-5 10,0 C5,2 -5,2 -10,0z', 'url(#dgS)', 'stroke="none"')}${Ps('M-5,-8 C-2,-10 2,-10 4,-8', '#fff', 1.6, 'opacity=".7"')}</g>`;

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
    windmill: c => shadow(22, 8) + (() => {
      const roof = c.roof && c.roof !== '#5aa469' ? c.roof : '#d9875a';
      let t = Pa('M-14,0 L-8,-60 L8,-60 L14,0z', '#f4ecdc') + `<path d="M1,0 L1,-60 L8,-60 L14,0z" fill="#5a4030" opacity=".12"/>`;
      t += Ps('M-13.2,-8 L13.2,-8 M-11.4,-26 L11.4,-26 M-9.6,-44 L9.6,-44 M-12,-8 L10,-26 M-10,-26 L9,-44', '#8c6748', 1.6);
      t += Pa('M-5,0 v-10 a5,5 0 0 1 10,0 v10z', '#8c6748') + R(-3, -38, 6, 7, 'url(#dgWin)', 1, 'stroke-width=".7"');
      t += Pa('M-11,-58 Q-10,-80 0,-84 Q10,-80 11,-58 Q0,-55 -11,-58z', roof) + Ps('M-6,-58 Q-5,-74 0,-82 M5,-58 Q4,-74 0,-82', sh(roof, -.25), .8);
      const sail = `<g>${R(-1.3, -112, 2.6, 46, '#9a7352', .5, 'stroke-width=".8"')}${R(1.3, -110, 9, 36, '#f6efdf', 0, 'stroke-width=".8"')}${Ps('M1.3,-101 h9 M1.3,-92 h9 M1.3,-83 h9 M5.8,-110 v36', '#9a7352', .7)}</g>`;
      t += `<g class="spin" style="transform-origin:0px -66px">${[30, 120, 210, 300].map(a => `<g transform="rotate(${a} 0 -66)">${sail}</g>`).join('')}</g>` + C(0, -66, 3.4, '#8c6748');
      return t;
    })(),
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
    lamp: c => shadow(6, 3) + R(-4, -4, 8, 4, '#4a5254', 1) + R(-1.5, -52, 3, 48, '#4a5254', 1, 'stroke-width=".8"') + R(-3, -14, 6, 3, '#4a5254', 1, 'stroke-width=".7"') + Pa('M-5,-52 h10 l1.5,-12 h-13z', '#fff1bf') + Ln(0, -52, 0, -64, '#4a5254', 1) + Pa('M-8,-64 h16 l-8,-7z', '#4a5254') + Cn(0, -72, 1.6, '#4a5254') + Cn(0, -58, 9, 'url(#dgGlow)', 'opacity=".55"'),
    pumpkins: c => shadow(20, 7) + En(0, -2, 24, 10, '#8a6a4c') + [[-11, -3], [8, -6], [-1, 2]].map(([x, y]) => E(x, y - 5, 7.5, 6, '#e98a3d') + Ps(`M${x - 3},${y - 10} q-1,5 0,9 M${x + 3},${y - 10} q1,5 0,9`, '#c96a28', .8) + Ln(x, y - 11, x + 1.5, y - 14, '#6a8a3a', 1.8)).join('') + `<path d="M-18,-6 q6,-8 12,-3 q-5,4 -12,3z M14,-10 q6,-6 10,0 q-6,3 -10,0z" fill="#7bb35a" stroke="#4f7a38" stroke-width=".7"/>`,
    arch: c => shadow(22, 7) + R(-20, -40, 4, 40, '#a57d55', 1) + R(16, -40, 4, 40, '#a57d55', 1) + Ps('M-18,-38 C-18,-62 18,-62 18,-38', '#a57d55', 4) + blob([[-19, -30, 4.5], [-18, -42, 5], [-13, -52, 5], [-4, -57, 5.5], [6, -57, 5.5], [14, -51, 5], [18, -41, 5], [19, -29, 4.5]], '#7bb35a') + [[-17, -45], [-6, -58], [8, -56], [17, -44], [-19, -33], [19, -32]].map(([x, y]) => C(x, y, 2.4, c.fav || '#f28bb6', 'stroke-width=".6"') + Cn(x, y, .9, '#ffe08a')).join(''),
    fencex: c => fence([-.5, 0], [.5, 0]),
    fencey: c => fence([0, -.5], [0, .5]),
    birdbath: c => shadow(12, 5) + Pa('M-5,0 L-3,-14 L3,-14 L5,0z', '#d9d1c0') + E(0, -16, 13, 5, '#e4ddcc') + En(0, -16.5, 10, 3.4, '#9fd3e8') + G(5, -21, .7, `<path d="M-6,0 C-4,-6 4,-6 6,-2 L9,-3 L7,0 C4,3 -4,3 -6,0z" fill="#f2efe6" stroke="#8a7a6a" stroke-width=".8"/><circle cx="3" cy="-3" r=".8" fill="#333"/>`),
    sheep: c => shadow(10, 4) + Ln(-5, -6, -5, 0, '#4a3f3a', 1.8) + Ln(-1, -6, -1, 1, '#4a3f3a', 1.8) + Ln(4, -6, 4, 0, '#4a3f3a', 1.8) + Ln(7, -6, 7, 1, '#4a3f3a', 1.8) + blob([[-5, -10, 5.5], [1, -12, 6.5], [6, -9, 5], [0, -7, 5.5]], '#f8f4ea') + E(11, -12, 3.4, 4.4, '#5a4c44') + En(9.4, -15.5, 2, 1.1, '#5a4c44'),
    cart: c => shadow(26, 9) + bx(-0.45, -0.22, 8, 0.9, 0.44, 10, '#b88a5c') + bx(-0.45, -0.22, 18, 0.9, 0.44, 0, '#b88a5c', { top: '#a57a4e' }) + Pa('M-16,-34 q16,-16 32,0', 'none', 'stroke="#8c6748" stroke-width="3"') + `<circle cx="-12" cy="-2" r="8" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="14" cy="2" r="8" fill="none" stroke="${INK}" stroke-width="2.4"/>` + [[-8, -22], [-2, -24], [5, -22], [0, -20]].map(([x, y], i) => C(x, y, 4.2, i % 2 ? '#e8954a' : '#7bb35a')).join(''),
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
  // 둥근 문 + 문턱 돌계단
  function door(Y, xm, w, h, col) {
    const arch = (pad, z0) => { const a = [[xm - w / 2 - pad, Y, z0], [xm + w / 2 + pad, Y, z0], [xm + w / 2 + pad, Y, h * .7]]; for (let k = 1; k < 10; k++) { const t = k / 10 * Math.PI; a.push([xm + Math.cos(t) * (w / 2 + pad), Y, h * .7 + Math.sin(t) * (h * .3 + pad * 20)]); } a.push([xm - w / 2 - pad, Y, h * .7]); return a; };
    let s = pg(arch(0.06, 0), '#fff4dc');
    s += lit(arch(0, 0), col, 'dgL');
    const pl = lp(xm - w * .18, Y, h * .62); s += Cn(pl[0], pl[1], 2.6, '#ffe9a8', `stroke="${INK}" stroke-width=".9"`);
    s += `<line ${seg([xm, Y, 2], [xm, Y, h * .55])} stroke="${sh(col, -.25)}" stroke-width="1"/>`;
    const q = lp(xm + w / 2 - 0.08, Y, h * 0.42); s += Cn(q[0], q[1], 1.7, '#f0c43a', `stroke="${INK}" stroke-width=".7"`);
    s += bx(xm - w / 2 - 0.1, Y, 0, w + 0.2, 0.22, 3.5, '#d9cfb8');
    return s;
  }
  // 따뜻한 불빛 창문 (창틀, 창턱, 커튼)
  let SHUT = null; // 집마다 덧창 색
  function winY(Y, x1, x2, z1, z2) {
    const xm = (x1 + x2) / 2, zm = (z1 + z2) / 2, sw = (x2 - x1) * .42;
    let s = '';
    if (SHUT) [[x1 - .05 - sw, x1 - .05], [x2 + .05, x2 + .05 + sw]].forEach(([a, b]) => {
      s += lit([[a, Y, z1 - 1], [b, Y, z1 - 1], [b, Y, z2 + 1], [a, Y, z2 + 1]], SHUT, 'dgL');
      for (let t = 1; t < 5; t++) s += `<line ${seg([a + .03, Y, z1 + (z2 - z1) * t / 5], [b - .03, Y, z1 + (z2 - z1) * t / 5])} stroke="${sh(SHUT, -.3)}" stroke-width=".7"/>`;
    });
    s += pg([[x1 - .05, Y, z1 - 2], [x2 + .05, Y, z1 - 2], [x2 + .05, Y, z2 + 2], [x1 - .05, Y, z2 + 2]], '#fbf6ea');
    s += pg([[x1, Y, z1], [x2, Y, z1], [x2, Y, z2], [x1, Y, z2]], 'url(#dgWin)', 'stroke-width=".7"');
    s += pgn([[x1 + (x2 - x1) * .15, Y, z2 - 1], [x1 + (x2 - x1) * .38, Y, z2 - 1], [x1 + (x2 - x1) * .1, Y, z1 + (z2 - z1) * .35], [x1 + (x2 - x1) * .02, Y, z1 + (z2 - z1) * .55]], '#fff', 'opacity=".45"');
    s += `<line ${seg([x1, Y, zm], [x2, Y, zm])} stroke="#fbf6ea" stroke-width="1.6"/><line ${seg([xm, Y, z1], [xm, Y, z2])} stroke="#fbf6ea" stroke-width="1.6"/>`;
    s += bx(x1 - .1, Y, z1 - 4.5, x2 - x1 + .2, .1, 2.5, '#f4eddc');
    return s;
  }
  function winX(X, y1, y2, z1, z2) {
    const ym = (y1 + y2) / 2, zm = (z1 + z2) / 2, sw = (y2 - y1) * .42;
    let s = '';
    if (SHUT) [[y1 - .05 - sw, y1 - .05], [y2 + .05, y2 + .05 + sw]].forEach(([a, b]) => {
      s += lit([[X, a, z1 - 1], [X, b, z1 - 1], [X, b, z2 + 1], [X, a, z2 + 1]], sh(SHUT, -.1), 'dgR');
      for (let t = 1; t < 5; t++) s += `<line ${seg([X, a + .03, z1 + (z2 - z1) * t / 5], [X, b - .03, z1 + (z2 - z1) * t / 5])} stroke="${sh(SHUT, -.35)}" stroke-width=".7"/>`;
    });
    s += pg([[X, y1 - .05, z1 - 2], [X, y2 + .05, z1 - 2], [X, y2 + .05, z2 + 2], [X, y1 - .05, z2 + 2]], '#e9e1cf');
    s += pg([[X, y1, z1], [X, y2, z1], [X, y2, z2], [X, y1, z2]], 'url(#dgWin)', 'stroke-width=".7"') + pgn([[X, y1, z1], [X, y2, z1], [X, y2, z2], [X, y1, z2]], '#2a3a4a', 'opacity=".12"');
    s += `<line ${seg([X, y1, zm], [X, y2, zm])} stroke="#e9e1cf" stroke-width="1.6"/><line ${seg([X, ym, z1], [X, ym, z2])} stroke="#e9e1cf" stroke-width="1.6"/>`;
    s += bx(X, y1 - .1, z1 - 4.5, .1, y2 - y1 + .2, 2.5, '#e9e1cf');
    return s;
  }
  function seg(a, b) { const p = lp(...a), q = lp(...b); return `x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}"`; }
  // 벽: 빛 + 처마 그림자 + 돌 기초
  function wallL(x, y, w, d, h, c, top) { const f = top || [[x, y + d, h], [x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h]]; return lit(f, c, 'dgL'); }
  function base(x, y, w, d) {
    let s = lit([[x - .03, y + d + .03, 0], [x + w + .03, y + d + .03, 0], [x + w + .03, y + d + .03, 7], [x - .03, y + d + .03, 7]], '#c9bea6', 'dgL') +
      lit([[x + w + .03, y - .03, 0], [x + w + .03, y + d + .03, 0], [x + w + .03, y + d + .03, 7], [x + w + .03, y - .03, 7]], '#a99e86', 'dgR');
    for (let t = .35; t < w; t += .55) s += `<line ${seg([x + t, y + d + .03, 0], [x + t, y + d + .03, 7])} stroke="${INK}" stroke-width=".7" opacity=".5"/>`;
    for (let t = .35; t < d; t += .55) s += `<line ${seg([x + w + .03, y + t, 0], [x + w + .03, y + t, 7])} stroke="${INK}" stroke-width=".7" opacity=".5"/>`;
    return s;
  }
  const eave = (pts3) => pgn(pts3, '#2a1a0a', 'opacity=".14"');
  function walls(x, y, w, d, h, c) {
    return lit([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], c, 'dgL') + lit([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], sh(c, -.12), 'dgR') + base(x, y, w, d);
  }
  // 박공 지붕: 용마루가 x축 방향, 기와 무늬
  const TIMBER = '#8c6748';
  function gable(x, y, w, d, h, rh, roof, wall, o = {}) {
    const ym = y + d / 2, ov = 0.26, X = x + w, run = d / 2 + ov, rate = (rh + 5) / run;
    const zr = yy => h + rh - rate * (yy - ym);
    let s = '';
    // 땅에 드리운 그림자 (해는 왼쪽 위)
    if (!o.noWalls) s += pgn([[X, y, 0], [X + .55, y + .2, 0], [X + .55, y + d + .2, 0], [x + .3, y + d + .2, 0], [x + .3, y + d, 0]], '#3d5a22', 'opacity=".13"');
    s += lit([[x - ov, y - ov, h - 5], [X + ov, y - ov, h - 5], [X + ov, ym, h + rh], [x - ov, ym, h + rh]], sh(roof, -.25), 'dgR');
    if (o.chimney !== false) {
      const cx = x + w * .72, cy = ym - .5, ch = rh + 26;
      s += bx(cx, cy, h, 0.34, 0.34, ch, '#c98a6c');
      for (let z = h + rh * .5; z < h + ch - 3; z += 5) s += `<line ${seg([cx, cy + .34, z], [cx + .34, cy + .34, z])} stroke="#8e5a44" stroke-width=".6" opacity=".7"/><line ${seg([cx + .34, cy, z], [cx + .34, cy + .34, z])} stroke="#7a4a38" stroke-width=".6" opacity=".7"/>`;
      s += bx(cx - .05, cy - .05, h + ch, 0.44, 0.44, 4, '#a8684f');
      const tp = lp(cx + .17, cy + .17, h + ch + 4);
      s += `<g class="smoke-puff">${Cn(tp[0] + 4, tp[1] - 10, 5, '#fff', 'opacity=".7"')}${Cn(tp[0] + 12, tp[1] - 20, 7, '#fff', 'opacity=".5"')}</g>`;
    }
    if (o.noWalls) s += lit([[X, y, h], [X, ym, h + rh], [X, y + d, h]], sh(wall, -.08), 'dgR');
    else {
      s += lit([[x, y + d, 0], [X, y + d, 0], [X, y + d, h], [x, y + d, h]], wall, 'dgL');
      s += lit([[X, y, 0], [X, y + d, 0], [X, y + d, h], [X, ym, h + rh], [X, y, h]], sh(wall, -.08), 'dgR');
    }
    if (o.timber !== false && !o.noWalls) {
      // 반목조(하프팀버) 무늬: 박공 끝 벽
      const tl = (a, b) => `<line ${seg(a, b)} stroke="${TIMBER}" stroke-width="2.2" stroke-linecap="round"/>`;
      s += tl([X, y + .06, h - 2], [X, y + d - .06, h - 2]) + tl([X, ym, h - 2], [X, ym, h + rh - 4]);
      s += tl([X, y + .3, h - 2], [X, ym - .05, h + rh * .55]) + tl([X, y + d - .3, h - 2], [X, ym + .05, h + rh * .55]);
      s += tl([X, y + .04, 4], [X, y + .04, h - 2]) + tl([X, y + d - .04, 4], [X, y + d - .04, h - 2]);
    }
    s += eave([[x, y + d, h], [X, y + d, h], [X, y + d, h - 6], [x, y + d, h - 6]]);
    if (!o.noWalls) s += base(x, y, w, d);
    s += Ps(`M${P(X + .02, y - ov * .6, h - 3)} L${P(X + .02, ym, h + rh + 2)} L${P(X + .02, y + d + ov * .6, h - 3)}`.replace(/(\d),(\-?\d)/g, '$1 $2'), '#f6efdf', 2.6);
    if (o.gableWin) { const q = lp(X, ym, h + rh * 0.42); s += C(q[0], q[1], 7, 'url(#dgWin)') + Ln(q[0] - 7, q[1], q[0] + 7, q[1], '#fbf6ea', 1.4); }
    if (o.emblem) { const q = lp(X, ym, h + rh * 0.4); s += emblem(q[0], q[1], o.emblem, 12); }
    const front = [[x - ov, ym, h + rh], [X + ov, ym, h + rh], [X + ov, y + d + ov, h - 5], [x - ov, y + d + ov, h - 5]];
    s += lit(front, roof, 'dgT');
    // 기와: 가로줄 + 엇갈린 이음매
    const dk = sh(roof, -.3), rows = 8;
    let rl = '', sm = '';
    for (let k = 1; k <= rows; k++) {
      const t = k / (rows + .4), yy = ym + run * t, zz = zr(yy);
      rl += `M${P(x - ov + .03, yy, zz)} L${P(X + ov - .03, yy, zz)} `;
      const t0 = (k - 1) / (rows + .4), y0 = ym + run * t0, z0 = zr(y0);
      for (let xx = x - ov + (k % 2 ? .12 : .26); xx < X + ov - .05; xx += .28) sm += `M${P(xx, y0, z0)} L${P(xx, yy, zz)} `;
    }
    s += `<path d="${rl}" stroke="${dk}" stroke-width=".9" fill="none" opacity=".75"/><path d="${sm}" stroke="${dk}" stroke-width=".6" fill="none" opacity=".45"/>`;
    s += Ps(`M${P(x - ov, ym + run * .1, zr(ym + run * .1))} L${P(x - ov + .5, ym + run * .1, zr(ym + run * .1))}`, sh(roof, .3), 2, 'opacity=".6"');
    // 지붕창(도머)
    if (o.dormer !== false && w >= 2.3) {
      const xa = x + w * .22, xb = xa + .55, xm2 = (xa + xb) / 2, yd = ym + run * .52, zs = zr(yd), Lb = 11 / rate, Lt = 20 / rate;
      s += lit([[xb, yd, zs], [xb, yd, zs + 11], [xb, yd - Lb, zs + 11]], sh(wall, -.12), 'dgR');
      s += lit([[xa, yd, zs - 1], [xb, yd, zs - 1], [xb, yd, zs + 11], [xm2, yd, zs + 20], [xa, yd, zs + 11]], wall, 'dgL');
      s += pg([[xa + .1, yd, zs + 1.5], [xb - .1, yd, zs + 1.5], [xb - .1, yd, zs + 10], [xa + .1, yd, zs + 10]], 'url(#dgWin)', 'stroke-width=".7"') + `<line ${seg([xm2, yd, zs + 1.5], [xm2, yd, zs + 10])} stroke="#fbf6ea" stroke-width="1.2"/>`;
      s += lit([[xm2, yd + .06, zs + 21], [xb + .08, yd + .06, zs + 10], [xb + .08, yd - Lb, zs + 10 + 0], [xm2, yd - Lt, zs + 21]], roof, 'dgT');
      s += Ps(`M${P(xa - .08, yd + .06, zs + 10)} L${P(xm2, yd + .06, zs + 21)} L${P(xb + .08, yd + .06, zs + 10)}`, sh(roof, -.2), 2.6);
    }
    s += `<line ${seg([x - ov, y + d + ov, h - 5], [X + ov, y + d + ov, h - 5])} stroke="${sh(roof, -.35)}" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<line ${seg([x - ov, ym, h + rh], [X + ov, ym, h + rh])} stroke="${sh(roof, -.15)}" stroke-width="3.4" stroke-linecap="round"/><line ${seg([x - ov, ym, h + rh + 1.5], [X + ov, ym, h + rh + 1.5])} stroke="${sh(roof, .2)}" stroke-width="1" opacity=".8"/>`;
    return s;
  }
  function flatTop(x, y, w, d, h, wall, trim) {
    return bx(x - 0.08, y - 0.08, h, w + 0.16, d + 0.16, 7, trim, { top: sh(wall, -.04) }) + pgn([[x + 0.12, y + 0.12, h + 7], [x + w - 0.12, y + 0.12, h + 7], [x + w - 0.12, y + d - 0.12, h + 7], [x + 0.12, y + d - 0.12, h + 7]], sh(wall, -.16)) + eave([[x, y + d, h], [x + w, y + d, h], [x + w, y + d, h - 6], [x, y + d, h - 6]]);
  }
  function cylinder(cx, cy, r, z0, h, col) {
    const c0 = lp(cx, cy, z0), rx = r * HW * 1.414, ry = r * HH * 1.414;
    return `<path d="M${f1(c0[0] - rx)},${f1(c0[1])} v${-h} a${f1(rx)},${f1(ry)} 0 0 1 ${f1(2 * rx)},0 v${h} a${f1(rx)},${f1(ry)} 0 0 1 ${f1(-2 * rx)},0z" fill="${col}" ${SW}/>` +
      `<path d="M${f1(c0[0] + rx * .3)},${f1(c0[1] + ry * .95)} v${-h} a${f1(rx)},${f1(ry)} 0 0 0 ${f1(rx * .7)},${f1(-ry * .95)} v${h}z" fill="${sh(col, -.15)}"/>` +
      E(c0[0], c0[1] - h, rx, ry, sh(col, .12)) + `<path d="M${f1(c0[0] - rx)},${f1(c0[1])} v${-h} a${f1(rx)},${f1(ry)} 0 0 1 ${f1(2 * rx)},0 v${h} a${f1(rx)},${f1(ry)} 0 0 1 ${f1(-2 * rx)},0z" fill="url(#dgL)"/>`;
  }
  const HOUSE = {
    cottage(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 44;
      return gable(x, y, w, d, h, 34, o.roof, o.wall, { chimney: true, emblem: o.sym }) + door(y + d, x + w / 2, 0.42, 28, o.fav) + winY(y + d, x + 0.3, x + 0.8, 16, 32) + winY(y + d, x + w - 0.8, x + w - 0.3, 16, 32) + winX(x + w, y + 0.4, y + 0.95, 16, 32) + flowerbox(x + 0.3, x + 0.8, y + d, o.flower) + flowerbox(x + w - 0.8, x + w - 0.3, y + d, o.flower);
    },
    shop(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 46;
      let s = gable(x, y, w, d, h, 30, o.roof, o.wall, { emblem: o.sym });
      s += door(y + d, x + w * 0.72, 0.42, 30, sh(o.roof, -.2)) + winY(y + d, x + 0.25, x + 1.45, 8, 32, '#d8f0f7') + winX(x + w, y + 0.4, y + 1.1, 16, 34);
      // 줄무늬 차양
      const Y = y + d, z1 = 38, z2 = 28;
      for (let i = 0; i < 6; i++) { const a = x + 0.1 + i * 0.4, b = a + 0.4; s += pg([[a, Y, z1], [b, Y, z1], [b, Y + 0.45, z2], [a, Y + 0.45, z2]], i % 2 ? '#fff' : o.roof); }
      return s;
    },
    studio(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 46;
      let s = gable(x, y, w, d, h, 36, o.roof, o.wall, { emblem: o.sym, dormer: false });
      s += pg([[x + 0.5, y + d * 0.55, h + 36 * 0.9 - 30], [x + 1.6, y + d * 0.55, h + 36 * 0.9 - 30], [x + 1.6, y + d * 0.92, h + 4], [x + 0.5, y + d * 0.92, h + 4]], '#cfeaf5');
      s += door(y + d, x + w * 0.7, 0.42, 28, o.fav) + winY(y + d, x + 0.25, x + 1.3, 10, 34, '#d8f0f7') + winX(x + w, y + 0.4, y + 1.1, 14, 34);
      return s;
    },
    school(o) {
      const x = 1.0, y = 1.3, w = 3.0, d = 2.3, h = 44;
      let s = gable(x, y, w, d, h, 30, o.roof, o.wall, { dormer: false });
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
      let s = gable(x, y, w, d, h, 40, o.roof, o.wall, { emblem: o.sym, dormer: false, chimney: false });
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
      s += gable(x, y, w, d, h, 26, o.roof, o.wall, { noWalls: true, chimney: false, dormer: false, timber: false });
      s += door(y + d, x + w / 2, 0.6, 26, '#cfeaf5');
      s += pg([[x + w / 2 - 0.5, y + d + 0.3, 28], [x + w / 2 + 0.5, y + d + 0.3, 28], [x + w / 2 + 0.5, y + d, 30], [x + w / 2 - 0.5, y + d, 30]], o.roof);
      [0.25, 2.1].forEach(a => { s += winY(y + d, x + a, x + a + 0.45, 12, 26); s += winY(y + d, x + a, x + a + 0.45, 32, 44); });
      [0.3, 1.0, 1.7].forEach(a => { s += winX(x + w, y + a, y + a + 0.45, 32, 44); s += winX(x + w, y + a, y + a + 0.45, 12, 26); });
      // 옥상 간판
      const q = lp(x + w / 2, y + d / 2, h + 24);
      s += Ln(q[0] - 10, q[1], q[0] - 10, q[1] - 16, INK, 2) + Ln(q[0] + 10, q[1], q[0] + 10, q[1] - 16, INK, 2) + emblem(q[0], q[1] - 26, o.sym, 17);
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
      let s = bx(2.6, 1.6, 0, 1.2, 1.2, 28, o.wall) + gable(2.6, 1.6, 1.2, 1.2, 28, 18, o.roof, o.wall, { chimney: false, timber: false });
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
      let s = walls(x, y, w, d, h, o.wall) + gable(x, y, w, d, h, 24, o.roof, o.wall, { noWalls: true, chimney: false, dormer: false, timber: false });
      s += pgn([[x, y + d, 14], [x + w, y + d, 14], [x + w, y + d, 20], [x, y + d, 20]], o.roof);
      s += door(y + d, x + 0.6, 0.5, 26, '#cfeaf5') + winY(y + d, x + 1.3, x + 2.3, 22, 34) + winX(x + w, y + 0.4, y + 1.6, 22, 34);
      const q = lp(x + w / 2, y + d / 2, h + 22);
      s += R(q[0] - 30, q[1] - 34, 60, 26, '#2b2b2b', 3) + `<text x="${f1(q[0])}" y="${f1(q[1] - 16)}" font-size="13" text-anchor="middle" fill="#ffd23f" font-family="monospace" font-weight="700">3:2</text>` + Ln(q[0] - 20, q[1] - 8, q[0] - 20, q[1], INK, 2) + Ln(q[0] + 20, q[1] - 8, q[0] + 20, q[1], INK, 2);
      s += emblem(q[0] + 44, q[1] - 6, o.sym, 12);
      return s;
    },
    greenhouse(o) {
      const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 34;
      let s = '';
      s += `<g opacity=".95">` + gable(x, y, w, d, h, 26, '#cdebd6', '#dff3e6', { chimney: false, timber: false, dormer: false }) + `</g>`;
      [0.5, 1.3, 2.1].forEach(a => { const q = lp(x + a, y + d - 0.6, 0); s += G(q[0], q[1], .7, blob([[0, -12, 8], [-7, -7, 6], [7, -7, 6]], '#6aa84f')) + Cn(q[0] - 3, q[1] - 14, 2.5, o.flower, SW) + Cn(q[0] + 4, q[1] - 10, 2.5, '#fff', SW); });
      for (let i = 1; i < 6; i++) s += `<line ${seg([x + i * w / 6, y + d, 0], [x + i * w / 6, y + d, h])} stroke="${INK}" stroke-width="1"/>`;
      s += door(y + d, x + w * 0.5, 0.42, 26, '#bfe3ef');
      const q = lp(x + w, y + d / 2, h + 14); s += emblem(q[0], q[1], o.sym, 12);
      return s;
    },
    station(o) {
      const x = 1.0, y = 1.2, w = 3.0, d = 2.6, h = 50;
      let s = bx(x + 0.2, y + 0.1, 0, 0.7, 0.7, 92, sh(o.wall, -.05));
      s += walls(x, y, w, d, h, o.wall) + gable(x, y, w, d, h, 26, o.roof, o.wall, { noWalls: true, chimney: false, dormer: false, timber: false });
      s += pgn([[x, y + d, h - 12], [x + w, y + d, h - 12], [x + w, y + d, h - 4], [x, y + d, h - 4]], o.roof);
      // 차고 문
      [0.25, 1.4].forEach(a => { s += pg([[x + a, y + d, 0], [x + a + 0.95, y + d, 0], [x + a + 0.95, y + d, 32], [x + a, y + d, 32]], '#d6dde4'); for (let k = 1; k < 5; k++) s += `<line ${seg([x + a, y + d, k * 6.4], [x + a + 0.95, y + d, k * 6.4])} stroke="${INK}" stroke-width=".8"/>`; });
      s += door(y + d, x + 2.7, 0.34, 26, o.roof);
      s += winX(x + w, y + 0.5, y + 1.2, 16, 34) + winX(x + w, y + 1.5, y + 2.2, 16, 34);
      const q = lp(x + w / 2 + 0.4, y + d / 2, h + 26); s += R(q[0] - 7, q[1] - 10, 14, 10, '#e5484d', 3, 'class="blink"');
      const e = lp(x + w, y + d, h - 26); s += emblem(e[0] - 26, e[1] - 10, o.sym, 13);
      return s;
    },
    court(o) {
      const x = 1.1, y = 1.2, w = 2.8, d = 2.2, h = 46;
      let s = gable(x, y, w, d + 0.5, h, 20, o.roof, o.wall, { emblem: o.sym, chimney: false, dormer: false, timber: false });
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
      let s = walls(x, y, w, d, h, o.wall) + gable(x, y, w, d, h, 24, o.roof, o.wall, { noWalls: true, chimney: false, dormer: false, timber: false });
      s += pg([[x + 0.2, y + d, 10], [x + 1.8, y + d, 10], [x + 1.8, y + d, 44], [x + 0.2, y + d, 44]], '#9fd8f2') + door(y + d, x + 2.2, 0.42, 28, o.roof) + winX(x + w, y + 0.4, y + 1.0, 20, 42) + winX(x + w, y + 1.3, y + 1.9, 20, 42);
      const q = lp(x + w / 2, y + d / 2, h + 22);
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
    SHUT = ['cottage', 'school', 'barn'].includes(st) ? sh(job.roof, -.12) : null;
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
  // 집이 있는 뒤쪽은 한 층 높은 언덕(2층 땅)
  const PX = 5, PY = 5, PZ = 26;
  const zAt = (x, y) => (x < PX && y < PY ? PZ : 0);
  const PATH = [[2, 4], [2, 5], [2, 6], [3, 6], [4, 6], [4, 7], [5, 7], [6, 7], [6, 8], [7, 8], [8, 8], [8, 9], [9, 9]];
  const BASE_GRASS = '#a3cf68';
  const DEFAULT_TREES = ['#86bb5a', '#9cc96a', '#78ad52'];

  /* ---------- 꼬마 주인공 ---------- */
  const KID = {
    vet: { o: '#f7f7f2', acc: 'steth' }, doctor: { o: '#f7f7f2', acc: 'steth' }, nurse: { o: '#fbe3ec', h: 'nurse' }, dentist: { o: '#e6f4fb', acc: 'steth' }, pharmacist: { o: '#f7f7f2', h: 'glasses' },
    teacher: { h: 'glasses' }, scientist: { o: '#f7f7f2', h: 'goggles' }, astronaut: { o: '#f2f2f2', h: 'helmet' }, pilot: { o: '#2f4a8a', h: 'pilot' },
    programmer: { h: 'headset' }, gamedev: { h: 'headset' }, engineer: { h: 'hardhat' }, architect: { h: 'hardhat' }, artist: { h: 'beret' }, designer: { h: 'beret' }, webtoon: { h: 'beret' },
    writer: { h: 'glasses' }, photographer: { h: 'cap' }, youtuber: { h: 'headset' }, singer: { h: 'star' }, musician: { h: 'star' }, dancer: { h: 'band' }, actor: { h: 'star' }, athlete: { h: 'band' },
    chef: { o: '#fafafa', h: 'chef' }, baker: { o: '#fafafa', h: 'chef' }, barista: { o: '#8a5a3a', h: 'cap' }, florist: { h: 'flower' }, farmer: { o: '#4a7fc1', h: 'straw' },
    police: { o: '#2f4a8a', h: 'police' }, firefighter: { o: '#e8a33d', h: 'fire' }, lawyer: { o: '#3b3b4a', h: 'glasses' }, zookeeper: { o: '#8a9a5b', h: 'straw' }, marine: { h: 'cap' },
    archaeologist: { o: '#c9a46a', h: 'explorer' }, hairdresser: { h: 'flower' }, ceo: { o: '#2f4858' },
  };
  function kid(k) {
    const { skin, hair, o, style, fav } = k;
    let s = shadow(10, 4);
    s += R(-5, -10, 4.2, 9, '#5a5a6e', 2) + R(0.8, -10, 4.2, 9, '#5a5a6e', 2) + E(-3, -1.2, 3.4, 2.2, '#6b3f2a') + E(3, -1.2, 3.4, 2.2, '#6b3f2a');
    if (style === 1 || style === 3) s += E(0, -33, 12, 11, hair) + R(-12, -34, 24, 15, hair, 7);
    s += Pa('M-8.5,-8 C-9.5,-19 -6.5,-24 0,-24 C6.5,-24 9.5,-19 8.5,-8 Q0,-5 -8.5,-8z', o) + Pa('M-8.5,-8 C-9.5,-19 -6.5,-24 0,-24 C6.5,-24 9.5,-19 8.5,-8 Q0,-5 -8.5,-8z', 'url(#dgS)', 'stroke="none"');
    if (o === '#f7f7f2' || o === '#fafafa' || o === '#f2f2f2') s += Ps('M0,-23 L0,-9 M-3,-23 L0,-18 L3,-23', '#b8c2cc', 1.2);
    if (o === '#4a7fc1') s += R(-6, -21, 12, 8, '#4a7fc1') + Ln(-5, -21, -6, -24, INK, 1.4) + Ln(5, -21, 6, -24, INK, 1.4);
    s += E(-9, -16, 2.8, 5.2, o, 'transform="rotate(14 -9 -16)"') + E(9, -16, 2.8, 5.2, o, 'transform="rotate(-14 9 -16)"') + C(-10, -11.2, 2.2, skin) + C(10, -11.2, 2.2, skin);
    if (k.acc === 'steth') s += Ps('M-4,-23 Q-5,-15 0,-14 Q5,-15 4,-23', '#555', 1.3) + C(0, -13.5, 1.8, '#bbb');
    s += C(0, -34, 10.5, skin) + Cn(0, -34, 10.5, 'url(#dgS)', 'opacity=".6"');
    if (style === 3) s += C(-12.5, -30, 4.2, hair) + C(12.5, -30, 4.2, hair);
    s += Pa('M-11,-32 C-12.5,-48 12.5,-48 11,-32 C8,-38 4,-36.5 2,-40 C-1,-36 -6,-38 -11,-32z', hair) + En(-4, -42, 4, 1.6, '#fff', 'opacity=".35"');
    if (style === 2) s += C(0, -47, 4.8, hair);
    s += E(-3.8, -32, 1.55, 2.1, INK, 'stroke-width=".5"') + E(3.8, -32, 1.55, 2.1, INK, 'stroke-width=".5"') + Cn(-3.3, -32.8, .65, '#fff') + Cn(4.3, -32.8, .65, '#fff');
    s += Cn(-7, -28.5, 2.3, '#ff9eb0', 'opacity=".7"') + Cn(7, -28.5, 2.3, '#ff9eb0', 'opacity=".7"') + Ps('M-1.8,-28.3 q1.8,1.8 3.6,0', INK, 1.2);
    const H = {
      chef: () => blob([[-5, -47, 5], [0, -50, 6], [5, -47, 5]], '#fff', false) + R(-7.5, -45, 15, 5, '#fff', 2),
      fire: () => Pa('M-12,-37 C-12,-51 12,-51 12,-37z', '#d9372b') + E(0, -37.5, 14, 3, '#b82c22') + Cn(0, -44, 2.6, '#f5c842', SW),
      police: () => Pa('M-10,-39 C-11,-50 11,-50 10,-39z', '#2f4a8a') + R(-12, -41, 24, 3.6, '#1d2c55', 1.5) + sp(star5(0, -45, 3, 1.3), '#f5c842'),
      pilot: () => Pa('M-10,-39 C-11,-50 11,-50 10,-39z', '#2f4a8a') + R(-12, -41, 24, 3.6, '#1d2c55', 1.5) + Ps('M-5,-45 h10', '#f5c842', 2),
      nurse: () => R(-7, -48, 14, 7, '#fff', 2) + Ln(0, -46.5, 0, -42.5, '#e5484d', 1.6) + Ln(-2, -44.5, 2, -44.5, '#e5484d', 1.6),
      helmet: () => `<circle cx="0" cy="-34" r="14.5" fill="#dff3ff" fill-opacity=".3" stroke="${INK}" stroke-width="1.4"/>` + Ps('M-9,-42 a12,12 0 0 1 9,-5', '#fff', 2.4),
      hardhat: () => Pa('M-11,-38 C-11,-51 11,-51 11,-38z', '#f5c842') + E(0, -38, 13.5, 2.8, '#e0ab20') + Ln(0, -49, 0, -39, '#e0ab20', 1.6),
      beret: () => E(-1, -43, 11.5, 5, '#e5534b') + Cn(-1, -48.5, 1.7, '#e5534b', SW),
      straw: () => E(0, -39, 17, 4.5, '#ecc966') + Pa('M-9,-40 C-9,-51 9,-51 9,-40z', '#ecc966') + R(-9, -42.5, 18, 2.6, '#e5534b', 1),
      explorer: () => E(0, -39, 16, 4.2, '#b89463') + Pa('M-9,-40 C-9,-51 9,-51 9,-40z', '#b89463') + R(-9, -42.5, 18, 2.6, '#6b4a2a', 1),
      cap: () => Pa('M-10.5,-38 C-11,-50 11,-50 10.5,-38z', fav) + E(9, -38.5, 7, 2.4, sh(fav, -.2)),
      glasses: () => `<g fill="none" stroke="${INK}" stroke-width="1.2"><circle cx="-4" cy="-32" r="3.4"/><circle cx="4" cy="-32" r="3.4"/><path d="M-0.6,-32h1.2"/></g>`,
      goggles: () => R(-11, -42, 22, 3, '#555', 1.5) + C(-4, -41, 3.5, '#9fd8f2') + C(4, -41, 3.5, '#9fd8f2'),
      headset: () => Ps('M-11,-33 C-12,-50 12,-50 11,-33', '#444', 2.2) + R(-13.5, -36, 5, 8, '#444', 2) + R(8.5, -36, 5, 8, '#444', 2) + Ps('M-11,-29 q2,4 7,3', '#444', 1.4),
      star: () => sp(star5(8, -42, 4.5, 2), '#ffd23f'),
      band: () => R(-10.8, -41, 21.6, 3.8, fav, 1.5),
      flower: () => [0, 72, 144, 216, 288].map(a => Cn(8 + Math.cos(a * Math.PI / 180) * 2.4, -41 + Math.sin(a * Math.PI / 180) * 2.4, 2.1, fav, `stroke="${INK}" stroke-width=".6"`)).join('') + Cn(8, -41, 1.3, '#ffd23f'),
    };
    s += (H[k.h] || H.flower)();
    return s;
  }
  A.kid = kid;
  function stairs() {
    let s = '';
    for (let k = 0; k < 3; k++) s += bx(2.18, PY + k * 0.27, 0, 0.64, 0.27, PZ * (3 - k) / 3, '#e3d7bd', { top: '#f1e8d3' });
    return s;
  }

  function plan(ans, seed) {
    ans = ans || {};
    const r = rng(seed + '|garden');
    const D = window.D;
    const traits = (ans.traits || []).map(id => D.traits.find(t => t.id === id)).filter(Boolean);
    const favObj = D.colors.find(c => c.id === ans.color);
    const fav = favObj ? favObj.hex : '#f28bb6';
    let grass = BASE_GRASS;
    traits.forEach(t => { grass = sh(grass, t.grass); });
    if (traits.some(t => t.id === 'calm')) grass = '#82ba5e';
    const treeSets = traits.length ? traits.map(t => ({ shape: t.shape, cols: t.trees })) : [{ shape: 'round', cols: DEFAULT_TREES }];
    const flowerCols = traits.length ? [...new Set(traits.flatMap(t => t.flowers).concat([fav]))] : ['#fff', '#ffd23f', fav];
    const job = D.job(ans);
    const manual = Array.isArray(ans.deco);
    const rec = [], recTiles = {};
    const occ = Array.from({ length: N }, () => Array(N).fill(0));
    const items = [];
    const tileType = {}; // 'path' | 'water' | 'sand'
    const used = [];
    PATH.forEach(([i, j]) => { tileType[i + ',' + j] = 'path'; occ[i][j] = 2; });
    for (let i = 1; i <= 3; i++) for (let j = 1; j <= 3; j++) occ[i][j] = 1;
    const free = (i, j, w = 1, h = 1) => { for (let a = i; a < i + w; a++) for (let b = j; b < j + h; b++) { if (a < 0 || b < 0 || a >= N || b >= N || occ[a][b]) return false; } return (i < PX && j < PY) === (i + w - 1 < PX && j + h - 1 < PY); };
    const take = (i, j, w = 1, h = 1) => { for (let a = i; a < i + w; a++) for (let b = j; b < j + h; b++) occ[a][b] = 1; };
    function spot(prefs, w = 1, h = 1) {
      for (const [i, j] of prefs) if (free(i, j, w, h)) { take(i, j, w, h); return [i, j]; }
      const [pi, pj] = prefs[0] || [5, 5];
      let best = null, bd = 1e9;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (free(i, j, w, h)) { const dd = (i - pi) ** 2 + (j - pj) ** 2 + r() * 0.5; if (dd < bd) { bd = dd; best = [i, j]; } }
      if (best) take(best[0], best[1], w, h);
      return best;
    }
    const depthOf = (x, y) => x + y - (zAt(x, y) ? 1 : 0);
    // 아이 생김새 (씨앗으로 정해짐)
    const kr = rng(seed + '|kid');
    const kj = (job && KID[job.id]) || {};
    const kidLook = { skin: ['#ffe2c8', '#f8d2b0', '#efc39c'][Math.floor(kr() * 3)], hair: ['#3b2a20', '#5a3a24', '#2a2626', '#7a4a2a', '#9a5a2e'][Math.floor(kr() * 5)], style: Math.floor(kr() * 4), o: kj.o || (fav === '#f6f3ea' ? '#f6f3ea' : fav), h: kj.h || 'flower', acc: kj.acc, fav };
    const ctx = { fav, grass, tree0: treeSets[0].cols[0], roof: job ? job.roof : '#5aa469', sym: job ? job.sym : 'star', flower: flowerCols[0], kid: kidLook };
    function at(cx, cy, scale, inner, dAdj = 0) { const z = zAt(cx, cy), q = lp(cx, cy, z); if (S3) S3.sprites.push({ x: cx, y: cy, z, s: scale, svg: inner }); items.push({ d: depthOf(cx, cy) + dAdj, svg: G(q[0], q[1], scale, inner) }); }
    function put(name, prefs, w = 1, h = 1, scale, label) {
      if (scale == null) scale = (w > 1 || name === 'hill' || name === 'jobsign') ? 1.15 : 1.3;
      if (!SP[name]) return null;
      const s = spot(prefs, w, h); if (!s) return null;
      if (name !== 'jobsign') rec.push([s[0], s[1], 'P.' + name]);
      at(s[0] + w / 2, s[1] + h / 2, scale, `<g data-k="${name}">${SP[name](ctx)}</g>`);
      if (label) used.push(label);
      return s;
    }

    // 3. 장소 → 지형 (왼쪽 모서리)
    const place = ans.place;
    if (manual) { /* 직접 꾸미기: 자동 배치 없음 */ }
    else if (place === 'sea') {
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
    if (place && !manual) used.push(((D.places.find(p => p.id === place) || {}).item) || '');
    if (!manual) Object.keys(tileType).forEach(k => { if (tileType[k] !== 'path') recTiles[k] = tileType[k]; });

    // 계단
    items.push({ d: 7.4, svg: stairs() });
    if (S3) S3.stairs = true;
    // 5. 직업 → 집 + 간판 + 도구 + 주인공
    const lift = inner => `<g transform="translate(0,${-PZ})">${inner}</g>`;
    if (job) {
      items.push({ d: 3.9, svg: lift(`<g data-k="house-${job.id}-${fav}">${A.house(job, fav, flowerCols[0])}</g>`) });
      if (S3) S3.house = { job, fav, flower: flowerCols[0] };
      put('jobsign', manual ? [[4, 4]] : [[4, 4], [3, 4]]);
      if (!manual) {
        put('mailbox', [[1, 4], [0, 4]]);
        const jslots = [[4, 1], [4, 3], [0, 5], [5, 1], [4, 0], [1, 5], [6, 4]];
        job.props.forEach((p, k) => put(p, jslots.slice(k).concat(jslots.slice(0, k))));
        used.push(...job.items);
      } else used.push(job.items[0]);
      at(2.62, 6.35, 1.35, `<g data-k="kid-${job.id}-${fav}">${kid(ctx.kid)}</g>`, 0.3);
    } else {
      items.push({ d: 3.9, svg: lift(construction()) });
      if (S3) S3.construction = true;
    }

    if (manual) {
      // 직접 꾸민 땅과 물건
      const T = ans.tiles && typeof ans.tiles === 'object' ? ans.tiles : {};
      for (const key of Object.keys(T).slice(0, 100)) {
        const m = /^(\d),(\d)$/.exec(key), t = TILE_OF[T[key]];
        if (!m || !t || tileType[key] === 'path' || A.reserved(+m[1], +m[2])) continue;
        tileType[key] = t;
      }
      const seen = new Set();
      for (const e of ans.deco.slice(0, MAX_DECO)) {
        if (!Array.isArray(e)) continue;
        const [i, j, id] = e;
        if (!Number.isInteger(i) || !Number.isInteger(j) || i < 0 || j < 0 || i >= N || j >= N || typeof id !== 'string') continue;
        const key = i + ',' + j;
        if (seen.has(key) || tileType[key] === 'path' || tileType[key] === 'water' || A.reserved(i, j)) continue;
        const it = decoItem(id, ctx, flowerCols); if (!it) continue;
        seen.add(key);
        at(i + .5, j + .5, it.scale, `<g data-k="d-${key}-${esc(id)}">${it.svg}</g>`, it.dAdj);
        used.push(it.label);
      }
    }
    // 2. 가치 → 한가운데 상징물
    if (!manual) (ans.values || []).forEach((id, k) => {
      const v = D.values.find(x => x.id === id); if (!v) return;
      const big = ['familytree', 'fountain', 'friendbench', 'recycle'].includes(v.prop);
      put(v.prop, k === 0 ? [[6, 2], [6, 3], [5, 2]] : [[3, 7], [2, 7], [7, 4]], big ? 2 : 1, big ? 2 : 1, 1, v.item);
    });

    // 1. 좋아하는 것 → 소품
    const likeSlots = [[8, 2], [7, 5], [5, 4], [8, 5], [6, 9], [4, 8], [9, 3], [8, 0], [5, 9]];
    if (!manual) (ans.likes || []).forEach((id, k) => { const l = D.likes.find(x => x.id === id); if (l) put(l.prop, likeSlots.slice(k * 2).concat(likeSlots), 1, 1, 1.3, l.item); });
    // 3-2. 물건 → 소품
    const thingSlots = [[5, 8], [9, 6], [3, 8], [8, 6], [9, 4], [3, 9]];
    if (!manual) (ans.things || []).forEach((id, k) => { const t = D.things.find(x => x.id === id); if (t) put(t.prop, thingSlots.slice(k * 2).concat(thingSlots), 1, 1, 1.3, t.label); });

    // 4. 성격 → 나무
    const treeSlots = [[0, 0], [0, 2], [2, 0], [0, 4], [4, 0], [6, 0], [0, 6], [9, 0], [0, 9], [8, 1], [7, 0], [5, 0], [1, 0], [0, 1], [0, 3], [3, 0], [9, 1]];
    const nTrees = manual ? 0 : 8 + (place === 'forest' ? 6 : 0) + (traits.some(t => t.id === 'calm' || t.id === 'gentle') ? 2 : 0);
    let ti = 0;
    for (const [i, j] of treeSlots) {
      if (ti >= nTrees) break;
      if (!free(i, j)) continue;
      take(i, j);
      const set = treeSets[ti % treeSets.length], col = set.cols[Math.floor(r() * set.cols.length)];
      at(i + 0.5 + (r() - .5) * .3, j + 0.5 + (r() - .5) * .3, 1.15 + r() * 0.4, `<g data-k="t-${set.shape}-${col}-${i}-${j}">${tree(set.shape, col, 1)}</g>`, 0.5);
      rec.push([i, j, `T.${set.shape === 'tall' ? 'cypress' : set.shape}.${col.slice(1)}`]);
      ti++;
    }
    if (place === 'forest' && !manual) {
      for (let n = 0; n < 7; n++) {
        const s = spot([[1 + Math.floor(r() * 3), 6 + Math.floor(r() * 4)]]); if (!s) break;
        const set = treeSets[n % treeSets.length], col = set.cols[n % set.cols.length];
        at(s[0] + 0.5, s[1] + 0.5, 0.85 + r() * 0.3, tree(n % 2 ? 'pine' : set.shape, n % 2 ? '#3f7d6e' : col, 1), 0.5);
        rec.push([s[0], s[1], n % 2 ? 'T.pine.3f7d6e' : `T.${set.shape === 'tall' ? 'cypress' : set.shape}.${col.slice(1)}`]);
      }
    }
    const neat = traits.some(t => t.id === 'neat');
    const bushCol = sh(grass, -.2);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (occ[i][j] || manual) continue;
      const front = i === N - 1 || j === N - 1;
      const roll = r();
      if (front && neat) { at(i + .5, j + .5, 1, shadow(14, 6) + blob([[0, -10, 10]], sh(grass, -.2))); rec.push([i, j, 'N.hedge']); continue; }
      if (roll < 0.16) { at(i + .5, j + .5, 0.85 + r() * 0.4, bush(r() < .5 ? bushCol : sh(bushCol, .1))); rec.push([i, j, 'N.bush']); }
      else if (roll < 0.66) {
        let f = '';
        const n = 3 + Math.floor(r() * 5);
        for (let k = 0; k < n; k++) f += flowerAt((r() - .5) * 34, (r() - .5) * 14, flowerCols[Math.floor(r() * flowerCols.length)], k + Math.floor(r() * 3));
        at(i + .5, j + .5, 1, f, -.1);
        if (r() < .7) rec.push([i, j, 'F.daisy.' + sh(flowerCols[Math.floor(r() * flowerCols.length)], 0).slice(1)]);
      } else if (roll < 0.73) { at(i + .5, j + .5, 0.7 + r() * .5, rock(), -.1); rec.push([i, j, 'N.rock']); }
    }
    // 앞쪽 울타리 (길·물가는 비워 둠)
    for (let j = 0; j < N; j++) {
      const a = tileType[(N - 1) + ',' + j], b = tileType[j + ',' + (N - 1)];
      if (!a) { items.push({ d: N + j + .2, svg: fence([N - .08, j], [N - .08, j + 1]) }); if (S3) S3.fences.push([N - .08, j, N - .08, j + 1, 0]); }
      if (!b) { items.push({ d: N + j + .2, svg: fence([j, N - .08], [j + 1, N - .08]) }); if (S3) S3.fences.push([j, N - .08, j + 1, N - .08, 0]); }
    }
    const amb = traits.map(t => t.ambient);
    return { items, tileType, grass, fav, flowerCols, amb, used: used.filter(Boolean), job, r, rec, recTiles, ctx };
  }

  /* ---------- 직접 꾸미기: 꾸미기 상자 ---------- */
  const MAX_DECO = 90;
  A.MAX_DECO = MAX_DECO;
  const TILE_OF = { p: 'path', w: 'water', s: 'sand', d: 'soil' };
  const TREE_SHAPES = [['round', '둥근 나무'], ['cypress', '사이프러스'], ['fruit', '사과나무'], ['blossom', '벚꽃나무'], ['maple', '단풍나무'], ['pine', '소나무'], ['willow', '버드나무'], ['wisteria', '등나무'], ['topiary', '동글 정원수'], ['mushroom', '버섯 나무'], ['lollipop', '사탕 나무'], ['swirl', '소용돌이 나무']];
  const TREE_COLORS = ['#86bb5a', '#6aa84f', '#a9cf6e', '#5e9a52', '#3f7d6e', '#f4a6c0', '#e98aab', '#f2b33d', '#e8792f', '#d9493a', '#e0b23a', '#b9a3e3', '#8a76c9', '#4fb5a8', '#65c1d6'];
  const FLOWER_KINDS = [['daisy', '꽃밭'], ['tulip', '튤립'], ['rose', '장미 덤불'], ['sunflower', '해바라기'], ['lavender', '라벤더']];
  const FLOWER_COLORS = ['#f28bb6', '#e5534b', '#f28c38', '#f5c842', '#ffffff', '#9a6fd6', '#6ec6f0', '#ff9ec4'];
  const NATURE = [['bush', '덤불'], ['hedge', '네모 울타리나무'], ['tuft', '풀숲'], ['fern', '고사리'], ['clover', '토끼풀'], ['reeds', '부들'], ['shroom', '꼬마 버섯'], ['rock', '바위'], ['stones', '징검돌']];
  const GROUND = [['p', '돌길'], ['w', '연못 물'], ['s', '모래'], ['d', '밭 흙'], ['g', '잔디(되돌리기)']];
  const GENERAL = ['bench', 'lamp', 'mailbox', 'birdhouse', 'birdbath', 'arch', 'fencex', 'fencey', 'potplant', 'pumpkins', 'well', 'signpost', 'haybale', 'sheep', 'cart', 'windmill'];
  const SP_LABEL = { easel: '이젤', piano: '피아노', goal: '축구 골대', books: '책 더미', grill: '바비큐 그릴', flask: '실험 탁자', doghouse: '강아지 집', dog: '강아지', cat: '고양이', bunny: '토끼', veggie: '텃밭', computer: '컴퓨터 책상', arcade: '오락기', stage: '작은 무대', workbench: '작업대', blocks: '퍼즐 블록', desk: '글쓰기 책상', tripod: '카메라', signpost: '표지판', swing: '그네', giftbox: '선물 상자', friendbench: '우정 벤치', familytree: '그네 달린 나무', fountain: '분수', windmill: '풍차', flagrock: '깃발 바위', birdhouse: '새집', balloons: '풍선 다발', sprout: '커다란 새싹', recycle: '분리수거함', scale: '저울 조각상', dove: '비둘기 조각상', well: '소원 우물', ambulance: '구급차', policecar: '경찰차', firetruck: '소방차', firstaid: '구급상자', toothstatue: '이빨 조각상', chalkboard: '칠판', globe: '지구본', dish: '안테나', telescope: '망원경', rocket: '로켓', plane: '비행기', windsock: '바람자루', robot: '로봇', crane: '크레인', sculpture: '조각상', mannequin: '마네킹', rack: '옷걸이', bigbook: '큰 그림책', spotlight: '무대 조명', ringlight: '링 조명', mic: '마이크', speaker: '스피커', discoball: '미러볼', clapper: '영화 슬레이트', trophy: '트로피', ball: '공', parasol: '파라솔 테이블', breadstall: '빵 가판대', coffeecart: '커피 수레', flowercart: '꽃 수레', potplant: '화분', scarecrow: '허수아비', haybale: '건초 더미', cone: '안전 고깔', hydrant: '소화전', bench: '벤치', digsite: '발굴터', chest: '보물 상자', barberpole: '이발소 기둥', aquarium: '수족관', fishbowl: '어항', flagpole: '깃대', mailbox: '우체통', bike: '자전거', guitar: '기타', kite: '연', balloon: '풍선', teddy: '곰 인형', skateboard: '스케이트보드', lamp: '가로등', sheep: '양', cart: '과일 수레', slide: '미끄럼틀', kiosk: '책 정자', hammock: '해먹', tent: '텐트', campfire: '모닥불', beachumbrella: '비치 파라솔', hill: '작은 언덕', pumpkins: '호박밭', arch: '꽃 아치', fencex: '울타리 ↘', fencey: '울타리 ↙', birdbath: '새 물그릇' };
  // 직업 갈래별로 더 꾸밀 수 있는 것
  const JOB_FAMILY = {
    vet: 'care', doctor: 'care', nurse: 'care', dentist: 'care', pharmacist: 'care',
    scientist: 'sci', astronaut: 'sci', programmer: 'sci', gamedev: 'sci', engineer: 'sci',
    architect: 'art', artist: 'art', designer: 'art', webtoon: 'art', writer: 'art', photographer: 'art',
    youtuber: 'show', singer: 'show', musician: 'show', dancer: 'show', actor: 'show',
    athlete: 'sport', chef: 'food', baker: 'food', barista: 'food',
    florist: 'nature', farmer: 'nature', zookeeper: 'nature', marine: 'nature',
    police: 'safe', firefighter: 'safe', lawyer: 'safe', archaeologist: 'explore', pilot: 'explore',
    teacher: 'school', ceo: 'biz', hairdresser: 'biz',
  };
  const JOB_SETS = {
    care: ['firstaid', 'ambulance', 'doghouse', 'toothstatue', 'potplant', 'bench', 'flowercart'],
    sci: ['flask', 'dish', 'telescope', 'robot', 'rocket', 'computer', 'globe', 'workbench'],
    art: ['easel', 'sculpture', 'desk', 'bigbook', 'tripod', 'books', 'blocks', 'mannequin', 'rack', 'crane'],
    show: ['mic', 'speaker', 'spotlight', 'discoball', 'clapper', 'piano', 'guitar', 'stage', 'ringlight', 'tripod'],
    sport: ['goal', 'trophy', 'ball', 'flagpole', 'bike', 'skateboard', 'bench'],
    food: ['grill', 'parasol', 'breadstall', 'coffeecart', 'veggie', 'pumpkins', 'cart'],
    nature: ['flowercart', 'veggie', 'scarecrow', 'haybale', 'sheep', 'bunny', 'dog', 'aquarium', 'fishbowl', 'birdhouse', 'pumpkins'],
    safe: ['policecar', 'firetruck', 'cone', 'hydrant', 'scale', 'flagpole', 'lamp'],
    explore: ['digsite', 'chest', 'plane', 'windsock', 'tent', 'campfire', 'telescope', 'signpost'],
    school: ['chalkboard', 'globe', 'books', 'bigbook', 'flagpole', 'desk', 'blocks'],
    biz: ['flagpole', 'giftbox', 'computer', 'desk', 'barberpole', 'mannequin', 'parasol', 'fountain'],
    dream: ['signpost', 'balloons', 'giftbox', 'flagrock', 'telescope'],
  };
  const PLACE_SET = { sea: ['beachumbrella'], river: ['bench'], mountain: ['hill', 'tent'], forest: ['tent', 'birdhouse'], playground: ['slide', 'swing'], library: ['kiosk', 'books'], home: ['hammock', 'teddy'], park: ['bench', 'lamp', 'fountain'], camping: ['tent', 'campfire'], cafe: ['parasol', 'coffeecart'], space: ['telescope', 'rocket'], school: ['flagpole', 'chalkboard'] };
  const BIG = ['familytree', 'fountain', 'friendbench', 'recycle', 'hill', 'windmill', 'stage', 'plane', 'firetruck', 'ambulance', 'policecar'];
  const hexOk = h => /^[0-9a-f]{6}$/i.test(h);
  function flowerPatch(kind, col, seed) {
    const r = rng(seed);
    let f = '';
    if (kind === 'sunflower') {
      for (const [x, y] of [[-8, 2], [6, -2], [0, 5]]) f += Ps(`M${x},${y} q-1,-14 0,-26`, '#5f9a3e', 1.8) + `<path d="M${x},${y - 10} q-8,-2 -9,-7 q6,0 9,7z M${x},${y - 14} q8,-2 9,-7 q-6,0 -9,7z" fill="#7bb35a"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => En(x + Math.cos(a * Math.PI / 180) * 5, y - 27 + Math.sin(a * Math.PI / 180) * 5, 3.2, 1.8, '#f5c842', `transform="rotate(${a} ${f1(x + Math.cos(a * Math.PI / 180) * 5)} ${f1(y - 27 + Math.sin(a * Math.PI / 180) * 5)})"`)).join('') + C(x, y - 27, 3.6, '#8a5a35', 'stroke-width=".6"');
      return shadow(14, 5) + f;
    }
    if (kind === 'lavender') {
      for (let k = 0; k < 7; k++) { const x = -14 + k * 4.6 + (r() - .5) * 2, y = (r() - .5) * 6, h = 14 + r() * 6; f += Ps(`M${f1(x)},${f1(y)} q-1,-${f1(h / 2)} ${f1((r() - .5) * 3)},-${f1(h)}`, '#6f9a5a', 1.1); for (let t = 0; t < 4; t++) f += En(x + (r() - .5) * 1.2, y - h + t * 2.4, 1.6, 2.2, t % 2 ? '#a58ad8' : '#8f74c9'); }
      return f;
    }
    if (kind === 'rose') return shadow(14, 5) + blob([[0, -9, 8], [-8, -5, 6.5], [8, -5, 6.5]], '#5f9a4a') + [[-6, -10], [3, -13], [8, -6], [-1, -5], [-9, -4]].map(([x, y]) => C(x, y, 2.6, col, 'stroke-width=".6"') + Ps(`M${x - 1.2},${y} a1.2,1.2 0 1 1 1.2,1.2`, sh(col, -.3), .6)).join('');
    const n = 5 + Math.floor(r() * 3);
    const cols = [col, col, kind === 'tulip' ? col : '#ffffff', sh(col, .25)];
    for (let k = 0; k < n; k++) f += flowerAt((r() - .5) * 34, (r() - .5) * 14, cols[k % cols.length], kind === 'tulip' ? 2 : k % 3 === 2 ? 0 : k);
    return f;
  }
  function natureItem(kind, grass) {
    const g = sh(grass || BASE_GRASS, -.2);
    switch (kind) {
      case 'bush': return bush(g);
      case 'hedge': return shadow(18, 7) + bx(-.38, -.38, 0, .76, .76, 16, sh(g, -.05), { top: sh(g, .1) }) + blob([[-8, -22, 5], [0, -25, 5.5], [8, -22, 5]], sh(g, .06));
      case 'tuft': return tuft(-6, 2, g) + tuft(4, -2, sh(g, .08)) + tuft(10, 4, g) + tuft(-12, -3, sh(g, -.05));
      case 'fern': return [-50, -20, 10, 40].map((a, k) => `<g transform="rotate(${a} 0 0)"><path d="M0,0 q-2,-10 0,-20" stroke="#4f8a3e" stroke-width="1.2" fill="none"/>${[4, 8, 12, 16].map(y => `<path d="M0,${-y} q-5,-1 -6,-4 M0,${-y} q5,-1 6,-4" stroke="#6aa84f" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}</g>`).join('');
      case 'clover': { let s = ''; const r = rng('clover'); for (let k = 0; k < 9; k++) { const x = (r() - .5) * 30, y = (r() - .5) * 12; s += [0, 120, 240].map(a => Cn(x + Math.cos(a * Math.PI / 180) * 1.8, y - 3 + Math.sin(a * Math.PI / 180) * 1.8, 1.9, '#6aa84f')).join(''); if (k % 3 === 0) s += Cn(x + 2, y - 7, 2, '#fbf6ea') + Cn(x + 2, y - 7, .8, '#f5c842'); } return s; }
      case 'reeds': return [-8, -3, 2, 7].map((x, k) => Ps(`M${x},${k % 2 * 3} q-1,-14 ${k - 1.5},-26`, '#6f9a4a', 1.4) + R(x + k - 3, -24 + k % 2 * 4, 3.4, 9, '#8a5a35', 1.7, 'stroke-width=".6"')).join('') + `<path d="M-12,2 q2,-12 -2,-18 M12,3 q-1,-10 3,-16" stroke="#7bb35a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      case 'shroom': return [[-7, 1, 1], [5, -2, .8], [1, 5, .65]].map(([x, y, s]) => G(x, y, s, shadow(6, 2.5) + R(-2.2, -8, 4.4, 8, '#f6ecd6', 2) + Pa('M-8,-7 C-8,-17 8,-17 8,-7 Q0,-4 -8,-7z', '#e5534b') + Cn(-3, -11, 1.4, '#fff') + Cn(3, -12, 1.1, '#fff'))).join('');
      case 'rock': return rock(1);
      case 'stones': return [[-12, -2], [0, 2], [11, -1]].map(([x, y]) => E(x, y, 6.5, 3.6, '#ddd4c0', 'stroke-width=".8"') + En(x - 1.5, y - 1.2, 3, 1.3, '#fff', 'opacity=".55"')).join('');
    }
    return '';
  }
  // 아이디 하나 → 그림
  function decoItem(id, ctx, flowerCols) {
    const p = id.split('.');
    if (p[0] === 'T' && TREES[p[1]] && hexOk(p[2] || '')) {
      const nm = (TREE_SHAPES.find(t => t[0] === p[1]) || [0, p[1] === 'tall' ? '포플러' : '나무'])[1];
      return { svg: tree(p[1], '#' + p[2], 1), scale: 1.2, dAdj: .5, label: nm };
    }
    if (p[0] === 'F' && FLOWER_KINDS.some(k => k[0] === p[1]) && hexOk(p[2] || '')) return { svg: flowerPatch(p[1], '#' + p[2], id), scale: 1, dAdj: -.1, label: FLOWER_KINDS.find(k => k[0] === p[1])[1] };
    if (p[0] === 'N' && NATURE.some(k => k[0] === p[1])) return { svg: natureItem(p[1], ctx.grass), scale: p[1] === 'rock' ? .9 : 1, dAdj: -.05, label: NATURE.find(k => k[0] === p[1])[1] };
    if (p[0] === 'P' && SP[p[1]] && p[1] !== 'jobsign') return { svg: SP[p[1]](ctx), scale: BIG.includes(p[1]) ? .9 : 1.25, dAdj: 0, label: SP_LABEL[p[1]] || '' };
    return null;
  }
  // 집·간판 자리 (꾸밀 수 없는 칸)
  A.reserved = (i, j) => (i >= 1 && i <= 3 && j >= 1 && j <= 3) || (i === 4 && j === 4);
  A.isPath = (i, j) => PATH.some(([a, b]) => a === i && b === j);
  // 화면 좌표 → 칸
  A.pick = function (sx, sy) {
    let x = (sx / HW + (sy + PZ) / HH) / 2, y = ((sy + PZ) / HH - sx / HW) / 2;
    if (x >= 0 && y >= 0 && x < PX && y < PY) return { i: Math.floor(x), j: Math.floor(y), z: PZ };
    x = (sx / HW + sy / HH) / 2; y = (sy / HH - sx / HW) / 2;
    if (x >= 0 && y >= 0 && x < N && y < N && !(x < PX && y < PY)) return { i: Math.floor(x), j: Math.floor(y), z: 0 };
    return null;
  };
  A.tileOutline = (i, j, bad) => { const z = zAt(i, j); return `<polygon class="cursor${bad ? ' bad' : ''}" points="${pts([[i, j, z], [i + 1, j, z], [i + 1, j + 1, z], [i, j + 1, z]])}" pointer-events="none"/>`; };
  // 답변에 따라 열리는 꾸미기 상자
  A.palette = function (ans) {
    ans = ans || {};
    const D = window.D, job = D.job(ans);
    const traits = (ans.traits || []).map(id => D.traits.find(t => t.id === id)).filter(Boolean);
    const P = k => ({ id: 'P.' + k, label: SP_LABEL[k] || k });
    const uniq = arr => { const seen = new Set(); return arr.filter(x => SP[x.id.slice(2)] && !seen.has(x.id) && seen.add(x.id)); };
    const mine = [];
    traits.forEach(t => mine.push({ shape: t.shape === 'tall' ? 'cypress' : t.shape, colors: t.trees, label: t.label }));
    const jobItems = job ? uniq(job.props.map(P).concat((JOB_SETS[JOB_FAMILY[job.id] || 'dream'] || []).map(P))) : [];
    const story = [];
    (ans.likes || []).forEach(id => { const l = D.likes.find(x => x.id === id); if (l) story.push(P(l.prop)); });
    (ans.things || []).forEach(id => { const t = D.things.find(x => x.id === id); if (t) story.push(P(t.prop)); });
    (ans.values || []).forEach(id => { const v = D.values.find(x => x.id === id); if (v) story.push(P(v.prop)); });
    (PLACE_SET[ans.place] || []).forEach(k => story.push(P(k)));
    return {
      trees: TREE_SHAPES.map(([id, label]) => ({ id: 'T.' + id, label })), treeColors: [...new Set(traits.flatMap(t => t.trees).concat(TREE_COLORS))].slice(0, 18), mine,
      flowers: FLOWER_KINDS.map(([id, label]) => ({ id: 'F.' + id, label, fixed: id === 'sunflower' || id === 'lavender' })), flowerColors: [...new Set(traits.flatMap(t => t.flowers).map(c => sh(c, 0)).concat(FLOWER_COLORS.map(c => sh(c, 0))))].slice(0, 12),
      nature: NATURE.map(([id, label]) => ({ id: 'N.' + id, label })),
      ground: GROUND.map(([id, label]) => ({ id: 'G.' + id, label })),
      job: jobItems, jobName: job ? (D.jobTitle(ans) || job.name) : '',
      story: uniq(story),
      general: GENERAL.map(P),
    };
  };
  A.unlocked = ans => { const p = A.palette(ans); return p.job.concat(p.story).map(x => x.label); };
  A.decoCtx = function (ans, seed) { return plan(Object.assign({}, ans, { deco: [] }), seed || 'x').ctx; };
  // 작은 그림 (꾸미기 상자 버튼)
  A.thumb = function (id, ctx) {
    let inner = '', vb = '-36 -70 72 80';
    if (id.startsWith('G.')) {
      const k = id.slice(2), fill = { p: '#f0e7d2', w: 'url(#dgWater)', s: '#f6e8c0', d: '#8a6a4c', g: BASE_GRASS }[k];
      inner = pg([[-.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0], [-.5, .5, 0]], fill) + (k === 'd' ? Ps('M-14,-2 L6,8 M-6,-6 L14,4', '#6e523a', 2) : '') + (k === 'w' ? Ps('M-8,0 l7,-1.5 M2,3 l6,-1.2', '#fff', 1.3) : '');
      vb = '-36 -24 72 48';
    } else {
      const it = decoItem(id, ctx, []); if (!it) return '';
      inner = G(0, 0, id.startsWith('T.') ? .95 : id.startsWith('P.') && BIG.includes(id.slice(2)) ? .62 : 1, it.svg);
      if (id.startsWith('T.')) vb = '-40 -100 80 108';
      else if (id.startsWith('F.') || id.startsWith('N.')) vb = '-30 -40 60 50';
    }
    return toned(`<svg viewBox="${vb}" aria-hidden="true"><g class="th">${inner}</g></svg>`);
  };
  // 추천 배치 (자동으로 채운 결과를 직접 꾸미기 형식으로)
  A.autoDeco = function (ans, seed) {
    const a = Object.assign({}, ans); delete a.deco; delete a.tiles;
    const p = plan(a, seed);
    const seen = new Set(), deco = [];
    for (const [i, j, id] of p.rec) { const k = i + ',' + j; if (seen.has(k) || A.reserved(i, j) || A.isPath(i, j)) continue; seen.add(k); deco.push([i, j, id]); }
    const tiles = {};
    Object.keys(p.recTiles).forEach(k => { tiles[k] = p.recTiles[k] === 'water' ? 'w' : 's'; });
    return { deco: deco.slice(0, MAX_DECO), tiles };
  };

  /* ---------- 땅(섬) 그리기 ---------- */
  // 두꺼운 흙 절벽 + 박힌 돌 + 늘어진 잔디
  // 흙 단면(깔끔한 동화책 스타일) 또는 돌 옹벽
  function slab(x0, y0, x1, y1, zT, zB, grass, r, lite, wall) {
    let s = '';
    const Lf = [[x0, y1, zT], [x1, y1, zT], [x1, y1, zB], [x0, y1, zB]], Rf = [[x1, y0, zT], [x1, y1, zT], [x1, y1, zB], [x1, y0, zB]];
    const H = zT - zB;
    if (wall) {
      s += lit(Lf, '#e2d6bc', 'dgL') + lit(Rf, '#c9bc9f', 'dgR');
      let d = '';
      for (let z = zB + 7, row = 0; z < zT - 2; z += 7, row++) { d += `M${P(x0, y1, z)} L${P(x1, y1, z)} M${P(x1, y1, z)} L${P(x1, y0, z)} `; }
      for (let z = zB, row = 0; z < zT - 2; z += 7, row++) {
        const z2 = Math.min(z + 7, zT - 3);
        for (let t = x0 + (row % 2 ? .25 : .55); t < x1; t += .6) d += `M${P(t, y1, z)} L${P(t, y1, z2)} `;
        for (let t = y0 + (row % 2 ? .25 : .55); t < y1; t += .6) d += `M${P(x1, t, z)} L${P(x1, t, z2)} `;
      }
      s += `<path d="${d}" stroke="#9c8c6c" stroke-width=".8" fill="none" opacity=".75"/>`;
      s += bx(x0, y1 - .02, zT - 3, x1 - x0 + .04, .1, 3, '#efe6d0', { noTop: true }) + bx(x1 - .02, y0, zT - 3, .1, y1 - y0, 3, '#e4d9c0', { noTop: true });
    } else {
      s += pg(Lf, 'url(#dgSoilL)') + pg(Rf, 'url(#dgSoilR)');
      if (!lite && H > 14) {
        [0.5].forEach(f => {
          const z = zT - H * f;
          let d = 'M' + P(x0, y1, z); for (let t = x0 + .5; t <= x1 + .01; t += .5) d += ' L' + P(t, y1, z + (Math.round(t * 2) % 2 ? 1.5 : -1.2));
          let d2 = 'M' + P(x1, y1, z); for (let t = y1 - .5; t >= y0 - .01; t -= .5) d2 += ' L' + P(x1, t, z + (Math.round(t * 2) % 2 ? 1.5 : -1.2));
          s += Ps(d, '#7a5a3c', .9, 'opacity=".5"') + Ps(d2, '#5a422c', .9, 'opacity=".5"');
        });
        const n = Math.round((x1 - x0 + y1 - y0) * H / 70);
        for (let k = 0; k < n; k++) {
          const left = k % 2 === 0, t = left ? x0 + .3 + r() * (x1 - x0 - .6) : y0 + .3 + r() * (y1 - y0 - .6), z = zB + 4 + r() * (H - 12);
          const q = left ? lp(t, y1, z) : lp(x1, t, z), rx = 2.5 + r() * 2.5, ry = 1.8 + r() * 1.2;
          s += E(q[0], q[1], rx, ry, left ? '#cbbd9f' : '#ad9f84', 'stroke-width=".7"');
        }
      }
    }
    // 잔디 테두리
    const lip = sh(grass, -.14);
    const band = (a, b) => pg([a, b, [b[0], b[1], b[2] - 4], [a[0], a[1], a[2] - 4]], lip, 'stroke-width=".8"');
    if (!wall) s += band([x0, y1, zT], [x1, y1, zT]) + band([x1, y0, zT], [x1, y1, zT]);
    return s;
  }
  function grassTop(x0, y0, x1, y1, z, grass, r, lite, skip) {
    const top = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
    let s = pg(top, grass) + pgn(top, 'url(#dgGrass)');
    if (!lite) {
      for (let k = 0; k < (x1 - x0) * (y1 - y0) / 7; k++) {
        const x = x0 + .6 + r() * (x1 - x0 - 1.2), y = y0 + .6 + r() * (y1 - y0 - 1.2); if (skip && skip(x, y)) continue;
        const q = lp(x, y, z), rx = 16 + r() * 22;
        s += En(q[0], q[1], rx, rx / 2, r() < .6 ? sh(grass, .1) : sh(grass, -.05), 'opacity=".5"');
      }
      // 풀잎 결
      let d = '';
      for (let k = 0; k < (x1 - x0) * (y1 - y0) * .9; k++) {
        const x = x0 + .15 + r() * (x1 - x0 - .3), y = y0 + .15 + r() * (y1 - y0 - .3); if (skip && skip(x, y)) continue;
        const q = lp(x, y, z); d += `M${f1(q[0] - 2)},${f1(q[1])} l1,-3 l1,3 l1.2,-2.4 `;
      }
      s += `<path d="${d}" stroke="${sh(grass, -.22)}" stroke-width=".7" fill="none" opacity=".6"/>`;
      s += Ps(`M${P(x0, y1, z)} L${P(x1, y1, z)} L${P(x1, y0, z)}`, sh(grass, .3), 1.6, 'opacity=".7"');
    }
    return s;
  }
  function tiles(tileType, keys, z, grass, r, lite) {
    let edge = '', fill = '', deco = '', joints = '';
    const isT = (i, j, t) => tileType[i + ',' + j] === t;
    for (const key of keys) {
      const [i, j] = key.split(',').map(Number), tt = tileType[key];
      const quad = (pad) => [[i - pad, j - pad, z], [i + 1 + pad, j - pad, z], [i + 1 + pad, j + 1 + pad, z], [i - pad, j + 1 + pad, z]];
      if (tt === 'path' || tt === 'sand') {
        edge += pgn(quad(.06), tt === 'path' ? '#d3c29c' : '#dcc48c');
        fill += pgn(quad(0), tt === 'path' ? '#f0e7d2' : '#f6e8c0');
        if (!lite && tt === 'path') {
          // 넓적한 판석 이음매
          const a = .45 + (r() - .5) * .2, b = .5 + (r() - .5) * .2, c2 = .5 + (r() - .5) * .3;
          joints += `M${P(i + a, j + .04, z)} L${P(i + a, j + b, z)} M${P(i + .04, j + b, z)} L${P(i + .96, j + b, z)} M${P(i + c2, j + b, z)} L${P(i + c2, j + .96, z)} `;
          if (r() < .5) { const q = lp(i + .2 + r() * .6, j + .2 + r() * .6, z); deco += Cn(q[0], q[1], .9, '#cbb994'); }
        }
        if (!lite && tt === 'sand') for (let k = 0; k < 3; k++) { const q = lp(i + r(), j + r(), z); deco += Cn(q[0], q[1], 1, '#d8bf86'); }
      } else if (tt === 'soil') {
        edge += pgn(quad(.04), '#6e523a');
        fill += pgn(quad(0), '#8d6d4e');
        deco += `<path d="M${P(i + .1, j + .3, z)} L${P(i + .9, j + .3, z)} M${P(i + .1, j + .62, z)} L${P(i + .9, j + .62, z)}" stroke="#6e523a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      } else if (tt === 'water') {
        fill += pgn(quad(0), 'url(#dgWater)');
        if (!isT(i - 1, j, 'water')) deco += pgn([[i, j, z], [i, j + 1, z], [i + .1, j + 1, z], [i + .1, j, z]], '#9c7a54') + pgn([[i + .1, j, z], [i + .1, j + 1, z], [i + .3, j + 1, z], [i + .3, j, z]], '#3f7fa8', 'opacity=".2"');
        if (!isT(i, j - 1, 'water')) deco += pgn([[i, j, z], [i + 1, j, z], [i + 1, j + .1, z], [i, j + .1, z]], '#a8865e') + pgn([[i, j + .1, z], [i + 1, j + .1, z], [i + 1, j + .3, z], [i, j + .3, z]], '#3f7fa8', 'opacity=".2"');
        if (!isT(i + 1, j, 'water')) deco += Ps(`M${P(i + 1, j, z)} L${P(i + 1, j + 1, z)}`, '#f3fbfd', 2);
        if (!isT(i, j + 1, 'water')) deco += Ps(`M${P(i, j + 1, z)} L${P(i + 1, j + 1, z)}`, '#f3fbfd', 2);
        if (!lite) {
          const q = lp(i + .55, j + .55, z);
          deco += `<path class="wave" d="M${f1(q[0] - 10)},${f1(q[1])} l7,-1.5 M${f1(q[0] + 2)},${f1(q[1] + 3)} l6,-1.2" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`;
          if (r() < .4) { const p2 = lp(i + .3 + r() * .4, j + .3 + r() * .4, z); deco += `<path d="M${f1(p2[0])},${f1(p2[1])} m-6,0 a6,3 0 1 0 12,0 a6,3 0 1 0 -12,0z M${f1(p2[0])},${f1(p2[1])} l5,-2" fill="#8cc070" stroke="${INK}" stroke-width=".7"/>`; if (r() < .5) deco += Cn(p2[0] - 2, p2[1] - 2, 2, '#ffc2d6', `stroke="${INK}" stroke-width=".5"`); }
        }
      }
    }
    return edge + fill + (joints ? `<path d="${joints}" stroke="#c9b68e" stroke-width=".9" fill="none"/>` : '') + deco;
  }
  // 나무 울타리 (a→b 직선)
  function fence(a, b, z = 0, col = '#a57d55') {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (LITE ? 1 : .5)));
    let s = '';
    const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (const zz of (LITE ? [9] : [5, 10])) s += `<line ${seg([a[0], a[1], z + zz], [b[0], b[1], z + zz])} stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><line ${seg([a[0], a[1], z + zz], [b[0], b[1], z + zz])} stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
    for (let k = 0; k <= n; k++) { const [x, y] = at(k / n), q = lp(x, y, z); s += R(q[0] - 1.6, q[1] - 14, 3.2, 14, sh(col, k % 2 ? -.08 : 0), .8, 'stroke-width=".8"'); }
    return s;
  }
  A.fence = fence;
  function island(grass, tileType, r, opts = {}) {
    const Dp = opts.depth || 34, lite = !!opts.lite;
    let s = '';
    if (!lite) { const c = lp(N / 2 + .6, N / 2 + .6, -Dp); s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] + 6)}" rx="${N * HW * 1.05}" ry="${N * HH * .95}" fill="url(#dgIsle)"/>`; }
    if (!opts.flat) s += slab(0, 0, N, N, 0, -Dp, grass, r, lite);
    const onPlat = (x, y) => x < PX + .3 && y < PY + .3;
    s += grassTop(0, 0, N, N, 0, grass, r, lite, onPlat);
    const keys = Object.keys(tileType);
    const low = keys.filter(k => { const [i, j] = k.split(',').map(Number); return !(i < PX && j < PY); });
    const high = keys.filter(k => { const [i, j] = k.split(',').map(Number); return i < PX && j < PY; });
    s += tiles(tileType, low, 0, grass, r, lite);
    if (!lite) for (let k = 0; k < 40; k++) { const i = Math.floor(r() * N), j = Math.floor(r() * N); if (tileType[i + ',' + j] || (i < PX && j < PY)) continue; const q = lp(i + r(), j + r()); s += tuft(q[0], q[1], sh(grass, -.2)); }
    // 뒤쪽 울타리
    s += fence([PX, 0.1], [N - .1, 0.1], 0) + fence([0.1, PY], [0.1, N - .1], 0);
    // 2층 언덕 (돌 옹벽)
    const g2 = sh(grass, .04);
    s += slab(0, 0, PX, PY, PZ, 0, g2, r, lite, true);
    s += grassTop(0, 0, PX, PY, PZ, g2, r, lite);
    s += tiles(tileType, high, PZ, g2, r, lite);
    if (!lite) for (let k = 0; k < 14; k++) { const x = r() * PX, y = r() * PY; if (x > .8 && x < 4.2 && y > .8 && y < 4.2) continue; const q = lp(x, y, PZ); s += tuft(q[0], q[1], sh(g2, -.2)); }
    s += fence([0.1, 0.1], [PX - .1, 0.1], PZ) + fence([0.1, 0.1], [0.1, PY - .1], PZ);
    return s;
  }

  function ambient(kinds, r) {
    let s = '';
    const uniq = [...new Set(kinds)];
    uniq.forEach(k => {
      for (let n = 0; n < 5; n++) {
        const x = -260 + r() * 520, y = -60 + r() * 260, dl = (r() * 6).toFixed(1);
        const at = (cls, inner, dy = 0) => `<g transform="translate(${f1(x)},${f1(y + dy)})"><g class="amb ${cls}" style="animation-delay:-${dl}s">${inner}</g></g>`;
        if (k === 'butterfly') s += at('fly', `<g class="flap"><path d="M0,0 C-8,-10 -11,3 0,1 C11,3 8,-10 0,0z" fill="${['#ffd23f', '#ff9ec4', '#fff'][n % 3]}" stroke="${INK}" stroke-width=".8"/><circle cx="-4" cy="-3" r="1.2" fill="#fff" opacity=".8"/></g>`);
        if (k === 'firefly') s += at('glowdot', `<circle r="7" fill="url(#dgGlow)"/><circle r="2.2" fill="#fff59a"/>`);
        if (k === 'petal') s += at('fall', `<path d="M0,0 q4,-4 7,0 q-3,4 -7,0z" fill="#ffc2d6" stroke="${INK}" stroke-width=".5"/>`, -120);
        if (k === 'leaf') s += at('fall', `<path d="M0,0 q4,-5 8,0 q-4,5 -8,0z" fill="#f2a03d" stroke="${INK}" stroke-width=".5"/>`, -120);
        if (k === 'sparkle') s += at('twinkle', sp(star5(0, 0, 5.5, 2), '#fff7b0'));
        if (k === 'bubble') s += at('rise', `<circle r="${f1(3 + r() * 4)}" fill="#e8f8ff" fill-opacity=".45" stroke="#9fd3f0" stroke-width="1"/><circle cx="-1.5" cy="-1.5" r="1.2" fill="#fff"/>`, 60);
        if (k === 'bird' && n < 3) s += at('glide', `<path d="M-7,0 q3,-4 7,0 q4,-4 7,0" fill="none" stroke="${INK}" stroke-width="1.6"/>`, -110);
      }
    });
    return `<g class="ambient" pointer-events="none">${s}</g>`;
  }

  // 정원 하나의 <g> (원점은 섬 꼭대기 모서리)
  A.gardenGroup = function (ans, seed, opts = {}) {
    const keep = LITE;
    LITE = !!opts.lite;
    const p = plan(ans, seed);
    const r = rng(seed + '|island');
    let s = island(p.grass, p.tileType, r, opts);
    p.items.sort((a, b) => a.d - b.d);
    s += p.items.map(it => it.svg).join('');
    LITE = keep;
    if (!opts.lite && !opts.noAmbient) s += ambient(p.amb, r);
    return { svg: s, plan: p };
  };
  A.garden = function (ans, seed, opts = {}) {
    const g = A.gardenGroup(ans, seed, opts);
    const vb = opts.viewBox || '-345 -150 690 560';
    return { svg: toned(`<svg class="garden-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(opts.label || '정원')}">${A.defs}${g.svg}</svg>`), plan: g.plan };
  };
  A.used = function (ans, seed) { return plan(ans, seed).used; };

  /* ---------- 3D용 장면 자료 ---------- */
  // 같은 정원 설계를 3D 화면에서 쓰도록 위치·그림 조각으로 내보냄 (그림자는 3D가 따로 그림)
  A.scene = function (ans, seed, opts = {}) {
    let a = ans || {};
    const keep = LITE; LITE = !!opts.lite;
    if (!Array.isArray(a.deco) && (a.job || a.jobText || (a.likes || []).length)) a = Object.assign({}, a, A.autoDeco(a, seed));
    S3 = { sprites: [], fences: [], house: null, construction: false, stairs: false };
    NOSH = true;
    let p;
    try { p = plan(a, seed); } finally { NOSH = false; LITE = keep; }
    const out = S3; S3 = null;
    out.fences.push([PX, .1, N - .1, .1, 0], [.1, PY, .1, N - .1, 0], [.1, .1, PX - .1, .1, PZ], [.1, .1, .1, PY - .1, PZ]);
    out.sprites.forEach(sp => { sp.svg = toned(sp.svg); });
    if (out.house) out.house.emblem = toned(emblem(0, 0, out.house.job.sym, 13));
    return Object.assign(out, { tiles: p.tileType, grass: tone(p.grass), fav: p.fav, job: p.job, amb: p.amb, used: p.used, N, PX, PY, PZ });
  };
  A.toned = toned;
  A.sprite3 = (name, ctx) => { NOSH = true; try { return SP[name] ? toned(SP[name](ctx || {})) : ''; } finally { NOSH = false; } };
  A.tree3 = (shape, col, lite) => { NOSH = true; const k = LITE; LITE = !!lite; try { return toned(shape === 'cypress' ? cypress(col) : shape === 'bush' ? bush(col) : (TREES[shape] || TREES.round)(col)); } finally { NOSH = false; LITE = k; } };
  A.emptySign = () => toned(R(-2, -30, 4, 30, '#8c6748') + R(-30, -46, 60, 22, '#f6efdf', 3) + `<text x="0" y="-31" font-size="12" text-anchor="middle" fill="${INK}" font-family="Jua, sans-serif">빈 집터</text>`);
  A.V = { S: N + 3, ROAD: 3, N, PX, PY, PZ };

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
  // 밭 하나: 흙 이랑 + 작물 + 울타리
  function field(x0, y0, w, h, crop, r) {
    let s = '';
    const quad = [[x0, y0, 0], [x0 + w, y0, 0], [x0 + w, y0 + h, 0], [x0, y0 + h, 0]];
    if (crop === 'wheat') {
      s += pg(quad, '#e9cf7c');
      let d = ''; for (let t = .35; t < h; t += .35) d += `M${P(x0 + .1, y0 + t, 0)} L${P(x0 + w - .1, y0 + t, 0)} `;
      s += `<path d="${d}" stroke="#c9a24e" stroke-width="1" fill="none"/>`;
      let e = ''; for (let k = 0; k < w * h * 3; k++) { const q = lp(x0 + .15 + r() * (w - .3), y0 + .15 + r() * (h - .3)); e += `M${f1(q[0])},${f1(q[1])} l-1.5,-6 M${f1(q[0])},${f1(q[1])} l1.5,-6 `; }
      s += `<path d="${e}" stroke="#b8913e" stroke-width=".9" fill="none" opacity=".8"/>`;
    } else {
      s += pg(quad, '#8a6a4c');
      let d = ''; for (let t = .5; t < h; t += .5) d += `M${P(x0 + .15, y0 + t, 0)} L${P(x0 + w - .15, y0 + t, 0)} `;
      s += `<path d="${d}" stroke="#6e523a" stroke-width="2.4" fill="none"/>`;
      for (let a = .6; a < w - .2; a += .8) for (let b = .5; b < h - .2; b += 1) {
        const q = lp(x0 + a + (r() - .5) * .15, y0 + b + (r() - .5) * .15);
        if (crop === 'pumpkin') s += E(q[0], q[1] - 4, 6.5, 5, '#e98a3d', 'stroke-width=".9"') + Ps(`M${f1(q[0] - 2.5)},${f1(q[1] - 8.5)} q-1,4 0,8 M${f1(q[0] + 2.5)},${f1(q[1] - 8.5)} q1,4 0,8`, '#c96a28', .8) + Ln(q[0], q[1] - 9, q[0] + 1.5, q[1] - 12, '#6a8a3a', 1.6) + `<path d="M${f1(q[0] + 2)},${f1(q[1] - 10)} q5,-3 7,1 q-4,2 -7,-1z" fill="#7bb35a"/>`;
        else if (crop === 'melon') s += E(q[0], q[1] - 4, 6.5, 5, '#6aa04a', 'stroke-width=".9"') + Ps(`M${f1(q[0] - 3)},${f1(q[1] - 8)} q-1,4 0,8 M${f1(q[0])},${f1(q[1] - 9)} v9 M${f1(q[0] + 3)},${f1(q[1] - 8)} q1,4 0,8`, '#3f6e2e', 1.1) + En(q[0] - 2, q[1] - 6, 2, 1, '#fff', 'opacity=".5"');
        else s += `<path d="M${f1(q[0] - 5)},${f1(q[1])} q2,-8 5,-9 q3,1 5,9z" fill="#86bb5a" stroke="${INK}" stroke-width=".8"/>`;
      }
    }
    s += fence([x0, y0], [x0 + w, y0]) + fence([x0, y0], [x0, y0 + h]) + fence([x0 + w, y0], [x0 + w, y0 + h]) + fence([x0, y0 + h], [x0 + w, y0 + h]);
    return s;
  }
  A.village = function (gardens, opts = {}) {
    const L = A.villageLayout(gardens.length);
    const { k, c } = L;
    const span = k * S - ROAD;
    const r = rng('village|' + (opts.seed || ''));
    LITE = true;
    const lots = [];
    const ents = [];
    let ground = '';
    const M = 10, lo = -M, hi = span + M;
    const GR = '#a3cf68';
    // 바닥 땅 + 얇은 흙 단면
    ground += pg([[lo, lo, 0], [hi, lo, 0], [hi, hi, 0], [lo, hi, 0]], GR) + pgn([[lo, lo, 0], [hi, lo, 0], [hi, hi, 0], [lo, hi, 0]], 'url(#dgGrass)');
    ground += pg([[lo, hi, 0], [hi, hi, 0], [hi, hi, -22], [lo, hi, -22]], 'url(#dgSoilL)') + pg([[hi, lo, 0], [hi, hi, 0], [hi, hi, -22], [hi, lo, -22]], 'url(#dgSoilR)');
    for (let n = 0; n < (hi - lo) * (hi - lo) / 22; n++) { const q = lp(lo + 1 + r() * (hi - lo - 2), lo + 1 + r() * (hi - lo - 2)), rx = 40 + r() * 70; ground += En(q[0], q[1], rx, rx / 2, r() < .6 ? '#b2d97a' : '#97c35e', 'opacity=".45"'); }
    // 강: 마을 앞쪽을 가로질러 흐름
    const ry0 = span + ROAD + 2.2, ry1 = ry0 + 2.4;
    ground += pg([[lo, ry0 - .25, 0], [hi, ry0 - .25, 0], [hi, ry1 + .25, 0], [lo, ry1 + .25, 0]], '#d9cdb0');
    ground += pg([[lo, ry0, 0], [hi, ry0, 0], [hi, ry1, 0], [lo, ry1, 0]], 'url(#dgWater)');
    ground += pgn([[lo, ry0, 0], [hi, ry0, 0], [hi, ry0 + .35, 0], [lo, ry0 + .35, 0]], '#3f7fa8', 'opacity=".18"');
    for (let n = 0; n < (hi - lo) * 1.2; n++) { const q = lp(lo + r() * (hi - lo), ry0 + .4 + r() * (ry1 - ry0 - .8)); ground += `<path d="M${f1(q[0])},${f1(q[1])} l${f1(8 + r() * 10)},${f1(-2 - r() * 3)}" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>`; }
    ground += pg([[hi, ry0, 0], [hi, ry1, 0], [hi, ry1, -16], [hi, ry0, -16]], '#78b8d8');
    // 길: 집터 사이 격자 + 바깥 고리
    const road = (x0, y0, x1, y1) => pgn([[x0 - .08, y0 - .08, 0], [x1 + .08, y0 - .08, 0], [x1 + .08, y1 + .08, 0], [x0 - .08, y1 + .08, 0]], '#d3c29c') + pgn([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], '#efe6d0');
    let roads = '', joints = '';
    for (let b = 0; b <= k; b++) {
      const t0 = b * S - ROAD, t1 = b * S;
      roads += road(t0, -ROAD, t1, span + ROAD) + road(-ROAD, t0, span + ROAD, t1);
      for (let u = -ROAD; u < span + ROAD; u += 1) joints += `M${P(t0 + .05, u, 0)} L${P(t1 - .05, u, 0)} M${P(u, t0 + .05, 0)} L${P(u, t1 - .05, 0)} `;
    }
    // 강을 건너는 큰길과 들판으로 가는 길
    const bx0 = c * S - ROAD, bx1 = c * S;
    roads += road(bx0, span + ROAD, bx1, hi - .2);
    for (let u = span + ROAD; u < hi; u += 1) joints += `M${P(bx0 + .05, u, 0)} L${P(bx1 - .05, u, 0)} `;
    roads += road(bx0, lo + .2, bx1, -ROAD);
    ground += roads + `<path d="${joints}" stroke="#d6c7a4" stroke-width=".9" fill="none"/>`;
    // 다리
    const bridge = (() => {
      let t = bx(bx0 - .15, ry0 - .5, 0, ROAD + .3, ry1 - ry0 + 1, 5, '#b88a5c', { top: '#c99a6a' });
      let d = ''; for (let u = ry0 - .4; u < ry1 + .5; u += .25) d += `M${P(bx0 - .1, u, 5)} L${P(bx1 + .1, u, 5)} `;
      t += `<path d="${d}" stroke="#94693f" stroke-width=".8" fill="none"/>`;
      t += fence([bx0 - .1, ry0 - .5], [bx0 - .1, ry1 + .5], 5, '#9a6e48') + fence([bx1 + .1, ry0 - .5], [bx1 + .1, ry1 + .5], 5, '#9a6e48');
      return t;
    })();
    ents.push({ d: bx0 + ry1 + 1, svg: bridge });
    // 광장
    const pc = c * S + N / 2;
    const pq = lp(pc, pc);
    const prx = (N / 2 + 0.6) * HW * 1.414, pry = (N / 2 + 0.6) * HH * 1.414;
    ground += En(pq[0], pq[1], prx, pry, '#efe6d0', `stroke="${INK}" stroke-width="1.05"`);
    [.82, .62, .42].forEach(f => { ground += En(pq[0], pq[1], prx * f, pry * f, 'none', `stroke="#d3c29c" stroke-width="1.6"`); });
    for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; ground += `<line x1="${f1(pq[0] + Math.cos(t) * prx * .42)}" y1="${f1(pq[1] + Math.sin(t) * pry * .42)}" x2="${f1(pq[0] + Math.cos(t) * prx * .99)}" y2="${f1(pq[1] + Math.sin(t) * pry * .99)}" stroke="#d9cba8" stroke-width="1.2"/>`; }
    ents.push({ d: pc * 2 - 1, svg: G(pq[0] - 60, pq[1] - 10, 2.2, SP.fountain({ fav: '#93cde4' })) });
    ents.push({ d: pc * 2 - 3, svg: G(pq[0] + 90, pq[1] - 40, 1.9, tree('round', '#86bb5a', 1)) });
    ents.push({ d: pc * 2 - 4, svg: G(pq[0] - 150, pq[1] - 30, 1.5, cypress('#5e9a52')) });
    ents.push({ d: pc * 2 + 2, svg: G(pq[0] + 40, pq[1] + 70, 1.6, SP.bench({})) });
    ents.push({ d: pc * 2 + 2, svg: G(pq[0] - 120, pq[1] + 40, 1.6, SP.lamp({})) });
    ents.push({ d: pc * 2 + 3, svg: G(pq[0] + 150, pq[1] + 20, 1.6, SP.lamp({})) });
    ents.push({ d: pc * 2 + 1, svg: G(pq[0] + 120, pq[1] + 50, 1.6, SP.cart({})) });
    // 학급 간판
    const signName = esc(opts.className || '우리 반 마을');
    ents.push({ d: pc * 2 + 4, svg: G(pq[0], pq[1] + 120, 1, R(-4, -70, 8, 70, '#8c6748') + R(-150, -128, 300, 64, '#f6efdf', 8) + R(-142, -120, 284, 48, 'none', 5, 'stroke-dasharray="4 4"') + `<text x="0" y="-86" font-size="30" text-anchor="middle" fill="${INK}" font-family="Jua, 'Gowun Dodum', sans-serif">${signName}</text>`) });
    // 가로등
    for (let bi = 0; bi <= k; bi++) for (let bj = 0; bj <= k; bj++) {
      const x = bi * S - ROAD / 2, y = bj * S - ROAD / 2;
      const q = lp(x + 1.7, y + 1.7);
      ents.push({ d: x + y + 3.4, svg: G(q[0], q[1], 1.3, SP.lamp({})) });
    }
    // 집터
    L.cells.forEach((cell, idx) => {
      const ox = cell.bi * S, oy = cell.bj * S;
      const g = gardens[idx];
      const q = lp(ox, oy);
      let inner;
      if (g) inner = A.gardenGroup(g.locked ? g.answers : {}, g.id, { lite: true, flat: true }).svg;
      else inner = emptyLot(r);
      const top = lp(ox + 2.5, oy + 2.5, 150);
      ents.push({ d: ox + oy + N, svg: `<g class="lot${g ? ' has' : ''}" ${g ? `data-id="${esc(g.id)}"` : ''} transform="translate(${f1(q[0])},${f1(q[1])})">${inner}${g ? `<polygon class="hit" points="${pts([[0, 0, 0], [N, 0, 0], [N, N, 0], [0, N, 0]])}" fill="transparent"/>` : ''}</g>` });
      lots.push({ id: g ? g.id : null, x: top[0], y: top[1], cx: lp(ox + N / 2, oy + N / 2)[0], cy: lp(ox + N / 2, oy + N / 2)[1] });
    });
    // 바깥 들판: 뒤쪽(밀밭+풍차), 오른쪽(목장), 강 건너(호박·수박밭)
    LITE = true;
    const crops = ['pumpkin', 'melon', 'wheat', 'veg'];
    const fieldRow = (x0, x1, y0, h, axis) => {
      let t = x0, n = 0;
      while (t < x1 - 2.5) {
        const w = Math.min(3 + Math.floor(r() * 3), x1 - t);
        if (axis === 'x') { if (!(t + w > bx0 - .3 && t < bx1 + .3)) ents.push({ d: t + y0 + (w + h) / 2, svg: field(t, y0, w, h, crops[(n + Math.floor(r() * 2)) % 4], r) }); }
        else ents.push({ d: y0 + t + (w + h) / 2, svg: field(y0, t, h, w, crops[(n + 1) % 4], r) });
        t += w + 1; n++;
      }
    };
    fieldRow(lo + 2.5, hi - 2, ry1 + 1, Math.min(3, hi - ry1 - 3.5), 'x');
    fieldRow(lo + 3, span + ROAD, lo + 3.5, 3, 'x');
    fieldRow(-ROAD + 1, span - 1, span + ROAD + 1.2, 3.5, 'y');
    // 풍차
    const mills = [[lo + 2.8, -ROAD - 2.2], [span * .7, lo + 2], [span + ROAD + 4.6, span * .35], [span + ROAD + 6, -2]];
    mills.forEach(([x, y], i) => { const q = lp(x, y); ents.push({ d: x + y, svg: G(q[0], q[1], 1.9 - (i % 2) * .2, SP.windmill({ roof: ['#d9875a', '#c96a4f', '#7a83c0', '#d9875a'][i] })) }); });
    // 양
    for (let n = 0; n < 7; n++) { const x = span + ROAD + 1.5 + r() * 3, y = span * .55 + r() * span * .4, q = lp(x, y); ents.push({ d: x + y, svg: G(q[0], q[1], 1.3, `<g transform="scale(${r() < .5 ? -1 : 1},1)">${SP.sheep({})}</g>`) }); }
    // 숲 테두리: 사이프러스 + 둥근 나무
    const cyCols = ['#5e9a52', '#4f8a4e', '#6aa65a', '#578f4c'], rdCols = ['#86bb5a', '#9cc96a', '#78ad52', '#a9cf6e'];
    for (let x = lo + 0.5; x < hi; x += 1.25) for (let y = lo + 0.5; y < hi; y += 1.25) {
      const edge = Math.min(x - lo, y - lo, hi - x, hi - y);
      if (edge > 2.2) continue;
      if (y > ry0 - 1 && y < ry1 + 1) continue;
      if (x > bx0 - .5 && x < bx1 + .5 && (y > hi - 3 || y < lo + 3)) continue;
      const jx = x + (r() - .5) * .6, jy = y + (r() - .5) * .6, q = lp(jx, jy);
      const cy = r() < .55;
      ents.push({ d: jx + jy, svg: G(q[0], q[1], 1.1 + r() * .45, cy ? cypress(cyCols[Math.floor(r() * 4)]) : tree('round', rdCols[Math.floor(r() * 4)], 1)) });
    }
    // 강가 나무
    for (let x = lo + 3; x < hi - 2; x += 3 + r() * 3) { if (x > bx0 - 1.5 && x < bx1 + 1.5) continue; const q = lp(x, ry0 - .9); ents.push({ d: x + ry0 - .9, svg: G(q[0], q[1], 1.1, r() < .5 ? cypress('#5e9a52') : tree('round', '#9cc96a', 1)) }); }
    LITE = false;
    ents.sort((a, b) => a.d - b.d);
    const tl = lp(lo, hi), br = lp(hi, lo), t0 = lp(lo, lo), b0 = lp(hi, hi);
    const vb = { x: tl[0] - 40, y: t0[1] - 160, w: br[0] - tl[0] + 80, h: b0[1] - t0[1] + 220 };
    const svg = toned(`<svg class="village-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" width="${vb.w}" height="${vb.h}">${A.defs}${ground}${ents.map(e => e.svg).join('')}</svg>`);
    return { svg, lots, vb, plaza: { x: pq[0], y: pq[1] } };
  };
  function emptyLot(r) {
    let s = pg([[0.3, 0.3, 0], [N - 0.3, 0.3, 0], [N - 0.3, N - 0.3, 0], [0.3, N - 0.3, 0]], '#b2d97a');
    s += fence([0.3, 0.3], [N - .3, 0.3]) + fence([0.3, 0.3], [0.3, N - .3]);
    for (let n = 0; n < 6; n++) { const i = 1 + r() * (N - 2), j = 1 + r() * (N - 2), q = lp(i, j); s += G(q[0], q[1], .9 + r() * .4, n % 3 ? bush('#86bb5a') : tree('round', '#9cc96a', 1)); }
    const q = lp(N / 2, N / 2); s += G(q[0], q[1], 1.2, R(-2, -30, 4, 30, '#8c6748') + R(-30, -46, 60, 22, '#f6efdf', 3) + `<text x="0" y="-31" font-size="12" text-anchor="middle" fill="${INK}" font-family="Jua, sans-serif">빈 집터</text>`);
    s += fence([N - .3, 0.3], [N - .3, N - .3]) + fence([0.3, N - .3], [N - .3, N - .3]);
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
