// During playback the camera crosses the editing filament into a deep fold.
// The mantle, inner lamellae and cilia bend around the same aperture.
(() => {
  "use strict";
  const common=`
    precision highp float;
    uniform vec4 camera, tilt, slow, current, sound, joint, frame, pulse, sense, reflex;
    uniform float molt;
    const float TAU=6.283185307;
    float sq(float x){return x*x;}
    float bell(float x){return exp(-x*x);}
    mat2 rot(float x){
      float c=cos(x),s=sin(x);
      return mat2(c,s,-s,c);
    }
    vec3 view(vec3 p){
      p.yz=rot(tilt.x)*p.yz;
      p.xz=rot(tilt.y)*p.xz;
      p.xy=rot(tilt.z)*p.xy;
      return p;
    }
    vec4 project(vec3 p) {
      float z=1.64-p.z;
      vec2 xy=(p.xy*camera.y+camera.zw*z)*2.;
      return vec4(xy.x/camera.x,xy.y,.82*z-1.29,z);
    }
  `;

  const body=common+`
    attribute vec4 point;
    varying vec3 normal, place;
    varying vec4 chart;
    varying vec2 tissue;
    uniform float layer;
    // The near edge recoils first. A neighbouring frill follows it as
    // pressure increases, leaving the far side of the aperture open.
    float shelter(float a){
      float nearSide=clamp(.47+.58*dot(vec2(cos(a),sin(a)),sense.xy),0.,1.);
      return (.36+.64*nearSide)*(.21*sense.z+.78*sense.w+.63*reflex.w)
        +.12*reflex.x+.06*reflex.y;
    }
    vec3 mantle(float u, float a, out vec2 surface) {
      float t=frame.x, q=joint.w;
      float bend=sin(a*2.+q+.35*slow.x);
      float lobe=.66*cos(3.*a-.45+slow.y*.43)+.29*sin(5.*a+q+u*2.)+.46*bend;
      float arch=.5+.5*cos(a-1.96-.34*current.x);
      float recess=.5+.5*cos(a+1.57+slow.x*.2);
      float spiral=a-.46*u+.24*sin(a+1.73*u+q)
        +.08*sin(3.*a+u*3.1-q)+.065*current.y;
      float tide=.38*current.z+.46*slow.z+.08*sin(t*.57+u*5.+a);
      float angle=spiral+.087*sin(5.*spiral+u+tide);
      float w=sin(9.*angle+q+2.7*u+1.26*sin(4.*a+u+.54*tide)+.73*tide);
      float vein=sin(18.*angle+7.*u+1.74*w+tide);
      float frill=.56*w+.23*vein+.21*sin(37.*angle+9.*u+q+tide*.36);
      float seal=joint.x*bell((u-.21)*3.2);
      float opening=.179+.029*slow.z+.021*current.x-.049*seal+.017*sound.x;
      float root=bell(u*3.6);
      float curl=shelter(a)*bell((u-.16)*3.);
      opening-=.076*curl;
      float radius=opening*(.87+.19*bend+.098*w)*(.65+.35*root);
      radius+=.348*(u+.1*sin(3.14*u));
      radius*=1.+(.128*lobe+.098*frill+.24*cos(a-.64))*smoothstep(-.16,.8,u);
      float reach=bell(2.5*(u-.52));
      float inner=bell((u-.19)*6.);
      float fan=.068*arch*reach*(1.+lobe*.65)+.022*inner;
      // The surface responds after the internal tissue has contracted.
      float recoil=(sound.x-sound.y)*bell((u-.36)*4.);
      float z=-.195+.233*sin(u*3.46)+fan+.037*recoil*arch;
      z+=reach*(.093*lobe+.055*frill+.105*current.y*bend);
      z+=.028*sin(5.*a+u*4.+q+.62*tide)+.026*inner*w;
      z+=.076*seal-.078*recess;
      float turn=a+.38*u+.125*sin(2.*a+u+slow.z)+.093*current.w*u;
      turn+=curl*.43+.12*reflex.z*root;
      z+=.081*curl;
      float x=radius*cos(turn)*(1.25-.29*bend);
      float y=radius*sin(turn)*(.82+.12*slow.w+.23*arch);
      x+=u*u*.105+.022*inner*current.w;
      float archway=sin(2.*a+q+.16*current.y);
      x*=1.17+.19*archway+.25*recess*u;
      y*=.88+.14*cos(a+.4)+.36*pulse.x-.23*curl;
      z+=.083*reach*archway-.055*inner;
      y+=.047*sin(a*3.+u*3.)*reach;
      surface=vec2(frill,lobe);
      return vec3(x,y,z);
    }
    // The two chambers share a pressure neck. They draw apart at a word
    // boundary and coalesce. The pulse in the outer gel trails the centre.
    vec3 sac(float f,float a,float shell,out vec2 surface){
      float t=frame.x, q=joint.w;
      float split=pulse.y, bridge=joint.x*(1.-split);
      float strain=sin(4.*a+f*6.4+current.z)+.63*sin(9.*a+f*13.+q+.44*current.x);
      float pores=sin(13.*a+f*15.+strain+q+.32*t);
      float fold=.033*strain+.012*pores;
      float theta=a+.3*sin(1.2*f+slow.x)+.13*current.y;
      // Volume migrates between the chambers before the wall responds.
      float migrate=sin(t*.71+q+current.x*.52);
      float bulge=(.052+.017*migrate)*bell((f+.43+.09*current.y)*2.94)
        +(.035-.013*migrate)*bell((f-.38-.07*slow.w)*3.25)
        +.019*bell((f-.05*cos(t*.55))*4.3)*(.77+.26*sound.y);
      float traveling=.014*bell((f-.62*sin(.84*t+q))*6.);
      bulge+=traveling;
      float ends=sqrt(max(.0,1.-f*f));
      ends*=1.+.46*pow(abs(f),4.);
      float throat=bell(f*5.3);
      float lick=bell((f-.46*sin(.86*t+q))*6.);
      float ripple=sin(24.*abs(f)-pulse.w*14.)*pulse.w;
      float r=(.014+bulge+.012*bridge*throat+.0035*lick+shell*(.014+.007*throat))*ends;
      r*=1.+fold*(1.+shell)+.068*sound.y+.06*current.w+.046*ripple;
      r*=1.-throat*(.18+.064*slow.z+.801*split);
      r*=1.+.08*reflex.x-.08*sense.w+.043*reflex.y;
      // The first calcified ribs emerge under the membrane. Their spacing
      // matches the plates that gather around the next shot's amber axis.
      float growth=molt*smoothstep(-.48,.42,1.76*molt-.82-f*.67);
      float rib=.5+.5*cos(f*TAU*10.5+.47*strain+1.13*sin(9.*f+.7*theta));
      r*=1.-growth*(.49+.136*rib);
      float x=f*(.12+.016*current.x+.027*split)+.012*slow.w;
      x-=f*f*f*.018;
      x=mix(x,f*.183,molt);
      float y=(-.014-.019*current.y)*sin(f*3.1+slow.z*.62)+.011*current.x+.012*slow.x;
      float z=-.083+.014*sin(5.*f+slow.x)+.01*current.z+.008*sound.x;
      vec3 p=vec3(x,y+r*cos(theta),z+r*sin(theta));
      p.x+=r*(.033*strain+.112*cos(theta+current.y))+.011*sin(4.12*f+current.z);
      p.xz=rot((.31*current.w+.34*sin(t*.32+q))*(1.-molt))*vec2(p.x,p.z+.083);
      p.z-=.083;
      p.xy=rot(.20*slow.z+.32*sin(t*.25+q*.82))*p.xy;
      p.xy+=sense.xy*(.021-.045*sense.w+.013*f);
      p.z+=.009*sense.z-.029*sense.w+.008*reflex.x;
      surface=vec2(strain,throat);
      return p;
    }
    vec3 cable(float u,float a,float seed,float size,out vec2 surface){
      // Fine load-bearing strands fan out from shared contact points.
      float n=fract(seed),root=floor(seed)*2.39996;
      float f=sin(root*3.71+.2*sin(root))*0.89+.12*(n-.5);
      float anchor=cos(root+.23);
      f=mix(f,sign(anchor)*(.98-.12*n),smoothstep(.42,.94,abs(anchor)));
      float phi=2.78*root+(n-.5)*.82;
      vec3 p=sac(f,phi,.98,surface);
      vec3 q=mantle(.04+size*.17,root+n*.11,surface);
      float curl=sin(6.*u+root+.73*current.y+.36*frame.x);
      vec3 offset=vec3(.009*curl+.016*current.x,.026*sin(root+slow.y),.035*cos(2.*root+current.z));
      offset+=vec3(.016*sin(root+u*6.),.012*curl,.023*sin(u*4.+root*2.));
      offset+=vec3(.006,.008,.012)*(n-.5)*sin(13.*u+root+.48*current.x);
      float t=smoothstep(.0,1.,u)*.25+u*.75;
      vec3 span=q-p;
      p=mix(p,q,t)+sin(u*3.141593)*(offset+vec3(.006,.004,.009)*pulse.y*curl);
      float width=(.00027+.00044*size+.0024*pow(n,8.))*(.64+1.39*pow(abs(2.*u-1.),4.));
      float leader=step(.93,n);
      width+=.004*leader*bell((u-.061+.017*curl)*9.);
      vec3 side=normalize(cross(span+vec3(.0001),vec3(.1,.25,1.)));
      p+=side*width*a;
      surface=vec2(curl,n);
      return p;
    }
    vec3 nucleus(float u,float a,float seed,float size,out vec2 surface){
      if(layer<6.5)return sac(u,a,layer-5.,surface);
      if(layer<7.5)return cable(u,a,seed,size,surface);
      if(layer>8.5){
        float f=fract(size);
        float position=fract(seed*94.24);
        float k=.08+.66*fract(position+.12*floor(size));
        k+=.085*sin(frame.x*.57+seed*4.)+.041*pulse.w;
        vec3 center=cable(k,0.,seed,f,surface);
        float radius=(.00068+.005*pow(fract(size*36.37),3.))*(.72+.28*surface.x);
        return center+radius*vec3(cos(a)*sin(u),sin(a)*sin(u),cos(u));
      }
      // Trapped vesicles use the membrane's own local coordinates.
      float theta=seed*17.38;
      float lengthwise=.83*sin(seed*54.5+joint.w*.07);
      vec3 p=sac(lengthwise,theta,.35+.63*fract(seed*1.463),surface);
      vec3 dir=vec3(cos(a)*sin(u),sin(a)*sin(u),cos(u));
      vec3 axis=vec3(1.22+.2*current.y,.96,.89);
      return p+dir*size*axis*(1.+.08*sound.x+.075*sin(a*3.+2.*u+seed)*sin(u));
    }
    vec3 shape(float u,float a,float seed,float size,out vec2 surface){
      if(layer>4.5)return nucleus(u,a,seed,size,surface);
      if(layer<.5)return mantle(u,a,surface);
      float t=frame.x;
      if(layer>3.5) {
        // Thin outer hood. It is attached along the lip, but floats
        // above the folds near the aperture on a different current.
        float axis=a+.17*sin(u*2.6+.86*current.y+seed);
        vec3 p=mantle(.035+.71*u,axis,surface);
        float flap=sin(u*3.141592);
        float ridges=.57*sin(11.*a+5.*u+.53*current.x)
          +.19*cos(21.*a+13.*u+current.z);
        p.xy+=vec2(cos(axis),sin(axis))*flap*(.014+.033*current.w);
        p.z+=flap*(.094+.034*ridges+.052*sin(3.*axis+current.x)+.062*size);
        return p;
      }
      if(layer>2.5){
        // Small embedded pockets of marrow hug the moving tissue. Each
        // ellipsoid has its own local basis, aspect ratio and depth.
        float axis=fract(seed*3.7731), root=.042+.288*axis;
        vec3 p=mantle(root,seed,surface);
        float r=size*(1.+.063*sin(3.*a+4.*u+seed)*sin(u));
        vec3 c=vec3(cos(a)*sin(u),sin(a)*sin(u),cos(u));
        c.xy*=vec2(1.18,.92);
        c.xy=rot(seed+.47)*c.xy;
        c.z-=.09;
        return p+r*c;
      }
      if(layer<1.5) {
        // Fine gills attached by a narrow foot along the interior wall.
        float root=seed, d=size;
        float tip=sin(3.141593*u);
        float curl=shelter(root);
        float twist=root+(.25*current.y+.27*sin(root*3.+joint.w))*u+.31*curl*tip;
        vec3 p=mantle(.07+.43*u,twist,surface);
        float flap=.23*sin(root*5.+current.z+u*3.)+.1*current.x+.077*sound.x;
        vec3 tangent=vec3(-sin(twist),cos(twist),0.);
        vec3 radial=vec3(cos(twist),sin(twist),0.);
        float wrinkle=.5+.5*cos(31.*u+root*4.+sin(12.*u+t*.22+root)+a*.9);
        float edge=tip*(.018+.082*d)*(.84+.13*wrinkle+.10*sin(u*9.+root*5.+t*.33));
        p+=tangent*a*(.013+.022*d)*(.42+.58*tip)*(1.-.19*wrinkle);
        p.z+=.005+edge*(1.-a*a)+flap*edge+.014*a*tip+.006*wrinkle;
        p+=radial*edge*(-.68+flap-1.33*curl);
        p+=tangent*edge*(.14*current.w+.33*sin(root*3.+u+t*.22));
        return p;
      }
      // Threads bend progressively, delayed from base to tip. Nearby
      // strands share roots so that bundles can split and rejoin.
      float phase=floor(seed)*.824;
      float n=fract(seed),root=phase+(n-.5)*.31;
      float along=.43+.13*sin(phase*7.+n);
      vec3 p=mantle(along,root,surface);
      float branch=cos(phase*4.62);
      float s=sin(phase*2.3+joint.w);
      float curl=.63*current.w+sin(t*.32-s*2.+u*2.4)*.36;
      float turn=root+u*(.65+branch*.31)+.32*current.x+.37*curl;
      float extent=u*(.26+.61*size);
      p.xy+=extent*vec2(cos(turn)*1.3,sin(turn)*.65);
      p.x+=extent*u*(.8*branch-.14*current.y);
      p.y+=extent*(.21*curl+.07*sin(n*3.+t*.45-u*8.));
      p.z+=extent*(.79*s+.12*current.y+u*.22*branch)-.055;
      float width=(.00043+.00081*(1.-u)+.009*pow(n,16.))*(1.-.82*u);
      p+=a*width*vec3(-sin(turn),cos(turn),.13);
      return p;
    }
    void main(){
      float u=point.x,a=point.y,seed=point.z,d=point.w;
      vec2 surface,other;
      vec3 p=shape(u,a,seed,d,surface);
      if(abs(layer-7.)<.25){
        place=view(p);
        normal=vec3(0.,0.,1.);
        chart=point;
        tissue=surface;
        gl_Position=project(place);
        return;
      }
      vec3 du=shape(u+.002,a,seed,d,other)-p;
      vec3 dv=shape(u,a+.002,seed,d,other)-p;
      place=view(p);
      normal=view(normalize(cross(du,dv)));
      chart=vec4(u,a,seed,d);
      tissue=surface;
      gl_Position=project(place);
    }
  `;

  const coat=common+`
    varying vec3 normal, place;
    varying vec4 chart;
    varying vec2 tissue;
    uniform float layer;
    uniform sampler2D cells;
    float lobes(vec2 s){return texture2D(cells,s).r-.5;}
    float fresnel(vec3 n,vec3 ray){return pow(1.-clamp(dot(n,ray),0.,1.),2.68);}
    uniform sampler2D behind;
    vec4 liquid() {
      vec3 n=normalize(normal);
      vec3 ray=normalize(vec3(0.,0.,1.64)-place);
      if(dot(n,ray)<0.)n=-n;
      float u=chart.x,a=chart.y;
      float t=frame.x;
      float focus=clamp(abs(place.z-tilt.w)*(2.6+2.31*pulse.x),0.,1.);
      if(layer>6.5&&layer<7.5){
        float gold=step(.82,fract(floor(chart.z)*.779));
        float strand=bell((u-.29-.37*current.x-.14*tissue.x)*20.);
        float edge=pow(max(0.,1.-abs(chart.y)),.55);
        float glimmer=pow(.5+.5*cos(19.*u+chart.z*4.4+tissue.x),6.);
        float lit=.056+.32*edge+.48*strand+.19*pulse.w+.18*glimmer;
        vec3 base=mix(vec3(.11,.37,.57),vec3(.68,.32,.076),gold);
        vec3 gleam=vec3(.51,.8,.97)*(.29*glimmer+.27*strand)*edge;
        float alpha=.12+.22*edge+.09*glimmer;
        float sheen=(.46+.54*tissue.y)*(.7+.59*glimmer);
        return vec4((base*lit+gleam)*sheen,alpha);
      }
      vec2 uv=vec2(.51*u,a/TAU);
      vec4 cells0=texture2D(cells,uv*vec2(1.,1.)+vec2(.032*tissue.x,.038*current.y));
      vec4 fine=texture2D(cells,uv*vec2(2.,4.)+.043*cells0.r);
      vec4 detail=texture2D(cells,uv*vec2(6.,9.)+.024*fine.r);
      float striae=pow(.5+.5*sin(41.*a+u*21.+5.*cells0.r+3.*fine.r+.74*tissue.x),11.);
      float ridge=bell((cells0.r+.17*fine.r-.49)*37.);
      float freckles=pow(detail.b,2.9);
      float grit=fine.b+freckles+.2*ridge;
      if(layer<7.5){
        n=normalize(n+vec3(fine.r-.5,cells0.g-.5,detail.r-.5)*.146
          +vec3(fine.g-.5,striae-.5,cells0.r-.5)*.075);
      }
      vec3 r=reflect(-ray,n);
      float rim=fresnel(n,ray);
      float top=clamp(.51+.46*n.y-.19*n.x,0.,1.);
      float line=bell((r.y+.28*r.x-.65)*29.)*smoothstep(-.75,.25,r.z);
      float strip=bell((r.x-.6*r.y-.62)*31.)*(1.-smoothstep(.1,.3,abs(r.z+.47)));
      float star=pow(max(0.,dot(r,normalize(vec3(-.69,.53,.42)))),74.);
      float streak=bell((r.y-.44-.17*slow.y)*6.)*.21;
      float glint=.74*rim+.65*line+.73*strip+star+streak;
      float heat=bell((u+.29*sin(.76*t+joint.w)+.18*current.z+.076*cells0.r)*4.2);
      float pit=smoothstep(.11,.82,cells0.a);
      float meniscus=bell((cells0.a-.31)*11.);
      float lip=bell((fine.a-.23)*17.);
      float shadow=clamp(1.-.64*pit-.38*fine.a,0.,1.);
      float pinch=bell(u*6.4)*pulse.z;
      vec3 hue=mix(vec3(1.,.405,.041),vec3(1.,.051,.01),min(1.,pinch*2.));
      vec3 key=vec3(.76,.936,1.);
      if(layer>7.5){
        float glow=.035+.45*pow(1.-top,2.)+.09*top;
        glint+=.32*pow(1.-abs(n.y-.47*n.x)*.68,10.);
        float amber=step(.71,fract(chart.z*84.4));
        vec3 c=mix(vec3(.032,.28,.49),hue,amber)*glow;
        c+=key*(glint+.18*rim+.08*top);
        return vec4(c,focus);
      }
      if(layer>5.5){
        // Sample the *actual* underlying cells. At a grazing angle the
        // transmitted light vanishes into the wet lip of the outer sac.
        vec2 uv0=gl_FragCoord.xy/frame.zy;
        vec2 shift=n.xy*(.006+.011*rim+.002*grit)*camera.y*vec2(1./camera.x,1.);
        vec3 transmitted=texture2D(behind,uv0-shift*.66).rgb;
        transmitted.b=texture2D(behind,uv0-shift*.72).b;
        float frost=.16*striae+.20*ridge+.28*freckles+.14*pow(cells0.b,2.);
        frost+=.22*meniscus+.17*lip;
        vec3 c=transmitted*vec3(.98,.99,1.)*(.92-.45*rim);
        float scale=.5+.5*cos(u*TAU*10.5+.47*tissue.x+1.13*sin(9.*u+.7*a));
        float crust=molt*smoothstep(-.48,.42,1.76*molt-.82-u*.67);
        c+=crust*mix(vec3(.98,.44,.07),vec3(.71,.91,1.),rim)*(1.-scale)*(.21+rim);
        c+=vec3(.04,.27,.44)*(.32*top+.12+.43*rim+frost);
        c+=key*glint*(.24+.31*top+.31*grit+.34*rim);
        c+=key*(.22*meniscus+.29*lip)*(.25+top)*(.23+.82*detail.r);
        c+=hue*(.13*heat+.61*pinch)*(.65+.42*top);
        return vec4(c,focus);
      }
      float rib=.31*sin(21.*a+3.8*u+10.*cells0.r+1.7*fine.r);
      float wave=bell((abs(u)-pulse.w*.91+.044*fine.r)*11.)*pulse.w;
      float honey=.64+.28*cells0.r+.28*fine.r+rib+.37*striae+.17*ridge;
      float warm=.24+.72*heat+.28*joint.x+.23*sound.y+.53*wave+.21*reflex.x-.13*sense.w;
      float shade=.49+.19*top+.21*pow(1.-top,2.);
      vec3 c=hue*shade*honey*warm*shadow*(.64+.36*smoothstep(-.16,.04,place.z));
      c+=vec3(1.,.61,.14)*(.27*meniscus+.31*lip)*(.48+top)*warm;
      c+=vec3(1.,.76,.28)*pow(max(.0,honey*warm),3.)*(.073+.12*grit)*shadow;
      c+=key*(.28*glint+.72*star+.19*freckles+.08*ridge);
      c+=hue*(1.02*pinch+.32*rim);
      return vec4(c,focus);
    }
    void main(){
      if(layer>4.5){gl_FragColor=liquid();return;}
      float u=chart.x, a=chart.y;
      float t=frame.x, q=joint.w;
      float filament=step(1.5,layer);
      if(layer>3.5) {
        vec3 n=normalize(normal);
        vec3 ray=normalize(vec3(0.,0.,1.64)-place);
        if(dot(n,ray)<0.)n=-n;
        vec4 gel=texture2D(cells,vec2(u*.28,a/TAU)*2.+tissue.x*.023);
        n=normalize(n+vec3(.074*(gel.g-.5),.063*(gel.r-.5),0.));
        vec3 ref=reflect(-ray,n);
        float rim=fresnel(n,ray);
        float stripe=bell((ref.y+.49*ref.x-.71+.073*tissue.y)*21.);
        float hot=pow(max(0.,dot(ref,normalize(vec3(-.82,.54,.4)))),65.);
        float shine=.33*stripe+.68*hot+.37*rim+.26*pow(gel.b,3.);
        float fern=pow(.5+.5*cos(a*127.+u*26.+4.*gel.r+tissue.x*3.),8.);
        float foot=smoothstep(0.,.32,u)*(1.-smoothstep(.64,1.,u));
        float extent=.5+.5*sin(3.*a+joint.w+tissue.y*.34+.38*current.x);
        float mask=foot*(.13+.87*extent);
        vec3 color=vec3(.1,.38,.61)*(.08*gel.r+.12*fern+.21*rim)+vec3(.62,.86,.94)*shine;
        gl_FragColor=vec4(color*mask,1.);
        return;
      }
      if(layer>2.5) {
        vec3 n=normalize(normal);
        vec3 ray=normalize(vec3(0.,0.,1.64)-place);
        if(dot(n,ray)<0.) n=-n;
        float rim=fresnel(n,ray);
        vec3 ref=reflect(-ray,n);
        float stripe=bell((ref.y+.42*ref.x-.71)*11.);
        float star=pow(max(0.,dot(ref,normalize(vec3(-.83,.74,.4)))),12.);
        float dish=smoothstep(-.21,.25,place.z);
        float halfTone=smoothstep(-.8,.77,n.y+.39*n.x);
        float warmth=smoothstep(.4,.96,.5+.5*cos(chart.z-2.92));
        float tiny=1.-smoothstep(.002,.021,chart.w);
        vec3 yolk=vec3(1.,.38,.063)*(.38+.36*halfTone+.21*rim+.31*joint.x);
        yolk+=vec3(.94,.71,.29)*pow(1.-halfTone,3.)*.61;
        vec3 ink=vec3(.12,.57,.86)*(.04+.21*halfTone+.51*rim+.32*(1.-halfTone));
        vec3 c=mix(ink,yolk,warmth)*(.47+.37*dish);
        c+=vec3(.88,.95,.98)*(star*.93+stripe*.42+rim*.38+.24*tiny*star);
        float focus=clamp(abs(place.z-tilt.w)*1.44,0.,1.);
        gl_FragColor=vec4(c,focus);
        return;
      }
      float gill=step(.5,layer)-filament;
      if(layer>.5) a=chart.z+chart.y*.031;
      vec2 uv=vec2(u*.48,a/TAU);
      float lobe=tissue.y, ridges=tissue.x;
      float rough=lobes(uv*2.+q);
      vec2 st=uv+vec2(.022*ridges,.012*lobe)+rough*.032;
      vec4 cell=texture2D(cells,st*vec2(1.7,3.));
      vec4 pores=texture2D(cells,st*vec2(4.,8.)+cell.r*.035);
      float broad=cell.r-.5, fine=pores.r-.5;
      float grain=pores.b;
      vec2 wrinkled=vec2(.58*u,a/TAU)+vec2(.016*ridges,.011*lobe);
      if(gill>.5)wrinkled=vec2(.22*u,.034*chart.y+.73*chart.z)+.013*broad;
      vec4 pearl=texture2D(cells,wrinkled*2.6);
      vec4 stipple=texture2D(cells,wrinkled*vec2(3.6,6.3)+.036*pearl.r);
      float grit=texture2D(cells,wrinkled*vec2(7.,14.)).r-.5;
      float dent=cell.g;
      float fracture=pow(1.-.94*abs(sin(28.*a+u*14.+broad*8.+.74*ridges)),6.);
      float filamentLight=pow(1.-.975*abs(sin(103.*a+u*43.+broad*6.+fine*2.)),4.);
      vec3 eye=normalize(vec3(0.,0.,1.64)-place);
      vec3 n=normalize(normal);
      if(dot(n,eye)<0.)n=-n;
      n=normalize(n+vec3((dent-.46)*.16+.14*broad,.16*fine+.108*fracture,.06*rough)
        +vec3((pearl.g-.49)*.132,(stipple.g-.5)*.159,grit*.123));
      vec3 key=normalize(vec3(-.67+.13*current.z,.82,-.15));
      vec3 back=normalize(vec3(.67,.32,-.82));
      vec3 refl=reflect(-eye,n);
      float light=max(0.,dot(n,key));
      float bounce=max(0.,dot(n,back));
      float rim=fresnel(n,eye);
      float side=pow(max(0.,dot(refl,back)),17.);
      float sharp=pow(max(0.,dot(refl,key)),68.);
      float wet=pow(max(0.,dot(refl,normalize(vec3(-.5,.84,.34)))),11.);
      float soft=pow(max(0.,dot(refl,key)),5.);
      float strip=bell((refl.y-.56+.39*refl.x)*31.)*max(.0,refl.z+.21);
      float fleck=pow(max(0.,pores.b),4.);
      float scale=clamp(.388+place.z*1.61-.18*place.x+.07*lobe+.092*ridges+.19*rough,.13,1.);
      float depth=smoothstep(-.34,.24,place.z);
      float shade=.18+.74*light+.32*bounce;
      float scatter=.27+.47*cell.r+.41*max(0.,ridges)+.22*fine;
      float edge=pow(1.-smoothstep(.0,.095,min(u,1.-u)),2.);
      float ooze=clamp(.26+.74*scatter+.34*fracture+.22*filamentLight,0.,1.5);
      vec3 c=vec3(.003,.013,.028)+vec3(.044,.221,.325)*shade*scatter;
      c+=vec3(.04,.13,.21)*(rim+soft+side*.32)*ooze;
      c+=vec3(.085,.15,.15)*(max(0.,dent-.28)*.44+fracture*.19+filamentLight*.17)*shade;
      float inner=bell((u-.18)*5.5);
      float pocket=bell((u-.21-.085*sin(3.*a+q)-rough*.052)*12.);
      float sideglow=.5+.5*cos(a-2.92+.33*current.z);
      float warmth=(.18*pocket+inner*.29)*(.03+.97*sideglow);
      float wake=bell((u+.16*fracture-.28-joint.y*.39)*11.)*joint.x;
      wake+=bell((u-.27+.037*ridges-.29*sound.y)*9.)*sound.x*.51;
      float spark=bell((u-.17+rough*.14)*30.)*pow(.5+.5*cos(17.*a+q+rough*5.),5.);
      float ember=warmth*(.5+cell.r+.38*fracture+.28*spark+.87*joint.x+.34*sound.y);
      if(gill>.5) {
        float thick=1.-abs(chart.y);
        float veins=pow(.5+.5*cos(10.*chart.y+4.*u+fine),4.);
        float transmit=.43+.48*thick+.18*veins+.29*rim;
        ember=(.22+sideglow*.53)*pow(1.-u,.86)*transmit*(.47+chart.w);
        ember+=wake*.29;
        c*=.65+.72*thick;
      }
      vec3 fire=mix(vec3(.99,.361,.078),vec3(1.,.139,.034),joint.z*joint.x*.87);
      c+=fire*ember*(.45+.22*fracture+.37*cell.r+.128*grain);
      c+=vec3(1.,.68,.25)*pow(max(0.,ember),3.)*(.34+.29*fleck);
      float grainLine=bell((pearl.r-.43+.07*stipple.r)*33.);
      float pit=pow(max(.0,pearl.b),3.);
      float dots=pow(max(.0,stipple.b),2.4);
      float scatterLine=.079*fracture+.091*grainLine+.081*filamentLight+.31*pit+.78*dots;
      c+=vec3(.11,.39,.61)*scatterLine*(shade+.13);
      c*=.19+scale*1.36;
      c*=.77+.41*pearl.r+grit*.31;
      c+=vec3(.09,.31,.48)*(rim*.61+edge*.56+soft*.44)*shade;
      float sweep=bell((refl.y-.35+.33*slow.x+u*.24)*5.);
      float strip2=bell((refl.y+.9*refl.x+.41+current.z*.14)*18.)*max(0.,n.y+.23);
      float spec=sharp*2.23+.71*wet+side*.85+strip*.99+rim*.25+fleck*.48+strip2*.71;
      spec+=dots*.44+.46*pit+.113*grainLine*(.71+.28*grit);
      spec+=bell((n.y-.5-.23*n.x)*24.)*.28*(.5+stipple.g);
      spec*=.13+.98*depth+.18*sound.z+.28*sweep;
      c+=vec3(.71,.94,.99)*spec*(.28+.61*cell.r+.54*grain+.31*sound.z);
      c+=vec3(.76,.94,.96)*fleck*(.056+.61*soft+.18*rim);
      if(filament>.5){
        float bundle=floor(chart.z);
        float gold=step(.83,fract(bundle*.139));
        float spark=bell((u-.34+.23*current.x+.11*slow.z)*13.);
        float strength=.028+.21*pow(.5+.5*sin(chart.z*2.63+u*9.+current.x+t*.1),5.);
        c=mix(vec3(.036,.27,.48),vec3(.87,.35,.08),gold)*(strength+.054*sound.z);
        c+=vec3(.21,.34,.39)*(spec*.21+spark*.13);
        c*=(1.-smoothstep(.48,1.,u))*(.28+.72*depth);
      }
      float rake=bell((place.x-.48*place.y-.08-.18*reflex.z)*3.65);
      c*=(1.-.42*pulse.x)*(.31+.83*rake-.13*reflex.w);
      float focus=clamp(abs(place.z-tilt.w)*(1.85+2.26*pulse.x),0.,1.);
      gl_FragColor=vec4(c,focus);
    }
  `;

  const specks=common+`
    attribute vec4 point;
    varying vec4 tint;
    void main() {
      float t=frame.x;
      float angle=TAU*point.x, radius=.021+pow(point.y,1.41)*1.53;
      float z=point.z*1.78-1.02+.057*sin(t*.27+angle*4.);
      vec3 p=vec3(radius*cos(angle)*1.3,radius*sin(angle),z);
      p.xy+=.054*vec2(cos(t*.29+6.*point.y),sin(t*.18+10.*point.z));
      p.xy+=current.yz*.036*z;
      p=view(p);
      float focus=smoothstep(.04,.66-.28*pulse.x,abs(p.z-tilt.w));
      gl_Position=project(p);
      float size=.00048+.0017*point.w+.012*pow(point.w,38.);
      gl_PointSize=clamp(frame.y*camera.y*(size+.022*focus*focus)/(1.64-p.z),1.,95.);
      tint=vec4(.23+.68*point.w,focus,point.x,point.w);
    }
  `;
  const haze=`
    precision highp float;
    varying vec4 tint;
    void main(){
      vec2 d=gl_PointCoord*2.-1.;
      float r=length(d);
      if(r>1.)discard;
      float coc=tint.y;
      float body=pow(1.-r*r,2.);
      float edge=exp(-abs(r-.77)*13.)*.72;
      float spot=exp(-length(d+vec2(.36,.51))*6.);
      vec3 base=mix(vec3(.83,.42,.14),vec3(.44,.76,.93),step(.28,tint.z));
      float spec=mix(body,edge+.21*body,step(.89,tint.w));
      float light=mix(spec+spot,.062*body+.019*edge,coc);
      gl_FragColor=vec4(base*light*tint.x,1.);
    }
  `;

  const film=`
    precision highp float;
    uniform sampler2D image;
    uniform vec4 frame;
    varying vec2 coord;
    float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
    void main(){
      vec4 source=texture2D(image,coord);
      float coc=source.a*source.a;
      vec3 c=source.rgb;
      vec2 px=vec2(1./frame.z,1./frame.y);
      vec2 ray=vec2(.38,.92);
      float grain=noise(gl_FragCoord.xy);
      ray=mat2(grain,1.-grain,grain-1.,grain)*ray;
      float extent=clamp(frame.y*.021,3.2,19.);
      // A tap gathers only from the same plane or a nearer occluder.
      float weight=1.;
      vec3 bloom=vec3(0.);
      for(int i=1;i<=10;i++){
        ray=mat2(-.7374,.6755,-.6755,-.7374)*ray;
        float r=sqrt(float(i)/10.);
        vec2 off=ray*px*r;
        vec4 v=texture2D(image,coord+off*(.58+extent*coc));
        float contribution=.12+.88*smoothstep(coc-.29,coc+.015,v.a*v.a);
        c+=v.rgb*contribution;
        weight+=contribution;
        vec3 light=texture2D(image,coord+off*extent*1.45).rgb;
        bloom+=light*light;
      }
      c/=weight;
      c=mix(source.rgb,c,smoothstep(.0,.1,coc));
      c+=bloom*.024;
      c=vec3(.91,1.,1.06)*c;
      vec2 screen=coord-.5;
      c*=1.-smoothstep(.12,.52,dot(screen,screen))*.82;
      c+=(grain-.5)*.024;
      gl_FragColor=vec4(c,frame.w);
    }
  `;
  function build(gl,vs,fs) {
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.bindAttribLocation(program,0,"point");
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const keys=["camera","tilt","slow","current","sound","joint","frame","cells","image","layer","pulse","behind","sense","reflex","molt"];
    return {program,uniform:Object.fromEntries(keys.map(name=>[name,gl.getUniformLocation(program,name)]))};
  }
  function mesh(gl,points,faces) {
    const coords=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,coords);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
    const indices=faces&&gl.createBuffer();
    if(faces){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),gl.STATIC_DRAW);
    }
    return ()=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,coords);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
      if(indices) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
        gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0);
      }else gl.drawArrays(gl.POINTS,0,points.length/4);
    };
  }
  function field(gl,items) {
    const points=[],indices=[];
    for(const [cols,rows,sample] of items) {
      for(let i=0;i<=cols;i++) for(let j=0;j<=rows;j++){
        const k=points.length/4;
        points.push(...sample(i/cols,j/rows));
        if(i<cols&&j<rows)indices.push(k,k+rows+1,k+1,k+1,k+rows+1,k+rows+2);
      }
    }
    return mesh(gl,points,indices);
  }
  // Repeatable, tileable pore fields made in memory. A tissue coordinate
  // follows each vertex so that the tiny inclusions stay attached.
  function cuticle(gl,random){
    const n=256, values=new Float32Array(n*n), bytes=new Uint8Array(n*n*4);
    for(let side=8;side<=256;side*=2){
      const grid=Float32Array.from({length:side*side},()=>random()-.5);
      const at=(x,y)=>grid[(y%side)*side+x%side];
      const weight=Math.pow(8/side,.61);
      const ease=x=>x*x*(3-2*x);
      for(let i=0;i<n*n;i++){
        const u=i%n*side/n, v=Math.floor(i/n)*side/n;
        const x=Math.floor(u), y=Math.floor(v);
        const dx=ease(u-x),dy=ease(v-y);
        const row=j=>at(x,j)*(1-dx)+at(x+1,j)*dx;
        values[i]+=weight*(row(y)*(1-dy)+row(y+1)*dy);
      }
    }
    for(let i=0;i<n*n;i++){
      bytes[4*i]=Math.max(0,Math.min(255,Math.round(127+values[i]*142)));
      bytes[4*i+1]=128;
      bytes[4*i+2]=random()*84;
      bytes[4*i+3]=0;
    }
    for(let p=0;p<1450;p++){
      const x=random()*n,y=random()*n,r=.42+Math.pow(random(),4)*3.4;
      for(let j=Math.floor(y-r);j<=y+r;j++) for(let k=Math.floor(x-r);k<=x+r;k++) {
        const d=Math.hypot(x-k,y-j)/r;
        if(d>1)continue;
        const offset=((k+n)%n+(j+n)%n*n)*4;
        bytes[offset+1]=128+114*Math.sin((1-d)*6);
        bytes[offset+2]=Math.max(bytes[offset+2],(1-d)*255);
      }
    }
    for(let p=0;p<340;p++){
      const x=random()*n,y=random()*n,r=1+Math.pow(random(),2.8)*8;
      for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
        const d=Math.hypot(x-k,y-j)/r;
        if(d>1)continue;
        const offset=((k+n)%n+(j+n)%n*n)*4+3;
        bytes[offset]=Math.max(bytes[offset],255*(1-d));
      }
    }
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    return tex;
  }

  // A continuously differentiable random current prevents the three
  // layers from cycling together or abruptly changing direction.
  function swell(t) {
    const i=Math.floor(t),x=t-i;
    const value=j=>{const f=Math.sin(j*74.918+13.61)*3348.32;return (f-Math.floor(f))*2-1};
    const a=value(i-1),b=value(i),c=value(i+1),d=value(i+2);
    return b+.5*x*(c-a+x*(2*a-5*b+4*c-d+x*(3*(b-c)+d-a)));
  }
  globalThis.PauseLens=gl=>{
    const skin=build(gl,body,coat);
    const dust=build(gl,specks,haze);
    const optics=build(gl,`attribute vec4 point;varying vec2 coord;
      void main(){coord=point.xy*.5+.5;gl_Position=vec4(point.xy,0.,1.);}`,film);
    let state=5923;
    const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
    const quad=mesh(gl,[-1,-1,0,0,3,-1,0,0,-1,3,0,0],[0,1,2]);
    const mantle=field(gl,[[113,356,(u,v)=>[u,v*Math.PI*2,0,0]]]);
    const hood=field(gl,[[58,208,(u,v)=>[u,v*Math.PI*2,0,.43]]]);
    const gills=[],cilia=[];
    for(let j=0;j<51;j++){
      const angle=(j+random()*.81)*Math.PI*2/51, width=random();
      gills.push([47,10,(u,v)=>[u,v*2-1,angle,width]]);
    }
    for(let j=0;j<275;j++){
      const seed=Math.floor(j/13)+random(), size=.26+.74*random();
      if(j%3!==2)cilia.push([64,1,(u,v)=>[u,v*2-1,seed,size]]);
    }
    const pockets=[];
    for(let j=0;j<230;j++){
      const angle=random()*Math.PI*2;
      const radius=.0011+random()**6*.013;
      pockets.push([8,13,(u,v)=>[.001+u*(Math.PI-.002),v*Math.PI*2,angle,radius]]);
    }
    const brood=field(gl,pockets);
    const lamellae=field(gl,gills),strands=field(gl,cilia);
    const particles=mesh(gl,Array.from({length:4*1870},random));
    // Unit zero belongs to the edit surface across frames.
    gl.activeTexture(gl.TEXTURE1);
    const texture=cuticle(gl,random);
    const chamber=field(gl,[[112,144,(u,v)=>[u*2-1,v*Math.PI*2,0,0]]]);
    const threads=[],spheres=[],pearls=[];
    for(let j=0;j<215;j++){
      const seed=Math.floor(j/9)+random(), d=random();
      threads.push([34,2,(u,v)=>[u,v*2-1,seed,d]]);
      if(j%4===0)for(let index=0;index<3;index++){
        pearls.push([8,11,(u,v)=>[.001+u*(Math.PI-.002),v*Math.PI*2,seed,index+d]]);
      }
    }
    for(let j=0;j<180;j++){
      const seed=random()*9, d=.00074+random()**5*.0081;
      spheres.push([10,16,(u,v)=>[.001+u*(Math.PI-.002),v*Math.PI*2,seed,d]]);
    }
    const silk=field(gl,threads),vesicles=field(gl,spheres),beads=field(gl,pearls);
    gl.activeTexture(gl.TEXTURE2);
    const fluid=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,fluid);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE1);
    const frame=gl.createFramebuffer(),color=gl.createTexture(),z=gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D,color);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    let width=0,height=0;
    function resize(w,h) {
      gl.bindTexture(gl.TEXTURE_2D,color);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,z);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
      gl.bindRenderbuffer(gl.RENDERBUFFER,null);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,fluid);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.activeTexture(gl.TEXTURE1);
      width=w;height=h;
    }
    gl.activeTexture(gl.TEXTURE0);
    let dive=0, split=0, red=0, surge=0, clock=0;
    let last, phase, energy=0, low=0, high=0, close=0, echo=0, warning=0;
    const bell=x=>Math.exp(-x*x);
    return s=>{
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const t=s.time, dt=Math.min(.1,Math.max(0,t-(last??t)));
      const approach=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k));
      const destination=s.seed*.081;
      const fresh=last==null || t-last>.2;
      if(fresh) {
        phase=destination;
        close=echo=warning=split=red=surge=0;
        clock=s.seconds||0;
      }
      const angle=destination-phase;
      const step=dt*.17;
      phase+=Math.max(-step,Math.min(step,Math.atan2(Math.sin(angle),Math.cos(angle))));
      last=t;
      energy=approach(energy,s.energy,5.8);
      low=approach(low,s.low,2.1);
      high=approach(high,s.high,7.3);
      close=approach(close,s.spliced===false?0:bell((s.distance+.14)/.52),6);
      echo=approach(echo,close,1.6);
      warning=approach(warning,s.atRisk?1:0,3.8);
      const a=swell(t*.21),b=swell(t*.289+18.9),c=swell(t*.314+29.2),d=swell(t*.26+54.2);
      const i=swell(t*.45+3.62),j=swell(t*.5+23.6),k=swell(t*.61+14.68),l=swell(t*.34+3.2);
      // A continuous, irregular camera move into and out of the living
      // chamber. Pressure peaks on the audio clock, not the frame clock.
      if(s.progress>=0){
        // A seek (or a jump between audition excerpts) is a new shot.
        // Never race through all the intervening camera positions.
        if(Math.abs(clock-s.seconds)>.8)clock=s.seconds;
        else clock=approach(clock,s.seconds,11);
      }else clock=s.seconds;
      const time=clock;
      const gap=s.spliced===false?Infinity:s.distance;
      const wave=gap>0&&gap<1.3 ? Math.sin(Math.PI*gap/1.3):0;
      const plunge=.5-.5*Math.cos(time*.59+.35*Math.sin(.61*time)+.66*Math.sin(.164*time));
      const {x:sx=0,y:sy=0,watch=0,flinch=0,pulse=0,breath=0,drift=0}=s.sense||{};
      // The folds close during a short hold before the deeper advance.
      const ease=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v);};
      const hold=bell((plunge-.44)*7.8);
      const desired=.17*ease(plunge/.32)+.83*ease((plunge-.49)/.47);
      dive=fresh?desired:approach(dive,desired,4.6);
      split=approach(split,s.wordJoin?bell((gap+.30)/.39):0,10);
      red=approach(red,s.wordJoin?bell((gap+.071)/.22):0,16);
      surge=approach(surge,wave,8);
      const turn=s.peer===6?1-(1-(s.approach||0))**6:0;
      const plungeIn=s.peer===4||s.peer===3?s.approach||0:0;
      const axis=.20*c+.32*Math.sin(t*.25+phase*.82);
      const roll=(.23+.29*a+.08*s.pointerY-.68*dive+.19*Math.sin(time*.29)-.29*plungeIn)*(1-turn)+(.4-axis)*turn;
      const eyeX=(sx*Math.cos(roll)-sy*Math.sin(roll))*watch;
      const eyeY=(-sx*Math.sin(roll)-sy*Math.cos(roll))*watch;
      const yaw=(-.31+.29*b+.13*s.pointerX+.32*dive+.09*echo)*(1-turn);
      const pitch=(-.28+.22*c+.09*s.pointerY+.27*dive)*(1-turn);
      const focus=.021+.047*d-.011*echo-.041*dive;
      const skim=.5-.5*Math.cos(.24*time);
      const magnification=1.56+.29*a+(4.68+2.47*skim*skim)*dive+.39*echo+.09*low;
      const zoom=(s.mobile ? .65 : 1)*(.66+.34*s.depth)*(magnification*(1-turn-plungeIn)+4.18*turn+.51*plungeIn);
      const center=(s.mobile?0:.18-.18*dive)+.081*b+.033*s.pointerX;
      const x=center*(1-plungeIn-turn)+(s.mobile?0:.065*w/h)*plungeIn+.085*turn;
      const y=(.027*c-.013+.028*s.pointerY+.041*dive)*(1-plungeIn-turn);
      function set({program,uniform:u}) {
        gl.useProgram(program);
        gl.uniform4f(u.camera,w/h,zoom,x,y);
        gl.uniform4f(u.tilt,pitch,yaw,roll,focus);
        gl.uniform4f(u.sense,eyeX,eyeY,watch,flinch);
        gl.uniform4f(u.reflex,pulse,breath,drift,hold);
        gl.uniform1f(u.molt,turn);
        gl.uniform4f(u.slow,a,b,c,d);
        gl.uniform4f(u.current,i,j,k,l);
        gl.uniform4f(u.sound,energy,low,high,0);
        gl.uniform4f(u.joint,close,echo,warning,phase);
        gl.uniform4f(u.pulse,dive,split,red,surge);
        gl.uniform4f(u.frame,t,h,w,s.depth);
      }
      gl.viewport(0,0,w,h);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      if(width!==w||height!==h)resize(w,h);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.clearColor(.001,.003,.009,.57);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      set(skin);
      gl.uniform1i(skin.uniform.cells,1);
      gl.uniform1i(skin.uniform.behind,2);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,fluid);
      gl.activeTexture(gl.TEXTURE1);
      gl.uniform1f(skin.uniform.layer,0);mantle();
      gl.uniform1f(skin.uniform.layer,1);lamellae();
      gl.uniform1f(skin.uniform.layer,3);brood();
      gl.uniform1f(skin.uniform.layer,5);chamber();
      gl.uniform1f(skin.uniform.layer,8);vesicles();
      gl.uniform1f(skin.uniform.layer,9);beads();
      gl.activeTexture(gl.TEXTURE2);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      gl.activeTexture(gl.TEXTURE1);
      gl.uniform1f(skin.uniform.layer,6);chamber();
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.colorMask(true,true,true,false);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(skin.uniform.layer,7);silk();
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.uniform1f(skin.uniform.layer,4);hood();
      gl.uniform1f(skin.uniform.layer,2);strands();
      set(dust);particles();
      gl.colorMask(true,true,true,true);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.disable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.bindTexture(gl.TEXTURE_2D,color);
      set(optics);
      gl.uniform1i(optics.uniform.image,1);
      quad();
      gl.disableVertexAttribArray(0);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
      gl.clearColor(0,0,0,1);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    };
  };
})();
