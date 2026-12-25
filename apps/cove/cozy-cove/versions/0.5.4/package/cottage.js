import * as T from './three.js';

const wood = 0x793e2c,
  oak = 0xb76632,
  honey = 0xe39448,
  cream = 0xffe7b5;
const teal = 0x1a9994,
  deep = 0x155566,
  mint = 0x55c7b0,
  brass = 0xffb332;
const clay = [0xdc5332, 0xe46238, 0xcf472a, 0xe8653d, 0xe95b31, 0xe85532];

// Faces are unindexed so the tile rims and beams catch the sun independently.
function surface(points) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function prism(contour, depth) {
  const faces = [],
    h = depth / 2;
  const front = contour.map(([x, y]) => [x, y, h]);
  const back = contour.map(([x, y]) => [x, y, -h]);
  for (let i = 0; i < contour.length; i++) {
    const j = (i + 1) % contour.length;
    faces.push(...back[i], ...back[j], ...front[i], ...front[i], ...back[j], ...front[j]);
    if (i > 0 && j > 0) {
      faces.push(...front[0], ...front[i], ...front[j], ...back[0], ...back[j], ...back[i]);
    }
  }
  return surface(faces);
}

// The curved nose of each pantile overlaps the row below it.
function pantile(width, step) {
  const faces = [],
    scale = width / 0.28;
  const profile = [-1, -0.76, 0, 0.76, 1];
  const rim = (top, tip) =>
    profile.map((t) => [
      t * width * 0.5,
      (top * 0.045 + tip * 0.065 + (1 - t * t) * 0.024) * scale,
      tip ? step + (0.032 - t * t * 0.052) * scale : -0.062 * scale,
    ]);
  const a = rim(1, 1),
    b = rim(1, 0),
    c = rim(0, 0),
    d = rim(0, 1);
  const quad = (p, q, r, s) => faces.push(...p, ...q, ...r, ...p, ...r, ...s);
  for (let i = 0; i < profile.length - 1; i++) {
    const j = i + 1;
    quad(a[i], a[j], b[j], b[i]);
    quad(d[i], d[j], a[j], a[i]);
    quad(b[i], b[j], c[j], c[i]);
    quad(c[i], c[j], d[j], d[i]);
  }
  quad(c[0], d[0], a[0], b[0]);
  quad(d[4], c[4], b[4], a[4]);
  return surface(faces);
}

export function cottage() {
  const home = new T.Group();
  const materials = new Map();
  const cube = new T.BoxGeometry(),
    bud = new T.IcosahedronGeometry(1, 0);
  const disc = new T.CylinderGeometry(1, 1, 1, 16);

  function group(parent, x, y, z) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(g, geometry, color, x, y, z, w = 1, h = 1, d = 1) {
    if (!materials.has(color))
      materials.set(color, new T.MeshLambertMaterial({ color, flatShading: true }));
    const item = new T.Mesh(geometry, materials.get(color));
    item.position.set(x, y, z);
    item.scale.set(w, h, d);
    g.add(item);
    return item;
  }
  const box = (g, color, ...size) => mesh(g, cube, color, ...size);
  const bead = (g, color, ...size) => mesh(g, bud, color, ...size);
  function round(g, color, x, y, z, r, thickness) {
    mesh(g, disc, color, x, y, z, r, thickness, r).rotation.x = Math.PI / 2;
  }

  function roof(g, width, run, rise, cols, rows) {
    const length = Math.hypot(run, rise),
      pitch = Math.atan2(rise, run);
    const step = length / rows,
      span = width / cols;
    const k = span / 0.28;
    const tile = pantile(span * 0.995, step);
    for (const side of [-1, 1]) {
      const slope = group(g, 0, 0, 0);
      slope.rotation.set(pitch, side < 0 ? Math.PI : 0, 0, 'YXZ');
      box(slope, wood, 0, -0.047 * k, length / 2, width, 0.102 * k, length);
      box(slope, oak, 0, -0.031 * k, length, width + 0.014, 0.136 * k, 0.065 * k);
      for (let col = 0; col < cols; col++) {
        const x = (col - (cols - 1) / 2) * span;
        for (let row = 0; row < rows; row++) {
          const n = col * 11 + row * 31 + col * row * 5;
          mesh(slope, tile, clay[(n + (n % 7)) % clay.length], x, 0, row * step);
        }
        if (col % 2 === 0) {
          box(slope, wood, x, -0.116 * k, length - 0.17 * k, 0.1 * k, 0.1 * k, 0.32 * k);
        }
      }
      for (const edge of [-1, 1]) {
        const x = (edge * width) / 2;
        box(slope, wood, x, -0.021 * k, length / 2, 0.068 * k, 0.18 * k, length + 0.035);
        box(slope, honey, x, 0.055 * k, length / 2, 0.084 * k, 0.052 * k, length + 0.045);
      }
    }
    const cap = new T.CylinderGeometry(0.111 * k, 0.13 * k, span + 0.02, 10);
    for (let i = 0; i < cols; i++) {
      mesh(g, cap, clay[(i * 5) % 6], (i - (cols - 1) / 2) * span, 0.016 * k, 0).rotation.z = Math.PI / 2;
    }
  }

  function porthole(g, y, z, radius, rim) {
    round(g, wood, 0, y, z, radius, 0.065);
    round(g, rim, 0, y, z + 0.032, radius * 0.9, 0.034);
    round(g, 0xffcf52, 0, y, z + 0.05, radius * 0.7, 0.015);
    const bar = radius * 0.16;
    box(g, wood, 0, y, z + 0.062, bar, radius * 1.46, 0.016);
    box(g, wood, 0, y, z + 0.063, radius * 1.46, bar, 0.016);
  }

  function windowBox(parent, x) {
    const w = group(parent, x, 1.073, 0);
    box(w, wood, 0, 0, 0.03, 0.625, 0.79, 0.097);
    box(w, 0xffbe48, 0, 0, 0.082, 0.53, 0.676, 0.025);
    box(w, 0xffe082, 0, 0.165, 0.096, 0.53, 0.328, 0.008);
    box(w, oak, 0, 0, 0.111, 0.045, 0.7, 0.035);
    box(w, oak, 0, 0.008, 0.113, 0.55, 0.044, 0.036);
    box(w, honey, 0, 0.4, 0.076, 0.725, 0.075, 0.144);
    for (const s of [-1, 1]) {
      const shutter = group(w, s * 0.412, 0, 0.061);
      shutter.rotation.y = s * 0.18;
      box(shutter, deep, 0, 0, 0, 0.177, 0.71, 0.05);
      for (let i = 0; i < 6; i++) {
        box(shutter, teal, 0, i * 0.11 - 0.274, 0.032, 0.165, 0.097, 0.036).rotation.x = -0.21;
      }
      for (const y of [-0.309, 0.309]) box(shutter, mint, 0, y, 0.062, 0.185, 0.067, 0.036);
    }
    box(w, oak, 0, -0.48, 0.121, 0.76, 0.158, 0.23);
    box(w, honey, 0, -0.41, 0.125, 0.825, 0.051, 0.27);
    for (const s of [-1, 1]) box(w, wood, s * 0.288, -0.486, 0.242, 0.048, 0.148, 0.035);
    for (let i = 0; i < 7; i++) {
      const x = i * 0.114 - 0.34,
        y = -0.315 + Math.cos(2.4 * i) * 0.029;
      bead(w, i % 2 ? 0x84b439 : 0x558c37, x, y - 0.045, 0.177, 0.131, 0.098, 0.122);
      bead(w, [0xf74b4b, 0xffeea5, 0xf88777][i % 3], x, y + 0.024, 0.201, 0.072, 0.075, 0.066);
      bead(w, 0xffc233, x, y + 0.045, 0.26, 0.031, 0.031, 0.027);
    }
  }

  // Front entry and two tiers of sun-worn stone.
  const front = group(home, 0, 0, 1.275);
  box(home, cream, 0, 0.936, 0, 3.5, 1.772, 2.55);
  const end = mesh(
    home,
    prism(
      [
        [-1.275, 0],
        [1.275, 0],
        [0, 1],
      ],
      3.5,
    ),
    cream,
    0,
    1.818,
    0,
  );
  end.rotation.y = Math.PI / 2;
  box(home, 0x9e7056, 0, 0.096, 0, 3.54, 0.205, 2.61);
  for (const side of [-1, 1]) {
    box(home, wood, 0, 1.78, side * 1.278, 3.56, 0.12, 0.105);
    for (const z of [-1.243, 1.243]) {
      box(home, oak, side * 1.714, 1.001, z, 0.13, 1.66, 0.13);
      for (let i = 0; i < 3; i++) {
        box(
          home,
          i === 1 ? 0xb58263 : 0xd09c74,
          side * 1.692,
          0.115 + i * 0.189,
          z,
          0.27 - 0.072 * (i % 2),
          0.173,
          0.213,
        );
      }
    }
    windowBox(front, side * 1.085);
  }
  box(front, 0xbb8162, 0, 0.055, 0.372, 1.13, 0.11, 0.366);
  box(front, 0xefbd82, 0, 0.102, 0.372, 1.16, 0.042, 0.385);
  box(front, 0xd39a74, 0, 0.101, 0.154, 1, 0.2, 0.317);
  box(front, 0xffcb8a, 0, 0.2, 0.16, 1.04, 0.048, 0.351);
  for (const [r, z, color] of [
    [0.436, 0.045, wood],
    [0.379, 0.077, honey],
    [0.34, 0.091, deep],
    [0.319, 0.104, teal],
  ]) {
    const arch = [
      [-r, 0.221],
      [r, 0.221],
    ];
    for (let i = 0; i <= 12; i++) {
      const angle = (Math.PI * i) / 12;
      arch.push([Math.cos(angle) * r, 1.14 + Math.sin(angle) * r]);
    }
    mesh(front, prism(arch, 0.089), color, 0, 0, z);
  }
  for (let i = -2; i <= 2; i++) box(front, deep, i * 0.118, 0.589, 0.15, 0.012, 0.69, 0.009);
  box(front, mint, 0, 0.92, 0.159, 0.608, 0.049, 0.026);
  box(front, mint, 0, 0.299, 0.159, 0.608, 0.051, 0.026);
  porthole(front, 1.17, 0.161, 0.169, brass);
  round(front, wood, 0.22, 0.745, 0.176, 0.058, 0.04);
  bead(front, brass, 0.22, 0.745, 0.223, 0.054, 0.058, 0.051);
  const lamp = group(front, -0.517, 1.262, 0.157);
  box(lamp, wood, 0, 0.125, -0.054, 0.043, 0.05, 0.24);
  box(lamp, 0xffd56d, 0, 0, 0.038, 0.112, 0.174, 0.119);
  for (const y of [-0.09, 0.09]) box(lamp, wood, 0, y, 0.04, 0.148, 0.038, 0.161);

  const right = group(home, 1.75, 0, 0);
  right.rotation.y = Math.PI / 2;
  windowBox(right, 0.436);
  porthole(right, 2.043, 0.035, 0.214, teal);
  box(right, oak, 0, 1.707, 0.023, 2.506, 0.083, 0.074);
  const buoy = group(right, -0.635, 1.054, 0.105);
  mesh(buoy, new T.TorusGeometry(0.258, 0.083, 6, 24), 0xef4b34, 0, 0, 0);
  const stripe = new T.TorusGeometry(0.258, 0.088, 6, 4, Math.PI / 6);
  for (let i = 0; i < 4; i++) {
    mesh(buoy, stripe, 0xfff4d2, 0, 0, 0).rotation.z = Math.PI * (i / 2 + 1 / 6);
  }

  roof(group(home, 0, 2.96, 0), 3.91, 1.495, 1.142, 14, 6);
  const dormer = group(home, 0, 2.061, 1.144);
  box(dormer, cream, 0, 0.222, -0.4, 0.818, 0.455, 0.8);
  mesh(
    dormer,
    prism(
      [
        [-0.409, 0],
        [0.409, 0],
        [0, 0.387],
      ],
      0.8,
    ),
    cream,
    0,
    0.448,
    -0.4,
  );
  const dormerRoof = group(dormer, 0, 0.931, -0.384);
  dormerRoof.rotation.y = Math.PI / 2;
  roof(dormerRoof, 1.019, 0.552, 0.478, 5, 3);
  porthole(dormer, 0.424, 0.029, 0.216, teal);
  box(dormer, honey, 0, 0.178, 0.047, 0.655, 0.055, 0.136);

  const stack = group(home, -1.15, 0, -0.32);
  box(stack, 0xe2ad7f, 0, 2.954, 0, 0.431, 0.866, 0.41);
  box(stack, wood, 0, 3.371, 0, 0.502, 0.084, 0.471);
  box(stack, 0xb64b33, 0, 3.454, 0, 0.57, 0.13, 0.539);
  box(stack, 0x522f2c, 0, 3.519, 0, 0.348, 0.01, 0.316);
  for (let i = 0; i < 4; i++) {
    const offset = Math.sin(i * 3 + 1) * 0.146;
    box(stack, 0xb77254, offset, 3.263 - i * 0.156, 0.201, 0.151, 0.079, 0.039);
    box(stack, 0xc88258, 0.217, 3.199 - i * 0.157, -offset, 0.032, 0.077, 0.119);
  }

  // A tiny gull has claimed the warmest spot on the ridge.
  const gull = group(home, 1.138, 3.14, 0.024);
  gull.rotation.y = -0.711;
  const down = new T.IcosahedronGeometry(1, 1);
  for (const side of [-1, 1]) {
    box(gull, brass, side * 0.056, 0, 0, 0.026, 0.144, 0.042);
    bead(gull, 0x474765, side * 0.095, 0.101, -0.164, 0.041, 0.044, 0.077);
    mesh(gull, down, 0xa0b9ca, side * 0.087, 0.103, -0.023, 0.072, 0.082, 0.169);
    bead(gull, 0x333644, side * 0.06, 0.244, 0.188, 0.024, 0.024, 0.024);
  }
  mesh(gull, down, 0xfffbec, 0, 0.105, 0, 0.132, 0.129, 0.218);
  mesh(gull, down, 0xfffbec, 0, 0.226, 0.105, 0.109, 0.106, 0.106);
  bead(gull, brass, 0, 0.214, 0.228, 0.044, 0.036, 0.094);
  return home;
}
