// 角色草稿台：四个男孩站一排、四只猫坐在前面，用跟卧室首页一样的像素管线渲染（鱼眼调到很弱，接近普通镜头）。
// 可以整体转到正面 / 侧面 / 背面，点男孩会挥手，点猫会像在房间里那样一级一级反应。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { FisheyePixel } from './pipeline.js';
import { toon, box } from './kit.js';
import { kidA, kidB, kidC, animateKid } from './kids.js';
import { Boy } from './boyv6.js';
import { Cat } from './cats.js';

const $ = (id) => document.getElementById(id);
const scene = new THREE.Scene();
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8d7bb8, 0.85));
const sun = new THREE.DirectionalLight(0xfff0d8, 1.7); sun.position.set(-4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 1, far: 25 }); scene.add(sun);
// 地板 + 背后的墙（跟卧室一样的木地板和薄荷绿星星墙纸）
const floor = new THREE.Mesh(box(18, 0.1, 22), toon('#c99566', { pattern: 'plank' })); floor.position.set(0, -0.05, 9); floor.receiveShadow = true; scene.add(floor);
const wall = new THREE.Mesh(box(16, 6, 0.2), toon('#9fd3c7', { pattern: 'stars' })); wall.position.set(0, 3, -1.6); wall.receiveShadow = true; scene.add(wall);
const base = new THREE.Mesh(box(16, 0.16, 0.06), toon('#f4efe4')); base.position.set(0, 0.0, -1.48); scene.add(base);

// ---------------- 男孩
const XS = [-3.45, -1.15, 1.15, 3.45], XC = [-2.45, -0.82, 0.82, 2.45], ZC = 1.7;
const kids = [
  { id: 'A', name: '普通少年', sub: '5.5 头身 · 瘦高 · 宽大卫衣 + 工装裤 · 脖子挂耳机', g: kidA() },
  { id: 'B', name: '卡通少年', sub: '4.5 头身 · 像动画电影里的小孩 · 雀斑、手脚偏大', g: kidB(), rec: true },
  { id: 'C', name: '公仔方头', sub: '3.5 头身 · 圆角方块脑袋，像搪胶小公仔', g: kidC() },
  { id: 'D', name: '现在这版', sub: '约 2.5 头身 · 大圆头（对照用）', boy: new Boy() }
];
for (const [i, k] of kids.entries()) {
  const root = k.g ? k.g.root : k.boy.root;
  if (k.boy) { root.scale.setScalar(0.85); k.boy.pad.visible = false; k.boy.wave = 0; k.boy.look = 0; }
  root.position.set(XS[i], 0, -0.3); root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.pick = { kind: 'kid', i }; } });
  scene.add(root);
}
// ---------------- 猫
const cats = [
  { id: '1', name: '豆豆眼胖橘', sub: '黑豆眼带两颗高光 · 圆滚滚 · 短腿', c: new Cat({ eyes: 'bead', head: 1.15, leg: 0.85 }), rec: true },
  { id: '2', name: '眯眯眼三花', sub: '平时笑眯眯，被逗才睁眼', c: new Cat({ eyes: 'happy', base: '#fbf3e6', stripe: null, belly: '#ffffff', patches: [['#f2a541', 0, 3, 12, 15], ['#2a2933', 21, 20, 11, 12], ['#f2a541', 22, 35, 10, 9]], headPatches: [['#f2a541', -0.01, 0.07, 0.06, 0.07], ['#2a2933', -0.01, 0.075, -0.06, 0.065]] }) },
  { id: '3', name: '小黑点灰猫', sub: '最简单的小黑点眼 · 大头小幼猫', c: new Cat({ eyes: 'dot', base: '#a3a8b6', stripe: '#878c9b', belly: '#eef0f4', head: 1.3, body: 0.85, leg: 0.8, earS: 1.15 }) },
  { id: '4', name: '大眼奶牛猫', sub: '黑白奶牛花 · 黄绿色圆眼珠', c: new Cat({ eyes: 'big', base: '#2f2d3a', stripe: null, belly: '#fbf6ea', eyeColor: '#c9dc5a', head: 1.1 }) }
];
for (const [i, k] of cats.entries()) {
  const c = k.c; c.baseYaw = -Math.PI / 2 + 0.45; c.root.position.set(XC[i], 0, ZC); c.root.scale.setScalar(1.25);
  c.go([['sit', 1e9]]); c.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.pick = { kind: 'cat', i }; } });
  scene.add(c.root);
}

// ---------------- 画面
const cv = $('c'), P = new FisheyePixel(cv); P.targetRows = 520;
P.renderer.shadowMap.enabled = true;
const cam = P.camera;
let shot = 'all';
const SHOTS = {   // 镜头位置、看向、鱼眼半角（横屏 / 竖屏）
  all:  { pos: [0, 1.5, 8.4], look: [0, 1.0, 0.2], fo: 30, posP: [0, 1.6, 14], foP: 38 },
  kids: { pos: [0, 1.3, 7.3], look: [0, 1.1, -0.3], fo: 32, posP: [0, 1.4, 11], foP: 40 },
  cats: { pos: [0, 1.2, 6.6], look: [0, 0.45, ZC], fo: 36, posP: [0, 0.95, 9.5], foP: 46 }
};
const camPos = new THREE.Vector3(...SHOTS.all.pos), camLook = new THREE.Vector3(...SHOTS.all.look); let camFo = 30;
function camTarget() { const S = SHOTS[shot], port = innerWidth / innerHeight < 1.2; return { p: new THREE.Vector3(...(port ? S.posP : S.pos)), l: new THREE.Vector3(...S.look), f: port ? S.foP : S.fo }; }
function frameCam(snap) {
  const T = camTarget();
  if (snap) { camPos.copy(T.p); camLook.copy(T.l); camFo = T.f; }
  cam.position.copy(camPos); cam.lookAt(camLook); P.setFisheye(THREE.MathUtils.degToRad(camFo));
}
function resize() { P.resize(innerWidth, innerHeight); frameCam(true); }
addEventListener('resize', resize); resize();

// ---------------- 标签
const labs = $('labs');
const mk = (k, cls) => { const d = document.createElement('div'); d.className = 'lab ' + cls + (k.rec ? ' rec' : ''); d.innerHTML = `<b>${k.id}</b><span>${k.name}${k.rec ? '<i>推荐</i>' : ''}</span><small>${k.sub}</small>`; labs.appendChild(d); return d; };
kids.forEach(k => k.el = mk(k, 'kid')); cats.forEach(k => k.el = mk(k, 'cat'));
function placeLabels() {
  const showK = shot !== 'cats', showC = shot !== 'kids';
  kids.forEach(k => { (k.g ? k.g.root : k.boy.root).visible = showK; k.el.style.display = showK ? '' : 'none'; });
  cats.forEach(k => { k.c.root.visible = showC; k.el.style.display = showC ? '' : 'none'; });
  const v = new THREE.Vector3(), o = new THREE.Vector3();
  kids.forEach((k, i) => { P.project(v.set(XS[i], 2.55, -0.3), o); k.el.style.transform = `translate(${o.x}px,${o.y}px) translate(-50%,-100%)`; });
  cats.forEach((k, i) => { P.project(v.set(XC[i], 0, ZC + 0.45), o); k.el.style.transform = `translate(${o.x}px,${o.y}px) translate(-50%,8px)`; });
}

// ---------------- 交互
let yaw = 0, yawT = 0;
document.querySelectorAll('[data-yaw]').forEach(b => b.onclick = () => { yawT = +b.dataset.yaw; document.querySelectorAll('[data-yaw]').forEach(x => x.classList.toggle('on', x === b)); });
document.querySelectorAll('[data-shot]').forEach(b => b.onclick = () => { shot = b.dataset.shot; document.querySelectorAll('[data-shot]').forEach(x => x.classList.toggle('on', x === b)); });
$('sit').onclick = () => cats.forEach(k => k.c.go([['sit', 1e9]]));
let AC = null;
function sound(kind) {
  try { AC = AC || new AudioContext(); } catch (e) { return; } const n = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle';
  if (kind === 'hiss') { const b = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = AC.createBufferSource(), f = AC.createBiquadFilter(); s.buffer = b; f.type = 'highpass'; f.frequency.value = 2500; s.connect(f).connect(g).connect(AC.destination); g.gain.value = 0.1; s.start(); return; }
  if (kind === 'mrrp') { o.frequency.setValueAtTime(420, n); o.frequency.linearRampToValueAtTime(620, n + 0.12); } else { o.frequency.setValueAtTime(700, n); o.frequency.linearRampToValueAtTime(1100, n + 0.15); o.frequency.linearRampToValueAtTime(600, n + 0.45); }
  g.gain.setValueAtTime(0.05, n); g.gain.linearRampToValueAtTime(0.0001, n + 0.5); o.connect(g).connect(AC.destination); o.start(); o.stop(n + 0.52);
}
const ray = new THREE.Raycaster(), dir = new THREE.Vector3();
cv.addEventListener('click', e => {
  P.rayDir(e.clientX, e.clientY, dir); ray.set(cam.position, dir);
  const h = ray.intersectObjects(scene.children, true).find(x => x.object.userData.pick); if (!h) return;
  const p = h.object.userData.pick;
  if (p.kind === 'cat') { const c = cats[p.i].c; if (c.state === 'sit' && c.t > 1e8) c.state = 'alert'; sound(c.poke()); }
  else { const k = kids[p.i]; if (k.g) k.g.wave = 2; else k.boy.wave = 2; }
});
cv.addEventListener('mousemove', e => {
  P.rayDir(e.clientX, e.clientY, dir); ray.set(cam.position, dir);
  const h = ray.intersectObjects(scene.children, true).find(x => x.object.userData.pick); cv.style.cursor = h ? 'pointer' : 'default';
});

// ---------------- 循环
const grade = new THREE.Vector3(1, 1, 1);
let last = performance.now(), ac = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  yaw += (yawT - yaw) * Math.min(1, dt * 6);
  { const T = camTarget(), a = Math.min(1, dt * 4); camPos.lerp(T.p, a); camLook.lerp(T.l, a); camFo += (T.f - camFo) * a; frameCam(false); }
  ac += dt; const step = ac >= 0.1; const k = ac; if (step) ac = 0;
  kids.forEach((kd, i) => {
    if (kd.g) { kd.g.root.rotation.y = yaw; if (step) animateKid(kd.g, t, k); }
    else {
      const b = kd.boy; b.root.rotation.y = yaw; b.update(t, dt, null);
      // 现在这版是坐姿模型，这里让它站直
      b.legL.rotation.set(0, 0, 0.03); b.legR.rotation.set(0, 0, -0.03); b.hips.position.y = 0; b.upper.position.y = Math.round(Math.sin(t * 2.4) * 2) * 0.006; b.upper.rotation.set(0, 0, 0); b.head.rotation.set(0, 0, 0);
      if (b.wave <= 0) { b.armL.rotation.set(0, 0, -0.1); b.armR.rotation.set(0, 0, 0.1); }
    }
  });
  cats.forEach(kc => { kc.c.baseYaw = -Math.PI / 2 + 0.45 + yaw; kc.c.update(t, dt, cam); });
  P.render(scene, grade, null);
  placeLabels();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__lab = { kids, cats, setYaw: (v) => { yawT = yaw = v; }, shot: (v) => { shot = v; frameCam(true); } };
