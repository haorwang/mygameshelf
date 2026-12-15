# 长版 1「口袋赛车」（只用样曲原有的主歌/副歌，配器疏密变化，不加新段落）A 大调 128 BPM：合成器贝斯 + 双轨失真吉他 + 锯齿主奏 + 门限混响军鼓（80 年代电子摇滚）
import sys
from parts import *

BPM = 128
S = Song(BPM, 128)
spb = S.spb
kit = Kit(kick_tone=1.12, snare_tone=200, snare_len=0.3)

# ---- 总线
S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(38), pb.Compressor(-12, 3, 5, 80), pb.PeakFilter(70, 1.5, 1), pb.PeakFilter(3500, 2, 1.5)]), {'room': 0.05}, target=-16)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90), pb.PeakFilter(220, 2, 1)]), {'room': 0.15, 'gate': 0.5}, target=-17)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(500)]), {'room': 0.12}, target=-25)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-27)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-16, 4, 5, 100), pb.LowpassFilter(3500)]), duck=0.35, target=-17)
S.bus('gtrL', guitar_amp(20, 4600, -8), {'room': 0.08}, post=pan_post(-0.85), target=-19.5)
S.bus('gtrR', guitar_amp(20, 4300, -8), {'room': 0.08}, post=pan_post(0.85), target=-19.5)
S.bus('lead', pb.Pedalboard([pb.Delay(spb * 0.75, 0.3, 0.22), pb.Chorus(0.6, 0.15, 7, 0.1, 0.25)]), {'plate': 0.22}, target=-16)
S.bus('arp', pb.Pedalboard([pb.HighpassFilter(300), pb.Delay(spb * 0.75, 0.38, 0.32)]), {'plate': 0.15}, duck=0.3, width=1.6, target=-22)
S.bus('pad', pb.Pedalboard([pb.Chorus(0.5, 0.3, 8, 0.0, 0.5), pb.HighpassFilter(200)]), {'plate': 0.3}, duck=0.5, width=1.4, target=-23)
S.bus('fx', None, {'plate': 0.4}, target=-26)

# ---- 和弦
VERSE = [('A', 33, 'maj'), ('E', 40, 'maj'), ('F#', 42, 'min'), ('D', 38, 'maj')]
CHORUS = [('D', 38, 'maj'), ('E', 40, 'maj'), ('C#', 37, 'min'), ('F#', 42, 'min'),
          ('D', 38, 'maj'), ('E', 40, 'maj'), ('A', 33, 'maj'), ('A', 33, 'maj')]
GTR_ROOT = {'A': 45, 'E': 40, 'F#': 42, 'D': 38, 'C#': 49}

LEAD_V = ['E5:3 C#5:1 -:2 E5:2 F#5:2 E5:2 C#5:2 B4:2',
          'B4:3 G#4:1 -:2 B4:2 E5:4 -:4',
          'C#5:3 A4:1 -:2 C#5:2 F#5:2 E5:2 C#5:2 A4:2',
          'B4:2 A4:2 F#4:2 A4:2 B4:6 -:2',
          'E5:3 C#5:1 -:2 E5:2 A5:2 G#5:2 E5:2 C#5:2',
          'B4:3 E5:1 -:2 G#5:2 F#5:2 E5:2 C#5:2 B4:2',
          'C#5:2 E5:2 F#5:2 A5:2 G#5:2 F#5:2 E5:2 C#5:2',
          'D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 E5:4']
LEAD_C = ['F#5:4 A5:4 F#5:2 E5:2 D5:4',
          'E5:4 G#5:4 B5:2 A5:2 G#5:4',
          'E5:2 E5:2 G#5:2 E5:2 C#6:4 B5:4',
          'A5:6 G#5:2 F#5:4 E5:4',
          'F#5:4 A5:4 B5:2 A5:2 F#5:4',
          'G#5:4 B5:4 C#6:2 B5:2 G#5:4',
          'A5:8 -:2 E5:2 F#5:2 G#5:2',
          'A5:12 -:4']


def lead_fn(m, dur, acc, pm):
    g = None if pm is None or abs(pm - m) > 7 else (pm - m)
    x = synth(m, dur, 'saw', 0.5, cutoff=2600, env_amt=1.2, fdecay=0.25, res=0.25, a=0.006, d=0.3, s=0.75, r=0.12,
              detune=9, voices=3, vibrato=0.18, vib_rate=5.8, glide_from=g)
    x += synth(m, dur, 'pulse', 0.3, cutoff=3200, pw=0.3, a=0.006, d=0.3, s=0.7, r=0.12, vibrato=0.18, vib_rate=5.8, glide_from=g)
    return x


def bass_bar(bar, root, pattern=(0, 0, 0, 12, 0, 0, 0, 12)):
    for k, iv in enumerate(pattern):
        at = S.t(bar, k * 2)
        x = synth(root + iv, S.d(2) * 0.8, 'saw', 0.75 if k % 4 == 0 else 0.6, cutoff=380, env_amt=4, fdecay=0.07,
                  res=0.3, a=0.002, d=0.15, s=0.6, r=0.05, sub=0.4, voices=2, detune=6)
        S.add('bass', x, at)


def gtr_bar(bar, name, style):
    r = GTR_ROOT[name]
    pc = [r, r + 7, r + 12]
    for side in ('gtrL', 'gtrR'):
        if style == 'mute':
            for k in range(8):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.004), pc[:2], S.d(2) * 0.9, 0.85 if k % 2 == 0 else 0.7, mute=0.75, bright=0.55)
        elif style == 'open':
            strum(S, side, S.t(bar, 0) + RNG.normal(0, 0.004), pc, S.d(6), 0.9, mute=0.0, bright=0.6)
            for k in (3, 4, 5, 6, 7):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.004), pc, S.d(2) * 0.85, 0.75, mute=0.45, bright=0.55)
        elif style == 'ring':
            strum(S, side, S.t(bar, 0) + RNG.normal(0, 0.004), pc, S.d(15), 0.95, mute=0.0, bright=0.65, t60=4)


def arp_bar(bar, root, kind):
    ns = chord_notes(root + 36, kind)
    ns = ns + [n + 12 for n in ns]
    order = [0, 1, 2, 3, 4, 3, 2, 1] * 2
    for k in range(16):
        m = ns[order[k] % len(ns)]
        x = synth(m, S.d(1) * 0.7, 'pulse', 0.5, cutoff=2400, env_amt=1.5, fdecay=0.05, pw=0.25, a=0.002, d=0.08, s=0.3, r=0.04)
        S.add('arp', x, S.t(bar, k), 0.0)


def pad_bar(bar, root, kind, bars=1, vel=0.4):
    ns = chord_notes(root, kind, inv_base=57)
    for m in ns:
        x = synth(m, S.d(16 * bars) * 0.98, 'saw', vel, cutoff=1900, a=0.25, d=1, s=0.8, r=0.5, voices=4, detune=14)
        S.add('pad', x, S.t(bar, 0))


DR_VERSE = {'k': 'X.......X.x.....', 's': '....X.......X...', 'h': 'X.x.x.x.X.x.x.x.'}
DR_VERSE2 = {'k': 'X.......X.x.....', 's': '....X.......X..o', 'h': 'X.x.x.x.X.x.x.x.'}
DR_CHOR = {'k': 'X.....x.X.x.....', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.', 'o': '..X...X...X...X.'}
DR_FILL = {'k': 'X.......X.......', 's': '....X.......XxXx', 'h': 'X.x.x.x.........', 't1': '........X.x.....', 't2': '..........X.x...'}
DR_FILL2 = {'k': 'X.......X.......', 's': '....X...XxXxXXXX', 'h': 'X.x.x.x.........'}

# ---- 前奏 0-1：滤波琶音 + 四拍底鼓 + 上升噪声
for b in (0, 1):
    arp_bar(b, 33 if b == 0 else 40, 'maj')
    drums(S, kit, b, {'k': 'X...X...X...X...', 'h': '..x...x...x...x.'} if b == 0 else DR_FILL2)
nz = noise(sec(S.d(32)))
nz = k_svf(nz, np.geomspace(300, 9000, len(nz)), 0.5, 1) * np.linspace(0, 1, len(nz)) ** 2
S.add('fx', nz * 0.5, S.t(0, 0))
gtr_bar(1, 'E', 'ring')


bar = 2
LIGHT = {'k': 'X.......X.......', 'h': 'x.x.x.x.x.x.x.x.'}


def verse(mode='full', last_fill=True):
    global bar
    for i in range(8):
        name, root, kind = VERSE[i % 4]
        if mode == 'light':
            drums(S, kit, bar, DR_FILL if (i == 7 and last_fill) else (LIGHT if i < 4 else (DR_VERSE2 if i % 2 else DR_VERSE)))
        else:
            drums(S, kit, bar, DR_FILL if (i == 7 and last_fill) else (DR_VERSE2 if i % 2 else DR_VERSE))
        if i == 0 and mode != 'light':
            drums(S, kit, bar, {'C': 'X...............'})
        bass_bar(bar, root)
        gtr_bar(bar, name, 'mute')
        pad_bar(bar, root, kind, 1, 0.25)
        if mode == 'inst':
            arp_bar(bar, root, kind)
        else:
            line(S, 'lead', bar, seq(LEAD_V[i]), lead_fn, pan=0.05, legato=0.92, jitter=0.002)
        bar += 1


def chorus(mode='full', last=False):
    global bar
    for i in range(8):
        name, root, kind = CHORUS[i]
        drums(S, kit, bar, DR_CHOR if (i != 7 or last) else DR_FILL2)
        if i % 4 == 0:
            drums(S, kit, bar, {'C': 'X...............'})
        bass_bar(bar, root, (0, 0, 12, 0, 0, 12, 0, 7) if i % 2 else (0, 0, 0, 12, 0, 0, 0, 12))
        gtr_bar(bar, name, 'open')
        arp_bar(bar, root, kind)
        pad_bar(bar, root, kind, 1, 0.45)
        if mode != 'inst':
            line(S, 'lead', bar, seq(LEAD_C[i]), lead_fn, pan=0.05, legato=0.95, jitter=0.002)
        bar += 1


PLAN = [('v', 'full'), ('c', 'full'), ('v', 'full'), ('c', 'full'), ('v', 'inst'), ('c', 'full'), ('v', 'light'), ('c', 'full'),
        ('v', 'full'), ('c', 'inst'), ('v', 'full'), ('c', 'full'), ('v', 'light'), ('c', 'full'), ('c', 'full')]
for k, (what, mode) in enumerate(PLAN):
    print('%5.1fs %s %s' % (S.t(bar, 0), what, mode))
    (verse if what == 'v' else chorus)(mode)

# ---- 尾声 18-20：回到主歌两小节 + 收尾大和弦
for i, (name, root, kind) in enumerate(VERSE[:2]):
    drums(S, kit, bar, DR_VERSE if i == 0 else DR_FILL2)
    if i == 0:
        drums(S, kit, bar, {'C': 'X...............'})
    bass_bar(bar, root)
    gtr_bar(bar, name, 'mute')
    line(S, 'lead', bar, seq(['E5:3 C#5:1 -:2 E5:2 A5:2 G#5:2 E5:2 C#5:2', 'B4:2 C#5:2 E5:2 G#5:2 B5:4 G#5:4'][i]), lead_fn, legato=0.92)
    bar += 1
drums(S, kit, bar, {'k': 'X...............', 'C': 'X...............'})
S.add('bass', synth(33, 2.5, 'saw', 0.8, cutoff=400, env_amt=3, fdecay=0.1, res=0.3, a=0.002, d=0.5, s=0.6, r=0.6, sub=0.6, voices=2, detune=6), S.t(bar, 0))
gtr_bar(bar, 'A', 'ring')
line(S, 'lead', bar, seq('A5:12'), lead_fn)
pad_bar(bar, 33, 'maj', 1, 0.45)

returns = {
    'room': (make_ir(0.6, 0.008, 6000), 0.5, None),
    'plate': (make_ir(1.7, 0.02, 8500, seed=5), 0.45, None),
    'gate': (make_ir(0.3, 0.005, 9000, gate=0.22, seed=9), 0.7, None),
}
mix = S.render(returns, master(1.2, 1.8))
out = sys.argv[1] if len(sys.argv) > 1 else 'long/01_pocket_racer.mp3'
write(mix, out)
print('done', mix.shape[1] / SR)

