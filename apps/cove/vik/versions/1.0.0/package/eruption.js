import * as T from './three.js';
import { at, basins, vent, lavaLevel, sea, jetPower, jetPhase } from './peninsula.js';
import { randomStream } from './valley.js';

const { hypot } = Math;

// Each particle is an oriented brush mark. Its centre, size and age are
// evaluated in metres, so the column stays on the vent from every route.
function sheet(group, count, uniforms, vertexShader, fragmentShader, order) {
  const geometry = new T.InstancedBufferGeometry();
  const plane = new T.PlaneGeometry(2, 2);
  geometry.index = plane.index;
  geometry.setAttribute('position', plane.attributes.position);
  geometry.instanceCount = count;
  const seeds = new Float32Array(4 * count);
  const rand = randomStream(7291 + count);
  for (let i = 0; i < count; i++) {
    seeds.set([i / count, rand(), rand(), rand()], 4 * i);
  }
  geometry.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: 'attribute vec4 seed; uniform float clock;\n' + vertexShader,
    fragmentShader: 'uniform float clock; uniform sampler2D grain;\n' + fragmentShader,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  group.add(mesh);
  return mesh;
}

const ashVertex = `
varying vec2 p;
varying vec4 data;
varying float trans;
void main(){
  float age=fract(1.-seed.x+clock*.033);
  float width=24.+age*93.+smoothstep(.17,.39,age)*34.;
  float turn=seed.z*6.283+age*2.3;
  float bend=age*age*(305.+72.*sin(age*5.+clock*.24));
  float spread=width*(.08+.84*seed.w);
  vec3 center=vec3(.89*bend+spread*sin(turn),age*527.-30.,.42*bend+spread*cos(turn));
  center.x+=22.*age*sin(clock*.4+age*9.);
  float radius=width*(.47+.59*seed.y);
  vec4 mv=modelViewMatrix*vec4(center,1.);
  float dist=length(mv.xyz);
  trans=smoothstep(0.,.053,age)*(1.-smoothstep(.69,1.,age))*(1.-smoothstep(1700.,2460.,dist));
  trans*=smoothstep(.45,1.21,dist/radius);
  trans*=smoothstep(72.,188.,dist);
  p=position.xy;
  data=vec4(age,seed.y,seed.z,dist);
  mv.xy+=p*radius*vec2(1.18,.96);
  gl_Position=projectionMatrix*mv;
}`;
const ashFragment = `
varying vec2 p;
varying vec4 data;
varying float trans;
void main(){
  float r=dot(p,p);
  if(r>1.||trans<.003)discard;
  float age=data.x;
  float a=data.y*5.2+clock*(.11*data.z-.05);
  mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec2 q=turn*p*.082+data.yz*9.2+clock*vec2(.001,-.0026);
  vec3 lo=texture2D(grain,q).rgb-.5;
  vec3 mid=texture2D(grain,q*2.68+.039*lo.xy).rgb-.5;
  vec2 hi=texture2D(grain,q*7.5+.064*mid.xy).rg-.5;
  float fold=lo.r+.55*mid.r+.22*hi.r;
  float edge=.54-r+fold*.98+.17*lo.g+.07*hi.g;
  float alpha=smoothstep(-.09,.128,edge)*trans;
  if(alpha<.003)discard;
  float volume=sqrt(max(.0,1.-r));
  float ink=dot(p,vec2(-.44,.73))+.75*lo.g+.56*mid.r+.17*hi.r+.24*volume;
  vec3 soot=mix(vec3(.066,.061,.096),vec3(.231,.203,.235),.29+.48*smoothstep(-.44,.32,ink)+.38*fold);
  soot+=.11*smoothstep(.32,.46,ink)+.12*smoothstep(.52,.63,ink);
  soot+=vec3(.213,.158,.121)*smoothstep(.66,.79,ink)*(1.-smoothstep(.095,.24,edge));
  float fire=1.-smoothstep(.125,.40,age+p.y*.095+.04*fold);
  soot+=vec3(.965,.217,.042)*fire*(.93-.54*p.y+fold+.1*sin(clock*4.));
  soot+=vec3(.39,.21,.033)*fire*fire*smoothstep(.07,.28,fold);
  float air=.13*smoothstep(520.,1850.,data.w)+.18*smoothstep(.54,.97,age);
  soot=mix(soot,vec3(.624,.681,.823),air);
  gl_FragColor=vec4(soot,alpha*.95);
}`;

const ventVertex = `
uniform float size,phase,power;
varying vec2 p;
varying vec3 info;
void main(){
  float age=fract(1.-seed.x+clock*(.134+.049*seed.y));
  float pulse=smoothstep(.02,.59,sin(clock*.64+phase-age*.96));
  float surge=power*pulse;
  float a=6.283*seed.z;
  float away=(.7+age)*size*seed.w;
  vec3 center=vec3(cos(a)*away+age*age*size*1.67,age*(size*1.65+surge)+.27,sin(a)*away);
  float rad=size*(.29+.59*age+.21*seed.w)+.105*surge*age;
  vec4 mv=modelViewMatrix*vec4(center,1.);
  p=position.xy;
  info=vec3(age,seed.y,smoothstep(.61,2.3,length(mv.xyz)/rad));
  mv.xy+=p*rad*vec2(1.09,.69+.45*pulse);
  gl_Position=projectionMatrix*mv;
}`;
const steamFragment = `
varying vec2 p;
varying vec3 info;
void main(){
  float r=dot(p,p);
  if(r>1.)discard;
  vec2 q=p*.106+info.y-clock*vec2(.007,.009);
  vec2 vapor=texture2D(grain,q).rg-.5;
  float edge=.49-r+.99*vapor.x+.4*vapor.y;
  float amount=.41*smoothstep(-.28,.44,edge)*sin(info.x*3.14159)*info.z;
  gl_FragColor=vec4(mix(vec3(.69,.87,.93),vec3(1.,.99,.92),.42+.45*p.y+vapor.y),amount);
}`;

// Parabolic throws rather than straight rising lines. A surge only affects
// newly emitted drops. Each one retains its launch energy until it falls.
const jetVertex = `
uniform float phase,power;
varying vec2 p;
varying vec4 tone;
void main(){
  bool fire=power<0.;
  float span=fire?5.88:3.12;
  float age=fract(seed.x+clock/span);
  float start=clock-age*span;
  float k=fire?.41:.64;
  float pressure=smoothstep(.09,.73,sin(start*k+phase));
  float height=fire?68.+pressure*142.:3.+pressure*power;
  float reach=fire?19.+pressure*87.:3.+pressure*13.;
  float a=seed.y*6.283;
  float life=age*(fire?1.14:1.21);
  float d=reach*(.09+seed.z*seed.z)*life;
  vec3 center=vec3(sin(a)*d,4.*life*(1.-life)*height*(.21+.79*seed.w),cos(a)*d);
  vec3 tangent=vec3(sin(a)*reach*seed.z,4.*(1.-2.*life)*height*(.21+.79*seed.w),cos(a)*reach*seed.z);
  vec4 mv=modelViewMatrix*vec4(center,1.);
  vec2 dir=normalize((modelViewMatrix*vec4(tangent,0.)).xy+vec2(.01,.01));
  p=position.xy;
  float size=(.37+.68*seed.z)*(fire?mix(.49,2.24,smoothstep(50.,285.,length(mv.xyz))):.28);
  float vis=smoothstep(.01,.08,life)*(1.-smoothstep(.78,1.,life))*smoothstep(3.,19.,length(mv.xyz));
  mv.xy+=size*(vec2(dir.y,-dir.x)*p.x+dir*p.y*(1.15+5.*abs(1.-2.*life)));
  vec3 heat=mix(vec3(1.,.09,.008),vec3(1.,.74,.087),.11+.83*seed.w);
  tone=vec4(fire?heat:mix(vec3(.28,.75,.86),vec3(.93,.998,1.),seed.z),vis);
  gl_Position=projectionMatrix*mv;
}`;
const jetFragment = `
varying vec2 p;
varying vec4 tone;
void main(){
  float r=dot(p,p);
  if(r>1.)discard;
  float core=1.-smoothstep(.059,.22,r);
  vec3 col=mix(tone.rgb,vec3(1.,.99,.82),core*(tone.b<.2?.36:.91));
  gl_FragColor=vec4(col,tone.a*max(core,.51*(1.-r)));
}`;

function fountain(group, uniforms) {
  const shaft = new T.CylinderGeometry(1, 1, 1, 14, 38, true);
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `
    uniform float clock,phase,power;
    varying vec2 tc;
    void main(){
      tc=uv;
      float h=uv.y;
      float pressure=smoothstep(.18,.79,sin(clock*.64+phase-.72));
      float turn=6.283*uv.x;
      float curl=sin(5.*turn+31.*h-clock*18.)*.13+.23*cos(3.*turn-6.*h+clock*8.);
      float radius=(1.43+.34*sin(clock*8.+h*15.)+curl)*(1.-.58*h)+h*h*h*2.9;
      vec3 p=vec3(position.x*radius+.96*h*h+sin(16.*h-5.*clock)*h*.44,
       h*(3.+power*.92*pressure)*(1.+curl*.17)-.8,position.z*radius);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `
    uniform float clock;
    uniform sampler2D grain;
    varying vec2 tc;
    void main(){
      vec2 ink=texture2D(grain,vec2(tc.x*.49,(tc.y-.67*clock)*.15)).rg;
      float thread=smoothstep(.11,.59,ink.g+.39*ink.r-.12);
      vec3 tint=mix(vec3(.10,.65,.81),vec3(.96,1.,1.),smoothstep(.29,.59,ink.r+tc.y*.19));
      float veil=1.-smoothstep(.48,1.,tc.y+.28*(ink.g-.45));
      gl_FragColor=vec4(tint,thread*veil*.91);
    }`,
  });
  const mesh = new T.Mesh(shaft, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  group.add(mesh);
}

function ventGroup(scene, shared, x, y, z, phase, power, size) {
  const group = new T.Group();
  scene.add(group);
  group.position.set(x, y, z);
  const uniforms = {
    clock: shared.clock,
    grain: shared.grain,
    phase: { value: phase },
    power: { value: power },
    size: { value: size },
  };
  const fire = power < 0;
  if (fire) sheet(group, 70, uniforms, ashVertex, ashFragment, 3);
  else sheet(group, power ? 22 : 11, uniforms, ventVertex, steamFragment, 2);
  if (power > 0) fountain(group, uniforms);
  if (power) sheet(group, fire ? 530 : 265, uniforms, jetVertex, jetFragment, 4);
  return group;
}
export function eruption(scene, shared, regions) {
  const [mouthX, mouthZ] = at(1248,-22);
  const main = ventGroup(scene, shared, mouthX, lavaLevel, mouthZ, 2.47, -1, 0);
  const vapors = basins.map(([u, v, w, d, y], i) => {
    const [x, z] = at(u, v);
    const power = jetPower[i];
    return ventGroup(scene, shared, x, y, z, jetPhase(i), power, w * 0.34);
  });
  const [shoreX, shoreZ] = at(783, 260);
  const vaporAtSea = ventGroup(scene, shared, shoreX, sea, shoreZ, 0.6, 0, 11);
  regions?.prepare(main, vent[0], vent[1], 2490);
  regions?.prepare(vaporAtSea, shoreX, shoreZ, 520);
  for (const g of vapors) regions?.prepare(g, g.position.x, g.position.z, 1040);
  return (p) => {
    vaporAtSea.visible = hypot(p.x - vaporAtSea.position.x, p.z - vaporAtSea.position.z) < 520;
    main.visible = hypot(p.x - vent[0], p.z - vent[1]) < 2490;
    for (const g of vapors) g.visible = hypot(p.x - g.position.x, p.z - g.position.z) < 1040;
  };
}
