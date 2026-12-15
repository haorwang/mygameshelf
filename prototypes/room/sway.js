// 听歌晃头的参数化模型（调参台和房间共用）。
// 思路：不是一条固定的正弦，而是一段一段地「晃过去、晃回来」：每一下的幅度和时长都带点随机，
// 偶尔歇一会儿不晃；跟拍程度 > 0 时每一下大致落在拍子上，但会早一点或晚一点，像人不像节拍器。
// 输出是绝对角度（弧度），每帧直接 set 到单独的一层上，不要在 10fps 的男孩动画上用 +=。
export const PARAMS = [
  // key, 中文, min, max, step, 单位
  ['tilt', '左右歪头幅度', 0, 6, 0.1, '°'],
  ['yaw', '跟着转头幅度', 0, 5, 0.1, '°'],
  ['period', '晃一个来回多久', 0.2, 2, 0.05, '秒'],
  ['irr', '不精确程度', 0, 1, 0.05, ''],
  ['pause', '时不时停下来', 0, 1, 0.05, ''],
  ['beat', '跟拍程度', 0, 1, 0.05, ''],
  ['body', '身体一起晃', 0, 1, 0.05, '']
];
export const DEFAULTS = { kind: 'swing', tilt: 4.8, yaw: 1.6, period: 1.2, irr: 0.5, pause: 0.2, beat: 0, body: 0, step10: false };

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const D = Math.PI / 180;

export class Sway {
  constructor(p, seed = 1) {
    this.p = Object.assign({}, DEFAULTS, p); this.r = rng(seed);
    this.cur = 0; this.from = 0; this.to = 0; this.u = 1; this.dur = 0.5; this.skew = 1; this.rest = false;
    this.side = this.r() < 0.5 ? 1 : -1; this.yawV = 0; this.on = 0; this.clock = 0; this.held = null; this.lastStep = -1;
    this.ph = [this.r() * 6, this.r() * 6, this.r() * 6];
    this.out = { roll: 0, yaw: 0, body: 0 };
  }
  // 下一段：晃到另一边，或者歇一会儿
  next(songT, beatLen) {
    const p = this.p, R = () => this.r() * 2 - 1, irr = p.irr;
    this.from = this.cur; this.u = 0;
    if (!this.rest && this.r() < p.pause * 0.35) {
      this.rest = true; this.to = this.cur * 0.25 + R() * 0.12; this.dur = 1.2 + this.r() * 3.2 * (0.4 + p.pause); this.skew = 1; return;
    }
    this.rest = false; this.side = -this.side;
    this.to = this.side * (1 + R() * 0.55 * irr);
    let d = p.period / 2 * (1 + R() * 0.45 * irr);
    if (p.beat > 0 && beatLen > 0) {   // 大致落在拍子上：找离「本来想结束的时刻」最近的拍子，再随手早一点晚一点
      let end = Math.round((songT + d) / beatLen) * beatLen; if (end < songT + beatLen * 0.5) end += beatLen;
      end += R() * 0.09 * (0.3 + irr);
      d = d + (end - songT - d) * p.beat;
    }
    this.dur = Math.max(0.08, d);
    this.skew = 1 + R() * 0.35 * irr;     // 有的一下先快后慢，有的先慢后快
  }
  // fade：开始/停下来时淡入淡出的快慢（每秒），回头看人时用快一点的
  update(dt, active, songT, beatLen, fade = 0.9) {
    const p = this.p; this.clock += dt;
    this.on += ((active ? 1 : 0) - this.on) * Math.min(1, dt * fade);
    let roll, yawT;
    if (p.kind === 'sines') {   // 线上现在这版：两条正弦叠在一起
      // 不精确程度 > 0 时：时间轴轻轻地快慢变化、幅度一阵大一阵小，就不像节拍器了
      const w = 1.7 * 3.7 / p.period, c = this.clock, t = c + p.irr * 0.22 * p.period * Math.sin(c * 0.6 + this.ph[0]);
      const amp = 1 + p.irr * 0.35 * Math.sin(c * 0.41 + this.ph[1]) * Math.sin(c * 0.23 + this.ph[2]);
      roll = (Math.sin(t * w) * 0.7 + Math.sin(t * w * 0.53 + 1.3) * 0.3) * p.tilt * D * amp;
      yawT = Math.sin(t * w * 0.47 + 0.5) * p.yaw * D * amp; this.yawV = yawT;
    } else {
      this.u += dt / this.dur; if (this.u >= 1) { this.cur = this.to; this.next(songT, beatLen); }
      const u = Math.pow(Math.min(1, this.u), this.skew), e = 0.5 - 0.5 * Math.cos(Math.PI * u);
      this.cur = this.from + (this.to - this.from) * e;
      const t = this.clock, n = (Math.sin(t * 2.3 + this.ph[0]) + Math.sin(t * 3.7 + this.ph[1])) * 0.5;
      roll = (this.cur + n * 0.15 * p.irr) * p.tilt * D;
      yawT = (this.cur * 0.8 + Math.sin(t * 0.61 + this.ph[2]) * 0.4 * p.irr) * p.yaw * D;
      this.yawV += (yawT - this.yawV) * Math.min(1, dt * 2.2);     // 转头比歪头慢半拍
    }
    let o = { roll: roll * (1 - p.body * 0.6) * this.on, yaw: this.yawV * this.on, body: roll * p.body * 0.8 * this.on };
    if (p.step10) { const s = Math.floor(this.clock * 10); if (s !== this.lastStep || !this.held) { this.lastStep = s; this.held = o; } o = this.held; }
    this.out = o; return o;
  }
  // 头相对世界的歪头角（度），画小曲线用
  headDeg() { return (this.out.roll + this.out.body) / D; }
}
