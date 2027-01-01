import { where, regions } from './frontier.js';

const { sin, cos, hypot, atan2, min, max, abs, PI } = Math;
// Local coordinates deliberately leave the chart's arrival point and the
// main approach to each landmark clear. Nothing is added to the map.
function den(i, u, v, id, boss, young, name, animal, role, hp, pace, warning, lore) {
  const [x, z] = where(i, u, v);
  return {
    id,
    x,
    z,
    yaw: regions[i][3],
    place: regions[i][0],
    boss,
    young,
    name,
    animal,
    role,
    hp,
    pace,
    warning,
    lore,
    guard: 3,
  };
}
export const dens = [
  den(
    0,
    0,
    24,
    'dovre',
    'ox',
    'boar',
    'Dovre, the Stone Ox',
    'Briar boar',
    'charger',
    21,
    3.5,
    'Step sideways as the ox lowers its horns.',
    'Boars root among the arches. When their tusks strike the stone, Dovre answers. Its horns carve a straight furrow. I had time to strike as it turned.',
  ),
  den(
    4,
    8,
    27,
    'runa',
    'owl',
    'lynx',
    'Runa, the Snowy Owl',
    'Snow lynx',
    'sprinter',
    19,
    4.25,
    'Move between the trails of ice.',
    'The lynxes race ahead of a silent pair of wings. Each beat sends a fan of ice across the glacier. The gaps widen with distance.',
  ),
  den(
    5,
    0,
    5,
    'skar',
    'scorpion',
    'beetle',
    'Skar, the Red Scorpion',
    'Sun beetle',
    'warden',
    24,
    3.65,
    'Leave the red pools before the sting lands.',
    'A beetle folds its gilded shell against a blow. Skar lifts its tail and marks the sand. Even after the sting, the pools burn for a while.',
  ),
  den(
    7,
    -3,
    50,
    'vesper',
    'star',
    'jelly',
    'Vesper, the Fallen Star',
    'Drifting spark',
    'slinger',
    23,
    4.1,
    'Jump the closing ring or dodge through it.',
    'Sparks drift above the crater. The great eye draws a ring of light inward. When the rings turn gold, a second pulse follows the first.',
  ),
];
export const hunts = Object.fromEntries(dens.map((o) => [o.id, o]));
export function formation(den, guardian) {
  const { yaw, young, boss } = den;
  const make = (side, offset) => {
    const big = side === 0;
    const e = guardian(
      den,
      side * cos(yaw) - offset * sin(yaw),
      side * sin(yaw) + offset * cos(yaw),
      yaw + PI - side * 0.058,
      big,
    );
    e.beast = big ? boss : young;
    e.maxHp = big ? den.hp : young === 'beetle' ? 6 : 4;
    return e;
  };
  return [make(-4, 5.4), make(4.6, 3), make(0, -4)];
}
export function resetBeast(e, den) {
  e.role = e.alpha ? 'chief' : den.role;
  e.phase = 1;
  e.special = e.alpha || e.role === 'charger';
  e.pattern = null;
  e.eye = e.alpha
    ? e.beast === 'owl' || e.beast === 'star'
      ? 2.02
      : 1.34
    : e.beast === 'jelly'
      ? 1.36
      : 0.89;
  e.radius = e.alpha ? 1.64 : 1;
}

// A cast samples the ground target once. Both the painted warnings and
// damage queries use these same lanes, pools and moving wave fronts.
export function huntPattern(e, p, clear = () => true) {
  const { x, z, beast: wild } = e,
    late = e.phase === 2;
  const yaw = atan2(p.x - x, z - p.z),
    distance = hypot(p.x - x, p.z - z);
  const mark = { wild, x, z, yaw, late };
  const line = (angle, length, width) => {
    const dx = sin(angle),
      dz = -cos(angle);
    let end = 0;
    while (
      end < length &&
      clear(x + dx * (end + 0.4), z + dz * (end + 0.4), wild === 'owl' ? 0.16 : e.alpha ? 0.85 : 0.65)
    )
      end += 0.4;
    return { dx, dz, length: min(end, length), width };
  };
  if (wild === 'ox' || wild === 'boar') {
    const big = wild === 'ox';
    const lane = line(yaw, min(big ? 15 : 8, distance + (big ? 3.4 : 1.8)), big ? (late ? 2.25 : 1.68) : 1);
    return {
      ...mark,
      lanes: [lane],
      rush: true,
      windup: big ? (late ? 0.97 : 1.28) : 0.94,
      duration: 0.15 + lane.length / (late ? 22 : 17),
    };
  }
  if (wild === 'owl') {
    const rays = late ? [-2, -1, 0, 1, 2] : [-1, 0, 1];
    return {
      ...mark,
      lanes: rays.map((i) => line(yaw + i * 0.54, late ? 15 : 13, 0.73)),
      windup: late ? 1.15 : 1.33,
      duration: late ? 0.66 : 0.87,
    };
  }
  if (wild === 'scorpion') {
    const pools = [{ x: p.x, z: p.z }];
    for (const s of [-1, 1]) {
      pools.push({ x: p.x + cos(yaw) * s * 4.3, z: p.z + sin(yaw) * s * 4.3 });
      if (late) pools.push({ x: p.x + sin(yaw) * s * 4.3, z: p.z - cos(yaw) * s * 4.3 });
    }
    return { ...mark, pools, radius: late ? 2.18 : 1.92, windup: 1.35, duration: late ? 2.1 : 1.58 };
  }
  return {
    ...mark,
    outer: 14,
    inner: 0.77,
    windup: 1.08,
    duration: late ? 2.62 : 1.55,
    pulses: late ? [0, 0.46] : [0],
  };
}
export function pulse(mark, t, start) {
  return mark.outer - (mark.outer - mark.inner) * max(0, min(1, (t - start) / (mark.late ? 0.54 : 1)));
}
export function inDanger(mark, p, last, t) {
  const dx = p.x - mark.x,
    dz = p.z - mark.z;
  if (mark.lanes)
    return mark.lanes.some((l) => {
      const d = dx * l.dx + dz * l.dz;
      return d >= last * l.length - 0.62 && d <= t * l.length + 0.62 && abs(dx * l.dz - dz * l.dx) <= l.width;
    });
  if (mark.pools) return mark.pools.some((q) => hypot(q.x - p.x, q.z - p.z) <= mark.radius);
  const d = hypot(dx, dz);
  return mark.pulses.some(
    (start) =>
      t >= start &&
      last <= start + (mark.late ? 0.54 : 1) &&
      d <= pulse(mark, last, start) + 0.45 &&
      d >= pulse(mark, t, start) - 0.45,
  );
}
