// （草稿页用的副本）男孩 v5：往「藤子式」的简洁卡通形象靠——圆圆的大脸、白眼珠黑豆眼、大耳朵、黑短发、平常的微笑（不咧嘴大笑），
// 保留用户喜欢的反戴黄帽和呆毛。衣服另外设计：红色短袖 T 恤（白色圆领和袖口、胸前黄色闪电贴布、背后一个大「8」）、
// 卷边牛仔短裤、红白条纹袜、大球鞋，手腕上一块电子表，膝盖贴着创可贴。原创形象，不照搬任何现成角色。
// 他背对床上的镜头打游戏，刚进页面会扭过身来冲你挥手，之后隔一会儿回头看你一眼。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { toon, rbox, canvasTex } from './kit.js';
const gamepad = () => new THREE.Group();

const C = {
  skin: '#ffd0a6', skinD: '#f0b083', blush: '#ffa596', hair: '#262230', cap: '#ffd23f', capDark: '#e8a92c', capStar: '#e8505b',
  tee: '#e8505b', teeD: '#c23a4a', trim: '#fbf6ea', bolt: '#ffd23f', shorts: '#3f6fb5', shortsD: '#2f568f',
  sock: '#fbf6ea', sockStripe: '#e8505b', shoe: '#f8f5ee', shoeAcc: '#3fa39b', sole: '#e8e1d2', eyeW: '#ffffff', eye: '#1b1a26',
  mouth: '#8c3a40', band: '#f0d6b0', watch: '#3fa39b', watchFace: '#c9f2b8'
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
    const cyl = (r1, r2, h, seg = 14) => new THREE.CylinderGeometry(r1, r2, h, seg);
    const hipY = 0.6;
    const sockTex = canvasTex(8, 8, g => { g.fillStyle = C.sock; g.fillRect(0, 0, 8, 8); g.fillStyle = C.sockStripe; g.fillRect(0, 1, 8, 2); g.fillRect(0, 5, 8, 2); });

    // ---- 腿：坐在懒人沙发上，腿伸向前。短裤只到大腿，下面是光腿、条纹袜、大球鞋
    for (const [leg, sx] of [[this.legL, 1], [this.legR, -1]]) {
      leg.position.set(sx * 0.15, hipY, 0); this.hips.add(leg);
      add(leg, M(RB(0.25, 0.17, 0.27, 0.08), C.shorts, 0, -0.06, 0));
      add(leg, M(RB(0.27, 0.05, 0.29, 0.02), C.shortsD, 0, -0.15, 0), false);           // 卷边
      add(leg, M(cyl(0.075, 0.068, 0.2), C.skin, 0, -0.26, 0));
      if (sx < 0) { const b = add(leg, M(RB(0.09, 0.05, 0.02, 0.01), C.band, 0, -0.21, 0.07), false); b.rotation.z = 0.3; }   // 膝盖上的创可贴
      add(leg, M(cyl(0.078, 0.074, 0.11), toon('#ffffff', { map: sockTex, unique: true }), 0, -0.4, 0));
      add(leg, M(RB(0.2, 0.13, 0.32, 0.06), C.shoe, 0, -0.5, 0.06));
      add(leg, M(RB(0.21, 0.04, 0.34, 0.015), C.sole, 0, -0.56, 0.06), false);
      add(leg, M(RB(0.15, 0.05, 0.12, 0.02), C.shoeAcc, 0, -0.45, 0.12), false);
      for (const dz of [0.1, 0.15]) add(leg, M(RB(0.12, 0.012, 0.015, 0.005), C.trim, 0, -0.42, dz), false);
    }
    add(this.hips, M(RB(0.52, 0.2, 0.34, 0.09), C.shorts, 0, hipY + 0.02, 0));
    add(this.hips, M(RB(0.1, 0.07, 0.02, 0.01), C.shortsD, -0.15, hipY + 0.01, -0.17), false);

    // ---- 上身：红色 T 恤，白色圆领和袖口边，胸前黄色闪电，背后大「8」（跟游戏机 HW-8 呼应，背对镜头时也有看头）
    const ty = hipY + 0.05;
    add(this.upper, M(ball(0.33, 1, 0.98, 0.76), C.tee, 0, ty + 0.24, 0));
    add(this.upper, M(RB(0.58, 0.08, 0.44, 0.04), C.teeD, 0, ty + 0.02, 0), false);
    add(this.upper, M(new THREE.TorusGeometry(0.1, 0.028, 6, 18), C.trim, 0, ty + 0.53, 0.01).rotateX(Math.PI / 2 - 0.15), false);
    const bs = new THREE.Shape(); [[0.02, 0.09], [-0.05, 0.0], [0.0, 0.0], [-0.03, -0.09], [0.05, 0.01], [0.0, 0.01], [0.03, 0.09]].forEach(([x, y], i) => i ? bs.lineTo(x, y) : bs.moveTo(x, y));
    add(this.upper, M(new THREE.ExtrudeGeometry(bs, { depth: 0.015, bevelEnabled: false }), C.bolt, 0.09, ty + 0.3, 0.245), false);
    add(this.upper, M(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 12), C.skin, 0, ty + 0.56, 0.0));
    const eight = canvasTex(16, 16, g => { g.fillStyle = C.tee; g.fillRect(0, 0, 16, 16); g.fillStyle = C.trim; g.fillRect(5, 2, 6, 2); g.fillRect(5, 7, 6, 2); g.fillRect(5, 12, 6, 2); g.fillRect(4, 3, 2, 4); g.fillRect(10, 3, 2, 4); g.fillRect(4, 8, 2, 5); g.fillRect(10, 8, 2, 5); });
    const back8 = add(this.upper, M(new THREE.PlaneGeometry(0.2, 0.2), toon('#ffffff', { map: eight, unique: true }), 0, ty + 0.3, -0.255), false); back8.rotation.y = Math.PI;

    // ---- 手臂：短袖（白边）+ 光胳膊，左手腕一块电子表
    for (const [arm, sx] of [[this.armL, 1], [this.armR, -1]]) {
      arm.position.set(sx * 0.32, ty + 0.45, 0); this.upper.add(arm);
      add(arm, M(RB(0.18, 0.17, 0.19, 0.08), C.tee, 0, -0.05, 0));
      add(arm, M(RB(0.19, 0.04, 0.2, 0.02), C.trim, 0, -0.14, 0), false);
      add(arm, M(cyl(0.06, 0.055, 0.2, 10), C.skin, 0, -0.25, 0));
      add(arm, M(ball(0.075, 1, 1, 1, 10), C.skin, 0, -0.38, 0.01));
      if (sx > 0) { add(arm, M(cyl(0.065, 0.065, 0.04, 10), C.watch, 0, -0.31, 0), false); add(arm, M(RB(0.05, 0.035, 0.02, 0.008), C.watchFace, 0, -0.31, 0.06), false); }
    }

    // ---- 头：圆圆的大脸，脸在 +z
    const hy = ty + 0.56 + 0.43; this.head.position.set(0, hy, 0); this.upper.add(this.head);
    const H = new THREE.Group(); this.head.add(H); this.headTilt = H;
    add(H, M(ball(0.49, 1.08, 0.95, 1, 22), C.skin));
    for (const sx of [-1, 1]) { add(H, M(ball(0.11, 0.5, 1, 0.85, 12), C.skin, sx * 0.53, -0.04, 0.0)); add(H, M(ball(0.05, 0.3, 0.8, 0.6, 8), C.skinD, sx * 0.565, -0.04, 0.02), false); }
    // 黑短发：后脑勺、两鬓、鬓角；前面一撮刘海和呆毛从帽子开口翘出来，后脑勺翘起两撮
    add(H, M(ball(0.5, 1.08, 0.82, 0.98, 22), C.hair, 0, 0.07, -0.07));
    for (const sx of [-1, 1]) { add(H, M(RB(0.1, 0.22, 0.16, 0.05), C.hair, sx * 0.47, 0.04, 0.1)); add(H, M(RB(0.05, 0.1, 0.06, 0.02), C.hair, sx * 0.47, -0.1, 0.17), false); }
    const tuft = (x, y, z, rx, rz, s) => { const m = add(H, M(new THREE.ConeGeometry(0.08 * s, 0.22 * s, 6), C.hair, x, y, z)); m.rotation.set(rx, 0, rz); return m; };
    tuft(-0.1, 0.12, -0.5, -0.9, 0.4, 0.8); tuft(0.12, 0.08, -0.5, -1.0, -0.3, 0.7);
    // 反戴的黄色棒球帽：帽顶、缝线、朝后的帽檐 + 红星贴纸、前额那块调节口
    const capG = new THREE.SphereGeometry(0.52, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.5); capG.scale(1.05, 0.72, 1);
    this.cap = add(H, M(capG, C.cap, 0, 0.12, -0.02)); this.cap.rotation.x = 0.12;
    add(H, M(new THREE.TorusGeometry(0.505, 0.034, 6, 30), C.capDark, 0, 0.135, -0.02).rotateX(Math.PI / 2 + 0.12), false);
    add(H, M(ball(0.055, 1, 0.6, 1), C.capStar, 0, 0.5, -0.06), false);
    const brim = add(H, M(RB(0.5, 0.045, 0.34, 0.02), C.capDark, 0, 0.13, -0.62)); brim.rotation.x = -0.2;
    const ss = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.035 : 0.08; i ? ss.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ss.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const st = add(H, M(new THREE.ShapeGeometry(ss), C.capStar, 0, 0.3, -0.51), false); st.rotation.set(-0.55, Math.PI, 0);
    this.ahoge = new THREE.Group(); this.ahoge.position.set(0.02, 0.4, 0.3); H.add(this.ahoge);
    const a1 = add(this.ahoge, M(new THREE.ConeGeometry(0.03, 0.2, 5), C.hair, 0, 0.09, 0.0)); a1.rotation.x = 0.25;
    const a2 = add(this.ahoge, M(new THREE.ConeGeometry(0.025, 0.16, 5), C.hair, 0, 0.2, 0.08)); a2.rotation.x = 1.6;
    // 脸：白眼珠 + 黑豆眼，短眉毛，圆鼻头，淡淡的红脸蛋，平常的微笑（一道弯弯的嘴线）
    this.eyes = [];
    for (const sx of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(sx * 0.145, -0.05, 0.445); e.rotation.y = sx * 0.3; H.add(e);
      add(e, M(ball(0.095, 0.8, 1.1, 0.45, 14), C.eyeW), false);
      add(e, M(ball(0.04, 0.9, 1.15, 0.5, 10), C.eye, sx * -0.01, -0.01, 0.035), false);
      add(e, M(ball(0.013, 1, 1, 0.5, 6), C.eyeW, sx * -0.022, 0.008, 0.055), false);
      this.eyes.push(e);
      const brow = add(H, M(RB(0.09, 0.028, 0.04, 0.013), C.hair, sx * 0.155, 0.065, 0.47), false); brow.rotation.set(-0.2, sx * 0.3, sx * -0.08);
      const ch = add(H, M(ball(0.06, 1.3, 0.7, 0.3, 10), C.blush, sx * 0.3, -0.18, 0.37), false); ch.rotation.y = sx * 0.65;
    }
    add(H, M(ball(0.042, 1.05, 0.9, 1, 10), C.skinD, 0, -0.14, 0.475), false);
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -0.27, 0.43); H.add(this.mouth);
    const smile = add(this.mouth, M(new THREE.TorusGeometry(0.07, 0.014, 5, 14, Math.PI * 0.8), C.mouth), false);
    smile.rotation.z = Math.PI + Math.PI * 0.1; smile.position.y = 0.05;
    // 挥手时嘴巴微微张开（小小的半月形），不是咧嘴大笑
    this.open = add(this.mouth, M(new THREE.SphereGeometry(0.05, 12, 6, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5).scale(1.2, 0.8, 0.3), C.mouth, 0, -0.005, 0), false);
    this.open.visible = false; this.smile = smile;
    // 手柄（拿在手里）
    this.pad = gamepad('#ddd6c8'); this.pad.scale.setScalar(1.1); this.upper.add(this.pad);
    this.pad.position.set(0, ty + 0.12, 0.48); this.pad.rotation.x = 0.5;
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
    this.headTilt.rotation.z = (this.look || this.wave > 0) ? Math.sign(yaw || 1) * -0.12 : Math.sin(t * 1.3) * 0.04;
    const mash = playing ? Math.sin(t * 22) * 0.1 : 0;
    this.armL.rotation.set(-1.0 + mash, 0, -0.3); this.armR.rotation.set(-1.0 - mash, 0, 0.3);
    this.ahoge.rotation.z = Math.sin(t * 5) * 0.18; this.ahoge.rotation.x = Math.sin(t * 3.1) * 0.1;
    this.blinkT -= k; const shut = this.blinkT < 0.12; if (this.blinkT < 0) this.blinkT = 2.5 + Math.random() * 3;
    for (const e of this.eyes) e.scale.y = shut ? 0.12 : 1;
    if (this.wave > 0) {
      this.wave -= k;
      const arm = yaw > 0 ? this.armL : this.armR, s = yaw > 0 ? -1 : 1;
      arm.rotation.set(-2.7, 0, s * (-0.35 + Math.sin(t * 14) * 0.4));
      this.open.visible = true; this.smile.visible = false;
    } else { this.open.visible = false; this.smile.visible = true; }
  }
}
