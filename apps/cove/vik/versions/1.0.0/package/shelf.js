// Signed distance in local metres. Positive reaches open water. Each pair
// of endpoints is a channel axis, with independently tapering banks.
const { min, max, abs, sin, cos, sqrt } = Math;
function channel(ax, az, bx, bz, a, b) {
  const dx = bx - ax, dz = bz - az;
  const inverse = 1 / (dx * dx + dz * dz);
  return (x, z) => {
    const t = min(1, max(0, ((x - ax) * dx + (z - az) * dz) * inverse));
    const u = x - ax - dx * t, v = z - az - dz * t;
    return a + t * (b - a) - sqrt(u * u + v * v);
  };
}

// Distances west of Vik and south of the glacier. The old light, ship,
// submerged streets and coral shelf lie together in the sheltered sound.
const sound = channel(1350, -170, 3380, -320, 1030, 1760);
const strait = channel(3380, -320, 5340, 415, 1910, 1440);
const north = channel(3820, -420, 5070, -2990, 1470, 650);
const inlet = channel(4860, -2470, 6700, -3450, 680, 162);
const ice = channel(2930, -1320, 2190, -3300, 918, 215);
const west = channel(5260, 110, 7350, -1180, 1360, 349);
const south = channel(3710, 380, 2650, 2920, 1380, 720);
const bight = channel(5480, 730, 6170, 2720, 1030, 390);
const cove = channel(2750, 2320, 1160, 1580, 578, 215);
const spit = channel(2910, 2650, 4890, 3290, 519, 107);
const fjord = channel(5360, -2240, 7340, -2660, 278, 59);
const fork = channel(2760, -1750, 3790, -3600, 330, 77);
const narrows = channel(5670, 1590, 7630, 1040, 380, 65);
const islands = [
  channel(5190, -1550, 5710, -2060, 188, 99),
  channel(5160, -1910, 5290, -2100, 91, 55),
  channel(5950, -2190, 6030, -2250, 74, 46),
  channel(3480, -980, 3660, -1530, 130, 80),
  channel(3110, 470, 3530, 875, 71, 209),
  channel(3650, 505, 3730, 595, 67, 61),
  channel(3070, 1020, 3160, 1200, 75, 46),
  channel(2460, 2070, 2650, 2280, 117, 58),
  channel(5470, 280, 6100, -60, 248, 82),
  channel(5830, 470, 6070, 290, 90, 50),
  channel(6420, -700, 6820, -1000, 85, 44),
  channel(4680, -450, 4990, -760, 36, 83),
  channel(4520, -220, 4590, -310, 62, 45),
  channel(4890, -400, 4990, -510, 61, 25),
  channel(2030, -1650, 2380, -1890, 69, 138),
  channel(2300, -2100, 2490, -2290, 48, 30),
  channel(6770, 1120, 7220, 1110, 43, 27),
];

export function basinMargin(x, z) {
  if (x < -8800 || x > -670 || abs(z) > 4800) return -500;
  const u = -x + 143 * sin(z / 292 + x / 641) + 54 * cos(z / 97 - x / 183);
  const v = z + 173 * sin(x / 412 - z / 858) + 77 * sin(x / 145 + z / 277);
  let d = max(
    sound(u, v), strait(u, v), north(u, v), inlet(u, v), ice(u, v),
    west(u, v), south(u, v), bight(u, v), cove(u, v), spit(u, v),
    fjord(u, v), fork(u, v), narrows(u, v),
  );
  if (d > -450) {
    for (const island of islands) d = min(d, -island(u, v));
  }
  const rock = 61 * sin(x / 63 + z / 118) * cos(z / 69 - x / 197)
    + 25 * sin(x / 32 - z / 43) + 9 * cos(z / 14 + x / 19);
  return d + rock;
}
