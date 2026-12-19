# Sound

`./py audio.py` does all of it in about a minute and prints a level report. Nothing is taken from a music library:
the score is composed for each edit from sampled instruments (CC0), and the effects are synthesised, so every reel sounds like the same series.

## Voice

Fixed chain: rumble out below 78 Hz, -2.2 dB at 240 Hz (boxiness), +2.4 dB at 3.3 kHz (presence), +2 dB air above 9.5 kHz,
de-esser, then two gentle compressors (3:1 at -24 dB, 2.2:1 at -14 dB). Voice is set to -15.2 LUFS before mixing.
Cuts in the voice have 12 ms fades.

## Score

Key: D major / B minor, always, so the effects stay in tune with it.
Instruments: grand piano, cello section, violin section, cello spiccato (all sampled), plus a soft pad, bass, a muted pulse, kick, snap and shaker.

Write `SCORE` in `project.py` as sections that follow the story:

```
(start frame, end frame, beats, "chords, one per bar of 4 beats", mood)
```

- Sections meet on cuts: chapter cuts and the frames where the tone of the talk changes. They cover frame 0 to `END`.
- `beats` sets the tempo: `round((end - start) / 21)` beats gives about 85 BPM. The reference reel runs 81 to 90; stay inside 80 to 100. The script prints each section's BPM.
- Chords: `D G A Bm Em`, plus `Df` (D over F sharp), `Fm` (F sharp minor) and `Gm` (G with an added colour note, not G minor). Start minor for a problem, major for the answer.
  If a section has more bars than chords, the last chord holds.
- `HOLES`: frame ranges where the music drops to near silence. Use one, under the hook's turn ("but there is no money").
- `END`: the frame the final D major chord lands, 22 frames after the end sequence's `go`. The last section ends there.

| Mood | What plays | Use it under |
|---|---|---|
| `hook` | Low pulse, two piano notes | The title. Leaves room for the words |
| `wonder` | Piano over a pad, cellos, a riser | The build-up to the reveal |
| `confident` | Bass, kick, snap, shaker, piano, strings; violins join halfway | The main explanation |
| `curious` | Light pulse, kick, single piano notes | A question, a list being set up |
| `gentle` | Piano and soft strings, no drums | The simplest case, a personal point |
| `build` | As confident, growing every bar, with spiccato | The run-up to the biggest fact |
| `peak` | Everything | The biggest moment. Keep it short |
| `caution` | Low piano, cellos, slow kick | The warning |
| `steady` | Pulse, kick, shaker | Requirements, plain lists |
| `heart` | Strings and piano, a riser at the end | The emotional close |
| `uplift` | Confident, a little louder, violins throughout | The call to action |
| `arrive` | Piano, strings, bass, no drums | The end sequence |

The reference reel: hook, wonder, confident, curious, gentle, build, peak, caution, steady, heart, uplift, arrive.
A reel does not need every mood, but it should rise to one peak, fall for the caution, and rise again to the close.

The music sits 14 dB under the voice, ducks a further 4 dB while the speaker talks, and has a dip at 1 to 3.4 kHz where consonants live.

## Effects

Write `cues.py` after the picture is locked: one sound per visual event, on its frame. `S(frame, sound, gain, pan, reverb)`.
The palette, with typical gains, is in `kit/pipeline/sound.py`; recipes are at the top of `kit/new-video/cues.py`.

- Pop when a card or prop appears. Whoosh, starting 3 to 9 frames early, when something travels.
- Bell (notes of D major only: 62 66 69 74 78 81 86 90) when something lights up or is revealed.
- Coin clink when an amount lands; a scatter of quiet clinks for a shower. Ticks while a number counts up.
- Thud for a refusal or a stamp. Boom for the title and the main reveal: at most three a reel.
- A series rises in pitch (three cards: 480, 570, 720 Hz).
- `chapters(CHAP)` puts the whoosh under each light leak.
- Pan toward the graphic: left hand -0.4, right hand +0.4.
- Nothing under plain speech. If a moment has two sounds, one is the event and the other is quieter and later.

Avoid buzzes, vibrating tones, risers that never resolve, and long low rumbles.

## Mix and master

Voice + music + effects, set to -14.2 LUFS, then a limiter at -1.7 dB run at four times the sample rate so it adds no harshness.
Stems are written at their level in the mix (24-bit, 48 kHz): `audio/stem_voice.wav`, `stem_music.wav`, `stem_sfx.wav`.

Read the report:

| Line | Should be |
|---|---|
| `mix` | -14.2 LUFS, peak -1.7 dB, length equal to the reel |
| `voice` | -14.2 LUFS. Its peak can read just over 0 dB: the limiter that follows handles it in the mix, and the voice stem is clipped by that fraction |
| `music` | About -31 LUFS |
| `sfx` | About -33 LUFS |
| Section levels | Peak and uplift loudest (about -32 dB), hook and caution quietest (about -36 dB) |
| Voice over music + effects, 1-4 kHz | Median near 20 dB; worst 5% above about 6 dB. Lower means something is covering speech: find the cue and turn it down |

These are measurements. Nobody has heard the mix until the user plays it: say so, and name the moments worth listening to
(the hook's drop to silence, the main reveal, the busiest effects passage, the last chord).

A sound-only change does not need a new render: replace the audio in the last render (command in [workflow.md](workflow.md), step 10).
