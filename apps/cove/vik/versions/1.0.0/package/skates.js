import * as T from './three.js';
import { lake } from './hinterland.js';
import { randomStream, smooth, clamp } from './valley.js';
import { nearbyLift } from './flight.js';
import { isle } from './isle.js';

const { sin, cos, abs, PI } = Math;
// Closed, tapered body with a pair of broad pectoral fins. A travelling
// wave passes along the fins and down the two thread-like tail lobes.
function form() {
  const pos = [],
    index = [],
    coords = [];
  function sheet(cols, rows, at) {
    const start = pos.length / 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        at(i / cols, j / rows);
        const a = start + j * (cols + 1) + i;
        if (i && j) index.push(a - cols - 2, a - cols - 1, a, a - cols - 2, a, a - 1);
      }
  }
  for (const side of [1, -1]) {
    sheet(48, 24, (i, v) => {
      const u = (2 * i - 1) * side,
        b = abs(u);
      const f = Math.max(0, sin(v * PI)) ** 0.65;
      const w = (0.68 + 0.97 * Math.pow(1 - b, 0.57)) * (1 - b ** 5);
      const height = 0.39 * Math.exp(-13 * u * u) + 0.062 * (1 - b);
      pos.push(3.42 * u, side * height * f, 2.63 * (v - 0.5) * w * 0.773 + 0.384 * b + 0.41 * b * b);
      coords.push(b, v, side);
    });
    sheet(4, 43, (u, v) => {
      const off = u * 2 - 1;
      pos.push(
        side * (0.095 + 0.29 * v + 0.5 * v * v) + off * (0.12 - 0.072 * v) * (1 - v ** 8),
        -0.02,
        1.43 + v * (5.58 + side * 0.375),
      );
      coords.push(off, v, 2);
    });
    sheet(7, 12, (u, v) => {
      pos.push(
        side * (0.46 + 0.41 * v + 0.118 * (2 * u - 1) * (1 - v ** 3)),
        0.065 - 0.24 * sin(v * PI),
        -1.24 - v * 1.16,
      );
      coords.push(u * 2 - 1, v, 3);
    });
  }
  const g = new T.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('mark', new T.Float32BufferAttribute(coords, 3));
  g.boundingSphere = new T.Sphere(new T.Vector3(), 9);
  return g;
}
const vertexShader = `
 attribute vec3 mark;
 varying vec3 sigil,world;
 uniform float beat;
 void main(){
   sigil=mark;
   vec3 p=position;
   if(mark.z<1.5){
     float wave=beat-1.62*mark.x-p.z*.77;
     p.y+=mark.x*mark.x*(.44+1.46*sin(wave))+.115*p.z*sin(beat-.6*p.z);
     p.x*=1.-.127*mark.x*mark.x*abs(sin(wave));
   }else if(mark.z<2.5){
     p.x+=mark.y*.58*sin(.75*beat-1.13*p.z);
     p.y+=.19*sin(beat-.6*p.z)+mark.y*(.9*sin(beat-1.39*p.z)-.35);
   }else p.y+=.115*p.z*sin(beat-.6*p.z);
   world=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`;
const fragmentShader = `
 varying vec3 sigil,world;
 uniform float beat, amber;
 void main(){
  float b=sigil.x,u=sigil.y;
  float v=u+.073*sin(9.*b+1.7*u);
  vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
  vec3 eye=normalize(cameraPosition-world);
  float edge=1.-abs(dot(eye,normal));
  vec3 glow=vec3(.13,1.,.88),gold=vec3(1.,.79,.29);
  vec3 c;
  if(sigil.z<1.5){
   float sweep=smoothstep(.3,.4,v-.35*b);
   c=mix(vec3(.025,.14,.31),vec3(.022,.41,.58),sweep);
   c=mix(c,vec3(.085,.76,.75),smoothstep(.71,.755,v+.22*b));
   if(sigil.z<0.) c=mix(c,vec3(.46,.86,1.),.32+.16*sin(3.*b));
   float shell=abs(length(vec2(b*3.6,(u-.40)*1.7))-.36);
   float bead=length(vec2((b-.144)*2.,u-.124));
   float bars=abs(fract((v-.34*b)*9.+b*2.)-.5);
   float freckles=length(fract(vec2((b+.23*u)*14.,(v-b*.32)*7.))-.5);
   c+=glow*(.18+.24*smoothstep(.37,.53,b))*(1.-smoothstep(.015,.058,bars));
   c+=vec3(.5,1.,.92)*(.54+.35*sin(beat+24.*b))*(1.-smoothstep(.049,.141,freckles));
   c=mix(c,gold,1.-smoothstep(.013,.038,shell));
   c=mix(c,glow,1.-smoothstep(.047,.078,1.-u));
   c=mix(c,vec3(.01,.035,.091),1.-smoothstep(.04,.057,bead));
   c=mix(c,gold,1.-smoothstep(.017,.032,bead));
   c+=glow*(.17*edge+.38*edge*edge+.43*smoothstep(.91,1.,b));
   c=mix(c,vec3(1.,.93,.61),1.-smoothstep(.012,.039,min(u,1.-b)));
  }else{
   c=mix(vec3(.09,.58,.76),glow,1.-abs(b));
   c=mix(c,gold,smoothstep(.65,.94,u));
   c+=.44*(1.-smoothstep(0.,.45,abs(b)));
  }
  vec3 sunfish=vec3(1.3*c.g, .52*c.g*c.g+.23*c.r, .11*c.g+.38*c.r);
  if(amber>.5 && sigil.z<1.5){
   float trim=abs(v-.44*b-.17);
   float dart=abs(fract(8.*b+v)-.5);
   sunfish=mix(sunfish,vec3(.35,.095,.13),1.-smoothstep(.051,.073,trim));
   sunfish=mix(sunfish,vec3(1.,.81,.27),1.-smoothstep(.008,.024,trim+dart*.18));
   sunfish=mix(sunfish,vec3(.98,1.,.79),1.-smoothstep(.012,.039,min(u,1.-b)));
  }
  gl_FragColor=vec4(mix(c,sunfish,amber),1.);
  #include <colorspace_fragment>
 }`;

// A gold ray rises with a visitor on the north side of the updraft. It
// paces the climb, breaks for the landing meadow, then banks back out.
function guideRay() {
  const wind = nearbyLift(lake.x, lake.z + 30);
  const point = (x, y, z) => new T.Vector3(x, y, z);
  const trail = Array.from({ length: 40 }, () => new T.Vector3());
  let y = lake.y + 11,
    orbit = 0,
    path = null,
    elapsed = 0,
    head = 0,
    last = -1;
  const previous = new T.Vector3(),
    velocity = new T.Vector3();
  function current(v) {
    const high = smooth(lake.y + 15, lake.y + 57, y);
    return v.set(
      wind.x + (24 - 8 * high) * sin(orbit),
      y + 2.6 * sin(orbit * 1.48),
      wind.z + (23 - 16 * high) * cos(orbit) - 26 * high,
    );
  }
  function update(v, dir, p, dt, time) {
    const d = Math.hypot(p.x - wind.x, p.z - wind.z);
    const nearby = p.glide && d < wind.r + 52;
    const reset = last < 0 || time < last || time - last > 2;
    last = time;
    previous.copy(v);
    if (reset) {
      path = null;
      y = nearby ? Math.max(lake.y + 11, p.y + 7) : lake.y + 11;
      orbit = 0.28;
    }
    if (path) {
      elapsed += dt;
      path.getPointAt(Math.min(1, elapsed / 18), v);
      if (elapsed >= 18) path = null;
    } else {
      const aiming = p.glide && d < wind.r + (p.z > wind.z ? 151 : 52);
      const target = aiming
        ? clamp(p.y + 7 + Math.max(0, p.vy || 0) * 0.18, lake.y + 11, isle.y + 32)
        : lake.y + 11;
      y += clamp((target - y) * (1 - Math.exp(-5 * dt)), -21 * dt, 35 * dt);
      orbit += dt * (0.5 + 0.16 * smooth(lake.y + 12, lake.y + 66, y));
      current(v);
      if (nearby && y > isle.y + 9) {
        // Set the return tangent into a descending circle above the water.
        orbit = 0;
        y = isle.y + 15;
        const start = v.clone(),
          end = current(new T.Vector3());
        path = new T.CatmullRomCurve3([
          start,
          point(wind.x + 3, isle.y + 28, wind.z - 60),
          point(isle.x - 6, isle.y + 16, isle.z + 49),
          point(isle.x + 10, isle.y + 13, isle.z + 14),
          point(isle.x + 42, isle.y + 24, isle.z - 5),
          point(isle.x + 76, isle.y + 26, isle.z + 23),
          point(wind.x + 54, isle.y + 13, wind.z - 57),
          point(wind.x - 19, isle.y + 23, wind.z - 42),
          end,
        ]);
        elapsed = 0;
      }
    }
    if (reset) {
      velocity.set(1, 0, 0);
      for (let i = 0; i < trail.length; i++) {
        trail[(head + trail.length - i) % trail.length].copy(v).addScaledVector(velocity, -0.5 * i);
      }
    } else if (dt > 0) {
      dir.subVectors(v, previous).multiplyScalar(1 / dt);
      velocity.lerp(dir, 1 - Math.exp(-7 * dt));
      // Record knots at half-metre intervals, including fast climbs.
      for (let i = 0; i < trail.length && trail[head].distanceToSquared(v) > 0.25; i++) {
        const next = (head + 1) % trail.length,
          old = trail[head];
        trail[next].copy(old).lerp(v, 0.5 / old.distanceTo(v));
        head = next;
      }
    }
    dir.copy(velocity).normalize();
  }
  return {
    update,
    wake: (v, age) => v.copy(trail[(head + trail.length - 5 - Math.floor(27 * age)) % trail.length]),
  };
}

// Their paths cross at different heights. Leave a wake of light on the
// same orbit, so the trail follows a banking turn without a history buffer.
export function skates(scene, regions) {
  const model = form(),
    group = new T.Group();
  scene.add(group);
  const school = [
    [0, 2.65, 0, 0],
    [-0.29, 1.46, 5, -11],
    [-0.54, 1.01, -2.8, -4],
    [2.5, 1.85, 7, -7],
    [2.83, 0.94, 2, -15],
    [0, 1.34, 0, 0],
  ];
  // A separate ray clears the southern lip of Nordhorn. It crosses the
  // arriving rider's view before banking north towards the island. The
  // original guide stays with the thermal, even when the rider goes on foot.
  const summit = new T.CatmullRomCurve3(
    [
      [410, 370, -1160],
      [435, 414, -1200],
      [460, 428, -1231],
      [467, 424, -1251],
      [456, 425, -1271],
      [441, 423, -1302],
      [437, 402, -1394],
      [441, 366, -1516],
      [437, 364, -1650],
      [469, 396, -1756],
      [508, 402, -1825],
    ].map((v) => new T.Vector3(...v)),
  );
  const rng = randomStream(7314);
  const guide = guideRay(),
    leader = school.length - 1;
  const mesh = school.map((_, id) => {
    const mat = new T.ShaderMaterial({
      uniforms: { beat: { value: 0 }, amber: { value: id === leader ? 1 : 0 } },
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
    });
    const o = new T.Mesh(model, mat);
    o.layers.enable(1);
    group.add(o);
    return o;
  });
  function orbit(v, t, h, r) {
    return v.set(
      lake.x + (83 + r) * sin(t),
      lake.y + 13 + h + 6.8 * sin(2 * t + 0.25) + 2.53 * cos(3 * t + 0.94),
      lake.z + 11 + (64 + r * 0.55) * cos(t) + 4.4 * sin(t * 3),
    );
  }
  const traveler = new T.Mesh(model, mesh[leader].material.clone());
  traveler.name = 'Nordhorn migrant';
  traveler.material.uniforms.amber.value = 0.89;
  traveler.visible = false;
  group.add(traveler);
  const length = summit.getLength();
  let journey = -1;
  function pass(p, dt, time) {
    const d = Math.hypot(p.x - 442, p.z + 1250);
    if (d > 700 || p.y < 190) journey = -1;
    if (journey < 0 && d < 24 && p.y > 387) journey = 0;
    traveler.visible = journey >= 0 && journey < length;
    if (journey < 0) return;
    journey += dt * 23;
    if (journey > length + 92) {
      journey = -1;
      return;
    }
    if (!traveler.visible) return;
    const u = Math.min(1, journey / length);
    summit.getPointAt(u, traveler.position);
    summit.getTangentAt(u, dir);
    traveler.rotation.set(
      Math.asin(dir.y),
      Math.atan2(-dir.x, -dir.z),
      0.19 * sin(time * 1.4) + 0.67 * smooth(40, 87, journey) * (1 - smooth(102, 159, journey)),
      'YXZ',
    );
    traveler.material.uniforms.beat.value = time * 1.83;
    traveler.scale.setScalar(2.18 * smooth(0, 60, journey) * (1 - smooth(length - 65, length, journey)));
  }
  const sparks = new T.BufferGeometry(),
    count = school.length * 84;
  const a = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const seeds = Float32Array.from({ length: count * 4 }, rng);
  sparks.setAttribute('position', a);
  const light = new T.Points(
    sparks,
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `uniform float time;varying float power; varying vec3 tint;
    void main(){
     vec4 v=modelViewMatrix*vec4(position,1.);
     float age=float(gl_VertexID%84)/84.;
     tint=gl_VertexID/84==${leader} ? vec3(.84,.46,.067) : vec3(.44,1.,.95);
     power=(.46+.54*sin(float(gl_VertexID)*.73+3.*time))*(1.-age);
     gl_Position=projectionMatrix*v;
     gl_PointSize=clamp((210.+235.*power)/max(1.,-v.z),1.,21.);
    }`,
      fragmentShader: `varying float power;varying vec3 tint;
    void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);
     gl_FragColor=vec4(tint,power*(1.-smoothstep(.02,.98,d))*(.64+.75*(1.-smoothstep(.02,.13,d))));}`,
    }),
  );
  light.frustumCulled = false;
  group.add(light);
  regions.prepare(group, lake.x, lake.z, 570);
  const dir = new T.Vector3(),
    pt = new T.Vector3();
  return (p, dt, time) => {
    const d = Math.hypot(p.x - lake.x, p.z - lake.z);
    group.visible = d < 570;
    if (!group.visible) {
      journey = -1;
      return;
    }
    pass(p, dt, time);
    let k = 0;
    school.forEach(([lag, scale, h, r], id) => {
      const o = mesh[id],
        t = time * 0.134 + lag - 0.12;
      const beat = time * (1.97 + id * 0.093) + id * 1.13;
      if (id === leader) guide.update(o.position, dir, p, dt, time);
      else {
        orbit(o.position, t, h, r);
        orbit(dir, t + 0.008, h, r)
          .sub(o.position)
          .normalize();
      }
      o.rotation.set(
        Math.asin(clamp(dir.y, -1, 1)) * (id === leader ? 0.68 : 1),
        Math.atan2(-dir.x, -dir.z),
        0.28 + 0.16 * sin(t * 3) + 0.13 * sin(beat * 0.51),
        'YXZ',
      );
      o.material.uniforms.beat.value = beat;
      o.scale.setScalar(scale);
      for (let j = 0; j < 84; j++, k++) {
        const age = j / 84;
        if (id === leader) guide.wake(pt, age);
        else orbit(pt, t - 0.155 * scale - age * 0.48, h, r);
        const drift = 1.21 + age * 4.6;
        a.setXYZ(
          k,
          pt.x + (seeds[k * 4] - 0.5) * drift,
          pt.y + (seeds[k * 4 + 1] - 0.5) * drift + age * 1.3,
          pt.z + (seeds[k * 4 + 2] - 0.5) * drift,
        );
      }
    });
    a.needsUpdate = true;
    light.material.uniforms.time.value = time;
  };
}
