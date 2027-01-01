import { alpinePools, area, discoveries, regions } from './frontier.js';
import { coast, sea } from './peninsula.js';
import { destinations } from './destinations.js';
import { houses } from './cabin-layout.js';
import { plot } from './cabin-views.js';
import {
  skySite,
  firstSeaSite,
  centerZ,
  charted,
  waymarked,
  clamp,
  huts,
  jetty,
  land,
  atlasSites as sites,
  tower,
  trails,
} from './valley.js';
import { waterline, lake, bridge } from './hinterland.js';
import { highlands, approaches, biome, fallAt, spillways } from './highlands.js';
import { t, language } from './locale.js';

const { hypot, round, abs, floor, min, max } = Math;
const $ = (s) => document.querySelector(s);
const localSpan = 640;
const pigments = regions.map(([, x, z, , , , , color], i) => ({
  x, z, color, radius: i < 8 ? 355 : i === 8 ? 225 : 186,
}));
const palette = {
  snow: [211, 224, 223],
  ice: [173, 215, 222],
  basalt: [133, 115, 112],
  rock: [174, 168, 151],
  heath: [181, 170, 118],
  birch: [118, 170, 122],
  meadow: [183, 202, 128],
};
function mix(a, b, k) {
  return a + (b - a) * k;
}

// Sample a small regular grid, including one neighbor on each side for
// continuous relief shading. Interpolate the colors and contours separately.
export function reliefPixels(x0, z0, side, height, cover, mask) {
  const easternMask = mask >>> (firstSeaSite - discoveries.length - waymarked);
  const pools = alpinePools.filter(({ district, x, z, width, depth }) =>
    (easternMask & (1 << district)) &&
    abs(x - x0 - side / 2) < (width + side) / 2 &&
    abs(z - z0 - side / 2) < (depth + side) / 2);
  const mappedCoast = mask & (7 << (skySite + 1 - waymarked));
  const n = 44,
    stride = n + 3,
    step = side / n,
    pixels = n * 4;
  const sample = step <= 1.5 ? height : land;
  const grid = new Float32Array(stride * stride);
  const bank = new Float32Array(stride * stride * 3);
  for (let j = -1; j <= n + 1; j++)
    for (let i = -1; i <= n + 1; i++) {
      const x = x0 + i * step,
        z = z0 + j * step,
        k = (j + 1) * stride + i + 1;
      // Before a discovery the atlas uses only the broad mountain relief.
      // No shoreline, gorge, cleared plateau or approach is inked ahead.
      const district=area(x,z);
      if (district>=0 && !(easternMask & (1<<district))) grid[k]=highlands(x,z,hypot(x,z-centerZ),true);
      else if (coast(x, z) > 0 && !mappedCoast) grid[k] = highlands(x, z, hypot(x, z - centerZ), true);
      else if (z >= -1300 || z <= -2310 || x <= 30 || x >= 848) grid[k] = sample(x, z);
      else {
        const relief = highlands(x, z, hypot(x, z - centerZ), true);
        const fade = (a, b, w, d) => clamp((1.55 - hypot((x - a) / w, (z - b) / d)) / 0.55);
        const known = max(
          mask & 1 ? fade(lake.x, lake.z, 143, 113) : 0,
          mask & 2 ? fade(612, -1742, 58, 68) : 0,
          mask & 4 ? fade(bridge.x, bridge.z, 285, 60) : 0,
          mask & 8 ? fade(391, -2094, 79, 85) : 0,
        );
        grid[k] = known ? mix(relief, sample(x, z), known) : relief;
      }
    }
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * step,
        z = z0 + j * step,
        k = (j + 1) * stride + i + 1,
        h = grid[k];
      const dx = (grid[k + 1] - grid[k - 1]) / (2 * step),
        dz = (grid[k + stride] - grid[k - stride]) / (2 * step);
      const light = clamp((dx + dz) * 0.63, -0.71, 0.61) * 71 - min(21, (dx * dx + dz * dz) * 15);
      const kind = biome(x, z, h);
      const district=area(x,z);
      const base = kind === 'basalt' && !mappedCoast ? palette[h > 165 ? 'snow' : 'rock'] : palette[kind];
      // Fade back into the underlying biome before reaching a rectangular region edge.
      const tint = district >= 0 && (easternMask & (1 << district)) ? pigments[district] : null;
      const amount = tint ? clamp((1 - hypot(x - tint.x, z - tint.z) / tint.radius) * 2.6) : 0;
      const color = tint ? tint.color : base;
      const valley = clamp((335 - hypot(x, z - centerZ)) / 108);
      const rise = clamp((h - 14) / 67);
      // Read the game's baked canopy shadows to pick out the dense groves.
      let forest = 0;
      if (cover && side <= 320 && abs(x) < 400 && abs(z - centerZ) < 400) {
        const u = floor((x + 400) * 1.28),
          v = floor((z - centerZ + 400) * 1.28);
        forest = 1 - cover[u + v * 1024] / 255;
      }
      bank[3 * k] = mix(mix(base[0], color[0], amount), 207 - 78 * rise, valley) + light - forest * 62;
      bank[3 * k + 1] = mix(mix(base[1], color[1], amount), 214 - 46 * rise, valley) + light - forest * 31;
      bank[3 * k + 2] = mix(mix(base[2], color[2], amount), 143 - 25 * rise, valley) + light - forest * 16;
    }
  const data = new Uint8ClampedArray(pixels * pixels * 4);
  const interval = side <= 80 ? 4 : side <= 160 ? 6 : side <= 320 ? 12 : side <= 640 ? 24 : 48;
  let seed = 3411;
  for (let j = 0; j < pixels; j++) {
    const f = (j + 0.5) * 0.25,
      v = f - floor(f),
      start = (floor(f) + 1) * stride + 1;
    for (let i = 0; i < pixels; i++) {
      const g = (i + 0.5) * 0.25,
        u = g - floor(g),
        k = start + floor(g);
      const a = (1 - u) * (1 - v),
        b = u * (1 - v),
        c = (1 - u) * v,
        d = u * v;
      const h = grid[k] * a + grid[k + 1] * b + grid[k + stride] * c + grid[k + stride + 1] * d;
      const idx = (i + j * pixels) * 4;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = (seed >>> 25) * 0.0625 - 4;
      const x = x0 + g * step,
        z = z0 + f * step;
      let wet =
        mappedCoast && coast(x, z) > 0.14
          ? sea
          : z < -1595 && mask & (z < -1856 ? 4 : 1)
            ? waterline(x, z)
            : 0;
      for (const pool of pools) {
        if (abs(x - pool.x) < pool.width / 2 && abs(z - pool.z) < pool.depth / 2) wet = pool.level;
      }
      if (h < wet && x < -739 && wet === 0) {
        // The same sampled depths as the diver sees, from the sandy shelf
        // through teal shallows to the dark blue of the glacial channels.
        const depth = -h;
        const surf = clamp(1 - depth / 3.5);
        const shoal = clamp(1 - depth / 44);
        const deep = clamp((depth - 30) / 192);
        const line = clamp(1 - abs(depth - round(depth / 50) * 50) / 3) * 5;
        data[idx] = 55 + 39 * shoal + 92 * surf - 24 * deep + line + grain;
        data[idx + 1] = 152 + 47 * shoal + 26 * surf - 54 * deep + line + grain;
        data[idx + 2] = 176 + 19 * shoal + 22 * surf - 32 * deep + line + grain;
      } else if (h < wet) {
        const deep = clamp((wet - h) * 0.085),
          foam = clamp(1 + (h - wet) * 1.9);
        data[idx] = 100 - 45 * deep + 96 * foam + grain;
        data[idx + 1] = 184 - 43 * deep + 45 * foam + grain;
        data[idx + 2] = 189 - 22 * deep + 30 * foam + grain;
      } else {
        const level = round(h / interval);
        const diff = abs(h - level * interval);
        const grade = (abs(grid[k + 1] - grid[k]) + abs(grid[k + stride] - grid[k])) * 0.15;
        const contour = clamp(1 - diff / clamp(grade, 0.08, interval * 0.26)) * (level % 5 ? 23 : 43);
        const sand = clamp(1 - h * 0.46);
        for (let ch = 0; ch < 3; ch++) {
          const m = k * 3 + ch;
          const color =
            bank[m] * a + bank[m + 3] * b + bank[m + 3 * stride] * c + bank[m + 3 * stride + 3] * d;
          data[idx + ch] = color + grain - contour + sand * (ch === 2 ? 32 : 15);
        }
      }
      data[idx + 3] = 255;
    }
  }
  return { pixels, data };
}

function shadeTile(x0, z0, side, height, cover, mask) {
  const { pixels, data } = reliefPixels(x0, z0, side, height, cover, mask);
  const tile = document.createElement('canvas');
  tile.width = tile.height = pixels;
  tile.getContext('2d').putImageData(new ImageData(data, pixels, pixels), 0, 0);
  return tile;
}

// Reuse geographic tiles while dragging. A new zoom level is only
// sampled on crossing a power of two. The bounded cache uses about 6 MB.
function relief(height, cover, seen) {
  const tiles = new Map();
  return (ctx, x0, z0, span, size) => {
    let mask = 0;
    // Offshore visits add captions only. Keep the terrain pigment mask within 32 bits.
    for (let i = waymarked; i < firstSeaSite; i++) if (seen.has(i)) mask |= 1 << (i - waymarked);
    const side = 160 * 2 ** round(Math.log2(span / localSpan));
    const px = (x) => round(((x - x0) * size) / span),
      pz = (z) => round(((z - z0) * size) / span);
    for (let x = floor(x0 / side) * side; x < x0 + span; x += side) {
      for (let z = floor(z0 / side) * side; z < z0 + span; z += side) {
        const key = mask + '/' + side + '/' + x + '/' + z;
        let tile = tiles.get(key);
        if (tile) tiles.delete(key);
        else {
          tile = shadeTile(x, z, side, height, cover, mask);
          if (tiles.size >= 52) tiles.delete(tiles.keys().next().value);
        }
        tiles.set(key, tile);
        ctx.drawImage(tile, px(x), pz(z), px(x + side) - px(x), pz(z + side) - pz(z));
      }
    }
  };
}

function trace(path) {
  const line = new Path2D();
  line.moveTo(...path[0]);
  for (let i = 1; i < path.length; i++) {
    const a = path[max(i - 2, 0)],
      b = path[i - 1],
      c = path[i],
      d = path[min(i + 1, path.length - 1)];
    line.bezierCurveTo(
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (d[0] - b[0]) / 6,
      c[1] - (d[1] - b[1]) / 6,
      ...c,
    );
  }
  return line;
}
function drawTrails(ctx, paths, falls, scale) {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [path, w, [x, z]] of falls) {
    ctx.fillStyle = ctx.strokeStyle = '#388b9c';
    ctx.lineWidth = w + 0.8 / scale;
    ctx.stroke(path);
    ctx.beginPath();
    ctx.ellipse(x, z, 1.5 * w, w, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth *= 0.54;
    ctx.strokeStyle = '#cef0eb';
    ctx.stroke(path);
  }
  for (const path of paths) {
    ctx.lineWidth = clamp(3.2 / scale, 1.6, 20);
    ctx.strokeStyle = '#764f2f88';
    ctx.stroke(path);
    ctx.lineWidth *= 0.56;
    ctx.strokeStyle = '#fff4c5';
    ctx.stroke(path);
  }
  if (scale < 0.35) return;
  ctx.fillStyle = '#ad5a39';
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#74442c';
  for (const [x, z, yaw, s] of huts) {
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(yaw);
    ctx.fillRect(-3 * s, -2 * s, 6 * s, 4 * s);
    ctx.strokeRect(-3 * s, -2 * s, 6 * s, 4 * s);
    ctx.restore();
  }
  const [x, z] = tower;
  ctx.fillStyle = '#b58755';
  ctx.fillRect(jetty.start, jetty.z - jetty.width / 2, jetty.end - jetty.start, jetty.width);
  ctx.beginPath();
  ctx.moveTo(jetty.end, jetty.z);
  ctx.lineTo(x, z + 6);
  ctx.setLineDash([2.4 / scale, 3.6 / scale]);
  ctx.strokeStyle = '#ecffffc7';
  ctx.lineWidth = 1.3 / scale;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#f5e6af';
  ctx.fillRect(x - 3.7, z - 3.7, 7.4, 7.4);
  ctx.fillStyle = '#694f44';
  ctx.fillRect(x - 2.3, z - 2.3, 4.6, 4.6);
}

function cartouche(ctx, width, span) {
  ctx.save();
  ctx.fillStyle = '#203c3d';
  ctx.font = 'bold 13px system-ui';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#fffbdc';
  ctx.shadowBlur = 3;
  ctx.fillText(t('N'), 24, 24);
  ctx.beginPath();
  ctx.moveTo(24, 29);
  ctx.lineTo(18, 50);
  ctx.lineTo(24, 45);
  ctx.lineTo(30, 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d0';
  ctx.beginPath();
  ctx.moveTo(24, 32);
  ctx.lineTo(24, 43);
  ctx.lineTo(28, 47);
  ctx.closePath();
  ctx.fill();
  const target = span * min(0.26, 106 / width);
  const exp = 10 ** floor(Math.log10(target));
  const length = (target >= 5 * exp ? 5 : target >= 2 * exp ? 2 : 1) * exp;
  const bar = (width * length) / span;
  ctx.fillStyle = ctx.strokeStyle = '#1b373d';
  ctx.font = 'bold 12px system-ui';
  ctx.fillText(
    length >= 1000
      ? t('{distance} km', { distance: length / 1000 })
      : t('{distance} m', { distance: length }),
    width - 18 - bar / 2,
    width - 25,
  );
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width - 18 - bar, width - 20);
  ctx.lineTo(width - 18 - bar, width - 15);
  ctx.lineTo(width - 18, width - 15);
  ctx.lineTo(width - 18, width - 20);
  ctx.stroke();
  ctx.restore();
}

function arrow(ctx, x, y, yaw, offscreen) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(yaw);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(8, 8);
  ctx.lineTo(0, 5);
  ctx.lineTo(-8, 8);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fffbe4';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#2d3934';
  ctx.lineWidth = 2.3;
  ctx.stroke();
  ctx.fillStyle = offscreen ? '#f16b2b' : '#ffac2b';
  ctx.fill();
  ctx.restore();
}

// The pole's foot stays at the stored coordinate whenever the map has
// room. A short leader preserves that coordinate when markers coincide.
const flagSize = 30;
function leader(ctx, x, y, a, b) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(a, b);
  ctx.strokeStyle = '#fff6d5';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#71452a';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function pennant(ctx, x, y, index, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = ctx.lineCap = 'round';
  if (active) {
    ctx.beginPath();
    ctx.arc(14, 14, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#172e32da';
    ctx.fill();
    ctx.strokeStyle = '#fff4af';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(4, 3);
  ctx.lineTo(27, 3);
  ctx.lineTo(23, 11);
  ctx.lineTo(27, 19);
  ctx.lineTo(4, 19);
  ctx.lineTo(4, 27);
  ctx.closePath();
  ctx.strokeStyle = '#62351d';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = active ? '#f64e13' : '#ae2821';
  ctx.fill();
  ctx.strokeStyle = active ? '#fff6ad' : '#ffce74';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4, 2, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe594';
  ctx.fill();
  ctx.fillStyle = '#fff9db';
  ctx.font = 'bold 11px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(index + 1), 13.5, 11.5);
  ctx.restore();
}

// Shops are local bearings, never new destinations. Match each footprint
// to the settlement that must already have been visited to see its sign.
const trades = houses.filter((h) => h.kind === 'shop' || h.kind === 'inn').map((house) => {
  const { x, z } = plot(house);
  const distance = sites.map(([, a, b]) => hypot(x - a, z - b));
  return { house, x, z, village: distance.indexOf(min(...distance)) };
});
function nearbyTrades(p, seen) {
  return trades.filter(({ x, z, village }) => seen.has(village) && hypot(x - p.x, z - p.z) <= 75);
}
function tradeSign(house, choose) {
  const button = document.createElement('button');
  const inn = house.kind === 'inn';
  button.className = inn ? 'trade inn' : 'trade';
  const icon = inn
    ? 'M3 5v15m18 0v-7q0-3-3-3h-6v5M3 15h18M6 9h3v3H6z'
    : 'M5 12v8h14v-8M3 9l2-5h14l2 5q-3 5-6 0-3 5-6 0-3 5-6 0ZM9 9l1-5m5 5-1-5m-4 16v-5h4v5';
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icon + '"/></svg>';
  button.onclick = () => choose(house);
  return button;
}

// Try preferred label positions first, then alternate sides. On very wide
// views, nearby sites share a small area. The full place list stays available.
const sides = ['below', 'above', 'right', 'left', 'nw', 'se', 'sw', 'ne'];
const northern = ['left', 'right', 'left', 'above', 'right'];
const preferred = ['below', 'left', 'right', 'above', 'below', 'left', 'right', 'right'];
function captions(ctx, buttons, X, Z, width, goal, player, chart, span, flags, pins, selected, signs) {
  const frame = chart.getBoundingClientRect();
  const obstacles = [];
  function box(x, y, w, h) {
    return { x, y, w, h };
  }
  for (const id of ['#mapTools', '#overview']) {
    const bounds = $(id).getBoundingClientRect();
    obstacles.push(
      box(bounds.x - frame.x - 4, bounds.y - frame.y - 4, bounds.width + 8, bounds.height + 8),
    );
  }
  obstacles.push(box(6, 5, 36, 51), box(width - min(width * 0.26, 106) - 28, width - 44, 137, 42));
  function open(a) {
    return (
      a.x > 1 &&
      a.y > 1 &&
      a.x + a.w < width - 1 &&
      a.y + a.h < width - 1 &&
      !obstacles.some((b) => a.x + a.w > b.x && b.x + b.w > a.x && a.y + a.h > b.y && b.y + b.h > a.y)
    );
  }
  // Search in concentric rings. Displace only markers that would cover
  // another marker or a control. Zooming in puts each back on its anchor.
  function nearby(bounds, limit) {
    if (open(bounds)) return bounds;
    for (let d = 8; d <= limit; d += 8) {
      for (let i = 0; i < 16; i++) {
        const a = ((i - 2) * Math.PI) / 8;
        const b = box(bounds.x + Math.cos(a) * d, bounds.y + Math.sin(a) * d, bounds.w, bounds.h);
        if (open(b)) return b;
      }
    }
  }
  const list = [];
  const radius = span > 3 * localSpan ? clamp(width * 0.011, 4.5, 6) : clamp(width * 0.018, 5, 8);
  // Draw a selected site first, then mountain landmarks before the valley.
  const order = buttons
    .flatMap((button, i) => (button ? [i] : []))
    .sort(
      (a, b) =>
        Number(b === goal) - Number(a === goal) ||
        Number(b >= waymarked) - Number(a >= waymarked) ||
        Number(b >= 8) - Number(a >= 8),
    );
  for (const i of order) {
    const [name, sx, sz] = sites[i];
    const x0 = X(sx),
      y0 = Z(sz),
      dot = buttons[i];
    dot.classList.toggle('active', goal === i);
    dot.setAttribute('aria-pressed', String(goal === i));
    const r = radius + 0.5;
    const inView = x0 >= 0 && y0 >= 0 && x0 <= width && y0 <= width;
    const reach = inView && (i >= waymarked || i === goal) ? 64 : 0;
    const bounds = nearby(box(x0 - r, y0 - r, r * 2, r * 2), reach);
    if (!bounds) {
      dot.hidden = true;
      continue;
    }
    const x = bounds.x + r,
      y = bounds.y + r,
      d = hypot(x - player.x, y - player.y);
    if (hypot(x - x0, y - y0) > 1) leader(ctx, x0, y0, x, y);
    dot.hidden = false;
    dot.style.setProperty('--radius', radius + 'px');
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    dot.classList.toggle('here', d < r + 5);
    const label = dot.firstElementChild;
    obstacles.push(bounds);
    list.push({ label, x, y, i, d, name });
  }
  obstacles.push(box(player.x - 14, player.y - 15, 28, 29));
  const important = ({ i }) => goal === i || i >= waymarked;
  const font = clamp(width * 0.025, 10, 13);
  ctx.font = 'bold ' + font + 'px system-ui';
  list.filter(important).forEach(caption);
  const visible = [];
  flags.forEach((flag, i) => {
    const x = X(pins[i].x),
      y = Z(pins[i].z);
    const origin = box(x - 4, y - 27, flagSize, flagSize);
    const inside = x >= 0 && x <= width && y >= 0 && y <= width;
    const at = inside && nearby(origin, 176);
    flag.hidden = !at;
    flag.setAttribute('aria-pressed', String(selected === i));
    if (!at) return;
    obstacles.push(at);
    flag.style.left = at.x + 'px';
    flag.style.top = at.y + 'px';
    if (at !== origin) leader(ctx, x, y, at.x + 4, at.y + 27);
    visible.push({ at, i });
  });
  for (const { at, i } of visible) pennant(ctx, at.x, at.y, i, selected === i);
  for (const [{ x, z }, sign] of signs) {
    const a = X(x), b = Z(z);
    const at = a >= 0 && b >= 0 && a <= width && b <= width && nearby(box(a - 16, b - 16, 32, 32), 40);
    sign.hidden = !at;
    if (!at) continue;
    obstacles.push(at);
    sign.style.left = at.x + 16 + 'px';
    sign.style.top = at.y + 16 + 'px';
    if (hypot(a - at.x - 16, b - at.y - 16) > 14) leader(ctx, a, b, at.x + 16, at.y + 16);
  }
  list.filter((item) => !important(item)).forEach(caption);
  function caption({ label, x, y, i, d, name }) {
    const w = Math.ceil(ctx.measureText(t(name)).width) + 5,
      h = Math.ceil(font * 1.28) + 2;
    const margin = d < 12 ? 14 : radius + 3;
    const first =
      i === 1 && (width * localSpan) / span < 422
        ? 'nw'
        : preferred[i] || northern[i - waymarked] || 'below';
    let placed;
    for (const side of [first, ...sides]) {
      const left =
        side === 'right'
          ? x + margin
          : side === 'left'
            ? x - margin - w
            : side.endsWith('e')
              ? x - radius
              : side.endsWith('w')
                ? x + radius - w
                : x - w / 2;
      const top =
        side === 'below' || side[0] === 's'
          ? y + margin
          : side === 'above' || side[0] === 'n'
            ? y - margin - h
            : y - h / 2;
      const bounds = box(left, top, w, h);
      if (!open(bounds)) continue;
      placed = bounds;
      break;
    }
    if (!placed && (goal === i || i >= waymarked)) {
      placed = nearby(box(x - w / 2, y - h / 2, w, h), 120);
      if (placed) leader(ctx, x, y, clamp(x, placed.x, placed.x + w), clamp(y, placed.y, placed.y + h));
    }
    if (placed) {
      obstacles.push(placed);
      label.style.left = placed.x - x + 'px';
      label.style.top = placed.y - y + 'px';
      label.style.width = w + 'px';
      label.style.height = h + 'px';
    }
    label.hidden = !placed;
  }
}

export function createAtlas(world, walker, seen, choose, choosePin, chooseTrade) {
  const { p, view } = walker;
  const atlas = $('#atlas'),
    chart = $('#chart'),
    canvas = chart.querySelector('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const picker = destinations(atlas, p, seen, (i, j) => {
    frameRoute(i, j);
    if (j >= 0) choosePin(j);
    else choose(i, true);
  });
  const terrain = relief(world.field.height, world.landscape?.shared?.cover?.value.image.data, seen);
  const falls = spillways.map((s) => {
    const points = Array.from({ length: 12 }, (_, i) => {
      const [r, a] = fallAt(s, i / 11);
      return [r * Math.sin(a), centerZ - r * Math.cos(a)];
    });
    return [trace(points), s.width, points[points.length - 1]];
  });
  const paths = trails.concat(approaches.filter((_, i) => i !== 3)).map(trace);
  // Add a destination only after the player gets there. Keeping undiscovered
  // sites out of the DOM also covers screen readers and the location list.
  const buttons = [],
    flags = [],
    signs = new Map();
  function syncSigns() {
    const local = span <= 180 ? nearbyTrades(p, seen) : [];
    for (const [shop, el] of signs) {
      if (local.includes(shop)) continue;
      el.remove();
      signs.delete(shop);
    }
    for (const shop of local) {
      if (!signs.has(shop)) {
        const el = tradeSign(shop.house, chooseTrade);
        chart.append(el);
        signs.set(shop, el);
      }
      const el = signs.get(shop);
      el.title = t(shop.house.title) + ' · ' + t(shop.house.kind === 'inn' ? 'Inn' : 'Village shop');
      el.setAttribute('aria-label', el.title);
      el.setAttribute('aria-pressed', String(shop.house === business));
    }
  }
  function syncFlags() {
    const count = p.pins?.length || 0;
    while (flags.length > count) flags.pop().remove();
    while (flags.length < count) {
      const i = flags.length;
      const el = document.createElement('div');
      el.dataset.pin = i;
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.style.cssText = `position:absolute;cursor:pointer;width:${flagSize}px;height:${flagSize}px;border-radius:6px`;
      el.onclick = () => choosePin(i);
      el.onkeydown = (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!e.repeat) choosePin(i);
      };
      flags.push(el);
      chart.append(el);
    }
    flags.forEach((flag, i) => {
      flag.title = t('Flag {number}', { number: i + 1 });
      flag.setAttribute('aria-label', flag.title);
    });
  }
  function sync() {
    sites.forEach(([name], i) => {
      if (!charted(i, seen)) {
        // A manual checkpoint can predate a later discovery.
        if (buttons[i]) {
          buttons[i].remove();
          delete buttons[i];
        }
        return;
      }
      if (buttons[i]) return;
      const el = document.createElement('button');
      el.dataset.label = name;
      el.append(document.createElement('span'));
      el.onclick = () => choose(i);
      chart.append(el);
      buttons[i] = el;
      locale = null;
    });
  }
  let cx = 0,
    cz = centerZ,
    span = localSpan,
    goal = -1,
    selected = -1,
    business = null,
    path = null,
    locale,
    frame = 0,
    overview = false;
  const bound = () => max(5600, hypot(p.x, p.z - centerZ) * 2.5, extent().span);
  function draw() {
    if (atlas.hidden) return;
    const hadFocus = atlas.contains(document.activeElement);
    const width = chart.clientWidth;
    if (!width) return;
    sync();
    syncSigns();
    if (locale !== language()) {
      locale = language();
      buttons.forEach((button, i) => {
        const name = t(sites[i][0]);
        button.title = name;
        button.firstElementChild.textContent = name;
        // Keep the accessible name even if there is no room for the caption.
        button.setAttribute('aria-label', name);
      });
    }
    $('#overview span').textContent = t(overview ? 'Local map' : 'Overview');
    $('#zoomIn').disabled = span <= 80;
    $('#zoomOut').disabled = span >= bound();
    const size = round(width * clamp(devicePixelRatio, 1.5, 2));
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const x0 = cx - span / 2,
      z0 = cz - span / 2,
      k = width / span;
    const X = (x) => (x - x0) * k,
      Z = (z) => (z - z0) * k;
    terrain(ctx, x0, z0, span, size);
    ctx.save();
    ctx.scale(size / width, size / width);
    ctx.save();
    ctx.scale(k, k);
    ctx.translate(-x0, -z0);
    drawTrails(ctx, paths, falls, k);
    ctx.restore();
    const pin = p.pins?.[selected];
    if (goal >= 0 || pin) {
      ctx.beginPath();
      ctx.moveTo(X(p.x), Z(p.z));
      for (const link of path || []) ctx.lineTo(X(link.x), Z(link.z));
      if (pin) ctx.lineTo(X(pin.x), Z(pin.z));
      else ctx.lineTo(X(sites[goal][1]), Z(sites[goal][2]));
      ctx.strokeStyle = '#5b452aaa';
      ctx.lineWidth = 3.6;
      ctx.stroke();
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#ffdf81';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
    const dx = X(p.x) - width / 2,
      dy = Z(p.z) - width / 2;
    const edge = max(abs(dx), abs(dy)),
      ratio = edge > width / 2 - 17 ? (width / 2 - 17) / edge : 1;
    const player = { x: width / 2 + dx * ratio, y: width / 2 + dy * ratio };
    // At an edge or under a map control, show a pointer toward the
    // player's true position. Never shift a heading arrow on the map.
    const tool = $('#mapTools'),
      corner = $('#overview');
    if (player.x > tool.offsetLeft - 14 && player.y < tool.offsetTop + tool.offsetHeight + 14)
      player.x = tool.offsetLeft - 14;
    if (player.x < corner.offsetLeft + corner.offsetWidth + 14 && player.y > corner.offsetTop - 14)
      player.y = corner.offsetTop - 14;
    const clipped = ratio < 1 || player.x !== width / 2 + dx || player.y !== width / 2 + dy;
    const yaw = clipped ? Math.atan2(X(p.x) - player.x, player.y - Z(p.z)) : view.yaw;
    captions(ctx, buttons, X, Z, width, goal, player, chart, span, flags, p.pins, selected, signs);
    cartouche(ctx, width, span);
    arrow(ctx, player.x, player.y, yaw, clipped);
    ctx.restore();
    // Panning can move the focused marker offscreen. Keep the next
    // keyboard gesture inside the open dialog in that case.
    if (hadFocus && !atlas.contains(document.activeElement)) $('#recenter').focus({ preventScroll: true });
  }
  function queue() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
  }
  function home() {
    const inside =
      max(abs(p.x), abs(p.z - centerZ)) <= localSpan * clamp(0.5 - 68 / chart.clientWidth, 0.23, 0.38);
    cx = inside ? 0 : p.x;
    cz = inside ? centerZ : p.z;
    span = localSpan;
    overview = false;
  }
  function extent() {
    let x1 = p.x,
      x2 = p.x,
      z1 = p.z,
      z2 = p.z;
    for (const [i, [, x, z]] of sites.entries()) {
      if (!charted(i, seen)) continue;
      x1 = min(x1, x);
      x2 = max(x2, x);
      z1 = min(z1, z);
      z2 = max(z2, z);
    }
    for (const { x, z } of p.pins || []) {
      x1 = min(x1, x);
      x2 = max(x2, x);
      z1 = min(z1, z);
      z2 = max(z2, z);
    }
    // Reserve the lower corners for the scale and the overview toggle.
    const inset = clamp(55 / chart.clientWidth, 0.16, 0.24);
    return { cx: (x1 + x2) / 2, cz: (z1 + z2) / 2, span: max(x2 - x1, z2 - z1) / (1 - inset * 2) };
  }
  function fit() {
    ({ cx, cz, span } = extent());
    overview = true;
  }
  function zoom(factor, x = 0.5, y = 0.5) {
    // The valley view starts on the lake. The first press of + in a town
    // should enlarge the street underfoot. Preserve manual pan and pinch.
    if (factor < 1 && x === 0.5 && y === 0.5 && span === localSpan &&
        cx === 0 && cz === centerZ && nearbyTrades(p, seen).length) {
      cx = p.x;
      cz = p.z;
    }
    const next = clamp(span * factor, 80, bound());
    cx += (x - 0.5) * (span - next);
    cz += (y - 0.5) * (span - next);
    span = next;
    overview = false;
    queue();
  }
  function select(i, pinIndex = -1, shop = null) {
    if (i !== -1 && !charted(i, seen)) return;
    sync();
    syncFlags();
    goal = i;
    business = shop;
    selected = i < 0 && p.pins?.[pinIndex] ? pinIndex : -1;
    picker.update(goal, selected);
    if (overview) fit();
    else if (selected >= 0) {
      // A flag can be planted at the player's feet after panning away.
      // Show that new marker without moving an already visible selection.
      const { x, z } = p.pins[selected];
      if (max(abs(x - cx), abs(z - cz)) > span / 2) frameRoute(-1, selected);
    }
    buttons.forEach((button, j) => button.classList.toggle('visited', seen.has(j)));
    path = i >= 0 && p.metHorse && !p.onLake ? walker.previewRide(i) : null;
    // Don't outline an undiscovered bank or crossing when routing home.
    if (
      path &&
      path.some((q) => (q.z < -1550 && !seen.has(waymarked)) || (q.z < -1870 && !seen.has(waymarked + 2)))
    )
      path = null;
    draw();
  }
  function frameRoute(i, pinIndex = -1) {
    const pin = p.pins?.[pinIndex];
    const x = i >= 0 ? sites[i][1] : pin.x,
      z = i >= 0 ? sites[i][2] : pin.z;
    const wide = max(abs(x - p.x), abs(z - p.z));
    if (
      wide > localSpan * 0.62 ||
      max(abs(x - cx), abs(z - cz), abs(p.x - cx), abs(p.z - cz)) > span * 0.4 ||
      span > localSpan
    ) {
      cx = (x + p.x) * 0.5;
      cz = (z + p.z) * 0.5;
      span = max(localSpan, wide * clamp(1 / (1 - 136 / chart.clientWidth), 1.75, 2.35));
      overview = false;
    }
  }

  $('#overview').onclick = () => {
    if (overview) home();
    else fit();
    draw();
  };
  $('#recenter').onclick = () => {
    cx = p.x;
    cz = p.z;
    overview = false;
    draw();
  };
  $('#zoomIn').onclick = () => zoom(0.5);
  $('#zoomOut').onclick = () => zoom(2);
  chart.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const r = chart.getBoundingClientRect();
      zoom(
        Math.exp(clamp(e.deltaY * (e.deltaMode ? 0.12 : 0.0024), -0.5, 0.5)),
        (e.clientX - r.x) / r.width,
        (e.clientY - r.y) / r.height,
      );
    },
    { passive: false },
  );
  atlas.addEventListener('keydown', (e) => {
    if (e.target === $('#places') || e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case '-':
        zoom(2);
        break;
      case '=':
      case '+':
        zoom(0.5);
        break;
      case 'Home':
        cx = p.x;
        cz = p.z;
        break;
      case 'ArrowUp':
        cz -= span * 0.16;
        break;
      case 'ArrowDown':
        cz += span * 0.16;
        break;
      case 'ArrowLeft':
        cx -= span * 0.16;
        break;
      case 'ArrowRight':
        cx += span * 0.16;
        break;
      default:
        return;
    }
    e.preventDefault();
    overview = false;
    queue();
  });
  // Preserve ordinary clicks on the labels, but suppress the synthetic click
  // at the end of a drag or pinch over a destination.
  const pointers = new Map();
  let moved = false,
    anchor;
  function positions() {
    const [a, b = a] = pointers.values();
    const r = chart.getBoundingClientRect();
    return {
      x: ((a.x + b.x) / 2 - r.x) / r.width - 0.5,
      y: ((a.y + b.y) / 2 - r.y) / r.height - 0.5,
      separation: hypot(a.x - b.x, a.y - b.y),
      left: cx,
      top: cz,
      size: span,
    };
  }
  chart.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!pointers.size) moved = false;
    pointers.set(e.pointerId, e);
    e.target.setPointerCapture(e.pointerId);
    anchor = positions();
  };
  chart.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, e);
    const loc = positions();
    if (!moved && pointers.size === 1 && hypot(loc.x - anchor.x, loc.y - anchor.y) * chart.clientWidth < 5)
      return;
    moved = true;
    if (anchor.separation > 6 && loc.separation > 6)
      span = clamp((anchor.size * anchor.separation) / loc.separation, 80, bound());
    cx = anchor.left + anchor.x * anchor.size - loc.x * span;
    cz = anchor.top + anchor.y * anchor.size - loc.y * span;
    overview = false;
    queue();
  };
  chart.onpointerup =
    chart.onpointercancel =
    chart.onlostpointercapture =
      (e) => {
        if (!pointers.delete(e.pointerId)) return;
        if (pointers.size) anchor = positions();
      };
  chart.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) e.stopPropagation();
    },
    true,
  );
  new ResizeObserver(() => {
    if (overview && chart.clientWidth) fit();
    queue();
  }).observe(chart);
  return {
    select,
    open(i, pinIndex = -1, shop = null) {
      picker.reset();
      home();
      if (i >= 0 || p.pins?.[pinIndex]) frameRoute(i, pinIndex);
      select(i, pinIndex, shop);
    },
  };
}
