---
name: shiyas_talk
description: Edit a talking-head recording into a vertical reel in the Shiyas.tech house style, first used on the KSUM grant reel - tight cuts, a blurred dark room, big gold type behind the head, gold and cream 3D cards held between the hands, lit 3D props floating over the palm, word-by-word captions, a composed score and tuned sound effects. Includes a tested kit (Python pipeline and Remotion project) that reproduces the look exactly. Use when the user gives a to-camera video and asks for this style, "the same as the KSUM reel", "same style as last time", or a consistent edit for the next reel in the series.
---

# Shiyas talk: the gold 3D reel style

The speaker stays real and sharp. Everything else is built around their hands: when they open a palm, an object sits in it;
when they hold their hands apart, a card fills the gap; when they make a claim, the word stands behind their head in gold.

This skill is a style and a method. The kit holds the style as code, so each new reel changes content only.
The reference reel is in `example-ksum/` (Malayalam, 88 s, cut from a 207 s recording).

**Output:** 1080x1920, 30 fps, H.264 + AAC, about -14 LUFS. Plus audio stems, a cover image, and a post caption with a fact check.

## Ask the user for

- The recording, and the transcript as spoken if they have one (with rough times; notes on pauses and false starts help).
- The caption language. Captions keep English words in Latin script, as the audience writes them.
- The name and one-line ask for the end card, if not `Shiyas.tech`.

## The method, in order

Full commands and checks: [reference/workflow.md](reference/workflow.md). Do the steps in this order; each one feeds the next.

1. **Set up.** `python kit/setup_work.py <video folder>/work <recording>`. Per-video files land in the work folder; run steps with `./py <step>.py`.
2. **Ingest.** Voice track plus gesture sheets. Read the sheets: note where a palm opens, a finger rises, the hands part.
3. **Align.** Time every spoken word (MMS forced aligner).
4. **Cut.** Write the cut list in `project.py`: drop pauses over 0.3 s, repeats, false starts and any line that says the same thing twice. Builds the cut video and voice.
5. **Track and matte.** Both hands on every frame (MediaPipe), the speaker cut out (Robust Video Matting), tracks smoothed.
6. **Plates.** Graded footage with the room blurred and dimmed, plus a speaker layer and a hands layer for depth.
7. **Captions.** Pair the caption text with the word timings; mark key words.
8. **Design the scene.** For each line choose one visual and tie it to the gesture and the spoken word. Check every fact on screen against an official source.
9. **Build and look.** Write `Main.tsx` and `scene.ts`, render stills of every scene, fix, then render.
10. **Sound.** Section the score to the story, place effects on the visual events, mix, master.
11. **Check and deliver.** Sync check, contact sheet of the finished file, loudness, then the deliver folder.

## What makes it this style

Details, sizes and positions: [reference/look.md](reference/look.md).

- **One font**, Anek (variable weight and width), for everything. A light small line, then one huge heavy word.
- **Gold `#FFC53D` leads.** Cream and gold cards, ink text. Red means wrong, missing or "before". Green means right, free or done.
- **Depth is real.** Hero type and panels sit behind the speaker. Props and cards sit in front of the body and behind the fingers. Captions are on top.
- **Hands drive the graphics.** A card between the palms is exactly as wide as the gap. A prop floats just above the palm and bobs slowly. Nothing appears before its gesture.
- **Props are lit 3D objects**, not icons: bulb for an idea, coin for money, chest for hidden value, phone for a product, bars for growth, triangle for a warning.
- **The camera never sits still and never repeats.** Each cut changes the framing; inside a shot it drifts in slowly; a big fact gets a small punch-in.
- **Chapters turn with a warm light leak**, 4 to 7 a reel. All other cuts are plain.
- **It ends the same way every time:** a point of light between the fingertips becomes one fine line that settles under the name.
- **The score follows the story.** Each section has a mood, and each mood starts exactly on its cut. Effects are soft, short and in the key of the music.

## Keep these fixed between reels

Change text, frame numbers, which props appear, the cut and the score sections. Do not change, without the user asking:

- `kit/reel/src/lib.ts`, `ui.tsx`, `props3d.tsx` (colours, font, card, type, captions, light leak, end sequence, props, lighting, motion curves)
- `kit/pipeline/plates.py` constants (blur, dim, vignette, grade) and `audio.py` (voice chain, instruments, mix levels)
- Render settings in `kit/reel/render.mjs`

A new prop or card layout is fine: build it from the same parts and add it to the kit so the next reel has it too.

## Rules

- One idea on screen at a time. Show it on the word that names it and clear it before the next.
- Never cover the face with static text. If the head hides a label, move the label or make it smaller.
- Keep important content between y = 200 and y = 1580. Held graphics stay above the caption line (`floorY`).
- Use the hand tracking, never show it: no dots, skeletons or lines to the hands.
- No flashes, glitch effects, buzzes or long bass rumbles.
- A fact on screen that the speaker did not say (an amount, a condition) goes in a small `Note` chip or a card, and must be checked first.
- Captions stay off during the hook: the hero type carries those words.

## Before handing over

- Stills from every scene, and the frames before, on and after each chapter cut: no clipped text, hidden labels or rough cut-out edges.
- `./py sync.py reel/out/vN.mp4` says ALL IN SYNC.
- A contact sheet of the finished file, and the loudness printout from `audio.py`.
- Tell the user that the sound was measured, not heard, and which moments to listen to.
- Every version is a new file (`v1.mp4`, `v2.mp4`). Never overwrite the last one.

## Files

| Path | What it is |
|---|---|
| `kit/setup_assets.py`, `kit/setup_work.py` | One-time setup per computer; start a new reel |
| `kit/pipeline/` | The steps: ingest, align, edl, hands, smooth, matte, plates, caps, audio, plus `sheet.py` and `sync.py` for checking |
| `kit/reel/` | Remotion project: house engine (`lib.ts`, `ui.tsx`, `props3d.tsx`) and render scripts |
| `kit/new-video/` | Starter `project.py`, `cues.py`, `scene.ts`, `Main.tsx` |
| `example-ksum/` | The reference reel's four per-video files. In the public copy the spoken transcript is left out of `project.py`; everything else is complete |
| `reference/workflow.md` | Every step with commands, timings and what to check |
| `reference/look.md` | The visual system: parts, sizes, positions, camera, structure |
| `reference/sound.md` | Voice, score, effects, mix |
