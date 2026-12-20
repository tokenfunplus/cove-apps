import * as T from './three.js'
import {maps} from './planet-maps.js'
import {sky} from './sky.js'
import {ringPath,smooth} from './ring-path.js'
import {bodies,names} from './catalog.js'
const TAU=Math.PI*2
const vec=(...p)=>new T.Vector3(...p)
const clamp=T.MathUtils.clamp
const textures=new Map()
const V=value=>({value})
const planetVertex=`
varying vec3 world, n, local;
varying vec2 st;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xyz;
  local=position;
  n=normalize(mat3(modelMatrix)*normal);
  st=uv;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
// Approximate the opacity profile of the main rings, including narrow gaps.
export function bands(){
  if(textures.has('bands'))return textures.get('bands')
  const data=new Uint8Array(4096*4)
  const rand=seeded(701)
  for(let i=0;i<4096;i++){
    const r=1.18+i/4095*1.17
    const mottling=(rand()-.5)*.21+.078*Math.sin(i*.278)+.05*Math.cos(i*.072)+.033*Math.sin(i*.435)
    let a=.14,k=.52
    if(r>1.237){a=.39;k=.58+.10*Math.sin(i*.05)}
    if(r>1.524){a=.975;k=.86+.088*Math.sin(i*.021)+.048*Math.cos(i*.008)}
    if(r>1.76&&r<1.93)k+=.118
    if(r>1.948){a=.075;k=.38}
    if(r>2.026){a=.84;k=.78+.062*Math.sin(i*.015)}
    if(r>2.203&&r<2.214||r>2.257&&r<2.261){a=.055;k=.22}
    if(r>2.272){a=.05;k=.14}
    if(r>2.317&&r<2.328){a=.87;k=.85}
    if(r>2.331)a=0
    const c=clamp(k+mottling,0,1.1)
    data.set([clamp(c*241,0,255),clamp(c*219,0,255),clamp(c*193,0,255),clamp(a*(1+mottling)*255,0,255)],4*i)
  }
  const tex=new T.DataTexture(data,4096,1,T.RGBAFormat)
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
  textures.set('bands',tex);return tex
}
export function texture(id,small=false){
  const key=small?'preview-'+id:id
  if(!textures.has(key)){
    const t=new T.TextureLoader().load(key==='sky'?sky:maps[id],image=>{
      if(!small)return
      const c=document.createElement('canvas')
      c.width=512;c.height=256
      c.getContext('2d').drawImage(image.image,0,0,512,256)
      image.image=c;image.needsUpdate=true
    })
    t.wrapS=T.RepeatWrapping;t.anisotropy=4;textures.set(key,t)
  }
  return textures.get(key)
}
export function seeded(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
export function releaseTexture(id){textures.get(id)?.dispose();textures.delete(id)}
export function sphere(id,lit,detail){
  const sat=id==='saturn',sun=id==='sun'
  const tones={saturn:[1,.81,.53],venus:[1,.78,.43],earth:[.2,.57,1],mars:[.93,.47,.2],jupiter:[1,.79,.57],neptune:[.34,.51,1],uranus:[.54,1,1]}
  const color=tones[id]||[.42,.39,.36]
  const uniforms={surface:V(texture(id,!detail)),sunDir:V(lit),tint:V(vec(...color)),rings:V(bands()),spin:V(0),saturn:V(sat),isStar:V(sun),overview:V(false),home:V(id==='earth'),hasAir:V(id!=='mercury'&&id!=='moon')}
  const geo=new T.SphereGeometry(1,detail?160:64,detail?112:48)
  const mat=new T.ShaderMaterial({
    uniforms,vertexShader:planetVertex,fragmentShader:`
    varying vec2 st; varying vec3 world,n,local;
    uniform sampler2D surface,rings;
    uniform float spin;
    uniform vec3 sunDir,tint;
    uniform bool saturn,isStar,home,hasAir,overview;
    void main(){
      vec3 N=normalize(n),V=normalize(cameraPosition-world);
      float sun=dot(N,sunDir), edge=1.-max(dot(N,V),0.);
      vec2 uv=st+vec2(spin,0.);
      vec3 c=texture2D(surface,uv).rgb;
      if(isStar){
        vec3 p=c*vec3(1.39,1.04,.89);
        p+=vec3(.26,.08,0.)*(.65+.35*sin(st.y*52.));
        if(overview) p+=vec3(.08,.12,.079)+vec3(.039,.14,.048)*smoothstep(.2,1.,c.r);
        gl_FragColor=vec4(p+vec3(.21,.43,.13)*pow(edge,2.6),1.);
        return;
      }
      if(saturn){
        float y=local.y;
        c=clamp((c-.72)*1.48+.679,0.,1.)*vec3(.992,.877,.749);
        c*=1.+.026*sin(y*190.)+.049*sin(y*32.)+.011*sin(y*784.);
      }
      float light=pow(max(sun,0.),.52)+.07+.064*smoothstep(-.3,.23,sun);
      if(saturn && local.y*sunDir.y<0.){
        float k=length(local-local.y*sunDir/sunDir.y);
        if(k>1.18&&k<2.35)light*=1.-.71*texture2D(rings,vec2((k-1.18)/1.17,.5)).a;
      }
      // A little fill keeps the texture recognizable at overview scale.
      if(overview) light=.238+.794*light;
      vec3 col=c*light;
      if(overview) col+=tint*(.042+.27*pow(edge,3.1)+.073*smoothstep(-.35,.9,sun));
      if(hasAir){
        col+=tint*(.24*pow(edge,3.)+.55*pow(edge,14.))*smoothstep(-.47,.44,sun);
        if(home)col+=tint*pow(edge,2.25)*.46*smoothstep(-.16,.37,sun);
      }
      gl_FragColor=vec4(col,1.);
    }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.scale.y=sat?.912:id==='jupiter'?.94:1
  return mesh
}
function ring(lit,faint,overview=false){
  const geometry=new T.RingGeometry(1.18,2.35,480,1)
  geometry.rotateX(-Math.PI/2)
  return new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms:{rings:V(bands()),sunDir:V(lit),faint:V(faint),overview:V(overview)},vertexShader:planetVertex,
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    fragmentShader:`
      varying vec3 local,world;
      uniform vec3 sunDir; uniform sampler2D rings; uniform bool faint, overview;
      void main(){
        float r=length(local);
        float forward=dot(local,sunDir);
        float d=length(local-forward*sunDir);
        float shade=forward<0.?mix(.106,1.,smoothstep(.968,1.018,d)):1.;
        if(overview) shade=mix(.22,1.13,shade);
        vec4 sampleRing=texture2D(rings,vec2((r-1.18)/1.17,.5));
        vec3 viewDir=normalize(cameraPosition-world);
        float shine=pow(max(0.,dot(viewDir,reflect(-sunDir,vec3(0.,1.,0.)))),18.);
        if(faint)sampleRing.a*=.19*step(.955,cos(r*69.));
        float fleck=fract(sin(dot(floor(local.xz*2155.),vec2(12.9898,78.233)))*43758.5453);
        sampleRing.rgb*=.865+.27*fleck;
        sampleRing.rgb+=vec3(1.,.83,.59)*.41*pow(max(0.,dot(normalize(local),vec3(-.55,0.,.835))),52.)*(fleck+.49);
        gl_FragColor=vec4((sampleRing.rgb*vec3(.827,.77,.715)*(.72+.27*abs(local.x/r)) +vec3(1.,.829,.621)*shine*.56)*shade,sampleRing.a);
      }`
  }))
}
export function starfield(scene){
  const bg=new T.Mesh(new T.SphereGeometry(270,80,48),new T.ShaderMaterial({
    uniforms:{stars:V(texture('sky'))},side:T.BackSide,depthWrite:false,
    vertexShader:planetVertex, fragmentShader:`uniform sampler2D stars; varying vec2 st;
    void main(){vec3 col=texture2D(stars,st).rgb;gl_FragColor=vec4(col*vec3(.216,.25,.333)+vec3(.002,.004,.009),1.);}`
  }))
  bg.rotation.set(-.22,Math.PI*.89,-.32)
  scene.add(bg)
  const rand=seeded(915)
  const pos=[],colors=[],sizes=[]
  for(let i=0;i<71456;i++){
    const a=rand()*TAU, y=rand()*2-1, m=Math.sqrt(1-y*y)
    pos.push(205*m*Math.cos(a),205*y,205*m*Math.sin(a))
    const mag=rand()**5
    colors.push(.62+rand()*.38,.70+rand()*.29,.72+rand()*.28)
    sizes.push(.75+rand()+4.65*mag**3)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('shade',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
  scene.add(new T.Points(geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{dpr:V(Math.min(1.8,devicePixelRatio))},
    vertexShader:`attribute float size;uniform float dpr;attribute vec3 shade;varying vec3 col;void main(){
      col=shade*min(1.,.26*size);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*dpr;
    }`,fragmentShader:`varying vec3 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,pow(max(0.,1.-d*2.),2.2));}`
  })))
}
export function glow(radius,tint,intensity,star=false){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d')
  const gr=ctx.createRadialGradient(256,256,0,256,256,256)
  for(const [x,a] of (star?[[0,1],[.21,1],[.248,.9],[.27,.57],[.34,.34],[.55,.10],[1,0]]:[[0,1],[.029,1],[.07,.82],[.16,.44],[.36,.14],[.65,.043],[1,0]]))gr.addColorStop(x,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=gr;ctx.fillRect(0,0,512,512)
  const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),color:tint,opacity:intensity,blending:T.AdditiveBlending,depthWrite:false}))
  sp.scale.setScalar(radius);return sp
}
// Add a narrow aureole and radial streamers beyond the stellar limb.
// The billboard stays in the Sun's local units as the observer orbits.
function aureole(){
  return new T.Mesh(new T.PlaneGeometry(8,8),new T.ShaderMaterial({
    transparent:true, blending:T.AdditiveBlending, depthWrite:false,
    vertexShader:`
      varying vec2 offset;
      void main(){
        offset=position.xy;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=offset*length(modelMatrix[0].xyz);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 offset;
      void main(){
        float a=atan(offset.y,offset.x);
        float h=max(0.,length(offset)-1.);
        float wave=sin(8.*a+.62*sin(17.*a)+3.*h)+.73*sin(26.*a-.47*cos(a*35.)-2.*h);
        float stream=pow(.5+.5*sin(57.*a+wave*2.+.76*sin(23.*a+h)),2.);
        float plumes=exp(-3.3*h)*(.078+.049*wave+.136*stream);
        float flare=exp(-19.*h)*(.47+.12*wave+.24*stream);
        float broad=.114*exp(-1.53*h);
        gl_FragColor=vec4(vec3(1.,.58,.20)*(plumes+broad)+vec3(1.,.91,.51)*flare,1.);
      }`
  }))
}
function belt(scene){
  const rand=seeded(155)
  const p=[],q=[]
  for(let i=0;i<9400;i++){
    const a=rand()*TAU,r=6.32+(rand()+rand()-1)*.554
    p.push(r*Math.cos(a),.128*(rand()-.5),r*Math.sin(a))
    let c=(.1+rand()**3*.76)
    q.push(c,c*.77,c*.54)
  }
  const b=new T.BufferGeometry()
  b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('color',new T.Float32BufferAttribute(q,3))
  const o=new T.Points(b,new T.PointsMaterial({size:.021,vertexColors:true,transparent:true,opacity:.46,depthWrite:false}))
  scene.add(o);return o
}
function orbitLine(radius){
  const l=[]
  for(let j=0;j<384;j++)l.push(vec(radius*Math.cos(j*TAU/384),0,radius*Math.sin(j*TAU/384)))
  return new T.LineLoop(new T.BufferGeometry().setFromPoints(l),new T.LineBasicMaterial({color:0xf1dcb1,transparent:true,opacity:.274}))
}
// Shared framing at both ends of the transition from the orrery to the disk.
export function systemFraming(aspect){
  const pad=1-smooth(.6,1.45,aspect)
  return {
    distance:30.7*Math.max(1,(1.48-.235*pad)/aspect),
    tilt:.518+.185*pad,roll:-.171-.855*pad,fov:38,dy:aspect<.85?66:0
  }
}
export function solar(scene,camera,id,local=false){
  const all=id==='system'
  const atlas=new Map()
  if(!local)starfield(scene)
  const orbits=[]
  let rocks,moon,frozenDay
  for(const key of all?names:[id]){
    const group=new T.Group(), light=vec(.924,.363,.212).normalize()
    const globe=sphere(key,light,!all)
    group.add(globe)
    if(key==='saturn'||key==='uranus')group.add(ring(light,key==='uranus',all))
    if(key==='sun'){
      group.add(glow(8,0xff7217,all?.7:.98,true))
      if(all)group.add(aureole())
    }
    if(all){
      globe.material.uniforms.overview.value=true
      if(key!=='sun'){
        const path=orbitLine(bodies[key][4])
        orbits.push(path);scene.add(path)
      }
      group.rotation.z=key==='saturn'?.33:key==='uranus'?1.53:0
      group.scale.setScalar(bodies[key][3])
    }else if(key==='earth'){
      moon=sphere('moon',light,false);moon.scale.setScalar(.116);group.add(moon)
    }else if(key==='uranus')group.rotation.z=1.29
    scene.add(group)
    atlas.set(key,{group,globe,light})
  }
  if(all)rocks=belt(scene)
  const labels=all?names.map(key=>({key,point:atlas.get(key).group.position})):[]
  const target=vec(),rimLight=vec(.904,.32,.137).normalize()
  function update({yaw,pitch,zoom,aspect,days,time,approach=0}){
    if(approach>0){
      frozenDay??=days
      days=frozenDay
    }
    else frozenDay=undefined
    const portrait=1-T.MathUtils.smoothstep(aspect,.6,1.45)
    const t=all?smooth(0,1,approach):0
    const reveal=1-smooth(.43,.99,approach)
    const emergence=1-smooth(.54,.97,approach)
    const {lerp}=T.MathUtils
    for(const orbit of orbits)orbit.material.opacity=.274*reveal
    for(const [key,{group,globe,light}] of atlas){
      if(all&&key!=='sun'){
        const [,,,,r,start]=bodies[key]
        const a=start-TAU*days/(bodies[key][1]*365.256)
        group.position.set(Math.cos(a)*r,0,Math.sin(a)*r)
        light.copy(group.position).normalize().negate()
        if(key==='saturn'){
          light.y=.22
          group.rotation.z=.33*(1-t)
          if(t)light.lerp(rimLight,smooth(.37,.96,approach))
        }
      }
      if(all&&key!=='saturn'){
        group.visible=emergence>.0001
        group.scale.setScalar(bodies[key][3]*Math.max(.0001,emergence))
      }
      globe.material.uniforms.spin.value=({earth:.07,jupiter:-.177,neptune:-.29}[key]||0)+(all?days/bodies[key][2]:time*.0014*Math.sign(bodies[key]?.[2]??1))%1
    }
    if(moon)moon.position.set(-2.33*Math.cos(time*.009),.388,-2.2-2*Math.sin(time*.009))
    if(rocks){
      if(local)rocks.material.size=.021*scene.scale.x
      rocks.rotation.y=days*.0037
      rocks.material.opacity=(.46-.225*portrait)*reveal
    }

    if(local)return
    const frame=systemFraming(aspect)
    let tilt=clamp((all?frame.tilt:id==='saturn'?.162:.134)+pitch,-1.53,1.53)
    let dist=all?frame.distance/zoom:Math.max(1.18,4.27*Math.max(1,1.16/aspect)/zoom)
    let roll=all?frame.roll:id==='saturn'?.164:-.073
    let dx=all?0:.069*Math.min(1,Math.max(0,(aspect-.75)*1.5)),dy=frame.dy
    target.set(0,0,0)
    camera.fov=all?frame.fov:31
    if(t){
      // Match the preceding ring camera. Ease the centre away from Saturn as
      // its orbit comes into view, keeping the planet in the frame throughout.
      const start=ringPath({yaw:0,pitch:0,zoom:.65,aspect,time:15})
      target.copy(atlas.get('saturn').group.position).multiplyScalar(Math.pow(t,.7-.18*portrait))
      dist*=Math.pow(start.radius*bodies.saturn[3]/Math.cos(start.elevation)/dist,t)
      tilt=lerp(tilt,start.elevation,t)
      yaw=lerp(yaw,start.angle,t)
      roll=lerp(roll,start.roll,t)
      camera.fov=lerp(frame.fov,start.fov,t)
      dx=.092*(1-start.portrait)*t
      dy=lerp(dy,start.portrait*52+11,t)
    }
    const horiz=dist*Math.cos(tilt)
    camera.position.set(Math.sin(yaw)*horiz,Math.sin(tilt)*dist,Math.cos(yaw)*horiz).add(target)
    camera.near=.012;camera.far=480
    camera.lookAt(target)
    camera.rotateZ(roll)
    camera.setViewOffset(1000*aspect,1000,-dx*1000*aspect,dy,1000*aspect,1000)
    camera.updateProjectionMatrix()
  }
  return {labels,update,dispose(){
    if(!all)releaseTexture(id)
    scene.traverse(o=>{o.geometry?.dispose();if(o.material?.isSpriteMaterial)o.material.map.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
  }}
}
