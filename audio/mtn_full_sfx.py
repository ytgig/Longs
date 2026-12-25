# SFX + mix for the mountain-deaths full video: the user's voice (untouched, gain 1.0) over our synthesized SFX.
# No music (the user decides on music). SFX duck under speech using the voice envelope.
import sys, json, math
import numpy as np
from dsp import (SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, widen, colored, smooth_noise, modal, phase, read_wav, write_wav, make_ir, convolve_st)
import sfx_gen as G
import sfx as S

VOICE, ENV, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
DUR = 375.0; N = ns(DUR); TAU = 2 * np.pi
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
add(S.rev_cymbal(.4,r),19.0,-15); WH(19.65,-15,.3)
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
RO(46.65,48.84,-13,1); add(seg(G.breeze(2.3,r,1,.4,1200),46.65,48.84),46.65,-20); RO(48.84,51.6,-13,.9); RO(51.6,53.9,-20,.5)
add(S.riser(1.0,r,200,2.0),49.8,-18); WH(50.72,-9,.7,.2); WH(51.12,-10,.7,-.2); WR(51.0,53.9,-14,.3,.1)

# ======== helpers for the rest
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
# ---- Sutton
DUN(19.14)
WR(53.9,62.45,-11,.05,.03); FL(53.9,62.45,-17); add(slide_down(1.6,r,900,300),54.4,-22); DR(55.2,63.3,-17,48); IMP=63.35; RI(IMP,4.4,-12,90,2.6); WH(58.0,-12); WH(60.3,-11); HB(60.2,62.4,.55,-12)
add(seg(S.wind_rush(1,r,.3),62.45,63.3),62.45,-24); add(S.heartbeat(r),62.6,-7); add(S.heartbeat(r),63.02,-6)
SM(IMP,-1); SM(IMP+.05,-7); ST(IMP+.1,1.0,-12)
for i in range(9): add(G.clink(r,700+200*i,.1,.6),63.6+i*.13,-19,(-1)**i*.5)
POP(65.0); mus(65.2,[523.25,392],.16,-21); BR(66.75,72,-23); WH(68.1,-12,.5); add(slide_down(3.8,r,1500,180),68.15,-20); WR(68.6,71.95,-19,1.5,.02); SM(71.95,-3); ST(72.0,.6,-10)
talkbed(72.95,79.15); BR(72.95,79.1,-25); add(S.rustle(r,.6),73.2,-16); add(S.rustle(r,.5),74.4,-17); WH(75.6,-11,.5,.5); TH(76.1,60,-10,.4); POP(77.3,-13); FL(77.3,79.1,-19); RI(79.15,1.3,-13)
SM(79.15,-1); add(S.boom(r,2.4),79.15,-4); DR(81.45,88.35,-15,43); BR(81.45,88.35,-22,1,500); add(S.boom(r,2),81.45,-9); ST(81.6,1.6,-17); add(S.boom(r,1.6),86.2,-11); add(S.boom(r,1.6),87.25,-12); HB(82.6,88,1.5,-15)
for i in range(16): add(typeclick(r),88.6+i*.19,-26)
mus(90.0,[329.63,392,440,523.25,587.33,659.25],.26,-22); POP(91.65,-11); mus(91.65,[293.66,220],.22,-17)
BR(92.2,94.4,-23); add(seg(st(G.bird_chirps(2.3,r,.5)),92.2,94.4),92.2,-29)
for i in range(12): add(typeclick(r),92.3+i*.17,-24)
WR(94.4,101.25,-14); FL(94.4,101.25,-20); add(slide_down(.8,r,300,900),94.6,-20); DR(98.2,101.2,-15,50); HB(98.8,101,.9,-10); POP(101.3); add(gulp(r),104.35,-9); add(roar(1.2),104.15,-13)
# ---- Balet
TITLE(105.2,[220,261.63,311.13]); add(roar(1.6),105.4,-15); WR(107,110.5,-17); SK(107,108,-13); WH(107.9,-9,.8); TH(109.45,60,-8); SK(109.5,110.5,-12)
RO(110.5,113.5,-12); WR(110.5,113.5,-20); WH(111.0,-13); TH(111.9,75,-12); add(gulp(r),113.0,-12); WR(113.55,116,-18); SK(113.55,116,-15)
for q in (113.6,114.42,115.2): TH(q,70,-12)
for i in range(3): add(G.clink(r,1400+300*i,.3,.8),114.65+i*.3,-13); 
add(seg(S.crowd_bed(6,r,7,1)+G.applause(6,r,14),116,121.9,.05,.1),116,-14); mus(116.1,[392,392,523.25,659.25],.15,-15); mus(119.95,[523.25,659.25,783.99,1046.5],.13,-13)
for i in range(16): add(shutter(r),116.4+i*.34,-20,(-1)**i*.6)
SK(121.9,126.05,-14); BR(121.9,126,-22); WR(126.05,133.5,-23); STAMP(126.1); add(G.wood_crack(r),130.68,-10); SK(133.55,136.4,-14); WR(133.55,137.6,-21); mus(136.45,[523.25,659.25],.14,-18)
SK(138,141.5,-13); WR(137.65,141.5,-19); DR(140.2,143.4,-15,45); SK(141.5,143.2,-14); RI(143.5,1.6,-12,80,2)
add(G.wood_crack(r),142.62,-5); add(crunch(r),142.7,-8); add(G.timber_tear(r,.9),142.8,-10); add(S.boom(r,2.4),143.55,-3)
AV=lambda a,b,db: add(seg(roar(b-a+.1),a,b,.15,.08),a,db)
AV(143.5,152.4,-7); add(S.boom(r,2),145.7,-7); WH(147.7,-7,.8); AV(152.4,156,-6); SM(153.45,-4)
POP(156.1); WH(157.7,-10,.4,.4); TH(158.2,60,-10); 
def washer(a,b,db):
    n=ns(b-a); q=np.arange(n)/SR; add(fades(lp(colored(n,r,1),220,2)*(.5+.5*np.sin(TAU*2.4*q))+np.sin(TAU*58*q)*.12,.3,.1),a,db)
washer(159.7,163.3,-10)
for i in range(11): TH(160.4+i*.26,60+20*(i%3),-13,(-1)**i*.4)
AV(163.3,167.2,-8)
for h in (164.15,165.3,166.55): SM(h,-3); add(G.oof(r),h+.03,-15)
WH(168.0,-10,.35); add(crunch(r),168.35,-4); add(G.clink(r,900,.3,.7),168.36,-9)
AV(169.25,172.8,-8)
for h in (169.5,170.3,171.05,171.85,172.55): SM(h,-3)
POP(172.85); add(S.hiss(r,1.0),174.55,-9); TH(174.62,85,-9)
for i in range(5): add(beep(),176.5+i*.46,-19)
AV(178.8,181.2,-8); SM(179.65,-2); SM(180.6,-2); add(S.boom(r,2),180.6,-6)
BR(181.2,188.6,-19,1,700)
for i in range(6): add(crunch(r)[:ns(.4)],181.4+i*.46,-17,(-1)**i*.4)
RO(184.55,188.4,-17,.5)
for i in range(6): TH(184.6+i*.33,60,-15)
HB(184.7,187,.7,-13); DR(186.8,201.8,-20,55); mus(187.1,[329.63,293.66,246.94],.5,-20,1.1); BR(193.4,201.85,-20,1,600); mus(196.8,[293.66,349.23,329.63,261.63,220],.75,-20,1.4)
for q in (40.35,41.65): add(gulp(r),q+.35,-15,.2); add(lp(r.standard_normal(ns(.3)),2600,2)*np.sin(np.pi*tt(.3)/.3),q,-24,.2)
# ---- aside
POP(201.9); mus(202.2,[440],.1,-22); WH(206.95,-8,.4,.5); add(S.clack(r),207.9,-15,.8)
for i in range(9): add(S.rustle(r,.22,1,2000,7000),209.7+i*.29,-19,.3)
DR(212.8,217.4,-17,52); HB(213,215.6,.9,-13); mus(217.6,[392,523.25],.14,-17)
# ---- Reinstadler
TITLE(219.8,[220,207.65,155.56]); add(roar(3),220,-13)
SK(221.65,227,-11); WR(221.65,227,-14); add(seg(st(cowbells(5.6,r)),221.65,227),221.65,-26); mus(222,[392,493.88,587.33],.14,-19)
def bungee(t): add(S.twang(r),t,-8); add(slide_down(.5,r,250,700),t+.1,-16); TH(t,65,-8)
for a,h in ((227,228.0),(230.3,231.25),(233.4,234.2)): SK(a,h,-13); bungee(h); BR(a,a+3.2,-23)
mus(235.0,[523.25,392,329.63],.2,-17)
STAMP(236.7); BR(236.6,242.2,-20); add(seg(st(cowbells(5.6,r)),236.6,242.1,.3,.1),236.6,-26)
for i in range(3): add(beep(),239.9+i*.5,-18)
WH(241.4,-8,.5); SK(241.4,245.15,-11); WR(242.2,245.15,-13)
WH(245.2,-13,.9)
for i in range(9): POP(247.2+i*.07,-19)
add(S.rustle(r,.8),248.7,-14); SK(250.45,251.75,-11); WR(250.45,255.85,-12); add(crunch(r),251.75,-7); SK(251.75,255.85,-7); DR(250.6,256,-15,50); RI(255.85,2.2,-12,110,2.2)
add(S.boom(r,2),255.85,-7); add(G.creak(2.6,r),256,-18); WH(258.4,-9,.4); add(S.twang(r),258.8,-6); SM(258.85,-4); add(G.creak(2.8,r),259,-12); DR(258.8,265,-14,46); WR(261.85,265,-14); add(S.twang(r),261.9,-9); add(G.creak(3,r),262,-12)
def chip(f,d=.09): q=tt(d); return fades(np.sign(np.sin(TAU*f*q))*.35,.002,.01)
for c in range(3):
    o=265.05+c*1.7
    for i,f in enumerate((523,659,784,659,523,659)): add(chip(f),o+i*.12,-20,.4)
    if o+.8<268.7:
        for i in range(5): add(chip(500-80*i,.06),o+.72+i*.06,-18,.4)
    if o+1.3<268.7:
        for i,f in enumerate((784,988,1175)): add(chip(f),o+1.24+i*.08,-18,.4)
add(S.boom(r,2),268.8,-8); DR(268.8,285.1,-14,44); HB(269,271.4,.9,-12)
add(S.twang(r),271.5,-9); add(G.creak(3.6,r),271.6,-11); WR(275.2,278.2,-12); add(G.creak(2.9,r),275.2,-10); RI(280.6,2.3,-11,100,2.4); add(G.bolt_strain(r),278.6,-11); add(G.bolt_strain(r),279.5,-9); add(G.bolt_strain(r),280.3,-7)
HB(281.2,284.9,.6,-9); RI(285.15,3.6,-10,80,2.8)
for i in range(5): add(G.wood_crack(r)*.6,284.2+i*.19,-13+i)
add(G.wood_crack(r),285.15,-1); add(crunch(r),285.15,-2); add(S.boom(r,2.6),285.15,-2); add(G.timber_tear(r,.8),285.2,-8); ST(287.6,1.3,-6); add(S.boom(r,1.5),287.6,-9)
DR(285.2,301.7,-16,41); add(G.timber_tear(r,.8),289.4,-9); SM(289.95,-1); add(G.timber_tear(r,.7),289.97,-4); ST(290,1.9,-6); add(S.boom(r,2.4),289.95,-3)
ST(292.3,1.9,-8); BR(292.25,295.5,-20); HB(296,301.6,.75,-10); add(seg(st(G.bubbles(4,r,18)),298,301.7),298,-22)
WH(301.95,-10,.35,.4); TH(302.3,60,-12); ST(302.3,1.5,-10); POP(305.05,-8); add(seg(G.water_bed(5.3,r),305.1,310.5,.1,.1),305.1,-13); add(slide_down(5,r,600,160),305.3,-26); HB(305.2,310.4,.62,-13)
for i in range(6): add(S.run_step(r),310.55+i*.15,-13,(-1)**i*.5)
BR(310.5,312.9,-19); RO(312.9,315.5,-9); WR(312.9,315.5,-17)
for i in range(7): add(beep(),315.7+i*1.1,-22)
for i in range(38): add(S.click(r),315.6+i*.12,-21)
add(seg(st(G.bubbles(3,r,22)),320.2,323.2),320.2,-16)
for i in range(8): add(S.click(r,1800),323.3+i*.13,-17)
add(S.boom(r,2),324.3,-9); add(flat(4.9),325.4,-25); DR(325,330.3,-16,41); mus(327.2,[293.66,233.08,220],.7,-18,1.4)
RI(330.35,.9,-13); SM(330.9,-6); add(S.twang(r),330.9,-7); add(G.wood_crack(r),333.15,-3); SM(333.15,-3); ST(334.75,1.2,-7); add(S.boom(r,1.5),334.5,-8); SM(336.4,-2); add(G.timber_tear(r,.7),336.42,-6); ST(336.5,1.4,-8); add(S.boom(r,3),338.05,-7); BR(338.05,341.7,-17,1,500); add(G.creak(2.5,r),338.6,-20); mus(338.4,[293.66,349.23,293.66,220],.7,-18,1.5)
# ---- outro
BR(341.75,344.9,-20)
for i in range(9): add(crunch(r)[:ns(.3)],341.9+i*.33,-23,(-1)**i*.4)
WH(345.5,-12,.8); SK(346.4,347.05,-12); bungee(347.05); mus(348.0,[523.25,659.25],.13,-18)
BR(348.65,351.1,-22); add(seg(st(G.bird_chirps(2.5,r,.6)),348.65,351.1),348.65,-26); mus(348.8,[392,440,523.25],.4,-19,1.2); POP(351.15)
WR(354.35,356,-13); FL(354.35,356,-18); add(seg(S.crowd_bed(1.7,r,7,1)+G.applause(1.7,r,14),356,357.6,.03,.05),356,-13); SK(357.6,359.5,-10); WR(357.6,359.5,-14); mus(354.4,[392,493.88,587.33,783.99],.38,-18,.9)
for i in range(13): add(S.clack(r),361.28+i*.09,-9,-.6+i*.1)
WR(363.1,365.5,-14); mus(363.2,[523.25,659.25,783.99,1046.5],.2,-16,.8); add(slide_down(.4,r,1400,300),365.55,-14); SM(365.95,-4); ST(366,.5,-12); POP(367.05); WH(368.7,-13,.25); add(S.clack(r),368.95,-12)
mus(371.6,[523.25,659.25,783.99,659.25,1046.5],.16,-14,.9); add(roar(1.5)*.6,373.3,-24)
v,_sr=read_wav(VOICE); rep={}; v=v[:, :N]; v=np.pad(v,((0,0),(0,max(0,N-v.shape[1])))); env=json.load(open(ENV)); env=(env+[0]*int(DUR*30))[:int(DUR*30)]
out=mix(v,bus,env,report=rep); vp=np.abs(out).max(); acc*=10**(-13.5/20)*vp/np.abs(acc).max(); out=out+acc  # peaks 13.5 dB under the loudest voice peak
m=np.abs(out).max(); out=out*min(1,10**(-1/20)/m); write_wav(OUT,out); print(rep,'peak',m)
