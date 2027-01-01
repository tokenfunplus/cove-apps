// A local chart in metres. Walk along u from Nordhorn toward the vent;
// v is the cross-slope distance on the right of the pass.
const { abs, hypot, max, min, sin, cos } = Math;
export function at(u, v = 0) {
  return [442 + 0.6 * u + 0.8 * v, -1250 - 0.8 * u + 0.6 * v];
}
export const vent = at(1250);
export const sea = 29;
export const lavaLevel = 458;
const mix = (a, b, t) => a + (b - a) * t;
function ramp(a, b, x) {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Springs are shallow enough to wade across. All shorelines, including
// the raised mineral rims, are sampled in both the ground and paint.
export const basins = [
  [565, 110, 26, 20, 94],
  [607, 139, 17, 26, 90],
  [536, 148, 19, 12, 99],
  [584, 170, 13, 10, 96],
  [635, 89, 20, 16, 86],
  [643, 162, 15, 11, 86],
  [519, 88, 10, 13, 108],
  [665, 106, 13, 9, 82],
];
export const jetPower = [35, 0, 13, 0, 25, 0, 0, 0];
export const jetPhase = (i) => 1.98 + i * 1.72;
export const landings = [
  ['Hverdal', ...at(552, 135), 53],
  ['Black Strand', ...at(745, 203), 45],
  ['Eldfell', ...at(1150, 27), 54],
];
const stops = [
  [0, 0],
  [56, 22],
  [88, 56],
  [139, 49],
  [172, 75],
  [220, 61],
  [274, 101],
  [322, 86],
  [367, 111],
  [426, 93],
  [475, 126],
  [514, 123],
  [543, 130],
  [552, 135],
  [571, 140],
  [583, 124],
  [599, 108],
  [624, 118],
  [660, 137],
  [694, 159],
  [722, 193],
  [745, 203],
  [773, 173],
  [786, 126],
  [808, 74],
  [857, 98],
  [899, 51],
  [952, 110],
  [999, 98],
  [1014, 49],
  [1040, 16],
  [1067, 43],
  [1086, 71],
  [1101, 61],
  [1122, 42],
  [1150, 27],
];
export const trail = stops.map(([u, v]) => at(u, v));
export const paths = landings.map(([, x, z]) =>
  trail.slice(0, 1 + trail.findIndex(([a, b]) => a === x && b === z)),
);
export const hotWinds = [
  [565, 110, 18, 297],
  [695, 151, 22, 384],
  [883, 100, 23, 476],
  [1042, 11, 23, 642],
  [1246, 0, 48, 787],
].map(([u, v, r, top]) => {
  const [x, z] = at(u, v);
  return { x, z, r, top, volcanic: true };
});

// Only segments within eight metres can change a path sample. Index the
// expanded bounds once, including both sides of negative cell boundaries.
const passBins = new Map();
const passKey = (i, j) => i * 256 + j;
for (let i = 1; i < trail.length; i++) {
  const [x, z] = trail[i - 1], [u, v] = trail[i];
  const dx = u - x, dz = v - z;
  const segment = { x, z, dx, dz, length2: dx * dx + dz * dz };
  for (let a = Math.floor((min(x, u) - 8) / 32); a <= Math.floor((max(x, u) + 8) / 32); a++)
    for (let b = Math.floor((min(z, v) - 8) / 32); b <= Math.floor((max(z, v) + 8) / 32); b++) {
      const key = passKey(a, b);
      if (!passBins.has(key)) passBins.set(key, []);
      passBins.get(key).push(segment);
    }
}

export function passDistance(x, z) {
  const spans = passBins.get(passKey(Math.floor(x / 32), Math.floor(z / 32)));
  if (!spans) return 8;
  let d = 64;
  for (const s of spans) {
    const u = x - s.x, v = z - s.z;
    const t = min(1, max(0, (u * s.dx + v * s.dz) / s.length2));
    d = min(d, (u - t * s.dx) ** 2 + (v - t * s.dz) ** 2);
  }
  return Math.sqrt(d);
}

export function coast(x, z) {
  if (x < 716 || x > 2530 || z > -1120 || z < -3550) return 0;
  const dx = x - 442,
    dz = z + 1250;
  const u = 0.6 * dx - 0.8 * dz,
    v = 0.8 * dx + 0.6 * dz;
  const width = 258 + 840 * ramp(390, 1080, u);
  return (
    ramp(716, 820, x) *
    ramp(316, 496, u) *
    ramp(2440, 1990, u) *
    ramp(width, width * 0.69, abs(v)) *
    ramp(-1120, -1460, z) *
    ramp(-3550, -3170, z)
  );
}

export function peninsulaHeight(x, z, old, noise) {
  const w = coast(x, z);
  if (!w) return old;
  const dx = x - 442,
    dz = z + 1250;
  const u = 0.6 * dx - 0.8 * dz,
    v = 0.8 * dx + 0.6 * dz;
  const r = hypot(1250 - u, v);
  const a = Math.atan2(v, 1250 - u);
  const g = noise(0.013 * x, 0.013 * z),
    n = noise(x * 0.046, z * 0.046);
  const rough = n * 2.35 + noise(x * 0.108, z * 0.093) * 0.88 + noise(x * 0.19, z * 0.28) * 0.43;
  // The sea fills two cuts separated by a narrow land bridge.
  const neck = abs(v - 78 - 46 * cos((u - 560) * 0.012));
  const pen = 100 + 30 * sin(u * 0.012) + g * 18 + n * 4;
  const bank = 1 - ramp(pen, pen + 92, neck);
  const saddle = max(45, 90 + (594 - u) * 0.19) + g * 9 + rough;
  let y = 12 + 7 * g + rough;
  y = mix(y, saddle, bank * ramp(1020, 796, u));
  const basin = hypot((u - 582) / 153, (v - 127) / 128);
  if (basin < 1.6) {
    const ledge = 94 + (565 - u) * 0.085 + 0.038 * (v - 106) + 3 * g + rough * 0.43;
    y = mix(y, ledge, 1 - ramp(0.61, 1.55, basin));
  }
  // A black sand beach and the eroded shoulder west of the narrows.
  const beach = hypot((u - 754) / 134, (v - 178) / 84);
  y = mix(y, 36 + 0.4 * rough + (206 - v) * 0.22, (1 - ramp(0.5, 1.23, beach)) * ramp(682, 722, u));
  const headland = hypot((u - 977) / 263, (v + 180) / 179);
  const cliff = 96 + 38 * g + 17 * sin(0.059 * u) + 6 * n + rough;
  y = max(y, mix(9, cliff, 1 - ramp(0.74, 1.11, headland + 0.08 * g)));
  if (r < 736) {
    // Fluted, broken lava ridges taper into a real, concave caldera.
    const edge = 107 + 6 * sin(5 * a + 0.7) + 5 * sin(9 * a) + 4 * sin(15 * a) + 3 * n;
    const d = r - edge;
    const ribs =
      sin(19 * a + 0.007 * r + g * 0.36) * 0.55 + 0.3 * cos(37 * a - 0.015 * r) + 0.15 * sin(58 * a + n);
    const toe = 508 + 67 * sin(3 * a) + 43 * sin(5 * a) + 37 * cos(7 * a) + g * 43;
    const split = ramp(0, 78, d);
    const lip = 537 + 17 * cos(4 * a + 0.7) + 14 * sin(9 * a) + g * 14 + n * 7 - 23 * cos(a);
    const height =
      lip -
      1.13 * max(0, d) +
      max(0, d - 188) * 0.357 +
      (ribs * 24 + g * 11) * split +
      rough * 1.28 -
      118 * ramp(260, 534, d);
    const bowl = lavaLevel + rough * 0.017;
    const cone = mix(bowl, height, ramp(-44, 1, d));
    y = max(y, mix(8, cone, 1 - ramp(toe - 92, toe + 40, r)));
    const platform = hypot(u - 1145, v - 27);
    if (platform < 45) y = mix(y, 530 + rough * 0.13 + 0.25 * g, ramp(44, 13, platform));
    if(r<125) {
      // A collapsed processional way descends into the old furnace. The
      // last run of steps is missing, leaving a channel before the court.
      const s = u - 1162;
      const span = abs(v - 28 - 7*ramp(0,48,s));
      if(s>-4 && s<63 && span<17){
        const tread = max(0,min(1,s/54));
        const stairs=530-71.3*tread;
        y=mix(y,stairs+.05*rough,ramp(-4,4,s)*ramp(63,55,s)*ramp(16,5,span));
      }
      const court=hypot(u-1248,v-37);
      if(court<26)y=mix(y,463.2+.04*rough*ramp(14,23,court),ramp(25.5,19.8,court));
    }
  }
  // Keep a climbable route over the black spit, with inlets on both sides.
  if (u > 643 && u < 881)
    y = max(
      y,
      7 +
        (32 + rough * 0.36) *
          ramp(644, 688, u) *
          ramp(881, 805, u) *
          ramp(86, 33, abs(v - (106 + 74 * sin((u - 647) * 0.016)))),
    );
  // Hold the narrow gravel bar above sea level until the strand.
  const bar = hypot((u - 730) / 77, (v - 181) / 58);
  if (bar < 1.65) y = mix(y, 36 + 0.43 * rough + 0.3 * (206 - v), ramp(1.61, 0.53, bar));
  const gull = abs(v);
  const islet = hypot((u - 1140) / 264, (gull - 628) / 84);
  if (islet < 1.6) y = max(y, 7 + (91 + g * 32 + rough + 17 * n) * ramp(1.16, 0.75, islet + 0.13 * g));
  // Small flats break the slope at natural viewpoints above the springs.
  const overlook = hypot((u - 439) / 24, (v - 101) / 29);
  if (overlook < 1.6) y = mix(y, 149 + rough * 0.18, ramp(1.54, 0.41, overlook));
  // Mineral ridges weather into separate fins around a winding cleft.
  // Two paths enter from the spring terraces, one behind each buttress.
  if (u>483 && u<710 && v<84 && v> -166) {
    const k = hypot((u-603)/109,(v+33)/114);
    const groove=abs(u-590-10*sin(v*.069+.74)-6*sin(v*.127));
    const mass = max(0,1-k+.185*g);
    const fin = .5+.5*sin(.123*u+.046*v+.8*g+2*sin(.051*v));
    const crown = 99 + (141*mass+fin*33+g*18+rough*1.68)*ramp(4,32,groove);
    const edge = ramp(1.03,.61,k)*ramp(82,61,v);
    y=mix(y,max(y,crown),edge);
    const apse = hypot((u-588)/12,(v-52)/16);
    if(apse<1.9) y=mix(y,96.35+.10*rough,ramp(1.86,.6,apse));
  }
  // Shape each lip last so beach grading cannot tilt the water surface.
  if (basin < 1.6) {
    for (const [s, b, wid, dep, level] of basins) {
      if (abs(u - s) > wid * 1.65 || abs(v - b) > dep * 1.65) continue;
      const k = hypot((u - s) / wid, (v - b) / dep) + 0.12 * n + 0.13 * g;
      const rim =
        level - 0.29 + ramp(0.83, 1.025, k) * (0.56 + 0.2 * n) + 0.14 * rough * ramp(0.9, 1.14, k);
      y = mix(y, rim, 1 - ramp(1.08, 1.54, k));
    }
  }
  return mix(old, y, w);
}
