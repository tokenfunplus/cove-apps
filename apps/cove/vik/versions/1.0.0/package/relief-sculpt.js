import * as T from './three.js';
const { PI, exp, min, max, sin, cos } = Math,
  tau = 2 * PI;
const vec = (...v) => new T.Vector3(...v);
const mix = (a, b, t) => a + (b - a) * t;
const gauss = (x, y, w, h) => exp(-((x / w) ** 2 + (y / h) ** 2));
// Smooth profile through measured sections. Tangents change with the
// spacing of the sections rather than the number of mesh rings.
function section(table, y) {
  let i = 1;
  while (i < table.length - 1 && table[i][0] < y) i++;
  const a = table[i - 1],
    b = table[i],
    c = table[max(0, i - 2)],
    d = table[min(table.length - 1, i + 1)];
  const span = b[0] - a[0],
    t = max(0, min(1, (y - a[0]) / span));
  return a.slice(1).map((v, j) => {
    const k = j + 1,
      s = (b[k] - c[k]) / (b[0] - c[0]),
      e = (d[k] - v) / (d[0] - a[0]);
    return mix(v, b[k], t * t * (3 - 2 * t)) + t * (1 - t) * span * ((1 - t) * s - t * e);
  });
}
function surface(b, w, h, c, sample, reverse = false) {
  const p = [],
    uv = [],
    index = [];
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      const u = i / w,
        v = j / h,
        k = j * (w + 1) + i;
      p.push(...sample(u, v));
      uv.push(u, v);
      if (i && j) index.push(k - w - 2, k - w - 1, k, k - w - 2, k, k - 1);
    }
  if (reverse) index.reverse();
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  b.add(g, 0, 0, 0, 1, 1, 1, c);
}
function lathe(b, table, c, fold = (a, y) => [0, 0], rings = 60, edges = 112) {
  surface(b, edges, rings, c, (u, v) => {
    const a = (u - 0.5) * tau,
      y = mix(table[0][0], table.at(-1)[0], v);
    const [w, d, z] = section(table, y),
      [dr, dy] = fold(a, y, v);
    return [sin(a) * (w + dr), y + dy, z + cos(a) * (d + dr)];
  });
}
function sweep(b, points, radii, c, n = 16, detail = 0, flat = 1) {
  const path = new T.CatmullRomCurve3(points.map((p) => vec(...p)));
  const count = detail || max(12, (points.length - 1) * 5);
  const g = new T.TubeGeometry(path, count, 1, n, false),
    p = g.attributes.position;
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      centre = path.getPointAt(t),
      u = path.getUtoTmapping(t) * (points.length - 1);
    const k = min(points.length - 2, Math.floor(u)),
      r = typeof radii === 'number' ? radii : mix(radii[k], radii[k + 1], u - k);
    for (let j = 0; j <= n; j++) {
      const l = i * (n + 1) + j;
      const dx = p.getX(l) - centre.x,
        dy = p.getY(l) - centre.y,
        dz = p.getZ(l) - centre.z;
      p.setXYZ(l, centre.x + r * dx, centre.y + r * dy * flat, centre.z + r * dz);
    }
  }
  g.computeVertexNormals();
  b.add(g, 0, 0, 0, 1, 1, 1, c);
}
export { sweep, surface, lathe, section, gauss, mix };
