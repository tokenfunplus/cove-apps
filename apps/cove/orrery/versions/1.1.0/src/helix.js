import * as T from './three.js'
import { seeded } from './solar.js'
import { helixField, helixVolume } from './helix-data.js'

// Each atlas tile holds one XY slice of a 192³ emission field in the O'Dell
// two-axis model. One world unit is the radius of the inner disk. The original
// optical image also supplies fine detail near the terrestrial line of sight.
function emission() {
  const size=192
  const texture = new T.Data3DTexture(null,1,1,1)
  texture.minFilter=texture.magFilter=T.LinearFilter
  new T.ImageLoader().load(helixVolume,image=>{
    const canvas=document.createElement('canvas')
    canvas.width=image.width
    canvas.height=image.height
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0)
    const pixels=ctx.getImageData(0,0,image.width,image.height).data
    const voxels=new Uint8Array(4*size**3)
    for(let z=0;z<size;z++)for(let y=0;y<size;y++){
      const src=4*((Math.floor(z/16)*size+y)*image.width+(z%16)*size)
      voxels.set(pixels.subarray(src,src+4*size),4*(z*size+y)*size)
    }
    canvas.width=canvas.height=1
    texture.image={data:voxels,width:size,height:size,depth:size}
    texture.needsUpdate=true
  })
  return texture
}

const fragment=`
varying vec3 location;
uniform highp sampler3D cloud;
uniform sampler2D field;
uniform highp sampler3D grain;
uniform float detail;

float noise(vec3 p) {
  return textureLod(grain,p,0.).r;
}

void main(){
  vec3 ray=normalize(location-cameraPosition);
  float along=dot(-cameraPosition,ray);
  vec3 nearPoint=cameraPosition+ray*along;
  float radius=length(nearPoint);
  float clipDistance=sqrt(max(0.,7.95-radius*radius));
  float start=max(0.,along-clipDistance);
  float finish=along+clipDistance;
  vec3 light=vec3(0.);
  if(finish>start){
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float dt=(finish-start)/51.;
    vec3 p=cameraPosition+ray*(start+dt*(.245+.51*jitter));
    for(int i=0;i<51;i++){
      vec3 gas=textureLod(cloud,p/5.76+.5,0.).rgb;
      float r=max(.3,length(p));
      float v=noise(p*.55);
      float sparks=noise(p.zyx*(.37/r+.22));
      float turb=max(.05,.42*v+.78*sparks+.4);
      light+=gas*gas*(turb*turb);
      p+=ray*dt;
    }
    light*=4.05*dt;
    // Correct fine structure using the original H-alpha / [O III] composite.
    vec2 st=.5+nearPoint.xy*.163;
    vec3 photo=texture2D(field,st).rgb;
    vec3 opt=pow(photo,vec3(1.6,1.85,1.54))*vec3(1.32,1.0,1.02);
    opt.g+=.15*opt.b;
    vec3 view=vec3(1.)-exp(-1.02*pow(light*vec3(.95,1.03,1.22),vec3(1.42)));
    light=mix(view,opt,detail*.795);
    light*=1.-smoothstep(2.14,2.76,radius);
  }
  // A diffraction pattern centered on the projected white dwarf.
  if(along>0.){
    vec2 s=(viewMatrix*vec4(nearPoint,0.)).xy;
    float d=radius/(.28+min(1.,along*.22));
    vec2 p=abs(s)/(.28+min(1.,along*.22));
    float axis=min(abs(p.x),abs(p.x*.5-p.y*.866));
    float spike=exp(-axis*min(535.,.9/max(fwidth(d),.0001))-d*7.4);
    light*=1.-.65*exp(-d*6.);
    light+=vec3(.46,.77,1.27)*(.54*exp(-d*16.)+.18*exp(-d*2.)
        +2.15*exp(-d*d*2770.)+.64*spike);
  }
  gl_FragColor=vec4(light+vec3(.004,.007,.019),1.);
}
`

function background(){
  const rand=seeded(731)
  const geo=new T.BufferGeometry()
  const positions=[],tint=[],size=[]
  for(let i=0;i<62000;i++){
    const a=rand()*2*Math.PI,y=rand()*2-1,w=Math.sqrt(1-y*y)
    const dist=i<400?1.1+rand()*8:14+rand()*38
    positions.push(w*Math.cos(a)*dist,y*dist,w*Math.sin(a)*dist)
    const u=rand()**7, power=.15+.73*u
    const rgb=rand()<.4?[1.24,.83,.71]:[.74,.89,1.19]
    tint.push(...rgb.map(c=>c*power))
    size.push(rand()<.003?54+rand()*96:1.38+3.38*u)
  }
  for(const [attr,v,n] of [['position',positions,3],['tone',tint,3],['size',size,1]]){
    geo.setAttribute(attr,new T.Float32BufferAttribute(v,n))
  }
  return new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float size;
      attribute vec3 tone;
      varying vec3 tint;
      varying float extent;
      void main(){
        vec4 point=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*point;
        extent=size*clamp(.77+.56/max(-point.z,.2),.85,2.25);
        gl_PointSize=extent;
        tint=tone*smoothstep(.05,.38,-point.z);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float extent;
      void main(){
        vec2 p=abs(2.*gl_PointCoord-1.);
        float r=length(p);
        if(r>1.) discard;
        float intensity=exp(-5.*r*r);
        if(extent>29.){
          float spoke=min(p.x,abs(.5*p.x-.866025*p.y));
          intensity=(2.*exp(-r*r*850.)+exp(-r*8.)+.63*exp(-spoke*extent*.7-r*3.6))*(1.-smoothstep(.73,1.,r));
        }
        gl_FragColor=vec4(tint*intensity,1.);
      }`
  }))
}

// Dense cometary heads intercept the starlight. Build the bright cusp on the
// inward side and stream an optically darker tail along the local radius.
function knots(){
  const geo=new T.InstancedBufferGeometry()
  const rand=seeded(3037293)
  const centres=[],shapes=[]
  const count=5100
  for(let i=0;i<count;i++){
    const outer=i<count*.17
    const pa=(outer?168:303)*Math.PI/180,tilt=(outer?53:23)*Math.PI/180
    const angle=rand()*Math.PI*2
    const r=(outer?1.27:.679)+(rand()+rand()-.4)*.179
    const depth=(rand()+rand()+rand()-1.5)*.35
    const x=r*Math.cos(angle)
    const y=r*Math.sin(angle)*Math.cos(tilt)-depth*Math.sin(tilt)
    const z=r*Math.sin(angle)*Math.sin(tilt)+depth*Math.cos(tilt)
    centres.push(x*Math.cos(pa)-y*Math.sin(pa),x*Math.sin(pa)+y*Math.cos(pa),z)
    const width=.00143+.00491*rand()**4
    shapes.push(width,width*(6+rand()*18),rand()*6.28,outer?1:rand()*.76)
  }
  geo.setIndex([0,1,2,2,3,0])
  geo.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3))
  geo.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(centres),3))
  geo.setAttribute('shape',new T.InstancedBufferAttribute(new Float32Array(shapes),4))
  geo.instanceCount=count
  const knots=new T.Mesh(geo,new T.ShaderMaterial({
    vertexShader:`
      attribute vec3 origin;
      attribute vec4 shape;
      varying vec4 plume;
      varying vec2 flow;
      void main(){
        vec3 dir=normalize(origin);
        vec3 radial=cross(normalize(cameraPosition-origin),dir);
        float axis=length(radial);
        float width=shape.x,tail=shape.y;
        float reach=mix(-width*1.8,tail,position.x);
        vec3 tip=origin+dir*reach+radial*(width*position.y*2.3/max(.035,axis));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(tip,1.);
        plume=vec4(shape.z,shape.w,position.x,smoothstep(.1,.58,axis)
          *smoothstep(.055,.39,gl_Position.w)*mix(.61,.17,smoothstep(1.,6.,gl_Position.w)));
        flow=vec2(reach/width,position.y*2.3);
      }`,
    fragmentShader:`
      varying vec4 plume;
      varying vec2 flow;
      void main(){
        float t=plume.z;
        float y=abs(flow.y+t*(sin(plume.x+flow.x*.47)*.32+sin(flow.x*.12+plume.x)*.53));
        float z=min(flow.x,0.);
        float rim=length(vec2(z,y))-.91;
        float shell=exp(-abs(rim)*3.2)*exp(-t*4.1);
        float deep=(1.-smoothstep(-.73,.4,rim))*(1.-smoothstep(.11,.96,t));
        float key=smoothstep(-.1,.82,plume.y);
        vec3 tint=mix(vec3(.63,1.,1.36),vec3(1.35,.74,.31),key);
        float head=exp(-(flow.x+.9)*(flow.x+.9)*3.45-y*y*1.6);
        float line=exp(-y*y*2.)*t*(1.-t)*.9;
        vec3 c=mix(vec3(.21,.22,.31),tint,clamp(1.52*shell+line*3.1+.97*head,0.,1.));
        gl_FragColor=vec4(c,plume.w*min(1.,.8*shell+.27*deep+.67*head+line));
      }`,
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true
  }))
  knots.frustumCulled=false
  knots.renderOrder=1
  return knots
}

function path(values){
  return new T.CatmullRomCurve3(values.map(v=>new T.Vector3(...v)),false,'catmullrom',.43)
}
const flight=path([
  [0,0,8],[.28,.16,5.21],[.69,.17,3.25],
  [.96,.13,1.8],[.85,.11,.74],[.62,.02,.28],
  [.34,-.08,-.27],[-.18,-.29,-.94],[-1.34,-.66,-1.87],
  [-2.31,-2.34,-3.36],[-2.44,-5.57,-5.12]
])
const gaze=path([
  [0,0,0],[.06,.06,0],[.14,.1,0],
  [.29,.12,.18],[.25,.065,.16],[.018,.055,.09],
  [-.01,.016,-.08],[-.13,-.056,-.06],[-.15,.08,-.1],
  [-.06,0,0],[0,0,0]
])

export function helix(scene,camera) {
  const cloud=emission()
  const field=new T.TextureLoader().load(helixField)
  const rand=seeded(7293)
  const grain=new T.Data3DTexture(Uint8Array.from({length:64**3},()=>255*rand()),64,64,64)
  grain.format=T.RedFormat
  grain.wrapS=grain.wrapT=grain.wrapR=T.RepeatWrapping
  grain.minFilter=grain.magFilter=T.LinearFilter
  grain.needsUpdate=true
  const detail={value:1}
  const sky=new T.Mesh(new T.SphereGeometry(3,36,24),new T.ShaderMaterial({
    uniforms:{cloud:{value:cloud},field:{value:field},grain:{value:grain},detail},
    vertexShader:`
      varying vec3 location;
      void main() {
        location=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:fragment,side:T.BackSide,depthTest:false,depthWrite:false
  }))
  const stars=background(),filaments=knots()
  stars.renderOrder=2
  scene.add(sky,stars,filaments)
  scene.background=new T.Color(0x010205)
  const target=new T.Vector3(),offset=new T.Vector3(),rotation=new T.Euler()
  return {
    update({aspect=1,yaw=0,pitch=0,zoom=1,passage=0}){
      const p=T.MathUtils.clamp(passage,0,1)
      flight.getPoint(p,offset)
      gaze.getPoint(p,target)
      const overview=T.MathUtils.smoothstep(offset.length(),1.66,6.5)
      const framing=(.26+.54/(1.+(offset.length()/1.92)**2.77))/Math.min(1,aspect)
      rotation.set(-pitch,yaw,0,'YXZ')
      camera.position.copy(offset).sub(target).applyEuler(rotation).add(target)
      camera.up.set(0,1,0).applyEuler(rotation)
      camera.lookAt(target)
      camera.near=.005
      camera.far=95
      camera.aspect=aspect
      camera.fov=Math.min(124,360/Math.PI*Math.atan(framing/T.MathUtils.clamp(zoom,.65,4)))
      camera.updateProjectionMatrix()
      detail.value=overview*T.MathUtils.smoothstep(camera.position.z/camera.position.length(),.87,1.)
    },
    dispose(){
      for(const layer of [sky,stars,filaments]){
        scene.remove(layer)
        layer.geometry.dispose()
        layer.material.dispose()
      }
      for(const texture of [cloud,field,grain])texture.dispose()
    }
  }
}
