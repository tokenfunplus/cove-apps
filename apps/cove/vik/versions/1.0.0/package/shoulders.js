import { planting } from './alpine-art.js';
import { crest } from './carapace.js';
import { weathered } from './patina.js';
import { flecks } from './wonder-art.js';
import * as T from './three.js';
import { Batch } from './village.js';
import { randomStream } from './valley.js';
import { fir, leafMaterial, pineTrunk, pineBark } from './trees.js';
import { braid, pendant, ridge, amber, bright, basalt, jade } from './carving.js';

const { sin, cos, sqrt, PI, abs } = Math;
const tau = PI * 2;
const flat = new T.CylinderGeometry(1, 1, 1, 10);
const bud = new T.IcosahedronGeometry(1, 0);
const round = new T.IcosahedronGeometry(1, 1);
const loop = new T.TorusGeometry(1, 0.041, 6, 36);

function plants(shared) {
  const geom = new T.InstancedBufferGeometry();
  const points = [],
    index = [],
    tones = [];
  const rng = randomStream(89501);
  // A clump has four differently curved leaves. Each tip bends in the wind
  // while the root stays on its own patch of turf.
  for (let i = 0; i < 4; i++) {
    const a = tau * rng(),
      u = 0.1 * rng(),
      v = 0.16 * rng();
    const r = 0.035 + rng() * 0.032,
      h = 0.28 + rng() * 0.32;
    const n = points.length / 3;
    for (const [w, y] of [
      [-1, 0],
      [1, 0],
      [-0.6, 0.54],
      [0.6, 0.54],
      [0, 1],
    ]) {
      const bend = 0.09 * y * y;
      points.push(u + cos(a) * w * r + sin(a) * bend, y * h, v + sin(a) * w * r - cos(a) * bend);
      tones.push(y);
    }
    index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
  }
  geom.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geom.setAttribute('tier', new T.Float32BufferAttribute(tones, 1));
  geom.setIndex(index);
  const blades = [];
  for (let i = 0; i < 14800; i++) {
    const a = tau * rng(),
      r = sqrt(rng()),
      x = cos(a) * r * 19.63,
      z = sin(a) * r * 17.13;
    const d = Math.hypot(x, z);
    if (d < 2.9 || abs(d - 6.5) < 0.51 || (x < -6 && abs(z) < 0.82)) continue;
    const factor = 0.78 + 0.2 * sin(x * 2 + z * 0.37) + 0.12 * cos(z * 5);
    blades.push(x, z, (0.39 + rng() * 0.78) * factor * (r > 0.83 ? 1.21 : 1), rng());
  }
  geom.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(blades), 4));
  geom.instanceCount = blades.length / 4;
  geom.boundingSphere = new T.Sphere(new T.Vector3(), 21);
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { time: shared.clock, gust: shared.gust },
    vertexShader: `attribute vec4 seed;attribute float tier;uniform float time,gust;varying vec3 color;
   void main(){
   vec3 v=position*seed.z;
   float wind=sin(1.24*seed.x+.63*seed.y-3.24*time)+.39*sin(seed.y*3.1-4.1*time);
   v.xz+=seed.xy+tier*tier*(.079+.24*gust)*vec2(wind+.94,.21*wind);
   float light=.6+.20*cos(.71*seed.x-.55*seed.y)+.16*seed.w+.09*wind;
   color=mix(vec3(.042,.114,.036),mix(vec3(.117,.32,.078),vec3(.78,.883,.26),light),tier*.77+.17*seed.w);
   color*=.62+.38*smoothstep(-15.,9.,seed.x)+.11*wind;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
    fragmentShader: `varying vec3 color;void main(){gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`,
  });
  return new T.Mesh(geom, material);
}

// The last ring lies outside the traversable ellipse. The meadow and
// its ferns use the shoulder's transform, including the mirrored landing.
function ledge(root, snow) {
  const rng = randomStream(snow ? 783 : 630);
  const b = new Batch(),
    plants = planting(root);
  const colors = snow ? [0x30465c, 0x5d7786, 0x71888f, 0x364e56] : [0x263d36, 0x526548, 0x617252, 0x38544c];
  for (let i = 0; i < 33; i++) {
    const a = (i - 16) * 0.068,
      r = 22 + 1.4 * rng();
    const x = -cos(a) * r,
      z = sin(a) * (r - 2.5);
    const h = 1.3 + 3.65 * rng();
    b.add(round, x, -0.83, z, 2.7, h, 2.32, colors[i % 4], 0, -0.28, a, 0.11);
    for (let j = 0; j < 4; j++) {
      const w = rng() * 1.15;
      const k = rng() * 1.8;
      b.add(
        round,
        x + 0.59,
        -0.59 + w * 0.43,
        z - k,
        w + 0.68,
        w + 1.12,
        w + 0.62,
        j % 2 ? colors[j] : 0x617346,
        0,
        -0.21,
        a,
        0.3,
      );
    }
    if (i % 4 === 2) plants.tree(x + 0.27, -0.1, z, h + 2.45 + 2.8 * rng(), 94 + i, snow);
    if (i % 3 === 0) {
      const height = h + 1.53;
      crest(
        b,
        [
          [x + 1, -1, z],
          [x, 0.18, z - 0.4],
          [x - 1, height * 0.64, z - 0.85],
          [x - 1.1, height, z - 1.4],
        ],
        [1.1, 1.12, 0.7, 0.08],
        colors[(i + 2) % 4],
        [0, 0, 1],
        1.2,
        0.22,
        7,
        7,
      );
    }
  }
  for (let i = 0; i < 150; i++) {
    const a = tau * rng(),
      r = 0.17 + 0.77 * Math.sqrt(rng());
    const x = cos(a) * 19 * r,
      z = sin(a) * 16.4 * r;
    if (abs(Math.hypot(x, z) - 6.5) < 1.03 || (x < 0 && abs(z) < 1.02)) continue;
    const tint = [3, 0, 0, 2, 3, 1, 3][i % 7];
    for (let j = 0; j < 5; j++) {
      const u = x + rng() * 1.65 - 0.8,
        v = z + rng() * 1.65 - 0.8;
      plants.flower(u, -0.015, v, 0.27 + rng() * 0.36, tint, i * 17 + j);
    }
    plants.grass(x, 0, z, 0.4 + rng() * 0.21, 133 + i);
  }
  plants.draw();
  weathered(root, b, 2.1, 0.23);
}
function pollen(root, snow) {
  const dots = flecks(
    root,
    88,
    (i, t) => {
      const a = i * 2.41;
      return [
        14 * cos(a) + 4 * sin(0.49 * t + a),
        0.65 + 1.82 * (1 + sin(t * 0.77 + 6.73 * i)),
        14 * sin(a) + 2.5 * cos(t * 0.36 + a),
      ];
    },
    0.047,
    snow ? 0xe2ffff : 0xffecaa,
    0.79,
  );
  return (t) => dots(t);
}
function stones(b, rng) {
  b.add(flat, 0, 0.013, 0, 2.95, 0.077, 2.95, 0x586368);
  b.add(flat, 0, 0.061, 0, 2.67, 0.023, 2.67, 0x71908b);
  b.at(0, 0.082, 0, 0, () => {
    b.origin.multiply(new T.Matrix4().makeRotationX(-PI / 2));
    braid(b, 0, 0, 0, 2.43, 28);
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16;
      b.add(
        new T.OctahedronGeometry(1),
        sin(a) * 1.172,
        cos(a) * 1.172,
        0.04,
        0.245,
        i % 2 ? 0.49 : 0.99,
        0.032,
        i % 2 ? basalt : bright,
        0,
        -a,
      );
    }
  });
  for (let j = 0; j < 52; j++) {
    const a = (tau * j) / 52;
    b.box(
      6.5 * sin(a),
      0.018,
      6.5 * cos(a),
      0.715,
      0.049,
      0.67 + rng() * 0.16,
      [0xa0a797, 0x817e71, 0xb3ab8c, 0x8d9788][j % 4],
      0,
      0,
      a,
    );
    b.box(
      6.5 * sin(a),
      0.05,
      6.5 * cos(a),
      0.69,
      0.016,
      j % 4 ? 0.056 : 0.24,
      j % 4 ? amber : bright,
      0,
      0,
      a,
    );
  }
  for (let j = 0; j < 15; j++)
    b.add(
      flat,
      -3.6 - j * 0.93,
      0.006,
      0.17 * cos(j),
      0.59,
      0.06,
      0.79,
      j % 2 ? 0x959789 : 0xaeb0a0,
      0,
      0,
      rng(),
    );
  for (let i = 0; i < 100; i++) {
    const a = tau * rng(),
      r = 0.82 + 0.18 * rng(),
      x = 19.4 * r * cos(a),
      z = 17 * r * sin(a),
      h = 0.07 + rng() * 0.43;
    b.add(bud, x, 0.016, z, h * 1.6, h, h * 1.2, [0x828475, 0xb7b29a, 0x526159][i % 3], 0, 0.15, rng());
  }
  // Twin carved uprights shelter a little wind bell at the back of the grove.
  b.at(-8, 0, -11, 0.42, () => {
    for (const s of [-1, 1]) {
      const x = s * 1.42;
      for (let i = 0; i < 7; i++) {
        b.add(
          flat,
          x,
          0.32 + i * 0.57,
          0,
          i % 3 ? 0.37 : 0.5,
          0.55,
          i % 3 ? 0.37 : 0.5,
          i % 2 ? 0x657574 : 0x485a62,
          0,
          0,
          0.151 * i,
        );
        b.add(flat, x, 0.54 + i * 0.57, 0, 0.418, 0.079, 0.418, amber);
      }
      b.box(x, 2.1, 0.382, 0.077, 3.2, 0.041, bright);
      b.add(round, x, 4.44, 0, 0.412, 0.46, 0.39, jade);
    }
    b.box(0, 3.98, 0, 3.92, 0.29, 0.48, basalt);
    ridge(
      b,
      [
        [-1.75, 4.1, 0],
        [0, 4.8, 0],
        [1.75, 4.1, 0],
      ],
      0.123,
      bright,
    );
    b.add(loop, 0, 2.52, 0, 1.14, 1.14, 1.1, amber);
    braid(b, 0, 2.52, 0.081, 1, 16);
    pendant(b, 0, 3.88, 0, 1.37, 0.325, 0);
  });
}
export function createGardens(shared) {
  const b = new Batch(),
    rng = randomStream(37401);
  stones(b, rng);
  const garden = weathered(new T.Group(), b, 2.21, 0.072),
    grass = plants(shared);
  const trunk = pineTrunk(),
    crown = fir(true);
  const leaves = leafMaterial('needles', shared),
    wood = pineBark(shared);
  const groups = [];
  const types = new Map();
  function attach(parent, s, span, y, scale) {
    const root = new T.Group();
    root.position.set(span * s, y, 0);
    root.rotation.y = s > 0 ? 0 : PI;
    root.scale.setScalar(scale);
    parent.add(root);
    const near = new T.Group();
    const snow = scale > 1;
    if (!types.has(snow)) {
      const border = new T.Group();
      ledge(border, snow);
      types.set(snow, border);
    }
    near.add(guest(garden), guest(grass), types.get(snow).clone());
    const float = pollen(near, snow);
    root.add(near);
    const n = 11;
    const needles = new T.InstancedMesh(crown, leaves, n),
      bark = new T.InstancedMesh(trunk, wood, n);
    const frame = new T.Object3D();
    for (let j = 0; j < n; j++) {
      const a = 4.19 + (1.64 * j) / n;
      const h = (4.9 + rng() * 8.2) * (j < 3 ? 0.48 : 1);
      frame.position.set(19.4 * cos(a), -0.14, 16.73 * sin(a));
      frame.rotation.y = j * 2.405;
      frame.scale.set(h * 0.89, h, h * 0.89);
      frame.updateMatrix();
      needles.setMatrixAt(j, frame.matrix);
      frame.matrix.multiply(
        new T.Matrix4().makeScale(0.015, 1 / 2.06, 0.015).setPosition(0, 0.315 / 2.06, 0),
      );
      bark.setMatrixAt(j, frame.matrix);
    }
    bark.castShadow = bark.receiveShadow = needles.castShadow = needles.receiveShadow = true;
    root.add(needles, bark);
    groups.push({ root, near, float });
    return root;
  }
  function guest(o) {
    const m = new T.Mesh(o.geometry, o.material);
    m.castShadow = o.castShadow;
    m.receiveShadow = true;
    return m;
  }
  const cameraPos = new T.Vector3(),
    v = new T.Vector3();
  function update(p) {
    cameraPos.set(p.x, p.y, p.z);
    for (const { root, near, float } of groups) {
      if (!root.parent.visible) continue;
      root.getWorldPosition(v);
      near.visible = v.distanceTo(cameraPos) < 189;
      if (near.visible) float(p.time);
    }
  }
  return { attach, update };
}
