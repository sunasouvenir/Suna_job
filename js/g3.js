/* 꿈의 정원 마을 — 3D 화면 (Three.js)
   정원 설계(A.scene)를 그대로 받아 입체로 세움.
   - 나무·꽃·소품: 원래 그림을 그대로 세운 종이 인형(빌보드)
   - 집·언덕·울타리·계단·풍차: 진짜 입체 모형
   - 손가락/마우스로 360도 돌려 보기, 확대, 이동 */
import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { mergeGeometries } from '../vendor/three/BufferGeometryUtils.js';

const A = window.A;
const NS = 'http://www.w3.org/2000/svg';
const K = 1 / 38;      // 그림 1px → 세계 단위
const KZ = 1 / 40;     // 높이 1px → 세계 단위
const N = A.N, PX = 5, PY = 5, PZ = 26, PH = PZ * KZ;
const INK = '#6b4c3b';

/* ---------- 색 ---------- */
const hex6 = c => (c && c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c || '#ffffff');
const tn = c => A.tone(hex6(c));
const sh = (c, a) => A.sh(hex6(c), a);
function ink(f) {
  const a = sh(f, -.42), n1 = parseInt(a.slice(1), 16), n2 = parseInt(INK.slice(1), 16), m = .35;
  const mix = s => Math.round(((n1 >> s) & 255) * (1 - m) + ((n2 >> s) & 255) * m);
  return '#' + ((1 << 24) | (mix(16) << 16) | (mix(8) << 8) | mix(0)).toString(16).slice(1);
}
const W3 = (x, y, z = 0) => new THREE.Vector3(x, z * KZ, y); // 타일 x,y + 높이(px)

/* ---------- 그림 조각 → 텍스처 묶음(아틀라스) ---------- */
const PAGE = 2048, PAD = 3;
let mHost = null;
function measure(list) {
  if (!mHost) {
    mHost = document.createElementNS(NS, 'svg');
    mHost.setAttribute('aria-hidden', 'true');
    mHost.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden;pointer-events:none');
    document.body.appendChild(mHost);
  }
  mHost.innerHTML = A.defs + list.map(s => `<g>${s}</g>`).join('');
  const gs = [...mHost.children].filter(e => e.tagName.toLowerCase() === 'g');
  const xs = new XMLSerializer();
  const out = gs.map(g => { try { const b = g.getBBox(); return b.width > 0 && b.height > 0 ? { x: b.x, y: b.y, w: b.width, h: b.height, xml: xs.serializeToString(g) } : null; } catch (e) { return null; } });
  mHost.innerHTML = '';
  return out;
}
function loadImg(src) {
  return new Promise(ok => { const img = new Image(); img.onload = () => ok(img); img.onerror = () => ok(null); img.src = src; });
}
let useData = false; // blob: 주소가 막힌 곳에서는 data: 주소로
async function drawSvg(ctx, svg) {
  let img = null;
  if (!useData) {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img = await loadImg(url); URL.revokeObjectURL(url);
    if (!img) useData = true;
  }
  if (!img) img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  if (!img) { console.warn('g3: 그림 묶음을 그리지 못했어요'); return; }
  try { ctx.drawImage(img, 0, 0); } catch (e) { /* 그릴 수 없음 */ }
}
class Atlas {
  constructor(res) { this.res = res; this.pages = []; this.map = new Map(); this.q = Promise.resolve(); }
  page() {
    const c = document.createElement('canvas'); c.width = c.height = PAGE;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.premultiplyAlpha = true; tex.anisotropy = 4; tex.userData.shared = true;
    const pg = { c, ctx: c.getContext('2d'), tex, x: 0, y: 0, rowH: 0, id: this.pages.length };
    this.pages.push(pg); return pg;
  }
  ensure(list) { const run = () => this._ensure(list); return (this.q = this.q.then(run, run)); }
  async _ensure(list) {
    const need = [...new Set(list)].filter(s => s && !this.map.has(s));
    if (!need.length) return;
    const boxes = measure(need), todo = new Map();
    need.forEach((s, i) => {
      const b = boxes[i]; if (!b) { this.map.set(s, null); return; }
      const bx = b.x - PAD, by = b.y - PAD, bw = b.w + PAD * 2, bh = b.h + PAD * 2;
      let r = this.res, pw = Math.ceil(bw * r), ph = Math.ceil(bh * r);
      const mx = 900;
      if (pw > mx || ph > mx) { r *= Math.min(mx / pw, mx / ph); pw = Math.ceil(bw * r); ph = Math.ceil(bh * r); }
      let pg = this.pages[this.pages.length - 1] || this.page();
      if (pg.x + pw + 4 > PAGE) { pg.x = 0; pg.y += pg.rowH + 4; pg.rowH = 0; }
      if (pg.y + ph + 4 > PAGE) pg = this.page();
      const px = pg.x + 2, py = pg.y + 2;
      pg.x += pw + 4; pg.rowH = Math.max(pg.rowH, ph);
      const e = { xml: b.xml, page: pg.id, px, py, pw, ph, r, bx, by, bw, bh, u0: px / PAGE, u1: (px + pw) / PAGE, v0: 1 - (py + ph) / PAGE, v1: 1 - py / PAGE };
      this.map.set(s, e);
      b.xml = null;
      if (!todo.has(pg)) todo.set(pg, []);
      todo.get(pg).push([s, e]);
    });
    for (const [pg, items] of todo) {
      for (let k = 0; k < items.length; k += 160) {
        let body = '';
        for (const [, e] of items.slice(k, k + 160)) body += `<g transform="translate(${e.px},${e.py}) scale(${e.r.toFixed(4)})"><g transform="translate(${(-e.bx).toFixed(2)},${(-e.by).toFixed(2)})">${e.xml}</g></g>`;
        await drawSvg(pg.ctx, `<svg xmlns="${NS}" width="${PAGE}" height="${PAGE}" viewBox="0 0 ${PAGE} ${PAGE}">${A.defs}${body}</svg>`);
      }
      pg.tex.needsUpdate = true;
      items.forEach(([, e]) => { e.xml = null; });
    }
  }
}
const ATLAS = {};
const atlasFor = res => (ATLAS[res] || (ATLAS[res] = new Atlas(res)));
const clean = s => s.replace(/ data-k="[^"]*"/g, '').replace(/ class="(smoke-puff|blink|twinkle|wave)"/g, '');

/* ---------- 세워 둔 그림 (빌보드) ---------- */
const BB_VS = `
attribute vec3 aPos; attribute vec4 aRect; attribute vec4 aUv; attribute float aBorn;
uniform float uTime; uniform float uTilt;
varying vec2 vUv;
void main() {
  vec3 cr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec2 h = vec2(cr.x, cr.z); float hl = max(length(h), 1e-4);
  vec3 right = vec3(h.x / hl, 0.0, h.y / hl);
  vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), cu, uTilt));
  float t = clamp((uTime - aBorn) / 0.55, 0.0, 1.0), u = t - 1.0;
  float g = 1.0 + 2.70158 * u * u * u + 1.70158 * u * u;
  vec2 q = (aRect.xy + position.xy * aRect.zw) * g;
  vec3 wp = aPos + right * q.x + up * q.y;
  vUv = mix(aUv.xy, aUv.zw, position.xy);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`;
const BB_FS = `
uniform sampler2D map;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(map, vUv);
  if (c.a < 0.1) discard;
  gl_FragColor = vec4(c.rgb / c.a, c.a);
  #include <colorspace_fragment>
}`;
const QUAD = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
})();
function bbMaterial(tex, U) {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uTime: U.uTime, uTilt: U.uTilt }, vertexShader: BB_VS, fragmentShader: BB_FS, alphaToCoverage: true, side: THREE.DoubleSide });
}
// items: { e (아틀라스 자리), p: Vector3, s, born, flip }
function billboards(atlas, items, U) {
  const group = new THREE.Group(), byPage = new Map();
  for (const it of items) { if (!it.e) continue; if (!byPage.has(it.e.page)) byPage.set(it.e.page, []); byPage.get(it.e.page).push(it); }
  for (const [pid, list] of byPage) {
    const g = new THREE.InstancedBufferGeometry();
    g.index = QUAD.index; g.setAttribute('position', QUAD.attributes.position);
    const n = list.length, P = new Float32Array(n * 3), R = new Float32Array(n * 4), UV = new Float32Array(n * 4), B = new Float32Array(n);
    list.forEach((it, i) => {
      const e = it.e, s = it.s * K;
      P.set([it.p.x, it.p.y, it.p.z], i * 3);
      const x0 = e.bx * s, w = e.bw * s;
      R.set(it.flip ? [-x0, -(e.by + e.bh) * s, -w, e.bh * s] : [x0, -(e.by + e.bh) * s, w, e.bh * s], i * 4);
      UV.set([e.u0, e.v0, e.u1, e.v1], i * 4);
      B[i] = it.born == null ? -100 : it.born;
    });
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(P, 3));
    g.setAttribute('aRect', new THREE.InstancedBufferAttribute(R, 4));
    g.setAttribute('aUv', new THREE.InstancedBufferAttribute(UV, 4));
    g.setAttribute('aBorn', new THREE.InstancedBufferAttribute(B, 1));
    g.instanceCount = n;
    const m = new THREE.Mesh(g, bbMaterial(atlas.pages[pid].tex, U));
    m.frustumCulled = false; m.renderOrder = 2;
    group.add(m);
  }
  return group;
}
// 둥근 그림자 (바닥에 붙음)
const SH_VS = `attribute vec3 aPos; attribute vec2 aSize; varying vec2 vP;
void main(){ vP = position.xy * 2.0 - 1.0; vec3 wp = aPos + vec3(vP.x * aSize.x, 0.0, vP.y * aSize.y); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`;
const SH_FS = `uniform vec3 uCol; uniform float uOp; varying vec2 vP;
void main(){ float d = length(vP); float a = (1.0 - smoothstep(0.25, 1.0, d)) * uOp; if (a <= 0.002) discard; gl_FragColor = vec4(uCol, a);
#include <colorspace_fragment>
}`;
function blobShadows(list, op = .3) {
  const g = new THREE.InstancedBufferGeometry();
  g.index = QUAD.index; g.setAttribute('position', QUAD.attributes.position);
  const P = new Float32Array(list.length * 3), S = new Float32Array(list.length * 2);
  list.forEach((s, i) => { P.set([s.x, s.y, s.z], i * 3); S.set([s.rx, s.ry], i * 2); });
  g.setAttribute('aPos', new THREE.InstancedBufferAttribute(P, 3));
  g.setAttribute('aSize', new THREE.InstancedBufferAttribute(S, 2));
  g.instanceCount = list.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color('#2f4a1c') }, uOp: { value: op } }, vertexShader: SH_VS, fragmentShader: SH_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.frustumCulled = false; m.renderOrder = 1;
  return m;
}

/* ---------- 입체 조각 모음 (색 칠한 모형) ---------- */
class Kit {
  constructor() { this.geos = []; this.lines = []; this.decals = []; this.sprites = []; this.smoke = []; this.spin = []; }
  put(geo, color, outline = true) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
    g.computeVertexNormals();
    const c = new THREE.Color(tn(color)), n = g.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    this.geos.push(g);
    if (outline) this.lines.push([new THREE.EdgesGeometry(g, 30), ink(color)]);
    return g;
  }
  // 타일 좌표 상자: x,y(모서리) w,d(타일) z,h(px)
  box(x, y, z, w, d, h, color, outline = true) {
    const g = new THREE.BoxGeometry(w, Math.max(h, .5) * KZ, d); g.translate(x + w / 2, (z + h / 2) * KZ, y + d / 2);
    return this.put(g, color, outline);
  }
  // 세계 좌표 두 점을 잇는 각목
  beam(p0, p1, t, color, outline = false, t2) {
    const d = new THREE.Vector3().subVectors(p1, p0), L = d.length(); if (L < 1e-4) return;
    const g = new THREE.BoxGeometry(t, t2 || t, L);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
    g.applyQuaternion(q); g.translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2);
    return this.put(g, color, outline);
  }
  // 기울어진 판(지붕): x0..x1 폭, (ya,za)→(yb,zb) 윗면, 두께 t
  slab(x0, x1, ya, za, yb, zb, t, color, outline = true, lift = 0) {
    const dy = (zb - za) * KZ, dz = yb - ya, L = Math.hypot(dy, dz);
    const phi = Math.atan2((za - zb) * KZ, dz);
    const g = new THREE.BoxGeometry(x1 - x0, t, L);
    g.rotateX(phi);
    let n = new THREE.Vector3(0, Math.cos(phi), Math.sin(phi)); if (n.y < 0) n.negate();
    const mid = new THREE.Vector3((x0 + x1) / 2, (za + zb) / 2 * KZ, (ya + yb) / 2).addScaledVector(n, -t / 2 + lift);
    g.translate(mid.x, mid.y, mid.z);
    return this.put(g, color, outline);
  }
  cyl(cx, cy, z, r, h, color, seg = 18, r2, outline = true) {
    const g = new THREE.CylinderGeometry(r2 == null ? r : r2, r, h * KZ, seg); g.translate(cx, (z + h / 2) * KZ, cy);
    return this.put(g, color, outline);
  }
  cone(cx, cy, z, r, h, color, seg = 18, rot = 0) {
    const g = new THREE.ConeGeometry(r, h * KZ, seg); if (rot) g.rotateY(rot); g.translate(cx, (z + h / 2) * KZ, cy);
    return this.put(g, color, true);
  }
  dome(cx, cy, z, r, color, sy = 1) {
    const g = new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, sy, 1); g.translate(cx, z * KZ, cy);
    return this.put(g, color, false);
  }
  ball(p, r, color) { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(p.x, p.y, p.z); return this.put(g, color, false); }
  // 박공 끝 삼각 벽 (용마루가 x 방향)
  prism(x, y, w, d, h, rh, color) {
    const y0 = y, y1 = y + d, ym = y + d / 2, z0 = h * KZ, z1 = (h + rh) * KZ, x0 = x, x1 = x + w;
    const v = [
      [x0, z0, y0], [x0, z0, y1], [x0, z1, ym],
      [x1, z0, y1], [x1, z0, y0], [x1, z1, ym],
      [x0, z0, y1], [x1, z0, y1], [x1, z1, ym], [x0, z0, y1], [x1, z1, ym], [x0, z1, ym],
      [x1, z0, y0], [x0, z0, y0], [x0, z1, ym], [x1, z0, y0], [x0, z1, ym], [x1, z1, ym],
    ].flat();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    return this.put(g, color, true);
  }
  // 벽에 붙는 상자: face S(앞,+y) N(뒤) E(오른,+x) W(왼); plane=벽 좌표; a1..a2 벽을 따라; z1..z2 px; out=벽에서 떨어진 거리
  fbox(face, plane, a1, a2, z1, z2, out, depth, color, outline = false) {
    const w = a2 - a1, am = (a1 + a2) / 2, h = (z2 - z1) * KZ, zc = (z1 + z2) / 2 * KZ;
    let g;
    if (face === 'S' || face === 'N') { g = new THREE.BoxGeometry(w, h, depth); g.translate(am, zc, plane + (face === 'S' ? out : -out)); }
    else { g = new THREE.BoxGeometry(depth, h, w); g.translate(plane + (face === 'E' ? out : -out), zc, am); }
    return this.put(g, color, outline);
  }
  decal(face, plane, a, z, size, svg, out = .05) {
    const p = face === 'S' ? W3(a, plane + out, z) : face === 'N' ? W3(a, plane - out, z) : face === 'E' ? W3(plane + out, a, z) : W3(plane - out, a, z);
    this.decals.push({ p, face, size, svg });
  }
  build(mat, lineMat) {
    const grp = new THREE.Group();
    if (this.geos.length) {
      const m = new THREE.Mesh(mergeGeometries(this.geos), mat);
      m.castShadow = true; m.receiveShadow = true; grp.add(m);
    }
    if (this.lines.length) {
      const pos = [], col = [];
      for (const [e, c] of this.lines) {
        const cc = new THREE.Color(c), a = e.attributes.position.array;
        for (let i = 0; i < a.length; i += 3) { pos.push(a[i], a[i + 1], a[i + 2]); col.push(cc.r, cc.g, cc.b); }
        e.dispose();
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      grp.add(new THREE.LineSegments(g, lineMat));
    }
    this.geos.forEach(g => g.dispose());
    return grp;
  }
}

/* ---------- 집 모형 ---------- */
const CREAM = '#f6efdf', GLASS = '#a9c2cf', TIMBER = '#8c6748';
function win(k, face, P, a1, a2, z1, z2, shut) {
  const am = (a1 + a2) / 2, zm = (z1 + z2) / 2, sw = (a2 - a1) * .42;
  if (shut) {
    k.fbox(face, P, a1 - .05 - sw, a1 - .05, z1 - 1, z2 + 1, .02, .035, shut, true);
    k.fbox(face, P, a2 + .05, a2 + .05 + sw, z1 - 1, z2 + 1, .02, .035, shut, true);
  }
  k.fbox(face, P, a1 - .05, a2 + .05, z1 - 2, z2 + 2, .012, .03, '#fbf6ea', true);
  k.fbox(face, P, a1, a2, z1, z2, .02, .03, GLASS);
  k.fbox(face, P, am - .022, am + .022, z1, z2, .035, .015, '#fbf6ea');
  k.fbox(face, P, a1, a2, zm - .9, zm + .9, .035, .015, '#fbf6ea');
  k.fbox(face, P, a1 - .1, a2 + .1, z1 - 4.5, z1 - 2, .05, .1, '#f4eddc', true);
}
function door(k, face, P, c, w, h, col) {
  k.fbox(face, P, c - w / 2 - .05, c + w / 2 + .05, 0, h + 2.5, .012, .03, '#fbf6ea', true);
  k.fbox(face, P, c - w / 2, c + w / 2, 0, h, .025, .035, col, true);
  k.fbox(face, P, c - w / 2 + .06, c + w / 2 - .06, h * .55, h * .85, .045, .01, sh(col, -.15));
  k.fbox(face, P, c + w / 2 - .09, c + w / 2 - .05, h * .42, h * .42 + 2, .05, .03, '#e8c35a');
  k.fbox(face, P, c - w / 2 - .12, c + w / 2 + .12, 0, 3, .16, .3, '#d9cdb0', true);
}
function flowerbox(k, face, P, a1, a2, col) {
  k.fbox(face, P, a1 - .04, a2 + .04, 7, 12, .07, .12, '#a8743f', true);
  for (let i = 0; i < 4; i++) {
    const a = a1 + (a2 - a1) * (i + .5) / 4, o = face === 'S' ? W3(a, P + .07, 14) : face === 'N' ? W3(a, P - .07, 14) : face === 'E' ? W3(P + .07, a, 14) : W3(P - .07, a, 14);
    k.ball(o, .055, i % 2 ? col : '#7cc26a');
  }
}
// 박공집 (용마루 x 방향, 앞 = +y)
function gable(k, x, y, w, d, h, rh, roof, wall, o = {}) {
  const ov = .26, ym = y + d / 2, X = x + w, t = .075;
  if (!o.noWalls) k.box(x, y, 0, w, d, h, wall);
  k.prism(x, y, w, d, h, rh, o.gableCol || wall);
  const yF = y + d + ov, yB = y - ov, zE = h - 5, zR = h + rh + 1.5;
  k.slab(x - ov, X + ov, ym, zR, yF, zE, t, roof);
  k.slab(x - ov, X + ov, ym, zR, yB, zE, t, sh(roof, -.06));
  // 기와 줄
  const dk = sh(roof, -.24);
  for (let i = 1; i <= 4; i++) {
    const f = i / 5;
    for (const yy of [yF, yB]) {
      const ya = ym + (yy - ym) * f, za = zR + (zE - zR) * f, yb = ym + (yy - ym) * (f + .045), zb = zR + (zE - zR) * (f + .045);
      k.slab(x - ov + .01, X + ov - .01, ya, za, yb, zb, .025, dk, false, .025);
    }
  }
  k.box(x - ov - .03, ym - .08, h + rh - 1, w + ov * 2 + .06, .16, 5, sh(roof, -.18));
  // 박공 테두리 (크림색 판)
  for (const xx of [x - ov + .03, X + ov - .03]) {
    k.beam(W3(xx, yF - .02, zE - .5), W3(xx, ym, zR + 1), .06, CREAM, true, .09);
    k.beam(W3(xx, yB + .02, zE - .5), W3(xx, ym, zR + 1), .06, CREAM, true, .09);
  }
  if (o.chimney !== false) {
    const cx = x + w * .72, cy = ym - .55, ch = rh * .75 + 26;
    k.box(cx, cy, h + rh * .3, .34, .34, ch, '#c98a6c');
    k.box(cx - .05, cy - .05, h + rh * .3 + ch, .44, .44, 4, '#a8684f');
    k.smoke.push(W3(cx + .17, cy + .17, h + rh * .3 + ch + 6));
  }
  if (o.timber !== false && !o.noWalls) {
    for (const [xx, s] of [[X + .012, 1], [x - .012, -1]]) {
      const b = (p0, p1) => k.beam(W3(xx, p0[0], p0[1]), W3(xx, p1[0], p1[1]), .055, TIMBER);
      b([y + .06, h - 2], [y + d - .06, h - 2]); b([ym, h - 2], [ym, h + rh - 4]);
      b([y + .3, h - 2], [ym - .05, h + rh * .55]); b([y + d - .3, h - 2], [ym + .05, h + rh * .55]);
      b([y + .04, 4], [y + .04, h - 2]); b([y + d - .04, 4], [y + d - .04, h - 2]);
    }
  }
  if (!o.noWalls) k.box(x - .03, y - .03, 0, w + .06, d + .06, 7, '#c9bea6');
  if (o.dormer !== false && w >= 2.3) {
    // 지붕창
    const xa = x + w * .22, xb = xa + .55, f = .45, yd = ym + (yF - ym) * f, zs = zR + (zE - zR) * f;
    k.box(xa, yd - .7, zs - 10, .55, .7, 22, wall);
    k.slab(xa - .07, xb + .07, yd - .8, zs + 17, yd + .1, zs + 11, .05, roof);
    win(k, 'S', yd, xa + .12, xb - .12, zs + 1, zs + 9);
  }
  if (o.emblem) for (const [f, P] of [['E', X], ['W', x]]) k.decal(f, P, ym, h + rh * .42, .62, o.emblem, .06);
}
function flatRoof(k, x, y, w, d, h, wall, trim) {
  k.box(x - .08, y - .08, h, w + .16, d + .16, 7, trim);
  k.box(x + .12, y + .12, h + 7, w - .24, d - .24, 1, sh(wall, -.16), false);
}
function houseKit(job, fav, flower, emblem) {
  const k = new Kit(), wall = job.wall, roof = job.roof;
  const shut = ['cottage', 'school', 'barn'].includes(job.style) ? sh(roof, -.12) : null;
  const st = job.style;
  const sideWins = (x, y, w, d, z1, z2, n = 1) => { // 뒤·왼쪽 창 (360도로 볼 때 허전하지 않게)
    for (let i = 0; i < n; i++) { const a = x + w * (i + .5) / n; win(k, 'N', y, a - .25, a + .25, z1, z2, shut); }
    win(k, 'W', x, y + d / 2 - .25, y + d / 2 + .25, z1, z2, shut);
  };
  if (st === 'shop') {
    const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 46;
    gable(k, x, y, w, d, h, 30, roof, wall, { emblem });
    door(k, 'S', y + d, x + w * .72, .42, 30, sh(roof, -.2));
    win(k, 'S', y + d, x + .25, x + 1.45, 8, 32); win(k, 'E', x + w, y + .4, y + 1.1, 16, 34); sideWins(x, y, w, d, 16, 34, 2);
    for (let i = 0; i < 6; i++) { const a = x + .1 + i * .4; k.slab(a, a + .4, y + d, 38, y + d + .45, 28, .03, i % 2 ? '#ffffff' : roof, true); }
  } else if (st === 'studio') {
    const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 46;
    gable(k, x, y, w, d, h, 36, roof, wall, { emblem, dormer: false });
    k.slab(x + .5, x + 1.6, y + d * .55, h + 36 * .7, y + d * .92, h + 6, .03, '#cfeaf5', true, .07);
    door(k, 'S', y + d, x + w * .7, .42, 28, fav); win(k, 'S', y + d, x + .25, x + 1.3, 10, 34); win(k, 'E', x + w, y + .4, y + 1.1, 14, 34); sideWins(x, y, w, d, 14, 34, 2);
  } else if (st === 'school') {
    const x = 1.0, y = 1.3, w = 3.0, d = 2.3, h = 44;
    gable(k, x, y, w, d, h, 30, roof, wall, { dormer: false });
    door(k, 'S', y + d, x + w / 2, .5, 30, '#8a5a35');
    [.25, .75, 2.05, 2.55].forEach(a => win(k, 'S', y + d, x + a, x + a + .38, 16, 32, shut));
    win(k, 'E', x + w, y + .5, y + 1.0, 16, 32, shut); sideWins(x, y, w, d, 16, 32, 3);
    const bx = x + w / 2 - .25, by = y + d / 2 - .25;
    k.box(bx, by, h + 22, .5, .5, 30, wall);
    k.box(bx + .1, by + .48, h + 34, .3, .04, 12, '#5a4a3a', false);
    k.cone(bx + .25, by + .25, h + 52, .42, 26, roof, 4, Math.PI / 4);
    k.decal('S', by + .5, bx + .25, h + 30, .34, emblem, .03);
  } else if (st === 'barn') {
    const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 40;
    gable(k, x, y, w, d, h, 40, roof, wall, { emblem, dormer: false, chimney: false });
    const Y = y + d, xm = x + w / 2;
    k.fbox('S', Y, xm - .45, xm + .45, 0, 32, .012, .03, '#ffffff', true);
    k.fbox('S', Y, xm - .38, xm + .38, 0, 28, .025, .03, sh(wall, -.1), true);
    k.beam(W3(xm - .38, Y + .045, 0), W3(xm + .38, Y + .045, 28), .06, '#ffffff');
    k.beam(W3(xm + .38, Y + .045, 0), W3(xm - .38, Y + .045, 28), .06, '#ffffff');
    win(k, 'E', x + w, y + .5, y + 1.1, 14, 30, shut); sideWins(x, y, w, d, 14, 30, 2);
  } else if (st === 'hospital' || st === 'flat' || st === 'gym') {
    const H = { hospital: [1.1, 1.2, 2.8, 2.6, 58, 26], flat: [1.2, 1.3, 2.6, 2.4, 52, 24], gym: [1.2, 1.3, 2.6, 2.2, 40, 24] }[st];
    const [x, y, w, d, h, rh] = H;
    k.box(x, y, 0, w, d, h, wall); k.box(x - .03, y - .03, 0, w + .06, d + .06, 7, '#c9bea6');
    gable(k, x, y, w, d, h, rh, roof, wall, { noWalls: true, chimney: false, dormer: false, timber: false });
    if (st === 'hospital') {
      k.box(x - .02, y - .02, h - 10, w + .04, d + .04, 6, roof, false);
      door(k, 'S', y + d, x + w / 2, .6, 26, '#cfeaf5');
      k.slab(x + w / 2 - .55, x + w / 2 + .55, y + d, 31, y + d + .4, 28, .04, roof);
      [.25, 2.1].forEach(a => { win(k, 'S', y + d, x + a, x + a + .45, 12, 26); win(k, 'S', y + d, x + a, x + a + .45, 32, 44); });
      [.3, 1.0, 1.7].forEach(a => { win(k, 'E', x + w, y + a, y + a + .45, 32, 44); win(k, 'E', x + w, y + a, y + a + .45, 12, 26); win(k, 'W', x, y + a, y + a + .45, 32, 44); });
      [.4, 1.6].forEach(a => { win(k, 'N', y, x + a, x + a + .5, 32, 44); win(k, 'N', y, x + a, x + a + .5, 12, 26); });
      const cx = x + w / 2, cy = y + d / 2;
      k.box(cx - .3, cy - .03, h + rh - 6, .05, .06, 22, INK, false); k.box(cx + .25, cy - .03, h + rh - 6, .05, .06, 22, INK, false);
      const disc = new THREE.CylinderGeometry(.48, .48, .06, 24); disc.rotateX(Math.PI / 2); disc.translate(cx, (h + rh + 34) * KZ, cy); k.put(disc, CREAM, true);
      k.decal('S', cy + .03, cx, h + rh + 34, .86, emblem, .01); k.decal('N', cy - .03, cx, h + rh + 34, .86, emblem, .01);
    } else if (st === 'flat') {
      k.fbox('S', y + d, x + .2, x + 1.8, 10, 44, .02, .03, '#9fd8f2', true);
      k.fbox('S', y + d, x + .98, x + 1.02, 10, 44, .04, .02, '#fbf6ea');
      door(k, 'S', y + d, x + 2.2, .42, 28, roof);
      win(k, 'E', x + w, y + .4, y + 1.0, 20, 42); win(k, 'E', x + w, y + 1.3, y + 1.9, 20, 42);
      win(k, 'W', x, y + .4, y + 1.0, 20, 42); win(k, 'W', x, y + 1.3, y + 1.9, 20, 42);
      [.4, 1.6].forEach(a => win(k, 'N', y, x + a, x + a + .55, 20, 42));
      const cx = x + w / 2, cy = y + d / 2;
      k.box(cx - .45, cy - .03, h + rh - 6, .05, .06, 22, INK, false); k.box(cx + .4, cy - .03, h + rh - 6, .05, .06, 22, INK, false);
      k.box(cx - .7, cy - .06, h + rh + 14, 1.4, .12, 30, roof);
      k.decal('S', cy + .06, cx, h + rh + 29, .5, emblem, .01); k.decal('N', cy - .06, cx, h + rh + 29, .5, emblem, .01);
    } else {
      k.box(x - .02, y + d - .02, 14, w + .04, .06, 6, roof, false);
      door(k, 'S', y + d, x + .6, .5, 26, '#cfeaf5');
      win(k, 'S', y + d, x + 1.3, x + 2.3, 22, 34); win(k, 'E', x + w, y + .4, y + 1.6, 22, 34); win(k, 'W', x, y + .4, y + 1.6, 22, 34); win(k, 'N', y, x + .5, x + 2.1, 22, 34);
      const cx = x + w / 2, cy = y + d / 2;
      k.box(cx - .5, cy - .03, h + rh - 6, .05, .06, 18, INK, false); k.box(cx + .45, cy - .03, h + rh - 6, .05, .06, 18, INK, false);
      k.box(cx - .7, cy - .08, h + rh + 10, 1.4, .16, 28, '#2b2b2b');
      k.fbox('S', cy + .08, cx - .4, cx - .1, h + rh + 18, h + rh + 30, .01, .02, '#ffd23f'); k.fbox('S', cy + .08, cx + .1, cx + .4, h + rh + 18, h + rh + 30, .01, .02, '#ffd23f');
      k.decal('E', x + w, y + d / 2, h + rh * .42, .56, emblem, .02);
    }
  } else if (st === 'lab') {
    const x = 1.1, y = 1.3, w = 2.8, d = 2.4, h = 50;
    k.box(x, y, 0, w, d, h, wall); k.box(x - .02, y - .02, 0, w + .04, d + .04, 6, roof, false);
    flatRoof(k, x, y, w, d, h, wall, roof);
    door(k, 'S', y + d, x + .6, .45, 28, roof);
    k.fbox('S', y + d, x + 1.2, x + 2.6, 14, 40, .02, .03, '#9fd8f2', true);
    win(k, 'E', x + w, y + .4, y + 1.0, 18, 38); win(k, 'E', x + w, y + 1.3, y + 1.9, 18, 38); win(k, 'W', x, y + .8, y + 1.5, 18, 38); win(k, 'N', y, x + .6, x + 1.2, 18, 38); win(k, 'N', y, x + 1.6, x + 2.2, 18, 38);
    k.sprites.push({ x: x + .8, y: y + .8, z: h + 8, s: .9, svg: A.sprite3('dish', {}) });
    const ex = x + w - .6, ey = y + d - .4;
    k.box(ex - .03, ey - .03, h + 7, .06, .06, 24, INK, false);
    const disc = new THREE.CylinderGeometry(.32, .32, .05, 22); disc.rotateX(Math.PI / 2); disc.translate(ex, (h + 44) * KZ, ey); k.put(disc, CREAM, true);
    k.decal('S', ey + .03, ex, h + 44, .58, emblem, .01); k.decal('N', ey - .03, ex, h + 44, .58, emblem, .01);
  } else if (st === 'dome') {
    k.box(2.6, 1.0, 0, 1.4, 1.2, 30, wall); k.prism(2.6, 1.0, 1.4, 1.2, 30, 14, wall);
    k.slab(2.5, 4.1, 1.6, 45, 2.3, 28, .06, roof); k.slab(2.5, 4.1, 1.6, 45, .9, 28, .06, roof);
    door(k, 'E', 4.0, 1.6, .36, 22, fav);
    k.cyl(2.2, 2.3, 0, 1.05, 40, wall, 28);
    k.dome(2.2, 2.3, 40, 1.12, roof, .9);
    k.beam(W3(2.2, 2.3, 40), W3(2.75, 2.85, 40 + 1.1 / KZ * .9 * .8), .14, '#2b2f4a');
    const tube = W3(2.4, 2.5, 74); k.beam(tube, W3(2.95, 3.05, 104), .16, '#d6dde4', true);
    win(k, 'S', 2.3 + 1.05, 1.7, 2.7, 14, 30);
    k.decal('S', 3.36, 2.2, 32, .6, emblem, .02); k.decal('N', 1.24, 2.2, 32, .6, emblem, .02);
  } else if (st === 'tower') {
    gable(k, 2.6, 1.6, 1.2, 1.2, 28, 18, roof, wall, { chimney: false, timber: false, dormer: false });
    door(k, 'S', 2.8, 3.2, .36, 22, fav);
    k.cyl(2.0, 2.2, 0, .85, 86, wall, 24);
    k.cone(2.0, 2.2, 86, 1.02, 60, roof, 24);
    for (const [a, z] of [[0, 50], [Math.PI / 2, 30], [Math.PI, 50], [-Math.PI / 2, 60]]) {
      const g = new THREE.BoxGeometry(.3, 14 * KZ, .06); g.translate(0, 0, .86); g.rotateY(a); g.translate(2.0, (z + 7) * KZ, 2.2); k.put(g, '#f6e7b8', true);
    }
    const g = new THREE.BoxGeometry(.36, 20 * KZ, .06); g.translate(0, 0, .86); g.rotateY(Math.PI / 4); g.translate(2.0, 10 * KZ, 2.2); k.put(g, fav, true);
    k.decal('S', 2.2 + .87, 2.0, 70, .5, emblem, .02);
  } else if (st === 'stage') {
    const x = .9, y = 1.3, w = 3.2;
    k.box(x, y, 0, w, .3, 74, wall);
    k.box(x - .1, y + .2, 74, w + .2, .14, 16, roof);
    k.slab(x - .15, x + w + .15, y - .1, 96, y + .5, 88, .06, sh(roof, -.1));
    k.box(x + .1, y + .3, 8, .62, .06, 64, '#d43d3d'); k.box(x + w - .72, y + .3, 8, .62, .06, 64, '#d43d3d');
    k.box(x, y + .3, 0, w, 2.0, 10, '#b9875a');
    for (let i = 0; i < 5; i++) k.box(x + .05 + i * .64, y + 2.3, 0, .56, .12, 4, '#e3d7bd', false);
    k.sprites.push({ x: x + w / 2, y: y + 1.3, z: 10, s: 1, svg: A.sprite3('mic', {}) });
    k.decal('S', y + .34, x + w / 2, 82, .42, emblem, .01);
    [.5, 1.6, 2.7].forEach(a => k.ball(W3(x + a, y + .45, 70), .06, '#fff3a0'));
  } else if (st === 'greenhouse') {
    const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 34;
    k.box(x, y, 0, w, d, h, '#dff3e6'); k.box(x - .03, y - .03, 0, w + .06, d + .06, 6, '#c9bea6');
    gable(k, x, y, w, d, h, 26, '#cdebd6', '#dff3e6', { noWalls: true, chimney: false, dormer: false, timber: false });
    for (let i = 1; i < 6; i++) { const a = x + i * w / 6; k.beam(W3(a, y + d + .01, 6), W3(a, y + d + .01, h), .035, '#ffffff'); k.beam(W3(a, y - .01, 6), W3(a, y - .01, h), .035, '#ffffff'); }
    for (let i = 1; i < 4; i++) { const a = y + i * d / 4; k.beam(W3(x + w + .01, a, 6), W3(x + w + .01, a, h), .035, '#ffffff'); k.beam(W3(x - .01, a, 6), W3(x - .01, a, h), .035, '#ffffff'); }
    door(k, 'S', y + d, x + w / 2, .42, 26, '#bfe3ef');
    k.decal('E', x + w, y + d / 2, h + 12, .5, emblem, .02);
    [.5, 1.3, 2.1].forEach(a => k.sprites.push({ x: x + a, y: y + d + .25, z: 0, s: .55, svg: A.tree3('bush', '#6aa84f') }));
  } else if (st === 'station') {
    const x = 1.0, y = 1.2, w = 3.0, d = 2.6, h = 50;
    k.box(x + .2, y + .1, 0, .7, .7, 92, sh(wall, -.05)); k.box(x + .15, y + .05, 92, .8, .8, 5, roof);
    k.box(x, y, 0, w, d, h, wall); k.box(x - .03, y - .03, 0, w + .06, d + .06, 7, '#c9bea6');
    gable(k, x, y, w, d, h, 26, roof, wall, { noWalls: true, chimney: false, dormer: false, timber: false });
    k.box(x - .02, y + d - .02, h - 12, w + .04, .06, 8, roof, false);
    [.25, 1.4].forEach(a => { k.fbox('S', y + d, x + a, x + a + .95, 0, 32, .02, .03, '#d6dde4', true); for (let j = 1; j < 5; j++) k.fbox('S', y + d, x + a + .03, x + a + .92, j * 6.4 - .4, j * 6.4 + .4, .04, .01, '#9aa3ad'); });
    door(k, 'S', y + d, x + 2.7, .34, 26, roof);
    win(k, 'E', x + w, y + .5, y + 1.2, 16, 34); win(k, 'E', x + w, y + 1.5, y + 2.2, 16, 34); win(k, 'W', x, y + 1.2, y + 1.9, 16, 34); win(k, 'N', y, x + 1.4, x + 2.4, 16, 34);
    k.box(x + w / 2 + .2, y + d / 2 - .1, h + 24, .3, .2, 8, '#e5484d');
    k.decal('E', x + w, y + d / 2, h + 26 * .42, .6, emblem, .02);
  } else if (st === 'court') {
    const x = 1.1, y = 1.2, w = 2.8, d = 2.2, h = 46;
    k.box(x, y, 0, w, d, h, wall);
    gable(k, x, y, w, d + .5, h, 20, roof, wall, { noWalls: true, chimney: false, dormer: false, timber: false, emblem });
    k.box(x - .1, y + d + .2, 0, w + .2, .5, 6, '#e8e2d0');
    [.3, 1.0, 1.8, 2.5].forEach(a => k.cyl(x + a, y + d + .45, 6, .1, h - 6, '#f6f3ea', 12));
    door(k, 'S', y + d, x + w / 2, .36, 26, '#8a5a35');
    win(k, 'E', x + w, y + .5, y + 1.6, 16, 34); win(k, 'W', x, y + .5, y + 1.6, 16, 34); win(k, 'N', y, x + .6, x + 2.2, 16, 34);
  } else if (st === 'hangar') {
    const x = 1.0, y = 1.2, w = 3.0, d = 2.6, r = d / 2, hz = 56;
    const g = new THREE.CylinderGeometry(r, r, w, 20, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2);
    g.scale(1, hz * KZ / r, 1); g.translate(x + w / 2, 0, y + r); k.put(g, roof, true);
    for (const xx of [x + .005, x + w - .005]) {
      // 반원 벽: y-z 평면
      const pos = [], c = [y + r, 0];
      for (let i = 0; i < 20; i++) { const a0 = Math.PI * i / 20, a1 = Math.PI * (i + 1) / 20; pos.push(xx, 0, c[0], xx, Math.sin(a0) * hz * KZ, c[0] + Math.cos(a0) * r, xx, Math.sin(a1) * hz * KZ, c[0] + Math.cos(a1) * r); }
      const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); k.put(hg, wall, false);
    }
    k.fbox('E', x + w, y + .5, y + d - .5, 0, 36, .02, .03, '#d6dde4', true);
    for (let j = 1; j < 6; j++) k.fbox('E', x + w, y + .52, y + d - .52, j * 6 - .4, j * 6 + .4, .04, .01, '#9aa3ad');
    k.decal('E', x + w, y + r, 46, .5, emblem, .02);
    k.fbox('W', x, y + r - .4, y + r + .4, 0, 26, .02, .03, fav, true);
  } else if (st === 'construction') {
    k.box(1.3, 1.4, 0, 2.4, 2.2, 6, '#c9b48a');
    [[1.4, 1.5], [3.5, 1.5], [3.5, 3.4], [1.4, 3.4]].forEach(([px, py]) => k.box(px - .05, py - .05, 6, .1, .1, 46, '#d6a85a'));
    [26, 46].forEach(z => { k.beam(W3(1.4, 3.4, z), W3(3.5, 3.4, z), .07, '#d6a85a'); k.beam(W3(3.5, 1.5, z), W3(3.5, 3.4, z), .07, '#d6a85a'); k.beam(W3(1.4, 1.5, z), W3(3.5, 1.5, z), .07, '#d6a85a'); k.beam(W3(1.4, 1.5, z), W3(1.4, 3.4, z), .07, '#d6a85a'); });
    k.sprites.push({ x: 2.5, y: 2.5, z: 6, s: .8, svg: A.sprite3('crane', {}) });
    k.sprites.push({ x: 4.3, y: 4.3, z: 0, s: 1, svg: A.sprite3('cone', {}) }, { x: 3.7, y: 4.4, z: 0, s: 1, svg: A.sprite3('cone', {}) });
  } else {
    // cottage (기본)
    const x = 1.2, y = 1.3, w = 2.6, d = 2.4, h = 44;
    gable(k, x, y, w, d, h, 34, roof, wall, { emblem });
    door(k, 'S', y + d, x + w / 2, .42, 28, fav);
    win(k, 'S', y + d, x + .3, x + .8, 16, 32, shut); win(k, 'S', y + d, x + w - .8, x + w - .3, 16, 32, shut);
    flowerbox(k, 'S', y + d, x + .3, x + .8, flower); flowerbox(k, 'S', y + d, x + w - .8, x + w - .3, flower);
    win(k, 'E', x + w, y + .4, y + .95, 16, 32, shut); sideWins(x, y, w, d, 16, 32, 2);
  }
  return k;
}

/* ---------- 땅 그림 (위에서 내려다본 텍스처) ---------- */
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function paintGarden(ctx, ox, oy, u, sc, rnd, lite) {
  const X = x => (ox + x) * u, Y = y => (oy + y) * u;
  const g = sc.grass;
  ctx.fillStyle = g; ctx.fillRect(X(0), Y(0), N * u, N * u);
  ctx.fillStyle = tn(sh(g, .05)); ctx.globalAlpha = .6; ctx.fillRect(X(0), Y(0), PX * u, PY * u); ctx.globalAlpha = 1;
  const nd = lite ? 10 : 34;
  for (let k = 0; k < nd; k++) {
    ctx.globalAlpha = .35; ctx.fillStyle = rnd() < .6 ? sh(g, .1) : sh(g, -.06);
    ctx.beginPath(); ctx.ellipse(X(.4 + rnd() * 9.2), Y(.4 + rnd() * 9.2), (.4 + rnd() * .7) * u, (.3 + rnd() * .5) * u, rnd() * 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!lite) {
    ctx.strokeStyle = sh(g, -.24); ctx.globalAlpha = .55; ctx.lineWidth = Math.max(1, u * .012); ctx.beginPath();
    for (let k = 0; k < 260; k++) { const x = X(.1 + rnd() * 9.8), y = Y(.1 + rnd() * 9.8), s = u * .05; ctx.moveTo(x - s, y + s * .6); ctx.lineTo(x - s * .4, y - s * .6); ctx.lineTo(x, y + s * .6); ctx.lineTo(x + s * .5, y - s * .3); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  const T = sc.tiles, isT = (i, j, t) => T[i + ',' + j] === t;
  for (const key of Object.keys(T)) {
    const [i, j] = key.split(',').map(Number), tt = T[key];
    if (tt === 'path' || tt === 'sand') {
      ctx.fillStyle = tn(tt === 'path' ? '#d3c29c' : '#dcc48c'); rr(ctx, X(i - .06), Y(j - .06), u * 1.12, u * 1.12, u * .12); ctx.fill();
    }
  }
  for (const key of Object.keys(T)) {
    const [i, j] = key.split(',').map(Number), tt = T[key];
    if (tt === 'path' || tt === 'sand') {
      ctx.fillStyle = tn(tt === 'path' ? '#f0e7d2' : '#f6e8c0'); ctx.fillRect(X(i), Y(j), u, u);
      if (tt === 'path' && !lite) {
        ctx.strokeStyle = tn('#c9b68e'); ctx.lineWidth = Math.max(1, u * .02); ctx.beginPath();
        const a = .45 + (rnd() - .5) * .2, b = .5 + (rnd() - .5) * .2, c = .5 + (rnd() - .5) * .3;
        ctx.moveTo(X(i + a), Y(j + .04)); ctx.lineTo(X(i + a), Y(j + b)); ctx.moveTo(X(i + .04), Y(j + b)); ctx.lineTo(X(i + .96), Y(j + b)); ctx.moveTo(X(i + c), Y(j + b)); ctx.lineTo(X(i + c), Y(j + .96)); ctx.stroke();
      }
      if (tt === 'sand') { ctx.fillStyle = tn('#d8bf86'); for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(X(i + rnd()), Y(j + rnd()), u * .025, 0, 7); ctx.fill(); } }
    } else if (tt === 'soil') {
      ctx.fillStyle = tn('#6e523a'); ctx.fillRect(X(i - .03), Y(j - .03), u * 1.06, u * 1.06);
      ctx.fillStyle = tn('#8d6d4e'); ctx.fillRect(X(i), Y(j), u, u);
      ctx.strokeStyle = tn('#6e523a'); ctx.lineWidth = u * .06; ctx.lineCap = 'round'; ctx.beginPath();
      for (const t of [.25, .5, .75]) { ctx.moveTo(X(i + .1), Y(j + t)); ctx.lineTo(X(i + .9), Y(j + t)); } ctx.stroke();
    } else if (tt === 'water') {
      const gr = ctx.createLinearGradient(X(i), Y(j), X(i + 1), Y(j + 1));
      gr.addColorStop(0, tn('#c2e8f2')); gr.addColorStop(.6, tn('#93cde4')); gr.addColorStop(1, tn('#78b8d8'));
      ctx.fillStyle = gr; ctx.fillRect(X(i), Y(j), u, u);
      ctx.fillStyle = tn('#9c7a54');
      if (!isT(i - 1, j, 'water')) ctx.fillRect(X(i), Y(j), u * .08, u);
      if (!isT(i + 1, j, 'water')) ctx.fillRect(X(i + .92), Y(j), u * .08, u);
      if (!isT(i, j - 1, 'water')) ctx.fillRect(X(i), Y(j), u, u * .08);
      if (!isT(i, j + 1, 'water')) ctx.fillRect(X(i), Y(j + .92), u, u * .08);
      if (!lite) {
        ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = .8; ctx.lineWidth = u * .025; ctx.lineCap = 'round'; ctx.beginPath();
        ctx.moveTo(X(i + .25), Y(j + .45)); ctx.lineTo(X(i + .5), Y(j + .42)); ctx.moveTo(X(i + .55), Y(j + .7)); ctx.lineTo(X(i + .78), Y(j + .67)); ctx.stroke(); ctx.globalAlpha = 1;
        if (rnd() < .4) { ctx.fillStyle = tn('#8cc070'); ctx.beginPath(); const lx = X(i + .3 + rnd() * .4), ly = Y(j + .3 + rnd() * .4); ctx.arc(lx, ly, u * .12, .4, Math.PI * 2); ctx.lineTo(lx, ly); ctx.fill(); }
      }
    }
  }
}
const TEXC = {};
function wallTex(kind) {
  if (TEXC[kind]) return TEXC[kind];
  const c = document.createElement('canvas'), ctx = c.getContext('2d'), rnd = A.rng(kind);
  if (kind === 'stone') {
    c.width = 256; c.height = 140;
    ctx.fillStyle = tn('#a2937a'); ctx.fillRect(0, 0, 256, 140);
    let y = 12;
    for (let row = 0; y < 140; row++) {
      const h = 34 + rnd() * 10; let x = row % 2 ? -20 : 0;
      while (x < 256) {
        const w = 40 + rnd() * 34;
        ctx.fillStyle = tn(['#d8ccb0', '#cbbd9f', '#e2d7bd', '#c4b597'][Math.floor(rnd() * 4)]);
        rr(ctx, x + 2, y + 2, w - 4, h - 4, 9); ctx.fill();
        ctx.strokeStyle = tn('#8f7f62'); ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = 'rgba(255,250,235,.35)'; rr(ctx, x + 6, y + 5, w * .5, 5, 3); ctx.fill();
        // 바깥쪽 같은 줄 무늬가 반복되도록 끝을 이어 그림
        if (x + w > 256) { ctx.fillStyle = tn('#cbbd9f'); rr(ctx, x - 256 + 2, y + 2, w - 4, h - 4, 9); ctx.fill(); ctx.stroke(); }
        x += w;
      }
      y += h;
    }
    ctx.fillStyle = tn('#86b35a'); ctx.fillRect(0, 0, 256, 10);
    for (let x = 0; x < 256; x += 12) { ctx.beginPath(); ctx.arc(x + 6, 10, 6 + rnd() * 3, 0, Math.PI); ctx.fill(); }
  } else {
    c.width = 256; c.height = 128;
    const g = ctx.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, tn('#b08a62')); g.addColorStop(1, tn('#7a5a3e'));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
    for (let k = 0; k < 40; k++) { ctx.fillStyle = tn(['#c9a47a', '#8e6c4c', '#d8c3a0'][k % 3]); ctx.beginPath(); ctx.ellipse(rnd() * 256, 24 + rnd() * 100, 4 + rnd() * 7, 3 + rnd() * 4, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = tn('#6e5238'); ctx.lineWidth = 2; ctx.globalAlpha = .5; ctx.beginPath();
    for (let k = 0; k < 8; k++) { const x = rnd() * 256; ctx.moveTo(x, 14); ctx.quadraticCurveTo(x + 8, 40, x - 4, 60 + rnd() * 30); } ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = tn('#8fbf5e'); ctx.fillRect(0, 0, 256, 12);
    for (let x = 0; x < 256; x += 10) { ctx.beginPath(); ctx.arc(x + 5, 12, 5 + rnd() * 4, 0, Math.PI); ctx.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.shared = true;
  return (TEXC[kind] = t);
}
// 수직 벽 띠 (p0→p1 따라, 아래 y0 위 y1: 세계 단위)
function wallStrip(pts, y0, y1, uLen) {
  const pos = [], uv = [];
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), u0 = acc / uLen, u1 = (acc + L) / uLen;
    pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az);
    uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
    acc += L;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function quadXZ(x0, z0, x1, z1, y, uvf) {
  const P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], pos = [], uv = [];
  for (const k of [0, 3, 2, 0, 2, 1]) { pos.push(P[k][0], y, P[k][1]); uv.push(...uvf(P[k][0], P[k][1])); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function fenceKit(k, list, col = '#a57d55', lite) {
  for (const [x0, y0, x1, y1, z] of list) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (lite ? 1 : .5)));
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; k.box(x - .04, y - .04, z, .08, .08, 15, i % 2 ? sh(col, -.08) : col, false); }
    for (const zz of (lite ? [9] : [5, 10.5])) k.beam(W3(x0, y0, z + zz), W3(x1, y1, z + zz), .05, sh(col, -.05), false, .06);
  }
}
function stairsKit(k, ox = 0, oy = 0) {
  for (let i = 0; i < 3; i++) k.box(ox + 2.18, oy + PY + i * .27, 0, .64, .27, PZ * (3 - i) / 3, '#ebe0c6', true);
}

/* ---------- 둘레의 살아 있는 것들 (나비·꽃잎·반짝이) ---------- */
const AMB_SVG = {
  butterfly: c => `<path d="M0,0 C-8,-10 -11,3 0,1 C11,3 8,-10 0,0z" fill="${c}" stroke="${INK}" stroke-width=".8"/><circle cx="-4" cy="-3" r="1.2" fill="#fff" opacity=".8"/>`,
  petal: () => `<path d="M0,0 q4,-4 7,0 q-3,4 -7,0z" fill="#ffc2d6" stroke="${INK}" stroke-width=".5"/>`,
  leaf: () => `<path d="M0,0 q4,-5 8,0 q-4,5 -8,0z" fill="#f2a03d" stroke="${INK}" stroke-width=".5"/>`,
  sparkle: () => `<path d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6z" fill="#fff7b0" stroke="${INK}" stroke-width=".6"/>`,
  bubble: () => `<circle r="5" fill="#e8f8ff" fill-opacity=".55" stroke="#9fd3f0" stroke-width="1"/><circle cx="-1.5" cy="-1.5" r="1.2" fill="#fff"/>`,
  firefly: () => `<circle r="6" fill="#fff4b8" opacity=".45"/><circle r="2.4" fill="#fff59a"/>`,
  bird: () => `<path d="M-7,0 q3,-4 7,0 q4,-4 7,0" fill="none" stroke="${INK}" stroke-width="1.6"/>`,
};

/* ---------- 화면 (렌더러 + 카메라 + 조작) ---------- */
let G3OK = null;
function webgl() {
  if (G3OK !== null) return G3OK;
  try { const c = document.createElement('canvas'); G3OK = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { G3OK = false; }
  return G3OK;
}
class View {
  constructor(host, o = {}) {
    this.host = host; this.o = o;
    const canvas = this.canvas = document.createElement('canvas');
    canvas.className = 'g3c'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', o.label || '3D 정원');
    host.appendChild(canvas);
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.maxDpr || 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(o.fov || 30, 1, .3, 900);
    this.U = { uTime: { value: 0 }, uTilt: { value: o.tilt == null ? .55 : o.tilt } };
    const hemi = new THREE.HemisphereLight(0xfff4dc, 0x8fa66c, 2.1);
    const sun = this.sun = new THREE.DirectionalLight(0xfff0d2, 2.2);
    sun.castShadow = true; sun.shadow.mapSize.set(o.shadowMap || 2048, o.shadowMap || 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
    this.scene.add(hemi, sun, sun.target);
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8 });
    const c = this.controls = new OrbitControls(this.camera, canvas);
    c.enableDamping = true; c.dampingFactor = .09; c.rotateSpeed = .7;
    c.minPolarAngle = .18; c.maxPolarAngle = 1.32;
    c.enableZoom = o.zoom !== false; c.enablePan = o.pan !== false; c.screenSpacePanning = false;
    c.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    if (o.rotate === false) { c.enableRotate = false; canvas.style.touchAction = 'pan-y'; }
    c.autoRotate = !!o.autoRotate; c.autoRotateSpeed = o.autoRotateSpeed || .8;
    c.addEventListener('start', () => { this.touched = true; if (o.stopAutoOnTouch !== false) c.autoRotate = false; });
    c.addEventListener('change', () => { this.moved = true; });
    this.anims = []; this.root = new THREE.Group(); this.scene.add(this.root);
    this.fps = o.fps || 60; this.last = 0; this.tween = null;
    // 누르기(탭) 구분
    let down = null;
    canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now(), n: (down && down.n) || 0 }; });
    canvas.addEventListener('pointerup', e => {
      if (!down) return;
      const d = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
      down = null;
      if (d < 7 && dt < 650 && this.onTap) this.onTap(e);
    });
    canvas.addEventListener('pointermove', e => { if (this.onHover && e.pointerType === 'mouse' && !e.buttons) this.onHover(e); });
    canvas.addEventListener('pointerleave', () => { if (this.onLeave) this.onLeave(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); });
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.resize();
    r.setAnimationLoop(t => this.frame(t));
  }
  resize() {
    const w = Math.max(10, this.host.clientWidth), h = Math.max(10, this.host.clientHeight);
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.fitR && !this.touched) this.fit(false);
    this.moved = true;
  }
  // 반지름 R인 공이 화면에 꼭 맞게
  fit(anim = true, R = this.fitR, target = this.fitT, polar = this.o.polar || .95, az = this.o.az == null ? Math.PI / 4 : this.o.az) {
    this.fitR = R; this.fitT = target.clone();
    const v = THREE.MathUtils.degToRad(this.camera.fov), hf = 2 * Math.atan(Math.tan(v / 2) * this.camera.aspect);
    const dist = R / Math.sin(Math.min(v, hf) / 2);
    const pos = new THREE.Vector3(Math.sin(polar) * Math.sin(az), Math.cos(polar), Math.sin(polar) * Math.cos(az)).multiplyScalar(dist).add(target);
    if (!anim) { this.camera.position.copy(pos); this.controls.target.copy(target); this.controls.update(); return; }
    this.tween = { t0: performance.now(), d: 700, p0: this.camera.position.clone(), p1: pos, q0: this.controls.target.clone(), q1: target.clone() };
  }
  flyTo(target, dist, polar = .9) {
    const cur = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    const az = Math.atan2(cur.x, cur.z);
    const pos = new THREE.Vector3(Math.sin(polar) * Math.sin(az), Math.cos(polar), Math.sin(polar) * Math.cos(az)).multiplyScalar(dist).add(target);
    this.tween = { t0: performance.now(), d: 800, p0: this.camera.position.clone(), p1: pos, q0: this.controls.target.clone(), q1: target.clone() };
  }
  frame(t) {
    if (!this.canvas.isConnected) { this.dispose(); return; }
    if (document.hidden) return;
    if (t - this.last < 1000 / this.fps - 2) return;
    this.last = t;
    const time = t / 1000; this.U.uTime.value = time;
    if (this.tween) {
      const w = this.tween, k = Math.min(1, (performance.now() - w.t0) / w.d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      this.camera.position.lerpVectors(w.p0, w.p1, e); this.controls.target.lerpVectors(w.q0, w.q1, e);
      if (k >= 1) this.tween = null;
      this.moved = true;
    }
    this.controls.update();
    if (this.clamp) this.clamp();
    for (const f of this.anims) f(time);
    this.renderer.render(this.scene, this.camera);
    if (this.moved && this.onMove) this.onMove();
    this.moved = false;
  }
  clear() {
    const seen = new Set();
    this.root.traverse(o => {
      if (o.geometry && o.geometry !== QUAD) o.geometry.dispose();
      const m = o.material;
      if (m && m !== this.mat && m !== this.lineMat && !seen.has(m)) { seen.add(m); if (m.map && !m.map.userData.shared) m.map.dispose(); m.dispose(); }
    });
    this.scene.remove(this.root); this.root = new THREE.Group(); this.scene.add(this.root); this.anims = [];
  }
  ray(e, objs) {
    const r = this.canvas.getBoundingClientRect();
    const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(m, this.camera);
    return objs ? rc.intersectObjects(objs, false)[0] : rc.ray;
  }
  screenOf(p) {
    const v = p.clone().project(this.camera);
    return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, on: v.z < 1 && v.z > -1 };
  }
  dispose() {
    if (this.dead) return; this.dead = true;
    this.renderer.setAnimationLoop(null);
    try { this.ro.disconnect(); } catch (e) { /* */ }
    this.clear(); this.controls.dispose(); this.mat.dispose(); this.lineMat.dispose();
    this.renderer.dispose(); try { this.renderer.forceContextLoss(); } catch (e) { /* */ }
    if (this.canvas.parentNode) this.canvas.remove();
    if (this.onDispose) this.onDispose();
  }
}

/* ---------- 장면 짓기 ---------- */
// 장면 하나(정원)를 group에 짓기. ox,oy는 마을 안 위치.
function spriteItems(sc, ox, oy, extra = []) {
  return sc.sprites.concat(extra).map(sp => ({ svg: clean(sp.svg), p: W3(ox + sp.x, oy + sp.y, sp.z), s: sp.s, key: `${sp.x.toFixed(2)},${sp.y.toFixed(2)}|${sp.svg.length}|${clean(sp.svg).slice(-60)}` }));
}
function shadowsFor(items, sun) {
  const out = [];
  const dir = sun.position.clone().sub(sun.target.position), off = new THREE.Vector3(-dir.x, 0, -dir.z).normalize();
  for (const it of items) {
    const e = it.e; if (!e) continue;
    const w = e.bw * it.s * K, h = e.bh * it.s * K;
    if (w < .25 && h < .25) continue;
    const rx = Math.min(1.7, w * .42), ry = rx * .8;
    out.push({ x: it.p.x + off.x * rx * .35, y: it.p.y + .012, z: it.p.z + off.z * rx * .35, rx, ry });
  }
  return out;
}
function decalMeshes(group, decals, atlas) {
  for (const d of decals) {
    const e = atlas.map.get(d.svg); if (!e) continue;
    const g = new THREE.PlaneGeometry(1, 1), uv = g.attributes.uv;
    uv.setXY(0, e.u0, e.v1); uv.setXY(1, e.u1, e.v1); uv.setXY(2, e.u0, e.v0); uv.setXY(3, e.u1, e.v0);
    const sc = d.size / Math.max(e.bw, e.bh);
    g.scale(e.bw * sc, e.bh * sc, 1);
    const ry = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[d.face];
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: atlas.pages[e.page].tex, alphaTest: .4, transparent: false }));
    m.rotation.y = ry; m.position.copy(d.p);
    // 중심 맞추기: 그림의 원점이 bbox 중앙이 아닐 수 있음
    const cx = (e.bx + e.bw / 2) * sc, cy = -(e.by + e.bh / 2) * sc;
    m.translateX(cx); m.translateY(cy);
    group.add(m);
  }
}
function smokeAnim(view, group, pts) {
  if (!pts.length) return;
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .62, depthWrite: false });
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const puffs = [];
  for (const p of pts) for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(geo, mat); m.userData = { p, ph: i / 4 }; group.add(m); puffs.push(m); }
  view.anims.push(t => {
    for (const m of puffs) {
      const k = (t * .25 + m.userData.ph) % 1, p = m.userData.p;
      m.position.set(p.x + k * .5 + Math.sin(t + m.userData.ph * 6) * .05, p.y + k * 1.1, p.z - k * .2);
      m.scale.setScalar((.05 + k * .11) * Math.min(1, (1 - k) * 4));
    }
  });
}
function ambAnim(view, group, kinds, atlas, center, spread) {
  const list = [];
  const uniq = [...new Set(kinds || [])].filter(k => AMB_SVG[k]);
  uniq.forEach(k => { for (let n = 0; n < (k === 'bird' ? 3 : 6); n++) list.push({ k, svg: A.toned(AMB_SVG[k](['#ffd23f', '#ff9ec4', '#ffffff'][n % 3])), n }); });
  if (!list.length) return Promise.resolve();
  return atlas.ensure(list.map(x => x.svg)).then(() => {
    if (view.dead || group.parent !== view.scene) return;
    const items = list.map((x, i) => ({ e: atlas.map.get(x.svg), p: new THREE.Vector3(), s: 1.2, born: null, a: x }));
    const g = billboards(atlas, items, view.U); group.add(g);
    const rnd = A.rng('amb');
    const seeds = items.map(() => [rnd() * 6.28, .6 + rnd() * .6, rnd() * spread * .5 + spread * .2, rnd() * 3]);
    // 페이지별 메쉬의 aPos를 매 프레임 바꿈
    const meshes = g.children;
    view.anims.push(t => {
      let idx = 0;
      for (const m of meshes) {
        const P = m.geometry.attributes.aPos;
        for (let i = 0; i < P.count; i++, idx++) {
          const sd = seeds[idx] || seeds[0], kind = (items[idx] || items[0]).a.k;
          let x, y, z;
          if (kind === 'petal' || kind === 'leaf') { const f = (t * .12 * sd[1] + sd[0]) % 1; x = center.x + Math.cos(sd[0]) * sd[2] + Math.sin(t + sd[3]) * .6; z = center.z + Math.sin(sd[0]) * sd[2]; y = 4.5 - f * 4.5; }
          else if (kind === 'bubble') { const f = (t * .1 * sd[1] + sd[0]) % 1; x = center.x + Math.cos(sd[0]) * sd[2]; z = center.z + Math.sin(sd[0]) * sd[2]; y = .3 + f * 4; }
          else if (kind === 'bird') { const a = t * .25 * sd[1] + sd[0]; x = center.x + Math.cos(a) * spread * .7; z = center.z + Math.sin(a) * spread * .7; y = 5 + Math.sin(t + sd[3]) * .3; }
          else { const a = t * .35 * sd[1] + sd[0]; x = center.x + Math.cos(a) * sd[2] + Math.sin(t * 1.7 + sd[3]) * .4; z = center.z + Math.sin(a * 1.3) * sd[2]; y = 1.1 + Math.sin(t * 2.1 + sd[3]) * .35 + (kind === 'sparkle' ? 1 : 0); }
          P.setXYZ(i, x, y, z);
        }
        P.needsUpdate = true;
      }
    });
  });
}

/* ---------- 정원 하나 ---------- */
const DEF_RES = 2.4;
function garden(host, ans, seed, o = {}) {
  if (!webgl()) return null;
  const view = new View(host, Object.assign({ polar: .98 }, o));
  const atlas = atlasFor(o.res || DEF_RES);
  view.sun.position.set(-3.5, 15, 13); view.sun.target.position.set(5, 0, 5);
  const sc0 = view.sun.shadow.camera; sc0.left = -11; sc0.right = 11; sc0.top = 11; sc0.bottom = -11; sc0.near = 1; sc0.far = 50; sc0.updateProjectionMatrix();
  let prevKeys = null, pick = [], cursor = null, gen = 0, cur = { ans, seed };
  view.fit(false, o.radius || 6.6, o.target ? new THREE.Vector3(...o.target) : new THREE.Vector3(5, .6, 5.2));
  async function set(a, s) {
    cur = { ans: a, seed: s == null ? cur.seed : s };
    const my = ++gen;
    const sc = A.scene(cur.ans, cur.seed);
    const kit = sc.house ? houseKit(sc.house.job, sc.house.fav, sc.house.flower, clean(sc.house.emblem)) : sc.construction ? houseKit({ style: 'construction', wall: '#ffffff', roof: '#cccccc' }) : new Kit();
    const extra = kit.sprites.map(sp => ({ x: sp.x, y: sp.y, z: (sp.z || 0) + (sp.x < PX && sp.y < PY ? PZ : 0), s: sp.s, svg: sp.svg }));
    const items = spriteItems(sc, 0, 0, extra);
    await atlas.ensure(items.map(i => i.svg).concat(kit.decals.map(d => d.svg)));
    if (my !== gen || view.dead) return;
    const now = view.U.uTime.value;
    items.forEach(it => { it.e = atlas.map.get(it.svg); it.born = prevKeys && !prevKeys.has(it.key) ? now : null; });
    prevKeys = new Set(items.map(i => i.key));
    if (cursor) view.root.remove(cursor);
    view.clear();
    const R = view.root;
    // 땅
    const u = 96, cv = document.createElement('canvas'); cv.width = cv.height = N * u;
    paintGarden(cv.getContext('2d'), 0, 0, u, sc, A.rng(cur.seed + '|g3'), false);
    const gt = new THREE.CanvasTexture(cv); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 8;
    const gm = new THREE.MeshLambertMaterial({ map: gt });
    const uvf = (x, z) => [x / N, 1 - z / N];
    const ground = new THREE.Mesh(quadXZ(0, 0, N, N, 0, uvf), gm); ground.receiveShadow = true;
    const top = new THREE.Mesh(quadXZ(0, 0, PX, PY, PH, uvf), gm); top.receiveShadow = true;
    R.add(ground, top);
    pick = [top, ground];
    const stone = new THREE.MeshLambertMaterial({ map: wallTex('stone'), side: THREE.DoubleSide });
    const soil = new THREE.MeshLambertMaterial({ map: wallTex('soil'), side: THREE.DoubleSide });
    const pw = new THREE.Mesh(wallStrip([[0, 0], [PX, 0], [PX, PY], [0, PY], [0, 0]], 0, PH, 1.3), stone); pw.castShadow = true; pw.receiveShadow = true;
    const sw = new THREE.Mesh(wallStrip([[0, 0], [N, 0], [N, N], [0, N], [0, 0]], -.95, 0, 2), soil);
    const bottom = new THREE.Mesh(quadXZ(0, 0, N, N, -.95, () => [0, 0]), new THREE.MeshLambertMaterial({ color: tn('#7a5a3e'), side: THREE.DoubleSide }));
    R.add(pw, sw, bottom);
    // 모형: 집 + 울타리 + 계단
    const hk = kit.build(view.mat, view.lineMat); hk.position.y = PH; R.add(hk);
    const fk = new Kit(); fenceKit(fk, sc.fences); if (sc.stairs) stairsKit(fk); R.add(fk.build(view.mat, view.lineMat));
    const dg = new THREE.Group(); dg.position.y = PH; decalMeshes(dg, kit.decals, atlas); R.add(dg);
    smokeAnim(view, hk, kit.smoke);
    // 그림 세우기
    R.add(billboards(atlas, items, view.U));
    R.add(blobShadows(shadowsFor(items, view.sun)));
    if (!o.noAmbient) ambAnim(view, R, sc.amb, atlas, new THREE.Vector3(5, 0, 5), 7);
    if (cursor) { R.add(cursor); }
    view.moved = true;
    return sc;
  }
  function tileOf(e) {
    const h = view.ray(e, pick); if (!h) return null;
    const i = Math.floor(h.point.x), j = Math.floor(h.point.z);
    if (i < 0 || j < 0 || i >= N || j >= N) return null;
    if (h.object === pick[0] && !(i < PX && j < PY)) return null;
    if (h.object === pick[1] && i < PX && j < PY) return null;
    return { i, j };
  }
  function setCursor(t, bad) {
    if (cursor) { view.root.remove(cursor); cursor.geometry.dispose(); cursor.material.dispose(); cursor = null; }
    if (!t) return;
    const y = (t.i < PX && t.j < PY ? PH : 0) + .03;
    const g = quadXZ(t.i + .04, t.j + .04, t.i + .96, t.j + .96, y, () => [0, 0]);
    cursor = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: bad ? 0xe5534b : 0xfffbe8, transparent: true, opacity: .45, depthWrite: false }));
    cursor.renderOrder = 3; view.root.add(cursor);
  }
  if (o.onTap) view.onTap = e => { const t = tileOf(e); if (t) o.onTap(t.i, t.j); };
  if (o.onHover) { view.onHover = e => { const t = tileOf(e); setCursor(t, t && o.onHover(t.i, t.j)); }; view.onLeave = () => setCursor(null); }
  const ready = set(ans, seed);
  const h = { view, set, ready, setCursor, home: () => { view.touched = false; view.fit(true); }, dispose: () => view.dispose(), screenOfTile: (i, j) => { const r = view.canvas.getBoundingClientRect(), p = view.screenOf(W3(i + .5, j + .5, i < PX && j < PY ? PZ : 0)); return [r.left + p.x, r.top + p.y]; } };
  window.G3.lastGarden = h;
  return h;
}

/* ---------- 마을 ---------- */
function village(host, gardens, o = {}) {
  if (!webgl()) return null;
  const small = Math.min(screen.width || 9999, screen.height || 9999) < 820;
  const view = new View(host, Object.assign({ fov: 34, polar: .9, fps: small ? 30 : 45, shadowMap: small ? 2048 : 4096, maxDpr: small ? 1.5 : 1.75 }, o));
  view.controls.maxPolarAngle = 1.28;
  const atlas = atlasFor(o.res || 1.3);
  let lots = [], gen = 0, bounds = null;
  async function set(list, opts = {}) {
    const my = ++gen;
    const L = A.villageLayout(list.length), { k, c } = L, S = N + 3, ROAD = 3, span = k * S - ROAD, M = 10, lo = -M, hi = span + M, Wd = hi - lo;
    const rnd = A.rng('village|' + (o.seed || ''));
    const ry0 = span + ROAD + 2.2, ry1 = ry0 + 2.4, bx0 = c * S - ROAD, bx1 = c * S, pc = c * S + N / 2;
    // 각 집터의 장면
    const lotData = L.cells.map((cell, idx) => {
      const g = list[idx], ox = cell.bi * S, oy = cell.bj * S;
      return { g, ox, oy, sc: g ? A.scene(g.locked ? g.answers : {}, g.id, { lite: true }) : null };
    });
    // 땅 텍스처
    const maxT = Math.min(view.renderer.capabilities.maxTextureSize, 4096);
    const u = Math.max(12, Math.min(36, Math.floor(maxT / Wd)));
    const cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(Wd * u);
    const ctx = cv.getContext('2d');
    const X = x => (x - lo) * u, Y = y => (y - lo) * u;
    const GR = tn('#a3cf68');
    ctx.fillStyle = GR; ctx.fillRect(0, 0, cv.width, cv.height);
    for (let n = 0; n < Wd * Wd / 10; n++) { ctx.globalAlpha = .4; ctx.fillStyle = rnd() < .6 ? tn('#b2d97a') : tn('#97c35e'); ctx.beginPath(); ctx.ellipse(X(lo + rnd() * Wd), Y(lo + rnd() * Wd), (1 + rnd() * 2) * u, (.8 + rnd() * 1.6) * u, rnd() * 3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 강
    ctx.fillStyle = tn('#d9cdb0'); ctx.fillRect(X(lo), Y(ry0 - .3), Wd * u, (ry1 - ry0 + .6) * u);
    const wg = ctx.createLinearGradient(0, Y(ry0), 0, Y(ry1)); wg.addColorStop(0, tn('#78b8d8')); wg.addColorStop(.5, tn('#93cde4')); wg.addColorStop(1, tn('#a9dcec'));
    ctx.fillStyle = wg; ctx.fillRect(X(lo), Y(ry0), Wd * u, (ry1 - ry0) * u);
    ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = .7; ctx.lineWidth = u * .07; ctx.lineCap = 'round'; ctx.beginPath();
    for (let n = 0; n < Wd * 1.3; n++) { const x = X(lo + rnd() * Wd), y = Y(ry0 + .4 + rnd() * (ry1 - ry0 - .8)); ctx.moveTo(x, y); ctx.lineTo(x + u * (.3 + rnd() * .4), y - u * .03); }
    ctx.stroke(); ctx.globalAlpha = 1;
    // 길
    const road = (x0, y0, x1, y1) => { ctx.fillStyle = tn('#d3c29c'); ctx.fillRect(X(x0 - .1), Y(y0 - .1), (x1 - x0 + .2) * u, (y1 - y0 + .2) * u); };
    const road2 = (x0, y0, x1, y1) => { ctx.fillStyle = tn('#efe6d0'); ctx.fillRect(X(x0), Y(y0), (x1 - x0) * u, (y1 - y0) * u); };
    const roads = [];
    for (let b = 0; b <= k; b++) { const t0 = b * S - ROAD, t1 = b * S; roads.push([t0, -ROAD, t1, span + ROAD], [-ROAD, t0, span + ROAD, t1]); }
    roads.push([bx0, span + ROAD, bx1, hi - .2], [bx0, lo + .2, bx1, -ROAD]);
    roads.forEach(r => road(...r)); roads.forEach(r => road2(...r));
    ctx.strokeStyle = tn('#d6c7a4'); ctx.lineWidth = Math.max(1, u * .04); ctx.beginPath();
    for (const [x0, y0, x1, y1] of roads) {
      if (x1 - x0 > y1 - y0) for (let x = Math.ceil(x0); x < x1; x++) { ctx.moveTo(X(x), Y(y0 + .05)); ctx.lineTo(X(x), Y(y1 - .05)); }
      else for (let y = Math.ceil(y0); y < y1; y++) { ctx.moveTo(X(x0 + .05), Y(y)); ctx.lineTo(X(x1 - .05), Y(y)); }
    }
    ctx.stroke();
    // 광장
    const pr = N / 2 + .6;
    ctx.fillStyle = tn('#efe6d0'); ctx.strokeStyle = tn('#bfae88'); ctx.lineWidth = u * .08;
    ctx.beginPath(); ctx.arc(X(pc), Y(pc), pr * u, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = tn('#d3c29c'); ctx.lineWidth = u * .06;
    [.82, .62, .42].forEach(f => { ctx.beginPath(); ctx.arc(X(pc), Y(pc), pr * f * u, 0, 7); ctx.stroke(); });
    ctx.strokeStyle = tn('#d9cba8'); ctx.lineWidth = u * .04; ctx.beginPath();
    for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; ctx.moveTo(X(pc + Math.cos(t) * pr * .42), Y(pc + Math.sin(t) * pr * .42)); ctx.lineTo(X(pc + Math.cos(t) * pr * .99), Y(pc + Math.sin(t) * pr * .99)); }
    ctx.stroke();
    // 들판
    const crops = ['pumpkin', 'melon', 'wheat', 'veg'], fields = [];
    const fieldRow = (x0, x1, y0, h, axis) => {
      let t = x0, n = 0;
      while (t < x1 - 2.5) {
        const w = Math.min(3 + Math.floor(rnd() * 3), x1 - t), crop = crops[(n + Math.floor(rnd() * 2)) % 4];
        if (axis === 'x') { if (!(t + w > bx0 - .3 && t < bx1 + .3)) fields.push([t, y0, w, h, crop]); }
        else fields.push([y0, t, h, w, crops[(n + 1) % 4]]);
        t += w + 1; n++;
      }
    };
    fieldRow(lo + 2.5, hi - 2, ry1 + 1, Math.min(3, hi - ry1 - 3.5), 'x');
    fieldRow(lo + 3, span + ROAD, lo + 3.5, 3, 'x');
    fieldRow(-ROAD + 1, span - 1, span + ROAD + 1.2, 3.5, 'y');
    for (const [x0, y0, w, h, crop] of fields) {
      if (crop === 'wheat') {
        ctx.fillStyle = tn('#e9cf7c'); ctx.fillRect(X(x0), Y(y0), w * u, h * u);
        ctx.strokeStyle = tn('#c9a24e'); ctx.lineWidth = u * .04; ctx.beginPath(); for (let t = .3; t < h; t += .3) { ctx.moveTo(X(x0 + .1), Y(y0 + t)); ctx.lineTo(X(x0 + w - .1), Y(y0 + t)); } ctx.stroke();
      } else {
        ctx.fillStyle = tn('#8a6a4c'); ctx.fillRect(X(x0), Y(y0), w * u, h * u);
        ctx.strokeStyle = tn('#6e523a'); ctx.lineWidth = u * .12; ctx.beginPath(); for (let t = .5; t < h; t += .5) { ctx.moveTo(X(x0 + .15), Y(y0 + t)); ctx.lineTo(X(x0 + w - .15), Y(y0 + t)); } ctx.stroke();
        for (let a = .5; a < w - .2; a += .6) for (let b = .5; b < h - .2; b += .5) {
          const cx = X(x0 + a + (rnd() - .5) * .12), cy = Y(y0 + b);
          ctx.fillStyle = tn(crop === 'pumpkin' ? '#e98a3d' : crop === 'melon' ? '#6aa04a' : '#86bb5a');
          ctx.strokeStyle = tn(crop === 'pumpkin' ? '#a85a22' : '#3f6e2e'); ctx.lineWidth = u * .025;
          ctx.beginPath(); ctx.arc(cx, cy, u * (crop === 'veg' ? .14 : .19), 0, 7); ctx.fill(); ctx.stroke();
        }
      }
    }
    // 집터 땅
    for (const d of lotData) {
      if (d.sc) paintGarden(ctx, d.ox - lo, d.oy - lo, u, d.sc, A.rng(d.g.id + '|v3'), true);
      else { ctx.fillStyle = tn('#b2d97a'); ctx.fillRect(X(d.ox + .3), Y(d.oy + .3), (N - .6) * u, (N - .6) * u); }
    }
    // 그림·모형 모으기
    const items = [], kits = [], fk = new Kit(), mk = new Kit();
    const sp = (x, y, z, s, svg, flip) => items.push({ svg: clean(svg), p: W3(x, y, z), s, flip });
    for (const d of lotData) {
      if (!d.sc) {
        const r2 = A.rng('empty' + d.ox + ',' + d.oy);
        for (let n = 0; n < 6; n++) { const i = 1 + r2() * (N - 2), j = 1 + r2() * (N - 2); sp(d.ox + i, d.oy + j, 0, .9 + r2() * .4, n % 3 ? A.tree3('bush', '#86bb5a', true) : A.tree3('round', '#9cc96a', true)); }
        sp(d.ox + N / 2, d.oy + N / 2, 0, 1.2, A.emptySign());
        fenceKit(fk, [[.3, .3, N - .3, .3, 0], [.3, .3, .3, N - .3, 0], [N - .3, .3, N - .3, N - .3, 0], [.3, N - .3, N - .3, N - .3, 0]].map(f => [f[0] + d.ox, f[1] + d.oy, f[2] + d.ox, f[3] + d.oy, 0]), undefined, true);
        continue;
      }
      const sc = d.sc;
      const kit = sc.house ? houseKit(sc.house.job, sc.house.fav, sc.house.flower, clean(sc.house.emblem)) : houseKit({ style: 'construction', wall: '#ffffff', roof: '#cccccc' });
      kits.push({ kit, d });
      for (const s of sc.sprites) sp(d.ox + s.x, d.oy + s.y, s.z, s.s, s.svg);
      for (const s of kit.sprites) sp(d.ox + s.x, d.oy + s.y, (s.z || 0) + PZ, s.s, s.svg);
      fenceKit(fk, sc.fences.map(f => [f[0] + d.ox, f[1] + d.oy, f[2] + d.ox, f[3] + d.oy, f[4]]), undefined, true);
      if (sc.stairs) stairsKit(fk, d.ox, d.oy);
    }
    // 광장 · 가로등 · 양 · 숲
    sp(pc - 1.4, pc - .2, 0, 2.2, A.sprite3('fountain', { fav: '#93cde4' }));
    sp(pc + 2.6, pc - 2.4, 0, 1.9, A.tree3('round', '#86bb5a'));
    sp(pc - 2.8, pc + 1.4, 0, 1.5, A.tree3('cypress', '#5e9a52'));
    sp(pc + 1.6, pc + 2.6, 0, 1.6, A.sprite3('bench', {}));
    sp(pc + 3.6, pc + .8, 0, 1.6, A.sprite3('cart', {}));
    for (let bi = 0; bi <= k; bi++) for (let bj = 0; bj <= k; bj++) sp(bi * S - ROAD / 2 + 1.2, bj * S - ROAD / 2 + 1.2, 0, 1.3, A.sprite3('lamp', {}));
    for (let n = 0; n < 7; n++) sp(span + ROAD + 1.5 + rnd() * 3, span * .55 + rnd() * span * .4, 0, 1.3, A.sprite3('sheep', {}), rnd() < .5);
    const cyCols = ['#5e9a52', '#4f8a4e', '#6aa65a', '#578f4c'], rdCols = ['#86bb5a', '#9cc96a', '#78ad52', '#a9cf6e'];
    for (let x = lo + .5; x < hi; x += 1.3) for (let y = lo + .5; y < hi; y += 1.3) {
      const edge = Math.min(x - lo, y - lo, hi - x, hi - y);
      if (edge > 2.3) continue;
      if (y > ry0 - 1 && y < ry1 + 1) continue;
      if (x > bx0 - .5 && x < bx1 + .5 && (y > hi - 3 || y < lo + 3)) continue;
      const cy = rnd() < .55;
      sp(x + (rnd() - .5) * .6, y + (rnd() - .5) * .6, 0, 1.15 + rnd() * .45, cy ? A.tree3('cypress', cyCols[Math.floor(rnd() * 4)], true) : A.tree3('round', rdCols[Math.floor(rnd() * 4)], true));
    }
    for (let x = lo + 3; x < hi - 2; x += 3 + rnd() * 3) { if (x > bx0 - 1.5 && x < bx1 + 1.5) continue; sp(x, ry0 - .9, 0, 1.1, rnd() < .5 ? A.tree3('cypress', '#5e9a52', true) : A.tree3('round', '#9cc96a', true)); }
    for (const [x0, y0, w, h, crop] of fields) {
      fenceKit(fk, [[x0, y0, x0 + w, y0, 0], [x0, y0, x0, y0 + h, 0], [x0 + w, y0, x0 + w, y0 + h, 0], [x0, y0 + h, x0 + w, y0 + h, 0]], '#a57d55', true);
      if (crop === 'pumpkin' || crop === 'melon') { /* 땅 그림에 이미 그려 둠 */ }
    }
    // 다리
    mk.box(bx0 - .15, ry0 - .5, 0, ROAD + .3, ry1 - ry0 + 1, 5, '#b88a5c');
    for (let yy = ry0 - .4; yy < ry1 + .5; yy += .25) mk.box(bx0 - .1, yy, 5, ROAD + .2, .02, .4, '#94693f', false);
    fenceKit(fk, [[bx0 - .1, ry0 - .5, bx0 - .1, ry1 + .5, 5], [bx1 + .1, ry0 - .5, bx1 + .1, ry1 + .5, 5]], '#9a6e48', true);
    // 풍차 (날개가 돎)
    const mills = [[lo + 2.8, -ROAD - 2.2], [span * .7, lo + 2], [span + ROAD + 4.6, span * .35], [span + ROAD + 6, -2]];
    const millRoofs = ['#d9875a', '#c96a4f', '#7a83c0', '#d9875a'];
    const blades = [];
    mills.forEach(([x, y], i) => {
      mk.cyl(x, y, 0, 1.25, 150, '#f3ead6', 16, .8);
      mk.cone(x, y, 150, 1.1, 60, millRoofs[i], 16);
      mk.fbox('S', y + 1.2, x - .3, x + .3, 0, 40, .02, .06, '#8a5a35', true);
      win(mk, 'S', y + 1.0, x - .2, x + .2, 82, 102);
      blades.push({ p: W3(x, y + .98, 162), i });
    });
    // 학급 간판
    const signC = document.createElement('canvas'); signC.width = 1024; signC.height = 220;
    const sx = signC.getContext('2d');
    sx.fillStyle = tn('#f6efdf'); rr(sx, 6, 6, 1012, 208, 30); sx.fill(); sx.lineWidth = 8; sx.strokeStyle = tn('#8c6748'); sx.stroke();
    sx.setLineDash([16, 14]); sx.lineWidth = 4; rr(sx, 30, 30, 964, 160, 20); sx.stroke(); sx.setLineDash([]);
    sx.fillStyle = INK; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.font = "96px Jua, 'Gowun Dodum', sans-serif";
    sx.fillText((o.className || '우리 반 마을').slice(0, 14), 512, 116, 940);
    // 모양 만들기는 글꼴 준비 뒤로
    await Promise.all([atlas.ensure(items.map(i => i.svg).concat(kits.flatMap(x => x.kit.decals.map(d => d.svg)))), document.fonts ? document.fonts.ready.catch(() => { }) : null]);
    if (my !== gen || view.dead) return;
    // 글꼴이 늦게 와도 다시 그림
    sx.clearRect(0, 0, 1024, 220); sx.fillStyle = tn('#f6efdf'); rr(sx, 6, 6, 1012, 208, 30); sx.fill(); sx.lineWidth = 8; sx.strokeStyle = tn('#8c6748'); sx.stroke();
    sx.setLineDash([16, 14]); sx.lineWidth = 4; rr(sx, 30, 30, 964, 160, 20); sx.stroke(); sx.setLineDash([]);
    sx.fillStyle = INK; sx.fillText((o.className || '우리 반 마을').slice(0, 14), 512, 116, 940);
    items.forEach(it => { it.e = atlas.map.get(it.svg); });
    view.clear();
    const R = view.root;
    view.sun.position.set(pc - 30, 70, pc + 50); view.sun.target.position.set(pc, 0, pc);
    const gt = new THREE.CanvasTexture(cv); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 8;
    const gm = new THREE.MeshLambertMaterial({ map: gt });
    const uvf = (x, z) => [(x - lo) / Wd, 1 - (z - lo) / Wd];
    const ground = new THREE.Mesh(quadXZ(lo, lo, hi, hi, 0, uvf), gm); ground.receiveShadow = true; R.add(ground);
    const soil = new THREE.MeshLambertMaterial({ map: wallTex('soil'), side: THREE.DoubleSide });
    R.add(new THREE.Mesh(wallStrip([[lo, lo], [hi, lo], [hi, hi], [lo, hi], [lo, lo]], -1.2, 0, 2), soil));
    // 언덕(2층 땅)
    const stone = new THREE.MeshLambertMaterial({ map: wallTex('stone'), side: THREE.DoubleSide });
    const plat = [], tops = [];
    for (const { d } of kits) {
      plat.push(wallStrip([[d.ox, d.oy], [d.ox + PX, d.oy], [d.ox + PX, d.oy + PY], [d.ox, d.oy + PY], [d.ox, d.oy]], 0, PH, 1.3));
      tops.push(quadXZ(d.ox, d.oy, d.ox + PX, d.oy + PY, PH, uvf));
    }
    if (plat.length) {
      const pm = new THREE.Mesh(mergeGeometries(plat), stone); pm.castShadow = true; pm.receiveShadow = true; R.add(pm);
      const tm = new THREE.Mesh(mergeGeometries(tops), gm); tm.receiveShadow = true; R.add(tm);
      plat.concat(tops).forEach(g => g.dispose());
    }
    for (const { kit, d } of kits) {
      const hk = kit.build(view.mat, view.lineMat); hk.position.set(d.ox, PH, d.oy); R.add(hk);
      const dg = new THREE.Group(); dg.position.set(d.ox, PH, d.oy); decalMeshes(dg, kit.decals, atlas); R.add(dg);
    }
    R.add(fk.build(view.mat, view.lineMat), mk.build(view.mat, view.lineMat));
    // 풍차 날개
    const bladeGeo = (() => { const kk = new Kit(); for (let a = 0; a < 4; a++) { const g = new THREE.BoxGeometry(.09, 2.3, .04); g.translate(0, 1.15, 0); g.rotateZ(a * Math.PI / 2); kk.put(g, '#8a5a35', false); const s = new THREE.BoxGeometry(.5, 1.7, .02); s.translate(.29, 1.35, .03); s.rotateZ(a * Math.PI / 2); kk.put(s, '#fbf6ea', true); } kk.put(new THREE.CylinderGeometry(.12, .12, .12, 10).rotateX(Math.PI / 2), '#8a5a35', false); return kk; })();
    blades.forEach(b => { const g = bladeGeo.build(view.mat, view.lineMat); g.position.copy(b.p); R.add(g); view.anims.push(t => { g.rotation.z = -t * .6 - b.i; }); });
    // 간판
    const st = new THREE.CanvasTexture(signC); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 8;
    const sg = new THREE.Group();
    const board = new THREE.Mesh(new THREE.PlaneGeometry(8, 8 * 220 / 1024), new THREE.MeshLambertMaterial({ map: st, side: THREE.DoubleSide }));
    board.position.y = 2.6; sg.add(board);
    const postK = new Kit(); postK.box(-.08, -.08, 0, .16, .16, 80, '#8c6748'); sg.add(postK.build(view.mat, view.lineMat));
    sg.position.set(pc + .5, 0, pc + 3.8); R.add(sg);
    view.anims.push(() => { sg.rotation.y = Math.atan2(view.camera.position.x - sg.position.x, view.camera.position.z - sg.position.z); });
    // 그림
    R.add(billboards(atlas, items, view.U));
    R.add(blobShadows(shadowsFor(items, view.sun), .26));
    ambAnim(view, R, ['butterfly', 'bird'], atlas, new THREE.Vector3(pc, 0, pc), span * .6);
    // 빛 · 카메라
    const scm = view.sun.shadow.camera, ext = Wd * .62; scm.left = -ext; scm.right = ext; scm.top = ext; scm.bottom = -ext; scm.near = 1; scm.far = 260; scm.updateProjectionMatrix();
    lots = lotData.map(d => ({ id: d.g ? d.g.id : null, ox: d.ox, oy: d.oy, top: W3(d.ox + 2.5, d.oy + 2.5, PZ + 140) }));
    bounds = { lo, hi, pc, span };
    view.controls.minDistance = 5; view.controls.maxDistance = Wd * 5;
    view.clamp = () => { const t = view.controls.target; t.x = Math.max(lo, Math.min(hi, t.x)); t.z = Math.max(lo, Math.min(hi, t.z)); t.y = Math.max(0, Math.min(4, t.y)); };
    if (!opts.keep) {
      const target = new THREE.Vector3(pc, 0, pc + 1);
      view.fit(false, span * .62 + 4, target, .88);
      if (opts.focus) focus(opts.focus, false);
    }
    view.moved = true;
  }
  function focus(id, anim = true) {
    const l = lots.find(x => x.id === id); if (!l) return false;
    view.touched = true;
    view.flyTo(W3(l.ox + N / 2, l.oy + N / 2, 20), 30 / Math.min(1, Math.sqrt(view.camera.aspect)), .92);
    if (!anim) view.tween.d = 1;
    return true;
  }
  function lotAt(e) {
    const ray = view.ray(e); if (!ray) return null;
    const p = new THREE.Vector3();
    for (const h of [PH, 0]) {
      if (!ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -h), p)) continue;
      const l = lots.find(x => x.id && p.x >= x.ox && p.x <= x.ox + N && p.z >= x.oy && p.z <= x.oy + N && (h === 0 || (p.x < x.ox + PX && p.z < x.oy + PY)));
      if (l) return l.id;
    }
    return null;
  }
  view.onTap = e => { const id = lotAt(e); if (id && o.onPick) o.onPick(id); };
  view.onHover = e => { view.canvas.style.cursor = lotAt(e) ? 'pointer' : ''; };
  const ready = set(gardens, { focus: o.focus });
  return {
    view, set, ready, focus,
    fit: () => { if (bounds) view.fit(true, bounds.span * .62 + 4, new THREE.Vector3(bounds.pc, 0, bounds.pc + 1), .88); },
    lotScreen: id => { const l = lots.find(x => x.id === id); if (!l) return null; const s = view.screenOf(l.top); s.d = view.camera.position.distanceTo(l.top); return s; },
    zoom: () => view.camera.position.distanceTo(view.controls.target),
    dispose: () => view.dispose(),
  };
}

window.G3 = { ok: webgl, garden, village, THREE, _atlas: ATLAS };
window.dispatchEvent(new Event('g3ready'));
