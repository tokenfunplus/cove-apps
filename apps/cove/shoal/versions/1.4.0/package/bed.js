// Tiny rosettes and detritus follow the irregular line of the banks. One indexed
// buffer keeps the cost almost independent of the number of individual stems.
function undergrowth(theme, height) {
  const random = rng(9401 + theme),
    reef = theme === 3 || theme === 6 || theme === 9 || theme === 10 || theme === 12 || theme === 15,
    rocky = theme === 2 || theme === 5 || theme === 11 || theme === 13;
  const { sin, cos } = Math,
    positions = [],
    colors = [],
    index = [];
  const base = new T.Color(),
    tip = new T.Color();
  function point(x, y, z, c, t) {
    positions.push(x, y, z);
    colors.push(c.r * t, c.g * t, c.b * t);
  }
  function leaflet(x, z, radius, span, angle, tilt, tone, leaf) {
    const i = positions.length / 3,
      dx = cos(angle),
      dz = sin(angle),
      y = height(x, z);
    let h = span * tilt,
      t = span * (1 - tilt * 0.5);
    base.set(tone).multiplyScalar(0.24 + random() * 0.67);
    tip.copy(base).lerp(new T.Color(leaf ? 0xabda3b : 0xeebc74), 0.09 + random() * 0.14);
    point(x, y - 0.006, z, base, 0.48);
    point(x + dx * t * 0.45 + radius * dz, y + h * 0.87, z + dz * t * 0.45 - dx * radius, base, 0.91);
    point(x + dx * t * 0.52, y + h * 0.68, z + dz * t * 0.52, base, 1.1);
    point(x + dx * t * 0.56 - radius * dz, y + h * 0.94, z + dz * t * 0.56 + dx * radius, tip, 1);
    point(x + dx * t, y + h * 0.89, z + dz * t, tip, 1.42);
    index.push(i, i + 1, i + 2, i + 2, i + 1, i + 4, i, i + 2, i + 3, i + 2, i + 4, i + 3);
  }
  const bankTint =
    theme === 1 ? [0xb67b27, 0x945724, 0xb6492a, 0xb69a28] : [0x658f23, 0x769b2a, 0x488a32, 0x759821];
  for (let i = 0; i < 1380; i++) {
    const x = (random() - 0.5) * 11,
      z = random() * 4.8 - 2;
    let edge = Math.abs(x - 0.37 * sin(2.7 * z) - 0.16) - (0.47 + 0.29 * cos(3 * z) + 0.24 * random());
    if (edge < 0 || edge > 4.9) continue;
    const patch = sin(x * 6 + cos(z * 11)) * 0.42 + sin(z * 4 + x * 0.35) * 0.49 + sin(x * 10 - z * 9) * 0.27;
    if ((rocky || reef) && random() < 0.7) continue;
    if (patch < -0.5 && random() < 0.8) continue;
    const shade = bankTint[Math.floor(random() * 4)];
    const leafy = theme === 0 || rocky;
    for (let clump = 0; clump < (leafy ? 4 : 1); clump++) {
      let a = x + (random() - 0.5) * 0.35,
        b = z + (random() - 0.5) * 0.24;
      const s = (0.59 + random() * 0.55) * clamp(0.82 + 0.27 * patch, 0.3, 1.1);
      const tall = random() < 0.18;
      const count = leafy ? 4 : reef ? 3 : 1;
      for (let j = 0; j < count; j++) {
        const ang = (j * 6.283) / count + random();
        const radius = (tall ? 0.01 : 0.031) * s;
        const len = s * (0.069 + random() * 0.102) * (tall ? 1.77 : 1);
        leaflet(
          a,
          b,
          radius,
          len,
          ang,
          leafy || reef ? (tall ? 0.98 : 0.62 + random() * 0.32) : 0.13,
          reef ? 0xce8373 : shade,
          leafy,
        );
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
  return new T.Mesh(geo, mat);
}
