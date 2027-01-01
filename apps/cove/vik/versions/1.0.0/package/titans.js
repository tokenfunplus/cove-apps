import * as T from './three.js';
import { clay, group, shadow, v } from './sculpt.js';
const { sin, cos, PI, min, max, hypot, abs } = Math;
const sides = [-1, 1],
  sea = 0x206479,
  foam = 0xe4efe1,
  deep = 0x13213a,
  cyan = 0x53ffec,
  amber = 0xffcd6c;
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function cloudWhale(root) {
  const torso = group(root),
    b = clay(torso),
    p = clay(torso, true),
    fins = [],
    fish = [];
  const rnd = random(178);
  // Humpback profile with a wide, nearly level crown and tapering peduncle.
  const profile = [
    [0, -0.28, -16, 0],
    [0, -0.03, -15.5, 1.97, 0.91],
    [0, 0.16, -14, 3.41, 1.53],
    [0, 0.25, -11, 4.45, 2.48],
    [0, 0.26, -7, 5.22, 3.54],
    [0, 0.27, -3, 5.37, 3.93],
    [0, 0.12, 0, 5.1, 3.91],
    [0, -0.04, 5, 4.51, 3.55],
    [0, 0.14, 9, 3.19, 2.54],
    [0, 0.47, 13, 2.15, 1.96],
    [0, 0.39, 17, 1.27, 1.34],
    [0, 0.5, 20, 0.9, 0.8],
  ];
  b.tube(profile, deep, foam, 40, 5, {
    color: (t, y, x) =>
      y < -0.42 + 0.058 * sin(t * 29 + x * 4)
        ? foam
        : y < -0.24
          ? sea
          : y < 0.03
            ? 0x287288
            : y < 0.45
              ? 0x24506a
              : 0x223959,
    ridges: 0.012,
  });
  for (const s of sides) {
    b.tube(
      [
        [0, -0.18, -16.05, 0.13],
        [s * 2.1, -0.26, -15.61, 0.19],
        [s * 3.67, -0.32, -13.69, 0.22],
        [s * 4.6, -0.53, -10.53, 0.16],
        [s * 5.12, -0.44, -7.3, 0.056],
      ],
      deep,
      deep,
      10,
      6,
    );
    for (let k = 0; k < 12; k++) {
      const a = k * 0.101 * s;
      const path = profile
        .slice(1, 9)
        .map(([x, y, z, rx, ry]) => [sin(a) * rx * 0.988, y - ry * cos(a) * 1.012, z, 0.046]);
      b.tube(path, 0x749a9c, 0x38747d, 5, 4);
    }
    b.oval(s * 5.13, 0.14, -8.11, 0.29, 0.42, 0.79, deep, 17);
    b.oval(s * 5.29, 0.19, -8.23, 0.188, 0.24, 0.36, amber, 17);
    b.oval(s * 5.405, 0.21, -8.26, 0.13, 0.17, 0.22, deep, 17);
    p.oval(s * 5.52, 0.27, -8.34, 0.035, 0.069, 0.056, foam);
    b.tube(
      [
        [s * 4.76, 0.1, -10.3, 0.036],
        [s * 5.28, 0.66, -7.97, 0.12],
        [s * 5.33, 0.88, -6.87, 0.08],
        [s * 5.4, 0.54, -4.15, 0.025],
      ],
      0x62b9c2,
    );
    for (let i = 1; i < 10; i++) {
      const [x, y, z, rx, ry] = profile[i],
        [, y1, z1, w, h] = profile[i + 1];
      for (let k = 0; k < 19; k++) {
        const t = rnd(),
          ang = rnd() * 0.96;
        const j = sin(ang),
          pz = z + (z1 - z) * t;
        const px = s * cos(ang) * ((1 - t) * rx + t * w) * 1.015,
          py = y + t * (y1 - y) + j * ((1 - t) * ry + t * h);
        const r = 0.033 + rnd() * 0.088;
        if (k < 5 || i > 7) p.oval(px, py, pz, r, r, r * 2.11, k % 3 === 0 ? amber : cyan, 6);
        else b.oval(px, py, pz, r, r * 0.85, r * 1.6, 0x488aa3, 6);
      }
    }
    // Long tapered pectoral fins, with the leading-edge tubercles of a baleen whale.
    const fin = group(torso, s * 4.38, -1.12, -5.16),
      f = clay(fin);
    const rows = [
      [0, 0, -0.8, 0.2, 0.12],
      [s * 1.86, -0.87, 1.31, 2.63, 0.59],
      [s * 4.07, -1.19, 3.19, 2.71, 0.56],
      [s * 7.9, -0.27, 5.7, 2.35, 0.57],
      [s * 10.6, 0.61, 9.7, 1.39, 0.32],
      [s * 12.01, 1.86, 14.58, 0],
    ];
    f.tube(rows, sea, foam, 20, 5, {
      color: (t, c) => (t > 0.82 || c < -0.36 ? foam : c < 0.14 ? 0x64c8c8 : sea),
    });
    for (let i = 0; i < 9; i++) {
      const a = i / 9;
      f.oval(s * (2.53 + a * 7.5), -1.18 + a * a * 1.19, 1.46 + a * 6.47, 0.39, 0.28, 0.63, 0x80baba);
    }
    const lights = clay(fin, true);
    for (let j = 0; j < 11; j++) {
      const u = j / 11;
      lights.oval(
        s * (4.12 + 6.17 * u),
        -0.68 + 1.6 * u * u,
        3.22 + 5.94 * u + 0.22 * sin(j * 3),
        0.12,
        0.095,
        0.27,
        j % 4 ? cyan : amber,
        6,
      );
    }
    lights.end();
    f.end();
    fins.push(fin);
  }
  for (let i = 0; i < 29; i++) {
    const a = ((i % 11) / 11) * 2 * PI,
      x = sin(a) * (1 + i * 0.086),
      z = -14.56 + cos(a) * 1.16 + (i % 3) * 0.42;
    b.oval(x, 1.43 + 0.48 * (z + 14) - 0.097 * x * x, z, 0.19, 0.18, 0.23, sea);
  }
  b.tube(
    [
      [0, 3.01, 6.14, 0.049],
      [0, 3.46, 8, 0.39],
      [0, 4.23, 10.14, 0.29],
      [0, 4.38, 11.35, 0.018],
    ],
    sea,
  );
  b.end();
  p.end();
  const tail = group(torso, 0, 0.41, 18.25),
    q = clay(tail);
  for (const s of sides)
    q.tube(
      [
        [s * 0.19, 0, -0.05, 0.71, 0.58],
        [s * 3.25, 0.29, 2.2, 3.67, 0.68],
        [s * 5.65, 0.48, 3.43, 4.23, 0.53],
        [s * 8.22, 0.61, 4.74, 3.12, 0.36],
        [s * 10.57, 1.26, 6.57, 1.1, 0.15],
        [s * 11.72, 1.83, 7.68, 0],
      ],
      sea,
      foam,
      18,
      5,
    );
  for (const s of sides)
    for (let i = 0; i < 17; i++) {
      const u = i / 17,
        x = s * (2.55 + 7.55 * u),
        z = 1.91 + 4.36 * u;
      q.tube(
        [
          [x, 0.42 + u * 0.62, z, 0.087],
          [x + s * 0.46, 0.7 + u * 0.61, z + 1.11, 0.12],
          [x + s * 0.81, 0.66 + u * 0.51, z + 2.16, 0],
        ],
        0x74cfc8,
        foam,
        6,
        2,
      );
    }
  q.end();
  for (let k = 0; k < 16; k++) {
    const g = group(root),
      f = clay(g);
    f.tube(
      [
        [0, 0, -1.1, 0],
        [0, 0.024, -0.4, 0.16, 0.27],
        [0, 0, 0, 0.19, 0.24],
        [0, 0, 0.75, 0.064, 0.1],
        [0, 0, 1.23, 0.03, 0.41],
      ],
      k % 4 ? 0x3ca7c8 : amber,
      foam,
      8,
      2,
    );
    for (const s of sides) f.tri([0, 0, -0.3], [s * 0.83, 0.16, 0.68], [0, 0.09, 0.3], foam);
    f.end();
    fish.push(g);
  }
  return (a, t) => {
    const breath = sin(t * 0.82);
    torso.rotation.set(a.pitch || 0, 0.026 * sin(t * 0.74), a.roll || 0);
    torso.scale.y = 1 + 0.016 * breath;
    tail.rotation.x = 0.31 * sin(t * 0.82 - 1.5) - 0.077 * sin(t * 1.64);
    tail.rotation.y = 0.105 * sin(t * 0.76 - 1.1);
    tail.rotation.z = 0.15 * cos(t * 0.72);
    fins.forEach((g, i) => {
      const phase = t * 0.82 + 0.84 + 0.42 * i;
      g.rotation.z = sides[i] * (0.23 * sin(phase) + 0.085 * cos(phase * 2));
      g.rotation.x = 0.12 * sin(phase - 0.89);
      g.rotation.y = sides[i] * 0.11 * cos(phase);
    });
    fish.forEach((g, i) => {
      const phase = i * 6.64 + t * 0.6;
      g.position.set(
        sides[i % 2] * (7 + i * 0.87 + 1.6 * sin(phase)),
        1.89 + 2.36 * cos(phase),
        sin(3.28 * i) * 13 + sin(phase) * 3,
      );
      g.rotation.x = sin(phase) * 0.28;
      g.rotation.y = 0.16 * sin(i + t * 3.5);
    });
  };
}
export function ancient(root) {
  const body = group(root),
    b = clay(body),
    light = clay(body, true);
  const rnd = random(95),
    limbs = [],
    bark = 0x423632,
    moss = 0x687840,
    stone = 0x565756,
    rock = 0x363338;
  // Layer small fractured edges and patches of alpine sedge over the
  // exposed seams; preserve the larger weathering pattern across LODs.
  const chips = random(3271);
  function weather(mesh, a, b, x, z, green) {
    const nx = (a[0] + b[0]) / 2 - x,
      nz = (a[2] + b[2]) / 2 - z;
    const r = max(0.1, hypot(nx, nz)),
      u = nx / r,
      v = nz / r;
    const split = 0.33 + chips() * 0.35;
    const center = a.map((n, i) => n * (1 - split) + b[i] * split);
    for (let j = 0; j < 3; j++) {
      const size = 0.09 + chips() * 0.17;
      const cx = center[0] + v * (j - 1) * 0.19 + u * 0.04,
        cy = center[1] + chips() * 0.096,
        cz = center[2] - u * (j - 1) * 0.19 + v * 0.04;
      const top = [cx + u * size * 0.18, cy + size * 0.58, cz + v * size * 0.18],
        edge = [cx + u * size, cy - size * 0.24, cz + v * size];
      const left = [cx - v * size, cy, cz + u * size],
        right = [cx + v * size, cy, cz - u * size];
      const tint = green ? (chips() < 0.55 ? 0x889440 : 0x6b8737) : 0x74736a;
      mesh.tri(left, top, edge, tint);
      mesh.tri(edge, top, right, tint, 0.78);
      mesh.tri(left, edge, [cx, cy - size * 1.76, cz], rock);
      mesh.tri(right, edge, [cx, cy - size * 1.76, cz], stone);
      if (!green) continue;
      for (let i = 0; i < 4; i++) {
        const tilt = (chips() - 0.5) * 0.42,
          dy = 0.12 + 0.39 * chips();
        mesh.tri(
          [cx, cy, cz],
          [cx + 0.083 * v, cy, cz - 0.083 * u],
          [cx + tilt * u + 0.23 * v, cy + dy, cz + tilt * v - 0.16 * u],
          i === 1 ? 0xadb949 : 0x789541,
          0.71 + 0.52 * chips(),
        );
      }
    }
  }
  function slab(mesh, x, y, z, w, h, d, green = false) {
    const count = 8;
    const rows = [
      [0.12, -1],
      [0.83, -0.87],
      [1, 0.09],
      [0.86, 0.8],
      [0.37, 1],
    ];
    let prev;
    const offset = rnd();
    for (const [r, t] of rows) {
      let ring = [];
      for (let j = 0; j < count; j++) {
        const a = (j * 2 * PI) / count + offset;
        ring.push([
          x + w * r * (1 + rnd() * 0.28) * cos(a),
          y + h * (t + rnd() * 0.18),
          z + d * r * (1 + rnd() * 0.29) * sin(a),
        ]);
      }
      if (prev)
        for (let j = 0; j < count; j++) {
          const k = (j + 1) % count,
            c = t > 0.75 && green ? (j % 3 ? moss : 0x94a556) : rnd() < 0.21 ? rock : stone;
          mesh.tri(prev[j], ring[j], prev[k], c, 0.83 + 0.26 * rnd());
          mesh.tri(prev[k], ring[j], ring[k], c, 0.73 + 0.41 * rnd());
          if (t === 0.8 || (t === 0.09 && chips() > 0.58))
            weather(mesh, ring[j], ring[k], x, z, green && t === 0.8);
        }
      prev = ring;
    }
  }
  const trailing = group(body, 0, 9, 0),
    vines = clay(trailing);
  function tendril(x, y, z, h) {
    const d = rnd() - 0.5;
    y -= 9;
    vines.tube(
      [
        [x, y, z, 0.109],
        [x + d * 0.26, y - h * 0.41, z + 0.09, 0.067],
        [x + d * 0.17, y - h * 0.67, z - 0.04, 0.032],
        [x + d, y - h, z - 0.2, 0],
      ],
      rnd() > 0.5 ? 0x526133 : 0x8c984a,
      bark,
      5,
      2,
    );
  }
  function fir(x, y, z, h) {
    b.tube(
      [
        [x, y - 0.53, z, 0.17],
        [x, y + h, z, 0.013],
      ],
      bark,
    );
    for (let j = 0; j < 9; j++) {
      const py = y + h * (0.19 + 0.09 * j),
        r = (1 - j * 0.091) * h * 0.25;
      for (let k = 0; k < 9; k++) {
        const a = 2.39 * j + k * 0.698,
          rad = r * (0.7 + rnd() * 0.5);
        b.tri(
          [x, py + h * 0.36, z],
          [x + sin(a) * rad, py, z + cos(a) * rad],
          [x + sin(a + 0.79) * rad, py + rnd() * 0.24, z + cos(a + 0.79) * rad],
          j % 2 ? 0x365d3c : 0x294f40,
          0.72 + 0.51 * rnd(),
        );
      }
    }
  }
  // A moving tor. A broad shelf of stone bears a whole stand of spruce.
  slab(b, 0, 6.72, 0.42, 3.61, 4.33, 3.16, true);
  for (let i = 0; i < 57; i++) {
    const a = rnd() * 2 * PI;
    const y = 4.25 + rnd() * 6.61,
      f = 0.71 + 0.24 * sin((y - 4) * 0.5);
    const x = sin(a) * 3.94 * f,
      z = cos(a) * 3.1 * f;
    slab(b, x, y, z, 0.92 + rnd() * 0.62, 0.83 + rnd(), 1.08, true);
    if (i % 2 === 0)
      for (let j = 0; j < 6; j++)
        tendril(x + sin(a) * 1.19 + rnd(), y + 0.58, z + cos(a) * 0.92, 1 + 2.9 * rnd());
  }
  slab(b, 0, 10.46, 0, 4.27, 1.27, 3.41, true);
  b.oval(0, 11.57, 0, 3.53, 0.47, 3.05, moss, 19);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    fir(sin(a) * (2.4 + 0.97 * rnd()), 11.27, cos(a) * 2.57, 1.9 + rnd() * 4.34);
  }
  // Broad, forward-projecting brow and deep sockets. Lichen softens
  // the breaks in the basalt and trails down past the jaw.
  slab(b, 0, 8.26, -3.01, 2.12, 2.12, 1.92, true);
  slab(b, 0, 7.61, -4.18, 1.16, 1.56, 1.04);
  for (const s of sides) {
    slab(b, s * 1.12, 7.72, -4.07, 0.98, 0.93, 0.92);
    b.oval(s * 0.91, 8.65, -4.78, 0.95, 0.57, 0.49, 0x161e25, 12);
    light.oval(s * 0.97, 8.52, -5.21, 0.44, 0.097, 0.15, 0xffd98c, 11);
    b.tube(
      [
        [s * 0.06, 8.78, -5.26, 0.36],
        [s * 0.87, 9.21, -5.19, 0.59],
        [s * 1.69, 9.49, -4.42, 0.68],
        [s * 2.41, 9.36, -3.26, 0.31],
      ],
      stone,
      bark,
      7,
      2,
    );
    // Twisted lateral roots give the brow a broken, asymmetric contour.
    for (let j = 0; j < 3; j++) {
      const u = 0.58 * j;
      b.tube(
        [
          [s * 0.51, 9.08, -4.85, 0.26],
          [s * 1.74, 9.53 + u * 0.32, -4.55, 0.31],
          [s * (2.74 + 0.24 * u), 10.25 + u, -3.79, 0.23],
          [s * (3.25 + 0.51 * u), 10.43 + u, -3.11, 0.13],
          [s * (3.92 + 0.49 * u), 10.97 + u * 1.41, -2.97, 0],
        ],
        bark,
        0x71533c,
        9,
        3,
        { ridges: 0.14 },
      );
    }
    for (let j = 0; j < 17; j++) {
      const t = j / 17;
      weather(
        b,
        [s * (0.21 + 1.4 * t), 9.13 + 0.68 * t, -5.52 + 0.34 * t],
        [s * (0.49 + 1.3 * t), 9.27 + 0.59 * t, -5.43 + 0.44 * t],
        0,
        -4,
        true,
      );
    }
    for (let i = 0; i < 21; i++) {
      const u = i / 21;
      tendril(s * u * 1.8, 7.88 - 0.42 * u, -5.13 + u * 0.41, 1.08 + rnd() * 2.63 - u);
    }
    for (let k = 0; k < 3; k++)
      b.tube(
        [
          [s * 0.34, 8.11 - k * 0.45, -5.04, 0.13],
          [s * 1.22, 7.75 - k * 0.43, -4.71, 0.15],
          [s * 1.83, 8.11 - k * 0.37, -4.31, 0.01],
        ],
        bark,
        moss,
      );
    for (let j = 0; j < 2; j++) {
      const g = group(root, s * (j ? 4.36 : 1.77), j ? 8.87 : 4.81, j ? -0.18 : 0.37),
        q = clay(g);
      const l = j ? 7.06 : 4.17;
      for (let i = 0; i < 8; i++)
        slab(
          q,
          s * sin(i) * 0.49,
          (-i * l) / 8,
          0.38 * cos(i),
          j ? 1.32 : 1.55,
          1.75,
          1.32,
          i < 4 || i === 6,
        );
      slab(q, 0, -l, -0.67, j ? 1.14 : 1.71, 1.01, 1.64, true);
      if (j) for (let i = 0; i < 4; i++) slab(q, (i - 1.5) * 0.65, -l - 0.43, -1.55, 0.39, 0.99, 0.54);
      // Raised seams continue down the articulated forearm. Creepers
      // grow into seams and trail behind the knuckles on the backswing.
      for (let k = 0; k < 8; k++) {
        const x = s * (0.52 + 0.54 * rnd()),
          z = -0.62 - 0.53 * rnd(),
          u = rnd();
        q.tube(
          [
            [x, -0.24 - u, z, 0.1],
            [x + s * 0.23, -l * 0.46, z - 0.26, 0.134],
            [x - s * 0.18, -l * 0.71, z - 0.49, 0.114],
            [x + s * 0.18, -l - 0.59 * u, z - 0.41, 0],
          ],
          k % 2 ? bark : moss,
          stone,
          6,
          2,
        );
      }
      if (!j)
        for (let k = 0; k < 3; k++) slab(q, s * (k - 1) * 0.94, -l - 0.29, -1.7, 0.57, 0.63, 0.92, k === 2);
      q.end();
      limbs.push(g);
    }
  }
  b.end();
  light.end();
  vines.end();
  const shade = shadow(root, 18, 13, 0.64);
  const contacts = sides.map(() => shadow(root, 6.5, 6.45, 0.75));
  shade.position.y = 0.22;
  return (a, t) => {
    const gait = a.stride ?? t * 1.34;
    const bow = a.mode === 'graze' ? max(0, -cos(gait * 0.04552) - 0.83) / 0.17 : 0;
    body.position.y = a.lift || 0;
    body.rotation.z = 0.041 * sin(gait);
    body.rotation.x = -0.117 * bow + 0.016 * cos(2 * gait);
    body.rotation.y = 0.064 * cos(gait);
    trailing.rotation.x = 0.027 * sin(gait - 0.75) + 0.014 * sin(2 * gait - 0.87);
    trailing.rotation.z = -0.034 * sin(gait - 0.6);
    limbs.forEach((g, i) => {
      const leg = i >> 1,
        phase = gait + leg * PI;
      if (i % 2) {
        g.rotation.x = -0.22 * cos(phase - 0.39) - 0.19 * bow;
        g.rotation.z = sides[leg] * (0.06 + 0.027 * sin(phase));
        g.position.y = 8.87 + body.position.y + 0.13 * cos(phase);
        return;
      }
      const foot = a.feet[leg];
      g.position.z = 0.37 + foot.reach * 0.64;
      g.rotation.x = -0.119 * cos(phase);
      g.position.y = 4.93 + foot.height + 0.88 * foot.raise ** 1.45;
      contacts[leg].position.set(g.position.x, foot.height + 0.21, foot.reach - 0.33);
      contacts[leg].material.uniforms.alpha.value = 0.7 - 0.35 * foot.raise;
    });
  };
}
export function plesiosaur(root) {
  const b = clay(root),
    fins = [],
    paddles = [],
    ripples = [],
    teal = 0x1a7383;
  b.tube(
    [
      [0, 5.2, -4.67, 0],
      [0, 5.41, -4.03, 0.59, 0.31],
      [0, 5.65, -2.93, 0.92, 0.68],
      [0, 5.54, -2.05, 0.81, 0.87],
      [0, 4.46, -1.38, 0.76, 0.68],
      [0, 2.69, -1.38, 0.81, 0.78],
      [0, 0.3, -0.28, 1.31, 1.12],
      [0, -0.31, 1.15, 1.49, 1.47],
      [0, -0.49, 3.71, 1.04, 1.16],
    ],
    teal,
    foam,
    22,
    6,
  );
  for (const s of sides) {
    const flipper = group(root, s * 1.03, -0.01, 1.06);
    const pad = clay(flipper);
    pad.tube(
      [
        [0, 0, 0, 0.34, 0.21],
        [s * 1.16, -0.17, 0.64, 0.84, 0.23],
        [s * 2.38, 0.04, 1.8, 0.72, 0.19],
        [s * 3.4, 0.48, 3.68, 0],
      ],
      teal,
      foam,
      14,
      4,
    );
    for (let j = 0; j < 5; j++) {
      const u = j / 5;
      pad.tube(
        [
          [s * 0.97, -0.016, 0.32 + u, 0.09],
          [s * 1.85, 0.063, 0.98 + u * 0.76, 0.071],
          [s * (2.75 - 0.19 * u), 0.24, 2 + u * 0.83, 0],
        ],
        sea,
        foam,
        6,
        3,
      );
    }
    pad.end();
    paddles.push(flipper);
    b.oval(s * 0.49, 5.65, -4.05, 0.114, 0.08, 0.12, deep);
    b.tube(
      [
        [s * 0.07, 5.24, -4.57, 0.02],
        [s * 0.58, 5.28, -3.92, 0.047],
        [s * 0.86, 5.39, -3.03, 0.042],
        [s * 0.89, 5.53, -2.66, 0],
      ],
      deep,
    );
    b.oval(s * 0.83, 5.76, -3.11, 0.24, 0.23, 0.39, deep);
    b.oval(s * 0.992, 5.8, -3.21, 0.123, 0.162, 0.24, amber);
    b.oval(s * 1.08, 5.84, -3.24, 0.08, 0.133, 0.145, deep);
    b.tube(
      [
        [s * 0.72, 6.01, -2.98, 0.31],
        [s * 1.04, 6.68, -1.81, 0.27],
        [s * 1.68, 7.11, -0.74, 0.18],
        [s * 2.39, 7.29, -0.47, 0],
      ],
      amber,
    );
    for (let k = 0; k < 15; k++) {
      const y = 5.36 - k * 0.31,
        z = -1.57 + k * 0.114;
      b.tube(
        [
          [s * 0.52, y, z, 0.22],
          [s * 1.18, y + 0.18, z + 0.34, 0.14],
          [s * 1.68, y + 0.43, z + 1.17, 0],
        ],
        k % 3 ? 0x38ada5 : 0x80d5bc,
        sea,
        8,
        2,
      );
    }
  }
  const skin = b.end().geometry.attributes.position,
    rest = skin.array.slice();
  for (let j = 0; j < 4; j++) {
    const ring = new T.Mesh(
      new T.RingGeometry(0.968, 1, 80),
      new T.MeshBasicMaterial({
        color: 0xc8f8ec,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
      }),
    );
    root.add(ring);
    ring.rotation.x = -PI / 2;
    ripples.push(ring);
  }
  for (let i = 0; i < 8; i++) {
    const f = group(root, 0, 0, 3.86 + i * 1.67),
      l = clay(f),
      s = 1 - 0.063 * i;
    l.oval(0, 0, 0, 1.36 * s, 1.31 * s, 2.12, sea, 16);
    l.tube(
      [
        [0, 0.11, 0, 0.44 * s],
        [0, 1.69 * s, 0.76, 0.26 * s],
        [0, 2.66 * s, 1.48, 0],
      ],
      0x41c8c1,
    );
    l.end();
    fins.push(f);
  }
  return (a, t) => {
    // Animate the neck from the waterline up. The eyes, nostrils,
    // lower lip and crests are carried by the same continuous bend.
    const bend = 0.29 * sin(t * 0.72) + (a.turn || 0),
      nod = 0.14 * cos(t * 1.21) - 0.27 * (1 - a.surface);
    for (let i = 0; i < rest.length; i += 3) {
      const x = rest[i],
        y = rest[i + 1],
        z = rest[i + 2],
        f = min(1, max(0, y / 5));
      const c = cos(f * bend),
        s = sin(f * bend),
        v = cos(f * nod),
        w = sin(f * nod);
      skin.array[i] = x * c + (z + 1.4) * s + f * sin(t * 0.84) * 0.59;
      skin.array[i + 1] = y * v - w * (z + 1.4) + f * 0.2 * sin(t * 1.26);
      skin.array[i + 2] = (z + 1.4) * c * v - x * s + y * w - 1.4;
    }
    skin.needsUpdate = true;
    paddles.forEach((g, i) => {
      g.rotation.z = sides[i] * 0.26 * cos(t * 2.26 + i * 0.33);
      g.rotation.y = sides[i] * 0.33 * sin(t * 2.26 + i * 0.33);
    });
    ripples.forEach((g, i) => {
      const u = (t * 0.63 + i * 0.25) % 1;
      g.position.set(0, 0.074 - a.y, 1.3 + u * 4.9);
      g.scale.set(1.22 + 4.16 * u, 2.67 + 3.66 * u, 1);
      g.visible = a.surface > 0.72;
      g.material.opacity = 0.4 * sin(PI * u) * max(0, (a.surface - 0.72) / 0.28);
    });
    fins.forEach((g, i) => {
      g.position.y = 0.61 * sin(t * 2.26 - i * 0.59) - 0.34;
      g.position.x = sin(t * 1.2 - i * 0.56) * 1.29;
    });
  };
}
