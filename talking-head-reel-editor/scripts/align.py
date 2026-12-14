"""Forced alignment of the user's own transcript to the audio with local Whisper.

No autoregressive decoding: the known text is teacher-forced through the decoder once per
window and word times come from the cross-attention DTW (whisper.timing.find_alignment).
Malayalam is token-hungry (decoder context is 448 tokens), so the lines are aligned in a
chain of overlapping windows: each window carries 2-3 lines plus slack audio, every line but
the window's last is trusted, and the next window starts where the first untrusted line began.
usage: align.py <wav16k> <model> <out.json> <speechEndSec> <transcript.txt> [lang=ml]
       (model e.g. large-v3; set WHISPER_ROOT to choose where the model is stored)
"""
import json
import os
import re
import sys
import time

import torch
import whisper
from whisper.audio import HOP_LENGTH, N_FRAMES, N_SAMPLES, SAMPLE_RATE, log_mel_spectrogram, pad_or_trim
from whisper.timing import find_alignment
from whisper.tokenizer import get_tokenizer

wav, name, out = sys.argv[1:4]
SPEECH_END = float(sys.argv[4])
LANG = sys.argv[6] if len(sys.argv) > 6 else "ml"
# One spoken line per text line. Inline edit notes such as "(claude - bring light in hand)" are
# directions for the editor, not speech: strip them before aligning.
LINES = [re.sub(r"\s+", " ", re.sub(r"\(\s*claude\s*-[^)]*\)", " ", l)).strip() for l in open(sys.argv[5], encoding="utf-8")]
LINES = [l for l in LINES if l]

t0 = time.time()
model = whisper.load_model(name, download_root=os.environ.get("WHISPER_ROOT"), device="cpu")
tok = get_tokenizer(model.is_multilingual, num_languages=model.num_languages, language=LANG, task="transcribe")
print(f"model loaded {time.time() - t0:.0f}s", flush=True)
audio = whisper.load_audio(wav)
ntok = [len(tok.encode(" " + l)) for l in LINES]
print("tokens per line:", ntok, flush=True)

words = []
i, t = 0, 0.0
MAXTOK = 430
while i < len(LINES):
    j = i
    while j + 1 < len(LINES) and sum(ntok[i : j + 2]) <= MAXTOK and (j + 1 - i) < 3:
        j += 1
    last_window = j == len(LINES) - 1
    nwords = sum(len(LINES[k].split()) for k in range(i, j + 1))
    end = SPEECH_END if last_window else min(SPEECH_END, t + nwords / 1.9 + 1.5, t + 29.5)
    t1 = time.time()
    seg = audio[int(t * SAMPLE_RATE) : int(end * SAMPLE_RATE)]
    nframes = len(seg) // HOP_LENGTH
    mel = pad_or_trim(log_mel_spectrogram(seg, model.dims.n_mels, padding=N_SAMPLES), N_FRAMES)
    toks = tok.encode(" " + " ".join(LINES[k] for k in range(i, j + 1)))
    with torch.no_grad():
        raw = [w for w in find_alignment(model, tok, toks, mel, nframes) if w.word.strip()]
    # Whisper splits punctuation and "-suffix" pieces into their own words: fold them back
    al = []
    for w in raw:
        s = w.word.strip()
        if all(ch in ",.!?;:\"'" for ch in s):
            continue
        if s.startswith("-") and al:
            al[-1].word = al[-1].word.strip() + s
            al[-1].end = w.end
            continue
        al.append(w)
    if True:
        pass
    counts = [len(LINES[k].split()) for k in range(i, j + 1)]
    line_of = [k for k, c in zip(range(i, j + 1), counts) for _ in range(c)]
    if len(al) != len(line_of):
        print(f"  ! word count mismatch: aligned {len(al)} vs text {len(line_of)}", flush=True)
    trusted_to = j if last_window else max(i, j - 1)
    got = [{"line": line_of[min(n, len(line_of) - 1)], "word": w.word.strip(), "start": round(t + float(w.start), 3), "end": round(t + float(w.end), 3), "p": round(float(w.probability), 3)} for n, w in enumerate(al)]
    keep = [g for g in got if g["line"] <= trusted_to]
    words.extend(keep)
    print(f"window {t:.2f}-{end:.2f}s lines {i}-{j} (trust ..{trusted_to}) {len(toks)} tok, {time.time() - t1:.0f}s", flush=True)
    if last_window:
        break
    nxt = [g for g in got if g["line"] == trusted_to + 1]
    i = trusted_to + 1
    t = max(0.0, nxt[0]["start"] - 0.20)

json.dump({"lines": LINES, "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for k in range(len(LINES)):
    ws = [w for w in words if w["line"] == k]
    print(f"L{k + 1} {ws[0]['start']:6.2f}-{ws[-1]['end']:6.2f}  " + " ".join(f"{w['word']}@{w['start']:.2f}" for w in ws), flush=True)
