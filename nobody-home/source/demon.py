src=open('monster.py').read();exec(src[:src.index("# ---------- body ----------")]);exec(src[src.index("# ---------- bones ----------"):src.index("# ---------- bones ----------")+src[src.index("# ---------- bones ----------"):].index("bw=keep(bw,120)")])
import json;hy=2.09;rng=np.random.default_rng(8);c=lambda x,y,z:(x,hy+y,z)
B=[];A=B.append
# trunk: a starved, wide-shouldered thing under tight hide
A(ell((0,1.60,-.03),(.168,.235,.118),.02));A(ell((0,1.76,-.045),(.185,.085,.092),.05));A(cone((0,1.42,-.045),(0,1.16,-.03),.078,.082,.07));A(ell((0,1.30,.028),(.070,.11,.045),.05));A(ell((0,1.13,-.03),(.140,.080,.092),.05));A(cone((0,1.80,-.055),(0,1.95,-.01),.070,.060,.06));A(cone((0,1.95,-.01),(0,2.07,.0),.060,.054,.04))
for s in S:
    A(ell((s*.075,1.665,.066),(.075,.055,.030),.03));A(cone((s*.012,1.80,.055),(s*.12,1.835,.03),.016,.012,.014));A(cone((s*.02,1.80,.05),(s*.05,2.05,-.0),.014,.018,.018));A(ell((s*.13,1.86,-.06),(.075,.05,.06),.05))
    for i in range(3):A(ell((s*.030,1.49-i*.075,.066-i*.006),(.027,.030,.016),.012))
    for i in range(8):
        y0=1.72-i*.045;W=.140+.030*math.sin((i+1)/9*2.4);D=.112+.012*math.sin((i+1)/9*2.6);last=None
        for j in range(9):
            a=-1.45+(j/8)*(.95+1.45);x=s*math.cos(a)*W;z=-.03+math.sin(a)*D;y=y0-(.045+.012*i)*(j/8)
            if last:A(cone(last,(x,y,z),.0085,.0085,.013))
            last=(x,y,z)
    A(ell((s*.225,1.80,-.03),(.062,.066,.060),.03));sh,el,wr=(s*.232,1.80,-.03),(s*.318,1.33,-.05),(s*.376,.86,.0)
    A(cone(sh,el,.044,.027,.03));A(ell((s*.268,1.62,-.005),(.038,.10,.040),.03,tz=-s*.19));A(ell((s*.285,1.58,-.055),(.030,.10,.030),.03,tz=-s*.19));A(ell(el,(.034,.038,.036),.016));A(cone((s*.318,1.33,-.085),(s*.33,1.25,-.12),.018,.002,.012,3))
    A(cone((s*.314,1.31,-.045),(s*.366,.87,-.004),.032,.018,.02));A(ell((s*.336,1.2,-.04),(.034,.10,.034),.02,tz=-s*.12))
    A(cone((s*.375,.865,0),(s*.394,.765,.012),.030,.040,.02))                       # broad hands, hooked claws
    for q,(dx,dz,L) in enumerate(((-.010,.050,.125),(.004,.020,.150),(.010,-.012,.145),(.010,-.042,.12))):
        k0=(s*(.394+dx),.770,.012+dz);k1=(s*(.402+dx*1.6),.770-L*.55,.030+dz*1.35);k2=(s*(.396+dx*1.6),.770-L,.046+dz*1.45);A(cone(k0,k1,.0135,.0115,.010));A(ell(k1,(.0145,.0145,.0145),.006));A(cone(k1,k2,.0110,.0085,.006));A(cone(k2,(k2[0]-s*.004,k2[1]-.075,k2[2]+.028),.0085,.0006,.004,3))
    A(cone((s*.36,.83,.03),(s*.335,.745,.075),.015,.011,.012));A(cone((s*.335,.745,.075),(s*.328,.67,.092),.0095,.0006,.004,3))
    th,kn,an=(s*.088,1.10,-.025),(s*.108,.61,.045),(s*.114,.12,-.05)               # shaggy legs, hooves
    A(cone(th,kn,.095,.056,.04,2));A(cone(kn,(s*.112,.36,-.055),.052,.040,.03,2));A(cone((s*.112,.36,-.055),an,.036,.026,.02,2))
    for i in range(46):
        a=rng.random()*6.28;t=rng.random();p=np.array(th)*(1-t)+np.array(kn)*t if t<.99 else np.array(kn);r=.088*(1-t)+.050*t
        if rng.random()<.45:u=rng.random();p=np.array(kn)*(1-u)+np.array(an)*u;r=.046*(1-u)+.026*u
        q0=p+np.array([math.cos(a)*r,0,math.sin(a)*r]);L=.06+rng.random()*.06;A(cone(tuple(q0),tuple(q0+[math.cos(a)*.018,-L,math.sin(a)*.018-.01]),.012,.002,.012,2))
    A(ell((s*.115,.085,-.02),(.040,.045,.052),.02,2));A(cone((s*.115,.07,.0),(s*.117,.022,.030),.043,.050,.012,5));A(ell((s*.117,.03,.075),(.0065,.06,.05),.006,1,1));A(ell((s*.117,-.02,.03),(.1,.021,.12),.004,5,1))
lo,hi,s=(-.50,-.01,-.26),(.50,2.12,.22),.0072
d,M=run(B,lo,hi,s,'dem');nz=gaussian_filter(rng.standard_normal(d.shape).astype(np.float32),2.0);d=d+nz/nz.std()*.0011*(M<3);bm=keep(mesh(d,M,lo,s,30000),200)
def hide(v,mt,oc,head):
    n=[gaussian_filter(np.random.default_rng(k).standard_normal((72,)*3).astype(np.float32),2.2,mode='wrap') for k in(1,2)];g=[map_coordinates(q/q.std(),((v+[1,0,1])*f).T,order=1,mode='wrap') for q,f in zip(n,(62,100))]
    pal=np.array([[.185,.150,.140],[.10,.02,.015],[.055,.045,.042],[.62,.55,.42],[1,.62,.10],[.10,.085,.075]]);C=pal[np.minimum(mt,5)]*(.25+.75*oc[:,None]);fl=mt==0
    C=np.where(fl[:,None],C*(1+.22*np.clip(g[1],-1.5,1.5))[:,None],C);cr=np.exp(-(np.abs(g[0])/.095)**2)*np.clip(1.15-.6*oc,0,1);m_=np.ones(len(v))
    if not head:m_=np.exp(-((v[:,1]-1.58)/.26)**2)*(np.abs(v[:,0])<.24)+.55*np.exp(-((v[:,1]-.85)/.20)**2)*(np.abs(v[:,0])>.3)
    else:m_=.8*np.exp(-((v[:,1]-hy-.03)/.09)**2)
    k=np.clip(cr*m_*1.25,0,1)*fl;return np.clip(C*(1-k[:,None])+np.array([[1.,.24,.02]])*k[:,None],0,1)
body=pack(bm[0],bm[1],bm[2],hide(bm[0],bm[3],bm[4],0),weights(bm[0],'body'));print('body',len(bm[0]),len(bm[2]))
# head: heavy brow, split cheeks, coal eyes, curling horns
H=[];A=H.append
A(ell(c(0,.150,.015),(.084,.092,.105),.02));A(ell(c(0,.095,.060),(.066,.080,.075),.03));A(cone(c(0,-.05,.0),c(0,.05,.02),.058,.062,.04));A(cone(c(0,.095,.115),c(0,.040,.165),.030,.026,.03));A(ell(c(0,.020,.120),(.040,.030,.045),.03))
A(ell(c(0,-.045,.085),(.044,.032,.058),.03));A(cone(c(0,-.065,.125),c(0,-.105,.150),.020,.012,.02))
for q in S:
    A(cone(c(q*.006,.150,.125),c(q*.072,.172,.098),.018,.016,.012));A(cone(c(q*.045,.070,.115),c(q*.080,.095,.055),.017,.014,.014));A(cone(c(q*.060,.060,.085),c(q*.042,-.045,.095),.013,.014,.018))
    A(cone(c(q*.080,.100,.0),c(q*.140,.120,-.055),.018,.004,.012))                                   # ears swept back
    A(ell(c(q*.012,.040,.183),(.0065,.008,.014),.004,1,1));A(ell(c(q*.085,.155,.07),(.012,.030,.03),.018,0,1))
A(ell(c(0,-.012,.095),(.046,.030,.070),.008,1,1))
for i in range(-9,10):x=.0082*i;A(ell(c(x,-.012+.00055*i*i,.150-.00095*i*i),(.012,.021-.0007*abs(i),.030),.005,1,1))
for q in S:A(ell(c(q*.036,.122,.128),(.0225,.0135,.034),.008,1,1,tz=q*.42));A(ell(c(q*.036,.120,.108),(.0125,.0125,.0125),.002,4))
for up in(1,0):
    for i in range(17):
        k_=(i-8)*1.0;x=.0082*k_;y=-.012+.00055*k_*k_;z=.144-.00095*k_*k_;L=(.017+rng.random()*.012)*(1.5 if abs(i-8) in(3,4) else 1);q_=1 if up else -1;A(cone(c(x,y+q_*.022,z),c(x*1.02,y+q_*(.022-L),z+.004),.0048,.0006,.002,3))
for q in S:
    last=None;N=46
    for i in range(N+1):
        t=i/N;a=.35+t*5.1;R_=.135*(1-.52*t);p=np.array([q*(.055+.205*t**.85-.02*math.sin(a)),.175+.035+R_*math.sin(a)*.92,-.055-R_*(1-math.cos(a))*.62+.12*t]);r=.040*(1-t)**.8+.004;r*=1+.10*math.sin(t*95)
        if last is not None:A(cone(c(*last[0]),c(*p),last[1],r,.006,5))
        last=(p,r)
for i in range(10):a=-1.2+i*.27;A(cone(c(math.sin(a)*.05,.232-abs(a)*.02,-.02+.03*math.cos(a)),c(math.sin(a)*.075,.262-abs(a)*.03,-.09),.012,.002,.012,2))
lo2,hi2=(-.34,hy-.13,-.30),(.34,hy+.42,.21);d2,M2=run(H,lo2,hi2,.0036,'demh');nz=gaussian_filter(rng.standard_normal(d2.shape).astype(np.float32),2.0);d2=d2+nz/nz.std()*.00055*(M2==0);hm=keep(mesh(d2,M2,lo2,.0036,30000),200);print('head',len(hm[0]),len(hm[2]))
head=pack(hm[0],hm[1],hm[2],hide(hm[0],hm[3],hm[4],1),weights(hm[0],'head'))
js='window.DEMON='+json.dumps({'mesh':{'dbody':base64.b64encode(body).decode(),'dhead':base64.b64encode(head).decode()},'model':{'bones':BN,'pivot':[PV[b] for b in BN],'parts':[['dbody',0,'hide'],['dhead',0,'hide']]}});open('demon.js','w').write(js);print(len(js)>>10,'KB')
