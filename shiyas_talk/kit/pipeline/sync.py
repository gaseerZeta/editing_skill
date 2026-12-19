"""Check that a render shows the right footage frame under the graphics.

    sync.py reel/out/v1.mp4 [frame frame ...]

For each test frame it lines the plate up with the render (using the camera from scene.ts) and finds which plate frame,
from two before to two after, matches the motion best. Every answer must be 0. Anything else means the speaker cut-out
and hand layer are a frame away from the footage: held graphics would ghost. Without frames it tests 16 across the reel.
"""
import sys, re, json, math, cv2, numpy as np

ts = open('reel/src/scene.ts', encoding='utf8').read()
CAM = json.loads(re.search(r'CAM[^=]*=\s*(\[\[.*?\]\])', ts, re.S).group(1)); HITS = json.loads(re.search(r'HITS[^=]*=\s*(\[.*?\])', ts, re.S).group(1))
E = json.load(open('reel/src/edit.json')); CUT = E['cut']
if not CAM[0]: raise SystemExit('CAM in scene.ts must be written as plain numbers for this check.')


def cam(f):
    """the same camera as lib.ts"""
    k = next((c for c in CAM if c[0] <= f < c[1]), CAM[-1]); L = k[1] - k[0]; t = min(1, max(0, (f - k[0]) / L))
    if L < 40: t = 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2
    m = lambda i: k[2 + i] + (k[5 + i] - k[2 + i]) * t; s = m(0)
    for h in HITS:
        if h <= f < h + 16: s *= 1 + .022 * math.exp(-(f - h) / 4.5) * min(1, (f - h + 1) / 2)
    return s, min(1080 - 540 / s, max(540 / s, m(1))), min(2200 - 960 / s, m(2))


def seq(p, f, a, b):
    c = cv2.VideoCapture(p); c.set(1, f + a); return [c.read()[1] for _ in range(b - a + 1)]


if __name__ == '__main__':
    out = sys.argv[1]; F = [int(a) for a in sys.argv[2:]] or [int(x) for x in np.linspace(40, CUT - 40, 16)]; res = []
    for f in F:
        v = seq(out, f, 0, 0)[0]; s, cx, cy = cam(f); M = np.float32([[s, 0, 540 - cx * s], [0, s, 960 - cy * s]])
        B = [cv2.cvtColor(cv2.warpAffine(x, M, (1080, 1920)), cv2.COLOR_BGR2GRAY)[700:1330].astype(float) for x in seq('reel/public/base.mp4', f, -2, 2)]
        g = cv2.cvtColor(v, cv2.COLOR_BGR2GRAY)[700:1330].astype(float); mv = np.abs(B[3] - B[1]) > 14
        if mv.sum() < 3000: print(f, 'too little motion to tell'); continue
        e = [np.corrcoef(g[mv], b[mv])[0, 1] for b in B]; o = int(np.argmax(e)) - 2; res.append(o); print(f, 'offset', o, np.round(e, 3))
    print('ALL IN SYNC' if res and not any(res) else f'!! offsets {res}')
