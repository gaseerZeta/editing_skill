"""Track hands + gestures on the 30 fps working copy with MediaPipe GestureRecognizer.

Writes work/hands.json: one entry per frame with up to two hands
(21 normalised landmarks, handedness, top gesture + score).
"""
import json
import sys

import cv2
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision

src, model, out = sys.argv[1], sys.argv[2], sys.argv[3]

opts = vision.GestureRecognizerOptions(
    base_options=mp_python.BaseOptions(model_asset_path=model),
    running_mode=vision.RunningMode.VIDEO,
    num_hands=2,
    min_hand_detection_confidence=0.4,
    min_hand_presence_confidence=0.4,
    min_tracking_confidence=0.4,
)
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS)
frames = []
with vision.GestureRecognizer.create_from_options(opts) as rec:
    i = 0
    while True:
        ok, bgr = cap.read()
        if not ok:
            break
        h, w = bgr.shape[:2]
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        res = rec.recognize_for_video(
            mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(round(i * 1000 / fps))
        )
        hands = []
        for k, lms in enumerate(res.hand_landmarks):
            g = res.gestures[k][0] if k < len(res.gestures) and res.gestures[k] else None
            hd = res.handedness[k][0] if k < len(res.handedness) and res.handedness[k] else None
            hands.append(
                {
                    "label": hd.category_name if hd else "",
                    "hscore": round(hd.score, 3) if hd else 0,
                    "gesture": g.category_name if g else "",
                    "gscore": round(g.score, 3) if g else 0,
                    "lm": [[round(p.x, 4), round(p.y, 4), round(p.z, 4)] for p in lms],
                }
            )
        frames.append({"f": i, "hands": hands})
        i += 1
        if i % 150 == 0:
            print(i, "frames", flush=True)
cap.release()
json.dump({"fps": fps, "w": w, "h": h, "frames": frames}, open(out, "w"))
print("done", len(frames), "frames", w, h, fps)
