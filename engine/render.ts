// Render a scene module to an MP4 (raw RGBA frames piped to ffmpeg), or stills: tsx render.ts <scene> <plateDir> <fallbackDir> <out> [t1,t2,...]
import { createCanvas } from "@napi-rs/canvas";
import { spawn } from "child_process";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { W, H, FPS, setEnv, loadPlates } from "./lib";

const [, , sceneName, plateDir, fbDir, out, stills, envPath] = process.argv;
(async () => {
  const S = await import(`./scenes/${sceneName}`);
  // real plates where downloaded, stand-ins otherwise
  const lib = await import("./lib");
  for (const n of S.PLATES) await loadPlates(existsSync(`${plateDir}/${n}.png`) || existsSync(`${plateDir}/${n}.jpg`) ? plateDir : fbDir, [n]);
  if (envPath) setEnv(JSON.parse(readFileSync(envPath, "utf8")));
  const cv = createCanvas(W, H), g: any = cv.getContext("2d");
  const draw = (t: number) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); S.frame(g, t); };
  if (stills) {
    for (const ts of stills.split(",")) { draw(parseFloat(ts)); writeFileSync(`${out}_${ts}.jpg`, cv.toBuffer("image/jpeg", 85)); }
    return;
  }
  const [r0, r1] = (process.env.RANGE ?? `0,${S.DURATION}`).split(",").map(Number), F0 = Math.round(r0 * FPS), N = Math.round(r1 * FPS); // RANGE=a,b seconds: one chunk
  const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", `${FPS}`, "-i", "-",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", out], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let f = F0; f < N; f++) {
    draw(f / FPS);
    const buf = g.getImageData(0, 0, W, H).data;
    if (!ff.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength))) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 60 === 0) console.log(`frame ${f}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r));
  console.log("done", out, ((Date.now() - t0) / 1000).toFixed(0) + "s");
})();
