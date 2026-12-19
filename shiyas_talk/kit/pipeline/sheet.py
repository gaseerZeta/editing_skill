"""Contact sheets: the way to look at many frames at once. Every frame is labelled with its number.

    sheet.py video <file.mp4> <out.jpg> <step> <from> <to> [columns]    every <step>th frame of a video (base.mp4, a render)
    sheet.py stills <out.jpg> <frame> <frame> ...                       stills made by reel/stills.mjs (reel/out/st)
    sheet.py hands <out.jpg> <frame> <frame> ...                        hand tracks drawn on base.mp4: A yellow, B blue, palm ring red
Use `video` on base.mp4 to find the frame a gesture starts, on a render to check motion, and around every chapter cut.
"""
import sys, json, cv2, numpy as np

mode = sys.argv[1]
if mode == 'video':
    v, out, step, a, b = sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]); n = int(sys.argv[7]) if len(sys.argv) > 7 else 11
    c = cv2.VideoCapture(v); c.set(1, a); t = []; W = 1980 // n; H = W * 16 // 9
    for f in range(a, b):
        ok, im = c.read()
        if not ok: break
        if (f - a) % step == 0:
            im = cv2.resize(im[:1920], (W, H), interpolation=cv2.INTER_AREA); cv2.putText(im, str(f), (3, 14), 0, .45, (0, 255, 0), 1); t.append(im)
elif mode == 'stills':
    out = sys.argv[2]; n = 6; W, H = 330, 587; t = []
    for f in map(int, sys.argv[3:]):
        im = cv2.imread(f'reel/out/st/{f:05d}.jpg'); im = cv2.imread(f'reel/out/st/{f:05d}.png') if im is None else im
        im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA); cv2.putText(im, str(f), (5, 20), 0, .6, (0, 255, 0), 2); t.append(im)
elif mode == 'hands':
    out = sys.argv[2]; n = 6; t = []; Hd = json.load(open('data/hands.json')); cap = cv2.VideoCapture('base.mp4')
    for f in map(int, sys.argv[3:]):
        cap.set(1, f); ok, im = cap.read()
        for k, col in (('A', (0, 255, 255)), ('B', (255, 160, 0))):
            h = Hd[k][f]
            if not h: continue
            for q in h['p']: cv2.circle(im, (int(q[0]), int(q[1])), 7, col, -1)
            cv2.circle(im, (int(h['c'][0]), int(h['c'][1])), 16, (0, 0, 255) if h['v'] else (255, 0, 255), 5)
        im = cv2.resize(im[780:1920], (330, 348)); cv2.putText(im, str(f), (5, 24), 0, .8, (0, 255, 0), 2); t.append(im)
else: raise SystemExit(__doc__)
while len(t) % n: t.append(np.zeros_like(t[0]))
cv2.imwrite(out, np.vstack([np.hstack(t[i:i + n]) for i in range(0, len(t), n)]), [1, 88]); print(out, len(t), 'frames')
