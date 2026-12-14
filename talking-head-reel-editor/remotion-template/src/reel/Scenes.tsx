import React from "react";
import { CollageBackdrop } from "./Collage";
import { Note, sampleTrack, TipSpark, TrackPt } from "./Gesture";
import { HoloGlobe, PalmLight } from "./Holo";
import { CaptionBubble, PlayBadge, Scissors, Sparkle } from "./Icons";
import { Grain, Highlighter, Tape, Torn } from "./Paper";
import { StepCard } from "./StepCard";
import { C, F, H, W, clamp, easeOutBack, easeOutCubic } from "./theme";

type Cues = Record<string, number>;
type Tracks = Record<string, TrackPt[]>;

/* ---------------------------------------------------------------- line 8: the skills stack */

/** Main-card content while he lists the motion-graphics tools: four numbered collage cards. */
export const SkillStack: React.FC<{ frame: number; cues: Cues }> = ({ frame, cues }) => {
  const t0 = cues.l8 - 2;
  const cards: [string, string, string, number, string, React.ReactNode][] = [
    ["01", "FFMPEG", "cut · trim · encode", t0 + 2, C.teal, <Scissors key="a" size={130} />],
    ["02", "WHISPER", "speech → captions", t0 + 6, C.yellow, <CaptionBubble key="b" size={130} />],
    ["03", "REMOTION", "React → motion graphics", cues.remotion, C.red, <Sparkle key="c" size={120} color={C.yellow} />],
    ["04", "HYPERFRAMES", "HTML → video", cues.hyperframes, C.teal, <PlayBadge key="d" size={130} />],
  ];
  return (
    <div style={{ position: "absolute", width: W, height: H, overflow: "hidden" }}>
      <CollageBackdrop f={60} variant="cream" />
      {cards.map(([n, title, sub, at, tag, prop], i) => (
        <div key={n} style={{ position: "absolute", left: 100, top: 70 + i * 440, width: 520, height: 250, scale: "1.68", transformOrigin: "0 0" }}>
          <StepCard n={n} title={title} sub={sub} f={frame - at} seed={`stack${i}`} tagColor={tag} rotate={[-2, 1.5, -1.5, 2][i]} prop={prop} titleSize={title.length > 9 ? 66 : 92} />
        </div>
      ))}
    </div>
  );
};

/* ---------------------------------------------------------------- full-frame overlays */

const PaperTag: React.FC<{ text: string; f: number; out: number; x: number; y: number; w: number; rotate: number; tape: string; seed: string; size?: number }> = ({ text, f, out, x, y, w, rotate, tape, seed, size = 54 }) => {
  if (f < 0 || out > 6) return null;
  const p = easeOutBack(f / 8, 2);
  const o = clamp(f / 2) * (1 - clamp(out / 5));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 100, rotate: `${rotate + (1 - p) * 9}deg`, scale: String(0.4 + 0.6 * p), opacity: o, transformOrigin: "50% 0%" }}>
      <Torn w={w} h={100} seed={seed} color={C.paperLight} amp={9} step={16}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", color: C.ink, whiteSpace: "nowrap" }}>{text}</div>
      </Torn>
      <Tape w={116} h={38} seed={seed + "t"} color={tape} rotate={-4} style={{ left: w / 2 - 58, top: -19 }} />
    </div>
  );
};

/** Line 6 — “…simple videos edit ചെയ്യാനും motion graphics കൊടുക്കാനൊക്കെ skills മതി”. Screen space. */
export const SkillsEnough: React.FC<{ frame: number; cues: Cues }> = ({ frame, cues }) => {
  const end = cues.l7 - 4;
  if (frame < cues.simple - 2 || frame > end + 8) return null;
  const out = frame - end;
  const tf = frame - cues.skillsMathi;
  const slam = easeOutBack(tf / 7, 1.7);
  const o = 1 - clamp(out / 5);
  return (
    <div style={{ position: "absolute", width: W, height: H }}>
      <PaperTag text="simple edits" f={frame - cues.simple} out={out} x={26} y={612} w={318} rotate={-6} tape={C.teal} seed="se" />
      <PaperTag text="motion graphics" f={frame - cues.motionGraphics} out={out} x={654} y={640} w={404} rotate={5} tape={C.red} seed="mg" size={50} />
      {tf >= 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 520, opacity: o }}>
          <div style={{ position: "absolute", left: 84, top: 78, width: 912, height: 286, rotate: "-2deg", scale: String(1.5 - 0.5 * slam), opacity: clamp(tf / 2), transformOrigin: "50% 60%" }}>
            <Torn w={912} h={286} seed="skillsPaper" color={C.paper} grid={54} amp={16} step={24}>
              <Highlighter w={760} h={170} seed="skhl" p={easeOutCubic((tf - 3) / 8)} rotate={-2} style={{ left: 76, top: 62 }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 900, fontSize: 236, letterSpacing: "-0.05em", color: C.ink, lineHeight: 1 }}>SKILLS</div>
            </Torn>
          </div>
          <div style={{ position: "absolute", left: 640, top: 318, width: 330, height: 150, rotate: "5deg", scale: String(easeOutBack((tf - 5) / 8, 2)), opacity: clamp((tf - 5) / 2) }}>
            <Torn w={330} h={150} seed="mathi" color={C.red} amp={10} step={16}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mal, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1, paddingTop: 10 }}>മതി!</div>
            </Torn>
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** Line 7 — counted on his fingers: the pointing finger fires each card. World (footage) space. */
export const CountedTools: React.FC<{ frame: number; cues: Cues; tracks: Tracks }> = ({ frame, cues, tracks }) => {
  const end = cues.l8 - 6;
  if (frame < cues.ffmpeg - 2 || frame > end + 6) return null;
  const o = 1 - clamp((frame - end) / 4);
  const p1 = sampleTrack(tracks.point1, cues.ffmpeg + 2);
  const p2 = sampleTrack(tracks.point2, cues.whisper + 2);
  const live1 = sampleTrack(tracks.point1, frame);
  const live2 = sampleTrack(tracks.point2, frame);
  const f1 = frame - cues.ffmpeg;
  const f2 = frame - cues.whisper;
  const tether = (tip: { tx: number; ty: number } | null, toX: number, toY: number, f: number, until: number) =>
    tip && f >= 0 && frame < until ? (
      <svg style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "visible", opacity: clamp(f / 4) * clamp((until - frame) / 5) }}>
        <path d={`M ${tip.tx} ${tip.ty - 14} Q ${(tip.tx + toX) / 2 + 40} ${(tip.ty + toY) / 2} ${toX} ${toY}`} fill="none" stroke={C.yellow} strokeWidth={6} strokeDasharray="5 15" strokeLinecap="round" />
        <circle cx={tip.tx} cy={tip.ty - 14} r={11} fill={C.yellow} />
      </svg>
    ) : null;
  const pointEnd1 = tracks.point1.length ? tracks.point1[tracks.point1.length - 1].f - 3 : 0;
  const pointEnd2 = tracks.point2.length ? tracks.point2[tracks.point2.length - 1].f - 3 : 0;
  return (
    <div style={{ position: "absolute", width: W, height: H, opacity: o }}>
      {tether(live1, 830, 470, f1, pointEnd1)}
      {tether(live2, 250, 490, f2, pointEnd2)}
      {p1 ? <TipSpark frame={frame} at={cues.ffmpeg} x={p1.tx} y={p1.ty - 14} /> : null}
      {p2 ? <TipSpark frame={frame} at={cues.whisper} x={p2.tx} y={p2.ty - 14} /> : null}
      {f1 >= 1 ? <StepCard n="01" title="FFMPEG" sub="cut · trim · encode" f={f1 - 1} w={440} seed="g1" style={{ left: 612, top: 212 }} prop={<Scissors size={104} color="#fff" />} /> : null}
      {f2 >= 1 ? <StepCard n="02" title="WHISPER" sub="speech → captions" f={f2 - 1} w={440} seed="g2" tagColor={C.yellow} rotate={2} style={{ left: 28, top: 232 }} prop={<CaptionBubble size={104} />} /> : null}
      {frame >= cues.randum ? (
        <>
          <Highlighter w={420} h={84} seed="main2" p={easeOutCubic((frame - cues.randum) / 7)} rotate={-3} style={{ left: 330, top: 96 }} />
          <Note size={92} style={{ left: 352, top: 84, rotate: "-3deg", opacity: clamp((frame - cues.randum - 2) / 4) }}>the main two</Note>
        </>
      ) : null}
    </div>
  );
};

/** Line 9 — light in the raised palm, then a hologram of the world over the held-out hand. World space. */
export const HandMagic: React.FC<{ frame: number; cues: Cues; tracks: Tracks }> = ({ frame, cues, tracks }) => {
  if (frame < cues.palmOn - 2) return null;
  const palm = sampleTrack(tracks.palm, frame);
  const holo = sampleTrack(tracks.holo, Math.max(frame, cues.holoOn + 4));
  const HOME = { x: 95, y: 1300 };
  const hx = holo ? holo.x : HOME.x;
  const hy = holo ? holo.y : HOME.y;
  return (
    <div style={{ position: "absolute", width: W, height: H }}>
      {palm && frame <= cues.palmOff + 10 ? <PalmLight x={palm.x} y={palm.y - 6} f={frame - cues.palmOn} out={frame - cues.palmOff} size={170} /> : null}
      {frame >= cues.holoOn ? <HoloGlobe px={hx + 26} py={hy - 44} cx={172 + (hx - HOME.x) * 0.4} cy={992 + (hy - HOME.y) * 0.4} R={132} f={frame - cues.holoOn} /> : null}
    </div>
  );
};

/**
 * Cold-open headline over the palm-light / hologram moment. The first line is on screen from
 * frame 0 (it is also the cover frame); the answer slams in just after the light appears.
 * `out` = frames since it should leave (it makes way for the “all of this is SKILLS” title).
 */
export const HookText: React.FC<{ frame: number; out: number }> = ({ frame, out }) => {
  if (out > 6) return null;
  const tf = frame - 22;
  const slam = easeOutBack(tf / 7, 1.8);
  const o = 1 - clamp(out / 5);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 520, opacity: o, translate: `0px ${-clamp(out / 5) * 36}px` }}>
      <div style={{ position: "absolute", left: 0, width: W, top: 96, textAlign: "center", fontFamily: F.serif, fontStyle: "italic", fontSize: 98, color: C.paperLight, lineHeight: 1, whiteSpace: "nowrap", textShadow: "0 4px 18px rgba(0,0,0,0.7)" }}>I didn’t edit this reel.</div>
      <Highlighter w={660} h={226} seed="hookai" p={easeOutCubic((tf - 1) / 8)} rotate={-3} strokes={3} style={{ left: 210, top: 226 }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 208, textAlign: "center", fontFamily: F.cond, fontSize: 250, color: C.ink, letterSpacing: "0.01em", lineHeight: 1, whiteSpace: "nowrap", rotate: "-3deg", scale: String(tf >= 0 ? 1.5 - 0.5 * slam : 1.5), opacity: clamp(tf / 2) }}>AI DID.</div>
    </div>
  );
};

/** Cold-open payoff — brush-stroke “SKILLS”, echoing the reference's end card. Screen space. */
export const EndTitle: React.FC<{ frame: number; cues: Cues }> = ({ frame, cues }) => {
  const f = frame - cues.skillsThrough;
  if (f < -4) return null;
  const slam = easeOutBack(f / 7, 1.6);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 560 }}>
      <div style={{ position: "absolute", left: 150, top: 56, fontFamily: F.serif, fontStyle: "italic", fontSize: 108, color: C.paperLight, lineHeight: 1, opacity: clamp((f + 4) / 5), textShadow: "0 4px 18px rgba(0,0,0,0.6)" }}>all of this is</div>
      <Highlighter w={800} h={250} seed="endbrush" p={easeOutCubic(f / 9)} rotate={-3} strokes={3} style={{ left: 140, top: 178 }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 168, textAlign: "center", fontFamily: F.cond, fontSize: 262, color: C.ink, letterSpacing: "0.01em", lineHeight: 1, scale: String(f >= 2 ? 1.5 - 0.5 * easeOutBack((f - 2) / 7, 1.6) : 1.5), opacity: clamp((f - 2) / 2), rotate: "-3deg" }}>SKILLS</div>
      <div style={{ position: "absolute", left: 0, width: W, top: 452, textAlign: "center", fontFamily: F.mono, fontSize: 27, color: C.paperLight, letterSpacing: "0.04em", opacity: clamp((f - 12) / 6) * (slam > 0 ? 1 : 0), textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>ffmpeg · whisper · mediapipe · remotion</div>
      <Grain opacity={0} />
    </div>
  );
};
