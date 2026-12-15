# 离线合成引擎：numpy + numba 逐采样振荡器/滤波器/拨弦，pedalboard 做效果，卷积混响，母带。
import math, re, subprocess
import numpy as np
from numba import njit
from scipy.signal import butter, sosfilt, fftconvolve
import pedalboard as pb
import pyloudnorm as pyln

SR = 44100
RNG = np.random.default_rng(7)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


NOTE_RE = re.compile(r'^([A-Ga-g])([#b]?)(-?\d)$')
SEMI = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def nm(s):
    """'C#4' -> 61"""
    if isinstance(s, (int, float)):
        return s
    m = NOTE_RE.match(s)
    l, acc, o = m.groups()
    v = SEMI[l.upper()] + (1 if acc == '#' else -1 if acc == 'b' else 0)
    return v + (int(o) + 1) * 12


def seq(s, start=0):
    """'E5:2 -:1 G5:1 ...' (长度以 16 分音符计) -> [(start16, midi, len16, accent)]"""
    out, pos = [], start
    for tok in s.split():
        acc = tok.startswith('>')
        tok = tok.lstrip('>')
        n, l = tok.split(':')
        l = float(l)
        if n not in ('-', 'r'):
            if '+' in n:  # 和弦/双音 'C4+E4'
                for x in n.split('+'):
                    out.append((pos, nm(x), l, acc))
            else:
                out.append((pos, nm(n), l, acc))
        pos += l
    return out


# ---------------------------------------------------------------- numba 内核
@njit(cache=True)
def _blep(t, dt):
    if t < dt:
        t /= dt
        return t + t - t * t - 1.0
    elif t > 1.0 - dt:
        t = (t - 1.0) / dt
        return t * t + t + t + 1.0
    return 0.0


@njit(cache=True)
def k_saw(freq, ph):
    n = len(freq)
    out = np.empty(n)
    for i in range(n):
        dt = freq[i] / SR
        out[i] = 2.0 * ph - 1.0 - _blep(ph, dt)
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return out


@njit(cache=True)
def k_pulse(freq, pw, ph):
    n = len(freq)
    out = np.empty(n)
    for i in range(n):
        dt = freq[i] / SR
        v = 1.0 if ph < pw else -1.0
        v += _blep(ph, dt)
        p2 = ph - pw
        if p2 < 0:
            p2 += 1.0
        v -= _blep(p2, dt)
        out[i] = v
        ph += dt
        if ph >= 1.0:
            ph -= 1.0
    return out


@njit(cache=True)
def k_tri(freq, ph):
    n = len(freq)
    out = np.empty(n)
    for i in range(n):
        out[i] = 4.0 * abs(ph - 0.5) - 1.0
        ph += freq[i] / SR
        if ph >= 1.0:
            ph -= 1.0
    return out


@njit(cache=True)
def k_svf(x, fc, res, mode):
    # TPT 状态变量滤波器；mode 0 低通 1 带通 2 高通
    n = len(x)
    out = np.empty(n)
    ic1 = 0.0
    ic2 = 0.0
    k = 2.0 - 2.0 * res
    for i in range(n):
        f = fc[i]
        if f > SR * 0.45:
            f = SR * 0.45
        if f < 10.0:
            f = 10.0
        g = math.tan(math.pi * f / SR)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[i] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2.0 * v1 - ic1
        ic2 = 2.0 * v2 - ic2
        if mode == 0:
            out[i] = v2
        elif mode == 1:
            out[i] = v1
        else:
            out[i] = x[i] - k * v1 - v2
    return out


@njit(cache=True)
def k_ks(n, P, exc, rho, damp):
    # 扩展 Karplus-Strong：整数延迟 + 一阶全通补小数 + 两点平均损耗 + 额外阻尼（闷音）
    L = int(P - 0.5 - 0.15)
    d = P - 0.5 - L
    C = (1.0 - d) / (1.0 + d)
    size = L + 4
    buf = np.zeros(size)
    out = np.zeros(n)
    w = 0
    prev = 0.0
    apx = 0.0
    apy = 0.0
    lp = 0.0
    ne = len(exc)
    for i in range(n):
        r = w - L
        if r < 0:
            r += size
        cur = buf[r]
        avg = 0.5 * (cur + prev)
        prev = cur
        lp = lp + (1.0 - damp) * (avg - lp)  # damp=0 → 不额外阻尼
        y = rho * lp
        ap = C * y + apx - C * apy
        apx = y
        apy = ap
        e = exc[i] if i < ne else 0.0
        v = ap + e
        buf[w] = v
        out[i] = v
        w += 1
        if w >= size:
            w = 0
    return out


# ---------------------------------------------------------------- 小工具
def sec(n):
    return int(round(n * SR))


def tvec(n):
    return np.arange(n) / SR


def adsr(n, a, d, s, r, gate):
    """gate 秒后进入释放；n 为总采样数"""
    t = tvec(n)
    env = np.empty(n)
    a = max(a, 1e-4)
    env = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    g = min(gate, t[-1]) if n else 0
    gi = sec(g)
    if gi < n:
        lvl = env[gi] if gi < n else s
        env[gi:] = lvl * np.exp(-(t[gi:] - g) / max(r, 1e-4))
    return env


def sos_filter(x, kind, f, order=2):
    sos = butter(order, f, btype=kind, fs=SR, output='sos')
    return sosfilt(sos, x, axis=-1)


def noise(n, seed=None):
    r = np.random.default_rng(seed) if seed is not None else RNG
    return r.uniform(-1, 1, n)


def vib(n, f0, depth_semi, rate, delay=0.15, glide_from=None, glide_t=0.05):
    t = tvec(n)
    ramp = np.clip((t - delay) / 0.25, 0, 1)
    semis = depth_semi * ramp * np.sin(2 * np.pi * rate * t)
    if glide_from is not None:
        g = np.clip(t / glide_t, 0, 1)
        semis += (glide_from - 0) * (1 - g)
    return f0 * 2 ** (semis / 12)


# ---------------------------------------------------------------- 乐器
def kick(vel=1.0, tone=1.0, punch=1.0, length=0.42):
    n = sec(length)
    t = tvec(n)
    f = 46 * tone + 150 * np.exp(-t / 0.032) + 40 * np.exp(-t / 0.006)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (length * 0.33))
    click = sos_filter(noise(n), 'highpass', 2500) * np.exp(-t / 0.0025) * 0.5 * punch
    x = body + click
    x = np.tanh(x * 1.8) / np.tanh(1.8)
    x[:32] *= np.linspace(0, 1, 32)
    return x * vel


def snare(vel=1.0, tone=190, snappy=1.0, length=0.32, seed=None):
    n = sec(length)
    t = tvec(n)
    f1 = tone * (1 + 0.25 * np.exp(-t / 0.01))
    b = np.sin(2 * np.pi * np.cumsum(f1) / SR) * np.exp(-t / 0.055)
    b += 0.5 * np.sin(2 * np.pi * np.cumsum(f1 * 1.72) / SR) * np.exp(-t / 0.04)
    nz = noise(n, seed)
    nz = sos_filter(sos_filter(nz, 'highpass', 1400), 'lowpass', 10000)
    nz *= np.exp(-t / 0.13) * snappy
    x = 0.85 * b + 0.75 * nz
    x = np.tanh(x * 1.6) / 1.2
    x[:16] *= np.linspace(0, 1, 16)
    return x * vel


METAL = np.array([205.3, 304.4, 369.6, 522.7, 540.0, 800.0]) * 1.65


def hat(vel=1.0, open_=False, length=None, seed=None):
    length = length or (0.42 if open_ else 0.06)
    n = sec(length + 0.02)
    t = tvec(n)
    m = sum(k_pulse(np.full(n, f), 0.5, RNG.random()) for f in METAL)
    m = sos_filter(m, 'bandpass', [7000, 12500], 2)
    nz = sos_filter(noise(n, seed), 'highpass', 8000)
    x = 0.6 * m / 3 + 0.5 * nz
    x *= np.exp(-t / (length * 0.32))
    x[:8] *= np.linspace(0, 1, 8)
    return x * vel


def clap(vel=1.0, seed=None):
    n = sec(0.35)
    t = tvec(n)
    env = np.zeros(n)
    for k, d in enumerate([0, 0.009, 0.019, 0.028]):
        i = sec(d)
        env[i:] += np.exp(-(t[i:] - d) / (0.006 if k < 3 else 0.11))
    x = sos_filter(noise(n, seed), 'bandpass', [900, 3200]) * env
    return np.tanh(x * 2) * 0.8 * vel


def crash(vel=1.0, length=2.2, seed=None):
    n = sec(length)
    t = tvec(n)
    m = sum(k_pulse(np.full(n, f * 1.31), 0.5, RNG.random()) for f in METAL)
    nz = noise(n, seed)
    x = sos_filter(0.3 * m / 6 + nz, 'highpass', 3500, 2)
    x = sos_filter(x, 'lowpass', 14000)
    x *= np.exp(-t / (length * 0.3)) * (0.6 + 0.4 * np.exp(-t / 0.08))
    return x * vel * 0.7


def tom(vel=1.0, f=110, length=0.5):
    n = sec(length)
    t = tvec(n)
    ff = f * (1 + 0.5 * np.exp(-t / 0.03))
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t / (length * 0.35))
    x += 0.15 * sos_filter(noise(n), 'bandpass', [800, 4000]) * np.exp(-t / 0.02)
    return np.tanh(x * 1.5) * vel


def shaker(vel=1.0):
    n = sec(0.09)
    t = tvec(n)
    env = np.minimum(t / 0.02, 1) * np.exp(-t / 0.025)
    return sos_filter(noise(n), 'bandpass', [5000, 11000]) * env * vel


def synth(midi, dur, wave='saw', vel=1.0, cutoff=3000, env_amt=0.0, fdecay=0.2, res=0.2,
          a=0.005, d=0.2, s=0.7, r=0.15, detune=0.0, voices=1, sub=0.0, vibrato=0.0,
          vib_rate=5.5, glide_from=None, pw=0.5, release_tail=None, keytrack=0.0, drive=0.0):
    tail = release_tail if release_tail is not None else r * 5
    n = sec(dur + tail)
    t = tvec(n)
    f0 = mtof(midi)
    fr = vib(n, f0, vibrato, vib_rate, glide_from=glide_from)
    x = np.zeros(n)
    for v in range(voices):
        det = 0 if voices == 1 else (v / (voices - 1) - 0.5) * 2 * detune
        f = fr * 2 ** (det / 1200)
        ph = RNG.random()
        if wave == 'saw':
            x += k_saw(f, ph)
        elif wave == 'pulse':
            x += k_pulse(f, pw, ph)
        elif wave == 'square':
            x += k_pulse(f, 0.5, ph)
        elif wave == 'tri':
            x += k_tri(f, ph)
        elif wave == 'sine':
            x += np.sin(2 * np.pi * np.cumsum(f) / SR + ph * 6.28)
    x /= max(1, voices) ** 0.6
    if sub:
        x += sub * np.sin(2 * np.pi * np.cumsum(fr / 2) / SR)
    env = adsr(n, a, d, s, r, dur)
    if wave not in ('sine', 'tri') or cutoff < 15000:
        fenv = np.exp(-t / fdecay)
        fc = cutoff * (1 + env_amt * fenv) * (f0 / 261.6) ** keytrack
        x = k_svf(x, fc, res, 0)
    if drive:
        x = np.tanh(x * (1 + drive)) / np.tanh(1 + drive)
    return x * env * vel


def fm_bell(midi, dur, vel=1.0, ratio=3.5, index=2.5, decay=0.6):
    n = sec(dur + decay * 3)
    t = tvec(n)
    f = mtof(midi)
    mod = index * np.exp(-t / (decay * 0.5)) * np.sin(2 * np.pi * f * ratio * t)
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / decay)
    x[:40] *= np.linspace(0, 1, 40)
    return x * vel


def pluck_string(midi, dur, vel=1.0, bright=0.6, mute=0.0, t60=3.0, pickpos=0.18, seed=None):
    """单根弦。mute: 0..1 掌闷程度"""
    f = mtof(midi)
    P = SR / f
    n = sec(dur + 0.14)
    el = int(P)
    r = np.random.default_rng(seed) if seed is not None else RNG
    exc = r.uniform(-1, 1, el)
    # 拨片：越亮越多高频
    exc = k_svf(exc, np.full(el, 800 + 9000 * bright), 0.1, 0)
    sh = int(P * pickpos)
    if sh > 0:
        exc[sh:] -= exc[:-sh] * 0.9
    exc *= vel
    t60e = t60 * (1 - 0.85 * mute)
    rho = 10 ** (-3 / (max(t60e, 0.05) * f))
    damp = 0.05 + 0.75 * mute
    y = k_ks(n, P, exc, rho, damp)
    # 收尾：手离弦
    rel = sec(0.035)
    gi = min(n, sec(dur))
    y[gi:] *= np.exp(-np.arange(n - gi) / max(1, rel))
    return y


# ---------------------------------------------------------------- 混响 IR
def make_ir(rt, predelay=0.01, bright=7000, size=1.0, gate=None, seed=3):
    n = sec(rt * 1.4 + predelay)
    r = np.random.default_rng(seed)
    t = tvec(n)
    irs = []
    for ch in range(2):
        nz = r.standard_normal(n)
        hi = sos_filter(nz, 'lowpass', bright) * np.exp(-t * 6.9 / (rt * 0.55))
        lo = sos_filter(nz, 'lowpass', bright * 0.35) * np.exp(-t * 6.9 / rt)
        ir = 0.55 * hi + 0.8 * lo
        if gate:
            ir = sos_filter(nz, 'lowpass', bright) * np.where(t < gate, 1.0, np.exp(-(t - gate) / 0.012))
        ir = sos_filter(ir, 'highpass', 180)
        p = sec(predelay)
        ir = np.concatenate([np.zeros(p), ir])[:n]
        # 早期反射
        for k in range(8):
            d = sec(predelay + r.uniform(0.002, 0.03) * size)
            if d < n:
                ir[d] += r.uniform(-0.6, 0.6) * 6
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    return np.stack(irs)


def conv_reverb(x, ir):
    # x: 2×N
    out = np.zeros((2, x.shape[1] + ir.shape[1] - 1))
    mono = x.mean(0)
    for c in range(2):
        out[c] = fftconvolve(0.6 * mono + 0.4 * x[c], ir[c])
    return out[:, :x.shape[1]]


# ---------------------------------------------------------------- 编曲 / 混音
class Song:
    def __init__(self, bpm, bars, swing=0.0, tail=3.0):
        self.bpm = bpm
        self.spb = 60.0 / bpm
        self.swing = swing
        self.bars = bars
        self.N = sec(bars * 4 * self.spb + tail)
        self.buses = {}
        self.cfg = {}
        self.kicks = []

    def t(self, bar, s16):
        """bar 小节 + 第 s16 个十六分音符 -> 秒"""
        b = s16
        if self.swing and abs(b - round(b)) < 1e-6 and int(round(b)) % 2 == 1:
            b += self.swing
        return (bar * 16 + b) * self.spb / 4

    def d(self, l16):
        return l16 * self.spb / 4

    def bus(self, name, chain=None, sends=None, duck=0.0, gain=1.0, width=1.0, post=None, target=None):
        self.buses[name] = np.zeros((2, self.N), dtype=np.float32)
        self.cfg[name] = dict(chain=chain, sends=sends or {}, duck=duck, gain=gain, width=width, post=post, target=target)

    def add(self, name, x, at, pan=0.0, gain=1.0, jitter=0.0):
        if jitter:
            at += RNG.normal(0, jitter)
        i = max(0, sec(at))
        x = np.array(x, dtype=np.float64)
        fl = min(441, x.shape[-1] // 4)
        if fl > 1:
            x[..., -fl:] *= np.linspace(1, 0, fl) ** 2
        if x.ndim == 1:
            p = (pan + 1) * np.pi / 4
            x = np.stack([x * np.cos(p), x * np.sin(p)]) * np.sqrt(2)
        L = min(x.shape[1], self.N - i)
        if L > 0:
            self.buses[name][:, i:i + L] += x[:, :L] * gain

    def kick_at(self, at):
        self.kicks.append(at)

    def duck_env(self, depth, rel=0.16):
        env = np.ones(self.N)
        L = sec(rel * 3)
        tt = tvec(L)
        shape = 1 - depth * np.where(tt < 0.006, tt / 0.006, np.exp(-(tt - 0.006) / rel * 2.2))
        for k in self.kicks:
            i = sec(k)
            seg = env[i:i + L]
            env[i:i + len(seg)] = np.minimum(seg, shape[:len(seg)])
        return env

    def render(self, returns, master_chain, lufs=-13.5, sat=0.25):
        mix = np.zeros((2, self.N))
        sendbufs = {k: np.zeros((2, self.N)) for k in returns}
        for name in list(self.buses):
            x = self.buses[name]
            c = self.cfg[name]
            self.buses[name] = None
            if c['chain'] is not None:
                x = c['chain'](x.astype(np.float32), SR).astype(np.float64)
            else:
                x = x.astype(np.float64)
                x = x[:, :self.N] if x.shape[1] >= self.N else np.pad(x, ((0, 0), (0, self.N - x.shape[1])))
            if c['post'] is not None:
                x = c['post'](x)
            if c['width'] != 1.0:
                m, s = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2
                s *= c['width']
                x = np.stack([m + s, m - s])
            if c['duck']:
                x = x * self.duck_env(c['duck'])
            if c['target'] is not None and np.abs(x).max() > 1e-6:
                lv = pyln.Meter(SR).integrated_loudness(x.T)
                x = x * 10 ** ((c['target'] - lv) / 20)
            else:
                x = x * c['gain']
            if not hasattr(self, 'stem_lufs'):
                self.stem_lufs = {}
            self.stem_lufs[name] = pyln.Meter(SR).integrated_loudness(x.T) if np.abs(x).max() > 1e-6 else -99
            mix += x
            for sname, amt in c['sends'].items():
                sendbufs[sname] += x * amt
        for sname, (ir, ret_gain, chain) in returns.items():
            w = conv_reverb(sendbufs[sname], ir)
            if chain is not None:
                w = chain(w.astype(np.float32), SR).astype(np.float64)
            mix += w * ret_gain
        # 磁带式柔和饱和
        if sat:
            mix = np.tanh(mix * (1 + sat)) / (1 + sat) * 1.0
        meter = pyln.Meter(SR)
        loud = meter.integrated_loudness(mix.T)
        mix *= 10 ** ((lufs - 3 - loud) / 20)
        mix = master_chain(mix.astype(np.float32), SR).astype(np.float64)
        for _ in range(3):
            loud = meter.integrated_loudness(limiter(mix).T)
            mix = mix * 10 ** ((lufs - loud) / 20)
        mix = limiter(mix)
        print('stems:', {k: round(float(v), 1) for k, v in self.stem_lufs.items()}) if hasattr(self, 'stem_lufs') else None
        return mix


@njit(cache=True)
def _release(g, coef):
    out = np.empty_like(g)
    s = 1.0
    for i in range(len(g)):
        v = g[i]
        if v < s:
            s = v
        else:
            s = v + (s - v) * coef
        out[i] = s
    return out


def limiter(x, ceiling_db=-1.0, look=0.004, release=0.09):
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    c = 10 ** (ceiling_db / 20)
    need = np.minimum(1.0, c / np.maximum(np.abs(x).max(0), 1e-9))
    L = max(1, sec(look))
    g = minimum_filter1d(need, size=2 * L + 1)
    g = _release(g, math.exp(-1 / (release * SR)))
    g = uniform_filter1d(g, L)
    g = np.minimum(g, minimum_filter1d(need, size=3))
    return np.clip(x * g, -c, c)


def write(mix, path, fade_in=0.0, fade_out=1.2, bitrate='224k'):
    import soundfile as sf
    mix = mix.copy()
    n = mix.shape[1]
    # 去掉尾部静音
    thr = 10 ** (-60 / 20)
    nz = np.where(np.abs(mix).max(0) > thr)[0]
    if len(nz):
        mix = mix[:, :nz[-1] + sec(0.2)]
        n = mix.shape[1]
    if fade_out:
        fo = sec(fade_out)
        mix[:, n - fo:] *= np.linspace(1, 0, fo) ** 2
    wav = path.replace('.mp3', '.wav')
    sf.write(wav, mix.T, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', bitrate, path], check=True)
    return wav


# ---------------------------------------------------------------- 常用链
def guitar_amp(drive=18, tone=4800, level=-6):
    return pb.Pedalboard([
        pb.HighpassFilter(110),
        pb.PeakFilter(900, 3, 0.8),
        pb.Distortion(drive_db=drive),
        pb.HighpassFilter(90),
        pb.LowpassFilter(tone),
        pb.PeakFilter(2200, 2.5, 1.0),
        pb.PeakFilter(400, -2.5, 1.0),
        pb.LowpassFilter(tone * 1.4),
        pb.Gain(level),
    ])


def master(low=1.0, high=1.5):
    return pb.Pedalboard([
        pb.HighpassFilter(28),
        pb.LowShelfFilter(90, low, 0.7),
        pb.HighShelfFilter(9000, high, 0.7),
        pb.PeakFilter(3200, 1.2, 0.8),
        pb.Compressor(threshold_db=-16, ratio=2.2, attack_ms=12, release_ms=140),
    ])


def stereoize(x, ms=11):
    """单声道 → 哈斯宽化（左右略不同）"""
    d = sec(ms / 1000)
    return np.stack([x, np.concatenate([np.zeros(d), x[:-d]])])


def pan_post(p, gain=1.0):
    """总线处理之后再定位：把立体声折成单声道再按等功率放到 p"""
    def f(x):
        m = (x[0] + x[1]) / 2
        a = (p + 1) * np.pi / 4
        return np.stack([m * np.cos(a), m * np.sin(a)]) * np.sqrt(2) * gain
    return f


def mixa(*xs):
    n = max(len(x) for x in xs)
    out = np.zeros(n)
    for x in xs:
        out[:len(x)] += x
    return out
