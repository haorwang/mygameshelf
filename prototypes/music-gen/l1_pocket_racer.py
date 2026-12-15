# 长版 1「口袋赛车」A 大调 128 BPM，约 4 分钟。最后两遍副歌升半音到降 B。
import sys
from arrange import *

BPM = 128
S = Song(BPM, 128)
spb = S.spb
kit = Kit(kick_tone=1.12, snare_tone=200, snare_len=0.3)

S.bus('drums_k', pb.Pedalboard([pb.HighpassFilter(38), pb.Compressor(-12, 3, 5, 80), pb.PeakFilter(70, 1.5, 1), pb.PeakFilter(3500, 2, 1.5)]), {'room': 0.05}, target=-16)
S.bus('drums_s', pb.Pedalboard([pb.Compressor(-14, 3, 3, 90), pb.PeakFilter(220, 2, 1)]), {'room': 0.15, 'gate': 0.5}, target=-17)
S.bus('drums_h', pb.Pedalboard([pb.HighpassFilter(500)]), {'room': 0.12}, target=-25)
S.bus('drums_cy', pb.Pedalboard([pb.HighpassFilter(600)]), {'room': 0.2}, target=-27)
S.bus('bass', pb.Pedalboard([pb.HighpassFilter(35), pb.Compressor(-16, 4, 5, 100), pb.LowpassFilter(3500)]), duck=0.35, target=-17)
S.bus('gtrL', guitar_amp(20, 4600, -8), {'room': 0.08}, post=pan_post(-0.85), target=-19.5)
S.bus('gtrR', guitar_amp(20, 4300, -8), {'room': 0.08}, post=pan_post(0.85), target=-19.5)
S.bus('solo', guitar_amp(26, 5200, -8), {'plate': 0.3}, post=pan_post(0.15), target=-21)
S.bus('lead', pb.Pedalboard([pb.Delay(spb * 0.75, 0.3, 0.22), pb.Chorus(0.6, 0.15, 7, 0.1, 0.25)]), {'plate': 0.22}, target=-16)
S.bus('arp', pb.Pedalboard([pb.HighpassFilter(300), pb.Delay(spb * 0.75, 0.38, 0.32)]), {'plate': 0.15}, duck=0.3, width=1.6, target=-22)
S.bus('pad', pb.Pedalboard([pb.Chorus(0.5, 0.3, 8, 0.0, 0.5), pb.HighpassFilter(200)]), {'plate': 0.3}, duck=0.5, width=1.4, target=-23)
S.bus('fx', None, {'plate': 0.4}, target=-26)

# (吉他根音, 贝斯根音, 和弦)
A, E, Fm, D, Cm, Bm = (45, 33, 'maj'), (40, 40, 'maj'), (42, 42, 'min'), (38, 38, 'maj'), (49, 37, 'min'), (47, 35, 'min')
VERSE = [A, E, Fm, D]
PRE = [(47, 35, 'min7'), (49, 37, 'min7'), D, E]
CHORUS = [D, E, Cm, Fm, D, E, A, A]
BRIDGE = [(47, 35, 'min7'), E, (49, 37, 'min7'), Fm, Bm, E, D, E]

LEAD_V = ['E5:3 C#5:1 -:2 E5:2 F#5:2 E5:2 C#5:2 B4:2',
          'B4:3 G#4:1 -:2 B4:2 E5:4 -:4',
          'C#5:3 A4:1 -:2 C#5:2 F#5:2 E5:2 C#5:2 A4:2',
          'B4:2 A4:2 F#4:2 A4:2 B4:6 -:2',
          'E5:3 C#5:1 -:2 E5:2 A5:2 G#5:2 E5:2 C#5:2',
          'B4:3 E5:1 -:2 G#5:2 F#5:2 E5:2 C#5:2 B4:2',
          'C#5:2 E5:2 F#5:2 A5:2 G#5:2 F#5:2 E5:2 C#5:2',
          'D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 E5:4']
# 第二段主歌：同样的骨架，句尾加花
LEAD_V2 = ['E5:3 C#5:1 -:2 E5:2 F#5:2 A5:2 G#5:2 E5:2',
           'B4:3 G#4:1 -:2 B4:2 E5:2 F#5:1 G#5:1 B5:4',
           'C#6:3 A5:1 -:2 C#6:2 B5:2 A5:2 F#5:2 E5:2',
           'D5:2 E5:2 F#5:2 A5:2 B5:6 -:2',
           'E5:3 C#5:1 -:2 E5:2 A5:2 G#5:2 E5:2 C#5:2',
           'B4:3 E5:1 -:2 G#5:2 B5:2 G#5:2 E5:2 B4:2',
           'C#5:2 E5:2 F#5:2 A5:2 C#6:2 B5:2 A5:2 F#5:2',
           'D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 E5:4']
LEAD_P = ['D5:2 F#5:2 A5:4 F#5:4 D5:4',
          'E5:2 G#5:2 B5:4 G#5:4 E5:4',
          'F#5:2 A5:2 D6:4 C#6:4 A5:4',
          'G#5:4 B5:4 G#5:2 F#5:2 E5:4']
LEAD_C = ['F#5:4 A5:4 F#5:2 E5:2 D5:4',
          'E5:4 G#5:4 B5:2 A5:2 G#5:4',
          'E5:2 E5:2 G#5:2 E5:2 C#6:4 B5:4',
          'A5:6 G#5:2 F#5:4 E5:4',
          'F#5:4 A5:4 B5:2 A5:2 F#5:4',
          'G#5:4 B5:4 C#6:2 B5:2 G#5:4',
          'A5:8 -:2 E5:2 F#5:2 G#5:2',
          'A5:12 -:4']
LEAD_B = ['D5:4 F#5:4 A5:4 F#5:4',
          'G#5:6 F#5:2 E5:8',
          'E5:4 G#5:4 C#6:4 B5:4',
          'A5:12 -:4',
          'B5:4 A5:4 F#5:4 D5:4',
          'E5:4 G#5:4 B5:8',
          'A5:4 F#5:4 D5:4 F#5:4',
          'G#5:4 B5:4 E6:4 D6:2 B5:2']
HOOK = 'E5:2 A5:2 C#6:2 A5:2 E6:2 C#6:2 A5:2 C#6:2'


def lead_fn(m, dur, acc, pm):
    g = None if pm is None or abs(pm - m) > 7 else (pm - m)
    x = synth(m, dur, 'saw', 0.5, cutoff=2600, env_amt=1.2, fdecay=0.25, res=0.25, a=0.006, d=0.3, s=0.75, r=0.12,
              detune=9, voices=3, vibrato=0.18, vib_rate=5.8, glide_from=g)
    return mixa(x, synth(m, dur, 'pulse', 0.3, cutoff=3200, pw=0.3, a=0.006, d=0.3, s=0.7, r=0.12, vibrato=0.18, vib_rate=5.8, glide_from=g))


def solo_fn(m, dur, acc, pm):
    # 失真吉他独奏：拨弦 + 长音揉弦（用两根略失谐的弦模拟）
    x = pluck_string(m, dur, 0.9, bright=0.7, mute=0.0, t60=4.0, pickpos=0.12)
    if dur > 0.25:
        x = mixa(x, 0.4 * pluck_string(m, dur, 0.5, bright=0.6, t60=4.0, pickpos=0.2))
    return x


def bass_bar(bar, root, pattern=(0, 0, 0, 12, 0, 0, 0, 12), half=False):
    for k, iv in enumerate(pattern):
        if half and k % 2:
            continue
        x = synth(root + iv, S.d(4 if half else 2) * 0.8, 'saw', 0.75 if k % 4 == 0 else 0.6, cutoff=380, env_amt=4, fdecay=0.07,
                  res=0.3, a=0.002, d=0.15, s=0.6, r=0.05, sub=0.4, voices=2, detune=6)
        S.add('bass', x, S.t(bar, k * 2))


def gtr_bar(bar, r, style):
    pc = [r, r + 7, r + 12]
    for side in ('gtrL', 'gtrR'):
        j = RNG.normal(0, 0.004)
        if style == 'mute':
            for k in range(8):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.004), pc[:2], S.d(2) * 0.9, 0.85 if k % 2 == 0 else 0.7, mute=0.75, bright=0.55)
        elif style == 'open':
            strum(S, side, S.t(bar, 0) + j, pc, S.d(6), 0.9, mute=0.0, bright=0.6)
            for k in (3, 4, 5, 6, 7):
                strum(S, side, S.t(bar, k * 2) + RNG.normal(0, 0.004), pc, S.d(2) * 0.85, 0.75, mute=0.45, bright=0.55)
        elif style == 'ring':
            strum(S, side, S.t(bar, 0) + j, pc, S.d(15), 0.95, mute=0.0, bright=0.65, t60=4)
        elif style == 'build':
            for k in range(16):
                strum(S, side, S.t(bar, k) + RNG.normal(0, 0.003), pc[:2], S.d(1) * 0.9, 0.6 + 0.02 * k, mute=0.7, bright=0.55)


def arp_bar(bar, root, kind, cutoff=2400):
    ns = chord_notes(root % 12 + 69 - 12, kind)
    ns = ns + [n + 12 for n in ns]
    order = [0, 1, 2, 3, 4, 3, 2, 1] * 2
    for k in range(16):
        x = synth(ns[order[k] % len(ns)], S.d(1) * 0.7, 'pulse', 0.5, cutoff=cutoff, env_amt=1.5, fdecay=0.05, pw=0.25, a=0.002, d=0.08, s=0.3, r=0.04)
        S.add('arp', x, S.t(bar, k))


def pad_bar(bar, root, kind, vel=0.4):
    for m in chord_notes(root, kind, inv_base=57):
        S.add('pad', synth(m, S.d(16) * 0.98, 'saw', vel, cutoff=1900, a=0.25, d=1, s=0.8, r=0.5, voices=4, detune=14), S.t(bar, 0))


def riser(bar, nbars):
    nz = noise(sec(S.d(16 * nbars)))
    nz = k_svf(nz, np.geomspace(300, 9000, len(nz)), 0.5, 1) * np.linspace(0, 1, len(nz)) ** 2
    S.add('fx', nz * 0.5, S.t(bar, 0))


DR_VERSE = {'k': 'X.......X.x.....', 's': '....X.......X...', 'h': 'X.x.x.x.X.x.x.x.'}
DR_VERSE2 = {'k': 'X.......X.x.....', 's': '....X.......X..o', 'h': 'X.x.x.x.X.x.x.x.'}
DR_CHOR = {'k': 'X.....x.X.x.....', 's': '....X.......X...', 'h': 'x.x.x.x.x.x.x.x.', 'o': '..X...X...X...X.'}
DR_HALF = {'k': 'X.........x.....', 's': '........X.......', 'h': 'x...x...x...x...'}
DR_FILL = {'k': 'X.......X.......', 's': '....X.......XxXx', 'h': 'X.x.x.x.........', 't1': '........X.x.....', 't2': '..........X.x...'}
DR_FILL2 = {'k': 'X.......X.......', 's': '....X...XxXxXXXX', 'h': 'X.x.x.x.........'}
DR_B8 = {'k': 'X.......X.......', 's': 'x.x.x.x.x.x.x.x.'}
DR_B16 = {'k': 'X...X...X...X...', 's': 'xxxxxxxxXxXxXXXX'}
CRASH = {'C': 'X...'}

T = Timeline(S)
bar = 0


def sec_intro():
    global bar
    T.mark('前奏', bar)
    for i in range(8):
        root = [33, 40][(i // 2) % 2] if i < 4 else VERSE[i % 4][1]
        kind = 'maj' if i < 4 else VERSE[i % 4][2]
        arp_bar(bar, root, kind, cutoff=900 + 300 * i)
        if i < 4:
            drums(S, kit, bar, {'k': 'X...X...X...X...', 'h': '..x...x...x...x.'} if i < 3 else DR_FILL2)
        else:
            drums(S, kit, bar, DR_VERSE if i < 7 else DR_FILL)
            if i == 4:
                drums(S, kit, bar, CRASH)
            bass_bar(bar, VERSE[i % 4][1])
            gtr_bar(bar, VERSE[i % 4][0], 'ring' if i < 7 else 'build')
            line(S, 'lead', bar, seq(HOOK), lead_fn, legato=0.9) if i in (4, 6) else None
        if i == 0:
            riser(bar, 4)
        bar += 1


def sec_verse(mel, n=8):
    global bar
    T.mark('主歌', bar)
    for i in range(n):
        g, b, kind = VERSE[i % 4]
        drums(S, kit, bar, DR_VERSE2 if i % 2 else DR_VERSE)
        if i == 0:
            drums(S, kit, bar, CRASH)
        bass_bar(bar, b)
        gtr_bar(bar, g, 'mute')
        pad_bar(bar, b, kind, 0.25)
        line(S, 'lead', bar, seq(mel[i % len(mel)]), lead_fn, pan=0.05, legato=0.92, jitter=0.002)
        bar += 1


def sec_pre():
    global bar
    T.mark('导歌', bar)
    for i in range(4):
        g, b, kind = PRE[i]
        drums(S, kit, bar, [DR_VERSE, DR_VERSE, DR_B8, DR_B16][i])
        bass_bar(bar, b)
        gtr_bar(bar, g, 'build' if i == 3 else 'mute')
        pad_bar(bar, b, kind, 0.35)
        arp_bar(bar, b, kind, cutoff=800 + 500 * i)
        line(S, 'lead', bar, seq(LEAD_P[i]), lead_fn, legato=0.93)
        if i == 2:
            riser(bar, 2)
        bar += 1


def sec_chorus(k=0, last=False):
    global bar
    T.mark('副歌' + (' (升调)' if k else ''), bar)
    for i in range(8):
        g, b, kind = CHORUS[i]
        drums(S, kit, bar, DR_CHOR if (i != 7 or last) else DR_FILL2)
        if i % 4 == 0:
            drums(S, kit, bar, CRASH)
        bass_bar(bar, b + k, (0, 0, 12, 0, 0, 12, 0, 7) if i % 2 else (0, 0, 0, 12, 0, 0, 0, 12))
        gtr_bar(bar, g + k, 'open')
        arp_bar(bar, b + k, kind)
        pad_bar(bar, b + k, kind, 0.45)
        line(S, 'lead', bar, tr(seq(LEAD_C[i]), k), lead_fn, pan=0.05, legato=0.95, jitter=0.002)
        bar += 1


def sec_inst():
    global bar
    T.mark('间奏（主题旋律）', bar)
    for i in range(8):
        g, b, kind = VERSE[i % 4]
        drums(S, kit, bar, DR_CHOR if i < 7 else DR_FILL)
        if i == 0:
            drums(S, kit, bar, CRASH)
        bass_bar(bar, b)
        gtr_bar(bar, g, 'open' if i % 4 == 0 else 'mute')
        arp_bar(bar, b, kind)
        hook = tr(seq(HOOK), (b - 33) % 12 if (b - 33) % 12 < 7 else (b - 33) % 12 - 12)
        line(S, 'lead', bar, hook if i % 2 == 0 else seq(LEAD_V[i]), lead_fn, legato=0.9)
        bar += 1


def sec_bridge():
    global bar
    T.mark('桥段（半速）', bar)
    for i in range(8):
        g, b, kind = BRIDGE[i]
        drums(S, kit, bar, DR_HALF if i < 7 else DR_FILL2)
        bass_bar(bar, b, half=True)
        gtr_bar(bar, g, 'ring')
        pad_bar(bar, b, kind, 0.5)
        line(S, 'lead', bar, seq(LEAD_B[i]), lead_fn, legato=0.96)
        bar += 1


def sec_solo(n=16):
    global bar
    T.mark('吉他独奏', bar)
    prog = [(c[1], c[2]) for c in CHORUS] * 2
    phr = improvise(prog[:n], 9, seed=11, lo=64, hi=86, start=76)
    for i in range(n):
        g, b, kind = CHORUS[i % 8]
        drums(S, kit, bar, DR_CHOR if i != n - 1 else DR_FILL2)
        if i % 8 == 0:
            drums(S, kit, bar, CRASH)
        bass_bar(bar, b)
        gtr_bar(bar, g, 'mute' if i % 2 else 'open')
        pad_bar(bar, b, kind, 0.3)
        line(S, 'solo', bar, phr[i], solo_fn, legato=0.98, jitter=0.004)
        bar += 1


def sec_breakdown():
    global bar
    T.mark('静下来（只剩贝斯和琶音）', bar)
    for i in range(4):
        g, b, kind = VERSE[i]
        drums(S, kit, bar, {'k': 'X.......X.......'} if i < 2 else ({'k': 'X...X...X...X...', 's': 'x.x.x.x.x.x.x.x.'} if i == 2 else DR_B16))
        S.add('bass', synth(b, S.d(15), 'saw', 0.6, cutoff=300, a=0.01, d=1, s=0.7, r=0.3, sub=0.5, voices=2, detune=6), S.t(bar, 0))
        arp_bar(bar, b, kind, cutoff=700 + 400 * i)
        pad_bar(bar, b, kind, 0.4)
        if i == 2:
            riser(bar, 2)
        bar += 1


def sec_outro():
    global bar
    T.mark('尾奏', bar)
    k = 1
    for i in range(8):
        g, b, kind = VERSE[i % 4]
        drums(S, kit, bar, DR_VERSE if i < 7 else DR_FILL2)
        if i == 0:
            drums(S, kit, bar, CRASH)
        bass_bar(bar, b + k)
        gtr_bar(bar, g + k, 'mute' if i < 4 else 'open')
        arp_bar(bar, b + k, kind)
        hook = tr(seq(HOOK), k + ((b - 33) % 12 if (b - 33) % 12 < 7 else (b - 33) % 12 - 12))
        line(S, 'lead', bar, hook, lead_fn, legato=0.9)
        bar += 1
    drums(S, kit, bar, {'k': 'X...', 'C': 'X...'})
    S.add('bass', synth(34, 2.5, 'saw', 0.8, cutoff=400, env_amt=3, fdecay=0.1, res=0.3, a=0.002, d=0.5, s=0.6, r=0.6, sub=0.6, voices=2, detune=6), S.t(bar, 0))
    gtr_bar(bar, 46, 'ring')
    line(S, 'lead', bar, seq('Bb5:12'), lead_fn)
    pad_bar(bar, 34, 'maj', 0.45)
    bar += 1


sec_intro()
sec_verse(LEAD_V, 16)
sec_pre()
sec_chorus()
sec_inst()
sec_verse(LEAD_V2 + LEAD_V, 16)
sec_pre()
sec_chorus()
sec_bridge()
sec_solo(16)
sec_breakdown()
sec_chorus(1)
sec_chorus(1, last=True)
sec_outro()
T.show()
print('bars used', bar, 'of', S.bars)

returns = {
    'room': (make_ir(0.6, 0.008, 6000), 0.5, None),
    'plate': (make_ir(1.7, 0.02, 8500, seed=5), 0.45, None),
    'gate': (make_ir(0.3, 0.005, 9000, gate=0.22, seed=9), 0.7, None),
}
mix = S.render(returns, master(1.2, 1.8))
write(mix, sys.argv[1] if len(sys.argv) > 1 else 'long/01_pocket_racer.mp3')
print('done', mix.shape[1] / SR)
