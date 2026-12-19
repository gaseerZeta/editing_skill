"""Turn raw detections into two steady hand tracks.

Hand A is the one on screen-left, B on screen-right. Within each take the tracks are labelled by
continuity, outliers are dropped, gaps are filled, and the motion is smoothed: heavily when the hand
is still, lightly when it moves fast, so held graphics neither jitter nor lag.

Writes  data/hands.json and reel/src/hands.json   {A:[...], B:[...]}  per frame: null or
        {v: seen this frame, c: palm centre [x, y], s: hand size px, p: 21 x [x, y]}
"""
import json, shutil, numpy as np
from collections import Counter
from scipy.ndimage import gaussian_filter1d, median_filter
from common import edl

H = json.load(open('data/hands_raw.json')); D = edl(); N = len(H)
c = Counter()
for h in H:
    if len(h) == 2:
        a, b = sorted(h, key=lambda q: q['p'][0][0]); c[(a['side'], b['side'])] += 1
print(c)
Llab = max([k for k in c if k[0] != k[1]], key=lambda k: c[k])[0]      # which label is screen-left
P = np.full((2, N, 21, 3), np.nan)
for s in D['segs']:
    prev = [None, None]
    for f in range(s['out'], min(N, s['out'] + s['n'])):
        h = H[f]; cen = [np.array(q['p'])[[0, 5, 9, 13, 17], :2].mean(0) for q in h]

        def cost(i, k):
            v = 0 if (h[i]['side'] == Llab) == (k == 0) else 160 * h[i]['score']
            if prev[k] is not None: v += min(np.linalg.norm(cen[i] - prev[k]), 600)
            else: v += (cen[i][0] - 540) * (1 if k == 0 else -1) * .5
            return v
        as_ = []
        if len(h) == 1: as_ = [(0, 0 if cost(0, 0) <= cost(0, 1) else 1)]
        elif len(h) == 2:
            if np.linalg.norm(cen[0] - cen[1]) < 25: as_ = [(0, 0 if cost(0, 0) <= cost(0, 1) else 1)]
            else: as_ = [(0, 0), (1, 1)] if cost(0, 0) + cost(1, 1) <= cost(0, 1) + cost(1, 0) else [(0, 1), (1, 0)]
        for i, k in as_: P[k, f] = h[i]['p']; prev[k] = cen[i]
out = dict(A=[], B=[])
for k, n in enumerate('AB'):
    arr = P[k].copy(); vis = ~np.isnan(arr[:, 0, 0]); sm = np.full_like(arr, np.nan)
    for s in D['segs']:
        r = slice(s['out'], min(N, s['out'] + s['n'])); x = arr[r]; v = vis[r]
        if v.sum() < 3: continue
        idx = np.where(v)[0]; pc = x[:, [0, 5, 9, 13, 17], :2].mean(1); pi = np.stack([np.interp(np.arange(len(x)), idx, pc[idx, d]) for d in (0, 1)], 1)
        med = median_filter(pi, size=(7, 1), mode='nearest'); bad = v & (np.linalg.norm(pi - med, axis=1) > 90); v = v & ~bad; idx = np.where(v)[0]
        if len(idx) < 3: continue
        y = x.reshape(len(x), -1); g = np.stack([np.interp(np.arange(len(x)), idx, y[idx, d]) for d in range(63)], 1)
        sp = np.abs(np.gradient(gaussian_filter1d(g[:, [27, 28]], 1.2, axis=0, mode='nearest'), axis=0)).sum(1) if len(x) > 3 else np.zeros(len(x))
        slow = gaussian_filter1d(g, 3.2, axis=0, mode='nearest'); fast = gaussian_filter1d(g, .9, axis=0, mode='nearest')
        w = gaussian_filter1d(np.clip((sp - 3) / 12, 0, 1), 2, mode='nearest')[:, None]
        sm[r] = (slow * (1 - w) + fast * w).reshape(-1, 21, 3); vis[r] = v
    L = []
    for f in range(N):
        q = sm[f]
        if np.isnan(q[0, 0]): L.append(None); continue
        pc = q[[0, 5, 9, 13, 17], :2].mean(0); size = np.linalg.norm(q[9, :2] - q[0, :2]) + np.linalg.norm(q[5, :2] - q[17, :2])
        L.append(dict(v=int(vis[f]), c=[round(float(z), 1) for z in pc], s=round(float(size), 1), p=[[round(float(z), 1) for z in j[:2]] for j in q]))
    out[n] = L; print(n, 'seen on', int(vis.sum()), 'of', N, 'frames')
json.dump(out, open('data/hands.json', 'w'), separators=(',', ':'))
shutil.copy('data/hands.json', 'reel/src/hands.json')
