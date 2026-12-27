import fast_simplification, numpy as np, subprocess, math, struct, base64
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter
rng=np.random.default_rng(3)
def cone(a,b,r1,r2,k=.02,mat=0,op=0):return(0,op,mat,k,*a,*b,r1,r2)
def ell(c,r,k=.02,mat=0,op=0,tx=0,tz=0):return(1,op,mat,k,*c,*r,tx,tz)
def run(P,lo,hi,s,name):
    n=[int((hi[i]-lo[i])/s)+1 for i in range(3)]
    open(name+'.txt','w').write(' '.join(map(str,[*lo,s,*n,len(P)]))+'\n'+'\n'.join(' '.join(map(str,p)) for p in P))
    subprocess.check_call(['./sdf',name+'.txt',name+'.bin']);b=open(name+'.bin','rb').read();N=n[0]*n[1]*n[2]
    return np.frombuffer(b,np.float32,N).reshape(n).copy(),np.frombuffer(b,np.uint8,N,N*4).reshape(n)
def mesh(d,M,lo,s,detail):
    v,f,_,_=marching_cubes(d,0);v,f=fast_simplification.simplify(v.astype(np.float32),f.astype(np.int32),target_count=detail);w=v*s+np.array(lo);g=np.stack(np.gradient(d),0)
    nn=np.stack([map_coordinates(g[i],v.T,order=1) for i in range(3)],1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
    m=M[tuple(np.clip(np.rint(v).astype(int),0,np.array(d.shape)-1).T)]
    # cavity: how much solid sits just in front of the surface
    oc=np.zeros(len(v));
    for r in(.012,.03,.06):oc+=np.clip(1-map_coordinates(d,(v+nn*r/s).T,order=1,mode='nearest')/r,0,1.4)
    return w,nn,f,m,np.clip(1-oc/2.2,0,1)
S=(-1,1)
# ---------- body ----------
B=[];A=B.append
A(ell((0,1.60,-.02),(.150,.235,.098),.02));A(ell((0,1.77,-.035),(.165,.075,.075),.05));A(cone((0,1.42,-.045),(0,1.16,-.03),.062,.066,.07));A(ell((0,1.36,.0),(.085,.13,.05),.05))
A(ell((0,1.13,-.03),(.125,.075,.075),.05));A(cone((0,1.8,-.045),(0,1.93,-.015),.047,.040,.05));A(cone((0,1.93,-.015),(0,2.055,-.005),.039,.034,.03))
for s in S:
    A(cone((s*.05,1.14,.03),(s*.135,1.215,.0),.018,.022,.025));A(cone((s*.135,1.215,0),(s*.1,1.19,-.075),.022,.018,.02))                      # hip bones
    A(cone((s*.012,1.80,.052),(s*.105,1.838,.03),.013,.010,.012));A(cone((s*.105,1.838,.03),(s*.215,1.822,-.03),.010,.017,.014))             # collar bones
    A(cone((s*.018,1.81,.045),(s*.040,2.045,-.01),.010,.013,.014));A(cone((s*.01,1.86,.03),(s*.014,1.955,.03),.008,.007,.01))                    # neck cords
    A(cone((s*.05,1.80,-.115),(s*.165,1.79,-.10),.012,.014,.02));A(cone((s*.05,1.80,-.115),(s*.085,1.58,-.13),.012,.016,.02));A(cone((s*.165,1.79,-.1),(s*.085,1.58,-.13),.012,.014,.02))
    for i in range(9):                                                                                                                                     # ribs
        y0=1.775-i*.043;W=.128+.034*math.sin((i+1)/9*2.4);D=.088+.014*math.sin((i+1)/9*2.6);drop=.045+.012*i;end=1.38 if i<6 else 1.12-.12*(i-6);last=None
        for j in range(11):
            a=-1.45+(j/10)*(end+1.45);x=s*math.cos(a)*W;z=-.022+math.sin(a)*D;y=y0-drop*(j/10)+.02*math.sin(j/10*3.1)
            if last:A(cone(last,(x,y,z),.0085,.0085,.011))
            last=(x,y,z)
    # arm: too long, knuckles hang by the knee
    A(ell((s*.215,1.805,-.03),(.042,.045,.042),.03));sh,el,wr=(s*.225,1.80,-.03),(s*.315,1.33,-.05),(s*.375,.86,.0)
    A(cone(sh,el,.027,.019,.03));A(ell((s*.262,1.62,-.018),(.027,.10,.028),.03,tz=-s*.19));A(ell(el,(.029,.034,.031),.016));A(cone((s*.315,1.33,-.075),(s*.325,1.28,-.07),.014,.010,.012))
    A(cone((s*.308,1.31,-.045),(s*.362,.87,-.008),.019,.012,.018));A(cone((s*.328,1.31,-.05),(s*.388,.87,.006),.017,.011,.014));A(ell((s*.33,1.2,-.045),(.024,.085,.024),.02,tz=-s*.12));A(ell((s*.392,.875,-.008),(.012,.013,.013),.008))
    A(cone((s*.375,.865,0),(s*.392,.775,.012),.021,.028,.02))
    for q in range(4):                                                                                                                                     # fingers
        z=.050-q*.026;x=.385+.006*(q==0);L=[.112,.126,.120,.098][q];p0=(s*x,.80,z*.55+.006);p1=(s*(x+.012),.745,z);p2=(s*(x+.030),.745-L,z*1.25+.012);p3=(s*(x+.022),.745-L*1.78,z*1.4+.036);p4=(s*(x+.002),.745-L*2.45,z*1.45+.066)
        A(cone(p0,p1,.0085,.0095,.010));A(ell(p1,(.0125,)*3,.006));A(cone(p1,p2,.0078,.0068,.006));A(ell(p2,(.0102,)*3,.005));A(cone(p2,p3,.0066,.0056,.005));A(ell(p3,(.0084,)*3,.005));A(cone(p3,p4,.0055,.004,.004));A(cone(p4,(p4[0]-s*.004,p4[1]-.05,p4[2]+.014),.0046,.0008,.002,3))
    t=[(s*.372,.83,.028),(s*.362,.76,.062),(s*.352,.69,.082),(s*.338,.63,.094)];A(cone(t[0],t[1],.011,.009,.012));A(cone(t[1],t[2],.008,.0065,.006));A(ell(t[1],(.0115,)*3,.005));A(cone(t[2],t[3],.0055,.0009,.004,3))
    # leg
    hp,kn,an=(s*.085,1.10,-.025),(s*.105,.61,.02),(s*.112,.10,-.035)
    A(cone(hp,kn,.047,.027,.04));A(ell((s*.098,.86,.012),(.040,.15,.042),.04));A(ell((s*.105,.61,.032),(.034,.042,.032),.016));A(cone(kn,an,.027,.016,.02));A(ell((s*.107,.42,-.022),(.026,.12,.032),.03));A(cone((s*.1,.58,.035),(s*.108,.15,-.005),.012,.009,.014))
    for e in S:A(ell((s*.112+e*.021,.092,-.03),(.012,.015,.014),.008))
    A(cone((s*.112,.055,-.075),(s*.115,.045,.02),.024,.022,.02));A(cone((s*.115,.05,.0),(s*.125,.022,.09),.024,.017,.02))
    for q in range(5):
        x=.092+q*.0155;z0=.088-.007*q;A(cone((s*x,.022,z0),(s*(x+.003),.017,z0+.05-.005*q),.0095-.0006*q,.007,.007));A(cone((s*(x+.003),.017,z0+.05-.005*q),(s*(x+.003),.010,z0+.075-.006*q),.006,.0012,.003,3))
for i in range(20):y=1.92-i*.041;A(ell((0,y,-.118-.020*math.sin((y-1.15)*3.6)+(.04 if y>1.84 else 0)+.045*max(0,(1.35-y)/.2)*.6),(.0125,.0145,.017),.011))   # spine
A(cone((0,1.77,.074),(0,1.55,.086),.011,.009,.014))
lo,hi,s=(-.5,-.01,-.19),(.5,2.13,.2),.0072
d,M=run(B,lo,hi,s,'body')
xx,yy,zz=[np.arange(d.shape[i])*s+lo[i] for i in range(3)]
bw=mesh(d,M,lo,s,30000)
# ---------- head: long skull, jaw hung open far past where it should stop ----------
H=[];A=H.append;hy=2.10
c=lambda x,y,z:(x,hy+y,z)
A(ell(c(0,.155,.035),(.078,.100,.100),.02));A(ell(c(0,.115,.062),(.066,.085,.068),.03));A(cone(c(0,-.02,.03),c(0,.06,.03),.040,.05,.04))
for q in S:
    A(cone(c(q*.012,.152,.131),c(q*.060,.142,.108),.013,.011,.014));A(cone(c(q*.036,.082,.118),c(q*.070,.095,.070),.012,.010,.014));A(cone(c(q*.070,.095,.07),c(q*.075,.105,.02),.010,.010,.014))        # brow, cheekbones
    A(ell(c(q*.078,.105,.012),(.008,.027,.016),.006))
A(ell(c(0,.062,.108),(.034,.030,.026),.02));A(cone(c(0,.122,.134),c(0,.088,.150),.0075,.009,.01))
J=[(.066,.055,.030),(.063,-.03,.040),(.048,-.115,.075),(.020,-.150,.110)]
for q in S:
    for a,b in zip(J,J[1:]):A(cone(c(q*a[0],a[1],a[2]),c(q*b[0],b[1],b[2]),.0125,.0125,.018))
A(cone(c(-.022,-.150,.110),c(.022,-.150,.110),.0145,.0145,.014));A(ell(c(0,-.095,.045),(.045,.055,.028),.035))
for q in S:                                                                                                                                        # torn cheeks
    for y0,y1,z0,z1,x0,x1,r in[(.062,-.055,.098,.068,.047,.050,.0042),(.058,-.095,.082,.076,.054,.049,.0050),(.062,-.03,.066,.050,.060,.057,.007),(.052,-.115,.106,.090,.036,.040,.0026)]:A(cone(c(q*x0,y0,z0),c(q*x1,y1,z1),r,r*.8,.007,0))
A(ell(c(0,-.030,.105),(.040,.082,.062),.012,1,1))                                                                                                 # mouth
for q in S:
    A(ell(c(q*.0325,.116,.134),(.0235,.0205,.030),.012,2,1,tz=q*.25));A(ell(c(q*.0070,.082,.158),(.0048,.0095,.014),.004,1,1,tz=-q*.3));A(ell(c(q*.082,.150,.085),(.018,.035,.035),.02,0,1));A(ell(c(q*.072,.045,.085),(.018,.03,.028),.015,0,1))
for q in S:A(ell(c(q*.0325,.115,.107),(.0150,.0150,.0150),.002,4))
def teeth(row,n,L,up):
    for i in range(n):
        a=(i/(n-1)-.5)*2;x=a*.031*(1 if up else .95);z=(.122 if up else .115)-.024*a*a;y=(.040 if up else -.135);l=L*(.55+rng.random()*.75)*(1.35 if abs(abs(a)-.55)<.14 else 1);r=.0042+rng.random()*.0012
        A(cone(c(x,y,z),c(x*1.02+(rng.random()-.5)*.005,y+(-l if up else l),z+(rng.random()-.4)*.006),r,.0009,.0015,3))
teeth(0,11,.024,1);teeth(0,10,.022,0)
A(cone(c(0,-.105,.055),c(.004,-.085,.098),.014,.009,.01,1))
lo2,hi2,s2=(-.10,hy-.19,-.085),(.10,hy+.275,.185),.0030
d2,M2=run(H,lo2,hi2,s2,'head')
x,y,z=np.meshgrid(*[np.arange(d2.shape[i])*s2+lo2[i] for i in range(3)],indexing='ij');y=y-hy
r=np.hypot(x,(y+.03)*.6);an=np.arctan2(x,(y+.03));wr=np.sin(an*34)*np.exp(-((r-.058)/.016)**2)*.0011+np.sin(y*520+np.abs(x)*160)*np.exp(-((y-.185)/.022)**2)*np.clip((z-.06)/.05,0,1)*.0009   # creases round the mouth, brow
nz=gaussian_filter(rng.standard_normal(d2.shape).astype(np.float32),2.2);nz/=nz.std();skin=np.where(M2==0,1,0);d2=d2+(wr+nz*.00055)*skin
hd=mesh(d2,M2,lo2,s2,34000)
# drop anything not attached to the big piece
# ---------- bones ----------
BN=['hips','spine','chest','neck','head','jaw','hair','uaL','faL','haL','fiL','uaR','faR','haR','fiR','thL','shL','ftL','thR','shR','ftR']
PV={'hips':(0,1.14,-.03),'spine':(0,1.32,-.05),'chest':(0,1.52,-.05),'neck':(0,1.86,-.03),'head':(0,2.09,.03),'jaw':(0,2.16,.04),'hair':(0,2.24,-.0)}
for q,t in((-1,'L'),(1,'R')):PV.update({'ua'+t:(q*.22,1.80,-.03),'fa'+t:(q*.315,1.33,-.05),'ha'+t:(q*.375,.865,0),'fi'+t:(q*.397,.745,.02),'th'+t:(q*.085,1.10,-.025),'sh'+t:(q*.105,.61,.02),'ft'+t:(q*.112,.10,-.035)})
sm=lambda e0,e1,x:(lambda t:t*t*(3-2*t))(np.clip((x-e0)/(e1-e0),0,1))
def weights(v,kind):
    n=len(v);W=np.zeros((n,len(BN)));ix={b:i for i,b in enumerate(BN)};X,Y,Z=v.T
    if kind=='head':
        j=sm(.045,-.045,Y-hy)*sm(.0,.05,Z);W[:,ix['jaw']]=j;W[:,ix['head']]=1-j;nk=sm(.0,-.05,Y-hy)*sm(.06,.02,Z);W*=(1-nk)[:,None];W[:,ix['neck']]=nk;return W
    for q,t in((-1,'L'),(1,'R')):
        sx=X*q;lx=.205-np.clip((1.8-Y)*.02,-.02,.02);arm=sm(-.014,.022,sx-(.176+np.clip((1.72-Y),0,.6)*.16))*(Y<1.90)
        arm=np.where(Y<1.30,(sx>.22)*1.,arm);f=sm(1.375,1.285,Y);h=sm(.885,.845,Y);g=sm(.765,.725,Y)
        W[:,ix['ua'+t]]=arm*(1-f);W[:,ix['fa'+t]]=arm*f*(1-h);W[:,ix['ha'+t]]=arm*h*(1-g);W[:,ix['fi'+t]]=arm*h*g
        leg=(1-arm)*sm(-.004,.012,sx)*sm(1.13,1.02,Y);k=sm(.66,.56,Y);a=sm(.13,.08,Y);W[:,ix['th'+t]]=leg*(1-k);W[:,ix['sh'+t]]=leg*k*(1-a);W[:,ix['ft'+t]]=leg*k*a
    rest=np.clip(1-W.sum(1),0,1);a=sm(1.18,1.28,Y);b=sm(1.38,1.52,Y);c_=sm(1.82,1.92,Y);e=sm(2.05,2.12,Y)
    W[:,ix['hips']]+=rest*(1-a);W[:,ix['spine']]+=rest*a*(1-b);W[:,ix['chest']]+=rest*a*b*(1-c_);W[:,ix['neck']]+=rest*a*b*c_*(1-e);W[:,ix['head']]+=rest*a*b*c_*e
    return W
def color(m,oc,v,kind):
    n=len(m);pal=np.array([[.80,.77,.71],[.17,.03,.03],[.10,.06,.06],[.60,.52,.34],[.92,.92,.88]]);C=pal[np.minimum(m,4)].copy();oc3=oc[:,None]
    C*=.20+.80*oc3**1.1;C=np.where((m==0)[:,None],C*(1-.5*(1-oc3)*np.array([[0,.55,.55]])),C);Y=v[:,1]
    if kind=='body':
        g=sm(.95,.70,Y)*(np.abs(v[:,0])>.25)+sm(.25,.02,Y)*(np.abs(v[:,0])<.2);C*=(1-.72*np.clip(g,0,1))[:,None]*1.   # hands and feet go black
    else:
        y=Y-hy;dm=np.exp(-((np.hypot(v[:,0],(y+.03)*.55)-.045)/.022)**2)*(v[:,2]>.05);C=np.where((m==0)[:,None],C*(1-np.clip(dm,0,1)[:,None]*np.array([[.35,.75,.75]])),C)
        for q in S:e=np.exp(-(np.hypot(v[:,0]-q*.0325,y-.112)/.030)**2);C=np.where((m==0)[:,None],C*(1-.75*e[:,None]*np.array([[.8,1,.95]])),C)
    return np.clip(C,0,1)
def pack(v,nr,f,C,W,uv=None):
    ord_=np.argsort(-W,1)[:,:2];w=np.take_along_axis(W,ord_,1);w/=w.sum(1,keepdims=True);n=len(v)
    out=struct.pack('<II',n,len(f)*3)+np.rint(v*8192).astype('<i2').tobytes()+(b'\0'*((-n*6)%4))+np.rint(np.clip(nr,-1,1)*127).astype('i1').tobytes()+np.rint(C*255).astype('u1').tobytes()+ord_.astype('u1').tobytes()+np.rint(w[:,0]*255).astype('u1').tobytes()
    if uv is not None:out+=np.rint(np.clip(uv,0,1)*255).astype('u1').tobytes()
    out+=b'\0'*((-len(out))%4)+f.astype('<u4' if n>65535 else '<u2').tobytes();return out+b'\0'*((-len(out))%4)
def keep(m,mn):   # remove stray islands
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    v,nn,f,mt,oc=m;n=len(v);g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n));_,l=connected_components(g,False);c=np.bincount(l);k=c[l]>mn;i=np.cumsum(k)-1;f=i[f[k[f].all(1)]];return v[k],nn[k],f,mt[k],oc[k]
bw=keep(bw,120);hd=keep(hd,40)
print('body',len(bw[0]),len(bw[2]),'head',len(hd[0]),len(hd[2]))
pb=pack(bw[0],bw[1],bw[2],color(bw[3],bw[4],bw[0],'body'),weights(bw[0],'body'));ph=pack(hd[0],hd[1],hd[2],color(hd[3],hd[4],hd[0],'head'),weights(hd[0],'head'))
# ---------- mourning dress: high collar, bodice, bell skirt with a rotted hem ----------
prof=[(1.965,.052,.050),(1.90,.058,.056),(1.885,.090,.080),(1.865,.215,.100),(1.825,.262,.116),(1.76,.250,.135),(1.68,.212,.145),(1.60,.200,.150),(1.45,.186,.142),(1.36,.168,.128),(1.27,.160,.124),(1.18,.215,.185),(1.0,.285,.27),(.7,.355,.35),(.4,.415,.415),(.06,.475,.475)]
ys=np.array([p[0] for p in prof]);R_,T_=58,104;V=[];U=[]
tot=np.r_[0,np.cumsum(np.hypot(np.diff(ys),np.diff([p[1] for p in prof])))];tot/=tot[-1]
for i in range(R_+1):
    t=i/R_;y=np.interp(t,tot,ys);rx=np.interp(t,tot,[p[1] for p in prof]);rz=np.interp(t,tot,[p[2] for p in prof]);sk=np.clip((1.24-y)/1.15,0,1)
    for j in range(T_+1):
        a=j/T_*2*math.pi;fold=(math.sin(a*11+t*2)*.5+math.sin(a*19+1.3)*.3+math.sin(a*6-t*3)*.5)*(.002+.042*sk);cz=-.022+(.02 if y>1.88 else 0)
        V.append((math.sin(a)*(rx+fold),y,cz+math.cos(a)*(rz+fold)-.05*sk));U.append((j/T_,t))
V=np.array(V);U=np.array(U);F=[]
for i in range(R_):
    for j in range(T_):k=i*(T_+1)+j;l=k+T_+1;F+=[(k,l,k+1),(l,l+1,k+1)]
def vnorm(V,F):
    n=np.zeros_like(V);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);[np.add.at(n,F[:,i],fn) for i in range(3)];return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
Wg=np.zeros((len(V),len(BN)));Y=V[:,1];a=sm(1.18,1.28,Y);b=sm(1.38,1.52,Y);n_=sm(1.86,1.94,Y);lg=sm(1.05,.2,Y)*.42;sd=sm(-.2,.2,V[:,0]);Wg[:,1]=a*(1-b);Wg[:,2]=a*b*(1-n_);Wg[:,3]=a*b*n_;Wg[:,0]=(1-a)*(1-lg);Wg[:,BN.index('thL')]=(1-a)*lg*(1-sd);Wg[:,BN.index('thR')]=(1-a)*lg*sd
V=list(V);U=list(U);Wg=list(Wg)
for q,tg in((-1,'L'),(1,'R')):      # sleeves, torn off below the elbow
    sh=np.array([q*.212,1.835,-.03]);el=np.array([q*.315,1.33,-.05]);wr=np.array([q*.352,1.10,-.03]);b0=len(V);RS,TS=20,30
    for i in range(RS+1):
        t=i/RS;c=sh+(el-sh)*min(1,t/.68) if t<.68 else el+(wr-el)*(t-.68)/.32;r=.052+.040*math.sin(min(1,t/.42)*math.pi)**.8*(t<.42)+.012*t+.035*max(0,t-.72)
        for j in range(TS+1):
            a=j/TS*2*math.pi;rr=r+(math.sin(a*8+i*.4)*.004+math.sin(a*5)*.005)*(1+t);V.append(c+np.array([math.cos(a)*rr,.0,math.sin(a)*rr*.95]));U.append((j/TS*.3,.10+.86*max(0,(t-.72)/.28)**1.0 if t>.72 else .12+t*.2));w=np.zeros(len(BN));f=np.clip((t-.60)/.16,0,1);top=np.clip(1-t/.10,0,1)*.6;w[BN.index('ua'+tg)]=(1-f)*(1-top);w[BN.index('fa'+tg)]=f;w[2]=(1-f)*top;Wg.append(w)
    for i in range(RS):
        for j in range(TS):k=b0+i*(TS+1)+j;l=k+TS+1;F+=[(k,l,k+1),(l,l+1,k+1)]
V=np.array(V);U=np.array(U);F=np.array(F);Wg=np.array(Wg);pg=pack(V,vnorm(V,F),F,np.ones((len(V),3))*.86,Wg,U)
# ---------- hair: scraped back hard and pinned in a coil, a few snapped wisps ----------
V=[];U=[];F=[];C_=[];cy,cz=hy+.155,.034;bun=np.array([0,hy+.262,-.035])
NA,NB=72,14;b0=0
for i in range(NA+1):
    a=i/NA*2*math.pi;fr=max(0,math.cos(a));e0=.62*fr**.7+(-.62)*(1-fr)-.12*abs(math.sin(a))*(1-fr)
    st=np.array([math.sin(a)*math.cos(e0)*.0835,cy+math.sin(e0)*.104,cz+math.cos(a)*math.cos(e0)*.1065]);tone=.55+.9*((i*29)%13)/13+(1.6 if (i*17)%23<2 else 0)
    for k in range(NB+1):
        t=k/NB;p=st*(1-t)+bun*t;h_=np.array([p[0]/.0835,(p[1]-cy)/.104,(p[2]-cz)/.1065]);l=np.linalg.norm(h_);l=max(l,1e-6)
        if l<1.0 or t<.8:h_/=l;p=np.array([h_[0]*.0835,cy+h_[1]*.104,cz+h_[2]*.1065])
        p=p+np.array([math.sin(a),.4,math.cos(a)])*(.0035+.002*((i*7)%3));V.append(p);U.append((i/NA,t));C_.append(np.array([.17,.155,.15])*tone)
for i in range(NA):
    for k in range(NB):q=i*(NB+1)+k;l=q+NB+1;F+=[(q,q+1,l),(l,q+1,l+1)]
for r_,t_,y_,x_ in((.040,.0165,.0,0.),(.030,.0150,.021,.3),(.016,.0140,.038,.7)):     # coil
    b0=len(V);A_,B_=40,12
    for i in range(A_+1):
        a=i/A_*2*math.pi
        for k in range(B_+1):
            b=k/B_*2*math.pi+a*5;rr=t_*(1+.10*math.sin(b*4));c=np.array([math.cos(a)*(r_+rr*math.cos(b)),y_+rr*math.sin(b),math.sin(a)*(r_+rr*math.cos(b))]);c=np.array([c[0],c[1]*.9-c[2]*.42,c[1]*-.42*-1*0+c[2]*.9-c[1]*.42]);V.append(bun+c);U.append((i/A_,k/B_));C_.append(np.array([.17,.155,.15])*(.6+.8*((k*5+i//3)%7)/7))
    for i in range(A_):
        for k in range(B_):q=b0+i*(B_+1)+k;l=q+B_+1;F+=[(q,q+1,l),(l,q+1,l+1)]
for h in range(26):
    a=rng.random()*2*math.pi;b0=len(V);e=.2+rng.random()*.5;q=np.array([math.sin(a)*math.cos(e)*.085,cy+math.sin(e)*.106,cz+math.cos(a)*math.cos(e)*.109]);d=np.array([math.sin(a),.5+rng.random(),math.cos(a)]);side=np.array([math.cos(a),0,-math.sin(a)]);L=.03+rng.random()*.05
    for i in range(6):
        t=i/5
        for g in S:V.append(q+side*g*.0009*(1-t));U.append((0,t));C_.append(np.array([.2,.18,.17]))
        d=d+np.array([rng.random()-.5,-.55,rng.random()-.5])*.55;q=q+d/np.linalg.norm(d)*L/5
        if i:b=b0+i*2;F+=[(b-2,b,b-1),(b,b+1,b-1)]
V=np.array(V);F=np.array(F);W=np.zeros((len(V),len(BN)));W[:,4]=1;Nn=vnorm(V,F);out=V-np.array([0,cy,cz]);fl=(Nn*out).sum(1)<0;Nn[fl]*=-1
ph2=pack(V,Nn,F,np.clip(np.array(C_),0,1),W,np.array(U))
js='window.MONSTER='+__import__('json').dumps({'bones':BN,'pivot':[PV[b] for b in BN],**{k:base64.b64encode(q).decode() for k,q in(('body',pb),('head',ph),('gown',pg),('hair',ph2))}})
open('monster.js','w').write(js);print(len(js))
