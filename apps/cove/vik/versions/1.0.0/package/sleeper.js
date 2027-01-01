// The snow crown, shoulder landings, footprints and their sound share one
// clock. Nothing in this encounter needs a cutscene or a navigation marker.
const { hypot, sin, cos, PI, abs, max, min } = Math;
export const crag = { x: 676, z: -3560, base: 122, reach: 133 };
const blend = (a, b, x) => {
  const k = max(0, min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export function cirque(x, z, h, noise) {
  if (z > -2820 || z < -4110 || x < 150 || x > 1202) return h;
  const dx = x - crag.x,
    dz = z + 3435;
  const r = hypot(dx / 514, dz / 646);
  const valley = 1 - blend(0.5, 1, r);
  const spine = 564 + 56 * sin((z + 2890) * 0.018);
  const pass = (1 - blend(24, 110, abs(x - spine))) * blend(-2820, -2930, z) * blend(-3160, -3060, z);
  const basin = max(valley, pass);
  if (!basin) return h;
  const furrow = blend(129, 299, abs(dx)) + blend(155, 350, abs(dz));
  const roll = noise(x * 0.008, z * 0.012) * 11 + noise(x * 0.041, z * 0.037) * 1.9;
  const bed =
    crag.base +
    roll * (0.14 + 0.67 * furrow) +
    22 * pass * (1 - blend(-3052, -3088, z)) +
    18 * blend(260, 378, dz);
  const rim = 60 * blend(0.56, 0.83, r) * (1 - blend(0.83, 1, r)) * (1 - pass);
  const ground = h + (bed - h) * basin + rim;
  const shelf = 1 - blend(0.39, 1, hypot((x - crag.x) / 107, (z + 3096) / 52));
  return ground + (138 + sin(0.1 * x) * 0.36 + 0.15 * cos(0.08 * z) - ground) * shelf;
}
export function inPass(x, z) {
  return (
    z < -2850 &&
    z > -3700 &&
    ((abs(x - crag.x) < 47 && z < -3100) || (z > -3140 && abs(x - (564 + 56 * sin((z + 2890) * 0.018))) < 21))
  );
}
// The two near outcrops plant first. After the ridge lifts they
// take their weight off the ground and swing opposite the stepping foot.
export const steps = [1.1, 1.96, 2.9, 3.65, 5.5, 8.56, 12.25];
// The opening strides lead tangentially into a broad oval. Drift from the
// original crown to the western side of the circuit over the first half lap.
export const patrolStart = steps[steps.length - 1],
  cadence = 5.25,
  lapTime = cadence * 36;
const turn = (2 * PI) / lapTime;
function center(time) {
  const t = max(0, time),
    a = t * turn;
  const entry = 1 - blend(0, 3.83, a);
  return { x: crag.x + 162 * (entry - cos(a)), z: -3445 + 43 * entry + 198 * sin(a) };
}
function route(time) {
  const t = max(0, time),
    a = t * turn;
  const p = center(t),
    f = center(t + 0.045),
    b = center(t - 0.045);
  const raw = Math.atan2(f.x - b.x, f.z - b.z);
  const yaw = t > 0 ? a + Math.atan2(sin(raw - a), cos(raw - a)) : 0;
  return { x: p.x, z: p.z, yaw, c: cos(yaw), s: sin(yaw) };
}
export function peakPoint(e, x, z) {
  return { x: e.x + e.c * x + e.s * z, z: e.z - e.s * x + e.c * z };
}
export function peakLocal(e, x, z) {
  const u = x - e.x,
    v = z - e.z;
  return { x: u * e.c - v * e.s, z: u * e.s + v * e.c };
}
export function shoulderAt(e, side) {
  return peakPoint(e, crag.reach * side, 0);
}
function station(index, side, height) {
  const pose = route((index + 0.49) * cadence);
  const p = peakPoint(pose, side * 76, 0);
  return { ...p, y: height ? height(p.x, p.z) : crag.base, yaw: pose.yaw };
}
export function elderPose(age, height) {
  const t = max(0, age),
    elapsed = max(0, t - patrolStart);
  const rise = 0.25 * blend(1.82, 3.56, t) + 0.75 * blend(3.23, 5.78, t);
  const first = blend(5.96, steps[5], t),
    second = blend(9.13, steps[6], t);
  const beat = elapsed / cadence,
    n = Math.floor(beat),
    phase = beat - n;
  const cycle = blend(0.09, 1, phase),
    lift = sin(PI * cycle),
    sign = n % 2 === 0 ? 1 : -1;
  const roll = sin(PI * first) - sin(PI * second) + sign * lift * 0.41;
  const frame = route(elapsed);
  const shake = blend(0.29, 1.42, t) * (1 - blend(3.9, 5.63, t));
  const x = frame.x + 2.65 * shake * sin(t * 17) + 14 * roll * frame.c;
  const z =
    frame.z -
    158 +
    37 * rise +
    60 * blend(5.25, 8.95, t) +
    61 * blend(8.95, patrolStart, t) -
    14 * roll * frame.s;
  const ageOfStep = phase * cadence;
  const thud =
    steps.reduce((h, k) => h + (t > k && t < k + 3 ? sin((t - k) * 11) * Math.exp(-(t - k) * 3) : 0), 0) +
    (n ? sin(ageOfStep * 10) * Math.exp(-ageOfStep * 3) * 0.55 : 0);
  const y =
    crag.base +
    24 +
    rise * 320 +
    5.2 * shake * sin(t * 12) -
    7.32 * thud +
    9 * (sin(PI * first) + sin(PI * second)) +
    rise * 2.4 * sin(t * 0.72) +
    3.4 * lift;
  const pose = { x, y, z, yaw: frame.yaw, c: frame.c, s: frame.s };
  const feet = [-1, 1].map((s, i) => {
    const k = i === 0 ? first : second;
    const start = {
      x: crag.x + s * (i === 0 ? 75 : 78),
      y: crag.base + 46 * sin(PI * k) - 69 * (1 - rise),
      z: crag.z + (i === 0 ? -4 : 11) + (i === 0 ? 142 : 178) * k,
      yaw: 0,
    };
    if (!elapsed) return { ...start, swing: k === 1 ? 0 : sin(PI * k) };
    // The supporting foot remains fixed in the terrain coordinate system.
    const moving = n % 2 === i;
    const last = moving ? n - 1 : n;
    const a = last < 1 + i ? start : station(last, s, height);
    if (!moving) return { ...a, swing: 0 };
    const b = station(n + 1, s, height);
    return {
      x: a.x + (b.x - a.x) * cycle,
      y: a.y + (b.y - a.y) * cycle + lift * 25,
      z: a.z + (b.z - a.z) * cycle,
      yaw: a.yaw + (b.yaw - a.yaw) * cycle,
      swing: lift,
    };
  });
  const arms = [-1, 1].map((s, i) => {
    const plant = blend(i === 0 ? 1.16 : 1.76, steps[i + 2], t);
    const up = blend(3.87 + i * 0.38, 5.83 + i * 0.44, t);
    const sway = s * roll;
    const x0 = crag.x + s * (152 + plant * 83);
    const y0 = crag.base - 111 + 168 * plant + 55 * (1 - plant) * sin(PI * plant);
    const z0 = crag.z + 58 + 56 * plant;
    const idle = sin(t * 0.72 + s * 0.8);
    const end = peakPoint(pose, s * (207 + 9 * idle + 13 * sway), 36 + s * 17 + 72 * sway + 11 * idle);
    return {
      x: x0 + (end.x - x0) * up,
      y: y0 + (y - 224 + 14 * s + 13 * idle + 19 * abs(sway) - y0) * up,
      z: z0 + (end.z - z0) * up,
      plant,
      lift: up,
    };
  });
  const impact = n ? { ...feet[(n - 1) % 2], at: patrolStart + n * cadence, size: 3.24 } : null;
  return { ...pose, age, feet, arms, rise, roll, shake, thud, impact };
}
export function rim(e, x, z, margin = 0) {
  if (!e || e.rise < 0.94) return 0;
  const local = peakLocal(e, x, z);
  return hypot((abs(local.x) - crag.reach) / (30.4 + margin), local.z / (26.5 + margin)) < 1
    ? Math.sign(local.x) * 2
    : 0;
}
export function advancePeak(p, dt, height) {
  const close = p.z < -2580 && p.z > -4520 && abs(p.x - crag.x) < 1000;
  const prev = p.peak;
  if (!close) {
    p.peak = null;
    return;
  }
  const entered = hypot(p.x - crag.x, p.z - crag.z) < 410;
  let age = prev?.age ?? -1;
  if (age < 0 && entered) age = 0;
  if (age >= 0) age += dt;
  const next = (p.peak = elderPose(age, height));
  if (prev && abs(p.onGiant) === 2) {
    const offset = peakLocal(prev, p.x, p.z);
    Object.assign(p, peakPoint(next, offset.x, offset.z));
    p.yaw -= next.yaw - prev.yaw;
    p.y = next.y;
  }
}

export function rockWall(p) {
  const e = p.peak;
  if (!e || abs(p.onGiant) === 2) return;
  function push(x, z, r) {
    const a = p.x - x,
      b = p.z - z,
      d = hypot(a, b);
    if (d < r) {
      p.x = x + (d ? a / d : 0) * r;
      p.z = z + (d ? b / d : 1) * r;
    }
  }
  const h = p.y - e.y;
  if (h > -205 && h < 245) {
    const base = peakPoint(e, 0, -19);
    push(base.x, base.z, max(18, 119 - max(h, 0) * 0.51));
    const back = peakPoint(e, 0, -155);
    push(back.x, back.z, max(16, 124 - max(h, 0) * 0.48));
  }
  if (h > -103 && h < -0.26) {
    for (const s of [-1, 1]) {
      const a = shoulderAt(e, s);
      push(a.x, a.z, 40);
    }
  }
  if (h < -126)
    for (const f of e.feet) if (p.y > f.y - 5) push(f.x + 7 * sin(f.yaw), f.z + 7 * cos(f.yaw), 64);
  for (const a of e.arms) if (abs(a.y - p.y) < 69) push(a.x, a.z, 62);
}
export function peakWall(e, x, y, z) {
  if (!e) return false;
  const local = peakLocal(e, x, z);
  if (
    y < e.y + 235 &&
    y > e.y - 198 &&
    min(hypot(local.x, local.z + 19), hypot(local.x, local.z + 155)) < max(15, 110 - max(0, y - e.y) * 0.5)
  )
    return true;
  return (
    (y < e.y - 0.18 && y > e.y - 110 && rim(e, x, z, 2) !== 0) ||
    e.arms.some((a) => abs(a.y - y) < 64 && hypot(x - a.x, z - a.z) < 58) ||
    (y < e.y - 116 &&
      e.feet.some((f) => y > f.y && hypot(x - f.x - 7 * sin(f.yaw), z - f.z - 7 * cos(f.yaw)) < 48))
  );
}
// The same landmarks drive the sound, shadow and debris.
export function breakAt(i) {
  const e = elderPose(steps[i]);
  if (i >= 5) return { ...e.feet[i - 5], size: 4.46 };
  if (i === 2 || i === 3) return { ...e.arms[i - 2], y: crag.base + 1, size: 3.28 };
  return {
    x: e.x + (i === 0 ? 95 : i === 1 ? -103 : 0),
    z: e.z + 129,
    y: crag.base + 3,
    size: i === 4 ? 4.25 : 1.6,
  };
}
export const breaks = steps.map((_, i) => breakAt(i));
export function shock(p) {
  let amp = 0;
  if (p.giant) {
    const g = p.giant,
      f = g.feet[g.contact];
    const age = g.footAge;
    amp =
      (g.contact > 1 ? 0.31 : 0.53) *
      Math.exp(-age * 3.38) *
      (1 - blend(8, 205, hypot(p.x - f.x, p.z - f.z)));
  }
  if (p.peak) {
    const e = p.peak;
    const rumble = blend(0.32, 1.6, e.age) * (1 - blend(4.1, 5.9, e.age));
    amp += rumble * 0.27;
    if (e.impact) {
      const f = e.impact,
        d = hypot(p.x - f.x, p.z - f.z),
        a = e.age - f.at - d / 1080;
      if (a >= 0 && a < 2) amp += 1.22 * Math.exp(-a * 2.65) * (1 - blend(15, 630, d));
    }
    for (let i = 0; i < steps.length; i++) {
      const f = breaks[i],
        d = hypot(p.x - f.x, p.z - f.z);
      const a = e.age - steps[i] - d / 1080;
      if (a >= 0 && a < 2.4) amp += f.size * 0.47 * Math.exp(-a * 2.67) * (1 - blend(15, 630, d));
    }
  }
  return min(1.38, amp) * (p.flight ? 0.09 : p.onGiant ? 0.14 : p.grounded ? 1 : 0.28);
}
