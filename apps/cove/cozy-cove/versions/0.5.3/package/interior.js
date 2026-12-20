import * as T from './three.js';

const pi = Math.PI;
const oak = 0xb86839,
  walnut = 0x743d29,
  pine = 0xe09a59,
  sand = 0xffedbc;
const milk = 0xfff7dc,
  brass = 0xf6b546,
  sea = 0x2c8786,
  deep = 0x205764;
const coral = 0xe8513c,
  brick = 0x9f392e,
  ink = 0x293849;

export function interior() {
  const root = new T.Group();
  const materials = new Map();
  const cube = new T.BoxGeometry();
  const sphere = new T.SphereGeometry(1, 12, 7);
  const up = new T.Vector3(0, 1, 0);
  function put(parent, node, x, y, z) {
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  function group(parent, x, y, z) {
    return put(parent, new T.Group(), x, y, z);
  }
  function prop(parent, geometry, color, x, y, z) {
    if (!materials.has(color)) materials.set(color, new T.MeshLambertMaterial({ color }));
    const m = new T.Mesh(geometry, materials.get(color));
    m.castShadow = m.receiveShadow = true;
    return put(parent, m, x, y, z);
  }
  // Bend the outer vertices of a subdivided box around a smaller box.
  function box(parent, c, x, y, z, w, h, d, r = 0) {
    if (!r) {
      const m = prop(parent, cube, c, x, y, z);
      m.scale.set(w, h, d);
      return m;
    }
    const g = new T.BoxGeometry(2, 2, 2, 3, 3, 3);
    const p = g.attributes.position,
      n = new T.Vector3(),
      a = new T.Vector3();
    r = Math.min(r, w / 2, h / 2, d / 2);
    for (let i = 0; i < p.count; i++) {
      a.fromBufferAttribute(p, i);
      n.set(Math.trunc(a.x), Math.trunc(a.y), Math.trunc(a.z)).normalize();
      p.setXYZ(
        i,
        Math.sign(a.x) * (w / 2 - r) + n.x * r,
        Math.sign(a.y) * (h / 2 - r) + n.y * r,
        Math.sign(a.z) * (d / 2 - r) + n.z * r,
      );
      g.attributes.normal.setXYZ(i, n.x, n.y, n.z);
    }
    return prop(parent, g, c, x, y, z);
  }
  function ball(parent, c, x, y, z, rx, ry = rx, rz = rx) {
    const m = prop(parent, sphere, c, x, y, z);
    m.scale.set(rx, ry, rz);
    return m;
  }
  function drum(parent, c, x, y, z, top, h, base = top, sides = 16) {
    return prop(parent, new T.CylinderGeometry(top, base, h, sides), c, x, y, z);
  }
  function stem(parent, c, a, b, r, base = r) {
    const [x, y, z] = a,
      v = new T.Vector3(b[0] - x, b[1] - y, b[2] - z);
    const m = drum(parent, c, x + v.x / 2, y + v.y / 2, z + v.z / 2, r, v.length(), base, 9);
    m.quaternion.setFromUnitVectors(up, v.normalize());
    return m;
  }
  function flowerpot(parent, x, y, z, scale) {
    const p = group(parent, x, y, z);
    p.scale.setScalar(scale);
    drum(p, coral, 0, 0.12, 0, 0.16, 0.24, 0.11);
    drum(p, brick, 0, 0.23, 0, 0.18, 0.07);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4;
      const leaf = ball(
        p,
        i % 2 ? 0x6fa640 : 0x398568,
        0.09 * Math.sin(a),
        0.34,
        0.09 * Math.cos(a),
        0.068,
        0.18,
        0.07,
      );
      leaf.rotation.order = 'YXZ';
      leaf.rotation.set(0.85, a, 0);
    }
    ball(p, brass, 0, 0.49, 0, 0.076);
  }

  function cabin() {
    box(root, walnut, 0, -0.26, 0, 8.15, 0.36, 5.75, 0.07);
    box(root, oak, 0, -0.19, 0, 8.2, 0.14, 5.79, 0.025);
    for (let i = 0; i < 14; i++) {
      const z = i * 0.4 - 2.6,
        seam = (((i * 3) % 7) - 3) * 0.88;
      for (const [a, b] of [
        [-4.06, seam],
        [seam, 4.06],
      ]) {
        box(
          root,
          [0xe4a266, 0xe9ae6d, 0xefba7a, 0xe8a467][(i + (a === seam ? 1 : 0)) % 4],
          (a + b) / 2,
          -0.07,
          z,
          b - a - 0.01,
          0.14,
          0.394,
          0.016,
        );
      }
    }
    // The water behind the open window is the same ocean as outside.
    for (let i = 0; i < 10; i++) {
      const color = i < 3 ? 0x81bcb0 : i % 2 ? 0xffe2ac : 0xffe9bf;
      const y = i * 0.34 + 0.17;
      box(root, color, -3.98, y, 0, 0.16, 0.339, 5.6);
      if (i < 4 || i > 8) box(root, color, 0, y, -2.78, 8, 0.339, 0.16);
      else for (const s of [-1, 1]) box(root, color, s * 2.82, y, -2.78, 2.36, 0.339, 0.16);
    }
    for (const y of [0.11, 1.01, 3.39]) {
      const c = y === 1.01 ? pine : oak,
        h = y === 1.01 ? 0.106 : 0.22;
      box(root, c, -3.96, y, 0, 0.31, h, 5.78, 0.035);
      box(root, c, 0, y, -2.76, 8.16, h, 0.31, 0.035);
    }
    for (const [x, z] of [
      [-3.95, -2.75],
      [-3.95, 2.7],
      [3.95, -2.75],
    ]) {
      box(root, walnut, x, 1.7, z, 0.29, 3.4, 0.29, 0.037);
      box(root, pine, x, 3.45, z, 0.34, 0.16, 0.34, 0.024);
      for (const y of [0.22, 3.16]) box(root, oak, x, y, z, 0.33, 0.13, 0.33, 0.014);
    }
    for (const x of [-1.64, 1.64]) box(root, oak, x, 2.2, -2.72, 0.125, 1.84, 0.26, 0.026);
    for (const x of [-0.78, 0.78]) box(root, milk, x, 2.2, -2.75, 0.066, 1.86, 0.1);
    box(root, milk, 0, 2.7, -2.75, 3.2, 0.059, 0.1);
    box(root, pine, 0, 1.35, -2.6, 3.81, 0.13, 0.48, 0.024);
    box(root, oak, 0, 3.09, -2.62, 3.8, 0.155, 0.31, 0.028);
    stem(root, walnut, [-2, 3.24, -2.44], [2, 3.24, -2.44], 0.038);
    for (const s of [-1, 1]) {
      ball(root, brass, s * 2, 3.24, -2.44, 0.085);
      const side = group(root, 1.8 * s, 2.21, -2.66);
      side.rotation.y = -s * 0.23;
      box(side, deep, s * 0.19, 0, 0, 0.49, 1.63, 0.058);
      for (let i = 0; i < 9; i++)
        box(side, sea, s * 0.19, i * 0.162 - 0.65, 0.05, 0.42, 0.11, 0.1).rotation.x = -0.22;
      // Pleats gather at a gold cord, then fan out again below it.
      for (let i = 0; i < 5; i++) {
        const c = i % 2 ? 0x45a8ac : 0x87d1c0;
        const hem = [s * (1.27 + i * 0.17), 3.22, -2.4],
          tie = [s * (1.55 + i * 0.067), 1.87, -2.38];
        stem(root, c, hem, tie, 0.05, 0.117);
        stem(root, c, tie, [s * (1.4 + i * 0.14), 1.25, -2.32], 0.098, 0.05);
      }
      ball(root, brass, s * 1.69, 1.87, -2.38, 0.23, 0.064, 0.102);
      ball(root, sand, s * 1.56, 1.78, -2.29, 0.045, 0.102, 0.045);
    }
  }

  function bedroom() {
    const b = group(root, -2.55, 0, -0.68);
    for (const x of [-0.98, 0.98])
      for (const z of [-1.48, 1.48]) {
        const h = z < 0 ? 1.17 : 0.67;
        box(b, oak, x, h / 2, z, 0.165, h, 0.165, 0.02);
        ball(b, pine, x, h, z, 0.108);
      }
    box(b, oak, 0, 0.32, 0, 2.03, 0.26, 3, 0.048);
    box(b, pine, 0, 0.74, -1.48, 1.94, 0.77, 0.116, 0.042);
    box(b, oak, 0, 1.11, -1.48, 2.14, 0.12, 0.19, 0.055);
    box(b, milk, 0, 0.51, 0, 1.98, 0.36, 2.91, 0.15);
    box(b, coral, 0, 0.59, 0.34, 2.066, 0.35, 2.34, 0.16);
    for (const z of [-0.52, 1.15, 1.27]) box(b, sand, 0, 0.772, z, 1.83, 0.023, 0.057, 0.01);
    // Patchwork cherry-red quilt, dotted with little stars.
    for (let r = 0; r < 3; r++)
      for (let j = 0; j < 4; j++) {
        const x = j * 0.44 - 0.66,
          z = r * 0.46 - 0.16;
        if ((j + r) % 2) box(b, 0xff8055, x, 0.769, z, 0.429, 0.023, 0.445, 0.01);
        else box(b, sand, x, 0.775, z, 0.17, 0.028, 0.17, 0.013).rotation.y = pi / 4;
      }
    box(b, 0xf4dbab, 0, 0.75, -0.745, 2.06, 0.22, 0.31, 0.097);
    for (const s of [-1, 1]) {
      const p = box(b, milk, s * 0.431, 0.822, -1.13, 0.807, 0.298, 0.548, 0.144);
      p.rotation.set(0.24, 0.08 * s, 0);
    }
    box(b, pine, 0, 0.49, 1.477, 1.91, 0.305, 0.12, 0.048);
    const buoy = group(root, -2.98, 2.26, -2.57);
    ball(buoy, brass, 0, 0.68, 0, 0.051);
    for (const s of [-1, 1]) stem(buoy, oak, [0, 0.68, 0], [s * 0.354, 0.205, 0], 0.017);
    for (let i = 0; i < 8; i++) {
      const arc = new T.TorusGeometry(0.404, 0.108, 9, 6, pi / 4);
      prop(buoy, arc, i % 2 ? milk : coral, 0, 0, 0).rotation.z = ((i - 0.5) * pi) / 4;
    }
    // A painted sailing print faces the bed.
    const art = group(root, -3.86, 2.25, -0.77);
    art.rotation.y = pi / 2;
    box(art, oak, 0, 0, 0, 1.96, 1.42, 0.126, 0.035);
    box(art, sand, 0, 0, 0.069, 1.79, 1.26, 0.036);
    box(art, 0x83cdd0, 0, 0, 0.093, 1.58, 1.1, 0.027);
    box(art, sea, 0, -0.342, 0.117, 1.58, 0.42, 0.03);
    ball(art, brass, -0.398, 0.248, 0.121, 0.174, 0.174, 0.032);
    drum(art, brick, 0.114, -0.192, 0.159, 0.365, 0.143, 0.249, 6).scale.z = 0.144;
    box(art, walnut, 0.085, 0.098, 0.152, 0.024, 0.624, 0.036);
    drum(art, milk, 0.242, 0.159, 0.165, 0.018, 0.494, 0.189, 3).scale.z = 0.18;
    drum(art, sand, -0.052, 0.112, 0.16, 0.009, 0.374, 0.139, 3).scale.z = 0.18;
    // Straw beach hat on a peg by the door.
    const hat = group(root, -3.77, 2.094, 1.51);
    hat.rotation.z = -pi / 2;
    drum(hat, 0xf1ae49, 0, 0, 0, 0.57, 0.078, 0.54, 28);
    drum(hat, brass, 0, 0.127, 0, 0.23, 0.26, 0.342, 24);
    drum(hat, coral, 0, 0.089, 0, 0.322, 0.089, 0.35, 24);
  }

  function desk() {
    const d = group(root, 2.514, 0, -1.899);
    for (const x of [-0.92, 0.92])
      for (const z of [-0.42, 0.42]) box(d, oak, x, 0.456, z, 0.103, 0.912, 0.103, 0.019);
    box(d, walnut, 0, 0.777, 0, 2.056, 0.258, 1.012, 0.023);
    for (const x of [-0.5, 0.5]) {
      box(d, pine, x, 0.77, 0.506, 0.916, 0.187, 0.07, 0.027);
      ball(d, brass, x, 0.77, 0.57, 0.056);
    }
    box(d, pine, 0, 0.957, 0, 2.24, 0.138, 1.215, 0.051);
    const book = group(d, -0.28, 1.048, 0.15);
    book.rotation.y = -0.213;
    box(book, brick, 0, 0, 0, 0.78, 0.064, 0.506, 0.01);
    for (const s of [-1, 1]) {
      box(book, milk, s * 0.18, 0.05, 0, 0.344, 0.061, 0.46, 0.018).rotation.z = s * 0.085;
      for (let i = 0; i < 4; i++)
        box(book, 0xbf9b73, s * 0.18, 0.09, i * 0.078 - 0.15, 0.223, 0.006, 0.016);
    }
    drum(d, sea, -0.842, 1.183, -0.32, 0.117, 0.307, 0.084);
    for (let i = 0; i < 3; i++)
      stem(
        d,
        [coral, brass, deep][i],
        [-0.842, 1.12, -0.32],
        [-0.982 + i * 0.134, 1.508 + i * 0.06, -0.33],
        0.024,
      );
    for (let i = 0; i < 4; i++) {
      const a = (i * pi) / 2 + pi / 4;
      stem(
        d,
        walnut,
        [Math.sin(a) * 0.32, 0.026, 1.19 + Math.cos(a) * 0.32],
        [Math.sin(a) * 0.205, 0.492, 1.19 + Math.cos(a) * 0.205],
        0.043,
      );
    }
    drum(d, oak, 0, 0.493, 1.19, 0.398, 0.117);
    drum(d, sea, 0, 0.554, 1.19, 0.362, 0.118, 0.392);
    drum(d, 0x68b7aa, 0, 0.626, 1.19, 0.307, 0.047, 0.362);
    box(d, oak, 0.413, 2.286, -0.54, 1.583, 0.108, 0.49, 0.024);
    flowerpot(d, 0.892, 2.34, -0.514, 1.123);
    for (let i = 0; i < 6; i++) {
      const h = [0.42, 0.48, 0.378, 0.49, 0.42, 0.366][i],
        x = i * 0.133 - 0.273;
      const c = [brick, coral, sand, sea, deep, brass][i];
      box(d, c, x, 2.34 + h / 2, -0.521, 0.118, h, 0.284, 0.012);
      box(d, sand, x, 2.44, -0.375, 0.106, 0.024, 0.01);
    }
    const light = group(root, 3.1, 1.026, -1.86);
    drum(light, deep, 0, 0.046, 0, 0.202, 0.09, 0.233);
    drum(light, brass, 0, 0.273, 0, 0.047, 0.449);
    drum(light, 0xef913a, 0, 0.556, 0, 0.189, 0.406, 0.337);
    drum(light, brick, 0, 0.365, 0, 0.338, 0.044, 0.344);
    ball(light, brass, 0, 0.776, 0, 0.062);
    const lamp = group(light, 0, 0.54, 0);
    const shade = drum(lamp, 0xffe790, 0, 0.02, 0, 0.2, 0.38, 0.343);
    shade.material = new T.MeshBasicMaterial({ color: 0xffef9b });
    shade.castShadow = false;
    lamp.add(new T.PointLight(0xffbe56, 3.5, 3.4));
    return lamp;
  }

  function carpet() {
    const r = group(root, 0, 0, 0.587);
    [deep, sand, sea, sand, 0x72b9af].forEach((c, i) => {
      drum(r, c, 0, 0.014 + i * 0.003, 0, [1.532, 1.452, 1.393, 1.136, 1.084][i], 0.024, undefined, 48);
    });
    for (let i = 0; i < 24; i++) {
      const a = (i * pi) / 12;
      box(r, sand, 1.267 * Math.sin(a), 0.04, 1.267 * Math.cos(a), 0.104, 0.012, 0.104).rotation.y =
        a + pi / 4;
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4;
      const petal = ball(
        r,
        0x94ccaf,
        0.522 * Math.sin(a),
        0.039,
        0.522 * Math.cos(a),
        0.143,
        0.014,
        0.407,
      );
      petal.rotation.y = a;
    }
    drum(r, sand, 0, 0.051, 0, 0.289, 0.018);
    drum(r, brass, 0, 0.064, 0, 0.185, 0.015);
  }

  function monstera() {
    const p = group(root, -3.16, 0, 2.08);
    drum(p, oak, 0, 0.043, 0, 0.458, 0.084);
    drum(p, sea, 0, 0.343, 0, 0.426, 0.57, 0.281);
    drum(p, milk, 0, 0.466, 0, 0.408, 0.104, 0.384);
    drum(p, deep, 0, 0.615, 0, 0.454, 0.116);
    drum(p, walnut, 0, 0.68, 0, 0.402, 0.026);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.42,
        h = 0.99 + i * 0.096,
        r = 0.519 - i * 0.028;
      const tip = [Math.sin(a) * r, h, Math.cos(a) * r];
      stem(p, 0x398155, [0, 0.659, 0], tip, 0.025);
      const leaf = group(p, ...tip);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.set(0.5 + i * 0.069, a, 0);
      const c = [0x3c9462, 0x70b050, 0x317451][i % 3];
      ball(leaf, c, 0, 0.164, 0, 0.084, 0.351, 0.067);
      for (const s of [-1, 1])
        for (let j = 0; j < 3; j++) {
          ball(leaf, c, s * (0.124 - 0.02 * j), j * 0.119, 0, 0.091, 0.181, 0.042).rotation.z =
            -s * (0.94 - j * 0.18);
        }
      stem(leaf, 0xa7c866, [0, -0.093, 0.067], [0, 0.386, 0.046], 0.009, 0.019);
    }
    return p;
  }
  function gramophone() {
    const g = group(root, 3.18, 0, 1.82);
    for (const x of [-0.45, 0.45])
      for (const z of [-0.35, 0.35]) box(g, walnut, x, 0.14, z, 0.127, 0.28, 0.122, 0.031);
    box(g, walnut, 0, 0.451, 0, 1.16, 0.663, 0.933, 0.043);
    box(g, oak, 0, 0.446, 0.478, 0.987, 0.492, 0.071, 0.029);
    for (let i = 0; i < 5; i++) box(g, walnut, 0, 0.274 + i * 0.085, 0.521, 0.784, 0.037, 0.033);
    box(g, pine, 0, 0.79, 0, 1.247, 0.118, 1.01, 0.035);
    drum(g, ink, -0.096, 0.874, 0.059, 0.377, 0.053);
    drum(g, coral, -0.096, 0.91, 0.059, 0.137, 0.029);
    drum(g, brass, -0.096, 0.946, 0.059, 0.036, 0.066);
    stem(g, brass, [0.377, 0.93, -0.21], [0.127, 0.945, 0.195], 0.029);
    stem(g, brass, [0.396, 0.882, -0.313], [0.396, 1.265, -0.313], 0.063);
    const horn = group(g, 0.396, 1.263, -0.313);
    horn.quaternion.setFromUnitVectors(up, new T.Vector3(-0.469, 0.761, 0.552).normalize());
    drum(horn, 0xd07624, 0, 0.16, 0, 0.133, 0.36, 0.053);
    drum(horn, brass, 0, 0.477, 0, 0.426, 0.301, 0.133, 12);
    drum(horn, 0xffce58, 0, 0.644, 0, 0.445, 0.06, 0.446, 12);
    drum(horn, oak, 0, 0.678, 0, 0.386, 0.012, undefined, 12);
    drum(horn, walnut, 0, 0.686, 0, 0.22, 0.012, undefined, 12);
    return g;
  }
  function aquarium() {
    const a = group(root, 0, 0, -2.13);
    box(a, oak, 0, 0.248, 0, 1.86, 0.474, 0.771, 0.062);
    for (const x of [-0.436, 0.436]) {
      box(a, pine, x, 0.253, 0.398, 0.819, 0.318, 0.062, 0.025);
      ball(a, brass, x, 0.259, 0.448, 0.059);
    }
    box(a, deep, 0, 0.475, 0, 1.99, 0.121, 0.833, 0.035);
    box(a, 0x2cabbc, 0, 0.884, -0.034, 1.826, 0.758, 0.61, 0.044);
    box(a, 0x88e1dc, 0, 1.179, -0.021, 1.837, 0.093, 0.63, 0.022);
    box(a, deep, 0, 1.263, 0, 1.948, 0.083, 0.826, 0.02);
    for (const x of [-0.923, 0.923]) box(a, deep, x, 0.89, 0.35, 0.056, 0.768, 0.056);
    for (let i = 0; i < 9; i++)
      ball(a, i % 2 ? brass : sand, i * 0.195 - 0.773, 0.565, 0.317, 0.134, 0.091, 0.085);
    for (const s of [-1, 1])
      for (let i = -1; i <= 1; i++)
        ball(
          a,
          0x76b23f,
          0.702 * s + i * 0.077,
          0.736,
          0.344,
          0.048,
          0.228 - i * i * 0.087,
          0.036,
        ).rotation.z = -i * 0.417;
    for (const s of [-1, 1]) {
      const f = group(a, 0.282 * s, 0.902 + s * 0.079, 0.331);
      f.rotation.y = s === 1 ? pi : 0;
      const c = s === 1 ? coral : 0xff9a24;
      ball(f, c, 0, 0, 0, 0.167, 0.109, 0.076);
      drum(f, c, -0.177, 0, 0, 0.014, 0.164, 0.115, 5).rotation.z = -pi / 2;
      ball(f, milk, 0.061, 0.015, -0.066 * s, 0.037);
      ball(f, ink, 0.076, 0.015, -0.091 * s, 0.018);
    }
    for (let i = 0; i < 3; i++)
      ball(a, milk, 0.046 * Math.cos(i * pi), 1.013 + i * 0.071, 0.352, 0.021 + i * 0.006);
    return a;
  }
  cabin();
  carpet();
  bedroom();
  const lamp = desk();
  const decor = [monstera(), gramophone(), aquarium()];
  return { root, lamp, decor };
}
