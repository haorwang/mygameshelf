# 新歌 6「汽水泡泡」F 大调 112 BPM，约 4 分钟：独立流行。尤克里里、钟琴、口哨主旋律、拍手铃鼓，副歌加轻失真吉他，冒泡音效。
import sys
from arrange import *

S = Song(112, 118)
spb = S.spb
kit = Kit(kick_tone=1.15, kick_len=0.34, snare_tone=210, snare_len=0.24, snappy=1.0)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(40), pb.Compressor(-12, 3, 5, 80)]), {'room': 0.06}, target=-16.5)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90)]), {'room': 0.25}, target=-18)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.12}, target=-24)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-27)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-18, 4, 5, 100), pb.LowpassFilter(2800)]), duck=0.2, target=-17)
S.bus('uke', pb.Pedalboard([pb.HighpassFilter(220), pb.Compressor(-20, 3, 3, 80), pb.PeakFilter(3500, 2, 1), pb.Chorus(0.7, 0.15, 6, 0, 0.2)]),
      {'room': 0.2}, post=pan_post(-0.35), target=-19.5)
S.bus('gtr', guitar_amp(13, 5200, -8), {'room': 0.12}, width=1.0, target=-21)
S.bus('glock', pb.Pedalboard([pb.HighpassFilter(400)]), {'plate': 0.25}, post=pan_post(0.35), target=-19)
S.bus('whistle', pb.Pedalboard([pb.Compressor(-20, 3, 5, 80), pb.Delay(spb * 0.75, 0.25, 0.18)]), {'plate': 0.25}, target=-16)
S.bus('solo', guitar_amp(20, 5000, -8), {'plate': 0.3}, post=pan_post(0.2), target=-18)
S.bus('pad', pb.Pedalboard([pb.Chorus(0.5, 0.3, 8, 0.0, 0.5), pb.HighpassFilter(220)]), {'plate': 0.35}, duck=0.3, width=1.4, target=-25)
S.bus('fx', pb.Pedalboard([pb.Delay(spb * 0.75, 0.35, 0.3)]), {'plate': 0.3}, width=1.5, target=-27)

D = dict(
    key=5, seed=41, solo_lo=65, solo_hi=86, solo_start=77,
    V=[(41, 'maj'), (36, 'maj'), (38, 'min'), (34, 'maj')],
    P=[(43, 'min'), (45, 'min'), (34, 'maj'), (36, 'maj')],
    C=[(34, 'maj'), (36, 'maj'), (45, 'min'), (38, 'min'), (34, 'maj'), (36, 'maj'), (41, 'maj'), (41, 'maj')],
    B=[(38, 'min'), (34, 'maj'), (41, 'maj'), (36, 'maj')],
    MV=['A5:2 C6:2 A5:2 F5:2 G5:3 A5:1 G5:4', 'E5:2 G5:2 C6:4 Bb5:2 A5:2 G5:4',
        'F5:2 A5:2 D6:4 C6:2 A5:2 F5:4', 'D5:2 F5:2 Bb5:2 A5:2 G5:6 -:2'],
    MV2=['A5:2 C6:2 F6:2 C6:2 D6:3 C6:1 A5:4', 'G5:2 E5:2 C5:4 E5:2 G5:2 Bb5:4',
         'A5:2 F5:2 D5:4 F5:2 A5:2 C6:4', 'Bb5:2 A5:2 G5:2 F5:2 G5:4 -:4',
         'A5:2 C6:2 A5:2 F5:2 G5:3 A5:1 G5:4', 'E5:2 G5:2 C6:4 Bb5:2 A5:2 G5:4',
         'F5:2 A5:2 D6:4 C6:2 A5:2 F5:4', 'D5:2 F5:2 Bb5:2 A5:2 G5:6 -:2'],
    MP=['Bb5:4 A5:2 G5:2 D5:8', 'C6:4 Bb5:2 A5:2 E5:8', 'D6:4 C6:2 Bb5:2 F5:4 G5:4', 'C6:8 E6:4 C6:4'],
    MC=['D6:4 C6:2 Bb5:2 F6:4 D6:4', 'E6:4 D6:2 C6:2 G6:4 E6:4', 'C6:2 C6:2 E6:2 C6:2 A5:4 C6:4', 'D6:6 E6:2 F6:4 A5:4',
        'Bb5:4 D6:4 F6:4 D6:2 Bb5:2', 'C6:4 E6:4 G6:4 F6:2 E6:2', 'F6:8 C6:2 A5:2 C6:2 D6:2', 'F6:12 -:4'],
    MB=['F5:4 A5:4 D6:8', 'D6:4 C6:4 Bb5:8', 'A5:4 C6:4 F6:8', 'E6:8 C6:4 G5:4',
        'A5:4 D6:4 F6:8', 'F6:4 E6:4 D6:8', 'C6:4 A5:4 F5:8', 'G5:4 C6:4 E6:8'],
    HOOK=['C6:2 F6:2 A6:2 F6:2 C6:2 F6:2 G6:2 A6:2', 'C6:2 E6:2 G6:2 E6:2 C6:2 E6:2 F6:2 G6:2',
          'D6:2 F6:2 A6:2 F6:2 D6:2 F6:2 G6:2 A6:2', 'Bb5:2 D6:2 F6:2 D6:2 C6:4 -:4'],
)

D_V = {'k': 'X.......X.x.....', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.'}
D_C = {'k': 'X.....x.X.......', 's': '....X.......X...', 'c': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.', 'tb': 'oxoxoxoxoxoxoxox'}
D_HALF = {'k': 'X.........x.....', 's': '........X.......', 'tb': '..x...x...x...x.'}
FILL = {'k': 'X.......X.......', 's': '....X...X.xxXxXX', 'h': 'x.x.x.x.........'}
CLAPS = {'c': '....X.......X...', 'k': 'X.......X.......'}
CR = {'C': 'X...'}


class Band:
    def uke(self, bar, root, kind, pat='D.DU.UDU', vel=0.7):
        ns = chord_notes(root, kind, inv_base=60)
        if len(ns) == 3:  # 4 根弦：最低音翻高八度再加一根
            ns = ns + [ns[0] + 12]
        for j, ch in enumerate(pat):
            if ch == '.':
                continue
            for q, m in enumerate(sorted(ns, reverse=(ch == 'U'))):
                x = pluck_string(m, S.d(2) * 1.6, vel * (0.9 if ch == 'D' else 0.65), bright=0.4, mute=0.05, t60=1.4, pickpos=0.25)
                S.add('uke', x, S.t(bar, j * 2) + q * 0.008, 0, 1, 0.002)

    def bass(self, bar, root, style='8'):
        if style == 'hold':
            S.add('bass', pluck_bass(root, S.d(14), 0.8, 0.3, 0.0), S.t(bar, 0))
            return
        pat = [(0, 0, 3), (3, 0, 1), (4, 7, 2), (6, 0, 2), (8, 0, 3), (11, 0, 1), (12, 7, 2), (14, 12, 2)] if style == 'bounce' else \
              [(k * 2, 12 if k == 7 else 0, 2) for k in range(8)]
        for s16, iv, l in pat:
            S.add('bass', pluck_bass(root + iv, S.d(l) * 0.85, 0.85 if s16 % 8 == 0 else 0.7), S.t(bar, s16), 0, 1, 0.003)

    def gtr(self, bar, root, kind, style='8'):
        ns = chord_notes(root + 12, kind, inv_base=52)
        ns = sorted(set([ns[0] - 12] + ns))
        if style == 'ring':
            strum(S, 'gtr', S.t(bar, 0), ns, S.d(15), 0.9, bright=0.6, t60=4)
        else:
            for k in range(8):
                strum(S, 'gtr', S.t(bar, k * 2) + RNG.normal(0, 0.004), ns, S.d(1.9), 0.85 if k % 2 == 0 else 0.7, mute=0.35, bright=0.6, up=(k % 2 == 1))

    def pad(self, bar, root, kind, vel=0.35):
        for m in chord_notes(root, kind, inv_base=57):
            S.add('pad', synth(m, S.d(16) * 0.98, 'tri', vel, cutoff=3000, a=0.3, d=1, s=0.85, r=0.5, voices=3, detune=12), S.t(bar, 0))

    def bubbles(self, bar, k=4):
        for _ in range(k):
            S.add('fx', bubble(0.5), S.t(bar, RNG.integers(0, 16)) + RNG.uniform(0, 0.05), RNG.uniform(-0.7, 0.7))

    def wh(self, bar, mel, legato=0.92):
        line(S, 'whistle', bar, mel, lambda m, d, a, pm: whistle(m, d, 0.6, (pm - m) if pm is not None and abs(pm - m) <= 4 else None), legato=legato)

    def gl(self, bar, mel, up=12):
        line(S, 'glock', bar, tr(mel, up), lambda m, d, a, pm: glock(m, d, 0.6), legato=1)

    def bar(self, sec, i, n, bar, chord, mel, k):
        root, kind = chord
        last = i == n - 1
        if sec == 'intro':
            self.uke(bar, root, kind)
            if i < 4:
                self.bubbles(bar, 3)
                if i == 3:
                    drums(S, kit, bar, FILL)
            else:
                drums(S, kit, bar, D_V if i < 7 else FILL)
                if i == 4:
                    drums(S, kit, bar, CR)
                self.bass(bar, root)
            self.gl(bar, seq(D['HOOK'][i % 4]), 0)
        elif sec in ('verse', 'verse2', 'outro'):
            drums(S, kit, bar, FILL if last and sec != 'outro' else D_V)
            if i % 8 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root, 'bounce')
            self.uke(bar, root, kind)
            if sec == 'verse2' and i % 2 == 1:
                self.bubbles(bar, 2)
            self.wh(bar, mel)
            if sec in ('verse2', 'outro') and i >= 4:
                self.gl(bar, mel, 12 if sec == 'verse2' else 0)
        elif sec == 'pre':
            drums(S, kit, bar, [D_V, D_V, {'k': 'X...X...X...X...', 's': 'x.x.x.x.x.x.x.x.'}, {'k': 'X...X...X...X...', 's': 'xxxxxxxxXxXxXXXX'}][i])
            self.bass(bar, root, '8')
            self.uke(bar, root, kind, 'D.D.D.D.')
            self.gtr(bar, root, kind, 'ring')
            self.pad(bar, root, kind, 0.3)
            self.wh(bar, mel)
        elif sec == 'chorus':
            drums(S, kit, bar, FILL if last and k == 0 else D_C)
            if i % 4 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root, '8')
            self.uke(bar, root, kind)
            self.gtr(bar, root, kind)
            self.pad(bar, root, kind, 0.35)
            self.wh(bar, mel, 0.95)
            self.gl(bar, mel, 0)
        elif sec == 'inst':
            drums(S, kit, bar, D_C if not last else FILL)
            if i == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root, 'bounce')
            self.uke(bar, root, kind)
            self.gl(bar, seq(D['HOOK'][i % 4]), 0)
            self.bubbles(bar, 2)
        elif sec == 'bridge':
            drums(S, kit, bar, D_HALF if not last else FILL)
            self.bass(bar, root, 'hold')
            self.uke(bar, root, kind, 'D...D...')
            self.pad(bar, root, kind, 0.45)
            self.wh(bar, mel, 0.97)
            if i >= 4:
                self.gl(bar, mel, 0)
        elif sec == 'solo':
            drums(S, kit, bar, D_C if not last else FILL)
            if i % 4 == 0:
                drums(S, kit, bar, CR)
            self.bass(bar, root, '8')
            self.uke(bar, root, kind)
            self.pad(bar, root, kind, 0.3)
            line(S, 'solo', bar, mel, lambda m, d, a, pm: mixa(pluck_string(m, d, 0.9, 0.65, 0, 3.5, 0.13), 0.4 * pluck_string(m, d, 0.5, 0.55, 0, 3.5, 0.2)), legato=0.98, jitter=0.004)
        elif sec == 'break':
            drums(S, kit, bar, CLAPS if i < 3 else {'k': 'X...X...X...X...', 'c': 'x.x.x.x.xxxxXXXX'})
            self.uke(bar, root, kind)
            self.bubbles(bar, 4)
            if i >= 2:
                self.bass(bar, root, '8')


band = Band()
plan = [('intro', 8, 0), ('verse', 16, 0), ('pre', 4, 0), ('chorus', 8, 0), ('inst', 4, 0), ('verse2', 16, 0), ('pre', 4, 0),
        ('chorus', 8, 0), ('bridge', 8, 0), ('solo', 8, 0), ('break', 4, 0), ('chorus', 8, 1), ('chorus', 8, 1), ('outro', 8, 1)]
bar = run_plan(S, band, D, plan)
drums(S, kit, bar, {'k': 'X...', 'C': 'X...', 'c': 'X...'})
S.add('bass', pluck_bass(30, 2.2, 0.9), S.t(bar, 0))
band.uke(bar, 42, 'maj', 'D.......')
band.gtr(bar, 42, 'maj', 'ring')
band.gl(bar, seq('F#6:2 A#6:2 C#7:8'), 0)
print('bars', bar + 1, 'of', S.bars)

returns = {'room': (make_ir(0.45, 0.006, 7000), 0.5, None), 'plate': (make_ir(1.6, 0.02, 9500, seed=5), 0.4, None)}
mix = S.render(returns, master(1.1, 1.8))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/06_soda_pop.mp3')
print('done', mix.shape[1] / SR)
