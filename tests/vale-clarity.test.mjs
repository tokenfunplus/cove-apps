import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, definition, trees } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { requirement } from '../apps/cove/vale/versions/0.1.17/package/economy.js';
import { techPanel } from '../apps/cove/vale/versions/0.1.17/package/tech-panel.js';
import { tradeLayer } from '../apps/cove/vale/versions/0.1.17/package/trade-layer.js';
import { shops } from '../apps/cove/vale/versions/0.1.17/package/map.js';

function panel(g, kind) {
  const own = g.entities.filter((e) => e.team === 0 && e.hp > 0);
  const html = techPanel(g.sides[0].race, g, (k) => requirement(g, own, k));
  const card = html.split('data-kind="' + kind + '"')[1].split('</button>')[0];
  const path = card.split('tech-order')[1];
  return [...path.matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1]);
}

test('advanced recruits list all missing milestones once, including producer research', () => {
  for (const [race, tree] of trees.entries()) {
    const g = createGame({ race });
    const path = panel(g, tree.units[1]);
    for (const k of [...tree.ages, ...tree.buildings]) assert.ok(path.includes(definition(race, k).name));
    assert.equal(path.length, new Set(path).size);
  }
  const g = createGame({ race: 4 });
  assert.deepEqual(panel(g, 'revenant'), [
    'Veil shrine',
    'Veiled sanctum',
    'Ossuary',
    'Soul obelisk',
    'Midnight palace',
    'Night venom',
    'Moon spire',
  ]);
  g.sides[0].tier = 2;
  assert.deepEqual(panel(g, 'nocturne'), ['Ossuary', 'Soul obelisk']);
  g.sides[0].tier = 3;
  g.sides[0].tech.venom = true;
  assert.deepEqual(panel(g, 'revenant'), ['Moon spire']);
  g.entities.push({ kind: 'spire', team: 0, hp: 300, progress: 1, queue: [] });
  assert.deepEqual(panel(g, 'revenant'), []);
  g.entities.at(-1).hp = 0;
  assert.deepEqual(panel(g, 'revenant'), ['Moon spire']);
});

test('commerce yields to fights without leaving invisible label hitboxes', () => {
  const ctx = {
    save() {},
    restore() {},
    measureText() {
      return { width: 90 };
    },
  };
  const screen = (p, h = 0) => ({ x: p === shops[0] ? 140 : 620, y: 260 - h * 20 });
  const layer = tradeLayer({}, ctx, screen);
  const project = (areas, over) => layer.project({ x: 190, y: 177 }, 20, 375, 540, over, areas);
  assert.equal(project([])?.shop, shops[0]);
  assert.ok(!project([], { speed: 4 }));
  const combat = [{ x: 140, top: 80, bottom: 350, half: 70 }];
  assert.ok(!project(combat));
  assert.ok(!layer.hit({ x: 190, y: 177 }));
  assert.equal(layer.hit({ x: 140, y: 235 })?.shop, shops[0]);
  assert.ok(!layer.hit({ x: 140, y: 235 }, { speed: 4 }));
  assert.ok(!layer.hit({ x: 140, y: 235 }, { team: 1, speed: 0 }));
  assert.equal(project([])?.shop, shops[0]);
});
