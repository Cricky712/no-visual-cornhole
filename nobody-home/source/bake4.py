exec(open('bake.py').read().split("# floorboards, 2 m")[0]);rng=np.random.default_rng(23);n=512
op=sn(n,.9,lo=14);a=flat(n,'#b8b2a4')*(.93+.07*u(op,0,2))[...,None]*(1-.16*u(sn(n,1.9),.5,1.2))[...,None];save('wall',a);nrm('wall',u(op,.4,1.4)*2.2,.8)
v=sn(n,.35);v2=sn(n,1.2);tr=u(sn(n,1.5,1,2.5),.2,1.2);a=mix(flat(n,'#8d8272'),flat(n,'#a89b88'),u(v+.5*v2,0,1.8))*(1-.20*tr)[...,None];st=u(sn(n,2),1.7,.3);a=mix(a,flat(n,'#5c4a38'),st*.5);save('plush',a);nrm('plush',v*1.6+v2*1.2,.9,66)
a=flat(n,'#7e7c77')*(.86+.14*u(sn(n,1),0,2))[...,None];cr=cracks(n,4,.004)*u(sn(n,1.7),.3,.5);oil=u(sn(n,1.8),1.3,.4);a*=(1-.6*cr)[...,None];a=mix(a,flat(n,'#23211f'),oil*.7);save('slab',a);nrm('slab',sn(n,.8)*.7-cr*3,.7)
y,x=np.mgrid[0:n,0:n];T=n//4;ed=np.minimum(np.minimum(x%T,T-1-x%T),np.minimum(y%T,T-1-y%T)).astype(np.float32);cx,cy=(x%T)-T/2,(y%T)-T/2;dia=(np.abs(cx)+np.abs(cy)<T*.16);a=np.where(dia[...,None],col('#6d5a48'),col('#b7a98d')).astype(np.float32)*(.93+.07*u(sn(n,1.1),0,2))[...,None];a*=(1-.2*u(sn(n,1.7),.5,1.1))[...,None]*(.6+.4*np.clip(ed/2,0,1))[...,None];save('vinyl',a);nrm('vinyl',np.clip(ed/3,0,1)*1.6,.7)
# kids' wall: sky blue with a border of stars and moons
def star(c,X,Y,r,k=5):
    c.new_path()
    for i in range(k*2):q=r if i%2==0 else r*.42;t=-math.pi/2+i*math.pi/k;c.line_to(X+q*math.cos(t),Y+q*math.sin(t))
    c.fill()
def deco(c):
    for i in range(26):star(c,float(rng.random()*n),float(rng.random()*n),6+float(rng.random())*8)
m=cairo_mask(n,deco);a=flat(n,'#7f9dbb')*(.95+.05*u(op,0,2))[...,None];a=mix(a,flat(n,'#d9d3a2'),m*.8);a*=(1-.12*u(sn(n,1.9),.5,1.2))[...,None];save('kidw',a)
n=256;v=sn(n,.7,1,1);w=np.sin(np.arange(n)/n*2*np.pi*64);wv=w[None]*.5+w[:,None]*.5;a=flat(n,'#9a958c')*(.86+.10*u(v,0,2)+.05*wv)[...,None];save('fab',a);nrm('fab',wv*1.0+v*.6,.8)
n=512;g,f=woodgrain(n,rings=20);a=mix(flat(n,'#a9763f'),flat(n,'#c08e55'),f)*(.86+.2*g)[...,None];save('oak',a);nrm('oak',g*.8+f*.6,.6)
