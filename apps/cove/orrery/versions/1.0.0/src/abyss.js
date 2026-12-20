import * as T from './three.js'

// Schwarzschild null orbits, in units of the critical impact parameter.
// See https://sites.science.oregonstate.edu/coursewikis/GGR/book/ggr/bending
// R and G store inverse radius. B and A store the azimuth of escape.
// Concentrate columns around the unstable photon orbit, where the deflection
// diverges. The same table works for all viewing angles and distances.
function orbitTable(columns,rows) {
  const data=new Uint8Array(columns*rows*4)
  const step=3*Math.PI/(rows-1)
  const accel=u=>u*(u/Math.sqrt(3)-1)
  for (let i=0;i<columns;i++) {
    const b=1+37*(i/(columns-1)-.3)**3
    let u=0, v=1/b, escape=3*Math.PI
    for(let j=0;j<rows;j++) {
      const k=(j*columns+i)*4
      const value=Math.round(Math.min(1,u/3)*65535)
      data[k]=value>>8
      data[k+1]=value&255
      if (u>=2.598 || !v) continue
      const a=accel(u)
      const u2=u+step*v*.5, v2=v+step*a*.5, a2=accel(u2)
      const u3=u+step*v2*.5, v3=v+step*a2*.5, a3=accel(u3)
      const u4=u+step*v3, v4=v+step*a3, a4=accel(u4)
      const next=u+step*(v+2*v2+2*v3+v4)/6
      if (next<=0) {
        escape=(j+u/(u-next))*step
        u=0
        v=0
      } else {
        u=next
        v+=step*(a+2*a2+2*a3+a4)/6
      }
    }
    const angle=Math.round(65535*escape/(3*Math.PI))
    for(let k=i*4;k<data.length;k+=columns*4){
      data[k+2]=angle>>8
      data[k+3]=angle&255
    }
  }
  const tex=new T.DataTexture(data,columns,rows)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

// Tileable turbulent eddies, orbital filaments and unresolved background stars.
function plasmaMap(size) {
  let seed=11053
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const hash=Uint8Array.from({length:256*256},()=>rand()*256)
  const field=new Uint8Array(size*size*4)
  function noise(x,y,w,h) {
    x*=w;y*=h
    const i=x|0,j=y|0
    x-=i;y-=j
    const a=i&255,b=(i+1)%w&255,c=(j&255)*256,d=((j+1)%h&255)*256
    const u=hash[c+a],v=hash[d+a]
    return (u+(hash[c+b]-u)*x)*(1-y)+(v+(hash[d+b]-v)*x)*y
  }
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=4*(i+size*j),x=i/size,y=j/size
    field[k]=.4*noise(x,y,16,32)+.24*noise(x,y,32,64)+.17*noise(x,y,64,128)+.12*noise(x,y,128,256)+.07*rand()*255
    field[k+1]=.37*noise(x,y,8,128)+.36*noise(x,y,32,256)+.27*noise(x,y,64,512)
    field[k+2]=.39*noise(x,y,128,128)+.35*noise(x,y,256,256)+.26*rand()*255
    field[k+3]=rand()<.022?255*rand()**2:0
  }
  const texture=new T.DataTexture(field,size,size)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}

const shade=(columns,rows)=>`
precision highp float;
varying vec2 pos;
uniform sampler2D pathMap, plasma;
uniform float bend, clockTime, turn, elevation, scale, aspect, roll;
const float pi=3.14159265;
const float tau=6.28318531;

vec2 path(float column,float angle) {
  vec2 p=vec2(column,angle/(3.*pi));
  vec2 stepSize=vec2(1./${columns}.,1./${rows}.);
  vec4 s=texture2D(pathMap,mix(.5*stepSize,1.-.5*stepSize,p));
  return (s.rb*256.+s.ga)*vec2(3.,3.*pi)/257.;
}

// Cross-fade two advected noise fields. This limits shear over long sessions.
vec3 flow(vec2 q,float speed,float offset,float lod){
  vec2 p=q+vec2(speed*(offset-.5),.025*offset);
  vec3 m=textureLod(plasma,p,lod).rgb-.5;
  p+=vec2(.085*m.x+.028*m.z,.021*m.x+.006*m.y+.0018*m.z);
  vec3 a=textureLod(plasma,p*2.,lod+.5).rgb-.5;
  vec3 b=textureLod(plasma,vec2(p.x,p.y*2.)+.22,lod).rgb-.5;
  float w=.005*a.y+.011*a.x+.002*a.z;
  vec3 c=textureLod(plasma,vec2(p.x+.011*a.y,p.y+w)*4.,lod+1.).rgb-.5;
  return vec3(m.x+.39*a.x+.22*c.z,
              .67*b.y+.66*a.y+.39*c.y,
              abs(sin((p.y+w)*736.+3.6*c.x+1.3*c.z)));
}

vec3 disk(float u, float azimuth, float doppler, float lod) {
  float r=1./max(.001,u);
  if(r<1.07 || r>8.) return vec3(0.);
  float radial=log(r);
  float speed=1.11*pow(u,1.41);
  float phase=fract(clockTime*.071);
  vec2 q=vec2((azimuth+turn)/tau+.22*radial,.34*radial);
  vec3 g=mix(flow(q,speed,phase,lod),flow(q,speed,fract(phase+.5),lod),
             smoothstep(.17,.48,abs(phase-.5)));
  float filament=exp(-3.2*g.z);
  float heat=.73 + .43*g.x + .33*g.y + .18*filament;
  float rings=sin(radial*102.+g.y*2.+g.x*4.)*.14+sin(radial*274.+g.x*4.)*.065;
  float lanes=sin(37.*radial+g.x*2.9+sin(azimuth*3.+turn*3.+clockTime*.36)*.81);
  float textureEnergy=exp(2.66*g.x+1.95*g.y+1.24*filament+rings+.29*lanes);
  float d=1./max(1.-.32*doppler*sqrt(u),.4);
  float profile=smoothstep(1.09,1.42,r)*(1.-smoothstep(3.8,7.9,r));
  float soft=.27*(1.-smoothstep(1.4,2.9,r));
  float flux=profile*(textureEnergy+soft)*pow(1.67*u,2.82)*pow(d,1.6)*1.74;
  float temp=clamp(heat*sqrt(1.51*u)*d,0.,1.3);
  vec3 tint=vec3(1.,.099+.335*temp,.008+.146*temp*temp);
  vec3 scatter=vec3(.27,.09,.017)*exp(-2.1*abs(r-1.6))*(.67+g.x)*smoothstep(1.07,1.24,r);
  return flux*tint+scatter;
}

vec3 sky(vec2 axis,float angular,float b,float az){
  float a=angular-pi-b*.113;
  vec2 uv=axis*(-sin(a)*.83)+vec2(.51,.046+elevation*.265);
  float orbit=az/tau;
  vec4 neb=texture2D(plasma,.34*uv+.39+vec2(orbit,0.));
  vec3 col=vec3(.023,.046,.085)*pow(neb.r,3.);
  float stars=texture2D(plasma,uv+vec2(orbit,0.)).a;
  float near=texture2D(plasma,uv*.68+.44+vec2(orbit,0.)).a;
  vec3 tint=mix(vec3(.55,.74,1.),vec3(1.,.78,.54),smoothstep(.38,.68,neb.g));
  float shear=smoothstep(.0,.28,abs(sin(a)));
  return col+tint*(stars*.69+near*near*.89)*(.034+.966*shear);
}

void main(){
  vec2 p=pos*vec2(aspect,1.)*scale;
  p=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*p;
  float b=max(.0001,length(p));
  vec2 dir=p/b;
  float db=fwidth(b);
  // Crossings of the same equatorial plane repeat every half revolution.
  float column=.30+sign(b-1.)*pow(abs(b-1.)/37.,1./3.);
  float e=max(.002,abs(elevation));
  float az=atan(sin(e),-dir.y*cos(e)*(elevation<0.?-1.:1.));
  float winding=atan(dir.x*sin(az),cos(az)/cos(e));
  vec2 orbit=path(column,az);
  float u0=mix(sin(az)/b,orbit.x,bend);
  float u1=path(column,az+pi).x;
  float u2=path(column,az+tau).x;
  float side=dir.x*cos(e);
  float lit=smoothstep(1.-db*.5,1.+db*.5,b);
  float lod=clamp(log2(max(.0002,db)*147.)+.63,0.,2.5);
  vec3 emission=disk(u0,winding,side,lod);
  if (az>pi*.5) emission*=mix(lit,1.,bend);
  if (bend>0.) {
    emission+=.805*bend*disk(u1,winding+pi,side,lod+.8);
    emission+=.78*bend*disk(u2,winding,side,lod+1.6);
  }
  vec3 stars=sky(dir,mix(pi,orbit.y,bend),b,turn)*lit;
  // A small unresolved bloom marks higher-order images at the critical curve.
  float dr=abs(b-1.);
  float ring=exp(-dr/max(.0022,.52*db));
  float pulse=1.+.085*sin(17.*winding-clockTime*.49)+.06*sin(47.*winding+clockTime);
  vec3 halo=vec3(1.,.44,.106)*(.096*exp(-dr*6.)+.23*exp(-dr*19.)+.56*exp(-dr*77.));
  emission+=bend*(halo+ring*vec3(1.,.78,.51)*2.95)*pulse*(1.+.33*side);
  float haze=.181*exp(-abs(p.y)*2.9-.26*abs(p.x))*cos(e);
  emission+=vec3(1.,.38,.096)*haze*lit;
  // Soft light scattered from the equatorial plane and the lensed arcs.
  float d=length(p*vec2(mix(.879,1.,sin(e)),1.));
  emission+=vec3(.21,.061,.018)*exp(-abs(d-1.44)*3.54)*lit*bend;
  emission+=vec3(.094,.025,.007)*exp(-b*.39)*exp(-abs(p.y)*1.41)*lit;
  vec3 display=1.-exp(-emission);
  #ifdef LANDMARK
    float mist=smoothstep(.008,.29,display.r);
    float opacity=max(mist,1.-smoothstep(1.,1.2,b))*(1.-smoothstep(4.4,6.,b));
    gl_FragColor=vec4(pow(display,vec3(.78))+stars,opacity);
  #else
    gl_FragColor=vec4(pow(display,vec3(.78))+stars,1.);
  #endif
}
`

function diskMaterial(preview){
  const columns=preview?384:1536,rows=preview?128:448
  const paths=orbitTable(columns,rows)
  const plasma=plasmaMap(preview?256:1024)
  const uniforms={pathMap:{value:paths},plasma:{value:plasma}}
  for(const key of ['bend','clockTime','turn','elevation','scale','aspect','roll'])uniforms[key]={value:0}
  return new T.ShaderMaterial({
    uniforms,depthTest:preview,depthWrite:false,transparent:preview,
    defines:preview?{LANDMARK:1}:{},
    vertexShader:preview?
      `varying vec2 pos;void main(){pos=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`:`varying vec2 pos;void main(){pos=position.xy;gl_Position=vec4(pos,0.,1.);}`,
    fragmentShader:shade(columns,rows),
  })
}

// Use the same light paths during approach, with smaller lookup textures.
export function abyssPreview(){
  const material=diskMaterial(true)
  const u=material.uniforms
  u.bend.value=1;u.elevation.value=.167;u.roll.value=.158
  u.scale.value=6;u.aspect.value=1
  return new T.Mesh(new T.PlaneGeometry(28.2,28.2),material)
}

export function abyss(scene,camera) {
  const material=diskMaterial(false)
  const uniforms=material.uniforms
  const shell=new T.Mesh(new T.PlaneGeometry(2,2),material)
  shell.frustumCulled=false
  scene.add(shell)
  function update({time,yaw,pitch,zoom,aspect,infrared=1}){
    const elevation=T.MathUtils.clamp(.167+pitch,-1.54,1.54)
    uniforms.elevation.value=elevation
    uniforms.turn.value=yaw
    uniforms.clockTime.value=time
    uniforms.aspect.value=aspect
    uniforms.bend.value=infrared
    uniforms.roll.value=.158
    uniforms.scale.value=2.93*Math.max(1,1.08/aspect)/zoom
    camera.position.set(Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation)).multiplyScalar(10)
    camera.lookAt(0,0,0)
    camera.aspect=aspect
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function dispose(){
    scene.remove(shell)
    shell.geometry.dispose()
    material.dispose()
    uniforms.pathMap.value.dispose()
    uniforms.plasma.value.dispose()
  }
  return {update,dispose}
}
