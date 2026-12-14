// 男孩 v4：照草图里推荐的「合体版」重做——圆滚滚的大头、Q 版比例（头比身子大）、反戴的黄色棒球帽、
// 从帽子开口翘出来的一撮呆毛、大眼睛带高光、红脸蛋、鼻梁上一块创可贴、红色帽衫。原创形象，不照搬任何现成角色。
// 他背对床上的镜头打游戏，所以背影也要可爱（帽檐朝后、帽兜、呆毛），并且隔一会儿会扭过身来看你、冲你挥手。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { toon, rbox, PAL } from './kit.js';
import { gamepad } from './room.js';

const C = {
  skin: '#ffc9a0', blush: '#ff8f8f', hair: '#4a2f24', cap: '#ffd23f', capDark: '#e8a92c', hoodie: '#e8505b', hoodieDark: '#c23a4a',
  pants: '#3d5c8f', sock: '#f4efe4', shoe: '#f8f5ee', shoeRed: '#e8505b', eye: '#1b1a26', white: '#ffffff', mouth: '#9c3b3b', tongue: '#ff8f8f', band: '#f0d6b0'
};

export class Boy {
  constructor() {
    this.root = new THREE.Group();
    this.hips = new THREE.Group(); this.upper = new THREE.Group(); this.head = new THREE.Group();
    this.armL = new THREE.Group(); this.armR = new THREE.Group(); this.legL = new THREE.Group(); this.legR = new THREE.Group();
    this.root.add(this.hips, this.upper);
    this.mode = 'idle'; this.wave = 3.2; this.look = 1; this.lookT = 3.2; this.ac = 0; this.blinkT = 2; this.twist = 0; this.hy = 0;
    this.build();
  }
  build() {
    const add = (p, m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
    const M = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, typeof c === 'string' ? toon(c) : c); m.position.set(x, y, z); return m; };
    const RB = (w, h, d, r) => rbox(w, h, d, r, 3);
    const ball = (r, sx = 1, sy = 1, sz = 1, seg = 16) => { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)); g.scale(sx, sy, sz); return g; };
    const hipY = 0.6;

    // ---- 腿：坐在懒人沙发上，短短的腿伸向前，大球鞋
    for (const [leg, sx] of [[this.legL, 1], [this.legR, -1]]) {
      leg.position.set(sx * 0.15, hipY, 0); this.hips.add(leg);
      add(leg, M(RB(0.24, 0.36, 0.26, 0.09), C.pants, 0, -0.17, 0));
      add(leg, M(RB(0.21, 0.08, 0.23, 0.04), C.sock, 0, -0.38, 0));
      add(leg, M(RB(0.27, 0.15, 0.4, 0.07), C.shoe, 0, -0.47, 0.07));     // 鞋头圆滚滚
      add(leg, M(RB(0.28, 0.05, 0.42, 0.02), C.shoeRed, 0, -0.535, 0.07), false);
      add(leg, M(RB(0.05, 0.06, 0.16, 0.02), C.shoeRed, sx * 0.13, -0.46, 0.03), false);
    }
    add(this.hips, M(RB(0.52, 0.2, 0.34, 0.09), C.pants, 0, hipY + 0.02, 0));

    // ---- 上身：圆胖的帽衫，袋鼠兜，黄色抽绳，背后鼓起来的帽兜
    const ty = hipY + 0.05;
    add(this.upper, M(ball(0.34, 1, 0.95, 0.78), C.hoodie, 0, ty + 0.25, 0));
    add(this.upper, M(RB(0.6, 0.09, 0.46, 0.04), C.hoodieDark, 0, ty + 0.02, 0), false);
    add(this.upper, M(RB(0.32, 0.14, 0.06, 0.03), C.hoodieDark, 0, ty + 0.15, 0.25), false);
    for (const dx of [-0.07, 0.07]) {
      add(this.upper, M(RB(0.028, 0.16, 0.028, 0.012), C.cap, dx, ty + 0.38, 0.27), false);
      add(this.upper, M(ball(0.025), C.cap, dx, ty + 0.3, 0.275), false);
    }
    add(this.upper, M(ball(0.25, 1.15, 0.6, 0.7), C.hoodie, 0, ty + 0.5, -0.2));      // 帽兜
    add(this.upper, M(ball(0.17, 1.1, 0.45, 0.5), C.hoodieDark, 0, ty + 0.52, -0.25), false);
    add(this.upper, M(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 10), C.skin, 0, ty + 0.56, 0.0));
    // 胸前的小徽章（工作室的小手柄）
    add(this.upper, M(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), C.cap, -0.13, ty + 0.36, 0.27).rotateX(Math.PI / 2), false);

    // ---- 手臂：短胖，袖口卷起
    for (const [arm, sx] of [[this.armL, 1], [this.armR, -1]]) {
      arm.position.set(sx * 0.33, ty + 0.45, 0); this.upper.add(arm);
      add(arm, M(RB(0.17, 0.34, 0.18, 0.08), C.hoodie, 0, -0.14, 0));
      add(arm, M(RB(0.19, 0.07, 0.2, 0.03), C.hoodieDark, 0, -0.32, 0));
      add(arm, M(ball(0.085, 1, 1, 1, 10), C.skin, 0, -0.4, 0.01));
    }

    // ---- 头：大、圆，脸在 +z
    const hy = ty + 0.56 + 0.44; this.head.position.set(0, hy, 0); this.upper.add(this.head);
    const H = new THREE.Group(); this.head.add(H); this.headTilt = H;
    add(H, M(ball(0.5, 1.06, 0.96, 1, 20), C.skin));
    for (const sx of [-1, 1]) add(H, M(ball(0.1, 0.6, 1, 0.9, 10), C.skin, sx * 0.52, -0.04, 0.0));   // 耳朵
    // 头发：后脑勺和两鬓（帽子下面露出来），前面的刘海从帽子开口里出来
    add(H, M(ball(0.51, 1.06, 0.82, 0.98, 20), C.hair, 0, 0.06, -0.06));
    for (const sx of [-1, 1]) add(H, M(RB(0.1, 0.24, 0.16, 0.05), C.hair, sx * 0.47, 0.02, 0.12));
    const bang = (x, y, z, rz, s) => { const g = new THREE.ConeGeometry(0.09 * s, 0.24 * s, 6); const m = add(H, M(g, C.hair, x, y, z)); m.rotation.set(Math.PI - 0.5, 0, rz); return m; };
    bang(-0.2, 0.1, 0.44, 0.25, 1); bang(-0.04, 0.11, 0.47, -0.05, 1.15); bang(0.13, 0.1, 0.45, -0.3, 1); bang(0.29, 0.08, 0.38, -0.5, 0.8);
    // 反戴的棒球帽：帽顶 + 朝后的帽檐 + 前额那块调节口
    const capG = new THREE.SphereGeometry(0.53, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5); capG.scale(1.04, 0.74, 1);
    this.cap = add(H, M(capG, C.cap, 0, 0.1, -0.02)); this.cap.rotation.x = 0.12;
    add(H, M(new THREE.TorusGeometry(0.5, 0.035, 6, 28), C.capDark, 0, 0.12, -0.02).rotateX(Math.PI / 2 + 0.12), false);
    add(H, M(ball(0.06, 1, 0.6, 1), C.capDark, 0, 0.5, -0.06), false);                // 帽顶的扣子
    const brim = add(H, M(RB(0.5, 0.045, 0.34, 0.02), C.capDark, 0, 0.11, -0.62)); brim.rotation.x = -0.18;
    add(H, M(RB(0.2, 0.09, 0.05, 0.02), C.hair, 0, 0.2, 0.5), false);                     // 调节口里露出的头发
    // 呆毛：从调节口翘出来的一撮，两段弯曲
    this.ahoge = new THREE.Group(); this.ahoge.position.set(0.02, 0.27, 0.44); H.add(this.ahoge);
    const a1 = add(this.ahoge, M(new THREE.ConeGeometry(0.045, 0.22, 5), C.hair, 0, 0.1, -0.02)); a1.rotation.x = -0.5;
    const a2 = add(this.ahoge, M(new THREE.ConeGeometry(0.035, 0.18, 5), C.hair, 0, 0.24, -0.14)); a2.rotation.x = -1.9;
    // 脸：低而分得开的大眼睛（高光两颗）、粗短眉毛、红脸蛋、小鼻子上的创可贴、张开的笑嘴
    this.eyes = [];
    for (const sx of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(sx * 0.19, -0.04, 0.45); e.rotation.y = sx * 0.38; H.add(e);
      add(e, M(ball(0.085, 0.85, 1.25, 0.45, 12), C.eye), false);
      add(e, M(ball(0.03, 1, 1, 0.5, 8), C.white, sx * -0.022, 0.045, 0.035), false);
      add(e, M(ball(0.015, 1, 1, 0.5, 6), C.white, sx * 0.02, -0.04, 0.035), false);
      this.eyes.push(e);
      const brow = add(H, M(RB(0.12, 0.035, 0.04, 0.015), C.hair, sx * 0.19, 0.11, 0.46), false); brow.rotation.set(0, sx * 0.38, sx * -0.12);
      const ch = add(H, M(ball(0.07, 1.3, 0.75, 0.3, 10), C.blush, sx * 0.31, -0.16, 0.39), false); ch.rotation.y = sx * 0.65;
    }
    add(H, M(ball(0.04, 1.1, 0.9, 1, 8), '#f5a77e', 0, -0.1, 0.5), false);
    const bd = add(H, M(RB(0.17, 0.05, 0.03, 0.012), C.band, 0.02, -0.07, 0.5), false); bd.rotation.z = -0.2;
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -0.22, 0.465); H.add(this.mouth);
    const mg = new THREE.SphereGeometry(0.075, 12, 6, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5); mg.scale(1.1, 0.9, 0.35);
    add(this.mouth, M(mg, C.mouth), false);
    add(this.mouth, M(ball(0.035, 1.3, 0.6, 0.4, 8), C.tongue, 0, -0.035, 0.01), false);
    // 手柄（拿在手里）
    this.pad = gamepad('#ddd6c8'); this.pad.scale.setScalar(1.1); this.upper.add(this.pad);
    this.pad.position.set(0, ty + 0.12, 0.5); this.pad.rotation.x = 0.5;
  }
  // 坐姿 + 动画（10fps 步进，像像素动画）
  update(t, dt, cam) {
    this.ac += dt; if (this.ac < 0.1) return; const k = this.ac; this.ac = 0;
    const playing = this.mode === 'play';
    this.legL.rotation.x = this.legR.rotation.x = -1.4;
    this.legL.rotation.z = 0.12; this.legR.rotation.z = -0.12;
    this.legL.rotation.y = Math.sin(t * 3) * 0.08; this.legR.rotation.y = -Math.sin(t * 3 + 1) * 0.08;   // 小脚晃来晃去
    this.hips.position.set(0, -0.2, 0);
    const bob = Math.round(Math.sin(t * 2.4) * 2) * 0.008;
    this.upper.position.set(0, -0.2 + bob, 0);
    // 时不时扭过身来看你（身子转一半、头再转一半，能看到大半张脸）；被点到、刚进页面时挥手
    this.lookT -= k;
    if (this.lookT < 0) { this.look = this.look ? 0 : 1; this.lookT = this.look ? 2.2 : (playing ? 7 : 3.5) + Math.random() * 3; }
    let yaw = 0;
    if ((this.look || this.wave > 0) && cam) { const p = this.root.worldToLocal(cam.position.clone()); yaw = Math.atan2(p.x, p.z); }
    const tw = Math.max(-1.05, Math.min(1.05, yaw * 0.48)), hd = Math.max(-1.35, Math.min(1.35, yaw - tw));
    this.twist += (tw * (playing && !this.wave ? 0.5 : 1) - this.twist) * 0.45;
    this.hy += (hd - this.hy) * 0.5;
    this.upper.rotation.set(playing && !this.look ? 0.14 + Math.sin(t * 9) * 0.03 : -0.05, this.twist, 0);
    this.head.rotation.y = this.hy;
    this.head.rotation.x = playing && !this.look ? 0.12 : -0.05;
    this.headTilt.rotation.z = (this.look || this.wave > 0) ? Math.sign(yaw || 1) * -0.14 : Math.sin(t * 1.3) * 0.04;
    const mash = playing ? Math.sin(t * 22) * 0.1 : 0;
    this.armL.rotation.set(-1.0 + mash, 0, -0.3); this.armR.rotation.set(-1.0 - mash, 0, 0.3);
    this.ahoge.rotation.z = Math.sin(t * 5) * 0.18; this.ahoge.rotation.x = Math.sin(t * 3.1) * 0.1;
    // 眨眼
    this.blinkT -= k; const shut = this.blinkT < 0.12; if (this.blinkT < 0) this.blinkT = 2.5 + Math.random() * 3;
    for (const e of this.eyes) e.scale.y = shut ? 0.15 : 1;
    if (this.wave > 0) {
      this.wave -= k;
      const arm = yaw > 0 ? this.armL : this.armR, s = yaw > 0 ? -1 : 1;     // 朝镜头那边的手挥
      arm.rotation.set(-2.7, 0, s * (-0.35 + Math.sin(t * 14) * 0.4));
      this.mouth.scale.set(1.15, 1.4, 1);
    } else this.mouth.scale.set(this.look ? 1 : 0.8, this.look ? 1 : 0.55, 1);
  }
}
