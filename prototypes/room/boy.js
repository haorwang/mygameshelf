// 男孩：照卡通 GTA 主角的 Q 版做法（大头、卫衣、牛仔裤、球鞋），改成坐在懒人沙发上打游戏的姿势。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { toon, box, spherify, taper, PAL } from './kit.js';
import { gamepad } from './room.js';

export class Boy {
  constructor() {
    this.root = new THREE.Group();
    this.hips = new THREE.Group(); this.upper = new THREE.Group(); this.head = new THREE.Group();
    this.armL = new THREE.Group(); this.armR = new THREE.Group(); this.legL = new THREE.Group(); this.legR = new THREE.Group();
    this.root.add(this.hips, this.upper);
    this.mode = 'idle'; this.wave = 0; this.look = 0; this.lookT = 0; this.ac = 0;
    this.build();
  }
  build() {
    const add = (p, m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
    const M = (g, c, x, y, z) => { const m = new THREE.Mesh(g, typeof c === 'string' ? toon(c) : c); m.position.set(x, y, z); return m; };
    const hipY = 0.66, top = toon(PAL.red), topDark = toon(PAL.redDark), pants = toon(PAL.jeans), skin = toon(PAL.skin), hair = toon(PAL.hair);
    // 腿：坐姿，大腿朝前
    for (const [leg, sx] of [[this.legL, 1], [this.legR, -1]]) {
      leg.position.set(sx * 0.17, hipY, 0); this.hips.add(leg);
      add(leg, M(box(0.27, 0.46, 0.3), pants, 0, -0.23, 0));
      add(leg, M(box(0.29, 0.08, 0.32), '#8fb2c9', 0, -0.47, 0));
      add(leg, M(box(0.3, 0.06, 0.46), '#efeae0', 0, -0.63, 0.06));
      add(leg, M(box(0.28, 0.12, 0.4), PAL.shoe, 0, -0.55, 0.05));
      add(leg, M(box(0.06, 0.08, 0.2), '#d4544a', sx * 0.142, -0.56, 0.02), false);
    }
    add(this.hips, M(box(0.6, 0.18, 0.36), pants, 0, hipY + 0.02, 0));
    add(this.hips, M(box(0.62, 0.07, 0.38), '#8a5a44', 0, hipY + 0.1, 0));
    // 上身：卫衣、袋鼠兜、抽绳、帽兜
    const ty = hipY - 0.04; this.upper.position.y = 0;
    add(this.upper, M(taper(0.62, 0.42, 0.74, 0.46, 0.62), top, 0, ty, 0));
    add(this.upper, M(box(0.64, 0.08, 0.44), topDark, 0, ty + 0.04, 0), false);
    add(this.upper, M(box(0.4, 0.17, 0.05), topDark, 0, ty + 0.2, 0.225), false);
    for (const dx of [-0.08, 0.08]) add(this.upper, M(box(0.035, 0.2, 0.03), '#efeae0', dx, ty + 0.48, 0.24), false);
    add(this.upper, M(box(0.56, 0.16, 0.2), top, 0, ty + 0.63, -0.17));
    add(this.upper, M(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 8), skin, 0, ty + 0.66, 0.02));
    // 头戴耳机挂在脖子上
    const hp = add(this.upper, M(new THREE.TorusGeometry(0.3, 0.04, 4, 12, Math.PI), PAL.black, 0, ty + 0.62, 0.02)); hp.rotation.x = Math.PI / 2 + 0.3; hp.rotation.z = Math.PI;
    for (const sx of [-1, 1]) add(this.upper, M(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 8), '#3fa39b', sx * 0.3, ty + 0.6, 0.06)).rotation.z = Math.PI / 2;
    // 手臂
    for (const [arm, sx] of [[this.armL, 1], [this.armR, -1]]) {
      arm.position.set(sx * 0.46, ty + 0.56, 0); this.upper.add(arm);
      add(arm, M(box(0.21, 0.42, 0.23), top, 0, -0.18, 0));
      add(arm, M(box(0.23, 0.09, 0.25), topDark, 0, -0.42, 0));
      add(arm, M(box(0.17, 0.17, 0.2), skin, 0, -0.54, 0.01));
      if (sx > 0) add(arm, M(box(0.215, 0.05, 0.245), '#e8cf86', 0, -0.47, 0), false);
    }
    // 头
    const hy = ty + 0.62 + 0.52; this.head.position.set(0, hy, 0); this.upper.add(this.head);
    const hg = new THREE.SphereGeometry(0.56, 12, 8); hg.scale(1, 0.92, 0.94); add(this.head, M(hg, skin, 0, 0, 0));
    for (const sx of [-1, 1]) add(this.head, M(box(0.1, 0.18, 0.12), skin, sx * 0.55, -0.02, 0));
    const cap = new THREE.SphereGeometry(0.6, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5); spherify(cap);
    const h = add(this.head, M(cap, hair, 0, 0.02, -0.06)); h.rotation.x = -0.75;
    for (const [x, y, z, rx, rz, k] of [[0.06, 0.4, 0.26, 0.5, 0.15, 1], [-0.22, 0.36, 0.22, 0.6, -0.5, 0.75], [0.3, 0.33, 0.2, 0.55, 0.6, 0.7], [0, 0.52, -0.05, -0.2, 0.1, 0.8], [-0.12, 0.4, -0.32, -1, -0.2, 0.75], [0.18, 0.38, -0.3, -1, 0.3, 0.7]]) {
      const t = add(this.head, M(taper(0.5 * k, 0.22 * k, 0.32 * k, 0.1 * k, 0.24 * k), hair, x, y, z)); t.rotation.set(rx, 0, rz);
    }
    for (const sx of [-1, 1]) add(this.head, M(box(0.1, 0.22, 0.14), hair, sx * 0.5, 0.12, -0.02));
    for (const sx of [-1, 1]) add(this.head, M(box(0.2, 0.05, 0.06), hair, sx * 0.19, 0.17, 0.47), false);
    for (const ex of [-0.17, 0.17]) add(this.head, M(box(0.1, 0.14, 0.08), '#1e1d26', ex, 0.04, 0.5), false);
    add(this.head, M(box(0.08, 0.08, 0.08), PAL.skinDark, 0, -0.07, 0.52), false);
    this.mouth = add(this.head, M(box(0.18, 0.045, 0.06), '#8a5a44', 0.03, -0.22, 0.47), false);
    // 手柄（拿在手里）
    this.pad = gamepad('#ddd6c8'); this.pad.scale.setScalar(1.3); this.upper.add(this.pad);
    this.pad.position.set(0, ty + 0.12, 0.62); this.pad.rotation.x = 0.5;
    this.root.scale.setScalar(1.0);
  }
  // 坐姿 + 动画（10fps 步进，像像素动画）
  update(t, dt, cam) {
    this.ac += dt; if (this.ac < 0.1) return; const k = this.ac; this.ac = 0;
    const playing = this.mode === 'play';
    this.legL.rotation.x = this.legR.rotation.x = -1.35;
    this.legL.rotation.z = 0.15; this.legR.rotation.z = -0.15;
    this.hips.position.set(0, -0.2, 0);
    const breathe = Math.sin(t * 2) * 0.015;
    this.upper.position.set(0, -0.2 + breathe, 0);
    this.upper.rotation.x = playing ? 0.18 + Math.sin(t * 9) * 0.03 : -0.08;
    const mash = playing ? Math.sin(t * 22) * 0.08 : 0;
    this.armL.rotation.set(-1.05 + mash, 0, -0.35); this.armR.rotation.set(-1.05 - mash, 0, 0.35);
    // 时不时回头看镜头；被指着时挥手
    this.lookT -= k;
    if (this.lookT < 0) { this.look = this.look ? 0 : (Math.random() < 0.5 ? 1 : 0); this.lookT = this.look ? 1.6 : 4 + Math.random() * 4; }
    let yaw = 0;
    if ((this.look || this.wave > 0) && cam) {
      const p = this.root.worldToLocal(cam.position.clone()); yaw = Math.max(-1.3, Math.min(1.3, Math.atan2(p.x, p.z)));
    }
    this.head.rotation.y += (yaw * (playing ? 0.3 : 1) - this.head.rotation.y) * 0.5;
    this.head.rotation.x = playing ? 0.1 : 0;
    if (this.wave > 0) {
      this.wave -= k; this.armR.rotation.set(-2.6, 0, 0.3 + Math.sin(t * 14) * 0.35);
      this.mouth.scale.set(0.8, 2.2, 1);
    } else this.mouth.scale.set(1, 1, 1);
  }
}
