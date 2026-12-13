# Sound for "Under the Train": the user's voice (gain 1.0, untouched) + our synthesized SFX (no music, no captions).
# Every cue is timed to the picture (design frames at 30 fps: story.ts W cues, shots, the train / hero motion model,
# cast.ts hookers, divers, checker, stranger, cap). Mix rules (same as the sandwich short):
#   - SFX ducked under speech (key = words.json), big hits placed in the kept beats;
#   - word-level guard: inside every word the loudest 100 ms of the SFX bus stays >= 8.5 dB under the word's level,
#     measured K-weighted AND flat; a smooth per-word gain trim enforces it;
#   - SFX bus peak >= 6 dB under the voice peak.
# Writes mix.wav, stem_voice.wav, stem_sfx.wav (48 kHz, stereo, 24-bit, exact picture length) and cues.md.
import os, json, math
import numpy as np
from scipy import ndimage
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, peq, pan, st, place, fades, widen, make_ir, convolve_st, colored, smooth_noise,
                 modal, read_wav, write_wav, kfilt, integrated, phase)
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FPS = 30.0
TOTAL = 1116
DUR = TOTAL / FPS
N = ns(DUR)
F = lambda f: f / FPS          # design frame -> seconds
TAU = 2 * np.pi
EV_BOOST, BED_BOOST, DUCK = 7.0, 5.0, -10.0

# ---------------------------------------------------------------- story.ts timing / motion model (mirrored)
CUTS = [94, 151, 212, 266, 382, 454, 531, 596, 682, 728, 821, 934, 1008, 1062]
FLASH_AT, TRAIN_GO, PUSH, REACH, GRAB, JUMP = 199, 392, 450, 762, 952, 1084
W = dict(won=192, grab=244, seat=252, turnstile=359, start=430, then=454, lost=495, stranger=551, him3=590, put=640, but4=657,
         ignored=666, door=717, leaned=750, full=857, guitar1=877, cap2=907, so5=937, rail=959, swung=1013, up=1040, rescuer=1051,
         and5=1080, jumped=1086)
CAP_OFF, CAP_BACK = W["lost"] + 6, 586
L_C, GAP = 20.6, 0.75
PITCH = L_C + GAP
AXLES = [-8.4, -6.4, 6.4, 8.4]       # dyn.ts bogies at +-(L/2 - 2.9), axles +-1.0 about them
JOINT = 13.0                         # rail length between joints (m)
TA, TV, HV = 0.0004, 0.2, 0.17
smooth = lambda x: (lambda u: u * u * (3 - 2 * u))(min(1.0, max(0.0, x)))
vTrain = lambda f: 0.0 if f < TRAIN_GO else min(TV, TA * (f - TRAIN_GO))
def vHero(f):
    if f < PUSH: return 0.0
    run = HV * smooth((f - PUSH) / 18)
    k = smooth((f - (REACH - 6)) / 30)
    return run + (vTrain(f) - run) * k
STEP = 0.25; NF = int(math.ceil(1300 / STEP))
def cum(v):
    a = np.zeros(NF + 1)
    for i in range(1, NF + 1): a[i] = a[i - 1] + v((i - 0.5) * STEP) * STEP
    return a
DT, DH = cum(vTrain), cum(vHero)
at = lambda a, f: float(np.interp(f / STEP, np.arange(NF + 1), a))
LAMP18 = -260 + 18 * 14 + 3
HERO_X0 = LAMP18 + 0.08
DOOR0, DOOR_W = -8.25, 1.06
TRAIN_X0 = HERO_X0 + at(DH, REACH + 40) - 0.28 - at(DT, REACH + 40) - (-3 * PITCH + DOOR0 + DOOR_W / 2 + 0.05) - 0.14
heroX = lambda f: HERO_X0 + at(DH, f)
contTrainX = lambda f: TRAIN_X0 + at(DT, f) + 0.14 * smooth((f - TRAIN_GO) / 5)
S2_HERO = lambda f: -60 + 0.15 * (f - 94)
def trainX(f):
    if f < 94: return 40 + 0.11 * f
    if f < 151: return S2_HERO(f) + 3 * PITCH + 7.2 + 0.03 * (f - 94)
    if f < 212: return -50.2 + 0.34 * (f - 156)
    if f < 266: return 20 + 0.06 * (f - 212)
    return contTrainX(f)
def listenerX(f):
    """where the camera / ear is along the track, per shot"""
    if f < 94: return trainX(f) - 2 * PITCH + 8.25 + 4.5    # on the platform, riding ahead of coach 2's door 1
    if f < 151: return S2_HERO(f)
    if f < 212: return -52 + 0.01 * (f - 151)
    if f < 266: return trainX(f) - PITCH + 4.5              # inside coach 1 by the benches
    return heroX(f)
INSIDE = lambda f: 212 <= f < 266
CYCLE = 3.2

# ---------------------------------------------------------------- generators
def thud(r, f=70, dur=0.4, k=1.0, click=0.3):
    t = tt(dur); nz = r.standard_normal(len(t))
    y = np.sin(TAU * f * t * (1 + 0.4 * np.exp(-t / 0.02))) * np.exp(-t / 0.08) + lp(nz, 400, 2) * np.exp(-t / 0.03) * 0.6
    y += bp(nz, 1000, 5000, 1) * np.exp(-t / 0.004) * click
    return fades(y * k, 0.0, 0.05)

def rustle(r, dur=0.6, k=1.0, lo=900, hi=7000):
    n = ns(dur); t = np.arange(n) / SR
    e = np.clip(np.sin(np.pi * t / dur), 0, 1) ** 0.7 * (0.6 + 0.4 * smooth_noise(n, r, 9))
    return bp(r.standard_normal(n), lo, hi, 1) * e * 0.4 * k

def click(r, f=2600, k=1.0):
    seg = ns(0.03); e = np.exp(-np.arange(seg) / SR / 0.004)
    return (bp(r.standard_normal(seg), 1500, 8000, 1) * e + np.sin(TAU * f * np.arange(seg) / SR) * e * 0.4) * k

def run_step(r, k=1.0, hard=0.5):
    """a sneaker / sandal slapping concrete at a sprint: heel thump + slap + grit scuff"""
    d = 0.16; t = tt(d); nz = r.standard_normal(len(t))
    y = np.sin(phase(r.uniform(80, 110) * (1 + 0.5 * np.exp(-t / 0.008)))) * np.exp(-t / 0.025) * 0.8
    y += bp(nz, 500, 4000, 1) * np.exp(-t / (0.006 + 0.004 * hard)) * (0.6 + 0.5 * hard)
    y += bp(nz, 2000, 7000, 1) * np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.035) * 0.18
    return fades(y, 0.0, 0.02) * k

def shoe_tap(r, k=1.0):
    """a leather sole on the platform (the ticket checker's measured walk)"""
    d = 0.14; t = tt(d); nz = r.standard_normal(len(t))
    y = bp(nz, 900, 6000, 1) * np.exp(-t / 0.006) * 0.9 + np.sin(phase(150 + 0 * t)) * np.exp(-t / 0.02) * 0.35
    y += modal(d, [(r.uniform(1100, 1500), 0.25, 0.02)], r)
    return fades(y, 0.0, 0.02) * k

def metal_step(r, k=1.0):
    """a foot landing on the coach's steel chequer-plate floor: boomy thump + a dull metallic ring"""
    y = thud(r, r.uniform(75, 95), 0.45, 1.0, 0.5)
    y[: ns(0.4)] += modal(0.4, [(r.uniform(210, 260), 0.45, 0.09), (r.uniform(520, 640), 0.3, 0.06), (r.uniform(1150, 1400), 0.15, 0.04)], r)
    return y * k

def bench_thump(r, k=1.0):
    """a body landing on the blue steel-and-vinyl bench: a padded whump, the frame's clank, a creak"""
    y = np.zeros(ns(0.6))
    G._place_mono(y, thud(r, 62, 0.5, 1.0, 0.1) * 1.1, 0.0)
    G._place_mono(y, modal(0.35, [(330, 0.35, 0.08), (780, 0.25, 0.05), (1620, 0.12, 0.03)], r), 0.01)
    G._place_mono(y, G.creak(0.22, r, 130, 90, G.WOOD, rough=0.15, scale=0.8) * 0.25, 0.06)
    return y * k

def clack(r, k=1.0):
    """a wheel over a rail joint: a hard short metallic double knock"""
    d = 0.22; t = tt(d); nz = r.standard_normal(len(t))
    y = np.sin(phase(r.uniform(55, 70) * (1 + 0.6 * np.exp(-t / 0.006)))) * np.exp(-t / 0.035)
    y += bp(nz, 400, 2500, 1) * np.exp(-t / 0.008) * 0.8
    y += modal(d, [(r.uniform(780, 900), 0.4, 0.05), (r.uniform(1650, 1850), 0.25, 0.035), (r.uniform(2900, 3200), 0.12, 0.02)], r)
    return fades(y, 0.0, 0.02) * k

def rumble_bed(f0, f1, r, inside=False):
    """the train: low body rumble + wheel-on-rail roar + EMU traction-motor whine, all following the train's speed
    relative to the track; inside = boomier, with door wind"""
    dur = F(f1 - f0); n = ns(dur); t = np.arange(n) / SR
    fr = f0 + t * FPS
    xc = lambda x: min(max(x, f0 + 0.5), f1 - 3.5)
    vv = np.array([vTrain(x) if x >= 266 else (trainX(xc(x) + 0.5) - trainX(xc(x) - 0.5)) for x in fr[:: 480]]) * FPS
    v = np.interp(np.arange(n), np.arange(0, n, 480)[: len(vv)], vv)
    vs = np.clip(v / 6.0, 0, 1.8)
    low = lp(colored(n, r, 1.8), 110 if inside else 160, 2) * (0.35 + 0.65 * vs) * (0.85 + 0.15 * smooth_noise(n, r, 2))
    roar = bp(colored(n, r, 0.7), 220, 1400, 1) * vs ** 1.3 * (0.8 + 0.2 * smooth_noise(n, r, 4)) * (0.5 if inside else 0.8)
    fm = 150 + 95 * v
    whine = (np.sin(phase(fm)) + 0.35 * np.sin(phase(2 * fm)) + 0.15 * np.sin(phase(3.03 * fm))) * np.clip(v / 1.2, 0, 1) * 0.06
    idle = (np.sin(TAU * 100 * t) * 0.5 + np.sin(TAU * 200 * t) * 0.2) * 0.05     # the coach's electrics, always on
    y = low + roar + whine + idle
    if inside:
        y += bp(colored(n, r, 0.3), 500, 4000, 1) * (0.3 + 0.7 * smooth_noise(n, r, 1.5)) * vs * 0.25
    return widen(y, r, 13, 0.6)

def clatter_hits(f0, f1):
    """(frame, level) of every wheel-over-joint knock audible from listenerX: axles of the nearest coaches crossing a
    joint (joints every 13 m in the world); level by distance to the ear"""
    out = []
    for fi in np.arange(f0, f1, 0.25):
        xl = listenerX(fi)
        for k in range(0, 10):
            for ax in AXLES:
                a0 = trainX(fi) - k * PITCH + ax; a1 = trainX(fi + 0.25) - k * PITCH + ax
                if math.floor(a0 / JOINT) != math.floor(a1 / JOINT):
                    d = abs(a0 - xl)
                    if d < 30: out.append((fi, 1.0 / (1 + (d / 5.0) ** 2)))
    return out

def horn(r, dur=1.2, cut=True):
    """the EMU's two-tone air horn (slightly sour), cut dead when cut"""
    t = tt(dur); n = len(t)
    y = np.zeros(n)
    for f0, a in [(330, 1.0), (392, 0.8)]:
        f = f0 * (1 - 0.04 * np.exp(-t / 0.05)) * (1 + 0.003 * smooth_noise(n, r, 5))
        y += a * sum(np.sin(phase(f * h)) / h ** 0.9 for h in range(1, 9))
    y = lp(y, 2600, 2) * np.clip(t / 0.04, 0, 1)
    return fades(y, 0.002, 0.006 if cut else 0.25)

def boom(r, dur=2.2):
    """the hard low hit on 'won': a sub drop with a dirty transient and a long tail"""
    t = tt(dur); nz = r.standard_normal(len(t))
    f = 30 + 40 * np.exp(-t / 0.12)
    y = np.sin(phase(f)) * np.exp(-t / 0.7) * 1.0 + lp(nz, 180, 2) * np.exp(-t / 0.15) * 0.8 + bp(nz, 600, 5000, 1) * np.exp(-t / 0.02) * 0.4
    y = np.tanh(y * 1.6) / np.tanh(1.6)
    return fades(y, 0.0, 0.3)

def whistle(r, dur=0.9):
    """a guard's pea whistle: a shrill tone with the pea's trill"""
    t = tt(dur); n = len(t)
    f = 2850 * (1 + 0.012 * np.sin(TAU * 34 * t))
    am = 0.6 + 0.4 * np.sin(TAU * 34 * t + 1)
    y = (np.sin(phase(f)) + 0.15 * np.sin(phase(2 * f))) * am + bp(r.standard_normal(n), 2400, 4000, 1) * 0.25
    return fades(y * np.clip(t / 0.03, 0, 1), 0.004, 0.08)

def chime(r):
    """the station PA chime: four soft bell notes (no announcement)"""
    y = np.zeros(ns(2.6))
    for i, f0 in enumerate([659, 523, 587, 392]):
        G._place_mono(y, modal(1.4, [(f0, 1.0, 0.6), (f0 * 2.01, 0.3, 0.3), (f0 * 3.0, 0.1, 0.15)], r) * (1 - 0.08 * i), i * 0.36)
    return lp(y, 3000, 2)

def crow(r, n_=2):
    """an Indian house crow: harsh nasal 'kaa'"""
    y = np.zeros(ns(0.45 * n_ + 0.3))
    for i in range(n_):
        d = r.uniform(0.22, 0.3); t = tt(d); m = len(t)
        f0 = r.uniform(560, 640) * (1 + 0.15 * np.sin(np.pi * t / d)) * (1 + 0.04 * r.standard_normal(m).cumsum() / np.sqrt(m) * 0.0)
        saw = 2 * ((np.cumsum(f0) / SR) % 1) - 1
        rough = 1 + 0.6 * np.sin(TAU * 75 * t)
        x = bp(saw * rough, 900, 2400, 2) + bp(r.standard_normal(m), 1200, 3000, 1) * 0.3
        G._place_mono(y, x * np.sin(np.pi * t / d) ** 0.6, i * r.uniform(0.38, 0.5))
    return y

def crowd_bed(dur, r, people=6, level=1.0):
    """a busy platform: far chatter (no words), shuffling, a murmur"""
    out = np.zeros((2, ns(dur)))
    for p in range(people):
        y = G.babble(dur, r, r.uniform(100, 230), r.uniform(0.9, 1.2), 4.0, 0.7, 2600)
        out += pan(lp(y, 2400, 2), r.uniform(-0.8, 0.8)) * r.uniform(0.5, 1.0)
    n = ns(dur)
    out += st(bp(colored(n, r, 0.8), 200, 2000, 1) * 0.25)
    return out * level

def turnstile(r):
    """a metal turnstile: ratchet ticks and the arm's clunk"""
    y = np.zeros(ns(0.7))
    for i in range(4):
        G._place_mono(y, click(r, 3400 - 200 * i, 0.5), i * 0.035)
    G._place_mono(y, thud(r, 120, 0.3, 0.8, 0.6), 0.15)
    G._place_mono(y, modal(0.45, [(640, 0.6, 0.12), (1520, 0.4, 0.08), (2710, 0.2, 0.05)], r), 0.15)
    return y

def hiss(r, dur=1.4):
    """the brakes letting go: a burst of compressed air"""
    n = ns(dur); t = np.arange(n) / SR
    y = hp(colored(n, r, 0.1), 1800, 2) * np.clip(t / 0.02, 0, 1) * np.exp(-t / 0.4) * 0.8
    return fades(y, 0.0, 0.1)

def couplers(r, n_=6):
    """the couplers taking up slack one after another down the train: heavy clanks, each a bit further away"""
    y = np.zeros(ns(0.22 * n_ + 0.8))
    for i in range(n_):
        c = thud(r, 70, 0.4, 1.0, 0.4)
        c[: ns(0.4)] += modal(0.4, [(r.uniform(300, 360), 0.6, 0.1), (r.uniform(720, 820), 0.4, 0.07), (r.uniform(1350, 1500), 0.2, 0.05)], r)
        G._place_mono(y, lp(c, 4000 - 450 * i, 2) * (1 - 0.13 * i), i * (0.18 + 0.02 * i))
    return y

def pluck(r, f0, dur=1.6, bright=0.6):
    """one steel string (Karplus-Strong)"""
    n = ns(dur); L = max(2, int(SR / f0))
    buf = r.uniform(-1, 1, L) * (1 - bright) + bp(r.uniform(-1, 1, L + 64), 300, 6000, 1)[:L] * bright
    y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % L]
        buf[i % L] = 0.996 * 0.5 * (buf[i % L] + buf[(i + 1) % L])
    return fades(y, 0.001, 0.2)

def twang(r, k=1.0):
    """the guitar knocked: two open strings ring, a body knock"""
    y = np.zeros(ns(1.8))
    G._place_mono(y, pluck(r, 82.4, 1.6, 0.7) * 0.8, 0.0)
    G._place_mono(y, pluck(r, 110.0, 1.4, 0.5) * 0.5, 0.012)
    G._place_mono(y, thud(r, 140, 0.25, 0.6, 0.2), 0.0)
    return y * k

def strum_catch(r):
    """the guitar slapped into the doorman's hand: body thump, all six strings bloom"""
    y = np.zeros(ns(2.0))
    G._place_mono(y, thud(r, 110, 0.35, 1.0, 0.3), 0.0)
    for i, f0 in enumerate([82.4, 110.0, 146.8, 196.0, 246.9, 329.6]):
        G._place_mono(y, pluck(r, f0, 1.8, 0.5) * (0.55 - 0.05 * i), 0.006 * i)
    return y

def rail_grab(r):
    """a palm (and the cap) slapping the hollow steel grab rail: skin slap + a short tube ring"""
    y = np.zeros(ns(0.7))
    t = tt(0.05); G._place_mono(y, bp(r.standard_normal(len(t)), 600, 5000, 1) * np.exp(-t / 0.006), 0.0)
    G._place_mono(y, modal(0.6, [(520, 0.6, 0.12), (1340, 0.45, 0.08), (2470, 0.25, 0.05), (3900, 0.1, 0.03)], r), 0.002)
    G._place_mono(y, thud(r, 95, 0.25, 0.5, 0.0), 0.0)
    return y

def rev_cymbal(dur, r):
    n = ns(dur); t = np.arange(n) / SR
    y = hp(r.standard_normal(n), 3500, 2) * (t / dur) ** 3 + modal(dur, [(4200, 0.2, 0.5), (6100, 0.15, 0.4)], r)[::-1] * (t / dur) ** 2
    return fades(y, 0.05, 0.004)

def riser(dur, r, f0=110, oct_=1.0):
    """noise + tone rising together to the peak, cut dead at the end"""
    n = ns(dur); t = np.arange(n) / SR; u = t / dur
    f = f0 * 2 ** (oct_ * u ** 1.5)
    tone = np.sin(phase(f)) * 0.5 + np.sin(phase(f * 1.5)) * 0.25 + np.sin(phase(f * 2.01)) * 0.15
    nz = colored(n, r, 0.5)
    sweep = bp(nz, 400, 6000, 1) * u ** 2.2 * 0.6
    y = (tone * u ** 1.4 + sweep) * (0.3 + 0.7 * u)
    return fades(y, 0.2, 0.004)

def drone(dur, r, f=55, rise=0.04):
    t = tt(dur); u = t / dur
    y = np.sin(phase(f * (1 + rise * u))) * 0.4 + np.sin(phase(f * 1.5 * (1 + rise * u))) * 0.15 + np.sin(phase(f * 1.06 * (1 + rise * u))) * 0.2 + lp(colored(len(t), r, 1.0), 300, 2) * 0.2
    return st(y * u ** 1.6)

def heartbeat(r, k=1.0):
    y = np.zeros(ns(0.55))
    for dt, a, f in [(0.0, 1.0, 52), (0.2, 0.7, 60)]:
        t = tt(0.25)
        G._place_mono(y, np.sin(phase(f * (1 + 0.25 * np.exp(-t / 0.02)))) * np.exp(-t / 0.06) * (1 - np.exp(-t / 0.004)) * a, dt)
    return lp(y, 180, 2) * k

def wind_rush(dur, r, k=1.0):
    n = ns(dur); t = np.arange(n) / SR; u = t / dur
    y = bp(colored(n, r, 0.4), 250, 3500, 1) * (0.5 + 0.5 * smooth_noise(n, r, 2.5)) * np.sin(np.pi * u) ** 0.5
    return widen(y, r, 11, 0.7) * k

# ---------------------------------------------------------------- cue list
class Cue:
    def __init__(self, t, name, x, db, p=0.0, wet=0.1):
        self.t, self.name, self.x, self.db, self.p, self.wet = t, name, x, db, p, wet

def footfalls(dist_fn, f0, f1, cycle=CYCLE, ph0=0.0):
    """frames where a runner's phase (distance / cycle + ph0) crosses a half cycle"""
    out = []; prev = None
    for fi in np.arange(f0, f1, 0.25):
        ph = dist_fn(fi) / cycle + ph0
        k = math.floor(ph * 2)
        if prev is not None and k != prev: out.append(fi)
        prev = k
    return out

def cues():
    R = rng(2026); rr = lambda: rng(int(R.integers(1 << 30)))
    C = []
    add = lambda t, name, x, db, p=0.0, wet=0.1: C.append(Cue(max(0.0, t), name, x, db, p, wet))
    def bed(a, b, x, db, name, fin=0.03, fout=0.04):
        n = ns(b - a); x = st(x)[:, :n]
        f1, f2 = min(ns(fin), n // 3), min(ns(fout), n // 3); env = np.ones(n); env[:f1] = np.linspace(0, 1, f1); env[-f2:] = np.linspace(1, 0, f2)
        add(a, name, x * env, db, wet=0.0)
    cut = lambda f, name="cut (soft whoosh)", db=-33: add(F(f) - 0.12, name, G.whoosh(0.35, rr(), 0.3, 500, 2400, 0.8, 0.08), db)
    # ---- the train, per shot (beds cut hard with the picture) ----
    segs = [(0, 94, False), (94, 151, False), (151, 212, False), (212, 266, True), (266, TOTAL, False)]
    for a, b, ins in segs:
        bb = min(b, JUMP + 2) if b == TOTAL else b
        bed(F(a), F(bb), rumble_bed(a, bb + 3, rr(), ins), -24 if a != 151 else -20, f"bed: the train ({'inside the coach' if ins else 'beside it'})", 0.03, 0.03 if b != TOTAL else 0.02)
    for a, b, ins in segs:
        bb = min(b, JUMP) if b == TOTAL else b
        for fi, lv in clatter_hits(a, bb):
            add(F(fi), "wheels over a rail joint (clack)", clack(rr()), -22 + 20 * math.log10(max(lv, 0.05)) + (2 if a == 151 else 0) - (3 if ins else 0), 0.25, 0.05)
    # ---- shot 1: on the platform beside the rolling train, men sprint up and leap into the doors ----
    bed(F(0), F(94), crowd_bed(F(94) + 0.1, rr(), 5), -33, "bed: the platform crowd")
    add(0.0, "the train's air beside the lens (wind)", wind_rush(F(94), rr()), -31, 0.3)
    for tL, near, from_ in [(-3, 1.0, 4), (26, 0.35, 7), (60, 1.0, 8.5), (80, 0.3, 9)]:
        for s_ in range(6):
            fs = tL - 5.3 * (s_ + 1)
            if 0 <= fs < 94: add(F(fs), "a jumper's sprint steps on the platform", run_step(rr(), 0.8), -27 - 8 * (1 - near) - 1.2 * s_, 0.25)
        if 0 <= tL < 94: add(F(tL), "the leap over the gap (whoosh)", G.whoosh(0.4, rr(), 0.25, 400, 2200, 0.8, 0.12), -25 - 9 * (1 - near), 0.3)
        if 0 <= tL + 10 < 94:
            add(F(tL + 10) - 0.01, "he lands on the coach's steel floor (boomy thump)", metal_step(rr()), -19 - 10 * (1 - near), 0.3, 0.12)
            add(F(tL + 13), "the second foot", metal_step(rr(), 0.6), -25 - 10 * (1 - near), 0.3, 0.12)
            add(F(tL + 10), "a hand slaps the grab rail", rail_grab(rr()), -27 - 10 * (1 - near), 0.35, 0.1)
    # ---- shot 2: this guy sprints beside the train ----
    for fs in footfalls(lambda f: 0.15 * (f - 94), 94, 151, CYCLE, 0.1):
        add(F(fs), "his sprint steps", run_step(rr(), 1.0, 0.6), -26, -0.1)
    add(F(94), "the train beside him (air)", wind_rush(F(57), rr()), -32, 0.4)
    # ---- shot 3: the train thunders past the lens, horn, 'won', the flash ----
    add(F(151), "the coaches roar past the lens (pass-by)", G.whoosh(2.0, rr(), 0.35, 200, 1600, 1.0, 1.2), -22, 0.2)
    add(F(172), "the horn blares as it passes", horn(rr(), F(FLASH_AT - 172)), -24, 0.15, 0.2)
    add(F(FLASH_AT) - 0.005, "THE HIT on the flash: sub boom", boom(rr()), -12, 0.0, 0.25)
    add(F(FLASH_AT) - 0.01, "the flash: a bright crack", thud(rr(), 160, 0.3, 0.6, 1.0), -24, 0.0, 0.3)
    # ---- shot 4: inside, commuters dive for the seats ----
    bed(F(212), F(266), crowd_bed(F(54) + 0.1, rr(), 7, 1.0), -31, "bed: the scramble (chatter, shoving)")
    # cast.ts DIVERS (rebuilt 2026-11-17): in through the door t 0-6, run t 6-15, dive t 15-24, land t 24; the latecomer stops at t ~11
    for t0, side, late in [(-10, -1, False), (6, 1, False), (30, 1, True)]:
        for fs in ([212 + t0 + 2, 212 + t0 + 6, 212 + t0 + 9, 212 + t0 + 12] if not late else [212 + t0 + 2, 212 + t0 + 6, 212 + t0 + 9]):
            if 212 <= fs < 266: add(F(fs), "running feet on the steel floor", metal_step(rr(), 0.5), -28, 0.15 * side)
        if late:
            fl = 212 + t0 + 11
            if 212 <= fl < 266: add(F(fl), "the latecomer skids to a stop (both seats taken)", metal_step(rr(), 0.8), -26, 0.05)
            continue
        fl = 212 + t0 + 15
        if 212 <= fl < 266: add(F(fl), "the dive (whoosh)", G.whoosh(0.33, rr(), 0.2, 450, 2600, 0.8, 0.1), -28, 0.25 * side)
        fl = 212 + t0 + 24
        if 212 <= fl < 266:
            add(F(fl) - 0.01, "a body lands on the bench (whump, clank)", bench_thump(rr()), -19, 0.3 * side, 0.08)
            add(F(fl) + 0.02, "an 'oof' as he lands", G.oof(rr(), "oof" if side < 0 else "ugh"), -27, 0.3 * side, 0.08)
    # ---- shot 5: the platform, the train standing; the checker walks past ----
    bed(F(266), F(454), crowd_bed(F(188) + 0.1, rr(), 7), -32, "bed: the busy platform (chatter, no words)", 0.03, 0.4)
    bed(F(454), F(JUMP), crowd_bed(F(JUMP - 454) + 0.1, rr(), 5, 0.7), -36, "bed: the platform crowd, sliding past", 0.4, 0.05)
    add(F(268), "the station PA chime (no announcement)", chime(rr()), -30, -0.4, 0.35)
    add(F(320), "a crow caws on the canopy", crow(rr(), 2), -33, 0.6, 0.2)
    for k in range(7):
        fs = 266 + 14 * k   # checker: 0.05 m/f, stroll cycle 1.4 m -> a step every 14 frames until he stops at 330
        if fs <= 330: add(F(fs), "the checker's leather soles", shoe_tap(rr()), -32 + 0.8 * k, 0.4 - 0.05 * k)
    for k in range(5):      # he hurries off to his train as it starts (toward us, out of frame right)
        add(F(TRAIN_GO + 4 + 6 * k), "the checker hurries off (soles)", shoe_tap(rr()), -29 + 0.8 * k, 0.4 + 0.1 * k)
    add(F(381), "the turnstile gag: ratchet + clunk", turnstile(rr()), -23, 0.3, 0.12)
    # ---- shot 6: the whistle, the train starts, he pushes off ----
    add(F(376), "the guard's whistle", whistle(rr(), 0.8), -31, -0.5, 0.3)
    add(F(TRAIN_GO) - 0.05, "the brakes let go (air hiss)", hiss(rr()), -26, 0.2, 0.1)
    add(F(TRAIN_GO), "the couplers take up slack down the train", couplers(rr()), -22, -0.2, 0.12)
    add(F(PUSH) - 0.02, "he pushes off the post (cloth)", rustle(rr(), 0.35, 1.0, 400, 3500), -30, 0.0)
    # ---- the run (shots 6-12): his footfalls from the motion model ----
    steps = footfalls(lambda f: at(DH, f), PUSH, JUMP)
    for i, fs in enumerate(steps):
        u = (fs - PUSH) / (JUMP - PUSH)
        add(F(fs), "his sprint steps (harder toward the jump)", run_step(rr(), 1.0, 0.4 + 0.6 * u), -28 + 7 * u, -0.05)
    # ---- shot 7: the cap flies off ----
    add(F(CAP_OFF) - 0.05, "the cap flies off (whoosh)", G.whoosh(0.5, rr(), 0.18, 600, 3200, 0.8, 0.2), -24, 0.3)
    add(F(CAP_OFF + 21), "the cap lands on the platform behind him (soft tap)", click(rr(), 900, 0.5), -34, 0.4)
    # ---- shot 8: the stranger runs it back; stay put ----
    sx = lambda f: (heroX(f) - 6.5 * (1 - smooth((f - 531) / 44)) - 0.35) if f < 575 else (heroX(f) - 0.35 if f < 600 else heroX(f) - 0.35 - 0.09 * (f - 600) ** 1.4 / 4)
    for fs in footfalls(lambda f: sx(f) - heroX(531), 531, 640, 2.9, 0.3):
        add(F(fs), "the stranger's lighter steps", run_step(rr(), 0.7, 0.3), -31 if fs < 600 else -34, 0.35)
    add(F(578), "the stranger tosses the cap (a small whoosh)", G.whoosh(0.22, rr(), 0.12, 700, 3200, 0.6, 0.1), -31, -0.2)
    add(F(CAP_BACK) - 0.03, "the cap caught in his hand", rustle(rr(), 0.18, 1.0, 600, 5000), -25, 0.1)
    add(F(CAP_BACK), "", thud(rr(), 180, 0.12, 0.6, 0.6), -30, 0.1)
    add(F(598), "the ominous swell into 'stay put'", drone(F(657 - 598), rr(), 41, 0.0), -24, wet=0.0)
    add(F(657) - F(26), "reverse cymbal into the beat", rev_cymbal(F(26), rr()), -28, 0.0)
    add(F(653), "one heartbeat: 'But he ignored it'", heartbeat(rr(), 1.0), -19, wet=0.0)
    # ---- shots 9-12: the build ----
    add(F(657), "rising tension tone (to the pause)", drone(F(1080 - 657), rr(), 49, 0.12), -27, wet=0.0)
    hb = []; f0 = 700.0; per = 26.0
    while f0 < 1078:
        hb.append(f0); f0 += per; per = max(12.0, per * 0.95)
    for k, fb in enumerate(hb):
        add(F(fb), "heartbeat, speeding up", heartbeat(rr(), 0.7 + 0.3 * k / len(hb)), -28 + 6 * k / len(hb), wet=0.0)
    add(F(728) - 0.03, "the door's wind as the camera reaches it", wind_rush(F(93), rr(), 1.0), -30, -0.3)
    add(F(W["leaned"]), "the doorman leans out (shirt rustle)", rustle(rr(), 0.4, 1.0, 500, 4000), -28, -0.3)
    add(F(871), "the guitar knocks: strings twang", twang(rr()), -21, 0.2, 0.1)
    add(F(W["cap2"]) - 0.08, "the cap flicked up (small whoosh)", G.whoosh(0.3, rr(), 0.15, 700, 3000, 0.8, 0.1), -31, 0.3)
    add(F(GRAB) - 0.02, "his fist slaps the steel rail", rail_grab(rr()), -18, 0.2, 0.1)
    add(F(W["swung"]), "he swings the guitar up (whoosh)", G.whoosh(0.4, rr(), 0.3, 300, 2000, 0.9, 0.1), -26, 0.1)
    add(F(1022), "the guitar goes up over his head (whoosh)", G.whoosh(0.5, rr(), 0.3, 350, 2400, 0.9, 0.15), -24, 0.0)
    add(F(1036), "the man's hand meets the headstock: strings ring", twang(rr(), 0.8), -24, -0.1, 0.1)
    for fc in [934, 1008, 1062]: cut(fc, "cut (whoosh)", -31)
    add(F(966), "the riser (last 4 s, peaks in the pause)", riser(F(1080 - 966), rr(), 98, 1.2), -20, wet=0.0)
    add(F(1066), "the peak heartbeat in the pause", heartbeat(rr(), 1.0), -15, wet=0.0)
    add(F(JUMP) - 0.02, "the push-off (a short exhale + sole scuff)", run_step(rr(), 1.0, 1.0), -24, 0.0)
    add(F(JUMP) + 0.02, "the leap: a thin airy rise into the cut", G.whoosh(F(TOTAL - JUMP), rr(), F(TOTAL - JUMP) - 0.02, 500, 3500, 0.7, 0.01, 0.4), -33, 0.0)
    return C

# ---------------------------------------------------------------- mix
def kweight_level(x):
    return 10 * np.log10(np.mean(x ** 2) + 1e-12)

def main():
    words = json.load(open(os.path.join(ROOT, "voice", "words.json")))
    vx, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav")); assert sr == SR, sr
    v = (vx[0] if vx.shape[0] == 1 else vx.mean(0))
    voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
    V = st(voice)
    vI = integrated(V)
    ir = make_ir(0.8, 7, pre=0.012, hf=0.6)
    bus = np.zeros((2, N)); rows = []
    CL = cues()
    for c in CL:
        x = st(c.x) if np.ndim(c.x) == 2 else pan(np.asarray(c.x, float), c.p)
        pk = np.max(np.abs(x)) + 1e-9
        x = x / pk * dbg(c.db + (BED_BOOST if c.name.startswith("bed:") else EV_BOOST))
        if c.wet > 0: x = x + c.wet * convolve_st(x, ir)[:, : x.shape[1]]
        place(bus, x, c.t)
        if c.name: rows.append((c.t, c.name, c.db))
    # the suck-out: everything but the leap drops to near silence on "and jumped"
    t_drop = F(W["and5"]) - 0.02
    g = np.ones(N); i0 = ns(t_drop); g[i0:] = dbg(-30); g[i0: i0 + ns(0.03)] = np.linspace(1, dbg(-30), ns(0.03))
    leap = np.zeros((2, N))
    for c in CL:
        if c.name.startswith("the leap"):
            x = pan(np.asarray(c.x, float), c.p); x = x / (np.max(np.abs(x)) + 1e-9) * dbg(c.db + EV_BOOST); place(leap, x, c.t)
    bus = bus * g + leap * (1 - g)
    # duck under speech
    ctrl = 1000; nc = int(DUR * ctrl) + 2; va = np.zeros(nc)
    for w in words: va[max(0, int((w["s"] - 0.04) * ctrl)): int((w["e"] + 0.04) * ctrl)] = 1
    ka, kr = 1 - np.exp(-1 / (0.03 * ctrl)), 1 - np.exp(-1 / (0.12 * ctrl)); env = np.zeros(nc); e = 0
    for i in range(nc): e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
    duck = dbg(np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, DUCK * env))
    bus *= duck
    # word-level guard
    vk = kfilt(voice)
    def sfx_max100(sig, a, b):
        w = ns(0.1); best = -200
        for i in range(a, max(a + 1, b - w + 1), ns(0.02)):
            best = max(best, kweight_level(sig[:, i: i + w]))
        return best
    for it in range(5):
        bk = np.stack([kfilt(bus[0]), kfilt(bus[1])])
        worst = 99; trims = np.zeros(N)
        for w in words:
            a, b = ns(w["s"]), ns(w["e"])
            if b - a < ns(0.05): continue
            lv_k, lv_f = kweight_level(vk[a:b]), kweight_level(voice[a:b])
            sk, sf = sfx_max100(bk, a, b) - 3.01, sfx_max100(bus, a, b) - 3.01
            m = min(lv_k - sk, lv_f - sf)
            worst = min(worst, m)
            if m < 8.5: trims[max(0, a - ns(0.05)): b + ns(0.05)] = np.minimum(trims[max(0, a - ns(0.05)): b + ns(0.05)], m - 8.8)
        if worst >= 8.5: break
        gg = dbg(ndimage.minimum_filter1d(trims, ns(0.03)))
        gg = ndimage.uniform_filter1d(gg, ns(0.04))
        bus *= gg
    bk = np.stack([kfilt(bus[0]), kfilt(bus[1])])
    margins = []
    for w in words:
        a, b = ns(w["s"]), ns(w["e"])
        if b - a < ns(0.05): continue
        mk = kweight_level(vk[a:b]) - (sfx_max100(bk, a, b) - 3.01); mf = kweight_level(voice[a:b]) - (sfx_max100(bus, a, b) - 3.01)
        margins.append((min(mk, mf), w["w"], w["s"]))
    margins.sort()
    vp, bp_ = np.max(np.abs(voice)), np.max(np.abs(bus))
    if bp_ > vp * dbg(-6): bus *= vp * dbg(-6) / bp_
    mix = V + bus
    pk = np.max(np.abs(mix))
    if pk > 0.97: mix *= 0.97 / pk; V2 = V * 0.97 / pk; bus2 = bus * 0.97 / pk
    else: V2, bus2 = V, bus
    write_wav(os.path.join(HERE, "mix.wav"), mix); write_wav(os.path.join(HERE, "stem_voice.wav"), V2); write_wav(os.path.join(HERE, "stem_sfx.wav"), bus2)
    L = ["# Under the Train: SFX cues (voice untouched, SFX only, no music)", "",
         f"Length {DUR:.3f} s, 48 kHz stereo 24-bit. Voice integrated {vI:.1f} LUFS, SFX bus integrated {integrated(bus):.1f} LUFS, mix peak {20*np.log10(np.max(np.abs(mix))):.1f} dBFS.",
         f"Word guard (loudest 100 ms of SFX under each word, K-weighted and flat): worst {margins[0][0]:.1f} dB on '{margins[0][1]}' at {margins[0][2]:.2f} s; 5 tightest: "
         + ", ".join(f"{m:.1f} dB '{w}'@{s:.2f}" for m, w, s in margins[:5]), "", "| time (s) | cue | level (peak dBFS before duck) |", "|---|---|---|"]
    seen = set(); rows2 = []
    for t, n, d in sorted(rows, key=lambda r: r[0]):
        if n.startswith("wheels over") or n.startswith("his sprint") or n.startswith("the stranger's"):
            if n in seen: continue
            seen.add(n); n = n + " (repeats, from the motion model)"
        rows2.append((t, n, d))
    L += [f"| {t:.2f} | {n} | {d:.0f} |" for t, n, d in rows2]
    open(os.path.join(HERE, "cues.md"), "w").write("\n".join(L) + "\n")
    print("\n".join(L[:4]))

if __name__ == "__main__":
    main()
