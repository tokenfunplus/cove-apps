import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collisions, createWalker } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { jetty, makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { createCamp, safeStop } from '../apps/cove/vik/versions/1.0.0/package/camp.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { toggleUnlocks } from '../apps/cove/vik/versions/1.0.0/package/dev-travel.js';
import { grazing } from '../apps/cove/vik/versions/1.0.0/package/riding.js';
import { weapons as arms } from '../apps/cove/vik/versions/1.0.0/package/wildlife.js';
import { hornReady } from '../apps/cove/vik/versions/1.0.0/package/flight.js';
import { goods, provisionsLimit } from '../apps/cove/vik/versions/1.0.0/package/provisions.js';
import {
  allChests,
  chests,
  nearbyChest,
  openChest,
  carried,
  equip,
  guidingLight,
} from '../apps/cove/vik/versions/1.0.0/package/treasures.js';

import { createTraveler } from '../apps/cove/vik/versions/1.0.0/package/traveler.js';
import { caches, slot, worn, weapons, outfits } from '../apps/cove/vik/versions/1.0.0/package/wardrobe.js';
import { equipArm } from '../apps/cove/vik/versions/1.0.0/package/arsenal.js';
const terrain = walkingSurface(makeField().height);
const ids = chests.map(({ id }) => id);
function walk() {
  return createWalker(terrain, collisions());
}
function advance(w, frames, input = {}) {
  const controls = { forward: 0, right: 0, ...input };
  for (let i = 0; i < frames; i++) w.tick(1 / 120, controls);
}

test('chests wait for a deliberate interaction on foot, auto-equip relics only and stay open', () => {
  const w = walk(),
    { p } = w;
  assert.deepEqual(carried(p), []);
  assert.ok(!openChest(p) && !equip(p, 'heart'));
  for (const { id, x, z } of chests) {
    // Locks are exercised separately. Test the manual pickup once each has been broken.
    const here = {
      ...keepsakes(p),
      x,
      z: z + 1.8,
      defeated: ['lantern', 'clasp'],
      puzzles: { brooch: [1, 1, 1], spur: [0, 0, 0] },
    };
    w.reset({ ...here, mounted: true });
    assert.ok(p.mounted && !openChest(p), id);
    w.reset(here);
    advance(w, 120);
    assert.ok(!carried(p).includes(id));
    assert.equal(nearbyChest(p)?.id, id);
    w.queueJump();
    advance(w, 12);
    assert.ok(!openChest(p));
    advance(w, 130);
    assert.equal(openChest(p), id);
    assert.equal(p.equipped.includes(id), !slot(id));
    assert.ok(!openChest(p));
    w.reset({ ...here, ...keepsakes(p) });
    assert.ok(!nearbyChest(p) && !openChest(p));
  }
  assert.deepEqual(carried(p), ids);
});

test('carrying an item alone does not improve running, jumping or rowing', () => {
  const w = walk(),
    { p } = w;
  function measure(equipped) {
    const inventory = { treasures: ids, equipped };
    w.reset(inventory);
    const start = p.y;
    w.queueJump();
    advance(w, 42);
    const lift = p.y - start;
    advance(w, 120, { forward: 1, run: true });
    const speed = p.speed;
    w.reset({ ...inventory, x: jetty.end + 11, z: jetty.z, yaw: Math.PI / 2, afloat: true });
    advance(w, 120, { forward: 1 });
    assert.equal(p.boat.mode, 'rowing');
    return { speed, lift, rowing: p.boat.speed };
  }
  const plain = measure([]);
  assert.ok(measure(['boots']).speed > plain.speed * 1.2);
  assert.ok(measure(['brooch']).lift > plain.lift * 1.4);
  assert.ok(measure(['shell']).rowing > plain.rowing * 1.3);
});

test('lantern skips opened chests and the heart changes both current and maximum health', () => {
  const w = walk(),
    { p } = w;
  const boots = chests.find((o) => o.id === 'boots');
  w.reset({
    x: boots.x,
    z: boots.z + 9,
    treasures: ['lantern', 'heart', 'heart', 'invalid'],
    equipped: ['boots'],
  });
  assert.deepEqual(p.treasures, ['lantern', 'heart']);
  assert.deepEqual(p.equipped, []);
  assert.ok(!guidingLight(p) && equip(p, 'lantern'));
  assert.equal(guidingLight(p)?.id, 'boots');
  w.reset({ ...keepsakes(p), x: boots.x, z: boots.z + 1.8 });
  assert.ok(!guidingLight(p));
  assert.equal(openChest(p), 'boots');
  assert.notEqual(guidingLight(p)?.id, 'boots');
  for (const expected of [7, 5]) {
    assert.ok(equip(p, 'heart'));
    assert.deepEqual([p.combat.hp, p.combat.maxHp], [expected, expected]);
  }
});

test('travel and returning to the pasture retain artifacts and disabled equipment', () => {
  const w = walk(),
    { p } = w;
  w.reset({ canGlide: true, orreryAwake: true, hasDial: true, treasures: ids });
  assert.ok(equip(p, 'heart') && equip(p, 'boots'));
  const worn = ids.filter((id) => !slot(id) && !['heart', 'boots'].includes(id));
  assert.ok(w.travelTo(new Set([12]), 12));
  assert.deepEqual(carried(p), ['feather', 'dial', ...ids]);
  assert.deepEqual(p.equipped, worn);
  w.reset(keepsakes(p));
  assert.deepEqual(carried(p), ['feather', 'dial', ...ids]);
  assert.deepEqual(p.equipped, worn);
  assert.equal(p.combat.maxHp, 5);
});

function camp(w, seen, sdk) {
  return createCamp(sdk, w.p, w.view, seen, () => ({ language: 'ja' }), assert.fail);
}

function localCamp(t, data) {
  const old = globalThis.window;
  t.after(() => {
    if (old === undefined) delete globalThis.window;
    else globalThis.window = old;
  });
  globalThis.window = {
    localStorage: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    },
  };
}

test('developer equipment leaves chest encounters intact and restores the original save after travel and reload', async (t) => {
  const manual = JSON.stringify({ x: 0, z: -4, treasures: ['shell'] });
  const data = new Map([['vik.checkpoint', manual]]);
  localCamp(t, data);
  const walker = walk(), { p } = walker, seen = new Set([0, 1]);
  const store = camp(walker, seen);
  await store.open();
  walker.reset({
    treasures: ['rime', 'polar'], equipped: ['rime', 'polar'], puzzles: { spur: [0, 2, 2] },
    mounts: ['frost'], steed: 'frost', provisions: { milk: 3 },
  });
  assert.ok(toggleUnlocks({ walker, camp: store }));
  assert.deepEqual(new Set(carried(p)), new Set([
    'feather', 'dial', 'torc', 'acorn', 'sash', 'pearl', 'ember', ...allChests.map(c => c.id),
  ]));
  assert.deepEqual(p.mounts, Object.keys(grazing));
  assert.equal(p.horse.kind, 'frost');
  assert.ok(walker.chooseMount('pegasus'));
  assert.deepEqual(p.wild.gear, arms);
  assert.ok(p.wild.scale && p.wild.rope && p.wild.wood && p.wild.fish && hornReady(p));
  for (const [id, item] of Object.entries(goods)) if (item.staple) assert.equal(p.provisions[id], provisionsLimit);
  assert.equal(p.combat.maxHp, 8);
  assert.equal(worn(p, weapons), 'rime');
  assert.equal(worn(p, outfits), 'polar');
  assert.ok(equip(p, 'cinder') && equip(p, 'raven'));
  const boots = chests.find(c => c.id === 'boots');
  walker.reset({ ...keepsakes(p), x: boots.x, z: boots.z + 1.8 });
  assert.equal(p.combat.cleared, false);
  assert.deepEqual(p.defeated, []);
  assert.ok(p.hasDial && p.canGlide);
  assert.deepEqual(p.puzzles.spur, [0, 2, 2]);
  assert.equal(openChest(p), 'boots');
  assert.ok(p.equipped.includes('boots'));
  assert.equal(carried(p).filter(id => id === 'boots').length, 1);
  seen.add(2);
  assert.ok(await store.write());
  const fresh = walk(), visited = new Set(), reopened = camp(fresh, visited);
  reopened.restore(fresh, await reopened.open());
  assert.equal(worn(fresh.p, weapons), 'cinder');
  assert.equal(worn(fresh.p, outfits), 'raven');
  assert.ok(fresh.p.hasDial && !fresh.p.devReturn.devReturn);
  assert.ok(toggleUnlocks({ walker: fresh, camp: reopened }));
  assert.deepEqual(carried(fresh.p), ['rime', 'polar']);
  assert.deepEqual(fresh.p.mounts, ['frost']);
  assert.equal(fresh.p.provisions.milk, 3);
  assert.ok(!fresh.p.canGlide && !fresh.p.hasDial && !fresh.p.wild.fish);
  assert.deepEqual([...visited], [0, 1]);
  assert.ok(await reopened.write());
  assert.ok(!JSON.parse(data.get('vik.camp')).devReturn);
  assert.equal(data.get('vik.checkpoint'), manual);
});

test('a valid checkpoint recovers a missing or malformed autosave and remains writable', async (t) => {
  const checkpoint = JSON.stringify({ x: 0, z: -4, treasures: ['brooch'], equipped: [], seen: [0, 4] });
  const data = new Map();
  localCamp(t, data);
  const fresh = camp(walk(), new Set());
  assert.equal(await fresh.open(), null);
  assert.ok(fresh.ready);
  data.set('vik.checkpoint', checkpoint);
  for (const raw of [null, '{broken']) {
    if (raw === null) data.delete('vik.camp');
    else data.set('vik.camp', raw);
    const w = walk(),
      seen = new Set();
    const store = camp(w, seen);
    const recovered = await store.open();
    assert.ok(store.ready);
    assert.equal(recovered.z, -4);
    store.restore(w, recovered);
    assert.deepEqual(carried(w.p), ['brooch']);
    assert.ok(equip(w.p, 'brooch'));
    assert.equal(store.write(), true);
    assert.deepEqual(JSON.parse(data.get('vik.camp')).equipped, ['brooch']);
    assert.equal(data.get('vik.checkpoint'), checkpoint);
  }
});

test('standalone legacy progress migrates into an immediate autosave independent of the checkpoint', async (t) => {
  const data = new Map([
    ['vik.glide', '1'],
    ['vik.visited', '[0,8,900]'],
    ['vik.language', 'zh'],
    ['vik.journey', JSON.stringify({ metHorse: true, bellRung: true })],
  ]);
  localCamp(t, data);
  const w = walk(),
    seen = new Set(),
    store = camp(w, seen);
  const prior = await store.open();
  assert.equal(prior.language, 'zh');
  store.restore(w, prior);
  assert.deepEqual([...seen], [0, 8]);
  assert.ok(w.p.canGlide && w.p.metHorse && w.p.bellRung);
  assert.equal(store.write(1), true);
  advance(w, 70, { forward: 1 });
  const at = w.p.z;
  store.remember();
  w.queueJump();
  advance(w, 20, { forward: 1 });
  assert.ok(!safeStop(w.p) && w.p.z < at);
  assert.equal(store.write(), true);
  assert.equal(JSON.parse(data.get('vik.camp')).z, at);
  const reopened = camp(w, seen);
  assert.equal((await reopened.open()).z, at);
  reopened.restore(w, reopened.slots[1]);
  assert.equal(w.p.z, 0);
  assert.deepEqual(carried(w.p), ['feather']);
});

test('starting over clears both saves and legacy progress while preserving preferences', async (t) => {
  const old = JSON.stringify({
    z: -4, seen: [0, 4], canGlide: true, treasures: ['heart'], oldJournal: 1,
    pins: [{ x: 1, z: 2 }], metHorse: true,
  });
  const data = new Map([
    ['vik.camp', old], ['vik.checkpoint', old], ['vik.journey', old],
    ['vik.visited', '[0,4]'], ['vik.glide', '1'], ['unrelated', 'keep'],
  ]);
  localCamp(t, data);
  const w = walk(), seen = new Set(), store = camp(w, seen);
  store.restore(w, await store.open());
  assert.ok(w.p.canGlide && seen.has(4) && store.slots[1]);
  assert.equal(await store.restart(w), true);
  assert.deepEqual([...seen], [0]);
  assert.equal(store.slots[1], null);
  assert.deepEqual(carried(w.p), []);
  assert.deepEqual(w.p.pins, []);
  assert.ok(!w.p.metHorse && !w.p.canGlide);
  assert.equal(store.write(), true);
  assert.deepEqual([...data.keys()], ['vik.camp', 'unrelated']);
  const reopened = camp(w, seen);
  const save = await reopened.open();
  assert.equal(save.language, 'ja');
  assert.equal(save.oldJournal, undefined);
  assert.equal(save.z, 0);
  assert.deepEqual(save.seen, [0]);
  assert.equal(reopened.slots[1], null);
});

test('a failed autosave still allows an independent Cove restart transaction', async () => {
  const messages = [];
  const sdk = {
    sql: {
      migrate: async () => {},
      query: async () => [{ id: 1, data: '{"canGlide":true}' }],
      execute: async () => { throw Error('Autosave failed'); },
      transaction: async () => {},
    },
  };
  const w = walk();
  const store = createCamp(sdk, w.p, w.view, new Set(), () => ({}), (s) => messages.push(s));
  store.restore(w, await store.open());
  assert.equal(await store.write(), false);
  assert.equal(store.ready, false);
  assert.equal(store.canRestart(), true);
  assert.ok(w.p.canGlide);
  assert.equal(await store.restart(w), true);
  assert.equal(w.p.canGlide, false);
  assert.equal(store.ready, true);
  assert.equal(messages.length, 1);
});

test('Cove restart drains queued saves, blocks stale writes and keeps the game on transaction failure', async () => {
  const rows = new Map([[1, '{"canGlide":true}']]);
  let fail = true;
  const sdk = {
    sql: {
      migrate: async () => {},
      query: async () => Array.from(rows, ([id, data]) => ({ id, data })),
      execute: async (_, [id, data]) => rows.set(id, data),
      transaction: async ([fresh, remove]) => {
        if (fail) throw Error('Storage unavailable');
        rows.set(...fresh.params);
        rows.delete(remove.params[0]);
      },
    },
  };
  const w = walk(), seen = new Set(), store = camp(w, seen, sdk);
  store.restore(w, await store.open());
  await store.write(1);
  assert.equal(await store.restart(w), false);
  assert.ok(store.canRestart());
  assert.ok(w.p.canGlide && store.slots[1].canGlide);
  fail = false;
  const pending = store.write(1);
  const restart = store.restart(w);
  assert.equal(store.canRestart(), false);
  assert.equal(store.write(), false);
  assert.equal(await pending, true);
  assert.equal(await restart, true);
  assert.equal(rows.has(2), false);
  assert.deepEqual(JSON.parse(rows.get(1)), { language: 'ja' });
  assert.ok(!w.p.canGlide && !store.slots[1]);
  assert.equal(await store.write(), true);
  assert.equal(JSON.parse(rows.get(1)).canGlide, false);
});

test('Cove saves capture each inventory at request time even while earlier writes are queued', async () => {
  const rows = new Map([[1, JSON.stringify({ canGlide: true })]]);
  const sdk = {
    ready: Promise.resolve(),
    sql: {
      migrate: async () => {},
      query: async () => Array.from(rows, ([id, data]) => ({ id, data })),
      execute: async (_, [id, data]) => rows.set(id, data),
    },
  };
  const w = walk(),
    seen = new Set([0]),
    store = camp(w, seen, sdk);
  store.restore(w, await store.open());
  const first = store.write();
  const { x, z, id } = chests[0];
  w.reset({ ...keepsakes(w.p), x, z: z + 1.8 });
  assert.equal(openChest(w.p), id);
  const checkpoint = store.write(1);
  assert.ok(equip(w.p, id));
  seen.add(1);
  const last = store.write();
  assert.deepEqual(await Promise.all([first, checkpoint, last]), [true, true, true]);
  const reopened = camp(w, seen, sdk);
  reopened.restore(w, await reopened.open());
  assert.deepEqual(carried(w.p), ['feather', id]);
  assert.deepEqual(w.p.equipped, []);
  assert.ok(seen.has(1));
  reopened.restore(w, reopened.slots[1]);
  assert.deepEqual(w.p.equipped, [id]);
  assert.ok(!seen.has(1));
});

test('unavailable storage never reports success or destroys an older checkpoint', async (t) => {
  const data = new Map([['vik.checkpoint', JSON.stringify({ x: 0, z: -3, treasures: ['shell'] })]]);
  localCamp(t, data);
  const w = walk(),
    messages = [];
  const create = () =>
    createCamp(
      null,
      w.p,
      w.view,
      new Set([0]),
      () => ({}),
      (s) => messages.push(s),
    );
  const store = create();
  store.restore(w, await store.open());
  const write = window.localStorage.setItem;
  window.localStorage.setItem = () => {
    throw new Error('full');
  };
  assert.equal(store.write(1), false);
  assert.equal(store.ready, false);
  assert.deepEqual(store.slots[1].treasures, ['shell']);
  assert.equal(store.write(), false);
  assert.equal(messages.length, 1);
  window.localStorage.setItem = write;
  assert.equal(store.write(), true);
  assert.equal(store.ready, true);
  assert.equal(JSON.parse(data.get('vik.checkpoint')).z, -3);
  Object.defineProperty(window, 'localStorage', {
    get() {
      throw new Error('blocked');
    },
  });
  const offline = create();
  assert.equal(await offline.open(), null);
  assert.equal(offline.write(), false);
  assert.equal(offline.ready, false);
  assert.equal(offline.canRestart(), false);
  assert.equal(await offline.restart(w), false);
  assert.equal(messages.length, 2);
});

test('character menu changes preserve both pre-menu save slots and their independent progress', async (t) => {
  const prior = {
    x: 0,
    z: -5,
    seen: [0, 8, 18],
    language: 'ja',
    pins: [{ x: 40, z: -135, island: false }],
    canGlide: true,
    hasDial: true,
    orreryAwake: true,
    metHorse: true,
    mounts: ['bay', 'frost', 'hart'],
    steed: 'frost',
    treasures: ['boots', 'brooch', 'lantern'],
    equipped: ['brooch'],
    journal: { wolf: { notes: ['seen'], x: 11, z: -245 } },
    defeated: ['lantern', 'clasp'],
    puzzles: { brooch: [1, 1, 1], spur: [0, 2, 2] },
  };
  const manual = JSON.stringify({
    x: 0,
    z: -2,
    seen: [0, 8],
    metHorse: true,
    treasures: ['boots'],
    equipped: [],
    savedAt: 128,
  });
  const data = new Map([
    ['vik.camp', JSON.stringify(prior)],
    ['vik.checkpoint', manual],
  ]);
  localCamp(t, data);
  const walker = walk(),
    seen = new Set(),
    store = camp(walker, seen);
  store.restore(walker, await store.open());
  assert.equal(walker.p.horse.kind, 'frost');
  assert.deepEqual(carried(walker.p), ['feather', 'dial', ...prior.treasures]);
  assert.ok(walker.chooseMount('hart'));
  assert.ok(equip(walker.p, 'boots'));
  assert.ok(store.write());
  const saved = JSON.parse(data.get('vik.camp'));
  for (const key of [
    'x',
    'z',
    'seen',
    'mounts',
    'treasures',
    'canGlide',
    'hasDial',
    'pins',
    'puzzles',
    'defeated',
    'journal',
  ])
    assert.deepEqual(saved[key], prior[key], key);
  assert.equal(saved.steed, 'hart');
  assert.deepEqual(saved.equipped, ['brooch', 'boots']);
  assert.equal(data.get('vik.checkpoint'), manual);
  store.restore(walker, store.slots[1]);
  assert.ok(store.write());
  const restored = JSON.parse(data.get('vik.camp'));
  assert.deepEqual(restored.equipped, []);
  assert.deepEqual(restored.treasures, ['boots']);
  assert.equal(restored.steed, 'bay');
  assert.equal(restored.journal, undefined);
  assert.deepEqual(restored.seen, [0, 8]);
  assert.equal(data.get('vik.checkpoint'), manual);
});

test('an unusable old stop returns to the pasture without losing equipment or discoveries', () => {
  const w = walk();
  w.reset({
    x: 99,
    z: -96,
    mounted: true,
    metHorse: true,
    mounts: ['bay', 'hart'],
    steed: 'hart',
    treasures: ['lantern', 'brooch'],
    equipped: ['brooch'],
    canGlide: true,
    hasDial: true,
    orreryAwake: true,
    pins: [{ x: 14, z: 20 }],
    puzzles: { spur: [0, 2, 2] },
  });
  assert.deepEqual([w.p.x, w.p.z, w.p.mounted], [0, 0, false]);
  assert.equal(w.p.horse.kind, 'hart');
  assert.deepEqual(carried(w.p), ['feather', 'dial', 'lantern', 'brooch']);
  assert.deepEqual(w.p.equipped, ['brooch']);
  assert.deepEqual(w.p.defeated, ['lantern']);
  assert.deepEqual(w.p.puzzles.spur, [0, 2, 2]);
  assert.deepEqual(w.p.puzzles.brooch, [1, 1, 1]);
  assert.equal(w.p.pins.length, 1);
});

test('a new look never replaces a chosen one on pickup, and each slot is independent', () => {
  const w = walk();
  const { p } = w;
  for (const box of caches) {
    w.reset({ ...keepsakes(p), x: box.x, z: box.z + 2, orreryAwake: true });
    assert.ok(!equip(p, box.id));
    const before = p.equipped.slice();
    assert.equal(openChest(p), box.id);
    assert.deepEqual(p.equipped, before);
    assert.ok(equip(p, box.id));
    assert.equal(worn(p, slot(box.id)), box.id);
    assert.equal(p.equipped.filter((id) => slot(id) === slot(box.id)).length, 1);
  }
  assert.equal(worn(p, outfits), 'raven');
  assert.equal(worn(p, weapons), 'cinder');
  assert.equal(p.combat.arm, 'axe');
  w.reset(keepsakes(p));
  assert.equal(p.wild.arm, 'axe');
  assert.ok(equip(p, 'rime'));
  assert.equal(p.combat.arm, 'sword');
  assert.ok(!p.equipped.includes('cinder'));
  assert.ok(equipArm(p, 'axe'));
  assert.equal(worn(p, weapons), undefined);
  assert.equal(worn(p, outfits), 'raven');
  assert.ok(equip(p, 'raven'));
  assert.equal(worn(p, outfits), undefined);
});

test('old and malformed saves restore only owned pieces without stacking or changing relics', () => {
  const w = walk(),
    { p } = w;
  w.reset({ treasures: ['boots', 'heart', 'horn'] });
  assert.deepEqual(p.equipped, ['boots', 'heart', 'horn']);
  assert.equal(worn(p, outfits), undefined);
  const old = keepsakes(p);
  w.reset({
    treasures: ['heart', 'boots', 'polar', 'ranger', 'rime', 'briar', 'invalid'],
    equipped: ['heart', 'polar', 'ranger', 'rime', 'briar', 'cinder', 'invalid'],
  });
  assert.deepEqual(p.equipped, ['heart', 'polar', 'rime']);
  p.combat.active = true;
  assert.ok(!equip(p, 'ranger') && !equip(p, 'briar'));
  p.combat.active = false;
  assert.ok(equip(p, 'ranger') && equip(p, 'briar'));
  w.reset(keepsakes(p));
  assert.deepEqual(p.equipped, ['heart', 'ranger', 'briar']);
  w.reset(old);
  assert.deepEqual(p.treasures, old.treasures);
  assert.deepEqual(p.equipped, old.equipped);
  assert.equal(p.combat.maxHp, 7);
});

test('wardrobe changes share one moving skeleton and use the carried weapon for combat', () => {
  const w = walk(),
    { p } = w;
  const actor = createTraveler(terrain);
  const [skin, outline] = actor.root.children;
  const original = skin.geometry,
    rig = skin.skeleton;
  const patterns = new Set();
  for (const [i, style] of outfits.entries()) {
    const blade = weapons[i];
    w.reset({ treasures: [style, blade], equipped: [style, blade] });
    actor.update(0.016, p);
    assert.equal(skin.skeleton, rig);
    assert.equal(skin.geometry, outline.geometry);
    assert.notEqual(skin.geometry, original);
    assert.ok(skin.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(skin.geometry.attributes.skinIndex.array.every((j) => j < rig.bones.length));
    patterns.add(skin.geometry);
    const carried = actor.root.getObjectByName('Carried weapon');
    assert.ok(carried.visible);
    p.combat.draw = 1;
    actor.update(0.016, p);
    assert.ok(!carried.visible);
    const drawn = actor.root.getObjectByName('Drawn weapon');
    assert.equal(drawn.geometry, carried.geometry);
    assert.ok(drawn.material.visible && drawn.visible);
  }
  assert.equal(patterns.size, 3);
  w.reset();
  actor.update(0.016, p);
  assert.equal(skin.geometry, original);
  assert.ok(!actor.root.getObjectByName('Carried weapon').visible);
});
