"""Find both hands on every frame of base.mp4 (MediaPipe hand landmarks).

Writes  data/hands_raw.json   per frame: [{side, score, p:[21 x [x, y, z]]}]  in 1080x1920 pixels
The tracker restarts on every cut, so a hand never slides across a jump.
--frames N stops after N frames (quick test).
"""
import json, sys, cv2, mediapipe as mp
from mediapipe.tasks import python as MP
from mediapipe.tasks.python import vision as V
from common import edl, opt, asset

D = edl(); cap = cv2.VideoCapture('base.mp4'); Y0 = opt('HAND_Y0', 800)
LIM = int(sys.argv[sys.argv.index('--frames') + 1]) if '--frames' in sys.argv else 10 ** 9
MODEL = asset('models', 'hand_landmarker.task')


def mk():
    return V.HandLandmarker.create_from_options(V.HandLandmarkerOptions(base_options=MP.BaseOptions(model_asset_path=MODEL), running_mode=V.RunningMode.VIDEO, num_hands=2,
                                                                         min_hand_detection_confidence=.35, min_hand_presence_confidence=.4, min_tracking_confidence=.4))


img = lambda im: mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(im[Y0:], cv2.COLOR_BGR2RGB).copy())
st = {s['out'] for s in D['segs']}; out = []; f = 0; L = None
while f < LIM:
    ok, im = cap.read()
    if not ok: break
    if f in st:
        if L: L.close()
        L = mk(); t = 0
        for k in range(3): L.detect_for_video(img(im), t); t += 33
    r = L.detect_for_video(img(im), t); t += 33
    h = []
    for lm, hd in zip(r.hand_landmarks, r.handedness):
        h.append(dict(side=hd[0].category_name, score=round(hd[0].score, 3), p=[[round(q.x * 1080, 1), round(q.y * (1920 - Y0) + Y0, 1), round(q.z * 1080, 1)] for q in lm]))
    out.append(h); f += 1
    if f % 500 == 0: print(f, flush=True)
json.dump(out, open('data/hands_raw.json', 'w'))
print('done', f, 'frames | no hand:', sum(len(h) == 0 for h in out), '| one:', sum(len(h) == 1 for h in out), '| two:', sum(len(h) == 2 for h in out))
