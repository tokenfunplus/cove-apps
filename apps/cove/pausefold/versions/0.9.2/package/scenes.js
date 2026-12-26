(() => {
  "use strict";
  // A shared context keeps both live specimens in motion during a focus pull.
  // Only the two adjoining scenes are drawn, with no cached movie frames.
  function program(gl,vert,frag){
    const p=gl.createProgram();
    for(const [kind,code] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,code);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);gl.deleteShader(shader);
    }
    gl.bindAttribLocation(p,0,"point");
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  function compositor(gl){
    const lens=program(gl,`
      attribute vec2 point;
      varying vec2 uv;
      void main(){uv=.5+.5*point;gl_Position=vec4(point,0.,1.);}
    `,`
      precision highp float;
      varying vec2 uv;
      uniform sampler2D oldWorld,newWorld;
      uniform vec4 phase;
      uniform vec2 origin;
      vec3 focus(sampler2D image, vec2 p, vec2 radius){
        vec3 c=texture2D(image,p).rgb*2.;
        for(int i=0;i<10;i++){
          float a=float(i)*2.39996;
          c+=texture2D(image,p+vec2(cos(a),sin(a))*sqrt((float(i)+.5)*.1)*radius).rgb;
        }
        return c/12.;
      }
      float bell(float x){return exp(-x*x);}
      uniform vec4 observer;
      uniform vec3 rhythm;
      // Two depths of ridges interrupt the grazing reflection. Keep the
      // high frequencies in tissue coordinates so the highlights travel.
      float fold(vec2 p,float k){
        float vein=sin(7.9*p.x-5.3*p.y+.42*k);
        return .017*vein+.01*cos(25.*p.x+11.*p.y-.31*k+1.3*vein)
              +.003*sin(53.*p.x-39.*p.y+2.2*vein+.18*k);
      }
      vec3 cuticle(float depth,float u,float k,float scale){
        float flow=1.34*sin(u*7.8-.39*k)+sin(u*21.+.27*k);
        float ridge=sin(depth*84.+flow+1.8*sin(13.*u+depth*18.));
        float cell=cos(u*63.+ridge*.73+2.1*flow)*cos(41.*depth+1.36*ridge);
        float light=bell((flow-.49)*1.6);
        float glint=bell((depth-.002+.003*ridge)*scale);
        float lip=bell((depth+.019+.006*cell)*34.);
        vec3 color=vec3(.027,.145,.255)*lip*(.59+.27*ridge+.14*cell);
        color+=vec3(.56,.85,1.)*glint*(.044+.54*light)*(.67+.33*cell);
        color+=vec3(.79,.39,.108)*light*bell((depth+.026)*130.)*max(0.,cell);
        return color;
      }
      // Magnify the next live volume inside a single remaining inclusion.
      // A small moving pole gives the curved membrane its thick, dark limb.
      vec3 plunge(vec2 p,vec2 lens,float t,float k,vec2 fixation){
        float flight=smoothstep(.0,.46,t);
        float near=smoothstep(.31,.955,t);
        float release=smoothstep(.64,1.,t);
        float size=(.009+.015*flight+.29*near*near+.47*near*near*near)/(1.-.73*release);
        vec2 center=mix(vec2(-.109,.178),vec2(.03,-.016),flight);
        center=(center+.49*fixation+vec2(.036*sin(7.*t),.016*sin(11.*t)))*(1.-near);
        vec2 q=(p-center)/size;
        q.x+=.23*q.y;
        float a=atan(q.y,q.x+.00001);
        float corrugation=.092*sin(3.*a+.49*k)+.062*cos(5.*a-3.*t)+.024*cos(12.*a+.56*k);
        float r=length(q)*(1.+corrugation);
        float open=smoothstep(.0,.124,t);
        float z=sqrt(max(.0,1.-r*r));
        float rib=sin(7.*a+6.*z+2.*sin(3.*a-k)+1.3*k);
        float film=sin(39.*z+3.*rib+.45*cos(27.*a));
        float pores=cos(37.*a+31.*z+1.7*film);
        float spec=pow(max(.0,dot(normalize(vec3(q,z)),normalize(vec3(-.45,.76,.45)))),39.);
        float inside=open*(1.-smoothstep(.76,1.009,r));
        float rim=bell((r-.91)*6.);
        float pull=smoothstep(.26,.94,t);
        vec2 ray=uv-lens*(p*.34*pull+.019*rim*q*open);
        vec2 focusPoint=origin+lens*(p-center)*(.83+.23*(1.-z)+.025*film+.028*rib);
        vec3 old=focus(oldWorld,ray,lens*(.017*pull+.005*rim*open));
        vec3 deep=focus(newWorld,mix(focusPoint,uv,release),lens*(.002+.009*rim)*(1.-release));
        vec3 c=mix(old*(1.-.75*pull),deep*(1.-.68*rim),inside);
        vec3 light=vec3(.19,.51,.79)*(.45+.19*pores+.21*film)*bell((r-.939)*31.);
        light+=vec3(.79,.94,1.)*(.65+.24*pores)*spec;
        light+=vec3(.095,.29,.47)*(.5+.31*rib+.18*film)*rim;
        light+=vec3(1.,.47,.13)*(.84+.11*film+.17*rib)*bell(r*2.3)*(1.-smoothstep(.37,.71,t));
        light+=vec3(.53,.27,.093)*bell((r-.59)*10.)*max(.0,pores)*(.61+.39*rib);
        return mix(c+light*open*(1.-release),deep,release);
      }
      vec3 passage(float t){
        vec2 lens=vec2(phase.y,1.);
        vec2 p=(uv-origin)/lens;
        float kind=phase.w;
        float k=phase.z+.42*rhythm.y+.24*rhythm.z;
        float pulse=sin(3.14159265*t);
        float sweep=t*t*(3.-2.*t);
        vec2 fix=observer.xy*(.064*observer.z-.071*observer.w);
        if(kind==4.)return plunge(p,lens,t,k,fix);
        vec2 patchPos=p-fix*pulse;
        float f=fold(patchPos,k);
        float u=p.x,d=0.,shade=.57,slip=.085,diffuse=.023,film=.0;
        vec2 drift=vec2(0.),normal=vec2(.0,1.);
        if(kind==1.){
          // The camera grazes a transparent wrinkle at an oblique angle.
          u=.78*patchPos.y+.65*patchPos.x;
          float x=patchPos.x*.62-patchPos.y*.54+.13*sin(4.*u+.36*k)+1.84*f;
          d=sweep-.5+clamp(x,-.63,.63)*pulse*.67;
          normal=vec2(.72,-.67);
          drift=vec2(.046,-.029);slip=.17;shade=.76;film=.8;
        }else if(kind==2.){
          // Closing cilia pull from either side. The final tuft stays in
          // focus where the pulse runs along the actual horizontal bridge.
          float y=p.y+(f*1.6+.058*p.x-.23*fix.y)*(1.-sweep);
          d=sweep-.5+pulse*clamp(.141-.79*abs(y)-.071*u,-.34,.34);
          normal=vec2(.0,sign(y));
          shade=.59;slip=.051;diffuse=.011;
          drift=vec2(-.011,.026*sign(y));
        }else if(kind==3.){
          // The lenses share the filament and bud coordinates. Let shadow
          // hide the shoulders before the stalk passes into sharp focus.
          float drop=.73*t;
          float fall=smoothstep(.192,.769,drop);
          vec2 bud=vec2(-.009*smoothstep(.18,.43,drop)-.076*fall*fall,
            -.021*smoothstep(.008,.22,drop)-.029*smoothstep(.24,.485,drop)-.023*fall*fall);
          vec2 q=p-bud;
          d=sweep-.50+clamp(.16-1.06*length(q*vec2(.72,1.))+f,-.29,.20)*pulse;
          normal=normalize(q+vec2(.0001));
          shade=.71*(1.-bell(length(q)*8.));slip=0.;diffuse=.015;
        }else{
          // The last cartilage folds become the ridge of the next spine.
          // A succession of short highlights peels away along the grain.
          u=.92*patchPos.x+.39*patchPos.y;
          float y=.92*patchPos.y-.39*patchPos.x+.86*f;
          float v=u+.18*y+.021*sin(u*17.+k*.46);
          float fin=sin(31.*v+2.6*sin(v*7.)+12.*y+.71*k);
          d=sweep-.50+pulse*clamp(.29-.71*abs(y)-.36*abs(u)+.022*fin+.85*f,-.32,.32);
          drift=vec2(-.039,-.017);
          normal=vec2(-.39,.92)*sign(y);
          shade=.67;film=.23;slip=.16;diffuse=.015;
        }
        float skin=bell(d*6.6)*pulse;
        float reveal=smoothstep(-.177,.177,d);
        float fiber=sin(23.*u+1.8*sin(7.*u+k*.38)+.31*k);
        vec2 bend=normal*(.012+.006*fiber+.004*rhythm.x)*skin;
        if(kind==3.)bend*=smoothstep(.075,.27,length(p));
        vec2 a=uv+lens*(bend-drift*pulse-slip*sweep*p);
        vec2 b=uv+lens*(bend+drift*pulse-.083*(1.-sweep)*p);
        vec3 old=focus(oldWorld,a,lens*(diffuse*skin+.003*pulse));
        vec3 incoming=focus(newWorld,b,lens*(.7*diffuse*skin+.002*pulse));
        vec3 c=sqrt(mix(old*old,incoming*incoming,reveal))*(1.-shade*skin);
        c*=1.-.38*skin*bell((d+.054)*24.);
        if(film>.0)c+=film*skin*cuticle(d,u,k,102.);
        if(kind==2.){
          float heat=bell((u+.86-1.48*sweep)*5.);
          c+=vec3(.92,.51,.18)*heat*skin*bell((p.y+.39*f)*78.);
        }else if(kind==3.){
          float spark=bell((t-.405)*8.)*pulse;
          c+=vec3(.83,.14,.026)*spark*(.38*bell(length(p)*26.)+.34*bell(p.y*130.)*bell(p.x*9.));
        }
        return c;
      }
      void main(){
        if(phase.w>.5){
          gl_FragColor=vec4(passage(phase.x),1.);
          return;
        }
        vec2 x=uv-vec2(.535,.5);
        float t=phase.x;
        float rise=t*t*(3.-2.*t);
        float open=4.*rise*(1.-rise);
        float d=length(x*vec2(1.1,.96));
        float wave=.025*sin(17.*x.y+phase.z+4.*x.x)+.014*cos(19.*d-1.2*phase.z);
        float gate=clamp(rise+open*(.18-.48*d+.16*x.x+wave),0.,1.);
        float mixTime=smoothstep(.04,.96,gate);
        vec2 aperture=vec2(phase.y,1.);
        vec3 first=focus(oldWorld,uv-x*(.095*rise),aperture*(.0001*open+.023*rise*rise));
        vec3 second=focus(newWorld,uv+x*(.063*(1.-rise)),aperture*.021*(1.-rise)*(1.-rise));
        vec3 wet=mix(first*first,second*second,mixTime);
        vec3 c=sqrt(wet)*(1.-.34*open*open);
        gl_FragColor=vec4(c,1.);
      }`);
    const attr=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,attr);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const world=[0,1].map(()=>({tex:gl.createTexture(),w:0,h:0}));
    const phase=gl.getUniformLocation(lens,"phase");
    const origin=gl.getUniformLocation(lens,"origin");
    const observer=gl.getUniformLocation(lens,"observer");
    const rhythm=gl.getUniformLocation(lens,"rhythm");
    const routes={12:1,13:2,14:1,15:4,16:1,23:2,24:1,25:4,26:5,34:3,35:4,36:5,45:4,46:5,56:5};
    gl.useProgram(lens);
    gl.uniform1i(gl.getUniformLocation(lens,"oldWorld"),6);
    gl.uniform1i(gl.getUniformLocation(lens,"newWorld"),7);
    return {
      hold(i){
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,buffer=world[i];
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.activeTexture(gl.TEXTURE6+i);
        gl.bindTexture(gl.TEXTURE_2D,buffer.tex);
        if(buffer.w!==w||buffer.h!==h){
          for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null);
          buffer.w=w;buffer.h=h;
        }
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      },
      focus(t,next,prior){
        gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
        gl.colorMask(true,true,true,true);
        gl.useProgram(lens);
        const forward=prior.scene<=next.scene;
        const pair=pairing(next.scene,prior.scene);
        const kind=next.transition==="immersive"?(routes[pair]||0):0;
        for(let i=0;i<2;i++){
          gl.activeTexture(gl.TEXTURE6+i);gl.bindTexture(gl.TEXTURE_2D,world[kind&&!forward?1-i:i].tex);
        }
        const center=kind===3?next.a+.418*(next.b-next.a):next.mobile?.5:.565;
        gl.uniform2f(origin,center,.5);
        const {x=0,y=0,watch=0,flinch=0,pulse=0,breath=0,drift=0}=next.sense||{};
        gl.uniform4f(observer,x,-y,watch,flinch);
        gl.uniform3f(rhythm,pulse,breath,drift);
        gl.uniform4f(phase,kind&&!forward?1-t:t,gl.drawingBufferHeight/gl.drawingBufferWidth,next.time,kind);
        gl.bindBuffer(gl.ARRAY_BUFFER,attr);
        gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.disableVertexAttribArray(0);
        gl.activeTexture(gl.TEXTURE0);
      }
    };
  }
  function pipeline(gl){
    const makers=[null,globalThis.PauseDormant,globalThis.PauseSensing,globalThis.PauseMembrane,
      globalThis.PauseAberration,globalThis.PauseLens,globalThis.PauseRebirth];
    const painters=new Map();
    const max=gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
    const reset=()=>{
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.activeTexture(gl.TEXTURE0);
      for(let i=0;i<max;i++)gl.disableVertexAttribArray(i);
      gl.colorMask(true,true,true,true);gl.depthMask(true);
      gl.clearDepth(1);gl.clearColor(0,0,0,1);
      gl.frontFace(gl.CCW);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);
      gl.disable(gl.SCISSOR_TEST);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    };
    const optics=compositor(gl);
    function prepare(scene){
      if(painters.has(scene)||gl.isContextLost())return;
      reset();
      painters.set(scene,makers[scene](gl));
    }
    function render(state){
      prepare(state.scene);
      reset();
      painters.get(state.scene)(state);
    }
    function draw(next,prior,f){
      if(prior){render(prior);optics.hold(0)}
      render(next);
      if(prior){optics.hold(1);optics.focus(f,next,prior)}
    }
    draw.prepare=prepare;
    return draw;
  }

  const scenes=["","Dormant","Sensing","Tension","Shedding","Deep dive","Rebirth"];
  const lengths=[0,5.2,5.6,4.7,3.13,10.07,6.9];
  const duration=lengths.reduce((a,b)=>a+b,0);
  // Seconds for an uninterrupted shot, seconds for direct selection,
  // and resistance to the pull. Reverse travel uses the same optics.
  const timing={
    12:[1.7,.94,.039],23:[1.34,.76,-.026],34:[1.21,.84,.055],
    45:[2.62,1.04,.018],56:[1.63,.91,-.034],36:[1.28,.76,.012]
  };
  const pairing=(a,b)=>Math.min(a,b)*10+Math.max(a,b);
  function director(onChange){
    let here={scene:1,age:0},prior=null,elapsed=0,life=0,tour=false,started=false;
    let exporting=false,span=1,rate=1,progress=1,resistance=0;
    function show(scene,{stay=0,count=0,instant=false,restart=false}={}){
      if(instant)prior=null;
      if(here.scene!==scene||restart){
        if(prior?.scene===scene&&!instant&&!restart){
          [here,prior]=[prior,here];
          elapsed=1-Math.min(1,elapsed/span);
        }else{
          if(!started||instant)prior=null;
          else if(!prior||elapsed>span*.5)prior=here;
          here={scene,age:0,count};
          elapsed=0;
        }
        if(prior){
          const [watch,select,drag]=timing[pairing(here.scene,prior.scene)]||[1.32,.8,.025];
          span=exporting?watch/Math.max(1,rate):tour?watch:select;
          resistance=drag;
          elapsed*=span;
        }
      }
      life=stay;
      onChange(scene,tour);
    }
    function action(scene,options){
      tour=exporting=false;rate=1;
      show(scene,options);
    }
    function sequence(enabled){
      tour=enabled;exporting=false;rate=1;
      show(enabled?1:3);
      if(enabled)here.age=0;
    }
    function record(progress,seconds){
      if(!exporting){
        tour=false;exporting=true;
        rate=1;
        show(seconds<13?5:1,{instant:true,restart:true});
      }
      if(seconds<13)return;
      const run=Math.max(1,Math.round(seconds/duration));
      rate=duration*run/seconds;
      const playhead=progress>=1?duration:((progress*run)%1)*duration;
      let end=0;
      for(let i=1;i<=6;i++){
        end+=lengths[i];
        if(playhead<end||i===6){
          if(i!==here.scene)show(i);
          const at=Math.max(0,playhead-end+lengths[i]);
          if(Math.abs(at-here.age)>.18)here.age=at;
          break;
        }
      }
    }
    function draw(s,dt,moving,paint){
      if(!moving){
        prior=null;
        if(tour||life)action(3,{instant:true});
      }
      if(moving){
        here.age+=dt*rate;
        if(prior){prior.age+=dt*rate;elapsed+=dt;if(elapsed>=span)prior=null}
        if(tour&&here.age>=lengths[here.scene]){
          if(here.scene===6)sequence(false);
          else {
            const carry=here.age-lengths[here.scene];
            show(here.scene+1);
            here.age=elapsed=carry;
          }
        }else if(life&&here.age>=life)action(3);
      }
      if(s.transition==="cut")prior=null;
      progress=prior?Math.min(1,elapsed/span):1;
      if(prior&&s.transition==="immersive"){
        // Brief resistance before separation, then a quicker release. Keep
        // time symmetric so turning back retraces the same camera path.
        progress-=resistance*Math.sin(2*Math.PI*progress);
      }
      const live=shot=>{
        const weight=shot===here?1-progress:progress;
        const peer=prior&&s.transition==="immersive"?(shot===here?prior:here).scene:0;
        const blend=peer?weight*weight*(3-2*weight):0;
        const frame={...s,...shot,depth:shot.scene===5?1:0,peer,approach:blend};
        if(shot.scene===3&&peer===4)frame.heal=.73*weight;
        if(shot.scene===4&&peer===3)frame.heal=.73*(1-weight);
        if(!moving){frame.age=shot.scene===4?1.68:shot.scene===6?4.35:1.2}
        if(s.progress<0&&shot.scene===5){
          frame.seconds=frame.age;
          frame.distance=Infinity;
          frame.wordJoin=frame.atRisk=false;
        }
        return frame;
      };
      paint(live(here),prior&&live(prior),progress);
      started=true;
    }
    return {action,sequence,draw,record,get touring(){return tour},get current(){return here.scene},
      get age(){return here.age},get progress(){return progress}};
  }
  globalThis.PauseScenes={program,pipeline,director,scenes,lengths,duration};
})();
