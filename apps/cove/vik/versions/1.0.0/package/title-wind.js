import { nightClouds, weatherLight } from './title-weather.js';

// Orthographic foreground in the painted panorama's native coordinates.
// A travelling gust reaches the stalks, the knot and finally the fringe.
const { sin, cos, PI } = Math;
const width = 1672,
  height = 941;
function gust(t, x) {
  const local = t - (x - 1290) / 470;
  return 0.48 + 0.3 * sin(local * 1.07) + 0.15 * sin(local * 1.94 + 1) + 0.07 * sin(local * 3.8);
}

// Integrate unit tangents rather than displacing the endpoints. Both tails
// keep their length as they turn in depth, with twist around their own axis.
function scarf(ctx, t, rear) {
  const steps = 64,
    length = rear ? 347 : 325,
    offset = rear ? 2.15 : 0;
  const row = [];
  let x = 1291,
    y = rear ? 403 : 401;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps,
      s = u * length;
    const wind = gust(t, 1290 + s);
    const phase = s * 0.031 - t * 2.9 - wind * 1.2 + offset;
    const pitch =
      0.17 +
      0.12 * cos(u * PI) +
      0.2 * (0.6 - wind) +
      (0.13 + 0.38 * u) * sin(phase) +
      0.08 * u * sin(phase * 1.8 + t * 1.4) -
      wind * 0.15;
    const yaw = 0.23 * sin(phase * 0.72 + offset) * u;
    const twist = 0.28 + 0.89 * sin(phase * 0.72 + offset + 0.4) + 0.2 * sin(phase + 0.24);
    if (i) {
      x += (length / steps) * cos(pitch) * cos(yaw);
      y += (length / steps) * sin(pitch);
    }
    const radius = Math.min(1, u * 4) * (rear ? 12.5 : 15) + 4;
    const dx = -sin(pitch) * cos(twist) - cos(pitch) * sin(twist) * sin(yaw);
    const dy = cos(pitch) * cos(twist) - sin(pitch) * sin(twist) * sin(yaw);
    row.push({ x, y, dx: dx * radius, dy: dy * radius, fold: sin(phase + 0.43), twist });
  }
  function point(i, v) {
    const p = row[i];
    return [p.x + v * p.dx, p.y + v * p.dy];
  }
  // Layers of coloured weave, sunlit selvedge and a tapering fold shadow.
  function band(top, bottom, paint) {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) ctx.lineTo(...point(i, top(row[i])));
    for (let i = steps; i >= 0; i--) ctx.lineTo(...point(i, bottom(row[i])));
    ctx.closePath();
    ctx.fillStyle = paint;
    ctx.fill();
  }
  const gradient = ctx.createLinearGradient(row[0].x, 0, x, 0);
  for (let i = 0; i <= steps; i += 4) {
    const p = row[i];
    const light = 43 + (rear ? -6 : 3) + 10 * sin(p.twist) - 4 * p.fold;
    gradient.addColorStop(i / steps, 'hsl(' + (5 + 5 * sin(p.twist)) + ' 88% ' + light + '%)');
  }
  band(
    () => -1,
    () => 1,
    '#882337',
  );
  band(
    () => -0.96,
    () => 0.88,
    gradient,
  );
  band(
    () => -0.87,
    (p) => -0.47 + 0.22 * p.fold,
    '#ffad573d',
  );
  band(
    (p) => 0.12 + 0.26 * p.fold,
    (p) => 0.66 + 0.19 * p.fold,
    '#660d2b55',
  );
  band(
    (p) => 0.72 + 0.1 * p.fold,
    () => 0.87,
    '#fb67465e',
  );
  band(
    () => -1.02,
    () => -0.9,
    '#ff9753',
  );
  band(
    () => -1.03,
    () => -0.98,
    '#ffe997',
  );
  band(
    () => -0.86,
    (p) => -0.82 + 0.1 * p.fold,
    '#ffd28296',
  );
  for (const i of [steps - 5, steps - 1]) {
    ctx.beginPath();
    ctx.moveTo(...point(i, -0.95));
    ctx.lineTo(...point(i, 0.91));
    ctx.strokeStyle = '#ffb751';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  for (let j = -1; j <= 1; j++) {
    ctx.beginPath();
    const v = j * 0.52;
    ctx.moveTo(...point(steps - 4, v));
    ctx.lineTo(...point(steps - 3, v - 0.22));
    ctx.lineTo(...point(steps - 2, v));
    ctx.lineTo(...point(steps - 3, v + 0.22));
    ctx.closePath();
    ctx.strokeStyle = '#ffc06c';
    ctx.lineWidth = 0.96;
    ctx.stroke();
  }
  for (let j = 0; j <= 7; j++) {
    const v = j * 0.26 - 0.94;
    const [a, b] = point(steps, v),
      [c, d] = point(steps - 3, v);
    const flutter = sin(t * 5.7 - j * 0.91 + offset);
    const tipX = a + (a - c) * 1.52 + 4 * flutter,
      tipY = b + (b - d) * 1.45 + 4 * flutter + v * 4;
    ctx.beginPath();
    ctx.moveTo(c, d);
    ctx.bezierCurveTo(a + 9, b + 3 * flutter, tipX - 6, tipY - 4 * flutter, tipX, tipY);
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = j % 3 === 0 ? '#a02625' : j % 3 === 1 ? '#f4461d' : '#d12b1d';
    ctx.stroke();
  }
}

function meadow() {
  let seed = 878;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const blades = [];
  const banks = [
    [0, 931, 175, 934],
    [175, 934, 474, 893],
    [474, 893, 591, 858],
    [591, 858, 886, 819],
    [886, 819, 1076, 771],
    [1076, 771, 1192, 739],
    [1192, 795, 1333, 789],
    [1333, 742, 1475, 698],
    [1475, 698, 1672, 647],
  ];
  for (const [left, low, right, high] of banks) {
    for (let i = 0; i < (right - left) * 0.43; i++) {
      const a = random(),
        x = left + (right - left) * a;
      const y = low + (high - low) * a + random() ** 1.5 * (960 - low);
      if (
        (x > 1380 && x < 1560 && y > 724 && y < 795) ||
        (x > 930 && x < 1020 && y < 812) ||
        (x > 1176 && x < 1340 && y < 823) ||
        (x > 500 && x < 710 && y > 837 && y < 891)
      )
        continue;
      const sun = y < low + (high - low) * a + 36;
      const distance = 0.58 + random() * 0.58;
      blades.push({
        x,
        y,
        len: (34 + random() * 74) * distance,
        k: random() * 0.65 - 0.16,
        phase: random() * PI * 2,
        weight: (1.6 + random() * 3) * distance,
        seeds: random() < 0.09,
        sun,
        color: (sun
          ? ['#fff29b', '#f9d342', '#e2d455', '#fce883']
          : ['#709335', '#94ac2d', '#c2c842', '#4a742f', '#9eba48'])[Math.floor(random() * (sun ? 4 : 5))],
      });
    }
  }
  return blades.sort((a, b) => a.y - b.y);
}
function grass(ctx, blades, t) {
  for (const { x, y, len, k, phase, weight, seeds, color, sun } of blades) {
    const wind = gust(t, x);
    const bend = 0.17 + k + 0.46 * wind + 0.1 * sin(3.7 * t + phase) + 0.065 * sin(5.2 * t - x * 0.018);
    const tipX = x + len * sin(bend),
      tipY = y - len * cos(0.81 * bend);
    const midX = x + len * 0.24 * sin(bend - 0.12),
      midY = y - len * 0.57;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - weight * 0.5, y);
    ctx.quadraticCurveTo(midX - weight * 0.25, midY, tipX, tipY);
    ctx.quadraticCurveTo(midX + weight * 0.58, midY, x + weight * 0.5, y);
    ctx.fill();
    if (seeds) {
      ctx.strokeStyle = sun ? '#fff5bd' : '#e9d15e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let j = 1; j <= 5; j++) {
        const a = 0.057 * j;
        const px = tipX * (1 - a) ** 2 + midX * 2 * a * (1 - a) + x * a * a;
        const py = tipY * (1 - a) ** 2 + midY * 2 * a * (1 - a) + y * a * a;
        ctx.moveTo(px, py);
        ctx.lineTo(px + 10 * sin(bend + ((j % 2) - 0.5) * 0.82), py - 10 * cos(bend + ((j % 2) - 0.5) * 0.82));
      }
      ctx.stroke();
    }
  }
}

// The skyline is an occlusion mask. The cloud bank glides behind the crags.
// Feather the edge once so a moving bank dissipates gently at the horizon.
const skyline = new Path2D(
  'M82 -40H1560L1560 159 1490 171 1440 164 1400 187 1360 202 1324 187 1290 203 1260 202 1231 213 1182 183 1161 201 1102 215 1068 218 1018 202 984 204 945 190 917 170 894 160 869 137 850 99 835 104 807 92 782 67 749 91 716 126 693 130 650 162 612 157 567 184 515 181 485 187 460 184 431 199 413 201 364 219 300 218 262 231 205 205 110 185 82 160Z',
);
function cloudBank(art) {
  const sky = document.createElement('canvas');
  sky.width = width;
  sky.height = 245;
  const ctx = sky.getContext('2d');
  ctx.fill(skyline);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineJoin = 'round';
  // Feather both edges of the moving matte with nested strokes on startup.
  for (let i = 18; i > 0; i--) {
    ctx.lineWidth = 4 * i;
    ctx.strokeStyle = 'rgba(0,0,0,' + 1 / i + ')';
    ctx.stroke(skyline);
  }
  ctx.globalCompositeOperation = 'destination-in';
  const edges = ctx.createLinearGradient(0, 0, width, 0);
  for (const [x, alpha] of [
    [0, 0],
    [0.06, 0],
    [0.13, 1],
    [0.8, 1],
    [0.92, 0],
    [1, 0],
  ])
    edges.addColorStop(x, 'rgba(0,0,0,' + alpha + ')');
  ctx.fillStyle = edges;
  ctx.fillRect(0, 0, width, sky.height);
  ctx.globalCompositeOperation = 'source-in';
  ctx.drawImage(art, 0, 0);
  return sky;
}
function clouds(ctx, sky, t) {
  // Drift, then dissolve into the next formation without changing direction.
  const progress = (t * 3.2) % 96;
  const next = Math.min(1, Math.max(0, (progress - 68) / 28));
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, sky.height);
  ctx.clip();
  ctx.globalAlpha = 1 - next * next * (3 - 2 * next);
  ctx.drawImage(sky, progress, 0);
  if (next > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = next * next * (3 - 2 * next);
    ctx.drawImage(sky, progress - 96, 0);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(sky, 0, 0);
  ctx.restore();
}
function kestrel(ctx, t, distant) {
  const cycle = t * 0.104 + (distant ? 0.11 : 0);
  const x = 1140 - 326 * sin(cycle) - (distant ? 79 : 0);
  const y = 112 + 32 * sin(cycle * 2 + 0.55) + 14 * sin(cycle * 3) + (distant ? 28 : 0);
  const beat = sin(t * 6.4) * Math.max(0, cos(t * 1.1)) ** 6;
  const scale = (distant ? 0.52 : 1) * (0.88 + 0.2 * cos(cycle));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.2 + 0.32 * cos(cycle));
  ctx.fillStyle = distant ? '#376085' : '#263f57';
  const lift = -11 + beat * 9;
  ctx.beginPath();
  ctx.moveTo(-3, 1);
  ctx.quadraticCurveTo(-8, lift * 0.68, -17, lift * 0.55);
  ctx.lineTo(-27, lift - 1);
  ctx.lineTo(-22, lift + 3);
  ctx.lineTo(-25, lift + 2);
  ctx.quadraticCurveTo(-18, lift + 10, -10, lift + 7);
  ctx.lineTo(-2, 4);
  ctx.lineTo(-3, 7);
  ctx.lineTo(4, 7);
  ctx.lineTo(2, 4);
  ctx.quadraticCurveTo(12, lift + 5, 18, lift + 4);
  ctx.lineTo(24, lift - 2);
  ctx.lineTo(21, lift);
  ctx.lineTo(23, lift - 4);
  ctx.quadraticCurveTo(14, lift + 2, 9, lift + 1);
  ctx.lineTo(2, 1);
  ctx.quadraticCurveTo(-1, -3, -3, 1);
  ctx.fill();
  ctx.restore();
}
function glitter(ctx, t, night) {
  ctx.fillStyle = night ? '#8bc7ff' : '#fffbd4';
  for (let i = 0; i < 89; i++) {
    const a = sin(t * (2.3 + (i % 5) * 0.4) + i * 2.3);
    if (a < 0.35) continue;
    const x = (i % 3 ? 1435 : 1065) + 49 * sin(42 * i) + sin(t + i) * 3;
    const y = (i % 3 ? 595 : 626) + 30 * cos(17 * i);
    ctx.globalAlpha = a ** 5 * (night ? 0.68 : 1);
    ctx.fillRect(x, y, 4 + 5 * sin(i * 0.9) ** 2, 1.4);
    if (i % 9 === 0) ctx.fillRect(x + 3, y - 3, 1, 7);
  }
  ctx.globalAlpha = 1;
}

export function valleyWind(root) {
  const sheet = document.createElement('canvas');
  sheet.className = 'titleWind';
  sheet.setAttribute('aria-hidden', 'true');
  const ctx = sheet.getContext('2d');
  if (!ctx) return () => {};
  const art = new Image();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const blades = meadow();
  let sky,
    ceiling,
    scene,
    last = 0,
    elapsed = 0,
    frame = 0,
    visible = false;
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (!last || now - last >= 1000 / 30 - 1) {
      if (last) elapsed += Math.min(100, now - last) * 0.001;
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (sky) clouds(ctx, sky, elapsed * (1 + 1.7 * scene.wind));
      if (ceiling) {
        ctx.globalCompositeOperation = 'destination-over';
        ctx.drawImage(ceiling, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (!scene.night && !scene.cloudy) {
        kestrel(ctx, elapsed, false);
        kestrel(ctx, elapsed + 1.4, true);
      }
      if (!scene.cloudy) glitter(ctx, elapsed, scene.night);
      const breeze = elapsed * ((scene.night ? 0.69 : 0.97) + 0.71 * scene.wind);
      scarf(ctx, breeze, true);
      scarf(ctx, breeze, false);
      grass(ctx, blades, breeze);
      weatherLight(ctx, elapsed, scene, skyline, reduced.matches);
    }
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!visible) {
      sheet.width = sheet.height = 1;
      sky = ceiling = null;
      return;
    }
    if (document.hidden) return;
    if (sheet.width !== width) {
      sheet.width = width;
      sheet.height = height;
      ctx.lineCap = 'round';
    }
    if (!sky && art.complete && art.naturalWidth && (!scene.night || scene.cloudy)) {
      if (scene.night) ceiling = nightClouds(art);
      sky = cloudBank(ceiling || art);
    }
    draw(performance.now());
  }
  root.prepend(sheet);
  art.onload = refresh;

  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', refresh);
  return (next) => {
    visible = !!next;
    if (visible) {
      scene = next;
      sky = ceiling = null;
      if (art.src !== scene.skyArt) art.src = scene.skyArt;
    }
    refresh();
  };
}
