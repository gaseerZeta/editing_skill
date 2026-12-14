import { continueRender, delayRender, staticFile } from "remotion";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
  paper: "#ECE7DA",
  paperLight: "#F6F3EA",
  paperWarm: "#E2DACA",
  kraft: "#C9B79A",
  grid: "rgba(60,58,50,0.13)",
  ink: "#151515",
  yellow: "#F4C21B",
  teal: "#3E9E9A",
  tealDark: "#2F7F7C",
  red: "#E2472C",
  black: "#070708",
  white: "#FFFFFF",
};

// Latin faces fall through to Anek Malayalam for Malayalam glyphs.
export const F = {
  display: "'Inter Tight', 'Anek Malayalam', sans-serif",
  mal: "'Anek Malayalam', 'Inter Tight', sans-serif",
  serif: "'Instrument Serif', 'Anek Malayalam', serif",
  cond: "'Anton', 'Anek Malayalam', sans-serif",
  bebas: "'Bebas Neue', 'Anek Malayalam', sans-serif",
  hand: "'Caveat', 'Anek Malayalam', cursive",
  mono: "'Courier Prime', 'Anek Malayalam', monospace",
};

const FACES: [string, string, FontFaceDescriptors][] = [
  ["Inter Tight", "fonts/InterTight.ttf", { weight: "100 900", style: "normal" }],
  ["Inter Tight", "fonts/InterTight-Italic.ttf", { weight: "100 900", style: "italic" }],
  ["Anek Malayalam", "fonts/AnekMalayalam.ttf", { weight: "100 800", stretch: "75% 125%" }],
  ["Instrument Serif", "fonts/InstrumentSerif-Regular.ttf", { style: "normal" }],
  ["Instrument Serif", "fonts/InstrumentSerif-Italic.ttf", { style: "italic" }],
  ["Anton", "fonts/Anton-Regular.ttf", { weight: "100 900" }],
  ["Bebas Neue", "fonts/BebasNeue-Regular.ttf", { weight: "100 900" }],
  ["Caveat", "fonts/Caveat.ttf", { weight: "400 700" }],
  ["Courier Prime", "fonts/CourierPrime-Regular.ttf", {}],
];

let started = false;
export const loadFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("fonts");
  Promise.all(
    FACES.map(([family, file, desc]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, desc);
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error("font load failed", e);
      continueRender(handle);
    });
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t: number, s = 1.6) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
/** 0→1 progress of `frame` across [start, start+dur]. */
export const prog = (frame: number, start: number, dur: number) => clamp((frame - start) / dur);
