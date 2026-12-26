// Shedding. A sheet folded over a buried capillary bed carries a colony
// of liquid buds. One stretches the tissue, pinches off and disperses.
(() => {
  "use strict";
  const common=`
    precision highp float;
    uniform vec4 clock, state, lens, pressure, orient;
    uniform vec3 reflex, landing;
    uniform float layer;
    uniform vec2 anchor;
    uniform vec3 pulse;
    #define T clock.x
    #define AGE clock.y
    #define G state.x
    #define L state.y
    #define S state.z
    #define B state.w
    #define FLASH pressure.x
    #define PI 3.14159265
    #define TAU 6.28318531
    float bell(float x){return exp(-x*x);}
    float saturate(float x){return clamp(x,0.,1.);}
    mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
    vec3 view(vec3 p){
      p.xz=turn(lens.z)*p.xz;
      p.yz=turn(.29+.047*cos(T*.54)-lens.w)*p.yz;
      p.xy=turn(.101+.032*sin(T*.36))*p.xy;
      p.x+=.028+.04*cos(T*.56);
      p.y+=.058+.028*cos(T*.32+.21)-.122*L;
      return p;
    }
    vec4 project(vec3 p){
      float w=1.-.24*p.z;
      return vec4(p.xy*vec2(lens.y/lens.x,lens.y),-.298*p.z,w);
    }
    float ribs(vec2 pos){
      float x=pos.x, z=pos.y;
      float a=x*.93+.21*sin(z*4.+x*1.7)+.041*sin(T*.6+2.*x);
      float b=3.7*z+2.*x+.62*sin(T*.43-x);
      return a*16.+1.46*sin(b)+.45*sin(6.*x-3.*z);
    }
    float base(vec2 pos){
      float x=pos.x,z=pos.y,r=length(pos-anchor);
      float a=ribs(pos);
      float vein=.39*sin(3.*z+.34*T)+.31*sin(4.7*x+sin(T*.22))+.42*sin(5.*z+2.3*x-.29*T);
      float lay=.042*sin(a)+.021*cos(1.69*a+4.*z+.28*T)+.005*sin(4.*a+8.*z);
      float side=bell((x+1.29+.25*z)*1.82)+bell((x-1.42-.23*z)*2.6);
      float bend=bell((z+.9+.33*cos(x*2.))*3.)*.17;
      float swell=(.085+.052*G+.025*pulse.y)*bell(r*5.7);
      float drain=.086*bell((r-.246)*14.)*(.5+.5*L);
      float rebound=pressure.y*.057*cos(32.*r-21.*(AGE-1.66))*bell(r*2.);
      float twitch=orient.w*bell((r-.26)*5.)*sin(18.*r+.28*a);
      rebound+=.041*twitch+.024*reflex.x*bell(r*3.)+.012*reflex.y*cos(3.*x+z);
      return -.385+(lay+.17*vein)*(.26+.74*smoothstep(.04,.57,r))+.42*side+.027*z-.46*bend+swell-drain+rebound-.19*max(0.,-z);
    }
    vec3 root(){
      return vec3(anchor.x,base(anchor),anchor.y);
    }
    vec3 center(){
      vec2 seek=orient.xy*(.081*orient.z-.098*orient.w);
      seek.y+=.019*reflex.y-.046*orient.w-.018*reflex.x;
      return root()+vec3(seek*(.46+.54*L),.031*orient.z)+vec3(.19*L-.42*B+.052*sin(T*1.42),.048+.075*G+.397*L+.091*S+.082*B,.023*cos(T*1.24)-.15*B);
    }
    // Converge both lenses on the departing drop, then ease the axis
    // back to the capillary bed. Move the whole projected field together.
    vec4 framed(vec3 p){
      vec4 c=project(p);
      float follow=1.-smoothstep(.55,1.05,lens.x);
      if(landing.z>0.||follow>0.){
        vec4 target=project(view(center()));
        vec2 here=target.xy/target.w;
        // In portrait the lens follows a little of the lateral lift,
        // keeping the narrow stem and its upper attachment in view.
        vec2 offset=vec2(-.72*follow*here.x,0.);
        c.xy+=mix(offset,landing.xy-here,landing.z)*c.w;
      }
      return c;
    }
    vec3 bulb(vec2 uv,float seed){
      float u=uv.x,v=uv.y;
      float r=sin(u);
      float q=v+.23*sin(4.*u+.7*T+seed);
      float swell=sin(3.*q+u+.5*sin(2.*u+T))+.65*sin(5.*q-3.*u-.4*T);
      float flesh=1.+r*(.096*swell+.041*sin(9.*q+5.*u-.43*T)+.015*cos(23.*q+6.*u+.62*T));
      return vec3(r*cos(v)*flesh,cos(u)+.036*swell*r,r*sin(v)*flesh);
    }
    float size(){
      return smoothstep(-.87,-.05,AGE)*(.184+.124*G+.015*L+.009*sin(T*4.34)+.016*pulse.x-.137*B);
    }
    vec3 body(vec2 uv){
      vec3 p=bulb(uv,.4);
      p*=vec3(.98-.12*L+.21*S,1.08+.14*L-.23*S,.89);
      p.x+=.107*sin(p.y*3.2-.42*T);
      float taut=smoothstep(.94,1.58,AGE)*(1.-S);
      float crease=bell(4.*(p.y+.37-.12*reflex.z+.094*sin(4.*uv.y+T)));
      float dent=reflex.x*crease*.077+.12*orient.w*bell((p.y+.08)*2.4);
      p.xz*=1.-dent-.072*taut*crease+.048*FLASH;
      p.xy*=vec2(1.+.106*orient.w-.048*reflex.x,1.-.18*orient.w+.062*reflex.x);
      p.y+=.029*p.z-.12*taut*max(0.,-p.y)+.063*reflex.y*sin(uv.x)*p.z;
      p.xy=turn(-.26*L+.11*sin(T)+.46*B)*p.xy;
      return p*size();
    }
  `;
  const vertex=common+`
    attribute vec4 chart;
    attribute vec2 source;
    varying vec3 normal,place;
    varying vec4 uvq;
    varying vec2 info;
    vec3 surface(vec2 uv){
      vec2 xy=chart.zw;
      float width=source.x, q=source.y;
      if(layer<.5) return vec3(uv.x,base(uv),uv.y);
      if(layer<1.5){
        vec3 p=bulb(uv,q);
        float w=width*(.97+.13*sin(q+.75*T))*smoothstep(.24,.5,length(xy-anchor));
        p.y=p.y*(.86+.56*cos(q*3.))+.5;
        float shock=orient.w*bell((length(xy-anchor)-.51)*3.);
        p.xy=turn(.5*sin(q+.2*T)-.45*orient.z*orient.x+.5*shock)*p.xy;
        p.y*=1.+.106*reflex.x*sin(q+xy.x)-.47*shock;
        return p*w+vec3(xy.x,base(xy),xy.y);
      }
      if(layer<2.5){
        vec3 local=xy.x*vec3(cos(xy.y),.88*sin(xy.y),.62*cos(q));
        local.xy=turn(-.16*T+.24*reflex.z)*local.xy;
        local.xy+=orient.xy*(.122*orient.z-.15*orient.w)*(.87+.27*sin(q));
        local.y*=1.-.24*orient.w;
        local.z+=.067*orient.z-.11*reflex.x*cos(q+T);
        return center()+size()*(local+bulb(uv,q)*width*(1.+.126*sin(q+T*2.)));
      }
      if(layer<3.5) return center()+body(uv);
      float u=uv.x,v=uv.y;
      if(layer<4.5){
        float phase=AGE-.028*sin(v*6.+1.3*T);
        float tear=smoothstep(1.31,1.68,phase);
        float open=smoothstep(1.68,1.97,phase);
        float waist=.51+.021*sin(T*3.+4.*v)*(1.-tear);
        float neck=.06+1.33*pow(abs(u-waist),1.59);
        float bundle=1.+.11*cos(v*12.+u*6.+T)+.036*sin(23.*v-u*14.);
        float r=(.193-.045*L)*bundle*(neck+.29*(1.-tear));
        float bead=bell((abs(u-waist)-.104)*22.);
        r*=1.+.33*bead*(FLASH+.3*reflex.x)-smoothstep(.0,.09,.066-abs(u-.5))*tear;
        vec3 stem=mix(root()-vec3(0.,.12,0.),center(),u);
        stem.y+=open*(u<.5?-.34:.34)*sin(PI*u);
        stem.x+=.023*sin(PI*u)*sin(5.*u+.79*T);
        return stem+r*vec3(cos(v),.061*sin(6.*v+u),sin(v));
      }
      if(layer<5.5){
        vec3 p=vec3(xy.x,base(xy)-.028,xy.y);
        float catchment=bell((xy.x-orient.x)*1.84);
        float angle=.62*sin(q+.48*T)+.31+catchment*(.68*orient.z*orient.x-.81*orient.w);
        vec3 d=vec3(sin(angle),cos(angle),.64*cos(q*2.));
        p+=width*u*d*smoothstep(.15,.49,length(xy-anchor));
        p.x+=.14*width*u*u*sin(8.*u+T+q);
        p.z+=.12*width*u*u*cos(5.*u+T+q);
        p.xy+=vec2(d.y,-d.x)*v*width*(.003+.004*sin(PI*u));
        return p;
      }
      // Retaining fibers have distinct points of attachment and snap
      // independently as the shear wave crosses the narrowest section.
      float a=q*3.15;
      vec2 pos=anchor+xy;
      vec3 p=vec3(pos.x,base(pos)-.046,pos.y);
      float snap=1.68+.19*xy.x+.068*sin(7.*q);
      float split=smoothstep(snap,snap+.13,AGE);
      float taut=smoothstep(.52,snap,AGE)*(1.-split);
      float wave=bell((AGE-snap-.087)*16.);
      vec3 tip=mix(center()+size()*vec3(.62*cos(a),-.43,.63*sin(a)),p,split*.97);
      vec3 sag=vec3(.052*sin(a+T),-.13-.102*cos(a),.038*cos(a+T));
      p=mix(p,tip,u)+sin(PI*u)*sag*(1.-.96*taut);
      p.xy+=wave*sin(PI*u)*vec2(.049*cos(a),.078*sin(a+5.*u));
      float drop=bell((u-.36-.16*sin(a+.51*T))*34.);
      p.x+=v*width*(2.14-.45*taut+4.8*drop);
      return p;
    }
    void main(){
      vec2 uv=chart.xy;
      vec3 p=view(surface(uv));
      vec3 r=view(surface(uv+vec2(.001,0.)));
      vec3 t=view(surface(uv+vec2(0.,.001)));
      normal=normalize(cross((r-p)*1000.,(t-p)*1000.));
      place=p;uvq=chart;info=source;
      gl_Position=framed(p);
    }
  `;
  const fragment=common+`
    uniform sampler2D grain;
    varying vec3 normal,place;
    varying vec4 uvq;
    varying vec2 info;
    float shine(float x,float k){return pow(max(0.,x),k);}
    void main(){
      vec2 uv=uvq.xy;
      float u=uv.x,v=uv.y;
      float soil=1.-step(.5,layer);
      float rootlet=step(3.5,layer);
      vec2 st=uv*vec2(.18,.159)+info.y*.098;
      if(soil>.5) st=uv*.61;
      if(rootlet>.5) st.x=u*.57;
      vec4 tissue=texture2D(grain,st);
      vec4 pores=texture2D(grain,st*vec2(3.85,3.)+tissue.r*.045);
      vec4 fine=texture2D(grain,st*8.8+pores.r*.038);
      float shell=step(2.5,layer)*(1.-rootlet);
      float film=tissue.r*.62+pores.r*.26+fine.r*.12;
      float energy=1.-smoothstep(.31,.86,film);
      if(layer>1.5&&layer<3.5&&film<B*.99)discard;
      if(layer>3.5&&layer<4.5&&abs(u-.5)<.055*S)discard;
      vec3 eye=normalize(vec3(0.,0.,4.17)-place);
      vec3 n=normalize(normal);
      if(dot(eye,n)<0.)n=-n;
      n=normalize(n+vec3(.119*(pores.g-.5)+.17*(film-.5),.18*(tissue.g-.5)+.078*(fine.r-.5),.06*(pores.r-.5)));
      vec3 refl=reflect(-eye,n);
      float rim=pow(1.-saturate(dot(eye,n)),2.7);
      vec3 key=normalize(vec3(-.65,.81,-.13));
      vec3 back=normalize(vec3(.84,.31,-.64));
      float lit=max(0.,dot(n,key));
      float raking=shine(dot(refl,key),97.);
      float spark=shine(dot(refl,normalize(vec3(-.54,.74,.36))),18.);
      float blue=shine(dot(refl,back),27.);
      float strip=bell((refl.y-.51+refl.x*.18)*34.)*smoothstep(-.6,.34,refl.z);
      float wet=(1.95*raking+.72*spark+.51*blue+.78*strip);
      float near=bell(length(place-view(center()))*1.98);
      near*=smoothstep(-.84,-.05,AGE)*(1.-B);
      float ridge=sin(23.*v+4.*u+2.*tissue.r);
      if(soil>.5) ridge=sin(2.*ribs(uv)+.94*pores.r);
      float grainline=bell((film-.48)*36.);
      float lace=.6*pores.b+.73*tissue.b+.26*grainline+.21*pow(.5+.5*ridge,8.);
      float ambient=saturate(.81+place.y*1.25+place.z*.24);
      vec3 ink=vec3(.011,.06,.156)+vec3(.081,.317,.613)*(.32*lit+.45*rim+.34*lace);
      ink+=vec3(.15,.4,.64)*(.21*film+.28*lit*rim+.2*blue);
      vec3 core=vec3(1.,.375,.058)*(.154+.56*film+.43*rim+.21*lit+.21*lace);
      core+=vec3(.94,.74,.31)*(.4*lit+.15*rim+.17*grainline+.35*lace);
      vec3 ivory=vec3(1.,.883,.677);
      vec3 ember=vec3(1.,.249,.031);
      vec3 c=ink;
      float focus=abs(place.z-pressure.z);
      float strength=1.;
      float spec=wet+.23*rim+.39*pores.b+.13*tissue.b+.08*grainline;
      if(soil>.5){
        float valley=.37+.19*ridge+.23*lit;
        float fiber=pow(.5+.5*cos(ribs(uv)*8.7+8.*film+2.*fine.r),11.);
        float knot=bell((film-.44)*69.);
        c+=vec3(.17,.48,.82)*(.19*fiber+.23*knot+.26*lace);
        c+=core*pow(.5+.5*cos(2.7*ribs(uv)+5.*film),17.)*.17;
        c*=valley+.15+.17*film;
        c+=core*near*.37*valley;
        strength=(.38+ambient*.79+.21*near)*(.62+.37*film+.48*lit);
        spec*=.78; strength*=.57+.43*smoothstep(-.73,-.22,place.z);
      }else if(layer<1.5){
        float fleck=smoothstep(.87,.997,fract(info.y*7.19));
        c=mix(ink,core,fleck*.93)*(.38+.59*film+.41*rim);
        c+=core*.15*near;
        c+=vec3(.14,.33,.54)*(.53*rim+.36*lace+.18*lit);
        float bud=smoothstep(.61,.94,fract(info.y*6.21))*near;
        c=mix(c,ivory*(.17+.44*lit+.21*film+.36*rim)+ember*.21*grainline,.72*bud);
        c+=vec3(.67,.88,.98)*.37*pow(1.-saturate(dot(eye,n)),3.);
        strength=(.27+ambient*.76+.21*near)*smoothstep(.0,.65,1.+cos(u));
      }else if(layer<2.5){
        // Thin wax passes the key light. Deeper lobes hold dark orange
        // where they touch, with a narrow pale seam at the folds.
        float density=fract(info.y*2.035);
        float ridgelet=pow(.5+.5*cos(v*17.+4.*u+2.*tissue.r+.28*sin(T)),12.);
        float translucency=saturate(.25+.46*dot(n,key)+.32*film+.31*rim);
        float glaze=smoothstep(.5,.93,translucency+.21*lace);
        vec3 flesh=mix(vec3(.24,.028,.009),ember,translucency);
        flesh=mix(flesh,ivory,glaze*(.18+.58*density));
        c=flesh*(.78+.51*density+.31*energy+.23*reflex.x);
        c+=ivory*(.41*ridgelet*glaze+.25*grainline+.26*rim+.32*pores.b);
        c+=vec3(.47,.31,.065)*energy*(.48+.38*lit);
        c+=ember*(.19*FLASH+.16*sin(3.*v+T*.37+info.y));
        spec*=.48;
      }else if(layer<3.5){
        float vein=bell((film-.48+.048*sin(v*13.))*64.);
        c+=core*(.12+.36*(1.-smoothstep(.29,.61,film))+.31*vein);
        float wire=pow(.5+.5*cos(45.*v+29.*u+9.*film),9.);
        c+=vec3(.21,.35,.62)*wire*(.2+.58*rim+.21*pores.g);
        c+=vec3(.83,.93,.96)*(.17*vein+.26*lace+.23*rim);
        c+=vec3(.38,.71,.97)*(.42*rim+.054*grainline+.12*lace);
        float milk=smoothstep(.46,.81,film+.12*lit+.13*rim);
        c=mix(c,ivory*(.32+.41*lit+.28*rim+.12*wire),milk*.69);
        c+=ivory*(.086*grainline+.26*pores.b+.13*lace)+ember*vein*.15*reflex.x;
        spec*=.82;
        float torn=1.-smoothstep(.0,.063,abs(film-B));
        c+=vec3(.94,.57,.12)*torn*.36;
      }else if(layer<4.5){
        c+=core*(.26+.23*lace+.31*rim);
        float waist=bell((u-.52)*8.);
        c+=ivory*(.27*rim+.18*grainline+.16*lace);
        c=mix(c,vec3(1.68,.09,.012),FLASH*waist*.93);
        spec*=1.-.55*waist*FLASH;
        strength=1.-smoothstep(1.78,2.04,AGE);
      }else{
        float tip=pow(u,8.);
        c=mix(ink,core,.43*step(.83,fract(info.y))+.21*tip);
        strength=layer>5.5?.78*(1.-S):(.27+ambient)*(.48+.42*tip);
        float charge=bell((u-.52-.42*sin(T*1.9+info.y*.1))*8.3)*(1.+.64*pulse.z);
        c+=vec3(.11,.56,.97)*(.32+.62*tip+.67*charge);
        c+=vec3(.93,.81,.57)*charge*tip;
        if(layer>5.5){
          float glint=bell((u-.36-.16*sin(info.y+.51*T))*34.);
          float strain=smoothstep(.98,1.63,AGE);
          c=mix(c,ivory,.29+.25*strain)+ivory*glint+.27*ember*strain;
          strength=(.61+.23*strain)*(1.-S)*(.62+.38*sin(info.y)*sin(info.y));
        }
        spec*=.63;
      }
      c+=vec3(.72,.94,1.)*spec*(.48+.69*film);
      c*=strength;
      float coc=smoothstep(.075,.79,focus);
      float alpha=1.;
      if(shell>.5)alpha=min(.96,.22+.26*film+.43*rim+spec*.39);
      if(layer>4.5)alpha=layer>5.5?.82:.53;
      if(layer>3.5&&layer<4.5||layer>5.5)alpha*=smoothstep(-.83,-.08,AGE);
      if(layer>4.5)alpha*=.51+.37*pow(.5+.5*sin(info.y*3.),2.);
      if(strength<.006)discard; gl_FragColor=vec4(c,layer<2.5?coc:alpha);
    }
  `;
  const dustVert=common+`
    attribute vec4 chart;
    varying vec4 color;
    void main(){
      float a=chart.x*TAU;
      vec3 p;
      float sizePx=clock.z*.00083;
      float alpha=.92;
      if(layer<.5){
        p=vec3((chart.x-.5)*5.2,chart.y*2.-.83,(chart.z-.5)*3.);
        p.xy+=.048*vec2(cos(T*.44+chart.z*4.),sin(T*.53+a));
        sizePx*=.6+chart.w*1.43+pow(chart.w,22.)*13.;
      }else{
        float delay=chart.y*(.46+.028*min(5.,pressure.w));
        float k=max(0.,AGE-1.71-delay);
        float flight=1.-exp(-1.84*k);
        float u=.01+3.12*chart.z;
        vec3 normal=vec3(sin(u)*cos(a),cos(u),sin(u)*sin(a));
        vec3 skin=body(vec2(u,a));
        p=center()+skin+normal*flight*(.11+.54*chart.y+.11*cos(a*23.));
        p.x-=.13*k;
        p.y+=.13*k;
        p.z+=.12*sin(6.*k+13.*a)*flight;
        alpha=smoothstep(.0,.16,k)*(1.-smoothstep(.46,1.99,k))*(1.-smoothstep(3.48,3.98,AGE));
        sizePx*=2.4+chart.w*2.6+pow(chart.w,10.)*39.;
      }
      p=view(p);
      float coc=smoothstep(.065,.9,abs(p.z-pressure.z));
      gl_Position=framed(p);
      gl_PointSize=clamp(sizePx+clock.z*.018*coc*coc,1.,64.);
      color=vec4(alpha,chart.w,coc,layer*.55+chart.y*.6);
    }
  `;
  const dustFrag=`
    precision highp float;
    varying vec4 color;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r=length(p);
      if(r>1.)discard;
      float rim=exp(-abs(r-.71)*16.);
      float shine=exp(-length(p+vec2(.32,.44))*4.7);
      float bubble=step(.77,color.y);
      float spec=mix((1.-r*r)*.93,.29*(1.-r)+.68*rim,bubble);
      vec3 c=mix(vec3(.55,.83,.98),vec3(1.,.56,.15),step(.51,color.w));
      c*=mix(spec,.19*(1.-r*r),color.z);
      c+=vec3(1.)*shine*(1.-color.z);
      gl_FragColor=vec4(c*color.x,(1.-color.z)*color.x*spec*1.8);
    }
  `;
  const film=`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D layerImage;
    uniform vec4 clock;
    void main(){
      vec4 v=texture2D(layerImage,uv);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      float coc=v.a*v.a;
      vec2 px=vec2(1./clock.w,1./clock.z);
      vec2 ray=vec2(cos(grain*6.28),sin(grain*6.28));
      vec3 c=v.rgb,bloom=vec3(0.);
      float sum=1.;
      float scale=clamp(clock.z*.024,5.,21.);
      for(int i=1;i<=11;i++){
        ray=mat2(-.7374,.6755,-.6755,-.7374)*ray;
        vec2 d=px*ray*sqrt(float(i)/11.);
        vec4 t=texture2D(layerImage,uv+d*(.44+scale*coc));
        float w=.12+.88*smoothstep(coc-.31,coc+.03,t.a*t.a);
        c+=t.rgb*w;sum+=w;
        vec3 flare=texture2D(layerImage,uv+d*scale).rgb;
        bloom+=flare*flare;
      }
      c=mix(v.rgb,c/sum,smoothstep(.0,.09,coc));
      c+=.024*bloom;
      c*=1.-.96*smoothstep(.13,.63,length((uv-.5)*vec2(.99,1.06)));
      c+=(grain-.5)*.021;
      gl_FragColor=vec4(c,1.);
    }
  `;
  globalThis.PauseAberration=gl=>{
    function build(vs,fs){
      const program=gl.createProgram();
      for(const [kind,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const shader=gl.createShader(kind);
        gl.shaderSource(shader,code);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program,shader);gl.deleteShader(shader);
      }
      gl.bindAttribLocation(program,0,"chart");
      gl.bindAttribLocation(program,1,"source");
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      const keys=["clock","state","orient","reflex","landing","pulse","pressure","lens","anchor","layer","grain","layerImage"];
      return {program,...Object.fromEntries(keys.map(k=>[k,gl.getUniformLocation(program,k)]))};
    }
    const skin=build(vertex,fragment);
    const dust=build(dustVert,dustFrag);
    const filmic=build("attribute vec4 chart; varying vec2 uv; void main(){uv=.5+.5*chart.xy;gl_Position=vec4(chart.xy,0.,1.);}",film);
    let state=754;
    const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    function data(points,faces){
      const count=faces?faces.length:points.length/4;
      const coords=gl.createBuffer(),indices=faces&&gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,coords);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
      if(indices){
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),gl.STATIC_DRAW);
      }
      return ()=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,coords);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0,4,gl.FLOAT,false,indices?24:0,0);
        if(indices){
          gl.enableVertexAttribArray(1);
          gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,16);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
          gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
        }else gl.drawArrays(count===3?gl.TRIANGLES:gl.POINTS,0,count);
      };
    }
    function field(parts){
      const points=[],indices=[];
      for(const [n,m,uv,a=0,b=0,r=1,q=0] of parts){
        for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){
          const k=points.length/6;
          points.push(...uv(i/n,j/m),a,b,r,q);
          if(i<n&&j<m)indices.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);
        }
      }
      if(points.length>65536*6)throw Error("Too many tissue vertices");
      return data(points,indices);
    }
    const sphere=(u,v)=>[.0007+3.14*u,v*Math.PI*2], ribbon=(u,v)=>[u,v*2-1];
    const land=field([[310,190,(u,v)=>[(u-.5)*5.2,v*3.53-2.016]]]);
    const hero=field([[72,144,sphere]]);
    const stalk=field([[74,82,(u,v)=>[u,v*Math.PI*2]]]);
    const follicles=[],hair=[],roots=[],cores=[];
    for(let j=0;j<36;j++){
      const a=random()*6.283,d=.2+random()*.46;
      cores.push([18,32,sphere,d,a,.094+.182*random(),random()*19.]);
    }
    for(let j=0;j<290;j++){
      const x=(random()-.5)*4.72,z=(random()-.58)*3.43;
      const w=.009+.18*random()**4;
      follicles.push([9,17,sphere,x,z,w,random()*29]);
    }
    for(let j=0;j<626;j++){
      const x=(random()-.5)*4.26,z=(random()-.63)*2.9;
      hair.push([20,1,ribbon,x,z,.06+.46*random()**2,random()*29]);
    }
    for(let j=0;j<73;j++){
      const a=random()*6.283,r=.073+random()*.49;
      roots.push([30,1,ribbon,Math.cos(a)*r,Math.sin(a)*r,.0005+.0016*random(),a]);
    }
    const buds=field(follicles),bristles=field(hair),strands=field(roots),inside=field(cores);
    const drifting=data(Array.from({length:4*1640},random));
    const quad=data([-1,-1,0,0,3,-1,0,0,-1,3,0,0]);
    const frame=gl.createFramebuffer(),depth=gl.createRenderbuffer(),color=gl.createTexture(),pores=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,color);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D,pores);
    const values=new Float32Array(256*256),texture=new Uint8Array(256*256*4);
    for(let n=8;n<=256;n*=2){
      const field=Float32Array.from({length:n*n},()=>random()-.5);
      const ease=x=>x*x*(3-2*x),at=(x,y)=>field[(x%n)+(y%n)*n];
      for(let i=0;i<65536;i++){
        const x=(i%256)*n/256,y=(i>>8)*n/256;
        const ix=x|0,iy=y|0,p=ease(x-ix),q=ease(y-iy);
        const row=j=>(1-p)*at(ix,j)+p*at(ix+1,j);
        values[i]+=((1-q)*row(iy)+q*row(iy+1))*Math.pow(8/n,.65);
      }
    }
    for(let i=0;i<values.length;i++){
      texture[4*i]=Math.max(0,Math.min(255,128+values[i]*149));
      texture[4*i+1]=128;texture[4*i+2]=random()*42;
    }
    for(let i=0;i<1640;i++){
      const x=random()*256,y=random()*256,r=.66+random()**4*4;
      for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
        const d=Math.hypot(x-k,y-j)/r;
        if(d>1)continue;
        const index=4*((k&255)+256*(j&255));
        texture[index+1]=128+119*Math.sin(6*d);
        texture[index+2]=Math.max(texture[index+2],255*(1-d)**2);
      }
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    let width=0,height=0;
    function resize(w,h){
      gl.bindTexture(gl.TEXTURE_2D,color);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      width=w;height=h;
    }
    const ease=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
    return s=>{
      const t=s.time;
      // Let the released inclusions hang in the fluid before they sink.
      const cycle=((s.age||0)+.89)%7.68-.89;
      const a=cycle<=1.79?cycle:1.79+(cycle-1.79)*.6;
      const pinch=s.peer===3?s.approach||0:0;
      const plunge=s.peer===5?s.approach:0;
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const g=ease(a,.04,1.02)*(1-ease(a,3.26,4.48)),l=ease(a,.58,1.73)*(1-ease(a,3.08,4.66)),split=ease(a,1.62,1.93),burst=ease(a,1.79,3.32);
      // Same trajectory and viewport-height units as Tension.bulbOffset.
      const heal=s.peer===3?s.heal||0:0;
      const drop=ease(heal,.192,.769)**2;
      const dx=-.009*ease(heal,.18,.43)-.076*drop;
      const dy=-.021*ease(heal,.008,.22)-.029*ease(heal,.24,.485)-.023*drop;
      const x=(s.a??.45)+.418*((s.b??.66)-(s.a??.45));
      const sense=s.sense||{};
      function set(program){
        gl.useProgram(program.program);
        gl.uniform4f(program.clock,t,a,h,w);
        gl.uniform4f(program.state,g,l,split,burst);
        gl.uniform4f(program.orient,sense.x||0,-sense.y||0,sense.watch||0,sense.flinch||0);
        gl.uniform3f(program.reflex,sense.pulse||0,sense.breath||0,sense.drift||0);
        gl.uniform3f(program.landing,2*(x+dx*h/w)-1,2*dy,ease(pinch,.04,.49));
        gl.uniform3f(program.pulse,s.energy||0,s.low||0,s.high||0);
        gl.uniform4f(program.lens,w/h,(s.mobile?.87:1.06)*(1.07+.15*l+.057*Math.sin(.73*t))*(1.-.7*pinch+1.1*plunge),.16*Math.cos(t*.44)+s.pointerX*.08+.42*plunge,s.pointerY*.04);
        gl.uniform4f(program.pressure,Math.exp(-(((a-1.61)/.115)**2)),Math.exp(-Math.max(0,a-1.66)*1.53)*split*(1-ease(a,3.6,4.49)),.081+.045*g+.07*Math.sin(t*.62),s.count||1);
        gl.uniform2f(program.anchor,.08+.088*Math.sin(t*.4+.021*(s.seed||0)),.02);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      gl.activeTexture(gl.TEXTURE0);
      if(w!==width||h!==height)resize(w,h);
      gl.bindTexture(gl.TEXTURE_2D,pores);
      gl.viewport(0,0,w,h);gl.colorMask(true,true,true,true);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
      gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
      gl.clearColor(.001,.005,.012,.98);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      set(skin);gl.uniform1i(skin.grain,0);
      function draw(kind,geometry){gl.uniform1f(skin.layer,kind);geometry()}
      draw(0,land);draw(1,buds);
      if(burst<1.)draw(2,inside);
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ZERO);
      if(a<2.04)draw(4,stalk);
      if(a<1.93)draw(6,strands);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
      draw(5,bristles);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ZERO);
      if(burst<1.)draw(3,hero);
      gl.disableVertexAttribArray(1);
      gl.depthMask(false);
      gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
      set(dust);gl.uniform1f(dust.layer,0);drifting();
      if(a>1.71&&a<4.){gl.uniform1f(dust.layer,1);drifting()}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
      gl.clearColor(.001,.005,.012,1);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D,color);
      set(filmic);gl.uniform1i(filmic.layerImage,0);quad();
      gl.disableVertexAttribArray(0);gl.bindTexture(gl.TEXTURE_2D,null);
      gl.clearColor(0,0,0,1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    };
  };
})();
