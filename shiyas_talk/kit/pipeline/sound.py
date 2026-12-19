"""The house sound palette. cues.py imports this and places sounds on frames with S().

All sounds are synthesised here, so every reel has the same family of effects, tuned to D major (the key of the score).
    S(frame, sound, gain, pan=0, reverb=.35)      pan -1 left .. 1 right, toward where the graphic is on screen

    popx(f=520)             soft pop: a card or prop appears. Higher f for smaller things; rising f for a series (480, 570, 720)
    whoosh(d, lo, hi, peak) air movement: something travels or a chapter turns. Place it 3-9 frames before the arrival
    coin()                  small metal clink: money, an amount landing. Several in a row for a shower
    bell(note, d)           soft chime: a reveal or a light switching on. Notes of D major only: 62 66 69 74 78 81 86 90
    tick(f)                 tiny click: a count-up, a list row, a button
    thud()                  short low hit: a stamp, a hard "no", something set down
    boom()                  deep soft hit: the title and the main reveal. At most three a reel
    slide(f0, f1, d)        pitch glide: power down (620 -> 130) or power up (180 -> 540)
    knock(f), creak(d)      wood: a box rattles, a lid opens
    chapters(frames)        the whoosh under each chapter light leak

Gains used in the reference reel: pops .15-.2, whooshes .08-.15, coins .03-.1, bells .05-.1, ticks .045-.1, thuds .12-.24, booms .13-.26.
"""
import numpy as np
from scipy.signal import butter, sosfilt
from common import edl, opt

sr = 48000
TOT = edl()['total'] + opt('TAIL', 49)        # frames in the finished reel
N = TOT * 1600
rng = np.random.default_rng(7)
F = lambda f: f / 30
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=sr, output='sos'), x)
lp = lambda x, a: sosfilt(butter(2, a, 'low', fs=sr, output='sos'), x)
hp = lambda x, a: sosfilt(butter(2, a, 'high', fs=sr, output='sos'), x)
tt = lambda d: np.arange(int(d * sr)) / sr
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
# small warm room shared by all effects
ir = np.stack([lp(rng.standard_normal(int(1.9 * sr)), 6500) * np.exp(-tt(1.9) * 3.6) for _ in (0, 1)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))


def env(n, a, r):
    e = np.ones(n); A = int(a * sr); R = min(int(r * sr), n - 1); e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R) ** 1.6; return e


fx = np.zeros((2, N)); fxr = np.zeros((2, N))


def put(b, x, t, g=1, pan=0):
    i = int(t * sr)
    if i < 0: x = x[-i:]; i = 0
    if i >= N: return
    x = x[:N - i]
    if len(x): b[0, i:i + len(x)] += x * g * np.cos((pan + 1) * np.pi / 4) * 1.2; b[1, i:i + len(x)] += x * g * np.sin((pan + 1) * np.pi / 4) * 1.2


def S(f, x, g, pan=0, r=.35):
    put(fx, x, F(f), g, pan); put(fxr, x, F(f), g * r, -pan)


def whoosh(d=.5, a=500, b=4200, peak=.55):
    n = rng.standard_normal(int(d * sr)); t = np.linspace(0, 1, len(n)); o = np.zeros(len(n)); K = 14
    for i in range(K):
        c = a * (b / a) ** (i / (K - 1)); w = np.exp(-((t - i / (K - 1)) * K / 2.2) ** 2); o += bp(n, c * .75, min(c * 1.35, 20000)) * w
    e = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.6); return o * e * .55


popx = lambda f=520: (lambda t: np.sin(2 * np.pi * (f * t + f * .018 * (1 - np.exp(-t * 60)) * 1)) * np.exp(-t * 34) * env(len(t), .002, .02))(tt(.16))
bell = lambda n, d=1.4: (lambda t: sum(a * np.sin(2 * np.pi * mid(n) * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 3.2), (2.0, .5, 4.5), (2.76, .22, 7), (5.4, .1, 12))))(tt(d)) * env(int(d * sr), .002, .2)
tick = lambda f=2100: (lambda t: np.sin(2 * np.pi * f * t) * np.exp(-t * 140))(tt(.05))
boom = lambda: (lambda t: np.sin(2 * np.pi * (42 * t + 7 * (1 - np.exp(-t * 18)))) * np.exp(-t * 4.2))(tt(1.1))
thud = lambda: (lambda t: np.sin(2 * np.pi * (70 * t + 5 * (1 - np.exp(-t * 40)))) * np.exp(-t * 16) + .25 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 40))(tt(.35))
knock = lambda f=210: (lambda t: (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t * 55) + .35 * bp(rng.standard_normal(len(t)), 700, 2600) * np.exp(-t * 90))(tt(.14))


def slide(a, b, d):
    t = tt(d); f = a * (b / a) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / sr) * env(len(t), .01, d * .5)


def creak(d=.5):
    t = tt(d); f = 95 + 60 * t / d + 12 * np.sin(2 * np.pi * 7 * t); p = np.cumsum(f) / sr; return bp(2 * (p % 1) - 1, 500, 2600) * env(len(t), .04, .2) * (.6 + .4 * np.sin(2 * np.pi * 23 * t))


_cr = np.random.default_rng(5)


def coin():
    """small real-metal clink: inharmonic disc modes, three quick contacts, no musical pitch"""
    n = int(.34 * sr); t = np.arange(n) / sr; o = np.zeros(n); base = _cr.uniform(.92, 1.1)
    for d, a in ((0, 1), (_cr.uniform(.028, .045), .55), (_cr.uniform(.075, .11), .3)):
        i = int(d * sr); q = t[:n - i]; b = base * _cr.uniform(.985, 1.015)
        for f, g, k in ((2730, .55, 30), (4110, 1, 36), (5980, .7, 48), (7560, .42, 60), (9870, .25, 80)): o[i:] += a * g * np.sin(2 * np.pi * f * b * _cr.uniform(.994, 1.006) * q + _cr.uniform(0, 6)) * np.exp(-q * k)
        o[i:] += a * .5 * hp(_cr.standard_normal(n - i), 3000) * np.exp(-q * 420)
    o = lp(o, 7200); return o / np.abs(o).max() * .42 * env(n, .0006, .08)


def chapters(frames):
    """the whoosh that carries each chapter light leak; it peaks on the cut"""
    for c in frames: S(c - 9, whoosh(.62, 350, 4800, .5), .15)
