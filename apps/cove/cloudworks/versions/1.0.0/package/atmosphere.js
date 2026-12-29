const T = window.THREE;
const vertexShader = `
varying vec3 v;
void main() {
  v=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
}`;
const common = `
varying vec3 v;
uniform float time;
uniform vec2 wet;
uniform int place;
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float swell(vec2 p){
  return .52*noise(p)+.28*noise(p*2.06)+.13*noise(p*4.11)+.07*noise(p*8.27);
}
float cover(){return mix(wet.x,wet.y,smoothstep(-1.3,1.3,v.x));}
`;
const sky =
  common +
  `
void main(){
  vec3 high=vec3(.035,.136,.31), mid=vec3(.42,.48,.63), low=vec3(1.,.685,.452);
  if(place==1){high=vec3(.028,.059,.157);mid=vec3(.14,.214,.391);low=vec3(.827,.54,.35);}
  if(place==2){high=vec3(.039,.136,.288);mid=vec3(.526,.656,.836);low=vec3(1.,.789,.706);}
  if(place==3){high=vec3(.018,.304,.584);mid=vec3(.22,.678,.823);low=vec3(1.,.892,.704);}
  float t=clamp((v.y-.16)/6.15,0.,1.);
  vec2 r=normalize(v.xz+vec2(.00001));
  vec2 p=vec2(dot(r,vec2(2.8,-1.9)),v.y);
  float cirrus=swell(p*vec2(1.64,5.1)+vec2(time*.031,.0));
  float arc=t+.138*(cirrus-.44);
  vec3 sky=mix(low,mid,smoothstep(.14,.68,arc));
  sky=mix(sky,high,smoothstep(.42,1.,arc));
  sky+=smoothstep(.45,.85,cirrus)*vec3(.206,.169,.143)*smoothstep(.21,.46,t);
  float cloud=cover();
  sky=mix(sky,vec3(.16,.25,.419),cloud*.52*smoothstep(.05,.58,t));
  if(place==1 || place==2){
    vec2 st=(v.xy+vec2(v.z*.7,-v.z*.16))*12.;
    float dots=hash(floor(st));
    sky+=smoothstep(.978,.9999,dots)*(1.-smoothstep(.05,.25,length(fract(st)-.5)))*smoothstep(.33,.7,t);
  }
  vec2 sun=v.xy-vec2(-3.52,place==3?2.62:1.55);
  float d=length(sun);
  float haze=exp(-d*.84);
  float sunshine=smoothstep(1.,3.,-v.z)*(1.-.74*wet.x);
  float a=atan(sun.y,sun.x);
  float rays=.36*pow(abs(sin(8.*a)),21.)+.092*pow(abs(sin(a*37.+1.4)),8.);
  sky+=vec3(1.,.79,.484)*sunshine*((.85+rays)*haze+.14/(.09+d));
  sky+=vec3(1.,1.,.94)*(.86+.14*haze)*(1.-smoothstep(.16,.215,d))*sunshine;
  float far=.29+.96*swell(r*5.)+.25*noise(r*18.);
  float near=.14+.44*swell(r*11.)+.17*noise(r*30.);
  sky=mix(sky,mix(vec3(.44,.395,.49),sky,.47+.34*haze),1.-smoothstep(far,far+.026,v.y));
  sky=mix(sky,mix(vec3(.13,.221,.306),sky,.26+.18*haze),1.-smoothstep(near,near+.014,v.y));
  gl_FragColor=vec4(sky,1.);
}`;
const sea =
  common +
  `
uniform sampler2D depthMap;
void main(){
  vec2 p=v.xz;
  float t=time*.79;
  vec2 uv=p/vec2(9.96,7.16)+.5;
  float h=texture2D(depthMap,uv).r;
  float bank=smoothstep(.013,.48,h);
  float shallow=max(bank,smoothstep(.0,.44,texture2D(depthMap,(uv-.5)*.955+.5).r)*.66);
  float shade=cover();
  float w=swell(p*vec2(3.9,14.)+vec2(-t*.63,t*.79));
  float ripples=noise(p*vec2(8.,32.)+vec2(t*.56,-t));
  float spec=mix(w,ripples,.36);
  vec3 water=mix(vec3(.009,.187,.268),vec3(.032,.593,.659),clamp(.3+shallow*.65+.71*(w-.5),0.,1.));
  if(place==1)water*=vec3(.65,.52,.83);
  if(place==2)water=mix(water,vec3(.33,.515,.64),.48);
  if(place==3)water+=vec3(.01,.113,.087);
  float froth=smoothstep(.328,.512,h+.12*(w-.5))*smoothstep(.33,.73,ripples);
  float sun=exp(-1.64*abs(v.x+3.5+(.7-w)*.72))*(1.-wet.x);
  vec3 eye=normalize(cameraPosition-v);
  float grazing=pow(1.-abs(eye.y),3.);
  water+=vec3(.047,.158,.209)*grazing;
  water+=vec3(.138,.21,.19)*max(0.,spec-.4);
  water*=1.-shade*.37;
  water+=vec3(.68,.979,1.)*(.74*froth+smoothstep(.669,.84,spec)*.53);
  water+=vec3(1.,.75,.434)*sun*(.36+smoothstep(.51,.76,spec));
  if(v.y<-.001){

    water=mix(vec3(.003,.13,.187),vec3(.06,.485,.552),.29+.47*noise(p*5.));
    water*=.92+2.*v.y;
    water+=vec3(.067,.167,.19)*pow(max(0.,1.+v.y*14.),3.);
  }
  gl_FragColor=vec4(water,1.);
}`;
export function atmosphere(scene, time, wet) {
  const uniforms = { time, wet, place: { value: 0 }, depthMap: { value: null } };
  const cube = new T.BoxGeometry();
  const dome = new T.Mesh(
    cube,
    new T.ShaderMaterial({ side: T.BackSide, uniforms, vertexShader, fragmentShader: sky }),
  );
  dome.position.y = 3.027;
  dome.scale.set(9.997, 6.58, 7.2);
  const water = new T.Mesh(cube, new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader: sea }));
  water.position.y = -0.151;
  water.scale.set(9.998, 0.302, 7.202);
  scene.add(dome, water);
  return (habitat, shore) => {
    uniforms.place.value = habitat;
    uniforms.depthMap.value = shore;
  };
}
