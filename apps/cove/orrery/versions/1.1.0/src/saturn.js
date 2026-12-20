import * as T from './three.js'
import {texture,releaseTexture,bands,seeded,sphere} from './solar.js'
import {smooth} from './ring-path.js'
import {encounter,moonCenter,moonRadius} from './encounter.js'
import {enceladus} from './enceladus.js'
import {ice} from './ice.js'
const vec=(...v)=>new T.Vector3(...v)
const val=value=>({value})
const vertex=`
varying vec3 point,norm;
varying vec2 st;
void main(){
  point=(modelMatrix*vec4(position,1.)).xyz;
  norm=normalize(mat3(modelMatrix)*normal);st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`
function sphereGas(scene,light,noise){
  const u={sun:val(light),surface:val(texture('saturn')),grain:val(noise),band:val(bands()),spin:val(0)}
  const mat=new T.ShaderMaterial({
    vertexShader:vertex,uniforms:u,fragmentShader:`
    varying vec3 point;varying vec2 st;
    uniform vec3 sun;
    uniform sampler2D surface,grain,band;
    uniform float spin;
    float n(vec2 p){return texture2D(grain,p/256.).r-.5;}
    void main(){
      vec3 N=normalize(point*vec3(1.,1.202,1.)),V=normalize(cameraPosition-point);
      float edge=1.-clamp(dot(N,V),0.,1.),lat=point.y;
      float l=dot(N,sun);
      vec2 uv=st+vec2(spin,0.);
      // Perturb the cloud layer in the direction of the zonal winds.
      vec2 p=vec2((uv.x+sin(lat*31.)*.008)*158.,lat*178.);
      vec2 q=p+vec2(n(p*.11+3.3),n(p*.21))*.98;
      float f=n(q)*.54+n(q*2.36)*.28+n(q*5.11)*.13+n(q*13.3)*.08;
      float y=lat+.009*f+.001*n(q*17.);
      vec3 gas=texture2D(surface,uv+vec2(.002*f,.0024*f)).rgb;
      float haze=sin(37.*y+sin(y*18.))*.047+sin(144.*y+sin(y*66.)*2.)*.049+sin(y*346.)*.018+sin(y*733.)*.009;
      float shade=.93+haze+.123*f+.018*n(vec2(.2*p.x,p.y*5.));
      gas=mix(vec3(.115,.143,.201),vec3(1.,.784,.496),smoothstep(.28,.92,gas.r))*.35+gas*.67;
      gas=clamp((gas-.69)*1.38+.674,.04,1.2)*shade;
      float cloud=smoothstep(.70,.91,abs(y));
      gas=mix(gas,gas*vec3(.59,.78,.99),cloud);
      float facing=smoothstep(-.24,.86,l);
      vec3 night=gas*vec3(.015,.026,.061)*(.67+.5*abs(y));
      vec3 day=gas*vec3(1.058,.908,.817)*pow(max(l,0.),.60);
      float penumbra=smoothstep(-.12,.08,l);
      vec3 col=night+day+gas*vec3(.142,.099,.064)*penumbra;
      // Occlusion from the translucent rings on the southern hemisphere.
      if(point.y*sun.y<0.){
        float r=length(point-point.y*sun/sun.y);
        float opacity=texture2D(band,vec2(clamp((r-1.18)/1.17,0.,1.),.5)).a;
        col*=1.-.84*opacity*smoothstep(1.18,1.23,r)*(1.-smoothstep(2.3,2.35,r));
      }
      col+=gas*vec3(.026,.038,.055)*(1.-facing)*exp(-abs(lat)*4.);
      col+=vec3(.079,.193,.361)*pow(edge,4.)*(1.-facing);
      col+=vec3(1.,.689,.398)*(pow(edge,3.)*.35+pow(edge,13.)*.88)*smoothstep(-.1,.87,l);
      col+=vec3(.28,.48,.76)*pow(edge,23.)*.58;
      gl_FragColor=vec4(col,1.);
    }`})
  const mesh=new T.Mesh(new T.SphereGeometry(1,216,144),mat)
  mesh.scale.y=.912;scene.add(mesh)
  const rim=new T.Mesh(mesh.geometry,new T.ShaderMaterial({
    uniforms:u,vertexShader:vertex,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    fragmentShader:`varying vec3 point;
    uniform vec3 sun;
    void main(){
      vec3 a=cameraPosition*vec3(1.,1.09649,1.),w=normalize(point*vec3(1.,1.09649,1.)-a);
      vec3 n=a-dot(a,w)*w;
      float h=max(0.,length(n)-1.);
      float l=smoothstep(-.35,.97,dot(normalize(n),sun));
      float power=.48*exp(-164.*h)+.143*exp(-49.*h)+.023*exp(-16.*h);
      gl_FragColor=vec4(mix(vec3(.074,.245,.54),vec3(1.,.52,.165),l)*power,1.);
    }`
  }))
  rim.scale.copy(mesh.scale).multiplyScalar(1.18);scene.add(rim)
  return u
}
function rings(scene,light,noise){
  const uniforms={band:val(bands()),sun:val(light),grain:val(noise),flow:val(0),depth:val(0)}
  const shell=new T.Mesh(new T.RingGeometry(1.18,2.35,640).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms,vertexShader:vertex,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    fragmentShader:`
    varying vec3 point;
    uniform vec3 sun;
    uniform sampler2D band,grain;
    uniform float flow,depth;
    void main(){
      float r=length(point.xz),f=dot(point,sun);
      float occlusion=length((point-f*sun)*vec3(1.,1.096,1.));
      float lit=f<0.?smoothstep(.971,1.046,occlusion):1.;
      vec3 v=cameraPosition-point;
      float d=length(v);v/=d;
      float a=atan(point.x,point.z)-flow;
      vec2 pos=vec2(a*2.,r);
      vec4 base=texture2D(band,vec2((r-1.18)/1.17,.5));
      float coarse=texture2D(grain,pos*vec2(2.,74.)).r;
      float t=texture2D(grain,pos*vec2(17.,29.)).r;
      float salt=texture2D(grain,pos*vec2(61.,100.)).r;
      float fleck=texture2D(grain,pos*vec2(2.4,3.4)).r;
      float grainLight=.717+.31*t+.18*coarse+.19*(salt-.5)+.21*(fleck-.5);
      grainLight+=.12*(sin(r*91.)*.62+sin(123.*r+.45)*.32);
      grainLight-=.21*smoothstep(2.305,2.318,r);
      grainLight*=1.-.17*(1.-smoothstep(.0,.017,abs(r-1.658)));
      float back=pow(max(0.,dot(v,-sun)),7.);
      float reflection=pow(max(0.,dot(v,reflect(-sun,vec3(0.,1.,0.)))),8.);
      float forward=smoothstep(.02,.87,point.z/r);
      vec3 pearl=mix(vec3(.665,.745,.865),vec3(1.12,.989,.845),smoothstep(-.26,.81,point.x/r));
      vec3 color=base.rgb*pearl*grainLight;
      color*=.838+.089*forward+.137*abs(point.x/r);
      float sparkle=pow(max(0.,dot(normalize(point),normalize(vec3(-.64,0.,.86)))),30.);
      color+=vec3(1.,.851,.685)*sparkle*(.25+.57*fleck)*(.49+salt);
      color+=vec3(1.,.668,.28)*(.29*back+.51*reflection);
      color=mix(color*vec3(.074,.142,.289),color,lit);
      float alpha=base.a*(.91+.18*coarse);
      float perspective=1.-smoothstep(.022,.13,abs(v.y));
      alpha=mix(alpha,pow(alpha,.63),perspective);
      alpha*=mix(1.,smoothstep(.022,.35,d),smoothstep(.3,.87,depth));
      gl_FragColor=vec4(color,clamp(alpha,0.,1.));
    }`
  }))
  scene.add(shell);return uniforms
}
// Film-plane scatter beyond a distant sun, plus an elliptical limb test for eclipses.
function glare(scene){
  const u={source:val(new T.Vector2()),ratio:val(1),power:val(0)}
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthTest:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 screen;
    void main(){screen=position.xy;gl_Position=vec4(position.xy,.999999,1.);}`,
    fragmentShader:`
    varying vec2 screen;
    uniform float power,ratio;uniform vec2 source;
    void main(){
      vec2 p=(screen-source)*vec2(ratio,1.)*.5;
      float r=length(p);
      float rays=.78+.28*sin(atan(p.y,p.x)*37.+.45*sin(atan(p.y,p.x)*14.));
      float k=exp(-r*7.1)*.148+exp(-r*26.)*.556+exp(-r*87.)*(1.75+rays*.86);
      float line=exp(-abs(p.y)*856.)*(.32*exp(-abs(p.x)*5.)+.51*exp(-abs(p.x)*25.));
      float crown=exp(-r*14.)*(.36+.2*rays);
      vec3 sun=vec3(1.,.493,.139)*(k+crown)+vec3(1.,.87,.68)*line;
      sun+=vec3(1.,.9,.63)*(1.-smoothstep(.004,.008,r))*2.;
      vec2 a=screen*vec2(ratio,1.)*.5;
      vec2 c=source*vec2(ratio,1.)*.5;
      float ghost=exp(-length(a+c*.44)*36.)+.4*exp(-length(a+c*.71)*19.);
      sun+=vec3(.04,.075,.101)*ghost;
      gl_FragColor=vec4(sun*power,1.);
    }`
  }))
  plane.renderOrder=50;plane.frustumCulled=false
  scene.add(plane)
  const direction=vec(.211,.014,-1).normalize(),solarRay=vec(),eye=vec(),screen=vec()
  return (camera,aspect,depth)=>{
    solarRay.copy(direction);solarRay.y/=.912;solarRay.normalize()
    eye.copy(camera.position);eye.y/=.912
    const offset=eye.dot(solarRay)
    const h=offset>0?2:eye.addScaledVector(solarRay,-offset).length()
    screen.copy(direction).multiplyScalar(210).add(camera.position).project(camera)
    const visibility=smooth(.977,1.049,h)*(1-smooth(.94,1.68,Math.max(Math.abs(screen.x),Math.abs(screen.y))))
    plane.visible=visibility>.0001&&Math.abs(screen.z)<1
    u.source.value.set(screen.x,screen.y)
    u.ratio.value=aspect
    u.power.value=visibility*(1.18-.25*depth)
  }
}
function heavens(scene){
  const dome=new T.Mesh(new T.SphereGeometry(275,100,64),new T.ShaderMaterial({
    vertexShader:vertex,uniforms:{sky:val(texture('sky'))},side:T.BackSide,depthWrite:false,
    fragmentShader:`varying vec2 st; uniform sampler2D sky;
    void main(){
      vec3 s=texture2D(sky,st).rgb;
      vec3 c=pow(s,vec3(1.57,1.54,1.4))*vec3(.37,.513,.817);
      gl_FragColor=vec4(c+vec3(.002,.005,.012),1.);
    }`
  }))
  const target=vec(-.284,-.112,-1).normalize()
  dome.quaternion.setFromUnitVectors(vec(0,-.482,-.876).normalize(),target)
  dome.rotateOnWorldAxis(target,-.46);dome.renderOrder=-2;scene.add(dome)
  const rand=seeded(812)
  const points=[],colors=[],s=[]
  for(let i=0;i<104000;i++){
    const a=rand()*Math.PI*2,y=2*rand()-1,r=Math.sqrt(1-y*y)
    points.push(r*Math.cos(a)*180,y*180,r*Math.sin(a)*180)
    const m=rand()
    s.push(.44+rand()*.89+2.72*m**9+32*m**113)
    colors.push(...(rand()>.18?[.61+rand()*.29,.84,1]:[1,.78,.59]))
  }
  const g=new T.BufferGeometry()
  for(const [k,p,z] of [['position',points,3],['tone',colors,3],['radius',s,1]])g.setAttribute(k,new T.Float32BufferAttribute(p,z))
  const stars=new T.Points(g,new T.ShaderMaterial({
    uniforms:{dpr:val(Math.min(devicePixelRatio,2))},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`attribute vec3 tone;attribute float radius;varying float size;uniform float dpr;varying vec3 tint;
    void main(){tint=tone;size=radius;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=radius*dpr;}`,
    fragmentShader:`varying float size;varying vec3 tint;
    void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);
      float small=pow(max(0.,1.-r),1.55)*min(.86,size*.45);
      float large=2.5*exp(-r*r*352.)+.37*exp(-r*9.)+.058*exp(-r*3.)+.09*exp(-min(abs(p.x),abs(p.y))*140.-r*6.);
      gl_FragColor=vec4(tint*mix(small,large,smoothstep(3.,10.,size)),1.);}`
  }))
  stars.renderOrder=-1;scene.add(stars)
}
export function saturn(scene,camera){
  const light=vec(.904,.32,-.164).normalize(),rand=seeded(9311)
  const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>rand()*256),256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
  noise.generateMipmaps=true;noise.needsUpdate=true
  heavens(scene)
  const planet=sphereGas(scene,light,noise),disk=rings(scene,light,noise),flare=glare(scene)
  const moon=sphere('moon',light,false)
  moon.scale.setScalar(.122);moon.rotation.set(-.9,1.5,.34)
  scene.add(moon)
  const satellite=enceladus(scene)
  const south=satellite.group
  south.position.set(...moonCenter)
  south.scale.setScalar(moonRadius)
  const moonlight=vec(-.82,.31,.38).normalize()
  const labels=[{key:'enceladus',point:south.position}]
  const field=ice(scene,light)
  const lookAt=vec()
  function update(pose){
    const {time,aspect}=pose
    const {x,y,z,heading,look,roll,fov,shift,rise,leg,bank}=encounter(pose)
    const d=Math.min(leg,1)*(1-smooth(1.04,1.36,leg))
    const flow=time*.014
    // Let the morning light reach the near hemisphere as the rings come into view.
    light.set(.904,.32,.093-.35*(1-smooth(.05,5.5,time))*(1-bank)).normalize()
    camera.position.set(x,y,z)
    camera.fov=fov;camera.near=.006*(1-bank)+.00025;camera.far=420
    lookAt.set(-Math.sin(heading)*Math.cos(look),-Math.sin(look),-Math.cos(heading)*Math.cos(look))
    camera.lookAt(lookAt.add(camera.position));camera.rotateZ(roll)
    camera.setViewOffset(1000*aspect,1000,-shift*1000*aspect,rise*1000,1000*aspect,1000)
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    disk.flow.value=flow;disk.depth.value=d
    planet.spin.value=time*.0018
    moon.position.set(-2.44*Math.cos(.013*time),.162,-2.76-2.2*Math.sin(.013*time))
    // Use the same compressed satellite scale as the distant overview,
    // then resolve the moon to its flyby scale as the ring fills the view.
    south.scale.setScalar(moonRadius*(.095+.905*smooth(.06,.72,leg)*(1-smooth(3.35,4,leg))))
    moonlight.set(-.82,.31-.665*smooth(2,2.82,leg)*(1-smooth(3.2,4,leg)),.38).normalize()
    satellite.update(time,moonlight,smooth(1.25,1.95,leg)*(1-smooth(3,3.48,leg)))
    flare(camera,aspect,d)
    field.update({camera,time,depth:d,aspect,flow})
  }
  // Pick only visible ring material. Test the oblate planet in unit-sphere space.
  const ray=new T.Raycaster(),point=vec(),from=vec(),to=vec()
  function onRing(x,y){
    ray.setFromCamera({x,y},camera)
    const {origin,direction}=ray.ray
    if(Math.abs(direction.y)<1e-6)return false
    const t=-origin.y/direction.y
    if(t<=0)return false
    ray.ray.at(t,point)
    const r=point.length()
    if(r<1.18||r>2.35)return false
    from.copy(origin);from.y/=.912
    to.subVectors(point,from)
    const closest=T.MathUtils.clamp(-from.dot(to)/to.lengthSq(),0,1)
    return from.addScaledVector(to,closest).lengthSq()>1
  }
  return {update,onRing,labels,dispose(){
    scene.remove(south);satellite.dispose()
    field.dispose()
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    noise.dispose();releaseTexture('saturn')
  }}
}
