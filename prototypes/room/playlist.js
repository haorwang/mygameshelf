// 音箱歌单：6 首原创长曲（离线合成，生成器在 prototypes/music-gen/），顺序循环播放。
// 两个 <audio> 轮流用，手动切歌时交叉淡入淡出；记住放到哪首哪秒；切到别的标签页自动暂停；手机锁屏能切歌。
// 画面要的 beat()（喇叭一鼓一鼓）取低频能量，phase()（男孩点头）按每首的拍速算。
export const TRACKS = [
  { id: 'pocket-racer', title: '口袋赛车', style: '合成器电子摇滚', bpm: 128, file: 'music/01_pocket_racer.mp3' },
  { id: 'bubblegum-disco', title: '泡泡糖迪斯科', style: '迪斯科放克', bpm: 116, file: 'music/03_bubblegum_disco.mp3' },
  { id: 'skate-day', title: '滑板日', style: '冲浪摇滚', bpm: 168, file: 'music/04_skate_day.mp3' },
  { id: 'soda-pop', title: '汽水泡泡', style: '独立流行', bpm: 112, file: 'music/06_soda_pop.mp3' },
  { id: 'night-market', title: '夜市霓虹', style: '都市流行', bpm: 108, file: 'music/07_night_market.mp3' },
  { id: 'weekend-ride', title: '周末飞车', style: '新浪潮强力流行', bpm: 138, file: 'music/08_weekend_ride.mp3' }
];
const KEY = 'room.music.v1', XFADE = 1.5;

export function createPlaylist(AC, { onChange } = {}) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  let idx = Math.min(TRACKS.length - 1, Math.max(0, saved.i | 0)), vol = saved.v ?? 0.8, cur = null, wantPlay = false, hiddenPause = false;
  const master = AC.createGain(); master.gain.value = vol;
  const an = AC.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.15; an.minDecibels = -80; an.maxDecibels = -10;
  let slow = 0.5;
  master.connect(an); an.connect(AC.destination);
  const bins = new Uint8Array(an.frequencyBinCount);

  function deck() {
    const el = new Audio(); el.preload = 'auto'; el.crossOrigin = 'anonymous';
    const src = AC.createMediaElementSource(el), g = AC.createGain(); g.gain.value = 0;
    src.connect(g).connect(master);
    el.addEventListener('ended', () => { if (d === cur) P.next(false); });
    const d = { el, g };
    return d;
  }
  const decks = [deck(), deck()];
  const fade = (d, to, sec) => { const t = AC.currentTime; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.linearRampToValueAtTime(to, t + sec); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ i: idx, t: cur ? cur.el.currentTime : 0, v: vol })); } catch (e) {} };
  setInterval(() => P.playing && save(), 3000);

  function load(i, at = 0, xfade = 0) {
    idx = (i + TRACKS.length) % TRACKS.length;
    const old = cur, d = decks.find(x => x !== old) || decks[0];
    d.el.src = TRACKS[idx].file; d.el.currentTime = 0;
    const go = () => { try { d.el.currentTime = at; } catch (e) {} };
    if (at) d.el.addEventListener('loadedmetadata', go, { once: true });
    cur = d;
    if (old) { fade(old, 0, xfade || 0.05); setTimeout(() => { if (old !== cur) old.el.pause(); }, (xfade || 0.05) * 1000 + 80); }
    if (wantPlay) { d.el.play().catch(() => {}); fade(d, 1, xfade || 0.05); }
    media(); onChange && onChange(P); save();
  }
  function media() {
    if (!('mediaSession' in navigator)) return;
    const t = TRACKS[idx];
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: '我的游戏架 · 卧室音箱', album: t.style });
      navigator.mediaSession.setActionHandler('play', () => P.play());
      navigator.mediaSession.setActionHandler('pause', () => P.pause());
      navigator.mediaSession.setActionHandler('nexttrack', () => P.next());
      navigator.mediaSession.setActionHandler('previoustrack', () => P.prev());
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && P.playing) { hiddenPause = true; P.pause(true); }
    else if (!document.hidden && hiddenPause) { hiddenPause = false; P.play(); }
  });

  const P = {
    tracks: TRACKS,
    get index() { return idx; }, get track() { return TRACKS[idx]; }, get playing() { return wantPlay; },
    get volume() { return vol; }, set volume(v) { vol = Math.max(0, Math.min(1, v)); master.gain.setTargetAtTime(vol, AC.currentTime, 0.05); save(); },
    time() { return cur ? cur.el.currentTime : 0; }, duration() { return cur && isFinite(cur.el.duration) ? cur.el.duration : 0; },
    play() {
      if (AC.state === 'suspended') AC.resume();
      wantPlay = true;
      if (!cur) load(idx, saved.t > 5 ? saved.t - 2 : 0, 0);
      else { cur.el.play().catch(() => {}); fade(cur, 1, 0.4); }
      onChange && onChange(P);
    },
    pause(quiet) {
      wantPlay = false; if (cur) { const d = cur; fade(d, 0, 0.4); setTimeout(() => { if (!wantPlay) d.el.pause(); }, 450); }
      save(); if (!quiet) onChange && onChange(P);
    },
    toggle() { wantPlay ? P.pause() : P.play(); return wantPlay; },
    seek(t) { if (cur) cur.el.currentTime = t; },
    next(manual = true) { load(idx + 1, 0, manual ? XFADE : 0); },
    prev() { load(cur && cur.el.currentTime > 4 ? idx : idx - 1, 0, XFADE); },
    jump(i) { load(i, 0, XFADE); },
    playTrack(i) { if (AC.state === 'suspended') AC.resume(); const was = wantPlay && cur; wantPlay = true; load(i, 0, was ? XFADE : 0); },
    // 0..1：低频（底鼓/贝斯）比平时冲多少
    beat() {
      if (!wantPlay) return 0;
      an.getByteFrequencyData(bins);
      const hz = AC.sampleRate / an.fftSize; let s = 0, n = 0;
      for (let k = Math.floor(40 / hz); k <= Math.ceil(110 / hz); k++) { s += bins[k]; n++; }
      const e = s / n / 255; slow += (e - slow) * 0.04;   // 跟慢均值比，冒出来的那一下才算“咚”
      return Math.max(0, Math.min(1, (e - slow) / 0.1));
    },
    phase() { return wantPlay ? (P.time() * TRACKS[idx].bpm / 60) % 1 : 0; },
    beats() { return wantPlay ? P.time() * TRACKS[idx].bpm / 60 : 0; }
  };
  return P;
}
