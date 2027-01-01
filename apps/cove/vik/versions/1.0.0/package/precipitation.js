import * as T from './three.js';
import { huts, randomStream, walkingSurface } from './valley.js';
import { islandHeight } from './isle.js';
import { waterline } from './hinterland.js';
import { inLagoon } from './frontier.js';
import { hearths } from './hearths.js';

const side = 64,
  pitch = 0.78;
const count = side * side;
const { abs, sin, cos, floor, max } = Math;

// Each column has a repeatable impact point. Only the strips entering the
// camera's neighbourhood have to sample terrain again when the player moves.
function columns(height, hits, seed) {
  const ground = walkingSurface(height);
  const roofs = huts.map(([x, z, yaw, s]) => ({
    x,
    z,
    c: cos(yaw),
    s: sin(yaw),
    w: 6 * s,
    d: 4.65 * s,
    top: ground(x, z) + 6.6 * s,
  }));
  const refuge = hearths.map(({ x, z, tent }) => ({
    x,
    z,
    r: tent ? 1.47 : 1.22,
    top: ground(x, z) + (tent ? 2.83 : 3.03),
  }));
  let oldX = Infinity,
    oldZ = Infinity,
    sky;
  const nearby = [];
  function at(i, j, island) {
    const k = (i & (side - 1)) + side * (j & (side - 1));
    const x = (i + seed.getX(k)) * pitch,
      z = (j + seed.getY(k)) * pitch;
    const h = ground(x, z),
      water = waterline(x, z);
    let y = max(h, water),
      type = h < water ? 1 : 0;
    if (island) {
      const shelf = islandHeight(x, z);
      if (shelf > y) {
        y = shelf;
        type = 0;
      }
    }
    for (const roof of nearby) {
      const dx = x - roof.x,
        dz = z - roof.z;
      if (
        roof.r
          ? dx * dx + dz * dz > roof.r * roof.r
          : abs(roof.c * dx - roof.s * dz) > roof.w || abs(roof.s * dx + roof.c * dz) > roof.d
      )
        continue;
      y = max(y, roof.top);
      type = -1;
    }
    hits.setXYZW(k, x, y, z, type);
  }
  return (eye, island) => {
    const x = floor(eye.x / pitch) - side / 2,
      z = floor(eye.z / pitch) - side / 2;
    if (x === oldX && z === oldZ && island === sky) return;
    nearby.length = 0;
    for (const roof of roofs) if (abs(eye.x - roof.x) < 34 && abs(eye.z - roof.z) < 34) nearby.push(roof);
    for (const roof of refuge) if (abs(eye.x - roof.x) < 28 && abs(eye.z - roof.z) < 28) nearby.push(roof);
    for (let j = z; j < z + side; j++) {
      const full = sky !== island || j < oldZ || j >= oldZ + side;
      for (let i = x; i < x + side; i++) {
        if (full || i < oldX || i >= oldX + side) at(i, j, island);
      }
    }
    oldX = x;
    oldZ = z;
    sky = island;
    hits.needsUpdate = true;
  };
}

// The lower end of each streak reaches its world-space hit exactly as its
// splash begins. Wrap the vertical volume around the camera for high flight.
const common = `
  attribute vec4 hit;
  attribute vec4 seed;
  uniform vec4 front;
  uniform vec2 light;
  uniform float seconds;
  varying vec2 v;
  varying vec3 tint;
  varying float intensity;
  const float span=21.;
  float cycle(float t) {return fract(seed.w+t*(.91+seed.z*.38));}
  float haze(float d) {return smoothstep(.95,3.,d)*(1.-smoothstep(12.,22.,d));}
  vec3 skyLight() {
    return mix(vec3(.93,.98,1.),vec3(.58,.77,.98),light.x*.77)+light.y*.29;
  }
`;

const fall = `
  varying float flake;
  void main(){
    v=position.xy;
    flake=1.-step(front.y,seed.x*(front.x+front.y));
    float phase=cycle(seconds*mix(1.14,.085+.053*seed.y,flake));
    float clearance=cameraPosition.y-hit.y;
    float rise=mod((1.-phase)*span-clearance+7.,span)+clearance-7.;
    vec2 flow=normalize(vec2(.67,-.74))*(.025+.29*front.z+.06*front.w);
    vec2 flutter=vec2(sin(seed.y*40.+seconds*1.7),cos(seed.x*5.+seconds*1.19));
    vec3 drop=hit.xyz;
    drop.y+=rise;
    // Recenter advection only above the visible ground layer. Otherwise
    // gliding or riding high above the lake blows the entire field offscreen.
    drop.xz-=(rise-max(0.,clearance-9.))*flow;
    drop.xz+=flake*flutter*(.27+.46*seed.z);
    float dist=length(cameraPosition-drop);
    float visible=haze(dist)*smoothstep(0.,.23,rise)*(1.-smoothstep(8.,13.,rise-clearance));
    float weight=clamp(front.x+front.y,0.,1.);
    visible*=smoothstep(.005,.12,weight)*smoothstep(seed.z*.72,seed.z*.72+.16,sqrt(weight));
    if(visible<=.002){gl_Position=vec4(2.,2.,2.,1.);return;}
    vec3 eye=(viewMatrix*vec4(drop,1.)).xyz;
    float depth=max(-eye.z,1.);
    vec3 dir=mat3(viewMatrix)*vec3(-flow.x,1.,-flow.y);
    vec2 axis=normalize(dir.xy+vec2(.00001));
    float tail=.26+.26*seed.y+.13*front.w;
    float halfWidth=.005+depth*(.00087+.00035*front.w);
    vec2 streak=vec2(axis.y,-axis.x)*v.x*halfWidth+dir.xy*tail*(v.y*.5+.5);
    float radius=(.014+seed.y*.026+depth*.00105);
    eye.xy+=mix(streak,v*radius,flake);
    intensity=visible*(.57+.39*seed.y)*mix(.54+.15*front.w,1.,flake);
    tint=skyLight()*mix(vec3(.77,.91,1.),vec3(1.),flake);
    gl_Position=projectionMatrix*vec4(eye,1.);
  }`;
const falls = `
  varying float flake;
  varying vec2 v;
  varying vec3 tint;
  varying float intensity;
  void main(){
    float r=length(v);
    float alpha=(1.-smoothstep(.3,1.,abs(v.x)))*(.89-.39*v.y);
    float petal=1.-smoothstep(.57,.91,r);
    float glint=(1.-smoothstep(.025,.2,min(abs(v.x),abs(v.y))))*(1.-smoothstep(.59,1.,r));
    gl_FragColor=vec4(tint,intensity*mix(alpha,max(petal,glint),flake));
  }`;

// A shallow sheet catching the light over wet paths, concentric rings over
// lakes and a short pair of airborne beads just after the drop hits.
const landing = `
  varying float age;
  varying float lake;
  void main(){
    v=position.xy;
    lake=hit.w;
    float d=length(hit.xyz-cameraPosition);
    float phase=cycle(seconds*1.14);
    age=phase/(hit.w>0.?.52:.23);
    float weight=front.x;
    intensity=haze(d)*smoothstep(.005,.35,weight)*smoothstep(seed.z*.72,seed.z*.72+.22,weight);
    if(age>1.||intensity<=.002||hit.w<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
    tint=skyLight();
    vec3 base=hit.xyz+vec3(0.,lake>0.?.041:.032,0.);
    #ifdef SPLASH
      float h=age*(1.-age)*(.43+.42*seed.y);
      vec3 pos=(viewMatrix*vec4(base,1.)).xyz;
      pos+=vec3(v.x*(.035+age*.135),h+v.y*(.044-.022*age),0.);
      gl_Position=projectionMatrix*vec4(pos,1.);
    #else
      float r=lake>0.?.21+.17*seed.x:.11+.06*seed.y;
      base.xz+=v*r;
      gl_Position=projectionMatrix*viewMatrix*vec4(base,1.);
    #endif
  }`;
const splashes = `
  varying float age;
  varying float lake;
  varying vec2 v;
  varying vec3 tint;
  varying float intensity;
  void main(){
    float a=0.;
    #ifdef SPLASH
      vec2 bead=vec2((abs(v.x)-.65)*3.,v.y-.25*sign(v.x));
      a=(1.-smoothstep(.4,.87,length(bead)))*.74;
    #else
      float r=length(v);
      float delta=abs(r-sqrt(age)*.94);
      float ring=1.-smoothstep(.012,.06+fwidth(r)*.4,delta);
      float second=1.-smoothstep(.01,.056,abs(r+.18-sqrt(age)*.94));
      a=(ring+.57*second)*(.48+.32*lake)+.24*(1.-smoothstep(0.,.64,r));
    #endif
    gl_FragColor=vec4(tint,(1.-age)*intensity*a);
  }`;

export function precipitation(scene, height, shared, camera) {
  const random = randomStream(216307);
  const geom = new T.InstancedBufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geom.setIndex([0, 1, 2, 0, 2, 3]);
  const hit = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4);
  const seed = new T.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, random), 4);
  hit.setUsage(T.DynamicDrawUsage);
  geom.setAttribute('hit', hit);
  geom.setAttribute('seed', seed);
  geom.instanceCount = count;
  const move = columns(height, hit, seed);
  const uniforms = {
    front: { value: new T.Vector4() },
    light: { value: new T.Vector2() },
    seconds: { value: 0 },
  };
  const group = new T.Group();
  function layer(vertex, fragment, order, defines = {}) {
    const m = new T.Mesh(
      geom,
      new T.ShaderMaterial({
        uniforms,
        defines,
        vertexShader: common + vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = order;
    group.add(m);
    return m;
  }
  const rings = layer(landing, splashes, 29);
  const beads = layer(landing, splashes, 30, { SPLASH: 1 });
  layer(fall, falls, 31);
  group.visible = false;
  scene.add(group);
  return (p, dt, time) => {
    const c = p.climate;
    // The lagoon's walkable floor lowers the movement waterline only.
    const eye = camera.position;
    const belowSurface = (eye.y < 0 && inLagoon(eye.x, eye.z)) ||
      (p.depth > 0 && eye.y < waterline(eye.x, eye.z));
    group.visible =
      !!c &&
      !p.inVault &&
      !belowSurface &&
      c.rain + c.snow > 0.005;
    if (!group.visible) return;
    rings.visible = beads.visible = c.rain > 0.006;
    move(camera.position, !!p.island);
    uniforms.front.value.set(c.rain, c.snow, c.wind + 0.15 * (shared?.gust?.value ?? 0), c.storm);
    uniforms.light.value.set(c.night, c.flash);
    uniforms.seconds.value = time;
  };
}
