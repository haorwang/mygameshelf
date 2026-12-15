// 男孩草稿：三种新的头身比例（加上现在那版做对照），全都戴反戴的黄色棒球帽。原创形象，不照搬任何现成角色。
//   A 普通少年：5.5 头身，瘦高，宽大连帽卫衣 + 工装裤 + 大球鞋，脖子上挂耳机，表情淡定
//   B 卡通少年：4.5 头身，像动画电影里的小孩，蛋形脸、雀斑、插肩袖 T 恤 + 牛仔短裤 + 长筒袜，手脚偏大
//   C 公仔方头：3.5 头身，圆角方块脑袋，像搪胶小公仔，豆豆眼，没有鼻子，深蓝卫衣
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { toon, rbox, canvasTex } from './kit.js';

const CAP = '#ffd23f', CAPD = '#e8a92c', RED = '#e8505b';

function H() {
  const add = (p, m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const M = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, typeof c === 'string' ? toon(c) : c); m.position.set(x, y, z); return m; };
  const RB = (w, h, d, r) => rbox(w, h, d, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001), 3);
  const ball = (r, sx = 1, sy = 1, sz = 1, seg = 16) => { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)); g.scale(sx, sy, sz); return g; };
  const cyl = (r1, r2, h, seg = 12) => new THREE.CylinderGeometry(r1, r2, h, seg);
  return { add, M, RB, ball, cyl };
}

// 反戴棒球帽：r 头半径，帽檐朝后（-z），前额有一小撮头发从调节口翘出来
function backwardsCap(P, r, y, hair, { add, M, RB, ball }) {
  const g = new THREE.SphereGeometry(r * 1.06, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.5); g.scale(1.03, 0.74, 1.02);
  const cap = add(P, M(g, CAP, 0, y, -r * 0.03)); cap.rotation.x = 0.1;
  add(P, M(new THREE.TorusGeometry(r * 1.04, r * 0.07, 6, 30), CAPD, 0, y + r * 0.02, -r * 0.03).rotateX(Math.PI / 2 + 0.1), false);
  add(P, M(ball(r * 0.11, 1, 0.6, 1), RED, 0, y + r * 0.77, -r * 0.08), false);
  const brim = add(P, M(RB(r * 1.0, r * 0.09, r * 0.7, r * 0.04), CAPD, 0, y + r * 0.02, -r * 1.25)); brim.rotation.x = -0.2;
  const tuft = add(P, M(new THREE.ConeGeometry(r * 0.08, r * 0.4, 5), hair, 0.02, y + r * 0.85, r * 0.55)); tuft.rotation.x = 0.5;
}

function makeRig() {
  const g = { root: new THREE.Group(), hips: new THREE.Group(), upper: new THREE.Group(), head: new THREE.Group(), armL: new THREE.Group(), armR: new THREE.Group(), legL: new THREE.Group(), legR: new THREE.Group(), eyes: [] };
  g.root.add(g.hips, g.upper); return g;
}

// ---------------- A 普通少年
export function kidA() {
  const h = H(), { add, M, RB, ball, cyl } = h, g = makeRig();
  const C = { skin: '#f6c7a0', skinD: '#dda27b', hair: '#2a2228', hood: '#3fa39b', hoodD: '#2f857e', pants: '#b9a77e', pantsD: '#9c8b64', shoe: '#f4f0e6', shoeA: RED, sole: '#2a2933' };
  const hipY = 0.98;
  for (const [leg, sx] of [[g.legL, 1], [g.legR, -1]]) {
    leg.position.set(sx * 0.12, hipY, 0); g.hips.add(leg);
    add(leg, M(RB(0.19, 0.5, 0.21, 0.07), C.pants, 0, -0.25, 0));
    add(leg, M(RB(0.18, 0.42, 0.2, 0.07), C.pants, 0, -0.66, 0));
    add(leg, M(RB(0.08, 0.14, 0.04, 0.02), C.pantsD, sx * 0.1, -0.38, 0.02), false);    // 侧兜
    add(leg, M(RB(0.2, 0.06, 0.22, 0.02), C.pantsD, 0, -0.85, 0), false);
    add(leg, M(RB(0.2, 0.13, 0.34, 0.06), C.shoe, 0, -0.92, 0.05));
    add(leg, M(RB(0.21, 0.04, 0.36, 0.015), C.sole, 0, -0.98, 0.05), false);
    add(leg, M(RB(0.03, 0.05, 0.18, 0.01), C.shoeA, sx * 0.1, -0.92, 0.04), false);
  }
  add(g.hips, M(RB(0.42, 0.18, 0.26, 0.07), C.pants, 0, hipY + 0.02, 0));
  const ty = hipY + 0.05;
  add(g.upper, M(RB(0.5, 0.6, 0.3, 0.12), C.hood, 0, ty + 0.3, 0));                              // 宽大卫衣
  add(g.upper, M(RB(0.52, 0.07, 0.32, 0.03), C.hoodD, 0, ty + 0.02, 0), false);
  add(g.upper, M(RB(0.28, 0.13, 0.04, 0.02), C.hoodD, 0, ty + 0.2, 0.15), false);
  for (const dx of [-0.05, 0.05]) add(g.upper, M(RB(0.02, 0.16, 0.02, 0.008), '#fbf6ea', dx, ty + 0.5, 0.16), false);
  add(g.upper, M(ball(0.16, 1.2, 0.55, 0.8), C.hood, 0, ty + 0.6, -0.12));                         // 帽兜
  add(g.upper, M(cyl(0.055, 0.06, 0.1), C.skin, 0, ty + 0.64, 0));
  // 耳机挂在脖子上
  const hp = add(g.upper, M(new THREE.TorusGeometry(0.14, 0.022, 5, 16, Math.PI), '#2a2933', 0, ty + 0.6, 0.02), false); hp.rotation.set(Math.PI / 2 + 0.4, 0, Math.PI);
  for (const sx of [-1, 1]) add(g.upper, M(cyl(0.05, 0.05, 0.04, 10), RED, sx * 0.14, ty + 0.58, 0.06), false).rotation.z = Math.PI / 2;
  for (const [arm, sx] of [[g.armL, 1], [g.armR, -1]]) {
    arm.position.set(sx * 0.29, ty + 0.54, 0); g.upper.add(arm);
    add(arm, M(RB(0.15, 0.36, 0.16, 0.06), C.hood, 0, -0.17, 0));
    add(arm, M(RB(0.14, 0.3, 0.15, 0.06), C.hood, 0, -0.45, 0));
    add(arm, M(RB(0.15, 0.05, 0.16, 0.02), C.hoodD, 0, -0.6, 0), false);
    add(arm, M(ball(0.065, 1, 1.15, 0.8, 10), C.skin, 0, -0.68, 0));
  }
  const hy = ty + 0.86, r = 0.19; g.head.position.set(0, hy, 0); g.upper.add(g.head);
  add(g.head, M(ball(r, 0.95, 1.1, 1, 20), C.skin));
  add(g.head, M(ball(r * 0.6, 1.1, 0.5, 0.9, 12), C.skin, 0, -r * 0.55, r * 0.15));                 // 下巴
  for (const sx of [-1, 1]) add(g.head, M(ball(0.05, 0.5, 1, 0.8, 8), C.skin, sx * r * 0.95, -0.01, 0));
  add(g.head, M(ball(r * 1.02, 0.97, 0.9, 1, 18), C.hair, 0, 0.03, -0.03));
  for (const sx of [-1, 1]) add(g.head, M(RB(0.05, 0.12, 0.08, 0.02), C.hair, sx * r * 0.9, 0.0, 0.04));
  for (const [x, rz] of [[-0.08, 0.5], [0.0, 0.1], [0.08, -0.4]]) { const t = add(g.head, M(new THREE.ConeGeometry(0.035, 0.1, 5), C.hair, x, 0.06, r * 0.92)); t.rotation.set(Math.PI - 0.7, 0, rz); }
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.065, -0.005, r * 0.94); g.head.add(e);
    add(e, M(ball(0.02, 0.8, 1.2, 0.5, 8), '#1d1a26'), false); add(e, M(ball(0.006, 1, 1, 0.5, 4), '#ffffff', -sx * 0.006, 0.008, 0.008), false); g.eyes.push(e);
    const b = add(g.head, M(RB(0.06, 0.014, 0.02, 0.006), C.hair, sx * 0.07, 0.05, r * 0.95), false); b.rotation.z = sx * -0.1;
  }
  add(g.head, M(ball(0.022, 1, 0.9, 1, 8), C.skinD, 0, -0.05, r * 1.0), false);
  const m = add(g.head, M(new THREE.TorusGeometry(0.03, 0.006, 4, 10, Math.PI * 0.7), '#8c3a40', 0, -0.085, r * 0.93), false); m.rotation.z = Math.PI + Math.PI * 0.15;
  backwardsCap(g.head, r * 1.05, 0.04, C.hair, h);
  return g;
}

// ---------------- B 卡通少年
export function kidB() {
  const h = H(), { add, M, RB, ball, cyl } = h, g = makeRig();
  const C = { skin: '#ffcfa3', skinD: '#ee9f78', hair: '#6b3e26', white: '#fbf6ea', sleeve: RED, shorts: '#4a76b8', shortsD: '#3a5f96', sock: '#fbf6ea', shoe: '#ffd23f', sole: '#fbf6ea', frk: '#d9875e' };
  const hipY = 0.62;
  const sock = canvasTex(8, 8, gg => { gg.fillStyle = C.sock; gg.fillRect(0, 0, 8, 8); gg.fillStyle = RED; gg.fillRect(0, 0, 8, 2); gg.fillStyle = '#3fa39b'; gg.fillRect(0, 3, 8, 1); });
  for (const [leg, sx] of [[g.legL, 1], [g.legR, -1]]) {
    leg.position.set(sx * 0.12, hipY, 0); g.hips.add(leg);
    add(leg, M(RB(0.21, 0.2, 0.23, 0.08), C.shorts, 0, -0.07, 0));
    add(leg, M(RB(0.22, 0.04, 0.24, 0.015), C.shortsD, 0, -0.18, 0), false);
    add(leg, M(cyl(0.06, 0.055, 0.18), C.skin, 0, -0.28, 0));
    add(leg, M(cyl(0.065, 0.06, 0.16, 12), toon('#ffffff', { map: sock, unique: true }), 0, -0.42, 0));
    add(leg, M(RB(0.2, 0.14, 0.34, 0.07), C.shoe, 0, -0.53, 0.06));                        // 大鞋
    add(leg, M(RB(0.21, 0.04, 0.36, 0.015), C.sole, 0, -0.59, 0.06), false);
  }
  add(g.hips, M(RB(0.44, 0.2, 0.28, 0.09), C.shorts, 0, hipY + 0.02, 0));
  const ty = hipY + 0.06;
  add(g.upper, M(RB(0.46, 0.46, 0.3, 0.13), C.white, 0, ty + 0.23, 0));                          // 插肩袖 T 恤（白身红袖）
  add(g.upper, M(new THREE.TorusGeometry(0.09, 0.022, 5, 16), C.sleeve, 0, ty + 0.46, 0.0).rotateX(Math.PI / 2), false);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.03 : 0.07; i ? star.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : star.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  add(g.upper, M(new THREE.ShapeGeometry(star), RED, 0, ty + 0.25, 0.152), false);
  add(g.upper, M(cyl(0.06, 0.07, 0.08), C.skin, 0, ty + 0.5, 0));
  for (const [arm, sx] of [[g.armL, 1], [g.armR, -1]]) {
    arm.position.set(sx * 0.26, ty + 0.4, 0); g.upper.add(arm);
    add(arm, M(RB(0.15, 0.2, 0.16, 0.07), C.sleeve, 0, -0.07, 0));
    add(arm, M(cyl(0.05, 0.045, 0.2), C.skin, 0, -0.25, 0));
    add(arm, M(ball(0.075, 1, 1.1, 0.8, 10), C.skin, 0, -0.39, 0));                             // 偏大的手
  }
  const hy = ty + 0.72, r = 0.25; g.head.position.set(0, hy, 0); g.upper.add(g.head);
  add(g.head, M(ball(r, 1, 1.05, 1, 20), C.skin));
  for (const sx of [-1, 1]) add(g.head, M(ball(0.065, 0.5, 1, 0.8, 8), C.skin, sx * r * 1.0, -0.02, 0));
  add(g.head, M(ball(r * 1.03, 1, 0.86, 1, 18), C.hair, 0, 0.05, -0.05));
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.09, -0.015, r * 0.9); e.rotation.y = sx * 0.28; g.head.add(e);
    add(e, M(ball(0.052, 0.82, 1.08, 0.45, 14), '#ffffff'), false);
    add(e, M(ball(0.03, 0.9, 1.05, 0.5, 10), '#1d1a26', -sx * 0.006, -0.006, 0.02), false);
    add(e, M(ball(0.009, 1, 1, 0.5, 5), '#ffffff', -sx * 0.014, 0.01, 0.034), false); g.eyes.push(e);
    const b = add(g.head, M(RB(0.06, 0.016, 0.02, 0.007), C.hair, sx * 0.095, 0.075, r * 0.93), false); b.rotation.z = sx * -0.15;
    add(g.head, M(ball(0.04, 1.3, 0.75, 0.3, 8), '#ff9a8a', sx * 0.15, -0.085, r * 0.82), false);   // 腮红
    for (const [dx, dy] of [[0.0, 0.004], [0.03, -0.01]]) add(g.head, M(ball(0.006, 1, 1, 0.4, 4), C.frk, sx * (0.135 + dx), -0.05 + dy, r * 0.9), false);   // 两颗雀斑
  }
  add(g.head, M(ball(0.028, 1.1, 0.9, 1, 8), C.skinD, 0, -0.06, r * 1.0), false);
  const m = add(g.head, M(new THREE.TorusGeometry(0.04, 0.008, 4, 12, Math.PI * 0.7), '#8c3a40', 0, -0.1, r * 0.95), false); m.rotation.z = Math.PI + Math.PI * 0.15;
  backwardsCap(g.head, r * 1.04, 0.06, C.hair, h);
  return g;
}

// ---------------- C 公仔方头
export function kidC() {
  const h = H(), { add, M, RB, ball, cyl } = h, g = makeRig();
  const C = { skin: '#ffd4ad', hair: '#2a2228', hood: '#3d4f7a', hoodD: '#2e3c5e', pants: '#e2b54a', shoe: '#fbf6ea', sole: RED };
  const hipY = 0.38;
  for (const [leg, sx] of [[g.legL, 1], [g.legR, -1]]) {
    leg.position.set(sx * 0.12, hipY, 0); g.hips.add(leg);
    add(leg, M(RB(0.2, 0.26, 0.22, 0.08), C.pants, 0, -0.12, 0));
    add(leg, M(RB(0.22, 0.12, 0.3, 0.06), C.shoe, 0, -0.3, 0.04));
    add(leg, M(RB(0.23, 0.04, 0.32, 0.015), C.sole, 0, -0.35, 0.04), false);
  }
  const ty = hipY;
  add(g.upper, M(RB(0.5, 0.42, 0.36, 0.15), C.hood, 0, ty + 0.2, 0));
  add(g.upper, M(RB(0.3, 0.12, 0.04, 0.03), C.hoodD, 0, ty + 0.12, 0.18), false);
  for (const dx of [-0.06, 0.06]) add(g.upper, M(RB(0.025, 0.12, 0.025, 0.01), CAP, dx, ty + 0.33, 0.18), false);
  for (const [arm, sx] of [[g.armL, 1], [g.armR, -1]]) {
    arm.position.set(sx * 0.28, ty + 0.34, 0); g.upper.add(arm);
    add(arm, M(RB(0.14, 0.26, 0.15, 0.06), C.hood, 0, -0.11, 0));
    add(arm, M(ball(0.07, 1, 1, 0.9, 10), C.skin, 0, -0.27, 0));                                  // 圆手
  }
  const hy = ty + 0.68; g.head.position.set(0, hy, 0); g.upper.add(g.head);
  const hw = 0.6, hh = 0.54, hd = 0.54;
  add(g.head, M(RB(hw, hh, hd, 0.2), C.skin));                                                      // 圆角方块头
  add(g.head, M(RB(hw + 0.02, hh * 0.6, hd + 0.02, 0.2), C.hair, 0, hh * 0.22, -0.02));
  for (const sx of [-1, 1]) add(g.head, M(RB(0.06, 0.12, 0.1, 0.03), C.skin, sx * (hw / 2 + 0.01), -0.04, 0));
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.13, -0.05, hd / 2 + 0.002); g.head.add(e);
    add(e, M(ball(0.04, 0.85, 1.1, 0.35, 12), '#1d1a26'), false); add(e, M(ball(0.012, 1, 1, 0.4, 6), '#ffffff', -sx * 0.012, 0.016, 0.01), false); g.eyes.push(e);
    add(g.head, M(ball(0.045, 1.3, 0.7, 0.25, 8), '#ffa596', sx * 0.2, -0.13, hd / 2 - 0.005), false);
  }
  const m = add(g.head, M(new THREE.TorusGeometry(0.03, 0.007, 4, 10, Math.PI * 0.8), '#8c3a40', 0, -0.13, hd / 2 + 0.002), false); m.rotation.z = Math.PI + Math.PI * 0.1;
  backwardsCap(g.head, 0.32, hh * 0.22, C.hair, h);
  return g;
}

// 站着的待机动画：轻轻起伏、眨眼、偶尔挥手
export function animateKid(g, t, k) {
  g.blink = (g.blink ?? 2) - k; const shut = g.blink < 0.12; if (g.blink < 0) g.blink = 2.5 + Math.random() * 3;
  for (const e of g.eyes) e.scale.y = shut ? 0.12 : 1;
  g.upper.position.y = Math.round(Math.sin(t * 2.4) * 2) * 0.006;
  g.head.rotation.z = Math.sin(t * 1.1) * 0.04;
  g.armL.rotation.set(0, 0, -0.08); g.armR.rotation.set(0, 0, 0.08);
  if ((g.wave ?? 0) > 0) { g.wave -= k; g.armR.rotation.set(0, 0, 2.6 + Math.sin(t * 14) * 0.35); }
}
