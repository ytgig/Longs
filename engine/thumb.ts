// Thumbnails for the mountain video: white wall, two heroes, one word each.  npx tsx thumb.ts <outDir> [variant ...]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import * as X from "./gore";
import { G, P, INK, K, sp, ell, jag, wob, fill, clip, ring, ink, st, air, edge, spat, drip, eyeball, flesh, shaft, boneFill, cord, teeth, tube, cloth, words, tr, rng, lerp, veins } from "./gore";
import { wingsuit } from "./thumb_wing";
import { snowboarder } from "./thumb_snow";
import { pancake } from "./thumb_flat";
GlobalFonts.registerFromPath(new URL("./fonts/LondrinaSolid-Black.ttf", import.meta.url).pathname, "Londrina");
type Col = { c: string; dk: string; hi: string };
const BLUE: Col = { c: "#1ea0f5", dk: "#0a4aa8", hi: "#a4e2ff" };
const SKIN = "#f9cfb0";

/** ski + boot. sole = where the boot stands, tip = unit vector to the ski tip, leg = unit vector up the shin */
const ski = (g: G, sole: P, tip: P, leg: P, L0: number, L1: number, s = 1) => { g.save(); g.transform(tip[0], tip[1], -leg[0], -leg[1], sole[0], sole[1]);
  const q = sp([[-L0, 9], [-L0 - 7, 0], [-L0, -9], [-L0 + 20, -11], [0, -11], [L1 * 0.7, -11], [L1 - 14, -17], [L1 + 6, -20], [L1 + 13, -10], [L1 + 2, 3], [L1 * 0.72, 10], [0, 11], [-L0 + 20, 11]], true, 8);
  cloth(g, q, "#27408f", "#0f1c52", "#7f9cf0", { w: 9, ol: 6.5, dx: 0, dy: -3 }); ink(g, sp([[-L0 + 16, 0], [0, 0], [L1 * 0.7, -1], [L1 - 14, -8]], false), 7, "#ff3b3f", 0.03, 0.06); for (let i = 0; i < 4; i++) st(g, [[L1 * (0.35 + i * 0.1), -7], [L1 * (0.35 + i * 0.1) + 12, -5.5]], 1.4, "#cfdcff", 0.7);
  spat(g, L1 * 0.35, 0, 26, 60, 5 + L1, { sx: 1.8, sy: 0.25, max: 4 });
  g.scale(s, s); fill(g, [[-46, -10], [52, -10], [48, -18], [-42, -18]], INK); // binding
  const b = sp([[-42, -16], [48, -16], [58, -26], [54, -40], [36, -50], [16, -58], [14, -98], [-36, -102], [-40, -60]], true, 9); cloth(g, b, "#f7f8fb", "#8f9ac0", "#ffffff", { w: 13, ol: 6.5, dx: -2, dy: 3 });
  clip(g, b, () => { fill(g, sp([[30, -10], [32, -34], [46, -52], [70, -44], [64, -8]]), "#27408f"); st(g, sp([[30, -10], [32, -34], [46, -52]], false), 4, INK); }); ring(g, b, 6.5);
  for (const [y, x0, x1] of [[-88, -34, 13], [-70, -37, 13], [-50, -38, 32], [-33, -40, 30]] as number[][]) { st(g, [[x0 + 5, y], [x1, y + 2]], 3.6, INK); g.beginPath(); g.roundRect(x1 - 16, y - 5, 13, 11, 3); g.fillStyle = "#cfd6e6"; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); }
  const cf = sp([[-46, -92], [-48, -112], [-34, -120], [-12, -121], [12, -118], [24, -108], [22, -90], [6, -86], [-24, -86]], true, 7); cloth(g, cf, "#ffffff", "#8f9ac0", "#ffffff", { w: 9, ol: 6.5, dx: -1, dy: 2 }); spat(g, 5, -45, 18, 40, 77 + L1, { max: 4 }); g.restore(); };

const halfPelvis = (g: G, x: number, y: number, s: number, side: number, rot: number, seed: number, empty: boolean, up: boolean) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(side * s, up ? s : -s);
  const q = sp([[4, 26], [2, 4], [14, -14], [34, -34], [24, -62], [22, -88], [44, -118], [84, -134], [124, -118], [138, -82], [122, -50], [100, -28], [114, -8], [112, 18], [96, 34], [88, 62], [64, 84], [42, 76], [36, 52], [22, 38]], true, 7); boneFill(g, q, [0.6, -0.8], seed);
  clip(g, q, () => { air(g, 84, -84, 44, "150,92,44", 0.5, 1.1, 0.8, -0.5); air(g, 66, -100, 22, "255,255,245", 0.8); }); ring(g, q, 5.4 / s, INK, seed);
  const f = ell(58, 40, 14, 20, 0.3); fill(g, f, "#5a0410"); ring(g, f, 4.2 / s); const c = ell(101, 2, 22, 26, 0.15); fill(g, c, empty ? "#4a0310" : "#f7ead0"); if (empty) { clip(g, c, () => { air(g, 96, 8, 18, "190,24,40", 0.9); }); edge(g, c, "#120006", 10, 4); } ring(g, c, 5.6 / s);
  if (seed % 2) { ink(g, [[92, -122], [84, -104], [94, -92], [80, -74], [88, -58]], 5, INK, 0.05, 0.4); ink(g, [[94, -92], [108, -84]], 3, INK, 0.05, 0.5); } else { ink(g, [[60, -128], [66, -108], [54, -96], [62, -78]], 4.6, INK, 0.05, 0.5); } g.restore(); };

export const helmetShell = (hx: number, hy: number, a: number, b: number, fx = 0): P[] => { const o: P[] = []; for (let i = 0; i <= 44; i++) { const q = ((160 + (220 * i) / 44) * Math.PI) / 180; o.push([hx + a * 1.12 * Math.cos(q), hy - 0.02 * b + b * 1.13 * Math.sin(q)]); } const rim = hy - 0.66 * b, low = hy + 0.34 * b; for (let i = 0; i <= 24; i++) { const q = -1 + i / 12, x = hx + fx - q * 0.87 * a; o.push([x, rim + (low - rim) * Math.abs(q) ** 3.2]); } return o; };

const scream = (g: G, x: number, y: number, w: number, h: number, seed: number) => { const m = sp([[x - w * 0.5, y - h * 0.28], [x - w * 0.2, y - h * 0.5], [x + w * 0.2, y - h * 0.5], [x + w * 0.5, y - h * 0.3], [x + w * 0.46, y + h * 0.2], [x + w * 0.22, y + h * 0.5], [x - w * 0.22, y + h * 0.5], [x - w * 0.46, y + h * 0.2]], true, 9); fill(g, m, "#1c040b"); clip(g, m, () => { air(g, x, y - h * 0.1, w * 0.4, "120,10,26", 0.9); const t = sp([[x - w * 0.28, y + h * 0.6], [x - w * 0.24, y + h * 0.2], [x, y + h * 0.1], [x + w * 0.24, y + h * 0.2], [x + w * 0.28, y + h * 0.6]]); fill(g, t, "#e8546a"); edge(g, t, "#8a1230", 8, 3); st(g, [[x, y + h * 0.18], [x + 1, y + h * 0.42]], 2.4, "#a01c38"); ring(g, t, 3.4);
    teeth(g, [[x - w * 0.47, y - h * 0.32], [x - w * 0.2, y - h * 0.5], [x + w * 0.2, y - h * 0.5], [x + w * 0.47, y - h * 0.34]], 9, h * 0.25, 1, seed); teeth(g, [[x - w * 0.42, y + h * 0.26], [x - w * 0.2, y + h * 0.5], [x + w * 0.2, y + h * 0.5], [x + w * 0.42, y + h * 0.26]], 8, h * 0.2, -1, seed + 1); }); ring(g, m, 6); };

const skier = (g: G, o: { face: boolean; col: Col }) => { const { c, dk, hi } = o.col;
  // blood thrown behind him
  spat(g, 470, 640, 40, 170, 3, { sx: 1.0, sy: 1.1, max: 8 }); spat(g, 430, 440, 30, 50, 8, { max: 5 });
  if (o.face) { const hx = 230, hy = 400, a = 124, b = 121;
    const head = wob(ell(hx, hy, a, b), 1.2, 4); fill(g, head, SKIN); clip(g, head, () => { air(g, hx - 60, hy + 52, 58, "240,70,80", 0.75); air(g, hx + 74, hy + 46, 60, "240,60,76", 0.8); air(g, hx + 12, hy - 40, 60, "244,90,90", 0.6); air(g, hx + 20, hy + 120, 110, "150,40,70", 0.45, 1.3, 0.6); }); edge(g, head, "#b0563f", 22, 8, -5, -8, 0.7); ring(g, head, 7.5);
    const ex: [number, number, number, P][] = [[hx - 54, hy - 2, 46, [0.42, 0.34]], [hx + 48, hy - 6, 40, [0.44, 0.4]]];
    scream(g, hx + 2, hy + 80, 120, 72, 31);
    for (const [x, y, l, w] of [[hx - 66, hy + 28, 34, 3.6], [hx + 62, hy + 22, 40, 4.2], [hx + 44, hy + 24, 22, 3]]) drip(g, x, y, l, w, x);
    spat(g, hx + 80, hy + 34, 24, 110, 12, { max: 4 }); spat(g, hx - 6, hy + 30, 40, 40, 13, { max: 3 });
    const sh = helmetShell(hx, hy, a, b, 4); cloth(g, sh, "#ffffff", "#8793bb", "#ffffff", { w: 22, ol: 8, dx: 3, dy: 5 }); clip(g, sh, () => { fill(g, sp([[hx - 20, hy - 146], [hx + 20, hy - 146], [hx + 25, hy - 60], [hx - 17, hy - 60]], true, 6), "#f02a34"); st(g, [[hx - 20, hy - 146], [hx - 17, hy - 60]], 3, INK); st(g, [[hx + 20, hy - 146], [hx + 25, hy - 60]], 3, INK); spat(g, hx + 74, hy - 74, 21, 230, 41, { max: 6 }); air(g, hx + 74, hy - 74, 34, "200,20,40", 0.35);
      const hole: P[] = [[hx + 50, hy - 116], [hx + 70, hy - 108], [hx + 84, hy - 112], [hx + 100, hy - 90], [hx + 94, hy - 78], [hx + 106, hy - 62], [hx + 88, hy - 58], [hx + 74, hy - 66], [hx + 64, hy - 58], [hx + 58, hy - 78], [hx + 44, hy - 88], [hx + 54, hy - 98]]; fill(g, hole, "#6d0514"); edge(g, hole, INK, 13, 3); ring(g, hole, 5); for (const [q, w] of [[[[hx + 98, hy - 94], [hx + 112, hy - 82], [hx + 110, hy - 70], [hx + 124, hy - 58]], 5], [[[hx + 62, hy - 118], [hx + 50, hy - 128], [hx + 52, hy - 140]], 5], [[[hx + 44, hy - 84], [hx + 36, hy - 74], [hx + 40, hy - 64]], 4]] as [P[], number][]) ink(g, q, w, INK, 0, 0.6);
      ink(g, [[hx - 84, hy - 100], [hx - 70, hy - 88], [hx - 78, hy - 76], [hx - 60, hy - 62], [hx - 66, hy - 50]], 5, INK, 0.1, 0.5); ink(g, [[hx - 78, hy - 76], [hx - 94, hy - 70]], 3.6, INK, 0, 0.6); }); ring(g, sh, 8);
    for (const [x, y, R] of ex) { const so = ell(x + 2, y + 5, R * 1.17, R * 1.16); clip(g, head, () => { air(g, x, y + 8, R * 1.7, "190,30,50", 0.75); fill(g, so, "#a8283a"); edge(g, so, "#4d0614", 8, 3); }); }
    ex.forEach(([x, y, R, l], i) => eyeball(g, x, y, R, l, 21 + i, { iris: "#3a9be8", ir: 0.2 }));
    for (const [x, y, R, s] of [[hx - 54, hy - 2, 46, -1], [hx + 48, hy - 6, 40, 1]] as number[][]) { ink(g, sp([[x - s * R * 0.85, y - R * 1.5], [x, y - R * 1.42], [x + s * R * 0.8, y - R * 1.12]], false), 11, INK, 0.12, 0.35); }
    for (const s of [-1, 1]) st(g, [[hx + s * 104, hy + 40], [hx + s * 84, hy + 92]], 7, INK); }
  // the good leg
  const L1 = tube([[128, 668], [66, 560], [48, 470], [98, 356]], 66, 44, 1.02); cloth(g, L1, c, dk, hi, { w: 15, ol: 8 }); clip(g, L1, () => { for (const [q, w] of [[[[24, 466], [50, 476], [72, 466]], 4], [[[28, 494], [50, 492], [66, 482]], 3], [[[60, 590], [84, 586], [104, 572]], 3.4]] as [P[], number][]) ink(g, sp(q, false), w, "#0a2f70", 0.1, 0.6); });
  ski(g, [61, 282], [0.88, -0.475], [0.475, 0.88], 72, 292, 0.86);
  g.save(); g.translate(0, -36);
  // body: he lies on his back, hips to us
  const dome = sp([[30, 830], [48, 680], [104, 596], [182, 556], [258, 550], [336, 568], [396, 626], [420, 710], [424, 830]], true, 12); cloth(g, dome, c, dk, hi, { w: 34, ol: 9, dx: 4, dy: 6 });
  clip(g, dome, () => { ink(g, sp([[92, 640], [112, 690], [108, 740]], false), 4, "#0a2f70", 0.2, 0.2); ink(g, sp([[128, 618], [150, 640]], false), 4, "#0a2f70", 0.2, 0.6); });
  // hip torn open
  clip(g, dome, () => { for (const [x, y, r] of [[300, 660, 200], [170, 690, 60], [250, 580, 50]]) air(g, x, y, r, "150,6,24", 0.36); });
  const hole = jag(sp([[132, 660], [166, 602], [236, 576], [318, 574], [386, 600], [430, 660], [442, 730], [436, 840], [150, 840], [118, 736]], true, 10), 11, 15, 6); fill(g, hole, SKIN); edge(g, hole, "#d23a48", 16, 5); ring(g, hole, 7);
  const meat = jag(sp([[152, 668], [184, 620], [246, 598], [316, 596], [374, 618], [414, 668], [428, 730], [422, 840], [170, 840], [138, 738]], true, 10), 6, 11, 9); flesh(g, meat, 1.15, 14, { fat: 26, ol: 5.5 });
  clip(g, meat, () => { air(g, 285, 670, 80, "40,0,8", 0.85, 0.5, 1.5); });
  halfPelvis(g, 264, 692, 0.84, -1, -0.07, 4, false, true); halfPelvis(g, 306, 686, 0.84, 1, 0.15, 7, true, true);
  // femur of the good leg stays in its socket; torn ligaments across the split
  for (const [a, b, w, s] of [[[256, 650], [312, 642], 6, 1], [[260, 682], [308, 690], 5, 2], [[266, 712], [306, 716], 5, 3]] as [P, P, number, number][]) cord(g, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 7], b], w, s, { ol: 2, c: "#ff8f8c", lo: "#b31c2c", hi: "#ffe1dc" });
  spat(g, 226, 628, 22, 80, 15, { max: 5 }); spat(g, 120, 700, 28, 90, 16, { max: 5 });
  for (const [x, y, l, w] of [[140, 690, 44, 6.5], [176, 614, 26, 5], [116, 760, 40, 6]]) drip(g, x, y, l, w, x);
  g.restore();
  // the torn leg
  g.save(); g.translate(-1, -20);
  const leg = tube([[486, 536], [540, 588], [597, 602], [612, 520], [594, 396]], 74, 44, 1.0), stump = (k: number): P => [486 + k * 0.72, 536 + k * 0.69];
  cloth(g, leg, c, dk, hi, { w: 15, ol: 8 }); clip(g, leg, () => { ink(g, sp([[566, 566], [586, 584], [584, 606]], false), 4.4, "#0a2f70", 0.1, 0.5); ink(g, sp([[584, 560], [598, 572], [600, 590]], false), 3.4, "#0a2f70", 0.1, 0.5); ink(g, sp([[634, 560], [618, 556], [606, 562]], false), 3.4, "#0a2f70", 0.1, 0.6); spat(g, 520, 566, 30, 150, 18, { max: 6 }); air(g, 506, 556, 46, "150,8,26", 0.55); });
  ski(g, [522, 354], [0.5, -0.866], [0.866, 0.5], 112, 186, 0.86);
  const cuff = jag(ell(490, 540, 32, 47, 0.76), 7, 12, 21); fill(g, cuff, hi); ring(g, cuff, 5.5); const sk = jag(ell(487, 537, 27, 41, 0.76), 3, 9, 22); fill(g, sk, SKIN); ring(g, sk, 3.6);
  const cut = jag(ell(485, 535, 23, 36, 0.76), 3, 9, 23); flesh(g, cut, 2.4, 24, { fat: 9, ol: 4.5, n: 34 });
  // femoral head pulled out of its socket
  const nk = tube([[494, 540], [474, 520], [458, 508]], 25, 17); boneFill(g, nk, [0.7, 0.7], 3); ring(g, nk, 5); const ball = ell(450, 500, 20, 19); boneFill(g, ball, [0.7, 0.7], 6); clip(g, ball, () => { air(g, 443, 492, 11, "255,255,255", 0.95); air(g, 458, 512, 15, "196,30,46", 0.6); }); ring(g, ball, 5.5);
  g.restore();
  // the nerve that still holds it, and the torn vessels
  cord(g, [[404, 656], [408, 610], [430, 578], [452, 588], [466, 556], [486, 530]], 13, 2, { c: "#ffd9c6", lo: "#d9606c", ol: 4.6 }); for (const [a, b, w] of [[[426, 582], [412, 558], 2.8], [[444, 588], [462, 606], 3], [[409, 620], [428, 634], 2.8]] as [P, P, number][]) { st(g, sp([a, [(a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 - 3], b], false), w + 3.4, INK); st(g, sp([a, [(a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 - 3], b], false), w, "#ffd9c6"); }
  cord(g, [[410, 672], [440, 662], [458, 680], [454, 698]], 10, 5, { c: "#e8303e", lo: "#8d0a18", hi: "#ff9a98", ol: 3.8 }); drip(g, 454, 698, 24, 6.5, 3);
  g.save(); g.translate(8, -20); cord(g, [[490, 560], [482, 588], [494, 608]], 9, 7, { c: "#e8303e", lo: "#8d0a18", hi: "#ff9a98", ol: 3.6 }); drip(g, 494, 608, 46, 6.5, 4); cord(g, [[506, 566], [518, 584], [514, 600]], 7, 9, { c: "#5a6fd0", lo: "#2b358a", hi: "#c4d0ff", ol: 3.2 }); drip(g, 534, 600, 34, 5.5, 9); g.restore();
  for (const [x, y, r] of [[503, 668, 6.5], [482, 634, 4.5], [540, 646, 4.5]]) { const d = ell(x, y, r * 0.8, r * 1.15); fill(g, d, "#b00f20"); ring(g, d, 2, "#3c040b"); g.beginPath(); g.arc(x - r * 0.25, y - r * 0.3, r * 0.22, 0, 7); g.fillStyle = "#ffb3b3"; g.fill(); }
};

/** half a pelvis with the break running down its middle edge; x, y = the middle of the split */
const brokenPelvis = (g: G, x: number, y: number, s: number, side: number, rot: number, seed: number) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(side * s, s); const r = rng(seed);
  const brk: P[] = side < 0 ? [[-6, 34], [6, 22], [-10, 10], [4, -4], [-14, -18], [2, -30], [-16, -46], [0, -58], [-12, -74], [4, -88], [-6, -104]] : [[6, 34], [-6, 24], [10, 12], [-4, 0], [14, -14], [-2, -28], [12, -40], [20, -54], [8, -66], [22, -78], [14, -98]];
  const q: P[] = [...brk, ...sp([[24, -104], [46, -122], [84, -136], [124, -120], [138, -84], [122, -50], [101, -28], [115, -8], [113, 18], [97, 36], [88, 64], [64, 86], [40, 80], [28, 58], [8, 44]], false, 7)]; boneFill(g, q, [0.6, 0.8], seed);
  clip(g, q, () => { air(g, 86, -84, 46, "150,92,44", 0.55, 1.1, 0.8, 0.5); air(g, 62, -104, 24, "255,255,245", 0.85); g.save(); g.lineJoin = "round"; st(g, brk, 17, "#8d0c1c"); st(g, brk.map(([a, b]) => [a + 6, b] as P), 7, "#d8424c"); g.restore(); for (let i = 0; i < 46; i++) { const k = brk[(r() * brk.length) | 0]; g.beginPath(); g.arc(k[0] + 2 + r() * 9, k[1] + (r() - 0.5) * 11, 0.8 + r() * 1.7, 0, 7); g.fillStyle = i % 3 ? "#ffb9a8" : "#5a0410"; g.fill(); } }); ring(g, q, 5.6 / s, INK, seed);
  for (const [a, b] of [[30, -66], [36, -44], [40, -86]]) { const h = ell(a, b, 5, 6.5, 0.3); fill(g, h, "#5a0410"); ring(g, h, 2.6 / s); } const f = ell(56, 42, 15, 21, -0.3); fill(g, f, "#5a0410"); ring(g, f, 4.4 / s);
  const c = ell(101, 0, 24, 27, -0.15); fill(g, c, "#d8b98a"); ring(g, c, 5.2 / s); const b = ell(103, -2, 18, 20); boneFill(g, b, [0.7, 0.7], 6); clip(g, b, () => air(g, 97, -9, 11, "255,255,255", 0.95)); ring(g, b, 4 / s);
  ink(g, [[96, -126], [86, -106], [98, -94], [82, -76], [90, -60]], 5, INK, 0.05, 0.4); ink(g, [[98, -94], [112, -86]], 3.2, INK, 0.05, 0.5); ink(g, [[brk[6][0] + 10, brk[6][1]], [40, -30], [52, -36], [66, -22]], 4, INK, 0, 0.6); g.restore(); };

/** drop points that double back, so the brush outline has no stray strands */
const resampleClean = (q: P[]): P[] => q.filter((p, i) => { const a = q[(i + q.length - 1) % q.length]; return Math.hypot(p[0] - a[0], p[1] - a[1]) > 5; });

/** one half of the lower body, torn down the middle. m = x of the tear, side = which way the hip points */
const bodyHalf = (g: G, m: number, W: number, side: number, col: Col, seed: number) => { const { c, dk, hi } = col, X = (u: number, y: number): P => [m + side * u, y], lx = 4, line = (q: P[], w: number) => { tr(g, q); g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
  const tear = jag([X(0, 512), X(10, 560), X(-6, 610), X(8, 660), X(-4, 712), X(6, 770), X(0, 860)], 8, 14, seed, false), out = [...tear.slice().reverse(), ...sp([X(6, 503), X(30, 497), X(W * 0.34, 494), X(W * 0.62, 520), X(W * 0.84, 578), X(W * 0.97, 670), X(W, 760), X(W * 1.01, 860)], false, 12)]; const o0 = resampleClean(out.filter((p) => p[1] > 505 || Math.abs(p[0] - m) > 4)), o = side < 0 ? o0 : o0.slice().reverse();
  cloth(g, o, c, dk, hi, { w: 32, ol: 0, dx: lx, dy: 6 }); line(o, 9); clip(g, o, () => { air(g, m + side * 60, 660, 170, "150,6,24", 0.4); ink(g, sp([X(W * 0.86, 640), X(W * 0.8, 690), X(W * 0.84, 750)], false), 4.4, "#0a2f70", 0.2, 0.2); ink(g, sp([X(W * 0.7, 560), X(W * 0.62, 580)], false), 4, "#0a2f70", 0.2, 0.6); });
  const hole = [...tear.slice(2).map(([x, y]) => [x - side * 3, y] as P), ...jag(sp([X(176, 860), X(184, 740), X(174, 650), X(146, 588), X(98, 550), X(40, 532)], false, 10), 10, 15, seed + 2, false)]; const H = resampleClean(hole); fill(g, H, SKIN); edge(g, H, "#d23a48", 15, 5); line(H, 6.5);
  const meat = [...jag([X(6, 536), X(4, 566), X(-14, 612), X(0, 664), X(-12, 716), X(-2, 770), X(-8, 860)], 7, 12, seed + 3, false), ...jag(sp([X(160, 860), X(167, 742), X(158, 660), X(132, 604), X(90, 570), X(38, 552)], false, 10), 6, 12, seed + 4, false)]; flesh(g, meat, 1.4, seed + 5, { fat: 20, ol: 0, n: 130 }); line(meat, 5.5); };

/** v2: he is split at the pelvis. The leg stays on its own half of the hips; only nerves and vessels cross the gap */
const skierSplit = (g: G, col: Col) => { const { c, dk, hi } = col, fold = "#0a2f70";
  spat(g, 330, 610, 44, 210, 3, { sx: 0.9, sy: 1.5, max: 7 }); spat(g, 330, 470, 34, 60, 8, { max: 5 });
  // left half, on its leg
  const L1 = tube([[128, 660], [70, 556], [48, 466], [98, 356]], 68, 44, 1.02); cloth(g, L1, c, dk, hi, { w: 15, ol: 8 }); clip(g, L1, () => { for (const [q, w] of [[[[24, 466], [50, 476], [72, 466]], 4], [[[28, 494], [50, 492], [66, 482]], 3]] as [P[], number][]) ink(g, sp(q, false), w, fold, 0.1, 0.6); }); ski(g, [61, 282], [0.88, -0.475], [0.475, 0.88], 72, 292, 0.86);
  g.save(); g.translate(0, -28); bodyHalf(g, 262, 246, -1, col, 6); brokenPelvis(g, 262, 664, 0.98, -1, 0.04, 4); g.restore();
  // right half: the hip, the bone and the whole leg, pulled away
  const R1 = tube([[520, 660], [574, 566], [608, 478], [590, 372]], 68, 44, 1.02); cloth(g, R1, c, dk, hi, { w: 15, ol: 8 }); clip(g, R1, () => { for (const [q, w] of [[[[582, 476], [606, 486], [630, 476]], 4], [[[590, 504], [606, 502], [624, 492]], 3]] as [P[], number][]) ink(g, sp(q, false), w, fold, 0.1, 0.6); }); ski(g, [521, 332], [0.5, -0.866], [0.866, 0.5], 112, 186, 0.86);
  g.save(); g.translate(0, -28); g.translate(440, 760); g.rotate(0.13); g.translate(-440, -760); bodyHalf(g, 392, 196, 1, col, 16); brokenPelvis(g, 392, 662, 0.98, 1, 0.02, 7); g.restore();
  // what still holds the halves together
  g.save(); g.translate(0, -28); const thread = (q: P[], w: number) => { st(g, sp(q, false), w + 3.4, INK); st(g, sp(q, false), w, "#ffd9c6"); };
  cord(g, [[256, 700], [300, 716], [346, 706], [392, 694]], 9, 11, { c: "#e8303e", lo: "#8d0a18", hi: "#ff9a98", ol: 3.6 }); drip(g, 330, 714, 26, 6, 3);
  cord(g, [[248, 566], [280, 588], [292, 616], [286, 640]], 10, 5, { c: "#e8303e", lo: "#8d0a18", hi: "#ff9a98", ol: 3.8 }); drip(g, 286, 640, 40, 7, 4); cord(g, [[424, 580], [400, 596], [388, 622]], 8, 9, { c: "#5a6fd0", lo: "#2b358a", hi: "#c4d0ff", ol: 3.4 }); drip(g, 388, 622, 36, 5.5, 9);
  cord(g, [[244, 622], [286, 652], [322, 640], [356, 654], [406, 628]], 15, 2, { c: "#ffd9c6", lo: "#d9606c", ol: 5 }); thread([[300, 650], [308, 676], [298, 694]], 3); thread([[340, 646], [336, 620], [346, 600]], 3); thread([[368, 648], [378, 672]], 2.8);
  for (const [x, y, l, w] of [[118, 700, 40, 6], [270, 744, 30, 6]]) drip(g, x, y, l, w, x);
  for (const [x, y, r] of [[318, 560, 6], [338, 530, 4.5], [306, 510, 4], [352, 574, 4.5]]) { const d = ell(x, y, r * 0.85, r * 1.1); fill(g, d, "#b00f20"); ring(g, d, 2, "#3c040b"); }
  spat(g, 214, 600, 22, 60, 15, { max: 5 }); spat(g, 100, 680, 28, 90, 16, { max: 5 }); spat(g, 540, 660, 26, 90, 18, { max: 5 }); g.restore(); };


const main = async () => { const [out, ...vs] = process.argv.slice(2); K.v = 2;
  for (const v of vs.length ? vs : ["E"]) { const cv = createCanvas(1280 * K.v, 720 * K.v), g: G = cv.getContext("2d"); g.scale(K.v, K.v); g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1280, 720);
    if (v === "D" || v === "E") { skierSplit(g, BLUE); if (v === "D") pancake(g); else wingsuit(g); } else { skier(g, { face: v !== "C", col: BLUE }); if (v === "B") { g.save(); g.translate(955, 724); g.scale(1.1, 1.1); g.translate(-955, -724); snowboarder(g); g.restore(); } else wingsuit(g); }
    words(g, "SKIING", v === "D" || v === "E" ? 318 : 300, 122, 118, 3); words(g, v === "B" ? "SNOWBOARDING" : "WINGSUIT", v === "B" ? 940 : v === "D" ? 968 : 962, 122, v === "B" ? 104 : 118, 5);
    writeFileSync(`${out}/thumb_${v}.png`, cv.toBuffer("image/png")); console.log(v); } };
main();
