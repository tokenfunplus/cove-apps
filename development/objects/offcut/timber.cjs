// Render a section through the growth rings and a cross-cut end strip offline.
const sharp = require("sharp");
const { PI, abs, floor, cos, sin, hypot, exp, max, min, pow, sqrt } = Math;
const ring = (t) => cos(t * 2 * PI);
const fade = (x) => x * x * (3 - 2 * x);
function sampler(seed) {
  const next = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1;
  const n = Float32Array.from({ length: 65536 }, next);
  return (x, y) => {
    let i = floor(x),
      j = floor(y),
      a = fade(x - i),
      b = fade(y - j),
      d = (i + 367 * j) & 65535;
    return (
      (1 - b) * ((1 - a) * n[d] + a * n[(d + 1) & 65535]) +
      b * ((1 - a) * n[(d + 367) & 65535] + a * n[(d + 368) & 65535])
    );
  };
}
const W = 2688,
  H = 1792,
  EH = 224,
  out = Buffer.alloc(W * (H + EH));
const name = process.argv[2],
  ridge = name === "rift",
  noise = sampler(ridge ? 9656 : 752);
const knots = ridge
  ? [
      [322, 292, 23, 14],
      [1240, 977, 18, 11],
      [617, 847, 21, 9],
      [1535, 481, 13, 6],
      [398, 109, 9, 5],
      [967, 724, 12, 7],
    ]
  : [
      [1018, 312, 23, 12],
      [830, 803, 15, 8],
      [163, 633, 14, 10],
      [1567, 612, 14, 7],
      [431, 75, 29, 14],
      [596, 997, 18, 10],
    ];
function timber(x, y) {
  let bx = x + 26 * noise(x / 400, y / 80);
  let by =
    y +
    23 * noise(x / 500, y / 380) +
    6 * noise(x / 240, y / 75) +
    0.34 * noise(x / 23, y / 14) +
    1.35 * noise(x / 43, y / 54);
  let knot = 0;
  for (let [cx, cy, w, h] of knots) {
    if (abs(cx - x) > w * 9 || abs(cy - y) > h * 8) continue;
    const u = (x - cx) / w,
      v = (y - cy) / h + u * 0.073;
    const r = sqrt(u * u + v * v) + 0.075 * noise(x / 7, y / 5);
    by -= (h * v) / (0.49 + 0.46 * r * r);
    knot += -12 * Math.exp(-0.53 * r * r);
    if (r < 1.12) knot += (-88 + 15 * ring(r * 6) + 32 * noise(u * 7, v * 6)) * min(1, (1.12 - r) * 4);
    if (r < 1.32) knot += -43 * exp(-abs(r - 1.12) * 31);
  }
  let curve = ridge ? 5 : 33;
  let dist = by + 0.45 * noise(x / 10, y / 11);
  let z = 29 + curve * noise(bx / 421, dist / 498) + 0.95 * noise(bx / 53, dist / 67);
  let sy = dist + 130 + 0.03 * bx;
  // Rotate a cut slightly off centre to expose alternating radial and cathedral grain.
  let t = ridge
    ? dist * 0.197 + noise(bx / 248, dist / 25) * 0.74
    : (dist + sqrt(pow((sy - 711) * 0.57, 2) + z * z * 12) * 1.32) * 0.104 +
      noise(bx / 135, dist / 24) * 0.44;
  const fiber = dist + 2.3 * noise(bx / 83, dist / 84);
  t += 0.31 * noise(t / 7, t * 0.27) + 0.27 * noise(x / 430, t * 0.55);
  const late = max(0, ring(t));
  const sap =
    16 * noise(t * 0.14, 2.7) +
    10 * noise(t * 0.029, 4) +
    8 * noise(t * 0.56, 9) +
    8 * noise(x / 220, dist / 12);
  const ripples = 4 * noise(x / 32, y / 27) + 4 * noise(x / 78, y / 420);
  const vessel = noise(x / 5.2, fiber * 1.95),
    porosity = pow(max(0, vessel), 3);
  const pores = porosity * (39 + 40 * late) + 18 * pow(max(0, noise(x / 2.4, y * 2.3)), 5);
  const fiberBand =
    11 * noise(x / 24, fiber * 1.19) + 5 * noise(x / 7.3, fiber * 3.1) + 8 * noise(x / 74, fiber * 0.285);
  const fleck = pow(max(0, noise(x / 8.1, fiber * 0.92)), 4) * 20;
  return (
    208 +
    knot * 0.64 +
    sap +
    ripples +
    fiberBand -
    8 * ring(t) -
    13 * late ** 8 -
    3 * ring(t * 2.1) -
    pores +
    fleck +
    7 * noise(x * 6.8, y * 7.7)
  );
}
function edge(x, y) {
  const i = floor(x / 128),
    dx = x - i * 128 - 69 + noise(i * 0.43, 3) * 37,
    dy = y + 135 + 44 * noise(i, 0.6);
  const u = hypot(dx, dy) + 2.2 * noise(x / 23, y / 23) + 0.92 * noise(x / 10, y / 8);
  const ringA = ring(u / 4 + 0.73 * noise(u / 27, 0));
  return (
    192 -
    24 * ringA -
    27 * max(0, ringA) ** 4 +
    13 * noise(x / 2, y / 3) +
    24 * noise(x * 4, y * 4) +
    7 * noise(x / 53, y / 51)
  );
}
for (let y = 0; y < H + EH; y++)
  for (let x = 0; x < W; x++) {
    const br = y < H ? timber(x / 1.6, y / 1.6) : edge(x / 1.6, (y - H) / 1.6);
    out[y * W + x] = max(9, min(247, br));
  }
const image = sharp(out, { raw: { width: W, height: H + EH, channels: 1 } });
if (ridge)
  image.clone().resize(400).rotate(90).webp({ quality: 84 }).toFile("development/objects/offcut/sample.webp");
image
  .webp({ quality: 85, effort: 5 })
  .toFile("development/objects/offcut/wood-" + name + ".webp")
  .then((x) => console.log(name, x));
