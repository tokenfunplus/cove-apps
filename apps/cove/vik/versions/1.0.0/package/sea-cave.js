// The roof and the floor use the same bent channel. The southern lane
// takes the migrant in, and the northern lane brings it back to the sea.
const { sin, cos, abs, min, max } = Math;
function ease(t) {
  t = max(0, min(1, t));
  return t * t * (3 - 2 * t);
}
// Local coordinates run across the cave and west from the trench.
export const origin = { x: -1968, z: 2220 };
export const mouth = (x) => 229 + 14 * sin(0.023 * x) + 8 * sin(0.061 * x + 1.4) + 3.4 * cos(0.13 * x);
const axis = (z) => -2040 - 64 * ease((z - 236) / 208) + 59 * ease((z - 442) / 198);
function span(z) {
  return 173 - 14 * ease((314 - z) / 95) + 184 * ease((z - 425) / 225) - 352 * ease((z - 796) / 274);
}
function flank(x, z) {
  const u = abs(x - axis(z) + 6 * cos(z * 0.048) + 4 * sin(z * 0.12));
  return min(1.42, u / max(2, span(z)));
}
export function cavernFloor(east, south, ground) {
  const x = south - origin.z,
    z = origin.x - east;
  if (z < 80 || z > 1100 || x < -2500 || x > -1590) return ground;
  const u = flank(x, z);
  const rock =
    7.9 * sin(0.068 * z + 0.032 * x) + 4.4 * sin(x * 0.127 - z * 0.086) + 2.1 * cos(0.2 * x + 0.024 * z);
  const bed =
    -447 -
    119 * ease((z - 183) / 418) +
    rock +
    16 * cos(0.031 * x + 0.012 * z) +
    10 * sin(0.012 * z - 0.028 * x);
  const edge = max(u, 1.4 * ease((z - 918) / 152));
  const shelf = bed + 81 * edge ** 4 + 109 * ease((edge - 0.74) / 0.43);
  return ground + (min(ground, shelf) - ground) * ease((z - 80) / 102) * ease((1.23 - edge) / 0.25);
}
// The upper shelf sinks into the surrounding bed on three sides.
export function cap(x, z) {
  const rim = min(455 - abs(x + 2045), 1100 - z);
  return (
    -297 +
    (184 + 11 * sin(0.031 * x + 0.014 * z) + 6.7 * sin(0.057 * z - 0.041 * x) + 2 * cos(0.123 * x)) *
      ease(rim / 112)
  );
}
export function vault(x, z) {
  const u = flank(x, z);
  const bend = ease((z - 220) / 152) * (1 - ease((z - 396) / 178));
  const end = ease((z - 865) / 197);
  const arch = -239 - 50 * bend + 107 * ease((z - 464) / 155) - 336 * end - 187 * u ** 3;
  const vein = sin(0.059 * x + 0.028 * z + 1.47 * sin(0.04 * z)) + 0.53 * sin(0.124 * x - 0.037 * z);
  const ribs = 8 * vein + 5 * sin(0.153 * z + 0.084 * x) + 2.1 * cos(0.28 * z - 0.18 * x);
  const teeth = 18 * max(0, vein - 0.64) ** 2 * max(0, sin(0.123 * z + 0.015 * x));
  return min(cap(x, z) - 24, arch + ribs - teeth);
}
export function caveRock(east, y, south, r = 0) {
  const x = south - origin.z,
    z = origin.x - east;
  if (z < 199 || z > 1100 || x < -2500 || x > -1590 || y > -88) return false;
  return z >= mouth(x) - r && y <= cap(x, z) + r && y >= vault(x, z) - r;
}
