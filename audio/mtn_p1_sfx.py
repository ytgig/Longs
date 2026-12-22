# SFX + mix for the mountain-deaths look test: the user's voice (untouched, gain 1.0) over our synthesized SFX.
# No music (the user decides on music). SFX duck under speech using the voice envelope.
import sys, json, math
import numpy as np
from dsp import (SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, widen, colored, smooth_noise, modal, phase, read_wav, write_wav, make_ir, convolve_st)
import sfx_gen as G
import sfx as S

VOICE, ENV, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
DUR = 54.3; N = ns(DUR); TAU = 2 * np.pi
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


from mix_long import mix
WR=lambda a,b,db,fi=.03,fo=.05,k=1.0: add(seg(S.wind_rush(b-a+.1,r,k),a,b,fi,fo),a,db)
FL=lambda a,b,db: add(seg(st(G.flag_flutter(b-a+.1,r)),a,b),a,db)
WH=lambda t,db=-14,d=.4,p=0: add(G.whoosh(d,r,.22,400,3000,tail=.1),t,db,p)
RO=lambda a,b,db,c=.8: add(seg(rotor(b-a+.1,r,18,c),a,b,.05,.08),a,db)
def roar(d):
    n=ns(d); q=np.arange(n)/SR; return widen(lp(colored(n,r,1.1),420,2)*(.7+.5*np.sin(TAU*2.3*q)**2)+bp(r.standard_normal(n),500,2600,1)*.12,r,9,.6)
def stinger(notes,dec=.5,gap=.12):
    y=np.zeros(ns(gap*len(notes)+1.4))
    for i,f in enumerate(notes): G._place_mono(y,modal(1.3,[(f,.6,dec),(f*2,.25,dec*.6),(f*3.01,.1,dec*.3)],r),i*gap)
    return y
# hook 1
WR(0,3.5,-10); FL(0,3.5,-15); add(S.riser(1.6,r,160,2.2),1.9,-13); WH(2.0)
add(crunch(r),3.5,-3); add(S.boom(r,2.0),3.5,-7)
# hook 2
add(S.boom(r,1.6),4.05,-15); add(seg(roar(5.3),4.0,9.22,.3,.1)*np.linspace(.5,1.3,ns(5.22))[None,:],4.0,-9); WR(5.5,9.2,-13)
for h in (6.28,7.42,8.38): add(crunch(r),h,-6); add(S.thud(r,60,.6,1.3,.8),h,-6); WH(h+.12,-15,.5)
# hook 3
n=ns(1.85); q=np.arange(n)/SR; add(seg(widen(bp(colored(n,r,.3),1200,7000,1)*(.55+.45*np.sin(TAU*1.6*q)**2)*(.3+.7*q/1.83),r,7,.6),9.22,11.05,.02,.01),9.22,-13); WR(9.22,11.05,-15)
add(S.riser(1.0,r,200,2.0),10.05,-16); add(S.thud(r,70,.5,1.2,.8),11.05,-5); add(modal(.8,[(310,.7,.3),(640,.4,.2),(1230,.2,.1)],r),11.05,-14)
n=ns(.65); q=np.arange(n)/SR; add(np.sin(phase(180+500*(q/.65)**2))*(.3+.7*(np.sin(TAU*23*q)>0))*.3,11.08,-17)
add(seg(S.drone(1.8,r,46,.05),11.72,13.42,.02,.2),11.72,-14)
for z in range(4): add(G.wood_crack(r)*.6,11.8+z*.08,-14)
add(G.wood_crack(r),12.12,-3); add(crunch(r),12.12,-6); add(S.boom(r,1.8),12.12,-8); add(wet_slide(.8,r),12.2,-15)
# host
WH(13.42,-15); add(stinger([523,659,784],.35,.09),13.5,-21); add(modal(.25,[(880,.8,.06),(1320,.4,.04)],r),14.5,-22,-.6); WH(16.58,-16)
add(S.riser(.7,r,180,2.0),17.6,-19); add(S.boom(r,1.6),18.27,-10,-.4); add(seg(roar(.9),18.27,19.12,.02,.05),18.27,-10); add(S.thud(r,120,.2,1,.6),18.44,-10)
n=ns(.7); add(fades(bp(r.standard_normal(n),900,5000,1)*(r.random(n)>.985)*2,.02,.1),18.45,-16); add(gulp(r),18.62,-15)
# title
add(S.rev_cymbal(.4,r),19.0,-17); add(S.boom(r,2.2),19.4,-6); WH(19.65,-14,.3); add(stinger([196,233,294,277],.8,.17),19.45,-15)
# best pilot
WR(20.78,24.42,-14); FL(20.78,24.42,-20); WH(22.35,-10,.8); add(stinger([784,988,1175,1568],.4,.07),23.15,-22)
# stadium
RO(24.42,26.75,-13,1); add(seg(lp(S.crowd_bed(7.6,r,12,1.0)[0],1600,2),24.42,31.88,.2,.05),24.42,-20); WH(25.52,-10,.7,.4)
WR(26.75,31.88,-15); FL(26.75,31.88,-20); WH(27.95,-13); add(modal(.9,[(2093,.5,.4),(3136,.3,.3)],r),28.2,-19); add(slide_down(.4,r),29.36,-21); WH(30.35,-14); add(modal(.9,[(1568,.5,.5),(2093,.3,.35)],r),30.65,-20)
add(seg(G.applause(1.5,r,60),30.5,31.88,.3,.1),30.5,-20)
for i in range(16): add(shutter(r),27+i*.3+r.uniform(0,.15),-25,r.uniform(-.8,.8))
# eiger
add(seg(G.breeze(2.6,r,1.2,.8,1300),31.88,34.2,.1,.1),31.88,-14); WH(34.1,-10,.7); WR(34.3,36.15,-15); FL(34.3,36.15,-20)
add(G.whoosh(.5,r,.3,200,1200,tail=.2),36.15,-13); add(S.thud(r,80,.3,1,.6),36.62,-11); add(seg(S.crowd_bed(1.5,r,5,1.0)+G.applause(1.5,r,8),36.62,37.98,.03,.1),36.62,-15); add(seg(st(G.bird_chirps(1.9,r,.6)),36.15,37.98),36.15,-27)
# tea at 100 mph
WR(37.98,42.66,-12); FL(37.98,42.66,-17)
for i in range(11): WH(38.1+i*.41,-20,.3,(-1)**i*.6)
add(G.clink(r,2300,.2,.7),40.12,-14); add(G.clink(r,2600,.2,.7),41.18,-16)
n=ns(.35); add(fades(bp(r.standard_normal(n),700,2600,1)*np.linspace(.2,1,n),.05,.02),40.6,-19)
# morning + helicopter
add(seg(G.breeze(4.1,r,1.0,.2,900),42.66,46.65,.05,.05),42.66,-21); add(seg(st(G.bird_chirps(4.1,r,.6)),42.66,46.65),42.66,-27); add(seg(st(cowbells(4.1,r)),42.66,46.65,.3,.05),42.66,-29); RO(43.0,46.65,-19,.4)
for i in range(12): add(typeclick(r),43.0+i*.05,-24)
for i in range(21): add(typeclick(r)*.6,43.5+i*.03,-28)
RO(46.65,48.84,-13,1); add(seg(G.breeze(2.3,r,1,.4,1200),46.65,48.84),46.65,-20); RO(48.84,51.6,-13,.9); RO(51.6,54.2,-20,.5)
add(S.riser(1.0,r,200,2.0),49.8,-18); WH(50.72,-9,.7,.2); WH(51.12,-10,.7,-.2); WR(51.0,54.25,-14,.3,.3)
v,_sr=read_wav(VOICE); rep={}; v=v[:, :N]; env=json.load(open(ENV))[:int(DUR*30)]
f=np.ones(v.shape[1]); m=ns(.12); f[-m:]=np.linspace(1,0,m)
write_wav(OUT, mix(v*f,bus,env,report=rep)); print(rep)
