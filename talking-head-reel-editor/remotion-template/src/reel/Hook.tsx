import React from "react";
import { BottomStrip, CollageBackdrop } from "./Collage";
import { Cutout, Footage } from "./Footage";
import { Arrow, Grain, Highlighter, Tape, Torn } from "./Paper";
import { C, F, H, W, clamp, easeOutBack, easeOutCubic } from "./theme";

const CAM = { zoom: 1, cx: 540, cy: 960 };

/** Paper name tag held on with a strip of tape — one per tool he names. */
export const NameTag: React.FC<{ text: string; f: number; x: number; y: number; rotate: number; w: number; tape?: string; seed: string }> = ({ text, f, x, y, rotate, w, tape = C.teal, seed }) => {
  if (f < 0) return null;
  const p = easeOutBack(f / 8, 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 104, rotate: `${rotate + (1 - p) * 10}deg`, scale: String(0.4 + 0.6 * p), opacity: clamp(f / 2), transformOrigin: "50% 0%" }}>
      <Torn w={w} h={104} seed={seed} color={C.paperLight} amp={9} step={16}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 800, fontSize: 58, letterSpacing: "-0.03em", color: C.ink, paddingTop: 4 }}>{text}</div>
      </Torn>
      <Tape w={120} h={40} seed={seed + "t"} color={tape} rotate={-4} style={{ left: w / 2 - 60, top: -20 }} />
    </div>
  );
};

/**
 * Hook: raw shot → paper sheets slide in behind the speaker (matte) → the three tools he names
 * land as tags around him → oversized “EDIT videos” title above his head.
 * Designed at 1080×1920; `frame` is the composition frame.
 */
export const Hook: React.FC<{ frame: number; cues: Record<string, number>; start?: number }> = ({ frame, cues, start = 0 }) => {
  const cf = frame - start - 5; // collage arrives almost immediately (`start` = first frame of line 1)
  const tf = frame - cues.videosEdit; // title
  const slam = easeOutBack(tf / 7, 1.8);
  return (
    <div style={{ position: "absolute", width: W, height: H, overflow: "hidden", background: "#000" }}>
      <Footage w={W} h={H} cam={CAM} />
      {cf >= 0 ? <CollageBackdrop f={cf} /> : null}

      {/* title sits behind the speaker, like the reference */}
      {tf >= -8 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 560 }}>
          <div style={{ position: "absolute", left: 96, top: 54, fontFamily: F.serif, fontStyle: "italic", fontSize: 112, color: C.ink, lineHeight: 1, opacity: clamp((tf + 6) / 5), translate: `0px ${(1 - easeOutCubic((tf + 6) / 7)) * 30}px` }}>with AI, you can</div>
          <Highlighter w={690} h={230} seed="hooktitle" p={easeOutCubic((tf - 2) / 8)} rotate={-3} strokes={2} style={{ left: 60, top: 196 }} />
          <div style={{ position: "absolute", left: 50, top: 124, fontFamily: F.display, fontWeight: 900, fontSize: 360, letterSpacing: "-0.055em", color: C.ink, lineHeight: 1, scale: String(tf >= 0 ? 1.6 - 0.6 * slam : 1.6), opacity: clamp(tf / 2), transformOrigin: "30% 60%" }}>EDIT</div>
          <div style={{ position: "absolute", left: 548, top: 312, fontFamily: F.serif, fontStyle: "italic", fontSize: 188, color: C.red, lineHeight: 1, rotate: "-5deg", clipPath: `inset(-20% ${(1 - easeOutCubic((tf - 5) / 8)) * 100}% -20% 0)` }}>videos</div>
        </div>
      ) : null}

      {cf >= 0 ? <Cutout w={W} h={H} cam={CAM} offset={start} /> : null}
      {cf >= 0 ? (
        <BottomStrip f={cf} top={1690}>
          <Grain opacity={0.3} />
        </BottomStrip>
      ) : null}

      <NameTag text="Claude" f={frame - cues.claude} x={26} y={640} rotate={-7} w={270} seed="tagc" />
      <NameTag text="ChatGPT" f={frame - cues.chatgpt} x={722} y={600} rotate={6} w={330} tape={C.yellow} seed="tagg" />
      <NameTag text="Antigravity" f={frame - cues.antigravity} x={668} y={836} rotate={-4} w={392} tape={C.red} seed="taga" />

      {tf >= 6 ? <Arrow d="M150 12 C 196 60, 190 120, 120 150" head="M150 122 L118 151 L160 162" vb={[220, 180]} w={140} p={clamp((tf - 6) / 9)} stroke={9} style={{ left: 908, top: 462 }} /> : null}
    </div>
  );
};
