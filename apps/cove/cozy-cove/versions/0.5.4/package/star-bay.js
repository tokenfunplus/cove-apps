import * as T from './three.js';
import { group, ball, rock, box, post, batch, random } from './shore.js';

const { sin, cos, PI } = Math;
const snow = 0xe6ffff,
  ice = 0x89c8fa,
  cream = 0xffebac,
  amber = 0xffab40,
  scarlet = 0xff5448;
const slate = 0x455085,
  ink = 0x21274a,
  pine = 0x258f88,
  oak = 0xb3654b;
const seaLevel = -0.76;
function taper(g, c, x, y, z, r1, r2, h, n = 9) {
  const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n));
  m.userData.tint = new T.Color(c);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function lit(g) {
  const obj = batch(g);
  obj.material = new T.MeshBasicMaterial({ vertexColors: true });
  obj.castShadow = false;
  return obj;
}
function fir(g, x, z, k) {
  const f = group(g, x, 0, z);
  f.scale.setScalar(k);
  post(f, oak, 0, 0.16, 0, 0.1, 0.32);
  for (let j = 0; j < 3; j++) {
    const r = 0.341 - 0.061 * j,
      h = 0.541 - 0.043 * j,
      y = 0.406 + j * 0.241;
    taper(f, j === 0 ? 0x126f74 : pine, 0, y, 0, 0.009, r, h, 7);
    taper(f, snow, 0, y + 0.108, 0, 0.003, r * 0.82, h * 0.92, 7);
  }
}
function lodge(g, lamps, x, z, k, turn, c) {
  const body = group(g, x, 0, z),
    glass = group(lamps, x, 0, z);
  for (const part of [body, glass]) {
    part.rotation.y = turn;
    part.scale.setScalar(k);
  }
  box(body, oak, 0, 0.379, 0, 0.99, 0.758, 0.81);
  box(body, c, 0, 0.473, 0, 0.961, 0.536, 0.823);
  box(body, ink, 0, 0.224, 0.429, 0.201, 0.448, 0.03);
  for (const side of [-1, 1]) {
    box(body, ink, side * 0.309, 0.409, 0.424, 0.253, 0.273, 0.034);
    box(glass, cream, side * 0.309, 0.408, 0.446, 0.198, 0.227, 0.035);
    box(body, oak, side * 0.309, 0.408, 0.471, 0.023, 0.23, 0.018);
    box(glass, amber, side * 0.498, 0.408, 0.036, 0.02, 0.217, 0.217);
    const x = side * 0.297;
    box(body, c, x, 0.877, 0, 0.859, 0.143, 1.111).rotation.z = -side * 0.682;
    box(body, snow, x, 0.971, 0, 0.896, 0.108, 1.11).rotation.z = -side * 0.682;
    for (let i = 0; i < 5; i++) {
      const u = i * 0.132 + 0.053;
      box(
        glass,
        [amber, cream, 0x7bfaff][i % 3],
        u * side,
        1.027 - u * 0.812,
        0.565,
        0.046,
        0.062,
        0.054,
      );
    }
  }
  box(body, oak, 0.288, 1.088, -0.19, 0.193, 0.567, 0.187);
  box(body, snow, 0.288, 1.371, -0.19, 0.227, 0.073, 0.212);
  box(body, snow, 0, 0.058, 0.567, 0.388, 0.117, 0.235);
}
// A short red-and-white tower. The beam rotates independently of its glass cage.
function lightHouse(g, lamps) {
  const x = -3.557,
    z = 0.42;
  for (let j = 0; j < 4; j++)
    taper(
      g,
      j % 2 ? cream : scarlet,
      x,
      0.167 + j * 0.333,
      z,
      0.382 - j * 0.048,
      0.43 - j * 0.048,
      0.337,
      12,
    );
  box(g, ink, x, 0.23, z + 0.385, 0.222, 0.435, 0.055);
  for (const side of [-1, 1]) box(lamps, amber, x + side * 0.147, 0.954, z + 0.242, 0.101, 0.184, 0.095);
  post(g, ink, x, 1.379, z, 0.812, 0.117);
  post(lamps, cream, x, 1.635, z, 0.493, 0.436);
  for (let i = 0; i < 6; i++)
    post(g, ink, x + 0.256 * sin((i * PI) / 3), 1.629, z + 0.256 * cos((i * PI) / 3), 0.045, 0.472);
  post(g, scarlet, x, 1.893, z, 0.777, 0.094);
  taper(g, scarlet, x, 2.077, z, 0.037, 0.389, 0.318);
  taper(g, snow, x, 2.136, z, 0.037, 0.307, 0.256);
  ball(g, amber, x, 2.277, z, 0.077, 0.077, 0.077);
  const arm = group(g.parent.parent, x, 1.3, z);
  const beam = new T.Mesh(
    new T.ConeGeometry(0.622, 3.77, 26, 1, true),
    new T.ShaderMaterial({
      vertexShader:
        'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(1.,.79,.4,.183*v*v);}',
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
  );
  beam.position.set(1.885, 0, 0);
  beam.rotation.z = PI / 2;
  arm.add(beam);
  arm.rotation.z = -0.314;
  return arm;
}
function floe(g, x, z, w, d, rng) {
  const land = group(g, x, -0.352, z);
  rock(land, slate, 0, -0.325, 0, w, 0.473, d);
  rock(land, ice, 0, -0.133, 0, w * 0.953, 0.216, d * 0.977);
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      k = 0.124 + 0.176 * rng();
    const dx = w * 0.9 * sin(a),
      dz = d * 0.9 * cos(a);
    rock(land, i % 2 ? slate : 0x626b9b, dx, -0.251, dz, k, 0.271, k);
    rock(land, snow, dx, -0.136, dz, k * 0.99, 0.158, k * 0.94);
  }
  const cap = taper(land, snow, 0, -0.047, 0, 0.901, 0.986, 0.129, 14);
  cap.scale.set(w, 1, d);
  return land;
}
function archipelago(g) {
  const terrain = group(g),
    windows = group(g),
    rng = random(286);
  floe(terrain, -4.683, 0.168, 1.695, 1.421, rng);
  const tower = group(terrain, 0, -0.334, 0),
    glass = group(windows, 0, -0.334, 0);
  const beam = lightHouse(tower, glass);
  for (const [x, z, k] of [
    [-4.238, 0.24, 0.818],
    [-4.497, -0.252, 1.097],
    [-4.26, 1, 0.58],
    [-5.592, 0.703, 0.732],
  ])
    fir(tower, x, z, k);
  lodge(tower, glass, -5.29, 0.091, 1.08, 0.331, scarlet);
  floe(terrain, 4.637, -0.993, 1.664, 1.373, rng);
  lodge(tower, glass, 3.843, -0.571, 0.953, -0.349, scarlet);
  lodge(tower, glass, 5.33, -1.046, 1.216, 0.127, 0x3eb5b3);
  for (const [x, z, k] of [
    [4.668, -0.383, 0.817],
    [3.596, -1.548, 1.082],
    [4.155, -1.939, 1.424],
    [5.688, -0.124, 0.607],
  ])
    fir(tower, x, z, k);
  for (const [x, z, k] of [
    [3.691, 3.312, 1.023],
    [-3.896, -3.412, 0.941],
    [-3.716, 4.185, 0.718],
    [1.574, -5.705, 1.367],
    [-1.106, 6.302, 1.589],
    [6.825, 1.87, 1.221],
    [-7.58, -2.251, 1.031],
  ]) {
    const p = floe(terrain, x, z, k * 0.814, k * 0.81, rng);
    fir(p, 0.112 * k, -0.233 * k, 1.051 * k);
    fir(p, -0.366 * k, 0.118 * k, 0.719 * k);
    fir(p, 0.385 * k, 0.128 * k, 0.611 * k);
  }
  for (let i = 0; i < 64; i++) {
    const x = rng() * 15 - 7.5,
      z = rng() * 13 - 6.5;
    if (Math.abs(x) < 3.12 && Math.abs(z) < 3.33) continue;
    const k = 0.081 + rng() * 0.178;
    rock(terrain, i % 2 ? ice : snow, x, seaLevel + 0.026, z, k, 0.113, k * 0.61).rotation.y = rng() * PI;
  }
  // A miniature landing and its guide lights.
  for (let i = 0; i < 7; i++) box(terrain, oak, 3.674, -0.502, 0.263 + i * 0.131, 0.532, 0.114, 0.124);
  for (const s of [-1, 1]) {
    post(terrain, ink, 3.674 + s * 0.251, -0.504, 1.041, 0.079, 0.711);
    ball(windows, amber, 3.674 + s * 0.251, -0.126, 1.041, 0.065, 0.065, 0.065);
  }
  batch(terrain);
  lit(windows);
  return beam;
}
function sailBoat(g) {
  const ship = group(g),
    hull = group(ship),
    lights = group(ship);
  const keel = taper(hull, scarlet, 0, 0.062, 0, 0.389, 0.276, 0.181, 9);
  keel.scale.x = 0.633;
  const deck = taper(hull, cream, 0, 0.165, 0, 0.406, 0.392, 0.077, 9);
  deck.scale.x = 0.65;
  const trim = taper(hull, ink, 0, 0.209, 0, 0.422, 0.409, 0.049, 9);
  trim.scale.x = 0.65;
  box(hull, oak, 0, 0.236, 0, 0.307, 0.044, 0.498);
  post(hull, oak, 0, 0.615, 0, 0.044, 0.802);
  box(lights, scarlet, 0.105, 0.963, 0, 0.219, 0.121, 0.036);
  ball(lights, amber, 0, 0.304, 0.309, 0.064, 0.064, 0.064);
  for (const s of [-1, 1]) {
    const pos = [],
      idx = [];
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const w = (1 - t) * (s === 1 ? 0.416 : -0.273);
      const y = 0.331 + t * (s === 1 ? 0.557 : 0.413);
      const z = 0.113 * sin(PI * t);
      pos.push(0.026 * s, y, z, w + 0.026 * s, y, z - 0.045);
      const j = i * 2;
      if (i) idx.push(j - 2, j - 1, j, j - 1, j + 1, j);
    }
    const cloth = new T.BufferGeometry();
    cloth.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    cloth.setIndex(idx);
    cloth.computeVertexNormals();
    const flag = new T.Mesh(
      cloth,
      new T.MeshBasicMaterial({ color: s === 1 ? 0xfff4c2 : 0x69edff, side: T.DoubleSide }),
    );
    ship.add(flag);
  }
  batch(hull);
  lit(lights);
  return ship;
}
function orca(g, k) {
  const fish = group(g),
    body = group(fish),
    tail = group(fish, 0, 0, -0.456);
  fish.scale.setScalar(k);
  ball(body, ink, 0, 0, 0, 0.234, 0.214, 0.611);
  ball(body, snow, 0, -0.059, 0.162, 0.221, 0.191, 0.445);
  ball(body, ink, 0, 0.072, 0.185, 0.229, 0.156, 0.435);
  taper(body, ink, 0, 0.259, -0.102, 0.021, 0.135, 0.364, 6).scale.x = 0.384;
  for (const s of [-1, 1]) {
    ball(body, snow, s * 0.203, 0.101, 0.267, 0.049, 0.061, 0.116);
    ball(body, ink, s * 0.278, -0.004, -0.022, 0.186, 0.051, 0.097).rotation.y = s * 0.33;
    ball(tail, ink, s * 0.142, 0, -0.183, 0.206, 0.043, 0.086).rotation.y = s * 0.452;
  }
  batch(body);
  batch(tail);
  return { fish, tail };
}
function aura(parent, x, y, z, size, color) {
  const material = new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) } },
    vertexShader:
      'varying vec2 uv0; void main(){uv0=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform vec3 tint;varying vec2 uv0;void main(){float s=max(0.,1.-2.*length(uv0-.5));gl_FragColor=vec4(tint,.84*s*s);}',
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const m = new T.Mesh(new T.PlaneGeometry(size, size), material);
  m.position.set(x, y, z);
  m.rotation.x = -0.84;
  parent.add(m);
  return m;
}
// Faint ribbons of reflected northern lights beyond the channel.
function aurora(root) {
  const mat = new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader:
      'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
 uniform float time;
 varying vec2 p;
 void main(){
   float u=time*.44;
   float bend=abs(p.y)-4.18+.29*sin(p.x*1.7-u)+.31*cos(p.x*.92+u);
   float fold=.55+.28*cos(p.x*22.+bend+u)+.16*sin(p.x*53.-2.*bend);
   float energy=smoothstep(-.08,.04,bend)*exp(-1.5*max(0.,bend));
   vec3 hue=mix(vec3(.03,1.,.69),vec3(.7,.23,1.),smoothstep(.12,1.15,bend)+.2*sin(.7*p.x));
   gl_FragColor=vec4(hue,energy*fold*.78);
 }`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const m = new T.Mesh(new T.PlaneGeometry(30, 24), mat);
  root.add(m);
  m.rotation.x = -PI / 2;
  m.position.y = seaLevel + 0.008;
  return mat.uniforms.time;
}
export function starBay(parent) {
  const root = group(parent);
  root.visible = false;
  const sky = aurora(root);
  const beam = archipelago(root);
  aura(root, -3.557, 1.46, 0.716, 2.136, 0xffcc6f);
  aura(root, -5.141, 0.232, 0.596, 1.576, 0xff974a);
  aura(root, 3.73, 0.05, -0.032, 1.274, 0xff974a);
  aura(root, 5.297, 0.126, -0.492, 1.394, 0xff974a);
  const boat = sailBoat(root);
  const pair = [orca(root, 1), orca(root, 0.623)];
  const points = Array.from(
    { length: 9 },
    (_, i) => new T.Vector3(((i % 3) - 1) * 2.1, -0.58, (Math.floor(i / 3) - 1) * 1.98),
  );
  const circles = points.map((p) => {
    const water = group(root, p.x, -0.695, p.z);
    for (let i = 0; i < 2; i++) {
      const r = 0.326 + i * 0.11;
      const ring = new T.Mesh(
        new T.RingGeometry(r - 0.021, r, 32),
        new T.MeshBasicMaterial({
          color: i ? 0x66f3ea : 0xfbeeb3,
          transparent: true,
          opacity: i ? 0.44 : 0.97,
          depthWrite: false,
        }),
      );
      ring.rotation.x = -PI / 2;
      water.add(ring);
    }
    return { water, glow: aura(root, p.x, -0.641, p.z, 1.628, 0xffbe26) };
  });
  const trail = Array.from({ length: 8 }, () => {
    const path = group(root);
    box(path, 0xfda82c, 0, 0, 0.5, 0.083, 0.024, 1);
    box(path, 0xffffa9, 0, 0.018, 0.5, 0.043, 0.023, 1);
    for (let i = 0; i < 6; i++) {
      const d = i % 2 ? -0.098 : 0.098;
      rock(path, cream, d, 0.041, 0.117 + i * 0.15, 0.028, 0.036, 0.017);
    }
    lit(path);
    path.visible = false;
    return path;
  });
  const dots = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({ color: 0xd6fcff }),
    175,
  );
  dots.frustumCulled = false;
  root.add(dots);
  const rng = random(124),
    specks = Array.from({ length: dots.count }, () => [
      rng() * 17 - 8.5,
      rng() * 13 - 6.5,
      rng() * 9,
      0.011 + rng() * 0.025,
    ]);
  const m = new T.Object3D();
  let route = [],
    time = 0,
    changed = -100,
    extending = false;
  const from = new T.Vector3(),
    target = new T.Vector3();
  function chart(next) {
    const old = route;
    if (!next.length) extending = false;
    route = [...next];
    const last = route.at(-1);
    boat.visible = points[last] !== undefined;
    if (boat.visible && old.at(-1) !== last) {
      target.copy(points[last]);
      target.x += target.x > 0 ? -0.794 : 0.794;
      target.z += 0.33;
      target.y = seaLevel + 0.013;
      from.copy(old.length && next.length > 1 ? boat.position : target);
      extending = old.length > 0 && next.length === old.length + 1;
      changed = time;
    }
    circles.forEach(({ glow }, i) => {
      glow.visible = route.includes(i);
    });
    trail.forEach((path, i) => {
      path.visible = i < route.length - 1;
      if (!path.visible) return;
      const a = points[route[i]],
        b = points[route[i + 1]];
      path.position.set(a.x, seaLevel + 0.068, a.z);
      path.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      path.scale.z = path.userData.length = a.distanceTo(b);
    });
  }
  function animate(elapsed, reduced) {
    time = reduced ? 0 : elapsed;
    const t = time;
    const k = reduced ? 1 : Math.min(1, Math.max(0, (t - changed) / 0.417));
    sky.value = t;
    beam.rotation.order = 'YXZ';
    beam.rotation.y = t * 0.542 + 0.147;
    boat.position.lerpVectors(from, target, k * k * (3 - 2 * k));
    if (extending) {
      const latest = trail[route.length - 2];
      latest.scale.z = latest.userData.length * Math.max(0.001, 1 - (1 - k) ** 2);
    }
    const lift = route.length > 1 ? sin(k * PI) : 0;
    boat.position.z += lift * (target.z === from.z ? 0.35 : 0.031);
    boat.position.y += 0.033 * sin(t * 2.77);
    boat.rotation.set(
      0.044 * cos(t * 1.95),
      0.35 + 0.087 * cos(t * 0.76) + 0.41 * lift * Math.sign(target.x - from.x),
      0.087 * sin(t * 3.19),
    );
    circles.forEach(({ water, glow }, i) => {
      water.children[1].scale.setScalar(1 + 0.132 * sin(3 * t + i));
      glow.scale.setScalar(1 + 0.182 * sin(t * 4 + i));
    });
    pair.forEach(({ fish, tail }, i) => {
      const a = t * 0.181 + i * 0.148 + 0.993;
      const x = (5.298 + i * 0.577) * cos(a),
        z = (3.579 + i * 0.701) * sin(a);
      // Dive under the ice as the pod reaches the outer edges of the bay.
      const dive = T.MathUtils.smoothstep(Math.abs(x), x < 0 ? 2.41 : 1.99, x < 0 ? 3.386 : 2.844);
      fish.position.set(x, seaLevel + 0.017 + 0.119 * sin(t * 2.342 + i) - dive * 0.712, z);
      fish.visible = dive < 1;
      fish.rotation.set(0.131 * cos(t * 2.342 + i), Math.atan2(-5.298 * sin(a), 3.579 * cos(a)), 0);
      tail.rotation.x = 0.361 * sin(t * 4.72 + i);
    });
    for (let i = 0; i < specks.length; i++) {
      const [x, z, k, r] = specks[i];
      const height = (k + t * 0.31) % 3.81;
      m.position.set(x + 0.369 * sin(t * 0.686 + k), 3.12 - height, z);
      const scale = r * sin((height * PI) / 3.81);
      m.scale.set(scale, scale * 1.41, scale);
      m.updateMatrix();
      dots.setMatrixAt(i, m.matrix);
    }
    dots.instanceMatrix.needsUpdate = true;
  }
  chart([]);
  return {
    show() {
      root.visible = true;
      time = 0;
      changed = -100;
      chart([]);
    },
    hide() {
      root.visible = false;
    },
    chart,
    point: (i) => points[i],
    animate,
  };
}
