"""Start a new reel. Run with any Python 3, after setup_assets.py.

    python setup_work.py <work folder> <recording> [--font AnekMalayalam] [--props treasure_chest,lightbulb_01]

Makes   <work>/project.py, cues.py        per-video files to fill in (starters from kit/new-video)
        <work>/reel/                      the Remotion project: house engine + starter scene.ts and Main.tsx
        <work>/reel/public/fonts, models  the font and 3D models, from the cache
        <work>/py, py.cmd                 runs a pipeline step with the right Python:  ./py edl.py   (PowerShell: .\\py.cmd edl.py)
It never overwrites a file that is already there, so it is safe to run again.
"""
import json, os, pathlib, shutil, subprocess, sys

KIT = pathlib.Path(__file__).resolve().parent
CACHE = pathlib.Path(os.environ.get('REEL_KIT_CACHE') or pathlib.Path.home() / '.cache' / 'gold-3d-reel')
if len(sys.argv) < 3: raise SystemExit(__doc__)
W = pathlib.Path(sys.argv[1]).resolve(); SRC = pathlib.Path(sys.argv[2]).resolve()
opt = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
font = opt('--font', 'AnekMalayalam'); props = [p for p in opt('--props', 'treasure_chest,lightbulb_01').split(',') if p]
if not SRC.exists(): raise SystemExit(f'No recording at {SRC}')
try: env = json.loads((CACHE / 'env.json').read_text()); py = pathlib.Path(env['python']); nm = pathlib.Path(env['node_modules']); assert py.exists() and (nm / 'remotion').exists()
except Exception: raise SystemExit('The Python and Node environment is missing. Run setup_assets.py --env (or --use-env <earlier work folder>).')


def put(src, dst, edit=None):
    if dst.exists(): return
    dst.parent.mkdir(parents=True, exist_ok=True)
    if edit: dst.write_text(edit(src.read_text(encoding='utf8')), encoding='utf8', newline='\n')
    else: shutil.copy(src, dst)
    print('made', dst.relative_to(W))


for d in ('audio', 'data', 'frames', 'tmp', 'reel/out', 'reel/public'): (W / d).mkdir(parents=True, exist_ok=True)
put(KIT / 'new-video' / 'project.py', W / 'project.py', lambda s: s.replace("SRC = 'RECORDING'", f"SRC = {SRC.as_posix()!r}"))
put(KIT / 'new-video' / 'cues.py', W / 'cues.py')
for f in (KIT / 'reel').iterdir():
    if f.is_file(): put(f, W / 'reel' / f.name)
for f in (KIT / 'reel' / 'src').iterdir(): put(f, W / 'reel' / 'src' / f.name)
put(KIT / 'new-video' / 'scene.ts', W / 'reel' / 'src' / 'scene.ts', lambda s: s.replace('fonts/AnekMalayalam.ttf', f'fonts/{font}.ttf').replace("MODELS:string[]=['lightbulb_01']", 'MODELS:string[]=' + json.dumps(props)))
put(KIT / 'new-video' / 'Main.tsx', W / 'reel' / 'src' / 'Main.tsx')
f = CACHE / 'fonts' / f'{font}.ttf'
if not f.exists(): raise SystemExit(f'No {f}. Run setup_assets.py --font <script>')
put(f, W / 'reel' / 'public' / 'fonts' / f.name)
for p in props:
    if not (CACHE / 'props' / p).exists(): raise SystemExit(f'No model {p} in the cache. Run setup_assets.py --prop {p}')
    if not (W / 'reel' / 'public' / 'models' / p).exists(): shutil.copytree(CACHE / 'props' / p, W / 'reel' / 'public' / 'models' / p); print('made reel/public/models/' + p)
link = W / 'reel' / 'node_modules'
if not link.exists():
    if os.name == 'nt': subprocess.run(['cmd', '/c', 'mklink', '/J', str(link), str(nm)], check=True, stdout=subprocess.DEVNULL)
    else: os.symlink(nm, link)
    print('linked reel/node_modules')
pipe = (KIT / 'pipeline').as_posix()
(W / 'py.cmd').write_text(f'@echo off\r\nset PYTHONIOENCODING=utf-8\r\nset PYTHONDONTWRITEBYTECODE=1\r\n"{py}" "{pipe}/%1" %2 %3 %4 %5 %6 %7 %8 %9\r\n')
(W / 'py').write_text(f'#!/bin/sh\ns="$1"; shift\nPYTHONIOENCODING=utf-8 PYTHONDONTWRITEBYTECODE=1 exec "{py.as_posix()}" "{pipe}/$s" "$@"\n', newline='\n')
print(f'\nReady: {W}\nNext, from that folder:  ./py ingest.py   then read frames/ges_*.jpg and fill in project.py')
