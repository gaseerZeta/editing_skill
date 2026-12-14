"""Balance check on rendered stems: where do music + effects come close to the voice?"""
import sys
import wave

import numpy as np


def load(p):
    w = wave.open(p)
    x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768
    return x.reshape(-1, w.getnchannels()), w.getframerate()


d = sys.argv[1]
v, sr = load(d + "/stem_voice.wav")
fx, _ = load(d + "/stem_fx.wav")
n = min(len(v), len(fx))
v, fx = v[:n], fx[:n]
mx = v + fx  # the mix is linear: verified earlier that render(all) == voice + fx
db = lambda z: 20 * np.log10(np.sqrt(np.mean(z**2)) + 1e-12)
print(f"peaks dBFS  voice {20 * np.log10(np.abs(v).max()):.1f}   fx {20 * np.log10(np.abs(fx).max()):.1f}   mix {20 * np.log10(np.abs(mx).max()):.1f}")

h = int(0.1 * sr)
m = n // h
rv = np.array([db(v[i * h : (i + 1) * h]) for i in range(m)])
rf = np.array([db(fx[i * h : (i + 1) * h]) for i in range(m)])
speech = rv > -30
print(f"voice while speaking: median {np.median(rv[speech]):.1f} dB | music+fx overall median {np.median(rf):.1f} dB, p95 {np.percentile(rf, 95):.1f} dB")
print(f"voice minus (music+fx) while speaking: median {np.median((rv - rf)[speech]):.1f} dB, p5 {np.percentile((rv - rf)[speech], 5):.1f} dB, min {np.min((rv - rf)[speech]):.1f} dB")
close = np.where(speech & (rv - rf < 6))[0]
print(f"100 ms windows where music+fx is within 6 dB of the voice: {len(close)} of {speech.sum()}")
loud = np.argsort(rf)[::-1][:14]
print("loudest music+fx moments (time s, fx dB, voice dB):")
print("  " + "  ".join(f"{i * 0.1:.1f}s {rf[i]:.0f}/{rv[i]:.0f}" for i in sorted(loud)))
# 3 s blocks: is the bed steady?
blk = int(3 * sr)
print("music+fx level per 3 s: " + " ".join(f"{db(fx[i : i + blk]):.0f}" for i in range(0, n - blk + 1, blk)))
