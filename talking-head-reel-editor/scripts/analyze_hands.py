"""Summarise hands.json into a readable gesture timeline (per 0.2 s bucket)."""
import json
import math
import sys

d = json.load(open(sys.argv[1]))
fps = d["fps"]
W, H = d["w"], d["h"]
TIPS = [8, 12, 16, 20]
PIPS = [6, 10, 14, 18]


def dist(a, b):
    return math.hypot((a[0] - b[0]) * W, (a[1] - b[1]) * H)


def fingers(lm):
    """Extended-finger flags (index..pinky) + thumb, using wrist distance."""
    wrist = lm[0]
    ext = [dist(lm[t], wrist) > dist(lm[p], wrist) * 1.12 for t, p in zip(TIPS, PIPS)]
    thumb = dist(lm[4], lm[17]) > dist(lm[2], lm[17]) * 1.15
    return thumb, ext


rows = []
for fr in d["frames"]:
    hs = []
    for h in fr["hands"]:
        lm = h["lm"]
        thumb, ext = fingers(lm)
        cx = sum(lm[i][0] for i in (0, 5, 9, 13, 17)) / 5
        cy = sum(lm[i][1] for i in (0, 5, 9, 13, 17)) / 5
        size = dist(lm[0], lm[9])
        # index direction
        dx, dy = (lm[8][0] - lm[5][0]) * W, (lm[8][1] - lm[5][1]) * H
        ang = math.degrees(math.atan2(-dy, dx))
        hs.append(
            dict(
                label=h["label"], g=h["gesture"], gs=h["gscore"], n=int(thumb) + sum(ext),
                ext="".join("1" if e else "0" for e in [thumb] + ext),
                cx=round(cx * W), cy=round(cy * H), size=round(size), ang=round(ang),
                tip=(round(lm[8][0] * W), round(lm[8][1] * H)),
            )
        )
    rows.append(hs)

step = int(sys.argv[2]) if len(sys.argv) > 2 else 6
for i in range(0, len(rows), step):
    hs = rows[i]
    t = i / fps
    desc = " | ".join(
        f"{h['label'][:1]} {h['g'] or '-':11s}{h['gs']:.2f} ext={h['ext']} c=({h['cx']:4d},{h['cy']:4d}) sz={h['size']:3d} idx@{h['ang']:4d} tip={h['tip']}"
        for h in hs
    )
    print(f"{t:6.2f} f{i:4d} n={len(hs)} {desc}")
