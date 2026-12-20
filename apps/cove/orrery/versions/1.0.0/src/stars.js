import * as T from './three.js'

// These are animated illustrations. Distances, colors and rates of change vary
// between the four stages so that structures can be inspected from all sides.
const TAU = Math.PI * 2
const {sin, cos, sqrt, pow} = Math
const v = (x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const scaleColor = (a,n)=>[a[0]*n,a[1]*n,a[2]*n]
const mixColor = (a,b,k)=>a.map((x,i)=>x*(1-k)+b[i]*k)
const blue=[.20,.56,1], mint=[.078,.91,1], lilac=[.60,.25,1], amber=[1,.46,.102], scarlet=[1,.12,.021]
const starBlue=[.47,.78,1.35], starGold=[1.18,.799,.296]
function stream(seed) {
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}

// Repeatable 3D noise for advected surfaces. Mip filtering keeps the fine
// structure stable on cards and at the limb of the sphere.
function turbulence(random){
  const data=new Uint8Array(64**3)
  for(let i=0;i<data.length;i++)data[i]=random()*256
  const texture=new T.Data3DTexture(data,64,64,64)
  texture.format=T.RedFormat
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.wrapS=texture.wrapT=texture.wrapR=T.RepeatWrapping
  texture.needsUpdate=true
  return texture
}
const flowGLSL=`
  uniform highp sampler3D noiseField;
  uniform float clock;
  float grain(vec3 p) {
    return texture(noiseField,p/64.).r-.5;
  }
  float fbm(vec3 p) {
    return grain(p)*.54+grain(2.16*p.yzx)*.29+grain(4.4*p.zxy)*.17+grain(8.69*p)*.10;
  }
`

// A single point draw call represents a cloud of optically thin gas. Radius
// is specified in world coordinates. A separate point style handles distant stars.
class Particles {
  xyz=[]; rgb=[]; radii=[]; phases=[]
  put(x,y,z,r,c,phase=0){
    this.xyz.push(x,y,z); this.rgb.push(...c)
    this.radii.push(r); this.phases.push(phase)
  }
  build(parent,uniforms,motion='',background=false) {
    const geometry=new T.BufferGeometry()
    for(const [name,values,n] of [['position',this.xyz,3],['radiance',this.rgb,3],
        ['radius',this.radii,1],['phase',this.phases,1]]){
      geometry.setAttribute(name,new T.Float32BufferAttribute(values,n))
    }
    const points=new T.Points(geometry,new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        attribute vec3 radiance;
        attribute float radius,phase;
        uniform float clock,pixels;
        varying vec3 color;
        varying float size;
        void main(){
          vec3 p=position;
          float gain=1.;
          ${motion}
          vec4 eye=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*eye;
          float d=${background?'radius*sqrt(pixels/900.)':'radius*pixels*projectionMatrix[1][1]/max(-eye.z,.01)'};
          size=clamp(d,1.25,200.);
          gl_PointSize=size;
          color=radiance*gain*min(1.,d*d/1.56);
        }
      `,
      fragmentShader:`
        varying vec3 color;
        varying float size;
        void main(){
          vec2 p=gl_PointCoord*2.-1.;
          float d=dot(p,p);
          if(d>1.)discard;
          float fall=exp(-d*5.8);
          ${background?`
            if(size>15.){
              float r=sqrt(d);
              float spike=min(abs(p.x+.17*p.y),abs(p.y-.17*p.x));
              fall=exp(-d*850.)+exp(-r*7.)*.41+exp(-spike*size*.6-r*3.7);
              fall*=1.-smoothstep(.74,1.,r);
            }
          `:''}
          gl_FragColor=vec4(color*fall,1.);
        }
      `
    }))
    points.frustumCulled=false
    parent.add(points)
  }
}

function cosmos({root,uniforms,rand}){

  const veil=new T.Mesh(new T.SphereGeometry(109,32,20),new T.ShaderMaterial({
    uniforms,depthWrite:false,side:T.BackSide,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:flowGLSL+`
      varying vec3 ray;
      void main(){
        vec3 a=normalize(ray);
        float m=fbm(a*5.8);
        float dust=fbm(a*18.+m);
        float arm=exp(-pow(abs(a.y+a.x*.31+a.z*.047+m*.105+dust*.044)*5.,2.));
        float clumps=max(.0,.11+.7*m+.62*dust+.16*grain(a*136.+dust*2.));
        vec3 haze=mix(vec3(.057,.103,.18),vec3(.297,.13,.062),smoothstep(-.11,.34,m));
        gl_FragColor=vec4(haze*arm*clumps+vec3(.002,.003,.007),1.);
      }
    `
  }))
  root.add(veil)
  const dust=new Particles()
  for(let i=0;i<49800;i++){
    const a=TAU*rand(), t=2*rand()-1, b=sqrt(1-t*t)
    const r=21+rand()*72, k=pow(rand(),8)
    const c=rand()<.27?[1,.71,.43]:[.67,.84,1]
    const spark=i%248===0
    dust.put(r*b*cos(a),r*t,r*b*sin(a),spark?22+rand()*75:1.8+4.25*k,
      scaleColor(c,spark?.78:.34+.91*k),rand()*TAU)
  }
  dust.build(root,uniforms,'gain=.92+.08*cos(phase+clock*.65);',true)
}

// Billboard at the source depth. The opaque photosphere occludes this glow
// during a transit, while plasma in front of the companion still contributes.
function bloom(parent,radius,tint,intensity=1) {
  const glow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{tint:{value:v(...tint)},radius:{value:radius},gain:{value:intensity}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float radius;
      varying vec2 q;
      void main() {
        q=position.xy*9.;
        vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
        eye.xy+=radius*q;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:`
      uniform vec3 tint;
      uniform float gain;
      varying vec2 q;
      void main() {
        float r=length(q),d=max(r-1.,0.);
        float fall=.56*exp(-d*19.)+.345*exp(-d*5.)+.166*exp(-d*1.45);
        gl_FragColor=vec4(tint*fall*gain*(1.-smoothstep(3.,4.5,r)),1.);
      }
    `
  }))
  glow.frustumCulled=false
  parent.add(glow)
  return glow
}

function photosphere(parent,uniforms,style,r) {
  const giant=style==='giant'
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:flowGLSL+`
      varying vec3 surface,world,n;
      void main(){
        surface=position;
        float body=1.;
        ${giant?'body+=.041*fbm(position*7.+clock*.064)+.015*fbm(position*22.);':''}
        vec4 p=modelMatrix*vec4(position*body,1.);
        world=p.xyz;
        n=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:flowGLSL+`
      varying vec3 surface,world,n;
      void main(){
        vec3 p=normalize(surface);
        float mu=max(0.,dot(normalize(n),normalize(cameraPosition-world)));
        float limb=1.-mu;
        float t=clock*.052;
        vec3 warp=vec3(fbm(p*5.+t),fbm(p.yzx*6.-t),fbm(p.zxy*6.+t));
        vec3 q=p+warp*.116;
        float grain1=fbm(q*69.+warp*1.9-t);
        float grain2=fbm(q*190.+grain1+2.*t);
        float turbulence=fbm(q*17.+grain1*.46+t);
        vec3 col;
        ${giant?`
          float boil=fbm(q*4.8+t+grain1*.21);
          float cell=1.-smoothstep(.012,.234,abs(turbulence+boil*.85+grain2*.27));
          float f=clamp(.28+boil*.80+turbulence*.61+grain1*.62+grain2*.39+.26*cell,0.,1.);
          col=mix(vec3(.31,.012,.007),vec3(1.03,.122,.019),smoothstep(.07,.58,f));
          col+=vec3(.493,.698,.36)*smoothstep(.47,.96,f);
          col*=.32+.66*mu;
          col+=vec3(1.12,.31,.044)*pow(limb,3.2);
        `:`
          float k=.55+turbulence*.48+grain1*.60+grain2*.28+warp.z*.24;
          col=${style==='gold'?'mix(vec3(.70,.14,.026),vec3(1.54,1.14,.61),k)':'mix(vec3(.081,.24,.81),vec3(1.10,1.45,1.59),k)'};
          col*=.40+.68*mu;
          col+=vec3(.44,.66,.87)*pow(limb,5.);
        `}
        gl_FragColor=vec4(col,1.);
      }
    `
  })
  const mesh=new T.Mesh(new T.SphereGeometry(1,giant?192:112,giant?112:72),material)
  mesh.scale.setScalar(r)
  parent.add(mesh)
  return mesh
}

function prominences({rand,uniforms},parent,radius,count,color){
  const loops=new Particles()
  for(let i=0;i<count;i++){
    const lat=Math.acos(2*rand()-1),lon=rand()*TAU
    const axis=v(sin(lat)*cos(lon),sin(lat)*sin(lon),cos(lat))
    const side=v(-sin(lon),cos(lon),0).applyAxisAngle(axis,rand()*TAU)
    const perp=v().crossVectors(axis,side)
    const lift=.028+pow(rand(),5)*.38,span=.035+lift*rand()*.91
    const phase=rand()*TAU
    for(let j=0;j<115;j++){
      const a=TAU*.5*rand(), b=lift*(.72+.34*rand())
      const u=sin(a),w=cos(a)
      const pt=axis.clone().multiplyScalar(.989+u*b).addScaledVector(side,span*w+b*u*.35)
        .addScaledVector(perp,.014*sin(a*6+phase)+.009*(rand()-.5))
      const tint=scaleColor(color,.11+.275*rand()*u)
      loops.put(pt.x*radius,pt.y*radius,pt.z*radius,radius*(.005+rand()*.022),tint,phase)
    }
  }
  loops.build(parent,uniforms,`p*=1.+.008*sin(clock*.57+phase);gain=.71+.29*sin(clock*.79+phase);`)
}

function binary(ctx) {
  const {root,rand,uniforms}=ctx
  const orbit=new T.Group(), gold=new T.Group(), ice=new T.Group()
  root.add(orbit);orbit.add(gold,ice)
  gold.position.x=-2.00; ice.position.x=1.56
  const hot=photosphere(ice,uniforms,'blue',.89)
  const warm=photosphere(gold,uniforms,'gold',1.13)
  bloom(ice,.9,starBlue,.93)
  bloom(gold,1.14,starGold,.92)
  prominences(ctx,gold,1.13,120,amber)
  prominences(ctx,ice,.89,82,blue)
  const disc=new Particles()
  for(let i=0;i<35500;i++){
    const f=rand(),r=.91+f*.84
    const a=TAU*rand()
    const gain=(1-f)**1.4*(.52+.29*cos(a*3+f*8)+.17*sin(a*7-f*15))
    disc.put(r*cos(a),(rand()+rand()-1)*.092,r*sin(a),.015+rand()*.049,
      scaleColor(mixColor(mint,lilac,f),gain*.102),r)
  }
  disc.build(ice,uniforms,`
      float a=clock*.83/pow(phase,1.5);
      p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
      p.y+=.025*sin(3.*a+p.x*3.);
  `)
  // Gas threads pass through a narrow neck, curve around the accretor,
  // then settle into the luminous disk. Their path is in the rotating frame.
  const gas=new Particles()
  for(let i=0;i<22400;i++) {
    const a=TAU*rand(), spread=pow(rand(),1.4)
    gas.put(cos(a)*spread,sin(a)*spread,rand(),.016+pow(rand(),3)*.067,
        scaleColor(starGold,.012+.021*rand()),rand())
  }
  gas.build(orbit,uniforms,`
    float t=fract(phase+clock*(.177+.044*p.z));
    float u=smoothstep(.0,.55,t);
    float w=.047+.194*pow(1.-u,5.)+.122*t*t;
    float r=1.08+.28*(1.-t);
    float a=-.93+t*3.74;
    vec3 start=vec3(-1.04+t*2.37,0.,.76*u);
    vec3 finish=vec3(1.56-r*cos(a),.046*sin(4.*a),r*sin(a));
    p=mix(start,finish,smoothstep(.12,.66,t))
      + vec3(p.y*w*sin(a),p.x*w,p.y*w*cos(a));
    gain=(.73+.35*cos(t*8.))*(1.-smoothstep(.75,1.,t));
  `)
  return time=>{
    orbit.rotation.set(0,.20944*time,.275,'ZYX')
    warm.rotation.y=time*.042; hot.rotation.y=time*.095
  }
}

function giant(ctx) {
  const {root,uniforms,rand}=ctx
  const star=new T.Group()
  root.add(star)
  photosphere(star,uniforms,'giant',2.03)
  bloom(star,2.04,[1,.104,.019],.89)
  prominences(ctx,star,2.03,610,[.81,.192,.015])
  const wind=new Particles()
  for(let i=0;i<37600;i++){
    const theta=rand()*TAU, t=rand()*2-1, r=sqrt(1-t*t)
    const k=(.6+.4*cos(theta*13.+t*21))**1.7
    const gain=(.035+.14*k)*(.22+rand())
    wind.put(r*cos(theta),r*sin(theta),t,.011+rand()*.047,scaleColor(amber,gain),rand())
  }
  wind.build(star,uniforms,`
    float t=fract(clock*.081+phase);
    gain=pow(1.-t,4.);
    p*=1.967+t*(1.7+.45*sin(14.*p.x+11.*p.z));
  `)
  // Translucent shells of previously ejected material.
  const envelope=new T.Group()
  root.add(envelope)
  for(let i=0;i<3;i++){
    const geo=new T.SphereGeometry(1,96,64)
    const mat=new T.ShaderMaterial({
      uniforms:{...uniforms,offset:{value:i}},transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,side:T.FrontSide,
      vertexShader:flowGLSL+`
        varying vec3 n,p;
        uniform float offset;
        void main(){
          n=position;
          float d=1.+fbm(n*3.+offset)*.116;
          vec4 q=modelMatrix*vec4(d*n,1.);
          p=q.xyz;
          gl_Position=projectionMatrix*viewMatrix*q;
        }
      `,
      fragmentShader:flowGLSL+`
        uniform float offset;
        varying vec3 n,p;
        void main(){
          float edge=abs(dot(normalize(cameraPosition-p),normalize(n)));
          float streak=fbm(n*7.+offset*.1+fbm(n*3.));
          vec3 tint=mix(vec3(1.,.27,.05),vec3(.71,.14,.37),offset*.46);
          float gain=smoothstep(.0,.082,edge)*exp(-edge*5.)*(.16+.51*streak)*(1.-.17*offset);
          gl_FragColor=vec4(tint*gain,1.);
        }
      `
    })
    const shell=new T.Mesh(geo,mat)
    shell.scale.setScalar(2.67+i*.63)
    envelope.add(shell)
  }
  return time=>{
    star.rotation.y=.052*time
    envelope.scale.setScalar(1+.025*sin(.14*time))
  }
}

function nova({root,uniforms,rand}){
  const ejecta = new T.Group()
  root.add(ejecta)
  bloom(root,.018,[.81,1.,1.4],1.4)
  const filaments=new Particles()
  // Each knot of debris is a bundle of threads swept over the shock front.
  // The strands share a large-scale velocity field, with smaller eddies layered in.
  for(let i=0;i<245;i++) {
    const lon=TAU*rand(), h=2*rand()-1,s=sqrt(1-h*h)
    const anchor=v(s*cos(lon),s*sin(lon),h)
    const u=v(-sin(lon),cos(lon),0).applyAxisAngle(anchor,rand()*TAU)
    const w=v().crossVectors(anchor,u)
    const layer=i%4
    const dist=[.82,.73,1.,1.19][layer]*(.908+.181*rand())
    const color=[starGold,scarlet,[.94,.261,.103],blue][layer]
    const intensity=[.105,.145,.26,.14][layer]*(.14+rand())
    const length=.035+rand()*.24, theta=rand()*TAU
    const span=.035+.18*rand()
    for(let j=0;j<6;j++){
      const a=rand()*TAU,k=(rand()-.5)*span
      for(let l=0;l<82;l++){
        const t=2*(l+rand())/82-1
        const f=t*length
        const turbulence=.077*sin(f*27+theta)+.036*cos(f*114+a)+.009*sin(272*f+theta)
        const g=k+cos(t*3.6+theta)*span*.37+(.5-rand())*.018+turbulence*.38
        const dir=anchor.clone().addScaledVector(u,f).addScaledVector(w,g).normalize()
        const r=2.24*dist*(1+.066*sin(dir.y*8.-dir.x*3.)+.052*cos(dir.x*11.+dir.z*4.)+
          .063*turbulence+(.5-rand())*.028)
        const brightness=intensity*pow(1-t*t,.8)*(.45+rand()**2)
        const diffuse=rand()<.15
        filaments.put(dir.x*r*1.12,dir.y*r*.91,dir.z*r,
          diffuse?.095+.11*rand():.009+.046*rand(),
          scaleColor(color,brightness*(diffuse?.094:1)),dist)
      }
    }
  }
  filaments.build(ejecta,uniforms,`
    p*=1.-.043*phase*exp(-clock*.158);
  `)
  for(let i=0;i<4;i++){
    const shell=new T.Mesh(new T.SphereGeometry(1,208,128),new T.ShaderMaterial({
      uniforms:{...uniforms,layer:{value:i}},side:T.DoubleSide,forceSinglePass:true,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:flowGLSL+`
        uniform float layer;
        varying vec3 d,eyeDir;
        void main(){
          d=position;
          float r=1.+.31*fbm(position*4.+layer*4.)+.084*fbm(position*12.)+.047*cos(position.y*8.);
          vec4 world=modelMatrix*vec4(position*r,1.);
          eyeDir=cameraPosition-world.xyz;
          gl_Position=projectionMatrix*viewMatrix*world;
        }
      `,
      fragmentShader:flowGLSL+`
        uniform float layer;
        varying vec3 d,eyeDir;
        void main(){
          vec3 n=normalize(d);
          float mu=abs(dot(n,normalize(eyeDir)));
          vec3 q=n*6.+layer*3.;
          q+=vec3(fbm(q),fbm(q.yzx),fbm(q.zxy))*1.75;
          float broad=fbm(q*.5);
          float fine=fbm(q*6.);
          float fold=fbm(q*1.6+fine*.391)+.109*fine;
          float f=abs(fold);
          float web=.12*exp(-f*7.)+.71*exp(-f*35.)+.026;
          float limb=pow(1.-mu,2.);
          float dust=max(.0,.62+4.8*broad);
          float power=(.555+limb*1.29)*dust*(.65+1.42*fine);
          vec3 c=layer<.5?vec3(.05,.85,.97):layer<1.5?vec3(.27,.42,1.):
              layer<2.5?mix(vec3(1.,.13,.06),vec3(.89,.48,.26),smoothstep(.0,.22,broad)):vec3(.12,.34,1.);
          gl_FragColor=vec4(c*power*web*(layer>2.5?.59:1.),1.);
        }
      `
    }))
    const r=[1.35,1.94,2.17,2.50][i]
    shell.scale.set(r*1.12,r*.905,r)
    ejecta.add(shell)
  }
  return time=>{
    const expansion=Math.exp(-.067*Math.max(0,time))
    ejecta.rotation.set(.1,.022*time,.22)
    ejecta.scale.setScalar(.939+.135*(1.-expansion))
  }
}

function pulsar(ctx){
  const {root,rand,uniforms}=ctx
  const spin=new T.Group(),axis=new T.Group(),dipole=new T.Group()
  root.add(spin); spin.add(axis); axis.add(dipole)
  spin.rotation.set(.16,0,-.38)
  dipole.rotation.z=-.26
  const core=photosphere(axis,uniforms,'blue',.381)
  bloom(axis,.386,[.46,.85,1.4],1.4)
  bloom(axis,.63,[.016,.25,.86],.54)
  const arcs=new Particles()
  for(let k=0;k<87;k++){
    const a=k*2.39996, field=.73+2.05*rand()
    const c=mixColor(lilac,blue,.5+.5*cos(3.2*a))
    const weight=.116+.176*pow(rand(),3)
    for(let j=0;j<880;j++){
      const t=(j+.44+.12*rand())*Math.PI/880
      const r=field*sin(t)**2
      if(r<.36)continue
      const phi=a+sin(t*2)*.105
      const f=r*sin(t)
      const haze=j%4===0
      arcs.put(f*cos(phi),r*cos(t)*1.28,f*sin(phi),
        haze?.1:.04+rand()*.016,
        scaleColor(c,weight*(haze?.053:1.)*(.46+r*.14)),t+field)
    }
  }
  arcs.build(dipole,uniforms,'gain=.67+.33*sin(clock*1.58-phase*6.);')
  const jets=new Particles()
  for(let side of [1,-1])for(let i=0;i<20300;i++){
    const a=rand()*TAU, r=pow(rand(),1.65)
    const fuzzy=i%3===0
    const c=mixColor([.43,1.1,1.32],[.21,.22,1],sqrt(r))
    jets.put(r*cos(a),side,r*sin(a),fuzzy?.20+rand()*.088:.017+.07*rand(),
      scaleColor(c,(fuzzy?.018:.143)*(.24+rand())),rand())
  }
  jets.build(dipole,uniforms,`
    float t=fract(clock*.189+phase);
    float r=length(p.xz);
    float wave=sin(24.*t-clock*1.6);
    float side=p.y;
    p.y=side*(.317+t*5.7);
    p.xz*=.088+.748*t+.037*wave*t;
    p.xz+=vec2(sin(12.*t-clock),cos(12.*t-clock))*side*.147*t;
    gain=(.48+.52*smoothstep(-1.,1.,wave))*(1.-smoothstep(.24,1.,t))*(1.-r*.52);
  `)
  const ring=new Particles()
  for(let i=0;i<35000;i++){
    const a=TAU*rand(), k=rand(), r=1.07+2.28*k
    const lane=sin(28*k+4*a+sin(2*a+5.*k))*.5+.5
    const intensity=(.017+.16*lane**3)*(1-k)**1.2
    const c=mixColor([.91,.436,.19],[.61,.112,.47],k**.73)
    ring.put(r*cos(a),(.09+.29*k)*(.5-rand()),r*sin(a),.012+.086*rand(),
      scaleColor(c,intensity),k)
  }
  ring.build(spin,uniforms,`
    float a=clock*.42/(.7+phase);
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    p.y+=.075*sin(p.x*2.)*phase;
  `)
  return time=>{
    axis.rotation.y=.477*time
    core.rotation.y=.91*time
  }
}

const stages={binary,giant,nova,pulsar}
export function stars(scene,camera,id){
  const root=new T.Group()
  root.name=id
  scene.add(root)
  const rand=stream(21974)
  const noise=turbulence(rand)
  const uniforms={clock:{value:0},noiseField:{value:noise},pixels:{value:900}}
  const context={root,rand,uniforms}
  cosmos(context)
  const animate=stages[id](context)
  const resolution=new T.Vector2()
  const sizing=renderer=>{uniforms.pixels.value=renderer.getDrawingBufferSize(resolution).y}
  root.traverse(child=>{if(child.isPoints)child.onBeforeRender=sizing})
  return {
    update({time=0,zoom=1,yaw=0,pitch=0,aspect=1}){
      const angle=T.MathUtils.clamp(pitch+(id==='binary'?.304:.081),-1.49,1.49)
      const k=T.MathUtils.clamp(zoom,.6,3.3)
      const d=10/Math.pow(k,.35)
      const width=id==='binary'?7.24:id==='giant'?5.25:6.49
      const frame=Math.max(id==='binary'?5.6:6.27,width/aspect)
      camera.aspect=aspect
      camera.position.set(d*cos(angle)*sin(yaw),d*sin(angle),d*cos(angle)*cos(yaw))
      camera.fov=Math.atan(frame/(2*d*k))*360/Math.PI
      camera.near=.03;camera.far=150
      camera.lookAt(0,0,0)
      camera.updateProjectionMatrix()
      uniforms.clock.value=time
      animate(time)
    },
    dispose(){
      scene.remove(root)
      root.traverse(child=>{
        child.geometry?.dispose()
        child.material?.dispose()
      })
      root.clear()
      noise.dispose()
    }
  }
}
