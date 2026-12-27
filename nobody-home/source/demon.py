src=open('monster.py').read();exec(src[:src.index("# ---------- body ----------")]);q0=src[src.index("# ---------- bones ----------"):];exec(q0[:q0.index("bw=keep(bw,120)")])
import json;hy=2.09;rng=np.random.default_rng(14);c=lambda x,y,z:(x,hy+y,z)
B=[];A=B.append
def tube(pts,rs,k,mat=0,op=0):
    for a,b,r,r2 in zip(pts,pts[1:],rs,rs[1:]):A(cone(tuple(a),tuple(b),r,r2,k,mat,op))
# trunk: nothing left but frame. A cage of ribs, a hollow belly, a spine that has come through
A(ell((0,1.64,-.045),(.150,.200,.105),.02));A(ell((0,1.78,-.06),(.180,.060,.075),.05));A(cone((0,1.45,-.075),(0,1.16,-.045),.040,.046,.05));A(ell((0,1.13,-.03),(.120,.062,.070),.05))
A(ell((0,1.40,.055),(.115,.140,.090),.04,0,1));A(ell((0,1.60,.02),(.105,.150,.080),.02,1,1))                                          # belly gone, chest hollow
A(cone((0,1.80,-.065),(0,1.915,-.022),.050,.034,.05));
for i in range(17):
    t=i/16;y=1.94-t*.81;z=-.055-.085*math.sin(min(1,t*1.5)*math.pi*.62)+(.05 if t>.75 else 0)*(t-.75)*4;A(ell((0,y,z),(.017,.017,.022),.010,3 if i%2 else 0));A(cone((0,y,z),(0,y-.022,z-.052*(1-.5*abs(t-.4))),.012,.0015,.006,3))
for s in S:
    A(cone((s*.012,1.815,.040),(s*.115,1.850,.015),.013,.011,.012));A(cone((s*.115,1.850,.015),(s*.215,1.825,-.03),.011,.019,.014));A(cone((s*.018,1.82,.035),(s*.024,1.93,.010),.010,.013,.012));A(cone((s*.008,1.85,.025),(s*.010,1.92,.022),.007,.006,.008))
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
for i in range(12):x=(i-5.5)*.021;L=.06+rng.random()*.15;A(cone((x,1.10,.03-abs(x)*.25),(x+(rng.random()-.5)*.02,1.10-L,.045-abs(x)*.2),.0085,.0014,.012,0 if i%3 else 1))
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
# a very old dead person, not a mask: loose skin, eyes held too wide, and a mouth that has torn past where it should stop
H=[];A=H.append
A(ell(c(0,.142,-.022),(.076,.092,.104),.02));A(ell(c(0,.160,-.066),(.066,.078,.080),.05));A(ell(c(0,.088,.032),(.060,.082,.064),.03));A(ell(c(0,.172,.030),(.060,.046,.056),.03));A(cone(c(0,-.07,-.018),c(0,.05,-.01),.036,.046,.035))
for q in S:
    A(cone(c(q*.010,.140,.084),c(q*.042,.150,.076),.0110,.0120,.014));A(cone(c(q*.042,.150,.076),c(q*.066,.124,.044),.0115,.0100,.014))             # brow
    A(ell(c(q*.047,.070,.066),(.022,.017,.018),.018,0,0,tz=-q*.35));A(cone(c(q*.058,.072,.054),c(q*.074,.092,.0),.0115,.0090,.014))                    # cheekbone
    A(ell(c(q*.066,.012,.052),(.024,.046,.040),.018,0,1));A(ell(c(q*.076,.140,.024),(.012,.036,.034),.018,0,1))                                         # sunk cheek, temple
    A(ell(c(q*.034,.108,.092),(.0265,.0230,.032),.010,0,1,tz=q*.16))                                                                                  # socket
    A(ell(c(q*.034,.108,.0655),(.0222,.0218,.0212),.004))                                                                                             # lids, stretched round the ball
    A(ell(c(q*.0345,.1065,.0920),(.0160,.0108 if q>0 else .0122,.0230),.0020,1,1,tz=-q*.16));A(ell(c(q*.034,.108,.0640),(.0172,.0172,.0172),.001,1,1))
    for k_,(dy,rx,dz) in enumerate(((-.0240,.022,.0850),(-.0320,.026,.0815))):                                                                          # bags
        P_=[c(q*(.034+rx*math.cos(a)),.108+dy*math.sin(a)*1.0,dz-.55*rx*abs(math.cos(a))**2) for a in np.linspace(.25,math.pi-.25,8)]
        for a_,b_ in zip(P_,P_[1:]):A(cone(a_,b_,.0036,.0036,.006))
    A(ell(c(q*.0110,.054,.096),(.0075,.0075,.0100),.004));A(ell(c(q*.0072,.0475,.102),(.0038,.0055,.0110),.002,1,1))                                    # nostril
    A(ell(c(q*.080,.098,-.018),(.007,.026,.015),.008,0,0,tz=-q*.2));A(ell(c(q*.086,.100,-.012),(.004,.015,.008),.004,0,1))                             # ear
A(cone(c(0,.130,.082),c(0,.088,.101),.0075,.0068,.008));A(cone(c(0,.088,.101),c(.002,.058,.116),.0068,.0088,.006))                                     # thin long nose
A(cone(c(-.030,.040,.080),c(.030,.040,.080),.013,.013,.014))
for q in S:                                                                                                                                         # jaw, dragged down and a little to one side
    J=[(.068,.044,.004),(.062,-.036,.024),(.046,-.104,.056),(.020,-.132,.080)]
    for a_,b_ in zip(J,J[1:]):A(cone(c(q*a_[0],a_[1],a_[2]),c(q*b_[0],b_[1],b_[2]),.0130,.0125,.014))
A(cone(c(-.020,-.132,.080),c(.020,-.132,.080),.0135,.0135,.012));A(ell(c(0,-.146,.084),(.018,.016,.014),.012));A(ell(c(0,-.088,.014),(.040,.056,.026),.030))
A(ell(c(0,-.040,.078),(.0415,.070,.070),.009,1,1));A(ell(c(0,-.034,.020),(.030,.052,.044),.01,1,1))
for q in S:A(ell(c(q*.044,-.012,.066),(.016,.030,.030),.008,1,1,tz=q*.35))                                                                           # the corners have gone back into the cheeks
R_=[(math.cos(a),math.sin(a)) for a in np.linspace(0,2*math.pi,29)]                                                                                 # lips: a thin stretched rim
L_=[c(.043*x+.0,-.040+.070*y,.090-.030*x*x-.012*(y<0)*-y) for x,y in R_]
for a_,b_ in zip(L_,L_[1:]):A(cone(a_,b_,.0056,.0056,.006))
gy=lambda x:.026-2.2*x*x
for x in np.linspace(-.032,.032,9):A(ell(c(x,gy(x)+.002,.082-9*x*x),(.0062,.0065,.006),.004,6))                                                      # gums, and the few teeth still in them
for x,L,w_ in((-.026,.013,.0040),(-.0165,.019,.0046),(-.0065,.016,.0050),(.0125,.021,.0046),(.0280,.012,.0038)):
    z=.084-9*x*x;A(cone(c(x,gy(x),z),c(x*.98,gy(x)-L*.6,z+.002),w_,w_*.92,.0015,3));A(cone(c(x*.98,gy(x)-L*.6,z+.002),c(x*.95+.001,gy(x)-L,z+.001),w_*.92,w_*.80,.0015,3))
for x,L,w_ in((-.020,.015,.0040),(-.004,.012,.0042),(.0165,.018,.0040)):
    z=.076-9*x*x;A(cone(c(x,-.112,z),c(x*1.03,-.112+L,z+.001),w_,w_*.80,.0015,3))
A(ell(c(.002,-.092,.050),(.021,.012,.036),.008,6))                                                                                                    # what is left of a tongue
for q in S:                                                                                                                                         # skin pulled in ropes from the cheekbones to the jaw
    for k_ in range(6):
        t=k_/5;x0=.042+.019*t;z0=.076-.040*t;P_=[(q*x0,.058-.006*k_*.4,z0),(q*(x0+.002),.010,z0-.008),(q*(x0-.002),-.050,z0-.012),(q*(x0-.012),-.105,z0-.008)]
        for a_,b_ in zip(P_,P_[1:]):A(cone(c(*a_),c(*b_),-0+.0030,.0032,.011))
    for k_ in range(3):x=q*(.012+.013*k_);A(cone(c(x,-.140,.066-.012*k_),c(x*.8,-.23,.018-.006*k_),.0055,.0050,.012))                                 # neck cords
    A(cone(c(q*.034,.196,.030),c(q*.043,.232,.020),.0125,.0072,.006,5));A(cone(c(q*.043,.232,.020),c(q*.049,.243 if q>0 else .262,.010),.0072,.0050 if q>0 else .0010,.003,5)) # two stumps where horns were
lo2,hi2=(-.125,hy-.27,-.20),(.125,hy+.29,.15);sv=.0019;d2,M2=run(H,lo2,hi2,sv,'demh');nz=gaussian_filter(rng.standard_normal(d2.shape).astype(np.float32),2.6);n3=gaussian_filter(rng.standard_normal(d2.shape).astype(np.float32),(1.2,3.5,1.6));n6=gaussian_filter(rng.standard_normal(d2.shape).astype(np.float32),9)
x_,y_,z_=np.meshgrid(*[(np.arange(d2.shape[i])*sv+lo2[i]).astype(np.float32) for i in range(3)],indexing='ij');Y_=y_-hy;ax=np.abs(x_);n6/=n6.std()
G=lambda a,m,w:np.exp(-((a-m)/w)**2);fr=np.clip((z_-.02)/.04,0,1);re=np.hypot(ax-.034,Y_-.108)
wr=np.sin(Y_*760+n6*1.5+ax*30)*G(Y_,.178,.026)*fr*.0011                                          # forehead
wr+=np.sin(re*900+n6*1.2)*G(re,.036,.012)*fr*.0008                                              # rings round the eyes
wr+=np.sin(np.arctan2(Y_-.108,ax-.034)*16+n6)*G(re,.036,.014)*(ax>.040)*np.clip((z_)/.03,0,1)*.0009  # crow's feet
wr+=np.sin(ax*950+Y_*160+n6*1.8)*G(Y_,-.02,.075)*np.clip((ax-.040)/.01,0,1)*np.clip((z_-.005)/.03,0,1)*.0006   # cheeks, pulled long
wr+=np.sin(np.arctan2(Y_+.040,x_)*34+n6)*G(np.hypot(x_/.043,(Y_+.04)/.070),1.24,.16)*np.clip((z_-.03)/.03,0,1)*.0010   # puckers round the mouth
d2=d2+(nz/nz.std()*.00034+n3/n3.std()*.00026+n6*.0007+wr)*(M2==0);hm=keep(mesh(d2,M2,lo2,sv,64000),300)
def hw(v):
    X,Y,Z=v.T;y=Y-hy;j=sm(.012,-.022,y)*sm(-.02,.02,Z);W=np.zeros((len(v),len(BN)));W[:,5]=j;W[:,4]=1-j;nk=sm(-.05,-.13,y)*sm(.035,.0,Z);W*=(1-nk)[:,None];W[:,3]=nk;return W
def fcol(v,mt,oc):
    g=[map_coordinates(q/q.std(),((v+[1,0,1])*f).T,order=1,mode='wrap') for q,f in zip(NZ,(70,120,34))];y=v[:,1]-hy;X=np.abs(v[:,0]);n0=(mt==0)[:,None]
    pal=np.array([[.68,.70,.62],[.012,.006,.006],[.06,.05,.05],[.60,.56,.40],[1,1,.96],[.075,.066,.058],[.13,.030,.030]]);C=pal[np.minimum(mt,6)]
    m=lambda a,c_:np.where(n0,C*(1-np.clip(a,0,1)[:,None]*(1-np.array([c_]))),C)
    C=m(u01(g[2],.2,1.6)*.45,[.72,.80,.78]);C=m(np.exp(-(np.abs(g[0])/.09)**2)*.40,[.45,.62,.66]);C=m(u01(g[1],1.3,.8)*.6,[.50,.42,.34])                 # mottling, veins under it, age spots
    e=np.hypot(X-.034,(y-.107)*1.05);C=m(np.exp(-((e-.018)/.0085)**2)*.93*(v[:,2]>.02),[.13,.10,.12]);C=m(np.exp(-(e/.040)**2)*.40*(v[:,2]>.02),[.42,.42,.50])
    mo=np.hypot(v[:,0]/.043,(y+.040)/.070);C=m(np.exp(-((mo-1.0)/.20)**2)*.88*(v[:,2]>.02),[.22,.10,.10]);C=m(sm(-.07,-.17,y)*(X<.03)*u01(g[0],.1,1.2)*.9,[.12,.05,.05])
    C=m(np.exp(-((X-.052)/.020)**2)*sm(-.10,-.03,y)*sm(.07,.03,y)*.45,[.40,.44,.48]);C=m(sm(.21,.25,y)*.4+sm(.03,-.05,v[:,2])*.5,[.45,.46,.44]);C=m(sm(-.13,-.21,y)*.85,[.20,.20,.20])
    return np.clip(C*(.10+.90*oc[:,None]**1.3),0,1)
head=pack(hm[0],hm[1],hm[2],fcol(hm[0],hm[3],hm[4]),hw(hm[0]));print('head',len(hm[0]),len(hm[2]))
PV2=dict(PV);PV2['jaw']=(0,hy+.046,.004)
js='window.DEMON='+json.dumps({'mesh':{'dbody':base64.b64encode(body).decode(),'dhead':base64.b64encode(head).decode()},'model':{'bones':BN,'pivot':[PV2[b] for b in BN],'parts':[['dbody',0,'hide'],['dhead',0,'face']]}});open('demon2.js','w').write(js);print(len(js)>>10,'KB')
