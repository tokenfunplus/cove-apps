import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const root = new URL("../apps/personal/driftborn/versions/1.3.0/package/", import.meta.url);
const host = vm.createContext({});
host.window = host;
for (const name of ["coastal", "abyssal", "species", "inlets", "sanctuary-fauna", "instinct", "sea", "voyage", "lexicon", "chart", "benthos", "rescue","guardian","regatta","music","shoal","refuge"]) {
  vm.runInContext(readFileSync(new URL(name + ".js", root), "utf8"), host);
}
const { Sea, Voyage } = vm.runInContext("({Sea, Voyage})", host);
function tick(dive, input = {}) {
  Voyage.step(dive, { x: 0, y: 0, ...input }, 1 / 60);
}

test("Driftborn restores the same chart and grants each organ pairing once", () => {
  const dive = Sea.create(324567);
  Voyage.init(dive);
  const resumed = JSON.parse(JSON.stringify(dive));
  Voyage.init(resumed);
  for (let i = 0; i < 90; i++) {
    tick(dive);
    tick(resumed);
  }
  assert.equal(JSON.stringify(resumed), JSON.stringify(dive));
  for (const gene of Sea.genes) resumed.genes[gene] = 1;
  const links = [];
  const record = (_, __, index) => links.push(index);
  Voyage.onGene(resumed, record);
  Voyage.onGene(resumed, record);
  assert.deepEqual(links, [0, 1, 2, 3]);
});

test("Driftborn requires a pulse, one adaptation choice and a dash for the first three sites", () => {
  const dive = Sea.create(324567);
  const chart = Voyage.init(dive);
  for (const key of ["life", "terrain", "food", "shots"]) dive[key] = [];
  function visit(target, input) {
    Object.assign(dive.p, { x: target.x, y: target.y, vx: 0, vy: 0, inv: 10, pc: 0, cd: 0, dash: 0 });
    tick(dive, input);
  }
  assert.equal(Voyage.pick(dive, 0), false);
  for (const [index, site] of chart.sites.entries()) {
    assert.ok(Voyage.track(dive, index));
    if (index === 1) {
      visit(site);
      assert.equal(site.lit, false);
      visit(site, { pulse: true });
      assert.ok(site.lit);
    }
    if (index === 2) {
      const crystal = Voyage.task(site, dive.p);
      visit(crystal);
      assert.equal(crystal.taken, false);
    }
    for (let n = 0; !site.done && n < 14; n++) {
      visit(Voyage.task(site, dive.p), { dash: index === 2 });
    }
    assert.ok(site.done);
    if (index === 1) {
      const paused = JSON.stringify(dive);
      tick(dive);
      assert.equal(JSON.stringify(dive), paused);
      assert.ok(Voyage.pick(dive, 0));
      assert.equal(Voyage.pick(dive, 1), false);
    }
  }
  assert.equal(Voyage.count(dive), 3);
  assert.deepEqual([...chart.mods], [0]);
});

test("Driftborn ships four languages for menus, relics, adaptations and every field guide entry", () => {
  const { Lex, Sites, Tales, Tasks, Mods, Links, Species, Bestiary, Instinct } = vm.runInContext(
    "({ Lex, Sites, Tales, Tasks, Mods, Links, Species, Bestiary, Instinct })", host,
  );
  const names = Array.from({ length: 141 }, (_, id) => (Species[id] ?? Bestiary[id]).name);
  const notes = Array.from({ length: 140 }, (_, index) => Instinct.note(index + 1));
  const strings = [
    ...Object.values(Lex), ...Sites, ...Tales, ...Tasks, ...Mods.flat(), ...Links.flat(),
    ...names, ...notes, ...Species.map(entry => entry.note),
  ];
  for (const row of strings) {
    assert.equal(row.length, 4, row[1]);
    assert.ok(row.every(value => typeof value === "string" && value.trim()), row[1]);
    assert.match(row[3], /\p{Script=Hangul}/u, row[1]);
  }
  assert.equal(new Set(names.map(row => row[3])).size, 141);
  assert.equal(new Set(notes.map(row => row[3])).size, 140);
});
