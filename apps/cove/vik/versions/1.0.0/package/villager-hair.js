import * as T from './three.js';
import { cloth, locks, metal, hide } from './traveler-paint.js';

const { sin, cos, PI, abs, max, min } = Math,
  tau = 2 * PI;
const sides = [-1, 1],
  clamp = (x) => max(0, min(1, x));
const brass = 0xf4b346,
  flax = 0xffeac8;

const ease = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const limit = (value, bound) => max(-bound, min(value, bound));
const angle = (a) => Math.atan2(sin(a), cos(a));

// All of these joints share the parent's bind frame. A rotated pivot keeps
// the roots sewn to the scalp and allows the outer strands to bend.
function hinge(k, parent, x, y, z) {
  const joint = k.bone(parent),
    pivot = new T.Vector3(x, y, z);
  function bend(pitch, yaw, roll) {
    joint.rotation.set(pitch, yaw, roll, 'YXZ');
    joint.position.copy(pivot).applyQuaternion(joint.quaternion).negate().add(pivot);
  }
  return { joint, bend };
}
function hairMotion(k, head, id) {
  const fringe = hinge(k, head, 0, 0.223, -0.106);
  const near = hinge(k, head, -0.113, 0.166, -0.023);
  const far = hinge(k, head, 0.113, 0.166, -0.023);
  const nape = hinge(k, head, 0, 0.173, 0.086);
  const chin = id === 2 || id === 4 ? hinge(k, head, 0, 0.041, -0.09) : null;
  const fall = id === 0 ? hinge(k, head.parent, -0.139, 0.416, -0.141) : null;
  const plait = fall && hinge(k, fall.joint, -0.138, 0.307, -0.187);
  const knot = plait && hinge(k, plait.joint, -0.139, 0.216, -0.199);
  // A pair of low-pass filters gives delayed weight transfer on turns.
  // Integrate in seconds so culling a distant character cannot excite it.
  let initial = true,
    slowYaw = 0,
    slowPitch = 0,
    lagYaw = 0,
    lagPitch = 0,
    wind = 0;
  const update = (dt, n, gait, walking, expression) => {
    const yaw = (n.yaw || 0) - head.parent.rotation.y - head.rotation.y;
    const pitch = head.rotation.x + head.parent.rotation.x;
    const t = n.time + 0.572 * id;
    const breeze = clamp(n.wind || 0);
    if (initial || dt > 0.28) {
      slowYaw = yaw;
      slowPitch = pitch;
      wind = breeze;
      lagYaw = lagPitch = 0;
      initial = false;
    }
    const follow = 1 - Math.exp(-11 * dt),
      settle = 1 - Math.exp(-6.8 * dt);
    slowYaw = angle(slowYaw + follow * angle(yaw - slowYaw));
    slowPitch += follow * (pitch - slowPitch);
    const turn = limit(angle(yaw - slowYaw), 0.32),
      nod = limit(slowPitch - pitch, 0.26);
    lagYaw += settle * (turn - lagYaw);
    lagPitch += settle * (nod - lagPitch);
    wind += settle * (breeze - wind);
    const windX = 0.972 * cos(yaw) - 0.233 * sin(yaw),
      windZ = -0.972 * sin(yaw) - 0.233 * cos(yaw);
    const gust = wind * (0.86 + 0.133 * sin(t * 4.37) + 0.065 * sin(t * 8.94));
    const side = windX * gust,
      back = windZ * gust;
    const bounce = walking * sin(gait * 2 - 0.52),
      drift = walking * sin(gait - 0.81);
    const sway = 0.018 * sin(t * 3.1) + 0.016 * drift + 0.075 * side;
    fringe.bend(
      0.008 + 0.017 * gust + 0.015 * bounce + 0.105 * nod,
      0.121 * turn + 0.022 * side,
      0.65 * sway,
    );
    near.bend(
      -0.078 * back + 0.153 * nod + 0.012 * bounce,
      0.196 * turn + 0.022 * gust,
      0.94 * sway - 0.046 * turn + 0.016 * sin(t * 6.3),
    );
    far.bend(
      -0.081 * back + 0.176 * nod + 0.015 * bounce,
      0.163 * turn - 0.028 * gust,
      0.84 * sway - 0.028 * turn + 0.012 * cos(t * 5.6),
    );
    nape.bend(-0.088 * back - 0.022 * walking + 0.14 * nod + 0.017 * bounce, 0.23 * lagYaw, 0.74 * sway);
    if (chin)
      chin.bend(0.016 * walking + 0.07 * nod - 0.025 * back + 0.007 * bounce, 0.089 * turn, 0.39 * sway);
    if (fall) {
      const torsoYaw = (n.yaw || 0) - head.parent.rotation.y;
      const cross = gust * (0.972 * cos(torsoYaw) - 0.233 * sin(torsoYaw));
      const lean = limit(-head.parent.rotation.x, 0.43);
      const talk = clamp(n.talk || 0),
        work = clamp(n.work || 0) * (1 - talk) * (1 - (n.wave || 0));
      const raised = ease(work * 1.19),
        hand = ease(talk * 1.34) * (1 - (n.wave || 0));
      const lift = hand * clamp((expression?.hand || 0) * 0.39 + (expression?.palm || 0) * 1.05);
      const weight = 1 - 0.47 * max(talk, n.wave || 0);
      fall.bend(
        -0.047 +
          0.081 * hand +
          0.458 * lift +
          0.122 * raised +
          0.057 * lean +
          0.031 * lagPitch +
          0.021 * bounce +
          0.026 * gust,
        0.026 * lagYaw,
        -0.068 * hand -
          0.144 * lift -
          0.433 * raised +
          weight * (0.034 * drift + 0.039 * cross + 0.071 * lagYaw + 0.009 * sin(t * 2.7)),
      );
      plait.bend(
        0.028 +
          0.109 * hand -
          0.285 * lift +
          0.058 * lean +
          0.029 * gust +
          0.021 * walking * sin(2 * gait - 1.32),
        0.073 * lagYaw,
        0.082 * hand +
          0.041 * lift +
          0.156 * raised +
          weight *
            (0.067 * walking * sin(gait - 1.23) + 0.083 * cross + 0.136 * lagYaw + 0.023 * sin(t * 2.42)),
      );
      knot.bend(
        0.012 - 0.176 * hand - 0.104 * lift + 0.073 * gust + 0.058 * walking * sin(2 * gait - 1.62),
        0.101 * lagYaw,
        0.171 * cross + 0.073 * walking * sin(gait - 1.98) + 0.049 * sin(t * 3.63),
      );
    }
  };
  return { fringe, near, far, nape, chin, fall, plait, knot, update };
}

function plaitHair(k, head, rig, c) {
  const { paint, sheet, loft, oval, cord, select } = k;
  const path = new T.CatmullRomCurve3(
    [
      [-0.044, 0.61, 0.105],
      [-0.113, 0.592, 0.067],
      [-0.136, 0.551, -0.014],
      [-0.138, 0.499, -0.076],
      [-0.137, 0.443, -0.131],
      [-0.135, 0.36, -0.177],
      [-0.14, 0.278, -0.193],
      [-0.139, 0.216, -0.199],
    ].map((p) => new T.Vector3(...p)),
  );
  function pin(u) {
    if (u < 0.296) {
      select(rig.fall.joint);
      return () => [head.joint, 1 - ease((u - 0.074) / 0.222)];
    }
    if (u < 0.773) {
      select(rig.fall.joint);
      return 1 - ease((u - 0.426) / 0.347);
    }
    select(rig.plait.joint);
    return 1 - ease((u - 0.773) / 0.227);
  }
  // A braid crosses the two outer sections alternately over the centre.
  // Sweep each tress along a figure eight in the local cross-section.
  const rows = 72,
    palette = [0xb63c21, 0x983022, c.hair];
  const center = path.getSpacedPoints(rows);
  const base = center.map((p, i) => {
    const u = i / rows;
    const tangent = path.getTangentAt(u);
    const a = new T.Vector3(1, 0, 0).addScaledVector(tangent, -tangent.x).normalize();
    return { a, b: a.clone().cross(tangent), p };
  });
  for (let s = 0; s < 3; s++) {
    const line = base.map(({ a, b, p }, i) => {
      const u = i / rows,
        phi = (s * tau) / 3 + u * 17.75;
      return p
        .clone()
        .addScaledVector(a, (0.025 - 0.011 * u) * cos(phi))
        .addScaledVector(b, (0.012 - 0.005 * u) * sin(2 * phi));
    });
    const samples = line.map((p, i) => {
      const tangent = line[min(i + 1, rows)]
        .clone()
        .sub(line[max(0, i - 1)])
        .normalize();
      const a = base[i].a.clone().addScaledVector(tangent, -base[i].a.dot(tangent)).normalize();
      const b = tangent.clone().cross(a);
      const radius = 0.0218 - 0.0095 * (i / rows) ** 1.46;
      return { p, a: a.multiplyScalar(radius), b: b.multiplyScalar(radius * 0.953) };
    });
    function point(i, theta) {
      const { p, a, b } = samples[i],
        x = cos(theta),
        z = sin(theta);
      return [p.x + x * a.x + z * b.x, p.y + x * a.y + z * b.y, p.z + x * a.z + z * b.z];
    }
    paint(locks, 0.333);
    sheet(10, rows, (u, v, j, i) => {
      const glint = sin(2 * ((s * tau) / 3 + v * 17.75) + 0.31 * cos(tau * u));
      const tone = glint > 0.9 && j === 7 ? 0xe45a2c : glint < -0.47 ? 0x822422 : palette[s];
      return [...point(i, u * tau), tone, 0.927 + 0.096 * cos(7.5 * j + 0.81 * i), pin(v)];
    });
    // Narrow, curved lacquer accents follow the plait's own skin weights.
    for (let i = 4; i <= rows - 6; i++) {
      const phi = (s * tau) / 3 + (i * 17.75) / rows;
      if (
        sin(2 * phi) < 0.925 ||
        sin(2 * phi) < sin(2 * phi - 0.493) ||
        sin(2 * phi) < sin(2 * phi + 0.493)
      )
        continue;
      paint(locks, 0);
      sheet(1, 6, (u, v, j, h) => {
        const a = i - 3 + h,
          theta = -1.33 + 0.235 * v + (u - 0.5) * 0.103 * sin(PI * v);
        const [x, y, z] = point(a, theta);
        return [x, y, z - 0.00054, 0xf68e4e, 0.9, pin(a / rows)];
      });
    }
  }
  select(rig.knot.joint);
  // Wrap the braid in indigo tape and finish with a brass flower pin.
  paint(cloth, 0.31);
  loft(
    0x20334c,
    [
      [0.207, 0.02, 0.022, -0.2, -0.139],
      [0.215, 0.025, 0.023, -0.199, -0.139],
      [0.237, 0.026, 0.023, -0.197, -0.139],
    ],
    12,
  );
  paint(metal, 0.19);
  for (const y of [0.21, 0.232])
    loft(
      brass,
      [
        [y, 0.026, 0.024, -0.199, -0.139],
        [y + 0.004, 0.026, 0.024, -0.199, -0.139],
      ],
      12,
    );
  oval(brass, -0.138, 0.222, -0.225, 0.013, 0.013, 0.006, 7);
  oval(0x0c7772, -0.138, 0.222, -0.23, 0.008, 0.008, 0.004, 6);
  paint(locks, 0.29);
  for (let j = -2; j <= 2; j++) {
    const side = 0.012 * j;
    cord(
      j === 1 ? 0xb04323 : c.hair,
      [
        [-0.139 + 0.39 * side, 0.213, -0.198],
        [-0.136 + side, 0.183, -0.203 + 0.006 * sin(j)],
        [-0.143 + 1.4 * side, 0.159 + 0.003 * j, -0.212],
        [-0.152 + side, 0.137 + 0.013 * abs(j), -0.205],
      ],
      (v) => 0.0125 * (1 - v) ** 0.83 * (1 + 1.17 * sin(PI * v)) + 0.00022,
      7,
      8,
    );
  }
  for (const s of sides) {
    paint(cloth, 0.21);
    cord(
      c.accent,
      [
        [-0.139, 0.223, -0.222],
        [-0.139 + s * 0.028, 0.237, -0.217],
        [-0.139 + s * 0.043, 0.222, -0.212],
        [-0.139, 0.216, -0.219],
      ],
      (u) => 0.005 + 0.004 * sin(PI * u),
      6,
      11,
    );
    sheet(
      4,
      8,
      (u, v) => {
        const x = -0.139 + s * (0.023 + 0.023 * sin(v * 2.62) + 0.019 * (u - 0.5));
        const y = 0.22 - v * (s < 0 ? 0.111 : 0.091) + 0.023 * v * (u - 0.5);
        const z = -0.219 - 0.009 * sin(6 * v) + 0.006 * sin(u * PI);
        return [x, y, z, u === 0 || u === 1 ? 0xab3024 : c.accent];
      },
      s < 0,
    );
  }
}

export function hairStyle(k, head, c) {
  const { oval, loft, paint, cord, select, sheet } = k,
    { hair, light, id, woman, old } = c;
  paint(locks, 0.39);
  const rig = hairMotion(k, head, id);
  if (id === 0) plaitHair(k, head, rig, c);
  select(head);
  paint(locks, 0.42);
  oval(hair, 0, 0.156, 0.047, 0.129, 0.135, 0.118, 22);
  oval(hair, 0, 0.212, -0.007, 0.13, 0.089, 0.128, 24);
  const flip = id === 3 ? -1 : 1;
  const deep =
    id === 0
      ? 0x642125
      : id === 3
        ? 0x30182b
        : id === 5
          ? 0x9d5c35
          : old
            ? id === 2
              ? 0x847784
              : 0x432634
            : id === 1
              ? 0x6d3925
              : 0x1f1b2d;
  const sheen = id === 0 ? 0xdd6236 : id === 3 ? 0x794054 : id === 5 ? 0xeab26b : light;
  const thread = id === 0 ? 0xffbb73 : id === 3 ? 0xd88a81 : id === 5 ? 0xffde9b : light;
  // Paint the reflected sky as two narrow strips on the tress itself.
  // They use the same skin weights as the silhouette, including at the tips.
  function ribbon(points, width, normal, color = hair, highlight = 0.39, flex = 1) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x * flip, y, z)));
    const outward = new T.Vector3(...normal);
    outward.x *= flip;
    outward.normalize();
    const tip = path.points.at(-1),
      root = path.points[0];
    const beard = rig.chin && root.y < 0.153 && tip.z < -0.031;
    const front = tip.z < -0.079 && abs(tip.x) < 0.105;
    const region = beard
      ? rig.chin
      : front
        ? rig.fringe
        : tip.z > 0.05
          ? rig.nape
          : tip.x < 0
            ? rig.near
            : rig.far;
    const fine = width < 0.011;
    const exposed = tip.z < -0.045 || abs(tip.x) > 0.123;
    const feather = clamp((0.043 - width) * 18 + 0.38) * flex;
    const strength = clamp(feather * (exposed ? 1 : 0.67));
    select(region.joint);
    const steps = fine ? 9 : width < 0.023 ? 10 : exposed ? 15 : 12;
    const count = fine ? 5 : width < 0.017 ? 7 : exposed ? 12 : 9;
    const frames = [];
    path.arcLengthDivisions = steps * 3;
    const pointsOnCurve = path.getSpacedPoints(steps);
    // Orient each ribbon from its widest section outward. A curl can
    // reverse direction at either end, especially underneath a hat.
    const mid = Math.floor(steps * 0.38);
    for (let j = 0; j <= steps; j++) {
      const i = j <= mid ? mid - j : j,
        t = i / steps,
        p = pointsOnCurve[i];
      const tangent = pointsOnCurve[min(i + 1, steps)]
        .clone()
        .sub(pointsOnCurve[max(0, i - 1)])
        .normalize();
      const across = outward.clone().cross(tangent).normalize();
      if (j) {
        const prev = frames[i + (i < mid ? 1 : -1)].a.clone().normalize();
        prev.addScaledVector(tangent, -prev.dot(tangent)).normalize();
        if (across.dot(prev) < 0) across.negate();
        across.lerp(prev, 0.61).normalize();
      }
      const surface = tangent.clone().cross(across);
      const start = 0.3 + 0.7 * ease(t * 8.4);
      const radius = width * start * (0.003 + (1 - t) ** 1.055 * (0.61 + 1.35 * sin(t * PI)));
      const weight = 1 - strength * ease((t - 0.143) / 0.893);
      frames[i] = { p, a: across.multiplyScalar(radius), b: surface.multiplyScalar(radius), weight };
    }
    const section = (i, theta) => {
      const { p, a, b } = frames[i],
        x = cos(theta),
        d = sin(theta) * (0.473 + 0.184 * (1 - abs(x)));
      return [p.x + x * a.x + d * b.x, p.y + x * a.y + d * b.y, p.z + x * a.z + d * b.z];
    };
    sheet(count, steps, (u, v, j, i) => {
      const theta = tau * (u - 0.25);
      const x = cos(theta),
        y = sin(theta);
      const phase = v + 0.078 * x + 0.039 * cos(11 * x) + 0.02 * sin(highlight * 45 - v * 5);
      const bright = phase > highlight - 0.124 && phase < highlight && abs(x + 0.48) > 0.14;
      const tint = y < 0.03 ? deep : bright ? sheen : abs(x) > 0.35 ? color : hair;
      const value = (1.08 - 0.325 * v) * (0.898 + 0.108 * cos(8 * x + 0.73 * v + highlight * 23));
      paint(locks, (fine ? 0.109 : width < 0.018 ? 0.196 : 0.35) * clamp((1 - v) * 5.6));
      return [...section(i, theta), tint, value, frames[i].weight];
    });
    // Interpolate on a polygon edge, not above an ideal cylinder.
    // Otherwise a turn exposes detached glints against the sky.
    function streak(start, end, angle, tint, size) {
      paint(locks, 0);
      const lo = Math.floor(start * steps),
        hi = Math.ceil(end * steps);
      sheet(1, hi - lo, (u, v, j, k) => {
        const i = lo + k,
          { b, weight } = frames[i];
        const theta = angle + 0.095 * sin(0.3 * i + highlight * 17) + (u - 0.5) * size * sin(PI * v);
        const sample = (theta / tau + 0.25) * count,
          j0 = Math.floor(sample);
        const a = section(i, tau * (j0 / count - 0.25)),
          z = section(i, tau * ((j0 + 1) / count - 0.25));
        const d = 0.0175;
        return [
          a[0] + (z[0] - a[0]) * (sample - j0) + d * b.x,
          a[1] + (z[1] - a[1]) * (sample - j0) + d * b.y,
          a[2] + (z[2] - a[2]) * (sample - j0) + d * b.z,
          tint,
          0.92,
          weight,
        ];
      });
    }
    if (width > 0.017) streak(0.178, 0.89, 2.219, deep, 0.108);
    if (width > 0.013) streak(0.211, 0.58, 1.226, thread, 0.059);
    if (width > 0.026 && front) streak(0.301, 0.837, 0.902, sheen, 0.043);
    select(head);
    paint(locks, 0.34);
  }
  // An unbroken cap runs below the swept fringe. Its shaped
  // hairline keeps the temple clear even on the profile view.
  if (woman) {
    const cap = id === 5;
    paint(locks, 0.31);
    sheet(40, 13, (u, v) => {
      const a = tau * (u - 0.5);
      const down = 0.164 - 0.14 * clamp((0.68 - cos(a)) * 1.35);
      const angle = 0.004 + v * Math.acos((down - 0.16) / 0.152),
        r = sin(angle);
      return [
        0.129 * r * sin(a),
        0.16 + 0.152 * cos(angle),
        0.015 - 0.15 * r * cos(a),
        v > 0.73 ? deep : hair,
        0.91 + 0.063 * cos(a * 23),
      ];
    });
    const warm = id === 0 ? 0xc34c24 : id === 3 ? 0x512437 : 0xd49845;
    const sky = cap ? 0.218 : 0.268;
    const forward = [0, 0, -1];
    // Offset the part, leaving narrow windows of skin above the brows.
    if (id !== 3) {
      ribbon(
        [
          [0.028, sky, -0.047],
          [0.013, 0.229, -0.111],
          [-0.032, 0.203, -0.135],
          [-0.084, 0.166, -0.115],
          [-0.117, 0.109, -0.072],
        ],
        0.046,
        [-0.29, 0.21, -1],
        hair,
        0.44,
      );
      ribbon(
        [
          [0.024, sky, -0.071],
          [0.013, 0.228, -0.125],
          [-0.039, 0.185, -0.147],
          [-0.081, 0.161, -0.119],
          [-0.096, 0.119, -0.106],
        ],
        0.027,
        forward,
        warm,
        0.37,
      );
      ribbon(
        [
          [0.031, sky, -0.061],
          [0.022, 0.227, -0.125],
          [-0.004, 0.189, -0.146],
          [-0.031, 0.149, -0.132],
        ],
        0.019,
        forward,
        hair,
        0.51,
      );
      ribbon(
        [
          [0.028, sky, -0.067],
          [0.062, 0.226, -0.115],
          [0.099, 0.177, -0.102],
          [0.112, 0.128, -0.063],
          [0.123, 0.068, -0.036],
        ],
        0.041,
        [0.58, 0.18, -1],
        hair,
        0.458,
      );
      ribbon(
        [
          [0.018, sky, -0.067],
          [0.047, 0.215, -0.144],
          [0.087, 0.173, -0.118],
          [0.103, 0.125, -0.089],
        ],
        0.026,
        [0.1, 0.3, -1],
        warm,
        0.364,
      );
      ribbon(
        [
          [0.03, 0.235, -0.114],
          [0.022, 0.199, -0.147],
          [0.026, 0.173, -0.142],
          [0.047, 0.157, -0.133],
        ],
        0.011,
        forward,
        hair,
        0.46,
      );
    } else {
      ribbon(
        [
          [0.051, 0.238, -0.059],
          [0.028, 0.219, -0.127],
          [-0.047, 0.172, -0.149],
          [-0.091, 0.143, -0.108],
          [-0.109, 0.091, -0.078],
        ],
        0.044,
        [-0.11, 0.23, -1],
        hair,
        0.47,
      );
      ribbon(
        [
          [0.042, 0.229, -0.068],
          [0.056, 0.189, -0.126],
          [0.089, 0.142, -0.109],
          [0.087, 0.09, -0.082],
          [0.069, 0.058, -0.104],
        ],
        0.037,
        [0.48, 0.21, -1],
        warm,
        0.305,
      );
    }
    for (const s of sides) {
      const normal = [s, 0.047, -0.42];
      ribbon(
        [
          [0.051 * s, sky, -0.046],
          [0.097 * s, 0.219, -0.082],
          [0.118 * s, 0.168, -0.066],
          [0.114 * s, 0.108, -0.049],
          [0.104 * s, 0.058, -0.073],
          [0.113 * s, 0.026, -0.089],
        ],
        0.024,
        normal,
        hair,
        0.31,
      );
      ribbon(
        [
          [0.096 * s, 0.186, -0.087],
          [0.112 * s, 0.124, -0.063],
          [0.101 * s, 0.081, -0.094],
          [0.084 * s, 0.049, -0.091],
        ],
        0.009,
        normal,
        warm,
        0.22,
      );
      ribbon(
        [
          [0.063 * s, 0.225, -0.023],
          [0.117 * s, 0.189, 0.014],
          [0.126 * s, 0.133, 0.049],
          [0.094 * s, 0.088, 0.108],
          [0.051 * s, 0.087, 0.143],
        ],
        0.031,
        [s, 0.15, -0.12],
        hair,
        0.38,
      );
      ribbon(
        [
          [0.08 * s, 0.232, -0.047],
          [0.117 * s, 0.211, 0.008],
          [0.121 * s, 0.191, 0.077],
          [0.089 * s, 0.158, 0.13],
          [0.045 * s, 0.123, 0.15],
        ],
        0.026,
        [s, 0.5, 0.16],
        hair,
        0.28,
      );
      if (id === 3) {
        ribbon(
          [
            [0.094 * s, 0.133, 0.071],
            [0.112 * s, 0.086, 0.059],
            [0.118 * s, 0.009, 0.061],
            [0.097 * s, -0.037, 0.051],
            [0.133 * s, -0.094, 0.044],
          ],
          0.028,
          [s, 0.03, 0],
          hair,
          0.61,
        );
        ribbon(
          [
            [0.09 * s, 0.127, 0.116],
            [0.112 * s, 0.065, 0.101],
            [0.123 * s, 0.017, 0.104],
            [0.113 * s, -0.065, 0.14],
          ],
          0.027,
          [s, 0.04, 0.4],
          warm,
          0.56,
        );
      }
    }
    // Wind-lifted fringe tips. Fine locks span the gap between the
    // jewelled tape and the temples, breaking up broad crown highlights.
    const start = cap ? 0.214 : 0.259;
    if (id === 3) {
      ribbon(
        [
          [0.048, 0.247, -0.061],
          [0.013, 0.21, -0.146],
          [-0.043, 0.181, -0.153],
          [-0.083, 0.168, -0.127],
          [-0.115, 0.143, -0.094],
        ],
        0.028,
        forward,
        warm,
        0.48,
      );
      ribbon(
        [
          [0.047, 0.232, -0.087],
          [0.024, 0.206, -0.138],
          [-0.014, 0.173, -0.153],
          [-0.042, 0.138, -0.131],
        ],
        0.016,
        forward,
        hair,
        0.31,
      );
      ribbon(
        [
          [0.038, 0.235, -0.056],
          [0.066, 0.19, -0.137],
          [0.092, 0.13, -0.113],
          [0.083, 0.081, -0.101],
        ],
        0.021,
        [0.49, 0.21, -1],
        warm,
        0.368,
      );
    } else {
      ribbon(
        [
          [0.032, start, -0.071],
          [0.014, 0.216, -0.151],
          [-0.023, 0.192, -0.153],
          [-0.068, 0.173, -0.145],
          [-0.082, 0.142, -0.119],
        ],
        0.027,
        [0, 0.07, -1],
        warm,
        0.364,
      );
      ribbon(
        [
          [0.021, start, -0.069],
          [0.018, 0.207, -0.149],
          [-0.011, 0.171, -0.149],
          [-0.027, 0.13, -0.142],
        ],
        0.016,
        forward,
        warm,
        0.372,
      );
      ribbon(
        [
          [0.032, start, -0.057],
          [0.018, 0.209, -0.147],
          [0.016, 0.181, -0.156],
          [0.028, 0.139, -0.14],
        ],
        0.012,
        forward,
        hair,
        0.371,
      );
      ribbon(
        [
          [0.037, start, -0.052],
          [0.065, 0.218, -0.135],
          [0.089, 0.178, -0.118],
          [0.097, 0.117, -0.095],
          [0.095, 0.087, -0.082],
        ],
        0.022,
        [0.48, 0.26, -1],
        warm,
        0.434,
      );
      ribbon(
        [
          [0.047, start, -0.071],
          [0.083, 0.207, -0.126],
          [0.102, 0.16, -0.096],
          [0.119, 0.113, -0.083],
        ],
        0.014,
        [0.57, 0.26, -1],
        hair,
        0.43,
      );
    }
    for (const s of sides) {
      const a = s < 0 ? -0.062 : 0.046;
      ribbon(
        [
          [s * 0.047, start, -0.056],
          [s * 0.081, 0.22, -0.131],
          [s * 0.109, 0.185, -0.096],
          [s * 0.108, 0.129, -0.086],
          [s * 0.111, 0.082, -0.065],
        ],
        0.021,
        [0.53 * s, 0.16, -1],
        hair,
        0.31,
      );
      ribbon(
        [
          [0.09 * s, 0.185, -0.094],
          [0.108 * s, 0.123, -0.08],
          [0.094 * s, 0.075, -0.102],
          [0.111 * s, 0.052 + a * 0.1, -0.086],
        ],
        0.0085,
        [s, 0.15, -1],
        hair,
        0.39,
      );
      ribbon(
        [
          [0.08 * s, 0.178, -0.09],
          [0.099 * s, 0.125, -0.086],
          [0.087 * s, 0.076, -0.105],
          [0.091 * s, 0.062, -0.104],
        ],
        0.004,
        [s, 0.23, -1],
        warm,
        0.284,
      );
      ribbon(
        [
          [0.072 * s, 0.224, -0.038],
          [0.122 * s, 0.18, 0.026],
          [0.126 * s, 0.111, 0.056],
          [0.112 * s, 0.068, 0.078],
          [0.097 * s, 0.012 + a * 0.18, 0.081],
        ],
        0.022,
        [s, 0.2, 0],
        hair,
        0.31,
      );
    }
    if (id === 0 || id === 3) {
      for (const s of sides) {
        ribbon(
          [
            [0.117 * s, 0.193, -0.034],
            [0.136 * s, 0.149, -0.027],
            [0.141 * s, 0.107, -0.018],
            [0.153 * s, 0.074, -0.007],
            [0.174 * s, 0.064, 0.026],
          ],
          0.017,
          [0.82 * s, 0, -0.63],
          hair,
          0.247,
        );
        ribbon(
          [
            [0.118 * s, 0.194, 0.024],
            [0.127 * s, 0.143, 0.047],
            [0.131 * s, 0.076, 0.076],
            [0.148 * s, 0.051, 0.092],
            [0.154 * s, 0.048, 0.104],
          ],
          0.011,
          [s, 0, 0.25],
          hair,
          0.368,
        );
        ribbon(
          [
            [0.087 * s, 0.205, -0.06],
            [0.119 * s, 0.169, -0.056],
            [0.134 * s, 0.125, -0.053],
            [0.132 * s, 0.064, -0.048],
            [0.106 * s, 0.035, -0.052],
          ],
          0.013,
          [0.88 * s, 0.05, -0.6],
          warm,
          0.31,
        );
        ribbon(
          [
            [0.108 * s, 0.184, -0.046],
            [0.131 * s, 0.147, -0.047],
            [0.144 * s, 0.119, -0.036],
            [0.153 * s, 0.113, -0.011],
          ],
          0.009,
          [s, 0.08, -0.47],
          warm,
          0.213,
        );
      }
    }
    if (id === 5) {
      ribbon(
        [
          [-0.087, 0.188, -0.079],
          [-0.114, 0.154, -0.078],
          [-0.116, 0.096, -0.083],
          [-0.133, 0.073, -0.068],
          [-0.14, 0.092, -0.056],
        ],
        0.026,
        [-0.59, 0.18, -1],
        warm,
        0.386,
      );
      ribbon(
        [
          [0.093, 0.177, -0.074],
          [0.138, 0.135, -0.049],
          [0.136, 0.089, -0.039],
          [0.112, 0.069, -0.067],
          [0.091, 0.079, -0.082],
        ],
        0.021,
        [0.7, 0.16, -1],
        hair,
        0.256,
      );
    }
    if (id === 0) {
      ribbon(
        [
          [0.024, 0.238, -0.084],
          [-0.009, 0.212, -0.148],
          [-0.055, 0.183, -0.15],
          [-0.089, 0.144, -0.133],
          [-0.096, 0.09, -0.116],
        ],
        0.0058,
        forward,
        hair,
        0.29,
      );
      ribbon(
        [
          [0.044, 0.239, -0.093],
          [0.038, 0.189, -0.156],
          [0.051, 0.165, -0.153],
          [0.052, 0.148, -0.148],
        ],
        0.006,
        forward,
        hair,
        0.39,
      );
      ribbon(
        [
          [0.052, 0.28, -0.034],
          [0.005, 0.315, -0.063],
          [-0.041, 0.311, -0.057],
          [-0.072, 0.281, -0.046],
        ],
        0.009,
        [0, 0.56, -1],
        hair,
        0.481,
      );
    }
  } else {
    const woodcutter = id === 4;
    // A short layer curving behind each ear, followed by a looser wisp.
    for (const s of sides) {
      const outward = [s, 0.22, -0.24];
      const length = id === 1 ? 0.03 : id === 2 ? 0.014 : 0;
      for (let j = 0; j < 3; j++) {
        const z = j * 0.046;
        ribbon(
          [
            [s * 0.054, 0.228, z * 0.7 - 0.042],
            [s * 0.107, 0.189, z - 0.052],
            [s * 0.124, 0.144, z - 0.048],
            [s * (0.116 + 0.009 * j), 0.112, z - 0.03],
            [s * (0.113 + 0.017 * j), 0.07 + 0.02 * j - length, z - 0.053 + 0.02 * j],
          ],
          0.026,
          [s, 0.25, z * 8 - 0.41],
          hair,
          0.27 + 0.042 * j,
        );
      }
      const curl = s * (woodcutter ? 0.125 : 0.144);
      ribbon(
        [
          [s * 0.092, 0.192, 0.047],
          [s * 0.122, 0.141, 0.069],
          [s * 0.122, 0.091, 0.088],
          [s * 0.123, 0.061, 0.069],
          [curl, 0.036 - length, 0.102],
        ],
        0.024,
        [s, 0.13, 0.57],
        hair,
        0.327,
      );
      ribbon(
        [
          [s * 0.108, 0.178, -0.032],
          [s * 0.132, 0.144, -0.043],
          [s * 0.134, 0.111, -0.016],
          [s * 0.143, 0.081, 0.006],
        ],
        0.0076,
        outward,
        hair,
        0.339,
      );
      ribbon(
        [
          [s * 0.117, 0.119, 0.078],
          [s * 0.124, 0.083, 0.095],
          [s * 0.129, 0.048, 0.119],
          [s * 0.147, 0.046 - length, 0.128],
        ],
        0.009,
        [s, 0.2, 0.5],
        hair,
        0.281,
      );
      if (!old) {
        ribbon(
          [
            [s * 0.067, 0.181, -0.069],
            [s * 0.108, 0.145, -0.085],
            [s * 0.105, 0.112, -0.074],
            [s * 0.118, 0.085, -0.08],
          ],
          0.0143,
          [s, 0.11, -0.65],
          hair,
          0.34,
        );
        ribbon(
          [
            [s * 0.099, 0.157, -0.053],
            [s * 0.112, 0.112, -0.079],
            [s * 0.108, 0.086, -0.072],
            [s * 0.101, 0.057, -0.065],
          ],
          0.0066,
          [s, 0.06, -0.76],
          hair,
          0.223,
        );
      }
    }
    if (id === 1 || id === 6) {
      // Nils wears his hair loose under the straw brim. Anders brushes
      // his to the right under the narrower peak of his post cap.
      const sign = id === 1 ? 1 : -1,
        h = id === 1 ? 0.02 : 0;
      const bang = (points, width, tint = hair, gloss = 0.38) =>
        ribbon(
          points.map(([x, y, z]) => [x * sign, y + h * ease((y - 0.129) / 0.07), z]),
          width,
          [sign * 0.08, 0.12, -1],
          tint,
          gloss,
        );
      bang(
        [
          [0.034, 0.203, -0.077],
          [0.018, 0.182, -0.11],
          [-0.017, 0.167, -0.122],
          [-0.077, 0.152, -0.104],
          [-0.11, 0.105, -0.072],
        ],
        0.033,
        hair,
        0.44,
      );
      bang(
        [
          [0.056, 0.201, -0.066],
          [0.064, 0.186, -0.105],
          [0.083, 0.152, -0.107],
          [0.099, 0.125, -0.089],
          [0.114, 0.084, -0.069],
        ],
        0.031,
      );
      bang(
        [
          [0.036, 0.203, -0.079],
          [0.045, 0.181, -0.122],
          [0.083, 0.152, -0.119],
          [0.102, 0.133, -0.096],
          [0.119, 0.103, -0.088],
        ],
        0.0181,
        hair,
        0.324,
      );
      bang(
        [
          [0.042, 0.198, -0.083],
          [0.025, 0.18, -0.126],
          [-0.016, 0.16, -0.14],
          [-0.064, 0.151, -0.129],
          [-0.096, 0.125, -0.106],
        ],
        0.024,
        hair,
        0.427,
      );
      bang(
        [
          [0.04, 0.184, -0.111],
          [0.023, 0.164, -0.13],
          [0.005, 0.151, -0.137],
          [-0.004, 0.116, -0.143],
        ],
        0.0152,
        hair,
        0.473,
      );
      bang(
        [
          [-0.039, 0.175, -0.119],
          [-0.071, 0.152, -0.125],
          [-0.094, 0.126, -0.106],
          [-0.096, 0.096, -0.093],
        ],
        0.0082,
      );
      bang(
        [
          [0.034, 0.18, -0.121],
          [0.057, 0.168, -0.141],
          [0.071, 0.146, -0.136],
          [0.092, 0.135, -0.116],
        ],
        0.0072,
      );
      if (id === 1) {
        bang(
          [
            [0.012, 0.184, -0.131],
            [-0.02, 0.162, -0.142],
            [-0.027, 0.143, -0.129],
            [-0.02, 0.119, -0.134],
          ],
          0.0141,
        );
        bang(
          [
            [0.048, 0.205, -0.107],
            [0.055, 0.179, -0.122],
            [0.037, 0.156, -0.135],
            [0.041, 0.126, -0.13],
          ],
          0.0127,
        );
        bang(
          [
            [-0.058, 0.189, -0.096],
            [-0.091, 0.165, -0.088],
            [-0.115, 0.144, -0.091],
            [-0.139, 0.097, -0.057],
          ],
          0.0177,
        );
        bang(
          [
            [0.084, 0.195, -0.071],
            [0.125, 0.153, -0.079],
            [0.137, 0.123, -0.065],
            [0.149, 0.112, -0.053],
          ],
          0.011,
        );
        for (const s of sides) {
          ribbon(
            [
              [0.095 * s, 0.147, 0.053],
              [0.119 * s, 0.075, 0.071],
              [0.093 * s, 0.025, 0.083],
              [0.129 * s, 0.002, 0.112],
            ],
            0.026,
            [s, 0.1, 0.5],
            hair,
            0.372,
          );
          ribbon(
            [
              [0.118 * s, 0.117, 0.064],
              [0.138 * s, 0.083, 0.091],
              [0.121 * s, 0.038, 0.084],
              [0.131 * s, 0.021, 0.052],
            ],
            0.0092,
            [s, 0.1, 0.5],
            hair,
            0.39,
          );
        }
      }
    } else if (woodcutter) {
      // A swept-back quiff tied in a knot above the nape.
      for (const s of sides) {
        ribbon(
          [
            [0.009 * s, 0.182, -0.11],
            [0.023 * s, 0.199, -0.123],
            [0.071 * s, 0.23, -0.114],
            [0.106 * s, 0.246, -0.076],
            [0.123 * s, 0.229, -0.013],
          ],
          0.0243,
          [s * 0.37, 0.13, -1],
          hair,
          0.453,
          0.2,
        );
        ribbon(
          [
            [0.035 * s, 0.191, -0.117],
            [0.069 * s, 0.194, -0.106],
            [0.102 * s, 0.207, -0.092],
            [0.129 * s, 0.207, -0.041],
            [0.133 * s, 0.19, 0.046],
          ],
          0.016,
          [s * 0.69, 0.1, -1],
          hair,
          0.36,
          0.27,
        );
      }
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.389,
          u = sin(a),
          r = cos(a),
          offset = 0.025 * r;
        ribbon(
          [
            [0.097 * u, 0.201 - 0.017 * r, -0.104 * r],
            [0.138 * u + 0.012, 0.231, -0.114 * r],
            [0.118 * u + offset, 0.23 + 0.068 * r, -0.074 * r],
            [0.109 * u + 0.034, 0.242 + 0.081 * r, 0.006],
            [0.084 * u + 0.02, 0.238 + 0.068 * r, 0.096],
            [0.049 * u, 0.218 + 0.047 * r, 0.147],
          ],
          0.037,
          [u, 0.72, -0.93 * r],
          hair,
          0.27 + 0.021 * cos(i * 1.24),
          0.31,
        );
        if (i % 2 === 0)
          ribbon(
            [
              [0.114 * u, 0.226, -0.101 * r],
              [0.13 * u + 0.014, 0.254, -0.109 * r],
              [0.126 * u + 0.034, 0.248 + 0.077 * r, -0.031],
              [0.133 * u + 0.022, 0.248 + 0.085 * r, 0.05],
              [0.093 * u, 0.213 + 0.079 * r, 0.127],
            ],
            0.009,
            [u, 0.6, -0.68 * r],
            hair,
            0.28,
          );
      }
      ribbon(
        [
          [-0.012, 0.257, -0.101],
          [-0.061, 0.226, -0.125],
          [-0.078, 0.178, -0.113],
          [-0.087, 0.145, -0.104],
          [-0.097, 0.127, -0.083],
        ],
        0.0186,
        [-0.27, 0.21, -1],
        hair,
        0.48,
      );
      ribbon(
        [
          [-0.015, 0.23, -0.12],
          [-0.04, 0.214, -0.142],
          [-0.069, 0.198, -0.144],
          [-0.079, 0.17, -0.128],
        ],
        0.006,
        [-0.27, 0.21, -1],
        hair,
        0.467,
      );
      for (const s of sides) {
        ribbon(
          [
            [s * 0.059, 0.22, -0.079],
            [s * 0.111, 0.189, -0.074],
            [s * 0.128, 0.164, -0.018],
            [s * 0.119, 0.151, 0.061],
            [s * 0.083, 0.175, 0.109],
          ],
          0.031,
          [s, 0.15, -0.32],
          hair,
          0.33,
        );
      }
    } else {
      // Leif's side part follows the roll of his cap.
      for (let j = 0; j < 3; j++) {
        const p = 0.02 * j;
        ribbon(
          [
            [0.082 - p, 0.199, -0.066],
            [0.048 - p, 0.172, -0.113],
            [0.012 - p, 0.163, -0.126],
            [-0.041 - p, 0.166, -0.124 + p * 0.285],
            [-0.075 - p, 0.153 - 0.008 * j, -0.09 + p * 0.391],
          ],
          0.019 - j * 0.002,
          [0.01, 0.072, -1],
          hair,
          0.231 + 0.06 * j,
        );
      }
      ribbon(
        [
          [0.086, 0.181, -0.067],
          [0.109, 0.148, -0.08],
          [0.112, 0.113, -0.047],
          [0.129, 0.076, -0.043],
        ],
        0.019,
        [1, 0.1, -0.55],
        hair,
        0.33,
      );
      ribbon(
        [
          [-0.083, 0.184, -0.082],
          [-0.088, 0.149, -0.1],
          [-0.118, 0.13, -0.075],
          [-0.119, 0.094, -0.061],
        ],
        0.012,
        [-1, 0.1, -0.55],
        hair,
        0.359,
      );
      ribbon(
        [
          [-0.014, 0.179, -0.122],
          [-0.027, 0.158, -0.147],
          [-0.042, 0.153, -0.144],
          [-0.08, 0.162, -0.121],
        ],
        0.0051,
        [0, 0.07, -1],
        hair,
        0.28,
      );
    }
  }
  if (id === 0) {
    // The hair is combed across the back of the crown toward the braid.
    // Keep the roots below the headband and gather the tips behind the ear.
    for (let j = -4; j <= 4; ++j) {
      const a = 0.353 * j,
        x = sin(a),
        z = cos(a);
      ribbon(
        [
          [0.039 * x + 0.018, 0.298, -0.022],
          [0.083 * x + 0.012, 0.269, 0.02 + 0.089 * z],
          [0.119 * x, 0.218, 0.02 + 0.136 * z],
          [0.124 * x - 0.012, 0.16, 0.023 + 0.143 * z],
          [0.083 * x - 0.05, 0.105 + 0.016 * x, 0.043 + 0.111 * z],
          [0.028 * x - 0.089, 0.086 + 0.006 * x, 0.019 + 0.079 * z],
        ],
        0.035,
        [0.89 * x, 0.24, z],
        j % 2 ? hair : sheen,
        0.421 + 0.035 * cos(3 * j),
        0.28,
      );
    }
    // Flecks around the furrow, and directional short lengths at the temple.
    for (const s of sides) {
      const outward = [s, 0.3, -0.6];
      ribbon(
        [
          [0.049 * s, 0.238, -0.102],
          [0.081 * s, 0.205, -0.132],
          [0.093 * s, 0.159, -0.128],
          [0.096 * s, 0.124, -0.108],
          [0.108 * s, 0.093, -0.095],
        ],
        0.0104,
        outward,
        sheen,
        0.397,
      );
      ribbon(
        [
          [0.089 * s, 0.183, -0.092],
          [0.103 * s, 0.141, -0.099],
          [0.098 * s, 0.091, -0.094],
          [0.087 * s, 0.073, -0.082],
          [0.089 * s, 0.048, -0.091],
        ],
        0.0053,
        outward,
        hair,
        0.34,
      );
      ribbon(
        [
          [0.121 * s, 0.172, -0.016],
          [0.142 * s, 0.144, -0.014],
          [0.158 * s, 0.124, -0.005],
          [0.165 * s, 0.079, 0.008],
          [0.158 * s, 0.058, 0.02],
        ],
        0.0067,
        outward,
        sheen,
        0.33,
      );
      ribbon(
        [
          [0.088 * s, 0.097, 0.082],
          [0.096 * s, 0.069, 0.119],
          [0.115 * s, 0.038, 0.098],
          [0.136 * s, 0.034, 0.069],
        ],
        0.0125,
        [s, -0.15, 0.6],
        hair,
        0.249,
      );
      ribbon(
        [
          [0.074 * s, 0.085, 0.119],
          [0.092 * s, 0.057, 0.117],
          [0.116 * s, 0.019, 0.099],
          [0.111 * s, -0.005, 0.071],
        ],
        0.006,
        [s, -0.18, 0.68],
        hair,
        0.28,
      );
    }
    ribbon(
      [
        [0.021, 0.24, -0.113],
        [0.05, 0.223, -0.157],
        [0.084, 0.179, -0.135],
        [0.107, 0.137, -0.122],
        [0.124, 0.118, -0.081],
      ],
      0.0061,
      [0.1, 0.3, -1],
      hair,
      0.373,
    );
    ribbon(
      [
        [-0.018, 0.228, -0.125],
        [-0.037, 0.197, -0.157],
        [-0.046, 0.18, -0.153],
        [-0.05, 0.154, -0.148],
      ],
      0.0042,
      [0, 0.04, -1],
      hair,
      0.334,
    );
    ribbon(
      [
        [0.066, 0.267, -0.031],
        [0.052, 0.312, -0.008],
        [0.014, 0.326, 0.011],
        [-0.024, 0.319, 0.022],
        [-0.078, 0.27, 0.064],
      ],
      0.007,
      [0, 1, -0.2],
      hair,
      0.371,
    );
    ribbon(
      [
        [0.048, 0.286, -0.031],
        [0.018, 0.317, -0.016],
        [-0.025, 0.337, -0.008],
        [-0.052, 0.32, 0.032],
      ],
      0.0039,
      [0, 0.8, -0.4],
      hair,
      0.371,
    );
    // Fingertip-wide indigo tablet weave with two rows of brass thread.
    const arch = (u, v) => {
      const a = u * 1.774,
        edge = abs(u),
        toward = clamp((edge - 0.71) / 0.29);
      const across = v * (0.98 - 0.77 * ease(toward));
      const r = 0.148 + 0.015 * across - 0.055 * across ** 4 * 0.19 - 0.043 * ease(toward);
      return [sin(a) * r, 0.151 + cos(a) * r, -0.087 + 0.056 * edge * edge + 0.042 * across];
    };
    paint(cloth, 0.217);
    sheet(
      32,
      6,
      (u, v) => [...arch(u * 2 - 1, v * 2 - 1), v < 0.18 || v > 0.82 ? 0x152c42 : 0x244559],
      true,
    );
    const trim = (y, tint, r) => {
      const p = Array.from({ length: 21 }, (_, j) => arch((j - 10) / 10, y));
      cord(tint, p, r, 5, 24);
    };
    trim(-0.87, 0xc18846, 0.00215);
    trim(0.863, 0xdfa75b, 0.00165);
    trim(-0.13, 0x387388, 0.0037);
    paint(metal, 0.12);
    for (let j = -6; j <= 6; j++) {
      const [x, y, z] = arch(j * 0.119, -0.484);
      const a = j * 0.119 * 1.774,
        dx = 0.0049 * sin(a),
        dy = 0.0049 * cos(a);
      oval(brass, x + dx, y + dy, z - 0.004, 0.0041, 0.0048, 0.004, 6);
      if (j % 3 === 0) oval(0xffe8b9, x + dx * 1.52, y + dy * 1.52, z - 0.006, 0.002, 0.002, 0.002, 5);
    }
    for (const s of sides) {
      const [x, y, z] = arch(0.734 * s, -0.3);
      paint(metal, 0.16);
      for (let j = 0; j < 6; j++) {
        const a = (j * PI) / 3;
        oval(
          j % 2 ? brass : flax,
          x + 0.004 * s + 0.007 * sin(a),
          y + 0.011 * cos(a),
          z - 0.005 - 0.008 * sin(a) * s,
          0.004,
          0.0067,
          0.0054,
          6,
        );
      }
      oval(0x23948b, x + 0.011 * s, y, z - 0.012, 0.006, 0.007, 0.007, 7);
    }
  }

  // The underside of each cut breaks over the neckline in small
  // alternating locks. Sigrid's are tucked into the long side plait.
  if (id !== 5) {
    for (let j = -3; j <= 3; j++) {
      const a = j * 0.399,
        x = sin(a),
        z = cos(a),
        v = sin(2.34 * j + id);
      const sweep = id === 0 ? -0.046 : 0.012 * v;
      const bottom = id === 0 ? 0.022 + 0.009 * v : 0.003 + 0.014 * v;
      ribbon(
        [
          [0.079 * x, 0.114, 0.039 + 0.098 * z],
          [0.109 * x, 0.083, 0.044 + 0.089 * z],
          [0.095 * x + sweep * 0.27, 0.061, 0.041 + 0.091 * z],
          [0.085 * x + sweep * 0.5, 0.037, 0.038 + 0.077 * z],
          [0.069 * x + sweep, bottom, 0.037 + 0.056 * z],
        ],
        0.021,
        [x, -0.31, z],
        hair,
        0.16,
        0.68,
      );
    }
  }
  // Feathering along the nape avoids a hard cap from behind.
  if (id !== 0)
    for (let j = 0; j < 7; j++) {
      const a = (j - 3) * 0.435,
        s = sin(a),
        v = cos(a);
      ribbon(
        [
          [0.061 * s, 0.244, 0.035 + 0.061 * v],
          [0.116 * s, 0.191, 0.049 + 0.107 * v],
          [0.123 * s, 0.126, 0.047 + 0.114 * v],
          [0.097 * s - 0.016, 0.076, 0.041 + 0.105 * v],
          [0.061 * s - 0.025, 0.044 + 0.022 * sin(2 * j), 0.023 + 0.096 * v],
        ],
        0.035,
        [s, 0.18, v],
        hair,
        0.284 + j * 0.018,
      );
    }

  if (id === 3 || id === 5 || id === 4) {
    // Pin each lock over the previous one, coiling inward. The pinning
    // keeps the chignon steady while loose ends move independently.
    const baker = id === 5,
      topknot = id === 4;
    const x = id === 3 ? -0.025 : 0,
      y = baker ? 0.108 : topknot ? 0.231 : 0.243,
      z = baker ? 0.169 : 0.164;
    const w = topknot ? 0.067 : 0.096,
      h = baker ? 0.072 : topknot ? 0.06 : 0.091,
      d = topknot ? 0.051 : 0.063;
    oval(deep, flip * x, y, z, w, h, d, 18);
    const rolls = topknot ? 7 : 9;
    for (let i = 0; i < rolls; i++) {
      const angle = (i * tau) / rolls + 0.12;
      function place(delta, r, distance) {
        return [x + r * w * sin(angle + delta), y + r * h * cos(angle + delta), z + distance * d];
      }
      const color = i % 4 === 0 ? sheen : hair;
      ribbon(
        [
          place(-0.41, 0.67, -0.63),
          place(-0.31, 0.98, -0.23),
          place(0, 0.92, 0.56),
          place(0.36, 0.61, 0.85),
          place(0.76, 0.37, 1),
          place(1.27, 0.14, 0.91),
        ],
        topknot ? 0.033 : 0.041,
        [sin(angle), cos(angle), 0.87],
        color,
        0.33 + 0.048 * sin(i * 1.23),
        0.142,
      );
      if (i % 2 === 0)
        ribbon(
          [
            place(-0.36, 0.97, -0.37),
            place(-0.16, 1.14, 0.26),
            place(0.06, 1.05, 0.73),
            place(0.58, 0.87, 0.92),
            place(1.07, 0.49, 1.19),
          ],
          0.008,
          [sin(angle), cos(angle), 1],
          sheen,
          0.43,
          0.53,
        );
    }
    for (const s of sides) {
      const Y = baker ? 0.153 : 0.273;
      ribbon(
        [
          [s * 0.038, Y, 0.127],
          [s * 0.084, Y + 0.022, 0.187],
          [s * 0.134, Y - 0.01, 0.156],
          [s * 0.143, Y - 0.033, 0.118],
          [s * 0.131, Y - 0.062, 0.094],
        ],
        0.006,
        [s, 0, 0.6],
        hair,
        0.27,
      );
      if (topknot) continue;
      const taper = baker ? 0.035 : 0.019;
      ribbon(
        [
          [s * 0.116, 0.164, 0.044],
          [s * 0.139, 0.102, 0.058],
          [s * 0.133, 0.043, 0.07],
          [s * 0.157, 0.016 - 0.5 * taper, 0.048],
          [s * 0.152, -taper, 0.008],
        ],
        0.0092,
        [s, 0.04, 0.14],
        hair,
        0.354,
      );
      ribbon(
        [
          [s * 0.09, 0.202, -0.054],
          [s * 0.124, 0.168, -0.07],
          [s * 0.142, 0.114, -0.059],
          [s * 0.13, 0.071, -0.045],
          [s * 0.099, 0.052, -0.058],
        ],
        0.0145,
        [s, 0.07, -0.43],
        hair,
        0.36,
      );
      ribbon(
        [
          [s * 0.069, 0.241, -0.056],
          [s * 0.105, 0.195, -0.103],
          [s * 0.101, 0.16, -0.124],
          [s * 0.118, 0.119, -0.091],
          [s * 0.144, 0.088, -0.076],
        ],
        0.0069,
        [s, 0.13, -0.7],
        sheen,
        0.384,
      );
      ribbon(
        [
          [s * 0.093, 0.151, -0.083],
          [s * 0.096, 0.123, -0.097],
          [s * 0.082, 0.083, -0.096],
          [s * 0.078, 0.063, -0.084],
          [s * 0.087, 0.044, -0.071],
        ],
        0.0051,
        [s, 0.06, -0.57],
        hair,
        0.29,
      );
    }
    if (id === 3) {
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.54;
        ribbon(
          [
            [0.04 * sin(a), 0.243, -0.084],
            [0.07 * sin(a), 0.285, -0.022],
            [0.093 * sin(a), 0.231 + 0.072 * cos(a), 0.041],
            [0.09 * sin(a), 0.205 + 0.072 * cos(a), 0.108],
            [0.071 * sin(a), 0.213, 0.146],
          ],
          0.028,
          [sin(a), cos(a), -0.3],
          hair,
          0.394,
          0.34,
        );
      }
      ribbon(
        [
          [0.014, 0.213, -0.106],
          [0.049, 0.201, -0.153],
          [0.082, 0.152, -0.133],
          [0.096, 0.119, -0.116],
          [0.087, 0.092, -0.109],
        ],
        0.009,
        [0.32, 0.26, -1],
        sheen,
        0.44,
      );
      ribbon(
        [
          [-0.014, 0.226, -0.111],
          [-0.042, 0.207, -0.154],
          [-0.066, 0.185, -0.15],
          [-0.075, 0.147, -0.126],
        ],
        0.006,
        [0.32, 0.26, -1],
        sheen,
        0.44,
      );
      for (const s of sides) {
        ribbon(
          [
            [s * 0.092, 0.111, 0.114],
            [s * 0.137, 0.082, 0.139],
            [s * 0.144, 0.032, 0.106],
            [s * 0.13, -0.027, 0.083],
            [s * 0.144, -0.065, 0.091],
            [s * 0.15, -0.099, 0.111],
          ],
          0.0121,
          [s, 0, 0.68],
          hair,
          0.296,
        );
        ribbon(
          [
            [s * 0.122, 0.153, 0.071],
            [s * 0.141, 0.095, 0.108],
            [s * 0.146, 0.041, 0.065],
            [s * 0.15, -0.017, 0.06],
            [s * 0.131, -0.047, 0.031],
          ],
          0.0068,
          [s, 0, 0.4],
          sheen,
          0.391,
        );
      }
    }
    // Linen bow on Maja's low bun. The florist uses the same pin
    // with a blue-green silk ribbon threaded through it instead.
    if (!topknot) {
      const color = baker ? 0xb04127 : 0x2d766d;
      const Y = baker ? 0.159 : 0.233,
        Z = baker ? 0.223 : 0.24;
      paint(cloth, 0.233);
      for (const s of sides) {
        cord(
          color,
          [
            [x * flip, Y, Z],
            [x * flip + s * 0.048, Y + 0.034, Z - 0.014],
            [x * flip + s * 0.075, Y + 0.027, Z - 0.032],
            [x * flip + s * 0.071, Y + 0.001, Z - 0.024],
            [x * flip + s * 0.042, Y - 0.005, Z - 0.014],
            [x * flip, Y, Z],
          ],
          (t) => 0.007 + 0.004 * sin(PI * t),
          7,
          15,
        );
        const tail = (u, v) => {
          const radial = (u - 0.5) * 0.025,
            dx = 0.058 * sin(v * 1.69);
          return [
            x * flip + s * (radial + dx),
            Y - v * (s < 0 ? 0.098 : 0.077) + 0.014 * (u - 0.5) * v,
            Z + 0.012 + 0.016 * sin(v * 3.38) - 0.018 * v + 0.008 * sin(u * PI),
            u === 0 || u === 1 ? brass : color,
          ];
        };
        sheet(4, 8, tail, s > 0);
        sheet(4, 8, tail, s < 0);
      }
      oval(color, x * flip, Y, Z + 0.006, 0.021, 0.016, 0.013, 9);
      paint(metal, 0.17);
      oval(brass, x * flip, Y, Z + 0.014, 0.012, 0.012, 0.007, 8);
    }
  }
  if (id === 3) {
    // Tiny folded leaves under a garland of dog roses.
    const arch = (u) => [0.141 * sin(u), 0.153 + 0.145 * cos(u), -0.091 + 0.041 * (abs(u) / 1.52) ** 1.35];
    const path = Array.from({ length: 21 }, (_, j) => arch((j - 10) * 0.15));
    paint(cloth, 0.193);
    cord(0x224038, path, 0.0112, 7, 24);
    cord(
      0x9bbd63,
      path.map(([x, y, z]) => [x, y + 0.009, z - 0.007]),
      0.0032,
      5,
      25,
    );
    for (let j = -6; j <= 6; j++) {
      const a = j * 0.223;
      const [x, y, z] = arch(a);
      for (const dir of [-1, 1]) {
        const fold = (u, v) => {
          const reach = sin(PI * v),
            dx = 0.004 + 0.027 * v,
            dy = 0.017 * v * dir;
          const w = (u - 0.5) * 0.012 * reach;
          return [
            x + (dx - w * dir) * sin(a) + (dy + w) * cos(a),
            y + (dx - w * dir) * cos(a) - (dy + w) * sin(a),
            z - 0.002 - 0.01 * reach * (1 - abs(0.5 - u)),
            u === 0.5 ? 0xa4bd5f : 0x4d853f,
            0.87 + 0.21 * v,
          ];
        };
        sheet(2, 5, fold, true);
        sheet(2, 5, fold, false);
      }
      if (j % 2 === 0) {
        const r = 0.014 + 0.0035 * cos(j * 2.1);
        paint(cloth, 0.11);
        for (let h = 0; h < 5; h++) {
          const b = (tau * h) / 5 + 0.63 * j;
          oval(
            j % 4 ? 0xed6774 : 0xffede2,
            x + r * sin(b) + 0.009 * sin(a),
            y + r * cos(b) + 0.009 * cos(a),
            z - 0.012 - 0.005 * sin(b),
            r * 0.79,
            r * 0.922,
            r * 0.612,
            7,
          );
        }
        paint(metal, 0.075);
        oval(brass, x + 0.009 * sin(a), y + 0.009 * cos(a), z - 0.022, 0.008, 0.008, 0.007, 7);
      } else {
        paint(cloth, 0.1);
        oval(0xe6a9cc, x, y, z - 0.013, 0.006, 0.009, 0.007, 6);
      }
    }
  }

  if (id === 1 && !c.indoors) {
    // Hand-woven brim, very slightly lifted above the brow.
    const rows = [
      [0.216, 0.136],
      [0.209, 0.188],
      [0.203, 0.233],
      [0.203, 0.246],
      [0.208, 0.251],
      [0.217, 0.251],
      [0.221, 0.246],
      [0.221, 0.228],
      [0.229, 0.191],
      [0.231, 0.163],
      [0.239, 0.147],
      [0.294, 0.136],
      [0.316, 0.129],
      [0.328, 0.116],
      [0.335, 0.084],
      [0.337, 0.003],
    ];
    paint(cloth, 0.34);
    const brim = (u, index, outset = 0) => {
      const a = u * tau,
        [y, r] = rows[index],
        rim = clamp((r - 0.145) / 0.098);
      const rise = 0.008 * sin(3 * a + 0.982) - 0.009 * cos(a);
      return [(r + outset) * sin(a), y + rim * rise, 0.015 + 0.002 * rim + (r * 1.028 + outset) * cos(a)];
    };
    sheet(44, rows.length - 1, (u, v, j, i) => [
      ...brim(u, i),
      i === 4 || i === 5 ? 0x9e4c27 : i < 5 ? 0xcc8c39 : 0xe5ad4e,
      0.936 + 0.064 * (j % 2),
    ]);
    paint(cloth, 0.083);
    for (const [index, tint] of [
      [3, 0xda7e2a],
      [5, 0xffdf92],
      [7, 0xe5a54c],
      [8, 0xffcf75],
      [13, 0xffca5e],
    ]) {
      const thread = Array.from({ length: 45 }, (_, j) => brim(j / 44, index, 0.0009));
      cord(tint, thread, 0.0025, 5, 44);
    }
    paint(hide, 0.258);
    loft(
      0x803327,
      [
        [0.236, 0.154, 0.159, 0.015],
        [0.242, 0.155, 0.159, 0.015],
        [0.259, 0.15, 0.155, 0.015],
        [0.264, 0.149, 0.154, 0.015],
      ],
      40,
    );
    loft(
      0xe9ac52,
      [
        [0.24, 0.156, 0.161, 0.015],
        [0.243, 0.156, 0.161, 0.015],
      ],
      40,
    );
    // Barley ears tucked into a leather band.
    paint(cloth, 0.13);
    for (let j = 0; j < 2; j++) {
      const ear = (t) => [
        0.117 + (0.113 - 0.059 * j) * t,
        0.239 + 0.127 * t + 0.009 * j,
        -0.084 - 0.032 * t + 0.018 * j,
      ];
      cord(0xf5cf7e, [ear(0), ear(0.5), ear(1)], 0.0016, 5, 4);
      for (let i = 0; i < 7; i++) {
        const u = 0.294 + 0.079 * i,
          s = i % 2 ? 1 : -1;
        const [x, y, z] = ear(u + 0.136);
        cord(
          i % 3 ? 0xffdb75 : 0xffc74e,
          [ear(u), [x + s * 0.009, y - s * 0.006, z], [x + s * 0.018, y + 0.009 - s * 0.008, z]],
          (u) => 0.00033 + 0.006 * sin(PI * u) ** 1.48,
          6,
          6,
        );
      }
    }
    paint(metal, 0.17);
    oval(brass, 0.129, 0.25, -0.079, 0.012, 0.012, 0.011, 8);
  }

  if (old) {
    const long = id === 4,
      L = long ? 0.084 : 0.052;
    paint(locks, 0.3);
    loft(
      hair,
      [
        [-L * 0.797, 0.017, 0.011, -0.102],
        [-L * 0.577, 0.046, 0.026, -0.088],
        [-L * 0.267, 0.069, 0.044, -0.067],
        [0.008, 0.085, 0.064, -0.045],
        [0.027, 0.092, 0.069, -0.043],
        [0.044, 0.074, 0.054, -0.043],
      ],
      22,
    );
    for (const s of sides) {
      const silver = long ? 0x8c6458 : 0xcbbcb7;
      ribbon(
        [
          [s * 0.105, 0.136, -0.025],
          [s * 0.115, 0.097, -0.04],
          [s * 0.102, 0.065, -0.056],
          [s * 0.093, 0.027, -0.062],
          [s * 0.072, 0.001, -0.08],
        ],
        0.023,
        [s, 0.01, -0.5],
        hair,
        0.286,
      );
      ribbon(
        [
          [s * 0.078, 0.043, 0.005],
          [s * 0.09, 0.025, -0.003],
          [s * 0.084, 0.002, -0.024],
          [s * 0.06, -L * 0.64, -0.033],
        ],
        0.022,
        [s, -0.16, 0.5],
        hair,
        0.24,
      );
      ribbon(
        [
          [s * 0.109, 0.109, -0.011],
          [s * 0.114, 0.081, -0.037],
          [s * 0.118, 0.041, -0.041],
          [s * 0.094, 0.014, -0.069],
        ],
        0.012,
        [s, 0.01, -0.31],
        silver,
        0.377,
      );
      for (let j = 0; j < 5; j++) {
        const a = 0.076 + j * 0.291,
          r = sin(a),
          q = cos(a);
        const offset = 0.006 * sin(j * 4.24 + 1.39 * s),
          y = -L + 0.063 * r * r + offset;
        ribbon(
          [
            [s * 0.093 * r, 0.03 + 0.035 * r * r, -0.033 - 0.071 * q],
            [s * 0.099 * r, 0.017 + 0.033 * r * r, -0.041 - 0.078 * q],
            [s * 0.098 * r, 0.002 + 0.026 * r * r, -0.046 - 0.08 * q],
            [s * 0.084 * r, 0.57 * y, -0.062 - 0.066 * q],
            [s * 0.062 * r + offset, y, -0.076 - 0.04 * q],
          ],
          0.02 + 0.004 * r,
          [s * r, -0.12, -q],
          j === 3 ? silver : hair,
          0.361 + 0.084 * cos(j + 1.34 * s),
        );
        if (j % 2 === 0)
          ribbon(
            [
              [s * 0.095 * r, 0.019 + 0.036 * r * r, -0.047 - 0.067 * q],
              [s * 0.105 * r, 0.004 + 0.029 * r * r, -0.051 - 0.084 * q],
              [s * 0.086 * r + offset, 0.61 * y, -0.07 - 0.067 * q],
              [s * 0.052 * r + offset, y - 0.012, -0.072 - 0.058 * q],
            ],
            0.0067,
            [s * r, -0.12, -q],
            hair,
            0.359,
          );
      }
      const sweep = long ? 0.014 : 0;
      ribbon(
        [
          [0, 0.065, -0.119],
          [s * 0.014, 0.066, -0.13],
          [s * 0.036, 0.059, -0.136],
          [s * 0.062, 0.05, -0.122],
          [s * 0.077, 0.051 - sweep, -0.119],
          [s * 0.086, 0.062 - 2 * sweep, -0.122],
        ],
        0.0138,
        [s * 0.24, 0.03, -1],
        hair,
        0.435,
      );
      ribbon(
        [
          [s * 0.011, 0.066, -0.127],
          [s * 0.023, 0.061, -0.14],
          [s * 0.046, 0.053, -0.141],
          [s * 0.064, 0.041 - sweep, -0.128],
          [s * 0.074, 0.036 - sweep, -0.109],
        ],
        0.0094,
        [s * 0.24, 0.03, -1],
        hair,
        0.415,
      );
      ribbon(
        [
          [s * 0.022, 0.061, -0.134],
          [s * 0.041, 0.061, -0.144],
          [s * 0.069, 0.063 - sweep, -0.131],
          [s * 0.084, 0.074 - sweep, -0.116],
        ],
        0.0041,
        [s * 0.24, 0.03, -1],
        silver,
        0.382,
      );
    }
    ribbon(
      [
        [-0.007, 0.021, -0.113],
        [0.002, 0.009, -0.129],
        [-0.008, -0.37 * L, -0.138],
        [0.01, -0.73 * L, -0.138],
        [0.008, -1.15 * L, -0.11],
      ],
      0.0193,
      [0, 0.1, -1],
      hair,
      0.24,
    );
  }
  paint(cloth, 0.45);
  if (c.indoors) return rig.update;
  if (id === 2) {
    // Ribbed wool watch cap with a rolled cuff.
    loft(
      0xc85424,
      [
        [0.196, 0.144, 0.166, 0.016],
        [0.236, 0.152, 0.168, 0.016],
        [0.252, 0.152, 0.166, 0.015],
        [0.283, 0.145, 0.157, 0.015],
        [0.308, 0.128, 0.138, 0.019],
        [0.333, 0.099, 0.112, 0.029],
        [0.348, 0.069, 0.08, 0.042],
        [0.355, 0.035, 0.037, 0.057],
        [0.356, 0.006, 0.006, 0.058],
      ],
      36,
      1,
      0.012,
    );
    const rib = (a, y, r = 0.002) => {
      const w = 0.153 + r + 0.0061 * sin(PI * y);
      return [sin(a) * w, 0.179 + 0.059 * y, 0.015 + cos(a) * w * 1.125];
    };
    sheet(48, 6, (u, v) => [...rib(tau * u, v, -0.0007), v < 0.09 || v > 0.91 ? 0x8b3022 : 0xac3e21]);
    paint(cloth, 0.081);
    for (let i = 0; i < 41; i++) {
      const a = (tau * i) / 41;
      cord(
        0xcf5224,
        [rib(a, 0.019), rib(a + 0.016, 0.22), rib(a + 0.023, 0.73), rib(a + 0.008, 0.981)],
        (u) => 0.0064 + 0.0028 * sin(PI * u),
        6,
        5,
      );
    }
    const hem = (v) => Array.from({ length: 37 }, (_, j) => rib((j * tau) / 36, v, 0.002));
    cord(0xac331e, hem(0.005), 0.0035, 5, 37);
    cord(0xd05924, hem(0.996), 0.0043, 5, 37);
    paint(cloth, 0.26);
    oval(flax, 0, 0.369, 0.061, 0.039, 0.04, 0.039, 13);
    for (let j = 0; j < 9; j++) {
      const a = (j * tau) / 9;
      oval(
        j % 2 ? flax : 0xffd99f,
        0.032 * sin(a),
        0.366 + 0.008 * cos(3 * a),
        0.061 + 0.032 * cos(a),
        0.011,
        0.017,
        0.011,
        7,
      );
    }
  } else if (id === 5) {
    // Smooth gathered linen with the fullness tucked under the band.
    sheet(60, 16, (u, v) => {
      const a = u * tau,
        b = v * PI * 0.65 - 0.49;
      const fold = cos(a * 12 + 0.7 * sin(4 * a) + v * 3);
      const r = (0.168 + 0.011 * fold * (1 - v) ** 0.72) * cos(b);
      return [
        r * sin(a),
        0.271 + 0.1 * sin(b) - 0.021 * cos(a) * (1 - v),
        0.019 + r * 1.015 * cos(a),
        flax,
        0.938 + 0.063 * fold,
      ];
    });
    const cuff = (u, v) => {
      const a = u * tau,
        r = 0.151 + 0.009 * sin(v * PI) + 0.008 * v;
      return [sin(a) * r, 0.184 + 0.056 * v - 0.025 * cos(a), 0.011 + cos(a) * r * 1.095];
    };
    sheet(44, 12, (u, v, j, i) => [
      ...cuff(u, v),
      i === 2 || i === 10 ? 0xb64d32 : i < 2 || i > 10 ? 0xe4bd92 : flax,
    ]);
    paint(cloth, 0.115);
    for (let j = 0; j < 52; j++) {
      const a = (j + 0.5) / 52;
      cord(
        j % 2 ? 0xc35c3e : 0xd99c53,
        [cuff(a - 0.007, j % 2 ? 0.41 : 0.6), cuff(a + 0.007, j % 2 ? 0.6 : 0.41)],
        0.00154,
        4,
        2,
      );
    }
  } else if (id === 6) {
    loft(
      0x21335b,
      [
        [0.185, 0.151, 0.168, 0.015],
        [0.19, 0.153, 0.171, 0.015],
        [0.215, 0.155, 0.174, 0.015],
        [0.23, 0.164, 0.179, 0.013],
        [0.249, 0.173, 0.185, 0.008],
        [0.266, 0.172, 0.187, 0.008],
        [0.283, 0.162, 0.177, 0.01],
        [0.301, 0.13, 0.138, 0.016],
        [0.308, 0.08, 0.091, 0.018],
        [0.309, 0.002, 0.002, 0.018],
      ],
      34,
    );
    loft(
      0xe7ac42,
      [
        [0.211, 0.156, 0.175, 0.015],
        [0.219, 0.158, 0.177, 0.015],
      ],
      34,
    );
    loft(
      0x334675,
      [
        [0.264, 0.174, 0.189, 0.008],
        [0.268, 0.174, 0.189, 0.008],
      ],
      34,
    );
    paint(metal, 0.17);
    for (const s of sides) {
      const curve = [
        [s * 0.139, 0.201, -0.069],
        [s * 0.115, 0.198, -0.105],
        [s * 0.084, 0.195, -0.136],
        [s * 0.04, 0.194, -0.154],
        [0, 0.193, -0.161],
      ];
      cord(brass, curve, 0.0035, 6, 11);
      oval(brass, s * 0.138, 0.201, -0.067, 0.009, 0.01, 0.01, 8);
    }
    paint(hide, 0.36);
    loft(
      0x32283a,
      [
        [0.176, 0.13, 0.089, -0.115],
        [0.185, 0.134, 0.092, -0.112],
        [0.205, 0.123, 0.061, -0.099],
      ],
      20,
      0.83,
    );
    paint(metal, 0.23);
    oval(brass, 0, 0.248, -0.179, 0.023, 0.021, 0.006);
    for (const s of sides)
      for (let j = 0; j < 3; j++)
        cord(
          brass,
          [
            [s * 0.014, 0.245 - j * 0.005, -0.177],
            [s * (0.068 - 0.01 * j), 0.264 - j * 0.009, -0.166],
          ],
          0.0034,
          5,
          2,
        );
  }
  return rig.update;
}
