// 游戏清单 + 五个程序化小画面（低分辨率绘制后放大，和游戏本身的像素风一致）。三版原型共用。
window.GAMES = [
  { id: 'naval', name: '二战大海战', en: 'WWII Naval Battle', genre: '海战 · 动作', status: '可试玩',
    tag: '从鱼雷艇一路升到战列舰', desc: '.io 风格的二战海战。鼠标瞄准、实时对炮，鱼雷、深弹、损管注水都有；单机就能和 AI 打 5v5 港湾攻防。',
    plat: ['电脑'], keys: [['鼠标', '瞄准'], ['左键', '开火'], ['W S', '车钟'], ['A D', '转舵']],
    img: 'img/naval1.jpg', bg: '#0d4a57', ink: '#ffffff', accent: '#ffcf4a', updated: '12-14', log: '加了 5v5 港湾攻防和音效试听台' },
  { id: 'race', name: '卡通赛车', en: 'Cartoon Racing', genre: '竞速', status: '可试玩',
    tag: '45 辆经典车，真实赛道', desc: '照着真实赛道做的二十多条路线，生涯模式一站一站跑上去。有专门的手机版，触屏也能开。',
    plat: ['电脑', '手机'], keys: [['↑ ↓', '油门刹车'], ['← →', '转向'], ['空格', '手刹']],
    img: null, bg: '#b8322a', ink: '#ffffff', accent: '#ffe07a', updated: '12-13', log: '一口气验收了二十多条真实赛道' },
  { id: 'critter', name: '小动物流水线', en: 'Critter Factory', genre: '解谜 · 经营', status: '可试玩',
    tag: '摆传送带，让小动物开工', desc: '等距格子小岛上拖传送带、摆小动物工位，把原料加工成订单要的萌物。一关一个点子，一到五分钟。',
    plat: ['手机', '电脑'], keys: [['拖动', '摆放'], ['点按', '旋转'], ['开工', '运行']],
    img: null, bg: '#ffb3cc', ink: '#3a1f2b', accent: '#5a2d8c', accInk: '#ffffff', updated: '12-14', log: '新关卡：配方树、种类小牌' },
  { id: 'town', name: '卡通小镇', en: 'cartoongta', genre: '开放世界', status: '风格样板',
    tag: '开车、开船、开飞机', desc: '俯视角像素风海岛小镇。能开车、开船、开直升机和飞机，走进汉堡餐厅、便利店和三层公寓。',
    plat: ['电脑'], keys: [['WASD', '移动'], ['F', '上下车'], ['E', '互动']],
    img: 'img/gta.jpg', bg: '#3f7a3a', ink: '#ffffff', accent: '#ffd84d', updated: '12-13', log: '机场岛、沙丘越野场和能进去的建筑' },
  { id: 'rts', name: '三国大地图', en: 'BigMap RTS', genre: '策略', status: '开发中',
    tag: '从天下缩放到单兵', desc: '照着东汉末真实地理做的超大地图即时战略。像地图 App 一样，从天下一路缩放到战场上的单个士兵。',
    plat: ['电脑'], keys: [['滚轮', '缩放'], ['拖动', '平移'], ['右键', '下令']],
    img: 'img/rts.jpg', bg: '#7a5a22', ink: '#ffffff', accent: '#f3d27a', updated: '12-14', log: '序章到亭长的主线机制' }
];

(function () {
  const TAU = Math.PI * 2;
  // 低分辨率缓冲：每个画面先画到小画布，再最近邻放大
  const bufs = new WeakMap();
  function lowres(target, lw, lh) {
    let b = bufs.get(target);
    if (!b || b.width !== lw || b.height !== lh) { b = document.createElement('canvas'); b.width = lw; b.height = lh; bufs.set(target, b); }
    return b;
  }
  function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function naval(g, w, h, t) {
    g.fillStyle = '#1f6f86'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) {
      const n = noise(x * 0.08 + t * 0.4, y * 0.08 + t * 0.2);
      if (n > 0.68) { g.fillStyle = 'rgba(190,235,240,0.35)'; g.fillRect(x, y, 2, 1); }
    }
    const isl = [[0.25, 0.3, 0.12], [0.78, 0.7, 0.09], [0.62, 0.2, 0.05]];
    for (const [ix, iy, r] of isl) {
      g.fillStyle = '#e8d6a0'; g.beginPath(); g.ellipse(ix * w, iy * h, r * w * 1.15, r * w * 0.8, 0.3, 0, TAU); g.fill();
      g.fillStyle = '#3d7d3a'; g.beginPath(); g.ellipse(ix * w, iy * h, r * w * 0.9, r * w * 0.6, 0.3, 0, TAU); g.fill();
      g.fillStyle = '#2e6230'; g.beginPath(); g.ellipse(ix * w - 2, iy * h - 1, r * w * 0.5, r * w * 0.35, 0.3, 0, TAU); g.fill();
    }
    const ships = [
      { cx: 0.5, cy: 0.55, rx: 0.3, ry: 0.22, sp: 0.18, ph: 0, len: 16, col: '#5d6670' },
      { cx: 0.45, cy: 0.5, rx: 0.22, ry: 0.3, sp: -0.14, ph: 2, len: 22, col: '#6e5a5a' },
      { cx: 0.55, cy: 0.6, rx: 0.36, ry: 0.16, sp: 0.1, ph: 4, len: 12, col: '#56605a' }
    ];
    const pos = (s, tt) => { const a = s.ph + tt * s.sp; return [s.cx * w + Math.cos(a) * s.rx * w, s.cy * h + Math.sin(a) * s.ry * h, a]; };
    for (const s of ships) {
      for (let k = 1; k < 14; k++) { const [x, y] = pos(s, t - k * 0.12); g.fillStyle = `rgba(255,255,255,${0.5 - k * 0.035})`; g.fillRect(x - 1, y - 1, 2 + (k > 6 ? 1 : 0), 2); }
      const [x, y] = pos(s, t), [x2, y2] = pos(s, t + 0.05), ang = Math.atan2(y2 - y, x2 - x);
      g.save(); g.translate(x, y); g.rotate(ang);
      g.fillStyle = s.col; g.beginPath(); g.moveTo(s.len / 2 + 3, 0); g.lineTo(s.len / 2, -3); g.lineTo(-s.len / 2, -3); g.lineTo(-s.len / 2, 3); g.lineTo(s.len / 2, 3); g.fill();
      g.fillStyle = '#c9c2b0'; g.fillRect(-3, -2, 6, 4); g.fillStyle = '#2b2b2b'; g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    const a = pos(ships[0], t), b = pos(ships[1], t), ph = (t * 0.7) % 1;
    const sx = a[0] + (b[0] - a[0]) * ph, sy = a[1] + (b[1] - a[1]) * ph - Math.sin(ph * Math.PI) * 18;
    g.fillStyle = '#ffd36a'; g.fillRect(sx - 1, sy - 1, 2, 2);
    if (ph > 0.85) { g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(b[0] + 4, b[1] + 3, (ph - 0.85) * 40, 0, TAU); g.stroke(); }
  }

  function trackPt(u, w, h) {
    const a = u * TAU;
    const r = 1 + 0.18 * Math.sin(a * 2) + 0.08 * Math.cos(a * 3);
    return [w / 2 + Math.cos(a) * w * 0.36 * r, h / 2 + Math.sin(a) * h * 0.3 * r];
  }
  function race(g, w, h, t) {
    g.fillStyle = '#5fae4e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#549f44' : '#6cbb5a'; g.fillRect(hash(i, 1) * w, hash(i, 2) * h, 3, 2); }
    const N = 120;
    g.lineJoin = 'round';
    g.strokeStyle = '#e8e2d0'; g.lineWidth = 17; g.beginPath();
    for (let i = 0; i <= N; i++) { const [x, y] = trackPt(i / N, w, h); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = '#4a4a55'; g.lineWidth = 13; g.stroke();
    const [sx, sy] = trackPt(0, w, h);
    for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff' : '#111'; g.fillRect(sx - 7 + k * 2.4, sy - 1, 2.4, 3); }
    const cars = ['#ff4d4d', '#ffd23f', '#3fa7ff', '#ffffff'];
    cars.forEach((c, i) => {
      const u = (t * (0.09 + i * 0.006) + i * 0.035) % 1, [x, y] = trackPt(u, w, h), [x2, y2] = trackPt(u + 0.003, w, h);
      const off = (i % 2 ? 2.5 : -2.5);
      g.save(); g.translate(x, y); g.rotate(Math.atan2(y2 - y, x2 - x)); g.translate(0, off);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-4, -1, 9, 5);
      g.fillStyle = c; g.fillRect(-5, -2, 10, 4); g.fillStyle = '#222'; g.fillRect(1, -1.5, 2, 3);
      g.restore();
    });
    for (let i = 0; i < 9; i++) { const x = hash(i, 9) * w, y = hash(i, 8) * h; g.fillStyle = '#2f7a35'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
  }

  function critter(g, w, h, t) {
    g.fillStyle = '#ffd6e4'; g.fillRect(0, 0, w, h);
    const tw = 22, th = 11, ox = w / 2, oy = h * 0.22;
    const iso = (i, j) => [ox + (i - j) * tw / 2, oy + (i + j) * th / 2];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      const [x, y] = iso(i, j);
      g.fillStyle = (i + j) % 2 ? '#fff6cf' : '#ffefb5';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + tw / 2, y + th / 2); g.lineTo(x, y + th); g.lineTo(x - tw / 2, y + th / 2); g.fill();
    }
    const path = [[0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [4, 1], [5, 1], [6, 1]];
    for (const [i, j] of path) { const [x, y] = iso(i, j); g.fillStyle = '#b9a6d8'; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + tw / 2 - 3, y + th / 2); g.lineTo(x, y + th - 2); g.lineTo(x - tw / 2 + 3, y + th / 2); g.fill(); }
    const L = path.length - 1;
    for (let k = 0; k < 5; k++) {
      const u = ((t * 0.9 + k * 1.7) % L), a = Math.floor(u), f = u - a;
      const [x1, y1] = iso(...path[a]), [x2, y2] = iso(...path[Math.min(a + 1, L)]);
      const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f + th / 2;
      const squash = 1 + 0.25 * Math.sin(t * 10 + k);
      g.fillStyle = a >= 3 ? '#ff7aa8' : '#ffffff'; g.beginPath(); g.ellipse(x, y - 3, 3.2 * squash, 3.2 / squash, 0, 0, TAU); g.fill();
    }
    const workers = [[3, 4, '#ffffff'], [2, 2, '#c58b5a'], [5, 0, '#ffe08a']];
    workers.forEach(([i, j, c], n) => {
      const [x, y] = iso(i, j), b = Math.abs(Math.sin(t * 4 + n)) * 3;
      g.fillStyle = 'rgba(80,40,60,0.18)'; g.beginPath(); g.ellipse(x, y + th / 2 + 1, 6, 2.5, 0, 0, TAU); g.fill();
      g.fillStyle = c; g.beginPath(); g.arc(x, y - 2 - b, 6, 0, TAU); g.fill();
      g.beginPath(); g.arc(x - 4, y - 8 - b, 2.4, 0, TAU); g.arc(x + 4, y - 8 - b, 2.4, 0, TAU); g.fill();
      g.fillStyle = '#3a1f2b'; g.fillRect(x - 2.5, y - 3 - b, 1.2, 1.2); g.fillRect(x + 1.5, y - 3 - b, 1.2, 1.2);
      g.fillStyle = '#ff8fb1'; g.fillRect(x - 4, y - 1 - b, 1.5, 1); g.fillRect(x + 3, y - 1 - b, 1.5, 1);
    });
  }

  function town(g, w, h, t) {
    g.fillStyle = '#6aa457'; g.fillRect(0, 0, w, h);
    const day = 0.5 + 0.5 * Math.sin(t * 0.25);
    const rows = [h * 0.35, h * 0.75], cols = [w * 0.3, w * 0.72];
    g.fillStyle = '#c9b892'; rows.forEach(y => g.fillRect(0, y - 8, w, 16)); cols.forEach(x => g.fillRect(x - 8, 0, 16, h));
    g.fillStyle = '#4d4b5c'; rows.forEach(y => g.fillRect(0, y - 6, w, 12)); cols.forEach(x => g.fillRect(x - 6, 0, 12, h));
    g.fillStyle = '#e8c54a'; rows.forEach(y => { for (let x = 0; x < w; x += 8) g.fillRect(x, y, 4, 1); });
    const houses = [[0.08, 0.08, '#b0563f'], [0.42, 0.1, '#4f7d6a'], [0.83, 0.08, '#5b5f7a'], [0.08, 0.5, '#4f7d6a'], [0.42, 0.48, '#b0563f'], [0.86, 0.5, '#7a5b3f'], [0.45, 0.85, '#5b5f7a']];
    houses.forEach(([x, y, c]) => { x *= w; y *= h;
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x + 3, y + 3, 22, 16);
      g.fillStyle = '#efe7da'; g.fillRect(x, y + 6, 22, 12); g.fillStyle = c; g.fillRect(x - 1, y, 24, 9); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - 1, y, 24, 3);
      g.fillStyle = day < 0.35 ? '#ffe28a' : '#3d5a7a'; g.fillRect(x + 4, y + 11, 3, 3); g.fillRect(x + 15, y + 11, 3, 3);
    });
    for (let i = 0; i < 14; i++) { const x = hash(i, 3) * w, y = hash(i, 4) * h; if (Math.abs(y - rows[0]) < 14 || Math.abs(y - rows[1]) < 14 || Math.abs(x - cols[0]) < 14 || Math.abs(x - cols[1]) < 14) continue; g.fillStyle = '#2f6b33'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); g.fillStyle = '#3f8a3f'; g.beginPath(); g.arc(x - 1, y - 1, 2.5, 0, TAU); g.fill(); }
    const cars = [['#ff8a3d', 0, 0.11, 0], ['#3d8bff', 1, -0.08, 2.5], ['#ffd23f', 2, 0.09, 1], ['#e8e8e8', 3, -0.12, 4]];
    cars.forEach(([c, lane, sp, ph]) => {
      const horiz = lane < 2; const L = horiz ? w : h; let p = ((t * sp * 2 + ph) % 1 + 1) % 1 * (L + 20) - 10;
      const x = horiz ? p : cols[lane - 2] + (sp > 0 ? 3 : -3), y = horiz ? rows[lane] + (sp > 0 ? 3 : -3) : p;
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 3, y - 1, horiz ? 9 : 5, horiz ? 5 : 9);
      g.fillStyle = c; horiz ? g.fillRect(x - 4, y - 2, 9, 4) : g.fillRect(x - 2, y - 4, 4, 9);
    });
    g.fillStyle = `rgba(30,20,70,${(1 - day) * 0.45})`; g.fillRect(0, 0, w, h);
  }

  let terr = null;
  function rts(g, w, h, t) {
    const z = 1 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.35));
    const cx = w / 2, cy = h / 2;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      const wx = (x - cx) / z + cx, wy = (y - cy) / z + cy;
      const n = noise(wx * 0.05, wy * 0.05) * 0.7 + noise(wx * 0.15, wy * 0.15) * 0.3;
      g.fillStyle = n > 0.72 ? '#5e7f3c' : n > 0.6 ? '#8fa851' : n > 0.4 ? '#c9cf8a' : '#d9d79c';
      g.fillRect(x, y, 2, 2);
    }
    g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
    g.strokeStyle = '#3d7fb0'; g.lineWidth = 3; g.beginPath();
    for (let x = -10; x <= w + 10; x += 6) { const y = h * 0.28 + Math.sin(x * 0.04) * 8; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.fillStyle = '#b5a89a'; g.fillRect(cx - 18, cy - 12, 36, 26); g.strokeStyle = '#5c4f44'; g.lineWidth = 2; g.strokeRect(cx - 18, cy - 12, 36, 26);
    g.fillStyle = '#d8c39a'; g.fillRect(cx - 18, cy, 36, 2); g.fillRect(cx - 1, cy - 12, 2, 26);
    const armies = [[0.15, 0.75, '#c0392b', 1], [0.85, 0.7, '#2c5aa0', -1]];
    armies.forEach(([ax, ay, c, dir]) => {
      const bx = ax * w + dir * ((t * 6) % 40), by = ay * h;
      for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { g.fillStyle = c; g.fillRect(bx + r * 3 * dir, by + k * 3 - 8, 2, 2); }
      g.fillStyle = '#fff'; g.fillRect(bx + 14 * dir, by - 14, 1, 7); g.fillStyle = c; g.fillRect(bx + 14 * dir, by - 14, 5 * dir, 3);
    });
    g.restore();
  }

  window.SIMS = { naval, race, critter, town, rts };
  // 把某个游戏的画面画到 canvas 上（自动按画布尺寸选低分辨率）
  window.drawSim = function (canvas, id, t, px) {
    const W = canvas.width, H = canvas.height; if (!W || !H) return;
    const s = px || 4; const lw = Math.max(64, Math.round(W / s)), lh = Math.max(36, Math.round(H / s));
    const b = lowres(canvas, lw, lh), g = b.getContext('2d');
    g.setTransform(lw / 192, 0, 0, lh / 108, 0, 0); g.imageSmoothingEnabled = false;
    window.SIMS[id](g, 192, 108, t);
    const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(b, 0, 0, W, H);
  };
})();
