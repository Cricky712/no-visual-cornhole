# the infected: eight bodies, one skeleton, two levels of detail each
src=open('monster.py').read();exec(src[:src.index("# ---------- body ----------")])
i=src.index("def keep(");exec(src[i:src.index("bw=keep(bw,120)")])
import json,sys
BN=['hips','spine','chest','neck','head','jaw','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR']
PAR=[-1,0,1,2,3,4,2,6,7,2,9,10,0,12,13,0,15,16]
NZ=[gaussian_filter(np.random.default_rng(k).standard_normal((72,)*3).astype(np.float32),q,mode='wrap') for k,q in((1,2.0),(2,2.2),(3,4.5))]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
SK,FL,SH,PA,TE,HA,BO,EY,ME=range(9)
def zed(name,seed,w=1.0,arm=1.0,hand=1.0,belly=0,musc=0,sleeve='short',hair=1,skirt=0,vest=0,helm=0,mouth=0,apron=0,boils=0,big=0,hood=0,gown=0,hi=8000,lo=2300,ribs=1):
    g=np.random.default_rng(seed);B=[];A=B.append;S=(-1,1);W=w
    sx=.185*W+musc*.06;PV={'hips':(0,.95,0),'spine':(0,1.08,-.01),'chest':(0,1.27,-.02),'neck':(0,1.47,-.01),'head':(0,1.56,.01),'jaw':(0,1.585,.02)}
    L1,L2=.285*arm,.265*arm;J={}
    for q,t in((-1,'L'),(1,'R')):
        sh=np.array((q*sx,1.410,-.015));el=sh+np.array((q*.30,-.95,-.03))*L1;wr=el+np.array((q*.24,-.95,.18))*L2;J[q]=(sh,el,wr,np.array((q*.095*max(1,W*.95),.93,0)),np.array((q*.11*max(1,W*.95),.50,.012)),np.array((q*.115*max(1,W*.95),.085,-.03)))
        PV.update({'ua'+t:sh,'fa'+t:el,'ha'+t:wr,'th'+t:J[q][3],'sh'+t:J[q][4],'ft'+t:J[q][5]})
    m=1+musc
    # flesh
    A(ell((0,1.30,-.01),(.150*W+.03*musc,.185,.098*W+.03*musc),.03));A(ell((0,1.08,0),(.128*W,.15,.088*W),.05));A(ell((0,.95,-.005),(.145*W,.10,.10*W),.05));A(cone((0,1.40,-.02),(0,1.60,.0),.060*(1+.5*musc),.052*(1+.4*musc),.04))
    if belly:A(ell((0,1.10,.09*belly),(.20+.20*belly,.20+.12*belly,.13+.22*belly),.08));A(ell((0,1.33,.05),(.17+.08*belly,.13,.12+.07*belly),.07));A(ell((0,1.52,.03),(.085+.04*belly,.06,.08),.05))
    for q in S:
        sh,el,wr,hp,kn,an=J[q];r=1+.9*musc
        if big and q>0:r*=1.75
        T=lambda p:tuple(p)
        A(ell(T(sh),(.056*r,.056*r,.056*r),.05));A(cone((q*.03,1.50+.02*musc,-.015),(q*(sx-.01),1.435+.02*musc,-.018),.040*(1+.6*musc),.034*(1+.6*musc),.045));A(cone(T(sh),T(el),.050*r,.040*r,.03));A(ell(T((sh+el)/2+np.array((0,0,.012))),(.050*r,.10*arm,.052*r),.03,tz=-q*.3));A(cone(T(el),T(el*.35+wr*.65),.042*r,.030*r,.025));A(cone(T(el*.35+wr*.65),T(wr),.030*r,.024*r,.02))
        hd=wr+np.array((q*.018,-.055,.020))*hand*(1.5 if big and q>0 else 1);hr=hand*(1.6 if big and q>0 else 1);A(cone(T(wr),T(hd),.026*hr,.034*hr,.015))
        for f in range(4):
            z=(.030-.020*f)*hr;p0=hd+np.array((q*.006,-.018,z));p1=p0+np.array((q*.010,-.045,.012))*hr;p2=p1+np.array((-q*.004,-.040,.026))*hr;A(cone(T(p0),T(p1),.0115*hr,.0100*hr,.008));A(cone(T(p1),T(p2),.0100*hr,.0060*hr,.006));hand>1.2 and A(cone(T(p2),T(p2+np.array((-q*.004,-.030,.020))*hr),.006*hr,.0008,.003,TE))
        p0=hd+np.array((-q*.016,.012,.030))*hr;p1=p0+np.array((-q*.016,-.030,.030))*hr;A(cone(T(p0),T(p1),.0125*hr,.0085*hr,.008))
        # trousers, boots
        lr=1+.45*musc+(.35 if belly else 0);A(cone(T(hp),T(kn),.082*lr*min(W,1.2),.060*lr,.03,SK if skirt or gown else PA));A(cone(T(kn),T(an+np.array((0,.05,0))),.060*lr,.050*lr,.02,SK if skirt or gown else PA))
        if not(skirt or gown):
            A(cone(T(an+np.array((0,.09,0))),T(an+np.array((0,.03,0))),.058*lr,.064*lr,.012,PA))
        A(cone(T(an+np.array((0,-.035,-.03))),T(an+np.array((q*.012,-.045,.12))),.042,.040,.02,BO));A(ell(T(an+np.array((q*.012,-.04,.13))),(.046,.040,.055),.02,BO));A(cone(T(an+np.array((0,.03,0))),T(an+np.array((0,-.03,0))),.050,.046,.02,BO))
    if not(skirt or gown):A(ell((0,.955,0),(.152*W+.01,.085,.108*W+.01),.03,PA));belly and A(ell((0,.98,.03),(.24*W*.9,.10,.19),.04,PA))
    # shirt: a loose shell with a ragged hem
    bw=.020
    if not apron and vest<2:
        A(ell((0,1.31,-.01),(.158*W+.03*musc+bw,.170,.106*W+.03*musc+bw),.02,SH));A(ell((0,1.10,0),(.150*W+bw,.15,.105*W+bw),.05,SH))
        if belly:A(ell((0,1.20,.08*belly),(.205+.19*belly,.17,.14+.21*belly),.05,SH))
        for q in S:
            sh,el,wr=J[q][:3];r=(1+.9*musc)*(1.75 if big and q>0 else 1);e=sh*(.42)+el*.58 if sleeve=='short' else el*.35+wr*.65
            if sleeve!='none':A(cone(tuple(sh),tuple(el if sleeve=='long' else e),.063*r,.056*r,.03,SH));A(cone((q*.05,1.475,-.015),tuple(sh),.040*(1+.6*musc),.046*(1+.6*musc),.04,SH));sleeve=='long' and A(cone(tuple(el),tuple(e),.054*r,.050*r,.015,SH))
        for i in range(18):a=i*.349+g.random()*.2;y=.985+g.random()*.03;A(cone((math.cos(a)*(.155*W+bw)*(1+.7*belly),y+.04,math.sin(a)*(.11*W+bw)*(1+belly)),(math.cos(a)*.16*W*(1+.7*belly),y-.02-g.random()*.06,math.sin(a)*.115*W*(1+belly)),.026,.006,.03,SH))
    if skirt or gown:
        for k in range(26):
            a=k/26*2*math.pi;y0=.98;y1=(.46 if skirt else .40)+g.random()*.09;r0=.135*W;r1=.19*W+.02*math.sin(k*2.4);A(cone((math.cos(a)*r0,y0,math.sin(a)*r0*.75),(math.cos(a)*r1,y1,math.sin(a)*r1*.85),.032,.013,.022,SH))
    # bites: flesh showing through
    if ribs and not vest and not apron:
        q=1 if g.random()<.5 else -1;c0=(q*.10*W,1.20,.085*W+(.18*belly))
        A(ell(c0,(.055,.065,.05),.008,FL,1))
        for i in range(4):y=1.235-i*.024;A(cone((q*.055,y,.075*W+.18*belly),(q*.135*W,y-.012,.050*W+.12*belly),.0065,.006,.004,TE))
        sh,el=J[-q][:2];A(ell(tuple(sh+np.array((-q*.02,.035,.05))),(.045,.035,.04),.008,FL,1));e=J[q][1]*.5+J[q][2]*.5;A(ell(tuple(e+np.array((0,0,.030))),(.025,.055,.022),.006,FL,1));A(cone(tuple(J[q][1]*.8+J[q][2]*.2+np.array((0,0,.006))),tuple(J[q][1]*.2+J[q][2]*.8+np.array((0,0,.004))),.010,.009,.003,TE))
    if boils:
        for i in range(34):
            a=g.random()*6.28;y=.98+g.random()*.52;R=(.20+.20*belly)*math.sqrt(max(.1,1-((y-1.15)/.42)**2));A(ell((math.cos(a)*R,y,.06+math.sin(a)*(R*.98)),(.018+.030*g.random(),)*3,.012,FL if i%3 else SK))
    if vest:
        A(ell((0,1.27,.0),(.185*W,.175,.140*W),.012,ME))
        for q in S:
            A(cone((q*.055,1.36,.12),(q*.055,1.20,.135),.030,.030,.006,ME));sh,el,wr,hp,kn,an=J[q];A(ell(tuple(sh+np.array((q*.01,.015,0))),(.085,.070,.085),.01,ME));A(ell(tuple(kn+np.array((0,.0,.045))),(.062,.085,.038),.01,ME));A(cone(tuple(kn+np.array((0,-.09,.04))),tuple(an+np.array((0,.09,.035))),.044,.036,.01,ME));A(cone(tuple(el*.8+wr*.2),tuple(el*.3+wr*.7),.052,.046,.01,ME))
        A(cone((-.12*W,1.05,.0),(.12*W,1.05,.0),.115*W,.115*W,.02,ME))
    if apron:
        A(ell((0,1.20,.055),(.215*W,.235,.140*W),.02,SH))
        for k in range(15):x=(k-7)/7*.185*W;A(cone((x,1.02,.150*W+(.18*belly)*(1-abs(k-7)/10)),(x*1.12,.50+g.random()*.05,.17*W+.10*belly*(1-abs(k-7)/10)),.026,.016,.022,SH))
        for q in S:A(cone((q*.09,1.38,.10),(q*.05,1.50,-.03),.013,.013,.01,SH))
    lo3=(-.62*max(1,arm*.92)-.25*big-.18*belly-.12*(musc>0),-.01,-.30-.1*belly);hi3=(-lo3[0],1.62,.44+.16*belly);s=.0088
    d,M=run(B,lo3,hi3,s,'z');nz=gaussian_filter(g.standard_normal(d.shape).astype(np.float32),2.4);xx,yy,zz=np.meshgrid(*[np.arange(d.shape[i])*s+lo3[i] for i in range(3)],indexing='ij')
    fold=.0032*np.sin(yy*62+np.sin(xx*31)*1.8+zz*22)*np.sin(xx*27+yy*13);d=d+nz/nz.std()*np.where((M==SK)|(M==FL),.0013,.0010)+np.where((M==SH)|(M==PA),fold,0)
    bh=keep(mesh(d,M,lo3,s,hi),120);bl=keep(mesh(d,M,lo3,s,int(lo*.72)),20)
    # ---- head ----
    H=[];A=H.append;hy=1.56;f=1.10 if not musc else 1.02;c=lambda x,y,z:(x*f,hy+y*f,z*f)
    HS=lambda:None
    if hair==1:
        A(ell(c(0,.140,-.022),(.090,.088,.100),.006,HA));A(ell(c(0,.085,.095),(.075,.075,.075),.012,HA,1))
        for i in range(13):x=(i-6)*.0125;A(cone(c(x,.215-abs(x)*.5,.030),c(x*1.15+(g.random()-.5)*.02,.165+g.random()*.022,.088-abs(x)*.35),.012,.003,.01,HA))
    if hair==2:
        A(ell(c(0,.138,-.022),(.092,.094,.102),.006,HA));A(ell(c(0,.070,.100),(.066,.100,.080),.012,HA,1))
        for i in range(34):a=math.pi*(-.10+1.2*i/33);x0,z0=math.cos(a)*.086,-math.sin(a)*.086;L=.20+g.random()*.14;A(cone(c(x0,.13,z0),c(x0*1.18+g.random()*.012,.13-L*.55,z0*1.2+.004),.017,.013,.012,HA));A(cone(c(x0*1.18,.13-L*.55,z0*1.2+.004),c(x0*1.10+(g.random()-.5)*.04,.13-L,z0*1.25),.013,.002,.010,HA))
        for x in(-.052,-.040,.044,.056):A(cone(c(x,.215,.030),c(x*1.15,.04-g.random()*.05,.088-abs(x)*.3),.009,.002,.008,HA))
    A(ell(c(0,.125,-.008),(.078,.094,.098),.02 if not hair else .004));A(ell(c(0,.05,.035),(.058,.075,.062),.035));A(cone(c(0,-.12,-.012),c(0,.03,-.01),.056*(1+.5*musc),.050,.03));A(ell(c(0,.085,.052),(.060,.030,.042),.02))
    for q in S:
        A(cone(c(q*.008,.118,.086),c(q*.052,.120,.066),.013,.011,.012));A(ell(c(q*.044,.062,.062),(.020,.015,.022),.015));A(ell(c(q*.031,.094,.088),(.0195,.0155,.020),.006,FL,1));A(ell(c(q*.031,.094,.069),(.0150,.0150,.0150),.001,EY));A(ell(c(q*.079,.085,-.008),(.010,.028,.018),.008))
        A(cone(c(q*.058,.03,.010),c(q*.022,-.052,.066),.016,.013,.012));A(ell(c(q*.046,.022,.052),(.012,.026,.020),.010,FL,1))
    A(cone(c(0,.098,.092),c(0,.066,.112),.0085,.0110,.010));A(ell(c(0,.058,.108),(.013,.009,.012),.008));A(cone(c(-.018,-.055,.070),c(.018,-.055,.070),.0150,.0150,.012))
    mo=.026+.050*mouth;A(ell(c(0,-.002-.018*mouth,.086),(.032+.010*mouth,mo,.036),.006,FL,1))
    for i in range(-4,5):
        x=i*.0068;L=.010+.009*g.random()+.012*mouth
        if g.random()>.14:A(cone(c(x,.022-1.2*x*x+.010*mouth,.090-6*x*x),c(x,.022-L,.092-6*x*x),.0036,.0024,.001,TE))
        if g.random()>.2:A(cone(c(x,-.038-.030*mouth,.080-6*x*x),c(x,-.038-.030*mouth+L*.9,.082-6*x*x),.0036,.0022,.001,TE))
    A(ell(c(q*.05,.150,.055),(.020,.030,.018),.006,FL,1))
    if hood:A(ell(c(0,.115,-.030),(.108,.125,.115),.01,SH));A(ell(c(0,.085,.085),(.072,.092,.085),.012,FL,1));A(ell(c(0,.10,.0),(.070,.085,.082),.004));A(ell(c(0,.05,.030),(.054,.070,.058),.02));A(cone(c(-.07,-.05,-.02),c(.07,-.05,-.02),.060,.060,.05,SH));[A(ell(c(q*.031,.094,.080),(.012,.012,.012),.001,EY)) for q in S]
    if helm:
        A(ell(c(0,.150,-.012),(.108,.098,.122),.006,ME));A(cone(c(0,.120,-.10),c(0,.05,-.095),.055,.045,.03,ME));A(ell(c(0,.065,.12),(.078,.075,.075),.008,ME,1));A(ell(c(0,.085,.045),(.060,.060,.052),.01));A(cone(c(-.09,.135,.085),c(.09,.135,.085),.012,.012,.02,ME))
        for q in S:A(ell(c(q*.031,.094,.088),(.0195,.0155,.020),.006,FL,1));A(ell(c(q*.031,.094,.069),(.0150,.0150,.0150),.001,EY));A(cone(c(q*.095,.10,.0),c(q*.055,-.045,.062),.008,.008,.006,ME))
    if mouth>1:
        for i in range(12):a=g.random()*6.28;A(ell(c(math.cos(a)*.060,-.075+g.random()*.05,math.sin(a)*.055),(.022+.016*g.random(),)*3,.012,FL if i%2 else SK))
    lo4=(-.19,hy-.18-(.24 if hair==2 else 0),-.20);hi4=(.19,hy+.29,.19);s2=.0042;d2,M2=run(H,lo4,hi4,s2,'zh');nz=gaussian_filter(g.standard_normal(d2.shape).astype(np.float32),2.0);xx,yy,zz=np.meshgrid(*[np.arange(d2.shape[i])*s2+lo4[i] for i in range(3)],indexing='ij')
    d2=d2+nz/nz.std()*.0007*((M2==SK)|(M2==FL))+np.where(M2==HA,.0016*np.sin(xx*420+np.sin(yy*30)*4)*np.sin(zz*300+yy*20),0)
    hh=keep(mesh(d2,M2,lo4,s2,int(hi*.55)),60);hl=keep(mesh(d2,M2,lo4,s2,int(lo*.42)),12)
    P=np.array([PV[b] for b in BN],float)
    tip={'head':(0,1.79,.02),'jaw':(0,1.52,.08)}
    for q,t in((-1,'L'),(1,'R')):tip['ha'+t]=J[q][2]+np.array((q*.03,-.14,.06))*hand;tip['ft'+t]=J[q][5]+np.array((0,-.04,.13))
    ch={'hips':'spine','spine':'chest','chest':'neck','neck':'head'}
    for t in 'LR':ch.update({'ua'+t:'fa'+t,'fa'+t:'ha'+t,'th'+t:'sh'+t,'sh'+t:'ft'+t})
    E=np.array([PV[ch[b]] if b in ch else tip[b] for b in BN],float)
    def wt(v,head,mt=None):
        n=len(v);D=np.zeros((n,len(BN)))
        for i,b in enumerate(BN):
            ab=E[i]-P[i];t=np.clip(((v-P[i])@ab)/(ab@ab+1e-9),0,1);D[:,i]=np.linalg.norm(v-P[i]-t[:,None]*ab,axis=1)
            if b=='hips':D[:,i]-=.05*W
            if b in('spine','chest'):D[:,i]-=.075*W+.12*belly
            if b[-1]=='L':D[:,i]+=np.clip(v[:,0]+.01,0,1)*8
            if b[-1]=='R' and b!='':D[:,i]+=np.clip(.01-v[:,0],0,1)*8
            if b=='jaw' or (b=='head' and not head):D[:,i]=9
            if b[:2]=='ua':D[:,i]+=np.clip(np.abs(P[i][0])*.80-np.abs(v[:,0]),0,1)*2.5
        if mt is not None and (apron or skirt or gown):
            lw=(mt==SH)&(v[:,1]<(1.30 if apron else 1.12))&(np.abs(v[:,0])<.42*W)
            for i,b in enumerate(BN):
                if b[:2] in('ua','fa','ha'):D[lw,i]+=9
        if musc and not head:
            iw=np.abs(v[:,0])<sx*.98
            for i,b in enumerate(BN):
                if b[:2] in('fa','ha'):D[iw,i]+=9
        D=np.clip(D,.004,None);Q=D**-7
        if head:
            y=(v[:,1]-hy)/f;z=v[:,2]/f;Q=np.zeros_like(Q);j=sm(.012,-.012,y-.004)*sm(-.005,.03,z)*sm(-.085,-.06,y);nk=sm(-.03,-.09,y)*sm(.05,.02,z);Q[:,5]=j*(1-nk);Q[:,4]=(1-j)*(1-nk);Q[:,3]=nk
            hx=(y<-.02)&(hair==2);Q[hx]=0;Q[hx,3]=1 if hair==2 else 0
        return Q
    # white skin tone in the colour, cloth carries a mask so each one can be dyed
    PALC=np.array([[.50,.50,.42],[.30,.035,.028],[.80,.80,.80],[.80,.80,.80],[.66,.58,.40],[.80,.80,.80],[.085,.075,.070],[.95,.93,.80],[.20,.21,.23]])
    def col(v,mt,oc,head):
        q=[map_coordinates(n/n.std(),((v+[1+seed*.37,seed*.21,1])*k).T,order=1,mode='wrap') for n,k in zip(NZ,(60,95,80 if head else 40))];o=oc[:,None];C=PALC[np.minimum(mt,8)].copy();sk=(mt==SK)[:,None]
        ve=np.exp(-(np.abs(q[0])/.09)**2)[:,None];C=np.where(sk,C*(1-.30*ve*np.array([[.7,.55,.35]]))*(1+.10*np.clip(q[1],-1.5,1.5))[:,None],C);bruise=np.clip(q[2]*.8-.35,0,1)[:,None];C=np.where(sk,C*(1-bruise*np.array([[.30,.52,.40]])),C)
        bl=np.clip((q[2]*.55+q[0]*.35-.42)*2.2,0,1);Y=v[:,1]
        if head:y=(Y-hy)/f;bl=np.maximum(bl*.75,np.exp(-((np.hypot(v[:,0]/f,(y+.03)*.7)-.030)/.030)**2)*(v[:,2]>.03)*.95);dk=np.zeros(len(v))
        else:bl=np.maximum(bl,sm(1.12,1.36,Y)*sm(1.49,1.42,Y)*np.exp(-(v[:,0]/.09)**2)*(v[:,2]>.05)*.9);hnd=sm(.98,.86,Y)*(np.abs(v[:,0])>.24);bl=np.maximum(bl,hnd*.75)
        if head:
            for s_ in(-1,1):e=np.exp(-((np.hypot(v[:,0]/f-s_*.031,(Y-hy)/f-.094))/.026)**2)*(v[:,2]>.03);C=np.where(sk,C*(1-.62*e[:,None]*np.array([[.7,1,.9]])),C)
        keepb=(mt!=EY)&(mt!=TE);bc=np.array([[.20,.022,.018]]);bb=(bl*keepb)[:,None];C=C*(1-bb*.92)+bc*bb*.92;dirt=np.clip(q[1]*.4+.1,0,1)[:,None]*(mt!=EY)[:,None];C=C*(1-.35*dirt)
        C=C*(.22+.78*o**1.1);T=np.where(mt==SH,1,np.where(mt==PA,2,np.where(mt==HA,3,np.where(mt==SK,4,0))));T=np.where(bl>.62,0,T);T=np.where(mt==EY,5,T);return np.clip(C,0,1),T
    def one(b,h):
        print('   head mats',np.bincount(h[3],minlength=9))if b is bh else None
        V=np.concatenate([b[0],h[0]]);N=np.concatenate([b[1],h[1]]);F=np.concatenate([b[2],h[2]+len(b[0])]);Wt=np.concatenate([wt(b[0],0,b[3]),wt(h[0],1)]);c1,t1=col(b[0],b[3],b[4],0);c2,t2=col(h[0],h[3],h[4],1);C=np.concatenate([c1,c2]);T=np.concatenate([t1,t2]);n=len(V)
        o_=np.argsort(-Wt,1)[:,:2];w_=np.take_along_axis(Wt,o_,1);w_/=w_.sum(1,keepdims=True)
        # n, ni | pos i16*3 | idx u16 | nrm i8*3 | col u8*3 | tint u8 | bones u8*2 | w u8
        out=struct.pack('<II',n,len(F)*3)+np.rint(np.clip(V,-3.9,3.9)*8192).astype('<i2').tobytes()+F.astype('<u2').tobytes()+np.rint(np.clip(N,-1,1)*127).astype('i1').tobytes()+np.rint(C*255).astype('u1').tobytes()+T.astype('u1').tobytes()+o_.astype('u1').tobytes()+np.rint(w_[:,0]*255).astype('u1').tobytes()
        assert n<65536;return base64.b64encode(out).decode(),n,len(F)
    a,n1,f1=one(bh,hh);b,n2,f2=one(bl,hl);print(name,n1,f1,n2,f2,len(a)+len(b),flush=True);return{'p':[[round(float(x),4) for x in p] for p in P],'hi':a,'lo':b}
KIND=[('walker',dict(seed=1)),('nurse',dict(seed=2,w=.90,hair=2,skirt=1,sleeve='short')),('worker',dict(seed=3,w=1.10,hair=0,sleeve='long')),
 ('gasbag',dict(seed=4,w=1.25,belly=1.0,boils=1,hair=0,sleeve='none',ribs=0,hi=11000)),('skitter',dict(seed=5,w=.84,arm=1.30,hand=1.55,hood=1,hair=0,sleeve='long')),
 ('riot',dict(seed=6,w=1.12,vest=1,helm=1,hair=0,sleeve='long')),('howler',dict(seed=7,w=.80,arm=1.08,mouth=2,hair=2,gown=1,sleeve='none',hand=1.2)),
 ('butcher',dict(seed=8,w=1.42,musc=.45,belly=.45,apron=1,hair=0,hi=13000)),('colossus',dict(seed=9,w=1.55,musc=1.0,big=1,arm=1.12,hand=1.35,boils=1,hair=0,sleeve='none',mouth=.8,hi=15000))]
if __name__=='__main__':
    out={'par':PAR,'bones':BN,'k':{}}
    for n,k in KIND:
        if len(sys.argv)>1 and n not in sys.argv[1:]:continue
        out['k'][n]=zed(n,**k)
    if len(sys.argv)>1:
        try:o=json.loads(open('zed.js').read()[11:]);o['k'].update(out['k']);out=o
        except Exception as e:print(e)
    open('zed.js','w').write('window.ZED='+json.dumps(out,separators=(',',':')))
