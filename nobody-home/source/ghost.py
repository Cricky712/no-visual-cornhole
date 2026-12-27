# the Hostess: an original ghost. Housedress, apron, curlers, dish gloves, and a smile that goes too far round
src=open('demon2.py').read();exec(src[:src.index("# trunk: nothing left")]);exec("NZ=[gaussian_filter(np.random.default_rng(k).standard_normal((72,)*3).astype(np.float32),q,mode='wrap') for k,q in((1,2.2),(2,2.2),(3,4.0))]\nu01=lambda z,c_,w:np.clip((z-c_)/w*.5+.5,0,1)")
SK,IN,TE,DR,GL,HA,RO,CO=0,1,3,4,5,6,7,8     # skin, inside, teeth, dress, gloves, hair, rollers, collar
# ---------- body ----------
A(ell((0,1.67,-.035),(.150,.190,.100),.03,DR));A(ell((0,1.42,-.030),(.112,.170,.082),.05,DR));A(ell((0,1.24,-.030),(.140,.110,.100),.05,DR));A(ell((0,1.80,-.045),(.185,.052,.068),.05,DR))
A(cone((0,1.84,-.050),(0,1.95,-.012),.044,.036,.03,SK))
for s in S:
    A(ell((s*.060,1.665,.018),(.070,.080,.050),.05,DR))
    sh,el,wr=(s*.222,1.80,-.03),(s*.318,1.33,-.05),(s*.376,.86,.0)
    A(ell((s*.226,1.775,-.03),(.070,.078,.070),.03,DR));A(cone((s*.238,1.74,-.032),(s*.268,1.60,-.040),.066,.058,.03,DR));A(cone((s*.266,1.606,-.040),(s*.270,1.585,-.041),.062,.062,.006,CO))
    A(cone((s*.255,1.66,-.04),el,.034,.026,.02,SK));A(ell(el,(.030,.036,.032),.014,SK));A(cone(el,(s*.340,1.16,-.03),.027,.024,.02,SK))
    A(cone((s*.331,1.225,-.038),(s*.341,1.150,-.031),.044,.036,.008,GL));A(cone((s*.341,1.150,-.031),wr,.035,.0225,.02,GL))
    for k_ in range(5):y=1.09-k_*.045;t=(1.33-y)/.47;A(cone((s*(.318+.058*t)-.030,y,-.05+.05*t),(s*(.318+.058*t)+.030,y-.012,-.05+.05*t),.0055,.0055,.010,GL))
    A(cone(wr,(s*.390,.775,.012),.025,.033,.02,GL))
    for q,(dx,dz,L) in enumerate(((-.012,.050,.150),(.004,.020,.175),(.010,-.012,.168),(.010,-.042,.140))):
        k0=np.array((s*(.390+dx),.772,.012+dz));k1=k0+np.array([s*.014,-L*.42,.022]);k2=k1+np.array([-s*.004,-L*.36,.020]);k3=k2+np.array([-s*.012,-L*.40,.034])
        A(cone(tuple(k0),tuple(k1),.0135,.0120,.008,GL));A(cone(tuple(k1),tuple(k2),.0120,.0108,.005,GL));A(cone(tuple(k2),tuple(k3),.0108,.0085,.004,GL))
    A(cone((s*.358,.835,.03),(s*.326,.745,.074),.0150,.0125,.010,GL));A(cone((s*.326,.745,.074),(s*.318,.665,.092),.0125,.0095,.004,GL))
    th,kn,an=(s*.082,1.12,-.02),(s*.102,.62,.030),(s*.108,.12,-.045)
    A(cone(th,kn,.066,.040,.03,SK));A(ell(kn,(.043,.050,.045),.016,SK));A(cone(kn,(s*.106,.42,-.030),.038,.045,.02,SK));A(cone((s*.106,.42,-.030),an,.044,.023,.02,SK));A(ell((s*.108,.115,-.045),(.027,.026,.028),.01,SK))
    if s<0:A(cone(an,(s*.114,.035,.045),.026,.028,.02,SK));A(cone((s*.114,.032,-.075),(s*.114,.030,.05),.027,.034,.02,SK));[A(cone((s*.114+q*.013,.026,.075),(s*.116+q*.016,.016,.128-abs(q)*.010),.0125,.0095,.008,SK)) for q in(-2,-1,0,1,2)]
    else:A(cone((s*.114,.030,-.080),(s*.114,.030,.050),.040,.046,.02,RO));A(ell((s*.114,.050,.070),(.053,.044,.070),.02,RO));A(ell((s*.114,.088,.060),(.024,.018,.022),.006,CO))
# collar and buttons
for s in S:A(ell((s*.052,1.842,.012),(.058,.012,.052),.006,CO,0,.25,-s*.25))
for y in(1.76,1.69,1.62,1.55,1.48):A(ell((0,y,.069 if y>1.6 else .056),(.0075,.0075,.0060),.001,IN))
lo,hi,s_=(-.50,-.01,-.20),(.50,2.0,.20),.0060;d,M=run(B,lo,hi,s_,'gho');nz=gaussian_filter(rng.standard_normal(d.shape).astype(np.float32),2.4)
x_,y_,z_=np.meshgrid(*[(np.arange(d.shape[i])*s_+lo[i]).astype(np.float32) for i in range(3)],indexing='ij');an_=np.arctan2(z_+.03,x_)
d=d+nz/nz.std()*.0006*(M==SK)+(np.sin(an_*17+y_*9)*.0022*np.exp(-((y_-1.38)/.10)**2)+nz/nz.std()*.0008+np.sin(y_*70+an_*5)*.0012*np.exp(-((y_-1.52)/.10)**2))*(M==DR);bm=keep(mesh(d,M,lo,s_,46000),300)
def lat(v,f,j,r):                                                          # little printed flowers, the same on bodice and skirt
    q=v*f;i=np.floor(q);D=np.full(len(v),9.);K=np.zeros(len(v))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for c_ in(-1,0,1):
                p=i+np.array([a,b,c_]);h=np.modf(np.abs(np.sin(p@np.array([[12.9,78.2,37.7],[39.3,11.1,83.1],[73.1,52.2,9.7]]).T)*43758.5))[0];e=np.linalg.norm(q-(p+.5+(h-.5)*j),axis=1)/f;m=e<D;D[m]=e[m];K[m]=h[m,0]
    return np.clip((r-D)/(r*.35),0,1),K
def cloth(v,front):
    base=np.array([.60,.40,.10]);C=np.ones((len(v),3))*base;w,k=lat(v,17,.55,.017);ink=np.where((k>.5)[:,None],np.array([[.62,.17,.10]]),np.array([[.82,.76,.62]]));C=C*(1-w[:,None])+ink*w[:,None];w2,_=lat(v+.3,17,.55,.0065);C=C*(1-w2[:,None]*.8)+np.array([[.24,.32,.16]])*w2[:,None]*.8
    ap=front[:,None];C=C*(1-ap)+np.array([[.74,.68,.60]])*ap;return C
def bcol(v,mt,oc):
    g=[map_coordinates(q/q.std(),((v+[1,0,1])*f).T,order=1,mode='wrap') for q,f in zip(NZ,(62,90,30))];X,Y,Z=v.T
    pal=np.array([[.50,.50,.53],[.02,.005,.008],[0,0,0],[.6,.55,.42],[.6,.4,.1],[.72,.52,.05],[.30,.11,.045],[.28,.50,.42],[.72,.68,.60]]);C=pal[np.minimum(mt,8)]
    sk=(mt==SK)[:,None];ve=np.exp(-(np.abs(g[0])/.09)**2);C=np.where(sk,C*(1-.34*ve[:,None]*np.array([[.75,.55,.35]]))*(1-.35*u01(g[2],.4,1.2)[:,None]*np.array([[.7,.9,.7]])),C);C=np.where(sk,C*(1-.55*sm(.35,.02,Y)[:,None]*np.array([[.7,.9,.95]])),C)
    ap=sm(-.001,.02,Z-.030)*sm(.105,.090,np.abs(X)-.02*(Y<1.36))*sm(1.70,1.68,Y)*(Y>1.0);C=np.where((mt==DR)[:,None],cloth(v,ap),C)
    st=u01(g[1]+.6*g[2],1.15,.5);C=np.where(((mt==DR)|(mt==GL)|(mt==CO))[:,None],C*(1-st[:,None]*.55*np.array([[.55,.66,.74]])),C);C=np.where((mt==GL)[:,None],C*(1-.80*(sm(.86,.70,Y)*u01(g[0],-.2,1.0))[:,None]*np.array([[.55,.95,.95]])),C)
    return np.clip(C*(.22+.78*oc[:,None]**1.15),0,1)
bc=bcol(bm[0],bm[3],bm[4]);bw=weights(bm[0],'body');isd=np.isin(bm[3],(DR,CO,IN));fd=isd[bm[2]].sum(1)>=2
def sub(m):
    f=bm[2][m];u,inv=np.unique(f,return_inverse=True);return pack(bm[0][u],bm[1][u],inv.reshape(f.shape),bc[u],bw[u])
body=sub(~fd);bod=sub(fd);print('body',len(bm[0]),len(bm[2]))
# ---------- skirt: an open bell of cloth with an apron over it ----------
nu,nv=176,64;V_=[];F_=[]
for j in range(nv+1):
    t=j/nv
    for i in range(nu):
        a=i/nu*2*math.pi;ca,sa=math.cos(a),math.sin(a);fl=math.sin(a*11+.6*math.sin(a*3))*(.004+.030*t**1.2)+math.sin(a*23+1.7)*.006*t;hem=.60+.035*math.sin(a*5+1)+.022*math.sin(a*13+.4)+(.05*max(0,math.sin(a*2.0+2.4))**6);y=1.375+(hem-1.375)*t;rx=.120+.205*t**.72+fl;rz=.090+.205*t**.75+fl;V_.append((ca*rx,y,-.030+sa*rz))
for j in range(nv):
    for i in range(nu):p=j*nu+i;q=j*nu+(i+1)%nu;F_+=[(p,p+nu,q),(q,p+nu,q+nu)]
V_=np.array(V_,np.float32);F_=np.array(F_)[:,::-1].copy()
N_=np.zeros_like(V_);fn=np.cross(V_[F_[:,1]]-V_[F_[:,0]],V_[F_[:,2]]-V_[F_[:,0]]);[np.add.at(N_,F_[:,k],fn) for k in range(3)];N_/=np.linalg.norm(N_,axis=1)[:,None]+1e-9
if (N_[:,0]*V_[:,0]).mean()<0:N_=-N_;F_=F_[:,::-1].copy()
X,Y,Z=V_.T;g2=map_coordinates(NZ[2]/NZ[2].std(),((V_+[1,0,1])*22).T,order=1,mode='wrap');g1=map_coordinates(NZ[1]/NZ[1].std(),((V_+[1,0,1])*60).T,order=1,mode='wrap');ap=sm(-.02,.02,Z-.02)*sm(.150,.135,np.abs(X))*(Y>.80+.02*np.cos(X*60));C_=cloth(V_,ap);cr=np.clip(-(np.sin(np.arctan2(Z+.03,X)*11+.6*np.sin(np.arctan2(Z+.03,X)*3))),0,1)*.45*sm(1.35,.8,Y);C_*=(1-cr)[:,None];C_*=(1-u01(g2+.5*g1,.9,.6)*.62*1)[:,None]**1;C_=C_*(1-(sm(.95,.60,Y)*u01(g1,-.4,1.2)*.85)[:,None]*np.array([[.75,.88,.92]]))
W_=np.zeros((len(V_),len(BN)));ix={b:i for i,b in enumerate(BN)};lg=sm(1.15,.72,Y)*.80;R_=sm(-.10,.10,X);left='L';W_[:,ix['hips']]=1-lg;side=np.where(X>0,ix['thR'],ix['thL']);k=lg*(np.abs(X)/(np.abs(X)+.06));W_[:,ix['hips']]=1-k;W_[np.arange(len(V_)),side]+=k
skirt=pack(V_,N_,F_,np.clip(C_,0,1),W_)
# ---------- head ----------
H=[];A=H.append;c=lambda x,y,z:(x,hy+y,z)
A(ell(c(0,.166,-.034),(.081,.088,.104),.012,HA));A(ell(c(0,.095,-.075),(.066,.080,.050),.02,HA))
A(ell(c(0,.108,.075),(.066,.082,.070),.008,HA,1))
A(ell(c(0,.140,-.022),(.073,.088,.100),.02));A(ell(c(0,.158,-.062),(.064,.074,.078),.05));A(ell(c(0,.082,.030),(.056,.076,.060),.03));A(ell(c(0,.170,.030),(.057,.044,.052),.03));A(cone(c(0,-.12,-.026),c(0,.05,-.012),.036,.042,.035))
for q in S:
    A(cone(c(q*.012,.139,.080),c(q*.042,.148,.072),.0085,.0090,.014));A(cone(c(q*.042,.148,.072),c(q*.064,.122,.042),.0090,.0085,.014));A(ell(c(q*.046,.068,.064),(.021,.016,.017),.018,0,0,0,-q*.4));A(cone(c(q*.057,.070,.050),c(q*.072,.090,.0),.0105,.0085,.014))
    A(ell(c(q*.066,.016,.044),(.022,.044,.036),.018,0,1));A(ell(c(q*.034,.108,.092),(.0245,.0200,.028),.010,0,1,0,q*.12));A(ell(c(q*.034,.108,.0655),(.0218,.0214,.0206),.004));A(ell(c(q*.0345,.1075,.0920),(.0170,.0112,.0230),.0020,IN,1,0,q*.10));A(ell(c(q*.034,.108,.0640),(.0172,.0172,.0172),.001,IN,1))
    A(ell(c(q*.0100,.056,.094),(.0070,.0068,.0090),.004));A(ell(c(q*.0062,.0510,.100),(.0032,.0036,.0075),.002,IN,1))
    J=[(.066,.044,.004),(.058,-.018,.020),(.036,-.050,.056),(.012,-.062,.080)]
    for a_,b_ in zip(J,J[1:]):A(cone(c(q*a_[0],a_[1],a_[2]),c(q*b_[0],b_[1],b_[2]),.0125,.0125,.016))
    A(ell(c(q*.076,.096,-.016),(.007,.022,.013),.008,0,0,0,-q*.2))
A(cone(c(0,.128,.080),c(0,.088,.097),.0070,.0062,.008));A(cone(c(0,.088,.097),c(.001,.060,.110),.0062,.0082,.006));A(cone(c(-.012,-.062,.080),c(.012,-.062,.080),.0135,.0135,.010));A(ell(c(0,-.066,.084),(.016,.013,.012),.010));A(ell(c(0,-.030,.034),(.050,.046,.046),.028));A(ell(c(0,.022,.062),(.040,.026,.030),.02))
# the smile: ear to ear, and every tooth the same
mx=lambda t:(math.sin(t*1.22)*.0600,-.012+.046*abs(t)**2.1,.0915-.052*abs(t)**2.3)
ts=[i/12-1 for i in range(25)]
A(ell(c(0,-.012,.040),(.040,.026,.050),.006,IN,1))
for t,u_ in zip(ts,ts[1:]):a_,b_=mx(t),mx(u_);w=.0098*(1-.72*abs(t)**2.5);A(cone(c(*a_),c(*b_),w,w,.002,IN,1))
for t,u_ in zip(ts,ts[1:]):
    a_,b_=mx(t),mx(u_);w=.0100*(1-.70*abs(t)**2.5)
    for e in(-1,1):A(cone(c(a_[0],a_[1]+e*w,a_[2]-.001),c(b_[0],b_[1]+e*w,b_[2]-.001),.0036,.0036,.004,2))
for i in range(-8,9):
    t=i/9.6;x,y,z=mx(t);w=.0098*(1-.72*abs(t)**2.5)
    for e in(-1,1):A(cone(c(x,y+e*(w+.001),z-.010),c(x,y+e*.0012,z-.0085),.0033,.0031,.0012,TE))
# hair: set, pinned, and coming loose
def roll(x,y,z,yaw,L,r):
    dx,dz=math.cos(yaw)*L,math.sin(yaw)*L;A(cone(c(x-dx,y,z-dz),c(x+dx,y,z+dz),r,r,.004,HA));A(cone(c(x-dx*1.22,y,z-dz*1.22),c(x-dx*.96,y,z-dz*.96),r*.80,r*.80,.0015,RO));A(cone(c(x+dx*.96,y,z+dz*.96),c(x+dx*1.22,y,z+dz*1.22),r*.80,r*.80,.0015,RO));[A(cone(c(x-dx*1.3,y,z-dz*1.3),c(x-dx*1.1,y,z-dz*1.1),r*.5,r*.5,.001,IN,1)),A(cone(c(x+dx*1.1,y,z+dz*1.1),c(x+dx*1.3,y,z+dz*1.3),r*.5,r*.5,.001,IN,1))]
for y,z,r in((.222,.046,.0215),(.252,.004,.0225),(.248,-.046,.0225),(.214,-.092,.0210)):
    roll(0,y,z,0,.026,r)
for q in S:
    for x,y,z,w,r in((.058,.190,.030,.55,.0180),(.066,.196,-.018,.25,.0190),(.066,.176,-.066,-.25,.0185),(.076,.128,-.012,1.45,.0165),(.070,.108,-.060,1.2,.0165)):
        if q>0 and y==.128:continue                                   # one has fallen out
        roll(q*x,y,z,q*w,.019,r)
lo2,hi2=(-.125,hy-.20,-.17),(.125,hy+.29,.13);sv=.0018;d2,M2=run(H,lo2,hi2,sv,'ghh');nz=gaussian_filter(rng.standard_normal(d2.shape).astype(np.float32),2.4);x_,y_,z_=np.meshgrid(*[(np.arange(d2.shape[i])*sv+lo2[i]).astype(np.float32) for i in range(3)],indexing='ij');Y_=y_-hy;ax=np.abs(x_);G=lambda a,m,w:np.exp(-((a-m)/w)**2);re=np.hypot(ax-.034,Y_-.107)
wr=np.sin(re*860)*G(re,.036,.011)*(z_>.02)*.0005+np.sin(np.hypot(ax-.066,(Y_-.030)*.7)*640)*G(np.hypot(ax-.060,Y_-.030),.020,.016)*(z_>.0)*.0009
strand=np.sin(np.arctan2(z_+.03,x_)*46+Y_*160+3*nz/nz.std()*.3)*.0009
d2=d2+(nz/nz.std()*.00020+wr)*(M2==0)+strand*(M2==HA);hm=keep(mesh(d2,M2,lo2,sv,62000),200)
def hw(v):
    X,Y,Z=v.T;y=Y-hy;mid=-.012+.046*np.clip(np.abs(X)/.056,0,1)**2.1;j=sm(.0012,-.0012,y-mid)*sm(-.012,.012,Z);W=np.zeros((len(v),len(BN)));W[:,5]=j;W[:,4]=1-j;nk=sm(-.045,-.11,y)*sm(.050,.02,Z);W*=(1-nk)[:,None];W[:,3]=nk;return W
def fcol(v,mt,oc):
    g=[map_coordinates(q/q.std(),((v+[1,0,1])*f).T,order=1,mode='wrap') for q,f in zip(NZ,(80,120,34))];y=v[:,1]-hy;X=np.abs(v[:,0]);Z=v[:,2];n0=(mt==0)[:,None]
    pal=np.array([[.60,.60,.64],[.012,.004,.006],[.40,.035,.040],[.70,.67,.55],[0,0,0],[0,0,0],[.30,.105,.040],[.28,.50,.42],[.7,.7,.6]]);C=pal[np.minimum(mt,8)]
    m=lambda a,c_:np.where(n0,C*(1-np.clip(a,0,1)[:,None]*(1-np.array([c_]))),C)
    C=m(u01(g[2],.3,1.5)*.40,[.74,.74,.86]);C=m(np.exp(-(np.abs(g[0])/.08)**2)*.34,[.55,.48,.66]);e=np.hypot(X-.034,(y-.107)*1.05);C=m(np.exp(-((e-.018)/.0080)**2)*.92*(Z>.02),[.14,.09,.13]);C=m(np.exp(-(e/.036)**2)*.60*(Z>.02),[.36,.30,.42])
    tr=np.exp(-((X-(.034+.10*np.clip(.092-y,0,.06)))/.0045)**2)*sm(.02,.04,y)*sm(.095,.088,y)*(Z>.03)*u01(g[1],-.8,1.4);C=m(tr*.80,[.10,.06,.09])                      # mascara
    C=np.where(n0,C*(1-(np.exp(-((np.hypot(X-.050,y-.058))/.016)**2)*(Z>.03)*.55)[:,None]*(1-np.array([[1.0,.42,.44]]))),C)                                             # rouge, two neat circles
    mid=-.012+.046*np.clip(X/.056,0,1)**2.1;ls=np.exp(-((y-mid)/(.0165*(1-.3*np.clip(X/.06,0,1))))**2)*sm(.070,.060,X)*(Z>.02);C=np.where(n0,C*(1-ls[:,None]*.92)+np.array([[.40,.030,.036]])*ls[:,None]*.92,C);sme=np.exp(-((y-mid-.010)/.010)**2)*(v[:,0]>.03)*u01(g[0],-.2,1)*(Z>.0);C=m(sme*.7,[.75,.10,.12])
    C=m(sm(-.08,-.16,y)*.5,[.5,.45,.5]);hs=(mt==HA)[:,None];C=np.where(hs,C*(.70+.45*u01(np.sin(np.arctan2(Z+.03,v[:,0])*60+y*190),0,1))[:,None],C)
    return np.clip(C*(.12+.88*oc[:,None]**1.2),0,1)
head=pack(hm[0],hm[1],hm[2],fcol(hm[0],hm[3],hm[4]),hw(hm[0]));print('head',len(hm[0]),len(hm[2]))
PV2=dict(PV);PV2['jaw']=(0,hy+.052,-.004)
js='window.DEMON='+json.dumps({'mesh':{k:base64.b64encode(q).decode() for k,q in(('gbody',body),('gbod',bod),('gskirt',skirt),('ghead',head))},'model':{'bones':BN,'pivot':[PV2[b] for b in BN],'parts':[['gbody',0,'hide'],['gbod',0,'cloth'],['gskirt',0,'cloth'],['ghead',0,'face']]}});open('ghost.js','w').write(js);print(len(js)>>10,'KB')
