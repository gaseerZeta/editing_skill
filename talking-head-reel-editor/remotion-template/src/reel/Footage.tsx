import React from "react";
import { Video } from "@remotion/media";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { H, W } from "./theme";

export type Cam = { zoom: number; cx: number; cy: number };

/** CSS that shows the 1080×1920 source so point (cx,cy) sits at the centre of a w×h box at `zoom`. */
const camStyle = (w: number, h: number, cam: Cam): React.CSSProperties => {
  const base = Math.max(w / W, h / H);
  const s = base * cam.zoom;
  // clamp so the footage always covers the box
  const tx = Math.min(0, Math.max(w - W * s, w / 2 - cam.cx * s));
  const ty = Math.min(0, Math.max(h - H * s, h / 2 - cam.cy * s));
  return { position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` };
};

/** The cut footage, muted (voice is mixed separately), framed by `cam` inside a w×h box. */
export const Footage: React.FC<{ w: number; h: number; cam: Cam; style?: React.CSSProperties }> = ({ w, h, cam, style }) => (
  <div style={{ position: "absolute", width: w, height: h, overflow: "hidden", ...style }}>
    <div style={camStyle(w, h, cam)}>
      <Video src={staticFile("cut.mp4")} muted style={{ width: W, height: H, display: "block" }} />
    </div>
  </div>
);

const pad = (n: number) => String(n).padStart(5, "0");

/**
 * The matted speaker (MediaPipe matte → RGBA WebP per frame), same framing rules as <Footage>.
 * Only exists for the frame ranges listed in cutoutRanges; render it only inside those.
 */
export const Cutout: React.FC<{ w: number; h: number; cam: Cam; style?: React.CSSProperties; shadow?: boolean; offset?: number }> = ({ w, h, cam, style, shadow = true, offset = 0 }) => {
  // matte frames are numbered from the start of line 1; `offset` = where line 1 sits in the cut
  const frame = Math.max(0, useCurrentFrame() - offset);
  return (
    <div style={{ position: "absolute", width: w, height: h, overflow: "hidden", ...style }}>
      <div style={{ ...camStyle(w, h, cam), filter: shadow ? "drop-shadow(0 18px 26px rgba(0,0,0,0.33))" : undefined }}>
        <Img src={staticFile(`cut/cut_${pad(frame)}.webp`)} style={{ width: W, height: H, display: "block" }} />
      </div>
    </div>
  );
};
