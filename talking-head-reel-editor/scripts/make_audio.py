"""Sound design v2: synthesised locally (numpy + numba), no samples.

Design rules after the first pass was judged harsh / "vibrating":
  - no amplitude-modulated noise (the old paper effect had an 85 Hz flutter = buzz)
  - noise only as smooth band-passed swishes; everything else is tonal and tuned to
    the music's key (D minor), so effects sit inside the bed instead of on top of it
  - short low end (no sub tails), soft 2-4 ms attacks, a little room on every sound

usage: make_audio.py <out_dir> <edit.json> <work_dir>
"""
import json
import os
import sys
import wave

import numpy as np
from numba import njit

SR = 48000
out = sys.argv[1]
edit = json.load(open(sys.argv[2], encoding="utf-8"))
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(11)
TAU = 2 * np.pi


def t(d):
    return np.arange(int(d * SR)) / SR


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


@njit(cache=True)
def _svf(x, fc, q, mode):
    y = np.zeros_like(x)
    ic1 = 0.0
    ic2 = 0.0
    k = 1.0 / q
    for i in range(len(x)):
        g = np.tan(np.pi * fc[i] / 48000.0)
        a1 = 1.0 / (1.0 + g * (g + k))
        a2 = g * a1
        a3 = g * a2
        v3 = x[i] - ic2
        v1 = a1 * ic1 + a2 * v3
        v2 = ic2 + a2 * ic1 + a3 * v3
        ic1 = 2 * v1 - ic1
        ic2 = 2 * v2 - ic2
        if mode == 0:
            y[i] = v2
        elif mode == 1:
            y[i] = k * v1  # unity-gain band-pass
        else:
            y[i] = x[i] - k * v1 - v2
    return y


def filt(x, fc, q=0.707, mode="lp"):
    fc = np.clip(np.broadcast_to(np.asarray(fc, np.float64), x.shape), 20, 20000).copy()
    return _svf(np.ascontiguousarray(x, np.float64), fc, float(q), {"lp": 0, "bp": 1, "hp": 2}[mode])


def st(x, pan=0.5):
    """mono -> stereo, equal power; pan may be an array."""
    p = np.asarray(pan) * np.pi / 2
    return np.stack([x * np.cos(p), x * np.sin(p)], 1) * np.sqrt(2) * 0.7071


def conv(a, b):
    n = len(a) + len(b) - 1
    N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(a, N) * np.fft.rfft(b, N), N)[:n]


_irs = {}


def ir(rt, bright):
    key = (rt, bright)
    if key not in _irs:
        r = np.random.default_rng(int(rt * 1000) + bright)
        n = int(rt * 1.25 * SR)
        tt = np.arange(n) / SR
        chs = []
        for _ in range(2):
            z = r.standard_normal(n) * np.exp(-6.91 * tt / rt) * np.minimum(1, tt / 0.006)
            z = filt(filt(z, bright, 0.707, "lp"), 300, 0.707, "hp")
            chs.append(z / np.sqrt((z**2).sum()))
        _irs[key] = np.stack(chs, 1)
    return _irs[key]


def reverb(x, wet=0.2, rt=0.6, bright=5000):
    """x: (n, 2). Returns dry + wet with the tail appended."""
    h = ir(rt, bright)
    y = np.zeros((len(x) + len(h) - 1, 2))
    y[: len(x)] = x
    for c in range(2):
        y[:, c] += wet * conv(x[:, c], h[:, c])
    return y


def fade_out(x, d=0.02):
    n = min(len(x), int(d * SR))
    x = x.copy()
    x[-n:] *= np.linspace(1, 0, n)[:, None] if x.ndim == 2 else np.linspace(1, 0, n)
    return x


def save(name, x, peak=0.9):
    x = np.asarray(x, np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = fade_out(x, 0.03)
    x = x / (np.max(np.abs(x)) or 1) * peak
    with wave.open(os.path.join(out, name), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


# ------------------------------------------------------------------ effects
def swish(d=0.30, f=(500, 2400, 900), q=1.3, pan=(0.3, 0.7), peak_at=0.45, wet=0.12):
    """Smooth airy movement: band-passed noise whose centre rises then falls. No flutter."""
    tt = t(d)
    u = tt / d
    fc = np.where(u < peak_at, f[0] * (f[1] / f[0]) ** (u / peak_at), f[1] * (f[2] / f[1]) ** ((u - peak_at) / (1 - peak_at)))
    n = filt(rng.standard_normal(len(tt)), 6500, 0.707, "lp")
    x = filt(filt(n, fc, q, "bp"), 220, 0.707, "hp")
    env = np.sin(np.pi * np.clip(u ** (np.log(0.5) / np.log(peak_at)), 0, 1)) ** 2
    return reverb(st(x * env, np.linspace(pan[0], pan[1], len(tt))), wet, 0.35)


def pop(f, d=0.12):
    """Round, pitched UI pop: sine that drops into its note in ~15 ms."""
    tt = t(d)
    ph = TAU * np.cumsum(f * (1 + 0.8 * np.exp(-tt * 75))) / SR
    x = (np.sin(ph) + 0.22 * np.sin(2 * ph) * np.exp(-tt * 55)) * np.minimum(1, tt / 0.003) * np.exp(-tt * 36)
    x += 0.06 * filt(rng.standard_normal(len(tt)), 2600, 1.2, "bp") * np.exp(-tt * 320)
    return reverb(st(x), 0.10, 0.25)


def tap(seed):
    """Soft key tap for the typing animation."""
    r = np.random.default_rng(seed)
    tt = t(0.045)
    x = filt(r.standard_normal(len(tt)), 1500 + 500 * r.random(), 2.0, "bp") * np.exp(-tt * 230)
    x += 0.35 * np.sin(TAU * (520 + 120 * r.random()) * tt) * np.exp(-tt * 170)
    return st(x * np.minimum(1, tt / 0.0015))


def hit():
    """Title impact: short thump (no sub tail) + a soft D-A chord pluck so it has a note."""
    tt = t(0.75)
    ph = TAU * np.cumsum(84 + 90 * np.exp(-tt * 45)) / SR
    body = 0.7 * (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.exp(-tt * 27) * np.minimum(1, tt / 0.003)
    knock = 0.7 * filt(rng.standard_normal(len(tt)), 260, 1.4, "bp") * np.exp(-tt * 80)
    top = 0.10 * filt(rng.standard_normal(len(tt)), 3000, 0.8, "bp") * np.exp(-tt * 230)
    stab = sum(a * (np.sin(TAU * f * tt) + 0.3 * np.sin(TAU * 2 * f * tt) * np.exp(-tt * 12)) for f, a in [(midi(50), 0.5), (midi(57), 0.4), (midi(62), 0.3)])
    stab = stab * np.exp(-tt * 8) * np.minimum(1, tt / 0.004)
    dry = st(body + knock + top)
    wetb = reverb(st(0.5 * stab), 0.35, 0.8)
    y = np.zeros_like(wetb)
    y[: len(dry)] += dry
    return y + wetb


def bell(f, d=1.0, bright=1.0):
    tt = t(d)
    parts = [(1, 1.0, 6.5), (2.0, 0.26 * bright, 10), (3.01, 0.11 * bright, 14), (4.2, 0.04 * bright, 20)]
    x = sum(a * np.sin(TAU * f * r * tt) * np.exp(-tt * dk) for r, a, dk in parts)
    return x * np.minimum(1, tt / 0.0025)


def chime(notes, gap=0.075, d=1.0, wet=0.3):
    """Soft mallet chime; one or more notes in the key."""
    n = int((d + gap * len(notes)) * SR)
    x = np.zeros(n)
    for i, m in enumerate(notes):
        b = bell(midi(m), d) * (1.0 if i == len(notes) - 1 else 0.8)
        a = int(i * gap * SR)
        x[a : a + len(b)] += b[: n - a]
    return reverb(st(x), wet, 0.9)


def scratch():
    """Two quick marker strokes for the hand-drawn X (0.15 s apart, like the drawing)."""
    n = int(0.34 * SR)
    y = np.zeros((n, 2))
    for i, (f0, f1, pan) in enumerate([(1500, 2900, (0.35, 0.6)), (2700, 1400, (0.65, 0.4))]):
        tt = t(0.14)
        u = tt / 0.14
        x = filt(rng.standard_normal(len(tt)), f0 * (f1 / f0) ** u, 2.2, "bp")
        env = np.minimum(1, tt / 0.012) * np.minimum(1, (0.14 - tt) / 0.035) * (0.75 + 0.25 * u if i == 0 else 1.0)
        a = int(i * 0.15 * SR)
        s = st(x * env, np.linspace(pan[0], pan[1], len(tt)))
        y[a : a + len(s)] += s
    return reverb(y, 0.08, 0.25)


def flick():
    """Tiny rising breath for the white-flash content switches."""
    d = 0.15
    tt = t(d)
    u = tt / d
    x = filt(rng.standard_normal(len(tt)), 1100 * (4.2 ** u), 1.2, "bp") * u**2.2 * np.minimum(1, (d - tt) / 0.014)
    return reverb(st(x), 0.18, 0.3)


def rise(d=0.63):
    """Tonal lift into the palm light: A3 gliding to D5 with a little air."""
    tt = t(d)
    u = tt / d
    ph = TAU * np.cumsum(midi(57) * (midi(74) / midi(57)) ** (u**1.4)) / SR
    x = (np.sin(ph) + 0.3 * np.sin(2 * ph)) * u**2.4
    x += 0.35 * filt(rng.standard_normal(len(tt)), 900 * 4.5**u, 1.0, "bp") * u**2.6
    return reverb(st(x * np.minimum(1, (d - tt) / 0.02)), 0.2, 0.5)


def shimmer():
    """Palm light switching on: quick rising D-minor arpeggio + sparkles + warm swell."""
    d = 1.5
    n = int(d * SR)
    x = np.zeros((n, 2))
    for i, m in enumerate([74, 81, 86, 89, 93]):
        b = bell(midi(m), 0.9, 0.7) * (0.9 - 0.08 * i)
        a = int(i * 0.042 * SR)
        s = st(b, 0.35 + 0.075 * i)
        x[a : a + len(s)] += s[: n - a]
    r = np.random.default_rng(5)
    for _ in range(9):  # sparkles
        f = midi(r.choice([98, 101, 105, 108]))
        tt = t(0.12)
        g = np.sin(TAU * f * tt) * np.exp(-tt * 40) * np.minimum(1, tt / 0.002) * 0.10
        a = int((0.12 + 0.55 * r.random()) * SR)
        x[a : a + len(g)] += st(g, r.random())
    tt = t(1.0)
    warm = (np.sin(TAU * midi(50) * tt) + 0.5 * np.sin(TAU * midi(57) * tt)) * np.minimum(1, tt / 0.05) * np.exp(-tt * 3.2) * 0.32
    x[: len(warm)] += st(warm)
    return reverb(x, 0.38, 1.2)


def holo_on():
    """Hologram boot: harmonic sweep A2->A4 opening up, three data blips, soft D5 chord tail."""
    d = 1.25
    n = int(d * SR)
    tt = t(d)
    sw = np.minimum(tt / 0.42, 1)
    chs = []
    for det in (0.9985, 1.0015):
        ph = TAU * np.cumsum(110 * det * 4**sw) / SR
        s = sum(np.sin(k * ph) / k for k in (1, 2, 3, 4))
        s = filt(s, 500 * 10 ** (sw * 0.95), 1.1, "lp")
        chs.append(s * np.minimum(1, tt / 0.03) * np.where(tt < 0.42, 1, np.exp(-(tt - 0.42) * 9)) * 0.5)
    x = np.stack(chs, 1)
    for i, m in enumerate([93, 96, 100]):  # A6 C7 E7
        bt = t(0.05)
        b = np.sin(TAU * midi(m) * bt) * np.minimum(1, bt / 0.003) * np.minimum(1, (0.05 - bt) / 0.012) * 0.16
        a = int((0.40 + 0.075 * i) * SR)
        x[a : a + len(b)] += st(b, 0.3 + 0.2 * i)
    air = filt(rng.standard_normal(n), 2500 * 2.6**sw, 0.9, "bp") * np.sin(np.pi * np.clip(tt / 0.6, 0, 1)) ** 2 * 0.10
    x += st(air)
    pt = t(0.8)
    pad = sum(np.sin(TAU * midi(m) * pt) * a for m, a in [(62, 0.5), (69, 0.4), (74, 0.35), (77, 0.2)]) * np.minimum(1, pt / 0.08) * np.exp(-pt * 3.4) * 0.24
    a = int(0.40 * SR)
    x[a : a + len(pad)] += st(pad)[: n - a]
    return reverb(x, 0.3, 1.0)


P = {"f": 65, "a": 69, "c": 72, "d": 74}  # F4 A4 C5 D5
for k, m in P.items():
    save(f"pop_{k}.wav", pop(midi(m)))
for i in range(4):
    save(f"tap{i}.wav", tap(20 + i))
save("swish.wav", swish())
save("swish_b.wav", swish(0.24, (900, 3000, 1500), 1.0, (0.7, 0.35)))
save("swish_long.wav", swish(0.52, (350, 2600, 600), 1.2, (0.2, 0.8), 0.5))
save("swish_down.wav", swish(0.34, (2600, 2900, 500), 1.2, (0.6, 0.4), 0.12))
save("hit.wav", hit())
save("chime_a.wav", chime([81]))  # A5
save("chime_c.wav", chime([84]))  # C6
save("chime_up.wav", chime([81, 86]))  # A5 -> D6
save("scratch.wav", scratch())
save("flick.wav", flick())
save("rise.wav", rise())
save("shimmer.wav", shimmer())
save("holo_on.wav", holo_on())

# ------------------------------------------------------------------ music bed
# Pinned to the edit (v3 structure):
#   0 .. B      cold open (palm light, hologram): free-time chords + a light pulse counting in
#   B .. E      the explanation: exactly 15 bars, groove enters on bar 0 with the collage hook
#   E .. E+bar  closing page builds (bar 15, busier), then the final chord lands with
#               "FOLLOW for more" (bar 16) and rings for two seconds
FPS = 30
cues = edit["cues"]
B = cues["bodyStart"] / FPS
E = cues["cutEnd"] / FPS
bar = (E - B) / 15
beat = bar / 4
DUR = E + bar + 2.6
N = int(DUR * SR)
_cl = cues.get("cleanLine", cues.get("l5"))  # optional cue: a line that should play clean (drums step back)
CLEAN = int(round(((_cl - 6) / FPS - B) / bar)) if _cl is not None else -1
_ti = cues.get("coldOpenTitle", cues.get("skillsThrough"))  # optional cue: the cold open's payoff title
TITLE = (_ti + 3) / FPS if _ti is not None else max(0.5, B * 0.8)
print(f"music: {60 / beat:.1f} bpm, bar 0 at {B:.2f}s, closing page at {E:.2f}s, follow at {E + bar:.2f}s, clean bar {CLEAN}")

dry = np.zeros((N, 2))  # drums + bass
send = np.zeros((N, 2))  # keys / pad / lead -> reverb


def add(buf, x, at, gain=1.0, pan=0.5):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    if x.ndim == 1:
        x = st(x, pan)
    x = x[: N - i]
    buf[i : i + len(x)] += x * gain


def ep(f, d, vel=1.0):
    """FM electric piano: warm, bell-ish attack that mellows as it decays."""
    tt = t(d)
    idx = 1.5 * vel * np.exp(-tt * 5.5) + 0.3
    x = np.sin(TAU * f * tt + idx * np.sin(TAU * f * tt)) + 0.10 * vel * np.sin(TAU * 4 * f * tt) * np.exp(-tt * 18)
    return x * np.minimum(1, tt / 0.004) * np.exp(-tt * (1.3 + f / 1100)) * np.minimum(1, (d - tt) / 0.06)


def pad(f, d):
    tt = t(d)
    x = np.sin(TAU * f * 0.997 * tt) + np.sin(TAU * f * 1.003 * tt + 1.0) + 0.18 * np.sin(TAU * 2 * f * tt)
    return x * np.sin(np.pi * np.clip(tt / 0.7, 0, 0.5)) ** 2 * np.minimum(1, (d - tt) / 0.7)


def bass(f, d):
    tt = t(d)
    x = np.sin(TAU * f * tt) + 0.45 * np.sin(TAU * 2 * f * tt) + 0.18 * np.sin(TAU * 3 * f * tt)
    return np.tanh(1.3 * x) * np.minimum(1, tt / 0.008) * np.exp(-tt * 2.2) * np.minimum(1, (d - tt) / 0.04)


def pluck(f, d=0.5):
    tt = t(d)
    x = np.sin(TAU * f * tt) + 0.3 * np.sin(TAU * 2 * f * tt) * np.exp(-tt * 14) + 0.1 * np.sin(TAU * 3 * f * tt) * np.exp(-tt * 22)
    return x * np.minimum(1, tt / 0.003) * np.exp(-tt * 7.5)


def kick():
    tt = t(0.2)
    ph = TAU * np.cumsum(50 + 75 * np.exp(-tt * 38)) / SR
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.exp(-tt * 19) * np.minimum(1, tt / 0.002)


def snap():
    n = int(0.12 * SR)
    x = np.zeros(n)
    for k, g in enumerate([0.5, 0.7, 1.0]):
        tt = t(0.09)
        b = filt(rng.standard_normal(len(tt)), 1900, 1.3, "bp") * np.exp(-tt * 70) * g
        a = int(k * 0.009 * SR)
        x[a : a + len(b)] += b[: n - a]
    return x


def hat(dk=120):
    tt = t(0.06)
    return filt(rng.standard_normal(len(tt)), 7000, 0.707, "hp") * np.exp(-tt * dk) * np.minimum(1, tt / 0.001)


def shaker():
    tt = t(0.07)
    return filt(rng.standard_normal(len(tt)), 5200, 1.0, "bp") * np.minimum(1, tt / 0.012) * np.exp(-np.maximum(0, tt - 0.012) * 60)


def lift(d):
    tt = t(d)
    u = tt / d
    return st(filt(rng.standard_normal(len(tt)), 700 * 5**u, 1.0, "bp") * u**3 * np.minimum(1, (d - tt) / 0.02))


# Dm9 - Bbmaj7 - Fmaj7 - C6/9
CH = [[50, 57, 60, 64, 65], [46, 53, 57, 62, 65], [41, 57, 60, 64, 69], [48, 55, 60, 62, 69]]
BS = [38, 34, 41, 36]
K, SN, HT, HO, SH = kick(), snap(), hat(), hat(45), shaker()
sw = 0.018  # light swing on the off 8ths


def chord(at, ch, d, vel=1.0, gain=0.085):
    for j, n in enumerate(ch):
        add(send, ep(midi(n), d, vel), at + j * 0.014, gain * (1.0 if j else 1.15), 0.34 + 0.08 * j)


if B > 1.5:  # only when the edit has a cold open before the main groove
    # ---- cold open: Dm9 under the light, lift to Bbmaj7 as "all of this is SKILLS" lands
    for n in CH[0][1:]:
        add(send, pad(midi(n + 12), TITLE + 0.8), 0.0, 0.017, 0.5)
    for n in CH[1][1:]:
        add(send, pad(midi(n + 12), B - TITLE + 0.9), TITLE - 0.3, 0.017, 0.5)
    chord(0.04, CH[0], 3.2, 0.9)
    add(dry, bass(midi(38), 2.0), 0.04, 0.15)
    chord(TITLE, CH[1], B - TITLE + 0.2, 1.0, 0.095)
    add(dry, bass(midi(34), B - TITLE), TITLE, 0.17)
    nb = int((B - 0.5) / beat)
    for n in range(nb, 0, -1):  # count-in pulse on the grid that starts at B
        tb = B - n * beat
        add(dry, HT, tb, 0.016, 0.63)
        add(dry, HT, tb + beat / 2 + sw, 0.024, 0.63)
        if n <= 8 and n % 2 == 0:
            add(dry, K, tb, 0.2 + 0.012 * (8 - n))
    for k, n in enumerate([69, 72]):
        add(send, pluck(midi(n)), B - (2 - k) * beat, 0.07, 0.55 + 0.1 * k)
    add(dry, lift(beat * 2), B - beat * 2, 0.05)

LEAD = {2: [(3.0, 72), (3.5, 74)], 4: [(3.0, 69), (3.5, 65)], 6: [(2.5, 69), (3.0, 72), (3.5, 74)], 10: [(2.5, 77), (3.0, 74), (3.5, 72)], 12: [(2.0, 74), (2.5, 72), (3.5, 69)], 14: [(2.5, 69), (3.0, 72), (3.5, 74)], 15: [(0, 74), (1, 77), (2, 81), (3, 84), (3.5, 86)]}

for b in range(17):
    t0 = B + b * bar
    ch = CH[b % 4]
    last = b == 16
    clean = b == CLEAN
    closing = b == 15
    full = not (clean or last)
    if last:  # final chord with "FOLLOW for more"
        chord(t0, CH[0] + [69, 74], 3.0, 1.0, 0.11)
        for n in CH[0][1:]:
            add(send, pad(midi(n + 12), 2.5), t0, 0.022)
        add(dry, bass(midi(38), 2.2), t0, 0.2)
        add(dry, K, t0, 0.38)
        add(send, st(SN, 0.54), t0, 0.07)
        continue
    chord(t0, ch, bar * 0.98, 1.0 if full else 0.8)
    chord(t0 + 2.5 * beat, [n + 12 for n in ch[2:]], beat * 1.4, 0.6, 0.05)
    for n in ch[1:]:
        add(send, pad(midi(n + 12), bar + 0.7), t0 - 0.2, 0.017)
    bn = midi(BS[b % 4])
    add(dry, bass(bn, beat * 1.5), t0, 0.19)
    if not clean:
        add(dry, bass(bn, beat * 1.0), t0 + 2.5 * beat, 0.16)
    if full and b % 2 == 1:
        add(dry, bass(midi(BS[(b + 1) % 4] + (2 if b % 4 == 1 else -2)), beat * 0.45), t0 + 3.5 * beat, 0.12)
    if full:
        for at in ((0, 1, 2, 3) if closing else (0, 2.5)):
            add(dry, K, t0 + at * beat, 0.36)
        for at in (1, 3):
            add(send, st(SN, 0.54), t0 + at * beat, 0.10)
        if closing:  # little fill into the final chord
            for at, g in ((3.5, 0.07), (3.75, 0.09)):
                add(send, st(SN, 0.5), t0 + at * beat, g)
    for s_ in range(8):
        off = s_ % 2 == 1
        add(dry, HO if (s_ == 7 and (b % 2 == 1) and full) else HT, t0 + s_ * beat / 2 + (sw if off else 0), (0.030 if off else 0.018) * (0.7 if clean else 1), 0.63)
    if full and b >= 9:
        for s_ in range(16):
            add(dry, SH, t0 + s_ * beat / 4 + (sw / 2 if s_ % 2 else 0), 0.016 if s_ % 4 == 2 else 0.009, 0.36)
    if full and b in LEAD:
        for at, n in LEAD[b]:
            p_ = pluck(midi(n))
            add(send, p_, t0 + at * beat, 0.07 if closing else 0.055, 0.6)
            add(send, p_, t0 + (at + 0.75) * beat, 0.018, 0.3)  # dotted-8th echo
    if b == 14:
        add(dry, lift(beat * 2), t0 + 2 * beat, 0.05)  # air into the closing page

send = np.stack([filt(send[:, 0], 5200, 0.707, "lp"), filt(send[:, 1], 5200, 0.707, "lp")], 1)
mix = dry + reverb(send, 0.22, 1.1, 4500)[:N]
mix = np.tanh(mix * 1.5) / 1.5
f = int(0.05 * SR)
mix[:f] *= np.linspace(0, 1, f)[:, None]
_out = out
out = sys.argv[3]
save("music_raw.wav", mix, 0.8)
out = _out
json.dump({"dur": DUR, "bar": bar, "B": B, "E": E}, open(os.path.join(sys.argv[3], "music_meta.json"), "w"))
print("audio written to", out)
