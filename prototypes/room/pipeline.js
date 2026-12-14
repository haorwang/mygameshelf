// 画面管线：借卡通 GTA 的「低分辨率渲染 → 逐格描边 → 最近邻放大」，把正交相机换成透视 + 鱼眼。
// 先用很广的透视相机渲到 2 倍分辨率的缓冲，最后一遍按输出像素格做等距鱼眼映射，
// 所以弯曲是按像素格算的，像素永远方正；描边也在输出格子上算，粗细一致。
import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js';

export class FisheyePixel {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.setPixelRatio(1);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.BasicShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    this.SS = 2;              // 源缓冲相对输出格子的倍数
    this.targetRows = 600;    // 输出大约多少行像素（按物理像素算，视网膜屏也一样细）
    this.srcHalf = THREE.MathUtils.degToRad(74); // 源透视相机的水平半视角
    this.fo = THREE.MathUtils.degToRad(70);      // 鱼眼水平半视角
    this.camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 120);
    const mk = (depth) => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: depth ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: true, depthTexture: depth || null });
    this.depth = new THREE.DepthTexture(4, 4); this.depth.type = THREE.UnsignedIntType;
    this.colorRT = mk(this.depth);
    this.normalRT = mk(null);
    this.maskRT = mk(null);
    this.normalMat = new THREE.MeshNormalMaterial();
    this.maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.quadScene = new THREE.Scene(); this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: this.colorRT.texture }, tDepth: { value: this.depth }, tNormal: { value: this.normalRT.texture }, tMask: { value: this.maskRT.texture },
        uScale: { value: 3 }, uInner: { value: new THREE.Vector2(1, 1) }, uSrc: { value: new THREE.Vector2(1, 1) },
        uFo: { value: this.fo }, uTanSrc: { value: Math.tan(this.srcHalf) }, uTanHV: { value: new THREE.Vector2(1, 1) }, uNearFar: { value: new THREE.Vector2(0.1, 120) },
        uGrade: { value: new THREE.Vector3(1, 1, 1) }, uHi: { value: new THREE.Color('#ffd23f') }, uRim: { value: new THREE.Color('#1d1a2f') }
      },
      vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */`
        precision highp float;
        uniform sampler2D tColor, tDepth, tNormal, tMask;
        uniform float uScale, uFo, uTanSrc;
        uniform vec2 uInner, uSrc, uNearFar, uTanHV;
        uniform vec3 uGrade, uHi, uRim;
        // 输出格子 → 源缓冲像素（等距鱼眼：离中心的距离正比于角度）
        bool srcOf(vec2 p, out ivec2 s, out vec3 ray) {
          float L = max(uInner.x, uInner.y);
          vec2 q = ((p + 0.5) - uInner * 0.5) / (L * 0.5);   // 长边 = ±1
          float r = length(q);
          float th = r * uFo;
          if (th > 1.52) return false;
          float rs = tan(th);
          vec2 d = r > 1e-5 ? q / r * rs : vec2(0.0);        // 相机空间里的 tan 坐标
          vec2 uv = d / uTanHV;
          if (abs(uv.x) > 1.0 || abs(uv.y) > 1.0) return false;
          s = ivec2(floor((uv * 0.5 + 0.5) * uSrc));
          ray = normalize(vec3(d, -1.0));
          return true;
        }
        bool srcOfF(vec2 p, out ivec2 s) {
          float L = max(uInner.x, uInner.y);
          vec2 q = ((p + 0.5) - uInner * 0.5) / (L * 0.5);
          float r = length(q); float th = r * uFo;
          if (th > 1.52) return false;
          vec2 d = r > 1e-5 ? q / r * tan(th) : vec2(0.0);
          vec2 uv = d / uTanHV;
          if (abs(uv.x) > 1.0 || abs(uv.y) > 1.0) return false;
          s = ivec2(clamp(floor((uv * 0.5 + 0.5) * uSrc), vec2(0.0), uSrc - 1.0));
          return true;
        }
        float lin(ivec2 s) { float d = texelFetch(tDepth, s, 0).r; float n = uNearFar.x, f = uNearFar.y; return n * f / (f - d * (f - n)); }
        vec3 nrm(ivec2 s) { return texelFetch(tNormal, s, 0).xyz * 2.0 - 1.0; }
        void main() {
          vec2 p = floor(gl_FragCoord.xy / uScale);
          ivec2 s; vec3 ray;
          if (!srcOf(p, s, ray)) { gl_FragColor = vec4(0.067, 0.055, 0.1, 1.0);
            #include <colorspace_fragment>
            return; }
          // 每个输出格子取 4 个子采样点取平均（盒式超采样）：细窗框、木架边缘不再出现忽亮忽暗的碎点和锯齿
          vec3 col = vec3(0.0); float nAcc = 0.0;
          for (int k = 0; k < 4; k++) {
            vec2 sub = vec2(k == 1 || k == 3 ? 0.25 : -0.25, k >= 2 ? 0.25 : -0.25);
            ivec2 ss; vec3 rr2;
            if (srcOfF(p + sub, ss)) { col += texelFetch(tColor, ss, 0).rgb; nAcc += 1.0; }
          }
          col = nAcc > 0.0 ? col / nAcc : texelFetch(tColor, s, 0).rgb;
          float d = lin(s); vec3 n = nrm(s); float m = texelFetch(tMask, s, 0).r;
          float ndv = max(abs(dot(n, ray)), 0.12);
          float depthEdge = 0.0, normalEdge = 0.0, hiEdge = 0.0;
          vec2 o[4] = vec2[4](vec2(1,0), vec2(-1,0), vec2(0,1), vec2(0,-1));
          for (int i = 0; i < 4; i++) {
            ivec2 t; vec3 rr; if (!srcOf(p + o[i], t, rr)) continue;
            float dq = lin(t); float diff = dq - d;
            depthEdge = max(depthEdge, step((0.05 + d * 0.03) / ndv, diff));
            vec3 nq = nrm(t);
            float nd = dot(n - nq, vec3(-0.6, 0.8, 0.3));
            float creaseOk = step(abs(diff), (0.04 + d * 0.02) / ndv) * step(0.02, nd);
            normalEdge = max(normalEdge, creaseOk * smoothstep(0.25, 0.6, 1.0 - dot(n, nq)));
            float mq = texelFetch(tMask, t, 0).r;
            hiEdge = max(hiEdge, step(0.5, mq) * step(m, 0.5));
          }
          if (depthEdge > 0.5) col = mix(col * 0.32, uRim * 0.5, 0.35);
          else if (normalEdge > 0.0) col *= 1.0 + 0.28 * normalEdge;
          col *= uGrade;
          if (m > 0.5) col *= 1.12;
          if (hiEdge > 0.5) col = uHi;
          // 镜头暗角
          vec2 q = ((p + 0.5) - uInner * 0.5) / (max(uInner.x, uInner.y) * 0.5);
          col *= 1.0 - 0.28 * smoothstep(0.55, 1.15, length(q));
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }`,
      depthTest: false, depthWrite: false
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); quad.frustumCulled = false; this.quadScene.add(quad);
  }
  resize(w, h) {
    this.W = w; this.H = h;
    // 按物理像素切格子：视网膜屏上一个游戏像素 = 3 个物理像素左右（以前是 4 个）
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    const dw = Math.round(w * dpr), dh = Math.round(h * dpr);
    let scale = Math.max(2, Math.round(Math.min(dh, dw * 0.75) / this.targetRows));
    while ((dw / scale) * (dh / scale) > 620000) scale++;   // 格子总数封顶，手机和 4K 屏都不至于太费
    this.scale = scale; this.innerW = Math.ceil(dw / scale); this.innerH = Math.ceil(dh / scale);
    this.srcW = this.innerW * this.SS; this.srcH = this.innerH * this.SS;
    for (const rt of [this.colorRT, this.normalRT, this.maskRT]) rt.setSize(this.srcW, this.srcH);
    const u = this.mat.uniforms; u.uScale.value = scale; u.uInner.value.set(this.innerW, this.innerH); u.uSrc.value.set(this.srcW, this.srcH);
    this.updateCam();
  }
  updateCam() {
    const c = this.camera, T = Math.tan(this.srcHalf), land = this.innerW >= this.innerH;
    const tanH = land ? T : T * this.innerW / this.innerH, tanV = land ? T * this.innerH / this.innerW : T;
    c.aspect = this.innerW / this.innerH;
    c.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanV));
    c.updateProjectionMatrix();
    const u = this.mat.uniforms; u.uFo.value = this.fo; u.uTanSrc.value = T; u.uTanHV.value.set(tanH, tanV);
  }
  setFisheye(halfRad) { this.fo = halfRad; this.srcHalf = Math.min(THREE.MathUtils.degToRad(76), halfRad + 0.08); this.updateCam(); }

  // 屏幕坐标 → 世界射线方向（给点击用）
  rayDir(sx, sy, out) {
    const L = Math.max(this.W, this.H) / 2, qx = (sx - this.W / 2) / L, qy = -(sy - this.H / 2) / L;
    const r = Math.hypot(qx, qy), th = r * this.fo;
    const k = r > 1e-6 ? Math.sin(th) / r : 0;
    out.set(qx * k, qy * k, -Math.cos(th)).applyQuaternion(this.camera.quaternion).normalize();
    return out;
  }
  // 世界点 → 屏幕坐标（给广告位等 HTML 覆盖层用）
  project(v, out) {
    const p = v.clone().applyMatrix4(this.camera.matrixWorldInverse);
    const len = p.length(), th = Math.acos(Math.max(-1, Math.min(1, -p.z / len)));
    const rxy = Math.hypot(p.x, p.y) || 1e-6, r = th / this.fo;
    const qx = p.x / rxy * r, qy = p.y / rxy * r;
    const L = Math.max(this.W, this.H) / 2;
    out.x = this.W / 2 + qx * L; out.y = this.H / 2 - qy * L; out.z = th; return out;
  }

  render(scene, grade, maskRoot) {
    const r = this.renderer, cam = this.camera;
    r.setRenderTarget(this.colorRT); r.render(scene, cam);
    const bg = scene.background, sh = r.shadowMap.enabled;
    scene.background = null; r.shadowMap.enabled = false;
    scene.overrideMaterial = this.normalMat;
    r.setRenderTarget(this.normalRT); r.setClearColor(0x8080ff, 1); r.clear(); r.render(scene, cam);
    // 悬停物体的遮罩（第 1 层）
    r.setRenderTarget(this.maskRT); r.setClearColor(0x000000, 1); r.clear();
    if (maskRoot) { scene.overrideMaterial = this.maskMat; cam.layers.set(1); r.render(scene, cam); cam.layers.set(0); }
    scene.overrideMaterial = null; scene.background = bg; r.shadowMap.enabled = sh;
    const u = this.mat.uniforms; u.uNearFar.value.set(cam.near, cam.far); u.uGrade.value.copy(grade);
    r.setRenderTarget(null); r.render(this.quadScene, this.quadCam);
  }
}
