import * as T from './three.js';
import { glow } from './objective-glow.js';

const tau = 2 * Math.PI;
const brass = 0x966138,
  gold = 0xe0ac57,
  glint = 0xffe4a0,
  iron = 0x373440;
const teams = [
  { cloth: 0x1e519f, shade: 0x10274d, gem: 0x1685ff, light: 0x7affff },
  { cloth: 0xb7292e, shade: 0x601624, gem: 0xff2b4f, light: 0xffb87c },
];
const styles = [
  [0xd9cba7, 0x918979, 0x715b45],
  [0xcaba85, 0x677557, 0x384636],
  [0xa68c76, 0x705952, 0x473539],
  [0xb8e2ee, 0x698aa7, 0x334865],
  [0xa497b7, 0x544759, 0x342435],
];
const radial = (a, r, h) => [Math.sin(a) * r, h, Math.cos(a) * r];

// Rear buttresses stay clear of the near half of the pool. Each faction has a
// different skyline even at the widest zoom.
function spires(m, race, p, stone) {
  const [pale, mid, dark] = stone;
  for (const sign of [-1, 1]) {
    const x = sign * 1.65,
      z = -1.41;
    const at = (dx, y, dz = 0) => [x + sign * dx, y, z + dz];
    const pier = (width, y, h, col, taper = 1) => m.post(8, taper, col, x, y, z, width, h, width);
    pier(0.88, 0.65, 1.06, dark, 0.9);
    pier(0.86, 1.19, 0.15, gold, 0.95);
    pier(0.71, 1.93, 1.4, mid, 0.81);
    pier(0.64, 2.63, 0.2, pale, 1.16);
    pier(0.76, 2.77, 0.14, brass);
    pier(0.71, 2.9, 0.13, gold, 0.88);
    for (const side of [-1, 1]) {
      m.beam(pale, 0.095, at(0.205 * side, 1.25, 0.29), at(0.17 * side, 2.6, 0.255), 0.86, 5);
      m.beam(gold, 0.076, at(0.225 * side, 2.22, 0.33), at(0, 1.62, 0.4), 1);
    }
    m.box(p.cloth, ...at(0, 2.09, 0.324), 0.356, 0.87, 0.09);
    m.jewel(p.light, ...at(0, 2.17, 0.407), 0.225, 0.427, 0.144);
    m.beam(dark, 0.25, at(0.04, 1), at(0.74, 0.43, 0.64), 1.7);
    switch (race) {
      case 0:
        pier(0.86, 3.44, 1.04, p.cloth, 0.05);
        for (const k of [-1, 1]) m.beam(gold, 0.063, at(0.33 * k, 2.98, 0.26), at(0, 4, 0.01), 0.4);
        m.jewel(glint, ...at(0, 4.02), 0.25, 0.46, 0.25);
        m.beam(brass, 0.13, at(-0.16, 3.24), at(-0.77, 3.69), 0.48);
        m.jewel(gold, ...at(-0.72, 3.66), 0.32, 0.53, 0.18, 0, 0, sign * 0.6);
        break;
      case 1:
        for (const k of [-1, 1]) {
          const end = at(k * 0.53, 3.84 + k * 0.24);
          m.beam(0x78533a, 0.24, at(0, 2.8), end, 0.36, 6);
          for (let i = 0; i < 3; i++) {
            const dx = k * (0.24 + i * 0.19);
            m.jewel(
              i % 2 ? 0x98b65d : 0x53864d,
              ...at(dx, 3.25 + i * 0.35 + k * 0.16, 0.03),
              0.45,
              0.85,
              0.53,
              0,
              0,
              -k * sign * 0.64,
            );
          }
        }
        m.jewel(0xd2ec70, ...at(0, 3.39, 0.2), 0.24, 0.68, 0.24);
        break;
      case 2:
      case 4:
        for (const k of [-1, 1]) {
          const color = race === 2 ? 0xead6af : 0x807194;
          const base = at(0.19 * k, 2.8),
            elbow = at(0.48 * k, 3.43),
            tip = at(0.35 * k, 3.94 + 0.21 * k);
          m.beam(color, 0.37, base, elbow, 0.66, 7);
          m.beam(color, 0.254, elbow, tip, 0.05, 7);
          m.beam(iron, 0.38, base, at(0.294 * k, 3.02), 0.85, 7);
        }
        m.jewel(race === 2 ? 0xf94d2a : 0xba5cff, ...at(0, 3.36), 0.41, 1.04, 0.41);
        break;
      default:
        for (const k of [-1, 0, 1])
          m.jewel(
            k ? 0x5aa7d5 : 0xb9f6ff,
            ...at(0.31 * k, 3.52 - 0.23 * Math.abs(k)),
            0.55,
            k ? 1.29 : 1.93,
            0.62,
            0,
            0.35,
            -sign * k * 0.4,
          );
    }
  }
}

function masonry(Sculpt, race, p) {
  const m = new Sculpt(),
    stone = styles[race],
    [pale, mid, dark] = stone;
  const course = (r, y, h, col, taper = 1, n = 16) => m.post(n, taper, col, 0, y, 0, 2 * r, h, 2 * r);
  course(2.78, 0.113, 0.21, dark, 0.97);
  course(2.62, 0.241, 0.12, mid);
  course(2.5, 0.341, 0.12, brass);
  course(2.47, 0.422, 0.1, p.shade);
  course(2.29, 0.483, 0.056, 0x154153);
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24;
    const block = (radius, y, w, h, d, c) => m.box(c, ...radial(a, radius, y), w, h, d, 0, a, 0);
    block(2.61, 0.219, 0.668, 0.178, 0.377, i % 2 ? mid : pale);
    block(2.4, 0.49, 0.636, 0.35, 0.35, i % 2 ? p.shade : p.cloth);
    block(2.41, 0.66, 0.651, 0.068, 0.4, gold);
    block(2.4, 0.737, 0.634, 0.116, 0.399, pale);
    block(2.197, 0.687, 0.577, 0.06, 0.056, brass);
    if (i % 3 === 0) {
      block(2.498, 0.634, 0.454, 0.495, 0.455, dark);
      block(2.499, 0.887, 0.483, 0.096, 0.493, gold);
      block(2.499, 0.959, 0.38, 0.075, 0.376, pale);
      m.jewel(gold, ...radial(a, 2.734, 0.622), 0.33, 0.43, 0.155, 0, a, 0);
      m.jewel(p.gem, ...radial(a, 2.788, 0.622), 0.2, 0.274, 0.119, 0, a, 0);
    } else m.jewel(glint, ...radial(a, 2.59, 0.51), 0.127, 0.178, 0.076, 0, a, 0);
  }
  spires(m, race, p, stone);
  // The centerpiece holds eight brass spouts and a levitating shard.
  course(0.92, 0.721, 0.44, dark, 0.73, 8);
  course(0.71, 0.967, 0.12, gold, 0.94, 8);
  course(0.576, 1.34, 0.77, p.shade, 0.75, 8);
  course(0.45, 1.739, 0.21, mid, 1.57, 8);
  course(0.727, 1.885, 0.121, gold, 0.94, 8);
  course(0.676, 2, 0.14, dark, 1.22, 8);
  course(0.86, 2.104, 0.095, glint, 0.99, 8);
  course(0.78, 2.163, 0.04, p.gem, 1, 8);
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.5) * tau) / 8;
    m.beam(pale, 0.169, radial(a, 0.55, 1.04), radial(a, 0.433, 1.7), 0.76, 5);
    m.beam(brass, 0.241, radial(a, 0.58, 2.011), radial(a, 0.897, 2.174), 0.72, 7);
    m.beam(gold, 0.134, radial(a, 0.405, 2.1), radial(a, 0.57, 2.58), 0.28, 6);
    m.jewel(p.light, ...radial(a, 0.587, 2.577), 0.117, 0.245, 0.12);
  }
  return m.finish();
}

function shard(Sculpt, p) {
  const m = new Sculpt();
  m.jewel(p.gem, 0, 0, 0, 1.21, 2.08, 1.21);
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4;
    const edge = radial(a, 0.608, 0);
    m.beam(p.light, 0.045, [0, 1.05, 0], edge, 0.51, 5);
    m.beam(p.light, 0.037, edge, [0, -1.05, 0], 0.43, 5);
    m.beam(gold, 0.08, edge, radial(a + tau / 4, 0.608, 0), 1, 5);
    m.jewel(glint, ...edge, 0.15, 0.27, 0.15);
    m.jewel(p.gem, ...radial(a, 1.015, 0.04), 0.275, 0.78, 0.275, 0, a, 0);
    m.jewel(glint, ...radial(a, 1.015, 0.04), 0.305, 0.175, 0.305, 0, a, 0);
  }
  return m.finish();
}

const bases = new Map(),
  cores = new Map(),
  waters = [];
let poolGeometry;
export function makeFountain(Sculpt, team = 0, race = 0) {
  const key = race * 2 + team,
    p = teams[team];
  if (!bases.has(key)) bases.set(key, masonry(Sculpt, race, p));
  if (!cores.has(team)) cores.set(team, shard(Sculpt, p));
  const root = new T.Group(),
    crystal = cores.get(team).clone();
  const halo = new T.Sprite(glow(p.light));
  const stream = (waters[team] ??= liquid(team));
  const pool = new T.Mesh((poolGeometry ??= water()), stream.mat);
  root.add(bases.get(key).clone(), pool, crystal, halo);
  crystal.position.y = 3.65;
  root.userData.animate = (time, moving, age, e) => {
    stream.time.value = time;
    const pulse = Math.sin(time * 2.8 + team);
    crystal.rotation.y = time * 0.72;
    crystal.position.y = 3.65 + 0.11 * pulse;
    halo.position.set(0, crystal.position.y + 0.07, 0.54);
    const s = 2.88 + 0.43 * pulse + (age < 0.42 ? 0.42 : 0);
    halo.scale.set(s, s, 1);
  };
  return root;
}

// A single draw call includes the pool, eight parabolic jets, and spray from
// every impact. UV.x is distance along the stream, UV.y is the stream number.
// A negative coordinate marks the basin or the ballistic droplets.
function water() {
  const floats = [],
    uv = [],
    indices = [];
  const vertex = (pos, u, v) => {
    floats.push(...pos);
    uv.push(u, v);
    return uv.length / 2 - 1;
  };
  const at = (angle, r, h) => new T.Vector3(...radial(angle, r, h));
  const sample = (a, t) => at(a, 0.851 + t * 1.078, 2.16 + 1.865 * t - 3.47 * t * t);
  const center = vertex([0, 0.57, 0], -1, 0);
  for (let i = 0; i <= 48; i++) {
    const index = vertex(radial((i * tau) / 48, 2.29, 0.57), -1, 0);
    if (i) indices.push(center, index - 1, index);
  }
  const sides = 7,
    steps = 24;
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.5) * tau) / 8;
    const axis = at(a + Math.PI / 2, 1, 0);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        u = sample(a, t),
        tangent = sample(a, t + 0.001)
          .sub(u)
          .normalize();
      const ortho = new T.Vector3().crossVectors(tangent, axis);
      const r = 0.107 + 0.04 * Math.cos(t * 4.6);
      for (let k = 0; k < sides; k++) {
        const angle = (tau * k) / sides;
        const p = u
          .clone()
          .addScaledVector(axis, r * Math.cos(angle))
          .addScaledVector(ortho, r * Math.sin(angle));
        const v = vertex(p.toArray(), t, j);
        const w = k === sides - 1 ? v - sides + 1 : v + 1;
        if (i) indices.push(v - sides, w - sides, v, w - sides, w, v);
      }
    }
    for (let k = 0; k < 14; k++) {
      const phase = (k * 0.618 + j * 0.137) % 1;
      const pos = sample(a, 1);
      const r = 0.019 + 0.034 * phase;
      const base = vertex([pos.x, pos.y + 0.083, pos.z], -2, phase);
      for (let q = 0; q < 4; q++)
        vertex(
          [pos.x + r * Math.cos((q * tau) / 4), pos.y, pos.z + r * Math.sin((q * tau) / 4)],
          -2,
          phase,
        );
      vertex([pos.x, pos.y - 0.075, pos.z], -2, phase);
      for (let q = 0; q < 4; q++) {
        const v = base + 1 + q,
          w = base + 1 + ((q + 1) % 4);
        indices.push(base, w, v, base + 5, v, w);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(floats, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Stay on the same Lambert material path as the rest of the buildings so
// hit flashes can tint even the water. No texture uploads during animation.
function liquid(team) {
  const time = { value: 0 };
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide });
  mat.onBeforeCompile = (program) => {
    program.uniforms.tide = time;
    program.uniforms.tint = { value: new T.Color(team ? 0xba56dc : 0x13ecff) };
    const shared = 'varying vec3 pool; varying vec2 jet; uniform float tide;\n';
    program.vertexShader =
      shared +
      program.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      pool=position;
      jet=uv;
      if(uv.x < -1.5){
        float life=fract(tide*(1.65+uv.y*.94)+uv.y);
        float a=22.5*uv.y;
        transformed.xz+=vec2(cos(a),sin(a))*.4*life;
        transformed.y+=life*(1.-life)*(.84+uv.y*.86);
      }
    `,
      );
    program.fragmentShader =
      shared +
      'uniform vec3 tint;\n' +
      program.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 lightWater;
      if(jet.x < -1.5) lightWater=mix(tint,vec3(1.),.83);
      else if(jet.x < 0.){
        float d=length(pool.xz);
        float angle=atan(pool.x,pool.z);
        float spot=length(vec2(d-1.94,mod(angle,.785398)-.392699));
        float foam=1.-smoothstep(.05,.19,spot);
        float ripples=sin(52.*spot-8.7*tide)*exp(-4.*spot);
        float drift=sin(17.*pool.x+tide+2.*sin(11.*pool.z-tide))+sin(21.*pool.z-2.*tide+sin(pool.x*15.+tide));
        float glint=pow(1.-.5*abs(drift),7.);
        float wash=.2+.125*sin(9.*d-tide*3.+drift)+.14*glint+.33*ripples;
        lightWater=mix(vec3(.005,.124,.26),tint,wash)+vec3(.37,.69,.85)*foam;
      }else{
        float t=jet.x;
        float edge=pow(1.-abs(normal.z),2.);
        float flow=sin(t*24.-9.*tide+jet.y*2.55+normal.y*2.);
        float foam=pow(.5+.5*flow,4.)+smoothstep(.82,1.,t);
        lightWater=mix(vec3(.003,.24,.54),tint,.48+.27*flow)+vec3(.8,.92,1.)*(.58*edge+.31*foam);
      }
      outgoingLight=lightWater+totalEmissiveRadiance;
      #include <opaque_fragment>
    `,
      );
  };
  return { mat, time };
}
