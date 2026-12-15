// 音箱里放的歌：一段原创的 8 小节复古小曲（F 大调、108 拍），全部用 WebAudio 现场合成，不用任何音频文件。
// 鼓（底鼓 / 军鼓 / 踩镲）+ 三角波贝斯 + 方波和弦反拍 + 方波主旋律（带一点回声），整体过一层低通，听起来软一点、旧一点。
const BPM = 108, STEP = 60 / BPM / 4, SWING = 0.18;      // 十六分音符一格，偶数格后面的那格稍微晚一点（摇摆感）
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// 和弦（根音 MIDI + 和弦音），每小节一个
const CHORDS = [
  [53, [0, 4, 7, 11]], [50, [0, 3, 7, 10]], [55, [0, 3, 7, 10]], [48, [0, 4, 7, 10]],   // Fmaj7  Dm7  Gm7  C7
  [46, [0, 4, 7, 11]], [57, [0, 3, 7, 10]], [55, [0, 3, 7, 10]], [48, [0, 4, 7, 10]]    // B♭maj7 Am7  Gm7  C7
];
// 主旋律：每小节若干 [格, MIDI, 长度(格)]
const MEL = [
  [[0, 69, 2], [2, 72, 2], [4, 76, 3], [7, 74, 1], [8, 72, 2], [10, 69, 2], [12, 72, 4]],
  [[0, 74, 2], [2, 77, 2], [4, 76, 2], [6, 74, 2], [8, 72, 3], [11, 69, 1], [12, 65, 4]],
  [[0, 67, 2], [2, 70, 2], [4, 74, 3], [7, 72, 1], [8, 70, 2], [10, 69, 2], [12, 67, 2], [14, 69, 2]],
  [[0, 70, 3], [3, 69, 1], [4, 67, 2], [6, 64, 2], [8, 67, 6]],
  [[0, 74, 2], [2, 77, 2], [4, 81, 4], [8, 79, 2], [10, 77, 2], [12, 74, 4]],
  [[0, 76, 2], [2, 72, 2], [4, 76, 2], [6, 79, 2], [8, 76, 3], [11, 74, 1], [12, 72, 4]],
  [[0, 70, 2], [2, 74, 2], [4, 77, 2], [6, 74, 2], [8, 79, 4], [12, 77, 2], [14, 76, 2]],
  [[0, 76, 2], [2, 79, 2], [4, 82, 2], [6, 79, 2], [8, 76, 2], [10, 72, 2], [12, 74, 1], [13, 76, 1], [14, 77, 2]]
];
const KICK = [0, 7, 8, 11], SNARE = [4, 12], BASS = [[0, 0, 3], [3, 12, 1], [6, 7, 2], [8, 0, 2], [10, 12, 1], [11, 10, 1], [14, 7, 2]];

export function createMusic(AC) {
  const out = AC.createGain(); out.gain.value = 0;
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.3;
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
  out.connect(lp).connect(comp).connect(AC.destination);
  // 主旋律的回声（3/16 拍）
  const dly = AC.createDelay(1), fb = AC.createGain(), wet = AC.createGain();
  dly.delayTime.value = STEP * 3; fb.gain.value = 0.28; wet.gain.value = 0.3;
  dly.connect(fb).connect(dly); dly.connect(wet).connect(out);
  // 25% 占空比的方波（和弦用，更「卡带机」一点）
  const pulse = (() => { const n = 32, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25); return AC.createPeriodicWave(re, im); })();
  let noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  const env = (g, at, v, a, d) => { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + d); };
  function osc(type, f, at, dur, v, dest = out, a = 0.005) {
    const o = AC.createOscillator(), g = AC.createGain();
    if (type === 'pulse') o.setPeriodicWave(pulse); else o.type = type;
    o.frequency.value = f; env(g, at, v, a, dur); o.connect(g).connect(dest); o.start(at); o.stop(at + a + dur + 0.05);
    return o;
  }
  function noise(at, dur, ftype, freq, v) {
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; f.type = ftype; f.frequency.value = freq; env(g, at, v, 0.002, dur);
    s.connect(f).connect(g).connect(out); s.start(at, Math.random() * 0.3); s.stop(at + dur + 0.05);
  }
  const kicks = [];
  function kick(at) {
    const o = AC.createOscillator(), g = AC.createGain();
    o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.14);
    env(g, at, 0.55, 0.002, 0.2); o.connect(g).connect(out); o.start(at); o.stop(at + 0.3);
    kicks.push(at); if (kicks.length > 16) kicks.shift();
  }

  function schedule(step, at) {
    const bar = Math.floor(step / 16) % 8, s = step % 16, loop = Math.floor(step / 128);
    const [root, ch] = CHORDS[bar];
    // 鼓：第一遍前两小节只有踩镲和底鼓，慢慢进
    const intro = loop === 0 && bar < 2;
    if (KICK.includes(s)) kick(at);
    if (!intro && SNARE.includes(s)) { noise(at, 0.13, 'bandpass', 1900, 0.32); osc('triangle', 190, at, 0.07, 0.12); }
    if (s % 2 === 0) noise(at, s % 4 === 2 ? 0.05 : 0.025, 'highpass', 7500, s % 4 === 2 ? 0.1 : 0.06);
    if (s === 14 && bar % 2 === 1) noise(at, 0.16, 'highpass', 6500, 0.07);                // 开镲
    if (bar === 7 && s >= 12 && !intro) noise(at, 0.08, 'bandpass', 1500 + s * 80, 0.18);   // 小过门
    // 贝斯
    for (const [bs, iv, len] of BASS) if (bs === s) osc('triangle', mtof(root - 12 + iv), at, len * STEP * 0.9, 0.32);
    // 和弦：反拍的短促方波
    if (!intro && (s === 2 || s === 6 || s === 10 || s === 14)) for (const iv of ch) osc('pulse', mtof(root + 12 + iv), at, STEP * 0.9, 0.028);
    // 主旋律（第一遍前两小节先不出）
    if (!intro) for (const [ms, m, len] of MEL[bar]) if (ms === s) {
      const g = AC.createGain(); g.connect(out); g.connect(dly);
      const o = osc('square', mtof(m), at, len * STEP * 0.95, 0.06, g, 0.01);
      const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 5.5; lg.gain.value = mtof(m) * 0.006;
      lfo.connect(lg).connect(o.frequency); lfo.start(at + 0.12); lfo.stop(at + len * STEP + 0.1);
    }
  }

  let timer = null, step = 0, next = 0;
  const M = {
    playing: false,
    start() {
      if (M.playing) return; M.playing = true; step = 0; next = AC.currentTime + 0.08;
      out.gain.cancelScheduledValues(AC.currentTime); out.gain.setValueAtTime(out.gain.value, AC.currentTime); out.gain.linearRampToValueAtTime(0.75, AC.currentTime + 0.4);
      timer = setInterval(() => {
        while (next < AC.currentTime + 0.15) { schedule(step, next + (step % 2 ? SWING * STEP : 0)); step++; next += STEP; }
      }, 25);
    },
    stop() {
      if (!M.playing) return; M.playing = false; clearInterval(timer);
      out.gain.cancelScheduledValues(AC.currentTime); out.gain.setValueAtTime(out.gain.value, AC.currentTime); out.gain.linearRampToValueAtTime(0, AC.currentTime + 0.5);
    },
    // 测试用：一次把前 sec 秒全排上（给 OfflineAudioContext 渲染）
    prime(sec) { out.gain.value = 0.75; step = 0; next = 0.05; while (next < sec) { schedule(step, next + (step % 2 ? SWING * STEP : 0)); step++; next += STEP; } },
    toggle() { M.playing ? M.stop() : M.start(); return M.playing; },
    // 给画面用：最近一下底鼓过去多久 → 0..1 的「咚」
    beat() { const n = AC.currentTime; let last = -9; for (const k of kicks) if (k <= n) last = k; return Math.max(0, 1 - (n - last) / 0.18); },
    beats() { return M.playing ? AC.currentTime / (60 / BPM) : 0; },
    phase() { return M.playing ? ((AC.currentTime) / (60 / BPM)) % 1 : 0; }
  };
  return M;
}
