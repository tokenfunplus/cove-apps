import * as T from './three.js';

// One indexed surface per moving joint. The palette, shadows under overlapping
// feathers, and the streaks along each lock of fur live on the mesh.
const V = (...args) => new T.Vector3(...args);
const { sin, cos, PI } = Math,
  tau = 2 * PI,
  sides = [-1, 1];
const gold = 0xd49a43,
  gild = 0xffda76,
  ivory = 0xffeaca,
  black = 0x111423,
  steel = 0x637697,
  silver = 0xb5dcff,
  blue = 0x215785,
  frost = 0x71dcff,
  jade = 0x2efad2,
  emerald = 0x117a6b,
  plum = 0x492263,
  violet = 0xcf59ff,
  fur = 0xe8eff1,
  ash = 0x9cb0c0;
const material = new T.MeshPhongMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  shininess: 19,
  specular: 0x202033,
});

const pelt = new Set([
  fur,
  ash,
  0xffcb6e,
  0xc0d3e4,
  0xbc7031,
  0xf5ba65,
  0xc17a37,
  0xe6a348,
  0xbbf5ee,
  0xffd67c,
  0xc78e4b,
  0xf7c169,
  0xdd9240,
]);
function useFinish(atlas) {
  if (!atlas || material.map) return;
  material.map = atlas;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      float grain=texture2D(map,vMapUv).r;
      float coat = step(.75, vMapUv.x);
      diffuseColor.rgb *= clamp(1.0 + (grain-.51)*mix(1.27,1.42,coat),.29,1.41);
    `,
    );
  };
  material.needsUpdate = true;
}
const paint = new T.Color();
const templates = new Map();
const path = (points) => new T.CatmullRomCurve3(points.map((p) => V(...p)));
const lerp = (a, b, v) => a + (b - a) * v;
function radius(a, v) {
  if (typeof a === 'number') return a;
  const k = v * (a.length - 1),
    i = Math.min(a.length - 2, Math.floor(k));
  return lerp(a[i], a[i + 1], k - i);
}
class Sculpt {
  positions = [];
  colors = [];
  index = [];
  tex = [];
  patch(n, m, color, point, wrap = true) {
    const start = this.positions.length / 3,
      width = n + Number(!wrap);
    for (let j = 0; j <= m; j++)
      for (let i = 0; i < width; i++) {
        const u = i / n,
          v = j / m,
          p = point(u, v, i, j);
        this.positions.push(p[0], p[1], p[2]);
        const c = typeof color === 'function' ? color(u, v) : color;
        const hide = pelt.has(c),
          a = p[0] + 0.46 * p[2],
          b = p[1] - 0.24 * p[2];
        const x = 0.5 + 0.495 * sin(a * 2.84 + b * 0.28),
          y = 0.5 + 0.49 * sin(b * 2.82 + a * 0.21);
        this.tex.push(
          hide ? 0.757 + 0.235 * x : 0.016 + 0.211 * x,
          hide ? 0.017 + 0.468 * y : 0.525 + 0.445 * y,
        );
        paint.setHex(c).multiplyScalar(p[3] ?? 1);
        this.colors.push(paint.r, paint.g, paint.b);
        if (j < m && i < n) {
          const a = start + j * width + i,
            b = start + j * width + ((i + 1) % width);
          this.index.push(a, b, b + width, a, b + width, a + width);
        }
      }
  }
  ball(c, x, y, z, rx, ry, rz, roll = 0, n = 12, bright = 1) {
    this.patch(n, Math.max(4, Math.round(n * 0.64)), c, (u, v) => {
      const a = u * tau,
        dx = rx * sin(a) * sin(v * PI),
        dy = -ry * cos(v * PI);
      return [
        x + dx * cos(roll) - dy * sin(roll),
        y + dx * sin(roll) + dy * cos(roll),
        z + rz * cos(a) * sin(v * PI),
        bright * (0.59 + 0.48 * v),
      ];
    });
  }
  gem(c, x, y, z, w, h, d, b = 1) {
    this.patch(5, 2, c, (u, v) => [
      x + w * sin(u * tau) * sin(v * PI),
      y + h * (2 * v - 1),
      z + d * cos(u * tau) * sin(v * PI),
      b * (0.44 + 1.3 * v),
    ]);
  }
  tube(c, pts, r, n = 8, m = (pts.length - 1) * 2, flat = 1) {
    const spline = path(pts),
      frames = spline.computeFrenetFrames(m, false),
      centers = spline.getSpacedPoints(m);
    this.patch(n, m, c, (u, v, i, j) => {
      const w = radius(r, v),
        p = centers[j]
          .clone()
          .addScaledVector(frames.normals[j], w * cos(tau * u))
          .addScaledVector(frames.binormals[j], w * sin(tau * u) * flat);
      return [p.x, p.y, p.z, 0.92 + 0.1 * sin(PI * v) + 0.08 * sin(3 * tau * u)];
    });
  }
  // A tapered ridge with a bright central spine and dark, swept edges.
  lock(c, a, b, d, w, axis = [1, 0, 0], depth = 0.37) {
    const curve = path([a, b, d]),
      pts = curve.getPoints(6);
    const side = V(...axis).normalize(),
      front = side
        .clone()
        .cross(V(...d).sub(V(...a)))
        .normalize();
    side
      .copy(
        V(...d)
          .sub(V(...a))
          .cross(front),
      )
      .normalize();
    this.patch(8, 6, c, (u, v, i, j) => {
      const r = w * radius([0.48, 0.94, 1, 0.85, 0.55, 0.25, 0.006], v),
        theta = u * tau;
      const p = pts[j]
        .clone()
        .addScaledVector(side, sin(theta) * r)
        .addScaledVector(front, cos(theta) * r * depth);
      return [p.x, p.y, p.z, (0.55 + 0.59 * v) * [1.38, 0.86, 0.68, 0.91, 1.14, 0.88, 0.62, 1.03][i]];
    });
  }
  build(parent, name, x = 0, y = 0, z = 0) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.tex, 2));
    g.setIndex(this.index);
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    m.name = name;
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
}

function breast(m, id, team) {
  const bear = id === 17,
    dragon = id === 16,
    griff = id === 11,
    wolf = id === 20;
  const coat = griff ? 0xbc7031 : dragon ? 0x325993 : fur;
  const under = griff ? 0xf5ba65 : dragon ? 0x88d2f0 : ash;
  const neck = dragon ? 1.03 : bear ? 0.59 : 0.79;
  const thick = bear ? 0.76 : griff ? 0.52 : 0.55;
  m.ball(coat, 0, 0.07, -0.14, thick, thick * 0.94, 1.29, 0, 20);
  m.ball(under, 0, -0.096, 0.35, thick * 0.91, thick * 0.85, 0.82, 0, 16);
  m.ball(coat, 0, 0.175, -0.72, thick * 0.94, thick * 0.86, 0.66, 0, 14);
  m.ball(coat, 0, 0.23, 0.49, thick * 1.09, thick * 1.03, 0.71, 0, 16);
  m.tube(
    griff ? ivory : coat,
    [
      [0, 0.08, 0.45],
      [0, neck * 0.6, 0.69],
      [0, neck, 1.06],
    ],
    [thick, 0.46, 0.358],
    16,
    10,
  );
  const shine = dragon ? frost : wolf ? jade : griff ? gild : silver,
    border = dragon ? silver : gold;
  // Overlap the breastplate with the mane, ending in an inset heartstone.
  for (const s of sides) {
    // The heraldic mantle is also visible from the elevated game camera.
    if (bear || griff || dragon) {
      const back = thick * (bear ? 1.159 : 1.186);
      const drape = (u, v) => {
        const a = u * 1.738;
        const z = 0.092 - v * (0.875 + 0.096 * sin(3 * PI * u));
        const r = back * (1 - 0.093 * v * v) + 0.016 * cos(6 * PI * v);
        return [s * r * sin(a), 0.167 + r * cos(a) * 0.917, z, 0.76 + 0.25 * cos(6 * PI * v)];
      };
      m.patch(14, 12, (u, v) => (u > 0.93 || v > 0.903 || v < 0.05 ? border : team), drape, false);
      for (let i = 0; i < 3; i++) {
        const z = 0.154 + i * 0.17;
        m.tube(
          gild,
          [
            [0.311, z],
            [0.414, z + 0.103],
            [0.552, z],
          ].map(([u, v]) => drape(u, v).slice(0, 3)),
          0.025,
          6,
        );
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = i / 8 - 0.35,
        w = thick * (0.52 + 0.52 * cos(1.44 * a)),
        y = neck * 0.89 - 0.73 * a,
        z = 0.56 - (0.2 * i) / 8;
      const c = dragon
        ? [blue, 0x5196cb, silver]
        : griff
          ? [0xc78e4b, ivory, 0xffd67c]
          : [ash, fur, 0xc0d3e4];
      m.lock(
        c[i % 3],
        [s * 0.23, y, z + 0.24],
        [s * w * 0.82, y - 0.16, z],
        [s * (w + 0.14), y - 0.38, z - 0.49 - 0.14 * (i % 2)],
        0.185,
        [0, 1, 0.05],
        0.52,
      );
    }
    m.tube(
      border,
      [
        [s * thick * 0.8, 0.49, 0.44],
        [s * 0.44, 0.22, 0.994],
        [0, -0.08, 1.18],
      ],
      0.084,
      10,
    );
    m.tube(
      team,
      [
        [s * thick * 0.8, 0.45, 0.41],
        [s * 0.454, 0.154, 0.988],
        [0, -0.16, 1.18],
      ],
      0.064,
    );
    if (bear) {
      // Curved pauldrons with bronze rims, inset enamel and ivory spikes.
      for (let j = 0; j < 3; j++) {
        const x = s * (0.47 + j * 0.103),
          y = 0.705 - j * 0.174;
        m.ball(0x263856, x, y, 0.416, 0.402, 0.223, 0.53, -s * 0.57);
        m.ball(gold, x, y + 0.032, 0.418, 0.42, 0.202, 0.538, -s * 0.57);
        m.ball(j === 0 ? team : steel, x, y + 0.084, 0.413, 0.413, 0.194, 0.52, -s * 0.57);
        m.gem(gild, x + s * 0.194, y + 0.031, 0.861, 0.056, 0.061, 0.046);
      }
      for (let i = 0; i < 3; i++)
        m.tube(
          ivory,
          [
            [s * 0.69, 0.75, 0.64 - 0.26 * i],
            [s * 0.855, 1.04, 0.595 - 0.26 * i],
            [s * 0.99, 1.25 - 0.065 * i, 0.49 - 0.26 * i],
          ],
          [0.124, 0.071, 0.003],
        );
    }
    if (wolf) {
      m.gem(emerald, s * 0.491, 0.488, 0.143, 0.176, 0.249, 0.157);
      m.gem(jade, s * 0.514, 0.51, 0.189, 0.144, 0.21, 0.115, 1.52);
      for (let i = 0; i < 3; i++) {
        const z = 0.06 - 0.31 * i;
        m.tube(
          emerald,
          [
            [s * 0.27, 0.64, z],
            [s * 0.515, 0.304, z - 0.184],
            [s * 0.513, 0.13, z - 0.11],
            [s * 0.51, -0.086, z - 0.24],
          ],
          [0.057, 0.08, 0.062, 0.013],
        );
        m.tube(
          jade,
          [
            [s * 0.304, 0.676, z],
            [s * 0.575, 0.307, z - 0.16],
            [s * 0.57, 0.13, z - 0.085],
            [s * 0.519, -0.086, z - 0.214],
          ],
          [0.035, 0.046, 0.034, 0.003],
        );
      }
    }
  }
  // A collar of overlapping plates joins the pendant to the neck.
  for (const s of sides) {
    for (let j = 0; j < 5; j++) {
      const x = thick * (0.66 - 0.094 * j),
        z = 0.937 + 0.055 * j,
        y = 0.263 - 0.077 * j;
      m.lock(
        dragon ? silver : wolf ? emerald : griff ? 0xd38933 : steel,
        [s * x, y + 0.09, z - 0.163],
        [s * (x + 0.072), y - 0.034, z - 0.021],
        [s * (x + 0.103), y - 0.239, z + 0.084],
        0.115,
        [1, 0.311, 0],
        0.56,
      );
      m.gem(j === 2 ? shine : border, s * x, y, z + 0.018, 0.043, 0.069, 0.039);
    }
  }
  m.gem(0x20162a, 0, -0.092, 1.167, 0.33, 0.381, 0.126);
  m.gem(border, 0, -0.091, 1.212, 0.273, 0.341, 0.143);
  m.gem(shine, 0, -0.056, 1.314, 0.16, 0.231, 0.092, 1.45);
  if (wolf || griff)
    for (const s of sides)
      for (let k = 0; k < 5; k++) {
        const y = 0.603 - 0.058 * k,
          z = 0.806 + 0.039 * k;
        m.lock(
          wolf ? (k % 2 ? ash : fur) : k % 2 ? 0xffd67c : ivory,
          [s * 0.059, y + 0.061, z],
          [s * (0.079 + 0.047 * k), y - 0.128, z + 0.23],
          [s * (0.038 + 0.074 * k), y - 0.353, z + 0.343],
          0.131,
        );
      }
  if (dragon)
    for (let k = 0; k < 5; k++) {
      const y = 0.853 - 0.124 * k;
      m.ball(k % 2 ? 0x6b9bcd : 0x4982c3, 0, y, 1.01, 0.316, 0.124, 0.256);
    }
  if (dragon || wolf)
    for (let i = 0; i < 8; i++) {
      const z = 0.78 - 0.28 * i,
        y = 0.65 + 0.26 * Math.max(0, z) - 0.15 * Math.max(0, -z);
      m.lock(
        dragon ? (i % 2 ? silver : frost) : i % 2 ? fur : jade,
        [0, y - 0.14, z],
        [0, y + 0.2, z - 0.23],
        [0, y + 0.39 - 0.02 * i, z - 0.54],
        0.131,
        [1, 0, 0],
        0.91,
      );
    }
}

function face(parent, id) {
  const gry = id === 11,
    dr = id === 16,
    bear = id === 17,
    wolf = id === 20;
  const m = new Sculpt(),
    jaw = new Sculpt(),
    coat = gry ? ivory : dr ? 0x487db6 : fur;
  const xw = bear ? 0.56 : dr ? 0.45 : 0.424,
    eye = dr ? frost : wolf ? jade : bear ? 0x4acfff : 0xffa50a;
  const furTip = gry ? 0xffcb6e : dr ? 0x8aceff : ash;
  m.ball(coat, 0, 0.065, 0.09, xw, 0.465, 0.493, 0, 22);
  m.ball(coat, 0, -0.063, 0.223, xw * 0.965, 0.339, 0.38, 0, 16);
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const z = 0.12 - 0.099 * i,
        y = 0.201 - 0.12 * i;
      m.lock(
        i % 2 ? furTip : coat,
        [s * 0.19, y + 0.164, z],
        [s * (xw + 0.038), y - 0.019, z - 0.063],
        [s * (xw + 0.15 - 0.013 * i), y - 0.32, z - 0.45],
        0.148,
        [0, 1, 0.3],
        0.69,
      );
    }
    // Deep-set almond eyes with separate pupils, catchlights and a brow ridge.
    const x = xw * 0.599,
      z = 0.475;
    m.ball(black, s * x, 0.102, z, 0.155, 0.066, 0.067, s * 0.285, 14);
    m.ball(eye, s * x, 0.102, z + 0.041, 0.094, 0.042, 0.055, s * 0.285, 14, 1.87);
    m.ball(black, s * (x - 0.002), 0.103, z + 0.098, 0.022, 0.037, 0.01, 0, 10);
    m.ball(0xffffff, s * (x - 0.037), 0.127, z + 0.092, 0.015, 0.016, 0.011, 0, 8, 2);
    m.tube(
      0x3b2c35,
      [
        [s * (x - 0.141), 0.097, 0.513],
        [s * (x + 0.015), 0.17, 0.542],
        [s * (x + 0.13), 0.193, 0.438],
      ],
      [0.019, 0.027, 0.009],
      6,
    );
    m.tube(
      dr ? 0x234177 : gry ? 0xb17835 : 0x697885,
      [
        [s * 0.075, 0.121, 0.552],
        [s * x, 0.197, 0.536],
        [s * (xw + 0.024), 0.262, 0.281],
      ],
      [0.038, 0.082, 0.01],
    );
    m.lock(
      gry ? 0xffde90 : dr ? frost : fur,
      [s * 0.076, 0.159, 0.558],
      [s * x, 0.261, 0.491],
      [s * (xw + 0.175), 0.359, 0.063],
      0.114,
      [0, 1, 0],
      0.68,
    );
    if (dr) {
      for (let k = 0; k < 3; k++) {
        const a = [s * (0.25 + 0.072 * k), 0.32 - 0.144 * k, 0.02],
          b = [s * (0.55 + 0.054 * k), 0.625 - 0.145 * k, -0.415],
          d = [s * (0.667 + 0.12 * k), 0.963 - 0.239 * k, -0.903];
        m.tube(k ? silver : 0x9fbde8, [a, b, d], [0.164 - k * 0.027, 0.117 - k * 0.027, 0.001], 9, 10);
        m.tube(0x2867b7, [a, b], [0.18, 0.096], 7, 4);
        m.tube(frost, [b, d], [0.133 - k * 0.033, 0.001], 5, 4);
      }
    } else if (bear) {
      m.ball(ash, s * 0.405, 0.395, -0.027, 0.212, 0.207, 0.132, s * 0.25, 14);
      m.ball(fur, s * 0.405, 0.412, 0.002, 0.194, 0.186, 0.13, s * 0.25, 14);
      m.ball(0x54454b, s * 0.426, 0.408, 0.09, 0.134, 0.122, 0.061, s * 0.25, 14);
    } else if (wolf) {
      m.lock(
        ash,
        [s * 0.21, 0.24, 0.018],
        [s * 0.33, 0.555, -0.055],
        [s * 0.483, 0.948, -0.194],
        0.191,
        [1, 0, 0],
        0.65,
      );
      m.lock(
        0x334c5a,
        [s * 0.252, 0.264, 0.122],
        [s * 0.349, 0.541, 0.066],
        [s * 0.47, 0.862, -0.114],
        0.133,
      );
      m.lock(jade, [s * 0.247, 0.325, 0.173], [s * 0.328, 0.542, 0.111], [s * 0.421, 0.703, 0.012], 0.048);
      for (let k = 0; k < 2; k++)
        m.tube(
          emerald,
          [
            [s * (0.177 + 0.141 * k), 0.021, 0.531],
            [s * (0.292 + 0.097 * k), -0.103, 0.495],
            [s * (0.379 + 0.101 * k), -0.127, 0.361],
          ],
          [0.032, 0.048, 0.001],
        );
    } else {
      for (let k = 0; k < 4; k++)
        m.lock(
          k % 2 ? gold : gild,
          [s * 0.091, 0.317, 0.026],
          [s * (0.212 + 0.079 * k), 0.53, -0.164],
          [s * (0.313 + k * 0.081), 0.796 - k * 0.106, -0.55],
          0.124,
        );
    }
  }
  if (gry) {
    // A hooked upper mandible with a separate biting lower bill.
    m.tube(
      0xf2a332,
      [
        [0, 0.028, 0.372],
        [0, 0.029, 0.635],
        [0, -0.009, 0.867],
        [0, -0.215, 0.946],
        [0, -0.304, 0.904],
      ],
      [0.239, 0.193, 0.123, 0.068, 0.003],
      16,
      14,
    );
    for (const s of sides) m.ball(0x70351c, 0.132 * s, 0.116, 0.719, 0.036, 0.023, 0.034);
    jaw.tube(
      0xb66019,
      [
        [0, -0.145, 0.365],
        [0, -0.171, 0.647],
        [0, -0.155, 0.856],
      ],
      [0.181, 0.12, 0.002],
      12,
    );
  } else {
    const depth = dr ? 1.068 : bear ? 0.759 : 0.864,
      width = dr ? 0.294 : bear ? 0.345 : 0.202;
    m.ball(coat, 0, 0.002, dr ? 0.62 : 0.562, width, dr ? 0.151 : 0.191, depth - 0.43, 0, 16);
    m.ball(dr ? 0x548ec5 : ivory, 0, -0.068, depth - 0.084, width, 0.137, 0.23, 0, 14);
    if (dr) {
      for (const s of sides) {
        m.ball(0x183350, s * 0.151, 0.012, 1.168, 0.048, 0.041, 0.048);
        m.lock(frost, [s * 0.04, 0.097, 0.697], [s * 0.094, 0.172, 0.759], [s * 0.117, 0.303, 0.726], 0.072);
      }
    } else {
      m.ball(0x151829, 0, 0.008, depth + 0.087, width * 0.697, 0.109, 0.139, 0, 16);
      for (const s of sides) m.ball(0x050713, s * width * 0.4, 0.024, depth + 0.194, 0.038, 0.032, 0.032);
    }
    jaw.ball(0x261a2a, 0, -0.175, depth - 0.18, width * 0.96, 0.084, dr ? 0.438 : 0.34);
    jaw.ball(dr ? 0x87cafa : ash, 0, -0.238, depth - 0.181, width * 0.94, 0.109, dr ? 0.434 : 0.34);
    for (const s of sides)
      for (let j = 0; j < (dr ? 4 : 2); j++) {
        const x = s * width * (0.726 + 0.076 * j),
          z = depth - 0.014 - 0.106 * j;
        m.tube(
          ivory,
          [
            [x, -0.116, z],
            [x, -0.226, z + 0.019],
            [x, -0.316 + 0.02 * j, z - 0.017],
          ],
          [0.053, 0.038, 0.002],
          8,
        );
      }
  }
  if (dr) {
    // Armoured nasal ridge and vented ice gills.
    for (let k = 0; k < 5; k++) {
      const z = 0.462 + 0.095 * k;
      m.gem(k % 2 ? 0x397dbe : 0x6caadc, 0, 0.241 - 0.02 * k, z, 0.156 - 0.013 * k, 0.087, 0.129);
    }
    for (const s of sides)
      for (let i = 0; i < 4; i++) {
        const y = 0.132 - i * 0.072;
        m.lock(
          i % 2 ? frost : 0x3168ae,
          [s * 0.294, y, 0.32],
          [s * 0.539, y - 0.014, 0.244],
          [s * (0.796 - 0.026 * i), y + 0.07 - 0.062 * i, -0.18],
          0.093,
          [0, 1, 0],
        );
      }
  }
  if (bear) {
    m.ball(0x25395f, 0, 0.394, 0.052, 0.383, 0.19, 0.465);
    m.ball(steel, 0, 0.43, 0.034, 0.351, 0.202, 0.462);
    for (const s of sides) {
      m.tube(
        gold,
        [
          [0, 0.161, 0.587],
          [s * 0.238, 0.289, 0.52],
          [s * 0.413, 0.355, 0.23],
        ],
        [0.042, 0.074, 0.031],
        9,
      );
      m.tube(
        silver,
        [
          [0, 0.311, 0.552],
          [s * 0.245, 0.427, 0.416],
          [s * 0.317, 0.522, 0.074],
        ],
        [0.061, 0.033, 0.014],
      );
      m.gem(gold, s * 0.167, 0.49, 0.329, 0.032, 0.032, 0.032);
    }
    m.gem(0x20385d, 0, 0.332, 0.536, 0.167, 0.275, 0.074);
    m.gem(gild, 0, 0.321, 0.57, 0.112, 0.198, 0.067);
    m.gem(frost, 0, 0.333, 0.621, 0.072, 0.119, 0.048, 1.47);
  }
  if (!bear) {
    const tone = dr ? silver : gold;
    for (const s of sides)
      m.tube(
        tone,
        [
          [0, 0.19, 0.543],
          [s * 0.122, 0.362, 0.443],
          [s * 0.365, 0.454, 0.088],
        ],
        [0.029, 0.046, 0.017],
      );
    m.gem(tone, 0, 0.345, 0.464, 0.118, 0.17, 0.052);
    m.gem(eye, 0, 0.352, 0.504, 0.071, 0.114, 0.037, 1.72);
  }
  // Split the headpiece along the brow and leave the eye line clear.
  for (const s of sides) {
    if (dr || gry) {
      const crest = [s * 0.273, 0.319, 0.322];
      m.tube(
        dr ? steel : gold,
        [crest, [s * 0.39, 0.438, 0.113], [s * 0.54, dr ? 0.816 : 0.578, -0.28]],
        [0.058, 0.089, 0.003],
        6,
      );
      m.gem(dr ? frost : ivory, ...crest, 0.049, 0.082, 0.059, 1.62);
    } else if (bear) {
      for (let i = 0; i < 3; i++) {
        const p = [s * (0.186 + i * 0.074), 0.378 + i * 0.029, 0.459 - 0.084 * i];
        m.gem(gild, ...p, 0.036, 0.045, 0.039);
      }
    }
  }
  const skull = m.build(parent, 'head', 0, dr ? 1.067 : bear ? 0.547 : 0.83, 1.045);
  if (dr || gry) {
    const charge = new Sculpt();
    charge.gem(dr ? frost : 0x90cfff, 0, 0, 0, 0.204, 0.203, 0.206, 3.2);
    charge.gem(0xf7ffff, 0, 0, 0.091, 0.123, 0.123, 0.151, 4.1);
    for (let i = 0; i < 6; i++) {
      const angle = (i * tau) / 6;
      charge.lock(
        dr ? 0x35bcff : gild,
        [0, 0, 0],
        [0.18 * sin(angle), 0.18 * cos(angle), 0.025],
        [0.344 * sin(angle + 0.24), 0.344 * cos(angle + 0.24), -0.103],
        0.034,
        [0, 0, 1],
        0.388,
      );
    }
    charge.build(skull, 'spark', 0, -0.24, dr ? 1.221 : 0.958);
  }
  const lower = jaw.build(skull, 'jaw');
  lower.geometry.translate(0, 0.14, -0.284);
  lower.position.set(0, -0.14, 0.284);
}

function pinion(body, id, s, team) {
  const m = new Sculpt(),
    dr = id === 16;
  if (dr) {
    const base = [0, 0.14, 0.026],
      elbow = [s * 0.58, 0.61, -0.52],
      wrist = [s * 1.13, 1.56, -0.69];
    m.tube(0x285891, [base, elbow, wrist], [0.22, 0.147, 0.109], 12, 9);
    m.tube(frost, [wrist, [s * 1.25, 1.867, -0.712], [s * 1.34, 2.112, -0.884]], [0.139, 0.072, 0.002], 6);
    const ends = [
      [s * 2.49, 1.28, -1.344],
      [s * 2.18, 0.557, -1.691],
      [s * 1.716, 0.19, -1.798],
      [s * 1.223, -0.038, -1.754],
      [s * 0.661, -0.285, -1.456],
      [s * 0.041, -0.227, -1.159],
    ];
    const fingers = ends.map(([x, y, z], k) => {
      const start = k === 5 ? base : wrist;
      return path([
        start,
        [lerp(start[0], x, 0.6), lerp(start[1], y, 0.6) + 0.167, lerp(start[2], z, 0.6) + 0.12],
        [x, y, z],
      ]);
    });
    for (let i = 0; i < ends.length; i++) {
      m.tube(
        i === 0 ? 0x93deff : 0x588fd5,
        fingers[i].points.map((p) => p.toArray()),
        [i === 0 ? 0.128 : 0.062, 0.053, 0.006],
        9,
        9,
      );
      if (i === 5) continue;
      m.patch(
        10,
        10,
        (u, v) => (v > 0.81 ? 0x6ccdf5 : i % 2 ? 0x4a89c5 : 0x3773a9),
        (u, v) => {
          const tip = 1 - (i === 0 ? 0.18 : 0.108) * sin(u * PI);
          const a = fingers[i].getPoint(v * tip),
            b = fingers[i + 1].getPoint(v * tip);
          const p = a.lerp(b, u);
          return [p.x, p.y, p.z + 0.097 * sin(PI * u) * v, 0.51 + v * 0.68 + 0.11 * cos(u * 4 * PI)];
        },
        false,
      );
      const [x, y, z] = ends[i];
      m.lock(
        silver,
        [x - s * 0.09, y + 0.04, z + 0.067],
        [x, y, z],
        [x + s * 0.142, y - 0.171, z - 0.174],
        0.06,
        [0, 1, 0],
      );
    }
    m.gem(steel, ...wrist, 0.208, 0.183, 0.16);
    m.gem(frost, wrist[0], wrist[1], wrist[2] + 0.11, 0.111, 0.153, 0.098, 1.65);
  } else {
    // Broad primary, secondary and covert feathers, each with a contrasting quill.
    const base = [0, 0.11, 0.04],
      elbow = [s * 0.668, 0.59, -0.295],
      wrist = [s * 1.177, 1.208, -0.47];
    m.tube(0x95582b, [base, elbow, wrist], [0.22, 0.15, 0.13], 10);
    for (let row = 0; row < 3; row++) {
      const n = row === 2 ? 8 : 11;
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1),
          k = row * 0.19;
        const a = [s * (0.16 + 1.01 * f), 0.22 + 0.94 * f, -0.254 * f + 0.068 * row];
        const d = [
          s * (0.375 + 2.025 * f ** 0.88 - k),
          -0.53 + 2.313 * f ** 1.5 + k * 0.62,
          -1.57 + 0.64 * f + 0.366 * row,
        ];
        const b = [s * (0.446 + 1.35 * f - k * 0.59), 0.11 + 1.22 * f ** 1.23, -0.884 + 0.34 * f + row * 0.2];
        const c =
          row === 0
            ? i % 2
              ? 0xb1712c
              : 0x90532a
            : row === 1
              ? i % 2
                ? 0xf7c169
                : 0xdd9240
              : i % 2
                ? ivory
                : 0xe5a44c;
        m.lock(c, a, b, d, row === 0 ? 0.194 : 0.155, [s * -0.442, 1, 0.26], 0.378);
        m.tube(row === 0 ? 0xffca70 : ivory, [a, [b[0], b[1], b[2] + 0.065], d], [0.017, 0.02, 0.002], 5, 5);
      }
    }
    m.tube(gold, [base, [s * 0.628, 0.803, -0.101], [s * 1.165, 1.212, -0.148]], [0.187, 0.123, 0.075], 9);
    for (let i = 0; i < 5; i++)
      m.lock(
        gild,
        [s * (0.21 + i * 0.18), 0.414 + i * 0.17, -0.015],
        [s * (0.115 + i * 0.21), 0.62 + i * 0.186, -0.086],
        [s * (0.16 + i * 0.25), 0.91 + i * 0.179, -0.237],
        0.08,
      );
    m.gem(gild, s * 0.631, 0.826, 0.002, 0.213, 0.251, 0.142);
    m.gem(team, s * 0.631, 0.831, 0.119, 0.124, 0.179, 0.081, 1.52);
  }
  m.build(body, 'wing' + s, s * 0.306, 0.469, 0.247);
}

function tail(body, id) {
  const m = new Sculpt(),
    dr = id === 16;
  if (id === 17) {
    m.ball(ash, 0, 0.03, -0.197, 0.18, 0.15, 0.21);
  } else if (id === 11) {
    m.tube(
      0xad6228,
      [
        [0, 0, 0],
        [0.11, -0.278, -0.574],
        [0.42, -0.26, -0.875],
        [0.649, 0.204, -1.064],
        [0.84, 0.274, -1.105],
      ],
      [0.136, 0.065, 0.067, 0.07, 0.048],
      9,
      19,
    );
    for (let i = 0; i < 5; i++)
      m.lock(
        i % 2 ? gold : 0x844329,
        [0.7, 0.25, -1.068],
        [0.925, 0.29 - i * 0.061, -1.115],
        [1.06 + i * 0.036, 0.14 - i * 0.083, -1.26],
        0.11,
        [0, 1, 0],
      );
  } else {
    const spine = dr
      ? [
          [0, 0, 0],
          [0, -0.368, -0.63],
          [0.21, -0.657, -1.33],
          [0.845, -0.694, -1.923],
          [1.274, -0.55, -2.068],
        ]
      : [
          [0, 0, 0],
          [0.065, 0.11, -0.546],
          [0.135, 0.628, -0.94],
          [0.35, 0.89, -1.197],
          [0.559, 1.071, -1.32],
        ];
    m.tube(
      dr ? 0x306399 : ash,
      spine,
      dr ? [0.354, 0.241, 0.154, 0.094, 0.025] : [0.14, 0.26, 0.321, 0.253, 0.01],
      14,
      17,
    );
    const line = path(spine);
    for (let i = 0; i < 10; i++) {
      const a = line.getPoint(i / 11),
        b = line.getPoint((i + 1) / 11);
      if (dr)
        m.lock(
          i % 2 ? silver : frost,
          a.toArray(),
          [b.x, b.y + 0.26 - i * 0.015, b.z],
          [b.x + 0.061, b.y + 0.485 - i * 0.022, b.z - 0.226],
          0.082,
          [1, 0, 0],
          0.81,
        );
      else
        for (const s of sides) {
          const k = i / 12;
          m.lock(
            i % 4 === 0 ? jade : i % 2 ? fur : 0xbbf5ee,
            [a.x, a.y, a.z],
            [a.x + s * 0.212, a.y - 0.064, a.z - 0.114],
            [b.x + s * 0.394 * (1 - k), b.y - 0.158 + k * 0.5, b.z - 0.46],
            0.171,
            [0, 1, 0],
            0.732,
          );
        }
    }
    if (dr) m.gem(frost, 1.263, -0.557, -2.09, 0.284, 0.124, 0.164);
  }
  m.build(body, 'tail', 0, 0.15, -1.171);
}

function leg(parent, id, s, front) {
  const m = new Sculpt(),
    calf = new Sculpt(),
    foot = new Sculpt(),
    gry = id === 11,
    dr = id === 16,
    bear = id === 17;
  const toe = gry && front,
    coat = gry ? 0xc17a37 : dr ? 0x366294 : fur,
    width = bear ? 0.345 : dr ? 0.283 : 0.259;
  const knee = front ? -0.213 : 0.266,
    r = width * (front ? 1 : 1.18);
  const hoof = toe ? 0xe3a039 : dr ? 0x7fa7cc : gry ? 0xe6a348 : ash;
  m.tube(
    coat,
    [
      [0, 0.05, 0],
      [0, -0.277, knee * 0.43],
      [0, -0.582, knee],
    ],
    [r, r * 0.95, r * 0.6],
    12,
  );
  m.ball(coat, 0, -0.013, 0.012, r * 1.19, r * 1.358, r * 1.11);
  m.ball(coat, 0, -0.332, knee * 0.57, r * 0.916, 0.307, r * 0.87);
  m.ball(hoof, 0, -0.566, knee, r * 0.709, 0.187, 0.167);
  if (bear) {
    const line = [
      [s * 0.319, 0.136, -0.109],
      [s * 0.354, -0.05, 0.039],
      [s * 0.322, -0.221, 0.097],
    ];
    m.tube(steel, line, [0.045, 0.039, 0.027]);
    m.tube(
      gold,
      line.map(([x, y, z]) => [x, y - 0.025, z + 0.029]),
      [0.03, 0.029, 0.021],
    );
  }
  for (let j = 0; j < 3; j++)
    m.lock(
      dr ? silver : coat,
      [s * r * 0.722, -0.044, -0.067],
      [s * r * 0.976, -0.13 - j * 0.09, -0.176],
      [s * r * 0.757, -0.258 - j * 0.11, -0.454 + knee * 0.53],
      0.113,
      [0, 1, 0.174],
      0.67,
    );
  const shinPath = [
    [0, 0, 0],
    [0, -0.256, front ? 0.049 : -0.206],
    [0, -0.545, -knee + 0.057],
  ];
  calf.tube(hoof, shinPath, [r * 0.694, width * 0.59, width * 0.445], 12, 7);
  if (bear || front) {
    calf.tube(
      bear ? steel : dr ? blue : id === 20 ? emerald : gold,
      [
        [0, -0.068, 0],
        [0, -0.271, front ? 0.049 : -0.206],
        [0, -0.36, front ? 0.111 : -0.23],
      ],
      [width * 0.79, width * 0.75, width * 0.71],
      11,
    );
    const cuff = bear ? gold : dr ? silver : id === 20 ? ash : gild;
    for (let j = 0; j < 2; j++) {
      const axis = front ? 0.41 : -0.54;
      const z = j ? (front ? 0.091 : -0.216) : front ? 0.012 : -0.028,
        y = j ? -0.315 : -0.102;
      const radius = j ? width * 0.742 : width * 0.794;
      // Close each lip against the greave, instead of detached metal hoops.
      calf.tube(
        cuff,
        [
          [0, y + 0.028, z - axis * 0.028],
          [0, y, z],
          [0, y - 0.036, z + axis * 0.036],
        ],
        [radius * 0.858, radius * 1.06, radius * 0.829],
        11,
        4,
      );
    }
    calf.gem(
      dr ? frost : bear ? silver : gry ? gild : jade,
      0,
      -0.209,
      front ? 0.074 + width * 0.694 : -0.01,
      0.081,
      0.137,
      0.061,
      1.45,
    );
  }
  const pad = toe ? 0.158 : width * 0.839;
  foot.ball(hoof, 0, 0.022, 0.048, pad, 0.152, pad * 1.17);
  for (let i = -1; i <= 1; i++) {
    const off = i * pad * 0.729,
      z = 0.25 - 0.04 * Math.abs(i);
    foot.ball(toe ? 0xf9b746 : coat, off, 0.004, z, pad * 0.479, 0.123, toe ? 0.189 : 0.148);
    foot.tube(
      dr ? ivory : 0x292335,
      [
        [off, 0.024, z + 0.066],
        [off, -0.008, z + 0.167],
        [off * 1.17, -0.106, z + (toe ? 0.271 : 0.238)],
      ],
      [0.077, 0.059, 0.003],
      7,
    );
  }
  const top = m.build(parent, 'leg' + s + front, s * (bear ? 0.537 : 0.425), 0, front ? 0.671 : -0.689);
  const mid = calf.build(top, 'shin' + s + front, 0, -0.582, knee);
  foot.build(mid, 'foot' + s + front, 0, -0.545, -knee + 0.057);
}

function arachne(parent, team) {
  const m = new Sculpt(),
    head = new Sculpt(),
    mandible = new Sculpt(),
    shell = 0x271339,
    bone = 0xe6d8b4;
  m.ball(shell, 0, 0.121, -0.316, 0.849, 0.679, 1.02, 0, 18);
  m.ball(plum, 0, 0.389, -0.67, 0.839, 0.907, 0.944, 0, 18);
  m.ball(shell, 0, 0.722, -0.733, 0.798, 0.673, 0.878, 0, 18);
  // A skeletal mask crowns the large, banded abdomen.
  m.ball(bone, 0, 0.923, -0.144, 0.504, 0.436, 0.211, 0, 15);
  m.ball(bone, 0, 1.165, -0.564, 0.519, 0.249, 0.463);
  for (const s of sides) {
    m.ball(black, s * 0.201, 1.025, 0.043, 0.184, 0.143, 0.079, s * 0.384);
    m.ball(violet, s * 0.201, 1.018, 0.11, 0.101, 0.064, 0.031, s * 0.324, 12, 2);
    for (let i = 0; i < 3; i++)
      m.tube(
        bone,
        [
          [s * (0.042 + i * 0.097), 0.877, 0.061],
          [s * (0.05 + i * 0.111), 0.679, 0.106],
        ],
        [0.081, 0.039],
      );
    for (let i = 0; i < 4; i++) {
      const z = -0.326 - i * 0.297;
      m.tube(
        i % 2 ? 0x754591 : 0xa143d1,
        [
          [0, 1.266 - 0.058 * i, z],
          [s * 0.541, 1.087 - 0.016 * i, z],
          [s * 0.81, 0.591, z - 0.025],
          [s * 0.721, 0.302, z - 0.076],
        ],
        [0.112, 0.111, 0.041, 0.008],
      );
      m.tube(
        bone,
        [
          [s * 0.529, 0.961, z],
          [s * 0.731, 1.157, z - 0.094],
          [s * 0.778, 1.387 - 0.069 * i, z - 0.19],
        ],
        [0.121, 0.065, 0.002],
      );
    }
    m.tube(
      bone,
      [
        [s * 0.315, 1.182, -0.381],
        [s * 0.564, 1.418, -0.587],
        [s * 0.613, 1.741, -0.85],
        [s * 0.489, 1.918, -0.997],
      ],
      [0.191, 0.121, 0.068, 0.001],
      10,
      11,
    );
    m.tube(
      gold,
      [
        [s * 0.31, 1.2, -0.363],
        [s * 0.455, 1.353, -0.482],
      ],
      [0.202, 0.176],
    );
  }
  m.gem(black, 0, 0.929, 0.088, 0.062, 0.081, 0.036);
  m.tube(
    bone,
    [
      [-0.276, 1.123, 0.069],
      [0, 1.07, 0.105],
      [0.276, 1.123, 0.069],
    ],
    0.041,
  );
  m.gem(violet, 0, 1.385, -0.454, 0.128, 0.233, 0.149, 1.73);
  head.ball(shell, 0, 0, 0, 0.645, 0.515, 0.623, 0, 18);
  head.ball(plum, 0, 0.234, 0.113, 0.593, 0.341, 0.493, 0, 18);
  for (const s of sides) {
    head.tube(
      0x8f61ad,
      [
        [s * 0.031, 0.441, 0.444],
        [s * 0.193, 0.329, 0.574],
        [s * 0.534, 0.189, 0.435],
        [s * 0.643, 0.07, 0.125],
      ],
      [0.071, 0.046, 0.056, 0.042],
    );
    head.lock(bone, [s * 0.428, 0.324, 0.124], [s * 0.616, 0.439, 0.064], [s * 0.766, 0.439, -0.156], 0.069);
  }
  head.gem(gold, 0, 0.478, 0.421, 0.132, 0.254, 0.092);
  head.gem(team, 0, 0.48, 0.492, 0.094, 0.191, 0.089, 1.49);
  for (const s of sides) {
    for (let k = 0; k < 4; k++) {
      const x = [0.179, 0.439, 0.268, 0.507][k] * s,
        y = [0.053, 0.121, 0.269, 0.307][k],
        z = [0.612, 0.481, 0.55, 0.36][k],
        r = k === 0 ? 0.157 : 0.087;
      head.ball(black, x, y, z, r * 1.26, r, r * 0.617, s * 0.351);
      head.ball(violet, x, y, z + r * 0.51, r, r * 0.73, r * 0.507, s * 0.351, 11, 1.93);
      head.ball(black, x, y, z + r, 0.021, 0.051, 0.012, s * 0.12, 9);
      head.ball(0xffe5ff, x - 0.027, y + 0.021, z + r, 0.024, 0.026, 0.021, 0, 7, 2);
    }
    head.tube(
      bone,
      [
        [s * 0.381, 0.382, 0.211],
        [s * 0.551, 0.612, 0.166],
        [s * 0.481, 0.947, -0.079],
      ],
      [0.124, 0.074, 0.002],
    );
    head.tube(
      steel,
      [
        [s * 0.408, -0.117, 0.262],
        [s * 0.649, -0.053, 0.592],
        [s * 0.642, -0.151, 0.901],
      ],
      [0.121, 0.101, 0.034],
    );
    head.tube(
      bone,
      [
        [s * 0.64, -0.121, 0.798],
        [s * 0.562, -0.202, 0.997],
        [s * 0.393, -0.29, 1.107],
      ],
      [0.085, 0.07, 0.002],
    );
    mandible.ball(plum, s * 0.228, -0.14, 0.551, 0.195, 0.217, 0.179);
    mandible.tube(
      ivory,
      [
        [s * 0.251, -0.147, 0.6],
        [s * 0.261, -0.324, 0.748],
        [s * 0.193, -0.507, 0.855],
        [s * 0.09, -0.513, 0.874],
      ],
      [0.14, 0.098, 0.057, 0.001],
    );
  }
  for (const s of sides) {
    m.tube(
      bone,
      [
        [0, 0.44, 0.385],
        [s * 0.282, 0.4, 0.51],
        [s * 0.625, 0.414, 0.248],
      ],
      [0.041, 0.064, 0.003],
      6,
    );
    m.gem(violet, s * 0.19, 0.442, 0.477, 0.047, 0.066, 0.055, 1.79);
  }
  const body = m.build(parent, 'body'),
    skull = head.build(body, 'head', 0, 0.108, 0.729);
  mandible.build(skull, 'jaw');
  for (const s of sides)
    for (let j = 0; j < 4; j++) {
      const upper = new Sculpt(),
        lower = new Sculpt();
      const k = 1.5 - j,
        x = s * [0.79, 1.178, 1.307, 0.973][j],
        y = [0.503, 0.687, 0.671, 0.522][j],
        z = k * 0.567;
      upper.tube(
        shell,
        [
          [0, 0, 0],
          [x * 0.521, 0.172, z * 0.62],
          [x, y, z],
        ],
        [0.223, 0.146, 0.126],
      );
      upper.tube(
        plum,
        [
          [x * 0.485, 0.164, z * 0.539],
          [x * 0.786, y * 0.83, z * 0.849],
          [x, y, z],
        ],
        [0.188, 0.123, 0.082],
      );
      upper.tube(
        bone,
        [
          [x * 0.546, 0.194, z * 0.619],
          [x * 0.678, y * 0.607, z * 0.729],
        ],
        [0.18, 0.119],
      );
      upper.tube(
        0xc98c49,
        [
          [x * 0.62, 0.248 + 0.097 * j, z * 0.707],
          [x * 0.682, y * 0.725, z * 0.755],
        ],
        [0.139, 0.119],
        9,
      );
      upper.ball(0x633072, x, y, z, 0.174, 0.156, 0.159);
      upper.gem(violet, x, y + 0.078, z, 0.112, 0.156, 0.114, 1.62);
      const foot = [s * 0.286, -1.117 - y, k * 0.23];
      lower.tube(
        bone,
        [
          [0, 0, 0],
          [s * 0.227, -0.55, k * 0.16],
          [s * 0.361, -0.877, k * 0.206],
        ],
        [0.14, 0.104, 0.065],
      );
      lower.tube(
        shell,
        [[s * 0.12, -0.32, k * 0.116], [s * 0.375, -0.895, k * 0.215], foot],
        [0.158, 0.11, 0.006],
        8,
        9,
      );
      lower.tube(
        violet,
        [
          [s * 0.206, -0.413, k * 0.132],
          [s * 0.399, -0.982, k * 0.231],
          [s * 0.34, -1.261, k * 0.245],
        ],
        [0.075, 0.036, 0.006],
      );
      lower.lock(
        bone,
        [0, 0.015, 0],
        [s * 0.16, 0.211, k * 0.147],
        [s * 0.224, 0.415, k * 0.26],
        0.097,
        [0, 0, 1],
        0.84,
      );
      const thigh = upper.build(body, 'leg' + s + j, 0.44 * s, 0, k * 0.369);
      lower.build(thigh, 'claw' + s + j, x, y, z);
    }
}

function sculpt(id, team) {
  const root = new T.Group(),
    faction = team ? 0xc22339 : 0x2363bc;
  if (id === 18) arachne(root, faction);
  else {
    const m = new Sculpt();
    breast(m, id, faction);
    const body = m.build(root, 'body');
    face(body, id);
    tail(body, id);
    for (const s of sides) {
      if (id === 16 || id === 11) pinion(body, id, s, faction);
      for (const front of [false, true]) leg(root, id, s, front);
    }
  }
  root.scale.setScalar({ 11: 0.933, 16: 0.943, 17: 1.13, 18: 0.962, 20: 1.013 }[id]);
  return root;
}

function ease(t, lo, hi) {
  const f = Math.min(1, Math.max(0, (t - lo) / (hi - lo)));
  return f * f * (3 - 2 * f);
}
const pulse = (t, lo, peak, end) => ease(t, lo, peak) * (1 - ease(t, peak, end));
const safeCos = (x) => Math.acos(Math.max(-1, Math.min(x, 1)));

// Solve the sagittal two-bone chain for a level paw on each stance phase.
// The rear knee bends opposite to the foreleg, even while rearing and pouncing.
function paw(upper, front, y, z, tilt) {
  const lower = upper.children[0],
    foot = lower.children[0];
  const restA = front ? -0.213 : 0.266,
    restB = 0.057 - restA;
  const a = Math.hypot(0.582, restA),
    b = Math.hypot(0.545, restB);
  const d = Math.max(0.13, Math.hypot(y, z)),
    dir = Math.atan2(z, y);
  const bend = front ? -1 : 1;
  const thigh = dir + bend * safeCos((a * a + d * d - b * b) / (2 * d * a));
  const shin = dir - bend * safeCos((b * b + d * d - a * a) / (2 * d * b));
  upper.rotation.x = Math.atan2(restA, 0.582) - thigh;
  lower.rotation.x = Math.atan2(restB, 0.545) - shin - upper.rotation.x;
  foot.rotation.x = tilt - upper.rotation.x - lower.rotation.x;
}

function bind(root, id) {
  const figure = root.children[0];
  const get = (name) => figure.getObjectByName(name);
  const body = get('body'),
    head = get('head'),
    jaw = get('jaw'),
    tail = get('tail');
  const spider = id === 18,
    bear = id === 17,
    spark = get('spark');
  const limbs = [],
    wings = [];
  for (const s of sides) {
    const wing = get('wing' + s);
    if (wing) wings.push({ s, wing });
    for (const j of spider ? [0, 1, 2, 3] : [false, true]) {
      const top = get('leg' + s + j);
      limbs.push({ s, j, top, ankle: top.children[0] });
    }
  }
  root.userData.tip = (out, off) => {
    if (spark) return spark.getWorldPosition(out);
    if (bear) {
      const claw = get('foot' + (off ? -1 : 1) + true);
      return claw.localToWorld(out.set(0, -0.039, 0.457));
    }
    return head.localToWorld(out.set((off ? -1 : 1) * (spider ? 0.54 : 0.145), -0.131, spider ? 1 : 0.948));
  };
  root.userData.animate = (t, moving, age = Infinity, e) => {
    const death = t - (e?.deathTime ?? Infinity),
      fall = ease(death, 0.054, 0.667),
      alive = 1 - fall;
    const cast = t - (e?.castTime ?? -Infinity),
      chant = alive * pulse(cast, 0, 0.261, 0.972);
    const effect = e?.castEffect;
    const plunge = effect === 'talon' || effect === 'swoop' ? alive * pulse(cast, 0, 0.18, 0.462) : 0;
    const roar = effect === 'howl' || effect === 'roar' || effect === 'wolfshape' ? chant : 0;
    const unleash =
      effect === 'mountain' || effect === 'stormwings' || effect === 'polarstorm'
        ? alive * pulse(cast, 0.053, 0.4, 1.26)
        : 0;
    const hit = t - (e?.hitTime ?? e?.deathTime ?? -Infinity);
    const angle = (e?.hitAngle ?? root.rotation.y) - root.rotation.y;
    const force = alive * (0.43 + 0.57 * (e?.hitForce ?? 0.5));
    const kick = force * pulse(hit, 0, 0.07, 0.257);
    const catchWeight = force * pulse(hit, 0.067, 0.172, 0.424);
    const stagger = cos(angle) * (kick - 0.24 * catchWeight);
    const sideHit = sin(angle) * (kick - 0.29 * catchWeight);
    const recoil = alive * pulse(age, 0, 0.122, 0.231),
      bite = alive * pulse(age, 0.114, 0.239, 0.549);
    const swing = alive * pulse(age, 0.033, 0.177, 0.372);
    // Lead with the striking limb, then let the heavy parts carry on
    // after contact. These curves leave projectile release unchanged.
    const follow = alive * pulse(age, 0.231, 0.349, 0.616);
    const snap = alive * pulse(age, 0.15, 0.237, 0.343);
    const twist = bear ? 0.254 * recoil - 0.239 * snap - 0.187 * follow : 0;
    const sign = (e?.id ?? 1) % 2 === 1 ? 1 : -1;
    const stunned = e?.stun > t ? alive * ease(e.stun - t, 0.01, 0.24) : 0;
    if (spark) {
      const power = alive * pulse(age, 0, 0.172, 0.297);
      spark.visible = power > 0.015;
      spark.scale.setScalar(power * (0.81 + 0.21 * sin(t * 36)));
      spark.rotation.z = t * 8.2;
    }
    const up = 0.635 * plunge + 0.234 * unleash + 0.16 * roar;
    const bow = 0.222 * roar + 0.142 * unleash - 0.221 * plunge;
    figure.position.y = plunge * 0.364;
    const travel = moving && death < 0 ? 1 : 0;
    const speed = t * (bear ? 8.07 : spider ? 11.56 : 9.44);
    const breath = sin(2.37 * t) * alive;
    const stride = travel * sin(speed),
      bob = travel * 0.051 * Math.cos(2 * speed);
    const height =
      (spider ? 1.114 : 1.239) +
      0.026 * breath +
      bob +
      0.12 * chant +
      0.102 * recoil -
      0.11 * bite -
      0.485 * fall -
      0.131 * stunned -
      0.133 * catchWeight -
      (spider ? 0.15 : bear ? 0.106 : 0.052) * follow +
      up;
    body.position.set(
      0.037 * stride + 0.243 * sign * fall - 0.126 * sideHit,
      height,
      -0.169 * recoil + 0.292 * bite - 0.136 * stagger,
    );
    body.rotation.set(
      -0.112 * chant -
        bow +
        0.061 * stunned +
        0.057 * stride +
        0.164 * bite -
        0.107 * recoil -
        0.153 * stagger +
        0.183 * fall,
      0.035 * stride - 0.121 * sign * recoil + 0.083 * sign * bite,
      0.024 * stride + 0.055 * stagger + sign * (spider ? 0.3 : 1.42) * fall,
    );
    head.rotation.set(
      -0.102 -
        0.321 * roar +
        0.293 * stunned +
        0.024 * breath -
        0.19 * recoil +
        0.111 * bite -
        0.363 * chant -
        0.191 * stagger +
        0.337 * fall,
      0.082 * sin(1.348 * t) * alive - 0.072 * stride + 0.162 * sign * swing,
      0.033 * breath + 0.123 * stagger + 0.28 * sign * fall,
    );
    head.position.z = (spider ? 0.729 : 1.045) + 0.172 * bite - 0.085 * recoil;
    jaw.rotation.x =
      0.013 + 0.013 * breath + (spider ? 0.329 : 0.428) * swing + 0.221 * chant + 0.216 * roar + 0.049 * fall;
    body.rotation.y += twist - 0.168 * sideHit;
    body.rotation.z += 0.223 * sideHit + 0.447 * twist;
    body.rotation.x += 0.076 * follow - (bear ? 0.131 : 0.064) * recoil;
    head.rotation.z += 0.115 * sideHit - 0.88 * twist;
    head.rotation.y += 0.34 * sideHit - 0.61 * twist;
    head.rotation.x += 0.146 * catchWeight;
    if (spider) {
      head.position.z += 0.244 * snap - 0.129 * recoil;
      jaw.rotation.x += 0.327 * recoil - 0.195 * snap;
      head.rotation.x += 0.132 * follow;
    } else if (spark) {
      head.rotation.x += id === 16 ? -0.16 * recoil + 0.088 * follow : 0.132 * snap - 0.14 * follow;
      jaw.rotation.x += id === 16 ? 0.19 * bite : -0.208 * snap;
    } else if (!bear) {
      head.position.z += 0.219 * snap;
      head.rotation.y += sign * 0.28 * (recoil - follow);
      jaw.rotation.x -= 0.301 * snap;
    }
    if (tail) {
      tail.rotation.y =
        -0.386 * follow + 0.273 * sideHit + 0.197 * sin(2.067 * t) * alive + 0.171 * stride + 0.327 * bite;
      tail.rotation.x = 0.093 * breath + 0.241 * chant + 0.089 * stride - 0.579 * fall;
    }
    for (const { s, wing } of wings) {
      wing.rotation.z =
        s *
        (0.196 * unleash -
          0.086 * plunge +
          0.033 * breath +
          0.218 * travel * sin(speed * 0.5) -
          0.339 * bite +
          0.231 * chant +
          (id === 11 ? 0.335 : 0.22) * recoil +
          0.183 * follow +
          0.127 * catchWeight -
          0.111 * fall);
      wing.rotation.y =
        s * (0.14 + 0.068 * sin(1.82 * t) * alive + 0.074 * stride - 0.213 * chant + 0.92 * fall);
      wing.scale.set(1 - 0.59 * fall, 1 - 0.42 * fall, 1);
      wing.rotation.x = 0.042 * breath - 0.055 * stride + 0.131 * bite - 0.792 * fall;
    }
    for (const { s, j, top, ankle } of limbs) {
      if (spider) {
        const phase = speed + j * PI * 0.875 + (s < 0 ? PI : 0);
        const lift = Math.max(0, sin(phase)) * travel;
        const reach = j === 0 ? chant * 0.411 + 0.362 * swing - 0.198 * follow : j === 1 ? 0.172 * recoil : 0;
        top.rotation.y = -s * (0.229 * cos(phase) * travel + 0.064 * breath + 0.153 * bite);
        if (j === 0) top.rotation.y += s * (0.239 * recoil - 0.372 * snap);
        top.rotation.z = s * (0.213 * lift + reach + 0.037 * breath - 0.43 * fall);
        ankle.rotation.z = s * (-0.147 * lift + 0.319 * swing * (j === 0 ? 1 : 0) + 1.871 * fall);
        continue;
      }
      const phase = speed + (j ? 0 : PI + 0.339) + (s < 0 ? PI : 0);
      const lift = Math.max(0, sin(phase)) * travel;
      const slash = j && s === (bear ? 1 : sign) ? swing * (bear ? 0.604 : spark ? 0.149 : 0.344) : 0;
      const h = height - (j ? 1 : -1) * body.rotation.x * 0.604;
      top.position.y = h;
      top.position.z = (j ? 0.671 : -0.689) + body.position.z;
      top.rotation.z = s * (0.025 * lift + 0.238 * slash + 0.493 * fall) + 0.667 * sign * fall;
      if (bear && j && s === 1) {
        top.rotation.z += 0.282 * recoil - 0.37 * follow;
        top.rotation.y = 0.31 * recoil - 0.281 * snap - 0.43 * follow;
      }
      const distance = h - 0.125 - 0.241 * lift - slash - (j ? 0.188 : 0) * chant - 0.447 * plunge;
      const forward =
        0.057 -
        0.385 * cos(phase) * travel -
        body.position.z +
        (j ? 0.204 : 0) * bite +
        0.753 * slash +
        (bear && j && s === 1 ? 0.469 * snap + 0.148 * follow : 0) +
        (j ? 0.322 : -0.282) * plunge;
      paw(top, j, distance, forward, 0.241 * lift - 0.53 * slash + 0.918 * fall);
    }
  };
  root.userData.animate(0, false);
}

export function makeBeastHero(id, team = 0, atlas) {
  if (![11, 16, 17, 18, 20].includes(id)) return null;
  useFinish(atlas);
  const key = id + '/' + team;
  if (!templates.has(key)) templates.set(key, sculpt(id, team));
  const root = new T.Group();
  root.add(templates.get(key).clone());
  bind(root, id);
  return root;
}
