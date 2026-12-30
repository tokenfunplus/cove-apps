// Painted light is stored with coverage, so the same fragment can land
// on a 3D terrain decal or on the transparent layer above the combatants.
const { cos, sin, PI, min, max } = Math;
const tau = 2 * PI;
const sat = (x) => max(0, min(1, x));
const rand = (i) => {
  const k = sin(i * 16.141 + 10.522) * 47357.351;
  return k - Math.floor(k);
};

const tiles = {
  blaze: 0,
  flare: 1,
  comet: 2,
  firebird: 3,
  spires: 4,
  tide: 5,
  shatter: 6,
  frost: 7,
  void: 8,
  wolf: 9,
  blood: 10,
  leaves: 11,
  pillar: 12,
  wings: 13,
  thunder: 14,
  dust: 15,
  stormbird: 16,
  soul: 17,
  acid: 18,
  squall: 19,
};

export function light(c, key, x, y, w, h, power, angle = 0) {
  if (power < 0.012 || w < 0.01 || h < 0.01) return;
  const index = tiles[key];
  const image = globalThis.document?.getElementById?.('spellwork');
  if (!image?.naturalWidth) return;
  const size = image.naturalWidth / 4;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  // Use the sheet's premultiplied coverage over previous effects. Additive
  // blending is reserved for fine filaments, not large overlapping washes.
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = sat(power * (key === 'pillar' || key === 'flare' ? 0.76 : 0.91));
  c.drawImage(
    image,
    (index % 4) * size + 1,
    Math.floor(index / 4) * size + 1,
    size - 2,
    size - 2,
    -w / 2,
    -h / 2,
    w,
    h,
  );
  c.restore();
}

// A plume has three distinct depths. The smallest motes drift behind
// the blast while closer flecks retain the momentum of its leading edge.
export function shower(c, x, y, extent, t, color, a, n = 32, rise = 1) {
  if (a < 0.01 || extent <= 0) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let j = 0; j < n; j++) {
    const seed = rand(j);
    const phase = (rand(j + 38) + t * (0.67 + 1.38 * seed)) % 1;
    const v = tau * rand(j + 17) + 0.27 * phase;
    const scale = (1 - (1 - phase) ** 2) * (0.26 + rand(j + 313) * 0.91);
    const px = x + cos(v) * extent * scale;
    const py = y + sin(v) * extent * scale * 0.53 - extent * rise * phase * (1.38 - phase);
    const size = (0.013 + 0.047 * seed) * (0.6 + 0.37 * cos(t * 24 + j));
    c.globalAlpha = sat(a * sin(phase * PI) * (0.48 + seed * 0.74));
    c.fillStyle = j % 4 === 0 ? '#fff8da' : color;
    c.beginPath();
    c.ellipse(px, py, size * (1 + 3.4 * (1 - phase)), size, v, 0, tau);
    c.fill();
  }
  c.restore();
}

// Vary breadth and luminance continuously along the stroke. Two strands
// share a centerline, like the core of a jet and its sheared outer skin.
export function stream(c, x, y, tx, ty, bend, width, tone, a, time) {
  const d = Math.hypot(tx - x, ty - y);
  if (d < 0.04 || a < 0.01) return;
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(ty - y, tx - x));
  c.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 4; j++) {
    const phase = time * 7 + j * 17;
    const bias = (j - 2) * width * 0.49;
    const color = j === 2 ? '#fffee1' : tone;
    const g = c.createLinearGradient(0, 0, d, 0);
    g.addColorStop(0, tone + '00');
    g.addColorStop(0.26, tone + '84');
    g.addColorStop(0.8, color);
    g.addColorStop(1, '#fffac9');
    c.globalAlpha = sat(a * (j === 0 ? 0.12 : 0.55));
    c.lineWidth = width * (j === 0 ? 1.16 : j === 2 ? 0.16 : 0.065);
    c.strokeStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(
      d * 0.28,
      bend + bias * sin(phase),
      d * 0.76,
      0.22 * bend - bias * (1.2 + cos(phase)),
      d,
      0,
    );
    c.stroke();
  }
  c.restore();
}

// A crackle starts at the emitter, then burns away from the tail. Use
// the actual caster displacement; a cast in place has no travelling ray.
const traces = new Set(
  'pike fang fork blink swoop talon stormfang harpoon fire sunray spark frost skull leap'.split(' '),
);
const embers = new Set(
  'inferno magma fissure caldera flame forge embers fury leap twinaxe quake bash'.split(' '),
);
const snow = new Set('blizzard glacier avalanche paw scales snowguard stampede'.split(' '));
const petals = new Set('roots bark bloom saplings spring haste volley wildhunt'.split(' '));
const twilight = new Set('fire drain veil siphon eclipse leech silk brood curse trap nova'.split(' '));

const burned = new Set('slam stomp cataclysm whirlwind judgment skyspikes'.split(' '));
const emberSwirls = new Set('flame forge inferno fury'.split(' '));
const rime = new Set('mountain icepalace hailstone polarstorm frost breath'.split(' '));
const poison = new Set('hydra fang coil rupture'.split(' '));
const ash = new Set('deathcrown deathweb bloodmoon singularity'.split(' '));

// Build one reusable set of irregular stains. A coarse, warped perimeter
// leaves the grass visible between clumps. The fine grain breaks up the
// contact edge and cools from umber into soot toward the middle.
const stains = new Map();
const ramps = {
  char: [
    [19, 12, 9],
    [108, 63, 34],
  ],
  ash: [
    [27, 20, 35],
    [83, 64, 77],
  ],
  frost: [
    [72, 96, 117],
    [193, 221, 228],
  ],
  moss: [
    [33, 46, 13],
    [149, 161, 50],
  ],
  dust: [
    [98, 68, 43],
    [214, 174, 117],
  ],
};

function texture(key) {
  if (stains.has(key)) return stains.get(key);
  if (!globalThis.document?.createElement) return null;
  const map = document.createElement('canvas');
  const n = 192;
  map.width = map.height = n;
  const context = map.getContext('2d');
  const pixels = context.createImageData(n, n);
  const data = pixels.data;
  const [dark, lit] = ramps[key];
  const field = Float32Array.from({ length: 16384 }, (_, i) => rand(i + 413));
  const sample = (x, y, size) => {
    x /= size;
    y /= size;
    const start = Math.floor(x) + Math.floor(y) * 128;
    const u = x % 1,
      v = y % 1;
    return (
      (1 - v) * ((1 - u) * field[start] + u * field[start + 1]) +
      v * ((1 - u) * field[start + 128] + u * field[start + 129])
    );
  };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = 4 * (j * n + i);
      const dx = (i - n * 0.5) / n,
        dy = (j - n * 0.5) / n;
      const r = Math.sqrt(dx * dx + dy * dy) * 2.51;
      if (r > 1.24) continue;
      const grain = field[(i + 193 * j) % 16384];
      const patch =
        sample(i, j, 17) * 0.48 + sample(i, j, 6.1) * 0.27 + sample(i, j, 2.16) * 0.18 + grain * 0.07;
      const edge = sat((1.38 - r - patch * 0.99) * 3.6);
      const alpha =
        key === 'dust'
          ? sat((1 - r) * 1.5) * sat(patch * 2.4 - 0.36)
          : edge * sat(0.89 + 0.52 * grain - 0.73 * patch);
      const value = sat(0.31 * r + 1.34 * patch + 0.32 * grain - 0.73);
      for (let p = 0; p < 3; p++) data[k + p] = dark[p] + value * (lit[p] - dark[p]);
      data[k + 3] = 255 * alpha * sat((1.23 - r) * 14);
    }
  context.putImageData(pixels, 0, 0);
  stains.set(key, map);
  return map;
}
export function stain(c, key, x, y, radius, weight, spin = 0, flat = 1) {
  if (radius < 0.03 || weight < 0.015) return;
  const map = texture(key);
  if (!map) return;
  c.save();
  c.translate(x, y);
  c.scale(radius, radius * flat);
  c.rotate(spin);
  c.globalAlpha = sat(weight);
  c.globalCompositeOperation = 'source-over';
  c.drawImage(map, -1.25, -1.25, 2.5, 2.5);
  c.restore();
}

// A broken, softly weathered edge preserves the gameplay radius without
// drawing a solid coin on the battlefield.
export function rim(c, x, y, r, color, a, width, start = 0, end = tau) {
  if (a < 0.008 || r < 0.015) return;
  const span = end - start;
  const count = Math.max(2, Math.ceil(Math.abs(span) * r * 2.37));
  c.save();
  c.beginPath();
  for (let j = 0; j <= count; j++) {
    const q = start + (span * j) / count;
    const d = r * (1 + 0.013 * sin(9 * q + 0.28) + 0.006 * sin(31 * q));
    const tx = x + d * cos(q),
      ty = y + d * sin(q);
    if (j === 0 || (j % 11 === 5 && count > 18)) c.moveTo(tx, ty);
    else c.lineTo(tx, ty);
  }
  c.strokeStyle = color;
  c.globalAlpha = sat(a * 0.089);
  c.lineWidth = width * 2.91;
  c.stroke();
  c.globalAlpha = sat(a * (width > 0.12 ? 0.23 : 0.37));
  c.lineWidth = width * 0.61;
  c.stroke();
  c.restore();
}

export function residue(p, key) {
  const {
    c,
    t,
    r,
    ground,
    color,
    source: [sx, sy],
  } = p;
  const surge = sin(PI * t) ** 0.65;
  const d = r * (1 - (1 - t) ** 5);
  if (ground) {
    if (embers.has(key) || burned.has(key)) {
      const delay = key === 'caldera' ? 0.6 / 2.75 : key === 'judgment' ? 1.2 / 3.6 : 0;
      const age = sat((t - delay) / (1 - delay));
      const spread = r * (1 - (1 - sat(age * 3.1)) ** 3);
      stain(c, 'char', 0, 0, spread, (1 - age ** 3) * 0.91, key.length * 0.59);
      if (emberSwirls.has(key)) light(c, 'blaze', 0, 0, 1.95 * d, 1.95 * d, surge * 0.42, -t * 1.6);
    }
    if (snow.has(key) || rime.has(key)) stain(c, 'frost', 0, 0, d, surge * 0.79, key.length * 0.58);
    if (poison.has(key)) stain(c, 'moss', 0, 0, d, surge * 0.8, key.length * 0.66);
    if (twilight.has(key) || ash.has(key)) stain(c, 'ash', 0, 0, d, surge * 0.75, key.length * 0.88);
    if (snow.has(key)) light(c, 'shatter', 0, 0, 2.2 * d, 2.2 * d, surge * 0.38, t * 0.24);
    if (twilight.has(key)) light(c, 'void', 0, 0, 2.13 * d, 2.13 * d, surge * 0.53, t * 2.35);
    if (petals.has(key)) light(c, 'leaves', 0, 0, 2.15 * d, 2.15 * d, surge * 0.64, -0.22 * t);
    return;
  }
  if (traces.has(key) && Math.hypot(sx, sy + 1.25) > 1.6 && t < 0.41) {
    const u = (t / 0.41) ** 1.6;
    stream(c, sx * (1 - u), sy * (1 - u) - u, 0, -1, -0.86 * (1 - u), 0.28, color, (1 - u) * 0.72, t);
  }
  if (embers.has(key)) {
    const h = 1.2 + 3.2 * t;
    light(c, 'flare', 0, -h * 0.44, 0.92 * r, h * 1.16, surge * 0.51);
    shower(c, 0, -0.64, r, t * 1.2, '#ffb443', surge, 28, 1.74);
  } else if (twilight.has(key)) {
    shower(c, 0, -0.76, r, t, '#e292ff', surge, 18);
  } else if (petals.has(key)) {
    shower(c, 0, -0.57, r, t, '#deff9f', surge, 29, 1.14);
  } else if (snow.has(key)) {
    shower(c, 0, -0.72, r, t * 1.31, '#b3f2ff', surge, 29, 0.46);
  }
}

// Uneven radial anchors keep the silk fixed while each strand takes tension.
export function silkThreads(c, r, a, bite, stroke) {
  if (r <= 0 || a <= 0) return;
  const knots = [];
  for (let i = 0; i < 11; i++) {
    const b = (tau * (i + 0.39 * rand(i + 32))) / 11;
    const x = r * Math.cos(b),
      y = r * Math.sin(b);
    const v = 0.81 + 0.19 * rand(i + 5);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(0.51 * x - 0.058 * y, 0.42 * y + 0.027 * x, x * v, y * v);
    stroke(c, '#32143b', a * 0.57, 0.085);
    stroke(c, '#eccbd9', a * (0.41 + 0.31 * bite), 0.028);
    knots.push(
      Array.from({ length: 4 }, (_, j) => {
        const d = ((j + 0.55 + 0.4 * rand(11 * j + i + 81)) * v) / 4;
        return [d * x, d * y];
      }),
    );
  }
  c.beginPath();
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 4; j++) {
      if (rand(i + j * 11 + 81) < 0.18) continue;
      const [x, y] = knots[i][j],
        [u, v] = knots[(i + 1) % 11][j];
      const sag = 0.33 + 0.09 * rand(j + i * 11) + 0.07 * bite;
      c.moveTo(x, y);
      c.quadraticCurveTo((x + u) * sag, (y + v) * sag, u, v);
    }
  stroke(c, '#362038', a * 0.51, 0.069);
  stroke(c, '#e1c3dd', a * (0.34 + 0.33 * bite), 0.023);
}
