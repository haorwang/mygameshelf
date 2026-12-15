# 新歌 8「周末飞车」E 大调 138 BPM，约 4 分钟：新浪潮强力流行。和声效果的清脆吉他分解、双轨失真吉他、八度合成器主题、拍手。
import sys
from arrange import *

S = Song(138, 141)
spb = S.spb
kit = Kit(kick_tone=1.12, kick_len=0.36, snare_tone=205, snare_len=0.28, snappy=1.05)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(38), pb.Compressor(-12, 3, 5, 80)]), {'room': 0.06}, target=-16)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90)]), {'gate': 0.45, 'room': 0.12}, target=-17)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(550)]), {'room': 0.12}, target=-24.5)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-26.5)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-18, 4, 4, 90), pb.Distortion(5), pb.LowpassFilter(3000)]), duck=0.2, target=-17)
S.bus('jangle', pb.Pedalboard([pb.HighpassFilter(200), pb.Compressor(-22, 4, 2, 80), pb.PeakFilter(3000, 3, 1), pb.Chorus(1.1, 0.35, 7, 0, 0.5)]),
      {'plate': 0.2}, width=1.8, target=-20)
S.bus('gtrL', guitar_amp(17, 4800, -8), {'room': 0.1}, post=pan_post(-0.85), target=-21)
S.bus('gtrR', guitar_amp(17, 4500, -8), {'room': 0.1}, post=pan_post(0.85), target=-21)
S.bus('hook', pb.Pedalboard([pb.Delay(spb * 0.75, 0.3, 0.22), pb.Chorus(0.6, 0.2, 7, 0, 0.3)]), {'plate': 0.22}, target=-16)
S.bus('solo', guitar_amp(24, 5000, -8), {'plate': 0.3}, post=pan_post(0.1), target=-18)
S.bus('pad', pb.Pedalboard([pb.Chorus(0.45, 0.35, 9, 0.0, 0.5), pb.HighpassFilter(220)]), {'plate': 0.3}, duck=0.4, width=1.5, target=-24)

D = dict(
    key=4, seed=67, solo_lo=64, solo_hi=88, solo_start=76,
    V=[(40, 'maj'), (47, 'maj'), (37, 'min'), (45, 'maj')],
    P=[(42, 'min'), (45, 'maj'), (47, 'maj'), (47, 'sus4')],
    C=[(45, 'maj'), (47, 'maj'), (44, 'min'), (37, 'min'), (45, 'maj'), (47, 'maj'), (40, 'maj'), (40, 'maj')],
    B=[(37, 'min'), (45, 'maj'), (40, 'maj'), (47, 'maj')],
    MV=['G#5:2 B5:2 G#5:2 E5:2 F#5:3 G#5:1 B5:4', 'F#5:2 D#5:2 B4:4 D#5:2 F#5:2 B5:4',
        'G#5:2 E5:2 C#5:4 E5:2 G#5:2 C#6:4', 'B5:2 A5:2 G#5:2 E5:2 F#5:8'],
    MV2=['B5:2 E6:2 B5:2 G#5:2 A5:3 B5:1 G#5:4', 'F#5:2 B5:2 D#6:4 C#6:2 B5:2 F#5:4',
         'E5:2 G#5:2 C#6:4 B5:2 G#5:2 E5:4', 'C#5:2 E5:2 A5:2 G#5:2 F#5:4 D#5:4',
         'G#5:2 B5:2 G#5:2 E5:2 F#5:3 G#5:1 B5:4', 'F#5:2 D#5:2 B4:4 D#5:2 F#5:2 B5:4',
         'G#5:2 E5:2 C#5:4 E5:2 G#5:2 C#6:4', 'B5:2 A5:2 G#5:2 E5:2 F#5:8'],
    MP=['A5:4 F#5:4 C#5:4 F#5:4', 'C#6:4 A5:4 E5:4 A5:4', 'D#6:4 B5:4 F#5:4 B5:4', 'D#6:2 E6:2 F#6:4 D#6:4 B5:4'],
    MC=['C#6:4 B5:2 A5:2 E6:4 C#6:4', 'D#6:4 C#6:2 B5:2 F#6:4 D#6:4', 'B5:2 B5:2 D#6:2 B5:2 G#5:4 B5:4', 'C#6:6 B5:2 G#5:4 E5:4',
        'A5:2 C#6:2 E6:2 C#6:2 A5:4 C#6:4', 'B5:2 D#6:2 F#6:2 D#6:2 B5:4 F#6:4', 'E6:8 D#6:2 B5:2 G#5:2 B5:2', 'E6:12 -:4'],
    MB=['E5:4 G#5:4 C#6:8', 'C#6:4 B5:4 A5:8', 'G#5:4 B5:4 E6:8', 'D#6:8 B5:4 F#5:4',
        'G#5:4 C#6:4 E6:8', 'E6:4 C#6:4 A5:8', 'B5:4 E6:4 G#6:8', 'F#6:8 D#6:4 B5:4'],
    HOOK=['B4:2 E5:2 G#5:2 E5:2 F#5:2 E5:2 B4:4', 'D#5:2 F#5:2 B5:2 F#5:2 D#5:2 C#5:2 B4:4',
          'E5:2 G#5:2 C#6:2 G#5:2 E5:2 D#5:2 C#5:4', 'C#5:2 E5:2 A5:2 G#5:2 F#5:4 B4:4'],
)

D_V = {'k': 'X.......X.X.....', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.'}
D_C = {'k': 'X...X...X...X...', 's': '....X.......X...', 'c': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.', 'o': '..............X.'}
D_HALF = {'k': 'X.........X.....', 's': '........X.......', 'h': 'x...x...x...x...'}
FILL = {'k': 'X.......X.......', 's': '....X...XxXxXXXX', 'h': 'x.x.x.x.........'}
FILL_T = {'k': 'X.......X.......', 's': '....X...........', 't1': '........X.X.....', 't2': '..........X.X...', 't3': '............X.XX'}
CR = {'C': 'X...'}


def low(r):
    return 33 + (r - 33) % 12


class Band:
    def bass(self, bar, root, style='8'):
        r = low(root)
        if style == 'hold':
            S.add('bass', pluck_bass(r, S.d(14), 0.85, 0.4, 0), S.t(bar, 0))
            return
        for k in range(8):
            iv = 12 if (style == 'oct' and k % 2) else 0
            S.add('bass', pluck_bass(r + iv, S.d(2) * 0.85, 0.9 if k % 2 == 0 else 0.75, bright=0.5, mute=0.2), S.t(bar, k * 2), 0, 1, 0.002)

    def jangle(self, bar, root, kind, vel=0.7):
        ns = chord_notes(root, kind, inv_base=59)
        ns = ns + [ns[0] + 12, ns[1] + 12]
        order = [0, 2, 1, 3, 2, 4, 3, 1]
        for k in range(8):
            m = ns[order[k] % len(ns)]
            S.add('jangle', pluck_string(m, S.d(4), vel, bright=0.85, mute=0.0, t60=2.2, pickpos=0.1), S.t(bar, k * 2), 0, 1, 0.003)

    def gtr(self, bar, root, kind, style='8'):
        r = 40 + (root - 40) % 12
        pc = [r, r + 7, r + 12]
        for side in ('gtrL', 'gtrR'):
            if style == 'ring':
                strum(S, side, S.t(bar, 0) + RNG.normal(0, 0.004), pc, S.d(15), 0.9, bright=0.6, t60=4)
            else:
                for k in range(8):
                    strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.004), pc, S.d(1.9), 0.85 if k % 2 == 0 else 0.72, mute=0.3 if style == '8' else 0.7, bright=0.58)

    def pad(self, bar, root, kind, vel=0.35):
        for m in chord_notes(root, kind, inv_base=56):
            S.add('pad', synth(m, S.d(16) * 0.98, 'saw', vel, cutoff=2200, a=0.2, d=1, s=0.85, r=0.4, voices=4, detune=14), S.t(bar, 0))

    def hook(self, bar, mel, legato=0.9, octave=True):
        def f(m, d, a, pm):
            g = (pm - m) if pm is not None and abs(pm - m) <= 5 else None
            x = synth(m, d, 'pulse', 0.45, cutoff=2600, env_amt=1.5, fdecay=0.12, pw=0.3, a=0.004, d=0.25, s=0.75, r=0.1, voices=2, detune=8, vibrato=0.15, glide_from=g)
            if octave:
                x = mixa(x, synth(m + 12, d, 'saw', 0.22, cutoff=3500, env_amt=1, fdecay=0.1, a=0.004, d=0.25, s=0.7, r=0.1, vibrato=0.15, glide_from=g))
            return x
        line(S, 'hook', bar, mel, f, legato=legato)

    def bar(self, sec, i, n, bar, chord, mel, k):
        root, kind = chord
        last = i == n - 1
        if sec == 'intro':
            self.jangle(bar, root, kind)
            if i < 4:
                drums(S, kit, bar, {'k': 'X...X...X...X...'} if i < 3 else FILL_T)
            else:
                drums(S, kit, bar, D_V if i < 7 else FILL)
                if i == 4:
                    drums(S, kit, bar, CR)
                self.bass(bar, root)
                self.gtr(bar, root, kind, 'mute')
                self.hook(bar, seq(D['HOOK'][i % 4]))
        elif sec in ('verse', 'verse2', 'outro'):
            drums(S, kit, bar, FILL if last and sec != 'outro' else D_V)
            if i % 8 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root)
            self.jangle(bar, root, kind, 0.6)
            if sec != 'verse' or i >= 8:
                self.gtr(bar, root, kind, 'mute')
            if sec == 'outro':
                self.hook(bar, tr(seq(D['HOOK'][i % 4]), k))
            else:
                self.hook(bar, mel, octave=(sec == 'verse2'))
        elif sec == 'pre':
            drums(S, kit, bar, [D_V, D_V, {'k': 'X...X...X...X...', 's': 'x.x.x.x.x.x.x.x.'}, {'k': 'X...X...X...X...', 's': 'xxxxxxxxXxXxXXXX'}][i])
            self.bass(bar, root, 'oct')
            self.gtr(bar, root, kind, 'ring')
            self.pad(bar, root, kind, 0.35)
            self.hook(bar, mel)
        elif sec == 'chorus':
            drums(S, kit, bar, FILL_T if last and k == 0 else D_C)
            if i % 4 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root, 'oct' if i % 2 else '8')
            self.gtr(bar, root, kind)
            self.jangle(bar, root, kind, 0.55)
            self.pad(bar, root, kind, 0.4)
            self.hook(bar, mel, 0.95)
        elif sec == 'inst':
            drums(S, kit, bar, D_C if not last else FILL_T)
            if i % 4 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root, 'oct')
            self.gtr(bar, root, kind, '8' if i % 2 == 0 else 'mute')
            self.jangle(bar, root, kind, 0.55)
            self.hook(bar, mel if mel else seq(D['HOOK'][i % 4]))
        elif sec == 'bridge':
            drums(S, kit, bar, D_HALF if not last else FILL_T)
            self.bass(bar, root, 'hold')
            self.jangle(bar, root, kind, 0.65)
            self.pad(bar, root, kind, 0.45)
            self.hook(bar, mel, 0.97, octave=(i >= 4))
        elif sec == 'solo':
            drums(S, kit, bar, D_C if not last else FILL)
            if i % 4 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root)
            self.gtr(bar, root, kind, 'mute')
            self.jangle(bar, root, kind, 0.45)
            line(S, 'solo', bar, mel, lambda m, d, a, pm: mixa(pluck_string(m, d, 0.9, 0.7, 0, 4.0, 0.12), 0.4 * pluck_string(m, d, 0.5, 0.6, 0, 4.0, 0.2)), legato=0.98, jitter=0.004)
        elif sec == 'break':
            drums(S, kit, bar, {'k': 'X...X...X...X...'} if i < 4 else ({'k': 'X...X...X...X...', 'c': '....X.......X...'} if i < 7 else FILL_T))
            self.jangle(bar, root, kind, 0.7)
            self.pad(bar, root, kind, 0.3)
            if i >= 4:
                self.bass(bar, root)


band = Band()
plan = [('intro', 8, 0), ('verse', 16, 0), ('pre', 4, 0), ('chorus', 8, 0), ('inst', 8, 0), ('verse2', 16, 0), ('pre', 4, 0),
        ('chorus', 8, 0), ('bridge', 8, 0), ('solo', 16, 0), ('break', 8, 0), ('chorus', 8, 2), ('chorus', 8, 2), ('inst', 8, 2), ('outro', 8, 2)]
bar = run_plan(S, band, D, plan)
drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 's': 'X...'})
S.add('bass', pluck_bass(42, 2.4, 0.9), S.t(bar, 0))
band.gtr(bar, 42, 'maj', 'ring')
band.pad(bar, 42, 'maj', 0.45)
band.hook(bar, seq('F#5:2 A#5:2 C#6:2 F#6:10'))
print('bars', bar + 1, 'of', S.bars)

returns = {'room': (make_ir(0.5, 0.006, 6500), 0.5, None), 'plate': (make_ir(1.7, 0.02, 9000, seed=5), 0.42, None),
           'gate': (make_ir(0.3, 0.005, 9000, gate=0.2, seed=9), 0.6, None)}
mix = S.render(returns, master(1.15, 1.8))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/08_weekend_ride.mp3')
print('done', mix.shape[1] / SR)
