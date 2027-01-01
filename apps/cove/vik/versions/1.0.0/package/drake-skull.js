import { keratin } from './drake-grain.js';
import { Color } from './three.js';
import { clay, group, v } from './sculpt.js';
import { carve } from './drake-hide.js';
const { sin, cos, abs, min, max, PI } = Math;
const shell = 0x733123,
  basalt = 0x241d23,
  lip = 0x3a1f23,
  ridge = 0x8e4226,
  iron = 0x532623,
  umber = 0x422928;
const sides = [-1, 1];

// Restrict each iris to an almond-shaped corneal cap. Radial streaks,
// a dark limbal ring and a deep, narrow pupil remain legible up close.
function eyeAt(skull, s) {
  const orbit = group(skull, s * 1.113, 0.416, -1.591);
  orbit.rotation.y = s * 0.714;
  orbit.rotation.x = -0.277;
  const lids = clay(orbit),
    eye = clay(orbit, true);
  lids.oval(0, 0, 0, 0.196, 0.238, 0.535, 0x180e12, 18);
  const rings = [0, 0.28, 0.59, 0.78, 0.92, 1],
    pupil = new Color(0x160c09);
  let prev;
  for (const r of rings) {
    const ids = [];
    for (let i = 0; i < 52; i++) {
      const a = (i * PI) / 26,
        u = cos(a),
        h = sin(a);
      const color = new Color(0xff9517).lerp(new Color(0xffed83), min(1, 1 - r + 0.2 * h));
      if (r > 0.75) color.lerp(new Color(0xbb3a02), min(1, (r - 0.75) * 4));
      const pos = v(s * (0.242 - 0.065 * r * r), 0.174 * h * r, -0.073 + 0.225 * u * r);
      ids.push(eye.point(pos, color, 0.82 + 0.148 * sin(i * 51.1) + 0.095 * cos(i * 19.14)));
    }
    if (prev) for (let j = 0; j < 52; j++) eye.quad(prev[j], ids[j], prev[(j + 1) % 52], ids[(j + 1) % 52]);
    prev = ids;
  }
  eye.oval(s * 0.238, 0, -0.083, 0.016, 0.173, 0.041, pupil, 14);
  eye.oval(s * 0.249, 0.082, -0.134, 0.009, 0.021, 0.031, 0xfff4cd);
  eye.oval(s * 0.244, 0.061, -0.169, 0.007, 0.009, 0.01, 0xffecb5);
  lids.tube(
    [
      [s * 0.05, 0, -0.494, 0.017],
      [s * 0.139, -0.129, -0.234, 0.069, 0.057],
      [s * 0.157, -0.191, 0, 0.072, 0.052],
      [s * 0.13, -0.128, 0.273, 0.091, 0.071],
      [s * 0.061, 0.012, 0.533, 0.024],
    ],
    ridge,
    umber,
    11,
    3,
  );
  lids.tube(
    [
      [s * 0.079, 0.002, -0.45, 0.014],
      [s * 0.193, 0.108, -0.157, 0.064],
      [s * 0.171, 0.173, 0.096, 0.061],
      [s * 0.095, 0.131, 0.327, 0.052],
      [s * 0.041, 0.027, 0.51, 0],
    ],
    iron,
    basalt,
  );
  keratin(lids.end());
  const iris = eye.end();
  iris.name = 'Drake eye';
  return { orbit, iris };
}

function fang(b, x, y, z, r, len) {
  const tip = new Color(0xead8b7),
    base = new Color(0x613325);
  b.tube(
    [
      [x, y, z, r],
      [x, y + 0.34 * len, z - 0.025, r * 0.93],
      [x * 0.984, y + 0.76 * len, z + 0.018, r * 0.46],
      [x * 0.96, y + len, z + 0.059, 0],
    ],
    lip,
    lip,
    9,
    2,
    { color: (t) => base.clone().lerp(tip, min(1, t * 1.63)) },
  );
}

// A broad wedge of bone over the cheek. Smaller, separate shields
// overlap the long plates rather than ending in an even fringe.
function shield(b, s, x, y, z, w, h, l, dy, dz, tint) {
  const path = [
    [x - 0.13 * w, y, z, 0.13 * w, 0.21 * h],
    [x, y + 0.26 * dy, z + 0.17 * dz, 0.62 * w, 0.77 * h],
    [x + l * 0.42, y + 0.49 * dy, z + 0.44 * dz, w, h],
    [x + l * 0.78, y + 0.78 * dy, z + 0.79 * dz, 0.43 * w, 0.311 * h],
    [x + l, y + dy, z + dz, 0.005, 0.005],
  ];
  for (const p of path) p[0] *= s;
  const c = new Color(tint),
    root = new Color(0x311b1c),
    worn = new Color(0xb58158);
  b.tube(path, tint, basalt, 10, 3, {
    side: [s, 0, 0],
    ridges: 0.078,
    color: (t, a, k) =>
      root
        .clone()
        .lerp(c, min(1, 0.23 + t * 1.34))
        .lerp(worn, 0.54 * t ** 6),
    light: (t, a, k) => 0.82 + 0.24 * k + 0.12 * cos(a * 11 + t * 3) + 0.147 * sin(12 * t + a),
  });
}

export function head(parent, horn) {
  const skull = group(parent, 0, 3.69, -3.83);
  const b = clay(skull),
    eyes = [];
  skull.name = 'Drake head';
  skull.scale.set(0.887, 0.862, 0.886);
  carve(
    skull,
    [
      [0, 0.021, -3.946, 0.002, 0.002],
      [0, 0.113, -3.832, 0.449, 0.32],
      [0, 0.18, -3.52, 0.676, 0.416],
      [0, 0.187, -3.13, 0.758, 0.417],
      [0, 0.183, -2.57, 0.665, 0.361],
      [0, 0.189, -2.02, 0.846, 0.444],
      [0, 0.253, -1.48, 1.057, 0.547],
      [0, 0.34, -0.85, 1.303, 0.806],
      [0, 0.39, -0.18, 1.453, 0.933],
      [0, 0.31, 0.48, 1.324, 0.93],
      [0, 0.28, 1.03, 0.994, 0.738],
      [0, 0.257, 1.58, 0.131, 0.32],
    ],
    'skull',
  );
  b.tube(
    [
      [0, -0.155, -3.86, 0.022, 0.025],
      [0, -0.173, -3.48, 0.581, 0.193],
      [0, -0.194, -2.43, 0.613, 0.185],
      [0, -0.146, -1.52, 0.807, 0.291],
      [0, -0.028, -0.378, 1.22, 0.435],
      [0, 0, 0.142, 0.271, 0.091],
    ],
    0x321316,
    0x240f12,
    15,
    3,
  );
  // Midline shield and a broken row of nasal scutes.
  b.tube(
    [
      [0, 0.179, -3.894, 0.001],
      [0, 0.59, -3.52, 0.167, 0.114],
      [0, 0.568, -2.84, 0.156, 0.084],
      [0, 0.724, -1.93, 0.275, 0.121],
      [0, 1.098, -0.82, 0.336, 0.175],
      [0, 1.304, 0.052, 0.224, 0.121],
      [0, 1.245, 0.96, 0],
    ],
    shell,
    iron,
    15,
    4,
    { ridges: 0.11 },
  );
  for (let i = 0; i < 7; i++) {
    const t = i / 6,
      h = 0.55 + 0.055 * cos(t * 5.9) + 0.55 * t ** 2.15,
      z = -3.49 + 2.57 * t;
    b.tube(
      [
        [0, h - 0.125, z - 0.24, 0.198, 0.083],
        [0, h + 0.062, z, 0.164 + t * 0.124, 0.103],
        [0, h + 0.116 + 0.139 * t, z + 0.292, 0],
      ],
      i % 2 ? 0x723c2d : 0x85452d,
      iron,
      9,
      3,
    );
  }
  for (const s of sides) {
    const X = (x) => s * x;
    eyes.push(eyeAt(skull, s));
    // Recessed nostril surrounded by a fleshy, asymmetric rim.
    const nose = group(skull, X(0.522), 0.308, -3.638);
    nose.rotation.y = s * 0.675;
    nose.rotation.z = s * 0.31;
    nose.scale.set(0.744, 0.493, 0.873);
    const snout = clay(nose);
    snout.oval(0.013 * s, 0, 0, 0.157, 0.129, 0.267, 0x120d10, 14);
    snout.tube(
      [
        [X(0.04), -0.083, -0.309, 0.031],
        [X(0.078), 0.121, -0.208, 0.084],
        [X(0.089), 0.17, 0.062, 0.093],
        [X(0.054), 0.101, 0.262, 0.083],
        [0, -0.006, 0.412, 0.012],
      ],
      ridge,
      iron,
      14,
      4,
      { ridges: 0.084 },
    );
    keratin(snout.end());
    b.tube(
      [
        [X(0.103), -0.051, -3.873, 0.012],
        [X(0.396), -0.08, -3.791, 0.129],
        [X(0.673), -0.035, -3.35, 0.126],
        [X(0.695), -0.103, -2.64, 0.119],
        [X(0.855), -0.029, -2.11, 0.134],
        [X(1.112), 0.024, -1.42, 0.157],
        [X(1.294), 0.104, -0.81, 0.272],
        [X(1.325), 0.148, -0.13, 0.326],
      ],
      shell,
      lip,
      12,
      4,
      { ridges: 0.046 },
    );
    // Broken lip scales and oblique folds sweeping back to the eye.
    for (let i = 0; i < 11; i++) {
      const f = i / 10;
      const x = 0.614 + 0.44 * f ** 3 + 0.017 * sin(i);
      const z = -3.536 + f * 2.012;
      b.tube(
        [
          [X(x - 0.13), 0.193, z - 0.076, 0.017],
          [X(x), 0.144, z, 0.121, 0.102],
          [X(x + 0.112), 0.146 + 0.087 * f, z + 0.134, 0.091, 0.072],
          [X(x + 0.172), 0.19 + 0.097 * f, z + 0.321, 0],
        ],
        i % 3 === 1 ? 0x82442c : 0x6c3024,
        iron,
        8,
        2,
        { ridges: 0.139 },
      );
    }
    // Forward-canted brow, a deep orbit, and a thickened zygomatic arch.
    b.tube(
      [
        [X(0.572), 0.43, -2.41, 0.055],
        [X(0.861), 0.527, -1.972, 0.182, 0.146],
        [X(1.128), 0.648, -1.635, 0.219, 0.157],
        [X(1.192), 0.862, -1.121, 0.312, 0.213],
        [X(1.263), 1.139, -0.547, 0.284, 0.225],
        [X(1.463), 1.346, 0.146, 0.163, 0.203],
        [X(1.676), 1.639, 0.778, 0],
      ],
      0x6e2819,
      iron,
      13,
      5,
      { ridges: 0.132 },
    );
    b.tube(
      [
        [X(0.807), 0.521, -2.012, 0.028],
        [X(1.172), 0.591, -1.682, 0.082],
        [X(1.362), 0.754, -1.27, 0.09],
        [X(1.526), 0.873, -0.784, 0.081],
        [X(1.746), 1.256, -0.102, 0],
      ],
      ridge,
      lip,
      10,
      3,
    );
    for (let j = 0; j < 5; j++) {
      const f = j / 4;
      shield(
        b,
        s,
        0.69 + 0.353 * f,
        0.581 + 0.68 * f,
        -1.8 + f * 1.74,
        0.206,
        0.159,
        0.172 + 0.21 * f,
        0.279 + 0.325 * f,
        0.68 + 0.302 * f,
        j % 2 ? shell : ridge,
      );
    }
    for (let j = 0; j < 4; j++) {
      const f = j / 3;
      shield(
        b,
        s,
        1.032 + 0.29 * f,
        0.104 + 0.032 * f,
        -1.636 + f * 0.815,
        0.186,
        0.188,
        0.321 + 0.198 * f,
        0.144 + 0.351 * f,
        0.672 + 0.38 * f,
        j % 2 ? shell : 0x89412c,
      );
    }
    // Scars and a cheek spur give a side view a harder silhouette.
    horn(
      b,
      [
        [X(1.207), 0.243, -0.733, 0.245, 0.28],
        [X(1.447), 0.309, -0.223, 0.251, 0.196],
        [X(1.944), 0.256, 0.63, 0.144, 0.115],
        [X(2.491), 0.247, 1.435, 0],
      ],
      0x997047,
    );
    // The two crown blades have different wear at the tips. Their
    // bases disappear into the bone shields behind the eye.
    horn(
      b,
      [
        [X(0.887), 0.798, -0.503, 0.537, 0.479],
        [X(1.112), 1.169, 0.056, 0.502, 0.464],
        [X(1.417), 1.418, 0.805, 0.388, 0.369],
        [X(2.003), 1.638, 1.731, 0.324, 0.268],
        [X(2.453), 1.988, 2.542, 0.182, 0.144],
        [X(2.616), 2.897 + 0.17 * s, 3.426 + 0.198 * s, 0],
      ],
      0xd0aa76,
    );
    horn(
      b,
      [
        [X(1.169), 0.462, -0.514, 0.343],
        [X(1.45), 0.681, 0.073, 0.326],
        [X(1.907), 0.784, 0.905, 0.217],
        [X(2.486), 0.892, 1.694, 0.129],
        [X(2.938), 1.143, 2.404, 0],
      ],
      0x987154,
    );
    for (let row = 0; row < 3; row++) {
      const f = row / 2;
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        shield(
          b,
          s,
          1.247 + 0.139 * cos(3 * t) - 0.131 * f,
          0.632 - 0.719 * f + 0.043 * sin(i),
          -0.721 + 0.994 * t,
          0.203 - 0.038 * t,
          0.203,
          0.32 + 0.301 * t,
          0.21 - 0.534 * f,
          0.83 + 0.586 * t + 0.178 * cos(6 * t + row * 4),
          row === 1 ? 0x6d3023 : shell,
        );
      }
    }
    for (let k = 0; k < 16; k++) {
      const t = k / 15;
      fang(
        b,
        X(0.585 + 0.379 * t ** 3),
        -0.094,
        -3.593 + 2.28 * t,
        0.062 + 0.02 * sin(7.1 * k),
        -(k === 2 || k === 10 ? 0.319 : 0.137 + 0.061 * cos(4.31 * k)),
      );
    }
    for (let j = 0; j < 3; j++)
      fang(b, X(0.086 + 0.157 * j), -0.064, -3.802 + 0.062 * j, 0.066, -0.107 - 0.043 * j);
  }
  keratin(b.end());

  const jaw = group(skull, 0, -0.225, -0.297),
    q = clay(jaw);
  q.tube(
    [
      [0, -0.132, -3.567, 0.001, 0.003],
      [0, -0.129, -3.33, 0.473, 0.261],
      [0, -0.201, -3.012, 0.578, 0.347],
      [0, -0.211, -2.535, 0.631, 0.286],
      [0, -0.185, -1.823, 0.694, 0.275],
      [0, -0.148, -1.054, 0.974, 0.335],
      [0, -0.084, -0.208, 1.291, 0.482],
      [0, -0.017, 0.56, 0.789, 0.386],
      [0, 0, 0.913, 0.124, 0.131],
    ],
    0x481b20,
    0x784432,
    20,
    4,
  );
  q.oval(0, 0.085, -1.913, 0.567, 0.071, 1.263, 0x712930, 13);
  for (const s of sides) {
    q.tube(
      [
        [s * 0.389, -0.083, -3.362, 0.075],
        [s * 0.629, -0.103, -2.961, 0.168],
        [s * 0.626, -0.119, -2.361, 0.165],
        [s * 0.874, -0.066, -1.32, 0.214],
        [s * 1.122, 0.069, -0.659, 0.267],
        [s * 1.369, 0.003, -0.061, 0.317],
        [s * 1.656, -0.229, 0.597, 0],
      ],
      0x713323,
      0x472c26,
      12,
      4,
    );
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      shield(
        q,
        s,
        0.492 + 0.643 * t ** 2,
        -0.221 + 0.108 * t,
        -3.168 + 2.782 * t,
        0.171,
        0.144,
        0.147 + 0.146 * t,
        -0.109,
        0.428 + 0.265 * t,
        i % 3 ? 0x885135 : 0x9d6243,
      );
    }
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      fang(q, s * (0.583 + 0.273 * t ** 2), 0.006, -3.15 + 2.207 * t, 0.057, 0.181 + 0.057 * cos(1.8 * i));
    }
  }
  keratin(q.end());
  const throatGlow = group(jaw, 0, 0.213, -1.201),
    ember = clay(throatGlow, true);
  ember.oval(0, 0.273, 0, 0.592, 0.389, 0.191, 0xd73b13, 16);
  ember.oval(0, 0.191, -0.124, 0.373, 0.264, 0.119, 0xff9936, 16);
  ember.end();
  const muzzle = group(skull, 0, -0.477, -3.969);
  return { skull, jaw, muzzle, throatGlow, eyes };
}
