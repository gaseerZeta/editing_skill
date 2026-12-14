"""Person matte from MediaPipe selfie_multiclass + guided-filter edge refinement.

test mode : python matte.py test  <src> <model> <outdir> t1 t2 ...
full mode : python matte.py full  <src> <model> <outdir> <startFrame> <endFrame>
            writes <outdir>/cut_%05d.webp (RGBA, straight alpha) for [start, end)
"""
import os
import sys

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision


def make_segmenter(model):
    opts = vision.ImageSegmenterOptions(
        base_options=mp_python.BaseOptions(model_asset_path=model),
        running_mode=vision.RunningMode.IMAGE,
        output_confidence_masks=True,
        output_category_mask=False,
    )
    return vision.ImageSegmenter.create_from_options(opts)


def seg_alpha(seg, bgr):
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    res = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb)))
    bg = res.confidence_masks[0].numpy_view().astype(np.float32)
    if bg.ndim == 3:
        bg = bg[..., 0]
    a = 1.0 - bg
    return cv2.resize(a, (bgr.shape[1], bgr.shape[0]), interpolation=cv2.INTER_LINEAR)


def tiled_alpha(seg, bgr):
    """Full-frame pass for context, two square tiles for edge resolution."""
    h, w = bgr.shape[:2]
    full = seg_alpha(seg, bgr)
    top = seg_alpha(seg, bgr[0:w])
    bot = seg_alpha(seg, bgr[h - w : h])
    tiles = np.zeros((h, w), np.float32)
    wsum = np.zeros((h, w), np.float32)
    ramp = np.ones((w, 1), np.float32)
    ov = 2 * w - h  # overlap rows
    wt = ramp.copy()
    wt[w - ov :, 0] = np.linspace(1, 0, ov)
    wb = ramp.copy()
    wb[:ov, 0] = np.linspace(0, 1, ov)
    tiles[0:w] += top * wt
    wsum[0:w] += wt
    tiles[h - w : h] += bot * wb
    wsum[h - w : h] += wb
    tiles /= np.maximum(wsum, 1e-6)
    # tiles sharpen the edge; the full pass vetoes tile hallucinations far from the person
    gate = cv2.dilate(full, np.ones((41, 41), np.uint8))
    return np.minimum(tiles, np.clip(gate * 1.5, 0, 1)) * 0.75 + full * 0.25


def guided(guide, src, r, eps):
    k = (2 * r + 1, 2 * r + 1)
    mI = cv2.boxFilter(guide, -1, k)
    mp_ = cv2.boxFilter(src, -1, k)
    cov = cv2.boxFilter(guide * src, -1, k) - mI * mp_
    var = cv2.boxFilter(guide * guide, -1, k) - mI * mI
    a = cov / (var + eps)
    b = mp_ - a * mI
    return cv2.boxFilter(a, -1, k) * guide + cv2.boxFilter(b, -1, k)


def refine(bgr, alpha):
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
    a = guided(g, alpha, 10, 2e-4)
    a = np.clip((a - 0.30) / 0.45, 0, 1)  # tighten the soft band
    a = cv2.GaussianBlur(a, (0, 0), 1.0)
    return a


def process(seg, bgr, prev):
    a = refine(bgr, tiled_alpha(seg, bgr))
    if prev is not None:
        a = 0.7 * a + 0.3 * prev  # light temporal smoothing against edge flicker
    return a


def main():
    mode, src, model, outdir = sys.argv[1:5]
    os.makedirs(outdir, exist_ok=True)
    seg = make_segmenter(model)
    cap = cv2.VideoCapture(src)
    if mode == "test":
        for t in sys.argv[5:]:
            cap.set(cv2.CAP_PROP_POS_FRAMES, int(float(t) * 30))
            ok, bgr = cap.read()
            a = process(seg, bgr, None)
            bgc = np.full_like(bgr, (220, 232, 236))
            bgc[::40, :] = (190, 200, 205)
            bgc[:, ::40] = (190, 200, 205)
            comp = (bgr * a[..., None] + bgc * (1 - a[..., None])).astype(np.uint8)
            side = np.hstack([comp, cv2.cvtColor((a * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)])
            cv2.imwrite(os.path.join(outdir, f"test_{float(t):05.1f}.jpg"), cv2.resize(side, None, fx=0.5, fy=0.5))
        return
    start, end = int(sys.argv[5]), int(sys.argv[6])
    cap.set(cv2.CAP_PROP_POS_FRAMES, start)
    prev = None
    for f in range(start, end):
        ok, bgr = cap.read()
        if not ok:
            break
        a = process(seg, bgr, prev)
        prev = a
        rgba = np.dstack([bgr, (a * 255).astype(np.uint8)])
        cv2.imwrite(os.path.join(outdir, f"cut_{f:05d}.webp"), rgba, [cv2.IMWRITE_WEBP_QUALITY, 90])
        if (f - start) % 60 == 0:
            print(f, flush=True)
    print("done")


main()
