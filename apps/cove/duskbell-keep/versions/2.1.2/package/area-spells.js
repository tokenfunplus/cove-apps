export const AREA_SPELLS = {
  frost: { key: "frost", code: "KeyF", cooldown: 8, radius: (rune) => 45 + rune * 10 },
  hurricane: { key: "hurricane", code: "KeyH", cooldown: 11, radius: (rune) => 54 + rune * 6 },
  storm: { key: "storm", code: "KeyT", cooldown: 14, radius: (rune) => 57 + rune * 7 },
};

export function castArea(run, kind, combat) {
  if (run.phase !== "battle" || !Object.hasOwn(AREA_SPELLS, kind) || run.areaWait[kind] > 0) return false;
  const spec = AREA_SPELLS[kind],
    radius = spec.radius(run.levels.rune);
  const { x, y } = run.aim;
  run.casts++;
  run.watch.used.add(kind);
  run.areaWait[kind] = spec.cooldown;
  combat.effect(run, x, y, kind, radius, kind === "storm" ? 2 : 0.72);

  if (kind === "storm") {
    run.storms.push({ x, y, radius, wait: 0.14, strikes: 3, step: 0 });
    return true;
  }
  for (const enemy of [...run.enemies]) {
    if (enemy.hp <= 0 || Math.hypot(enemy.x - x, combat.enemyY(enemy, run.time) - y) > radius + enemy.radius)
      continue;
    if (kind === "frost") {
      enemy.slow = run.castle === "reed" ? 4 : 3;
      combat.hurt(run, enemy, 1 + run.levels.rune + (enemy.frostWeak ? 3 : 0), "frost");
    } else {
      if (!enemy.boss)
        enemy.x = Math.max(-enemy.radius, enemy.x - (enemy.large ? 13 : 35 + run.levels.rune * 3));
      enemy.gust = 1.35;
      combat.hurt(run, enemy, 1 + Math.ceil(run.levels.rune / 2), "magic");
    }
  }
  run.enemies = run.enemies.filter((enemy) => enemy.hp > 0);
  return true;
}

export function tickArea(run, dt, combat) {
  for (const kind of Object.keys(AREA_SPELLS)) run.areaWait[kind] = Math.max(0, run.areaWait[kind] - dt);
  for (const cloud of run.storms) {
    cloud.wait -= dt;
    if (cloud.wait > 0) continue;
    const hits = run.enemies.filter(
      (enemy) =>
        enemy.hp > 0 &&
        Math.hypot(enemy.x - cloud.x, combat.enemyY(enemy, run.time) - cloud.y) <= cloud.radius + enemy.radius,
    );
    for (const enemy of hits) {
      combat.effect(run, enemy.x, combat.enemyY(enemy, run.time), "stormStrike", enemy.radius + 7, 0.34);
      combat.hurt(run, enemy, (run.weather === "rain" ? 3 : 1) + Math.ceil(run.levels.rune / 2), "magic");
    }
    if (!hits.length) combat.effect(run, cloud.x + (cloud.step - 1) * 14, cloud.y, "stormStrike", 12, 0.3);
    cloud.wait += 0.56;
    cloud.strikes--;
    cloud.step++;
  }
  run.storms = run.storms.filter((cloud) => cloud.strikes > 0);
}
