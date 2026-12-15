// 小猫草稿（可调参数版）：同一套骨架，换眼睛画法、毛色、头身比例，用来挑长相。
// 原来那版的竖瞳显得凶，这里四种眼睛都是圆的：豆豆眼 / 眯眯眼 / 大眼幼猫 / 小黑点。
// 橘猫：有骨架的小猫（身子、四条腿、脖子+头、耳朵、七节尾巴），按「姿势」混合过渡，10fps 步进。
// 逗它（点它）时像真猫一样一级一级反应：
//   睡觉 → 抬头看你、眨眼（咕噜一声）→ 再逗：站起来、伸个大懒腰打哈欠、坐下来慢慢眨眼看你
//   → 坐着还逗：耳朵往后压、尾巴炸毛、哈气、伸爪子拍一下 → 扭头背对你重新趴下睡。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { toon, canvasTex } from './kit.js';

const O = '#f2a541', OD = '#d8832c', CREAM = '#fbe9cf', PINK = '#f5a3ad';
const POSES = {
  //        身高  俯仰   前腿   后腿  头俯仰 头低  眼  嘴  尾卷  尾翘  炸毛 拱背 耳
  sleep:   { by: 0.12, bp: 0, lf: 1.45, lb: -1.35, hp: -0.4, hd: -0.07, eye: 0, mouth: 0, curl: 0.42, lift: 0.02, puff: 1, arch: 1, ear: 0, look: 0 },
  alert:   { by: 0.12, bp: 0, lf: 1.45, lb: -1.35, hp: 0.1, hd: 0.02, eye: 1, mouth: 0, curl: 0.3, lift: 0.04, puff: 1, arch: 1, ear: 0.15, look: 1 },
  stand:   { by: 0.27, bp: 0, lf: 0, lb: 0, hp: 0.05, hd: 0.03, eye: 1, mouth: 0, curl: 0.04, lift: 0.32, puff: 1, arch: 1.05, ear: 0.1, look: 1 },
  stretch: { by: 0.2, bp: -0.38, lf: 1.15, lb: 0.32, hp: 0.5, hd: 0.0, eye: 0, mouth: 1, curl: 0.02, lift: 0.5, puff: 1, arch: 0.92, ear: -0.2, look: 0 },
  sit:     { by: 0.2, bp: 0.62, lf: -0.62, lb: -1.25, hp: -0.45, hd: 0.03, eye: 1, mouth: 0, curl: 0.38, lift: -0.05, puff: 1, arch: 1, ear: 0.1, look: 1 },
  angry:   { by: 0.29, bp: -0.05, lf: 0.1, lb: -0.1, hp: 0.15, hd: 0.0, eye: 1, mouth: 0.75, curl: 0.0, lift: 0.75, puff: 1.7, arch: 1.32, ear: -1.1, look: 1 }
};

export class Cat {
  constructor(opt = {}) {
    this.opt = Object.assign({ eyes: 'bead', base: O, stripe: OD, belly: CREAM, patches: [], head: 1, body: 1, leg: 1, earS: 1, eyeColor: '#e8c04a' }, opt);
    this.root = new THREE.Group();
    this.pose = { ...POSES.sleep }; this.state = 'sleep'; this.t = 0; this.queue = []; this.lastPoke = -9; this.yawOff = 0; this.yawTarget = 0;
    this.ac = 0; this.blinkT = 3; this.earT = 2; this.swat = 0; this.headYaw = 0; this.time = 0;
    this.build();
  }
  build() {
    const o = this.opt, O_ = o.base, OD_ = o.stripe || o.base, CR_ = o.belly;
    const M = (g, c, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(g, typeof c === 'string' ? toon(c) : c); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; };
    const ball = (r, sx = 1, sy = 1, sz = 1, seg = 14) => { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)); g.scale(sx, sy, sz); return g; };
    // 虎斑：沿身长一圈一圈的深橘条纹，肚皮奶油色
    const tabby = canvasTex(32, 48, g => {
      g.fillStyle = O_; g.fillRect(0, 0, 32, 48);
      if (o.stripe) { g.fillStyle = OD_; for (let y = 4; y < 44; y += 5) { g.fillRect(0, y, 32, 2); g.fillRect(((y * 7) % 13), y + 2, 4, 1); } }
      for (const [c, x, y, w, h] of o.patches) { g.fillStyle = c; g.fillRect(x, y, w, h); }
      g.fillStyle = CR_; g.fillRect(12, 0, 9, 48);
    });
    const coat = toon('#ffffff', { map: tabby, unique: true });
    this.body = new THREE.Group(); this.root.add(this.body);
    const tg = new THREE.SphereGeometry(1, 18, 12); tg.rotateZ(Math.PI / 2); tg.rotateX(Math.PI); tg.scale(0.3, 0.155, 0.165);
    this.torso = M(tg, coat); this.body.add(this.torso); this.body.scale.set(o.body, 1, 1);
    this.body.add(M(ball(0.11, 1, 1.05, 1.15), O_, 0.18, 0.01, 0));                // 胸口
    this.body.add(M(ball(0.08, 0.9, 1, 1.2), CR_, 0.24, -0.03, 0, false));      // 白围兜
    this.body.add(M(ball(0.12, 1.1, 1, 1.05), O_, -0.17, 0.0, 0));                // 屁股
    // 四条腿：枢轴在肩膀/胯，腿朝 -y，白色小爪子
    this.legs = {};
    for (const [k, x, z, thick] of [['fl', 0.17, 0.075, 0.042], ['fr', 0.17, -0.075, 0.042], ['bl', -0.18, 0.085, 0.05], ['br', -0.18, -0.085, 0.05]]) {
      const L = new THREE.Group(); L.position.set(x, -0.04, z); this.body.add(L); this.legs[k] = L; L.scale.set(1 / o.body, o.leg, 1);
      if (k[0] === 'b') L.add(M(ball(0.08, 1.1, 1.2, 0.8), O_, -0.01, -0.03, 0));
      L.add(M(new THREE.CylinderGeometry(thick, thick * 0.85, 0.17, 8), O_, 0, -0.1, 0));
      L.add(M(ball(0.045, 1.3, 0.7, 1.05, 10), CR_, 0.015, -0.19, 0));
      for (const dz of [-0.02, 0, 0.02]) L.add(M(ball(0.008, 1, 1, 1, 4), PINK, 0.058, -0.2, dz, false));
    }
    // 头
    this.neck = new THREE.Group(); this.neck.position.set(0.27, 0.07, 0); this.body.add(this.neck);
    this.head = new THREE.Group(); this.head.rotation.order = 'YZX'; this.neck.add(this.head);
    const hd = new THREE.Group(); hd.position.set(0.07, 0.04, 0); hd.scale.set(o.head / o.body, o.head, o.head); this.head.add(hd);
    hd.add(M(ball(0.13, 0.95, 0.86, 1.05, 16), O_));
    for (const sz of [-1, 1]) hd.add(M(ball(0.06, 0.9, 0.85, 1, 10), O_, 0.03, -0.045, sz * 0.085));       // 腮帮子毛
    if (o.stripe) for (const [dy, dz, a] of [[0.105, 0, 0], [0.1, -0.035, 0.25], [0.1, 0.035, -0.25]]) { const s = M(new THREE.BoxGeometry(0.06, 0.015, 0.015), OD_, 0.03, dy, dz, false); s.rotation.set(a, 0, -0.5); hd.add(s); }   // 额头 M 字纹
    for (const sz of [-1, 1]) hd.add(M(ball(0.042, 0.9, 0.75, 1, 10), CR_, 0.105, -0.035, sz * 0.03, false));  // 鼓鼓的嘴套
    hd.add(M(ball(0.03, 0.9, 0.7, 1, 8), CR_, 0.1, -0.075, 0, false));
    hd.add(M(new THREE.ConeGeometry(0.018, 0.02, 3).rotateZ(Math.PI / 2 + Math.PI).rotateX(Math.PI / 2), PINK, 0.142, -0.012, 0, false));
    // 眼睛（四种画法，都不用竖瞳）：bead 豆豆眼 / happy 眯眯眼 / big 大眼幼猫 / dot 小黑点
    this.eyeOpen = []; this.eyeShut = [];
    for (const sz of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(0.11, o.eyes === 'big' ? 0.005 : 0.0, sz * (o.eyes === 'dot' ? 0.05 : 0.058)); e.rotation.y = -sz * 0.5; hd.add(e);
      if (o.eyes === 'bead') { e.add(M(ball(0.03, 0.55, 1.05, 1, 12), '#1d1a26', 0, 0, 0, false)); e.add(M(ball(0.009, 0.6, 1, 1, 6), '#ffffff', 0.016, 0.011, sz * 0.008, false)); e.add(M(ball(0.004, 0.6, 1, 1, 4), '#ffffff', 0.016, -0.01, -sz * 0.006, false)); }
      if (o.eyes === 'big') { e.add(M(ball(0.042, 0.5, 1.05, 1, 14), o.eyeColor, 0, 0, 0, false)); e.add(M(ball(0.03, 0.5, 1.05, 1, 12), '#1d1a26', 0.008, -0.004, 0, false)); e.add(M(ball(0.012, 0.6, 1, 1, 6), '#ffffff', 0.024, 0.014, sz * 0.01, false)); e.add(M(ball(0.006, 0.6, 1, 1, 4), '#ffffff', 0.024, -0.016, -sz * 0.008, false)); }
      if (o.eyes === 'dot') e.add(M(ball(0.017, 0.6, 1.1, 1, 8), '#1d1a26', 0, 0, 0, false));
      if (o.eyes === 'happy') { const arc = M(new THREE.TorusGeometry(0.022, 0.006, 4, 10, Math.PI), '#3a2a24', 0.005, -0.008, 0, false); arc.rotation.y = Math.PI / 2; e.add(arc); }
      this.eyeOpen.push(e);
      const sh = M(new THREE.TorusGeometry(0.022, 0.0045, 3, 8, Math.PI), '#4a3328', 0.123, 0.0, sz * 0.058, false); sh.rotation.set(0, Math.PI / 2 - sz * 0.5, Math.PI); hd.add(sh); this.eyeShut.push(sh);
    }
    // 平常的小嘴：ω 形（两个小弧）
    this.smile = new THREE.Group(); this.smile.position.set(0.138, -0.05, 0); this.smile.rotation.y = Math.PI / 2; hd.add(this.smile);
    for (const sz of [-1, 1]) { const w = M(new THREE.TorusGeometry(0.011, 0.003, 3, 8, Math.PI), '#7a4a40', sz * 0.011, 0, 0, false); w.rotation.z = Math.PI; this.smile.add(w); }
    for (const [c, x, y, z, r] of (o.headPatches || [])) hd.add(M(ball(r, 1, 0.8, 1, 10), c, x, y, z, false));
    // 嘴：哈欠 / 哈气时张开，里面有两颗小尖牙
    this.mouth = new THREE.Group(); this.mouth.position.set(0.118, -0.062, 0); hd.add(this.mouth);
    this.mouth.add(M(ball(0.032, 0.5, 1, 1, 10), '#8c2f3a', 0, 0, 0, false));
    for (const sz of [-1, 1]) this.mouth.add(M(new THREE.ConeGeometry(0.006, 0.018, 4).rotateZ(Math.PI), '#ffffff', 0.012, 0.016, sz * 0.014, false));
    // 耳朵（能转、能压平）
    this.ears = [];
    for (const sz of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(0.0, 0.085, sz * 0.068); ear.rotation.x = sz * 0.3; hd.add(ear);
      ear.scale.setScalar(o.earS); ear.add(M(new THREE.ConeGeometry(0.048, 0.1, 4).rotateY(Math.PI / 4), (o.earColors && o.earColors[sz < 0 ? 0 : 1]) || O_, 0, 0.045, 0));
      ear.add(M(new THREE.ConeGeometry(0.028, 0.065, 4).rotateY(Math.PI / 4), PINK, 0.014, 0.038, 0, false));
      ear.userData.sz = sz; this.ears.push(ear);
    }
    // 胡子：两边各三根
    for (const sz of [-1, 1]) for (const [dy, a] of [[-0.03, 0.12], [-0.042, 0], [-0.054, -0.12]]) {
      const w = M(new THREE.BoxGeometry(0.12, 0.004, 0.004), '#fff8ec', 0.125, dy, sz * 0.075, false); w.rotation.set(0, sz * -0.35, a); hd.add(w);
    }
    // 尾巴：七节，每节都是上一节的子节点，转角会累加成弯弯的尾巴
    this.tail = []; let parent = this.body, px = -0.28, py = 0.03;
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Group(); s.position.set(px, py, 0); parent.add(s); this.tail.push(s);
      const r = 0.042 - i * 0.002, tip = i >= 5;
      const tc = o.tailColors && o.tailColors[i], c1 = M(new THREE.CylinderGeometry(r, r, 0.075, 8).rotateZ(Math.PI / 2), tc || (tip ? OD_ : (i % 2 ? OD_ : O_)), -0.035, 0, 0), c2 = M(ball(r, 1, 1, 1, 8), tc || (tip ? OD_ : O_), -0.072, 0, 0);
      s.add(c1, c2); s.userData.meshes = [c1, c2];
      parent = s; px = -0.072; py = 0;
    }
  }
  // 逗它一下；返回要播的声音（main.js 来播）
  poke() {
    const now = this.time, quick = now - this.lastPoke < 3.2; this.lastPoke = now;
    const s = this.state;
    if (s === 'sleep' || s === 'turn') { this.go([['alert', 3.8], ['sleep', 0]]); return 'mrrp'; }
    if (s === 'alert') { this.go([['stand', 0.7], ['stretch', 1.7], ['sit', 5.5], ['sleep', 0]]); return 'meow'; }
    if (s === 'angry') { this.swat = 0.5; this.go([['angry', 1.6], ['stand', 0.6], ['turn', 1.4], ['sleep', 0]]); return 'hiss'; }
    if (quick || s === 'sit' || s === 'stand' || s === 'stretch') { this.swat = 0.5; this.go([['angry', 2.0], ['stand', 0.6], ['turn', 1.4], ['sleep', 0]]); return 'hiss'; }
    this.go([['alert', 3.5], ['sleep', 0]]); return 'mrrp';
  }
  go(list) { this.queue = list.slice(); this.next(); }
  next() {
    const [st, dur] = this.queue.shift() || ['sleep', 0]; this.state = st; this.t = dur || 1e9;
    if (st === 'turn') this.yawTarget += Math.PI;   // 扭头背对你
  }
  update(t, dt, cam) {
    this.time = t; this.ac += dt; if (this.ac < 0.1) return; const k = this.ac; this.ac = 0;
    this.t -= k; if (this.t <= 0 && this.queue.length) this.next();
    const target = POSES[this.state === 'turn' ? 'stand' : this.state], P = this.pose, a = 0.42;
    for (const key in target) P[key] += (target[key] - P[key]) * a;
    this.yawOff += (this.yawTarget - this.yawOff) * 0.25; this.root.rotation.y = this.baseYaw + this.yawOff;
    const breathe = Math.sin(t * (this.state === 'sleep' ? 1.7 : 3)) * 0.035;
    // 身体
    this.body.position.y = P.by; this.body.rotation.z = P.bp;
    this.torso.scale.set(1, P.arch * (1 + breathe), 1 + breathe * 0.6);
    this.legs.fl.rotation.z = P.lf + (this.state === 'sit' ? 0 : 0); this.legs.fr.rotation.z = P.lf;
    this.legs.bl.rotation.z = this.legs.br.rotation.z = P.lb;
    if (this.state === 'turn') { const w = Math.sin(t * 12) * 0.35; this.legs.fl.rotation.z = w; this.legs.br.rotation.z = w; this.legs.fr.rotation.z = -w; this.legs.bl.rotation.z = -w; }
    if (this.swat > 0) { this.swat -= k; this.legs.fl.rotation.z = 1.4 + Math.sin(this.swat * 20) * 0.4; this.legs.fl.rotation.x = -0.4; } else this.legs.fl.rotation.x = 0;
    // 头：看镜头（只转得动一定角度），睡觉时歪向一边搁在前爪上
    let yaw = 0.7;
    if (P.look > 0.5 && cam) { const p = this.root.worldToLocal(cam.position.clone()); yaw = Math.max(-1.3, Math.min(1.3, Math.atan2(-p.z, p.x))); }
    this.headYaw += (yaw - this.headYaw) * 0.4;
    this.neck.position.y = 0.07 + P.hd;
    this.head.rotation.set(this.state === 'sit' ? 0.2 * Math.sin(t * 0.7) : (this.state === 'sleep' ? 0.35 : 0), this.headYaw, P.hp);
    // 眼睛：睁着时偶尔眨眼；坐着看你时慢慢眨（猫的「我喜欢你」）
    this.blinkT -= k; let open = P.eye > 0.5;
    if (open) { const slow = this.state === 'sit'; if (this.blinkT < (slow ? 0.6 : 0.12)) open = false; if (this.blinkT < 0) this.blinkT = slow ? 2.6 : 2.5 + Math.random() * 3; }
    this.eyeOpen.forEach(e => e.visible = open); this.eyeShut.forEach(e => e.visible = !open);
    this.mouth.scale.setScalar(Math.max(0.001, P.mouth)); this.mouth.visible = P.mouth > 0.08; this.smile.visible = !this.mouth.visible;
    // 耳朵：压平 / 竖起；睡觉时偶尔抖一下
    this.earT -= k; let twitch = 0; if (this.earT < 0.15) twitch = 0.5; if (this.earT < 0) this.earT = 2.5 + Math.random() * 4;
    this.ears.forEach((e, i) => { e.rotation.z = P.ear * 0.9 + (i === 0 ? twitch : 0) * (this.state === 'sleep' ? 1 : 0.4); e.rotation.x = e.userData.sz * (0.3 - P.ear * 0.35); });
    // 尾巴：卷着包住身子 / 竖起来；尖端一直轻轻甩；生气时炸毛
    const swish = this.state === 'sit' || this.state === 'alert' ? 0.25 : (this.state === 'angry' ? 0.12 : 0.08);
    this.tail.forEach((s, i) => {
      s.rotation.y = P.curl + (i >= 3 ? Math.sin(t * 3 - i * 0.7) * swish : 0);
      s.rotation.z = -P.lift * (i < 3 ? 1 : 0.35);
      const f = 1 + (P.puff - 1) * 0.55; for (const m of s.userData.meshes) m.scale.set(1, f, f);
    });
  }
}
