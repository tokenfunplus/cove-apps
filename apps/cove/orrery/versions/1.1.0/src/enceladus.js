import * as T from './three.js'
import {iceMap} from './enceladus-map.js'

// The Cassini and Voyager mosaic supplies photographed relief. Fine-scale
// slope, translucent ice and the vent positions are illustrative.
const vertex=`
varying vec3 local,world,smoothN;
varying vec2 st;
void main(){
  st=uv;
  local=position;smoothN=normalize(mat3(modelMatrix)*normal);
  world=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragment=`
varying vec3 local,world,smoothN;
varying vec2 st;
uniform vec3 light;
uniform sampler2D ice,grain;
float noise(vec3 p){
  vec3 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 uv=cell.xy+vec2(57.,87.)*cell.z+f.xy;
  vec2 m=texture2D(grain,(uv+.5)/256.).rg;
  return mix(m.r,m.g,f.z)-.5;
}
void main(){
  vec3 n=normalize(local),v=normalize(cameraPosition-world);
  vec3 N=normalize(smoothN);
  float lightCos=dot(N,light);
  float viewCos=clamp(dot(N,v),.0,1.);
  float edge=1.-viewCos;
  float a=texture2D(ice,st).r;
  float relief=clamp((a-.411)*2.85,-1.,1.1);
  float small=abs(noise(n*57.))+.55*noise(n*131.)+.36*noise(n*289.)+.22*noise(n*740.);
  float fleck=noise(n*2170.);
  float ridge=small-.18+.23*fleck;
  // Blend a broad surface normal with a derivative of the frozen crust.
  float h=.00106*relief+.00163*ridge;
  vec3 dx=dFdx(local),dy=dFdy(local);
  vec3 ax=normalize(dFdx(world)),ay=normalize(dFdy(world));
  vec3 slope=ax*dFdx(h)/max(.00001,length(dx))+ay*dFdy(h)/max(.00001,length(dy));
  vec3 normal=normalize(N-slope);
  float cosine=dot(normal,light);
  float lit=smoothstep(-.23,.36,lightCos);
  float diffuse=pow(max(0.,mix(cosine,lightCos,.62)),.62);
  float polar=smoothstep(.2,.95,-n.y);
  float blue=clamp(.19+polar*.3-.39*relief+.29*small,0.,1.);
  vec3 albedo=mix(vec3(1.,1.,.978),vec3(.48,.72,.92),blue);
  albedo*=clamp(1.+relief*.50+ridge*.15,.32,1.31);
  vec3 day=vec3(1.01,1.,.96)*diffuse*.94;
  vec3 bounce=vec3(.057,.085,.135)*(1.+.54*polar);
  vec3 col=albedo*(day*lit+bounce+vec3(.096,.16,.2)*lit);
  float spark=pow(max(0.,dot(normal,normalize(v+light))),65.);
  col+=vec3(.7,.88,1.)*spark*.30*lit;
  col+=vec3(.19,.54,.87)*pow(edge,3.7)*(.37+.51*lit);
  col+=vec3(.51,.81,.99)*pow(edge,14.)*(.46+.6*lit);
  float frost=exp(-dot(n.xz,n.xz)*9.)*smoothstep(.74,.91,-n.y);
  col+=vec3(.068,.15,.21)*albedo*frost;
  col=mix(col,.60+.45*(1.-exp(-max(vec3(0.),col-.6)*2.2)),step(.6,col));
  gl_FragColor=vec4(col,1.);
}`

function jets(uniforms){
  const origins=[],direction=[],params=[]
  let state=678
  const random=()=>{state=Math.imul(state,1664525)+1013904223|0;return (state>>>0)/4294967296}
  const vents=[
    [-.222,.142,-.36,.12,.38],[-.172,.11,-.168,.06,.33],
    [-.084,.178,-.098,.29,.64],[-.052,.176,-.21,.12,.39],
    [.037,.207,.086,.21,.37],[.090,.115,.249,.165,1.05],
    [.142,.117,.336,.17,.48],[.196,.067,.537,.22,.22],
    [-.018,-.102,.056,-.28,.79],[.11,-.119,.249,-.21,.32]
  ]
  for(const [x,z,ax,az,l] of vents){
    for(let j=0;j<2200;j++){
      const smoke=j<1370
      const s=.015+.34*random()**1.65
      const cx=random()+random()+random()-1.5
      const cz=random()+random()+random()-1.5
      const origin=new T.Vector3(x+cx*.018,-Math.sqrt(1.-x*x-z*z),z+cz*.012).normalize()
      origins.push(...origin.toArray())
      direction.push(ax+cx*s+.024*Math.sign(cz),-1,az+cz*s)
      params.push(random(),l*(.54+.88*random()),.075+.081*random(),(smoke?1:-1)*(.43+.57*random()))
    }
  }
  const g=new T.BufferGeometry()
  for(const [key,arr,n] of [['position',origins,3],['jet',direction,3],['seed',params,4]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  const points=new T.Points(g,new T.ShaderMaterial({
    uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
    attribute vec3 jet;
    attribute vec4 seed;
    uniform float clockTime,detail,density;
    varying float alpha,mist;
    void main(){
      float age=fract(seed.x+clockTime*seed.z);
      float t=age*(1.4-.4*age)*seed.y;
      vec3 p=position+jet*t;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float factor=density*length(modelMatrix[1].xyz)*projectionMatrix[1][1]/max(.001,-mv.z);
      mist=step(0.,seed.w);
      float size=mix(.0026,.018+t*.355,mist)*abs(seed.w)*factor;
      gl_PointSize=clamp(size,1.,156.);
      float edge=smoothstep(0.,.018,t)*(1.-smoothstep(.08,.94,age));
      edge*=.82+.50*sin(position.x*32.+position.z*14.);
      alpha=abs(seed.w)*edge*mix(.76,.037/(1.+3.*t),mist)*min(size*size,1.)*smoothstep(.0,.80,detail);
      alpha*=smoothstep(.0,.09,-mv.z/length(modelMatrix[1].xyz));
    }`,
    fragmentShader:`
    varying float alpha,mist;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float f=pow(max(0.,1.-dot(p,p)),3.);
      gl_FragColor=vec4(mix(vec3(.87,.96,1.),vec3(.49,.79,1.),mist),f*alpha);
    }`
  }))
  points.frustumCulled=false
  points.renderOrder=4
  return points
}

export function enceladus(scene){
  const group=new T.Group()
  scene.add(group)
  const map=new T.TextureLoader().load(iceMap)
  map.wrapS=T.RepeatWrapping
  map.anisotropy=4
  let state=274
  const data=new Uint8Array(256*256*2)
  for(let i=0;i<65536;i++){
    state=Math.imul(state,1664525)+1013904223|0
    data[i*2]=state>>>24
  }
  // The second channel is the next slice of the tiled volume.
  for(let i=0;i<65536;i++){
    const x=(i+57)&255,y=((i>>8)+87)&255
    data[2*i+1]=data[2*(y*256+x)]
  }
  const noise=new T.DataTexture(data,256,256,T.RGFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true
  const u={ice:{value:map},grain:{value:noise},light:{value:new T.Vector3()},clockTime:{value:0},detail:{value:0},density:{value:640}}
  const sphere=new T.Mesh(new T.SphereGeometry(1,208,144),new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:fragment}))
  const plumes=jets(u)
  group.add(sphere,plumes)
  return {group,update(time,light,detail){
    u.clockTime.value=time
    u.light.value.copy(light)
    u.detail.value=detail
    u.density.value=innerHeight*.5*Math.min(1.65,devicePixelRatio)
    plumes.visible=detail>.004
  },dispose(){
    group.removeFromParent()
    for(const obj of [sphere,plumes]){obj.geometry.dispose();obj.material.dispose()}
    map.dispose();noise.dispose()
  }}
}
