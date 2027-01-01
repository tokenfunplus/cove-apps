// Local east and north are defined by the landmark, not the atlas.
export const precincts = [
  // u, v, terrace elevation, approach bearing
  [-10, -39, 71.5, 1.48],
  [25, -21, 103.2, 0.43],
  [0, -39, 81.75, -0.05],
  [-21, -24, 223, -0.14],
  [-5, -33, 131.47, -0.05],
  [0, -55, 72.6, -0.76],
  [1, 51, 87.1, Math.PI],
  [0, -32, 55, 1.33],
  [94, 10, 4.4, 0.95],
  [0, -9, -17.9, 0],
];
export function courtDistance(i, u, v) {
  const [a, b] = precincts[i];
  return Math.hypot(u - a, v - b);
}

// Reserve the path into the courtyard for both the camera and the rider.
export function obstructs(i, u, v, r = 0) {
  const [x, z, , yaw] = precincts[i];
  const a = i === 0 ? z - v : u - x,
    b = i === 0 ? u - x : v - z;
  if (Math.hypot(a, b) < 11.6 + r) return true;
  const along = -a * Math.sin(yaw) + b * Math.cos(yaw);
  return along > 0 && along < 22 + r && Math.abs(a * Math.cos(yaw) + b * Math.sin(yaw)) < 3.45 + r;
}
// Foundations are expressed relative to the axis of the chest.
export function supports(i) {
  const pair = (x, z, w, d, h) => [
    [-x, z, w, d, h],
    [x, z, w, d, h],
  ];
  switch (i) {
    case 0:
      return [...pair(6, -6, 0.98, 0.98, 8.7), ...pair(8.3, -3, 0.62, 0.62, 4.6)];
    case 1:
      return pair(5.7, -6, 0.5, 0.5, 6.74);
    case 2:
      return Array.from({ length: 19 }, (_, j) => [
        (j - 9) * 0.86,
        -7.62 + 0.031 * (j - 9) ** 2,
        0.42,
        0.41,
        4 + 7 * Math.cos((j - 9) * 0.42) ** 2 + 2.5 * (1 - Math.abs(j - 9) / 9),
      ]);
    case 3:
      return [...pair(4, -6, 0.59, 0.59, 10.1), ...pair(7.4, -4, 0.49, 0.49, 4.2)];
    case 4:
      return [...pair(5.92, -5.65, 0.9, 0.93, 6), [0, -7, 4, 0.91, 6]];
    case 5:
      return pair(6.1, -5.5, 1.03, 1, 11.1);
    case 6:
      return Array.from({ length: 9 }, (_, j) => [
        8.25 * Math.sin((j - 4) * 0.32),
        -8.25 * Math.cos((j - 4) * 0.32),
        0.56,
        0.56,
        5.9,
      ]);
    case 7:
      return pair(6, -6, 0.76, 0.76, 8);
    case 8:
      return [...pair(6.22, -5, 0.52, 0.52, 5.6), [0, -8.35, 2.27, 2.25, 13]];
    default:
      return [[0, -7.86, 2.83, 0.83, 7.4], ...pair(7.04, -4.48, 1.04, 1, 2.78)];
  }
}
