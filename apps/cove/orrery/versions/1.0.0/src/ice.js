import * as T from './three.js'

const tau=Math.PI*2
function noiseSource(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}

// Bake a seamless solid material. The normal channels are the local gradient of
// the same ridged noise field as the albedo, so a spinning rock has no UV seams.
function frost(){
  const rng=noiseSource(315)
  const N=48,values=new Float32Array(N*N*N),bytes=new Uint8Array(values.length*4)
  for(let n=3;n<=24;n*=2){
    const noise=Float32Array.from({length:n*n*n},()=>rng()*2-1)
    const amplitude=Math.pow(3/n,.54)
    for(let i=0;i<values.length;i++){
      const x=i%N*n/N,y=(i/N|0)%N*n/N,z=(i/(N*N)|0)*n/N
      const x0=x|0,y0=y|0,z0=z|0,x1=(x0+1)%n,y1=(y0+1)%n,z1=(z0+1)%n
      const f=x-x0,g=y-y0,h=z-z0
      const a=n*(y0+n*z0),b=n*(y1+n*z0),c=n*(y0+n*z1),d=n*(y1+n*z1)
      const q=((noise[a+x0]*(1-f)+noise[a+x1]*f)*(1-g)+(noise[b+x0]*(1-f)+noise[b+x1]*f)*g)*(1-h)+
              ((noise[c+x0]*(1-f)+noise[c+x1]*f)*(1-g)+(noise[d+x0]*(1-f)+noise[d+x1]*f)*g)*h
      values[i]+=amplitude*(Math.abs(q)-.255)
    }
  }
  const at=(x,y,z)=>values[(x+N)%N+N*((y+N)%N+N*((z+N)%N))]
  const encode=v=>Math.min(255,Math.max(0,128+v*120))
  for(let i=0;i<values.length;i++){
    const x=i%N,y=(i/N|0)%N,z=i/(N*N)|0
    bytes[4*i]=encode((at(x-1,y,z)-at(x+1,y,z))*1.92)
    bytes[4*i+1]=encode((at(x,y-1,z)-at(x,y+1,z))*1.92)
    bytes[4*i+2]=encode((at(x,y,z-1)-at(x,y,z+1))*1.92)
    bytes[4*i+3]=encode(values[i])
  }
  const tex=new T.Data3DTexture(bytes,N,N,N)
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
}
const shared=`
uniform vec3 lightDir;
uniform float clockT, orbital, azimuth, depth, pixelRatio;
float orbit(float a,float radius,float span){
  return mod(a-azimuth+orbital*pow(2.16/radius,1.5)+.5*span,span)-.5*span;
}
vec3 ringPoint(float a,float r,float h){
  return vec3(sin(azimuth+a)*r,h,cos(azimuth+a)*r);
}
float eclipse(vec3 center){
  float along=min(0.,dot(lightDir,center));
  return smoothstep(.92,1.03,length(center-lightDir*along));
}
`
const rockVertex=shared+`
attribute vec4 band;
attribute vec4 axis;
attribute float cavity;
uniform float span;
varying vec3 objectN,objectV,objectL,local;
varying vec3 factors;
varying float entropy;
vec3 spin(vec3 p,vec3 u,float c,float s){
  return p*c+cross(u,p)*s+u*(dot(u,p)*(1.-c));
}
void main(){
  float a=orbit(band.x,band.y,span);
  vec3 center=ringPoint(a,band.y,band.z);
  float turn=axis.w*6.28318+orbital+clockT*(.045+.21*fract(axis.w*7.2));
  float c=cos(turn),s=sin(turn);
  float farFade=1.-smoothstep(.345,.499,abs(a)/span);
  vec3 delta=center-cameraPosition;
  float d=length(delta);
  vec3 view=mat3(viewMatrix)*delta;
  float centerPass=smoothstep(.04,.48,length(view.xy)/max(.001,d));
  // Hold a clear corridor past the camera and avoid a hard near-plane cut.
  float bound=d*(span>.6?.028:span>.41?.075:.043+.126*centerPass);
  float radius=farFade*min(bound,band.w)*smoothstep(.004,.018,d)*(1.-smoothstep(.11,1.1,d));
  vec3 shape=vec3(.55+.67*fract(axis.w*92.),.48+.63*fract(axis.w*13.),1.);
  local=position*(1.+.15*dot(axis.xyz,position)+.073*sin(5.77*dot(axis.xyz,position)+axis.w*23.));
  vec3 offset=spin(local*shape,axis.xyz,c,s)*radius;
  objectN=normalize(normal/shape);
  objectL=spin(lightDir,axis.xyz,c,-s);
  objectV=spin(-delta-offset,axis.xyz,c,-s);
  entropy=axis.w;
  factors=vec3(cavity,eclipse(center),d);
  gl_Position=projectionMatrix*viewMatrix*vec4(center+offset,1.);
}`
const rockFragment=`
precision highp sampler3D;
uniform sampler3D stone;
varying vec3 objectN, objectV,objectL,local,factors;
varying float entropy;
void main(){
  vec3 L=normalize(objectL),V=normalize(objectV);
  vec3 base=normalize(objectN);
  vec3 facet=normalize(cross(dFdx(local),dFdy(local)));
  base=normalize(mix(base,facet,.41));
  vec3 uv=local*(.56+.47*entropy)+entropy*4.3;
  vec4 layer=texture(stone,uv)-.5;
  vec4 detail=texture(stone,uv*4.1+.34)-.5;
  vec4 grain=texture(stone,uv*15.)-.5;
  vec3 chisels=layer.xyz+detail.xyz*.87+grain.xyz*.67;
  vec3 n=normalize(base+1.44*(chisels-base*dot(base,chisels)));
  float relief=layer.w+.73*detail.w+.51*grain.w;
  float ice=fract(entropy*7.736);
  float cavity=clamp(factors.x+.54*relief,.28,1.08);
  float sun=factors.y;
  float front=dot(n,L);
  float rim=pow(1.-clamp(dot(base,V),.0,1.),3.);
  float sheen=pow(max(.0,dot(normalize(L+V),n)),20.+ice*55.);
  vec3 albedo=mix(vec3(.44,.45,.47),vec3(.94,.97,1.),ice)*cavity;
  float day=pow(max(front,0.),.68)*smoothstep(-.42,.28,dot(base,L));
  vec3 direct=vec3(1.29,1.02,.72)*(day+.06);
  vec3 bounce=vec3(.134,.148,.18)*(.96-front*.56);
  vec3 color=albedo*(bounce+direct*sun);
  color+=vec3(.98,.85,.67)*sun*(sheen*(.77+ice)+rim*.55*smoothstep(-.3,.72,front));
  // Cooler transmitted light shows through the thinner, cleaner ice.
  float clearIce=smoothstep(.26,.9,ice);
  float thin=pow(1.-clamp(dot(n,V),0.,1.),2.);
  color+=vec3(.268,.35,.53)*rim*(.32+.36*ice);
  color+=vec3(.068,.21,.31)*clearIce*sun*(.26+.5*thin+rim)*(.9+relief);
  gl_FragColor=vec4(color,1.);
}`

// Fractures occur in object space. Shared vertices sample the same displacement
// regardless of which side of a face they belong to.
function rubble(detail,count,rng,span,lo,hi){
  const source=new T.IcosahedronGeometry(1,detail)
  const g=new T.InstancedBufferGeometry()
  const p=source.attributes.position
  const cavity=[],vertices=[],normals=[],index=[],seen=new Map()
  const seed=detail*3.18
  function height(x,y,z){
    const a=Math.sin(4.8*x+2.42*y-3.2*z+seed)*Math.cos(2.6*z-3.7*y)
    const b=Math.abs(Math.cos(10.1*y+4.1*z)*Math.sin(12.3*z-5.13*x+seed))
    const c=Math.sin(24.2*x-20.3*y+33.2*z)*Math.sin(26.4*z+13.1*x)
    const shear=Math.max(0,.65*x+.89*y-.19*z-.61)
    return .978+.143*a+.116*b+.035*c-.59*shear
  }
  const u=new T.Vector3(),d=new T.Vector3()
  for(let i=0;i<p.count;i++){
    u.fromBufferAttribute(p,i)
    const {x,y,z}=u
    const key=[x,y,z].map(a=>Math.round(1e6*a)).join()
    if(seen.has(key)){index.push(seen.get(key));continue}
    index.push(cavity.length);seen.set(key,cavity.length)
    const h=height(x,y,z),step=.079
    d.set(height(x+step,y,z)-height(x-step,y,z),height(x,y+step,z)-height(x,y-step,z),height(x,y,z+step)-height(x,y,z-step))
    d.multiplyScalar(-.5/step);d.addScaledVector(u,h-u.dot(d)).normalize()
    normals.push(d.x,d.y,d.z)
    vertices.push(x*h,y*h,z*h)
    cavity.push(Math.min(1.1,.82+1.41*(h-.977)))
  }
  source.dispose()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('cavity',new T.Float32BufferAttribute(cavity,1))
  const bands=[],axes=[]
  for(let i=0;i<count;i++){
    const r=rng()<.12?1.55+.39*rng():2.028+.238*rng()
    const size=lo+(hi-lo)*rng()**2.2
    const h=(rng()-.5)*(.008+.037*rng()**2+size*2.6)
    bands.push((rng()-.5)*span,r,h,size)
    const y=rng()*2-1,m=Math.sqrt(1-y*y),a=tau*rng()
    axes.push(m*Math.cos(a),y,m*Math.sin(a),rng())
  }
  g.setAttribute('band',new T.InstancedBufferAttribute(new Float32Array(bands),4))
  g.setAttribute('axis',new T.InstancedBufferAttribute(new Float32Array(axes),4))
  g.instanceCount=count
  return g
}
const dustVertex=shared+`
attribute vec2 grain;
uniform float span;
varying vec3 albedo;
varying float glint;
void main(){
  float a=orbit(position.x,position.y,span);
  vec3 center=ringPoint(a,position.y,position.z);
  float d=distance(center,cameraPosition);
  float amount=(1.-smoothstep(.38,.499,abs(a)/span))*smoothstep(.002,.009,d);
  float size=clamp(grain.x*pixelRatio/max(.001,d),.6,(span>2.?4.:9.)*pixelRatio);
  if(span>2.)amount*=smoothstep(.73,1.7,d);
  else amount*=1.-smoothstep(.30,1.05,d);
  float k=grain.y;
  float shimmer=.5+.5*sin(4.*clockT+k*762.);
  glint=pow(shimmer,14.)*smoothstep(.82,.992,k)*smoothstep(.15,.76,depth);
  float light=eclipse(center);
  albedo=mix(vec3(.55,.73,.88),vec3(1.,.865,.668),light*(.4+.6*k));
  albedo*=amount*(.29+.59*k+glint*2.1)*(.34+.66*light)*smoothstep(.35,1.24,size);
  gl_Position=projectionMatrix*viewMatrix*vec4(center,1.);
  gl_PointSize=size*(1.+7.4*glint);
}`
const dustFragment=`
varying vec3 albedo;
varying float glint;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float r=length(p);
  float g=1.-smoothstep(.0,.94,r*(1.+glint*4.));
  g+=glint*(exp(-r*4.3)+exp(-min(abs(p.x),abs(p.y))*40.-r*3.));
  gl_FragColor=vec4(albedo,g*(1.-smoothstep(.78,1.,r)));
}`
function particles(count,rng,span,close){
  const g=new T.BufferGeometry()
  const pos=[],grain=[]
  for(let i=0;i<count;i++){
    const r=rng()<(close?.06:.54)?1.524+.42*rng():2.028+.243*rng()
    const h=(rng()-.5)*(.009+.068*rng()**5)
    pos.push((rng()-.5)*span,r,h)
    grain.push((.00018+.00135*rng()**6)*(close?830:2470)*(.6+rng()),rng())
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('grain',new T.Float32BufferAttribute(grain,2))
  return g
}
// Screen-space fragments populate the wider A and B rings. They overlap the
// full 3D debris field on approach and dissolve below its effective resolution.
function grains(common,rng){
  const geometry=new T.BufferGeometry(),pos=[],data=[]
  for(let i=0;i<11400;i++){
    const r=rng()<.47?1.536+.402*rng():2.034+.227*rng()
    const size=.00087+.00525*rng()**7
    pos.push((rng()-.5)*tau,r,(rng()-.5)*(.009+.049*rng()**3))
    data.push(size,rng())
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('grain',new T.Float32BufferAttribute(data,2))
  return new T.Points(geometry,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:common,
    vertexShader:shared+`
      attribute vec2 grain;
      uniform float height;
      varying vec3 sun;
      varying vec3 grainInfo;
      void main(){
        float a=orbit(position.x,position.y,6.283185);
        vec3 center=ringPoint(a,position.y,position.z);
        float d=distance(center,cameraPosition);
        float amount=smoothstep(.31,.68,d)*(1.-smoothstep(2.67,5.5,d));
        sun=mat3(viewMatrix)*lightDir;
        float size=height*projectionMatrix[1][1]*grain.x/max(d,.1);
        grainInfo=vec3(grain.y,eclipse(center),amount*smoothstep(.3,1.7,size));
        gl_Position=projectionMatrix*viewMatrix*vec4(center,1.);
        gl_PointSize=clamp(size,1.,19.*pixelRatio);
      }`,
    fragmentShader:`
      varying vec3 sun;
      varying vec3 grainInfo;
      void main(){
        vec2 q=(gl_PointCoord-.5)*vec2(2.,-2.);
        float k=grainInfo.x;
        vec2 axis=vec2(cos(6.28*k),sin(6.28*k));
        vec2 shape=vec2(dot(q,axis),dot(q,vec2(-axis.y,axis.x)));
        shape.x*=1.49-.64*fract(19.*k);
        float a=atan(shape.y,shape.x),r=length(shape)*(.98+.094*sin(4.*a+42.*k)+.053*cos(7.*a+64.*k));
        float alpha=grainInfo.z*(1.-smoothstep(.65,1.,r));
        vec3 n=normalize(vec3(q,sqrt(max(.0,1.-r*r))));
        float day=pow(max(.0,dot(n,sun)),.61);
        vec3 ambient=mix(vec3(.11,.14,.17),vec3(.31,.32,.34),grainInfo.y);
        vec3 c=ambient+vec3(1.,.9,.75)*(.92*day+.36*smoothstep(.62,.93,r))*grainInfo.y;
        gl_FragColor=vec4(c*(.74+.41*k),alpha*.86);
      }`
  }))
}

export function ice(scene,light){
  const rng=noiseSource(2172),stone=frost(),items=[]
  const common={
    lightDir:{value:light},stone:{value:stone},height:{value:0},depth:{value:0},clockT:{value:0},
    azimuth:{value:0},orbital:{value:0},pixelRatio:{value:Math.min(1.5,devicePixelRatio)}
  }
  const add=obj=>{items.push(obj);obj.frustumCulled=false;scene.add(obj)}
  for(const [detail,count,span,lo,hi] of [
    [5,118,.37,.0037,.0108],[2,542,.54,.00165,.0052],[1,1190,.67,.00046,.00245]
  ]){
    const uniforms={...common,span:{value:span}}
    add(new T.Mesh(rubble(detail,count,rng,span,lo,hi),new T.ShaderMaterial({
      uniforms,vertexShader:rockVertex,fragmentShader:rockFragment
    })))
  }
  for(const [count,span,close] of [[51000,tau,false],[28500,.72,true]]){
    const uniforms={...common,span:{value:span}}
    const points=new T.Points(particles(count,rng,span,close),new T.ShaderMaterial({
      uniforms,vertexShader:dustVertex,fragmentShader:dustFragment,
      depthWrite:false,transparent:true,blending:T.AdditiveBlending
    }))
    points.renderOrder=2
    add(points)
  }
  const flecks=grains(common,rng)
  flecks.renderOrder=1
  add(flecks)
  return {
    update({camera,time,depth,flow}){
      common.height.value=innerHeight*common.pixelRatio.value
      common.clockT.value=time;common.depth.value=depth
      // Keep the camera-centered batches continuous when crossing the ±π meridian.
      const azimuth=Math.atan2(camera.position.x,camera.position.z)
      common.azimuth.value=azimuth+tau*Math.round((common.azimuth.value-azimuth)/tau)
      common.orbital.value=flow??time*.014
      for(const i of [0,1,2,4])items[i].visible=depth>.23
    },
    dispose(){
      for(const obj of items){
        scene.remove(obj)
        obj.geometry.dispose();obj.material.dispose()
      }
      stone.dispose()
    }
  }
}
