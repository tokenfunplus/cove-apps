// Shared silhouettes. Skirts and branches use irregular profiles so a single
// instance can carry an entire tree without individual leaf meshes.
const T = window.THREE;
const { sin, cos, PI, abs, floor } = Math;
const tau = 2 * PI;

function mesh(build) {
  const positions = [];
  build((a, b, c) => positions.push(...a, ...b, ...c));
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function profile(levels, sides, roughness = 0) {
  return mesh((tri) => {
    let prev;
    levels.forEach(([y, radius, scallop = 0], row) => {
      const ring = Array.from({ length: sides }, (_, i) => {
        const t = (tau * i) / sides + row * roughness * 0.35;
        const r = radius * (1 + roughness * sin(i * 7.2 + 3 * row) + (i % 2 ? -scallop : 0));
        return [r * sin(t), y + (i % 2 ? scallop * 0.13 : 0), r * cos(t)];
      });
      if (prev)
        for (let i = 0; i < sides; i++) {
          const j = (i + 1) % sides;
          if (levels[row - 1][1]) tri(prev[i], prev[j], ring[i]);
          if (radius) tri(prev[j], ring[j], ring[i]);
        }
      prev = ring;
    });
  });
}

function cutout(points, depth) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  return new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
}

// A curved palm leaf with folded ribs and split edges.
const frond = mesh((tri) => {
  for (let i = 0; i < 7; i++) {
    const edge = (t, side) => [
      side * (0.015 + 0.15 * sin(PI * t)),
      0.3 * sin(t * 3.6) - abs(side) * 0.065,
      t,
    ];
    const a = edge(i / 7, 0),
      b = edge((i + 1) / 7, 0);
    for (const dir of [-1, 1]) {
      const l = edge((i + 0.35) / 7, dir),
        r = edge((i + 1.24) / 7, dir);
      tri(a, b, l);
      tri(l, b, r);
      tri(l, b, a);
      tri(r, b, l);
    }
  }
});
const shapes = {
  block: new T.BoxGeometry(),
  stone: new T.IcosahedronGeometry(0.5, 0),
  petal: new T.OctahedronGeometry(0.5),
  round: new T.IcosahedronGeometry(0.5, 1),
  post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  twig: new T.CylinderGeometry(0.32, 0.5, 1, 5, 1, true),
  spire: new T.ConeGeometry(0.5, 1, 4, 1, false, PI / 4),
  dome: profile(
    [
      [0, 0],
      [0, 0.5],
      [0.28, 0.45],
      [0.72, 0.26],
      [1, 0],
    ],
    12,
  ),
  gable: cutout(
    [
      [-0.5, 0],
      [0.5, 0],
      [0, 1],
    ],
    1,
  ),
  vane: cutout(
    [
      [-0.34, 0.067],
      [-0.19, 0.067],
      [-0.14, 0.015],
      [0.16, 0.015],
      [0.16, 0.082],
      [0.34, 0],
      [0.16, -0.082],
      [0.16, -0.015],
      [-0.14, -0.015],
      [-0.19, -0.067],
      [-0.34, -0.067],
      [-0.29, 0],
    ],
    0.028,
  ),
  pine: profile(
    [
      [0.19, 0],
      [0.16, 0.215, 0.43],
      [0.43, 0.107],
      [0.37, 0.18, 0.42],
      [0.61, 0.084],
      [0.58, 0.139, 0.36],
      [0.77, 0.06],
      [0.73, 0.087, 0.3],
      [1, 0],
    ],
    10,
    0.19,
  ),
  cypress: profile(
    [
      [0.06, 0],
      [0.15, 0.096, 0.26],
      [0.27, 0.096],
      [0.29, 0.126, 0.29],
      [0.52, 0.102],
      [0.57, 0.119, 0.31],
      [0.73, 0.078],
      [0.78, 0.074, 0.22],
      [0.924, 0.042],
      [1, 0],
    ],
    8,
    0.19,
  ),
  bloom: profile(
    [
      [-0.48, 0],
      [-0.27, 0.38],
      [0, 0.47],
      [0.3, 0.38],
      [0.5, 0],
    ],
    9,
    0.3,
  ),
  sail: cutout(
    [
      [0, 0],
      [1, 0.01],
      [0.17, 0.69],
      [0, 1],
    ],
    0.016,
  ),
  frond,
};

export function buildVillage(group, c, y, material, sequence) {
  const snow = c.habitat === 2,
    island = c.habitat === 3,
    coast = c.habitat === 1;
  const r = sequence(1124 + c.habitat * 17),
    piles = {};
  const obj = new T.Object3D(),
    frame = new T.Matrix4(),
    arm = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  const color = new T.Color();
  function record(key, tint) {
    const data = (piles[key] ??= { matrices: [], colors: [] });
    obj.updateMatrix();
    obj.matrix.premultiply(frame);
    obj.matrix.toArray(data.matrices, data.matrices.length);
    color.setHex(tint).toArray(data.colors, data.colors.length);
  }
  function put(key, tint, x, a, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    obj.position.set(x, a, z);
    obj.rotation.set(rx, ry, rz);
    obj.scale.set(w, h, d);
    record(key, tint);
  }
  function local(x, a, z, s, angle, fn) {
    const old = frame.clone();
    obj.position.set(x, a, z);
    obj.rotation.set(0, angle, 0);
    obj.scale.setScalar(s);
    obj.updateMatrix();
    frame.multiply(obj.matrix);
    fn();
    frame.copy(old);
  }
  function beam(tint, x, a, z, u, b, v, width) {
    arm.set(u - x, b - a, v - z);
    obj.position.set((x + u) / 2, (a + b) / 2, (z + v) / 2);
    obj.scale.set(width, arm.length(), width);
    obj.quaternion.setFromUnitVectors(up, arm.normalize());
    record('twig', tint);
  }
  const box = (...v) => put('block', ...v),
    post = (...v) => put('post', ...v);
  const stone = (...v) => put('stone', ...v),
    oval = (...v) => put('round', ...v);
  const timber = 0x663821,
    iron = 0x27313b,
    brass = 0xf7b346,
    bulb = 0xffeb91,
    ivory = 0xffebc5;
  const both = [-1, 1];
  let vane;
  function weatherVane(x, a, z) {
    post(iron, x, a + 0.12, z, 0.027, 0.32, 0.027);
    oval(brass, x, a + 0.31, z, 0.064, 0.068, 0.064);
    vane = [x, a + 0.22, z];
    put('vane', 0xf29a26, 0, 0, 0, 1, 1, 1);
  }
  function festoon(x, z, u, v, height, n) {
    const a = y(x, z) + height,
      b = y(u, v) + height;
    for (const [p, q, h] of [
      [x, z, a],
      [u, v, b],
    ]) {
      post(timber, p, h - height * 0.54, q, 0.03, height * 1.15, 0.03);
      oval(brass, p, h + 0.01, q, 0.052, 0.068, 0.052);
    }
    let last = [x, a, z];
    for (let j = 1; j <= n; j++) {
      const t = j / n,
        point = [x + (u - x) * t, a + (b - a) * t - 0.145 * sin(PI * t), z + (v - z) * t];
      beam(iron, ...last, ...point, 0.012);
      if (j < n) oval(j % 3 ? bulb : 0xff9947, point[0], point[1] - 0.021, point[2], 0.051, 0.068, 0.051);
      last = point;
    }
  }
  function villa(x, z, s, angle = 0) {
    const plaster = snow
      ? 0x8f472c
      : coast
        ? [0xb74429, 0x467a87, 0xffde9d][floor(r() * 3)]
        : island
          ? 0xc48843
          : r() > 0.55
            ? 0xffe7c0
            : 0xf0bd81;
    const tile = snow ? 0xeaf5ff : island ? 0xaa6b32 : [0xb94324, 0xdf5530, 0x9d3520][floor(r() * 3)];
    const shutters = snow ? 0x44251e : coast ? 0x24404e : 0x3e5946;
    local(x, y(x, z), z, s, angle, () => {
      box(0x806f60, 0, -0.249, 0, 1.04, 0.647, 0.84);
      for (let j = 0; j < 4; j++)
        box(
          j % 2 ? 0xb29873 : 0xac8768,
          0,
          -0.049 - 0.082 * j,
          0.541 + 0.092 * j,
          0.33 + 0.03 * j,
          0.115,
          0.114,
        );
      for (let j = 0; j < 3; j++) box(0x715c4d, 0, -0.102 * j, 0, 1.054, 0.022, 0.849);
      box(plaster, 0, 0.38, 0, 1, 0.65, 0.82);
      put('gable', plaster, 0, 0.7, 0, 1, 0.36, 0.82);
      for (const side of both) {
        const pitch = -side * 0.624;
        box(timber, side * 0.292, 0.855, 0, 0.745, 0.067, 1.01, 0, 0, pitch);
        for (let j = 0; j < 6; j++) {
          const t = j * 0.101;
          box(
            j % 2 ? tile : snow ? 0xffffff : island ? 0xc58d45 : 0xd65429,
            side * (0.045 + t),
            1.078 - t * 0.72,
            0,
            0.163,
            0.07,
            1.025,
            0,
            0,
            pitch + side * 0.06,
          );
        }
        for (let j = -3; j <= 3; j++)
          box(tile, side * 0.29, 0.924, j * 0.144, 0.744, 0.031, 0.031, 0, 0, pitch);
        box(snow ? timber : ivory, side * 0.465, 0.39, 0.423, 0.053, 0.62, 0.035);
        for (const back of both) {
          const xx = 0.3 * side;
          box(shutters, xx, 0.444, 0.42 * back, 0.239, 0.215, 0.026);
          box(iron, xx, 0.443, 0.44 * back, 0.145, 0.244, 0.025);
          box(bulb, xx, 0.447, 0.455 * back, 0.109, 0.192, 0.012);
          box(timber, xx, 0.467, 0.465 * back, 0.117, 0.015, 0.012);
          box(ivory, xx, 0.325, 0.456 * back, 0.18, 0.026, 0.084);
          box(iron, 0.5 * side, 0.405, 0.21 * back, 0.038, 0.249, 0.17);
          box(bulb, 0.524 * side, 0.403, 0.21 * back, 0.027, 0.184, 0.105);
        }
      }
      post(tile, 0, 1.126, 0, 0.075, 1.07, 0.075, PI / 2);
      box(0x81452f, 0.302, 0.973, -0.221, 0.14, 0.499, 0.15);
      box(snow ? 0xffffff : 0xb66037, 0.302, 1.224, -0.221, 0.182, 0.064, 0.19);
      box(timber, 0, 0.252, 0.441, 0.21, 0.404, 0.047);
      box(shutters, 0, 0.237, 0.474, 0.155, 0.359, 0.023);
      box(bulb, 0, 0.357, 0.491, 0.115, 0.072, 0.014);
      box(0xbca48a, 0, 0.041, 0.467, 0.31, 0.082, 0.176);
      post(iron, 0, 0.802, 0.42, 0.165, 0.043, 0.165, PI / 2);
      post(bulb, 0, 0.802, 0.444, 0.108, 0.035, 0.108, PI / 2);
      if (snow) {
        for (let j = 0; j < 4; j++) box(0x5a3226, 0, 0.129 + j * 0.151, 0, 1.045, 0.052, 0.845);
      }
    });
  }
  function tower(x, z, h) {
    const a = y(x, z);
    local(x, a, z, h, 0, () => {
      box(0xfad9a4, 0, 0.355, 0, 0.269, 0.95, 0.27);
      for (let i = 0; i < 4; i++) {
        local(0, 0, 0, 1, (i * PI) / 2, () => {
          for (const side of both) box(ivory, side * 0.117, 0.41, 0.14, 0.023, 0.8, 0.022);
          box(timber, 0, 0.679, 0.136, 0.097, 0.12, 0.016);
          post(timber, 0, 0.736, 0.136, 0.097, 0.016, 0.097, PI / 2);
          put('dome', brass, 0, 0.639, 0.149, 0.076, 0.075, 0.044);
          post(iron, 0, 0.473, 0.147, 0.171, 0.025, 0.171, PI / 2);
          post(ivory, 0, 0.473, 0.163, 0.15, 0.014, 0.15, PI / 2);
          box(iron, 0, 0.501, 0.179, 0.012, 0.063, 0.012);
          box(iron, 0.015, 0.462, 0.179, 0.053, 0.012, 0.012, 0, 0, -0.58);
        });
      }
      for (let t of [0.304, 0.577, 0.819]) box(ivory, 0, t, 0, 0.306, 0.037, 0.306);
      box(0x9c372a, 0, 0.846, 0, 0.341, 0.028, 0.341);
      put('spire', 0xda4c21, 0, 0.962, 0, 0.472, 0.25, 0.472);
    });
    weatherVane(x, a + 1.07 * h, z);
  }

  // Fruit spurs carry small independent sprays of petals. Darker clusters
  // sit below the sunlit blossom tips, leaving gaps between the branches.
  function orchard(x, z, s) {
    local(x, y(x, z), z, s, r() * tau, () => {
      beam(timber, 0, -0.1, 0, 0.032, 0.49, 0, 0.115);
      const rose = r() > 0.45;
      for (let k = 0; k < 6; k++) {
        const t = k * 2.4,
          d = 0.21 + 0.075 * r(),
          b = 0.61 + r() * 0.18;
        const u = sin(t) * d,
          v = cos(t) * d;
        beam(timber, 0.015, 0.285 + k * 0.018, 0, u * 0.8, b - 0.16, v * 0.84, 0.069);
        beam(0x754222, u * 0.8, b - 0.16, v * 0.84, u, b + 0.04, v, 0.039);
        put('bloom', rose ? 0xdd6475 : 0xe79088, u, b, v, 0.37, 0.34, 0.36, 0, t);
        for (let i = 0; i < 6; i++) {
          const p = t + i * 2.4,
            sakura = i % 3 === 0 ? 0xffeddf : rose ? 0xff9baa : 0xffc0b5;
          const px = u + sin(p) * 0.138,
            py = b + i * 0.029 - 0.02,
            pz = v + cos(p) * 0.143;
          stone(sakura, px, py, pz, 0.192, 0.163, 0.179, i, p);
          stone(i % 2 ? ivory : 0xffe3eb, px + 0.055, py + 0.072, pz, 0.062, 0.038, 0.061, i, p);
        }
      }
      put('bloom', rose ? 0xffa1a5 : 0xffcfbe, 0, 0.87, 0, 0.42, 0.3, 0.39);
      for (let j = 0; j < 19; j++) {
        const t = j * 2.392,
          d = 0.048 + (0.21 * j) / 19;
        stone(
          j % 2 ? 0xffbabb : 0xffe1d1,
          d * cos(t),
          1.033 - (0.134 * j) / 19,
          d * sin(t),
          0.193,
          0.151,
          0.19,
          t,
          t,
        );
      }
      for (let k = 0; k < 28; k++) {
        const t = 2.399 * k,
          d = 0.419 + 0.016 * cos(k * 1.289),
          px = d * cos(t),
          pz = d * sin(t);
        const h = 0.708 + 0.083 * sin(k * 7);
        stone(k % 3 ? 0xffd0d0 : 0xfff3e9, px, h, pz, 0.1, 0.091, 0.108, t, k);
        for (let j = 0; j < 4; j++) {
          const p = j * 1.571 + 0.35 * k;
          put(
            'petal',
            j === 0 ? 0xffecd8 : j === 2 ? 0xffa7af : 0xffc5d4,
            px + 0.03 * sin(p),
            h + 0.03 * cos(p),
            pz + 0.039 * sin(t),
            0.042,
            0.052,
            0.044,
            t,
            p,
            p,
          );
        }
      }
    });
  }
  function palm(x, z, s) {
    const leaf = sequence(Math.floor((x + z + 9) * 3127));
    local(x, y(x, z), z, s, leaf() * tau, () => {
      for (let i = 0; i < 6; i++) {
        const a = i / 6;
        beam(
          i % 2 ? 0x926035 : 0x795130,
          0.24 * a * a,
          a - 0.06,
          0,
          0.24 * (a + 1 / 6) ** 2,
          a + 0.13,
          0,
          0.095 - 0.032 * a,
        );
      }
      for (let i = 0; i < 10; i++) {
        const t = i * 2.4;
        put(
          'frond',
          [0x286b27, 0x86bc31, 0x468222][i % 3],
          0.226,
          0.94,
          0,
          0.61,
          0.61,
          0.57 + 0.19 * leaf(),
          0,
          t,
          0,
        );
      }
      for (let i = 0; i < 3; i++)
        stone(0xab7627, 0.216 + 0.05 * sin(i * 2), 0.886, 0.046 * cos(i * 2), 0.12, 0.147, 0.12);
    });
  }

  // Sample site positions separately from details. Changing the elevation
  // of one hill must not reshuffle the village, its trees or its windows.
  const forest = sequence(3164 + c.habitat);
  for (let i = 0; i < (island ? 130 : 655); i++) {
    const x = forest() * 8.9 - 4.45,
      z = forest() * 5.2 - 2.87;
    const a = y(x, z),
      s = 0.2 + forest() ** 1.45 * 0.53,
      phase = forest() * tau;
    if (a < 0.2 || a > 1.54 || (z > -0.32 && abs(x) > 1.05 && abs(x) < 3.9) || (abs(x) < 0.46 && z > 0))
      continue;
    if (island) {
      if (i % 3 === 0) palm(x, z, s);
      else put('bloom', 0x428027, x, a + 0.08, z, s, s * 0.71, s);
      continue;
    }
    const tall = !snow && (coast ? i % 5 === 0 : i % 2 === 0);
    const tint = [0x17402b, 0x48611c, 0x354f16, 0x173326, 0x435229][i % 5];
    const size = s * (tall ? 1.27 : 0.87);
    put('twig', timber, x, a - 0.012, z, 0.051 * s, size * 0.56, 0.051 * s);
    put(tall ? 'cypress' : 'pine', tint, x, a - 0.064, z, size, size, size, 0, phase, 0.039 * sin(i));
    if (snow)
      put(
        'pine',
        0xe6f4ff,
        x,
        a + size * 0.047 - 0.064,
        z,
        size * 0.945,
        size * 0.963,
        size * 0.945,
        0,
        phase,
        0.039 * sin(i),
      );
  }
  const rocks = sequence(36566);
  for (let i = 0; i < 1250; i++) {
    const x = rocks() * 9.61 - 4.8,
      z = rocks() * 6.83 - 3.41,
      a = y(x, z),
      s = 0.043 + rocks() ** 1.51 * 0.306;
    if (a > 0.23 || a < -0.28) continue;
    stone(
      snow ? 0xd7ebfa : island ? 0xeaca8a : i % 2 ? 0x676358 : 0xa19079,
      x,
      a - 0.032,
      z,
      s,
      s * (0.86 + 0.35 * sin(i)),
      s * 0.913,
      i,
      i * 0.41,
    );
  }

  function movie() {
    const a = y(-2.78, 1);
    box(0x392823, -2.78, a + 0.43, 1, 1.147, 0.712, 0.082);
    box(0xeec180, -2.78, a + 0.43, 1.042, 1.083, 0.645, 0.014);
    box(0xffefd3, -2.78, a + 0.43, 1.052, 1.038, 0.59, 0.009);
    for (const sign of both) {
      const x = -2.78 + sign * 0.539;
      box(0x913929, x, a + 0.362, 1, 0.081, 0.912, 0.126);
      for (let j = 0; j < 7; j++) stone(bulb, x, a + 0.15 + 0.097 * j, 1.074, 0.04, 0.037, 0.028);
      box(0x662e26, x, a + 0.344, 0.854, 0.063, 0.788, 0.064, -0.41);
    }
    box(0xad3923, -2.78, a + 0.809, 1, 1.24, 0.073, 0.157);
    for (let j = 0; j < 13; j++) stone(bulb, -3.332 + j * 0.092, a + 0.805, 1.086, 0.042, 0.043, 0.031);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) {
        const x = -2.78 + (i - 2.5) * 0.202 + (i < 3 ? -0.052 : 0.052),
          z = 1.29 + j * 0.211;
        const seat = y(x, z) + 0.092;
        if (seat < 0.235) continue;
        const red = (i + j) % 3 ? 0xa11d16 : 0xc33018;
        box(red, x, seat, z, 0.143, 0.036, 0.128);
        box(red, x, seat + 0.042, z + 0.071, 0.142, 0.131, 0.046, 0.12);
        box(0xdd5925, x, seat + 0.109, z + 0.078, 0.145, 0.018, 0.046, 0.12);
        for (let side of both) {
          box(timber, x + side * 0.072, seat - 0.041, z, 0.021, 0.159, 0.034);
          box(brass, x + side * 0.072, seat + 0.036, z, 0.026, 0.018, 0.14);
        }
      }
    const p = y(-2.78, 1.968);
    for (let i = 0; i < 3; i++)
      beam(
        iron,
        -2.78 + sin(i * 2.094) * 0.13,
        p - 0.076,
        1.97 + cos(i * 2.094) * 0.126,
        -2.78,
        p + 0.269,
        1.97,
        0.027,
      );
    box(iron, -2.78, p + 0.267, 1.969, 0.133, 0.134, 0.207);
    post(brass, -2.78, p + 0.277, 1.828, 0.087, 0.086, 0.087, PI / 2);
    for (const z of [1.913, 2.038]) {
      post(iron, -2.78, p + 0.39, z, 0.124, 0.071, 0.124, 0, 0, PI / 2);
      post(brass, -2.78, p + 0.39, z, 0.041, 0.079, 0.041, 0, 0, PI / 2);
    }
    festoon(-3.56, 0.95, -3.51, 1.832, 0.827, 6);
    festoon(-2.059, 0.979, -1.356, 1.861, 0.7, 7);
    // The striped ticket awning and its brass counter sit next to the aisle.
    const b = y(-1.746, 1.33);
    box(0x942926, -1.746, b + 0.102, 1.33, 0.378, 0.29, 0.311);
    box(ivory, -1.746, b + 0.254, 1.33, 0.441, 0.036, 0.367);
    for (const sign of both) post(timber, -1.746 + sign * 0.17, b + 0.36, 1.267, 0.034, 0.39, 0.034);
    for (let i = 0; i < 7; i++)
      box(i % 2 ? ivory : 0xb42c20, -1.947 + i * 0.067, b + 0.53, 1.326, 0.069, 0.063, 0.484, 0.219);
  }

  function fence() {
    let last;
    for (let i = 0; i <= 10; i++) {
      const x = 1.266 + i * 0.253,
        z = 1.803 + sin(i * 0.3) * 0.076,
        a = y(x, z);
      if (a < 0.143) {
        last = null;
        continue;
      }
      post(0xb37436, x, a + 0.061, z, 0.043, 0.276, 0.041);
      stone(ivory, x, a + 0.209, z, 0.052, 0.042, 0.048);
      if (last && i !== 5)
        for (let h of [0.065, 0.149]) beam(0xd89753, last.x, last.a + h, last.z, x, a + h, z, 0.036);
      last = { x, z, a };
    }
    for (let k = 0; k < 275; k++) {
      const x = 1.131 + r() * 2.711,
        z = 0.09 + r() * 2.07,
        a = y(x, z);
      if (a < 0.19) continue;
      stone(k % 3 === 0 ? 0xffe6c6 : 0xffc334, x, a + 0.019, z, 0.026, 0.038, 0.047, k, k);
    }
  }
  function boat(x, z, s, t) {
    local(x, 0, z, s, t, () => {
      oval(0x6a3221, 0, 0.028, 0, 0.916, 0.256, 0.32);
      oval(ivory, 0, 0.099, 0, 0.81, 0.117, 0.303);
      oval(0x976233, 0, 0.128, 0, 0.71, 0.068, 0.237);
      post(timber, -0.019, 0.524, 0, 0.031, 0.869, 0.029);
      put('sail', ivory, 0, 0.242, 0, 0.376, 0.673, 1);
      put('sail', 0xffc379, -0.043, 0.265, 0, 0.278, 0.521, 1, 0, PI);
      put('sail', 0xd33519, -0.022, 0.878, 0, 0.186, 0.109, 1, 0, PI);
    });
  }
  function lighthouse() {
    const x = -2.67,
      z = 0.71,
      a = y(x, z);
    post(0x807262, x, a, z, 0.823, 0.205, 0.823);
    for (let i = 0; i < 5; i++) {
      const w = 0.684 - i * 0.062;
      post(i % 2 ? 0xc12a16 : ivory, x, a + 0.15 + i * 0.3, z, w, 0.306, w);
      for (const t of [0, PI / 2, PI, 1.5 * PI]) {
        const u = x + sin(t) * w * 0.493,
          v = z + cos(t) * w * 0.493;
        if (!i && !t) {
          box(timber, u, a + 0.226, v, 0.161, 0.269, 0.043);
          box(brass, u, a + 0.292, v + 0.028, 0.092, 0.069, 0.037);
        } else {
          box(iron, u, a + 0.194 + i * 0.3, v, 0.089, 0.144, 0.032, 0, t);
          box(bulb, u, a + 0.196 + i * 0.3, v, 0.063, 0.098, 0.05, 0, t);
        }
      }
    }
    post(iron, x, a + 1.508, z, 0.656, 0.075, 0.656);
    post(0xffce48, x, a + 1.69, z, 0.379, 0.296, 0.379);
    post(iron, x, a + 1.844, z, 0.485, 0.055, 0.485);
    put('dome', 0xd52c19, x, a + 1.874, z, 0.594, 0.231, 0.594);
    for (let k = 0; k < 12; k++) {
      const t = (k * tau) / 12,
        u = x + sin(t) * 0.305,
        v = z + cos(t) * 0.305;
      beam(iron, u, a + 1.634, v, x + sin(t + PI / 6) * 0.305, a + 1.634, z + cos(t + PI / 6) * 0.305, 0.015);
      post(iron, u, a + 1.589, v, 0.016, 0.135, 0.016);
      if (k % 2) post(iron, x + sin(t) * 0.193, a + 1.695, z + cos(t) * 0.193, 0.023, 0.31, 0.023);
    }
    weatherVane(x, a + 2.074, z);
    villa(-3.493, 0.53, 0.634, 0.141);
    villa(-1.966, 0.08, 0.467, -0.114);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 4; i++)
        villa(1.516 + i * 0.647, 0.132 + 0.637 * j, 0.485 + r() * 0.069, 0.13 - r() * 0.26);
    for (let i = 0; i < 22; i++) {
      box(i % 2 ? 0xa96442 : 0xc78952, 2.51, 0.429, 1.192 + 0.067 * i, 0.437, 0.053, 0.064);
      if (i % 5 === 0)
        for (let side of both) {
          post(timber, 2.51 + side * 0.195, 0.219, 1.18 + 0.067 * i, 0.065, 0.66, 0.065);
          post(ivory, 2.51 + side * 0.195, 0.557, 1.18 + 0.067 * i, 0.069, 0.049, 0.069);
        }
    }
    festoon(1.376, 1.116, 3.643, 1.131, 0.595, 14);
    boat(3.227, 2.582, 0.79, 0.181);
    boat(1.81, 2.867, 0.652, 0.64);
  }
  function railway() {
    for (let i = 0; i < 3; i++) villa(-3.433 + i * 0.68, 0.175, 0.517 + r() * 0.065);
    villa(2.517, 0.41, 1.096, -0.171);
    villa(3.537, 1.022, 0.595, -0.409);
    villa(1.516, 0.302, 0.588, 0.082);
    weatherVane(2.517, y(2.517, 0.41) + 1.222, 0.41);
    const h = 0.542;
    box(0x80634d, -2.543, h - 0.191, 1.335, 2.878, 0.26, 0.466);
    for (let i = 0; i < 4; i++) box(0x817769, -3.875 + 0.861 * i, h - 0.32, 1.335, 0.169, 0.592, 0.467);
    for (let k = 0; k < 24; k++) box(timber, -3.893 + k * 0.117, h - 0.058, 1.335, 0.063, 0.055, 0.41);
    for (const side of both) box(iron, -2.543, h - 0.019, 1.335 + side * 0.134, 2.863, 0.049, 0.037);
    for (let i = 0; i < 3; i++) {
      const x = -3.497 + i * 0.753,
        z = 1.342;
      box(iron, x, h + 0.132, z, 0.705, 0.072, 0.287);
      for (const side of both)
        for (const end of both) {
          const u = x + end * 0.224,
            v = z + side * 0.133;
          post(iron, u, h + 0.083, v, 0.182, 0.055, 0.182, PI / 2);
          post(brass, u, h + 0.083, v, 0.083, 0.072, 0.083, PI / 2);
        }
      if (i === 2) {
        box(0xad2821, x - 0.179, h + 0.328, z, 0.273, 0.349, 0.328);
        box(bulb, x - 0.179, h + 0.382, z, 0.155, 0.12, 0.339);
        box(iron, x - 0.179, h + 0.532, z, 0.312, 0.081, 0.4);
        post(0x274449, x + 0.133, h + 0.309, z, 0.265, 0.433, 0.265, 0, 0, PI / 2);
        post(brass, x + 0.354, h + 0.309, z, 0.215, 0.041, 0.215, 0, 0, PI / 2);
        post(iron, x + 0.213, h + 0.485, z, 0.089, 0.234, 0.089);
        post(iron, x + 0.213, h + 0.603, z, 0.133, 0.052, 0.133);
      } else {
        box(0xbf3021, x, h + 0.285, z, 0.665, 0.309, 0.306);
        box(ivory, x, h + 0.257, z, 0.665, 0.028, 0.323);
        box(iron, x, h + 0.463, z, 0.705, 0.076, 0.365);
        box(0xf8fbff, x, h + 0.516, z, 0.702, 0.045, 0.356);
        for (let j = -1; j < 2; j++) box(bulb, x + j * 0.174, h + 0.353, z, 0.116, 0.128, 0.325);
      }
    }
    // Signal, station canopy, and two skis left by the lodge entrance.
    post(iron, -1.241, h + 0.286, 1.595, 0.039, 0.841, 0.039);
    box(iron, -1.241, h + 0.651, 1.595, 0.124, 0.22, 0.095);
    for (const j of [0, 1])
      post(j ? 0xef3428 : 0x51da67, -1.241, h + 0.605 + j * 0.102, 1.649, 0.075, 0.035, 0.075, PI / 2);
    for (let i = 0; i < 4; i++) post(iron, -3.65 + i * 0.66, 0.763, 0.813, 0.044, 0.955, 0.044);
    box(0xe3f1fe, -2.676, 1.24, 0.81, 2.478, 0.074, 0.448, 0.084);
    for (const d of both)
      box(0xa72316, 2.865 + d * 0.05, y(2.86, 1.12) + 0.245, 1.123, 0.053, 0.607, 0.026, -0.326, 0, d * 0.18);
    festoon(1.662, 1.273, 3.396, 1.4, 0.604, 10);
  }
  function riceFields() {
    for (let i = 0; i < 7; i++) palm(-3.897 + i * 0.381, -0.138 - 0.486 * r(), 0.84 + 0.492 * r());
    for (let i = 0; i < 5; i++) palm(1.53 + 0.602 * i, -0.165, 0.778 + 0.441 * r());
    villa(2.203, 0.514, 0.63, 0.19);
    villa(3.105, 0.471, 0.541, -0.08);
    weatherVane(2.203, y(2.203, 0.514) + 0.702, 0.514);
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 28; i++) {
        const x = 1.139 + 0.096 * i,
          z = 0.849 + j * 0.152 + 0.118 * sin(1.442 * x);
        const a = y(x, z);
        if (a < 0.206) continue;
        for (let k = 0; k < 3; k++)
          put(
            'twig',
            k === 1 ? 0x7ca713 : 0xb5cd23,
            x,
            a + 0.031,
            z,
            0.027,
            0.156 + r() * 0.068,
            0.02,
            0.128 * i,
            0,
            0.53 * (k - 1),
          );
        if (i % 2) stone(0xf9ca45, x, a + 0.153, z, 0.034, 0.069, 0.034, 0, 0, 0.371);
      }
    boat(-2.801, 1.037, 0.708, 0.255);
    boat(0.945, 2.83, 0.845, -0.441);
    for (let i = 0; i < 5; i++) {
      const x = -3.888 + 0.038 * i,
        z = 0.491 + i * 0.238;
      if (y(x, z) > 0.09) palm(x, z, 0.721 + r() * 0.327);
    }
  }

  // A scattering of wildflowers and scrub softens the sharp seam between
  // rocks and meadow. Keep the sightline from each front row clear.
  const meadow = sequence(726);
  for (let i = 0; i < 520; i++) {
    const x = meadow() * 8.76 - 4.38,
      z = meadow() * 4.8 - 2.55,
      d = meadow() * 0.151 + 0.043;
    const h = y(x, z);
    if (h < 0.183 || h > 0.88 || (z > -0.19 && abs(x) > 1.15 && abs(x) < 3.89)) continue;
    const tint = snow ? 0xeff7ff : [0x5c821f, 0x719a33, 0x728523, 0x364d19][i % 4];
    put('bloom', tint, x, h + 0.011, z, d * 1.27, d, d, 0, i);
    if (!snow)
      for (let j = 0; j < 4; j++) {
        const t = i + j * 2.17;
        put(
          'petal',
          i % 2 ? 0xffc532 : 0xffeab6,
          x + d * 0.351 * sin(t),
          h + d * 0.43,
          z + d * 0.278 * cos(t),
          0.031,
          0.042,
          0.032,
          0,
          t,
        );
      }
  }
  function lane(x, z, u, v, n) {
    const t = Math.atan2(u - x, v - z);
    for (let i = 0; i < n; i++) {
      const a = i / n,
        xx = x + (u - x) * a + 0.035 * cos(12 * a),
        zz = z + (v - z) * a;
      const b = y(xx, zz);
      if (b > 0.214)
        stone(i % 3 ? 0xd7b28a : 0xeec89f, xx, b + 0.004, zz, 0.195 + 0.058 * sin(i), 0.05, 0.124, 0, t);
    }
  }
  if (coast) {
    lane(-2.63, 1.11, -1.1, 1.689, 18);
    lane(1.22, 1.22, 3.68, 1.201, 24);
    lighthouse();
  } else if (snow) railway();
  else if (island) riceFields();
  else {
    for (let i = 0; i < 4; i++) {
      const x = -3.621 + 0.625 * i;
      villa(x, 0.518, 0.453 + r() * 0.086, 0.267 - r() * 0.552);
      if (i < 2) villa(x + 0.12, -0.107, 0.536 + r() * 0.049, 0.227 - r() * 0.435);
    }
    tower(-2.275, -0.09, 1.386);
    lane(-1.21, 0.64, -1.096, 1.73, 13);
    lane(-1.096, 1.73, 1.382, 1.522, 25);
    movie();
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        const x = 1.39 + 0.555 * i + r() * 0.051,
          z = 0.174 + j * 0.552 + 0.064 * r();
        orchard(x, z, 0.525 + r() * 0.168);
      }
    fence();
    boat(1.11, 2.976, 0.841, 0.123);
  }
  for (const [key, data] of Object.entries(piles)) {
    const batch = new T.InstancedMesh(shapes[key], material, data.colors.length / 3);
    batch.instanceMatrix.array.set(data.matrices);
    batch.instanceColor = new T.InstancedBufferAttribute(new Float32Array(data.colors), 3);
    batch.castShadow = batch.receiveShadow = true;
    if (key === 'vane') {
      batch.position.set(...vane);
      batch.rotation.y = c.wind === 1 ? 0 : PI;
      group.userData.wind = batch;
    }
    group.add(batch);
  }
}
