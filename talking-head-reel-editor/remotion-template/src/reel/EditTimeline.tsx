import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, F, FPS } from "./theme";

export type TLData = {
  total: number; // frames
  cuts: number[]; // frame positions of cuts in the final timeline
  captions: [number, number][]; // frames
  gfx: [number, number, string][]; // frames + label
  sfx: number[]; // frames
};

const TRACK_H = 46;
const GAP = 10;

const Row: React.FC<{ label: string; y: number; children: React.ReactNode; h?: number }> = ({ label, y, children, h = TRACK_H }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: h }}>
    <div style={{ position: "absolute", left: 0, width: 74, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: F.mono, fontSize: 19, color: "rgba(255,255,255,0.42)", letterSpacing: "0.04em" }}>{label}</div>
    <div style={{ position: "absolute", left: 80, right: 0, top: 0, bottom: 0 }}>{children}</div>
  </div>
);

/**
 * The bottom panel of the split layout: this reel's own edit, drawn as a timeline.
 * Clip, caption, graphic and sound positions are the real ones, and the playhead is live.
 */
export const EditTimeline: React.FC<{ data: TLData; w: number; h: number; reveal?: number }> = ({ data, w, h, reveal = 1 }) => {
  const frame = useCurrentFrame();
  const inner = w - 80;
  const x = (f: number) => (f / data.total) * inner;
  const clips = [0, ...data.cuts, data.total];
  const tc = (f: number) => {
    const s = Math.floor(f / FPS);
    return `00:${String(s).padStart(2, "0")}:${String(f % FPS).padStart(2, "0")}`;
  };
  const rows = [0, 1, 2, 3, 4].map((i) => 58 + i * (TRACK_H + GAP));
  const rv = (i: number) => Math.min(1, Math.max(0, reveal * 6 - i)); // staggered row reveal
  return (
    <div style={{ position: "absolute", width: w, height: h, fontFamily: F.mono }}>
      {/* ruler */}
      <div style={{ position: "absolute", left: 80, right: 0, top: 0, height: 44, borderBottom: "2px solid rgba(255,255,255,0.14)", opacity: rv(0) }}>
        {Array.from({ length: Math.floor(data.total / FPS / 5) + 1 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: x(i * 5 * FPS), top: 0, fontSize: 18, color: "rgba(255,255,255,0.38)" }}>
            {`00:${String(i * 5).padStart(2, "0")}`}
          </div>
        ))}
        {Array.from({ length: Math.floor(data.total / FPS) + 1 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: x(i * FPS), bottom: 0, width: 2, height: i % 5 === 0 ? 14 : 7, background: "rgba(255,255,255,0.25)" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: -26, fontSize: 21, color: C.yellow, opacity: rv(0) }}>{tc(frame)}</div>

      <div style={{ opacity: rv(1) }}>
        <Row label="GFX" y={rows[0]}>
          {data.gfx.map(([a, b, label], i) => (
            <div key={i} style={{ position: "absolute", left: x(a), width: Math.max(8, x(b) - x(a) - 3), top: 3, bottom: 3, background: i % 2 ? C.kraft : C.yellow, borderRadius: 5, overflow: "hidden", fontSize: 15, color: C.ink, paddingLeft: 6, lineHeight: `${TRACK_H - 6}px`, whiteSpace: "nowrap", fontWeight: 700 }}>
              {label}
            </div>
          ))}
        </Row>
      </div>
      <div style={{ opacity: rv(2) }}>
        <Row label="CAP" y={rows[1]}>
          {data.captions.map(([a, b], i) => (
            <div key={i} style={{ position: "absolute", left: x(a), width: Math.max(4, x(b) - x(a) - 2), top: 8, bottom: 8, background: "rgba(255,255,255,0.78)", borderRadius: 3 }} />
          ))}
        </Row>
      </div>
      <div style={{ opacity: rv(3) }}>
        <Row label="V1" y={rows[2]}>
          {clips.slice(0, -1).map((a, i) => (
            <div key={i} style={{ position: "absolute", left: x(a), width: x(clips[i + 1]) - x(a) - 3, top: 0, bottom: 0, background: "#2E6F9E", borderRadius: 5, borderTop: "5px solid #5FA7DA" }} />
          ))}
        </Row>
      </div>
      <div style={{ opacity: rv(4) }}>
        <Row label="SFX" y={rows[3]}>
          {data.sfx.map((f, i) => (
            <div key={i} style={{ position: "absolute", left: x(f), width: 10, top: 9, bottom: 9, background: C.red, borderRadius: 3 }} />
          ))}
        </Row>
      </div>
      <div style={{ opacity: rv(5) }}>
        <Row label="MUS" y={rows[4]}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(62,158,154,0.30)", borderRadius: 5, overflow: "hidden", display: "flex", alignItems: "center" }}>
            {Array.from({ length: 150 }).map((_, i) => (
              <div key={i} style={{ flex: 1, margin: "0 1px", height: `${22 + 70 * random(`wave${i}`) * (0.55 + 0.45 * Math.sin(i / 4))}%`, background: C.teal, borderRadius: 2 }} />
            ))}
          </div>
        </Row>
      </div>

      {/* playhead */}
      <div style={{ position: "absolute", left: 80 + x(frame) - 2, top: 30, width: 4, height: h - 30, background: C.yellow, opacity: rv(1), borderRadius: 2 }}>
        <div style={{ position: "absolute", left: -9, top: -8, width: 22, height: 18, background: C.yellow, clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
      </div>
    </div>
  );
};
