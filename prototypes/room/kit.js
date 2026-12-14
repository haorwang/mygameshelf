// 材质和几何小工具：照搬卡通 GTA 的三段卡通光（toon ramp）、紫色阴影补光和像素花纹贴图。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';

export const PAL = {
  outline: '#262f35', shadowTint: '#6d5c9c',
  woodLight: '#c99566', wood: '#a8724a', woodDark: '#6e4a32', white: '#f4efe4', offWhite: '#e6dfd0',
  black: '#2a2933', chrome: '#c9c7cf', steel: '#9ea3ab', red: '#e04e5b', redDark: '#b2384a', blue: '#5d7fb8', navy: '#3d4f7a',
  green: '#6f9a64', teal: '#3fa39b', mustard: '#e2b54a', orange: '#e08a4a', pink: '#e09aa4', purple: '#7d62b8',
  skin: '#f0b98d', skinDark: '#c98a5e', hair: '#5b3a2a', jeans: '#3d4f7a', shoe: '#f2efe8',
  leaf: '#6f9a4c', leafLight: '#86b05a', pot: '#c0674a', screenOff: '#1e1d26', cream: '#efe3c4'
};

function makeRamp() {
  const n = 32, data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const ndl = ((i + 0.5) / n) * 2 - 1; const v = ndl < 0.02 ? 0 : ndl < 0.42 ? 150 : 255; data.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(data, n, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
}
export const RAMP = makeRamp();
export const TEX_PER_M = 44;

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.userData.canvas = c; return t;
}
const PAT = {};
function pattern(kind) {
  if (PAT[kind]) return PAT[kind];
  return PAT[kind] = canvasTex(16, 16, (g) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 16, 16);
    const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    if (kind === 'plank') { for (let x = 3; x < 16; x += 4) px(x, 0, '#d8d0c7', 1, 16); for (let x = 0; x < 16; x += 4) px(x, (x * 7 + 3) % 16, '#dfd8cf', 3, 1); px(9, 5, '#eee9e2', 1, 2); }
    if (kind === 'stars') { px(3, 3, '#ffffffcc'); px(2, 3, '#e9e6f6'); px(4, 3, '#e9e6f6'); px(3, 2, '#e9e6f6'); px(3, 4, '#e9e6f6'); px(11, 10, '#e9e6f6'); px(12, 10, '#e9e6f6'); px(11, 11, '#e9e6f6'); px(12, 11, '#e9e6f6'); px(8, 14, '#eeeaf6'); }
    if (kind === 'stripes') { for (let x = 0; x < 16; x += 8) px(x, 0, '#e8e2ef', 3, 16); }
    if (kind === 'knit') { for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 * 2; x < 16; x += 4) px(x, y, '#e2dbe4', 2, 2); }
    if (kind === 'peg') { for (let y = 2; y < 16; y += 4) for (let x = 2; x < 16; x += 4) px(x, y, '#a9b3c8'); }
    if (kind === 'check') { for (let y = 0; y < 16; y += 8) for (let x = (y / 8) % 2 * 8; x < 16; x += 16) px(x, y, '#cfc6d6', 8, 8); }
    if (kind === 'speckle') { let s = 7; for (let i = 0; i < 10; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; const x = s % 16; s = (s * 1103515245 + 12345) & 0x7fffffff; px(x, s % 16, i % 2 ? '#efefef' : '#e3e3e3'); } }
  }, true);
}

const cache = new Map();
export function toon(c, o = {}) {
  const key = c + '|' + (o.pattern || '') + '|' + (o.emissive || '') + '|' + (o.ei || '');
  if (!o.unique && cache.has(key)) return cache.get(key);
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: RAMP });
  if (o.pattern) m.map = pattern(o.pattern);
  if (o.map) m.map = o.map;
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  if (!o.unique) cache.set(key, m);
  return m;
}
// 夜里会亮的材质（灯、窗、星星贴纸）
export const glows = [];
export function glow(c, g, strength = 1, base = 0) { const m = toon(c, { unique: true }); m.emissive = new THREE.Color(g); m.emissiveIntensity = base; glows.push({ m, s: strength, b: base }); return m; }

export function box(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.getAttribute('uv');
  const spans = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], k = TEX_PER_M / 16;
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * spans[f][0] * k, uv.getY(i) * spans[f][1] * k); }
  uv.needsUpdate = true; return g;
}
/** 圆角盒子：分段盒子的顶点先夹到内盒，再沿外推方向推出半径 r，法线顺着推的方向，卡通光下边缘会有一条亮边 */
export function rbox(w, h, d, r, k = 3) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const n = 2 * k + 1, g = new THREE.BoxGeometry(w, h, d, n, n, n);
  const p = g.getAttribute('position'), nr = g.getAttribute('normal'), uv = g.getAttribute('uv');
  const half = [w / 2, h / 2, d / 2], v = [0, 0, 0], c = [0, 0, 0];
  const remap = (x, hh, size) => { const i = Math.round((x / size + 0.5) * n); return i <= k ? -hh + r * i / k : hh - r * (n - i) / k; };
  for (let i = 0; i < p.count; i++) {
    v[0] = remap(p.getX(i), half[0], w); v[1] = remap(p.getY(i), half[1], h); v[2] = remap(p.getZ(i), half[2], d);
    for (let a = 0; a < 3; a++) c[a] = Math.max(-half[a] + r, Math.min(half[a] - r, v[a]));
    let dx = v[0] - c[0], dy = v[1] - c[1], dz = v[2] - c[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    p.setXYZ(i, c[0] + dx * r, c[1] + dy * r, c[2] + dz * r); nr.setXYZ(i, dx, dy, dz);
  }
  // 贴图密度跟 box() 一致
  const spans = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], kk = TEX_PER_M / 16, per = (n + 1) * (n + 1);
  for (let f = 0; f < 6; f++) for (let j = 0; j < per; j++) { const i = f * per + j; uv.setXY(i, uv.getX(i) * spans[f][0] * kk, uv.getY(i) * spans[f][1] * kk); }
  p.needsUpdate = nr.needsUpdate = uv.needsUpdate = true; g.computeBoundingSphere(); return g;
}
export function spherify(g, c = new THREE.Vector3()) {
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  n.needsUpdate = true; return g;
}
export function taper(bw, bd, tw, td, h) {
  const g = new THREE.BoxGeometry(bw, h, bd); g.translate(0, h / 2, 0);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (p.getY(i) > h / 2) p.setXYZ(i, p.getX(i) * tw / bw, p.getY(i), p.getZ(i) * td / bd);
  g.computeVertexNormals(); return g;
}

/** 家具小搭建器：b() 盒子（底面在 y）、cyl() 圆柱、ball() 球 */
export class FB {
  constructor() { this.g = new THREE.Group(); }
  add(m, cast = true) { m.castShadow = cast; m.receiveShadow = true; this.g.add(m); return m; }
  m(c) { return typeof c === 'string' ? toon(c) : c; }
  b(w, h, d, c, x = 0, y = 0, z = 0, cast = true) { const m = new THREE.Mesh(box(w, h, d), this.m(c)); m.position.set(x, y + h / 2, z); return this.add(m, cast); }
  rb(w, h, d, r, c, x = 0, y = 0, z = 0, cast = true) { const m = new THREE.Mesh(rbox(w, h, d, r), this.m(c)); m.position.set(x, y + h / 2, z); return this.add(m, cast); }
  cyl(r, h, c, x = 0, y = 0, z = 0, seg = 10, r2 = r) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), this.m(c)); m.position.set(x, y + h / 2, z); return this.add(m); }
  ball(r, c, x = 0, y = 0, z = 0, detail = 1) { const g = new THREE.IcosahedronGeometry(r, detail); spherify(g); const m = new THREE.Mesh(g, this.m(c)); m.position.set(x, y, z); return this.add(m); }
  at(x, y, z, ry = 0) { this.g.position.set(x, y, z); this.g.rotation.y = ry; return this; }
}
