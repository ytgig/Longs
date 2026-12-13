// Look test for "The Most Painful Mountain Sports Deaths": the cold open + "Number three" + the helicopter line
// (Young Jamal voice excerpt, 28.5 s, pauses kept), then a 4 s injury-style sample (#3 hitting the ridge).
// Times in seconds on the voice clock (voice starts at 0). Characters animate on twos, cameras move every frame.
import { Pen, rad } from "../toon";
import * as C from "../cast";
import { applyCam, G, W, H, Fig, Cam, clamp, lin, ease, easeOut, easeIn, back, keys, twos, noise1, talking, drawPlate, drawCutout, figLayer, drawFig,
  drawMeter, drawTitle, drawStamp, drawPaper, flash, vignette, grain, speedLines, confetti, snowFx, camFlashes, burst, splat, shockLines, grade, desat, TIERS, mixN } from "../lib";

export const DURATION = 34.0;
export const PLATES = ["raw0", "raw1", "raw2", "raw3", "raw4", "raw5"];

// word marks (from the voice: silences + phrase transcription)
const Wd = { jumped: 1.3, helicopter: 2.0, next: 2.6, queen: 3.15, england: 3.66, another: 4.62, youngest: 5.55, champion: 6.45, ever: 7.75,
  last: 9.2, killed: 10.2, thing: 10.9, mountain: 11.7, save: 13.15, these: 14.47, painful: 15.0, deaths: 15.45, sports: 16.5, trust: 17.6,
  worse: 18.95, go: 19.5, number: 20.31, three: 20.8, august: 21.68, y2013: 22.8, heli: 24.22, climbs: 24.8, eleven: 25.7, feet: 26.4, alps: 27.6 };

type Shot = { a: number; b: number; draw: (g: G, t: number, k: number) => void };
const NIGHT: [string, number] = ["#26305e", 0.22], WARM: [string, number] = ["#ffcf8a", 0.07], COLD: [string, number] = ["#9fb4d0", 0.1], SUN: [string, number] = ["#ffe6b0", 0.06];

// -------- S1: the stadium stunt — in the open door, he jumps; the "Queen" hesitates, then hops after him
const s1: Shot = { a: 0, b: 2.55, draw: (g, t) => {
  const cam: Cam = { cx: 960 + 30 * t, cy: 540 - 10 * t, z: 1.1 + 0.035 * t };
  drawPlate(g, "raw0", cam);
  const tc = twos(t), J = Wd.jumped - 0.12;
  // the pilot: smug, fixes the bow tie; anticipation crouch, then out of the door in an arc
  const jk = clamp((tc - J) / 0.55), cr = tc < J - 0.16 ? 0 : tc < J ? 0.32 * lin(tc, J - 0.16, J) : 0.32 * (1 - lin(tc, J, J + 0.1));
  const sx = 820 + 1150 * easeIn(jk) + 120 * jk, sy = 1000 - 260 * Math.sin(Math.PI * Math.min(jk, 0.6) / 1.2) + 900 * easeIn(clamp((jk - 0.45) / 0.55));
  const fixTie = tc < J - 0.2;
  const sut: Fig = { who: C.SUTTON_TUX, x: sx, y: sy, s: 0.78, rot: 35 * easeIn(jk), shadow: jk > 0 ? 0 : 1, opts: {
    expr: tc < 0.5 ? "smug" : jk > 0 ? "grin" : "calm", mode: "stand", facing: 0.4, look: 0.6, crouch: cr, blink: tc > 0.6 && tc < 0.7 ? 1 : 0,
    arms: jk > 0 ? [{ hand: [90, 300], bend: 0.3 }, { hand: [520, 230], bend: 0.3 }] : fixTie ? [null, { hand: [330, 440], bend: 0.9, front: true }] : [{ hand: [240, 640], bend: 0.4 }, { hand: [450, 300], bend: 0.5, finger: rad(-40) }] },
    front: (p, L) => C.tuxFront(p, L) };
  // the Queen: nervous, eyes follow him out, deadpan "fine", hops
  const Q = 2.12, qk = clamp((tc - Q) / 0.45);
  const qx = 540 + 1300 * easeIn(qk), qy = 1004 - 120 * Math.sin(Math.PI * Math.min(qk, 0.5)) + 700 * easeIn(clamp((qk - 0.4) / 0.6));
  const qexpr = tc < J ? "nervous" : tc < 1.75 ? "shock" : tc < Q ? "locked" : "derp";
  const queen: Fig = { who: C.QUEEN, x: qx, y: qy, s: 0.74, rot: 20 * easeIn(qk), shadow: qk > 0 ? 0 : 1, opts: {
    expr: qexpr as any, mode: "stand", facing: 0.35, look: tc > J ? 1 : 0.2, crouch: tc > Q - 0.12 && tc < Q ? 0.25 : 0,
    arms: [{ hand: [190, 560], bend: 0.5 }, { hand: [400, 600], item: C.handbag(), front: true, bend: 0.6 }] },
    front: (p, L) => { C.pearls(p, L); C.wig(p, L, tc > J ? 0.6 + 0.4 * Math.sin(tc * 30) : 0.2 * Math.sin(tc * 20)); } };
  figLayer(g, [queen, sut], NIGHT, cam);
  speedLines(g, t, 180, 0.25, "200,210,255", 3); // rotor wash streaming past the door
  grade(g, "#1a2450", 0.25, "multiply");
} };

// -------- S2: freefall over the lit stadium — he's in a proper skydive, she drops bolt upright, then the royal wave
const s2: Shot = { a: 2.55, b: 4.42, draw: (g, t, k) => {
  const tc = twos(t), Qn = Wd.queen - 0.06;
  const pin = ease(lin(t, Qn - 0.05, Qn + 0.22));
  const cam: Cam = { cx: mixN(960, 1235, pin), cy: mixN(560, 420, pin), z: mixN(1.0, 2.15, pin) + 0.03 * (t - 2.55), r: 2 * Math.sin(t * 2) };
  drawPlate(g, "raw0", { cx: 1080, cy: 560 + 110 * k, z: 2.0 }, { par: 1 });
  speedLines(g, t, -90, 1.1, "255,255,255", 7);
  const wob = (s: number) => 14 * noise1(tc * 3, s);
  const sut: Fig = { who: C.SUTTON_TUX, x: 650 + wob(1), y: 800 + wob(2), s: 0.6, rot: -8 + 6 * noise1(tc, 3), opts: { expr: tc < 3.4 ? "smug" : "talkCalm", mode: "fall", facing: 0.3, look: 1 },
    front: (p, L) => C.tuxFront(p, L) };
  const wave = tc > Wd.england - 0.1 ? Math.sin((tc - Wd.england) * 9) : 0;
  const queen: Fig = { who: C.QUEEN, x: 1240 + wob(4), y: 860 + wob(5), s: 0.62, rot: 3 * noise1(tc, 6), opts: {
    expr: tc < Qn ? "locked" : tc < Wd.england - 0.1 ? "smug" : "smile_closed" as any, mode: "stand", facing: -0.3, look: -1, blink: tc > 3.9 && tc < 4.0 ? 1 : 0,
    arms: [{ hand: [150, 560], item: C.handbag(), bend: 0.4 }, tc > Wd.england - 0.1 ? { hand: [470 + 25 * wave, 250], bend: 0.6, front: false } : { hand: [430, 600], bend: 0.5 }] },
    front: (p, L) => { C.pearls(p, L); C.wig(p, L, 1 + 0.3 * Math.sin(tc * 40)); } };
  figLayer(g, [sut, queen], NIGHT, cam);
  grade(g, "#1a2450", 0.2, "multiply");
  vignette(g, 0.5);
} };

// -------- S3: the podium — youngest world champion; trophy up, flashes, confetti, then the champion's bite
const s3: Shot = { a: 4.42, b: 8.7, draw: (g, t, k) => {
  const tc = twos(t), yo = ease(lin(t, Wd.youngest - 0.05, Wd.youngest + 0.2));
  const cam: Cam = { cx: 960 + 40 * k, cy: mixN(560, 470, yo), z: 1.0 + 0.06 * k + 0.32 * yo - 0.18 * ease(lin(t, Wd.champion + 0.6, Wd.champion + 1.2)) };
  drawPlate(g, "raw1", { ...cam, z: 1 + (cam.z - 1) * 0.8 });
  const pump = tc > Wd.champion - 0.1 && tc < Wd.ever - 0.2 ? Math.abs(Math.sin((tc - Wd.champion) * 7)) : 0;
  const bite = tc > Wd.ever - 0.15;
  const bal: Fig = { who: C.BALET, x: 958, y: 752, s: 0.74, shadow: 1, opts: {
    expr: bite ? "bite" : tc < Wd.youngest ? "grin" : pump > 0.5 ? "laugh" : "relief_open", mode: "stand", facing: 0.3, look: 0.3,
    arms: bite ? [{ hand: [300, 360], bend: 0.7, item: C.trophy, front: true }, { hand: [470, 480], bend: 0.6 }]
      : [{ hand: [180, 150 - 60 * pump], bend: 0.3, item: C.trophy, front: true }, { hand: [470, 260 + 40 * Math.sin(tc * 12)], bend: 0.6 }] } };
  figLayer(g, [bal], WARM, cam);
  camFlashes(g, t, 6, 12, [0, 620, W, 1040]);
  confetti(g, t, 120, 4);
  grade(g, "#fff0d0", 0.12, "soft-light");
} };

// -------- S4a: the racer in a tuck, coming at us down the icy curve
const s4a: Shot = { a: 8.7, b: 10.12, draw: (g, t, k) => {
  const sh = 6 * noise1(t * 30, 2);
  drawPlate(g, "raw2", { cx: 960 + sh, cy: 540 + sh, z: 1.06 + 0.05 * k });
  const tc = twos(t), kk = easeIn(clamp((tc - 8.7) / 1.45));
  const x = mixN(1060, 760, kk), y = mixN(548, 1120, kk), s = mixN(0.08, 0.95, kk);
  // snow spray behind the skis
  g.save(); g.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (i / 26 - 0.5) * 2.4, d = (40 + 60 * ((t * 3 + i * 0.37) % 1)) * s * 2; g.beginPath(); g.arc(x + Math.cos(a) * d, y - 20 * s + Math.sin(a) * d * 0.5, (3 + 6 * (i % 3)) * s, 0, 7); g.fill(); }
  g.restore();
  const racer: Fig = { who: C.RACER, x, y, s, rot: -6 + 3 * noise1(tc * 2, 1), shadow: 0.8, opts: { expr: "stern", crouch: 0.58, facing: -0.2, goggles: 1,
    arms: [{ hand: [262, 640], front: true, bend: 0.7 }, { hand: [338, 640], front: true, bend: 0.7 }] },
    behind: (p, L) => { p.stroke([[250, 660], [130, 520]], 6, "#2a2a30"); p.stroke([[350, 660], [470, 520]], 6, "#2a2a30"); C.skisFront(p, L); }, front: (p, L) => C.helmet(p, L) };
  figLayer(g, [racer], COLD);
  snowFx(g, t, 60, 260, 9, 0.6);
  speedLines(g, t, 90, 0.35, "255,255,255", 11);
} };

// -------- S4b: "...killed by the one thing that was put there to save him" — freeze, colour drains, slow push onto the net
const s4b: Shot = { a: 10.12, b: 14.25, draw: (g, t, k) => {
  const push = ease(lin(t, 10.3, 14.2));
  const cam: Cam = { cx: mixN(900, 1400, push), cy: mixN(560, 560, push), z: mixN(1.0, 1.75, push) + 0.02 * Math.sin(t * 7) * lin(t, 13.1, 13.4) };
  drawPlate(g, "raw2", cam);
  const racer: Fig = { who: C.RACER, x: 1010, y: 610, s: 0.2, rot: -8, shadow: 0.8, opts: { expr: "stern", crouch: 0.58, facing: -0.35, goggles: 1,
    arms: [{ hand: [262, 640], front: true, bend: 0.7 }, { hand: [338, 640], front: true, bend: 0.7 }] },
    behind: (p, L) => { p.stroke([[250, 660], [130, 520]], 6, "#2a2a30"); p.stroke([[350, 660], [470, 520]], 6, "#2a2a30"); C.skisFront(p, L); }, front: (p, L) => C.helmet(p, L) };
  figLayer(g, [racer], COLD, cam);
  desat(g, 0.85 * ease(lin(t, 10.15, 10.5)));
  // the net keeps a sick orange glow while everything else drains
  g.save(); g.globalCompositeOperation = "soft-light"; g.globalAlpha = 0.5 * ease(lin(t, 10.4, 12)); g.fillStyle = "#ff6a1a"; g.fillRect(W * 0.55, 0, W * 0.45, H); g.restore();
  const hb = Math.max(0, Math.sin((t - 10.2) * Math.PI * 2 * 1.1)) ** 8;
  vignette(g, 0.55 + 0.25 * hb, "40,0,0");
  if (t > Wd.save - 0.03 && t < Wd.save + 0.05) flash(g, 0.35, "#ffffff");
} };

// -------- host on the paper screen (S5 + S6)
const hostFig = (t: number, expr: string, talkExpr: string, extra: Partial<Fig["opts"]> = {}, x = 960, y = 1290, s = 1.12, rot = 0): Fig => {
  const tc = twos(t), tk = talking(t);
  return { who: C.HOST, x, y, s, rot, shadow: 0, opts: { expr: (tk ? talkExpr : expr) as any, mode: "stand", facing: 0.22, ...extra, blink: extra.blink ?? ((tc % 2.7) < 0.1 ? 1 : 0) },
    front: (p, L) => { C.pompom(p, L); C.bandaid(p, L, 0.22); } };
};
let meterState = { lv: 0, label: "", col: TIERS[0].col, pop: 0, shake: 0, appear: 0 };
const s5: Shot = { a: 14.25, b: 17.48, draw: (g, t, k) => {
  drawPaper(g, t);
  const cam: Cam = { cx: 960, cy: 560, z: 1.0 + 0.04 * k };
  const point = t > 14.55 && t < 15.6;
  const f = hostFig(t, point ? "stern" : "stern", "talkStern", {
    look: point ? -1 : 0,
    arms: point ? [{ hand: [60, 200], bend: 0.3, finger: rad(-140) }, null] : t > 15.6 ? [{ hand: [270, 620], bend: 0.8, front: true }, { hand: [330, 620], bend: 0.8, front: true }] : [null, null] });
  figLayer(g, [f], undefined, cam);
} };
const s6: Shot = { a: 17.48, b: 20.25, draw: (g, t) => {
  drawPaper(g, t);
  const lean = ease(lin(t, 17.5, 17.8)), wk = t > Wd.worse - 0.05, after = t > Wd.go - 0.1;
  const cam: Cam = { cx: 960, cy: mixN(560, 470, lean), z: mixN(1.0, 1.28, lean) + (wk && !after ? 0.06 * Math.sin((t - Wd.worse) * 50) * Math.exp(-(t - Wd.worse) * 6) : 0) };
  const f = hostFig(t, wk ? (after ? "grimace" : "gulp") : "smug", wk ? (after ? "talkNervous" : "gulp") : "talkNervous", {
    look: wk && !after ? -1 : 0,
    arms: wk ? [{ hand: [250, 470], bend: 0.7, front: true, over: true }, { hand: [350, 470], bend: 0.7, front: true, over: true }] : [{ hand: [140, 380], bend: 0.6 }, null] },
    960, 1290, 1.12, wk ? -3 : -6 * lean);
  figLayer(g, [f], undefined, cam);
  if (wk && !after) shockLines(g, 960 + (960 - 960) * 1.28, 300, 330, 470, lin(t, Wd.worse, Wd.worse + 0.35), 12);
} };

// -------- S7: title card "#3 — THE BOND INCIDENT" over the darkened valley
const s7: Shot = { a: 20.25, b: 21.62, draw: (g, t) => {
  drawPlate(g, "raw3", { cx: 960, cy: 540, z: 1.12 + 0.02 * (t - 20.25) }, { filter: "blur(10px) brightness(0.35)" });
  g.fillStyle = "rgba(10,6,14,0.45)"; g.fillRect(0, 0, W, H);
  drawTitle(g, "#3", "THE BOND INCIDENT", t - Wd.number + 0.04);
  vignette(g, 0.6);
} };

// -------- S8: August 14th, 2013 — the valley near Martigny, morning; date stamp types in
const s8: Shot = { a: 21.62, b: 24.18, draw: (g, t, k) => {
  drawPlate(g, "raw3", { cx: 900 + 120 * k, cy: 560, z: 1.04 + 0.06 * k });
  // two birds crossing (ink ticks)
  g.save(); g.strokeStyle = "#241726"; g.lineWidth = 4; g.lineCap = "round";
  for (let i = 0; i < 2; i++) { const bx = 500 + 260 * (t - 21.6) + i * 70, by = 330 + i * 30 + 6 * Math.sin(t * 9 + i), fl = 10 * Math.sin(t * 14 + i * 2);
    g.beginPath(); g.moveTo(bx - 16, by - fl); g.quadraticCurveTo(bx - 6, by - 4, bx, by); g.quadraticCurveTo(bx + 6, by - 4, bx + 16, by - fl); g.stroke(); }
  g.restore();
  const sun = g.createRadialGradient(1700, 80, 0, 1700, 80, 700); sun.addColorStop(0, "rgba(255,235,190,0.55)"); sun.addColorStop(1, "rgba(255,235,190,0)"); g.fillStyle = sun; g.fillRect(0, 0, W, H);
  drawStamp(g, "AUG 14, 2013", "TRIENT · SWISS ALPS", t - (Wd.august - 0.05), lin(t, 24.0, 24.18));
} };

// -------- S9: the helicopter climbs over the peaks; S9b: close on the door, our pilot sits on the sill, legs dangling
const HELI_DOOR: [number, number] = [0.585, 0.68]; const HELI_AR = 1360 / 2048; // door sill in the cut-out (fractions)
const s9: Shot = { a: 24.18, b: 25.62, draw: (g, t, k) => {
  const kk = ease(k);
  const cam: Cam = { cx: mixN(820, 1060, kk), cy: mixN(640, 500, kk), z: 1.05 };
  drawPlate(g, "raw4", cam, { par: 0.6 });
  g.save();
  applyCam(g, cam);
  const hx = mixN(420, 1250, kk), hy = mixN(860, 380, kk) + 10 * Math.sin(t * 3), hw = 820;
  drawCutout(g, "raw5", hx, hy, hw, -7 + 2 * Math.sin(t * 2));
  // the pilot as a tiny figure in the open door
  const dx = hx + (HELI_DOOR[0] - 0.5) * hw, dy = hy + (HELI_DOOR[1] - 0.5) * hw * HELI_AR;
  drawFig(g, { who: C.SUTTON_WING, x: dx, y: dy + 10, s: 0.11, opts: { expr: "calm", mode: "sit", facing: 0.3 }, front: (p, L) => C.helmet(p, L, "#1c1c22", "#d4262c") });
  g.restore();
  speedLines(g, t, 160, 0.2, "255,255,255", 13);
} };
const s9b: Shot = { a: 25.62, b: 29.0, draw: (g, t, k) => {
  const pull = ease(k);
  drawPlate(g, "raw4", { cx: 960, cy: 620 - 180 * k, z: 1.25 - 0.1 * k }, { par: 0.7 });
  const tc = twos(t);
  const cam: Cam = { cx: 960, cy: 540, z: 1.0 - 0.12 * pull, r: -2 + 1.5 * Math.sin(t * 1.3) };
  g.save(); applyCam(g, cam);
  const hw = 3000, hx = 960 - (HELI_DOOR[0] - 0.5) * hw - 260, hy = 640 - (HELI_DOOR[1] - 0.5) * hw * HELI_AR + 12 * Math.sin(t * 2.4);
  drawCutout(g, "raw5", hx, hy, hw, -3);
  const sx = hx + (HELI_DOOR[0] - 0.5) * hw, sy = hy + (HELI_DOOR[1] - 0.5) * hw * HELI_AR + 60;
  const grin = tc > Wd.alps - 0.2;
  drawFig(g, { who: C.SUTTON_WING, x: sx, y: sy, s: 0.5, opts: { expr: grin ? "grin" : tc > Wd.eleven ? "calm" : "plain", mode: "sit", facing: 0.35, look: grin ? 0.4 : 0.8,
    blink: tc > 26.9 && tc < 27.0 ? 1 : 0, arms: [{ hand: [170, 700], bend: 0.4 }, grin ? { hand: [470, 330], bend: 0.5, finger: rad(-60) } : { hand: [430, 700], bend: 0.4 }] },
    front: (p, L) => C.helmet(p, L, "#1c1c22", "#d4262c") });
  g.restore();
  speedLines(g, t, 160, 0.25, "255,255,255", 14);
  flash(g, lin(t, 28.7, 29.0), "#000000");
} };

// -------- injury-style sample: #3 hitting the ridge (stylised)
const IMPACT = 31.4;
const RIDGE: [number, number, number, number] = [0.25, 0.6, 0.65, 1.0]; // the ridge = a crop of the peaks plate (the ridge plate didn't arrive)
const s10: Shot = { a: 29.4, b: 31.4, draw: (g, t, k) => {
  if (t < 29.7) { flash(g, 1, "#000000"); return; }
  const kk = lin(t, 29.7, IMPACT);
  drawPlate(g, "raw4", { cx: mixN(690, 707, kk), cy: mixN(600, 686, kk), z: 1.4 }, { crop: RIDGE });
  speedLines(g, t, 180, 1.0, "255,255,255", 17);
  const tc = twos(t), x = mixN(300, 1180, easeIn(kk) * 0.6 + kk * 0.4), y = mixN(560, 700, kk) + 18 * Math.sin(tc * 5) * (1 - kk), s = mixN(0.42, 0.62, easeIn(kk));
  const expr = tc < 30.55 ? "grin" : tc < 31.0 ? "shock" : "fear";
  const su: Fig = { who: C.SUTTON_WING, x, y, s, rot: -78 + 5 * Math.sin(tc * 4), opts: { expr: expr as any, mode: "stand", facing: 0, look: 1,
    arms: [{ hand: [30, 470], bend: 0.15, reach: 1.25 }, { hand: [570, 470], bend: 0.15, reach: 1.25 }] },
    behind: (p, L) => C.wings(p, L, 0.4 + 0.1 * Math.sin(tc * 9)), front: (p, L) => C.helmet(p, L, "#1c1c22", "#d4262c") };
  figLayer(g, [su], SUN);
  // the ridge looms: dark rock edge sweeping in from the right in the last half second
  vignette(g, 0.35);
} };
const s10b: Shot = { a: IMPACT, b: 32.35, draw: (g, t) => {
  const k = t - IMPACT, sh = 26 * Math.exp(-k * 5) * noise1(t * 70, 5);
  drawPlate(g, "raw4", { cx: 707 + sh, cy: 686 + sh, z: 1.4 }, { crop: RIDGE });
  const slide = ease(lin(t, 31.95, 32.35));
  // the red streak down the rock (grows as he slides)
  splat(g, 1180, 700 + 40 * slide, 110, lin(t, IMPACT + 0.06, IMPACT + 0.3), 3, 0.3);
  if (slide > 0) { g.save(); g.strokeStyle = "#7d0b16"; g.lineCap = "round"; g.lineWidth = 60; g.beginPath(); g.moveTo(1180, 710); g.lineTo(1190, 710 + 170 * slide); g.stroke(); g.restore(); }
  burst(g, 1180, 700, lin(t, IMPACT, IMPACT + 0.4), 2.2);
  const su: Fig = { who: C.SUTTON_WING, x: 1150, y: 700 + 170 * slide, s: 0.62, rot: -80, opts: { expr: "grimace" as any, mode: "stand", facing: 0, look: 1,
    arms: [{ hand: [30, 470], bend: 0.15, reach: 1.25 }, { hand: [570, 470], bend: 0.15, reach: 1.25 }] },
    behind: (p, L) => C.wings(p, L, 0.4), front: (p, L) => C.helmet(p, L, "#1c1c22", "#d4262c") };
  // squash against the rock (flattened along the flight line)
  g.save(); g.translate(1180, 700); g.scale(0.62 + 0.08 * Math.min(1, k * 4), 1.18); g.translate(-1180, -700);
  figLayer(g, [su], SUN);
  g.restore();
  shockLines(g, 1180, 700, 180, 420, lin(t, IMPACT, IMPACT + 0.3), 16);
  flash(g, t < IMPACT + 0.067 ? 1 : 0); // two white frames
  grade(g, "#ff2a2a", 0.25 * Math.exp(-k * 3), "multiply");
} };
const s10c: Shot = { a: 32.35, b: DURATION, draw: (g, t) => {
  if (t < 32.55) { flash(g, 1, "#000000"); return; }
  const k = lin(t, 32.55, DURATION);
  drawPlate(g, "raw4", { cx: 960, cy: 540, z: 1.0 + 0.06 * k }, { crop: RIDGE });
  splat(g, 864, 800, 50, 1, 3, 0.3);
  g.save(); g.strokeStyle = "#7d0b16"; g.lineCap = "round"; g.lineWidth = 30; g.beginPath(); g.moveTo(864, 805); g.lineTo(870, 880); g.stroke(); g.restore();
  // a torn scrap of red wingsuit snagged on the rock, flapping in the wind
  g.save(); g.translate(905, 850); g.rotate(-0.4 + 0.25 * Math.sin(t * 13)); g.fillStyle = "#d4262c"; g.strokeStyle = "#241726"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(70, -12 + 8 * Math.sin(t * 17)); g.lineTo(58, 16); g.lineTo(84, 30 + 6 * Math.sin(t * 15)); g.lineTo(8, 22); g.closePath(); g.fill(); g.stroke(); g.restore();
  snowFx(g, t, 30, 300, 21, 0.4);
  flash(g, lin(t, DURATION - 0.3, DURATION), "#000000");
} };

const SHOTS: Shot[] = [s1, s2, s3, s4a, s4b, s5, s6, s7, s8, s9, s9b, s10, s10b, s10c];

// -------- the meter (our own pain gauge) over everything
const meter = (g: G, t: number) => {
  if (t < 14.5 || (t > 29.0 && t < 29.7) || (t > 32.35 && t < 32.55)) return;
  const appear = back(lin(t, 14.5, 14.8));
  let lv = 0, label = "", col = TIERS[0].col, pop = 0, shake = 0;
  if (t < Wd.worse - 0.05) { lv = 0.05 + 0.04 * Math.sin(t * 3) * lin(t, 15.0, 15.6); }
  else if (t < 19.9) { lv = easeOut(lin(t, Wd.worse - 0.05, Wd.worse + 0.25)) * 1.0; label = lv > 0.7 ? "NIGHTMARE" : lv > 0.4 ? "HORRIFYING" : "PAINFUL"; col = TIERS[lv > 0.7 ? 3 : lv > 0.4 ? 2 : 1].col; shake = 10 * lin(t, Wd.worse, Wd.worse + 0.2); pop = lin(t, Wd.worse + 0.15, Wd.worse + 0.4); }
  else if (t < 20.35) { lv = 1 - easeIn(lin(t, 19.9, 20.2)); label = ""; }
  else { lv = TIERS[1].lv * easeOut(lin(t, 20.4, 20.7)); label = t > 20.5 ? "PAINFUL" : ""; col = TIERS[1].col; pop = lin(t, 20.5, 20.8);
    if (t > IMPACT && t < IMPACT + 0.9) { shake = 14 * Math.exp(-(t - IMPACT) * 4); pop = lin(t, IMPACT, IMPACT + 0.3); } }
  drawMeter(g, lv, label, col, t, pop, shake, t < 14.8 ? appear : 1);
};

export const frame = (g: G, t: number) => {
  const s = SHOTS.find((x) => t >= x.a && t < x.b) ?? SHOTS[SHOTS.length - 1];
  g.save(); s.draw(g, t, clamp((t - s.a) / (s.b - s.a))); g.restore();
  meter(g, t);
  grain(g, t, 0.05);
};
