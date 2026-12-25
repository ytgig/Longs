// Prone wingsuit flyer (3/4 side view, heading right), realistic snow/dust clouds, x-ray pelvis, rock ledges, motion-blurred plates.
import { createCanvas } from "@napi-rs/canvas";
import { Pen, P2, INK, headBlob, blobPts, faceFront, mul, shade, SH_SKIN, rad, rnd, curve, Expr } from "./toon";
import { G, W, H, Cam, clamp, drawPlate, noise1 } from "./lib";
import * as C from "./cast";

export type Suit = { col: string; helmet: string; stripe: string; skin: string; seed: number; cam?: boolean };
export const RED: Suit = { col: "#d4262c", helmet: "#1c1c22", stripe: "#d4262c", skin: "#eab894", seed: 512 };
export const GREY: Suit = { col: "#5b7f9c", helmet: "#e9e4d8", stripe: "#3b5b7a", skin: "#f0c8a4", seed: 533, cam: true };
/** x,y = chest on stage; s scale (1 = head ~125 px wide); spread 0..1 wings; armsUp: panic flail */
export const flyer = (g: G, o: { suit: Suit; x: number; y: number; s: number; rot?: number; expr?: string; look?: number; blink?: number; spread?: number; t: number; flap?: number; flail?: number; flip?: boolean; near?: P2; item?: (p: Pen, h: P2, u: number) => void; headRot?: number; inFront?: boolean }) => {
  const { suit, t, spread = 1, flap = 1, flail = 0 } = o, u = 1.24, p = new Pen(g), dk = mul(suit.col, [0.68, 0.68, 0.76]), mid = mul(suit.col, [0.86, 0.86, 0.9]);
  g.save(); g.translate(o.x, o.y); g.rotate(rad(o.rot ?? 0)); g.scale(o.flip ? -o.s : o.s, o.s);
  const w = (k: number) => 7 * flap * Math.sin(t * 26 + k * 1.9), fl = flail * 34 * Math.sin(t * 22);
  const wing = (sh: P2, hand: P2, hip: P2, foot: P2, col: string, k: number) => { // membrane with a rippling trailing edge
    const e: P2[] = []; for (let i = 0; i <= 5; i++) { const q = i / 5, sag = Math.sin(q * Math.PI) * 26; e.push([hand[0] + (foot[0] - hand[0]) * q + sag + w(k + i), hand[1] + (foot[1] - hand[1]) * q - Math.sign(hand[1]) * sag * 0.4 + w(k + i + 3) * 0.6]); }
    p.poly([sh, ...e, hip], col, 6); for (const q of [0.3, 0.55, 0.8]) { const m = e[Math.round(q * 5)]; p.stroke([[sh[0] + (hip[0] - sh[0]) * q, sh[1] + (hip[1] - sh[1]) * q], [m[0] + 10, m[1] - Math.sign(hand[1]) * 8]], 2.4, mul(col, [0.7, 0.7, 0.78])); }
  };
  const farH: P2 = [-86 + 30 * (1 - spread), -40 - 165 * spread + fl], nearH: P2 = o.near ?? [-104 + 40 * (1 - spread), 50 + 170 * spread - fl];
  const f1: P2 = [-330, -34 + w(1) * 0.7 + fl * 0.5], f2: P2 = [-318, 58 + w(2) * 0.7 - fl * 0.5];
  wing([-52, -26], farH, [-190, -10], [f1[0] + 40, f1[1]], dk, 0);
  p.stroke([[-54, -20], [(farH[0] - 54) / 2 - 4, farH[1] * 0.55], farH], 9, shade(suit.col, 0.42)); p.dot(farH[0], farH[1], 9);
  p.poly([[-180, -12], f1, [f1[0] + 26, 14 + w(5)], f2, [-180, 34]], dk, 6); // tail wing
  for (const f of [f1, f2]) { p.stroke([[-180, f === f1 ? 0 : 24], f], 10, shade(suit.col, 0.42)); p.stroke([[f[0] + 4, f[1]], [f[0] - 24, f[1] - 3]], 15, "#17171c"); }
  // torso bean
  const T: P2[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, r = 1 + 0.08 * Math.cos(a); T.push([-112 + Math.cos(a) * 104 * r, 6 + Math.sin(a) * (46 + 8 * Math.cos(a))]); }
  p.gradFill(T, suit.col, mid, rad(-110)); p.poly(T, null, 7); p.stroke([[-200, 20], [-120, 30], [-40, 28]], 3, dk);
  p.poly([[-168, -36], [-84, -44], [-78, -16], [-160, -10]], shade(suit.col, 0.5), 4); // parachute pack
  if (!o.near) { wing([-58, 28], nearH, [-186, 40], [f2[0] + 44, f2[1]], suit.col, 7); }
  const armTo = () => { p.stroke(curve([-56, 26], [(nearH[0] - 56) / 2 - (o.near ? 30 : 6), nearH[1] * 0.6 + (o.near ? 34 : 0)], nearH), 9.5, shade(suit.col, 0.42)); if (o.item) o.item(p, nearH, u); p.dot(nearH[0], nearH[1], 9.5); };
  if (!o.inFront) armTo();
  // head (upright bean face), helmet
  const B = headBlob(suit.seed, 62, 0.4), hx = 14, hy = -16;
  g.save(); g.translate(hx, hy); g.rotate(rad((o.headRot ?? 0) - 0.5 * (o.rot ?? 0) * (o.flip ? -1 : 1))); 
  const hp = blobPts(0, 0, B); p.shadedFill(hp, suit.skin, mul(suit.skin, SH_SKIN), rad(-120), B.a); p.poly(hp, null, 6.5);
  faceFront(p, 0, 6, 124, (o.expr ?? "calm") as Expr, 0.6, o.look ?? 0.6, o.blink ?? 0, false, suit.skin, undefined, false, 3);
  g.save(); g.translate(-300, 0); C.helmet(p, { a: B.a, b: B.b, hc: 0, u, pinned: true, facing: 0.6 } as any, suit.helmet, suit.stripe); g.restore();
  if (suit.cam) { p.poly([[-14, -78], [22, -78], [22, -56], [-14, -56]], "#2a2a30", 4); p.dot(14, -67, 6, "#9fc4dc"); }
  p.stroke([[-52, 22], [-36, 46], [-8, 58]], 4, "#17171c"); // chin strap
  g.restore();
  if (o.near && o.item && o.inFront) armTo(); // a cup at the lips is in front of the face
  g.restore();
};

// ---- clouds of snow / dust (soft, photoreal-ish sprites)
const sprites: Record<string, any[]> = {};
const mkSprites = (key: string, lit: string, dark: string) => { sprites[key] = [0, 1, 2, 3].map((k) => { const c = createCanvas(256, 256), q: G = c.getContext("2d");
  for (let i = 0; i < 230; i++) { const a = rnd(k + 1, i) * 6.28, d = (62 + 26 * Math.sin(a * 3 + k * 2)) * Math.sqrt(rnd(k + 5, i)), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, r = 9 + 24 * rnd(k + 9, i) ** 2, L = clamp(0.75 - (y - 60) / 200 + 0.25 * (rnd(k + 13, i) - 0.5));
    const col = L > rnd(k + 17, i) * 0.9 ? lit : dark, gr = q.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r); gr.addColorStop(0, `rgba(${col},0.62)`); gr.addColorStop(0.6, `rgba(${col},0.34)`); gr.addColorStop(1, `rgba(${col},0)`); q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }
  return c; }); };
export const puff = (g: G, kind: "snow" | "dust", x: number, y: number, r: number, a: number, seed: number, rot = 0) => {
  if (!sprites[kind]) kind === "snow" ? mkSprites("snow", "255,255,255", "176,196,222") : mkSprites("dust", "214,206,194", "128,118,108");
  if (a <= 0.01 || r < 2) return; g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.rotate(rot); g.drawImage(sprites[kind][Math.floor(rnd(seed, 2) * 4)], -r, -r, 2 * r, 2 * r); g.restore();
};
/** an expanding burst of puffs + flying chips at (x, y), k seconds since the hit */
export const boom = (g: G, kind: "snow" | "dust", x: number, y: number, k: number, size = 1, dir = -1, seed = 1) => {
  if (k < 0) return;
  for (let i = 0; i < 26; i++) { const a = (dir < 0 ? Math.PI : 0) + (rnd(seed, i) - 0.5) * 2.6, v = 300 + 700 * rnd(seed + 1, i), d = v * (1 - Math.exp(-k * 4)) * 0.55 * size;
    puff(g, kind, x + Math.cos(a) * d, y + Math.sin(a) * d - 60 * k, (50 + 130 * rnd(seed + 2, i)) * size * (0.5 + 1.3 * (1 - Math.exp(-k * 5))), 0.95 - k * 0.7, seed + i, i + k); }
  g.save(); g.fillStyle = kind === "dust" ? "#7d766e" : "#e9f1fa"; g.strokeStyle = INK; g.lineWidth = 3;
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (rnd(seed + 4, i) - 0.5) * 3, v = (500 + 900 * rnd(seed + 5, i)) * size, cx = x + Math.cos(a) * v * k, cy = y + Math.sin(a) * v * k + 1100 * k * k, r = (8 + 16 * rnd(seed + 6, i)) * size;
    g.save(); g.translate(cx, cy); g.rotate(k * 12 + i); g.beginPath(); g.moveTo(-r, -r * 0.4); g.lineTo(r * 0.2, -r); g.lineTo(r, 0); g.lineTo(0, r * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.restore();
};
/** plate with directional motion blur (n samples along (dx,dy) px) */
let small: any = null, acc: any = null;
export const blurPlate = (g: G, name: string, c: Cam, dx: number, dy: number, crop?: [number, number, number, number], _n = 0) => {
  if (!small) { small = createCanvas(640, 360); acc = createCanvas(640, 360); } // the smear hides the lower resolution
  const q: G = small.getContext("2d"), A: G = acc.getContext("2d"), n = Math.max(6, Math.min(40, Math.ceil(Math.hypot(dx, dy) / 6)));
  q.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0); q.fillStyle = "#000"; q.fillRect(0, 0, W, H); drawPlate(q, name, c, { crop });
  A.globalAlpha = 1; A.drawImage(small, 0, 0);
  for (let i = 0; i < n; i++) { const k = i / (n - 1) - 0.5; A.globalAlpha = 1 / (i + 1); A.drawImage(small, (dx * k) / 3, (dy * k) / 3); }
  const e = 1 + (2 * Math.max(Math.abs(dx) / W, Math.abs(dy) / H)) * 0.55; g.drawImage(acc, (W - W * e) / 2, (H - H * e) / 2, W * e, H * e);
};
/** comic impact star: white core, yellow, red rim, ink edge */
export const pow = (g: G, x: number, y: number, k: number, size = 1, seed = 1) => { if (k <= 0 || k >= 1) return; const e = 0.45 + 0.75 * (1 - (1 - k) ** 3);
  g.save(); g.translate(x, y); g.rotate(rnd(seed, 1)); g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; g.lineJoin = "round";
  for (const [c, m] of [["#e8372a", 1], ["#ffc72e", 0.76], ["#ffffff", 0.45]] as [string, number][]) { g.beginPath(); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = (i % 2 ? 95 : 190 + 90 * rnd(seed, i + 3)) * size * e * m; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(r, 0); } g.closePath(); g.fillStyle = c; g.fill(); if (m === 1) { g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); } }
  g.restore(); };
/** a jagged photo-rock ledge: plate texture clipped to a polygon (stage px) */
export const ledge = (g: G, name: string, crop: [number, number, number, number], pts: P2[], ox = 0, oy = 0, z = 1) => {
  g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + ox, y + oy) : g.moveTo(x + ox, y + oy)); g.closePath(); g.clip(); g.translate(ox, oy); drawPlate(g, name, { cx: W / 2, cy: H / 2, z }, { crop }); g.restore();
};
// ---- x-ray pelvis: split 0..1 opens the ring; right (viewer's left) leg pulled away
const smooth = (P: P2[]): P2[] => { const o: P2[] = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length]; o.push(...curve([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], 6)); } return o; };
const ILIUM: P2[] = [[26, -66], [62, -112], [120, -138], [176, -112], [188, -58], [160, -8], [146, 34], [126, 70], [96, 104], [52, 122], [12, 104], [8, 78], [44, 74], [62, 46], [52, 8], [30, -20]];
const BONE = "#f3ead6", BSH = "#d6c7aa";
const jag = (g: G, pts: P2[], w: number) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
export const pelvis = (g: G, x: number, y: number, s: number, crack: number, split: number, t: number) => {
  const p = new Pen(g); g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 7; i++) p.poly([[-24 + i, -96 - i * 44], [24 - i, -96 - i * 44], [28, -126 - i * 44], [-28, -126 - i * 44]], i % 2 ? BONE : "#e9dec6", 5); // lumbar spine
  const half = (sd: number) => { const m = (P: P2[]) => P.map(([a, b]) => [a * sd, b] as P2);
    p.poly(m(smooth([[150, 16], [178, 14], [206, 40], [214, 96], [204, 420], [168, 420], [164, 120], [146, 70]])), BONE, 6); p.ell(150 * sd, 34, 27, 27, "#faf4e6", 6);
    const I = smooth(ILIUM); p.gradFill(m(I), BONE, BSH, rad(-110)); p.poly(m(I), null, 6.5); p.ell(84 * sd, 84, 21, 14, "#0d1a26", 5);
    p.arc(118 * sd, -60, 40, 34, sd > 0 ? 200 : 260, sd > 0 ? 280 : 340, 3.5, BSH); };
  p.poly(smooth([[-40, -84], [40, -84], [34, -20], [14, 36], [0, 62], [-14, 36], [-34, -20]]), "#e9dec6", 6); for (const yy of [-58, -34, -10]) { p.dot(-14, yy, 4, INK); p.dot(14, yy, 4, INK); }
  half(1);
  // big vessels: whole, then torn
  const v = (sd: number, off: number) => { for (const [c, dx] of [["#c8202a", 0], ["#3d5fb0", 14]] as [string, number][]) { const top: P2[] = [[sd * (8 + dx), -420], [sd * (24 + dx), -60], [sd * (70 + dx), 10]], bot: P2[] = [[sd * (84 + dx) + off, 24], [sd * (120 + dx) + off, 110], [sd * (128 + dx) + off, 330]];
    for (const [L, tear] of [[top, 1], [bot, 0]] as [P2[], number][]) { const q = curve(L[0], L[1], L[2]); p.stroke(q, 17, INK); p.stroke(q, 11, c); if (split > 0.05 && sd < 0) { const e = tear ? q[q.length - 1] : q[0]; p.ell(e[0], e[1], 8, 8, "#7d0b16", 3); } } } };
  g.save(); g.translate(-150 * split, 60 * split); g.rotate(0.34 * split); half(-1); g.restore();
  v(1, 0); v(-1, -150 * split);
  if (split > 0.05) for (let i = 0; i < 26; i++) { const a = (t * 1.7 + rnd(2, i)) % 1, sx = -78 - 60 * split + (rnd(3, i) - 0.7) * 260 * a, sy = 14 + (rnd(4, i) - 0.6) * 120 * a + 260 * a * a; p.ell(sx, sy, 5 + 9 * rnd(5, i) * (1 - a * 0.5), 5 + 9 * rnd(6, i), "#a30f1d", 3); }
  if (crack > 0) { const n = (P: P2[]) => P.slice(0, Math.max(2, Math.ceil(P.length * crack))); const ox = -20 * split;
    if (split < 0.05) jag(g, n([[-34 + ox, -88], [-46 + ox, -58], [-34 + ox, -36], [-50 + ox, -8], [-40 + ox, 10]]), 6); if (split < 0.05) jag(g, n([[2, 78], [-8, 92], [4, 104], [-6, 124]]), 6); if (split < 0.05) jag(g, n([[-120, -130], [-104, -96], [-124, -70], [-108, -44]]), 5); jag(g, n([[36, -60], [58, -48], [52, -30], [76, -20]]), 4); }
  g.restore();
};
