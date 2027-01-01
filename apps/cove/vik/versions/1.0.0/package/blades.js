import * as T from './three.js';

// A stem has a yaw, a vertical scale and two horizontal axes. Keep the
// original float values, omitting only the fixed zeros and one of the matrix.
const stride = 11;
export const bladeInputs = `
  #define USE_INSTANCING
  attribute vec4 bladeRoot;
  attribute vec4 bladeAxes;
  attribute vec3 bladeTint;
`;
export const bladeTransform = `
  vec3 instanceColor=bladeTint;
  mat4 instanceMatrix=mat4(
    bladeAxes.x,0.,bladeAxes.y,0.,
    0.,bladeRoot.w,0.,0.,
    bladeAxes.z,0.,bladeAxes.w,0.,
    bladeRoot.xyz,1.);
`;

export class BladeCell {
  constructor(capacity) {
    this.data = new Float32Array(capacity * stride);
    this.userData = {};
  }
  append(matrix, color) {
    const a = this.data,
      i = this.count++ * stride,
      m = matrix.elements;
    a[i] = m[12];
    a[i + 1] = m[13];
    a[i + 2] = m[14];
    a[i + 3] = m[5];
    a[i + 4] = m[0];
    a[i + 5] = m[2];
    a[i + 6] = m[8];
    a[i + 7] = m[10];
    color.toArray(a, i + 8);
  }
}

function geometry(shape, buffer) {
  const g = new T.InstancedBufferGeometry();
  g.index = shape.index;
  g.setAttribute('position', shape.attributes.position);
  g.setAttribute('color', shape.attributes.color);
  g.setAttribute('bladeRoot', new T.InterleavedBufferAttribute(buffer, 4, 0));
  g.setAttribute('bladeAxes', new T.InterleavedBufferAttribute(buffer, 4, 4));
  g.setAttribute('bladeTint', new T.InterleavedBufferAttribute(buffer, 3, 8));
  return g;
}

// One draw per grass ring. Test roots before running the wind, cloud and
// shadow shader on every vertex. The padded sphere includes full gusts and
// the rider's displacement. Flowers retain their individual landing points.
export function blades(scene, shape, material, middle) {
  let buffer;
  function allocate(count) {
    const data = new Float32Array(count * stride);
    if (buffer) data.set(buffer.array);
    buffer = new T.InstancedInterleavedBuffer(data, stride).setUsage(T.DynamicDrawUsage);
    return geometry(shape, buffer);
  }
  const mesh = new T.Mesh(allocate(16384), material);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.visible = false;
  scene.add(mesh);
  const previous = new T.Matrix4();
  const point = new T.Vector3();
  const bounds = new T.Sphere(point, 2.55);
  return (active, camera, frustum, projection) => {
    if (!camera || previous.equals(projection)) return;
    previous.copy(projection);
    let n = 0;
    for (const { batch } of active.values()) {
      const cell = batch[0];
      if (!cell.visible || !frustum.intersectsSphere(cell.boundingSphere)) continue;
      const a = cell.data;
      for (let i = 0; i < cell.count * stride; i += stride) {
        point.fromArray(a, i);
        const d2 = point.distanceToSquared(camera.position);
        const seed = a[i + 10];
        const reach = middle ? 44 + 15 * seed : 29 - 18 * T.MathUtils.smoothstep(seed, 0.26, 0.98);
        // Outside the transition every vertex collapses to the same point.
        if (d2 > (reach + 0.1) ** 2 || (middle && d2 < 13.9 ** 2)) continue;
        if (!frustum.intersectsSphere(bounds)) continue;
        if (n === buffer.count) {
          mesh.geometry.dispose();
          mesh.geometry = allocate(n * 2);
        }
        const out = n++ * stride;
        for (let k = 0; k < stride; k++) buffer.array[out + k] = a[i + k];
      }
    }
    mesh.visible = n > 0;
    mesh.geometry.instanceCount = n;
    if (n) {
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, n * stride);
      buffer.needsUpdate = true;
    }
  };
}
