// 卧室场景：一间被住得很满的青春期男孩房间。单位约 1 米，比例跟卡通 GTA 一样放大了约 1.3 倍。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';
import { PAL, FB, toon, glow, box, canvasTex, spherify, taper } from './kit.js';

export const ROOM = { W: 9, D: 7.5, H: 4.2 };
const X0 = -ROOM.W / 2, X1 = ROOM.W / 2, Z0 = -ROOM.D / 2, Z1 = ROOM.D / 2, H = ROOM.H, T = 0.3;
export const WIN = { x: -0.6, w: 3.0, y0: 1.25, y1: 3.5 };

const hit = (obj, id, label) => { obj.userData.hit = { id, label }; return obj; };

export function buildRoom(scene) {
  const R = { clickables: [], spin: [], anim: [] };
  const add = (f) => { scene.add(f.g || f); return f; };
  const click = (f, id, label) => { hit(f.g || f, id, label); R.clickables.push(f.g || f); return f; };

  // ---------------- 墙、地板、天花板
  const shell = new FB();
  const wallMat = toon('#9fd3c7', { pattern: 'stars' });      // 薄荷绿星星墙纸
  const wallMat2 = toon('#f2d38a', { pattern: 'stripes' });   // 黄色条纹墙（右墙）
  shell.b(ROOM.W + 2 * T, 0.2, ROOM.D + 2 * T, toon('#c99566', { pattern: 'plank' }), 0, -0.2, 0);
  shell.b(ROOM.W + 2 * T, 0.2, ROOM.D + 2 * T, toon('#f4efe4'), 0, H, 0, false);
  // 后墙（开窗）
  const wl = WIN.x - WIN.w / 2, wr = WIN.x + WIN.w / 2;
  shell.b(wl - X0 + T, H, T, wallMat, (X0 - T + wl) / 2, 0, Z0 - T / 2);
  shell.b(X1 + T - wr, H, T, wallMat, (wr + X1 + T) / 2, 0, Z0 - T / 2);
  shell.b(WIN.w, WIN.y0, T, wallMat, WIN.x, 0, Z0 - T / 2);
  shell.b(WIN.w, H - WIN.y1, T, wallMat, WIN.x, WIN.y1, Z0 - T / 2);
  shell.b(T, H, ROOM.D, wallMat, X0 - T / 2, 0, 0);
  shell.b(T, H, ROOM.D, wallMat2, X1 + T / 2, 0, 0);
  shell.b(ROOM.W, H, T, wallMat, 0, 0, Z1 + T / 2);
  // 踢脚线
  for (const [w, d, x, z] of [[ROOM.W, 0.06, 0, Z0 + 0.03], [ROOM.W, 0.06, 0, Z1 - 0.03], [0.06, ROOM.D, X0 + 0.03, 0], [0.06, ROOM.D, X1 - 0.03, 0]]) shell.b(w, 0.18, d, PAL.white, x, 0, z, false);
  // 窗框、窗台、窗帘
  shell.b(WIN.w + 0.3, 0.12, 0.45, PAL.white, WIN.x, WIN.y0 - 0.06, Z0 + 0.1);
  shell.b(WIN.w + 0.2, 0.12, 0.16, PAL.white, WIN.x, WIN.y1, Z0 - 0.1, false);
  for (const sx of [-1, 1]) shell.b(0.1, WIN.y1 - WIN.y0, 0.16, PAL.white, WIN.x + sx * (WIN.w / 2 - 0.05), WIN.y0, Z0 - 0.1, false);
  shell.b(0.07, WIN.y1 - WIN.y0, 0.1, PAL.white, WIN.x, WIN.y0, Z0 - 0.1, false);
  shell.b(WIN.w, 0.07, 0.1, PAL.white, WIN.x, (WIN.y0 + WIN.y1) / 2, Z0 - 0.1, false);
  shell.b(WIN.w + 1.6, 0.06, 0.06, PAL.woodDark, WIN.x, WIN.y1 + 0.3, Z0 + 0.15, false);
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) shell.b(0.17, WIN.y1 + 0.25 - 0.9, 0.14, i % 2 ? '#d65745' : '#e8705f', WIN.x + sx * (WIN.w / 2 + 0.12 + i * 0.16), 0.9, Z0 + 0.15 + (i % 2) * 0.05);
  // 窗台上：仙人掌、小鸭子
  shell.cyl(0.11, 0.16, PAL.pot, WIN.x - 0.8, WIN.y0, Z0 + 0.15, 8); shell.cyl(0.06, 0.3, '#5f9a4c', WIN.x - 0.8, WIN.y0 + 0.14, Z0 + 0.15, 6);
  shell.ball(0.09, '#ffd23f', WIN.x + 0.7, WIN.y0 + 0.1, Z0 + 0.15, 0); shell.ball(0.06, '#ffd23f', WIN.x + 0.76, WIN.y0 + 0.21, Z0 + 0.17, 0); shell.b(0.05, 0.03, 0.06, PAL.orange, WIN.x + 0.8, WIN.y0 + 0.19, Z0 + 0.22, false);
  // 暖气片
  for (let i = 0; i < 9; i++) shell.b(0.12, 0.7, 0.14, PAL.white, WIN.x - 0.8 + i * 0.2, 0.25, Z0 + 0.1);
  add(shell);

  // ---------------- 窗外：街对面的屋顶、棕榈树、海、广告牌
  const out = new FB();
  out.b(60, 0.2, 40, '#87a55b', 0, -3.2, -26, false);
  out.b(80, 0.1, 30, '#4fa8a8', 0, -3.0, -48, false);
  const houses = [[-9, -12, '#e2a99a', '#b4534a'], [-3.6, -16, '#e8cf86', '#5f8a6a'], [4.5, -13, '#8fb2c9', '#8d8c94'], [10, -17, '#a9cdb6', '#8a5a44'], [-14, -18, '#e7dcc2', '#b4534a']];
  for (const [x, z, c, r] of houses) { out.b(5, 5, 4, toon(c), x, -3.1, z); out.b(5.6, 0.6, 4.6, r, x, 1.9, z); }
  const winLit = glow('#2f4a63', '#ffd27a', 1.2);
  for (const [x, z] of houses) for (const dx of [-1.4, 1.4]) out.b(0.8, 0.9, 0.05, winLit, x + dx, -0.6, z + 2.03, false);
  for (const [x, z, h] of [[-6, -10, 6], [2.5, -9.5, 5], [7.5, -11, 6.5], [-1.8, -20, 7]]) {
    out.cyl(0.18, h, '#7a5236', x, -3.1, z, 6, 0.24);
    for (let i = 0; i < 6; i++) { const lf = out.b(2.2, 0.1, 0.6, i % 2 ? '#6fa34f' : '#86b05a', x, -3.1 + h, z); lf.geometry.translate(1.1, 0, 0); lf.rotation.set(0, i * 1.05, -0.35); }
  }
  // 广告牌（真正的广告是盖在这块牌子上的 HTML，不进 3D 渲染）
  const BB = { x: WIN.x + 0.2, y: 2.2, z: -9, w: 4.8, h: 4.0 };
  out.b(0.25, 3.4, 0.25, PAL.steel, BB.x - 1.6, -3.1, BB.z - 0.2); out.b(0.25, 3.4, 0.25, PAL.steel, BB.x + 1.6, -3.1, BB.z - 0.2);
  out.b(BB.w + 0.4, BB.h + 0.4, 0.3, '#3b3a45', BB.x, BB.y - BB.h / 2 - 0.2, BB.z - 0.15);
  out.b(BB.w, BB.h, 0.05, '#f4efe4', BB.x, BB.y - BB.h / 2, BB.z + 0.02, false);
  out.b(BB.w + 0.6, 0.1, 0.6, PAL.steel, BB.x, BB.y - BB.h / 2 - 0.35, BB.z + 0.3, false);
  for (const dx of [-1.4, 0, 1.4]) out.b(0.2, 0.2, 0.4, glow('#c9c7cf', '#fff1c9', 2), BB.x + dx, BB.y + BB.h / 2 + 0.2, BB.z + 0.3, false);
  R.billboards = [[[BB.x - BB.w / 2, BB.y + BB.h / 2, BB.z + 0.06], [BB.x + BB.w / 2, BB.y - BB.h / 2, BB.z + 0.06]]];
  // 第二块广告牌：从门口那个机位透过窗看得到的位置
  const B2 = { x: -4.4, y: 2.0, z: -9.5, w: 4.2, h: 3.5 };
  out.b(0.25, 3.4, 0.25, PAL.steel, B2.x, -3.1, B2.z - 0.2);
  out.b(B2.w + 0.4, B2.h + 0.4, 0.3, '#3b3a45', B2.x, B2.y - B2.h / 2 - 0.2, B2.z - 0.15);
  out.b(B2.w, B2.h, 0.05, '#f4efe4', B2.x, B2.y - B2.h / 2, B2.z + 0.02, false);
  R.billboards.push([[B2.x - B2.w / 2, B2.y + B2.h / 2, B2.z + 0.06], [B2.x + B2.w / 2, B2.y - B2.h / 2, B2.z + 0.06]]);
  R.winRect = [[wl + 0.08, WIN.y1, Z0 - 0.05], [wr - 0.08, WIN.y0, Z0 - 0.05]];
  add(out);
  // 天空
  R.sky = canvasTex(4, 64, () => {});
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), new THREE.MeshBasicMaterial({ map: R.sky }));
  sky.position.set(0, 10, -55); scene.add(sky);
  R.sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 12), new THREE.MeshBasicMaterial({ color: '#fff3c2' })); R.sun.position.set(6, 9, -50); scene.add(R.sun);
  R.stars = new THREE.Group(); for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.25), new THREE.MeshBasicMaterial({ color: '#fff8d8' })); s.position.set((Math.random() - .5) * 90, 4 + Math.random() * 28, -54); R.stars.add(s); } scene.add(R.stars);

  // ---------------- 地毯
  const rug = new FB();
  rug.b(4.6, 0.03, 3.4, '#e08a4a', 0.9, 0, -0.9, false);
  rug.b(4.2, 0.035, 3.0, toon('#f2d38a', { pattern: 'check' }), 0.9, 0, -0.9, false);
  rug.b(1.6, 0.04, 1.6, '#e04e5b', -2.2, 0, 2.2, false);
  add(rug);

  // ---------------- 书桌角（左后）
  const desk = new FB().at(-3.3, 0, -3.2);
  desk.b(1.9, 0.08, 0.95, PAL.woodLight, 0, 0.98, 0);
  desk.b(0.55, 0.98, 0.9, PAL.woodLight, 0.65, 0, 0); for (const y of [0.25, 0.6]) desk.b(0.45, 0.04, 0.03, PAL.woodDark, 0.65, y, 0.46, false);
  desk.b(0.08, 0.98, 0.9, PAL.woodDark, -0.9, 0, 0);
  // 台灯
  desk.cyl(0.14, 0.04, PAL.red, -0.55, 1.06, -0.15, 8); desk.cyl(0.03, 0.45, PAL.red, -0.55, 1.08, -0.15, 6);
  const shade = desk.cyl(0.13, 0.22, glow('#e04e5b', '#ffe0a0', 1.5), -0.45, 1.5, -0.08, 8, 0.2); shade.rotation.z = -0.5;
  // 漫画书堆、笔筒、地球仪、汽水、作业本、火箭模型
  const comic = ['#d65745', '#3fa39b', '#ffd23f', '#5d7fb8', '#e09aa4'];
  for (let i = 0; i < 5; i++) { const m = desk.b(0.5, 0.05, 0.36, comic[i], 0.2, 1.06 + i * 0.05, -0.1); m.rotation.y = (i * 37 % 7 - 3) * 0.05; }
  desk.cyl(0.08, 0.2, '#5d7fb8', 0.75, 1.06, -0.25, 8); for (const [dx, c] of [[-0.03, '#ffd23f'], [0.02, PAL.red], [0.04, '#6f9a64']]) { const p = desk.b(0.025, 0.3, 0.025, c, 0.75 + dx, 1.12, -0.25, false); p.rotation.z = dx * 4; }
  desk.cyl(0.06, 0.05, PAL.woodDark, -0.05, 1.06, -0.3, 8); desk.cyl(0.01, 0.2, PAL.chrome, -0.05, 1.1, -0.3, 4); desk.ball(0.17, '#4fa8a8', -0.05, 1.42, -0.3, 1);
  desk.cyl(0.055, 0.15, '#e04e5b', 0.45, 1.06, 0.15, 8);
  const nb = desk.b(0.42, 0.025, 0.3, PAL.white, -0.2, 1.06, 0.18, false); nb.rotation.y = 0.25;
  desk.b(0.08, 0.36, 0.08, PAL.white, -0.78, 1.06, -0.3); desk.b(0.1, 0.1, 0.1, PAL.red, -0.78, 1.42, -0.3); for (const sx of [-1, 1]) desk.b(0.16, 0.1, 0.03, PAL.red, -0.78 + sx * 0.06, 1.06, -0.3, false);
  // 椅子（转椅，歪着）
  const chair = new FB().at(-3.2, 0, -2.2, 0.5);
  chair.cyl(0.32, 0.05, PAL.black, 0, 0.05, 0, 5); chair.cyl(0.04, 0.5, PAL.black, 0, 0.08, 0, 6);
  chair.b(0.7, 0.12, 0.7, '#5d7fb8', 0, 0.55, 0); chair.b(0.7, 0.75, 0.1, '#5d7fb8', 0, 0.68, 0.32);
  const hoodieOnChair = chair.b(0.72, 0.45, 0.16, PAL.navy, 0, 0.95, 0.38); hoodieOnChair.rotation.x = 0.2;
  add(desk); add(chair);

  // ---------------- 电视柜 + 老电视
  const tv = new FB().at(1.6, 0, -3.25);
  tv.b(2.2, 0.62, 0.85, PAL.woodDark, 0, 0, 0); tv.b(2.0, 0.04, 0.04, PAL.woodLight, 0, 0.32, 0.43, false);
  for (let i = 0; i < 6; i++) tv.b(0.12, 0.22, 0.2, ['#2a2933', '#3b3a45', '#e04e5b'][i % 3], -0.8 + i * 0.14, 0.06, 0.3, false); // 录像带
  tv.b(1.6, 1.25, 1.1, '#cbbf9f', 0, 0.62, -0.05);          // 机壳
  tv.b(1.62, 0.14, 1.12, '#8f6a4a', 0, 0.62, -0.05);        // 木纹底条
  tv.b(1.2, 0.95, 0.06, '#2a2933', -0.12, 0.77, 0.52);       // 屏框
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
  click(tv, 'tv', '电视 · 先去右边的游戏架挑一盘卡带');
  add(tv); R.tv = tv;

  // ---------------- 游戏机（老式插卡机，原创外形）+ 手柄
  const con = new FB().at(1.6, 0, -1.75);
  con.b(0.95, 0.22, 0.7, '#ddd6c8', 0, 0.02, 0);
  con.b(0.95, 0.06, 0.7, '#bcb3a3', 0, 0.02, 0);
  con.b(0.55, 0.06, 0.3, '#3b3a45', 0, 0.24, -0.1);            // 卡带槽
  con.b(0.5, 0.02, 0.06, '#2a2933', 0, 0.3, -0.1, false);
  con.b(0.14, 0.05, 0.08, PAL.red, -0.32, 0.24, 0.22); con.b(0.14, 0.05, 0.08, '#8c8996', 0.3, 0.24, 0.22);
  con.b(0.04, 0.04, 0.02, glow('#e04e5b', '#ff3b3b', 2), -0.38, 0.14, 0.36, false);
  for (let i = 0; i < 5; i++) con.b(0.95, 0.01, 0.02, '#c9c0b0', 0, 0.12, 0.36 - 0.0 + i * 0, false);
  const lab = canvasTex(32, 8, (g) => { g.fillStyle = '#ddd6c8'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#e04e5b'; g.fillRect(1, 2, 3, 4); g.fillStyle = '#3b3a45'; g.font = 'bold 7px monospace'; g.fillText('HW-8', 6, 7); });
  const labM = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.08), toon('#ffffff', { map: lab, unique: true })); labM.position.set(0.15, 0.14, 0.355); con.g.add(labM);
  R.slot = new THREE.Vector3(1.6, 0.3, -1.85);
  // 地上的第二个手柄 + 线
  const pad2 = gamepad('#ddd6c8'); pad2.position.set(2.35, 0.06, -1.2); pad2.rotation.y = -0.6; con.g.parent ? null : null; scene.add(pad2);
  cord(scene, new THREE.Vector3(1.95, 0.08, -1.55), new THREE.Vector3(2.3, 0.06, -1.25));
  click(con, 'console', '游戏机 · 卡带在右边的游戏架上');
  add(con); R.console = con;

  // ---------------- 游戏架（右后角）：木框展示柜，每层底下有灯条，中间一层是五盘主打卡带
  const SX = 3.45, SZ = -3.3, SW = 1.8, SH = 3.0, SD = 0.62;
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
  const bed = new FB().at(-3.45, 0, -1.2);
  bed.b(1.9, 0.35, 2.8, PAL.woodDark, 0, 0.08, 0);
  bed.b(1.8, 0.28, 2.65, PAL.white, 0, 0.43, 0.05);
  const blanket = bed.b(1.86, 0.14, 1.9, toon('#5d7fb8', { pattern: 'knit' }), 0, 0.66, 0.4); blanket.rotation.y = 0.04;
  const fold = bed.b(1.4, 0.22, 0.7, toon('#5d7fb8', { pattern: 'knit' }), 0.15, 0.72, -0.35); fold.rotation.set(0.1, 0.35, 0.08);
  bed.b(0.9, 0.2, 0.55, PAL.offWhite, 0.1, 0.72, -1.05).rotation.y = 0.15;
  bed.b(1.95, 1.4, 0.14, PAL.woodDark, 0, 0, -1.45);
  // 毛绒小动物（流水线游戏的彩蛋）
  bed.ball(0.2, '#ffb3cc', -0.5, 0.95, -0.95, 1); bed.ball(0.15, '#ffb3cc', -0.5, 1.22, -0.95, 1);
  for (const sx of [-1, 1]) bed.ball(0.06, '#ffb3cc', -0.5 + sx * 0.1, 1.36, -0.95, 0);
  // 掌机 + 漫画
  const gb = bed.b(0.24, 0.05, 0.34, '#8c8996', 0.45, 0.8, 0.2); gb.rotation.y = -0.4;
  const cm = bed.b(0.45, 0.03, 0.32, '#ffd23f', -0.2, 0.8, 0.6); cm.rotation.y = 0.5;
  add(bed);
  const ns = new FB().at(-3.95, 0, 0.75);
  ns.b(0.7, 0.75, 0.6, PAL.woodLight, 0, 0, 0); ns.b(0.5, 0.05, 0.04, PAL.woodDark, 0, 0.45, 0.3, false);
  ns.b(0.26, 0.18, 0.14, PAL.red, 0.1, 0.75, 0); for (const sx of [-1, 1]) ns.ball(0.06, PAL.chrome, 0.1 + sx * 0.08, 0.97, 0, 0);
  ns.b(0.18, 0.1, 0.02, glow('#1d1a2f', '#3fff7a', 2), 0.1, 0.79, 0.08, false);
  ns.cyl(0.06, 0.12, PAL.white, -0.18, 0.75, -0.05, 8);
  add(ns);
  // 猫：蜷在床尾睡觉，尾巴慢慢摆
  const cat = new FB().at(-3.2, 0.85, 0.05, 0.6);
  const cb = cat.ball(0.32, '#f2a541', 0, 0.16, 0, 1); cb.scale.set(1.25, 0.6, 0.9);
  const head = cat.ball(0.2, '#f2a541', 0.35, 0.22, 0.1, 1);
  for (const dz of [-0.09, 0.09]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), toon('#f2a541')); e.position.set(0.38, 0.42, 0.1 + dz); cat.add(e); }
  for (let i = 0; i < 3; i++) cat.b(0.06, 0.02, 0.36, '#c97a1e', -0.1 + i * 0.12, 0.33, 0, false);
  for (const dz of [-0.07, 0.07]) cat.b(0.03, 0.015, 0.06, '#2a2933', 0.52, 0.24, 0.1 + dz, false);
  const tail = new THREE.Group(); tail.position.set(-0.36, 0.1, 0); cat.g.add(tail);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(box(0.1, 0.08, 0.14), toon(i === 3 ? '#fff0d6' : '#f2a541')); s.position.set(-0.05, 0, 0.12 * i + 0.05); s.castShadow = true; tail.add(s); }
  R.anim.push(t => { tail.rotation.y = Math.sin(t * 1.4) * 0.5; head.position.y = 0.22 + Math.sin(t * 0.8) * 0.01; cb.scale.y = 0.6 + Math.sin(t * 1.6) * 0.03; });
  click(cat, 'cat', '猫 · 在睡觉，别吵它');
  add(cat); R.cat = cat;

  // ---------------- 左墙上：海报、三角旗
  R.posters = [];
  const brandP = canvasTex(64, 80, (g) => {
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 64, 80);
    if (window.brandLogo) g.drawImage(window.brandLogo(48, { res: 24 }), 8, 6, 48, 48);
    g.fillStyle = '#1d1a2f'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText((window.BRAND && BRAND.get().full) || '', 32, 66); g.font = '6px monospace'; g.fillText('FAN CLUB', 32, 75);
  });
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.2), toon('#ffffff', { map: brandP, unique: true })); pp.rotation.y = Math.PI / 2; pp.position.set(X0 + 0.02, 2.75, -1.9); scene.add(pp);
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
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.24), toon('#ffffff', { map: tex, unique: true }));
    m.rotation.y = Math.PI / 2; m.rotation.z = (i - 1) * 0.04; m.position.set(X0 + 0.02, 2.55 + (i % 2) * 0.2, -0.55 + i * 1.15);
    hit(m, 'poster:' + id, '海报 · ' + g.name + ' · 点一下直接玩'); R.clickables.push(m); scene.add(m); R.posters.push(m);
  });
  const pen = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.3, 3), toon('#e04e5b')); pen.scale.x = 0.15; pen.rotation.set(Math.PI / 2, 0, 0); pen.castShadow = true;
  pen.position.set(X0 + 0.06, 3.55, 1.75); scene.add(pen);

  // ---------------- 右墙：电吉他、音箱、软木板、衣柜
  const gt = new FB().at(X1 - 0.35, 0, -1.6, -Math.PI / 2);
  const body = gt.b(0.6, 0.75, 0.1, '#e04e5b', 0, 0.05, 0); body.rotation.z = 0.25;
  const neck = gt.b(0.08, 1.0, 0.06, PAL.woodLight, -0.2, 0.7, 0.02); neck.rotation.z = 0.25;
  gt.b(0.14, 0.18, 0.07, PAL.woodDark, -0.45, 1.66, 0.02).rotation.z = 0.25;
  gt.g.rotation.x = 0; add(gt);
  const amp = new FB().at(X1 - 0.5, 0, -0.7, -Math.PI / 2); amp.b(0.8, 0.65, 0.45, PAL.black, 0, 0, 0); amp.b(0.66, 0.45, 0.02, '#4a4855', 0, 0.06, 0.23, false); amp.b(0.66, 0.06, 0.02, PAL.chrome, 0, 0.55, 0.23, false); add(amp);
  const cork = new FB().at(X1 - 0.04, 1.9, 0.6, -Math.PI / 2);
  cork.b(1.5, 1.0, 0.05, '#c99566', 0, 0, 0); cork.b(1.4, 0.9, 0.06, '#d9a86a', 0, 0.05, 0, false);
  for (const [x, y, c, w, h, r] of [[-0.45, 0.55, '#ffffff', 0.3, 0.36, 0.1], [-0.05, 0.6, '#ffd23f', 0.26, 0.26, -0.08], [0.35, 0.5, '#9fd3c7', 0.36, 0.28, 0.05], [-0.3, 0.2, '#e09aa4', 0.3, 0.22, -0.12], [0.2, 0.18, '#ffffff', 0.4, 0.26, 0.06]]) { const n = cork.b(w, h, 0.01, c, x, y - h / 2, 0.035, false); n.rotation.z = r; cork.b(0.04, 0.04, 0.02, PAL.red, x, y + h / 2 - 0.08 - h / 2 + h / 2 - 0.02, 0.05, false); }
  add(cork);
  const wd = new FB().at(X0 + 0.45, 0, 2.55, Math.PI / 2);
  wd.b(1.9, 3.0, 0.85, '#f4efe4', 0, 0, 0);
  wd.b(0.9, 2.8, 0.06, '#e6dfd0', -0.47, 0.1, 0.44); const dr = wd.b(0.9, 2.8, 0.06, '#e6dfd0', 0, 0.1, 0); dr.geometry.translate(0.45, 0, 0); dr.position.set(0.02, 1.5, 0.44); dr.rotation.y = -0.6;
  for (let i = 0; i < 5; i++) wd.b(0.12, 1.0, 0.5, ['#e04e5b', '#5d7fb8', '#ffd23f', '#3b3a45', '#6f9a64'][i], 0.12 + i * 0.15, 1.5, 0.05);
  add(wd);

  // ---------------- 前墙：门、迷你篮筐、书包挂钩
  const door = new FB().at(1.6, 0, Z1 - 0.08, Math.PI);
  door.b(1.4, 2.7, 0.1, '#c99566', 0, 0, 0); door.b(1.55, 0.12, 0.14, PAL.white, 0, 2.7, 0); door.ball(0.07, PAL.chrome, -0.55, 1.3, 0.1, 0);
  const dp = door.b(0.8, 1.0, 0.02, '#1d1a2f', 0, 1.4, 0.06, false);
  door.b(0.6, 0.04, 0.4, '#ee7a2c', 0, 2.25, 0.25); door.b(0.6, 0.35, 0.02, '#ffffff', 0, 2.3, 0.07, false);
  add(door);
  const hooks = new FB().at(-0.6, 0, Z1 - 0.1, Math.PI);
  hooks.b(1.2, 0.08, 0.06, PAL.woodDark, 0, 2.2, 0); hooks.b(0.6, 0.75, 0.35, '#6f9a64', -0.25, 1.35, 0.2); hooks.b(0.4, 0.3, 0.1, '#5c8452', -0.25, 1.5, 0.4);
  const cap = hooks.cyl(0.2, 0.15, '#e04e5b', 0.35, 1.95, 0.12, 10); cap.rotation.x = 0.6; hooks.b(0.25, 0.03, 0.2, '#e04e5b', 0.35, 1.9, 0.3, false);
  add(hooks);

  // ---------------- 地上的乱七八糟
  const mess = new FB();
  // 披萨盒 + 一块披萨
  mess.b(0.9, 0.05, 0.9, '#e7dcc2', -0.4, 0, -1.3); const lid = mess.b(0.9, 0.04, 0.9, '#e7dcc2', 0, 0, 0); lid.geometry.translate(0, 0, -0.45); lid.position.set(-0.4, 0.06, -1.75); lid.rotation.x = 0.85;
  const pz = mess.b(0.5, 0.04, 0.32, '#f2b04a', -0.45, 0.05, -1.2); pz.rotation.y = 0.5; for (const [dx, dz] of [[-0.1, 0], [0.08, 0.04], [0, -0.06]]) mess.cyl(0.05, 0.02, '#d23a32', -0.45 + dx, 0.09, -1.2 + dz, 6);
  // 汽水罐
  for (const [x, z, c, tip] of [[0.4, -0.25, '#e04e5b', 0], [-1.1, -0.6, '#3fa39b', 1], [2.7, 0.6, '#ffd23f', 1], [-2.0, -2.5, '#e04e5b', 0]]) { const k = mess.cyl(0.07, 0.24, c, x, tip ? 0.07 : 0, z, 8); if (tip) { k.rotation.z = Math.PI / 2; k.position.y = 0.07; } }
  // 薯片袋
  const chips = mess.b(0.32, 0.4, 0.12, '#ffd23f', 0.1, 0, -2.4); chips.rotation.set(-1.2, 0.4, 0);
  // 滑板
  const sk = new THREE.Group(); sk.position.set(-1.4, 0.12, 1.6); sk.rotation.y = 0.7; scene.add(sk);
  const deck = new THREE.Mesh(box(0.55, 0.05, 1.6), toon('#3fa39b')); deck.castShadow = true; sk.add(deck); const grip = new THREE.Mesh(box(0.5, 0.01, 1.4), toon('#2a2933')); grip.position.y = 0.03; sk.add(grip);
  for (const dz of [-0.55, 0.55]) for (const dx of [-0.2, 0.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 8), toon('#ffd23f')); w.rotation.z = Math.PI / 2; w.position.set(dx, -0.07, dz); sk.add(w); }
  // 球鞋一双（乱放）
  for (const [x, z, r] of [[-2.2, 0.9, 0.3], [-1.85, 1.1, -0.8]]) { const s = new FB().at(x, 0, z, r); s.b(0.26, 0.08, 0.5, PAL.white, 0, 0, 0); s.b(0.24, 0.16, 0.4, '#e04e5b', 0, 0.06, -0.04); s.b(0.04, 0.08, 0.2, PAL.white, 0.12, 0.1, 0, false); add(s); }
  // 衣服堆（门边）
  for (const [x, z, w, d, c, r] of [[3.0, 2.9, 0.8, 0.6, PAL.navy, 0.3], [3.2, 2.6, 0.7, 0.5, '#e04e5b', -0.5], [2.9, 2.7, 0.5, 0.45, '#f2efe8', 1.0], [3.1, 2.8, 0.6, 0.35, '#6f9a64', 0.1]]) mess.b(w, 0.12 + Math.random() * 0.05, d, c, x, Math.random() * 0.15, z).rotation.y = r;
  // 篮球、哑铃、耳机、积木、袜子、纸飞机
  mess.ball(0.26, '#ee7a2c', -2.4, 0.26, 2.6, 1);
  const db = new FB().at(-2.9, 0, 3.1, 0.3); db.cyl(0.03, 0.5, PAL.steel, 0, 0.1, 0, 6).rotation.z = Math.PI / 2; for (const dx of [-0.22, 0.22]) { const p = db.cyl(0.1, 0.1, PAL.black, 0, 0, 0, 8); p.rotation.z = Math.PI / 2; p.position.set(dx, 0.1, 0); } add(db);
  const hp = new FB().at(0.75, 0, 0.9, 0.6); const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 4, 10, Math.PI), toon(PAL.black)); band.position.y = 0.03; band.rotation.x = -Math.PI / 2; hp.add(band); for (const dx of [-0.2, 0.2]) hp.cyl(0.09, 0.06, '#e04e5b', dx, 0, 0, 8); add(hp);
  for (const [x, z, c] of [[-0.6, 0.6, '#ffd23f'], [-0.45, 0.68, '#5d7fb8'], [-0.5, 0.5, PAL.red], [-0.52, 0.6, '#6f9a64']]) mess.b(0.16, 0.1, 0.24, c, x, c === PAL.red ? 0.1 : 0, z).rotation.y = x * 3;
  mess.b(0.3, 0.05, 0.12, PAL.white, -0.9, 0, 2.9).rotation.y = 0.8; mess.b(0.12, 0.05, 0.3, '#e09aa4', -0.7, 0, 3.0).rotation.y = 0.2;
  const plane = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 3), toon('#f4efe4')); plane.rotation.set(Math.PI / 2, 0, 0.4); plane.scale.y = 0.4; plane.position.set(1.7, 0.06, 1.8); plane.castShadow = true; scene.add(plane);
  // 地上散着几盘旧卡带
  for (const [x, z, r] of [[2.4, -2.0, 0.5], [0.9, -1.9, -0.3], [2.6, -2.4, 1.1]]) mess.b(0.3, 0.06, 0.36, '#cfc8bd', x, 0, z).rotation.y = r;
  add(mess);

  // ---------------- 懒人沙发
  const bean = new FB().at(1.6, 0, 0.15);
  const bb1 = bean.ball(0.75, '#5d7fb8', 0, 0.42, 0.05, 1); bb1.scale.set(1.0, 0.55, 1.0);
  const bb2 = bean.ball(0.55, '#5d7fb8', 0, 0.75, 0.48, 1); bb2.scale.set(1.0, 0.9, 0.55);
  add(bean);

  // ---------------- 天花板：吊扇、模型飞机、夜光星星、串灯
  const fan = new THREE.Group(); fan.position.set(-1.2, H, 0.9); scene.add(fan);
  const fb = new FB(); fb.cyl(0.04, 0.35, PAL.white, 0, -0.35, 0, 6); fb.cyl(0.22, 0.2, PAL.white, 0, -0.55, 0, 10); fb.cyl(0.18, 0.12, glow('#f4efe4', '#fff1c9', 1.6), 0, -0.68, 0, 10); fan.add(fb.g);
  const blades = new THREE.Group(); blades.position.y = -0.45; fan.add(blades);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(box(1.3, 0.03, 0.26), toon(PAL.woodLight)); b.geometry.translate(0.8, 0, 0); b.rotation.y = i * Math.PI / 2; b.castShadow = true; blades.add(b); }
  R.anim.push((t, dt, st) => { blades.rotation.y += dt * (st.fan || 3); });
  const mp = new THREE.Group(); mp.position.set(-1.6, 3.35, -0.9); scene.add(mp);
  const str = new THREE.Mesh(box(0.01, 0.85, 0.01), toon(PAL.white)); str.position.y = 0.42; mp.add(str);
  const pf = new FB(); pf.b(0.9, 0.12, 0.14, '#e04e5b', 0, -0.06, 0); pf.b(0.16, 0.03, 1.0, '#f4efe4', 0.05, 0, 0); pf.b(0.1, 0.03, 0.4, '#f4efe4', -0.4, 0.02, 0); pf.b(0.08, 0.18, 0.03, '#e04e5b', -0.42, 0, 0); pf.cyl(0.04, 0.04, PAL.black, 0.47, -0.04, 0, 6).rotation.z = Math.PI / 2; mp.add(pf.g);
  R.anim.push(t => { mp.rotation.y = t * 0.25; });
  const starMat = glow('#e8f0c8', '#c8ff9a', 1.8);
  for (let i = 0; i < 22; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.06 + (i % 3) * 0.03, 5), starMat); s.rotation.x = Math.PI / 2; s.position.set(-4.2 + (i * 1.37 % 3.4), H - 0.01, -2.6 + (i * 2.71 % 5.0)); scene.add(s); }
  R.bulbs = [];
  for (let i = 0; i < 18; i++) {
    const x = X0 + 0.3 + i * 0.48, y = H - 0.25 - Math.sin((i % 6) / 5 * Math.PI) * 0.22;
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), glow('#f2e2b0', ['#ff6b6b', '#ffd23f', '#3fd0ff', '#7dff8a'][i % 4], 2.2)); b.position.set(x, y, Z0 + 0.12); scene.add(b); R.bulbs.push(b);
  }
  // ---------------- 收边和墙上的小东西
  const det = new FB();
  for (const [w, d, x, z] of [[ROOM.W, 0.1, 0, Z0 + 0.05], [ROOM.W, 0.1, 0, Z1 - 0.05], [0.1, ROOM.D, X0 + 0.05, 0], [0.1, ROOM.D, X1 - 0.05, 0]]) { det.b(w, 0.1, d, PAL.white, x, H - 0.1, z, false); det.b(w, 0.04, d * 1.6, '#e6dfd0', x, H - 0.14, z, false); }
  // 书桌上方的墙板：书、小奖杯、相框、小绿植
  det.b(1.7, 0.05, 0.3, PAL.woodLight, -3.3, 2.3, Z0 + 0.15); for (const dx of [-0.65, 0.65]) det.b(0.04, 0.18, 0.22, PAL.woodDark, -3.3 + dx, 2.12, Z0 + 0.12, false);
  const bookC = ['#e04e5b', '#5d7fb8', '#ffd23f', '#3fa39b', '#7d62b8', '#ee7a2c', '#f4efe4'];
  let bx = -4.05; bookC.forEach((c, k) => { const bh = 0.24 + (k * 7 % 4) * 0.03, bw = 0.05 + (k % 3) * 0.015; det.b(bw, bh, 0.2, c, bx, 2.35, Z0 + 0.15); bx += bw + 0.008; });
  det.cyl(0.05, 0.03, '#c99a3a', -3.2, 2.35, Z0 + 0.15, 8); det.cyl(0.02, 0.08, '#e2b54a', -3.2, 2.38, Z0 + 0.15, 6); det.ball(0.07, '#e2b54a', -3.2, 2.52, Z0 + 0.15, 0);
  det.b(0.3, 0.24, 0.03, PAL.woodDark, -2.85, 2.35, Z0 + 0.1); det.b(0.24, 0.18, 0.01, '#9fd3c7', -2.85, 2.38, Z0 + 0.12, false); det.b(0.24, 0.07, 0.012, '#87a55b', -2.85, 2.38, Z0 + 0.125, false);
  det.cyl(0.06, 0.08, PAL.pot, -2.55, 2.35, Z0 + 0.15, 8); det.ball(0.09, PAL.leafLight, -2.55, 2.5, Z0 + 0.15, 0);
  // 日历（左墙书桌边）
  const cal = canvasTex(24, 30, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 24, 30); g.fillStyle = '#e04e5b'; g.fillRect(0, 0, 24, 7); g.fillStyle = '#ccc'; for (let i = 0; i < 20; i++) g.fillRect(2 + (i % 5) * 4, 10 + (i / 5 | 0) * 5, 3, 3); g.fillStyle = '#e04e5b'; g.fillRect(14, 20, 3, 3); });
  const calM = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), toon('#ffffff', { map: cal, unique: true })); calM.rotation.y = Math.PI / 2; calM.position.set(X0 + 0.02, 1.85, -3.1); scene.add(calM);
  // 挂钟（右墙）
  const clockT = canvasTex(16, 16, g => { g.fillStyle = '#f4efe4'; g.beginPath(); g.arc(8, 8, 7.5, 0, 7); g.fill(); g.fillStyle = '#1d1a2f'; for (let i = 0; i < 12; i++) g.fillRect(8 + Math.cos(i / 6 * Math.PI) * 6 - 0.5, 8 + Math.sin(i / 6 * Math.PI) * 6 - 0.5, 1, 1); g.fillRect(7.5, 3, 1, 5); g.fillRect(8, 7.5, 4, 1); });
  const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), [toon('#e04e5b'), toon('#ffffff', { map: clockT, unique: true }), toon('#e04e5b')]); ck.rotation.z = Math.PI / 2; ck.position.set(X1 - 0.04, 3.2, -0.4); scene.add(ck);
  // 开关、插座、插线板和线
  det.b(0.1, 0.16, 0.02, PAL.white, 0.6, 1.3, Z1 - 0.01, false);
  det.b(0.12, 0.12, 0.02, PAL.white, 0.5, 0.25, Z0 + 0.01, false);
  det.b(0.5, 0.06, 0.1, PAL.white, 0.7, 0, Z0 + 0.3); for (let i = 0; i < 3; i++) det.b(0.05, 0.03, 0.05, PAL.black, 0.55 + i * 0.12, 0.06, Z0 + 0.3, false);
  det.b(0.04, 0.03, 0.03, glow('#e04e5b', '#ff3b3b', 2), 0.92, 0.04, Z0 + 0.3, false);
  // 床柱、床头柜台灯
  for (const dz of [1.25]) for (const sx of [-1, 1]) det.cyl(0.06, 0.75, PAL.woodDark, -3.45 + sx * 0.92, 0, -1.2 + dz + 0.1, 8);
  det.cyl(0.08, 0.04, PAL.woodDark, -4.15, 0.75, 0.75, 8); det.cyl(0.02, 0.3, PAL.woodDark, -4.15, 0.79, 0.75, 6);
  det.cyl(0.11, 0.18, glow('#f2e2b0', '#ffd27a', 1.5), -4.15, 1.05, 0.75, 10, 0.16);
  // 门板
  det.b(0.5, 0.9, 0.02, '#b8895a', 1.95, 0.25, Z1 - 0.15, false); det.b(0.5, 0.9, 0.02, '#b8895a', 1.25, 0.25, Z1 - 0.15, false);
  // 地上的小碎物：骰子、铅笔、杂志、游戏手册
  det.b(0.07, 0.07, 0.07, PAL.white, 0.2, 0, 0.6).rotation.y = 0.5; det.b(0.07, 0.07, 0.07, PAL.red, 0.32, 0, 0.66).rotation.y = 1.2;
  for (const [x, z, r, c] of [[-0.9, 0.2, 0.3, '#ffd23f'], [-0.8, 0.28, 1.4, '#3fa39b']]) { const pc = det.b(0.3, 0.025, 0.025, c, x, 0.0, z, false); pc.rotation.y = r; }
  const mag = det.b(0.42, 0.02, 0.56, '#3d4f7a', 2.9, 0, -0.9); mag.rotation.y = -0.4; const mag2 = det.b(0.4, 0.025, 0.54, '#ffd23f', 2.95, 0.02, -0.85); mag2.rotation.y = -0.1;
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
  const body = new THREE.Mesh(box(0.28, 0.36, 0.07), toon('#cfc8bd')); body.castShadow = true; grp.add(body);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(box(0.24, 0.012, 0.075), toon('#b8b0a2')); r.position.set(0, 0.15 - i * 0.025, 0); grp.add(r); }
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
