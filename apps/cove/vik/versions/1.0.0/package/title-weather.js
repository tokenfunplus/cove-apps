import morning from './title-art.js';
import twilight from './title-dusk.js';
import midnight from './title-night.js';
import grey from './title-overcast.js';
import { firstMorning, weatherAt } from './climate.js';

import { randomStream } from './valley.js';
const { sin, cos, PI } = Math;
const random = randomStream(371);
const particles = Array.from({ length: 840 }, () => ({ x: random(), y: random(), z: random() }));

// A snapshot of the restored almanac, never a second running game clock.
// Outdoors the sky is still wet even when the saved player is under cover.
export function titleWeather(climate) {
  const c = weatherAt(climate?.minutes ?? firstMorning, climate?.cold ?? 0);
  const night = c.night >= 0.66;
  const twilightHour = !night && (c.dawn > 0.06 || c.dusk > 0.06 || c.night > 0.08);
  const cloudy = c.cloud > 0.56 || c.precip > 0.015;
  const nocturne = night || c.dusk > 0.45;
  const picture = night ? midnight : cloudy ? grey : twilightHour ? twilight : morning;
  return {
    ...c,
    picture,
    night,
    cloudy,
    twilightHour,
    nocturne,
    nightShade: c.night,
    skyArt: cloudy ? grey : picture,
    lamps: night || (twilightHour && !cloudy),
    score: nocturne ? './nightfall.mp3' : './first-light.mp3',
  };
}

// On cloudy nights obscure the painted stars without covering the lit valley.
export function nightClouds(art) {
  const layer = document.createElement('canvas');
  layer.width = 1672;
  layer.height = 440;
  const brush = layer.getContext('2d');
  brush.drawImage(art, 0, 0, 1672, 941);
  brush.fillStyle = 'rgba(2,18,48,.84)';
  brush.fillRect(0, 0, 1672, 440);
  const edge = brush.createLinearGradient(0, 0, 0, 430);
  edge.addColorStop(0, '#fff');
  edge.addColorStop(0.5, '#fff');
  edge.addColorStop(1, 'transparent');
  brush.globalCompositeOperation = 'destination-in';
  brush.fillStyle = edge;
  brush.fillRect(0, 0, 1672, 440);
  return layer;
}

function glow(ctx, x, y, r, alpha) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, '#fff0a3');
  light.addColorStop(0.21, '#ffbc52');
  light.addColorStop(1, '#ff7d2a00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function lights(ctx, t, night) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, r] of [
    [652, 551, 9],
    [696, 549, 19],
    [714, 553, 25],
    [814, 563, 16],
    [1111, 561, 21],
  ]) {
    glow(ctx, x, y, r, 0.31 + 0.045 * sin(t * 2.5 + x) + 0.03 * cos(4 * t + y));
  }
  if (night) {
    for (const [x, y] of [
      [758, 625],
      [864, 506],
      [996, 620],
      [1398, 517],
      [1483, 536],
      [1549, 549],
    ]) {
      glow(ctx, x, y, 7, 0.44 + 0.18 * sin(x + t * 1.83));
    }
  }
  // Split the bell tower reflection into small, independently drifting ripples.
  ctx.fillStyle = '#ffb541';
  for (let i = 0; i < 23; i++) {
    const v = i / 23,
      phase = 3.7 * i + t * 2;
    ctx.globalAlpha = (1 - v) * (0.41 + 0.33 * sin(phase));
    ctx.fillRect(1109 + sin(phase * 0.8) * 9 * v, 582 + v * 61 + cos(phase), 5 + sin(phase) * 4, 1.35);
  }
  ctx.restore();
}

function stars(ctx, t, skyline) {
  ctx.save();
  ctx.clip(skyline);
  for (let i = 1; i <= 145; i++) {
    const x = particles[i].x * 1630,
      y = particles[i].y * 226;
    const a = 0.5 + 0.5 * sin(i * 29.27 + t * (0.73 + (i % 7) * 0.15));
    ctx.globalAlpha = 0.23 + 0.75 * a;
    ctx.fillStyle = i % 4 ? '#c7e6ff' : '#ffe4ae';
    const r = 0.8 + 0.8 * a;
    ctx.fillRect(x, y, r, r);
    if (i % 9 === 0) {
      ctx.globalAlpha = a ** 3 * 0.68;
      ctx.fillRect(x - 2, y, 6, 0.85);
      ctx.fillRect(x + 0.5, y - 3, 0.85, 7);
    }
  }
  ctx.restore();
}

function showers(ctx, t, c) {
  ctx.save();
  if (c.rain > 0.005) {
    ctx.strokeStyle = '#d9efff';
    for (let layer = 0; layer < 3; layer++) {
      const speed = 490 + layer * 194,
        slant = 0.105 + 0.31 * c.wind;
      const len = 10 + layer * 8;
      ctx.globalAlpha = 0.19 + layer * 0.075;
      ctx.lineWidth = 0.94 + layer * 0.18;
      ctx.beginPath();
      for (let i = 0; i < 280 * c.rain; i++) {
        const drop = particles[i + 280 * layer];
        const offset = t * speed * (0.84 + drop.z * 0.28);
        const y = ((drop.y * 1010 + offset) % 1010) - 35;
        const x = ((drop.x * 1750 + slant * offset) % 1750) - 40;
        ctx.moveTo(x, y);
        ctx.lineTo(x + len * slant, y + len);
      }
      ctx.stroke();
    }
  }
  if (c.snow > 0.005) {
    ctx.fillStyle = '#edfcff';
    for (let i = 0; i < 520 * c.snow; i++) {
      const d = particles[i].z;
      const y = ((particles[i].y * 995 + t * (43 + 85 * d)) % 995) - 27;
      const x =
        ((particles[i].x * 1740 + t * (45 + 110 * d) * c.wind) % 1740) + 16 * sin(i * 0.34 + t * 0.98) - 34;
      ctx.globalAlpha = 0.44 + 0.41 * d;
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + 2.1 * d * d, 0, PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Paint only the animated foreground in moonlight. The panorama behind it
// already has the appropriate lighting and shadows.
export function weatherLight(ctx, t, c, skyline, still) {
  ctx.save();
  if (c.night || c.cloudy || c.twilightHour) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = c.night ? 'rgba(6,27,78,.50)' : c.cloudy ? 'rgba(25,61,90,.26)' : 'rgba(240,105,64,.17)';
    ctx.fillRect(0, 303, 1672, 638);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (c.night && !c.cloudy) stars(ctx, t, skyline);
  if (c.cloudy) {
    ctx.fillStyle = c.snow > 0.1 ? '#cfe3eb' : c.night ? '#08142d' : '#0e2243';
    ctx.globalAlpha = c.snow > 0.1 ? 0.12 : c.night ? 0.18 : 0.045 + 0.19 * c.storm + 0.23 * c.nightShade;
    ctx.fillRect(0, 0, 1672, 941);
    ctx.globalAlpha = 1;
  } else if (c.twilightHour) {
    ctx.fillStyle = c.dawn > c.dusk ? '#bedffe' : '#411e58';
    ctx.globalAlpha = c.dawn > c.dusk ? 0.13 : 0.09;
    ctx.fillRect(0, 0, 1672, 941);
    ctx.globalAlpha = 1;
  }
  if (c.lamps) lights(ctx, t, c.night);
  if (c.precip > 0.005) showers(ctx, t, c);
  if (c.storm > 0.2 && !still) {
    // Distant light behind the cloud, with a long quiet interval.
    const phase = ((t + 5) % 17) - 9;
    const flash = 0.36 * c.storm * Math.exp(-phase * phase * 8);
    if (flash > 0.002) {
      const light = ctx.createRadialGradient(1120, 110, 0, 1120, 110, 680);
      light.addColorStop(0, '#e0eaff');
      light.addColorStop(1, '#bbd6ff00');
      ctx.fillStyle = light;
      ctx.globalAlpha = flash;
      ctx.fillRect(390, 0, 1282, 800);
    }
  }
  ctx.restore();
}
