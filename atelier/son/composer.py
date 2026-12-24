"""Musique originale de Non nobis, synthétisée note par note. python composer.py [nom]
Chaque boucle est rendue périodique (la queue de réverbération revient au début), puis encodée avec un peu de marge des deux côtés."""
import numpy as np, subprocess, sys, os, json
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100; rng=np.random.default_rng(1119); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','son')
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def hz(n):
    p=N[n[0]]; i=1
    while n[i] in '#b': p+=1 if n[i]=='#' else -1; i+=1
    return 440*2**((p+12*(int(n[i:])+1)-69)/12)
def env(n,a,r,s=1.0,d=0.0):
    e=np.ones(n)*s; A=min(n,int(a*SR)); e[:A]=np.linspace(0,1,A)**1.3
    if d: D=min(n-A,int(d*SR)); e[A:A+D]=np.linspace(1,s,D)
    R=min(n,int(r*SR)); e[n-R:]*=np.linspace(1,0,R)**1.4; return e
def filt(x,f,kind,o=2): return sosfilt(butter(o,np.array(f)/(SR/2),kind,output='sos'),x)
def corde(f,d,br=1.0,vie=1.6):          # corde pincée : partiels légèrement faux qui s'éteignent
    n=int((d+vie)*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for k in range(1,18):
        fk=f*k*(1+.00012*k*k)
        if fk>12000: break
        x+=np.sin(2*np.pi*fk*t+k)*(abs(np.sin(k*np.pi*.19))+.1)/k**(1.15/br)*np.exp(-t*(1.5+.55*k)/vie*1.3)
    x[:60]*=np.linspace(0,1,60); x+=filt(rng.normal(size=n),[1500,6000],'bandpass')*np.exp(-t*160)*.35; return x*env(n,.001,.25)
def flute(f,d,souffle=.05):
    n=int((d+.12)*SR); t=np.arange(n)/SR; vib=1+.0045*np.sin(2*np.pi*4.9*t)*np.clip((t-.28)*3,0,1); ph=2*np.pi*np.cumsum(f*vib)/SR; am=1+.07*np.sin(2*np.pi*4.9*t+.7)*np.clip((t-.28)*3,0,1)
    x=np.sin(ph)+.22*np.sin(2*ph+.4)+.09*np.sin(3*ph)+.03*np.sin(4*ph); b=filt(rng.normal(size=n),[f*.9,min(9000,f*3.2)],'bandpass'); return (x*am+b*souffle*4)*env(n,.07,.14,.86,.25)
def scie(ph,f,lim=5200,p=1.0): 
    x=np.zeros_like(ph)
    for k in range(1,int(min(40,lim/f))+1): x+=np.sin(k*ph)/k**p
    return x
def vielle(f,d):                          # bourdon de vielle à roue
    n=int((d+.3)*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for dt in (-.0016,.0011): x+=scie(2*np.pi*np.cumsum(f*(1+dt+.0006*np.sin(2*np.pi*(.31+dt*30)*t)))/SR,f,3000,1.15)
    return filt(x*(1+.12*np.sin(2*np.pi*2.4*t+.6*np.sin(2*np.pi*.4*t))),1700,'lowpass')*env(n,.35,.35)
VOY={'a':((700,90,1),(1150,110,.55),(2600,170,.22),(3300,220,.12)),'o':((430,70,1),(820,90,.4),(2500,170,.1),(3200,220,.06)),'u':((330,60,1),(720,80,.22),(2300,160,.05),(3100,200,.03))}
def choeur(f,d,v='o',voix=5):
    n=int((d+.5)*SR); t=np.arange(n)/SR; S=np.zeros((n,2)); lim=4200; K=int(min(46,lim/f)); fk=f*np.arange(1,K+1)
    A=sum(g/(1+((fk-c)/b)**2) for c,b,g in VOY[v])/np.arange(1,K+1)**.55+.004
    for i in range(voix):
        dt=(rng.random()-.5)*.011; r=4.6+rng.random()*1.1; q=rng.random()*7; ph=2*np.pi*np.cumsum(f*(1+dt+.0042*np.sin(2*np.pi*r*t+q)*np.clip(t*2,0,1)+.0016*np.sin(2*np.pi*.7*t+q*2)))/SR; x=np.zeros(n)
        for k in range(K): x+=A[k]*np.sin((k+1)*ph+k*q)
        dec=int(rng.random()*.05*SR); x=np.roll(x,dec); x[:dec]=0; p=i/(voix-1) if voix>1 else .5; S[:,0]+=x*np.cos(p*1.2+.18); S[:,1]+=x*np.sin(p*1.2+.18)
    return S*env(n,.22,.5)[:,None]/voix*2.2
def hautbois(f,d,dur=1.0):               # chalemie ou douduk selon la dureté
    n=int((d+.1)*SR); t=np.arange(n)/SR; vib=1+.006*np.sin(2*np.pi*5.3*t)*np.clip((t-.2)*3,0,1); g=np.exp(-t*26)*-.035; ph=2*np.pi*np.cumsum(f*(vib+g))/SR; x=np.zeros(n)
    for k in range(1,int(min(26,7000/f))+1): fk=f*k; a=1/(1+((fk-1050)/380)**2)+dur*.8/(1+((fk-2700)/650)**2)+.12/k; x+=np.sin(k*ph+k*.3)*a
    return x*env(n,.035+.05*(1-dur),.09,.85,.2)
def tambour(f=62,d=.7,cl=.5): n=int(d*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(f*(1+1.5*np.exp(-t*34)))/SR)*np.exp(-t*7/d*.75); return x+filt(rng.normal(size=n),900,'lowpass')*np.exp(-t*55)*cl*1.6
def tak(d=.14): n=int(d*SR); t=np.arange(n)/SR; return filt(rng.normal(size=n),[900,5200],'bandpass')*np.exp(-t*42)*1.5+np.sin(2*np.pi*410*t)*np.exp(-t*60)*.5
def grelots(d=.22): n=int(d*SR); t=np.arange(n)/SR; x=filt(rng.normal(size=n),6500,'highpass')*np.exp(-t*24); return x+sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*30)*.12 for f in (7100,8230,9400))
def cloche(f,d=5):
    n=int(d*SR); t=np.arange(n)/SR; return sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*v) for r,a,v in ((.5,.5,.55),(1,1,.8),(1.19,.55,1.1),(1.5,.4,1.4),(2,.6,1.5),(2.52,.28,2.4),(3.01,.2,3),(4.1,.12,4.5)))*env(n,.002,.6)
class Piste:
    def __init__(s,L): s.L=int(L*SR); s.sec=np.zeros((s.L+8*SR,2)); s.rev=np.zeros((s.L+8*SR,2))
    def pose(s,t,x,g=1.0,pan=.5,rev=.35):
        i=int(t*SR); 
        if x.ndim==1: x=np.stack([x*np.cos(pan*np.pi/2),x*np.sin(pan*np.pi/2)],1)*1.3
        n=min(len(x),len(s.sec)-i); s.sec[i:i+n]+=x[:n]*g; s.rev[i:i+n]+=x[:n]*g*rev
    def fini(s,boucle=True,rt=2.7):
        n=int(rt*SR*1.2); t=np.arange(n)/SR; ir=np.stack([filt(rng.normal(size=n),[180,5200],'bandpass')*np.exp(-t*6.9/rt) for _ in 'gd'],1); ir[:int(.018*SR)]*=.2; ir/=np.sqrt((ir**2).sum(0)); w=np.stack([fftconvolve(s.rev[:,c],ir[:,c])[:len(s.rev)] for c in (0,1)],1); y=s.sec+w*1.05
        for c in (0,1): y[:,c]=filt(y[:,c],34,'highpass')
        if boucle: z=y[:s.L].copy(); q=y[s.L:]; z[:len(q)]+=q[:s.L]; y=z
        else: y=y[:s.L]*np.concatenate([np.ones(s.L-SR//2),np.linspace(1,0,SR//2)])[:,None]
        y/=np.sqrt((y**2).mean())*7.6; return np.tanh(y*1.05)*.93
def melodie(p,txt,t0,b,inst,g,pan=.5,rev=.4,oct_=0,leg=.96):
    t=t0
    for m in txt.replace('|',' ').split():
        n,d=m.split(':'); d=float(d)*b
        if n!='r': x=inst(hz(n)*2**oct_,d*leg); p.pose(t+(t>0)*(rng.random()-.5)*.012,x,g*(.93+.14*rng.random()),pan,rev)
        t+=d
    return t
def ecrire(nom,y,boucle):
    if boucle: a,b=int(.25*SR),int(.4*SR); y=np.concatenate([y[-a:],y,y[:b]])
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k','-joint_stereo','1',f'{OUT}/{nom}.mp3'],stdin=subprocess.PIPE); p.communicate(y.astype(np.float32).tobytes()); print(nom,round(len(y)/SR,2),'s',os.path.getsize(f'{OUT}/{nom}.mp3')//1024,'Ko crête',round(float(abs(y).max()),2),flush=True)

A1='A4:2 G4:1|F4:1 G4:1 A4:1|D4:3|C4:1 D4:1 E4:1|F4:2 E4:1|D4:1 E4:1 C4:1|D4:3|r:3|'
A2='A4:2 B4:1|C5:1 B4:1 A4:1|G4:2 A4:1|F4:1 E4:1 D4:1|E4:2 F4:1|G4:1 F4:.5 E4:.5 C4:1|D4:3|r:3|'
B1='D5:2 C5:1|A4:1 B4:1 C5:1|D5:3|C5:1 B4:1 A4:1|B4:2 G4:1|A4:1 F4:1 G4:1|A4:3|r:3|'
def route():                               # la carte : mode de ré, à trois temps
    b=60/70; mes=3*b; L=40*mes; p=Piste(L); bas='D D D C F C D D D C G D C G D D D A D C G F A A D C G D C G D D'.split(); bas=bas[:8]*1+bas[8:16]+bas[16:24]+bas[24:32]+['D','C','D','G','F','C','D','D']
    for i,r in enumerate(bas):
        t=i*mes; f=hz(r+'2'); 
        if i%2==0: p.pose(t,vielle(hz('D3'),2*mes),.034,.35,.3); p.pose(t,vielle(hz('A2'),2*mes),.03,.62,.3)
        q=hz(r+'3'); A=[q,q*1.5,q*2,q*1.5*2 if r in 'DA' else q*2.5 if r in 'FCG' else q*3,q*2,q*1.5]
        for k,h in enumerate(A): p.pose(t+k*b/2+(rng.random()-.5)*.01,corde(h,b*.4,.9),(.17 if k==0 else .1)*(1 if i%8<7 else .7),.3+.07*k,.4)
        p.pose(t,corde(f,b*2,.7,2.2),.26,.45,.25)
        if i>=8: 
            h=choeur(hz(r+'3'),mes*.98,'o' if i<24 else 'a',4); p.pose(t,h,.075 if i<32 else .055,rev=.7); p.pose(t,choeur(hz(r+'3')*1.5,mes*.98,'u',4),.055,rev=.7)
    s=8*mes; melodie(p,A1,0,b,lambda f,d:corde(f,d,1.2,2.0),.3,.6,.45); melodie(p,A2,s,b,flute,.15,.55,.5); melodie(p,A2,s,b,lambda f,d:corde(f,d,1.1),.12,.7,.45); melodie(p,B1,2*s,b,flute,.17,.5,.5); melodie(p,B1.replace('5','4x').replace('4','3').replace('3x','4'),2*s,b,lambda f,d:choeur(f,d,'a',5),.1,rev=.8); melodie(p,A2,3*s,b,lambda f,d:choeur(f,d,'a',6),.13,rev=.85); melodie(p,A2,3*s,b,flute,.1,.6,.5,1); melodie(p,A1,4*s,b,lambda f,d:corde(f,d,1.0,2.4),.24,.4,.6)
    for i in (0,16,32): p.pose(i*mes,cloche(hz('D4'),6),.05,.5,.8)
    return L,p.fini()
def bataille():                            # le choc : ré hijaz, tambours de guerre
    b=60/124; mes=4*b; L=36*mes; p=Piste(L); O='D2 D2 D2 Eb2 D2 D2 A2 C3 D2 D2 D2 Eb2 F#2 Eb2 D2 A2'.split(); O2='D2 D2 D2 F2 D2 D2 A2 G2 Bb1 Bb1 Bb1 D2 C2 C2 G2 E2'.split()
    for i in range(36):
        t=i*mes; cal=i in (16,17,34,35); seq=O2 if 18<=i<26 else O
        for k in range(8):
            f=hz(seq[(i%2)*8+k]); n=int(b*.62*SR); tt=np.arange(n)/SR; x=filt(scie(2*np.pi*f*2*tt,f*2,2600,1.0)+scie(2*np.pi*f*2.006*tt,f*2,2600,1.0),1500,'lowpass')*env(n,.006,.1,.55,.08); p.pose(t+k*b/2,x,(.085 if k%4==0 else .055)*(.6 if cal else 1),.35 if k%2 else .62,.2)
        for q,v in ((0,1),(1.5,.7),(2,.85),(3,.55),(3.5,.45)) if not cal else ((0,1),(2,.6)): p.pose(t+q*b,tambour(58,.8),.62*v,.5,.22)
        for q in (1,2.5,3) if not cal else (): p.pose(t+q*b,tak(),.16,.68,.3)
        if i>=4 and not cal:
            for k in range(8): p.pose(t+k*b/2,grelots(),.055 if k%2 else .03,.28,.25)
        if i%4==3: [p.pose(t+(3+k/4)*b,tambour(92,.3,.8),.2+.07*k,.4+.05*k,.25) for k in range(4)]
        if 18<=i<26: r={0:'D3',1:'Bb2',2:'C3',3:'D3'}[(i-18)%4]; p.pose(t,choeur(hz(r),mes*.96,'a',5),.13,rev=.6); p.pose(t,choeur(hz(r)*1.5,mes*.96,'a',5),.1,rev=.6)
        elif i%2==0 and i>=8: p.pose(t,choeur(hz('D3'),mes*1.9,'o',4),.07,rev=.6)
    M1='D4:1.5 Eb4:.5 F#4:1 G4:1|A4:2 G4:.5 F#4:.5 Eb4:1|F#4:1.5 Eb4:.5 D4:2|r:4|D4:1.5 Eb4:.5 F#4:1 G4:1|A4:1 Bb4:1 A4:1 G4:1|F#4:1 Eb4:1 D4:2|r:4|'; M2='A4:1 A4:.5 Bb4:.5 C5:1 Bb4:1|A4:2 G4:1 F#4:1|G4:1.5 A4:.5 Bb4:1 A4:1|G4:1 F#4:1 Eb4:2|'
    ch=lambda f,d:hautbois(f,d,1.0); melodie(p,M1,4*mes,b,ch,.085,.4,.35); melodie(p,M2,12*mes,b,ch,.085,.58,.35); melodie(p,'D4:2 F4:2|D4:2 Bb3:2|E4:2 G4:2|F4:2 D4:2|A4:2 F4:2|D4:2 F4:2|G4:2 E4:2|D4:4|',18*mes,b,lambda f,d:choeur(f,d,'a',6),.16,rev=.7); melodie(p,M1,26*mes,b,ch,.09,.42,.35); melodie(p,M1,26*mes,b,flute,.05,.6,.4,1)
    return L,p.fini(rt=1.9)
def cornes():                              # les grandes batailles : soif, poussière, attente
    b=60/80; mes=4*b; L=28*mes; p=Piste(L); fd='D D Eb D G D Eb D D C D Eb G F# Eb D D D Bb C D Eb D D D Eb D D'.split()
    for i in range(28):
        t=i*mes; r=fd[i]; f=hz(r+'2'); p.pose(t,vielle(hz('D2'),mes),.05,.5,.35); p.pose(t,choeur(f if f>70 else f*2,mes*.98,'u',6),.15,rev=.8); p.pose(t,choeur(hz(r+'3')*(1.5 if r not in('Eb','F#') else 1.335),mes*.98,'o',4),.055,rev=.8)
        for q,v in ((0,1),(.5,.35),(2,.7)) if i<8 or i>=24 else ((0,1),(.5,.4),(1.5,.6),(2,.8),(3,.5),(3.5,.6)): p.pose(t+q*b,tambour(50,1.1),.72*v,.5,.35)
        if 12<=i<24: [p.pose(t+q*b,tak(),.12*v,.7,.4) for q,v in ((1,1),(2.5,.7),(3,.9))]
        if i%8==0: p.pose(t,cloche(hz('D3'),7),.09,.5,.8)
    dk=lambda f,d:hautbois(f,d,.25); M='r:1 A3:2 Bb3:.5 A3:.5|G3:1.5 F#3:.5 Eb3:1 D3:1|r:1 D3:1 Eb3:1 F#3:1|G3:2.5 F#3:.5 Eb3:1|F#3:4|r:4|'
    melodie(p,M,2*mes,b,dk,.14,.45,.75,1); melodie(p,'D4:2 C4:1 Bb3:1|A3:3 G3:1|Bb3:1.5 A3:.5 G3:1 F#3:1|G3:4|A3:2 Bb3:1 C4:1|D4:3 Eb4:1|D4:1 C4:1 Bb3:1 A3:1|A3:4|',10*mes,b,dk,.14,.55,.75,1); melodie(p,'D3:2 F3:2|G3:2 F#3:2|D3:4|Bb2:2 D3:2|C3:2 E3:2|D3:4|',18*mes,b,lambda f,d:choeur(f,d,'a',7),.2,rev=.85,oct_=1); 
    return L,p.fini(rt=3.6)
def proces():                              # les cellules : un plain-chant à voix basse, une cloche, un cœur qui bat
    b=60/56; mes=4*b; L=24*mes; p=Piste(L); fd='D D Bb C D D F C D Bb G A D D Bb C G G A A Bb C D D'.split(); vc=lambda f,d:choeur(f,d,'o',5); dk=lambda f,d:hautbois(f,d,.1)
    for i in range(24):
        t=i*mes; r=fd[i]; f=hz(r+'2'); f=f if f>70 else f*2; p.pose(t,choeur(f,mes*.98,'u',6),.17,rev=.85); p.pose(t,choeur(f*1.5,mes*.98,'u',4),.07,rev=.85)
        if i%2==0: p.pose(t,vielle(hz('D2'),mes*2),.03,.5,.4)
        for q,v in ((0,1),(.42,.55)): p.pose(t+q*b,tambour(48,.8,.15),.34*v,.5,.3)
        if i%4==0: p.pose(t+2*b,cloche(hz('D3'),7),.085,.35,.85)
        if 8<=i<16 or i>=20: [p.pose(t+q*b,corde(hz(n),.5),.055,.62,.55) for q,n in ((1,{'D':'A3','Bb':'F3','C':'G3','F':'C4','G':'Bb3','A':'E3'}[r]),(2,{'D':'D4','Bb':'Bb3','C':'E4','F':'A3','G':'D4','A':'C#4'}[r]),(3,{'D':'F4','Bb':'D4','C':'G3','F':'F4','G':'G3','A':'A3'}[r]))]
    M='D3:2 E3:1 F3:1|E3:2 D3:2|F3:1.5 G3:.5 F3:2|E3:4|D3:2 F3:1 G3:1|A3:3 G3:1|A3:1.5 G3:.5 F3:2|G3:2 E3:2|'; N='F3:2 E3:1 D3:1|D3:4|G3:2 F3:1 E3:1|C#3:4|D3:2 E3:1 F3:1|A3:2 F3:2|F3:1 E3:1 D3:1 F3:1|E3:4|'
    melodie(p,M,0,b,vc,.13,.42,.9); melodie(p,N,8*mes,b,vc,.12,.42,.9); melodie(p,'r:4|r:4|A4:2 Bb4:1 A4:1|G4:2 E4:2|D4:1 E4:1 F4:2|A4:3 F4:1|G4:1.5 F4:.5 E4:1 D4:1|E4:4|',8*mes,b,dk,.07,.62,.9)
    melodie(p,'Bb3:2 A3:1 G3:1|D4:3 C4:1|C#4:2 A3:2|E3:4|F3:2 G3:1 F3:1|G3:1 F3:1 E3:2|D3:4|r:4|',16*mes,b,vc,.13,.45,.9); return L,p.fini(rt=4.2)
def ressac(p,L,g=.05):                    # la mer contre les murs : un souffle qui va et vient
    x=filt(rng.normal(size=int(L*SR)),[120,1500],'bandpass'); tt=np.arange(len(x))/SR; n=max(1,round(L/9.2)); p.pose(0,x*(.18+.82*np.clip(np.sin(2*np.pi*n*tt/L),0,1)**1.6),g,.42,.3); x=np.roll(x,SR*3); p.pose(0,x*(.12+.88*np.clip(np.sin(2*np.pi*n*tt/L+2.4),0,1)**1.8),g*.7,.7,.3)
def acre():                                # le siècle d'Acre : un luth sur les quais, à six temps, et le chœur de ceux qui ne rentreront pas
    b=60/158; mes=6*b; L=48*mes; p=Piste(L); oud=lambda f,d:corde(f,d,1.15,1.5); dk=lambda f,d:hautbois(f,d,.3); vc=lambda f,d:choeur(f,d,'o',6)
    A=('G','G','F','G','G','Bb','D','G'); B=('Bb','F','Bb','D','G','D','Eb','D'); C=('G','G','C','D','Eb','C','D','G'); fd=A+A+B+A+C+A; Q={'G':('D4','G4','Bb3'),'F':('C4','F4','A3'),'Bb':('F3','Bb3','D4'),'D':('A3','D4','F#4'),'Eb':('Bb3','Eb4','G3'),'C':('G3','C4','Eb4')}
    ressac(p,L)
    for i,r in enumerate(fd):
        t=i*mes; f=hz(r+'2'); f=f if f>70 else f*2; C_=32<=i<40; a,h,m=(hz(x) for x in Q[r]); v=.55 if C_ else .8 if i<8 or i>=40 else 1
        for k,(x,g) in enumerate(((f,.24),(a,.09),(h,.1),(m,.12),(a,.08),(h,.09))):
            if C_ and k not in(0,3): continue
            p.pose(t+k*b+rng.random()*.012,corde(x,b*.6,.95,1.3),g*v,.34+.05*k,.4)
        if i%2==0: p.pose(t,vielle(hz('G2'),2*mes),.026,.4,.35)
        if 8<=i<16 or 24<=i<32: p.pose(t,choeur(f,mes*.98,'u',5),.11,rev=.75); p.pose(t,choeur(f*1.5 if r!='Eb' else f*1.335,mes*.98,'u',4),.05,rev=.75)
        if 16<=i<32:
            for q,g in ((0,.5),(3,.34),(5,.2)): p.pose(t+q*b,tambour(66,.6,.35),g,.5,.25)
            for q in (2,4): p.pose(t+q*b,tak(),.07,.68,.35)
            [p.pose(t+q*b,grelots(),.02 if q%3 else .035,.26,.3) for q in range(6)]
        if C_ and i%2==0: p.pose(t,cloche(hz('G3'),7),.07,.4,.85); p.pose(t,tambour(48,1.1),.45,.5,.4)
    MA='G4:2 A4:1 Bb4:2 A4:1|G4:2 F4:1 D4:3|F4:2 G4:1 A4:2 F4:1|G4:5 F4:1|G4:2 A4:1 Bb4:2 C5:1|D5:3 C5:2 Bb4:1|A4:2 Bb4:1 A4:1 G4:1 F#4:1|G4:6|'; MB='D5:3 Eb5:2 D5:1|C5:2 Bb4:1 A4:3|Bb4:2 C5:1 D5:2 Bb4:1|A4:5 Bb4:1|G4:2 A4:1 Bb4:2 G4:1|F#4:2 G4:1 A4:3|G4:2 F#4:1 Eb4:2 F#4:1|D4:6|'; MC='G3:6|Bb3:4 A3:2|C4:6|D4:5 Eb4:1|Eb4:4 D4:2|C4:3 Bb3:3|A3:4 F#3:2|G3:6|'
    s=8*mes; melodie(p,MA,0,b,oud,.27,.6,.45); melodie(p,MA,s,b,flute,.16,.56,.5); melodie(p,MA,s,b,oud,.1,.7,.4); melodie(p,MB,2*s,b,dk,.15,.45,.6); melodie(p,MB,2*s,b,oud,.12,.66,.4); melodie(p,MA,3*s,b,flute,.13,.6,.5,1); melodie(p,MA,3*s,b,vc,.12,rev=.8); melodie(p,MA,3*s,b,oud,.16,.7,.4)
    melodie(p,MC,4*s,b,lambda f,d:choeur(f,d,'a',7),.2,rev=.9); melodie(p,MC,4*s,b,lambda f,d:choeur(f,d,'o',5),.09,rev=.9,oct_=-1); melodie(p,'r:6|r:6|G4:3 F4:3|D4:6|r:6|G4:3 Eb4:3|D4:4 C4:2|D4:6|',4*s,b,dk,.07,.62,.85); melodie(p,MA,5*s,b,oud,.22,.45,.6)
    return L,p.fini(rt=3.2)
def christ():                              # le Portugal et la mer : « Como poden per sas culpas », cantiga 166 d'Alphonse X, XIIIe siècle, arrangée ici
    b=60/200; mes=6*b; L=64*mes; p=Piste(L); oud=lambda f,d:corde(f,d,1.2,1.5); ch=lambda f,d:hautbois(f,d,.75)
    R=lambda fin:'F4:1 E4:1 D4:1 F4:2 G4:1|A4:2 A4:2 A4:1 A4:1|C5:1 B4:1 C5:1 D5:2 C5:.5 B4:.5|A4:2 A4:2 A4:1 G4:1|F4:1 E4:1 D4:1 F4:2 G4:1|A4:2 A4:2 A4:1 G4:1|F4:1 E4:1 D4:1 E4:1 D4:1 C4:1|D4:2 D4:2 '+fin+'|'
    S='C5:1 B4:1 G4:1 A4:2 B4:1|C5:2 C5:2 C5:1 D5:1|C5:1 B4:1 G4:1 A4:2 B4:1|G4:2 G4:2 '; S=S+'C5:1 C5:1|'+S+'A4:1 G4:1|'; rf,st=('D','D','C','D','D','D','C','D'),('C','G','C','G','C','G','C','G'); fd=rf+(rf+st+rf)*2+rf; Q={'D':('A3','D4','A3'),'C':('G3','C4','E4'),'G':('D4','G3','B3')}
    ressac(p,L,.06)
    for i,r in enumerate(fd):
        t=i*mes; f=hz(r+'2'); f=f if f>70 else f*2; plein=8<=i<56; a,h,m=(hz(x) for x in Q[r]); chn=i>=56
        for q,x,g in ((0,f,.24),(2,h,.09),(3,a,.13),(5,h,.09)): p.pose(t+q*b,corde(x,b*.7,.95,1.2),g*(1 if plein else .75),.36+.05*q,.35)
        if i%2==0: p.pose(t,vielle(hz('D3'),2*mes),.03,.35,.3); p.pose(t,vielle(hz('A2'),2*mes),.026,.62,.3)
        if plein and i>=16:
            for q,g in ((0,.52),(2,.2),(3,.38),(5,.22)): p.pose(t+q*b,tambour(70,.5,.4),g*(1 if i>=32 else .7),.5,.22)
            p.pose(t+3*b,tak(),.1,.68,.3)
        if 32<=i<56: [p.pose(t+q*b,grelots(),.035 if q%3==0 else .02,.28,.3) for q in range(6)]
        if 24<=i<32 or i>=48: p.pose(t,choeur(f,mes*.98,'o',5),.1,rev=.75); p.pose(t,choeur(f*1.5,mes*.98,'u',4),.06,rev=.75)
    s=8*mes; J='F4:1 F4:1'; melodie(p,R(J),0,b,oud,.28,.58,.45); melodie(p,R('C5:1 C5:1'),s,b,oud,.18,.66,.4); melodie(p,R('C5:1 C5:1'),s,b,flute,.13,.45,.5); melodie(p,S,2*s,b,ch,.085,.42,.45); melodie(p,S,2*s,b,oud,.12,.66,.4); melodie(p,R(J),3*s,b,lambda f,d:choeur(f,d,'a',7),.17,rev=.7); melodie(p,R(J),3*s,b,flute,.09,.6,.5,1)
    melodie(p,R('C5:1 C5:1'),4*s,b,ch,.095,.42,.4); melodie(p,R('C5:1 C5:1'),4*s,b,flute,.09,.6,.4,1); melodie(p,S,5*s,b,flute,.15,.55,.45); melodie(p,S,5*s,b,oud,.16,.4,.4); melodie(p,R(J),6*s,b,lambda f,d:choeur(f,d,'a',7),.17,rev=.7); melodie(p,R(J),6*s,b,ch,.075,.4,.4); melodie(p,R('r:2'),7*s,b,lambda f,d:choeur(f,d,'o',5),.14,rev=.85); melodie(p,R('r:2'),7*s,b,oud,.12,.6,.5)
    for i in (0,32,56): p.pose(i*mes,cloche(hz('D4'),6),.05,.5,.8)
    return L,p.fini(rt=2.4)
def victoire():
    L=7.5; p=Piste(L); t=0
    for n,d in (('D4',.32),('F4',.32),('G4',.32),('A4',1.0),('G4',.3),('A4',.3),('D5',2.6)): p.pose(t,choeur(hz(n),d,'a',6),.26,rev=.8); p.pose(t,hautbois(hz(n),d,.9),.07,.4,.5); t+=d
    for q in (.96,2.56): p.pose(q,tambour(60,1),.6); p.pose(q,cloche(hz('D4'),5),.16,.5,.8)
    p.pose(2.56,choeur(hz('D3'),2.6,'a',6),.2,rev=.8); p.pose(2.56,choeur(hz('A3'),2.6,'a',6),.18,rev=.8); return L,p.fini(False)
def defaite():
    L=7.5; p=Piste(L); t=0
    for n,d in (('A3',1.0),('G3',.5),('F3',.5),('E3',1.0),('D3',2.6)): p.pose(t,choeur(hz(n),d,'u',7),.36,rev=.9); p.pose(t,choeur(hz(n)/2,d,'o',4),.16,rev=.9); t+=d
    for q in (0,1.0,2.0,3.0): p.pose(q,tambour(46,1.2),.6)
    p.pose(3.0,cloche(hz('D3'),5),.2,.5,.9); return L,p.fini(False)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); T={'route':route,'bataille':bataille,'cornes':cornes,'proces':proces,'acre':acre,'christ':christ,'victoire':victoire,'defaite':defaite}; f=f'{OUT}/son.json'; J=json.load(open(f)) if os.path.exists(f) else {}
    for n in sys.argv[1:] or T: L,y=T[n](); bo=n in('route','bataille','cornes','proces','acre','christ'); ecrire(n,y,bo); J[n]=round(L,5) if bo else 0
    json.dump(J,open(f,'w'))
