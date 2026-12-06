import { GATE, WALL_SHIFT } from "./field.js";
import { launchSpell, linkEffect } from "./magic.js";

export const ARCHER_POSTS = [
  { x: 450 + WALL_SHIFT, y: 89, spreadX: -7, spreadY: 3, speed: .96 },
  { x: 454 + WALL_SHIFT, y: 115, spreadX: 5, spreadY: 4, speed: 1.06 },
  { x: 419 + WALL_SHIFT, y: 115, spreadX: -2, spreadY: -6, speed: 1.12 },
];

export const DEFENSES = {
  archer: { cost: 12, limit: 3, posts: ARCHER_POSTS.map(post => post.x) },
  catapult: { cost: 20, limit: 1, posts: [398].map(x => x + WALL_SHIFT), upgrades: [16, 24], ranks: [
    { damage: 6, radius: 29, rate: 4.4 }, { damage: 9, radius: 35, rate: 3.9 }, { damage: 12, radius: 41, rate: 3.4 },
  ] },
  barricade: { cost: 8, limit: 3, posts: [338, 282, 226].map(x => x + WALL_SHIFT), upgrades: [9, 15], ranks: [
    { hp: 19 }, { hp: 32 }, { hp: 48 },
  ] },
  infantry: { cost: 10, limit: 3, posts: [351, 370, 387].map(x => x + WALL_SHIFT), upgrades: [12, 18], speed: 28, line: [145, 180, 208], reach: 9, ranks: [
    { hp: 25, damage: 2, rate: .74 }, { hp: 38, damage: 3, rate: .69 }, { hp: 53, damage: 5, rate: .65 },
  ] },
  cavalry: { cost: 18, limit: 2, posts: [376, 395].map(x => x + WALL_SHIFT), upgrades: [15, 23], speed: 75, line: [72, 104], reach: 11, ranks: [
    { hp: 23, damage: 3, charge: 8, rate: .84 }, { hp: 35, damage: 4, charge: 11, rate: .77 }, { hp: 49, damage: 6, charge: 14, rate: .7 },
  ] },
  mage: { cost: 16, limit: 2, posts: [368, 390].map(x => x + WALL_SHIFT), upgrades: [15, 22], support: "magic", speed: 35, ranks: [
    { hp: 18, damage: 4, radius: 14, range: 126, rate: 2.25 }, { hp: 26, damage: 6, radius: 18, range: 148, rate: 1.95 },
    { hp: 36, damage: 8, radius: 24, range: 167, rate: 1.7 },
  ] },
  priest: { cost: 14, limit: 2, posts: [378, 399].map(x => x + WALL_SHIFT), upgrades: [13, 20], support: "heal", speed: 34, ranks: [
    { hp: 20, heal: 5, range: 72, rate: 2.6 }, { hp: 29, heal: 8, range: 90, rate: 2.2 },
    { hp: 39, heal: 12, range: 111, rate: 1.8 },
  ] },
};

export function defenseRank(run, kind) { return run.defenseRanks[kind] ?? 1; }

export function defenseCount(run, kind) {
  return run.defenses.filter(unit => unit.kind === kind && unit.hp > 0).length;
}

export function defenseUpgradeCost(run, kind) {
  if (!Object.hasOwn(DEFENSES, kind)) return;
  return DEFENSES[kind].upgrades?.[defenseRank(run, kind) - 1];
}

export function upgradeDefense(run, kind) {
  const cost = defenseUpgradeCost(run, kind);
  if (run.phase !== "camp" || cost === undefined || run.coins < cost || defenseCount(run, kind) === 0) return false;
  const rank = defenseRank(run, kind) + 1;
  const hp = DEFENSES[kind].ranks[rank - 1].hp;
  run.coins -= cost;
  run.defenseRanks[kind] = rank;
  for (const unit of run.defenses) {
    if (unit.kind !== kind || unit.hp <= 0) continue;
    unit.rank = rank;
    if (hp !== undefined) {
      unit.hp += hp - unit.maxHp;
      unit.maxHp = hp;
    }
  }
  return true;
}

export function buyDefense(run, kind) {
  if (run.phase !== "camp" || !Object.hasOwn(DEFENSES, kind)) return false;
  const { cost, posts, ranks } = DEFENSES[kind];
  if (run.coins < cost) return false;
  const slot = posts.findIndex((_, index) => !run.defenses.some(unit => unit.kind === kind && unit.slot === index && unit.hp > 0));
  if (slot < 0) return false;
  const post = posts[slot], rank = defenseRank(run, kind);
  const hp = ranks?.[rank - 1].hp;
  run.coins -= cost;
  run.defenses.push({
    kind, slot, rank, post, x: post, hp: hp ?? Infinity, maxHp: hp, cooldown: 0, travel: 0, engaged: false, moving: false, facing: -1,
  });
  return true;
}

export function rallyDefenses(run) {
  for (const unit of run.defenses) {
    unit.x = unit.post;
    unit.cooldown = 0;
    unit.travel = 0;
    unit.engaged = false;
    unit.moving = false;
    unit.facing = -1;
  }
}

function leadingEnemy(enemies, eligible) {
  let lead;
  for (const enemy of enemies) {
    if (enemy.hp > 0 && eligible(enemy) && (!lead || enemy.x > lead.x)) lead = enemy;
  }
  return lead;
}

function fireCatapult(run, unit, stats, strike) {
  const target = leadingEnemy(run.enemies, enemy => !enemy.altitude && enemy.x >= 50 && enemy.x < unit.x + 14);
  if (!target) return;
  const x = Math.min(GATE - 1, target.x + target.speed * .43);
  run.stones.push({ x: unit.x, target: x, age: 0, duration: .62, damage: stats.damage, radius: stats.radius });
  strike.effect(run, unit.x, 165, "launch", 9, .25);
  unit.cooldown = stats.rate;
}

function nearestGroundEnemy(enemies, x) {
  let target, distance = Infinity;
  for (const enemy of enemies) {
    if (enemy.hp <= 0 || enemy.altitude || enemy.x < 0) continue;
    const gap = Math.abs(x - enemy.x);
    if (gap >= distance) continue;
    target = enemy;
    distance = gap;
  }
  return target;
}

function advanceToward(unit, destination, speed, dt) {
  const distance = destination - unit.x;
  const stride = Math.sign(distance) * Math.min(Math.abs(distance), speed * dt);
  unit.x += stride;
  unit.moving = stride !== 0;
  if (stride) unit.facing = Math.sign(stride);
  if (stride < 0) unit.travel += -stride;
  else unit.travel = Math.max(0, unit.travel - speed * dt);
}

function moveFieldUnit(run, unit, spec, stats, dt, strike) {
  const target = nearestGroundEnemy(run.enemies, unit.x);
  const reach = target ? target.radius + spec.reach : 0;
  const gap = target ? target.x - unit.x : 0;
  unit.moving = false;
  if (!target || Math.abs(gap) > reach) {
    const destination = target ? target.x - Math.sign(gap) * reach : spec.line[unit.slot];
    advanceToward(unit, destination, spec.speed, dt);
  }
  unit.engaged = Boolean(target && Math.abs(target.x - unit.x) <= reach + .01);
  if (!unit.engaged) return;
  if (gap) unit.facing = Math.sign(gap);
  if (unit.cooldown > 0) return;

  const charge = stats.charge && unit.travel >= 30;
  strike.hurt(run, target, charge ? stats.charge : stats.damage, "troop");
  if (charge) strike.effect(run, target.x, 166, "charge", 12, .25);
  unit.travel = 0;
  unit.cooldown = stats.rate;
}

function healAlly(run, unit, stats, strike) {
  let target, lowest = 1;
  for (const ally of run.defenses) {
    if (ally === unit || ally.kind === "barricade" || !ally.maxHp || ally.hp <= 0 || Math.abs(ally.x - unit.x) > stats.range) continue;
    const fraction = ally.hp / ally.maxHp;
    if (fraction >= lowest) continue;
    lowest = fraction;
    target = ally;
  }
  if (!target) return false;
  target.hp = Math.min(target.maxHp, target.hp + stats.heal);
  linkEffect(run, {x:unit.x, y:153}, {x:target.x, y:163}, "ward", strike.effect);
  strike.effect(run, target.x, 164, "ward", 11, .49);
  return true;
}

function castMageSpell(run, unit, stats, strike) {
  const target = leadingEnemy(run.enemies, enemy => enemy.x >= 0 && Math.abs(unit.x - enemy.x) <= stats.range);
  if (!target) return false;
  const lead = (target.slow > 0 ? .14 : .35) * target.speed;
  launchSpell(run, {x:unit.x, y:153},
    {x:Math.min(GATE - 1, target.x + lead), y:strike.enemyY(target, run.time + .42)},
    "arcane", stats.damage, stats.radius, .42);
  return true;
}

function moveSupport(run, unit, spec, stats, dt, strike) {
  const front = leadingEnemy(run.enemies, enemy => enemy.x >= 0);
  const vanguard = run.defenses.filter(ally => ally.hp > 0 && DEFENSES[ally.kind].reach);
  const rear = vanguard.length ? Math.max(...vanguard.map(ally => ally.x)) : null;
  const line = front ? front.x + (spec.support === "heal" ? 108 : 99) : 187;
  const desired = rear === null ? line : Math.min(line, rear + (spec.support === "heal" ? 50 : 39));
  const distance = Math.max(91, Math.min(unit.post, desired + unit.slot * 10));
  advanceToward(unit, distance, spec.speed, dt);
  if (unit.cooldown > 0) return;
  const cast = spec.support === "heal" ? healAlly(run, unit, stats, strike) : castMageSpell(run, unit, stats, strike);
  if (cast) unit.cooldown = stats.rate;
}

export function tickDefenses(run, dt, strike) {
  for (const unit of run.defenses) {
    if (unit.hp <= 0) continue;
    const spec = DEFENSES[unit.kind], stats = spec.ranks?.[unit.rank - 1];
    unit.cooldown = Math.max(0, unit.cooldown - dt);
    if (spec.support) moveSupport(run, unit, spec, stats, dt, strike);
    else if (spec.reach) moveFieldUnit(run, unit, spec, stats, dt, strike);
    else if (unit.cooldown === 0 && unit.kind === "catapult") fireCatapult(run, unit, stats, strike);
  }
  for (const stone of run.stones) {
    stone.age += dt;
    if (stone.age < stone.duration) continue;
    strike.effect(run, stone.target, 168, "stone", stone.radius, .46);
    for (const enemy of [...run.enemies]) {
      if (enemy.hp > 0 && !enemy.altitude && Math.abs(enemy.x - stone.target) <= stone.radius + enemy.radius) {
        strike.hurt(run, enemy, stone.damage, "siege");
      }
    }
  }
  run.stones = run.stones.filter(stone => stone.age < stone.duration);
}
