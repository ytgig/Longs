import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront, rad } from "./toon";
import * as C from "./cast";
const W = 3000, H = 1100, cv = createCanvas(W, H), g: any = cv.getContext("2d");
g.fillStyle = "#cfd8de"; g.fillRect(0, 0, W, H);
const items: [C.Who, any, ((p: Pen, L: C.Lay) => void)?, ((p: Pen, L: C.Lay) => void)?][] = [
  [C.SUTTON_TUX, { expr: "calm", mode: "stand", facing: 0.35 }, undefined, (p, L) => C.tuxFront(p, L)],
  [C.QUEEN, { expr: "locked", mode: "stand", facing: -0.35, arms: [null, { hand: [380, 640], item: C.handbag(), front: true }] }, undefined, (p, L) => C.pearls(p, L)],
  [C.BALET, { expr: "grin", mode: "stand", facing: 0.3, arms: [{ hand: [200, 260], bend: 0.3, item: C.trophy, front: true }, { hand: [420, 420], bend: 0.5 }] }],
  [C.RACER, { expr: "stern", crouch: 0.55, facing: 0.1, goggles: 1, arms: [{ hand: [285, 560], front: true, bend: 0.8 }, { hand: [315, 560], front: true, bend: 0.8 }] }, (p, L) => C.skisFront(p, L), (p, L) => C.helmet(p, L)],
  [C.HOST, { expr: "talk", mode: "stand", facing: 0.25 }, undefined, (p, L) => { C.pompom(p, L); C.bandaid(p, L, 0.25); }],
  [C.SUTTON_WING, { expr: "shock", mode: "fall", facing: 0 }, (p, L) => C.wings(p, L), (p, L) => C.helmet(p, L, "#1c1c22", "#d4262c")],
];
items.forEach(([w, o, behind, front], i) => {
  g.save(); g.translate(250 + i * 480, 1050); g.scale(0.95, 0.95); g.translate(-300, -975);
  const p = new Pen(g); const L = C.layout(w, o.crouch ?? 0);
  if (behind) behind(p, L);
  bodyFront(p, w.o, { ...o, seed: w.seed, light: rad(-120) });
  if (front) { p.rot = null; front(p, L); }
  g.restore();
});
writeFileSync("/tmp/sheet.png", cv.toBuffer("image/png"));
console.log("ok");
