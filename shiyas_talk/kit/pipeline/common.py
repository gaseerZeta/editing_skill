"""Shared by every pipeline script.

Run each script from the video's work folder (the one that holds project.py):
    python <kit>/pipeline/edl.py
"""
import os, sys, json, pathlib

sys.path.insert(0, os.getcwd())
try:
    import project as P
except ModuleNotFoundError:
    raise SystemExit('No project.py in this folder. Run from the work folder made by kit/setup_work.py')

KIT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path(os.environ.get('REEL_KIT_CACHE') or pathlib.Path.home() / '.cache' / 'gold-3d-reel')
FPS = 30
PLATE_H = 2240          # 1920 + 320 rows of mirrored table, so the camera can push in on the hands


def opt(name, default=None):
    """A value from project.py, or the house default."""
    return getattr(P, name, default)


def edl():
    return json.load(open('data/edl.json', encoding='utf8'))


def asset(*parts):
    p = CACHE.joinpath(*parts)
    if not p.exists():
        raise SystemExit(f'Missing {p}. Run kit/setup_assets.py first.')
    return str(p)


# iPhone HDR (HLG, BT.2020) to normal video. Matches the look every later step was tuned on.
TONEMAP = 'zscale=t=linear:npl=100,format=gbrpf32le,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,'
# Tag the result as plain BT.709. OpenCV reads the tags: a leftover BT.2020 tag turns skin red in every later step.
TAG709 = 'setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv'


def to_sdr():
    return TONEMAP if opt('HDR', True) else ''
