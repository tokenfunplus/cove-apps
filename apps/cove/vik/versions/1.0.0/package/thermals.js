import { skyTrail } from './sky-trail.js';
import * as T from './three.js';
import { thermals as columns, valleyWind, hornLife, liftCenter } from './flight.js';
import { waterline } from './hinterland.js';
import { randomStream, smooth } from './valley.js';

// Each updraft is one mesh. The long, paired brushstrokes, loose feathers,
// leaves and pinpricks of light all travel in the same rising spiral.
function windGeometry(height, radius, seed, summoned = false) {
  const rand = randomStream(seed);
  const position = [],
    flow = [],
    index = [];
  function strip(rows, kind, offset, angle, orbit, speed, folded = false) {
    const cols = folded ? 3 : 2;
    const base = position.length / 3;
    for (let row = 0; row <= rows; row++)
      for (let col = 0; col < cols; col++) {
        position.push((col * 2) / (cols - 1) - 1, row / rows, kind);
        flow.push(offset, angle, orbit, speed);
        const i = base + row * cols + col;
        if (col && row) index.push(i - cols - 1, i - cols, i, i - cols - 1, i, i - 1);
      }
  }
  const arcs = Math.ceil((height + 44) / 8);
  for (let i = 0; i < arcs; i++) {
    const path = [(i + rand() * 0.65) / arcs, i * 2.4 + rand(), 0.36 + rand() * 0.42, 6.5 + rand() * 2.2];
    strip(32, 0, ...path);
    if (i % 3 !== 2) strip(28, 1, ...path);
  }
  // Two short curls reveal the point where the breeze leaves the grass.
  for (let i = 0; i < 2; i++) {
    strip(40, 0, i * 0.5, 3.1 * i, 0.27 + 0.16 * i, -1);
    strip(40, 1, i * 0.5, 3.1 * i, 0.27 + 0.16 * i, -1);
  }
  // Three close coils rise with the front of a newly called wind.
  if (summoned)
    for (let i = 0; i < 3; i++) {
      strip(64, 0, i * 0.43, i * 2.094, 0.28, -2);
      strip(64, 1, i * 0.43, i * 2.094, 0.28, -2);
    }
  const specks = Math.ceil(height * (summoned ? 6.1 : 3.6));
  for (let i = 0; i < specks; i++) {
    const kind = i % 9 === 0 ? 2 : i % 3 === 1 ? 3 : 4;
    strip(
      kind === 4 ? 1 : 6,
      kind,
      (i + rand()) / specks,
      rand() * 6.28,
      0.12 + 0.74 * rand(),
      4.5 + rand() * 4,
      kind !== 4,
    );
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('flow', new T.Float32BufferAttribute(flow, 4));
  g.setIndex(index);
  g.boundingSphere = new T.Sphere(
    new T.Vector3(0, height * 0.5, 0),
    Math.hypot(height * 0.5 + 3, radius + 4),
  );
  return g;
}

const vertexShader = `
  attribute vec4 flow;
  uniform float time, gust, span, radius, beacon, age, strength;
  varying vec2 coord;
  varying vec4 shade;
  varying float type;
  void main() {
    float side = position.x, u = position.y;
    coord = vec2(side, u * 2. - 1.);
    type = position.z;
    float seed = flow.y;
    float wave = sin(seed * 32.1);
    float size = .8 + .24 * wave;
    float rise = time * flow.w;
    float y;
    bool curl=flow.w<0.;
    bool crest=flow.w < -1.;
    if(crest) {
      y=max(.25,age*14.-4.+u*9.+flow.x+.33*type);
    }else if(curl){
      y= 1.75 + 1.4*flow.x + .49*sin(1.4*time+seed) + u*u*5. + .23*type;
    } else if(type < 1.5) {
      // Wrap the whole stroke while it is beyond the two faded ends.
      y = mod(flow.x * (span+44.) + rise, span+44.) - 22.;
      y += (u - .5) * (22. + 7. * wave - 5. * type) + .85 * type;
    } else {
      y = mod(flow.x * span + rise, span);
    }
    float bend = .29 * sin(y * .132 - time*.71 + seed);
    float twist = 1.08 / max(9., .62 * radius);
    float a = seed + y * twist + bend + time * .07;
    float r = flow.z * radius * (.87 + .085 * sin(y*.149 - time*.61 + seed) + gust*.03);
    if(crest){
      a=seed+age*1.9+u*5.2;
      r*= (.52+.73*smoothstep(0.,1.3,age))*(1.18-.37*u);
    } else if(curl) {
      a= seed + time*.86 + u*3.4;
      r*= 1.42 - .69*u;
    }
    vec3 outwards = vec3(cos(a), 0., sin(a));
    vec3 tangent = vec3(-outwards.z, 0., outwards.x);
    vec3 center = modelMatrix[3].xyz + outwards * r + vec3(0., y, 0.);
    vec3 view = cameraPosition - center;
    float d = length(view);
    vec3 eye = view/max(.001,d);
    float fade = smoothstep(.2, curl ? 1. : 4., y) * (1.-smoothstep(span-12.,span,y))
      * smoothstep(1.7,5.,d) * (1.-smoothstep(72.,393.,d));
    float flare = 1. + min(1.8, d*.009);
    if(type<1.5){
      vec3 along = normalize(tangent * r * twist + vec3(0.,1.,0.));
      if(curl) along=normalize(tangent*r-outwards*.24*r+vec3(0.,3.*u,0.));
      vec3 across = normalize(cross(along,eye) + vec3(.00001));
      float brush = sin(3.14159*u);
      float width = (.143-.096*type) * size * flare;
      center += across * (side * width * brush + type*(.29 + .31*brush));
      shade = vec4(mix(vec3(.36,1.,.97),vec3(1.,1.,.92),u),fade * (curl?.58:.37+.13*type) * brush * (1.+.21*gust));
    }else if(type<3.5){
      // Fold along the shaft; opposite halves catch different amounts of sun.
      bool feather = type<2.5;
      float angle = time * (2.4 + .94*wave) + seed;
      vec3 along = normalize(tangent + vec3(0., .46 + .63*sin(angle), 0.));
      vec3 across = outwards*cos(angle) + cross(along,outwards)*sin(angle);
      float w = sin(3.14159*u) * (feather?.076:.094);
      float shaft = (u-.5) * (feather?.56:.28);
      center += (shaft*along + (side*w + .034*sin(u*3.14159))*across + cross(along,across)*abs(side)*w*.49) * size * flare;
      vec3 color = feather ? vec3(1.,1.,.89) : mix(vec3(1.,.29,.024),vec3(1.,.91,.28),.55+.43*wave);
      shade = vec4(mix(color,vec3(1.,.98,.73),.51*(1.-abs(side))) * (.92 + .19*side),fade);
    }else{
      float pulse = pow(.5 + .5*sin(4.1*time+seed*7.),3.);
      center += vec3(coord,0.) * mat3(viewMatrix) * (.076 + pulse*.136) * size * flare;
      shade = vec4(1.,.99,.67,fade*(.41+.59*pulse));
    }
    if(age>=0.){
      float front=(1.-smoothstep(6.+age*38.,17.+age*38.,y))*strength;
      shade.rgb=mix(shade.rgb, type<1.5 ? mix(vec3(.009,.94,.67),vec3(.57,1.,.91),u) : vec3(1.,.81,.26),.86);
      shade.a*=front*(crest ? 1.12 : (type<1.5 ? .93 : 1.12));
    }
    float warm=beacon*smoothstep(18.,82.,d);
    shade.rgb=mix(shade.rgb,vec3(1.,.85,.33),warm*.54);
    shade.a*=1.+warm*.68;
    gl_Position = projectionMatrix*viewMatrix*vec4(center,1.);
  }`;
const fragmentShader = `
  varying vec2 coord;
  varying vec4 shade;
  varying float type;
  void main(){
    gl_FragColor = shade;
    if(type<1.5) gl_FragColor.a *= 1.-smoothstep(.25,1.,abs(coord.x));
    if(type>3.5) {
      vec2 p=abs(coord);
      gl_FragColor.a *= (1.-smoothstep(.07,.68,6.*p.x*p.y+.59*dot(p,p)));
    }
    #include <colorspace_fragment>
  }`;

export function thermals(scene, height) {
  const clock = { value: 0 },
    breeze = { value: 0 };
  function windMesh(r, span, i, summoned = false) {
    const material = new T.ShaderMaterial({
      uniforms: {
        time: clock,
        gust: breeze,
        span: { value: span },
        radius: { value: r },
        beacon: { value: 0 },
        age: { value: -1 },
        strength: { value: 1 },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      forceSinglePass: true,
    });
    const mesh = new T.Mesh(windGeometry(span, r, 6929 + i, summoned), material);
    scene.add(mesh);
    return mesh;
  }
  let gustMesh;
  const effects = columns.map(({ x, z, r, top }, i) => {
    const base = Math.max(height(x, z), waterline(x, z));
    const mesh = windMesh(r, Math.max(1, top - base), i);
    mesh.position.set(x, base, z);
    mesh.userData.lift = columns[i];
    return mesh;
  });
  const trail = skyTrail(scene, height, clock);
  return (p, dt, time, gust) => {
    clock.value = time;
    breeze.value = gust;
    trail(p, dt);
    const horn = p.hornLift;
    if (horn && p.canGlide) {
      if (!gustMesh) gustMesh = windMesh(horn.r, horn.top - horn.base, columns.length, true);
      gustMesh.visible = true;
      gustMesh.position.set(horn.x, horn.base, horn.z);
      const age = p.time - p.hornTime;
      const uniforms = gustMesh.material.uniforms;
      uniforms.age.value = age;
      uniforms.strength.value = 1 - smooth((horn.life??hornLife) - 0.61, horn.life??hornLife, age);
    } else if (gustMesh) gustMesh.visible = false;
    const next = valleyWind.get(p.windSource);
    for (const mesh of effects) {
      const lift = mesh.userData.lift;
      if (lift.elder && p.peak?.rise > 0.94) {
        const a = liftCenter(lift, p.peak);
        const base = Math.max(height(a.x, a.z), waterline(a.x, a.z));
        mesh.position.set(a.x, base, a.z);
        mesh.material.uniforms.span.value = Math.max(1, lift.top - base);
      }
      mesh.material.uniforms.beacon.value =
        next === lift || (lift.elder && p.shoulderWind === lift.elder) ? 1 : 0;
      mesh.visible =
        p.canGlide &&
        (!lift.elder || p.peak?.rise > 0.94) &&
        (!lift.orrery || (p.combat?.cleared && !p.combat.replay)) &&
        Math.hypot(mesh.position.x - p.x, mesh.position.z - p.z) < 540;
    }
  };
}
