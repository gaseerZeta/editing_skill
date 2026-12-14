"""Draw the tracked hand landmarks on source frames at given times and tile them for a visual check.
usage: verify_cues.py <src> <hands.json> <out.jpg> t1 t2 ...
"""
import json
import sys

import cv2
import numpy as np

src, hj, out = sys.argv[1:4]
times = [float(t) for t in sys.argv[4:]]
hands = json.load(open(hj))["frames"]
cap = cv2.VideoCapture(src)
BONES = [(0, 1), (1, 2), (2, 3), (3, 4), (0, 5), (5, 6), (6, 7), (7, 8), (5, 9), (9, 10), (10, 11), (11, 12), (9, 13), (13, 14), (14, 15), (15, 16), (13, 17), (17, 18), (18, 19), (19, 20), (0, 17)]
tiles = []
for t in times:
    f = int(round(t * 30))
    cap.set(cv2.CAP_PROP_POS_FRAMES, f)
    ok, img = cap.read()
    h, w = img.shape[:2]
    for hd in hands[f]["hands"]:
        pts = [(int(p[0] * w), int(p[1] * h)) for p in hd["lm"]]
        for a, b in BONES:
            cv2.line(img, pts[a], pts[b], (0, 255, 255), 5)
        for p in pts:
            cv2.circle(img, p, 9, (0, 0, 255), -1)
        cv2.circle(img, pts[8], 16, (255, 0, 255), 4)
        cv2.putText(img, f"{hd['label'][0]} {hd['gesture'] or '-'} {hd['gscore']:.2f}", (pts[0][0] - 120, min(h - 20, pts[0][1] + 70)), cv2.FONT_HERSHEY_SIMPLEX, 1.3, (0, 255, 0), 4)
    cv2.putText(img, f"{t:.2f}s f{f}", (20, 70), cv2.FONT_HERSHEY_SIMPLEX, 2.2, (0, 255, 255), 6)
    tiles.append(cv2.resize(img, (324, 576)))
cols = min(6, len(tiles))
rows = [np.hstack(tiles[i : i + cols] + [np.zeros_like(tiles[0])] * (cols - len(tiles[i : i + cols]))) for i in range(0, len(tiles), cols)]
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 88])
