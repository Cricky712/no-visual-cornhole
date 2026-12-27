// prim list -> signed distance grid + material. type 0 cone(ax ay az bx by bz r1 r2) 1 ellipsoid(cx cy cz rx ry rz tiltx tiltz)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct{int t,op,mat;float k,p[8];}P;
static inline float ev(const P*q,float x,float y,float z){const float*p=q->p;if(q->t==0){float ax=x-p[0],ay=y-p[1],az=z-p[2],bx=p[3]-p[0],by=p[4]-p[1],bz=p[5]-p[2];float h=(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz+1e-9f);h=h<0?0:h>1?1:h;ax-=bx*h;ay-=by*h;az-=bz*h;return sqrtf(ax*ax+ay*ay+az*az)-(p[6]+(p[7]-p[6])*h);}
 x-=p[0];y-=p[1];z-=p[2];float c=cosf(p[6]),s=sinf(p[6]),a=c*y-s*z,b=s*y+c*z;y=a;z=b;c=cosf(p[7]);s=sinf(p[7]);a=c*x-s*y;b=s*x+c*y;x=a;y=b;float X=x/p[3],Y=y/p[4],Z=z/p[5],k0=sqrtf(X*X+Y*Y+Z*Z);X/=p[3];Y/=p[4];Z/=p[5];float k1=sqrtf(X*X+Y*Y+Z*Z);return k1<1e-6f?-p[3]:k0*(k0-1)/k1;}
int main(int c,char**v){FILE*f=fopen(v[1],"r");float o[3],s;int n[3],m;fscanf(f,"%f%f%f%f%d%d%d%d",o,o+1,o+2,&s,n,n+1,n+2,&m);P*q=calloc(m,sizeof(P));for(int i=0;i<m;i++){fscanf(f,"%d%d%d%f",&q[i].t,&q[i].op,&q[i].mat,&q[i].k);for(int j=0;j<8;j++)fscanf(f,"%f",&q[i].p[j]);}fclose(f);
 size_t N=(size_t)n[0]*n[1]*n[2];float*d=malloc(N*4);unsigned char*M=malloc(N);
 for(int i=0;i<n[0];i++)for(int j=0;j<n[1];j++)for(int l=0;l<n[2];l++){float x=o[0]+i*s,y=o[1]+j*s,z=o[2]+l*s,D=9;int mt=0;float best=9;
  for(int a=0;a<m;a++){float e=ev(q+a,x,y,z),k=q[a].k;if(q[a].op==0){float h=k-fabsf(D-e);h=h>0?h/k:0;if(e<best){best=e;mt=q[a].mat;}D=(D<e?D:e)-h*h*k*.25f;}else{float w=-e,h=k-fabsf(D-w);h=h>0?h/k:0;if(w>D-.002f){mt=q[a].mat;best=w;}D=(D>w?D:w)+h*h*k*.25f;}}
  size_t I=((size_t)i*n[1]+j)*n[2]+l;d[I]=D;M[I]=mt;}
 f=fopen(v[2],"wb");fwrite(d,4,N,f);fwrite(M,1,N,f);fclose(f);return 0;}
