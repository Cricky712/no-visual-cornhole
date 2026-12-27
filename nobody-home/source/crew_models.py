import numpy as np,json,base64,io,sys,fast_simplification
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt,binary_opening,binary_fill_holes,label,zoom,map_coordinates
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import spsolve
from skimage.measure import marching_cubes
P='../../people/'
N='crickyhp dotion hoshi nahzty cizzor leelo blade aly steve chloe skeeter kimmy chief nix zelda jax dawson trixie monty'.split()
CW,CH=608,648;HT=1.42
def cell(im,c,r):return np.asarray(im.crop((c*CW,r*CH,c*CW+CW,r*CH+CH))).astype(np.float32)/255
def clean(a,peel):
    m=a[...,3]>.5;l,n=label(m);
    if n>1:s=np.bincount(l.ravel());s[0]=0;m=l==s.argmax()
    m=binary_fill_holes(m) if False else m
    inn=distance_transform_edt(m)>peel                       # take the drawn outline off the edge, so the sides are cloth and hair, not ink
    ix=distance_transform_edt(~inn,return_distances=False,return_indices=True);rgb=a[...,:3][ix[0],ix[1]]
    # the outer band wraps around to the side: melt it into plain colour, leaving leftover ink out
    dt=distance_transform_edt(m);lum=a[...,:3]@np.array([.3,.59,.11]);w=(dt>peel)*np.where((lum<.17)&(dt<26),.02,1.)+1e-6*inn;q=[gaussian_filter(np.where(inn,a[...,c],0)*w,(9,5)) for c in range(3)];d_=gaussian_filter(w,(9,5));soft=np.stack(q,-1)/(d_[...,None]+1e-12)
    ix2=distance_transform_edt(~(m&(d_>1e-4)),return_distances=False,return_indices=True);soft=soft[ix2[0],ix2[1]];k=np.clip((21-dt)/9,0,1)[...,None];rgb=rgb*(1-k)+soft*k
    return m,rgb
def ext(m):
    ys=np.where(m.any(1))[0];L=np.full(CH,np.nan);R=L.copy()
    for y in ys:x=np.where(m[y])[0];L[y],R[y]=x[0],x[-1]
    return ys[0],ys[-1],L,R
def one(i):
    im=Image.open(P+f'art_{N[i]}.webp').convert('RGBA');F,rf=clean(cell(im,1,0),9);Bk,rb=clean(cell(im,4,1),9);y0,y1,L,R=ext(F);b0,b1,bL,bR=ext(Bk);s=HT/(y1-y0)
    # puff the silhouette up: solve for a soap film over it
    k=5;f=F[:CH//k*k,:CW//k*k].reshape(CH//k,k,CW//k,k).mean((1,3))>.5;h,w=f.shape;id_=-np.ones((h,w),int);id_[f]=np.arange(f.sum());n=f.sum();r_=[];c_=[];ys,xs=np.where(f)
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        a,b=np.clip(ys+dy,0,h-1),np.clip(xs+dx,0,w-1);q=id_[a,b];g=q>=0;r_.append(id_[ys,xs][g]);c_.append(q[g])
    A=(diags(np.full(n,4.))-coo_matrix((np.ones(sum(map(len,r_))),(np.concatenate(r_),np.concatenate(c_))),(n,n))).tocsr();u=np.zeros((h,w));u[f]=spsolve(A,np.ones(n));dep=np.sqrt(u*2)*k*s
    yy=(np.arange(h)+.5)*k;t=(yy-y0)/(y1-y0);dep*=np.interp(t,[0,.42,.50,1],[.98,.98,.92,1.0])[:,None];dep=np.minimum(dep,np.interp(t,[0,.40,.50,.72,.80,1],[.36,.36,.17,.155,.12,.13])[:,None]*1.0+.0);dep=gaussian_filter(dep,1.0)
    sd=distance_transform_edt(f)-distance_transform_edt(~f);fld=np.where(sd>0,dep,sd*k*s*.6);px=k*s
    nz=int(.42/px);Z=(np.arange(-nz,nz+1))*px;V=fld[...,None]-np.abs(Z)[None,None]*1.0;V=np.where(np.abs(Z)[None,None]<1e-9,fld[...,None],V)
    pad=np.pad(V,((2,2),(2,2),(1,1)),constant_values=-.1);v,fc,_,_=marching_cubes(pad,0);v,fc=fast_simplification.simplify(v.astype(np.float32),fc.astype(np.int32),target_count=5200);iy,ix_=v[:,0]-2,v[:,1]-2
    X=(ix_+.5)*k;Y=(iy+.5)*k;cx=(L[int(y0+.2*(y1-y0))]+R[int(y0+.2*(y1-y0))])/2;ft=slice(int(y0+.9*(y1-y0)),y1);cx=.5*cx+.5*(np.nanmin(L[ft])+np.nanmax(R[ft]))/2
    pos=np.stack([-(X-cx)*s,(y1-Y)*s,-(v[:,2]-1-nz)*px],1);nr=np.zeros_like(pos);cr=np.cross(pos[fc[:,1]]-pos[fc[:,0]],pos[fc[:,2]]-pos[fc[:,0]]);
    if (cr*(pos[fc].mean(1)-pos.mean(0))).sum()<0:fc=fc[:,::-1];cr=-cr
    for a in range(3):np.add.at(nr,fc[:,a],cr)
    nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
    front=pos[fc].mean(1)[:,2]<0                                 # it faces -z, like the players do
    # atlas: front | back. The back drawing is matched to the front outline row by row
    at=np.concatenate([rf,rb],1);W=CW*2;yb=b0+(Y-y0)/(y1-y0)*(b1-b0);yi=np.clip(np.rint(Y).astype(int),y0,y1);yj=np.clip(np.rint(yb).astype(int),b0,b1);sm=lambda q:gaussian_filter(np.interp(np.arange(CH),np.where(~np.isnan(q))[0],q[~np.isnan(q)]),4)
    l,rr,bl,br=map(sm,(L,R,bL,bR));q=np.clip((X-l[yi])/(rr[yi]-l[yi]),0,1);xb=bl[yj]+(1-q)*(br[yj]-bl[yj])
    Pn=[];Nn=[];U=[];I=[];base=0
    for side in(1,0):
        fs=fc[front==bool(side)];uq,inv=np.unique(fs,return_inverse=True);Pn.append(pos[uq]);Nn.append(nr[uq]);U.append(np.stack([X[uq]/W,Y[uq]/CH],1) if side else np.stack([(CW+xb[uq])/W,yb[uq]/CH],1));I.append(inv.reshape(-1,3)+base);base+=len(uq)
    p=np.concatenate(Pn);nn=np.concatenate(Nn);uv=np.clip(np.concatenate(U),0,1);I=np.concatenate(I)
    # five moving parts: head, arms, legs
    t=1-p[:,1]/HT;ss=lambda a,b,x:(lambda z:z*z*(3-2*z))(np.clip((x-a)/(b-a),0,1));half=(rr-l)[np.clip(((y1-p[:,1]/s)).astype(int),0,CH-1)]*s/2
    head=1-ss(.44,.52,t);leg=ss(.74,.84,t);arm=ss(.52,.60,t)*(1-ss(.84,.90,t))*ss(.115,.165,np.abs(p[:,0]))*(1-leg*(np.abs(p[:,0])<.17));leg=leg*(1-arm);sd_=p[:,0]>0
    Wt=np.zeros((len(p),6));Wt[:,1]=head;Wt[:,2]=arm*sd_;Wt[:,3]=arm*~sd_;lr=ss(-.03,.03,p[:,0]);Wt[:,4]=leg*lr;Wt[:,5]=leg*(1-lr);Wt[:,0]=np.clip(1-Wt.sum(1),0,1)
    o=np.argsort(-Wt,1)[:,:2];ww=np.take_along_axis(Wt,o,1);ww/=ww.sum(1,keepdims=True)
    b6=lambda a:base64.b64encode(a.tobytes()).decode();b=io.BytesIO();Image.fromarray((np.clip(at,0,1)*255).astype('u1')).resize((1024,546),Image.LANCZOS).save(b,'webp',quality=88,method=6)
    d={'n':len(p),'p':b6(np.rint(p*8192).astype('<i2')),'nr':b6(np.rint(nn*127).astype('i1')),'uv':b6(np.rint(uv*65535).astype('<u2')),'si':b6(o.astype('u1')),'sw':b6(np.rint(ww[:,0]*255).astype('u1')),'ix':b6(I.astype('<u2')),'tex':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()}
    js=f'(window.CREW3D??=[])[{i}]='+json.dumps(d);open(f'../crew/c{i:02d}.js','w').write(js);print(N[i],len(p),len(I),len(js)>>10,'KB depth',round(float(np.ptp(p[:,2])),2),flush=True)
for i in range(19):one(i)
