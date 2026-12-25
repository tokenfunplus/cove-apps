import * as T from './three.js';

const PAD = 5;
const SAMPLES = 4;
const fullGrid = { N: 122, passes: 190, relaxation: 1.916 };
const draftGrid = { N: 62, passes: 96, relaxation: 1.84 };

function invalid() {
  throw new Error('Draw a wider outline with a little space inside.');
}

// Each stroke is a closed even-odd fill. Taking their union before smoothing
// lets users add overlapping ears, feet and tails without any internal seams.
function stencil(strokes, { N }) {
  const SIZE = N * N;
  if (!Array.isArray(strokes)) invalid();
  let left = 1,
    right = 0,
    top = 1,
    bottom = 0;
  for (const line of strokes) {
    if (!Array.isArray(line)) invalid();
    if (line.length < 3) continue;
    for (const p of line) {
      if (!Array.isArray(p) || p.length < 2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) invalid();
      const [x, y] = p;
      if (x < 0 || x > 1 || y < 0 || y > 1) invalid();
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  const span = Math.max(right - left, bottom - top);
  if (span < 1e-5 || Math.min(right - left, bottom - top) < span * 0.02) invalid();
  const step = ((N - 1 - 2 * PAD) * SAMPLES) / span;
  const offset = (PAD + 0.5) * SAMPLES - 0.5;
  const width = N * SAMPLES;
  const mask = new Uint8Array(width * width);
  for (const line of strokes) {
    if (line.length < 3) continue;
    const rows = Array.from({ length: width }, () => []);
    let a = line.at(-1);
    for (const b of line) {
      const y0 = offset + (bottom - a[1]) * step,
        y1 = offset + (bottom - b[1]) * step;
      for (let row = Math.ceil(Math.min(y0, y1)); row < Math.max(y0, y1); row++) {
        rows[row].push(offset + (a[0] - left + ((b[0] - a[0]) * (row - y0)) / (y1 - y0)) * step);
      }
      a = b;
    }
    rows.forEach((xs, row) => {
      xs.sort((a, b) => a - b);
      for (let j = 1; j < xs.length; j += 2)
        mask.fill(1, row * width + Math.ceil(xs[j - 1]), row * width + Math.ceil(xs[j]));
    });
  }
  const field = new Float32Array(SIZE);
  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++)
      field[Math.floor(y / SAMPLES) * N + Math.floor(x / SAMPLES)] +=
        mask[y * width + x] / (SAMPLES * SAMPLES);
  }
  const tmp = new Float32Array(SIZE);
  for (let pass = 0; pass < 3; pass++) {
    for (let i = N; i < SIZE - N; i++) tmp[i] = (field[i - 1] + 2 * field[i] + field[i + 1]) * 0.25;
    for (let i = N; i < SIZE - N; i++) field[i] = (tmp[i - N] + 2 * tmp[i] + tmp[i + N]) * 0.25;
  }
  for (let i = 0; i < SIZE; i++) field[i] -= 0.44;
  return field;
}

// Fractional cut distances retain a smooth contour even on a modest grid.
// Small clamps keep the clipped triangles well-conditioned at grid vertices.
function fraction(a, b) {
  return Math.max(0.035, Math.min(0.965, a / (a - b)));
}

// With zero height around the seam, solve -Laplacian(p) = 4 inside the
// outline. sqrt(p) gives a hemisphere on a circle and naturally tapers in
// narrow limbs. Fractional steps apply the boundary at the actual cut.
function inflate(field, { N, passes, relaxation }) {
  const SIZE = field.length;
  const pressure = new Float32Array(SIZE);
  const weights = new Float32Array(SIZE * 5);
  const inside = [];
  for (let i = 0; i < SIZE; i++) {
    if (field[i] <= 0) continue;
    inside.push(i);
    const reach = (j) => (field[j] > 0 ? 1 : fraction(field[i], field[j]));
    const l = reach(i - 1),
      r = reach(i + 1),
      b = reach(i - N),
      t = reach(i + N);
    const factor = 1 / (1 / (l * r) + 1 / (b * t));
    const k = i * 5;
    weights[k] = factor * 2;
    weights[k + 1] = factor / ((l + r) * l);
    weights[k + 2] = factor / ((l + r) * r);
    weights[k + 3] = factor / ((b + t) * b);
    weights[k + 4] = factor / ((b + t) * t);
  }
  if (inside.length < 42) invalid();
  // Successive over-relaxation. The budget depends on grid size, never
  // on the number of samples in the pointer trace.
  for (let pass = 0; pass < passes; pass++) {
    let error = 0;
    for (let j = 0; j < inside.length; j++) {
      const i = inside[j],
        k = i * 5;
      const target =
        weights[k] +
        weights[k + 1] * pressure[i - 1] +
        weights[k + 2] * pressure[i + 1] +
        weights[k + 3] * pressure[i - N] +
        weights[k + 4] * pressure[i + N];
      const delta = target - pressure[i];
      pressure[i] += relaxation * delta;
      error = Math.max(error, Math.abs(delta));
    }
    if (error < 0.0003) break;
  }
  return pressure;
}

function triangulate(field, pressure, { N }) {
  const SIZE = field.length;
  const offsets = new Uint32Array(SIZE + 1);
  const xy = [],
    heights = [],
    triangles = [];
  const corners = new Int32Array(SIZE).fill(-1);
  const cuts = new Map();
  for (let i = 0; i < SIZE; i++) {
    if (field[i] <= 0) continue;
    corners[i] = heights.length;
    xy.push(i % N, Math.floor(i / N));
    heights.push(Math.sqrt(Math.max(0.0001, pressure[i])));
  }
  const seam = heights.length;
  // The same edge can belong to two cells. Reuse its vertex exactly.
  function cut(i, j) {
    const key = Math.min(i, j) * SIZE + Math.max(i, j);
    if (cuts.has(key)) return cuts.get(key);
    const t = fraction(field[i], field[j]);
    const vertex = heights.length;
    cuts.set(key, vertex);
    xy.push(T.MathUtils.lerp(i % N, j % N, t), T.MathUtils.lerp(Math.floor(i / N), Math.floor(j / N), t));
    heights.push(0);
    return vertex;
  }
  function clip(a, b, c) {
    const i = corners[a],
      j = corners[b],
      k = corners[c];
    if (i >= 0 && j >= 0 && k >= 0) return triangles.push(i, j, k);
    if (i < 0 && j < 0 && k < 0) return;
    // Cyclically permute until the visible polygon starts at a and exits
    // before c. It is either a triangle or a quad.
    if (i < 0 || k >= 0) return clip(b, c, a);
    const last = cut(a, c);
    if (j < 0) triangles.push(i, cut(a, b), last);
    else {
      const mid = cut(b, c);
      triangles.push(i, j, mid, i, mid, last);
    }
  }
  for (let i = 0; i < SIZE; i++) {
    offsets[i] = triangles.length;
    if (i % N === N - 1 || i >= SIZE - N) continue;
    const a = i,
      b = i + 1,
      c = i + N + 1,
      d = i + N;
    if (field[a] + field[c] >= field[b] + field[d]) {
      clip(a, b, c);
      clip(a, c, d);
    } else {
      clip(a, b, d);
      clip(b, c, d);
    }
  }
  offsets[SIZE] = triangles.length;
  return { xy, heights, triangles, seam, offsets };
}

// Use the exact rendered triangles for placement. A direct grid lookup
// avoids a full raycast for each embroidery point or face attachment.
function sampler(geometry, offsets, unit, cx, cy, { N }) {
  const { position, normal } = geometry.attributes;
  const indices = geometry.index.array;
  return (x, y) => {
    const gx = x / unit + cx,
      gy = y / unit + cy;
    if (!(gx >= 0 && gy >= 0 && gx < N - 1 && gy < N - 1)) return null;
    const cell = Math.floor(gy) * N + Math.floor(gx);
    for (let i = offsets[cell]; i < offsets[cell + 1]; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2];
      const ax = position.getX(a),
        ay = position.getY(a);
      const bx = position.getX(b) - ax,
        by = position.getY(b) - ay;
      const dx = position.getX(c) - ax,
        dy = position.getY(c) - ay;
      const det = bx * dy - by * dx;
      const u = ((x - ax) * dy - (y - ay) * dx) / det;
      const v = (bx * (y - ay) - by * (x - ax)) / det;
      const w = 1 - u - v;
      if (Math.min(u, v, w) < -1e-5) continue;
      const blend = (attr, axis) =>
        w * attr.getComponent(a, axis) + u * attr.getComponent(b, axis) + v * attr.getComponent(c, axis);
      return {
        z: Math.max(0, blend(position, 2)),
        normal: new T.Vector3(blend(normal, 0), blend(normal, 1), blend(normal, 2)).normalize(),
      };
    }
    return null;
  };
}

// During a stroke, use a smaller pressure grid. The closed outline and
// the toy both use the same full-resolution surface for pin placement.
export function makePattern(strokes, { drawing = false } = {}) {
  const grid = drawing ? draftGrid : fullGrid;
  const { N } = grid;
  const field = stencil(strokes, grid);
  const { xy, heights, triangles, seam, offsets } = triangulate(field, inflate(field, grid), grid);
  const frontCount = heights.length;
  let x0 = N,
    x1 = 0,
    y0 = N,
    y1 = 0,
    peak = 0;
  for (let i = 0; i < frontCount; i++) {
    const x = xy[2 * i],
      y = xy[2 * i + 1];
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
    if (heights[i] > heights[peak]) peak = i;
  }
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  const unit = Math.min(2.92 / (x1 - x0), 3.3 / (y1 - y0));
  const width = (x1 - x0) * unit,
    height = (y1 - y0) * unit;
  const depth = Math.min(0.94, Math.pow(heights[peak] * unit, 0.78) * 0.81);
  const positions = [],
    uv = [],
    fabric = [];
  let radius = Infinity;
  const anchor = [(xy[2 * peak] - cx) * unit, (xy[2 * peak + 1] - cy) * unit];
  for (const side of [1, -1]) {
    for (let i = 0; i < frontCount; i++) {
      const x = (xy[2 * i] - cx) * unit,
        y = (xy[2 * i + 1] - cy) * unit;
      const z = (depth * heights[i]) / heights[peak];
      positions.push(x, y, side * z);
      uv.push((side === 1 ? 0.25 : 0.75) + (0.46 * x) / width, 0.5 + (0.92 * y) / height);
      const edge = T.MathUtils.smoothstep(z, 0, 0.128);
      fabric.push(0, 0.56 + 0.44 * edge, 0.31 + 0.69 * edge);
      if (i >= seam && side === 1) radius = Math.min(radius, Math.hypot(x - anchor[0], y - anchor[1]));
    }
  }
  const frontEnd = triangles.length;
  for (let j = 0; j < frontEnd; j += 3)
    triangles.push(triangles[j] + frontCount, triangles[j + 2] + frontCount, triangles[j + 1] + frontCount);
  const geometry = new T.BufferGeometry();
  geometry.setIndex(triangles);
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('fabric', new T.Float32BufferAttribute(fabric, 3));
  geometry.computeVertexNormals();
  // Duplicating the seam keeps the two grooming maps independent. Match
  // front and back normals here so the cloth still reads as one volume.
  const normals = geometry.attributes.normal;
  const n = new T.Vector3();
  for (let i = seam; i < frontCount; i++) {
    n.set(normals.getX(i), normals.getY(i), 0).normalize();
    normals.setXYZ(i, n.x, n.y, 0);
    normals.setXYZ(i + frontCount, n.x, n.y, 0);
  }
  return {
    geometry,
    width,
    height,
    depth,
    frontCount,
    anchor,
    radius,
    surface: sampler(geometry, offsets, unit, cx, cy, grid),
  };
}
