import * as T from './three.js'
import {starfield, glow, sphere} from './solar.js'

import {worlds} from './catalog.js'
const vertex=`
varying vec3 p;
void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`
const fragment=`
varying vec3 p;
uniform int world;
uniform float age;
uniform vec3 sun;
float hash(vec3 x){x=fract(x*.1031); x+=dot(x,x.yzx+33.33); return fract((x.x+x.y)*x.z);}
float vnoise(vec3 x){
  vec3 a=floor(x),b=smoothstep(0.,1.,fract(x)),dx=vec3(1,0,0),dy=dx.zxy,dz=dx.yzx;
  return mix(mix(mix(hash(a),hash(a+dx),b.x),mix(hash(a+dy),hash(a+dx+dy),b.x),b.y),
             mix(mix(hash(a+dz),hash(a+dx+dz),b.x),mix(hash(a+dy+dz),hash(a+dx+dy+dz),b.x),b.y),b.z);
}
float fbm(vec3 q){
  float f=0.;float a=.51;
  for(int i=0;i<7;i++){
    f+=a*vnoise(q);
    q=vec3(q.z+.62*q.x,q.x-.62*q.z,q.y*1.176)*1.782+3.41;
    a*=.498;
  }
  return f;
}
void main(){
  vec3 n=normalize(p),v=normalize(cameraPosition-p);
  float ndv=max(dot(n,v),0.),l=dot(n,sun),rim=1.-ndv;
  float lon=age*.013;
  vec3 q=n;
  q.xz=mat2(cos(lon),-sin(lon),sin(lon),cos(lon))*q.xz;
  vec3 res;
  if(world==0 || world==3){
    vec3 field=q*3.7;
    float a=fbm(field),b=fbm(field*2.15+2.31*a);
    float noise=fbm(field*4.+3.*b);
    float ridges=abs(b-.5)*2.;
    float cracks=abs(fbm(field*2.1+vec3(1,2,3)*a*1.4)-.51);
    float dust=fbm(q*117.);
    float hill=ridges+noise*.61+dust*.37;
    vec3 bump=normalize(n+.21*(dFdx(hill)*normalize(dFdx(p))+dFdy(hill)*normalize(dFdy(p)))*28.);
    float illum=.13+.83*max(0.,dot(bump,sun));
    if(world==0){
      float molten=smoothstep(.52,.68,a+(noise-.45)*.38+.08*l);
      float veins=exp(-cracks*182.)*(.2+smoothstep(.27,.57,a));
      float heat=molten*(.49+.80*noise+.26*dust)+veins*.99;
      res=vec3(.28,.17,.13)*hill*illum+
        vec3(1.5*pow(heat,.63),.49*pow(heat,2.56),.07*pow(heat,4.));
      res+=vec3(1.,.29,.07)*pow(rim,3.)*(.4+.6*max(0.,l));
    }else{
      float ice=smoothstep(.37,.57,a-.28*l+.28*abs(q.y)-.43*cracks);
      res=(vec3(.29,.23,.23)+ice*vec3(.64,.74,.82))*illum*hill*vec3(1.48,.782,.584);
      res+=vec3(.145,.30,.52)*pow(rim,3.)+vec3(.79,.24,.11)*max(0.,l);
      res+=vec3(.16,.20,.27)*ice*(.5-l)*smoothstep(.0,.45,dust);
    }
  }else{
    float y=q.y;
    q.xz*=1.+.17*sin(y*4.+age*.05);
    vec3 t=q*3.4; t.y*=1.9;
    float e=fbm(t);
    t+=.77*vec3(fbm(t*1.7+e),fbm(t*.8+e),e);
    float h=fbm(t*4.+e*4.);
    float waves=.052*sin(y*32.+e*17.)+.012*h;
    float wind=fbm(t*vec3(3.,12.,3.)+h*3.2);
    float s=.27*e+.24*wind+.21*h+.1*sin(59.*y+e*8.+wind)+.13*sin(14.*y+waves*25.);
    vec3 c=world==1?mix(vec3(.009,.034,.167),vec3(.052,.359,.95),smoothstep(.1,.48,s)):mix(vec3(.17,.105,.15),vec3(.79,.53,.30),smoothstep(.1,.51,s));
    c=mix(c,vec3(.85,.92,1.),smoothstep(.425,.69,s+wind*.092));
    res=c*(.055+1.15*pow(max(0.,l),.50));
    res+=pow(rim,3.)*(world==1?vec3(.17,.56,1.):vec3(1.,.56,.26))*smoothstep(-.63,.1,l);
  }
  gl_FragColor=vec4(res,1.);
}`
export function world(scene,camera,id){
  starfield(scene)
  const k=Object.keys(worlds).indexOf(id)
  const light=new T.Vector3(-.85,.28,-.31).normalize()
  const uniforms={world:{value:k},age:{value:0},sun:{value:light}}
  const orb=new T.Mesh(new T.SphereGeometry(1,116,86),new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms}))
  scene.add(orb)
  const addStar=(position,size,color)=>{
    const group=new T.Group()
    const sun=sphere('sun',light,false)
    group.add(sun,glow(8,color,.94,true),glow(14,color,.28))
    group.position.set(...position)
    group.scale.setScalar(size)
    scene.add(group)
    return sun
  }
  const star=addStar([-2.93,1.03,-3.68],k===3?.77:k===2?.39:.25,k===3?0xff2816:0xff7a26)
  if(k===2)addStar([-3.72,.06,-3.42],.205,0xff4520)
  return {
    update({yaw,pitch,zoom,time,aspect}){
      const a=yaw,b=T.MathUtils.clamp(pitch+.065,-1.5,1.5)
      const r=4.7*Math.max(1,1.21/aspect)
      camera.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(r)
      camera.lookAt(0,0,0);camera.rotateZ(-.177)
      camera.aspect=aspect;camera.near=.01;camera.far=440
      camera.fov=2*Math.atan(.312/zoom)*180/Math.PI
      camera.setViewOffset(1000*aspect,1000,aspect>1?-100*aspect:0,aspect<.87?50:0,1000*aspect,1000)
      camera.updateProjectionMatrix()
      uniforms.age.value=time
      star.rotation.y=time*.008
    },
    dispose(){scene.traverse(m=>{m.geometry?.dispose();if(m.isSprite)m.material.map.dispose();m.material?.dispose()})}
  }
}
