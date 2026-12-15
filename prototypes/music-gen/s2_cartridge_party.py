# 样曲 2「卡带派对」C 大调 140 BPM：8-bit 方波主旋律 + 真乐队（拨弦贝斯、反拍失真吉他、摇滚鼓）——最俏皮的一首
import sys
from parts import *

S = Song(140, 22)
spb = S.spb
kit = Kit(kick_tone=1.15, snare_tone=215, snare_len=0.26, snappy=1.1)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(38), pb.Compressor(-12, 3, 5, 80)]), {'room': 0.06}, target=-16.5)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90)]), {'room': 0.25}, target=-17.5)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(500)]), {'room': 0.12}, target=-25)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-27)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-18, 4, 5, 100), pb.Distortion(4), pb.LowpassFilter(2600)]), duck=0.2, target=-17)
S.bus('gtrL', guitar_amp(16, 5000, -8), {'room': 0.12}, post=pan_post(-0.8), target=-20.5)
S.bus('gtrR', guitar_amp(16, 4700, -8), {'room': 0.12}, post=pan_post(0.8), target=-20.5)
S.bus('chip', pb.Pedalboard([pb.Delay(spb * 0.75, 0.25, 0.2)]), {'plate': 0.15}, target=-15.5)
S.bus('chip2', pb.Pedalboard([pb.HighpassFilter(250), pb.Delay(spb * 0.5, 0.3, 0.3)]), {'plate': 0.1}, duck=0.25, width=1.7, target=-22.5)
S.bus('organ', pb.Pedalboard([pb.Chorus(5.5, 0.15, 4, 0.0, 0.5), pb.HighpassFilter(180)]), {'plate': 0.2}, duck=0.3, width=1.4, target=-24)

PROG_A = [(48, 'maj'), (45, 'min'), (41, 'maj'), (43, 'maj')]
PROG_B = [(41, 'maj'), (43, 'maj'), (40, 'min'), (45, 'min'), (41, 'maj'), (43, 'maj'), (48, 'maj'), (48, 'maj')]
MEL_A = ['G5:2 C6:2 G5:2 E5:2 -:2 G5:1 A5:1 G5:2 E5:2',
         'A5:2 E5:2 C5:2 E5:2 A5:3 G5:1 E5:4',
         'F5:2 A5:2 C6:2 A5:2 F5:2 G5:2 A5:2 C6:2',
         'B5:3 A5:1 G5:2 D5:2 G5:6 -:2',
         'G5:2 C6:2 G5:2 E5:2 -:2 G5:1 A5:1 C6:2 D6:2',
         'E6:3 D6:1 C6:2 A5:2 C6:4 A5:2 G5:2',
         'A5:2 F5:2 A5:2 C6:2 F6:2 E6:2 D6:2 C6:2',
         'D6:2 B5:2 G5:2 B5:2 D6:4 -:2 G5:1 G5:1']
MEL_B = ['C6:4 A5:2 C6:2 F6:4 E6:2 D6:2',
         'D6:4 B5:2 D6:2 G6:4 F6:2 E6:2',
         'E6:2 D6:2 B5:2 G5:2 E6:4 D6:2 B5:2',
         'C6:6 B5:2 A5:4 -:2 E5:1 G5:1',
         'A5:2 C6:2 F6:2 C6:2 A5:2 C6:2 F6:2 G6:2',
         'G6:4 F6:2 E6:2 D6:2 C6:2 B5:2 D6:2',
         'C6:4 G5:2 E5:2 C6:2 E6:2 G6:4',
         'C7:4 -:4 G5:1 A5:1 B5:1 C6:1 -:4']
GROOT = {48: 48, 45: 45, 41: 41, 43: 43, 40: 40}


def chip_fn(m, dur, acc, pm):
    g = (pm - m) if pm is not None and abs(pm - m) <= 5 and dur > 0.2 else None
    return chip(m, dur, 0.5, pw=0.25, vibrato=0.2 if dur > 0.25 else 0.0, glide_from=g) + chip(m - 12, dur, 0.18, pw=0.5, vibrato=0.0)


def bass_bar(bar, root, pat):
    for s16, iv, l in pat:
        S.add('bass', pluck_bass(root - 12 + iv, S.d(l) * 0.85, 0.85 if s16 % 8 == 0 else 0.7), S.t(bar, s16), 0, 1, 0.003)


BOUNCE = [(0, 0, 2), (3, 12, 1), (4, 0, 2), (6, 7, 2), (8, 0, 2), (10, 12, 2), (12, 7, 2), (14, 10, 2)]
DRIVE = [(k * 2, 12 if k in (3, 7) else 0, 2) for k in range(8)]


def gtr_bar(bar, root, style):
    pc = [root, root + 7, root + 12]
    for side in ('gtrL', 'gtrR'):
        if style == 'offbeat':
            for k in range(4):
                strum(S, side, S.t(bar, k * 4 + 2) + RNG.normal(0, 0.004), pc, S.d(1.6), 0.85, mute=0.15, bright=0.65, up=True)
        else:
            strum(S, side, S.t(bar, 0) + RNG.normal(0, 0.004), pc, S.d(3.5), 0.9, mute=0.0, bright=0.6)
            for k in range(2, 8):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.004), pc, S.d(1.8), 0.75, mute=0.55, bright=0.55)


def chip_arp(bar, root, kind):
    ns = chord_notes(root + 24, kind)
    ns = ns + [ns[0] + 12]
    order = [0, 1, 2, 3, 2, 1] * 3
    for k in range(16):
        S.add('chip2', chip(ns[order[k]] + 12, S.d(1) * 0.6, 0.4, pw=0.125, vibrato=0), S.t(bar, k))


def organ_bar(bar, root, kind):
    ns = chord_notes(root, kind, inv_base=60)
    for k in range(4):
        for m in ns:
            S.add('organ', organ(m, S.d(1.5), 0.3), S.t(bar, k * 4 + 2))


D_A = {'k': 'X.....x.X.......', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.xo'}
D_A2 = {'k': 'X.....x.X.x.....', 's': '....X.......X.o.', 'h': 'x.x.x.x.x.x.x.x.'}
D_B = {'k': 'X...X...X...X...', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.', 'o': '..X...X...X...X.'}
FILL = {'k': 'X.......X.......', 's': '....X...X.XxXXXX', 'h': 'X.x.x.x.........'}
FILL_T = {'k': 'X.......X.......', 's': '....X.......X.X.', 't1': '........X.X.....', 't2': '..........X.X...', 't3': '..............XX'}

# 前奏：只有 8-bit 琶音 + 踩镲，第二小节鼓过门
chip_arp(0, 48, 'maj'); chip_arp(1, 43, 'maj')
drums(S, kit, 0, {'h': 'x.x.x.x.x.x.x.x.', 'k': 'X.......X.......'})
drums(S, kit, 1, FILL)
bar = 2
for i in range(8):
    root, kind = PROG_A[i % 4]
    drums(S, kit, bar, FILL_T if i == 7 else (D_A2 if i % 2 else D_A))
    if i == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, root, BOUNCE)
    gtr_bar(bar, GROOT[root], 'offbeat')
    if i >= 4:
        organ_bar(bar, root, kind)
    line(S, 'chip', bar, seq(MEL_A[i]), chip_fn, legato=0.8)
    bar += 1
for i in range(8):
    root, kind = PROG_B[i]
    drums(S, kit, bar, FILL if i == 7 else D_B)
    if i % 4 == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, root, DRIVE)
    gtr_bar(bar, GROOT[root], 'drive')
    chip_arp(bar, root, kind)
    organ_bar(bar, root, kind)
    line(S, 'chip', bar, seq(MEL_B[i]), chip_fn, legato=0.88)
    bar += 1
# 尾奏：A 段前两小节 + 收尾
for i in range(2):
    root, kind = PROG_A[i]
    drums(S, kit, bar, D_A if i == 0 else FILL)
    if i == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, root, BOUNCE)
    gtr_bar(bar, GROOT[root], 'offbeat')
    line(S, 'chip', bar, seq(MEL_A[4 + i]), chip_fn, legato=0.8)
    bar += 1
drums(S, kit, bar, {'k': 'X...', 'C': 'X...'})
S.add('bass', pluck_bass(36, 2.0, 0.9), S.t(bar, 0))
for side in ('gtrL', 'gtrR'):
    strum(S, side, S.t(bar, 0), [48, 55, 60], 2.5, 0.95, bright=0.65, t60=4)
line(S, 'chip', bar, seq('G5:1 C6:1 E6:1 G6:1 C7:8'), chip_fn, legato=0.95)

returns = {'room': (make_ir(0.5, 0.006, 6500), 0.5, None), 'plate': (make_ir(1.5, 0.02, 9000, seed=5), 0.4, None)}
mix = S.render(returns, master(1.1, 1.6))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'out/02_cartridge_party.mp3')
print('done', mix.shape[1] / SR)
