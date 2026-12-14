"""Assemble the cut from <project>/work/plan.json.

Project layout (project = $REEL_PROJECT or the current directory):
  work/src30.mp4      1080x1920 constant-30fps working copy of the recording
  work/audio48k.wav   its audio at 48 kHz
  work/hands.json     track_hands.py output
  work/plan.json      the edit decisions (see references/plan-format.md)
  models/rnnoise/std.rnnn   RNNoise model for FFmpeg arnndn
  <remotion>/         the Remotion project ($REEL_REMOTION, default "remotion-studio")

plan.json
  segments : [[startSec, endSec], ...] in SOURCE time (snapped to 30 fps frames here)
  captions : [{"s": srcSec, "e": srcSec, "text": "...", "hide": bool?}, ...]   (SOURCE time)
  cues     : {"name": srcSec, ...}   named SOURCE moments (gesture frames, word onsets)

Outputs
  <remotion>/public/cut.mp4      video only, 1080x1920 @ 30
  <remotion>/public/voice.wav    cleaned + levelled voice for the cut
  <remotion>/src/reel/edit.json  cut map, captions and cues in CUT frames, hand tracks
"""
import json
import os
import shutil
import subprocess
import sys

ROOT = os.path.abspath(os.environ.get("REEL_PROJECT", os.getcwd()))
REMOTION = os.environ.get("REEL_REMOTION", "remotion-studio")
FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FPS = 30
SRC = os.path.join(ROOT, "work", "src30.mp4")
PUB = os.path.join(ROOT, REMOTION, "public")
plan = json.load(open(os.path.join(ROOT, "work", "plan.json"), encoding="utf-8"))

segs_src = [(round(s * FPS), round(e * FPS)) for s, e in plan["segments"]]  # [a, b) frames, source order
ORDER = plan.get("order", list(range(len(segs_src))))  # play order (indices into segments)
segs = [segs_src[i] for i in ORDER]
offsets = []
acc = 0
for a, b in segs:
    offsets.append(acc)
    acc += b - a
TOTAL = acc
by_src = sorted(zip(segs, offsets))
seg_start = [0] * len(segs_src)
for i, off in zip(ORDER, offsets):
    seg_start[i] = off


def src2cut(t):
    """Source seconds -> cut frame (float). Segments may play out of source order.
    Times inside a removed gap snap to the start of the next kept segment (in source order)."""
    f = t * FPS
    for (a, b), off in by_src:
        if f < a:
            return float(off)
        if f < b:
            return off + (f - a)
    (a, b), off = by_src[-1]
    return float(off + (b - a))


# ---------- video ----------
vparts = [f"[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[s{i}]" for i, (a, b) in enumerate(segs)]
vfc = ";".join(vparts) + ";" + "".join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0[vout]"
if "--no-video" not in sys.argv: subprocess.run(
    [FF, "-y", "-v", "error", "-i", SRC, "-an", "-filter_complex", vfc, "-map", "[vout]", "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p", "-g", "15", "-movflags", "+faststart", os.path.join(PUB, "cut.mp4")],
    check=True,
)

# ---------- voice ----------
FADE = 0.012
parts = []
labels = []
for i, (a, b) in enumerate(segs):
    s, e = a / FPS, b / FPS
    d = e - s
    parts.append(f"[0:a]atrim={s:.5f}:{e:.5f},asetpts=PTS-STARTPTS,afade=t=in:d={FADE},afade=t=out:st={d - FADE:.5f}:d={FADE}[a{i}]")
    labels.append(f"[a{i}]")
# v2 voice chain. The first one (afftdn + gate) left the room hiss audible and cut 6 dB of
# clarity at 2.5-5 kHz. Now: RNNoise speech denoiser (keeps consonants, noise floor ~-64 dB),
# then EQ against what the recording measured as: boomy at 160-315 Hz, short of presence/air.
clean = (
    "pan=mono|c0=0.5*c0+0.5*c1,highpass=f=80,highpass=f=60,"
    "arnndn=m=models/rnnoise/std.rnnn:mix=0.92,"
    "equalizer=f=230:t=q:w=0.9:g=-3.5,equalizer=f=480:t=q:w=1.4:g=-1.5,"
    "equalizer=f=3300:t=q:w=0.8:g=2.5,highshelf=f=6500:g=3.5,"
    "deesser=i=0.3:m=0.5:f=0.5,"
    "acompressor=threshold=-24dB:ratio=3:attack=8:release=140:knee=6:makeup=3"
)
fc = ";".join(parts) + f";{''.join(labels)}concat=n={len(segs)}:v=0:a=1,{clean}[v]"
tmp = os.path.join(ROOT, "work", "voice_pre.wav")
subprocess.run([FF, "-y", "-v", "error", "-i", os.path.join(ROOT, "work", "audio48k.wav"), "-filter_complex", fc, "-map", "[v]", "-ar", "48000", tmp], check=True, cwd=ROOT)
# static gain to about -16 LUFS (measured, then applied linearly — no pumping in the pauses)
m = subprocess.run([FF, "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{") : m.rindex("}") + 1])
gain = -16.0 - float(j["input_i"])
gain = min(gain, -1.5 - float(j["input_tp"]) + 3.0)  # allow the limiter up to 3 dB of work
subprocess.run([FF, "-y", "-v", "error", "-i", tmp, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=3:release=60:level=disabled", "-ar", "48000", os.path.join(PUB, "voice.wav")], check=True)
print(f"voice: measured {j['input_i']} LUFS, gain {gain:+.2f} dB")

# ---------- data ----------
caps = []
for c in plan.get("captions", []):
    a, b = src2cut(c["s"]), src2cut(c["e"])
    if b - a < 1:
        continue
    caps.append({"start": round(a) / FPS, "end": round(b) / FPS, "text": c["text"], **({"hide": True} if c.get("hide") else {})})
# close small gaps so captions don't flicker off between chunks
caps.sort(key=lambda c: c["start"])
for i in range(len(caps) - 1):
    if 0 < caps[i + 1]["start"] - caps[i]["end"] < 0.35:
        caps[i]["end"] = caps[i + 1]["start"]

cues = {k: round(src2cut(v)) for k, v in plan.get("cues", {}).items()}
cues["bodyStart"] = seg_start[0]  # where line 1 begins (after the cold open)
cues["cutEnd"] = TOTAL  # last frame of footage; the end card follows

hands = json.load(open(os.path.join(ROOT, "work", "hands.json")))["frames"]
tracks = {}
for name, spec in plan.get("handTracks", {}).items():
    # spec: {"s": srcSec, "e": srcSec, "label": "Left"|"Right"|None, "near": [x, y]}
    a, b = round(spec["s"] * FPS), round(spec["e"] * FPS)
    pts = []
    last = spec.get("near")
    for sf in range(a, b):
        cand = hands[sf]["hands"]
        best = None
        for h in cand:
            lm = h["lm"]
            cx = sum(lm[i][0] for i in (0, 5, 9, 13, 17)) / 5 * 1080
            cy = sum(lm[i][1] for i in (0, 5, 9, 13, 17)) / 5 * 1920
            tip = (lm[8][0] * 1080, lm[8][1] * 1920)
            top = min(p[1] for p in lm) * 1920
            dist = 0 if last is None else ((cx - last[0]) ** 2 + (cy - last[1]) ** 2) ** 0.5
            if best is None or dist < best[0]:
                best = (dist, cx, cy, tip, top)
        if best and (last is None or best[0] < 260):
            last = [best[1], best[2]]
            pts.append({"f": round(src2cut(sf / FPS)), "x": round(best[1], 1), "y": round(best[2], 1), "tx": round(best[3][0], 1), "ty": round(best[3][1], 1), "top": round(best[4], 1), "ok": True})
        else:
            pts.append({"f": round(src2cut(sf / FPS)), "x": last[0] if last else 0, "y": last[1] if last else 0, "tx": 0, "ty": 0, "top": 0, "ok": False})
    tracks[name] = pts

edit = {
    "fps": FPS,
    "total": TOTAL,
    "cuts": offsets[1:],
    "segStart": seg_start,
    "segments": [[a, b] for a, b in segs],
    "captions": caps,
    "cues": cues,
    "tracks": tracks,
}
json.dump(edit, open(os.path.join(ROOT, REMOTION, "src", "reel", "edit.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump({"segs": segs, "offsets": offsets, "total": TOTAL}, open(os.path.join(ROOT, "work", "cutmap.json"), "w"))
print("cut frames:", TOTAL, f"({TOTAL / FPS:.2f}s)", "cuts at", offsets[1:])
print("cues:", cues)
