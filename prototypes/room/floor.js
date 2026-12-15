// 地上能撞的东西：散落的杂物（罐子、鞋、书、骰子、纸、杂志……）和披萨盒。
// 每样东西是一个「物件」，有质量、半径、摩擦；遥控车撞上去按动量交换推开，罐子会倒会滚，篮球会弹，骰子会翻，纸和袜子车能直接压过去顺带拖走。
// 披萨盒：车能开上去，开得越多压得越扁；盖子是块斜着的纸板，从盒子上往盖子开就是跳台；从盖子那头钻到盖子底下会把盖子顶起来、翻过去扣上。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { FB, toon, rbox, canvasTex, PAL } from './kit.js';
import { gamepad } from './room.js';

const G = 9.0;
const ROOMX = 3.6, ROOMZ = 2.8;

// ---------------- 披萨盒的几何
const PZ = { x: -0.55, z: -0.05, half: 0.45, H: 0.06, lidL: 0.9, lidT: 0.04 };
PZ.hinge = PZ.z - PZ.half;                       // 盖子的折痕在盒子后沿（-z 那边）

export function buildFloor(scene, R, click, obstacles) {
  const props = [];
  const F = { props, onEvent: null };
  R.floor = F;
  const ev = (k, s = 1) => { const t = performance.now(); if ((ev.t[k] || 0) > t - 70) return; ev.t[k] = t; F.onEvent && F.onEvent(k, s); };
  ev.t = {};
  F.emit = ev;

  // ---------------- 物件
  // kind: slide 平推（鞋、书、薯片袋、手柄、遥控器、纸飞机）  flat 车能压过去的扁东西（纸、杂志、袜子）
  //       roll 躺着的圆柱（倒了的罐子、铅笔）  tip 立着的罐子（撞重了会倒，倒了变 roll）  ball 篮球  dice 骰子
  function prop(kind, x, z, yaw, o) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
    const p = Object.assign({ kind, g, x, z, yaw, y: 0, vx: 0, vz: 0, vy: 0, wy: 0, r: 0.1, h: 0.1, m: 0.3, mu: 0.55, e: 0.35, snd: 'thud', awake: false, seg: 0, home: [x, z, yaw] }, o);
    p.init = { kind: p.kind, h: p.h, tilt: p.tilt, seg: p.seg };
    props.push(p); return p;
  }
  const mesh = (geo, c, parent, cast = true) => { const m = new THREE.Mesh(geo, typeof c === 'string' ? toon(c) : c); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const fb = (p) => { const f = new FB(); p.g.add(f.g); return f; };
  const tag = (p, label) => { click({ g: p.g }, 'prop:' + props.indexOf(p), label); };

  // 汽水罐：立着的会被撞倒，躺着的会滚
  const can = (x, z, c, tipped, yaw) => {
    const p = prop(tipped ? 'roll' : 'tip', x, z, yaw, { r: 0.075, seg: tipped ? 0.05 : 0, h: tipped ? 0.14 : 0.24, m: 0.25, mu: 0.6, e: 0.45, snd: 'clink', rr: 0.07, len: 0.24, tilt: tipped ? Math.PI / 2 : 0 });
    p.tg = new THREE.Group(); p.g.add(p.tg);
    p.spin = new THREE.Group(); p.tg.add(p.spin);
    const lab = canvasTex(24, 16, g => { g.fillStyle = c; g.fillRect(0, 0, 24, 16); g.fillStyle = '#fbf6ea'; g.fillRect(0, 6, 24, 4); g.fillStyle = c; g.fillRect(3, 7, 4, 2); g.fillRect(13, 7, 6, 2); });
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 14), toon('#ffffff', { map: lab, unique: true }), p.spin);
    const top = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 14), PAL.chrome, p.spin); top.position.y = 0.11;
    const bot = mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.02, 14), PAL.chrome, p.spin); bot.position.y = -0.11;
    const tab = mesh(new THREE.BoxGeometry(0.03, 0.006, 0.018), '#d7d2c8', p.spin); tab.position.set(0, 0.122, 0.02);
    tag(p, '汽水罐 · 开车去撞它');
    return p;
  };
  can(0.1, 1.0, '#e04e5b', 1, 0.3);
  can(-1.35, -0.35, '#3fa39b', 0, 0);
  can(2.55, 1.0, '#ffd23f', 1, 1.9);
  can(-0.45, -1.45, '#e04e5b', 0, 0);
  can(-0.3, -1.6, '#3fa39b', 0, 0);

  // 铅笔：六棱的，躺着滚
  for (const [x, z, yaw, c] of [[-0.6, 1.3, 1.3, '#ffd23f'], [-0.5, 1.38, 2.9, '#3fa39b']]) {
    const p = prop('roll', x, z, yaw, { r: 0.025, seg: 0.13, h: 0.03, m: 0.05, mu: 0.5, e: 0.3, snd: 'tick', rr: 0.0125, len: 0.3, tilt: Math.PI / 2 });
    p.tg = new THREE.Group(); p.g.add(p.tg); p.spin = new THREE.Group(); p.tg.add(p.spin);
    mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.24, 6), c, p.spin);
    const wood = mesh(new THREE.CylinderGeometry(0.0125, 0.003, 0.05, 6), '#e8c48e', p.spin); wood.position.y = 0.145;
    const er = mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.03, 6), '#e09aa4', p.spin); er.position.y = -0.135;
    tag(p, '铅笔 · 撞一下会滚');
  }

  // 篮球
  {
    const p = prop('ball', 2.85, 1.2, 0, { r: 0.26, h: 0.52, m: 0.5, mu: 0.08, e: 0.75, snd: 'boing' });
    p.spin = new THREE.Group(); p.spin.position.y = 0.26; p.g.add(p.spin);
    const tex = canvasTex(32, 16, g => { g.fillStyle = '#ee7a2c'; g.fillRect(0, 0, 32, 16); g.fillStyle = '#3b2a20'; g.fillRect(0, 7, 32, 1); g.fillRect(7, 0, 1, 16); g.fillRect(23, 0, 1, 16); g.fillRect(15, 0, 1, 16); });
    const geo = new THREE.SphereGeometry(0.26, 18, 12);
    mesh(geo, toon('#ffffff', { map: tex, unique: true }), p.spin);
    tag(p, '篮球 · 撞一下会弹');
  }

  // 骰子（一大一小两颗）：会翻跟头，停下来时总是平躺
  const pipTex = (n, bg, fg) => canvasTex(14, 14, g => {
    g.fillStyle = bg; g.fillRect(0, 0, 14, 14); g.fillStyle = fg;
    const P = { 1: [[6, 6]], 2: [[3, 3], [9, 9]], 3: [[3, 3], [6, 6], [9, 9]], 4: [[3, 3], [9, 3], [3, 9], [9, 9]], 5: [[3, 3], [9, 3], [6, 6], [3, 9], [9, 9]], 6: [[3, 3], [9, 3], [3, 6], [9, 6], [3, 9], [9, 9]] }[n];
    for (const [x, y] of P) g.fillRect(x, y, 2, 2);
  });
  for (const [x, z, yaw, bg, fg, s] of [[0.2, 0.95, 0.5, '#fbf6ea', '#2a2933', 0.075], [0.34, 1.07, 1.2, '#e04e5b', '#fbf6ea', 0.075]]) {
    const p = prop('dice', x, z, yaw, { r: 0.06, h: s, m: 0.06, mu: 0.45, e: 0.4, snd: 'rattle', s, tumble: 0 });
    p.spin = new THREE.Group(); p.spin.position.y = s / 2; p.g.add(p.spin);
    const mats = [1, 6, 2, 5, 3, 4].map(n => toon('#ffffff', { map: pipTex(n, bg, fg), unique: true }));
    mesh(new THREE.BoxGeometry(s, s, s), mats, p.spin);
    p.q = new THREE.Quaternion();
    tag(p, '骰子 · 撞一下会翻');
  }

  // 球鞋（一只一只的）
  for (const [x, z, yaw] of [[-1.55, 1.65, 0.3], [-1.18, 2.0, -0.8]]) {
    const p = prop('slide', x, z, yaw, { r: 0.13, seg: 0.12, h: 0.2, m: 0.4, mu: 0.6, snd: 'thud' });
    const s = fb(p); s.rb(0.26, 0.08, 0.5, 0.03, PAL.white, 0, 0, 0); s.rb(0.24, 0.16, 0.4, 0.06, '#e04e5b', 0, 0.06, -0.04); s.b(0.04, 0.08, 0.2, PAL.white, 0.12, 0.1, 0, false);
    s.b(0.2, 0.012, 0.06, PAL.white, 0, 0.2, 0.08, false);
    tag(p, '球鞋 · 开车去顶它');
  }

  // 一摞书（三本叠在一起）+ 旁边一本
  {
    const p = prop('slide', 1.62, 1.0, 0.4, { r: 0.17, h: 0.3, m: 1.0, mu: 0.65, snd: 'thud', box: [0.2, 0.28] });
    const f = fb(p);
    [['#5d7fb8', 0], [PAL.red, 0.25], ['#6f9a64', -0.2]].forEach(([c, r], i) => { f.rb(0.18, 0.09, 0.26, 0.015, c, 0, i * 0.09, 0).rotation.y = r; f.b(0.17, 0.07, 0.005, '#fbf6ea', 0, i * 0.09 + 0.01, 0.13, false).rotation.y = r; });
    tag(p, '一摞书 · 有点沉');
  }
  {
    const p = prop('slide', 1.32, 1.18, 2.2, { r: 0.13, h: 0.1, m: 0.45, mu: 0.6, snd: 'thud', box: [0.18, 0.26] });
    const f = fb(p); f.rb(0.18, 0.09, 0.26, 0.015, '#ffd23f', 0, 0, 0); f.b(0.17, 0.07, 0.005, '#fbf6ea', 0, 0.01, 0.13, false);
    tag(p, '书 · 撞一下会滑');
  }

  // 薯片袋
  {
    const p = prop('slide', 1.0, -1.25, 0.4, { r: 0.17, h: 0.13, m: 0.15, mu: 0.5, snd: 'crinkle', box: [0.32, 0.4] });
    const f = fb(p); const bag = f.rb(0.32, 0.12, 0.4, 0.05, '#ffd23f', 0, 0, 0);
    const lab = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10), toon('#e04e5b')); lab.rotation.x = -Math.PI / 2; lab.position.set(0, 0.122, 0.02); p.g.add(lab);
    f.b(0.3, 0.02, 0.04, '#e0b020', 0, 0.04, 0.2, false); f.b(0.3, 0.02, 0.04, '#e0b020', 0, 0.04, -0.2, false);
    for (const [cx, cz] of [[0.25, 0.3], [0.3, 0.18], [-0.2, 0.32]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 7), toon('#f2c060')); c.position.set(cx, 0.005, cz); p.g.add(c); }
    tag(p, '薯片袋 · 撞了会沙沙响');
  }

  // 地上的第二个手柄（无线的）
  {
    const p = prop('slide', 0.12, -0.3, 0.5, { r: 0.15, h: 0.1, m: 0.35, mu: 0.45, snd: 'clack', y0: 0.06 });
    const pad = gamepad('#ddd6c8'); pad.position.y = 0.06; p.g.add(pad);
    tag(p, '手柄 · 被车撞会滑走');
  }

  // 纸飞机：很轻，一撞就飞起来滑翔
  {
    const p = prop('slide', 0.9, 1.7, 0.4, { r: 0.13, h: 0.1, m: 0.04, mu: 0.3, snd: 'paper', glide: true });
    const pl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 3), toon('#f4efe4')); pl.rotation.set(Math.PI / 2, 0, 0); pl.scale.y = 0.4; pl.position.y = 0.06; pl.castShadow = true; p.g.add(pl);
    tag(p, '纸飞机 · 撞一下会飞');
  }

  // 扁的东西：车直接压过去，会被轮子带着走一段
  for (const [x, z, yaw] of [[0.75, -1.15, 0.5], [-1.25, -1.05, -0.3], [1.3, -0.75, 1.1]]) {
    const p = prop('flat', x, z, yaw, { r: 0.18, h: 0.03, m: 0.12, mu: 0.35, snd: 'paper' });
    const f = fb(p); f.rb(0.28, 0.025, 0.34, 0.008, '#e9e3d6', 0, 0, 0); f.b(0.18, 0.004, 0.02, '#9aa3b5', 0, 0.025, -0.08, false); f.b(0.2, 0.004, 0.02, '#9aa3b5', 0, 0.025, -0.02, false); f.b(0.12, 0.004, 0.02, '#9aa3b5', -0.03, 0.025, 0.04, false);
    tag(p, '作业纸 · 车开过去会带走');
  }
  {
    const p = prop('flat', 2.45, -0.48, -0.3, { r: 0.3, h: 0.045, m: 0.3, mu: 0.4, snd: 'paper' });
    const f = fb(p); f.rb(0.42, 0.02, 0.56, 0.005, '#3d4f7a', 0, 0, 0).rotation.y = -0.3; f.rb(0.4, 0.025, 0.54, 0.005, '#ffd23f', 0.04, 0.02, 0.03).rotation.y = 0;
    f.b(0.2, 0.003, 0.12, '#e04e5b', 0.04, 0.046, -0.12, false);
    tag(p, '漫画杂志 · 车开过去会带走');
  }
  for (const [x, z, yaw, c, w, d] of [[-0.3, 1.9, 0.8, PAL.white, 0.3, 0.12], [-0.05, 2.08, 0.2, '#e09aa4', 0.12, 0.3]]) {
    const p = prop('flat', x, z, yaw, { r: 0.13, h: 0.05, m: 0.08, mu: 0.5, snd: 'soft' });
    const f = fb(p); f.rb(w, 0.05, d, 0.02, c, 0, 0, 0); f.b(w * 0.9, 0.01, Math.min(w, d) * 0.5, '#c9c2b4', w > d ? w * 0.3 : 0, 0.045, w > d ? 0 : d * 0.3, false);
    tag(p, '臭袜子 · 车开过去会拖走');
  }

  // 遥控器（toys.js 也会用它：点一下开车）
  F.addRemote = () => {
    const p = prop('slide', -1.4, 1.45, -0.5, { r: 0.12, h: 0.08, m: 0.3, mu: 0.5, snd: 'clack' });
    const rc = fb(p);
    rc.rb(0.2, 0.05, 0.14, 0.02, '#3d4f7a', 0, 0, 0); rc.cyl(0.025, 0.02, '#e04e5b', -0.05, 0.05, 0, 8); rc.cyl(0.025, 0.02, '#ffd23f', 0.05, 0.05, 0, 8);
    rc.cyl(0.004, 0.16, '#2a2933', 0.08, 0.05, -0.05, 4).rotation.x = -0.4;
    return p;
  };

  // ---------------- 披萨盒
  const pz = { sq: 0, a: 0.35, av: 0, rest: 0.35, closed: false, crunch: 0 };
  F.pizza = pz;
  const Y0 = groundAt(PZ.x, PZ.z);                        // 盒子放在地毯上面，不能陷进地毯
  const box = new THREE.Group(); box.position.set(PZ.x, Y0, PZ.z); scene.add(box);
  const pzOut = canvasTex(32, 32, g => { g.fillStyle = '#e7dcc2'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#d23a32'; g.beginPath(); g.arc(16, 14, 9, 0, 7); g.fill(); g.fillStyle = '#f4efe4'; g.beginPath(); g.arc(16, 14, 6, 0, 7); g.fill(); g.fillStyle = '#d23a32'; g.fillRect(13, 11, 6, 2); g.fillRect(15, 11, 2, 7); g.fillStyle = '#3f8a4a'; g.fillRect(6, 26, 20, 2); g.fillStyle = '#d23a32'; g.fillRect(6, 28, 20, 1); });
  const pzIn = canvasTex(32, 32, g => { g.fillStyle = '#d9c9a6'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#c4ad7f'; for (const [x, y, r] of [[10, 12, 4], [22, 20, 3], [18, 8, 2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const cardb = toon('#e7dcc2');
  const base = new THREE.Group(); box.add(base);
  mesh(rbox(0.9, 0.06, 0.9, 0.01), cardb, base).position.y = 0.03;
  const inner = mesh(new THREE.PlaneGeometry(0.84, 0.84), toon('#ffffff', { map: pzIn, unique: true }), base, false); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.0605;
  const lidG = new THREE.BoxGeometry(0.9, PZ.lidT, PZ.lidL); lidG.translate(0, -PZ.lidT / 2, -PZ.lidL / 2);
  // 盖子的六个面：+x -x +y -y +z -z；+y 是打开时朝上的里面，-y 是合上时朝上的印花面
  const lid = new THREE.Mesh(lidG, [cardb, cardb, toon('#ffffff', { map: pzIn, unique: true }), toon('#ffffff', { map: pzOut, unique: true }), cardb, cardb]);
  lid.castShadow = true; lid.receiveShadow = true;
  const hingeG = new THREE.Group(); hingeG.position.set(0, PZ.H, -PZ.half); box.add(hingeG); hingeG.add(lid);
  const slices = [];
  for (const [x, z, r] of [[-0.1, 0.1, 0.5], [0.15, -0.15, 2.4]]) {
    const sl = new THREE.Group(); sl.position.set(x, 0.065, z); sl.rotation.y = r; box.add(sl); slices.push(sl); sl.userData.sq = 0;
    const tri = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.025, 3, 1, false, 0, Math.PI / 3 * 0.999), toon('#f6c35a')); tri.rotation.y = -Math.PI / 6; tri.castShadow = true; sl.add(tri);
    const crust = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 4, 6, Math.PI / 3), toon('#d9913f')); crust.rotation.set(Math.PI / 2, 0, Math.PI / 3); sl.add(crust);
    for (const [dx, dz] of [[0.06, 0.12], [-0.05, 0.18], [0.02, 0.24]]) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 8), toon('#d23a32')); pp.position.set(dx, 0.016, dz); sl.add(pp); }
  }
  box.userData.hit = { id: 'pizza', label: '披萨盒 · 开车压它，或从盖子那头钻进去把盖子顶翻' }; R.clickables.push(box);
  const baseH = () => PZ.H * (1 - 0.6 * pz.sq);
  const topB = () => Y0 + baseH();                          // 盒子顶面的绝对高度
  // 盖子上表面在 z 处的高度（盖子朝 -z 伸出去、绕折痕转 a）；不在盖子范围内返回 null
  const lidAt = (x, z) => {
    if (x < PZ.x - PZ.half || x > PZ.x + PZ.half) return null;
    const ca = Math.cos(pz.a), sa = Math.sin(pz.a);
    if (Math.abs(ca) < 0.08) return null;                       // 立着的盖子当它是薄片，不做地面
    const s = (PZ.hinge - z) / ca;
    if (s < 0 || s > PZ.lidL) return null;
    const h = topB();
    // 打开时：上表面 = 折痕线；合上时（a>π/2）：盖子翻过来压在盒子上，上表面在折痕线上方一层纸板厚
    const top = h + s * sa + (ca < 0 ? PZ.lidT * -ca : 0);
    const bot = top - PZ.lidT / Math.max(0.2, Math.abs(ca));
    return { top, bot, s };
  };
  const inBase = (x, z, m = 0) => x > PZ.x - PZ.half - m && x < PZ.x + PZ.half + m && z > PZ.z - PZ.half - m && z < PZ.z + PZ.half + m;

  // 车在盖子的哪一面：用车的中心点到盖子上表面所在平面的有向距离判断（≥0 在上面，<0 在底下）。一帧算一次，整车共用。
  F.lidAbove = (x, z, y) => {
    if (pz.a > Math.PI / 2) return true;
    return (y - topB()) * Math.cos(pz.a) + (z - PZ.hinge) * Math.sin(pz.a) >= -0.03;
  };
  // 盖子下表面在 z 处的高度（盖子打开时，从底下看），不在范围内返回 null
  const lidBottomAt = (x, z) => {
    if (x < PZ.x - PZ.half || x > PZ.x + PZ.half || pz.a > Math.PI / 2) return null;
    const ca = Math.cos(pz.a), sa = Math.sin(pz.a);
    if (ca < 0.02) return null;
    const sb = (PZ.hinge - z - PZ.lidT * sa) / ca;
    if (sb < 0 || sb > PZ.lidL) return null;
    return { bot: topB() + sb * sa - PZ.lidT * ca, s: sb };
  };
  // 车问：(x,z) 这里车脚下能踩的最高面（不超过 y+step），会不会被挡住，头顶盖子底面多高
  //   above：车在盖子上面那一侧（F.lidAbove）
  F.surface = (x, z, y, step, above = true) => {
    let h = 0, wall = false, ceil = Infinity;
    if (inBase(x, z)) {
      const t = topB();
      if (t - y > step) wall = true; else h = Math.max(h, t);
    }
    if (above) {
      const L = lidAt(x, z);
      if (L && L.top - y > -0.1) { if (L.top - y > step) wall = true; else h = Math.max(h, L.top); }
    } else {
      const B = lidBottomAt(x, z);
      if (B) ceil = B.bot;
    }
    return { h, wall, ceil };
  };
  // 车在盖子底下往前钻、车顶顶到了盖子：把盖子顶起来（越靠近折痕越难顶，顶到竖直就翻过去扣上）
  F.pushLid = (x, z, carTop, speed) => {
    if (pz.a > Math.PI / 2) return;
    const ca = Math.cos(pz.a);
    const s = Math.max(0.01, (PZ.hinge - z) / Math.max(0.05, ca));
    const r = (carTop + PZ.lidT - topB()) / s;
    const need = r >= 1 ? Math.PI / 2 + 0.05 : Math.asin(r);
    if (need > pz.a) {
      pz.av = Math.max(pz.av, (need - pz.a) * 25 + Math.abs(speed) * 2.5);
      pz.a = Math.min(need, Math.PI / 2 + 0.05);
      if (!pz.pushT || performance.now() - pz.pushT > 300) ev('cardboard', Math.min(1, Math.abs(speed))); pz.pushT = performance.now();
    }
  };
  // 车压在盒子或盖子上（每帧调用）：盒子慢慢被压扁，盖子被压下去
  F.carOn = (x, z, y, speed, dt) => {
    if (inBase(x, z, -0.06) && Math.abs(y - topB() - (pz.a > 2.8 ? PZ.lidT : 0)) < 0.03) {
      for (const sl of slices) if ((x - PZ.x - sl.position.x) ** 2 + (z - PZ.z - sl.position.z) ** 2 < 0.3 * 0.3) sl.userData.sq = Math.min(1, sl.userData.sq + dt * 8);   // 车轮压到哪片，哪片立刻扁下去
      const before = pz.sq; pz.sq = Math.min(1, pz.sq + dt * (0.35 + Math.abs(speed) * 0.5));
      for (const th of [0.02, 0.4, 0.8]) if (before < th && pz.sq >= th) ev('squash', 0.5 + th * 0.5);   // 只在压下去的那几下「噗」一声，不再滴滴答答
    }
    const L = lidAt(x, z);
    if (L && pz.a < Math.PI / 2 && Math.abs(y - L.top) < 0.04) {
      pz.av -= dt * 4 * (L.s / PZ.lidL);                       // 车的重量把盖子往下压
      pz.rest = Math.max(-0.06, pz.rest - dt * 0.12 * (L.s / PZ.lidL));  // 纸板被压出折痕，越压越平
    }
  };
  F.resetPizza = () => { for (const sl of slices) sl.userData.sq = 0; pz.sq = 0; pz.rest = 0.35; pz.closed = false; pz.av = 0; pz.a = 0.35; };
  F.clickPizza = () => {
    if (pz.sq > 0.25 || pz.closed) { F.resetPizza(); ev('cardboard', 0.6); return '换了个新的披萨盒'; }
    pz.av = 10; ev('cardboard', 0.8); return null;
  };
  // 物件挡板：盒子本身（扁东西可以从上面滑过去）
  const pizzaBlocks = (x, z, r) => inBase(x, z, r) && baseH() > 0.035;

  function updatePizza(dt, car) {
    // 盖子：没过竖直时，纸板的折痕像弹簧把它拉回 rest；过了竖直就靠重力倒向盒子扣上
    const acc = pz.a < Math.PI / 2 ? -26 * (pz.a - pz.rest) - 2.2 * pz.av : -16 * Math.cos(pz.a) - 0.6 * pz.av;
    pz.av += acc * dt;
    pz.a += pz.av * dt;
    const amin = -Math.asin(baseH() / PZ.lidL) - 0.005;
    if (pz.a < amin) { pz.a = amin; if (pz.av < -1.5) ev('slap', Math.min(1, -pz.av / 6)); pz.av = Math.max(0, -pz.av * 0.25); }
    if (pz.a > Math.PI) {
      if (pz.av > 1.2) ev('slap', Math.min(1, pz.av / 6));
      pz.a = Math.PI; pz.av = -Math.abs(pz.av) * 0.2; pz.closed = true;
    }
    // 盖子扣下来的时候车正好在盒子上：拍车一下，盖子弹回去
    if (car && pz.a > 2.2 && pz.av > 0 && inBase(car.x, car.z, 0.05) && car.Y < topB() + 0.1) {
      pz.a = 2.2; pz.av = -pz.av * 0.4; car.vy = Math.max(car.vy || 0, 1.2); car.air = true; ev('slap', 0.8);
    }
    pz.closed = pz.a > 3.0;
    const h = baseH();
    base.scale.y = h / PZ.H;
    hingeG.position.y = h; hingeG.rotation.x = pz.a;
    const shut = Math.max(0, Math.min(1, (pz.a - 2.3) / 0.6));     // 盖子快合上时把披萨压低，免得戳穿盖子
    for (const sl of slices) { const q = Math.max(pz.sq, sl.userData.sq); sl.scale.y = (1 - 0.8 * q) * (1 - 0.6 * shut); sl.position.y = h + 0.03 * sl.scale.y + 0.001; sl.scale.x = sl.scale.z = 1 + 0.12 * q; }   // 披萨底面贴着盒子底，不会陷进去
  }

  // ---------------- 物理
  const obstacleHit = (x, z, r) => {
    for (const o of obstacles) if (x > o[0] - r && x < o[1] + r && z > o[2] - r && z < o[3] + r) return o;
    return null;
  };
  const blockedFor = (p, x, z) => {
    const r = p.r * 0.8;
    if (x < -ROOMX + r || x > ROOMX - r || z < -ROOMZ + r || z > ROOMZ - r) return true;
    if (obstacleHit(x, z, r)) return true;
    if (p.kind !== 'flat' && p.y < 0.05 && pizzaBlocks(x, z, r)) return true;
    return false;
  };
  const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpM = new THREE.Matrix4();

  // 冲量：给物件一个速度变化（dvx, dvz），向上 dvy，绕竖轴的转速 dw
  function kick(p, dvx, dvz, dvy = 0, dw = 0) {
    p.vx += dvx; p.vz += dvz; p.vy += dvy; p.wy += dw; p.awake = true;
    const sp = Math.hypot(dvx, dvz);
    if (p.kind === 'tip' && sp > 0.55) {                       // 立着的罐子被撞倒：朝撞的方向倒下去
      p.kind = 'roll'; p.tipping = 0; p.yaw = Math.atan2(dvx, dvz) + (Math.random() - 0.5) * 1.2; p.h = 0.14; p.seg = 0.05;
      p.wy = 0; ev('clink', 1);
    }
    if (p.kind === 'dice' && sp > 0.15) p.tumble = Math.min(2.5, (p.tumble || 0) + sp * 1.4);
    if (p.glide && sp > 0.4) { p.vy = Math.max(p.vy, 0.9 + sp * 0.5); p.flying = true; }
    if (sp > 0.2) ev(p.snd, Math.min(1, sp / 2));
  }
  F.kick = kick;
  F.poke = (i) => {
    const p = props[i]; if (!p) return;
    const a = Math.random() * Math.PI * 2, s = p.kind === 'ball' ? 2.2 : 1.2;
    kick(p, Math.sin(a) * s, Math.cos(a) * s, p.kind === 'flat' ? 0.6 : 1.4, (Math.random() - 0.5) * 8);
  };

  // 形状：每样东西是一根「胶囊」——沿本地 z 的线段（半长 seg）加半径 r；圆的东西 seg = 0
  const near = (cx, cz, dx, dz, h, px, pz) => { const t = Math.max(-h, Math.min(h, (px - cx) * dx + (pz - cz) * dz)); return [cx + dx * t, cz + dz * t]; };
  const axis = (p) => [Math.sin(p.yaw), Math.cos(p.yaw)];
  // 两根胶囊最近的两点（迭代两次，够用）
  function contact(ax, az, adx, adz, ah, bx, bz, bdx, bdz, bh) {
    let pa = near(ax, az, adx, adz, ah, bx, bz), pb = near(bx, bz, bdx, bdz, bh, pa[0], pa[1]);
    pa = near(ax, az, adx, adz, ah, pb[0], pb[1]); pb = near(bx, bz, bdx, bdz, bh, pa[0], pa[1]);
    return [pa, pb];
  }
  // 在 (px,pz) 这一点给物件一个水平冲量 (jx,jz)：平移 + 绕竖轴转
  function impulseAt(p, px, pz, jx, jz, dvy = 0) {
    const rx = px - p.x, rz = pz - p.z, I = p.m * (p.seg * p.seg / 3 + p.r * p.r / 2 + 0.002);
    kick(p, jx / p.m, jz / p.m, dvy, (rz * jx - rx * jz) / I * 0.5);
  }

  // 车 vs 物件：车也是一根胶囊（沿车头方向）
  const CAR_R = 0.12, CAR_HALF = 0.11, CAR_M = 1;
  F.collideCar = (C, dt) => {
    const fx = Math.sin(C.h), fz = Math.cos(C.h);
    for (const p of props) {
      const rx = p.x - C.x, rz = p.z - C.z;
      if (rx * rx + rz * rz > 0.7 * 0.7) continue;
      const [ax, az] = axis(p);
      const [pc, pp] = contact(C.x, C.z, fx, fz, CAR_HALF, p.x, p.z, ax, az, p.seg);
      let nx = pp[0] - pc[0], nz = pp[1] - pc[1]; const d = Math.hypot(nx, nz), rr = CAR_R + p.r;
      if (d >= rr) continue;
      const pg = groundAt(p.x, p.z) + p.y;
      if (C.Y > pg + p.h - 0.015) continue;                    // 车从上面飞过去
      if (p.kind === 'flat') {                                 // 扁东西：车压过去，被轮子带着走
        const k = Math.min(1, dt * 7);
        p.vx += (C.vx * 0.85 - p.vx) * k; p.vz += (C.vz * 0.85 - p.vz) * k;
        p.wy += (C.yawR || 0) * k * 0.8 + (Math.random() - 0.5) * k * 2; p.awake = true;
        if (Math.hypot(C.vx, C.vz) > 0.4) ev(p.snd, 0.5);
        continue;
      }
      if (d < 1e-4) { nx = fx; nz = fz; } else { nx /= d; nz /= d; }
      const vrx = p.vx - C.vx, vrz = p.vz - C.vz, vn = vrx * nx + vrz * nz;
      // 先把物件挪出来（车重，主要挪物件）
      const over = rr - d, mp = p.m;
      const mx = p.x + nx * over * CAR_M / (CAR_M + mp), mz = p.z + nz * over * CAR_M / (CAR_M + mp);
      if (!blockedFor(p, mx, mz)) { p.x = mx; p.z = mz; }
      else { C.x -= nx * over * 0.6; C.z -= nz * over * 0.6; }
      if (vn >= 0) continue;
      const J = -(1 + p.e) * vn / (1 / CAR_M + 1 / mp);
      const tx = -nz, tz = nx, vt = vrx * tx + vrz * tz;
      const dv = J / mp, light = Math.max(0, 1 - mp / 0.6);
      const cx = pp[0] - nx * p.r, cz = pp[1] - nz * p.r;      // 接触点在物件表面
      impulseAt(p, cx, cz, nx * J - tx * vt * 0.2 * mp, nz * J - tz * vt * 0.2 * mp, dv > 0.7 ? dv * (0.12 + 0.35 * light) : 0);
      if (p.seg === 0) p.wy += -vt * 3 / Math.max(0.15, p.r * 4) * (0.6 + Math.random() * 0.8);
      C.vx -= nx * J / CAR_M; C.vz -= nz * J / CAR_M;
    }
  };

  // 物件 vs 物件（胶囊和胶囊）
  function collideProps() {
    for (let i = 0; i < props.length; i++) {
      const a = props[i]; if (a.kind === 'flat') continue;
      const [adx, adz] = axis(a);
      for (let j = i + 1; j < props.length; j++) {
        const b = props[j]; if (b.kind === 'flat' || (!a.awake && !b.awake)) continue;
        if ((b.x - a.x) ** 2 + (b.z - a.z) ** 2 > (a.r + b.r + a.seg + b.seg) ** 2) continue;
        if (Math.abs(a.y - b.y) > Math.max(a.h, b.h)) continue;
        const [bdx, bdz] = axis(b);
        const [pa, pb] = contact(a.x, a.z, adx, adz, a.seg, b.x, b.z, bdx, bdz, b.seg);
        let nx = pb[0] - pa[0], nz = pb[1] - pa[1]; const d = Math.hypot(nx, nz), rr = a.r + b.r;
        if (d >= rr) continue;
        if (d < 1e-5) { nx = 1; nz = 0; } else { nx /= d; nz /= d; }
        const over = rr - d, im = 1 / a.m + 1 / b.m;
        const ax = a.x - nx * over * (1 / a.m) / im, az = a.z - nz * over * (1 / a.m) / im;
        const bx = b.x + nx * over * (1 / b.m) / im, bz = b.z + nz * over * (1 / b.m) / im;
        if (!blockedFor(a, ax, az)) { a.x = ax; a.z = az; }
        if (!blockedFor(b, bx, bz)) { b.x = bx; b.z = bz; }
        const vn = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
        if (vn >= 0) continue;
        const J = -(1 + Math.min(a.e, b.e)) * vn / im;
        const cx = pa[0] + nx * a.r, cz = pa[1] + nz * a.r;
        impulseAt(a, cx, cz, -nx * J, -nz * J); impulseAt(b, cx, cz, nx * J, nz * J);
      }
    }
  }

  function stepProp(p, dt) {
    if (!p.awake) return;
    const air = p.y > 0.002 || p.vy > 0;
    // 地面摩擦
    if (!air) {
      if (p.kind === 'roll') {
        // 躺着的圆柱：沿着滚的方向（本地 x）阻力很小，沿着轴（本地 z）是滑动摩擦
        const ax = Math.cos(p.yaw), az = -Math.sin(p.yaw), bx = Math.sin(p.yaw), bz = Math.cos(p.yaw);
        let ur = p.vx * ax + p.vz * az, ua = p.vx * bx + p.vz * bz;
        ur *= Math.exp(-0.9 * dt); ua = Math.sign(ua) * Math.max(0, Math.abs(ua) - p.mu * G * dt);
        p.vx = ax * ur + bx * ua; p.vz = az * ur + bz * ua;
        if (p.spin) p.spin.rotation.y -= ur * dt / p.rr;
        p.wy *= Math.exp(-3 * dt);
      } else if (p.kind === 'ball') {
        p.vx *= Math.exp(-0.45 * dt); p.vz *= Math.exp(-0.45 * dt);
      } else {
        const sp = Math.hypot(p.vx, p.vz), ns = Math.max(0, sp - p.mu * G * dt);
        if (sp > 0) { p.vx *= ns / sp; p.vz *= ns / sp; }
        p.wy = Math.sign(p.wy) * Math.max(0, Math.abs(p.wy) - 22 * p.mu * dt);
      }
    } else {
      const k = p.flying ? 0.8 : 0.1; p.vx *= Math.exp(-k * dt); p.vz *= Math.exp(-k * dt);
    }
    // 竖直：跳起来、落地弹一下
    p.vy -= (p.flying ? 2.6 : G) * dt; p.y += p.vy * dt;
    if (p.y <= 0) {
      p.y = 0;
      if (p.vy < -0.6) { p.vy = -p.vy * (p.kind === 'ball' ? 0.6 : 0.25); ev(p.snd, Math.min(1, Math.abs(p.vy) / 1.5)); } else p.vy = 0;
      p.flying = false;
    }
    // 水平：撞墙和家具就反弹（本来就压在家具范围里的东西，允许它往外走）
    const nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
    if (blockedFor(p, nx, nz) && !blockedFor(p, p.x, p.z)) {
      const bx = blockedFor(p, nx, p.z), bz = blockedFor(p, p.x, nz), sp = Math.hypot(p.vx, p.vz);
      if (bx || !bz) p.vx = -p.vx * p.e; if (bz || !bx) p.vz = -p.vz * p.e;
      if (sp > 0.3) {
        ev(p.snd, Math.min(1, sp / 2));
        const o = obstacleHit(nx, nz, p.r * 0.8); if (o && o[4] && sp > 0.5) ev(o[4], Math.min(1, sp / 2));
      }
    } else { p.x = nx; p.z = nz; }
    p.yaw += p.wy * dt;
    // 球：按滚动转；骰子：翻跟头，慢下来以后摆正到某一面朝上
    if (p.kind === 'ball') {
      const sp = Math.hypot(p.vx, p.vz);
      if (sp > 1e-4) { tmpV.set(p.vz, 0, -p.vx).normalize(); tmpQ.setFromAxisAngle(tmpV, sp * dt / p.r); p.spin.quaternion.premultiply(tmpQ); }
    }
    if (p.kind === 'dice') {
      const sp = Math.hypot(p.vx, p.vz);
      if (p.tumble > 0 && sp > 0.05) {
        tmpV.set(p.vz, 0, -p.vx).normalize(); tmpQ.setFromAxisAngle(tmpV, sp * dt / (p.s * 0.45));
        p.q.premultiply(tmpQ); p.tumble -= dt;
        p.spin.position.y = p.s / 2 + Math.abs(Math.sin(p.q.x * 6 + p.q.z * 6)) * p.s * 0.2;
      } else {
        // 摆正：找最朝上的那个本地轴，转到正好朝上
        tmpM.makeRotationFromQuaternion(p.q); const e = tmpM.elements;
        const cols = [0, 1, 2].map(i => new THREE.Vector3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]));
        let ui = 0; for (let i = 1; i < 3; i++) if (Math.abs(cols[i].y) > Math.abs(cols[ui].y)) ui = i;
        const fi = (ui + 1) % 3, ti = (ui + 2) % 3;
        const nc = []; nc[ui] = new THREE.Vector3(0, Math.sign(cols[ui].y) || 1, 0);
        const f = cols[fi].clone(); f.y = 0; if (f.lengthSq() < 1e-6) f.set(1, 0, 0); nc[fi] = f.normalize();
        nc[ti] = new THREE.Vector3().crossVectors(nc[(ti + 1) % 3], nc[(ti + 2) % 3]);
        tmpM.makeBasis(nc[0], nc[1], nc[2]); tmpQ.setFromRotationMatrix(tmpM);
        p.q.slerp(tmpQ, Math.min(1, dt * 12));
        p.spin.position.y += (p.s / 2 - p.spin.position.y) * Math.min(1, dt * 12);
      }
      p.spin.quaternion.copy(p.q);
    }
    // 罐子倒下去的动画
    if (p.tipping !== undefined) {
      p.tipping = Math.min(1, p.tipping + dt * 4.5);
      const e = p.tipping * p.tipping; p.tilt = e * Math.PI / 2;
      if (p.tipping >= 1) delete p.tipping;
    }
    if (Math.hypot(p.vx, p.vz) < 0.02 && Math.abs(p.wy) < 0.05 && p.y === 0 && p.vy === 0 && p.tipping === undefined && !(p.kind === 'dice' && p.spin.position.y > p.s / 2 + 0.002) && !(p.kind === 'roll' && p.tilt < Math.PI / 2)) {
      p.vx = p.vz = p.wy = 0; if (!(p.kind === 'dice') || p.tumble <= 0) p.awake = false;
      if (p.kind === 'dice') p.tumble = 0;
    }
  }

  function place(p) {
    p.g.position.set(p.x, groundAt(p.x, p.z) + p.y, p.z); p.g.rotation.y = p.yaw;
    if (p.tg) {
      // 圆柱：tg 绕本地 x 倒下去（0 立着，π/2 躺着，轴沿本地 z），中心高度 = 半高·cos + 半径·sin
      const a = p.tilt, hl = p.len / 2;
      p.tg.rotation.x = a; p.tg.position.y = hl * Math.cos(a) + p.rr * Math.sin(a);
    }
  }
  F.update = (t, dt, car) => {
    dt = Math.min(dt, 1 / 30);
    const n = dt > 1 / 70 ? 2 : 1, h = dt / n;
    for (let k = 0; k < n; k++) { for (const p of props) stepProp(p, h); collideProps(); }
    for (const p of props) place(p);
    updatePizza(dt, car);
  };
  F.reset = () => { for (const p of props) { [p.x, p.z, p.yaw] = p.home; Object.assign(p, p.init); delete p.tipping; p.vx = p.vz = p.vy = p.wy = 0; p.y = 0; p.awake = false; if (p.q) { p.q.identity(); p.spin.quaternion.identity(); } } F.resetPizza(); };
  for (const p of props) place(p);
  return F;
}

// 车能直接开上去的薄东西：地毯（车压在上面，不会陷进去）
export function groundAt(x, z) {
  if ((x + 1.3) ** 2 + (z - 1.5) ** 2 < 0.7 * 0.7) return 0.04;        // 床边的红色圆地毯
  if (x > -1.2 && x < 2.4 && z > -1.85 && z < 0.75) return 0.05;       // 中间的大地毯（里层）
  if (x > -1.4 && x < 2.6 && z > -2.05 && z < 0.95) return 0.025;      // 大地毯外圈
  return 0;
}
