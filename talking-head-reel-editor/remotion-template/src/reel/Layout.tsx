import { H, W, easeInOutCubic } from "./theme";

export type Rect = { x: number; y: number; w: number; h: number; r: number };

export const FULL: Rect = { x: 0, y: 0, w: W, h: H, r: 0 };
/** Main “edited” card of the split layout (9:16, right side, in front). */
export const CARD: Rect = { x: 388, y: 168, w: 652, h: 1159, r: 38 };
/** Raw camera card (left, tucked behind the main card). */
export const RAW: Rect = { x: 40, y: 430, w: 400, h: 711, r: 30 };
/** Centre-stage card used right after the hook, before the raw card slides out. */
export const CENTER: Rect = { x: 250, y: 330, w: 700, h: 1244, r: 40 };

export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
  r: a.r + (b.r - a.r) * t,
});

export type LayoutKey = { at: number; rect: Rect; dur?: number };

/** Rect of the main card at `frame`, easing between keyframes over `dur` frames ending at `at`+`dur`. */
export const rectAt = (frame: number, keys: LayoutKey[]): Rect => {
  let cur = keys[0].rect;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const dur = k.dur ?? 14;
    if (frame < k.at) break;
    const t = easeInOutCubic((frame - k.at) / dur);
    cur = lerpRect(keys[i - 1].rect, k.rect, t);
  }
  return cur;
};

/** How far the layout is from full-frame: 0 = full, 1 = any card state. */
export const cardness = (r: Rect) => Math.min(1, (W - r.w) / (W - CENTER.w));
