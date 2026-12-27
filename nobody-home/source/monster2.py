src=open('monster.py').read();exec(src.split("js='window.MONSTER='")[0])
import json
S=(-1,1);c=lambda x,y,z:(x,hy+y,z)
body0,head0,gown0,hair0=pb,ph,pg,ph2;D0=(d.copy(),d2.copy())
def sculpt(P,lo,hi,s,n,nm,wr=None):
    d_,M_=run(P,lo,hi,s,nm)
    if wr is not None:d_=d_+wr(d_,M_,lo,s)
    return keep(mesh(d_,M_,lo,s,n),60)
def grain(amp):
    def f(d_,M_,lo,s):nz=gaussian_filter(rng.standard_normal(d_.shape).astype(np.float32),2.2);return nz/nz.std()*amp*(M_==0)
    return f
lo2,hi2=(-.105,hy-.24,-.085),(.105,hy+.275,.19)
# ---------- the Nursemaid: a face that ran like a candle ----------
H=[];A=H.append
A(ell(c(0,.155,.035),(.078,.100,.100),.02));A(ell(c(0,.10,.055),(.068,.090,.072),.03));A(cone(c(0,-.03,.02),c(0,.06,.03),.040,.05,.04))
A(ell(c(0,.0,.055),(.056,.075,.055),.04));A(ell(c(0,-.085,.078),(.036,.040,.034),.035))
for q in S:A(cone(c(q*.012,.150,.130),c(q*.058,.140,.106),.012,.011,.02));A(cone(c(q*.040,.075,.112),c(q*.068,.09,.07),.013,.011,.02));A(ell(c(q*.078,.105,.012),(.008,.027,.016),.006))
A(cone(c(0,.125,.132),c(.004,.070,.142),.008,.011,.014))
A(ell(c(.004,-.020,.112),(.023,.058,.055),.010,1,1,tz=.10))                                           # long sagging mouth
A(ell(c(.034,.114,.134),(.0265,.0265,.032),.010,2,1));A(ell(c(.034,.113,.104),(.0195,.0195,.0195),.002,4))   # one lidless eye
A(ell(c(-.034,.112,.120),(.020,.022,.018),.018,0));A(ell(c(-.036,.098,.140),(.013,.006,.012),.010,2,1))      # the other is sealed over
for i in range(34):                                                                                    # wax runs
    x=(rng.random()-.5)*.125;fr=math.sqrt(max(0,1-(x/.078)**2));y0=.02+rng.random()*.17;z=.045+.088*fr-(.02 if y0>.15 else 0)-.012*(y0<.06);L=.05+rng.random()*.11;r=.0045+rng.random()*.0055
    if abs(x-.034)<.024 and y0>.08:continue
    if abs(x-.004)<.028 and y0-L<.03:L=max(.02,y0-.045)
    p1=c(x*1.03+(rng.random()-.5)*.008,y0-L,z+.004-.10*max(0,.05-(y0-L))*.35);A(cone(c(x,y0,z-.006),p1,r*.8,r,.014));A(ell(p1,(r*1.25,r*1.7,r*1.25),.006))
for x,r in((-.010,.0032),(.004,.0040),(.017,.0028)):A(cone(c(x,.040,.128),c(x+.004,-.080,.108),r*1.5,r,.007))    # strings across the mouth
for i in range(7):x=(i-3)*.0145;L=.03+rng.random()*.075;A(cone(c(x,-.105,.092-abs(x)*.5),c(x*1.05,-.115-L,.092-abs(x)*.5),.0075,.0032,.010));A(ell(c(x*1.05,-.115-L,.092-abs(x)*.5),(.0048,.0068,.0048),.004))
for i in range(6):A(cone(c(-.013+i*.0066,.036,.128),c(-.013+i*.0066,.020-rng.random()*.006,.128),.0036,.0028,.0015,3))
nh=sculpt(H,lo2,hi2,.0030,26000,'nurse',grain(.00022))
Cn=color(nh[3],nh[4],nh[0],'body');k=(nh[3]==0)[:,None];Cn=np.where(k,np.array([[.97,.92,.78]])*(.30+.70*nh[4][:,None]**1.2)*(1-.35*(1-nh[4][:,None])*np.array([[0,.5,.9]])),Cn)
sc=np.exp(-((nh[0][:,1]-hy+.02)/.07)**2)*np.exp(-(nh[0][:,0]/.04)**2)*(nh[0][:,2]>.05);Cn=np.where(k,Cn*(1-sc[:,None]*np.array([[.25,.6,.6]])),Cn);Cn=np.where((nh[3]==4)[:,None],np.array([[.95,.93,.85]]),Cn)
Cn[(nh[3]==4)&(np.hypot(nh[0][:,0]-.034,nh[0][:,1]-hy-.113)<.0058)]=[.03,.02,.02]
nurse_head=pack(nh[0],nh[1],nh[2],np.clip(Cn,0,1),weights(nh[0],'head'))
# uniform: narrower, shorter, cuffed
seg=src[src.index("# ---------- mourning dress"):src.index("# ---------- hair: scraped")]
seg=seg.replace("(1.18,.215,.185),(1.0,.285,.27),(.7,.355,.35),(.4,.415,.415),(.06,.475,.475)","(1.18,.195,.165),(1.0,.235,.215),(.7,.285,.275),(.45,.315,.31),(.24,.335,.33)")
exec(seg);nurse_dress=pg;c=lambda x,y,z:(x,hy+y,z);PR=(ys.copy(),tot.copy(),[p[1] for p in prof],[p[2] for p in prof])
V=[];U=[];F=[]
def sheet(y0,y1,aw,nu,nv,v0,v1,off):
    b0=len(V)
    for i in range(nv+1):
        t=i/nv;y=y0+(y1-y0)*t;rx=np.interp(-y,-PR[0],PR[2]);rz=np.interp(-y,-PR[0],PR[3]);sk=np.clip((1.24-y)/1.15,0,1)
        for j in range(nu+1):
            s_=j/nu*2-1;a=s_*aw(t);f_=(math.sin(a*11+t*3)*.5+math.sin(a*17+1)*.4)*(.003+.026*sk)+off+.030*sk;V.append((math.sin(a)*(rx+f_),y,-.022+math.cos(a)*(rz+f_)-.05*sk));U.append((j/nu,v0+(v1-v0)*t))
    for i in range(nv):
        for j in range(nu):k_=b0+i*(nu+1)+j;l=k_+nu+1;F.extend([(k_,l,k_+1),(l,l+1,k_+1)])
sheet(1.75,1.27,lambda t:.52+.25*t,14,12,.0,.35,.014);sheet(1.29,.36,lambda t:.95+.22*t,34,22,.35,1,.016);sheet(1.31,1.25,lambda t:3.14,60,2,.30,.34,.019)
V=np.array(V);F=np.array(F);Y=V[:,1];Wg=np.zeros((len(V),len(BN)));a=sm(1.18,1.28,Y);b=sm(1.38,1.52,Y);lg=sm(1.05,.2,Y)*.42;sd=sm(-.2,.2,V[:,0]);Wg[:,1]=a*(1-b);Wg[:,2]=a*b;Wg[:,0]=(1-a)*(1-lg);Wg[:,BN.index('thL')]=(1-a)*lg*(1-sd);Wg[:,BN.index('thR')]=(1-a)*lg*sd
nurse_apron=pack(V,vnorm(V,F),F,np.ones((len(V),3))*.92,Wg,np.array(U))
# folded cap, scorched, half sunk in the wax
V=[];U=[];F=[]
for lay,(h0,h1,rr) in enumerate(((.205,.262,1.0),(.200,.236,1.05))):
    b0=len(V);nu,nv=36,5
    for i in range(nv+1):
        t=i/nv
        for j in range(nu+1):
            a=(j/nu*2-1)*2.0;y=h0+(h1-h0)*t-.035*(abs(a)/2)**2;k_=math.sqrt(max(.05,1-((min(y,.24)-.155)/.112)**2));V.append((math.sin(a)*(.083*k_*rr+.012*t+.004),hy+y,.034+math.cos(a)*(.105*k_*rr+.014*t+.004)));U.append((j/nu,.04+.2*t))
    for i in range(nv):
        for j in range(nu):k_=b0+i*(nu+1)+j;l=k_+nu+1;F+=[(k_,k_+1,l),(l,k_+1,l+1)]
V=np.array(V);F=np.array(F);W=np.zeros((len(V),len(BN)));W[:,4]=1;Nn=vnorm(V,F);out=V-np.array([0,hy+.1,.03]);Nn[(Nn*out).sum(1)<0]*=-1
nurse_cap=pack(V,Nn,F,np.ones((len(V),3))*.85,W,np.array(U))
# ---------- the Severed Head ----------
HB=['root','jaw','t1','t2','t3','t4'];HP=[(0,hy+.05,.03),(0,hy+.045,.03),(0,hy-.10,.0),(0,hy-.28,-.03),(0,hy-.46,-.05),(0,hy-.64,-.05)]
H=[];A=H.append
A(ell(c(0,.150,.030),(.084,.098,.104),.02));A(ell(c(0,.100,.052),(.066,.080,.066),.03));A(cone(c(0,-.06,.0),c(0,.06,.03),.044,.055,.04));A(ell(c(0,-.034,.062),(.056,.046,.054),.025));A(ell(c(0,-.092,.100),(.020,.026,.022),.030))
for q in S:
    A(cone(c(q*.010,.160,.133),c(q*.064,.150,.104),.014,.012,.014));A(cone(c(q*.050,.074,.102),c(q*.076,.094,.064),.009,.012,.012));A(cone(c(q*.074,.092,.068),c(q*.080,.105,.015),.012,.010,.014))
    A(ell(c(q*.084,.10,.008),(.007,.030,.019),.006));A(cone(c(q*.066,.03,.04),c(q*.045,-.055,.075),.014,.013,.02))
A(ell(c(0,.060,.096),(.028,.024,.018),.02))
A(ell(c(0,.0,.055),(.050,.036,.052),.010,1,1))
for i in range(-9,10):x=.0078*i;A(ell(c(x,-.012+.00062*i*i,.135-.00085*i*i),(.012,.0205-.0006*abs(i),.034),.005,1,1))   # the grin, ear to ear
for q in S:
    A(ell(c(q*.0345,.118,.134),(.0285,.0245,.034),.010,2,1,tz=q*.35));A(ell(c(q*.0345,.116,.103),(.0165,.0165,.0165),.002,4));A(ell(c(q*.0080,.080,.150),(.0075,.0150,.022),.004,1,1,tz=-q*.3));A(ell(c(q*.086,.150,.085),(.018,.035,.035),.02,0,1));A(ell(c(q*.078,.042,.084),(.020,.026,.028),.012,0,1))
for i in range(-8,8):A(cone(c(.0078*i,.0125+.00062*i*i,.119-.00085*i*i),c(.0078*(i+1),.0125+.00062*(i+1)**2,.119-.00085*(i+1)**2),.0085,.0085,.012,1))
for i in range(-7,8,2):A(cone(c(.0078*i,.0125+.00062*i*i,.117-.00085*i*i),c(.0070*i,.032,.085),.009,.012,.012,1))
for up in(1,0):
    for i in range(23):
        k_=(i-11)*.72+(0 if up else .36);x=.0078*k_;y=-.012+.00062*k_*k_;z=.128-.00085*k_*k_;g_=.0205-.0004*abs(k_);L=(.45+rng.random()*.45)*g_;s_=1 if up else -1;A(cone(c(x,y+s_*(g_+.002),z),c(x*1.01+(rng.random()-.5)*.003,y+s_*(g_-L),z+.003),.0034,.0007,.0012,3))
for i in range(15):a=i/15*2*math.pi;x,z=math.sin(a)*.040,.0+math.cos(a)*.040;A(cone(c(x,-.05,z),c(x*1.05,-.095-rng.random()*.05,z*1.05),.010,.002,.010,0 if i%3 else 1))
A(ell(c(0,-.115,.0),(.034,.045,.034),.008,1,1))
def wr2(d_,M_,lo,s):
    x,y,z=np.meshgrid(*[np.arange(d_.shape[i])*s+lo[i] for i in range(3)],indexing='ij');y=y-hy;yy=y+.012-.00062*(x/.0078)**2;w=np.sin(yy*520)*np.exp(-((np.abs(yy)-.034)/.017)**2)*(z>.03)*.0011+np.sin(y*480+np.abs(x)*170)*np.exp(-((y-.19)/.024)**2)*np.clip((z-.06)/.05,0,1)*.0011
    return grain(.00055)(d_,M_,lo,s)+w*(M_==0)
hh=sculpt(H,(-.11,hy-.18,-.09),(.11,hy+.262,.19),.0030,28000,'fly',wr2)
def cfly(m,oc,v):
    C=color(np.minimum(m,4),oc,v,'body');y=v[:,1]-hy;yy=y+.012-.00062*(v[:,0]/.0078)**2;g=np.exp(-(yy/.026)**2)*(v[:,2]>.03);n0=(m==0)[:,None];C=np.where(n0,C*np.array([[.62,.70,.72]]),C);C=np.where(n0,C*(1-g[:,None]*np.array([[.3,.78,.78]])),C)
    for q in S:e=np.exp(-(np.hypot(v[:,0]-q*.0345,y-.115)/.034)**2);C=np.where(n0,C*(1-.7*e[:,None]*np.array([[.7,1,.95]])),C)
    for q in S:C[(m==4)&(np.hypot(v[:,0]-q*.0345,y-.116)<.0052)]=[.03,.02,.02]
    nk=sm(-.03,-.10,y);return np.clip(np.where(n0,C*(1-nk[:,None]*np.array([[.45,.88,.88]])),C),0,1)
v=hh[0];y=v[:,1]-hy;yy=y+.012-.00062*(v[:,0]/.0078)**2;j=np.clip(sm(.004,-.006,yy),0,1)*sm(-.005,.035,v[:,2]);W=np.zeros((len(v),6));W[:,1]=j;W[:,0]=1-j;fly_head=pack(v,hh[1],hh[2],cfly(hh[3],hh[4],v),W)
T=[];A=T.append;sp=lambda t:(.018*math.sin(t*5),hy-.07-.78*t,-.004-.055*math.sin(t*2.6))
for i in range(19):t=i/18;p=sp(t);r=.0165*(1-.45*t);A(ell(p,(r*1.1,.0155*(1-.25*t),r),.007,3));A(cone(p,(p[0],p[1]-.012,p[2]-.034*(1-.4*t)),.0055,.0035,.006,3));[A(cone(p,(p[0]+q*.030*(1-.4*t),p[1]-.004,p[2]-.006),.0055,.0035,.006,3)) for q in S]
for i in range(18):A(cone(sp(i/18),sp((i+1)/18),.008*(1-.4*i/18),.008*(1-.4*(i+1)/18),.004,1))
tr=lambda t:(-.006+.02*math.sin(t*4),hy-.06-.36*t,.030+.02*math.sin(t*3))
for i in range(13):A(cone(tr(i/13),tr((i+1)/13),.0125,.0125,.003,5));A(ell(tr(i/13),(.0148,.0045,.0148),.002,5))
def gut(ph_,r0,L,rad,turn):
    last=None
    for i in range(40):
        t=i/39;a=ph_+t*turn;q=(math.sin(a)*rad*(.35+t),hy-.08-L*t+.03*math.sin(t*19),.01+math.cos(a)*rad*(.35+t)*.8)
        if last:A(cone(last,q,r0*(1+.15*math.sin(t*40)),r0*(1+.15*math.sin(t*40+1)),.004,5))
        last=q
gut(.5,.0115,.42,.062,11);gut(3.4,.0095,.52,.055,-9)
for h in range(15):
    a=rng.random()*6.28;last=None;L=.25+rng.random()*.6;w_=rng.random()*6;r0=.0030+rng.random()*.003
    for i in range(15):
        t=i/14;r=.030+.040*t;q=(math.sin(a+t*1.2)*r+.014*math.sin(t*9+w_),hy-.06-L*t,math.cos(a+t*1.2)*r+.012*math.cos(t*8+w_))
        if last:A(cone(last,q,r0*(1-.75*(t-.07)),r0*(1-.75*t)+.0008,.004,1 if h%3 else 5))
        last=q
tl=sculpt(T,(-.13,hy-.90,-.13),(.13,hy-.03,.13),.0042,26000,'tail')
v=tl[0];oc=tl[4][:,None];C=np.array([[.6,.5,.4],[.30,.035,.035],[.1,.06,.06],[.74,.66,.50],[.9,.9,.9],[.52,.17,.15]])[np.minimum(tl[3],5)]*(.25+.75*oc);C*=(1-.45*sm(hy-.5,hy-.9,v[:,1]))[:,None];pv=np.array([p[1] for p in HP]);W=np.zeros((len(v),6));y=v[:,1];ws=[1-sm(hy-.08,hy-.16,y)]
for i,(a_,b_) in enumerate(((-.08,-.26),(-.26,-.44),(-.44,-.62),(-.62,-.80))):W[:,2+i]=sm(hy+a_,hy+a_-.10,y)*(1-(sm(hy+b_,hy+b_-.10,y) if i<3 else 0))
W[:,0]=np.clip(1-W.sum(1),0,1);fly_tail=pack(v,tl[1],tl[2],np.clip(C,0,1),W)
# ---------- the Seamstress: sewn shut, then torn open ----------
def seam(opened):
    global H,A
    H=[];A=H.append;rs=np.random.default_rng(11)
    A(ell(c(0,.155,.035),(.079,.102,.101),.02));A(ell(c(0,.10,.055),(.067,.090,.072),.03));A(cone(c(0,-.03,.02),c(0,.06,.03),.040,.05,.04));A(ell(c(0,.0,.058),(.056,.070,.056),.04));A(ell(c(0,-.068,.088),(.026,.026,.028),.03))
    for q in S:A(cone(c(q*.012,.150,.130),c(q*.060,.142,.106),.011,.010,.014));A(cone(c(q*.044,.078,.110),c(q*.073,.094,.066),.011,.010,.012));A(ell(c(q*.078,.105,.012),(.008,.027,.016),.006));A(ell(c(q*.080,.045,.080),(.017,.034,.030),.018,0,1))
    A(cone(c(0,.128,.130),c(0,.076,.144),.0075,.0105,.013));A(ell(c(-.006,.072,.150),(.003,.004,.006),.003,1,1));A(ell(c(.006,.072,.150),(.003,.004,.006),.003,1,1))
    th=lambda p,q_,r=.0017:A(cone(c(*p),c(*q_),r,r,.0012,2))
    my=lambda x:.018+3.2*x*x;mz=lambda x:.1285-9.5*x*x
    if opened:
        for q in S:
            A(ell(c(q*.0335,.114,.134),(.0265,.0225,.032),.006,1,1));A(ell(c(q*.0335,.112,.111),(.0172,.0172,.0172),.002,4))
            for i in range(6):x=q*.0335+(i-2.5)*.0085;L=.005+rs.random()*.011;y0=.135-abs(i-2.5)*.0022;A(cone(c(x,y0+.004,.126),c(x+(rs.random()-.5)*.008,y0-L,.137),.0042,.0012,.004,1 if i%2 else 0));th((x,y0+.008,.128),(x+.004,y0-L*1.2,.141),.0013)
        for q in S:
            for a_,b_ in zip(J,J[1:]):A(cone(c(q*a_[0],a_[1]+.012,a_[2]),c(q*b_[0],b_[1]+.012,b_[2]),.0135,.0135,.018))
        A(cone(c(-.022,-.138,.110),c(.022,-.138,.110),.0155,.0155,.014));A(ell(c(0,-.085,.045),(.045,.055,.030),.035))
        A(ell(c(0,-.030,.104),(.040,.074,.062),.008,1,1))
        for i in range(-6,7):x=i*.0074;A(ell(c(x,.018+2.4*x*x,.126-8*x*x),(.010,.013,.028),.005,1,1))
        for i in range(9):x=(i-4)*.0088;A(cone(c(x,.034,.114-6*x*x),c(x*1.02,.012-rs.random()*.009,.118-6*x*x),.0044,.0026,.0015,3));A(cone(c(x*.72,-.126,.112-6*x*x),c(x*.74,-.104+rs.random()*.008,.114-6*x*x),.0042,.0024,.0015,3))
        for i in range(12):x=(i-5.5)*.0083;y0=.034+1.5*x*x;L=.012+rs.random()*.035;A(cone(c(x,y0,.122-8*x*x),c(x+(rs.random()-.5)*.008,y0-L,.128-8*x*x),.0042,.0010,.005,1 if i%3 else 0));th((x+.002,y0+.004,.128-8*x*x),(x+.006*(rs.random()-.5),y0-L*1.5-.01,.133-8*x*x),.0013)
        for q in S:
            for y0,x0 in((-.0,.047),(-.03,.049),(-.055,.045)):A(cone(c(q*x0,.036,.088),c(q*x0*.98,y0-.045,.080),.0044,.0038,.007,1))
    else:
        for q in S:
            A(ell(c(q*.0335,.115,.112),(.0245,.0205,.0185),.008));
            for i in range(-5,6):x=q*.0335+i*.0044;A(ell(c(x,.108+.00016*i*i,.1305-.00016*i*i),(.0042,.0026,.0065),.003,1,1))
            for i in range(-2,3):x=q*.0335+i*.0082;z=.1325-.0009*i*i;th((x-.002,.119,z-.0005),(x+.002,.0985,z-.001),.0018);A(ell(c(x-.002,.120,z-.002),(.0028,.0028,.0028),.003,1));A(ell(c(x+.002,.0975,z-.002),(.0028,.0028,.0028),.003,1))
        for i in range(-14,15):x=i*.0037;A(ell(c(x,my(x),mz(x)+.004),(.0040,.0030,.0085),.003,1,1))
        for i in range(-6,7):
            x=i*.0079;z=mz(x)+.0055;th((x-.0035,my(x)+.0125,z-.002),(x+.0035,my(x)-.0125,z-.002),.0020);A(ell(c(x-.0035,my(x)+.013,z-.004),(.003,.003,.003),.003,1));A(ell(c(x+.0035,my(x)-.013,z-.004),(.003,.003,.003),.003,1))
        th((.050,.012,.110),(.058,-.045,.104));th((.058,-.045,.104),(.054,-.10,.108),.0014)
    for i in range(30):                                                                 # a pincushion scalp
        a=rs.random()*6.28;e=.45+rs.random()*1.05;d_=np.array([math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e)])
        if d_[2]>.8:continue
        p=np.array([0,.155,.035])+d_*np.array([.078,.101,.100]);q_=p+d_*(.018+rs.random()*.022)+(rs.random(3)-.5)*.008;A(cone(c(*p),c(*q_),.0014,.0014,.001,5));A(ell(c(*q_),(.0042,.0042,.0042),.001,5+(i%3>0)))
    for x0,x1,y0,y1 in((-.05,-.02,.215,.165),(.03,.062,.20,.17)):                        # mended scalp
        for i in range(6):t=i/5;x=x0+(x1-x0)*t;y=y0+(y1-y0)*t;z=.035+.1015*math.sqrt(max(0,1-(x/.079)**2-((y-.155)/.102)**2));th((x-.005,y-.005,z),(x+.005,y+.005,z),.0015)
    print('seam prims',len(H));m_=sculpt(H,lo2,(.105,hy+.31,.19),.0030,24000,'seam',grain(.00042));v=m_[0];print(len(v),v.min(0) if len(v) else 0);mt=m_[3];oc=m_[4]
    C=np.array([[.74,.70,.68],[.24,.035,.035],[.035,.03,.035],[.66,.58,.42],[.90,.88,.84],[.55,.56,.58],[.45,.05,.07]])[np.minimum(mt,6)]*(.22+.78*oc[:,None]**1.1);n0=(mt==0)[:,None]
    C=np.where(n0,C*(1-.5*(1-oc[:,None])*np.array([[0,.6,.55]])),C)
    for q in S:e=np.exp(-(np.hypot((v[:,0]-q*.0335)*1.0,v[:,1]-hy-.10)/.027)**2);tear=np.exp(-((v[:,0]-q*.034)/.0085)**2)*sm(-.03,.02,v[:,1]-hy)*sm(.112,.095,v[:,1]-hy)*(v[:,2]>.05);C=np.where(n0,C*(1-np.clip(.6*e+.75*tear,0,1)[:,None]*np.array([[.55,.95,.92]])),C);C[(mt==4)&(np.hypot(v[:,0]-q*.0335,v[:,1]-hy-.113)<.0052)]=[.03,.02,.02]
    g=np.exp(-((v[:,1]-hy-my(v[:,0]))/(.05 if opened else .016))**2)*(np.abs(v[:,0])<.062)*(v[:,2]>.04);C=np.where(n0,C*(1-g[:,None]*np.array([[.25,.72,.70]])),C)
    return pack(v,m_[1],m_[2],np.clip(C,0,1),weights(v,'head'))
seam_shut=seam(False);seam_open=seam(True)
b6=lambda q:base64.b64encode(q).decode();pv=[PV[b] for b in BN]
print('nurse',len(nh[0]),len(nh[2]),'fly',len(hh[0]),len(hh[2]),'tail',len(tl[0]),len(tl[2]))
js='window.MONSTER='+json.dumps({'mesh':{k:b6(q) for k,q in dict(body=body0,head=head0,gown=gown0,hair=hair0,nhead=nurse_head,ndress=nurse_dress,napron=nurse_apron,ncap=nurse_cap,fhead=fly_head,ftail=fly_tail,shut=seam_shut,torn=seam_open).items()},'models':[
 {'bones':BN,'pivot':pv,'parts':[['body',0,'skin'],['head',0,'skin'],['gown',1,'gown'],['hair',1,'hair']]},
 {'bones':BN,'pivot':pv,'parts':[['body',0,'wax'],['nhead',0,'wax'],['ndress',1,'uniform'],['napron',1,'apron'],['ncap',1,'apron']]},
 {'bones':HB,'pivot':HP,'par':{'jaw':'root','t1':'root','t2':'t1','t3':'t2','t4':'t3'},'parts':[['fhead',0,'skin'],['ftail',0,'skin']]},
 {'bones':BN,'pivot':pv,'parts':[['body',0,'skin'],['shut',0,'skin'],['torn',0,'skin'],['gown',1,'patch']]}]})
open('monster.js','w').write(js);print(len(js))
