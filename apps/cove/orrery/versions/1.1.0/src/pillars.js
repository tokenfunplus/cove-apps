import {crossing} from './nebula.js'
import * as T from './three.js'
import { nir, optical, masks, veil } from './pillars-data.js'

// The telescope images share a reference tangent plane. Relief, distance between
// the clouds and stellar parallax are illustrative, not astrometric measurements.
const shader = `
  uniform sampler2D nearIR, visibleLight, columns, veil;
  uniform float band;
  uniform vec3 mask;
  varying vec2 atlas;

  vec3 film(vec2 st) {
    vec3 h = texture2D(visibleLight, st).rgb;
    vec3 n = texture2D(nearIR, st).rgb;
    // Preserve narrow emission rims while suppressing the diffuse veil.
    float dust = smoothstep(-.17,.12,n.r-n.b);
    vec3 mineral = pow(n,vec3(1.62,1.79,1.85))*vec3(1.25,1.14,1.19);
    vec3 blue = pow(n,vec3(1.78,1.76,1.81));
    vec3 gas = vec3(blue.r*.83, blue.g*.59 + blue.b*.43, blue.b*.9);
    vec3 infrared = mix(gas,mineral,dust);
    infrared += smoothstep(.48,.98,n.r)*dust*vec3(.1,.08,.08);
    vec3 optical = pow(h,vec3(1.39,1.56,1.45))*vec3(1.24,1.10,1.14);
    return mix(optical,infrared,band);
  }
  float border(vec2 p) {
    vec2 xy = vec2(900.,870.)*p;
    float d = 511. - xy.x + .762*xy.y;
    float aperture = smoothstep(0.,104.,d)*smoothstep(0.,143.,xy.x);
    aperture *= 1.-smoothstep(684.,869.,xy.y);
    aperture *= 1.-smoothstep(764.,898.,xy.x);
    // Roll the lower corners into the surrounding sky before the sensor boundary.
    aperture *= smoothstep(0.,45.,xy.y);
    aperture *= smoothstep(0.,111.,xy.x - .74*(xy.y-695.));
    return aperture;
  }
`

const shellVertex = `
  varying vec2 atlas;
  void main() {
    atlas = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const cloudFragment = shader + `
  void main() {
    vec3 a = texture2D(columns, atlas).rgb;
    float shape = dot(mask,a);
    float sky = border(vec2(atlas.x, 1.-atlas.y));
    if(shape * sky < .004) discard;
    gl_FragColor = vec4(film(atlas),shape * sky);
  }
`

const skyFragment = shader + `
  void main() {
    vec2 uv = vec2(atlas.x,1.-atlas.y);
    vec3 layers = textureLod(columns,atlas,3.).rgb;
    float cutout = smoothstep(.02,.82,max(layers.r,max(layers.g,layers.b)));
    vec2 p=uv-vec2(.51,.41);
    float extent = exp(-dot(p,p)*7.);
    vec2 st = vec2(atlas.x,atlas.y*.5);
    vec3 iris = texture2D(veil,st).rgb;
    vec3 opt = texture2D(veil,st+vec2(0.,.5)).rgb;
    vec3 back = mix(pow(opt,vec3(1.55,1.6,1.45)),pow(iris,vec3(1.8,1.68,1.93)),band);
    back.g += band*.32*back.b;
    vec3 lit = film(atlas);
    float detail = max(max(lit.r,lit.b),lit.g);
    float gain = mix(.47,1.05,extent) * (1.-band*.16);
    vec3 c = lit*gain;
    c *= 1.-.1*band*smoothstep(.18,.74,detail);
    gl_FragColor=vec4(mix(c,back*gain,cutout),border(uv));
  }
`

const starsVertex = `
  attribute vec3 tint;
  attribute float size;
  attribute float phase;
  varying vec3 ray;
  varying float extent;
  uniform float clock, magnification;
  void main() {
    vec4 pos = modelViewMatrix*vec4(position,1.);
    float k = 9./max(-pos.z,1.);
    gl_Position = projectionMatrix*pos;
    gl_PointSize=clamp(size*k*sqrt(magnification),1.,224.);
    extent=gl_PointSize;
    ray=tint*(.91+.09*sin(clock*.7+phase));
  }
`

const starsFragment = `
  varying vec3 ray;
  varying float extent;
  void main() {
    vec2 p = 2.*gl_PointCoord-1.;
    float r = length(p);
    if(r>1.) discard;
    float intensity;
    if(extent>24.){
      float spoke=min(abs(p.x),abs(.5*abs(p.x)-.866025*abs(p.y)));
      float core=1.45*exp(-r*r*1230.);
      float halo=.64*exp(-r*10.)+.115*exp(-r*3.);
      float beams=.84*exp(-spoke*extent*.72-r*3.35);
      intensity = (core+beams+halo)*(1.-smoothstep(.74,1.,r));
    }else{
      intensity = exp(-r*r*4.);
    }
    gl_FragColor = vec4(ray*intensity,1.);
  }
`

function starField(clock, magnification) {
  let seed = 4813
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const positions=[], tints=[], phases=[], sizes=[]
  const add=(x,y,z,size,strength,warm)=>{
    const d=1-z/9
    positions.push(x*d,y*d,z)
    sizes.push(size)
    phases.push(random()*6.28)
    const rgb=warm?[1.37,.88,.51]:[.69,.88,1.29]
    for(const c of rgb)tints.push(c*strength)
  }
  for(let i=0;i<20800;i++){
    const x=26*random()-13, y=16*random()-8
    const power=random()**5
    const z=random()<.78?-6*random()-1:2.6*random()
    add(x,y,z,1.35+power*4,.18+power*.83,random()<.38)
  }
  // Foreground points make the differential motion of the clouds apparent.
  for(const [x,y,z,s,w] of [[-3.85,-.76,1.64,115,0],[2.47,1.47,1.91,156,0],
    [3.56,-.12,1.4,116,0],[-2.99,1.67,.63,79,1],[3.05,-1.65,.43,57,1],
    [.88,2.24,-1.54,99,1],[-4.22,1.47,-.45,55,1],[-2.59,-1.77,-.72,83,0]]){
    add(x,y,z,s,1.35,w)
  }
  const geo=new T.BufferGeometry()
  for(const [key,v,n] of [['position',positions,3],['phase',phases,1],['tint',tints,3],['size',sizes,1]]){
    geo.setAttribute(key,new T.Float32BufferAttribute(v,n))
  }
  const points=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{clock,magnification},vertexShader:starsVertex,fragmentShader:starsFragment,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false
  }))
  points.renderOrder=7
  return points
}

// Each column has its own swept spine. Axial cross sections swell along the
// lobes of the dust clouds and taper at the ionized tips. Back-projecting the
// vertices onto the camera rays preserves the telescope registration at rest.
function cloudSheet(region, depth) {
  const [x0,y0,x1,y1]=region
  const geometry = x0===0 ? new T.PlaneGeometry(1,1) : new T.PlaneGeometry(1,1,Math.ceil((x1-x0)/4), Math.ceil((y1-y0)/4))
  const {position,uv}=geometry.attributes
  const angle=.378, c=Math.cos(angle), s=Math.sin(angle)
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    const x=x0+(x1-x0)*u, y=y0+(y1-y0)*v
    const a=(x-439)*.01, b=(309-y)*.01, z=depth(x,y),scale=1-z/9
    position.setXYZ(i,(a*c-b*s)*scale,(a*s+b*c)*scale,z)
    uv.setXY(i,x/900,1-y/870)
  }
  return geometry
}
const bulge = (x,y,xc,yc,w,h) => Math.exp(-(((x-xc)/w)**2+((y-yc)/h)**2))

export function pillars(scene,camera) {
  const group=new T.Group()
  group.name='M16'
  scene.add(group)
  const loader = new T.TextureLoader()
  const textures = [nir,optical,masks,veil].map(src=>loader.load(src))
  const clock={value:0}, magnification={value:1}, band={value:1}
  function layer(region, depth, channel, order) {
    const mat=new T.ShaderMaterial({
      uniforms:{nearIR:{value:textures[0]}, visibleLight:{value:textures[1]},
        veil:{value:textures[3]},columns:{value:textures[2]},mask:{value:new T.Vector3(...channel)},band},
      vertexShader:shellVertex,fragmentShader:order===0?skyFragment:cloudFragment,
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
    })
    const mesh=new T.Mesh(cloudSheet(region,depth),mat)
    mesh.renderOrder=order
    group.add(mesh)
  }
  layer([0,0,900,870],()=>-.73,[0,0,0],0)
  layer([419,268,704,838],(x,y)=>-.43+.22*bulge(x,y,625,418,55,144)
    +.31*bulge(x,y,560,655,115,159),[0,0,1],1)
  layer([366,134,612,695],(x,y)=>-.08+.25*bulge(x,y,531-.189*(y-225),372,56,188)
    +.12*bulge(x,y,457,553,84,102),[0,1,0],2)
  layer([139,0,514,735],(x,y)=>.14+.32*bulge(x,y,337-.20*(y-100),205,85,194)
    +.56*bulge(x,y,306,486,122,125)+.09*bulge(x,y,360,96,57,46),[1,0,0],3)
  group.add(starField(clock,magnification))
  let journey
  return {
    update({time=0,yaw=0,pitch=0,zoom=1,infrared=1,aspect=1,passage=0}) {
      const scale = T.MathUtils.clamp(zoom,.65,4)
      const angle = .231*Math.tanh(yaw*1.9)
      const tilt = .179*Math.tanh(pitch*2.4)
      const height=Math.max(5.48,5.25/aspect)/scale
      const pan=1-1/Math.max(1,scale)
      const cx=angle*pan*9.7, cy=tilt*pan*14.6
      camera.near=.06
      camera.far=60
      camera.aspect=aspect
      camera.fov = 360/Math.PI*Math.atan(height/18)
      camera.position.set(cx+9*Math.sin(angle)*Math.cos(tilt),cy+9*Math.sin(tilt),9*Math.cos(angle)*Math.cos(tilt))
      camera.lookAt(cx,cy,0)
      camera.updateProjectionMatrix()
      band.value=Number(infrared)
      group.visible=passage<.135
      if(passage>0)journey??=crossing(scene,textures,band)
      journey?.update(passage,aspect,scale,yaw,pitch)
      clock.value=time
      magnification.value=scale*Math.min(1,.42+.58*aspect)
    },
    dispose(){
      journey?.dispose()
      scene.remove(group)
      for(const child of group.children) {
        child.geometry.dispose()
        child.material.dispose()
      }
      for(const tex of textures)tex.dispose()
      group.clear()
    }
  }
}
