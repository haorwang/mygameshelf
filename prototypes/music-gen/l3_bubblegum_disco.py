# 长版 3「泡泡糖迪斯科」G 大调 116 BPM，约 4 分钟。最后两遍副歌升全音到 A。
import sys
from arrange import *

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
S.bus('lead', pb.Pedalboard([pb.Delay(spb * 0.75, 0.3, 0.25), pb.Chorus(0.5, 0.2, 7, 0, 0.3)]), {'plate': 0.25}, target=-17)

V = [(45, 'min7'), (38, '7'), (43, 'maj7'), (40, 'min7')]
C = [(48, 'maj7'), (38, '7'), (47, 'min7'), (40, 'min7'), (48, 'maj7'), (38, '7'), (43, 'maj'), (43, 'maj')]
BR = [(48, 'maj7'), (47, 'min7'), (45, 'min7'), (38, '7')] * 2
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
MB = ['E5:4 G5:4 B5:4 G5:4',
      'F#5:6 D5:2 B4:8',
      'C5:4 E5:4 A5:4 G5:2 E5:2',
      'F#5:12 -:4',
      'G5:4 B5:4 E6:4 D6:4',
      'D6:6 B5:2 F#5:8',
      'E5:4 A5:4 C6:4 B5:2 A5:2',
      'A5:8 -:4 D5:2 E5:2']
VOW = ['ua', 'oa', 'ue', 'oa']


def bell_fn(m, dur, acc, pm):
    return mixa(fm_bell(m, dur, 0.5, ratio=2.0, index=1.8, decay=0.35), 0.3 * fm_bell(m + 12, dur, 0.5, ratio=3.5, index=1.2, decay=0.18))


def talk_maker():
    k = [0]

    def f(m, dur, acc, pm):
        k[0] += 1
        v = VOW[k[0] % 4]
        g = (pm - m) if pm is not None and abs(pm - m) <= 7 else None
        return talk(m, dur, 0.6, v[0], v[1], move=min(0.15, dur * 0.5), glide_from=g, vibrato=0.22)
    return f


def lead_fn(m, dur, acc, pm):
    g = (pm - m) if pm is not None and abs(pm - m) <= 5 else None
    return synth(m, dur, 'pulse', 0.5, cutoff=2800, env_amt=1.5, fdecay=0.15, res=0.25, pw=0.4, a=0.004, d=0.25, s=0.7, r=0.1,
                 voices=2, detune=8, vibrato=0.2, glide_from=g)


def bass_bar(bar, root, fill=False, hold=False):
    if hold:
        S.add('bass', synth(root, S.d(15), 'saw', 0.6, cutoff=350, a=0.01, d=1, s=0.7, r=0.2, sub=0.5, voices=2, detune=5), S.t(bar, 0))
        return
    for k in range(8):
        iv = 12 if k % 2 else 0
        if fill and k >= 6:
            iv = [10, 12][k - 6]
        x = synth(root + iv, S.d(2) * (0.55 if k % 2 else 0.75), 'saw', 0.8, cutoff=500, env_amt=5, fdecay=0.05, res=0.35,
                  a=0.002, d=0.12, s=0.5, r=0.03, sub=0.45 if k % 2 == 0 else 0.0, voices=2, detune=5)
        S.add('bass', x, S.t(bar, k * 2), 0, 1, 0.002)


FUNK = 'X.ox.oX.oXo.x.ox'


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


def str_bar(bar, root, kind, stab=True, sustain=False, vel=0.35):
    ns = chord_notes(root, kind, inv_base=62)
    for m in ns:
        if sustain:
            S.add('str', synth(m, S.d(16) * 0.98, 'saw', vel, cutoff=2600, a=0.18, d=1, s=0.85, r=0.3, voices=4, detune=16), S.t(bar, 0))
        if stab:
            for s16 in (6, 14):
                S.add('str', synth(m + 12, S.d(1.2), 'saw', 0.4, cutoff=4500, env_amt=1, fdecay=0.08, a=0.003, d=0.1, s=0.6, r=0.06, voices=3, detune=14), S.t(bar, s16))


def hook_bar(bar, root, kind, k=0):
    ns = chord_notes(root + k, kind, inv_base=72)
    pat = [0, 1, 2, 3 % len(ns), 2, 1, 3 % len(ns), 2]
    notes = [(j * 2, ns[p] if p < len(ns) else ns[-1], 2 if j % 4 != 3 else 2, False) for j, p in enumerate(pat)]
    line(S, 'bell', bar, notes, bell_fn, legato=0.8)


D_V = {'k': 'X...X...X...X...', 'c': '....X.......X...', 'h': 'x.o.x.o.x.o.x.o.', 'sh': 'xoxoxoxoxoxoxoxo'}
D_C = {'k': 'X...X...X...X...', 'c': '....X.......X...', 's': '....x.......x...', 'h': 'xx.xxx.xxx.xxx.x', 'o': '..X...X...X...X.'}
D_BR = {'k': 'X.........X.....', 'c': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.'}
FILL = {'k': 'X...X...X...X...', 'c': '....X.......X...', 's': '..........xxXxXX', 'h': 'x.x.x.x.x.......'}
BUILD = {'k': 'X...X...X...X...', 's': 'x.x.x.x.xxxxXXXX', 'c': '....X.......X...'}
CR = {'C': 'X...'}

T = Timeline(S)
bar = 0


def sec_intro():
    global bar
    T.mark('前奏', bar)
    for i in range(8):
        root, kind = V[i % 4]
        funk_bar(bar, root, kind)
        if i < 4:
            drums(S, kit, bar, {'k': 'X...X...X...X...', 'h': 'x.x.x.x.x.x.x.x.'} if i < 3 else FILL)
        else:
            drums(S, kit, bar, D_V if i < 7 else FILL)
            if i == 4:
                drums(S, kit, bar, CR)
            bass_bar(bar, root, fill=(i == 7))
            hook_bar(bar, root, kind)
        bar += 1


def sec_verse(n=16):
    global bar
    T.mark('主歌', bar)
    for i in range(n):
        root, kind = V[i % 4]
        drums(S, kit, bar, FILL if i == n - 1 else D_V)
        if i % 8 == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, root, fill=(i % 4 == 3))
        funk_bar(bar, root, kind)
        if i >= 4:
            funk_bar(bar, root, kind, 'gtr2', 'x...x...x...x...', base=64)
        str_bar(bar, root, kind, stab=True)
        line(S, 'bell', bar, seq(MV[i % 8]), bell_fn, legato=0.9)
        bar += 1


def sec_chorus(k=0, last=False):
    global bar
    T.mark('副歌' + (' (升调)' if k else ''), bar)
    mv = talk_maker()
    for i in range(8):
        root, kind = C[i]
        drums(S, kit, bar, D_C if (i != 7 or last) else FILL)
        if i % 4 == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, root + k, fill=(i % 2 == 1))
        funk_bar(bar, root + k, kind)
        funk_bar(bar, root + k, kind, 'gtr2', '..X...X...X...X.', base=64)
        str_bar(bar, root + k, kind, stab=False, sustain=True)
        line(S, 'talk', bar, tr(seq(MC[i]), k), mv, legato=0.93)
        if k:
            line(S, 'bell', bar, tr(seq(MC[i]), k), bell_fn, legato=0.9)
        bar += 1


def sec_inst():
    global bar
    T.mark('间奏（铃声主题）', bar)
    for i in range(8):
        root, kind = V[i % 4]
        drums(S, kit, bar, D_C if i < 7 else FILL)
        if i == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, root, fill=(i % 4 == 3))
        funk_bar(bar, root, kind)
        str_bar(bar, root, kind, stab=True)
        hook_bar(bar, root, kind)
        bar += 1


def sec_bridge():
    global bar
    T.mark('桥段', bar)
    mv = talk_maker()
    for i in range(8):
        root, kind = BR[i]
        drums(S, kit, bar, D_BR if i < 7 else BUILD)
        bass_bar(bar, root, hold=(i < 4))
        if i >= 4:
            funk_bar(bar, root, kind)
        str_bar(bar, root, kind, stab=False, sustain=True, vel=0.45)
        line(S, 'talk', bar, seq(MB[i]), mv, legato=0.95)
        bar += 1


def sec_solo(n=8):
    global bar
    T.mark('合成器独奏', bar)
    prog = [(r, k) for r, k in C]
    phr = improvise(prog * 2, 7, seed=23, lo=67, hi=88, start=79)
    for i in range(n):
        root, kind = C[i % 8]
        drums(S, kit, bar, D_C if i != n - 1 else FILL)
        if i % 4 == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, root, fill=(i % 2 == 1))
        funk_bar(bar, root, kind)
        str_bar(bar, root, kind, stab=True)
        line(S, 'lead', bar, phr[i], lead_fn, legato=0.9, jitter=0.003)
        bar += 1


def sec_breakdown():
    global bar
    T.mark('静下来（鼓 + 吉他）', bar)
    for i in range(4):
        root, kind = V[i]
        drums(S, kit, bar, [{'k': 'X...X...X...X...'}, {'k': 'X...X...X...X...', 'c': '....X.......X...'},
                            {'k': 'X...X...X...X...', 'c': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.'}, BUILD][i])
        funk_bar(bar, root, kind)
        if i >= 2:
            bass_bar(bar, root)
        bar += 1


def sec_outro():
    global bar
    T.mark('尾奏', bar)
    k = 2
    for i in range(8):
        root, kind = V[i % 4]
        drums(S, kit, bar, D_V if i < 7 else FILL)
        if i == 0:
            drums(S, kit, bar, CR)
        bass_bar(bar, root + k, fill=(i % 4 == 3))
        funk_bar(bar, root + k, kind)
        str_bar(bar, root + k, kind, stab=True)
        line(S, 'bell', bar, tr(seq(MV[i]), k), bell_fn, legato=0.9)
        bar += 1
    drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 'c': 'X...'})
    S.add('bass', synth(33, 1.6, 'saw', 0.8, cutoff=500, env_amt=4, fdecay=0.08, res=0.3, a=0.002, d=0.4, s=0.6, r=0.4, sub=0.5, voices=2, detune=5), S.t(bar, 0))
    strum(S, 'gtr', S.t(bar, 0), chord_notes(45, 'maj7', 58), 2.0, 0.9, mute=0.0, bright=0.8, t60=3)
    str_bar(bar, 45, 'maj7', stab=False, sustain=True)
    line(S, 'bell', bar, seq('E6:2 A6:8'), bell_fn)
    bar += 1


sec_intro()
sec_verse(16)
sec_chorus()
sec_inst()
sec_verse(16)
sec_chorus()
sec_bridge()
sec_solo(16)
sec_breakdown()
sec_chorus(2)
sec_chorus(2, last=True)
sec_outro()
T.show()
print('bars used', bar, 'of', S.bars)

returns = {'room': (make_ir(0.45, 0.006, 7000), 0.45, None), 'plate': (make_ir(1.6, 0.02, 9500, seed=5), 0.4, None)}
mix = S.render(returns, master(1.2, 2.0))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/03_bubblegum_disco.mp3')
print('done', mix.shape[1] / SR)
