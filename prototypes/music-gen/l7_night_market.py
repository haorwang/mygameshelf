# 新歌 7「夜市霓虹」D 大调 108 BPM，约 4 分钟：80 年代都市流行。FM 电钢琴、拍弦贝斯、干净切音吉他、铜管短音、软方波主奏，电钢琴独奏。
import sys
from arrange import *

S = Song(108, 116, swing=0.06)
spb = S.spb
kit = Kit(kick_tone=1.08, kick_len=0.38, snare_tone=200, snare_len=0.26, snappy=0.95)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(38), pb.Compressor(-12, 3, 5, 80)]), {'room': 0.05}, target=-16.5)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90)]), {'plate': 0.18, 'room': 0.1}, target=-17.5)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.1}, target=-24)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-27)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-20, 4, 3, 80), pb.PeakFilter(1800, 3, 1.0), pb.LowpassFilter(5000)]), duck=0.25, target=-16.5)
S.bus('ep', pb.Pedalboard([pb.HighpassFilter(150), pb.Chorus(0.9, 0.25, 7, 0, 0.4), pb.Compressor(-20, 2.5, 10, 100)]), {'plate': 0.2}, width=1.6, duck=0.2, target=-20.5)
S.bus('gtr', clean_amp(-4, 7500), {'room': 0.15}, post=pan_post(0.6), target=-21.5)
S.bus('brass', pb.Pedalboard([pb.HighpassFilter(200), pb.Chorus(0.6, 0.2, 7, 0, 0.3)]), {'plate': 0.25}, width=1.4, target=-21)
S.bus('str', pb.Pedalboard([pb.Chorus(0.5, 0.35, 9, 0.0, 0.6), pb.HighpassFilter(250)]), {'plate': 0.35}, duck=0.35, width=1.5, target=-24)
S.bus('lead', pb.Pedalboard([pb.Delay(spb * 0.75, 0.28, 0.22), pb.Chorus(0.5, 0.15, 7, 0, 0.25)]), {'plate': 0.25}, target=-16)
S.bus('epsolo', pb.Pedalboard([pb.Chorus(0.9, 0.25, 7, 0, 0.35), pb.Delay(spb * 0.5, 0.2, 0.15)]), {'plate': 0.25}, post=pan_post(-0.1), target=-17)

D = dict(
    key=2, seed=53, solo_lo=66, solo_hi=86, solo_start=76,
    V=[(43, 'maj7'), (42, 'min7'), (40, 'min7'), (45, '7')],
    P=[(47, 'min7'), (45, 'maj'), (43, 'maj7'), (45, '7')],
    C=[(43, 'maj7'), (45, 'maj'), (42, 'min7'), (47, 'min7'), (40, 'min7'), (45, '7'), (38, 'maj7'), (38, '7')],
    B=[(47, 'min7'), (40, '7'), (43, 'maj7'), (45, 'maj')],
    MV=['B5:2 A5:2 F#5:2 D5:2 E5:3 F#5:1 A5:4', 'A5:2 C#6:2 E6:2 C#6:2 B5:4 A5:4',
        'G5:2 B5:2 D6:2 B5:2 A5:3 G5:1 E5:4', 'C#5:2 E5:2 G5:2 A5:2 B5:4 C#6:4'],
    MV2=['D6:2 C#6:2 B5:2 A5:2 F#5:4 A5:4', 'E6:3 C#6:1 A5:4 -:2 F#5:2 A5:4',
         'B5:2 A5:2 G5:2 E5:2 G5:4 B5:4', 'A5:6 G5:2 E5:4 C#5:4',
         'B5:2 A5:2 F#5:2 D5:2 E5:3 F#5:1 A5:4', 'A5:2 C#6:2 E6:2 C#6:2 B5:4 A5:4',
         'G5:2 B5:2 D6:2 B5:2 A5:3 G5:1 E5:4', 'C#5:2 E5:2 G5:2 A5:2 B5:4 C#6:4'],
    MP=['F#5:4 D5:2 F#5:2 A5:4 B5:4', 'C#6:4 A5:2 E5:2 A5:8', 'B5:4 F#5:2 B5:2 D6:4 C#6:4', 'E6:6 D6:2 C#6:4 A5:4'],
    MC=['F#6:4 E6:2 D6:2 B5:4 A5:4', 'A5:2 B5:2 C#6:2 E6:2 E6:4 C#6:4', 'C#6:4 A5:2 F#5:2 E6:4 C#6:4', 'D6:6 C#6:2 B5:8',
        'G5:2 B5:2 D6:2 F#6:2 E6:4 D6:4', 'E6:4 C#6:2 A5:2 G6:4 E6:4', 'F#6:8 E6:2 D6:2 C#6:2 A5:2', 'D6:12 -:4'],
    MB=['F#5:4 A5:4 D6:8', 'D6:4 B5:4 G#5:8', 'B5:4 D6:4 F#6:8', 'E6:8 C#6:4 A5:4',
        'A5:4 D6:4 F#6:8', 'G#6:4 F#6:4 E6:8', 'D6:4 B5:4 F#6:8', 'E6:8 -:4 A5:2 C#6:2'],
    HOOK=['B5:2 -:1 B5:1 A5:2 F#5:2 D5:2 F#5:2 A5:4', 'A5:2 -:1 A5:1 F#5:2 E5:2 C#5:2 E5:2 F#5:4',
          'G5:2 -:1 G5:1 E5:2 D5:2 B4:2 D5:2 E5:4', 'C#6:2 E6:2 G6:2 E6:2 C#6:2 A5:2 G5:4'],
)

D_V = {'k': 'X.....x...X.....', 's': '....X.......X...', 'h': 'xoxoxoxoxoxoxoxo', 'o': '..............X.'}
D_C = {'k': 'X.....x...X.....', 's': '....X.......X...', 'c': '....X.......X...', 'h': 'xoxoxoxoxoxoxoxo', 'o': '......X.......X.', 'tb': '....x.......x...'}
D_HALF = {'k': 'X.........X.....', 's': '........X.......', 'h': 'x.x.x.x.x.x.x.x.'}
FILL = {'k': 'X.....x.........', 's': '....X.....xxXxXX', 'h': 'xoxoxoxoxo......'}
CR = {'C': 'X...'}
SLAP = [(0, 0, 2, 'T'), (3, 12, 1, 'P'), (4, 0, 1, 'T'), (6, 0, 1, 'T'), (7, 12, 1, 'P'), (10, 0, 2, 'T'), (12, 7, 1, 'T'), (13, 12, 1, 'P'), (14, 10, 2, 'T')]
FUNK = 'x.ox.ox.oxo.x.ox'


class Band:
    def bass(self, bar, root, style='slap'):
        if style == 'hold':
            S.add('bass', pluck_bass(root, S.d(7), 0.8, 0.4, 0), S.t(bar, 0))
            S.add('bass', pluck_bass(root, S.d(7), 0.7, 0.4, 0), S.t(bar, 8))
            return
        for s16, iv, l, kind in SLAP:
            if kind == 'P':
                x = pluck_string(root + iv, S.d(l) * 0.8, 0.95, bright=0.9, mute=0.2, t60=1.5, pickpos=0.08)
            else:
                x = pluck_bass(root + iv, S.d(l) * 0.85, 0.9, bright=0.55, mute=0.1)
            S.add('bass', x, S.t(bar, s16), 0, 1, 0.003)

    def ep(self, bar, root, kind, rhythm=((0, 6), (6, 10)), vel=0.5):
        ns = chord_notes(root, kind, inv_base=57)
        for s16, l in rhythm:
            for j, m in enumerate(ns):
                S.add('ep', epiano(m, S.d(l) * 0.95, vel * (1 + RNG.normal(0, 0.05))), S.t(bar, s16) + j * 0.004)

    def gtr(self, bar, root, kind, pat=FUNK):
        ns = chord_notes(root, kind, inv_base=62)[-3:]
        for i, ch in enumerate(pat):
            if ch == '.':
                continue
            at = S.t(bar, i)
            if ch == 'o':
                strum(S, 'gtr', at, ns, S.d(0.6), 0.3, mute=0.97, bright=0.8, up=i % 2 == 1, spread=0.004)
            else:
                strum(S, 'gtr', at, ns, S.d(0.9), 0.7, mute=0.3, bright=0.8, up=i % 2 == 1, spread=0.005, t60=1.5)

    def brass(self, bar, root, kind, hits=((6, 1.5), (14, 2))):
        ns = chord_notes(root, kind, inv_base=62)
        for s16, l in hits:
            for m in ns:
                S.add('brass', synth(m, S.d(l), 'saw', 0.4, cutoff=1200, env_amt=3, fdecay=0.06, res=0.15, a=0.01, d=0.15, s=0.7, r=0.08,
                                     voices=3, detune=12), S.t(bar, s16))

    def strings(self, bar, root, kind, vel=0.35):
        for m in chord_notes(root, kind, inv_base=62):
            S.add('str', synth(m, S.d(16) * 0.98, 'saw', vel, cutoff=2400, a=0.25, d=1, s=0.85, r=0.4, voices=4, detune=15), S.t(bar, 0))

    def lead(self, bar, mel, legato=0.92):
        def f(m, d, a, pm):
            g = (pm - m) if pm is not None and abs(pm - m) <= 5 else None
            return synth(m, d, 'pulse', 0.5, cutoff=2400, env_amt=1.2, fdecay=0.2, res=0.2, pw=0.42, a=0.008, d=0.3, s=0.75, r=0.12,
                         voices=2, detune=7, vibrato=0.2, glide_from=g)
        line(S, 'lead', bar, mel, f, legato=legato)

    def bar(self, sec, i, n, bar, chord, mel, k):
        root, kind = chord
        last = i == n - 1
        if sec == 'intro':
            self.ep(bar, root, kind, vel=0.45)
            if i < 4:
                drums(S, kit, bar, {'h': 'xoxoxoxoxoxoxoxo'} if i < 3 else FILL)
            else:
                drums(S, kit, bar, D_V if i < 7 else FILL)
                if i == 4:
                    drums(S, kit, bar, CR)
                self.bass(bar, root)
                self.gtr(bar, root, kind)
                line(S, 'brass', bar, seq(D['HOOK'][i % 4]), lambda m, d, a, pm: synth(m, d, 'saw', 0.5, cutoff=1500, env_amt=2.5, fdecay=0.08, a=0.01, d=0.2, s=0.7, r=0.08, voices=3, detune=10), legato=0.85)
        elif sec in ('verse', 'verse2', 'outro'):
            drums(S, kit, bar, FILL if last and sec != 'outro' else D_V)
            if i % 8 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root)
            self.ep(bar, root, kind)
            if sec != 'verse' or i >= 8:
                self.gtr(bar, root, kind)
            if sec == 'outro':
                line(S, 'brass', bar, tr(seq(D['HOOK'][i % 4]), k), lambda m, d, a, pm: synth(m, d, 'saw', 0.5, cutoff=1500, env_amt=2.5, fdecay=0.08, a=0.01, d=0.2, s=0.7, r=0.08, voices=3, detune=10), legato=0.85)
            else:
                self.lead(bar, mel)
        elif sec == 'pre':
            drums(S, kit, bar, [D_V, D_V, D_V, FILL][i])
            self.bass(bar, root)
            self.ep(bar, root, kind, ((0, 4), (4, 4), (8, 4), (12, 4)))
            self.gtr(bar, root, kind)
            self.strings(bar, root, kind, 0.3)
            self.lead(bar, mel)
        elif sec == 'chorus':
            drums(S, kit, bar, FILL if last and k == 0 else D_C)
            if i % 4 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root)
            self.ep(bar, root, kind)
            self.gtr(bar, root, kind)
            self.brass(bar, root, kind)
            self.strings(bar, root, kind, 0.4)
            self.lead(bar, mel, 0.95)
            line(S, 'epsolo', bar, tr(mel, -12), lambda m, d, a, pm: epiano(m, d, 0.5), legato=0.95)
        elif sec == 'inst':
            drums(S, kit, bar, D_C if not last else FILL)
            if i == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root)
            self.ep(bar, root, kind)
            self.gtr(bar, root, kind)
            line(S, 'brass', bar, seq(D['HOOK'][i % 4]), lambda m, d, a, pm: synth(m, d, 'saw', 0.5, cutoff=1500, env_amt=2.5, fdecay=0.08, a=0.01, d=0.2, s=0.7, r=0.08, voices=3, detune=10), legato=0.85)
        elif sec == 'bridge':
            drums(S, kit, bar, D_HALF if not last else FILL)
            self.bass(bar, root, 'hold')
            self.ep(bar, root, kind, ((0, 16),), 0.55)
            self.strings(bar, root, kind, 0.45)
            self.lead(bar, mel, 0.97)
        elif sec == 'solo':
            drums(S, kit, bar, D_C if not last else FILL)
            if i % 4 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root)
            self.gtr(bar, root, kind)
            self.strings(bar, root, kind, 0.3)
            self.ep(bar, root, kind, ((0, 2), (6, 2)), 0.35)
            line(S, 'epsolo', bar, mel, lambda m, d, a, pm: mixa(epiano(m, d, 0.65), 0.3 * epiano(m + 12, d, 0.4)), legato=0.9, jitter=0.004)
        elif sec == 'break':
            drums(S, kit, bar, {'k': 'X.....x...X.....', 'h': 'xoxoxoxoxoxoxoxo'} if i < 3 else FILL)
            self.gtr(bar, root, kind)
            self.ep(bar, root, kind, ((0, 16),), 0.4)
            if i >= 2:
                self.bass(bar, root)


band = Band()
plan = [('intro', 8, 0), ('verse', 16, 0), ('pre', 4, 0), ('chorus', 8, 0), ('inst', 4, 0), ('verse2', 16, 0), ('pre', 4, 0),
        ('chorus', 8, 0), ('bridge', 8, 0), ('solo', 8, 0), ('break', 4, 0), ('chorus', 8, 1), ('chorus', 8, 1), ('outro', 4, 1)]
bar = run_plan(S, band, D, plan)
drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 's': 'X...'})
S.add('bass', pluck_bass(39, 2.4, 0.9), S.t(bar, 0))
band.ep(bar, 39, 'maj7', ((0, 16),), 0.6)
band.strings(bar, 39, 'maj7', 0.45)
band.lead(bar, seq('Bb5:2 D6:2 Eb6:10'))
print('bars', bar + 1, 'of', S.bars)

returns = {'room': (make_ir(0.45, 0.006, 7000), 0.45, None), 'plate': (make_ir(1.8, 0.022, 9000, seed=5), 0.42, None)}
mix = S.render(returns, master(1.15, 1.7))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/07_night_market.mp3')
print('done', mix.shape[1] / SR)
