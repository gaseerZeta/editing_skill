// Anime-style kit for talking-head reels. One file, no project data: every component takes what it needs as props.
// Conventions: 1080x1920, 30 fps. (x, y) is the CENTRE of an element. `f` = frames since it appeared, `out` = frames since it started leaving.
import React from "react";
import { Img, continueRender, delayRender, random, staticFile } from "remotion";

/* ---------------------------------------------------------------- look */
export const C = {
  yellow: "#F4C21B", teal: "#59CDC6", tealDark: "#2F7F7C", red: "#E2472C", coral: "#FF8A6B",
  ink: "#151515", paper: "#F6F3EA", line: "#63E6FF", glass: "rgba(8,15,18,0.80)",
};
// "Script" is an optional fallback face for non-Latin captions, see loadFonts.
export const F = {
  cond: "'Anton', 'Script', sans-serif", // big words
  serif: "'Instrument Serif', 'Script', serif", // lead-in lines, always italic
  display: "'Inter Tight', 'Script', sans-serif", // captions, tags
  hand: "'Caveat', 'Script', cursive", // handwritten notes
  mono: "'Courier Prime', 'Script', monospace", // code, file names, labels
};
const FACES: [string, string, FontFaceDescriptors][] = [
  ["Anton", "fonts/Anton-Regular.ttf", {}],
  ["Instrument Serif", "fonts/InstrumentSerif-Italic.ttf", { style: "italic" }],
  ["Inter Tight", "fonts/InterTight.ttf", { weight: "100 900" }],
  ["Caveat", "fonts/Caveat.ttf", { weight: "400 700" }],
  ["Courier Prime", "fonts/CourierPrime-Regular.ttf", {}],
];
let started = false;
/** Call once at module level. `script`: a font in public/ for captions outside Latin, e.g. "fonts/AnekMalayalam.ttf". */
export const loadFonts = (script?: string) => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("fonts");
  const faces = script ? [...FACES, ["Script", script, { weight: "100 900" }] as (typeof FACES)[number]] : FACES;
  Promise.all(
    faces.map(([family, file, desc]) =>
      new FontFace(family, `url(${staticFile(file)})`, desc).load().then((x) => document.fonts.add(x)).catch(() => console.error(`font missing: public/${file}`)),
    ),
  ).finally(() => continueRender(handle));
};

/* ---------------------------------------------------------------- motion */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t: number) => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOutBack = (t: number, s = 1.6) => { const x = clamp(t) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
export const live = (f: number, a: number, b: number) => f >= a && f < b;
/** Every cut lands on a slightly different framing, then drifts in. `wide`: keep 1.0, for shots with graphics tied to the hands. */
export const cutZoom = (frame: number, cuts: number[], wide = false) => {
  if (wide) return 1;
  const at = cuts.filter((c) => c <= frame);
  return [1, 1.05, 1.015, 1.07][at.length % 4] + Math.min(0.03, (frame - (at[at.length - 1] ?? 0)) * 0.00016);
};
/** Path of something thrown from a hand (x0, y0) to its slot: arcs up and swings wide, so it does not cross the face. */
export const thrown = (f: number, dur: number, x0: number, y0: number, x1: number, y1: number, arc = 140, swing = 170) => {
  const p = easeOutCubic(f / dur), side = (x0 + x1) / 2 < 545 ? -1 : 1;
  return { x: lerp(x0, x1, p) + side * Math.sin(Math.PI * p) * swing, y: lerp(y0, y1, p) - Math.sin(Math.PI * p) * arc, p };
};

export const Full: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }}>{children}</div>;
export const Svg: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible", ...style }}>{children}</svg>
);

/* ---------------------------------------------------------------- layers */
/** Settles the top of the shot darker so type reads on it. Ends above the face. */
export const TopShade: React.FC<{ h?: number; o?: number }> = ({ h = 640, o = 0.62 }) => <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: h, background: `linear-gradient(180deg, rgba(4,8,11,${o}) 0%, rgba(4,8,11,${o * 0.68}) 62%, rgba(4,8,11,0) 100%)` }} />;
/** The speaker, cut out of the same frame. Whatever is drawn before it passes behind the head; whatever is drawn after passes in front. */
export const HeadLayer: React.FC<{ frame: number; src: (frame: number) => string; opacity?: number }> = ({ frame, src, opacity = 1 }) => <Img src={staticFile(src(frame))} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity }} />;

/* ---------------------------------------------------------------- surfaces */
/** Dark glass panel: unfolds from a bright line, corner brackets, optional window header. */
export const Glass: React.FC<{ x: number; y: number; w: number; h: number; f: number; out?: number; rotate?: number; accent?: string; scale?: number; title?: React.ReactNode; children?: React.ReactNode; bg?: string }> = ({ x, y, w, h, f, out = -1, rotate = 0, accent = C.line, scale = 1, title, children, bg = C.glass }) => {
  if (f < 0) return null;
  const a = easeOutCubic(f / 5), b = easeOutBack((f - 2) / 9, 1.1);
  const d = out > 0 ? easeOutCubic(out / 7) : 0;
  const o = a * (1 - d);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `rotate(${rotate}deg) scale(${scale * (0.7 + 0.3 * a) * (1 - 0.12 * d)}, ${scale * Math.max(0.02, b) * (1 - 0.5 * d)})` }}>
      <div style={{ position: "absolute", inset: 0, background: bg, borderRadius: 18, border: `2px solid ${accent}88`, boxShadow: `0 24px 50px rgba(0,0,0,0.5), 0 0 34px ${accent}33, inset 0 0 40px ${accent}18`, overflow: "hidden" }}>
        {title !== undefined ? (
          <div style={{ height: 46, boxSizing: 'border-box', borderBottom: `1.5px solid ${accent}44`, display: "flex", alignItems: "center", padding: "0 18px", gap: 9, fontFamily: F.mono, fontSize: 29, color: "#CFEFF2", background: `${accent}14` }}>
            <i style={{ width: 11, height: 11, borderRadius: 9, background: C.red }} /><i style={{ width: 11, height: 11, borderRadius: 9, background: C.yellow }} /><i style={{ width: 11, height: 11, borderRadius: 9, background: C.teal, marginRight: 8 }} />
            {title}
          </div>
        ) : null}
        {children}
      </div>
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j], n) => (
        <div key={n} style={{ position: "absolute", [i ? "right" : "left"]: -7, [j ? "bottom" : "top"]: -7, width: 26, height: 26, [i ? "borderRight" : "borderLeft"]: `4px solid ${accent}`, [j ? "borderBottom" : "borderTop"]: `4px solid ${accent}` } as React.CSSProperties} />
      ))}
    </div>
  );
};

/** Icon + name on paper white. `icon`: any node about 70 px square; left out, the first letter is used. */
export const Tag: React.FC<{ x: number; y: number; name: string; icon?: React.ReactNode; sub?: string; f: number; out?: number; s?: number; rotate?: number; accent?: string }> = ({ x, y, name, icon, sub, f, out = -1, s = 1, rotate = 0, accent = C.line }) => {
  if (f < 0) return null;
  const p = easeOutBack(f / 9, 2), d = out > 0 ? easeOutCubic(out / 7) : 0;
  if (d >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${s * (0.3 + 0.7 * p) * (1 - 0.3 * d)})`, opacity: clamp(f / 2) * (1 - d), display: "flex", alignItems: "center", gap: 16, padding: "13px 26px 13px 14px", background: C.paper, borderRadius: 22, boxShadow: `0 18px 34px rgba(0,0,0,0.5), 0 0 30px ${accent}55`, whiteSpace: "nowrap" }}>
      {icon ?? <div style={{ width: 70, height: 70, borderRadius: 17, background: C.ink, color: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.cond, fontSize: 42 }}>{name[0]}</div>}
      <div>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 43, letterSpacing: "-0.035em", lineHeight: 1, color: C.ink }}>{name}</div>
        {sub ? <div style={{ fontFamily: F.mono, fontSize: 23, color: "#4b4a44", marginTop: 5, lineHeight: 1 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Solid word badge, the thing a hand can grab, drag and drop. Drive x, y and s from the tracked hand. */
export const Badge: React.FC<{ x: number; y: number; text: string; bg: string; s: number; rot?: number; glow?: number; o?: number }> = ({ x, y, text, bg, s, rot = 0, glow = 0, o = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: o, background: bg, borderRadius: 26, padding: "8px 46px 12px", boxShadow: `0 26px 46px rgba(0,0,0,0.55), 0 0 ${40 + 50 * glow}px ${bg}${glow > 0.4 ? "cc" : "77"}`, textAlign: "center" }}>
    <div style={{ position: "absolute", inset: 8, border: `3px solid ${C.ink}33`, borderRadius: 19 }} />
    <div style={{ fontFamily: F.cond, fontSize: 150, lineHeight: 1.14, color: C.ink, whiteSpace: "nowrap" }}>{text}</div>
  </div>
);

/* ---------------------------------------------------------------- type */
/** Big word on a rough painted block. */
export const Slab: React.FC<{ x: number; y: number; text: string; size: number; f: number; out?: number; color?: string; bg?: string; rotate?: number }> = ({ x, y, text, size, f, out = -1, color = C.ink, bg = C.yellow, rotate = -2 }) => {
  if (f < 0) return null;
  const p = easeOutBack(f / 8, 1.8), wipe = easeOutCubic((f + 1) / 7), d = out > 0 ? easeOutCubic(out / 7) : 0;
  if (d >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${(0.82 + 0.18 * p) * (1 - 0.1 * d)})`, opacity: 1 - d, whiteSpace: "nowrap" }}>
      <div style={{ position: "absolute", left: -size * 0.16, right: -size * 0.16, top: size * 0.02, height: size * 0.62, background: bg, clipPath: `polygon(0 9%, ${wipe * 100}% 0, ${wipe * 99}% 92%, 1% 100%)` }} />
      <div style={{ position: "absolute", left: -size * 0.1, right: -size * 0.2, bottom: -size * 0.02, height: size * 0.6, background: bg, clipPath: `polygon(0 4%, ${wipe * 100}% 9%, ${wipe * 98}% 100%, 2% 93%)` }} />
      <div style={{ position: "relative", fontFamily: F.cond, fontSize: size, lineHeight: 1.12, color, letterSpacing: "0.004em", opacity: clamp(f / 2) }}>{text}</div>
    </div>
  );
};
/** Quiet italic lead-in above a Slab. */
export const Serif: React.FC<{ x: number; y: number; text: string; size: number; f: number; out?: number; color?: string; rotate?: number }> = ({ x, y, text, size, f, out = -1, color = "#fff", rotate = 0 }) => {
  if (f < 0) return null;
  const d = out > 0 ? easeOutCubic(out / 6) : 0;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) translateY(${(1 - easeOutCubic(f / 8)) * 26}px)`, opacity: clamp(f / 5) * (1 - d), fontFamily: F.serif, fontStyle: "italic", fontSize: size, color, whiteSpace: "nowrap", lineHeight: 1, textShadow: "0 3px 16px rgba(0,0,0,0.6)" }}>{text}</div>;
};
/** Handwritten aside that writes itself on. */
export const Note: React.FC<{ x: number; y: number; text: string; size?: number; f: number; out?: number; color?: string; rotate?: number }> = ({ x, y, text, size = 58, f, out = -1, color = C.yellow, rotate = -4 }) => {
  if (f < 0) return null;
  const p = easeOutCubic(f / 12);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg)`, opacity: out > 0 ? 1 - clamp(out / 6) : 1, fontFamily: F.hand, fontWeight: 700, fontSize: size, color, whiteSpace: "nowrap", lineHeight: 1.1, padding: "0 10px", clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`, textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>{text}</div>;
};

/* ---------------------------------------------------------------- anime accents */
const STAR = "M0 -1 C0.09 -0.3 0.3 -0.09 1 0 C0.3 0.09 0.09 0.3 0 1 C-0.09 0.3 -0.3 0.09 -1 0 C-0.3 -0.09 -0.09 -0.3 0 -1Z";
const INKS = [C.yellow, C.paper, C.teal, C.yellow, C.coral];
/** Sparkle pop: four-point stars and paper shards drift out, turn and shrink away. */
export const Burst: React.FC<{ f: number; x: number; y: number; r?: number; n?: number }> = ({ f, x, y, r = 110, n = 12 }) => {
  if (f < 0 || f > 24) return null;
  return (
    <Svg>
      {Array.from({ length: n }).map((_, i) => {
        const k = random(`s${i}${Math.round(x)}`), t = clamp((f - k * 3) / (15 + 6 * k)), e = easeOutCubic(t);
        if (t <= 0 || t >= 1) return null;
        const a = (i / n) * 6.283 + k * 0.7, d = r * (0.35 + 0.95 * e) * (0.75 + 0.5 * random(`d${i}`));
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + 46 * t * t;
        const size = Math.sin(Math.PI * Math.min(1, t * 1.02) ** 0.6) * (i % 3 ? 17 : 34) * (0.8 + r / 600);
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${(k - 0.5) * 120 * t + (i % 3 ? a * 57 : 0)}) scale(${Math.max(0, size)})`}>
            {i % 3 === 1 ? <rect x={-0.28} y={-0.75} width={0.56} height={1.5} rx={0.12} fill={INKS[i % 5]} /> : <path d={STAR} fill={INKS[i % 5]} />}
          </g>
        );
      })}
    </Svg>
  );
};

/** Manga focus lines: ink-sharp wedges from the frame edge toward (x,y); swell in, ease out. */
export const SpeedLines: React.FC<{ f: number; dur?: number; x?: number; y?: number; color?: string; inner?: number; o?: number }> = ({ f, dur = 18, x = 540, y = 960, color = "#FFFDF4", inner = 620, o = 0.8 }) => {
  if (f < 0 || f >= dur) return null;
  const u = f / dur, k = Math.sin(Math.PI * Math.min(1, u * 1.0) ** 0.55), N = 84, seed = Math.floor(f / 3);
  return (
    <Svg style={{ opacity: o * k }}>
      {Array.from({ length: N }).map((_, i) => {
        const q = random(`l${i}${seed}`), a = ((i + q * 0.8) / N) * 6.283, w = (0.008 + 0.024 * random(`w${i}${seed}`)) * k, r0 = inner + 420 * random(`r${i}${seed}`) + 260 * u, R = 1700;
        const ry = 1.35; // taller than wide, follows the 9:16 frame
        return <path key={i} d={`M ${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0 * ry} L ${x + Math.cos(a - w) * R} ${y + Math.sin(a - w) * R * ry} L ${x + Math.cos(a + w) * R} ${y + Math.sin(a + w) * R * ry} Z`} fill={color} />;
      })}
    </Svg>
  );
};

/** Brush-stroke wipe. `f` = frame - cut; fully covers the frame around f = 0. */
export const BrushWipe: React.FC<{ f: number; id: string; a?: string; b?: string; dir?: 1 | -1; tilt?: number }> = ({ f, id, a = C.yellow, b = C.ink, dir = 1, tilt = -13 }) => {
  const T = (f + 9) / 19; // runs f = -9 .. 10
  if (T < 0 || T > 1) return null;
  const N = 22, H = 2700 / N, W = 1900;
  const band = (col: string, lag: number, key: string) =>
    Array.from({ length: N }).map((_, i) => {
      const j = random(`${id}${key}${i}`), j2 = random(`${id}${key}b${i}`), wave = Math.sin((i / N) * 5 + (key === "a" ? 0 : 1.1)) * 0.035;
      const head = easeInOutCubic((T - lag - wave - j * 0.05) / 0.42), tail = easeInOutCubic((T - 0.41 - lag * 0.6 - wave - j2 * 0.07) / 0.42);
      if (head <= 0 || tail >= 1) return null;
      const x0 = -W / 2 + tail * W * 1.04 - (tail > 0 ? 0 : 40), x1 = -W / 2 + head * W * 1.04, y = -1350 + i * H, h = H + 14, n1 = 60 + 190 * j, n2 = 50 + 170 * j2;
      // ragged, dry-brush ends
      return <path key={key + i} fill={col} d={`M ${x0 - n2 * 0.4} ${y} L ${x1 - n1 * 0.5} ${y} L ${x1 + n1 * 0.2} ${y + h * 0.22} L ${x1 - n1 * 0.35} ${y + h * 0.36} L ${x1 + n1} ${y + h * 0.58} L ${x1 - n1 * 0.2} ${y + h * 0.8} L ${x1 + n1 * 0.3} ${y + h} L ${x0 + n2 * 0.2} ${y + h} L ${x0 - n2 * 0.5} ${y + h * 0.74} L ${x0 + n2 * 0.5} ${y + h * 0.5} L ${x0 - n2 * 0.3} ${y + h * 0.28} Z`} />;
    });
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
      <defs>
        <pattern id={`ht${id}`} width={34} height={34} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx={17} cy={17} r={9.5} fill={b === C.ink ? "#ffffff" : C.ink} opacity={0.13} /></pattern>
        <clipPath id={`cp${id}`}>{band(b, 0.07, "b")}</clipPath>
      </defs>
      <g transform={`translate(540 960) rotate(${tilt}) scale(${dir} 1)`}>
        {band(a, 0, "a")}
        {band(b, 0.07, "b")}
        <g clipPath={`url(#cp${id})`}><rect x={-1000} y={-1400} width={2000} height={2800} fill={`url(#ht${id})`} /></g>
        {Array.from({ length: 26 }).map((_, i) => { const q = random(`${id}sp${i}`), h = easeInOutCubic((T - q * 0.08) / 0.42), t = clamp((T - 0.1) / 0.8); return t > 0 && t < 1 ? <circle key={i} cx={-W / 2 + h * W * 1.04 + 130 + 190 * random(`${id}sx${i}`)} cy={-1000 + 2000 * random(`${id}sy${i}`)} r={(5 + 20 * q) * Math.sin(Math.PI * t)} fill={i % 3 ? a : b} /> : null; })}
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------- captions */
export type Caption = { start: number; end: number; text: string };
/** Word-by-word captions. Wrap the key words in *stars* to make them yellow. Long lines split into two balanced ones. */
export const Captions: React.FC<{ frame: number; items: Caption[]; y?: number }> = ({ frame, items, y = 1492 }) => {
  const c = items.find((q) => frame >= q.start && frame < q.end);
  if (!c) return null;
  const words: { t: string; hot: boolean }[] = [];
  c.text.split(/(\*[^*]+\*)/g).filter(Boolean).forEach((p) => {
    const hot = p.startsWith("*");
    (hot ? p.slice(1, -1) : p).trim().split(/\s+/).filter(Boolean).forEach((t) => { if (words.length && /^[,.?!]+$/.test(t)) words[words.length - 1].t += t; else words.push({ t, hot }); });
  });
  // two balanced lines when it will not fit on one
  const len = (w: typeof words) => w.reduce((n, q) => n + q.t.length + 1, 0);
  let br = -1;
  if (len(words) > 27) { let best = 1e9; for (let i = 1; i < words.length; i++) { const d = Math.abs(len(words.slice(0, i)) - len(words.slice(i))); if (d < best) { best = d; br = i; } } }
  const age = frame - c.start, step = Math.min(3, ((c.end - c.start) * 0.42) / words.length);
  return (
    <div style={{ position: "absolute", left: 80, width: 920, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 17, rowGap: 2, fontFamily: F.display, fontSize: 64, lineHeight: 1.16, letterSpacing: "-0.025em" }}>
      {words.map((w, i) => {
        const p = easeOutBack((age + 1 - i * step) / 5, 1.8);
        return <React.Fragment key={i}>{i === br ? <i style={{ width: "100%", height: 0 }} /> : null}<span style={{ color: w.hot ? C.yellow : "#fff", fontWeight: w.hot ? 800 : 700, opacity: clamp((age + 1.5 - i * step) / 2), transform: `translateY(${(1 - p) * 18}px) scale(${0.86 + 0.14 * p})`, textShadow: "0 0 3px rgba(0,0,0,0.95), 0 3px 12px rgba(0,0,0,0.9), 0 0 30px rgba(0,0,0,0.55)" }}>{w.t}</span></React.Fragment>;
      })}
    </div>
  );
};
