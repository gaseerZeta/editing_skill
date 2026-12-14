import React from "react";
import { random, staticFile } from "remotion";
import { C, F } from "./theme";

type Edges = { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean };

/** Jagged clip polygon in px for a w×h box; listed edges are torn, the rest stay straight. */
export const tornPolygon = (w: number, h: number, seed: string, edges: Edges, amp = 14, step = 22, inset = 0) => {
  const pts: [number, number][] = [];
  const r = (k: string) => random(`${seed}-${k}`);
  const run = (len: number, torn: boolean | undefined, key: string, map: (d: number, off: number) => [number, number]) => {
    const n = Math.max(2, Math.round(len / step));
    for (let i = 0; i < n; i++) {
      const d = (i / n) * len + (torn && i > 0 ? (r(`${key}d${i}`) - 0.5) * step * 0.7 : 0);
      // two octaves: a slow wander plus sharp fibre-scale teeth
      const off = torn ? inset + amp * (0.55 * r(`${key}a${Math.floor(i / 4)}`) + 0.45 * r(`${key}b${i}`)) : 0;
      pts.push(map(d, off));
    }
  };
  run(w, edges.top, "t", (d, o) => [d, o]);
  run(h, edges.right, "r", (d, o) => [w - o, d]);
  run(w, edges.bottom, "b", (d, o) => [w - d, h - o]);
  run(h, edges.left, "l", (d, o) => [o, h - d]);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
};

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.5 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage: `url(${staticFile("tex/grain.png")})`,
      backgroundSize: "512px 512px",
      mixBlendMode: "multiply",
      opacity,
      pointerEvents: "none",
    }}
  />
);

export const gridBg = (cell = 54, color = C.grid): React.CSSProperties => ({
  backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
  backgroundSize: `${cell}px ${cell}px`,
});

/** Torn sheet with a lighter fibre edge peeking out underneath and a soft drop shadow. */
export const Torn: React.FC<{
  w: number;
  h: number;
  seed: string;
  edges?: Edges;
  color?: string;
  grid?: number | false;
  shadow?: boolean;
  amp?: number;
  step?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ w, h, seed, edges = { top: true, right: true, bottom: true, left: true }, color = C.paper, grid = false, shadow = true, amp = 14, step = 22, style, children }) => {
  const fibre = tornPolygon(w, h, seed + "f", edges, amp * 0.8, step * 0.8);
  const top = tornPolygon(w, h, seed, edges, amp, step, 7);
  return (
    <div style={{ position: "absolute", width: w, height: h, filter: shadow ? "drop-shadow(0 10px 14px rgba(0,0,0,0.28))" : undefined, ...style }}>
      <div style={{ position: "absolute", inset: 0, background: "#FBFAF6", clipPath: fibre }} />
      <div style={{ position: "absolute", inset: 0, background: color, clipPath: top, overflow: "hidden", ...(grid ? gridBg(grid) : {}) }}>
        <Grain />
        {children}
      </div>
    </div>
  );
};

/** Strip of masking tape: translucent, ragged short ends. */
export const Tape: React.FC<{ w: number; h: number; color?: string; seed: string; rotate?: number; opacity?: number; style?: React.CSSProperties }> = ({
  w,
  h,
  color = C.teal,
  seed,
  rotate = 0,
  opacity = 0.9,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      width: w,
      height: h,
      background: color,
      opacity,
      transform: `rotate(${rotate}deg)`,
      clipPath: tornPolygon(w, h, seed, { left: true, right: true }, 9, 9),
      boxShadow: "inset 0 0 0 100px rgba(255,255,255,0.04)",
      ...style,
    }}
  >
    <Grain opacity={0.7} />
  </div>
);

/** Highlighter swipe: 2–3 overlapping rough strokes revealed left→right by `p` (0..1). */
export const Highlighter: React.FC<{ w: number; h: number; seed: string; p?: number; color?: string; rotate?: number; style?: React.CSSProperties; strokes?: number }> = ({
  w,
  h,
  seed,
  p = 1,
  color = C.yellow,
  rotate = -2,
  style,
  strokes = 2,
}) => (
  <div style={{ position: "absolute", width: w, height: h, transform: `rotate(${rotate}deg)`, ...style }}>
    {Array.from({ length: strokes }).map((_, i) => {
      const sh = h / (strokes * 0.72);
      const top = (i * (h - sh)) / Math.max(1, strokes - 1);
      const dx = (random(`${seed}x${i}`) - 0.5) * w * 0.08;
      const sw = w * (0.9 + random(`${seed}w${i}`) * 0.1);
      const local = Math.min(1, Math.max(0, p * strokes - i * 0.65));
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: dx,
            top,
            width: sw,
            height: sh,
            background: color,
            opacity: 0.92,
            clipPath: `inset(0 ${(1 - local) * 100}% 0 0)`,
          }}
        >
          <div style={{ position: "absolute", inset: 0, background: color, clipPath: tornPolygon(sw, sh, `${seed}s${i}`, { left: true, right: true, top: true, bottom: true }, 5, 16) }} />
          <div style={{ position: "absolute", inset: 0, background: C.paper, clipPath: tornPolygon(sw, sh, `${seed}s${i}`, { left: true, right: true, top: true, bottom: true }, 5, 16), opacity: 0 }} />
        </div>
      );
    })}
  </div>
);

/** Hand-drawn arrow drawn on by `p`. `d` is the shaft path in a `vb` viewBox; head is added at the end. */
export const Arrow: React.FC<{
  d: string;
  head: string;
  vb: [number, number];
  w: number;
  p?: number;
  color?: string;
  stroke?: number;
  style?: React.CSSProperties;
}> = ({ d, head, vb, w, p = 1, color = C.red, stroke = 7, style }) => {
  const len = 1000;
  const shaft = Math.min(1, p / 0.7);
  const hp = Math.min(1, Math.max(0, (p - 0.6) / 0.4));
  return (
    <svg viewBox={`0 0 ${vb[0]} ${vb[1]}`} width={w} height={(w * vb[1]) / vb[0]} style={{ position: "absolute", overflow: "visible", ...style }}>
      <path d={d} pathLength={len} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - shaft)} />
      <path d={head} pathLength={len} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - hp)} opacity={hp > 0 ? 1 : 0} />
    </svg>
  );
};

/** Faux newsprint: tiny justified text columns, for torn scraps at the frame edges. */
const NEWS =
  "edit cut trim caption motion graphics render timeline frame sound design hook pacing zoom b-roll script prompt agent workflow export reel shorts vertical nine by sixteen typography gesture track mask composite colour music whoosh ";
export const Newsprint: React.FC<{ size?: number; opacity?: number; cols?: number }> = ({ size = 15, opacity = 0.55, cols = 2 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      padding: 14,
      columnCount: cols,
      columnGap: 14,
      fontFamily: F.serif,
      fontSize: size,
      lineHeight: 1.12,
      color: C.ink,
      opacity,
      textAlign: "justify",
      overflow: "hidden",
    }}
  >
    {NEWS.repeat(14)}
  </div>
);

/** White paper sticker with a curled-corner feel (shadow + slight tilt). */
export const Sticker: React.FC<{ size: number; rotate?: number; style?: React.CSSProperties; children?: React.ReactNode; radius?: number; bg?: string }> = ({
  size,
  rotate = 8,
  style,
  children,
  radius = 10,
  bg = "#FDFDFB",
}) => (
  <div
    style={{
      position: "absolute",
      width: size,
      height: size,
      background: bg,
      borderRadius: radius,
      transform: `rotate(${rotate}deg)`,
      boxShadow: "0 14px 22px rgba(0,0,0,0.30), 0 2px 3px rgba(0,0,0,0.25)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      ...style,
    }}
  >
    <Grain opacity={0.35} />
    {children}
  </div>
);
