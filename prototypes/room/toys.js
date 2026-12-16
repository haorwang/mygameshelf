// 地上的玩具：一辆遥控小汽车（点它就在地上乱开、撞到家具会弹开）和散落的乐器（电子琴、小军鼓、尤克里里、铃鼓），点了都会响。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { FB, toon, rbox, canvasTex, PAL } from './kit.js';
import { buildBuggy, BUGGY } from './cgta-buggy.js';
import { groundAt } from './floor.js';

// 地上不能开过去的东西（世界坐标的 x/z 范围），跟 room.js 的布局对应。
// 第 5 项是撞上去时的反应（乐器会响、男孩会回头）。地上的杂物和披萨盒不在这里，它们在 floor.js 里，能被撞动。
export const OBSTACLES = [
  [-3.45, -1.8, 0.3, 2.8],    // 床
  [-1.65, -0.95, 2.15, 2.8],  // 床头柜
  [-3.6, -2.72, -2.55, -1.05],// 书桌
  [-2.7, -1.7, -2.35, -1.35],// 椅子（12-16 从窗台前拉出来了）
  [-3.4, -2.3, -0.9, 0.0], // 画架（12-16 挪到 x -2.85, z -0.3，让开书桌和小猫）
  [-2.35, -1.8, -0.4, 0.2],// 画架旁的凳子
  [-0.95, 0.95, -2.8, -2.12], // 游戏架
  [1.15, 2.75, -2.8, -1.85],  // 电视柜
  [0.4, 1.1, -0.98, -0.42],   // 游戏机
  [1.12, 2.38, -0.18, 1.1, 'boy'],   // 懒人沙发 + 男孩
  [0.48, 1.12, 0.62, 1.18],   // 小木箱
  [2.85, 3.6, -1.6, 0.75],    // 音箱、吉他、小冰箱
  [2.7, 3.5, 1.95, 2.65],     // 洗衣篮
  [1.95, 2.45, 2.0, 2.4],     // 哑铃
  [1.3, 2.2, 2.35, 2.8],      // 门边
  [-0.15, 0.75, 1.5, 2.0, 'inst:keys'],  // 电子琴
  [2.1, 2.66, 1.34, 1.9, 'inst:drum'],   // 小军鼓
  [-1.78, -1.0, -0.05, 0.72, 'inst:uke'],// 尤克里里
  [1.7, 2.1, 1.55, 1.95, 'inst:tamb']    // 铃鼓
];

export function buildToys(scene, R, click) {
  const add = (f) => { scene.add(f.g); return f; };
  R.toys = {};

  // ---------------- 遥控车：车身直接用 cartoongta 的沙滩车（缩成 1:7 左右的玩具大小），玩家可以自己开
  const S = 0.135, WR = BUGGY.wheelRadius * S, WB = (BUGGY.wheelFrontZ - BUGGY.wheelRearZ) * S;
  const bug = buildBuggy('#e04e5b');
  const car = new FB().at(-0.85, 0, 1.05, 0); car.g.add(bug.root); bug.root.scale.setScalar(S);
  bug.root.traverse(m => { if (m.isMesh) m.castShadow = true; });
  // 车顶的电源指示灯（用户 12-15）：遥控车打开了就亮绿灯，可以开；关了是暗的。刚打开时闪两下
  const ledOff = new THREE.Color('#33463b'), ledOn = new THREE.Color('#5dff8a');
  const ledMat = new THREE.MeshBasicMaterial({ color: ledOff });
  { const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.1, 10), toon('#2a2933')); base.position.set(0.42, 1.17, -0.5); bug.body.add(base);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), ledMat); led.position.set(0.42, 1.21, -0.5); led.scale.y = 1.2; bug.body.add(led); }
  let ledT = 0;
  click(car, 'car', '遥控车 · 点一下自己开');
  add(car);
  // 遥控器丢在床边地上（它也是能被车撞走的物件）
  const rc = R.floor.addRemote();
  click({ g: rc.g }, 'car', '遥控器 · 拿起来开车');

  // 街机手感：油门 / 倒车 / 转向 / 手刹漂移，撞家具会弹开、跳一下
  const F = R.floor;
  const C = { x: -0.85, z: 1.05, h: 0.6, vx: 0, vz: 0, Y: 0, vy: 0, air: false, vyG: 0, dY: 0, pitch: 0, steer: 0, spin: 0, fwd: 0, yawR: 0, acc: 0, roll: 0, rollV: 0 };
  const R0 = 0.17, CAR_H = 0.2, NOSE = 0.17;
  car.g.rotation.order = 'YXZ';
  const blockedBy = (x, z) => {
    if (x < -3.6 + R0 || x > 3.6 - R0 || z < -2.8 + R0 || z > 2.8 - R0) return [];
    for (const o of OBSTACLES) if (x > o[0] - R0 && x < o[1] + R0 && z > o[2] - R0 && z < o[3] + R0) return o;
    return null;
  };
  const blocked = (x, z) => !!blockedBy(x, z);
  // 脚下：地毯和披萨盒（盒子、盖子）里最高、又迈得上去的那一面
  let above = true;
  const gnd = (x, z, y, step) => { const s = F.surface(x, z, y, step, above); return { h: Math.max(groundAt(x, z), s.h), wall: s.wall, ceil: s.ceil }; };
  const IN = { thr: 0, steer: 0, hb: false };
  let auto = 0;
  const reactT = {};
  R.toys.car = {
    driving: false, input: IN, blocked, _C: C,
    get pos() { return new THREE.Vector3(C.x, C.Y, C.z); }, get heading() { return C.h; }, get speed() { return C.fwd; },
    start() { this.driving = true; auto = 0; ledT = 0; }, stop() { this.driving = false; IN.thr = IN.steer = 0; IN.hb = false; },
    go() { auto = 6; },   // 没人开的时候自己乱开一会儿
    update(t, dt, bonk) {
      dt = Math.min(dt, 1 / 30);
      let thr = IN.thr, st = IN.steer, hb = IN.hb;
      if (!this.driving && auto > 0) { auto -= dt; thr = 0.8; st = Math.sin(t * 1.3) * 0.8; }
      const fx = Math.sin(C.h), fz = Math.cos(C.h);
      let fwd = C.vx * fx + C.vz * fz; let lx = C.vx - fx * fwd, lz = C.vz - fz * fwd;
      const air = C.air, f0 = fwd;
      if (!air) {
        if (thr > 0) fwd = fwd < -0.05 ? fwd + 6 * dt : Math.min(2.6, fwd + thr * 3.2 * dt);
        else if (thr < 0) fwd = fwd > 0.05 ? fwd - 6 * dt : Math.max(-1.1, fwd + thr * 2.2 * dt);
        else fwd *= Math.exp(-1.4 * dt);
        if (hb) fwd *= Math.exp(-1.6 * dt);
      }
      C.acc += ((fwd - f0) / Math.max(dt, 1e-3) - C.acc) * 0.2;
      C.steer += (st * BUGGY.maxSteer - C.steer) * Math.min(1, dt * 9);
      let yaw = air ? 0 : fwd * Math.tan(C.steer) / WB; yaw = Math.max(-3.6, Math.min(3.6, yaw)) * (hb ? 1.5 : 1);
      C.h += (yaw + C.spin) * dt; C.spin *= Math.pow(0.04, dt); C.yawR = yaw;
      const g = Math.exp(-(air ? 0.3 : hb ? 1.8 : 13) * dt); lx *= g; lz *= g;
      const nfx = Math.sin(C.h), nfz = Math.cos(C.h);
      C.vx = nfx * fwd + lx; C.vz = nfz * fwd + lz;
      // 水平：家具、墙、迈不上去的台阶都算挡住；车头顶到盖子底面就把盖子顶起来
      const step = Math.abs(fwd) > 1.4 ? 0.13 : 0.075;
      above = F.lidAbove(C.x, C.z, C.Y);
      const dir = Math.sign(fwd || 1);
      const solid = (x, z) => blocked(x, z) || gnd(x, z, C.Y, step).wall || gnd(x + nfx * NOSE * dir, z + nfz * NOSE * dir, C.Y, step).wall;
      const nx = C.x + C.vx * dt, nz = C.z + C.vz * dt;
      if (solid(nx, nz) && !solid(C.x, C.z)) {
        const bx = solid(nx, C.z), bz = solid(C.x, nz), sp = Math.hypot(C.vx, C.vz);
        if (bx || !bz) C.vx = -C.vx * 0.45; if (bz || !bx) C.vz = -C.vz * 0.45;
        if (sp > 0.5) { C.vy = 0.5 + sp * 0.35; C.air = true; C.spin = (Math.random() - 0.5) * 5 * Math.min(1, sp / 2); if (bonk) bonk(); }
        const o = blockedBy(nx, nz);
        if (o && o[4] && sp > 0.35 && !(reactT[o[4]] > t)) { reactT[o[4]] = t + 0.6; F.emit(o[4], Math.min(1, sp / 2)); }
      } else { C.x = nx; C.z = nz; }
      const nose = gnd(C.x + nfx * NOSE * dir, C.z + nfz * NOSE * dir, C.Y, step), mid = gnd(C.x, C.z, C.Y, step);
      const ceil = Math.min(nose.ceil, mid.ceil);
      if (C.Y + CAR_H > ceil) { F.pushLid(C.x + nfx * NOSE * dir, C.z + nfz * NOSE * dir, C.Y + CAR_H, C.fwd); C.vx *= Math.exp(-3 * dt); C.vz *= Math.exp(-3 * dt); }
      // 竖直：贴着地面走；地面突然没了（冲出盖子的尽头）就带着上坡的速度飞出去
      const gh = mid.h;
      if (!C.air) {
        if (gh < C.Y - 0.02) { C.air = true; C.vy = Math.max(0, C.vyG) * 1.7; }
        else { C.vyG = C.vyG * 0.5 + 0.5 * (gh - C.Y) / dt; C.Y = gh; }
      }
      if (C.air) {
        C.vy -= 9 * dt; C.Y += C.vy * dt;
        if (C.Y <= gh) {
          C.Y = gh;
          if (C.vy < -1.2) { C.vy = -C.vy * 0.28; if (bonk && C.vy > 0.5) bonk(); } else { C.vy = 0; C.air = false; C.vyG = 0; }
        }
      }
      C.fwd = C.vx * nfx + C.vz * nfz;
      F.collideCar(C, dt);
      if (!C.air) F.carOn(C.x, C.z, C.Y, C.fwd, dt);
      // 车身前后倾：前后轮下面的地面高度差；在空中慢慢低头
      if (!C.air) {
        const hf = gnd(C.x + nfx * WB / 2, C.z + nfz * WB / 2, C.Y + 0.03, step).h, hb2 = gnd(C.x - nfx * WB / 2, C.z - nfz * WB / 2, C.Y + 0.03, step).h;
        const pt = Math.max(-0.6, Math.min(0.6, Math.atan2(hf - hb2, WB)));
        C.pitch += (pt - C.pitch) * Math.min(1, dt * 16);
      } else C.pitch += (-0.25 - C.pitch) * Math.min(1, dt * 1.2);
      C.dY += (C.Y - C.dY) * (C.air || C.Y < C.dY ? 1 : Math.min(1, dt * 25));    // 上地毯那种小台阶平滑一点
      car.g.position.set(C.x, C.dY + WR, C.z); car.g.rotation.set(-C.pitch, C.h, 0);
      // 侧倾（用户 12-15：要符合物理）：转弯时离心力把车身往弯道外侧压。横向加速度 = 车速 × 转向角速度，
      // 用一个带一点回弹的弹簧跟上去，松开方向会晃一下回正。左转（yaw>0）车身往右倒 = rotation.z 为正。
      { const rollT = Math.max(-0.2, Math.min(0.2, C.yawR * C.fwd * 0.08)) * (C.air ? 0 : 1);
        C.rollV += ((rollT - C.roll) * 90 - C.rollV * 9) * dt; C.roll += C.rollV * dt; }
      bug.body.rotation.z = C.roll + (C.air ? 0.1 : 0);
      bug.body.rotation.x = Math.max(-0.08, Math.min(0.08, -C.acc * 0.012));
      for (const w of bug.wheels) { w.spin.rotation.x += C.fwd * dt / WR; if (w.front) w.g.rotation.y = C.steer; }
      bug.tail.emissiveIntensity = (thr < 0 && C.fwd > 0.05) || hb ? 1.2 : 0;
      bug.reverse.emissiveIntensity = C.fwd < -0.05 ? 0.9 : 0;
      for (const gl of bug.glows) { gl.mat.emissive.copy(gl.color); gl.mat.emissiveIntensity = this.driving ? gl.strength * 0.7 : 0; }
      ledT += dt; ledMat.color.copy(this.driving && (ledT > 0.7 || Math.floor(ledT * 6) % 2 === 0) ? ledOn : ledOff);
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
