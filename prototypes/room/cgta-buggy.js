// 这是从 cartoongta 打包过来的沙滩车车身（src/vehicles/OffroadModels.ts），给卧室首页的遥控车用。
// 打包后本地改了两处（标着「卧室首页改动」）：去掉备胎、轮子换成玩具软胶胎。重新打包的话记得把这两处补回来。
// entry.ts
import * as THREE5 from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js";

// ../cartoongta/src/vehicles/OffroadModels.ts
import * as THREE4 from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js";

// ../cartoongta/src/render/geom.ts
import * as THREE2 from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js";

// ../cartoongta/src/render/materials.ts
import * as THREE from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js";

// ../cartoongta/src/render/palette.ts
var PAL = {
  // ground
  asphalt: "#6c656d",
  asphaltDark: "#5d5760",
  laneWhite: "#e9e4d6",
  laneYellow: "#e2b54a",
  grass: "#87a55b",
  grassDark: "#76944f",
  grassLight: "#97b466",
  sidewalk: "#c4b79d",
  sidewalkLight: "#dfd7c3",
  curb: "#b3a68d",
  sand: "#d9c99a",
  water: "#4fa8a8",
  waterDeep: "#3d8f97",
  dirt: "#9b7d5c",
  // building materials
  wallCream: "#e7dcc2",
  wallMint: "#a9cdb6",
  wallPink: "#e2a99a",
  wallBlue: "#8fb2c9",
  wallYellow: "#e8cf86",
  wallBrick: "#b0614d",
  wallWhite: "#efeae0",
  roofGrey: "#8d8c94",
  roofBrown: "#8a5a44",
  roofGreen: "#5f8a6a",
  roofRed: "#b4534a",
  roofDark: "#4b4a55",
  trim: "#f2ede2",
  trimDark: "#3b3a45",
  glass: "#2f4a63",
  glassNight: "#ffd27a",
  door: "#b9473f",
  awningRed: "#d4544a",
  awningTeal: "#3fa39b",
  signTeal: "#43b3a6",
  signRed: "#d65745",
  // vegetation
  trunk: "#7a5236",
  leaf: "#6f9a4c",
  leafLight: "#86b05a",
  leafDark: "#5a8440",
  palmLeaf: "#6fa34f",
  bush: "#678f46",
  blossom: "#d8684f",
  // props
  metalDark: "#3a3946",
  metalLight: "#a7a6b0",
  concrete: "#bdb6a8",
  hydrant: "#d6493d",
  cone: "#ee7a2c",
  bin: "#4d6b4f",
  wood: "#9a6a43",
  // vehicles
  tyre: "#26252d",
  hub: "#c9c7cf",
  carGlass: "#2b3644",
  headlight: "#fff3c2",
  taillight: "#d8302f",
  bumper: "#d7d3cb",
  // characters
  skin: "#f0b98d",
  skinDark: "#c98a5e",
  hairBrown: "#5b3a2a",
  hoodie: "#e04e5b",
  // protagonist accent: nobody else wears this
  hoodieDark: "#b2384a",
  jeans: "#3d4f7a",
  shoe: "#f2efe8",
  shades: "#1e1d26",
  // lighting
  shadowTint: "#6d5c9c",
  // purple "sky fill" that colours every shadow
  outline: "#262f35"
};

// ../cartoongta/src/render/materials.ts
function makeRamp() {
  const n = 32;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const ndl = (i + 0.5) / n * 2 - 1;
    const v = ndl < 0.02 ? 0 : ndl < 0.42 ? 150 : 255;
    data.set([v, v, v, 255], i * 4);
  }
  const tex = new THREE.DataTexture(data, n, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
var RAMP = makeRamp();
var TEX_PER_M = 14;
function makePattern(kind) {
  const size = 16;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, size, size);
  const line = (y, shade) => {
    g.fillStyle = shade;
    g.fillRect(0, y, size, 1);
  };
  switch (kind) {
    case "siding":
      for (let y = 3; y < size; y += 4) line(y, "#d9d4cc");
      break;
    case "corrugated":
      for (let x = 1; x < size; x += 3) {
        g.fillStyle = "#d6d6dc";
        g.fillRect(x, 0, 1, size);
      }
      break;
    case "shingle":
      for (let y = 3; y < size; y += 4) {
        line(y, "#c9c3c0");
        const off = (y >> 2) % 2 === 0 ? 0 : 3;
        for (let x = off; x < size; x += 6) {
          g.fillStyle = "#d8d2cf";
          g.fillRect(x, y - 3, 1, 3);
        }
      }
      break;
    case "brick":
      for (let y = 1; y < size; y += 3) {
        line(y, "#d8c7c0");
        const off = (y - 1) / 3 % 2 === 0 ? 0 : 2;
        for (let x = off; x < size; x += 4) {
          g.fillStyle = "#d8c7c0";
          g.fillRect(x, y + 1, 1, 2);
        }
      }
      break;
    case "plank":
      for (let x = 3; x < size; x += 4) {
        g.fillStyle = "#d5cdc4";
        g.fillRect(x, 0, 1, size);
      }
      break;
    case "tile":
      for (let y = 7; y < size; y += 8) line(y, "#ebe7df");
      for (let x = 7; x < size; x += 8) {
        g.fillStyle = "#ebe7df";
        g.fillRect(x, 0, 1, size);
      }
      break;
    case "speckle": {
      let s = 7;
      for (let i = 0; i < 10; i++) {
        s = s * 1103515245 + 12345 & 2147483647;
        const x = s % size;
        s = s * 1103515245 + 12345 & 2147483647;
        const y = s % size;
        g.fillStyle = i % 2 ? "#f0f0f0" : "#e6e6e6";
        g.fillRect(x, y, 1, 1);
      }
      break;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
var patternCache = /* @__PURE__ */ new Map();
function pattern(kind) {
  let t = patternCache.get(kind);
  if (!t) {
    t = makePattern(kind);
    patternCache.set(kind, t);
  }
  return t;
}
var matCache = /* @__PURE__ */ new Map();
function colorOf(c) {
  const hex = PAL[c] ?? c;
  return new THREE.Color(hex);
}
function toon(c, opts = {}) {
  const key = `${c}|${opts.pattern ?? ""}|${opts.emissive ?? ""}|${opts.emissiveIntensity ?? ""}`;
  if (!opts.unique) {
    const hit = matCache.get(key);
    if (hit) return hit;
  }
  const m = new THREE.MeshToonMaterial({ color: colorOf(c), gradientMap: RAMP });
  if (opts.pattern) m.map = pattern(opts.pattern);
  if (opts.emissive) {
    m.emissive = colorOf(opts.emissive);
    m.emissiveIntensity = opts.emissiveIntensity ?? 1;
  }
  if (!opts.unique) matCache.set(key, m);
  return m;
}
var nightGlow = [];
function glowAtNight(c, glow, strength = 1, opts = {}) {
  const key = `${c}|${glow}|${strength}|${opts.pattern ?? ""}`;
  const hit = glowCache.get(key);
  if (hit) return hit;
  const m = toon(c, { ...opts, unique: true });
  nightGlow.push({ mat: m, color: colorOf(glow), strength });
  glowCache.set(key, m);
  return m;
}
var glowCache = /* @__PURE__ */ new Map();

// ../cartoongta/src/render/geom.ts
var PATTERN_TEX = 16;
function box(w, h, d) {
  const g = new THREE2.BoxGeometry(w, h, d);
  const uv = g.getAttribute("uv");
  const spans = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h]
  ];
  const k = TEX_PER_M / PATTERN_TEX;
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * spans[f][0] * k, uv.getY(i) * spans[f][1] * k);
    }
  }
  uv.needsUpdate = true;
  return g;
}
function flatGeometry(tris) {
  const pos = [];
  for (const t of tris) pos.push(...t);
  const g = new THREE2.BufferGeometry();
  g.setAttribute("position", new THREE2.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const uv = [];
  const k = TEX_PER_M / PATTERN_TEX;
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    if (nx >= ny && nx >= nz) uv.push(p.getZ(i) * k, p.getY(i) * k);
    else if (nz >= ny) uv.push(p.getX(i) * k, p.getY(i) * k);
    else uv.push(p.getX(i) * k, p.getZ(i) * k);
  }
  g.setAttribute("uv", new THREE2.Float32BufferAttribute(uv, 2));
  return g;
}
function quad(a, b, c, d) {
  return [[...a, ...b, ...c], [...a, ...c, ...d]];
}
function taperedBox(bw, bd, tw, td, h, shiftZ = 0) {
  const bx2 = bw / 2, bz = bd / 2, tx = tw / 2, tz = td / 2;
  const B = [[-bx2, 0, -bz], [bx2, 0, -bz], [bx2, 0, bz], [-bx2, 0, bz]];
  const T = [[-tx, h, -tz + shiftZ], [tx, h, -tz + shiftZ], [tx, h, tz + shiftZ], [-tx, h, tz + shiftZ]];
  const tris = [
    ...quad(T[3], T[2], T[1], T[0]),
    // top
    ...quad(B[0], B[1], B[2], B[3]),
    // bottom
    ...quad(B[3], B[2], T[2], T[3]),
    // +z
    ...quad(B[1], B[0], T[0], T[1]),
    // -z
    ...quad(B[2], B[1], T[1], T[2]),
    // +x
    ...quad(B[0], B[3], T[3], T[0])
    // -x
  ];
  return flatGeometry(tris);
}
function mesh(geo, mat, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE2.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (opts.rotY) m.rotation.y = opts.rotY;
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  return m;
}

// ../cartoongta/src/vehicles/parts.ts
import * as THREE3 from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js";
function tube(a, b, r, mat, sides = 6) {
  const A = new THREE3.Vector3(...a), B = new THREE3.Vector3(...b);
  const len = A.distanceTo(B);
  const g = new THREE3.CylinderGeometry(r, r, len, sides);
  const m = mesh(g, mat);
  m.position.copy(A).lerp(B, 0.5);
  m.quaternion.setFromUnitVectors(new THREE3.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
function cylX(r, len, mat, sides = 10) {
  const g = new THREE3.CylinderGeometry(r, r, len, sides);
  g.rotateZ(Math.PI / 2);
  return mesh(g, mat);
}
function cylZ(r, len, mat, sides = 10, r2 = r) {
  const g = new THREE3.CylinderGeometry(r2, r, len, sides);
  g.rotateX(Math.PI / 2);
  return mesh(g, mat);
}
function bx(w, h, d, mat, x = 0, y = 0, z = 0, cast = true) {
  return mesh(box(w, h, d), mat, x, y, z, { cast });
}

// ../cartoongta/src/vehicles/OffroadModels.ts
function lights() {
  const tail = new THREE4.MeshToonMaterial({ color: colorOf("taillight"), gradientMap: RAMP, emissive: colorOf("taillight"), emissiveIntensity: 0 });
  const reverse = new THREE4.MeshToonMaterial({ color: colorOf("wallWhite"), gradientMap: RAMP, emissive: colorOf("headlight"), emissiveIntensity: 0 });
  return { tail, reverse, head: glowAtNight("headlight", "headlight", 1.5) };
}
function buggyBody(color, s) {
  const g = new THREE4.Group();
  const add = (o) => (g.add(o), o);
  const paint = toon(color);
  const frame = toon("metalDark");
  const dark = toon("tyre");
  const chrome = toon("bumper");
  const seat = toon("trimDark");
  const { tail, reverse, head } = lights();
  const W = s.halfW * 2, L = s.halfL * 2;
  const fy = -0.18;
  const r = 0.045;
  add(bx(W - 0.5, 0.08, L - 0.7, frame, 0, fy, -0.05));
  for (const sx of [-1, 1]) add(bx(0.22, 0.22, 1.5, paint, sx * (W / 2 - 0.36), fy + 0.12, -0.05));
  add(mesh(taperedBox(W - 0.55, 0.9, W - 0.8, 0.5, 0.28, -0.15), paint, 0, fy + 0.05, L / 2 - 0.55));
  add(bx(W - 0.9, 0.05, 0.35, toon("wallWhite"), 0, fy + 0.34, L / 2 - 0.62));
  add(bx(0.36, 0.03, 0.12, toon("trimDark"), 0, fy + 0.37, L / 2 - 0.62, false));
  for (const sx of [-1, 1]) {
    // 卧室首页改动（用户 12-15）：前轮上那块红色挡泥板缩小后像多出来的一块板子，去掉
    // add(mesh(taperedBox(0.42, 0.9, 0.42, 0.55, 0.08, 0.05), paint, sx * (s.wheelX + 0.02), 0.2, s.wheelFrontZ + 0.05));
  }
  const cy = 1.05;
  const cz0 = 0.5, cz1 = -0.75;
  const hw = W / 2 - 0.3;
  const T = (a, b) => add(tube(a, b, r, paint));
  for (const sx of [-1, 1]) {
    const x = sx * hw;
    T([x, fy, cz0 + 0.35], [x * 0.85, cy, cz0 - 0.1]);
    T([x, fy, cz1], [x * 0.85, cy, cz1 + 0.05]);
    T([x * 0.85, cy, cz0 - 0.1], [x * 0.85, cy, cz1 + 0.05]);
    T([x, fy + 0.35, cz0 + 0.25], [x, fy + 0.35, cz1]);
    T([x * 0.85, cy, cz1 + 0.05], [x * 0.6, fy + 0.25, -L / 2 + 0.25]);
    T([x, fy + 0.05, L / 2 - 0.35], [x, fy + 0.05, cz0 + 0.35]);
  }
  T([-hw * 0.85, cy, cz0 - 0.1], [hw * 0.85, cy, cz0 - 0.1]);
  T([-hw * 0.85, cy, cz1 + 0.05], [hw * 0.85, cy, cz1 + 0.05]);
  T([-hw * 0.85, cy, cz1 + 0.05], [hw * 0.85, fy + 0.35, cz1]);
  add(bx(hw * 1.7 - 0.1, 0.04, 1.1, toon("trimDark"), 0, cy + 0.03, (cz0 + cz1) / 2 - 0.05));
  add(bx(hw * 1.5, 0.12, 0.12, frame, 0, cy + 0.1, cz0 - 0.08));
  for (let i = 0; i < 4; i++) add(bx(0.18, 0.1, 0.06, head, -hw * 0.6 + i * hw * 1.2 / 3, cy + 0.1, cz0 - 0.01, false));
  for (const sx of [-1, 1]) {
    add(bx(0.48, 0.12, 0.5, seat, sx * 0.3, fy + 0.12, -0.25));
    add(mesh(taperedBox(0.48, 0.14, 0.4, 0.12, 0.62, -0.05), seat, sx * 0.3, fy + 0.15, -0.52));
    add(bx(0.06, 0.4, 0.03, toon("wallYellow"), sx * 0.3 - 0.1, fy + 0.55, -0.43, false));
    add(bx(0.06, 0.4, 0.03, toon("wallYellow"), sx * 0.3 + 0.1, fy + 0.55, -0.43, false));
  }
  const wheel = new THREE4.TorusGeometry(0.16, 0.035, 4, 10);
  const sw = add(mesh(wheel, dark, 0.3, fy + 0.62, 0.12));
  sw.rotation.x = -0.9;
  add(tube([0.3, fy + 0.62, 0.12], [0.3, fy + 0.25, 0.5], 0.03, frame));
  const ez = -L / 2 + 0.45;
  add(bx(0.75, 0.42, 0.6, frame, 0, fy + 0.3, ez));
  add(bx(0.62, 0.1, 0.5, toon("metalLight"), 0, fy + 0.56, ez));
  for (const sx of [-1, 1]) {
    const f = add(cylX(0.13, 0.18, chrome, 8));
    f.position.set(sx * 0.48, fy + 0.6, ez + 0.05);
  }
  add(bx(0.85, 0.42, 0.06, toon("metalLight"), 0, fy + 0.45, ez + 0.38));
  for (const sx of [-1, 1]) {
    add(tube([sx * 0.22, fy + 0.25, ez - 0.25], [sx * 0.28, fy + 0.3, -L / 2 - 0.05], 0.05, toon("metalLight")));
    add(tube([sx * 0.28, fy + 0.3, -L / 2 - 0.05], [sx * 0.3, fy + 0.85, -L / 2 - 0.12], 0.05, toon("metalLight")));
  }
  const spare = add(cylX(0.38, 0.22, dark, 12));
  spare.rotation.z = 0;
  spare.rotation.x = Math.PI / 2;
  spare.position.set(0, cy - 0.15, cz1 - 0.3);
  spare.rotation.set(0.5, 0, Math.PI / 2);
  spare.visible = false; // 卧室首页改动：缩成玩具大小后备胎看起来像一块黑板子，去掉
  for (const sx of [-1, 1]) {
    add(bx(0.14, 0.12, 0.05, tail, sx * (hw - 0.02), fy + 0.42, -L / 2 + 0.22, false));
    add(bx(0.08, 0.08, 0.05, reverse, sx * (hw - 0.18), fy + 0.42, -L / 2 + 0.22, false));
    add(bx(0.16, 0.12, 0.06, head, sx * 0.35, fy + 0.3, L / 2 - 0.12, false));
  }
  const bumperF = bx(W - 0.6, 0.09, 0.09, frame, 0, fy + 0.08, L / 2 - 0.05);
  const bumperR = bx(W - 0.6, 0.09, 0.09, frame, 0, fy + 0.12, -L / 2 + 0.05);
  bumperF.userData.noMerge = bumperR.userData.noMerge = true;
  g.add(bumperF, bumperR);
  add(tube([-hw * 0.85, cy, cz1 + 0.05], [-hw * 0.85 - 0.05, cy + 1.3, cz1 - 0.05], 0.015, frame, 4));
  add(bx(0.03, 0.18, 0.32, toon("cone"), -hw * 0.85 - 0.05, cy + 1.2, cz1 - 0.24, false));
  return { group: g, bumperF, bumperR, tail, reverse };
}
function offroadBody(color, s) {
  const g = new THREE4.Group();
  const add = (o) => (g.add(o), o);
  const paint = toon(color);
  const dark = toon("tyre");
  const metal = toon("metalDark");
  const chrome = toon("bumper");
  const seam = toon("trimDark");
  const glass = toon("carGlass");
  const { tail, reverse, head } = lights();
  const W = s.halfW * 2, L = s.halfL * 2;
  const bottom = -0.1;
  const lowerH = 0.72;
  const top = bottom + lowerH;
  add(mesh(box(W, lowerH, L), paint, 0, bottom + lowerH / 2, 0));
  add(mesh(box(W + 0.01, 0.16, L + 0.01), toon("trimDark"), 0, bottom + 0.1, 0, { cast: false }));
  add(bx(W - 0.4, 0.06, 1, metal, 0, bottom - 0.02, L / 2 - 0.6));
  for (const wz of [s.wheelFrontZ, s.wheelRearZ]) {
    for (const sx of [-1, 1]) {
      add(mesh(box(0.05, lowerH - 0.1, s.wheelRadius * 2.3), dark, sx * (W / 2 + 5e-3), bottom + (lowerH - 0.1) / 2, wz, { cast: false }));
      add(bx(0.2, 0.12, s.wheelRadius * 2.6, dark, sx * (W / 2 + 0.08), top - 0.08, wz));
      add(bx(0.2, 0.3, 0.12, dark, sx * (W / 2 + 0.08), top - 0.25, wz + s.wheelRadius * 1.25));
      add(bx(0.2, 0.3, 0.12, dark, sx * (W / 2 + 0.08), top - 0.25, wz - s.wheelRadius * 1.25));
    }
  }
  for (const sx of [-1, 1]) {
    add(bx(0.18, 0.08, L - s.wheelRadius * 2.8 - 0.3, metal, sx * (W / 2 + 0.08), bottom + 0.02, (s.wheelFrontZ + s.wheelRearZ) / 2));
    for (const z of [0.95, -0.15, -1.25]) add(bx(0.03, lowerH * 0.75, 0.035, seam, sx * (W / 2 + 0.012), bottom + lowerH * 0.55, z, false));
    for (const z of [0.6, -0.5]) add(bx(0.05, 0.05, 0.18, chrome, sx * (W / 2 + 0.02), top - 0.15, z, false));
    for (const z of [0.85, -0.25]) for (const hy of [0.2, 0.45]) add(bx(0.04, 0.08, 0.06, metal, sx * (W / 2 + 0.02), bottom + hy, z, false));
  }
  add(bx(W - 0.5, 0.08, 1.1, paint, 0, top + 0.04, L / 2 - 0.6));
  for (let i = 0; i < 3; i++) add(bx(0.5, 0.012, 0.05, seam, 0, top + 0.085, L / 2 - 0.35 - i * 0.12, false));
  const cz = -0.45, cabL = 2.3, cabH = 0.78;
  add(mesh(taperedBox(W - 0.06, cabL, W - 0.16, cabL - 0.25, cabH, -0.1), glass, 0, top, cz));
  add(bx(W - 0.12, 0.1, cabL - 0.2, paint, 0, top + cabH + 0.04, cz - 0.1));
  for (const sx of [-1, 1]) {
    for (const pz of [cz + cabL / 2 - 0.15, cz + 0.05, cz - cabL / 2 + 0.15]) add(bx(0.08, cabH * 0.96, 0.12, paint, sx * (W / 2 - 0.06), top + cabH * 0.48, pz));
  }
  add(tube([-(W / 2 + 0.08), top - 0.1, cz + cabL / 2 + 0.05], [-(W / 2 + 0.08), top + cabH + 0.25, cz + cabL / 2 - 0.1], 0.07, metal));
  add(bx(0.18, 0.12, 0.2, metal, -(W / 2 + 0.08), top + cabH + 0.3, cz + cabL / 2 - 0.05));
  const ry = top + cabH + 0.15;
  for (const sx of [-1, 1]) add(bx(0.06, 0.08, cabL - 0.1, metal, sx * (W / 2 - 0.12), ry, cz - 0.1));
  for (const rz of [-1.1, -0.4, 0.3]) add(bx(W - 0.2, 0.05, 0.06, metal, 0, ry, cz + rz + 0.1));
  add(bx(W - 0.3, 0.14, 0.14, metal, 0, ry + 0.06, cz + cabL / 2 - 0.12));
  for (let i = 0; i < 5; i++) add(bx(0.2, 0.1, 0.06, head, -0.8 + i * 0.4, ry + 0.06, cz + cabL / 2 - 0.04, false));
  for (const jx of [-0.35, 0.05]) add(bx(0.3, 0.26, 0.48, toon("roofRed"), jx, ry + 0.16, cz - 0.75));
  add(bx(0.12, 0.06, 0.9, toon("wood"), 0.55, ry + 0.07, cz - 0.6));
  add(bx(W * 0.55, 0.36, 0.05, seam, 0, top - 0.25, L / 2 + 0.01, false));
  for (let i = 0; i < 6; i++) add(bx(0.06, 0.3, 0.06, paint, -0.5 + i * 0.2, top - 0.25, L / 2 + 0.02, false));
  for (const sx of [-1, 1]) {
    const hl = add(cylZ(0.13, 0.08, head, 8));
    hl.position.set(sx * (W / 2 - 0.25), top - 0.22, L / 2 + 0.03);
    add(bx(0.1, 0.08, 0.06, toon("cone"), sx * (W / 2 - 0.08), top - 0.4, L / 2 + 0.02, false));
    add(bx(0.18, 0.13, 0.13, paint, sx * (W / 2 + 0.08), top + 0.15, cz + cabL / 2 - 0.15));
  }
  const bumperF = new THREE4.Mesh();
  {
    const bar = new THREE4.Group();
    bar.add(bx(W + 0.1, 0.18, 0.2, metal, 0, 0, 0));
    bar.add(bx(0.5, 0.2, 0.22, toon("metalLight"), 0, 0.02, 0.06));
    for (const sx of [-0.45, 0.45]) {
      bar.add(tube([sx, 0.08, 0.05], [sx, 0.62, -0.05], 0.045, metal));
      bar.add(tube([sx, 0.62, -0.05], [-sx * 0 + sx * 0.6, 0.62, -0.08], 0.045, metal));
    }
    bar.add(tube([-0.45, 0.62, -0.05], [0.45, 0.62, -0.05], 0.045, metal));
    bar.updateMatrixWorld(true);
    const geos = [];
    bar.traverse((o) => {
      const m = o;
      if (!m.isMesh) return;
      const gg = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld);
      for (const n of Object.keys(gg.attributes)) if (!["position", "normal"].includes(n)) gg.deleteAttribute(n);
      geos.push(gg);
    });
    const merged = mergeSimple(geos);
    bumperF.geometry = merged;
    bumperF.material = metal;
    bumperF.position.set(0, bottom + 0.15, L / 2 + 0.12);
    bumperF.castShadow = bumperF.receiveShadow = true;
  }
  const bumperR = bx(W + 0.06, 0.2, 0.18, metal, 0, bottom + 0.15, -L / 2 - 0.08);
  bumperF.userData.noMerge = bumperR.userData.noMerge = true;
  g.add(bumperF, bumperR);
  const spare = add(cylZ(0.48, 0.3, dark, 12));
  spare.position.set(0, top + 0.1, -L / 2 - 0.17);
  const hub = add(cylZ(0.25, 0.32, toon("hub"), 8));
  hub.position.copy(spare.position);
  for (const sx of [-1, 1]) {
    add(bx(0.14, 0.32, 0.06, tail, sx * (W / 2 - 0.12), top - 0.25, -L / 2 - 0.01, false));
    add(bx(0.12, 0.1, 0.06, reverse, sx * (W / 2 - 0.12), top - 0.48, -L / 2 - 0.01, false));
  }
  add(bx(0.12, 0.1, 0.2, metal, 0, bottom + 0, -L / 2 - 0.2));
  add(bx(W - 0.3, 0.42, 0.03, glass, 0, top + 0.42, -L / 2 + 0.01, false));
  return { group: g, bumperF, bumperR, tail, reverse };
}
function mergeSimple(geos) {
  let n = 0;
  for (const g of geos) n += g.getAttribute("position").count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of geos) {
    const p = g.getAttribute("position"), q = g.getAttribute("normal");
    for (let i = 0; i < p.count; i++) {
      pos.set([p.getX(i), p.getY(i), p.getZ(i)], (o + i) * 3);
      nor.set([q.getX(i), q.getY(i), q.getZ(i)], (o + i) * 3);
    }
    o += p.count;
  }
  const out = new THREE4.BufferGeometry();
  out.setAttribute("position", new THREE4.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE4.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE4.BufferAttribute(uv, 2));
  return out;
}
var OFFROAD_BODIES = {
  buggy: buggyBody,
  offroad: offroadBody
};
function knobbyWheel(radius, wide) {
  const g = new THREE4.Group();
  const spin = new THREE4.Group();
  const w = wide ? 0.42 : 0.38;
  spin.add(cylX(radius * 0.93, w, toon("tyre"), 12));
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    const blk = bx(w * 0.42, 0.1, radius * 0.38, toon("tyre"), (i % 2 ? 1 : -1) * w * 0.22, 0, 0, false);
    blk.position.y = Math.cos(a) * radius * 0.93;
    blk.position.z = Math.sin(a) * radius * 0.93;
    blk.rotation.x = -a;
    spin.add(blk);
  }
  spin.add(cylX(radius * 0.55, w + 0.02, toon("metalDark"), 8));
  spin.add(cylX(radius * 0.42, w + 0.04, toon(wide ? "wallYellow" : "hub"), 8));
  for (let i = 0; i < 4; i++) {
    const sp = bx(w + 0.05, radius * 0.8, 0.07, toon("metalDark"), 0, 0, 0, false);
    sp.rotation.x = i / 4 * Math.PI;
    spin.add(sp);
  }
  g.add(spin);
  return g;
}

// entry.ts
var BUGGY = { halfW: 0.95, halfH: 0.35, halfL: 1.55, wheelX: 0.92, wheelFrontZ: 1.15, wheelRearZ: -1, wheelY: 0.05, wheelRadius: 0.5, suspensionRest: 0.5, maxSteer: 0.68 };
// 卧室首页改动：越野胎的胎纹块缩小后是一团锯齿黑影，换成玩具遥控车那种圆滚滚的软胶胎 + 黄色轮毂
function toyWheel(radius) {
  const g = new THREE5.Group(), spin = new THREE5.Group(), w = 0.46;
  spin.add(cylX(radius, w, toon("#3a3640"), 16));
  for (const s of [-1, 1]) { const sw = cylX(radius * 0.93, 0.05, toon("#2a2730"), 16); sw.position.x = s * (w / 2 + 0.005); spin.add(sw); }
  spin.add(cylX(radius * 0.56, w + 0.04, toon("#ffd23f"), 12));
  spin.add(cylX(radius * 0.22, w + 0.08, toon("#e04e5b"), 8));
  for (let i = 0; i < 3; i++) { const sp = bx(w + 0.06, radius * 0.95, 0.09, toon("#e8a92c"), 0, 0, 0, false); sp.rotation.x = i / 3 * Math.PI; spin.add(sp); }
  g.add(spin);
  return g;
}
function buildBuggy(color) {
  const parts = OFFROAD_BODIES.buggy(color, BUGGY);
  const root = new THREE5.Group();
  root.add(parts.group);
  const wheels = [];
  for (const [x, z, front] of [[BUGGY.wheelX, BUGGY.wheelFrontZ, true], [-BUGGY.wheelX, BUGGY.wheelFrontZ, true], [BUGGY.wheelX, BUGGY.wheelRearZ, false], [-BUGGY.wheelX, BUGGY.wheelRearZ, false]]) {
    const w = toyWheel(BUGGY.wheelRadius);
    w.position.set(x, 0, z);
    root.add(w);
    wheels.push({ g: w, spin: w.children[0], front });
  }
  return { root, body: parts.group, wheels, tail: parts.tail, reverse: parts.reverse, glows: nightGlow };
}
export {
  BUGGY,
  buildBuggy
};
