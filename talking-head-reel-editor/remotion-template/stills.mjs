// Render a set of frames of the Reel composition with one bundle (for look checks).
// usage: node stills.mjs 15 60 110 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const frames = process.argv.slice(2).map(Number);
const out = path.resolve("out/stills");
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "Reel" });
for (const frame of frames) {
  await renderStill({ composition, serveUrl, frame, output: path.join(out, `f${String(frame).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 88 });
  console.log("rendered", frame);
}
