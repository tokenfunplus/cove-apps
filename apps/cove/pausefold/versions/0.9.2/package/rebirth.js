// Rebirth. The ribs, loose cuticle and fine threads share one curved
// attachment line. Each patch returns to its own section of that line.
(() => {
  "use strict";
  const common=`
    precision highp float;
    uniform vec4 clock, cam, focus, angle, sense, reflex;
    const float TAU=6.28318530718;
    float bell(float x){ return exp(-x*x); }
    float sq(float x){return x*x;}
    float rnd(float n){return fract(sin(n*723.78+8.82)*6129.83);}
    mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
    vec3 orient(vec3 p){
      p.yz=turn(angle.x)*p.yz;
      p.xz=turn(angle.y)*p.xz;
      p.xy=turn(angle.z)*p.xy;
      return p;
    }
    vec4 project(vec3 p){
      float z=1.-p.z*.59;
      vec2 xy=2.*cam.y*p.xy/z+cam.zw;
      return vec4(xy.x/cam.x,xy.y,-p.z,1.);
    }
  `;
  const surface=common+`
    uniform float layer;
    varying vec4 uv;
    varying vec3 pos;
    varying vec3 normal;
    varying vec4 wave;
  `;
  const body=surface+`
    attribute vec4 grid, shard;
    float t,seed,release;
    float flex(float u){
      return sin(u*6.7-1.9+t*.61+.36*sin(t*.49))+.29*cos(u*11.7+t*.44+seed);
    }
    vec3 line(float u){
      float n=sin(u*3.14159);
      float roll=flex(u);
      float head=bell((u-.78)*4.);
      vec3 lean=vec3(sense.xy*(.033-.084*sense.w),-.055*sense.w+.014*reflex.y);
      vec3 alive=lean*head+vec3(1.017*(u-.47)+.018*roll,
                  .064*roll+.016*cos(7.*u+.3*t)+.036*sin(u*4.+t*.32+seed),
                  .068*sin(u*7.8-2.9-t*.41)+.027*n*cos(10.*u+seed+t*.7));
      return mix(vec3(.82*(u-.5),.014*roll,0.),alive,release);
    }
    float extent(float u){
      return .0018+(.024+.022*bell(5.3*(u-.695)))*pow(max(.0,sin(u*3.14159)),.72)
        *(1.+.098*reflex.x+.053*reflex.y+.084*focus.z);
    }
    vec3 ridge(float u,float a,float mode) {
      float drum=.5+.5*cos(107.*u+.66*cos(3.*a+u*17.)+1.9*sin(u*7.2)+.68*sin(a+t*.74));
      float twist=a+.37*sin(u*18.+t*.34)+.28*sin(3.*a+u*13.);
      float thick=extent(u)*(1.+.1*flex(u)+.086*cos(u*28.-t*3.7))*(.56+.47*sqrt(drum));
      if(mode>1.) thick+=.006;
      vec3 cs=vec3(.17*cos(a),cos(twist),sin(twist)*1.08);
      return line(u)+cs*thick;
    }
    float blade(float u,float d) {
      float f=pow(max(0.,sin(3.14159*clamp(u,0.,1.))),.72);
      float lobe=bell((u-(d>0.?.73:.46))*4.4);
      float fringe=.887+.094*cos(u*42.+t*.72+d)+.059*sin(113.*u+sin(31.*u)+d*2.);
      return (.012+f*(d>0.?.196:.123)+lobe*f*(d>0.?.259:.182))*fringe;
    }
    // Folds travel from each load-bearing root to its free edge.
    vec3 vane(float u,float v,float d,float set) {
      float height=blade(u,d);
      float r=height*v;
      float carry=flex(u-.138*v);
      float k=t*.9+u*6.5-d*.9-3.54*v+seed;
      float fold=u*TAU*20.+.52*sin(5.*v+u*16.+.58*t)+.8*sin(8.*u+d*.6)+.38*cos(14.*u-v*7.);
      float flake=sin(fold)+.23*sin(2.*fold+.42*cos(k))+.056*sin(fold*5.+d*.43);
      float stroke=.15+d*.19+.49*carry-.18*cos(k)+.15*sin(t*.42+.7*d)+.12*focus.z;
      float arc=stroke*(1.-.18*v)+v*(.58*sin(k*.68+v*1.1)+.41*carry);
      float recoil=(.21*sense.z+.82*sense.w)*(.7+.31*d*sense.y);
      arc+=d*recoil*(.41+.76*v)*bell((u-.58)*2.9)+.14*v*reflex.y;
      r*=1.-.19*recoil*v;
      float rake=.38+.48*u+.18*cos(u*7.2+.45*t)+.41*v;
      float sway=.039*v*v*sin(16.*u-4.*v+t*.86+d);
      float bow=height*(.048+.083*v)*flake*v;
      float sweep=-r*(rake-.13*cos(k))+.015*sin(15.*u+t*.32+d)*v;
      if(set>0.){
        arc-=d*1.02;
        r*=.85;
        sweep+=.21*v*(.24+.74*sin(3.14159*u));
      }
      vec3 p=vec3(sweep,d*r+sway,bow+.019*sin(v*9.+u*23.-t*d)*v*v);
      p.yz=turn(arc)*p.yz;
      p.z+=.009*sin(7.*u+d*1.6)*v;
      return line(u)+p;
    }
    vec3 shape(vec4 a){
      float u=a.x,v=a.y,d=a.z;
      if(layer>5.5){
        // Each crescent has a free lip on either side of the marrow.
        // The gap narrows under pressure and opens as it cools.
        float x=(u-a.w)*21.;
        float dome=sqrt(max(0.,1.-4.*x*x));
        float seam=.94+.16*sin(26.*a.w+t*.76)+.14*reflex.x-.49*sense.w-.14*sense.z;
        float roll=.31*sin(u*14.+.42*t)+.23*reflex.z-.27*sense.y;
        float phi=TAU*.25+roll+seam+v*(TAU-2.*seam);
        float lip=bell(min(v,1.-v)*24.);
        float ridge=.037*sin(19.*phi+u*73.)+.12*cos(3.*phi+u*19.);
        float r=extent(u)*(1.13+.51*dome+ridge+.14*lip);
        float offset=.007*cos(phi+u*13.)+.006*lip+.004*dome;
        return line(u)+vec3(offset,cos(phi)*r,sin(phi)*r*.91);
      }
      if(layer<.5)return ridge(u,v*TAU,0.);
      if(layer<1.5){
        float theta=a.z;
        float rad=.0016+.016*pow(rnd(theta+4.),3.);
        float f=u*3.14159;
        float k=sin(f);
        vec3 off=vec3(k*cos(v*TAU),k*sin(v*TAU),cos(f));
        off.xy=turn(theta)*off.xy;
        return ridge(a.w,theta,2.)+off*rad;
      }
      if(layer<3.5)return vane(u,v,d,layer<2.5?1.:0.);
      if(layer<4.5){
        float b=v*TAU;
        float size=(.00068+.0037*pow(1.-u,1.65))*(.9+.22*sin(28.*u+a.w)+.17*sin(79.*u));
        float shift=a.w+u*(.016*sin(u*7.+21.*a.w)+.006*sin(12.*u+a.w*39.+t*.22));
        vec3 center=vane(shift,u,d,0.);
        return center+vec3(cos(b),.5*sin(b),sin(b))*size+vec3(0.,0.,size*.72);
      }
      float strand=a.w, lane=floor(strand), fibre=fract(strand);
      float source=.02+.95*rnd(lane);
      float tip=step(.48,rnd(lane+15.));
      float f=.73+.27*rnd(lane*13.)+.019*fibre;
      float anchor=source;
      if(tip>.5) anchor=source*.48+.019;
      vec3 root=vane(anchor+.004*(fibre-.5),f,d,0.);
      float length=(.044+.34*pow(rnd(lane*.77),1.46))*(1.+.63*tip);
      float arg=t*.75+lane-6.*u+.33*fibre;
      vec3 p=root+vec3(-length*u,.28*d*length*u,0.);
      p.yz+=length*u*vec2(.26*sin(arg)+.42*cos(.57*arg+d),.32*cos(arg*.59)+.18*sin(arg));
      p.yz+=.006*u*vec2(sin(14.*u+3.*fibre+t),cos(17.*u+lane+4.*fibre));
      return p+vec3(0.,(v-.5)*(.0018-.0014*u)*(1.+1.38*rnd(strand)),0.);
    }
    void main(){
      t=clock.x;
      seed=clock.z;
      release=smoothstep(.48,1.76,clock.y);
      uv=grid;
      float a=shard.z;
      float q=rnd(a*.73+6.);
      float n=rnd(a+24.);
      float entry=.018+.79*q+.56*shard.y+.21*abs(shard.x-.63);
      float born=smoothstep(entry-.59,entry+1.41+.29*n,clock.y);
      float drift=1.-born;
      // A last contraction unclenches the plates along the seam from left
      // to right. The still-warm axial fragments reverse course first.
      if(layer<.5||layer>5.5){
        float start=.43+.28*shard.x+.09*q;
        drift*=smoothstep(start,start+.56,clock.y)*(layer<.5?.47:.89);
        born=1.-drift;
      }
      vec3 p=shape(grid);
      if(layer<.5){
        float cut=abs(shard.x-grid.x)*42.;
        p=mix(p,line(grid.x),.52*drift*cut*cut*cut);
      }
      vec3 norm=vec3(.0,.0,1.);
      if(layer<4.5||layer>5.5){
        vec3 du=shape(grid+vec4(.00018,0.,0.,0.))-p;
        vec3 dv=shape(grid+vec4(0.,.00046,0.,0.))-p;
        norm=normalize(cross(du,dv)*1.e8+vec3(1.e-8));
      }
      float phase=6.28*rnd(a*1.91);
      if(drift>.00001){
        vec3 center=shape(vec4(shard.xy,grid.zw));
        vec3 part=p-center;
        if(layer>1.5&&layer<3.5){
          vec2 corner=(grid.xy-shard.xy)*vec2(56.,10.);
          part*=1.-.35*drift*sq(corner.x*corner.y);
        }
        float roll=drift*(.65+2.9*n)*sin(phase);
        part.xy=turn(roll)*part.xy;
        part.yz=turn(roll*1.74)*part.yz;
        norm.xy=turn(roll)*norm.xy;
        norm.yz=turn(roll*1.74)*norm.yz;
        float th=phase+drift*1.46+.12*sin(6.*drift+phase);
        vec3 stream=vec3(cos(th)*1.37,sin(th),.88*(rnd(a)-.5));
        p=center+part*mix(1.,.37+.47*q,drift)+stream*(.24+.64*n)*drift;
      }
      vec3 world=orient(p);
      normal=orient(norm);
      pos=world;
      wave=vec4(born,n,phase,clamp(.5+.55*flex(grid.x),0.,1.));
      gl_Position=project(world);
    }
  `;
  const wet=surface+`
    uniform sampler2D anatomy, tissue;
    float fresnel(vec3 n,vec3 e){return pow(1.-clamp(dot(n,e),.0,1.),2.25);}
    void main(){
      float t=clock.x,u=uv.x,v=uv.y,d=uv.z;
      float depth=smoothstep(-.31,.27,pos.z);
      float blur=clamp(abs(pos.z-focus.x-.053*pos.x)*2.69+.043*(1.-wave.x),0.,1.);
      vec3 gaze=normalize(vec3(0.,0.,1.69)-pos);
      vec3 light=normalize(vec3(-.42,.78,.31));
      vec3 pale=vec3(.77,.943,1.);
      vec3 yolk=vec3(1.,.413,.064);
      float pulse=bell((u-.5+.48*cos(t*.81+clock.z))*9.);
      if(layer>4.5&&layer<5.5){
        float life=.26+.74*bell((u-.5+.55*sin(floor(uv.w)+t*.72))*8.);
        float shine=pow(.55+.45*cos(u*11.+uv.w*1.29+t),4.);
        vec3 tint=mix(vec3(.17,.5,.87),yolk,step(.8,fract(uv.w*3.7)));
        float k=depth*(.44+.56*wave.x)*(.22+.69*life)*(.32+shine)*(1.-u*u);
        gl_FragColor=vec4(tint*k*.49,0.);
        return;
      }
      vec2 point=vec2(u*1.93,v*.76);
      if(layer<1.5||layer>3.5)point=vec2(u,v*.29);
      if(layer>.5&&layer<1.5)point*=.16;
      vec4 ice=texture2D(tissue,point*.79+.041*d);
      vec4 cells=texture2D(tissue,point*2.14+.042*ice.g);
      vec4 salt=texture2D(tissue,point*5.17+.06*ice.g);
      vec3 n=normalize(normal);
      if(dot(n,gaze)<0.)n=-n;
      n=normalize(n+vec3(ice.g-.48,cells.g-.5,salt.g-.5)*.146
        +vec3(ice.b-.4,cells.b-.4,salt.b-.5)*.042);
      vec3 reflected=reflect(-gaze,n);
      float rim=fresnel(n,gaze);
      float strip=bell((reflected.y-.58+.32*reflected.x)*27.)*max(.0,reflected.z+.21);
      float streak=bell((reflected.x-.42*reflected.y+.64)*42.)*smoothstep(-.49,.11,reflected.z);
      float spec=pow(max(0.,dot(reflected,light)),53.);
      float broad=pow(max(0.,dot(reflected,normalize(vec3(.12,.86,-.49)))),6.);
      float key=.17+.77*max(.0,dot(n,light))+.21*max(.0,dot(n,vec3(.73,.49,-.43)));
      float pits=bell((cells.r-.23)*17.)*.26+bell((ice.r-.16)*34.)*.17;
      float shine=(.66*strip+.57*streak+1.1*spec+.39*broad+.58*rim)*(.58+.43*key);
      float grain=pow(salt.a,4.)+.56*pow(cells.a,4.);
      float lamella=cos(u*TAU*20.+.52*sin(5.*v+u*16.+.58*t)+.8*sin(8.*u+d*.6)+.38*cos(14.*u-v*7.));
      float fill=.25+.67*depth;
      float heal=bell((clock.y-2.81-u*.57)*5.);
      vec3 c;
      if(layer>5.5){
        float edge=abs((u-uv.w)*42.);
        float lip=bell(min(v,1.-v)*21.);
        float bands=.5+.5*cos(edge*24.+ice.g*5.+cells.g*2.);
        float milk=.39+.28*ice.g+.23*bands+.26*grain;
        vec3 pearl=mix(vec3(.17,.34,.47),vec3(.95,.94,.77),milk);
        c=pearl*milk*(.16+.93*key+.22*rim)*(.75+.4*salt.g);
        c+=vec3(.17,.48,.61)*rim*(.62+.45*bands);
        c+=pale*(shine*.72+.28*pits+.28*grain+.19*lip);
        c*=1.-.72*smoothstep(.64,1.,edge);
        c+=yolk*(.14+.26*pulse+.25*reflex.x)*(.29+lip+.64*edge);
        c*=.87;
      }else if(layer<1.5){
        float bulb=pow(.5+.5*cos(109.*u+5.*cells.g+2.*sin(17.*u)),3.);
        float hot=.18+.47*ice.g+.44*pulse+.79*bulb+.54*heal+.13*wave.w;
        if(layer>.5)hot=.41+.28*ice.g+.26*salt.r+.34*rim;
        float gold=layer<.5?1.:smoothstep(.2,.85,.5+.5*cos(uv.z+.22));
        vec3 dye=mix(vec3(.06,.21,.37),yolk,gold);
        c=dye*hot*(.36+.57*key+.24*rim+.22*salt.r);
        c+=pale*(shine+.22*grain+.66*pits)*.81;
        c+=gold*vec3(1.,.72,.32)*(.17*sq(hot)+.18*ice.a)*(.33+.67*key);
        c*=.64+.36*depth;
      }else if(layer<3.5){
        float edge=pow(v,31.);
        float threads=pow(.5+.5*sin(581.*u+8.*v+ice.g*7.+cells.g*4.),9.);
        float rib=pow(1.-abs(lamella),3.);
        float vessel=bell((ice.b-.035)*18.)*(.12+.88*sq(ice.g))+.18*bell(cells.b*23.);
        float oil=sin(23.*ice.g+rim*8.+salt.g*2.);
        float thickness=(.24+.8*key+.37*rim)*(.57+.7*ice.g+.19*lamella);
        float membrane=.37+.32*wave.w+.64*rim+.18*threads+.39*rib;
        vec3 dye=mix(vec3(.019,.106,.267),vec3(.122,.462,.66),.28+.59*ice.g+.19*lamella);
        dye=mix(dye,vec3(.63,.74,.69),(.13+.54*rib+.27*threads)*(.69+.27*ice.g));
        c=dye*thickness*membrane;
        c+=vec3(.42+.31*oil,.72,.81-.12*oil)*vessel*(.21+.73*key)*(.49+shine);
        c+=vec3(.54,.81,.92)*bell((cells.r-.07)*38.)*(.43+.82*rim)*(.15+.68*key);
        c+=yolk*bell((ice.r-.15)*31.)*(.21+.63*grain)*bell(v*2.8);
        c+=vec3(.245,.593,.71)*(pits+.37*grain+.59*edge+.14*threads)*key;
        c+=pale*shine*(.39+.43*ice.g+.18*cells.g+.21*grain+.53*edge);
        c+=vec3(.24,.42,.62)*bell((n.y-.14*n.x+.74)*13.)*thickness;
        float blood=bell(v*4.7)*(.24+.67*ice.g)*(.18+rib+.33*threads);
        c+=yolk*blood*(.62+.87*pulse+heal);
        c*=fill*(.78+.34*salt.g);
        if(layer<2.5)c*=.69;
        else{
          vec2 pixel=gl_FragCoord.xy/focus.yw;
          vec2 offset=n.xy*(.004+.014*rim+.004*cells.r)*vec2(1./cam.x,1.);
          vec3 inner=texture2D(anatomy,pixel+offset).rgb;
          inner.r=texture2D(anatomy,pixel+offset*1.12).r;
          c+=inner*(.59-.39*rim+.14*ice.g);
        }
      }else{
        float fire=1.-smoothstep(.19,.85,u+.13*sin(uv.w*25.));
        float sap=bell((u-.43-.51*sin(t*.74+uv.w*7.))*23.);
        vec3 dye=mix(vec3(.09,.41,.66),yolk,fire);
        c=dye*(.34+.86*key+.97*sap+.45*heal)*(.47+.46*ice.g)+pale*(shine*.76+.32*grain);
        c*=.43+.64*depth;
      }
      float cut=pos.x+.48*pos.y-.12+.16*sin(.57*t)+.11*reflex.z;
      float rake=bell(cut*3.9);
      float lightCone=.19+.94*rake+.13*shine;
      if(layer<.5)lightCone=.66+.49*rake+.18*reflex.x;
      gl_FragColor=vec4(c*lightCone*(.67+.33*wave.x+.07*wave.y),blur);
    }
  `;
  const cloud=common+`
    attribute vec4 grid;
    varying vec4 dye;
    void main(){
      float time=clock.x,phase=grid.w*TAU;
      float progress=fract(grid.z+.019*time);
      vec3 p=vec3((grid.x-.5)*cam.x,(grid.y-.5),progress-.5);
      p.xy+=vec2(.053*cos(time*.44+phase),.047*sin(time*.5+phase));
      float free=1.-smoothstep(1.1,3.63,clock.y);
      float root=grid.z;
      vec3 path=vec3((root-.5)*1.04,.07*sin(root*6.+time*.61),.06*cos(root*8.+time*.5));
      float force=grid.y*TAU+clock.y*2.7;
      vec3 wisp=path+vec3(cos(force),sin(force),sin(phase))*(.43*free+.047);
      float spin=step(.6,grid.w);
      p=mix(p,orient(wisp),spin);
      float radius=.98+pow(grid.y,6.)*3.6+pow(grid.x,31.)*8.8;
      float glow=bell((p.z-focus.x)*5.8);
      float size=radius+(1.-glow)*pow(max(.0,p.z+.5),2.)*13.;
      gl_PointSize=clamp(focus.w/580.*size,1.,25.);
      gl_Position=project(p);
      float shine=(.56+1.32*sq(sin(time*.76+grid.x*84.)))*(.25+.74*glow);
      shine*=mix(.87,free+.42,spin)*smoothstep(0.,.13,progress)*(1.-smoothstep(.81,1.,progress));
      dye=vec4(mix(vec3(.27,.56,.79),vec3(.96,.43,.088),step(.72,fract(phase*1.9)))*shine,glow);
    }
  `;
  const dust=`
    precision mediump float;
    varying vec4 dye;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      float glow=.39*exp(-r*r*1.86)+.56*exp(-89.*(r-.73)*(r-.73));
      gl_FragColor=vec4(dye.rgb*mix(.46*glow,exp(-r*r*3.),dye.a),0.);
    }
  `;
  const grade=common+`
    varying vec2 st;
    uniform sampler2D image;
    void main(){
      vec4 raw=texture2D(image,st);
      vec2 px=1./focus.yw;
      vec3 c=raw.rgb;
      vec3 flare=vec3(0.);
      float blur=.063+smoothstep(.14,.95,raw.a);
      vec2 direction=vec2(.84,.57);
      mat2 spin=mat2(-.73737,.67549,-.67549,-.73737);
      for(int i=0;i<9;i++){
        vec2 offset=direction*px*(1.6+float(i)*.54);
        vec3 sample0=texture2D(image,st+offset*blur).rgb;
        c+=sample0;
        vec3 sample1=texture2D(image,st+offset*3.36).rgb;
        flare+=sample1*sample1;
        direction=spin*direction;
      }
      c*=.1;
      c+=flare*.041;
      float edge=dot(st-.5,st-.5);
      c*=clamp(1.26-1.94*edge,.17,1.21);
      vec3 excess=max(vec3(0.),c-.7);
      c=min(c,.7)+.3*(1.-exp(-3.2*excess));
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))+clock.x*.019));
      c+=vec3(.014,.025,.038)*bell(length(st-vec2(.57,.55))*2.75);
      c+=(grain-.5)*(.014+.047*sqrt(c.g));
      gl_FragColor=vec4(c,1.);
    }
  `;
  function program(gl,vertex,fragment){
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const obj=gl.createShader(type);
      gl.shaderSource(obj,src);
      gl.compileShader(obj);
      if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
      gl.attachShader(p,obj);
      gl.deleteShader(obj);
    }
    gl.bindAttribLocation(p,0,"grid");
    gl.bindAttribLocation(p,1,"shard");
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={};
    for(const id of ["cam","clock","focus","angle","layer","image","anatomy","tissue","sense","reflex"])u[id]=gl.getUniformLocation(p,id);
    return {p,u};
  }
  function texture(gl,repeat=false){
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const field of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,field,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    return tex;
  }
  // A seamless pattern of mutually compressed pores, sampled in tissue space.
  function cortex(gl,random){
    const n=256, cell=16, map=new Uint8Array(4*n*n);
    const field=Float32Array.from({length:cell*cell*2},random);
    const noise=Float32Array.from({length:n*n},random);
    const mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=x/n*cell,b=y/n*cell;
      let nearest=10,next=11;
      for(let j=(b|0)-1;j<=(b|0)+1;j++)for(let i=(a|0)-1;i<=(a|0)+1;i++){
        const k=((i+cell)%cell+(j+cell)%cell*cell)*2;
        const d=(i+.1+.8*field[k]-a)**2+(j+.1+.8*field[k+1]-b)**2;
        if(d<nearest){next=nearest;nearest=d}
        else if(d<next)next=d;
      }
      let f=0,total=0;
      for(let m=2;m<=64;m*=2){
        const u=x/m,v=y/m,i=u|0,j=v|0,res=n/m;
        const read=(a,b)=>noise[((b%res)*res+a%res)];
        const row=j=>mix(read(i,j),read(i+1,j),u-i);
        f+=mix(row(j),row(j+1),v-j)*Math.sqrt(m);
        total+=Math.sqrt(m);
      }
      const k=(x+n*y)*4;
      map[k]=Math.min(255,nearest*510);
      map[k+1]=255*f/total;
      map[k+2]=Math.min(255,(next-nearest)*389);
      map[k+3]=255*random()**3;
    }
    const tex=texture(gl,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,map);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }

  globalThis.PauseRebirth=gl=>{
    const skin=program(gl,body,wet);
    const motes=program(gl,cloud,dust);
    const optics=program(gl,`attribute vec2 grid;varying vec2 st;
      void main(){st=.5+.5*grid;gl_Position=vec4(grid,0.,1.);}`,grade);
    let state=991;
    const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
    function buffer(values,indices=false){
      const type=indices?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER;
      const b=gl.createBuffer();
      gl.bindBuffer(type,b);
      gl.bufferData(type,indices?Uint16Array.from(values):Float32Array.from(values),gl.STATIC_DRAW);
      return b;
    }
    function build(generate){
      const verts=[],indices=[];
      function patch(nx,ny,x0,x1,y0,y1,type,offset,id=random()*517.2){
        const base=verts.length/8;
        for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
          verts.push(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny,type,offset,(x0+x1)/2,(y0+y1)/2,id,0);
          if(i<nx&&j<ny){
            const a=base+i+j*(nx+1),b=a+nx+1;
            indices.push(a,b,a+1,a+1,b,b+1);
          }
        }
      }
      generate(patch);
      if(verts.length/8>65535)throw Error("Tissue mesh too dense.");
      const data=buffer(verts),tri=buffer(indices,true),size=indices.length;
      return layer=>{
        gl.uniform1f(skin.u.layer,layer);
        gl.bindBuffer(gl.ARRAY_BUFFER,data);
        gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);
        gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tri);
        gl.drawElements(gl.TRIANGLES,size,gl.UNSIGNED_SHORT,0);
      };
    }
    const axis=build(add=>{
      for(let k=0;k<21;k++)add(13,28,k/21,(k+1)/21,0,1,0,0);
    });
    const drops=build(add=>{
      for(let k=0;k<139;k++)add(9,12,0,1,0,1,random()*62.,random());
    });
    const sheets=[];
    for(const sign of [-1,1])sheets.push(build(add=>{
      for(let i=0;i<28;i++)for(let k=0;k<5;k++)add(16,8,i/28,(i+1)/28,k/5,(k+1)/5,sign,0);
    }));
    const ribs=build(add=>{
      for(const sign of [-1,1])for(let i=0;i<23;i++)
        add(54,8,0,.53+.43*random(),0,1,sign,(i+random()*.46+.24)/23);
    });
    const cilia=build(add=>{
      for(let j=0;j<380;j++)add(53,1,0,1,0,1,j%2===0?1:-1,Math.floor(j/13)+random());
    });
    const flecks=buffer(Array.from({length:3600*4},random));
    const rect=buffer([-1,-1,3,-1,-1,3]);
    gl.activeTexture(gl.TEXTURE0);
    const image=texture(gl),inner=texture(gl),pattern=cortex(gl,random);
    const scutes=build(add=>{
      for(let i=0;i<21;i++){
        const center=(i+.5)/21;
        add(14,36,center-.478/21,center+.478/21,0,1,0,center);
      }
    });
    const surfaceFrame=gl.createFramebuffer(),depth=gl.createRenderbuffer();
    let width,height;
    function resize(w,h){
      for(const obj of [inner,image]){
        gl.bindTexture(gl.TEXTURE_2D,obj);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      }
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Missing depth attachment.");
      width=w;height=h;
    }
    return s=>{
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,age=s.age??4,t=age+11.74;
      const seed=.26*Math.sin((s.seed||0)*.24)+.12*Math.sin((s.count||0)*.91);
      const inrush=Math.exp(-age*.83);
      const tilt=.13+.136*Math.sin(t*.48)+.07*Math.sin(t*.73+seed)+.09*s.pointerY;
      const yaw=-.27+.19*Math.sin(t*.32+.22)+.086*s.pointerX-.37*inrush;
      const {x=0,y=0,watch=0,flinch=0,pulse=0,breath=0,drift=0}=s.sense||{};
      const arrive=s.peer===5?s.approach||0:0;
      const roll=(.33+.17*Math.sin(t*.38-.72)+.17*inrush)*(1-arrive)+.4*arrive;
      const nearX=(x*Math.cos(roll)-y*Math.sin(roll))*watch;
      const nearY=(-x*Math.sin(roll)-y*Math.cos(roll))*watch;
      const zoom=Math.min(1.06,(w/h)*.767)*(1-.15*inrush+.035*Math.sin(t*.48+.74));
      function bind({p,u}){
        gl.useProgram(p);
        gl.uniform4f(u.clock,t,age,seed,0);
        gl.uniform4f(u.sense,nearX,nearY,watch,flinch);
        gl.uniform4f(u.reflex,pulse,breath,drift,0);
        gl.uniform4f(u.cam,w/h,zoom,.17+.08*arrive+.035*Math.sin(.55*t)+.036*s.pointerX,.022*Math.cos(.41*t)+.04*s.pointerY);
        gl.uniform4f(u.focus,.027+.047*Math.sin(.54*t)+.07*inrush,w,s.low||0,h);
        gl.uniform4f(u.angle,tilt,yaw,roll,0);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,surfaceFrame);
      if(width!==w||height!==h)resize(w,h);
      gl.viewport(0,0,w,h);
      gl.depthMask(true);
      gl.colorMask(true,true,true,true);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.clearColor(0.,.002,.008,.73);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.enableVertexAttribArray(0);
      gl.enableVertexAttribArray(1);
      bind(skin);
      gl.bindTexture(gl.TEXTURE_2D,pattern);
      gl.uniform1i(skin.u.tissue,0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,inner);
      gl.uniform1i(skin.u.anatomy,1);
      axis(0);drops(1);scutes(6);
      for(const sheet of sheets)sheet(2);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      for(const sheet of sheets)sheet(3);
      ribs(4);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.depthMask(false);
      cilia(5);
      gl.disableVertexAttribArray(1);
      bind(motes);
      gl.bindBuffer(gl.ARRAY_BUFFER,flecks);
      gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.POINTS,0,3600);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.clearColor(0.,0.,0.,1.);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,image);
      bind(optics);
      gl.uniform1i(optics.u.image,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,rect);
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.disableVertexAttribArray(0);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);gl.depthMask(true);
      gl.clearColor(0.,0.,0.,1.);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    };
  };
})();
