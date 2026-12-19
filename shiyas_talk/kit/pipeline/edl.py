"""Apply the cut list: tight voice track, word times in output frames, and the cut video.

Reads   project.EDL        [(id, start s, end s), ...]  the takes to keep, in order
        project.WORD_FIX   {word or (seg index, word): (start s, end s) or None}  hand-corrected timings; None drops the word
        data/words_src.json
Writes  audio/voice_cut.wav   the kept takes joined with 12 ms fades
        data/edl.json         {fps, total, segs:[{id, src, n, out}], words:[{w, s, e, seg}]}  frames at 30 fps
        base.mp4              the kept frames, 1080x1920, normal (SDR) colour.  Skip with --no-video

Every frame number used after this step is an output frame of base.mp4.
"""
import json, sys, subprocess, numpy as np, soundfile as sf
from common import P, FPS as fps, opt, to_sdr, TAG709

o = 0; segs = []
for n, a, b in P.EDL:
    a, b = round(a * fps), round(b * fps); segs.append(dict(id=n, src=a, n=b - a, out=o)); o += b - a
raw, sr = sf.read("audio/raw48.wav", dtype="float32"); spf = sr // fps; out = np.zeros(o * spf, np.float32); fd = int(.012 * sr)
for s in segs:
    x = raw[s['src'] * spf:(s['src'] + s['n']) * spf].copy(); r = np.sin(np.linspace(0, np.pi / 2, fd)) ** 2
    x[:fd] *= r; x[-fd:] *= r[::-1]; out[s['out'] * spf:(s['out'] + s['n']) * spf] = x
sf.write("audio/voice_cut.wav", out, sr)

# words -> output frames, snapped to audible energy
W = json.load(open("data/words_src.json", encoding="utf8")); WF = opt('WORD_FIX', {}); res = []
lev = lambda t: 20 * np.log10(np.sqrt(np.mean(raw[int(t * sr):int((t + .02) * sr)] ** 2)) + 1e-9)
for w in W:
    a, b = w['s'], w['e']
    fx = WF.get((w['seg'], w['w']), WF.get(w['w'], 0))
    if fx is None: continue
    if fx: a, b = fx
    while a < b - .08 and lev(a) < -46: a += .01
    while b > a + .08 and lev(b - .02) < -50: b -= .01
    for s in segs:
        if s['src'] / fps - .15 <= a < (s['src'] + s['n']) / fps:
            f = lambda t: round(min(max(t * fps - s['src'], 0), s['n']) + s['out'], 1)
            res.append(dict(w=w['w'], s=f(a), e=f(b), seg=s['id'])); break
json.dump(dict(fps=fps, total=o, segs=segs, words=res), open("data/edl.json", "w", encoding="utf8"), ensure_ascii=False)
sel = "+".join(f"between(n\\,{s['src']}\\,{s['src'] + s['n'] - 1})" for s in segs)
open("data/select.txt", "w").write(sel)
print(o, 'frames,', round(o / fps, 2), 's')
for s in segs: print(s['id'], s['out'], s['n'], ' '.join(f"{w['w']}@{w['s']:.0f}" for w in res if w['seg'] == s['id']))

if '--no-video' not in sys.argv:
    vf = f"fps={fps},select='{sel}',setpts=N/{fps}/TB,{to_sdr()}scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,format=yuv420p,{TAG709}"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', P.SRC, '-an', '-vf', vf, '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-g', '15',
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', 'base.mp4'], check=True)
    n = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', 'base.mp4'], capture_output=True, text=True).stdout.strip().strip(','))
    print('base.mp4', n, 'frames', 'OK' if n == o else f'!! expected {o}')
