import React from "react";
import { EditTimeline, TLData } from "./EditTimeline";
import { Footage } from "./Footage";
import { Sparkle } from "./Icons";
import { RAW } from "./Layout";
import { Compare, McpDiagram, PH, PW, Terminal } from "./Panels";
import { Sticker } from "./Paper";
import { C, F, clamp, easeOutBack, easeOutCubic } from "./theme";

const fade = (frame: number, a: number, b: number, d = 5) => clamp((frame - a) / d) * clamp((b - frame) / d);

/** Yellow label with a hand-drawn white arrow dropping to the panel below (reference: “invideo Editor ↘”). */
const PanelLabel: React.FC<{ text: string; f: number; y: number; x?: number; size?: number }> = ({ text, f, y, x = 52, size = 50 }) => {
  if (f < 0) return null;
  const p = easeOutCubic(f / 7);
  const L = 1000;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: size, letterSpacing: "-0.02em", color: C.yellow, whiteSpace: "nowrap", opacity: clamp(f / 3), translate: `0px ${(1 - p) * 16}px` }}>{text}</div>
      <svg viewBox="0 0 90 110" width={74} height={90} style={{ position: "absolute", left: 96, top: 62, overflow: "visible" }}>
        <path d="M14 6 C 22 40, 40 70, 62 96" pathLength={L} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - clamp((f - 3) / 7))} />
        <path d="M34 92 L64 98 L66 66" pathLength={L} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - clamp((f - 8) / 5))} opacity={f > 8 ? 1 : 0} />
      </svg>
    </div>
  );
};

const Chip: React.FC<{ f: number; x: number; rotate: number; children: React.ReactNode; bg?: string }> = ({ f, x, rotate, children, bg }) => {
  if (f < 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: 262, scale: String(easeOutBack(f / 8, 2)), opacity: clamp(f / 2) }}>
      <Sticker size={118} rotate={rotate} radius={24} bg={bg} style={{ left: 0, top: 0 }}>
        {children}
      </Sticker>
    </div>
  );
};

/**
 * Everything around the main card in the split layout: raw camera card, tool chips,
 * the yellow label + arrow, and the bottom panel (terminal → compare → MCP, later the edit timeline).
 * `k` = 0..1 how far the layout is into card mode.
 */
export const SplitBackdrop: React.FC<{ frame: number; k: number; cues: Record<string, number>; tl: TLData }> = ({ frame, k, cues, tl }) => {
  if (k <= 0.001) return null;
  const sec2 = frame >= cues.l8 - 40;
  const slide = easeOutCubic(k);
  const panelY = 1385;
  const s2 = cues.l8 - 6;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* raw camera card */}
      <div style={{ position: "absolute", left: RAW.x - (1 - slide) * 520, top: RAW.y, width: RAW.w, height: RAW.h, borderRadius: RAW.r, overflow: "hidden", boxShadow: "0 24px 50px rgba(0,0,0,0.7)", opacity: clamp(k * 1.5) }}>
        <Footage w={RAW.w} h={RAW.h} cam={{ zoom: 1, cx: 540, cy: 960 }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
        <div style={{ position: "absolute", left: 16, top: 16, padding: "4px 12px", borderRadius: 8, background: "rgba(0,0,0,0.6)", fontFamily: F.mono, fontSize: 22, color: "#fff", letterSpacing: "0.08em" }}>
          <span style={{ color: C.red }}>● </span>RAW
        </div>
      </div>

      {!sec2 ? (
        <>
          <Chip f={frame - cues.l2 - 12} x={56} rotate={-6}>
            <span style={{ position: "relative", fontFamily: F.display, fontWeight: 900, fontSize: 62, letterSpacing: "-0.05em", color: C.ink }}>AI</span>
          </Chip>
          <div style={{ position: "absolute", left: 186, top: 276, fontFamily: F.display, fontWeight: 700, fontSize: 70, color: "#fff", opacity: clamp((frame - cues.l2 - 15) / 3) * k }}>+</div>
          <Chip f={frame - cues.l2 - 18} x={244} rotate={5} bg={C.yellow}>
            <span style={{ position: "relative", fontFamily: F.mono, fontSize: 52, color: C.ink, fontWeight: 700 }}>{"</>"}</span>
          </Chip>

          {frame < cues.editingTools ? <PanelLabel text="coding ആണ്" f={frame - cues.coding} y={1186} /> : null}
          {frame >= cues.editingTools && frame < cues.mcp ? <PanelLabel text="tools അല്ല" f={frame - cues.editingTools} y={1186} /> : null}
          {frame >= cues.mcp ? <PanelLabel text="MCP connect" f={frame - cues.mcp} y={1186} /> : null}

          <div style={{ position: "absolute", left: 40, top: panelY, width: PW, height: PH, opacity: k }}>
            {frame < cues.editors + 5 ? (
              <div style={{ position: "absolute", inset: 0, opacity: fade(frame, cues.l2 + 6, cues.editors + 5), translate: `0px ${(1 - easeOutCubic((frame - cues.l2 - 6) / 8)) * 40}px` }}>
                <Terminal f={frame - cues.l2 - 10} />
              </div>
            ) : null}
            {frame >= cues.editors - 2 && frame < cues.l4 + 6 ? (
              <div style={{ position: "absolute", inset: 0, opacity: fade(frame, cues.editors - 2, cues.l4 + 6) }}>
                <Compare fa={frame - cues.editors} fx={frame - cues.alla + 4} />
              </div>
            ) : null}
            {frame >= cues.l4 ? (
              <div style={{ position: "absolute", inset: 0, opacity: clamp((frame - cues.l4) / 5) }}>
                <McpDiagram frame={frame} fm={frame - cues.mcp} fd={frame - cues.davinci} fp={frame - cues.premiere} fc={frame - cues.capcut} fconn={frame - cues.connect} />
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <Chip f={frame - s2 - 10} x={56} rotate={-6}>
            <Sparkle size={70} color={C.ink} style={{ position: "relative" }} />
          </Chip>
          <div style={{ position: "absolute", left: 194, top: 292, fontFamily: F.cond, fontSize: 62, color: "#fff", letterSpacing: "0.02em", opacity: clamp((frame - s2 - 14) / 4) * k }}>SKILLS</div>
          <PanelLabel text="motion graphics" f={frame - cues.remotion} y={1290} size={42} />
          <div style={{ position: "absolute", left: 40, top: panelY + 20, width: PW, height: PH - 20, opacity: k }}>
            <EditTimeline data={tl} w={PW} h={PH - 60} reveal={clamp((frame - s2 - 6) / 22)} />
          </div>
        </>
      )}
    </div>
  );
};
