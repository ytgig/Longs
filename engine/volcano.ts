// The volcano pain meter (skill/references/VOLCANO_METER.md). state 0 asleep, 1 PAINFUL, 2 HORRIFYING, 3 NIGHTMARE.
import { INK, rnd } from "./toon";
import { G, clamp, twos, noise1, lerpCol, back } from "./lib";
const LABEL = ["", "PAINFUL", "HORRIFYING", "NIGHTMARE"], LCOL = ["", "#f6a623", "#f0611c", "#ff3b30"];
const BODY: [number, number][] = [[0, 150], [28, 118], [52, 74], [70, 34], [82, 28], [118, 28], [130, 34], [150, 78], [174, 120], [200, 150]];
const path = (g: G, pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
/** x,y = top-left on stage, s = scale; pop 0..1; jolt = shake px */
export const drawVolcano = (g: G, state: number, t: number, o: { x?: number; y?: number; s?: number; pop?: number; jolt?: number; appear?: number; label?: boolean } = {}) => {
  const { x = 44, y = 78, s = 1.08, pop = 0, jolt = 0, appear = 1, label = true } = o;
  if (appear <= 0) return;
  const tc = twos(t), breathe = state === 0 ? 1 + 0.02 * Math.sin(t * 2.2) : 1, trem = jolt + [0, 0, 1.6, 3.2][state];
  const heat = [0, 0.12, 0.45, 1][state];
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.translate(x + 100 * s + trem * noise1(t * 40, 1), y + 150 * s + trem * noise1(t * 43, 5));
  const k = s * (0.5 + 0.5 * back(appear)) * (1 + 0.2 * Math.sin(Math.PI * clamp(pop))); g.scale(k, k * breathe); g.translate(-100, -150);
  // smoke / ash behind
  const n = [2, 5, 9, 12][state];
  for (let i = 0; i < n; i++) {
    const per = [3.2, 2.2, 1.5, 1.0][state], a = ((t / per + i / n) % 1), r = (6 + 20 * a) * [0.6, 0.85, 1.1, 1.3][state];
    const sx = 100 + Math.sin(i * 2.4 + t * 1.3) * 10 * a * (1 + state * 0.5) + a * 16, sy = 26 - a * [42, 60, 66, 74][state];
    g.globalAlpha = (1 - a) * 0.95; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fillStyle = ["#d9d6d2", "#bdb9b6", "#8b8684", "#5a5252"][state]; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  }
  g.globalAlpha = 1;
  // eruption fountain + bombs
  if (state === 3) {
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 8 - 0.5) * 1.15, h = 58 + 26 * Math.abs(Math.sin(tc * 11 + i * 1.7));
      g.beginPath(); g.moveTo(100 + (i - 4) * 3.5, 32); g.quadraticCurveTo(100 + Math.cos(a) * h * 0.5, 32 + Math.sin(a) * h, 100 + Math.cos(a) * h * 1.25, 32 + Math.sin(a) * h * 0.72);
      g.lineWidth = 17; g.strokeStyle = INK; g.stroke(); }
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 8 - 0.5) * 1.15, h = 58 + 26 * Math.abs(Math.sin(tc * 11 + i * 1.7));
      g.beginPath(); g.moveTo(100 + (i - 4) * 3.5, 32); g.quadraticCurveTo(100 + Math.cos(a) * h * 0.5, 32 + Math.sin(a) * h, 100 + Math.cos(a) * h * 1.25, 32 + Math.sin(a) * h * 0.72);
      g.lineWidth = 11; g.strokeStyle = i % 2 ? "#ff5a1c" : "#ff8c1f"; g.stroke(); g.lineWidth = 4; g.strokeStyle = "#ffd84a"; g.stroke(); }
    for (let i = 0; i < 8; i++) { const a = ((t * 1.1 + rnd(3, i)) % 1), vx = (rnd(5, i) - 0.5) * 210, bx = 100 + vx * a, by = 28 - 150 * a + 215 * a * a;
      g.beginPath(); g.arc(bx, by, 5 + 3 * rnd(7, i), 0, 7); g.fillStyle = "#ff7a1c"; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  }
  path(g, BODY); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 17; g.stroke();
  path(g, BODY); g.fillStyle = lerpCol("#8b7a70", "#c2261c", heat); g.fill();
  g.save(); path(g, BODY); g.clip();
  g.fillStyle = "rgba(36,23,38,0.22)"; g.beginPath(); g.moveTo(128, 20); g.lineTo(210, 160); g.lineTo(120, 160); g.lineTo(138, 90); g.closePath(); g.fill();
  if (state === 1 || state === 2) for (let i = 0; i < 4; i++) { const cx = 42 + i * 38; g.beginPath(); g.moveTo(cx, 160); g.lineTo(cx + 8, 138); g.lineTo(cx - 2, 124); g.lineTo(cx + 7 - (i - 1.5) * 4, 112);
    g.lineWidth = state === 2 ? 6 : 3; g.strokeStyle = state === 2 ? `rgba(255,${150 + 50 * Math.sin(t * 6 + i)},40,1)` : "rgba(36,23,38,0.55)"; g.stroke(); }
  // lava streams down the sides
  if (state >= 2) for (const [x0, x1, w, d] of (state === 3 ? [[84, 22, 17, 0], [96, 74, 13, 0.4], [110, 150, 15, 0.2], [118, 186, 17, 0.6]] : [[84, 58, 10, 0], [116, 138, 9, 0.3]]) as number[][]) {
    const L = state === 3 ? 1 : 0.42, seg: [number, number][] = [];
    for (let j = 0; j <= 14; j++) { const q = (j / 14) * L; seg.push([x0 + (x1 - x0) * q + 3 * Math.sin(q * 9 - t * 5 + d * 9), 26 + 132 * q]); }
    const st = (lw: number, c: string) => { g.beginPath(); seg.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); };
    st(w + 5, INK); st(w, "#ff5a1c"); st(w * 0.45, "#ffc23a");
    g.fillStyle = "#fff0a0"; for (let j = 0; j < 3; j++) { const q = ((t * 0.9 + j / 3 + d) % 1) * L; g.beginPath(); g.arc(x0 + (x1 - x0) * q, 26 + 132 * q, w * 0.2, 0, 7); g.fill(); }
  }
  g.restore();
  path(g, BODY); g.strokeStyle = INK; g.lineWidth = 6.5; g.stroke();
  g.beginPath(); g.ellipse(100, 30, 21, 6.5, 0, 0, 7); g.fillStyle = ["#3b2f38", "#5a3228", "#ff7a1c", "#ffd84a"][state]; g.fill(); g.lineWidth = 5; g.stroke();
  if (state === 2) for (let i = 0; i < 3; i++) { const a = (t * 2 + i / 3) % 1; g.beginPath(); g.arc(90 + i * 10, 29 - 5 * a, 5 * Math.sin(a * Math.PI), 0, 7); g.fillStyle = "#ffb02a"; g.fill(); g.lineWidth = 2.5; g.stroke(); }
  // face
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 4.5;
  for (const e of [-1, 1]) { const ex = 100 + e * 20, ey = 88;
    if (state === 0) { g.beginPath(); g.arc(ex, ey, 8, 0.25, Math.PI - 0.25); g.stroke(); }
    else { const r = [0, 8, 9.5, 11][state]; g.beginPath(); g.arc(ex, ey, r, 0, 7); g.fillStyle = "#fff"; g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + (state === 1 ? 2 : 0), ey + 1, state === 3 ? 3 : 4, 0, 7); g.fill();
      if (state === 1) { g.beginPath(); g.moveTo(ex - 9, ey - 5); g.lineTo(ex + 9, ey - 5); g.stroke(); }
      if (state >= 2) { g.beginPath(); g.moveTo(ex - e * 11, ey - 9); g.lineTo(ex + e * 10, ey - 17); g.stroke(); } } }
  g.beginPath(); if (state === 0) g.ellipse(100, 109, 4, 3 + 2 * Math.sin(t * 2.2), 0, 0, 7); else if (state === 1) { g.moveTo(91, 110); g.lineTo(109, 110); } else g.ellipse(100, 113, state === 3 ? 14 : 9, state === 3 ? 10 : 6, 0, 0, 7);
  g.fillStyle = "#4a1018"; if (state !== 1) g.fill(); g.stroke();
  if (label && LABEL[state]) { g.font = "33px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "top"; const L = LABEL[state], c = Math.max(100, g.measureText(L).width / 2 + 2);
    g.lineWidth = 13; g.strokeStyle = "rgba(255,255,255,0.95)"; g.strokeText(L, c, 162); g.lineWidth = 7; g.strokeStyle = INK; g.strokeText(L, c, 162); g.fillStyle = LCOL[state]; g.fillText(L, c, 162); }
  g.restore();
};
