# Remotion template

The composition from the first reel made with this skill, kept as a worked example. Copy
`src/reel/` into a Remotion project's `src/reel/` and `stills.mjs` to its root.

## What is reusable and what is an example

| Files | What they are |
|---|---|
| `theme.ts` | Size, palette, font stacks, font loading, easing helpers |
| `Paper.tsx`, `Collage.tsx` | Torn paper, tape, highlighter strokes, hand-drawn arrows, newsprint, the collage backdrop |
| `Captions.tsx` | Caption chunks with accent words; a slot list moves them when the layout changes |
| `Footage.tsx` | The cut footage with a zoom/pan camera, and the matted speaker cutout |
| `Layout.tsx` | Full-frame and card rectangles with eased moves between them |
| `StepCard.tsx`, `Icons.tsx` | Numbered collage cards and small icons |
| `Gesture.tsx`, `Holo.tsx` | Hand-track sampling with smoothing, fingertip spark, palm light, hologram globe |
| `EditTimeline.tsx` | A faux editing timeline drawn from the real edit data |
| `Hook.tsx`, `Split.tsx`, `Panels.tsx`, `Scenes.tsx`, `EndCard.tsx`, `Reel.tsx` | **The example edit.** Their text, cue names and timings belong to one video. Rewrite them for yours, keeping the patterns |

`Reel.tsx` is where to start reading: layout keyframes, camera, caption slots, the sound-event
list and the mix are all there.

## Wiring it into a project

1. `npx remotion add @remotion/media`
2. Add `"resolveJsonModule": true` to `tsconfig.json`.
3. Register the composition in `src/Root.tsx`:

   ```tsx
   import { Reel, REEL_FRAMES } from "./reel/Reel";
   <Composition id="Reel" component={Reel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} />
   ```

4. `src/reel/edit.json` is not in this repo. `scripts/build_cut.py` generates it from your `plan.json`.
5. Put these in `public/`:

   | Path | From |
   |---|---|
   | `cut.mp4`, `voice.wav` | `scripts/build_cut.py` |
   | `cut/cut_00000.webp ...` | `scripts/matte.py full` |
   | `audio/*.wav` | `scripts/make_audio.py`, plus the ducked `music_bed.wav` |
   | `tex/grain.png` | included here |
   | `fonts/*.ttf` | [google/fonts](https://github.com/google/fonts), all under the Open Font License |

## Fonts

`theme.ts` expects these file names in `public/fonts/`:

| File | Family | Used for |
|---|---|---|
| `InterTight.ttf`, `InterTight-Italic.ttf` | Inter Tight (variable) | Display type, captions |
| `Anton-Regular.ttf` | Anton | Condensed titles |
| `BebasNeue-Regular.ttf` | Bebas Neue | Alternate condensed |
| `InstrumentSerif-Regular.ttf`, `InstrumentSerif-Italic.ttf` | Instrument Serif | The contrasting italic |
| `AnekMalayalam.ttf` | Anek Malayalam (variable) | Malayalam; swap for your script |
| `Caveat.ttf` | Caveat (variable) | Handwritten notes |
| `CourierPrime-Regular.ttf` | Courier Prime | Mono labels |

Rename the variable fonts after downloading: Google's files carry axis tags in the name
(for example `InterTight[wght].ttf`).
