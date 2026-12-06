"""'$100 a Month' (Money, Simply): score + coin foley + voice → out/mix.wav (and out/stems/)
Reads out/timeline.json (tools/export.mjs) and events.json (core/render/events.mjs).
96 BPM, A major. Mallets and air: marimba ostinato, vibraphone, glockenspiel, harp, horns, a soft synth pad, a pulse bass with 2nd/3rd harmonics.
A coin landing = a short bright metallic clink; every 10th coin (the ruler) rings a pitched note climbing the A major pentatonic scale
(gold: glockenspiel, copper: vibraphone). Accelerate by subdivision (8ths → 16ths), never by tempo.
"""
import os, sys, json
import numpy as np, soundfile as sf, soxr
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ['LIB']
sys.path.insert(0, LIB)
from core.audio import sampler as S, sfx as X
SR = X.SR
TL = json.load(open(os.path.join(HERE, 'out/timeline.json')))
EV = json.load(open(os.path.join(HERE, 'events.json')))['ev']
DUR, BEAT, BAR, T = TL['DUR'], TL['BEAT'], TL['BAR'], TL['T']
N = int((DUR + 4) * SR)
rng = np.random.default_rng(7); S.seed(7)
MUS, PUL, HIT, FX, BED, VOX = (np.zeros((N, 2)) for _ in range(6))
USED = set()

def sos(kind, f, o=2): return butter(o, f, kind, fs=SR, output='sos')
def lpf(x, f, o=2): return sosfilt(sos('low', min(f, SR * .45), o), x, axis=0)
def hpf(x, f, o=2): return sosfilt(sos('high', f, o), x, axis=0)
def bpf(x, a, b, o=2): return sosfilt(sos('band', [a, min(b, SR * .45)], o), x, axis=0)
def tv(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
def mi(n): return 12 * (int(n[-1]) + 1) + NOTE[n[:-1]]
def q(bar, beat=0): return bar * BAR + beat * BEAT
def put(buf, x, at, g=1.0, pan=0.0):
    x = np.asarray(x, np.float64)
    if x.ndim == 2:
        s = int(at * SR)
        if s >= len(buf): return
        if s < 0: x = x[-s:]; s = 0
        e = min(len(buf), s + len(x)); buf[s:e] += x[:e - s] * g
    else: X.add(buf, x, at, g, pan)
def inst(buf, t, name, pitch, dur, vel, g=1.0, pan=0.0, **kw):
    USED.add(name); I = S.load(name)
    x = S.hit(I, pitch, vel, dur) if I.kind == 'hit' else S.note(I, pitch, dur, vel, **kw)
    put(buf, x, t, g, pan)
def adsr(d, a=.005, r=.1):
    n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); nr = min(n, int(r * SR)); e[n - nr:] *= np.linspace(1, 0, nr) ** 1.5; return e
def saw(f, d, det=0.0, nh=30):
    t = tv(d); x = np.zeros_like(t)
    for k in range(1, nh):
        if f * k > 14000: break
        x += np.sin(2 * np.pi * f * (1 + det) * k * t) / k
    return x * .55
def stereo(x, w=.0006): d = int(w * SR); return np.stack([x, np.concatenate([np.zeros(d), x[:-d]]) if d else x], 1)
def bass(m, d, vel=.8, cut=420):
    f = hz(m); x = np.sin(2 * np.pi * f * tv(d)) * .9 + saw(f, d, nh=12) * .55
    x = lpf(x, cut) + .14 * np.tanh(3 * lpf(x, 900))
    return x * adsr(d, .01, min(.2, d * .4)) * vel * .8
def pad(ms, d, vel=.25, cut=1500, a=.8, r=1.0):
    x = np.zeros(int(d * SR))
    for m in ms:
        for det in (-.003, 0, .0037): x += saw(hz(m), d, det, nh=20)
    return (lpf(x, cut) * .75 + lpf(x, cut * .5) * .25) * adsr(d, a, r) * vel / max(1, len(ms))
def metal_ring(m, vel=.5, d=2.4):
    t = tv(d); f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t / tau) for r, a, tau in [(1, 1, 1.2), (2.76, .5, .7), (5.4, .3, .4), (8.93, .15, .25)]) * vel * .5
def punch(vel=1.0, d=.9):
    t = tv(d)
    b1 = np.sin(2 * np.pi * np.cumsum(68 * (1 + 1.2 * np.exp(-t / .025))) / SR) * np.exp(-t / .24)
    b2 = np.sin(2 * np.pi * np.cumsum(104 * (1 + .8 * np.exp(-t / .02))) / SR) * np.exp(-t / .14) * .6
    kn = bpf(rng.standard_normal(len(t)), 90, 400) * np.exp(-t / .045) * .7
    y = b1 + b2 + kn; return (y + .25 * np.tanh(2.5 * y)) * vel

# —— the coins' own sound ——
def clink(v=1.0, gold=True):
    """a coin settling on a coin: very short transient + inharmonic metallic partials (gold a touch brighter than copper)"""
    d = .09; t = tv(d); p = (.94 if gold else .86) + rng.random() * .12
    tr = hpf(rng.standard_normal(len(t)), 3500) * np.exp(-t / .001)
    res = sum(a * np.sin(2 * np.pi * f * p * t + rng.random() * 6) * np.exp(-t / tau)
              for f, a, tau in [(4100, .5, .03), (6350, .35, .02), (8900, .22, .012), (2650, .25, .02), (11800, .1, .008)])
    return (tr * .6 + res) * v
def coin_ring(v=1.0, d=1.6):
    """the hook coin landing alone on wood: a ringing coin (long partials) + a soft wooden knock"""
    t = tv(d)
    ring = sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / tau) for f, a, tau in [(2980, .6, .5), (4620, .4, .35), (7310, .25, .2), (1520, .2, .25)])
    knock = lpf(rng.standard_normal(len(t)), 900) * np.exp(-t / .012) * 1.2 + np.sin(2 * np.pi * 180 * t) * np.exp(-t / .03) * .5
    return (ring * .5 + knock) * v
def air(d, v=1.0, f0=500, f1=2600):
    n = rng.standard_normal(int(d * SR)); out = np.zeros_like(n); blk = 256
    for i in range(0, len(n), blk):
        u = i / len(n); f = f0 * (f1 / f0) ** np.sin(np.pi * u * .5)
        s = max(0, i - 3000); y = sosfilt(sos('band', [f * .7, min(f * 1.4, SR * .45)]), n[s:i + blk]); out[i:i + blk] = y[-(min(blk, len(n) - i)):]
    return out * np.sin(np.pi * np.clip(tv(d) / d, 0, 1)) ** 2 * v

PENTA_G = ['A5', 'B5', 'C#6', 'E6', 'F#6', 'A6', 'B6', 'C#7', 'E7', 'F#7']   # gold ruler: glockenspiel
PENTA_C = ['A4', 'B4', 'C#5', 'E5', 'F#5', 'A5']                              # copper ruler: vibraphone

def foley():
    for e in EV:
        t, ty = e['t'], e['type']
        if ty == 'hook':
            put(FX, coin_ring(1.0), t, .9, -.1)
            for k in range(4): put(FX, clink(.5 / (k + 1)), t + .06 + k * .05, .5)
        elif ty == 'riffle':
            n, d, nc = e['n'], e['d'], e['nc']; dens = n / max(d, .05)
            g = .55 / np.sqrt(max(1.0, dens / 14))
            for k in range(n):
                tl = t + d * ((k + 1) / n) ** .85
                put(FX, clink(.9, gold=k >= nc), tl, g * (.75 + .25 * rng.random()), rng.uniform(-.25, .25))
            put(FX, air(min(.6, d + .15), .5, 2500, 6000), t - .05, .05)
        elif ty == 'feed':
            put(FX, clink(1.0) + lpf(clink(.6), 2200) * .5, t, .42, .2)
        elif ty == 'ruler':
            h = int(e['h']) - 1
            if e['gold']: inst(FX, t, 'glockenspiel', PENTA_G[h % len(PENTA_G)], .6, .42, .24, .25)
            else: inst(FX, t, 'vibraphone_hard', PENTA_C[h % len(PENTA_C)], .8, .45, .3, -.25)
        elif ty == 'stackdone':
            ch = [['A4', 'C#5', 'E5'], ['F#4', 'A4', 'C#5'], ['D4', 'F#4', 'A4']][e['stack']]
            for i, n in enumerate(ch): inst(HIT, t + .02 * i, 'vibraphone_hard', n, 1.6, .42, .32, -.2 + .2 * i)
        elif ty == 'whoosh':
            put(FX, stereo(air(e['d'], e.get('v', .6), 380, 1800)), t, .35)
        elif ty == 'turn':
            put(HIT, stereo(punch(.9)), t, .8)
            inst(HIT, t, 'bass_drum', None, None, .85, .7); inst(HIT, t, 'timpani', 'A2', 2.2, .85, .85)
            for m, p in (('A3', -.3), ('C#4', 0), ('E4', .3)): inst(HIT, t, 'horn', m, 2.4, .75, .5, p)
            inst(HIT, t + .02, 'glockenspiel', 'C#7', 1.2, .6, .35, .4)
            put(HIT, metal_ring(mi('A5'), .45, 2.6), t, .22)
        elif ty == 'tower':
            put(HIT, stereo(punch(1.05)), t, .9)
            inst(HIT, t, 'bass_drum', None, None, .95, .8); inst(HIT, t, 'timpani', 'A2', 2.6, .95, .9)
            for n, p in (('A4', -.25), ('C#5', 0), ('E5', .25)): inst(HIT, t, 'vibraphone_hard', n, 2.0, .65, .45, p)
            inst(HIT, t, 'tubular_bells', 'E5', 3.0, .6, .4, .2)
            put(HIT, metal_ring(mi('E5'), .5, 2.8), t, .25)
        elif ty == 'puck':
            put(HIT, stereo(punch(1.2)), t, 1.0)
            inst(HIT, t, 'bass_drum', None, None, 1.0, .9); inst(HIT, t, 'gran_cassa', 'hit', None, .9, .6); inst(HIT, t, 'timpani', 'A2', 3.0, 1.0, .9)
            inst(HIT, t, 'tubular_bells', 'A4', 4.0, .8, .6, .15); inst(HIT, t, 'tubular_bells', 'E5', 4.0, .6, .4, -.2)
            put(HIT, metal_ring(mi('A3'), .9, 4.0), t, .35); put(HIT, metal_ring(mi('E4') + .1, .4, 3.0), t, .3)
            put(FX, coin_ring(1.0, 2.2), t, .7)
            for k in range(5): put(FX, clink(.5 / (k + 1)), t + .07 + k * .055, .4)
        elif ty == 'end':
            inst(HIT, t, 'harp', 'A3', 3, .45, .45, -.3)

def score():
    # one chord per bar, A major. Bars: 0–1 hook, 2–7 decades 1–2, 8–9 decade 3, 10–12 tower, 13 crane, 14–17 puck + end
    CH = {0: ['A2', 'E3', 'C#4'], 1: ['A2', 'E3', 'B3'], 2: ['A2', 'E3', 'C#4'], 3: ['F#2', 'C#3', 'A3'], 4: ['D3', 'A3', 'F#4'], 5: ['E3', 'B3', 'G#4'],
          6: ['A2', 'E3', 'C#4'], 7: ['F#2', 'C#3', 'A3'], 8: ['D3', 'A3', 'F#4'], 9: ['E3', 'B3', 'G#4'], 10: ['F#2', 'C#3', 'A3'], 11: ['D3', 'A3', 'F#4'],
          12: ['A2', 'E3', 'C#4'], 13: ['D3', 'A3', 'F#4'], 14: ['A2', 'E3', 'C#4'], 15: ['E3', 'B3', 'G#4'], 16: ['A2', 'E3', 'C#4'], 17: ['A2', 'E3', 'C#4']}
    ROOT = {b: c[0] for b, c in CH.items()}
    nb = int(DUR / BAR) + 1
    # 1) bed: synth pad + bowed vibraphone (A3 and up); the hook bar stays almost empty
    for b in range(nb):
        t = q(b); d = BAR + .4
        put(MUS, stereo(pad([mi(n) for n in CH[b]], d, .18 if b < 1 else .32, 1300 if b < 8 else 1900)), t, .9)
        if b >= 1:
            for n in [n for n in CH[b] if mi(n) >= mi('A3')]: inst(MUS, t, 'vibraphone_bowed', n, d, .38, .3, rng.uniform(-.4, .4), attack=.3)
    # 2) the hook: one vibraphone note after the coin lands, a second as the stack starts
    inst(MUS, T['coin1'] + .05, 'vibraphone_hard', 'E5', 2.2, .5, .5, .1)
    inst(MUS, q(1, 2), 'vibraphone_hard', 'C#5', 1.6, .4, .4, -.1)
    # 3) pulse: bass quarters → eighths; marimba eighths → sixteenths (from the third decade on)
    for b in range(2, 17):
        sub = 1 if b < 10 else .5
        k = 0
        while k * sub < 4:
            t = q(b, k * sub)
            mute = any(a <= t < a + .5 for a in (T['suck1'], T['suck2'], T['suck3']))
            if not mute and b < 16: put(PUL, stereo(bass(mi(ROOT[b]) - 12, BEAT * sub * .9, .55 if (k * sub) % 1 == 0 else .4)), t, 1.0)
            k += 1
        arp = [mi(n) + 12 for n in CH[b]] + [mi(CH[b][1]) + 24]
        div = .5 if b < 8 else .25
        if b >= 13: div = .5
        if b >= 15: continue
        k = 0
        while k * div < 4:
            t = q(b, k * div)
            if not any(a <= t < a + .45 for a in (T['suck1'], T['suck2'], T['suck3'])):
                m = arp[(k * (3 if b >= 10 else 1)) % len(arp)]
                inst(PUL, t, 'marimba', int(m), .4, .42 if k % 2 == 0 else .3, .5, .35 if k % 2 else -.35)
            k += 1
    # 4) the tower: a glockenspiel line climbs over the feed (one note per beat)
    line = ['A5', 'B5', 'C#6', 'E6', 'F#6', 'E6', 'A6', 'B6']
    for i, n in enumerate(line): inst(MUS, T['feed'][0] + i * BEAT, 'glockenspiel', n, .8, .4, .22, .2)
    # 5) the crane: horns + cellos; the end: harp arpeggio and a bowed final chord
    for n, p in (('A2', -.3), ('E3', 0), ('C#4', .3)): inst(MUS, T['crane'], 'horn', n, BAR * 1.0, .5, .3, p, attack=.5)
    inst(MUS, T['crane'], 'cellos', 'A2', BAR * 1.0, .45, .28, -.2, attack=.6)
    for i, n in enumerate(['A3', 'C#4', 'E4', 'A4', 'B4', 'C#5', 'E5', 'A5']):
        inst(MUS, T['puck'] + .9 + i * BEAT * .5, 'harp', n, 2.4, .45, .42, -.3 + .08 * i)
    for n in ('A4', 'C#5', 'E5'): inst(MUS, T['end'], 'vibraphone_bowed', n, 4.5, .42, .36, 0, attack=.4)

def bed():
    n = rng.standard_normal(N); b = lpf(np.cumsum(n) / 200, 300)
    air_ = lpf(hpf(n, 200), 3000)
    x = (b / (np.abs(b).max() + 1e-9) * .4 + air_ / (np.abs(air_).max() + 1e-9) * .25)
    BED[:] += stereo(x)[:N] * .5

def voice():
    for v in TL['VO']:
        x, sr = sf.read(os.path.join(HERE, 'voice/out', v['id'] + '.wav'))
        if x.ndim > 1: x = x.mean(1)
        x = soxr.resample(x, sr, SR); x = hpf(x, 80)
        x = X.compress(x / (np.abs(x).max() + 1e-9) * .9, thr=.25, ratio=3.0, att=.003, rel=.09)
        put(VOX, stereo(x, .0002), v['t'])

def lufs(x):
    import subprocess, tempfile, re
    f = os.path.join(tempfile.mkdtemp(), 'm.wav'); sf.write(f, x.astype(np.float32), SR)
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1])
def true_peak(x): return float(np.abs(soxr.resample(x, SR, 4 * SR)).max())
def tp_limit(x, ceil):
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    up = np.abs(soxr.resample(x, SR, 4 * SR)).max(1); n = len(x)
    pk = np.pad(up, (0, max(0, n * 4 - len(up))))[:n * 4].reshape(-1, 4).max(1)
    g0 = np.minimum(1.0, ceil / np.maximum(pk, 1e-9)); look = int(.004 * SR)
    g = uniform_filter1d(-maximum_filter1d(-g0, 2 * look + 1), look); g = np.minimum(g, -maximum_filter1d(-g0, 3))
    return x * g[:, None]
def rms(x): return float(np.sqrt(np.mean(x ** 2) + 1e-12))

def main():
    score(); foley(); bed(); voice()
    from scipy.ndimage import uniform_filter1d, maximum_filter1d
    mus = S.room(MUS, .6, .24); pul = S.room(PUL, .35, .15); hit = S.room(HIT, .7, .26); fx = S.room(FX, .25, .1)
    v = np.abs(VOX).mean(1)
    env = uniform_filter1d(maximum_filter1d(v, int(.12 * SR)), int(.15 * SR)); env = np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
    # suck-outs: music and foley drop away before each designed impact; the impact lands after it
    for a_, b_ in ((T['suck1'], T['turn'] - .01), (T['suck2'], T['land4'] - .01), (T['suck3'], T['puck'] - .01)):
        i0, i1 = int(a_ * SR), int(b_ * SR); f = int(.06 * SR)
        g = np.ones(N); g[i0:i0 + f] = np.linspace(1, .03, f); g[i0 + f:i1] = .03
        for buf in (mus, pul, fx): buf *= g[:, None]
        hit *= np.where(np.arange(N)[:, None] < i1, np.maximum(g, .2)[:, None], 1)
    speaking = env > .5
    vr = rms(VOX[speaking])
    def act(x):
        m = x.mean(1); w = int(.05 * SR); n_ = len(m) // w; r = np.sqrt((m[:n_ * w].reshape(n_, w) ** 2).mean(1)); on = r > r.max() * .03
        return float(np.sqrt((r[on] ** 2).mean()))
    g_mus = vr / act(mus) * 10 ** (-10 / 20); g_pul = vr / act(pul) * 10 ** (-11 / 20)
    g_fx = vr / act(fx) * 10 ** (-8.5 / 20); g_hit = vr / act(hit) * 10 ** (-3 / 20); g_bed = vr / act(BED) * 10 ** (-28 / 20)
    duck = lambda k: (1 - k * env)[:, None]
    stems = {'music': mus * g_mus * duck(.4), 'pulse': pul * g_pul * duck(.3), 'fx': fx * g_fx * duck(.15), 'hits': hit * g_hit, 'beds': BED * g_bed, 'voice': VOX}
    shelf = 10 ** (-5 / 20)
    for k in ('music', 'pulse', 'hits', 'beds', 'fx'):
        x = hpf(stems[k], 44 if k == 'hits' else 36, 4 if k == 'hits' else 2); stems[k] = x - (1 - shelf) * lpf(x, 62, 2)
    bus = stems['music'] + stems['pulse'] + stems['fx'] + stems['beds']
    lvl = np.sqrt(uniform_filter1d((bus ** 2).max(1), int(.012 * SR))); thr = 10 ** (-12 / 20) * np.percentile(lvl, 99.9)
    g = np.where(lvl > thr, (thr + (lvl - thr) / 2.5) / np.maximum(lvl, 1e-9), 1.0); g = uniform_filter1d(-maximum_filter1d(-g, int(.008 * SR)), int(.03 * SR))
    mix = (bus * g[:, None] + stems['hits'] + stems['voice'])[:int(DUR * SR)]
    fade = int(.8 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    for _ in range(3):
        I = lufs(mix); mix = mix * 10 ** ((-14.4 - I) / 20); mix = tp_limit(mix, 10 ** (-4.6 / 20))
    print(f'master: {lufs(mix):.2f} LUFS, true peak {20 * np.log10(true_peak(mix)):.2f} dBTP')
    os.makedirs(os.path.join(HERE, 'out/stems'), exist_ok=True)
    sf.write(os.path.join(HERE, 'out/mix.wav'), mix.astype(np.float32), SR)
    for name, b in stems.items(): sf.write(os.path.join(HERE, 'out/stems', name + '.wav'), b[:int(DUR * SR)].astype(np.float32), SR)
    for k in ('music', 'pulse', 'fx', 'hits', 'beds'):
        print(f'  {k:6s} {20 * np.log10(act(stems[k][:int(DUR * SR)]) / vr):+.1f} dB vs voice')
    json.dump(sorted(USED), open(os.path.join(HERE, 'out/instruments.json'), 'w'))
    print('instruments:', ', '.join(sorted(USED)))
    for line in S.credits(sorted(USED)): print('  credit:', line)

if __name__ == '__main__':
    main()
