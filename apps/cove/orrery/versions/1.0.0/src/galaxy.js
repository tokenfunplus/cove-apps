import * as T from './three.js'
import { gas, details } from './galaxy-field.js'
import { solar, seeded, systemFraming } from './solar.js'
import { smooth } from './ring-path.js'

// The atlas stores the disk's midplane colour, optical depth, stellar density
// and emission knots. Integrate along each view ray through the thin disk,
// then add a stellar bar and central bulge with independent vertical profiles.
const volume = `
varying vec3 hit;
uniform sampler2D field, structure;
uniform float reveal;

float ellipsoid(vec3 origin, vec3 dir, vec3 size) {
  vec3 d = normalize(dir / size);
  vec3 r = origin / size;
  vec3 delta = r - d * dot(r, d);
  return exp(-dot(delta, delta));
}

void main() {
  vec3 ray = normalize(hit - cameraPosition);
  vec3 closest = cameraPosition - ray * dot(cameraPosition, ray);
  float slope = max(abs(ray.z), .035);
  vec3 mid = cameraPosition - ray * (cameraPosition.z / (ray.z < 0. ? -slope : slope));
  vec3 sky = vec3(0.);
  float extinction = 0.;
  if (abs(ray.z) > .125) {
    vec2 uv = .5 + mid.xy / 2.62;
    vec2 dz = .0049 * ray.xy / slope;
    vec3 front = texture2D(field,uv+dz).rgb;
    vec3 rear = texture2D(field,uv-dz).rgb;
    vec3 core = texture2D(field,uv,-.85).rgb;
    sky = .79 * core + .14 * front + .12 * rear;
    sky += (texture2D(field,uv+.034*ray.xy).rgb + texture2D(field,uv-.034*ray.xy).rgb) * .032;
    vec3 s = texture2D(structure,uv+dz*.32).rgb;
    extinction = s.r;
    sky *= 1.11 * pow(.36/slope,.29);
  }
  if (abs(ray.z) < .256) {
    // Edge-on: take samples through the longer chord to keep the disk thick.
    vec3 edge=vec3(0.);
    float depth=0.;
    float dz=abs(ray.z) < .000001 ? .000001 : ray.z;
    float begin = max(-1.31, min((-.061-closest.z)/dz, (.061-closest.z)/dz));
    float end = min(1.31, max((-.061-closest.z)/dz, (.061-closest.z)/dz));
    if(end>begin) {
      float spacing = (end-begin)/24.;
      float lod = 2.8 + 1.42 * smoothstep(.01,.08,spacing);
      // Decorrelate steps between pixels to avoid combs across bright clusters.
      float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      for(int i=0;i<24;i++) {
        vec3 at = closest + ray*(begin + (float(i)+jitter)*spacing);
        vec2 uv = at.xy/2.62+.5;
        float z = at.z/.021;
        float w = exp(-z*z)*spacing;
        vec3 sampleField = textureLod(field,uv,lod).rgb;
        float absorption = textureLod(structure,uv,lod).r;
        edge += sampleField * w * 8.4 * exp(-depth*2.1);
        depth += absorption*w*5.;
      }
    }
    float grazing=1.-smoothstep(.125,.256,abs(ray.z));
    sky=mix(sky,edge,grazing);
    extinction=mix(extinction,min(depth,.56),grazing);
  }
  mat3 basis=mat3(.924,.382,0.,-.382,.924,0.,0.,0.,1.);
  vec3 r=basis*closest, d=basis*ray;
  float halo = ellipsoid(r,d,vec3(.21,.175,.068));
  float bar = ellipsoid(r,d,vec3(.169,.031,.021));
  float core = ellipsoid(r,d,vec3(.063,.041,.043));
  float hot = ellipsoid(r,d,vec3(.026,.018,.019));
  float point = length(closest);
  float corona = .26*exp(-point*56.) + .86*exp(-point*338.);
  vec3 nucleus = vec3(1.,.791,.567)*(.205*halo + .52*bar + .24*core) +
                 vec3(1.,.855,.64)*(.22*hot+corona);
  sky+=nucleus*exp(-vec3(.97,1.27,1.61)*extinction);
  gl_FragColor = vec4(sky*reveal, 1.);
}
`

function starCloud(scene, structure, sun) {
  let seed = 72142
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
  const diskCount = 166000, ambientCount = 23900
  const pos = new Float32Array((diskCount+ambientCount+1)*3)
  const stats = new Float32Array(pos.length)
  let cursor=0
  function star(x,y,z,type) {
    pos[cursor]=x
    stats[cursor++]=rand()
    pos[cursor]=y
    stats[cursor++]=rand()
    pos[cursor]=z
    stats[cursor++]=type
  }
  // The GPU samples the same density field for all observers. Positions
  // live off the plane so individual stars have parallax around the bar.
  for (let i = 0; i < diskCount; ++i) {
    const a=rand()*Math.PI*2, r=1.13*Math.sqrt(rand())
    const spread=.027+(i%8===0 ? .054 : 0)
    const z=(rand()+rand()+rand()-1.5)*spread
    star(r*Math.cos(a),r*Math.sin(a),z,0)
  }
  for (let i=0;i<ambientCount;++i) {
    const a=rand()*Math.PI*2, r=rand()*2-1, h=Math.sqrt(1-r*r)
    star(h*Math.cos(a)*7,h*Math.sin(a)*7,r*7,1)
  }
  star(sun.x,sun.y,sun.z,2)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(pos,3))
  geometry.setAttribute('stellar',new T.BufferAttribute(stats,3))
  const material = new T.ShaderMaterial({
    uniforms: { structure:{value:structure}, scale:{value:1}, exposure:{value:1}, reveal:{value:1} },
    vertexShader:`
      uniform sampler2D structure;
      uniform float scale, exposure, reveal;
      attribute vec3 stellar;
      varying vec3 color;
      varying float power;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        vec3 density=textureLod(structure,position.xy/2.62+.5,0.).rgb;
        float kind=stellar.z;
        float attenuate = smoothstep(.0,.36,abs(cameraPosition.z)/3.65);
        float intensity=mix((.03+1.31*density.g+.61*density.b)*(.54+.46*attenuate),.62,kind);
        float bright=pow(stellar.x,17.);
        power=bright;
        gl_PointSize=max(1.,(1.64+bright*9.7)*scale*(3.65/max(.5,-p.z)));
        if (kind>.5) gl_PointSize=(2.85+15.*bright)*scale;
        vec3 tint=stellar.y>.87?vec3(1.,.68,.49):stellar.y>.70?vec3(.98,.949,1.):vec3(.49,.682,1.);
        if(kind<.5 && stellar.y<.127 && density.b>.24) tint=vec3(1.2,.24,.43);
        color=tint*(.16+.237*stellar.x+.78*bright)*intensity*exposure;
        if(kind>1.5){
          gl_PointSize=33.*scale;
          color=vec3(1.,.79,.49);
          power=2.;
        }
        if(abs(kind-1.)>.5)color*=reveal;
      }`,
    fragmentShader:`
      varying vec3 color;
      varying float power;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=dot(p,p);
        float glow=exp(-d*(4.+24.*power))+.18*exp(-d*4.);
        if(power>1.5) glow=2.3*exp(-d*60.)+.41*exp(-d*7.);
        gl_FragColor=vec4(color*glow,1.);
      }`,
    transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
  })
  const cloud=new T.Points(geometry,material)
  cloud.frustumCulled=false
  cloud.renderOrder=2
  // Screen-space sprites need less coverage in the narrow Chat panel.
  const viewport = new T.Vector2()
  cloud.onBeforeRender=(renderer, scene, camera) => {
    renderer.getDrawingBufferSize(viewport)
    const footprint = viewport.y / (2*3.65*Math.tan(camera.fov*Math.PI/360)*836)
    material.uniforms.scale.value = T.MathUtils.clamp(Math.sqrt(footprint),.42,2)
    material.uniforms.exposure.value = T.MathUtils.clamp(Math.pow(footprint,.54),.33,1.20)
  }
  scene.add(cloud)
  return cloud
}

// A small neighbourhood gives the observer parallax until the disk itself
// resolves. Stars are concentrated toward the Sun on logarithmic shells.
function neighbourhood(scene,sun){
  const random=seeded(915)
  const position=[],tone=[],size=[]
  for(let i=0;i<14400;i++){
    const a=random()*Math.PI*2, h=random()*2-1, w=Math.sqrt(1-h*h)
    const r=.004*Math.pow(110,random()),m=random()
    position.push(w*Math.cos(a)*r,w*Math.sin(a)*r,h*r)
    tone.push(...(m>.91?[1,.72,.41]:m>.34?[.61,.77,1.]:[.91,.95,1.]))
    size.push(r*(.001+random()**8*.022))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('tone',new T.Float32BufferAttribute(tone,3))
  geo.setAttribute('size',new T.Float32BufferAttribute(size,1))
  const stars=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{power:{value:1},ratio:{value:Math.min(2,devicePixelRatio)}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 tone;attribute float size;
      varying vec3 col;uniform float power,ratio;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float radius=clamp(1200.*size/max(.003,-p.z),0.,48.);
        gl_PointSize=max(1.,radius*ratio);
        col=power*tone*smoothstep(.25,3.2,radius)*(1.-smoothstep(26.,48.,radius));
      }`,
    fragmentShader:`varying vec3 col;
      void main(){
        vec2 v=gl_PointCoord*2.-1.;
        float d=dot(v,v);
        gl_FragColor=vec4(col*(1.6*exp(-43.*d)+.22*exp(-5.6*d)),1.);
      }`
  }))
  stars.position.copy(sun)
  stars.renderOrder=2
  scene.add(stars)
  return stars
}

export function galaxy(scene,camera) {
  const loader=new T.TextureLoader()
  const field=loader.load(gas)
  const structure=loader.load(details)
  const mesh=new T.Mesh(new T.BoxGeometry(2.65,2.65,.75),new T.ShaderMaterial({
    uniforms:{field:{value:field},structure:{value:structure},reveal:{value:1}},
    vertexShader:`
      varying vec3 hit;
      void main() {
        hit = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:volume,
    transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending
  }))
  scene.add(mesh)
  const target=new T.Vector3()
  const sun=new T.Vector3(.484,-.401,.003)
  const stars=starCloud(scene,structure,sun)
  let local,system,nearby,frozenDay
  function update({yaw,pitch,zoom,aspect,approach=0,days=0,time=0}) {
    const portrait = 1-T.MathUtils.smoothstep(aspect,.5,1.40)
    const {lerp}=T.MathUtils
    const angle=T.MathUtils.clamp(.412+pitch+.17*portrait,.012,1.535)
    const height=1.07*Math.max(1,(1.49-.22*portrait)/aspect)/zoom
    let dist=3.65,view=angle,roll=.197+.19*portrait
    let fov=2*Math.atan(height/(dist*2))*180/Math.PI
    let reveal=1,shift=1,dy=0
    if(approach>0){
      if(!local){
        // The system uses Y-up, while the disk uses Z-up. Reuse the same
        // orbit geometry at a smaller scale so all nine bodies stay aligned.
        local=new T.Group()
        local.position.copy(sun)
        local.rotation.x=Math.PI/2
        local.scale.setScalar(.00031)
        scene.add(local)
        system=solar(local,null,'system',true)
        nearby=neighbourhood(scene,sun)
      }
      frozenDay??=days
      const t=smooth(0,1,approach)
      const frame=systemFraming(aspect)
      const initial=frame.distance*local.scale.x/.65
      dist*=Math.pow(initial/dist,t)
      shift=(dist-initial)/(3.65-initial)*(.32+.68*smooth(.15,3.65,dist))
      reveal=.064+.936*smooth(.026,.29,dist)
      local.visible=dist<.62
      if(local.visible)system.update({yaw:0,pitch:0,zoom:.65,aspect,days:frozenDay,time})
      nearby.visible=dist<1.25
      nearby.material.uniforms.power.value=(.27+1.07*smooth(.025,.093,dist))*(1-smooth(.36,1.25,dist))
      fov=lerp(fov,frame.fov,t)
      roll=lerp(roll,frame.roll,t)
      view=lerp(angle,frame.tilt,t)
      yaw*=1-t
      dy=frame.dy*t
    }else if(local){
      frozenDay=undefined
      local.visible=nearby.visible=false
    }
    // Back faces continue to cover the view when moving inside the volume.
    const side=approach>0?T.BackSide:T.FrontSide
    if(mesh.material.side!==side){
      mesh.material.side=side
      mesh.material.needsUpdate=true
    }
    mesh.material.uniforms.reveal.value=reveal
    stars.material.uniforms.reveal.value=reveal
    const s=Math.sin(yaw), c=Math.cos(yaw)
    camera.up.set(0,0,1)
    camera.position.set(dist*s*Math.cos(view),-dist*c*Math.cos(view),dist*Math.sin(view))
    target.set(s*Math.sin(view),-c*Math.sin(view),-Math.cos(view)).multiplyScalar((.103-.049*portrait)*height*shift)
    target.addScaledVector(sun,1-shift)
    camera.position.add(target)
    camera.lookAt(target)
    camera.rotateZ(roll)
    camera.fov=fov
    camera.aspect=aspect
    if(dy)camera.setViewOffset(1000*aspect,1000,0,dy,1000*aspect,1000)
    else if(camera.view?.enabled)camera.clearViewOffset()
    camera.near=approach>0?Math.min(.03,.016*dist):.03
    camera.far=30
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function dispose(){
    if(local){
      system.dispose()
      scene.remove(local,nearby)
      nearby.geometry.dispose()
      nearby.material.dispose()
    }
    for (const m of [mesh,stars]) {
      scene.remove(m)
      m.geometry.dispose()
      m.material.dispose()
    }
    field.dispose()
    structure.dispose()
  }
  return {update,dispose,sun}
}
