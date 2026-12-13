# SFX + mix for the mountain-deaths look test: the user's voice (untouched, gain 1.0) over our synthesized SFX.
# No music (the user decides on music). SFX duck under speech using the voice envelope.
import sys, json, math
import numpy as np
from dsp import (SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, widen, colored, smooth_noise, modal, phase, read_wav, write_wav, make_ir, convolve_st)
import sfx_gen as G
import sfx as S

VOICE, ENV, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
DUR = 34.0; N = ns(DUR); TAU = 2 * np.pi
r = rng(7)
bus = np.zeros((2, N))
def add(x, t, db, p=0.0):
    x = np.asarray(x, float)
    if x.ndim == 1: x = pan(x, p)
    place(bus, x, t, 10 ** (db / 20))
def seg(x, a, b, fin=0.05, fout=0.08):
    """fit a bed to [a, b] with fades"""
    n = ns(b - a); x = st(x)[:, :n]
    return np.stack([fades(c, fin, fout) for c in x])
def rotor(dur, r, bpf=18.0, close=1.0, whine=2300):
    n = ns(dur); t = np.arange(n) / SR
    pulse = (0.5 + 0.5 * np.cos(TAU * bpf * t)) ** 6
    body = lp(colored(n, r, 1.0), 260, 2) * (0.25 + 1.2 * pulse)
    slap = bp(r.standard_normal(n), 300, 1400, 1) * pulse ** 2 * 0.5 * close
    tw = np.sin(phase(np.full(n, whine) * (1 + 0.004 * np.sin(TAU * 0.3 * t)))) * 0.05 + bp(r.standard_normal(n), 1800, 3200, 1) * 0.06
    return widen(body + slap + tw, r, 9, 0.5)
def rnd(seed, k):
    x = math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - math.floor(x)
def shutter(r):
    y = np.zeros(ns(0.12)); t = tt(0.01)
    G._place_mono(y, bp(r.standard_normal(len(t)), 2000, 8000, 1) * np.exp(-t / 0.002), 0.0)
    G._place_mono(y, bp(r.standard_normal(len(t)), 1500, 6000, 1) * np.exp(-t / 0.003) * 0.7, 0.045)
    return y
def tone(f, dur, r, decay=0.3, harm=(1, 0.4, 0.15)):
    t = tt(dur); return sum(a * np.sin(TAU * f * (i + 1) * t) for i, a in enumerate(harm)) * np.exp(-t / decay)
def gulp(r):
    t = tt(0.22); f = 180 * (1 + 0.8 * np.exp(-t / 0.03)) * (1 - 0.3 * t / 0.22)
    return lp(np.sin(phase(f)) * np.sin(np.pi * t / 0.22) ** 2 + bp(r.standard_normal(len(t)), 200, 900, 1) * 0.2 * np.exp(-t / 0.05), 1200, 2)
def slide_down(dur, r, f0=1200, f1=250):
    t = tt(dur); f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(phase(f)) * (1 - t / dur) ** 0.5 * 0.6 + np.sin(phase(f * 2)) * 0.15
def crunch(r):
    y = np.zeros(ns(1.2))
    G._place_mono(y, S.thud(r, 55, 0.6, 1.4, 0.8), 0.0)
    G._place_mono(y, G.wood_crack(r) * 0.8, 0.005)
    t = tt(0.5); G._place_mono(y, bp(r.standard_normal(len(t)), 300, 3000, 1) * np.exp(-t / 0.06) * 0.9, 0.0)   # gravel / rock spray
    for i in range(10): G._place_mono(y, G.clink(r, r.uniform(900, 2600), 0.08, 0.6) * r.uniform(0.15, 0.35), 0.08 + i * r.uniform(0.03, 0.07))
    return y
def wet_slide(dur, r):
    n = ns(dur); t = np.arange(n) / SR
    return bp(colored(n, r, 0.6), 150, 1500, 1) * (0.5 + 0.5 * np.sin(TAU * 9 * t) ** 2) * np.sin(np.pi * t / dur)
def typeclick(r):
    t = tt(0.04); return bp(r.standard_normal(len(t)), 1500, 6000, 1) * np.exp(-t / 0.004) + np.sin(TAU * 900 * t) * np.exp(-t / 0.01) * 0.3
def cowbells(dur, r):
    y = np.zeros(ns(dur))
    for i in range(int(dur * 1.5)):
        G._place_mono(y, modal(1.0, [(r.uniform(700, 760), 0.6, 0.25), (r.uniform(1900, 2000), 0.3, 0.12), (r.uniform(3100, 3300), 0.15, 0.06)], r), r.uniform(0, dur - 1))
    return lp(y, 3500, 2)

# ---- S1 0–2.55: inside the helicopter over the stadium
add(seg(rotor(2.6, r, 18, 1.0), 0, 2.55, 0.01, 0.04), 0, -14)
add(seg(G.breeze(2.6, r, 1.0, 0.5, 1400), 0, 2.55, 0.01, 0.04), 0, -16)
add(seg(lp(S.crowd_bed(2.6, r, 10, 1.0)[0], 900, 2) + lp(G.applause(2.6, r, 40)[0], 1500, 2) * 0.6, 0, 2.55, 0.2, 0.04), 0, -24)
add(G.whoosh(0.7, r, 0.25, 300, 2500), 1.12, -12, 0.3)
add(G.whoosh(0.55, r, 0.2, 400, 2600), 2.08, -14, 0.2)
# ---- S2 2.55–4.42: freefall
add(seg(S.wind_rush(1.9, r, 1.0), 2.55, 4.42, 0.02, 0.05), 2.55, -12)
add(seg(st(G.flag_flutter(1.9, r)), 2.55, 4.42), 2.55, -18)
add(G.whoosh(0.35, r, 0.25, 800, 4000, tail=0.1), 3.0, -16)             # punch-in on the Queen
add(modal(0.9, [(1568, 0.5, 0.5), (2093, 0.3, 0.35), (3136, 0.15, 0.2)], r), 3.62, -22, 0.2)  # a tiny royal "ting" on the wave
# ---- S3 4.42–8.70: podium, crowd, flashes, confetti
add(seg(S.crowd_bed(4.3, r, 14, 1.0) + G.applause(4.3, r, 60) * 0.8, 4.42, 8.7, 0.02, 0.06), 4.42, -16)
for i in range(12):
    P = 1.1 + 1.6 * rnd(19, i); ph = rnd(12, i) * P
    n0 = math.ceil((4.42 + ph) / P)
    for n in range(n0, n0 + 6):
        ft = n * P - ph
        if 4.42 <= ft < 8.65: add(shutter(r), ft, -17, rnd(13, i) * 1.6 - 0.8)
add(G.whoosh(0.3, r, 0.2, 700, 3500, tail=0.1), 5.45, -16)              # punch-in on "youngest"
for k in range(5): add(S.clack(r, 0.6) if hasattr(S, "clack") else shutter(r), 6.35 + 0.22 * k, -26)
add(tone(2637, 0.3, r, 0.08), 7.72, -26)                                 # a little metal "tink" on the trophy bite
# ---- S4a 8.70–10.12: skis on ice
n = ns(1.42); t = np.arange(n) / SR
skis = bp(colored(n, r, 0.3), 1200, 7000, 1) * (0.55 + 0.45 * np.sin(TAU * 1.6 * t) ** 2) * (0.3 + 0.7 * t / 1.42)
add(seg(widen(skis, r, 7, 0.6), 8.7, 10.12, 0.02, 0.01), 8.7, -15)
add(seg(S.wind_rush(1.42, r, 1.0), 8.7, 10.12, 0.02, 0.01), 8.7, -16)
add(seg(lp(S.crowd_bed(1.42, r, 8, 1.0)[0], 1200, 2), 8.7, 10.12, 0.1, 0.01), 8.7, -26)
# ---- S4b 10.12–14.25: everything drops out — drone, heartbeat, the hit on "save him"
add(S.boom(r, 1.6), 10.12, -16)
add(seg(S.drone(4.1, r, 49, 0.05), 10.12, 14.25, 0.3, 0.3), 10.12, -16)
for k, tb in enumerate(np.arange(10.25, 13.0, 0.91)): add(S.heartbeat(r, 1.0), tb, -10)
add(S.rev_cymbal(0.8, r), 12.35, -22)
add(S.boom(r, 2.0), 13.13, -10)
# ---- S5/S6 host 14.25–20.25 (paper room tone, meter gags)
add(seg(lp(colored(ns(6.0), r, 1.0), 500, 2) * 0.15, 14.25, 20.25, 0.1, 0.05), 14.25, -34)
add(modal(0.25, [(880, 0.8, 0.06), (1320, 0.4, 0.04)], r), 14.5, -20, -0.7)  # meter pops in
add(G.whoosh(0.35, r, 0.25, 600, 3000, tail=0.1), 17.5, -17)            # lean-in punch
add(S.riser(0.32, r, 220, 2.0), 18.65, -18, -0.6)
for k in range(3): add(tone(1760, 0.12, r, 0.05), 18.97 + 0.12 * k, -18, -0.7)   # meter alarm
add(G.rattle(0.5, r, 40, None) if True else 0, 18.97, -22, -0.7)
add(gulp(r), 19.15, -14)
add(slide_down(0.35, r), 19.9, -24, -0.7)
# ---- S7 title 20.25–21.62
add(S.rev_cymbal(0.45, r), 19.88, -20)
add(S.boom(r, 2.2), 20.3, -9)
add(modal(0.3, [(660, 0.7, 0.08), (990, 0.4, 0.05)], r), 20.5, -20, -0.7)   # meter set: PAINFUL
add(G.whoosh(0.3, r, 0.12, 900, 4500, tail=0.08), 20.72, -16)                 # the tape strip
# ---- S8 21.62–24.18 valley morning
add(seg(G.breeze(2.6, r, 1.0, 0.2, 900), 21.62, 24.18, 0.05, 0.05), 21.62, -20)
add(seg(st(G.bird_chirps(2.6, r, 0.6)), 21.62, 24.18, 0.05, 0.05), 21.62, -28)
add(seg(st(cowbells(2.6, r)), 21.62, 24.18, 0.3, 0.05), 21.62, -30)
for i in range(12): add(typeclick(r), 21.63 + i * 0.05, -24)
for i in range(19): add(typeclick(r) * 0.6, 22.13 + i * 0.032, -28)
# ---- S9 24.18–29.0 helicopter climbing
add(seg(rotor(4.9, r, 19, 0.7, 2400), 24.18, 29.0, 0.4, 0.3), 24.18, -14)
add(seg(G.breeze(4.9, r, 1.0, 0.4, 1200), 24.18, 29.0, 0.2, 0.3), 24.18, -20)
# ---- injury sample 29.7–34
add(seg(S.wind_rush(1.7, r, 1.0) * np.linspace(0.4, 1.3, ns(1.7))[None, :], 29.7, 31.4, 0.15, 0.002), 29.7, -10)
add(seg(st(G.flag_flutter(1.7, r)) * 1.3, 29.7, 31.4, 0.1, 0.002), 29.7, -15)
t = tt(1.7); whis = np.sin(phase(600 + 900 * (t / 1.7) ** 2)) * (t / 1.7) ** 2 * 0.5
add(fades(whis, 0.05, 0.002), 29.7, -20)
add(crunch(r), 31.4, -4)
add(S.boom(r, 2.0), 31.4, -8)
t = tt(0.95); add(fades(np.sin(TAU * 3900 * t) * np.exp(-t / 0.5) * 0.4, 0.01, 0.1), 31.45, -26)   # ear ring
add(wet_slide(0.4, r), 31.95, -16)
add(seg(G.breeze(1.45, r, 1.4, 0.8, 1500), 32.55, 34.0, 0.1, 0.3), 32.55, -15)
add(seg(st(G.flag_flutter(1.45, r)), 32.55, 34.0, 0.1, 0.3), 32.55, -22, 0.3)

# ---- duck under the voice, mix
v, _sr = read_wav(VOICE)
v = v[0]
V = np.zeros((2, N)); V[:, :min(N, len(v))] = v[:N]
env = np.array(json.load(open(ENV)))
fr = np.clip((np.arange(N) / SR * 30).astype(int), 0, len(env) - 1)
e = np.where(np.arange(N) / SR < len(env) / 30, env[fr], 0.0)
k = int(0.12 * SR); e = np.convolve(e, np.ones(k) / k, mode="same")          # smooth (attack/release ~120 ms)
duck = 10 ** (-9 * np.clip(e / 0.15, 0, 1) / 20)
bus = 0.7 * np.tanh(bus / 0.7)                                  # soft-limit the SFX bus (the voice is never touched)
mix = V * 1.0 + bus * duck[None, :]
pk = np.max(np.abs(mix))
if pk > 0.97: mix *= 0.97 / pk
write_wav(OUT, mix)
print("mix peak", 20 * np.log10(np.max(np.abs(mix))), "sfx peak", 20 * np.log10(np.max(np.abs(bus)) + 1e-9))
