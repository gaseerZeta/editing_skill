"""Compare voice clean-up chains objectively (for when nobody can listen).
usage: voice_eval.py <chains.txt> <src48k.wav> <pause spans> <speech spans>
       chains.txt: one "name=ffmpeg -af chain" per line; spans: "a-b,c-d" in seconds
For each chain: speech level, pause (noise) level, SNR, and how much of the raw
speech's presence (2-5 kHz) and air (5-10 kHz) energy survives.
"""
import os
import shutil
import subprocess
import sys
import wave

import numpy as np

FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
SRC = sys.argv[2]
OUT = os.path.join(os.path.dirname(SRC) or ".", "voice_eval")
os.makedirs(OUT, exist_ok=True)
spans = lambda t: [tuple(float(v) for v in p.split("-")) for p in t.split(",")]
PAUSES = spans(sys.argv[3])  # stretches of room tone only, e.g. "9.2-9.95,29.95-30.55"
SPEECH = spans(sys.argv[4])  # stretches of continuous speech, e.g. "0.1-4.0,10.2-16.0"


def load(p):
    w = wave.open(p)
    x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768
    if w.getnchannels() == 2:
        x = x.reshape(-1, 2).mean(1)
    return x, w.getframerate()


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-12)


def band_db(x, sr, lo, hi):
    X = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
    f = np.fft.rfftfreq(len(x), 1 / sr)
    return 10 * np.log10(X[(f >= lo) & (f < hi)].sum() + 1e-20)


def seg(x, sr, spans):
    return np.concatenate([x[int(a * sr) : int(b * sr)] for a, b in spans])


def measure(p):
    x, sr = load(p)
    sp, pa = seg(x, sr, SPEECH), seg(x, sr, PAUSES)
    return dict(speech=rms_db(sp), pause=rms_db(pa), snr=rms_db(sp) - rms_db(pa), low=band_db(sp, sr, 100, 300), mid=band_db(sp, sr, 300, 2000), pres=band_db(sp, sr, 2000, 5000), air=band_db(sp, sr, 5000, 10000))


chains = dict(l.split("=", 1) for l in open(sys.argv[1], encoding="utf-8").read().splitlines() if l.strip() and not l.lstrip("\ufeff").startswith("#"))
raw = measure(SRC)
print(f"{'chain':14s} speech  pause    SNR   pres-mid  air-mid   (raw pres-mid {raw['pres'] - raw['mid']:.1f}, air-mid {raw['air'] - raw['mid']:.1f}, SNR {raw['snr']:.1f})")
for name, af in chains.items():
    out = f"{OUT}/{name}.wav"
    r = subprocess.run([FF, "-y", "-v", "error", "-i", SRC, "-af", af, "-ac", "1", "-ar", "48000", out], capture_output=True, text=True)
    if r.returncode:
        print(name, "FAILED", r.stderr.strip()[:200])
        continue
    m = measure(out)
    x, sr = load(SRC); y, _ = load(out); n = int(0.02 * sr); k = min(len(x), len(y)) // n
    fr = lambda z: 20 * np.log10(np.sqrt((z[: k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)
    rx, ry = fr(x), fr(y); off = np.median((rx - ry)[rx > -30]); loud = rx > -34
    m["dmg"] = int(((rx - ry - off)[loud] > 6).sum())
    print(f"   damaged20ms={m['dmg']:3d}", end=" ")
    print(f"{name:14s} {m['speech']:6.1f} {m['pause']:6.1f} {m['snr']:6.1f}   {m['pres'] - m['mid']:6.1f}   {m['air'] - m['mid']:6.1f}")
