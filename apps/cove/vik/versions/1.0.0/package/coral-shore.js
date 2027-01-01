// Use the reef's existing instance batches. Coordinates are local to the
// lagoon, with the camp on the south side of the sand ring.
const { cos, sin, abs, hypot, PI } = Math;
const tau = PI * 2;
const rock = [0x796575, 0x796a65, 0x917666, 0xb49779, 0xceae85];
const needles = [0x164b48, 0x25654c, 0x4a894e, 0x8db850];
const grass = [0x689c55, 0x91bd56, 0xbacf56, 0xdacc71, 0x428b6e];
const petals = [0xf56779, 0xff9877, 0xffce68, 0xfff2d8];

function openSand(x, z) {
  const path = 101 + 2 * sin(0.081 * x) + 1.4 * sin(0.097 * z);
  return abs(hypot(x, z) - path) < 3.4 || (z > 0 && abs(x) < 3.8) || hypot(0.44 * x, z - 97) < 7.9;
}

export function shoreGroves({ ground, put, pole, ran, pick }) {
  // Salt-pruned pines lean with the prevailing wind. Flat tiers of
  // needles expose the forked limbs when viewed from the beach.
  function pine(x, z, y, h) {
    const bend = h * ran(0.1, 0.34);
    const elbow = x + bend * 0.26;
    pole(x, y - 0.57, z, elbow, y + h * 0.39, z, h * 0.068, 0x513636);
    pole(elbow, y + h * 0.36, z, x + bend, y + h * 0.92, z, h * 0.043, 0x794838);
    for (let j = 0; j < 5; j++) {
      const angle = j * 2.4 + x;
      const reach = j === 4 ? 0 : h * ran(0.18, 0.32);
      const u = x + bend * (0.52 + 0.12 * j) + reach * cos(angle);
      const v = z + reach * sin(angle);
      const top = y + h * (0.46 + j * 0.127);
      const size = h * ran(0.16, 0.24);
      const joint = 0.37 + j * 0.117;
      pole(
        elbow + (x + bend - elbow) * ((joint - 0.36) / 0.56),
        y + h * joint,
        z,
        u,
        top,
        v,
        0.031 * h,
        0x633c34,
      );
      put('chip', u, top, v, 2.4 * size, 0.71 * size, 1.93 * size, needles[0], 0.06, angle);
      for (let k = 0; k < 4; k++) {
        const a = angle + 1.7 * k;
        const r = k === 3 ? 0 : 0.67 * size;
        put(
          'chip',
          u + cos(a) * r,
          top + size * (0.16 + 0.095 * k),
          v + sin(a) * r,
          size * 1.42,
          size * 0.73,
          size * 1.1,
          needles[1 + (k >> 1) + (j === 4 ? 1 : 0)],
          0.12,
          a,
        );
      }
    }
  }

  // Alternate the two banks. Leave the middle of the crest free for
  // walking, including the full length of the post keeper's route.
  for (let j = 0; j < 49; j++) {
    const a = j < 2 ? (j ? 0.22 : -0.24) : ((j - 1 + ran(-0.31, 0.31)) * tau) / 48;
    const r = j < 2 ? 92 : j % 2 ? ran(110, 116) : ran(86, 92);
    const x = r * sin(a),
      z = r * cos(a),
      y = ground(x, z);
    if (y < 0.48 || openSand(x, z)) continue;
    const s = ran(0.89, 1.96);
    for (let k = 0; k < 7; k++) {
      const dx = ran(-2.48, 2.48) * s;
      const u = x + dx * cos(a),
        v = z - dx * sin(a);
      const w = s * ran(0.64, 2.15);
      const base = ground(u, v);
      if (base < -0.37 || openSand(u, v)) continue;
      put('chip', u, base - 0.14, v, w * 1.64, w, w * 1.21, pick(rock), 0.26, a);
      put('chip', u, base + w * 0.28, v, w * 1.44, w * 0.35, w, k % 3 ? 0x98ae52 : 0xe6c89b, 0.12, a);
    }
    if (j < 2 || j % 3) pine(x, z, y, ran(6.6, 12.6) + (y > 10 ? 3 : 0));
  }
}

export function shoreFlowers({ ground, put, ran, pick }) {
  // Seed dense pockets beside the post and smaller drifts around both
  // shores. Low blades share one wind pass and never cast individual shadows.
  for (let j = 0; j < 163; j++) {
    const a = j < 30 ? ran(-0.24, 0.24) : j * 2.4;
    const r = j % 2 ? ran(89, 96) : ran(107, 117);
    const x = r * sin(a),
      z = r * cos(a);
    const color = pick(petals);
    for (let k = 0; k < 12; k++) {
      const drift = ran(-4, 4),
        cross = ran(-1.9, 1.9);
      const u = x + drift * cos(a) + cross * sin(a),
        v = z - drift * sin(a) + cross * cos(a);
      if (openSand(u, v)) continue;
      const y = ground(u, v);
      if (y < 0.63) continue;
      const h = ran(0.19, 0.63),
        hue = pick(grass);
      for (let l = 0; l < 5; l++) {
        const angle = l * 1.257 + k;
        put(
          'blade',
          u + 0.11 * cos(angle),
          y + 0.28 * h,
          v - 0.11 * sin(angle),
          0.092,
          h * ran(0.71, 1.26),
          0.079,
          hue,
          -0.48,
          angle,
        );
      }
      if (k % 4) continue;
      put('blade', u, y + 0.31, v, 0.048, 0.71, 0.045, 0x457b45);
      put('chip', u, y + 0.62, v, 0.22, 0.17, 0.22, color, 0.26, a);
      put('chip', u, y + 0.69, v, 0.14, 0.058, 0.14, 0xffe0a1, 0.16, a);
    }
  }

  // The same orange sea stars as the neighbouring atoll, interspersed
  // with shells and shingle along the actual tide line on each bank.
  for (let j = 0; j < 315; j++) {
    const a = j * 2.4,
      r = j % 2 ? ran(80, 92) : ran(118, 134);
    const x = r * sin(a),
      z = r * cos(a),
      y = ground(x, z);
    if (y < -0.17 || y > 1.92 || openSand(x, z)) continue;
    for (let k = 0; k < 5; k++) {
      const angle = (k * tau) / 5 + a;
      if (j % 3 === 0) {
        const u = x + 0.22 * sin(angle),
          v = z + 0.22 * cos(angle);
        const rise = ground(u, v) - y;
        put('leaf', u, y + rise + 0.06, v, 0.19, 0.14, 0.51, 0xf16d43, 0, angle, -Math.atan2(rise, 0.22));
      } else {
        const u = x + ran(-1, 1),
          v = z + ran(-1, 1),
          w = ran(0.12, 0.51);
        put('chip', u, ground(u, v), v, w * 1.39, w * 0.53, w, k ? pick(rock) : 0xffe6cc, 0.1, angle);
      }
    }
  }
}
