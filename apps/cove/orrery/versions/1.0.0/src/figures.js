import * as T from './three.js'
import {skyIndex} from './drift.js'
import {distances} from './distances.js'
import {starfield} from './solar.js'
const rad=Math.PI/180
const v=(...args)=>new T.Vector3(...args)
export function members(id){
  const s=skyIndex.find(q=>q.key===id.slice(6))
  const points=new Map()
  for(const p of s.lines.flat()){
    const [ly,label,mag,bv]=distances[p]||[0,'',5,.3]
    if(!points.has(String(p)))points.set(String(p),{ly,label,mag,bv,p,key:String(p)})
  }
  return [...points.values()].sort((a,b)=>a.mag-b.mag)
}
const material=()=>new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{dpr:{value:Math.min(devicePixelRatio,1.8)}},
  vertexShader:`
  uniform float dpr;
  attribute vec3 tint;
  attribute float size;
  varying vec3 color;
  void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=size*dpr;
    color=tint;
  }`,
  fragmentShader:`
  varying vec3 color;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=length(p);
    float flare=exp(-abs(p.y)*210.-abs(p.x)*4.)+exp(-abs(p.x)*210.-abs(p.y)*6.);
    float light=.36*exp(-r*4.2)+1.2*exp(-r*16.)+flare*.57;
    gl_FragColor=vec4((color*light+vec3(2.,2.,2.)*exp(-r*r*695.))*(1.-smoothstep(.7,1.,r)),1.);
  }`
})
export function figureSpace(scene,camera,id){
  starfield(scene)
  const shape=skyIndex.find(q=>q.key===id.slice(6))
  const lat=shape.pitch+rad*5,stars=members(id),origin=v()
  const known=stars.filter(s=>s.ly>0)
  const far=Math.max(...known.map(s=>s.ly),1)
  const points=[],colors=[],sizes=[],lines=[],rays=[],arcs=[]
  const map=new Map()
  for(const star of stars){
    const {key,p:[a,d],ly,mag,bv}=star
    const ra=(a-83)*rad-shape.yaw,dec=d*rad
    const x=-Math.cos(dec)*Math.sin(ra)
    const y=Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(ra)
    const z=-Math.sin(lat)*Math.sin(dec)-Math.cos(lat)*Math.cos(dec)*Math.cos(ra)
    const depth=ly?12*Math.sqrt(ly/far):7
    const point=star.point=v(x,y,z).multiplyScalar(depth)
    map.set(key,point)
    points.push(point)
    rays.push(origin,point)
    colors.push(...(bv>1?[1,.48,.15]:bv>.52?[1,.82,.56]:bv>.06?[.78,.92,1]:[.33,.61,1]))
    sizes.push(T.MathUtils.clamp(118-13*mag,41,120))
  }
  for(const path of shape.lines){
    for(let i=1;i<path.length;i++)lines.push(map.get(String(path[i-1])),map.get(String(path[i])))
  }
  const geometry=new T.BufferGeometry().setFromPoints(points)
  geometry.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
  const sparks=new T.Points(geometry,material())
  sparks.frustumCulled=false
  scene.add(sparks)
  const draw=(l,color,opacity)=>{
    const m=new T.LineSegments(new T.BufferGeometry().setFromPoints(l),new T.LineBasicMaterial({
      color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }))
    scene.add(m)
    return m
  }
  draw(lines,0xf6cc83,.57)
  const beams=draw(rays,0x80beff,.16)
  // Four curved guides on the plane of sight are equal visual intervals,
  // with a square-root mapping from physical radius to display radius.
  for(let i=1;i<=4;i++){
    for(let step=-80;step<80;step++){
      for(const j of [step,step+1]){
        const a=j*.007
        arcs.push(v(3*i*Math.sin(a),-.025,-3*i*Math.cos(a)))
      }
    }
  }
  const guides=draw(arcs,0x99ceff,.2)
  const home=new T.Points(new T.BufferGeometry().setFromPoints([origin]),material())
  home.geometry.setAttribute('tint',new T.Float32BufferAttribute([.22,.57,1],3))
  home.geometry.setAttribute('size',new T.Float32BufferAttribute([109],1))
  scene.add(home)
  const focus=v(0,0,-6)
  const labels=[{key:'origin',point:origin},...stars]
  return {labels,
    update({yaw,pitch,zoom,aspect}){
      const side=T.MathUtils.smoothstep(1-Math.cos(yaw)*Math.cos(pitch),0,.47)
      const dist=6+side*(8.8+Math.max(0,1/aspect-1)*16)
      const angle=T.MathUtils.lerp(Math.max(.12,Math.tan(shape.span)*1.43)/Math.min(1,aspect),.43,side)
      camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist).add(focus)
      camera.lookAt(focus)
      camera.rotateZ((aspect<.85?-.88:-.18)*side)
      camera.near=.025;camera.far=420
      camera.fov=Math.atan(angle/zoom)*360/Math.PI
      camera.setViewOffset(1000*aspect,1000,0,aspect<.85?57:0,1000*aspect,1000)
      camera.updateProjectionMatrix()
      beams.material.opacity=side*Math.min(.225,1.67/stars.length)
      guides.material.opacity=side*.18
      home.visible=side>.13
    },
    dispose(){scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
  }
}
