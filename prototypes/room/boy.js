// 男孩 v7（用户 12-15 选的 C「公仔方头」的头型）：圆角方块大脑袋，像搪胶小公仔，豆豆眼、腮红、没有鼻子。
// 衣服照用户给的参考图的搭配：白底细条纹短袖 T 恤 + 牛仔背带裤（胸前口袋、金色扣子、背后交叉背带、裤脚卷边）
// + 红色高帮帆布鞋（白鞋头、白鞋底）。帽子和身材做成可换的变体（new Boy({ body, cap })），让用户挑：
//   身材 box 方块身 / bean 圆滚滚 / mini 超短 Q 身 / slim 细长
//   帽子 back 方顶反戴棒球帽 / bucket 渔夫帽 / beanie 毛线帽 / side 侧戴棒球帽（帽子都是黄色）
// 原创形象，不照搬任何现成角色。在房间里他坐在懒人沙发上背对床打游戏，刚进页面扭过身来冲你挥手，之后隔一会儿回头看你一眼。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { toon, rbox, canvasTex } from './kit.js';
import { gamepad } from './room.js';

const C = {
  skin: '#c98458', blush: '#e0735c'   /* 用户 12-15：#ffd4ad 太白 → #f4c29a 还要深、要暖 → 在 7 档里定了第 3 档 */, hair: '#2a2228', cap: '#ffd23f', capDark: '#e8a92c', capRed: '#e8505b',
  tee: '#f4efe4', stripe: '#2f3a5c', stripe2: '#9aa0ad', denim: '#5b84bd', denimD: '#45699c', denimL: '#86a9d6', button: '#e8b84a',
  sock: '#fbf6ea', shoe: '#e0444f', shoeD: '#b8323f', shoeW: '#fbf6ea', eye: '#1d1a26', mouth: '#8c3a40'
};
// 身材：hipY 胯高（=腿长），tw/th/td 上身宽高厚，tr 圆角，arm 胳膊长
export const BODIES = {
  box:  { name: '方块身', hipY: 0.38, tw: 0.5, th: 0.42, td: 0.36, tr: 0.09, arm: 1 },
  bean: { name: '圆滚滚', hipY: 0.32, tw: 0.56, th: 0.46, td: 0.44, tr: 0.2, arm: 0.9 },
  mini: { name: '超短 Q 身', hipY: 0.27, tw: 0.46, th: 0.33, td: 0.34, tr: 0.12, arm: 0.8 },
  slim: { name: '细长身', hipY: 0.52, tw: 0.42, th: 0.5, td: 0.3, tr: 0.07, arm: 1.25 }
};
export const CAPS = { dome: '圆顶鸭舌帽（反戴）', back: '方顶棒球帽（反戴）', snap: '平檐嘻哈帽（反戴）', dad: '软顶老爹帽（反戴）', trucker: '网眼卡车帽（反戴）', side: '侧戴棒球帽', bucket: '渔夫帽', beanie: '毛线帽 + 绒球' };
export const HAIRS = { bowl: '后脑勺蓬起来一块（像截图）', nape: '短发一直到脖子' };

export class Boy {
  constructor(opt = {}) {
    this.opt = Object.assign({ body: 'box', cap: 'dome', hair: 'bowl' }, opt);
    this.root = new THREE.Group();
    this.hips = new THREE.Group(); this.upper = new THREE.Group(); this.head = new THREE.Group();
    this.armL = new THREE.Group(); this.armR = new THREE.Group(); this.legL = new THREE.Group(); this.legR = new THREE.Group();
    this.root.add(this.hips, this.upper);
    this.mode = 'idle'; this.wave = 3.2; this.look = 1; this.lookT = 3.2; this.ac = 0; this.blinkT = 2; this.twist = 0; this.hy = 0;
    this.standing = false;
    this.scaleRec = 1.0;                                   // 摆进房间时的缩放
    this.sitOff = 0.34 - BODIES[this.opt.body].hipY;       // 坐姿时胯骨挪到懒人沙发的坐垫高度
    this.build();
    // 肤色可以在运行时换：找出用了皮肤色的材质（脸带自发光的那份也在内）
    const sk = new THREE.Color(C.skin).getHex(); this.skinMats = new Set();
    this.root.traverse(o => { const m = o.material; if (m && m.color && m.color.getHex() === sk) this.skinMats.add(m); });
  }
  setSkin(hex) {
    for (const m of this.skinMats) { m.color.set(hex); if (m.emissive && m.emissiveIntensity > 0) m.emissive.set(hex); }
  }
  build() {
    const add = (p, m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
    const M = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, typeof c === 'string' ? toon(c) : c); m.position.set(x, y, z); return m; };
    const RB = (w, h, d, r) => rbox(w, h, d, r, 3);
    const ball = (r, sx = 1, sy = 1, sz = 1, seg = 16) => { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)); g.scale(sx, sy, sz); return g; };
    const cyl = (r1, r2, h, seg = 14) => new THREE.CylinderGeometry(r1, r2, h, seg);
    const B = BODIES[this.opt.body], { hipY, tw, th, td, tr } = B, dL = hipY - 0.38;
    // 细条纹：奶白底、藏青粗条 + 灰细条，按世界尺寸重复（约 7 厘米一组）
    const stripeTex = canvasTex(4, 8, g => { g.fillStyle = C.tee; g.fillRect(0, 0, 4, 8); g.fillStyle = C.stripe; g.fillRect(0, 4, 4, 2); g.fillStyle = C.stripe2; g.fillRect(0, 7, 4, 1); }, true);
    stripeTex.repeat.set(1, 5);
    const teeM = toon('#ffffff', { map: stripeTex, unique: true });

    // ---- 腿：牛仔裤腿 + 浅色卷边，白袜子，红色高帮帆布鞋（白鞋头、白鞋底、白鞋带）
    const lx = Math.max(0.1, tw * 0.24), lw = Math.min(0.23, tw * 0.44);
    for (const [leg, sx] of [[this.legL, 1], [this.legR, -1]]) {
      leg.position.set(sx * lx, hipY, 0); this.hips.add(leg);
      add(leg, M(RB(lw, 0.2 + dL, lw + 0.02, 0.07), C.denim, 0, -0.09 - dL / 2, 0));
      add(leg, M(RB(lw + 0.015, 0.055, lw + 0.035, 0.025), C.denimL, 0, -0.19 - dL, 0), false);
      add(leg, M(cyl(0.07, 0.068, 0.05, 10), C.sock, 0, -0.23 - dL, 0));
      add(leg, M(RB(0.19, 0.15, 0.27, 0.06), C.shoe, 0, -0.3 - dL, 0.035));                       // 高帮鞋身
      add(leg, M(RB(0.2, 0.025, 0.2, 0.012), C.shoeW, 0, -0.228 - dL, 0.0), false);                // 鞋口白边
      add(leg, M(RB(0.185, 0.075, 0.1, 0.035), C.shoeW, 0, -0.34 - dL, 0.15));                    // 白鞋头
      add(leg, M(RB(0.205, 0.045, 0.3, 0.015), C.shoeW, 0, -0.385 - dL, 0.035), false);            // 白鞋底
      add(leg, M(RB(0.207, 0.012, 0.302, 0.005), C.shoeD, 0, -0.372 - dL, 0.035), false);          // 鞋底一圈红线
      for (const dz of [0.03, 0.07, 0.11]) add(leg, M(RB(0.08, 0.014, 0.016, 0.006), C.shoeW, 0, -0.235 - dL - dz * 0.35, dz + 0.02), false);   // 鞋带
    }
    add(this.hips, M(RB(tw - 0.04, 0.18, td - 0.02, Math.min(0.08, tr)), C.denim, 0, hipY + 0.02, 0));

    // ---- 上身：条纹 T 恤，外面是牛仔背带裤的护胸、腰头、背带
    const ty = hipY, top = ty + th;
    add(this.upper, M(RB(tw, th, td, tr), teeM, 0, ty + th / 2, 0));
    add(this.upper, M(RB(tw + 0.02, 0.15, td + 0.02, Math.min(tr, 0.07)), C.denim, 0, ty + 0.06, 0));       // 腰头
    const fz = td / 2 - Math.max(0, tr - 0.09) * 0.6;                                                        // 胸口表面（圆的身子往里收一点）
    add(this.upper, M(RB(tw * 0.6, th * 0.5, 0.05, 0.02), C.denim, 0, ty + th * 0.5, fz - 0.01));            // 护胸
    add(this.upper, M(RB(tw * 0.26, 0.08, 0.014, 0.008), C.denimD, 0, ty + th * 0.48, fz + 0.018), false);   // 胸前口袋
    add(this.upper, M(RB(tw * 0.26, 0.008, 0.016, 0.003), C.denimL, 0, ty + th * 0.48 + 0.035, fz + 0.019), false);
    const sxp = tw * 0.22;
    for (const sx of [-1, 1]) {
      add(this.upper, M(RB(0.06, th * 0.26, 0.022, 0.008), C.denim, sx * sxp, top - th * 0.15, fz - 0.008), false);   // 前面的背带
      add(this.upper, M(RB(0.06, 0.022, td * 0.72, 0.008), C.denim, sx * sxp, top - 0.007, 0.0), false);               // 搭在肩上
      add(this.upper, M(cyl(0.022, 0.022, 0.012, 8).rotateX(Math.PI / 2), C.button, sx * sxp, ty + th * 0.74, fz + 0.02), false);
      const bk = add(this.upper, M(RB(0.055, th * 0.76, 0.022, 0.008), C.denim, 0, ty + th * 0.6, -fz - 0.001 - (sx > 0 ? 0.004 : 0)), false); bk.rotation.z = sx * 0.42;   // 背后交叉
    }
    add(this.upper, M(RB(0.14, 0.1, 0.02, 0.008), C.denimD, tw * 0.2, ty + 0.06, -(td / 2 + 0.012)), false);   // 屁股兜

    // ---- 手臂：条纹短袖 + 胳膊 + 圆圆的手
    const al = B.arm;
    for (const [arm, sx] of [[this.armL, 1], [this.armR, -1]]) {
      arm.position.set(sx * (tw / 2 + 0.03), top - 0.08, 0); this.upper.add(arm);
      add(arm, M(RB(0.15, 0.14, 0.16, 0.05), teeM, 0, -0.04, 0));
      add(arm, M(cyl(0.05, 0.046, 0.12 * al, 10), C.skin, 0, -0.1 - 0.06 * al, 0));
      add(arm, M(ball(0.068, 1, 1, 0.95, 10), C.skin, 0, -0.13 - 0.12 * al, 0));
    }
    this.handY = -0.13 - 0.12 * al;

    // ---- 头：圆角方块大脑袋，脸在 +z
    const hw = 0.6, hh = 0.54, hd = 0.54;
    const hy = top + hh / 2 - 0.01; this.head.position.set(0, hy, 0); this.upper.add(this.head);
    const H = new THREE.Group(); this.head.add(H); this.headTilt = H;
    const skinH = toon(C.skin, { emissive: C.skin, ei: 0.14 });   // 脸稍微自发光一点，方头下半圈的倒角不会显得发灰
    add(H, M(RB(hw, hh, hd, 0.2), skinH));
    add(H, M(RB(hw + 0.02, hh * 0.6, hd + 0.02, 0.2), C.hair, 0, hh * 0.22, -0.02));
    if (this.opt.hair === 'nape') add(H, M(RB(hw + 0.02, hh * 0.62, 0.14, 0.06), C.hair, 0, 0.0, -hd / 2 + 0.06));   // 后脑勺的短发，一直到脖子上面
    else {   // 后脑勺蓬起来的一大块头发，从帽子底下鼓出来，下沿是一道圆弧发际线，下面露出脖子那截皮肤
      add(H, M(ball(1, 1, 1, 1, 20), C.hair, 0, 0.05, -0.19)).scale.set(0.325, 0.22, 0.15);
    }
    for (const sx of [-1, 1]) add(H, M(RB(0.06, 0.12, 0.1, 0.03), skinH, sx * (hw / 2 + 0.01), -0.04, 0));
    this.ahoge = new THREE.Group(); H.add(this.ahoge);
    this.buildCap(H, { add, M, RB, ball, cyl });
    // 脸：豆豆眼（带一点高光）、腮红、平常的小微笑
    this.eyes = [];
    for (const sx of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(sx * 0.13, -0.05, hd / 2 + 0.002); H.add(e);
      add(e, M(ball(0.04, 0.85, 1.1, 0.35, 12), C.eye), false); add(e, M(ball(0.012, 1, 1, 0.4, 6), '#ffffff', -sx * 0.012, 0.016, 0.01), false);
      this.eyes.push(e);
      // 腮红（用户 12-15：原来浮在圆角外面）：算出圆角方头在这一点的真实表面和法线，扁椭球一半埋进脸里，像贴上去的
      { const r = 0.2, bx = sx * 0.17, by = -0.12, ax = hw / 2 - r, ay = hh / 2 - r, az = hd / 2 - r;
        const c = new THREE.Vector3(Math.max(-ax, Math.min(ax, bx)), Math.max(-ay, Math.min(ay, by)), az);
        const n = new THREE.Vector3(bx - c.x, by - c.y, Math.sqrt(Math.max(0, r * r - (bx - c.x) ** 2 - (by - c.y) ** 2))).normalize();
        const b = add(H, M(ball(0.042, 1.3, 0.75, 0.5, 12), C.blush), false); b.position.copy(c).addScaledVector(n, r - 0.012);
        b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); }
    }
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -0.13, hd / 2 + 0.002); H.add(this.mouth);
    const smile = add(this.mouth, M(new THREE.TorusGeometry(0.03, 0.007, 4, 10, Math.PI * 0.8), C.mouth), false); smile.rotation.z = Math.PI + Math.PI * 0.1; smile.position.y = 0.02;
    // 挥手时嘴巴微微张开（小小的半月形），不是咧嘴大笑
    this.open = add(this.mouth, M(new THREE.SphereGeometry(0.026, 10, 5, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5).scale(1.2, 0.8, 0.3), C.mouth, 0, 0.005, 0), false);
    this.open.visible = false; this.smile = smile;
    // 手柄（拿在手里）
    this.pad = gamepad('#ddd6c8'); this.pad.scale.setScalar(0.9); this.upper.add(this.pad);
    this.pad.position.set(0, top - 0.08 + this.handY * 0.54, fz + 0.13 + 0.05 * al); this.pad.rotation.x = 0.5;
  }
  // 黄帽子（见 CAPS）。头顶在 y=0.27，头宽 0.6、深 0.54（头发盒子顶在 0.281）
  buildCap(H, { add, M, RB, ball, cyl }) {
    const cap = this.opt.cap, star = (r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r * 0.45 : r; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } return new THREE.ShapeGeometry(s); };
    const tuft = (x, y, z) => {   // 帽子开口里翘出来的一撮呆毛
      this.ahoge.position.set(x, y, z);
      const a1 = add(this.ahoge, M(new THREE.ConeGeometry(0.026, 0.15, 5), C.hair, 0, 0.06, 0.02)); a1.rotation.x = 0.5;
      const a2 = add(this.ahoge, M(new THREE.ConeGeometry(0.02, 0.11, 5), C.hair, 0, 0.13, 0.08)); a2.rotation.x = 1.5;
    };
    if (cap === 'back' || cap === 'side') {
      // 跟方头配套的方顶棒球帽：圆角方块帽身 + 深黄帽圈 + 顶上红扣
      const g = new THREE.Group(); H.add(g);
      add(g, M(RB(0.645, 0.23, 0.585, 0.13), C.cap, 0, 0.285, -0.005));
      add(g, M(RB(0.655, 0.04, 0.595, 0.03), C.capDark, 0, 0.19, -0.005), false);
      add(g, M(cyl(0.035, 0.04, 0.025, 8), C.capRed, 0, 0.405, 0), false);
      for (const x of [-0.11, 0.11]) add(g, M(RB(0.012, 0.012, 0.52, 0.005), C.capDark, x, 0.4, 0), false);   // 缝线
      const brim = add(g, M(RB(0.42, 0.035, 0.28, 0.02), C.capDark, 0, 0.19, -0.42)); brim.rotation.x = -0.15;
      if (cap === 'back') {
        add(g, M(RB(0.18, 0.07, 0.012, 0.006), C.capDark, 0, 0.23, 0.297), false);       // 前面的调节口
        tuft(0.02, 0.28, 0.27);
      } else {
        g.rotation.y = -Math.PI / 2 + 0.25;                                                 // 帽檐歪到一边
        const st = add(g, M(star(0.07), C.capRed, 0.0, 0.32, 0.31), false);                  // 帽子正面（现在朝侧前方）的红星
        tuft(-0.18, 0.29, 0.2);
      }
    } else if (cap === 'dome' || cap === 'dad' || cap === 'trucker') {
      // 反戴的圆顶帽：鸭舌帽（六片圆顶 + 半圆帽舌）/ 老爹帽（顶更低更软、帽舌往下弯）/ 卡车帽（前片泡棉 + 后半网眼）
      const low = cap === 'dad', hgt = low ? 0.15 : 0.21, y0 = 0.19;
      const dome = new THREE.SphereGeometry(1, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(0.355, hgt, 0.335);
      if (cap === 'trucker') {
        const mesh = canvasTex(4, 4, g => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 4, 4); g.fillStyle = '#d9d2c2'; g.fillRect(1, 1, 1, 1); g.fillRect(3, 3, 1, 1); }, true); mesh.repeat.set(6, 6);
        add(H, M(dome, toon('#ffffff', { map: mesh, unique: true }), 0, y0, 0));                                  // 网眼
        const front = new THREE.SphereGeometry(1, 20, 10, Math.PI * 1.12, Math.PI * 0.76, 0, Math.PI / 2); front.scale(0.36, hgt + 0.01, 0.34);
        const fm = add(H, M(front, toon(C.cap).clone(), 0, y0, 0)); fm.material.side = THREE.DoubleSide;           // 泡棉前片（反戴所以朝后）
        add(H, M(new THREE.TorusGeometry(0.035, 0.012, 6, 12).rotateX(Math.PI / 2), C.capRed, 0, y0 + hgt - 0.005, 0), false);
      } else {
        add(H, M(dome, C.cap, 0, y0, 0));
        for (let i = 0; i < 3; i++) { const sm = add(H, M(new THREE.TorusGeometry(1, 0.012, 3, 24, Math.PI), C.capDark, 0, y0, 0), false); sm.scale.set(0.357, hgt + 0.003, 0.337); sm.rotation.y = i * Math.PI / 3; }   // 六片缝线
        add(H, M(cyl(0.03, 0.034, 0.02, 8), low ? C.capDark : C.capRed, 0, y0 + hgt, 0), false);
      }
      add(H, M(new THREE.TorusGeometry(1, 0.035, 5, 30).rotateX(Math.PI / 2).scale(0.355, 1, 0.335), C.capDark, 0, y0 + 0.01, 0), false);   // 帽圈
      // 帽舌：半圆盘，朝后（-z），鸭舌帽微微翘、老爹帽往下弯
      const bg = new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18, 1, false, Math.PI / 2, Math.PI); bg.scale(1, 1, low ? 1.05 : 1.2);
      const brim = add(H, M(bg, cap === 'trucker' ? C.cap : C.capDark, 0, y0 + 0.005, -0.3)); brim.rotation.x = low ? -0.12 : 0.12;
      if (cap === 'trucker') add(H, M(RB(0.3, 0.018, 0.018, 0.008), C.capRed, 0, y0 + 0.04, -0.33), false);    // 帽舌上方的装饰绳
      if (low) { const st = add(H, M(star(0.05), C.capRed, 0, y0 + 0.09, -0.335), false); st.rotation.y = Math.PI; }   // 后面（原来的正面）绣一颗小红星
      // 前面露出的调节扣开口，呆毛从里面翘出来
      add(H, M(RB(0.16, 0.06, 0.012, 0.006), cap === 'trucker' ? '#2a2933' : C.capDark, 0, y0 + 0.04, 0.33), false);
      tuft(0.02, y0 + 0.05, 0.3);
    } else if (cap === 'snap') {
      // 平檐嘻哈帽：高高的硬挺帽身，笔直的平帽檐（上面贴一枚金色圆标），反戴
      add(H, M(RB(0.645, 0.27, 0.59, 0.11), C.cap, 0, 0.3, -0.005));
      add(H, M(RB(0.655, 0.04, 0.6, 0.03), C.capDark, 0, 0.185, -0.005), false);
      add(H, M(cyl(0.03, 0.035, 0.02, 8), C.capRed, 0, 0.44, 0), false);
      add(H, M(RB(0.48, 0.03, 0.3, 0.012), C.capDark, 0, 0.19, -0.44));
      add(H, M(cyl(0.035, 0.035, 0.008, 12), C.button, 0.12, 0.208, -0.48), false);
      add(H, M(RB(0.18, 0.08, 0.012, 0.006), '#2a2933', 0, 0.23, 0.299), false);
      for (const x of [-0.05, 0, 0.05]) add(H, M(cyl(0.01, 0.01, 0.01, 6).rotateX(Math.PI / 2), C.shoeW, x, 0.205, 0.307), false);   // 后扣的一排小按扣
      tuft(0.02, 0.27, 0.27);
    } else if (cap === 'bucket') {
      // 渔夫帽：微微收口的帽身 + 一圈红色帽带 + 往下耷拉的一圈软帽檐
      add(H, M(RB(0.62, 0.2, 0.56, 0.12), C.cap, 0, 0.33, -0.01));
      add(H, M(RB(0.635, 0.05, 0.575, 0.06), C.capRed, 0, 0.25, -0.01), false);
      const brim = new THREE.CylinderGeometry(0.43, 0.5, 0.06, 4, 1, true); brim.rotateY(Math.PI / 4); brim.scale(1.05, 1, 0.98);
      const bm = add(H, M(brim, toon(C.capDark).clone(), 0, 0.2, -0.01)); bm.material.side = THREE.DoubleSide;
      add(H, M(RB(0.82, 0.02, 0.76, 0.2), C.cap, 0, 0.225, -0.01));
    } else if (cap === 'beanie') {
      // 毛线帽：圆鼓鼓的帽身 + 竖纹 + 翻边 + 红色大绒球
      add(H, M(RB(0.64, 0.24, 0.58, 0.17), C.cap, 0, 0.33, -0.01));
      add(H, M(RB(0.67, 0.09, 0.61, 0.045), C.capDark, 0, 0.215, -0.01));
      for (let i = -3; i <= 3; i++) add(H, M(RB(0.016, 0.07, 0.62, 0.006), '#d4962a', i * 0.085, 0.215, -0.01), false);   // 翻边上的罗纹
      add(H, M(ball(0.085, 1, 0.9, 1, 12), C.capRed, 0, 0.5, -0.01));
    }
  }
  // 动画（10fps 步进，像像素动画）：房间里是坐姿，standing=true 时站着（草稿页用）
  update(t, dt, cam) {
    this.ac += dt; if (this.ac < 0.1) return; const k = this.ac; this.ac = 0;
    const playing = this.mode === 'play';
    const bob = Math.round(Math.sin(t * 2.4) * 2) * 0.008;
    if (this.standing) {
      this.legL.rotation.set(0, 0, 0); this.legR.rotation.set(0, 0, 0);
      this.hips.position.set(0, 0, 0); this.upper.position.set(0, bob * 0.6, 0);
    } else {
      this.legL.rotation.x = this.legR.rotation.x = -1.4;
      this.legL.rotation.z = 0.12; this.legR.rotation.z = -0.12;
      this.legL.rotation.y = Math.sin(t * 3) * 0.08; this.legR.rotation.y = -Math.sin(t * 3 + 1) * 0.08;   // 小脚晃来晃去
      this.hips.position.set(0, this.sitOff, 0); this.upper.position.set(0, this.sitOff + bob, 0);
    }
    this.lookT -= k;
    if (this.lookT < 0) { this.look = this.look ? 0 : 1; this.lookT = this.look ? 2.2 : (playing ? 7 : 3.5) + Math.random() * 3; }
    let yaw = 0;
    if (!this.standing && (this.look || this.wave > 0) && cam) { const p = this.root.worldToLocal(cam.position.clone()); yaw = Math.atan2(p.x, p.z); }
    const tw = Math.max(-1.05, Math.min(1.05, yaw * 0.48)), hd = Math.max(-1.35, Math.min(1.35, yaw - tw));
    this.twist += (tw * (playing && !this.wave ? 0.5 : 1) - this.twist) * 0.45;
    this.hy += (hd - this.hy) * 0.5;
    this.upper.rotation.set(playing && !this.look ? 0.14 + Math.sin(t * 9) * 0.03 : (this.standing ? 0 : -0.05), this.twist, 0);
    this.head.rotation.y = this.hy;
    this.head.rotation.x = playing && !this.look ? 0.12 : -0.05;
    this.headTilt.rotation.z = (this.look || this.wave > 0) ? Math.max(-1, Math.min(1, yaw * 4)) * -0.12 : Math.sin(t * 1.3) * 0.04;   // 镜头正对他时 yaw 在 0 附近来回，用平滑的比例，别用正负号（会左右抽）
    const mash = playing ? Math.sin(t * 22) * 0.1 : 0;
    if (this.standing) { this.armL.rotation.set(0, 0, -0.1); this.armR.rotation.set(0, 0, 0.1); this.pad.visible = false; }
    else { this.armL.rotation.set(-1.0 + mash, 0, -0.3); this.armR.rotation.set(-1.0 - mash, 0, 0.3); }
    this.ahoge.rotation.z = Math.sin(t * 5) * 0.18; this.ahoge.rotation.x = Math.sin(t * 3.1) * 0.1;
    this.blinkT -= k; const shut = this.blinkT < 0.12; if (this.blinkT < 0) this.blinkT = 2.5 + Math.random() * 3;
    for (const e of this.eyes) e.scale.y = shut ? 0.12 : 1;
    if (this.wave > 0) {
      this.wave -= k;
      const arm = yaw > 0 ? this.armL : this.armR, s = yaw > 0 ? -1 : 1;
      arm.rotation.set(this.standing ? 0 : -2.7, 0, this.standing ? s * -(2.6 + Math.sin(t * 14) * 0.35) : s * (-0.35 + Math.sin(t * 14) * 0.4));
      this.open.visible = true; this.smile.visible = false;
    } else { this.open.visible = false; this.smile.visible = true; }
  }
}
