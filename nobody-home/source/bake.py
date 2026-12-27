import numpy as np, cv2, cairocffi as cairo, os, math
os.makedirs('tex',exist_ok=True); rng=np.random.default_rng(7)
def sn(n,b=1.6,ax=1,ay=1,lo=0,m=None):      # tileable spectral noise, 0..1. ax/ay >1 stretches along that axis
    m=m or n; fx=np.fft.rfftfreq(n)*n*ax; fy=(np.fft.fftfreq(m)*m)[:,None]*ay
    f=np.hypot(fx,fy); f[0,0]=1; a=f**-b; a[f<lo]=0; a[0,0]=0
    z=np.fft.irfft2(np.fft.rfft2(rng.standard_normal((m,n)))*a,s=(m,n)); z=(z-z.mean())/z.std(); return z.astype(np.float32)
u=lambda z,c=0,w=1:np.clip((z-c)/w*.5+.5,0,1)
def warp(img,dx,dy):
    h,w=img.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);return cv2.remap(img,((x+dx)%w).astype(np.float32),((y+dy)%h).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def col(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def mix(a,b,t):t=t[...,None] if t.ndim==2 else t;return a*(1-t)+b*t
def flat(n,h,m=None):return np.ones((m or n,n,3),np.float32)*col(h)
def save(name,a,q=80):cv2.imwrite(f'tex/{name}.webp',(np.clip(a,0,1)[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def nrm(name,h,k,q=70):                      # height in pixels -> normal map
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k
    l=np.sqrt(gx*gx+gy*gy+1); save(name+'_n',np.dstack([-gx/l*.5+.5,gy/l*.5+.5,1/l*.5+.5]),q)
def cav(h,s=6):b=cv2.GaussianBlur(np.pad(h,s*3,mode='wrap'),(0,0),s)[s*3:-s*3,s*3:-s*3];return h-b
def cairo_mask(n,fn,m=None):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,n,m or n);c=cairo.Context(s);c.set_source_rgba(1,1,1,1);fn(c);return np.frombuffer(s.get_data(),np.uint8).reshape(m or n,n,4)[...,3].astype(np.float32)/255
def cracks(n,cells,w=.012):                  # voronoi edges, tileable
    p=rng.random((cells,2))*n;y,x=np.mgrid[0:n,0:n].astype(np.float32);dx=sn(n,1.7)*n*.012;dy=sn(n,1.7)*n*.012;x=x+dx;y=y+dy
    a=np.full((n,n),1e9,np.float32);b=a.copy()
    for px,py in p:
        ex=np.abs((x-px+n/2)%n-n/2);ey=np.abs((y-py+n/2)%n-n/2);d=np.hypot(ex,ey);b=np.minimum(b,np.maximum(a,d));a=np.minimum(a,d)
    return np.clip(1-(b-a)/(n*w),0,1)
def woodgrain(n,m=None,rings=26):            # grain runs down the y axis
    m=m or n;w=sn(n,2.0,1.4,7,m=m)*.9+sn(n,1.5,1,14,m=m)*.25;g=.5+.5*np.sin(w*rings*.5);f=u(sn(n,.75,1,26,m=m),0,2.2);return g,f
# floorboards, 2 m
n=1024;B=13;x=np.arange(n)/n*B;bi=x.astype(int);fx=x-bi;g,f=woodgrain(n)
A=np.zeros((n,n,3),np.float32);hh=np.zeros((n,n),np.float32)
for b in range(B):
    s=slice(int(np.searchsorted(x,b)),int(np.searchsorted(x,b+1)));off=int(rng.integers(n));gg=np.roll(g,(off,int(rng.integers(n))),(0,1))[:,s];ff=np.roll(f,(off,33*b),(0,1))[:,s]
    j=int(rng.integers(n));yy=(np.arange(n)-j)%n;L=int(n*(.45+rng.random()*.2))
    for a0,a1 in((0,L),(L,n)):
        r=(yy>=a0)&(yy<a1);base=mix(col('#4a3221'),col('#6e4d33'),np.array([[rng.random()]]))[0,0]*(.8+rng.random()*.35)
        q=np.ones((r.sum(),gg.shape[1],3),np.float32)*base;q*=(.72+.38*ff[r])[...,None]*(.86+.2*gg[r])[...,None];A[r,s]=q
        e=np.minimum(yy[r]-a0,a1-1-yy[r]);hh[r,s]=(np.clip(e/5,0,1)[:,None]**.5)*3+ff[r]*.9+gg[r]*.4+rng.random()*1.2
        for q0 in(a0+14,a1-14):
            for t in(.25,.75):
                X=int((b+t)/B*n);Y=(j+q0)%n;cv2.circle(A,(X,Y),3,(.05,.045,.04),-1,cv2.LINE_AA);cv2.circle(hh,(X,Y),3,.6,-1)
edge=np.minimum(fx,1-fx)*n/B;gap=np.clip(edge/4.5,0,1)**.5;hh*=gap[None];A*=(.22+.78*np.clip(edge/3.2,0,1))[None,:,None]
wear=u(sn(n,1.9),.6,1.1);A=mix(A,A*1.0+col('#8a7a68')*.12,wear);dirt=u(sn(n,1.7),.5,1.2);A*=(1-.45*dirt)[...,None];A=mix(A,flat(n,'#7d7468')*.8,u(sn(n,1.2),1.2,.9)*.35)
save('boards',A);nrm('boards',hh,1.1)
# wallpaper: ogee damask, 2 m, 4x3 repeats
def motif(c):
    U=n/4;V=n/3
    for i in range(-1,5):
        for j in range(-1,8):
            c.save();c.translate((i+.5+(j%2)*.5)*U,(j*.5)*V);c.scale(U/200,V/280)
            for s in(1,-1):
                c.save();c.scale(s,1)
                def leaf(x0,y0,x1,y1,b):
                    mx,my=(x0+x1)/2,(y0+y1)/2;dx,dy=x1-x0,y1-y0;c.move_to(x0,y0);c.curve_to(mx-dy*b,my+dx*b,x1-dy*b*.6,y1+dx*b*.6,x1,y1);c.curve_to(mx+dy*b*.35,my-dx*b*.35,x0+dy*b*.3,y0-dx*b*.3,x0,y0);c.fill()
                leaf(0,48,0,-86,.28)
                for k,(a,b_,d,e,w) in enumerate([(3,40,52,10,.42),(3,22,60,-28,.42),(3,2,48,-58,.42),(3,-20,30,-78,.4),(3,52,38,46,.5),(3,60,24,74,.5)]):leaf(a,b_,d,e,w)
                c.set_line_width(3.2);c.move_to(0,92);c.curve_to(70,72,96,30,80,-8);c.curve_to(70,-34,58,-20,66,-6);c.stroke()
                c.move_to(0,-96);c.curve_to(30,-118,62,-110,60,-92);c.curve_to(56,-80,42,-86,48,-95);c.stroke();leaf(70,60,96,92,.4);leaf(58,70,70,108,.4);c.arc(0,104,7,0,7);c.fill();c.arc(20,92,4,0,7);c.fill()
                c.restore()
            c.restore()
m=cairo_mask(n,motif);weave=(np.sin(np.arange(n)*np.pi*.5)[:,None]*.5+np.sin(np.arange(n)*np.pi*.5)[None]*.5).astype(np.float32)
sd=[sn(n,2.1) for _ in range(5)];fine=sn(n,.7);seam=np.zeros((n,n),np.float32);n13=sn(n,1.3);n9=sn(n,.9)
for k in(0,n//2):seam[:,k:k+2]=1
xx=np.minimum(np.arange(n),n-1-np.arange(n))/n;win=(np.clip(xx/.2,0,1)**2*(3-2*np.clip(xx/.2,0,1)))[None].astype(np.float32)
dr=u(sn(n,1.5,3,.17),1.0,.9);plaster=flat(n,'#8d8373')*(.8+.2*u(fine,0,2))[...,None];cr=cracks(n,16,.004)
for v in(0,1):
    W_=win*(1-v);tear=u((sd[0]+.22*n13+.6)*W_,2.0,.09);drip=dr*W_
    hp=m*1.2+weave*.12+fine*.12-seam*1.2;hp=hp*(1-tear)+(-2.6+sn(n,1.4)*.35-cr*1.6)*tear;lift=np.clip(cv2.GaussianBlur(tear,(0,0),5)-tear,0,1);hp+=lift*5
    if v:hp=cv2.GaussianBlur(m,(0,0),.7)*1.2-seam*1.2
    nrm('paper'+('2' if v else ''),hp,.75)
    for nm,bg,ink in[('green','#39483f','#66735d'),('red','#4a1a20','#7c3b36'),('nurse','#565a6b','#8b8678')]:
        a=mix(flat(n,bg),flat(n,ink),m*.85*(.75+.25*u(sd[3],-1,1.4)));a*=(.88+.12*u(fine,0,2))[...,None];a*=(1-.5*u(sd[1],.7,1.1)*win)[...,None];a=mix(a,flat(n,'#3a2c18')*.7,drip*.5);a=mix(a,flat(n,'#0d0c09'),u((sd[2]+.35*n9)*W_,1.4,.7)*.6);a*=(1-.4*seam)[...,None];a=mix(a,plaster*(1-.7*cr)[...,None],tear);a*=(1-.35*cv2.GaussianBlur(tear,(0,0),9)*(1-tear))[...,None];save(nm+('2' if v else ''),a)
# oak panelling 2 m x 1.05 m
N,Mh=1024,512;g,f=woodgrain(N,Mh);a=flat(N,'#38241a',Mh)*(.72+.42*f)[...,None]*(.88+.18*g)[...,None];h=f*.8+g*.3;y,x=np.mgrid[0:Mh,0:N].astype(np.float32)
for k in range(3):
    cx=(k+.5)*N/3;d=np.minimum(N/6-34-np.abs(x-cx),np.minimum(y-52,Mh-62-y));p=np.where(d<0,8,np.where(d<9,8-d*.9,np.where(d<16,0+np.sin((d-9)/7*np.pi)*3,np.clip((d-16)/26,0,1)*7)));h=np.where(np.abs(x-cx)<=N/6,p+f*.8+g*.3,h);a*=np.where(np.abs(x-cx)<=N/6,1-.45*np.exp(-((d-8)/6)**2),1)[...,None]
a*=(1-.45*u(sn(N,1.6,m=Mh),.4,1.3))[...,None];a=mix(a,col('#6d5038')*np.ones_like(a),np.clip(cav(h,8)*.05,0,.35));save('panel',a);nrm('panel',h,.6)
# furniture wood
n=512;g,f=woodgrain(n,rings=20);a=flat(n,'#40281b')*(.65+.5*f)[...,None]*(.85+.25*g)[...,None]*(1-.35*u(sn(n,1.6),.5,1.2))[...,None];save('wood',a);nrm('wood',f*1.1+g*.4-u(sn(n,1,1,30),2.2,.4)*2,.8)
# plaster ceiling
n=1024;c1=cracks(n,9,.0035)*u(sn(n,1.8),.1,.6);c2=cracks(n,40,.003)*u(sn(n,1.8),.8,.6);cr=np.maximum(c1,c2);st=sn(n,2.3);ring=np.exp(-((st-1)/.09)**2)+np.exp(-((st-1.6)/.07)**2)
a=flat(n,'#77705f')*(.86+.14*u(sn(n,1),0,2))[...,None];a=mix(a,flat(n,'#574327'),np.clip(u(st,1.2,.5)*.55+ring*.5,0,.8));a*=(1-.75*cr)[...,None];a*=(1-.4*u(sn(n,1.7),.8,1))[...,None];save('ceil',a);nrm('ceil',sn(n,1.4)*.5+sn(n,.8)*.25-cr*5,.9)
# rug runner
def rug(c):
    pass
y,x=np.mgrid[0:n,0:n].astype(np.float32)/n;ex=np.minimum(x,1-x)
pat=np.zeros((n,n),int)
pat[:]=0;d=np.abs(((y*2)%1)-.5)*2+np.abs(x-.5)*3.1
pat[d<1.05]=1;pat[d<.92]=2;pat[(d<.62)]=3;pat[d<.5]=1;pat[d<.26]=4;pat[d<.13]=3
fl=(np.sin(x*2*np.pi*11)*np.sin(y*2*np.pi*12)>.72);pat[fl&(d>1.12)]=3;fl2=np.cos((x-.5)*70)*np.cos(y*2*np.pi*14);pat[(fl2>.8)&(d<.88)&(d>.66)]=4
b=ex<.15;pat[b]=5;bw=(np.sin(y*2*np.pi*10+np.sin((ex-.075)*80)*1.2)*.5+.5>.62)&(np.abs(ex-.075)<.032);pat[b&bw]=3;pat[(np.abs(ex-.15)<.006)|(np.abs(ex-.132)<.003)|(np.abs(ex-.022)<.005)]=4;pat[ex<.014]=2
C=np.array([col(q) for q in['#541a1c','#8a6a3c','#1c2338','#7d3a30','#a58a5c','#241a2c']]);a=C[pat];a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.8)
kn=np.abs(np.sin(np.arange(n)*np.pi/3))[:,None]*np.abs(np.sin(np.arange(n)*np.pi/3+.6))[None];kn=kn.astype(np.float32);worn=u(sn(n,1.7,.7,1),.6,.8);a*=(.72+.4*kn)[...,None]*(.85+.2*u(sn(n,.6),0,2))[...,None];a=mix(a,flat(n,'#5d5142')*(.7+.4*kn)[...,None],worn*.6);a*=(1-.5*u(sn(n,1.8),.7,1))[...,None];save('rug',a);nrm('rug',kn*2+sn(n,1.6)*.8,.6)
# kitchen tile floor / wall
n=512;y,x=np.mgrid[0:n,0:n];T=n//4;ix,iy=x//T,y//T;ed=np.minimum(np.minimum(x%T,T-1-x%T),np.minimum(y%T,T-1-y%T)).astype(np.float32);chk=((ix+iy)%2)[...,None];tone=rng.random((4,4))[iy,ix].astype(np.float32)
a=np.where(chk,col('#8b8571'),col('#23262a')).astype(np.float32)*(.8+.25*tone)[...,None]*(.85+.15*u(sn(n,1.2),0,2))[...,None];a=np.where(ed[...,None]<2,col('#1a1712'),a);a*=(1-.55*u(sn(n,1.6),.3,1.2))[...,None];cr=cracks(n,14,.005)*u(sn(n,1.8),.9,.4);a*=(1-.7*cr)[...,None];save('tile',a.astype(np.float32));nrm('tile',np.clip(ed/3,0,1)*3+tone*1.2-cr*3+sn(n,1.6)*.3,.7)
ty=T//2;row=y//ty;xs=(x+(row%2)*(T//2))%n;ed=np.minimum(np.minimum(xs%T,T-1-xs%T),np.minimum(y%ty,ty-1-y%ty)).astype(np.float32);a=flat(n,'#8a8c7c')*(.78+.22*rng.random((8,8))[row%8,xs//T])[...,None];a=np.where(ed[...,None]<2,col('#2c281f'),a);a*=(1-.6*u(sn(n,1.6,1.6,.7),.4,1))[...,None];a=mix(a,flat(n,'#4b3a1e'),u(sn(n,1.5,2.4,.5),1.1,.7)*.55);save('ktile',a.astype(np.float32));nrm('ktile',np.clip(ed/4,0,1)*3+sn(n,1.8)*.5,.7)
# brick, flagstone
n=1024
def blocks(rows,cols,joint,rj):
    y,x=np.mgrid[0:n,0:n].astype(np.float32);x=x+sn(n,1.9)*rj;y=y+sn(n,1.9)*rj;bh=n/rows;bw=n/cols;r=np.floor(y/bh).astype(int);xs=x+(r%2)*bw/2;c=np.floor(xs/bw).astype(int);e=np.minimum(np.minimum(xs-c*bw,(c+1)*bw-xs),np.minimum(y-r*bh,(r+1)*bh-y));return e-joint,rng.random((rows,cols))[r%rows,c%cols].astype(np.float32),rng.random((rows,cols))[r%rows,c%cols].astype(np.float32)
e,t1,t2=blocks(26,8,3.5,2.5);r=sn(n,1.1);s=np.clip(e/6,0,1);a=mix(flat(n,'#4a2a22'),flat(n,'#6d4334'),t1)*(.7+.4*t2)[...,None]*(.8+.25*u(r,0,2))[...,None];a=mix(flat(n,'#4b463e')*(.7+.3*u(r,0,2))[...,None],a,np.clip(e/2.5,0,1));a=mix(a,flat(n,'#8a867a'),u(sn(n,1.6),1.3,.7)*.4);a*=(1-.55*u(sn(n,1.7),.4,1.2))[...,None];save('brick',a);nrm('brick',s**.5*7+t2*3+r*.9*s+sn(n,.8)*.35,.8)
e,t1,t2=blocks(4,3,5,9);s=np.clip(e/14,0,1)**.5;a=mix(flat(n,'#3c3b3c'),flat(n,'#5a564f'),t1)*(.75+.3*u(sn(n,1.1),0,2))[...,None];a=mix(flat(n,'#15130f'),a,np.clip(e/4,0,1));a*=(1-.5*u(sn(n,1.7),.2,1.2))[...,None];save('stone',a);nrm('stone',s*8+t2*4+sn(n,1.4)*1.8+sn(n,.8)*.4,.7)
# cloth
n=512;w=sn(n,2.2,2.2,.8);wr=1-np.abs(np.tanh(w*1.3));w2=1-np.abs(np.tanh(sn(n,2.0,1.6,.9)*1.6));th=(np.sin(np.arange(n)*np.pi*.66)[:,None]+np.sin(np.arange(n)*np.pi*.66)[None]).astype(np.float32);h=wr*7+w2*4+th*.18
a=flat(n,'#8d877a')*(.78+.2*wr+.1*w2)[...,None];a=mix(a,flat(n,'#4e3f28'),u(sn(n,2),.9,.8)*.5);a*=(1-.35*u(sn(n,1.6),.6,1))[...,None]*(.95+.05*th)[...,None];save('cloth',a);nrm('cloth',h,.55)
# gilt
r=sn(n,1.3);a=mix(flat(n,'#8f6a28'),flat(n,'#c39a4c'),u(r,0,1.5));w=u(sn(n,1.5),.7,.6);a=mix(a,flat(n,'#2c1c10'),w*.85);save('gilt',a);nrm('gilt',r*1.4+sn(n,.9)*.5-w*2,.8)
# skin: grey, wet, veined
v=1-np.abs(np.tanh(sn(n,1.9)*2.2));v=np.clip((v-.72)*3.6,0,1);v2=np.clip((1-np.abs(np.tanh(sn(n,1.6)*2))-.8)*5,0,1);p=sn(n,.55);bl=sn(n,1.8);a=mix(flat(n,'#8d877b'),flat(n,'#6d5a58'),u(bl,.2,1));a=mix(a,flat(n,'#4b5560'),v*.5);a=mix(a,flat(n,'#3a2a30'),v2*.45);a=mix(a,flat(n,'#39271f'),u(sn(n,1.4),1.5,.6)*.7);a*=(.9+.12*u(p,0,2))[...,None];save('skin',a);cr=cracks(n,260,.006);nrm('skin',p*.45+v*1.6-cr*1.3+sn(n,1.4)*.8,.8)
# portraits: four sitters, three with faces going wrong, one empty
S=512;at=np.zeros((S*2,S*2,3),np.float32)
for k in range(4):
    y,x=np.mgrid[0:S,0:S].astype(np.float32)/S;bg=mix(flat(S,'#1a130c'),flat(S,'#3b2c18'),np.clip(1.1-np.hypot(x-.5,y-.4)*2,0,1));im=bg.copy()
    if k<3:
        el=lambda cx,cy,rx,ry,s=.05:np.clip((1-np.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2))/s,0,1)
        hr=el(.5,.36,.19,.25);im=mix(im,flat(S,['#0c0806','#241610','#131010'][k]),hr);im=mix(im,flat(S,['#14100f','#1d1015','#0e1312'][k]),np.clip((y-(.68+.9*np.abs(x-.5)**1.6))/.02,0,1));im=mix(im,flat(S,'#8f8069')*.8,el(.5,.63,.07,.12)*.9)
        im=mix(im,flat(S,'#b09a7c')*(1.0-.75*np.clip((x-.42)*2.6,0,1))[...,None],el(.5,.4,.125,.18,.12));im=mix(im,flat(S,'#8b8778'),np.clip(1-np.abs(y-.7)*26-np.abs(x-.5)*4,0,1)*.7)
        for s in(-1,1):im=mix(im,flat(S,'#050303'),el(.5+s*.05,.385,.03+.012*k,.02+.016*k,.5))
        im=mix(im,flat(S,'#0a0404'),el(.5,.49,.03,.008+.03*(k==2)+.012*k,.4));im=mix(im,flat(S,'#5a4634'),el(.495,.43,.012,.04,.8)*.5)
        sm=np.exp(-((y-.42)/.13)**2)*(18+26*k)*sn(S,1.6)[:, :];im=warp(cv2.GaussianBlur(im,(0,0),2.2),sm,sn(S,2)*9)
    im=im*(.85+.2*u(sn(S,1.0,1,1),0,2))[...,None];cr=cracks(S,420,.004);im*=(1-.45*cr)[...,None];at[(k//2)*S:(k//2+1)*S,(k%2)*S:(k%2+1)*S]=im
save('portrait',at,84)
# the view outside: cloud, moon, bare trees
S=512;y,x=np.mgrid[0:S,0:S].astype(np.float32)/S;cl=u(sn(S,2,.6,1.6),0,1.6);im=mix(flat(S,'#141c30'),flat(S,'#4b5c7d'),cl*np.clip(1.2-y,0,1));md=np.hypot(x-.62,y-.24);im=mix(im,flat(S,'#d6dce4'),np.clip((.07-md)/.006,0,1)*.9);im+=(np.exp(-md*7)*.35)[...,None]*col('#a5b8d8')
def br(c):
    c.set_line_cap(1)
    def go(x,y,a,l,w):
        if w<.7:return
        c.set_line_width(w);X=x+math.cos(a)*l;Y=y+math.sin(a)*l;c.move_to(x,y);c.line_to(X,Y);c.stroke()
        for _ in range(2+(rng.random()<.35)):go(X,Y,a+(rng.random()-.5)*1.35,l*(.68+rng.random()*.2),w*.66)
    go(90,530,-1.35,120,20);go(430,540,-1.75,100,15);go(260,560,-1.5,70,9)
t=cairo_mask(S,br);im=mix(im,flat(S,'#05060a'),t);save('view',im,78)

# the dress: black silk with rotted lace, grey with dust toward the hem
N=1024;n=N;y,x=np.mgrid[0:N,0:N].astype(np.float32)/N;f1=sn(N,1.5,1.2,.4);f2=sn(N,1.2);f3=sn(N,2);th=np.sin(np.arange(N)*np.pi*.66)[None]*.004;lace=np.tile(cv2.resize(cairo_mask(N,motif),(N//2,N//4),interpolation=cv2.INTER_AREA),(4,2))
a=flat(N,'#1d1a20')*(.85+.3*u(sn(N,1,3,.5),0,2)+th)[...,None];a=mix(a,flat(N,'#474049'),lace*(.35+.4*u(f3,0,1.4)));a=mix(a,flat(N,'#6b6459'),np.clip((y-.55)*1.5,0,1)*(.35+.65*u(f2,.2,1.6))*.75);a=mix(a,flat(N,'#2c0a0a'),u(f1+.7*f3,1.0,.8)*np.exp(-((y-.16)/.12)**2)*.8)
al=(f1*.9+f2*.6+2.6-4.6*np.clip((y-.72)/.28,0,1)**1.8>0)&(f2*.8+f3*.6<2.35)
o=np.dstack([a[...,::-1],np.clip(cv2.GaussianBlur(al.astype(np.float32),(0,0),.8),0,1)]);cv2.imwrite('tex/gown.webp',(np.clip(o,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
