// 地上的玩具：一辆遥控小汽车（点它就在地上乱开、撞到家具会弹开）和散落的乐器（电子琴、小军鼓、尤克里里、铃鼓），点了都会响。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { FB, toon, rbox, canvasTex, PAL } from './kit.js';

// 地上不能开过去的东西（世界坐标的 x/z 范围），跟 room.js 的布局对应
export const OBSTACLES = [
  [-3.45, -1.8, 0.3, 2.8],    // 床
  [-1.65, -0.95, 2.15, 2.8],  // 床头柜
  [-3.6, -2.72, -2.55, -1.05],// 书桌
  [-2.75, -1.85, -2.8, -1.85],// 椅子
  [-3.0, -1.9, -1.45, -0.55], // 画架
  [-1.95, -1.4, -0.95, -0.35],// 画架旁的凳子
  [-0.95, 0.95, -2.8, -2.12], // 游戏架
  [1.15, 2.75, -2.8, -1.85],  // 电视柜
  [0.4, 1.1, -0.98, -0.42],   // 游戏机
  [1.12, 2.38, -0.18, 1.1],   // 懒人沙发 + 男孩
  [0.48, 1.12, 0.62, 1.18],   // 小木箱
  [2.85, 3.6, -1.6, 0.75],    // 音箱、吉他、小冰箱
  [2.7, 3.5, 1.95, 2.65],     // 洗衣篮
  [2.62, 3.18, 0.88, 1.42],   // 篮球
  [1.95, 2.45, 2.0, 2.4],     // 哑铃
  [1.3, 2.2, 2.35, 2.8],      // 门边
  [-0.15, 0.75, 1.5, 2.0],    // 电子琴
  [2.1, 2.66, 1.34, 1.9],     // 小军鼓
  [-1.78, -1.0, -0.05, 0.72], // 尤克里里
  [1.7, 2.1, 1.55, 1.95]      // 铃鼓
];

export function buildToys(scene, R, click) {
  const add = (f) => { scene.add(f.g); return f; };
  R.toys = {};

  // ---------------- 遥控小汽车：红色小跑车，白条纹，黑轮子，天线
  const car = new FB().at(-0.85, 0, 1.05, 0.6);
  const body = new THREE.Group(); car.g.add(body);
  const cb = (w, h, d, r, c, x, y, z) => { const m = new THREE.Mesh(rbox(w, h, d, r, 2), toon(c)); m.position.set(x, y, z); m.castShadow = true; body.add(m); return m; };
  cb(0.42, 0.1, 0.24, 0.035, '#e04e5b', 0, 0.1, 0);
  cb(0.2, 0.08, 0.2, 0.03, '#e04e5b', -0.03, 0.18, 0);
  cb(0.12, 0.06, 0.205, 0.02, '#9fdcf0', 0.04, 0.18, 0);                     // 挡风玻璃
  cb(0.43, 0.025, 0.06, 0.01, '#fbf6ea', 0, 0.155, 0);                       // 白条纹
  cb(0.06, 0.03, 0.26, 0.01, '#2a2933', -0.22, 0.17, 0);                     // 尾翼
  for (const z of [-0.1, 0.1]) cb(0.03, 0.04, 0.02, 0.008, '#2a2933', -0.2, 0.135, z);
  for (const z of [-0.07, 0.07]) cb(0.02, 0.03, 0.04, 0.008, '#ffd23f', 0.215, 0.1, z);   // 车灯
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 4), toon('#2a2933')); ant.position.set(-0.15, 0.27, 0.08); body.add(ant);
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), toon('#ffd23f')); antTip.position.set(-0.15, 0.38, 0.08); body.add(antTip);
  const wheels = [];
  for (const [x, z] of [[0.13, 0.13], [0.13, -0.13], [-0.13, 0.13], [-0.13, -0.13]]) {
    const w = new THREE.Group(); w.position.set(x, 0.055, z); car.g.add(w);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12).rotateX(Math.PI / 2), toon('#2a2933')); tire.castShadow = true; w.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.052, 6).rotateX(Math.PI / 2), toon(PAL.chrome)); w.add(hub);
    wheels.push(w);
  }
  click(car, 'car', '遥控小汽车 · 点一下让它跑');
  add(car);
  // 遥控器丢在床边地上
  const rc = new FB().at(-1.4, 0, 1.45, -0.5);
  rc.rb(0.2, 0.05, 0.14, 0.02, '#3d4f7a', 0, 0, 0); rc.cyl(0.025, 0.02, '#e04e5b', -0.05, 0.05, 0, 8); rc.cyl(0.025, 0.02, '#ffd23f', 0.05, 0.05, 0, 8);
  rc.cyl(0.004, 0.16, '#2a2933', 0.08, 0.05, -0.05, 4).rotation.x = -0.4;
  click(rc, 'car', '遥控器 · 点一下让小汽车跑'); add(rc);

  const C = { pos: new THREE.Vector3(-0.85, 0, 1.05), h: 0.6, v: 0, vy: 0, y: 0, run: 0, spin: 0, roll: 0 };
  const R0 = 0.19;
  const blocked = (x, z) => {
    if (x < -3.6 + R0 || x > 3.6 - R0 || z < -2.8 + R0 || z > 2.8 - R0) return true;
    for (const [x0, x1, z0, z1] of OBSTACLES) if (x > x0 - R0 && x < x1 + R0 && z > z0 - R0 && z < z1 + R0) return true;
    return false;
  };
  R.toys.car = {
    go() { C.run = 7 + Math.random() * 3; if (C.v < 0.5) C.v = 0.6; C.h += (Math.random() - 0.5) * 1.2; },
    update(t, dt, bonk) {
      if (C.run > 0) { C.run -= dt; C.v = Math.min(2.3, C.v + dt * 3); C.h += Math.sin(t * 1.7) * dt * 1.4 + (Math.random() - 0.5) * dt * 1.5; }
      else C.v = Math.max(0, C.v - dt * 2.5);
      if (C.v > 0.01) {
        const nx = C.pos.x + Math.sin(C.h) * C.v * dt, nz = C.pos.z + Math.cos(C.h) * C.v * dt;
        if (blocked(nx, nz)) {
          // 撞上了：看是哪个方向挡住，反弹 + 随机拐一下 + 跳一下
          const bx = blocked(nx, C.pos.z), bz = blocked(C.pos.x, nz);
          let dx = Math.sin(C.h), dz = Math.cos(C.h);
          if (bx || !bz) dx = -dx; if (bz || !bx) dz = -dz;
          C.h = Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.9; C.vy = 1.1 + C.v * 0.3; C.spin = (Math.random() - 0.5) * 6; C.v *= 0.7;
          if (bonk) bonk();
        } else { C.pos.x = nx; C.pos.z = nz; }
      }
      C.vy -= 9 * dt; C.y = Math.max(0, C.y + C.vy * dt); if (C.y === 0) C.vy = 0;
      C.h += C.spin * dt; C.spin *= Math.pow(0.05, dt);
      car.g.position.set(C.pos.x, C.y, C.pos.z); car.g.rotation.y = C.h - Math.PI / 2;
      body.rotation.x = Math.sin(t * 30) * 0.02 * Math.min(1, C.v); body.rotation.z = C.y > 0 ? -0.25 : -C.v * 0.03;
      wheels.forEach(w => w.rotation.z -= C.v * dt / 0.055);
      ant.rotation.z = -C.v * 0.25 + Math.sin(t * 18) * 0.05 * C.v; antTip.position.x = -0.15 - Math.sin(ant.rotation.z) * 0.11; antTip.position.y = 0.27 + Math.cos(ant.rotation.z) * 0.11;
    }
  };

  // ---------------- 电子琴（扔在地上的一把小电子琴）
  const keysTex = canvasTex(64, 16, g => {
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 64, 16);
    g.fillStyle = '#b9b2a4'; for (let x = 0; x <= 64; x += 4) g.fillRect(x, 0, 1, 16);
    g.fillStyle = '#2a2933'; for (let i = 0; i < 16; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) g.fillRect(i * 4 + 3, 0, 2, 9);
  });
  const kb = new FB().at(0.3, 0, 1.75, 0.4);
  kb.rb(0.82, 0.07, 0.28, 0.025, '#3d4f7a', 0, 0, 0);
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.15), toon('#ffffff', { map: keysTex, unique: true })); keys.rotation.x = -Math.PI / 2; keys.position.set(0.04, 0.072, 0.05); kb.g.add(keys);
  for (const [x, c] of [[-0.34, '#e04e5b'], [-0.28, '#ffd23f'], [-0.22, '#3fa39b']]) kb.cyl(0.018, 0.012, c, x, 0.07, -0.08, 8);
  kb.rb(0.18, 0.01, 0.05, 0.004, '#9fd3c7', 0.2, 0.07, -0.085);   // 小屏幕
  click(kb, 'inst:keys', '电子琴 · 点一下弹一段'); add(kb);

  // ---------------- 小军鼓 + 两根鼓槌
  const dr = new FB().at(2.38, 0, 1.62, 0.3);
  dr.cyl(0.24, 0.2, '#e04e5b', 0, 0, 0, 18); dr.cyl(0.245, 0.025, PAL.chrome, 0, 0.19, 0, 18); dr.cyl(0.245, 0.025, PAL.chrome, 0, 0, 0, 18);
  const skin = dr.cyl(0.225, 0.012, '#fbf6ea', 0, 0.205, 0, 18);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; dr.b(0.015, 0.17, 0.015, PAL.chrome, Math.cos(a) * 0.245, 0.02, Math.sin(a) * 0.245, false); }
  const sticks = new THREE.Group(); sticks.position.set(0, 0.23, 0); dr.g.add(sticks);
  for (const [rz, ry] of [[0.08, 0.5], [-0.05, -0.6]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.42, 6).rotateZ(Math.PI / 2), toon('#d9a066')); s.rotation.set(0, ry, rz); s.castShadow = true; sticks.add(s); }
  click(dr, 'inst:drum', '小军鼓 · 点一下打一段'); add(dr);

  // ---------------- 尤克里里（平放在地上）
  const uk = new FB().at(-1.25, 0, 0.12, -2.2);
  const ukb = new THREE.Group(); ukb.position.y = 0.045; uk.g.add(ukb);
  for (const [x, r] of [[0, 0.16], [0.2, 0.125]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 18), toon('#d9a066')); m.position.x = x; m.castShadow = true; ukb.add(m); }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), toon('#3b2a20')); hole.rotation.x = -Math.PI / 2; hole.position.set(0.14, 0.041, 0); ukb.add(hole);
  const bridge = new THREE.Mesh(rbox(0.03, 0.015, 0.1, 0.005, 1), toon('#6e4a32')); bridge.position.set(-0.05, 0.045, 0); ukb.add(bridge);
  const neckU = new THREE.Mesh(rbox(0.42, 0.03, 0.06, 0.01, 1), toon('#6e4a32')); neckU.position.set(0.45, 0.02, 0); ukb.add(neckU);
  const headU = new THREE.Mesh(rbox(0.12, 0.03, 0.08, 0.015, 1), toon('#3fa39b')); headU.position.set(0.7, 0.02, 0); ukb.add(headU);
  for (const z of [-0.018, -0.006, 0.006, 0.018]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.003, 0.003), toon('#fbf6ea')); st.position.set(0.3, 0.05, z); ukb.add(st); }
  click(uk, 'inst:uke', '尤克里里 · 点一下扫个弦'); add(uk);

  // ---------------- 铃鼓
  const tb = new FB().at(1.9, 0, 1.75, 0.0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 20).rotateX(Math.PI / 2), toon('#ffd23f')); ring.position.y = 0.03; ring.castShadow = true; tb.g.add(ring);
  const tskin = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), toon('#fbf6ea')); tskin.rotation.x = -Math.PI / 2; tskin.position.y = 0.05; tb.g.add(tskin);
  const jingles = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const j = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 8), toon(PAL.chrome)); j.position.set(Math.cos(a) * 0.155, 0.035, Math.sin(a) * 0.155); j.rotation.z = Math.PI / 2; j.rotation.y = -a; tb.g.add(j); jingles.push(j); }
  click(tb, 'inst:tamb', '铃鼓 · 点一下摇一摇'); add(tb);

  // 被点到时的小动画：鼓面一颤、鼓槌跳起来、铃鼓抖、琴键亮
  const bounce = { keys: 0, drum: 0, uke: 0, tamb: 0, guitar: 0 };
  R.toys.hit = (k) => { bounce[k] = 1; };
  R.toys.update = (t, dt) => {
    for (const k in bounce) bounce[k] = Math.max(0, bounce[k] - dt * 0.9);
    skin.scale.y = 1 + Math.sin(t * 60) * 3 * bounce.drum; sticks.position.y = 0.23 + Math.abs(Math.sin(t * 25)) * 0.12 * bounce.drum; sticks.rotation.y = Math.sin(t * 25) * 0.3 * bounce.drum;
    tb.g.rotation.z = Math.sin(t * 40) * 0.12 * bounce.tamb; tb.g.position.y = Math.abs(Math.sin(t * 20)) * 0.05 * bounce.tamb; jingles.forEach((j, i) => j.rotation.x = Math.sin(t * 50 + i) * bounce.tamb);
    ukb.position.y = 0.045 + Math.abs(Math.sin(t * 30)) * 0.02 * bounce.uke;
    keys.material.emissive.set('#ffd23f'); keys.material.emissiveIntensity = (Math.sin(t * 16) * 0.5 + 0.5) * 0.6 * bounce.keys;
  };
}
