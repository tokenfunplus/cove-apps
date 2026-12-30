// The final rescue uses ordinary targetable golems, tethered to fixed sockets.
// Keep every encounter timer and reference in the save, including a pending blast.
const sockets = [
  [-5, -3],
  [-4.5, 4],
  [5, 0],
];
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const hero = (g) => g.entities.find((e) => e.team === 0 && e.kind === 'hero' && e.hp > 0);
const live = (g, id) => g.entities.find((e) => e.id === id && e.hp > 0);
const duration = 1.65;

export function bindChains(g, { spawn, openSpot, fx, order, protect, task }) {
  const s = g.story;
  const nest = g.objectives.boss;
  const dragon = spawn(g, 'ashwing', 2, nest);
  dragon.boundDragon = true;
  dragon.home = { x: nest.x, z: nest.z };
  dragon.angle = -Math.PI / 2;
  dragon.nextBlast = g.time + 1.35;
  nest.id = dragon.id;
  nest.at = 0;
  nest.damage = [0, 0];
  const chains = (s.chains = { dragon: dragon.id, anchors: [], bursts: 0, broken: [], released: false });
  for (const [slot, [dx, dz]] of sockets.entries()) {
    const point = openSpot(g, { x: nest.x + dx, z: nest.z + dz });
    // The southern clamp runs from the furnace. Snuffing it removes this enemy entirely.
    if (slot === 1 && s.choices.quench) {
      fx(g, 'burst', point, '#96e9ff', 2.25, 1.1);
      continue;
    }
    const pin = spawn(g, 'golem', 2, point);
    pin.chainAnchor = true;
    pin.home = { x: point.x, z: point.z };
    pin.hp = pin.maxHp = [665, 900, 1120][g.difficulty];
    pin.damage = 0;
    pin.angle = Math.atan2(-dx, -dz);
    order(pin, 'hold');
    chains.anchors.push(pin.id);
    fx(g, 'ring', pin, '#ffbd59', 1.8, 1.15);
  }
  task(g, 'boss', live(g, chains.anchors[0]));
  s.enemies = [...chains.anchors];
  fx(g, 'burst', dragon, '#ffa246', 4.5, 1.2);
  resumeChains(g, { order, protect });
}

export function resumeChains(g, { order, protect }) {
  const s = g.story;
  const target = live(g, s.enemies[0]);
  if (!target) return;
  for (const ally of g.entities) {
    if (ally.team || ally.hp <= 0 || (ally.kind !== 'hero' && !ally.companion)) continue;
    order(ally, 'attack', target.id);
    ally.focus = target.id;
    if (!s.choices.quench) protect(ally, 175, g.time, 18);
  }
}

// The dragon is a rescued character. Removing her after she flies away must
// never trigger the normal world boss kill, corpse, reward or respawn.
export function releaseChains(g) {
  const s = g.story;
  if (!s.chains) return;
  g.entities = g.entities.filter((e) => e.id !== s.chains.dragon);
  g.objectives.boss.id = null;
  g.objectives.boss.at = 1e9;
  s.chains.released = true;
}

function ascend(g, dragon, { fx, message }) {
  const chains = g.story.chains;
  if (chains.start == null) {
    chains.start = g.time;
    delete dragon.tremor;
    dragon.angle = 0.7;
    dragon.moving = true;
    message(g, 'Ashwing is free!');
    fx(g, 'ring', dragon, '#c5faff', 6, 1.45);
    fx(g, 'burst', dragon, '#fff0a3', 3.8, 1.1);
  }
  const t = Math.min(1, (g.time - chains.start) / duration);
  dragon.rise = 25 * t * t;
  dragon.x = dragon.home.x + 4 * t * t;
  dragon.z = dragon.home.z + 2 * t * t;
  if (t >= 1) releaseChains(g);
}

function scorch(g, dragon, { damage, fx, message }) {
  const chains = g.story.chains;
  const zone = dragon.tremor;
  delete dragon.tremor;
  dragon.attackTime = g.time;
  chains.bursts++;
  chains.lastBlast = zone;
  fx(g, 'burst', zone, '#ff8026', zone.radius, 0.78);
  fx(g, 'ring', zone, '#ffcf77', zone.radius, 0.45);
  let struck = false;
  for (const e of g.entities) {
    if (!e.speed || e.hp <= 0 || distance(zone, e) > zone.radius) continue;
    if (e.chainAnchor) {
      damage(g, e, dragon, Math.ceil(e.maxHp * 0.46), 'spell', 'quake');
      struck = true;
    } else if (e.team === 0) {
      damage(g, e, dragon, [92, 162, 225][g.difficulty], 'spell', 'quake');
    }
  }
  if (struck) message(g, 'Dragonfire struck a chain anchor!');
}

export function updateChains(g, tools) {
  const s = g.story,
    chains = s?.chains;
  if (!chains || chains.released || s.dialog) return;
  const dragon = live(g, chains.dragon);
  if (!dragon) return;
  const h = hero(g);
  const active = [];
  for (const id of chains.anchors) {
    const e = live(g, id);
    if (!e) {
      if (!chains.broken.some((p) => p.id === id)) {
        const [dx, dz] =
          sockets[chains.anchors.indexOf(id) === 0 ? 0 : id === chains.anchors.at(-1) ? 2 : 1];
        const remnant = { id, x: dragon.home.x + dx, z: dragon.home.z + dz, time: g.time };
        chains.broken.push(remnant);
        tools.fx(g, 'burst', remnant, '#ffb550', 2.5, 0.76);
      }
      continue;
    }
    // Some displacement spells can move a neutral. They still deal damage,
    // but the iron stays bolted to the plinth.
    Object.assign(e, e.home);
    active.push(e);
  }
  if (!active.length) {
    ascend(g, dragon, tools);
    return;
  }
  Object.assign(dragon, dragon.home);
  if (!h) {
    delete dragon.tremor;
    dragon.nextBlast = g.time + 2.7;
    return;
  }
  // Manually choosing a different clamp also focuses the party on that clamp.
  const preferred = h.order === 'attack' ? h.target : h.focus;
  const index = s.enemies.indexOf(preferred);
  if (index > 0) s.enemies.unshift(...s.enemies.splice(index, 1));
  const mark = dragon.tremor;
  if (mark) {
    if (g.time + 1e-7 >= mark.at) scorch(g, dragon, tools);
    return;
  }
  dragon.angle = Math.atan2(h.x - dragon.x, h.z - dragon.z);
  if (g.time + 1e-7 < dragon.nextBlast || distance(h, dragon) > 17) return;
  // Snapshot the point only once. Moving after the warning dodges the hit,
  // drawing it onto a clamp burns through almost half its health.
  dragon.tremor = {
    x: h.x,
    z: h.z,
    radius: 3.5,
    start: g.time,
    at: g.time + 2.1,
    heavy: active.length === 1,
  };
  dragon.nextBlast = g.time + [6.1, 5.25, 4.6][g.difficulty];
}

const tau = Math.PI * 2;
function tether(ctx, from, to, phase, scale) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  const count = Math.max(4, Math.round(Math.hypot(dx, dy) / (10 * scale)));
  const sag = 12 * scale;
  const angle = (t) => Math.atan2(dy + 4 * sag * (1 - 2 * t), dx);
  // Alternate flat and edge-on iron links along the hanging curve.
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const heat = 0.5 + 0.5 * Math.cos(t * 6 - phase);
    ctx.save();
    ctx.translate(from.x + dx * t, from.y + dy * t + 4 * sag * t * (1 - t));
    ctx.rotate(angle(t));
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.6, i % 2 === 0 ? 3 : 1, 0, 0, tau);
    ctx.strokeStyle = '#260e0a';
    ctx.lineWidth = 4.6;
    ctx.stroke();
    ctx.strokeStyle = heat > 0.86 ? '#ffe3a2' : heat > 0.38 ? '#f98c38' : '#c55228';
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.restore();
  }
}

function clampMark(ctx, screen, pin, dragon, time, scale) {
  const landing = dragon.tremor && distance(pin, dragon.tremor) <= dragon.tremor.radius;
  const gold = landing ? '#ffffbe' : '#ffb348';
  const foot = screen(pin),
    p = screen(pin, 2.53);
  const r = scale * (32 + 1.8 * Math.sin(time * 5));
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(foot.x, foot.y, r, r * 0.67, 0, 0, tau);
  ctx.lineWidth = 2;
  ctx.strokeStyle = gold;
  ctx.stroke();
  // A red warning ring and the pale gold pin marker overlap when the shot
  // will hit both. The indicator stays at the center of the clamp.
  const half = 23 * scale;
  const x = Math.round(p.x),
    y = Math.round(p.y - 10 * scale);
  ctx.fillStyle = '#180f0e';
  ctx.fillRect(x - half - 1, y - 2, half * 2 + 2, 9);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(x - half - 1, y - 2, half * 2 + 2, 9);
  ctx.fillStyle = landing ? '#fff1bd' : '#ff7935';
  ctx.fillRect(x - half, y, (2 * half * pin.hp) / pin.maxHp, 5);
  ctx.restore();
}

function dragonFire(ctx, screen, dragon, zone, age) {
  const mouth = screen(
    { x: dragon.x + Math.sin(dragon.angle) * 2.1, z: dragon.z + Math.cos(dragon.angle) * 2.1 },
    3.2,
  );
  const target = screen(zone, 0.11);
  const size = Math.sin(Math.PI * age);
  ctx.save();
  ctx.globalAlpha = Math.min(1, size * 2);
  ctx.lineCap = 'round';
  for (const [width, tint] of [
    [24, '#ff321594'],
    [13, '#ff9b1e'],
    [5, '#fff5bb'],
  ]) {
    ctx.beginPath();
    ctx.moveTo(mouth.x, mouth.y);
    ctx.lineTo(target.x, target.y);
    ctx.lineWidth = width * size;
    ctx.strokeStyle = tint;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawChains(ctx, g, screen) {
  const state = g.story?.chains;
  if (!state || state.released) return;
  const dragon = live(g, state.dragon);
  if (!dragon) return;
  const scale = Math.max(
    0.65,
    Math.min(1.65, (screen({ x: dragon.x + 1, z: dragon.z }).x - screen(dragon).x) / 28),
  );
  const heart = screen(dragon, 2.85 + 0.15 * Math.sin(g.time * 3 - 0.89));
  for (const id of state.anchors) {
    const pin = live(g, id);
    if (!pin) continue;
    tether(ctx, heart, screen(pin, 1.45), g.time * 4, scale);
    clampMark(ctx, screen, pin, dragon, g.time, scale);
  }
  for (const broken of state.broken) {
    const k = (g.time - broken.time) / 0.9;
    if (k < 0 || k > 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 14; i++) {
      const angle = 2.4 * i;
      const p = screen(
        { x: broken.x + Math.cos(angle) * k * 2.5, z: broken.z + Math.sin(angle) * k * 2.5 },
        1 + k * (3 + (i % 6)) - 7 * k * k,
      );
      ctx.fillStyle = i % 2 ? '#ffcc62' : '#fef3ca';
      ctx.fillRect(p.x, p.y, 4 * scale, 4 * scale);
    }
    ctx.restore();
  }
  if (state.lastBlast) {
    const age = (g.time - state.lastBlast.at) / 0.43;
    if (age > 0 && age < 1) dragonFire(ctx, screen, dragon, state.lastBlast, age);
  }
}
