// 卧室场景：一间被住得很满的青春期男孩房间。单位约 1 米，比例跟卡通 GTA 一样放大了约 1.3 倍。
// v3 布局（从上往下看，z 负方向是后墙）：床头靠前墙左角（「躺在床上」机位就在枕头上），
// 后墙从左到右：窗 + 画架、游戏架、电视柜；男孩和游戏机在房间中间，离床上的镜头三四米。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { PAL, FB, toon, glow, box, rbox, canvasTex, spherify, taper } from './kit.js';

export const ROOM = { W: 7.2, D: 5.6, H: 4.0 };
const X0 = -ROOM.W / 2, X1 = ROOM.W / 2, Z0 = -ROOM.D / 2, Z1 = ROOM.D / 2, H = ROOM.H, T = 0.3;
export const WIN = { x: -2.3, w: 1.9, y0: 1.2, y1: 3.2 };
// 主要家具的位置
const BEDX = -2.62, BEDZ = Z1 - 1.52;          // 床（转了 180°，床头在 z = Z1）
const SHX = 0.0;                               // 游戏架（后墙）
const TVX = 1.95, TVZ = Z0 + 0.6;              // 电视柜（后墙）
const CX = 0.75, CZ = -0.7, CR = 0.15;        // 游戏机（地上）
export const LAYOUT = { bean: [1.75, 0.45], boyFace: [TVX, TVZ] };
// 画架 v5：小一号，在左墙边书桌前、离床再远一点。画板上夹着一叠纸，最上面那张是 180×150 的谷歌小长方形广告（HTML 覆盖层）
export const EASEL = { x: -2.7, z: -1.05, cy: 1.26, w: 1.3, h: 1.16, tilt: 0.1 };

const hit = (obj, id, label) => { obj.userData.hit = { id, label }; return obj; };

export function buildRoom(scene, camHint) {
  const R = { clickables: [], spin: [], anim: [] };
  const add = (f) => { scene.add(f.g || f); return f; };
  const click = (f, id, label) => { hit(f.g || f, id, label); R.clickables.push(f.g || f); return f; };

  // ---------------- 墙、地板、天花板
  const shell = new FB();
  const wallMat = toon('#9fd3c7', { pattern: 'stars' });      // 薄荷绿星星墙纸
  const wallMat2 = toon('#f2d38a', { pattern: 'stripes' });   // 黄色条纹墙（右墙）
  shell.b(ROOM.W + 2 * T, 0.2, ROOM.D + 2 * T, toon('#c99566', { pattern: 'plank' }), 0, -0.2, 0);
  shell.b(ROOM.W + 2 * T, 0.2, ROOM.D + 2 * T, toon('#f4efe4'), 0, H, 0, false);
  const wl = WIN.x - WIN.w / 2, wr = WIN.x + WIN.w / 2;
  shell.b(wl - X0 + T, H, T, wallMat, (X0 - T + wl) / 2, 0, Z0 - T / 2);
  shell.b(X1 + T - wr, H, T, wallMat, (wr + X1 + T) / 2, 0, Z0 - T / 2);
  shell.b(WIN.w, WIN.y0, T, wallMat, WIN.x, 0, Z0 - T / 2);
  shell.b(WIN.w, H - WIN.y1, T, wallMat, WIN.x, WIN.y1, Z0 - T / 2);
  shell.b(T, H, ROOM.D, wallMat, X0 - T / 2, 0, 0);
  shell.b(T, H, ROOM.D, wallMat2, X1 + T / 2, 0, 0);
  shell.b(ROOM.W, H, T, wallMat, 0, 0, Z1 + T / 2);
  for (const [w, d, x, z] of [[ROOM.W, 0.06, 0, Z0 + 0.03], [ROOM.W, 0.06, 0, Z1 - 0.03], [0.06, ROOM.D, X0 + 0.03, 0], [0.06, ROOM.D, X1 - 0.03, 0]]) shell.b(w, 0.18, d, PAL.white, x, 0, z, false);
  // 窗框、窗台、窗帘
  shell.rb(WIN.w + 0.3, 0.12, 0.45, 0.03, PAL.white, WIN.x, WIN.y0 - 0.06, Z0 + 0.1);
  shell.b(WIN.w + 0.2, 0.12, 0.16, PAL.white, WIN.x, WIN.y1, Z0 - 0.1, false);
  for (const sx of [-1, 1]) shell.b(0.1, WIN.y1 - WIN.y0, 0.16, PAL.white, WIN.x + sx * (WIN.w / 2 - 0.05), WIN.y0, Z0 - 0.1, false);
  shell.b(0.07, WIN.y1 - WIN.y0, 0.1, PAL.white, WIN.x, WIN.y0, Z0 - 0.1, false);
  shell.b(WIN.w, 0.07, 0.1, PAL.white, WIN.x, (WIN.y0 + WIN.y1) / 2, Z0 - 0.1, false);
  shell.b(WIN.w + 1.0, 0.06, 0.06, PAL.woodDark, WIN.x + 0.05, WIN.y1 + 0.3, Z0 + 0.15, false);
  for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) shell.rb(0.17, WIN.y1 + 0.25 - 0.85, 0.14, 0.05, i % 2 ? '#d65745' : '#e8705f', WIN.x + sx * (WIN.w / 2 + 0.06 + i * 0.15), 0.85, Z0 + 0.15 + (i % 2) * 0.05);
  // 窗台上：仙人掌、小鸭子
  shell.cyl(0.11, 0.16, PAL.pot, WIN.x - 0.55, WIN.y0, Z0 + 0.15, 10); shell.cyl(0.06, 0.3, '#5f9a4c', WIN.x - 0.55, WIN.y0 + 0.14, Z0 + 0.15, 8);
  shell.ball(0.09, '#ffd23f', WIN.x + 0.5, WIN.y0 + 0.1, Z0 + 0.15, 1); shell.ball(0.06, '#ffd23f', WIN.x + 0.56, WIN.y0 + 0.21, Z0 + 0.17, 1); shell.b(0.05, 0.03, 0.06, PAL.orange, WIN.x + 0.6, WIN.y0 + 0.19, Z0 + 0.22, false);
  // 暖气片
  for (let i = 0; i < 7; i++) shell.rb(0.12, 0.7, 0.14, 0.04, PAL.white, WIN.x - 0.6 + i * 0.2, 0.25, Z0 + 0.1);
  add(shell);

  // ---------------- 窗外：街对面的屋顶、棕榈树、海、广告牌
  const out = new FB();
  out.b(60, 0.2, 40, '#87a55b', 0, -3.2, -26, false);
  out.b(80, 0.1, 30, '#4fa8a8', 0, -3.0, -48, false);
  const houses = [[-9, -12, '#e2a99a', '#b4534a'], [-3.6, -16, '#e8cf86', '#5f8a6a'], [4.5, -13, '#8fb2c9', '#8d8c94'], [10, -17, '#a9cdb6', '#8a5a44'], [-14, -18, '#e7dcc2', '#b4534a']];
  for (const [x, z, c, r] of houses) { out.b(5, 5, 4, toon(c), x, -3.1, z); out.b(5.6, 0.6, 4.6, r, x, 1.9, z); }
  const winLit = glow('#2f4a63', '#ffd27a', 1.2);
  for (const [x, z] of houses) for (const dx of [-1.4, 1.4]) out.b(0.8, 0.9, 0.05, winLit, x + dx, -0.6, z + 2.03, false);
  for (const [x, z, h] of [[-6, -10, 6], [-1.5, -9.5, 5], [5.5, -11, 6.5], [-3.8, -20, 7]]) {
    out.cyl(0.18, h, '#7a5236', x, -3.1, z, 6, 0.24);
    for (let i = 0; i < 6; i++) { const lf = out.b(2.2, 0.1, 0.6, i % 2 ? '#6fa34f' : '#86b05a', x, -3.1 + h, z); lf.geometry.translate(1.1, 0, 0); lf.rotation.set(0, i * 1.05, -0.35); }
  }
  // 街对面的广告牌：现在是装饰，画的是工作室的新游戏海报
  const bbT = canvasTex(80, 64, g => {
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 80, 64); g.fillStyle = '#ff6b9a'; g.fillRect(0, 50, 80, 14);
    if (window.brandLogo) g.drawImage(window.brandLogo(40, { res: 20 }), 6, 6, 40, 40);
    g.fillStyle = '#1d1a2f'; g.font = 'bold 11px sans-serif'; g.fillText('NEW', 50, 22); g.fillText('GAME!', 48, 36);
    g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.fillText((window.BRAND && BRAND.get().full) || '', 40, 60);
  });
  const BB = { x: WIN.x - 0.4, y: 2.3, z: -9, w: 4.8, h: 3.8 };
  out.b(0.25, 3.4, 0.25, PAL.steel, BB.x - 1.6, -3.1, BB.z - 0.2); out.b(0.25, 3.4, 0.25, PAL.steel, BB.x + 1.6, -3.1, BB.z - 0.2);
  out.b(BB.w + 0.4, BB.h + 0.4, 0.3, '#3b3a45', BB.x, BB.y - BB.h / 2 - 0.2, BB.z - 0.15);
  const bbm = new THREE.Mesh(new THREE.PlaneGeometry(BB.w, BB.h), toon('#ffffff', { map: bbT, unique: true })); bbm.position.set(BB.x, BB.y, BB.z + 0.03); out.g.add(bbm);
  out.b(BB.w + 0.6, 0.1, 0.6, PAL.steel, BB.x, BB.y - BB.h / 2 - 0.35, BB.z + 0.3, false);
  for (const dx of [-1.4, 0, 1.4]) out.b(0.2, 0.2, 0.4, glow('#c9c7cf', '#fff1c9', 2), BB.x + dx, BB.y + BB.h / 2 + 0.2, BB.z + 0.3, false);
  add(out);
  R.sky = canvasTex(4, 64, () => {});
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), new THREE.MeshBasicMaterial({ map: R.sky }));
  sky.position.set(0, 10, -55); scene.add(sky);
  R.sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 16), new THREE.MeshBasicMaterial({ color: '#fff3c2' })); R.sun.position.set(-8, 9, -50); scene.add(R.sun);
  R.stars = new THREE.Group(); for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.25), new THREE.MeshBasicMaterial({ color: '#fff8d8' })); s.position.set((Math.random() - .5) * 90, 4 + Math.random() * 28, -54); R.stars.add(s); } scene.add(R.stars);

  // ---------------- 地毯
  const rug = new FB();
  rug.rb(4.0, 0.03, 3.0, 0.01, '#e08a4a', 0.6, 0, -0.55, false);
  rug.rb(3.6, 0.035, 2.6, 0.01, toon('#f2d38a', { pattern: 'check' }), 0.6, 0, -0.55, false);
  const round = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.04, 24), toon('#e04e5b')); round.position.set(-1.3, 0.02, 1.5); round.receiveShadow = true; rug.add(round, false);
  add(rug);

  // ---------------- 书桌（左墙后角，桌面朝房间）
  const desk = new FB().at(X0 + 0.48, 0, Z0 + 1.0, Math.PI / 2);
  desk.rb(1.9, 0.08, 0.95, 0.02, PAL.woodLight, 0, 0.98, 0);
  desk.rb(0.55, 0.98, 0.9, 0.02, PAL.woodLight, 0.65, 0, 0); for (const y of [0.25, 0.6]) desk.rb(0.45, 0.04, 0.03, 0.01, PAL.woodDark, 0.65, y, 0.46, false);
  desk.b(0.08, 0.98, 0.9, PAL.woodDark, -0.9, 0, 0);
  desk.cyl(0.14, 0.04, PAL.red, -0.55, 1.06, -0.15, 10); desk.cyl(0.03, 0.45, PAL.red, -0.55, 1.08, -0.15, 6);
  const shade = desk.cyl(0.13, 0.22, glow('#e04e5b', '#ffe0a0', 1.5), -0.45, 1.5, -0.08, 12, 0.2); shade.rotation.z = -0.5;
  const comic = ['#d65745', '#3fa39b', '#ffd23f', '#5d7fb8', '#e09aa4'];
  for (let i = 0; i < 5; i++) { const m = desk.rb(0.5, 0.05, 0.36, 0.01, comic[i], 0.2, 1.06 + i * 0.05, -0.1); m.rotation.y = (i * 37 % 7 - 3) * 0.05; }
  desk.cyl(0.08, 0.2, '#5d7fb8', 0.75, 1.06, -0.25, 10); for (const [dx, c] of [[-0.03, '#ffd23f'], [0.02, PAL.red], [0.04, '#6f9a64']]) { const p = desk.b(0.025, 0.3, 0.025, c, 0.75 + dx, 1.12, -0.25, false); p.rotation.z = dx * 4; }
  desk.cyl(0.06, 0.05, PAL.woodDark, -0.05, 1.06, -0.3, 8); desk.cyl(0.01, 0.2, PAL.chrome, -0.05, 1.1, -0.3, 4); desk.ball(0.17, '#4fa8a8', -0.05, 1.42, -0.3, 2);
  desk.cyl(0.055, 0.15, '#e04e5b', 0.45, 1.06, 0.15, 10);
  const nb = desk.b(0.42, 0.025, 0.3, PAL.white, -0.2, 1.06, 0.18, false); nb.rotation.y = 0.25;
  desk.b(0.08, 0.36, 0.08, PAL.white, -0.78, 1.06, -0.3); desk.b(0.1, 0.1, 0.1, PAL.red, -0.78, 1.42, -0.3); for (const sx of [-1, 1]) desk.b(0.16, 0.1, 0.03, PAL.red, -0.78 + sx * 0.06, 1.06, -0.3, false);
  add(desk);
  const chair = new FB().at(X0 + 1.3, 0, Z0 + 0.42, -1.9);
  chair.cyl(0.32, 0.05, PAL.black, 0, 0.05, 0, 5); chair.cyl(0.04, 0.5, PAL.black, 0, 0.08, 0, 6);
  chair.rb(0.7, 0.12, 0.7, 0.05, '#5d7fb8', 0, 0.55, 0); chair.rb(0.7, 0.75, 0.1, 0.05, '#5d7fb8', 0, 0.68, 0.32);
  const hoodieOnChair = chair.rb(0.72, 0.45, 0.16, 0.06, PAL.navy, 0, 0.95, 0.38); hoodieOnChair.rotation.x = 0.2;
  add(chair);

  // ---------------- 画架（广告位）：画布正对床上的镜头，真广告是盖在画布上的 HTML
  {
    const E = EASEL, cam = camHint || new THREE.Vector3(-2.6, 1.75, 2.05);
    const eg = new FB().at(E.x, 0, E.z, Math.atan2(cam.x - E.x, cam.z - E.z));
    const pine = '#d9a066', pineD = '#a8724a';
    const leg = (a, b, r = 0.03, c = pine) => {
      const d = b.clone().sub(a), m = new THREE.Mesh(rbox(r * 2, d.length(), r * 2, r * 0.6, 1), toon(c));
      m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; eg.g.add(m); return m;
    };
    const top = E.cy + E.h / 2 + 0.22;
    leg(new THREE.Vector3(-0.38, 0, 0.16), new THREE.Vector3(-0.06, top, -0.06));
    leg(new THREE.Vector3(0.38, 0, 0.16), new THREE.Vector3(0.06, top, -0.06));
    leg(new THREE.Vector3(0, 0, -0.55), new THREE.Vector3(0, top - 0.08, -0.1));
    leg(new THREE.Vector3(-0.22, 0.45, 0.08), new THREE.Vector3(0.22, 0.45, 0.08), 0.02, pineD); // 横撑
    const cv = new THREE.Group(); cv.position.set(0, E.cy, 0.02); cv.rotation.x = -E.tilt; eg.g.add(cv);
    const board = new THREE.Mesh(rbox(E.w, E.h, 0.05, 0.015, 1), toon('#f4efe4')); board.castShadow = true; cv.add(board);
    // 画布上一张画了一半的画：海边、太阳、棕榈树，右下角还只有铅笔稿
    const paint = canvasTex(70, 58, g => {
      g.fillStyle = '#f7f2e6'; g.fillRect(0, 0, 70, 58);
      const sk = g.createLinearGradient(0, 0, 0, 32); sk.addColorStop(0, '#7ccbe8'); sk.addColorStop(1, '#ffd7a8'); g.fillStyle = sk; g.fillRect(3, 3, 64, 30);
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(48, 15, 7, 0, 7); g.fill();
      g.fillStyle = '#3fa39b'; g.fillRect(3, 31, 64, 9); g.fillStyle = '#9fe0dc'; for (let x = 6; x < 64; x += 9) g.fillRect(x, 34, 4, 1);
      g.fillStyle = '#f2d38a'; g.fillRect(3, 40, 40, 15);
      g.fillStyle = '#7a5236'; g.fillRect(16, 20, 2, 22); g.fillStyle = '#6fa34f'; for (const [dx, dy] of [[-7, -1], [3, -2], [-4, -4], [1, 1]]) g.fillRect(16 + dx, 18 + dy, 7, 2);
      g.fillStyle = '#f2a541'; g.fillRect(26, 46, 9, 4); g.fillRect(33, 44, 4, 3); // 小橘猫
      g.strokeStyle = '#b9b2a4'; g.lineWidth = 1; g.strokeRect(46.5, 42.5, 16, 10); g.beginPath(); g.moveTo(46, 42); g.lineTo(54, 36); g.lineTo(63, 42); g.stroke();
      g.fillStyle = '#e04e5b'; g.fillRect(8, 6, 3, 3); g.fillStyle = '#5d7fb8'; g.fillRect(58, 50, 5, 2);
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(E.w - 0.04, E.h - 0.04), toon('#ffffff', { map: paint, unique: true })); face.position.z = 0.027; cv.add(face);
    // 托板、颜料管、顶上的夹子
    const ledge = new THREE.Mesh(rbox(E.w + 0.16, 0.05, 0.2, 0.015, 1), toon(pine)); ledge.position.set(0, -E.h / 2 - 0.03, 0.06); ledge.castShadow = true; cv.add(ledge);
    for (const [x, c] of [[-0.42, '#e04e5b'], [-0.31, '#ffd23f'], [0.33, '#3fa39b'], [0.44, '#5d7fb8']]) { const tb = new THREE.Mesh(rbox(0.1, 0.04, 0.04, 0.015, 1), toon(c)); tb.position.set(x, -E.h / 2 + 0.01, 0.09); tb.rotation.y = x; cv.add(tb); }
    const clamp = new THREE.Mesh(rbox(0.2, 0.08, 0.1, 0.02, 1), toon(pineD)); clamp.position.set(0, E.h / 2 + 0.03, 0); cv.add(clamp);
    // 旁边的小凳子：调色板、笔筒
    const SX = 0.8; eg.rb(0.42, 0.05, 0.42, 0.02, '#e04e5b', SX, 0.5, 0.25); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) eg.cyl(0.025, 0.5, PAL.chrome, SX + sx * 0.16, 0, 0.25 + sz * 0.16, 6);
    const pal = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), toon('#e8c9a0')); pal.scale.set(1.2, 1, 0.85); pal.position.set(SX - 0.05, 0.56, 0.22); eg.g.add(pal);
    for (const [dx, dz, c] of [[-0.12, -0.05, '#e04e5b'], [-0.04, -0.11, '#ffd23f'], [0.07, -0.1, '#3fa39b'], [0.14, 0.0, '#5d7fb8'], [0.08, 0.09, '#f4efe4']]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 8), toon(c)); b.position.set(SX - 0.05 + dx, 0.575, 0.22 + dz); eg.g.add(b); }
    eg.cyl(0.07, 0.16, '#9fd3c7', SX + 0.13, 0.55, 0.38, 10);
    for (const [dx, c] of [[-0.02, '#e04e5b'], [0.02, '#3fa39b'], [0.0, '#ffd23f']]) { const p = eg.b(0.015, 0.28, 0.015, PAL.woodLight, SX + 0.13 + dx, 0.62, 0.38, false); p.rotation.z = dx * 6; eg.b(0.025, 0.04, 0.025, c, SX + 0.13 + dx * 2.2, 0.88, 0.38, false); }
    // 地上的颜料点
    for (const [x, z, r, c] of [[0.25, 0.35, 0.08, '#e04e5b'], [-0.3, 0.45, 0.05, '#3fa39b'], [0.5, 0.6, 0.05, '#ffd23f'], [-0.1, 0.65, 0.04, '#5d7fb8']]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 9), toon(c)); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.045, z); eg.g.add(d); }
    click(eg, 'easel', '画架 · 画布就是广告位');
    add(eg);
    eg.g.updateMatrixWorld(true);
    // 画板上用图钉、夹子固定着一叠纸：底下两张歪着露边，最上面那张正着——广告就印在这张纸上（HTML 盖在它的投影中间）
    const SW = E.w - 0.1, SH = E.h - 0.12, SY = -0.02;
    const paperTex = (lined, tint) => canvasTex(48, 42, g => {
      g.fillStyle = tint; g.fillRect(0, 0, 48, 42);
      if (lined) { g.fillStyle = '#e3d6b8'; for (let y = 6; y < 42; y += 5) g.fillRect(2, y, 44, 1); g.fillStyle = '#f0a8a8'; g.fillRect(6, 0, 1, 42); }
      g.fillStyle = '#00000014'; g.fillRect(0, 41, 48, 1); g.fillRect(47, 0, 1, 42);
    });
    const sheet = (w, h, x, y, z, rz, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: tex, unique: true })); m.position.set(x, y, z); m.rotation.z = rz; cv.add(m); return m; };
    sheet(SW * 0.92, SH * 0.95, -0.07, SY - 0.06, 0.034, 0.13, paperTex(false, '#e9c9a0'));
    sheet(SW * 0.95, SH * 0.96, 0.08, SY - 0.03, 0.038, -0.09, paperTex(true, '#fff0c8'));
    { const top = sheet(SW, SH, 0, SY, 0.042, 0, paperTex(false, '#fbf8f1')); const gm = glow('#ffffff', '#6a6290', 0.55); gm.map = top.material.map; top.material = gm; }   // 夜里纸微微泛光，广告周围不至于一片黑
    for (const [x, c] of [[-SW / 2 + 0.07, '#e04e5b'], [SW / 2 - 0.07, '#3fa39b']]) {
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), toon(c)); pin.scale.z = 0.7; pin.position.set(x, SY + SH / 2 - 0.06, 0.06); pin.castShadow = true; cv.add(pin);
    }
    const bclip = new THREE.Mesh(rbox(0.16, 0.08, 0.04, 0.012, 1), toon('#2a2933')); bclip.position.set(0, SY + SH / 2 - 0.005, 0.06); cv.add(bclip);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 4, 10, Math.PI), toon(PAL.chrome)); loop.position.set(0, SY + SH / 2 + 0.03, 0.07); loop.rotation.x = -0.5; cv.add(loop);
    eg.g.updateMatrixWorld(true);
    // 广告投影用最上面那张纸（留出顶上图钉夹子那一条）
    R.adQuad = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => cv.localToWorld(new THREE.Vector3(sx * (SW / 2 - 0.02), SY + (sy > 0 ? SH / 2 - 0.1 : -SH / 2 + 0.02), 0.045)));
    R.adNormal = new THREE.Vector3(0, 0, 1).transformDirection(cv.matrixWorld);
    R.adCenter = cv.localToWorld(new THREE.Vector3(0, SY - 0.04, 0.045));
  }

  // ---------------- 电视柜 + 老电视
  const tv = new FB().at(TVX, 0, TVZ);
  tv.rb(2.2, 0.62, 0.85, 0.03, PAL.woodDark, 0, 0, 0); tv.b(2.0, 0.04, 0.04, PAL.woodLight, 0, 0.32, 0.43, false);
  for (let i = 0; i < 6; i++) tv.b(0.12, 0.22, 0.2, ['#2a2933', '#3b3a45', '#e04e5b'][i % 3], -0.8 + i * 0.14, 0.06, 0.3, false); // 录像带
  tv.rb(1.6, 1.25, 0.62, 0.12, '#cbbf9f', 0, 0.62, 0.19);   // 机壳前半（圆角）
  const tube = new THREE.Mesh(taper(1.4, 0.6, 0.8, 0.4, 0.6), toon('#b9ad8c')); tube.rotation.x = -Math.PI / 2; tube.position.set(0, 0.62 + 0.6, -0.12); tube.castShadow = true; tv.add(tube); // 显像管屁股
  tv.rb(1.62, 0.14, 0.64, 0.05, '#8f6a4a', 0, 0.62, 0.19);  // 木纹底条
  tv.rb(1.22, 0.97, 0.08, 0.06, '#2a2933', -0.12, 0.76, 0.5); // 屏框
  for (let i = 0; i < 6; i++) tv.b(0.2, 0.012, 0.01, '#9e9478', 0.62, 1.05 - i * 0.03, 0.505, false); // 喇叭格栅
  R.tvTex = canvasTex(160, 120, () => {});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.82), new THREE.MeshBasicMaterial({ map: R.tvTex }));
  screen.position.set(-0.12, 0.62 + 0.15 + 0.475, 0.56); tv.g.add(screen); R.screen = screen;
  for (const y of [1.45, 1.2, 0.95]) tv.cyl(0.06, 0.05, '#3b3a45', 0.62, 0, 0, 8).position.set(0.62, y, 0.53);
  tv.g.children.slice(-3).forEach(k => { k.rotation.x = Math.PI / 2; });
  tv.b(0.24, 0.06, 0.03, '#3b3a45', 0.62, 0.7, 0.54, false);
  // 兔耳天线
  tv.b(0.3, 0.08, 0.2, '#3b3a45', 0, 1.87, -0.1);
  for (const sx of [-1, 1]) { const a = tv.cyl(0.015, 0.9, PAL.chrome, 0, 0, 0, 4); a.position.set(sx * 0.05, 1.95 + 0.4, -0.1); a.rotation.z = sx * -0.5; }
  // 电视上：贴纸、小盆栽、奖杯
  tv.b(0.25, 0.25, 0.02, '#ffd23f', 0.6, 1.5, 0.5, false);
  tv.cyl(0.1, 0.14, PAL.pot, -0.6, 1.87, 0.2, 8); tv.ball(0.15, PAL.leaf, -0.6, 2.1, 0.2, 0);
  click(tv, 'tv', '电视 · 先去旁边的游戏架挑一盘卡带');
  add(tv); R.tv = tv;

  // ---------------- 游戏机（老式插卡机，原创外形）+ 手柄
  const con = new FB().at(CX, 0, CZ, CR);
  con.rb(0.95, 0.22, 0.7, 0.05, '#ddd6c8', 0, 0.02, 0);
  con.rb(0.97, 0.07, 0.72, 0.03, '#bcb3a3', 0, 0.02, 0);
  con.rb(0.58, 0.07, 0.32, 0.025, '#3b3a45', 0, 0.22, -0.1);    // 卡带槽
  con.b(0.5, 0.02, 0.06, '#2a2933', 0, 0.29, -0.1, false);
  con.rb(0.14, 0.05, 0.08, 0.02, PAL.red, -0.32, 0.23, 0.22); con.rb(0.14, 0.05, 0.08, 0.02, '#8c8996', 0.3, 0.23, 0.22);
  for (let i = 0; i < 4; i++) con.b(0.02, 0.012, 0.36, '#c9c0b0', 0.2 + i * 0.05, 0.24, -0.05, false); // 散热槽
  con.b(0.04, 0.04, 0.02, glow('#e04e5b', '#ff3b3b', 2), -0.38, 0.14, 0.36, false);
  const lab = canvasTex(32, 8, (g) => { g.fillStyle = '#ddd6c8'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#e04e5b'; g.fillRect(1, 2, 3, 4); g.fillStyle = '#3b3a45'; g.font = 'bold 7px monospace'; g.fillText('HW-8', 6, 7); });
  const labM = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.08), toon('#ffffff', { map: lab, unique: true })); labM.position.set(0.15, 0.14, 0.355); con.g.add(labM);
  R.slot = new THREE.Vector3(CX - Math.sin(CR) * 0.1, 0.3, CZ - Math.cos(CR) * 0.1);
  // 地上的第二个手柄 + 线
  const pad2 = gamepad('#ddd6c8'); pad2.position.set(CX - 0.75, 0.06, CZ + 0.35); pad2.rotation.y = 0.5; scene.add(pad2);
  cord(scene, new THREE.Vector3(CX - 0.4, 0.08, CZ + 0.2), new THREE.Vector3(CX - 0.62, 0.06, CZ + 0.32));
  cord(scene, new THREE.Vector3(CX + 0.2, 0.08, CZ - 0.35), new THREE.Vector3(TVX - 0.5, 0.05, TVZ + 0.43));
  click(con, 'console', '游戏机 · 卡带在后面的游戏架上');
  add(con); R.console = con;

  // ---------------- 游戏架（后墙正中）：木框展示柜，每层底下有灯条，中间一层是五盘主打卡带
  const SX = SHX, SZ = Z0 + 0.32, SW = 1.8, SH = 3.0, SD = 0.62;
  const sh = new FB().at(SX, 0, SZ);
  const wood = toon('#d9a066', { pattern: 'plank' }), woodD = '#8a5a3a', back = toon('#2d3a5c', { pattern: 'peg' });
  sh.b(SW, 0.14, SD - 0.04, woodD, 0, 0, 0);                                    // 底座
  for (const sx of [-1, 1]) { sh.b(0.08, SH, SD, wood, sx * (SW / 2 - 0.04), 0, 0); sh.b(0.1, SH, 0.03, woodD, sx * (SW / 2 - 0.04), 0, SD / 2, false); }
  sh.b(SW + 0.12, 0.09, SD + 0.08, wood, 0, SH, 0); sh.b(SW + 0.16, 0.05, SD + 0.1, woodD, 0, SH + 0.09, 0); // 顶板 + 线脚
  sh.b(SW - 0.16, SH - 0.14, 0.04, back, 0, 0.14, -SD / 2 + 0.03, false);        // 洞洞板背板
  const LV = [0.14, 0.74, 1.34, 1.94, 2.5];
  const ledC = ['#ff6b9a', '#3fd0ff', '#ffd23f', '#7dff8a'];
  LV.slice(1).forEach((y, k) => {
    sh.b(SW - 0.16, 0.05, SD - 0.06, wood, 0, y, 0);
    sh.b(SW - 0.16, 0.06, 0.03, woodD, 0, y - 0.01, SD / 2 - 0.03, false);      // 前沿收边
    sh.b(SW - 0.24, 0.015, 0.02, glow('#f4efe4', ledC[k], 2.2), 0, y - 0.025, SD / 2 - 0.08, false); // 灯条
  });
  R.shelfLeds = true;
  // 第 0 层：两个抽屉 + 小标签
  for (const sx of [-1, 1]) {
    sh.b(SW / 2 - 0.14, 0.5, 0.03, '#e7c08a', sx * (SW / 4 - 0.02), 0.19, SD / 2 - 0.02);
    sh.b(0.22, 0.04, 0.05, PAL.chrome, sx * (SW / 4 - 0.02), 0.46, SD / 2 + 0.01, false);
    sh.b(0.2, 0.08, 0.01, PAL.white, sx * (SW / 4 - 0.02), 0.56, SD / 2 + 0.005, false);
  }
  // 第 1 层：一排游戏盒（书脊朝外），最后两盒歪着
  const spine = (c, k) => canvasTex(4, 32, g => { g.fillStyle = c; g.fillRect(0, 0, 4, 32); g.fillStyle = '#ffffff'; g.fillRect(0, 4, 4, 2); g.fillStyle = ['#ffd23f', '#1d1a2f', '#ffffff'][k % 3]; g.fillRect(1, 9 + (k % 4) * 3, 2, 10); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 28, 4, 4); });
  const caseCols = ['#e04e5b', '#3d4f7a', '#ffd23f', '#3fa39b', '#7d62b8', '#ee7a2c', '#2a2933', '#e09aa4', '#5d7fb8', '#6f9a64', '#e04e5b', '#f4efe4'];
  let cx = -SW / 2 + 0.14;
  caseCols.forEach((c, k) => {
    const w = k % 4 === 3 ? 0.1 : 0.075;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.46, 0.38), [toon(c), toon(c), toon(c), toon(c), toon('#ffffff', { map: spine(c, k), unique: true }), toon(c)]);
    m.position.set(cx + w / 2, 0.79 + 0.23, 0.02); if (k >= 10) { m.rotation.z = -0.28; m.position.x += 0.08; m.position.y -= 0.02; }
    m.castShadow = true; sh.g.add(m); cx += w + 0.008;
  });
  sh.b(0.06, 0.3, 0.3, PAL.chrome, cx + 0.32, 0.79, 0.02); // 书立
  sh.b(0.28, 0.08, 0.3, '#3b3a45', cx + 0.2, 0.79, 0.02); sh.b(0.24, 0.06, 0.26, '#8c8996', cx + 0.2, 0.87, 0.02); // 叠着的旧主机手柄盒
  // 第 2 层：五盘主打卡带的亚克力小支架 + 名牌（卡带本身另外放，能被拿出来）
  R.cartHome = (i) => new THREE.Vector3(SX - 0.64 + i * 0.32, 1.39 + 0.19, SZ + 0.06);
  (window.GAMES || []).forEach((g, i) => {
    const x = -0.64 + i * 0.32;
    sh.b(0.22, 0.04, 0.2, toon('#d8eef2'), x, 1.39, 0.0, false);
    const st = sh.b(0.2, 0.3, 0.02, toon('#cfe6ec'), x, 1.42, -0.06, false); st.rotation.x = -0.15;
    const tag = canvasTex(24, 8, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 24, 8); c.fillStyle = g.accent; c.fillRect(0, 0, 3, 8); c.fillStyle = '#1d1a2f'; c.font = 'bold 6px sans-serif'; c.fillText(g.name.slice(0, 4), 4, 7); });
    const tm = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.07), toon('#ffffff', { map: tag, unique: true })); tm.position.set(x, 1.4, SD / 2 - 0.01); tm.rotation.x = -0.5; sh.g.add(tm);
  });
  // 主打层顶上一条暖光射灯
  sh.b(SW - 0.3, 0.03, 0.04, glow('#f4efe4', '#fff1c9', 2.5), 0, 1.89, 0.1, false);
  // 第 3 层：奖杯、魔方、小车、机器人、红卫衣小手办、骰子、小船
  sh.cyl(0.1, 0.05, '#c99a3a', -0.68, 2.0, 0.05, 8); sh.cyl(0.03, 0.12, '#e2b54a', -0.68, 2.05, 0.05, 6); sh.cyl(0.13, 0.17, '#e2b54a', -0.68, 2.17, 0.05, 10, 0.06);
  for (const sx of [-1, 1]) { const h = sh.cyl(0.035, 0.08, '#e2b54a', -0.68 + sx * 0.14, 2.24, 0.05, 6); h.rotation.z = Math.PI / 2; }
  const rub = canvasTex(9, 9, g => { const cs = ['#e04e5b', '#ffd23f', '#3fa39b', '#f4efe4', '#ee7a2c', '#5d7fb8']; for (let i = 0; i < 9; i++) { g.fillStyle = '#1d1a2f'; g.fillRect((i % 3) * 3, (i / 3 | 0) * 3, 3, 3); g.fillStyle = cs[(i * 5) % 6]; g.fillRect((i % 3) * 3, (i / 3 | 0) * 3, 2, 2); } });
  const rc = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), toon('#ffffff', { map: rub, unique: true })); rc.position.set(-0.38, 2.07, 0.1); rc.rotation.y = 0.5; rc.castShadow = true; sh.g.add(rc);
  sh.b(0.32, 0.1, 0.18, '#e04e5b', -0.05, 2.02, 0.12); sh.b(0.16, 0.08, 0.16, '#2b3644', -0.07, 2.12, 0.12);
  for (const dx of [-0.1, 0.1]) { const w = sh.cyl(0.045, 0.2, PAL.black, dx - 0.05, 1.99, 0.12, 8); w.rotation.x = Math.PI / 2; w.position.y = 2.02; }
  sh.b(0.18, 0.22, 0.14, '#a7a6b0', 0.28, 1.99, 0.05); sh.b(0.14, 0.12, 0.12, '#c9c7cf', 0.28, 2.21, 0.05); sh.b(0.02, 0.08, 0.02, PAL.red, 0.28, 2.33, 0.05, false);
  sh.b(0.03, 0.03, 0.01, glow('#3fd0ff', '#3fd0ff', 2), 0.25, 2.27, 0.115, false); sh.b(0.03, 0.03, 0.01, glow('#3fd0ff', '#3fd0ff', 2), 0.31, 2.27, 0.115, false);
  // 红卫衣小手办（就是房间里那个男孩）
  sh.b(0.12, 0.12, 0.08, PAL.red, 0.55, 1.99, 0.1); sh.b(0.1, 0.06, 0.07, PAL.jeans, 0.55, 1.99, 0.1); sh.ball(0.08, PAL.skin, 0.55, 2.19, 0.1, 1); sh.ball(0.085, PAL.hair, 0.55, 2.22, 0.08, 0);
  sh.b(0.08, 0.08, 0.08, PAL.white, 0.73, 1.99, 0.15).rotation.y = 0.4; sh.b(0.08, 0.08, 0.08, PAL.red, 0.68, 1.99, 0.02).rotation.y = 0.9;
  // 顶上：霓虹招牌、篮球、仙人掌
  const neon = canvasTex(96, 24, g => {
    g.fillStyle = '#1d1a2f'; g.fillRect(0, 0, 96, 24); g.strokeStyle = '#ff6b9a'; g.lineWidth = 1; g.strokeRect(1.5, 1.5, 93, 21);
    g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillStyle = '#ff6b9a'; g.fillText('GAMES', 48, 17); g.fillStyle = '#ffe3ef'; g.fillText('GAMES', 48, 16);
  });
  sh.b(1.2, 0.34, 0.06, '#1d1a2f', -0.15, SH + 0.14, -0.05);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.3), new THREE.MeshBasicMaterial({ map: neon })); sg.position.set(-0.15, SH + 0.31, -0.015); sh.g.add(sg); R.shelfSign = sg;
  sh.ball(0.2, '#ee7a2c', 0.62, SH + 0.34, 0.05, 1);
  sh.cyl(0.07, 0.1, PAL.pot, 0.62, SH + 0.14, -0.15, 8);
  // 侧板贴纸
  for (const [y, z, c, r] of [[1.2, 0.1, '#ffd23f', 0.3], [1.7, -0.12, '#3fd0ff', -0.2], [0.8, -0.05, '#ff6b9a', 0.1]]) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.09, 5), toon(c)); st.position.set(-SW / 2 - 0.005, y, z); st.rotation.set(0, -Math.PI / 2, r); sh.g.add(st); }
  click(sh, 'shelf', '游戏架 · 点一下看卡带');
  add(sh); R.shelf = sh;

  // ---------------- 床（左墙）+ 床头柜 + 猫
  const bed = new FB().at(BEDX, 0, BEDZ, Math.PI);   // 床头靠前墙（镜头身后），床尾朝房间
  const knit = toon('#5d7fb8', { pattern: 'knit' });
  bed.rb(1.9, 0.3, 2.8, 0.04, PAL.woodDark, 0, 0.1, 0);                         // 床架
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bed.b(0.1, 0.12, 0.1, PAL.woodDark, sx * 0.85, 0, sz * 1.3, false);
  bed.rb(1.8, 0.3, 2.66, 0.09, '#f4efe4', 0, 0.38, 0.05);                         // 床垫
  bed.rb(1.82, 0.05, 2.5, 0.02, '#cfe6ec', 0, 0.4, 0.1, false);                  // 床单滚边
  const blanket = bed.rb(1.92, 0.12, 1.9, 0.06, knit, 0.02, 0.66, 0.42); blanket.rotation.y = 0.03;
  const drape = bed.rb(0.07, 0.46, 1.86, 0.035, knit, -0.96, 0.3, 0.44); drape.rotation.z = 0.06; // 被子垂到床边
  bed.rb(1.9, 0.04, 0.12, 0.02, '#f4efe4', 0.02, 0.76, 1.35, false);              // 被头翻边
  const fold = bed.rb(1.35, 0.24, 0.66, 0.11, knit, 0.15, 0.7, -0.38); fold.rotation.set(0.1, 0.35, 0.06);
  const pil = bed.rb(0.95, 0.2, 0.55, 0.1, '#f4efe4', 0.12, 0.7, -1.02); pil.rotation.set(0.05, 0.15, 0.02);
  const pil2 = bed.rb(0.85, 0.48, 0.18, 0.09, toon('#e04e5b', { pattern: 'stripes' }), 0.3, 0.68, -1.25); pil2.rotation.set(-0.25, -0.1, 0.05);
  bed.rb(1.98, 1.3, 0.14, 0.05, PAL.woodDark, 0, 0, -1.45);                       // 床头板
  bed.rb(2.06, 0.08, 0.2, 0.03, '#8a5a3a', 0, 1.3, -1.45);
  for (let i = 0; i < 5; i++) bed.rb(0.22, 0.75, 0.03, 0.02, '#8a5a3a', -0.72 + i * 0.36, 0.45, -1.37, false);
  // 毛绒小动物（流水线游戏的彩蛋）
  bed.ball(0.2, '#ffb3cc', 0.55, 0.95, -0.9, 2); bed.ball(0.15, '#ffb3cc', 0.55, 1.22, -0.9, 2);
  for (const sx of [-1, 1]) bed.ball(0.06, '#ffb3cc', 0.55 + sx * 0.1, 1.36, -0.9, 1);
  bed.ball(0.05, '#fff0f4', 0.55, 1.2, -0.77, 1);
  // 掌机 + 漫画
  const gb = bed.rb(0.22, 0.05, 0.34, 0.025, '#8c8996', 0.45, 0.78, 0.2); gb.rotation.y = -0.4;
  const gbs = bed.b(0.15, 0.005, 0.12, glow('#3d4f7a', '#9fe08a', 1.2), 0, 0, 0, false); gbs.position.set(0.45 - Math.sin(-0.4) * 0.07, 0.835, 0.2 - Math.cos(-0.4) * 0.07); gbs.rotation.y = -0.4;
  const cm = bed.rb(0.45, 0.03, 0.32, 0.01, '#ffd23f', -0.2, 0.78, 0.65); cm.rotation.y = 0.5;
  add(bed);
  // 猫：橘猫，蜷成一团睡在被子上，尾巴绕到前面，肚子一起一伏
  const cat = new FB().at(BEDX + 0.3, 0.8, BEDZ - 1.0, -1.25);
  const tabby = canvasTex(48, 24, g => {
    g.fillStyle = '#f2a541'; g.fillRect(0, 0, 48, 24);
    g.fillStyle = '#d8832c'; for (let x = 0; x < 48; x += 6) { g.fillRect(x, 0, 2, 15); g.fillRect(x + 1, 15, 1, 3); }
    g.fillStyle = '#fbe3bd'; g.fillRect(0, 19, 48, 5);
  });
  const catM = toon('#ffffff', { map: tabby, unique: true }), catPlain = toon('#f2a541'), white = toon('#fbe9cf');
  const cb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12).rotateZ(Math.PI / 2), catM); cb.scale.set(1.25, 0.58, 0.95); cb.position.y = 0.16; cb.castShadow = true; cat.add(cb); // 球的两极朝头尾，花纹变成一圈圈横纹
  const head = new THREE.Group(); head.position.set(0.3, 0.17, 0.17); head.rotation.set(0, 0.5, -0.15); cat.g.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), catPlain); hm.scale.set(1, 0.86, 1.05); hm.castShadow = true; head.add(hm);
  for (const dz of [-0.045, 0, 0.045]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.022), toon('#d8832c')); st.position.set(0.06, 0.12, dz); st.rotation.z = -0.5; head.add(st); }
  const muz = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), white); muz.scale.set(0.7, 0.6, 1); muz.position.set(0.12, -0.03, 0); head.add(muz);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), toon('#e07a8a')); nose.position.set(0.17, -0.005, 0); head.add(nose);
  for (const sz of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 4), catPlain); e.position.set(0.0, 0.13, sz * 0.075); e.rotation.set(sz * 0.35, 0, -0.15); head.add(e);
    const ei = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 4), toon('#f5b3b8')); ei.position.set(0.02, 0.12, sz * 0.075); ei.rotation.set(sz * 0.35, 0, -0.15); head.add(ei);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.008, 0.045), toon('#2a2933')); eye.position.set(0.145, 0.03, sz * 0.055); eye.rotation.y = sz * 0.3; head.add(eye); // 闭着眼
  }
  for (const sz of [0.05, 0.13]) { const pw = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), white); pw.scale.set(1.3, 0.6, 1); pw.position.set(0.36, 0.03, sz + 0.12); cat.add(pw); }
  const tail = new THREE.Group(); tail.position.set(-0.34, 0.06, 0); cat.g.add(tail);
  const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.06, 0, 0.18), new THREE.Vector3(0.1, 0, 0.32), new THREE.Vector3(0.38, 0, 0.34), new THREE.Vector3(0.55, 0.02, 0.28)]);
  const tm = new THREE.Mesh(new THREE.TubeGeometry(tc, 20, 0.05, 8), catPlain); tm.castShadow = true; tail.add(tm);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), toon('#d8832c')); tip.position.set(0.55, 0.02, 0.28); tail.add(tip);
  R.anim.push(t => { tail.rotation.y = Math.sin(t * 1.1) * 0.08; tip.position.y = 0.02 + Math.max(0, Math.sin(t * 2.2)) * 0.03; head.rotation.z = -0.15 + Math.sin(t * 0.8) * 0.02; cb.scale.y = 0.58 + Math.sin(t * 1.6) * 0.025; });
  click(cat, 'cat', '猫 · 在睡觉，别吵它');
  add(cat); R.cat = cat;

  // ---------------- 床头柜（床头右边）+ 熔岩灯、闹钟
  const ns = new FB().at(BEDX + 1.35, 0, Z1 - 0.36, Math.PI);
  ns.rb(0.7, 0.75, 0.6, 0.03, PAL.woodLight, 0, 0, 0); ns.b(0.5, 0.05, 0.04, PAL.woodDark, 0, 0.45, 0.3, false);
  ns.rb(0.26, 0.18, 0.14, 0.05, PAL.red, 0.12, 0.75, 0); for (const sx of [-1, 1]) ns.ball(0.06, PAL.chrome, 0.12 + sx * 0.08, 0.97, 0, 1);
  ns.b(0.18, 0.1, 0.02, glow('#1d1a2f', '#3fff7a', 2), 0.12, 0.79, 0.075, false);
  ns.cyl(0.09, 0.08, PAL.chrome, -0.16, 0.75, -0.05, 12, 0.1); ns.cyl(0.07, 0.36, glow('#ff8fb8', '#ff6b9a', 1.4), -0.16, 0.83, -0.05, 12, 0.09); ns.cyl(0.04, 0.08, PAL.chrome, -0.16, 1.19, -0.05, 12, 0.07);
  for (const [y, r] of [[0.95, 0.04], [1.08, 0.03]]) ns.ball(r, glow('#ffd23f', '#ffb03f', 1.6), -0.16, y, -0.05, 1);
  add(ns);

  // ---------------- 左墙：海报（床上方）、三角旗、日历、书桌上方的搁板
  R.posters = [];
  const posterGames = ['naval', 'town', 'rts'];
  posterGames.forEach((id, i) => {
    const g = (window.GAMES || []).find(x => x.id === id); if (!g) return;
    const tex = canvasTex(64, 88, (c) => {
      c.fillStyle = g.bg; c.fillRect(0, 0, 64, 88);
      const sc = document.createElement('canvas'); sc.width = 96; sc.height = 54; window.drawSim && drawSim(sc, id, 3 + i, 1);
      c.drawImage(sc, 16, 0, 64, 54, 4, 4, 56, 48);
      c.fillStyle = g.accent; c.fillRect(4, 56, 56, 2);
      c.fillStyle = g.ink; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillText(g.name, 32, 72); c.font = '6px monospace'; c.fillText(g.en.toUpperCase().slice(0, 16), 32, 82);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.17), toon('#ffffff', { map: tex, unique: true }));
    m.rotation.y = Math.PI / 2; m.rotation.z = (i - 1) * 0.04; m.position.set(X0 + 0.02, 2.5 + (i % 2) * 0.15, -0.35 + i * 0.95);
    hit(m, 'poster:' + id, '海报 · ' + g.name + ' · 点一下直接玩'); R.clickables.push(m); scene.add(m); R.posters.push(m);
  });
  const pen = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.2, 3), toon('#e04e5b')); pen.scale.x = 0.15; pen.rotation.set(Math.PI / 2, 0, 0); pen.castShadow = true;
  pen.position.set(X0 + 0.06, 3.45, 2.3); scene.add(pen);
  const cal = canvasTex(24, 30, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 24, 30); g.fillStyle = '#e04e5b'; g.fillRect(0, 0, 24, 7); g.fillStyle = '#ccc'; for (let i = 0; i < 20; i++) g.fillRect(2 + (i % 5) * 4, 10 + (i / 5 | 0) * 5, 3, 3); g.fillStyle = '#e04e5b'; g.fillRect(14, 20, 3, 3); });
  const calM = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.56), toon('#ffffff', { map: cal, unique: true })); calM.rotation.y = Math.PI / 2; calM.position.set(X0 + 0.02, 1.75, -1.0); scene.add(calM);
  const ws = new FB().at(X0 + 0.15, 0, -2.0, Math.PI / 2);
  ws.rb(1.5, 0.05, 0.3, 0.015, PAL.woodLight, 0, 2.3, 0); for (const dx of [-0.55, 0.55]) ws.b(0.04, 0.18, 0.22, PAL.woodDark, dx, 2.12, -0.03, false);
  const bookC = ['#e04e5b', '#5d7fb8', '#ffd23f', '#3fa39b', '#7d62b8', '#ee7a2c', '#f4efe4'];
  let bx = -0.7; bookC.forEach((c, k) => { const bh = 0.24 + (k * 7 % 4) * 0.03, bw = 0.05 + (k % 3) * 0.015; ws.rb(bw, bh, 0.2, 0.008, c, bx, 2.35, 0); bx += bw + 0.008; });
  ws.cyl(0.05, 0.03, '#c99a3a', 0.15, 2.35, 0, 10); ws.cyl(0.02, 0.08, '#e2b54a', 0.15, 2.38, 0, 6); ws.ball(0.07, '#e2b54a', 0.15, 2.52, 0, 1);
  ws.cyl(0.06, 0.08, PAL.pot, 0.5, 2.35, 0, 10); ws.ball(0.09, PAL.leafLight, 0.5, 2.5, 0, 1);
  add(ws);

  // ---------------- 后墙：电视上方的闪电霓虹、吊兰
  const bolt = new THREE.Shape(); [[0.05, 0.42], [-0.2, -0.02], [-0.02, -0.02], [-0.12, -0.42], [0.2, 0.08], [0.02, 0.08], [0.14, 0.42]].forEach(([x, y], i) => i ? bolt.lineTo(x, y) : bolt.moveTo(x, y));
  const bm = new THREE.Mesh(new THREE.ExtrudeGeometry(bolt, { depth: 0.04, bevelEnabled: false }), glow('#ffe36b', '#ffd23f', 1.2, 0.5)); bm.position.set(TVX + 0.7, 2.75, Z0 + 0.04); scene.add(bm);
  const neonT = canvasTex(64, 16, g => { g.fillStyle = '#1d1a2f'; g.fillRect(0, 0, 64, 16); g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.fillStyle = '#3fd0ff'; g.fillText('GAME ON', 32, 12); g.fillStyle = '#d8f6ff'; g.fillText('GAME ON', 32, 11); });
  const no = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.28), new THREE.MeshBasicMaterial({ map: neonT })); no.position.set(TVX - 0.25, 2.8, Z0 + 0.03); scene.add(no);
  const hang = new FB().at(WIN.x + WIN.w / 2 + 0.32, 0, Z0 + 0.35);
  for (const [dx, dz] of [[-0.12, 0], [0.12, 0], [0, 0.12]]) { const s = hang.b(0.012, H - 2.75, 0.012, '#e7dcc2', dx * 0.5, 2.75, dz * 0.5, false); s.rotation.z = dx * 0.4; }
  hang.cyl(0.16, 0.2, '#f4efe4', 0, 2.55, 0, 12, 0.12);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, l = 0.35 + (i % 3) * 0.2; const v = hang.rb(0.05, l, 0.05, 0.02, i % 2 ? PAL.leaf : PAL.leafLight, Math.cos(a) * 0.16, 2.75 - l, Math.sin(a) * 0.16); v.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); hang.ball(0.06, PAL.leafLight, Math.cos(a) * 0.17, 2.72 - l, Math.sin(a) * 0.17, 1); }
  hang.ball(0.17, PAL.leaf, 0, 2.78, 0, 1);
  add(hang);

  // ---------------- 右墙：音箱 + 电吉他、海报、软木板 + 小冰箱、滑板架、挂钟、挂钩
  const amp = new FB().at(X1 - 0.3, 0, -1.25, -Math.PI / 2);
  amp.rb(0.8, 0.65, 0.45, 0.04, PAL.black, 0, 0, 0); amp.b(0.66, 0.45, 0.02, '#4a4855', 0, 0.06, 0.23, false); amp.b(0.66, 0.06, 0.02, PAL.chrome, 0, 0.55, 0.23, false);
  for (let i = 0; i < 4; i++) amp.cyl(0.025, 0.02, PAL.chrome, -0.24 + i * 0.1, 0.58, 0.24, 8).rotation.x = Math.PI / 2;
  add(amp);
  const gt = new FB().at(X1 - 0.25, 0, -0.45, -Math.PI / 2);
  const gbody = gt.rb(0.6, 0.72, 0.1, 0.05, '#e04e5b', 0, 0.05, 0); gbody.rotation.z = 0.18;
  gt.b(0.36, 0.2, 0.012, PAL.white, -0.02, 0.3, 0.056, false).rotation.z = 0.18;
  const neck = gt.rb(0.08, 1.0, 0.06, 0.02, PAL.woodLight, -0.15, 0.7, 0.02); neck.rotation.z = 0.18;
  gt.rb(0.14, 0.2, 0.07, 0.03, PAL.woodDark, -0.33, 1.66, 0.02).rotation.z = 0.18;
  add(gt);
  const brandP = canvasTex(64, 80, (g) => {
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 64, 80);
    if (window.brandLogo) g.drawImage(window.brandLogo(48, { res: 24 }), 8, 6, 48, 48);
    g.fillStyle = '#1d1a2f'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText((window.BRAND && BRAND.get().full) || '', 32, 66); g.font = '6px monospace'; g.fillText('FAN CLUB', 32, 75);
  });
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.07), toon('#ffffff', { map: brandP, unique: true })); pp.rotation.y = -Math.PI / 2; pp.position.set(X1 - 0.02, 2.55, -1.3); scene.add(pp);
  const cork = new FB().at(X1 - 0.04, 1.75, 0.35, -Math.PI / 2);
  cork.rb(1.3, 0.95, 0.05, 0.015, '#c99566', 0, 0, 0); cork.b(1.2, 0.85, 0.06, toon('#d9a86a', { pattern: 'speckle' }), 0, 0.05, 0, false);
  for (const [x, y, c, w, h, r] of [[-0.4, 0.52, '#ffffff', 0.28, 0.34, 0.1], [-0.05, 0.58, '#ffd23f', 0.24, 0.24, -0.08], [0.32, 0.5, '#9fd3c7', 0.32, 0.26, 0.05], [-0.28, 0.22, '#e09aa4', 0.28, 0.2, -0.12], [0.18, 0.2, '#ffffff', 0.36, 0.24, 0.06]]) { const n = cork.b(w, h, 0.01, c, x, y - h / 2, 0.035, false); n.rotation.z = r; cork.ball(0.02, PAL.red, x, y - 0.03, 0.05, 0); }
  add(cork);
  // 小冰箱（贴满贴纸）+ 上面的收音机
  const fr = new FB().at(X1 - 0.36, 0, 0.35, -Math.PI / 2);
  fr.rb(0.62, 0.9, 0.6, 0.07, '#7fc8c0', 0, 0.04, 0); fr.rb(0.58, 0.04, 0.02, 0.01, '#5ea59d', 0, 0.62, 0.3, false);
  fr.rb(0.05, 0.3, 0.05, 0.02, PAL.chrome, 0.22, 0.25, 0.32);
  for (const [x, y, c, s] of [[-0.12, 0.35, '#ffd23f', 0.09], [0.05, 0.18, '#ff6b9a', 0.07], [-0.15, 0.78, '#f4efe4', 0.06], [0.08, 0.75, '#e04e5b', 0.07], [-0.05, 0.5, '#5d7fb8', 0.05]]) { const st = new THREE.Mesh(new THREE.CircleGeometry(s, 6), toon(c)); st.position.set(x, y, 0.305); st.rotation.z = x * 5; fr.add(st, false); }
  fr.rb(0.5, 0.26, 0.2, 0.05, '#e04e5b', -0.02, 0.94, -0.05); for (const sx of [-1, 1]) { const sp = fr.cyl(0.07, 0.02, '#3b3a45', -0.02 + sx * 0.15, 0, 0, 12); sp.rotation.x = Math.PI / 2; sp.position.set(-0.02 + sx * 0.15, 1.07, 0.06); }
  fr.b(0.42, 0.02, 0.02, PAL.chrome, -0.02, 1.22, -0.05, false); fr.cyl(0.06, 0.2, '#ffd23f', 0.22, 0.94, -0.18, 10);
  add(fr);
  // 滑板架：两块板挂在墙上，花面朝外
  const deckTex = (draw) => { const t = canvasTex(16, 48, draw); t.repeat.set(1 / 0.42, 1 / 1.3); t.offset.set(0.5, 0.5); return t; };
  const decks = [
    deckTex(g => { g.fillStyle = '#3fa39b'; g.fillRect(0, 0, 16, 48); g.fillStyle = '#ffd23f'; for (let y = 0; y < 48; y += 8) { g.fillRect(0, y, 8, 4); g.fillRect(8, y + 4, 8, 4); } g.fillStyle = '#1d1a2f'; g.fillRect(4, 20, 8, 8); g.fillStyle = '#fff'; g.fillRect(5, 22, 2, 2); g.fillRect(9, 22, 2, 2); }),
    deckTex(g => { g.fillStyle = '#1d1a2f'; g.fillRect(0, 0, 16, 48); g.fillStyle = '#ff6b3f'; for (let i = 0; i < 6; i++) g.fillRect(2 + (i % 3) * 4, 10 + i * 4, 4, 14 - i); g.fillStyle = '#ffd23f'; g.fillRect(5, 30, 6, 10); g.fillStyle = '#fff'; g.fillRect(6, 4, 4, 3); })
  ];
  [[1.55, decks[0]], [2.15, decks[1]]].forEach(([y, tex], k) => {
    const shp = new THREE.Shape(); const w = 0.21, l = 0.65 - w; shp.moveTo(-w, -l); shp.lineTo(-w, l); shp.absarc(0, l, w, Math.PI, 0, true); shp.lineTo(w, -l); shp.absarc(0, -l, w, 0, Math.PI, true);
    const g = new THREE.ExtrudeGeometry(shp, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 8 });
    const m = new THREE.Mesh(g, [toon('#ffffff', { map: tex, unique: true }), toon('#e7c08a')]); m.castShadow = true;
    m.position.set(X1 - 0.2, y, 1.65); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)));
    scene.add(m);
    for (const dz of [-0.42, 0.42]) { const tr = new FB().at(X1 - 0.27, y, 1.65 + dz); tr.rb(0.06, 0.05, 0.05, 0.015, PAL.chrome, 0, -0.025, 0); for (const dy of [-0.15, 0.15]) { const wh = tr.cyl(0.06, 0.06, '#ffd23f', 0, 0, 0, 10); wh.rotation.z = Math.PI / 2; wh.position.set(-0.05, dy, 0); } add(tr); }
    for (const dz of [-0.25, 0.25]) { const br = new FB().at(X1 - 0.07, y - 0.02, 1.65 + dz); br.rb(0.14, 0.04, 0.06, 0.015, '#3b3a45', 0, -0.02, 0); add(br); }
  });
  const clockT = canvasTex(16, 16, g => { g.fillStyle = '#f4efe4'; g.beginPath(); g.arc(8, 8, 7.5, 0, 7); g.fill(); g.fillStyle = '#1d1a2f'; for (let i = 0; i < 12; i++) g.fillRect(8 + Math.cos(i / 6 * Math.PI) * 6 - 0.5, 8 + Math.sin(i / 6 * Math.PI) * 6 - 0.5, 1, 1); g.fillRect(7.5, 3, 1, 5); g.fillRect(8, 7.5, 4, 1); });
  const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), [toon('#e04e5b'), toon('#ffffff', { map: clockT, unique: true }), toon('#e04e5b')]); ck.rotation.z = Math.PI / 2; ck.position.set(X1 - 0.04, 3.2, 1.65); scene.add(ck);
  const hooks = new FB().at(X1 - 0.1, 0, 2.45, -Math.PI / 2);
  hooks.rb(0.9, 0.08, 0.06, 0.02, PAL.woodDark, 0, 2.2, 0); hooks.rb(0.55, 0.75, 0.32, 0.1, '#6f9a64', -0.2, 1.35, 0.18); hooks.rb(0.38, 0.3, 0.1, 0.05, '#5c8452', -0.2, 1.5, 0.36);
  const cap = hooks.cyl(0.2, 0.15, '#e04e5b', 0.28, 1.95, 0.12, 12); cap.rotation.x = 0.6; hooks.b(0.25, 0.03, 0.2, '#e04e5b', 0.28, 1.9, 0.3, false);
  add(hooks);
  // 洗衣篮，衣服冒出来
  const lb = new FB().at(X1 - 0.5, 0, 2.3);
  lb.cyl(0.32, 0.62, toon('#e7dcc2', { pattern: 'peg' }), 0, 0, 0, 14, 0.28);
  for (const [x, z, c, r] of [[-0.05, 0.02, PAL.navy, 0.3], [0.1, -0.08, '#e04e5b', -0.5], [-0.12, -0.1, '#f2efe8', 1.0]]) { const k = lb.rb(0.4, 0.14, 0.3, 0.07, c, x, 0.58, z); k.rotation.set(0.2, r, 0.15); }
  const sl = lb.rb(0.12, 0.42, 0.18, 0.05, '#ffd23f', -0.32, 0.25, 0.05); sl.rotation.z = 0.25;
  add(lb);

  // ---------------- 前墙：门（镜头身后，从「门口一角」机位能看到）
  const door = new FB().at(1.7, 0, Z1 - 0.08, Math.PI);
  door.rb(1.4, 2.7, 0.1, 0.02, '#c99566', 0, 0, 0); door.b(1.55, 0.12, 0.14, PAL.white, 0, 2.7, 0); door.ball(0.07, PAL.chrome, -0.55, 1.3, 0.1, 1);
  door.b(0.8, 1.0, 0.02, '#1d1a2f', 0, 1.4, 0.06, false);
  door.b(0.6, 0.04, 0.4, '#ee7a2c', 0, 2.25, 0.25); door.b(0.6, 0.35, 0.02, '#ffffff', 0, 2.3, 0.07, false);
  for (const dx of [-0.35, 0.35]) door.b(0.5, 0.9, 0.02, '#b8895a', dx, 0.25, 0.06, false);
  add(door);

  // ---------------- 懒人沙发 + 小木箱边桌（爆米花、汽水、耳机）
  const [bx0, bz0] = LAYOUT.bean, face = Math.atan2(LAYOUT.boyFace[0] - bx0, LAYOUT.boyFace[1] - bz0);
  const bean = new FB().at(bx0, 0, bz0, face - Math.PI);
  const bb1 = bean.ball(0.72, '#5d7fb8', 0, 0.4, 0.05, 3); bb1.scale.set(1.0, 0.55, 1.0);
  const bb2 = bean.ball(0.55, '#5d7fb8', 0, 0.75, 0.45, 3); bb2.scale.set(1.0, 0.9, 0.55);
  add(bean);
  const crate = new FB().at(bx0 - 0.95, 0, bz0 + 0.45, 0.3);
  for (let i = 0; i < 3; i++) crate.rb(0.6, 0.14, 0.5, 0.015, i % 2 ? '#c99566' : '#d9a066', 0, i * 0.17, 0);
  crate.rb(0.64, 0.04, 0.54, 0.015, '#e7c08a', 0, 0.5, 0);
  crate.cyl(0.17, 0.12, '#e04e5b', -0.1, 0.54, 0.0, 14, 0.12); for (let i = 0; i < 9; i++) crate.ball(0.045, i % 3 ? '#fff6d8' : '#ffe08a', -0.1 + Math.cos(i * 2.4) * 0.09, 0.68 + (i % 2) * 0.03, Math.sin(i * 2.4) * 0.09, 1);
  crate.cyl(0.055, 0.17, '#3fa39b', 0.18, 0.54, 0.12, 10);
  const hp = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 14, Math.PI), toon(PAL.black)); hp.position.set(0.15, 0.56, -0.14); hp.rotation.x = -Math.PI / 2; crate.add(hp);
  for (const dx of [-0.15, 0.15]) crate.cyl(0.07, 0.05, '#e04e5b', 0.15 + dx, 0.54, -0.14, 12);
  add(crate);

  // ---------------- 地上的乱七八糟
  const mess = new FB();
  const pzOut = canvasTex(32, 32, g => { g.fillStyle = '#e7dcc2'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#d23a32'; g.beginPath(); g.arc(16, 14, 9, 0, 7); g.fill(); g.fillStyle = '#f4efe4'; g.beginPath(); g.arc(16, 14, 6, 0, 7); g.fill(); g.fillStyle = '#d23a32'; g.fillRect(13, 11, 6, 2); g.fillRect(15, 11, 2, 7); g.fillStyle = '#3f8a4a'; g.fillRect(6, 26, 20, 2); g.fillStyle = '#d23a32'; g.fillRect(6, 28, 20, 1); });
  const pzIn = canvasTex(32, 32, g => { g.fillStyle = '#d9c9a6'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#c4ad7f'; for (const [x, y, r] of [[10, 12, 4], [22, 20, 3], [18, 8, 2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const cardb = toon('#e7dcc2');
  const PZ = [-0.55, -0.05];
  mess.rb(0.9, 0.06, 0.9, 0.01, cardb, PZ[0], 0, PZ[1]); mess.b(0.84, 0.005, 0.84, toon('#ffffff', { map: pzIn, unique: true }), PZ[0], 0.06, PZ[1], false);
  const lidG = new THREE.BoxGeometry(0.9, 0.04, 0.9); lidG.translate(0, 0, -0.45);
  const lid = new THREE.Mesh(lidG, [cardb, cardb, toon('#ffffff', { map: pzIn, unique: true }), toon('#ffffff', { map: pzOut, unique: true }), cardb, cardb]); lid.castShadow = true; lid.position.set(PZ[0], 0.06, PZ[1] - 0.45); lid.rotation.x = 0.35; mess.g.add(lid);
  for (const [x, z, r] of [[PZ[0] - 0.1, PZ[1] + 0.1, 0.5], [PZ[0] + 0.15, PZ[1] - 0.15, 2.4]]) {
    const sl = new THREE.Group(); sl.position.set(x, 0.065, z); sl.rotation.y = r; mess.g.add(sl);
    const tri = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.025, 3, 1, false, 0, Math.PI / 3 * 0.999), toon('#f6c35a')); tri.rotation.y = -Math.PI / 6; tri.castShadow = true; sl.add(tri);
    const crust = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 4, 6, Math.PI / 3), toon('#d9913f')); crust.rotation.set(Math.PI / 2, 0, Math.PI / 3); sl.add(crust);
    for (const [dx, dz] of [[0.06, 0.12], [-0.05, 0.18], [0.02, 0.24]]) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 8), toon('#d23a32')); pp.position.set(dx, 0.016, dz); sl.add(pp); }
  }
  for (const [x, z, c, tip] of [[0.1, 1.0, '#e04e5b', 1], [-1.35, -0.35, '#3fa39b', 0], [2.6, 1.0, '#ffd23f', 1], [-0.45, -1.45, '#e04e5b', 0]]) { const k = mess.cyl(0.07, 0.24, c, x, tip ? 0.07 : 0, z, 12); if (tip) { k.rotation.z = Math.PI / 2; k.position.y = 0.07; } }
  const chips = mess.rb(0.32, 0.4, 0.12, 0.05, '#ffd23f', 1.0, 0, -1.25); chips.rotation.set(-1.2, 0.4, 0);
  for (const [x, z, r] of [[-1.55, 1.65, 0.3], [-1.2, 1.95, -0.8]]) { const s = new FB().at(x, 0, z, r); s.rb(0.26, 0.08, 0.5, 0.03, PAL.white, 0, 0, 0); s.rb(0.24, 0.16, 0.4, 0.06, '#e04e5b', 0, 0.06, -0.04); s.b(0.04, 0.08, 0.2, PAL.white, 0.12, 0.1, 0, false); add(s); }
  mess.ball(0.26, '#ee7a2c', 2.9, 0.26, 1.15, 2);
  const db = new FB().at(2.2, 0, 2.2, 0.3); db.cyl(0.03, 0.5, PAL.steel, 0, 0.1, 0, 6).rotation.z = Math.PI / 2; for (const dx of [-0.22, 0.22]) { const p = db.cyl(0.1, 0.1, PAL.black, 0, 0, 0, 10); p.rotation.z = Math.PI / 2; p.position.set(dx, 0.1, 0); } add(db);
  for (const [x, z, c] of [[1.55, 1.0, '#ffd23f'], [1.7, 1.08, '#5d7fb8'], [1.65, 0.9, PAL.red], [1.63, 1.0, '#6f9a64']]) mess.rb(0.16, 0.1, 0.24, 0.02, c, x, c === PAL.red ? 0.1 : 0, z).rotation.y = x * 3;
  mess.rb(0.3, 0.05, 0.12, 0.02, PAL.white, -0.3, 0, 1.9).rotation.y = 0.8; mess.rb(0.12, 0.05, 0.3, 0.02, '#e09aa4', -0.05, 0, 2.05).rotation.y = 0.2;
  const plane = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 3), toon('#f4efe4')); plane.rotation.set(Math.PI / 2, 0, 0.4); plane.scale.y = 0.4; plane.position.set(0.9, 0.06, 1.7); plane.castShadow = true; scene.add(plane);
  for (const [x, z, r] of [[0.75, -1.15, 0.5], [-0.65, -0.9, -0.3], [1.3, -0.75, 1.1]]) mess.rb(0.28, 0.06, 0.34, 0.02, '#cfc8bd', x, 0, z).rotation.y = r;
  const mag = mess.rb(0.42, 0.02, 0.56, 0.005, '#3d4f7a', 2.45, 0, -0.5); mag.rotation.y = -0.4; const mag2 = mess.rb(0.4, 0.025, 0.54, 0.005, '#ffd23f', 2.5, 0.02, -0.45); mag2.rotation.y = -0.1;
  add(mess);

  // ---------------- 天花板：吊扇（小一号）、模型飞机、夜光星星、串灯
  // 吊灯：纸灯笼，比吊扇安静，不抢画面
  const lamp = new FB().at(0.4, 0, -0.4);
  lamp.b(0.012, 0.55, 0.012, PAL.black, 0, H - 0.55, 0, false); lamp.cyl(0.08, 0.04, PAL.white, 0, H - 0.04, 0, 12);
  const lant = lamp.ball(0.32, glow('#fbf3e0', '#fff1c9', 1.4, 0.15), 0, H - 0.82, 0, 3); lant.scale.y = 0.9;
  for (const y of [-0.16, 0, 0.16]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.32 * Math.cos(Math.asin(y / 0.32)) + 0.004, 0.006, 4, 24), toon('#e6dccb')); r.rotation.x = Math.PI / 2; r.position.set(0, H - 0.82 + y * 0.9, 0); lamp.add(r, false); }
  add(lamp);
  const mp = new THREE.Group(); mp.position.set(2.1, 3.2, 0.7); scene.add(mp);
  const str = new THREE.Mesh(box(0.01, 0.8, 0.01), toon(PAL.white)); str.position.y = 0.4; mp.add(str);
  const pf = new FB(); pf.rb(0.9, 0.12, 0.14, 0.05, '#e04e5b', 0, -0.06, 0); pf.rb(0.16, 0.03, 1.0, 0.012, '#f4efe4', 0.05, 0, 0); pf.rb(0.1, 0.03, 0.4, 0.012, '#f4efe4', -0.4, 0.02, 0); pf.b(0.08, 0.18, 0.03, '#e04e5b', -0.42, 0, 0); pf.cyl(0.04, 0.04, PAL.black, 0.47, -0.04, 0, 8).rotation.z = Math.PI / 2; mp.add(pf.g);
  R.anim.push(t => { mp.rotation.y = t * 0.25; });
  const starMat = glow('#e8f0c8', '#c8ff9a', 1.8);
  for (let i = 0; i < 22; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.06 + (i % 3) * 0.03, 5), starMat); s.rotation.x = Math.PI / 2; s.position.set(X0 + 0.3 + (i * 1.37 % 3.2), H - 0.01, -1.0 + (i * 2.71 % 3.6)); scene.add(s); }
  R.bulbs = [];
  for (let i = 0; i < 15; i++) {
    const x = X0 + 0.25 + i * 0.48, y = H - 0.25 - Math.sin((i % 5) / 4 * Math.PI) * 0.22;
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), glow('#f2e2b0', ['#ff6b6b', '#ffd23f', '#3fd0ff', '#7dff8a'][i % 4], 2.2)); b.position.set(x, y, Z0 + 0.12); scene.add(b); R.bulbs.push(b);
  }
  // ---------------- 收边和小东西
  const det = new FB();
  for (const [w, d, x, z] of [[ROOM.W, 0.1, 0, Z0 + 0.05], [ROOM.W, 0.1, 0, Z1 - 0.05], [0.1, ROOM.D, X0 + 0.05, 0], [0.1, ROOM.D, X1 - 0.05, 0]]) { det.b(w, 0.1, d, PAL.white, x, H - 0.1, z, false); det.b(w, 0.04, d * 1.6, '#e6dfd0', x, H - 0.14, z, false); }
  det.b(0.1, 0.16, 0.02, PAL.white, 0.75, 1.3, Z1 - 0.01, false);
  det.b(0.12, 0.12, 0.02, PAL.white, TVX - 1.2, 0.25, Z0 + 0.01, false);
  det.rb(0.5, 0.06, 0.1, 0.02, PAL.white, TVX - 1.05, 0, Z0 + 0.95); for (let i = 0; i < 3; i++) det.b(0.05, 0.03, 0.05, PAL.black, TVX - 1.2 + i * 0.12, 0.06, Z0 + 0.95, false);
  det.b(0.04, 0.03, 0.03, glow('#e04e5b', '#ff3b3b', 2), TVX - 0.83, 0.04, Z0 + 0.95, false);
  for (const sx of [-1, 1]) det.cyl(0.06, 0.8, PAL.woodDark, BEDX + sx * 0.92, 0, BEDZ - 1.37, 10);
  for (const sx of [-1, 1]) det.ball(0.08, PAL.woodDark, BEDX + sx * 0.92, 0.84, BEDZ - 1.37, 1);
  det.rb(0.07, 0.07, 0.07, 0.015, PAL.white, 0.2, 0, 0.95).rotation.y = 0.5; det.rb(0.07, 0.07, 0.07, 0.015, PAL.red, 0.32, 0, 1.05).rotation.y = 1.2;
  for (const [x, z, r, c] of [[-0.6, 1.3, 0.3, '#ffd23f'], [-0.5, 1.38, 1.4, '#3fa39b']]) { const pc = det.b(0.3, 0.025, 0.025, c, x, 0.0, z, false); pc.rotation.y = r; }
  add(det);

  return R;
}

export function gamepad(c) {
  const f = new FB();
  f.b(0.42, 0.06, 0.2, c, 0, 0, 0); for (const sx of [-1, 1]) f.ball(0.1, c, sx * 0.18, 0.04, 0.05, 0);
  f.b(0.1, 0.03, 0.03, '#2a2933', -0.12, 0.06, 0, false); f.b(0.03, 0.03, 0.1, '#2a2933', -0.12, 0.06, 0, false);
  f.cyl(0.025, 0.03, '#e04e5b', 0.1, 0.06, 0.02, 6); f.cyl(0.025, 0.03, '#e04e5b', 0.16, 0.06, -0.03, 6);
  f.b(0.06, 0.015, 0.03, '#8c8996', 0, 0.06, 0.02, false);
  return f.g;
}
export function cord(scene, a, b, c = '#2a2933') {
  const mid = a.clone().lerp(b, 0.5); mid.y = 0.03; mid.x += 0.2;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.015, 4), toon(c)); scene.add(m); return m;
}

// 卡带：机身 + 正面贴纸（贴纸画的是游戏画面）
export function makeCart(g, brandName) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(rbox(0.28, 0.36, 0.07, 0.02, 2), toon('#cfc8bd')); body.castShadow = true; grp.add(body);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(rbox(0.22, 0.01, 0.076, 0.004, 1), toon('#b8b0a2')); r.position.set(0, 0.155 - i * 0.022, 0); grp.add(r); }
  const grip = new THREE.Mesh(rbox(0.2, 0.05, 0.03, 0.012, 1), toon('#b8b0a2')); grip.position.set(0, -0.155, 0.03); grp.add(grip);
  const tex = canvasTex(56, 60, (c) => {
    c.fillStyle = g.bg; c.fillRect(0, 0, 56, 60);
    const sc = document.createElement('canvas'); sc.width = 96; sc.height = 54; window.drawSim && drawSim(sc, g.id, 4, 1);
    c.drawImage(sc, 20, 0, 56, 40, 3, 10, 50, 34);
    c.fillStyle = g.accent; c.fillRect(0, 0, 56, 8); c.fillStyle = g.accInk || '#1d1a2f'; c.font = 'bold 6px monospace'; c.fillText((brandName || '').slice(0, 12), 3, 6);
    c.fillStyle = g.ink; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText(g.name, 28, 56);
  });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.26), new THREE.MeshToonMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.45 }));
  lab.position.set(0, -0.03, 0.037); grp.add(lab);
  grp.userData.label = lab;
  return grp;
}
