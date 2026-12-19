"""Pull the sound out of the recording and make gesture sheets to plan the edit from.

Writes  audio/raw48.wav, audio/raw16.wav   voice, mono
        frames/g_0001.jpg ...              one small frame every half second
        frames/ges_0.jpg ...               contact sheets, each frame labelled with its time in seconds
Read the sheets before writing the cut list: they show where the hands are open, raised or apart.
"""
import os, glob, subprocess
from PIL import Image, ImageDraw, ImageFont
from common import P, to_sdr

for d in ('audio', 'frames', 'data'):
    os.makedirs(d, exist_ok=True)
run = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
run('-i', P.SRC, '-vn', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', 'audio/raw48.wav')
run('-i', 'audio/raw48.wav', '-ar', '16000', '-c:a', 'pcm_s16le', 'audio/raw16.wav')      # the aligner's copy
run('-i', P.SRC, '-vf', f'fps=2,{to_sdr()}scale=360:640:force_original_aspect_ratio=increase,crop=360:640', '-q:v', '5', 'frames/g_%04d.jpg')

fr = sorted(glob.glob('frames/g_*.jpg'))
W, H, n = 180, 320, 16; font = ImageFont.load_default(30)
for k in range(0, len(fr), n * 4):
    c = fr[k:k + n * 4]
    rows = (len(c) + n - 1) // n
    im = Image.new('RGB', (W * n, H * rows))
    d = ImageDraw.Draw(im)
    for i, p in enumerate(c):
        x, y = (i % n) * W, (i // n) * H
        im.paste(Image.open(p).resize((W, H)), (x, y))
        d.rectangle([x, y, x + 88, y + 36], fill=0)
        d.text((x + 5, y + 1), f'{(k + i) / 2:.1f}', fill='yellow', font=font)
    im.resize((1984, int(1984 / (W * n) * H * rows))).save(f'frames/ges_{k // (n * 4)}.jpg', quality=88)
print(len(fr), 'frames,', len(fr) / 2, 'seconds ->', len(glob.glob('frames/ges_*.jpg')), 'sheets in frames/')
