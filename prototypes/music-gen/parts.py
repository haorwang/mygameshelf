# 编曲用的小积木：鼓谱、吉他扫弦、贝斯/旋律序列
import numpy as np
from engine import *

VEL = {'X': 1.0, 'x': 0.78, 'o': 0.32, 'g': 0.2}


class Kit:
    """预渲染几套轮换采样，避免机关枪感"""

    def __init__(self, kick_tone=1.0, kick_len=0.42, snare_tone=190, snare_len=0.32, snappy=1.0, hat_scale=1.0):
        self.k = [kick(1, kick_tone * (1 + 0.01 * i), length=kick_len) for i in range(3)]
        self.s = [snare(1, snare_tone * (1 + 0.012 * i), snappy, snare_len, seed=10 + i) for i in range(4)]
        self.h = [hat(1, False, 0.05 * hat_scale, seed=20 + i) for i in range(4)]
        self.ho = [hat(1, True, 0.38, seed=30 + i) for i in range(2)]
        self.cl = [clap(1, seed=40 + i) for i in range(3)]
        self.cr = [crash(1, 2.4, seed=50 + i) for i in range(2)]
        self.sh = [shaker(1) for i in range(3)]
        self.i = 0

    def pick(self, arr):
        self.i += 1
        return arr[self.i % len(arr)]


def drums(S, kit, bar, pat, bus='drums', hat_pan=0.25, steps=16):
    """pat: {'k': 'X...x...', 's':..., 'h':..., 'o':..., 'c':..., 'C':..., 'sh':..., 't1'..}"""
    for key, line in pat.items():
        line = line.replace(' ', '').replace('|', '')
        for i, ch in enumerate(line):
            if ch in '.-':
                continue
            v = VEL.get(ch, 0.8) * (1 + RNG.normal(0, 0.04))
            at = S.t(bar, i * 16 / len(line))
            if key == 'k':
                S.add(bus + '_k', kit.pick(kit.k), at, 0, v)
                S.kick_at(at)
            elif key == 's':
                S.add(bus + '_s', kit.pick(kit.s), at, 0.02, v, jitter=0.002)
            elif key == 'h':
                S.add(bus + '_h', kit.pick(kit.h), at, hat_pan, v * 0.55, jitter=0.003)
            elif key == 'o':
                S.add(bus + '_h', kit.pick(kit.ho), at, hat_pan, v * 0.45)
            elif key == 'c':
                S.add(bus + '_s', kit.pick(kit.cl), at, -0.05, v * 0.8, jitter=0.002)
            elif key == 'C':
                S.add(bus + '_cy', kit.pick(kit.cr), at, -0.45, v * 0.5)
            elif key == 'tb':
                S.add(bus + '_h', tamb(1), at, -0.4, v * 0.5, jitter=0.003)
            elif key == 'sh':
                S.add(bus + '_h', kit.pick(kit.sh), at, -0.35, v * 0.35, jitter=0.004)
            elif key.startswith('t'):
                f = {'t1': 190, 't2': 140, 't3': 98}[key]
                S.add(bus + '_s', tom(v, f), at, {'t1': 0.35, 't2': 0, 't3': -0.35}[key], 0.8)


POWER = [0, 7, 12]
OPEN_MAJ = [0, 7, 12, 16]


def strum(S, bus, at, notes, dur, vel=0.8, mute=0.0, bright=0.6, up=False, spread=0.009, t60=3.0, seed=None):
    ns = sorted(notes, reverse=up)
    for j, m in enumerate(ns):
        d = j * spread * (1 + RNG.normal(0, 0.15))
        x = pluck_string(m, max(0.02, dur - d), vel * (1 + RNG.normal(0, 0.06)), bright, mute, t60,
                         pickpos=0.13 + 0.06 * RNG.random())
        S.add(bus, x, at + d, 0, 0.5)


def line(S, bus, bar, notes, fn, pan=0.0, gain=1.0, legato=0.95, jitter=0.0, prev=True):
    """notes: seq() 输出；fn(midi, dur, accent, prev_midi) -> mono"""
    pm = None
    for (s16, m, l16, acc) in notes:
        at = S.t(bar, s16)
        dur = S.d(l16) * legato
        x = fn(m, dur, acc, pm)
        S.add(bus, x, at, pan, gain, jitter)
        pm = m


def chord_notes(root, kind, inv_base=None):
    iv = {'maj': [0, 4, 7], 'min': [0, 3, 7], 'maj7': [0, 4, 7, 11], 'min7': [0, 3, 7, 10], '7': [0, 4, 7, 10],
          'sus4': [0, 5, 7], 'sus2': [0, 2, 7], 'add9': [0, 4, 7, 14], 'm9': [0, 3, 7, 10, 14], '6': [0, 4, 7, 9]}[kind]
    ns = [root + i for i in iv]
    if inv_base is not None:  # 把每个音挪到 inv_base 以上一个八度内（平滑声部进行）
        ns = sorted(((n - inv_base) % 12) + inv_base for n in ns)
    return ns


def clean_amp(level=-4, tone=7000):
    return pb.Pedalboard([pb.HighpassFilter(140), pb.Compressor(-20, 4, 2, 80), pb.PeakFilter(2800, 3, 1.0),
                          pb.PeakFilter(300, -3, 1.0), pb.LowpassFilter(tone), pb.Chorus(0.8, 0.2, 6, 0.0, 0.3), pb.Gain(level)])


def organ(m, dur, vel=0.5, bars=(1.0, 0.7, 0.5, 0.25, 0.15), perc=0.4):
    """组合风琴：几根拉杆（1, 2, 3, 4, 6 倍频）+ 打击泛音 + 轻微颤音"""
    n = sec(dur + 0.08)
    t = tvec(n)
    f = mtof(m) * (1 + 0.002 * np.sin(2 * np.pi * 6.2 * t))
    x = np.zeros(n)
    for h, a in zip((1, 2, 3, 4, 6), bars):
        x += a * np.sin(2 * np.pi * np.cumsum(f * h) / SR)
    x += perc * np.sin(2 * np.pi * np.cumsum(f * 3) / SR) * np.exp(-t / 0.08)
    env = np.minimum(t / 0.004, 1) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.02))
    return np.tanh(x * env * 0.6) * vel


VOWEL = {'a': (800, 1150, 2900), 'o': (450, 800, 2830), 'u': (325, 700, 2530), 'e': (400, 1700, 2600), 'i': (300, 2200, 3000)}


def talk(m, dur, vel=0.5, v0='u', v1='a', move=0.12, glide_from=None, vibrato=0.25):
    """“对讲盒”合成主奏：锯齿 + 三个共振峰带通，元音从 v0 滑到 v1"""
    n = sec(dur + 0.15)
    t = tvec(n)
    f = vib(n, mtof(m), vibrato, 5.5, 0.18, glide_from=glide_from, glide_t=0.06)
    src = k_saw(f, RNG.random()) * 0.6 + k_pulse(f * 1.003, 0.5, RNG.random()) * 0.4
    k = np.clip(t / move, 0, 1)
    out = np.zeros(n)
    for j, g in enumerate((1.0, 0.6, 0.25)):
        fc = VOWEL[v0][j] * (1 - k) + VOWEL[v1][j] * k
        out += g * k_svf(src, fc, 0.86, 1)
    out += 0.15 * k_svf(src, np.full(n, 1200.0), 0.1, 0)
    env = adsr(n, 0.008, 0.2, 0.85, 0.07, dur)
    return out * env * vel


def chip(m, dur, vel=0.5, pw=0.25, vibrato=0.22, arp=None, glide_from=None):
    n = sec(dur + 0.05)
    f = vib(n, mtof(m), vibrato, 6.5, 0.12, glide_from=glide_from, glide_t=0.03)
    if arp:  # 快速琶音 [0,4,7]
        idx = (np.arange(n) // sec(1 / 50)) % len(arp)
        f = f * 2 ** (np.array(arp)[idx] / 12)
    x = k_pulse(f, pw, 0.0)
    env = adsr(n, 0.003, 0.25, 0.75, 0.04, dur)
    x = k_svf(x, np.full(n, 7000.0), 0.0, 0)  # 圆一点，不刺
    return x * env * vel


def pluck_bass(m, dur, vel=0.8, bright=0.35, mute=0.15):
    x = pluck_string(m, dur, vel, bright, mute, t60=2.2, pickpos=0.22)
    x += 0.35 * vel * synth(m, dur, 'sine', 1, cutoff=20000, a=0.003, d=0.3, s=0.7, r=0.015, release_tail=0.14)
    return x


def tamb(vel=1.0, seed=None):
    n = sec(0.2)
    t = tvec(n)
    m = sum(k_pulse(np.full(n, f), 0.5, RNG.random()) for f in (5400, 6900, 8200, 9700))
    x = sos_filter(0.4 * m / 4 + noise(n, seed), 'bandpass', [5000, 13000])
    x *= np.minimum(t / 0.002, 1) * np.exp(-t / 0.06)
    return x * vel


def glock(m, dur, vel=0.6):
    n = sec(1.4)
    t = tvec(n)
    f = mtof(m)
    x = np.zeros(n)
    for r, a, d in ((1, 1.0, 1.0), (2.76, 0.45, 0.35), (5.40, 0.2, 0.12), (8.93, 0.08, 0.06)):
        x += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d)
    x[:20] *= np.linspace(0, 1, 20)
    return x * vel


def whistle(m, dur, vel=0.6, glide_from=None):
    n = sec(dur + 0.12)
    t = tvec(n)
    f = vib(n, mtof(m), 0.3, 5.2, 0.2, glide_from=glide_from if glide_from is not None else -0.6, glide_t=0.05)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    br = k_svf(noise(n), f, 0.9, 1) * 0.25
    env = adsr(n, 0.03, 0.3, 0.85, 0.06, dur)
    return (x + br) * env * vel


def bubble(vel=0.5, f0=None):
    f0 = f0 or RNG.uniform(350, 700)
    n = sec(0.09)
    t = tvec(n)
    f = f0 * (1 + 2.5 * (t / t[-1]) ** 1.5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03) * np.minimum(t / 0.003, 1) * vel


def epiano(m, dur, vel=0.6):
    """FM 电钢琴：1:1 载波 + 衰减调制 + 14 倍“音叉”泛音"""
    n = sec(dur + 0.6)
    t = tvec(n)
    f = mtof(m)
    idx = (1.2 + 1.5 * vel) * np.exp(-t / 0.35)
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    x += 0.25 * vel * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t / 0.03)
    env = np.exp(-t / 1.6) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.12))
    env[:30] *= np.linspace(0, 1, 30)
    return x * env * vel * (1 + 0.08 * np.sin(2 * np.pi * 4.5 * t))
