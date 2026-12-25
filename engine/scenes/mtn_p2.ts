// Part 2 (53.9–105.1 s): Sutton's impact, what it did, the investigation.
import { Pen, rad, P2, INK, rnd, curve } from "../toon";
import * as C from "../cast";
import { applyCam, G, W, H, Fig, Cam, clamp, lin, ease, easeOut, easeIn, back, keys, twos, noise1, talking, drawPlate, figLayer, drawFig, drawPaper, flash, vignette, speedLines, splat, shockLines, grade, desat, mixN, hasPlate } from "../lib";
import { flyer, RED, GREY, puff, boom, blurPlate, ledge, pow } from "../flyer";
import { npc, person, brokenPilot, dna, tower, melon, melonBurst, laptop, spray } from "../props";
import { host, heli, wingFig, SUN } from "./mtn_p1";
type Shot = { a: number; b: number; draw: (g: G, t: number, k: number) => void };
type Crop = [number, number, number, number];
const RIDGE: Crop = [0.25, 0.6, 0.65, 1.0], ROCK: Crop = [0.27, 0.76, 0.47, 0.96], SLOPE: Crop = [0.04, 0.45, 0.59, 1.0];
const S = (a: number, b: number, draw: Shot["draw"]): Shot => ({ a, b, draw });
export const IMP = 63.35;
const rockPlate = (g: G, c: Cam) => hasPlate("raw6") ? drawPlate(g, "raw6", c) : drawPlate(g, "raw4", c, { crop: ROCK });
const RP: P2[] = [[0, 900], [150, 850], [270, 905], [420, 830], [570, 890], [720, 800], [870, 880], [1010, 845], [1200, 905], [1360, 822], [1520, 880], [1700, 846], [1900, 900], [1900, 1300], [0, 1300]];
const rocks = (g: G, t: number, sp: number, dy: number) => { const off = (t * sp) % 1900; for (const o of [-off, 1900 - off, 3800 - off]) ledge(g, "raw4", ROCK, RP, o, dy, 1.35); };

const SH: Shot[] = [
// his line sinks while the friend stays high
S(53.9, 56.0, (g, t, k) => { drawPlate(g, "raw4", { cx: 800 + 340 * k, cy: 500 + 70 * k, z: 1.35 }); const tc = twos(t);
  flyer(g, { suit: GREY, x: 700 + 100 * k, y: 300 + 14 * Math.sin(tc * 3), s: 0.72, rot: -2, t: tc, expr: tc < 55 ? "calm" : "plain", look: 0.3 });
  flyer(g, { suit: RED, x: 960 + 140 * k, y: 470 + 260 * ease(k) + 10 * Math.sin(tc * 3), s: 1.25, rot: 3 + 9 * k, t: tc + 1, expr: tc < 55.1 ? "calm" : "plain", look: 0.8, blink: tc > 54.5 && tc < 54.6 ? 1 : 0 });
  speedLines(g, t, 185, 0.5, "255,255,255", 13); vignette(g, 0.3); }),
S(56.0, 58.0, (g, t, k) => { const tc = twos(t); blurPlate(g, "raw4", { cx: 700 + 500 * k, cy: 640, z: 2.0 }, 200, 0, RIDGE); // the rocks rise to meet him
  rocks(g, t, 2300, 60 - 190 * ease(k)); flyer(g, { suit: RED, x: 980, y: 480 + 40 * k + 12 * noise1(tc * 4, 1), s: 1.5, rot: 5 + 3 * noise1(tc * 3, 2) - 9 * lin(t, 57.3, 57.9), t: tc, expr: tc < 56.7 ? "plain" : tc < 57.2 ? "nervous" : "shock", look: 0.6, flail: tc > 57.2 ? 0.5 : 0 });
  for (let i = 0; i < 12; i++) { const a = (t * 2.6 + rnd(8, i)) % 1; puff(g, "dust", 900 - 1100 * a, 800 - 60 * a * rnd(9, i), 30 + 80 * a, 0.6 * (1 - a), i); } speedLines(g, t, 180, 0.8, "255,255,255", 14); vignette(g, 0.35 + 0.2 * k, "40,0,0"); }),
// faster and faster: his face in the wind
S(58.0, 60.3, (g, t, k) => { const tc = twos(t); blurPlate(g, "raw4", { cx: 700 + 520 * k, cy: 560, z: 1.6, r: 3 * Math.sin(t * 5) }, 340, 20, RIDGE);
  flyer(g, { suit: RED, x: 860 + 14 * noise1(t * 30, 1), y: 560 + 14 * noise1(t * 30, 4), s: 3.4 + 0.5 * k, rot: 4 * noise1(tc * 4, 2), t: tc * 1.6, expr: tc < 58.7 ? "nervous" : "fear", look: tc % 0.6 < 0.3 ? 1 : 0.5, flap: 2, flail: 0.3 }); speedLines(g, t, 180, 1.6, "255,255,255", 15); vignette(g, 0.5, "40,0,0"); }),
S(60.3, 62.45, (g, t, k) => { const q = easeIn(k), tc = twos(t); blurPlate(g, "raw4", { cx: 960, cy: 540 + 60 * q, z: 1.05 + 1.1 * q, r: 2 * Math.sin(t * 9) }, 30 + 40 * q, 30, ROCK); // over his shoulder: the ridge
  flyer(g, { suit: RED, x: mixN(560, 980, q), y: mixN(420, 600, k) + 12 * noise1(tc * 6, 2), s: mixN(1.6, 0.95, k), rot: 10 + 8 * noise1(tc * 5, 2), t: tc, expr: "shock", look: 1, flail: 1 }); speedLines(g, t, 195, 1.4, "255,255,255", 21); vignette(g, 0.4 + 0.3 * k, "50,0,0"); }),
S(62.45, IMP, (g, t, k) => { rockPlate(g, { cx: 960, cy: 560, z: 1.25 + 0.05 * k }); desat(g, 0.75); // time stops a metre before the rock
  flyer(g, { suit: RED, x: 640 + 190 * k + 260 * easeIn(lin(t, 63.15, IMP)), y: 560 + 20 * k, s: 1.7, rot: 9, t: 62.4 + (t - 62.4) * 0.12, expr: "fear", look: 1 }); vignette(g, 0.65, "40,0,0"); }),
S(IMP, 64.95, (g, t) => { const k = t - IMP, sh = 46 * Math.exp(-k * 4.5); rockPlate(g, { cx: 960 + sh * noise1(t * 80, 1), cy: 560 + sh * noise1(t * 80, 6), z: 1.3 });
  if (k > 0.05) { splat(g, 1150, 600, 210, lin(k, 0.05, 0.3), 3, 0.2); splat(g, 960, 760, 70, lin(k, 0.1, 0.4), 8); } boom(g, "dust", 1130, 610, k, 1.7, -1, 5); boom(g, "dust", 1130, 610, k * 0.8, 1.1, 1, 25); spray(g, 1130, 600, k, 1.3, Math.PI, 4, 40);
  g.save(); g.translate(1100 - 760 * k, 520 - 1000 * k + 1250 * k * k); g.rotate(-k * 13); g.translate(-300, 0); C.helmet(new Pen(g), { a: 90, b: 90, hc: 0, u: 1.8 } as any, RED.helmet, RED.stripe); g.restore();
  for (let i = 0; i < 6; i++) { g.save(); g.translate(1130 - (300 + 500 * rnd(3, i)) * k, 580 - (200 + 700 * rnd(4, i)) * k + 420 * k * k); g.rotate(k * 7 + i); g.fillStyle = "#d4262c"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, -20); g.lineTo(44, -34 + 14 * Math.sin(t * 20 + i)); g.lineTo(30, 26); g.lineTo(-20, 34); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  pow(g, 1130, 600, lin(k, 0, 0.42), 2.4, 3); if (k < 0.067) flash(g, 1); grade(g, "#ff2a2a", 0.4 * Math.exp(-k * 3), "multiply"); vignette(g, 0.4); }),
// the fifty-storey drop, with a watermelon
S(64.95, 66.75, (g, t, k) => { drawPaper(g, t); const tc = twos(t), up = easeOut(lin(tc, 64.95, 65.3)); figLayer(g, [host(t, "smug", "talkStern", { look: -0.7, arms: [{ hand: [200, 590], bend: 0.7, front: true }, { hand: [400, 590], bend: 0.7, front: true }] }, 960, 1290 + 500 * (1 - up))], undefined, { cx: 960, cy: 545, z: 1.05 + 0.06 * k }); melon(g, 960, 850 + 520 * (1 - up) - 8 * Math.abs(Math.sin(tc * 5)), 112, 0.12 * Math.sin(tc * 6)); }),
S(66.75, 72.95, (g, t) => { drawPaper(g, t); const tc = twos(t), F = 50, fh = 118, H0 = F * fh, d0 = 68.1, d1 = 71.95, q = clamp((t - d0) / (d1 - d0)), fall = q * q, camY = t < d0 ? -H0 - 40 : -H0 + fall * H0 - 260, cy = Math.min(-330, camY) , sh = t > d1 ? 30 * Math.exp(-(t - d1) * 5) : 0;
  g.save(); g.translate(sh * noise1(t * 70, 1), 540 - cy + sh * noise1(t * 70, 5)); const p = new Pen(g);
  p.poly([[-100, 0], [2100, 0], [2100, 500], [-100, 500]], "#8d8a86", 10); for (let i = 0; i < 24; i++) p.stroke([[i * 90, 30 + 60 * rnd(2, i)], [i * 90 + 50, 40 + 60 * rnd(3, i)]], 5, "#6b6864"); tower(g, 560, 0, F, fh);
  for (let i = 0; i < 14; i++) { const y = -500 - i * 430; g.fillStyle = "rgba(255,255,255,0.9)"; g.strokeStyle = INK; g.lineWidth = 5; const x = 1300 + 480 * rnd(7, i); g.beginPath(); g.ellipse(x, y, 110, 34, 0, 0, 7); g.ellipse(x + 40, y - 26, 60, 36, 0, 0, 7); g.fill(); }
  const mx = 1010, my = -H0 - 110 + fall * (H0 + 50);
  { const th = tc >= d0, lean = th ? 9 * easeOut(lin(tc, d0, d0 + 0.25)) : 0; // he stays on the roof: the camera leaves him, he never disappears
    drawFig(g, { ...host(t, th ? "smug" : "smug", "talkCalm", { look: tc > 67.6 ? 0.8 : 0, facing: 0.4, tilt: lean, arms: th ? [{ hand: [170, 640], bend: 0.7 }, { hand: [560, 420 + 50 * lin(tc, d0, d0 + 0.3)], bend: 0.2, front: true }] : [{ hand: [170, 640], bend: 0.7 }, { hand: [500, 480], bend: 0.3, front: true }] }, 610, -H0 - 26, 0.62) }); }
  if (t < d1) melon(g, mx + (t < d0 ? -195 : 0) * (t < d0 ? 1 : 1 - lin(t, d0, d0 + 0.15)), t < d0 ? -H0 - 360 : my - 230 * (1 - lin(t, d0, d0 + 0.4)), 62, q * 16); else melonBurst(g, mx, -10, t - d1);
  g.restore(); if (t > d0 && t < d1) { speedLines(g, t, -90, 0.2 + 1.3 * q, "90,70,60", 9); } if (t >= d1) { pow(g, mx, 850, lin(t, d1, d1 + 0.35), 1.6, 6); if (t < d1 + 0.05) flash(g, 0.9); } }),
// nothing but fabric
S(72.95, 79.15, (g, t, k) => { drawPaper(g, t); const tc = twos(t), z = ease(lin(t, 75.5, 76.1)), rock = easeOut(lin(tc, 75.6, 76.2)); g.save(); applyCam(g, { cx: mixN(960, 1090, z), cy: 545, z: mixN(1.0, 1.22, z) + 0.02 * k });
  flyer(g, { suit: RED, x: 850, y: 560 + 10 * Math.sin(tc * 3), s: 1.75, rot: 0, t: tc, expr: tc < 74 ? "calm" : tc < 76 ? "plain" : "nervous", look: tc > 75.8 ? 1 : 0, flap: 0.8 });
  // knocks on him: no frame, no padding (a hand testing the suit)
  g.save(); g.translate(760 * (1 - rock), 0); ledge(g, "raw4", ROCK, [[1400, -60], [1330, 160], [1420, 330], [1290, 520], [1380, 700], [1300, 900], [1370, 1200], [2100, 1200], [2100, -60]]); const p = new Pen(g); p.poly([[1400, -60], [1330, 160], [1420, 330], [1290, 520], [1380, 700], [1300, 900], [1370, 1200], [2100, 1200], [2100, -60]], null, 10); g.restore();
  if (t > 77.25) { const a = back(lin(tc, 77.25, 77.6)), P: P2[] = [], Q: P2[] = []; for (let i = 0; i <= 14; i++) { const y = 310 + 480 * (i / 14) * a, x = 1125 + 26 * Math.sin(i * 0.8 + tc * 11); P.push([x, y]); Q.unshift([x + 15, y]); } p.poly([...P, ...Q], "#d4262c", 7); const hx = 1240 - 90 * lin(tc, 78.1, 78.3); p.stroke([[1700, 980], [1480, 760], [hx, 560]], 22, INK); p.stroke([[1700, 980], [1480, 760], [hx, 560]], 13, "#22375c"); p.dot(hx, 560, 16); }
  g.restore(); }),
S(79.15, 80.35, (g, t) => { const k = t - 79.15; g.fillStyle = "#c9141f"; g.fillRect(0, 0, W, H); const cv = g; g.save(); rockPlate(g, { cx: 960, cy: 560, z: 1.3 }); desat(g, 1); grade(g, "#d01522", 0.85, "multiply"); g.restore(); // the hit again, one frozen red frame
  flyer(g, { suit: { ...RED, col: "#141014", skin: "#141014", stripe: "#141014", helmet: "#141014" }, x: 960 + 40 * noise1(t * 50, 1) * Math.exp(-k * 4), y: 590, s: 1.9, rot: 14, t: 79, expr: "calm" }); shockLines(g, 1200, 610, 120, 720, lin(k, 0, 0.4), 22); if (k < 0.067) flash(g, 1); vignette(g, 0.6); if (t > 80.05) flash(g, 1, "#000"); }),
S(80.35, 81.45, (g) => { flash(g, 1, "#000"); }),
// what it did to him
S(81.45, 86.2, (g, t, k) => { const c: Cam = { cx: 960, cy: 555, z: 1.12 + 0.16 * ease(k) }; rockPlate(g, c); g.save(); applyCam(g, c); brokenPilot(g, 960, 540, 1.02, easeOut(lin(t, 81.45, 82.2)) * 0.8 + 0.2, twos(t));
  if (t > 84.0) { const tc = twos(t), up = easeOut(lin(tc, 84.0, 84.4)); } g.restore(); for (let i = 0; i < 10; i++) { const a = (t * 0.25 + i / 10) % 1; puff(g, "dust", 200 + 1700 * rnd(3, i), 1000 - 500 * a, 90 + 120 * a, 0.35 * (1 - a), i); } if (t < 81.55) flash(g, 1 - lin(t, 81.45, 81.55), "#000"); vignette(g, 0.55, "20,0,0"); }),
S(86.2, 87.25, (g, t, k) => { const c: Cam = { cx: 985, cy: 420, z: 2.7 + 0.12 * k }; rockPlate(g, { cx: 985, cy: 470, z: 2.7 }); g.save(); applyCam(g, c); brokenPilot(g, 960, 540, 1.02, 1, twos(t)); g.restore(); vignette(g, 0.6, "30,0,0"); }),
S(87.25, 88.35, (g, t, k) => { const c: Cam = { cx: 940, cy: 610, z: 1.75 + 0.1 * k }; rockPlate(g, { cx: 940, cy: 590, z: 1.75 }); g.save(); applyCam(g, c); brokenPilot(g, 960, 540, 1.02, 1, twos(t)); g.restore(); vignette(g, 0.6, "30,0,0"); }),
S(88.35, 92.2, (g, t, k) => { drawPaper(g, t); const tc = twos(t), m = lin(t, 90.0, 91.6), done = tc > 91.6; dna(g, 1290, 560, 880, t, m); // the DNA test
  const cop = person(npc(702, "#2c4a7c", { hat: "cap", cap: "#22375c" }), 640, 1230, 1.05, { facing: 0.4, look: done ? 0 : 1, expr: done ? "stern" : tc < 89.6 ? "plain" : "locked", arms: [{ hand: [170, 640], bend: 0.7 }, { hand: [470, 430 + 8 * Math.sin(tc * 5)], bend: 0.5, front: true, item: (p: Pen, h: P2) => { p.poly([[h[0] - 13, h[1] - 110], [h[0] + 13, h[1] - 110], [h[0] + 13, h[1] - 8], [h[0], h[1] + 8], [h[0] - 13, h[1] - 8]], "#e6f0f6", 5); p.poly([[h[0] - 11, h[1] - 60], [h[0] + 11, h[1] - 60], [h[0] + 11, h[1] - 9], [h[0], h[1] + 5], [h[0] - 11, h[1] - 9]], "#a30f1d", 0); } }], tilt: done ? 4 : 0 }, { shadow: 0 });
  figLayer(g, [cop], undefined, { cx: 960, cy: 545, z: 1.0 + 0.05 * k }); if (done) { flyerIcon(g, 1290, 560, back(lin(tc, 91.6, 91.85))); } }),
S(92.2, 94.4, (g, t, k) => { drawPlate(g, "raw3", { cx: 930 + 40 * k, cy: 540, z: 1.08 }, { crop: SLOPE }); const tc = twos(t); // frame by frame on a laptop in the field
  figLayer(g, [person(npc(711, "#2c4a7c", { hat: "cap", cap: "#22375c" }), 450, 1130, 0.86, { facing: 0.4, look: 1, expr: tc < 93.2 ? "stern" : "locked", arms: [{ hand: [180, 560], bend: 0.7 }, { hand: [330, 470], bend: 0.9, front: true }] }), person(npc(724, "#d8362c", { hat: "knit", knit: "#2f3546" }), 1500, 1130, 0.86, { facing: -0.4, look: -1, expr: "nervous", arms: [{ hand: [110, 430], bend: 0.5, finger: rad(180) }, { hand: [430, 660], bend: 0.7 }] })], SUN);
  laptop(g, 970, 930, 1.0, (q) => { const f = Math.floor((t - 92.2) * 6) / 6; drawPlate(q, "raw4", { cx: 800 + 160 * f, cy: 640, z: 1.6 }, { crop: RIDGE }); flyer(q, { suit: RED, x: 500 + 330 * f, y: 420 + 130 * f, s: 1.5, rot: 10, t: f * 3, expr: "calm" }); q.fillStyle = "rgba(255,255,255,0.09)"; q.fillRect(0, ((t * 700) % 1300) - 150, W, 90); }); vignette(g, 0.3); }),
S(94.4, 96.5, (g, t, k) => { drawPlate(g, "raw4", { cx: 900 + 90 * k, cy: 640, z: 1.45 }, { crop: RIDGE }); const tc = twos(t); g.save(); g.lineCap = "round"; // warm air rising off the slope pushes him
  for (let i = 0; i < 15; i++) { const a = (t * 0.6 + i / 15) % 1, x = 150 + i * 118, y = 1050 - 760 * a, L: P2[] = []; for (let j = 0; j <= 16; j++) L.push([x + 26 * Math.sin(j * 0.6 + t * 5 + i), y + j * 17]); const p = new Pen(g); g.globalAlpha = 0.75 * Math.sin(a * Math.PI); p.stroke(L, 22, i % 2 ? "#ff9a3a" : "#ff6a2a"); p.stroke(L, 8, "#ffe0a0"); } g.restore();
  flyer(g, { suit: RED, x: 560 + 700 * k, y: 470 - 90 * Math.sin(k * 3.1) + 26 * Math.sin(tc * 7), s: 1.05, rot: -14 * Math.cos(k * 3.1) + 7 * noise1(tc * 5, 2), t: tc, expr: "nervous", flail: 0.3 }); vignette(g, 0.3); }),
// a few feet
S(96.5, 101.25, (g, t, k) => { const tc = twos(t), z = ease(lin(t, 98.9, 99.7)), dz = 30 * ease(lin(t, 98.2, 100.6)); g.save(); applyCam(g, { cx: mixN(960, 900, z), cy: mixN(540, 690, z), z: mixN(1, 1.85, z) }); blurPlate(g, "raw4", { cx: 700 + 500 * k, cy: 640, z: 2.0 }, 130, 0, RIDGE); rocks(g, t, 520, 30 - dz);
  flyer(g, { suit: RED, x: 960, y: 500 + 34 * k + 8 * Math.sin(tc * 3), s: 1.35, rot: 1.5 * noise1(tc, 1), t: tc * 0.5, expr: tc < 98.6 ? "calm" : "locked", look: 0.8 }); g.save(); g.globalAlpha = 0.4; g.fillStyle = "#120c18"; g.beginPath(); g.ellipse(840, 880, 260, 16, 0, 0, 7); g.fill(); g.restore(); g.restore();
  const hb = Math.max(0, Math.sin(t * 7)) ** 6; vignette(g, 0.35 + 0.25 * z * hb, "50,0,0"); }),
S(101.25, 105.15, (g, t, k) => { drawPaper(g, t); const tc = twos(t), l = ease(lin(t, 102.6, 103)), bad = tc > 104.3; figLayer(g, [host(t, bad ? "gulp" : "smug", tc < 102.4 ? "talkStern" : "talkNervous", { look: tc > 103.2 ? -1 : 0, tilt: -6 * l, arms: tc < 102.4 ? [{ hand: [190, 560], bend: 0.8, front: true }, { hand: [410, 560], bend: 0.8, front: true }] : bad ? [{ hand: [250, 500], bend: 0.8, front: true }, { hand: [350, 500], bend: 0.8, front: true }] : [{ hand: [170, 640], bend: 0.7 }, { hand: [480, 280], bend: 0.5, finger: rad(-80) }] })], undefined, { cx: 960, cy: mixN(550, 460, l), z: mixN(1.05, 1.38, l) }); }),
];
const flyerIcon = (g: G, x: number, y: number, a: number) => { g.save(); g.translate(x, y); g.scale(a, a); g.fillStyle = "#fbfaf4"; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 210, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 210, 0, 7); g.clip(); g.fillStyle = "#cfe0ee"; g.fillRect(-220, -220, 440, 440); drawFig(g, wingFig(0, 520, 0.95, 0, { expr: "calm" })); g.restore(); };
export const SHOTS2 = SH;
export const JOLT2 = [IMP, 71.95, 79.15, 81.45];
