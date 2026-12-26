// Latent. A curled chain of contractile vesicles lies under two skins.
// Both the radial pleats and suspensor fibres attach to material coordinates.
(() => {
  "use strict";
  const common=`
    precision highp float;
    uniform vec4 clock, gaze, phase;
    // The touch direction lives in tissue space. Fibres and buds follow
    // the same indentation as the shell when the specimen rotates.
    uniform vec4 observer, drive, focus;
    uniform float layer;
    const float TAU=6.283185307;
    mat2 spin(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
    float sq(float x){return x*x;}
    float puff(float x){return exp(-x*x);}
    float beat(float u){
      return puff((phase.z-u)*5.)+.38*puff((phase.z-u-.19)*8.)+.39*drive.y*puff((u-.29)*6.);
    }
  `;
  const vertex=common+`
    attribute vec4 coord;
    varying vec3 place, norm;
    varying vec4 chart;
    vec3 turn(vec3 p){
      p.xz=spin(gaze.x)*p.xz;
      p.yz=spin(gaze.y)*p.yz;
      p.xy=spin(gaze.z)*p.xy;
      return p;
    }
    vec4 project(vec3 p){
      float z=2.55-p.z;
      vec2 xy=(p.xy*gaze.w+vec2(phase.x,phase.y)*z)*2.;
      return vec4(xy.x/clock.y,xy.y,z*.9-2.27,z);
    }
    vec3 spine(float u,float a){
      float probe=puff((u-.216)*3.35);
      float response=observer.w*probe;
      float theta=2.02-5.5*u+.12*sin(6.*u+phase.w)+.12*beat(u)
        +response*(.59*observer.y-.82*observer.x)+drive.x*(.51-u)+drive.z*.067;
      float s=sin(theta),c=cos(theta);
      float q=clock.x*.32;
      float radial=(.258-.098*u+.018*sin(8.*u-q))*(1.-.27*drive.x+.04*drive.z);
      float fold=sin(11.*u+2.*a+.32*sin(q));
      vec3 center=vec3(c*radial*(1.03+.06*c)-.041,s*radial*1.24+.015,.048*sin(4.5*u+.3+.65*sin(q*.5))+.024*cos(theta*3.+q));
      center+=observer.xyz*(.089*response-.055*drive.x);
      // Keep the coil seated inside the narrow dorsal shoulder.
      center.xy*=1.-.23*response*smoothstep(.05,.31,center.y-.74*center.x);
      center.z+=.019*probe*drive.y;
      float chamber=TAU*(11.*u+.11*sin(7.*u)+.116*sin(2.*a+15.*u)+.052*fold+.41*u*u)+.3*sin(q+4.*u);
      float wall=pow(.5+.5*cos(chamber),2.2);
      float disc=pow(max(.00001,sin(3.14159*u)),.61);
      float r=disc*(.117+.041*cos(4.83*u)+.026*sin(u*14.+q*.7))*(1.-.22*wall+.061*fold+.061*cos(a*5.+u*11.)-.17*beat(u));
      r*=1.-.13*drive.x-.14*response+.052*drive.y;
      float bias=.025*disc*sin(chamber);
      if(layer>1.5){
        r+=disc*(.013+.006*cos(8.*a+6.*u+fold));
        bias*=.66;
      }
      return center+vec3(c,s,0.)*cos(a)*r+vec3(-s,c,0.)*bias+vec3(0.,0.,sin(a)*r);
    }
    vec3 sac(float u,float a,float lamina){
      float lat=u*3.14159265;
      float co=cos(lat),si=sin(lat);
      float q=clock.x*.31;
      float curl=.18*co+.073*cos(q*.47+3.*u)+.023*beat(u-.08)+.083*co*drive.z;
      float b=a+curl;
      float lobe=cos(3.*b+lat*.8+q*.61)*.052+sin(b*2.-co*3.)*.084;
      float grain=sin(b*8.+5.*lat+sin(15.*u+3.*b)+.36*sin(q));
      float seam=sin(18.*b-7.*lat+sin(7.*b+u*4.+q*.62)+grain);
      float flutes=grain*.017+seam*.007+.004*sin(31.*b+8.*u+grain+q);
      float neck=puff((u-.3)*4.2);
      float r=si*(.418+.015*co+.018*si+lamina*.041)*
        (1.+si*(lobe+flutes*(1.+lamina+neck*.66))+.024*sin(q*1.72+u*6.)-.037*beat(u+.16));
      vec3 p=vec3(r*cos(b),.53*co+.019*si*grain,r*sin(b)*.91);
      p.x+=.15*co-.14*co*co+.033*sin(q+lat*1.72);
      p.z-=.076*co+.018;
      // A hollow just behind the bend hints at a cavity below the membrane.
      float hollow=exp(-sq((p.x+.19)*5.)-sq((p.y+.09)*4.)-sq((p.z-.34)*2.7));
      p.z-=.128*hollow;
      float alignment=dot(normalize(p),observer.xyz);
      float crown=puff((1.-alignment)*11.);
      float purse=puff((alignment-.81)*8.);
      float cinch=(.044*crown-.027*purse)*observer.w;
      p+=normalize(p)*(cinch+.007*purse*observer.w*seam-.033*drive.x*puff((.65-u)*4.));
      p.xz*=1.+.026*drive.z-.026*drive.x+.009*drive.y;
      p.y*=1.-.019*drive.z-.052*drive.x;
      return p;
    }
    vec3 surface(float u,float a){
      if(layer<.5 || layer>2.5)return sac(u,a,layer>2.5?1.:0.);
      return spine(u,a);
    }
    vec3 thread(float u,float a,float key,float radius){
      float q=clock.x*.5;
      float family=floor(key);
      float v=fract(key);
      float top=step(8.,family);
      float z=family*.75+.047*v;
      vec3 p=sac(.783+.085*sin(z)+.029*v-.61*top,z,1.);
      float reach=(1.14+1.82*fract(6.19*family))*(.88+.32*v);
      float l=u*reach;
      float curl=sin(z+l*4.+.91*sin(q*.64+z-l*4.)+.125*v);
      vec3 dir=vec3(mix(-1.,.83,top),.18*cos(z),.13+.39*sin(z+1.));
      p+=dir*l;
      p.y+=(.125*curl+.21*sin(l*4.7+z+.8*sin(q-l*5.))+.135*cos(q*.64+z-l*6.))*sqrt(u);
      p.z+=.14*sin(l*3.+z+sin(q*.4))*u;
      p.yz+=u*vec2(.15+.17*curl,.19)*sin(v*6.283+z+.5*cos(q-l*6.));
      float node=puff(sin(22.*l+z+.49*v)*11.);
      float thick=radius*(1.-.83*u)*(1.+node*3.6);
      return p+vec3(.34*sin(a),cos(a),sin(a))*thick;
    }
    // Thin gill leaves fill the recess. Their free edges slowly rake
    // backwards after a contraction of the much heavier core.
    vec3 leaf(float u,float v,float group,float side){
      float t=clock.x*.66;
      float q=.122+.669*group+.013*v*(1.-u*.92);
      float angle=1.92+side*.71+.43*sin(q*8.)-.31*beat(q-.1);
      vec3 p=spine(q,angle);
      float wave=sin(33.*q+t-.9*side-1.32*u);
      float height=(.081+.033*side+.061*sin(q*3.+.3*side))*(1.+wave*.23);
      float reach=u*height;
      float flex=cos(q*19.+1.17*u-.73*t);
      float yaw=2.02-5.5*q+.91*u+.31*flex;
      p.xy-=reach*vec2(cos(yaw),sin(yaw));
      p.z+=reach*(.32+side*.34+.135*flex+.1*v+.31*wave);
      p.z+=.003*cos(v*5.+4.*u+group*25.+t);
      return p;
    }
    void main(){
      float u=coord.x,a=coord.y;
      vec3 p,du,dv;
      chart=coord;
      if(layer<3.5){
        p=surface(u,a);
        du=surface(u+.00036,a)-p;
        dv=surface(u,a+.0027)-p;
        if(layer<.5 || layer>2.5)du=-du;
      }else if(layer<4.5){
        p=thread(u,a,coord.z,coord.w);
        du=thread(u+.0006,a,coord.z,coord.w)-p;
        dv=thread(u,a+.012,coord.z,coord.w)-p;
      }else if(layer>5.5){
        p=leaf(u,a,coord.z,coord.w);
        du=leaf(u+.001,a,coord.z,coord.w)-p;
        dv=leaf(u,a+.007,coord.z,coord.w)-p;
      }else{
        float k=coord.z;
        float lat=.079+.838*fract(k*.837);
        vec3 root=sac(lat,k,1.);
        vec3 axis=normalize(vec3(root.xy,root.z+.11));
        float pulse=sin(clock.x*.43+k);
        vec3 r=vec3(cos(a)*sin(u),sin(a)*sin(u),cos(u));
        p=root+axis*(.001+.016*coord.w+.014*pulse)+r*(.001+.029*pow(coord.w,5.));
        du=vec3(1.,0.,0.);dv=r;
      }
      place=turn(p);
      norm=turn(normalize(layer>4.5&&layer<5.5?dv:cross(du,dv)));
      gl_Position=project(place);
    }
  `;
  const fragment=common+`
    varying vec3 place,norm;
    varying vec4 chart;
    uniform sampler2D pores, image;
    void main(){
      float u=chart.x,a=chart.y;
      vec2 uv=vec2(a/TAU,u);
      vec4 bed=texture2D(pores,uv*vec2(3.,1.5));
      vec4 fine=texture2D(pores,uv*vec2(8.,4.)+bed.r*.026);
      float tooth=bed.r-.5+.4*(fine.r-.5);
      vec3 n=normalize(norm);
      n*=sign(dot(n,vec3(0.,0.,2.55)-place));
      n=normalize(n+vec3(.055*tooth,.032*(fine.g-.5),.063*(bed.g-.5)));
      vec3 eye=normalize(vec3(0.,0.,2.55)-place);
      float rim=pow(1.-abs(dot(n,eye)),2.);
      float sun=max(0.,dot(n,normalize(vec3(-.55,.88,.2))));
      float back=max(0.,dot(n,normalize(vec3(.48,-.24,.1))));
      vec3 h=normalize(eye+normalize(vec3(-.67,.84,-.48)));
      float key=pow(max(0.,dot(n,h)),130.);
      float side=pow(max(0.,dot(n,normalize(vec3(.73,.22,.66)))),88.);
      float rad=exp(-sq((place.x-.19)*4.)-sq((place.y-.1)*3.));
      float facing=dot(normalize(place),focus.xyz);
      float listen=observer.w*puff(4.8*(1.-facing));
      float glial=puff(5.4*(phase.z-u+sin(a*2.+4.*u)*.067));
      float edge=rim*(.143+sun+.35*back);
      float grain=.34*bed.b+.68*fine.b;
      vec3 ice=vec3(.21,.62,1.);
      vec3 amber=vec3(1.,.376,.056);
      vec3 light=vec3(.75,.93,1.)*(key*1.53+.66*side);
      vec3 col;float alpha=1.;
      if(layer<.5||layer>2.5&&layer<3.5){
        float seam=texture2D(pores,uv+vec2(.151,.2)).a*(.55+.69*sun)+.46*fine.a;
        float speck=.39*grain+.28*seam;
        vec3 base=ice*(.017+.17*tooth+.86*edge+.105*sun+.18*speck)+.14*amber*rad;
        base+=vec3(.41,.72,.93)*(.82*rim*rim+.63*grain+.98*seam)*(.31+.71*sun);
        if(layer<.5){
          col=base*.43+light*.27;
        }else{
          vec2 xy=gl_FragCoord.xy/clock.zw;
          vec2 shift=n.xy*(.019+tooth*.022+.012*rim)/vec2(clock.y,1.);
          vec3 inner=texture2D(image,xy-shift).rgb;
          inner.r=texture2D(image,xy-shift*1.042).r;
          // Thin, opalescent longitudinal bands catch the grazing key.
          // Scatter light from the buried organ across each thicker band.
          float striae=.5+.5*cos(36.*a-14.*u+2.1*sin(5.*a+8.*u)+.98*sin(11.*u)+.96*tooth);
          float fold=pow(striae,5.);
          float milk=smoothstep(.42,.94,bed.r+.17*grain+.18*fold+.16*rim);
          float screen=.22+.68*sun+.27*back;
          vec2 smear=(vec2(n.y,-n.x)+vec2(.4,.33))*.008/vec2(clock.y,1.);
          vec3 mist=.5*(texture2D(image,xy-shift+smear).rgb+texture2D(image,xy-shift-smear).rgb);
          inner=mix(inner,mist,.51*milk);
          col=inner*vec3(.85,.929,.98)*(1.-.43*rim-.36*seam-.16*milk)+base*.78+light;
          col+=vec3(.67,.84,.9)*milk*screen*(.17+.14*fold+.61*rim+.34*seam);
          col+=vec3(.88,.99,1.)*(.1+milk)*(.48*key+.39*fold*edge);
          col+=amber*listen*(.95*seam+.089*fold+.22*grain)*(.59+.56*drive.y);
          col+=ice*(.7*seam+.51*grain)*glial*(.33+.7*listen);
          float glimmer=puff(4.*(u-.38))*sq(.5+.5*sin(a*3.+u*5.3));
          col+=amber*seam*beat(u+.18)*.51;
          col+=vec3(.67,.9,1.)*glimmer*(.7*key+.43*edge+.22*grain);
          col+=ice*pow(max(0.,dot(n,normalize(vec3(-.37,-.58,.64)))),80.)*.32;
        }
      }else if(layer<2.5){
        float channel=pow(.5+.5*cos(a*3.+u*11.+1.12*tooth),2.);
        float flare=puff((u-.195)*7.3)+.38*puff((u-.635)*14.);
        float live=.19+channel*.49+beat(u)*1.03+.68*flare+.91*listen;
        float fold=.5+.5*cos(74.*u+sin(a*2.+u*17.)+.52*sin(a*8.));
        float vein=pow(.5+.5*cos(a*17.+sin(29.*u)+tooth),6.);
        vec3 fire=mix(vec3(.28,.067,.005),vec3(1.,.49,.066),fold*.65+.35*channel);
        col=fire*live*(.34+.43*sun+.82*rim+1.36*grain+.54*vein+tooth*.7);
        col+=vec3(.98,.72,.31)*(.29*edge+.27*grain+key*.77+.48*bed.a);
        col+=vec3(1.,.49,.12)*puff(16.*(phase.z-u))*(.21+.94*bed.a+.34*vein);
        col+=vec3(1.,.155,.03)*drive.x*(.24+grain+.53*vein)*puff((u-.23)*10.);
        if(layer>1.5){
          col=vec3(.27,.52,.75)*(.31*sun+.91*rim)+amber*(bed.a+vein*.16+grain*.39+edge*.24)+light*.64;
          alpha=.17+.57*rim+.33*bed.a+.34*key;
        }
      }else if(layer<4.5){
        float wake=puff((u+.48*phase.z-.36)*32.)*smoothstep(-1.1,-.61,phase.z);
        col=mix(ice,amber,fract(chart.z*1.12)>.88?.75:.04)*(.132+.52*edge+.31*sun+.54*wake)+light*.6;
        alpha=(1.-smoothstep(.29,1.,u))*(.57+.37*sun);
      }else if(layer>5.5){
        float live=beat(chart.z-.14);
        float streak=sq(cos(12.*a+.84*sin(u*8.+clock.x*.35)));
        vec3 tint=mix(amber,ice,smoothstep(.02,.77,u)*.78);
        col=tint*(.064+.23*sun+.19*streak+.82*edge+.31*grain+.57*live)+light*.74;
        alpha=.31+.34*rim+.38*key;
      }else{
        col=ice*(.031+.43*edge+.07*sun)+amber*(.52*back+.61*rad)*(.16+rim)+light;
        alpha=.46+.48*rim+.31*key;
      }
      float exposure=.5+.51*smoothstep(-.29,.24,place.y-.48*place.x+drive.w*.073+.29*listen);
      col*=max(.4,exposure+.29*glial+.18*drive.y-.21*drive.x+.34*listen);
      gl_FragColor=vec4(col,(layer<1.5||abs(layer-3.)<.1)?.52+.77*place.z:alpha);
    }
  `;
  const film=common+`
    varying vec2 uv;
    uniform sampler2D image;
    void main(){
      vec4 src=texture2D(image,uv);
      float coc=smoothstep(.06,.44,abs(src.a-.76-.074*phase.w-.07*observer.w+.13*drive.x));
      vec3 c=src.rgb;
      vec2 direction=vec2(.0,1.);
      vec2 size=vec2(1./clock.y,1.)*(.002+.011*coc);
      for(int i=0;i<10;i++){
        direction=mat2(-.7374,.6755,-.6755,-.7374)*direction;
        c+=texture2D(image,uv+direction*size*sqrt(float(i)+1.)*.36).rgb;
      }
      c=mix(src.rgb,c*.090909,coc*.976);
      vec2 local=(uv-.5)*vec2(clock.y,1.)-phase.xy;
      float shade=exp(-dot(local,local)*1.9);
      c*=.29+.95*shade;
      c+=vec3(.004,.015,.03)*shade;
      c=pow(max(c,vec3(.001)),vec3(1.16,1.08,1.05));
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
      gl_FragColor=vec4(c+grain*(.016+c*.09),1.);
    }
  `;
  const suspended=common+`
    attribute vec4 coord;
    varying vec4 hue;
    void main(){
      float x=coord.x,y=coord.y,r=coord.z,d=coord.w;
      float t=clock.x*(.034+.023*d);
      float px=cos(t*3.+TAU*(r+y));
      float py=sin(t*2.3+TAU*(x+r));
      vec2 p=(coord.xy-.5)*vec2(clock.y,1.)*1.23;
      p+=vec2(.14*px,.133*py)+vec2(gaze.x,gaze.y)*(.24*d-.1);
      float size=.54+.92*r+16.*pow(r,23.);
      float blur=smoothstep(.0,.63,abs(d-.63));
      float diam=size+blur*(5.+size);
      gl_Position=vec4(p.x*2./clock.y,p.y*2.,.87-d*1.04,1.);
      gl_PointSize=max(1.,clock.w*.00193*diam);
      hue=vec4(mix(vec3(.24,.73,1.),vec3(1.,.52,.19),step(.77,x+.23*py))*
        (.32+.56*sq(py))*(.09+.65*pow(size/diam,1.42)),blur);
    }
  `;
  const dust=`
    precision highp float;
    varying vec4 hue;
    void main(){
      vec2 pos=gl_PointCoord*2.-1.;
      float d=dot(pos,pos);
      float edge=exp(-abs(d-.57)*18.);
      float highlight=exp(-dot(pos+.35,pos+.35)*13.);
      float haze=1.-smoothstep(.0,1.,d);
      gl_FragColor=vec4(hue.rgb*mix(.23*haze+.66*highlight+.36*edge,haze,hue.w),1.);
    }
  `;
  function program(gl,v,f){
    const id=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(id,shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(id,0,"coord");
    gl.linkProgram(id);
    if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id));
    const uniforms={};
    for(const name of ["clock","gaze","phase","image","layer","pores","observer","drive","focus"])uniforms[name]=gl.getUniformLocation(id,name);
    return {id,uniforms};
  }
  function grid(gl,n,m,count,point){
    const vertices=new Float32Array(count*(n+1)*(m+1)*4);
    const indices=new Uint16Array(6*count*n*m);
    let idx=0,face=0;
    for(let k=0;k<count;k++){
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++,idx++){
        const p=point(i/n,j/m,k);
        const offset=idx*4;
        vertices[offset]=p[0];vertices[offset+1]=p[1];
        vertices[offset+2]=p[2];vertices[offset+3]=p[3];
        if(i<n&&j<m){
          indices[face++]=idx;indices[face++]=idx+m+1;indices[face++]=idx+1;
          indices[face++]=idx+1;indices[face++]=idx+m+1;indices[face++]=idx+m+2;
        }
      }
    }
    const buffer=gl.createBuffer(),faces=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return ()=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
  }
  function cellular(random){
    const n=512, pixels=new Uint8Array(n*n*4), field=new Float32Array(n*n);
    const at=(x,y)=>((x+n)%n+(y+n)%n*n);
    for(let k=8;k<=256;k*=2){
      const table=Float32Array.from({length:k*k},()=>random()-.5);
      const gain=Math.pow(8/k,.47), scale=k/n;
      for(let j=0;j<n;j++){
        const v=j*scale,y=Math.floor(v),fy=v-y;
        const top=y*k,bottom=((y+1)&(k-1))*k;
        for(let i=0;i<n;i++){
          const u=i*scale,x=Math.floor(u),fx=u-x,right=(x+1)&(k-1);
          const a=table[x+top]*(1-fx)+table[right+top]*fx;
          const b=table[x+bottom]*(1-fx)+table[right+bottom]*fx;
          field[j*n+i]+=(a*(1-fy)+b*fy)*gain;
        }
      }
    }
    for(let i=0;i<n*n;i++){
      pixels[i*4]=Math.min(255,Math.max(0,128+field[i]*153));
      pixels[i*4+1]=Math.floor(random()*256);
    }
    for(let j=0;j<1800;j++){
      const x=n*random(),y=n*random(),r=.74+Math.pow(random(),7)*5.6;
      for(let a=Math.floor(x-r);a<x+r;a++)for(let b=Math.floor(y-r);b<y+r;b++){
        const d=Math.hypot(a-x,b-y)/r;
        if(d>=1)continue;
        const idx=4*at(a,b)+2;
        pixels[idx]=Math.max(pixels[idx],255*(.22+.73*Math.exp(-Math.pow(7*(d-.78),2))));
      }
    }
    function vein(x,y,angle,length,depth){
      let bend=0;
      for(let i=0;i<length;i++){
        bend=bend*.94+.19*(random()-.5);
        angle+=bend*.16;
        x+=.64*Math.cos(angle);y+=.64*Math.sin(angle);
        const r=.85+depth*.54*(1-i/length);
        for(let a=Math.floor(x-r);a<x+r;a++)for(let b=Math.floor(y-r);b<y+r;b++){
          const idx=at(a,b)*4+3;
          pixels[idx]=Math.max(pixels[idx],Math.max(0,255*(1-Math.hypot(x-a,y-b)/r)));
        }
        if(depth && i%54===30)vein(x,y,angle+(random()<.5?1:-1)*(.38+random()*.7),length*.5,depth-1);
      }
    }
    for(let i=0;i<9;i++)vein(random()*n,random()*n,random()*6.28,276,3);
    return pixels;
  }
  globalThis.PauseDormant=gl=>{
    let state=732545;
    const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const skin=program(gl,vertex,fragment);
    const motes=program(gl,suspended,dust);
    const sediment=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,sediment);
    gl.bufferData(gl.ARRAY_BUFFER,Float32Array.from({length:4*1180},random),gl.STATIC_DRAW);
    const develop=program(gl,"attribute vec4 coord;varying vec2 uv;void main(){uv=coord.xy;gl_Position=vec4(uv*2.-1.,0.,1.);}",film);
    const shell=grid(gl,167,218,1,(u,v)=>[.0001+.9998*u,v*6.2831853,0,0]);
    const trunk=grid(gl,239,92,1,(u,v)=>[.0001+.9998*u,v*6.2831853,0,0]);
    const quad=grid(gl,1,1,1,(u,v)=>[u,v,0,0]);
    const fans=grid(gl,28,12,66,(u,v,i)=>[u,v*2.-1,(i%33)/32,i<33?.85:-.6]);
    const cords=Array.from({length:116},(_,j)=>[Math.floor(j/9)+random(),.00061+.0033*random()**4]);
    const fibres=grid(gl,86,5,cords.length,(u,v,j)=>[u,v*6.2831853,...cords[j]]);
    const pods=Array.from({length:270},()=>[random()*75,random()]);
    const beads=grid(gl,9,12,pods.length,(u,v,j)=>[.001+3.139*u,v*6.2831853,...pods[j]]);
    function texture(){
      const id=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,id);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      return id;
    }
    gl.activeTexture(gl.TEXTURE0);
    const frame=gl.createFramebuffer(),z=gl.createRenderbuffer();
    const color=texture(),copy=texture(),pores=texture();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,cellular(random));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    let width=0,height=0;
    function resize(w,h){
      width=w;height=h;
      for(const tex of [copy,color]){
        gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      }
      gl.bindRenderbuffer(gl.RENDERBUFFER,z);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
    }
    return s=>{
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,aspect=w/h;
      const {x=0,y=0,watch=0,flinch=0,pulse:beat=0,breath=0,drift=0}=s.sense||{};
      const t=s.time;
      const tide=Math.sin(.57*t+.43*Math.sin(.94*t));
      const pulse=(t*.53+.93+.14*Math.sin(t*.87)+.092*drift)%3.37-1.15;
      const center=s.mobile?0:.071;
      const glide=s.peer===2?s.approach:0;
      const attention=watch*(1.-.9*flinch);
      const zoom=Math.min(2.08,aspect*1.68)*(.976+.041*Math.sin(.38*t)+.039*attention-.095*flinch)*(1.+2.12*glide*glide);
      const yaw=-.32+.24*Math.sin(t*.35)+.073*s.pointerX-.26*attention*x+.12*flinch*x;
      const pitch=-.26+.15*Math.cos(t*.48)+.07*s.pointerY+.24*attention*y-.1*flinch*y;
      const roll=-.36+.18*Math.cos(t*.26)+.08*tide-.25*glide+.06*drift+.075*flinch;
      const px=(center+(.065-center)*glide)*aspect+.033*tide+.061*(attention-flinch)*x;
      const py=.023*Math.cos(t*.53)-.057*(attention-flinch)*y;
      const target=[x*aspect*.5-px,-y*.5-py,.31];
      const mag=Math.hypot(...target);
      const unit=target.map(v=>v/mag);
      const local=unit.slice();
      // Inverse of turn(), computed once per frame for the whole mesh.
      function unspin(a,b,angle){
        const c=Math.cos(angle),sn=Math.sin(angle);
        const u=local[a],v=local[b];
        local[a]=c*u+sn*v;
        local[b]=c*v-sn*u;
      }
      unspin(0,1,roll);unspin(1,2,pitch);unspin(0,2,yaw);
      function set({id,uniforms:f}){
        gl.useProgram(id);
        gl.uniform4f(f.clock,t,aspect,w,h);
        gl.uniform4f(f.gaze,yaw,pitch,roll,zoom);
        gl.uniform4f(f.phase,px,py,pulse,tide);
        gl.uniform4f(f.observer,...local,attention);
        gl.uniform4f(f.focus,...unit,0);
        gl.uniform4f(f.drive,flinch,beat,breath,drift);
        gl.uniform1i(f.image,1);
      }
      gl.viewport(0,0,w,h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      if(width!==w||height!==h)resize(w,h);
      gl.bindTexture(gl.TEXTURE_2D,pores);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,copy);
      gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
      gl.clearColor(0,0,0,.18);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      set(skin);
      gl.uniform1i(skin.uniforms.pores,0);
      const layer=n=>gl.uniform1f(skin.uniforms.layer,n);
      gl.frontFace(gl.CW);gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.FRONT);
      layer(0);shell();
      gl.cullFace(gl.BACK);
      layer(1);trunk();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      layer(2);trunk();
      gl.disable(gl.CULL_FACE);
      layer(6);fans();
      layer(4);fibres();
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);gl.depthMask(true);
      layer(3);shell();
      gl.enable(gl.BLEND);
      layer(5);beads();
      set(motes);
      gl.depthMask(false);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.colorMask(true,true,true,false);
      gl.bindBuffer(gl.ARRAY_BUFFER,sediment);
      gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.POINTS,610,570);
      gl.colorMask(true,true,true,true);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
      gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.frontFace(gl.CCW);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bindTexture(gl.TEXTURE_2D,color);
      gl.clearColor(0,0,0,1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      set(develop);quad();
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      set(motes);
      gl.bindBuffer(gl.ARRAY_BUFFER,sediment);
      gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.POINTS,0,610);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.disableVertexAttribArray(0);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.enable(gl.DEPTH_TEST);
    };
  };
})();
