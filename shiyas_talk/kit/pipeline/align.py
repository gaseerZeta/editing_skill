"""Time every spoken word (forced alignment with the MMS aligner).

Reads   project.SEG   [(start s, end s, "words as spoken"), ...]  boundaries sit inside silences
        project.EN    how to say Latin-script words the aligner would misread, e.g. {"KSUM": "kesam"}
Writes  data/words_src.json   [{seg, w, s, e, p}]  times in source seconds, p = confidence 0..1

Write numbers as the words that were spoken. Leave filler and false starts in SEG: the audio must match
the text. They are dropped later, in the cut list. Re-check any word with p under about 0.3 by ear or
with probe() below.

Malayalam and Latin script are built in. For another script, add a romaniser to ROM (letters a-z only).
"""
import json, re, sys, os
from common import P, CACHE, opt

os.environ.setdefault('HF_HOME', str(CACHE / 'hf'))
import numpy as np, torch, torchaudio, soundfile as sf
from transformers import AutoModelForCTC, AutoTokenizer

C = dict(zip("കഖഗഘങചഛജഝഞടഠഡഢണതഥദധനപഫബഭമയരലവശഷസഹളഴറ",
             "k kh g gh ng ch chh j jh nj t th d dh n th th d dh n p f b bh m y r l v sh sh s h l zh r".split()))
V = dict(zip("അആഇഈഉഊഋഎഏഐഒഓഔ", "a aa i ee u oo ru e e ai o o au".split()))
M = dict(zip("ാിീുൂൃെേൈൊോൗൌ", "aa i ee u oo ru e e ai o o au au".split()))
CH = dict(zip("ൻർൽൾൺൿ", "n r l l n k".split()))
EN = opt('EN', {})


def rom_ml(w):
    w = w.replace("ന്റ", "ണ്ട").replace("റ്റ", "ട്ട"); o = ""; i = 0
    while i < len(w):
        c = w[i]; n = w[i + 1] if i + 1 < len(w) else ""
        if c in C:
            o += C[c]
            if n == "്": i += 2; continue
            if n in M: o += M[n]; i += 2; continue
            o += "a"
        elif c in V: o += V[c]
        elif c in CH: o += CH[c]
        elif c == "ം": o += "m"
        elif c.isascii() and c.isalpha(): o += c.lower()
        i += 1
    return re.sub(r"(.)\1+", r"\1", o)


ROM = {'ml': rom_ml, 'en': lambda w: re.sub(r'[^a-z]', '', w.lower())}


def rom(w):
    if w in EN: return EN[w]
    r = ROM[opt('LANG', 'ml')](w)
    if not r: raise SystemExit(f'"{w}" has no sound after romanising. Spell it as spoken, or add it to EN in project.py')
    return r


name = "MahmoudAshraf/mms-300m-1130-forced-aligner"
tok = AutoTokenizer.from_pretrained(name); mdl = AutoModelForCTC.from_pretrained(name).eval()
vocab = tok.get_vocab(); blank = tok.pad_token_id if tok.pad_token_id is not None else 0
wav, sr = sf.read("audio/raw16.wav", dtype="float32")


def run(a, b, t):
    x = torch.tensor(wav[int(a * sr):int(b * sr)]); x = (x - x.mean()) / (x.std() + 1e-6)
    with torch.no_grad(): lp = mdl(x[None]).logits.log_softmax(-1)
    words = t.split(); ids = []; own = []
    for k, w in enumerate(words):
        for ch in rom(w):
            if ch in vocab: ids.append(vocab[ch]); own.append(k)
    al, sc = torchaudio.functional.forced_align(lp, torch.tensor([ids]), blank=blank)
    sp = torchaudio.functional.merge_tokens(al[0], sc[0].exp(), blank=blank)
    f = (b - a) / lp.shape[1]; res = []
    for k, w in enumerate(words):
        s = [q for q, o in zip(sp, own) if o == k]
        res.append(dict(w=w, s=round(a + s[0].start * f, 3), e=round(a + s[-1].end * f, 3), p=round(float(np.mean([q.score for q in s])), 2)))
    return res


def probe(a, b, t):
    """python align.py probe 58.2 60.8 "words"  -> timing of a short stretch, plus loudness every 30 ms."""
    for r in run(a, b, t): print(f"{r['w']}[{r['s']:.2f}-{r['e']:.2f} {r['p']}]", end=' ')
    print('\ndB', ' '.join(f"{20 * np.log10(np.sqrt(np.mean(wav[int(q * sr):int((q + .03) * sr)] ** 2)) + 1e-9):.0f}" for q in np.arange(a, b, .03)))


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'probe':
        probe(float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]); raise SystemExit
    out = []
    for si, (a, b, t) in enumerate(P.SEG):
        r = [dict(seg=si, **q) for q in run(a, b, t)]; out += r
        print(si, " ".join(f"{q['w']}[{q['s']:.2f}-{q['e']:.2f} {q['p']}]" for q in r), flush=True)
    json.dump(out, open("data/words_src.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
