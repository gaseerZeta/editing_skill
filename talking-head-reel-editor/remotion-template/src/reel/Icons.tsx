import React from "react";
import { C } from "./theme";

type P = { size?: number; color?: string; style?: React.CSSProperties };

export const Scissors: React.FC<P> = ({ size = 120, color = C.ink, style }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
    <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round">
      <circle cx="24" cy="76" r="13" />
      <circle cx="60" cy="82" r="13" />
      <path d="M32 65 L86 10" />
      <path d="M54 70 L38 12" />
    </g>
    <circle cx="46" cy="50" r="3.5" fill={color} />
  </svg>
);

export const Sparkle: React.FC<P> = ({ size = 80, color = C.yellow, style }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
    <path d="M50 2 C54 32 68 46 98 50 C68 54 54 68 50 98 C46 68 32 54 2 50 C32 46 46 32 50 2Z" fill={color} />
  </svg>
);

export const PlayBadge: React.FC<P> = ({ size = 90, color = C.red, style }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
    <rect x="6" y="20" width="88" height="60" rx="16" fill={color} />
    <path d="M42 36 L66 50 L42 64Z" fill="#fff" />
  </svg>
);

export const CaptionBubble: React.FC<P> = ({ size = 110, color = C.ink, style }) => (
  <svg viewBox="0 0 110 80" width={size} height={(size * 80) / 110} style={style}>
    <rect x="3" y="3" width="104" height="60" rx="12" fill={C.yellow} stroke={color} strokeWidth={5} />
    <path d="M26 62 L26 78 L44 62" fill={C.yellow} stroke={color} strokeWidth={5} strokeLinejoin="round" />
    <rect x="18" y="20" width="46" height="8" rx="4" fill={color} />
    <rect x="70" y="20" width="22" height="8" rx="4" fill={color} />
    <rect x="18" y="38" width="28" height="8" rx="4" fill={color} />
    <rect x="52" y="38" width="40" height="8" rx="4" fill={color} />
  </svg>
);

export const Cursor: React.FC<P> = ({ size = 60, color = "#fff", style }) => (
  <svg viewBox="0 0 60 80" width={size} height={(size * 80) / 60} style={style}>
    <path d="M6 4 L6 62 L21 48 L32 74 L43 69 L32 44 L52 44 Z" fill={color} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

export const HandSkeleton: React.FC<P> = ({ size = 110, color = C.ink, style }) => {
  // stylised 21-point hand, like a tracker overlay
  const pts: [number, number][] = [
    [50, 92], [34, 80], [22, 66], [14, 54], [8, 44],
    [36, 50], [32, 32], [30, 20], [28, 10],
    [50, 46], [50, 26], [50, 13], [50, 3],
    [63, 50], [67, 32], [69, 21], [71, 12],
    [74, 58], [82, 46], [86, 38], [90, 30],
  ];
  const bones = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
      {bones.map(([a, b], i) => (
        <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={color} strokeWidth={3} strokeLinecap="round" />
      ))}
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4} fill={C.red} stroke={color} strokeWidth={1.5} />
      ))}
    </svg>
  );
};

export const MusicNote: React.FC<P> = ({ size = 80, color = C.ink, style }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
    <path d="M38 18 L84 8 L84 66" fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M38 18 L38 76" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
    <ellipse cx="26" cy="78" rx="15" ry="11" fill={color} />
    <ellipse cx="72" cy="68" rx="15" ry="11" fill={color} />
  </svg>
);
