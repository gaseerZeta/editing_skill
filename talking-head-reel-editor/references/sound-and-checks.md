# Sound, and checking it without ears

Everything here came from a first mix that was rejected ("the vibration kind of sound effect",
"improve the speaking sound quality") and the measurements that explained why.

## Voice

The chain in `build_cut.py`, in order:

1. Mono sum, high-pass at 80 Hz.
2. **RNNoise** through FFmpeg `arnndn` with `std.rnnn`, `mix=0.92`. On the test recording the
   noise floor in pauses went from 14.5 dB under the speech to about 33 dB under it. Leaving 8%
   of the original keeps a trace of room tone, which hides the denoiser's gating.
3. EQ **from a measured band profile**, not from habit. Measure octave bands over continuous
   speech first. The test recording was boomy at 160-315 Hz and short of presence and air
   (phone mic at a distance), so: -3.5 dB at 230 Hz, -1.5 dB at 480 Hz, +2.5 dB at 3.3 kHz,
   +3.5 dB shelf from 6.5 kHz. Aim for the 2.5-5 kHz band about 14 dB under the 160-315 Hz band.
4. De-esser, then 3:1 compression.
5. One static gain to -16 LUFS and a limiter. A static gain does not pump in the pauses.

What not to do: `afftdn` plus a gate. It left the hiss audible and cut 6 dB at 2.5-5 kHz, so
the voice came out muffled.

`scripts/voice_eval.py` compares candidate chains on speech level, pause level, signal-to-noise
ratio and how much presence and air survive. Use it when a recording needs a different chain.

## Effects

`scripts/make_audio.py` synthesises all of them with numpy and numba. No samples, nothing to license.

- **No amplitude-fluttered noise.** The rejected "paper slide" was bright noise switched on and
  off at 85 Hz. That is a buzz. Movement is now smooth band-passed swishes centred near 2.5 kHz.
- **Short low end.** The title hit has under 6% of its energy below 100 Hz and carries a soft
  chord, so it reads as a note, not a rumble.
- **In key.** Pops are pitched F, A, C, D and chimes A, C, D to match the bed (D minor), so a
  run of reveals climbs like a melody.
- **A little room on everything**, soft 2-4 ms attacks, low levels.

`scripts/sfx_stats.py` prints each effect's length, decay, spectral centroid, share of energy
below 100 Hz and a flutter index (30-200 Hz modulation of the envelope). The rejected effect
scored 0.52 on flutter with a 10 kHz centroid; the swishes score about 0.1 near 2.5 kHz.

## Music

A bed built for the edit, not laid under it: bar 0 lands where the explanation starts, the
closing page gets one busier bar, and the final chord lands with "Follow for more". Tempo falls
out of the cut length (15 bars between `bodyStart` and `cutEnd`). It is ducked about 1-2 dB by
the voice and mixed about 15-20 dB under it, then lifted on the closing page where nobody speaks.

## Mix

- Mix 3 dB down inside Remotion so stacked sounds cannot clip; make it up in the final FFmpeg pass.
- Render voice and music-plus-effects as separate stems (`--props` with `{"stem":"voice"}` or
  `{"stem":"fx"}`) and run `scripts/mix_check.py`. Targets: median voice-over-everything-else
  near 20 dB while speaking, and no accent within about 3 dB of the voice. Pull down whatever is.
- Final: -14 LUFS integrated, true peak at or below -1 dBTP.

## What the numbers cannot tell you

Whether a cut inside a word sounds natural, whether a caption is early or late by a tenth of a
second, and whether the music is to the user's taste. Say so, and name the timestamps to listen to.
