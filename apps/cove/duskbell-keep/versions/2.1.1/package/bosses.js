import { damageUnit } from "./company.js";
import { launchSpell } from "./magic.js";
import { GATE } from "./field.js";

export const BOSSES = {
  king: [
    { move: "judgment", range: 149, time: 1.25, rate: 6.2 },
    { move: "honorGuard", range: 239, time: 1.65, rate: 7.7 },
  ],
  herald: [
    { move: "thunderMark", range: 235, time: 1.12, rate: 5.6 },
    { move: "stormFront", range: 296, time: 1.62, rate: 7.1 },
  ],
  titan: [
    { move: "faultLine", range: 142, time: 1.38, rate: 6.4 },
    { move: "vault", range: 242, time: 1.85, rate: 7.5 },
  ],
  wyrm: [
    { move: "dragonBreath", range: 155, time: 1.45, rate: 6.6 },
    { move: "meteorShower", range: 318, time: 1.95, rate: 7.4 },
  ],
};

const damageByMove = {
  judgment: 10,
  thunderMark: 11,
  stormFront: 12,
  faultLine: 13,
  vault: 15,
  dragonBreath: 14,
  meteorShower: 14,
};

function findTargets(run, enemy, range) {
  const targets = run.defenses
    .filter(
      (unit) =>
        unit.hp > 0 &&
        unit.maxHp &&
        !unit.resting &&
        !unit.captor &&
        !unit.spirit &&
        Math.abs(unit.x - enemy.x) <= range,
    )
    .map((unit) => unit.x)
    .sort((a, b) => a - b);
  if (GATE - enemy.x <= range || !targets.length) targets.push(GATE);
  return targets;
}

const circle = (x, radius) => ({ shape: "circle", x, radius });
const lane = (x, toX, radius) => ({ shape: "lane", x, toX, radius });
const fan = (x, toX, radius) => ({ shape: "fan", x, toX, radius });

function attackZones(move, enemy, targets) {
  const nearest = targets.reduce((best, x) => (Math.abs(x - enemy.x) < Math.abs(best - enemy.x) ? x : best));
  const far = targets.at(-1);
  switch (move) {
    case "judgment":
      return [circle(nearest, 27)];
    case "honorGuard":
      return [circle(Math.min(GATE - 25, enemy.x + 46), 24), circle(Math.min(GATE - 20, enemy.x + 91), 24)];
    case "thunderMark":
      return [circle(far, 28)];
    case "stormFront": {
      const start = Math.max(enemy.x + 15, nearest - 35),
        span = Math.max(80, far - start);
      return [0, 0.43, 0.87].map((fraction) => circle(Math.min(GATE, start + span * fraction), 26));
    }
    case "faultLine":
      return [lane(Math.min(GATE - 2, enemy.x + 12), Math.min(GATE, enemy.x + 152), 16)];
    case "vault":
      return [circle(Math.max(enemy.x, Math.min(GATE - 45, nearest + 12, enemy.x + 118)), 47)];
    case "dragonBreath":
      return [fan(Math.min(GATE - 2, enemy.x + 10), Math.min(GATE, enemy.x + 158), 22)];
    case "meteorShower": {
      const first = Math.min(GATE - 96, Math.max(enemy.x + 30, Math.min(GATE - 102, nearest - 28)));
      return [first, first + 46, Math.min(GATE, first + 96)].map((x) => circle(x, 31));
    }
    default:
      return [];
  }
}

function covers(zone, x) {
  return zone.shape === "circle" ? Math.abs(x - zone.x) <= zone.radius : x >= zone.x && x <= zone.toX;
}

function finishAttack(run, enemy, combat) {
  const { move, zones } = enemy.bossCast;
  if (move === "honorGuard") {
    for (const zone of zones) {
      combat.spawn(run, "royalShade", zone.x - 10, true);
      combat.effect(run, zone.x, 164, "bossSummon", zone.radius, 0.8);
    }
    return;
  }
  if (move === "meteorShower" || move === "thunderMark" || move === "stormFront") {
    for (const zone of zones) {
      const origin = enemy.cloud ?? { x: zone.x - 110, y: 24 };
      launchSpell(run, origin, { x: zone.x, y: 166 }, "enemySpell", damageByMove[move], zone.radius, 1.7);
    }
    enemy.cloud = null;
    return;
  }
  if (move === "vault" && !enemy.lame) enemy.x = zones[0].x;
  const damage = damageByMove[move];
  for (const unit of run.defenses) {
    if (
      unit.hp > 0 &&
      unit.maxHp &&
      !unit.resting &&
      !unit.captor &&
      !unit.spirit &&
      zones.some((zone) => covers(zone, unit.x))
    )
      damageUnit(run, unit, damage);
  }
  if (zones.some((zone) => covers(zone, GATE))) {
    run.watch.breach = true;
    run.wounds += damage;
    run.hp = Math.max(0, run.hp - damage);
    combat.effect(run, GATE, 158, "breach", 19, 0.45);
  }
  for (const zone of zones) {
    combat.effect(run, zone.x, 163, move, zone.radius, 0.8);
    Object.assign(run.effects.at(-1), zone);
  }
}

export function updateBoss(run, enemy, dt, combat) {
  const phases = BOSSES[enemy.kind];
  if (!phases) return false;
  enemy.bossPhase ??= 1;
  enemy.bossWait ??= 0.6;
  if (enemy.kind === "wyrm" && enemy.wings > 0) {
    enemy.flight = (enemy.flight ?? 0) + dt;
    const t = enemy.flight % 9;
    enemy.altitude =
      t < 5 ? 86 + Math.sin(t * 2) * 10 : t < 6 ? 86 + 70 * (t - 5) : t < 8 ? 0 : 156 - 70 * (t - 8);
    if (t >= 5 && t < 6) enemy.x = Math.min(GATE, enemy.x + dt * 92);
  }
  // Clear the edge of the field before stopping for a warning or summoning escorts.
  if (enemy.x < 84) {
    enemy.x = Math.min(84, enemy.x + dt * 58);
    return true;
  }
  if (enemy.kind === "king" && !enemy.guard) {
    enemy.guard = true;
    for (const x of [25, 52]) combat.spawn(run, "royalShade", enemy.x + x, true);
  }
  if (enemy.bossPhase === 1 && enemy.hp * 2 <= enemy.maxHp) {
    enemy.bossPhase = 2;
    enemy.bossCast = null;
    enemy.cloud = null;
    enemy.bossWait = 0.45;
    combat.effect(run, enemy.x, 151, "bossShift", 34, 0.95);
  }
  if (enemy.bossCast && enemy.slow > 0 && !enemy.wardTime) {
    enemy.wardTime = 6;
    enemy.cloud = null;
    enemy.bossCast = null;
    enemy.bossWait = 2.4;
    return false;
  }
  enemy.wardTime = Math.max(0, (enemy.wardTime ?? 0) - dt);
  const spec = phases[enemy.bossPhase - 1];
  if (enemy.bossCast) {
    enemy.bossCast.left -= dt;
    if (enemy.bossCast.left <= 0) {
      finishAttack(run, enemy, combat);
      enemy.bossCast = null;
      enemy.bossWait = spec.rate * (run.mode === "nightmare" ? 0.42 : 0.63);
    }
    return true;
  }
  enemy.bossWait = Math.max(0, enemy.bossWait - dt);
  if (enemy.bossWait > 0) return false;
  const targets = findTargets(run, enemy, spec.range);
  if (!targets.length) return false;
  const move = spec.move === "vault" && enemy.lame ? "faultLine" : spec.move;
  const time = spec.time * (run.mode === "nightmare" ? 0.8 : 1.18);
  if (enemy.kind === "herald") enemy.cloud = { x: Math.min(570, enemy.x + 152), y: 91 };
  enemy.bossCast = { move, left: time, duration: time, zones: attackZones(move, enemy, targets) };
  combat.effect(run, enemy.x, 149, "bossWarn", 23, spec.time);
  return true;
}
