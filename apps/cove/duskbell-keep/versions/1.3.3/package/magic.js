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
  if (!arrow.element) return;
  const y = combat.enemyY(enemy, run.time);
  if (arrow.element === "flame" || arrow.element === "frost" || arrow.element === "lightning") {
    const kind = {flame:"flameImpact", frost:"frostImpact", lightning:"lightningImpact"}[arrow.element];
    combat.effect(run,enemy.x,y,kind,enemy.radius+9,.42);
  }
  if (arrow.element === "flame" && enemy.hp > 0) {
    if (!enemy.burnLeft) enemy.burnWait = .68;
    enemy.burnLeft = 2.6;

  } else if (arrow.element === "frost" && enemy.hp > 0) {
    enemy.slow = Math.max(2.4, enemy.slow);

  } else if (arrow.element === "lightning" && !run.arcedVolleys.has(arrow.volley)) {
    let neighbor, distance = 46;
    for (const target of run.enemies) {
      if (target === enemy || target.hp <= 0) continue;
      const gap = Math.hypot(target.x - enemy.x, combat.enemyY(target, run.time) - y);
      if (gap >= distance) continue;
      neighbor = target;
      distance = gap;
    }
    if (!neighbor) return;
    run.arcedVolleys.add(arrow.volley);
    linkEffect(run, { x: enemy.x, y }, { x: neighbor.x, y: combat.enemyY(neighbor, run.time) }, "lightning", combat.effect);
    combat.hurt(run, neighbor, 3, "magic");
  }
}

export function linkEffect(run, origin, target, kind, effect) {
  effect(run, origin.x, origin.y, kind, 0, .38);
  Object.assign(run.effects.at(-1), { toX: target.x, toY: target.y });
}

export function launchSpell(run, { x, y }, goal, kind, damage, radius, duration) {
  run.spells.push({ x, y, toX: goal.x, toY: goal.y, kind, damage, radius, duration, age: 0 });
}

function hitEnemySpell(run, spell, combat) {
  for (const unit of run.defenses) {
    if (unit.hp <= 0 || !unit.maxHp) continue;
    if (Math.abs(unit.x - spell.toX) <= spell.radius) unit.hp -= spell.damage;
  }
  if (Math.abs(combat.gate - spell.toX) <= spell.radius) {
    run.hp = Math.max(0, run.hp - spell.damage);
    combat.effect(run, combat.gate, 158, "breach", 14, .4);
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
    spell.age += dt;
    if (spell.age < spell.duration) continue;
    combat.effect(run, spell.toX, spell.toY, spell.kind, spell.radius, .46);
    if (spell.kind === "enemySpell") hitEnemySpell(run, spell, combat);
    else hitFriendlySpell(run, spell, combat);
  }
  run.spells = run.spells.filter(spell => spell.age < spell.duration);
}
