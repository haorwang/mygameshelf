# 样曲 5「霓虹球鞋」降 B 大调 100 BPM：合成器流行 + 放克律动，“对讲盒”人声感主奏、门限大鼓、和声效果干净吉他琶音、Juno 式铺底
import sys
from parts import *

S = Song(100, 21, swing=0.1)
spb = S.spb
kit = Kit(kick_tone=1.05, kick_len=0.45, snare_tone=185, snare_len=0.3, snappy=1.0)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(36), pb.Compressor(-12, 3, 5, 80)]), {'room': 0.05}, target=-16)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90)]), {'gate': 0.6, 'room': 0.1}, target=-17)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.1}, target=-24.5)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-27)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-18, 4, 4, 90), pb.LowpassFilter(4500)]), duck=0.3, target=-16.5)
S.bus('gtr', clean_amp(-4, 7000), {'plate': 0.2}, post=pan_post(0.5), target=-21.5)
S.bus('pad', pb.Pedalboard([pb.Chorus(0.45, 0.4, 9, 0.0, 0.6), pb.HighpassFilter(200)]), {'plate': 0.35}, duck=0.45, width=1.5, target=-22.5)
S.bus('arp', pb.Pedalboard([pb.HighpassFilter(350), pb.Delay(spb * 0.75, 0.4, 0.35)]), {'plate': 0.2}, duck=0.25, width=1.7, target=-23)
S.bus('talk', pb.Pedalboard([pb.Compressor(-18, 3, 5, 80), pb.Delay(spb * 0.5, 0.25, 0.2), pb.Chorus(0.4, 0.15, 7, 0, 0.25)]), {'plate': 0.25}, target=-15.5)
S.bus('lead', pb.Pedalboard([pb.Delay(spb * 0.75, 0.3, 0.25)]), {'plate': 0.3}, width=1.2, target=-20)

A = [(39, 'maj7'), (41, 'maj'), (38, 'min7'), (43, 'min7')]
B = [(36, 'min7'), (41, 'maj'), (34, 'maj'), (43, 'min7'), (36, 'min7'), (41, 'maj'), (34, 'sus4'), (34, 'maj')]
MA = ['G5:2 Bb5:2 -:2 G5:2 F5:2 D5:2 Eb5:2 F5:2',
      'A5:4 -:2 F5:1 G5:1 A5:2 C6:2 A5:4',
      'F5:2 D5:2 A4:2 D5:2 F5:3 G5:1 F5:4',
      'G5:6 A5:2 Bb5:4 -:4',
      'G5:2 Bb5:2 -:2 G5:2 Bb5:2 D6:2 C6:2 Bb5:2',
      'C6:4 -:2 A5:1 Bb5:1 C6:2 F6:2 Eb6:4',
      'D6:2 C6:2 A5:2 F5:2 A5:2 C6:2 D6:4',
      'Bb5:3 A5:1 G5:2 F5:2 G5:8']
MB = ['Eb6:4 D6:2 C6:2 G5:4 Bb5:2 C6:2',
      'C6:4 A5:2 F5:2 C6:4 D6:2 Eb6:2',
      'D6:6 C6:2 Bb5:4 F5:4',
      'G5:2 Bb5:2 D6:2 F6:2 D6:4 C6:2 Bb5:2',
      'Eb6:4 D6:2 C6:2 G6:4 F6:2 Eb6:2',
      'F6:4 Eb6:2 D6:2 C6:2 A5:2 C6:4',
      'D6:8 C6:2 Bb5:2 C6:2 D6:2',
      'Bb5:12 -:4']
VOW = ['ua', 'oe', 'ua', 'ia', 'ua', 'oa']


def talk_maker(octave=0):
    k = [0]

    def f(m, dur, acc, pm):
        k[0] += 1
        v = VOW[k[0] % len(VOW)]
        g = (pm - m) if pm is not None and abs(pm - m) <= 7 else None
        return talk(m - 12 + octave, dur, 0.6, v[0], v[1], move=min(0.14, dur * 0.5), glide_from=g, vibrato=0.25)
    return f


def lead_fn(m, dur, acc, pm):
    g = (pm - m) if pm is not None and abs(pm - m) <= 7 else None
    return synth(m, dur, 'saw', 0.5, cutoff=3000, env_amt=1.0, fdecay=0.2, res=0.2, a=0.01, d=0.3, s=0.75, r=0.15,
                 voices=3, detune=10, vibrato=0.15, glide_from=g)


SLAP = [(0, 0, 2), (3, 0, 1), (6, 12, 1), (7, 0, 2), (10, 0, 1), (11, 12, 1), (12, 10, 2), (14, 12, 2)]


def bass_bar(bar, root):
    for s16, iv, l in SLAP:
        x = synth(root + iv, S.d(l) * 0.8, 'saw', 0.85 if s16 in (0, 7) else 0.7, cutoff=450, env_amt=7, fdecay=0.045, res=0.4,
                  a=0.002, d=0.12, s=0.55, r=0.03, sub=0.4 if iv == 0 else 0.0, voices=2, detune=5)
        S.add('bass', x, S.t(bar, s16), 0, 1, 0.002)


def gtr_bar(bar, root, kind):
    ns = chord_notes(root, kind, inv_base=60)
    ns = ns + [ns[0] + 12]
    order = [0, 2, 1, 3, 2, 4 % len(ns), 3, 1]
    for k in range(8):
        m = ns[order[k] % len(ns)]
        S.add('gtr', pluck_string(m, S.d(3.5), 0.75, bright=0.75, mute=0.1, t60=2.0), S.t(bar, k * 2), 0, 1, 0.003)


def pad_bar(bar, root, kind, vel=0.35):
    for m in chord_notes(root, kind, inv_base=55):
        S.add('pad', synth(m, S.d(16) * 0.98, 'saw', vel, cutoff=2000, a=0.3, d=1, s=0.85, r=0.5, voices=4, detune=15), S.t(bar, 0))
        S.add('pad', synth(m + 12, S.d(16) * 0.98, 'pulse', vel * 0.3, cutoff=2600, pw=0.35, a=0.3, d=1, s=0.85, r=0.5), S.t(bar, 0))


def arp_bar(bar, root, kind):
    ns = chord_notes(root + 24, kind)
    ns = ns + [n + 12 for n in ns]
    order = [0, 2, 4, 2, 1, 3, 5, 3] * 2
    for k in range(16):
        m = ns[order[k] % len(ns)]
        S.add('arp', synth(m, S.d(1) * 0.6, 'saw', 0.5, cutoff=1600, env_amt=3, fdecay=0.04, res=0.3, a=0.002, d=0.1, s=0.2, r=0.05), S.t(bar, k))


D_A = {'k': 'X.....X...X..x..', 's': '....X.......X...', 'h': 'x.xxx.xxx.xxx.xx'}
D_B = {'k': 'X.....X...X..x..', 's': '....X.......X...', 'h': 'xxxxxxxxxxxxxxxx', 'o': '......X.......X.'}
FILL_T = {'k': 'X.....X.........', 's': '....X...........', 't1': '........X.X.....', 't2': '..........X.X...', 't3': '............X.XX'}

for b in range(2):
    root, kind = A[b]
    pad_bar(b, root, kind, 0.3)
    arp_bar(b, root, kind)
drums(S, kit, 1, FILL_T)
nz = noise(sec(S.d(32)))
S.add('pad', k_svf(nz, np.geomspace(200, 7000, len(nz)), 0.6, 1) * np.linspace(0, 1, len(nz)) ** 2 * 0.15, 0)
bar = 2
ta = talk_maker()
for i in range(8):
    root, kind = A[i % 4]
    drums(S, kit, bar, FILL_T if i == 7 else D_A)
    if i == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, root)
    gtr_bar(bar, root, kind)
    pad_bar(bar, root, kind, 0.25)
    line(S, 'talk', bar, seq(MA[i]), ta, legato=0.93)
    bar += 1
tb = talk_maker()
for i in range(8):
    root, kind = B[i]
    drums(S, kit, bar, FILL_T if i == 7 else D_B)
    if i % 4 == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, root)
    gtr_bar(bar, root, kind)
    pad_bar(bar, root, kind, 0.4)
    arp_bar(bar, root, kind)
    line(S, 'talk', bar, seq(MB[i]), tb, legato=0.95)
    line(S, 'lead', bar, seq(MB[i]), lead_fn, legato=0.95)
    bar += 1
for i in range(2):
    root, kind = A[i]
    drums(S, kit, bar, D_A)
    if i == 0:
        drums(S, kit, bar, {'C': 'X...'})
    bass_bar(bar, root)
    gtr_bar(bar, root, kind)
    pad_bar(bar, root, kind, 0.3)
    line(S, 'talk', bar, seq(MA[4 + i]), ta, legato=0.93)
    bar += 1
drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 's': 'X...'})
S.add('bass', synth(34, 2.0, 'saw', 0.8, cutoff=450, env_amt=4, fdecay=0.1, res=0.3, a=0.002, d=0.5, s=0.6, r=0.5, sub=0.5, voices=2, detune=5), S.t(bar, 0))
pad_bar(bar, 34, 'maj7', 0.4)
line(S, 'talk', bar, seq('F5:2 Bb5:10'), talk_maker())
S.add('gtr', pluck_string(58, 2.5, 0.8, 0.75, 0, 3), S.t(bar, 0))

returns = {'room': (make_ir(0.5, 0.006, 6500), 0.5, None),
           'plate': (make_ir(1.9, 0.025, 9000, seed=5), 0.45, None),
           'gate': (make_ir(0.35, 0.004, 9000, gate=0.26, seed=9), 0.75, None)}
mix = S.render(returns, master(1.2, 1.8))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'out/05_neon_sneakers.mp3')
print('done', mix.shape[1] / SR)
