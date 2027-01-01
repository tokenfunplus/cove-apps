const { sin, cos, atan2, hypot, min, max, PI, abs } = Math;
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const angle = (a) => atan2(sin(a), cos(a));
// Seconds, east, elevation, south. Keep the launch lane clear of the
// rim. The apex is off axis so an observer can see the silhouette bank.
const outbound = [
  [0, 232, 125, -1660],
  [0.66, 234.4, 131, -1660.3],
  [1.72, 246, 141, -1662.4],
  [2.86, 263, 157, -1665],
  [4.45, 287, 184, -1664],
  [6.8, 328, 197, -1672],
  [9, 377, 186, -1695],
  [11.4, 416, 158, -1675],
  [13.35, 391, 135, -1651],
  [15.7, 350, 118, -1656],
  [17, 336, 112, -1659.6],
  [17.65, 333, 111, -1660],
];
const inbound = [
  [0, 333, 111, -1660],
  [0.9, 330, 120, -1659.5],
  [2.35, 320, 141, -1648],
  [4.45, 332, 160, -1615],
  [7, 373, 178, -1611],
  [9.3, 396, 192, -1646],
  [11.8, 358, 199, -1675],
  [14.1, 305, 194, -1669],
  [15.9, 271, 174, -1663],
  [17.6, 248, 144, -1660.4],
  [19, 235, 127, -1660],
  [19.7, 232, 125, -1660],
];
// Time-scaled Hermite tangents avoid speed changes at the control points.
function sample(path, t) {
  t = max(0, min(path.at(-1)[0], t));
  let i = 0;
  while (t > path[i + 1][0]) i++;
  const a = path[i],
    b = path[i + 1],
    prev = path[i - 1] || a,
    next = path[i + 2] || b;
  const dt = b[0] - a[0],
    u = (t - a[0]) / dt,
    v = 1 - u;
  const component = (k) =>
    a[k] +
    (b[k] - a[k]) * ease(u) +
    dt * u * v * ((v * (b[k] - prev[k])) / (b[0] - prev[0]) - (u * (next[k] - a[k])) / (next[0] - a[0]));
  return { x: component(1), y: component(2), z: component(3) };
}
export function flightPose(a, t, h, p) {
  const home = t >= 55,
    path = home ? inbound : outbound;
  const age = t - (home ? 71 : 29),
    duration = path.at(-1)[0],
    left = duration - age;
  const depart = ease((age + 3.9) / 2.35),
    fold = ease((left + 2.9) / 2.6);
  const air = ease(age / 1.25) * ease(left / 1.43);
  const prep = ease((age + 1.52) / 1.16) * (1 - ease((age + 0.36) / 0.52));
  const settle = ease((0.46 - left) / 0.65) * ease((left + 1.24) / 1.06);
  const spread = depart * fold;
  const jump = ease((age + 0.37) / 0.47) * ease((1.25 - age) / 1.12);
  const flying = age > 0 && left > 0,
    point = sample(path, age);
  let yaw = home ? -PI / 2 : PI / 2,
    pitch = 0,
    bank = 0;
  if (flying) {
    const rear = sample(path, age - 0.42),
      front = sample(path, age + 0.42);
    const heading = atan2(front.x - rear.x, rear.z - front.z);
    const exit = home ? -PI / 2 : PI / 2;
    const aim = exit + angle(heading - exit) * ease(age / 0.7);
    yaw = aim + angle(-PI / 2 - aim) * (1 - ease(left / 0.74));
    pitch = atan2(front.y - rear.y, hypot(front.x - rear.x, front.z - rear.z)) * 0.65;
    bank =
      -Math.tanh(
        angle(atan2(front.x - point.x, point.z - front.z) - atan2(point.x - rear.x, rear.z - point.z)) *
          3.8,
      ) * 0.94;
  } else if (left <= 0) {
    yaw = home ? -PI / 2 + PI * ease((-left - 1.2) / 5.4) : -PI / 2;
  }
  // A deep drive at liftoff, two climbing strokes, then soaring. At
  // touchdown the leading edges rise again to arrest forward motion.
  // The arm drives through the air quickly and recovers more slowly.
  // Keep the period tied to the three existing wingbeat cues.
  const cycle = (age + 0.064) * 3.24;
  const phase = cycle + 0.378 * (1 - cos(cycle));
  const strokes = ease((age + 0.72) / 0.63) * (1 - ease((age - 4.09) / 1.25));
  const braking = ease((3.46 - left) / 1.37) * ease((left + 0.45) / 0.82);
  const stroke = strokes * cos(phase) - 0.11 * air * sin(age * 1.73) + braking * 0.72 * cos(left * 3.6);
  const pressure = strokes * sin(phase) - braking * 0.81 * sin(left * 3.6);
  const floor = h(point.x, point.z);
  a.x = point.x;
  a.z = point.z;
  a.yaw = yaw;
  a.y =
    floor +
    4.32 +
    max(0, point.y - floor - 4.32) * ease(age / 0.34) * ease(left / 0.57) +
    air * (0.31 * sin(age * 1.65) - 0.92 * strokes * cos(cycle - 0.36));
  a.air = air;
  a.pivot = home && left < 0 ? sin(PI * ease((-left - 1.2) / 5.4)) : 0;
  a.drink = home ? 1 - depart : left < 0 ? 1 - fold : 0;
  a.launchX = path[0][1];
  a.landingX = path.at(-1)[1];
  a.flightAge = age;
  a.timeLeft = left;
  a.spread = spread;
  a.crouch = prep + 0.9 * settle;
  a.bellow = ease((age + 3.65) / 1.3) * ease((-age - 0.7) / 1.34);
  a.pitch = pitch * air + 0.351 * jump + 0.37 * braking + 0.09 * a.bellow + 0.061 * pressure * air;
  // Level out at low altitude to leave room for the inside wing.
  a.bank = bank * air * ease((a.y - floor - 4.32) / 18);
  a.stroke = stroke;
  a.pressure = pressure;
  a.drive = jump;
  a.speed = air * (1 - braking * 0.65);
  const old = a.beatAge ?? age;
  if (old < age && age - old < 0.22) {
    const distance = hypot(p.x - a.x, p.z - a.z, p.y - a.y);
    const cue = (at, kind, reach) => {
      if (old < at && age >= at && distance < reach)
        p.combat.events.push({ kind, force: 1 - ease((distance - 17) / (reach - 17)) });
    };
    cue(-2.91, 'bellow', 132);
    cue(-0.09, 'takeoff', 106);
    cue(0.29, 'wingbeat', 98);
    cue(2.23, 'wingbeat', 124);
    cue(4.16, 'wingbeat', 132);
    cue(duration - 1.31, 'wingbeat', 106);
    cue(duration - 0.06, 'alight', 92);
  }
  a.beatAge = age;
  return flying ? 'soar' : (home ? age < 0 : left <= 0) ? 'drink' : 'sleep';
}
