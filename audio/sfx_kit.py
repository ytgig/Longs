# Shared SFX helpers (from the mountain video): the user's voice (untouched, gain 1.0) over our synthesized SFX.
# No music (the user decides on music). SFX duck under speech using the voice envelope.
import sys, json, math
import numpy as np
from dsp import (SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, widen, colored, smooth_noise, modal, phase, read_wav, write_wav, make_ir, convolve_st)
import sfx_gen as G
import sfx as S

VOICE, ENV, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
import os; DUR = float(os.environ.get("DUR", "375")); N = ns(DUR); TAU = 2 * np.pi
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
FL=lambda a,b,db: add(seg(st(G.flag_flutter(max(3,b-a+.1),r)),a,b),a,db)
WH=lambda t,db=-14,d=.4,p=0: add(G.whoosh(d,r,.22,400,3000,tail=.1),t,db,p)
RO=lambda a,b,db,c=.8: add(seg(rotor(b-a+.1,r,18,c),a,b,.05,.08),a,db)
def roar(d):
    n=ns(d); q=np.arange(n)/SR; return widen(lp(colored(n,r,1.1),420,2)*(.7+.5*np.sin(TAU*2.3*q)**2)+bp(r.standard_normal(n),500,2600,1)*.12,r,9,.6)
def stinger(notes,dec=.5,gap=.12):
    y=np.zeros(ns(gap*len(notes)+1.4))
    for i,f in enumerate(notes): G._place_mono(y,modal(1.3,[(f,.6,dec),(f*2,.25,dec*.6),(f*3.01,.1,dec*.3)],r),i*gap)
    return y
BR=lambda a,b,db,k=1.0,br=900: add(seg(G.breeze(b-a+.1,r,k,.25,br),a,b,.05,.08),a,db)
POP=lambda t,db=-15,p=0: add(gulp(r)[:ns(.2)],t,db,p)
SM=lambda t,db=-4: (add(crunch(r),t,db), add(S.boom(r,1.6),t,db-5))
TH=lambda t,f=70,db=-9,p=0: add(S.thud(r,f,.4,1,.5),t,db,p)
RI=lambda t,d,db=-15,f=130,o=1.8: add(S.riser(d,r,f,o),t-d,db)
CY=lambda t,d=1.0,db=-15: add(S.rev_cymbal(d,r),t-d,db)
DR=lambda a,b,db,f=55: add(seg(S.drone(b-a+.1,r,f),a,b,.3,.2),a,db)
def HB(a,b,gap=.85,db=-11):
    t=a
    while t<b: add(S.heartbeat(r),t,db); t+=gap
def SK(a,b,db):  # skis / board carving on snow
    n=ns(b-a); q=np.arange(n)/SR; add(fades(bp(r.standard_normal(n),900,5200,1)*(.45+.55*np.sin(TAU*.7*q)**2)*.5+lp(colored(n,r,1),300,2)*.4,.05,.08),a,db)
def ST(a,d,db): add(widen(wet_slide(d,r),r,9,.4),a,db)
def TY(t,n=12,m=22):
    for i in range(n): add(typeclick(r),t+i*.05,-22)
    for i in range(m): add(typeclick(r)*.6,t+.5+i*.03,-26)
def brass(notes,dur,dec,wob=0.0):  # a low orchestral stab: stacked saws, the filter opens on the hit and closes
    n=ns(dur); q=np.arange(n)/SR; y=np.zeros(n)
    for f in notes:
        for det in (-.6,0,.7):
            ph=TAU*np.cumsum(f*2**(det/100)*(1+wob*np.sin(TAU*5.2*q)*np.minimum(1,q/.5)))/SR
            for h in range(1,15): y+=np.sin(h*ph)/h*np.exp(-q*(.6+.55*h)/dec*.8)*(1 if f*h<5200 else 0)
    y=np.tanh(y/len(notes)*1.1); return y*np.minimum(1,q/.012)*np.exp(-q/dec)*np.minimum(1,(dur-q)/.15)
acc=np.zeros((2,N))  # title accents: mixed after the ducking, at a fixed level under the voice, so the hit is heard while he reads the title
def ACC(x,t,db):
    x=np.asarray(x,float); place(acc,pan(x,0) if x.ndim==1 else x,t,10**(db/20))
def DUN(t):  # dun, dun, DUUUUN: two short stabs, then the low dissonant one that rings
    nrm=lambda x:x/np.abs(x).max()
    for dt,db in ((0,-6),(.25,-4)):
        ACC(nrm(widen(brass((98,116.54,146.83),.3,.16),r,9,.4)),t+dt,db); ACC(nrm(S.thud(r,62,.5,1.2,.4)),t+dt,db-2)
    ACC(nrm(widen(brass((36.71,73.42,103.83,146.83,155.56),3.4,1.3,.004),r,11,.5)),t+.56,0); ACC(nrm(S.boom(r,3.0)),t+.56,-2); ACC(nrm(S.thud(r,44,1.0,1.6,.6)),t+.56,-3)
def TITLE(t,notes):
    RI(t,1.0,-14); CY(t,.9,-14); DUN(t-.02); add(crunch(r),t+.2,-15); WH(t+.45,-13,.35)
def STAMP(t): TY(t); add(stinger([392,523.25],.5,.16),t+1.2,-21)
def flat(d): q=tt(d); return fades(np.sin(TAU*880*q)*.5,.01,.1)
def beep(): q=tt(.12); return fades(np.sin(TAU*988*q),.005,.03)
def talkbed(a,b,db=-30): add(seg(G.breeze(b-a+.1,r,.4,.1,500),a,b,.05,.05),a,db)
def mus(t,seq,gap,db,dec=.6): add(stinger(seq,dec,gap),t,db)
AV=lambda a,b,db: add(seg(roar(b-a+.1),a,b,.15,.08),a,db)
def finish():
    v,_sr=read_wav(VOICE); rep={}; v=v if v.ndim==2 else np.stack([v,v]); v=v[:, :N]; v=np.pad(v,((0,0),(0,max(0,N-v.shape[1])))); env=json.load(open(ENV)); env=(env+[0]*int(DUR*30))[:int(DUR*30)]
    a=acc; out=mix(v,bus,env,report=rep); vp=np.abs(out).max(); a=a*(10**(-13.5/20)*vp/max(1e-9,np.abs(a).max())); out=out+a
    m=np.abs(out).max(); out=out*min(1,10**(-1/20)/m); write_wav(OUT,out); print(rep,'peak',m)
