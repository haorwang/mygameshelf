# 长版编曲用：即兴独奏生成、移调、段落时间线
import numpy as np
from parts import *

MAJ = [0, 2, 4, 5, 7, 9, 11]
RHY = [[4, 2, 2, 4, 4], [2, 2, 2, 2, 4, 4], [3, 1, 2, 2, 2, 2, 4], [1, 1, 1, 1, 2, 2, 4, 4], [6, 2, 4, 4],
       [2, 1, 1, 2, 2, 8], [2, 2, 4, 2, 2, 4], [1, 1, 2, 1, 1, 2, 4, 4], [-2, 2, 2, 2, 2, 2, 4], [3, 3, 2, 4, 4]]


def tr(notes, k):
    return [(s, m + k, l, a) for (s, m, l, a) in notes]


def improvise(chords, key_pc, seed, lo=67, hi=88, start=76, rhythms=RHY):
    """chords: [(root_midi, kind)] 每小节一个 → 每小节一个音符列表。两小节一句：第二小节重复第一小节的节奏，
    强拍落和弦音，句尾长音落根音或三音。"""
    rng = np.random.default_rng(seed)
    scale = sorted({(key_pc + i) % 12 for i in MAJ})
    pool = [m for m in range(lo, hi + 1) if m % 12 in scale]
    cur = start
    out = []
    rh = None
    for b, (root, kind) in enumerate(chords):
        tones = {n % 12 for n in chord_notes(root, kind)}
        if b % 2 == 0 or rh is None:
            rh = rhythms[rng.integers(len(rhythms))]
        bar = []
        pos = 0
        direction = rng.choice([-1, 1])
        for j, l in enumerate(rh):
            if l < 0:
                pos += -l
                continue
            strong = pos % 8 == 0 or l >= 4 or j == len(rh) - 1
            step = rng.choice([1, 1, 1, 2, 2, 3]) * direction
            if rng.random() < 0.25:
                direction = -direction
            i = int(np.argmin([abs(p - cur) for p in pool])) + step
            i = int(np.clip(i, 0, len(pool) - 1))
            if i in (0, len(pool) - 1):
                direction = -direction
            m = pool[i]
            if strong:  # 吸附到最近的和弦音
                cands = [p for p in range(m - 4, m + 5) if p % 12 in tones and lo <= p <= hi]
                if cands:
                    m = min(cands, key=lambda p: abs(p - m))
            if b % 2 == 1 and j == len(rh) - 1:  # 句尾
                cands = [p for p in range(m - 5, m + 6) if p % 12 in (root % 12, (root + (3 if 'min' in kind else 4)) % 12) and lo <= p <= hi]
                if cands:
                    m = min(cands, key=lambda p: abs(p - m))
            bar.append((pos, m, l, False))
            cur = m
            pos += l
        out.append(bar)
    return out


class Timeline:
    def __init__(self, S):
        self.S, self.bar, self.marks = S, 0, []

    def mark(self, name, bar):
        self.marks.append((name, bar, self.S.t(bar, 0)))

    def show(self):
        for n, b, t in self.marks:
            print('%5.1fs  bar %3d  %s' % (t, b, n))


def run_plan(S, band, data, plan):
    """plan: [(段落, 小节数, 移调)]。data: 和弦表 V/P/C/B/I 与旋律 MV/MV2/MP/MC/MB/HOOK，key 调式主音音级。
    每小节调用 band.bar(段落, i, n, bar, (root, kind), 旋律音符或 None, k)"""
    T = Timeline(S)
    bar = 0
    chords_of = {'intro': 'V', 'verse': 'V', 'verse2': 'V', 'pre': 'P', 'chorus': 'C', 'inst': 'V', 'bridge': 'B',
                 'solo': 'C', 'break': 'V', 'outro': 'V'}
    mel_of = {'verse': 'MV', 'verse2': 'MV2', 'pre': 'MP', 'chorus': 'MC', 'bridge': 'MB', 'inst': 'HOOK', 'outro': 'MV2'}
    for sec, n, k in plan:
        T.mark(sec + (' +%d' % k if k else ''), bar)
        prog = data[chords_of[sec]]
        if sec == 'solo':
            phr = improvise([(r + k, kd) for r, kd in (prog * 4)[:n]], (data['key'] + k) % 12, seed=data.get('seed', 5),
                            lo=data.get('solo_lo', 67), hi=data.get('solo_hi', 88), start=data.get('solo_start', 76))
        for i in range(n):
            r, kd = prog[i % len(prog)]
            mel = None
            if sec == 'solo':
                mel = phr[i]
            elif sec in mel_of and mel_of[sec] in data:
                ms = data[mel_of[sec]]
                mel = tr(seq(ms[i % len(ms)]), k)
            band.bar(sec, i, n, bar, (r + k, kd), mel, k)
            bar += 1
    T.show()
    return bar
