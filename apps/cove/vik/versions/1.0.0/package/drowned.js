// The approach runs along the fault. These dimensions are shared by the
// masonry, the rider's collision test, the camera and the fog reveal.
export const city = { x: -1320, y: -226, z: -157, king: -1373 };
export const halls = [];
export const piers = [];
for (const s of [-1, 1]) {
  for (let i = 0; i < 6; i++) {
    const x = -1277 - 16 * i + (s < 0 ? 3 : 0);
    halls.push({
      x,
      z: city.z + s * (23 + (i % 2) * 3),
      w: 5.9,
      d: 5.9,
      h: [17, 24, 13, 30, 19, 21][s < 0 ? 5 - i : i],
      s,
    });
    halls.push({
      x: x - 5,
      z: city.z + s * 40,
      w: 6.5,
      d: 6.4,
      h: [37, 24, 47, 28, 34, 40][(i + 1) % 6],
      s,
    });
  }
  for (let i = 0; i < 9; i++) {
    piers.push({
      x: -1269 - 10 * i,
      z: city.z + s * (10.8 + (i % 3 === 0 ? 1.2 : 0)),
      h: [12, 6, 24, 8, 17, 23, 7, 16, 13][s < 0 ? i : 8 - i],
    });
  }
}
export function inCity(p) {
  return p.depth > 164 && Math.abs(p.x - city.x) < 68 && Math.abs(p.z - city.z) < 50;
}
export function masonry(x, y, z, r = 0) {
  if (x < -1404 || x > -1254 || Math.abs(z - city.z) > 53 || y > city.y + 146 + r) return false;
  const h = y - city.y,
    along = x - city.king,
    side = Math.abs(z - city.z);
  // The hood and shoulders rise well above the roofs. Keep the lanes
  // either side of the pedestal open, including at the back.
  if (h < 7 && Math.abs(along) < 16 + r && side < 23 + r) return true;
  if (h < 103 && Math.abs(along) < 15 + r && side < 21.6 + r) return true;
  if (h >= 40 && h < 96 && Math.abs(along - 5) < 10 + r && side < 26.3 + r) return true;
  if (h >= 45 && h < 81 && along > 0 && along < 22.3 + r && side < 21.6 + r) return true;
  if (h >= 81 && h < 97 && along > 0 && along < 22.3 + r && side < 10 + r) return true;
  if (h >= 97 && h < 146 + r && along > -15.6 - r && along < 17.9 + r) {
    const width =
      h < 110 ? 19.3 : h < 132 ? 17.3 : Math.sqrt(Math.max(0, 1 - ((h - 132) / (14 + r)) ** 2)) * 17.5;
    if (side < width + r) return true;
  }
  if (h > 60) return false;
  if (side < 8) return false;
  for (const o of piers)
    if (h < o.h + 1.3 && Math.abs(o.x - x) < 1.28 + r && Math.abs(o.z - z) < 1.28 + r) return true;
  for (const o of halls) {
    if (h > o.h + 6) continue;
    const cap = Math.max(0.16, Math.min(1, 1 - (h - o.h) * 0.16));
    if (Math.abs(o.x - x) < o.w * cap + r && Math.abs(o.z - z) < o.d * cap + r) return true;
  }
  return false;
}
