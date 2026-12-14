# plan.json

Every edit decision lives in `work/plan.json`, in **source time (seconds)**. `build_cut.py`
converts it to cut frames in `edit.json`, so re-cutting never means re-timing graphics by hand.
A filled-in example is in `examples/plan.example.json`.

```json
{
  "segments": [[0.0, 4.17], [4.37, 9.18], [38.32, 44.95]],
  "order": [2, 0, 1],
  "cues": { "toolA": 0.66, "l2": 4.46, "palmOn": 38.72 },
  "handTracks": { "palm": { "s": 38.55, "e": 40.85, "near": [960, 1000] } },
  "captions": [{ "s": 0.1, "e": 1.5, "text": "this is *Claude*" }]
}
```

## segments

The stretches of the recording to keep, listed in source order. Everything between them is cut.
Ends are snapped to 30 fps frames. Each boundary gets a 12 ms audio fade.

## order (optional)

Play order, as indices into `segments`. Leave it out to play in source order. Putting the last
segment first is how a cold open is made.

## cues

Named moments: word onsets, gesture frames, sentence starts. The composition reads them as
frame numbers (`edit.cues.toolA`). A cue that falls inside a removed gap snaps to the start of
the next kept segment.

`build_cut.py` adds two of its own:

| Cue | Meaning |
|---|---|
| `bodyStart` | first cut frame of source segment 0, i.e. where the explanation begins after a cold open |
| `cutEnd` | total footage frames; a closing page starts here |

`make_audio.py` pins the music to those two, and reads two optional ones: `cleanLine` (drums
step back for the bar around it) and `coldOpenTitle` (the chord lifts as the cold open's title lands).

## handTracks

One entry per gesture you want graphics to follow.

| Field | Meaning |
|---|---|
| `s`, `e` | source seconds to track between |
| `near` | `[x, y]` in 1080x1920 pixels: where the hand is at `s`. Picks the right hand when two are visible, then follows the nearest one frame to frame |

Each becomes a per-frame list in `edit.tracks`: palm centre `x, y`, index fingertip `tx, ty`,
`top` of the hand, and `ok` (false where tracking was lost and the last position is held).

## captions

Short chunks of two to four words, written exactly as spoken. Wrap the word to colour in
asterisks. `"hide": true` keeps a chunk in the data but off screen. Gaps under 0.35 s between
chunks are closed so captions do not flicker.

## edit.json (generated, do not edit)

`total`, `cuts`, `segStart` (first cut frame of each source segment), `captions` (seconds on
the cut), `cues` (cut frames), `tracks`. It contains the transcript, so keep it out of a public
repository unless the transcript is meant to be public.
