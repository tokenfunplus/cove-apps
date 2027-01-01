import * as T from './three.js';
import { randomStream, smooth } from './valley.js';

const { sin, cos, PI, hypot } = Math;
const tau = 2 * PI;
const palettes = [
  [0x211933, 0x202244, 0x0863e8, 0x42e1ff, 0xd9fbff],
  [0x322039, 0x671d23, 0xef4a0e, 0xffbf19, 0xfff9d0],
  [0x553625, 0xb04928, 0xffba12, 0xffef84, 0xffffed],
];

// Each wing has separate fore and hind lobes. Tapered bands of pigment
// leave the dark border, radiating veins and little pearl markings exposed.
function specimen(palette) {
  const xyz = [],
    rgb = [],
    hinge = [];
  function dot(point, tint, flap) {
    xyz.push(...point);
    rgb.push(...palette[tint].toArray());
    hinge.push(flap);
  }
  function tri(a, b, c, paint, weight = 1) {
    dot(a, paint, weight);
    dot(b, paint, weight);
    dot(c, paint, weight);
  }
  for (const sign of [-1, 1]) {
    function lobe(root, shape, weight) {
      const point = (coord, f, y = 0) => [
        (root[0] + (coord[0] - root[0]) * f) * sign,
        y - 6 * (1 - f) * f,
        root[1] + (coord[1] - root[1]) * f,
      ];
      for (let i = 0; i < shape.length - 1; i++) {
        const a = shape[i],
          b = shape[i + 1],
          mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const base = point(a, 0),
          u = point(a, 0.33),
          v = point(b, 0.33);
        tri(base, u, v, 1, weight);
        const left = point(a, 0.78),
          right = point(b, 0.78);
        tri(u, left, right, 2, weight);
        tri(u, right, v, 2, weight);
        tri(left, point(a, 1), point(b, 1), 0, weight);
        tri(left, point(b, 1), right, 0, weight);
        const brush = (f, k) => point([mid[0] + k * (a[0] - b[0]), mid[1] + k * (a[1] - b[1])], f, 0.44);
        tri(brush(0.21, 0), brush(0.7, -0.39), brush(0.71, 0.38), 3, weight);
        tri(brush(0.71, 0.38), brush(0.7, -0.39), brush(0.809, 0.08), 3, weight);
        if (i > 0 && i < shape.length - 2) {
          tri(brush(0.84, 0), brush(0.9, -0.19), brush(0.92, 0.18), 4, weight);
          tri(brush(0.95, 0), brush(0.9, -0.19), brush(0.92, 0.18), 4, weight);
        }
      }
    }
    lobe(
      [1, 4],
      [
        [1, -3],
        [52, -1],
        [62, 11],
        [61, 24],
        [53, 35],
        [45, 43],
        [35, 48],
        [24, 54],
        [13, 48],
        [2, 26],
      ],
      0.86,
    );
    lobe(
      [1, -9],
      [
        [1, 13],
        [39, 18],
        [60, 11],
        [73, -4],
        [82, -22],
        [84, -43],
        [78, -56],
        [65, -53],
        [48, -45],
        [26, -32],
        [1, -14],
      ],
      1,
    );
    tri([0, -19, 31], [sign * 4, 0, 3], [0, 3, -22], 0, 0);
    tri([0, 1, -14], [sign * 14, 9, -36], [sign * 2, 1, -14], 0, 0);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      xyz.map((v) => v * 0.001),
      3,
    ),
  );
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  geo.setAttribute('hinge', new T.Float32BufferAttribute(hinge, 1));
  geo.setAttribute('beat', new T.InstancedBufferAttribute(new Float32Array(96), 1));
  return geo;
}
function swarm(scene, palette) {
  const geo = specimen(palette.map((hex) => new T.Color(hex)));
  const material = new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `
       attribute float hinge,beat;
       varying vec3 tint;
       void main(){
         float tilt=beat*hinge;
         vec3 p=vec3(position.x*cos(tilt),position.y+abs(position.x)*sin(tilt),position.z);
         tint=color*(.98+.23*cos(tilt));
         gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
       }`,
    fragmentShader: `
       varying vec3 tint;
       void main(){
         gl_FragColor=vec4(tint,1.);
         #include <colorspace_fragment>
       }`,
  });
  const mesh = new T.InstancedMesh(geo, material, 96);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}
function settle(cell, key) {
  // Only select from flowers in the current instance buffer. Never keep a
  // reference to a stem after the cell has been replanted.
  const flowers = cell.batch[1].userData.flowers;
  const rand = randomStream(Math.imul(key + 4768, 0x96db47));
  const close = flowers.filter((f) => f.path < 2.8 && f.path > 1.2);
  const sites = close.length >= 4 ? close : flowers.slice();
  const n = Math.min(sites.length, close.length >= 4 ? 5 : 1 + Math.floor(3 * rand()));
  cell.butterflies = [];
  for (let i = 0; i < n; i++) {
    const [site] = sites.splice(Math.floor(rand() * sites.length), 1);
    cell.butterflies.push({
      site,
      kind: Math.floor(rand() * 3),
      seed: rand() * tau,
      rate: 0.7 + rand() * 0.61,
      size: 0.83 + rand() * 0.51,
      escape: -10,
      dx: 0,
      dz: 0,
      heading: rand() * tau,
    });
  }
}

// Reproduce the stem motion in meadow.js so resting wings follow the petal.
function bloom(site, time, gust, out) {
  const { base, point, scale } = site;
  const wave =
    sin(0.72 * point.x + 0.47 * point.z - 1.82 * time) +
    0.58 * sin(1.15 * point.z - 0.25 * point.x - time * 1.16);
  const push = gust * (0.72 + 0.28 * sin(0.53 * point.x - 0.126 * point.z - 4.83 * time));
  const height = (point.y - base.y) / scale;
  const leeway = 0.48 * height * (0.56 + height);
  out.set(
    point.x + (0.31 + 0.138 * wave + 0.69 * push) * leeway,
    base.y + (point.y - base.y) * (1 - 0.05 * wave - 0.225 * push),
    point.z + (-0.097 + 0.064 * wave - 0.165 * push) * leeway,
  );
  return out;
}
export function butterflies(scene, height) {
  const meshes = palettes.map((colors) => swarm(scene, colors));
  const obj = new T.Object3D();
  return (cells, player, camera, dt, time, gust) => {
    for (const mesh of meshes) mesh.count = 0;
    const c = player.climate;
    const activity = c ? (1 - smooth(0.02, 0.35, c.precip)) * (1 - smooth(0.05, 0.58, c.night)) : 1;
    if (!activity) return;
    for (const [key, cell] of cells) {
      if (hypot(cell.i * 10 + 5 - camera.x, cell.j * 10 + 5 - camera.z) > 30) continue;
      if (!cell.butterflies) settle(cell, key);
      for (const b of cell.butterflies) {
        const mesh = meshes[b.kind],
          seed = b.seed;
        const at = bloom(b.site, time, gust, obj.position);
        const distance = hypot(camera.x - at.x, camera.z - at.z);
        if (distance > 21 || mesh.count >= 96) continue;
        const x = at.x - player.x,
          z = at.z - player.z,
          r = hypot(x, z);
        if (r < 1.6 + 0.23 * player.speed && time - b.escape > 4.2 && player.speed > 0.4) {
          b.escape = time;
          const angle = Math.atan2(x, z) + 0.54 * cos(seed);
          b.dx = sin(angle);
          b.dz = cos(angle);
        }
        const elapsed = time - b.escape;
        const burst = smooth(0, 0.52, elapsed) * (1 - smooth(1.18, 3.87, elapsed));
        const t = b.rate * time + seed;
        const fly = Math.max(burst, smooth(-0.42, 0.38, sin(0.71 * t + seed) + 0.24));
        const glide = 0.65 + 0.22 * sin(t * 0.47);
        at.x += fly * (glide * cos(1.52 * t) + 0.37 * sin(t * 2.9) + 0.49 * gust) + b.dx * burst * 1.8;
        at.z += fly * (0.51 * sin(t * 1.97) - 0.16 * gust) + b.dz * burst * 1.8;
        at.y =
          Math.max(at.y, height(at.x, at.z) + 0.34 * fly) +
          fly * (0.39 + 0.22 * sin(3.66 * t) + 0.09 * sin(t * 7)) +
          burst * (0.66 + 0.42 * sin(seed));
        const target = Math.atan2(
          1.4 * sin(1.52 * t) - 0.88 * cos(t * 2.9) - 2 * b.dx * burst,
          -cos(t * 1.97) - 2 * b.dz * burst,
        );
        b.heading +=
          Math.atan2(sin(target - b.heading), cos(target - b.heading)) * (1 - Math.exp(-6 * dt)) * fly;
        obj.rotation.set(0.29 + 0.24 * sin(2 * t), b.heading, 0.38 * fly * cos(1.9 * t), 'YXZ');
        const scale = b.size * activity * (1 - smooth(13, 21, distance)) * smooth(0.44, 1.04, camera.distanceTo(at));
        obj.scale.setScalar(scale);
        obj.updateMatrix();
        const wing = 0.71 + 0.5 * sin(4 * t);
        const stroke = 0.37 + 0.91 * sin(time * (29 + 3 * seed) + seed + 1.1 * sin(5 * t));
        mesh.geometry.attributes.beat.setX(mesh.count, wing + fly * (stroke - wing));
        mesh.setMatrixAt(mesh.count++, obj.matrix);
      }
    }
    for (const mesh of meshes) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.geometry.attributes.beat.needsUpdate = true;
    }
  };
}
