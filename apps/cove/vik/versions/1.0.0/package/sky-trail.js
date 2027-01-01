import * as T from './three.js';
import { randomStream, smooth } from './valley.js';
import { valleyWind, windSlope, launchCeiling } from './flight.js';

// A shared brush, in lane space. The longer paired strokes curl at
// both wing tips. Gold flakes and the pale vanes travel with the wind.
function geometry() {
  const random = randomStream(71883),
    position = [],
    seeds = [],
    index = [];
  function strip(type, rows, phase, sign, offset, speed) {
    const base = position.length / 3;
    const cols = type === 2 ? 3 : 2;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j < cols; j++) {
        position.push((2 * j) / (cols - 1) - 1, i / rows, type);
        seeds.push(phase, sign, offset, speed);
        const k = base + i * cols + j;
        if (i && j) index.push(k - cols - 1, k - cols, k, k - cols - 1, k, k - 1);
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    const flow = [(i + random() * 0.43) / 12, i % 2 ? -1 : 1, random(), 21 + random() * 4];
    strip(0, 19, ...flow);
    if (i % 3 !== 0) strip(1, 19, ...flow);
  }
  for (let i = 0; i < 132; i++) {
    const feather = i % 5 === 0;
    strip(feather ? 2 : 3, feather ? 8 : 1, random(), i % 2 ? -1 : 1, random(), 20 + random() * 7);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('seed', new T.Float32BufferAttribute(seeds, 4));
  g.setIndex(index);
  return g;
}

const vertexShader = `
attribute vec4 seed;
uniform float span,grade,clock,strength;
varying vec2 point;
varying vec4 shade;
varying float type;
void main(){
  float u=position.y, side=position.x;
  type=position.z;
  point=vec2(side,u*2.-1.);
  float stroke=sin(3.141593*u);
  float phase=seed.z*47.;
  float travel=mod(seed.x*(span+30.)+clock*seed.w,span+30.)-15.;
  if(type<1.5)travel+=(u-.5)*(18.+8.*seed.z);
  float bend=travel*.102+phase-clock*.58;
  float swell=sin(bend);
  float offset=type<1.5 ? 3.85+seed.z*5. : 1.9+seed.z*7.;
  float x=seed.y*(offset+swell*1.75);
  float y=cos(bend)*2.12+1.12*sin(phase)+.27*type-travel*grade;
  vec3 center=(modelMatrix*vec4(x,y,-travel,1.)).xyz;
  vec3 view=cameraPosition-center;
  float d=length(view);
  float alpha=smoothstep(1.,15.,travel)*(1.-smoothstep(span-17.,span-2.,travel))*
    smoothstep(3.,8.,d)*(1.-smoothstep(102.,227.,d))*strength;
  float size=1.+min(1.5,d*.014);
  if(type<1.5){
    vec3 tangent=mat3(modelMatrix)*vec3(seed.y*.179*cos(bend),-grade-.216*swell,-1.);
    vec3 across=normalize(cross(view,tangent)+vec3(.0001));
    center+=across*(.14-.095*type)*side*stroke*size;
    vec3 tint=mix(vec3(.144,.98,.964),vec3(1.,.98,.66),u);
    shade=vec4(tint,alpha*stroke*(.41+type*.19));
  }else{
    float a=phase+sin(clock*2.+phase);
    vec2 v=vec2(cos(a),sin(a));
    if(type<2.5){
      // A twisted vane with a warm leading edge and a folded central ridge.
      float width=stroke*(.071+.045*u);
      vec2 offset=v*point.y*.33 + vec2(-v.y,v.x)*(side*width+.066*stroke);
      center+=vec3(offset,abs(side)*width*.65)*mat3(viewMatrix)*size;
      shade=vec4(mix(vec3(1.,.4,.03),vec3(1.,1.,.84),.8*u+.56*(1.-abs(side))),alpha);
    }else{
      float pulse=pow(.5+.5*cos(phase*7.+clock*4.1),3.);
      center+=vec3(point,0.)*mat3(viewMatrix)*(.083+.175*pulse)*size;
      shade=vec4(1.,.97,.62,alpha*(.38+.62*pulse));
    }
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(center,1.);
}`;

const fragmentShader = `
varying vec2 point;
varying vec4 shade;
varying float type;
void main(){
  gl_FragColor=shade;
  if(type<1.5)gl_FragColor.a*=1.-smoothstep(.12,1.,abs(point.x));
  if(type>2.5)gl_FragColor.a*=1.-smoothstep(.09,.9,length(point)+6.*abs(point.x*point.y));
  #include <colorspace_fragment>
}`;

export function skyTrail(scene, height, clock) {
  const brush = geometry(),
    legs = [];
  for (const [from, to] of valleyWind) {
    const span = Math.hypot(to.x - from.x, to.z - from.z);
    const grade = windSlope(from, height);
    const strength = { value: 0 };
    const mesh = new T.Mesh(
      brush,
      new T.ShaderMaterial({
        uniforms: { clock, strength, span: { value: span }, grade: { value: grade } },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
      }),
    );
    mesh.rotation.y = -Math.atan2(to.x - from.x, from.z - to.z);
    mesh.position.set(from.x, launchCeiling(from, height) + 4, from.z);
    mesh.visible = false;
    mesh.frustumCulled = false;
    scene.add(mesh);
    legs.push({ from, mesh, strength });
  }
  return (p, dt) => {
    for (const { from, mesh, strength } of legs) {
      let target = 0;
      if (!p.canGlide) {
        strength.value = 0;
        mesh.visible = false;
        continue;
      }
      if (p.glide) {
        const d = Math.hypot(p.x - from.x, p.z - from.z);
        if (p.windSource === from) target = 1;
        else if (d < 125)
          target = 0.48 * smooth(125, 28, d) * smooth(61, 22, Math.abs(p.y - mesh.position.y));
      }
      if (!target && !mesh.visible) continue;
      strength.value += (target - strength.value) * (1 - Math.exp(-dt * 4.6));
      mesh.visible = strength.value > 0.016;
    }
  };
}
