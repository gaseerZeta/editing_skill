# Workflow

`<skill>` is this skill's folder. `<work>` is the work folder of the video. Run every step from `<work>`.
In Git Bash a step is `./py edl.py`; in PowerShell it is `.\py.cmd edl.py`.
Times given are from the reference reel (86 s of cut footage, desktop CPU, no GPU needed).

## Once per computer

```
python <skill>/kit/setup_assets.py            # models, font, 3D props, instrument samples: about 200 MB, into ~/.cache/gold-3d-reel
python <skill>/kit/setup_assets.py --env      # Python + Node environment: about 2.2 GB, 10 minutes. Needs uv (or pip) and npm, and ffmpeg on PATH
```

If an earlier reel's work folder is still on disk, borrow its environment instead of installing a second one:
`python <skill>/kit/setup_assets.py --use-env <earlier work folder>`.
Other caption scripts: `--font devanagari` (or latin, tamil, telugu, kannada, bangla, gujarati, gurmukhi, odia). Other props: `--prop <polyhaven model name>`.

## 1. Set up the video

```
python <skill>/kit/setup_work.py <video folder>/work <recording> [--font AnekDevanagari] [--props lightbulb_01,treasure_chest]
```

This makes `project.py` and `cues.py` (fill in as you go), `reel/` (the Remotion project), and the `py` runner.
All per-video decisions live in four files: `project.py`, `cues.py`, `reel/src/scene.ts`, `reel/src/Main.tsx`.

## 2. Ingest

```
./py ingest.py
```

Read `frames/ges_*.jpg` (one frame every half second, labelled in seconds). Write down, by time:
where a palm opens (a prop can sit there), where both hands are held apart (a card can sit between them),
where a finger is raised or counts (a prop or cards on the fingertips), where the hands sweep (something can follow).
Set `HDR` in `project.py` (`ffprobe` shows `color_transfer=arib-std-b67` for iPhone HDR).

No transcript from the user? Transcribe with whatever speech-to-text is available, then have the user confirm the wording.
The words must be exactly what was said.

## 3. Align

Find the silences, then write `SEG` in `project.py`: one entry per take, boundaries inside silences.

```
ffmpeg -i audio/raw48.wav -af silencedetect=noise=-35dB:d=0.3 -f null - 2>&1 | grep silence_
./py align.py                                   # about 90 s
./py align.py probe 58.2 60.8 "words here"      # re-time a doubtful stretch; also prints loudness every 30 ms
```

Numbers are written as the spoken words. Latin-script words the aligner would misread go in `EN` (`"KSUM": "kesam"`).
Words with confidence under about 0.3, and words next to a false start, need a look: fix them in `WORD_FIX`.

## 4. Cut

Write `EDL` in `project.py`: the stretches to keep, in order, each with a short id.

- Start a stretch 0.1 to 0.2 s before its first word, end it 0.15 to 0.2 s after its last.
- Split wherever a pause is longer than 0.3 s. Drop false starts, repeats and filler.
- Drop any line that says the same thing as another. The reference reel cut 207 s to 86 s and lost a whole take that repeated the hook.
- The first words must be the hook. Aim for 60 to 90 s.

```
./py edl.py                  # voice_cut.wav, data/edl.json, base.mp4 (about 2 minutes)
```

The printout lists each take with its first frame, length and `word@frame`. From here on, every number is a frame of `base.mp4`.
Play `audio/voice_cut.wav` boundaries in your head from the printout: no word clipped, no doubled word.

## 5. Track and matte

```
./py hands.py                # about 2 minutes
./py matte.py                # about 9 minutes (5 frames a second). Add --frames 200 to either for a quick test
./py smooth.py
./py sheet.py hands frames/h.jpg 60 200 300      # tracks drawn on the footage
```

Hand A is screen-left, B is screen-right. Check a few frames where the hands cross or leave the frame.
`Y0` must sit above the speaker's head at its highest; `HAND_Y0` above the highest hand.

## 6. Plates

```
./py plates.py 60 400 1300   # test: frames/plates.jpg shows the plate, and the hand layer on blue
./py plates.py               # all frames, in parallel
```

Look at the test before running everything:

- Cut-out edge clean around hair and shoulders. If the room shows a halo, check `Y0`.
- Hand layer covers fingers and palm, not the sleeve or desk. If it is patchy, retune `SKIN` (the three ramps are green/red, blue/red and minimum red).
- Skin tone natural. `WB` is a blue, green, red gain; the reference room was warm, so blue is raised and red lowered.
- `TABLE`: the two rows between which the blurred room hands over to the sharp table. `None` if there is no table.

The plate is 2240 tall: the bottom 320 rows are the table mirrored and darkened, so the camera can push in low on the hands.

## 7. Captions

Write `CAPS` in `project.py`: the caption text, one token per spoken word, `|` between phrases.

```
./py caps.py                 # prints each phrase with its frames, and each token beside the spoken word it sits on
```

- 2 to 4 words a phrase; a phrase breaks where the speaker breathes or the thought turns.
- `*` on one or two words a phrase that carry the meaning (gold). `!` on negative or warning words (red).
- Token count must equal spoken word count; the script stops and shows both if not.
- A word that sits on a cut can land in the wrong take: fix it in `caps_fix` (see `example-ksum/project.py`).
- Set `CHAP` (chapter cut frames) and `TAIL` here too: `caps.py` passes them to Remotion in `reel/src/edit.json`.

## 8. Design the scene

Make a table, one row per spoken line: frames, words, gesture, visual. Choose one visual per line from [look.md](look.md).
Then check the facts: every amount, condition or name that will be on screen, against an official source.
Where the speaker simplified, add a `Note` chip with the exact condition. Keep the sources for the deliver folder.

## 9. Build and look

Edit `reel/src/scene.ts` (camera, hits, brand, models) and `reel/src/Main.tsx` (the scene).

```
cd reel
node_modules/.bin/tsc -p .                       # type check
node stills.mjs 0 58 110 300                     # about 5 s a frame, to reel/out/st
node render.mjs out/test.mp4 0-300               # motion check of a range
node render.mjs out/v1.mp4                       # whole reel: the slowest step, so get the stills right first
cd ..
./py sheet.py stills frames/s.jpg 0 58 110 300   # the stills on one sheet, to look at
```

Work scene by scene with stills; render the whole reel only when the stills are right.
To find the exact frame of a gesture: `./py sheet.py video base.mp4 frames/g.jpg 2 140 240`.
`hand('A', f, lo, hi)` and the other hand readers never look outside `lo..hi`: keep that window inside one take.
Temporary files go to `<work>/tmp`; `render.mjs` and `stills.mjs` empty it when they finish. The footage and cut-outs are served from `reel/public` directly, never copied.

## 10. Sound

Fill `SCORE`, `HOLES`, `END` in `project.py` and write `cues.py`. Details in [sound.md](sound.md).

```
./py audio.py                # about 1 minute: reel/public/mix.wav, three stems, and a level report
```

The picture does not need rendering again for a sound-only change:

```
ffmpeg -i reel/out/v1.mp4 -i reel/public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k reel/out/v2.mp4
```

## 11. Check

```
./py sync.py reel/out/v2.mp4                                   # must print ALL IN SYNC
./py sheet.py video reel/out/v2.mp4 frames/final.jpg 24 0 99999 # the whole reel, one frame in 24
./py sheet.py video reel/out/v2.mp4 frames/c1.jpg 1 694 712     # every frame around a chapter cut
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration reel/out/v2.mp4
```

Look at all of it. Then read the `audio.py` report: mix near -14.2 LUFS, peak at or under -1.7 dB,
voice over the bed in the speech band at least 6 dB in the worst 5%.

## 12. Deliver

In `<video folder>/deliver/`:

- `<Name>_Reel_final.mp4`: a copy of the approved version.
- `audio_stems/stem_voice.wav`, `stem_music.wav`, `stem_sfx.wav`.
- `cover.jpg`: a still of the hook title (`node stills.mjs 58 --png`, then convert). Captions are off during the hook, so the cover is clean.
- `post_caption_and_fact_check.md`: title and caption in the video's language with the key facts and hashtags; then a table of each
  claim on screen or spoken, the official position, and its status; then the source links and the date they were read.

Tell the user what was changed from their recording (what was cut), what was added on screen that they did not say, and which moments to listen to.

## Versions

Number the renders (`v1.mp4`, `v2.mp4`). Before a large change, copy the four per-video files and `mix.wav` to `backup_vN/`.
When the reel is delivered, `<work>/matte`, `<work>/plates`, `<work>/tmp` and `<work>/frames` can go; keep `project.py`, `cues.py` and `reel/src`.

## If something goes wrong

| Sign | Cause and fix |
|---|---|
| Skin looks red or flat in the plates | The cut video carries the wrong colour tags. `ffprobe base.mp4` must show bt709 for space, transfer and primaries. Rebuild with `edl.py` |
| A held card ghosts or trails the hands | Footage and layers a frame apart. Run `sync.py`. Keep `Freeze` around `OffthreadVideo` in `ui.tsx` |
| A hero, panel, prop or card does not appear | Its frame range is missing from `HEROS` (behind the speaker) or `HOLD` (in the hands) in `Main.tsx` |
| A graphic draws over the face | It is in `front`. Hero type and panels go in `behind` |
| A card jumps at a cut | A hand window (`lo..hi`) crosses a take boundary. Keep each window inside one take |
| A prop pokes below the captions | Use `floorY(f)` as the lowest allowed y, as `held` does |
| Captions one word off | A token is missing or extra in `CAPS`; read the `caps.py` printout |
| Render stops with a model timeout | A name in `MODELS` has no folder in `reel/public/models`. Run `setup_assets.py --prop <name>`, then `setup_work.py <work> <recording> --props <name>` to copy it in |

## Known limits

- **Tested on one reel and one computer:** the KSUM reel (Malayalam with English words, iPhone HDR footage, speaker seated at a table), on Windows with no GPU. Every step reproduced that reel's files; other languages, cameras and framings are untested.
- **HDR to normal colour** is a reconstruction of the first reel's conversion, which was not saved. It matches the original cut video to within about 2% per channel (very slightly cooler). Reels made with the kit match each other exactly.
- **The aligner** has romanisers for Malayalam and Latin script only. Another script needs one added to `ROM` in `align.py`.
- **The shot numbers** (`Y0`, `HAND_Y0`, `TABLE`, `WB`, `SKIN`) are this speaker's desk setup. A new location or framing needs them re-checked on the plates test.
- **The sound effects** are built from seeded noise: the same cues give the same sound every run. Adding or reordering cues changes the fine grain of the whooshes, never their level or timing.

