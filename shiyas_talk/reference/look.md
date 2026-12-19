# The look

Everything here is already built in `kit/reel/src`. This page says what each part is for and where it goes.
Coordinates are pixels in the 1080x1920 frame. "Stage" means footage pixels, which move with the camera; "screen" does not move.

## Colour

| Name | Value | Use |
|---|---|---|
| gold | `#FFC53D` | The lead. Key hero word, key caption words, card accents, active tab |
| cream | `#FFF6E3` | Default card |
| ink | `#1B1512` | Text on cream, gold and green |
| brown | `#8A5B08` | Small label above a big word on a cream card; also the gold type's extrusion (`#7A4A00`) |
| red | `#FF4B3A` | Wrong, missing, refused, "before". One red thing at a time |
| green | `#37D68C` | Right, free, done, the answer |
| white | `#FFFFFF` | Lead-in lines, captions, a hero word that is neutral |

One accent per graphic. Gold is never used for a negative.

## Type

One family: Anek, variable. Weight 100 to 800, width 75 to 125. `ff(weight, width)` sets it.
Anek Malayalam also carries Latin; for another caption script use that script's Anek font.

| Where | Size | Weight | Notes |
|---|---|---|---|
| Hero lead-in line | 78-92 | 300 | White, thin shadow |
| Hero big line | 116-300 | 800 | Gold with a 7-step extrusion; width 86-108, chosen so the word nearly fills the frame |
| Hero sub line | 54-60 | 500-600 | White |
| Card big word or number | 80-176 | 800 | Width 100-115 |
| Card label | 31-50 | 500-700 | Brown on cream |
| Checklist row | 37-52 | 700 | |
| Note chip | 34 | 600 | Fact in gold bold |
| Captions | 62, key words 72 | 600, key 800 | Shrinks 12% when a phrase is over 19 characters |
| End name | 148 | 700 | Second part in gold |
| End ask | 45 | 500 | |

The main move is contrast: a small light line, then one huge heavy word.
Uppercase Latin for the big word; the local script for the lead-in.

## Parts

| Part | Space | Use it for |
|---|---|---|
| `Hero` | Screen, behind the speaker | The hook, each chapter's key claim, a section name. Top at y 212-380 |
| `Slab` | Either | The card. Tones: cream (neutral), gold (money, the main thing), green (yes), red (no), dark |
| `held(...)` | Stage | A card between both palms. Its width is the gap between the hands |
| Card over one hand | Stage | A `Slab` placed from `hand()` or `top()`, tilted toward centre (`ry` about 14 on the left, -14 on the right) |
| `Rail` | Screen, in front | A list the video walks through (stages, steps, options): tabs across the top at y 236; each gains its value when said |
| Panels with `Row` | Screen, behind the speaker | Checklists and requirements. Centre about y 490-530, beside or above the head |
| `Fly` | Screen, in front | A numbered badge leaving a fingertip and landing on its checklist row |
| `Note` | Screen, in front | A condition or exact figure the speaker did not say. y 364. One or two lines |
| `Light` | Stage, over the hands | The glow a lit prop throws on skin and desk. Warm for bulb and gold, cool or green for a screen |
| `Leak` | Screen, top | The chapter transition. Automatic on each frame in `CHAP` |
| `Cap` | Screen, top | Captions. Automatic from `caps.json`, from frame `CAP_FROM` |
| `Close`, `Sign` | Screen | The end sequence. Automatic from `close={{a, ring, go}}` and `BRAND` |

### 3D props (`props3d.tsx`)

Placed with `<At x y s r>` inside `<Scene3D>`: x, y is the centre in stage pixels, s the height in pixels.

| Prop | Meaning | Typical size |
|---|---|---|
| `Bulb on={0..1.15}` | An idea. Lights on arrival; dims for doubt; relights for hope | 214-250 |
| `Coin` | Money, a grant, a price | 138-196 in a palm, 46-72 flying |
| `Chest open={0..1}` | Something valuable most people do not know about. Rattles, opens, pours light and coins | 338 |
| `Phone done` | A product or app. `done={false}` is a sketch, `true` a finished screen; spin it to turn one into the other | 286-384 |
| `Bar` x 5 | Growth. Rise one by one, the last one gold | 352 |
| `Warn` | A caution, on a raised finger | 206 |
| `CoinRain` | Money arriving, behind the speaker, when an amount lands | full frame |
| `Prop name` | Any other Poly Haven model | |

A prop that returns later in the reel (the bulb in the hook and again at the close) ties the story together: plan one callback.
New props: build them from three.js primitives with the same gold material and glow, or fetch a CC0 model, and add them to `props3d.tsx`.

## Layers, back to front

`Reel` in `ui.tsx` fixes this order. A scene only fills the slots.

1. Footage: speaker sharp, room blurred, dimmed and cooled
2. `behind`: hero type, panels, coin rain, the end name. A dark scrim fades the top of the room while these are up
3. The speaker cut-out
4. `held`: 3D props and cards, in stage space
5. The hands cut-out, so fingers close over what they hold
6. `glow`: light spill
7. `front`: rail, notes, flying badges
8. A soft dark gradient over the bottom third, then the end light, captions, light leak

`HEROS` lists every frame range that uses layer 2 and `HOLD` every range that uses layers 4 to 6. They switch those layers and their cut-outs on.
A graphic outside its range is not drawn at all, so keep both lists in step with the scene. The end card needs `[go, TOTAL]` in `HEROS`.
Anything placed in `front` is drawn over the face: only small things go there.

## Zones

| y | What lives there |
|---|---|
| 0-200 | Nothing important (app chrome) |
| 200-640 | Hero type, rail (236), note (364), panels |
| 640-1390 | The speaker and the hands: props and cards only |
| 1390-1580 | Captions. Held graphics stop above 1428 (`floorY`) |
| 1580-1920 | Nothing (app buttons) |

## Hands

- **Open palm:** the prop's centre sits about 112 px above the palm centre (`a.y - a.s*.2 - 112`), offset 26-44 px toward screen centre, and bobs `sin(f/13) * 7`.
- **Raised finger:** the prop sits above the fingertip (`a.p[8]`); a chest or triangle balances there.
- **Both hands apart:** `held()` or `gap()`. The card touches both palms and never crosses a finger. The number on it can count up as it lands.
- **Counting on fingers:** one card per fingertip (`p[8]`, `p[12]`, `p[16]`), each leaving its finger and lining up above.
- **Two hands as two options:** one card over each hand, green and red.
- **A flick or a sweep:** the card leaves with the hand (`z*z` acceleration), or bars rise behind the sweep.
- **Pointing:** a browser window or button leans slightly toward the fingertip.
- Start on the gesture, not before. Entrances use `pop` (overshoot, settle in about 10 frames); exits use `io` and are faster.
- Hand landmarks: 0 wrist, 4 thumb tip, 8 index tip, 12 middle tip, 16 ring tip, 20 little tip. `c` is the palm centre, `s` the hand size.

## Camera

`CAM` in `scene.ts`: one row per shot, `[from, to, scale0, cx0, cy0, scale1, cx1, cy1]`.

- Every cut changes the framing, so jump cuts look intended. Never the same framing twice in a row.
- Inside a shot the camera drifts in by 0.02 to 0.05. Rows under 40 frames are moves and ease in and out.
- Wide (1.02-1.06) while cards or props are in the hands. Medium (1.08-1.16), shifted toward the active hand, for one-hand moments.
- Tight (1.2-1.3, centre near cy 1230) for a line said straight to camera with nothing held.
- Low (cy 1275-1280) to look at something held near the desk.
- `HITS`: a 2% punch-in on the word a big fact lands. About one every 8 seconds.
- The end: push in slowly while the light is born, pull back to wide in 20 frames as it flies, then drift.

## Captions

- One phrase at a time, centred at y 1390-1580, at most two lines.
- Words wait at 38% opacity and light up as they are spoken. Key words are gold and larger and give a small pop; warning words are red.
- English words stay in Latin script.
- Off during the hook (`CAP_FROM`): the hero type carries those words.

## Structure of a reel

1. **Hook, 0-4 s.** Title readable on frame 0, in three beats of hero type (the good thing, the problem, the question), with the first prop in the hand by 1.5 s.
2. **The reveal.** A build-up (the chest), then the answer as the biggest word of the reel, with a card that names it.
3. **2 to 4 chapters.** Each opens with a light leak. A list gets the rail. Each item: one prop or card, one amount, one note if a condition applies.
4. **The catch.** The honest limit (who does not qualify, what is required): warning prop, then checklists.
5. **The close.** The first prop returns. Where to go (a window with the address), what to do (the ask).
6. **End card, 3 s.** The light becomes a line under the name; the last frame freezes, dims and blurs behind it.

## Avoid

- Tracking dots, skeletons, or lines joining hands to graphics.
- Flashes, blinking, glitch and pixel effects, speed lines.
- Static text over the face. Two graphics competing at once.
- Flat icons or emoji where a prop would do. Placeholder drawings where a real thing is named.
- A second font, outlines on type, or colours outside the palette.
- Wipes on ordinary cuts.
