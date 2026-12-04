export const WIDTH = 480, HEIGHT = 208, GATE = 414, BOW = { x: 427, y: 89 };
const upgradePrices = { bow: 8, keep: 7, rune: 8 };
export const UPGRADES = Object.keys(upgradePrices);
const types = {
  moss: { hp: 2, speed: 12, radius: 8, points: 100, loot: 2, strike: 8 },
  moth: { hp: 2, speed: 20, radius: 8, points: 140, loot: 3, strike: 6 },
  shell: { hp: 5, speed: 11, radius: 11, points: 220, loot: 4, strike: 12 },
  king: { hp: 24, speed: 8, radius: 17, points: 900, loot: 12, strike: 24 },
};
const ranks = [
  ["moss","moss","moss","moss","moss"],
  ["moss","moth","moss","moth","moss","moth"],
  ["moss","shell","moth","moss","shell","moss","moth"],
  ["moth","moth","shell","moss","shell","moth","moss","shell"],
  ["shell","moss","moth","shell","moth","shell","moss","moth","shell"],
  ["moss","shell","moth","moss","king","moth","shell","moss","moth","shell"],
];

export const WAVE_COUNT = ranks.length;

export function newRun() {
  return { phase: "ready", wave: 0, time: 0, score: 0, coins: 0, hp: 60, maxHp: 60,
    levels: { bow: 1, keep: 1, rune: 1 }, kills: 0, shots: 0, hits: 0,
    aim: { x: 210, y: 161 }, charge: null, cooldown: 0, frostWait: 0,
    enemies: [], arrows: [], effects: [], spawned: 0, spawnWait: 0 };
}

export function startWave(s) {
  if (!["ready","camp"].includes(s.phase) || s.wave >= WAVE_COUNT) return;
  s.wave++; s.spawned = 0; s.spawnWait = 0; s.phase = "battle";
  s.charge = null; s.frostWait = 0; s.cooldown = 0;
  s.effects = []; impact(s, BOW.x, BOW.y, "watch", 22, .7);
}
export function upgradeCost(s, kind) { return upgradePrices[kind] + 4 * (s.levels[kind] - 1); }
export function upgrade(s, kind) {
  if (s.phase !== "camp" || !Object.hasOwn(upgradePrices, kind) || s.levels[kind] >= 5) return false;
  const cost = upgradeCost(s, kind);
  if (s.coins < cost) return false;
  s.coins -= cost; s.levels[kind]++;
  if (kind === "keep") { s.maxHp += 20; s.hp = Math.min(s.maxHp, s.hp + 38); }
  impact(s, BOW.x + 12, BOW.y + 14, "forge", 21, .7);
  return true;
}
export function aimAt(s, x, y) {
  s.aim = { x: Math.max(0, Math.min(GATE, x)), y: Math.max(15, Math.min(HEIGHT - 4, y)) };
}
export function drawBow(s) {
  if (s.phase === "battle" && s.cooldown <= 0 && s.charge === null) {
    s.charge = 0; return true;
  }
  return false;
}
export function loose(s) {
  if (s.phase !== "battle" || s.charge === null) return;
  const power = s.charge;
  const dx = s.aim.x - BOW.x, dy = s.aim.y - BOW.y;
  const flight = Math.hypot(dx,dy) / (245 + 160 * power);
  s.arrows.push({ ...BOW, vx: dx / flight, vy: dy / flight - 17 * flight,
    damage: s.levels.bow + Math.round(power * 2), power });
  s.charge = null; s.cooldown = 0.19; s.shots++;
  impact(s, BOW.x, BOW.y, "loose", 8, .16);
}
export function enemyY(e, time) {
  return e.kind === "moth" ? 128 + 7 * Math.sin(time * 2 + e.id) : 177 - e.radius;
}
function impact(s, x, y, kind, radius, life, points = 0) {
  s.effects.push({ x, y, kind, radius, life, duration: life, points });
}
function hurt(s, e, damage) {
  e.hp -= damage; e.flash = 0.12;
  if (e.hp <= 0) {
    s.kills++; s.coins += e.loot; s.score += e.points;
    impact(s, e.x, enemyY(e,s.time), "kill", e.radius + 7, .55, e.points);
  } else impact(s, e.x, enemyY(e,s.time), "hit", 9, .2);
}
export function frostRadius(s) { return 45 + s.levels.rune * 10; }
export function castFrost(s) {
  if (s.phase !== "battle" || s.frostWait > 0) return false;
  s.frostWait = 8;
  const radius = frostRadius(s);
  impact(s, s.aim.x, s.aim.y, "frost", radius, 0.65);
  for (const e of s.enemies) {
    if (Math.hypot(e.x - s.aim.x, enemyY(e,s.time) - s.aim.y) > radius + e.radius) continue;
    e.slow = 3; hurt(s, e, 1 + s.levels.rune);
  }
  s.enemies = s.enemies.filter(e => e.hp > 0);
  return true;
}

export function tick(s, dt) {
  if (s.phase !== "battle") return;
  s.time += dt;
  s.cooldown = Math.max(0, s.cooldown - dt); s.frostWait = Math.max(0, s.frostWait - dt);
  if (s.charge !== null) s.charge = Math.min(1, s.charge + dt / 0.72);
  const roster = ranks[s.wave - 1];
  s.spawnWait -= dt;
  if (s.spawned < roster.length && s.spawnWait <= 0) {
    const id = s.spawned++, kind = roster[id], spec = types[kind];
    const hp = spec.hp + Math.floor((s.wave - 1) / 3);
    s.enemies.push({ ...spec, id, kind, hp, maxHp: hp, x: -spec.radius, slow: 0, flash: 0 });
    s.spawnWait = Math.max(1.1, 2.7 - 0.22 * s.wave);
  }
  for (const e of s.enemies) {
    e.x += (e.speed + s.wave * 0.7) * dt * (e.slow > 0 ? 0.38 : 1);
    e.slow = Math.max(0, e.slow - dt); e.flash = Math.max(0, e.flash - dt);
  }
  for (const a of s.arrows) {
    const dx = a.vx * dt, dy = a.vy * dt;
    for (const e of s.enemies) {
      if (e.hp <= 0) continue;
      const ex = e.x - a.x, ey = enemyY(e, s.time) - a.y;
      const t = Math.max(0, Math.min(1, (ex * dx + ey * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(ex - t * dx, ey - t * dy) > e.radius + 2) continue;
      hurt(s, e, a.damage); s.hits++; a.spent = true; break;
    }
    a.x += dx; a.y += dy; a.vy += 34 * dt;
  }
  s.arrows = s.arrows.filter(a => !a.spent && a.x > -8 && a.y < HEIGHT);
  for (const e of s.enemies) {
    if (e.hp > 0 && e.x >= GATE) {
      e.hp = 0; s.hp = Math.max(0, s.hp - e.strike);
      impact(s, GATE, 158, "breach", 18, 0.4);
    }
  }
  s.enemies = s.enemies.filter(e => e.hp > 0);
  ageEffects(s, dt);
  if (s.hp === 0) s.phase = "lost";
  else if (s.spawned === roster.length && s.enemies.length === 0) {
    s.score += 50 * s.wave; s.coins += 4;
    s.phase = s.wave === WAVE_COUNT ? "won" : "camp";
  }
  if (s.phase !== "battle") {
    s.arrows = []; s.charge = null;
    impact(s, BOW.x+13, BOW.y-12, s.phase === "camp" ? "clear" : s.phase, 24, 1.1);
  }
}

export function ageEffects(s, dt) {
  for (const effect of s.effects) effect.life -= dt;
  s.effects = s.effects.filter(effect => effect.life > 0);
}
