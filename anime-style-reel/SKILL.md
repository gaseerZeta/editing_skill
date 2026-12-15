---
name: anime-style-reel
description: Edit any talking-head recording into a vertical reel with a bold anime look - big Anton titles on painted yellow slabs, dark glass panels, brush-stroke wipes, speed lines, star sparkles, graphics that pass behind the head or follow the hands, word-by-word captions and tight cuts. Includes a ready-made Remotion kit. Use when the user gives a to-camera video and asks for an anime-style edit, this reel style, or a punchy reel or short with motion graphics and captions.
---

# Anime-style reel

A style guide and a small Remotion kit for talking-head videos. It covers how the edit looks, moves and cuts.

For the technical steps (word timing, hand tracking, speaker cut-out, voice clean-up) use the sibling skill
[`talking-head-reel-editor`](https://github.com/gaseerZeta/editing_skill/tree/main/talking-head-reel-editor) if it is available, or any tools that give the same results.

**Ask the user for:** the recording, the transcript as spoken (it can carry notes like "show X in my hand here"), and the caption language.

**Output:** 1080x1920, 30 fps, H.264 + AAC.

## The kit

- `kit/AnimeKit.tsx`: every component below. Copy it into the Remotion project's `src/`.
- `kit/Example.tsx`: a 10-second demo of the layer order and each part. Start from it.
- Fonts go in `public/fonts/`, all free from Google Fonts, with the file names listed at the top of the kit.

Animate from the frame number only. CSS animations do not render.

## Fonts

| Font | Use | Size |
|---|---|---|
| Anton | Big words, titles, badges | 130-290 |
| Instrument Serif, italic | Quiet lead-in line above a big word | 85-130 |
| Inter Tight, 700-800 | Captions 64, name tags 43 | 43-64 |
| Caveat | Short handwritten asides | 70-90 |
| Courier Prime | Code, file names, panel headers | 29-44 |

The main move is contrast: a small italic serif line, then one huge Anton word on a painted slab.
For captions in another script, pass a font that has it: `loadFonts("fonts/YourScript.ttf")`.

## Colours

Yellow `#F4C21B` leads. Teal `#59CDC6` and red `#E2472C` support. Ink `#151515` and paper `#F6F3EA` are the neutrals.
One accent per graphic. Red means wrong, hard or "before". Swap the yellow for a brand colour if the user has one.

## Graphics

| Part | Use it for |
|---|---|
| `Slab` + `Serif` | Titles and key claims |
| `Glass` | Anything with content: code, lists, screens, timelines |
| `Tag` | A tool, person or product, when its name is said |
| `Badge` | A word that a hand grabs, drags or drops |
| `Note` | A short aside, such as "takes hours..." |

- One idea on screen at a time. Show it on the word that names it, and clear it before the next.
- **Held objects** stay small, sit at the midpoint of the two hands, and grow and tilt with them. Start them on the gesture, not before.
- **Air-writing** starts exactly at the fingertip in every frame, then settles into clean letters about a third of a second later. Track it at the recording's full frame rate, and fix blurred frames by eye.

## Anime accents

| Accent | When |
|---|---|
| `BrushWipe` | Chapter changes only, about 4-6 per reel. It must cover the frame fully on the cut |
| `SpeedLines` | A big word landing, and the end card |
| `Burst` (stars) | A pop, a grab, a connection |

Entrances overshoot a little and settle within about 10 frames. Exits are faster than entrances.

## Layer order

1. Video, then `TopShade`
2. Text and panels that sit **above the head**: behind the speaker
3. `HeadLayer`, the speaker cut-out
4. Everything that **moves through the shot**: held objects, badges, air-writing, sparkles, wipes: in front
5. Captions on top

- A big word can land in front of the speaker, then rise and slip behind the head. Fade `HeadLayer` in over 3 frames as it passes.
- If the head hides part of a label, move the label to one side or make it smaller.
- Keep important text above y = 1560. The app's buttons cover the area below.

## Cuts

- Remove pauses over about 0.3 s, repeated takes and filler. Leave 0.15-0.2 s so words do not collide.
- Never say the same thing twice, and never leave a silent gap.
- Change the framing slightly on every cut (`cutZoom`), so jumps look intended. Use `wide` while graphics are tied to the hands.
- Chapter cuts get a wipe. All other cuts stay plain.

## Structure

1. **0-4 s, hook:** a title readable on frame 0, plus the strongest gesture or visual.
2. **2-4 chapters:** each opens with a wipe and one big word.
3. **Payoff:** the result, or where to get it.
4. **End card, about 3 s:** "FOLLOW / for more". Nothing longer.

## Sound

Clean voice first. Music sits about 15-20 dB under it. Effects are short, soft and in the music's key: swishes for movement, pops for tags, a chime for reveals.
Master to about -14 LUFS with peaks at or below -1 dB.

## Avoid

- Tracking dots, skeletons, or lines joining hands to graphics. Use the tracking, never show it.
- Flashes, blinking circles, glitch and pixel effects.
- Static text over the face.
- Buzzy or vibrating sounds, and long bass rumbles.
- Placeholder drawings where a real example is being named. Use real material the user may publish, and note its source and licence.

## Before handing over

- Look at stills from every scene, and the frames before, on and after each wipe. Check for clipped text, hidden labels and rough cut-out edges.
- Look at a contact sheet of the finished file, and measure its loudness.
- Tell the user that the sound was measured, not heard, and where to listen.
- Save each version as a new file. Never overwrite the last one.
