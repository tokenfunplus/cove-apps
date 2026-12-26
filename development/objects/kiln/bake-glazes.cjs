// Offline mineral study. The U seam wraps around the wheel.
const sharp = require("sharp"),
  path = require("node:path");
const W = 2048,
  H = 1024;
const ramps = [
  ["102f32", "15434a", "236366", "3d9891", "89cabc", "dbe6d4", "f4dfbb"],
  ["411b16", "6b2e1e", "9c4425", "d16735", "e79d65", "f6d7a6", "ffe9d4"],
  ["735142", "a97c53", "c9a575", "ddc7a4", "eee0cc", "f6eee1", "fffdf5"],
  ["100e1e", "17213d", "202b59", "294481", "4464a0", "8aaacd", "e4e8e5"],
  ["252c18", "3d441c", "6d712f", "889351", "adbd75", "dedda8", "faf2ce"],
  ["331b32", "532541", "7f3855", "a65467", "ca8390", "ebb2aa", "f6dcc0"],
].map((r) => r.map((hex) => Buffer.from(hex, "hex")));
let seed = 8203;
function rnd() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const hash = Float32Array.from({ length: 65536 }, () => rnd() * 2 - 1);
function noise(x, y, n) {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = i & (n - 1),
    q = (i + 1) & (n - 1);
  let a = x - i,
    b = y - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  const r = j * 1823;
  return (
    (1 - b) * ((1 - a) * hash[(r + k) & 65535] + a * hash[(r + q) & 65535]) +
    b * ((1 - a) * hash[(r + 1823 + k) & 65535] + a * hash[(r + 1823 + q) & 65535])
  );
}
const buffers = ramps.map(() => Buffer.alloc(W * H * 3));
const topo = Buffer.alloc(W * H * 3);
const clamp = (x) => Math.max(0, Math.min(255, x));
const sq = (x) => x * x;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    let u = x / W,
      v = y / H,
      p = (y * W + x) * 3;
    let drift = noise(u * 16, v * 5, 16),
      pool = noise(u * 4, v * 5, 4);
    let swirl = noise(u * 32, v * 9, 32) * 0.7 + noise(u * 64, v * 28, 64) * 0.3;
    let U = u + 0.0017 * swirl + 0.001 * drift,
      V = v + 0.038 * drift + 0.043 * pool + 0.012 * swirl;
    let threads =
      noise(U * 256, V * 11, 256) * 0.6 +
      noise(U * 64, V * 6, 64) * 0.58 +
      noise(U * 512, V * 27, 512) * 0.29;
    let bloom =
      noise(U * 64, V * 36, 64) * 0.5 +
      noise(u * 128, V * 65, 128) * 0.29 +
      noise(u * 256, v * 128, 256) * 0.2 +
      noise(u * 512, v * 256, 512) * 0.14;
    let grain = rnd() - 0.5,
      pit = rnd() > 0.997 ? rnd() * 90 : 0,
      iron = Math.max(0, noise(U * 512, v * 250, 512) - 0.85);
    const ridge = Math.sin(114 * v + swirl * 0.3 + pool * 0.35);
    // Fused cellular boundaries, used only in the fired surface.
    let a0 = U * 64 + swirl * 0.35,
      b0 = v * 32 + swirl * 0.5 + 0.6 * pool,
      xx = Math.floor(a0),
      yy = Math.floor(b0),
      a = 3,
      b = 3;
    for (let j = yy - 1; j <= yy + 1; j++)
      for (let i = xx - 1; i <= xx + 1; i++) {
        let t = (j * 477 + (i & 63) * 7) & 65535;
        let d = sq(i + 0.5 + hash[t] * 0.46 - a0) + sq(j + 0.5 + hash[(t + 3) & 65535] * 0.46 - b0);
        if (d < a) {
          b = a;
          a = d;
        } else if (d < b) b = d;
      }
    let line = Math.max(0, 1 - 38 * (b - a));
    topo[p] = clamp(120 + 8 * ridge + bloom * 19 + 10 * grain - iron * 185 - pit - 22 * line);
    topo[p + 1] = clamp(172 + 14 * threads + 13 * bloom + grain * 35 - pit);
    topo[p + 2] = clamp(248 - line * 165);
    let shoulder = Math.exp(-sq((V - 0.3 - 0.06 * threads) * 8));
    let rim = Math.exp(-sq((V - 0.05) * 23)),
      mottle = bloom * 1.3 + drift * 0.45 + swirl * 0.56;
    let flow = threads * (1.01 + swirl * 0.6 + v * 0.22);
    const vals = [
      1.62 + shoulder * 3.32 + rim * 1.84 + Math.sin(V * 10) * 0.38 + flow + 0.78 * mottle + 0.76 * v,
      2.66 + Math.sin(V * 21) * 0.92 + mottle * 1.65 + flow * 0.55 + shoulder * 0.75,
      3.94 + 0.47 * mottle + 0.25 * flow + 0.44 * ridge - 0.7 * Math.cos(V * 19),
      1.32 +
        flow * 0.95 +
        mottle * 0.88 +
        Math.exp(-sq((V - 0.62 - 0.065 * threads) * 10)) * 3.88 +
        rim * 2.1,
      3.24 + 1.46 * mottle + 0.48 * flow + Math.sin(V * 14) * 0.8 + 0.2 * ridge,
      2.58 + mottle * 0.78 + flow * 0.84 + 1.04 * Math.cos(V * 14) + shoulder * 2.44,
    ];
    for (let k = 0; k < 6; k++) {
      let c = Math.min(5.99, Math.max(0, vals[k] + 0.15 * ridge)),
        s = c | 0,
        t = c - s;
      for (let i = 0; i < 3; i++) {
        buffers[k][p + i] = clamp(
          ramps[k][s][i] * (1 - t) +
            ramps[k][s + 1][i] * t +
            grain * 20 -
            iron * 435 -
            pit -
            line * (k === 2 ? 45 : 9),
        );
      }
    }
  }
async function bake() {
  for (const [i, buf] of [...buffers, topo].entries()) {
    let s = sharp(buf, { raw: { width: W, height: H, channels: 3 } });
    await s
      .webp({ quality: i === 6 ? 91 : 93, effort: 5 })
      .toFile(path.join(__dirname, "mineral-" + i + ".webp"));
  }
}
bake().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
