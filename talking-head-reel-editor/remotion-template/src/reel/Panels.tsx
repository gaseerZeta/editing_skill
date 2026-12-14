import React from "react";
import { random } from "remotion";
import { Grain, Torn } from "./Paper";
import { C, F, clamp, easeOutBack, easeOutCubic } from "./theme";

/* All panels are drawn in a 1000×430 box (the bottom region of the split layout). */
export const PW = 1000;
export const PH = 430;

const Chrome: React.FC<{ title: string; w: number; h: number; children: React.ReactNode; style?: React.CSSProperties; dim?: number }> = ({ title, w, h, children, style, dim = 0 }) => (
  <div style={{ position: "absolute", width: w, height: h, background: "#111316", borderRadius: 22, border: "2px solid rgba(255,255,255,0.12)", overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.6)", ...style }}>
    <div style={{ height: 46, background: "#1B1E23", display: "flex", alignItems: "center", paddingLeft: 18, gap: 10 }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />
      ))}
      <div style={{ marginLeft: 14, fontFamily: F.mono, fontSize: 21, color: "rgba(255,255,255,0.5)" }}>{title}</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 46, bottom: 0 }}>{children}</div>
    {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${dim})` }} /> : null}
  </div>
);

const TERM_LINES: [string, string, string][] = [
  ["✓", "ffmpeg  ", "cut · trim · 9:16"],
  ["✓", "whisper ", "captions  (ml + en)"],
  ["✓", "remotion", "motion graphics"],
];

/** Terminal: the edit is a command, then three tools report in. `f` = frames since it opened. */
export const Terminal: React.FC<{ f: number; w?: number; h?: number; style?: React.CSSProperties; compact?: boolean; dim?: number }> = ({ f, w = PW, h = PH, style, compact = false, dim = 0 }) => {
  const cmd = 'claude "edit my reel"';
  const typed = Math.max(0, Math.min(cmd.length, Math.floor((f - 3) * 1.1)));
  const fs = compact ? 26 : 38;
  const startOut = 3 + cmd.length / 1.1 + 4;
  return (
    <Chrome title="terminal — edit.sh" w={w} h={h} style={style} dim={dim}>
      <div style={{ padding: compact ? "16px 20px" : "24px 30px", fontFamily: F.mono, fontSize: fs, lineHeight: 1.5, color: "#E8E6DF", whiteSpace: "pre" }}>
        <div>
          <span style={{ color: C.yellow }}>$ </span>
          {cmd.slice(0, typed)}
          {typed < cmd.length || f % 16 < 8 ? <span style={{ background: C.yellow, color: C.yellow }}>▌</span> : null}
        </div>
        {TERM_LINES.map(([tick, tool, what], i) => {
          const lf = f - startOut - i * 7;
          if (lf < 0) return null;
          return (
            <div key={i} style={{ opacity: clamp(lf / 3), translate: `${(1 - easeOutCubic(lf / 5)) * -14}px 0px` }}>
              <span style={{ color: "#28C840" }}>{tick} </span>
              <span style={{ color: "#7FD6D2" }}>{tool}</span>
              {compact ? null : <span style={{ color: "rgba(232,230,223,0.62)" }}> {what}</span>}
            </div>
          );
        })}
        {f - startOut - 24 >= 0 ? (
          <div style={{ opacity: clamp((f - startOut - 24) / 3), color: C.yellow }}>{compact ? "→ reel.mp4" : "→ out/reel.mp4   done"}</div>
        ) : null}
      </div>
    </Chrome>
  );
};

/** Miniature of a classic editor timeline — clips on tracks, a playhead. */
const MiniNLE: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={{ position: "absolute", inset: 0, padding: 16 }}>
    {[0, 1, 2, 3].map((r) => (
      <div key={r} style={{ position: "relative", height: (h - 46 - 32 - 30) / 4, marginBottom: 10 }}>
        {Array.from({ length: 3 + (r % 2) }).map((_, i) => {
          const x = random(`nle${r}${i}a`) * 0.2 + i * 0.26;
          const ww = 0.14 + random(`nle${r}${i}w`) * 0.1;
          return <div key={i} style={{ position: "absolute", left: `${x * 100}%`, width: `${ww * 100}%`, top: 0, bottom: 0, borderRadius: 6, background: ["#2E6F9E", "#3E9E9A", "#8A6FB8", "#C9B79A"][r] }} />;
        })}
      </div>
    ))}
    <div style={{ position: "absolute", left: w * 0.46, top: 8, bottom: 8, width: 3, background: "#fff" }} />
  </div>
);

/** Hand-drawn mark (✕ or ✓) scribbled on by `p`. */
const Mark: React.FC<{ kind: "x" | "check"; p: number; size: number; style?: React.CSSProperties }> = ({ kind, p, size, style }) => {
  const L = 1000;
  const a = Math.min(1, p * 2);
  const b = Math.max(0, p * 2 - 1);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", overflow: "visible", ...style }}>
      {kind === "x" ? (
        <>
          <path d="M12 14 C 34 30, 62 64, 90 88" pathLength={L} fill="none" stroke={C.red} strokeWidth={11} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - a)} />
          <path d="M88 12 C 64 36, 34 66, 10 90" pathLength={L} fill="none" stroke={C.red} strokeWidth={11} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - b)} opacity={b > 0 ? 1 : 0} />
        </>
      ) : (
        <path d="M10 56 C 22 64, 32 76, 40 88 C 52 60, 70 34, 94 12" pathLength={L} fill="none" stroke="#28C840" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      )}
    </svg>
  );
};

const Label: React.FC<{ text: string; color: string; w: number; seed: string; style?: React.CSSProperties; f: number }> = ({ text, color, w, seed, style, f }) => {
  const p = easeOutBack(f / 8, 1.8);
  if (f < 0) return null;
  return (
    <div style={{ position: "absolute", width: w, height: 74, scale: String(0.5 + 0.5 * p), opacity: clamp(f / 2), ...style }}>
      <Torn w={w} h={74} seed={seed} color={color} amp={8} step={14}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.cond, fontSize: 46, color: C.ink, letterSpacing: "0.02em", paddingTop: 3 }}>{text}</div>
      </Torn>
    </div>
  );
};

/**
 * Side by side: editing tools (timeline, crossed out) vs code (terminal, ticked).
 * fa = frames since “editors”, fx = frames since “editing tools അല്ല”.
 */
export const Compare: React.FC<{ fa: number; fx: number }> = ({ fa, fx }) => {
  const inL = easeOutCubic(fa / 8);
  const tw = 470;
  return (
    <div style={{ position: "absolute", width: PW, height: PH }}>
      <div style={{ position: "absolute", left: 0, top: 0, opacity: clamp(fa / 3), translate: `${(1 - inL) * -60}px 0px` }}>
        <Chrome title="editor — timeline" w={tw} h={PH - 30} style={{ left: 0, top: 30 }} dim={fx > 4 ? 0.45 * clamp((fx - 4) / 6) : 0}>
          <MiniNLE w={tw} h={PH - 30} />
        </Chrome>
        <Label text="EDITING TOOLS" color={C.paperLight} w={300} seed="lblA" f={fa - 3} style={{ left: 22, top: 0, rotate: "-3deg" }} />
        {fx >= 0 ? <Mark kind="x" p={clamp(fx / 9)} size={230} style={{ left: 120, top: 130 }} /> : null}
      </div>
      <div style={{ position: "absolute", left: PW - tw, top: 0 }}>
        <Terminal f={200} w={tw} h={PH - 30} compact style={{ left: 0, top: 30, border: fx > 8 ? `3px solid ${C.yellow}` : "2px solid rgba(255,255,255,0.12)" }} />
        <Label text="CODE" color={C.yellow} w={170} seed="lblB" f={fa - 6} style={{ left: 280, top: 0, rotate: "3deg" }} />
        {fx >= 8 ? <Mark kind="check" p={clamp((fx - 8) / 8)} size={150} style={{ left: 300, top: 190 }} /> : null}
      </div>
      <div style={{ position: "absolute", left: PW / 2 - 34, top: 190, width: 68, height: 68, borderRadius: 34, background: C.paperLight, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.serif, fontStyle: "italic", fontSize: 44, color: C.ink, scale: String(easeOutBack((fa - 5) / 8)), boxShadow: "0 8px 16px rgba(0,0,0,0.5)" }}>vs</div>
    </div>
  );
};

/** AI ⟶ MCP ⟶ DaVinci / Premiere Pro / CapCut. Each `f*` = frames since that word. */
export const McpDiagram: React.FC<{ fm: number; fd: number; fp: number; fc: number; fconn: number; frame: number }> = ({ fm, fd, fp, fc, fconn, frame }) => {
  const apps: [string, number, number][] = [
    ["DaVinci", fd, 40],
    ["Premiere Pro", fp, 172],
    ["CapCut", fc, 304],
  ];
  const hub = { x: 440, y: 215 };
  const L = 1000;
  const flow = fconn >= 0;
  return (
    <div style={{ position: "absolute", width: PW, height: PH }}>
      <svg width={PW} height={PH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M 232 ${hub.y} C 290 ${hub.y - 30}, 330 ${hub.y + 30}, ${hub.x - 78} ${hub.y}`} pathLength={L} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeDasharray={flow ? "22 16" : L} strokeDashoffset={flow ? -frame * 5 : L * (1 - clamp(fm / 8))} opacity={fm >= 0 ? 0.9 : 0} />
        {apps.map(([name, f, y]) => (
          <path key={name} d={`M ${hub.x + 78} ${hub.y} C ${hub.x + 150} ${hub.y}, 600 ${y + 46}, 668 ${y + 46}`} pathLength={L} fill="none" stroke={flow ? C.yellow : "#fff"} strokeWidth={6} strokeLinecap="round" strokeDasharray={flow ? "22 16" : L} strokeDashoffset={flow ? -frame * 5 : L * (1 - clamp(f / 7))} opacity={f >= 0 ? 0.95 : 0} />
        ))}
      </svg>
      {/* AI side */}
      <div style={{ position: "absolute", left: 0, top: hub.y - 62, opacity: clamp((fm + 8) / 4), scale: String(easeOutBack((fm + 8) / 8)) }}>
        <Torn w={232} h={124} seed="aiTag" color={C.paperLight} amp={10} step={16}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
            <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 62, letterSpacing: "-0.04em", color: C.ink }}>AI</div>
            <div style={{ fontFamily: F.mono, fontSize: 22, color: C.ink, opacity: 0.7, marginTop: 4 }}>agent</div>
          </div>
        </Torn>
      </div>
      {/* hub */}
      {fm >= 0 ? (
        <div style={{ position: "absolute", left: hub.x - 82, top: hub.y - 82, width: 164, height: 164, borderRadius: 82, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.cond, fontSize: 70, color: C.ink, scale: String(easeOutBack(fm / 8, 2.2) * (flow ? 1 + 0.04 * Math.sin(frame / 2.5) : 1)), boxShadow: `0 0 0 ${flow ? 10 : 0}px rgba(244,194,27,0.25), 0 14px 26px rgba(0,0,0,0.55)`, overflow: "hidden" }}>
          <Grain opacity={0.45} />
          <span style={{ position: "relative", paddingTop: 4 }}>MCP</span>
        </div>
      ) : null}
      {/* editors */}
      {apps.map(([name, f, y], i) =>
        f >= 0 ? (
          <div key={name} style={{ position: "absolute", left: 664, top: y, scale: String(easeOutBack(f / 8, 1.8)), opacity: clamp(f / 2), rotate: `${[-2, 1.5, -1.5][i]}deg`, transformOrigin: "0% 50%" }}>
            <Torn w={330} h={92} seed={`app${i}`} color={[C.paperLight, "#DCD3C2", C.paperLight][i]} amp={9} step={15}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 800, fontSize: 48, letterSpacing: "-0.03em", color: C.ink }}>{name}</div>
            </Torn>
          </div>
        ) : null,
      )}
      {flow ? (
        <div style={{ position: "absolute", left: 300, top: 352, fontFamily: F.hand, fontWeight: 700, fontSize: 62, color: C.yellow, rotate: "-4deg", opacity: clamp(fconn / 4), scale: String(easeOutBack(fconn / 8)) }}>connected!</div>
      ) : null}
    </div>
  );
};
