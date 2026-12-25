// The whole video: parts 1-5 on one voice clock, one volcano meter.
import { G, clamp, lin, grain, noise1, flash, back } from "../lib";
import { drawVolcano } from "../volcano";
import { SHOTS1, HITS } from "./mtn_p1";
import { SHOTS2, JOLT2 } from "./mtn_p2";
import { SHOTS3, JOLT3 } from "./mtn_p3";
import { SHOTS4, JOLT4 } from "./mtn_p4";
import { SHOTS5, JOLT5 } from "./mtn_p5";
export const DURATION = 375.0;
export const PLATES = ["raw0", "raw1", "raw2", "raw3", "raw4", "raw5", "raw6", "raw7", "raw8", "raw9", "raw10", "raw11", "raw12", "raw13", "raw14", "raw15", "raw16", "raw17", "raw18", "raw19", "raw20", "raw21"];
const ALL = [...SHOTS2, ...SHOTS3, ...SHOTS4, ...SHOTS5, ...SHOTS1], J = [3.5, ...HITS, 11.05, 12.12, ...JOLT2, ...JOLT3, ...JOLT4, ...JOLT5];
const WORSE = 18.3, T: [number, number][] = [[0, 0], [19.42, 1], [105.42, 2], [219.98, 3], [351.2, 0]];
const meter = (g: G, t: number) => {
  let i = 0; while (i + 1 < T.length && t >= T[i + 1][0]) i++; const [t0, st] = T[i], jolt = J.reduce((m, h) => t >= h && t < h + 1.5 ? Math.max(m, 15 * Math.exp(-(t - h) * 4)) : m, 0), er = t > WORSE - 0.05 && t < 19.12, rum = t > 104.2 && t < 105.4 ? 5 : 0;
  if (er) return drawVolcano(g, 3, t, { jolt: 5, label: false, s: 1.08 + 0.35 * back(lin(t, WORSE - 0.05, WORSE + 0.2)), pop: lin(t, WORSE, WORSE + 0.3) });
  drawVolcano(g, st, t, { label: st > 0, jolt: jolt + rum, pop: t0 ? lin(t, t0, t0 + 0.32) : 0 });
};
const DARK: [number, number][] = [[80.05, 81.5]];
export const frame = (g: G, t: number) => {
  const s = ALL.find((x) => t >= x.a && t < x.b); g.save(); if (s) s.draw(g, t, clamp((t - s.a) / (s.b - s.a))); g.restore();
  if (!DARK.some(([a, b]) => t >= a && t < b)) meter(g, t); grain(g, t, 0.05); if (t > 374.3) flash(g, lin(t, 374.3, 374.9), "#000");
};
