# 长版 4「滑板日」（只用样曲原有的主歌/副歌，配器疏密变化）D 大调 168 BPM：冲浪摇滚的颤音拨弦主奏 + 失真强力和弦 + 组合风琴 + 快速朋克鼓
import sys
from parts import *

S = Song(168, 170)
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

V = [(50, 38), (45, 33), (47, 35), (43, 31)]
VK = ['maj', 'maj', 'min', 'maj']
C = [(43, 31, 'maj'), (45, 33, 'maj'), (50, 38, 'maj'), (47, 35, 'min'), (43, 31, 'maj'), (45, 33, 'maj'), (50, 38, 'maj'), (50, 38, 'maj')]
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


def twang_note(bar, s16, m, l16, trem):
    at = S.t(bar, s16)
    if trem and l16 >= 4:
        k = int(l16 * 2)
        for j in range(k):
            x = pluck_string(m, S.d(0.5) * 1.1, 0.75 if j % 2 == 0 else 0.6, bright=0.85, mute=0.0, t60=2.0, pickpos=0.09)
            S.add('twang', x, at + j * S.d(0.5), 0, 1, 0.002)
    else:
        x = pluck_string(m, S.d(l16) * 0.95, 0.9, bright=0.85, mute=0.0, t60=2.5, pickpos=0.09)
        # 摇把式下沉颤音
        S.add('twang', x, at, 0, 1, 0.002)


def twang_bar(bar, mel, trem=False):
    for s16, m, l, a in seq(mel):
        twang_note(bar, s16, m, l, trem)


def gtr_bar(bar, r, style):
    pc = [r, r + 7, r + 12]
    for side in ('gtrL', 'gtrR'):
        if style == 'chug':
            for k in range(8):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.003), pc[:2], S.d(1.9), 0.85 if k % 2 == 0 else 0.72, mute=0.6 if k % 4 else 0.2, bright=0.55)
        else:
            for k in range(8):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.003), pc, S.d(1.9), 0.9 if k % 2 == 0 else 0.78, mute=0.1, bright=0.6, t60=2.5)


def bass_bar(bar, r):
    for k in range(8):
        S.add('bass', pluck_bass(r + (12 if k == 7 else 0), S.d(2) * 0.85, 0.85 if k % 2 == 0 else 0.7, bright=0.45), S.t(bar, k * 2), 0, 1, 0.002)


def organ_bar(bar, r, kind, style):
    ns = chord_notes(r, kind, inv_base=62)
    if style == 'skank':
        for k in range(4):
            for m in ns:
                S.add('organ', organ(m, S.d(1.4), 0.3), S.t(bar, k * 4 + 2))
    else:
        for m in ns:
            S.add('organ', organ(m, S.d(15.5), 0.28, perc=0.2), S.t(bar, 0))


D_V = {'k': 'X.......X.X.....', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.'}
D_C = {'k': 'X...X...X...X...', 's': '....X.......X...', 'o': 'x.x.x.x.x.x.x.x.'}
FILL = {'k': 'X.......X.......', 's': '....X...XxXxXXXX', 'h': 'x.x.x.x.........'}
FILL_T = {'k': 'X.......X.......', 's': '....X...........', 't1': '........XX......', 't2': '..........XX....', 't3': '............XXXX'}

# 前奏：吉他闷音 + 鼓
for b in range(2):
    r, br = V[0]
    gtr_bar(b, r, 'chug')
    drums(S, kit, b, {'k': 'X...X...X...X...', 'h': 'x.x.x.x.x.x.x.x.'} if b == 0 else FILL_T)
twang_bar(1, '-:8 A4:2 B4:2 C#5:2 E5:2')
bar = 2
LIGHT = {'k': 'X.......X.......', 'h': 'x.x.x.x.x.x.x.x.'}


def verse(mode='full'):
    global bar
    for i in range(8):
        r, br = V[i % 4]
        drums(S, kit, bar, FILL if i == 7 else (LIGHT if (mode == 'light' and i < 4) else D_V))
        if i == 0 and mode != 'light':
            drums(S, kit, bar, {'C': 'X...'})
        bass_bar(bar, br)
        gtr_bar(bar, r, 'chug')
        organ_bar(bar, r, VK[i % 4], 'skank')
        twang_bar(bar, MV[i], trem=(mode == 'inst'))
        bar += 1


def chorus(mode='full'):
    global bar
    for i in range(8):
        r, br, kind = C[i]
        drums(S, kit, bar, FILL_T if i == 7 else D_C)
        if i % 2 == 0:
            drums(S, kit, bar, {'C': 'X...'})
        bass_bar(bar, br)
        gtr_bar(bar, r, 'open')
        organ_bar(bar, r, kind, 'hold')
        twang_bar(bar, MC[i], trem=True)
        bar += 1


PLAN = [('v', 'full'), ('c', 'full'), ('v', 'full'), ('c', 'full'), ('v', 'inst'), ('c', 'full'), ('v', 'light'), ('c', 'full'),
        ('v', 'full'), ('c', 'full'), ('v', 'inst'), ('c', 'full'), ('v', 'full'), ('c', 'full'), ('v', 'light'), ('c', 'full'),
        ('v', 'full'), ('c', 'full'), ('v', 'inst'), ('c', 'full')]
for what, mode in PLAN:
    print('%5.1fs %s %s' % (S.t(bar, 0), what, mode))
    (verse if what == 'v' else chorus)(mode)

for i in range(4):
    r, br = V[i]
    drums(S, kit, bar, FILL if i == 3 else D_V)
    if i == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, br)
    gtr_bar(bar, r, 'chug')
    organ_bar(bar, r, VK[i], 'skank')
    twang_bar(bar, MV[4 + i])
    bar += 1
drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 's': 'X...'})
S.add('bass', pluck_bass(38, 2.2, 0.9), S.t(bar, 0))
for side in ('gtrL', 'gtrR'):
    strum(S, side, S.t(bar, 0), [50, 57, 62], 3.0, 0.95, bright=0.6, t60=4)
twang_bar(bar, 'D6:16', trem=True)
for m in chord_notes(50, 'maj', 62):
    S.add('organ', organ(m, 2.5, 0.28, perc=0.2), S.t(bar, 0))

spring = make_ir(2.2, 0.015, 4500, seed=11)
# 弹簧混响的金属颤：在 IR 上叠一点梳状回声
d = sec(0.031)
for k in range(1, 30):
    spring[:, d * k:] += spring[:, :-d * k] * (0.33 ** k) if d * k < spring.shape[1] else 0
returns = {'room': (make_ir(0.5, 0.006, 6500), 0.5, None), 'spring': (spring, 0.5, pb.Pedalboard([pb.HighpassFilter(300), pb.LowpassFilter(5000)]))}
mix = S.render(returns, master(1.1, 1.6))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/04_skate_day.mp3')
print('done', mix.shape[1] / SR)

