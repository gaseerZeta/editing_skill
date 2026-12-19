# editing_skill

Skills that let an AI coding agent (Claude Code, and other agents that read `SKILL.md` folders)
edit video with code instead of an editing app.

This repo is a collection, and **more skills are on the way**.

## Skills in this repo

| Directory | What it does |
|---|---|
| [`talking-head-reel-editor/`](talking-head-reel-editor/) | Turns a raw to-camera recording into a publish-ready 9:16 Reel / Short: cold-open hook, typography around the speaker, gesture-triggered graphics from hand tracking, synced captions, synthesized sound design, closing call-to-action page |
| [`anime-style-reel/`](anime-style-reel/) | A style for any talking-head video: painted titles, glass panels, brush-stroke wipes, speed lines, sparkles, graphics behind the head, tight cuts. Short guide plus a ready-made Remotion kit. Install it the same way, by copying the folder into `.claude/skills/` |
| [`shiyas_talk/`](shiyas_talk/) | The gold 3D style of the Shiyas.tech reels: gold and cream 3D cards held between the hands, lit 3D props over the palm, big gold type behind the head, word-by-word captions, a composed score and tuned sound effects. A full method plus a tested kit (Python pipeline and Remotion project) that keeps every reel in the series looking and sounding the same |

## talking-head-reel-editor

Our custom editing skill. The directory name is the skill name: **`talking-head-reel-editor`**.

```
talking-head-reel-editor/
  SKILL.md               what the agent reads first: inputs, pipeline, editing rules
  references/            exact commands, the plan.json format, sound design and checks
  scripts/               Python: hand tracking, person matte, forced alignment, cut assembly,
                         synthesized effects and music, audio measurement
  remotion-template/     the Remotion composition from the first reel, as a worked example
  examples/              a sample transcript and plan.json
```

### Install

```bash
git clone https://github.com/gaseerZeta/editing_skill.git
# for one project:
cp -r editing_skill/talking-head-reel-editor  <your-project>/.claude/skills/
# or for every project:
cp -r editing_skill/talking-head-reel-editor  ~/.claude/skills/
```

### Use

Put your recording and a transcript (one spoken sentence per line) in a folder, open your agent
there and ask, for example:

> Edit `recording.mov` into a 9:16 reel with the talking-head-reel-editor skill. The transcript
> is in `transcript.txt`.

You can mark gesture effects inside the transcript, at the word where they happen:

```
When I hold my hand like this (claude - bring light in hand) a light appears.
```

## The tools and skills it is built on

The reel this skill came from was made with these. All are free and run locally.

| Tool | Used for | GitHub |
|---|---|---|
| **FFmpeg** | Working copy, cuts, voice clean-up, ducking, loudness, final encode | [FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg) |
| **Whisper** | Timing the transcript to the audio (forced alignment) for captions and cues | [openai/whisper](https://github.com/openai/whisper) |
| **MediaPipe** | Hand and gesture tracking, and the speaker cutout | [google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe) |
| **Remotion** | All motion graphics, captions and the audio mix, written in React | [remotion-dev/remotion](https://github.com/remotion-dev/remotion) |
| **Remotion agent skills** | Remotion best practices for the agent | [remotion-dev/skills](https://github.com/remotion-dev/skills) |
| **HyperFrames** | HTML-to-video alternative to Remotion. Named in the reel; the reel itself was rendered with Remotion | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) |
| **RNNoise models** | Speech denoising inside FFmpeg (`arnndn`) | [richardpl/arnndn-models](https://github.com/richardpl/arnndn-models), [GregorR/rnnoise-models](https://github.com/GregorR/rnnoise-models) |
| **Google Fonts** | Inter Tight, Anton, Instrument Serif, Anek Malayalam, Caveat, Courier Prime | [google/fonts](https://github.com/google/fonts) |

### Setup guide

**1. FFmpeg.** Put it on your PATH or set `FFMPEG` to the executable, and check the build has
the filters the skill uses.

```bash
ffmpeg -version
ffmpeg -filters | grep -E "arnndn|loudnorm|sidechaincompress|deesser"
```

**2. Python tools**, in a virtual environment (the skill was built on Python 3.12):

```bash
pip install -U openai-whisper mediapipe opencv-python numpy numba
```

Whisper downloads its model on first use. `large-v3` is about 3 GB. No GPU is needed: the skill
aligns a transcript you supply, which takes a couple of minutes on a CPU, where full
transcription can take far longer.

**3. Models**, into a `models/` folder in your project:

| File | Where |
|---|---|
| `gesture_recognizer.task` | [MediaPipe gesture recognizer](https://ai.google.dev/edge/mediapipe/solutions/vision/gesture_recognizer) model download |
| `selfie_multiclass_256x256.tflite` | [MediaPipe image segmenter](https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter) model download |
| `rnnoise/std.rnnn` | [richardpl/arnndn-models](https://github.com/richardpl/arnndn-models) |

**4. Remotion** (Node 18 or newer):

```bash
npx create-video@latest            # name the project remotion-studio
cd remotion-studio
npx remotion add @remotion/media
npx skills add remotion-dev/skills      # Remotion's own agent skills
```

Then follow [`talking-head-reel-editor/remotion-template/README.md`](talking-head-reel-editor/remotion-template/README.md)
to copy the template in and add the fonts.

**5. HyperFrames** (optional). See the install steps in its
[README](https://github.com/heygen-com/hyperframes).

## shiyas_talk

The style and method of the Shiyas.tech talking-head reels, saved from the first one (an 88 second Malayalam
reel cut from a 207 second recording) so that every later reel matches it. The directory name is the skill
name: **`shiyas_talk`**.

The look is held as code. For a new video only the content changes: the text, the cut, the frame numbers,
which props appear and the sections of the score.

```
shiyas_talk/
  SKILL.md               what the agent reads first: the method in order, the style, the rules
  reference/             workflow.md (every step with commands and checks), look.md, sound.md
  kit/setup_assets.py    once per computer: models, font, 3D props, instrument samples, environment
  kit/setup_work.py      starts a new reel's work folder
  kit/pipeline/          Python steps: ingest, word timing, cut, hand tracking, speaker cut-out,
                         picture layers, captions, sound, plus contact sheets and a sync check
  kit/reel/              the Remotion project: the house engine and the render scripts
  kit/new-video/         starter files for a new reel
  example-ksum/          the first reel's own files, as a worked example
```

### Install

```bash
git clone https://github.com/gaseerZeta/editing_skill.git
cp -r editing_skill/shiyas_talk  ~/.claude/skills/

python ~/.claude/skills/shiyas_talk/kit/setup_assets.py          # about 200 MB of free assets
python ~/.claude/skills/shiyas_talk/kit/setup_assets.py --env    # Python and Node packages, about 2.2 GB
```

It needs FFmpeg on your PATH (with the `zscale`, `tonemap`, `deesser`, `alimiter` and `ebur128` filters),
Python 3.12, Node 18 or newer (tested on 22), and [uv](https://github.com/astral-sh/uv) or pip. No GPU is needed.

### Use

Open your agent in a folder that holds the recording and ask, for example:

> Edit `recording.mov` into a reel with the shiyas_talk skill. The transcript is in `transcript.txt`.

### What it is built on

| Tool | Used for | Source |
|---|---|---|
| **FFmpeg** | Ingest, HDR to normal colour, the cut, voice clean-up, limiter, loudness | [FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg) |
| **MMS forced aligner** | Timing every spoken word against the transcript | [MahmoudAshraf/mms-300m-1130-forced-aligner](https://huggingface.co/MahmoudAshraf/mms-300m-1130-forced-aligner) |
| **MediaPipe** | Hand landmarks on every frame | [google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe) |
| **Robust Video Matting** | The speaker cut-out (model is GPL-3.0, downloaded, not included) | [PeterL1n/RobustVideoMatting](https://github.com/PeterL1n/RobustVideoMatting) |
| **Remotion** with **three.js** and **React Three Fiber** | The composition, 3D cards and props, captions, render | [remotion-dev/remotion](https://github.com/remotion-dev/remotion), [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) |
| **Poly Haven** | 3D models (CC0) | [polyhaven.com/models](https://polyhaven.com/models) |
| **VSCO-2-CE** and **VCSL** | Sampled strings and piano for the score (CC0) | [sgossner/VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE), [sgossner/VCSL](https://github.com/sgossner/VCSL) |
| **Anek** fonts | All type | [google/fonts](https://github.com/google/fonts) |

Tested on one reel and one computer (Windows, no GPU); the limits are listed at the end of
[`shiyas_talk/reference/workflow.md`](shiyas_talk/reference/workflow.md).

## What is not in this repo

No footage, no transcript and no font or model files. The scripts generate everything else from
your own recording.
