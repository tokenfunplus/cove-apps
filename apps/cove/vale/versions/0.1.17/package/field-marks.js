// Match the camera projection in both the arena and the skill preview. All
// motion uses simulation time, so pausing or replaying also freezes the marks.
const tau = Math.PI * 2;
const colors = {
  coil: ['#88fe2b', '#d3ff74', '#204e19'],
  spring: ['#37ffbd', '#d3ffdc', '#064f55'],
  caldera: ['#ff5418', '#ffdd78', '#6c100c'],
  anchor: ['#bc64ff', '#f3d2ff', '#2a0840'],
};

function mote(c, x, y, s, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - s);
  c.lineTo(x + s * 0.21, y - s * 0.18);
  c.lineTo(x + s * 0.78, y);
  c.lineTo(x + s * 0.21, y + s * 0.18);
  c.lineTo(x, y + s);
  c.lineTo(x - s * 0.21, y + s * 0.18);
  c.lineTo(x - s * 0.78, y);
  c.lineTo(x - s * 0.21, y - s * 0.18);
  c.closePath();
  c.fill();
}

function arc(c, r, a, b, color, w) {
  c.beginPath();
  c.arc(0, 0, r, a, b);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}

function mark(c, time, p, r, tilt, f, key, px) {
  const anchor = key === 'anchor',
    lava = key === 'caldera';
  const [color, light, shade] = colors[key];
  const left = f.until - time,
    fraction = Math.min(1, left / (anchor || key === 'coil' ? 5 : 6));
  const width = Math.min(2.5, Math.max(0.9, px * 0.033));
  const phase = time * (lava ? -1 : anchor ? 1.65 : 0.72);
  const beat = (1 - Math.cos(tau * left)) * 0.5;
  const ready = anchor && time >= f.ready;
  const rim = f.team === 1 ? '#ff6156' : light;
  c.save();
  c.translate(p.x, p.y);
  c.globalAlpha = Math.min(1, left * 4);
  c.save();
  c.scale(1, tilt);
  const wash = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.08);
  wash.addColorStop(0, shade + (anchor ? 'b0' : '0e'));
  wash.addColorStop(0.6, color + '0d');
  wash.addColorStop(0.84, shade + '45');
  wash.addColorStop(0.92, color + '41');
  wash.addColorStop(1, color + '00');
  c.fillStyle = wash;
  c.fillRect(-r * 1.08, -r * 1.08, 2.16 * r, 2.16 * r);
  arc(c, r, 0, tau, shade + 'ce', width * 3);
  arc(c, r, Math.PI * 0.5, Math.PI * 0.5 + tau * fraction, rim, width * 1.7);
  c.globalAlpha *= anchor ? 0.76 : 0.44;
  c.globalCompositeOperation = 'lighter';
  // The gaps in the moving inner ring are the tips of the spiral currents.
  const arms = anchor ? 3 : 4;
  for (let i = 0; i < arms; i++) {
    const a = (tau * i) / arms + phase;
    const x = Math.cos(a),
      y = Math.sin(a);
    arc(c, r * 0.87, a, a + (tau * 0.64) / arms, color + 'b0', width * (1.3 + beat));
    c.beginPath();
    c.moveTo(r * 0.87 * x, r * 0.87 * y);
    c.quadraticCurveTo(r * (0.66 * x - 0.5 * y), r * (0.66 * y + 0.5 * x), -r * 0.32 * y, r * 0.32 * x);
    c.strokeStyle = color + '28';
    c.lineWidth = width * 2;
    c.stroke();
    mote(c, r * 0.87 * x, r * 0.87 * y, width * (2 + beat), light);
  }
  c.restore();
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (anchor ? 8 : 15); i++) {
    const life = (time * (lava ? 1.38 : 0.78) + i * 0.618) % 1;
    const a = i * 2.4 + phase * 0.45;
    const radius = r * (0.37 + 0.56 * ((i * 0.276) % 1));
    const size = width * Math.sin(life * Math.PI) * (1 + (i % 3));
    mote(
      c,
      Math.cos(a) * radius,
      Math.sin(a) * radius * tilt - life * px * (lava ? 1.4 : 0.8),
      size,
      i % 3 ? color : light,
    );
  }
  c.restore();
  // A compact countdown outside the footprint keeps the actors unobscured.
  const font = Math.max(12, Math.min(17, px * 0.34)),
    y = r * tilt + font * 0.6;
  const w = font * (ready ? 1.94 : 1.38);
  c.beginPath();
  c.moveTo(-w, y);
  for (const [dx, dy] of [
    [-w + 0.45 * font, -0.65 * font],
    [w - 0.45 * font, -0.65 * font],
    [w, 0],
    [w - 0.45 * font, 0.65 * font],
    [-w + 0.45 * font, 0.65 * font],
  ])
    c.lineTo(dx, y + dy);
  c.closePath();
  c.fillStyle = '#090c19ed';
  c.fill();
  c.strokeStyle = rim;
  c.lineWidth = 1;
  c.stroke();
  c.font = 'bold ' + font + 'px system-ui,sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = light;
  c.fillText((ready ? 'W ' : '') + (Math.ceil(left * 10) / 10).toFixed(1) + 's', 0, y + 0.04 * font);
  c.restore();
}

function tether(c, time, p, foot, px) {
  const dx = foot.x - p.x,
    dy = foot.y - p.y;
  const length = Math.hypot(dx, dy);
  if (length < px * 0.95) return;
  const curve = Math.min(length * 0.28, px);
  c.save();
  c.translate(p.x, p.y);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(dx * 0.5, dy * 0.5 - curve, dx, dy);
  c.strokeStyle = '#3d0b6899';
  c.lineWidth = 5;
  c.stroke();
  c.strokeStyle = '#cf7bffda';
  c.lineWidth = 1.5;
  c.stroke();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const t = 1 - ((time * 0.83 + i / 4) % 1);
    mote(c, dx * t, dy * t - 2 * t * (1 - t) * curve, 5, '#f9beff');
  }
  c.restore();
}

function status(c, time, p, px, tilt, e) {
  const r = px * (e.r + 0.18);
  c.save();
  c.translate(p.x, p.y);
  c.globalCompositeOperation = 'lighter';
  if (e.ignited > time) {
    for (let i = 0; i < 10; i++) {
      const k = (time * 1.7 + 0.618 * i) % 1,
        a = i * 2.4 + time;
      const x = r * Math.sin(a) * 0.85,
        y = r * Math.cos(a) * tilt * 0.72 - k * px * 1.25;
      const s = Math.sin(Math.PI * k) * Math.min(7, px * 0.15);
      mote(c, x, y, s * 1.8, '#ff3b0aac');
      mote(c, x, y, s, '#ffd946');
    }
  }
  if (e.frostWard > time) {
    for (let i = 0; i < 4; i++) {
      const a = time * 1.65 + (i * tau) / 4;
      const x = r * Math.cos(a),
        y = r * (Math.sin(a) * tilt - 0.48);
      const s = Math.min(10, r * 0.32);
      c.beginPath();
      c.moveTo(x, y - s);
      c.lineTo(x + s * 0.52, y - s * 0.35);
      c.lineTo(x, y + s);
      c.lineTo(x - s * 0.52, y - s * 0.35);
      c.closePath();
      c.fillStyle = '#2abaffe0';
      c.fill();
      c.strokeStyle = '#c2fcff';
      c.lineWidth = 1;
      c.stroke();
    }
  }
  if (e.dodge > time || e.cleaveReady > time) {
    const dodge = e.dodge > time;
    c.scale(1, tilt);
    const a = time * (dodge ? 7 : 2.8);
    for (const start of [a, a + Math.PI]) {
      arc(c, r * 1.22, start, start + 1.86, dodge ? '#65ffac9e' : '#3aaeffc0', 5);
      arc(c, r * 1.22, start + 0.39, start + 1.86, '#e6ffff', 1.7);
      mote(
        c,
        r * 1.22 * Math.cos(start + 1.86),
        r * 1.22 * Math.sin(start + 1.86),
        7,
        dodge ? '#94ffaf' : '#b8efff',
      );
    }
  }
  c.restore();
}

function timedMarks(c, e, time, px, project, tilt) {
  const poison = e.venom?.until > time,
    root = e.rooted > time,
    curse = e.cursed > time;
  const shape = e.formUntil > time,
    summon = e.summon && e.expiresAt > time;
  const mute = e.silenced > time;
  if (!mute && !poison && !root && !curse && !shape && !summon) return;
  const p = project(e, 0.075);
  c.save();
  c.translate(p.x, p.y);
  const radius = Math.max(10, px * e.r * 1.32);
  c.scale(1, tilt);
  if (root) {
    c.lineWidth = 1.6;
    c.strokeStyle = '#c6deffcc';
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.ellipse(0, 0, radius, 0.48 * radius, (Math.PI * j) / 3, 0, tau);
      c.stroke();
    }
  }
  if (poison || curse) {
    const tone = poison ? '#acff4b' : '#bb76ff';
    c.strokeStyle = tone;
    c.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7 + 0.68 * time;
      const tick = (time * 0.92 + i * 0.618) % 1;
      c.globalAlpha = Math.sin(tick * Math.PI);
      const x = radius * Math.cos(a),
        y = radius * Math.sin(a) - px * tick * 1.7;
      if (poison) {
        c.beginPath();
        c.arc(x, y, 1.4 + 2 * tick, 0, tau);
        c.stroke();
      } else mote(c, x, y, 5, tone);
    }
  }
  c.globalAlpha = 1;
  let d = radius + 3;
  for (const [active, remaining, tone] of [
    [poison, (e.venom?.until - time) / 5, '#b8ff5d'],
    [mute, (e.silenced - time) / 3, '#ff6fdc'],
    [shape, (e.formUntil - time) / (e.form === 'titan' ? 10 : 9), e.form === 'titan' ? '#ffdf52' : '#9ffff1'],
    [
      summon,
      (e.expiresAt - time) /
        (e.summon === 'colossus' ? 18 : e.summon === 'shade' ? 5 : e.summon === 'seraph' ? 12 : 14),
      e.summon === 'colossus' ? '#ff9347' : '#8fdbff',
    ],
  ]) {
    if (!active) continue;
    c.beginPath();
    c.arc(0, 0, d, -Math.PI / 2, -Math.PI / 2 + tau * Math.min(1, remaining));
    c.lineWidth = 3.5;
    c.strokeStyle = '#122027aa';
    c.stroke();
    c.lineWidth = 1.8;
    c.strokeStyle = tone;
    c.stroke();
    d += 4;
  }
  c.restore();
}
// Sustained ultimates stay tied to their simulation positions. A personal
// buff or a single quarry gets a small reticle, never an area-sized field.
const legendTones = {
  wildhunt: '#a8ff81',
  bloodmoon: '#ff5799',
  thunderlord: '#78deff',
  maelstrom: '#96bdff',
  icepalace: '#93f6ff',
  cataclysm: '#ff8538',
  skyspikes: '#ffdf83',
  whirlwind: '#ffae5c',
  mountain: '#caedff',
  deathweb: '#d8a1ff',
  singularity: '#c080ff',
  starfall: '#ffad74',
  forestwake: '#baff83',
  deathcrown: '#c69afc',
};
const personal = new Set(['wildhunt', 'bloodmoon', 'thunderlord', 'maelstrom', 'deathcrown']);
const tracked = new Set(['wildhunt', 'bloodmoon', 'icepalace', 'forestwake']);

function sigil(c, path, fill, edge, width) {
  c.beginPath();
  for (let i = 0; i < path.length; i += 2) c.lineTo(path[i], path[i + 1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = width;
  c.strokeStyle = edge;
  c.stroke();
}

function frostLane(c, f, time, px, rim, width) {
  const x = f.source.x - f.x,
    z = f.source.z - f.z;
  const length = px * Math.hypot(x, z);
  const r = px * 1.5;
  c.rotate(Math.atan2(z, x));
  c.lineCap = 'round';
  c.strokeStyle = rim;
  c.lineWidth = width * 2;
  for (const sign of [-1, 1]) {
    c.beginPath();
    c.moveTo(0, r * sign);
    c.lineTo(length, r * sign);
    c.stroke();
  }
  const ice = c.createLinearGradient(0, -r, 0, r);
  ice.addColorStop(0, '#85f9ff');
  ice.addColorStop(0.3, '#3f91d3');
  ice.addColorStop(0.5, '#1969b3');
  ice.addColorStop(0.7, '#3f91d3');
  ice.addColorStop(1, '#85f9ff');
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(length, 0);
  c.strokeStyle = ice;
  c.lineWidth = r * 2;
  c.stroke();
  c.lineWidth = width;
  c.strokeStyle = '#bdffffac';
  for (let j = -1; j <= 1; j += 2) {
    for (let i = 0; i < length / px; i++) {
      const b = (i + 0.2 + 0.15 * j) * px;
      c.beginPath();
      c.moveTo(b, r * 0.92 * j);
      c.lineTo(b + px * 0.36, r * 0.68 * j);
      c.lineTo(b + px * 0.29, r * 0.53 * j);
      c.lineTo(b + px * 0.55, r * 0.4 * j);
      c.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const life = (time * 0.57 + i * 0.25 + j * 0.13 + 1) % 1;
      mote(c, length * (1 - life), r * j * 0.76, width * 7 * Math.sin(life * Math.PI), '#d6ffff');
    }
  }
}

function banner(c, t, px, rival) {
  const h = px * 2.4,
    w = px * 0.87;
  const gust = px * 0.08 * Math.sin(t * 5);
  c.lineWidth = Math.max(2.5, px * 0.07);
  c.strokeStyle = '#ffe298';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, -h);
  c.stroke();
  c.translate(0, -h);
  sigil(
    c,
    [0, 0, w, gust, 0.71 * w, 0.33 * w + gust, w, 0.66 * w + gust, 0, 0.66 * w],
    rival ? '#8d2133' : '#104983',
    '#ffde85',
    1.5,
  );
  mote(c, 0.35 * w, 0.33 * w + gust / 3, w * 0.25, '#fff3bb');
  mote(c, 0, -px * 0.12, px * 0.23, '#ffedb7');
}

function tracery(c, key, r, age, tone, width) {
  const web = key === 'deathweb';
  const spin = key === 'whirlwind';
  const hunt = key === 'wildhunt' || key === 'bloodmoon';
  const count = web ? 9 : hunt ? 4 : 3;
  const step = tau / count;
  c.rotate(web ? 0 : age * (spin ? 6 : hunt ? 0.34 : -1.78));
  for (let i = 0; i < count; i++) {
    c.rotate(step);
    if (web) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(r, 0);
      for (const k of [0.25, 0.58, 0.9]) {
        const d = r * k;
        c.moveTo(d, 0);
        c.quadraticCurveTo(d * 0.67, d * 0.25, d * Math.cos(step), d * Math.sin(step));
      }
      c.strokeStyle = tone + '99';
      c.lineWidth = width;
      c.stroke();
      mote(c, r * (0.58 + 0.32 * Math.cos(age * 3 + i)), 0, width * 3.6, '#f4c0ff');
    } else if (hunt) {
      const d = r * (1.12 + 0.06 * Math.cos(age * 6));
      sigil(c, [d, -r * 0.19, d - r * 0.29, 0, d, r * 0.19, d - r * 0.07, 0], tone, '#171020', width);
    } else if (spin) {
      // Fast, tapered blades around a clear opening for the moving hero.
      c.beginPath();
      c.arc(0, 0, r * 0.94, -1.8, 0);
      c.quadraticCurveTo(r * 0.5, -r * 0.81, -r * 0.21, -r * 0.91);
      c.fillStyle = '#ff783293';
      c.fill();
      arc(c, r * 0.94, -1.5, 0, '#fff6ac', width * 1.6);
      mote(c, r * 0.94, 0, width * 8, '#fffca9');
    } else {
      c.beginPath();
      c.moveTo(r * 0.9, 0);
      c.bezierCurveTo(r * 0.71, r * 0.93, -r * 0.73, r * 0.4, -r * 0.1, 0);
      c.strokeStyle = tone + 'b3';
      c.lineWidth = width * 1.8;
      c.stroke();
      mote(c, r * 0.9, 0, width * 5, '#f3cdff');
    }
  }
}

function drawLegend(c, g, f, px, screen, visible, tilt) {
  if (f.start > g.time || f.until <= g.time || !visible(f)) return;
  const owner = g.entities.find((e) => e.id === f.source.id);
  if (!owner || owner.hp <= 0) return;
  const { key } = f;
  const target = tracked.has(key) ? g.entities.find((e) => e.id === f.target) : owner;
  if (!target || target.hp <= 0 || (tracked.has(key) && !visible(target))) return;
  const p = screen(f),
    age = g.time - f.start,
    left = f.until - g.time;
  const rival = f.source.team === 1;
  const tone = legendTones[key],
    rim = rival ? '#ff7265' : tone;
  const width = Math.min(2.5, Math.max(1, px * 0.039));
  const alpha = Math.min(1, age * 8, left * 5);
  if (key === 'polarstorm') {
    if (!visible(f.source)) return;
    c.save();
    c.translate(p.x, p.y);
    c.scale(1, tilt);
    c.globalAlpha = alpha * 0.47;
    frostLane(c, f, g.time, px, rival ? '#ff7265' : '#bcffff', width);
    c.restore();
    return;
  }
  if (!tone) return;
  const r = px * (personal.has(key) ? Math.max(1.15, target.r + 0.52) : f.radius);
  c.save();
  c.translate(p.x, p.y);
  c.globalAlpha = alpha;
  c.save();
  c.scale(1, tilt);
  // Keep the precise danger boundary and countdown, but let the material
  // effect on the terrain show through instead of stacking concentric hoops.
  arc(c, r, 0, tau, '#130d19a1', width * 2.1);
  arc(c, r, 0, tau, rim + '58', width);
  arc(c, r, -tau / 4, tau * (left / (left + age) - 0.25), rim + 'de', width * 1.31);
  c.globalAlpha *= 0.72;
  if (['wildhunt', 'bloodmoon', 'whirlwind', 'deathweb', 'singularity'].includes(key)) {
    tracery(c, key, r, age, tone, width);
  } else {
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, r);
    halo.addColorStop(0, tone + '00');
    halo.addColorStop(0.8, tone + '15');
    halo.addColorStop(1, tone + '29');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.fill();
  }
  c.restore();
  if (key === 'skyspikes') banner(c, age, px, rival);
  if (key === 'icepalace' || key === 'mountain') {
    const d = px * (target.r + 0.48);
    if (key === 'mountain') {
      // The inner arc fills as the hero absorbs damage, independently of
      // the outer timer, which counts down to the retaliatory slam.
      c.save();
      c.scale(1, tilt);
      const stored = Math.min(1, (f.stored || 0) / 145);
      arc(c, d * 1.48, 0, tau, '#11263cc9', width * 4);
      arc(c, d * 1.48, -tau / 4, tau * (stored - 0.25), '#ffdd89', width * 2.6);
      c.restore();
    }
    for (let i = 0; i < 5; i++) {
      const a = age * 1.6 + (i * tau) / 5;
      const x = d * Math.cos(a),
        y = d * (Math.sin(a) * tilt - 0.46),
        w = px * 0.22;
      sigil(
        c,
        [
          x - w,
          y - w,
          x,
          y - w * 1.55,
          x + w,
          y - w,
          x + w * 0.74,
          y + w * 0.5,
          x,
          y + w * 1.36,
          x - w * 0.74,
          y + w * 0.5,
        ],
        '#246aa2a6',
        tone,
        width,
      );
      mote(c, x, y - w * 0.3, w * 0.82, '#ecffff');
    }
  }
  if (key === 'cataclysm' || key === 'starfall') {
    for (let i = 0; i < 28; i++) {
      const life = (age * 1.68 + i * 0.618) % 1;
      const a = i * 2.4 + age * 0.68;
      const d = r * (0.98 - life * 0.16),
        x = d * Math.cos(a),
        y = d * Math.sin(a) * tilt - life * px * 0.7;
      const size = width * (1 + (i % 4)) * Math.sin(Math.PI * life);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 0.2 * size * Math.sin(i * 13), y - size);
      c.strokeStyle = i % 3 ? '#ff78299e' : '#ffdf97c4';
      c.lineWidth = width * 0.89;
      c.stroke();
    }
  }
  // Show spent as well as remaining charges so a reload is visible at once.
  if (key === 'wildhunt' || key === 'thunderlord' || key === 'maelstrom' || key === 'deathcrown') {
    const total = key === 'deathcrown' ? 5 : key === 'thunderlord' ? Math.max(3, f.charges) : 4;
    const size = Math.max(3, px * 0.115),
      y = r * tilt + size * 1.4;
    for (let i = 0; i < total; i++) {
      const x = (i - (total - 1) / 2) * size * 2.5;
      sigil(
        c,
        [x - size, y, x, y - size, x + size, y, x, y + size],
        i < f.charges ? tone : '#191726',
        i < f.charges ? '#10121b' : tone,
        width,
      );
    }
  }
  c.restore();
}

function drawLink(c, link, time, px, screen, visible) {
  if (time < link.start || time >= link.until || !visible(link.from) || !visible(link.to)) return;
  const a = screen(link.from, 1.05);
  const b = screen(link.to, 1.05);
  const t = (time - link.start) / (link.until - link.start);
  const bolt = link.key === 'thunderlord';
  const height = Math.min(px, Math.hypot(b.x - a.x, b.y - a.y) * 0.29);
  const width = Math.min(2.8, Math.max(1, px * 0.045));
  c.save();
  c.globalAlpha = Math.min(1, (1 - t) * 2);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(a.x, a.y);
  const head = Math.min(1, t * 2.5);
  let x = a.x,
    y = a.y;
  for (let i = 1; i <= 12; i++) {
    const u = Math.min(i / 12, head);
    const wiggle = Math.sin(u * Math.PI);
    const jitter = Math.sin(i * 2.63 + Math.floor(t * 7) * 2.9) * wiggle;
    x = a.x + (b.x - a.x) * u + (bolt ? px * 0.15 * jitter : 0);
    y = a.y + (b.y - a.y) * u + (bolt ? px * 0.35 * jitter : -height * wiggle);
    c.lineTo(x, y);
    if (u === head) break;
  }
  c.strokeStyle = link.color + '61';
  c.lineWidth = width * 5;
  c.stroke();
  c.strokeStyle = link.color;
  c.lineWidth = width * 2;
  c.stroke();
  c.strokeStyle = '#fffdee';
  c.lineWidth = width * 0.72;
  c.stroke();
  mote(c, x, y, width * 9, link.color);
  mote(c, x, y, width * 5, '#ffffff');
  c.restore();
}

export function drawFields(ctx, g, px, screen, visible = () => true) {
  const time = g.time;
  const tilt = (screen({ x: 0, z: 1 }).y - screen({ x: 0, z: 0 }).y) / px;
  for (const f of g.legends || []) drawLegend(ctx, g, f, px, screen, visible, tilt);
  for (const link of g.arcs || []) drawLink(ctx, link, time, px, screen, visible);
  for (const p of g.pools || [])
    if (p.until > time && (p.source.team === 0 || visible(p)))
      mark(ctx, time, screen(p), px * p.radius, tilt, p, 'coil', px);
  for (const f of g.fields || []) {
    if (f.until <= time || !(f.key === 'spring' || f.key === 'caldera') || (f.team !== 0 && !visible(f)))
      continue;
    mark(ctx, time, screen(f), px * f.radius, tilt, f, f.key, px);
  }
  for (const e of g.entities) {
    if (e.hp <= 0) continue;
    if (e.speed && (e.team === 0 || visible(e))) timedMarks(ctx, e, time, px, screen, tilt);
    if (e.team === 0 && e.anchor?.until > time) {
      const origin = screen(e.anchor);
      tether(ctx, time, origin, screen(e), px);
      mark(ctx, time, origin, px * 1.05, tilt, e.anchor, 'anchor', px);
    }
    if (!(e.ignited > time || e.frostWard > time || e.dodge > time || e.cleaveReady > time)) continue;
    if (e.team === 0 || visible(e)) status(ctx, time, screen(e), px, tilt, e);
  }
}
