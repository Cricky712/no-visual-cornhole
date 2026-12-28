# gloved hands and sleeves for the first-person view: one gripping, one cradling, one over the grip
src=open('monster.py').read();exec(src[:src.index("# ---------- body ----------")])
i=src.index("def keep(");exec(src[i:src.index("bw=keep(bw,120)")])
import json
LE,FA,PL,ST,SL=range(5)  # leather, fabric, plate, strap, sleeve
def finger(A,pts,rs,mat=LE):
    for a,b,r1,r2 in zip(pts,pts[1:],rs,rs[1:]):
        A(cone(a,b,r1,r2,.0035,mat))
        m=tuple(a[k]*.5+b[k]*.5 for k in range(3));A(ell(m,(r1*1.10,)*3,.006,mat))
    for p,r in zip(pts[1:-1],rs[1:-1]):A(ell(p,(r*1.12,)*3,.0025,mat))
def arm(A,wr,el,q):
    wr=np.array(wr);el=np.array(el);d=el-wr;L=np.linalg.norm(d);d/=L;P=lambda t:tuple(wr+d*t)
    A(cone(P(-.012),P(.030),.0275,.0285,.010,LE));A(cone(P(.004),P(.024),.0312,.0312,.002,ST));A(cone(P(.036),P(.043),.0335,.0345,.003,FA))
    A(cone(P(.045),P(L),.0365,.052,.004,SL))
    g=np.random.default_rng(int(abs(el[0])*1e4));u=np.cross(d,(0,1,0));u/=np.linalg.norm(u);v=np.cross(d,u)
    for k in range(15):
        t=.056+k*.0165+g.random()*.006;a0=g.random()*6.28;last=None;r0=.0365+(t/L)*.0155
        for j in range(7):
            a=a0+j*.42;tt=t+.010*math.sin(j*1.1+a0);p=tuple(wr+d*tt+(u*math.cos(a)+v*math.sin(a))*(r0-.0005))
            if last:A(cone(last,p,.0042*math.sin((j+.3)/7*3.14)+.0012,.0042*math.sin((j+1.3)/8*3.14)+.0008,.006,SL))
            last=p
def right():
    B=[];A=B.append;s=lambda y:(-.02-y)*.34
    for i,y in enumerate((-.036,-.057,-.077)):
        z=s(y);k=1-.05*i-(.10 if i==2 else 0)
        K=(.034,y+.002,.004+z);finger(A,[K,(.0335,y,-.030+z),(.006,y-.003,-.0445+z),(-.0215,y-.004,-.030+z)],[.0118*k,.0108*k,.0100*k,.0088*k])
        A(cone((.040,y+.002,.002+z),(.041,y+.001,-.014+z),.0070*k,.0062*k,.002,PL))
    finger(A,[(.033,-.014,.004),(.026,-.012,-.030),(.0175,-.017,-.047),(.0045,-.0195,-.0465)],[.0118,.0104,.0095,.0084]);A(cone((.0385,-.012,.002),(.0360,-.011,-.013),.0070,.0062,.002,PL))
    for y in(-.018,-.034,-.052,-.070):A(cone((.031,y,.004+s(y)),(.022,-.052+(y+.045)*.45,.074),.0135,.0165,.014,FA))
    A(ell((.012,-.030,.056),(.018,.024,.020),.012));A(ell((.020,-.060,.060),(.017,.030,.022),.014))
    finger(A,[(.012,-.022,.056),(-.010,-.006,.040),(-.0225,-.006,.010),(-.0215,-.010,-.017)],[.0160,.0126,.0112,.0092])
    A(cone((.043,-.020,.022),(.036,-.062,.050),.0035,.0035,.003,PL));A(cone((.045,-.032,.018),(.038,-.050,.052),.0030,.0030,.003,PL))
    arm(A,(.019,-.064,.092),(.085,-.205,.345),1);return B
def cradle():
    B=[];A=B.append
    for i,z in enumerate((-.037,-.0135,.0095,.031)):
        k=(1,1.05,1,.88)[i];finger(A,[(.012,-.0405,z+.006),(.0330,-.0290,z),(.0370,-.0050,z-.004),(.0290,.0135*k,z-.008)],[.0122*k,.0110*k,.0100*k,.0088*k])
        A(cone((.022,-.0475,z+.004),(.034,-.040,z+.001),.0066*k,.0060*k,.002,PL))
        A(cone((.010,-.041,z+.004),(-.022,-.046,.018+z*.45),.0140,.0170,.014,FA))
    A(ell((-.012,-.041,.012),(.026,.013,.036),.012));A(ell((-.028,-.038,.024),(.016,.015,.020),.012))
    finger(A,[(-.028,-.036,.018),(-.0355,-.016,-.004),(-.0325,.006,-.026)],[.0145,.0122,.0092])
    arm(A,(-.030,-.058,.058),(-.165,-.190,.300),-1);return B
def over():
    B=[];A=B.append;s=lambda y:(-.02-y)*.34
    for i,y in enumerate((-.030,-.050,-.069,-.087)):
        z=s(y)-.004;k=1-.05*i-(.08 if i==3 else 0);finger(A,[(-.034,y-.002,.004+z),(-.026,y,-.040+z),(.008,y+.002,-.0615+z),(.0395,y+.003,-.045+z)],[.0118*k,.0108*k,.0100*k,.0086*k]);A(cone((-.041,y-.002,.000+z),(-.039,y-.001,-.018+z),.0066*k,.0060*k,.002,PL))
        A(cone((-.032,y,.006+z),(-.028,-.062+(y+.058)*.4,.066),.0135,.0165,.014,FA))
    A(ell((-.026,-.030,.040),(.014,.022,.024),.012));finger(A,[(-.026,-.020,.040),(-.0295,-.002,.012),(-.0265,-.002,-.022)],[.0150,.0120,.0090])
    arm(A,(-.034,-.070,.084),(-.150,-.215,.320),-1);return B
nz=[gaussian_filter(np.random.default_rng(k).standard_normal((64,)*3).astype(np.float32),q,mode='wrap') for k,q in((1,1.6),(2,3.0))]
out={}
for n,B,lo,hi in(('r',right(),(-.045,-.27,-.075),(.15,.03,.40)),('c',cradle(),(-.23,-.26,-.07),(.065,.045,.36)),('o',over(),(-.21,-.28,-.10),(.065,.03,.38))):
    s=.00155;d,M=run(B,lo,hi,s,'arm_'+n);xx,yy,zz=np.meshgrid(*[np.arange(d.shape[i])*s+lo[i] for i in range(3)],indexing='ij')
    d=d+np.where(M==SL,.0011*np.sin(xx*160+np.sin(zz*70)*2)*np.sin(yy*130+zz*60),0)
    v,nn,f,m,o=keep(mesh(d,M,lo,s,9500),100)
    # tighter occlusion for things this small
    g=np.stack(np.gradient(d),0);C=np.array([[.050,.047,.045],[.085,.078,.066],[.022,.022,.024],[.030,.030,.032],[.075,.085,.060]])[np.minimum(m,4)]
    vi=(v-np.array(lo))/s;oc=np.zeros(len(v))
    for r in(.003,.007,.014):oc+=np.clip(1-map_coordinates(d,(vi+nn*r/s).T,order=1,mode='nearest')/r,0,1.4)
    o2=np.clip(1-oc/2.0,0,1);q=[map_coordinates(x/x.std(),((v+1)*k).T,order=1,mode='wrap') for x,k in zip(nz,(240,120))]
    C=C*(.25+.75*o2)[:,None]*(1+.16*q[1]+.10*q[0])[:,None]
    N=len(v);b=struct.pack('<II',N,len(f)*3)+np.rint(np.clip(v,-.45,.45)*72000).astype('<i2').tobytes()+f.astype('<u2').tobytes()+np.rint(np.clip(nn,-1,1)*127).astype('i1').tobytes()+np.rint(np.clip(C,0,.25)*1020).astype('u1').tobytes()+m.astype('u1').tobytes()
    out[n]=base64.b64encode(b).decode();print(n,N,len(f),len(out[n]))
open('arms.js','w').write('window.ARMS='+json.dumps(out,separators=(',',':')))
