"""One-time setup per computer. Run with any Python 3.

    python setup_assets.py                     download the shared assets (about 200 MB) into the cache
    python setup_assets.py --font devanagari   also fetch the Anek font for another script (latin, tamil, telugu, kannada, bangla, gujarati, gurmukhi, odia)
    python setup_assets.py --prop <name>       also fetch another free 3D model from polyhaven.com/models (the name in its address)
    python setup_assets.py --env               install the shared Python and Node environment (about 2.2 GB, 10 minutes; needs uv and npm)
    python setup_assets.py --use-env <folder>  instead, borrow the environment of an earlier reel's work folder (its venv and reel/node_modules)

Cache: ~/.cache/gold-3d-reel, or the folder named in REEL_KIT_CACHE.
    models/   hand_landmarker.task (MediaPipe, Apache-2.0), rvm_mobilenetv3_fp32.onnx (Robust Video Matting, GPL-3.0)
    fonts/    Anek variable fonts (SIL Open Font Licence)
    props/    treasure_chest, lightbulb_01 (Poly Haven, CC0)
    samples/  piano (VCSL), cello, cello spiccato and violin sections (VSCO-2-CE): both CC0
    env.json  where the Python and Node environment is
Every download is checked against its published size or checksum. Nothing is fetched twice.
"""
import hashlib, json, os, pathlib, re, shutil, subprocess, sys
import urllib.parse as up, urllib.request as ur
from concurrent.futures import ThreadPoolExecutor

KIT = pathlib.Path(__file__).resolve().parent
CACHE = pathlib.Path(os.environ.get('REEL_KIT_CACHE') or pathlib.Path.home() / '.cache' / 'gold-3d-reel')
get = lambda u: ur.urlopen(ur.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=180).read()
arg = lambda k: [sys.argv[i + 1] for i, a in enumerate(sys.argv[:-1]) if a == k]

FILES = [('models/hand_landmarker.task', 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task', 'fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1'),
         ('models/rvm_mobilenetv3_fp32.onnx', 'https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx', '88d4531297118f595bf2fd60f6f566aec2e559393802d1f436c380f0cbbd2828'),
         ('fonts/AnekMalayalam.ttf', 'https://github.com/google/fonts/raw/main/ofl/anekmalayalam/AnekMalayalam%5Bwdth%2Cwght%5D.ttf', '319ccd3dc61afce2a5f2e5f3ce16f555c1f385390e80d12af7b9d017dd4993fe')]
for s in arg('--font'):
    n = 'Anek' + s.capitalize(); FILES.append((f'fonts/{n}.ttf', f'https://github.com/google/fonts/raw/main/ofl/anek{s.lower()}/{n}%5Bwdth%2Cwght%5D.ttf', None))
SAMPLES = [('sgossner/VCSL', 'piano', r'^Chordophones/Zithers/Grand Piano, Steinway B/Sus/.*_(C[1-6]|E[1-5]|G#[1-5])_vl2_rr1\.wav$'),
           ('sgossner/VSCO-2-CE', 'cello', r'^Strings/Cello Section/susvib/.*_v1_1\.wav$'), ('sgossner/VSCO-2-CE', 'spic', r'^Strings/Cello Section/spic/.*_v1_RR[12]\.wav$'),
           ('sgossner/VSCO-2-CE', 'violin', r'^Strings/Violin Section/susVib/.*_v1\.wav$')]
PROPS = ['treasure_chest', 'lightbulb_01'] + arg('--prop')


def assets():
    for rel, url, sha in FILES:
        p = CACHE / rel
        if p.exists(): print('have', rel); continue
        b = get(url)
        if sha and hashlib.sha256(b).hexdigest() != sha: raise SystemExit(f'{rel}: checksum differs from the file this kit was tested with. Not saved.')
        p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(b); print('got ', rel, len(b))
    for m in PROPS:
        R = CACHE / 'props' / m
        if (R / f'{m}.gltf').exists(): print('have', 'props/' + m); continue
        d = json.loads(get(f'https://api.polyhaven.com/files/{m}'))['gltf']['2k']['gltf']
        for n, i in {f'{m}.gltf': d, **d['include']}.items():
            assert '..' not in n and not n.startswith('/') and i['url'].startswith('https://dl.polyhaven.org/'), n
            b = get(i['url']); assert hashlib.md5(b).hexdigest() == i['md5'], n
            p = R / n; p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(b)
        print('got ', 'props/' + m)
    jobs = []; trees = {}
    for repo, d, pat in SAMPLES:
        if (CACHE / 'samples' / d).exists(): print('have', 'samples/' + d); continue
        if repo not in trees: trees[repo] = json.loads(get(f'https://api.github.com/repos/{repo}/git/trees/master?recursive=1'))['tree']
        jobs += [(repo, d, x['path'], x['sha']) for x in trees[repo] if re.search(pat, x['path'])]

    def one(j):
        repo, d, path, sha = j; n = re.sub(r'[^\w.#-]', '_', path.split('/')[-1]).replace('#', 's')
        b = get(f'https://raw.githubusercontent.com/{repo}/master/{up.quote(path)}'); assert hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest() == sha, path
        o = CACHE / 'samples' / ('_' + d) / n; o.parent.mkdir(parents=True, exist_ok=True); o.write_bytes(b); return len(b)
    if jobs:
        with ThreadPoolExecutor(6) as e: z = list(e.map(one, jobs))
        for d in {j[1] for j in jobs}: (CACHE / 'samples' / ('_' + d)).rename(CACHE / 'samples' / d)       # a set appears only when complete
        print('got ', len(z), 'samples,', round(sum(z) / 1e6), 'MB')


def env_paths(root):
    root = pathlib.Path(root); py = root / 'venv' / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
    nm = root / 'reel' / 'node_modules' if (root / 'reel' / 'node_modules').exists() else root / 'node' / 'node_modules'
    return py, nm


def save_env(py, nm):
    if not py.exists() or not (nm / 'remotion').exists(): raise SystemExit(f'No working environment there: need {py} and {nm}')
    CACHE.mkdir(parents=True, exist_ok=True); (CACHE / 'env.json').write_text(json.dumps(dict(python=str(py), node_modules=str(nm)), indent=1)); print('environment:', py, '|', nm)


def make_env():
    E = CACHE / 'env'; (E / 'node').mkdir(parents=True, exist_ok=True)
    if not env_paths(E)[0].exists():
        if shutil.which('uv'):
            subprocess.run(['uv', 'venv', str(E / 'venv'), '--python', '3.12'], check=True)
            subprocess.run(['uv', 'pip', 'install', '-p', str(E / 'venv'), '-r', str(KIT / 'requirements.txt')], check=True)
        else:
            subprocess.run([sys.executable, '-m', 'venv', str(E / 'venv')], check=True)
            subprocess.run([str(env_paths(E)[0]), '-m', 'pip', 'install', '-r', str(KIT / 'requirements.txt')], check=True)
    for f in ('package.json', 'package-lock.json'): shutil.copy(KIT / 'reel' / f, E / 'node' / f)
    if not (E / 'node' / 'node_modules' / 'remotion').exists(): subprocess.run('npm ci', cwd=E / 'node', shell=True, check=True)
    save_env(*env_paths(E))


if __name__ == '__main__':
    assets()
    if '--env' in sys.argv: make_env()
    for f in arg('--use-env'): save_env(*env_paths(f))
    if not (CACHE / 'env.json').exists(): print('No environment yet: run again with --env, or with --use-env <an earlier reel work folder>.')
