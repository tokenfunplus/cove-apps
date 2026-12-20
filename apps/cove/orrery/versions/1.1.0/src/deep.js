import * as T from './three.js'
import {fields} from './deep-data.js'

export const deepObjects = {
  rho: ['Rho Ophiuchi','蛇夫座 ρ 云区','Stellar nursery','恒星摇篮',
    'Follow the red jets through the dark clouds. Young stars launch these streams of gas. A brighter star below has hollowed out the golden cavity.',
    '沿暗云寻找红色喷流。它们是新生恒星抛出的气体。下方一颗更亮的恒星在尘埃中吹出了金色空腔。'],
  ring: ['Southern Ring Nebula','南环星云','Planetary nebula','行星状星云',
    'Just below and left of the bright central star is a faint companion. It shed at least eight shells of gas and dust over thousands of years.',
    '中央亮星左下方藏着一颗暗淡的伴星。几千年来，这颗伴星向外抛出了至少八层气体和尘埃。'],
  cliffs: ['Cosmic Cliffs','宇宙悬崖','Stellar nursery','恒星摇篮',
    'Trace the ridgeline where blue meets amber. Hot stars above the frame have carved a cavity here with ultraviolet radiation and stellar winds.',
    '沿蓝色与琥珀色交界处追踪山脊。画面上方还有一些炽热的恒星。它们的紫外辐射和恒星风在云中侵蚀出一片空腔。'],
  casa: ['Cassiopeia A','仙后座 A','Supernova remnant','超新星遗迹',
    'The pink and orange knots are debris from a star that exploded. Its expanding shell is catching up with gas the star shed before the blast.',
    '粉红与橙色的团块来自一颗爆炸的恒星。向外膨胀的壳层正追上恒星在爆炸前抛出的气体。'],
  phantom: ['Phantom Galaxy','幻影星系','Spiral galaxy','螺旋星系',
    'Follow the spiral arms inward to a dense cluster of stars. Webb maps the dust between them in infrared, while Hubble reveals the starlight.',
    '沿旋臂向内寻找密集的中央星团。韦伯用红外波段勾勒星际尘埃，哈勃则记录了可见光中的星光。'],
  quintet: ['Stephan’s Quintet','斯蒂芬五重星系','Galaxy group','星系群',
    'The galaxy on the left lies much closer to us. In the distant group on the right, red and gold trace shock waves from a galactic collision.',
    '左边的星系离我们近得多。右方较远的星系群中，红色与金色勾勒出星系高速碰撞激起的冲击波。'],
  cartwheel: ['Cartwheel Galaxy','车轮星系','Ring galaxy','环状星系',
    'Find the bright inner ring and the outer rim dotted with young stars. Both rings are expanding after a smaller galaxy tore through the disk.',
    '找到明亮的内环和点缀着年轻恒星的外环。一个较小的星系高速穿过星系盘，激起两道仍在向外扩张的圆环。'],
  smacs: ['Webb’s First Deep Field','韦伯首幅深场','Gravitational lens','引力透镜',
    'Look for thin arcs around the bright central galaxy. The mass of cluster SMACS 0723 bends light from more distant galaxies into stretched images.',
    '在中央亮星系周围寻找细长的弧线。星系团 SMACS 0723 的引力使来自更遥远星系的光线弯曲，拉长了它们的影像。']
}

// Coordinates run from the top left of each registered image. The profiles
// model depth for navigation only. Pixel values do not encode distance.
function profile(id,x,y) {
  const hill=(a,b,w,h,s=0)=>Math.exp(-(((x-a)/w)**2+((y-b-s*(x-a))/h)**2))
  const ring=(a,b,w,h,s)=>Math.exp(-(((Math.hypot((x-a)/w,(y-b-s*(x-a))/h)-1)/.35)**2))
  switch(id){
    case 'rho': return .94*hill(.46,.62,.35,.16,-.5)+.71*hill(.71,.26,.14,.33,.8)-.58*hill(.54,.6,.14,.15)
    case 'ring': return .83*ring(.495,.49,.15,.18,.38)+.44*hill(.495,.49,.25,.29)-.22
    case 'cliffs': return .5*Math.tanh((y-.39+.13*Math.cos(6.28*x)+.06*Math.cos(13*x))*14)
      +.46*hill(.26,.59,.06,.28,-.6)+.54*hill(.47,.48,.09,.18)+.69*hill(.82,.57,.11,.32,.3)
    case 'casa': return .72*ring(.43,.47,.32,.26,.01)+.57*hill(.33,.32,.2,.18)-.38*hill(.39,.6,.16,.09)
    case 'phantom': return .74*hill(.437,.515,.12,.17)-1.13*(x-.5)+.23*Math.sin(16*Math.hypot(x-.437,.63*(y-.515)))
    case 'quintet': return 1.77*hill(.329,.439,.155,.084,.31)+.8*hill(.57,.538,.08,.09)
      -.57*hill(.56,.29,.13,.13)+.66*hill(.49,.8,.06,.07)-.16
    case 'cartwheel': return 1.12*hill(.155,.455,.075,.079,-.26)-.59*hill(.23,.292,.072,.08)
      +.52*hill(.591,.55,.12,.15,-.42)+.42*ring(.63,.52,.219,.28,-.34)+.85*(y-.55)
    case 'smacs': return .78*hill(.52,.5,.1,.09,-.34)-.27
  }
}

// Vertical field and minimum horizontal coverage, in scene units.
const framing={
  rho:[6.95,6.1],ring:[6.15,5.45],cliffs:[6.55,6.7],casa:[7.95,6.35],
  phantom:[6.95,6.8],quintet:[8.75,7.5],cartwheel:[7.65,8.35],smacs:[6.9,6.4]
}

const surfaceVertex = `
  varying vec2 atlas;
  uniform sampler2D picture;
  uniform float relief;
  void main(){
    atlas=uv;
    vec3 haze=textureLod(picture,uv,5.9).rgb;
    float z=position.z+relief*dot(haze,vec3(.44,.36,.2));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*(1.-z/9.),z,1.);
  }`
const surfaceFragment = `
  varying vec2 atlas;
  uniform sampler2D picture;
  uniform float contrast;
  void main(){
    vec2 p=2.*atlas-1.;
    vec2 edge=smoothstep(vec2(0.),vec2(.245),1.-abs(p));
    float fade=edge.x*edge.y*(1.-smoothstep(.79,1.26,length(p)));
    vec3 rgb=texture2D(picture,atlas).rgb;
    gl_FragColor=vec4(pow(rgb,vec3(contrast))*fade,1.);
  }`

// Restore compact sources captured separately from the diffuse emission.
// Each patch retains its measured angular size and an individual depth.
function sources(spots,w,h,width,rand) {
  const positions=[],coords=[],indices=[]
  for(const [x,y,r] of spots){
    const z=rand()<.21?-.5-2.6*rand():.31+2.23*rand()
    const i=positions.length/3
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const u=(x+a*r)/w,v=(y+b*r)/h
      coords.push(u,1-v)
      positions.push((u-.5)*width,(.5-v)*10,z)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  geo.setIndex(indices)
  return geo
}

function stars(rand,clock,scale) {
  const points=[],color=[],phase=[]
  for(let i=0;i<15500;i++){
    const z=rand()<.76?-1-rand()*6:rand()*3.5
    const s=1-z/9, mag=.15+.9*rand()**6
    points.push((rand()-.5)*34*s,(rand()-.5)*24*s,z)
    phase.push(rand()*6.28)
    const rgb=rand()<.33?[1.2,.84,.59]:[.66,.85,1.15]
    for(const c of rgb)color.push(c*mag)
  }
  const geo=new T.BufferGeometry()
  for(const [key,data,n] of [['position',points,3],['tint',color,3],['phase',phase,1]]){
    geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
  }
  const material=new T.ShaderMaterial({
    uniforms:{clock,scale},transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 tint;
      attribute float phase;
      uniform float clock,scale;
      varying vec3 light;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        light=tint*(.83+.16*sin(clock*.76+phase));
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((1.7+3.*tint.y)*9./(-p.z)*sqrt(scale),1.,13.);
      }`,
    fragmentShader:`
      varying vec3 light;
      void main(){
        vec2 v=gl_PointCoord*2.-1.;
        gl_FragColor=vec4(light*exp(-5.*dot(v,v)),1.);
      }`
  })
  return new T.Points(geo,material)
}

export function deep(scene,camera,id){
  const [w,h,background,foreground,spots]=fields[id]
  const width=10*w/h
  const group=new T.Group()
  const loader=new T.TextureLoader()
  const textures=[background,foreground].map(data=>loader.load(data))
  const clock={value:0},scale={value:1}
  let seed=w*h
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const geo=new T.PlaneGeometry(width,10,Math.round(width*21),210)
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
    position.setZ(i,.85*profile(id,uv.getX(i),1-uv.getY(i)))
  }
  // Perspective-correct projection matches the telescope image at rest.
  for(const [i,geometry] of [geo,sources(spots,w,h,width,rand)].entries()){
    const mat=new T.ShaderMaterial({
      uniforms:{picture:{value:textures[i]},relief:{value:i===1 ? 0 : id==='smacs' ? .15 : .31},
        contrast:{value:i===1?1:id==='cliffs'||id==='phantom'?1.22:1.065}},
      vertexShader:surfaceVertex,fragmentShader:surfaceFragment,
      side:T.DoubleSide,forceSinglePass:true,transparent:i===1,depthTest:i===0,depthWrite:i===0,
      blending:i===1?T.AdditiveBlending:T.NormalBlending
    })
    const mesh=new T.Mesh(geometry,mat)
    group.add(mesh)
  }
  group.add(stars(rand,clock,scale))
  scene.add(group)
  return {
    update({yaw=0,pitch=0,zoom=1,aspect=1,time=0}){
      const factor=T.MathUtils.clamp(zoom,.65,4)
      const [v,h]=framing[id]
      const height=Math.max(v,h/aspect)/factor
      const angle=.228*Math.tanh(yaw*1.86),tilt=.168*Math.tanh(pitch*2.36)
      const pan=1-1/Math.max(1,factor)
      // Reduce camera rotation while panning at high zoom to avoid grazing angles.
      const cx=angle*pan*width*1.83,cy=tilt*pan*24
      camera.near=.06
      camera.far=70
      camera.aspect=aspect
      camera.fov=360/Math.PI*Math.atan(height/18)
      const a=angle-cx*.083+.016*Math.sin(.29*time)/factor
      const b=tilt-cy*.083+.008*Math.sin(.43*time)/factor
      camera.position.set(cx+9*Math.sin(a)*Math.cos(b),cy+9*Math.sin(b),9*Math.cos(a)*Math.cos(b))
      camera.lookAt(cx,cy,0)
      camera.updateProjectionMatrix()
      scale.value=factor*Math.min(1,aspect)
      clock.value=time
    },
    dispose(){
      scene.remove(group)
      for(const obj of group.children){obj.geometry.dispose();obj.material.dispose()}
      group.clear()
      for(const tex of textures)tex.dispose()
    }
  }
}
