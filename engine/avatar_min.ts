// Minimal, serious avatars for Too Far: the 2 is the hero and its foot runs past the limit.  npx tsx avatar_min.ts <outDir>
import { createCanvas } from "@napi-rs/canvas";
import { readFileSync, writeFileSync } from "fs";
type G = any; type P = [number, number]; type Shape = P[][];
const F: any = JSON.parse(readFileSync(new URL("./fonts/2far_serious.json", import.meta.url), "utf8")), OUT = "#0f0f0f", S = 2;
const TOP = Math.min(...F["2"].c[0].map((p: P) => p[1])), X1 = Math.max(...F["2"].c[0].map((p: P) => p[0])), X0 = Math.min(...F["2"].c[0].map((p: P) => p[0]));
/** the 2, H px tall, left edge at x, standing on y; its foot can be pulled out to x = foot */
const two = (x: number, y: number, H: number, foot?: number): Shape => { const k = H / -TOP; return F["2"].c.map((q: P[]) => q.map(([a, b]) => [foot && a > X1 - 0.012 && b > -0.2 ? foot : x + (a - X0) * k, y + b * k] as P)); };
const word = (x: number, y: number, cap: number, track: number): Shape[] => { const k = cap / 0.7275; let u = x; return [..."FAR"].map((c) => { const L: Shape = F[c].c.map((q: P[]) => q.map(([a, b]) => [u + a * k, y + b * k] as P)); u += F[c].adv * k + track; return L; }); };
const path = (g: G, L: Shape) => { g.beginPath(); for (const q of L) { q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } };
const fill = (g: G, L: Shape, c: any) => { path(g, L); g.fillStyle = c; g.fill(); };
const circ = (g: G, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); };
const lg = (g: G, a: P, b: P, s: [number, string][]) => { const q = g.createLinearGradient(...a, ...b); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const rg = (g: G, x: number, y: number, r: number, s: [number, string][]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const blur = (g: G, px: number, a: number, f: () => void) => { g.save(); g.filter = `blur(${px * S}px)`; g.globalAlpha = a; f(); g.restore(); };
/** thin light along the top-left edges, thin dark along the bottom-right ones */
const rim = (g: G, L: Shape, hi: string, lo: string, w = 2.4) => { for (const [d, c] of [[1, hi], [-1, lo]] as [number, string][]) { g.save(); path(g, L); g.clip(); g.beginPath(); g.rect(-50, -50, 900, 900); for (const q of L) { q.forEach((p, i) => (i ? g.lineTo(p[0] + d * w, p[1] + d * w) : g.moveTo(p[0] + d * w, p[1] + d * w))); g.closePath(); } g.fillStyle = c; g.fill("evenodd"); g.restore(); } };
const YEL = (g: G, y0: number, y1: number) => lg(g, [200, y0], [420, y1], [[0, "#ffd931"], [0.55, "#f7c20c"], [1, "#d99a00"]]);

/** 1: a thin ring is the limit; the foot of the 2 cuts through it */
const ring = (g: G) => { const cx = 372, cy = 400, R = 318; circ(g, cx, cy, R); g.fillStyle = rg(g, cx - 90, cy - 150, 520, [[0, "#2b2b30"], [0.6, "#1a1a1d"], [1, "#121214"]]); g.fill(); g.lineWidth = 7; g.strokeStyle = lg(g, [0, 80], [0, 720], [[0, "#f4f4f2"], [1, "#8f8f93"]]); g.stroke();
  const T = two(168, 610, 424, 726); g.save(); circ(g, cx, cy, R - 4); g.clip(); blur(g, 16, 0.75, () => { g.translate(12, 22); fill(g, T, "#000"); }); g.restore(); g.save(); g.beginPath(); g.rect(560, 502, 240, 126); g.clip(); circ(g, cx, cy, R); g.lineWidth = 12; g.strokeStyle = OUT; g.stroke(); g.restore();
  fill(g, T, YEL(g, 180, 640)); rim(g, T, "rgba(255,245,190,0.95)", "rgba(120,74,0,0.7)"); for (const L of word(512, 594, 58, 5)) fill(g, L, "#141416"); };

/** 2: yellow disc, black 2; whatever crosses the edge changes sides */
const swap = (g: G) => { const cx = 372, cy = 400, R = 322, T = two(162, 614, 432, 726), W = word(424, 598, 60, 5), disc = () => { circ(g, cx, cy, R); g.fillStyle = rg(g, cx - 110, cy - 150, 560, [[0, "#ffdf45"], [0.55, "#fbc912"], [1, "#dc9c00"]]); };
  g.save(); disc(); fill(g, T, YEL(g, 180, 640)); W.forEach((L) => fill(g, L, "#0f0f0f")); g.restore(); disc(); g.fill(); g.save(); circ(g, cx, cy, R); g.clip(); blur(g, 12, 0.38, () => { g.translate(9, 16); fill(g, T, "#5a3300"); }); fill(g, T, lg(g, [180, 180], [420, 640], [[0, "#2c2c30"], [0.6, "#161618"], [1, "#0d0d0e"]])); rim(g, T, "rgba(255,255,255,0.30)", "rgba(0,0,0,0.8)", 2); W.forEach((L) => fill(g, L, "#fbc912")); g.restore(); };

/** 3: the 2 is lit, FAR walks off into the dark */
const fade = (g: G) => { g.fillStyle = rg(g, 270, 330, 560, [[0, "#303036"], [0.55, "#1b1b1e"], [1, "#101011"]]); g.fillRect(0, 0, 800, 800); const T = two(92, 594, 398); blur(g, 26, 0.8, () => { g.translate(26, 26); fill(g, T, "#000"); }); fill(g, T, YEL(g, 190, 620)); rim(g, T, "rgba(255,245,190,0.95)", "rgba(120,74,0,0.7)"); const W = word(414, 594, 122, 4); ["#f2f2ef", "#8d8d91", "#424247"].forEach((c, i) => fill(g, W[i], c)); };

/** 4: a 2 too big for its own frame, cut deep into a matte plate */
const huge = (g: G) => { g.fillStyle = rg(g, 260, 210, 780, [[0, "#ffdc3f"], [0.5, "#f9c610"], [1, "#d79600"]]); g.fillRect(0, 0, 800, 800); const T = two(92, 716, 742, 900); fill(g, T, lg(g, [0, 0], [500, 800], [[0, "#19191b"], [1, "#29292d"]])); g.save(); path(g, T); g.clip(); blur(g, 15, 0.95, () => { g.translate(16, 24); g.beginPath(); g.rect(-300, -300, 1500, 1500); for (const q of T) { q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } g.fillStyle = "#000"; g.fill("evenodd"); }); g.restore(); rim(g, T, "rgba(0,0,0,0.55)", "rgba(255,232,140,0.75)", 2.6); for (const L of word(300, 672, 88, 14)) fill(g, L, "#f9c610"); };

const [out] = process.argv.slice(2); [ring, swap, fade, huge].forEach((f, i) => { const cv = createCanvas(800 * S, 800 * S), g: G = cv.getContext("2d"); g.scale(S, S); g.fillStyle = OUT; g.fillRect(0, 0, 800, 800); f(g); writeFileSync(`${out}/min_${i + 1}.png`, cv.toBuffer("image/png")); });
