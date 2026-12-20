// Procedural Milky Way illustration. The disk structure is artistic.
// Run with node galaxy-build.cjs to rebuild the two embedded WebP maps.
#include <cmath>
#include <vector>
#include <algorithm>
#include <fstream>
#include <thread>
#include <random>
#include <cstdio>
using namespace std;
constexpr int N = 2952;
const double pi=M_PI,R=1.31;
double map1[512][512];
inline double sq(double x){return x*x;}
inline double G(double x){return exp(-x*x);}
inline double sat(double x){return max(0.,min(1.,x));}
inline double smooth(double a,double b,double x){x=sat((x-a)/(b-a));return x*x*(3-2*x);}
inline double mix(double a,double b,double k){return a+(b-a)*k;}
double noise(double x,double y){
    int i=floor(x),j=floor(y);double s=x-i,t=y-j;
    s=s*s*(3-2*s);t=t*t*(3-2*t);
    return mix(mix(map1[i&511][j&511],map1[(i+1)&511][j&511],s),
               mix(map1[i&511][(j+1)&511],map1[(i+1)&511][(j+1)&511],s),t);
}
double fractal(double x,double y,double amp=.63,int oct=7){
    double sum=0,f=1;
    while (oct--) {
        sum+=noise(x,y)*f;
        double a=x*1.605+y*1.32+2.1;
        y=y*1.605-x*1.32-3.701;
        x=a;
        f*=amp;
    }
    return sum;
}
struct px {float r,g,b,dust,density,flare;};
vector<px> buffer;
inline double phase(double r){double x=log(max( .159,r)/.159);return -.345+3.31*x-.46*(1-exp(-x*6))+.12*x*(x-1.05);}
px sample(double x,double y){
    double r=hypot(x,y);if(r>1.295)return {};
    double a=atan2(y,x),X=x*.924-y*.382,Y=y*.924+x*.382;
    double bulge=G(hypot(X*.8,Y)/.24);
    double bar=G(X/.226)*G(Y/.052),nuclear=G(X/.116)*G(Y/.044);
    double inner=smooth(.116,.267,r);
    double fg=smooth(1.22,.695,r+.146*noise(4*x,4*y)+.085*noise(8*x,8*y));
    double warp=0.027*fractal(x*7,y*7)+.036*fractal(4*x-6,4*y+2);
    double gseed=fractal(x*63,y*63,.79,5);
    double grad=fractal(x*19,y*19,.6,7);
    double turbx=fractal(x*47-2.3,y*47+1.7,.74,6),turby=fractal(x*60+62,y*60+72,.74,6);
    double f=fractal(105*x+0.51*turbx,105*y+0.48*turby,.79,5);
    double finer=fractal(x*311,y*311,.84,3);
    double fine=gseed*.42+f*.45+finer*.18;
    double turbulence=fractal(14*x,14*y,.68,6)*.67+fine*.44;
    // Two perturbed logarithmic arm pairs and a less coherent spur population.
    double aa=a-phase(r)+.09*sin(a*3-6*r)+.196*sin(a*2+6*r)-.066*sin(a*4+4*r)+.055*cos(4*r+5*a);
    aa+=.062*sin(5*a+23*r)+.203*sin(a+9*r)-.36*G((x-.47)/.31)*G((y+.35)/.25)+.34*sin(a*2+1.2)*smooth(.24,.88,r);
    double u=aa*r/3.5+warp*(.22+r*.58)+.0080*turbulence;
    double minorA=aa+(1.65+.27*sin(a+2*r)+.17*cos(5*r-2*a))*(.5+.5*smooth(.17,.36,r));
    double v=minorA*r/3.5+warp*(.28+r*.43)-.0033*grad;
    double period=pi*r/3.5;
    double um=remainder(u,period),vm=remainder(v,period);
    double w=.029+.018*r+.014*noise(4*x,4*y);
    double m=G(um/w),s=G(vm/(w*.72))*smooth(.18,.44,r)*(.71+.24*grad);
    double tr=sin(21*r+3*a+grad*.6);
    double spurs=G((um-.054-.056*tr)/.017)*(.60+.36*noise(x*12,y*12))*smooth(.23,.64,r);
    double main=(m+s+spurs)*smooth(.144,.264,r);
    double skirt=(G(um/(w*2.31))+.69*G(vm/(w*1.84)))*inner;
    double rim=G((um+.007)/(.009+.008*r))+.69*G((vm+.007)/.012)*smooth(.22,.45,r);
    // Dense filaments on the concave edge of each arm.
    double dust1=G((um-.038-.008*grad)/.020)+.85*G((um-.024-.004*turbx)/.006);
    double dust2=.8*G((vm-.033+.008*turbx)/.021)*smooth(.20,.46,r);
    double dustbar=G((Y+.028*std::tanh(X*25)-.20*X*X+.011*turbulence)/.013)*G(X/.222);
    double curl=.94*G((Y+.31*X-.025*grad-.079*turbulence)/.044)*G(r/.204);
    double dl=(dust1+dust2)*smooth(.142,.213,r)+1.18*dustbar+curl;
    double veins=abs(sin(127*um+2.9*turbulence+.94*turbx+.1*finer));
    double dust=(.09+.28*main+.09*skirt+dl+.4*bar)*exp(.46*grad-.64*fine+.29*turbx)*(.75+.74*pow(veins,6));
    dust*=fg*smooth(.013,.087,r);
    double dark=exp(-1.5*dust);
    double cold=smooth(.12,.64,r);
    double decay=exp(-1.21*r)*fg;
    double knot=(main*.55+rim*.84*inner)*min(6.,exp(.69*grad+.84*fine+.58*turby+.26*finer))*dark;
    double dots=(main+.25*skirt+.57*rim*inner+.16)*fg*dark*exp(.85*grad+.57*fine+.32*turby)*(.41+.59*inner);
    double gas=(.082+.31*skirt+.87*main)*decay*exp(.49*turbulence+.18*gseed+.14*grad);
    double haze=(.29*bulge+.36*bar+.166*G(r/.66))*(1+.075*grad)*fg;
    double starfield=knot*.50*decay;
    // The dust reddens the light along the sight line.
    double rr=(gas*mix(1,.45,cold)+haze*1.16)*exp(-.68*dust);
    double gg=(gas*mix(.77,.67,cold)+haze*.81)*exp(-1.08*dust);
    double bb=(gas*mix(.70,1.37,cold)+haze*.69)*exp(-1.52*dust);
    rr+=starfield*.39;gg+=starfield*.58;bb+=starfield*1.16;
    double warm=.34*bar+.21*nuclear;
    rr+=warm*exp(-.78*dust);gg+=.65*warm*exp(-1.03*dust);bb+=.41*warm*exp(-1.6*dust);
    return px{float(rr),float(gg),float(bb),float(dust),float(max(0.,dots)),float(max(0.,knot)*fg)};
}
void particles(){
    mt19937 rng(9147);uniform_real_distribution<double> d;normal_distribution<double> normal;
    auto p=[&](){return d(rng);};
    auto paint=[&](double x,double y,double rad,double v,double r,double g,double b){
        int n=int(rad*2.1+1);
        for(int i=max(0,int(x)-n);i<=min(N-1,int(x)+n);++i)
        for(int j=max(0,int(y)-n);j<=min(N-1,int(y)+n);++j){
            double t=v*exp(-(sq(i-x)+sq(j-y))/sq(rad));
            auto &o=buffer[j*N+i];o.r+=r*t;o.g+=g*t;o.b+=b*t;
        }
    };
    for(int i=0;i<N*N;i++){
        if(d(rng)<.58*buffer[i].density){
            auto &v=buffer[i];
            double q=pow(p(),4)*1.38*sqrt(min(1.f,v.density))+.08;
            bool warm=p()<.155;
            v.r+=q*(warm?1.1:.53);v.g+=q*.74;v.b+=q*(warm?.51:1.41);
        }
    }
    // Star-forming clusters with pink emission and scattered blue light.
    double scale=N/2048.;
    for(int j=0;j<62000;j++){
        int i=p()*(N*N);auto &o=buffer[i];
        if(o.density<.18||o.flare<.1||o.flare*p()<.28||p()>.55)continue;
        double x=i%N,y=i/N;
        bool pink=p()<.46;
        double R=pink?1.85:.44,G=pink?.28:.59,B=pink?.71:1.21;
        double w=.56+pow(p(),4)*1.37;
        double rad=scale*w, l=.24+w*.77;
        paint(x,y,rad*6,.26*l,R,G,B);
        for(int k=0;k<int(22*w);k++){
            double a=x+normal(rng)*rad*3.1,b=y+normal(rng)*rad*2.47;
            paint(a,b,scale*.92,1.05*p()*l,R,G,B);
        }
        paint(x,y,rad*1.33,.7*l,R,G,B);
        paint(x,y,.61*rad,l*1.25,1.4,1.4,1.61);
    }
}
int main(){
    buffer.resize(N*N);
    mt19937 rng(3421);uniform_real_distribution<double> d(-1,1);
    for(auto&row:map1)for(double &a:row)a=d(rng);
    vector<thread> ts;
    for(int k=0;k<9;k++)ts.emplace_back([=](){for(int j=k;j<N;j+=9)for(int i=0;i<N;i++)
        buffer[j*N+i]=sample(R*(2.*(i+.5)/N-1),R*(1.-2.*(j+.5)/N));});
    for(auto &t:ts)t.join();
    particles();
    ofstream o("gas.raw",ios::binary),q("details.raw",ios::binary);
    auto byte=[](double x){return (unsigned char)(sat(x)*255.+.5);};
    for(auto p:buffer){
        for(double c:{p.r,p.g,p.b})o<<byte(1-exp(-.636*c));
        q<<byte(1-exp(-1.04*p.dust))<<byte(p.density*.52)<<byte(p.flare*.41);
    }
}
