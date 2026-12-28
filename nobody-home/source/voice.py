import numpy as np,ctypes,subprocess,base64,json,os
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
L=ctypes.CDLL('./vox.so');SR=32000;fp=ctypes.POINTER(ctypes.c_float);c=lambda a:np.ascontiguousarray(a,np.float32).ctypes.data_as(fp)
V=dict(a=(760,1180,2550,3500,4600),o=(560,860,2450,3400,4500),u=(330,820,2300,3300,4400),ae=(700,1700,2500,3500,4600),er=(500,1300,1750,3300,4400),e=(520,1850,2550,3500,4600),i=(320,2250,3000,3700,4700),A=(980,1420,2750,3700,4800))
def tr(pts,n):t=np.linspace(0,1,n);p=np.array(pts,float);return np.interp(t,p[:,0],p[:,1])
def voice(dur,f0,amp,vow,seed,asp=.3,rough=.2,sub=0,tract=1,drive=1.6,vib=0,vf=6,bw=(90,110,160,240,320)):
    n=int(dur*SR);t=np.arange(n)/SR;g=np.random.default_rng(seed);k=lambda v:tr(v,n) if isinstance(v,(list,tuple)) else np.full(n,float(v))
    f=k(f0)*(1+vib*np.sin(2*np.pi*vf*t+g.random()*6)*(.6+.4*np.sin(2*np.pi*.9*t+g.random()*6)));w=np.cumsum(g.standard_normal(n))/np.sqrt(n);f*=1+.05*(w-np.linspace(w[0],w[-1],n))
    F=np.stack([tr([(p,V[q][j]) for p,q in vow],n) for j in range(5)])/tract;a=k(amp);sm=np.hanning(int(.018*SR));a=np.convolve(a,sm/sm.sum(),'same');o=np.zeros(n,np.float32);b=np.array(bw,np.float64)
    L.vox(n,ctypes.c_double(SR),seed,c(f),c(a),c(k(asp)),c(k(rough)),c(k(sub)),c(F),c(b),ctypes.c_double(drive),o.ctypes.data_as(fp));return o.astype(float)
def mix(*x):
    n=max(int(a*SR)+len(s) for a,s,_ in x);o=np.zeros(n)
    for a,s,g in x:i=int(a*SR);o[i:i+len(s)]+=s*g
    return o
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def room(x,t=.35,m=.16,seed=3):n=int(t*SR*2.2);g=np.random.default_rng(seed);ir=g.standard_normal(n)*np.exp(-np.arange(n)/(t*SR/4));ir=bp(ir,220,4200);ir/=np.sqrt((ir**2).sum());y=np.r_[x,np.zeros(n)];return y+m*fftconvolve(y,ir)[:len(y)]
def wet(dur,seed,rate=26,lo=180,hi=900):   # bubbles in the throat
    g=np.random.default_rng(seed);n=int(dur*SR);o=np.zeros(n)
    for _ in range(int(rate*dur)):
        i=int(g.random()*(n-2600));l=int(500+g.random()*1800);t=np.arange(l)/SR;f=lo+g.random()*(hi-lo);o[i:i+l]+=np.sin(2*np.pi*(f*t+f*(2+3*g.random())*t*t))*np.exp(-t*SR/l*4.5)*(.3+g.random())
    return o*.5
E=lambda *p:list(p)
def moan(s):
    g=np.random.default_rng(s);f=86+g.random()*42;d=1.7+g.random()*1.1;v=['u','o','a','er','ae'];a=[(0,v[g.integers(3)]),(.35,v[g.integers(1,5)]),(.75,v[g.integers(5)]),(1,'u')]
    x=voice(d,E((0,f*.9),(.25,f*1.35),(.6,f*1.1),(1,f*.72)),E((0,0),(.12,.8),(.5,1),(.8,.6),(1,0)),a,s,asp=.45,rough=E((0,.25),(.5,.55),(1,.75)),sub=.5,tract=1.08,vib=.03,vf=4)
    return room(mix((0,x,1),(.02,voice(d,E((0,f*.5),(.4,f*.66),(1,f*.42)),E((0,0),(.2,.5),(.8,.5),(1,0)),a,s+50,asp=.7,rough=.8,sub=.6,tract=1.25),.55),(0,wet(d,s,14),.10)))
def snarl(s):
    g=np.random.default_rng(s);f=150+g.random()*90;d=.55+g.random()*.5
    x=voice(d,E((0,f),(.2,f*1.9),(.55,f*1.5),(1,f*.8)),E((0,0),(.06,1),(.7,.9),(1,0)),[(0,'er'),(.25,'ae'),(.6,'A'),(1,'er')],s,asp=.35,rough=E((0,.5),(.4,.72),(1,.85)),sub=.7,tract=1.02,drive=3.2)
    return room(mix((0,x,1),(.01,voice(d,E((0,f*.62),(.3,f*.9),(1,f*.5)),E((0,0),(.1,.9),(1,0)),[(0,'o'),(.5,'a'),(1,'o')],s+9,asp=.5,rough=.85,sub=.8,tract=1.22,drive=3),.8),(0,wet(d,s,30,300,1500),.12)))
def scream(s,fem=0):
    g=np.random.default_rng(s);f=(620 if fem else 410)*(1+.25*g.random());d=1.0+g.random()*.8;tk=.86 if fem else .98
    x=voice(d,E((0,f*.62),(.10,f*1.25),(.35,f*1.42),(.7,f*1.25),(.9,f*.95),(1,f*.55)),E((0,0),(.05,1),(.75,1),(.93,.5),(1,0)),[(0,'ae'),(.15,'A'),(.7,'A'),(1,'er')],s,asp=.22,rough=E((0,.12),(.3,.30),(.7,.46),(1,.8)),sub=E((0,0),(.5,.25),(1,.7)),tract=tk,drive=2.3,vib=.05,vf=9+g.random()*6)
    return room(mix((0,x,1),(.012,voice(d,E((0,f*.5),(.3,f*.75),(1,f*.42)),E((0,0),(.1,.6),(.8,.7),(1,0)),[(0,'a'),(.5,'A'),(1,'er')],s+31,asp=.5,rough=.8,sub=.6,tract=tk*1.12,drive=2.6),.38)),.55,.26)
def sob(s,mon=0):   # broken breaths, then a thin whimper that will not hold its pitch
    g=np.random.default_rng(s);t=0;P=[];f=(330+g.random()*70)
    for r in range(2):
        l=.42+g.random()*.15;P.append((t,voice(l,E((0,520),(1,760)),E((0,0),(.5,.55),(.9,.8),(1,0)),[(0,'er'),(1,'ae')],s+t.__hash__()%97,asp=2.4,rough=.35,tract=.87,drive=1.1)*1,.42));t+=l+.03   # gasp in
        for k in range(3+g.integers(3)):
            l=.13+g.random()*.09;q=f*(1.35-.11*k)*(1+.06*g.random());P.append((t,voice(l,E((0,q*1.15),(.3,q),(1,q*.72)),E((0,0),(.15,1),(.6,.7),(1,0)),[(0,'ae'),(1,'er')],s+k*7+r*31,asp=.8,rough=.25,tract=.88,drive=1.5,vib=.03,vf=9),.85-.08*k));t+=l+.045+g.random()*.05
        l=.9+g.random()*.6;P.append((t,voice(l,E((0,f*1.1),(.2,f*1.55),(.5,f*1.3),(.72,f*1.42),(1,f*.85)),E((0,0),(.15,.8),(.45,.9),(.5,.35),(.6,.8),(1,0)),[(0,'e'),(.4,'i'),(.8,'er'),(1,'u')],s+r*13+5,asp=.5,rough=E((0,.1),(.6,.35),(1,.6)),tract=.88,drive=1.4,vib=.055,vf=6.8),.8));t+=l+.12+g.random()*.2
    x=mix(*P);
    if mon:n=len(x);x=x+.35*np.interp(np.arange(n)*.985,np.arange(n),x)
    return room(x,.7,.30)
def bark(s):g=np.random.default_rng(s);f=190+g.random()*80;return room(mix((0,voice(.34,E((0,f*.8),(.25,f*1.7),(1,f*.7)),E((0,0),(.08,1),(.5,.8),(1,0)),[(0,'o'),(.3,'A'),(1,'er')],s,asp=1,rough=.95,sub=.8,tract=1.05,drive=4),1)))
def die(s,fem=0):
    g=np.random.default_rng(s);f=(330 if fem else 185)*(1+.3*g.random());d=.9+g.random()*.6
    return room(mix((0,voice(d,E((0,f*1.5),(.12,f*1.9),(.4,f*1.1),(1,f*.38)),E((0,0),(.04,1),(.35,.8),(.7,.45),(1,0)),[(0,'A'),(.3,'ae'),(.7,'er'),(1,'u')],s,asp=.4,rough=E((0,.3),(.5,.65),(1,1)),sub=E((0,.1),(1,.9)),tract=.88 if fem else 1.06,drive=3),1),(.25,wet(d*.8,s,44,140,700),.42)))
def wheeze(s):g=np.random.default_rng(s);d=2.4;return room(mix((0,voice(d,E((0,70),(.3,95),(.55,60),(1,78)),E((0,0),(.2,.8),(.45,.2),(.6,.9),(1,0)),[(0,'u'),(.3,'er'),(.5,'u'),(.8,'o'),(1,'u')],s,asp=2.6,rough=1,sub=.8,tract=1.12,drive=1.8),1),(0,wet(d,s,38,90,480),.6)),.5,.25)
def screech(s):
    g=np.random.default_rng(s);d=.85;f=760+g.random()*160;ck=[(i*.055+g.random()*.02,np.r_[bp(g.standard_normal(700)*np.exp(-np.arange(700)/90),900,5200),np.zeros(10)],2.4) for i in range(7)]
    return room(mix(*ck,(.34,voice(d,E((0,f*.7),(.15,f*1.5),(.4,f*1.2),(.6,f*1.7),(1,f*.6)),E((0,0),(.05,1),(.8,.8),(1,0)),[(0,'i'),(.3,'A'),(1,'e')],s,asp=.3,rough=.5,sub=.4,tract=.92,drive=3.4,vib=.12,vf=23),.9)),.5,.22)
def muff(s):x=snarl(s);return sosfilt(butter(3,950,'low',fs=SR,output='sos'),x)*1.8+.25*bp(x,300,700)
def roar(s,f=62,tk=1.42,d=2.4):
    v=[(0,'u'),(.18,'a'),(.6,'A'),(1,'o')];e=E((0,0),(.10,.8),(.3,1),(.7,.95),(1,0));P=[(0,voice(d,E((0,f*m*.8),(.25,f*m*1.7),(.6,f*m*1.45),(1,f*m*.6)),e,v,s+i,asp=.4,rough=.68,sub=.7,tract=tk*q,drive=3.6),g_) for i,(m,q,g_) in enumerate(((1,1,1),(1.52,.86,.75),(2.9,.72,.34)))]
    n=int(d*SR);t=np.arange(n)/SR;P.append((0,np.sin(2*np.pi*np.cumsum(np.interp(t/d,[0,.3,1],[34,52,28]))/SR)*np.interp(t/d,[0,.15,.8,1],[0,1,.8,0]),.5));P.append((0,wet(d,s,30,80,420),.3));return room(mix(*P),.9,.35)
def wail(s):
    g=np.random.default_rng(s);d=2.3;f=700;P=[(0,voice(.45,E((0,500),(1,820)),E((0,0),(.8,.8),(1,0)),[(0,'er'),(1,'ae')],s+3,asp=2.6,rough=.3,tract=.86,drive=1.2),.4)]
    for i,(m,a) in enumerate(((1,1),(1.012,.7),(.5,.55),(1.49,.38))):P.append((.42,voice(d,E((0,f*m*.7),(.08,f*m*1.3),(.3,f*m*1.62),(.55,f*m*1.5),(.7,f*m*1.7),(1,f*m*.75)),E((0,0),(.04,1),(.85,1),(1,0)),[(0,'ae'),(.1,'A'),(.8,'A'),(1,'er')],s+i*5,asp=.16,rough=E((0,.10),(.5,.30),(1,.6)),sub=.25,tract=.84,drive=2.2,vib=.05,vf=11),a))
    return room(mix(*P),1.3,.5)
def horde(s):
    g=np.random.default_rng(s);P=[]
    for i in range(16):h=[scream,snarl,moan,scream][i%4];x=h(s*31+i);P.append((g.random()*1.9,x,.2+.35*g.random()))
    x=mix(*P);x=sosfilt(butter(1,2600,'low',fs=SR,output='sos'),x);return room(x,1.6,.8)[:int(4.6*SR)]
def hit(s):   # blade into meat
    g=np.random.default_rng(s);n=int(.32*SR);t=np.arange(n)/SR;x=bp(g.standard_normal(n),120,900)*np.exp(-t*34)*3+np.sin(2*np.pi*np.cumsum(90*np.exp(-t*12)+38)/SR)*np.exp(-t*18)*1.2+bp(g.standard_normal(n),1800,6000)*np.exp(-t*70)*1.2;return mix((0,x,1),(.03,wet(.26,s,90,200,900),.5))
SET=dict(moan=[moan(i) for i in(1,2,3,4,5)],snarl=[snarl(i) for i in(11,12,13,14,15)],scream=[scream(i) for i in(21,22,23)],screamF=[scream(i,1) for i in(31,32,33)],cry=[sob(i) for i in(41,42)],cryB=[sob(i,1) for i in(45,46)],bark=[bark(i) for i in(51,52,53)],die=[die(i) for i in(61,62,63)],dieF=[die(i,1) for i in(66,67)],wheeze=[wheeze(71),wheeze(72)],screech=[screech(76),screech(77)],muff=[muff(81),muff(82)],roarB=[roar(91,74,1.22,1.9),roar(92,82,1.18,1.6)],roarR=[roar(95,50,1.55,2.8),roar(96,56,1.5,2.3)],wail=[wail(101),wail(102)],horde=[horde(3),horde(4)],hit=[hit(1),hit(2),hit(3)])
os.makedirs('vx',exist_ok=True);out={};tot=0
for k,L_ in SET.items():
    out[k]=[]
    for i,x in enumerate(L_):
        x=sosfilt(butter(2,55,'high',fs=SR,output='sos'),x);x=x/np.abs(x).max();x=np.tanh(x*1.5)/np.tanh(1.5)*.92;e=np.where(np.abs(x)>.004)[0][-1];x=x[:min(len(x),e+400)];x[-400:]*=np.linspace(1,0,min(400,len(x)))
        p=f'vx/{k}{i}';subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','24000','-b:a','48k',p+'.mp3'],input=x.astype(np.float32).tobytes(),check=True);b=open(p+'.mp3','rb').read();tot+=len(b);out[k].append(base64.b64encode(b).decode());x.astype(np.float32).tofile(p+'.f32')
open('voice.js','w').write('window.VOXB='+json.dumps(out,separators=(',',':')));print({k:[round(len(np.fromfile(f"vx/{k}{i}.f32",np.float32))/SR,2) for i in range(len(v))] for k,v in SET.items()},tot)
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,ax=plt.subplots(4,4,figsize=(20,11))
for a,k in zip(ax.flat,SET):x=SET[k][0];a.specgram(x+1e-6*np.random.randn(len(x)),1024,SR,noverlap=768,cmap='magma',vmin=-130);a.set_ylim(0,7000);a.set_title(k)
plt.tight_layout();plt.savefig('vox.png',dpi=60)
