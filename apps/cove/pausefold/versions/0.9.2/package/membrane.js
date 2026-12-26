// A longitudinal section through a living waveform. Distances are measured
// in viewport heights. Both halves share the same cross-section equations,
// with independent audio samples, material phases and angular origins.
(() => {
  "use strict";
  // A traveling impulse has a sharp arrival, a refracted echo and a long
  // trailing relaxation. Drift and spacing vary deterministically each time.
  const induction = `
    uniform vec4 surge, orient, reflex;
    uniform float onset;
    // A short muscle closes first. Its neighbours tighten as the wave
    // reaches them. Both halves and the filament share one distance axis.
    float startle(float u,float s,float lag) {
      float r=s==0.?(u-.5)*.52:s*(u+.26);
      float d=abs(r-onset)-reflex.w+lag;
      float a=d*9., b=(d+.175)*17.;
      return orient.w*(exp(-a*a)+.45*exp(-b*b))*(1.-smoothstep(1.25,2.65,reflex.w));
    }
    float attention(float u,float s) {
      float x=(s*(.23+u*.68)-orient.x)*2.94;
      return orient.z*exp(-x*x);
    }
    uniform float heal;
    // The throat and detached vesicle share the same moving neck.
    // Negative y points down. Both attachment points stay fixed.
    float ligament(){
      return smoothstep(.014,.198,heal)*(1.-smoothstep(.276,.43,heal));
    }
    float bulbRadius(){
      return (.001+.032*smoothstep(.0,.203,heal))*(1.-smoothstep(.422,.801,heal));
    }
    vec2 bulbOffset(){
      float f=smoothstep(.192,.769,heal);
      float fall=.021*smoothstep(.008,.22,heal)+.029*smoothstep(.24,.485,heal)+.023*f*f;
      return vec2(-.009*smoothstep(.18,.43,heal)-.076*f*f,-fall);
    }
    float arrival(float u,float s,float lag) {
      float r=s==0.?(u-.5)*.52:s*(u+.26);
      float d=surge.y*(r-surge.x)+lag;
      float f=12.8*d, r2=(d+.225)*23.;
      return (exp(-f*f)+.36*exp(-r2*r2))*surge.z;
    }`;
  const vertex = `
    precision highp float;
    ${induction}
    attribute vec2 polar;
    attribute vec3 signal;
    uniform vec2 edge, pointer;
    uniform vec3 sound;
    uniform float warning, tightness, unwind;
    uniform float side, surface, aspect, time, seed, pressure, stress, small, travel;
    varying vec3 position, normal, material;
    varying vec2 chart;
    const float TAU=6.283185307;
    float bell(float x) {return exp(-x*x);}

    // A short contraction followed by a much slower return. Delaying the
    // contraction at different depths lets the tissue slip over the marrow.
    float contraction(float u,float delay) {
      float t=time*.124+side*.172+.044*seed;
      t+=.041*sin(time*.54+side+seed)+.027*cos(time*.76+1.3);
      float phase=fract(t+.141*u-delay);
      return smoothstep(.12,.21,phase)*(1.-smoothstep(.21,.49,phase))
          +.21*bell((phase-.37)*36.)-.16*bell((phase-.57)*18.);
    }

    float widthAt(float u) {
      float right=step(0.,side);
      float root=pow(max(.00001,u),mix(.73,.79,right));
      float mantle=bell((u-mix(.67,.60,right)+.028*sin(seed*1.5))*4.7);
      float stem=bell((u-.254-.043*sin(seed+side))*7.5);
      float hollow=bell((u-.393-.034*cos(seed*1.9))*11.);
      return .0032+(.284+.037*side)*root*(1.-small*.29)*
        (.894+.35*mantle+.21*stem-.114*hollow+.063*sin(seed+side*2.2+9.*u));
    }

    vec2 axisAt(float u,float delay) {
      float q=seed*.58+side*2.1;
      float t=time*.318-delay;
      float y=.139*side+.217*sin(u*5.92+q+t*.23)+.107*sin(9.5*u+q*1.7-t*.69);
      float z=.133*cos(u*4.23+q+t*.29)+.053*sin(8.*u+q+t*.83);
      float tug=contraction(u,delay*.036);
      y+=side*.146*tug+.113*pointer.y+.08*sin(5.6*u-t*.59+q);
      float watch=attention(u,side);
      float recoil=startle(u,side,.038*delay);
      float curl=sin(q+u*7.5+.39*reflex.z);
      y+=.24*watch*orient.y+.067*curl*reflex.y-.105*recoil*(orient.y+curl);
      z+=.12*tug+.108*watch-.20*recoil;
      return vec2(y,z);
    }

    vec3 project(float x,float y,float z,float u) {
      float t=time*.18;
      float view=1./(1.-.68*z);
      x+=z*(pointer.x*.114+.074*sin(t+seed*.3))*smoothstep(0.,.12,u);
      y+=z*(pointer.y*.091+.048*cos(t*.63));
      return vec3(x*view,y*view,z);
    }

    vec3 body(float u,float angle,float level) {
      float q=seed+side*3.92;
      float layer=surface*.62;
      float slow=sin(time*.24+q*.38);
      float t=time*.46+.39*slow+.22*cos(time*.71+side);
      float beat=contraction(u,.029*layer);
      float fire=arrival(u,side,.043+.042*layer);
      float clampWave=startle(u,side,.031*layer);
      float squeeze=reflex.x*bell((u-.49-.15*side-.096*reflex.z)*5.6);
      beat+=fire*.37+clampWave*.54+squeeze*.33;
      float dist=(side<0.?edge.x:1.-edge.y)*aspect;
      float x=side*u*dist;
      float phase=q*.3+u*3.3+.81*sin(5.4*u+q-.41*t)+.22*slow+.19*sin(.72*t-u*5.+side);
      float twist=angle+phase+.22*layer+.36*beat;
      float curl=sin(3.*twist+2.6*u+.13*t+.49*sin(2.*angle+3.*u+q));
      float wave=sin(12.4*u+1.74*curl+2.*angle+q-.33*t);
      float seam=sin(4.*twist+3.4*u+.38*wave-.26*t);
      float flex=sin(21.*u+q+1.1*wave+.35*t+angle);
      float lamella=cos(7.*twist+1.1*wave+u*3.+.19*t);
      float fold=sin(31.*u+twist*2.+q+.76*seam+.69*curl+.63*t);
      float pulse=bell((u-travel)*5.)*sound.x;
      float recoil=stress*exp(-u*4.)*sin(24.*u+t);
      float base=widthAt(u)*(1.+fire*(.082+.05*sin(angle+q)));
      // The side closest to the camera slips behind a thick shoulder.
      float lens=bell((u-.725+.068*sin(.48*t+seed))*6.);
      float impulse=bell((u-1.31*unwind)*6.)*(1.-smoothstep(.44,1.,unwind));
      float root=1.-smoothstep(.08,.39,u);
      base*=1.+.24*impulse-.103*root*tightness;
      base*=1.-.18*clampWave-.089*squeeze+.039*reflex.y*curl+.043*attention(u,side);
      vec2 strand=axisAt(u,layer)*base;
      float r=base*(.71+.518*level+.072*flex+.043*wave+.051*fold);
      float lift=bell((u-.66+.079*slow)*5.1);
      r*=1.+.19*sound.y+.26*pulse+recoil*.21+.096*beat+.046*slow;
      float y=strand.x+base*fire*.084*side,z=strand.y;
      if(surface<.5) {
        // A braided, attenuating connection runs through the thicker sacs.
        float lobe=.5+.5*cos(24.*u+q+1.32*wave+.32*t);
        r*=.04+.088*lobe+.018*sound.z;
        y+=base*(.083*sin(12.*u+t+q)+.05*wave);
        z+=base*.087;
      } else if(surface<1.5) {
        r*=.61+.132*cos(twist*3.+wave)+.041*fold+.036*lamella;
        y+=base*.053*sin(10.*u+q+.28*t);
      } else {
        // A few broad fins fold over one another where the body turns.
        float keel=bell((seam+.25*wave)*2.28);
        float fin=pow(.5+.5*cos(2.*twist+wave*.41+.25*t),4.);
        r*=.897+.164*curl+.066*seam+.054*lamella+.07*keel+(.168+.33*lift)*fin;
        z+=base*(lift*.097+.14*lens);
      }
      x+=side*base*min(1.,dist*1.5)*(.095*curl+.04*seam+.019*wave+.011*fold+.058*recoil);
      y+=r*cos(angle);
      z+=r*.83*sin(angle);
      return project(x,y,z,u);
    }

    vec3 thread(float u,float angle) {
      float weight=sin(u*3.14159265);
      float bead=bell((u-.5-surge.x/.52)*17.)+.44*arrival(u,0.,.047);
      float pull=contraction(u,.021);
      float turn=23.*u+time*.71;
      float spread=.00163+.0023*pressure+.003*sound.y+.005*abs(stress);
      spread+=.002*warning*bell((u-.93)*11.);
      float r=(spread*(.92+.16*cos(turn+angle*3.))+(.0041+.003*sound.x)*bead)*(.92+.08*weight);
      float braid=pow(.5+.5*cos(angle*3.+turn+.4*sin(turn*.51)),3.);
      r+=weight*braid*(.0016+.0012*pressure);
      float fork=.465*smoothstep(.025,.88,unwind);
      float drop=bell((abs(u-.5)-fork)*26.);
      float train=bell((abs(u-.5)-fork*.68)*32.);
      r+=weight*(drop*.009+train*.004)*(1.-smoothstep(.48,.96,unwind));
      r+=weight*.00095*cos(turn-angle);
      float y=weight*(.0021+.0035*pull+.009*sound.x+.009*abs(stress))*
        (sin(9.*u-time*.77+seed)+.31*sin(18.*u+time*.39+2.*seed));
      float stretch=ligament();
      float weightShift=bell(8.*(u-.418));
      float spring=smoothstep(.334,.39,heal)*(1.-smoothstep(.49,.74,heal));
      float echo=bell((abs(u-.418)-1.31*(heal-.37))*18.);
      y-=weight*weightShift*stretch*.013;
      y+=weight*.009*spring*echo*cos((heal-.403)*31.);
      r+=stretch*weightShift*(.016+.005*cos(angle));
      r+=spring*echo*.007;
      // The envelope is zero at both calibrated stops. Shorter pauses
      // bunch the undulations together, without moving either grip.
      float shock=startle(u,0.,.012);
      float crest=sin(u*31.-reflex.w*27.+.5*sin(11.*u+seed));
      float arc=weight*(1.-stretch*weightShift);
      y+=arc*(.0078*shock*crest+.004*orient.y*orient.z+.0026*reflex.y);
      r+=arc*(shock*(.0043+.0028*crest)+.0017*reflex.x*braid);
      return vec3((edge.y-edge.x)*aspect*u,y+r*cos(angle),r*sin(angle));
    }

    // A surface of revolution unites a narrowing ligament and a softly
    // ridged drop. The ligament vanishes when the neck reaches zero.
    vec3 bud(float u,float a) {
      float r=bulbRadius();
      float tether=ligament();
      vec2 center=bulbOffset();
      float zeta=1.+.167*tether+.12*cos(heal*32.)*smoothstep(.38,.55,heal);
      float reach=r*zeta;
      float y=mix(max(.001,center.y+reach),center.y-reach,u);
      float height=(y-center.y)/max(.00001,reach);
      float skin=r*sqrt(clamp(1.-height*height,0.,1.));
      float ridge=sin(a*3.+height*4.+.137*seed+8.*heal);
      float lip=bell((height+.23*ridge+.07)*6.);
      float rad=skin*(.997+.049*ridge+.038*lip+.017*cos(11.*a+5.*height))/sqrt(zeta);
      float f=clamp(y/min(-.0001,center.y),0.,1.);
      float neck=r*tether*(.137+.68*bell(f*5.)+.16*bell((f-.893)*5.));
      neck*=1.-smoothstep(.0,.005,y);
      float width=max(rad,neck);
      float offset=mix(center.x*f,center.x,smoothstep(.0,.59,f));
      return vec3((edge.y-edge.x)*aspect*.418+offset+width*cos(a),y,.004+width*sin(a));
    }

    vec3 nucleus(float u,float scale,float phase,vec3 axis) {
      float dist=(side<0.?edge.x:1.-edge.y)*aspect;
      float base=widthAt(u);
      float right=step(0.,side);
      float q=phase+2.4*seed+right*.73;
      float orbit=phase+.467*sin(time*.287+q)+.129*sin(time*.63+q)+.34*arrival(u,side,.095);
      float fire=arrival(u,side,.079+.043*cos(phase));
      float beat=contraction(u,.003+.024*cos(phase))+fire*.83;
      float offset=.101+.233*(1.-smoothstep(.06,.35,scale));
      vec2 strand=axisAt(u,.023)*base;
      float y=strand.x+base*(.095*sin(10.*u+q*.15)+offset*cos(orbit));
      float z=strand.y+base*(.059+offset*sin(orbit));
      float pulse=bell((u-travel)*6.)*sound.x;
      float r=base*scale*(.915+.09*sin(orbit+q)+.16*sound.y+.08*pulse);
      // Layered yolk and gills share a root. Contraction shortens a sac and
      // pushes its contents out laterally, with the far tip trailing behind.
      float lengthwise=axis.x;
      float ribs=sin(17.*lengthwise+.59*axis.z+q+2.*axis.y);
      float seam=sin(5.*lengthwise+q+axis.y*2.4);
      float ridge=pow(.5+.5*ribs,3.);
      float swelling=.93+.119*lengthwise+.068*seam+.023*ridge;
      float width=r*swelling*(1.+.139*beat);
      float tilt=.24*sin(phase)+.21*side+.059*beat;
      float depth=.22*cos(orbit*.87);
      float reach=r*(1.16+.24*cos(q))*(1.-.21*beat);
      float x=side*dist*u+lengthwise*min(reach,dist*u*.58);
      y+=width*(.86*axis.y+tilt*lengthwise+.061*seam+.16*axis.x*axis.x);
      z+=r*(.73*axis.z+depth*lengthwise+.053*ridge);
      return project(x,y,z,u);
    }

    // Thin, translucent fringes grow in families along each comb. Their
    // roots share a cross-section; only the exposed tips catch the current.
    vec3 cilium(float u,float a,vec3 filament) {
      float lengthwise=filament.x;
      float seedling=filament.y;
      float t=time*.52;
      float phase=seed+side*2.47;
      float wave=sin(9.*u+t+phase+a);
      float scale=widthAt(u);
      float tick=contraction(u,.05+.04*lengthwise)+.89*arrival(u,side,.08+.11*lengthwise);
      vec2 axis=scale*axisAt(u,.71);
      float dist=(side<0.?edge.x:1.-edge.y)*aspect;
      float f=lengthwise;
      float curl=.29*sin(8.1*u+t*.49+phase)+.084*cos(22.*u-1.34*t+2.*a);
      float theta=a+f*(.11+.19*wave+.16*tick+.066*seedling)+f*f*curl;
      float width=.47+f*(.556+.33*seedling+.046*sin(41.*u+phase+wave)+.135*wave+.14*cos(8.*u+phase)+.079*tick);
      vec2 direction=vec2(cos(theta),sin(theta));
      vec2 ray=axis+scale*width*direction;
      float rake=-.098+.24*sin(11.*u+phase)+.089*seedling+.15*wave;
      float dx=scale*f*(rake+f*(.16+curl+.139*tick));
      float radius=.00068+.00057*seedling;
      radius*=.91-.61*f+.87*bell((f-.936)*22.);
      float x=side*(u*dist+dx*min(1.,dist*1.43))+filament.z*radius;
      return project(x,ray.x,ray.y*.83,u);
    }

    // A suture running down each lamina is clamped to the central
    // tissue. A slow wave catches only its freely suspended outer lip.
    vec3 lamina(float u,float v,float a,float lengthwise) {
      float t=time*.392;
      float q=seed+2.52*side+a*2.12;
      float wake=arrival(u,side,.103+.078*v)-.61*startle(u,side,.104+.081*v);
      float dist=(side<0.?edge.x:1.-edge.y)*aspect;
      float scale=widthAt(u);
      float rib=sin(lengthwise*24.2+q+v*2.39+.54*t);
      float slack=sin(6.2*u+q+.58*t)+.43*sin(13.4*u+q-.89*t);
      float wing=pow(max(.0,sin(3.14159265*lengthwise)),.73);
      float mantle=wing*(.74+.19*slack+.041*rib+.18*wake);
      float angle=a+.61*slack*v+.22*contraction(u,v*.13)+.11*wake;
      float reach=.154+v*(.27+1.05*mantle);
      vec2 shaft=axisAt(u,v*.61);
      vec2 yz=shaft+vec2(cos(angle),sin(angle)*.81)*reach;
      float rake=(.093*slack+.36*wing+.064*rib+.119*wake)*v*v;
      float x=dist*u+scale*min(.79,dist)*rake;
      return project(side*x,yz.x*scale,yz.y*scale,u);
    }

    void main() {
      float u=polar.x, a=polar.y;
      float d=.00055;
      vec3 p,du,dv;
      if(surface>6.5) {
        p=lamina(u,a,signal.x,signal.y);
        du=lamina(u+d,a,signal.x,signal.y+d*signal.z)-p;
        dv=lamina(u,a+d,signal.x,signal.y)-p;
        normal=normalize(cross(dv*1800.,du*1800.)+vec3(.000000001));
        material=signal;
        chart=polar;
        position=p;
        float anchor=side>0.?edge.y:edge.x;
        gl_Position=vec4((anchor+p.x/aspect)*2.-1.,2.*p.y,-p.z*.73,1.);
        return;
      }
      if(surface>5.5) {
        p=bud(u,a);
        du=bud(u+d,a)-p;
        dv=bud(u,a+.008)-p;
        normal=normalize(cross(dv*200.,du*1200.)+vec3(.0000000001));
        position=p;
        material=vec3(0.);
        chart=vec2(u,a);
        gl_Position=vec4((edge.x+p.x/aspect)*2.-1.,2.*p.y,-p.z*.73,1.);
        return;
      }
      if(surface>4.5) {
        // Arborized axons run inside the folds and fan out from the
        // medulla. Their attachment points follow the local volume.
        float dist=(side<0.?edge.x:1.-edge.y)*aspect;
        float lag=.053*signal.z;
        float fire=arrival(u,side,lag);
        float t=.56*time;
        float q=seed+side*2.47;
        float scale=widthAt(u);
        float bend=.21*sin(u*7.1+q+.47*t)+.22*sin(u*12.2+.29*t+seed);
        float roll=a+bend+.21*fire+.29*contraction(u,lag);
        vec2 axis=axisAt(u,lag+.29);
        float radius=signal.x*(1.+.089*sin(15.*u+q+roll+.71*t)+.08*fire);
        vec2 yz=scale*(axis+radius*vec2(cos(roll),.72*sin(roll)));
        float thickness=signal.y*(1.09+.84*fire);
        vec3 p=project(side*u*dist,yz.x+thickness,yz.y,u);
        float anchor=side>0.?edge.y:edge.x;
        gl_Position=vec4((anchor+p.x/aspect)*2.-1.,2.*p.y,-p.z*.73,1.);
        position=p;
        material=vec3(signal.x,sign(signal.y),signal.z);
        normal=vec3(0.);
        chart=polar;
        return;
      }
      if(surface>3.5) {
        p=cilium(u,a,signal);
        position=p;
        material=signal;
        normal=vec3(0.);
        chart=polar;
        float anchor=side>0.?edge.y:edge.x;
        gl_Position=vec4((anchor+p.x/aspect)*2.-1.,2.*p.y,-p.z*.73,1.);
        return;
      }
      if(surface>2.5) {
        float latitude=polar.x;
        vec3 axis=vec3(cos(a)*cos(latitude),sin(latitude),sin(a)*cos(latitude));
        u=signal.x+.012*sin(seed+side*4.+signal.z+time*.28)+.04*side*sin(9.*signal.x+seed*.52)*signal.x;
        p=nucleus(u,signal.y,signal.z,axis);
        vec3 dy=nucleus(u,signal.y,signal.z,vec3(cos(a)*cos(latitude+.001),sin(latitude+.001),sin(a)*cos(latitude+.001)));
        vec3 dx=nucleus(u,signal.y,signal.z,vec3(cos(a+.001)*cos(latitude),sin(latitude),sin(a+.001)*cos(latitude)));
        normal=normalize(cross((dy-p)*1000.,(dx-p)*1000.)+axis*.00000004);
        position=p;
        float anchor=side>0.?edge.y:edge.x;
        gl_Position=vec4((anchor+p.x/aspect)*2.-1.,2.*p.y,-p.z*.73,1.);
        chart=vec2(latitude/TAU+.25,a/TAU);
        material=vec3(signal.y,signal.z,contraction(u,.02*cos(signal.z))+arrival(u,side,.079+.043*cos(signal.z)));
        return;
      }
      if(side==0.) {
        p=thread(u,a);
        du=thread(u+d,a)-p;
        dv=thread(u,a+.008)-p;
      } else {
        p=body(u,a,signal.x);
        du=(body(u+d,a,signal.x+d*signal.y)-p)*side;
        dv=body(u,a+.008,signal.x)-p;
      }
      normal=normalize(cross(dv*200.,du*1200.));
      position=p;
      float anchor=side>0.?edge.y:edge.x;
      float x=anchor+p.x/aspect;
      gl_Position=vec4(x*2.-1.,2.*p.y,-p.z*.73,1.);
      chart=vec2(u,a/TAU);
      material=vec3(signal.x,side>0.?exp(-u*13.):0.,bell((u-travel)*6.));
    }`;
  const fragment = `
    precision highp float;
    ${induction}
    uniform float warning, unwind;
    uniform sampler2D detail;
    uniform vec3 sound;
    uniform float side,surface,time,seed,pressure,stress,travel;
    varying vec3 position, normal, material;
    varying vec2 chart;
    float sq(float x){return exp(-x*x);}
    float noise(vec2 uv) {return texture2D(detail,uv).r-.5;}

    void main() {
      float u=chart.x, v=chart.y, t=time;
      float q=side*3.92+seed;
      // Refraction on each inclusion is evaluated in its local normal field,
      // independently from the stretched, ridged skin over the whole specimen.
      if(surface>6.5) {
        float arc=material.y;
        vec3 n=normalize(normal);
        vec2 st=vec2(arc,v*.52);
        float cell=noise(st*.63+.023*t);
        float pore=noise(st*vec2(3.,1.14)+.032*cell);
        float fire=arrival(u,side,.103+.078*v);
        float rib=sin(72.*arc+q+material.x*3.+3.23*cell+1.9*v);
        float hair=pow(.5+.5*rib,6.);
        n=normalize(n+vec3(.13*cell+.087*hair,.13*pore+.042*rib,0.));
        if(n.z<0.)n=-n;
        float edge=sq((1.-v)*148.);
        float ridge=sq((.96-v-.031*cell)*161.);
        float cuticle=pow(1.-n.z,2.);
        vec3 r=reflect(vec3(0.,0.,-1.),n);
        float fiber=pow(max(.0,dot(r,normalize(vec3(-.34,.76,.61)))),27.);
        float trace=sq((r.y-.69+.18*r.x)*16.)+cuticle;
        float tip=pow(max(.0,sin(arc*3.14159265)),.65);
        float mask=tip*smoothstep(.17,.77,v);
        float flare=smoothstep(-.13,.19,position.z);
        float glint=.71*trace+1.14*edge+.73*ridge+fiber*.94+hair*.21;
        vec3 ice=vec3(.51,.848,1.);
        vec3 c=vec3(.003,.021,.081)+glint*ice*(.47+.62*flare+.65*fire);
        c+=vec3(.055,.251,.472)*(.41+.72*cell+hair+.58*fire)*smoothstep(.61,1.,v);
        gl_FragColor=vec4(c,mask*clamp(.42+.68*glint+.27*cell,.07,.96));
        return;
      }
      if(surface>5.5) {
        vec2 st=vec2(2.*u+.17*cos(v*2.+4.*heal),cos(v)*.43+.05*sin(u*14.));
        float cells=noise(st*.41+.14*heal);
        float comb=sin(19.*u+v*2.+3.1*cells-5.2*heal);
        float focus=sq((u-.57)*4.);
        vec3 n=normalize(normal+vec3(cells*.14,.067*comb,0.));
        if(n.z<0.)n=-n;
        float rim=pow(1.-n.z,1.7);
        vec3 ray=reflect(vec3(0.,0.,-1.),n);
        float light=pow(max(0.,dot(ray,normalize(vec3(-.61,.65,.43)))),39.);
        float wet=sq(14.*(ray.y+.234*ray.x-.68));
        float rind=smoothstep(.14,.62,n.z);
        float marrow=smoothstep(.61,.81,n.z+.088*comb+.17*cells);
        vec3 c=mix(vec3(.011,.073,.213),vec3(.036,.258,.412),rind);
        vec3 fire=vec3(.86,.289,.024);
        c=mix(c,fire*(.52+.61*focus+cells*1.1+.19*comb),marrow);
        c+=vec3(1.,.758,.197)*marrow*(focus*.32+max(.0,comb)*.27);
        c+=vec3(.99,.83,.35)*marrow*sq((.15+cells)*14.)*.57;
        c+=vec3(.59,.85,1.)*(.87*rim+.66*wet+1.24*light);
        c+=vec3(1.,.13,.015)*ligament()*(1.-rind)*sq(6.*u);
        c+=vec3(.52,.89,1.)*.19*pow(.5+.5*comb,6.);
        float dissolve=smoothstep(.457,.837,heal);
        float mask=1.-smoothstep(.86,1.15,dissolve*1.46+cells*.4+.11*comb);
        if(mask<.1)discard;
        gl_FragColor=vec4(c,.92*mask*smoothstep(.0,.084,heal));
        return;
      }
      if(surface>4.5) {
        float fire=arrival(u,side,.053*material.z);
        float vein=1.-smoothstep(.21,.98,abs(material.y));
        float nodes=pow(.5+.5*cos(u*192.+q+material.z*2.3),7.);
        float lit=.45+.44*sin(u*25.+q+.57*t+v)+.13*nodes;
        float mask=smoothstep(.11,.37,material.x)*(1.-smoothstep(.76,1.03,material.z));
        float lambda=.5+.5*sin(v*5.+u*11.+t*.22);
        vec3 salt=mix(vec3(.121,.59,.93),vec3(.88,.97,1.),lambda);
        vec3 warm=vec3(1.,.647,.21);
        vec3 hue=mix(warm,salt,smoothstep(.19,.56,material.x));
        gl_FragColor=vec4(hue*1.28+fire*vec3(.14,.11,.04),mask*(.54+.46*vein)*(.18+.57*lit+1.09*fire));
        return;
      }
      if(surface>3.5) {
        float f=material.x;
        float salt=material.y;
        float fringe=.5+.5*sin(u*14.+q+.73*chart.y+f*4.+t*.52);
        float bead=sq((f-.936)*22.);
        float crest=pow(fringe,2.)+.37*bead;
        vec3 color=mix(vec3(.012,.046,.086),vec3(.367,.751,.964),crest*.78);
        float root=smoothstep(.01,.54,f);
        float tip=1.-smoothstep(.946,1.,f);
        float arrivalTip=arrival(u,side,.08+.11*f);
        float alpha=(.171+.32*crest+.17*salt+.55*arrivalTip)*root*tip;
        color+=arrivalTip*vec3(.16,.41,.52)*(.27+.76*bead);
        gl_FragColor=vec4(color+vec3(.31,.32,.36)*bead,alpha);
        return;
      }
      if(surface>2.5) {
        float phase=material.y;
        float breath=material.z;
        float lat=u*6.2831853-1.5707963;
        vec3 axis=vec3(cos(lat)*cos(v*6.2831853),sin(lat),cos(lat)*sin(v*6.2831853));
        vec2 coord=axis.xy*.32+phase*.51+axis.z*vec2(.074,-.095);
        float cloud=noise(coord*.47);
        float capillary=noise(coord*2.3+.039*cloud);
        vec3 pore=texture2D(detail,coord*1.66+cloud*.16).gba;
        float bend=axis.x+.27*axis.y*axis.y+.105*axis.z+.098*capillary+.098*cloud;
        float comb=bend*34.+axis.y*3.6+phase*.41+cloud*4.-breath*.78;
        float shadows=.5+.5*sin(comb);
        float arch=pow(shadows,4.);
        float edge=pow(shadows,22.);
        float marrow=axis.y+.17*axis.x+.052*cloud+.038*sin(3.*axis.x+phase+t*.29);
        float lane=sq(marrow*6.7);
        float axisLight=.5+.5*sin(4.*axis.x+q+.37*t);
        float cellular=pow(.5+.5*cos(37.*marrow+8.*cloud+capillary*3.+phase),2.);
        float live=breath+sound.y*.76;
        vec3 n=normalize(normal+vec3(.116*arch+.114*cloud+capillary*.103,.046*cellular,0.)+
              (pore.xy-.5).xyx*.142);
        vec3 view=reflect(vec3(0.,0.,-1.),n);
        float fresnel=pow(1.-min(1.,abs(n.z)),2.);
        float glint=pow(max(0.,dot(view,normalize(vec3(-.41,.76,.54)))),54.);
        float slit=sq((view.y-.58+.24*view.x)*19.)*max(0.,view.z+.19);
        float rim=sq((view.x-.74-.22*view.y)*12.);
        float front=max(0.,dot(n,normalize(vec3(-.66,.73,.21))));
        float wax=smoothstep(-.06,.26,position.z);
        float glow=(.53+.7*axisLight+.46*live)*(.94+.15*cloud+.19*capillary);
        float flame=pow(.5+.5*cos(comb*.21+q+t*.47),2.);
        float caustic=.25*front+.31*arch+.13*shadows+.23*lane+.14*cellular+.14*flame+.23*fresnel;
        vec3 dark=vec3(.034,.009,.002);
        vec3 color=mix(dark,vec3(.87,.286,.036),clamp(caustic*.88+cloud*.27,.0,1.));
        color*=.23+.82*glow;
        color+=vec3(.91,.39,.058)*(edge*.25+.31*lane+.23*axisLight+.1*shadows)*glow;
        color+=vec3(.97,.62,.25)*glow*(.4*fresnel+.31*flame*arch+.39*pow(lane,3.));
        color+=vec3(.93,.51,.07)*(.12+.30*flame)*glow;
        float veil=smoothstep(.0,.46,material.x);
        // A soft hot filament lights the centre from behind the translucent ribs.
        float spark=sq(3.9*(axis.x-.38*cos(t*.62+phase+.21*seed)))*sq(3.4*marrow);
        color+=vec3(1.,.713,.25)*(.18+1.22*spark)*veil*(.57+.92*breath);
        color*=.75+.25*wax;
        color+=vec3(.942,.916,.799)*(slit*.48+glint*1.31+rim*.16+max(0.,pore.z-.17)*.7);
        gl_FragColor=vec4(color,1.);
        return;
      }
      float drift=side*(t*.294+.19*sin(t*.38+q));
      float a=v*6.28318531;
      float fold=.48*sin(7.3*u+q+a*2.-drift*.56)+.25*sin(22.*u+q+a*3.+drift*.37);
      vec2 st=vec2(u*.82+drift*.011,v+fold*.039+.126*sin(5.5*u+q+t*.176)+drift*.022);
      float large=noise(st*vec2(1.12,1.)+q);
      float fine=noise(st*vec2(3.2,5.)+large*.018);
      vec3 pore=texture2D(detail,st*vec2(1.53,3.)+.011*fold+q*.29).gba;
      // Narrow combs of cartilage are visible where a fold catches the rake.
      float turn=st.y*6.28318531+2.1*u+.21*sin(10.*u+q)+.084*large;
      float crest=sin(3.*turn+fold*1.329+.27*drift);
      float vent=pow(.5+.5*crest,5.);
      float ribs=sin(104.*u+13.*fold+a*4.+large*1.53+.72*drift+crest*.64);
      float rib=pow(.5+.5*ribs,8.);
      float vein=sin(turn*26.+large*2.5+fine*.65);
      float spine=sq(4.3*vein)*smoothstep(-.22,.66,cos(17.*u+fold+q+a*5.));
      vec3 n=normalize(normal);
      vec3 bump=vec3(.043*ribs+.051*large+.032*fine,.068*vein+.072*large+.045*fine,0.);
      n=normalize(n+bump+(pore.xy-.5).xyx*.136);
      if(n.z<0.) n=-n;
      float rim=pow(1.-min(1.,n.z),2.12);
      vec3 r=reflect(vec3(0.,0.,-1.),n);
      float sky=clamp(.5+.5*r.y,0.,1.);
      float sun=max(0.,dot(r,normalize(vec3(-.64,.71,.17))));
      float soft=pow(sun,9.);
      float pin=pow(sun,125.);
      float stripe=sq((r.y-.62+.3*r.x)*16.)*smoothstep(-.13,.84,r.z+.39);
      float rimLight=sq((r.y+.75+.24*r.z)*23.)*(.32+.68*max(0.,-r.x));
      float pearl=pow(max(0.,dot(r,normalize(vec3(.79,.35,-.48)))),31.);
      float nerve=arrival(u,side,.031+.04*surface);
      float reflexLight=startle(u,side,.031+.027*surface);
      float live=sound.x*material.z+.78*nerve+.37*reflexLight;
      float flash=pressure*.27+.57*abs(stress)+warning*.87;
      float contact=material.y;
      // Tight, branching caustics glint as the membrane slides past a fixed light.
      float pinna=turn*4.+fine*.13+large*.46;
      vec2 veinMap=vec2(16.*u+.35*sin(pinna)+.18*large, .96*pinna+.27*sin(8.*u+q));
      float subdiv=abs(noise(veinMap*.15));
      float fibril=sq(subdiv*25.)*smoothstep(.09,.43,.21+fine+.68*fold);
      float eclipse=sq(3.4*(u-.45-.33*cos(t*.316+side*.92)));
      float caustic=.11+.66*eclipse+.51*live+.45*attention(u,side);
      float exposed=smoothstep(-.21,.18,position.z);
      float shade=clamp(.46+.21*n.y+.51*fold+.17*ribs+.57*large,.09,1.);
      float bits=smoothstep(.17,.54,pore.z);
      float glints=(stripe*.67+rimLight*.39+pin*2.94+soft*.24+pearl*.79)*(1.+.4*sound.z);
      vec3 wet=vec3(.71,.93,1.)*(glints+rim*.219+.083*spine+.08*vent);
      wet+=vec3(.63,.92,1.)*bits*(rim+soft+.14);
      vec3 color;
      float alpha;
      if(side==0.) {
        float pinch=smoothstep(.93-warning*.13,1.,u);
        float beacon=.5+surge.x/.52;
        float cell=sq((u-beacon)*18.)+.54*arrival(u,0.,.032);
        float focus=sq((abs(u-.5)-.465*smoothstep(.025,.88,unwind))*26.);
        cell+=.97*focus*(1.-smoothstep(.48,.96,unwind));
        cell+=ligament()*sq(9.*(u-.418))+.49*reflexLight;
        float rise=abs(u-.418)-1.31*(heal-.37);
        cell+=sq(rise*18.)*smoothstep(.34,.41,heal)*(1.-smoothstep(.59,.85,heal));
        color=mix(vec3(.021,.219,.427),vec3(1.,.465,.05),.055+.656*cell+.078*fold);
        color=mix(color,vec3(1.,.10,.014),pinch*flash);
        color+=wet*.61+vec3(.21,.53,.64)*rim+vec3(.52,.27,.08)*cell;
        float braid=pow(.5+.5*cos(a*3.+23.*u+t*.71+.4*sin((23.*u+t*.71)*.51)),5.);
        float amber=.71+.29*cos(q+9.*u+t*.94);
        color+=braid*vec3(.74,.28,.052)*amber;
        alpha=.954;
      } else if(surface<.5) {
        float lamp=pow(.5+.5*cos(u*25.+2.*q+drift*1.39+fold*2.+large),2.);
        float scatter=clamp(.067+.46*lamp+.27*shade+.18*spine+.15*large+.43*live,0.,1.);
        color=mix(vec3(.086,.009,.001),vec3(1.35,.48,.047),scatter);
        color+=vec3(1.,.84,.31)*pow(scatter,3.)*(.43+.62*bits+.81*live);
        color+=vec3(.94,.77,.41)*(spine*.6+.41*rim)+wet*.36;
        color=mix(color,vec3(1.32,.088,.001),contact*(.17+flash*.69));
        alpha=1.;
      } else {
        float radial=clamp(abs(position.y)/(.02+.345*pow(u,.8)),0.,1.);
        float warmth=(1.-smoothstep(.03,.58,radial))*(.33+.67*shade);
        float dust=.5+.5*cos(23.*u+q+crest+fold*4.+drift);
        vec3 ink=vec3(.002,.009,.019);
        vec3 cobalt=vec3(.005,.117,.27);
        vec3 ice=vec3(.21,.651,.96);
        float radialKey=.27+.43*sky+.28*dust+.26*vent+.25*live;
        color=mix(ink,cobalt,clamp(radialKey,0.,1.));
        color*=.19+.817*shade+.22*exposed;
        float glaze=sq((n.y-.42+.17*n.x)*6.8)*(.54+.46*dust);
        float sweep=sq((sin(q+u*7.+a-t*.31)+.15*large)*3.4);
        color+=ice*(.24*rim+.043*rib+.039*sky*exposed+.082*glaze+.085*vent);
        color+=vec3(.145,.53,.89)*sweep*(.56*soft+.63*bits+.58*rim+.27*spine);
        color+=vec3(.027,.18,.245)*pow(dust,4.)*(.35+.5*sky);
        color=mix(color,vec3(.836,.364,.067)*(.33+shade)+vec3(.44,.31,.18)*rib,
                  warmth*(surface<1.5?.42:.064));
        color=mix(color,vec3(1.2,.066,.004),contact*min(1.,.037+flash));
        alpha=(surface<1.5?.266:.165)+.454*rim+.062*rib+.061*spine+.047*dust;
        alpha*=1.-warmth*.21;
        alpha+=glaze*.17+bits*.13+contact*warning*.53+vent*.064;
        alpha=clamp(alpha+glints*.58+.17*bits,0.,.985);
        float gate=smoothstep(-.49,.71,fold+.27*dust+.67*large);
        color+=wet*(.37+.84*gate+.41*sweep)/max(.5,alpha);
        color+=ice*(.17+.4*rim)*spine+vec3(.12,.241,.37)*rib*vent;
        color+=mix(ice,vec3(.94,.58,.16),warmth)*caustic*fibril*(.49+.67*exposed);
        float groove=pow(.5+.5*crest,3.)*(.61+.39*rib);
        float amber=warmth*(.68+.56*vent);
        vec3 luster=mix(vec3(.18,.75,1.),vec3(1.,.45,.12),amber);
        color+=nerve*luster*(.24*rim+.95*groove+.27*glaze+.25*gate+.36*spine+.97*fibril);
        color*=.72+.39*eclipse;
        color*=.395+.605*exposed;
      }
      gl_FragColor=vec4(max(vec3(.0),color),alpha);
    }`;

  const particles = `
    precision highp float;
    ${induction}
    attribute vec4 mote;
    uniform float time, seed, height, side, travel, small, stress, warning, aspect;
    uniform vec2 edge, pointer;
    uniform vec3 sound;
    varying vec3 particle;
    void main() {
      float q=seed+side*3.92;
      if(side==0.) {
        // The smallest inclusions drift beyond the focal plane after
        // separation. The burst originates on the rupturing surface.
        float angle=6.283*mote.x;
        float born=.407+.256*mote.z;
        float t=clamp((heal-born)*2.68,0.,1.);
        float growth=1.-pow(1.-t,2.);
        vec2 nucleus=bulbOffset();
        float scale=(.016+.081*pow(mote.y,.63))*growth+bulbRadius()*.87;
        vec2 spin=vec2(cos(angle+growth*.58),sin(angle+growth*.33));
        vec2 p=nucleus+scale*spin;
        p+=vec2(growth*.11,growth*.023)*mote.z;
        p.y-=.57*scale*spin.y;
        float f=smoothstep(.0,.15,t)*(1.-smoothstep(.39,.97,t));
        f*=1.-smoothstep(.077,.106,-p.y);
        float r=(.0023+.009*pow(mote.w,6.))*(1.25-.65*t);
        vec2 center=vec2(mix(edge.x,edge.y,.418),0.);
        gl_Position=vec4((center.x+p.x/aspect)*2.-1.,2.*p.y,-.1,1.);
        gl_PointSize=max(1.3,r*height);
        particle=vec3(f*(1.09+.46*mote.y),step(.32,mote.y),.71*t);
        if(mote.w<.056) {
          gl_Position=vec4((center.x+nucleus.x/aspect)*2.-1.,2.*nucleus.y,-.3,1.);
          gl_PointSize=height*max(.03,4.*bulbRadius());
          particle=vec3(.081*smoothstep(.012,.15,heal)*(1.-smoothstep(.429,.74,heal)),1.,2.);
        }
        return;
      }
      float u=fract(mote.x+time*(.002+.009*mote.z)*-side);
      float t=time*.318;
      float phi=6.283*mote.y+sin(.32*t+mote.z*5.4)+q*.26;
      float metric=.284+.037*side;
      float radius=metric*pow(u,.76)*(1.-small*.29);
      float shift=seed*.58+side*2.1;
      float surface=.15+.91*mote.z;
      float axis=.139*side+.217*sin(u*5.92+shift+t*.23)+.107*sin(9.5*u+shift-t*.69);
      axis+=.113*pointer.y+.08*sin(5.6*u-t*.59+shift);
      float z=radius*surface*sin(phi);
      float y=radius*(axis+surface*cos(phi)+.09*sound.y);
      float origin=side>0.?edge.y:edge.x;
      float dx=(side>0.?1.-origin:-origin)*u;
      float x=origin+dx/(1.-.68*z)+z*(pointer.x*.069+.04*sin(time*.18+seed*.3));
      float size=.0016+.0032*mote.w+.013*pow(mote.w,27.);
      float mist=step(.836,mote.z);
      if(mist>.5) {
        z=mote.w*.71-.32;
        x=fract(mote.x+.024*sin(t*.31+phi)+pointer.x*.066*z+side*.153*mote.y);
        y=fract(mote.y+side*(.34*mote.x+.06*mote.w))*.79-.395+.031*cos(t*.71+seed+mote.z*41.)+pointer.y*.075*z;
        size*=.57+pow(mote.w,9.)*1.73;
      }
      float amp=sound.x*exp(-pow(abs((u-travel)*6.),2.))+.86*arrival(u,side,.081);
      y+=amp*(1.-mist)*radius*.066;
      float pulse=sin(mote.w*127.+.91*t);
      float alpha=(.36+.67*pulse*pulse)*(.9+amp);
      alpha*=mist>.5?.42:smoothstep(.048,.28,u);
      alpha*=1.-smoothstep(.94,1.,u);
      gl_Position=vec4(x*2.-1.,2.*y,-.73*z,1.);
      gl_PointSize=clamp(height*size*(.47+.86*u+sound.z*.35),1.15,36.);
      if (mote.y<.028) {
        float glow=.06+.56*pow(.5+.5*sin(17.*u+side*t*1.19+q),3.);
        float beam=radius*(axis+.094*cos(19.*u+q+t*side)+.083*sin(27.*u+phi));
        gl_Position=vec4((origin+dx)*2.-1.,2.*beam,-.54,1.);
        gl_PointSize=clamp(height*radius*(.34+1.2*mote.z),4.,195.);
        particle=vec3(glow*(.41+.61*sound.x+amp)*smoothstep(.018,.095,u),1.,2.);
      } else if (mote.y>.998 && side>0.) {
        gl_Position=vec4(edge.y*2.-1.,0.,-.86,1.);
        gl_PointSize=height*(.065+.118*abs(stress)+warning*.17);
        particle=vec3(.06+.37*abs(stress)+warning*.79,1.,3.);
      } else {
        float blur=smoothstep(.09,.33,abs(z));
        if(mist>.5)blur=mix(.39,.98,mote.w);
        particle=vec3(alpha,step(surface,.46),blur);
      }
    }`;
  const droplets = `
    precision mediump float;
    varying vec3 particle;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float d=length(p);
      if(d>1.) discard;
      if (particle.z>1.5) {
        float weight=exp(-d*d*6.)*.21+exp(-d*d*42.)*.34+exp(-d*d*530.)*.44;
        vec3 glow=particle.z>2.5?vec3(1.,.052,.008):mix(vec3(.97,.39,.054),vec3(1.,.82,.39),exp(-d*d*52.));
        gl_FragColor=vec4(glow,particle.x*weight);
        return;
      }
      float rim=exp(-pow(abs((d-.72)*6.),2.));
      float key=exp(-20.*dot(p+vec2(.28,.42),p+vec2(.28,.42)));
      float caustic=max(0.,dot(p,vec2(.26,.91)))*rim;
      float alpha=mix(.08*(1.-d)+rim*.37+key+caustic,.51*(1.-d*d),particle.z);
      vec3 tint=mix(vec3(.38,.74,1.),vec3(1.,.65,.16),particle.y);
      gl_FragColor=vec4(tint+key*.6+caustic*.2,particle.x*alpha);
    }`;

  // An oblique focal plane puts the pinch and inner wall in sharp focus.
  // A small, fixed aperture samples the nearer folds and their stray light.
  const fieldVertex=`
    precision highp float;
    attribute vec2 samplePoint;
    varying vec2 uv;
    void main(){
      uv=.5+.5*samplePoint;
      gl_Position=vec4(samplePoint,0.,1.);
    }`;
  const fieldFragment=`
    precision highp float;
    uniform sampler2D exposedFilm;
    uniform vec2 pixel,pointer,anchor;
    uniform float time,small,rack;
    varying vec2 uv;
    void main(){
      vec2 p=uv-.5;
      float flank=step(0.,p.x);
      float portion=flank>.5?(uv.x-anchor.y)/(1.-anchor.y):(anchor.x-uv.x)/anchor.x;
      float focus=.097*rack*(flank-.5)*2.+.037*sin(.3*time+p.y);
      float plane=smoothstep(.665,1.01,portion-.41*sign(p.x)*p.y+focus+pointer.x*.043);
      float coc=plane*plane;
      float near=1.-smoothstep(.73,1.,portion)*.441;
      float exposure=1.01+.07*cos(time*.37+p.x*8.);
      vec3 color=texture2D(exposedFilm,uv).rgb;
      if(coc>.004){
        vec2 radius=pixel*(.29+(.009-.005*small)*coc/pixel.y);
        vec2 q=vec2(.811,.37);
        mat2 turn=mat2(-.7374,.6755,-.6755,-.7374);
        vec3 blur=vec3(0.);
        for(int i=0;i<12;i++){
          vec2 tap=q*radius*sqrt((float(i)+.5)/12.);
          vec3 c=texture2D(exposedFilm,uv+tap).rgb;
          blur+=c*c;
          q=turn*q;
        }
        color=mix(color,sqrt(blur/12.),smoothstep(.0,.38,coc));
      }
      float sheen=pow(max(color.r,max(color.g,color.b)),3.);
      vec3 dark=mix(vec3(.008,.021,.034),vec3(.003,.009,.021),sheen);
      color=max(vec3(.0),color-dark);
      color*=vec3(.982,1.037,1.124)*exposure*near;
      color+=vec3(.079,.056,.031)*sheen;
      float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      color+=grit*(.008+.039*smoothstep(.01,.42,max(color.g,color.r)));
      gl_FragColor=vec4(color,1.);
    }`;

  function program(gl,vs,fs) {
    const shader = gl.createProgram();
    for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const stage=gl.createShader(type);
      gl.shaderSource(stage,src);
      gl.compileShader(stage);
      if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage));
      gl.attachShader(shader,stage);
      gl.deleteShader(stage);
    }
    gl.linkProgram(shader);
    if (!gl.getProgramParameter(shader,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(shader));
    const uniforms={};
    for (let i=0; i<gl.getProgramParameter(shader,gl.ACTIVE_UNIFORMS); i++) {
      const name=gl.getActiveUniform(shader,i).name;
      uniforms[name]=gl.getUniformLocation(shader,name);
    }
    return {shader,uniforms};
  }

  // Tileable multiscale surface roughness and micro-pits. This texture
  // encodes material parameters only. Geometry, normals and light move in 3D.
  function pores(gl,random) {
    const n=256, field=new Float32Array(n*n);
    const texels=new Uint8Array(n*n*4);
    for(let cells=8;cells<=256;cells*=2) {
      const lattice=Float32Array.from({length:cells*cells},random);
      const at=(x,y)=>lattice[(x%cells)+cells*(y%cells)];
      const amplitude=.69*Math.pow(8/cells,.54);
      for (let y=0;y<n;y++) for(let x=0;x<n;x++){
        const tx=x*cells/n, ty=y*cells/n, ix=Math.floor(tx),iy=Math.floor(ty);
        const fx=tx-ix,fy=ty-iy;
        const a=fx*fx*(3-2*fx), b=fy*fy*(3-2*fy);
        field[y*n+x]+=amplitude*(((1-a)*at(ix,iy)+a*at(ix+1,iy))*(1-b)+
          ((1-a)*at(ix,iy+1)+a*at(ix+1,iy+1))*b-.5);
      }
    }
    for(let i=0;i<n*n;i++){
      texels[i*4]=Math.max(0,Math.min(255,(field[i]+.5)*255));
      texels[i*4+1]=texels[i*4+2]=128;
    }
    for(let i=0;i<1900;i++){
      const x=random()*n,y=random()*n,r=.36+random()**4*3.;
      for(let b=Math.floor(y-r);b<=y+r;b++)for(let a=Math.floor(x-r);a<=x+r;a++) {
        const dx=(a-x)/r,dy=(b-y)/r,d=dx*dx+dy*dy;
        if(d>1) continue;
        const pos=(((b+n)%n)*n+(a+n)%n)*4;
        texels[pos+1]=128+dx*126;
        texels[pos+2]=128+dy*126;
        texels[pos+3]=Math.max(0,dy*.72+.28)*255;
      }
    }
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,texels);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    return texture;
  }

  globalThis.PauseMembrane = gl=>{
    let key=4721;
    const random=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296);
    const film=program(gl,vertex,fragment);
    const bubbles=program(gl,particles,droplets);
    const texture=pores(gl,random);
    function attribute(prog,name,data,size=2) {
      const id=gl.getAttribLocation(prog.shader,name), buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      return ()=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.enableVertexAttribArray(id);
        gl.vertexAttribPointer(id,size,gl.FLOAT,false,0,0);
        return id;
      };
    }
    const field=program(gl,fieldVertex,fieldFragment);
    const plane=attribute(field,"samplePoint",new Float32Array([-1,-1,3,-1,-1,3]));
    const exposure=gl.createTexture();
    let lastWidth=0,lastHeight=0;
    function develop(s) {
      const w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,exposure);
      if(w!==lastWidth || h!==lastHeight) {
        lastWidth=w;
        lastHeight=h;
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      }
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(field.shader);
      const u=field.uniforms,id=plane();
      gl.uniform1i(u.exposedFilm,2);
      gl.uniform2f(u.pixel,1/w,1/h);
      gl.uniform2f(u.pointer,s.pointerX,s.pointerY);
      gl.uniform2f(u.anchor,s.a,s.b);
      gl.uniform1f(u.time,s.time);
      gl.uniform1f(u.rack,flight[3]);
      gl.uniform1f(u.small,s.mobile?1:0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.disableVertexAttribArray(id);
      gl.enable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
    }
    const count=1150;
    const drops=attribute(bubbles,"mote",Float32Array.from({length:count*4},random),4);
    function tube(cols,rows,bridge) {
      const grid=[], indices=[];
      for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
        grid.push(i/cols*(bridge?1:1.31),j/rows*2*Math.PI);
        if(i===cols || j===rows) continue;
        const k=i*(rows+1)+j;
        indices.push(k,k+1,k+1+rows,k+1,k+rows+2,k+1+rows);
      }
      const coords=attribute(film,"polar",new Float32Array(grid));
      const values=new Float32Array(grid.length);
      const levels=attribute(film,"signal",values);
      const faces=gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
      function bind(){
        coords();levels();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
      }
      const curve=new Float32Array(cols+1);
      function envelope(side,samples){
        for(let k=0;k<=cols;k++){
          const p=Math.min(127,k*1.31/cols*127), a=Math.floor(p), b=Math.min(127,a+1);
          const value=i=>samples[side>0?128+i:127-i];
          let total=0;
          for(let j=-4;j<=4;j++){
            const idx=n=>Math.min(127,Math.max(0,n+j));
            total+=(5-Math.abs(j))*(value(idx(a))+(p-a)*(value(idx(b))-value(idx(a))));
          }
          curve[k]=total/25;
        }
        let offset=0;
        for(let i=0;i<=cols;i++){
          const slope=(curve[Math.min(cols,i+1)]-curve[Math.max(0,i-1)])*cols/(2*1.31);
          for(let j=0;j<=rows;j++) {
            values[offset++]=curve[i];
            values[offset++]=slope;
          }
        }
        levels();
        gl.bufferSubData(gl.ARRAY_BUFFER,0,values);
      }
      const draw=()=>gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      return {bind,envelope,draw};
    }
    function clusters() {
      const coords=[], params=[], indices=[];
      function sphere(u,r,phase,rows,cols) {
        const start=coords.length/2;
        for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
          coords.push(Math.PI*(j/rows-.5),2*Math.PI*i/cols);
          params.push(u,r,phase);
          if(j===rows||i===cols) continue;
          const a=start+j*(cols+1)+i;
          indices.push(a,a+cols+1,a+1,a+1,a+cols+1,a+cols+2);
        }
      }
      // A large oblique sac, a smaller bud and a fringe of compressed folds.
      for(const [u,r] of [[.146,.184],[.31,.336],[.498,.228],[.656,.466],[.761,.248],[.94,.34],[1.108,.268]]) {
        const phase=random()*6.283;
        sphere(u,r,phase,32,54);
        for(let i=0;i<7;i++)sphere(u+(random()-.5)*.13,(.13+random()**2*.39)*r,phase+(i-2)*.49,11,20);
      }
      const bindCoords=attribute(film,"polar",new Float32Array(coords));
      const bindParams=attribute(film,"signal",new Float32Array(params),3);
      const faces=gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
      return ()=>{
        bindCoords(); bindParams();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
        gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      };
    }
    const cells=clusters();
    function fringe() {
      const bases=[], profiles=[], faces=[];
      function frond(u,a,bias) {
        const begin=bases.length/2;
        const variance=.38*bias+.62*random();
        for(let seg=0;seg<=15;seg++){
          for(const edge of [-1,1]){
            bases.push(u,a);
            profiles.push(seg/15,variance,edge);
          }
          if(seg===15)continue;
          const k=begin+seg*2;
          faces.push(k,k+1,k+2,k+1,k+2,k+3);
        }
      }
      for(const [start,extent,angle,n] of [
        [.11,.19,.14,59],[.42,.27,-.09,87],[.73,.34,.23,136],
        [.07,.11,3.12,23],[.23,.19,3.36,54],[.58,.32,3.07,90],
        [.81,.26,3.41,110],[.13,.35,1.06,65],[.47,.49,2.12,99]
      ]){
        const bias=random();
        for(let i=0;i<n;i++){
          const f=(i+.42*random())/n;
          frond(start+extent*f,angle+.59*(f-.5)+.087*(random()-.5),bias);
        }
      }
      const bindBase=attribute(film,"polar",new Float32Array(bases));
      const bindWire=attribute(film,"signal",new Float32Array(profiles),3);
      const indices=gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),gl.STATIC_DRAW);
      return ()=>{
        bindBase();bindWire();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
        gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0);
      };
    }
    const comb=fringe();

    function nerves(){
      const grid=[],signals=[],triangles=[];
      function branch(start,a,r,length,curl,rise,rank,width){
        const count=rank===0?52:rank===1?24:12;
        const phase=random()*6.283;
        let branchAt=.24+random()*.19;
        let last=-1;
        for(let k=0;k<=count;k++){
          const f=k/count, w=f*f*(3-2*f);
          const u=start+length*f;
          const angle=a+w*curl+f*(.17*Math.sin(7*f+phase)+.076*Math.cos(19*f+phase));
          const radius=r+w*rise+f*(.047*Math.cos(9*f+phase)+.026*Math.sin(23*f+phase));
          const joint=k!==count && f>=branchAt && rank<2;
          const thickness=width*(1-.64*f)*(joint?1.8:1);
          const i=grid.length/2;
          for(const sign of [-1,1]){
            grid.push(u,angle);
            signals.push(radius,thickness*sign,(rank+f)/3);
          }
          if(last!==-1)triangles.push(last,last+1,i,last+1,i+1,i);
          last=i;
          if(joint){
            const dir=random()>.5?1:-1;
            branch(u,angle,radius,length*(.27+.32*random()),dir*(.23+.62*random()),
               (.15+random()*.4)*(radius>.74?-1:1),rank+1,width*.7);
            branchAt+=.119+random()*.24;
          }
        }
      }
      for(let i=0;i<23;i++){
        const u=.048+random()*.62;
        const length=.14+random()*.34;
        branch(u,.04+random()*3.1,.085+random()*.28,length,(random()-.5)*1.9,
          .35+random()*.46,0,.00071+.00086*random());
      }
      const coords=attribute(film,"polar",new Float32Array(grid));
      const values=attribute(film,"signal",new Float32Array(signals),3);
      const indices=gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
      return ()=>{
        coords();values();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
        gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
      };
    }
    const axons=nerves();
    function sails(){
      const grid=[],signals=[],triangles=[];
      for(const [start,extent,angle] of [
        [.244,.597,.34],[.409,.705,.93],[.164,.568,2.29],
        [.485,.53,2.79],[.146,.438,-.24],[.328,.66,3.4]
      ]){
        for(let i=0;i<=76;i++)for(let j=0;j<=16;j++){
          const k=grid.length/2;
          grid.push(start+extent*i/76,j/16);
          signals.push(angle,i/76,1/extent);
          if(i<76&&j<16)triangles.push(k,k+1,k+17,k+1,k+18,k+17);
        }
      }
      const coords=attribute(film,"polar",new Float32Array(grid));
      const values=attribute(film,"signal",new Float32Array(signals),3);
      const indices=gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
      return ()=>{
        coords();values();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
        gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
      };
    }
    const fins=sails();

    const lobe=tube(268,68,false), bridge=tube(144,18,true), globule=tube(86,54,true);
    gl.clearColor(0,0,0,1);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const flight=new Float32Array(4);
    let startledAt=-Infinity, previousFlinch=0, onset=0, strength=0;
    function impulse(s) {
      const t=s.time;
      // Latch the site of contact so a moving pointer cannot drag the
      // travelling wave backwards. The wave follows animation time.
      const flinch=s.sense?.flinch||0;
      if(flinch>.12&&previousFlinch<=.12){
        const x=.5+.5*(s.sense.x||0);
        if(x<s.a) onset=x/Math.max(.001,s.a)-1.26;
        else if(x>s.b) onset=.26+(x-s.b)/Math.max(.001,1-s.b);
        else onset=.52*((x-s.a)/Math.max(.001,s.b-s.a)-.5);
        startledAt=t;
        strength=.5;
      }
      if(flinch===0) startledAt=-Infinity;
      else strength=Math.max(strength,Math.sqrt(flinch));
      previousFlinch=flinch;
      const randomAt=n=>.5+.5*Math.sin(Math.cos(n*781.11+486.54)*132.11);
      const epoch=Math.floor((t+1.5)/6.7);
      const delay=epoch ? randomAt(epoch+1)*1.59 : 0;
      const elapsed=t+1.5-epoch*6.7-delay;
      const duration=3.73+randomAt(epoch+2)*1.13;
      const u=Math.max(0,Math.min(1,elapsed/duration));
      const dir=epoch && randomAt(epoch+4)>.6?-1:1;
      flight[0]=dir*((u-.5)*3.11+.088*Math.sin(9*u)-.048*Math.sin(15*u));
      flight[1]=dir;
      flight[2]=.75+.25*randomAt(epoch+7);
      // Linger on a different fold after each contraction.
      flight[3]=.55*Math.sin(.57*t+.23)+.33*Math.cos(.73*t+.04)+.21*Math.sin(.17*t);
    }
    function apply({shader,uniforms:f},s) {
      gl.useProgram(shader);
      gl.uniform2f(f.edge,s.a,s.b);
      gl.uniform2f(f.pointer,s.pointerX,s.pointerY);
      gl.uniform3f(f.sound,s.energy,s.low,s.high);
      gl.uniform1f(f.time,s.time);
      gl.uniform4fv(f.surge,flight);
      const sense=s.sense||{};
      if(f.orient)gl.uniform4f(f.orient,sense.x||0,-sense.y||0,sense.watch||0,strength);
      if(f.reflex)gl.uniform4f(f.reflex,sense.pulse||0,sense.breath||0,sense.drift||0,Math.min(3,Math.max(0,s.time-startledAt)*2.34));
      if(f.onset)gl.uniform1f(f.onset,onset);
      if(f.heal)gl.uniform1f(f.heal,s.heal??1);
      const phase = v=>3.7+2.03*Math.cos(v*.398);
      const blend=s.blend*s.blend*(3-2*s.blend);
      gl.uniform1f(f.seed,phase(s.seed)*blend+phase(s.previousSeed)*(1-blend));
      gl.uniform1f(f.travel,s.progress>=0?(s.seconds*.74)%1.25:-1.);
      if(f.pressure)gl.uniform1f(f.pressure,s.kept?0:Math.min(1,.39+(s.mobile?.612:.405)-(s.b-s.a)));
      if(f.warning)gl.uniform1f(f.warning,s.warning&&!s.kept?1:0);
      if(f.tightness)gl.uniform1f(f.tightness,s.tightness||0);
      if(f.stress)gl.uniform1f(f.stress,s.stress);
      if(f.unwind)gl.uniform1f(f.unwind,s.release??1);
      if(f.small)gl.uniform1f(f.small,s.mobile?1:0);
      if(f.aspect)gl.uniform1f(f.aspect,gl.drawingBufferWidth/gl.drawingBufferHeight);
      if(f.height)gl.uniform1f(f.height,gl.drawingBufferHeight);
    }
    return s=>{
      impulse(s);
      const f=film.uniforms;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      apply(film,s);
      bridge.bind();
      gl.uniform1f(f.side,0);
      gl.uniform1f(f.surface,0);
      bridge.draw();
      if(s.heal<.827){
        globule.bind();
        gl.uniform1f(f.surface,6);
        globule.draw();
      }
      lobe.bind();
      gl.enable(gl.CULL_FACE);
      for(const sign of [-1,1]){
        gl.uniform1f(f.side,sign);
        gl.frontFace(sign===1?gl.CCW:gl.CW);
        lobe.envelope(sign,s.levels);
        gl.cullFace(gl.BACK);
        gl.depthMask(true);
        gl.uniform1f(f.surface,0);
        lobe.draw();
        gl.uniform1f(f.surface,3);
        gl.frontFace(gl.CCW);
        cells();
        gl.disable(gl.CULL_FACE);
        gl.depthMask(false);
        gl.uniform1f(f.surface,4);
        comb();
        gl.uniform1f(f.surface,5);
        axons();
        gl.uniform1f(f.surface,7);
        fins();
        gl.enable(gl.CULL_FACE);
        lobe.bind();
        gl.frontFace(sign===1?gl.CCW:gl.CW);
        gl.depthMask(false);
        gl.cullFace(gl.FRONT);
        gl.uniform1f(f.surface,2);
        lobe.draw();
        gl.cullFace(gl.BACK);
        gl.uniform1f(f.surface,1);
        lobe.draw();
        gl.uniform1f(f.surface,2);
        lobe.draw();
      }
      gl.disable(gl.CULL_FACE);
      gl.disableVertexAttribArray(gl.getAttribLocation(film.shader,"polar"));
      gl.disableVertexAttribArray(gl.getAttribLocation(film.shader,"signal"));
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      apply(bubbles,s);
      const id=drops();
      for(const sign of [-1,1]){
        gl.uniform1f(bubbles.uniforms.side,sign);
        gl.drawArrays(gl.POINTS,0,count);
      }
      if(s.heal<1){
        gl.uniform1f(bubbles.uniforms.side,0);
        gl.drawArrays(gl.POINTS,0,163);
      }
      gl.disableVertexAttribArray(id);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      develop(s);
    };
  };
})();
