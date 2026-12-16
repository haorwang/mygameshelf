// 中英文切换（用户 12-16：右上角，像素小国旗）。归房间页面所有。
// 做法：界面上的中文都还写在各自的代码里；切到英文时，这里把页面上出现的中文文字（文字节点 + title）按词典换成英文，
// 有新文字出现（提示条、卡片、toast、正在播放…）就用 MutationObserver 接着换；切回中文时还原。
// 文字里带「 · 」的按段翻译，所以「汽水罐 · 开车去撞它」这种只要词典里有每一段就行。
// 新加界面文字时，把它（或它的每一段）加进下面的 EN。
(function () {
  const EN = {
    // 顶部按钮
    '躺在床上': 'Bed', '门口一角': 'Doorway', '趴在地上': 'Floor', '天花板往下': 'Ceiling',
    '自动': 'Auto', '白天': 'Day', '傍晚': 'Dusk', '夜晚': 'Night', '跟着你那边的时间走': 'Follows your local time', '鱼眼': 'Fisheye',
    '← 回到房间': '← Back to the room', '广告位': 'Ad space', 'Google 广告显示在这里': 'Google ads appear here',
    '上一首': 'Previous', '播放 / 暂停': 'Play / Pause', '下一首': 'Next', '音量': 'Volume',
    '🎮 开遥控车': '🎮 RC car', '车后视角': 'Chase cam', '停车': 'Park',
    // 提示条
    '挑一盘卡带插进游戏机': 'Pick a cartridge and plug it in',
    '点电视回去接着玩，点游戏架换一盘': 'Click the TV to keep playing, or the shelf to switch games',
    '点后面的游戏架，挑一盘游戏': 'Click the game shelf at the back to pick a game',
    '左下角摇杆开车': 'Drive with the joystick', '点「停车」回到房间': 'tap Park to go back',
    'WASD / 方向键开车': 'WASD / arrows to drive', '空格漂移': 'Space to drift', 'C 车后视角': 'C chase cam', 'Esc 停车': 'Esc to park',
    // 游戏卡片
    '开始玩 ▶': 'Play ▶', '换一盘': 'Switch game',
    '二战大海战': 'WWII Naval Battle', '卡通赛车': 'Cartoon Racing', '小动物流水线': 'Critter Factory', '卡通小镇': 'Cartoon Town', '三国大地图': 'Three Kingdoms',
    '海战': 'Naval', '动作': 'Action', '竞速': 'Racing', '解谜': 'Puzzle', '经营': 'Management', '开放世界': 'Open world', '策略': 'Strategy',
    '可试玩': 'Playable', '风格样板': 'Style demo', '开发中': 'In development', '电脑': 'PC', '手机': 'Mobile',
    '从鱼雷艇一路升到战列舰': 'From torpedo boat all the way to battleship', '45 辆经典车，真实赛道': '45 classic cars, real tracks',
    '摆传送带，让小动物开工': 'Lay conveyor belts and put the critters to work', '开车、开船、开飞机': 'Drive cars, boats and planes',
    '从天下缩放到单兵': 'Zoom from the whole realm down to a single soldier',
    // 音乐
    '口袋赛车': 'Pocket Racer', '泡泡糖迪斯科': 'Bubblegum Disco', '滑板日': 'Skate Day', '汽水泡泡': 'Soda Pop', '夜市霓虹': 'Night Market Neon', '周末飞车': 'Weekend Ride',
    '♪ 正在放': '♪ Now playing', '音乐关了': 'Music off', '再点音箱或卡带机重新放': 'click the amp or tape deck to play again',
    '点卡带机换下一首': 'click the tape deck for the next song', '再点卡带机换下一首': 'click the tape deck again for the next song',
    '音箱': 'Amp', '点一下放歌': 'click to play music', '点一下关掉音乐': 'click to stop the music',
    '卡带机': 'Tape deck', '点一下换下一首': 'click for the next song', '磁带': 'Tape', '点一下放这首': 'click to play this one',
    // 房间里的东西（鼠标停上去的小标签）
    '他在等你挑一盘游戏': "He's waiting for you to pick a game",
    '画架上夹着的那张纸就是广告位': 'The paper clipped to the easel is the ad space',
    '画架': 'Easel', '画布就是广告位': 'the canvas is the ad space',
    '电视': 'TV', '先去旁边的游戏架挑一盘卡带': 'pick a cartridge from the shelf first',
    '游戏机': 'Console', '卡带在后面的游戏架上': 'the cartridges are on the shelf at the back',
    '游戏架': 'Game shelf', '点一下看卡带': 'click to see the cartridges',
    '猫': 'Cat', '在睡觉，逗逗它？': "she's asleep… poke her?",
    '海报': 'Poster', '点一下直接玩': 'click to play',
    '电吉他': 'Electric guitar', '点一下来个和弦': 'click for a chord',
    '遥控车': 'RC car', '点一下自己开': 'click to drive it', '再点一下停车': 'click again to park',
    '遥控器': 'Remote', '拿起来开车': 'pick it up and drive',
    '电子琴': 'Keyboard', '点一下弹一段': 'click to play a riff', '小军鼓': 'Snare drum', '点一下打一段': 'click for a drum fill',
    '尤克里里': 'Ukulele', '点一下扫个弦': 'click to strum', '铃鼓': 'Tambourine', '点一下摇一摇': 'click to shake it',
    '汽水罐': 'Soda can', '开车去撞它': 'ram it with the car', '铅笔': 'Pencil', '撞一下会滚': 'rolls when bumped',
    '篮球': 'Basketball', '撞一下会弹': 'bounces when bumped', '骰子': 'Dice', '撞一下会翻': 'tumbles when bumped',
    '球鞋': 'Sneaker', '开车去顶它': 'push it with the car', '一摞书': 'Stack of books', '有点沉': 'a bit heavy',
    '书': 'Book', '撞一下会滑': 'slides when bumped', '薯片袋': 'Chip bag', '撞了会沙沙响': 'rustles when hit',
    '手柄': 'Gamepad', '被车撞会滑走': 'slides away when the car hits it', '纸飞机': 'Paper plane', '撞一下会飞': 'flies when bumped',
    '作业纸': 'Homework', '漫画杂志': 'Comic magazine', '车开过去会带走': 'the car drags it along',
    '臭袜子': 'Stinky sock', '车开过去会拖走': 'the car drags it along',
    '披萨盒': 'Pizza box', '开车压它，或从盖子那头钻进去把盖子顶翻': 'drive over it, or under the lid to flip it shut',
    '换了个新的披萨盒': 'Fresh pizza box!'
  };
  const PAT = [
    [/^原型：这里会全屏进入「(.+)」$/, m => `Prototype: this will open “${tr(m[1])}” full screen`],
    [/^♪ (.+)$/, m => '♪ ' + tr(m[1])]
  ];
  const CJK = /[一-鿿]/;
  function tr(s) {
    if (!s || !CJK.test(s)) return s;
    const k = s.trim(); if (EN[k]) return s.replace(k, EN[k]);
    for (const [re, f] of PAT) { const m = k.match(re); if (m) return f(m); }
    if (k.includes(' · ')) return k.split(' · ').map(p => tr(p)).join(' · ');
    return s;
  }

  let lang = 'zh';
  try { lang = localStorage.getItem('room.lang') || (/^zh/i.test(navigator.language || '') ? 'zh' : 'en'); } catch (e) {}
  window.LANG = { get: () => lang, is: l => lang === l, set: l => setLang(l) };
  window.T = s => (lang === 'en' ? tr(s) : s);

  // ---- 页面文字的替换 / 还原
  const done = new Map();   // 文字节点 → { src, out }
  const attrs = new Map();  // 元素 → { title: 原文 }
  function fixText(n) {
    const rec = done.get(n), cur = n.nodeValue;
    if (rec && rec.out === cur) { if (lang === 'zh') { n.nodeValue = rec.src; done.delete(n); } return; }
    if (rec) done.delete(n);
    if (lang !== 'en' || !CJK.test(cur)) return;
    const out = tr(cur); if (out !== cur) { done.set(n, { src: cur, out }); n.nodeValue = out; }
  }
  function fixAttr(el) {
    const t = el.getAttribute('title'); if (!t) return;
    const rec = attrs.get(el);
    if (rec && rec.out === t) { if (lang === 'zh') { el.setAttribute('title', rec.src); attrs.delete(el); } return; }
    if (lang !== 'en' || !CJK.test(t)) return;
    const out = tr(t); if (out !== t) { attrs.set(el, { src: t, out }); el.setAttribute('title', out); }
  }
  function walk(root) {
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    fixAttr(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = it.nextNode(); n; n = it.nextNode()) { if (n.nodeType === 3) { const p = n.parentNode; if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) continue; fixText(n); } else fixAttr(n); }
  }
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') fixText(m.target);
      else if (m.type === 'attributes') fixAttr(m.target);
      else m.addedNodes.forEach(walk);
    }
  });

  // ---- 像素小国旗：18×12 格，每格 2px
  const FW = 18, FH = 12;
  const FLAGS = {
    cn(x, y) {   // 五星红旗：左上一颗大星 + 四颗小星
      const big = ['..Y..', '.YYY.', 'YYYYY', '.YYY.', '.Y.Y.'];
      if (x >= 1 && x <= 5 && y >= 1 && y <= 5 && big[y - 1][x - 1] === 'Y') return '#ffde00';
      if ((x === 7 && y === 1) || (x === 8 && y === 2) || (x === 8 && y === 4) || (x === 7 && y === 5)) return '#ffde00';
      return '#de2910';
    },
    us(x, y) {   // 星条旗（用户 12-16 选的）：12 行红白条 + 左上蓝底白星点
      if (x < 8 && y < 6) return (x % 2 === 1 && y % 2 === 1) || (x % 2 === 0 && y % 2 === 0 && x > 0 && y > 0 && x < 7 && y < 5) ? '#ffffff' : '#3c3b6e';
      return y % 2 === 0 ? '#b22234' : '#ffffff';
    },
    gb(x, y) {   // 米字旗（备用）
      const cx = x + 0.5, cy = y + 0.5;
      if (x === 8 || x === 9 || y === 5 || y === 6) return '#c8102e';
      if (x === 7 || x === 10 || y === 4 || y === 7) return '#ffffff';
      const d1 = Math.abs(cx * FH - cy * FW) / Math.hypot(FW, FH), d2 = Math.abs((FW - cx) * FH - cy * FW) / Math.hypot(FW, FH);
      const d = Math.min(d1, d2);
      if (d < 0.45) return '#c8102e';
      if (d < 1.25) return '#ffffff';
      return '#012169';
    }
  };
  function flagCanvas(k) {
    const c = document.createElement('canvas'); c.width = FW; c.height = FH; const g = c.getContext('2d');
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { g.fillStyle = FLAGS[k](x, y); g.fillRect(x, y, 1, 1); }
    return c;
  }

  // ---- 右上角的切换按钮（在时间段按钮左边）
  const bar = document.createElement('div'); bar.id = 'lang'; bar.className = 'ui';
  const opts = [['zh', 'cn', '中文'], ['en', 'us', 'English']];
  for (const [l, f, name] of opts) {
    const b = document.createElement('button'); b.dataset.lang = l; b.title = name; b.setAttribute('aria-label', name);
    const c = flagCanvas(f); b.appendChild(c); const s = document.createElement('span'); s.textContent = l === 'zh' ? '中' : 'EN'; b.appendChild(s);
    b.onclick = e => { e.stopPropagation(); setLang(l); }; bar.appendChild(b);
  }
  const st = document.createElement('style');
  st.textContent = '#lang{top:12px;display:flex;gap:2px;padding:5px;border-radius:14px;background:rgba(17,14,26,.78)}' +
    '#lang button{all:unset;cursor:pointer;display:flex;align-items:center;gap:5px;padding:5px 8px;border-radius:9px;font:800 12px "Noto Sans SC",sans-serif;color:rgba(255,255,255,.55)}' +
    '#lang canvas{width:27px;height:18px;image-rendering:pixelated;box-shadow:0 0 0 2px #1c1329;border-radius:1px;opacity:.55;transition:opacity .15s,transform .15s}' +
    '#lang button:hover canvas{opacity:.85;transform:translateY(-1px)}' +
    '#lang button.on{background:#ffd23f;color:#1d1a2f}#lang button.on canvas{opacity:1}' +
    '@media (max-width:700px){#lang button span{display:none}#lang button{padding:5px 6px}}body.driving #lang{display:none}';
  document.head.appendChild(st);
  function place() { const t = document.getElementById('times'); if (t) bar.style.right = (window.innerWidth - t.getBoundingClientRect().left + 8) + 'px'; }

  function setLang(l) {
    lang = l === 'en' ? 'en' : 'zh';
    try { localStorage.setItem('room.lang', lang); } catch (e) {}
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    if (lang === 'zh') { for (const [n, r] of [...done]) if (n.nodeValue === r.out) n.nodeValue = r.src; done.clear(); for (const [el, r] of [...attrs]) if (el.getAttribute('title') === r.out) el.setAttribute('title', r.src); attrs.clear(); }
    else walk(document.body);
    requestAnimationFrame(place);
    window.dispatchEvent(new Event('langchange'));
  }
  function start() {
    document.body.appendChild(bar);
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title'] });
    setLang(lang); place();
    window.addEventListener('resize', place); setTimeout(place, 300); setTimeout(place, 1500);
    if (document.fonts) document.fonts.ready.then(place);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
