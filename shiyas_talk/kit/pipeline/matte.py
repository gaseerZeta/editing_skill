"""Cut the speaker out of every frame (Robust Video Matting, CPU).

Writes  matte/00000.png ...   8-bit alpha for the band Y0..1920, one per frame of base.mp4
The matte restarts and warms up on every cut. About 5 frames a second on a desktop CPU.
--frames N stops after N frames (quick test).
"""
import cv2, sys, numpy as np, onnxruntime as ort, os, time
from common import edl, opt, asset

os.makedirs('matte', exist_ok=True); Y0 = opt('Y0', 768)
LIM = int(sys.argv[sys.argv.index('--frames') + 1]) if '--frames' in sys.argv else 10 ** 9
st = {s['out'] for s in edl()['segs']}
o = ort.SessionOptions(); o.intra_op_num_threads = 8
S = ort.InferenceSession(asset('models', 'rvm_mobilenetv3_fp32.onnx'), o, providers=['CPUExecutionProvider'])
cap = cv2.VideoCapture('base.mp4'); f = 0; z = lambda: [np.zeros((1, 1, 1, 1), np.float32)] * 4; rec = z(); t0 = time.time()
while f < LIM:
    ok, im = cap.read()
    if not ok: break
    x = cv2.cvtColor(im[Y0:], cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255
    run = lambda rec: S.run(None, dict(src=x, r1i=rec[0], r2i=rec[1], r3i=rec[2], r4i=rec[3], downsample_ratio=np.array([.4], np.float32)))
    if f in st:
        rec = z()
        for _ in range(4): rec = run(rec)[2:]
    r = run(rec); rec = r[2:]
    cv2.imwrite(f'matte/{f:05d}.png', (r[1][0, 0] * 255).astype(np.uint8)); f += 1
    if f % 200 == 0: print(f, round(time.time() - t0), 's', flush=True)
print('done', f)
