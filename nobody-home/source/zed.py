# the infected: eight bodies, one skeleton, two levels of detail each
src=open('monster.py').read();exec(src[:src.index("# ---------- body ----------")])
i=src.index("def keep(");exec(src[i:src.index("bw=keep(bw,120)")])
import json,sys
BN=['hips','spine','chest','neck','head','jaw','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR']
PAR=[-1,0,1,2,3,4,2,6,7,2,9,10,0,12,13,0,15,16]
NZ=[gaussian_filter(np.random.default_rng(k).standard_normal((72,)*3).astype(np.float32),q,mode='wrap') for k,q in((1,2.0),(2,2.2),(3,4.5))]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
SK,FL,SH,PA,TE,HA,BO,EY,ME=range(9)
def zed(name,seed,w=1.0,arm=1.0,hand=1.0,belly=0,musc=0,sleeve='short',hair=1,skirt=0,vest=0,helm=0,mouth=0,apron=0,boils=0,big=0,hood=0,gown=0,hi=11000,lo=2300,ribs=1,bare=0,feet=0,loin=0,shorts=0,spikes=0):
    g=np.random.default_rng(seed);B=[];A=B.append;S=(-1,1);W=w
    sx=.185*W+musc*.06;PV={'hips':(0,.95,0),'spine':(0,1.08,-.01),'chest':(0,1.27,-.02),'neck':(0,1.47,-.01),'head':(0,1.56,.01),'jaw':(0,1.585,.02)}
    L1,L2=.285*arm,.265*arm;J={}
    for q,t in((-1,'L'),(1,'R')):
        sh=np.array((q*sx,1.410,-.015));el=sh+np.array((q*.30,-.95,-.03))*L1;wr=el+np.array((q*.24,-.95,.18))*L2;J[q]=(sh,el,wr,np.array((q*.095*max(1,W*.95),.93,0)),np.array((q*.11*max(1,W*.95),.50,.012)),np.array((q*.115*max(1,W*.95),.085,-.03)))
        PV.update({'ua'+t:sh,'fa'+t:el,'ha'+t:wr,'th'+t:J[q][3],'sh'+t:J[q][4],'ft'+t:J[q][5]})
    m=1+musc
    if bare==1:   # starved: the cage shows
        A(ell((0,1.315,-.012),(.122*W,.165,.080*W),.03));A(ell((0,1.09,-.004),(.092*W,.13,.066*W),.05));A(ell((0,.965,-.005),(.128*W,.085,.088*W),.04))
        for q in S:
            for i in range(9):
                y0=1.432-i*.0290;wr_=(.108+.030*math.sin((i+1)/9*2.5))*W;dr_=(.076+.020*math.sin((i+1)/9*2.5))*W;drop=.030+.011*i;end=1.40 if i<6 else 1.15-.17*(i-6);last=None
                for j in range(12):
                    a=-1.42+(j/11)*(end+1.42);p_=(q*math.cos(a)*wr_,y0-drop*(j/11)+.016*math.sin(j/11*3.1),-.014+math.sin(a)*dr_)
                    if last:A(cone(last,p_,.0078,.0078,.0075))
                    last=p_
            A(cone((q*.012,1.440,.062*W),(q*(sx-.006),1.452,-.004),.0098,.0090,.010));A(cone((q*.05,1.43,-.090),(q*.115,1.36,-.088),.012,.010,.014));A(cone((q*.05,1.43,-.090),(q*.075,1.27,-.092),.011,.010,.014));A(cone((q*.115,1.36,-.088),(q*.075,1.27,-.092),.010,.010,.014))
            A(cone((q*.055,1.005,.070*W),(q*.118*W,1.050,.025),.0135,.0150,.018));A(ell((q*.030,1.10,.058*W),(.022,.070,.012),.014))
            A(ell((q*.066,1.372,.058*W),(.052,.034,.016),.018))
        for i in range(16):A(ell((0,1.46-i*.030,-.088*W-.006*math.sin(i*.35)+(.018 if i>10 else 0)),(.0095,.0105,.013),.008))
        A(cone((0,1.435,.074*W),(0,1.30,.084*W),.0088,.0080,.010));A(ell((0,1.205,.070),(.050,.050,.030),.030,SK,1))
        if not loin:
            A(ell((q*.018,1.115,.074),(.052,.050,.030),.006,FL,1));[A(ell((e*.092,1.405,.060),(.024,.015,.020),.005,FL,1)) for e in S]
            for i in range(5):A(cone((-.030+i*.012,1.150,.050),(-.034+i*.015,1.075,.058),.0085,.0070,.004,FL))
            A(ell((.030,1.33,-.095),(.040,.075,.020),.006,FL,1))
    if bare==2:   # the brute, built like a wall
        for q in S:
            A(ell((q*.074*W,1.335,.088*W),(.082*W,.058,.046*W),.016));A(cone((q*.03,1.535,-.045),(q*(sx+.02),1.470,-.030),.075,.080,.05));A(ell((q*(sx+.035),1.425,-.015),(.100,.105,.105),.022))
            A(ell((q*.150*W,1.22,-.020),(.055*W,.150,.070*W),.03));A(ell((q*.070*W,1.36,-.100*W),(.085*W,.090,.040*W),.02))
            for i in range(3):A(ell((q*.034*W,1.215-i*.062,.112*W-.004*i),(.032*W,.029,.024),.007))
            A(ell((q*.090*W,1.13,.080*W),(.030*W,.085,.040),.016));A(cone((q*.015,1.42,.105*W),(q*.13*W,1.455,.030),.016,.018,.018));A(cone((q*.02,1.41,.135),(q*.035,1.55,.05),.013,.016,.016))
        A(ell((0,1.05,.005),(.158*W,.135,.122*W),.05));A(ell((0,1.18,.0),(.150*W,.12,.115*W),.05))
        for i in range(10):A(cone((0,1.50-i*.045,-.115*W),(0,1.488-i*.045,-.150*W-.012*math.sin(i*.6)),.017,.003,.012,TE))
        A(ell((0,1.33,.150*W),(.012,.090,.020),.012,FL,1))
    # flesh
    if bare!=1:A(ell((0,1.30,-.01),(.150*W+.03*musc,.185,.098*W+.03*musc),.03));A(ell((0,1.08,0),(.128*W,.15,.088*W),.05));A(ell((0,.95,-.005),(.145*W,.10,.10*W),.05))
    A(cone((0,1.40,-.02),(0,1.60,.0),.060*(1+.5*musc),.052*(1+.4*musc),.04))
    if belly:A(ell((0,1.10,.09*belly),(.20+.20*belly,.20+.12*belly,.13+.22*belly),.08));A(ell((0,1.33,.05),(.17+.08*belly,.13,.12+.07*belly),.07));A(ell((0,1.52,.03),(.085+.04*belly,.06,.08),.05))
    for q in S:
        sh,el,wr,hp,kn,an=J[q];r=1+.9*musc
        if big and q>0:r*=1.75
        T=lambda p:tuple(p)
        A(ell(T(sh),(.056*r,.056*r,.056*r),.05));A(cone((q*.03,1.50+.02*musc,-.015),(q*(sx-.01),1.435+.02*musc,-.018),.040*(1+.6*musc),.034*(1+.6*musc),.045));A(cone(T(sh),T(el),.050*r,.040*r,.03));A(ell(T((sh+el)/2+np.array((0,0,.012))),(.050*r,.10*arm,.052*r),.03,tz=-q*.3));A(cone(T(el),T(el*.35+wr*.65),.042*r,.030*r,.025));A(cone(T(el*.35+wr*.65),T(wr),.030*r,.024*r,.02))
        hd=wr+np.array((q*.018,-.055,.020))*hand*(1.5 if big and q>0 else 1);hr=hand*(1.6 if big and q>0 else 1);A(cone(T(wr),T(hd),.026*hr,.034*hr,.015))
        for f in range(4):
            z=(.030-.020*f)*hr;p0=hd+np.array((q*.006,-.018,z));p1=p0+np.array((q*.010,-.045,.012))*hr;p2=p1+np.array((-q*.004,-.040,.026))*hr;A(cone(T(p0),T(p1),.0115*hr,.0100*hr,.008));A(cone(T(p1),T(p2),.0100*hr,.0060*hr,.006));A(cone(T(p2),T(p2+np.array((-q*.004,-.018 if hand<=1.2 else -.034,.012 if hand<=1.2 else .022))*hr),.0052*hr,.0008,.002,TE))
        p0=hd+np.array((-q*.016,.012,.030))*hr;p1=p0+np.array((-q*.016,-.030,.030))*hr;A(cone(T(p0),T(p1),.0125*hr,.0085*hr,.008))
        if bare==2:
            v_=el-sh;A(ell(T(sh+v_*.45+np.array((0,0,.030))),(.062,.115,.060),.018,tz=-q*.3));A(ell(T(sh+v_*.50+np.array((0,0,-.040))),(.058,.120,.052),.018,tz=-q*.3));w_=wr-el;A(ell(T(el+w_*.32+np.array((q*.012,0,.012))),(.074,.120,.076),.022,tz=-q*.25))
            for kk in range(6):
                t_=.10+kk*.15;p_=el+w_*t_+np.array((q*.052,0,-.022 if kk%2 else .016));A(cone(T(p_),T(p_+np.array((q*.062,.060-.012*kk,-.018))*(1.25 if kk in(1,3) else .85)),.0200,.0016,.010,TE))
        if bare==1:
            v_=el-sh;A(ell(T(sh+v_*.42+np.array((0,0,.014))),(.026,.080,.026),.014,tz=-q*.3));A(ell(T(el),(.0265,.030,.0265),.010));w_=wr-el;A(ell(T(el+w_*.28),(.031,.070,.030),.016,tz=-q*.25));[A(cone(T(el+w_*.5+np.array((0,0,e*.010))),T(wr+np.array((0,0,e*.008))),.0070,.0060,.006)) for e in S]
        if spikes:
            for kk,(dx,dy,dz,L_,rr) in enumerate(((.045,.085,-.010,.205,.040),(.105,.045,.020,.135,.031),(.110,.030,-.050,.095,.025),(.075,.075,-.070,.115,.028),(-.045,.110,-.060,.105,.026),(.120,-.030,-.015,.075,.022),(-.010,.095,.035,.070,.020))):
                p_=sh+np.array((q*dx,dy-.020,dz));d_=np.array((q*(dx+.02),dy+.05,dz*.9));d_/=np.linalg.norm(d_);m_=p_+d_*L_*.55;A(cone(T(p_-d_*.02),T(m_),rr,rr*.62,.014,TE));A(cone(T(m_),T(p_+d_*L_+np.array((-q*.018,.022,0))),rr*.62,.0014,.004,TE))
        # trousers, boots
        lr=1+.45*musc+(.35 if belly else 0);A(cone(T(hp),T(kn),.082*lr*min(W,1.2),.060*lr,.03,SK if skirt or gown or loin or bare==2 else PA));A(cone(T(kn),T(an+np.array((0,.05,0))),(.060 if not feet else .046)*lr,(.050 if not feet else .034)*lr,.02,SK if skirt or gown or feet else PA))
        if feet:
            A(ell(T((hp+kn)/2+np.array((0,.02,.020))),(.060*lr*W,.15,.062*lr),.03,SK if loin or gown or skirt or bare==2 else PA));A(ell(T(kn+np.array((0,.0,.026))),(.043*lr,.050,.036*lr),.014));A(ell(T(kn*.70+an*.30+np.array((q*.006,0,-.026))),(.046*lr,.100,.046*lr),.022));A(cone(T(kn+np.array((0,-.05,.034))),T(an+np.array((0,.05,.020))),.016*lr,.012*lr,.014))
            fs=1+.55*musc
            for e in S:A(ell(T(an+np.array((e*.026*fs,.005,-.004))),(.014*fs,.017*fs,.017*fs),.010))
            A(ell(T(an+np.array((0,-.048,-.032))),(.032*fs,.030,.036*fs),.016));A(cone(T(an+np.array((0,-.010,.010))),T(an+np.array((q*.010,-.052,.085*fs))),.034*fs,.026*fs,.022))
            for t_ in range(5):x_=q*(-.030+.0165*t_)*fs;z_=(.118-.010*t_)*fs;p_=an+np.array((x_+q*.010,-.062,z_-.020));p2_=an+np.array((x_*1.08+q*.010,-.068,z_+.020*fs));rr=(.0145 if t_==0 else .0105)*fs;A(cone(T(p_),T(p2_),rr*1.05,rr,.007));A(cone(T(p2_),T(p2_+np.array((0,-.004,.014*fs))),rr*.62,rr*.20,.003,TE))
            if shorts:
                e_=hp*.30+kn*.70;A(cone(T(hp),T(e_),.112*lr,.104*lr,.02,PA));[A(cone(T(e_+np.array((math.cos(a_)*.092*lr,.02,math.sin(a_)*.092*lr))),T(e_+np.array((math.cos(a_)*.100*lr,-.025-g.random()*.045,math.sin(a_)*.100*lr))),.022,.004,.016,PA)) for a_ in np.arange(0,6.28,.45)]
            elif not(loin or gown or skirt):
                e_=kn*.45+an*.55 if q<0 else kn*.86+an*.14;A(cone(T(kn),T(e_),.062,.066,.02,PA));[A(cone(T(e_+np.array((math.cos(a_)*.052,.03,math.sin(a_)*.052))),T(e_+np.array((math.cos(a_)*.062,-.03-g.random()*.05,math.sin(a_)*.062))),.018,.003,.014,PA)) for a_ in np.arange(0,6.28,.52)]
            continue
        if not(skirt or gown):
            A(cone(T(an+np.array((0,.09,0))),T(an+np.array((0,.03,0))),.058*lr,.064*lr,.012,PA))
        A(cone(T(an+np.array((0,-.035,-.03))),T(an+np.array((q*.012,-.045,.12))),.042,.040,.02,BO));A(ell(T(an+np.array((q*.012,-.04,.13))),(.046,.040,.055),.02,BO));A(cone(T(an+np.array((0,.03,0))),T(an+np.array((0,-.03,0))),.050,.046,.02,BO))
    if not(skirt or gown or loin):A(ell((0,.955,0),(.152*W+.01-.022*(bare==1),.085,.108*W+.01-.012*(bare==1)),.03,PA));belly and A(ell((0,.98,.03),(.24*W*.9,.10,.19),.04,PA))
    # shirt: a loose shell with a ragged hem
    bw=.020
    if loin:
        for k in range(30):a_=k/30*6.283;b_=a_+.23;A(cone((math.cos(a_)*.132*W,1.010+.006*math.sin(k*2.1),math.sin(a_)*.097*W),(math.cos(b_)*.132*W,1.010+.006*math.sin(k*2.1+2),math.sin(b_)*.097*W),.0165,.0165,.006,SH))
        for k in range(34):
            a_=k/34*6.283;fb=abs(math.sin(a_));y1=.76-.25*max(0,fb-.55)/.45+(g.random()-.5)*.10;A(cone((math.cos(a_)*.130*W,1.005,math.sin(a_)*.096*W),(math.cos(a_)*.158*W,.86,math.sin(a_)*.128*W),.0195,.0185,.012,SH));A(cone((math.cos(a_)*.158*W,.86,math.sin(a_)*.128*W),(math.cos(a_)*.182*W,y1,math.sin(a_)*.160*W),.0185,.0025,.012,SH))
    if not apron and vest<2 and not bare:
        A(ell((0,1.31,-.01),(.158*W+.03*musc+bw,.170,.106*W+.03*musc+bw),.02,SH));A(ell((0,1.10,0),(.150*W+bw,.15,.105*W+bw),.05,SH))
        if belly:A(ell((0,1.20,.08*belly),(.205+.19*belly,.17,.14+.21*belly),.05,SH))
        for q in S:
            sh,el,wr=J[q][:3];r=(1+.9*musc)*(1.75 if big and q>0 else 1);e=sh*(.42)+el*.58 if sleeve=='short' else el*.35+wr*.65
            if sleeve!='none':A(cone(tuple(sh),tuple(el if sleeve=='long' else e),.063*r,.056*r,.03,SH));A(cone((q*.05,1.475,-.015),tuple(sh),.040*(1+.6*musc),.046*(1+.6*musc),.04,SH));sleeve=='long' and A(cone(tuple(el),tuple(e),.054*r,.050*r,.015,SH))
        for i in range(18):a=i*.349+g.random()*.2;y=.985+g.random()*.03;A(cone((math.cos(a)*(.155*W+bw)*(1+.7*belly),y+.04,math.sin(a)*(.11*W+bw)*(1+belly)),(math.cos(a)*.16*W*(1+.7*belly),y-.02-g.random()*.06,math.sin(a)*.115*W*(1+belly)),.026,.006,.03,SH))
    if skirt or gown:
        for k in range(26):
            a=k/26*2*math.pi;y0=.98;y1=(.46 if skirt else .46)+g.random()*.13;r0=.135*W;r1=.19*W+.02*math.sin(k*2.4);A(cone((math.cos(a)*r0,y0,math.sin(a)*r0*.75),(math.cos(a)*r1,y1,math.sin(a)*r1*.85),.032,.013,.022,SH))
    if not(skirt or gown or apron or vest or loin or bare==2):
        BW=W*(.84 if bare==1 else 1)
        for i in range(20):a=i*.314;b2=a+.33;A(cone((math.cos(a)*(.153*BW+.012)*(1+.3*belly),1.005,math.sin(a)*(.110*BW+.012)*(1+.5*belly)),(math.cos(b2)*(.153*BW+.012)*(1+.3*belly),1.005,math.sin(b2)*(.110*BW+.012)*(1+.5*belly)),.0125,.0125,.002,BO))
    # bites: flesh showing through
    if ribs and not vest and not apron and not bare:
        q=1 if g.random()<.5 else -1;c0=(q*.10*W,1.20,.085*W+(.18*belly))
        A(ell(c0,(.055,.065,.05),.008,FL,1))
        for i in range(4):y=1.235-i*.024;A(cone((q*.055,y,.075*W+.18*belly),(q*.135*W,y-.012,.050*W+.12*belly),.0065,.006,.004,TE))
        sh,el=J[-q][:2];A(ell(tuple(sh+np.array((-q*.02,.035,.05))),(.045,.035,.04),.008,FL,1));e=J[q][1]*.5+J[q][2]*.5;A(ell(tuple(e+np.array((0,0,.030))),(.025,.055,.022),.006,FL,1));A(cone(tuple(J[q][1]*.8+J[q][2]*.2+np.array((0,0,.006))),tuple(J[q][1]*.2+J[q][2]*.8+np.array((0,0,.004))),.010,.009,.003,TE))
    if gown:
        A(ell((0,1.34,-.125),(.070,.120,.045),.010,SK,1));A(ell((0,1.33,-.075),(.060,.105,.020),.008,FL));[A(ell((0,1.42-i*.032,-.092),(.010,.011,.012),.006,TE)) for i in range(7)];[A(cone((e*.02,1.40-i*.045,-.088),(e*.058,1.375-i*.045,-.080),.0065,.0055,.004,TE)) for e in S for i in range(4)];A(cone((-.15*W,1.10,.075),(.15*W,1.15,.080),.010,.010,.006,SH));A(ell((0,1.47,.075),(.045,.055,.040),.012,SK,1));A(ell((0,1.44,.028),(.060,.050,.050),.010))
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
    lo3=(-.62*max(1,arm*.92)-.25*big-.18*belly-.12*(musc>0),-.01,-.30-.1*belly);lo3=(lo3[0]-(.12 if spikes else 0),lo3[1],lo3[2]-(.06 if spikes else 0));hi3=(-lo3[0],1.72 if spikes else 1.62,.44+.16*belly);s=.0076
    d,M=run(B,lo3,hi3,s,'z');nz=gaussian_filter(g.standard_normal(d.shape).astype(np.float32),2.4);xx,yy,zz=np.meshgrid(*[np.arange(d.shape[i])*s+lo3[i] for i in range(3)],indexing='ij')
    F1=gaussian_filter(g.standard_normal(d.shape).astype(np.float32),(3.2,9,3.2));F1/=F1.std();F2=gaussian_filter(g.standard_normal(d.shape).astype(np.float32),(9,3.0,9));F2/=F2.std();kn_=np.exp(-((yy-.50)/.10)**2)+np.exp(-((yy-1.03)/.07)**2)+.35*np.exp(-((yy-.16)/.05)**2);fold=.0042*(1-np.abs(F1))*(1-.6*np.clip(kn_,0,1))+.0062*(1-np.abs(F2))*np.clip(kn_,0,1)-.002;d=d+nz/nz.std()*np.where((M==SK)|(M==FL),.0013,.0010)+np.where((M==SH)|(M==PA),fold,0)
    bh=keep(mesh(d,M,lo3,s,hi),120);bl=keep(mesh(d,M,lo3,s,int(lo*.72)),20)
    # ---- head ---- a starved skull with the lips gone
    H=[];A=H.append;hy=1.56;f=1.08 if not musc else 1.02;c=lambda x,y,z:(x*f,hy+y*f,z*f);op=min(1,.40+mouth*.45);jd=-.012-.030*op
    rnd=lambda k:(g.random()-.5)*k
    if hair==1:
        A(ell(c(0,.147,-.020),(.0775,.081,.0975),.004,HA));A(ell(c(0,.098,.098),(.080,.072,.082),.012,HA,1));A(ell(c(0,.02,.03),(.12,.055,.10),.012,HA,1))
        for i in range(150):
            a_=g.random()*6.283;q_=g.random()**.55;y=.150+.076*math.cos(q_*1.5);r_=math.sin(q_*1.5);x0,z0=math.cos(a_)*.076*r_,-.018+math.sin(a_)*.094*r_
            if z0>.050 and y<.185:continue
            A(cone(c(x0,y,z0),c(x0*1.10+rnd(.014),y-.018-g.random()*.022,z0*1.08+rnd(.014)),.0060,.0010,.005,HA))
    if hair==2:
        A(ell(c(0,.146,-.020),(.0785,.083,.0985),.004,HA));A(ell(c(0,.088,.100),(.066,.090,.084),.012,HA,1));A(ell(c(0,.0,.04),(.10,.060,.09),.012,HA,1))
        for i in range(190):
            a_=math.pi*(-.20+1.40*g.random());r0=.45+.55*g.random();x0,z0=math.cos(a_)*.080*r0,-math.sin(a_)*.092*r0-.006;L=(.14+g.random()*.20)*(1.15 if gown else 1);yt=.128+.088*math.sqrt(max(0,1-r0*r0*.98));w1=(math.cos(a_)*.090+rnd(.016),math.sin(a_)*-.098+rnd(.016))
            A(cone(c(x0,yt,z0),c(w1[0],.090,w1[1]),.0062,.0056,.004,HA));A(cone(c(w1[0],.090,w1[1]),c(w1[0]*1.06+rnd(.034),.090-L,w1[1]*1.03+rnd(.034)),.0056,.0008,.004,HA))
        for x in(-.062,-.054,-.046,-.030,.036,.043,.052,.060,.066):A(cone(c(x*.4,.218,.020),c(x*.95,.140,.076-abs(x)*.35),.0050,.0040,.004,HA));A(cone(c(x*.95,.140,.076-abs(x)*.35),c(x*1.12+rnd(.014),-.01-g.random()*.09,.098-abs(x)*.48),.0040,.0007,.003,HA))
    tw=1+.12*(musc>0)
    A(ell(c(0,.140,-.012),(.0745,.084,.095),.02 if not hair else .003));A(ell(c(0,.120,.030),(.061,.055,.055),.022));A(ell(c(0,.062,.028),(.059*tw,.064,.056),.024));A(ell(c(0,.034,.050),(.040*tw,.032,.041),.018))
    A(cone(c(0,-.15,-.020),c(0,.02,-.022),.047*(1+.7*musc),.047,.030))
    for q in S:
        A(cone(c(q*.050*tw,.036,-.004),c(q*.045*tw,-.022+jd*.6,.018),.0175,.0170,.022));A(cone(c(q*.045*tw,-.022+jd*.6,.018),c(q*.014,-.046+jd,.068),.0165,.0145,.020))   # jaw
        A(cone(c(q*.049*tw,.046,.030),c(q*.042*tw,-.024+jd*.7,.034),.0115,.0110,.018))                                                                                    # cheek skin over the gap
        A(ell(c(q*.045,.067,.057),(.0175,.0105,.0190),.018));A(cone(c(q*.010,.1115,.0850),c(q*.044,.1175,.0670),.0098,.0095,.013))
    for q in S:
        for kk in range(4):A(ell(c(q*(.0395-.0010*kk),.018-(.044-jd)*kk/3,.063-.0015*kk),(.0135,.0135,.0200),.012))
    A(ell(c(0,-.047+jd,.071),(.0225,.0150,.0150),.014));A(ell(c(0,-.030+jd*.8,.026),(.041,.018,.046),.022))
    for q in S:
        A(ell(c(q*.058*tw,.020,.050),(.0125,.0240,.0200),.016,SK,1));A(ell(c(q*.069,.112,.030),(.0080,.0200,.0220),.014,SK,1))
        A(ell(c(q*.0295,.0905,.0920),(.0165,.0122,.0230),.008,FL,1));A(ell(c(q*.0295,.0905,.0655),(.0145,.0145,.0145),.0008,EY))
        A(cone(c(q*.0165,.0815,.0860),c(q*.0300,.0765,.0850),.0028,.0032,.004));A(cone(c(q*.0300,.0765,.0850),c(q*.0425,.0815,.0720),.0032,.0024,.004));A(cone(c(q*.0155,.0995,.0870),c(q*.0430,.1010,.0730),.0032,.0030,.005))
        A(cone(c(q*.022,.068,.0850),c(q*.036,.060,.0760),.0040,.0030,.006))
        A(ell(c(q*.0725,.084,-.010),(.0080,.0250,.0150),.014));A(ell(c(q*.0820,.087,-.006),(.0040,.0150,.0090),.004,SK,1))
        A(cone(c(q*.044,.018,-.034),c(q*.024,-.128,.022),.0100,.0080,.014));A(cone(c(q*.012,-.03+jd,.022),c(q*.010,-.130,.020),.0056,.0052,.010))
    A(cone(c(0,.100,.0860),c(0,.070,.1000),.0070,.0090,.011))
    if seed%3!=2:
        A(ell(c(0,.0640,.1010),(.0095,.0085,.0100),.008))
        for q in S:A(ell(c(q*.0095,.0620,.0930),(.0058,.0062,.0090),.006))
        for q in S:A(ell(c(q*.0052,.0560,.1040),(.0030,.0040,.0065),.002,FL,1))
    else:
        for q in S:A(ell(c(q*.0052,.0660,.1010),(.0046,.0120,.0130),.002,FL,1))
    yt_=.0235;yb_=-.0300+jd;my=(yt_+yb_)/2;mh=(yt_-yb_)/2;A(ell(c(0,my,.092),(.0255,mh,.042),.005,FL,1));A(ell(c(0,my,.028),(.036,mh*1.15,.024),.006,FL))
    q=1 if g.random()<.5 else -1;A(ell(c(q*.040,my+.012,.066),(.0130,.0110,.0180),.006,FL,1))      # one cheek gone at the corner
    for i in range(18):   # what is left of the lips
        a0,a1=i/18*6.283,(i+1)/18*6.283;p_=lambda a:c(.0262*math.cos(a),my+mh*1.02*math.sin(a),.0905-19*(.0262*math.cos(a))**2+(.004 if math.sin(a)>0 else -.010*-math.sin(a)-.0));A(cone(p_(a0),p_(a1),.0030+.0014*g.random(),.0030+.0014*g.random(),.005,FL))
    n=11
    for i in range(n):
        t=(i-(n-1)/2)/((n-1)/2);x=t*.0245;z=.0900-.020*t*t;lz=.0800-.018*t*t;yu=my+mh*.90*math.sqrt(max(.10,1-t*t*.80));yl=my-mh*.90*math.sqrt(max(.12,1-t*t*.78))
        A(ell(c(x,yu+.0010,z-.0030),(.0040,.0050,.0046),.004,FL));A(ell(c(x*.94,yl-.0010,lz-.0020),(.0040,.0048,.0046),.004,FL))
        cn=1.40 if abs(i-5)==3 else 1;L=(.0098+.0040*g.random()+.003*mouth)*cn
        if g.random()>.09:A(cone(c(x,yu-.0020,z),c(x+rnd(.0020),yu-.0020-L,z+rnd(.002)+.0006),.0029,.0013 if cn>1 else .0021,.0008,TE))
        if g.random()>.12:A(cone(c(x*.94,yl+.0018,lz),c(x*.94+rnd(.0020),yl+.0018+L*.85,lz+rnd(.002)+.0010),.0028,.0013 if cn>1 else .0020,.0008,TE))
    A(ell(c(rnd(.008),my-mh*.62,.066),(.0135,.0065,.024),.004,FL))
    A(ell(c(.034*-q,.176,.060),(.020,.015,.014),.004,FL,1));A(cone(c(.018*q,.140,.0880),c(.050*q,.052,.0800),.0030,.0022,.003,FL,1))
    if hood:A(ell(c(0,.115,-.030),(.108,.125,.115),.01,SH));A(ell(c(0,.080,.095),(.066,.092,.085),.012,FL,1));A(ell(c(0,.110,.010),(.066,.078,.078),.004));A(ell(c(0,.05,.030),(.046,.064,.054),.02));A(cone(c(-.07,-.05,-.02),c(.07,-.05,-.02),.060,.060,.05,SH));[A(ell(c(q*.029,.0905,.072),(.0136,)*3,.001,EY)) for q in S]
    if helm:
        A(ell(c(0,.150,-.012),(.108,.098,.122),.006,ME));A(cone(c(0,.120,-.10),c(0,.05,-.095),.055,.045,.03,ME));A(ell(c(0,.065,.12),(.078,.075,.075),.008,ME,1));A(ell(c(0,.085,.028),(.058,.060,.050),.01));A(cone(c(-.09,.135,.085),c(.09,.135,.085),.012,.012,.02,ME))
        for q in S:A(ell(c(q*.029,.0905,.090),(.0165,.0125,.0205),.006,FL,1));A(ell(c(q*.029,.0905,.069),(.0136,)*3,.001,EY));A(cone(c(q*.095,.10,.0),c(q*.055,-.045,.062),.008,.008,.006,ME))
    if 0:
        for i in range(12):a=g.random()*6.28;A(ell(c(math.cos(a)*.060,-.075+g.random()*.05,math.sin(a)*.055),(.022+.016*g.random(),)*3,.012,FL if i%2 else SK))
    lo4=(-.19,hy-.18-(.24 if hair==2 else 0),-.20);hi4=(.19,hy+.29,.19);s2=.0031;d2,M2=run(H,lo4,hi4,s2,'zh');nz=gaussian_filter(g.standard_normal(d2.shape).astype(np.float32),2.0);xx,yy,zz=np.meshgrid(*[np.arange(d2.shape[i])*s2+lo4[i] for i in range(3)],indexing='ij')
    n2=gaussian_filter(g.standard_normal(d2.shape).astype(np.float32),(5,1.6,5));d2=d2+(nz/nz.std()*.00055+n2/n2.std()*.00055)*((M2==SK)|(M2==FL))+np.where(M2==HA,.0016*np.sin(xx*420+np.sin(yy*30)*4)*np.sin(zz*300+yy*20),0)
    hh=keep(mesh(d2,M2,lo4,s2,9000),60);hl=keep(mesh(d2,M2,lo4,s2,1700),12)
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
        if mt is not None and (apron or skirt or gown or loin):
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
    PALC=np.array([[.50,.49,.43],[.33,.050,.040],[.80,.80,.80],[.80,.80,.80],[.70,.61,.40],[.80,.80,.80],[.085,.075,.070],[.95,.93,.80],[.20,.21,.23]])
    def col(v,mt,oc,head):
        q=[map_coordinates(n/n.std(),((v+[1+seed*.37,seed*.21,1])*k).T,order=1,mode='wrap') for n,k in zip(NZ,(60,95,80 if head else 40))];o=oc[:,None];C=PALC[np.minimum(mt,8)].copy();sk=(mt==SK)[:,None]
        ve=np.exp(-(np.abs(q[0])/.09)**2)[:,None];C=np.where(sk,C*(1-.30*ve*np.array([[.7,.55,.35]]))*(1+.10*np.clip(q[1],-1.5,1.5))[:,None],C);bruise=np.clip(q[2]*.8-.35,0,1)[:,None];C=np.where(sk,C*(1-bruise*np.array([[.30,.52,.40]])),C)
        bl=np.clip((q[2]*.55+q[0]*.35-.42)*2.2,0,1);Y=v[:,1]
        if head:y=(Y-hy)/f;bl=np.maximum(bl*.30,np.exp(-((np.hypot(v[:,0]/f,(y+.045)*.62)-.024)/.020)**2)*(v[:,2]>.03)*.95);dk=np.zeros(len(v))
        else:bl=np.maximum(bl*.6,sm(1.12,1.36,Y)*sm(1.49,1.42,Y)*np.exp(-(v[:,0]/.09)**2)*(v[:,2]>.05)*.9);hnd=sm(.98,.86,Y)*(np.abs(v[:,0])>.24);bl=np.maximum(bl,hnd*.75)
        if head:
            md=np.exp(-((v[:,0]/f)/.030)**4)*sm(.018,-.0,np.abs(y+.004)-.022)*sm(.074,.058,v[:,2]/f)*(v[:,2]>-.01);C=np.where((mt==FL)[:,None],C*(1-.90*md[:,None]),C)
        for s_ in(-1,1):e=np.exp(-((np.hypot(v[:,0]/f-s_*.031,(Y-hy)/f-.0905))/.021)**2)*(v[:,2]>.03);C=np.where(sk,C*(1-.74*e[:,None]*np.array([[.80,1,.95]])),C)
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
 ('gasbag',dict(seed=5,w=.98,bare=1,feet=1,hair=0,hand=1.1)),('skitter',dict(seed=4,w=1.0,arm=1.22,hand=1.45,bare=1,feet=1,loin=1,hair=0)),
 ('riot',dict(seed=6,w=1.12,vest=1,helm=1,hair=0,sleeve='long')),('howler',dict(seed=7,w=.90,arm=1.06,mouth=1.4,hair=2,gown=1,feet=1,sleeve='short',hand=1.25)),
 ('butcher',dict(seed=8,w=1.42,musc=.45,belly=.45,apron=1,hair=0,hi=16000)),('colossus',dict(seed=9,w=1.42,musc=.95,arm=1.10,hand=1.75,bare=2,feet=1,shorts=1,spikes=1,hair=0,mouth=.6,hi=22000))]
if __name__=='__main__':
    out={'par':PAR,'bones':BN,'k':{}}
    for n,k in KIND:
        if len(sys.argv)>1 and n not in sys.argv[1:]:continue
        out['k'][n]=zed(n,**k)
    if len(sys.argv)>1:
        try:o=json.loads(open('zed.js').read()[11:]);o['k'].update(out['k']);out=o
        except Exception as e:print(e)
    open('zed.js','w').write('window.ZED='+json.dumps(out,separators=(',',':')))
