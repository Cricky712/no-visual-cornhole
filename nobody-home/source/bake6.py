exec(open('bake.py').read().split("# floorboards, 2 m")[0]);rng=np.random.default_rng(47);n=512
y,x=np.mgrid[0:n,0:n].astype(np.float32)
op=sn(n,.8,lo=22)
a=flat(n,'#cbc8c0')*(.985+.015*u(op,0,2))[...,None]*(1-.035*u(sn(n,2.0),.3,1.6))[...,None];save('wall',a,88);nrm('wall',u(op,.2,1.8)*.55,.5)
# popcorn ceiling
pc=np.clip(sn(n,.35,lo=34)-.35,0,2);a=flat(n,'#cfccc4')*(.90+.10*u(pc,.6,1.2))[...,None];save('pop',a,85);nrm('pop',pc*1.3,.8)
# cut-pile carpet: even, with the faint nap a vacuum leaves
v=sn(n,.12);v2=sn(n,.7,lo=8);nap=u(sn(n,1.7,1,2.2),0,2.4);a=flat(n,'#aca294')*(.90+.10*u(v,0,3))[...,None]*(.965+.05*nap)[...,None]*(.98+.03*u(v2,0,2))[...,None];save('plush',a,86);nrm('plush',v*.9+v2*.5,.8,66)
# strip oak floor, 2 m tile: 16 boards of random length
def planks(nb,joint,base,var,seed):
    r=np.random.default_rng(seed);W_=n//nb;a=np.zeros((n,n,3),np.float32);h=np.zeros((n,n),np.float32)
    for i in range(nb):
        cuts=sorted(r.integers(0,n,joint));cuts=[c for j,c in enumerate(cuts) if j==0 or c-cuts[j-1]>60];g,f=woodgrain(n,rings=float(14+r.random()*14));X0=int(r.integers(0,n-W_))
        for j in range(len(cuts)):
            y0=cuts[j];L=(cuts[(j+1)%len(cuts)]-y0-1)%n+1;ys=(np.arange(L)+y0)%n;t=float(r.random());c=mix(np.ones((L,W_,3),np.float32)*col(base),np.ones((L,W_,3),np.float32)*col(var),np.full((L,W_),t,np.float32));gg=g[ys][:,X0:X0+W_];ff=f[ys][:,X0:X0+W_];c=c*(.80+.12*gg+.16*ff)[...,None];hh=np.full((L,W_),.6+.25*t,np.float32);c[:2]*=.55;hh[:2]=0
            a[ys,i*W_:(i+1)*W_]=c;h[ys,i*W_:(i+1)*W_]=hh
        a[:,i*W_]*=.5;a[:,i*W_+1]*=.8;h[:,i*W_]=0
    return a,h
a,h=planks(32,2,'#8a5a34','#a87446',5);save('hard',a,86);nrm('hard',h*1.6,.7)
a,h=planks(8,1,'#6f4526','#875632',9);b=((x%(n/8))<3);a[b]*=.35;save('pan',a[:,:],86);nrm('pan',np.where(b,0,1)*1.6+h*.2,.8)
# kitchen vinyl tile: 30 cm squares, two close tones
T=n//6;xx=(x%(T)).astype(np.float32);yy=(y%T);ed=np.minimum(np.minimum(xx,T-1-xx),np.minimum(yy,T-1-yy));ck=(((x//T)+(y//T))%2)[...,None];a=np.where(ck>0,col('#c3b79e'),col('#b3a488')).astype(np.float32)*(.95+.05*u(sn(n,1.0),0,2))[...,None];a*=(.72+.28*np.clip(ed/1.6,0,1))[...,None];save('vinyl',a[:T*6,:T*6],88);
im=cv2.imread('tex/vinyl.webp');cv2.imwrite('tex/vinyl.webp',cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88]);nn=cv2.resize(np.clip(ed/2,0,1)[:T*6,:T*6],(512,512),interpolation=cv2.INTER_AREA);nrm('vinyl',nn*.9,.6)
# bathroom wall tile, clean
T=n//8;ed=np.minimum(np.minimum(x%T,T-1-x%T),np.minimum(y%T,T-1-y%T));t=rng.random((8,8))[(y//T).astype(int)%8,(x//T).astype(int)%8][...,None].astype(np.float32);a=flat(n,'#d3d6d0')*(.965+.04*t);a=mix(flat(n,'#a9a79d'),a,np.clip((ed-1)/1.4,0,1));save('btile',a,88);nrm('btile',np.clip(ed/5,0,1)**.5*2.4,.8)
# concrete, swept
a=flat(n,'#98958e')*(.94+.06*u(sn(n,1.2),0,2))[...,None]*(1-.10*u(sn(n,1.9),.6,1))[...,None];cr=cracks(n,3,.0022)*u(sn(n,1.7),.7,.4);a*=(1-.45*cr)[...,None];save('slab',a,86);nrm('slab',sn(n,.6)*.35-cr*1.4,.6)
# painted cinder block
BH=n//8;BW=n//4;row=(y//BH);bx=(x+(row%2)*BW/2)%BW;by=y%BH;ed=np.minimum(np.minimum(bx,BW-1-bx),np.minimum(by,BH-1-by));por=np.clip(sn(n,.3,lo=30)-1.2,0,2);t=rng.random((8,9))[(row).astype(int)%8,(((x+(row%2)*BW/2)//BW)%4).astype(int)][...,None].astype(np.float32);a=flat(n,'#bdbab0')*(.95+.05*t)*(1-.05*u(sn(n,1.8),.4,1.2))[...,None]*(1-.18*np.clip(por,0,1))[...,None];a*=(.80+.20*np.clip(ed/4,0,1))[...,None];save('block',a,86);nrm('block',np.clip(ed/5,0,1)**.6*2.6-por*1.0,.8)
# furniture oak: fine straight grain
g,f=woodgrain(n,rings=9);f2=u(sn(n,.6,1,60),0,2.4);a=mix(flat(n,'#a87a48'),flat(n,'#bd8f5b'),f2)*(.90+.07*g+.05*f)[...,None];save('oak',a,86);nrm('oak',f2*.5,.5)
# wallpapers, 1 m repeat
def paper(name,base,ink,draw,amt):
    m=cairo_mask(n,draw);a=mix(flat(n,base),flat(n,ink),m*amt)*(.985+.015*u(op,0,2))[...,None];save(name,a,88)
def stripes(c):
    for i in range(8):
        X=i*n/8;c.rectangle(X,0,n/16,n);c.fill()
        c.set_line_width(1.4)
        for d in(n/16+6,n/8-6):c.move_to(X+d,0);c.line_to(X+d,n);c.stroke()
def leaf(c,X,Y,a,L,w):
    c.save();c.translate(X,Y);c.rotate(a);c.move_to(0,0);c.curve_to(L*.3,-w,L*.7,-w,L,0);c.curve_to(L*.7,w,L*.3,w,0,0);c.fill();c.restore()
def sprig(c,X,Y,s,k):
    for i in range(5):t=i*2*math.pi/5+k;c.arc(X+math.cos(t)*7*s,Y+math.sin(t)*7*s,5.2*s,0,7);c.fill()
    for t in(.6,2.4,4.4):leaf(c,X+math.cos(t+k)*12*s,Y+math.sin(t+k)*12*s,t+k,20*s,5*s)
def floral(c):
    for j in range(6):
        for i in range(6):sprig(c,(i+.5+(j%2)*.5)%6*n/6,(j+.5)*n/6,.95,i*1.3+j)
def damask(c):
    N=4;c.set_line_width(2.2)
    for i in range(-1,N+1):
        for j in range(-1,N+1):
            X=(i+.5*(j%2))*n/N;Y=j*n/N;q=n/N
            for s in(-1,1):c.move_to(X,Y);c.curve_to(X+s*q*.12,Y+q*.35,X+s*q*.5,Y+q*.55,X+s*q*.5,Y+q);c.stroke()
            for k in range(6):t=k*math.pi/3;c.arc(X+math.cos(t)*7,Y+math.sin(t)*7,4.4,0,7);c.fill()
            c.arc(X,Y+q*.02,2,0,7);c.fill()
paper('wpa','#d8cdb4','#bfae8c',stripes,.45);paper('wpb','#d9d6cc','#8d9fb4',floral,.62);paper('wpc','#d2c2bb','#b79c96',damask,.42)
