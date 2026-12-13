// Temporary stand-in plates (procedural) used only until the Higgsfield photos can be downloaded into test/bg/.
// Same names and rough layouts as the Higgsfield prompts, so the shots line up when the real plates drop in.
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "fs";
import { rnd } from "./toon";
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const W = 2048, H = 1152;
type G = any;
const mk = () => { const c = createCanvas(W, H); return [c, c.getContext("2d") as G] as const; };
const sky = (g: G, top: string, bot: string, y1 = H) => { const gr = g.createLinearGradient(0, 0, 0, y1); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
const ridge = (g: G, y: number, amp: number, col: string, seed: number, rough = 1, snow?: string) => {
  const pts: [number, number][] = [];
  for (let x = -20; x <= W + 20; x += 8) {
    let h = 0; for (let k = 1; k <= 5; k++) h += Math.sin(x * 0.0025 * k * (1 + rnd(seed, k)) + rnd(seed, k + 9) * 6) / k ** (1.1 - 0.2 * rough);
    pts.push([x, y - amp * (0.5 + 0.5 * h) - 30 * rough * (rnd(seed, x) - 0.5)]);
  }
  g.beginPath(); g.moveTo(-20, H + 10); for (const [x, yy] of pts) g.lineTo(x, yy); g.lineTo(W + 20, H + 10); g.closePath(); g.fillStyle = col; g.fill();
  if (snow) { g.save(); g.clip(); g.fillStyle = snow; g.beginPath(); g.moveTo(-20, H); for (const [x, yy] of pts) g.lineTo(x, yy); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + amp * 0.28 + 20 * Math.sin(pts[i][0] * 0.03)); g.closePath(); g.fill(); g.restore(); }
};
const haze = (g: G, y: number, col: string, h = 200) => { const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, col.replace("A", "0")); gr.addColorStop(0.5, col.replace("A", "0.55")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, y - h, W, 2 * h); };
const save = (c: any, n: string) => writeFileSync(`${OUT}/${n}.png`, c.toBuffer("image/png"));

{ // raw0: night stadium seen from an open helicopter door (frame left + top, floor along the bottom)
  const [c, g] = mk(); sky(g, "#050a1c", "#1c2550");
  for (let i = 0; i < 2600; i++) { const x = rnd(1, i) * W, y = 520 + rnd(2, i) ** 0.7 * 640; g.fillStyle = `rgba(255,${180 + 60 * rnd(3, i)},${90 + 120 * rnd(4, i)},${0.35 + 0.5 * rnd(5, i)})`; g.fillRect(x, y, 2 + 2 * rnd(6, i), 2); }
  g.save(); g.translate(1250, 760); g.scale(1, 0.42);
  const gl = g.createRadialGradient(0, 0, 50, 0, 0, 640); gl.addColorStop(0, "rgba(255,240,200,0.9)"); gl.addColorStop(0.5, "rgba(255,200,120,0.35)"); gl.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 640, 0, 7); g.fill();
  g.fillStyle = "#2a2a36"; g.beginPath(); g.ellipse(0, 0, 420, 300, 0, 0, 7); g.fill(); g.fillStyle = "#3f6a3a"; g.beginPath(); g.ellipse(0, 0, 300, 200, 0, 0, 7); g.fill();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 7; g.fillStyle = "rgba(255,250,235,0.9)"; g.beginPath(); g.arc(Math.cos(a) * 430, Math.sin(a) * 310, 8, 0, 7); g.fill(); }
  g.restore();
  g.fillStyle = "#2b2e36"; g.fillRect(0, 0, 330, H); g.fillRect(0, 0, W, 120); g.fillStyle = "#1c1e24"; g.fillRect(0, 1010, W, 160);
  g.fillStyle = "#3a3e48"; g.fillRect(300, 120, 40, 900); g.fillRect(0, 1000, W, 16);
  save(c, "raw0");
}
{ // raw1: sunny summit finish area with an empty three-step podium centre
  const [c, g] = mk(); sky(g, "#2f6fd0", "#a9d0f2", 700);
  ridge(g, 640, 420, "#5a6270", 11, 1.4, "#f4f7fb"); haze(g, 620, "rgba(220,235,250,A)");
  g.fillStyle = "#eef3f8"; g.fillRect(0, 760, W, H);
  const step = (x: number, w: number, y: number) => { g.fillStyle = "#b9875a"; g.fillRect(x, y, w, 1000 - y); g.fillStyle = "#d4a476"; g.fillRect(x, y, w, 18); g.strokeStyle = "#5e4128"; g.lineWidth = 4; g.strokeRect(x, y, w, 1000 - y); };
  step(684, 220, 860); step(1144, 220, 900); step(904, 240, 790);
  g.fillStyle = "rgba(90,110,140,0.25)"; g.fillRect(660, 1000, 740, 24);
  for (const x of [200, 380, 1650, 1830]) { g.fillStyle = "#f07a1c"; g.fillRect(x, 820, 120, 60); }
  save(c, "raw1");
}
{ // raw2: icy downhill curve, orange safety nets running past the camera on the right, spruce behind
  const [c, g] = mk(); sky(g, "#9aa6b4", "#d8dde4", 600);
  ridge(g, 420, 160, "#7b8592", 21, 1, "#e6ebf0"); haze(g, 420, "rgba(215,222,230,A)", 160);
  for (let i = 0; i < 70; i++) { const x = 900 + rnd(31, i) * 1200, y = 380 + rnd(32, i) * 260, h = 80 + 120 * rnd(33, i); g.fillStyle = "#1f2b26"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.3, y); g.lineTo(x + h * 0.3, y); g.closePath(); g.fill(); }
  g.fillStyle = "#dfe8f2"; g.beginPath(); g.moveTo(0, 560); g.quadraticCurveTo(900, 500, 1500, 640); g.lineTo(2048, 1152); g.lineTo(0, 1152); g.closePath(); g.fill();
  g.strokeStyle = "rgba(60,110,200,0.35)"; g.lineWidth = 5; g.beginPath(); g.moveTo(200, 1152); g.quadraticCurveTo(700, 700, 1300, 600); g.stroke();
  g.fillStyle = "rgba(240,110,30,0.92)"; g.beginPath(); g.moveTo(1050, 540); g.lineTo(2048, 520); g.lineTo(2048, 1152); g.lineTo(1500, 1152); g.quadraticCurveTo(1300, 760, 1050, 620); g.closePath(); g.fill();
  g.strokeStyle = "rgba(120,40,0,0.5)"; g.lineWidth = 2; for (let i = 0; i < 60; i++) { g.beginPath(); g.moveTo(1050 + i * 18, 540); g.lineTo(1100 + i * 18, 1152); g.stroke(); }
  for (let i = 0; i < 8; i++) { g.fillStyle = "#30333a"; g.fillRect(1080 + i * 130, 520 + i * 6, 10, 520 + i * 40); }
  save(c, "raw2");
}
{ // raw3: green alpine valley in morning sun
  const [c, g] = mk(); sky(g, "#5b8fd6", "#e9e6d8", 600);
  ridge(g, 520, 360, "#6e7480", 41, 1.3, "#f6f4ee"); haze(g, 540, "rgba(250,240,220,A)", 180);
  ridge(g, 760, 260, "#3d5e34", 42, 0.6); ridge(g, 900, 160, "#5b7f3c", 43, 0.4); ridge(g, 1060, 120, "#7a9a48", 44, 0.3);
  for (let i = 0; i < 26; i++) { const x = 760 + rnd(45, i) * 500, y = 930 + rnd(46, i) * 60; g.fillStyle = "#7a4e2e"; g.fillRect(x, y, 22, 14); g.fillStyle = "#4a2e1e"; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 11, y - 9); g.lineTo(x + 26, y); g.fill(); }
  save(c, "raw3");
}
{ // raw4: high peaks, clouds at eye level, lots of sky
  const [c, g] = mk(); sky(g, "#1f5fc4", "#9cc6f0", 800);
  ridge(g, 900, 420, "#6b7380", 51, 1.6, "#f7f9fc"); ridge(g, 1050, 260, "#4f5662", 52, 1.4, "#eef2f6");
  for (let i = 0; i < 14; i++) { const x = rnd(53, i) * W, y = 650 + rnd(54, i) * 300; for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.arc(x + k * 40 - 100, y - 20 * Math.sin(k), 50 + 20 * rnd(55, i * 9 + k), 0, 7); g.fill(); } }
  save(c, "raw4");
}
{ // raw5: helicopter cut-out (transparent), nose right, open door centre
  const c = createCanvas(1800, 1200), g: G = c.getContext("2d");
  g.lineJoin = "round"; g.strokeStyle = "#111"; g.lineWidth = 6;
  g.fillStyle = "#c8202a"; g.beginPath(); g.moveTo(300, 560); g.quadraticCurveTo(420, 380, 900, 380); g.quadraticCurveTo(1350, 380, 1500, 600); g.quadraticCurveTo(1450, 760, 1100, 790); g.lineTo(560, 790); g.quadraticCurveTo(380, 760, 300, 560); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(320, 540); g.lineTo(-40, 470); g.lineTo(-40, 520); g.lineTo(330, 610); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f2f2f2"; g.fillRect(560, 690, 700, 40); g.fillStyle = "#9fc4dc"; g.beginPath(); g.moveTo(1180, 420); g.quadraticCurveTo(1420, 440, 1470, 590); g.lineTo(1200, 590); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#141418"; g.fillRect(700, 440, 360, 300); g.strokeRect(700, 440, 360, 300);
  g.fillStyle = "#555"; g.fillRect(820, 330, 120, 50); g.fillRect(560, 850, 760, 16); g.fillRect(640, 790, 14, 70); g.fillRect(1180, 790, 14, 70);
  g.fillStyle = "rgba(40,40,40,0.25)"; g.beginPath(); g.ellipse(880, 320, 860, 40, 0, 0, 7); g.fill();
  save(c, "raw5");
}
{ // raw6: grey rocky ridge diagonal, valley beyond
  const [c, g] = mk(); sky(g, "#3c78d0", "#bcd8f0", 700);
  ridge(g, 800, 220, "#7c8aa0", 61, 1.2, "#eef2f6"); haze(g, 760, "rgba(220,230,240,A)", 200); ridge(g, 1000, 200, "#4f7a3a", 62, 0.5);
  g.fillStyle = "#8c8a86"; g.beginPath(); g.moveTo(0, 1152); g.lineTo(0, 980); for (let x = 0; x <= 2048; x += 30) g.lineTo(x, 980 - x * 0.42 - 40 * rnd(63, x)); g.lineTo(2048, 1152); g.closePath(); g.fill();
  for (let i = 0; i < 300; i++) { const x = rnd(64, i) * W, y = 1000 - x * 0.42 + rnd(65, i) * 500; g.fillStyle = rnd(66, i) < 0.5 ? "rgba(70,68,66,0.5)" : "rgba(200,198,190,0.5)"; g.fillRect(x, y, 10 + 40 * rnd(67, i), 4 + 12 * rnd(68, i)); }
  save(c, "raw6");
}
console.log("stand-ins written");
