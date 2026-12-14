import React from "react";
import { C, F, clamp, easeOutBack, easeOutCubic } from "./theme";
import { Grain, Tape, Torn } from "./Paper";

/**
 * Numbered collage label (“01 ROUGH CUT” in the reference): a tag with the number,
 * a torn kraft label with condensed type, a tape strip and a small prop on the right.
 * `f` = frames since this step was called.
 */
export const StepCard: React.FC<{
  n: string;
  title: string;
  sub?: string;
  f: number;
  w?: number;
  tagColor?: string;
  seed: string;
  rotate?: number;
  prop?: React.ReactNode;
  titleSize?: number;
  style?: React.CSSProperties;
}> = ({ n, title, sub, f, w = 520, tagColor = C.teal, seed, rotate = -2, prop, titleSize = 92, style }) => {
  const p = easeOutBack(f / 9, 1.4);
  const o = clamp(f / 3);
  const tape = easeOutCubic((f - 5) / 7);
  const subP = easeOutCubic((f - 8) / 7);
  return (
    <div style={{ position: "absolute", width: w, height: 250, opacity: o, scale: String(0.7 + 0.3 * p), rotate: `${rotate * (2 - p)}deg`, transformOrigin: "30% 60%", ...style }}>
      {/* under scrap */}
      <Torn w={w * 0.86} h={150} seed={seed + "u"} color="#CFC2AC" amp={14} style={{ left: w * 0.1, top: 34, rotate: "3deg" }} />
      {/* title label */}
      <Torn w={w * 0.84} h={132} seed={seed} color={C.paperLight} amp={11} step={18} style={{ left: 40, top: 62 }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.cond, fontWeight: 800, fontStretch: "80%", fontSize: titleSize, color: C.ink, letterSpacing: "0.01em", lineHeight: 1, paddingTop: 6, whiteSpace: "nowrap" }}>{title}</div>
      </Torn>
      {/* tape with sub label */}
      <div style={{ position: "absolute", left: 30, top: 186, width: w * 0.9, height: 46, clipPath: `inset(0 ${(1 - tape) * 100}% 0 0)` }}>
        <Tape w={w * 0.9} h={46} seed={seed + "t"} color={C.tealDark} opacity={0.96} style={{ left: 0, top: 0 }} />
        {sub ? (
          <div style={{ position: "absolute", left: 22, top: 0, height: 46, display: "flex", alignItems: "center", fontFamily: F.mono, fontSize: 24, color: "#F2EEE4", opacity: subP, whiteSpace: "nowrap" }}>{sub}</div>
        ) : null}
      </div>
      {/* number tag */}
      <div style={{ position: "absolute", left: 0, top: 10, width: 104, height: 84, background: tagColor, rotate: "-6deg", boxShadow: "0 6px 10px rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.serif, fontSize: 68, color: C.ink, overflow: "hidden" }}>
        <Grain opacity={0.5} />
        <span style={{ position: "relative" }}>{n}</span>
      </div>
      {prop ? <div style={{ position: "absolute", right: -6, top: -18, scale: String(easeOutBack((f - 4) / 9)), opacity: clamp((f - 4) / 3) }}>{prop}</div> : null}
    </div>
  );
};
