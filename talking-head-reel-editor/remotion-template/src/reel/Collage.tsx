import React from "react";
import { C, H, W, easeOutCubic } from "./theme";
import { Grain, Highlighter, Newsprint, Tape, Torn, gridBg } from "./Paper";

/**
 * The paper-collage backdrop that replaces the room behind the speaker.
 * `f` = frames since the collage started arriving. Sheets slide in from three sides,
 * staggered, then scraps / tape / highlighter marks land on top.
 */
export const CollageBackdrop: React.FC<{ f: number; variant?: "grid" | "cream" }> = ({ f, variant = "grid" }) => {
  const slide = (start: number, dur = 9) => easeOutCubic((f - start) / dur);
  const a = slide(0); // left sheet
  const b = slide(3); // right sheet
  const c = slide(6); // top sheet
  const settle = f >= 16;
  const pop = (start: number) => easeOutCubic((f - start) / 6);
  const base = variant === "grid" ? C.paper : C.paperLight;
  return (
    <div style={{ position: "absolute", width: W, height: H, overflow: "hidden" }}>
      {settle ? <div style={{ position: "absolute", inset: 0, background: base, ...(variant === "grid" ? gridBg(54) : {}) }} /> : null}
      <Torn w={700} h={H + 80} seed="left" edges={{ right: true }} color={base} grid={variant === "grid" ? 54 : false} amp={26} step={30} style={{ left: -700 + 700 * a, top: -40 }} />
      <Torn w={640} h={H + 80} seed="right" edges={{ left: true }} color={base} grid={variant === "grid" ? 54 : false} amp={26} step={30} style={{ left: W - 640 * b, top: -40 }} />
      <Torn w={W + 120} h={500} seed="top" edges={{ bottom: true }} color={C.paperLight} amp={30} step={28} style={{ left: -60, top: -500 + 440 * c - 60 * (1 - c) }} />

      {/* scraps */}
      <div style={{ opacity: pop(12), translate: `${(1 - pop(12)) * 80}px 0px` }}>
        <Torn w={300} h={520} seed="news1" color="#DAD6CB" amp={18} style={{ left: 860, top: -30, rotate: "4deg" }}>
          <Newsprint />
        </Torn>
      </div>
      <div style={{ opacity: pop(14), translate: `${(1 - pop(14)) * -80}px 0px` }}>
        <Torn w={250} h={430} seed="news2" color="#DAD6CB" amp={18} style={{ left: -90, top: 1500, rotate: "-5deg" }}>
          <Newsprint />
        </Torn>
      </div>
      <Highlighter w={330} h={86} seed="hl1" p={pop(13)} rotate={-7} style={{ left: 28, top: 86 }} />
      <Highlighter w={300} h={92} seed="hl2" p={pop(16)} rotate={-9} style={{ left: 10, top: 1000 }} />
      <div style={{ opacity: pop(15), scale: String(0.8 + 0.2 * pop(15)) }}>
        <Tape w={190} h={74} seed="tape1" rotate={6} style={{ left: 840, top: 960 }} />
      </div>
      <div style={{ opacity: pop(17), scale: String(0.8 + 0.2 * pop(17)) }}>
        <Tape w={260} h={82} seed="tape2" rotate={-9} color={C.teal} style={{ left: 770, top: 1690 }} />
      </div>
      <Grain opacity={0.25} />
    </div>
  );
};

/** Torn strip along the bottom that sits in front of the speaker and grounds the cutout. */
export const BottomStrip: React.FC<{ f: number; color?: string; children?: React.ReactNode; top?: number }> = ({ f, color = C.kraft, children, top = 1650 }) => {
  const p = easeOutCubic((f - 8) / 9);
  return (
    <Torn w={W + 140} h={420} seed="bottom" edges={{ top: true }} color={color} amp={28} step={26} style={{ left: -70, top: top + (1 - p) * 420, rotate: "-1.5deg" }}>
      {children}
    </Torn>
  );
};
