import * as T from './three.js'
import {volume} from './m16-data.js'
import {smooth} from './ring-path.js'

// The four watertight STScI solids are stored as a signed distance volume.
// Interpolating this field lets rays graze (and enter) a soft, eroded skin.
function cloudTexture(data,x,y,z,repeat=false){
  const t=new T.Data3DTexture(data,x,y,z)
  t.format=T.RedFormat
  t.magFilter=t.minFilter=T.LinearFilter
  if(repeat)t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping
  t.needsUpdate=true
  return t
}
function pillarsField(){
  const rows=atob(volume)
  const d=new Uint8Array(144*240*288).fill(255)
  for(let i=0,row=0;i<rows.length;row+=144){
    const x=rows.charCodeAt(i++)
    if(x===255)continue
    const end=rows.charCodeAt(i++)
    for(let j=x;j<end;j++)d[row+j]=rows.charCodeAt(i++)
  }
  return cloudTexture(d,144,240,288)
}
const value=value=>({value})
const vec=(...p)=>new T.Vector3(...p)
const vertexShader=`
  varying vec2 screen;
  void main(){screen=position.xy;gl_Position=vec4(screen,0.,1.);}
`
const projection=`
  uniform vec3 eye, forward, right, up;
  uniform float lens, ratio, reveal, band;
`
const fragmentShader=projection+`
  precision highp sampler3D;
  uniform sampler3D shape, dust;
  uniform sampler2D nearIR, visibleLight;
  varying vec2 screen;
  float n(vec3 p){return textureLod(dust,p*(1./64.),0.).r-.5;}
  float cloud(vec3 p){
    float a=n(p);
    a+=.53*n(p*2.13+11.1);
    a+=.28*n(p*4.86);
    a+=.15*n(p*10.2);
    a+=.085*n(p*22.1);
    return a;
  }
  float field(vec3 p){
    return (textureLod(shape,(p+vec3(24.,30.,31.))/vec3(48.,80.,96.),0.).r-.5)*7.;
  }
  // Undo a perspective correction that aligns all four tips with the
  // reference images at the entry point. Preserve their relative depths.
  vec3 local(vec3 p){
    return vec3(p.xy/(1.-p.z/105.)+vec2(.84,22.52),p.z/.66+12.);
  }
  vec3 background(vec3 dir){
    vec3 p=dir*3.4+eye*.011;
    float x=cloud(p*.9);
    float swirl=cloud(2.14*p+vec3(x*.97,0.,x*.21));
    float mist=cloud(5.12*p+vec3(swirl,x,.0)*.85);
    float dustLane=clamp(.41+swirl*.6+x*.8+mist*.28,0.,1.);
    vec3 bg=mix(vec3(.031,.023,.091),vec3(.005,.047,.075),band);
    vec3 teal=mix(vec3(.19,.38,.64),vec3(.032,.44,.51),band);
    vec3 rose=mix(vec3(.44,.117,.23),vec3(.42,.131,.061),band);
    bg+=mix(teal,rose,smoothstep(.08,.69,x-.36*dir.y))*(.035+1.09*dustLane*dustLane);
    bg+=vec3(.21,.185,.23)*pow(max(0.,mist+.26),3.)*dustLane;
    return bg;
  }
  void main(){
    vec3 rd=normalize(forward+lens*(right*screen.x*ratio+up*screen.y));
    vec3 bg=background(rd);
    vec3 a=(vec3(-31.,-68.,-28.)-eye)/rd;
    vec3 b=(vec3(27.,32.,35.)-eye)/rd;
    vec3 lo=min(a,b),hi=max(a,b);
    float t=max(0.,max(lo.x,max(lo.y,lo.z)));
    float farT=min(hi.x,min(hi.y,hi.z));
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    t+=jitter*.167;
    float transmission=1.;
    vec3 color=vec3(0.);
    vec3 light=vec3(-.39,.89,.215);
    for(int i=0;i<84;i++){
      if(t>farT||transmission<.012)break;
      vec3 w=eye+rd*t;
      vec3 p=local(w);
      float d=field(p);
      if(d>1.52){t+=max(.26,(d-.9)*.58);continue;}
      vec3 stretch=p*vec3(1.,.76,.93);
      float f=cloud(stretch*2.3);
      float smoke=cloud(stretch*.56+f*.54);
      float sdf=d+f*.82+smoke*.82;
      float stride=mix(.132,.37,smoothstep(.1,1.03,sdf));
      float density=1.-smoothstep(-.57,.61,sdf);
      float bloom=.082*exp(-abs(sdf-.2)*2.78);
      float corona=exp(-abs(.65-sdf)*3.6)*smoothstep(.05,.73,sdf);
      float opacity=(1.-exp(-stride*(density*2.36+bloom)))*smoothstep(-19.,5.,p.y);
      if(opacity>.001){
        float face=clamp((field(p+light*.84)-d)*1.075-.22*f,0.,1.);
        float lightPath=clamp((field(p+light*2.4)-d)*.43+.21*smoke,0.,1.);
        float sun=face*(.13+lightPath*.94);
        color+=transmission*stride*corona*mix(vec3(.045,.073,.17),vec3(.053,.228,.313),band)*(.36+sun*1.43+smoke);
        vec2 atlas=(vec2(429.,293.)+p.xy*11.9+vec2(f,smoke)*2.8)/vec2(900.,870.);
        vec3 plate=mix(textureLod(visibleLight,atlas,.5).rgb,textureLod(nearIR,atlas,.5).rgb,band);
        vec3 earth=mix(vec3(.17,.052,.102),vec3(.204,.035,.013),band);
        vec3 lit=mix(vec3(1.,.46,.36),vec3(1.,.497,.139),band);
        float streaks=cloud(stretch*vec3(14.,8.,14.)+2.45*f);
        float detail=clamp(.33+.75*f+smoke*.54+streaks*.79,0.,1.);
        vec3 albedo=earth*(.21+detail*.87)+plate*plate*vec3(.84,.69,.59);
        albedo*=.62+.64*smoke+.51*f+.59*streaks;
        float rim=smoothstep(-.44,.65,sdf);
        vec3 emission=lit*(sun*(.106+rim*1.71)+rim*.107)*(.67+detail*.83);
        emission+=vec3(.57,.83,1.)*(rim*rim*.27+sun*sun*.55)*(.41+.6*detail);
        vec3 rgb=albedo+emission*(1.+.79*streaks);
        color+=transmission*opacity*rgb;
        transmission*=1.-opacity;
      }
      t+=stride;
    }
    color+=bg*transmission;
    color=pow(max(vec3(0.),color),vec3(1.09,1.1,1.04));
    color=mix(color,vec3(.74)+.26*(1.-exp(-max(vec3(0.),color-.74)*3.8)),step(vec3(.74),color));
    gl_FragColor=vec4(color,reveal);
  }
`

// Place unresolved stars in the cavity, on the near side and beyond the
// clouds. Their parallax gives the eye a scale reference during the turn.
function sparkles(uniforms,random){
  const xyz=[],powers=[]
  function add(x,y,z,size,strength,warm){
    xyz.push(x,y,z)
    powers.push(size,strength,warm)
  }
  for(let i=0;i<57200;i++){
    const theta=random()*Math.PI*2,h=random()*2-1
    const r=14+random()*198,s=Math.sqrt(1-h*h)*r
    const size=random()**9
    add(s*Math.cos(theta),h*r,s*Math.sin(theta),.8+2.85*size,.135+size*.62,random())
  }
  for(let i=0;i<157;i++){
    add((random()-.5)*122,(random()-.5)*81,(random()-.5)*159,
      14+random()**3*127,.24+random()*.52,random())
  }
  for(const p of [[17,14,25,170,1.49,.06],[-12,10,22,98,1.18,.94],[-5,-4,-2,160,1.28,.98],
    [1,8,-12,93,1.56,.12],[15,5,-3,171,1.15,.03],[-12,17,9,76,1.27,.15]])add(...p)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('power',new T.Float32BufferAttribute(powers,3))
  const points=new T.Points(geo,new T.ShaderMaterial({
    uniforms,vertexShader:projection+`
      attribute vec3 power;
      varying vec3 tint;
      varying float size;
      void main(){
        vec3 v=position-eye;
        float z=dot(v,forward);
        gl_Position=vec4(dot(v,right)/ratio,dot(v,up),0.,z*lens);
        float k=sqrt(22./max(1.,z*lens));
        float gain=mix(.5,1.,band)*reveal*smoothstep(.6,5.,z);
        tint=mix(vec3(.62,.86,1.34),vec3(1.4,.88,.49),step(.68,power.z))*power.y*gain;
        size=clamp(power.x*k,1.,212.);
        gl_PointSize=size;
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float size;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r=length(p);
        if(r>1.)discard;
        float ray=min(abs(p.x),abs(.5*abs(p.x)-.866025*abs(p.y)));
        float beams=.48*exp(-ray*size*.71-r*3.76);
        float glow=2.6*exp(-r*r*1108.)+.43*exp(-r*11.)+.061*exp(-r*3.)+beams;
        float sizeMix=smoothstep(9.,17.,size);
        gl_FragColor=vec4(tint*mix(exp(-r*r*4.5),glow,sizeMix)*(1.-smoothstep(.77,1.,r)),1.);
      }`,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false
  }))
  points.renderOrder=16
  points.frustumCulled=false
  return points
}

export function crossing(scene,textures,band){
  let seed=3
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const shape=pillarsField()
  const dust=cloudTexture(Uint8Array.from({length:64**3},()=>random()*256),64,64,64,true)
  const eye=vec(),forward=vec(),right=vec(),up=vec()
  const u={eye:value(eye),forward:value(forward),right:value(right),up:value(up),
    lens:value(0),ratio:value(1),reveal:value(0),band,shape:value(shape),dust:value(dust),
    nearIR:value(textures[0]),visibleLight:value(textures[1])}
  const volume=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms:u,transparent:true,depthWrite:false,depthTest:false
  }))
  volume.frustumCulled=false
  volume.renderOrder=14
  const stars=sparkles(u,random)
  scene.add(volume,stars)
  const path=points=>new T.CatmullRomCurve3(points.map(p=>vec(...p)),false,'catmullrom',.39)
  const location=path([[0,0,105],[1.4,1.1,80],[4,2,50],[4,1,28],[.4,4,14],
    [-.42,7,7],[-5,12.1,1],[-16,14.5,-1.5],[-33,12,-3],[-52,8,-4],[-69,5,1]])
  const target=path([[0,0,0],[.7,.5,0],[1.6,.2,0],[2,.5,-3],[2,3,-1],
    [-.7,10,-5],[-6.3,16,-11],[-6,14,-10],[-3,8,-3],[0,4,1],[0,1,2]])
  const center=vec(),offset=vec(),vertical=vec(0,1,0)
  return {
    update(t,aspect,scale,yaw,pitch){
      u.reveal.value=smooth(.002,.135,t)
      volume.visible=stars.visible=t>0
      if(!volume.visible)return
      location.getPoint(t,eye)
      target.getPoint(t,center)
      const turn=smooth(0,.27,t)
      offset.subVectors(eye,center)
      offset.applyAxisAngle(vertical,yaw*(.39+turn*.89))
      right.crossVectors(vertical,offset).normalize()
      offset.applyAxisAngle(right,-pitch*(.4+turn*.47))
      eye.addVectors(center,offset)
      forward.copy(offset).normalize().negate()
      right.crossVectors(forward,vertical).normalize().applyAxisAngle(forward,.378*(1-turn)+.104*Math.sin(t*9.6))
      up.crossVectors(right,forward)
      u.lens.value=(.219+.285*smooth(.035,.395,t)+.185*smooth(.36,.57,t)-.295*smooth(.64,.99,t))*Math.max(1,.96/aspect)/scale
      u.ratio.value=aspect
    },
    dispose(){
      scene.remove(volume,stars)
      for(const item of [volume,stars]){item.geometry.dispose();item.material.dispose()}
      shape.dispose()
      dust.dispose()
    }
  }
}
