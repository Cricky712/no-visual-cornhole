#include <math.h>
#include <stdlib.h>
/* source-filter voice: rough glottal pulses and breath through five moving formants */
static unsigned s=1;static double rn(){s=s*1664525u+1013904223u;return s/2147483648.0-1;}
void vox(int n,double sr,int seed,const float*f0,const float*amp,const float*asp,const float*rough,const float*sub,const float*F,const float*bw,double drive,float*out){
 s=seed*7919u+17;double ph=0,per=1,am=1,lj=0,r1=0,y[5][2]={{0}},np=0,rp=0,lp=0,rf=55,pw=0;int cyc=0;
 for(int i=0;i<n;i++){lj+=(rn()-lj)*.004;double f=f0[i]*(1+lj*.9*(.3+rough[i])+.0)*per;ph+=f/sr;if(ph>=1){ph-=1;cyc++;per=1+rn()*(.012+.14*rough[i]*rough[i]);am=1-(cyc&1)*sub[i]*.8+rn()*(.05+.35*rough[i]);}
  double oq=.62-.18*rough[i],g=0;if(ph<oq){double t=ph/oq;g=t<.66?.5*(1-cos(M_PI*t/.66)):cos(M_PI*.5*(t-.66)/.34);}
  double dg=(g-np);np=g;dg*=sr/(f0[i]*22+400);
  rp+=rf/sr;if(rp>=1){rp-=1;rf=38+45*(rn()*.5+.5);}double ram=1-rough[i]*.75*(.5+.5*sin(2*M_PI*rp));
  double w=rn();lp+=(w-lp)*.62;double src=(dg*am*ram+lp*asp[i]*(.35+.9*g)*ram)*amp[i];
  double x=src;for(int k=0;k<5;k++){double Fk=F[k*n+i],B=bw[k]*(1+.5*rough[i]);if(Fk>sr*.46)Fk=sr*.46;double r=exp(-M_PI*B/sr),c=-r*r,b=2*r*cos(2*M_PI*Fk/sr),a=1-b-c;double v=a*x+b*y[k][0]+c*y[k][1];y[k][1]=y[k][0];y[k][0]=v;x=v;}
  double o=x-.86*r1;r1=x;out[i]=tanh(o*drive);}
}
