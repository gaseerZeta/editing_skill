import React from "react";
import { random } from "remotion";
import { clamp, easeOutBack, easeOutCubic, F } from "./theme";

/* ------------------------------------------------------------------ light in the palm */

/**
 * A ball of light held in the open palm. (x,y) is the tracked palm centre in footage px.
 * `f` = frames since the light switched on, `out` = frames since it started dying (or <0).
 */
export const PalmLight: React.FC<{ x: number; y: number; f: number; out: number; size?: number }> = ({ x, y, f, out, size = 150 }) => {
  if (f < 0) return null;
  const on = easeOutBack(f / 8, 2.2);
  const die = out > 0 ? easeOutCubic(out / 7) : 0;
  const k = Math.max(0, on * (1 - die));
  if (k <= 0.001) return null;
  const pulse = 1 + 0.06 * Math.sin(f / 2.3) + 0.03 * Math.sin(f / 0.9);
  const r = size * 0.5 * k * pulse;
  const flash = clamp(1 - f / 6);
  const rot = f * 1.6;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      {/* light spilling onto the room and the side of the face */}
      <div style={{ position: "absolute", left: x - 900, top: y - 900, width: 1800, height: 1800, background: "radial-gradient(circle, rgba(255,214,130,0.34) 0%, rgba(255,170,70,0.14) 28%, rgba(255,150,40,0) 62%)", mixBlendMode: "screen", opacity: k * (0.85 + 0.15 * Math.sin(f / 1.7)) }} />
      {/* switch-on flash */}
      <div style={{ position: "absolute", left: x - 500, top: y - 500, width: 1000, height: 1000, background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,230,170,0.35) 30%, rgba(255,200,120,0) 65%)", mixBlendMode: "screen", opacity: flash }} />
      {/* rays */}
      <svg style={{ position: "absolute", left: x - 400, top: y - 400, width: 800, height: 800, mixBlendMode: "screen", opacity: 0.75 * k }} viewBox="-400 -400 800 800">
        <defs>
          <radialGradient id="rayfade">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="35%" stopColor="#ffd98a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffb347" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`rotate(${rot})`}>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * 360;
            const len = 190 + 150 * random(`ray${i}`) + 30 * Math.sin(f / 3 + i);
            const w = 5 + 10 * random(`rw${i}`);
            return <polygon key={i} points={`0,${-w} ${len * k},0 0,${w}`} fill="url(#rayfade)" transform={`rotate(${a})`} />;
          })}
        </g>
      </svg>
      {/* halo + core */}
      <div style={{ position: "absolute", left: x - r * 3.2, top: y - r * 3.2, width: r * 6.4, height: r * 6.4, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,236,180,0.95) 0%, rgba(255,196,90,0.55) 22%, rgba(255,150,40,0.18) 48%, rgba(255,140,30,0) 70%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle, #ffffff 0%, #fffbe8 38%, #ffe49a 62%, rgba(255,200,90,0) 100%)", boxShadow: `0 0 ${50 * k}px ${18 * k}px rgba(255,220,140,0.85)` }} />
      {/* horizontal lens streak */}
      <div style={{ position: "absolute", left: x - 420 * k, top: y - 5, width: 840 * k, height: 10, background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,240,200,0.9) 50%, rgba(255,255,255,0) 100%)", mixBlendMode: "screen", filter: "blur(2px)" }} />
      {/* embers drifting up */}
      {Array.from({ length: 16 }).map((_, i) => {
        const life = 26 + 16 * random(`el${i}`);
        const t = ((f + life * random(`eo${i}`)) % life) / life;
        const ang = random(`ea${i}`) * Math.PI * 2;
        const rad = r * (0.6 + 1.9 * t);
        const px = x + Math.cos(ang + t * 1.5) * rad;
        const py = y + Math.sin(ang + t * 1.5) * rad * 0.8 - 90 * t;
        const s = (3 + 5 * random(`es${i}`)) * (1 - t) * k;
        return <div key={i} style={{ position: "absolute", left: px - s, top: py - s, width: s * 2, height: s * 2, borderRadius: "50%", background: "#fff3c4", boxShadow: "0 0 10px 3px rgba(255,200,100,0.9)", opacity: (1 - t) * k }} />;
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ world hologram */

// 48×24 land mask, 7.5° cells, row 0 = 90°N, col 0 = 180°W
const LAND = [
  "................................................",
  "...............#######....#..........##.........",
  "..####.########..####......##..#################",
  "..##############.##..#...#######################",
  "...#...#########.......#.#######..############..",
  ".......##########......#######################..",
  ".......########........###################.##...",
  "........######.........##################.#.....",
  ".........##..#........###########.#####.####....",
  "..........#####......###########.###.###.#......",
  "............#.##......########....#..##.#.......",
  ".............####......#######.......###........",
  ".............#######.....#####.......######.....",
  ".............######......#####..........####....",
  "..............#####......######.........####....",
  "..............####........###..........######...",
  "..............###.........##...........#####....",
  "..............##...........................#..##",
  "..............##................................",
  "..............#.................................",
  "...............#................................",
  ".....###################..######################",
  "################################################",
  "################################################",
];
const DOTS: [number, number][] = [];
LAND.forEach((row, r) => {
  for (let c = 0; c < row.length; c++) {
    if (row[c] === "#") DOTS.push([((90 - (r + 0.5) * 7.5) * Math.PI) / 180, ((-180 + (c + 0.5) * 7.5) * Math.PI) / 180]);
  }
});

const CY = "#5EE6FF";

/**
 * A projected hologram of the Earth floating above the palm.
 * (px,py) = palm point the beam comes from, (cx,cy) = globe centre, R = radius, all footage px.
 */
export const HoloGlobe: React.FC<{ px: number; py: number; cx: number; cy: number; R: number; f: number; out?: number }> = ({ px, py, cx, cy, R, f, out = -1 }) => {
  if (f < 0) return null;
  const boot = easeOutCubic(f / 10);
  const die = out > 0 ? clamp(out / 6) : 0;
  const bob = Math.sin(f / 9) * 7;
  const y0 = cy + bob;
  // flicker: mostly steady, with hard dropouts while booting
  const fl = f < 12 ? (random(`boot${f}`) > 0.35 ? 1 : 0.25) : 0.9 + 0.1 * random(`fl${f}`);
  const alpha = fl * (1 - die);
  const rotY = f * 0.055 + 1.0; // spin
  const tilt = (-18 * Math.PI) / 180;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const proj = (lat: number, lon: number) => {
    const l = lon + rotY;
    let x = Math.cos(lat) * Math.sin(l);
    let y = Math.sin(lat);
    const z = Math.cos(lat) * Math.cos(l);
    // roll the axis a little, like a desk globe
    const xr = x * ct - y * st;
    const yr = x * st + y * ct;
    x = xr;
    y = yr;
    return { x: x * R, y: -y * R, z };
  };
  const glitch = f % 37 < 2 && f > 14 ? 10 : 0;
  const scan = ((f * 7) % (R * 2 + 60)) - 30;
  const sy = boot; // unfolds vertically from a line
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none", opacity: alpha }}>
      {/* cyan spill on the hand and sleeve */}
      <div style={{ position: "absolute", left: cx - 520, top: y0 - 420, width: 1040, height: 1040, background: "radial-gradient(circle, rgba(80,220,255,0.30) 0%, rgba(60,180,255,0.12) 32%, rgba(40,150,255,0) 62%)", mixBlendMode: "screen" }} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible", mixBlendMode: "screen", filter: `drop-shadow(0 0 7px ${CY}) drop-shadow(0 0 22px rgba(60,190,255,0.75))` }}>
        <defs>
          <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={CY} stopOpacity="0.55" />
            <stop offset="100%" stopColor={CY} stopOpacity="0.02" />
          </linearGradient>
          <radialGradient id="body">
            <stop offset="0%" stopColor="#0b3a66" stopOpacity="0.55" />
            <stop offset="80%" stopColor="#0d5c8c" stopOpacity="0.35" />
            <stop offset="100%" stopColor={CY} stopOpacity="0.55" />
          </radialGradient>
          <clipPath id="globeclip">
            <circle cx={cx} cy={y0} r={R * sy + 0.01} />
          </clipPath>
        </defs>
        {/* projector beam from the palm */}
        <polygon points={`${px - 16},${py} ${px + 16},${py} ${cx + R * 0.92},${y0 + R * 0.35} ${cx - R * 0.92},${y0 + R * 0.35}`} fill="url(#beam)" opacity={0.75 * boot} />
        <ellipse cx={px} cy={py} rx={42 * boot} ry={11 * boot} fill="none" stroke={CY} strokeWidth={4} />
        <ellipse cx={px} cy={py} rx={(64 + 6 * Math.sin(f / 4)) * boot} ry={17 * boot} fill="none" stroke={CY} strokeWidth={2} opacity={0.6} />

        <g transform={`translate(${glitch}, 0)`}>
          <g transform={`translate(${cx}, ${y0}) scale(1, ${sy})`}>
            <circle r={R} fill="url(#body)" />
            {/* graticule */}
            {[-60, -30, 0, 30, 60].map((lat) => {
              const rr = R * Math.cos((lat * Math.PI) / 180);
              const yy = -R * Math.sin((lat * Math.PI) / 180);
              return <ellipse key={lat} cx={-yy * st * 0.0} cy={yy * ct} rx={rr} ry={rr * 0.16} fill="none" stroke={CY} strokeWidth={1.6} opacity={0.42} transform={`rotate(${(tilt * 180) / Math.PI})`} />;
            })}
            {Array.from({ length: 6 }).map((_, i) => {
              const a = rotY + (i * Math.PI) / 6;
              return <ellipse key={i} rx={Math.abs(R * Math.sin(a))} ry={R} fill="none" stroke={CY} strokeWidth={1.6} opacity={0.36} transform={`rotate(${(tilt * 180) / Math.PI})`} />;
            })}
            {/* land */}
            {DOTS.map(([lat, lon], i) => {
              const p = proj(lat, lon);
              if (p.z < -0.05) return <circle key={i} cx={p.x} cy={p.y} r={2} fill={CY} opacity={0.13} />;
              const s = 2.4 + 3.4 * p.z;
              return <rect key={i} x={p.x - s} y={p.y - s} width={s * 2} height={s * 2} rx={1.5} fill={p.z > 0.55 ? "#D8FBFF" : CY} opacity={0.5 + 0.5 * p.z} />;
            })}
            <circle r={R} fill="none" stroke={CY} strokeWidth={4} />
            <circle r={R + 9} fill="none" stroke={CY} strokeWidth={1.4} opacity={0.5} strokeDasharray="3 9" transform={`rotate(${f * 1.2})`} />
          </g>
          {/* orbit rings */}
          <ellipse cx={cx} cy={y0} rx={R * 1.42 * boot} ry={R * 0.34 * boot} fill="none" stroke={CY} strokeWidth={3} opacity={0.75} transform={`rotate(-14 ${cx} ${y0})`} strokeDasharray={`${R * 2.4} ${R * 0.5}`} strokeDashoffset={-f * 9} />
          <ellipse cx={cx} cy={y0} rx={R * 1.22 * boot} ry={R * 0.2 * boot} fill="none" stroke="#B9F6FF" strokeWidth={1.6} opacity={0.6} transform={`rotate(12 ${cx} ${y0})`} />
          {/* satellite */}
          {(() => {
            const a = f * 0.11;
            const sx = cx + Math.cos(a) * R * 1.42 * boot;
            const syy = y0 + Math.sin(a) * R * 0.34 * boot;
            const c14 = Math.cos((-14 * Math.PI) / 180), s14 = Math.sin((-14 * Math.PI) / 180);
            const dx = sx - cx, dy = syy - y0;
            return <circle cx={cx + dx * c14 - dy * s14} cy={y0 + dx * s14 + dy * c14} r={7} fill="#fff" />;
          })()}
          {/* scanline sweep + raster */}
          <g clipPath="url(#globeclip)">
            <rect x={cx - R} y={y0 - R + scan} width={R * 2} height={10} fill="#E9FDFF" opacity={0.55} />
            {Array.from({ length: Math.ceil((R * 2) / 7) }).map((_, i) => (
              <rect key={i} x={cx - R} y={y0 - R + i * 7} width={R * 2} height={2} fill="#001018" opacity={0.35} />
            ))}
          </g>
        </g>
        {/* rising motes in the beam */}
        {Array.from({ length: 10 }).map((_, i) => {
          const life = 22 + 14 * random(`ml${i}`);
          const t = ((f + life * random(`mo${i}`)) % life) / life;
          const mx = px + (random(`mx${i}`) - 0.5) * (30 + R * 1.4 * t);
          const my = py + (y0 + R * 0.4 - py) * t;
          return <circle key={i} cx={mx} cy={my} r={2.6 * (1 - t) + 0.8} fill="#D8FBFF" opacity={(1 - t) * boot} />;
        })}
      </svg>
      {/* HUD tag */}
      <div style={{ position: "absolute", left: cx - R * 0.95, top: y0 - R - 92, fontFamily: F.mono, fontSize: 22, color: CY, letterSpacing: "0.12em", textShadow: `0 0 10px ${CY}`, opacity: clamp((f - 10) / 6), whiteSpace: "nowrap", mixBlendMode: "screen" }}>
        <div style={{ borderLeft: `3px solid ${CY}`, paddingLeft: 10, lineHeight: 1.25 }}>
          HOLO · EARTH
          <br />
          <span style={{ opacity: 0.75 }}>palm-tracked</span>
        </div>
      </div>
    </div>
  );
};
