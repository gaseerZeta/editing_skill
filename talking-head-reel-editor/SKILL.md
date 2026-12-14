---
name: talking-head-reel-editor
description: Edit a raw talking-head recording into a publish-ready 9:16 Reel / YouTube Short with code - cold-open hook, typography around the speaker, gesture-triggered graphics from MediaPipe hand tracking, synced captions, synthesized sound design and a closing call-to-action page. Uses FFmpeg, Whisper forced alignment, MediaPipe and Remotion, all local and free. Use when the user gives a to-camera recording and asks for a reel, short, edit with captions, motion graphics, hand or hologram effects, or "edit my video".
---

# Talking-head reel editor

Turn one to-camera recording into a finished vertical reel, built entirely from code:
FFmpeg cuts and cleans the media, Whisper times the words, MediaPipe finds the hands and the
person, Remotion draws everything, FFmpeg finishes the file.

Read `references/workflow.md` for the exact commands, `references/plan-format.md` for the
edit-decision file, and `references/sound-and-checks.md` before touching audio.

## What you need from the user

1. **The recording.**
2. **The transcript, as spoken**, one sentence per line. Ask for it up front. On a CPU-only
   machine full Whisper transcription of a non-English recording can stall for tens of minutes;
   aligning a supplied transcript takes about two. Inline notes like
   `(claude - bring light in hand)` mark the word where a gesture effect belongs: treat them as
   directions and strip them from captions.
3. **A style reference** (optional). If given, scrub it frame by frame in a browser and write
   down what it does: layout changes, text placement, entrances, end card. You get picture only,
   so say that audio and fonts could not be verified.

## Pipeline

| Step | Tool | Output |
|---|---|---|
| Working copy: 1080x1920, constant 30 fps, rotation baked in | FFmpeg | `work/src30.mp4`, `work/audio16k.wav`, `work/audio48k.wav` |
| Hands and gestures on every frame | `scripts/track_hands.py` | `work/hands.json` |
| Word timings for the supplied transcript | `scripts/align.py` | `work/align.json` |
| Edit decisions: segments, order, cues, captions, hand tracks | you write it | `work/plan.json` |
| Cut video, cleaned voice, data in cut frames | `scripts/build_cut.py` | `public/cut.mp4`, `public/voice.wav`, `src/reel/edit.json` |
| Speaker cutout for the collage hook | `scripts/matte.py` | `public/cut/cut_%05d.webp` |
| Effects and a music bed pinned to the edit | `scripts/make_audio.py` | `public/audio/*.wav` |
| Motion graphics, captions, mix | Remotion (`remotion-template/`) | raw MP4 |
| Loudness and final encode | FFmpeg | the deliverable |

## Editing rules

**Structure for publishing, not for chronology.**
- Open on the strongest visual moment as a cold open, even if it was recorded last
  (`"order"` in `plan.json` reorders segments). Put a hook line on screen from frame 0; it is
  also the cover frame.
- Close on a designed page in the same visual style: what the viewer should do, the tools named
  in the video, then "Follow for more" held for about two seconds.
- Trim what drags: pauses over about 0.3 s between sentences, mid-sentence gaps, held filler
  sounds. Find them in the audio envelope, not by guessing (see the workflow). Leave 0.15-0.2 s
  so words do not collide. Never remove meaning.
- Cover every cut with a reframe (a small punch-in) so it reads as a choice, not a jump.

**Picture.**
- Graphics follow the speech: show a tool's name when it is said, animate a process as steps,
  put comparisons side by side, and let a strong line play clean.
- Verify gesture cue frames visually (`scripts/verify_cues.py`) before building on them. Follow
  the hand only where tracking is stable; anchor to a fixed point where it jitters, such as a
  hand at the frame edge.
- Overlays tied to the hands are drawn in footage coordinates. Keep the camera wide while they
  are on screen, or they will slide off the hands.
- Keep the face clear, and keep key text above y = 1560 of 1920: platform UI covers the bottom.
- Animate from the frame number only. No CSS animations or transitions.
- Render stills of every scene and look at them before the full render. Text clipped at the
  frame edge and overlapping cards are the usual faults.

**Sound.** Voice first, then music about 15-20 dB under it, then effects. No noise with an
amplitude flutter (it reads as a phone vibrating), no long sub-bass tails, effects tuned to the
music's key. Details and the measured voice chain are in `references/sound-and-checks.md`.

## Being honest about what was checked

You cannot hear. Check audio with numbers (band levels, noise floor, voice and effects rendered
as separate stems, loudness) and tell the user the mix was measured, not listened to. Name the
exact spots they should listen to, such as a cut made inside a word. Report word-timing
uncertainty where the aligner and the audio envelope disagreed.

## Deliverable

1080x1920, 30 fps, H.264 + AAC, about -14 LUFS integrated with true peak at or below -1 dBTP.
Extract a contact sheet from the finished file and look at it before handing it over.
