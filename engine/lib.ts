// Long-form render engine helpers: stage 1920x1080, realistic plates + toon.ts cast + our own UI (pain meter, title card,
// host paper screen, date stamp) + stylised FX (flash, burst, speed lines, confetti, camera flashes, blood splats).
import { createCanvas, loadImage, GlobalFonts, Image } from "@napi-rs/canvas";
import { existsSync } from "fs";
import { Pen, bodyFront, rad, INK, rnd, P2, FACE, FrontOpts, fxBurst , headBlob } from "./toon";
import { Who, layout, Lay } from "./cast";

export const W = 1920, H = 1080, FPS = 30;
export type G = any; // SKRSContext2D (canvas 2D API)

const FONTS = "/usr/share/fonts/truetype/google-fonts/ofl";
GlobalFonts.registerFromPath(`${FONTS}/anton/Anton-Regular.ttf`, "Anton");
GlobalFonts.registerFromPath(`${FONTS}/archivoblack/ArchivoBlack-Regular.ttf`, "Archivo Black");

// extra faces for the narration beats (mouth-open variants for talking + a few dumber faces)
Object.assign(FACE, {
  talkCalm: { eye: ["lid", "lid"], brow: [0, -1], mouth: "o" },
  talkStern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "o" },
  talkWide: { eye: ["dot", "dot"], brow: [-3, -3], mouth: "O" },
  talkNervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "o" },
  smug: { eye: ["slit", "slit"], brow: [2, -3], mouth: "smirk" },
  derp: { eye: ["dot", "small"], brow: [-4, 1], mouth: "wave" },
  gulp: { eye: ["shock", "shock"], brow: [-5, -3], mouth: "dash" },
  grimace: { eye: ["squeeze", "squeeze"], brow: [-2, 3], mouth: "teeth" },
});

// ---------------- maths ----------------
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 3;
export const easeIn = (x: number) => clamp(x) ** 3;
export const back = (x: number, s = 1.70158) => { x = clamp(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
export const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
/** keyframes [t, v] with smoothstep between */
export const keys = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return mixN(k[i - 1][1], k[i][1], ease((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
/** animation on twos: character time snaps to every 2nd frame */
export const twos = (t: number) => Math.floor(t * 15) / 15;
export const noise1 = (t: number, s: number) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 7.3 + s * 0.7) * 0.2;

// ---------------- plates ----------------
const plates: Record<string, Image | null> = {};
export const loadPlates = async (dir: string, names: string[]) => {
  for (const n of names) { const f = existsSync(`${dir}/${n}.png`) ? `${dir}/${n}.png` : `${dir}/${n}.jpg`; plates[n] = existsSync(f) ? await loadImage(f) : null; }
};
export const hasPlate = (n: string) => !!plates[n];
/** camera: stage point (cx, cy) at the centre, zoom z, roll r (deg) */
export type Cam = { cx: number; cy: number; z: number; r?: number };
export const applyCam = (g: G, c: Cam, par = 1) => {
  g.translate(W / 2, H / 2); if (c.r) g.rotate(rad(c.r)); const z = 1 + (c.z - 1) * par; g.scale(z, z);
  g.translate(-(W / 2 + (c.cx - W / 2) * par), -(H / 2 + (c.cy - H / 2) * par));
};
/** a plate fitted to cover the stage (with optional crop rect in plate fractions), then the camera */
export const drawPlate = (g: G, name: string, c: Cam, opts: { crop?: [number, number, number, number]; par?: number; fallback?: (g: G) => void; filter?: string } = {}) => {
  g.save(); applyCam(g, c, opts.par ?? 1);
  const im = plates[name];
  if (im) {
    const [fx0, fy0, fx1, fy1] = opts.crop ?? [0, 0, 1, 1];
    const sw = im.width * (fx1 - fx0), shh = im.height * (fy1 - fy0), s = Math.max(W / sw, H / shh);
    const dw = sw * s, dh = shh * s;
    if (opts.filter) g.filter = opts.filter;
    g.drawImage(im, im.width * fx0, im.height * fy0, sw, shh, (W - dw) / 2, (H - dh) / 2, dw, dh);
    g.filter = "none";
  } else if (opts.fallback) opts.fallback(g);
  g.restore();
};
export const drawCutout = (g: G, name: string, x: number, y: number, w: number, rot = 0, flip = false) => {
  const im = plates[name]; if (!im) return false;
  const h = (im.height / im.width) * w;
  g.save(); g.translate(x, y); g.rotate(rad(rot)); if (flip) g.scale(-1, 1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  return true;
};

// ---------------- characters ----------------
export type Fig = { who: Who; x: number; y: number; s: number; rot?: number; opts: FrontOpts; behind?: (p: Pen, L: Lay) => void; front?: (p: Pen, L: Lay) => void;
  shadow?: number; tint?: [string, number]; flip?: boolean };
/** a figure: soles centre at stage (x, y), s = px per design unit; rotation about the soles */
export const drawFig = (g: G, f: Fig) => {
  const L = layout(f.who, f.opts.crouch ?? 0) as Lay;
  { const o = f.opts as any, H = headBlob(f.who.seed, L.a, o.facing ?? 0); L.facing = o.facing ?? 0; L.hrot = H.rot; L.tilt = rad(o.headTilt ?? 0); L.pinned = true; }
  if (f.opts.mode === "sit") { const d = 975 - 0.2 * L.HH - L.torsoBot; L.torsoBot += d; L.chin += d; L.hc += d; } // extras follow the seated body
  if (f.shadow) { // soft contact shadow on the ground plate
    g.save(); g.translate(f.x, f.y); g.scale(1, 0.22);
    const r = 150 * f.s, gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, `rgba(10,8,20,${0.5 * f.shadow})`); gr.addColorStop(1, "rgba(10,8,20,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore();
  }
  g.save(); g.translate(f.x, f.y); if (f.rot) g.rotate(rad(f.rot)); g.scale(f.flip ? -f.s : f.s, f.s); g.translate(-300, -975);
  const p = new Pen(g);
  if (f.behind) { g.save(); f.behind(p, L); g.restore(); p.rot = null; }
  bodyFront(p, f.who.o, { light: rad(-120), ...f.opts, seed: f.who.seed });
  p.rot = null;
  if (f.front) { const A = rad((f.opts as any).tilt ?? 0), hy = L.torsoBot - 0.12 * L.HH; g.translate(300, hy); g.rotate(A); g.translate(-300, -hy); f.front(p, L); } // extras lean with the body
  g.restore();
};
/** figures on their own layer, colour-matched to the plate (a tint laid over them only) */
export const figLayer = (g: G, figs: Fig[], tint?: [string, number], cam?: Cam) => {
  const cv = createCanvas(W, H), l: G = cv.getContext("2d");
  if (cam) applyCam(l, cam);
  for (const f of figs) drawFig(l, f);
  if (tint && tint[1] > 0) { l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "source-atop"; l.globalAlpha = tint[1]; l.fillStyle = tint[0]; l.fillRect(0, 0, W, H); }
  g.drawImage(cv, 0, 0);
};
/** voice-driven talking: open mouth when the voice is loud on this frame (sampled on twos) */
let ENV: number[] = [];
export const setEnv = (e: number[]) => { ENV = e; };
export const talking = (t: number, th = 0.12) => { const i = Math.floor(twos(t) * FPS); return (ENV[i] ?? 0) > th; };

// ---------------- UI: our pain meter (a mountain gauge, top-left) ----------------
export const TIERS = [
  { name: "", lv: 0, col: "#f3e6c8" },
  { name: "PAINFUL", lv: 0.4, col: "#f6a623" },
  { name: "HORRIFYING", lv: 0.7, col: "#f0611c" },
  { name: "NIGHTMARE", lv: 1.0, col: "#e31b2b" },
];
const MTN: P2[] = [[0, 118], [40, 62], [62, 80], [104, 4], [132, 46], [150, 34], [196, 118]];
export const lerpCol = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
};
export const levelCol = (lv: number) => lv < 0.4 ? lerpCol("#f3e6c8", "#f6a623", lv / 0.4) : lv < 0.7 ? lerpCol("#f6a623", "#f0611c", (lv - 0.4) / 0.3) : lerpCol("#f0611c", "#e31b2b", (lv - 0.7) / 0.3);
/** lv 0..1 fill, label shown, pop 0..1 (scale bounce), shake px, appear 0..1 */
export const drawMeter = (g: G, lv: number, label: string, labelCol: string, t: number, pop = 0, shake = 0, appear = 1) => {
  if (appear <= 0) return;
  const s = 1.05 * (0.6 + 0.4 * back(appear)) * (1 + 0.18 * Math.sin(Math.PI * clamp(pop))), x0 = 46 + shake * noise1(t * 40, 1), y0 = 34 + shake * noise1(t * 40, 7);
  g.save(); g.translate(x0 + 98, y0 + 60); g.scale(s, s); g.translate(-98, -60); g.globalAlpha = clamp(appear * 2);
  const path = () => { g.beginPath(); MTN.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  g.lineJoin = "round"; g.lineCap = "round";
  path(); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 15; g.stroke(); // white halo so it reads on any plate
  path(); g.fillStyle = "rgba(36,23,38,0.72)"; g.fill();
  g.save(); path(); g.clip(); // the fill rises like mercury, with a wobbling surface
  const top = 118 - 118 * clamp(lv);
  g.beginPath(); g.moveTo(-10, 130);
  for (let x = -10; x <= 206; x += 6) g.lineTo(x, top + 3 * Math.sin(x * 0.09 + t * 9) * clamp(lv * 3));
  g.lineTo(206, 130); g.closePath(); g.fillStyle = levelCol(lv); g.fill();
  g.globalAlpha = 0.35; g.fillStyle = "#ffffff"; g.fillRect(-10, top - 2, 216, 4); g.globalAlpha = 1;
  g.restore();
  // snow cap line on the main peak + ticks
  g.beginPath(); g.moveTo(90, 30); g.lineTo(104, 4); g.lineTo(118, 26); g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 3; g.stroke();
  path(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  if (label) {
    g.font = "34px 'Archivo Black'"; g.textBaseline = "top"; g.lineWidth = 9; g.strokeStyle = "rgba(255,255,255,0.95)"; g.strokeText(label, 0, 130);
    g.lineWidth = 4.5; g.strokeStyle = INK; g.strokeText(label, 0, 130); g.fillStyle = labelCol; g.fillText(label, 0, 130);
  }
  g.restore();
};

// ---------------- UI: title card ----------------
/** big number slam + incident name; k = seconds since start */
export const drawTitle = (g: G, num: string, name: string, k: number, out = 0) => {
  const a = 1 - clamp(out);
  g.save(); g.globalAlpha = a;
  const sl = clamp(k / 0.22), sc = k < 0.22 ? mixN(2.6, 0.94, easeIn(sl)) : 0.94 + 0.06 * back(lin(k, 0.22, 0.42), 3);
  const sh = k > 0.22 && k < 0.5 ? 14 * (1 - lin(k, 0.22, 0.5)) * noise1(k * 60, 3) : 0;
  g.translate(W / 2 + sh, 470 + sh * 0.6); g.scale(sc, sc); g.rotate(rad(-3));
  g.font = "330px Anton"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.globalAlpha = a * clamp(k / 0.1);
  g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(num, 0, 0);
  g.fillStyle = "#f7f1e3"; g.fillText(num, 0, 0);
  g.restore();
  // the name: a red tape strip wipes in, the words punch on it
  const kn = k - 0.45;
  if (kn > 0) {
    g.save(); g.globalAlpha = a; g.translate(W / 2, 760); g.rotate(rad(-2));
    g.font = "64px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle";
    const tw = g.measureText(name).width + 70, wx = tw * easeOut(kn / 0.25);
    g.fillStyle = "#d81f2a"; g.beginPath(); g.moveTo(-tw / 2, -50); g.lineTo(-tw / 2 + wx, -46); g.lineTo(-tw / 2 + wx - 8, 50); g.lineTo(-tw / 2, 46); g.closePath(); g.fill();
    g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    if (kn > 0.12) { const s2 = 1 + 0.25 * (1 - easeOut((kn - 0.12) / 0.18)); g.scale(s2, s2); g.globalAlpha = a * clamp((kn - 0.12) / 0.08);
      g.lineWidth = 8; g.strokeStyle = INK; g.strokeText(name, 0, 4); g.fillStyle = "#fff8ea"; g.fillText(name, 0, 4); }
    g.restore();
  }
};

// ---------------- UI: date stamp ----------------
export const drawStamp = (g: G, big: string, small: string, k: number, out = 0) => {
  if (k <= 0) return;
  g.save(); g.globalAlpha = 1 - clamp(out);
  const n = Math.floor(clamp(k / 0.6) * big.length), n2 = Math.floor(clamp((k - 0.5) / 0.6) * small.length);
  g.font = "78px Anton"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
  const x = 90, y = 950;
  g.fillStyle = "rgba(20,14,22,0.35)"; g.fillRect(x - 24, y - 92, Math.max(g.measureText(big).width, 10) + 48, 150);
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeText(big.slice(0, n), x, y); g.fillStyle = "#fff8ea"; g.fillText(big.slice(0, n), x, y);
  if (n < big.length && Math.floor(k * 8) % 2 === 0) g.fillRect(x + g.measureText(big.slice(0, n)).width + 6, y - 64, 8, 66);
  g.font = "30px 'Archivo Black'"; g.lineWidth = 6; g.strokeText(small.slice(0, n2), x + 2, y + 44); g.fillStyle = "#f6a623"; g.fillText(small.slice(0, n2), x + 2, y + 44);
  g.restore();
};

// ---------------- host paper screen ----------------
let paper: any = null;
export const drawPaper = (g: G, t: number) => {
  if (!paper) { // off-white paper with soft fibre blotches and a warm vignette, drawn once
    paper = createCanvas(W, H); const p: G = paper.getContext("2d");
    p.fillStyle = "#f4efe3"; p.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { const x = rnd(3, i) * W, y = rnd(5, i) * H, r = 2 + rnd(7, i) * 30; p.fillStyle = `rgba(${150 + 60 * rnd(9, i)},${130 + 50 * rnd(11, i)},${100},${0.025 + 0.03 * rnd(13, i)})`; p.beginPath(); p.ellipse(x, y, r, r * (0.3 + rnd(17, i)), rnd(19, i) * 3, 0, Math.PI * 2); p.fill(); }
    const v = p.createRadialGradient(W / 2, H * 0.55, H * 0.35, W / 2, H * 0.55, H * 1.05); v.addColorStop(0, "rgba(120,90,60,0)"); v.addColorStop(1, "rgba(120,90,60,0.28)");
    p.fillStyle = v; p.fillRect(0, 0, W, H);
  }
  g.drawImage(paper, 0, 0);
};

// ---------------- FX ----------------
export const flash = (g: G, a: number, col = "#ffffff") => { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
export const vignette = (g: G, k = 0.45, col = "0,0,0") => {
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 1.0);
  v.addColorStop(0, `rgba(${col},0)`); v.addColorStop(1, `rgba(${col},${k})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
};
let grainTiles: any[] = [];
export const grain = (g: G, t: number, a = 0.06) => {
  if (!grainTiles.length) for (let k = 0; k < 4; k++) { const c = createCanvas(480, 270), q: G = c.getContext("2d"), im = q.createImageData(480, 270);
    for (let i = 0; i < 480 * 270; i++) { const v = (rnd(k + 1, i) * 255) | 0; im.data[4 * i] = v; im.data[4 * i + 1] = v; im.data[4 * i + 2] = v; im.data[4 * i + 3] = 255; }
    q.putImageData(im, 0, 0); grainTiles.push(c); }
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = "overlay"; g.drawImage(grainTiles[Math.floor(t * 15) % 4], 0, 0, W, H); g.restore();
};
/** speed lines streaming in direction ang (deg); k density */
export const speedLines = (g: G, t: number, ang: number, k = 1, col = "255,255,255", seed = 1) => {
  g.save(); g.translate(W / 2, H / 2); g.rotate(rad(ang)); g.lineCap = "round";
  for (let i = 0; i < 46 * k; i++) {
    const y = (rnd(seed, i) - 0.5) * H * 1.6, sp = 2600 + 2200 * rnd(seed + 1, i), len = 120 + 380 * rnd(seed + 2, i);
    const x = ((rnd(seed + 3, i) * 4000 + t * sp) % 4000) - 2000;
    g.strokeStyle = `rgba(${col},${0.18 + 0.4 * rnd(seed + 4, i)})`; g.lineWidth = 2 + 5 * rnd(seed + 5, i);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - len, y); g.stroke();
  }
  g.restore();
};
export const confetti = (g: G, t: number, n = 110, seed = 4) => {
  const cols = ["#f2c230", "#e8483a", "#2a9d96", "#ffffff", "#5b6ee8", "#f07ab0"];
  for (let i = 0; i < n; i++) {
    const t0 = rnd(seed, i) * 3, y = -60 + ((t + t0) * (160 + 120 * rnd(seed + 1, i))) % (H + 120), x = rnd(seed + 2, i) * W + 40 * Math.sin(t * 2 + i);
    const w = 9 + 8 * rnd(seed + 3, i), r = t * (3 + 5 * rnd(seed + 4, i)) + i, fl = Math.abs(Math.cos(t * (4 + 4 * rnd(seed + 5, i)) + i));
    g.save(); g.translate(x, y); g.rotate(r); g.scale(1, 0.2 + 0.8 * fl); g.fillStyle = cols[i % cols.length]; g.fillRect(-w / 2, -w * 0.3, w, w * 0.6); g.restore();
  }
};
export const snowFx = (g: G, t: number, n = 90, wind = 120, seed = 8, a = 0.85) => {
  g.save(); g.fillStyle = `rgba(255,255,255,${a})`;
  for (let i = 0; i < n; i++) {
    const d = 0.4 + rnd(seed, i), y = ((rnd(seed + 1, i) * H + t * 70 * d) % (H + 40)) - 20, x = ((rnd(seed + 2, i) * W + t * wind * d + 30 * Math.sin(t + i)) % (W + 40)) - 20;
    g.beginPath(); g.arc(x, y, 1.5 + 3.5 * d * rnd(seed + 3, i), 0, Math.PI * 2); g.fill();
  }
  g.restore();
};
/** press-camera flashes popping in the crowd: bright starbursts at seeded spots */
export const camFlashes = (g: G, t: number, rate = 5, seed = 12, area: [number, number, number, number] = [0, 380, W, 900]) => {
  for (let i = 0; i < Math.round(rate * 2); i++) {
    const P = 1.1 + 1.6 * rnd(seed + 7, i), ph = rnd(seed, i) * P, k = (((t + ph) % P) + P) % P / 0.18;
    if (k < 0 || k > 1) continue;
    const x = area[0] + rnd(seed + 1, i) * (area[2] - area[0]), y = area[1] + rnd(seed + 2, i) * (area[3] - area[1]), r = 70 * (1 - k * 0.6);
    const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.4); gr.addColorStop(0, `rgba(255,255,255,${1 - k})`); gr.addColorStop(0.25, `rgba(255,250,230,${0.6 * (1 - k)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; g.lineWidth = 3;
    for (let j = 0; j < 4; j++) { const a = j * Math.PI / 4 + 0.3; g.beginPath(); g.moveTo(x - Math.cos(a) * r * 1.6, y - Math.sin(a) * r * 1.6); g.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6); g.stroke(); }
  }
};
/** impact star (toon fxBurst) at stage point */
export const burst = (g: G, x: number, y: number, k: number, size = 1, col = "#fff3b0") => {
  g.save(); g.translate(x, y); g.scale(size, size); g.translate(-250, -250); fxBurst(new Pen(g), clamp(k), col, 12, 40, 260); g.restore();
};
/** stylised blood: a flat dark-red splat with drips, one highlight; grow 0..1 */
export const splat = (g: G, x: number, y: number, r: number, grow: number, seed = 1, rot = 0) => {
  if (grow <= 0) return;
  const k = easeOut(grow);
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = "#7d0b16"; g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, rr = r * k * (0.75 + 0.35 * rnd(seed, i % 28) + (i % 5 === 0 ? 0.45 * rnd(seed + 9, i) : 0)); i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); }
  g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 9; i++) { const a = rnd(seed + 2, i) * Math.PI * 2, d = r * k * (1.25 + 0.9 * rnd(seed + 3, i)), rr = r * 0.12 * (0.5 + rnd(seed + 4, i)) * k;
    g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, rr, 0, Math.PI * 2); g.fill(); g.stroke(); }
  for (let i = 0; i < 3; i++) { const dx = (rnd(seed + 5, i) - 0.5) * r * 1.1, dl = r * (0.4 + 0.9 * rnd(seed + 6, i)) * clamp(grow * 1.4 - 0.3);
    g.lineCap = "round"; g.lineWidth = r * 0.16 + 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(dx, r * 0.4 * k); g.lineTo(dx, r * 0.4 * k + dl); g.stroke();
    g.lineWidth = r * 0.16; g.strokeStyle = "#7d0b16"; g.stroke(); }
  g.fillStyle = "#c2303a"; g.beginPath(); g.ellipse(-r * 0.28 * k, -r * 0.22 * k, r * 0.22 * k, r * 0.09 * k, -0.5, 0, Math.PI * 2); g.fill();
  g.restore();
};
/** comic shock lines around a point (radiating ink strokes) */
export const shockLines = (g: G, x: number, y: number, r0: number, r1: number, k: number, n = 14) => {
  g.save(); g.strokeStyle = INK; g.lineCap = "round";
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2 * (i % 2), e = easeOut(k);
    g.lineWidth = 7 * (1 - k * 0.6); g.beginPath(); g.moveTo(x + Math.cos(a) * (r0 + (r1 - r0) * e * 0.3), y + Math.sin(a) * (r0 + (r1 - r0) * e * 0.3)); g.lineTo(x + Math.cos(a) * (r0 + (r1 - r0) * e), y + Math.sin(a) * (r0 + (r1 - r0) * e)); g.stroke(); }
  g.restore();
};
/** colour grade over the whole frame (a flat colour in a blend mode) */
export const grade = (g: G, col: string, a: number, mode = "soft-light") => { if (a <= 0) return; g.save(); g.globalCompositeOperation = mode; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
export const desat = (g: G, a: number) => { if (a <= 0) return; g.save(); g.globalCompositeOperation = "saturation"; g.globalAlpha = a; g.fillStyle = "#808080"; g.fillRect(0, 0, W, H); g.restore(); };
