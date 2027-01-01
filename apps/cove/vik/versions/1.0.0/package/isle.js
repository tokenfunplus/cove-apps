// The rim, rock column and turf use a single radial profile. Coordinates
// are world space except for the local polar functions used by the mesh.
const { sin, cos, atan2, hypot, max, abs } = Math;
export const isle = { x: 440, y: 378, z: -1815 };

export function rim(a) {
  return 46 + 2.3 * sin(3 * a + 1.6) + 1.86 * cos(5 * a) + 1.2 * sin(8 * a) + 0.57 * cos(17 * a);
}
export function turf(x, z, r) {
  const hill = max(0, 1 - ((x + 14) ** 2 + (z + 15) ** 2) / 420);
  return (
    3.6 * hill * hill -
    0.043 * z -
    2.6 * r ** 5 +
    0.35 * sin(x * 0.19) * cos(z * 0.13) +
    0.23 * sin(0.26 * z + 0.08 * x)
  );
}
export function rockBase(a, r) {
  return -5.9 - (1 - r) * (49 - 9 * r + r * (8 * sin(9 * a) + 5 * cos(15 * a) + 5 * cos(27 * a)));
}
function surface(x, z, bottom) {
  x -= isle.x;
  z -= isle.z;
  if (abs(x) <= 53 && abs(z) <= 53) {
    const a = atan2(z, x);
    const r = hypot(x, z) / rim(a);
    if (r <= 1) return isle.y + (bottom ? rockBase(a, r) : turf(x, z, r));
  }
  return bottom ? Infinity : -Infinity;
}
export const islandHeight = (x, z) => surface(x, z, false);
export const islandBottom = (x, z) => surface(x, z, true);

// Obstacles are evaluated only on the island surface. The landing meadow
// and the space under the arch both stay open to a running approach.
export const ashTree = { x: -14, z: -15, radius: 2.7 };
export const arch = { x: 7, z: -9, span: 4.6 };
export function clearIsland(x, z, margin = 0.31) {
  x -= isle.x;
  z -= isle.z;
  return (
    hypot(x - ashTree.x, z - ashTree.z) > ashTree.radius + margin &&
    (abs(abs(x - arch.x) - arch.span) > 1.32 + margin || abs(z - arch.z) > 1.32 + margin)
  );
}
