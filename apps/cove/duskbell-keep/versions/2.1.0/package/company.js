import { built, has } from "./expedition.js";
import english from "./watch-en.js";
export const { PEOPLE, ORDERS } = english;
export function loyal(run, kind) {
  return run.bonds[kind] === 3;
}
export function speak(run, kind, answer) {
  if (run.phase !== "camp" || run.promise || !Object.hasOwn(PEOPLE, kind)) return false;
  if (!["promise", "rest", "raid"].includes(answer)) return false;
  run.promise = { kind, answer };
  if (answer === "rest") {
    for (const u of run.defenses) if (u.kind === kind && u.maxHp) u.hp = u.maxHp;
    run.hp = Math.min(run.maxHp, run.hp + 5);
  }
  if (answer === "raid") {
    run.coins += 10;
    run.bonds[kind] = Math.max(0, (run.bonds[kind] ?? 0) - 1);
    const rival = kind === "priest" ? "cavalry" : "priest";
    run.bonds[rival] = Math.max(0, (run.bonds[rival] ?? 0) - 1);
  }
  return true;
}
export function beginWatch(run) {
  run.watch = {
    hp: run.hp,
    kills: run.kills,
    perfect: run.perfect,
    losses: run.losses,
    used: new Set(),
    priest: run.defenses.some((u) => u.kind === "priest"),
  };
  for (const unit of run.defenses) {
    unit.resting = run.promise?.answer === "rest" && run.promise.kind === unit.kind;
  }
}
export function finishWatch(run) {
  const { watch, promise } = run;
  const fallen = run.losses - watch.losses;
  const promises = {
    archer: run.perfect - watch.perfect >= 3,
    infantry: run.hp >= watch.hp && !watch.breach,
    cavalry: watch.priest,
    priest: !fallen,
    mage: watch.used.size === 3,
  };

  let result = "";
  if (promise?.answer === "promise") {
    const k = promise.kind,
      kept = promises[k] && run.phase !== "lost";
    run.bonds[k] = Math.min(3, Math.max(0, (run.bonds[k] ?? 0) + (kept ? 1 : -1)));
    if (kept) {
      run.coins += 6;
      if (k === "cavalry" || k === "priest") {
        const friend = k === "cavalry" ? "priest" : "cavalry";
        run.bonds[friend] = Math.min(3, (run.bonds[friend] ?? 0) + 1);
      }
    }
    result = kept ? "kept" : "broken";
  } else if (promise) result = promise.answer === "raid" ? "raided" : "rested";
  run.meeting = {
    castle: run.castle,
    kills: run.kills - watch.kills,
    fallen,
    last: fallen ? run.fallen.at(-1).name : null,
    kind: promise?.kind ?? null,
    result,
  };
  run.promise = null;
  for (const u of run.defenses) {
    const served = !u.resting;
    u.resting = false;
    if (served && u.name && !u.spirit && ++u.watches === 3) {
      u.veteran = true;
      if (u.maxHp) {
        u.hp += 10;
        u.maxHp += 10;
      }
    }
  }
}
export function enlist(run, u) {
  run.recruits++;
  if (!PEOPLE[u.kind]) return;
  const names = english.soldiers;
  const id = run.veteranId++;
  u.name = names[id % names.length] + (id >= names.length ? " " + (1 + Math.floor(id / names.length)) : "");
  u.watches = built(run, "yard") ? 1 : 0;
}
export function damageUnit(run, unit, amount) {
  if (unit.spirit || unit.resting || unit.captor || !unit.maxHp) return;
  if (unit.kind === "infantry") {
    if (run.orders.shields) amount = Math.ceil(amount * 0.35);
    if (loyal(run, "infantry")) amount = Math.max(1, amount - 3);
  }
  if (run.castle === "iron" && unit.kind === "barricade") amount = Math.ceil(amount / 2);
  const block = Math.min(unit.shield ?? 0, amount);
  unit.shield = (unit.shield ?? 0) - block;
  unit.hp -= amount - block;
}
function ghost(run, u, duration) {
  run.defenses.push({
    ...u,
    hp: 1,
    maxHp: 1,
    spirit: duration,
    shield: 0,
    captor: null,
    cooldown: 0,
    resting: false,
  });
}
export function casualties(run) {
  const lost = run.defenses.filter((u) => u.hp <= 0 && u.name && !u.spirit);
  run.defenses = run.defenses.filter((u) => u.hp > 0);
  for (const u of lost) {
    run.losses++;
    run.fallen.push({ ...u, wave: run.wave });
    if (run.fallen.length > 80) run.fallen.shift();
    if (has(run, "ghosts")) ghost(run, u, 10);
  }
}
export function revive(run) {
  const last = run.fallen.at(-1);
  if (
    !last ||
    last.revived ||
    !built(run, "chapel") ||
    !run.forks.length ||
    run.defenses.some((u) => u.kind === last.kind && u.slot === last.slot)
  )
    return;
  last.revived = true;
  run.defenses.push({ ...last, x: last.post, hp: last.maxHp, captor: null, resting: false });
}
export function order(run, key) {
  if (run.phase !== "battle" || !Object.hasOwn(ORDERS, key)) return false;
  run.orders[key] = !run.orders[key];
  if (key === "reserve" && !run.orders.reserve) {
    for (const u of run.defenses)
      if (u.kind === "cavalry") {
        u.travel = 35;
        u.cooldown = 0;
      }
  }
  return true;
}
export function resonate(run, n) {
  if (!run.enemies.some((e) => e.hp > 0 && e.kind === "silencer" && e.x > 30 && !e.slow))
    run.resonance = Math.min(100, run.resonance + n);
}
export function ring(run) {
  if (
    run.phase !== "battle" ||
    run.resonance < 100 ||
    (run.bell === "souls" && !run.fallen.some((u) => !u.revived))
  )
    return false;
  run.tolls++;
  run.resonance = has(run, "echo") ? 30 : 0;
  run.bellFlash = 1.6;
  run.effects.push({ kind: "toll", x: 693, y: 65, radius: 80, life: 1.6, duration: 1.6 });
  if (run.bell === "war") run.fury = 8;
  if (run.bell === "ice")
    for (const e of run.enemies) {
      if (!e.boss) e.frozen = 5;
      e.slow = e.boss ? 1.4 : 5;
      e.cast = e.bossCast = e.cloud = null;
      e.bossWait = 2.4;
    }
  if (run.bell === "dawn") {
    run.hp = Math.min(run.maxHp, run.hp + 22);
    for (const u of run.defenses) if (u.maxHp) u.hp = u.maxHp;
  }
  if (run.bell === "souls") for (const u of run.fallen.filter((u) => !u.revived).slice(-6)) ghost(run, u, 12);
  return true;
}
