// 工作室品牌：四个候选名字 + logo（程序画，像素化后和游戏同风格），外加「用我自己的」上传。几版原型共用。
(function () {
  const KEY = 'shelf-brand-v2';
  const P = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const INK = '#1d1a2f';
  function outline(g, w) { g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); }

  const LIST = [
    { id: 'haowan', name: '好玩', en: 'HAOWAN', full: '好玩工作室', enFull: 'HAOWAN STUDIO', tag: '做点好玩的',
      why: '取你名字里的「好」(Hao)，「好玩」一语双关。中文一听就懂，英文也好念。logo 是一只笑起来的手柄。',
      bg: '#ffd23f', ink: INK, acc: '#ff4d6d', dark: '#1d1a2f',
      draw(g) {
        g.beginPath(); g.roundRect(8, 26, 84, 44, 22); g.moveTo(40, 70); g.arc(24, 70, 16, 0, Math.PI * 2); g.moveTo(92, 70); g.arc(76, 70, 16, 0, Math.PI * 2);
        g.fillStyle = '#ffd23f'; g.fill(); outline(g, 6);
        g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(11, 29, 78, 38, 19); g.fill();
        g.fillStyle = INK; g.fillRect(17, 44, 22, 9); g.fillRect(24, 37, 9, 23);
        g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(70, 42, 6, 0, 7); g.fill();
        g.fillStyle = '#3d7bff'; g.beginPath(); g.arc(81, 53, 6, 0, 7); g.fill();
        g.beginPath(); g.arc(52, 50, 9, 0.15 * Math.PI, 0.85 * Math.PI); outline(g, 5);
      } },
    { id: 'onetile', name: '一格', en: 'ONE TILE', full: '一格游戏', enFull: 'ONE TILE GAMES', tag: '一格一格搭出来的世界',
      why: '你的游戏都长在格子上：像素画面、大地图的「格」、流水线的格子。logo 是一块等距方块，世界从这一格开始。',
      bg: '#2bb39a', ink: '#ffffff', acc: '#7ee0c3', dark: '#0d2f2a',
      draw(g) {
        P(g, [[50, 10], [90, 31], [50, 52], [10, 31]]); g.fillStyle = '#9ff0d6'; g.fill(); outline(g, 6);
        P(g, [[10, 31], [50, 52], [50, 92], [10, 71]]); g.fillStyle = '#2bb39a'; g.fill(); outline(g, 6);
        P(g, [[90, 31], [50, 52], [50, 92], [90, 71]]); g.fillStyle = '#137a68'; g.fill(); outline(g, 6);
        P(g, [[44, 26], [56, 20], [62, 24], [50, 30]]); g.fillStyle = '#ffffff'; g.fill();
      } },
    { id: 'windup', name: '发条', en: 'WIND-UP', full: '发条工作室', enFull: 'WIND-UP GAMES', tag: '拧一下，就跑起来',
      why: '像上了发条的玩具，拧一下就跑。卡通赛车、小动物流水线都是这个味道：拿起来就能玩。logo 是一把发条钥匙。',
      bg: '#ff8a3d', ink: '#ffffff', acc: '#ffd36b', dark: '#2a1608',
      draw(g) {
        g.save(); g.translate(50, 50); g.rotate(-0.35); g.translate(-50, -50);
        g.beginPath(); g.roundRect(44, 40, 12, 46, 4); g.fillStyle = '#f2a541'; g.fill(); outline(g, 6);
        g.beginPath(); g.roundRect(36, 82, 28, 12, 5); g.fillStyle = '#c97a1e'; g.fill(); outline(g, 6);
        for (const sx of [-1, 1]) {
          g.beginPath(); g.ellipse(50 + sx * 21, 26, 21, 17, 0, 0, Math.PI * 2); g.ellipse(50 + sx * 22, 26, 8, 6, 0, 0, Math.PI * 2, true);
          g.fillStyle = '#f2a541'; g.fill('evenodd'); outline(g, 6);
        }
        g.beginPath(); g.arc(50, 33, 9, 0, 7); g.fillStyle = '#c97a1e'; g.fill(); outline(g, 6);
        g.fillStyle = '#fff3c4'; g.fillRect(47, 46, 4, 26);
        g.restore();
      } },
    { id: 'toyisle', name: '玩具岛', en: 'TOY ISLE', full: '玩具岛', enFull: 'TOY ISLE STUDIO', tag: '一座摆满玩具的小岛',
      why: '海战、开车开船的小镇、赛车，合起来像一座摆满玩具的小岛。名字有画面感，适合做成一张会动的地图首页。',
      bg: '#3fa7d6', ink: '#ffffff', acc: '#ffd98a', dark: '#0b2a3a',
      draw(g) {
        g.beginPath(); g.arc(50, 50, 44, 0, 7); g.fillStyle = '#3fa7d6'; g.fill(); outline(g, 6);
        g.save(); g.beginPath(); g.arc(50, 50, 41, 0, 7); g.clip();
        g.fillStyle = '#7cc8ea'; g.fillRect(14, 78, 30, 4); g.fillRect(60, 84, 22, 4);
        g.beginPath(); g.ellipse(50, 72, 32, 11, 0, 0, 7); g.fillStyle = '#ffd98a'; g.fill(); outline(g, 5);
        g.restore();
        g.beginPath(); g.moveTo(48, 70); g.quadraticCurveTo(46, 50, 58, 34); outline(g, 11); g.beginPath(); g.moveTo(48, 70); g.quadraticCurveTo(46, 50, 58, 34); g.lineWidth = 5; g.strokeStyle = '#9a5b2e'; g.stroke();
        for (const a of [-2.7, -1.9, -0.9, -0.1]) {
          g.save(); g.translate(58, 33); g.rotate(a); g.beginPath(); g.ellipse(14, 0, 15, 6, 0, 0, 7); g.fillStyle = '#4cc76a'; g.fill(); outline(g, 4); g.restore();
        }
        g.beginPath(); g.arc(26, 30, 7, 0, 7); g.fillStyle = '#ff5a5a'; g.fill(); outline(g, 4);
      } }
  ];

  let st = { id: 'haowan', custom: { name: '我的工作室', en: 'MY STUDIO', logo: null } };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const subs = []; let img = null;
  function loadImg(cb) { if (!st.custom.logo) { img = null; cb && cb(); return; } img = new Image(); img.onload = () => cb && cb(); img.src = st.custom.logo; }
  function cur() {
    const c = LIST.find(x => x.id === st.id); if (c) return c;
    const cu = st.custom;
    return { id: 'custom', name: cu.name, en: cu.en, full: cu.name, enFull: cu.en, tag: '', why: '', bg: '#ffffff', ink: INK, acc: '#ff4d6d', dark: '#16141f',
      draw(g) {
        if (img && img.complete && img.width) { const s = Math.min(100 / img.width, 100 / img.height); g.drawImage(img, 50 - img.width * s / 2, 50 - img.height * s / 2, img.width * s, img.height * s); return; }
        g.beginPath(); g.roundRect(8, 8, 84, 84, 18); g.fillStyle = '#ffffff'; g.fill(); outline(g, 6);
        g.fillStyle = INK; g.font = '900 56px "Noto Sans SC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText([...(cu.name || '?')][0], 50, 54);
      } };
  }
  const emit = () => { const b = cur(); subs.forEach(f => f(b)); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  window.BRAND = {
    list: LIST,
    get: cur,
    on(f) { subs.push(f); f(cur()); },
    use(id) { st.id = id; save(); emit(); },
    setCustom(p) { Object.assign(st.custom, p); st.id = 'custom'; save(); loadImg(emit); },
    customData: () => st.custom
  };
  loadImg(() => { if (st.id === 'custom') emit(); });

  // 逻辑 res×res 的像素 logo（alpha 阈值化，边缘干净），放大到 px
  function raster(b, res) {
    const c = document.createElement('canvas'); c.width = c.height = res; const g = c.getContext('2d');
    g.scale(res / 100, res / 100); b.draw(g);
    const d = g.getImageData(0, 0, res, res); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(d, 0, 0); return c;
  }
  window.brandPixels = function (res, b) { return raster(b || cur(), res).getContext('2d').getImageData(0, 0, res, res); };
  window.brandLogo = function (px, opt) {
    opt = opt || {}; const b = opt.brand || cur(); const c = opt.canvas || document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d'); g.clearRect(0, 0, px, px);
    if (opt.smooth) { g.scale(px / 100, px / 100); b.draw(g); return c; }
    g.imageSmoothingEnabled = false; g.drawImage(raster(b, opt.res || 32), 0, 0, px, px); return c;
  };

  // 底部候选切换条
  window.mountBrandPicker = function (opt) {
    opt = opt || {};
    const css = document.createElement('style');
    css.textContent = `
.bpk{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:6px;padding:6px 8px 6px 14px;border-radius:999px;background:rgba(18,16,28,.82);backdrop-filter:blur(10px);color:#fff;font:700 13px "Noto Sans SC",system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);max-width:calc(100vw - 20px);overflow-x:auto;scrollbar-width:none}
.bpk>span{opacity:.6;white-space:nowrap;margin-right:4px}
.bpk button{all:unset;cursor:pointer;display:flex;align-items:center;gap:6px;padding:5px 11px 5px 6px;border-radius:999px;white-space:nowrap;transition:background .15s}
.bpk button:hover{background:rgba(255,255,255,.12)}
.bpk button.on{background:#fff;color:#1d1a2f}
.bpk canvas{width:22px;height:22px;image-rendering:pixelated}
.bpk .up{padding:5px 11px;border:1px dashed rgba(255,255,255,.4)}
.bpk-pop{position:fixed;left:50%;bottom:66px;transform:translateX(-50%);z-index:9001;width:min(340px,92vw);background:#fff;color:#1d1a2f;border-radius:16px;padding:16px;font:500 14px "Noto Sans SC",system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.4);display:none}
.bpk-pop.on{display:block}
.bpk-pop label{display:block;font-weight:700;margin:8px 0 4px}
.bpk-pop input[type=text]{width:100%;box-sizing:border-box;padding:8px 10px;border:2px solid #ddd;border-radius:10px;font:inherit}
.bpk-pop .drop{margin-top:10px;border:2px dashed #bbb;border-radius:12px;padding:14px;text-align:center;cursor:pointer;color:#666}
.bpk-pop .row{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
.bpk-pop .row button{all:unset;cursor:pointer;padding:7px 14px;border-radius:10px;font-weight:700;background:#1d1a2f;color:#fff}
@media (max-width:640px){.bpk>span{display:none}.bpk{bottom:8px}}
.bpk.top{bottom:auto;top:12px}.bpk-pop.top{bottom:auto;top:62px}@media (max-width:640px){.bpk.top{top:6px}}`;
    document.head.appendChild(css);
    const bar = document.createElement('div'); bar.className = 'bpk' + (opt.top ? ' top' : '');
    bar.innerHTML = '<span>工作室名字候选</span>';
    const btns = [];
    LIST.forEach(b => {
      const bt = document.createElement('button'); bt.appendChild(brandLogo(44, { brand: b }));
      bt.appendChild(document.createTextNode(b.name)); bt.onclick = () => BRAND.use(b.id); bt.dataset.id = b.id; bar.appendChild(bt); btns.push(bt);
    });
    const up = document.createElement('button'); up.className = 'up'; up.textContent = '用我自己的…'; up.dataset.id = 'custom'; bar.appendChild(up); btns.push(up);
    document.body.appendChild(bar);
    const pop = document.createElement('div'); pop.className = 'bpk-pop' + (opt.top ? ' top' : '');
    const cu = st.custom;
    pop.innerHTML = `<b>换成你自己的名字和 logo</b><label>中文名</label><input type=text class=n value="${cu.name}"><label>英文名</label><input type=text class=e value="${cu.en}">
      <div class=drop>点这里或把 logo 图片拖进来<br><small>只存在你这台电脑的浏览器里</small></div><input type=file accept="image/*" hidden>
      <div class=row><button class=ok>好了</button></div>`;
    document.body.appendChild(pop);
    const fi = pop.querySelector('input[type=file]'), dr = pop.querySelector('.drop');
    const read = f => { if (!f) return; const r = new FileReader(); r.onload = () => BRAND.setCustom({ logo: r.result }); r.readAsDataURL(f); dr.textContent = '已换上：' + f.name; };
    dr.onclick = () => fi.click(); fi.onchange = () => read(fi.files[0]);
    dr.ondragover = e => e.preventDefault(); dr.ondrop = e => { e.preventDefault(); read(e.dataTransfer.files[0]); };
    pop.querySelector('.n').oninput = e => BRAND.setCustom({ name: e.target.value || '我的工作室' });
    pop.querySelector('.e').oninput = e => BRAND.setCustom({ en: (e.target.value || 'MY STUDIO').toUpperCase() });
    pop.querySelector('.ok').onclick = () => pop.classList.remove('on');
    up.onclick = () => { BRAND.setCustom({}); pop.classList.toggle('on'); };
    BRAND.on(b => btns.forEach(x => x.classList.toggle('on', x.dataset.id === b.id)));
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => [bar, pop].forEach(el => el.addEventListener(ev, e => e.stopPropagation())));
    return bar;
  };
})();
