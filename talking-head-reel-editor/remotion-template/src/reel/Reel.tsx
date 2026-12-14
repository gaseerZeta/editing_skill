import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, getInputProps, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CaptionChunk, Captions, CaptionSlot } from "./Captions";
import editJson from "./edit.json";
import { EndCard } from "./EndCard";
import { TLData } from "./EditTimeline";
import { Cam, Footage } from "./Footage";
import { TrackPt } from "./Gesture";
import { Hook } from "./Hook";
import { CARD, FULL, LayoutKey, cardness, rectAt } from "./Layout";
import { CountedTools, EndTitle, HandMagic, HookText, SkillsEnough, SkillStack } from "./Scenes";
import { SplitBackdrop } from "./Split";
import { C, H, W, clamp, easeInOutCubic, loadFonts } from "./theme";

loadFonts();

const edit = editJson as unknown as {
  total: number;
  cuts: number[];
  segStart: number[];
  captions: CaptionChunk[];
  cues: Record<string, number>;
  tracks: Record<string, TrackPt[]>;
};
const Q = edit.cues;

/* Structure (v3): cold open on the palm light + hologram (the payoff, shown first) → the
   explanation from line 1 → a closing call-to-action page timed to the music. */
const B = Q.bodyStart; // line 1 starts
const E = Q.cutEnd; // footage ends, closing page starts
const BAR = (E - B) / 15; // the bed has exactly 15 bars under the explanation
const FOLLOW = E + Math.round(BAR); // “FOLLOW for more” lands one bar into the closing page
export const REEL_FRAMES = FOLLOW + 62; // …and holds two seconds

/* ---- layout: full (cold open, hook) → split (lines 2-4) → full (5-7) → split (8) → closing page ---- */
const LAYOUT: LayoutKey[] = [
  { at: 0, rect: FULL },
  { at: Q.l2 - 6, rect: CARD, dur: 16 },
  { at: Q.l5 - 6, rect: FULL, dur: 12 },
  { at: Q.l8 - 6, rect: CARD, dur: 14 },
  { at: E - 1, rect: FULL, dur: 1 },
];
const FLASHES = [B, Q.coding, Q.l8 - 2, E];

const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({ zoom: a.zoom + (b.zoom - a.zoom) * t, cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t });
const WIDE: Cam = { zoom: 1, cx: 540, cy: 960 };
const MED: Cam = { zoom: 1.42, cx: 470, cy: 930 };
const TIGHT: Cam = { zoom: 1.64, cx: 470, cy: 900 };
const CLEAN: Cam = { zoom: 1.13, cx: 500, cy: 900 };

/** Framing of the main footage. Punch-ins land on cuts and sentence starts, so every tightened
 *  pause reads as a deliberate reframe instead of a jump. */
const camAt = (f: number): Cam => {
  if (f < Q.coding) return WIDE; // cold open (hand effects are placed for the wide shot) + collage hook
  if (f < Q.cutD) return MED; // “coding ആണ്.”
  if (f < Q.cutA) return { ...MED, zoom: 1.52 }; // “അല്ലാണ്ട് ജസ്റ്റ് …” after the trimmed pause
  if (f < Q.l4) return TIGHT; // after the tightened pause: closer
  if (f < Q.l5 - 6) return MED; // MCP sentence
  if (f < Q.l5 + 6) return lerpCam(MED, CLEAN, easeInOutCubic((f - (Q.l5 - 6)) / 12));
  if (f < Q.cutB) return CLEAN; // “that's another side of it” — plays clean
  if (f < Q.l7 - 3) {
    // slow push through line 6, with a small punch where the stuck “ഈ…” was cut out
    const push = 0.07 * clamp((f - Q.cutB) / (Q.skillsMathi - Q.cutB));
    return { zoom: 1 + push + (f >= Q.cutC ? 0.08 : 0), cx: 540, cy: 900 };
  }
  return WIDE; // counted tools: overlays are tied to the hands, so the frame stays put
};

const SLOTS: CaptionSlot[] = [
  { from: 0, y: 1452, size: 54, maxWidth: 780 },
  { from: B, y: 1236, size: 54, maxWidth: 900 },
  { from: Q.l2 + 2, x: CARD.x + CARD.w / 2, y: 1120, size: 41, maxWidth: 600 },
  { from: Q.l5, y: 1236, size: 54, maxWidth: 900 },
  { from: Q.l8, x: 214, y: 1156, size: 34, maxWidth: 336 },
];

const TL: TLData = {
  total: REEL_FRAMES,
  cuts: edit.cuts,
  captions: edit.captions.map((c) => [Math.round(c.start * 30), Math.round(c.end * 30)] as [number, number]),
  gfx: [
    [Q.palmOn, Q.palmOff, "light"],
    [Q.holoOn, B, "holo"],
    [B, Q.l2, "hook"],
    [Q.l2, Q.l3, "code"],
    [Q.l3, Q.l4, "vs"],
    [Q.l4, Q.l5, "MCP"],
    [Q.l6, Q.l7, "skills"],
    [Q.l7, Q.l8, "count"],
    [Q.l8, E, "stack"],
    [E, REEL_FRAMES, "cta"],
  ],
  sfx: [],
};

/* ---------------------------------------------------------------- sound */
type Sfx = [number, string, number];
// Sound design v2. The first pass used a fluttery noise "paper" effect and a sub-heavy thud,
// which read as a buzz/vibration. Now: smooth swishes for movement, pops and chimes tuned to
// the bed's key (D minor: F A C D) so runs of reveals climb like a melody, and one short "hit"
// with a note in it for the three big titles.
const SFX: Sfx[] = [
  // cold open
  [Q.palmOn, "shimmer", 0.32],
  [24, "hit", 0.34],
  [Q.palmOff, "swish_down", 0.18],
  [Q.holoOn - 12, "holo_on", 0.26], // sweep tops out and the data blips fire as the globe boots
  [Q.skillsThrough - 1, "swish_b", 0.16],
  [Q.skillsThrough + 3, "hit", 0.38],
  // collage hook
  [B - 1, "flick", 0.24],
  [B + 3, "swish", 0.26],
  [B + 9, "swish_b", 0.15],
  [Q.claude + 1, "pop_f", 0.34],
  [Q.chatgpt, "pop_a", 0.36],
  [Q.antigravity, "pop_c", 0.36],
  [Q.videosEdit + 2, "hit", 0.38],
  [Q.videosEdit + 5, "swish_b", 0.14],
  [Q.l2 - 6, "swish_long", 0.3],
  ...Array.from({ length: 9 }).map((_, i) => [Q.l2 + 13 + i * 2, `tap${(i * 3) % 4}`, 0.13] as Sfx),
  [Q.coding - 1, "flick", 0.26],
  [Q.coding + 1, "pop_d", 0.3],
  [Q.editors, "pop_a", 0.32],
  [Q.alla - 4, "scratch", 0.3],
  [Q.alla + 5, "chime_a", 0.2],
  [Q.mcp, "pop_f", 0.36],
  [Q.davinci, "pop_a", 0.34],
  [Q.premiere, "pop_c", 0.34],
  [Q.capcut, "pop_d", 0.34],
  [Q.connect, "chime_up", 0.26],
  [Q.l5 - 6, "swish", 0.26],
  [Q.simple, "pop_a", 0.32],
  [Q.motionGraphics, "pop_c", 0.32],
  [Q.skillsMathi + 2, "hit", 0.38],
  [Q.skillsMathi + 6, "pop_d", 0.3],
  [Q.ffmpeg, "chime_a", 0.16],
  [Q.ffmpeg + 1, "pop_a", 0.25],
  [Q.whisper, "chime_c", 0.16],
  [Q.whisper + 1, "pop_c", 0.25],
  [Q.randum, "swish_b", 0.14],
  [Q.l8 - 6, "swish_long", 0.3],
  [Q.l8 - 3, "flick", 0.22],
  [Q.l8, "pop_f", 0.28],
  [Q.l8 + 4, "pop_a", 0.28],
  [Q.remotion, "pop_c", 0.34],
  [Q.hyperframes, "pop_d", 0.34],
  // closing page
  [E - 1, "flick", 0.26],
  [E + 1, "swish_long", 0.28],
  [E + 8, "hit", 0.4],
  [E + 14, "pop_d", 0.3],
  [E + 20, "pop_f", 0.34],
  [E + 29, "pop_a", 0.34],
  [E + 38, "pop_c", 0.34],
  [E + 46, "tap0", 0.2],
  [E + 50, "tap2", 0.2],
  [E + 54, "tap1", 0.2],
  [FOLLOW + 2, "hit", 0.44],
  [FOLLOW + 3, "chime_up", 0.3],
];
TL.sfx = SFX.filter(([, n]) => !n.startsWith("tap")).map(([f]) => f);

// Headroom: everything is mixed 3 dB down here so stacked sounds cannot clip; the final FFmpeg
// pass brings the programme back up to -14 LUFS through a limiter.
const MASTER = 0.7;
// `--props` {"stem":"voice"|"fx"} renders one side of the mix alone, to measure the balance.
const STEM = (getInputProps() as { stem?: string }).stem;
const V = STEM === "fx" ? 0 : MASTER;
const X = STEM === "voice" ? 0 : MASTER;

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("voice.wav")} volume={V} />
    {/* bed is pre-ducked against the voice (work/scripts); here it sits ~18 dB under speech,
        a little fuller under the cold open and lifted on the closing page */}
    <Audio
      src={staticFile("audio/music_bed.wav")}
      volume={(f) => {
        const open = 1 - clamp((f - (B - 10)) / 10); // a touch fuller under the cold open
        const tail = clamp((f - (E - 4)) / 10); // no voice on the closing page: the bed carries it
        const out = clamp((REEL_FRAMES - f) / 18);
        return X * (0.36 + 0.08 * open + 0.75 * tail) * out;
      }}
    />
    {SFX.map(([f, name, vol], i) => (
      <Sequence key={i} from={Math.max(0, f)} durationInFrames={100} layout="none">
        <Audio src={staticFile(`audio/${name}.wav`)} volume={X * vol} />
      </Sequence>
    ))}
  </>
);

/* ---------------------------------------------------------------- picture */
const Flash: React.FC<{ frame: number }> = ({ frame }) => {
  let o = 0;
  for (const at of FLASHES) {
    const d = frame - at;
    if (d >= -1 && d < 6) o = Math.max(o, d < 0 ? 0.6 : 1 - d / 6);
  }
  return o > 0 ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: o }} /> : null;
};

/** What the main card shows, always authored at 1080×1920. */
const MainContent: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame >= E) return <EndCard f={frame - E} follow={FOLLOW - E} />;
  if (frame < B)
    return (
      <div style={{ position: "absolute", width: W, height: H, overflow: "hidden", background: "#000" }}>
        <Footage w={W} h={H} cam={WIDE} />
        <HandMagic frame={frame} cues={Q} tracks={edit.tracks} />
        <HookText frame={frame} out={frame - (Q.skillsThrough - 10)} />
        <EndTitle frame={frame} cues={Q} />
      </div>
    );
  if (frame < Q.coding) return <Hook frame={frame} cues={Q} start={B} />;
  if (frame >= Q.l8 - 2) return <SkillStack frame={frame} cues={Q} />;
  return (
    <div style={{ position: "absolute", width: W, height: H, overflow: "hidden", background: "#000" }}>
      <Footage w={W} h={H} cam={camAt(frame)} />
      <CountedTools frame={frame} cues={Q} tracks={edit.tracks} />
      <SkillsEnough frame={frame} cues={Q} />
    </div>
  );
};

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const rect = rectAt(frame, LAYOUT);
  const k = cardness(rect);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {k > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #17181B 0%, #070708 70%)" }} /> : null}
      <SplitBackdrop frame={frame} k={k} cues={Q} tl={TL} />
      <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: rect.r, overflow: "hidden", boxShadow: k > 0 ? "0 30px 70px rgba(0,0,0,0.75)" : undefined }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `scale(${rect.w / W})` }}>
          <MainContent frame={frame} />
          <Flash frame={frame} />
        </div>
      </div>
      <Captions chunks={edit.captions} slots={SLOTS} />
      <Sound />
    </AbsoluteFill>
  );
};
