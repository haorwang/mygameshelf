# 长版 4「滑板日」D 大调 168 BPM，约 4 分钟。最后一遍副歌升全音到 E。
import sys
from arrange import *

S = Song(168, 166)
spb = S.spb
kit = Kit(kick_tone=1.1, kick_len=0.32, snare_tone=205, snare_len=0.26, snappy=1.1)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(40), pb.Compressor(-12, 3, 5, 70)]), {'room': 0.08}, target=-16.5)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 80)]), {'room': 0.3}, target=-17)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(500)]), {'room': 0.15}, target=-24.5)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-26)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-18, 4, 4, 90), pb.Distortion(6), pb.LowpassFilter(2400)]), duck=0.15, target=-17.5)
S.bus('gtrL', guitar_amp(22, 4800, -8), {'room': 0.1}, post=pan_post(-0.85), target=-20)
S.bus('gtrR', guitar_amp(22, 4500, -8), {'room': 0.1}, post=pan_post(0.85), target=-20)
S.bus('twang', pb.Pedalboard([pb.HighpassFilter(160), pb.Compressor(-20, 3, 3, 60), pb.Distortion(5), pb.PeakFilter(3200, 3, 1.0),
                               pb.LowpassFilter(8000)]), {'spring': 0.45}, post=pan_post(0.1), target=-15.5)
S.bus('organ', pb.Pedalboard([pb.Chorus(6.5, 0.2, 4, 0.0, 0.5), pb.HighpassFilter(200), pb.Distortion(3)]), {'room': 0.2}, width=1.5, target=-23)
S.bus('organ_ld', pb.Pedalboard([pb.Chorus(6.5, 0.25, 4, 0.0, 0.5), pb.HighpassFilter(200), pb.Distortion(5)]), {'room': 0.25}, post=pan_post(-0.2), target=-18)

V = [(50, 38, 'maj'), (45, 33, 'maj'), (47, 35, 'min'), (43, 31, 'maj')]
C = [(43, 31, 'maj'), (45, 33, 'maj'), (50, 38, 'maj'), (47, 35, 'min'), (43, 31, 'maj'), (45, 33, 'maj'), (50, 38, 'maj'), (50, 38, 'maj')]
BR = [(52, 40, 'min'), (43, 31, 'maj'), (50, 38, 'maj'), (45, 33, 'maj')]
MV = ['F#5:4 A5:2 F#5:2 D5:4 -:2 E5:2',
      'E5:3 C#5:1 A4:4 -:4 C#5:2 E5:2',
      'F#5:4 D5:2 B4:2 D5:4 F#5:2 A5:2',
      'G5:6 F#5:2 E5:4 D5:4',
      'F#5:4 A5:2 F#5:2 D6:4 -:2 C#6:2',
      'B5:2 A5:2 E5:2 C#5:2 A4:4 B4:2 C#5:2',
      'D5:2 F#5:2 B5:4 A5:2 F#5:2 D5:4',
      'E5:2 G5:2 B5:4 A5:6 -:2']
MC = ['B5:8 D6:8', 'C#6:8 E6:4 C#6:4', 'D6:8 A5:4 F#5:4', 'B5:12 A5:4',
      'B5:8 D6:4 E6:4', 'E6:8 C#6:4 A5:4', 'D6:12 -:4', '-:8 A5:2 B5:2 C#6:2 E6:2']
MB = ['E5:8 G5:8', 'B5:12 A5:4', 'G5:8 B5:8', 'D6:12 B5:4', 'A5:8 F#5:8', 'D5:12 E5:4', 'C#5:8 E5:8', 'A5:16']


def twang_note(bar, s16, m, l16, trem):
    at = S.t(bar, s16)
    if trem and l16 >= 4:
        for j in range(int(l16 * 2)):
            x = pluck_string(m, S.d(0.5) * 1.1, 0.75 if j % 2 == 0 else 0.6, bright=0.85, mute=0.0, t60=2.0, pickpos=0.09)
            S.add('twang', x, at + j * S.d(0.5), 0, 1, 0.002)
    else:
        S.add('twang', pluck_string(m, S.d(l16) * 0.95, 0.9, bright=0.85, mute=0.0, t60=2.5, pickpos=0.09), at, 0, 1, 0.002)


def twang_bar(bar, notes, trem=False):
    for s16, m, l, a in notes:
        twang_note(bar, s16, m, l, trem)


def gtr_bar(bar, r, style):
    pc = [r, r + 7, r + 12]
    for side in ('gtrL', 'gtrR'):
        if style == 'chug':
            for k in range(8):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.003), pc[:2], S.d(1.9), 0.85 if k % 2 == 0 else 0.72, mute=0.6 if k % 4 else 0.2, bright=0.55)
        elif style == 'ring':
            strum(S, side, S.t(bar, 0) + RNG.normal(0, 0.003), pc, S.d(15), 0.9, mute=0.0, bright=0.6, t60=4)
        else:
            for k in range(8):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.003), pc, S.d(1.9), 0.9 if k % 2 == 0 else 0.78, mute=0.1, bright=0.6, t60=2.5)


def bass_bar(bar, r, walk=False):
    pat = [0, 0, 0, 0, 0, 0, 0, 12] if not walk else [0, 0, 7, 7, 12, 12, 7, 5]
    for k in range(8):
        S.add('bass', pluck_bass(r + pat[k], S.d(2) * 0.85, 0.85 if k % 2 == 0 else 0.7, bright=0.45), S.t(bar, k * 2), 0, 1, 0.002)


def organ_bar(bar, r, kind, style):
    ns = chord_notes(r, kind, inv_base=62)
    if style == 'skank':
        for k in range(4):
            for m in ns:
                S.add('organ', organ(m, S.d(1.4), 0.3), S.t(bar, k * 4 + 2))
    else:
        for m in ns:
            S.add('organ', organ(m, S.d(15.5), 0.28, perc=0.2), S.t(bar, 0))


def organ_lead(m, dur, acc, pm):
    return organ(m, dur, 0.5, bars=(1.0, 0.8, 0.6, 0.3, 0.2), perc=0.6)


D_V = {'k': 'X.......X.X.....', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.'}
D_C = {'k': 'X...X...X...X...', 's': '....X.......X...', 'o': 'x.x.x.x.x.x.x.x.'}
D_HALF = {'k': 'X.........X.....', 's': '........X.......', 'o': 'x...x...x...x...'}
D_SURF = {'k': 'X.......X.......', 't3': 'x.x.x.x.x.x.x.x.', 't2': '...x.......x....'}
FILL = {'k': 'X.......X.......', 's': '....X...XxXxXXXX', 'h': 'x.x.x.x.........'}
FILL_T = {'k': 'X.......X.......', 's': '....X...........', 't1': '........XX......', 't2': '..........XX....', 't3': '............XXXX'}
CR = {'C': 'X...'}

T = Timeline(S)
bar = 0


def sec_intro():
    global bar
    T.mark('前奏', bar)
    for i in range(8):
        g, b, kind = V[i % 4]
        gtr_bar(bar, g, 'chug')
        if i < 4:
            drums(S, kit, bar, {'k': 'X...X...X...X...', 'h': 'x.x.x.x.x.x.x.x.'} if i < 3 else FILL_T)
        else:
            drums(S, kit, bar, D_V if i < 7 else FILL)
            if i == 4:
                drums(S, kit, bar, CR)
            bass_bar(bar, b)
            line(S, 'organ_ld', bar, seq(MV[i - 4]), organ_lead, legato=0.9)
        bar += 1


def sec_verse(n=16, organ_dbl=False):
    global bar
    T.mark('主歌', bar)
    for i in range(n):
        g, b, kind = V[i % 4]
        drums(S, kit, bar, FILL if i == n - 1 else D_V)
        if i % 8 == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, b)
        gtr_bar(bar, g, 'chug')
        organ_bar(bar, g, kind, 'skank')
        twang_bar(bar, seq(MV[i % 8]))
        if organ_dbl and i >= 8:
            line(S, 'organ_ld', bar, tr(seq(MV[i % 8]), -12), organ_lead, legato=0.9)
        bar += 1


def sec_chorus(n=16, k=0, last=False):
    global bar
    T.mark('副歌' + (' (升调)' if k else ''), bar)
    for i in range(n):
        g, b, kind = C[i % 8]
        drums(S, kit, bar, FILL_T if (i == n - 1 and not last) else D_C)
        if i % 2 == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, b + k)
        gtr_bar(bar, g + k, 'open')
        organ_bar(bar, g + k, kind, 'hold')
        twang_bar(bar, tr(seq(MC[i % 8]), k), trem=True)
        if i >= 8:
            line(S, 'organ_ld', bar, tr(seq(MC[i % 8]), k - 12), organ_lead, legato=0.95)
        bar += 1


def sec_inst():
    global bar
    T.mark('间奏（风琴主奏）', bar)
    for i in range(8):
        g, b, kind = V[i % 4]
        drums(S, kit, bar, D_C if i < 7 else FILL)
        if i % 4 == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, b, walk=True)
        gtr_bar(bar, g, 'open' if i % 2 == 0 else 'chug')
        line(S, 'organ_ld', bar, seq(MV[i]), organ_lead, legato=0.85)
        bar += 1


def sec_bridge():
    global bar
    T.mark('桥段（半速）', bar)
    for i in range(16):
        g, b, kind = BR[(i // 2) % 4]
        drums(S, kit, bar, D_HALF if i < 15 else FILL_T)
        if i % 8 == 0:
            drums(S, kit, bar, CR)
        if i % 2 == 0:
            gtr_bar(bar, g, 'ring')
            organ_bar(bar, g, kind, 'hold')
        bass_bar(bar, b)
        mel = seq(MB[i % 8])
        if i < 8:
            twang_bar(bar, mel)
        else:
            twang_bar(bar, mel, trem=True)
            line(S, 'organ_ld', bar, tr(mel, 12), organ_lead, legato=0.95)
        bar += 1


def sec_solo(n=16):
    global bar
    T.mark('冲浪吉他独奏', bar)
    prog = [(b, kind) for g, b, kind in C] * 2
    rhy = [[2, 2, 2, 2, 2, 2, 2, 2], [1, 1, 2, 1, 1, 2, 2, 2, 4], [4, 2, 2, 2, 2, 4], [2, 1, 1, 2, 1, 1, 4, 4], [8, 2, 2, 2, 2]]
    phr = improvise(prog[:n], 2, seed=31, lo=64, hi=86, start=74, rhythms=rhy)
    for i in range(n):
        g, b, kind = C[i % 8]
        drums(S, kit, bar, D_C if i != n - 1 else FILL_T)
        if i % 4 == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, b, walk=(i % 2 == 1))
        gtr_bar(bar, g, 'chug')
        organ_bar(bar, g, kind, 'skank')
        twang_bar(bar, phr[i], trem=(i % 4 == 3))
        bar += 1


def sec_breakdown():
    global bar
    T.mark('静下来（冲浪鼓 + 贝斯）', bar)
    for i in range(8):
        g, b, kind = V[i % 4]
        drums(S, kit, bar, D_SURF if i < 7 else FILL)
        bass_bar(bar, b, walk=True)
        if i >= 4:
            gtr_bar(bar, g, 'chug')
        bar += 1


def sec_outro():
    global bar
    T.mark('尾奏', bar)
    k = 2
    for i in range(8):
        g, b, kind = V[i % 4]
        drums(S, kit, bar, D_V if i < 7 else FILL_T)
        if i == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, b + k)
        gtr_bar(bar, g + k, 'chug')
        organ_bar(bar, g + k, kind, 'skank')
        twang_bar(bar, tr(seq(MV[4 + i % 4]), k))
        bar += 1
    drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 's': 'X...'})
    S.add('bass', pluck_bass(40, 2.2, 0.9), S.t(bar, 0))
    for side in ('gtrL', 'gtrR'):
        strum(S, side, S.t(bar, 0), [52, 59, 64], 3.0, 0.95, bright=0.6, t60=4)
    twang_bar(bar, seq('E6:16'), trem=True)
    for m in chord_notes(52, 'maj', 62):
        S.add('organ', organ(m, 2.5, 0.28, perc=0.2), S.t(bar, 0))
    bar += 1


sec_intro()
sec_verse(16)
sec_chorus(16)
sec_inst()
sec_verse(16, organ_dbl=True)
sec_chorus(16)
sec_bridge()
sec_solo(16)
sec_breakdown()
sec_chorus(16, k=2)
sec_chorus(16, k=2, last=True)
sec_outro()
T.show()
print('bars used', bar, 'of', S.bars)

spring = make_ir(2.2, 0.015, 4500, seed=11)
d = sec(0.031)
for kk in range(1, 30):
    if d * kk < spring.shape[1]:
        spring[:, d * kk:] += spring[:, :-d * kk] * (0.33 ** kk)
returns = {'room': (make_ir(0.5, 0.006, 6500), 0.5, None), 'spring': (spring, 0.5, pb.Pedalboard([pb.HighpassFilter(300), pb.LowpassFilter(5000)]))}
mix = S.render(returns, master(1.1, 1.6))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/04_skate_day.mp3')
print('done', mix.shape[1] / SR)
