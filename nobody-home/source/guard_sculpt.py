src=open('monster.py').read();exec(src[:src.index("# ---------- body ----------")]);q0=src[src.index("# ---------- bones ----------"):];exec(q0[:q0.index("bw=keep(bw,120)")])
import json;hy=2.09;rng=np.random.default_rng(14);c=lambda x,y,z:(x,hy+y,z)
B=[];A=B.append
def tube(pts,rs,k,mat=0,op=0):
    for a,b,r,r2 in zip(pts,pts[1:],rs,rs[1:]):A(cone(tuple(a),tuple(b),r,r2,k,mat,op))
# trunk: nothing left but frame. A cage of ribs, a hollow belly, a spine that has come through
A(ell((0,1.64,-.045),(.150,.200,.105),.02));A(ell((0,1.78,-.06),(.180,.060,.075),.05));A(cone((0,1.45,-.075),(0,1.16,-.045),.040,.046,.05));A(ell((0,1.13,-.03),(.120,.062,.070),.05))
A(ell((0,1.40,.055),(.115,.140,.090),.04,0,1));A(ell((0,1.60,.02),(.105,.150,.080),.02,1,1))                                          # belly gone, chest hollow
A(cone((0,1.80,-.065),(0,1.95,-.005),.050,.040,.05));A(cone((0,1.95,-.005),(0,2.07,.01),.040,.036,.03))
for i in range(17):
    t=i/16;y=1.99-t*.86;z=-.055-.085*math.sin(min(1,t*1.5)*math.pi*.62)+(.05 if t>.75 else 0)*(t-.75)*4;A(ell((0,y,z),(.017,.017,.022),.010,3 if i%2 else 0));A(cone((0,y,z),(0,y-.022,z-.052*(1-.5*abs(t-.4))),.012,.0015,.006,3))
for s in S:
    A(cone((s*.012,1.815,.040),(s*.115,1.850,.015),.013,.011,.012));A(cone((s*.115,1.850,.015),(s*.215,1.825,-.03),.011,.019,.014));A(cone((s*.018,1.82,.035),(s*.034,2.05,.0),.010,.013,.012));A(cone((s*.008,1.85,.025),(s*.012,1.98,.03),.007,.006,.008))
    A(cone((s*.05,1.80,-.125),(s*.170,1.80,-.105),.012,.016,.02));A(cone((s*.05,1.80,-.125),(s*.085,1.56,-.150),.012,.018,.02));A(cone((s*.170,1.80,-.105),(s*.085,1.56,-.150),.013,.015,.02))
    A(cone((s*.045,1.13,.035),(s*.135,1.215,-.005),.017,.023,.02));A(cone((s*.135,1.215,-.005),(s*.10,1.18,-.085),.023,.016,.02))
    for i in range(10):
        y0=1.79-i*.040;W=.120+.040*math.sin((i+1)/10*2.3);D=.100+.022*math.sin((i+1)/10*2.5);drop=.050+.014*i;end=1.42 if i<7 else 1.05-.16*(i-7);last=None
        for j in range(13):
            a=-1.48+(j/12)*(end+1.48);p=(s*math.cos(a)*W,y0-drop*(j/12)+.022*math.sin(j/12*3.1),-.04+math.sin(a)*D)
            if last:A(cone(last,p,.0088,.0088,.0085,0))
            last=p
        if i>6:A(cone(last,(last[0],last[1]-.03-rng.random()*.03,last[2]+.012),.007,.001,.004,3))
    sh,el,wr=(s*.232,1.80,-.03),(s*.318,1.33,-.05),(s*.376,.86,.0)
    A(ell((s*.222,1.810,-.03),(.046,.048,.046),.03));A(cone(sh,el,.027,.018,.03));A(ell((s*.262,1.64,-.012),(.026,.090,.028),.03,tz=-s*.19));A(ell(el,(.029,.036,.032),.014));A(cone((s*.318,1.34,-.075),(s*.335,1.23,-.150),.017,.0015,.010,3))
    A(cone((s*.311,1.31,-.045),(s*.364,.87,-.008),.018,.011,.014));A(cone((s*.329,1.31,-.052),(s*.388,.87,.006),.016,.010,.012));A(ell((s*.334,1.21,-.045),(.022,.080,.022),.02,tz=-s*.12));A(ell((s*.392,.875,-.008),(.013,.014,.014),.008))
    A(cone((s*.376,.865,0),(s*.394,.770,.012),.021,.030,.02))
    for q,(dx,dz,L) in enumerate(((-.012,.052,.165),(.004,.020,.200),(.010,-.014,.195),(.010,-.044,.160))):          # fingers twice the length they should be
        k0=np.array((s*(.394+dx),.770,.012+dz));k1=k0+np.array([s*.018,-L*.42,.026]);k2=k1+np.array([-s*.004,-L*.36,.020]);k3=k2+np.array([-s*.012,-L*.42,.040])
        A(cone(tuple(k0),tuple(k1),.0105,.0080,.008));A(ell(tuple(k1),(.0115,.0115,.0115),.005));A(cone(tuple(k1),tuple(k2),.0080,.0062,.005));A(ell(tuple(k2),(.0088,.0088,.0088),.004));A(cone(tuple(k2),tuple(k3),.0072,.0005,.003,3))
    A(cone((s*.36,.83,.03),(s*.325,.735,.078),.012,.009,.010));A(cone((s*.325,.735,.078),(s*.315,.63,.100),.0085,.0005,.004,3))
    th,kn,an=(s*.088,1.10,-.025),(s*.108,.61,.045),(s*.114,.12,-.05)
    A(cone(th,kn,.046,.028,.03));A(ell((s*.095,.90,-.01),(.042,.13,.046),.03));A(ell(kn,(.036,.044,.040),.016));A(cone(kn,(s*.114,.34,-.075),.026,.019,.02));A(ell((s*.112,.47,-.030),(.026,.09,.032),.02));A(cone((s*.114,.34,-.075),an,.019,.016,.015));A(cone((s*.114,.34,-.075),(s*.116,.30,-.145),.015,.0015,.010,3))
    A(cone(an,(s*.120,.045,.045),.020,.022,.02))
    for q in(-1,0,1):A(cone((s*.120+q*.018,.040,.05),(s*.122+q*.036,.022,.125),.014,.010,.010));A(cone((s*.122+q*.036,.022,.125),(s*.122+q*.045,.006,.185),.0095,.0008,.005,3))
    for i in range(16):                                                                                                                # skin in ribbons off the arms and sides
        t=rng.random();p=np.array(sh)*(1-t)+np.array(el)*t if i%2 else np.array(el)*(1-t)+np.array(wr)*t;L=.05+rng.random()*.13;q_=p+np.array([s*.006,-L,(rng.random()-.5)*.04]);A(cone(tuple(p+np.array([0,0,-.014])),tuple(q_),.0065,.0012,.010))
lo,hi,s_=(-.50,-.01,-.29),(.50,2.12,.22),.0062
d,M=run(B,lo,hi,s_,'dem');nz=gaussian_filter(rng.standard_normal(d.shape).astype(np.float32),2.2);d=d+nz/nz.std()*.0009*(M<2);bm=keep(mesh(d,M,lo,s_,40000),300)
NZ=[gaussian_filter(np.random.default_rng(k).standard_normal((72,)*3).astype(np.float32),q,mode='wrap') for k,q in((1,2.2),(2,2.2),(3,4.0))]
def hide(v,mt,oc,head):
    g=[map_coordinates(q/q.std(),((v+[1,0,1])*f).T,order=1,mode='wrap') for q,f in zip(NZ,(62,100,40))];n0=mt==0;y=v[:,1]-hy;oc3=oc[:,None]
    pal=np.array([[.165,.150,.145],[.022,.004,.004],[.06,.05,.05],[.52,.44,.30],[1,1,.96],[.11,.095,.085],[.24,.022,.020]]);C=pal[np.minimum(mt,6)]
    if head:
        pale=np.array([[.70,.70,.68]]);C=np.where(n0[:,None],pale*(1-.28*u01(g[2],.3,1.3)[:,None]*np.array([[.6,.8,.75]])),C);ve=np.exp(-(np.abs(g[0])/.07)**2)[:,None];C=np.where(n0[:,None],C*(1-.35*ve*np.array([[.7,.75,.45]])),C)
        for q in S:e=np.exp(-((np.hypot(v[:,0]-q*.0335,(y-.112)*1.0)/.034)**2)*1.0)*(v[:,2]>.03);tr=np.exp(-((v[:,0]-q*(.036+.05*np.clip(.1-y,0,.2)))/.0085)**2)*sm(-.06,.06,y)*sm(.115,.09,y)*(v[:,2]>.05);C=np.where(n0[:,None],C*(1-np.clip(.95*e+.75*tr,0,1)[:,None]*np.array([[.93,.96,.96]])),C)
        mo=np.exp(-((np.hypot(v[:,0]*.9,(y+.035)*.62)-.036)/.030)**2)*(v[:,2]>.02);C=np.where(n0[:,None],C*(1-np.clip(mo,0,1)[:,None]*np.array([[.72,.97,.97]])),C);dr=np.clip(g[0]*.5+.2,0,1)*sm(-.05,-.16,y);C=np.where(n0[:,None],C*(1-dr[:,None]*np.array([[.75,.97,.97]])),C)
        nk=sm(-.10,-.20,y)+sm(.03,-.06,v[:,2])*.75;C=np.where(n0[:,None],C*(1-.80*np.clip(nk,0,1)[:,None]),C)
    else:
        raw=np.clip((g[2]-.9)*1.6,0,1)[:,None];C=np.where(n0[:,None],C*(1+.16*np.clip(g[1],-1.5,1.5))[:,None]*(1-raw)+np.array([[.17,.018,.016]])*raw,C);Y=v[:,1];f=sm(1.05,.75,Y)*(np.abs(v[:,0])>.25)+sm(.45,.10,Y)*(np.abs(v[:,0])<.25);C=C*(1-.62*np.clip(f,0,1))[:,None]
    return np.clip(C*(.16+.84*oc3**1.15),0,1)
u01=lambda z,c_,w:np.clip((z-c_)/w*.5+.5,0,1)
body=pack(bm[0],bm[1],bm[2],hide(bm[0],bm[3],bm[4],0),weights(bm[0],'body'));print('body',len(bm[0]),len(bm[2]))
# ---------- the face ----------
H=[];A=H.append
A(ell(c(0,.150,-.018),(.074,.086,.108),.02));A(ell(c(0,.165,-.070),(.062,.078,.082),.05));A(ell(c(0,.095,.040),(.056,.080,.064),.03));A(cone(c(0,-.05,-.005),c(0,.05,.0),.036,.046,.035))
for q in S:                                                                  # brow, cheekbone and eye socket: a skull with skin shrunk on to it
    A(cone(c(q*.006,.134,.098),c(q*.040,.158,.088),.0135,.0145,.012));A(cone(c(q*.040,.158,.088),c(q*.068,.138,.050),.0140,.0110,.012))
    A(cone(c(q*.028,.066,.094),c(q*.062,.082,.066),.0110,.0125,.010));A(cone(c(q*.062,.082,.066),c(q*.075,.098,.005),.0120,.0090,.012))
    A(ell(c(q*.064,.020,.058),(.026,.050,.046),.014,0,1));A(ell(c(q*.074,.140,.030),(.013,.036,.036),.016,0,1))
    A(ell(c(q*.0335,.112,.104),(.0235,.0215,.050),.007,1,1,tz=q*.30));A(ell(c(q*.0335,.110,.066),(.0125,.0125,.0125),.001,4))
    A(ell(c(q*.0065,.064,.112),(.0062,.0165,.030),.003,1,1,tz=-q*.42))
    A(cone(c(q*.074,.104,-.012),c(q*.094,.150,-.062),.011,.002,.010));A(cone(c(q*.074,.092,-.012),c(q*.090,.080,-.045),.008,.002,.008))
A(cone(c(0,.128,.100),c(0,.086,.112),.0065,.0050,.008))                      # the bridge of a nose, and nothing under it
A(cone(c(-.030,.042,.090),c(.030,.042,.090),.012,.012,.012))
for q in S:                                                                  # jaw
    J=[(.066,.044,.010),(.060,-.040,.030),(.044,-.118,.066),(.018,-.150,.096)]
    for a_,b_ in zip(J,J[1:]):A(cone(c(q*a_[0],a_[1],a_[2]),c(q*b_[0],b_[1],b_[2]),.0110,.0105,.010))
A(cone(c(-.018,-.150,.096),c(.018,-.150,.096),.0115,.0115,.010));A(ell(c(0,-.162,.102),(.014,.016,.012),.010));A(ell(c(0,-.095,.022),(.036,.055,.024),.030))
A(ell(c(0,-.052,.080),(.037,.076,.074),.007,1,1));A(ell(c(0,-.04,.022),(.028,.055,.045),.01,1,1))
for i in range(-6,7):x=i*.0068;A(ell(c(x,.012+2.2*x*x,.108-7*x*x),(.009,.013,.030),.004,1,1))
gy=lambda x:.030+2.0*x*x
for i in range(-6,7):
    x=i*.0066;x2=x+.0066;A(cone(c(x,gy(x),.096-7*x*x),c(x2,gy(x2),.096-7*x2*x2),.0070,.0070,.004,6));A(cone(c(x*.60,-.138+3*x*x,.092-6*x*x),c(x2*.60,-.138+3*x2*x2,.092-6*x2*x2),.0070,.0070,.004,6))
LN=[.020,.046,.028,.058,.022,.036,.018,.050,.030,.062,.024]                  # few, long, and none of them match
for i,L in enumerate(LN):
    x=(i-5)*.0078+(rng.random()-.5)*.002;bx=(rng.random()-.5)*.012;A(cone(c(x,gy(x)+.004,.099-7*x*x),c(x+bx*.5,gy(x)-L*.55,.108-7*x*x),.0040,.0028,.0015,3));A(cone(c(x+bx*.5,gy(x)-L*.55,.108-7*x*x),c(x+bx,gy(x)-L,.103-7*x*x),.0028,.0003,.001,3))
    if i%2:x3=x+.004;A(cone(c(x3,gy(x3),.080-7*x3*x3),c(x3,gy(x3)-L*.55,.084-7*x3*x3),.0030,.0003,.001,3))
for i,L in enumerate([.030,.018,.044,.024,.050,.020,.040,.026]):
    x=(i-3.5)*.0076+(rng.random()-.5)*.002;bx=(rng.random()-.5)*.008;A(cone(c(x,-.140+3*x*x,.088-7*x*x),c(x+bx,-.140+3*x*x+L,.094-7*x*x),.0038,.0003,.0015,3))
for q in S:                                                                  # what holds the cheeks together
    for k_ in range(6):y0=.036-k_*.003;x0=.038+k_*.0036;A(cone(c(q*x0,y0,.078-k_*.011),c(q*(x0+.001+rng.random()*.004),-.060-rng.random()*.05,.066-k_*.009),.0032,.0018,.006,6 if k_%2 else 0))
for i in range(18):x=(i-8.5)*.0052;L=.02+rng.random()*.10;A(cone(c(x,-.156+x*x*4,.096-abs(x)*.6),c(x+(rng.random()-.5)*.012,-.156-L,.100-abs(x)*.5),.0036,.0006,.006,6 if i%3 else 0))
last=None                                                                     # the scalp has split from the brow back
for i in range(15):t=i/14;p=(.010*math.sin(t*9),.176+.062*math.sin(t*2.2+.2),.082-.155*t);last and A(cone(c(*last),c(*p),.0055,.0055,.004,1,1));last=p
# horns: they came up through the scalp, and some broke off
def horn(q,base,dirs,r0,m=5):
    p=np.array(base,float);p[0]*=q;N=len(dirs)
    for i,dv in enumerate(dirs):
        dv=np.array(dv,float);dv[0]*=q;n_=p+dv;ra=r0*(1-i/N)**.75+.0012;rb=r0*(1-(i+1)/N)**.75+.0012;A(cone(c(*p),c(*n_),ra*(1.07 if i%2 else .96),rb,.004,m));p=n_
for q in S:
    D=[];ang=.35
    for i in range(22):t=i/21;ang=.55+t*2.5;D.append((.0095+.0075*math.sin(t*3),.0155*math.sin(ang)+.004,-.0165*math.cos(ang)*-1*.0-.0145+.018*t))
    horn(q,(.046,.198,-.020),D,.0235);horn(q,(.060,.172,-.058),[(.0085,.0075-.0012*i,-.0125) for i in range(11)],.0135)
    for bx,by,bz,L in((.026,.218,.034,.034),(.044,.200,.046,.022),(.020,.234,-.010,.046),(.060,.170,.020,.024),(.034,.226,-.050,.044)):A(cone(c(q*bx,by-.01,bz),c(q*bx*1.25,by+L,bz-.012),.0085,.0010,.005,5));A(ell(c(q*bx,by-.006,bz),(.0125,.008,.0125),.006,6))
lo2,hi2=(-.30,hy-.26,-.30),(.30,hy+.44,.19);d2,M2=run(H,lo2,hi2,.0030,'demh');nz=gaussian_filter(rng.standard_normal(d2.shape).astype(np.float32),2.2);x_,y_,z_=np.meshgrid(*[np.arange(d2.shape[i])*.003+lo2[i] for i in range(3)],indexing='ij');Y_=y_-hy
wr=np.sin(Y_*430+np.abs(x_)*150)*np.exp(-((Y_-.172)/.022)**2)*np.clip((z_-.04)/.05,0,1)*.0011+np.sin(np.hypot(np.abs(x_)-.034,Y_-.112)*620)*np.exp(-((np.hypot(np.abs(x_)-.034,Y_-.112)-.040)/.012)**2)*(z_>.03)*.0008
d2=d2+(nz/nz.std()*.00050+wr)*(M2==0);hm=keep(mesh(d2,M2,lo2,.0030,42000),200)
def hw(v):
    X,Y,Z=v.T;y=Y-hy;j=sm(.034+5*X*X*0,.004,y-np.clip(5.0*X*X,0,.03))*sm(-.02,.02,Z);W=np.zeros((len(v),len(BN)));W[:,5]=j;W[:,4]=1-j;nk=sm(-.02,-.07,y)*sm(.035,.0,Z);W*=(1-nk)[:,None];W[:,3]=nk;return W
head=pack(hm[0],hm[1],hm[2],hide(hm[0],hm[3],hm[4],1),hw(hm[0]));print('head',len(hm[0]),len(hm[2]))
PV2=dict(PV);PV2['jaw']=(0,hy+.050,.018)
js='window.DEMON='+json.dumps({'mesh':{'dbody':base64.b64encode(body).decode(),'dhead':base64.b64encode(head).decode()},'model':{'bones':BN,'pivot':[PV2[b] for b in BN],'parts':[['dbody',0,'hide'],['dhead',0,'face']]}});open('guard.js','w').write(js.replace('window.DEMON=','window.GUARD=',1));print(len(js)>>10,'KB')
