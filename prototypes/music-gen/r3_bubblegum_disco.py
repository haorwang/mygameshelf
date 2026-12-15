# 长版 3「泡泡糖迪斯科」（只用样曲原有的主歌/副歌，配器疏密变化）G 大调 116 BPM：四拍底鼓 + 八度迪斯科贝斯 + 干净放克吉他切音 + 弦乐短促和弦 + 拨弦铃声/“对讲盒”主奏
import sys
from parts import *

S = Song(116, 120, swing=0.08)
spb = S.spb
kit = Kit(kick_tone=1.1, kick_len=0.36, snare_tone=230, snare_len=0.22, snappy=0.9)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(38), pb.Compressor(-12, 3, 5, 80)]), {'room': 0.04}, target=-16)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90)]), {'room': 0.1, 'plate': 0.12}, target=-18)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.1}, target=-24)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-27)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-18, 4, 4, 90), pb.LowpassFilter(4000)]), duck=0.35, target=-17)
S.bus('gtr', clean_amp(-4, 7500), {'room': 0.15}, post=pan_post(0.55), target=-20.5)
S.bus('gtr2', clean_amp(-4, 6500), {'room': 0.15}, post=pan_post(-0.55), target=-22.5)
S.bus('str', pb.Pedalboard([pb.Chorus(0.6, 0.35, 9, 0.0, 0.6), pb.HighpassFilter(220)]), {'plate': 0.3}, duck=0.35, width=1.5, target=-22)
S.bus('bell', pb.Pedalboard([pb.Delay(spb * 0.75, 0.3, 0.25)]), {'plate': 0.2}, target=-17)
S.bus('talk', pb.Pedalboard([pb.Compressor(-18, 3, 5, 80), pb.Delay(spb * 0.5, 0.25, 0.18), pb.Chorus(0.4, 0.15, 7, 0, 0.25)]), {'plate': 0.22}, target=-15.5)

V = [(45, 'min7'), (38, '7'), (43, 'maj7'), (40, 'min7')]
C = [(48, 'maj7'), (38, '7'), (47, 'min7'), (40, 'min7'), (48, 'maj7'), (38, '7'), (43, 'maj'), (43, 'maj')]
MV = ['E5:2 G5:2 A5:2 -:2 G5:1 A5:1 C6:2 A5:2 G5:2',
      'F#5:3 E5:1 D5:2 -:2 C5:2 D5:2 F#5:2 A5:2',
      'B5:4 A5:2 G5:2 F#5:2 G5:2 -:4',
      'E5:2 G5:2 B5:2 D6:2 B5:3 A5:1 G5:4',
      'E5:2 G5:2 A5:2 -:2 G5:1 A5:1 C6:2 E6:2 D6:2',
      'C6:3 A5:1 F#5:2 -:2 A5:2 C6:2 D6:4',
      'D6:2 B5:2 G5:2 B5:2 F#5:4 -:2 D5:1 E5:1',
      'G5:2 E5:2 B4:2 E5:2 G5:2 A5:2 B5:4']
MC = ['G5:4 E5:2 G5:2 B5:4 A5:4',
      'A5:4 F#5:2 A5:2 C6:4 B5:2 A5:2',
      'B5:6 A5:2 F#5:4 D5:4',
      'E5:2 G5:2 B5:2 E6:6 D6:4',
      'E6:4 D6:2 B5:2 G5:4 E5:2 G5:2',
      'A5:4 B5:2 C6:2 D6:4 C6:2 A5:2',
      'B5:8 A5:2 G5:2 A5:2 B5:2',
      'G5:12 -:4']
VOW = ['ua', 'oa', 'ue', 'oa']


def bell_fn(m, dur, acc, pm):
    return mixa(fm_bell(m, dur, 0.5, ratio=2.0, index=1.8, decay=0.35), 0.3 * fm_bell(m + 12, dur, 0.5, ratio=3.5, index=1.2, decay=0.18))


def talk_fn_maker():
    k = [0]

    def f(m, dur, acc, pm):
        k[0] += 1
        v = VOW[k[0] % 4]
        g = (pm - m) if pm is not None and abs(pm - m) <= 7 else None
        return talk(m, dur, 0.6, v[0], v[1], move=min(0.15, dur * 0.5), glide_from=g, vibrato=0.22)
    return f


def bass_bar(bar, root, fill=False):
    for k in range(8):
        iv = 12 if k % 2 else 0
        if fill and k >= 6:
            iv = [10, 12][k - 6] + 0
        x = synth(root + iv, S.d(2) * (0.55 if k % 2 else 0.75), 'saw', 0.8, cutoff=500, env_amt=5, fdecay=0.05, res=0.35,
                  a=0.002, d=0.12, s=0.5, r=0.03, sub=0.45 if k % 2 == 0 else 0.0, voices=2, detune=5)
        S.add('bass', x, S.t(bar, k * 2), 0, 1, 0.002)


FUNK = 'X.ox.oX.oXo.x.ox'   # X 和弦切音 / x 轻切 / o 闷音刮弦


def funk_bar(bar, root, kind, bus='gtr', pat=FUNK, base=58):
    ns = chord_notes(root, kind, inv_base=base)
    for i, ch in enumerate(pat):
        if ch == '.':
            continue
        up = i % 2 == 1
        at = S.t(bar, i)
        if ch == 'o':
            strum(S, bus, at, ns, S.d(0.6), 0.35, mute=0.97, bright=0.8, up=up, spread=0.004)
        else:
            strum(S, bus, at, ns, S.d(0.8 if ch == 'x' else 1.2), 0.85 if ch == 'X' else 0.6, mute=0.25, bright=0.8, up=up, spread=0.005, t60=1.5)


def str_bar(bar, root, kind, stab=True, sustain=False):
    ns = chord_notes(root, kind, inv_base=62)
    for m in ns:
        if sustain:
            S.add('str', synth(m, S.d(16) * 0.98, 'saw', 0.35, cutoff=2600, a=0.18, d=1, s=0.85, r=0.3, voices=4, detune=16), S.t(bar, 0))
        if stab:
            for s16 in (6, 14):
                S.add('str', synth(m + 12, S.d(1.2), 'saw', 0.4, cutoff=4500, env_amt=1, fdecay=0.08, a=0.003, d=0.1, s=0.6, r=0.06, voices=3, detune=14), S.t(bar, s16))


D_V = {'k': 'X...X...X...X...', 'c': '....X.......X...', 'h': 'x.o.x.o.x.o.x.o.', 'sh': 'xoxoxoxoxoxoxoxo'}
D_C = {'k': 'X...X...X...X...', 'c': '....X.......X...', 's': '....x.......x...', 'h': 'xx.xxx.xxx.xxx.x', 'o': '..X...X...X...X.'}
FILL = {'k': 'X...X...X...X...', 'c': '....X.......X...', 's': '..........xxXxXX', 'h': 'x.x.x.x.x.......'}

# 前奏：低通扫开的鼓 + 吉他
for b in range(2):
    funk_bar(b, 45 if b == 0 else 38, 'min7' if b == 0 else '7')
drums(S, kit, 0, {'k': 'X...X...X...X...', 'h': 'x.x.x.x.x.x.x.x.'})
bar = 2
LIGHT = {'k': 'X...X...X...X...', 'c': '....X.......X...', 'sh': 'xoxoxoxoxoxoxoxo'}


def verse(mode='full'):
    global bar
    for i in range(8):
        root, kind = V[i % 4]
        drums(S, kit, bar, FILL if i == 7 else (LIGHT if (mode == 'light' and i < 4) else D_V))
        if i == 0 and mode != 'light':
            drums(S, kit, bar, {'C': 'X...'})
        bass_bar(bar, root, fill=(i % 4 == 3))
        funk_bar(bar, root, kind)
        if i >= 4 or mode == 'inst':
            funk_bar(bar, root, kind, 'gtr2', 'x...x...x...x...', base=64)
        str_bar(bar, root, kind, stab=True)
        if mode != 'inst':
            line(S, 'bell', bar, seq(MV[i]), bell_fn, legato=0.9)
        bar += 1


def chorus(mode='full'):
    global bar
    mv = talk_fn_maker()
    for i in range(8):
        root, kind = C[i]
        drums(S, kit, bar, FILL if i == 7 else D_C)
        if i % 4 == 0:
            drums(S, kit, bar, {'C': 'X...'})
        bass_bar(bar, root, fill=(i % 2 == 1))
        funk_bar(bar, root, kind)
        funk_bar(bar, root, kind, 'gtr2', '..X...X...X...X.', base=64)
        str_bar(bar, root, kind, stab=False, sustain=True)
        if mode == 'inst':
            line(S, 'bell', bar, seq(MC[i]), bell_fn, legato=0.9)
        else:
            line(S, 'talk', bar, seq(MC[i]), mv, legato=0.93)
        bar += 1


PLAN = [('v', 'full'), ('c', 'full'), ('v', 'full'), ('c', 'full'), ('v', 'inst'), ('c', 'inst'), ('v', 'light'), ('c', 'full'),
        ('v', 'full'), ('c', 'full'), ('v', 'inst'), ('c', 'full'), ('v', 'light'), ('c', 'full')]
for what, mode in PLAN:
    print('%5.1fs %s %s' % (S.t(bar, 0), what, mode))
    (verse if what == 'v' else chorus)(mode)

for i in range(2):
    root, kind = V[i]
    drums(S, kit, bar, D_V if i == 0 else FILL)
    if i == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, root)
    funk_bar(bar, root, kind)
    str_bar(bar, root, kind)
    line(S, 'bell', bar, seq(MV[4 + i]), bell_fn, legato=0.9)
    bar += 1
drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 'c': 'X...'})
S.add('bass', synth(31, 1.6, 'saw', 0.8, cutoff=500, env_amt=4, fdecay=0.08, res=0.3, a=0.002, d=0.4, s=0.6, r=0.4, sub=0.5, voices=2, detune=5), S.t(bar, 0))
strum(S, 'gtr', S.t(bar, 0), chord_notes(43, 'maj7', 58), 2.0, 0.9, mute=0.0, bright=0.8, t60=3)
str_bar(bar, 43, 'maj7', stab=False, sustain=True)
line(S, 'bell', bar, seq('D6:2 G6:8'), bell_fn)

returns = {'room': (make_ir(0.45, 0.006, 7000), 0.45, None), 'plate': (make_ir(1.6, 0.02, 9500, seed=5), 0.4, None)}
mix = S.render(returns, master(1.2, 2.0))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/03_bubblegum_disco.mp3')
print('done', mix.shape[1] / SR)

