// Mountain-deaths cast, built on the Shorts toon.ts bean-head construction (same heads, bodies, faces, ink).
// Extras the shorts never needed are drawn here on top of bodyFront: tux shirt + bow tie, pearls, helmet, pom-pom,
// band-aid, wingsuit wings, trophy, skis, poles, handbag.
import { Outfit, Pen, P2, INK, BUILD, headBlob, HEAD_SINK, mul, shade, rrect, ellPts, SH_CLOTH } from "./toon";

export type Who = { o: Outfit; seed: number; role: "hero" | "npc" | "host" };

/** canvas layout of a figure (bodyFront, front view): head centre, chin, torso, head half-sizes (design units) */
export const layout = (w: Who, crouch = 0) => {
  const Bd = BUILD[w.o.build ?? "adult"], H = headBlob(w.seed, Bd.a, 0), HH = 2 * H.b, u = (2 * H.a) / 100;
  const cr = Math.max(0, Math.min(1, crouch)), crH = Math.min(cr, 0.6) / 0.6, crS = Math.max(0, cr - 0.6) / 0.4;
  const torsoBot = 975 - Bd.legs * HH + Bd.legs * HH * (0.36 * crH + 0.42 * crS);
  const chin = torsoBot - Bd.torso * HH * (1 - 0.14 * crH - 0.34 * crS), hc = chin - H.b + HEAD_SINK * HH * crS;
  const Ta = ((Bd.tw / 2) * 2 * H.a) / 1.06;
  return { HH, u, torsoBot, chin, hc, a: H.a, b: H.b, Ta, sh: (s: number): P2 => [300 + s * 0.85 * Ta, chin + 0.12 * HH] };
};
export type Lay = ReturnType<typeof layout> & { facing?: number; hrot?: number; tilt?: number; pinned?: boolean };
/** run a head extra in the head's own frame: it keeps its place on the face whatever the lean, turn or crouch.
 *  (L from drawFig is `pinned`; a loose prop with a hand-made L is drawn as is.) */
export const onHead = (p: Pen, L: Lay, f: () => void, skull = false) => { const g = p.g; g.save();
  if (L.tilt) { g.translate(300, L.chin); g.rotate(L.tilt); g.translate(-300, -L.chin); }
  if (skull && L.hrot) { g.translate(300, L.hc); g.rotate(L.hrot); g.translate(-300, -L.hc); } f(); g.restore(); };

// ---------------- the cast ----------------
/** #3 the wingsuit pilot: dark hair, the Bond tux at the 2012 stunt; the red wingsuit + helmet in the Alps */
export const SUTTON_TUX: Who = { role: "hero", seed: 512, o: { jacket: "#17181f", pants: "#17181f", boots: "#0d0d10", hat: "hair", hair: "#3b2a1f", hairline: 0.15,
  skin: "#eab894", build: "adult", buttons: "#2c2c34", browDy: 3 } };
export const SUTTON_WING: Who = { role: "hero", seed: 512, o: { jacket: "#d4262c", pants: "#b51f26", boots: "#1c1c22", hat: null, skin: "#eab894", build: "adult", zip: true, plain: false, browDy: 3 } };
/** the stuntman doubling as the Queen: pink dress, white curly wig, pearls, handbag (a man: stubble, stout) */
export const QUEEN: Who = { role: "hero", seed: 538, o: { jacket: "#f0a3bb", pants: "#f0a3bb", boots: "#efe7da", dress: "#f0a3bb", hat: null, skin: "#e7b592", build: "stout", buttons: "#ffffff", stubble: "#8f7f78", browDy: 4 } };
/** #2 the snowboarder: teal jacket, yellow knit beanie, long blond hair */
export const BALET: Who = { role: "hero", seed: 557, o: { jacket: "#2a9d96", pants: "#262a3e", boots: "#2a2a30", hat: "knit", knit: "#f3cf3e", long: "#e3c48c",
  lashes: true, skin: "#f1c8ac", build: "adult", zip: true, browDy: 4 } };
/** #1 the downhill racer: red speed suit, white helmet, goggles */
export const RACER: Who = { role: "hero", seed: 571, o: { jacket: "#cf2a2f", pants: "#cf2a2f", boots: "#eceef2", hat: null, skin: "#efc3a6", build: "lanky", zip: true, browDy: 3 } };
/** our host: a stout bean-head in a big orange beanie with a pom-pom, navy hoodie, a band-aid on the nose */
export const HOST: Who = { role: "host", seed: 601, o: { jacket: "#2d4a7c", pants: "#2b2f3c", boots: "#24242a", hat: "knit", knit: "#f2711c", skin: "#f2c7a2",
  build: "stout", zip: true, browDy: 4 } };

// ---------------- extras (drawn in the figure's design space) ----------------
export const tuxFront = (p: Pen, L: Lay) => {
  const { u, chin, HH } = L, x = 300;
  p.poly([[x - 13 * u, chin + 0.02 * HH], [x + 13 * u, chin + 0.02 * HH], [x, chin + 0.42 * HH]], "#f6f4ef", 1.6 * u); // shirt V
  p.stroke([[x - 13 * u, chin + 0.02 * HH], [x - 4 * u, chin + 0.46 * HH]], 2.4 * u, "#08080b"); // lapels
  p.stroke([[x + 13 * u, chin + 0.02 * HH], [x + 4 * u, chin + 0.46 * HH]], 2.4 * u, "#08080b");
  const by = chin + 0.07 * HH; // bow tie
  p.poly([[x, by], [x - 13 * u, by - 6 * u], [x - 13 * u, by + 6 * u]], "#0c0c10", 1.2 * u);
  p.poly([[x, by], [x + 13 * u, by - 6 * u], [x + 13 * u, by + 6 * u]], "#0c0c10", 1.2 * u);
  p.ell(x, by, 3.4 * u, 3.4 * u, "#1a1a20", 1.2 * u);
  p.dot(x, chin + 0.22 * HH, 1.6 * u, "#2a2a30"); p.dot(x, chin + 0.32 * HH, 1.6 * u, "#2a2a30");
};
export const pearls = (p: Pen, L: Lay) => {
  const { u, chin, HH } = L;
  for (let i = 0; i <= 10; i++) { const t = i / 10, a = Math.PI * (0.15 + 0.7 * t);
    p.ell(300 + Math.cos(a) * 30 * u, chin + 0.02 * HH + Math.sin(a) * 14 * u, 3.4 * u, 3.4 * u, "#fbfaf6", 1 * u); }
};
export const handbag = (col = "#2a1a22") => (p: Pen, h: P2, u: number) => {
  p.poly(rrect(h[0] - 15 * u, h[1] + 9 * u, h[0] + 15 * u, h[1] + 33 * u, 5 * u), col, 2.4 * u);
  p.arc(h[0], h[1] + 9 * u, 10 * u, 9 * u, 180, 360, 2.6 * u, INK);
  p.dot(h[0], h[1] + 15 * u, 2.2 * u, "#d8b84a");
};
export const trophy = (p: Pen, h: P2, u: number) => {
  const gold = "#f2c230", dk = "#c8921c", x = h[0], y = h[1];
  p.poly([[x - 6 * u, y + 6 * u], [x + 6 * u, y + 6 * u], [x + 10 * u, y + 22 * u], [x - 10 * u, y + 22 * u]], dk, 2 * u); // stem + base
  p.poly(rrect(x - 15 * u, y + 20 * u, x + 15 * u, y + 28 * u, 2 * u), "#3a2a2a", 2 * u);
  p.arc(x - 25 * u, y - 22 * u, 10 * u, 12 * u, 90, 270, 3.4 * u, INK); p.arc(x + 25 * u, y - 22 * u, 10 * u, 12 * u, -90, 90, 3.4 * u, INK); // handles
  p.arc(x - 25 * u, y - 22 * u, 10 * u, 12 * u, 90, 270, 2 * u, gold); p.arc(x + 25 * u, y - 22 * u, 10 * u, 12 * u, -90, 90, 2 * u, gold);
  const cup: P2[] = [[x - 26 * u, y - 42 * u], [x + 26 * u, y - 42 * u], [x + 22 * u, y - 14 * u], [x + 8 * u, y + 2 * u], [x - 8 * u, y + 2 * u], [x - 22 * u, y - 14 * u]];
  p.shadedFill(cup, gold, dk, -2.1, 30 * u); p.poly(cup, null, 2.4 * u);
  p.stroke([[x - 14 * u, y - 36 * u], [x - 12 * u, y - 16 * u]], 3 * u, "#fff3c0");
};
/** a race helmet: shell over the crown and ears, an open face (eyes and mouth stay visible), a stripe along the middle */
export const helmet = (p: Pen, L: Lay, col = "#f2f3f6", stripe = "#cf2a2f", crack = 0) => onHead(p, L, () => {
  const { a, b, hc, u } = L, fx = 300 + 6 * u * (L.pinned ? L.facing ?? 0 : 0), rim = hc - 0.5 * b, low = hc + 0.3 * b;
  const outer = ellPts(300, hc - 0.02 * b, a * 1.1, b * 1.1, 163, 377, 0, 44); // left ear, over the crown, right ear
  const inner: P2[] = []; for (let i = 0; i <= 24; i++) { const q = -1 + (2 * i) / 24, x = fx - q * 0.86 * a; inner.push([x, rim + (low - rim) * Math.abs(q) ** 3.4]); } // the face opening, right to left
  if (!L.pinned) p.poly([[300 - 0.86 * a, low], ...inner.slice().reverse(), [300 + 0.86 * a, low]], "#2a2630", 0); // empty: dark inside
  const shell: P2[] = [...outer, ...inner];
  p.shadedFill(shell, col, mul(col, [0.78, 0.8, 0.88]), -2.1, a); p.poly(shell, null, 4.2 * u);
  const top = hc - 1.12 * b; p.poly([[300 - 5 * u, top + 1.5 * u], [300 + 5 * u, top + 1.5 * u], [fx + 6 * u, rim - 2.5 * u], [fx - 6 * u, rim - 2.5 * u]], stripe, 0);
  p.stroke(inner.filter((_, i) => i > 3 && i < 21), 3.4 * u, "#2a2630"); // padded rim
  for (let c = 0; c < crack; c++) { const x0 = 300 + [-0.42, 0.34, -0.72][c] * a, y0 = hc - [0.98, 1.0, 0.72][c] * b, d = [1, -1, 1][c]; p.stroke([[x0, y0], [x0 + 5 * u * d, y0 + 9 * u], [x0 - 3 * u * d, y0 + 15 * u], [x0 + 6 * u * d, y0 + 24 * u], [x0 + 1 * u * d, y0 + 31 * u]], 2.8 * u); }
}, true);
export const pompom = (p: Pen, L: Lay, col = "#f2711c") => onHead(p, L, () => {
  const { a, b, hc, u } = L, cy = hc - b * 1.2;
  p.ell(300, cy, 0.3 * a, 0.27 * a, col, 4 * u);
  for (let i = 0; i < 9; i++) { const an = (i / 9) * Math.PI * 2; p.stroke([[300 + Math.cos(an) * 0.12 * a, cy + Math.sin(an) * 0.1 * a], [300 + Math.cos(an) * 0.24 * a, cy + Math.sin(an) * 0.21 * a]], 1.6 * u, shade(col, 0.78)); }
}, true);
/** the band-aid on his right cheek: moves with the face when he turns, never over the mouth, always inside the head */
export const bandaid = (p: Pen, L: Lay, _facing = 0) => onHead(p, L, () => {
  const { hc, u } = L, x = 300 + 29 * u + 6 * u * (L.facing ?? _facing), y = hc + 15 * u;
  const g = p.g; g.save(); g.translate(x, y); g.rotate(-0.5); g.translate(-x, -y);
  p.poly(rrect(x - 12.5 * u, y - 4.8 * u, x + 12.5 * u, y + 4.8 * u, 4.4 * u), "#f0c48e", 1.8 * u);
  p.poly(rrect(x - 4.6 * u, y - 4 * u, x + 4.6 * u, y + 4 * u, 1.6 * u), "#e4ad74", 0);
  for (const dx of [-9, 9]) for (const dy of [-1.7, 1.7]) p.dot(x + dx * u, y + dy * u, 0.8 * u, "#c98a54");
  g.restore();
});
/** wingsuit membranes behind a spread-arm body: hand -> hip -> foot on each side (design units) */
export const wings = (p: Pen, L: Lay, spread = 1, col = "#d4262c") => {
  const { u, chin, HH, torsoBot } = L;
  for (const s of [-1, 1]) {
    const hand: P2 = [300 + s * (230 + 40 * spread), chin + 0.2 * HH], sh: P2 = [300 + s * 34 * u, chin + 0.1 * HH], hip: P2 = [300 + s * 26 * u, torsoBot];
    const foot: P2 = [300 + s * 40 * u, 975 - 20 * u];
    const wing: P2[] = [sh, hand, [hand[0] - s * 16 * u, hand[1] + 40 * u], [300 + s * 70 * u, torsoBot + 20 * u], foot, hip];
    p.poly(wing, mul(col, [0.86, 0.86, 0.9]), 4.5 * u);
    for (let k = 1; k <= 3; k++) { const t = k / 4; p.stroke([[sh[0] + (hip[0] - sh[0]) * t, sh[1] + (hip[1] - sh[1]) * t], [hand[0] + (foot[0] - hand[0]) * t - s * 12 * u, hand[1] + 40 * u * t + (foot[1] - hand[1]) * t * 0.6]], 1.6 * u, mul(col, [0.62, 0.62, 0.7])); }
  }
  // tail wing between the legs
  p.poly([[300 - 26 * u, torsoBot], [300 + 26 * u, torsoBot], [300 + 40 * u, 975 - 20 * u], [300, 975 - 50 * u], [300 - 40 * u, 975 - 20 * u]], mul(col, [0.8, 0.8, 0.86]), 4 * u);
};
/** skis seen from the front (tips toward the lens), under a tuck; poles tucked under the arms, baskets behind */
export const skisFront = (p: Pen, L: Lay, col = "#1f2b4a") => {
  const { u } = L;
  for (const s of [-1, 1]) {
    const x = 300 + s * 24 * u;
    p.poly([[x - 9 * u, 965 * 1], [x + 9 * u, 965], [x + 13 * u, 1000], [x - 13 * u, 1000]], col, 2.4 * u);
    p.poly([[x - 13 * u, 1000], [x + 13 * u, 1000], [x + 11 * u, 1010], [x - 11 * u, 1010]], shade(col, 0.7), 2 * u);
  }
};
/** the Queen's big white wig: a cloud of curls over the crown and down the sides (drawn over the head) */
export const wig = (p: Pen, L: Lay, flap = 0) => onHead(p, L, () => {
  const { a, b, hc, u } = L;
  for (let i = 0; i < 15; i++) {
    const t = i / 14, an = Math.PI * (1.05 + 0.9 * t), rr = (0.24 + 0.06 * Math.sin(i * 2.3)) * a;
    const x = 300 + Math.cos(an) * a * 0.98, y = hc - 0.12 * b + Math.sin(an) * b * 0.98 - flap * 20 * u * Math.sin(t * Math.PI);
    p.ell(x, y, rr, rr * 0.92, "#f6f3ee", 2.6 * u);
  }
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) p.ell(300 + s * a * 0.98, hc + (0.12 + 0.3 * k) * b, 0.2 * a, 0.18 * a, "#f6f3ee", 2.4 * u);
  p.dot(300 - 0.3 * a, hc - 1.0 * b, 2 * u, "#d8d4ce"); p.dot(300 + 0.2 * a, hc - 1.05 * b, 2 * u, "#d8d4ce");
}, true);
export const SH = SH_CLOTH;
