import { GATE } from "./field.js";
import { damageUnit, resonate } from "./company.js";
import { has } from "./expedition.js";

export function startEvents(run) {
  run.escort = ["refugees", "caravan"].includes(run.event) ? { x: 124, hp: 3, wait: 0, saved: false } : null;
  run.eventLog = "";
  run.elapsed = 0;
}
export function tickEvents(run, dt) {
  run.elapsed += dt;
  run.fury = Math.max(0, run.fury - dt);
  run.bellFlash = Math.max(0, run.bellFlash - dt);
  run.defenses = run.defenses.filter((u) => {
    if (!u.spirit) return true;
    u.spirit -= dt;
    return u.spirit > 0;
  });
  const cart = run.escort;
  if (!cart || cart.saved || !cart.hp) return;
  cart.x += dt * 29;
  cart.wait -= dt;
  if (cart.wait <= 0 && run.enemies.some((e) => e.hp > 0 && !e.dig && Math.abs(e.x - cart.x) < 28)) {
    cart.wait = 1.1;
    if (!--cart.hp) {
      run.eventLog = "roadLost";
      return;
    }
  }
  if (cart.x >= GATE || (run.spawned === run.stage.roster.length && !run.enemies.length)) {
    cart.saved = true;
    run.rescues++;
    run.score += 450;
    if (run.event === "caravan") {
      run.coins += 18;
      run.ammo += 6;
      run.eventLog = "wagonSaved";
    } else {
      run.hp = Math.min(run.maxHp, run.hp + 12);
      run.eventLog = "peopleSaved";
    }
  }
}
export function special(run, e, dt) {
  if (e.dig > 0) {
    e.dig = Math.max(0, e.dig - dt);
    return true;
  }
  if (e.frozen > 0) {
    e.frozen = Math.max(0, e.frozen - dt);
    return true;
  }
  if (e.kind === "harpy" && !e.slow && !e.snatch) {
    const u = run.defenses.find(
      (u) => u.name && u.maxHp && !u.resting && !u.captor && !u.spirit && u.hp > 0 && Math.abs(e.x - u.x) < 22,
    );
    if (u) {
      u.captor = e.id + 1;
      e.snatch = true;
    }
  }
  if (e.kind === "ram" && !e.slow && !e.battered && e.x > 45) {
    const wall = run.defenses.find((u) => u.kind === "barricade" && u.hp > 0 && Math.abs(u.x - e.x) < 38);
    if (wall) {
      damageUnit(run, wall, 32);
      e.battered = true;
      e.frozen = 0.7;
      run.effects.push({ kind: "clash", x: e.x, y: 165, radius: 31, life: 0.4, duration: 0.4 });
    }
  }
  if (e.kind === "leech" && e.x > 160 && !e.drained && !e.slow) {
    e.drained = true;
    const amount = Math.min(18, run.resonance);
    run.resonance -= amount;
    e.hp = Math.min(e.maxHp, e.hp + amount);
  }
  return false;
}
export function onSlain(run, e, combat) {
  if (e.snatch)
    for (const u of run.defenses)
      if (u.captor === e.id + 1) {
        u.captor = null;
        u.x = e.x;
      }
  if (e.kind === "spore" || e.kind === "cinderling") {
    const radius = e.kind === "spore" ? 65 : 38;
    combat.effect(run, e.x, 164, "fire", radius, 0.54);
    for (const u of run.defenses) if (Math.abs(u.x - e.x) < radius) damageUnit(run, u, 8);
  }
  const crash = e.altitude && !e.boss;
  if (crash && has(run, "salvage")) run.coins += 3;
  const cold = has(run, "winter") && e.slow > 0;
  const fire = has(run, "spark") && e.burnLeft > 0;
  if (crash || cold || fire) {
    combat.effect(run, e.x, 165, cold ? "frost" : "stone", 43, 0.44);
    for (const other of [...run.enemies]) {
      if (other.hp <= 0 || Math.abs(e.x - other.x) > 43) continue;
      if (cold) {
        other.slow = 2;
        if (!other.boss) other.frozen = 1.2;
      }
      if (fire || (crash && !other.altitude)) combat.hurt(run, other, fire ? 4 : 3, "impact");
    }
  }
}
export function weakSpot(e, y) {
  const leg = e.kind === "titan" && !e.lame && e.plate <= 0;
  const wing = e.kind === "wyrm" && e.wings > 0;
  return { x: e.x + (wing ? -10 : 0), y: y + (leg ? 12 : wing ? -9 : -e.radius * 0.64), r: e.boss ? 7 : 4 };
}
export function precision(run, e, arrow, y, combat) {
  const spot = weakSpot(e, y);
  const atX = arrow.y + ((spot.x - arrow.x) * arrow.vy) / (arrow.vx || -1);
  const weak = Math.abs(atX - spot.y) <= spot.r;
  if (weak) {
    if (e.kind === "king") e.crowned = false;
    if (e.kind === "titan") {
      if (e.plate > 0) e.plate--;
      else {
        e.lame = true;
        if (e.bossCast?.move === "vault") e.bossCast = null;
      }
    }
    if (e.wings > 0 && !--e.wings) {
      e.altitude = 0;
      e.slow = 2.5;
    }
    combat.effect(run, spot.x, spot.y, "perfect", 13, 0.45);
  }
  if (!arrow.scored) {
    arrow.scored = true;
    run.hits++;
    run.longest = Math.max(run.longest, ++run.streak);
    if (arrow.perfect) run.perfect++;
    resonate(run, 4 + Math.min(6, run.streak) + (weak ? 8 : 0) + (arrow.perfect ? 8 : 0));
    run.score += Math.min(10, run.streak) * 5 + (weak ? 30 : 0) + (arrow.perfect ? 20 : 0);
    if (arrow.perfect && has(run, "tide")) {
      for (const key in run.areaWait) run.areaWait[key] = Math.max(0, run.areaWait[key] - 1);
    }
  }
  return (weak ? (has(run, "hunter") ? 8 : 3) : 0) + (arrow.perfect ? 2 : 0);
}
export function intercept(run, a, combat) {
  if (a.source !== "player") return false;
  const close = (x, y) => Math.hypot(x - a.x, y - a.y) < 15;
  for (const e of run.enemies)
    if (e.hp > 0 && e.cloud && close(e.cloud.x, e.cloud.y)) {
      combat.effect(run, e.cloud.x, e.cloud.y, "stormStrike", 28, 0.5);
      e.cloud = null;
      e.bossCast = null;
      e.bossWait = 3.5;
      for (const foe of [...run.enemies]) if (Math.abs(foe.x - e.x) < 93) combat.hurt(run, foe, 12, "magic");
      return reward(run, a);
    }
  for (const s of run.spells) {
    if (s.kind !== "enemySpell" || s.intercepted) continue;
    const t = s.age / s.duration,
      x = s.x + (s.toX - s.x) * t,
      y = s.y + (s.toY - s.y) * t - 12 * Math.sin(t * Math.PI);
    if (!close(x, y)) continue;
    s.intercepted = true;
    combat.effect(run, x, y, "perfect", 21, 0.6);
    return reward(run, a);
  }
  return false;
}
function reward(run, a) {
  if (!a.scored) run.hits++;
  a.scored = true;
  run.deflections++;
  run.score += 125;
  resonate(run, 28);
  return true;
}
