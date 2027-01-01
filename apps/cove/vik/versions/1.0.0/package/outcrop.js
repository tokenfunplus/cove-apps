import * as T from './three.js';
import { randomStream } from './valley.js';
import { fir, leafMaterial, pineTrunk, pineBark } from './trees.js';

const { PI, sin, cos, abs } = Math;
const chunks = [];
// An eroded basalt section. The fractures run through all the strata.
// Only the broken edges catch the light, leaving broad faces in shadow.
function cut(seed) {
  const rng = randomStream(41 + seed * 137),
    step = 13,
    points = [],
    uv = [],
    index = [];
  const rings = [
    [0.016, -1],
    [0.62, -0.91],
    [0.88, -0.62],
    [0.96, -0.41],
    [0.91, -0.34],
    [0.96, -0.31],
    [1, 0.43],
    [0.88, 0.77],
    [0.64, 0.93],
    [0.008, 1],
  ];
  const contour = Array.from({ length: step }, (_, i) => {
    const a = (2 * PI * (i + rng() * 0.45)) / step,
      k = 0.81 + 0.24 * rng();
    return [k * cos(a), k * sin(a), rng() - 0.5];
  });
  for (let j = 0; j < rings.length; j++) {
    const [r, h] = rings[j];
    for (let i = 0; i < step; i++) {
      const [x, z, w] = contour[i],
        bend = 0.13 * sin(h * 2 + seed) * h;
      const y = h + w * 0.235 * r + (0.105 * x - 0.08 * z) * r;
      points.push(x * r + bend, y, z * r + 0.081 * h);
      uv.push(i / step, 0.5 + 0.5 * h);
      if (j) {
        const a = j * step + i,
          b = j * step + ((i + 1) % step);
        index.push(a - step, a, b, b, b - step, a - step);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  const n = flat.attributes.normal,
    p = flat.attributes.position;
  const v = new T.Vector3(),
    f = new T.Vector3();
  for (let i = 0; i < n.count; i++) {
    v.fromBufferAttribute(n, i);
    f.fromBufferAttribute(p, i).normalize();
    v.lerp(f, 0.34).normalize();
    n.setXYZ(i, ...v);
  }
  return flat;
}
export function cliff(b, x, y, z, w, h, d, c, roll = 0, yaw = 0, pitch = 0) {
  const i = Math.floor(abs(x * 0.83 + y * 0.43 + z * 0.62 + w * 5.1)) % 13;
  b.add((chunks[i] ??= cut(i)), x, y, z, w, h, d, c, 0, roll, yaw, pitch);
}
export function grove(parent, shared, trees) {
  const wood = new T.InstancedMesh(pineTrunk(), pineBark(shared), trees.length);
  const leaf = new T.InstancedMesh(fir(true), leafMaterial('needles', shared), trees.length);
  const node = new T.Object3D();
  trees.forEach(([x, y, z, h], i) => {
    node.position.set(x, y, z);
    node.rotation.set(0.019 * sin(i), i * 2.43, 0.063 * cos(i));
    node.scale.set(0.96 * h, h, h * 0.96);
    node.updateMatrix();
    leaf.setMatrixAt(i, node.matrix);
    node.matrix.multiply(new T.Matrix4().makeScale(0.015, 1 / 2.06, 0.015).setPosition(0, 0.315 / 2.06, 0));
    wood.setMatrixAt(i, node.matrix);
  });
  parent.add(wood, leaf);
}
