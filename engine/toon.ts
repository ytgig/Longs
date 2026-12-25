// Surströmming short, stage 3 build (2026-11-09): + slicked-back hair (M hairline, swept strands, gel sheen), knit cap,
//   leather apron, headscarf, braids + sweater, chair pose, free arm targets with held items (ArmSpec), builds pear/crowd.
// Surströmming short (2026-11-09): + builds fridge/barrel, Outfit hairline/slick/glasses/goatee/beard/tee/watch, faceExtras().
// Hero outfit: { jacket:"#232838", pants:"#3c4660", boots:"#2a2a30", hat:"hair", hair:"#6a4c38", hairline:0.24, slick:true, skin:"#f0c09a",
//   build:"fridge", glasses:{frame:"#2a2a2e",lens:"#5e5a66"}, goatee:"#6e5444", tee:true, watch:"#1a1a1e" }, seed 7
// Fisherman: { jacket:"#8a7458", pants:"#5a4a3a", boots:"#3a2c22", hat:"hair", hair:"#8c3b2e", hairline:0.3, skin:"#efc6a4", build:"barrel", beard:"#b5562e" }, seed 11
// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
export const WHITE = "#ffffff";
export const MOUTH = "#5a1e28";
export const TONGUE = "#e86e78";
export type C3 = [number, number, number];
export const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
export const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
export const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid" | "fridge" | "barrel" | "pear" | "crowd" | "vest" | "wide" | "lanky" | "beanpole";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  knit?: string; apron?: string; braids?: string; part?: boolean; sweater?: { flake: string }; scarf?: string; egg?: number;
  hairline?: number; slick?: boolean; glasses?: { frame: string; lens: string }; goatee?: string; tee?: boolean; watch?: string; beard?: string;
  /** So Calm: the cop's tactical vest (badge, radio, body cam, pouches, duty belt, gold shoulder patches) */
  vest?: { badge: string; patch: string; belt: string };
  plain?: boolean; zip?: boolean; curly?: boolean; fade?: boolean; stubble?: string; band?: string;
  /** white sneakers with this side-stripe colour */
  kicks?: string;
  /** move raised (grin) brows down this many u so they stay on the skin under a low hairline */
  browDy?: number;
  /** move every other expression's brows down this many u (a low fringe) */
  browLow?: number;
  /** sandwich short: cornrows (row colour), tee graphic, clip-on mic, bald with side tufts, round glasses */
  rows?: string; print?: "car"; mic?: boolean; tufts?: string; roundGlasses?: boolean; flatcap?: boolean;
  /** costumes (NPC crowd): cat ears, a cape behind the body, a hood down on the back */
  ears?: string; cape?: string; collar?: string;
  /** train short: a white mark on the cap front, shorts (bare shins), a chest-harness action camera, white earbuds,
   *  rolled sleeves (bare forearms), a check shirt (line colour), backpack straps (bag colour) */
  capMark?: string; shorts?: boolean; chestCam?: boolean; buds?: boolean; rolled?: boolean; check?: string; bag?: string;
  /** Dexter short: a long-sleeve henley (crew collar + a button placket); long hair behind the shoulders (colour), wavy;
   *  lashes; messy spiky fringe; swept (part off-centre); yellow elbow gloves (colour); a clear face shield; blood spatter
   *  (0..1) on the apron + shield; a chest badge (colour); a police cap band (check + star); a white lab coat (tee colour under) */
  henley?: boolean; long?: string; wavy?: boolean; lashes?: boolean; messy?: boolean; swept?: boolean; gauntlet?: string; shield?: boolean;
  splat?: number; badge?: string; capBand?: boolean; labcoat?: string;
};
export type P2 = [number, number];

export const rad = (d: number) => (d * Math.PI) / 180;
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
export const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
export const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
export const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
export const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

export const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
export const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
/** x of a closed outline's side (side -1 left / 1 right) at height y */
export const headEdgeX = (hp: P2[], side: number, y: number): number => {
  let best = 300;
  for (let i = 0; i < hp.length; i++) { const [x0, y0] = hp[i], [x1, y1] = hp[(i + 1) % hp.length];
    if (y0 !== y1 && (y0 - y) * (y1 - y) <= 0) { const x = x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); if (side > 0 ? x > best : x < best) best = x; } }
  return best;
};
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * ((rnd(seed, 6) < 0.5 ? -1 : 1) * (1 - Math.abs(facing)) + facing), // continuous in facing
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
export const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "calm" | "locked" | "plain" | "chewA" | "chewB" | "bite" | "whisper" | "gasp" | "talk" | "fear";
export type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
export type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick" | "chewA" | "chewB" | "biteO";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
export const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  gasp: { eye: ["shock", "shock"], brow: [-4, -4], mouth: "O" },
  talk: { eye: ["lid", "lid"], brow: [-1, -2], mouth: "o" },
  fear: { eye: ["shock", "shock"], brow: [-3, 2], mouth: "wave" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  calm: { eye: ["lid", "lid"], brow: [0, -1], mouth: "smirk" },
  locked: { eye: ["slit", "slit"], brow: [4, -3], mouth: "dash" },
  // sandwich short: the hero's relaxed neutral face (dot eyes), calm chewing (two mouth shapes), the open bite; whispering NPCs
  plain: { eye: ["dot", "dot"], brow: [0, -1], mouth: "dash" },
  chewA: { eye: ["dot", "dot"], brow: [0, -1], mouth: "chewA" },
  chewB: { eye: ["dot", "dot"], brow: [0, -1], mouth: "chewB" },
  bite: { eye: ["dot", "dot"], brow: [-1, -1], mouth: "biteO" },
  whisper: { eye: ["small", "small"], brow: [-2, 1], mouth: "o" },
};
export const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
export const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
export const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

export const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
export const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

export const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
    // calm chewing with the mouth closed: the flat line shifts and shortens, a small cheek bulge swaps sides
    case "chewA": p.stroke([[mx - 7 * u, my - 0.2 * u], [mx + 5 * u, my - 0.2 * u]], mw); p.arc(mx + 11 * u, my - 1.5 * u, 4 * u, 6.5 * u, -55, 55, 2.6 * u); break;
    case "chewB": p.stroke([[mx - 3.5 * u, my + 0.5 * u], [mx + 6.5 * u, my + 0.5 * u]], mw); p.arc(mx - 10.5 * u, my - 1.5 * u, 4 * u, 6.5 * u, 125, 235, 2.6 * u); break;
    case "biteO": p.ell(mx, my + 1.5 * u, 7.5 * u * k, 8.5 * u, MOUTH, 3 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
export const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, browDy = 0, ex2: { sparkle?: number; lashes?: boolean; browLow?: number; noBrows?: boolean } = {}) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing, bDy = (expr === "grin" || expr === "gasp" || expr === "shock" || expr === "fear" ? browDy : ex2.browLow ?? 0) * u;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === Math.sign(facing) : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const sp = ex2.sparkle ?? 0;
    if (sp > 0.02 && lid < 0.5) { // starry-eyed: a big white eye, a blue iris swelling, two white glints
      const r = (6 + 4.5 * sp) * u, lx = x + look * 3 * u;
      p.ell(x, ey, r, r * 1.08, WHITE, 2.2 * u);
      p.ell(lx, ey + 0.5 * u, r * 0.68, r * 0.72, "#2c4fa8", 0); p.ell(lx, ey + 1.6 * u, r * 0.5, r * 0.46, "#4a7ee0", 0);
      p.dot(lx, ey + 0.5 * u, r * 0.3, INK);
      p.dot(lx - r * 0.32, ey - r * 0.32, r * 0.26, WHITE); p.dot(lx + r * 0.3, ey + r * 0.3, r * 0.12, WHITE);
    }
    if (ex2.lashes && lid < 0.5) for (const k of [0, 1]) p.stroke([[x + side * (3 + 3 * k) * u, ey - 4 * u], [x + side * (6 + 4 * k) * u, ey - (8 - k) * u]], 1.6 * u);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u + bDy; // raised brows dropped onto the skin for low hairlines
    if (ex2.noBrows) { /* covered by goggles */ } else if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous" || expr === "whisper") p.ell(cx - 33 * u * (Math.sign(facing) || 1), cy + 3 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u); // (whisper too: it blinked on and off with every mouth swap)
};

/** our extras: full beard (behind the mouth), goatee, rectangular glasses */
export const faceExtras = (p: Pen, o: Outfit, cx: number, cy: number, W: number, facing: number, expr: Expr = "neutral") => {
  const u = W / 100, fx = cx + 7 * u * facing, mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (o.beard) { // full beard (reads as hair: ragged tufted edge, strands, a moustache), the expression's mouth on top
    const bp: P2[] = [];
    for (let i = 0; i <= 40; i++) { const t = Math.PI * (i / 40), r = 30 * u * (1 + (i % 2 ? -0.07 : 0.03) * Math.sin(t));
      bp.push([mx - r * Math.cos(t), my - 4 * u + r * Math.sin(t) * (0.6 + 0.4 * Math.sin(t))]); }
    p.poly(bp, o.beard, 2.4 * u);
    p.clip(bp, () => {
      const dk = mul(o.beard!, [0.72, 0.66, 0.62]);
      for (let k = -24; k <= 24; k += 6) { const x0 = mx + k * u, y0 = my + 7 * u + Math.abs(k) * 0.12 * u;
        p.stroke(curve([x0, y0], [x0 + k * 0.08 * u, y0 + 8 * u], [x0 + k * 0.12 * u, y0 + 15 * u - Math.abs(k) * 0.25 * u], 6), 1.4 * u, dk); }
    });
    const M = FACE[expr].mouth;
    mouth(p, M, mx, my + 5 * u, u, M === "laugh" ? 0.8 : 0.85);
    for (const s of [-1, 1]) // moustache over the top lip, a shade darker than the beard
      taper(p, [mx + s * 1 * u, my - 3 * u], [mx + s * 17 * u, my + 2.5 * u], 6.5 * u, 2.2 * u, mul(o.beard!, [0.86, 0.82, 0.8]));
  }
  if (o.stubble) { // a short full beard: a crescent along the jaw from ear to ear, filled + stippled, a thin moustache
    const ox = cx + 2 * u * facing, out: P2[] = [], inn: P2[] = [];
    for (let i = 0; i <= 24; i++) { const a = rad(14 + (152 * i) / 24); out.push([ox + 42 * u * Math.cos(a), cy + 4 * u + 38 * u * Math.sin(a)]); }
    for (let i = 24; i >= 0; i--) { const a = rad(22 + (136 * i) / 24); inn.push([ox + 34 * u * Math.cos(a), cy + 13 * u + 24 * u * Math.sin(a) - 4 * u * Math.sin(a) ** 6]); }
    const bp = [...out, ...inn];
    p.g.save(); p.g.globalAlpha = 0.92; p.poly(bp, o.stubble, 0); p.g.restore();
    p.clip(bp, () => { for (let i = 0; i < 60; i++) p.dot(ox + (rnd(7, i) - 0.5) * 80 * u, cy + 18 * u + rnd(8, i) * 26 * u, 1.1 * u, mix(o.stubble!, "#ffffff", 0.18)); });
    for (const sd of [-1, 1]) taper(p, [mx + sd * 2 * u, my - 3.5 * u], [mx + sd * 12 * u, my - 1 * u], 3.4 * u, 1.6 * u, o.stubble);
  }
  if (o.goatee) { // horseshoe moustache joined to a chin goatee, mouth gap left open
    p.arc(mx, my + 1 * u, 11 * u, 8 * u, 190, 350, 4.2 * u, o.goatee);
    for (const s of [-1, 1]) taper(p, [mx + s * 10.5 * u, my - 1 * u], [mx + s * 7 * u, my + 13 * u], 3.8 * u, 2.6 * u, o.goatee);
    p.poly([[mx - 7 * u, my + 9 * u], [mx + 7 * u, my + 9 * u], [mx + 5 * u, my + 19 * u], [mx, my + 22 * u], [mx - 5 * u, my + 19 * u]], o.goatee, 1.4 * u);
  }
  if (o.tufts) for (const side of [-1, 1]) p.ell(cx + side * 44 * u, cy - 9 * u, 7 * u, 12 * u, o.tufts, 1.8 * u); // bald with a fringe of hair over the ears
  if (o.glasses && o.roundGlasses) {
    const g = p.g;
    for (const side of [-1, 1]) {
      const x = fx + side * 13 * u, y = cy + 0.5 * u;
      g.save(); g.globalAlpha = 0.25; p.ell(x, y, 10 * u, 10 * u, o.glasses.lens, 0); g.restore();
      p.ell(x, y, 10 * u, 10 * u, null, 2.6 * u);
    }
    p.stroke([[fx - 3 * u, cy - 2 * u], [fx + 3 * u, cy - 2 * u]], 2.4 * u, o.glasses.frame);
  } else if (o.glasses) {
    const g = p.g;
    for (const side of [-1, 1]) {
      const x = fx + side * 13 * u, rx = 10.5 * u, ry = 7.5 * u, y = cy + 0.5 * u;
      const box: P2[] = [[x - rx, y - ry], [x + rx, y - ry], [x + rx * 0.92, y + ry], [x - rx * 0.92, y + ry]];
      g.save(); g.globalAlpha = 0.42; p.poly(box, o.glasses.lens, 0); g.restore();
      p.poly(box, null, 2.6 * u);
      p.stroke([[x + side * rx, y - ry + u], [x + side * (rx + 9 * u), y - ry - u]], 2.4 * u, o.glasses.frame);
    }
    p.stroke([[fx - 2.5 * u, cy - 5 * u], [fx + 2.5 * u, cy - 5 * u]], 2.4 * u, o.glasses.frame);
  }
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
export const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous" || expr === "whisper") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean, visorOnly = false) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "knit" || o.hat === "scarf") {
    // knit cap (rolled cuff, ribs, a few hair tufts below at the temples) / headscarf (cloth to the brow, sides down the jaw)
    const knit = o.hat === "knit", cut = crown + (knit ? 0.17 : 0.22) * HH, col = knit ? o.knit ?? "#7a5a40" : o.scarf ?? "#efe6d2";
    if (knit && o.hair) for (const s of [-1, 1]) {
      const x0 = cx + s * 29 * u, x1 = cx + s * 39 * u; // tufts tucked inside the head outline, outside the brow columns
      p.poly([[x0, cut - u], [x1, cut - u], [cx + s * 38 * u, cut + 8 * u], [cx + s * 35 * u, cut + 4 * u], [cx + s * 32 * u, cut + 9 * u], [cx + s * 30 * u, cut + 4 * u]], o.hair, 2 * u);
    }
    if (!knit) for (const s of [-1, 1]) // scarf sides down to the jaw, behind nothing (outside the eye columns)
      p.poly([[cx + s * 38 * u, cut - 2 * u], [cx + s * 53 * u, cut - 2 * u], [cx + s * 46 * u, hc + 30 * u], [cx + s * 34 * u, hc + 36 * u], [cx + s * 40 * u, hc + 12 * u]], shade(col, 0.94), 2.4 * u);
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([, y], i) => y < cut && !(hp[(i + n - 1) % n][1] < cut)));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * (knit ? 1.07 : 1.05), cut + (y - cut) * (knit ? 1.5 : 1.05)] as P2);
    if (arc.length < 3) return;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    if (knit) {
      p.clip(arc, () => {
        p.band([[cx - 60 * u, cut - 5 * u], [cx + 60 * u, cut - 5 * u]], shade(col, 0.82), 10 * u, 0);
        for (let k = -48; k <= 48; k += 6) p.stroke([[cx + k * u, cut - 1 * u], [cx + k * u, cut - 9 * u]], 1.1 * u, shade(col, 0.62));
        const top = cut - 1.5 * (cut - crown);
        for (let k = -40; k <= 40; k += 10) p.stroke(curve([cx + k * u, cut - 11 * u], [cx + k * 0.8 * u, top + 0.45 * (cut - top)], [cx + k * 0.45 * u, top - 2 * u], 8), 1.2 * u, shade(col, 0.7));
        p.stroke([[cx - 60 * u, cut - 10 * u], [cx + 60 * u, cut - 10 * u]], 1.6 * u, shade(col, 0.55)); // cuff fold, clipped to the cap
      });
    } else p.stroke(curve([cx - 30 * u, cut - 2 * u], [cx, cut + 2 * u], [cx + 30 * u, cut - 2 * u], 8), 1.4 * u, shade(col, 0.7));
    p.poly(arc, null, ow);
  } else if (o.hat === "cap" || o.hat === "hair") {
    const slick = o.hat === "hair" && !!o.slick && !o.rows;
    // slicked back: an M hairline (temples receded, a soft point in the middle), always >= 3u above every brow
    const SLICK: [number, number][] = [[0, 0.235], [0.1, 0.215], [0.3, 0.185], [0.52, 0.125], [0.72, 0.16], [0.9, 0.26], [1.0, 0.36], [1.2, 0.5]];
    const slickCut = (x: number) => { const t = Math.abs(x - cx) / (W / 2);
      for (let i = 1; i < SLICK.length; i++) if (t <= SLICK[i][0]) { const [a0, b0] = SLICK[i - 1], [a1, b1] = SLICK[i]; return crown + (b0 + ((b1 - b0) * (t - a0)) / (a1 - a0)) * HH; }
      return crown + 0.5 * HH; };
    const cut = crown + (o.hat === "cap" ? (o.flatcap ? 0.2 : 0.3) : (o.hairline ?? 0.42)) * HH;
    // a flat cap's visor is drawn again after the face (front views): the brows tuck under it (drawn over it they tangled)
    const visor = () => { const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
      p.ell(px, py, (o.flatcap ? 27 : 32) * u, (o.flatcap ? 0.05 : 0.06) * HH, shade(o.cap!, 0.8), o.flatcap ? 0.55 * ow : ow, 0, 180, (a * 180) / Math.PI); };
    if (visorOnly) { if (o.hat === "cap" && o.flatcap && !side) visor(); return; }
    const keep = (x: number, y: number) => slick ? y < slickCut(x) - (side ? 0 : 0) : y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (slick) { // follow the M hairline back across the forehead
      const [x0] = arc[arc.length - 1], [x1] = arc[0];
      for (let i = 1; i < 24; i++) { const x = x0 + ((x1 - x0) * i) / 24; arc.push([x, slickCut(x)]); }
    } else if (o.hat === "hair" && o.messy) { // messy: a jagged spiky fringe
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 12; i++) { const t = i / 12, x = x0 + (x1 - x0) * t; arc.push([x, y0 + (y1 - y0) * t + (i % 2 ? 6 : -1) * u + 2 * u * Math.sin(i * 2.3 + seed)]); }
    } else if (o.hat === "hair" && o.part) { // smooth centre-parted fringe, a little lower at the temples
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 16; i++) { const t = i / 16, x = x0 + (x1 - x0) * t; arc.push([x, y0 + (y1 - y0) * t - 7 * u * Math.sin(Math.PI * t)]); }
    } else if (o.hat === "hair" && !o.slick && !o.fade && !o.rows) { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    if (o.hat === "hair" && o.messy) for (let i = 0; i < arc.length; i += 3) { const q = arc[i]; if (q[1] < crown + 0.16 * HH) { const dx = q[0] - cx, dy = q[1] - hc, d = Math.hypot(dx, dy) || 1; q[0] += (dx / d) * 7 * u; q[1] += (dy / d) * 7 * u; } } // tufts sticking up
    if (slick) { // a little lift over the forehead (combed-up volume) on the top contour
      for (const q of arc) if (q[1] < crown + 0.12 * HH) q[1] -= 3 * u * (1 - Math.min(1, Math.abs(q[0] - cx) / (0.45 * W)));
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    const curly = o.hat === "hair" && !!o.curly;
    if (curly) for (let i = 0; i < arc.length; i += 2) if (arc[i][1] < cut - 3 * u) p.ell(arc[i][0], arc[i][1], 6.2 * u, 6.2 * u, col, 2 * u);
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    if (curly) { // curl marks inside + a soft ink line only along the hairline (the bumps carry the outer ink)
      p.clip(arc, () => { for (let i = 0; i < 34; i++) { const x = cx + (rnd(seed, i) - 0.5) * 84 * u, y = crown + 8 * u + rnd(seed, i + 40) * (cut - crown - 12 * u);
        p.dot(x, y, 2.6 * u, mul(col, [0.55, 0.5, 0.5])); p.dot(x - 1 * u, y - 1.2 * u, 1 * u, mix(col, "#ffffff", 0.25)); } });
      const hl = arc.filter(([, y]) => y > cut - 4 * u); if (hl.length > 1) p.stroke(hl, 2 * u);
    } else p.poly(arc, null, ow);
    if (o.hat === "hair" && o.fade) p.clip(hp, () => { for (let i = 0; i < 40; i++) p.dot(cx + (rnd(seed, i) - 0.5) * 1.7 * H.a, cut - 2 * u + rnd(seed, i + 70) * 3 * u, 0.8 * u, mix(col, "#c08a6a", 0.4)); });
    if (o.hat === "hair" && o.rows) p.clip(arc, () => { // cornrows: plaited rows from the hairline back over the crown
      for (const k of [-33, -20, -7, 7, 20, 33]) {
        const a0: P2 = [cx + k * u, cut - 2 * u], b0: P2 = [cx + k * 0.45 * u, crown + 3 * u];
        p.stroke([a0, b0], 1.6 * u, o.rows!);
        for (let i = 1; i < 6; i++) { const t = i / 6, x = a0[0] + (b0[0] - a0[0]) * t, y = a0[1] + (b0[1] - a0[1]) * t; p.stroke([[x - 2.6 * u, y + 1.6 * u], [x, y - 0.4 * u], [x + 2.6 * u, y + 1.6 * u]], 1.1 * u, o.rows!); }
      }
    });
    if (slick) { // combed straight back: strands rise from the hairline and sweep over the top toward the crown + a gel sheen
      const dark = mul(col, [0.5, 0.48, 0.46]);
      p.clip(arc, () => {
        for (const k of [-44, -34, -24, -14, -5, 5, 14, 24, 34, 44]) {
          const x0 = cx + k * u, y0 = slickCut(x0) - 1.5 * u;
          p.stroke(curve([x0, y0], [cx + k * 0.78 * u, crown + 7 * u], [cx + k * 0.42 * u, crown - 6 * u], 10), (Math.abs(k) < 20 ? 1.9 : 1.6) * u, dark);
        }
      });
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else if (!o.flatcap) {
        if (o.capMark) { const [mx, my] = R([[cx + facing * 6 * u, cut - 0.11 * HH]])[0]; p.stroke([[mx - 7 * u, my + 2 * u], [mx - 1 * u, my + 3.5 * u], [mx + 8 * u, my - 3 * u]], 2.6 * u, o.capMark); }
        visor();
        if (o.capBand) { // a police band: a black-and-white check strip round the cap above the peak, a silver star badge
          const yb = cut - 0.085 * HH;
          p.clip(arc, () => { p.band(R([[cx - 60 * u, yb], [cx + 60 * u, yb]]), "#f2f2f2", 0.075 * HH, 0);
            for (let i = -8; i <= 8; i++) for (const r of [0, 1]) if ((i + r) % 2 === 0) { const [qx, qy] = R([[cx + i * 7 * u, yb - 0.0375 * HH + r * 0.0375 * HH]])[0]; p.poly(rrect(qx, qy, qx + 7 * u, qy + 0.0375 * HH, 0), "#16171c", 0); } });
          const [bx, by] = R([[cx + facing * 6 * u, yb - 0.13 * HH]])[0], st: P2[] = [];
          for (let i = 0; i < 12; i++) { const r = i % 2 ? 3 * u : 7 * u, an = (i / 12) * Math.PI * 2 - Math.PI / 2; st.push([bx + r * Math.cos(an), by + r * Math.sin(an)]); }
          p.poly(st, "#d8dce4", 1.2 * u);
        }
      }
      void deg; void col;
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];

export const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
  fridge: { a: 120, torso: 1.25, legs: 1.12, tw: 1.08 },
  barrel: { a: 116, torso: 1.05, legs: 0.95, tw: 1.12 },
  pear: { a: 110, torso: 1.08, legs: 1.28, tw: 0.92 },
  beanpole: { a: 112, torso: 1.2, legs: 1.72, tw: 0.74 }, // the sandwich hero: tall and slim, long legs
  crowd: { a: 116, torso: 1.08, legs: 1.36, tw: 0.8 },
  vest: { a: 118, torso: 1.16, legs: 1.34, tw: 1.06 },   // the cop: a boxy vest torso on ordinary legs
  wide: { a: 122, torso: 1.2, legs: 1.24, tw: 1.22 },    // White Tee: broad, heavy-set
  lanky: { a: 110, torso: 1.02, legs: 1.62, tw: 0.76 },  // Cream Jacket: tall and long-legged
};

/** a freely posed arm: hand target in canvas design units (upright card, before tilt), elbow bent outward (bend 0..1,
 *  negative = inward), drawn in front of the torso when front; item = prop held in that hand (drawn over the hand);
 *  finger = a pointing finger toward `fingerAng` (canvas radians) */
/** point-in-polygon (even-odd) */
const inPoly = ([x, y]: P2, pts: P2[]) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
/** elbow (+1 / -1): a FIXED side of the shoulder->hand line for the elbow (the default "outward in x" rule flips the elbow in one
 *  frame when the hand passes shoulder height); split: arms of the set are drawn as strokes, then every `under` prop, then the
 *  hand dots, so the arms pass behind a prop held in both hands and both hands sit on it */
export type ArmSpec = { hand: P2; elbowAt?: P2; bend?: number; reach?: number; front?: boolean; over?: boolean; core?: boolean; elbow?: number; split?: boolean; item?: (p: Pen, h: P2, u: number) => void; under?: (p: Pen, h: P2, u: number) => void; finger?: number; tag?: string };
export type FrontOpts = {
  arms?: [ArmSpec | null, ArmSpec | null];
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall" | "chair" | "run"; look?: number; blink?: boolean | number; lift?: number;
  /** So Calm: 0 standing .. ~0.55 half crouch (hands on knees) .. 1 sprinter's set (hands on the ground) */
  crouch?: number;
  /** scale of the march/stroll body bob (ease it to 0 into a stop, or the body jumps up when the mode turns to stand) */
  bobK?: number;
  /** seen from behind (no face; the back of the head, the back of the clothes) */
  rear?: boolean;
  /** starry eyes 0..1 */
  sparkle?: number;
  /** safety goggles: 0 up on the forehead .. 1 over the eyes (undefined = none) */
  goggles?: number;
  /** gum bubble: radius 0..1 (x 15u) in front of the mouth; -1..0 = the pop splat */
  bubble?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: number; seed?: number;
};

/** in the sprinter's set the head sinks between the shoulders (a forward lean seen from the front), in head heights */
export const HEAD_SINK = 0.14;
export const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string, kicks?: string) => {
  if (!kicks) {
    if (col !== INK) p.stroke([a, b], w + 3, INK);
    p.stroke([a, b], w, col);
    return;
  }
  // So Calm: a chunky white sneaker (bigger toe box, a coloured side stripe, a grey sole line)
  const W2 = w * 1.22, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const s = ny > 0 ? -1 : 1; // offset "up" (toward smaller y)
  const at = (t: number, o: number): P2 => [a[0] + dx * t + nx * o * s, a[1] + dy * t + ny * o * s];
  p.stroke([at(-0.06, 0.05 * W2), at(1.04, -0.02 * W2)], W2 + 3, INK);
  p.stroke([at(-0.06, 0.05 * W2), at(1.04, -0.02 * W2)], W2, col);
  p.stroke([at(0.0, -0.36 * W2), at(1.02, -0.36 * W2)], 0.2 * W2, "#b9b7c4"); // sole line
  p.stroke([at(0.18, 0.12 * W2), at(0.72, 0.0)], 0.24 * W2, kicks); // side stripe
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, rear = false, bubble = 0 } = opts;
  const cr = clamp(opts.crouch ?? 0, 0, 1), crH = Math.min(cr, 0.6) / 0.6, crS = Math.max(0, cr - 0.6) / 0.4;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = (opts.bobK ?? 1) * (mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : mode === "run" ? 0.032 * tall * Math.cos(2 * two * phase) : 0);
  // crouch: the hips drop (0.36 of the leg height at the half crouch, 0.62 in the set) and the torso foreshortens as it
  // leans toward / away from the lens (0.86 at the half crouch, 0.62 in the set)
  const crDrop = Bd.legs * HH * (0.36 * crH + 0.42 * crS), crTorso = 1 - 0.14 * crH - 0.34 * crS;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : mode === "chair" ? sole - 0.86 * Bd.legs * HH : sole - Bd.legs * HH + bob + crDrop;
  const chin = torsoBot - Bd.torso * HH * crTorso, hc = chin - H.b + HEAD_SINK * HH * crS, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = o.tee && o.plain ? mix(skin, INK, o.print ? 0.35 : 0.3) : mix(o.jacket, INK, o.build === "barrel" ? 0.84 : 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "chair") { // seated on a chair seen from the front: thighs foreshortened, shins straight down, knees apart
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 27 * u, hipY + 0.12 * HH], f: P2 = [300 + side * 25 * u, sole - 4 * u];
      p.stroke([h, k, f], legW, legCol);
      footStroke(p, [f[0] - side * 3 * u, f[1]], [f[0] + side * 13 * u, f[1] + 0.5 * u], footW, footCol, o.kicks);
    }
  } else if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol, o.kicks);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol, o.kicks);
    });
  } else if (cr > 0) {
    // bent legs, knees pushed out; in the set the left knee comes down near the ground and its foot goes back (shorter)
    for (const side of [-1, 1]) {
      // half crouch: knees pushed out; set: knees come back in under the shoulders (the front knee up, the back knee
      // near the ground), the feet tuck in behind (shorter: seen end-on)
      const back = side < 0 ? crS : 0;
      const hx = 300 + side * 15 * u, fx = 300 + side * (21 + 8 * crH - 6 * crS) * u, fy = sole - 4 * u - back * 0.05 * HH;
      const kx = 300 + side * (22 + 30 * crH - 24 * crS) * u;
      const ky = lerp2([hipY, 0], [fy, 0], 0.48 + 0.14 * crH)[0] + (side > 0 ? -0.04 * HH * crS : 0.1 * HH * crS);
      p.stroke(curve([hx, hipY], [kx, ky], [fx, fy], 10), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * (13 - 6 * crS) * u, fy + 0.5 * u], footW, footCol, o.kicks);
    }
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol, o.kicks);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : mode === "run" ? lift * 2.3 : 0;
    const shin = o.shorts ? mix(skin, INK, 0.3) : legCol;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      // run: the lifted knee comes up and toward the lens (it bulges out and up), the foot tucks in under the body
      const hx = 300 + side * 15 * u, fx = 300 + side * (mode === "run" ? 20 * u - 0.03 * up : 22 * u), fy = sole - 4 * u - up;
      const k: P2 = mode === "run" ? [(hx + fx) / 2 + side * (2.5 * u + up * 0.22), (hipY + fy) / 2 - up * 0.32] : [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      const lc = curve([hx, hipY], k, [fx, fy]);
      p.stroke(lc, legW, shin);
      if (o.shorts) { const n = Math.floor(lc.length * 0.48); p.stroke(lc.slice(0, n + 1), legW * 2.3, INK); p.stroke(lc.slice(0, n + 1), legW * 2.3 - 2.4 * u, o.pants); }
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol, o.kicks);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : mode === "run" ? 2.4 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.egg ?? (o.build === "stout" ? 0.17 : o.build === "pear" ? 0.22 : o.build === "fridge" ? 0.06 : 0.12),
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" || mode === "run" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; spec?: ArmSpec };
  const arms: Arm[] = [];
  // crouch: unless posed, the hands rest on the knees (half crouch) and go down to the ground ahead (the set)
  const crArm = (side: number): ArmSpec => {
    const kx = 300 + side * (22 + 30 * crH) * u, ky = lerp2([hipY, 0], [sole - 4 * u, 0], 0.48 + 0.14 * crH)[0] - 6 * u;
    // set: fingertips on the ground, wide (outside the feet and shoulders), arms nearly straight
    const gx = tcx + side * Math.max(0.7 * T.a + 2 * u, 40 * u), gy = sole - 6 * u;
    return { hand: lerp2([kx - side * 4 * u, ky], [gx, gy], crS), bend: 0.6 - 0.4 * crS, reach: 1.5 };
  };
  const armSpecs = opts.arms ?? (cr > 0 && mode !== "sit" && mode !== "fall" ? [crArm(-1), crArm(1)] as [ArmSpec, ArmSpec] : undefined);
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (armSpecs) {
    // free arms: two-bone IK, elbow pushed outward (away from the body on that side); reach scales the arm length
    armSpecs.forEach((A, i) => {
      const side = i ? 1 : -1;
      if (!A) { arms.push({ pts: hang(side, 0), front: false }); return; }
      if (A.elbowAt) { arms.push({ pts: [sh(side), A.elbowAt, A.hand], front: !!A.front, spec: A }); return; } // an explicit elbow (curve control point)
      const S = sh(side), dx = A.hand[0] - S[0], dy = A.hand[1] - S[1], d = Math.hypot(dx, dy) || 1, L = 0.95 * HH * (A.reach ?? 1), l = L / 2;
      const Hh: P2 = d > L * 0.999 ? [S[0] + (dx * L * 0.999) / d, S[1] + (dy * L * 0.999) / d] : A.hand;
      const reach = Math.min(d, L * 0.999), off = Math.sqrt(Math.max(0, l * l - (reach / 2) ** 2)) * Math.abs(A.bend ?? 1);
      const nx = -dy / d, ny = dx / d, out = side * nx >= 0 ? 1 : -1, k = A.elbow ? Math.sign(A.elbow) : (A.bend ?? 1) < 0 ? -out : out;
      arms.push({ pts: [S, [(S[0] + Hh[0]) / 2 + nx * off * k, (S[1] + Hh[1]) / 2 + ny * off * k], Hh], front: !!A.front, spec: A });
    });
  } else if (mode === "run") {
    for (const side of [-1, 1]) { const S = sh(side), k = side * sw; // pumping: the hand swings between hip and chin, elbow bent out
      const Hd: P2 = [tcx + side * (0.55 * T.a + 6 * u), chin + (0.62 - 0.36 * k) * HH], E: P2 = [tcx + side * (1.2 * T.a + 8 * u), (S[1] + Hd[1]) / 2 + 0.16 * HH];
      arms.push({ pts: [S, E, Hd], front: k > 0 }); }
  } else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const armHalo = mix(o.jacket, "#ffffff", 0.3);
  /** part 0 = everything; 1 = the arm stroke only; 2 = the `under` prop only; 3 = the hand dot and what sits on it */
  const drawArm = (a: Arm, part = 0) => {
    if (part === 0 || part === 2) a.spec?.under?.(p, a.pts[2], u);
    if (part === 2) return;
    const ac = curve(a.pts[0], a.pts[1], a.pts[2]);
    // a dark stick arm over the dark tee: a lighter knock-out rim round the forearm and hand (clipped to the torso) keeps
    // the same ink limb readable; only the forearm, so no sliver shows where the upper arm runs along the body edge
    if (part !== 3 && a.front && !dress && o.tee && !o.plain && (a.spec?.core ?? inPoly(a.pts[2], tp))) p.clip(tp, () => { p.stroke(ac.slice(Math.floor(ac.length * 0.45)), 9.6 * u, armHalo); p.dot(a.pts[2][0], a.pts[2][1], 9.8 * u, armHalo); });
    if (part !== 3) { p.stroke(ac, 5.2 * u, armCol);
      if (o.rolled) { const n = Math.floor(ac.length * 0.5); p.stroke(ac.slice(n), 5.2 * u, mix(skin, INK, 0.3)); const [cx2, cy2] = ac[n]; p.dot(cx2, cy2, 4.4 * u, shade(o.jacket, 0.9)); }
      if (o.gauntlet) { const n = Math.floor(ac.length * 0.48), fa = ac.slice(n); p.stroke(fa, 9.4 * u, INK); p.stroke(fa, 7 * u, o.gauntlet); p.ell(fa[0][0], fa[0][1], 5.2 * u, 5.2 * u, o.gauntlet, 1.6 * u); } }
    if (part === 1) return;
    if (o.gauntlet) p.ell(a.pts[2][0], a.pts[2][1], 7.4 * u, 7.4 * u, o.gauntlet, 1.8 * u); else p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    if ((o.watch || o.band) && a === arms[o.band ? (rear ? 1 : 0) : 1]) { // his right wrist: screen-left from the front, screen-right from behind // a strap band across the wrist, 10u behind the hand dot
      const c = curve(a.pts[0], a.pts[1], a.pts[2]); let k = c.length - 1, d = 0;
      while (k > 0 && d < 10 * u) { d += Math.hypot(c[k][0] - c[k - 1][0], c[k][1] - c[k - 1][1]); k--; }
      const [wx, wy] = c[k], dx = c[c.length - 1][0] - wx, dy = c[c.length - 1][1] - wy, L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L;
      const band: P2[] = [[wx - tx * 2.6 * u - ty * 4.2 * u, wy - ty * 2.6 * u + tx * 4.2 * u], [wx + tx * 2.6 * u - ty * 4.2 * u, wy + ty * 2.6 * u + tx * 4.2 * u],
        [wx + tx * 2.6 * u + ty * 4.2 * u, wy + ty * 2.6 * u - tx * 4.2 * u], [wx - tx * 2.6 * u + ty * 4.2 * u, wy - ty * 2.6 * u - tx * 4.2 * u]];
      p.poly(band, o.band ?? "#4a505c", 1.1 * u);
    }
    if (a.spec?.finger !== undefined) { const [hx, hy] = a.pts[2], fa = a.spec.finger; p.stroke([[hx, hy], [hx + Math.cos(fa) * 11 * u, hy + Math.sin(fa) * 11 * u]], 3.4 * u); }
    a.spec?.item?.(p, a.pts[2], u);
  };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (o.cape && !rear) { // a cape hanging behind the shoulders to the knees
    const cp: P2[] = [[tcx - 0.8 * T.a, chin + 0.05 * HH], [tcx + 0.8 * T.a, chin + 0.05 * HH], [tcx + 1.25 * T.a, Math.min(sole - 0.25 * HH, torsoBot + 0.5 * HH)], [tcx - 1.25 * T.a, Math.min(sole - 0.25 * HH, torsoBot + 0.5 * HH)]];
    p.gradFill(cp, o.cape, mul(o.cape, SH_CLOTH), light, 0.3); p.poly(cp, null, 3 * u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    if (o.labcoat) { // the lab coat's skirt to mid-thigh, open at the front (the trousers show between the panels)
      for (const sd of [-1, 1]) { const sk: P2[] = [[tcx + sd * 0.04 * T.a, torsoBot - 0.1 * HH], [tcx + sd * 1.02 * T.a, torsoBot - 0.1 * HH], [tcx + sd * 1.1 * T.a, torsoBot + 0.5 * HH], [tcx + sd * 0.1 * T.a, torsoBot + 0.5 * HH]];
        p.gradFill(sk, o.jacket, mul(o.jacket, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
        if (sd > 0) p.poly(rrect(tcx + 0.4 * T.a, torsoBot + 0.08 * HH, tcx + 0.85 * T.a, torsoBot + 0.26 * HH, 2 * u), null, 1.4 * u); }
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.check) { // a check shirt: dark bands both ways, darker where they cross
        const st = 11 * u;
        for (let x = tcx - 1.4 * T.a; x < tcx + 1.4 * T.a; x += 2 * st) p.stroke([[x, chin - 0.3 * HH], [x, torsoBot + 0.2 * HH]], 4.4 * u, "rgba(30,30,36,0.55)");
        for (let y = chin - 0.2 * HH; y < torsoBot + 0.2 * HH; y += 2 * st) p.stroke([[tcx - 1.4 * T.a, y], [tcx + 1.4 * T.a, y]], 4.4 * u, "rgba(30,30,36,0.55)");
      }
      if (o.bag && !rear) for (const sd of [-1, 1]) p.band([[tcx + sd * 0.5 * T.a, chin - 0.05 * HH], [tcx + sd * 0.72 * T.a, torsoBot - 0.25 * HH], [tcx + sd * 1.05 * T.a, torsoBot - 0.05 * HH]], o.bag, 5 * u, 1.2 * u);
      if (o.chestCam && !rear) for (const sd of [-1, 1]) { // the harness: two straps over the shoulders to a chest plate
        p.band([[tcx + sd * 0.55 * T.a, chin - 0.06 * HH], [tcx + sd * 0.16 * T.a, chin + 0.32 * HH]], "#1a1a1f", 4.2 * u, 1 * u);
        p.band([[tcx + sd * 0.16 * T.a, chin + 0.36 * HH], [tcx + sd * 1.1 * T.a, chin + 0.42 * HH]], "#1a1a1f", 3.8 * u, 1 * u); }
      if (o.chestCam && rear) for (const sd of [-1, 1]) { // the harness from behind: the straps cross the back to the waist strap
        p.band([[tcx + sd * 0.55 * T.a, chin - 0.06 * HH], [tcx - sd * 0.3 * T.a, chin + 0.4 * HH]], "#1a1a1f", 4.2 * u, 1 * u);
        p.band([[tcx - 1.1 * T.a, chin + 0.42 * HH], [tcx + 1.1 * T.a, chin + 0.42 * HH]], "#1a1a1f", 3.8 * u, 1 * u); }
      if (rear) { // the back: a centre seam (shirt) / the vest's back panel, nothing else
        if (o.vest) { p.poly(rrect(tcx - 0.6 * T.a, chin + 0.2 * HH, tcx + 0.6 * T.a, torsoBot - 0.18 * HH, 6 * u), shade(o.jacket, 0.82), 1.6 * u);
          p.band([[tcx - 1.2 * T.a, torsoBot - 0.06 * HH], [tcx + 1.2 * T.a, torsoBot - 0.06 * HH]], o.vest.belt, 0.1 * HH, 1.2 * u);
          // duty belt seen from behind: holster + pouches on the hips, a radio at the back, cuff case
          p.poly(rrect(tcx - 0.86 * T.a, torsoBot - 0.11 * HH, tcx - 0.62 * T.a, torsoBot + 0.1 * HH, 2 * u), "#121216", 1.2 * u);
          p.poly(rrect(tcx + 0.62 * T.a, torsoBot - 0.1 * HH, tcx + 0.8 * T.a, torsoBot + 0.03 * HH, 2 * u), "#121216", 1.2 * u);
          p.poly(rrect(tcx + 0.14 * T.a, torsoBot - 0.13 * HH, tcx + 0.36 * T.a, torsoBot + 0.04 * HH, 2 * u), "#17181d", 1.2 * u);
          p.ell(tcx - 0.28 * T.a, torsoBot - 0.05 * HH, 5 * u, 3.6 * u, "#2a2c33", 1.1 * u);
        }
        else if (o.zip) p.stroke([[tcx, chin + 0.12 * HH], [tcx, torsoBot - 0.08 * HH]], 1.2 * u, shade(o.jacket, 0.72));
      } else if (o.vest) { // tactical vest: name tape (blank), badge, radio + cord, body cam, pouches, duty belt
        const V2 = o.vest;
        p.poly(rrect(tcx - 0.62 * T.a, chin + 0.16 * HH, tcx + 0.62 * T.a, torsoBot - 0.2 * HH, 6 * u), shade(o.jacket, 1.12), 1.4 * u);
        p.band([[tcx + 0.1 * T.a, chin + 0.28 * HH], [tcx + 0.52 * T.a, chin + 0.28 * HH]], shade(o.jacket, 0.62), 5 * u, 0.8 * u); // name tape
        const bx = tcx - 0.34 * T.a, by = chin + 0.3 * HH; // badge (wearer's left = screen right? keep screen-left)
        p.poly([[bx - 7 * u, by - 7 * u], [bx, by - 9.5 * u], [bx + 7 * u, by - 7 * u], [bx + 6 * u, by + 3 * u], [bx, by + 9 * u], [bx - 6 * u, by + 3 * u]], V2.badge, 1.4 * u);
        p.dot(bx, by - 1 * u, 2.4 * u, shade(V2.badge, 0.72));
        p.poly(rrect(tcx - 7 * u, chin + 0.42 * HH, tcx + 7 * u, chin + 0.42 * HH + 13 * u, 3 * u), "#141418", 1.2 * u); // body cam
        p.dot(tcx + 3 * u, chin + 0.42 * HH + 4 * u, 1.8 * u, "#ff3a3a");
        p.dot(tcx - 2 * u, chin + 0.42 * HH + 8 * u, 2.6 * u, "#3a3f50");
        for (let i = 0; i < 4; i++) { const x = tcx - 0.55 * T.a + i * 0.37 * T.a; p.poly(rrect(x - 0.15 * T.a, torsoBot - 0.36 * HH, x + 0.15 * T.a, torsoBot - 0.2 * HH, 2 * u), shade(o.jacket, 0.78), 1.2 * u); }
        p.band([[tcx - 1.2 * T.a, torsoBot - 0.06 * HH], [tcx + 1.2 * T.a, torsoBot - 0.06 * HH]], V2.belt, 0.11 * HH, 1.2 * u);
        p.poly(rrect(tcx + 0.62 * T.a, torsoBot - 0.11 * HH, tcx + 0.86 * T.a, torsoBot + 0.08 * HH, 2 * u), "#121216", 1.2 * u); // holster-side pouch
        p.poly(rrect(tcx - 0.8 * T.a, torsoBot - 0.1 * HH, tcx - 0.62 * T.a, torsoBot + 0.02 * HH, 2 * u), "#121216", 1.2 * u);
        p.dot(tcx, torsoBot - 0.06 * HH, 3 * u, "#8a8e96"); // buckle
      } else if (o.zip) { // a zip jacket: stand collar, the zip, two slash pockets
        p.stroke([[tcx + 1 * u, chin + 0.08 * HH], [tcx + 1 * u, torsoBot - 0.04 * HH]], 1.6 * u, shade(o.jacket, 0.62));
        for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.42 * T.a, torsoBot - 0.36 * HH], [tcx + sd * 0.62 * T.a, torsoBot - 0.18 * HH]], 1.4 * u, shade(o.jacket, 0.66));
        p.band([[tcx - 0.9 * T.a, torsoBot - 0.05 * HH], [tcx + 0.9 * T.a, torsoBot - 0.05 * HH]], shade(o.jacket, 0.86), 0.07 * HH, 0);
      } else if (o.labcoat) { // the lab coat: a V showing the tee, lapels, a breast pocket with a pen, two buttons
        p.poly([[tcx - 0.3 * T.a, chin - 0.04 * HH], [tcx + 0.3 * T.a, chin - 0.04 * HH], [tcx, chin + 0.38 * HH]], o.labcoat, 0);
        for (const sd of [-1, 1]) p.stroke([[tcx + sd * 0.3 * T.a, chin - 0.04 * HH], [tcx + sd * 0.42 * T.a, chin + 0.16 * HH], [tcx, chin + 0.4 * HH]], 1.6 * u, shade(o.jacket, 0.7));
        p.stroke([[tcx, chin + 0.4 * HH], [tcx, torsoBot]], 1.4 * u, shade(o.jacket, 0.72));
        p.poly(rrect(tcx - 0.78 * T.a, chin + 0.22 * HH, tcx - 0.4 * T.a, chin + 0.36 * HH, 1.5 * u), null, 1.3 * u); p.stroke([[tcx - 0.66 * T.a, chin + 0.15 * HH], [tcx - 0.66 * T.a, chin + 0.26 * HH]], 2 * u, "#3a6ac8");
        for (let i = 0; i < 2; i++) p.dot(tcx + 3 * u, chin + (0.5 + 0.18 * i) * HH, 1.8 * u, shade(o.jacket, 0.6));
      } else if (o.henley) { // a long-sleeve henley: crew collar + a short button placket
        p.arc(tcx, chin - 0.02 * HH, 16 * u, 8 * u, 10, 170, 3 * u, shade(o.jacket, 0.62));
        p.stroke([[tcx, chin + 0.04 * HH], [tcx, chin + 0.3 * HH]], 1.4 * u, shade(o.jacket, 0.6));
        for (let i = 0; i < 3; i++) { const by = chin + (0.08 + 0.09 * i) * HH; p.dot(tcx + 3 * u, by, 2.2 * u, INK); p.dot(tcx + 3 * u, by, 1.5 * u, mix(o.jacket, "#ffffff", 0.35)); }
      } else if (o.tee && o.plain) { // plain tee: just the crew collar
        p.arc(tcx, chin - 0.02 * HH, 16 * u, 8 * u, 10, 170, 3 * u, shade(o.jacket, o.print ? 0.6 : 0.72));
        if (o.print === "car") { // retro graphic: orange swash, blue landscape band, little red car (no letters)
          const y0 = chin + 0.36 * HH;
          p.stroke([[tcx - 24 * u, y0 - 7 * u], [tcx - 8 * u, y0 - 12 * u], [tcx + 10 * u, y0 - 9 * u], [tcx + 24 * u, y0 - 13 * u]], 3.2 * u, "#d8743a");
          p.poly([[tcx - 26 * u, y0 + 6 * u], [tcx - 12 * u, y0 - 2 * u], [tcx, y0 + 3 * u], [tcx + 14 * u, y0 - 4 * u], [tcx + 26 * u, y0 + 4 * u], [tcx + 26 * u, y0 + 12 * u], [tcx - 26 * u, y0 + 12 * u]], "#5f8fd0", 1.2 * u);
          p.poly([[tcx - 20 * u, y0 + 17 * u], [tcx - 15 * u, y0 + 9 * u], [tcx + 2 * u, y0 + 7 * u], [tcx + 10 * u, y0 + 11 * u], [tcx + 21 * u, y0 + 12 * u], [tcx + 22 * u, y0 + 18 * u]], "#c8312c", 1.4 * u);
          p.poly([[tcx - 11 * u, y0 + 10 * u], [tcx - 7 * u, y0 + 6 * u], [tcx + 3 * u, y0 + 6 * u], [tcx + 6 * u, y0 + 10 * u]], "#bfe0f2", 1.1 * u);
          for (const x of [-12, 13]) { p.ell(tcx + x * u, y0 + 18 * u, 4 * u, 4 * u, "#1d1b22", 1 * u); p.ell(tcx + x * u, y0 + 18 * u, 1.6 * u, 1.6 * u, "#c9ccd2", 0); }
        }
        if (o.mic) p.ell(tcx + 3 * u, chin + 0.06 * HH, 2.6 * u, 3.4 * u, "#141418", 0.8 * u);
      } else if (o.tee) { // collar + two rows of white "quote" scribbles + a small round badge (no letters)
        p.arc(tcx, chin - 0.02 * HH, 16 * u, 8 * u, 10, 170, 3 * u, shade(o.jacket, 0.6));
        for (const [row, w0] of [[0, 30], [1, 22]] as const) {
          const y0 = chin + 0.42 * HH + row * 9 * u, sc: P2[] = [];
          for (let i = 0; i <= 26; i++) sc.push([tcx - w0 * u + i * (2 * w0 / 26) * u, y0 + 1.6 * u * Math.sin(i * 1.9) - (i % 4 === 0 ? 1.5 * u : 0)]);
          p.stroke(sc, 2.4 * u, "#eef0f2");
        }
        p.ell(tcx + 22 * u, chin + 0.3 * HH, 3.4 * u, 3.4 * u, "#9aa0a8", 1.2 * u);
      }
      if (o.sweater) { // knitted yoke band + a big snowflake on the chest (no letters)
        const yb = chin + 0.22 * HH;
        p.band([[tcx - 80 * u, yb], [tcx + 80 * u, yb]], shade(o.jacket, 0.82), 14 * u, 0);
        const zz: P2[] = []; for (let i = 0; i <= 28; i++) zz.push([tcx - 70 * u + i * 5 * u, yb + (i % 2 ? -4 : 4) * u]);
        p.stroke(zz, 2.2 * u, o.sweater.flake);
        const fy = chin + 0.56 * HH;
        for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + Math.PI / 2, c = Math.cos(a), s2 = Math.sin(a);
          p.stroke([[tcx, fy], [tcx + c * 17 * u, fy + s2 * 17 * u]], 2.8 * u, o.sweater.flake);
          for (const t of [0.5, 0.78]) { const bx = tcx + c * 17 * t * u, by = fy + s2 * 17 * t * u;
            for (const q of [-1, 1]) { const b2 = a + q * 0.75; p.stroke([[bx, by], [bx + Math.cos(b2) * 5 * u, by + Math.sin(b2) * 5 * u]], 2 * u, o.sweater.flake); } } }
        p.dot(tcx, fy, 3 * u, o.sweater.flake);
        p.band([[tcx - 80 * u, torsoBot - 0.05 * HH], [tcx + 80 * u, torsoBot - 0.05 * HH]], shade(o.jacket, 0.8), 10 * u, 0);
      }
      for (let i = 0; i < 4 && !o.tee && !o.sweater && !o.vest && !o.zip && !rear && !o.dress && !o.henley && !o.labcoat; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (o.chestCam && !rear) { // the action camera on the chest plate: a small dark box, a round lens, a red dot
      const cy0 = chin + 0.34 * HH;
      p.poly(rrect(tcx - 9 * u, cy0 - 7 * u, tcx + 9 * u, cy0 + 7 * u, 2.5 * u), "#26262c", 1.6 * u);
      p.ell(tcx + 1 * u, cy0 + 0.5 * u, 4.6 * u, 4.6 * u, "#3c4658", 1.3 * u); p.dot(tcx + 0.2 * u, cy0 - 0.6 * u, 1.4 * u, "#a8c4e8");
      p.dot(tcx + 6.5 * u, cy0 - 4.5 * u, 1.1 * u, "#ff3a3a");
    }
    if (o.vest) for (const sd of [-1, 1]) { const [sx, sy] = sh(sd); p.ell(sx + sd * 2 * u, sy + 8 * u, 6 * u, 8 * u, o.vest.patch, 1.4 * u); p.ell(sx + sd * 2 * u, sy + 8 * u, 3 * u, 4.5 * u, shade(o.vest.patch, 0.7), 0); }
    if (o.badge && !rear) { // a silver police badge on the chest (no lettering): a shield, a star
      const bx = tcx - 0.55 * T.a, by = chin + 0.3 * HH;
      p.poly([[bx - 6 * u, by - 7 * u], [bx + 6 * u, by - 7 * u], [bx + 6 * u, by + 2 * u], [bx, by + 8 * u], [bx - 6 * u, by + 2 * u]], o.badge, 1.4 * u);
      const st: P2[] = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.6 * u : 3.6 * u, an = (i / 10) * Math.PI * 2 - Math.PI / 2; st.push([bx + r * Math.cos(an), by + r * Math.sin(an)]); }
      p.poly(st, shade(o.badge, 0.7), 0);
    }
    if (o.zip && !rear) for (const sd of [-1, 1]) p.poly([[tcx + sd * 2 * u, chin - 0.02 * HH], [tcx + sd * 16 * u, chin - 0.05 * HH], [tcx + sd * 14 * u, chin + 0.08 * HH], [tcx + sd * 3 * u, chin + 0.1 * HH]], shade(o.jacket, 0.92), 1.4 * u);
    if (o.apron) { // leather apron: bib + skirt past the hips, neck straps, a stitched pocket, waist ties
      const y0 = chin + 0.3 * HH, y1 = torsoBot + 0.16 * HH, wt = 0.5 * T.a, wb = 0.74 * T.a;
      const apron = o.apron;
      for (const s of [-1, 1]) p.band([[tcx + s * wt * 0.8, y0 + 2 * u], [tcx + s * 0.45 * T.a, chin + 0.04 * HH]], shade(apron, 0.85), 6 * u, 1.4 * u);
      const ap: P2[] = [[tcx - wt, y0], [tcx + wt, y0], [tcx + wt * 1.02, y0 + 0.28 * HH], [tcx + wb, y1 - 6 * u], [tcx + wb - 6 * u, y1], [tcx - wb + 6 * u, y1], [tcx - wb, y1 - 6 * u], [tcx - wt * 1.02, y0 + 0.28 * HH]];
      p.gradFill(ap, o.apron, mul(o.apron, SH_CLOTH), light, 0.3);
      p.poly(ap, null, 3 * u);
      if (o.splat) p.clip(ap, () => { const nS = Math.round(26 * o.splat!); for (let i = 0; i < nS; i++) { const sx = tcx + (rnd(seed, 300 + i) - 0.5) * 1.5 * wb, sy = y0 + rnd(seed, 340 + i) * (y1 - y0) * 0.8, rr = (1.2 + 3.2 * rnd(seed, 380 + i) ** 2) * u; p.dot(sx, sy, rr, "#b0101c"); if (rr > 3 * u) p.stroke([[sx, sy], [sx + (rnd(seed, 420 + i) - 0.5) * 2 * u, sy + (4 + 6 * rnd(seed, 460 + i)) * u]], 1.4 * u, "#b0101c"); } });
      p.clip(ap, () => {
        const py = y0 + 0.4 * HH;
        p.poly(rrect(tcx - 22 * u, py, tcx + 22 * u, py + 26 * u, 4 * u), shade(apron, 0.88), 2 * u);
        const st: P2[] = []; for (let i = 0; i < 12; i++) st.push([tcx - 19 * u + i * 3.5 * u, py + 3 * u]);
        for (let i = 0; i < st.length; i += 2) p.stroke([st[i], [st[i][0] + 2 * u, st[i][1]]], 0.9 * u, mix(apron, "#f0d9b0", 0.5));
      });
    }
  }
  // in front of the body: hands holding props
  const drawSplit = (as: Arm[]) => { for (const part of [1, 2, 3]) for (const a of as) drawArm(a, part); };
  drawSplit(arms.filter((a) => a.front && !a.spec?.over && a.spec?.split));
  for (const a of arms) if (a.front && !a.spec?.over) {
    if (!a.spec?.split) drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  if (o.ears && !rear) for (const sd of [-1, 1]) p.poly([[300 + sd * 18 * u, crown + 6 * u], [300 + sd * 40 * u, crown - 26 * u], [300 + sd * 44 * u, crown + 12 * u]], o.ears, 2.4 * u);
  if (rear) {
    // the back of the head: skin (neck + ears), the hair cap covering all but the lowest band
    for (const sd of [-1, 1]) p.ell(300 + sd * 1.03 * H.a, hc + 4 * u, 7 * u, 10 * u, skin, 2.2 * u);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    const col = o.hair ?? "#2a2222", cut = hc + (o.fade ? 0.22 : 0.42) * H.b;
    const n = hp.length, keep = (y: number) => y < cut, si = Math.max(0, hp.findIndex(([, y], i) => keep(y) && !keep(hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(si), ...hp.slice(0, si)].filter(([, y]) => keep(y)).map(([x, y]) => [300 + (x - 300) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (o.curly) for (let i = 0; i < arc.length; i += 3) p.ell(arc[i][0], arc[i][1], 6.5 * u, 6.5 * u, col, 2 * u);
    if (arc.length > 2) { p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35); if (!o.curly) p.poly(arc, null, ow * 0.9); }
    if (o.curly) p.clip(arc, () => { for (let i = 0; i < 40; i++) { const x = 300 + (rnd(seed, i) - 0.5) * 80 * u, y = crown + 10 * u + rnd(seed, i + 40) * (cut - crown - 14 * u);
      p.dot(x, y, 2.6 * u, mul(col, [0.55, 0.5, 0.5])); p.dot(x - 1 * u, y - 1.2 * u, 1 * u, mix(col, "#ffffff", 0.25)); } });
    if (o.fade) p.clip(hp, () => { for (let i = 0; i < 70; i++) p.dot(300 + (rnd(seed, i) - 0.5) * 1.8 * H.a, cut + rnd(seed, i + 70) * 0.3 * H.b, 0.9 * u, mix(col, skin, 0.35)); });
    if (o.long) { // long hair from behind (wavy: S-waved sides, a scalloped hem, strand lines)
      const lp: P2[] = [], yT = hc - 0.4 * H.b, yB = chin + (o.wavy ? 0.5 : 0.42) * HH, wv = o.wavy ? 1 : 0;
      for (let i = 0; i <= 10; i++) { const t = i / 10; lp.push([300 + (1.05 + 0.1 * t) * H.a + 5 * u * wv * Math.sin(t * 9), yT + (yB - yT) * t]); }
      for (let i = 1; i < 12; i++) { const t = i / 12; lp.push([300 + (1.15 - 2.3 * t) * H.a, yB + 7 * u * wv * Math.abs(Math.sin(t * Math.PI * 4))]); }
      for (let i = 10; i >= 0; i--) { const t = i / 10; lp.push([300 - (1.05 + 0.1 * t) * H.a - 5 * u * wv * Math.sin(t * 9 + 1), yT + (yB - yT) * t]); }
      p.shadedFill(lp, o.long, mul(o.long, SH_FELT), light, H.a, 0.35); p.poly(lp, null, ow * 0.9);
      if (o.wavy) for (const sx of [-0.55, 0, 0.55]) { const st: P2[] = []; for (let k = 0; k <= 8; k++) { const t = k / 8; st.push([300 + sx * H.a + 5 * u * Math.sin(t * 8 + sx * 3), hc + 0.1 * H.b + (yB - hc - 0.1 * H.b - 10 * u) * t]); } p.stroke(st, 1.5 * u, mul(o.long, [0.6, 0.55, 0.55])); }
    }
  } else {
  if (o.long) { // long hair behind the head and shoulders, down to the upper chest; wavy: S-waved sides, a scalloped hem
    const yT = hc - 0.5 * H.b, yB = chin + (o.wavy ? 0.42 : 0.28) * HH, lp: P2[] = [];
    if (!o.wavy) for (const s of [-1, 1]) { // straight: two locks over the shoulders, the top showing between them
      const lk: P2[] = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; lk.push([300 + s * (0.8 + 0.26 * Math.sin(Math.min(1, t / 0.3) * Math.PI / 2) - 0.04 * t) * H.a, yT + (yB - yT) * t]); } // starts under the head, no corner beside the brow
      for (let i = 1; i < 8; i++) { const t = i / 8; lk.push([300 + s * (1.02 - 0.4 * t) * H.a, yB + 8 * u * Math.sin(Math.PI * t)]); }
      for (let i = 10; i >= 0; i--) { const t = i / 10; lk.push([300 + s * (0.62 - 0.22 * (1 - t)) * H.a, hc + (yB - hc) * t]); }
      p.shadedFill(lk, o.long, mul(o.long, SH_FELT), light, H.a, 0.35); p.poly(lk, null, ow * 0.9);
      p.stroke([[300 + s * 0.86 * H.a, chin - 0.05 * HH], [300 + s * 0.84 * H.a, yB - 2 * u]], 1.5 * u, mul(o.long, [0.6, 0.55, 0.55]));
    }
    else for (let i = 0; i <= 10; i++) { const t = i / 10; lp.push([300 + (1.08 - 0.12 * t) * H.a + (o.wavy ? 5 * u * Math.sin(t * 9) : 0), yT + (yB - yT) * t]); }
    if (o.wavy) {
    for (let i = 1; i < 12; i++) { const t = i / 12; lp.push([300 + (0.96 - 1.92 * t) * H.a, yB + 8 * u * Math.sin(Math.PI * t) + (o.wavy ? 6 * u * Math.abs(Math.sin(t * Math.PI * 4)) : 0)]); }
    for (let i = 10; i >= 0; i--) { const t = i / 10; lp.push([300 - (1.08 - 0.12 * t) * H.a - (o.wavy ? 5 * u * Math.sin(t * 9 + 1) : 0), yT + (yB - yT) * t]); }
    p.shadedFill(lp, o.long, mul(o.long, SH_FELT), light, H.a, 0.35); p.poly(lp, null, ow * 0.9); }
    if (o.wavy) for (const sx of [-1.1, 1.1]) { const st: P2[] = []; for (let k = 0; k <= 8; k++) { const t = k / 8; st.push([300 + sx * H.a + 4 * u * Math.sin(t * 8 + sx), hc + 0.4 * H.b + (yB - hc - 0.4 * H.b - 8 * u) * t]); } p.stroke(st, 1.5 * u, mul(o.long, [0.6, 0.55, 0.55])); }
  }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", o.browDy ?? 0, { sparkle: opts.sparkle, lashes: o.lashes, browLow: o.browLow, noBrows: opts.goggles !== undefined && opts.goggles > 0.5 }); // the goggles' frame covers the brow line from halfway down
  if (opts.goggles !== undefined) { // white-framed safety goggles with a strap, slid from the forehead down over the eyes
    const k = opts.goggles, gy = hc - 0.84 * H.b * (1 - k), gx = 300 + 7 * u * facing, ys = hc + 0.05 * H.b * (1 - k) - 2 * u * k; // parked up on the hair, clear of the brows
    for (const sd of [-1, 1]) { const A: P2 = [gx + sd * 24 * u, gy - 2 * u], B: P2 = [headEdgeX(hp, sd, ys) - sd * 3 * u, ys] /* just inside this side's outline (the head is asymmetric) */, st: P2[] = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; st.push([A[0] + (B[0] - A[0]) * t - sd * 6 * u * (1 - k) * Math.sin(Math.PI * t), A[1] + (B[1] - A[1]) * t]); } // bowed in, off the head outline
      p.stroke(st, 4 * u, "#3a3a44"); } // the strap runs down the sides of the head to the temples (where his hands hold it)
    for (const sd of [-1, 1]) { p.poly(rrect(gx + sd * 2 * u - (sd > 0 ? 0 : 24 * u), gy - 10 * u, gx + sd * 2 * u + (sd > 0 ? 24 * u : 0), gy + 9 * u, 6 * u), "#f2f4f4", 2.2 * u);
      p.poly(rrect(gx + sd * 5 * u - (sd > 0 ? 0 : 18 * u), gy - 6 * u, gx + sd * 5 * u + (sd > 0 ? 18 * u : 0), gy + 5 * u, 4 * u), "#cfe6f2", 1.2 * u); }
    p.stroke([[gx - 3 * u, gy - 1 * u], [gx + 3 * u, gy - 1 * u]], 3 * u, "#f2f4f4");
  }
  if (o.shield) { // a clear face shield on a dark headband: a tinted visor over the face, glints, the spatter
    const sx0 = 300 - 0.98 * H.a, sx1 = 300 + 0.98 * H.a, sy0 = hc - 0.6 * H.b, sy1 = hc + 1.02 * H.b, vis = rrect(sx0, sy0, sx1, sy1, 0.35 * H.a);
    const g = p.g, al = g.globalAlpha; g.globalAlpha = 0.22; p.poly(vis, "#cfeaf6", 0); g.globalAlpha = al;
    p.poly(vis, null, 1.8 * u);
    p.poly(rrect(sx0 - 3 * u, sy0 - 5 * u, sx1 + 3 * u, sy0 + 3 * u, 2 * u), "#1e1e24", 1.4 * u);
    p.stroke([[sx0 + 0.2 * H.a, sy0 + 0.25 * H.b], [sx0 + 0.45 * H.a, sy0 + 0.1 * H.b]], 2.2 * u, "#ffffff"); p.stroke([[sx1 - 0.25 * H.a, sy1 - 0.35 * H.b], [sx1 - 0.12 * H.a, sy1 - 0.6 * H.b]], 1.6 * u, "#ffffff");
    const nS = Math.round(5 * (o.splat ?? 0)); for (let i = 0; i < nS; i++) { // splashes: a blob, flecks round it, a drip
      const xx = sx0 + 0.25 * H.a + rnd(seed, 500 + i) * 1.5 * H.a, yy = sy0 + 0.35 * H.b + rnd(seed, 540 + i) * 1.0 * H.b, rr = (2.6 + 2.2 * rnd(seed, 580 + i)) * u;
      p.ell(xx, yy, rr * 1.15, rr, "#b0101c", 0, 0, 360, rnd(seed, 600 + i) * 90);
      for (let k = 0; k < 5; k++) { const an = rnd(seed, 620 + i * 7 + k) * Math.PI * 2, d = rr * (1.5 + 1.3 * rnd(seed, 660 + i * 7 + k)); p.dot(xx + d * Math.cos(an), yy + d * Math.sin(an), (0.7 + 0.9 * rnd(seed, 700 + i * 7 + k)) * u, "#b0101c"); }
      if (i % 2 === 0) { const dl = (5 + 7 * rnd(seed, 740 + i)) * u; p.stroke([[xx, yy], [xx + 0.6 * u, yy + dl]], 1.6 * u, "#b0101c"); p.dot(xx + 0.6 * u, yy + dl, 1.5 * u, "#b0101c"); }
    }
  }
  if (o.flatcap) hatOn(p, o, hp, H, 300, hc, light, seed, facing, false, true);
  faceExtras(p, o, 300, hc, W, facing, expr);
  if (o.buds) for (const sd of [-1, 1]) p.ell(300 + sd * (H.a * 0.98) + 2 * u * facing, hc + 7 * u, 2.6 * u, 3.2 * u, "#f4f4f2", 0.9 * u);
  if (bubble !== 0) { // gum: a pink bubble in front of the mouth, or the pop splat
    const mx = 300 + 8 * u * facing, my = hc + 20 * u;
    if (bubble > 0) { const rb = 15 * u * bubble; p.ell(mx + 2 * u, my + 1 * u - rb * 0.15, rb, rb * 0.94, "#f59ac4", 2 * u); p.ell(mx + 2 * u - rb * 0.35, my - rb * 0.45, rb * 0.22, rb * 0.16, "#ffd8ea", 0); }
    else { const k = -bubble; for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; p.stroke([[mx + Math.cos(a) * 6 * u, my + Math.sin(a) * 4 * u], [mx + Math.cos(a) * (6 + 12 * k) * u, my + Math.sin(a) * (4 + 9 * k) * u]], 3 * u, "#f59ac4"); }
      p.ell(mx, my + 2 * u, 8 * u, 4 * u, "#f59ac4", 1.4 * u); }
  }
  }
  if (o.braids) for (const s of [-1, 1]) { // two plaits from behind the ears down over the chest, tied with a ribbon
    const x0 = 300 + s * 46 * u, y0 = hc + 4 * u;
    for (let i = 0; i < 6; i++) {
      const y = y0 + i * 11 * u, x = x0 + s * (i < 2 ? 2 * u : -1 * u * (i - 2));
      p.ell(x, y, 7 * u - i * 0.4 * u, 7.5 * u, o.braids, 2 * u, 0, 360, s * 18);
      p.stroke([[x - 4 * u, y - 2 * u], [x + 4 * u, y + 2 * u]], 1.2 * u, mul(o.braids, [0.7, 0.62, 0.5]));
    }
    const yt = y0 + 6 * 11 * u - 4 * u, xt = x0 - s * 4 * u;
    p.ell(xt, yt, 5 * u, 3 * u, "#d63b47", 1.6 * u);
    p.poly([[xt - 4 * u, yt + 2 * u], [xt + 4 * u, yt + 2 * u], [xt + 5 * u, yt + 12 * u], [xt - 5 * u, yt + 12 * u]], o.braids, 1.8 * u);
  }
  p.rot = null;
  drawSplit(arms.filter((a) => a.spec?.over && a.spec?.split));
  for (const a of arms) if (a.spec?.over && !a.spec?.split) drawArm(a); // a hand up at the face (pushing the glasses) goes over the head
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
export const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = o.tee && o.plain ? mix(o.skin ?? SKIN, INK, 0.35) : mix(o.jacket, INK, 0.5), farArm = o.tee && o.plain ? mix(o.skin ?? SKIN, INK, 0.5) : mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
