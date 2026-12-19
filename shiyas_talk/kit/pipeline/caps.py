"""Captions: pair the on-screen text with the word timings, and hand the edit's numbers to Remotion.

Reads   project.CAPS   the caption text, one token per spoken word, in order:
            *word   key word (gold, larger)        !word   negative or warning word (red, larger)
            _word   join to the previous token with no space        +word   extra token with no spoken word of its own
            |       end of a phrase: one phrase is on screen at a time (2 to 4 words, at most 2 lines)
        project.caps_fix(W)   optional: correct the word list first (move, insert or drop a word); returns the list
        project.CAPS_OVERRUN  ids of takes whose phrase may stay up after the take ends
Writes  reel/src/caps.json   [{a, b, w:[{t, k, j, s, e}]}]  frames
        reel/src/edit.json   {cut, total, y0, chap}  shared with the Remotion scene

The token count must equal the spoken word count. If it does not, the script prints both side by side and stops.
"""
import json
from common import P, edl, opt

D = edl(); W = D['words']; CUT = D['total']
if hasattr(P, 'caps_fix'): W = P.caps_fix(W)
ph = []; cur = []; i = 0
for t in P.CAPS.split():
    if t == '|':
        if cur: ph.append(cur)
        cur = []; continue
    if t[0] == '+' and cur: cur.append(dict(t=t[1:], k='', j=0, s=cur[-1]['s'] + 4, e=cur[-1]['e'] + 8)); continue
    if i >= len(W): print('MORE TOKENS THAN WORDS:', t); i += 1; continue
    w = W[i]; i += 1; k = '*' if t[0] == '*' else '!' if t[0] == '!' else ''; j = t[0] == '_'
    cur.append(dict(t=t.lstrip('*!_'), k=k, j=int(j), s=w['s'], e=w['e'], src=w['w'], seg=w['seg']))
if cur: ph.append(cur)
print(i, 'tokens,', len(W), 'spoken words')
if i != len(W):
    for p in ph: print(" ".join(f"{w['t']}<{w.get('src', '')}>" for w in p))
    raise SystemExit('Token count and word count differ: fix CAPS so each token sits on its spoken word.')
segend = {s['id']: s['out'] + s['n'] for s in D['segs']}; over = opt('CAPS_OVERRUN', ()); o = []
for n, p in enumerate(ph):
    a = max(0, p[0]['s'] - 2); nx = ph[n + 1][0]['s'] - 2 if n + 1 < len(ph) else CUT
    b = min(nx, p[-1]['e'] + 14, segend[p[0]['seg']] if p[0]['seg'] not in over else 9999); o.append(dict(a=a, b=b, w=p))
o[0]['a'] = 0
json.dump(o, open('reel/src/caps.json', 'w', encoding='utf8'), ensure_ascii=False)
json.dump(dict(cut=CUT, total=CUT + opt('TAIL', 49), y0=opt('Y0', 768), chap=opt('CHAP', [])), open('reel/src/edit.json', 'w'))
for c in o: print(round(c['a']), round(c['b']), ' '.join(f"{w['t']}<{w.get('src', '')}>" for w in c['w']))
