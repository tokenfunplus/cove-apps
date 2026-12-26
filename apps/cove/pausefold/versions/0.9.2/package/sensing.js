(() => {
  "use strict";
  // Oblique section through a moving thicket of receptors. Each shaft is
  // curled in world space. A camera-facing cross section carries the normal,
  // optical thickness and the delayed signal of its individual terminal.
  const vert=`
    precision highp float;
    attribute vec4 point;
    attribute vec4 root;
    uniform vec4 field, current, observer, drive;
    uniform vec2 connection;
    varying vec4 axis,shine;
    varying vec4 flicker;
    float bell(float x){return exp(-x*x);}
    float ridge(float x,float z,float t){
      return -.398+.164*sin(2.75*x+.46*z+.57*sin(z*3.3+t*.25)+.55-t*.13)
        +.068*sin(9.*x+4.*z+.4*sin(4.*x+t*.5))-.21*z;
    }
    vec3 hair(float u,float x,float z,float turn,float len,float phase,float impulse,float t,vec3 response){
      float y=ridge(x,z,t);
      float c=sin(2.4*x+.55*z-.15*t);
      float swing=sin(turn+.58*t+u*1.25+x*3.7-z*1.6)+.57*sin(.32*t+6.*x+z*3.);
      float bend=-.44*c+.092*swing+.08*current.x+.08*impulse;
      float arch=(.26+.07*phase)*sin(u*2.3+turn*.75+t*.34);
      // The bases are pinned. First the root bends, then the terminal
      // tilts into the current and folds back with a short delay.
      float gather=response.x*(.27+.69*u);
      float recoil=response.y*u;
      float toward=response.z;
      bend=mix(bend,toward,gather)+recoil*(.32*phase-.88*toward);
      arch*=1.-.56*gather;
      arch+=.033*sin(9.*u+turn-.91*t)*u+.042*drive.y;
      float d=u*len*(1.+.08*impulse+.07*current.w-.068*drive.x+.027*drive.y);
      float tilt=bend+u*arch;
      float reach=1.-.34*tilt*tilt-.12*u*abs(swing)+gather*(.13+.32*observer.y)-.41*recoil;
      float depth=.24*sin(turn*.8+x*2.)+.2*arch+.21*gather-.14*recoil;
      return vec3(x+d*tilt,y+d*reach,z+d*depth);
    }
    void main(){
      float t=field.x;
      float aspect=field.y;
      float a=root.x-.13*sin(.24*t)-.025*current.x;
      float z=root.y;
      float h=root.z;
      float turn=root.w;
      float phase=sin(turn*2.+z+2.*a);
      float u=point.x;
      float anchor=.065*aspect;
      float target=mix(observer.x*aspect*.55,anchor,connection.x);
      float delta=target-a+.094*z;
      float toward=delta*inversesqrt(delta*delta+.13);
      float offset=abs(delta-.16*z);
      float proximity=bell(1.64*offset);
      float delay=.106+.082*phase+.19*min(offset,1.);
      float recoil=observer.w*(.82+.18*phase);
      float attention=smoothstep(delay,.66+delay,observer.z)*(1.-observer.w);
      float listen=mix(attention*(.44+.56*proximity),.85,connection.x);
      vec3 response=vec3(listen,recoil,toward);
      float flight=1.11*sin(.91*t+.45*sin(.55*t)+1.27)+.14;
      flight=mix(flight,target,observer.z*.84);
      flight=mix(flight,anchor,connection.x+connection.y);
      float arrival=a+.24*z+.18*sin(z*3.+4.*a);
      float pulse=bell(4.10*(arrival-flight));
      float echo=bell(8.5*(arrival+.34-flight));
      float impulse=pulse+.29*echo+drive.x*proximity*.48;
      float len=(.514+.15*cos(3.2*a-z*1.7)+.069*sin(12.*a+turn)+.14*phase)*(.34+h*.73);
      vec3 p=hair(u,a,z,turn,len,phase,impulse,t,response);
      vec3 q=hair(u+.008,a,z,turn,len,phase,impulse,t,response);
      float bulb=point.z;
      float radius=(.0038+.011*h)*(.8+.2*phase)*(.445+1.25*pow(1.-u,3.)+.87*bulb);
      float pulseAt=bell(3.5*(arrival-flight+(.48-u)*.3))*(1.-.7*recoil);
      pulseAt+=.37*listen*proximity*bell(7.*(u-.5-.44*sin(turn+t*2.-z)));
      float lift=.13*sin(t*.36)+.16*sin(.91*t+2.)+current.y*.12+drive.z*.08+.21*listen;
      float depth=clamp((p.z+1.3)*.407,0.,1.);
      float blur=clamp((abs(p.z-.29-lift)-.07)*1.32,0.,1.);
      float coc=.062*blur*blur;
      float k=1.16/(1.57-.38*p.z);
      float scale=1.08+.13*sin(.31*t+.8)+.06*current.w;
      vec2 v=normalize(q.xy-p.xy+vec2(0.,.000001));
      vec2 normal=vec2(v.y,-v.x);
      vec2 pos=p.xy+normal*point.y*(radius+coc);
      if(bulb>0.)pos+=v*point.w*(radius+coc)*1.7;
      pos.y+=.013+.043*cos(t*.27)+.04*current.y;
      pos.x-=p.z*(.107+.11*observer.x*observer.z+.045*drive.z);
      pos.y-=p.z*.084*observer.y*observer.z;
      float tilt=.13+.05*sin(.33*t+.31);
      pos=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*pos;
      // Open out from the same patch of skin as the departing capsule.
      pos.y=pos.y*(1.+.6*connection.x)-.075*connection.x;
      pos.x=mix(pos.x,.46*pos.x+anchor*.68,connection.x);
      pos.y*=1.-.92*connection.y;
      pos.x+=connection.y*.21*sin(turn+u*.8);
      gl_Position=vec4(pos*scale*k*vec2(1.85/aspect,1.85),-.63*p.z,1.);
      axis=vec4(point.y,point.w,u,bulb);
      shine=vec4(pulseAt,blur,depth,phase);
      float pixel=1./(.925*field.z*scale*k*(radius+coc));
      flicker=vec4(turn,impulse*(1.-recoil),current.z,pixel);
    }`;
  const frag=`
    precision highp float;
    varying vec4 axis,shine;
    varying vec4 flicker;
    float bell(float x){return exp(-x*x);}
    // Integrate thin specular bands over the projected shaft width.
    // This keeps tilted fibres from breaking into hot pixels as they turn.
    float band(float d,float sharp,float pixel){
      float k=.4*pixel*sharp;
      float spread=inversesqrt(1.+k*k);
      return spread*bell(d*sharp*spread);
    }
    void main(){
      float u=axis.z,r=axis.w>0.?length(axis.xy):abs(axis.x);
      if(r>1.)discard;
      float z=sqrt(max(.0,1.-r*r));
      float coc=shine.y;
      float phase=shine.w;
      float turn=flicker.x;
      float light=.58+.32*sin(phase+turn+u*8.)+.1*sin(u*114.+turn);
      float pixel=flicker.w;
      float fiber=.46+.54*cos(14.*axis.x+u*6.+turn+phase*6.)*bell(2.5*pixel);
      float vein=band(axis.x-.14*sin(u*13.+turn),5.,pixel);
      float focus=exp(-coc*coc*10.);
      float high=band(axis.x+.63+.17*sin(turn+u*7.),15.,pixel)*
        (axis.w>0.?bell((axis.y-.43)*5.):.4+.5*light);
      float glint=band(r-.88,16.,pixel);
      float edge=mix(pow(1.-z,1.4),.157+.08*r,smoothstep(.17,.85,pixel));
      float shell=edge+.16*fiber+.29*glint;
      float signal=shine.x*(.42+.58*vein)+.34*flicker.y;
      float tip=axis.w;
      float charge=clamp(.035+.092*light+.19*tip+.55*signal+flicker.z*.15,0.,1.);
      vec3 cobalt=vec3(.042,.21,.394);
      vec3 amber=vec3(1.,.39,.063);
      vec3 blue=vec3(.27,.68,1.);
      vec3 cold=vec3(.75,.91,1.);
      float att=.1+1.06*smoothstep(.01,.65,u);
      vec3 c=cobalt*(.16+light*.36+.42*shell);
      c+=blue*(.16+.53*light)*shell+cold*(.24*glint+high*(1.48+signal))*focus;
      float lumen=(.115+1.95*signal)*(.95+.4*light);
      float seed=0.;
      if(tip>0.){
        vec2 q=vec2(axis.x+.22*axis.y-.13*phase,axis.y+.09);
        seed=exp(-dot(q*q,vec2(7.,3.2)));
        float skin=band(r-.69,14.,pixel)*(.5+.5*cos(axis.y*22.+turn));
        c+=cold*focus*(.23*skin+.37*glint*max(.0,axis.y-.5*axis.x));
      }
      vec3 core=amber*(.36*vein+.92*seed+.32*shell)+vec3(.96,.83,.43)*high;
      c+=core*lumen*(.6+.4*focus);
      c+=cold*pow(charge,4.)*(seed*.72+vein*.28);
      c=mix(c,(.24*blue+1.1*amber*signal)*(.24+.54*tip),1.-focus);
      float opacity=mix(.95,.09,1.-focus)*(.51+.48*z)*smoothstep(0.,.1+coc*.79+pixel*.55,1.-r);
      opacity*=.59+.41*shine.z;
      opacity*=smoothstep(.0,.29,u);
      gl_FragColor=vec4(c*att*(.46+1.13*shine.z),opacity);
    }`;
  const specks=`
    precision highp float;
    attribute vec4 point;
    uniform vec4 field;
    varying vec2 flake;
    void main(){
      float p=point.z;
      float t=field.x*(.05+.13*p)+point.w*78.;
      gl_Position=vec4(point.xy+vec2(.075*sin(t),.093*cos(t*2.)),.0,1.);
      gl_PointSize=1.+field.z*.018*pow(p,7.);
      flake=vec2(p,.41+.35*sin(t*2.));
    }`;
  const fleck=`
    precision mediump float;
    varying vec2 flake;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      vec3 c=mix(vec3(.41,.73,1.),vec3(1.,.63,.29),step(.52,fract(flake.x*17.)));
      gl_FragColor=vec4(c,exp(-4.*r*r)*flake.y*(1.-.82*flake.x));
    }`;
  globalThis.PauseSensing=gl=>{
    const build=PauseScenes.program;
    const p=build(gl,vert,frag), dust=build(gl,specks,fleck);
    const strand=gl.getAttribLocation(p,"root");
    const frame=gl.getUniformLocation(p,"field"),signal=gl.getUniformLocation(p,"current");
    const connection=gl.getUniformLocation(p,"connection");
    const observer=gl.getUniformLocation(p,"observer"),drive=gl.getUniformLocation(p,"drive");
    const drift=gl.getUniformLocation(dust,"field");
    let key=7523;
    const random=()=>((key=Math.imul(1664525,key)+1013904223>>>0)/4294967296);
    function buffer(arr){
      const v=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,v);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
      return v;
    }
    const motes=buffer(Array.from({length:4000},(_,i)=>i%4<2?random()*2.3-1.15:random()));
    // Draw successive strata back to front. Small fans share a common
    // root and diverge gradually towards the tips.
    const layers=[];
    for(let layer=0;layer<4;layer++){
      const data=[],idx=[];
      for(let j=0;j<11;j++){
        for(let i=0;i<78;i++){
          const n=data.length/8;
          const x=(i+random()*.85)/78*4.23-2.06;
          const z=(layer*11+j+random()*.6)/44*2.38-1.23;
          const len=.22+.76*random(),turn=5.56*Math.sin(Math.floor(i/4)*27.7+j*3.205)+.72*random();
          const add=(u,side,ball,v)=>data.push(u,side,ball,v,x,z,len,turn);
          for(let t=0;t<=19;t++){
            add(t/19,-1,0,0);add(t/19,1,0,0);
            if(t){const a=n+2*t;idx.push(a-2,a-1,a,a,a-1,a+1)}
          }
          if(len>.55){
            const a=data.length/8;
            add(1,-1,1,-1);add(1,1,1,-1);add(1,-1,1,1);add(1,1,1,1);
            idx.push(a,a+1,a+2,a+2,a+1,a+3);
          }
        }
      }
      const b=gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
      layers.push({v:buffer(data),b,count:idx.length});
    }
    return s=>{
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      gl.clearColor(.002,.006,.013,1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(p);
      gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(strand);
      const t=s.time+s.seed*.025;
      const activity=s.levels[Math.floor((s.age*.195%1)*255)]||0;
      gl.uniform4f(frame,t,w/h,h,s.age);
      gl.uniform2f(connection,s.peer===1?s.approach:0,s.peer===3?s.approach:0);
      gl.uniform4f(signal,s.pointerX,s.pointerY,activity,s.energy);
      const sense=s.sense||{};
      gl.uniform4f(observer,sense.x||0,-sense.y||0,sense.watch||0,sense.flinch||0);
      gl.uniform4f(drive,sense.pulse||0,sense.breath||0,sense.drift||0,0);
      for(const layer of layers){
        gl.bindBuffer(gl.ARRAY_BUFFER,layer.v);
        gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);
        gl.vertexAttribPointer(strand,4,gl.FLOAT,false,32,16);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,layer.b);
        gl.drawElements(gl.TRIANGLES,layer.count,gl.UNSIGNED_SHORT,0);
      }
      gl.disableVertexAttribArray(strand);
      gl.useProgram(dust);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      gl.uniform4f(drift,t,w/h,h,s.age);
      gl.bindBuffer(gl.ARRAY_BUFFER,motes);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.POINTS,0,1000);
      gl.disableVertexAttribArray(0);
    };
  };
})();
