import { has } from "./expedition.js";
import { damageUnit } from "./company.js";
export const ENCHANTMENTS = {
  flame: { cost: 13, color: "#f1a071" },
  frost: { cost: 13, color: "#a5dce7" },
  lightning: { cost: 17, color: "#e9d783" },
};
export const SPELL_COLORS = {
  ...Object.fromEntries(Object.entries(ENCHANTMENTS).map(([kind, spec]) => [kind, spec.color])),
  arcane: "#d2b4ff",
  enemySpell: "#e99bbb",
  ward: "#bce2ad",
};

export function equipEnchantment(run, kind) {
  if (run.phase !== "camp" || kind === run.enchantment) return false;
  if (kind !== "plain" && !Object.hasOwn(ENCHANTMENTS, kind)) return false;
  if (kind !== "plain" && !run.enchantments.includes(kind)) {
    const cost = ENCHANTMENTS[kind].cost;
    if (run.coins < cost) return false;
    run.coins -= cost;
    run.enchantments.push(kind);
  }
  run.enchantment = kind;
  return true;
}

export function arrowEnchantment(run, enemy, arrow, combat) {
  if (run.castle === "forge" && enemy.hp > 0) {
    enemy.burnWait ??= 0.68;
    enemy.burnLeft = run.weather === "rain" ? 1.3 : 2.6;
  }
  if (!arrow.element) return;
  const y = combat.enemyY(enemy, run.time);
  if (arrow.element === "flame" || arrow.element === "frost" || arrow.element === "lightning") {
    const kind = { flame: "flameImpact", frost: "frostImpact", lightning: "lightningImpact" }[arrow.element];
    combat.effect(run, enemy.x, y, kind, enemy.radius + 9, 0.42);
  }
  if (arrow.element === "flame" && enemy.hp > 0) {
    if (!enemy.burnLeft) enemy.burnWait = 0.68;
    enemy.burnLeft = run.weather === "rain" ? 1.3 : 2.6;
  } else if (arrow.element === "frost" && enemy.hp > 0) {
    enemy.slow = Math.max(run.castle === "reed" ? 3.4 : 2.4, enemy.slow);
  } else if (arrow.element === "lightning" && !run.arcedVolleys.has(arrow.volley)) {
    let from = enemy;
    const seen = new Set([from]);
    for (let hop = 0; hop < (has(run, "arc") ? 3 : 1); hop++) {
      let neighbor,
        distance = 74;
      for (const target of run.enemies) {
        if (seen.has(target) || target.hp <= 0) continue;
        const gap = Math.hypot(
          target.x - from.x,
          combat.enemyY(target, run.time) - combat.enemyY(from, run.time),
        );
        if (gap < distance) {
          neighbor = target;
          distance = gap;
        }
      }
      if (!neighbor) break;
      seen.add(neighbor);
      run.arcedVolleys.add(arrow.volley);
      linkEffect(
        run,
        { x: from.x, y: combat.enemyY(from, run.time) },
        { x: neighbor.x, y: combat.enemyY(neighbor, run.time) },
        "lightning",
        combat.effect,
      );
      combat.hurt(run, neighbor, run.weather === "rain" ? 5 : 3, "magic");
      from = neighbor;
    }
  }
}

export function linkEffect(run, origin, target, kind, effect) {
  effect(run, origin.x, origin.y, kind, 0, 0.38);
  Object.assign(run.effects.at(-1), { toX: target.x, toY: target.y });
}

export function launchSpell(run, { x, y }, goal, kind, damage, radius, duration) {
  run.spells.push({ x, y, toX: goal.x, toY: goal.y, kind, damage, radius, duration, age: 0 });
}

function hitEnemySpell(run, spell, combat) {
  for (const unit of run.defenses) {
    if (unit.hp <= 0 || !unit.maxHp) continue;
    if (Math.abs(unit.x - spell.toX) <= spell.radius) damageUnit(run, unit, spell.damage);
  }
  if (Math.abs(combat.gate - spell.toX) <= spell.radius) {
    run.watch.breach = true;
    run.wounds += spell.damage;
    run.hp = Math.max(0, run.hp - spell.damage);
    combat.effect(run, combat.gate, 158, "breach", 14, 0.4);
  }
}

function hitFriendlySpell(run, spell, combat) {
  for (const enemy of [...run.enemies]) {
    if (enemy.hp <= 0) continue;
    const distance = Math.hypot(enemy.x - spell.toX, combat.enemyY(enemy, run.time) - spell.toY);
    if (distance <= spell.radius + enemy.radius) combat.hurt(run, enemy, spell.damage, "magic");
  }
}

export function tickSpells(run, dt, combat) {
  for (const spell of run.spells) {
    if (spell.intercepted) continue;
    spell.age += dt;
    if (spell.age < spell.duration) continue;
    combat.effect(run, spell.toX, spell.toY, spell.kind, spell.radius, 0.46);
    if (spell.kind === "enemySpell") hitEnemySpell(run, spell, combat);
    else hitFriendlySpell(run, spell, combat);
  }
  run.spells = run.spells.filter((spell) => !spell.intercepted && spell.age < spell.duration);
}
