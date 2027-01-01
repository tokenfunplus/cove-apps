import * as T from './three.js';
import { Batch as ImmediateBatch } from './village.js';
import { Page, releaseSource } from './scenery.js';
import { sweep, surface } from './relief-sculpt.js';
import { randomStream } from './valley.js';
export { T, Batch, sweep, surface, randomStream };
// A landmark builder runs synchronously and may use the vertex count to
// attach extra attributes. Reserve the exact final buffers, then expand
// placements over several frames before making the group visible.
let recording;
class Batch extends ImmediateBatch {
  constructor() {
    super();
    if (recording) {
      this.parts = [];
      this.positions = { length: 0 };
      this.indices = 0;
    }
  }
  add(part, ...args) {
    if (!this.parts) return super.add(part, ...args);
    this.parts.push({ part, args, origin: this.origin, shade: this.shade });
    this.positions.length += 3 * part.attributes.position.count;
    this.indices += part.index?.count ?? part.attributes.position.count;
  }
  paintLast(colors) {
    if (this.parts) this.parts.at(-1).paint = colors;
    else {
      const start = this.colors.length - colors.length;
      for (let i = 0; i < colors.length; i++) this.colors[start + i] = colors[i];
    }
  }
  geometry() {
    if (!this.parts) return super.geometry();
    const page = new Page({ start: 0, vertices: this.positions.length / 3, indices: this.indices });
    const geometry = page.geometry();
    recording.push({ page, geometry, parts: this.parts });
    this.parts = [];
    this.positions.length = this.indices = 0;
    return geometry;
  }
}

export function* buildLandmark(build, gpu) {
  const previous = recording, jobs = [];
  let frame;
  try {
    recording = jobs;
    frame = build();
  } finally {
    // Restore the ordinary Batch path before the first yield.
    recording = previous;
  }
  yield;
  for (const { page, geometry, parts } of jobs) {
    let vertices = 0;
    for (const { part, args, origin, shade, paint } of parts) {
      page.origin = origin;
      page.shade = shade;
      page.add(part, ...args);
      if (paint) page.colors.array.set(paint, page.colors.length - paint.length);
      vertices += part.attributes.position.count;
      if (vertices >= 8192) {
        vertices = 0;
        yield;
      }
    }
    parts.length = 0;
    geometry.computeBoundingSphere();
    if (gpu) {
      for (const a of Object.values(geometry.attributes)) a.onUpload(releaseSource);
      geometry.index.onUpload(releaseSource);
      gpu.upload(geometry);
    }
    yield;
  }
  return frame || (() => {});
}

const { PI, cos, sin } = Math;
export const tau = 2 * PI,
  sides = [-1, 1],
  gold = 0xd1964c,
  tar = 0x452c22,
  honey = 0xba7542,
  red = 0xa03627,
  ice = 0xb2eff8;
export const pole = new T.CylinderGeometry(1, 1, 1, 14);
export const cone = new T.ConeGeometry(1, 1, 11);
export const pebble = new T.DodecahedronGeometry(1);
export const egg = new T.SphereGeometry(1, 18, 11);
export const hoop = new T.TorusGeometry(1, 0.048, 7, 36);
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function finish(g, b, map = null, extra = {}) {
  const m = b.mesh(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map, ...extra }));
  g.add(m);
  return m;
}
export function flecks(g, count, point, size, color, opacity = 1) {
  const xyz = new Float32Array(count * 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(xyz, 3));
  const dots = new T.Points(
    geometry,
    new T.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false }),
  );
  dots.material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      'diffuseColor.a*=1.-smoothstep(.24,.5,length(gl_PointCoord-.5));\n#include <opaque_fragment>',
    );
  };
  g.add(dots);
  dots.frustumCulled = false;
  function frame(t) {
    for (let i = 0; i < count; i++) xyz.set(point(i, t), i * 3);
    geometry.attributes.position.needsUpdate = true;
  }
  frame(0);
  return frame;
}
export function pine(b, x, y, z, h, reverse = false) {
  const d = reverse ? -1 : 1;
  b.add(pole, x, y + d * h * 0.38, z, 0.033 * h, h * 0.76, 0.033 * h, tar);
  const greens = [0x113b36, 0x12453d, 0x185141, 0x20654a, 0x296e47, 0x3c8249, 0x57964d, 0x86ac50];
  const seeds = randomStream((x * 9358 + z * 5492) | 0);
  const tiers = reverse ? 7 : 10;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers,
      r = (0.214 - 0.164 * t) * h,
      y0 = y + d * h * (0.193 + t * 0.78);
    const n = 8 + Math.floor(3 * seeds());
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n + i * 2.4 + seeds() * 0.15;
      const w = r * (0.69 + seeds() * 0.46);
      const shade = greens[Math.min(7, Math.floor(5 * t + 3 * seeds()))];
      b.at(x, y0, z, a, () => {
        b.add(pebble, w * 0.52, 0, 0, w * 0.64, w * 0.29, w * 0.345, shade, 0, -d * (0.36 + seeds() * 0.38));
        if (!reverse && j % 2 === 0)
          b.add(
            pebble,
            w * 0.89,
            -d * w * 0.14,
            w * 0.08,
            w * 0.38,
            w * 0.181,
            w * 0.18,
            shade + 0x0c0c02,
            0,
            -d * 0.14,
            0.34,
          );
      });
    }
  }
  b.add(cone, x, y + d * h * 0.895, z, h * 0.059, h * 0.202, h * 0.06, 0x629246, 0, reverse ? PI : 0);
}
export function cottage(b, x, y, z, yaw, paint, roof, scale = 1) {
  const v = scale;
  b.at(x, y, z, yaw, () => {
    const box = (a, u, c, w, h, d, color, tex = 5, roll = 0) =>
      b.box(a * v, u * v, c * v, w * v, h * v, d * v, color, tex, roll);
    box(0, -0.14, 0, 6.32, 0.32, 7, 0x685042);
    box(0, 1.87, -3.4, 6.2, 3.76, 0.23, paint);
    for (const s of sides) {
      box(3 * s, 1.87, 0, 0.22, 3.76, 6.94, paint);
      box(2.04 * s, 1.87, 3.34, 2.12, 3.75, 0.2, paint);
      for (let j = -3; j <= 3; j++) box(3.13 * s, 1.86, j, 0.16, 3.85, 0.16, tar, 6);
      for (const a of [1.06, 2.94]) box(a * s, 1.91, 3.53, 0.17, 3.82, 0.19, tar, 6);
      for (const k of [0, 0.36, 3.45, 3.8]) box(2 * s, k, 3.53, 2.18, 0.135, 0.15, honey);
      box(2 * s, 1.91, 3.52, 1.14, 1.39, 0.1, 0x302825);
      box(2 * s, 1.93, 3.58, 0.96, 1.17, 0.065, 0xffbb61, 0);
      box(2 * s, 1.91, 3.63, 0.089, 1.29, 0.1, tar);
      box(2 * s, 1.91, 3.64, 1, 0.09, 0.08, tar);
      box(2 * s, 1.19, 3.77, 1.3, 0.12, 0.55, honey);
      for (let i = 0; i < 9; i++)
        box(1.76 * s, 4.93, (i - 4) * 0.91, 4.46, 0.22, 0.92, i % 2 ? roof : roof + 0x030603, 3, -s * 0.635);
      box(1.84 * s, 4.88, 4.16, 4.67, 0.22, 0.27, tar, 5, -s * 0.635);
      box(1.77 * s, 5.33, 4.31, 5.47, 0.13, 0.18, honey, 5, -s * 0.635);
      box(3.5 * s, 3.55, 0, 0.24, 0.3, 8.5, tar);
      box(2 * s, 1.01, -2, 0.54, 2.02, 0.52, honey, 6);
    }
    box(0, 3, 3.36, 2.19, 1.59, 0.23, paint);
    for (let k = 0; k < 11; k++) box(0, 3.85 + k * 0.202, 3.42, 6.13 - k * 0.535, 0.215, 0.21, paint);
    box(0, 2.47, 3.6, 2.64, 0.2, 0.28, gold);
    box(0, 4.87, 3.63, 0.86, 0.86, 0.16, tar, 5, PI / 4);
    box(0, 4.87, 3.72, 0.58, 0.58, 0.13, gold, 5, PI / 4);
    box(0, 6.31, 0, 0.31, 0.24, 8.6, tar);
    box(-1.86, 5.16, -1.68, 0.86, 2.57, 0.91, 0x847969, 3);
    box(-1.86, 6.47, -1.68, 1, 0.22, 1.07, 0x4e4944, 3);
    box(-1.92, 0.85, -0.14, 1.32, 0.13, 2.7, tar);
    box(1.86, 0.39, -0.03, 0.67, 0.75, 4, honey);
    box(-2.05, 0.39, 1.07, 0.15, 0.78, 0.17, honey);
    box(-2.05, 0.39, -1.07, 0.15, 0.78, 0.17, honey);
  });
}
export function rockIsland(b, r, depth) {
  b.add(pole, 0, -1.03, 0, r, 2, r, 0x69914c);
  for (let i = 0; i < 34; i++) {
    const a = (i * tau) / 34,
      f = 0.76 + 0.11 * cos(5 * a);
    b.add(
      pebble,
      cos(a) * r * f,
      -depth * 0.46 - 1,
      sin(a) * r * f,
      0.24 * r,
      depth * (0.47 + 0.05 * sin(7 * a)),
      0.22 * r,
      i % 2 ? 0x586068 : 0x6c7681,
      0,
      0.13,
      a,
      0.09,
    );
    b.add(pebble, r * 0.934 * cos(a), -1.68, r * 0.934 * sin(a), r * 0.096, 1.84, r * 0.119, 0x819b50);
  }
  b.add(cone, 0, -depth * 0.86, 0, r * 0.92, depth * 1.63, r * 0.92, 0x4b5362, 0, PI);
}
export function bell(b, x, y, z, r) {
  surface(b, 32, 12, 0xc68742, (u, v) => {
    const a = u * tau,
      w = r * (0.28 + 0.19 * v + 0.49 * v ** 6);
    return [x + w * cos(a), y - 1.33 * v * r, z + w * sin(a)];
  });
  b.add(egg, x, y - 1.38 * r, z, r * 0.19, r * 0.22, r * 0.19, tar);
  for (const [h, d] of [
    [0.62, 0.4],
    [1.19, 0.74],
    [1.33, 1],
  ])
    b.add(hoop, x, y - h * r, z, d * r, d * r, d * r, gold, 0, 0, 0, PI / 2);
}
