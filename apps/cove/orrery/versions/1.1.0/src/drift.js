import * as T from './three.js'
import {starsData,signs} from './constellation-data.js'
import {sky} from './sky.js'
import {nir} from './pillars-data.js'
import {helixPhoto} from './helix-data.js'
import {crabThumb} from './crab-data.js'
import {fields} from './deep-data.js'
import {abyssPreview} from './abyss.js'
import {route} from './catalog.js'
import {glow,sphere} from './solar.js'
const unit=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const rad=Math.PI/180
const origin=83, offset=5
function direction([ra,dec]){
  const y=dec*rad,a=(ra-origin)*rad
  return unit(-Math.sin(a)*Math.cos(y),Math.sin(y),-Math.cos(a)*Math.cos(y))
}
export const skyIndex=signs.map(s=>{
  const points=s.lines.flat().map(direction)
  const center=points.reduce((v,p)=>v.add(p),unit()).normalize()
  const pitch=Math.asin(center.y)-offset*rad,yaw=Math.atan2(-center.x,-center.z)
  const span=Math.max(...points.map(p=>p.angleTo(center)))
  return {...s,center,pitch,yaw,span}
})
export function aim(s,aspect){
  const radius=Math.max(.165,s.span)
  const zoom=T.MathUtils.clamp(.31*Math.min(1,aspect*1.18)/Math.tan(radius),.66,1.86)
  return {pitch:s.pitch,yaw:s.yaw,zoom}
}
// Tile a moving three-dimensional dust volume around an unchanging celestial sphere.
const pointVertex=`
attribute float strength;
attribute vec3 tint;
uniform float dpr;
uniform bool closeUp;
varying vec3 c;
varying float weight;
void main(){
  vec3 p=position;
  float k=strength;
  if(closeUp){
    p=mod(p-cameraPosition+45.,90.)-45.;
    float d=length(p);
    k*=min(3.6,23./max(.35,d));
    k*=smoothstep(0.,1.3,d)*(1.-smoothstep(31.,45.,d));
    p+=cameraPosition;
  }
  weight=k;
  c=tint;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  gl_PointSize=dpr*(closeUp?clamp(k*4.6,.55,16.):max(3.,k*31.));
}`
const pointFragment=`
varying float weight; varying vec3 c;
uniform bool closeUp;
void main(){
  vec2 p=(gl_PointCoord-.5)*2.;
  float d=length(p);
  if(closeUp){
    gl_FragColor=vec4(c*min(1.,weight*1.28),max(0.,1.-d)*max(0.,1.-d));
  }else{
    float g=exp(-d*d*362.)*2.5+exp(-d*10.)*.72+exp(-d*3.)*.16;
    float spike=exp(-min(abs(p.x),abs(p.y))*111.-d*4.);
    float a=(g+.36*spike*smoothstep(.51,1.6,weight))*(1.-smoothstep(.76,1.,d));
    gl_FragColor=vec4(c*a*clamp(weight*1.6,.18,1.36),1.);
  }
}`
function points(parent,closeUp){
  const pos=[],colors=[],values=[]
  if(closeUp){
    let seed=278
    const rand=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
    for(let i=0;i<36000;i++){
      pos.push(rand()*90,rand()*90,rand()*90)
      colors.push(.54+.46*rand(),.71+.25*rand(),1)
      values.push(.075+rand()**5*.76)
    }
  }else{
    for(const [a,b,m,t] of starsData){
      pos.push(...direction([a,b]).multiplyScalar(245).toArray())
      colors.push(...(t>1?[1,.62,.31]:t>.6?[1,.85,.66]:t>0?[.83,.90,1]:[.49,.72,1]))
      values.push(.085+Math.pow(.61,m-1.48))
    }
  }
  const g=new T.BufferGeometry()
  for(const [key,d,size] of [['position',pos,3],['tint',colors,3],['strength',values,1]])g.setAttribute(key,new T.Float32BufferAttribute(d,size))
  const group=new T.Points(g,new T.ShaderMaterial({
    uniforms:{dpr:{value:Math.min(devicePixelRatio,1.8)},closeUp:{value:closeUp}},
    vertexShader:pointVertex,fragmentShader:pointFragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }))
  group.frustumCulled=false
  parent.add(group)
}
function figure(s){
  const lines=[]
  for(const path of s.lines){
    for(let i=1;i<path.length;i++)lines.push(...[path[i-1],path[i]].map(a=>direction(a).multiplyScalar(244)))
  }
  const g=new T.BufferGeometry().setFromPoints(lines)
  const outline=new T.LineSegments(g,new T.LineBasicMaterial({color:0xffda9a,transparent:true,opacity:.58,depthWrite:false,blending:T.AdditiveBlending}))
  const nodes=new T.Points(g,new T.PointsMaterial({size:3.2*Math.min(devicePixelRatio,2),sizeAttenuation:false,color:0xffe0af,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending}))
  outline.add(nodes)
  return outline
}
export const nebulaPreviews={pillars:nir,helix:helixPhoto,crab:crabThumb}
const width=158
const wrap=a=>a-width*Math.round(a/width)
const initialPositions={pillars:unit(26,10,-51),abyss:unit(-32,-4,-50),saturn:unit(3,-28,-49),phantom:unit(-18,32,-48)}
const anchors=Object.keys(initialPositions)
// Add new landmarks after the original distribution so old Drift bookmarks
// keep the positions and colors of the landmarks already in view.
const additions={helix:unit(-46,-17,-25),crab:unit(46,-17,-25)}
const stops=[...anchors,...route.filter(k=>!anchors.includes(k)&&!additions[k])]
const landmarks=stops.map((key,i)=>{
  const base=initialPositions[key]||
    unit().setFromSphericalCoords(51+13*Math.sin(i*94.83),Math.acos(1-(i-3.5)*2/(stops.length-4)),i*2.39996)
  if(i>=4&&base.z<0&&Math.abs(base.x)<40&&Math.abs(base.y)<31)base.z*=-1
  return {key,base}
})
for(const [key,base] of Object.entries(additions))landmarks.push({key,base})
const halfView=(aspect,zoom)=>(aspect<.8?.732:.515)/zoom
function aimedAt(pose,aspect,blocked){
  const {x,y,z,pitch,yaw,zoom=1}=pose
  const p=pitch+offset*rad
  const fx=-Math.sin(yaw)*Math.cos(p),fy=Math.sin(p),fz=-Math.cos(yaw)*Math.cos(p)
  const view=halfView(aspect,zoom)*Math.min(1,aspect)
  let target=null,nearest=72,hold=null
  for(const {base,key} of landmarks){
    const dx=wrap(base.x-x),dy=wrap(base.y-y),dz=wrap(base.z-z)
    const distance2=dx*dx+dy*dy+dz*dz
    if(distance2>72*72)continue
    // Match the apparent diameter at entry to the destination's initial framing.
    const framing=key==='pillars'?13:fields[key]||nebulaPreviews[key]?10:key==='abyss'?7.7:key==='jupiter'?5.6:4.7
    const range=T.MathUtils.clamp(framing/view,9,32)
    if(key===blocked&&distance2<(range+6)**2){hold=key;continue}
    const along=dx*fx+dy*fy+dz*fz
    if(along<=0||along>=nearest)continue
    // Measure the miss at the entry plane, so cruising doesn't turn away
    // from a centered target, or snap onto one at the edge of the window.
    const tolerance=Math.min(4,Math.min(along,range)*Math.min(.29,.42*view))
    if(distance2-along*along>tolerance*tolerance)continue
    target={key,along,range}
    nearest=along
  }
  return {target,hold}
}
export function driftTarget(pose,aspect=1,blocked=null){
  return aimedAt(pose,aspect,blocked).target?.key||null
}
// Only called for deliberate forward thrust. Sweeping the step catches fast
// travel at low frame rates. Keep the last entry disarmed until flying clear.
export function driftApproach(previous,pose,aspect=1,blocked=null){
  const {target,hold}=aimedAt({...pose,x:previous.x,y:previous.y,z:previous.z},aspect,blocked)
  if(target){
    const p=pose.pitch+offset*rad
    const dx=pose.x-previous.x,dy=pose.y-previous.y,dz=pose.z-previous.z
    const advance=dy*Math.sin(p)-(dx*Math.sin(pose.yaw)+dz*Math.cos(pose.yaw))*Math.cos(p)
    if(advance>.95*Math.hypot(dx,dy,dz)&&target.along-advance<=target.range){
      return {key:target.key,blocked:target.key}
    }
  }
  return {key:null,blocked:hold}
}
function landmark(key,base,index){
  const light=unit(-.75,.57,.24).normalize()
  const node=new T.Group()
  const plate=nebulaPreviews[key]||fields[key]?.[2]
  if(plate){
    const map=new T.TextureLoader().load(plate,tex=>{
      // Retain only a lower resolution preview for use during travel.
      const frame=document.createElement('canvas')
      frame.width=Math.min(512,tex.image.width);frame.height=Math.round(frame.width*tex.image.height/tex.image.width)
      frame.getContext('2d').drawImage(tex.image,0,0,frame.width,frame.height)
      tex.image=frame;tex.needsUpdate=true
    })
    const ratio=key==='pillars'?.72:fields[key]?fields[key][0]/fields[key][1]:1
    const size=key==='pillars'?39:key==='ring'?21:27
    const geo=new T.PlaneGeometry(size*Math.sqrt(ratio),size/Math.sqrt(ratio))
    const gas=new T.Mesh(geo,new T.ShaderMaterial({
      uniforms:{plate:{value:map}},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 st;uniform sampler2D plate;void main(){
        vec3 c=texture2D(plate,st).rgb;
        float a=1.-smoothstep(.16,.5,length(st-.5));
        gl_FragColor=vec4(pow(c,vec3(1.22))*vec3(.93,.9,1.),a);
      }`
    }))
    node.add(gas)
  }else if(['earth','moon','jupiter','mars','sun','neptune','venus','mercury','uranus','saturn'].includes(key)){
    const mesh=sphere(key,light,false)
    mesh.scale.multiplyScalar(key==='jupiter'?3.1:2.05)
    node.add(mesh)
    if(key==='saturn'){
      const ring=new T.Mesh(new T.RingGeometry(2.54,4.63,120),new T.MeshBasicMaterial({color:0xb19a7e,side:T.DoubleSide,transparent:true,opacity:.65}))
      ring.rotation.set(-1.25,.35,.15);node.add(ring)
    }
    if(key==='sun')node.add(glow(18,0xff9032,.97,true))
  }else if(key==='abyss'){
    node.add(abyssPreview())
  }else{
    const color=[0xff7335,0x3983ff,0xf5c883,0x59dfff][index%4]
    node.add(glow(24,color,.64),glow(3.8,0xffefd3,1,true),glow(1.68,0xffffff,.95,true))
    const flare=glow(13,color,1)
    flare.scale.y=.24;node.add(flare)
    if(key==='pulsar'||key==='galaxy'){
      const jet=glow(34,0x65c7ff,.92)
      jet.scale.y=key==='pulsar'?.76:7;jet.material.rotation=key==='pulsar'?1.18:-.36;node.add(jet)
    }
    if(key==='binary'||key==='kepler'){
      const secondary=glow(5,0xff6537,1,true)
      secondary.position.set(2.7,1.22,0);node.add(secondary)
    }
  }
  return {key,base,node,light,face:plate||key==='abyss'}
}
export function drift(scene,camera){
  const skyGroup=new T.Group()
  scene.add(skyGroup)
  const bg=new T.Mesh(new T.SphereGeometry(285,80,48),new T.ShaderMaterial({
    uniforms:{atlas:{value:new T.TextureLoader().load(sky)}},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform sampler2D atlas;void main(){
      vec3 c=texture2D(atlas,vec2(1.-st.x,st.y)).rgb;
      gl_FragColor=vec4(c*vec3(.58,.69,.94)+vec3(.004,.009,.022),1.);
    }`
  }))
  bg.rotation.y=(90-origin)*rad
  skyGroup.add(bg)
  points(skyGroup,false);points(scene,true)
  const shapes=skyIndex.map(s=>{const obj=figure(s);skyGroup.add(obj);return {...s,obj,a:0}})
  const targets=landmarks.map(({key,base},i)=>{
    const item=landmark(key,base,i);scene.add(item.node);return item
  })
  const forward=unit(),delta=unit()
  let selected=null,last=0
  const state={
    labels:[],discovery:null,
    update({aspect,zoom,yaw,pitch,x,y,z,time}){
      const dt=Math.min(.15,Math.max(0,time-last));last=time
      camera.aspect=aspect;camera.fov=Math.atan(halfView(aspect,zoom))*360/Math.PI
      camera.near=.045;camera.far=350
      camera.position.set(x,y,z)
      camera.rotation.set(pitch+offset*rad,yaw,0,'YXZ')
      camera.updateProjectionMatrix()
      camera.getWorldDirection(forward)
      skyGroup.position.copy(camera.position)
      let closest=-2,match=null
      for(const s of shapes){
        const dot=s.center.dot(forward)
        if(dot>closest){closest=dot;match=s}
      }
      selected=closest>.96?match:null
      state.discovery=selected
      for(const s of shapes){
        const target=s===selected?1:0
        s.a=dt>0?T.MathUtils.clamp(s.a+(target?1:-2)*dt*1.5,0,1):target
        s.obj.visible=s.a>.01
        if(!s.obj.visible)continue
        s.obj.material.opacity=.55*s.a
        s.obj.children[0].material.opacity=.91*s.a
        s.obj.geometry.setDrawRange(0,Math.max(2,2*Math.floor(s.obj.geometry.attributes.position.count*s.a*.5)))
      }
      state.labels=[]
      for(const t of targets){
        delta.copy(t.base).sub(camera.position)
        delta.set(wrap(delta.x),wrap(delta.y),wrap(delta.z))
        const d=delta.length()
        const k=T.MathUtils.smoothstep(d,0,5)*(1-T.MathUtils.smoothstep(d,65,79))
        t.node.visible=k>.003
        if(!t.node.visible)continue
        t.node.position.copy(camera.position).add(delta)
        t.node.scale.setScalar(k)
        if(t.key==='abyss')t.node.children[0].material.uniforms.clockTime.value=time
        if(!t.face)t.light.set(-.78,.51,.41).normalize().applyQuaternion(camera.quaternion)
        if(t.face)t.node.quaternion.copy(camera.quaternion)
        if(delta.normalize().dot(forward)>.44&&d>2)state.labels.push({point:t.node.position,key:t.key})
      }
    },
    dispose(){
      scene.traverse(o=>{
        o.geometry?.dispose();o.material?.dispose()
        if(o.isSprite)o.material.map.dispose()
        o.material?.uniforms?.plate?.value.dispose()
        o.material?.uniforms?.atlas?.value.dispose()
        o.material?.uniforms?.pathMap?.value.dispose()
        o.material?.uniforms?.plasma?.value.dispose()
      })
    }
  }
  return state
}
