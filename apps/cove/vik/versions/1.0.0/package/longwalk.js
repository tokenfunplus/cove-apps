import { advancePeak, elderPose, rim, rockWall, peakPoint, crag, patrolStart } from './sleeper.js';
// Kinematics in metres. Simulation, the camera and the articulated figure
// use exactly the same frame, including the little side-to-side weight shift.
const { sin, cos, hypot, abs, PI, floor } = Math;
export const hollow = { x: 460, z: -2708 };
export const idol = { x: 227, z: -2702, y: 94, yaw: 0.642 };
const radius = 113,
  stride = 4.25,
  stepAngle = PI / 15;
export const span = 44,
  deck = 128;
export const closeToVale = (x, z) => z < -1970 && z > -3440 && abs(x - hollow.x) < 730;
const smooth = (t) => ((t = Math.min(1, Math.max(0, t))), t * t * (3 - 2 * t));
export function valeRelief(x, z, h, noise) {
  if (z > -2350 || z < -3066 || x < 60 || x > 860) return h;
  const r = hypot((x - hollow.x) / 399, (z - hollow.z) / 356);
  if (r >= 1) return h;
  const pass = 1 - smooth(hypot((x - 454) / 123, (z + 2450) / 76));
  const floor =
    94 +
    noise(x * 0.008, z * 0.01) * 7 +
    noise(x * 0.034, z * 0.027) * 1.7 +
    11 * sin(x * 0.047 + 1.74) * sin(z * 0.033) * smooth((r - 0.39) * 4);
  const lip = smooth((r - 0.51) / 0.49);
  const slope = floor + (h - floor) * lip - 16 * pass;
  // A shelf in the saddle gives an unobstructed first view and a running start.
  const ledge = 1 - smooth((hypot((x - 461) / 37, (z + 2377) / 26) - 0.52) / 0.48);
  return slope + (267.5 + 0.43 * sin(x * 0.17 + z * 0.11) - slope) * ledge;
}
export function walkingPose(t) {
  const beat = t / stride,
    phase = beat * PI,
    a = beat * stepAngle - 0.48;
  const r = radius + 1.42 * sin(phase + 0.2);
  const yaw = a + PI / 2 + 0.034 * sin(phase);
  return {
    x: hollow.x + sin(a) * r,
    z: hollow.z + cos(a) * r,
    y: 94 + 1.22 * sin(2 * phase - 0.84),
    yaw,
    c: cos(yaw),
    s: sin(yaw),
    beat,
    phase,
  };
}
export function stepPose(g, side, height, rear = false) {
  const f = g.beat + (side === 1 ? 0 : 1) + (rear ? 0.5 : 0);
  const base = f - (f % 2) - (side === 1 ? 0 : 1),
    u = Math.max(0, (f % 2) - 1);
  // The stance foot stays fixed in world space for an entire half cycle.
  const a = (base + 0.5 + smooth(u) * 2) * stepAngle - 0.48 + (rear ? -0.517 : 0.175),
    r = radius - side * (rear ? 27 : 39);
  const x = hollow.x + sin(a) * r,
    z = hollow.z + cos(a) * r;
  return { x, z, y: height(x, z) + 8.4 * sin(PI * u), yaw: a + PI / 2 };
}
export function localPoint(g, x, z) {
  const a = x - g.x,
    b = z - g.z;
  return { x: a * g.c - b * g.s, z: a * g.s + b * g.c };
}
export function worldPoint(g, x, z) {
  return { x: g.x + g.c * x + g.s * z, z: g.z - g.s * x + g.c * z };
}
function platform(g, x, z, margin = 0) {
  if (!g) return 0;
  const v = localPoint(g, x, z),
    s = Math.sign(v.x);
  return hypot((abs(v.x) - span) / (19.3 + margin), v.z / (16.8 + margin)) < 1 ? s : 0;
}
export function resetVale(p, save, height) {
  p.onGiant = 0;
  p.leavingShoulder = 0;
  p.giant = null;
  p.peak = Number.isFinite(save?.peakAge) && save.peakAge >= 0 ? elderPose(save.peakAge, height) : null;
  p.stepOffset =
    Number.isFinite(save?.stepOffset) && save.stepOffset >= 0 ? save.stepOffset % (30 * stride) : 0;
  // A camp saved on the old stationary summit still names the same ledge.
  if (
    abs(save?.onGiant) === 2 &&
    p.canGlide &&
    !save.mounted &&
    p.peak?.age > patrolStart &&
    !rim(p.peak, p.x, p.z)
  ) {
    const last = elderPose(patrolStart),
      side = Math.sign(save.onGiant);
    const x = p.x - last.x,
      z = p.z - last.z;
    if (Math.hypot((x - side * crag.reach) / 31, z / 27) <= 1) {
      Object.assign(p, peakPoint(p.peak, x, z));
      p.yaw -= p.peak.yaw;
    }
  }
  advanceVale(p, height);
  if (abs(save?.onGiant) === 2 && p.canGlide && !save.mounted && rim(p.peak, p.x, p.z)) {
    p.onGiant = rim(p.peak, p.x, p.z);
    p.y = p.peak.y;
  } else if (save?.onGiant && p.giant && p.canGlide && !p.island && !save.mounted) {
    p.onGiant = platform(p.giant, p.x, p.z);
    if (p.onGiant) p.y = p.giant.y + deck;
  }
}
export function advanceVale(p, height, dt = 0) {
  advancePeak(p, dt, height);
  if (!closeToVale(p.x, p.z)) {
    p.giant = null;
    if (abs(p.onGiant) !== 2) p.onGiant = 0;
    return;
  }
  const prev = p.giant,
    g = (p.giant = walkingPose(p.time + p.stepOffset));
  if (prev && abs(p.onGiant) === 1) {
    const v = localPoint(prev, p.x, p.z);
    Object.assign(p, worldPoint(g, v.x, v.z));
    p.y = g.y + deck;
    p.yaw -= g.yaw - prev.yaw;
  }
  const footfall = Math.floor(2 * g.beat);
  g.footfall = footfall;
  g.contact = [1, 2, 0, 3][footfall % 4];
  g.footAge = (g.beat - footfall * 0.5) * stride;
  g.feet = [
    stepPose(g, -1, height),
    stepPose(g, 1, height),
    stepPose(g, -1, height, true),
    stepPose(g, 1, height, true),
  ];
}
export function stepOff(p) {
  if (!p.onGiant) return false;
  if (
    p.grounded &&
    (abs(p.onGiant) === 2 ? rim(p.peak, p.x, p.z) : platform(p.giant, p.x, p.z)) === p.onGiant
  )
    return false;
  p.leavingShoulder = p.vy > 0 ? p.onGiant : 0;
  p.onGiant = 0;
  p.grounded = false;
  p.flight = true;
  return true;
}
// When gliding towards a moving meadow, a small lee adjusts the descent.
// It never steers, and a dive or any steering input cancels the flare.
export function landInLee(p, input, dt) {
  const g = p.giant;
  if (
    !g ||
    p.leavingShoulder ||
    p.y < g.y + deck ||
    p.y > g.y + deck + 18 ||
    p.vy >= 0 ||
    !p.glide ||
    p.dive > 0.07 ||
    Math.abs(input.right) > 0.1 ||
    Math.abs(input.forward) > 0.1 ||
    p.lift > 0.1
  )
    return;
  const speed = Math.hypot(p.vx, p.vz);
  if (speed < 5) return;
  for (const s of [-1, 1]) {
    const center = worldPoint(g, span * s, 0);
    const dx = center.x - p.x,
      dz = center.z - p.z;
    const ahead = (dx * p.vx + dz * p.vz) / speed;
    if (ahead <= 0 || ahead > 66) continue;
    const t = ahead / speed;
    const next = walkingPose(g.beat * stride + t);
    const point = worldPoint(next, span * s, 0);
    if (hypot(point.x - p.x - p.vx * t, point.z - p.z - p.vz * t) > 16) continue;
    const sink = Math.max(-6.8, Math.min(-0.65, (next.y + deck - p.y) / Math.max(0.1, t)));
    p.vy += (sink - p.vy) * (1 - Math.exp(-11 * dt));
    return;
  }
}
export function catchShoulder(p, oy) {
  const g = p.giant;
  if (abs(p.leavingShoulder) === 2) {
    if (rim(p.peak, p.x, p.z, 1.4) !== p.leavingShoulder) p.leavingShoulder = 0;
    else if (p.glide) {
      p.y = Math.max(p.y, p.peak.y + 0.5);
      return false;
    }
  }
  if (g && abs(p.leavingShoulder) === 1) {
    const above = platform(g, p.x, p.z, 1.2) === p.leavingShoulder;
    if (!above) p.leavingShoulder = 0;
    else if (p.glide) {
      // A launch crosses its own platform before it can clear the lip.
      // Stay over the grass instead of immediately snapping back to land.
      p.y = Math.max(p.y, g.y + deck + 0.46);
      return false;
    }
  }
  const side = rim(p.peak, p.x, p.z, -0.32) || platform(g, p.x, p.z, -0.32);
  if (!side || p.vy > 0 || !p.canGlide) return false;
  const top = abs(side) === 2 ? p.peak.y : g.y + deck;
  if (p.y > top + (p.glide ? 2.25 : 0.3) || oy < top - 0.65) return false;
  p.onGiant = side;
  p.leavingShoulder = 0;
  p.y = top;
  p.vy = 0;
  p.vx *= 0.12;
  p.vz *= 0.12;
  p.grounded = true;
  p.flight = p.glide = p.island = false;
  p.lift = p.skim = p.turn = 0;
  return true;
}
const statueBlocks = [
  [0, -47, 48, 57],
  [0, -85, 34, 43],
  [0, 0, 44, 61],
  [-22, 38, 19, 29],
  [22, 38, 19, 29],
  [-15, 68, 13, 21],
  [15, 68, 13, 21],
  [0, 9, 30, 122],
  [0, 17, 21, 148],
  [0, 40, 18, 128],
  [0, 59, 12, 112],
].map(([x, z, r, h]) => ({
  x: idol.x + x * cos(idol.yaw) + z * sin(idol.yaw),
  z: idol.z + z * cos(idol.yaw) - x * sin(idol.yaw),
  r,
  top: idol.y + h,
}));
// The monument, head, legs and deep body of the shoulder are solid, but
// a traveler on the valley floor can walk straight between the feet.
export function keepClear(p) {
  rockWall(p);
  const g = p.giant;
  if (!g || p.onGiant) return;
  function push(x, z, r) {
    const a = p.x - x,
      b = p.z - z,
      d = hypot(a, b);
    if (d < r) {
      p.x = x + (d ? a / d : 1) * r;
      p.z = z + (d ? b / d : 0) * r;
    }
  }
  for (const f of statueBlocks) if (p.y < f.top) push(f.x, f.z, f.r);
  if (!g.feet) return;
  const h = p.y - g.y;
  if (h > 49 && h < 155) {
    for (const offset of [-53, -26, 0, 21]) {
      const a = worldPoint(g, 0, offset);
      push(a.x, a.z, h > 123 ? 19 : h > 70 ? 37 : 24);
    }
  }
  for (const [i, f] of g.feet.entries()) {
    const side = i * 2 - 1;
    if (h < 58 && p.y > f.y - 2) push(f.x, f.z, 19.5);
    if (i < 2 && h > 93 && h < deck - 0.6) {
      const a = worldPoint(g, span * side, 0);
      push(a.x, a.z, h < 110 ? 13 : 19);
    }
  }
}
export function obstructsVale(g, x, y, z) {
  if (!g) return false;
  if (statueBlocks.some((f) => y < f.top && hypot(x - f.x, z - f.z) < f.r - 0.8)) return true;
  if (!g.feet) return false;
  const h = y - g.y;
  if (h > 52 && h < 173 && hypot(x - g.x, z - g.z) < (h > 125 ? 18 : 25)) return true;
  if (h > 100 && h < deck - 0.3 && platform(g, x, z)) return true;
  return h < 54 && g.feet.some((f) => y > f.y && hypot(x - f.x, z - f.z) < 10);
}
