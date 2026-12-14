// 房间摆放草稿工具：左边是编辑视角（从外面看房间，挡着的墙自动拆掉），右下是「镜头预览」（跟首页一样的鱼眼像素画面）。
// 物件都是粗积木，只管位置、朝向、大小；摆好以后按「保存给 Claude」，正式版会照着这份摆法重新精细设计。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { FisheyePixel } from './pipeline.js';
import { toon, rbox, box } from './kit.js';
import { TYPES, ORDER, DEFAULT, PRESETS } from './catalog.js';

const $ = (id) => document.getElementById(id);
const D2R = Math.PI / 180, clone = (o) => JSON.parse(JSON.stringify(o));
const LS = 'room-layout-draft-v1';

// ---------------- 状态
let S = load() || fresh();
function fresh() { const s = clone(DEFAULT); s.objects.forEach(o => fill(o)); s.note = ''; return s; }
function fill(o) {
  const T = TYPES[o.type]; o.id = o.id || Math.random().toString(36).slice(2, 8);
  if (!o.size) o.size = T.size.slice(); if (!o.color) o.color = T.color; if (o.y == null) o.y = T.y || 0;
  if (o.rot == null) o.rot = 0; if (o.label == null) o.label = ''; if (o.note == null) o.note = ''; return o;
}
function load() { try { const s = JSON.parse(localStorage.getItem(LS)); if (s && s.objects) { s.objects.forEach(fill); return s; } } catch (e) {} return null; }
let saveT = 0; function persist() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }, 200); }
const undo = []; let lastSnap = JSON.stringify(S);
function commit() { const s = JSON.stringify(S); if (s === lastSnap) return; undo.push(lastSnap); if (undo.length > 80) undo.shift(); lastSnap = s; persist(); }
function doUndo() { if (!undo.length) return; const s = undo.pop(); S = JSON.parse(s); lastSnap = s; sel = null; rebuildAll(); persist(); }

// ---------------- 场景
const scene = new THREE.Scene();
scene.add(new THREE.AmbientLight(0xffffff, 0.75));
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8d7bb8, 0.9));
const sun = new THREE.DirectionalLight(0xfff0d8, 1.6); sun.position.set(-3, 6, -4); scene.add(sun);
const fill2 = new THREE.DirectionalLight(0xc9d8ff, 0.5); fill2.position.set(4, 3, 5); scene.add(fill2);

const shell = new THREE.Group(); scene.add(shell);
const furn = new THREE.Group(); scene.add(furn);
const giz = new THREE.Group(); scene.add(giz);
const walls = {};
let X0, X1, Z0, Z1;
function buildShell() {
  shell.clear();
  const { W, D, H } = S.room, T = 0.2; X0 = -W / 2; X1 = W / 2; Z0 = -D / 2; Z1 = D / 2;
  const floor = new THREE.Mesh(box(W + 2 * T, 0.1, D + 2 * T), toon('#c99566', { pattern: 'plank' })); floor.position.y = -0.05; shell.add(floor);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W + 2 * T, 0.1, D + 2 * T), toon('#f4efe4')); ceil.position.y = H + 0.05; shell.add(ceil); walls.ceil = ceil;
  const mk = (name, w, d, x, z, mat, n) => { const m = new THREE.Mesh(box(w, H, d), mat); m.position.set(x, H / 2, z); m.userData.wall = name; m.userData.n = n; shell.add(m); walls[name] = m; };
  const mint = toon('#9fd3c7', { pattern: 'stars' }), yel = toon('#f2d38a', { pattern: 'stripes' });
  mk('back', W + 2 * T, T, 0, Z0 - T / 2, mint, new THREE.Vector3(0, 0, -1));
  mk('front', W + 2 * T, T, 0, Z1 + T / 2, mint, new THREE.Vector3(0, 0, 1));
  mk('left', T, D, X0 - T / 2, 0, mint, new THREE.Vector3(-1, 0, 0));
  mk('right', T, D, X1 + T / 2, 0, yel, new THREE.Vector3(1, 0, 0));
  // 地面网格（只在编辑视角里看得到）
  const grid = new THREE.GridHelper(Math.max(W, D), Math.round(Math.max(W, D) / 0.5), 0x6f6687, 0x4a4560); grid.position.y = 0.006;
  grid.layers.set(2); grid.material.transparent = true; grid.material.opacity = 0.35; shell.add(grid);
}

// ---------------- 物件 → 积木
const meshes = new Map();
function partGeo(k, sx, sy, sz, cylZ) {
  if (k === 'b') return rbox(Math.max(sx, 0.005), Math.max(sy, 0.005), Math.max(sz, 0.005), Math.min(0.035, sx * 0.2, sy * 0.2, sz * 0.2), 1);
  if (k === 's') { const g = new THREE.SphereGeometry(0.5, 16, 12); g.scale(sx, sy, sz); return g; }
  const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 18); if (cylZ) g.rotateX(Math.PI / 2); g.scale(sx, sy, sz); return g;
}
function buildObj(o) {
  const T = TYPES[o.type], g = new THREE.Group(), [w, h, d] = o.size;
  for (const [k, x0, y0, z0, x1, y1, z1, c] of T.parts) {
    const m = new THREE.Mesh(partGeo(k, (x1 - x0) * w, (y1 - y0) * h, (z1 - z0) * d, T.cylZ), toon(c || o.color));
    m.position.set((x0 + x1) / 2 * w, (y0 + y1) / 2 * h, (z0 + z1) / 2 * d); m.userData.obj = o.id; g.add(m);
  }
  g.userData.obj = o.id; return g;
}
function place(o) { const g = meshes.get(o.id); g.position.set(o.x, o.y, o.z); g.rotation.y = o.rot * D2R; }
function rebuildObj(o) { const old = meshes.get(o.id); if (old) furn.remove(old); const g = buildObj(o); meshes.set(o.id, g); furn.add(g); place(o); if (sel === o.id) markSel(true); }
function rebuildAll() { furn.clear(); meshes.clear(); buildShell(); S.objects.forEach(rebuildObj); syncLabels(); syncPanel(); }
const byId = (id) => S.objects.find(o => o.id === id);

// ---------------- 镜头小模型（只在编辑视角里看得到）
const camRig = new THREE.Group(); giz.add(camRig);
const gm = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c })); m.layers.set(2); return m; };
const camBody = gm(new THREE.BoxGeometry(0.34, 0.26, 0.42), '#ffd23f'); camBody.userData.handle = 'cam'; camRig.add(camBody);
const lens = gm(new THREE.CylinderGeometry(0.12, 0.09, 0.16, 14), '#1d1a2f'); lens.rotation.x = Math.PI / 2; lens.position.z = -0.27; lens.userData.handle = 'cam'; camRig.add(lens);
const tgt = gm(new THREE.SphereGeometry(0.13, 14, 10), '#ff6fa8'); tgt.userData.handle = 'look'; giz.add(tgt);
const lineMat = new THREE.LineBasicMaterial({ color: '#ffd23f' });
const aimLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), lineMat); aimLine.layers.set(2); giz.add(aimLine);
const fanMat = new THREE.LineBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.55 });
const fan = new THREE.LineSegments(new THREE.BufferGeometry(), fanMat); fan.layers.set(2); camRig.add(fan);
function syncCam() {
  const p = new THREE.Vector3(...S.cam.pos), l = new THREE.Vector3(...S.cam.look);
  camRig.position.copy(p); camRig.lookAt(l); tgt.position.copy(l);
  aimLine.geometry.setFromPoints([p, l]);
  // 画一圈鱼眼的视野边界（射线长 1.4 米）
  const fo = S.cam.fo * D2R, pts = [], aspect = Math.max(1, P.W / P.H || 1.6), R = 1.4;
  const dirAt = (a) => { const qx = Math.cos(a), qy = Math.sin(a) / aspect, r = Math.hypot(qx, qy), th = r * fo; return new THREE.Vector3(qx / r * Math.sin(th), qy / r * Math.sin(th), -Math.cos(th)).multiplyScalar(R); };
  for (let i = 0; i < 24; i++) { const a = dirAt(i / 24 * Math.PI * 2), b = dirAt((i + 1) / 24 * Math.PI * 2); pts.push(new THREE.Vector3(), a, a, b); }
  fan.geometry.setFromPoints(pts);
  P.setFisheye(S.cam.fo * D2R);
  P.camera.position.copy(p); P.camera.up.set(0, 1, 0);
  if (Math.abs(l.clone().sub(p).normalize().y) > 0.985) P.camera.up.set(0, 0, -1);
  P.camera.lookAt(l);
}

// ---------------- 选中
let sel = null;
const selBox = new THREE.BoxHelper(undefined, 0xffd23f); selBox.layers.set(2); selBox.visible = false; giz.add(selBox);
function markSel(on) { const g = meshes.get(sel); if (!g) return; g.traverse(m => { if (m.isMesh) on ? m.layers.enable(1) : m.layers.disable(1); }); }
function select(id) { if (sel) markSel(false); sel = id; if (sel) markSel(true); syncPanel(); syncLabels(); }

// ---------------- 两个画面
const edCv = $('ed'), pvCv = $('pv');
const ER = new THREE.WebGLRenderer({ canvas: edCv, antialias: true }); ER.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ER.outputColorSpace = THREE.SRGBColorSpace;
const P = new FisheyePixel(pvCv); P.renderer.shadowMap.enabled = false; P.targetRows = 520;
const edCam = new THREE.PerspectiveCamera(42, 1, 0.1, 200); edCam.layers.enableAll();
const orbit = { tgt: new THREE.Vector3(0, 0.8, 0), az: 0.55, pol: 0.95, dist: 12.5 };
function syncEdCam() {
  const o = orbit, s = Math.sin(o.pol);
  edCam.position.set(o.tgt.x + o.dist * s * Math.sin(o.az), o.tgt.y + o.dist * Math.cos(o.pol), o.tgt.z + o.dist * s * Math.cos(o.az));
  edCam.lookAt(o.tgt);
}
let big = 'ed';
function layout() {
  document.body.classList.toggle('pvbig', big === 'pv');
  const r1 = edCv.getBoundingClientRect(), r2 = pvCv.getBoundingClientRect();
  ER.setSize(r1.width, r1.height, false); edCam.aspect = r1.width / r1.height; edCam.updateProjectionMatrix();
  P.resize(Math.round(r2.width), Math.round(r2.height)); syncCam();
}
addEventListener('resize', layout);

// ---------------- 标签
const labels = new Map(), labWrap = $('labels');
function syncLabels() {
  for (const [id, el] of labels) if (!byId(id)) { el.remove(); labels.delete(id); }
  for (const o of S.objects) {
    let el = labels.get(o.id); if (!el) { el = document.createElement('div'); el.className = 'lab'; labWrap.appendChild(el); labels.set(o.id, el); el.onpointerdown = (e) => { e.stopPropagation(); select(o.id); }; }
    el.textContent = o.label || TYPES[o.type].name; el.classList.toggle('sel', o.id === sel); el.classList.toggle('ad', !!TYPES[o.type].ad);
  }
}
const tmpV = new THREE.Vector3();
function moveLabels() {
  const r = edCv.getBoundingClientRect(), show = $('showLab').checked, pr = pvCv.getBoundingClientRect();
  for (const o of S.objects) {
    const el = labels.get(o.id); if (!el) continue;
    tmpV.set(o.x, o.y + o.size[1] + 0.12, o.z).project(edCam);
    if (!show || tmpV.z > 1 || big !== 'ed') { el.style.display = 'none'; continue; }
    const sx = r.left + (tmpV.x * 0.5 + 0.5) * r.width, sy = r.top + (-tmpV.y * 0.5 + 0.5) * r.height;
    if (sx > pr.left - 30 && sx < pr.right + 30 && sy > pr.top - 4 && sy < pr.bottom + 20) { el.style.display = 'none'; continue; }
    el.style.display = ''; el.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-100%)`;
  }
}

// ---------------- 编辑视角里的鼠标
const ray = new THREE.Raycaster(); ray.layers.enableAll();
const ndc = new THREE.Vector2(), plane = new THREE.Plane(), hitP = new THREE.Vector3();
let drag = null;
function setRay(e) { const r = edCv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, edCam); }
const snap = (v) => $('snap').checked ? +(Math.round(v / 0.05) * 0.05).toFixed(2) : Math.round(v * 1000) / 1000;
edCv.addEventListener('contextmenu', e => e.preventDefault());
edCv.addEventListener('pointerdown', e => {
  edCv.setPointerCapture(e.pointerId); setRay(e);
  const hits = ray.intersectObjects([camBody, lens, tgt, ...furn.children], true);
  const h = hits[0], x = e.clientX, y = e.clientY;
  if (e.button === 0 && h && h.object.userData.handle) {
    const which = h.object.userData.handle, arr = which === 'cam' ? S.cam.pos : S.cam.look;
    plane.set(new THREE.Vector3(0, 1, 0), -arr[1]); ray.ray.intersectPlane(plane, hitP);
    drag = { kind: 'cam', which, off: [arr[0] - hitP.x, arr[2] - hitP.z], y0: arr[1], sx: x, sy: y, moved: false, other: which === 'cam' && e.altKey };
  } else if (e.button === 0 && h && h.object.userData.obj) {
    const o = byId(h.object.userData.obj); select(o.id);
    plane.set(new THREE.Vector3(0, 1, 0), -o.y); ray.ray.intersectPlane(plane, hitP);
    drag = { kind: 'obj', o, off: [o.x - hitP.x, o.z - hitP.z], y0: o.y, sx: x, sy: y, moved: false };
  } else drag = { kind: (e.button === 2 || e.shiftKey) ? 'pan' : 'orbit', sx: x, sy: y, lx: x, ly: y, moved: false };
});
edCv.addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; if (!drag.moved) return;
  setRay(e);
  if (drag.kind === 'orbit' || drag.kind === 'pan') {
    const mx = e.clientX - drag.lx, my = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY;
    if (drag.kind === 'orbit') { orbit.az -= mx * 0.006; orbit.pol = Math.max(0.08, Math.min(1.52, orbit.pol - my * 0.006)); }
    else { const k = orbit.dist * 0.0016, right = new THREE.Vector3().setFromMatrixColumn(edCam.matrix, 0), fw = new THREE.Vector3(Math.sin(orbit.az), 0, Math.cos(orbit.az)); orbit.tgt.addScaledVector(right, -mx * k).addScaledVector(fw, -my * k); }
    syncEdCam(); return;
  }
  if (drag.kind === 'obj') {
    const o = drag.o, T = TYPES[o.type];
    if (e.shiftKey) { o.y = Math.max(0, snap(drag.y0 - dy * 0.01)); }
    else if (T.wall) {
      const vis = Object.entries(walls).filter(([k, m]) => k !== 'ceil' && m.userData.edVis).map(([, m]) => m);
      const h = ray.intersectObjects(vis, false)[0];
      if (h) {
        const n = h.object.userData.n, d = o.size[2] / 2, side = h.object.userData.wall;
        o.rot = { back: 0, front: 180, left: 90, right: -90 }[side];
        o.y = Math.max(0, snap(h.point.y - o.size[1] / 2));
        if (side === 'back' || side === 'front') { o.x = snap(h.point.x); o.z = (side === 'back' ? Z0 + d : Z1 - d); }
        else { o.z = snap(h.point.z); o.x = (side === 'left' ? X0 + d : X1 - d); }
        void n;
      }
    } else {
      plane.set(new THREE.Vector3(0, 1, 0), -o.y);
      if (ray.ray.intersectPlane(plane, hitP)) { o.x = snap(hitP.x + drag.off[0]); o.z = snap(hitP.z + drag.off[1]); }
    }
    place(o); syncPanel(true); return;
  }
  if (drag.kind === 'cam') {
    const arr = drag.which === 'cam' ? S.cam.pos : S.cam.look;
    if (e.shiftKey) arr[1] = Math.max(0.05, snap(drag.y0 - dy * 0.01));
    else { plane.set(new THREE.Vector3(0, 1, 0), -arr[1]); if (ray.ray.intersectPlane(plane, hitP)) { const nx = snap(hitP.x + drag.off[0]), nz = snap(hitP.z + drag.off[1]); if (drag.which === 'cam' && $('carry').checked) { S.cam.look[0] += nx - arr[0]; S.cam.look[2] += nz - arr[2]; } arr[0] = nx; arr[2] = nz; } }
    syncCam(); syncPanel(true);
  }
});
edCv.addEventListener('pointerup', e => {
  if (drag && !drag.moved && drag.kind !== 'obj' && drag.kind !== 'cam' && e.button === 0) select(null);
  if (drag && drag.moved && (drag.kind === 'obj' || drag.kind === 'cam')) commit();
  drag = null;
});
edCv.addEventListener('wheel', e => { e.preventDefault(); orbit.dist = Math.max(2, Math.min(40, orbit.dist * Math.exp(e.deltaY * 0.001))); syncEdCam(); }, { passive: false });

// ---------------- 预览里直接调镜头：拖 = 转头，滚轮 = 前后走，WASD/QE = 平移升降
let look = null;
pvCv.addEventListener('pointerdown', e => { pvCv.setPointerCapture(e.pointerId); look = { x: e.clientX, y: e.clientY, moved: false }; });
pvCv.addEventListener('pointermove', e => {
  if (!look) return; const mx = e.clientX - look.x, my = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; if (Math.abs(mx) + Math.abs(my) > 0) look.moved = true;
  const p = new THREE.Vector3(...S.cam.pos), d = new THREE.Vector3(...S.cam.look).sub(p), L = d.length();
  let yaw = Math.atan2(d.x, d.z), pit = Math.asin(Math.max(-1, Math.min(1, d.y / L)));
  const k = 0.004 * (S.cam.fo / 60) * (big === 'pv' ? 1 : 2.2);
  yaw -= mx * k; pit = Math.max(-1.55, Math.min(1.55, pit + my * k));
  S.cam.look = [p.x + Math.sin(yaw) * Math.cos(pit) * L, p.y + Math.sin(pit) * L, p.z + Math.cos(yaw) * Math.cos(pit) * L].map(v => Math.round(v * 100) / 100);
  syncCam(); syncPanel(true);
});
pvCv.addEventListener('pointerup', () => { if (look && look.moved) commit(); look = null; });
pvCv.addEventListener('wheel', e => { e.preventDefault(); if (e.altKey) { setFo(S.cam.fo + Math.sign(e.deltaY) * 2); return; } walk(0, 0, -Math.sign(e.deltaY) * 0.15); clearTimeout(walk.t); walk.t = setTimeout(commit, 400); }, { passive: false });
function walk(sx, sy, sf) {
  const p = new THREE.Vector3(...S.cam.pos), l = new THREE.Vector3(...S.cam.look), f = l.clone().sub(p); f.y = 0; if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
  const r = new THREE.Vector3(-f.z, 0, f.x), m = f.multiplyScalar(sf).addScaledVector(r, sx); m.y += sy;
  p.add(m); l.add(m); S.cam.pos = p.toArray().map(v => Math.round(v * 100) / 100); S.cam.look = l.toArray().map(v => Math.round(v * 100) / 100); syncCam(); syncPanel(true);
}
function setFo(v) { S.cam.fo = Math.max(30, Math.min(88, Math.round(v))); syncCam(); syncPanel(true); clearTimeout(setFo.t); setFo.t = setTimeout(commit, 400); }

// ---------------- 键盘
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase(), o = sel && byId(sel);
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); doUndo(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'd') { e.preventDefault(); dup(); return; }
  if (o && (k === 'delete' || k === 'backspace')) { e.preventDefault(); del(); return; }
  if (o && k === 'r') { o.rot = norm(o.rot + (e.shiftKey ? -15 : 15)); place(o); syncPanel(); commit(); return; }
  if (o && k.startsWith('arrow')) { e.preventDefault(); const s = e.shiftKey ? 0.25 : 0.05; if (k === 'arrowleft') o.x -= s; if (k === 'arrowright') o.x += s; if (k === 'arrowup') o.z -= s; if (k === 'arrowdown') o.z += s; o.x = snap(o.x); o.z = snap(o.z); place(o); syncPanel(); commit(); return; }
  const mv = { w: [0, 0, 0.15], s: [0, 0, -0.15], a: [-0.15, 0, 0], d: [0.15, 0, 0], q: [0, -0.1, 0], e: [0, 0.1, 0] }[k];
  if (mv) { walk(...mv); clearTimeout(walk.t); walk.t = setTimeout(commit, 400); }
  if (k === 'escape') select(null);
});
const norm = (a) => { a = ((a + 180) % 360 + 360) % 360 - 180; return Math.round(a); };
function dup() { const o = sel && byId(sel); if (!o) return; const c = clone(o); c.id = null; fill(c); c.x = snap(c.x + 0.3); c.z = snap(c.z + 0.3); S.objects.push(c); rebuildObj(c); select(c.id); syncLabels(); commit(); }
function del() { const o = sel && byId(sel); if (!o) return; S.objects = S.objects.filter(x => x !== o); furn.remove(meshes.get(o.id)); meshes.delete(o.id); select(null); syncLabels(); commit(); }

// ---------------- 面板
const pal = $('palette');
ORDER.forEach(t => { const b = document.createElement('button'); b.textContent = TYPES[t].name; b.style.setProperty('--c', TYPES[t].color); b.onclick = () => addObj(t); pal.appendChild(b); });
function addObj(type) {
  const T = TYPES[type], o = fill({ type, x: snap(orbit.tgt.x), z: snap(orbit.tgt.z), y: T.y || 0, rot: 0 });
  if (T.wall) { o.z = Z0 + o.size[2] / 2; o.x = snap(Math.max(X0 + 0.6, Math.min(X1 - 0.6, orbit.tgt.x))); }
  S.objects.push(o); rebuildObj(o); select(o.id); syncLabels(); commit();
}
const F = (id) => $(id);
function syncPanel(liveOnly) {
  const o = sel && byId(sel);
  $('selbox').classList.toggle('off', !o);
  if (o) {
    $('selname').textContent = TYPES[o.type].name + (TYPES[o.type].wall ? '（贴墙）' : '');
    const set = (id, v) => { const el = F(id); if (document.activeElement !== el) el.value = v; };
    set('ox', o.x); set('oz', o.z); set('oy', o.y); set('orot', o.rot); set('orotr', o.rot);
    set('ow', o.size[0]); set('oh', o.size[1]); set('od', o.size[2]); set('ocol', o.color); set('olab', o.label); set('onote', o.note);
    selBox.setFromObject(meshes.get(o.id)); selBox.visible = true;
  } else selBox.visible = false;
  const c = S.cam, set = (id, v) => { const el = F(id); if (document.activeElement !== el) el.value = v; };
  ['x', 'y', 'z'].forEach((a, i) => { set('cp' + a, c.pos[i]); set('cl' + a, c.look[i]); });
  set('fo', c.fo); $('fov').textContent = c.fo + '°';
  if (liveOnly) return;
  for (const k of ['front', 'back', 'left', 'right']) $('hide_' + k).checked = !!S.hide[k];
  set('rw', S.room.W); set('rd', S.room.D); set('rh', S.room.H); set('note', S.note || '');
}
const num = (id) => parseFloat(F(id).value);
function onSel(fn, rebuild) { return () => { const o = sel && byId(sel); if (!o) return; fn(o); rebuild ? rebuildObj(o) : place(o); selBox.setFromObject(meshes.get(o.id)); syncLabels(); commit(); }; }
F('ox').onchange = onSel(o => o.x = num('ox') || 0); F('oz').onchange = onSel(o => o.z = num('oz') || 0); F('oy').onchange = onSel(o => o.y = Math.max(0, num('oy') || 0));
F('orot').onchange = onSel(o => o.rot = norm(num('orot') || 0)); F('orotr').oninput = onSel(o => o.rot = norm(num('orotr')));
F('rl').onclick = onSel(o => o.rot = norm(o.rot + 15)); F('rr').onclick = onSel(o => o.rot = norm(o.rot - 15)); F('r90').onclick = onSel(o => o.rot = norm(o.rot + 90));
for (const [id, i] of [['ow', 0], ['oh', 1], ['od', 2]]) F(id).onchange = onSel(o => o.size[i] = Math.max(0.02, num(id) || o.size[i]), true);
F('ocol').oninput = onSel(o => o.color = F('ocol').value, true);
F('olab').oninput = onSel(o => o.label = F('olab').value); F('onote').oninput = onSel(o => o.note = F('onote').value);
F('bdup').onclick = dup; F('bdel').onclick = del;
F('face').onclick = onSel(o => { o.rot = norm(Math.atan2(S.cam.pos[0] - o.x, S.cam.pos[2] - o.z) / D2R); });
const camIn = () => { S.cam.pos = ['x', 'y', 'z'].map(a => num('cp' + a) || 0); S.cam.look = ['x', 'y', 'z'].map(a => num('cl' + a) || 0); syncCam(); commit(); };
['x', 'y', 'z'].forEach(a => { F('cp' + a).onchange = camIn; F('cl' + a).onchange = camIn; });
F('fo').oninput = () => setFo(num('fo'));
const ps = F('preset'); PRESETS.forEach((p, i) => { const op = document.createElement('option'); op.value = i; op.textContent = p.name; ps.appendChild(op); });
ps.onchange = () => { const p = PRESETS[+ps.value]; if (!p) return; S.cam = { pos: p.pos.slice(), look: p.look.slice(), fo: p.fo }; S.hide = Object.assign({ front: false, back: false, left: false, right: false }, p.hide || {}); ps.value = ''; syncCam(); syncPanel(); commit(); };
for (const k of ['front', 'back', 'left', 'right']) F('hide_' + k).onchange = () => { S.hide[k] = F('hide_' + k).checked; commit(); };
for (const [id, k] of [['rw', 'W'], ['rd', 'D'], ['rh', 'H']]) F(id).onchange = () => { S.room[k] = Math.max(2.5, Math.min(14, num(id) || S.room[k])); buildShell(); commit(); };
F('note').oninput = () => { S.note = F('note').value; commit(); };
F('bundo').onclick = doUndo;
F('breset').onclick = () => { if (!confirmReset()) return; S = fresh(); sel = null; rebuildAll(); syncCam(); commit(); };
function confirmReset() { const b = F('breset'); if (b.dataset.arm) { delete b.dataset.arm; b.textContent = '恢复成现在那版房间'; return true; } b.dataset.arm = 1; b.textContent = '再点一次确认（会清掉现在的摆法）'; setTimeout(() => { delete b.dataset.arm; b.textContent = '恢复成现在那版房间'; }, 3000); return false; }
F('bclear').onclick = () => { S.objects = []; sel = null; rebuildAll(); commit(); };
F('bexport').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = 'room-layout.json'; a.click(); };
F('bimport').onclick = () => F('file').click();
F('file').onchange = async () => { const f = F('file').files[0]; if (!f) return; try { const s = JSON.parse(await f.text()); if (!s.objects || !s.cam) throw 0; s.objects.forEach(fill); S = s; S.hide = S.hide || {}; sel = null; rebuildAll(); syncCam(); commit(); status('已导入'); } catch (e) { status('这个文件读不了'); } F('file').value = ''; };
F('bswap').onclick = () => { big = big === 'ed' ? 'pv' : 'ed'; F('bswap').textContent = big === 'ed' ? '放大镜头预览' : '回到摆放视角'; layout(); };
F('pvlabel').onclick = () => F('bswap').click();
function status(t) { const e = F('status'); e.textContent = t; e.classList.add('on'); clearTimeout(status.t); status.t = setTimeout(() => e.classList.remove('on'), 2600); }

// ---------------- 保存给 Claude（项目数据库）；拿不到数据库时就提示用「导出」
let db = null;
(async () => { try { db = await window.claude?.use?.('db'); } catch (e) {} F('bsave').disabled = false; F('bload').disabled = !db; if (!db) F('dbnote').textContent = '这里连不上存储，保存会失败；可以用「导出文件」发给 Claude。'; })();
F('bsave').onclick = async () => {
  if (!db) { status('连不上存储，请用「导出文件」'); return; }
  const data = { savedAt: new Date().toISOString(), room: S.room, cam: S.cam, hide: S.hide, note: S.note || '', objects: S.objects.map(o => ({ type: o.type, name: TYPES[o.type].name, label: o.label, note: o.note, x: o.x, y: o.y, z: o.z, rot: o.rot, size: o.size, color: o.color })) };
  F('bsave').disabled = true; status('保存中…');
  try { await db.doc('layouts/latest').set(data); await db.doc('layouts/v' + Date.now()).set(data); status('已保存，跟 Claude 说一声就行'); }
  catch (e) { status('保存失败：' + (e && e.message ? e.message : '未知原因')); }
  F('bsave').disabled = false;
};
F('bload').onclick = async () => {
  if (!db) return; status('读取中…');
  const t = setTimeout(() => status('读取超时'), 10000);
  try { const s = await db.doc('layouts/latest').get(); clearTimeout(t); if (!s.exists) { status('还没有保存过'); return; } const d = clone(s.data()); d.objects.forEach(o => { delete o.name; fill(o); }); S = { room: d.room, cam: d.cam, hide: d.hide || {}, note: d.note || '', objects: d.objects }; sel = null; rebuildAll(); syncCam(); commit(); status('已载入上次保存的摆法'); }
  catch (e) { clearTimeout(t); status('读取失败'); }
};

// ---------------- 主循环
const grade = new THREE.Vector3(1, 1, 1);
function frame() {
  // 编辑视角：朝着镜头这边的墙和天花板拆掉，方便看里面
  for (const k of ['front', 'back', 'left', 'right']) { const m = walls[k]; m.visible = m.userData.edVis = edCam.position.clone().sub(m.position).dot(m.userData.n) < 0; }
  walls.ceil.visible = false; giz.visible = true;
  scene.background = new THREE.Color('#25213a');
  ER.render(scene, edCam);
  // 镜头预览：墙都在，除非勾了「拆掉」
  for (const k of ['front', 'back', 'left', 'right']) walls[k].visible = !S.hide[k];
  walls.ceil.visible = true;
  scene.background = new THREE.Color('#8fd0ee');
  P.render(scene, grade, !!sel);
  moveLabels();
  requestAnimationFrame(frame);
}
rebuildAll(); syncEdCam(); layout(); syncCam(); frame();
window.__S = () => S; window.__load = (s) => { s.objects.forEach(fill); S = s; sel = null; rebuildAll(); syncCam(); };
window.__big = (v) => { big = v; layout(); };
