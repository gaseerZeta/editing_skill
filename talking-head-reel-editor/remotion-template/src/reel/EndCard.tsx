import React from "react";
import { BottomStrip, CollageBackdrop } from "./Collage";
import { NameTag } from "./Hook";
import { CaptionBubble, PlayBadge, Sparkle } from "./Icons";
import { Highlighter, Torn } from "./Paper";
import { StepCard } from "./StepCard";
import { C, F, H, W, clamp, easeOutBack, easeOutCubic } from "./theme";

/**
 * Closing page, in the same paper-collage language as the hook: the call to action
 * (“now it's YOUR TURN” → three steps → the tools) builds for one bar of music, then
 * “FOLLOW for more” lands and holds for two seconds.
 * `f` = frames since the page started, `follow` = the frame (same clock) the follow block lands.
 * Everything that matters sits above y≈1560 so platform UI at the bottom does not cover it.
 */
export const EndCard: React.FC<{ f: number; follow: number }> = ({ f, follow }) => {
  const tf = f - 5;
  const slam = easeOutBack(tf / 7, 1.7);
  const ff = f - follow;
  const fslam = easeOutBack(ff / 7, 1.8);
  const breathe = ff > 10 ? 1 + 0.018 * Math.sin((ff - 10) / 5) : 1;
  const steps: [string, string, string, number, string, number, number, number, React.ReactNode][] = [
    ["01", "LOAD SKILLS", "ffmpeg · whisper · remotion", 20, C.teal, 44, 486, -3, <Sparkle key="a" size={104} color={C.yellow} />],
    ["02", "ADD YOUR VIDEO", "", 29, C.yellow, 430, 728, 2, <PlayBadge key="b" size={104} />],
    ["03", "ASK AI TO EDIT", "captions · graphics · sound", 38, C.red, 60, 950, -2, <CaptionBubble key="c" size={104} />],
  ];
  return (
    <div style={{ position: "absolute", width: W, height: H, overflow: "hidden", background: C.paper }}>
      <CollageBackdrop f={f + 8} />
      <BottomStrip f={f + 8} top={1712} />

      {/* headline */}
      <div style={{ position: "absolute", left: 96, top: 50, fontFamily: F.serif, fontStyle: "italic", fontSize: 104, color: C.ink, lineHeight: 1, opacity: clamp((f - 1) / 4), translate: `0px ${(1 - easeOutCubic((f - 1) / 7)) * 30}px` }}>now it’s</div>
      <Highlighter w={910} h={214} seed="turnhl" p={easeOutCubic((tf - 2) / 8)} rotate={-3} strokes={2} style={{ left: 66, top: 176 }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 160, textAlign: "center", fontFamily: F.cond, fontSize: 214, color: C.ink, letterSpacing: "0.01em", lineHeight: 1, whiteSpace: "nowrap", rotate: "-2deg", scale: String(tf >= 0 ? 1.5 - 0.5 * slam : 1.5), opacity: clamp(tf / 2), transformOrigin: "50% 60%" }}>YOUR TURN</div>
      <div style={{ position: "absolute", left: 420, top: 366, width: 620, height: 108, rotate: "3deg", scale: String(easeOutBack((f - 14) / 8, 2)), opacity: clamp((f - 14) / 2) }}>
        <Torn w={620} h={108} seed="turnml" color={C.red} amp={10} step={16}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mal, fontWeight: 800, fontSize: 50, color: "#fff", lineHeight: 1, paddingTop: 6, whiteSpace: "nowrap" }}>നിങ്ങളും try ചെയ്യൂ!</div>
        </Torn>
      </div>

      {/* the three steps, zig-zagging down the page */}
      {steps.map(([n, title, sub, at, tag, x, y, rot, prop], i) => (
        <div key={n} style={{ position: "absolute", left: x, top: y, width: 520, height: 250, scale: "1.12", transformOrigin: "0 0" }}>
          <StepCard n={n} title={title} sub={sub || undefined} f={f - at} seed={`end${i}`} tagColor={tag} rotate={rot} prop={prop} titleSize={title.length > 11 ? 62 : 80} />
        </div>
      ))}

      {/* tools */}
      <div style={{ position: "absolute", left: 0, top: 1254, width: W / 0.7, height: 140, scale: "0.7", transformOrigin: "0 0" }}>
        <NameTag text="Claude" f={f - 46} x={96} y={0} rotate={-5} w={270} seed="endc" />
        <NameTag text="ChatGPT" f={f - 49} x={392} y={6} rotate={4} w={330} tape={C.yellow} seed="endg" />
        <NameTag text="Antigravity" f={f - 52} x={748} y={-2} rotate={-3} w={392} tape={C.red} seed="enda" />
        <NameTag text="+ any AI" f={f - 55} x={1166} y={6} rotate={4} w={276} tape={C.ink} seed="endo" />
      </div>

      {/* follow — lands on the downbeat and holds */}
      {ff >= -2 ? (
        <div style={{ position: "absolute", left: 0, top: 1346, width: W, height: 280, scale: String(breathe), transformOrigin: "40% 50%" }}>
          <Highlighter w={660} h={200} seed="followhl" p={easeOutCubic(ff / 8)} rotate={-3} strokes={3} style={{ left: 40, top: 26 }} />
          <div style={{ position: "absolute", left: 70, top: 14, fontFamily: F.cond, fontSize: 208, color: C.ink, letterSpacing: "0.01em", lineHeight: 1, rotate: "-3deg", scale: String(ff >= 0 ? 1.5 - 0.5 * fslam : 1.5), opacity: clamp(ff / 2), transformOrigin: "30% 60%" }}>FOLLOW</div>
          <div style={{ position: "absolute", left: 676, top: 96, fontFamily: F.serif, fontStyle: "italic", fontSize: 108, color: C.red, lineHeight: 1, rotate: "-5deg", whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - easeOutCubic((ff - 5) / 8)) * 100}% -20% 0)` }}>for more</div>
        </div>
      ) : null}
    </div>
  );
};
