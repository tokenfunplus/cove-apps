import assert from "node:assert/strict";
import test from "node:test";
import { choose, language, tr } from "../apps/cove/vale/versions/0.1.17/package/locale.js";
import menus from "../apps/cove/vale/versions/0.1.17/package/locale-ui.js";
import field from "../apps/cove/vale/versions/0.1.17/package/locale-battle.js";
import factions from "../apps/cove/vale/versions/0.1.17/package/locale-factions.js";
import roster from "../apps/cove/vale/versions/0.1.17/package/locale-units.js";
import { autoSite, produce } from "../apps/cove/vale/versions/0.1.17/package/economy.js";
import { spellColor, spellDuration } from "../apps/cove/vale/versions/0.1.17/package/spells-fx.js";
import { clickPlan } from "../apps/cove/vale/versions/0.1.17/package/input.js";
import { availableWorker } from "../apps/cove/vale/versions/0.1.17/package/hud.js";
import {
  createGame,
  step,
  command,
  defs,
  definition,
  heroPools,
  eliteKinds,
  heroes,
  races,
  canBuild,
  spells,
  visible,
} from "../apps/cove/vale/versions/0.1.17/package/engine.js";
import { starts, camps, walkable, riverX, bridges } from "../apps/cove/vale/versions/0.1.17/package/map.js";

const units = (g, kind, team = 0) => g.entities.filter((e) => e.team === team && e.kind === kind);
const first = (g, kind, team) => units(g, kind, team)[0];
const army = (g) =>
  g.entities.filter((e) => e.team === 0 && e.speed && e.kind !== "worker").map((e) => e.id);
const issue = (g, e, action, arg) => assert.equal(command(g, [e.id], action, arg), null);
const factionRoles = [
  "worker",
  "guard",
  "archer",
  "siege",
  "keep",
  "barracks",
  "house",
  "tower",
  "forge",
  "outpost",
];

test("menu, roster and battle messages switch languages without changing their source", () => {
  const original = "Auto build House";
  try {
    for (const [index, locale] of ["zh-CN", "ja-JP", "ko-KR"].entries()) {
      choose(locale);
      assert.equal(language(), locale.slice(0, 2));
      for (const table of [menus, field, roster, factions]) {
        for (const [key, values] of Object.entries(table)) {
          assert.ok(values[index]?.trim(), key);
          assert.equal(tr(key), values[index], key);
        }
      }
      assert.equal(tr(original), ["自动建造民居", "民家を自動建設", "민가 자동 건설"][index]);
      const names = new Set();
      for (const race of races.keys()) {
        for (const role of factionRoles) {
          const d = definition(race, role);
          assert.equal(tr(d.name), factions[d.name][index]);
          assert.notEqual(tr(d.desc), d.desc);
          names.add(tr(d.name));
          const notice = d.building ? d.name + " complete." : d.name + " ready.";
          assert.ok(tr(notice).includes(tr(d.name)), notice);
          assert.ok(!tr(notice).includes(d.name), notice);
        }
        const forge = definition(race, "forge").name;
        assert.equal(tr("Requires · " + forge), factions.Requires[index] + " · " + tr(forge));
      }
      assert.equal(names.size, races.length * factionRoles.length);
      assert.match(tr("Need 27 more timber"), /27/);
      assert.ok(tr("Need 27 more timber").includes(field.timber[index]));
    }
    choose("fr-FR");
    assert.equal(language(), "en");
    assert.equal(tr(original), original);
  } finally {
    choose("en");
  }
});

test("each faction has four exclusive heroes and both players start with legal rosters", () => {
  assert.deepEqual(heroPools, [
    [0, 6, 10, 11],
    [1, 4, 12, 13],
    [5, 7, 14, 15],
    [3, 8, 16, 17],
    [2, 9, 18, 19],
  ]);
  assert.deepEqual(
    heroPools.flat().sort((a, b) => a - b),
    Array.from(heroes.keys()),
  );
  for (const [race, pool] of heroPools.entries()) {
    assert.equal(createGame({ race }).sides[0].hero, pool[0]);
    for (const hero of pool) {
      const side = createGame({ hero }).sides[0];
      assert.equal(side.race, race);
      assert.equal(side.hero, hero);
    }
    for (const hero of heroes.keys()) {
      const g = createGame({ race, hero });
      const [player, rival] = g.sides;
      assert.equal(player.race, race);
      assert.equal(player.hero, pool.includes(hero) ? hero : pool[0]);
      assert.ok(heroPools[rival.race].includes(rival.hero));
      for (const [team, s] of g.sides.entries()) {
        const h = first(g, "hero", team);
        assert.ok(h.hp > 0 && h.damage > 0 && h.range > 0);
        assert.equal(first(g, "keep", team).maxHp, definition(s.race, "keep").hp);
        assert.equal(first(g, "guard", team).speed, definition(s.race, "guard").speed);
      }
    }
  }
});

test("an older mixed-roster save keeps its original hero and spellbook", () => {
  const g = createGame({ race: 1 });
  // Version 0.1.3 allowed the Sylvan player to select Vesper.
  g.sides[0].hero = 2;
  const resumed = JSON.parse(JSON.stringify(g));
  const h = first(resumed, "hero");
  issue(resumed, h, "cast", { slot: 0, x: h.x, z: h.z });
  assert.equal(h.castEffect, "fire");
  step(resumed, 1);
  assert.equal(resumed.sides[0].hero, 2);
  assert.equal(resumed.sides[0].race, 1);
  assert.ok(resumed.fx.some((f) => f.kind === "spell" && f.effect === "fire"));
});

test("all faction purchases charge the displayed price and reject underpayment", () => {
  for (const role of factionRoles) {
    const options = races.map((_, race) => definition(race, role));
    assert.equal(new Set(options.map((d) => d.name)).size, races.length, role);
    assert.ok(
      new Set(options.map((d) => [d.hp, d.damage, d.range, d.speed, d.time, d.gold, d.wood].join("/")))
        .size > 1,
      role,
    );
    if (role === "keep") continue;
    for (const [race, d] of options.entries()) {
      const g = createGame({ race }),
        s = g.sides[0],
        site = d.building ? autoSite(g, role) : undefined;
      const source = first(g, d.building ? "worker" : role === "worker" ? "keep" : "barracks");
      const order = () =>
        d.building
          ? command(g, [source.id], "build", { kind: role, ...site })
          : command(g, [source.id], "train", role);
      const before = units(g, role).length;
      for (const key of ["gold", "wood"]) {
        if (!d[key]) continue;
        s.gold = d.gold;
        s.wood = d.wood;
        s[key]--;
        const funds = [s.gold, s.wood, s.used];
        assert.match(order(), key === "gold" ? /gold/ : /timber/, d.name);
        assert.ok(produce(g, role, site).error, d.name);
        assert.deepEqual([s.gold, s.wood, s.used], funds);
        assert.equal(units(g, role).length, before);
        assert.equal(source.queue.length, 0);
      }
      s.gold = d.gold;
      s.wood = d.wood;
      const used = s.used;
      const purchase = produce(g, role, site);
      assert.equal(purchase.error, null, d.name);
      assert.deepEqual([s.gold, s.wood, s.used], [0, 0, used + d.supply]);
      if (d.building) {
        const structure = units(g, role).at(-1);
        assert.equal(structure.progress, 0);
        assert.equal(structure.maxHp, d.hp);
        // Move directly to the foundation to measure build time without pathfinding.
        Object.assign(purchase.worker, { x: site.x, z: site.z + d.r + 0.75 });
        step(g, 1 / 30);
        assert.ok(Math.abs(structure.progress - 1 / (30 * d.time)) < 1e-9, d.name);
      } else {
        assert.equal(source.queue[0].kind, role);
        step(g, d.time - 1 / 30);
        assert.equal(units(g, role).length, before, d.name);
        step(g, 1 / 30);
        assert.equal(units(g, role).length, before + 1, d.name);
        assert.equal(units(g, role).at(-1).speed, d.speed, d.name);
      }
    }
  }
});

test("each faction applies its signature attack from both its tower and its specialist", () => {
  const cases = [
    ["guard", "radiance"],
    ["archer", "fork"],
    ["guard", "sear"],
    ["archer", "rime"],
    ["guard", "harvest"],
  ];
  for (const [race, [specialist, trait]] of cases.entries()) {
    const base = createGame({ race });
    assert.equal(produce(base, "tower", { x: 15, z: 46 }).error, null);
    if (specialist === "archer") assert.equal(produce(base, specialist).error, null);
    step(base, definition(race, "tower").time + 5);
    assert.equal(first(base, "tower").progress, 1);
    for (const role of [specialist, "tower"]) {
      const g = structuredClone(base),
        source = first(g, role),
        ally = units(g, "guard")[1];
      const [target, neighbor] = units(g, "wolf", 2);
      // Isolate the attack trait from the wolves’ camp leash.
      for (const dummy of [target, neighbor]) delete dummy.camp;
      const label = definition(race, role).name;
      assert.equal(definition(race, role).trait, trait);
      // Stun bystanders for one swing so no other attacks affect the measurements.
      const x = source.range > 2 ? 37.5 : 35.55;
      Object.assign(source, {
        x: 34,
        z: 32,
        hp: source.maxHp - 12,
        order: "hold",
        focus: null,
        attackTime: -100,
      });
      Object.assign(ally, { x: 34, z: 35, hp: ally.maxHp - 40, stun: g.time + 1 });
      Object.assign(target, { x, z: 32, hp: 60, stun: g.time + 1 });
      Object.assign(neighbor, { x: x + 2, z: 32, stun: g.time + 1 });
      const previous = source.hp;
      step(g, 0.7);
      const hit = trait === "sear" ? Math.round(source.damage * 1.5) : source.damage;
      assert.equal(target.hp, 60 - hit, label);
      assert.equal(ally.hp, ally.maxHp - 40 + (trait === "radiance" ? 4 : 0), label);
      assert.equal(neighbor.hp, neighbor.maxHp - (trait === "fork" ? Math.round(hit * 0.35) : 0), label);
      assert.equal(target.slow, trait === "rime" ? target.hitTime + 1.5 : undefined, label);
      assert.equal(source.hp, previous + (trait === "harvest" ? hit * 0.38 : 0), label);
    }
  }
});

test("resources leave the node before they enter the treasury, and both sides work", () => {
  const g = createGame(),
    player = g.sides[0];
  const mine = first(g, "mine", 2),
    gold = player.gold,
    wood = player.wood;
  step(g, 4);
  const cargo = units(g, "worker")
    .filter((e) => e.goods === "gold")
    .reduce((n, e) => n + e.cargo, 0);
  assert.ok(cargo > 0);
  assert.equal(mine.maxHp - mine.hp, cargo);
  assert.equal(player.gold, gold);
  step(g, 3);
  assert.equal(player.gold - gold, mine.maxHp - mine.hp);
  assert.ok(player.wood > wood);
  const enemyMine = units(g, "mine", 2)[1];
  assert.ok(enemyMine.hp < enemyMine.maxHp);
  const enemy = units(g, "worker", 1).find((e) => e.order === "gather");
  assert.ok(command(g, [enemy.id], "stop"));
  assert.equal(enemy.order, "gather");
});

test("production reserves supply, rejects excess without payment and honors rally orders", () => {
  const g = createGame(),
    s = g.sides[0],
    b = first(g, "barracks"),
    before = s.used;
  issue(g, b, "rally", { x: 29, z: 58 });
  issue(g, b, "train", "archer");
  issue(g, b, "train", "guard");
  assert.equal(s.used, before + defs.guard.supply + defs.archer.supply);
  const gold = s.gold,
    wood = s.wood;
  assert.match(command(g, [b.id], "train", "guard"), /supply/);
  assert.deepEqual([s.gold, s.wood], [gold, wood]);
  step(g, defs.archer.time);
  const archer = first(g, "archer");
  assert.deepEqual(archer.dest, b.rally);
  assert.equal(b.queue.length, 1);
  step(g, defs.guard.time);
  assert.equal(b.queue.length, 0);
  assert.equal(units(g, "guard").length, 3);
  assert.equal(s.used, s.cap);
});

test("a second worker can finish a paused structure, and a completed forge upgrades the army", () => {
  const g = createGame(),
    s = g.sides[0],
    [a, b] = units(g, "worker");
  const initial = s.cap;
  for (const p of [starts[0], starts[1], { x: 45, z: 31 }]) {
    assert.ok(canBuild(g, "house", p.x, p.z));
  }
  issue(g, a, "build", { kind: "house", x: 15, z: 46 });
  const house = first(g, "house");
  step(g, 4);
  const checkpoint = house.progress;
  assert.ok(checkpoint > 0 && checkpoint < 1);
  assert.equal(s.cap, initial);
  issue(g, a, "stop");
  step(g, 8);
  assert.equal(house.progress, checkpoint);
  issue(g, b, "target", house.id);
  step(g, 13);
  assert.equal(house.progress, 1);
  assert.equal(house.hp, house.maxHp);
  assert.equal(s.cap, initial + defs.house.cap);

  issue(g, b, "build", { kind: "forge", x: 23, z: 49 });
  const forge = first(g, "forge");
  assert.ok(command(g, [forge.id], "upgrade"));
  step(g, 26);
  const guard = first(g, "guard"),
    previous = guard.damage;
  issue(g, forge, "upgrade");
  step(g, defs.upgrade.time);
  assert.equal(s.upgrade, 1);
  assert.ok(guard.damage > previous);
});

test("orders find a bridge and reveal terrain even if the direct path crosses the river", () => {
  const g = createGame(),
    h = first(g, "hero"),
    goal = { x: 64, z: 45 };
  assert.ok(!visible(g, goal.x, goal.z));
  issue(g, h, "move", goal);
  let crossed = false;
  for (let i = 0; i < 280; i++) {
    step(g, 0.05);
    assert.ok(walkable(h.x, h.z));
    if (Math.abs(riverX(h.z) - h.x) < 1) {
      crossed = true;
      assert.ok(bridges.some((z) => Math.abs(h.z - z) < 2.7));
    }
  }
  assert.ok(crossed);
  assert.ok(Math.hypot(h.x - goal.x, h.z - goal.z) < 1);
  assert.ok(visible(g, goal.x, goal.z));
});

test("creeping earns loot and spell levels for each hero, and validation never spends mana", () => {
  for (const hero of heroes.keys()) {
    const g = createGame({ hero }),
      h = first(g, "hero");
    const mana = h.mana;
    assert.ok(command(g, [h.id], "cast", { slot: 1 }));
    if (spells[hero][0].range) assert.ok(command(g, [h.id], "cast", { slot: 0, ...starts[1] }));
    assert.equal(h.mana, mana);
    assert.equal(command(g, army(g), "attackMove", camps[0]), null);
    step(g, 12);
    assert.equal(g.sides[0].camps, 1);
    assert.equal(g.sides[0].relics.length, 1);
    assert.equal(h.level, 2);
    issue(g, h, "cast", { slot: 1, x: h.x, z: h.z });
    assert.equal(h.mana, mana + 22 - spells[hero][1].mana);
    assert.ok(h.cooldowns[1] > 0);
    assert.ok(command(g, [h.id], "cast", { slot: 1 }));
    assert.ok(command(g, [h.id], "cast", { slot: 3, x: h.x, z: h.z }));
  }
});

test("JSON saves retain deterministic routes, queues, battles and enemy plans", () => {
  const g = createGame({ hero: 4, race: 1, difficulty: 2 });
  issue(g, first(g, "barracks"), "train", "siege");
  assert.equal(command(g, army(g), "attackMove", camps[2]), null);
  step(g, 5);
  const resumed = JSON.parse(JSON.stringify(g));
  step(g, 45);
  step(resumed, 45);
  assert.deepEqual(resumed, g);
});

test("a defeated champion returns at the keep without consuming extra supply", () => {
  const g = createGame(),
    h = first(g, "hero"),
    s = g.sides[0];
  const used = s.used;
  assert.equal(command(g, army(g), "attackMove", camps[0]), null);
  step(g, 12);
  assert.equal(h.level, 2);
  issue(g, h, "move", starts[1]);
  for (let i = 0; i < 40 && !s.respawn; i++) step(g, 1);
  assert.ok(s.respawn > 0);
  assert.equal(first(g, "hero"), undefined);
  assert.equal(s.used, used);
  step(g, s.respawn + 0.2);
  const returned = first(g, "hero");
  assert.notEqual(returned.id, h.id);
  assert.equal(returned.level, h.level);
  assert.equal(returned.xp, h.xp);
  assert.equal(returned.hp, returned.maxHp);
  assert.equal(s.used, used);
});

test("an unattended keep falls to a rival that gathers, builds, trains and clears a camp", () => {
  const g = createGame();
  step(g, 90);
  assert.ok(first(g, "house", 1));
  assert.ok(first(g, "tower", 1));
  assert.ok(first(g, "archer", 1));
  assert.ok(g.sides[1].camps > 0);
  step(g, 39);
  const mine = units(g, "mine", 2)[3];
  assert.equal(first(g, "outpost", 1).progress, 1);
  assert.ok(mine.hp < mine.maxHp);
  assert.ok(units(g, "worker", 1).some((e) => e.target === mine.id));
  step(g, 250);
  assert.equal(g.winner, 1);
  assert.ok(g.ai.waves > 0);
  const finished = structuredClone(g);
  step(g, 12);
  assert.ok(command(g, army(g), "move", starts[1]));
  assert.deepEqual(g, finished);
});

test("refresh rate does not change movement or harvesting", () => {
  const fast = createGame(),
    slow = createGame();
  for (let i = 0; i < 120 * 12; i++) step(fast, 1 / 120);
  for (let i = 0; i < 30 * 12; i++) step(slow, 1 / 30);
  assert.deepEqual(slow, fast);
});

test("a full skirmish can be won through regular orders without editing game state", () => {
  const g = createGame(),
    s = g.sides[0],
    barracks = first(g, "barracks"),
    keep = first(g, "keep");
  const sites = [
    [14, 46],
    [20, 61],
    [26, 56],
    [10, 52],
    [25, 61],
    [26, 49],
  ];
  const march = new Map([
    [0, camps[0]],
    [20, camps[2]],
    [45, camps[4]],
    [69, { x: 20, z: 50 }],
    // Defend the forge while promoting, then counterattack before tier III reinforcements.
    [90, { x: 24, z: 47 }],
    [150, starts[1]],
    [180, starts[1]],
    [205, starts[1]],
  ]);
  const roster = ["archer", "guard", "siege"];
  let trained = 0;
  for (let t = 0; t < 260 && g.winner === null; t++) {
    if (t === 80) issue(g, units(g, "worker")[4], "build", { kind: "forge", x: 24, z: 48 });
    if (t % 2 === 0) {
      const workers = units(g, "worker"),
        h = first(g, "hero"),
        forge = first(g, "forge");
      if (forge?.progress === 1 && s.tier === 1 && !keep.queue.length)
        issue(g, keep, "research", "bulwark");
      if (forge && !forge.queue.length && s.gold > 230) command(g, [forge.id], "upgrade");
      if (
        s.used + 4 > s.cap &&
        !units(g, "house").some((e) => e.progress < 1) &&
        !units(g, "forge").some((e) => e.progress < 1)
      ) {
        const spot = sites.find(([x, z]) => !canBuild(g, "house", x, z));
        if (spot) issue(g, workers[2], "build", { kind: "house", x: spot[0], z: spot[1] });
      }
      if (workers.length < 11 && !keep.queue.length) command(g, [keep.id], "train", "worker");
      if (!barracks.queue.length && !command(g, [barracks.id], "train", roster[trained % roster.length]))
        trained++;
      const target = h && g.entities.find((e) => e.id === h.focus);
      if (target) {
        for (const slot of [4, 2, 3, 0, 1]) {
          const p = slot === 2 ? h : target;
          command(g, [h.id], "cast", { slot, x: p.x, z: p.z });
        }
      }
    }
    if (march.has(t)) assert.equal(command(g, army(g), "attackMove", march.get(t)), null);
    if (t === 150) issue(g, barracks, "rally", starts[1]);
    // Regroup reinforcements and focus the damaged keep once it is in sight.
    const enemyKeep = first(g, "keep", 1);
    if (
      t % 10 === 0 &&
      army(g).length &&
      visible(g, starts[1].x, starts[1].z) &&
      enemyKeep.hp < enemyKeep.maxHp / 2
    )
      assert.equal(command(g, army(g), "target", enemyKeep.id), null);
    step(g, 1);
  }
  assert.ok(s.camps >= 3);
  assert.equal(s.tier, 2);
  assert.ok(s.upgrade >= 1);
  assert.equal(g.winner, 0);
  assert.equal(first(g, "keep", 1), undefined);
});

test("each race needs a completed forge and pays for its own elite unit at the barracks", () => {
  assert.deepEqual(eliteKinds, ["warden", "thorn", "reaver", "frostguard", "wraith"]);
  assert.equal(races.length, eliteKinds.length);
  for (const [race, kind] of eliteKinds.entries()) {
    const g = createGame({ race }),
      s = g.sides[0],
      b = first(g, "barracks"),
      d = defs[kind];
    assert.match(command(g, [b.id], "train", kind), /forge/);
    issue(g, first(g, "worker"), "build", { kind: "forge", x: 15, z: 46 });
    assert.match(command(g, [b.id], "train", kind), /forge/);
    step(g, definition(race, "forge").time + 5);
    assert.equal(first(g, "forge").progress, 1);
    const { gold, wood, used } = s;
    for (const other of eliteKinds)
      if (other !== kind) assert.match(command(g, [b.id], "train", other), /race/);
    issue(g, b, "train", kind);
    assert.deepEqual([s.gold, s.wood, s.used], [gold - d.gold, wood - d.wood, used + d.supply]);
    step(g, d.time);
    const elite = first(g, kind);
    assert.equal(elite.hp, elite.maxHp);
    if (kind === "warden") {
      const guard = first(g, "guard");
      guard.hp -= 60;
      step(g, 1);
      assert.equal(guard.hp, guard.maxHp - 36);
      step(g, 4);
      assert.equal(guard.hp, guard.maxHp - 36);
      step(g, 2);
      assert.equal(guard.hp, guard.maxHp - 12);
    } else {
      const [target, neighbor] = g.entities.filter((e) => e.camp === 0);
      Object.assign(elite, { x: target.x + 1, z: target.z + 1 });
      // Keep the targets in place and isolate the Wraith's health gain from incoming damage.
      target.stun = neighbor.stun = g.time + 1;
      elite.hp -= 50;
      const hp = elite.hp;
      issue(g, elite, "target", target.id);
      step(g, 7 / 30);
      assert.equal(target.hp, target.maxHp);
      if (elite.range > 2) {
        step(g, 2 / 30);
        assert.equal(g.flights[0].target, target.id);
        assert.equal(target.hp, target.maxHp);
        assert.equal(elite.hp, hp);
        step(g, 4 / 30);
      } else {
        step(g, 1 / 30);
      }
      assert.equal(target.hp, target.maxHp - elite.damage);
      assert.equal(neighbor.hp, neighbor.maxHp);
      if (kind === "thorn" || kind === "frostguard") {
        assert.equal(target.slow, target.hitTime + 2);
      } else if (kind === "wraith") {
        assert.equal(elite.hp, hp + elite.damage * 0.3);
      } else if (kind === "reaver") {
        step(g, 6 / 30);
        assert.equal(neighbor.hp, neighbor.maxHp);
        step(g, 1 / 30);
        assert.equal(neighbor.hp, neighbor.maxHp - Math.round(elite.damage / 2));
        assert.equal(target.hp, target.maxHp - elite.damage);
      }
    }
  }
});

test("the opening formation leaves the nearest camp alone and a staging order spreads the crew", () => {
  const game = createGame({ race: 2, hero: 5 });
  const workers = units(game, "worker");
  const scouts = army(game).map((id) => game.entities.find((e) => e.id === id));
  const origin = scouts.map(({ x, z }) => [x, z]);
  step(game, 2);
  assert.deepEqual(
    scouts.map(({ x, z }) => [x, z]),
    origin,
  );
  assert.equal(
    command(
      game,
      workers.map((e) => e.id),
      "move",
      { x: 9, z: 52.7 },
    ),
    null,
  );
  step(game, 4);
  for (const [i, e] of workers.entries()) {
    assert.equal(e.order, "idle");
    for (const other of workers.slice(i + 1))
      assert.ok(Math.hypot(e.x - other.x, e.z - other.z) > (e.r + other.r) * 1.26);
  }
  assert.equal(
    command(
      game,
      workers.map((e) => e.id),
      "target",
      first(game, "mine", 2).id,
    ),
    null,
  );
  assert.ok(workers.every((e) => e.order === "gather"));
});

test("smart left clicks keep control of troops while classic left clicks only select", () => {
  const g = createGame();
  const guard = first(g, "guard");
  const hero = first(g, "hero");
  const mine = first(g, "mine", 2);
  const wolf = first(g, "wolf", 2);
  assert.equal(clickPlan([guard], null, true), "move");
  assert.equal(clickPlan([guard], null, false), "clear");
  assert.equal(clickPlan([guard], hero, true), "select");
  assert.equal(clickPlan([guard], wolf, true), "attack");
  assert.equal(clickPlan([guard], wolf, false), "select");
  assert.equal(clickPlan([guard], mine, true), "select");
  assert.equal(clickPlan([], wolf, true), "select");
  assert.equal(clickPlan([wolf], guard, true), "select");
  for (const smart of [false, true]) {
    assert.equal(clickPlan([guard], hero, smart, true), "follow");
    assert.equal(clickPlan([guard], guard, smart, true), "ignore");
    assert.equal(clickPlan([guard], wolf, smart, true), "attack");
    assert.equal(clickPlan([first(g, "keep")], null, smart, true), "rally");
    assert.equal(clickPlan([guard], null, smart, true), "move");
  }
});

test("gather and repair hints agree with the orders a mixed group actually receives", () => {
  const g = createGame();
  const guard = first(g, "guard");
  const worker = first(g, "worker");
  const keep = first(g, "keep");
  const list = [guard, worker];
  const ids = list.map((e) => e.id);
  for (const [kind, plan] of [
    ["mine", "mine"],
    ["wood", "chop"],
  ]) {
    const node = first(g, kind, 2);
    assert.equal(clickPlan(list, node, true), plan);
    assert.equal(clickPlan(list, node, false, true), plan);
    assert.equal(command(g, ids, "target", node.id), null);
    assert.equal(worker.source, kind);
    assert.equal(worker.target, node.id);
    assert.equal(guard.order, "idle");
  }
  assert.equal(clickPlan(list, keep, true), "select");
  keep.hp -= 10;
  assert.equal(clickPlan(list, keep, true), "repair");
  assert.equal(command(g, ids, "target", keep.id), null);
  assert.equal(worker.order, "build");
  keep.progress = 0.75;
  assert.equal(clickPlan(list, keep, true), "build");
});

test("resource shortcut prefers idle workers and never diverts a builder or a matching gatherer", () => {
  const g = createGame();
  const workers = units(g, "worker");
  const mine = first(g, "mine", 2);
  const idle = workers.at(-1);
  issue(g, idle, "stop");
  assert.equal(availableWorker(g, mine), idle);
  const keep = first(g, "keep");
  keep.hp -= 1;
  issue(g, idle, "target", keep.id);
  const reassigned = availableWorker(g, mine);
  assert.equal(reassigned.source, "wood");
  issue(g, reassigned, "target", mine.id);
  assert.equal(availableWorker(g, mine), undefined);
});

test("the full crew can spread out at one mine and deliver several loads each", () => {
  const g = createGame();
  const workers = units(g, "worker");
  const mine = first(g, "mine", 2);
  assert.equal(
    command(
      g,
      workers.map((e) => e.id),
      "target",
      mine.id,
    ),
    null,
  );
  const loads = workers.map(() => 0);
  let workingTogether = false;
  for (let i = 0; i < 300; i++) {
    const before = workers.map((e) => e.cargo);
    step(g, 0.1);
    workers.forEach((e, j) => {
      if (before[j] && !e.cargo) loads[j]++;
    });
    if (!workingTogether && workers.every((e) => e.work > 0 && !e.moving)) {
      workingTogether = true;
      for (const [j, e] of workers.entries()) {
        for (const other of workers.slice(j + 1)) {
          assert.ok(Math.hypot(e.x - other.x, e.z - other.z) > 1.1);
        }
      }
    }
  }
  assert.ok(workingTogether);
  assert.ok(
    loads.every((n) => n >= 4),
    loads.join(", "),
  );
});

test("a melee swing connects at contact and a fallen unit remains visible but cannot be targeted", () => {
  const g = createGame(),
    guard = first(g, "guard"),
    wolf = first(g, "wolf", 2);
  Object.assign(guard, { x: wolf.x, z: wolf.z + 1.5 });
  wolf.hp = guard.damage;
  issue(g, guard, "target", wolf.id);
  step(g, 7 / 30);
  assert.ok(g.fx.some((f) => f.kind === "swing" && f.actor === guard.id));
  assert.equal(wolf.hp, guard.damage);
  assert.equal(wolf.hitTime, undefined);
  step(g, 1 / 30);
  const impact = g.fx.find((f) => f.kind === "impact" && f.target === wolf.id);
  assert.equal(impact.start, wolf.hitTime);
  assert.equal(impact.surface, "flesh");
  assert.equal(impact.weapon, "blade");
  assert.equal(wolf.hitLoss, guard.damage);
  const fall = g.fx.find((f) => f.kind === "fall" && f.body.id === wolf.id);
  assert.equal(fall.body.deathTime, impact.start);
  assert.ok(Number.isFinite(fall.body.hitAngle) && fall.body.hitForce > 0);
  assert.ok(!g.entities.includes(wolf));
  assert.match(command(g, [guard.id], "target", wolf.id), /target/);
  assert.equal(g.sides[0].kills, 1);
  step(g, fall.duration - 0.1);
  assert.ok(g.fx.includes(fall));
  step(g, 0.2);
  assert.ok(!g.fx.includes(fall));
});

test("an arrow saved between release and impact strikes exactly once with its launch damage", () => {
  const g = createGame({ hero: 1 }),
    h = first(g, "hero"),
    wolf = first(g, "wolf", 2);
  Object.assign(h, { x: wolf.x, z: wolf.z + 5 });
  issue(g, h, "target", wolf.id);
  step(g, 8 / 30);
  assert.equal(g.flights.length, 0);
  assert.equal(wolf.hp, wolf.maxHp);
  step(g, 1 / 30);
  const [flight] = g.flights;
  assert.equal(flight.weapon, "arrow");
  assert.equal(flight.source.id, h.id);
  assert.equal(wolf.hp, wolf.maxHp);
  const damage = h.damage;
  h.damage *= 2;
  const resumed = JSON.parse(JSON.stringify(g));
  for (const state of [g, resumed]) {
    const target = first(state, "wolf", 2);
    step(state, flight.duration - 1 / 30);
    assert.equal(target.hp, target.maxHp);
    step(state, 2 / 30);
    assert.equal(state.flights.length, 0);
    assert.equal(target.hp, target.maxHp - damage);
    step(state, 0.25);
    assert.equal(target.hp, target.maxHp - damage);
  }
  assert.deepEqual(resumed, g);
});

// Test the skill contracts independently of their descriptions and engine dispatch.
const expectedSpells = [
  [
    ["slam", { damage: 70, stun: 1.5 }],
    ["heal", { restore: 120 }],
    ["shield", { shield: 70 }],
    ["quake", { damage: 170, stun: 3 }],
  ],
  [
    ["volley", { damage: 58, slow: 4 }],
    ["haste", { haste: 10 }],
    ["spring", { restore: 105, shield: 50 }],
    ["rain", { damage: 75 }],
  ],
  [
    ["fire", { damage: 85 }],
    ["drain", { damage: 60, steal: 40 }],
    ["trap", { damage: 40, stun: 3 }],
    ["nova", { damage: 195, slow: 6 }],
  ],
  [
    ["frost", { damage: 65, slow: 4 }],
    ["blizzard", { damage: 45, stun: 2 }],
    ["aegis", { shield: 150 }],
    ["glacier", { damage: 175, stun: 3 }],
  ],
  [
    ["spark", { damage: 78 }],
    ["surge", { haste: 9 }],
    ["snare", { damage: 50, stun: 2.5 }],
    ["tempest", { damage: 200, stun: 1.5 }],
  ],
  [
    ["flame", { damage: 90 }],
    ["forge", { restore: 80, haste: 5 }],
    ["embers", { damage: 110, slow: 3 }],
    ["inferno", { damage: 235 }],
  ],
];

test("all twenty heroes have five distinct spells", () => {
  assert.equal(heroes.length, 20);
  assert.equal(spells.length, heroes.length);
  assert.ok(spells.every((book) => book.length === 5));
  assert.equal(new Set(spells.flat().map((spell) => spell.effect)).size, 100);
});

for (const [hero, book] of expectedSpells.entries()) {
  test(heroes[hero].name + " resolves all four skills on the right side at impact", () => {
    for (const [slot, [effect, expected]] of book.entries()) {
      const g = createGame({ hero }),
        h = first(g, "hero"),
        ally = first(g, "guard"),
        foe = first(g, "guard", 1),
        spell = spells[hero][slot];
      // A wounded ally and one enemy share the blast area, outside normal melee range.
      Object.assign(h, { x: 34, z: 32, level: 4, hp: h.maxHp - 80, hitTime: -1 });
      Object.assign(ally, { x: 35, z: 34, hp: 1, order: "hold" });
      Object.assign(foe, { x: 37.2, z: 32, maxHp: 300, hp: 300, order: "hold" });
      const victim = expected.damage ? foe : ally;
      const mana = h.mana;
      assert.equal(spell.effect, effect);
      issue(g, h, "cast", { slot, x: victim.x, z: victim.z });
      assert.equal(h.mana, mana - spell.mana);
      assert.equal(h.cooldowns[slot], spell.cd);
      assert.equal(h.castEffect, effect);
      step(g, 0.2);
      assert.ok(g.fx.some((f) => f.kind === "cast" && f.effect === effect));
      assert.ok(!g.fx.some((f) => f.kind === "spell"));
      assert.equal(foe.hp, foe.maxHp);
      assert.equal(ally.hp, 1);
      step(g, 0.24);
      const impact = g.fx.find((f) => f.kind === "spell" && f.effect === effect);
      assert.ok(impact, effect);
      assert.equal(impact.duration, spellDuration(effect));
      assert.equal(impact.color, spellColor(effect));
      assert.equal(impact.radius, spell.radius);
      assert.ok(impact.targets.some((p) => p.id === victim.id));
      assert.ok(!impact.targets.some((p) => p.id === (expected.damage ? ally.id : foe.id)));
      assert.equal(foe.hp, foe.maxHp - (expected.damage || 0), effect);
      assert.equal(ally.hp, 1 + (expected.restore || 0), effect);
      assert.equal(ally.shield, expected.shield, effect);
      if (expected.shield) assert.equal(ally.ward, impact.start + 9);
      if (expected.steal) assert.equal(h.hp, h.maxHp - 80 + expected.steal);
      for (const field of ["stun", "slow", "haste"]) {
        const until = expected[field] && impact.start + expected[field];
        assert.equal(victim[field], until, effect + " " + field);
      }
      assert.match(command(g, [h.id], "cast", { slot, x: victim.x, z: victim.z }), /cooling/);
    }
  });
}

test("global production queues units and auto-builds a house while the hero keeps marching", () => {
  const g = createGame(),
    h = first(g, "hero"),
    side = g.sides[0],
    { cap, gold, wood, used } = side;
  issue(g, h, "move", { x: 30, z: 57 });
  const destination = { ...h.dest };
  assert.equal(produce(g, "worker").error, null);
  assert.equal(produce(g, "archer").error, null);
  assert.equal(first(g, "keep").queue[0].kind, "worker");
  assert.equal(first(g, "barracks").queue[0].kind, "archer");
  assert.match(produce(g, "guard").error, /house/);
  assert.ok(produce(g, "house", starts[0]).error);
  assert.ok(!first(g, "house"));
  const site = autoSite(g, "house");
  assert.equal(canBuild(g, "house", site.x, site.z), null);
  const { error, worker } = produce(g, "house", site);
  assert.equal(error, null);
  assert.equal(worker.order, "build");
  const resume = worker.resumeNode;
  assert.ok(resume);
  assert.equal(h.order, "move");
  assert.deepEqual(h.dest, destination);
  assert.equal(side.gold, gold - defs.worker.gold - defs.archer.gold - defs.house.gold);
  assert.equal(side.wood, wood - defs.worker.wood - defs.archer.wood - defs.house.wood);
  assert.equal(side.used, used + defs.worker.supply + defs.archer.supply);
  assert.equal(side.cap, cap);
  step(g, 18);
  assert.equal(first(g, "house").progress, 1);
  assert.equal(side.cap, cap + defs.house.cap);
  assert.equal(worker.order, "gather");
  assert.equal(worker.target, resume);
  assert.equal(units(g, "worker").length, 6);
  assert.ok(first(g, "archer"));
  assert.equal(produce(g, "guard").error, null);
});

test("global forge orders respect prerequisites and use idle workers before gatherers", () => {
  const g = createGame(),
    idle = first(g, "worker");
  issue(g, idle, "stop");
  assert.match(produce(g, "warden").error, /forge/);
  assert.match(produce(g, "upgrade").error, /forge/);
  const { error, worker } = produce(g, "forge", autoSite(g, "forge"));
  assert.equal(error, null);
  assert.equal(worker, idle);
  assert.match(produce(g, "upgrade").error, /forge/);
  step(g, defs.forge.time + 5);
  assert.equal(idle.order, "idle");
  assert.equal(produce(g, "upgrade").error, null);
  assert.equal(produce(g, "warden").error, null);
  step(g, defs.upgrade.time);
  assert.equal(g.sides[0].upgrade, 1);
  assert.ok(first(g, "warden"));
});

test("Frostborn armor applies before shields and Undead only drain health actually lost", () => {
  for (const [kind, rate] of [
    ["worker", 0.16],
    ["guard", 0.38],
  ]) {
    for (const shield of [0, 1, 10, 55]) {
      const g = createGame({ race: 3 }),
        target = first(g, "guard"),
        attacker = first(g, kind, 1);
      assert.equal(races[g.sides[1].race].name, "Undead");
      Object.assign(target, { x: 34, z: 32, stun: 1, shield, ward: 3 });
      Object.assign(attacker, { x: 35.35, z: 32, order: "hold", hp: 60 });
      step(g, 8 / 30);
      const damage = attacker.damage - 3;
      const lost = Math.max(0, damage - shield);
      assert.equal(target.shield, Math.max(0, shield - damage));
      assert.equal(target.hp, target.maxHp - lost);
      assert.equal(target.hitLoss, lost);
      assert.equal(attacker.hp, 60 + lost * rate);
      if (shield) assert.equal(target.blockTime, target.hitTime);
    }
  }
});

test("global training uses both barracks and a manual worker order supersedes automatic gathering", () => {
  const g = createGame();
  const { error, worker } = produce(g, "barracks", autoSite(g, "barracks"));
  assert.equal(error, null);
  assert.ok(worker.resumeNode);
  issue(g, worker, "stop");
  step(g, 1);
  assert.equal(worker.order, "idle");
  const [old, next] = units(g, "barracks");
  issue(g, worker, "target", next.id);
  step(g, defs.barracks.time + 7);
  assert.equal(next.progress, 1);
  assert.equal(worker.order, "idle");
  assert.equal(produce(g, "guard").error, null);
  assert.equal(produce(g, "guard").error, null);
  assert.deepEqual([old.queue.length, next.queue.length], [1, 1]);
  step(g, defs.guard.time);
  assert.equal(units(g, "guard").length, 4);
});

test("outposts support nearby troops every six seconds, without stacking or affecting distant troops", () => {
  for (const race of races.keys()) {
    const g = createGame({ race });
    const pos = autoSite(g, "outpost");
    assert.equal(produce(g, "outpost", pos).error, null);
    const post = first(g, "outpost"),
      hero = first(g, "hero"),
      ally = first(g, "guard"),
      rival = first(g, "guard", 1);
    g.entities = [hero, ally, rival, post];
    g.ai.next = 20;
    for (const [i, u] of [hero, ally, rival].entries()) {
      Object.assign(u, { x: pos.x + [3, 10, -3][i], z: pos.z, hp: 60, order: "hold", stun: 9, hitTime: 0 });
    }
    hero.mana = 25;
    step(g, 0.1);
    assert.equal(hero.suppliedUntil, undefined);
    assert.equal(rival.scorchedUntil, undefined);
    post.progress = 1;
    g.entities.push({ ...post, id: g.next++, x: post.x + 0.5 });
    step(g, 1 / 30);
    const label = definition(race, "outpost").name;
    assert.equal(hero.hp, race === 0 ? 88 : 60, label);
    assert.equal((hero.haste || 0) > g.time, race === 1, label);
    assert.equal(rival.hp, race === 2 ? 34 : 60, label);
    assert.equal(hero.shield || 0, race === 3 ? 40 : 0, label);
    assert.ok(Math.abs(hero.mana - 25 - 2.1 * g.time - (race === 4 ? 20 : 0)) < 1e-6, label);
    assert.equal(ally.suppliedUntil, undefined, label);
    step(g, 5.9);
    const active = () => (race === 2 ? rival.scorchedUntil : hero.suppliedUntil);
    assert.ok(active() - g.time < 0.11, label);
    step(g, 0.2);
    assert.ok(active() - g.time > 5.8, label);
  }
});
