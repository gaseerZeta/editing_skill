"""Sound: clean the voice, place the effects, compose the score, mix and master.

Reads   audio/voice_cut.wav, cues.py (effects), project.SCORE / HOLES / END
Writes  reel/public/mix.wav          the finished stereo track, about -14 LUFS, peaks limited to -1.7 dB
        audio/stem_voice.wav, stem_music.wav, stem_sfx.wav   24-bit stems at their level in the mix
Prints  loudness of each stem, the music level of each section, and how far the voice sits above the bed.

The score is written for the edit, not laid under it. project.SCORE lists sections
    (start frame, end frame, beats, "chords, one per bar of 4 beats", mood)
The beat length of each section is fitted so that the mood changes exactly on its cut (aim for 80 to 100 BPM:
the script prints the BPM of each section). Key: D major / B minor. Chords: D G A Bm Em, plus Df (D over F sharp),
Fm (F sharp minor), Gm (G with added colour).
Moods, quiet to full:
    hook       low pulse and two piano notes; leaves room for the title
    caution    dark: low piano, cello, slow kick. For the warning
    curious    light pulse, kick, single piano notes. For a question or a list being set up
    gentle     piano and soft strings, no drums. For a personal or simple point
    wonder     piano over a pad, strings, a riser at the end. For the build-up to the reveal
    steady     pulse, kick, shaker. For plain requirements
    heart      strings and piano. For the emotional close
    confident  full band: bass, kick, snap, shaker, piano, strings. The main explanation
    build      as confident, growing bar by bar, with cello spiccato. Toward the biggest fact
    uplift     confident, a little louder, violins from the start. The call to action
    peak       everything. The biggest moment; keep it short
    arrive     piano, strings and bass, no drums. Under the end card; the final chord lands on project.END
"""
import numpy as np, soundfile as sf, subprocess, pathlib, re, importlib
from scipy.signal import fftconvolve, resample_poly, sosfiltfilt, butter, stft
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
from common import P, opt, asset
import sound
from sound import sr, N, F, bp, lp, hp

# ---- voice: rumble out, less boxiness, more presence and air, de-ess, two gentle compressors ---------------------
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voice_cut.wav', '-af',
                'highpass=f=78,equalizer=f=240:t=q:w=1.1:g=-2.2,equalizer=f=3300:t=q:w=1.0:g=2.4,treble=g=2:f=9500,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-24dB:ratio=3:attack=6:release=120:makeup=1,acompressor=threshold=-14dB:ratio=2.2:attack=2:release=70',
                '-ar', '48000', '-c:a', 'pcm_f32le', 'audio/voice_proc.wav'], check=True)
v = sf.read('audio/voice_proc.wav', dtype='float32')[0]; v = np.pad(v, (0, max(0, N - len(v))))[:N]


def lufs(x):
    sf.write('audio/_t.wav', x, sr, subtype='FLOAT'); r = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'audio/_t.wav', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.split('I:')[-1].split('LUFS')[0])


v *= 10 ** ((-15.2 - lufs(v)) / 20)

# ---- effects: cues.py places them --------------------------------------------------------------------------------
importlib.import_module('cues')
FX = (sound.fx + np.stack([fftconvolve(sound.fxr[i], sound.ir[i])[:N] for i in (0, 1)]) * .55) * .85

# ---- instruments: sampled piano, cello and violin sections, cello spiccato; synthesised pad, bass, pulse, drums ----
PC = dict(C=0, Cs=1, D=2, Ds=3, E=4, F=5, Fs=6, G=7, Gs=8, A=9, As=10, B=11); LIB = {}
for p in sorted(pathlib.Path(asset('samples')).rglob('*.wav')):
    d = p.parent.name
    if d not in ('piano', 'cello', 'violin', 'spic'): continue
    x, s = sf.read(p, dtype='float32', always_2d=True); x = x.T[[0, -1]]
    if s != sr: x = resample_poly(x, 160, 147, axis=-1) if s == 44100 else resample_poly(x, sr, s, axis=-1)
    m = re.search(r'_([A-G]s?)(\d)_', p.name); k = 12 * (int(m[2]) + 1) + PC[m[1]] + (0 if d == 'piano' else 12)
    e = np.abs(x).max(0); on = int(np.argmax(e > (.02 if d == 'piano' else .10) * e.max())); x = x[:, max(0, on - int(.004 * sr)):]
    q = x[:, int(.05 * sr):int((.5 if d in ('piano', 'spic') else 4) * sr)]; LIB.setdefault(d, {}).setdefault(k, []).append(x / np.sqrt((q ** 2).mean() + 1e-12))


def note(d, k, dur, rr=0):
    L = LIB[d]; b = min(L, key=lambda q: (abs(q - k), q > k)); x = L[b][rr % len(L[b])]; t = np.arange(int(dur * sr)) * 2 ** ((k - b) / 12); t = t[t < x.shape[1] - 2]; a = np.arange(x.shape[1]); return np.stack([np.interp(t, a, c) for c in x])


def ev(n, a, r):
    e = np.ones(n); A = min(int(a * sr), n); R = min(int(r * sr), n); e[:A] *= np.sin(np.linspace(0, np.pi / 2, A)) ** 2; e[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2; return e


B = {k: np.zeros((2, N)) for k in ('piano', 'str', 'pad', 'bass', 'pulse', 'drum')}


def add(b, x, f, g=1, pan=0):
    i = int(round(f * 1600)); x = np.atleast_2d(x); x = np.repeat(x, 2, 0) if len(x) == 1 else x
    if i < 0: x = x[:, -i:]; i = 0
    x = x[:, :max(0, N - i)]; B[b][0, i:i + x.shape[1]] += x[0] * g * np.cos((pan + 1) * np.pi / 4) * 1.414; B[b][1, i:i + x.shape[1]] += x[1] * g * np.sin((pan + 1) * np.pi / 4) * 1.414


r2 = np.random.default_rng(3); hu = lambda s=.18: r2.normal(0, s)      # hu: a few milliseconds of human timing
def pno(k, f, g, d=3.6): x = note('piano', k, d); add('piano', x * ev(x.shape[1], .002, 1.4), f + hu(), g * r2.uniform(.9, 1.08), (k - 60) / 55)
def sus(d, k, f, n, g, a=.6, r=1.0, pan=0): x = note(d, k, n / 30 + r); add('str', x * ev(x.shape[1], a, r), f - a * 9, g, pan)
def saw(f, n, ph=0): t = np.arange(n) / sr; return sum(np.sin(2 * np.pi * f * h * t + ph * h) / h for h in range(1, min(14, int(2600 / f) + 2)))
def pad(ks, f, n, g, cut=1100, a=.7, r=.9):
    m = int((n / 30 + r) * sr); o = np.zeros((2, m))
    for k in ks:
        h = 440 * 2 ** ((k - 69) / 12)
        for j, (c, p) in enumerate(((-6, -.8), (-2, .5), (3, -.4), (7, .8))): w = saw(h * 2 ** (c / 1200), m, r2.uniform(0, 6)); o[0] += w * (1 - p) / 2; o[1] += w * (1 + p) / 2
    o = lp(lp(o, cut), cut * 1.6); add('pad', o / np.sqrt((o ** 2).mean()) * ev(m, a, r), f - a * 8, g)
def bass(k, f, n, g):
    m = int(n / 30 * sr); h = 440 * 2 ** ((k - 69) / 12); x = np.tanh(1.5 * lp(saw(h, m), 420)) + .5 * np.sin(2 * np.pi * h * np.arange(m) / sr); add('bass', lp(x, 700) * ev(m, .008, min(.12, n / 60)), f, g)
def mute(k, f, g, pan=0, cut=1500):       # damped analog pluck, dark and dry
    m = int(.3 * sr); h = 440 * 2 ** ((k - 69) / 12); t = np.arange(m) / sr; x = lp(saw(h, m) * np.exp(-t * 17), cut) * ev(m, .003, .08); add('pulse', x, f + hu(.08), g, pan)
def spc(k, f, g, rr, pan=-.2): x = note('spic', k, .45, rr); add('pulse', lp(x, 2600) * ev(x.shape[1], .003, .18), f + hu(.12), g, pan)
def kick(f, g): t = np.arange(int(.34 * sr)) / sr; x = np.sin(2 * np.pi * (49 * t + 5.2 * (1 - np.exp(-t * 34)))) * np.exp(-t * 10) + .12 * lp(r2.standard_normal(len(t)), 1800) * np.exp(-t * 160); add('drum', x * ev(len(t), .001, .06), f, g)
def snap(f, g):
    m = int(.26 * sr); t = np.arange(m) / sr; x = bp(r2.standard_normal((2, m)), 900, 3600) * (np.exp(-t * 32) + .5 * np.exp(-np.maximum(0, t - .011) * 40) * (t > .011)); add('drum', x * ev(m, .001, .08), f + .15, g)
def shk(f, g, pan=.3): m = int(.09 * sr); t = np.linspace(0, 1, m); add('drum', bp(r2.standard_normal(m), 3800, 8200) * np.sin(np.pi * t) ** 2, f - .6 + hu(.1), g, pan)
def rise(f, n, g): m = int(n / 30 * sr); t = np.linspace(0, 1, m); x = r2.standard_normal((2, m)); add('pad', (bp(x, 300, 1200) * (1 - t) + bp(x, 700, 2600) * t) * t ** 2.5 * ev(m, .1, .03), f, g)


# ---- harmony: bass note, cello pair, violin pair, arpeggio notes -------------------------------------------------
CH = dict(Bm=(35, (54, 59), (62, 66), (47, 54, 59, 62, 66, 69)), G=(31, (50, 59), (62, 66), (43, 50, 59, 62, 66, 69)), D=(38, (50, 57), (62, 66), (50, 57, 62, 64, 66, 69)), Df=(30, (50, 57), (62, 69), (54, 50, 57, 62, 66, 69)),
          A=(33, (52, 57), (61, 64), (45, 52, 57, 61, 64, 69)), Em=(40, (52, 59), (62, 67), (40, 52, 59, 62, 64, 67)), Fm=(30, (54, 57), (61, 64), (54, 49, 54, 57, 61, 64)), Gm=(31, (50, 57), (62, 66), (43, 50, 57, 59, 62, 66)))
SEC = P.SCORE; HOLES = opt('HOLES', []); END = P.END
for a, b, nb, chs, st in SEC:
    L = (b - a) / nb; chs = chs.split(); nbar = len(chs); print(f'{st:10s} {1800 / L:5.1f} BPM  {nb} beats')
    for q in range(nb):
        bar_, pos = divmod(q, 4); c = CH[chs[min(bar_, nbar - 1)]]; bs, ce, vi, ar = c; f = a + q * L; first = pos == 0; left = min(4, nb - q); last = q >= nb - 1

        def strs(g, hi=0, al=.6):
            if first:
                for i, k in enumerate(ce): sus('cello', k, f, left * L, .34 * g, al, 1.0, -.35 + .2 * i)
                if hi:
                    for i, k in enumerate(vi): sus('violin', k, f, left * L, .17 * hi, al + .3, 1.1, .3 + .2 * i)
        low = bs + 12 if bs < 36 else bs
        if st == 'hook':
            if not any(x <= f < y for x, y in HOLES):
                stop = min([x for x, y in HOLES if f < x < b] + [b])
                if first: pad((ar[1], ar[2]), f, stop - f, .16, 700, .3, .25)
                for h in (0, .5): mute(low, f + h * L, .30 if h == 0 else .2, -.1, 900)
                if first: pno(ar[2], f, .4); pno(ar[1], f, .35)
        elif st == 'wonder':
            if first: pad(ar[1:4], f, left * L, .15, 900); strs(.55)
            pno(ar[[2, 4, 3, 5][pos]], f, .34); pno(ar[[3, 5][pos % 2]], f + L / 2, .2)
            if q == 5: rise(f, 3 * L, .05)
        elif st in ('confident', 'uplift'):
            g = 1 if st == 'confident' else 1.15
            if first: pad(ar[1:5], f, left * L, .13 * g, 1300)
            strs(.6 * g, .55 * g if (st == 'uplift' or q >= nb / 2) else 0)      # violins join for the second half
            bass(low, f, L * (.9 if pos in (0, 2) else .42), .30 * g)
            if first: [pno(k, f, .36 * g) for k in (ar[0], ar[2], ar[3], ar[4])]
            if pos == 1: pno(ar[4], f + L / 2, .26)
            if pos == 2: pno(ar[3], f + L / 2, .28); pno(ar[5], f + L / 2, .2)
            if not last:
                if pos in (0, 2): kick(f, .5 * g)
                if pos in (1, 3): snap(f, .10 * g)
                shk(f + .5 * L, .05)
            for h in range(2): mute(low + (12 if h else 0), f + h * L / 2, .15, -.25)
        elif st == 'curious':
            if first: pad(ar[2:4], f, left * L, .09, 900); bass(low, f, L * 1.6, .24)
            for h, k in ((0, ar[2]), (.5, ar[3]), (.75, ar[2])): mute(k, f + h * L, .17 if h else .24, .2)
            if pos in (0, 2) and not last: kick(f, .34)
            if not last: shk(f + L / 2, .045)
            if pos == 0: pno(ar[3], f, .3)
            if pos == 2: pno(ar[4], f, .26)
        elif st == 'gentle':
            if first: pad(ar[1:4], f, left * L, .12, 850, .9); strs(.5, .4, .8)
            pno(ar[[0, 2, 3, 2][pos]], f, [.42, .28, .32, .26][pos]); pno(ar[[2, 4, 5, 3][pos]], f + L / 2, .24)
        elif st == 'build':
            p = q / nb
            if first: pad(ar[1:5], f, left * L, .11 + .05 * p, 1000 + 600 * p)
            strs(.6 + .3 * p, .75 * p if q >= 8 else 0); bass(low, f, L * (.9 if pos in (0, 2) else .45), .28 + .06 * p)
            for h in range(4): spc([low, low, ar[1], low][h] if h != 2 else ar[1], f + h * L / 4, (.10 + .07 * p) * (1.2 if h == 0 else .8), q + h)
            if first: [pno(k, f, .36) for k in (ar[0], ar[2], ar[4])]
            if pos in (1, 3): pno(ar[3], f + L / 2, .24)
            if not last:
                if pos in (0, 2): kick(f, .46 + .08 * p)
                if q >= 4 and pos in (1, 3): snap(f, .08 + .04 * p)
                if q >= 8: shk(f + L / 2, .05); shk(f + L / 4, .025, -.3)
            if q == nb - 2: rise(f, 2 * L, .05)
        elif st == 'peak':
            if first: pad(ar[1:5], f, left * L, .17, 1800); [pno(k, f, .42) for k in (ar[0], ar[2], ar[3], ar[4])]
            strs(.95, 1.0); bass(low, f, L * .9, .34)
            for h in range(4): spc(low if h != 2 else ar[1], f + h * L / 4, .18 * (1.2 if h == 0 else .8), q + h)
            pno(ar[[3, 4, 5, 4][pos]], f + L / 2, .3)
            if not last:
                kick(f, .5 if pos in (0, 2) else .25)
                if pos in (1, 3): snap(f, .12)
                shk(f + L / 2, .055); shk(f + L / 4, .03, -.3); shk(f + 3 * L / 4, .03, -.3)
        elif st == 'caution':
            if first: pad((ar[0] + 12 if ar[0] < 45 else ar[0], ar[1]), f, left * L, .13, 600); strs(.75); pno(ar[0], f, .5); pno(ar[2], f, .25)
            if pos == 2: pno(ar[3], f + L / 2, .2)
            if pos == 0: kick(f, .36); kick(f + L * .5, .22)
            if q >= 6: [mute(low, f + h * L / 2, .15, -.1, 800) for h in range(2)]
        elif st == 'steady':
            if first: pad(ar[1:4], f, left * L, .1, 900); bass(low, f, L * 1.5, .26)
            for h in range(2): mute([ar[1], ar[2]][h], f + h * L / 2, .2, .15)
            if pos in (0, 2): kick(f, .38); pno(ar[3], f, .28)
            shk(f + L / 2, .045)
        elif st == 'heart':
            strs(.95, .75, .9)
            if first: pad(ar[1:3], f, left * L, .07, 700)
            pno(ar[[0, 3, 4, 3][pos]], f, [.46, .3, .36, .3][pos]); pno(ar[[2, 4, 5, 2][pos]], f + L / 2, .26)
            if q == nb - 2: rise(f, 2 * L, .05)
        elif st == 'arrive':
            if first: pad(ar[1:5], f, left * L, .14, 1200); bass(low, f, L * 2.5, .26)
            strs(.7, .8); pno(ar[[0, 3, 4, 5][pos]], f, .34); pno(ar[[2, 4, 3, 4][pos]], f + L / 2, .22)
        else: raise SystemExit(f'Unknown mood "{st}"')
# the last chord: D major, spread, with one soft kick, as the name settles
for k, g in ((38, .5), (50, .42), (57, .4), (62, .38), (66, .32), (69, .26)): pno(k, END + (k % 5) * .4, g, 2.6)
pad((50, 57, 62, 66), END, 40, .15, 1300, .15, .9); bass(38, END, 45, .3); kick(END, .4)
for i, k in enumerate((50, 57)): sus('cello', k, END, 40, .32, .35, .9, -.3 + .2 * i)
for i, k in enumerate((62, 66)): sus('violin', k, END, 40, .15, .5, .9, .3 + .2 * i)

# ---- bus tone, levels per section, room, and making way for the voice ----------------------------------------------
B['piano'] = lp(hp(B['piano'], 90), 5200); B['str'] = lp(hp(B['str'], 120), 5200); B['pad'] = hp(B['pad'], 140); B['bass'] = hp(B['bass'], 42); B['pulse'] = hp(B['pulse'], 110)
n = int(2.0 * sr); ir2 = np.stack([lp(r2.standard_normal(n), 4200) * np.exp(-np.arange(n) / sr * 3.3) for _ in (0, 1)]); ir2[:, :int(.016 * sr)] = 0; ir2 /= np.sqrt((ir2 ** 2).sum(1, keepdims=True))
send = B['piano'] + .6 * B['str'] + .5 * B['pulse'] + .35 * hp(B['drum'], 500); wet = hp(np.stack([fftconvolve(send[i], ir2[i])[:N] for i in (0, 1)]), 200)
mu = B['piano'] * .56 + B['str'] * .42 + B['pad'] * 1.0 + B['bass'] * .62 + B['pulse'] * 1.5 + B['drum'] * 1.75 + .26 * wet
LV = dict(hook=-3.5, wonder=-2, confident=-1, curious=-2, gentle=-2, build=-.5, peak=.8, caution=-2.5, steady=-1.8, heart=-1.2, uplift=0, arrive=-1)   # dB, relative
gx = np.ones(N)
for a, b, _, _, st in SEC: i, j = int(F(a) * sr), int(F(b) * sr); seg = hp(mu[:, i:j], 110); gx[i:j] = 10 ** (LV[st] / 20) * .2 / np.sqrt((seg ** 2).mean())
gx[int(F(END) * sr):] = gx[int(F(END - 2) * sr)]; gx = np.repeat(gaussian_filter1d(gx[::48], 70, mode='nearest'), 48)[:N]; mu *= gx
pr = butter(1, [1000, 3400], 'band', fs=sr, output='sos'); mu = mu - .35 * sosfiltfilt(pr, mu, axis=-1)          # a dip where consonants live
h = np.ones(N)
for a, b in HOLES: h[int(F(a + 1) * sr):int(F(b) * sr)] = .12
mu *= np.repeat(gaussian_filter1d(h[::48], 14), 48)[:N]
act = maximum_filter1d(np.abs(v), int(.16 * sr)); act = gaussian_filter1d(np.clip(act / .12, 0, 1)[::48], 160); mu *= 1 - .36 * np.interp(np.arange(N), np.arange(len(act)) * 48, act)   # duck under speech
fi = np.ones(N); fi[:int(.12 * sr)] = np.linspace(0, 1, int(.12 * sr)); k = int(.7 * sr); fi[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 2; mu *= fi

# ---- mix: voice -15.2 LUFS, music 14 dB under it, whole mix to -14.2 LUFS, then a clean limiter --------------------
lf = lambda x: lufs(x.T.astype(np.float32)); mu *= 10 ** ((-29.2 - lf(mu)) / 20); V = np.stack([v, v]); mix = V + mu + FX; g = 10 ** ((-14.2 - lf(mix)) / 20)
sf.write('audio/premix.wav', (mix * g).T.astype(np.float32), sr, subtype='FLOAT')
print()
for nme, s in (('voice', V), ('music', mu), ('sfx', FX)):
    s = (s * g).T.astype(np.float32); sf.write(f'audio/stem_{nme}.wav', s, sr, subtype='PCM_24'); print(f'{nme:6s} {lufs(s):6.1f} LUFS   peak {20 * np.log10(np.abs(s).max()):5.1f} dB')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/premix.wav', '-af', 'aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=disabled,aresample=48000', '-c:a', 'pcm_s24le', 'reel/public/mix.wav'], check=True)
m = sf.read('reel/public/mix.wav', dtype='float32')[0]; print(f'mix    {lufs(m):6.1f} LUFS   peak {20 * np.log10(np.abs(m).max()):5.1f} dB   {len(m) / sr:.2f} s')
for a, b, _, _, st in SEC: print(f'{st:10s} music {20 * np.log10(np.sqrt(((mu * g)[:, int(F(a) * sr):int(F(b) * sr)] ** 2).mean())):6.1f} dB')
sp = lambda x: np.abs(stft(x.mean(0), sr, nperseg=4096, noverlap=3072)[2]); fq = np.fft.rfftfreq(4096, 1 / sr); bd = (fq > 1000) & (fq < 4000)
Zv = sp(V * g); Zb = sp((mu + FX) * g); e = Zv[bd].sum(0); on = e > np.percentile(e, 50)
r = 20 * np.log10((np.sqrt((Zv[bd] ** 2).sum(0)) / np.sqrt((Zb[bd] ** 2).sum(0) + 1e-12))[on])
print(f'voice over music+effects in the speech band (1-4 kHz): median {np.percentile(r, 50):.1f} dB, worst 5% {np.percentile(r, 5):.1f} dB  (keep the worst above about 6 dB)')
