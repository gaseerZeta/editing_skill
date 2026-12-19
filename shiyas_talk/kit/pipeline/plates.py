"""Build the picture layers the reel is composed from.

Writes  reel/public/base.mp4          1080x2240. Speaker sharp, room behind blurred, dimmed and cooled, soft vignette,
                                      top darkened for type, bottom darkened for captions, table mirrored below 1920
        reel/public/cut/00000.webp    the speaker alone (band Y0..1920, with alpha): drawn over anything behind the head
        reel/public/hand/00000.webp   the hands alone (skin inside the tracked hand shape): drawn over anything held

python plates.py            all frames, in parallel
python plates.py 60 400     test: those frames only, side by side in frames/plates.jpg (plate | hand layer on blue)
Always run the test first and look at it: check the cut-out edge, the hand layer and the blur.
"""
import cv2, numpy as np, json, os, sys, subprocess
from concurrent.futures import ProcessPoolExecutor
from common import edl, opt, PLATE_H

Y0 = opt('Y0', 768)
WB = np.array(opt('WB', (1.02, 1.0, .985)), np.float32)          # BGR gain that neutralises the room's colour cast
TABLE = opt('TABLE', (1560, 1640))                              # the blur hands over to the sharp table across these rows; None = no table
SK = opt('SKIN', ((.36, .48), (.24, .36), (.16, .30)))            # skin test: G/R ramp, B/R ramp, minimum red ramp
BONES = [(0, 1), (1, 2), (2, 3), (3, 4), (0, 5), (5, 6), (6, 7), (7, 8), (5, 9), (9, 10), (10, 11), (11, 12), (9, 13), (13, 14), (14, 15), (15, 16), (13, 17), (17, 18), (18, 19), (19, 20), (0, 17)]
sst = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
yy, xx = np.mgrid[0:1920, 0:1080].astype(np.float32)
bgmask = 1 - sst(yy, *TABLE) if TABLE else np.ones_like(yy)      # table stays sharp
vig = 1 - .34 * np.clip(((xx - 540) / 760) ** 2 + ((yy - 1180) / 1150) ** 2, 0, 1)
topd = 1 - .42 * (1 - sst(yy, 120, 900))                         # calmer upper wall for graphics
EXT = PLATE_H - 1920


def grade(im):
    x = im.astype(np.float32) / 255 * WB
    x = np.clip(x, 0, 1); x = x + (x - x * x) * .14                # gentle lift
    return np.clip(x, 0, 1)


def table():
    """The strip that is mirrored under the frame: the median of the bottom rows, so moving hands vanish."""
    if not os.path.exists('data/table.png'):
        cap = cv2.VideoCapture('base.mp4'); n = edl()['total']; fr = []
        for f in range(0, n, max(1, n // 60)):
            cap.set(1, f); ok, im = cap.read()
            if ok: fr.append(im[1920 - EXT:])
        cv2.imwrite('data/table.png', np.median(fr, 0).astype(np.uint8))
    return grade(cv2.imread('data/table.png'))[::-1]


def one(f, im, hands):
    a = cv2.imread(f'matte/{f:05d}.png', 0).astype(np.float32) / 255
    A = np.zeros((1920, 1080), np.float32); A[Y0:] = a; A = sst(A, .08, .92)
    x = grade(im)
    w = (1 - cv2.dilate(A, np.ones((9, 9))))[..., None] + 1e-3      # blur the room without smearing the speaker into it
    s = lambda z: cv2.resize(cv2.GaussianBlur(cv2.resize(z, (540, 960), interpolation=cv2.INTER_AREA), (0, 0), 4.2), (1080, 1920))
    bl = s(x * w) / np.maximum(s(w), 1e-3)[..., None]
    bl = bl * topd[..., None] * np.array([1.06, .97, .92], np.float32) * .80
    m = bgmask[..., None]; bg = bl * m + x * (1 - m)
    al = A[..., None]; comp = (x * 1.03 * al + bg * (1 - al)) * vig[..., None]
    c8 = (np.clip(comp, 0, 1) * 255 + .5).astype(np.uint8)
    global TB
    if 'TB' not in globals(): TB = table()
    ext = (np.clip(TB * vig[-1][None, :, None], 0, 1) * 255).astype(np.uint8); c = np.vstack([c8, ext])
    for j in range(24): c[1920 + j] = (c[1920 + j] * (j / 24) + c8[1919 - j] * (1 - j / 24)).astype(np.uint8)
    k = np.linspace(0, 1, PLATE_H - 1500)[:, None, None]; c[1500:] = (c[1500:] * (1 - .72 * np.clip(k * 1.35, 0, 1) ** 1.3)).astype(np.uint8)
    fg = c[Y0:1920]
    cv2.imwrite(f'reel/public/cut/{f:05d}.webp', np.dstack([fg, (A[Y0:] * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 90])
    R = np.zeros((1920, 1080), np.uint8)
    for h in hands:
        if not h: continue
        p = np.array(h['p'], np.int32); t = max(14, int(h['s'] * .115))
        for i, j in BONES: cv2.line(R, tuple(map(int, p[i])), tuple(map(int, p[j])), 255, t)
        cv2.fillPoly(R, [p[[0, 1, 5, 9, 13, 17]]], 255)
    if R.any():
        R = cv2.GaussianBlur(cv2.dilate(R, np.ones((9, 9))), (0, 0), 4).astype(np.float32) / 255
        q = cv2.GaussianBlur(x, (0, 0), 1.5); g = q[..., 1] / (q[..., 2] + .02); b = q[..., 0] / (q[..., 2] + .02)
        sk = sst(g, *SK[0]) * sst(b, *SK[1]) * sst(q[..., 2], *SK[2]); sk = cv2.morphologyEx(sk, cv2.MORPH_CLOSE, np.ones((7, 7)))
        sk = cv2.GaussianBlur(sk, (0, 0), 1.2); h = (sst(R, .2, .8) * sk * A)[Y0:]
    else: h = np.zeros((1920 - Y0, 1080), np.float32)
    cv2.imwrite(f'reel/public/hand/{f:05d}.webp', np.dstack([fg, (h * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 88])
    return c


def work(r):
    cv2.setNumThreads(1); H = json.load(open('data/hands.json')); cap = cv2.VideoCapture('base.mp4'); cap.set(1, r[0])
    p = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x{PLATE_H} -r 30 -i - -c:v libx264 -crf 13 -preset veryfast -g 15 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 plates/p_{r[0]:05d}.mp4'.split(), stdin=subprocess.PIPE)
    for f in range(*r):
        ok, im = cap.read(); p.stdin.write(one(f, im, [H['A'][f], H['B'][f]]).tobytes())
    p.stdin.close(); p.wait(); return r


if __name__ == '__main__':
    for d in ('reel/public/cut', 'reel/public/hand', 'plates', 'frames'): os.makedirs(d, exist_ok=True)
    if len(sys.argv) > 1:
        H = json.load(open('data/hands.json')); cap = cv2.VideoCapture('base.mp4'); o = []
        for f in map(int, sys.argv[1:]):
            cap.set(1, f); _, im = cap.read(); c = one(f, im, [H['A'][f], H['B'][f]]); o.append(c)
            h = cv2.imread(f'reel/public/hand/{f:05d}.webp', -1); al = h[..., 3:] / 255.; hh = (h[..., :3] * al + np.array([200, 60, 40]) * (1 - al)).astype(np.uint8)
            o.append(np.vstack([np.zeros((Y0, 1080, 3), np.uint8), hh, np.zeros((EXT, 1080, 3), np.uint8)]))
        cv2.imwrite('frames/plates.jpg', cv2.resize(np.hstack(o), None, fx=.42, fy=.42, interpolation=cv2.INTER_AREA))
    else:
        table(); N = edl()['total']; k = 216; R = [(i, min(i + k, N)) for i in range(0, N, k)]
        with ProcessPoolExecutor(max(2, min(10, (os.cpu_count() or 4) - 2))) as ex:
            for r in ex.map(work, R): print(r, flush=True)
        open('plates/l.txt', 'w').write(''.join(f"file 'p_{r[0]:05d}.mp4'\n" for r in R))
        subprocess.run('ffmpeg -v error -y -f concat -safe 0 -i plates/l.txt -c copy reel/public/base.mp4'.split(), check=True)
