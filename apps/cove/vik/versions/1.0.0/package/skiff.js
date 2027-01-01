import { basinShift } from './wonders.js';
import * as T from './three.js';
import { cel } from './cel.js';
import { clamp, randomStream, smooth, jetty, tower } from './valley.js';

const { abs, sin, cos, PI, pow } = Math,
  turn = PI * 2,
  sides = [-1, 1];
const V = (...a) => new T.Vector3(...a);
const oak = 0xd68443,
  walnut = 0x783f2e,
  grain = 0x99512c,
  honey = 0xf4b75e,
  verdigris = 0x168385,
  kingfisher = 0x0b4a60,
  ink = 0x1b2a36,
  pale = 0x95e1c2,
  brass = 0xe9aa45,
  gilt = 0xffdc8c,
  hemp = 0xe9b473;

// Long, tapered grain marks bend around small knots. Reserve a blank band for
// inlays, rope and metal so that the three moving pieces can share one finish.
function timber() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d'),
    rand = randomStream(121);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1024, 512);
  for (let j = 0; j < 7; j++) {
    const top = j * 64;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, 1024, 64);
    ctx.clip();
    const wash = ctx.createLinearGradient(0, top, 0, top + 64);
    wash.addColorStop(0, '#8b5d57');
    wash.addColorStop(0.14, '#f4dad2');
    wash.addColorStop(0.7, '#fff7ee');
    wash.addColorStop(1, '#ad816a');
    ctx.fillStyle = wash;
    ctx.fillRect(0, top, 1024, 64);
    const x0 = rand() * 740 + 142,
      y0 = top + 19 + rand() * 27;
    for (let i = 0; i < 240; i++) {
      const x = rand() * 1024,
        y = top + rand() * 64,
        w = 11 + rand() * 191,
        h = 0.7 + rand() * 3.2;
      const row = (u) =>
        y +
        sin(u * 0.023 + y * 0.31) * 1.8 +
        Math.sign(y - y0) * 11 * Math.exp(-((y - y0) ** 2 / 460 + (u - x0) ** 2 / 1650));
      ctx.fillStyle = i % 3 ? '#6b2b242a' : '#ffffdfa0';
      ctx.beginPath();
      for (let k = -5; k <= 5; k++) ctx.lineTo(x + (w * k) / 5, row(x + (w * k) / 5));
      for (let k = 4; k >= -4; k--)
        ctx.lineTo(x + (w * k) / 5, row(x + (w * k) / 5) + h * (1 - 0.2 * abs(k)));
      ctx.fill();
    }
    ctx.fillStyle = '#6b32287e';
    ctx.beginPath();
    ctx.ellipse(x0, y0, 19, 5, 0, 0, turn);
    ctx.fill();
    ctx.fillStyle = '#542223a9';
    ctx.beginPath();
    ctx.ellipse(x0 - 2, y0 - 0.5, 12, 2, 0, 0, turn);
    ctx.fill();
    ctx.restore();
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function yard(material) {
  const pos = [],
    rgb = [],
    uv = [],
    indices = [],
    col = new T.Color();
  function sheet(n, m, fn, wood = -1) {
    const first = pos.length / 3;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m;
        const [x, y, z, tint, k = 1] = fn(u, v, i, j);
        pos.push(x, y, z);
        col.setHex(tint);
        rgb.push(col.r * k, col.g * k, col.b * k);
        uv.push(0.013 + u * 0.974, wood < 0 ? 0.06 : 1 - ((wood % 7) + 0.074 + 0.85 * v) / 8);
        const b = first + j * (n + 1) + i;
        if (i * j) indices.push(b - n - 2, b - n - 1, b, b, b - 1, b - n - 2);
      }
  }
  function plank(x, y, z, w, h, d, tint, wood = -1) {
    for (const sign of sides) {
      sheet(
        1,
        1,
        (u, v) => [x + w * (u - 0.5), y + h * sign * 0.5, z + d * (v - 0.5), tint, sign > 0 ? 1 : 0.48],
        wood,
      );
      sheet(1, 1, (u, v) => [x + w * (u - 0.5), y + h * (v - 0.5), z + d * sign * 0.5, tint, 0.79], wood);
      sheet(1, 1, (u, v) => [x + w * sign * 0.5, y + h * (u - 0.5), z + d * (v - 0.5), tint, 0.62]);
    }
  }
  function cord(points, r, tint, n = 7, steps = points.length - 1) {
    const path = new T.CatmullRomCurve3(points.map((p) => V(...p))),
      frame = path.computeFrenetFrames(steps, false);
    const pts = path.getPoints(steps);
    sheet(steps, n, (u, v, i) => {
      const p = pts[i]
        .clone()
        .addScaledVector(frame.normals[i], r * cos(turn * v))
        .addScaledVector(frame.binormals[i], r * sin(turn * v));
      return [p.x, p.y, p.z, tint];
    });
  }
  function cap(x, y, z, r, tint, h = r, d = r) {
    sheet(8, 4, (u, v) => [
      x + r * cos(turn * u) * sin(PI * v),
      y + h * cos(PI * v),
      z + d * sin(turn * u) * sin(PI * v),
      tint,
    ]);
  }
  function finish() {
    const g = new T.BufferGeometry();
    for (const [name, data, count] of [
      ['position', pos, 3],
      ['color', rgb, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, count));
    g.setIndex(indices);
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  return { sheet, plank, cord, cap, finish };
}

// Stations define the keel, six pairs of overlapping strakes and the sheer.
// The bottom boards narrow more sharply towards each stem than the gunwale.
const stations = [
  [0.05, -0.205, 1.46],
  [0.365, -0.147, 1.66],
  [0.551, -0.077, 1.75],
  [0.641, 0, 1.823],
  [0.683, 0.091, 1.874],
  [0.715, 0.186, 1.927],
  [0.741, 0.28, 1.97],
  [0.757, 0.39, 2.007],
  [0.763, 0.444, 2.022],
];
function beam(s, z) {
  return 0.025 + (s[0] - 0.025) * (1 - pow(Math.min(1, abs(z) / s[2]), 1.9));
}
function sheer(z) {
  return 0.198 * pow(abs(z) / 2, 3.55);
}
function buildHull(mat) {
  const { sheet, plank, cord, cap, finish } = yard(mat);
  plank(0, -0.185, 0, 0.107, 0.068, 2.93, walnut);
  for (const side of sides) {
    function strake(i, offset, extent, tint, wood, edge = 0) {
      const a = stations[i],
        b = stations[i + 1];
      sheet(
        36,
        1,
        (u, v) => {
          const k = offset + extent * v,
            z = (u * 2 - 1) * (a[2] + (b[2] - a[2]) * k);
          const width = beam(a, z) * (1 - k) + beam(b, z) * k + edge + 0.014 * (1 - k);
          return [
            side * width,
            a[1] + (b[1] - a[1]) * k + sheer(z) * smooth(2, 6, i + k),
            z,
            tint,
            0.78 + 0.22 * v,
          ];
        },
        wood,
      );
    }
    for (let i = 0; i < 8; i++) {
      strake(
        i,
        -0.045,
        1.065,
        [ink, kingfisher, kingfisher, grain, 0xe78d46, oak, kingfisher, verdigris][i],
        i,
      );
      strake(i, 0.015, 0.998, i < 4 ? grain : 0xd79050, i + 3, -0.033);
      const a = stations[i];
      sheet(36, 1, (u, v) => {
        const z = (u * 2 - 1) * a[2];
        return [
          side * (beam(a, z) + 0.015 - v * 0.052),
          a[1] - 0.002 + sheer(z) * smooth(2, 6, i),
          z,
          walnut,
          0.52,
        ];
      });
    }
    strake(6, 0.04, 0.125, brass, -1, 0.004);
    strake(6, 0.195, 0.044, gilt, -1, 0.003);
    strake(6, 0.84, 0.08, pale, -1, 0.004);
    // Alternating leaves wrap the accent band near the bow and the stern.
    for (const end of sides) {
      const paint = (z, k, tint) => {
        const width = beam(stations[6], z) * (1 - k) + beam(stations[7], z) * k + 0.014 * (1 - k);
        return [side * (width + 0.004), 0.28 + 0.11 * k + sheer(z), z, tint];
      };
      for (let j = 0; j < 10; j++) {
        sheet(6, 1, (u, v) => {
          const z = end * (0.816 + j * 0.107 + 0.093 * u);
          const k = 0.54 + (j % 2 ? 1 : -1) * (0.13 - 0.26 * u) + (v - 0.5) * sin(u * PI) * 0.19;
          return paint(z, k, j % 2 ? pale : gilt);
        });
      }
      for (const t of sides) {
        sheet(2, 1, (u, v) =>
          paint(end * (0.64 + 0.08 * u), 0.54 + t * (0.5 - abs(0.5 - u)) * (v - 0.5) * 0.9, gilt),
        );
      }
    }
    function rail(tint, x, y, r) {
      const pts = Array.from({ length: 37 }, (_, i) => {
        const z = (i / 18 - 1) * 2.018;
        return [side * (beam(stations[8], z) + x), 0.444 + sheer(z) + y, z];
      });
      cord(pts, r, tint, 9);
    }
    rail(walnut, -0.018, 0, 0.043);
    rail(honey, -0.017, 0.014, 0.039);
    rail(brass, 0.019, -0.001, 0.011);
    rail(grain, -0.049, -0.005, 0.014);
    // The sloping bilge boards keep the bottom dry when the hull heels.
    sheet(
      32,
      2,
      (u, v) => {
        const z = (2 * u - 1) * 1.703;
        const w = beam(stations[4], z) - 0.038;
        const base = Math.max(0, w - 0.238);
        return [
          side * (base + (w - base) * v),
          -0.032 + (0.171 + 0.075 * abs(z)) * v,
          z,
          grain,
          0.62 + 0.26 * v,
        ];
      },
      5,
    );
    // Bent frames, fasteners at the lap and painted ribs around the cockpit.
    for (let i = -4; i <= 4; i++) {
      const z = i * 0.385,
        points = stations
          .slice(2)
          .map(([w, y, l], k) => [side * (beam([w, y, l], z) - 0.05), y + sheer(z) * smooth(0, 4, k), z]);
      if (abs(z) < 1.4) points.unshift([side * (beam(stations[2], z) - 0.131), -0.052, z]);
      cord(points, 0.029, walnut);
      cord(
        points.map(([x, y, z]) => [x - side * 0.01, y, z]),
        0.021,
        oak,
      );
      for (const k of [4, 5, 6]) {
        const s = stations[k];
        cap(
          side * (beam(s, z) + 0.018),
          s[1] + 0.018 + sheer(z) * smooth(2, 6, k),
          z,
          0.009,
          k === 6 ? gilt : brass,
        );
      }
    }
    // Bronze tholes belong to the hull. The oar pivots on this axle.
    const px = 0.749 * side;
    plank(px, 0.49, 0.232, 0.097, 0.043, 0.176, walnut);
    plank(px, 0.51, 0.232, 0.093, 0.016, 0.156, brass);
    cord(
      Array.from({ length: 17 }, (_, i) => [
        px,
        0.56 + 0.051 * sin((turn * i) / 16),
        0.232 + 0.051 * cos((turn * i) / 16),
      ]),
      0.011,
      ink,
    );
    for (const k of sides) cap(px, 0.523, 0.232 + 0.057 * k, 0.012, gilt);
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.124,
      l = 1.5 - 0.048 * j * j;
    sheet(2, 1, (u, v) => [x + 0.12 * (v - 0.5), -0.022, (u * 2 - 1) * l, 0xce884b, 0.74], j + 4);
  }
  // Thwarts rest on knees cut to the shape of the frames.
  for (const [z, y, wood] of [
    [-1.19, 0.37, 0],
    [-0.135, 0.36, 2],
    [1.11, 0.348, 4],
  ]) {
    const span = (v) => beam(stations[6], v) - 0.024;
    for (const s of sides) {
      function face(u, v) {
        const depth = z + s * (0.002 + 0.152 * v);
        return [span(depth) * (2 * u - 1), depth];
      }
      sheet(
        6,
        2,
        (u, v) => {
          const [x, depth] = face(u, v);
          return [x, y, depth, honey, 0.82 + 0.18 * sin(u * PI)];
        },
        wood + (s + 1) / 2,
      );
      sheet(1, 1, (u, v) => {
        const [x, depth] = face(u, 1);
        return [x, y - 0.044 * v, depth, oak];
      });
      sheet(1, 1, (u, v) => {
        const depth = z + 0.13 * s;
        return [(2 * u - 1) * (span(depth) - 0.009), y - 0.044 - v * 0.052, depth, walnut];
      });
      for (const t of sides) cap((span(z + s * 0.099) - 0.068) * t, y, z + s * 0.099, 0.014, brass, 0.006);
    }
  }
  plank(0, 0.012, 0.48, 0.667, 0.067, 0.137, oak, 3);
  for (const t of sides) plank(t * 0.246, 0.018, 0.48, 0.038, 0.074, 0.143, kingfisher);
  // Raised tulip-shaped stems, flanked by blue and gold cheeks.
  for (const s of sides) {
    const stem = [
      [0, -0.2, 1.39],
      [0, -0.145, 1.65],
      [0, 0.005, 1.827],
      [0, 0.32, 1.955],
      [0, 0.642, 2.025],
      [0, 0.756, 2.073],
      [0, 0.816, 2.048],
      [0, 0.835, 2.001],
    ].map(([x, y, z]) => [x, y, s * z]);
    cord(stem, 0.06, kingfisher, 10, 24);
    cord(
      stem.map(([x, y, z]) => [x, y, z + s * 0.044]),
      0.02,
      brass,
      8,
      24,
    );
    cap(0, 0.835, s * 2.001, 0.061, verdigris);
    cap(0, 0.839, s * 2, 0.068, gilt, 0.037, 0.04);
    cap(0, 0.839, s * 2, 0.073, kingfisher, 0.022, 0.024);
    for (let j = 0; j < 3; j++) {
      cord(
        [
          [0, 0.771 + j * 0.024, s * 2.043],
          [0, 0.799 + j * 0.034, s * 2.008],
          [0, 0.808 + j * 0.036, s * (1.947 - 0.02 * j)],
        ],
        0.017,
        j % 2 ? pale : verdigris,
      );
    }
    for (const t of sides) {
      const nose = stem.slice(3).map(([x, y, z]) => [t * 0.054, y, z]);
      cord(nose, 0.011, pale, 6, 13);
    }
    sheet(
      14,
      1,
      (u, v) => {
        const z = s * (1.358 + 0.66 * u);
        return [(v * 2 - 1) * (beam(stations[8], z) - 0.022), 0.443 + sheer(z), z, kingfisher];
      },
      2,
    );
    plank(0, 0.529, s * 1.466, 0.259, 0.036, 0.052, honey, 3);
    for (const t of sides) plank(0.065 * t, 0.491, s * 1.466, 0.036, 0.071, 0.05, walnut);
    // Painted eight-petal compass on the breast hook.
    for (let j = 0; j < 8; j++) {
      sheet(6, 1, (u, v) => {
        const d = 0.019 + u * (j % 2 ? 0.091 : 0.127),
          w = (2 * v - 1) * sin(u * PI) * 0.026,
          a = (j * PI) / 4;
        const z = s * (1.661 + d * cos(a) - w * sin(a));
        return [d * sin(a) + w * cos(a), 0.447 + sheer(z), z, j % 2 ? pale : gilt];
      });
    }
    cap(0, 0.447 + sheer(1.661), s * 1.661, 0.027, brass, 0.013);
  }
  const line = [];
  for (let i = 0; i <= 151; i++) {
    const a = i * 0.237,
      r = 0.062 + i * 0.00079;
    line.push([-0.162 + cos(a) * r, 0.381 + 0.005 * sin(2 * a), -1.172 + sin(a) * r * 0.75]);
  }
  line.push(
    [-0.234, 0.397, -1.293],
    [-0.198, 0.508, -1.391],
    [-0.103, 0.551, -1.475],
    [-0.053, 0.556, -1.48],
    [0.072, 0.555, -1.468],
    [0.099, 0.534, -1.438],
    [0.087, 0.521, -1.417],
    [0.036, 0.516, -1.425],
  );
  cord(line, 0.0116, hemp, 7, 168);
  return finish();
}

function oar(mat) {
  const { sheet, finish } = yard(mat);
  function lathe(rows, tint, wood = -1) {
    sheet(
      rows.length - 1,
      14,
      (u, v, i) => {
        const [x, ry, rz = ry, k = 1] = rows[i];
        return [x, cos(turn * v) * ry, sin(turn * v) * rz, tint, k];
      },
      wood,
    );
  }
  lathe(
    [
      [-0.724, 0.001],
      [-0.718, 0.022],
      [-0.698, 0.024],
      [-0.546, 0.022],
      [-0.507, 0.033],
      [-0.32, 0.034],
      [0.071, 0.033],
      [0.894, 0.024],
      [1.138, 0.022],
    ],
    honey,
    3,
  );
  lathe(
    [
      [-0.539, 0.028],
      [-0.523, 0.036],
      [-0.41, 0.037],
      [-0.396, 0.033],
    ],
    kingfisher,
  );
  lathe(
    [
      [-0.096, 0.033],
      [-0.089, 0.039],
      [0.089, 0.039],
      [0.096, 0.033],
    ],
    walnut,
  );
  for (const x of [-0.522, -0.432, -0.089, 0.074])
    lathe(
      [
        [x, 0.04],
        [x + 0.015, 0.04],
      ],
      brass,
    );
  lathe(
    [
      [1.072, 0.022],
      [1.164, 0.04, 0.022],
      [1.254, 0.075, 0.021],
      [1.365, 0.092, 0.02],
      [1.65, 0.101, 0.014],
      [1.685, 0.087, 0.013],
      [1.71, 0.042, 0.008],
      [1.715, 0.001],
    ],
    verdigris,
    4,
  );
  lathe(
    [
      [1.558, 0.099, 0.018],
      [1.654, 0.104, 0.016],
      [1.688, 0.09, 0.015],
      [1.712, 0.043, 0.01],
      [1.717, 0.001],
    ],
    kingfisher,
  );
  lathe(
    [
      [1.541, 0.102, 0.019],
      [1.571, 0.102, 0.019],
    ],
    gilt,
  );
  lathe(
    [
      [0.901, 0.025],
      [1.129, 0.028],
      [1.241, 0.027],
      [1.472, 0.001],
    ],
    honey,
  );
  return finish();
}

export function createSkiff() {
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, map: timber(), vertexColors: true });
  // Reversible faces on the clinker laps need their shadow bias directed
  // out of the visible side of the wood even when viewed from the cockpit.
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <shadowmap_vertex>',
      'if(dot(transformedNormal,mvPosition.xyz)>0.)transformedNormal*=-1.;\n#include <shadowmap_vertex>',
    );
  };
  cel(mat);
  const root = new T.Group(),
    body = new T.Group(),
    a = oar(mat),
    b = a.clone();
  root.add(body);
  body.add(buildHull(mat), a, b);
  b.scale.x = -1;
  const pose = { left: V(), right: V(), bladeL: V(), bladeR: V() },
    seat = V();
  function update(dt, { phase = 0, power = 0, time = 0, speed = 0, turn = 0, aboard = 0, x, z, mode }) {
    const drive = phase < 0.46 ? smooth(0.02, 0.46, phase) : 1 - smooth(0.46, 0.995, phase);
    const dip = smooth(-0.04, 0.092, phase > 0.8 ? phase - 1 : phase) * (1 - smooth(0.395, 0.524, phase));
    // Leave the inshore blade along its rail until it clears the piles.
    const atLake = mode && Number.isFinite(x) && Number.isFinite(z);
    const pier = atLake ? Math.hypot(x - basinShift(x) - jetty.end, z - jetty.z) : Infinity;
    const quay = atLake ? Math.hypot(x - basinShift(x) - tower[0], z - tower[1] - 4.13) : Infinity;
    pose.foldLeft = 1 - smooth(1.36, 3.07, quay);
    pose.foldRight = 1 - smooth(1.16, 2.96, pier);
    const work = clamp(power) * aboard;
    const pitch = 0.012 * sin(time * 1.57) + 0.006 * speed + 0.013 * work * cos(PI * 2 * phase);
    const roll = 0.016 * sin(time * 2.11 + 0.38) - 0.047 * turn * aboard;
    body.rotation.set(pitch, 0, roll, 'ZXY');
    body.position.y = 0.014 * sin(time * 2.23) + 0.009 * cos(time * 1.31) - 0.019 * aboard;
    body.updateMatrix();
    seat.set(0, 0.36, -0.135).applyMatrix4(body.matrix);
    pose.seatX = seat.x;
    pose.seatY = seat.y;
    pose.seatZ = seat.z;
    pose.pitch = pitch;
    pose.roll = roll;
    pose.reach = 0.78 + work * (0.22 - drive);
    pose.bob = body.position.y;
    for (const side of sides) {
      const piece = side > 0 ? a : b,
        grip = side > 0 ? pose.left : pose.right,
        blade = side > 0 ? pose.bladeL : pose.bladeR;
      const sweep = (1 - drive * 2) * 0.465 * (1 - 0.14 * side * turn);
      const spread = aboard * (1 - (side > 0 ? pose.foldLeft : pose.foldRight));
      const az = (1 - spread) * 1.462 + spread * (power * sweep + 0.256 * (1 - power));
      // Let each wrist follow the surface as the boat heels into a turn.
      const level = (side * roll * 1.2 + body.position.y * 0.43 + pitch * (sin(az) - 0.14)) * spread;
      const depth =
        level + (0.174 + 0.034 * work + dip * 0.251 * smooth(0, 0.73, work)) * spread + 0.107 * (1 - spread);
      piece.position.set(0.749 * side, 0.56, 0.232);
      piece.rotation.set((1 - dip * work * spread) * 1.38, az * side, -depth * side, 'YZX');
      piece.updateMatrix();
      grip.set(-0.636, 0, 0).applyMatrix4(piece.matrix).applyMatrix4(body.matrix);
      blade.set(1.7, 0, 0).applyMatrix4(piece.matrix).applyMatrix4(body.matrix);
    }
    pose.contact = work > 0.13 && (pose.bladeL.y < 0 || pose.bladeR.y < 0);
    return pose;
  }
  update(0, {});
  return { root, update };
}
