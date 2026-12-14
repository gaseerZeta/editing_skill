import React from "react";
import { C, F, clamp, easeOutBack, easeOutCubic } from "./theme";
import { Grain } from "./Paper";

export type TrackPt = { f: number; x: number; y: number; tx: number; ty: number; top: number; ok: boolean };

/** Smoothed hand sample at `frame` (±3-frame box filter over good samples; holds the edges). */
export const sampleTrack = (track: TrackPt[], frame: number) => {
  if (!track.length) return null;
  const f = Math.min(track[track.length - 1].f, Math.max(track[0].f, frame));
  const win = track.filter((p) => p.ok && Math.abs(p.f - f) <= 3);
  const src = win.length ? win : track.filter((p) => p.ok);
  if (!src.length) return null;
  const pick = win.length ? src : [src.reduce((a, b) => (Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a))];
  const avg = (k: "x" | "y" | "tx" | "ty" | "top") => pick.reduce((s, p) => s + p[k], 0) / pick.length;
  return { x: avg("x"), y: avg("y"), tx: avg("tx"), ty: avg("ty"), top: avg("top") };
};

/**
 * A card that rises out of an open palm and rides above it while the palm is held.
 * `anchor` is where the card rests when the hand is at `home`; the card follows the
 * hand's offset from `home` by `follow` (so it tracks, but can't run into the face).
 */
export const PalmCard: React.FC<{
  frame: number;
  start: number;
  end: number;
  track: TrackPt[];
  home: { x: number; y: number };
  anchor: { x: number; y: number };
  w: number;
  h: number;
  follow?: number;
  rotate?: number;
  children: React.ReactNode;
}> = ({ frame, start, end, track, home, anchor, w, h, follow = 0.7, rotate = 3, children }) => {
  if (frame < start || frame > end + 10) return null;
  const s = sampleTrack(track, frame) ?? { ...home, top: home.y, tx: home.x, ty: home.y };
  const rise = easeOutBack((frame - start) / 11, 1.3);
  const out = easeOutCubic((frame - end) / 8);
  const dx = (s.x - home.x) * follow;
  const dy = (s.y - home.y) * follow;
  const cx = anchor.x + dx;
  // starts at the palm, rises to the anchor
  const cy = anchor.y + dy + (1 - rise) * (s.y - anchor.y) * 0.85 + out * 60;
  const o = clamp((frame - start) / 3) * (1 - out);
  const sc = (0.35 + 0.65 * rise) * (1 - 0.15 * out);
  return (
    <>
      {/* tether from palm to card */}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible", opacity: o * 0.9 }}>
        <path d={`M ${s.x} ${s.top - 8} Q ${(s.x + cx) / 2 + 30} ${(s.top + cy + h / 2) / 2} ${cx} ${cy + h / 2 + 6}`} fill="none" stroke={C.yellow} strokeWidth={5} strokeDasharray="4 13" strokeLinecap="round" />
        <circle cx={s.x} cy={s.top - 8} r={9 + 3 * Math.sin(frame / 3)} fill="none" stroke={C.yellow} strokeWidth={4} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          opacity: o,
          scale: String(sc),
          rotate: `${rotate + dx * 0.02}deg`,
          transformOrigin: "50% 100%",
          background: C.paperLight,
          borderRadius: 18,
          boxShadow: "0 22px 34px rgba(0,0,0,0.42), 0 2px 4px rgba(0,0,0,0.3)",
          overflow: "hidden",
        }}
      >
        <Grain opacity={0.4} />
        {children}
      </div>
    </>
  );
};

/** Ring burst at a fingertip — marks the instant a pointing gesture fires. */
export const TipSpark: React.FC<{ frame: number; at: number; x: number; y: number; color?: string }> = ({ frame, at, x, y, color = C.yellow }) => {
  const t = (frame - at) / 12;
  if (t < 0 || t > 1) return null;
  const e = easeOutCubic(t);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible" }}>
      <circle cx={x} cy={y} r={14 + 60 * e} fill="none" stroke={color} strokeWidth={8 * (1 - e)} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <line key={i} x1={x + Math.cos(a) * (30 + 50 * e)} y1={y + Math.sin(a) * (30 + 50 * e)} x2={x + Math.cos(a) * (46 + 80 * e)} y2={y + Math.sin(a) * (46 + 80 * e)} stroke={color} strokeWidth={7 * (1 - e)} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Small handwritten tag (Caveat) for margin notes. */
export const Note: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 58, color = C.ink, style }) => (
  <div style={{ position: "absolute", fontFamily: F.hand, fontWeight: 700, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap", ...style }}>{children}</div>
);
