// 主循环：灯光、机位、点击、卡带动画、电视画面、广告位。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { FisheyePixel } from './pipeline.js';
import { buildRoom, makeCart, ROOM, LAYOUT } from './room.js';
import { glows } from './kit.js';
import { Boy } from './boy.js';
import { createPlaylist } from './playlist.js';
import { Sway } from './sway.js';
import { OBSTACLES } from './toys.js';

const $ = id => document.getElementById(id);
const cv = $('c');
const P = new FisheyePixel(cv);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1d1a2f');
const BEDCAM = [-2.3, 1.85, 2.05];
const R = buildRoom(scene, new THREE.Vector3(...BEDCAM));
const cam = P.camera;

// ---------------- 灯光（卡通 GTA 的三套时段，补了室内灯）
const sun = new THREE.DirectionalLight('#fff0d6', 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);
const fill = new THREE.HemisphereLight('#8f6ff0', '#8a6a9a', 1.4); scene.add(fill);
let lantMat = null, deskMats = [];   // deskMats：书桌台灯灯罩 / 灯泡，台灯关着时它们也别亮   // 吊灯灯罩的材质：夜里吊灯关着时灯罩别自己发亮
const ceil = new THREE.PointLight('#ffe2b0', 0, 14, 1.2); ceil.position.set(0.4, ROOM.H - 0.82, -0.4);   // 光源放进吊灯灯罩里（原来在灯罩下面，灯罩把天花板挡出一大块黑影）
// 吊灯自己（灯罩、圈、吊线、灯座）不挡这盏灯的光
scene.updateMatrixWorld(true); { const v = new THREE.Vector3(); scene.traverse(o => { if (o.isMesh && o.castShadow) { o.getWorldPosition(v); if (Math.abs(v.x - 0.4) < 0.05 && Math.abs(v.z + 0.4) < 0.05 && v.y > ROOM.H - 1.3) { o.castShadow = false; if (o.material.emissive && Math.abs(v.y - (ROOM.H - 0.82)) < 0.05) lantMat = o.material; } }
  if (o.isMesh && o.material && o.material.emissive && glows.some(g => g.m === o.material)) { o.getWorldPosition(v); if (v.distanceTo(new THREE.Vector3(-3.2, 1.55, -1.35)) < 0.6 && !deskMats.includes(o.material)) deskMats.push(o.material); } }); } ceil.castShadow = true; ceil.shadow.mapSize.set(1024, 1024); scene.add(ceil);
const desk = new THREE.PointLight('#ffd08a', 0, 5, 1.5); desk.position.set(-3.2, 1.55, -1.35); scene.add(desk);
const tvL = new THREE.PointLight('#7fd0ff', 0, 6, 1.4); tvL.position.set(1.95, 1.3, -1.3); scene.add(tvL);
// 夜里的暖光（用户 12-15：夜里男孩被电视的蓝光和月光打得发灰发紫，看着吓人）：从床这边斜着照向懒人沙发的一盏暖色小灯，
// 像床头小夜灯 / 灯串的光，让他脸上是柔和的暖色；白天不开
const cozy = new THREE.PointLight('#ffc48a', 0, 4.2, 1.4); cozy.position.set(0.9, 1.75, 1.3); scene.add(cozy);
// 夜里的几盏小暖灯（都不投影，省性能）：落地灯（新加的，懒人沙发和电视柜之间）、床头柜熔岩灯、灯串洗墙
const floorL = new THREE.PointLight('#ffb36b', 0, 4.5, 2); floorL.position.set(2.66, 1.42, -0.12); scene.add(floorL);
const lavaL = new THREE.PointLight('#ff9e86', 0, 3, 2); lavaL.position.set(-1.11, 1.05, 2.42); scene.add(lavaL);
const strL = new THREE.PointLight('#ffd49a', 0, 4, 2); strL.position.set(0.2, ROOM.H - 0.45, -ROOM.D / 2 + 0.5); scene.add(strL);
// 落地灯：圆底座 + 细杆 + 暖色布灯罩（灯罩夜里自己发光，不挡光）
const floorLamp = new THREE.Group(); floorLamp.position.set(2.66, 0, -0.12); scene.add(floorLamp); OBSTACLES.push([2.46, 2.86, -0.32, 0.08]);   // 男孩身后（用户 12-15）   // 遥控车撞得到
const shadeMat = new THREE.MeshToonMaterial({ color: '#f6e2c0', emissive: new THREE.Color('#ffb46a'), emissiveIntensity: 0 });
{ const tm = (c) => new THREE.MeshToonMaterial({ color: c });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 14), tm('#2f2b38')); base.position.y = 0.02; base.castShadow = true; floorLamp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.36, 6), tm('#c9a46a')); pole.position.y = 0.7; pole.castShadow = true; floorLamp.add(pole);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.21, 0.26, 16, 1, true), shadeMat); shade.position.y = 1.44; shadeMat.side = THREE.DoubleSide; floorLamp.add(shade);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.008, 4, 20), tm('#c9a46a')); trim.rotation.x = Math.PI / 2; trim.position.y = 1.31; floorLamp.add(trim); }
const PRE = {
  day: { sun: '#fff0d6', si: 2.6, from: [0.25, 0.75, -1], sky: '#b49cff', gnd: '#c8a8c8', fi: 2.1, ceil: 11, desk: 0, glow: 0, grade: [1.04, 1.02, 1], skyTop: '#6cc4e8', skyBot: '#cdeef2', sunC: '#fff3c2', sunY: 12, stars: 0 },
  sunset: { sun: '#ffab6b', si: 3.0, from: [0.6, 0.35, -1], sky: '#c07ab8', gnd: '#7a5a8a', fi: 1.4, ceil: 8, desk: 10, cozy: 1.5, glow: 0.45, grade: [1.08, 0.95, 0.93], skyTop: '#5d6fb8', skyBot: '#ffb36b', sunC: '#ffd27a', sunY: 3, stars: 0 },
  night: null   // 由下面的 NIGHTS 里选中的那一版填进来
};
// 夜晚灯光（用户 12-15 第三轮：落地灯挪到男孩身后、吊灯夜里开暗档。第二轮：第一轮 6 版都不满意。要「晚上很 calm，一看就是夜里，但房间里有温馨的光源」）。
// 思路：整屋压暗成安静的蓝灰色，再让几盏「看得见的」暖灯各自照出一小片光：落地灯（懒人沙发旁边）、书桌台灯、
// 床头柜熔岩灯、灯串洗墙。灯的衰减用 2（真实的平方衰减），光只落在灯附近，远处自然暗下去。
// 右下角「夜晚灯光」一排按钮切换，选择存 localStorage。各字段：fi/sky/gnd 环境光，si 月光，desk 台灯，floor 落地灯，
// lava 熔岩灯，str 灯串，cozy 照男孩脸的补光，tv 电视待机光，ceil 吊灯，lamp 吊灯灯罩自己亮不亮
const NIGHT_BASE = { from: [-0.3, 0.8, -1], sunC: '#f4f1e0', sunY: 14, stars: 1, glow: 0.8, sun: '#a8bcff', skyTop: '#0b1430', skyBot: '#1d3460', ceil: 2.2, lamp: 0.45,   // 吊灯夜里开暗的那一档（用户 12-15：大灯有两档，夜里暗暗地亮着）
  cozyC: '#ffc48a' };
const NIGHTS = [
  { name: '落地灯 + 台灯', tip: '屋里安静的蓝灰色，沙发旁的落地灯和书桌台灯各亮一小片暖光', si: 0.7, sky: '#4a5480', gnd: '#262230', fi: 0.55, desk: 4.5, floor: 5, lava: 0.8, str: 0.8, cozy: 0.8, tv: 1.6, grade: [1.0, 0.98, 1.02] },
  { name: '只开落地灯', tip: '只留男孩旁边一盏落地灯，其他地方都暗下来，最安静', si: 0.55, sky: '#404a74', gnd: '#201c2a', fi: 0.45, desk: 0, floor: 6, lava: 0.5, str: 0.4, cozy: 0.5, tv: 1.4, grade: [0.99, 0.98, 1.04] },
  { name: '台灯 + 灯串', tip: '书桌台灯亮着，墙上灯串把后墙洗出一片暖色，落地灯关着', si: 0.7, sky: '#4a5480', gnd: '#262230', fi: 0.5, desk: 5, floor: 0, lava: 0.8, str: 2.6, cozy: 1.4, tv: 1.6, glow: 1.2, grade: [1.01, 0.98, 1.01] },
  { name: '熔岩灯 + 落地灯', tip: '床头柜的熔岩灯从你这边透出一点粉橘色，加上落地灯', si: 0.6, sky: '#46507a', gnd: '#24202e', fi: 0.5, desk: 0, floor: 4.5, lava: 2.6, str: 0.6, cozy: 0.4, tv: 1.4, grade: [1.01, 0.97, 1.02] },
  { name: '小灯全开（调暗）', tip: '所有小灯都开着但都调暗，吊灯也开一点点，最温馨', si: 0.5, sky: '#5a5a80', gnd: '#2c2630', fi: 0.6, desk: 3, floor: 3.5, lava: 1.2, str: 1.4, cozy: 0.8, tv: 1.4, ceil: 3, lamp: 0.6, grade: [1.02, 0.98, 1.0] }
];
let nightV = 0; try { nightV = Math.min(NIGHTS.length - 1, Math.max(0, +localStorage.getItem('room.night.v2') || 0)); } catch (e) {}
function useNight(i) { nightV = i; PRE.night = Object.assign({}, NIGHT_BASE, NIGHTS[i]); try { localStorage.setItem('room.night.v2', i); } catch (e) {} }
useNight(nightV);
let tod = 'day';
// 夜晚灯光切换条：挂在右上角时间按钮下面，只在夜晚显示
const nightBar = document.createElement('div'); nightBar.id = 'nights'; nightBar.className = 'ui';
nightBar.innerHTML = '<b>夜晚灯光</b>' + NIGHTS.map((n, i) => `<button title="${n.tip}">${i + 1} ${n.name}</button>`).join('');
document.body.appendChild(nightBar);
{ const st = document.createElement('style'); st.textContent = '#nights{position:fixed;right:14px;bottom:14px;z-index:20;display:flex;flex-direction:column;gap:3px;padding:6px;border-radius:14px;background:rgba(17,14,26,.78);font:700 12px "Noto Sans SC";color:#ffd23f}#nights b{padding:2px 8px 4px}#nights button{all:unset;cursor:pointer;padding:5px 10px;border-radius:9px;color:rgba(255,255,255,.75);white-space:nowrap}#nights button.on{background:#ffd23f;color:#1d1a2f}@media (max-width:700px){#nights{bottom:110px;right:10px;flex-direction:row;flex-wrap:wrap;max-width:230px}#nights b{display:none}}body.driving #nights{display:none!important}'; document.head.appendChild(st); }
nightBar.querySelectorAll('button').forEach((b, i) => b.onclick = () => { useNight(i); if (localTod() !== 'night') autoTime = false; setTime('night'); });
function setTime(k) {
  tod = k; const p = PRE[k];
  sun.color.set(p.sun); sun.intensity = p.si;
  const d = new THREE.Vector3(...p.from).normalize(); sun.position.copy(d.multiplyScalar(25)); sun.target.position.set(0, 0, 0);
  fill.color.set(p.sky); fill.groundColor.set(p.gnd); fill.intensity = p.fi;
  desk.intensity = p.desk; ceil.intensity = p.ceil; cozy.intensity = p.cozy || 0; cozy.color.set(p.cozyC || '#ffc48a');
  desk.decay = k === 'night' ? 2 : 1.5; desk.distance = k === 'night' ? 3.6 : 5;
  floorL.intensity = p.floor || 0; lavaL.intensity = p.lava || 0; strL.intensity = p.str || 0; shadeMat.emissiveIntensity = (p.floor || 0) > 0 ? 0.9 : 0;
  nightBar.style.display = k === 'night' ? '' : 'none'; nightBar.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === nightV));
  for (const g of glows) g.m.emissiveIntensity = (g.b || 0) + p.glow * g.s;
  if (lantMat && p.lamp != null) lantMat.emissiveIntensity = p.lamp;
  if (k === 'night' && !p.desk) for (const m of deskMats) m.emissiveIntensity = 0.03;
  const c = R.sky.userData.canvas, g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, p.skyTop); gr.addColorStop(1, p.skyBot); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); R.sky.needsUpdate = true;
  R.sun.material.color.set(p.sunC); R.sun.position.y = p.sunY; R.stars.visible = !!p.stars;
  grade.set(...p.grade);
  document.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === (autoTime ? 'auto' : k)));
}
// 默认跟着访客本地时间：6:30–17 白天、17–19 傍晚、其余夜晚，每分钟看一次
let autoTime = true;
function localTod(d = new Date()) { const h = d.getHours() + d.getMinutes() / 60; return h >= 6.5 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'sunset' : 'night'; }
setInterval(() => { if (autoTime && localTod() !== tod) setTime(localTod()); }, 60000);
const grade = new THREE.Vector3(1, 1, 1);

// ---------------- 男孩
const boy = new Boy(); boy.root.scale.setScalar(boy.scaleRec ?? 0.85);
// 肤色试色（用户 12-15：再深一点，给几档在夜里比）：夜晚灯光条下面一排色块，选了记在本机
// 12-15 17:09 用户：色温再深一点 → 整排往深、往暖（偏橙红）挪，默认改成第 3 档
const SKINS = ['#f4c29a', '#dca072', '#c98458', '#bb7448', '#ab643b', '#975532', '#80462a'];
let skinV = Math.min(SKINS.length - 1, +(localStorage.getItem('room.skin.v2') ?? 2) || 0);
{
  const row = document.createElement('div'); row.className = 'skins';
  row.innerHTML = '<span>肤色</span>' + SKINS.map((c, i) => `<i title="肤色 ${i + 1}" style="background:${c}">${i + 1}</i>`).join('');
  nightBar.appendChild(row);
  const st = document.createElement('style'); st.textContent = '#nights .skins{display:flex;flex-wrap:wrap;max-width:230px;align-items:center;gap:5px;padding:6px 6px 2px;border-top:1px solid rgba(255,255,255,.12);margin-top:3px}#nights .skins span{color:rgba(255,255,255,.6);margin-right:2px}#nights .skins i{all:unset;cursor:pointer;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:700 10px sans-serif;color:rgba(40,20,10,.55);box-shadow:inset 0 0 0 2px rgba(0,0,0,.15)}#nights .skins i.on{box-shadow:0 0 0 2px #ffd23f}'; document.head.appendChild(st);
  const sw = row.querySelectorAll('i'), pick = i => { skinV = i; boy.setSkin(SKINS[i]); sw.forEach((b, j) => b.classList.toggle('on', j === i)); try { localStorage.setItem('room.skin.v2', i); } catch (e) {} };
  sw.forEach((b, i) => b.onclick = () => pick(i)); pick(skinV);
}
{ const [bx, bz] = LAYOUT.bean, f = Math.atan2(LAYOUT.boyFace[0] - bx, LAYOUT.boyFace[1] - bz); boy.root.position.set(bx - Math.sin(f) * 0.1, 0.5, bz - Math.cos(f) * 0.1); boy.root.rotation.y = f; }
scene.add(boy.root);
boy.root.traverse(o => { if (o.isMesh) o.userData.hitParent = boy.root; });
boy.root.userData.hit = { id: 'boy', label: '他在等你挑一盘游戏' }; R.clickables.push(boy.root);

// ---------------- 卡带
const brandName = (window.BRAND && BRAND.get().enFull) || '';
const carts = GAMES.map((g, i) => {
  const c = makeCart(g, brandName); c.position.copy(R.cartHome(i)); c.userData.g = g; c.userData.i = i;
  c.userData.hit = { id: 'cart:' + i, label: g.name }; scene.add(c); return c;
});

// ---------------- 机位
const V = {
  bed: { pos: BEDCAM, look: [0.2, 1.15, -2.6], fo: 66, name: '躺在床上', portrait: { look: [0.0, 0.2, -2.6] } },
  corner: { pos: [2.95, 3.35, 2.45], look: [-1.9, 0.5, -0.7], fo: 74, name: '门口一角' },
  floor: { pos: [-1.3, 0.5, 1.4], look: [1.0, 1.1, -2.4], fo: 74, name: '趴在地上' },
  top: { pos: [-1.0, 3.6, 0.9], look: [-0.6, 0, -0.5], fo: 84, up: [0, 0, -1], name: '天花板往下' },
  shelf: { pos: [-0.3, 1.95, 0.5], look: [0.0, 1.45, -2.4], fo: 64 },
  tv: { pos: [1.15, 1.8, -0.15], look: [1.85, 1.2, -2.2], fo: 58 }
};
let view = 'bed', state = 'room';
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), camUp = new THREE.Vector3(0, 1, 0);
let tw = null;
// 竖屏（手机）上下视野更大，有的机位换个看点，少看天花板
const vw = k => (innerHeight > innerWidth && V[k].portrait) ? { ...V[k], ...V[k].portrait } : V[k];
function goView(k, dur = 1.1) {
  const v = vw(k);
  tw = { t: 0, dur, p0: camPos.clone(), l0: camLook.clone(), u0: camUp.clone(), f0: P.fo, p1: new THREE.Vector3(...v.pos), l1: new THREE.Vector3(...v.look), u1: new THREE.Vector3(...(v.up || [0, 1, 0])), f1: THREE.MathUtils.degToRad(v.fo) };
  if (V[k].name) { view = k; document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === k)); }
}
function snapView(k) { const v = vw(k); camPos.set(...v.pos); camLook.set(...v.look); camUp.set(...(v.up || [0, 1, 0])); P.setFisheye(THREE.MathUtils.degToRad(v.fo)); view = k; }
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// ---------------- 交互
const ray = new THREE.Raycaster(), dir = new THREE.Vector3();
let hover = null, mouse = null, sel = -1, inserted = -1;
function pick(x, y) {
  P.rayDir(x, y, dir); ray.set(cam.position, dir);
  const list = state === 'shelf' ? carts : R.clickables;
  const hits = ray.intersectObjects(list, true);
  for (const h of hits) { let o = h.object; while (o && !o.userData.hit) o = o.userData.hitParent || o.parent; if (o) return o; }
  return null;
}
function setHover(o) {
  if (hover === o) return;
  if (hover) hover.traverse(m => m.layers.disable(1));
  hover = o; if (o) o.traverse(m => m.layers.enable(1));
  cv.style.cursor = o ? 'pointer' : 'default';
  const tag = $('tag'); if (o) { tag.textContent = o.userData.hit.label; tag.style.opacity = 1; } else tag.style.opacity = 0;
  if (o === boy.root) boy.wave = 1.6;
}
cv.addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; const tag = $('tag'); tag.style.left = e.clientX + 'px'; tag.style.top = e.clientY + 'px'; });
cv.addEventListener('pointerleave', () => { mouse = null; setHover(null); });
cv.addEventListener('click', e => {
  const o = pick(e.clientX, e.clientY); audio();
  if (state === 'shelf') { if (o) chooseCart(o.userData.i); else closeShelf(); return; }
  if (!o) return;
  clickId(o.userData.hit.id);
});
function clickId(id) {
  if (id === 'shelf' || id === 'console' || id === 'tv') { if (inserted >= 0 && id !== 'shelf') goTv(); else openShelf(); }
  else if (id.startsWith('poster:')) { const i = GAMES.findIndex(g => g.id === id.slice(7)); openShelf(); setTimeout(() => chooseCart(i), 900); }
  else if (id === 'cat') { const snd = R.catObj.poke(); catSound(snd); }
  else if (id === 'car') { if (!R.toys.car.driving) startDrive(); else stopDrive(); }
  // 没在放：点音箱或卡带机都开始放；正在放：点音箱关掉，点卡带机下一首
  else if (id === 'amp') { if (!music()) return; if (MUSIC.playing) { MUSIC.pause(); toast('音乐关了 · 再点音箱或卡带机重新放'); } else { MUSIC.play(); toast(`♪ ${MUSIC.track.title} · 点卡带机换下一首`); } }
  else if (id === 'deck') { if (!music()) return; if (MUSIC.playing) { MUSIC.next(true); toast(`⏭ ${MUSIC.track.title} · ${MUSIC.track.style}`); } else { MUSIC.play(); toast(`♪ ${MUSIC.track.title} · 再点卡带机换下一首`); } }
  else if (id.startsWith('tape:')) { if (!music()) return; const i = +id.slice(5); if (i === MUSIC.index && MUSIC.playing) { toast(`♪ 正在放 · ${MUSIC.track.title}`); return; } MUSIC.playTrack(i); toast(`♪ ${MUSIC.track.title} · ${MUSIC.track.style}`); }
  else if (id.startsWith('prop:')) { audio(); R.floor.poke(+id.slice(5)); }
  else if (id === 'pizza') { audio(); const m = R.floor.clickPizza(); if (m) toast(m); }
  else if (id && id.startsWith('inst:')) { const k = id.slice(5); R.toys.hit(k); playInst(k); }
  else if (id === 'easel') toast('画架上夹着的那张纸就是广告位');
  else if (id === 'boy') boy.wave = 2;
}
window.__clickId = clickId;
addEventListener('keydown', e => { if (e.key === 'Escape') { if (R.toys.car.driving) stopDrive(); else back(); } });

// ---------------- 开遥控车：键盘 WASD / 方向键，空格手刹漂移，C 切车后视角；手机用左下角摇杆
const KEYS = new Set(), DK = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '];
let chase = false, joy = null;
function keyInput() {
  if (joy) return;
  const I = R.toys.car.input, k = c => KEYS.has(c);
  I.thr = (k('arrowup') || k('w') ? 1 : 0) - (k('arrowdown') || k('s') ? 1 : 0);
  I.steer = (k('arrowleft') || k('a') ? 1 : 0) - (k('arrowright') || k('d') ? 1 : 0);
  I.hb = k(' ');
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (!R.toys.car.driving) return;
  if (DK.includes(k)) { e.preventDefault(); KEYS.add(k); keyInput(); }
  if (k === 'c') toggleChase();
});
addEventListener('keyup', e => { KEYS.delete(e.key.toLowerCase()); if (R.toys.car.driving) keyInput(); });
addEventListener('blur', () => { KEYS.clear(); if (R.toys.car.driving) keyInput(); });
const setLabel = (id, label) => R.clickables.forEach(o => { if (o.userData.hit && o.userData.hit.id === id) o.userData.hit.label = label; });
const setAmpLabel = (on) => { setLabel('amp', on ? '音箱 · 点一下关掉音乐' : '音箱 · 点一下放歌'); setLabel('deck', on ? '卡带机 · 点一下换下一首' : '卡带机 · 点一下放歌'); };
let MUSIC = null;
// 歌单 + 左下角的小播放条
function music() {
  audio(); if (!AC) return null;
  if (!MUSIC) {
    MUSIC = createPlaylist(AC, { onChange: npSync });
    $('npp').onclick = () => MUSIC.toggle();
    $('npn').onclick = () => { if (!MUSIC.playing) MUSIC.play(); else MUSIC.next(); };
    $('npb').onclick = () => MUSIC.prev();
    $('npv').value = MUSIC.volume; $('npv').oninput = (e) => { MUSIC.volume = +e.target.value; };
    setInterval(() => { const d = MUSIC.duration(); $('npbar').style.width = d ? (MUSIC.time() / d * 100).toFixed(1) + '%' : '0'; }, 500);
  }
  return MUSIC;
}
function npSync(M) {
  $('np').classList.add('on');
  $('npt').textContent = M.track.title; $('nps').textContent = `${M.index + 1} / ${M.tracks.length} · ${M.track.style}`;
  $('npp').textContent = M.playing ? '⏸' : '▶';
  setAmpLabel(M.playing);
  if (M.playing || R.tapes.inDeck >= 0) R.tapes.show(M.index);
}
function startDrive() {
  setLabel('car', '遥控车 · 再点一下停车');
  if (state !== 'room') back();
  audio(); powerOn(); R.toys.car.start(); document.body.classList.add('driving');
  $('hint').textContent = matchMedia('(pointer:coarse)').matches ? '左下角摇杆开车 · 点「停车」回到房间' : 'WASD / 方向键开车 · 空格漂移 · C 车后视角 · Esc 停车';
  engine(true);
  if (matchMedia('(pointer:coarse)').matches && !chase) toggleChase();   // 手机屏小，直接跟车
}
function stopDrive() {
  setLabel('car', '遥控车 · 点一下自己开');
  R.toys.car.stop(); KEYS.clear(); document.body.classList.remove('driving'); engine(false);
  if (chase) { chase = false; goView(view, 0.9); }
  $('hint').textContent = hintText();
}
function toggleChase() { chase = !chase; $('chase').classList.toggle('on', chase); if (!chase) goView(view, 0.9); else tw = null; }
$('drivex').onclick = stopDrive; $('chase').onclick = toggleChase;
// 摇杆：按住拖动，往上是油门、往下倒车、左右转向
const jb = $('joy'), jk = jb.querySelector('i');
jb.addEventListener('pointerdown', e => { jb.setPointerCapture(e.pointerId); joy = { id: e.pointerId }; joyMove(e); });
jb.addEventListener('pointermove', e => { if (joy && e.pointerId === joy.id) joyMove(e); });
const joyEnd = () => { joy = null; jk.style.transform = ''; const I = R.toys.car.input; I.thr = I.steer = 0; };
jb.addEventListener('pointerup', joyEnd); jb.addEventListener('pointercancel', joyEnd);
function joyMove(e) {
  const r = jb.getBoundingClientRect(), R2 = r.width / 2;
  let dx = (e.clientX - r.left - R2) / R2, dy = (e.clientY - r.top - R2) / R2; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  jk.style.transform = `translate(${dx * R2 * 0.6}px,${dy * R2 * 0.6}px)`;
  const I = R.toys.car.input; I.steer = Math.abs(dx) < 0.15 ? 0 : -dx; I.thr = Math.abs(dy) < 0.2 ? 0 : -dy; I.hb = false;
}
// 发动机声（用户 12-15）：只有给油的时候才响，松开油门就安静；音高跟车速走，像玩具车的小电机
let ENG = null;
function engine(on) {
  if (!AC) return;
  if (!ENG) { const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0; o.connect(f).connect(g).connect(AC.destination); o.start(); ENG = { o, g }; }
  if (!on) ENG.g.gain.setTargetAtTime(0, AC.currentTime, 0.08);
}
function engineTick() {
  if (!ENG || !R.toys.car.driving) return; const v = Math.abs(R.toys.car.speed), th = Math.min(1, Math.abs(R.toys.car.input.thr));
  ENG.o.frequency.setTargetAtTime(70 + v * 60 + th * 25, AC.currentTime, 0.08);
  ENG.g.gain.setTargetAtTime(th > 0.05 ? 0.012 + 0.012 * th : 0, AC.currentTime, th > 0.05 ? 0.05 : 0.09);
}

let returnView = 'bed';
function openShelf() {
  if (state === 'tv') eject();
  returnView = view; state = 'shelf'; setHover(null); goView('shelf');
  carts.forEach((c, i) => { if (i === inserted) return; c.userData.anim = { t: -i * 0.07, from: c.position.clone(), to: shelfFan(i), rotFrom: c.rotation.y, rotTo: shelfRot(i), sFrom: c.scale.x, sTo: 1.8 }; });
  $('hint').textContent = '挑一盘卡带插进游戏机'; showBack(true);
}
const _fan = { C: new THREE.Vector3(), r: new THREE.Vector3(), u: new THREE.Vector3() };
function fanBasis() {
  const v = V.shelf, p = new THREE.Vector3(...v.pos), d = new THREE.Vector3(...v.look).sub(p).normalize();
  _fan.r.crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(); _fan.u.crossVectors(_fan.r, d).normalize();
  _fan.C.copy(p).addScaledVector(d, 1.7); _fan.p = p;
}
function shelfFan(i) { fanBasis(); const o = i - 2; return _fan.C.clone().addScaledVector(_fan.r, o * 0.62).addScaledVector(_fan.u, -0.12 - Math.abs(o) * 0.05); }
function shelfRot(i) { const q = shelfFan(i); return Math.atan2(_fan.p.x - q.x, _fan.p.z - q.z); }
function closeShelf() {
  state = 'room'; goView(returnView); showBack(false);
  carts.forEach((c, i) => { if (i === inserted) return; c.userData.anim = { t: 0, from: c.position.clone(), to: R.cartHome(i), rotFrom: c.rotation.y, rotTo: 0, sFrom: c.scale.x, sTo: 1 }; });
  $('hint').textContent = hintText();
}
function chooseCart(i) {
  if (inserted >= 0) eject(true);
  const c = carts[i]; sel = i; state = 'insert'; setHover(null);
  carts.forEach((k, j) => { if (j !== i) k.userData.anim = { t: 0.1 + j * 0.05, from: k.position.clone(), to: R.cartHome(j), rotFrom: k.rotation.y, rotTo: 0, sFrom: k.scale.x, sTo: 1 }; });
  const above = R.slot.clone().add(new THREE.Vector3(0, 0.55, 0));
  c.userData.anim = { t: 0, from: c.position.clone(), to: above, rotFrom: c.rotation.y, rotTo: 0, sFrom: c.scale.x, sTo: 1, arc: 1.2, dur: 0.9, done: () => {
    c.userData.anim = { t: 0, from: above, to: R.slot.clone().add(new THREE.Vector3(0, 0.12, 0)), rotFrom: 0, rotTo: 0, dur: 0.35, done: () => { inserted = i; click8(); tvOn(i); } };
  } };
  goView('tv', 1.4); showBack(true); $('hint').textContent = '';
}
function eject(silent) {
  if (inserted < 0) return; const i = inserted, c = carts[i]; inserted = -1; tvState = { mode: 'idle', t: 0 }; boy.mode = 'idle';
  c.userData.anim = { t: 0, from: c.position.clone(), to: R.cartHome(i), rotFrom: 0, rotTo: 0, arc: 1, dur: 0.8 };
  $('card').classList.remove('on');
}
function goTv() { state = 'tv'; goView('tv'); showBack(true); if (inserted >= 0) $('card').classList.add('on'); }
function back() { if (state === 'shelf') closeShelf(); else if (state === 'tv' || state === 'insert') { state = 'room'; goView(returnView === 'shelf' ? 'bed' : returnView); $('card').classList.remove('on'); showBack(false); $('hint').textContent = hintText(); } }
function showBack(v) { $('back').style.display = v ? 'block' : 'none'; }
function hintText() { return inserted >= 0 ? '点电视回去接着玩，点游戏架换一盘' : '点后面的游戏架，挑一盘游戏'; }

// ---------------- 电视画面
let tvState = { mode: 'idle', t: 0 };
function tvOn(i) {
  tvState = { mode: 'boot', t: 0, i }; boy.mode = 'play'; state = 'tv';
  const g = GAMES[i];
  $('card').innerHTML = `<b>${g.name}</b><span>${g.tag}</span><div class=ch>${[g.status, g.genre, ...g.plat].map(s => `<i>${s}</i>`).join('')}</div>
    <div class=row><button class=go style="background:${g.accent};color:${g.accInk || '#1d1a2f'}">开始玩 ▶</button><button class=sw>换一盘</button></div>`;
  $('card').querySelector('.go').onclick = () => toast(`原型：这里会全屏进入「${g.name}」`);
  $('card').querySelector('.sw').onclick = () => { returnView = 'bed'; openShelf(); };
  setTimeout(() => $('card').classList.add('on'), 500);
}
const tvc = R.tvTex.userData.canvas, tg = tvc.getContext('2d'), simC = document.createElement('canvas'); simC.width = 160; simC.height = 120;
function drawTv(t, dt) {
  tvState.t += dt; tg.imageSmoothingEnabled = false;
  if (tvState.mode === 'idle') {
    tg.fillStyle = '#1f2f6a'; tg.fillRect(0, 0, 160, 120);
    if (window.brandLogo) tg.drawImage(brandLogo(48, { res: 24 }), 56, 22, 48, 48);
    tg.fillStyle = '#fff'; tg.font = 'bold 12px sans-serif'; tg.textAlign = 'center';
    if ((t * 2 | 0) % 2) tg.fillText('请插入卡带', 80, 92);
    tg.font = '8px monospace'; tg.fillText('INSERT CARTRIDGE', 80, 106);
  } else {
    const i = tvState.i; drawSim(simC, GAMES[i].id, t, 1);
    tg.drawImage(simC, 0, 0, 160, 120);
    if (tvState.mode === 'boot') {
      const k = Math.min(1, tvState.t / 0.5); tg.fillStyle = '#000'; const h = 60 * (1 - k);
      tg.fillRect(0, 0, 160, h); tg.fillRect(0, 120 - h, 160, h); tg.fillStyle = '#fff'; if (k < 1) tg.fillRect(0, 59 - 1, 160, 3);
      if (tvState.t > 0.5) tvState.mode = 'on';
    }
    tg.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 120; y += 3) tg.fillRect(0, y, 160, 1);
  }
  R.tvTex.needsUpdate = true;
  const on = tvState.mode !== 'idle';
  tvL.color.set(on ? GAMES[tvState.i].bg : (tod === 'night' && PRE.night.tvC) || '#8fb0ff'); tvL.intensity = (tod === 'day' ? 2 : tod === 'night' ? PRE.night.tv : 4.5) * (on ? 1.3 : 0.6);   // 夜里电视光别太蓝太强，不然男孩脸发紫
}

// ---------------- 广告位：钉在画架上的一叠纸。谷歌广告不能缩放，所以用固定 180×150 的「小长方形」，外面一圈是纸边、图钉和夹子。
// 画架在屏幕上投影够大、并且大致朝着镜头时，纸就贴在画布中间（纸可以比画板宽一点，像真的夹在上面）；否则停靠到角落
const AW = 180, AH = 150, MS = 7, MT = 20, ad = $('ad'), toCam = new THREE.Vector3();
const PAPER0 = [R.adPaper.w, R.adPaper.h];
// 画板上的广告纸：大小只在「躺在床上」视角定一次（正好比 180×150 的广告大一圈），之后钉死在画板上，换视角不再变。
// 别的视角里，纸在屏幕上装得下广告、又不至于大太多，广告就贴在纸上；否则广告收到右上角。窗口大小变了才重新量。
let paperLock = null;
addEventListener('resize', () => { paperLock = null; });
function placeAd() {
  let at = null;
  const AP = R.adPaper;
  if (state === 'room') {
    toCam.copy(cam.position).sub(R.adCenter).normalize();
    if (R.adNormal.dot(toCam) > 0.75) {
      const pc = P.project(AP.at(0, 0), new THREE.Vector3());
      const px = P.project(AP.at(0.1, 0), new THREE.Vector3()), py = P.project(AP.at(0, 0.1), new THREE.Vector3());
      const kx = Math.hypot(px.x - pc.x, px.y - pc.y) * 10, ky = Math.hypot(py.x - pc.x, py.y - pc.y) * 10;
      const wantW = (AW + MS * 2) / kx, wantH = (AH + MS + MT) / ky;
      if (!paperLock && view === 'bed' && !tw && pc.z < 1.35 && wantW <= AP.maxW && wantH <= AP.maxH) { paperLock = [wantW, wantH]; AP.set(wantW, wantH); }
      if (paperLock && pc.z < 1.35 && wantW <= paperLock[0] * 1.02 && wantH <= paperLock[1] * 1.02 && wantW > paperLock[0] * 0.6) {
        // 广告放在纸的下半部分中间：纸顶上留给图钉和夹子
        const c = P.project(AP.at(0, AP.h / 2 - (MT + AH / 2) / ky), new THREE.Vector3());
        const l = Math.round(c.x - AW / 2), t = Math.round(c.y - AH / 2);
        if (l > 4 && t > 56 && l + AW < innerWidth - 4 && t + AH < innerHeight - 60) at = { l, t };
      }
    }
  }
  if (at) { ad.className = 'canvas'; ad.style.cssText = `left:${at.l}px;top:${at.t}px`; }
  else { ad.className = 'dock'; ad.style.cssText = ''; }
}

// ---------------- 声音（WebAudio 小音效）
let AC = null; function audio() { try { AC = AC || new AudioContext(); } catch (e) {} if (typeof loadCat === 'function') loadCat(); }
function beep(f, d, type = 'square', v = 0.05) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); }
function click8() { beep(180, 0.06, 'square', 0.08); setTimeout(() => beep(880, 0.08), 80); setTimeout(() => beep(1320, 0.2), 160); }
// 小猫的声音：锯齿波当声带，两个带通滤波器当嘴巴（「咪—啊—呜」嘴型从合到开再到合），加一点颤音，听起来像真的「喵」
function catVoice(at, dur, f0, f1, f2, open, v) {
  const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), mix = AC.createGain();
  o.type = 'sawtooth'; o2.type = 'triangle';
  for (const x of [o, o2]) { x.frequency.setValueAtTime(f0, at); x.frequency.linearRampToValueAtTime(f1, at + dur * 0.3); x.frequency.linearRampToValueAtTime(f1 * 0.95, at + dur * 0.6); x.frequency.exponentialRampToValueAtTime(f2, at + dur); }
  o2.detune.value = 1200; const g2 = AC.createGain(); g2.gain.value = 0.25;
  const vib = AC.createOscillator(), vg = AC.createGain(); vib.frequency.value = 7; vg.gain.value = f1 * 0.02; vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
  const fA = AC.createBiquadFilter(), fB = AC.createBiquadFilter(), lp = AC.createBiquadFilter();
  fA.type = fB.type = 'bandpass'; fA.Q.value = 5; fB.Q.value = 7; lp.type = 'lowpass'; lp.frequency.value = 3800;
  fA.frequency.setValueAtTime(500, at); fA.frequency.linearRampToValueAtTime(500 + 800 * open, at + dur * 0.35); fA.frequency.linearRampToValueAtTime(650, at + dur);
  fB.frequency.setValueAtTime(1500, at); fB.frequency.linearRampToValueAtTime(1500 + 1100 * open, at + dur * 0.35); fB.frequency.linearRampToValueAtTime(1200, at + dur);
  o.connect(mix); o2.connect(g2).connect(mix); mix.connect(fA); mix.connect(fB); fA.connect(lp); fB.connect(lp); lp.connect(g).connect(AC.destination);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + 0.05); g.gain.setValueAtTime(v * 0.85, at + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  for (const x of [o, o2, vib]) { x.start(at); x.stop(at + dur + 0.05); }
  return g;
}
function meow() { catSound('meow'); }
// 真猫录音（用户 12-15：不要合成器做的，而且要小奶猫的声音，不要大猫）。
//   全部剪自 Freesound 476918「Kitten meows」（Luke100000，8 周大的小奶猫，CC0：可商用、不用署名）
//   meow1–4 = 普通的奶声「咪～」，mrrp = 被吵醒时短短一声，angry = 第三下戳它时连着两声不耐烦的「咪！咪！」
// 剪成单声道短 mp3、响度对齐。没加载好之前退回到下面的合成声音。
const CAT_SND = { meow: ['meow1', 'meow2', 'meow3', 'meow4'], mrrp: ['mrrp'], hiss: ['angry'] }, catBuf = {};
let catLoading = false, catWait = null;   // 第一次点猫时录音还没下完：等它下完再叫（最多等 1.5 秒），不先放合成声
function loadCat() {
  if (catLoading || !AC) return; catLoading = true;
  for (const n of ['meow1', 'meow2', 'meow3', 'meow4', 'mrrp', 'angry']) fetch('cat/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(buf => { catBuf[n] = buf; if (catWait && CAT_SND[catWait.k].includes(n) && performance.now() - catWait.t < 1500) { const k = catWait.k; catWait = null; catRec(k); } }).catch(() => {});
}
let lastMeow = -1;
function catRec(k) {
  const list = CAT_SND[k]; if (!list) return false;
  let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === lastMeow) i = (i + 1) % list.length; if (k === 'meow') lastMeow = i;
  const buf = catBuf[list[i]]; if (!buf) return false;
  const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = buf; src.playbackRate.value = 0.96 + Math.random() * 0.1;
  g.gain.value = k === 'hiss' ? 0.55 : 0.7; src.connect(g).connect(AC.destination); src.start();
  catNow = { src, g, k }; src.onended = () => { if (catNow && catNow.src === src) catNow = null; }; return true;
}
// 用户 12-15：连点小猫时只出一声，不能像好几只猫一起叫。
// 正在叫同一种声 → 这次点击不出声；换了状态（比如生气哈气）→ 上一声 0.06 秒淡出，再放新的
let catNow = null;
function catBusy(k) {
  if (!catNow) return false;
  if (catNow.k === k) return true;
  const t = AC.currentTime; catNow.g.gain.setTargetAtTime(0, t, 0.02); try { catNow.src.stop(t + 0.08); } catch (e) {}
  catNow = null; return false;
}
function catSound(k) {
  if (!AC) return; loadCat(); if (catBusy(k) || (catWait && catWait.k === k)) return; if (catRec(k)) return;
  if (CAT_SND[k] && performance.now() < 60000 + (window.__catT0 ??= performance.now())) { catWait = { k, t: performance.now() }; return; }
  const now = AC.currentTime;
  if (k === 'hiss') {   // 哈气：一段滤过的白噪声
    const n = AC.createBuffer(1, AC.sampleRate * 0.6, AC.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = n; f.type = 'highpass'; f.frequency.value = 2500; g.gain.value = 0.12; src.connect(f).connect(g).connect(AC.destination); src.start(); return;
  }
  if (k === 'mrrp') {   // 被吵醒：短短的「咕噜—喵？」，带一点打颤
    const g = catVoice(now, 0.32, 420, 640, 600, 0.5, 0.16);
    const am = AC.createOscillator(), ag = AC.createGain(); am.frequency.value = 26; ag.gain.value = 0.06; am.connect(ag).connect(g.gain); am.start(now); am.stop(now + 0.18);
    return;
  }
  catVoice(now, 0.7, 520, 780, 440, 1, 0.2);   // 「喵——」
}
// 玩具和乐器的小音效（全是现场合成的，不用音频文件）
function tone(f, at, d, type = 'square', v = 0.05) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(g).connect(AC.destination); o.start(at); o.stop(at + d + 0.02); }
function noise(at, d, ftype, freq, v) { const n = AC.createBuffer(1, Math.ceil(AC.sampleRate * d), AC.sampleRate), x = n.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = n; f.type = ftype; f.frequency.value = freq; g.gain.value = v; s.connect(f).connect(g).connect(AC.destination); s.start(at); }
function playInst(k) {
  if (!AC) return; const n = AC.currentTime;
  if (k === 'keys') [523, 659, 784, 1047, 1319, 1047, 784].forEach((f, i) => tone(f, n + i * 0.11, 0.16, 'square', 0.035));
  if (k === 'drum') { [0, 0.16, 0.24, 0.4].forEach((d, i) => { noise(n + d, 0.09, 'lowpass', 1100, 0.1); tone(i === 3 ? 120 : 170, n + d, 0.14, 'sine', i === 3 ? 0.07 : 0.035); }); }   // 轻轻的刷鼓，不再噼里啪啦
  if (k === 'uke') [392, 262, 330, 440].forEach((f, i) => { tone(f, n + i * 0.035, 0.9, 'triangle', 0.06); tone(f * 2, n + i * 0.035, 0.4, 'sine', 0.015); });
  if (k === 'tamb') for (let i = 0; i < 4; i++) { tone(2350 + (i % 2) * 330, n + i * 0.13, 0.22, 'sine', 0.018); tone(3500 + i * 60, n + i * 0.13 + 0.01, 0.12, 'sine', 0.008); noise(n + i * 0.13, 0.04, 'bandpass', 5000, 0.035); }   // 小铃铛叮叮的，不再沙沙炸耳
  if (k === 'guitar') { const ws = AC.createWaveShaper(), c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 6); } ws.curve = c; const g = AC.createGain(); g.gain.setValueAtTime(0.06, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 1.3); ws.connect(g).connect(AC.destination); for (const f of [82.4, 123.5, 164.8]) { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(ws); o.start(n); o.stop(n + 1.35); } }
}
// 打开遥控车：「嘀—嘀」两声电源提示 + 小电机转一下，车顶指示灯同时亮起
function powerOn() {
  if (!AC) return; const n = AC.currentTime;
  tone(1320, n, 0.07, 'sine', 0.05); tone(1760, n + 0.1, 0.1, 'sine', 0.05);
  const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 900;
  o.frequency.setValueAtTime(60, n + 0.2); o.frequency.exponentialRampToValueAtTime(180, n + 0.45); o.frequency.exponentialRampToValueAtTime(90, n + 0.65);
  g.gain.setValueAtTime(0.0001, n + 0.2); g.gain.linearRampToValueAtTime(0.03, n + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.7);
  o.connect(f).connect(g).connect(AC.destination); o.start(n + 0.2); o.stop(n + 0.72);
}
function vroom() { if (!AC) return; const n = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.setValueAtTime(110, n); o.frequency.exponentialRampToValueAtTime(420, n + 0.5); g.gain.setValueAtTime(0.03, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.6); o.connect(g).connect(AC.destination); o.start(); o.stop(n + 0.62); }
function bonk() { if (!AC) return; const n = AC.currentTime; tone(220, n, 0.12, 'triangle', 0.08); tone(150, n + 0.05, 0.15, 'triangle', 0.06); }
// 地上的东西被撞到时的声音
const lastSnd = {}; function quiet(k, gap) { const t = performance.now() / 1000; if (t - (lastSnd[k] || -9) < gap) return true; lastSnd[k] = t; return false; }
R.floor.onEvent = (k, s) => {
  if (k.startsWith('inst:')) { const i = k.slice(5); R.toys.hit(i); playInst(i); return; }
  if (k === 'boy') { boy.wave = 1.6; return; }
  if (!AC) return; const n = AC.currentTime, v = 0.4 + 0.6 * s;
  if (k === 'clink') { if (quiet('clink', 0.25)) return; tone(520, n, 0.06, 'triangle', 0.035 * v); noise(n, 0.03, 'bandpass', 1200, 0.05 * v); }   // 罐子：闷闷地「咚」一下，不再叮铃（用户嫌吵）
  else if (k === 'tick') tone(2400, n, 0.03, 'square', 0.015 * v);
  else if (k === 'boing') { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(190, n); o.frequency.exponentialRampToValueAtTime(95, n + 0.18); g.gain.setValueAtTime(0.18 * v, n); g.gain.exponentialRampToValueAtTime(0.0001, n + 0.22); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + 0.24); }
  else if (k === 'rattle') for (let i = 0; i < 3; i++) tone(1900 + i * 300, n + i * 0.045, 0.03, 'square', 0.012 * v);
  else if (k === 'thud') { tone(120, n, 0.09, 'triangle', 0.12 * v); noise(n, 0.06, 'lowpass', 500, 0.25 * v); }
  else if (k === 'clack') { tone(900, n, 0.04, 'square', 0.025 * v); tone(500, n + 0.03, 0.05, 'triangle', 0.05 * v); }
  else if (k === 'crinkle') { if (quiet('crinkle', 0.5)) return; noise(n, 0.06, 'bandpass', 1800, 0.05 * v); }   // 薯片袋：轻轻一声，半秒内不重复（用户嫌吵）
  else if (k === 'paper') { if (quiet('paper', 0.6)) return; noise(n, 0.08, 'lowpass', 1000, 0.05 * v); }   // 作业纸、杂志：很轻的一声「噗」，不再是刺耳的沙沙（用户嫌吵），0.6 秒内不重复
  else if (k === 'soft') noise(n, 0.08, 'lowpass', 700, 0.12 * v);
  else if (k === 'cardboard') { noise(n, 0.1, 'bandpass', 900, 0.3 * v); tone(140, n, 0.08, 'triangle', 0.05 * v); }
  else if (k === 'squash') { noise(n, 0.22, 'lowpass', 700, 0.35 * v); tone(95, n, 0.16, 'sine', 0.08 * v); }
  else if (k === 'crunch') { noise(n, 0.07, 'bandpass', 1400, 0.4 * v); noise(n + 0.05, 0.06, 'bandpass', 2200, 0.3 * v); }
  else if (k === 'slap') { noise(n, 0.14, 'lowpass', 600, 0.7 * v); tone(85, n, 0.18, 'sine', 0.2 * v); }
};
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 1600); }

// ---------------- UI
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (state !== 'room') back(); goView(b.dataset.v); returnView = b.dataset.v; });
document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { autoTime = b.dataset.t === 'auto'; setTime(autoTime ? localTod() : b.dataset.t); });
$('fish').oninput = e => { const v = +e.target.value; V[view].fo = v; P.setFisheye(THREE.MathUtils.degToRad(v)); };
$('back').onclick = back;
if (window.BRAND) { const b = BRAND.get(); const l = brandLogo(64, { res: 24 }); l.className = 'lg'; $('brand').prepend(l); $('bn').textContent = b.full; }
$('hint').textContent = hintText();

// ---------------- 主循环
function resize() { P.resize(innerWidth, innerHeight); }
addEventListener('resize', resize); resize();
const q = new URLSearchParams(location.search);
snapView(q.get('v') || 'bed'); if (q.get('t')) { autoTime = false; setTime(q.get('t')); } else setTime(localTod());
document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === view));
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  if (tw) {
    tw.t += dt; const k = ease(Math.min(1, tw.t / tw.dur));
    camPos.lerpVectors(tw.p0, tw.p1, k); camLook.lerpVectors(tw.l0, tw.l1, k); camUp.lerpVectors(tw.u0, tw.u1, k).normalize();
    P.setFisheye(tw.f0 + (tw.f1 - tw.f0) * k); if (tw.t >= tw.dur) tw = null;
  }
  if (chase && R.toys.car.driving) {   // 车后视角：低机位跟在车屁股后面
    const c = R.toys.car, p = c.pos, fx = Math.sin(c.heading), fz = Math.cos(c.heading);
    let d = 0.75; while (d > 0.25 && c.blocked(p.x - fx * d, p.z - fz * d)) d -= 0.1;   // 身后有家具就把镜头往车拉近，别钻进去
    camPos.lerp(new THREE.Vector3(THREE.MathUtils.clamp(p.x - fx * d, -3.45, 3.45), 0.34, THREE.MathUtils.clamp(p.z - fz * d, -2.65, 2.65)), Math.min(1, dt * 5));
    camLook.lerp(new THREE.Vector3(p.x + fx * 0.6, 0.12, p.z + fz * 0.6), Math.min(1, dt * 7)); camUp.set(0, 1, 0);
    P.setFisheye(P.fo + (THREE.MathUtils.degToRad(68) - P.fo) * Math.min(1, dt * 3));
  }
  engineTick();
  // 手持感：镜头轻微漂（用户喜欢，保留）
  cam.position.copy(camPos).add(new THREE.Vector3(Math.sin(t * 0.5) * 0.03, Math.sin(t * 0.7) * 0.02, 0));
  cam.up.copy(camUp); cam.lookAt(camLook); cam.updateMatrixWorld();
  for (const c of carts) {
    const a = c.userData.anim; if (!a) continue;
    a.t += dt; const dur = a.dur || 0.6; if (a.t < 0) continue; const k = ease(Math.min(1, a.t / dur));
    c.position.lerpVectors(a.from, a.to, k); if (a.arc) c.position.y += Math.sin(k * Math.PI) * a.arc;
    c.rotation.y = a.rotFrom + (a.rotTo - a.rotFrom) * k;
    if (a.sTo !== undefined) c.scale.setScalar(a.sFrom + (a.sTo - a.sFrom) * k);
    if (a.t >= dur) { c.userData.anim = null; a.done && a.done(); }
  }
  if (state === 'shelf') carts.forEach((c, i) => { if (!c.userData.anim) { const lift = hover === c ? 0.12 : 0; c.position.y += ((shelfFan(i).y + lift + Math.sin(t * 2 + i) * 0.02) - c.position.y) * 0.2; } });
  for (const f of R.anim) f(t, dt);
  boy.update(t, dt, cam); musicFx(t, dt); R.catObj.update(t, dt, cam); R.toys.car.update(t, dt, bonk); R.floor.update(t, dt, R.toys.car._C); R.toys.update(t, dt);
  drawTv(t, dt);
  R.bulbs.forEach((b, i) => b.material.emissiveIntensity = PRE[tod].glow * (1.6 + Math.sin(t * 3 + i) * 0.6));
  if (mouse && !tw && state !== 'insert') setHover(pick(mouse[0], mouse[1])); else if (tw) setHover(null);
  placeAd();
  P.render(scene, grade, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// 放歌时：喇叭跟着底鼓鼓起来、小灯闪、男孩跟着点头、音箱上飘出小音符
const notes = [];
{
  const nt = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#ffd23f'; g.fillRect(6, 1, 7, 2); g.fillRect(11, 1, 2, 9); g.fillRect(6, 1, 2, 11); g.fillRect(2, 10, 6, 4); g.fillRect(9, 8, 4, 4); return c; })());
  nt.magFilter = nt.minFilter = THREE.NearestFilter; nt.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nt, transparent: true, depthWrite: false, color: ['#ffd23f', '#9fd3c7', '#ff8fa3'][i % 3] })); s.scale.setScalar(0.16); s.visible = false; scene.add(s); notes.push({ s, t: 9 }); }
}
let noteT = 0, nodK = 0;
const boySway = new Sway({ kind: 'swing', tilt: 4.5, yaw: 1.6, period: 1.03, irr: 0.35, pause: 0.05, beat: 0.85, body: 0.45 }, 7);
function musicFx(t, dt) {
  const on = MUSIC && MUSIC.playing, b = on ? MUSIC.beat() : 0;
  R.amp.cone.scale.set(1, 1, 1 + b * 0.8); R.amp.led.emissiveIntensity = on ? 1.2 + b * 1.5 : 0;
  R.tapes.update(t, dt, on, b);
  nodK += ((on ? 1 : 0) - nodK) * Math.min(1, dt * 3);
  // 听歌时晃头（用户 12-15 在调参台挑的「4 的节奏 + 5 的身体」，不要 6 的停顿）：一拍晃一下、大致踩拍但会早会晚，肩膀带着头一起晃，
  // 晃一阵歇一会儿；他回头看你（或挥手）的时候很快停下来。参数见 sway.js / 调参台 prototypes/swaylab。
  // 晃动放在头里单独的一层上，直接设角度：男孩自己的动画是 10fps 一步，往他的角度上「累加」会一秒抖好几下
  if (!boy.sway) { boy.sway = new THREE.Group(); while (boy.headTilt.children.length) boy.sway.add(boy.headTilt.children[0]); boy.headTilt.add(boy.sway); }
  const looking = boy.look || boy.wave > 0, beatLen = on && MUSIC.track ? 60 / MUSIC.track.bpm : 0.5;
  const o = boySway.update(dt, on && !looking, on ? MUSIC.time() : t, beatLen, looking ? 5 : 1.2);
  boy.sway.rotation.set(0, o.yaw, o.roll);
  boy.upper.rotation.z = o.body;
  const base = new THREE.Vector3(); R.amp.g.getWorldPosition(base);
  noteT -= dt; if (on && noteT <= 0) { noteT = 0.55; const n = notes.find(n => n.t > 2.2); if (n) { n.t = 0; n.x = (Math.random() - 0.5) * 0.4; n.z = (Math.random() - 0.5) * 0.3; } }
  for (const n of notes) { n.t += dt; n.s.visible = n.t < 2.2; if (!n.s.visible) continue; n.s.position.set(base.x - 0.25 + n.z, 0.75 + n.t * 0.45, base.z + n.x + Math.sin(n.t * 3 + n.x * 10) * 0.08); n.s.material.opacity = Math.min(1, n.t * 4) * Math.min(1, (2.2 - n.t) * 1.5); }
}
window.__music = () => MUSIC;
window.__setCam = (p, l, fo) => { tw = null; camPos.set(...p); camLook.set(...l); camUp.set(0, 1, 0); P.setFisheye(THREE.MathUtils.degToRad(fo)); };
window.__room = { goView, setTime, openShelf, chooseCart, P, R, startDrive, stopDrive, toggleChase, state: () => state };
