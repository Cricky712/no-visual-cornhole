exec(open('bake.py').read().split("# floorboards, 2 m")[0])
N=n=1024;y,x=np.mgrid[0:N,0:N].astype(np.float32)/N;f1=sn(N,1.5,1.2,.4);f2=sn(N,1.2);f3=sn(N,2)
def rgba(nm,a,al):cv2.imwrite(f'tex/{nm}.webp',(np.clip(np.dstack([a[...,::-1],np.clip(cv2.GaussianBlur(al.astype(np.float32),(0,0),.8),0,1)]),0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
st=(np.abs(((x*46)%1)-.5)<.07).astype(np.float32)
a=flat(N,'#4b4f55')*(.85+.25*u(sn(N,1,3,.5),0,2))[...,None];a=mix(a,flat(N,'#73767a'),st*.55);a=mix(a,flat(N,'#2c241c'),u(f3,.3,1.2)*.65);a=mix(a,flat(N,'#120d0b'),np.clip((y-.72)*3,0,1)*.9*u(f2,-.4,1.4));a=mix(a,flat(N,'#3a0f0c'),u(f1,1.1,.7)*.6)
rgba('uniform',a,f1*.9+f2*.6+2.7-5*np.clip((y-.78)/.22,0,1)**1.6>0)
a=flat(N,'#a4957a')*(.8+.2*u(sn(N,1,2,.7),0,2))[...,None];a=mix(a,flat(N,'#5a4426'),u(f3+.4*f2,.2,1.2)*.75);r=np.hypot((x-.5)*1.1,(y-.42));a=mix(a,flat(N,'#3d0b09'),u(f2*.5+f3*.6+1.5-r*5.5,.1,.7)*.92);a=mix(a,flat(N,'#5c1410'),u(f1,1.3,.5)*.7);a*=(1-.5*np.exp(-np.minimum(x,1-x)*60))[...,None]
rgba('apron',a,f1*.9+f2*.6+2.5-4.6*np.clip((y-.8)/.2,0,1)**1.5>0)
# patchwork: clothes that belonged to other people, sewn together
cols=['#4a2430','#2c3b45','#5a4a30','#3a4632','#5d5148','#39304a','#6a3b2a','#23262b','#6d6452'];G=9
a=np.zeros((N,N,3),np.float32);ed=np.full((N,N),99.,np.float32);jx=(rng.random((G,G+1))-.5)*.45;jy=(rng.random((G+1,G))-.5)*.4
for i in range(G):
    for j in range(G):
        x0=int((j+jx[i,j])/G*N) if j else 0;x1=int((j+1+jx[i,j+1])/G*N) if j<G-1 else N;y0=int(i/G*N);y1=int((i+1)/G*N);xs,ys_=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));cc=col(cols[int(rng.integers(9))])*(.8+.5*rng.random());k=int(rng.integers(5));c2=cc*(1.45 if rng.random()<.6 else .55)
        m=[(xs%14<4),((xs//13+ys_//13)%2==0),((xs%22-11)**2+(ys_%22-11)**2<20),((ys_%17<3)|(xs%17<3)),np.zeros_like(xs,bool)][k].astype(np.float32);a[y0:y1,x0:x1]=cc*(1-m[...,None]*.6)+c2*m[...,None]*.6;ed[y0:y1,x0:x1]=np.minimum(np.minimum(xs-x0,x1-1-xs),np.minimum(ys_-y0,y1-1-ys_))
a*=(.8+.25*u(sn(N,1),0,2))[...,None]*(1-.5*np.exp(-ed/3))[...,None]
yy,xx=np.mgrid[0:N,0:N];st=(ed<11)&(((xx+yy)%19)<4);a=np.where(st[...,None],col('#a59a84')*.85,a);a=mix(a,flat(N,'#2a1c14'),u(f3,.3,1.2)*.6);a=mix(a,flat(N,'#3a0c0a'),u(f1+.6*f3,1.0,.7)*.75)
g_=a.mean(2,keepdims=True);a=(g_+(a-g_)*.6)*.9
rgba('patch',a.astype(np.float32),(f1*.9+f2*.6+2.6-4.8*np.clip((y-.74)/.26,0,1)**1.7>0)&(f2*.8+f3*.6<2.3))
