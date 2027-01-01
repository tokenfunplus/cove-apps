import * as T from './three.js';

// A stack of rings or an open grid. Adjacent sections share normals,
// including the seam on closed surfaces.
export function sections() {
  const vertices = [],
    indices = [],
    colors = [];
  function surface(rows, cols, sample, closed = true) {
    const base = vertices.length / 3,
      stride = closed ? cols : cols + 1;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j < stride; j++) {
        const [x, y, z, tone = 1] = sample(i / rows, j / cols);
        vertices.push(x, y, z);
        colors.push(tone, tone, tone);
        if (i && j < cols) {
          const a = base + (i - 1) * stride + j,
            b = base + (i - 1) * stride + ((j + 1) % stride);
          indices.push(a, a + stride, b, b, a + stride, b + stride);
        }
      }
  }
  function finish() {
    const mesh = new T.BufferGeometry();
    mesh.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    return mesh;
  }
  return { surface, finish };
}

// Smoothly interpolate a cross-section table with nonuniform spacing.
export function profile(stations, t) {
  let i = 1;
  while (i < stations.length - 1 && stations[i][0] < t) i++;
  const a = stations[i - 1],
    b = stations[i],
    prev = stations[Math.max(0, i - 2)],
    next = stations[Math.min(stations.length - 1, i + 1)];
  const span = b[0] - a[0],
    u = Math.min(1, Math.max(0, (t - a[0]) / span));
  return a.slice(1).map((v, k) => {
    const n = k + 1;
    const l = ((b[n] - prev[n]) * span) / (b[0] - prev[0]),
      r = ((next[n] - v) * span) / (next[0] - a[0]);
    return v + (b[n] - v) * u * u * (3 - 2 * u) + u * (1 - u) * ((1 - u) * l - u * r);
  });
}
