// 音箱上的卡带机 + 墙上的磁带架（6 盘磁带 = 歌单 6 首）。
// 点一盘磁带：它从架子上飞进卡带机（原来那盘飞回自己的格子），开始放这首。
// 没在放歌时点卡带机 = 开始放；正在放时点卡带机 = 下一首（点音箱 = 关掉，在 main.js 里）。
// 放歌时磁带的两个转轴在转、琴键式按键的「播放」键按下去、两条电平灯跟着低频跳。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { PAL, FB, toon, box, rbox, canvasTex } from './kit.js';

export const TAPE_COLORS = ['#e04e5b', '#ff8fb5', '#3fa39b', '#6cc3e8', '#7d62b8', '#ffc23f'];
const TW = 0.16, TH = 0.1, TD = 0.024;

function tapeMesh(i, color) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(rbox(TW, TH, TD, 0.012), toon(color)); g.add(shell);
  // 标签：白底 + 一条歌的颜色 + 中间的窗口和两个转轴孔
  const tex = canvasTex(32, 20, (c) => {
    c.fillStyle = '#f4efe4'; c.fillRect(2, 1, 28, 13);
    c.fillStyle = color; c.fillRect(2, 1, 28, 3);
    c.fillStyle = '#1d1a2f'; c.fillRect(4, 5, 8, 1); c.fillRect(4, 12, 6, 1); c.fillRect(22, 12, 6, 1);
    c.fillStyle = '#3b3a45'; c.fillRect(9, 7, 14, 5);
    c.fillStyle = '#7a6a5a'; c.fillRect(10, 8, 12, 3);
    c.fillStyle = color; c.fillRect(2, 15, 28, 4);
    c.fillStyle = '#1d1a2f'; c.fillRect(14, 16, 4, 2);
  });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(TW * 0.92, TH * 0.92), toon('#ffffff', { map: tex, unique: true }));
  lab.position.z = TD / 2 + 0.001; g.add(lab);
  // 两个转轴（白色小齿轮），放歌时转
  const hubs = [];
  for (const sx of [-1, 1]) {
    const h = new THREE.Group(); h.position.set(sx * 0.034, 0.0, TD / 2 + 0.002); h.rotation.x = Math.PI / 2; g.add(h);
    h.add(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 8), toon('#f4efe4')));
    for (let k = 0; k < 3; k++) { const tooth = new THREE.Mesh(box(0.004, 0.005, 0.016), toon('#3b3a45')); tooth.rotation.y = k * Math.PI / 3; h.add(tooth); }
    hubs.push(h);
  }
  g.userData.hubs = hubs;
  return g;
}

/** amp: 音箱的 FB（卡带机放在它顶上）；wallX: 右墙内侧 x；z: 音箱的 z */
export function buildTapes(scene, R, { ampPos, ry, wallX, tracks }) {
  const clickables = R.clickables;
  const hit = (o, id, label) => { o.userData.hit = { id, label }; clickables.push(o); };

  // ---------------- 卡带机：坐在音箱顶上，偏左一点
  // 卡带机放在音箱上方墙上的小搁板上（音箱本身不动）
  const dk = new FB().at(wallX - 0.18, 0, ampPos.z, ry);
  const X = -0.04, Y = 1.0, Zf = 0.16;   // 机身中心 x、底面高度、前脸 z
  dk.b(0.6, 0.03, 0.34, PAL.wood, X, Y - 0.03, -0.0, true);                   // 搁板
  dk.b(0.6, 0.01, 0.012, PAL.woodLight, X, Y - 0.025, 0.172, false);
  for (const sx of [-1, 1]) { const br = dk.b(0.025, 0.16, 0.025, PAL.woodDark, X + sx * 0.24, Y - 0.19, -0.06); br.rotation.x = 0.7; dk.b(0.025, 0.2, 0.02, PAL.woodDark, X + sx * 0.24, Y - 0.2, -0.16, false); }
  const BEIGE = '#d9d2c3';
  dk.rb(0.52, 0.17, 0.26, 0.025, BEIGE, X, Y, -0.03);                        // 机身（米白塑料），前脸在 z=0.10
  dk.b(0.245, 0.17, 0.06, BEIGE, X + 0.1375, Y, 0.13, false);                // 右半边前脸
  dk.b(0.045, 0.17, 0.06, BEIGE, X - 0.2375, Y, 0.13, false);                // 仓门左边
  dk.b(0.23, 0.032, 0.06, BEIGE, X - 0.1, Y, 0.13, false);                   // 仓门下沿
  dk.b(0.23, 0.018, 0.06, BEIGE, X - 0.1, Y + 0.152, 0.13, false);           // 仓门上沿
  dk.b(0.5, 0.02, 0.3, '#3b3a45', X, Y, 0, false);                           // 黑色底边
  dk.b(0.23, 0.12, 0.004, '#2a2933', X - 0.1, Y + 0.032, 0.103, false);      // 仓里黑色底板
  for (const [w, h, x, y] of [[0.24, 0.014, X - 0.1, Y + 0.018], [0.24, 0.014, X - 0.1, Y + 0.152], [0.014, 0.148, X - 0.215, Y + 0.018], [0.014, 0.148, X + 0.015, Y + 0.018]])
    dk.b(w, h, 0.012, PAL.chrome, x, y, Zf, false);                          // 仓门银框
  // 右半边：喇叭网 + 两条电平灯
  const grill = canvasTex(16, 12, (c) => { c.fillStyle = '#4a4855'; c.fillRect(0, 0, 16, 12); c.fillStyle = '#34323d'; for (let y = 1; y < 12; y += 2) for (let x = (y >> 1) % 2; x < 16; x += 2) c.fillRect(x, y, 1, 1); });
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.08), toon('#ffffff', { map: grill, unique: true })); gm.position.set(X + 0.13, Y + 0.1, Zf + 0.001); dk.add(gm, false);
  const vu = [];
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {
    const m = toon(k < 4 ? '#3a5a40' : k < 5 ? '#6a5a2a' : '#6a2a2a', { unique: true }); m.emissive = new THREE.Color(k < 4 ? '#7dff8a' : k < 5 ? '#ffd23f' : '#ff5a5a'); m.emissiveIntensity = 0;
    const led = new THREE.Mesh(box(0.02, 0.012, 0.01), m); led.position.set(X + 0.065 + k * 0.026, Y + 0.035 + r * 0.02, Zf + 0.003); dk.add(led, false);
    vu.push({ m, k, r });
  }
  // 顶上一排琴键式按键（倒带 / 播放 / 快进 / 停 / 暂停 / 录音），放歌时「播放」键是按下去的
  const keys = [];
  const keyCols = [PAL.chrome, PAL.chrome, PAL.chrome, PAL.chrome, PAL.chrome, PAL.red];
  for (let k = 0; k < 6; k++) { const key = dk.b(0.032, 0.022, 0.06, keyCols[k], X - 0.2 + k * 0.036, Y + 0.165, 0.1, false); keys.push(key); }
  const playKey = keys[1], playY = playKey.position.y;
  // 小提手
  dk.b(0.3, 0.018, 0.018, PAL.steel, X, Y + 0.26, -0.08, false);
  for (const sx of [-1, 1]) dk.b(0.018, 0.09, 0.018, PAL.steel, X + sx * 0.14, Y + 0.17, -0.08, false);
  hit(dk.g, 'deck', '卡带机 · 点一下放歌');
  scene.add(dk.g);
  const deckSlot = new THREE.Object3D(); deckSlot.position.set(X - 0.1, Y + 0.092, 0.13); dk.g.add(deckSlot);

  // ---------------- 墙上的磁带架：两层木条，各放 3 盘，往后靠一点
  const rk = new FB().at(wallX - 0.02, 1.38, ampPos.z - 0.02, ry);
  rk.rb(0.62, 0.46, 0.03, 0.012, PAL.woodDark, 0, 0, 0);
  for (const y of [0.03, 0.25]) { rk.b(0.6, 0.025, 0.09, PAL.wood, 0, y - 0.025, 0.045); rk.b(0.6, 0.03, 0.012, PAL.woodLight, 0, y - 0.01, 0.09, false); }
  rk.b(0.62, 0.018, 0.012, PAL.mustard, 0, 0.47, 0.012, false);
  scene.add(rk.g);
  const slots = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Object3D(); s.position.set(-0.19 + (i % 3) * 0.19, (i < 3 ? 0.25 : 0.03) + TH / 2 + 0.002, 0.045); s.rotation.x = -0.14; rk.g.add(s); slots.push(s);
  }

  // ---------------- 6 盘磁带（世界坐标里飞来飞去）
  scene.updateMatrixWorld(true);
  const tapes = tracks.map((tr, i) => {
    const m = tapeMesh(i, TAPE_COLORS[i % TAPE_COLORS.length]);
    slots[i].getWorldPosition(m.position); slots[i].getWorldQuaternion(m.quaternion);
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    hit(m, 'tape:' + i, `磁带 · ${tr.title} · 点一下放这首`);
    scene.add(m);
    return { m, i, fly: null };
  });

  let inDeck = -1;
  const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion();
  function flyTo(tp, target, delay = 0) {
    target.getWorldPosition(P1); target.getWorldQuaternion(Q1);
    tp.fly = { t: -delay, p0: tp.m.position.clone(), q0: tp.m.quaternion.clone(), p1: P1.clone(), q1: Q1.clone() };
  }
  const T = {
    get inDeck() { return inDeck; },
    // 让第 i 盘进卡带机（原来那盘回架子）
    show(i) {
      if (i === inDeck) return;
      if (inDeck >= 0) flyTo(tapes[inDeck], slots[inDeck]);
      if (i >= 0) flyTo(tapes[i], deckSlot, inDeck >= 0 ? 0.25 : 0);
      inDeck = i;
    },
    update(t, dt, playing, beat) {
      for (const tp of tapes) {
        const f = tp.fly; if (!f) continue;
        f.t += dt; const k = Math.min(1, Math.max(0, f.t / 0.75)); const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        tp.m.position.lerpVectors(f.p0, f.p1, e); tp.m.position.y += Math.sin(k * Math.PI) * 0.35;
        tp.m.quaternion.slerpQuaternions(f.q0, f.q1, e);
        if (k >= 1) tp.fly = null;
      }
      const cur = inDeck >= 0 ? tapes[inDeck] : null;
      if (cur && playing && !cur.fly) for (const h of cur.m.userData.hubs) h.rotation.y -= dt * 4.5;
      playKey.position.y += ((playing ? playY - 0.012 : playY) - playKey.position.y) * Math.min(1, dt * 20);
      for (const v of vu) { const lvl = playing ? (beat * 0.75 + 0.25 + Math.sin(t * (9 + v.r * 3)) * 0.12) * 6 : 0; v.m.emissiveIntensity = v.k < lvl ? 1.4 : 0; }
    }
  };
  return T;
}
