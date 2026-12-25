const turn = Math.PI * 2;

// Draw the same grain and thread placement for matching viewports.
function randomSource(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function gradient(ctx, x1, y1, x2, y2, stops) {
  const paint = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [t, color] of stops) paint.addColorStop(t, color);
  return paint;
}

function oval(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, turn);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, path, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(path);
}

// Canvas shadows are measured in device pixels, independently of the transform.
function shadow(ctx, color, x, y, blur) {
  const { a, b } = ctx.getTransform();
  const factor = Math.hypot(a, b);
  ctx.shadowColor = color;
  ctx.shadowOffsetX = x * factor;
  ctx.shadowOffsetY = y * factor;
  ctx.shadowBlur = blur * factor;
}

// Interpolate one-dimensional bands at different scales, then sample them
// along a gently warped cut through the wood.
function noise(n, pitch, random) {
  const values = new Float32Array(n);
  let a = random() - 0.5;
  for (let i = 0; i < n; i += pitch) {
    const b = random() - 0.5;
    for (let j = 0; j < Math.min(n - i, pitch); j++) {
      const t = j / pitch;
      values[i + j] = a + (b - a) * t * t * (3 - 2 * t);
    }
    a = b;
  }
  return values;
}

function maple(ctx, width, height, scale) {
  const random = randomSource(715);
  const w = ctx.canvas.width,
    h = ctx.canvas.height;
  const pixels = ctx.createImageData(w, h);
  const data = pixels.data;
  const n = Math.ceil(height * 4 + 800);
  const band = noise(n, 230, random);
  const streak = noise(n, 47, random);
  const fibers = noise(n, 6, random);
  for (let i = 0; i < n; i++) {
    band[i] = band[i] * 14 + streak[i] * 10 + fibers[i] * 5 + random() * 2 - 1;
  }
  for (let i = 0; i < n - 14; i += 12 + Math.floor(random() * 128)) {
    const dark = random() * 16 + 2;
    for (let j = 0; j < 14; j++) band[i + j] -= dark * Math.exp(-0.3 * j);
  }
  const xWave = (pitch) => noise(w, Math.max(1, Math.round(pitch * scale)), random);
  const long = xWave(335),
    short = xWave(58);
  let left = xWave(210),
    right = xWave(210);
  let fine = xWave(25);
  let k = 0;
  const span = Math.max(1, Math.round(97 * scale)),
    detail = Math.max(1, Math.round(4 * scale));
  let seed = 893;
  for (let y = 0; y < h; y++) {
    if (y && y % span === 0) {
      left = right;
      right = xWave(210);
    }
    if (y && y % detail === 0) fine = xWave(25);
    const f = (y % span) / span;
    const t = f * f * (3 - f * 2);
    const base = (100 + y / scale) * 4;
    for (let x = 0; x < w; x++) {
      const ring = base + long[x] * 50 + short[x] * 3 + 58 * (left[x] * (1 - t) + right[x] * t);
      const idx = ring | 0;
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      const z = band[idx] + (band[idx + 1] - band[idx]) * (ring - idx) + fine[x] * 3 + seed * 1.9e-9;
      data[k++] = 241 + z * 0.8;
      data[k++] = 217 + z;
      data[k++] = 187 + z * 1.15;
      data[k++] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  // Short, irregular pores in the sawn face.
  ctx.fillStyle = '#91551816';
  for (let i = 0; i < Math.min(26000, (width * height) / 110); i++) {
    ctx.fillRect(random() * width, random() * height, random() * 4, random() * 0.7 + 0.23);
  }

  const light = ctx.createRadialGradient(
    width * 0.27,
    height * 0.18,
    0,
    width * 0.27,
    height * 0.18,
    Math.hypot(width, height) * 0.77
  );
  light.addColorStop(0, '#fff9e495');
  light.addColorStop(0.5, '#fff5da35');
  light.addColorStop(1, '#b379431c');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
}

function reel(ctx, random) {
  ctx.save();
  ctx.rotate(0.48);
  ctx.save();
  shadow(ctx, '#65351b71', 12, 13, 15);
  ctx.fillStyle = '#955e31';
  ctx.fillRect(-27, -44, 54, 86);
  ctx.restore();
  for (const y of [-42, 42]) {
    ctx.save();
    shadow(ctx, '#58250c82', 5, 6, 6);
    oval(ctx, 0, y, 34, 15, '#7e4a25');
    ctx.restore();
  }
  // Cylinder walls and the dark face behind the winding.
  const edge = gradient(ctx, -36, 0, 36, 0, [
    [0, '#cd8b45'],
    [0.17, '#f4c58a'],
    [0.32, '#ffe2ad'],
    [0.64, '#d79c60'],
    [1, '#9a5a2f'],
  ]);
  for (let y = -45; y <= -37; y++) oval(ctx, 0, y, 36, 17, edge);
  oval(ctx, 0, -37, 35.6, 16.8, '#a25b30');
  const silk = gradient(ctx, -31, 0, 31, 0, [
    [0, '#dc6950'],
    [0.12, '#ff957f'],
    [0.3, '#ffc4a3'],
    [0.48, '#ff9583'],
    [0.73, '#ee625d'],
    [0.92, '#cb4746'],
    [1, '#9f3a36'],
  ]);
  ctx.save();
  const spool = new Path2D('M-31 -37 C-31 -57 31 -57 31 -37 L31 39 Q0 69 -31 39 Z');
  ctx.clip(spool);
  ctx.fillStyle = silk;
  ctx.fillRect(-33, -54, 66, 108);
  for (let y = -71; y < 56; y += 0.82) {
    const path = new Path2D();
    const end = y + (random() - 0.5) * 2.2;
    path.moveTo(-32, y);
    path.bezierCurveTo(-30, y + 20, 28, end + 20, 32, end);
    line(ctx, path, random() > 0.5 ? '#ffe6c974' : '#95272866', random() * 0.55 + 0.24);
  }
  for (let i = 0; i < 13; i++) {
    const path = new Path2D();
    const y = random() * 68 - 35,
      drift = random() * 42 - 23;
    path.moveTo(-32, y);
    path.bezierCurveTo(-30, y + 20, 28, y + drift + 20, 32, y + drift);
    line(ctx, path, '#8c2c2d50', 1.5);
    ctx.translate(0, -0.5);
    line(ctx, path, '#ffaa8dba', 0.95);
    ctx.translate(0, 0.5);
  }
  ctx.fillStyle = gradient(ctx, 0, -52, 0, -25, [
    [0, '#66280e5e'],
    [0.45, '#66280e13'],
    [1, '#66280e00'],
  ]);
  ctx.fillRect(-31, -52, 62, 27);
  ctx.restore();
  ctx.save();
  shadow(ctx, '#71220a7c', 0, -1.2, 2.4);
  oval(ctx, 0, 37, 35.5, 16.5, edge);
  ctx.restore();
  for (let y = 38; y <= 45; y++) oval(ctx, 0, y, 36, 17, edge);
  ctx.translate(0, 45);
  ctx.scale(1, 0.475);
  const wood = gradient(ctx, 15, -32, -16, 32, [
    [0, '#f6c687'],
    [0.5, '#ffe3ad'],
    [1, '#dda56b'],
  ]);
  oval(ctx, 0, 0, 35, 35, wood);
  for (const r of [11, 28, 30, 34]) {
    const path = new Path2D();
    path.arc(0, 0, r, 0, turn);
    line(ctx, path, '#ae683558', 1.1);
  }
  oval(ctx, 0, 1, 8, 8, '#fff0c7');
  oval(ctx, 0, 0, 8, 8, '#5d311d');
  oval(ctx, 0, -2, 7, 6, '#391d11');
  ctx.restore();
}

function button(ctx, x, y, r, wood = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r / 20, r / 22);
  const colors = wood
    ? ['#8e552e', '#ffe4b5', '#bb753d', '#ffe5b8', '#daa169', '#f3c88a', '#704529']
    : ['#31696d', '#f4fff9', '#508d89', '#cffaf0', '#6eaea9', '#a8dfcf', '#205458'];
  const [dark, white, deep, lit, mid, light, hole] = colors;
  ctx.save();
  shadow(ctx, '#592e1b83', 2, 3, 4);
  oval(ctx, 0, 2, 20, 20, dark);
  ctx.restore();
  oval(
    ctx,
    0,
    0,
    20,
    20,
    gradient(ctx, -6, -18, 12, 18, [
      [0, white],
      [0.14, lit],
      [0.6, mid],
      [1, deep],
    ])
  );
  oval(
    ctx,
    0,
    0,
    15,
    15,
    gradient(ctx, -8, -10, 9, 13, [
      [0, dark],
      [0.2, deep],
      [0.6, light],
      [0.89, mid],
      [1, white],
    ])
  );
  oval(
    ctx,
    0,
    0,
    13,
    13,
    gradient(ctx, -4, -12, 5, 11, [
      [0, mid],
      [0.65, light],
      [1, lit],
    ])
  );
  if (!wood) {
    const shine = new Path2D();
    shine.arc(0, 0, 17, Math.PI * 1.14, Math.PI * 1.44);
    line(ctx, shine, '#ffffffca', 1.45);
    oval(ctx, -15, -7, 1, 1, '#ffffffcc');
  }
  ctx.rotate(wood ? 0.6 : -0.24);
  if (wood) {
    for (let i = -18; i <= 18; i += 1.4) {
      const d = Math.sqrt(368 - i * i);
      const p = new Path2D();
      p.moveTo(i, -d);
      p.quadraticCurveTo(i + Math.sin(i) * 2.5, 0, i + 1, d);
      line(ctx, p, '#b65e141e', 1.1);
    }
  }
  for (const i of [-5, 5]) {
    for (const j of [-5, 5]) {
      oval(ctx, i, j + 0.9, 2.65, 2.65, white);
      oval(ctx, i, j, 2.65, 2.65, hole);
      oval(ctx, i + 0.1, j + 0.7, 1.95, 1.85, '#47311f');
    }
  }
  ctx.restore();
}

function swatch(ctx) {
  ctx.save();
  ctx.translate(111, -178);
  ctx.rotate(-0.27);
  const cloth = new Path2D();
  cloth.moveTo(-230, 260);
  for (let x = -230; x < 0; x += 10) {
    cloth.lineTo(x, 0);
    cloth.lineTo(x + 5, 5);
  }
  for (let y = 0; y < 260; y += 10) {
    cloth.lineTo(0, y);
    cloth.lineTo(-5, y + 5);
  }
  cloth.closePath();
  ctx.save();
  shadow(ctx, '#723f2070', 2, 3, 5);
  ctx.fillStyle = '#65877e';
  ctx.fill(cloth);
  ctx.restore();
  ctx.translate(-1, -1.5);
  ctx.clip(cloth);
  ctx.fillStyle = '#fff6df';
  ctx.fillRect(-230, 0, 230, 260);
  ctx.fillStyle = '#589c94a6';
  for (let i = 0; i < 260; i += 36) {
    ctx.fillRect(-i - 13, 0, 18, 260);
    ctx.fillRect(-230, i - 5, 230, 18);
  }
  for (let i = 0; i < 260; i += 1.9) {
    ctx.fillStyle = '#0d4d4b28';
    ctx.fillRect(-i, 0, 0.65, 260);
    ctx.fillRect(-230, i, 230, 0.65);
    ctx.fillStyle = '#fffdee49';
    ctx.fillRect(-i + 0.9, 0, 0.7, 260);
    ctx.fillRect(-230, i + 0.9, 230, 0.7);
  }
  ctx.fillStyle = gradient(ctx, -136, 56, 10, 97, [
    [0, '#16493739'],
    [0.22, '#fffdec26'],
    [0.4, '#20452e1c'],
    [0.85, '#ffffef2b'],
    [1, '#32625245'],
  ]);
  ctx.fillRect(-230, 0, 230, 260);
  ctx.fillStyle = gradient(ctx, 0, 0, 0, 130, [
    [0, '#fffef52c'],
    [0.31, '#1943301b'],
    [0.46, '#f8efd52f'],
    [1, '#20452e03'],
  ]);
  ctx.fillRect(-230, 0, 230, 260);
  ctx.restore();
  button(ctx, 69, -74, 27, true);
}

function sewingKit(ctx, width, height) {
  const k = Math.min(1.18, width / 1190, height / 670);
  ctx.scale(k, k);
  ctx.save();
  ctx.translate(0, (height * 0.322) / k);
  const strand = new Path2D('M81 -8 C126 6 93 69 145 54 C185 38 123 10 105 82 S35 78 -12 159');
  ctx.save();
  shadow(ctx, '#592a1c53', 1, 2, 2);
  line(ctx, strand, '#cc6651', 1.65);
  ctx.restore();
  line(ctx, strand, '#ffb198', 0.8);
  ctx.save();
  ctx.translate(66, 0);
  reel(ctx, randomSource(135));
  ctx.restore();
  button(ctx, 79, 142, 18);
  ctx.restore();
  ctx.translate(0, height / k);
  swatch(ctx);
}

export function drawDesk(canvas) {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_900_000 / (width * height)));
  canvas.width = Math.ceil(width * dpr);
  canvas.height = Math.ceil(height * dpr);
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.save();
  ctx.scale(dpr, dpr);
  maple(ctx, width, height, dpr);
  if (width >= 760 && height >= 480) sewingKit(ctx, width, height);
  ctx.restore();
}
