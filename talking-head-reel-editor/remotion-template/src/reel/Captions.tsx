import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, FPS, clamp } from "./theme";

export type CaptionChunk = {
  /** seconds on the final cut */
  start: number;
  end: number;
  /** words; wrap a word in *asterisks* to accent it */
  text: string;
  /** hide the caption (strong line plays clean / a title already says it) */
  hide?: boolean;
};

export type CaptionSlot = { from: number; y: number; x?: number; size?: number; maxWidth?: number };

/**
 * Small white caption, chest height, keyword in yellow — the reference's caption style.
 * `slots` move the caption block when the layout changes (full frame vs. card).
 */
export const Captions: React.FC<{ chunks: CaptionChunk[]; slots: CaptionSlot[] }> = ({ chunks, slots }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  if (!chunk || chunk.hide) return null;
  let slot = slots[0];
  for (const s of slots) if (frame >= s.from) slot = s;
  const age = frame - Math.round(chunk.start * FPS);
  const pop = 0.94 + 0.06 * clamp(age / 3);
  const size = slot.size ?? 50;
  const parts = chunk.text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <div
      style={{
        position: "absolute",
        left: (slot.x ?? 540) - (slot.maxWidth ?? 860) / 2,
        width: slot.maxWidth ?? 860,
        top: slot.y,
        textAlign: "center",
        fontFamily: F.display,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.22,
        letterSpacing: "-0.005em",
        color: C.white,
        textShadow: "0 2px 10px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)",
        scale: String(pop),
        opacity: clamp(age / 2 + 0.4),
      }}
    >
      {parts.map((p, i) =>
        p.startsWith("*") ? (
          <span key={i} style={{ color: C.yellow, fontWeight: 700 }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
};
