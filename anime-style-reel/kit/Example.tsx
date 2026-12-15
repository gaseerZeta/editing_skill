// Worked example: the layer order, and each part of the look once. Replace the stand-in room and the placeholder words with your own.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Badge, BrushWipe, Burst, C, Caption, Captions, F, Full, Glass, Note, Serif, Slab, SpeedLines, Tag, TopShade, cutZoom, easeInOutCubic, easeOutBack, lerp, live, loadFonts } from "./AnimeKit";

loadFonts();
export const EXAMPLE_FRAMES = 300;

// In a real edit these come from the cut list and the word timings, in frames of the finished cut.
const CUTS = [70, 150, 230];
const CUE = { panel: 78, tag: 96, badge: 158, up: 190, end: 238 };
const CAPTIONS: Caption[] = [
  { start: 4, end: 66, text: "Say the *promise* first" },
  { start: 76, end: 148, text: "Show each thing when its *name is spoken*" },
  { start: 154, end: 228, text: "Big words *land in front*" },
];

/** Stand-in for the footage. Real edit: <Video src={staticFile("cut.mp4")} muted /> from @remotion/media. */
const Room = () => <Full style={{ background: "linear-gradient(180deg, #3b4347, #8c8371)" }} />;
/** Stand-in for the speaker. Real edit: <HeadLayer frame={frame} src={(f) => `cut/cut_${String(f).padStart(5, "0")}.webp`} /> */
const Speaker = () => (
  <Full>
    <div style={{ position: "absolute", left: 400, top: 620, width: 280, height: 370, borderRadius: "48%", background: "#b98a68" }} />
    <div style={{ position: "absolute", left: 180, top: 980, width: 720, height: 1000, borderRadius: "220px 220px 0 0", background: "#2b2f33" }} />
  </Full>
);

export const AnimeExample: React.FC = () => {
  const frame = useCurrentFrame();
  const z = cutZoom(frame, CUTS, live(frame, CUTS[1], CUTS[2]));
  const up = easeInOutCubic((frame - CUE.up) / 13), pop = easeOutBack((frame - CUE.badge) / 9, 2);
  return (
    <AbsoluteFill style={{ background: "#050708", overflow: "hidden" }}>
      <Full style={{ transform: `scale(${z})`, transformOrigin: "540px 900px" }}>
        <Room />
        <TopShade />

        {/* 1. text and panels above the head: BEHIND the speaker */}
        {frame < CUTS[0] ? (
          <>
            <Serif x={540} y={210} text="the lead-in" size={110} f={frame + 8} />
            <Slab x={540} y={400} text="BIG HOOK" size={250} f={frame + 8} />
          </>
        ) : null}
        <Glass x={540} y={350} w={860} h={330} f={frame - CUE.panel} out={frame - (CUTS[1] - 7)} title="panel.txt">
          <div style={{ padding: 34, fontFamily: F.mono, fontSize: 44, color: "#fff" }}>one idea per panel</div>
        </Glass>
        <Tag x={830} y={590} name="Name" sub="what it does" f={frame - CUE.tag} out={frame - (CUTS[1] - 7)} rotate={3} />
        <Note x={215} y={610} text="short aside" size={78} f={frame - CUE.tag - 8} out={frame - (CUTS[1] - 7)} />

        <Speaker />

        {/* 2. everything that moves through the shot: IN FRONT of the speaker */}
        {live(frame, CUE.badge, CUTS[2]) ? <Badge x={540} y={lerp(1230, 330, up)} text="WORD" bg={C.teal} s={pop * lerp(1.85, 1, up)} /> : null}
        <Burst f={frame - CUE.badge} x={540} y={1230} r={430} n={20} />
        <SpeedLines f={frame - CUE.badge - 4} y={1050} inner={470} />
        <Slab x={540} y={1120} text="FOLLOW" size={290} f={frame - CUE.end} rotate={-3} />
        <Serif x={550} y={1360} text="for more" size={196} f={frame - CUE.end - 7} rotate={-3} />

        {/* 3. paint covers the cut between chapters, not every cut */}
        <BrushWipe f={frame - CUTS[1]} id="w1" a={C.yellow} b={C.tealDark} />
        <BrushWipe f={frame - CUTS[2]} id="w2" a={C.paper} b={C.red} dir={-1} tilt={12} />
      </Full>

      {/* 4. captions, always on top */}
      <Captions frame={frame} items={CAPTIONS} />
    </AbsoluteFill>
  );
};
