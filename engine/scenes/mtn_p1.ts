// Mountain incidents, part 1 (0–54 s): hook, host, title #3, Sutton's "normal". Voice clock = projects/mountain-deaths/full/voice/full.mp3.
import { Pen, rad, P2, INK, rnd } from "../toon";
import * as C from "../cast";
import { applyCam, G, W, H, Fig, Cam, clamp, lin, ease, easeOut, easeIn, back, keys, twos, noise1, talking, drawPlate, drawCutout, figLayer, drawFig,
  drawTitle, drawStamp, drawPaper, flash, vignette, grain, speedLines, snowFx, camFlashes, burst, shockLines, grade, desat, mixN } from "../lib";
import { flyer, RED, GREY, puff, boom, blurPlate, ledge, pelvis, pow } from "../flyer";
import { drawVolcano } from "../volcano";
import { hurt, HITANG } from "../props";

export const DURATION = 54.3;
export const PLATES = ["raw0", "raw1", "raw2", "raw3", "raw4", "raw5"];
type Shot = { a: number; b: number; draw: (g: G, t: number, k: number) => void };
type Crop = [number, number, number, number];
export const NIGHT: [string, number] = ["#26305e", 0.16], COLD: [string, number] = ["#9fb4d0", 0.1], SUN: [string, number] = ["#ffe6b0", 0.06];
export const RIDGE: Crop = [0.25, 0.6, 0.65, 1.0], ROCK: Crop = [0.27, 0.76, 0.47, 0.96], SUMMIT: Crop = [0.54, 0.22, 0.875, 0.555], FACE: Crop = [0.3, 0.02, 0.84, 0.56], CLIFF: Crop = [0.66, 0.2, 0.9, 0.44], SLOPE: Crop = [0.04, 0.45, 0.59, 1.0], NET: Crop = [0.55, 0.2, 1.0, 0.65];
const HIT = 3.5;

// ===== HOOK 1: the pilot vs the mountain =====
const h1: Shot = { a: 0, b: 2.05, draw: (g, t, k) => { // beside him, rocks tearing past; the smile dies
  blurPlate(g, "raw4", { cx: 700 + 520 * k, cy: 520 + 70 * k, z: 1.4 + 0.25 * k, r: -4 + 5 * k }, 150, -10, RIDGE);
  speedLines(g, t, 180, 0.8, "255,255,255", 17);
  const tc = twos(t), fear = tc > 1.0;
  flyer(g, { suit: RED, x: 1010 + 40 * noise1(tc * 2, 1) + 60 * k, y: 560 + 30 * noise1(tc * 2.4, 4) + 40 * k, s: 1.75 + 0.35 * easeIn(k), rot: 4 + 5 * noise1(tc * 2, 2) + 8 * k, t: tc, expr: tc < 0.55 ? "grin" : tc < 1.0 ? "plain" : "shock", look: 1, flail: fear ? 0.5 : 0 });
  vignette(g, 0.4);
} };
const h1b: Shot = { a: 2.05, b: HIT, draw: (g, t, k) => { // from behind the ridge: the wall fills the frame
  const kk = easeIn(k), z = 1.05 + 1.3 * kk;
  blurPlate(g, "raw4", { cx: 960, cy: 540 + 60 * kk, z }, 40 * kk, 20 * kk, ROCK, 4);
  const tc = twos(t), q = easeIn(clamp((tc - 2.05) / (HIT - 2.05)));
  flyer(g, { suit: RED, x: mixN(400, 1130, 0.35 * k + 0.65 * q), y: mixN(300, 600, k) + 14 * noise1(tc * 5, 2), s: mixN(1.5, 1.0, q), rot: 12 + 7 * noise1(tc * 4, 2), t: tc, expr: "shock", look: 1, flail: 1 });
  speedLines(g, t, 195, 1.2 + k, "255,255,255", 21); vignette(g, 0.35 + 0.3 * k, "40,0,0");
} };
const h1c: Shot = { a: HIT, b: 4.02, draw: (g, t) => {
  const k = t - HIT, sh = 34 * Math.exp(-k * 6);
  drawPlate(g, "raw4", { cx: 960 + sh * noise1(t * 80, 1), cy: 600 + sh * noise1(t * 80, 6), z: 2.0 }, { crop: ROCK });
  boom(g, "dust", 1130, 600, k, 1.5, -1, 5);
  g.save(); g.translate(1130 - 900 * k, 560 - 900 * k + 1500 * k * k); g.rotate(-k * 14); g.translate(-300, 0); // his helmet spins out of the dust
  C.helmet(new Pen(g), { a: 100, b: 100, hc: 0, u: 2 } as any, RED.helmet, RED.stripe); g.restore();
  pow(g, 1130, 600, lin(k, 0, 0.32), 2.0, 3); if (k < 0.067) flash(g, 1); grade(g, "#ff2a2a", 0.3 * Math.exp(-k * 5), "multiply");
} };

// ===== HOOK 2: the avalanche =====
// she wore a helmet, a beacon and an airbag that day (on record), so on the mountain she has the helmet; the beanie is for the podium
export const BALET_H: C.Who = { ...C.BALET, o: { ...C.BALET.o, hat: null } };
export const board = (p: Pen) => { p.poly([...Array(20)].map((_, i) => { const a = (i / 20) * Math.PI * 2; return [300 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.5 * 205, 992 + Math.sin(a) * 20] as P2; }), "#e8483a", 8); p.stroke([[150, 992], [450, 992]], 7, "#ffe08a"); };
export const balet = (x: number, y: number, s: number, rot: number, expr: string, arms: any, crouch = 0.5, look = 0): Fig => ({ who: BALET_H, x, y, s, rot, opts: { expr: expr as any, mode: "stand", crouch, facing: 0.3, look, arms }, behind: (p) => board(p), front: (p, L) => C.helmet(p, L, "#f3cf3e", "#2a9d96") });
const h2a: Shot = { a: 4.02, b: 5.55, draw: (g, t, k) => {
  const cam: Cam = { cx: 960 + 60 * k, cy: 480 + 130 * k, z: 1.12 + 0.12 * k };
  drawPlate(g, "raw1", cam, { crop: FACE });
  g.save(); applyCam(g, cam); const tc = twos(t), front = mixN(130, 560, easeIn(k) * 0.5 + k * 0.5);
  for (let i = 0; i < 95; i++) { const dep = rnd(1, i), y = front - dep * 520 + 34 * Math.sin(t * 5 + i), w = 130 + 210 * lin(y, 0, 700); // the wall of snow pouring down the couloir
    puff(g, "snow", 1265 - 0.42 * (y - 150) + (rnd(2, i) - 0.5) * 2 * w, y, (55 + 80 * rnd(3, i)) * (0.7 + 0.7 * lin(y, 0, 700)), 0.92, i, t * (rnd(4, i) - 0.5) * 3); }
  g.restore();
  const x = mixN(1190, 1060, k), y = mixN(640, 985, k) + 8 * Math.sin(tc * 14), pan = 0.05 * Math.sin(tc * 8);
  for (let i = 0; i < 14; i++) { const a = (t * 3 + i / 14) % 1; puff(g, "snow", x + 40 + 170 * a, y - 10 - 90 * a * rnd(9, i), 20 + 55 * a, 0.8 * (1 - a), i + 40); }
  figLayer(g, [balet(x, y, 0.42 + 0.22 * k, -17 + 60 * pan, tc < 4.6 ? "grin" : "shock", [{ hand: [70, 420 - 40 * Math.sin(tc * 16)], bend: 0.4 }, { hand: [540, 400 + 40 * Math.sin(tc * 16)], bend: 0.4 }], 0.5, tc < 4.6 ? 0 : 1)], COLD);
  snowFx(g, t, 60, -200, 9, 0.7); vignette(g, 0.35);
} };
export const HITS = [6.28, 7.42, 8.38];
const h2b: Shot = { a: 5.55, b: 9.22, draw: (g, t) => { // inside the slide: thrown from one rock band onto the next
  const seg = HITS.filter((h) => t >= h).length, last = seg ? HITS[seg - 1] : 5.55, next = HITS[seg] ?? 9.6, since = t - last, kk = lin(t, last, next), sd = seg % 2 ? 1 : -1;
  const sh = seg ? 30 * Math.exp(-since * 7) : 0;
  blurPlate(g, "raw1", { cx: 960 + 120 * sd * kk + sh * noise1(t * 70, 2), cy: 300 + 480 * ((t * 0.55) % 1), z: 1.75, r: sd * 5 }, 10, 190, CLIFF, 6);
  for (let i = 0; i < 46; i++) { const a = (t * (0.9 + 0.7 * rnd(21, i)) + rnd(22, i)) % 1; puff(g, "snow", rnd(23, i) * 2200 - 140, 1400 - 1800 * a, 150 + 170 * rnd(24, i), 0.7, i, t + i); }
  // the next rock band sweeping up, hit at `next`
  const L = (h: number, i: number) => { const d = t - h; if (d < -0.42 || d > 0.5) return; const oy = d < 0 ? -d * 1900 : -d * 1500, left = i % 2 === 0; const P: P2[] = left ? [[-60, 860], [220, 800], [520, 870], [800, 800], [1060, 880], [1240, 850], [1330, 1010], [1220, 1830], [-60, 1830]] : [[1980, 820], [1700, 790], [1420, 870], [1100, 810], [860, 880], [700, 860], [600, 1020], [720, 1830], [1980, 1830]];
    ledge(g, "raw1", CLIFF, P, 0, oy, 2.4); g.save(); g.translate(0, oy); g.strokeStyle = "rgba(245,250,255,0.95)"; g.lineWidth = 26; g.lineJoin = "round"; g.beginPath(); P.slice(0, 6).forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
  HITS.forEach(L);
  const tc = twos(t), sn = tc - last, from = seg ? HITANG[seg - 1] : HITANG[0] - sd * 330, dl0 = (((HITANG[seg] - from) * sd) % 360 + 360) % 360, rot = from + sd * (dl0 < 150 ? dl0 + 360 : dl0) * clamp(sn / (next - last)), sq = seg && since < 0.1 ? 0.78 : 1;
  const x = 960 + sd * 170 * Math.sin(clamp(kk) * Math.PI) , y = seg ? 700 - 330 * Math.sin(clamp(kk) * Math.PI) : mixN(330, 700, easeIn(kk)), s = 0.72;
  const f = hurt(balet(0, 325 * s, s, 0, since < 0.25 && seg ? "pained" : Math.floor(tc * 5) % 2 ? "shock" : "fear", [{ hand: [60 + 90 * noise1(tc * 9, 1), 300 + 160 * noise1(tc * 8, 2)], bend: 0.5 }, { hand: [540 + 90 * noise1(tc * 9, 3), 320 + 160 * noise1(tc * 8, 4)], bend: 0.5 }], 0.35 + 0.2 * noise1(tc * 6, 5)), seg, ["#f3cf3e", "#2a9d96"]);
  g.save(); g.translate(x, y); g.scale(1 / sq, sq); g.rotate(rad(rot)); drawFig(g, f); g.restore();
  HITS.forEach((h, i) => { const d = t - h; if (d >= 0 && d < 0.8) { boom(g, "snow", 960, 850 - 700 * d, d, 0.8, -1, 11 + i); boom(g, "snow", 960, 850 - 700 * d, d, 0.7, 1, 31 + i); pow(g, 960, 820, lin(d, 0, 0.28), 1.25, 5 + i); if (d < 0.034) flash(g, 0.85); } });
  for (let i = 0; i < 14; i++) { const a = (t * 1.5 + rnd(32, i)) % 1; puff(g, "snow", (rnd(33, i) < 0.5 ? 0 : 1) * 1500 + rnd(34, i) * 420, 1450 - 2000 * a, 260, 0.75, i + 70, t); }
  snowFx(g, t, 120, 700, 13, 0.9); vignette(g, 0.45, "20,30,60");
  if (t < 5.7) flash(g, 1 - lin(t, 5.55, 5.7), "#f2f7ff"); if (t > 9.05) flash(g, lin(t, 9.05, 9.2), "#f2f7ff");
} };

// ===== HOOK 3: the net =====
export const racer = (x: number, y: number, s: number, rot: number, expr: string, arms: any, crouch = 0.58, facing = 0.3): Fig => ({ who: C.RACER, x, y, s, rot, shadow: 0.8, opts: { expr: expr as any, crouch, facing, look: 1, goggles: 0, arms },
  behind: (p, L) => { p.stroke([[250, 660], [110, 500]], 7, "#2a2a30"); p.stroke([[350, 660], [490, 500]], 7, "#2a2a30"); C.skisFront(p, L); }, front: (p, L) => C.helmet(p, L) });
export const TUCK = [{ hand: [262, 640], front: true, bend: 0.7 }, { hand: [338, 640], front: true, bend: 0.7 }];
export const h3a: Shot = { a: 9.22, b: 11.05, draw: (g, t, k) => {
  const tc = twos(t), q = clamp((tc - 9.22) / 1.83), lose = tc > 10.35, e = easeIn(q) * 0.6 + q * 0.4;
  const x = keys(q, [[0, 1000], [0.55, 830], [1, 1400]]), y = mixN(566, 1010, e), s = mixN(0.13, 0.95, e), sh = 5 * noise1(t * 40, 2) * (1 + 2 * q);
  drawPlate(g, "raw2", { cx: 960 + 130 * k + sh, cy: 560 + sh, z: 1.06 + 0.24 * easeIn(k), r: lose ? 3 * lin(t, 10.35, 11) : 0 });
  for (let i = 0; i < 26; i++) { const a = (t * 3.2 + rnd(5, i)) % 1; puff(g, "snow", x - (lose ? 220 : 40) * a * s * 2 + (rnd(6, i) - 0.5) * 260 * s, y - 20 * s - 150 * a * s, (50 + 130 * a) * s, 0.9 * (1 - a), i); }
  const fl = tc * 20;
  figLayer(g, [lose ? racer(x, y, s, 16 + 10 * Math.sin(fl), "shock", [{ hand: [40, 320 + 90 * Math.sin(fl)], bend: 0.3 }, { hand: [560, 260 - 90 * Math.sin(fl)], bend: 0.3 }], 0.3) : racer(x, y, s, -9 + 4 * noise1(tc * 3, 1), "stern", TUCK)], COLD);
  speedLines(g, t, 90, 0.5, "255,255,255", 11); vignette(g, 0.4);
} };
export const h3b: Shot = { a: 11.05, b: 11.72, draw: (g, t, k) => { // the ski tip goes through the mesh and locks; the leg stretches
  const d = t - 11.05, sh = 22 * Math.exp(-d * 6), tc = twos(t), pull = easeOut(clamp((tc - 11.05) / 0.6));
  drawPlate(g, "raw2", { cx: 1000 + sh * noise1(t * 70, 1), cy: 540 + sh * noise1(t * 70, 4), z: 1.25 + 0.1 * k }, { crop: NET });
  const p = new Pen(g), w = 9 * noise1(tc * 30, 2);
  g.save(); g.translate(880, 610); g.rotate(rad(-24 + w * 0.3));
  p.poly([[-880, 34], [150, 16], [236, -26], [262, -58], [240, -64], [196, -34], [130, -18], [-880, -14]], "#1f2b4a", 9); p.stroke([[-840, 8], [120, 2]], 8, "#e8483a"); // the ski
  p.poly([[-430, -20], [-410, -170], [-330, -190], [-280, -120], [-190, -78], [-180, -20]], "#eceef2", 9); p.stroke([[-405, -120], [-300, -130]], 9, "#8d949c"); p.stroke([[-408, -76], [-262, -86]], 9, "#8d949c"); // boot
  p.stroke([[-372, -175], [-300 + 200 * pull, -420 - 60 * pull], [420 + 420 * pull, -690 - 40 * pull]], 66, INK); p.stroke([[-372, -175], [-300 + 200 * pull, -420 - 60 * pull], [420 + 420 * pull, -690 - 40 * pull]], 48, "#a92328"); // the leg being pulled past
  g.restore();
  const TX = 1096, TY = 502, bul = (x: number, y: number): [number, number] => { const dx = x - TX, dy = y - TY, q = Math.exp(-(dx * dx + dy * dy) / 90000) * pull; return [x + 70 * q + w * q, y - 34 * q]; };
  g.save(); g.lineCap = "round"; g.lineJoin = "round"; // a foreground sheet of the coarse old mesh, bulging where the tip is caught
  for (const [lw, c] of [[17, "#7c2414"], [10, "#ee5f28"]] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = c;
    for (let i = 0; i < 10; i++) { g.beginPath(); for (let y = -20; y <= 1100; y += 40) { const [a, b] = bul(660 + i * 145 + 0.12 * (y - 500) + 4 * Math.sin(y * 0.012 + i), y); y < 0 ? g.moveTo(a, b) : g.lineTo(a, b); } g.stroke(); }
    for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = 640; x <= 1960; x += 40) { const [a, b] = bul(x, 10 + i * 140 + 0.05 * (x - 1000) + 6 * Math.sin(x * 0.012 + i * 2)); x < 660 ? g.moveTo(a, b) : g.lineTo(a, b); } g.stroke(); } }
  g.restore();
  shockLines(g, 1115, 500, 90, 330, lin(d, 0, 0.35), 12); if (d < 0.034) flash(g, 0.9); vignette(g, 0.5, "40,0,0");
} };
export const h3c: Shot = { a: 11.72, b: 13.42, draw: (g, t, k) => { // x-ray: "split his pelvis apart"
  drawPlate(g, "raw2", { cx: 1000, cy: 540, z: 1.5 }, { crop: NET, filter: "blur(14px) brightness(0.28)" }); grade(g, "#0b2a44", 0.72, "source-over");
  const gr = g.createRadialGradient(960, 540, 60, 960, 540, 900); gr.addColorStop(0, "rgba(90,170,220,0.45)"); gr.addColorStop(1, "rgba(90,170,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const crack = lin(t, 11.8, 12.1), split = easeOut(lin(t, 12.12, 12.4)) * (0.8 + 0.25 * ease(lin(t, 12.6, 13.2))), sh = 20 * Math.exp(-Math.max(0, t - 12.12) * 6) * (t > 12.12 ? 1 : 0) + 5 * crack;
  g.save(); g.translate(sh * noise1(t * 70, 1), sh * noise1(t * 70, 4));
  pelvis(g, 960, 520, 2.15 + 0.12 * k, crack, split, t); g.restore();
  if (t > 12.12) { shockLines(g, 860, 520, 210, 640, lin(t, 12.12, 12.5), 16); if (t < 12.19) flash(g, 1); }
  vignette(g, 0.65, "0,0,0");
} };

// ===== HOST =====
export const host = (t: number, expr: string, talk: string, extra: any, x = 960, y = 1290, s = 1.12, rot = 0): Fig => ({ who: C.HOST, x, y, s, rot, opts: { expr: (talking(t) ? talk : expr) as any, mode: "stand", facing: 0.22, blink: twos(t) % 2.3 < 0.1 ? 1 : 0, ...extra }, front: (p, L) => { C.pompom(p, L); C.bandaid(p, L, 0.22); } });
const s1: Shot = { a: 13.42, b: 16.55, draw: (g, t, k) => {
  drawPaper(g, t); const tc = twos(t), up = back(lin(tc, 13.42, 13.75), 1.4), open = tc < 14.35, sg = 10 * Math.sin(tc * 5);
  const f = host(t, open ? "smile" : "smug", open ? "relief_open" : "talkStern", { look: tc > 14.9 && tc < 15.7 ? -1 : 0, blink: undefined,
    arms: open ? [{ hand: [20, 330 + sg], bend: 0.35 }, { hand: [580, 330 - sg], bend: 0.35 }] : tc < 15.7 ? [{ hand: [40, 180 + sg], bend: 0.3, finger: rad(-135) }, { hand: [420, 690], bend: 0.7 }] : [{ hand: [180, 520 + sg], bend: 0.8, front: true }, { hand: [420, 520 - sg], bend: 0.8, front: true }], tilt: open ? 0 : -4 }, 960, 1290 + 900 * (1 - up));
  figLayer(g, [f], undefined, { cx: 960, cy: 555, z: 1 + 0.05 * k });
} };
const WORSE = 18.3;
const s2: Shot = { a: 16.55, b: 19.12, draw: (g, t) => {
  drawPaper(g, t); const tc = twos(t), z = ease(lin(t, 16.6, 16.9)), er = t > WORSE - 0.05, sh = er ? 16 * Math.exp(-(t - WORSE) * 2.2) : 0;
  const f = host(t, er ? "gulp" : "smug", er ? "gulp" : "talkNervous", { look: er ? -1 : tc > 17.6 ? -0.6 : 0.2,
    arms: er ? [{ hand: [215, 330], bend: 0.7, front: true, over: true }, { hand: [385, 330], bend: 0.7, front: true, over: true }] : [{ hand: [330, 400], bend: 0.9, front: true }, { hand: [420, 690], bend: 0.7 }], tilt: er ? 7 : -7 * z }, 960, 1290);
  if (t > WORSE + 0.12) { const fr = f.front!; f.front = (p, L) => { fr(p, L); C.onHead(p, L, () => { const px = 300, py = L.hc - L.b * 1.2 - 0.14 * L.a, q = p.g; // the pom-pom burns, the fire sits on it
      for (let i = 0; i < 6; i++) { const a = (t * 1.3 + i / 6) % 1; q.globalAlpha = 1 - a; q.beginPath(); q.arc(px + 16 * Math.sin(i + t * 4), py - 50 - 135 * a, 9 + 23 * a, 0, 7); q.fillStyle = "#7a7270"; q.fill(); q.lineWidth = 3.6; q.strokeStyle = INK; q.stroke(); } q.globalAlpha = 1;
      for (const [c, m] of [["#ff5a1c", 1], ["#ffc23a", 0.55]] as [string, number][]) { const w = 34 * m, F: P2[] = [[px - w, py + 8]]; for (let j = 0; j < 5; j++) { const xx = px - w + (j + 0.5) * (2 * w) / 5, hh = (50 + 22 * Math.sin(tc * 20 + j * 2) + 26 * (j === 2 ? 1 : 0)) * m; F.push([xx, py - hh]); if (j < 4) F.push([xx + w / 5, py - 16 * m]); } F.push([px + w, py + 8], [px + w * 0.6, py + 22 * m], [px - w * 0.6, py + 22 * m]); p.poly(F, c, m === 1 ? 5 : 0); } }, true); }; }
  const cam: Cam = { cx: 960 + sh * noise1(t * 60, 1), cy: mixN(555, 440, z) + sh * noise1(t * 60, 5), z: mixN(1.05, 1.42, z) + 0.03 * lin(t, 16.9, 19) };
  figLayer(g, [f], undefined, cam);
  if (er) { const k = t - WORSE - 0.12; if (k < 0) { g.save(); applyCam(g, cam); const L = C.layout(C.HOST, 0), px = 960 + 30, py = 1290 + (L.hc - L.b * 1.2 - 975) * 1.12, q = 1 + k / 0.17; // a lava bomb flies onto the pom-pom
      g.fillStyle = "#ff7a1c"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(mixN(330, px, q), mixN(230, py, q) - 140 * Math.sin(q * Math.PI), 20, 0, 7); g.fill(); g.stroke(); g.restore(); }
    grade(g, "#ff3a1a", 0.22 * (0.7 + 0.3 * Math.sin(t * 20)), "multiply"); }
} };
const title: Shot = { a: 19.12, b: 20.78, draw: (g, t) => {
  drawPlate(g, "raw4", { cx: 960, cy: 540, z: 1.08 + 0.05 * (t - 19.1) }, { filter: "blur(9px) brightness(0.38)" }); g.fillStyle = "rgba(10,6,14,0.35)"; g.fillRect(0, 0, W, H);
  drawTitle(g, "#3", "THE BOND INCIDENT", t - 19.2); vignette(g, 0.6); } };

// ===== SUTTON: the normal =====
const b1: Shot = { a: 20.78, b: 24.42, draw: (g, t, k) => { // the best: effortless barrel roll while two rookies struggle
  drawPlate(g, "raw11", { cx: 760 + 420 * k, cy: 470 + 40 * k, z: 1.32 }); const tc = twos(t);
  const roll = easeOut(lin(tc, 22.35, 23.15)) * 360;
  flyer(g, { suit: { ...GREY, cam: false }, x: 470 + 60 * noise1(tc * 1.7, 2) - 120 * k, y: 300 + 50 * noise1(tc * 2.2, 5), s: 0.58, rot: 24 * noise1(tc * 3, 1), t: tc, expr: "fear", flail: 1, flap: 2 });
  flyer(g, { suit: { ...GREY, col: "#c98a2e", seed: 540, cam: false }, x: 1600 - 120 * k, y: 890 + 60 * noise1(tc * 2, 8), s: 0.66, rot: 28 * noise1(tc * 2.7, 6), t: tc + 1, expr: "nervous", flail: 1, flap: 2 });
  const cy = 560 + 24 * Math.sin(tc * 2.2) - 60 * Math.sin((roll / 360) * Math.PI);
  g.save(); g.translate(0, 0); flyer(g, { suit: RED, x: mixN(640, 1120, easeOut(lin(t, 20.78, 21.6))) + 90 * k, y: cy, s: 1.5, rot: -5 - roll + 3 * noise1(tc, 1), headRot: roll ? -roll * 0.5 : 0, t: tc, expr: tc < 21.6 ? "calm" : tc < 23.2 ? "smug" : "grin", look: tc > 23.2 ? -0.4 : 0.8, blink: tc > 21.9 && tc < 22.0 ? 1 : 0 }); g.restore();
  speedLines(g, t, 180, 0.45, "255,255,255", 13); vignette(g, 0.25);
} };
const JUMP = 25.55;
export const tux = (x: number, y: number, s: number, rot: number, opts: any, shades = false): Fig => ({ who: C.SUTTON_TUX, x, y, s, rot, opts: { mode: "stand", facing: 0.4, ...opts }, front: (p, L) => { C.tuxFront(p, L); if (shades) { const u = L.u, y0 = L.hc; for (const q of [-13, 15]) p.poly([[300 + (q - 11) * u, y0 - 7 * u], [300 + (q + 11) * u, y0 - 7 * u], [300 + (q + 8) * u, y0 + 7 * u], [300 + (q - 8) * u, y0 + 7 * u]], "#0c0c12", 3 * u); p.stroke([[300 - 34 * u, y0 - 6 * u], [300 + 38 * u, y0 - 6 * u]], 4 * u); p.stroke([[300 + 8 * u, y0 - 4 * u], [300 + 13 * u, y0 + 3 * u]], 2 * u, "#ffffff"); } } });
export const queenF = (x: number, y: number, s: number, rot: number, opts: any, flap: number): Fig => ({ who: C.QUEEN, x, y, s, rot, opts: { mode: "stand", ...opts }, front: (p, L) => { C.pearls(p, L); C.wig(p, L, flap); } });
const b2: Shot = { a: 24.42, b: 26.75, draw: (g, t) => {
  const push = ease(lin(t, 25.2, 26.7)), cam: Cam = { cx: 960 + 60 * push, cy: 545, z: 1.1 + 0.14 * push, r: 1.2 * Math.sin(t * 2.1) }; drawPlate(g, "raw0", cam);
  const tc = twos(t), j = clamp((tc - JUMP) / 0.62), pre = lin(tc, JUMP - 0.22, JUMP - 0.06);
  const x = 960 + 1000 * j, y = 1004 - 330 * Math.sin(Math.min(1, j * 1.25) * Math.PI * 0.72) + 950 * easeIn(clamp((j - 0.4) / 0.6)), tie = tc < 25.1;
  const S = tux(x, y, 0.8, j > 0 ? 18 + 50 * j : -8 * pre, { expr: j > 0 ? "grin" : tc < 24.9 ? "smug" : "calm", look: tie ? -0.4 : 1, crouch: j > 0 ? 0.25 : 0.42 * pre, arms: j > 0 ? [{ hand: [60, 260], bend: 0.2 }, { hand: [560, 220], bend: 0.2 }] : pre > 0 ? [{ hand: [110, 640], bend: 0.3 }, { hand: [400, 690], bend: 0.3 }] : tie ? [{ hand: [285, 432], bend: 0.9, front: true }, { hand: [315, 432], bend: 0.9, front: true }] : [{ hand: [170, 640], bend: 0.7 }, { hand: [440, 640], bend: 0.7 }] });
  S.shadow = j > 0 ? 0 : 1; const gone = tc > JUMP + 0.1;
  const Q = queenF(500, 1000, 0.74, gone ? 5 : 0, { expr: gone ? (tc < 26.3 ? "shock" : "locked") : "nervous", facing: 0.35, look: 1, arms: [{ hand: [190, 560], bend: 0.5 }, { hand: gone ? [410, 420] : [400, 600], item: C.handbag(), front: true, bend: 0.6 }] }, 0.6 + 0.4 * Math.sin(tc * 26)); Q.shadow = 1;
  figLayer(g, [Q, S], NIGHT, cam); speedLines(g, t, 180, 0.2, "200,210,255", 3); vignette(g, 0.45);
} };
const b3: Shot = { a: 26.75, b: 29.38, draw: (g, t, k) => { // dressed as Bond: shades on, arms crossed, in freefall
  drawPlate(g, "raw0", { cx: 1080, cy: 590 + 90 * k, z: 2.0 + 0.25 * k, r: 5 * Math.sin(t * 1.3) }); speedLines(g, t, -90, 1.0, "255,255,255", 7);
  const tc = twos(t), cool = tc > 28.0, z = ease(lin(t, 27.95, 28.2)), wob = (q: number) => 12 * noise1(tc * 3, q);
  const S = tux(960 + wob(1), 940 + wob(2), 0.85, cool ? 5 * noise1(tc, 3) : -12 + 10 * noise1(tc * 2, 3), cool ? { expr: "smug", look: 0, arms: [{ hand: [385, 520], bend: 0.7, front: true }, { hand: [215, 530], bend: 0.7, front: true }] } : { mode: "fall", expr: "grin", look: 0.5 }, cool);
  figLayer(g, [S], NIGHT, { cx: 960, cy: mixN(600, 500, z), z: mixN(1, 1.5, z) + 0.04 * k, r: 3 * Math.sin(t * 1.7) }); camFlashes(g, t, 5, 12, [500, 500, 1500, 900]);
  if (cool && t < 28.6) { const q = lin(t, 28.05, 28.5), x = 1070, y = 350, r = 60 * Math.sin(q * Math.PI); g.save(); g.translate(x, y); g.rotate(q * 2); g.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.14, 0); g.lineTo(-r * 0.14, 0); g.fill(); } g.restore(); }
  vignette(g, 0.5);
} };
const b4: Shot = { a: 29.38, b: 31.88, draw: (g, t, k) => {
  const pin = ease(lin(t, 30.35, 30.6)), tc = twos(t), wob = (q: number) => 12 * noise1(tc * 3, q); drawPlate(g, "raw0", { cx: 1080 - 60 * k, cy: 600 + 110 * k, z: 2.1, r: -4 * Math.sin(t * 1.3) }); speedLines(g, t, -90, 1.0, "255,255,255", 7);
  const S = tux(600 + wob(1), 880 + wob(2), 0.62, -6 + 5 * noise1(tc, 3), { expr: "smug", look: 1, arms: [{ hand: [385, 520], bend: 0.7, front: true }, { hand: [215, 530], bend: 0.7, front: true }] }, true);
  const drop = 1 - easeOut(lin(t, 29.38, 29.75)), wv = Math.sin((tc - 30.6) * 10), W2 = tc > 30.6;
  const Q = queenF(1260 + wob(4), 900 - 900 * drop + wob(5), 0.68, 3 * noise1(tc, 6), { expr: tc < 30.45 ? "locked" : W2 ? "smile_closed" : "plain", facing: -0.3, look: -0.4, arms: [{ hand: [150, 560], item: C.handbag(), bend: 0.4 }, W2 ? { hand: [545 + 26 * wv, 330], bend: 0.6 } : { hand: [430, 600], bend: 0.5 }] }, 1 + 0.3 * Math.sin(tc * 40));
  figLayer(g, [S, Q], NIGHT, { cx: mixN(960, 1260, pin), cy: mixN(560, 430, pin), z: mixN(1, 1.95, pin) + 0.05 * k, r: 2 * Math.sin(t * 2) }); camFlashes(g, t, 5, 19, [500, 600, 1500, 950]); vignette(g, 0.5);
} };
export const PEAK: [number, number] = [590, 262], EJ = 34.15;
export const wingFig = (x: number, y: number, s: number, rot: number, opts: any): Fig => ({ who: C.SUTTON_WING, x, y, s, rot, opts: { mode: "stand", facing: 0.4, ...opts }, front: (p, L) => C.helmet(p, L, "#1c1c22", "#d4262c") });
const b5: Shot = { a: 31.88, b: 35.0, draw: (g, t, k) => { // alone on the summit, then off
  const cam: Cam = { cx: mixN(680, 900, ease(k)), cy: mixN(300, 452, ease(lin(t, 33.4, 35))), z: 1.9 - 0.58 * ease(lin(t, 33.4, 35)) }; drawPlate(g, "raw12", cam, { crop: [0, 0, 0.5, 0.5] });
  g.save(); applyCam(g, cam); const tc = twos(t), j = tc - EJ, pre = lin(tc, EJ - 0.26, EJ - 0.08);
  if (j < 0.18) { const up = clamp(j / 0.18); drawFig(g, { ...wingFig(PEAK[0] + 10 + 70 * up, PEAK[1] - 40 * up, 0.27, 18 * up, { expr: tc < 32.9 ? "calm" : tc < 33.6 ? "plain" : "stern", look: tc < 33.6 ? 0.2 : 1, crouch: 0.45 * pre * (1 - up), blink: tc > 32.6 && tc < 32.7 ? 1 : 0, arms: tc < 33.0 ? [{ hand: [170, 640], bend: 0.7 }, { hand: [430, 640], bend: 0.7 }] : tc < EJ - 0.26 ? [{ hand: [250, 170], bend: 0.7, front: true, over: true }, { hand: [350, 170], bend: 0.7, front: true, over: true }] : [{ hand: [40, 560 - 300 * up], bend: 0.2 }, { hand: [560, 560 - 300 * up], bend: 0.2 }] }), shadow: j < 0 ? 0.9 : 0 }); }
  else { const q = j - 0.18; flyer(g, { suit: RED, x: PEAK[0] + 90 + 560 * q, y: PEAK[1] - 130 + 330 * q - 60 * q * q, s: 0.62 + 0.3 * q, rot: 40 - 34 * lin(q, 0, 0.55), t: tc, expr: "grin", spread: lin(q, 0, 0.18) }); }
  g.restore(); snowFx(g, t, 50, 420, 9, 0.7); vignette(g, 0.25);
} };
const b5b: Shot = { a: 35.0, b: 36.15, draw: (g, t, k) => { // gliding for minutes over the valley
  drawPlate(g, "raw12", { cx: 820 + 260 * k, cy: 520, z: 1.3 }); const tc = twos(t);
  flyer(g, { suit: RED, x: 480 + 700 * k, y: 420 + 130 * k + 16 * Math.sin(tc * 4), s: 0.95, rot: 7 + 3 * noise1(tc * 2, 1), t: tc, expr: "smile_closed", flap: 0.8 });
  const p = new Pen(g); for (let i = 0; i < 3; i++) { const bx = 720 + 640 * k + i * 95, by = 660 + 120 * k + (i % 2) * 44, f = 18 * Math.sin(tc * 15 + i); p.stroke([[bx - 34, by - f], [bx, by], [bx + 34, by - f]], 7); } // birds he overtakes
  speedLines(g, t, 185, 0.3, "255,255,255", 5); vignette(g, 0.22);
} };
export const pals: C.Who[] = [{ role: "npc", seed: 611, o: { jacket: "#3f8f5a", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#b5622a", skin: "#f1c8ac" } }, { role: "npc", seed: 622, o: { jacket: "#e0a030", pants: "#2f3a5a", boots: "#2a2a30", hat: "knit", knit: "#3b5b9a", skin: "#c99067", build: "stout" } }, { role: "npc", seed: 633, o: { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#2a2a30", hat: "hair", hair: "#2a1d18", long: "#2a1d18", lashes: true, skin: "#ecd0b6" } }] as any;
const LAND = 36.62;
const b5c: Shot = { a: 36.15, b: 37.98, draw: (g, t, k) => {
  const d = t - LAND, sh = d > 0 ? 10 * Math.exp(-d * 8) : 0, cam: Cam = { cx: 960, cy: 555 + sh * noise1(t * 60, 1), z: 1.05 + 0.05 * k }; drawPlate(g, "raw13", cam); const tc = twos(t), fall = lin(tc, 36.15, LAND), after = tc >= LAND;
  const ch = canopyY(tc); g.save(); applyCam(g, cam);
  { const a = lin(t, LAND, LAND + 0.8), x = 1010 + 260 * a, y = ch + 560 * a; const p = new Pen(g); g.save(); g.translate(x, y); g.rotate(0.5 * a); g.scale(1, 1 - 0.6 * a); // canopy, folding behind him after touchdown
    const top: P2[] = [], bot: P2[] = []; for (let i = 0; i <= 12; i++) { const q = i / 12 - 0.5; top.push([q * 620, -130 + 330 * q * q]); bot.unshift([q * 560, -50 + 330 * q * q + (i % 2 ? 12 : 0)]); }
    if (!after) for (const q of [-250, -130, 0, 130, 250]) p.stroke([[q, -20 + q * q * 0.0009], [0, 330]], 3); p.poly([...top, ...bot], "#f2c230", 7); for (let i = 2; i < 12; i += 2) p.stroke([top[i], bot[12 - i]], 4); g.restore(); }
  g.restore();
  const hop = (i: number) => after ? Math.abs(Math.sin((tc - LAND) * 9 + i * 1.3)) : 0;
  const P = (w: C.Who, x: number, y: number, i: number, fc: number): Fig => ({ who: w, x, y: y - 50 * hop(i), s: 0.52, shadow: 0.9, opts: { mode: "stand", facing: fc, look: fc > 0 ? 1 : -1, expr: after ? (i % 2 ? "laugh" : "grin") : "smile", arms: after ? [{ hand: [110, 190 + 60 * hop(i + 1)], bend: 0.3 }, { hand: [490, 190 + 60 * hop(i)], bend: 0.3 }] : [null, { hand: [470, 250], bend: 0.4, finger: rad(-50) }] } });
  const sy = after ? 990 : 990 - 620 * (1 - fall) , sq = after ? Math.exp(-(tc - LAND) * 6) : 0;
  const S = { ...wingFig(1010, sy, 0.62, 0, { expr: after ? "relief_open" : "calm", look: -0.3, facing: -0.2, crouch: 0.55 * sq, arms: after ? [{ hand: [60, 250 - 30 * hop(3)], bend: 0.3 }, { hand: [540, 250 - 30 * hop(3)], bend: 0.3 }] : [{ hand: [170, 200], bend: 0.3 }, { hand: [430, 200], bend: 0.3 }] }), shadow: after ? 1 : 0.4 * fall };
  figLayer(g, [P(pals[0], 330, 800, 0, 0.4), P(pals[1], 610, 930, 1, 0.4), P(pals[2], 1420, 1010, 2, -0.4), S], SUN, cam); if (d > 0) boom(g, "dust", 960, 985, d, 0.2, -1, 9); vignette(g, 0.2);
} };
const canopyY = (t: number) => t >= LAND ? 390 : 390 - 620 * (1 - lin(t, 36.15, LAND));
const cup = (rot: number) => (p: Pen, h: P2, u: number) => { const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate(rad(rot)); g.scale(1.45, 1.45); p.arc(-8, 0, 11, 12, -90, 90, 9, INK); p.arc(-8, 0, 11, 12, -90, 90, 4, "#ffffff"); p.poly([[-52, -22], [-8, -22], [-13, 20], [-47, 20]], "#ffffff", 4.5); p.poly([[-49, -4], [-10.5, -4], [-11.5, 5], [-48.5, 5]], "#d4262c", 0); p.ell(-30, -22, 22, 5, "#7a3f18", 4); g.restore(); };
const b6: Shot = { a: 37.98, b: 42.66, draw: (g, t, k) => { // a few feet above the rocks: tea time
  const tc = twos(t), z = ease(lin(t, 41.2, 41.5));
  const cam: Cam = { cx: 960 - 520 + 1040 * ((t - 37.98) / 4.68), cy: 640, z: 2.15 }; blurPlate(g, "raw12", cam, 230, 0, [0.0, 0.1, 0.9, 1.0], 6);
  // near rocks rushing right under his belly
  const off = (t * 2300) % 1900;
  const P: P2[] = [[0, 900], [180, 850], [330, 905], [520, 830], [700, 890], [900, 800], [1080, 880], [1260, 845], [1500, 905], [1700, 822], [1900, 880], [2120, 846], [2400, 900], [2400, 1300], [0, 1300]];
  const tea = tc > 40.1, y = 545 + 20 * Math.sin(tc * 3);
  g.save(); if (z) { g.translate(1000, 470); g.scale(1 + 0.45 * z, 1 + 0.45 * z); g.translate(-1000, -470 - 40 * z); }
  for (const o of [-off, 1900 - off, 3800 - off]) ledge(g, "raw12", [0.06, 0.3, 0.2, 0.62], P.map(([x, y]) => [x * 1900 / 2400, y] as P2), o, 20);
  g.save(); g.globalAlpha = 0.35; g.fillStyle = "#120c18"; g.beginPath(); g.ellipse(860, 905, 330, 22, 0, 0, 7); g.fill(); g.restore();
  // a sip: the hand comes up until the rim touches his lips, the mug tips, then it goes back down
  const cy2 = (tc - 40.1) % 1.3, sq = tea ? ease(lin(cy2, 0.12, 0.36)) * (1 - ease(lin(cy2, 0.92, 1.14))) : 0, near: P2 | undefined = tea ? [mixN(128, 97, sq), mixN(84, 4, sq)] : undefined;
  flyer(g, { suit: RED, x: 990, y, s: 1.45, rot: 2 + 2.5 * noise1(tc * 1.4, 1), t: tc, near, inFront: tea, item: tea ? cup(mixN(4, -30, sq)) : undefined, expr: tc < 39 ? "calm" : tc < 40.1 ? "locked" : sq > 0.6 ? "whistle" : "smile_closed", look: tc < 39 ? 0.8 : 0.2, blink: (tc > 38.9 && tc < 39.05) || sq > 0.95 ? 1 : 0 });
  if (tea) for (let i = 0; i < 3; i++) { const a = (t * 1.2 + i / 3) % 1; g.globalAlpha = 0.7 * (1 - a); g.strokeStyle = "#fff"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(1090 - 170 * a, y + 40 - 50 * a); g.lineTo(1050 - 190 * a, y + 34 - 60 * a); g.stroke(); } g.globalAlpha = 1;
  for (let i = 0; i < 10; i++) { const a = (t * 2.6 + rnd(8, i)) % 1; puff(g, "dust", 900 - 1100 * a, 890 - 60 * a * rnd(9, i), 30 + 70 * a, 0.5 * (1 - a), i); }
  g.restore(); speedLines(g, t, 180, 0.7 * (1 - 0.6 * z), "255,255,255", 13); vignette(g, 0.3);
} };
const b7: Shot = { a: 42.66, b: 46.65, draw: (g, t, k) => { // date + place, the helicopter crosses the valley
  drawPlate(g, "raw3", { cx: 890 + 130 * k, cy: 545, z: 1.1 + 0.06 * k });
  const hx = mixN(-200, 1330, easeOut(lin(t, 43.0, 46.9)) * 0.6 + 0.4 * lin(t, 43.0, 46.9)), hy = 520 - 180 * lin(t, 43, 46.9) + 8 * Math.sin(t * 3); heli(g, hx, hy, 440, -4 + 1.5 * Math.sin(t * 2), t);
  drawStamp(g, "AUG 14, 2013", "MARTIGNY · SWISS ALPS", t - 43.0, lin(t, 46.45, 46.65)); vignette(g, 0.22);
} };
export const DOOR: [number, number] = [0.585, 0.68], AR = 1360 / 2048;
export const heli = (g: G, x: number, y: number, w: number, rot: number, t: number) => { drawCutout(g, "raw5", x, y, w, rot); // spinning rotor shimmer over the still blades
  g.save(); g.translate(x, y); g.rotate(rad(rot)); g.globalAlpha = 0.16 + 0.1 * Math.sin(t * 90); g.fillStyle = "#20242c"; g.beginPath(); g.ellipse(0.076 * w, -0.315 * w * 1.0, 0.47 * w * Math.abs(Math.cos(t * 37)) + 0.05 * w, 0.022 * w, 0, 0, 7); g.fill(); g.restore(); };
const b8: Shot = { a: 46.65, b: 48.84, draw: (g, t, k) => { // on the sill, legs dangling, not a worry
  drawPlate(g, "raw4", { cx: 900 + 120 * k, cy: 560, z: 1.35 }); const tc = twos(t), hw = 3000, rot = -2 + Math.sin(t * 1.6), bob = 12 * Math.sin(t * 2.6);
  g.save(); applyCam(g, { cx: 960, cy: 540, z: 1 + 0.06 * k, r: rot }); const hx = 960 - (DOOR[0] - 0.5) * hw, hy = 700 - (DOOR[1] - 0.5) * hw * AR + bob; drawCutout(g, "raw5", hx, hy, hw);
  const kick = 10 * Math.sin(tc * 5);
  const pal: Fig = { who: { role: "npc", seed: 533, o: { jacket: GREY.col, pants: "#4a677f", boots: "#1c1c22", hat: null, skin: GREY.skin, zip: true } } as any, x: 1100, y: 800 + bob, s: 0.56, opts: { mode: "sit", facing: -0.4, look: -1, expr: tc < 47.8 ? "plain" : "smile_closed", arms: [null, null] }, front: (p, L) => { C.helmet(p, L, GREY.helmet, GREY.stripe); p.poly([[270, L.hc - L.b * 1.32], [330, L.hc - L.b * 1.32], [330, L.hc - L.b * 0.98], [270, L.hc - L.b * 0.98]], "#2a2a30", 7); p.dot(318, L.hc - L.b * 1.15, 11, "#9fc4dc"); } };
  const me = wingFig(830 , 806 + bob, 0.6, 0, { mode: "sit", facing: 0.35, look: tc < 47.6 ? 0.3 : 1, expr: tc < 47.7 ? "calm" : "grin", blink: tc > 47.3 && tc < 47.4 ? 1 : 0 });
  drawFig(g, { ...pal, rot: kick * 0.15 }); drawFig(g, { ...me, rot: -kick * 0.2 }); g.restore(); speedLines(g, t, 175, 0.25, "255,255,255", 14); vignette(g, 0.25);
} };
const J1 = 50.75, J2 = 51.15;
const b9: Shot = { a: 48.84, b: 54.3, draw: (g, t, k) => { // both out of the door, high over the Alps, then the pull-back
  const far = ease(lin(t, 51.6, 53.9)), cam: Cam = { cx: mixN(1000, 960, far), cy: mixN(470, 560, far), z: mixN(1.5, 1.05, far) };
  drawPlate(g, "raw4", { cx: mixN(1080, 940, k), cy: mixN(520, 560, k), z: mixN(1.35, 1.1, far) }); g.save(); applyCam(g, cam);
  const hx = mixN(620, 900, ease(lin(t, 48.84, 50.6))) - 120 * far, hy = 400 - 100 * far + 9 * Math.sin(t * 2.7), hw = 1050 - 330 * far, tc = twos(t); heli(g, hx, hy, hw, -4 + 1.5 * Math.sin(t * 2), t);
  const dx = hx + (DOOR[0] - 0.5) * hw, dy = hy + (DOOR[1] - 0.5) * hw * AR;
  const go = (s: typeof RED, J: number, off: number, who: Fig) => { const j = tc - J; if (j < 0) { const pre = lin(tc, J - 0.3, J - 0.1); drawFig(g, { ...who, x: dx + off, y: dy + 8, s: 0.2, opts: { ...who.opts, crouch: 0.4 * pre } }); return; }
    flyer(g, { suit: s, x: dx + off + 210 * j, y: dy - 30 - 40 * Math.sin(Math.min(1, j / 0.5) * Math.PI) + 400 * (1 - Math.exp(-j * 0.75)) + (off < 0 ? -90 * lin(j, 0.5, 1.6) : 40 * lin(j, 0.5, 1.6)), s: mixN(0.42, 0.62, lin(j, 0, 1.4)) * (1 - 0.25 * far), rot: mixN(65, 6, lin(j, 0.1, 0.8)) + 3 * noise1(tc * 2, off), t: tc, expr: "grin", spread: lin(j, 0.15, 0.5) }); };
  const palF: Fig = { who: { role: "npc", seed: 533, o: { jacket: GREY.col, pants: "#4a677f", boots: "#1c1c22", hat: null, skin: GREY.skin } } as any, x: 0, y: 0, s: 0.2, opts: { mode: "stand", facing: 0.4, look: 1, expr: "plain" }, front: (p, L) => C.helmet(p, L, GREY.helmet, GREY.stripe) };
  go(GREY, J2, -45, palF); go(RED, J1, 35, wingFig(0, 0, 0.2, 0, { expr: "calm", look: 1 }));
  g.restore(); speedLines(g, t, 200, 0.2 + 0.4 * lin(t, 51, 52), "255,255,255", 13); vignette(g, 0.25); flash(g, lin(t, 54.05, 54.3), "#000");
} };

export const SHOTS1: Shot[] = [h1, h1b, h1c, h2a, h2b, h3a, h3b, h3c, s1, s2, title, b1, b2, b3, b4, b5, b5b, b5c, b6, b7, b8, b9];
export const meter = (g: G, t: number) => {
  const jolts = [HIT, ...HITS, 11.05, 12.12].reduce((m, h) => t >= h ? Math.max(m, 13 * Math.exp(-(t - h) * 5)) : m, 0), T = 19.42;
  if (t < T) { const er = t > WORSE - 0.05 && t < 19.12; drawVolcano(g, er ? 3 : 0, t, { jolt: er ? 5 : jolts, label: false, s: er ? 1.08 + 0.35 * back(lin(t, WORSE - 0.05, WORSE + 0.2)) : 1.08, pop: er ? lin(t, WORSE, WORSE + 0.3) : 0 }); }
  else drawVolcano(g, 1, t, { pop: lin(t, T, T + 0.32), jolt: 6 * Math.exp(-(t - T) * 5) });
};
export const frame = (g: G, t: number) => { const s = SHOTS1.find((x) => t >= x.a && t < x.b) ?? SHOTS1[SHOTS1.length - 1]; g.save(); s.draw(g, t, clamp((t - s.a) / (s.b - s.a))); g.restore(); if (t < 54.05) meter(g, t); grain(g, t, 0.05); };
