// 晃头调参台：把卧室里的男孩单独拎出来，六个版本并排，同时在晃，点一格在右边调参数。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { toon, FB, box } from './kit.js';
import { Boy } from './boy.js';
import { Sway, PARAMS, DEFAULTS } from './sway.js';

const $ = (id) => document.getElementById(id);
const BPM = 116, BEAT = 60 / BPM;
const PRESETS = [   // 第二轮：都从用户在第 1 格调出来的那组出发（歪头 4.8°、转头 1.6°、1.2 秒一个来回）
  { name: '你调的这版', sub: '4.8° · 1.6° · 1.2 秒', p: { kind: 'sines', tilt: 4.8, yaw: 1.6, period: 1.2, irr: 0, pause: 0, beat: 0, body: 0 } },
  { name: '4 的节奏 + 5 的身体', sub: '房间里用的就是这版', p: { kind: 'swing', tilt: 4.5, yaw: 1.6, period: 1.03, irr: 0.35, pause: 0.05, beat: 0.85, body: 0.45 } },
  { name: '有点人味', sub: '同样快慢，但一阵大一阵小、忽快忽慢', p: { kind: 'sines', tilt: 4.8, yaw: 1.6, period: 1.2, irr: 0.6, pause: 0, beat: 0, body: 0 } },
  { name: '一拍晃一下', sub: '大致踩在拍子上，会早会晚', p: { kind: 'swing', tilt: 4.5, yaw: 1.6, period: 1.03, irr: 0.35, pause: 0.05, beat: 0.85, body: 0 } },
  { name: '肩膀也跟着', sub: '身体带着头一起晃', p: { kind: 'sines', tilt: 4.8, yaw: 1.6, period: 1.2, irr: 0.3, pause: 0, beat: 0, body: 0.45 } },
  { name: '晃一阵停一下', sub: '晃几下，歇一会儿再晃', p: { kind: 'swing', tilt: 4.8, yaw: 1.6, period: 1.2, irr: 0.45, pause: 0.55, beat: 0.4, body: 0.15 } }
];

// ---------------- 场景：六个男孩各坐一个懒人沙发，彼此隔得很远，每格一个镜头
const scene = new THREE.Scene(); scene.background = new THREE.Color('#9fd3c7');
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8d7bb8, 0.85));
const sun = new THREE.DirectionalLight(0xfff0d8, 1.7); sun.position.set(-4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 6, bottom: -6, near: 1, far: 30 }); scene.add(sun);
const floor = new THREE.Mesh(box(40, 0.1, 14), toon('#c99566', { pattern: 'plank' })); floor.position.set(0, -0.05, 0); floor.receiveShadow = true; scene.add(floor);
const GAP = 4;
const V = PRESETS.map((pr, i) => {
  const x = (i - 2.5) * GAP;
  const bean = new FB().at(x, 0, 0, Math.PI);
  const b1 = bean.ball(0.72, '#5d7fb8', 0, 0.4, 0.05, 3); b1.scale.set(1.0, 0.55, 1.0);
  const b2 = bean.ball(0.55, '#5d7fb8', 0, 0.75, 0.45, 3); b2.scale.set(1.0, 0.9, 0.55);
  scene.add(bean.g);
  const boy = new Boy(); boy.root.scale.setScalar(boy.scaleRec ?? 0.85);
  boy.root.position.set(x, 0.5, 0.1); boy.wave = 0; boy.look = 0; boy.lookT = 1e9;
  boy.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  boy.sway = new THREE.Group(); while (boy.headTilt.children.length) boy.sway.add(boy.headTilt.children[0]); boy.headTilt.add(boy.sway);
  scene.add(boy.root);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  return { i, x, boy, cam, name: pr.name, sub: pr.sub, base: { ...DEFAULTS, ...pr.p }, sw: new Sway({ ...DEFAULTS, ...pr.p }, 101 + i * 977), trace: new Float32Array(240), tp: 0 };
});
scene.updateMatrixWorld(true);
const headY = new THREE.Vector3(); V[0].boy.headTilt.getWorldPosition(headY); const HY = headY.y;

// ---------------- 画面：一个画布，切成格子（scissor），每格看一个男孩的上半身
const cv = $('c'), ren = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
ren.shadowMap.enabled = true; ren.outputColorSpace = THREE.SRGBColorSpace;
let pix = 'fine', view = 'front', focus = -1, sel = 0, musicOnly = false;
const VIEWS = { front: [0.32, 0.18], side: [1.35, 0.15], back: [2.55, 0.32] };   // 方位角、俯角（back = 房间里从床那边看他的角度）
let cells = [];
function layout() {
  const W = innerWidth, H = innerHeight, narrow = W < 820;
  const gw = narrow ? W : W - 312, gh = narrow ? H - 250 : H, gy = narrow ? 0 : 0;
  const ids = focus >= 0 ? [focus] : V.map(v => v.i);
  const cols = ids.length === 1 ? 1 : (gw / gh > 1.15 ? 3 : 2), rows = Math.ceil(ids.length / cols);
  const TOP = $('top').offsetHeight + 14, cw = gw / cols, ch = (gh - TOP) / rows;
  cells = ids.map((id, k) => ({ id, x: (k % cols) * cw, y: TOP + gy + Math.floor(k / cols) * ch, w: cw, h: ch }));
  const pr = pix === 'off' ? devicePixelRatio : pix === 'fine' ? Math.max(0.5, devicePixelRatio * 0.34) : Math.max(0.33, devicePixelRatio * 0.2);
  ren.setPixelRatio(pr); ren.setSize(W, H, false);
  cv.style.imageRendering = pix === 'off' ? 'auto' : 'pixelated';
  placeLabels();
}
function aimCam(v, aspect) {
  const [az, el] = VIEWS[view], d = focus >= 0 ? 2.8 : 3.5, tgt = new THREE.Vector3(v.x, HY - 0.2, 0.1);
  v.cam.aspect = aspect; v.cam.fov = aspect < 0.8 ? 34 : 26; v.cam.updateProjectionMatrix();
  v.cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * d, tgt.y + Math.sin(el) * d, tgt.z + Math.cos(az) * Math.cos(el) * d);
  v.cam.lookAt(tgt);
}

// ---------------- 每格的标签 + 小曲线（最近 12 秒头的左右角度）
const labs = $('labs');
V.forEach(v => {
  const d = document.createElement('div'); d.className = 'lab';
  d.innerHTML = `<div class="hd"><b>${v.i + 1}</b><span>${v.name}</span></div><small>${v.sub}</small><canvas width="180" height="30"></canvas><em></em>`;
  d.onclick = () => select(v.i); labs.appendChild(d); v.el = d; v.spark = d.querySelector('canvas').getContext('2d'); v.em = d.querySelector('em');
});
function sumText(p) { return p.kind === 'sines' ? `${p.tilt.toFixed(1)}° · ${p.period.toFixed(2)} 秒一个来回${p.irr > 0 ? ` · 不精确 ${Math.round(p.irr * 100)}%` : ' · 很规律'}${p.body > 0 ? ` · 身体 ${Math.round(p.body * 100)}%` : ''}` : `${p.tilt.toFixed(1)}° · ${p.period.toFixed(2)} 秒 · 不精确 ${Math.round(p.irr * 100)}%${p.beat > 0 ? ` · 跟拍 ${Math.round(p.beat * 100)}%` : ''}${p.body > 0 ? ` · 身体 ${Math.round(p.body * 100)}%` : ''}`; }
function placeLabels() {
  V.forEach(v => {
    const c = cells.find(c => c.id === v.i); v.el.style.display = c ? '' : 'none'; if (!c) return;
    v.el.style.left = (c.x + 8) + 'px'; v.el.style.top = (c.y + c.h - 8) + "px"; v.el.style.transform = "translateY(-100%)"; v.el.classList.toggle('on', v.i === sel);
    v.em.textContent = sumText(v.sw.p);
  });
  const fr = $('frames'); fr.innerHTML = '';
  cells.forEach(c => { const d = document.createElement('div'); d.className = 'cell' + (c.id === sel ? ' on' : ''); Object.assign(d.style, { left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px' }); d.onclick = () => select(c.id); fr.appendChild(d); });
}
function drawSpark(v) {
  const g = v.spark, n = v.trace.length; g.clearRect(0, 0, 180, 30);
  g.strokeStyle = '#ffffff33'; g.beginPath(); g.moveTo(0, 15); g.lineTo(180, 15); g.stroke();
  g.strokeStyle = '#ffd23f'; g.lineWidth = 1.5; g.beginPath();
  for (let k = 0; k < n; k++) { const val = v.trace[(v.tp + k) % n], y = 15 - Math.max(-14, Math.min(14, val * 2.3)); k ? g.lineTo(k * 180 / n, y) : g.moveTo(0, y); }
  g.stroke();
}

// ---------------- 右边的调参面板
const pan = $('params');
PARAMS.forEach(([k, label, mn, mx, st, unit]) => {
  const row = document.createElement('label'); row.className = 'row';
  row.innerHTML = `<span>${label}<i data-v="${k}"></i></span><input type="range" min="${mn}" max="${mx}" step="${st}" data-k="${k}">`;
  pan.appendChild(row);
});
const hint = { irr: ['像节拍器', '很随意'], pause: ['一直晃', '常常歇'], beat: ['不管拍子', '大致落拍'], body: ['只动头', '身体带头'] };
function fmt(k, x) { const P = PARAMS.find(p => p[0] === k); if (P[5] === '°') return x.toFixed(1) + '°'; if (P[5] === '秒') return x.toFixed(2) + ' 秒'; const h = hint[k]; return `${Math.round(x * 100)}%  ${x < 0.15 ? h[0] : x > 0.7 ? h[1] : ''}`; }
function fill() {
  const v = V[sel], p = v.sw.p; $('selname').textContent = `${v.i + 1} · ${v.name}`;
  pan.querySelectorAll('input[data-k]').forEach(inp => { const k = inp.dataset.k; inp.value = p[k]; inp.disabled = p.kind === 'sines' && ['pause', 'beat'].includes(k); pan.querySelector(`[data-v="${k}"]`).textContent = fmt(k, p[k]); inp.parentElement.classList.toggle('off', inp.disabled); });
  $('step10').checked = !!p.step10;
  $('sinesnote').style.display = p.kind === 'sines' ? '' : 'none';
}
pan.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; V[sel].sw.p[k] = +e.target.value; pan.querySelector(`[data-v="${k}"]`).textContent = fmt(k, +e.target.value); placeLabels(); });
$('step10').onchange = e => { V[sel].sw.p.step10 = e.target.checked; };
function select(i) { sel = i; fill(); placeLabels(); }
$('reset').onclick = () => { V[sel].sw.p = { ...V[sel].base }; fill(); placeLabels(); };
$('copy').onclick = () => {
  const p = V[sel].sw.p, o = { 版本: `${sel + 1} ${V[sel].name}` }; for (const [k] of PARAMS) o[k] = +(+p[k]).toFixed(2); if (p.kind === 'sines') o.kind = 'sines'; if (p.step10) o.step10 = true;
  const s = JSON.stringify(o); $('out').textContent = s;
  navigator.clipboard?.writeText(s).then(() => { $('copy').textContent = '已复制 ✓'; setTimeout(() => $('copy').textContent = '复制参数', 1500); }).catch(() => {});
};
$('zoom').onclick = () => { focus = focus >= 0 ? -1 : sel; $('zoom').textContent = focus >= 0 ? '回到六格' : '放大这一格'; layout(); };
const seg = (attr, fn) => document.querySelectorAll(`[${attr}]`).forEach(b => b.onclick = () => { document.querySelectorAll(`[${attr}]`).forEach(x => x.classList.toggle('on', x === b)); fn(b.getAttribute(attr)); });
seg('data-view', v => { view = v; });
seg('data-pix', v => { pix = v; layout(); });
$('monly').onchange = e => { musicOnly = e.target.checked; };
const audio = new Audio('music.mp3'); audio.loop = true; audio.volume = 0.7;
$('music').onclick = () => { if (audio.paused) { audio.play().catch(() => {}); } else audio.pause(); };
audio.onplay = () => { $('music').textContent = '⏸ 停音乐'; $('music').classList.add('on'); };
audio.onpause = () => { $('music').textContent = '▶ 放音乐'; $('music').classList.remove('on'); };
addEventListener('resize', layout);
layout(); fill();

// ---------------- 循环
let last = performance.now(), vt = 0, acc = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  vt += dt; const playing = !audio.paused, songT = playing ? audio.currentTime : vt;
  acc += dt; const tick = acc >= 0.05; if (tick) acc = 0;
  for (const v of V) {
    const b = v.boy; b.update(t, dt, null);
    b.headTilt.rotation.z = 0;                         // 关掉 boy.js 里原来一直有的小歪头，只看这一层
    const o = v.sw.update(dt, musicOnly ? playing : true, songT, BEAT);
    b.sway.rotation.set(0, o.yaw, o.roll);
    b.upper.rotation.z = o.body;
    if (tick) { v.trace[v.tp] = v.sw.headDeg(); v.tp = (v.tp + 1) % v.trace.length; drawSpark(v); }
  }
  const H = innerHeight; ren.setScissorTest(true);
  ren.setViewport(0, 0, innerWidth, H); ren.setScissor(0, 0, innerWidth, H); ren.setClearColor('#1d1a2f'); ren.clear();
  for (const c of [...cells].reverse()) {
    const v = V[c.id]; aimCam(v, c.w / c.h);
    const y = H - c.y - c.h; ren.setViewport(c.x, y, c.w - 2, c.h - 2); ren.setScissor(c.x, y, c.w - 2, c.h - 2);
    ren.render(scene, v.cam);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__sway = { V, select, layout, ren, get cells() { return cells; } };
