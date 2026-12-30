import { hasBody, sweepPose } from './spell-bodies.js';
import { light, residue, rim as ring, shower, stain, stream } from './spell-light.js';
import { awakeningFX } from './awakening-fx.js';
import { skyUlt } from './sky-ults.js';
import { natureUlt } from './nature-ults.js';
import { dreadUlt } from './dread-ults.js';
import { bloodDuration, impacts } from './ultimates.js';
import { wildFX } from './wild-fx.js';
import { martialFX } from './martial-fx.js';
import { nightcraft } from './nightcraft.js';
import { primalFX } from './primal-fx.js';
import { flightFX } from './flight-fx.js';
import { voidFX } from './void-fx.js';
import { radianceFX } from './radiance-fx.js';
import { tempestFX } from './tempest-fx.js';
// Audio families still share timings. Visuals use each skill's own geometry.
const techniques = new Map();
for (const [draw, keys] of [
  [martialFX, 'pike wall banner bash twinaxe fury stomp leap blink'],
  [nightcraft, 'fang mist coil rupture mandible web brood silk skull leech raise curse'],
  [primalFX, 'roots bark saplings bloom stormfang wolfshape totem howl paw snowguard roar stampede'],
  [flightFX, 'fork gust talon twister breath scales swoop hailstone'],
])
  for (const key of keys.split(' ')) techniques.set(key, draw);

// Durations start at contact. The attack wind-up and any projectile precede this clock.
const spells = {
  judgment: [3.6, '#ffca43'],
  wildhunt: [3.6, '#5cff9b'],
  singularity: [3.6, '#b248ff'],
  icepalace: [3.6, '#90faff'],
  thunderlord: [3.6, '#5cabff'],
  cataclysm: [3.6, '#ff5f19'],
  apotheosis: [3.6, '#ffe676'],
  starfall: [3.6, '#ff5725'],
  maelstrom: [3.6, '#6befef'],
  bloodmoon: [bloodDuration, '#fe2774'],
  slam: [1.06, '#ffbc3d'],
  heal: [1.38, '#ffed85'],
  shield: [1.95, '#ffce59'],
  quake: [1.62, '#ff7a28'],
  volley: [1.14, '#96ff46'],
  haste: [1.38, '#6cfad5'],
  spring: [1.62, '#54f8af'],
  rain: [1.68, '#56dfff'],
  fire: [1.18, '#e44dff'],
  drain: [1.33, '#fc417b'],
  trap: [1.95, '#ae7bff'],
  nova: [1.64, '#b745ff'],
  frost: [1.16, '#7de4ff'],
  blizzard: [1.85, '#b5f8ff'],
  aegis: [1.51, '#69c1ff'],
  glacier: [1.86, '#4ed5ff'],
  spark: [1.04, '#698fff'],
  surge: [1.24, '#87ccff'],
  snare: [1.68, '#6277ff'],
  tempest: [1.79, '#658fff'],
  flame: [1.04, '#ff872e'],
  forge: [1.42, '#ffc44c'],
  embers: [1.27, '#ff5f1f'],
  inferno: [1.91, '#ff380d'],
  sunray: [1.05, '#ffd758'],
  halo: [1.51, '#fff39b'],
  brand: [1.9, '#ffb32b'],
  seraph: [2.14, '#ffdf65'],
  magma: [1.32, '#ff7411'],
  bloodpact: [1.65, '#ff2347'],
  fissure: [1.8, '#ff4918'],
  caldera: [2.75, '#ff5811'],
  cleave: [1.12, '#87efff'],
  rime: [1.66, '#b5ffff'],
  harpoon: [1.08, '#43b5ff'],
  avalanche: [2.16, '#7af5ff'],
  blink: [0.89, '#d075ff'],
  veil: [1.68, '#a568ff'],
  siphon: [1.3, '#ff54f1'],
  eclipse: [1.86, '#bf44ff'],
};
export const spellDuration = (effect) =>
  effect === 'deathweb' ? 3.6 : (spells[wildFX[effect]?.[0] ?? effect]?.[0] ?? 1);
export const spellColor = (effect) => wildFX[effect]?.[1] ?? spells[effect]?.[1] ?? '#ffe5b5';

const { cos, sin, PI, sqrt } = Math;
const tau = 2 * PI;
const golden = 2.3999632;
const white = '#fffce1';
const sat = (x) => Math.max(0, Math.min(1, x));
const out = (t) => 1 - (1 - sat(t)) ** 3;
const fade = (t, begin, end = 1) => 1 - sat((t - begin) / (end - begin));
const noise = (i) => {
  const n = sin(i * 91.7 + 18.24) * 35477.31;
  return n - Math.floor(n);
};

// Ground paths use world x,z. Air paths use screen-facing world units, with
// their bases projected through the same camera as the ground and units.
export function drawSpell(ctx, f, t, px, screen, pass) {
  const base = wildFX[f.effect]?.[0] ?? f.effect;
  if (t < 0 || t >= 1 || !Object.hasOwn(spells, base)) return;
  const origin = screen(f);
  const ground = pass === 'ground';
  const tilt =
    (screen({ x: f.x, z: f.z + 1 }).y - origin.y) / px || (ground ? 1 : Math.sin((42 * PI) / 180));
  const targets = (f.targets || []).slice(0, 10).map((p) => [p.x - f.x, p.z - f.z]);
  const params = {
    c: ctx,
    physical: hasBody(f),
    t,
    r: f.radius,
    tilt,
    ground,
    targets,
    source: f.from ? [f.from.x - f.x, (f.from.z - f.z) * tilt - 1.25] : [0, -1.25],
    effect: base,
    color: spellColor(f.effect),
  };
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.translate(origin.x, origin.y);
  ctx.scale(px, ground ? px * tilt : px);
  const tools = { glow, polygon, stroke, taper, star, bolt, diadem, noise, sat, out, fade };
  const technique = techniques.get(f.effect);
  residue(params, f.effect);
  if (technique) {
    params.effect = f.effect;
    technique(params, f.effect, tools);
    ctx.restore();
    return;
  }
  if (f.effect === 'caldera' || f.effect === 'shield') {
    awakeningFX(params, tools);
    ctx.restore();
    return;
  }
  const finale = finales[f.effect];
  if (finale) {
    params.effect = f.effect;
    if (ground) spellSeal(params);
    else sparks(params);
    finale(params, tools);
    ctx.restore();
    return;
  }
  switch (base) {
    case 'judgment':
    case 'wildhunt':
    case 'apotheosis':
      radianceFX(params, tools);
      break;
    case 'singularity':
    case 'bloodmoon':
    case 'icepalace':
      voidFX(params, tools);
      break;
    case 'thunderlord':
    case 'cataclysm':
    case 'maelstrom':
    case 'starfall':
      tempestFX(params, tools);
      break;
    case 'slam':
    case 'quake':
      fracture(params);
      break;
    case 'heal':
    case 'shield':
      sunlight(params);
      break;
    case 'volley':
    case 'rain':
      arrows(params);
      break;
    case 'haste':
    case 'spring':
      breeze(params);
      break;
    case 'fire':
      nightfire(params);
      break;
    case 'drain':
      siphon(params);
      break;
    case 'trap':
      prison(params);
      break;
    case 'nova':
      eclipse(params);
      break;
    case 'frost':
    case 'blizzard':
    case 'aegis':
    case 'glacier':
      winter(params);
      break;
    case 'spark':
    case 'surge':
    case 'snare':
    case 'tempest':
      thunder(params);
      break;
    case 'flame':
    case 'forge':
    case 'embers':
    case 'inferno':
      furnace(params);
      break;
    case 'sunray':
    case 'halo':
    case 'brand':
    case 'seraph':
      radiance(params);
      break;
    case 'magma':
    case 'bloodpact':
    case 'fissure':
    case 'caldera':
      eruption(params);
      break;
    case 'cleave':
    case 'rime':
    case 'harpoon':
    case 'avalanche':
      icebound(params);
      break;
    case 'veil':
    case 'siphon':
    case 'eclipse':
      shadows(params);
      break;
  }
  if (!ground && !params.physical) aftershock(params);
  ctx.restore();
}

function polygon(c, color, alpha, xy) {
  c.fillStyle = color;
  c.globalAlpha = sat(alpha * 0.73);
  c.beginPath();
  c.moveTo(xy[0], xy[1]);
  for (let j = 2; j < xy.length; j += 2) c.lineTo(xy[j], xy[j + 1]);
  c.closePath();
  c.fill();
}

function stroke(c, color, alpha, width) {
  c.globalAlpha = sat(alpha * (width > 0.19 ? 0.47 : 0.67));
  c.strokeStyle = color;
  c.lineWidth = width * (width > 0.26 ? 0.62 : 0.71);
  c.stroke();
}

function glow(c, x, y, rx, ry, color, alpha) {
  if (alpha < 0.01 || rx < 0.01 || ry < 0.01) return;
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(0.24, color + '7c');
  g.addColorStop(0.53, color + '33');
  g.addColorStop(1, color + '00');
  c.fillStyle = g;
  c.globalAlpha = sat(alpha * (rx > 3 || ry > 3 ? 0.39 : 0.73));
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// A taper has a bright edge on one side and a bowed, fading skirt on the other.
function taper(c, x, y, tx, ty, bend, width, color, alpha) {
  if (alpha < 0.01 || width <= 0) return;
  const dx = tx - x,
    dy = ty - y,
    d = Math.hypot(dx, dy);
  if (d < 0.01) return;
  const u = -dy / d,
    v = dx / d;
  const mx = (x + tx) * 0.5 + u * bend,
    my = (y + ty) * 0.5 + v * bend;
  c.globalAlpha = sat(alpha * (width > 0.26 ? 0.49 : 0.69));
  if (d > 2.2 && width > 0.16 && color.length === 7) {
    const g = c.createLinearGradient(x, y, tx, ty);
    g.addColorStop(0, color + '20');
    g.addColorStop(0.58, color);
    g.addColorStop(1, color + '86');
    c.fillStyle = g;
  } else c.fillStyle = color;
  width *= width > 0.25 ? 0.69 : 0.8;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(mx + u * width, my + v * width, tx, ty);
  c.quadraticCurveTo(mx - u * width, my - v * width, x, y);
  c.fill();
}

function star(c, x, y, s, color, alpha) {
  if (alpha < 0.01 || s <= 0) return;
  const radius = Math.min(1.17, s * 0.78);
  glow(c, x, y, radius * 2.68, radius * 2.1, color, alpha * 0.72);
  glow(c, x, y, radius * 0.68, radius * 0.62, white, alpha);
  if (radius > 0.64) glow(c, x, y, radius * 1.84, radius * 0.17, color, alpha * 0.44);
}

// Lit facets stay visible against either soil or grass as the fragments turn.
function stone(c, x, y, sz, angle, alpha, light) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sz, sz);
  polygon(c, '#352335', alpha, [-1, 0.2, -0.72, -1, 0.5, -0.9, 1, 0.4, 0, 0.96]);
  polygon(c, '#916449', alpha, [-1, 0.2, -0.72, -1, 0.5, -0.9, 0.15, 0.14]);
  polygon(c, light, alpha, [-0.73, -1, 0.5, -0.91, 1, 0.4, 0.23, -0.56]);
  c.restore();
}

// The first few frames of a blast illuminate the whole footprint. Shards
// follow ballistic arcs after its leading edge has already passed.
function fracture({ c, t, r, tilt, ground, effect, color, physical }) {
  const quake = effect === 'quake';
  const a = fade(t, 0.47),
    front = out(t * (quake ? 1.8 : 2.65));
  const n = quake ? 14 : 9;
  if (ground) {
    glow(c, 0, 0, r * 1.2, r * 1.2, '#2c1414', a * 0.85);
    glow(c, 0, 0, r, r, color, fade(t, 0.02, 0.36));
    ring(c, 0, 0, front * r, color, fade(t, 0.1, 0.55) * 0.53, 0.21);
    ring(c, 0, 0, front * r, white, fade(t, 0.07, 0.52) * 0.88, 0.047);
    for (let i = 0; i < n; i++) {
      const angle = (tau * (i + noise(i) * 0.63)) / n;
      const reach = r * (0.72 + noise(i + 9) * 0.37);
      const steps = quake ? 9 : 6;
      let x = 0,
        y = 0;
      for (let j = 1; j <= steps; j++) {
        const d = (reach * j) / steps;
        if (d > front * r * 1.14) break;
        const b = angle + (0.34 - 0.68 * noise(i * 43 + j)) / (0.66 + j * 0.27);
        const nx = cos(b) * d,
          ny = sin(b) * d;
        const w = (1.18 - j / steps) * (quake ? 0.31 : 0.17);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(nx, ny);
        stroke(c, '#190f0b', a, w * 2.1);
        const hot = fade(t, 0.09, 0.54);
        stroke(c, quake ? '#ff4712' : '#ffa01c', hot, w * 0.75);
        stroke(c, '#ffef98', hot, w * 0.24);
        if (j % 3 === 0) {
          c.beginPath();
          c.moveTo(nx, ny);
          c.lineTo(nx + cos(b + 1) * w * 3, ny + sin(b + 1) * w * 3);
          stroke(c, '#2f1910', a, w * 0.53);
        }
        x = nx;
        y = ny;
      }
    }
    return;
  }
  const flash = fade(t, 0.03, 0.32);
  for (let i = 0; i < 12; i++) {
    const angle = i * golden;
    const d = front * r * (0.72 + noise(i) * 0.37);
    const x = cos(angle) * d,
      y = sin(angle) * d * tilt;
    stain(
      c,
      'dust',
      x,
      y - front * 0.39,
      0.78 + t * 0.89,
      front * fade(t, 0.17, 0.69) * 0.43,
      angle + 0.48 * t,
      0.59,
    );
    glow(
      c,
      x,
      y - 0.23 * front,
      0.65 + 0.63 * t,
      0.31 + 0.33 * front,
      '#ffcf62',
      0.79 * fade(t, 0.21, 0.56),
    );
    taper(c, x * 0.42, y * 0.42, x, y - 0.61 * (1 - t), 0.1, 0.099, white, flash);
  }
  glow(c, 0, -0.27, r * 1.1, 1.15, color, 0.72 * flash);
  star(c, 0, -0.32, 1.47 * flash, color, flash);
  if (physical) return;
  for (let i = 0; i < (quake ? 32 : 19); i++) {
    const u = (t - noise(i) * 0.112) / (0.48 + 0.36 * noise(i + 37));
    if (u < 0 || u > 1) continue;
    const b = golden * i,
      d = r * (0.22 + (0.73 + 0.17 * noise(i + 32)) * u);
    const h = 4 * u * (1 - u) * (0.42 + 1.7 * noise(i + 22)) * (quake ? 1.4 : 1);
    const x = cos(b) * d,
      y = sin(b) * d * tilt;
    if (i % 3) {
      const s = (0.042 + noise(i + 4) * 0.104) * (quake ? 1.42 : 1);
      stone(c, x, y - h, s, b + u * (5 + (i % 6)), fade(u, 0.66), color);
    } else {
      taper(c, x, y - h, x * 0.66, (y - h) * 0.7, 0, 0.065, color, fade(u, 0.39));
      star(c, x, y - h, 0.14, color, fade(u, 0.38));
    }
  }
  for (let i = 0; i < n; i++) {
    const angle = (tau * (i + noise(i) * 0.63)) / n;
    const d = r * (0.34 + noise(i + 12) * 0.62);
    const u = (t - (d / r) * 0.17) * (quake ? 1.35 : 2.05);
    if (u <= 0 || u >= 1) continue;
    const x = cos(angle) * d,
      y = sin(angle) * d * tilt,
      heat = fade(u, 0.14);
    const w = (quake ? 0.44 : 0.25) * (0.55 + noise(i + 7) * 0.75);
    const h = (quake ? 2.3 : 1.3) * (0.6 + noise(i + 15) * 0.6) * out(u * 5) * fade(u, 0.29);
    const top = x + cos(angle) * h * 0.36;
    glow(c, x, y, w * 3, 0.67, color, heat);
    if (quake) {
      polygon(c, '#492626', heat, [x - w, y, top - 0.06, y - h, top + 0.16, y - h * 0.88, x + w, y + 0.15]);
      polygon(c, '#b45523', heat, [x - w, y, top - 0.06, y - h, x + w * 0.33, y - 0.04]);
      polygon(c, '#ffa230', heat, [x - w, y, top - 0.06, y - h, top + 0.04, y - h * 0.85]);
    }
    taper(c, x - w, y, top - 0.15, y - h * 1.24, w * 0.36, w * 0.51, color, heat * 0.8);
    taper(c, x, y, top, y - h, 0.08, w * 0.19, white, heat);
    glow(
      c,
      x + cos(angle) * u * 0.53,
      y - u * 0.29,
      0.72 + u * 0.5,
      0.29 + 0.61 * u,
      '#d0975d',
      0.56 * heat,
    );
  }
}

// Sunward closes a translucent shell. Second Dawn sends the rays upward
// from each ally so the player can tell who was in range.
function sunlight({ c, t, r, tilt, ground, effect, color, targets }) {
  const shield = effect === 'shield';
  const a = fade(t, 0.44),
    u = out(2.4 * t);
  if (ground) {
    glow(c, 0, 0, r, r, '#ffaf27', 0.49 * a);
    if (!shield)
      for (let i = 0; i < 16; i++) {
        const b = (i * tau) / 16 + t * 0.18;
        const d = (i % 2 ? 0.77 : 1) * r;
        const x = cos(b) * d,
          y = sin(b) * d;
        taper(c, x * 0.22, y * 0.22, x * u, y * u, 0, 0.34, color, a * 0.61);
        if (i % 2 || u < 0.6) continue;
        const k = 0.19;
        polygon(c, white, a * 0.85, [
          x,
          y,
          x * 0.88 + (y * k) / r,
          y * 0.88 - (x * k) / r,
          x * 0.78,
          y * 0.78,
          x * 0.88 - (y * k) / r,
          y * 0.88 + (x * k) / r,
        ]);
      }
    ring(c, 0, 0, r * u, white, a * 0.78, 0.055);
    ring(c, 0, 0, r * u * 0.945, color, a, 0.028);
    for (const [x, z] of targets) glow(c, x, z, 1.6, 1.6, '#fffdb0', a * 0.91);
    return;
  }
  if (shield) {
    const radius = r * (0.55 + 0.45 * u);
    const sky = out(3.3 * t) * fade(t, 0.75);
    const h = radius * 0.91 * sky;
    const dome = c.createRadialGradient(0, 0, 0.05, 0, 0, radius);
    dome.addColorStop(0, '#9fdcff00');
    dome.addColorStop(0.78, '#ffe7a033');
    dome.addColorStop(1, '#ffcd47ab');
    c.beginPath();
    c.ellipse(0, 0, radius, h, 0, PI, tau);
    c.ellipse(0, 0, radius, radius * tilt, 0, 0, PI);
    c.globalAlpha = 0.66 * a;
    c.fillStyle = dome;
    c.fill();
    stroke(c, '#fffad4', a * 0.82, 0.039);
    for (let i = 0; i < 7; i++) {
      const b = ((i + 0.5) * PI) / 7;
      const x = cos(b) * radius,
        y = sin(b) * radius * tilt;
      const k = cos(b) * radius * 0.22;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x * 1.13, y - 0.44 * h, k, -h * 0.91, 0, -h);
      stroke(c, '#ffde7b', 0.43 * a, 0.038);
      star(c, x, y, 0.27, color, a);
    }
    star(c, 0, -h, 0.56, color, a);
  }
  for (const [x, z] of targets) {
    const y = z * tilt;
    const h = (shield ? 1.6 : 3.1) * out(3 * t) * fade(t, 0.74);
    glow(c, x, y - h * 0.47, 0.93, h * 0.8, color, a * 0.45);
    for (let j = -1; j <= 1; j++) {
      const k = j * 0.42;
      taper(c, x + k, y, x + k * 1.15, y - h * (j ? 0.74 : 1), -k * 0.42, 0.15, white, a * 0.6);
    }
  }
  for (let i = 0; i < 22; i++) {
    const v = (t - noise(i + 5) * 0.27) * 1.37;
    if (v < 0 || v > 1) continue;
    const b = i * golden,
      d = r * sqrt(noise(i + 13)) * 0.91;
    const x = cos(b + v * 0.16) * d,
      y = sin(b + v * 0.16) * d * tilt;
    const k = sin(PI * v);
    star(c, x, y - v * (1.2 + 1.95 * noise(i)), (0.09 + 0.17 * noise(3 * i)) * k, color, k);
  }
}

function leaf(c, x, y, b, size, a) {
  const dx = cos(b) * size,
    dy = sin(b) * size;
  taper(c, x - dx, y - dy, x + dx, y + dy, size * 0.46, size * 0.73, '#72df3f', a);
  taper(c, x - dx, y - dy, x + dx, y + dy, size * 0.13, size * 0.27, '#efff9e', a);
}

function breeze({ c, t, r, tilt, ground, effect, color, targets }) {
  const spring = effect === 'spring';
  const alpha = fade(t, 0.48);
  if (ground) {
    glow(c, 0, 0, r, r, color, alpha * 0.32);
    if (spring) {
      const centers = targets.length ? targets : [[0, 0]];
      for (const [x, z] of centers) {
        const d = out(1.7 * t);
        glow(c, x, z, 1.5, 1.5, '#00ffad', alpha * 0.67);
        for (let i = 0; i < 6; i++) {
          const b = (tau * i) / 6 + t * 0.61;
          taper(c, x, z, x + cos(b) * 1.29 * d, z + sin(b) * 1.29 * d, 0.19, 0.31, '#c3ff95', alpha * 0.81);
        }
        ring(c, x, z, 1.44 * d, '#adfffa', alpha, 0.043);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const b = (i * tau) / 6 + t * 4;
        taper(c, 0, 0, r * cos(b), r * sin(b), r * 0.58, 0.22, color, alpha * 0.63);
      }
    }
    return;
  }
  if (spring) {
    for (let i = 0; i < 36; i++) {
      const u = (t - noise(i) * 0.27) / 0.73;
      if (u < 0 || u > 1) continue;
      const b = i * golden,
        d = r * sqrt(noise(i + 4)) * 0.81;
      const x = cos(b) * d,
        y = sin(b) * d * tilt;
      const h = 0.76 + noise(i + 11) * 2.3;
      const dx = cos(b) * 1.36;
      const k = sin(PI * u);
      const tip = x + dx * u,
        top = y - 4 * u * (1 - u) * h;
      const tail = Math.max(0, u - 0.24);
      taper(c, x + tail * dx, y - 4 * tail * (1 - tail) * h, tip, top, -dx * 0.24, 0.091, color, k * 0.74);
      star(c, tip, top, 0.14, '#67ffef', k);
      if (i % 3 === 0) leaf(c, x, y - 1.3 * u, b + u * 4, 0.18, k);
    }
  } else {
    // A high ribbon moves faster than its shadow on the grass.
    for (let i = 0; i < 6; i++) {
      const b = i * golden + t * (5.2 + (i % 3));
      const d = r * (0.5 + 0.48 * noise(i));
      const x = cos(b) * d,
        y = sin(b) * d * tilt - 1.3 * t;
      const tx = cos(b - 1.72) * d,
        ty = sin(b - 1.72) * d * tilt - 0.31 * t;
      const w = sin(PI * t) * (0.4 + 0.33 * noise(i));
      taper(c, x, y, tx, ty, d * 0.52, w, color, 0.42 * alpha);
      taper(c, x, y, tx, ty, d * 0.55, 0.092, white, 0.87 * alpha);
      for (let j = 0; j < 4; j++) {
        const angle = b - 0.23 * j;
        const k = d + 0.74 * cos(j * 5 + i);
        leaf(c, k * cos(angle), k * sin(angle) * tilt - 1.75 * t, angle + 1.3, 0.17, alpha);
      }
    }
  }
}

// An initial group strikes the actual victims. Successive volleys scatter
// throughout the footprint in a deterministic, staggered sequence.
function arrows({ c, t, r, tilt, ground, effect, color, targets }) {
  const rain = effect === 'rain';
  const n = rain ? 33 : 16;
  if (ground) {
    glow(c, 0, 0, r, r, rain ? '#146acf' : '#58b42c', fade(t, 0.36) * 0.48);
    if (!rain)
      for (let i = 0; i < 9; i++) {
        const b = i * golden;
        const x = r * cos(b) * out(t * 3.6),
          y = r * sin(b) * out(t * 3.6);
        taper(c, 0, 0, x, y, r * 0.24, 0.19, '#183410', fade(t, 0.6));
        taper(c, 0, 0, x, y, r * 0.28, 0.062, color, fade(t, 0.33));
      }
  }
  for (let i = 0; i < n; i++) {
    const target = targets[i],
      d = r * sqrt(noise(i + 14)) * 0.94;
    const x = target ? target[0] : d * cos(i * golden),
      z = target ? target[1] : d * sin(i * golden);
    const u = t - (i === 0 ? 0 : noise(i + 5) * (rain ? 0.66 : 0.39));
    if (u < -0.28 || u > 0.54) continue;
    if (ground) {
      if (u < 0) continue;
      glow(c, x, z, 0.82, 0.82, color, fade(u, 0.01, 0.4));
      if (rain) ring(c, x, z, 0.73 * out(4 * u), '#b8efff', fade(u, 0.01, 0.33), 0.054);
      continue;
    }
    const y = z * tilt;
    const height = Math.max(-u, 0) * 26;
    const dx = rain ? 0.25 : -0.6;
    const flash = fade(u, 0.02, 0.28);
    if (u < 0) {
      const tx = x + dx * height,
        ty = y - height,
        h = rain ? 4 : 2.6;
      taper(c, tx, ty, tx + dx * h, ty - h, 0.016, 0.25, color, 0.46);
      taper(c, tx, ty, tx + dx * h, ty - h, 0.013, 0.064, white, 0.9);
      star(c, tx, ty, rain ? 0.32 : 0.17, color, 0.96);
    }
    if (!rain) {
      const h = 1.06 * fade(u, 0.29, 0.52),
        ox = x + dx * height,
        oy = y - height;
      const a = fade(u, 0.33, 0.53);
      taper(c, ox, oy, ox + dx * h, oy - h, 0, 0.105, '#234319', a);
      taper(c, ox, oy, ox + dx * h + 0.04, oy - h, 0, 0.052, '#eeffaf', a);
      leaf(c, ox + dx * h, oy - h, 1, 0.18, a);
      if (u >= 0) {
        taper(c, x, y, x + 0.49, y - h * 0.81, 0.33, 0.19, '#a4ed30', a);
        leaf(c, x + 0.28, y - 0.41 * h, 2 - u * 3, 0.22, a);
      }
    }
    if (u >= 0) {
      star(c, x, y - 0.1, rain ? 0.53 : 0.31, color, flash);
      for (let j = -1; j <= 1; j++) {
        const h = 4 * u * (1 - u * 2) * (0.6 + noise(j + 12 * i));
        taper(c, x, y, x + h * j * 0.68, y - h, 0, 0.054, white, flash);
      }
    }
  }
}

function nightfire({ c, t, r, tilt, ground, color, effect }) {
  const fire = effect !== 'fire',
    a = fade(t, 0.29),
    u = out(3 * t);
  if (ground) {
    glow(c, 0, 0, r * 1.17, r * 1.17, '#160826', a);
    ring(c, 0, 0, u * r, color, fade(t, 0.2, 0.59), 0.09);
    for (let i = 0; i < 18; i++) {
      const b = i * golden;
      const d = r * (0.3 + 0.69 * noise(i + 19)) * u;
      const x = cos(b) * d,
        z = sin(b) * d;
      glow(c, x, z, 0.87, 0.89, fire ? '#390e00' : '#13002e', 0.8 * a);
      glow(c, x, z, 0.41, 0.48, color, 0.82 * a);
      taper(c, x * 0.3, z * 0.3, x, z, (0.6 - noise(i)) * 1.27, 0.13, color, 0.88 * a);
    }
    return;
  }
  for (let i = 0; i < 19; i++) {
    const b = i * golden,
      d = r * sqrt(noise(i + 32)) * 0.8;
    const x = cos(b) * d * u,
      y = sin(b) * d * tilt * u;
    const k = out(t * 8) * fade(t, 0.18 + noise(i) * 0.36);
    const h = (0.65 + noise(i + 6) * 2.23) * k,
      w = 0.13 + 0.3 * noise(i);
    const dx = h * 0.33 * sin(b + t * 7);
    const bend = 0.32 * sin(b - t * 6);
    glow(c, x, y - 0.25 * h, w * 2.8, h * 0.89, color, 0.68 * a);
    taper(c, x, y + 0.13, x + dx, y - h, bend, w * 1.5, fire ? '#ba2809' : '#400065', a * 0.91);
    taper(
      c,
      x + w * 0.6,
      y,
      x + dx * 0.52 - w * 0.28,
      y - h * 0.83,
      -bend * 0.71,
      w * 0.93,
      fire ? '#ffac10' : '#9c20e7',
      0.72 * a,
    );
    taper(c, x, y, x + dx, y - h, bend - w * 0.3, w, color, a);
    taper(c, x, y, x + dx * 0.77, y - h * 0.8, bend * 0.49, w * 0.4, white, a);
    star(c, x + dx, y - h - t * 1.65, w * 0.41, color, a);
  }
  const light = fade(t, 0.05, 0.32);
  glow(c, 0, -0.66, 2.4, 1.6, color, 0.88 * light);
  star(c, 0, -0.68, 1.38 * light, color, light);
}

function siphon({ c, t, r, tilt, ground, targets, color }) {
  const a = fade(t, 0.63);
  if (ground) {
    ring(c, 0, 0, r * (1 - t * t), color, 0.64 * a, 0.076);
    glow(c, 0, 0, r, r, '#450628', a * 0.66);
    for (let i = 0; i < 14; i++) {
      const b = i * golden + t,
        d = r * (1 - t * 0.65) * (0.71 + noise(i) * 0.26);
      taper(
        c,
        cos(b) * d,
        sin(b) * d,
        cos(b + 0.41) * d * 0.39,
        sin(b + 0.41) * d * 0.39,
        -0.34,
        0.14,
        color,
        a * 0.69,
      );
    }
    return;
  }
  for (const [i, [x, z]] of targets.entries()) {
    const y = z * tilt - 0.81;
    const u = sat((t - i * 0.015) * 1.22);
    const bend = (i % 2 ? -1 : 1) * 1.04;
    // Each hot fleck rides the curved filament from victim to caster.
    const at = (s) => [x * (1 - s) + 4 * s * (1 - s) * bend, y * (1 - s) - s * 1.12 - 6.3 * s * (1 - s)];
    const [cx, cy] = at(0.5);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(2 * cx - x * 0.5, 2 * cy - (y - 1.12) * 0.5, 0, -1.12);
    stroke(c, '#900e51', a * 0.61, 0.32);
    stroke(c, color, a * 0.9, 0.121);
    stroke(c, '#ffccbc', a, 0.037);
    for (let j = 0; j < 4; j++) {
      const s = u - 0.07 * j;
      if (s <= 0 || s >= 1) continue;
      const [xx, yy] = at(s);
      star(c, xx, yy, 0.33 - j * 0.056, color, a);
    }
    glow(c, x, y, 0.84, 1.14, '#d60654', fade(t, 0.09, 0.51));
  }
  glow(c, 0, -0.96, 1.4, 1.4, color, a * 0.81);
  star(c, 0, -1.17, 0.63, color, sin(PI * t));
}

function crystal(c, x, y, dx, h, w, alpha, dark, mid, tip) {
  const tx = x + dx,
    ty = y - h;
  const shadow = c.createLinearGradient(x, y, tx, ty);
  shadow.addColorStop(0, mid + '55');
  shadow.addColorStop(0.17, dark);
  shadow.addColorStop(0.79, mid);
  shadow.addColorStop(1, tip);
  const prism = c.createLinearGradient(tx, ty, x, y);
  prism.addColorStop(0, tip);
  prism.addColorStop(0.38, mid);
  prism.addColorStop(0.4, tip);
  prism.addColorStop(0.47, mid);
  prism.addColorStop(1, dark + '80');
  polygon(c, shadow, alpha, [
    x - w,
    y,
    tx - w * 0.73,
    ty + h * 0.23,
    tx,
    ty,
    tx + w * 0.64,
    ty + h * 0.27,
    x + w,
    y,
    x,
    y + 0.13,
  ]);
  polygon(c, prism, alpha, [x - w, y, tx - w * 0.73, ty + h * 0.23, tx, ty, x, y + 0.09]);
  polygon(c, tip, alpha, [
    tx - w * 0.73,
    ty + h * 0.23,
    tx,
    ty,
    tx + w * 0.64,
    ty + h * 0.27,
    tx + w * 0.18,
    ty + h * 0.39,
  ]);
  taper(c, x, y, tx, ty, 0.01, 0.043, white, alpha);
}

function prison({ c, t, r, tilt, ground, color }) {
  const a = fade(t, 0.69),
    u = out(6 * t);
  if (ground) {
    glow(c, 0, 0, r, r, '#290852', a);
    for (const k of [0.67, 0.93, 1]) ring(c, 0, 0, k * r * u, color, a, 0.054);
    for (let i = 0; i < 7; i++) {
      const b = (i * tau) / 7,
        d = b + (tau * 2) / 7;
      c.beginPath();
      c.moveTo(r * cos(b), r * sin(b));
      c.lineTo(r * cos(d), r * sin(d));
      stroke(c, '#dc9aff', a * 0.73, 0.051);
    }
    return;
  }
  for (let i = 0; i < 7; i++) {
    const b = (i * tau) / 7,
      k = sin(10 * t + i);
    const x = r * cos(b),
      y = r * sin(b) * tilt;
    const h = (1.62 + 0.13 * k) * u * a;
    crystal(c, x, y, -x * 0.06, h, 0.26, a, '#210638', '#6722bd', color);
    star(c, x * 0.94, y - h, 0.29, color, a);
  }
}

function eclipse({ c, t, r, ground, color }) {
  const a = fade(t, 0.6),
    u = out(5 * t);
  if (ground) {
    glow(c, 0, 0, r, r, '#1f033a', a);
    const d = r * (1 - 0.53 * t),
      blast = out(4 * t) * r;
    ring(c, 0, 0, blast, '#a85aff', fade(t, 0, 0.36), 0.136);
    ring(c, 0, 0, blast * 0.96, white, fade(t, 0, 0.32), 0.064);
    for (let i = 0; i < 12; i++) {
      const b = i * golden + t * 4,
        k = d * (0.78 + 0.36 * noise(i));
      taper(c, 0, 0, k * cos(b), k * sin(b), d * 0.55, 0.23, color, a * 0.81);
    }
    return;
  }
  const y = -2.52 * u,
    rad = 1.23 * u * a;
  for (let i = 0; i < 28; i++) {
    const v = (t + 0.053 * i) % 1,
      b = i * golden + 3 * t;
    const d = r * (1 - v) * (0.55 + 0.46 * noise(i));
    const x = d * cos(b),
      z = y * v + sin(b) * d * 0.65;
    const alpha = a * 4 * v * (1 - v);
    if (i % 2) stone(c, x, z, 0.063 + 0.085 * noise(i + 4), i + t * 9, alpha, '#e391ff');
    else taper(c, x, z, d * 0.64 * cos(b + 0.48), z - 0.67, 0.12, 0.098, '#ffb7fd', alpha);
  }
  glow(c, 0, y, r * 0.64, r * 0.64, '#632bba', a * 0.79);
  glow(c, 0, y, rad * 2.7, rad * 2.7, color, a);
  c.beginPath();
  c.arc(0, y, rad, 0, tau);
  c.fillStyle = '#10081e';
  c.globalAlpha = a;
  c.fill();
  ring(c, 0, y, rad, '#ff5be6', a * 0.64, 0.21);
  ring(c, 0, y, rad, white, a, 0.077);
  star(c, cos(t * 4) * rad, y + sin(t * 4) * rad, 0.49, '#ef7bff', a);
  star(c, 0, y, 1.24, '#f7baff', sin(PI * sat((t - 0.73) / 0.245)));
  for (let i = 0; i < 20; i++) {
    const b = i * golden + t * 6;
    const d = rad * (1.23 + 0.72 * noise(i));
    taper(
      c,
      cos(b) * rad,
      y + sin(b) * rad,
      cos(b + 0.64) * d,
      y + sin(b + 0.64) * d,
      0.33,
      0.09,
      '#f09cff',
      a,
    );
  }
}

// Cast in two layers so even the largest glacier leaves the melee readable
// between its spires. Loose fragments rotate into the camera as they fly.
function winter({ c, t, r, ground, tilt, effect, targets, color, physical }) {
  const glacier = effect === 'glacier',
    ward = effect === 'aegis',
    storm = effect === 'blizzard';
  const a = fade(t, 0.57),
    u = out(t * 3.12);
  const centers = targets.length ? targets : [[0, 0]];
  if (ground) {
    const reach = u * r;
    glow(c, 0, 0, r * 1.2, r * 1.2, '#0c71d5', a * 0.83);
    ring(c, 0, 0, reach, '#c5ffff', fade(t, 0.09, 0.43), 0.07);
    for (let i = 0; i < 6; i++) {
      const b = (i * PI) / 3 + 0.26,
        v = cos(b),
        w = sin(b);
      if (storm) {
        ring(c, 0, 0, r * (0.51 + 0.45 * noise(i)), color, a * 0.6, 0.073, b + 6 * t, b + 6 * t + 1.8);
        continue;
      }
      taper(c, 0, 0, v * reach, w * reach, 0, 0.17, color, 0.88 * a);
      for (let j = 1; j <= 3; j++) {
        const x = v * reach * j * 0.22,
          z = w * reach * j * 0.22;
        const d = reach * (0.31 - j * 0.053);
        for (const s of [-1, 1]) {
          taper(c, x, z, x + cos(b + s * 0.91) * d, z + sin(b + s * 0.91) * d, 0, 0.08, white, 0.78 * a);
        }
      }
    }
    if (ward) for (const [x, z] of centers) ring(c, x, z, 1.14, color, a, 0.087);
    return;
  }
  if (ward) {
    for (const [x, z] of centers) {
      glow(c, x, z * tilt - 0.69, 1.36, 1.56, color, 0.43 * a);
      for (let i = 0; i < 4; i++) {
        const b = i * PI * 0.5 + t * 3;
        const tx = x + cos(b) * 1.04,
          ty = z * tilt + 0.71 * sin(b) - 0.62 * u;
        crystal(c, tx, ty, 0.14 * cos(b), 0.83 * u, 0.18, 0.89 * a, '#134692', '#4bbfff', '#d3ffff');
        star(c, tx + 0.14 * cos(b), ty - 0.83 * u, 0.16, color, a);
      }
    }
  } else if (storm) {
    for (let i = 0; i < (physical ? 15 : 39); i++) {
      const s = (noise(i) + t * 1.46) % 1,
        b = golden * i + t * (1.6 + noise(i));
      const d = r * sqrt(noise(i + 71));
      const x = d * cos(b),
        y = d * sin(b) * tilt - 4.6 * (1 - s);
      const dx = 0.57 - 0.12 * d * sin(b),
        dy = -0.82 + 0.09 * d * cos(b);
      taper(c, x, y, x + dx, y + dy, 0, 0.087, white, 0.96 * a);
      if (i % 4 === 0) star(c, x, y, 0.21, color, a);
      if (s > 0.88) glow(c, x, y, 0.45, 0.18, white, a);
    }
    for (let j = 0; j < 4; j++) {
      const b = t * 5 + j * 1.65,
        d = r * (0.75 + j * 0.07);
      taper(
        c,
        cos(b) * d,
        sin(b) * d * tilt - 1.3,
        cos(b - 1.62) * d,
        sin(b - 1.62) * d * tilt - 0.16,
        d * 0.57,
        0.43,
        color,
        0.32 * a,
      );
    }
  } else {
    const n = glacier ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const b = i * golden,
        d = r * (glacier ? 0.42 + 0.5 * noise(i) : 0.24 + 0.54 * noise(i));
      const x = d * cos(b),
        y = d * sin(b) * tilt;
      const rise = out((t - (d / r) * 0.19) * 6);
      const h = (glacier ? 3.84 : 1.73) * rise * (0.53 + 0.55 * noise(i + 4)) * a;
      const w = (0.13 + 0.38 * noise(i + 8)) * (glacier ? 1 : 0.66) * rise;
      const dx = cos(b) * h * 0.42;
      glow(c, x, y, 1.16, 0.53, color, a * rise);
      if (!physical) crystal(c, x, y, dx, h, w, 0.84 * a, '#1c4788', '#59dfff', '#dbffff');
      star(c, x + dx, y - h, 0.21, color, fade(t, 0.29) * rise);
    }
    for (let i = 0; i < (physical ? 7 : glacier ? 26 : 14); i++) {
      const v = t * (1.18 + 0.69 * noise(i));
      if (v >= 1) continue;
      const b = golden * i,
        d = (0.31 + 0.82 * v) * r;
      const x = d * cos(b),
        y = d * sin(b) * tilt - 4 * v * (1 - v) * (1 + noise(i + 1) * 2.1);
      taper(c, x, y, x - 0.52 * cos(b), y + 0.39 * sin(b + t * 9), 0, 0.14, '#e8fffd', fade(v, 0.44));
    }
    star(c, 0, -0.56, 1.38, color, fade(t, 0, 0.21));
  }
}

// A fork shares its parent's first segment. Advance the whole discharge in
// short steps so the branching follows a bolt instead of flickering white.
function bolt(c, x, y, tx, ty, width, pulse, seed, color, branch = false) {
  if (pulse < 0.015) return;
  const dx = tx - x,
    dy = ty - y,
    d = Math.hypot(dx, dy);
  if (d < 0.16) return;
  const count = Math.min(28, Math.ceil(d * 3.12));
  c.beginPath();
  c.moveTo(x, y);
  let bx = x,
    by = y;
  let fork = 0;
  for (let j = 1; j < count; j++) {
    const s = j / count;
    const k = ((noise(j + seed * 12) - 0.5) * Math.min(0.69, d * 0.19)) / d;
    fork = fork * 0.61 + k * 0.74;
    const offsets = fork * Math.min(1, s * 6, (1 - s) * 6);
    const px = x + s * dx + dy * offsets,
      py = y + s * dy - dx * offsets;
    if (j === Math.floor(count * 0.59)) {
      bx = px;
      by = py;
    }
    c.lineTo(px, py);
  }
  c.lineTo(tx, ty);
  stroke(c, color, pulse * 0.16, width * 9.8);
  stroke(c, color, pulse * 0.23, width * 3.6);
  stroke(c, color, pulse * 0.64, width * 1.67);
  stroke(c, '#f5ffff', pulse, width * 0.71);
  if (branch && d > 2.8)
    bolt(c, bx, by, tx + 1.1 + noise(seed), ty - 0.77, width * 0.48, pulse * 0.78, seed + 1, color);
}

function thunder({ c, t, r, ground, tilt, targets, effect, color }) {
  if (!ground && (effect === 'spark' || effect === 'tempest')) {
    const flash = fade(t, 0.24, 0.62);
    light(c, 'thunder', 0, -3.9, 4.18 + r, 9.7, flash * 0.76, 0.12 * sin(t * 6));
    shower(c, 0, -0.32, r, t, '#aadfff', flash);
  }
  const tempest = effect === 'tempest',
    surge = effect === 'surge',
    snare = effect === 'snare';
  const a = fade(t, 0.54),
    seed = Math.floor(t * 10);
  const centers = targets.length ? targets : [[0, 0]];
  if (ground) {
    glow(c, 0, 0, r, r, '#1b30de', a * 0.68);
    if (snare) {
      ring(c, 0, 0, r, color, a, 0.076);
      ring(c, 0, 0, r * 0.87, white, a * 0.82, 0.034);
    } else if (!surge) {
      for (let i = 0; i < 7; i++) {
        const b = i * golden,
          d = r * (0.7 + 0.27 * noise(i));
        bolt(c, 0, 0, d * cos(b), d * sin(b), 0.055, fade(t, 0.12, 0.67), seed + i, color);
      }
    }
    for (const [x, z] of centers) glow(c, x, z, 1.22, 1.22, color, a);
    return;
  }
  if (snare) {
    const rise = out(5 * t) * a;
    for (let i = 0; i < 8; i++) {
      const b = (i * PI) / 4,
        next = b + PI / 4;
      const x = r * cos(b),
        y = r * sin(b) * tilt;
      const h = 2.24 * rise;
      bolt(c, x, y, x * 0.88, y - h, 0.057, a, seed + i, color);
      bolt(
        c,
        x * 0.88,
        y - h,
        r * 0.88 * cos(next),
        r * sin(next) * tilt - h,
        0.047,
        a * 0.73,
        seed - i,
        color,
      );
      star(c, x * 0.88, y - h, 0.29, color, a);
    }
  } else if (surge) {
    for (const [i, [x, z]] of centers.entries()) {
      const y = z * tilt;
      glow(c, x, y - 0.92, 1.33, 1.97, '#265fff', 0.69 * a);
      for (let j = 0; j < 2; j++) {
        const b = t * 7 + i + j * PI,
          dx = 0.88 * cos(b),
          dy = 0.55 * sin(b);
        bolt(c, x - dx, y - dy, x + dx * 0.61, y - 1.85 + dy * 0.37, 0.048, a, i + seed * 2 + j, color);
        star(c, x + dx * 0.61, y - 1.85 + dy * 0.37, 0.19, color, a);
      }
    }
  } else {
    const count = tempest ? 11 : 3;
    for (let i = 0; i < count; i++) {
      const u = t - i * (tempest ? 0.063 : 0.13);
      if (u < 0 || u > 0.45) continue;
      const p = fade(u, 0.035, 0.27),
        b = i * golden;
      const x = centers[i]?.[0] ?? r * cos(b) * 0.79;
      const y = (centers[i]?.[1] ?? r * sin(b) * 0.79) * tilt;
      const width = i === 0 ? 0.133 : 0.071;
      bolt(c, x + 1.38 * cos(i * 2), y - 9, x, y, width, p, i + seed * 3, color, true);
      star(c, x, y - 0.33, 0.76, color, fade(u, 0.1, 0.4));
      glow(c, x, y - 0.76, 1.1, 3.64, '#537fff', 0.82 * p);
      for (let j = 0; j < 5; j++) {
        const v = j * golden + i,
          d = u * 5;
        taper(c, x, y, x + cos(v) * d, y - d * (1 + noise(j)), 0.08, 0.057, white, p);
      }
    }
  }
}

function furnace(p) {
  const { c, t, r, tilt, ground, effect, targets, color } = p;
  const a = fade(t, 0.54),
    u = out(3.5 * t);
  if (effect === 'flame') {
    const reach = r * (0.17 + 0.93 * u);
    const b = t * 3.92 - 0.86;
    if (ground) {
      glow(c, 0, 0, r, r, '#ff3b0c', a * 0.72);
      ring(c, 0, 0, reach, '#fd400a', a * 0.62, 0.41);
      ring(c, 0, 0, reach, '#ff890a', a, 0.33, b - 1.81, b + 1.82);
      ring(c, 0, 0, reach, white, a, 0.095, b - 1.74, b + 1.74);
      return;
    }
    for (let j = 0; j < 26; j++) {
      const d = b + (tau * j) / 26;
      const x = cos(d) * reach,
        y = sin(d) * reach * tilt;
      const h = (0.23 + noise(j + 8) * 1.27) * a;
      taper(c, x * 0.83, y * 0.83, x + 0.83 * sin(d), y - 0.83 * cos(d), 0.091, 0.076, '#ffe8ae', a * 0.83);
      glow(c, x, y - 0.34, 0.65, h, '#ff5c13', a * 0.94);
      taper(c, x, y, x - h * 0.64, y - h, 0.33, 0.31, color, a);
      taper(c, x, y, x - h * 0.49, y - h * 0.74, 0.26, 0.11, white, a);
    }
    taper(c, -r * u, -1.13, r * u, -0.54, -1.73, 0.37, '#ffec86', fade(t, 0.09, 0.49));
    star(c, 0, -0.62, 1.35, color, fade(t, 0.03, 0.31));
  } else if (effect === 'forge') {
    for (const [x, z] of targets) {
      if (ground) {
        ring(c, x, z, 1.17 * u, color, a, 0.109);
        glow(c, x, z, 1.73, 1.73, '#ff6215', a * 0.83);
        continue;
      }
      const h = 1.84 * u,
        y = z * tilt;
      for (const side of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          const dx = side * (1.26 - 0.15 * j);
          const top = y - h * (1.44 - j * 0.19);
          taper(c, x, y - 0.48, x + dx, top, side * 0.56, 0.21, j % 2 ? '#ff6a13' : '#ffdd56', a * 0.91);
          star(c, x + dx, top, 0.13, color, a);
        }
      }
      star(c, x, y - 0.62 * h, 0.47, color, a);
    }
  } else {
    const volcano = effect === 'inferno';
    nightfire(p);
    if (ground) return;
    for (let i = 0; i < (volcano ? 33 : 16); i++) {
      const v = (t - noise(i + 19) * (volcano ? 0.37 : 0.13)) * (1.62 + 0.78 * noise(i + 4));
      if (v < 0 || v > 1) continue;
      const b = golden * i,
        d = r * (0.54 + 0.51 * noise(i + 9));
      const h = (volcano ? 4.67 : 2.65) * (0.52 + 0.59 * noise(i));
      const trail = Math.max(0, v - 0.17);
      const x = cos(b) * d,
        y = sin(b) * d * tilt;
      const tx = x * v,
        ty = y * v - 4 * v * (1 - v) * h;
      const k = fade(v, 0.68);
      taper(c, x * trail, y * trail - 4 * trail * (1 - trail) * h, tx, ty, 0, 0.22, color, 0.71 * k);
      glow(c, tx, ty, 0.52, 0.52, '#ff5100', k);
      if (i % 2 && !p.physical) stone(c, tx, ty, volcano ? 0.23 : 0.13, v * 11, k, '#ffbf39');
      else star(c, tx, ty, 0.18, '#ffc341', k);
    }
    if (volcano) {
      for (let i = 0; i < 5; i++) {
        const d = i * 0.91 + t * 4,
          x = cos(d) * r * 0.69,
          y = sin(d) * r * 0.69 * tilt;
        const k = sin(PI * t) * (0.86 + 0.26 * sin(12 * t + i));
        const h = k * 3.73;
        glow(c, x, y - 0.41 * h, 1.1, h, '#ff3105', k);
        const plume = c.createLinearGradient(x, y, x, y - h);
        plume.addColorStop(0, '#ffe87e');
        plume.addColorStop(0.42, '#ff7514');
        plume.addColorStop(1, '#ff310500');
        taper(c, x, y, x - 0.28, y - h, 0.61, 0.59, plume, k);
        for (let q = 0; q < 8; q++) {
          const v = (t * 3.4 + noise(q + i * 8)) % 1;
          const drift = Math.sin(6 * v + i + q) * 0.38;
          glow(c, x + drift, y - h * v, 0.5 * (1 - v), 0.83 * (1 - v), '#ff8223', k * (1 - v));
          star(c, x + drift * 2, y - h * v * 1.3, 0.085, '#ffc555', k * Math.sin(v * PI));
        }
        taper(c, x, y, x + 0.18, y - h * 0.79, 0.21, 0.27, '#ffdd76', k);
      }
    }
  }
}

// A rotating crown of eight long and eight short points. Draw on the floor
// beneath the priestess, then reuse it vertically behind the wing joints.
function diadem(c, r, spin, alpha, color) {
  ring(c, 0, 0, r * 0.69, color, alpha, 0.09);
  ring(c, 0, 0, r * 0.64, white, alpha, 0.035);
  for (let i = 0; i < 16; i++) {
    const b = spin + (i * PI) / 8;
    const x = r * cos(b),
      y = r * sin(b),
      k = i % 2 ? 0.84 : 1.04;
    polygon(c, color, alpha * 0.85, [
      x * k,
      y * k,
      x * 0.73 - 0.043 * y,
      y * 0.73 + 0.043 * x,
      x * 0.58,
      y * 0.58,
      x * 0.73 + 0.043 * y,
      y * 0.73 - 0.043 * x,
    ]);
    taper(c, x * 0.65, y * 0.65, x * k, y * k, 0, 0.063, white, alpha);
  }
}

function seraphWings(c, t, r, color) {
  const a = out(7 * t) * fade(t, 0.59);
  const open = out(3.1 * t);
  const y = -2.4 - 1.85 * (1 - open) - 1.6 * t * t;
  c.save();
  c.translate(0, y);
  glow(c, 0, 0, 2.2, 2.2, '#ff9512', a);
  light(c, 'wings', 0, -0.35, r * (0.74 + 1.09 * open), 6.63 + 0.62 * sin(8 * t), a);
  light(c, 'pillar', 0, 0.26, 3.74, 7.83, a * 0.65);
  shower(c, 0, 0, r * 0.75, t, '#ffe4ac', a, 27, -0.82);
  const flash = fade(t, 0.22, 0.52);
  glow(c, 0, 0, 1.75, 7, color, a * 0.77);
  star(c, 0, 0, 0.79 + flash * 1.02, color, a);
  c.restore();
  for (let i = 0; i < 26; i++) {
    const u = (t - noise(i) * 0.45) * 1.7;
    if (u < 0 || u > 1) continue;
    const x = (noise(i + 6) - 0.5) * r * 1.8 + 0.29 * sin(6 * u + i),
      h = y - 0.87 + 4.9 * u;
    const dx = 0.31 * sin(8 * u + i);
    taper(c, x, h, x + dx, h + 0.39, 0.2, 0.125, white, sin(u * PI));
  }
}

function radiance(p) {
  const { c, t, r, ground, tilt, effect, color, targets, source } = p;
  const seraph = effect === 'seraph',
    brand = effect === 'brand';
  const a = fade(t, 0.52),
    front = out(t * 3.4);
  if (effect === 'halo') sunlight(p);
  if (ground) {
    if (effect !== 'sunray') diadem(c, r * front, t * (brand ? -1.14 : 0.49), a, color);
    glow(c, 0, 0, r, r, '#ffa91e', a * 0.57);
    ring(c, 0, 0, r * front, white, a * 0.86, 0.052);
    if (brand || seraph) {
      ring(c, 0, 0, r * front * 0.87, color, a, 0.035);
      for (const [x, z] of targets) ring(c, x, z, 0.8, color, a, 0.066);
    }
    return;
  }
  if (seraph) {
    const light = fade(t, 0.42, 0.85);
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.32 + 0.1 * sin(6 * t + j);
      taper(
        c,
        x * 0.36,
        0.22,
        x * 1.69,
        -12,
        0,
        0.28,
        j === 0 ? white : color,
        light * (j === 0 ? 0.93 : 0.55),
      );
    }
    glow(c, 0, -0.28, 4.5, 1.4, color, light);
    seraphWings(c, t, r, color);
  } else if (effect === 'sunray') {
    const [x, y] = source,
      k = fade(t, 0.13, 0.54);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(0, -0.46);
    stroke(c, '#ff8b0e', k * 0.46, 0.7);
    stroke(c, color, k * 0.88, 0.32);
    stroke(c, white, k, 0.13);
    for (const s of [-1, 1]) taper(c, x, y, 0, -0.46, 1.05 * s * sin(PI * t), 0.102, white, k);
    star(c, x, y, 0.49, color, k);
    star(c, 0, -0.46, 1.34, color, a);
    for (let j = 0; j < 14; j++) {
      const b = j * golden,
        d = r * front * (0.47 + noise(j) * 0.53);
      taper(c, 0, -0.46, d * cos(b), d * sin(b) * tilt - 0.51, 0, 0.15, j % 2 ? white : color, a);
    }
  }
  for (const [x, z] of targets.length ? targets : [[0, 0]]) {
    const y = z * tilt;
    if (brand) {
      for (const side of [-1, 1]) {
        const b = (side > 0 ? 0 : PI) + t * 6.2;
        c.beginPath();
        for (let i = 0; i <= 20; i++) {
          const u = i / 20;
          c.lineTo(x + cos(b + u * tau) * 0.78, y - 2 * u * front + sin(b + u * tau) * 0.27);
        }
        stroke(c, '#ff790b', a * 0.69, 0.16);
        stroke(c, white, a, 0.052);
      }
    }
    if (effect === 'halo' || brand) {
      c.beginPath();
      c.ellipse(x, y - 1.94 * front, 0.61, 0.19, 0, 0, tau);
      stroke(c, '#ff9621', a, 0.17);
      stroke(c, white, a, 0.061);
      star(c, x + cos(t * 8) * 0.61, y - 1.94 * front + 0.19 * sin(t * 8), 0.24, color, a);
    }
  }
}

// A basalt crown persists while successive jets throw arcing embers. The
// molten core and the rim fragments use separate rise and decay envelopes.
function eruption(p) {
  const { c, t, r, tilt, ground, color, effect, targets } = p;
  const volcano = effect === 'caldera',
    a = fade(t, 0.65);
  if (effect === 'bloodpact') {
    for (const [x, z] of targets.length ? targets : [[0, 0]]) {
      if (ground) {
        glow(c, x, z, 1.4, 1.4, '#700727', a);
        ring(c, x, z, 0.91, color, a, 0.094);
        continue;
      }
      const y = z * tilt;
      for (let i = 0; i < 7; i++) {
        const b = t * 5 + (i * tau) / 7;
        const dx = cos(b),
          dy = sin(b) * tilt;
        const h = (0.75 + 1.6 * noise(i)) * out(4 * t) * a;
        taper(c, x + dx, y + dy, x + dx * 0.13, y - h, dx * 0.91, 0.37, '#740722', a);
        taper(c, x + dx, y + dy, x + dx * 0.13, y - h, dx * 0.75, 0.17, color, a);
        star(c, x + dx * 0.13, y - h, 0.097, '#ffb33f', a);
      }
    }
    return;
  }
  if (effect === 'fissure') {
    // The rift tears along a jagged seam rather than radiating like the hammer.
    if (ground) glow(c, 0, 0, r, r, '#400b07', 0.94 * a);
    let prevX = -r,
      prevZ = 0;
    for (let i = 1; i <= 20; i++) {
      const u = i / 20;
      const x = r * (2 * u - 1);
      const z = r * (0.36 * sin(8 * u) + 0.43 * (noise(i) - 0.5)) * sin(u * PI);
      const heat = out((t - u * 0.21) * 7) * fade(t, 0.32 + 0.36 * noise(i + 2));
      if (ground) {
        c.beginPath();
        c.moveTo(prevX, prevZ);
        c.lineTo(x, z);
        stroke(c, '#30110a', heat, 1.18);
        stroke(c, '#ff3507', heat, 0.76);
        stroke(c, '#ffca51', heat, 0.25);
        const branch = (i % 2 ? -1 : 1) * r * sin(u * PI);
        taper(c, x, z, x * 1.07, branch, 0.52, 0.23, color, heat);
        taper(c, x, z, x * 1.07, branch, 0.5, 0.076, white, heat);
      } else {
        const h = (0.71 + 2.37 * noise(i)) * heat;
        const y = z * tilt,
          dx = (noise(i + 7) - 0.5) * h;
        glow(c, x, y - 0.31 * h, 0.84, h * 0.82, color, heat * 0.75);
        taper(c, x, y, x + dx, y - h, 0.15, 0.45, color, heat);
        taper(c, x, y, x + dx, y - h, 0.16, 0.12, white, heat);
        star(c, x + dx, y - h - t, 0.19, color, heat);
      }
      prevX = x;
      prevZ = z;
    }
    return;
  }
  if (ground) {
    glow(c, 0, 0, r * 1.3, r * 1.3, '#481207', a);
    glow(c, 0, 0, r, r, '#ff3f00', 0.79 * a);
    for (let j = 0; j < 13; j++) {
      const b = j * golden,
        d = r * (0.63 + noise(j) * 0.42);
      taper(c, 0, 0, d * cos(b), d * sin(b), 0.76 * sin(j), 0.42, '#34100c', a);
      taper(c, 0, 0, d * cos(b), d * sin(b), 0.72 * sin(j), 0.17, '#ff9a1c', a);
    }
  } else if (volcano) {
    for (let i = 0; i < 15; i++) {
      const b = (i * tau) / 15;
      const x = cos(b) * r * 0.81,
        y = sin(b) * r * 0.81 * tilt;
      const h = (1.08 + noise(i) * 1.45) * out(6 * t) * a;
      const w = 0.3 + noise(i + 4) * 0.6;
      crystal(c, x, y, x * 0.18, h, w, a, '#2c1314', '#82250d', '#ff872a');
      glow(c, x, y - h * 0.19, w * 1.2, h * 0.52, '#ffa015', a * 0.65);
    }
  }
  for (let j = 0; j < (volcano ? 3 : 1); j++) {
    const v = volcano ? (t * 2.25 - j * 0.6) / 1.05 : t;
    if (v < 0 || v >= 1) continue;
    const k = fade(v, 0.22);
    if (ground) {
      ring(c, 0, 0, r * out(v * 1.89), '#ff5e0d', k, 0.42);
      ring(c, 0, 0, r * out(v * 1.89), '#ffe496', k, 0.1);
      continue;
    }
    glow(c, 0, -0.34, r * 0.83, 1.45, '#ff3703', k);
    const plume = (volcano ? 4.58 : 1.97) * out(v * 6) * k;
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * r * 0.09,
        y = plume * (0.44 + noise(j * 13 + i) * 0.67);
      const bend = 0.59 * sin(13 * v + i);
      taper(c, x, 0, x * 1.84, -y, bend, 0.84, '#ff3700', 0.86 * k);
      taper(c, x, 0, x * 1.84, -y, bend * 1.14, 0.41, '#ffd327', k);
      taper(c, x, 0, x * 1.84, -y * 0.9, bend * 1.07, 0.19, white, k);
    }
    for (let i = 0; i < 23; i++) {
      const b = i * golden + 1.5 * j,
        d = r * (0.41 + 0.61 * noise(i + j));
      const h = (volcano ? 5.35 : 2.37) * (0.44 + noise(i) * 0.72);
      const x = d * cos(b),
        y = d * sin(b) * tilt;
      const dx = x * v,
        dy = y * v - h * 4 * v * (1 - v),
        u = Math.max(0, v - 0.18);
      glow(c, dx, dy, 0.49, 0.49, color, k);
      taper(c, x * u, y * u - h * 4 * u * (1 - u), dx, dy, -0.074, 0.14, '#ffdc69', k);
      if (i % 3) stone(c, dx, dy, 0.09 + noise(i + 5) * 0.12, b + v * 8, k, '#ffb21a');
      else star(c, dx, dy, 0.24, white, k);
    }
  }
}

// A blade has one bright leading edge and a curved, translucent wake.
function crescent(c, x, y, radius, angle, color, a) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(radius, radius);
  c.beginPath();
  c.moveTo(-1, 0.24);
  c.bezierCurveTo(-0.64, -0.73, 0.86, -0.51, 1, 0.38);
  c.bezierCurveTo(0.53, -0.22, -0.21, 0.01, -1, 0.24);
  c.fillStyle = color;
  c.globalAlpha = sat(a * 0.63);
  c.fill();
  c.beginPath();
  c.moveTo(-1, 0.24);
  c.bezierCurveTo(-0.64, -0.73, 0.86, -0.51, 1, 0.38);
  stroke(c, color, a * 0.35, 0.15);
  stroke(c, white, a, 0.036);
  c.restore();
}

function icebound(p) {
  const { c, t, r, tilt, ground, effect, color, targets, source } = p;
  const a = fade(t, 0.52),
    front = out(t * 3.6);
  if (effect === 'avalanche') {
    winter({ ...p, effect: 'blizzard' });
    for (let i = 0; i < 18; i++) {
      const u = t - (i / 18) * 0.72;
      if (u < -0.29 || u > 0.38) continue;
      const d = r * (0.39 + 0.53 * noise(i + 33));
      const [x, z] = targets[i] || [d * cos(i * golden), d * sin(i * golden)];
      const k = fade(u, 0.12, 0.38),
        h = Math.max(-u * 31, 0);
      if (ground) {
        if (u < 0) ring(c, x, z, 0.71, color, a, 0.06);
        else glow(c, x, z, 1.57, 1.57, '#aaffff', k);
        continue;
      }
      const y = z * tilt,
        length = (1.8 + 2.1 * noise(i)) * k;
      const dx = h * 0.45;
      if (!p.physical)
        crystal(
          c,
          x + dx,
          y - h,
          0.45 * length,
          length,
          0.27 + noise(i + 9) * 0.37,
          k * 0.86,
          '#21539f',
          '#47caff',
          '#e7ffff',
        );
      if (u < 0) continue;
      glow(c, x, y, 1.2 + u * 2, 0.53 + u, white, k * 0.71);
      star(c, x, y, 0.53, color, k);
      for (let j = -1; j <= 1; j++) {
        const v = u / 0.38,
          top = y - 6 * v * (1 - v);
        taper(c, x + v * j * 1.41, top, x + v * j, top + 0.45, 0, 0.17, white, k);
      }
    }
    return;
  }
  if (ground) {
    ring(c, 0, 0, r * front, color, a * 0.66, 0.084);
    glow(c, 0, 0, r, r, '#0572ca', a * 0.59);
    return;
  }
  if (effect === 'cleave') {
    const blade = sweepPose(t, r);
    const y = blade.dz * tilt - blade.height;
    if (!p.physical) crescent(c, blade.dx, y, 1.68 * blade.size, blade.angle + PI / 2, color, a);
    // A short wake hugs the cutting edge. Break the trail up as the weapon slows.
    for (let i = 1; i <= 13; i++) {
      const q = t - i * 0.012;
      if (q < 0 || q > 0.69) continue;
      const tail = sweepPose(q, r);
      const tip = sweepPose(q + 0.012, r);
      const k = (1 - i / 14) ** 1.65 * tail.size;
      c.beginPath();
      c.moveTo(tail.dx, tilt * tail.dz - tail.height);
      c.lineTo(tip.dx, tilt * tip.dz - tip.height);
      stroke(c, '#459bc5', k * 0.46, 0.63 * k);
      stroke(c, '#d6faff', k * 0.9, 0.13 * k);
    }
    for (const [x, z] of targets) {
      light(c, 'frost', x, tilt * z - 0.45, 1.78, 1.36, 0.53 * a);
      shower(c, x, tilt * z - 0.35, 0.93, t, color, 0.65 * a, 6);
    }
    return;
  }
  for (const [x, z] of targets.length ? targets : [[0, 0]]) {
    const y = z * tilt - 0.88;
    if (effect === 'rime') {
      glow(c, x, y, 1.24, 1.47, '#48baff', 0.69 * a);
      c.save();
      c.translate(x, y);
      c.rotate(0.22 * sin(t * 8));
      c.scale(front, front);
      polygon(
        c,
        '#18578b',
        0.54 * a,
        [-0.77, -0.77, 0, -1.08, 0.77, -0.77, 0.56, 0.38, 0, 1.02, -0.56, 0.38],
      );
      stroke(c, color, 0.88 * a, 0.075);
      for (let i = 0; i < 6; i++) {
        const b = PI * (i / 3 - 0.5);
        taper(c, 0, 0, cos(b) * 0.51, sin(b) * 0.63, 0, 0.088, white, a);
      }
      star(c, 0, 0, 0.21, color, a);
      c.restore();
    } else {
      const [sx, sy] = source,
        k = fade(t, 0.28, 0.88);
      const dx = (x - sx) * k,
        dy = (y - sy) * k;
      const n = Math.min(32, Math.ceil(Math.hypot(dx, dy) / 0.37));
      for (let j = 1; j <= n; j++) {
        const u = j / n;
        c.beginPath();
        c.ellipse(
          sx + dx * u,
          sy + dy * u + 0.71 * sin(u * PI) * t,
          0.237,
          j % 2 ? 0.108 : 0.04,
          Math.atan2(dy, dx),
          0,
          tau,
        );
        stroke(c, '#194584', a, 0.123);
        stroke(c, color, a, 0.048);
      }
      star(c, sx + dx, sy + dy, 0.57, color, a);
    }
  }
}

function shadows(p) {
  const { c, t, r, tilt, ground, effect, color, targets, source } = p;
  const a = fade(t, 0.56);
  if (effect === 'siphon') {
    // Project the old drain paths into a moving frame based at the caster
    // so they terminate on the hero even when cast at range.
    if (ground) {
      siphon(p);
      return;
    }
    const [dx, dy] = source;
    const dz = (dy + 1.25) / tilt;
    c.save();
    c.translate(dx, dy + 1.25);
    siphon({ ...p, targets: targets.map(([x, z]) => [x - dx, z - dz]) });
    c.restore();
    return;
  }
  if (effect === 'eclipse') {
    const collapse = sat((t * 1.86) / 1.2) ** 2,
      d = r * (1 - 0.92 * collapse);
    const light = sin(PI * sat((t - 0.58) * 3.7));
    if (ground) {
      glow(c, 0, 0, r * 1.26, r * 1.26, '#150522', a);
      ring(c, 0, 0, d, color, a, 0.15);
      ring(c, 0, 0, r * out(4.5 * (t - 0.62)), '#ffcafa', light, 0.076);
      for (let i = 0; i < 8; i++) {
        const b = (i * PI) / 4 - 6 * t;
        taper(c, d * cos(b), d * sin(b), 0, 0, d * 0.88, 0.32, color, a * 0.68);
      }
      return;
    }
    const height = -1.62 - 0.87 * sin(t * PI),
      spin = t * 4 + 3 * collapse;
    for (let i = 0; i < 5; i++) {
      const b = spin + (i * tau) / 5;
      const x = d * cos(b),
        y = d * sin(b) * tilt;
      crescent(c, x * 0.76, y * 0.76 + height * 0.55, d * 0.49, b + 0.88, color, a);
    }
    const core = out(t * 5) * (1.58 - 1.54 * collapse);
    c.save();
    c.translate(0, height);
    c.rotate(-0.26 - t * 0.4);
    glow(c, 0, 0, core * 3, core * 2.1, '#6d12ce', a);
    for (const front of [false, true]) {
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.ellipse(
          0,
          0,
          core * (1.65 + 0.21 * i),
          core * (0.32 + i * 0.07),
          0,
          front ? 0 : PI,
          front ? PI : tau,
        );
        stroke(c, i === 1 ? white : i % 2 ? '#ef83fb' : color, a * (0.91 - i * 0.11), 0.064);
      }
      if (!front) {
        c.beginPath();
        c.arc(0, 0, core, 0, tau);
        c.globalAlpha = a;
        c.fillStyle = '#090219';
        c.fill();
        stroke(c, '#ef96ff', a, 0.086);
      }
    }
    c.restore();
    star(c, 0, height, 1.86, color, light);
    for (let i = 0; i < 21; i++) {
      const v = out((t - 0.63) * 2.69);
      const b = i * golden,
        radius = r * (0.62 + 0.38 * noise(i));
      const x = radius * cos(b),
        y = radius * sin(b) * tilt;
      taper(c, x * v, height + y * v, x * v * 0.23, height + y * v * 0.23, 1.22, 0.16, '#de91ff', light);
    }
    return;
  }
  if (ground) {
    glow(c, 0, 0, r, r, '#210430', a);
    for (let i = 0; i < 6; i++) {
      const b = (i * PI) / 3 + t * 3;
      ring(c, 0, 0, r * 0.81, color, 0.78 * a, 0.1, b, b + 0.65);
    }
    return;
  }
  {
    for (const [x, z] of targets.length ? targets : [[0, 0]]) {
      for (let j = 0; j < 8; j++) {
        const b = (j * PI) / 4 + t * 5;
        const y = z * tilt + 0.59 * sin(b),
          h = (1.46 + noise(j)) * out(3 * t);
        taper(c, x + cos(b), y, x + cos(b - 2), y - h, 0.88 * sin(b), 0.57, '#1e0734', 0.73 * a);
        taper(c, x + cos(b), y, x + cos(b - 2), y - h, 0.76 * sin(b), 0.075, color, a * 0.89);
      }
    }
  }
}

// Secondary crescents, props and glints appear after the first impact.
function aftershock({ c, t, r, tilt, effect, color }) {
  const a = out(t * 6) * fade(t, 0.58);
  if (effect === 'quake') {
    for (let i = 0; i < 5; i++) {
      const d = r * (0.42 + noise(i) * 0.41) * out(t * 2.12);
      stain(
        c,
        'dust',
        d * cos(i * golden),
        d * sin(i * golden) * tilt - 0.52 * t,
        d * 0.43 + 0.69,
        a * 0.41,
        i + t * 0.75,
        0.56,
      );
    }
  } else if (effect === 'rain') {
    shower(c, 0, -0.46, r, t, '#a9d7e4', a * 0.78, 22, -0.38);
  } else if (effect === 'nova') {
    const y = -2.52 * out(t * 5);
    for (let j = 0; j < 12; j++) {
      const b = t * 2.4 + (j * PI) / 6;
      const u = 1.34 * a,
        v = (j % 2 ? 2.18 : 2.74) * a;
      taper(
        c,
        u * cos(b),
        y + u * sin(b),
        v * cos(b + 0.27),
        y + v * sin(b + 0.27),
        0.45,
        0.33,
        '#9713db',
        a,
      );
      taper(
        c,
        u * cos(b),
        y + u * sin(b),
        v * cos(b + 0.27),
        y + v * sin(b + 0.27),
        0.51,
        0.064,
        '#ffd6ff',
        a,
      );
    }
  } else if (effect === 'inferno' || effect === 'tempest' || effect === 'glacier') {
    const spinning = effect === 'tempest',
      hot = effect === 'inferno';
    for (let i = 0; i < 8; i++) {
      const b = t * (spinning ? 7 : 3.2) + (i * PI) / 4;
      const d = r * (0.87 + 0.19 * noise(i)),
        x = d * cos(b),
        y = d * sin(b) * tilt;
      const h = (hot ? 3.86 : spinning ? 4.75 : 2.01) * a;
      if (spinning) {
        const sx = x * 0.46,
          sy = y * 0.46;
        taper(c, sx, sy, x, y - h, 1.63, 0.33, '#98cfff', 0.58 * a);
        bolt(c, x, y - h, sx, sy, 0.049, 0.78 * a, i + Math.floor(t * 9), color);
      } else {
        const w = hot ? 1.83 : 0.46;
        for (let j = 0; j < 4; j++) {
          const angle = b - j * 0.12;
          const dx = d * cos(angle),
            dy = d * sin(angle) * tilt - h + 0.16 * j;
          taper(
            c,
            dx,
            dy,
            dx + w * sin(angle),
            dy - w * cos(angle) * tilt,
            0.09,
            0.13,
            hot ? '#ffe472' : white,
            a,
          );
        }
        star(c, x, y - h, hot ? 0.26 : 0.34, color, a);
      }
    }
  }
}

const finales = {
  skyspikes: skyUlt,
  polarstorm: skyUlt,
  mountain: skyUlt,
  stormwings: thunderWings,
  forestwake: natureUlt,
  hydra: natureUlt,
  wolfpack: natureUlt,
  deathweb: dreadUlt,
  deathcrown: dreadUlt,
  whirlwind: dreadUlt,
};

// The ground silhouette identifies the threat before the airborne layers
// overlap. Moving casts leave a corridor, persistent hazards use their own footprint.
function spellSeal({ c, t, r, color, effect, source, tilt }) {
  const a = out(t * 8) * fade(t, 0.63),
    d = r * out(t * 6);
  if (a <= 0) return;
  if (effect === 'deathweb' || effect === 'forestwake' || effect === 'deathcrown' || effect === 'whirlwind')
    return;
  c.save();
  if (effect === 'stormwings' || effect === 'polarstorm') {
    const [x, y] = source,
      z = (y + 1.25) / tilt;
    const angle = Math.atan2(z, x);
    c.rotate(angle);
    const frozen = effect === 'polarstorm';
    const len = Math.max(1.4, Math.hypot(x, z)),
      w = frozen ? 1.55 : 1.08;
    glow(c, 0, 0, d * 0.86, d * 0.86, frozen ? '#0051af' : '#ff980b', a * 0.78);
    for (const side of [-1, 1]) {
      const front = side * w;
      taper(c, -0.4, 0, len, front, -front, 1.4, color, a * 0.35);
      for (let i = 0; i < 7; i++) {
        const p = (i * len) / 7;
        if (frozen)
          polygon(c, i % 2 ? '#9bfdfe' : '#218ce1', a * 0.76, [
            p,
            front * 0.46,
            p + 0.82,
            front * 1.4,
            p + 0.41,
            front * 0.36,
            p,
            0,
          ]);
        else
          taper(
            c,
            p,
            0,
            p + 0.85,
            front * (1.6 - 0.14 * i),
            -side * 0.36,
            0.22,
            i % 2 ? white : '#ffbd40',
            a,
          );
      }
    }
  } else if (effect === 'skyspikes') {
    ring(c, 0, 0, d * 0.86, color, a * 0.8, 0.05);
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8);
      const x = d * 0.84;
      ring(c, x, 0, 0.39, color, a, 0.059);
      glow(c, x, 0, 0.72, 0.72, color, a * 0.74);
    }
  } else if (effect === 'wolfpack') {
    for (let j = 0; j < 7; j++) {
      const q = t * 1.35 - j / 9;
      if (q < 0 || q > 0.61) continue;
      const opacity = a * fade(q, 0.23, 0.6);
      c.save();
      c.translate((j / 3 - 1) * d * 0.86, (j % 2 ? 1 : -1) * d * 0.35);
      c.rotate(1.4);
      for (const dx of [-1, 0, 1]) taper(c, dx * 0.22, 0, dx * 0.26, -0.76, 0, 0.17, white, opacity);
      glow(c, 0, 0.11, 0.72, 0.45, color, opacity);
      c.restore();
    }
  } else if (effect === 'mountain') {
    light(c, 'shatter', 0, 0, 2.25 * d, 2.25 * d, a * 0.91, t * 0.72);
    for (let i = 0; i < 9; i++) {
      c.rotate(tau / 9);
      const len = d * (0.73 + 0.25 * noise(i + 3));
      bolt(c, len, 0, 0, 0, 0.046, a, i * 4, color, true);
    }
  } else if (effect === 'hydra') {
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3);
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(d * 0.4, -d * 0.5 + side * 0.21, d * 0.65, d * 0.54 + side * 0.32, d, 0);
        stroke(c, '#2a4511', a, 0.27);
        stroke(c, color, a, 0.078);
      }
      polygon(c, '#def759', a, [d + 0.54, -0.18, d - 0.34, -0.29, d - 0.58, 0.23, d - 0.14, 0.38]);
      star(c, d - 0.03, -0.11, 0.21, '#fbffcd', a);
    }
  }
  c.restore();
}
function sparks({ c, t, r, color, tilt }) {
  const a = out(t * 4) * fade(t, 0.76);
  for (let i = 0; i < 22; i++) {
    const u = (noise(i + 10) + t * 1.3) % 1,
      angle = i * golden + t;
    const d = r * (0.78 + 0.18 * noise(i));
    const x = cos(angle) * d,
      y = sin(angle) * d * tilt - u * 2.4;
    taper(c, x, y, x - 0.08, y + 0.34, 0, 0.06, color, a * sin(u * PI));
  }
}

// Sweeping gold pinions close in on the strike point, then shed arcs of lightning.
function thunderWings({ c, t, r, ground, tilt, targets, color }) {
  if (ground) return;
  const time = 3.6 * t,
    a = out(t * 7) * fade(t, 0.69);
  const beat = impacts.stormwings.reduce(
    (v, { delay }) => Math.max(v, 1 - Math.abs(time - delay) / 0.31),
    0,
  );
  const y = -4.5 + 1.2 * beat + 0.25 * cos(time * 4);
  const seed = Math.floor(time * 17);
  c.save();
  light(c, 'firebird', 0, y, (7.8 + 1.6 * beat) * out(t * 8), 6.17 + beat, a * 0.96);
  shower(c, 0, y, 4.12, time, '#ffd575', a, 32, -1.2);
  for (const side of [-1, 1]) {
    stream(
      c,
      0,
      y + 0.23,
      3.85 * side,
      y - 1.29 + 0.4 * cos(time * 8),
      0.92 * side,
      0.16,
      color,
      a * 0.65,
      time,
    );
  }
  c.restore();
  for (const [i, [x, z]] of (targets.length ? targets : [[0, 0]]).entries()) {
    const k = a * (0.26 + beat * 0.74);
    bolt(c, 0, y, x, z * tilt - 0.22, 0.086, k, i + seed, '#5edeff', true);
    star(c, x, z * tilt - 0.22, 0.47, color, k);
  }
}
