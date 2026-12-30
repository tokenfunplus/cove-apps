import { light, shower, stream } from './spell-light.js';
// Timings in seconds follow the individual blows in ultimates.js.
const { sin, cos, PI } = Math;
const tau = PI * 2,
  white = '#fffce5',
  ice = '#8ffaff',
  blue = '#278aff',
  gold = '#ffac28';

function lances({ c, r, tilt, physical }, { glow, star, sat, out, fade }, time) {
  for (const [wave, delay] of [1.2, 2.1].entries()) {
    const dt = time - delay;
    const a = out((dt + 0.79) * 2.1) * fade(dt, 0.09, 0.79);
    if (a <= 0) continue;
    for (let i = 0; i < 8; i++) {
      const b = (tau * (i + wave * 0.5)) / 8;
      const x = cos(b) * r * 0.84,
        y = sin(b) * r * tilt * 0.84;
      const dx = (wave ? -1 : 1) * 2.7 + x * 0.31;
      const h = 7.26 + sin(7 * i);
      const fall = sat((dt + 0.51) / 0.51) ** 2;
      const u = x + dx * (1 - fall),
        v = y - h * (1 - fall);
      const flash = dt >= 0 ? fade(dt, 0.02, 0.51) : 0;
      glow(c, x, y, 1.32, 0.48, gold, a * (0.44 + flash));
      stream(c, u + dx, v - h, u, v, 0.03, 0.21, gold, a, time);
      light(
        c,
        'pillar',
        u + 0.41 * dx,
        v - h * 0.36,
        1.69,
        h,
        a * (physical ? 0.19 : 0.77),
        Math.atan2(dx, h),
      );
      star(c, u, v, 0.38 + 0.36 * flash, gold, a);
      if (flash) shower(c, x, y, 1.89, dt, gold, flash, 13, 1.68);
    }
  }
}

function cyclone({ c, r, tilt, physical }, { noise, out, fade, taper, star, glow, polygon }, time) {
  const a = out(time * 2) * fade(time, 2.4, 3.2);
  const burst = out(time - 2.4);
  glow(c, 0, -2, r, r, blue, a * 0.58);
  light(c, 'squall', 0, -3.2, 1.96 * r + burst, 9.24, a * 0.82, 0.12 * sin(time * 3.1));
  for (let j = 0; j < 3; j++) {
    // Helical ribbons flare outward above the frozen footprint.
    for (let i = 0; i < 15; i++) {
      const h = i / 15,
        angle = h * 5 + time * 5 + (j * PI) / 2;
      const d = r * (0.31 + 0.62 * h + 0.45 * burst),
        y = -7.3 * h;
      const x = cos(angle) * d,
        z = sin(angle) * d * tilt * 0.55 + y;
      const end = angle + 0.72;
      taper(
        c,
        x,
        z,
        cos(end) * (d + 0.5),
        sin(end) * (d + 0.5) * tilt * 0.55 + y - 1,
        0.24,
        0.24,
        blue,
        a * 0.75,
      );
      taper(c, x, z, cos(end) * (d + 0.5), sin(end) * (d + 0.5) * tilt * 0.55 + y - 1, 0.24, 0.068, ice, a);
    }
  }
  for (let i = 0; i < (physical ? 24 : 53); i++) {
    const h = (noise(12 * i) + time * (0.38 + noise(i) * 0.82)) % 1;
    const d = r * (0.37 + 0.56 * noise(i + 29));
    const angle = i * 2.4 + time * 2;
    const x = cos(angle) * d,
      y = sin(angle) * d * tilt - 8 * (1 - h);
    const alpha = a * out(h * 5) * fade(h, 0.83);
    if (physical || i % 3) {
      star(c, x, y, 0.16, ice, alpha);
      continue;
    }
    c.save();
    c.translate(x, y);
    c.rotate(0.55 * cos(angle));
    glow(c, 0, -0.54, 0.5, 1.55, blue, alpha);
    polygon(c, ice, alpha, [0, 0.5, -0.18, -0.62, 0, -1.25, 0.18, -0.62]);
    polygon(c, white, alpha, [0, 0.5, -0.18, -0.62, 0, -1.25]);
    c.restore();
  }
}

function summit({ c, r, tilt, physical }, { out, sat, fade, star }, time) {
  // Shards climb the ridge on the far side, then the crest fractures
  // inward at 2.4 s. The foreground is mist, never an opaque wall.
  const a = out(time * 2) * fade(time, 2.34, 2.89);
  const collapse = sat((time - 2.08) / 0.34) ** 2;
  for (let i = -2; i <= 2; i++) {
    const factor = 1 - 0.23 * Math.abs(i);
    const h =
      (6.31 + 0.78 * sin(i * 8.46)) *
      out(time * 1.26 - Math.abs(i) * 0.13) *
      factor *
      (1 - 0.85 * collapse);
    const x = i * r * 0.43 * (1 - 0.77 * collapse);
    const y = -(1 - 0.08 * i * i) * r * tilt * 0.51;
    light(c, 'spires', x, y - h * 0.34, 3.15, h, a * (physical ? 0.23 : 0.77), 0.22 * i);
    star(c, x, y - h * 0.73, 0.29 + 0.17 * sin(i + time * 8), ice, a);
  }
  light(c, 'shatter', 0, -0.56, r * 2, r * 1.46, collapse * a, time * 0.32);
  shower(c, 0, -0.77, r, time * 0.54, ice, a, 52, 1.4);
}

export function skyUlt(p, tools) {
  const { c, t, r, effect, ground, tilt } = p;
  const { out, fade, noise, star, polygon, glow } = tools;
  const time = t * 3.6;
  if (ground) return;
  c.save();
  if (effect === 'skyspikes') {
    lances(p, tools, time);
  } else {
    if (effect === 'polarstorm') cyclone(p, tools, time);
    else summit(p, tools, time);
    const dt = time - 2.4;
    if (dt >= 0) {
      const a = fade(dt, 0.48, 1.2);
      glow(c, 0, -1, r * 1.45, r * 0.73, ice, fade(dt, 0.03, 0.63));
      if (!p.physical)
        for (let i = 0; i < 36; i++) {
          const angle = i * 2.4,
            d = r * (0.44 + noise(i) * 0.83) * out(dt);
          const x = cos(angle) * d,
            y = sin(angle) * d * tilt - (0.4 + noise(i + 17)) * 14 * dt * (1 - dt);
          const sz = 0.12 + 0.32 * noise(i + 111);
          c.save();
          c.translate(x, y);
          c.rotate(i + dt * 6);
          c.scale(sz, sz);
          polygon(c, ice, a, [-1, -1, 1, 0, 0, 2]);
          polygon(c, blue, a, [-1, -1, 0, 0, 0, 2]);
          c.restore();
          if (i % 3 === 1) star(c, x, y, 0.4, ice, a);
        }
    }
  }
  c.restore();
}
