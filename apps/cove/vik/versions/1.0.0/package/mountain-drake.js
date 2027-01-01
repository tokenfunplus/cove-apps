import { keratin } from './drake-grain.js';
import { head } from './drake-skull.js';
import { articulate } from './drake-wing.js';
import { carve } from './drake-hide.js';
import { CatmullRomCurve3, Color } from './three.js';
import { clay, group, shadow, v } from './sculpt.js';
const { sin, cos, PI, max, min, abs } = Math;
const deep = 0x261b1c,
  black = 0x100d11,
  scale = 0x532923,
  jade = 0x944027,
  slate = 0x793627,
  bone = 0xe5cfac,
  throat = 0x896248,
  copper = 0x875037;
const sides = [-1, 1];
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const mix = (from, to, t) => from + (to - from) * t;
function horn(b, pts, tip = bone) {
  const root = new Color(0x221e21),
    mid = new Color(0x52352a),
    rim = new Color(tip);
  const long = pts[0][3] > 0.235;
  b.tube(pts, deep, deep, long ? 25 : 11, long ? 15 : 4, {
    ridges: 0.049,
    ripple: 0.027,
    color: (t) =>
      root
        .clone()
        .lerp(mid, min(1, t * 1.57))
        .lerp(rim, max(0, (t - 0.44) / 0.56) ** 1.45),
    light: (t, c, s) =>
      1 + 0.144 * cos(55 * t + 2 * c) + 0.156 * sin(17 * s + t * 4) + 0.088 * cos(t * 113),
  });
}
function crest(b, x, y, z, l, s = 0) {
  b.tube(
    [
      [x, y - 0.16, z, 0.17 * l, 0.32 * l],
      [x + s * l * 0.15, y + 0.33 * l, z + 0.21 * l, 0.143 * l, 0.21 * l],
      [x + s * l * 0.35, y + 0.72 * l, z + 0.58 * l, 0.079 * l, 0.12 * l],
      [x + s * l * 0.45, y + l, z + 1.21 * l, 0],
    ],
    deep,
    slate,
    8,
    2,
    { color: (t, c) => (t > 0.8 ? 0x856752 : c < -0.74 ? deep : scale) },
  );
}
function wing(parent, s) {
  const g = group(parent, s * 1.54, 1.09, -1.62),
    b = clay(g);
  const a = [0, 0, 0],
    elbow = [s * 3.38, 1.46, 1.15],
    wrist = [s * 6.6, 2.71, -2.69];
  const tips = [
    [s * 15.8, 0.5, 0.62],
    [s * 14.51, -0.42, 4.25],
    [s * 11.15, -1.03, 6.7],
    [s * 7.8, -1.46, 8.61],
    [s * 4.1, -1.64, 8.47],
    [s * 0.69, -1.4, 6.1],
    [s * 0.05, -0.51, 2.15],
    a,
  ];
  const spar = [
    [...a, 0.92],
    [s * 1.47, 0.61, 0.76, 0.82],
    [...elbow, 0.673],
    [s * 4.71, 2, 0.13, 0.595],
    [...wrist, 0.567],
    [s * 9.41, 2.56, -2.14, 0.22],
    [s * 12.34, 1.66, -1.18, 0.124],
    [...tips[0], 0.03],
  ];
  const leading = new CatmullRomCurve3(spar.map((p) => v(...p)));
  const origin = v(...wrist),
    panels = [];
  function digit(i, t) {
    const p = origin.clone().lerp(v(...tips[i]), t);
    p.y -= 0.28 * sin(PI * t);
    p.z += 0.132 * sin(2.03 * i + 1.7 * t) * sin(PI * t);
    return p;
  }
  for (let i = 0; i < tips.length - 1; i++) {
    const reach = 22,
      span = 18;
    let row, previousEdge;
    for (let j = 0; j <= reach; j++) {
      const t = j / reach,
        r = [];
      for (let k = 0; k <= span; k++) {
        const u = k / span,
          l = sin(PI * u);
        const length = t * (1 - (0.106 + 0.033 * sin(1.53 * i) + 0.012 * sin(19 * u + 2 * i)) * l * t ** 4);
        const p = digit(i, length).lerp(digit(i + 1, length), u);
        p.y -= 0.59 * l * sin(t * 2.54);
        p.y += l * t * t * (0.073 * sin(PI * u * 6 + 0.72 * i) + 0.11 * cos(i * 1.34 + t * 6));
        const c = t < 0.21 ? 0x632c2c : t < 0.61 ? 0xb14c32 : t < 0.86 ? 0xc66643 : 0x8e3c31;
        const point = b.point(p, c, (0.24 + 0.82 * l) * (0.89 + 0.093 * cos(t * 29 + u * 3 + i)));
        panels[point] = [u, t, i + 1];
        r.push(point);
        if (j && k) b.quad(row[k - 1], r[k - 1], row[k], r[k]);
      }
      // Close the narrow web between the straight radial panel and
      // curved spar. Reuse the panel edge indices so they deform together.
      if (i === 0 || i === tips.length - 2) {
        const outer = i === 0;
        const q = leading.getPoint((outer ? 4 + 3 * t : 4 * (1 - t)) / 7);
        const edge = b.point(q, outer ? 0x552735 : deep, 0.91);
        const k = outer ? 0 : span;
        if (j) b.quad(previousEdge, edge, row[k], r[k]);
        previousEdge = edge;
      }
      row = r;
    }
    const tip = tips[i],
      bones = [];
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      const radius =
        0.037 + (i ? 0.185 : 0.347) * (1 - t) ** 1.36 + 0.036 * Math.exp(-(((t - 0.62) * 16) ** 2));
      bones.push([...digit(i, t).toArray(), radius, radius * 1.16]);
    }
    b.tube(bones, scale, deep, 10, 3, { ridges: 0.032 });
    if (i < 5) {
      const spur = tip.map((u, k) => u + (u - wrist[k]) * 0.043);
      horn(b, [
        [...digit(i, 0.975).toArray(), 0.067],
        [...tip, 0.094],
        [spur[0], spur[1] + 0.08, spur[2], 0],
      ]);
    }
  }
  b.tube(spar, 0x52241d, deep, 16, 5, { ridges: 0.055 });
  // Broad shoulder, paired tendons and a narrow wrist.
  for (const h of sides) {
    b.tube(
      [
        [s * 0.02, 0.19, h * 0.51, 0.39],
        [s * 1.28, 0.42, 0.71 + h * 0.58, 0.55, 0.39],
        [s * 2.48, 0.75, 1.04 + h * 0.37, 0.47, 0.34],
        [s * 3.44, 1.44, 1.19 + h * 0.26, 0.19],
      ],
      jade,
      scale,
      12,
      5,
    );
    b.tube(
      [
        [s * 3.21, 1.37, 1.08 + h * 0.19, 0.29],
        [s * 4.9, 1.94 + h * 0.35, -0.28, 0.255, 0.31],
        [s * 5.77, 2.37 + h * 0.37, -1.58, 0.148],
        [s * 6.69, 2.75 + h * 0.13, -2.71, 0.08],
      ],
      slate,
      scale,
      10,
      4,
    );
  }
  horn(b, [
    [...wrist, 0.443],
    [s * 6.79, 3.21, -3.26, 0.377],
    [s * 6.86, 3.697, -3.899, 0.208],
    [s * 6.69, 3.85, -4.526, 0],
  ]);
  for (let i = 0; i < 7; i++) {
    const f = i / 7;
    crest(b, s * (3.45 + 3 * f), 1.76 + 0.97 * f, 1.16 - 3.63 * f, 0.41, s);
  }
  // A mantle of overlapping shields flows out over the deltoid.
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 9; i++) {
      const u = (i + j * 0.27) / 9;
      const p = leading.getPoint(0.274 * u);
      const a = (j - 1) * 0.59,
        r = 0.934 - 0.255 * u;
      const x = p.x,
        y = p.y + r * cos(a),
        z = p.z + r * sin(a);
      b.tube(
        [
          [x - s * 0.24, y - 0.44, z - 0.156, 0.146],
          [x, y - 0.183, z, 0.327, 0.15],
          [x + s * 0.258, y + 0.078, z + 0.149, 0.302, 0.167],
          [x + s * 0.611, y + 0.161, z + 0.268, 0.136, 0.089],
          [x + s * 0.724, y + 0.133, z + 0.369, 0],
        ],
        (i + j) % 3 ? slate : jade,
        scale,
        8,
        2,
        { side: [0, 0, 1] },
      );
    }
  }
  // The bony leading edge breaks into paired, overlapping scutes.
  for (let i = 0; i < 13; i++) {
    const u = i / 13,
      x = 6.6 + 8.75 * u,
      y = 2.69 - 2 * u * u,
      z = -2.69 + 3.14 * u ** 1.52;
    b.tube(
      [
        [s * x, y, z, 0.29 * (1 - u) + 0.09],
        [s * (x + 0.26), y + 0.15, z - 0.28, 0.21 * (1 - u) + 0.072],
        [s * (x + 0.96), y + 0.19, z - 0.15, 0],
      ],
      i % 3 ? slate : jade,
      copper,
      8,
      2,
    );
  }
  return articulate(b.end(), g, s, panels);
}
function paw(parent, s, rear) {
  const g = group(parent, s * (rear ? 1.677 : 2.192), 0.15, rear ? 2.56 : -2.17),
    b = clay(g),
    x = (t) => s * t;
  const knee = rear ? -0.93 : 1,
    ankle = rear ? 0.76 : -0.18;
  const muscle = carve(
    g,
    [
      [0, 1.386, 0.14, 0.185],
      [x(0.25), 0.45, 0.15, 1.247, 1.295],
      [x(0.59), -0.61, knee * 0.6, 1.058, 1.164],
      [x(0.93), -1.18, knee, 0.776],
      [x(0.98), -1.8, (knee + ankle) / 2, 0.654],
      [x(0.993), -2.24, ankle, 0.56],
      [x(1.12), -2.85, -0.18, 0.487],
      [x(1.14), -3.04, -0.51, 0.45, 0.22],
    ],
    'leg',
  );
  const pad = group(g, x(1.124), -2.77, -0.21);
  pad.scale.set(1.296, 1.146, 1.284);
  const toes = clay(pad);
  toes.oval(0, -0.183, -0.308, 0.62, 0.342, 0.661, scale, 16);
  for (let k = -1; k <= 1; k++) {
    const edge = abs(k);
    const toe = x(k * 0.426);
    toes.tube(
      [
        [x(k * 0.22), -0.116, 0.081, 0.153],
        [toe, -0.127, -0.416, 0.262, 0.234],
        [toe * 1.146, -0.174, -0.756 + 0.105 * edge, 0.251, 0.258],
        [toe * 1.235, -0.214, -1.05 + 0.188 * edge, 0.176],
        [toe * 1.238, -0.221, -1.184 + 0.211 * edge, 0.014],
      ],
      slate,
      deep,
      12,
      3,
    );
    horn(toes, [
      [toe * 1.164, -0.216, -0.88 + 0.124 * edge, 0.126],
      [toe * 1.268, -0.187, -1.092 + 0.138 * edge, 0.173],
      [toe * 1.384, -0.243, -1.394 + 0.17 * edge, 0.119],
      [toe * 1.479, -0.423, -1.63 + 0.229 * edge, 0],
    ]);
    for (let i = 0; i < 3; i++) {
      const z = -0.49 - 0.203 * i + 0.107 * edge;
      const X = toe * (1.038 + 0.078 * i);
      toes.tube(
        [
          [X, 0.032 - 0.033 * i, z + 0.14, 0.129, 0.049],
          [X, 0.073 - 0.033 * i, z, 0.247 - 0.024 * i, 0.084],
          [X, 0.06 - 0.024 * i, z - 0.152, 0.085, 0.031],
        ],
        i === 2 ? slate : jade,
        scale,
        10,
        2,
      );
    }
  }
  toes.end();
  // The hock carries a hooked spur above the heel.
  horn(b, [
    [x(1.03), -2.38, ankle, 0.23],
    [x(1.24), -2.34, ankle + 0.42, 0.175],
    [x(1.47), -2.06, ankle + 0.82, 0],
  ]);
  b.end();
  return { g, muscle, pad, contact: v(0, 0, 0) };
}

export function mountainDrake(root) {
  const anchor = group(root),
    chest = group(anchor),
    body = clay(chest),
    size = 1.43;
  anchor.scale.setScalar(size);
  const rows = [
    [0, 0.52, -3.88, 0.29, 0.43],
    [0, 0.53, -3.16, 1.91, 1.98],
    [0, 0.668, -1.64, 2.941, 2.552],
    [0, 0.553, 0.14, 2.821, 2.435],
    [0, 0.338, 1.75, 2.312, 2.068],
    [0, 0.167, 3.14, 2.055, 1.89],
    [0, -0.089, 4.51, 1.466, 1.393],
    [0, -0.29, 5.97, 1.042, 0.935],
    [0, -0.52, 7.23, 0.58, 0.55],
  ];
  const ribs = carve(chest, rows, 'chest');
  for (let i = 1; i < rows.length - 1; i++) {
    const a = rows[i],
      b = rows[i + 1];
    for (let j = 0; j < 2; j++) {
      const u = j / 2;
      crest(
        body,
        0,
        (1 - u) * (a[1] + a[4]) + u * (b[1] + b[4]),
        a[2] + u * (b[2] - a[2]),
        (1.76 - 0.166 * i) * (0.94 + 0.28 * sin(i * 5.2 + j * 1.618)),
      );
    }
  }
  keratin(body.end());
  const neck = group(chest, 0, 0.32, -2.22),
    n = clay(neck);
  const path = [
    [0, 3.81, -4.23, 0.57, 0.61],
    [0, 3.72, -3.04, 1.094, 1.128],
    [0, 3.12, -2.32, 1.196, 1.209],
    [0, 2.07, -1.86, 1.438, 1.44],
    [0, 0.87, -1.15, 1.702, 1.824],
    [0, 0.16, 0.39, 1.94, 1.958],
  ];
  const gullet = carve(neck, path, 'neck');
  neck.rotation.order = 'YXZ';
  for (let i = 0; i < 9; i++) {
    const t = i / 8,
      x = 0.86 + 0.732 * t,
      y = 3.7 - 3.51 * t,
      z = -3.45 + 3.31 * t;
    crest(n, 0, y + 0.84, z + 0.32, 1.027 + 0.292 * t + 0.21 * sin(1.94 * i));
    for (const s of sides) {
      n.tube(
        [
          [s * (x - 0.15), y, z - 0.56, 0.09],
          [s * x, y + 0.21, z - 0.04, 0.29, 0.48],
          [s * (x + 0.08), y + 0.38, z + 0.49, 0.203, 0.295],
          [s * (x + 0.29), y + 0.85 - 0.4 * t, z + 0.931 + 0.17 * cos(i * 1.285), 0.001],
        ],
        i % 2 ? slate : jade,
        deep,
        8,
        2,
      );
      n.tube(
        [
          [s * (x - 0.39), y + 0.46, z - 0.28, 0.13],
          [s * (x - 0.05), y + 0.74, z + 0.11, 0.23],
          [s * (x + 0.19), y + 1.05, z + 0.74, 0.001],
        ],
        scale,
        copper,
        7,
        2,
      );
    }
  }
  keratin(n.end());
  const { skull, jaw, muzzle, throatGlow, eyes } = head(neck, horn);
  const wings = sides.map((s) => wing(chest, s)),
    legs = sides.flatMap((s) => [paw(anchor, s, true), paw(anchor, s, false)]);
  const tail = [];
  let prev = chest;
  for (let i = 0; i < 10; i++) {
    const piece = group(prev, 0, i ? 0 : -0.49, i ? 1.09 : 6.49),
      b = clay(piece),
      r = 0.74 - i * 0.065;
    b.tube(
      [
        [0, 0, -0.25, r],
        [0, 0, 0.48, r - 0.02],
        [0, 0, 1.32, r - 0.06],
      ],
      scale,
      throat,
    );
    crest(b, 0, r * 0.76, 0.19, max(0.24, r));
    crest(b, 0, r * 0.79, 0.71, max(0.21, r * 0.74));
    if (i >= 6) {
      const reach = (i - 5) * 0.31;
      for (const s of sides) {
        b.tube(
          [
            [0, 0.04, 0.27, 0.149],
            [s * 0.46 * reach, 0.24, 0.83, 0.23, 0.09],
            [s * 0.92 * reach, 0.28, 1.41, 0.103, 0.054],
            [s * 1.13 * reach, 0.13, 2.03, 0],
          ],
          slate,
          copper,
          8,
          3,
        );
        b.tri([0, 0.03, 0.43], [s * 0.98 * reach, 0.25, 1.61], [0, 0.11, 1.84], 0xb35028);
      }
    }
    if (i === 9)
      for (const s of sides)
        b.tube(
          [
            [0, 0, -0.31, 0.14],
            [s * 0.26, 0, 0.84, 0.28, 0.14],
            [s * 0.1, 0, 1.62, 0.19, 0.09],
            [0, 0, 2.56, 0],
          ],
          slate,
          copper,
        );
    b.end();
    tail.push(piece);
    prev = piece;
  }
  const shade = shadow(root, 23, 28, 0.76);
  const jawShadow = shadow(root, 7.04, 9.25, 0.8);
  const tips = wings.map(() => v(0, 0, 0));
  let rest, open, roar, last, lie, lids, raise, gaze, lookPitch;
  const chin = v(0, 0, 0);
  return (a, t, terrain) => {
    const asleep = a.mode === 'sleep',
      drinking = a.mode === 'drink',
      air = a.air || 0;
    const dt = last === undefined || last > t ? 1 : min(1, t - last);
    last = t;
    const approach = (x, y, k) => y + ((x ?? y) - y) * Math.exp(-dt * k);
    const lift = a.drive || 0,
      prep = a.crouch || 0,
      spread = a.spread || 0;
    const charge = a.casting > 0 || a.flame > 0,
      drama = a.angry || a.mode === 'warn';
    rest = approach(rest, asleep || drinking ? 1 - spread : 0, 5);
    open = approach(open, drama ? 1 : max(air, spread), 6.8);
    roar = approach(roar, charge ? 1 : a.bellow || 0, 8);
    // Awake and lying down are independent. Open the eyes first,
    // then raise the head, leaving the chest and wrists on the ground.
    const home = asleep || (a.mode === 'guard' && !a.drink);
    const settle = a.timeLeft < 0 ? smooth((-a.timeLeft - 4.95) / 2.17) : 1;
    const nap = home ? settle * (1 - smooth(spread / 0.87)) : 0;
    lie = approach(lie, nap, drama ? 3.2 : 5.9);
    const wake = a.wake || 0;
    lids = approach(lids, drama ? 1 : smooth((wake - 0.044) / 0.32), 12);
    raise = approach(raise, drama ? 1 : smooth((wake - 0.198) / 0.8), 6);
    gaze = approach(gaze, a.turn || 0, 2.83);
    const breath = sin(1.43 * t - 0.18 * cos(1.43 * t));
    const pulse = mix(sin(t * 2.55), breath, lie),
      stroke = (a.stroke || 0) * (a.angry ? air : 1);
    const pressure = (a.pressure || 0) * (a.angry ? air : 1);
    // The pectorals tense just before the downstroke. Scapulae roll
    // forward, then rise on the more loosely folded recovery stroke.
    const drive = max(0, pressure),
      recover = max(0, -pressure);
    const power = min(1, max(0, pressure * 0.76 + 0.31 * stroke + 0.22 * air + 0.48 * prep + 0.17 * roar));
    ribs.morphTargetInfluences[0] = mix(power, 0.085 * (1 + sin(1.43 * t - 0.4)), lie);
    gullet.morphTargetInfluences[0] = 0.12 + 0.11 * pulse + 0.67 * roar + 0.1 * power;
    const altitude = max(0, a.y - a.floor - 4.32);
    const low = max(0, 1 - altitude / 16);
    const clearance = low * (0.28 * max(0, -stroke) + 0.195 * recover);
    shade.position.y = a.floor - a.y + 0.22;
    shade.scale.set(1 + 1.52 * air + 0.34 * open, 1 + air * 0.42, 1);
    shade.material.uniforms.alpha.value = 0.74 * max(0, 1 - altitude / 58);
    shade.visible = altitude < 58;
    anchor.rotation.set(a.pitch || 0, 0, a.bank || 0, 'ZXY');
    anchor.position.y = -1.18 * prep + 0.33 * lift - 0.3 * rest;
    chest.position.y = 0.078 * pulse - 0.405 * rest - 0.182 * stroke + 0.115 * drive;
    chest.rotation.x = 0.041 * pressure - 0.096 * prep;
    chest.scale.set(1 + pulse * 0.018 + 0.021 * power, 1 + pulse * 0.031 + 0.015 * power, 1);
    neck.rotation.x =
      -rest * 0.43 -
      0.14 +
      sin(t * 1.13) * 0.035 +
      (a.flame ? -0.17 : -roar * 0.064) -
      0.52 * air -
      0.038 * pressure +
      0.052 * stroke +
      0.17 * (a.bellow || 0) +
      0.093 * prep;
    neck.rotation.y = -rest * 0.43 + sin(t * 0.53) * 0.077 * (1 - roar) + (a.bank || 0) * 0.29;
    skull.rotation.x =
      -0.17 +
      0.4 * rest -
      0.26 * roar +
      0.524 * air +
      0.029 * pulse -
      0.05 * stroke -
      0.46 * (a.pitch || 0);
    skull.rotation.y = 0.28 * rest + 0.036 * sin(t);
    skull.rotation.z = -(a.bank || 0) * 0.56;
    if (lie > 0.0001) {
      // Let the ribs expand upwards from the sternum. The chin
      // settles separately so breathing doesn't lift it off the turf.
      anchor.position.y = mix(anchor.position.y, -1.54, lie);
      chest.position.y = mix(chest.position.y, 0.061 * breath + 0.061 * raise, lie);
      chest.rotation.x = mix(chest.rotation.x, 0.049 + 0.014 * breath + 0.025 * raise, lie);
      chest.scale.x = mix(chest.scale.x, 1 + 0.019 * breath, lie);
      chest.scale.y = mix(chest.scale.y, 0.972 + 0.026 * breath, lie);
      const reach = max(1.9, (a.sightRange ?? 17) - 7.2);
      const angle = Math.atan2((a.sightHeight ?? -2.8) - 2.041, reach) - 0.078;
      lookPitch = approach(lookPitch, max(-0.733, min(0.169, angle)), 3.2);
      const pitch = -1.103 + 0.604 * raise - 0.014 * breath;
      neck.rotation.x = mix(neck.rotation.x, pitch, lie);
      neck.rotation.y = mix(neck.rotation.y, mix(-0.336, -gaze * 0.76, raise), lie);
      skull.rotation.x = mix(skull.rotation.x, -pitch - 0.078 + raise * (lookPitch + 0.069), lie);
      skull.rotation.y = mix(skull.rotation.y, mix(0.031, -gaze * 0.5, raise), lie);
      skull.rotation.z = mix(skull.rotation.z, -0.093 * (1 - raise) + 0.038 * raise * sin(t * 1.1), lie);
      if (terrain && raise < 1) {
        skull.localToWorld(chin.set(0, -0.753, -3.04));
        const adjust = (terrain(chin.x, chin.z) - chin.y) / size;
        neck.position.y = 0.32 + max(-0.54, min(0.52, adjust + neck.position.y - 0.32)) * lie * (1 - raise);
      } else neck.position.y = 0.32;
    } else neck.position.y = 0.32;
    jawShadow.visible = lie > 0.01;
    if (jawShadow.visible) {
      skull.localToWorld(chin.set(0, -0.61, -1.74));
      const ground = terrain ? terrain(chin.x, chin.z) : a.floor;
      jawShadow.material.uniforms.alpha.value = lie * max(0.21, 0.83 - (chin.y - ground) * 0.155);
      chin.y = ground + 0.16;
      jawShadow.position.copy(root.worldToLocal(chin));
      jawShadow.rotation.order = 'YXZ';
      jawShadow.rotation.y = neck.rotation.y + skull.rotation.y;
    }
    const blink = max(0, 1 - abs(((t + 0.34) % 6.75) - 2.81) * 6.5);
    for (const { orbit, iris } of eyes) {
      orbit.scale.y =
        mix(0.731 + 0.214 * roar + 0.128 * air - 0.646 * rest, 0.053 + 0.795 * lids, lie) *
        (1 - 0.93 * blink);
      iris.position.z =
        lie * lids * max(-0.054, min(0.054, (gaze - (a.turn || 0)) * 0.18)) * Math.sign(orbit.position.x);
      iris.visible = orbit.scale.y > 0.148;
    }
    jaw.rotation.x = 0.026 - 0.01 * pulse + 0.03 * rest - 0.418 * roar - 0.062 * lift;
    jaw.rotation.x = mix(jaw.rotation.x, 0.057 - 0.004 * breath - 0.041 * raise, lie);
    throatGlow.visible = roar > 0.28;
    throatGlow.scale.setScalar(max(0, (roar - 0.27) * 1.38) * (0.97 + 0.061 * sin(t * 23)));
    skull.rotation.x += 0.028 * roar * sin(17 * t);
    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        wing = wings[i],
        g = wing.g;
      g.rotation.order = 'YXZ';
      g.position.set(
        s * (2.126 + 0.133 * power),
        1.459 + 0.138 * stroke - 0.175 * drive,
        -1.72 - 0.24 * power + 0.27 * recover,
      );
      g.rotation.y = -s * ((1 - open) * 0.86 + 0.041 + 0.107 * air - 0.104 * drive + 0.192 * recover);
      g.rotation.z =
        s *
          ((1 - open) * 0.29 +
            open * (0.29 + 0.16 * roar) +
            0.325 * prep +
            (0.55 + 0.16 * air) * stroke -
            0.185 * air +
            clearance +
            0.019 * pulse) -
        0.13 * (a.bank || 0);
      g.rotation.x = -0.065 - 0.082 * drive + 0.213 * recover;
      // Keep the long outer fingers bent in the narrow volcanic bowl.
      // They reach full span above the rim, then gather for landing.
      const extension = smooth((altitude - 29) / 19);
      g.scale.set(
        0.848 + open * (0.104 + 0.23 * extension),
        0.887 + open * 0.164,
        0.587 + open * (0.391 + 0.182 * extension),
      );
      const tuck = lie * lie * (3 - 2 * lie);
      g.rotation.y *= 1 - tuck;
      g.rotation.z *= 1 - tuck;
      g.rotation.x *= 1 - tuck;
      g.scale.set(mix(g.scale.x, 1, tuck), mix(g.scale.y, 1, tuck), mix(g.scale.z, 1, tuck));
      wing.bend(
        0.174 * drive - 0.238 * recover - 0.146 * (1 - open),
        -0.31 * (1 - open) + 0.357 * drive - 0.598 * recover - 0.16 * stroke + 0.041 * air,
        pressure,
        t,
        tuck,
      );
      wing.location(tips[i]);
    }
    a.tips = tips;
    tail.forEach((g, i) => {
      const lag = 0.46 * i;
      const trailing = 0.53 * sin(2.23 * t - lag) + 0.84 * (pressure * cos(lag) - stroke * sin(lag));
      g.rotation.y = (0.11 - 0.058 * air) * sin(t * 0.78 - i * 0.22) + 0.14 * rest - (a.bank || 0) * 0.12;
      g.rotation.x =
        0.041 * sin(t * 0.8 - i * 0.54) +
        0.025 * rest +
        air * (0.051 * trailing - 0.092 * (a.pitch || 0)) -
        0.027 * prep;
      g.rotation.y = mix(
        g.rotation.y,
        0.263 + 0.047 * sin(0.67 * i) + 0.013 * sin(t * 0.75 - i * 0.52),
        lie,
      );
      g.rotation.x = mix(g.rotation.x, i === 0 ? 0.187 : i === 1 ? -0.069 : i < 5 ? -0.011 : 0, lie);
    });
    legs.forEach(({ g, muscle, pad, contact }, i) => {
      const rear = !(i % 2),
        fold = rear ? air * air : 1 - (1 - air) ** 2,
        flex = fold * (rear ? 1.24 : 0.891);
      muscle.morphTargetInfluences[0] = min(
        1,
        0.18 + 0.13 * pulse + (rear ? 0.68 * prep + 0.24 * lift : 0.62 * power),
      );
      g.rotation.x =
        -flex +
        (rear ? -0.16 : 0.21) * prep +
        (rear ? -0.514 : -0.294) * lift +
        (a.mode === 'hunt' && !air ? 0.22 * sin(4 * t + i * 2.2) : 0.054 * air * sin(t * 2.3 + i));
      g.rotation.z = (i < 2 ? -1 : 1) * (0.21 * prep - 0.19 * air);
      const pivot = (a.pivot || 0) * max(0, sin(t * 4.4 + (i === 0 || i === 3 ? 0 : PI)));
      g.position.y = 0.15 + 0.36 * pivot;
      g.rotation.y = (rear ? 1 : -1) * 0.15 * pivot;
      pad.rotation.x = (rear ? -0.326 : -0.81) * fold - 0.23 * lift + 0.05 * air * pressure;
      g.scale.y = 1 - 0.214 * prep - 0.094 * air + (rear ? 0.063 * lift : 0);
      const curl = rear ? -0.641 : 1.064;
      g.rotation.x = mix(g.rotation.x, curl, lie);
      g.rotation.z = mix(g.rotation.z, (i < 2 ? -1 : 1) * (rear ? 0.103 : 0.248), lie);
      g.scale.y = mix(g.scale.y, rear ? 0.814 : 1.226, lie);
      g.position.y = mix(g.position.y, 0.049 + 0.015 * breath, lie);
      // Extend the front paws to either side of the resting snout.
      g.position.z = rear ? 2.56 : -2.17 - lie * (0.729 + 0.209 * (i === 1 ? 1 : -1));
      pad.rotation.x = mix(pad.rotation.x, -curl, lie);
      // Keep the sole planted on sloping ground until the hind legs
      // finish driving. Lift the front claws first and curl them in.
      if (terrain && altitude < 1.5 && !a.pivot) {
        pad.localToWorld(contact.set(0, -0.433, -0.594));
        const gap = contact.y - terrain(contact.x, contact.z);
        const plant = (1 - min(1, altitude / 1.5)) * (1 - (rear ? 0.67 : 1) * lift);
        g.scale.y += max(-0.142, min(0.16, gap / (size * 3.18))) * plant;
      }
    });
    if (!a.mouth) a.mouth = v(0, 0, 0);
    muzzle.getWorldPosition(a.mouth);
  };
}
