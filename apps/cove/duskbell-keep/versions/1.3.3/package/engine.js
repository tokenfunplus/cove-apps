import { AREA_SPELLS, castArea as castAreaSpell, tickArea } from "./area-spells.js";
import { updateBoss } from "./bosses.js";
import { WIDTH, HEIGHT, GATE, BOW } from "./field.js";
import { LEVELS, MONSTERS } from "./campaign.js";
import { ARCHER_POSTS, buyDefense, rallyDefenses, tickDefenses, upgradeDefense } from "./defenses.js";

import { arrowEnchantment, equipEnchantment, launchSpell, tickSpells } from "./magic.js";

export { LEVELS, MONSTERS } from "./campaign.js";
export { ARCHER_POSTS, DEFENSES, defenseCount, defenseRank, defenseUpgradeCost } from "./defenses.js";

export { ENCHANTMENTS } from "./magic.js";

export { WIDTH, HEIGHT, GATE, BOW } from "./field.js";
export { AREA_SPELLS } from "./area-spells.js";
export const WAVE_COUNT = LEVELS.length;
const upgradePrices = { bow: 8, keep: 7, rune: 8 };
export const UPGRADES = Object.keys(upgradePrices);

export function newRun() {
  return {
    phase: "ready", wave: 0, time: 0, score: 0, coins: 0, hp: 60, maxHp: 60,
    levels: { bow: 1, keep: 1, rune: 1 }, kills: 0, shots: 0, hits: 0,
    aim: { x: Math.round(GATE / 2), y: 161 }, charge: null, cooldown: 0,
    areaWait: { frost: 0, hurricane: 0, storm: 0 }, storms: [],
    enemies: [], arrows: [], stones: [], spells: [], defenses: [], effects: [], spawned: 0, spawnWait: 0, nextEnemyId: 0,
    defenseRanks: {}, enchantments: [], enchantment: "plain", arcedVolleys: new Set(),
  };
}

export function startWave(run) {
  if (!["ready", "camp"].includes(run.phase) || run.wave >= WAVE_COUNT) return;
  run.wave++;
  run.spawned = 0;
  run.spawnWait = 0;
  run.phase = "battle";
  run.charge = null;
  for (const key of Object.keys(AREA_SPELLS)) run.areaWait[key] = 0;
  run.storms = [];
  run.cooldown = 0;
  run.effects = [];
  run.arcedVolleys.clear();
  rallyDefenses(run);
  impact(run, BOW.x, BOW.y, "watch", 22, .7);
}

export function upgradeCost(run, kind) { return upgradePrices[kind] + 4 * (run.levels[kind] - 1); }

function upgrade(run, kind) {
  if (run.phase !== "camp" || !Object.hasOwn(upgradePrices, kind) || run.levels[kind] >= 5) return false;
  const cost = upgradeCost(run, kind);
  if (run.coins < cost) return false;
  run.coins -= cost;
  run.levels[kind]++;
  if (kind === "keep") {
    run.maxHp += 20;
    run.hp = Math.min(run.maxHp, run.hp + 38);
  }
  return true;
}

export function purchase(run, kind, action) {
  const accepted = action === "enchant" ? equipEnchantment(run, kind)
    : action === "rank" ? upgradeDefense(run, kind)
    : Object.hasOwn(upgradePrices, kind) ? upgrade(run, kind) : buyDefense(run, kind);
  if (accepted) impact(run, BOW.x + 12, BOW.y + 14, "forge", 21, .7);
  return accepted;
}

export function aimAt(run, x, y) {
  run.aim = { x: Math.max(0, Math.min(GATE, x)), y: Math.max(15, Math.min(HEIGHT - 4, y)) };
}

export function drawBow(run) {
  if (run.phase !== "battle" || run.cooldown > 0 || run.charge !== null) return false;
  run.charge = 0;
  return true;
}

function shootArrow(run, origin, x, y, speed, damage, power, source) {
  const dx = x - origin.x, dy = y - origin.y;
  const flight = Math.hypot(dx, dy) / speed || .01;
  run.arrows.push({ ...origin, vx: dx / flight, vy: dy / flight - 17 * flight, damage, power, source,
    element: run.enchantment === "plain" ? null : run.enchantment, volley: run.shots });
}

export function loose(run) {
  if (run.phase !== "battle" || run.charge === null) return;
  const power = run.charge, speed = 245 + 160 * power;
  shootArrow(run, BOW, run.aim.x, run.aim.y, speed,
    run.levels.bow + Math.round(power * 2), power, "player");
  for (const unit of run.defenses) {
    if (unit.kind !== "archer" || unit.hp <= 0) continue;
    const { x, y, spreadX, spreadY, speed: flight } = ARCHER_POSTS[unit.slot];
    const aimX = Math.max(0, Math.min(GATE, run.aim.x + spreadX));
    const aimY = Math.max(15, Math.min(HEIGHT - 4, run.aim.y + spreadY));
    const damage = 1 + Number(power >= .75);
    shootArrow(run, { x, y }, aimX, aimY, speed * flight, damage, power, "garrison");
  }
  run.charge = null;
  run.cooldown = .19;
  run.shots++;
  impact(run, BOW.x, BOW.y, "loose", 8, .16);
}

export function enemyY(enemy, time) {
  const altitude = MONSTERS[enemy.kind].altitude;
  return altitude ? altitude + 7 * Math.sin(time * 2 + enemy.id) : 177 - enemy.radius;
}

export function isPhased(enemy, time) {
  return enemy.kind === "wisp" && enemy.slow === 0 && (time + enemy.id * .38) % 2.8 < .8;
}

function impact(run, x, y, kind, radius, life, points = 0) {
  run.effects.push({ x, y, kind, radius, life, duration: life, points });
}

function spawnEnemy(run, kind, x = -MONSTERS[kind].radius, summoned = false) {
  const spec = MONSTERS[kind];
  const growth = Math.floor((run.wave - 1) / 3) + Math.max(0, Math.floor((run.wave - 5) / 2));
  const hp = spec.hp + (summoned ? 0 : growth);
  run.enemies.push({
    ...spec, id: run.nextEnemyId++, kind, hp, maxHp: hp, x, slow: 0, flash: 0, attackWait: 0,
    castWait: .7, abilityWait: spec.ability ?? 0, loot: summoned ? 0 : spec.loot, points: summoned ? 0 : spec.points,
  });
}

function hurt(run, enemy, damage, source) {
  if (enemy.hp <= 0) return;
  if (source === "arrow") damage = Math.max(1, damage - (enemy.armor ?? 0));
  enemy.hp -= damage;
  enemy.flash = .12;
  if (enemy.hp > 0) {
    impact(run, enemy.x, enemyY(enemy, run.time), "hit", 9, .2);
    return;
  }
  run.kills++;
  run.coins += enemy.loot;
  run.score += enemy.points;
  impact(run, enemy.x, enemyY(enemy, run.time), "kill", enemy.radius + 7, .55, enemy.points);
  if (enemy.kind === "briar") {
    spawnEnemy(run, "moss", enemy.x - 10, true);
    spawnEnemy(run, "moss", enemy.x - 26, true);
  }
}

export function castArea(run, kind) { return castAreaSpell(run,kind,combat); }

export function castFrost(run) { return castArea(run,"frost"); }

function blockingDefense(run, enemy) {
  let blocker;
  for (const unit of run.defenses) {
    if (unit.hp <= 0 || !unit.maxHp || Math.abs(unit.x - enemy.x) > enemy.radius + 12) continue;
    if (!blocker || unit.x < blocker.x) blocker = unit;
  }
  return blocker;
}

function useEnemyAbility(run, enemy, dt) {
  if (!enemy.ability || enemy.x < 35 || enemy.slow > 0) return;
  enemy.abilityWait -= dt;
  if (enemy.abilityWait > 0) return;
  enemy.abilityWait = enemy.ability;
  if (enemy.kind === "hexer") {
    const injured = run.enemies.filter(ally => ally !== enemy && ally.hp > 0 && ally.hp < ally.maxHp && Math.abs(ally.x - enemy.x) < 70);
    for (const ally of injured) ally.hp = Math.min(ally.maxHp, ally.hp + 3);
    if (injured.length) impact(run, enemy.x, enemyY(enemy, run.time), "hex", 24, .45);
  } else if (enemy.kind === "crone" && enemy.summons > 0) {
    enemy.summons--;
    spawnEnemy(run, "moss", enemy.x - 16, true);
    impact(run, enemy.x, enemyY(enemy, run.time), "hex", 16, .45);
  }
}

function prepareEnemySpell(run, enemy, dt) {
  const spec = enemy.magic;
  if (!spec) return false;
  if (enemy.slow > 0 && enemy.cast) {
    enemy.cast = null;
    enemy.castWait = spec.rate * .6;
  }
  if (enemy.cast) {
    enemy.cast.timer -= dt;
    if (enemy.cast.timer <= 0) {
      const goal = enemy.cast;
      launchSpell(run, { x: enemy.x, y: enemyY(enemy, run.time) - 6 }, goal,
        "enemySpell", spec.damage, spec.radius, goal.x === GATE ? .6 : .48);
      enemy.castWait = spec.rate;
      enemy.cast = null;
    }
    return true;
  }
  enemy.castWait = Math.max(0, (enemy.castWait ?? .7) - dt);
  if (enemy.castWait > 0 || enemy.slow > 0 || enemy.x < 12) return false;
  let target, gap = spec.range;
  for (const unit of run.defenses) {
    if (!unit.maxHp || unit.hp <= 0) continue;
    const distance = Math.abs(unit.x - enemy.x);
    if (distance > gap) continue;
    target = unit.x;
    gap = distance;
  }
  if (target === undefined && GATE - enemy.x <= spec.range) target = GATE;
  if (target === undefined) return false;
  enemy.cast = { x: target, y: target === GATE ? 158 : 167, timer: .65 };
  const y = enemy.cast.y;
  impact(run, target, y, "warning", spec.radius, .65);
  return true;
}

function burnEnemy(run, enemy, dt) {
  if (!enemy.burnLeft) return;
  enemy.burnLeft = Math.max(0, enemy.burnLeft - dt);
  enemy.burnWait -= dt;
  if (enemy.burnWait > 0) return;
  enemy.burnWait += .68;
  hurt(run, enemy, 1, "magic");
}

function moveEnemies(run, dt) {
  for (const enemy of [...run.enemies]) {
    if (enemy.hp <= 0) continue;
    burnEnemy(run, enemy, dt);
    if (enemy.hp <= 0) continue;
    enemy.slow = Math.max(0, enemy.slow - dt);
    enemy.flash = Math.max(0, enemy.flash - dt);
    enemy.attackWait = Math.max(0, enemy.attackWait - dt);
    enemy.gust = Math.max(0,(enemy.gust ?? 0)-dt);
    const casting = enemy.boss ? updateBoss(run,enemy,dt,combat) : prepareEnemySpell(run,enemy,dt);
    if (casting) continue;
    const blocker = enemy.altitude ? null : blockingDefense(run, enemy);
    if (!blocker) {
      const sprint = enemy.kind === "wolf" && enemy.x > 195 ? 1.55 : 1;
      const pace = enemy.speed + Math.min(run.wave, 10) * .7;
      enemy.x += pace * sprint * dt * (enemy.slow > 0 ? .38 : enemy.gust > 0 ? .65 : 1);
    } else if (enemy.attackWait === 0) {
      const demolish = enemy.kind === "bombling" && blocker.kind === "barricade";
      blocker.hp -= demolish ? blocker.maxHp : Math.ceil(enemy.strike / 2);
      enemy.attackWait = enemy.slow > 0 ? 1.7 : 1.1;
      impact(run, blocker.x, 169, demolish ? "fire" : "clash", demolish ? 21 : 8, .27);
      if (demolish) hurt(run, enemy, enemy.hp, "fire");
    }
    if (enemy.hp > 0) useEnemyAbility(run, enemy, dt);
  }
}

function moveArrows(run, dt) {
  for (const arrow of run.arrows) {
    const dx = arrow.vx * dt, dy = arrow.vy * dt;
    for (const enemy of run.enemies) {
      if (enemy.hp <= 0 || (arrow.element !== "frost" && isPhased(enemy, run.time))) continue;
      const ex = enemy.x - arrow.x, ey = enemyY(enemy, run.time) - arrow.y;
      const t = Math.max(0, Math.min(1, (ex * dx + ey * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(ex - t * dx, ey - t * dy) > enemy.radius + 2) continue;
      hurt(run, enemy, arrow.damage, "arrow");
      arrowEnchantment(run, enemy, arrow, combat);
      if (arrow.source === "player") run.hits++;
      arrow.spent = true;
      break;
    }
    arrow.x += dx;
    arrow.y += dy;
    arrow.vy += 34 * dt;
  }
  run.arrows = run.arrows.filter(arrow => !arrow.spent && arrow.x > -8 && arrow.x < WIDTH && arrow.y < HEIGHT);
}

const combat = { hurt, effect: impact, enemyY, gate: GATE, spawn: spawnEnemy };

export function tick(run, dt) {
  if (run.phase !== "battle") return;
  run.time += dt;
  run.cooldown = Math.max(0, run.cooldown - dt);
  tickArea(run,dt,combat);
  if (run.charge !== null) run.charge = Math.min(1, run.charge + dt / .72);

  const { roster, gap } = LEVELS[run.wave - 1];
  run.spawnWait -= dt;
  if (run.spawned < roster.length && run.spawnWait <= 0) {
    spawnEnemy(run, roster[run.spawned++]);
    run.spawnWait = gap ?? Math.max(1.1, 2.7 - .22 * run.wave);
  }
  moveEnemies(run, dt);
  tickDefenses(run, dt, combat);
  moveArrows(run, dt);
  tickSpells(run, dt, combat);
  for (const enemy of run.enemies) {
    if (enemy.hp <= 0 || enemy.x < GATE) continue;
    enemy.hp = 0;
    run.hp = Math.max(0, run.hp - enemy.strike);
    impact(run, GATE, 158, "breach", 18, .4);
  }
  run.enemies = run.enemies.filter(enemy => enemy.hp > 0);
  run.defenses = run.defenses.filter(unit => unit.hp > 0);
  ageEffects(run, dt);
  if (run.hp === 0) run.phase = "lost";
  else if (run.spawned === roster.length && run.enemies.length === 0 && !run.spells.some(spell => spell.kind === "enemySpell")) {
    run.score += 50 * run.wave;
    run.coins += 4;
    run.phase = run.wave === WAVE_COUNT ? "won" : "camp";
    rallyDefenses(run);
  }
  if (run.phase !== "battle") {
    run.arrows = [];
    run.stones = [];
    run.spells = [];
    run.storms = [];
    run.charge = null;
    impact(run, BOW.x + 13, BOW.y - 12, run.phase === "camp" ? "clear" : run.phase, 24, 1.1);
  }
}

export function ageEffects(run, dt) {
  for (const effect of run.effects) effect.life -= dt;
  run.effects = run.effects.filter(effect => effect.life > 0);
}
