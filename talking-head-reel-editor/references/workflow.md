# Workflow, with commands

Paths assume this project layout. `build_cut.py` reads it from `$REEL_PROJECT` (default: the
current directory) and `$REEL_REMOTION` (default: `remotion-studio`).

```
project/
  recording.mov
  transcript.txt
  models/                 gesture_recognizer.task, selfie_multiclass_256x256.tflite,
                          rnnoise/std.rnnn, whisper/
  work/                   src30.mp4, audio16k.wav, audio48k.wav, hands.json, align.json, plan.json
  remotion-studio/        public/, src/reel/
```

`SK` below is this skill's folder. Set `FFMPEG` if ffmpeg is not on PATH.

## 1. Working copy

Phone footage is often variable frame rate with a rotation flag. Bake both in once.

```bash
ffprobe -v error -show_streams recording.mov      # check size, frame rate, rotation
ffmpeg -i recording.mov -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" \
       -r 30 -c:v libx264 -crf 14 -an work/src30.mp4
ffmpeg -i recording.mov -vn -ac 1 -ar 16000 work/audio16k.wav
ffmpeg -i recording.mov -vn -ar 48000 work/audio48k.wav
```

## 2. Hands

```bash
python $SK/scripts/track_hands.py work/src30.mp4 models/gesture_recognizer.task work/hands.json
python $SK/scripts/analyze_hands.py work/hands.json 6          # readable gesture timeline
python $SK/scripts/verify_cues.py work/src30.mp4 work/hands.json work/cues.jpg 28.6 29.4 38.8
```

Open the tiled image. A cue only counts once you have seen the landmarks sitting on the hand.

## 3. Word timings

```bash
WHISPER_ROOT=models/whisper python $SK/scripts/align.py work/audio16k.wav large-v3 \
       work/align.json <speechEndSec> transcript.txt ml
```

The transcript is teacher-forced through Whisper's decoder and word times come from
cross-attention DTW (`whisper.timing.find_alignment`). Lines are aligned in overlapping windows
of two or three because the decoder holds 448 tokens and some scripts need over 100 per line.
Change the last argument for another language code.

Cross-check against the audio: where a word's aligned start falls in silence, or a word is
aligned far longer than it can be, trust the envelope. Long aligned words usually hide a filler.

## 4. Find what drags

Run a 10 ms RMS envelope over a denoised copy of the audio:

- **Pauses:** runs more than about 26 dB under the 90th-percentile speech level, 0.18 s or longer.
- **Hesitations:** runs 8 dB or more under speech for 0.24 s or longer, inside a sentence.
- **Held fillers** are loud, so the envelope misses them. Compare band energy in 20 ms steps
  across the suspect stretch (450-800 Hz, 800-1300 Hz, 2000-3200 Hz, relative to 200-450 Hz).
  The vowel changes where the word ends and the filler begins; cut in the level dip between them.

## 5. plan.json, then build

Write `work/plan.json` (see `plan-format.md`), then:

```bash
python $SK/scripts/build_cut.py              # cut.mp4 + voice.wav + edit.json
python $SK/scripts/build_cut.py --no-video   # after changing only captions, cues or the voice chain
```

## 6. Speaker cutout (for scenes that put graphics behind the speaker)

```bash
python $SK/scripts/matte.py test work/src30.mp4 models/selfie_multiclass_256x256.tflite work/matte_test 1.0 3.0
python $SK/scripts/matte.py full remotion-studio/public/cut.mp4 models/selfie_multiclass_256x256.tflite \
       remotion-studio/public/cut <startFrame> <endFrame>
```

Run `full` on the cut, not the source, so frame numbers match. Matte only the frames a scene
needs: it is slow on a CPU.

## 7. Sound

```bash
python $SK/scripts/make_audio.py remotion-studio/public/audio remotion-studio/src/reel/edit.json work
# fixed loudness, a dip where consonants live, gentle ducking keyed by the voice:
ffmpeg -i work/music_raw.wav -i remotion-studio/public/voice.wav -filter_complex \
  "[0:a]volume=<to -20 LUFS>dB,equalizer=f=2600:t=q:w=0.8:g=-3,highshelf=f=8000:g=-2,apad=whole_dur=<dur>[m];\
   [1:a]apad=whole_dur=<dur>,aformat=channel_layouts=stereo[v];\
   [m][v]sidechaincompress=threshold=0.02:ratio=1.35:attack=25:release=450:knee=4:makeup=1[o]" \
  -map "[o]" -t <dur> remotion-studio/public/audio/music_bed.wav
```

`<dur>` is in `work/music_meta.json`. Measure the raw bed with `loudnorm=print_format=summary`
to get the gain.

## 8. Remotion

Copy `remotion-template/src/reel/` into the Remotion project's `src/reel/`, `stills.mjs` to its
root, and the fonts into `public/fonts/` (see the template's README). Then:

```bash
npx remotion add @remotion/media
npx tsc --noEmit
node stills.mjs 0 14 100 300 ...            # look at every scene before rendering
npx remotion render Reel out/reel_raw.mp4 --codec=h264 --crf=16 --concurrency=4
```

## 9. Check the mix, finish, verify

```bash
echo '{"stem":"voice"}' > out/props_voice.json
echo '{"stem":"fx"}'    > out/props_fx.json
npx remotion render Reel out/stem_voice.wav --codec=wav --props=out/props_voice.json
npx remotion render Reel out/stem_fx.wav    --codec=wav --props=out/props_fx.json
python $SK/scripts/mix_check.py out

ffmpeg -i out/reel_raw.mp4 -af loudnorm=print_format=summary -vn -f null -    # read the level
ffmpeg -i out/reel_raw.mp4 -c:v copy -af "volume=<gain>dB,alimiter=limit=0.87:attack=2:release=60:level=disabled" \
       -c:a aac -b:a 256k -movflags +faststart final.mp4
ffmpeg -i final.mp4 -vf "fps=1,scale=216:384,tile=12x4" -frames:v 1 contact.jpg   # and look at it
```

A change that only touches volumes needs an audio-only render (`--codec=wav`) muxed onto the
existing picture, not a full render.
