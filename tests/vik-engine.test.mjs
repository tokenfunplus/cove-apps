import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../apps/cove/vik/versions/1.0.0/package/three.js';
import { Batch } from '../apps/cove/vik/versions/1.0.0/package/village.js';
import { regionalMusic } from '../apps/cove/vik/versions/1.0.0/package/districts.js';
import { mountCache } from '../apps/cove/vik/versions/1.0.0/package/mount-cache.js';
import { residents } from '../apps/cove/vik/versions/1.0.0/package/residents.js';
import { Regions } from '../apps/cove/vik/versions/1.0.0/package/regions.js';
import { regionGPU } from '../apps/cove/vik/versions/1.0.0/package/region-gpu.js';
import { Scenery } from '../apps/cove/vik/versions/1.0.0/package/scenery.js';
import { grassland } from '../apps/cove/vik/versions/1.0.0/package/meadow.js';
import { terrainTiles } from '../apps/cove/vik/versions/1.0.0/package/terrain.js';
import { terrainQueue } from '../apps/cove/vik/versions/1.0.0/package/terrain-queue.js';
import { sample, paint, heightLength, maskLength } from '../apps/cove/vik/versions/1.0.0/package/terrain-samples.js';
import { wonderScenes } from '../apps/cove/vik/versions/1.0.0/package/wonder-scenes.js';
import { makeField } from '../apps/cove/vik/versions/1.0.0/package/valley.js';

test('paged scenery matches a single mesh across atlas seams, prefetch, eviction and return', () => {
  const reference = new Batch(),
    stream = new Scenery();
  const parent = new T.Group(),
    material = new T.MeshLambertMaterial();
  for (const s of [reference, stream]) {
    for (let i = 0; i < 1450; i++)
      s.at(i, i % 9, 14, i * 0.05, () => s.box(0, 0, 0, 2, 2, 2, 0x8a6e45, i % 2 ? 5 : 7));
  }
  const original = reference.mesh(material).geometry;
  const regions = new Regions(0);
  const weight = stream.stream(regions, parent, material, { x: 0, z: 0, full: 100, fade: 20, shadow: 35 });
  const update = (d) => {
    regions.update({ x: d, z: 0 }, 1 / 30);
    return weight.value;
  };
  assert.equal(update(250), 0);
  assert.equal(stream.baked.length, 0);
  assert.equal(update(155), 0);
  assert.equal(stream.baked.length, 1);
  assert.equal(parent.children.length, 0);
  for (let i = 0; i < 30; i++) assert.equal(update(155), 0);
  assert.equal(update(110), 0.5);
  assert.equal(update(90), 1);
  let meshes = parent.children[0].children;
  assert.ok(meshes.length >= 3);
  assert.ok(meshes.every((m) => m.visible && !m.castShadow));
  function compare() {
    let v = 0,
      k = 0;
    for (const m of meshes) {
      const g = m.geometry;
      for (const [name, attr] of Object.entries(g.attributes)) {
        const start = v * attr.itemSize;
        assert.deepEqual(
          attr.array,
          original.attributes[name].array.subarray(start, start + attr.array.length),
        );
      }
      for (const id of g.index.array) assert.equal(id + v, original.index.getX(k++));
      v += g.attributes.position.count;
    }
    assert.equal(k, original.index.count);
  }
  compare();
  let released = 0;
  for (const m of meshes) m.geometry.addEventListener('dispose', () => released++);
  update(240);
  assert.equal(released, 0);
  update(360);
  update(400);
  assert.equal(parent.children.length, 0);
  assert.equal(stream.baked.length, 0);
  assert.equal(released, meshes.length);
  assert.equal(update(20), 1);
  meshes = parent.children[0].children;
  assert.ok(meshes.every((m) => m.visible && m.castShadow));
  compare();
});

test('shared chalet pages survive a turn, release once, and cancel an unfinished approach', () => {
  const parent = new T.Group(),
    recipe = new Scenery(),
    regions = new Regions(0);
  for (let i = 0; i < 800; i++) recipe.box(0, 0, i, 1, 1, 1, 0x443322);
  for (const x of [0, 100])
    recipe.stream(regions, parent, new T.MeshLambertMaterial(), { x, z: 0, full: 64, fade: 28 });
  const at = (x) => regions.update({ x, z: 0 }, 1 / 60);
  at(-200);
  assert.equal(recipe.baked.length, 1);
  let discarded = 0;
  recipe.baked[0].addEventListener('dispose', () => discarded++);
  at(-450);
  assert.equal(discarded, 1);
  assert.equal(recipe.users, 0);
  at(50);
  assert.equal(recipe.users, 2);
  assert.equal(parent.children[0].children[0].geometry, parent.children[1].children[0].geometry);
  recipe.baked[0].addEventListener('dispose', () => discarded++);
  at(320);
  assert.equal(recipe.users, 1);
  assert.equal(discarded, 1);
  at(430);
  assert.equal(discarded, 2);
  assert.equal(parent.children.length, 0);
});

test('ten spaced districts keep a single set of nearby jobs, including fast approach and backtracking', () => {
  const regions = new Regions(0);
  let built = 0,
    released = 0,
    peak = 0;
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 9; j++) {
      regions.add({
        x: i * 5000 + j,
        z: -345,
        radius: 142,
        lead: 112,
        retain: 76,
        *build() {
          for (let k = 0; k < 4; k++) yield;
          built++;
          return {
            update() {},
            dispose() {
              released++;
            },
          };
        },
      });
    }
  function at(x) {
    regions.update({ x, z: -345 }, 1 / 30);
    peak = Math.max(peak, regions.active.size);
    for (const site of regions.active)
      if (site.d <= site.radius) {
        assert.ok(site.resource);
        assert.equal(site.age, 1);
      }
  }
  for (let i = 0; i < 10; i++) {
    const center = i * 5000;
    for (let offset = -400; offset < 300; offset += 1.6) at(center + offset);
    at(center + 235);
    at(center + 285);
    at(center + 345);
    assert.equal(regions.active.size, 0);
  }
  assert.equal(peak, 9);
  assert.equal(built, 90);
  assert.equal(released, built);
});

test('a moving villager is ready before the first fade and reappears mid-errand after eviction', () => {
  const scene = new T.Scene(),
    regions = new Regions(0);
  const n = { x: 10, y: 0, z: 0, yaw: 0, look: 0, lookPitch: 0, work: 0, speed: 1, time: 12, voice: 0 };
  const p = { x: 300, y: 0, z: 0, locals: [n] };
  residents(regions, scene, {}, [
    [
      [0, 0],
      [10, 0],
    ],
  ]);
  const at = (x) => {
    p.x = x;
    regions.update(p, 1 / 60, n.time, 0);
  };
  for (let i = 300; i > 155; i--) at(i);
  const root = scene.children[0];
  assert.equal(root.visible, false);
  const shader = { uniforms: {}, fragmentShader: 'void main() {}', vertexShader: 'void main() {}' };
  root.children[0].material.onBeforeCompile(shader);
  const cover = shader.uniforms.regionCoverage;
  at(152);
  assert.equal(cover.value, 0);
  at(131);
  assert.equal(cover.value, 0.5);
  at(110);
  assert.equal(cover.value, 1);
  at(300);
  at(145);
  assert.equal(scene.children[0], root);
  let released = 0;
  root.children[0].geometry.addEventListener('dispose', () => released++);
  at(400);
  assert.equal(released, 1);
  assert.equal(scene.children.length, 0);
  n.x = 3;
  n.time = 23;
  at(8);
  assert.notEqual(scene.children[0], root);
  assert.equal(scene.children[0].position.x, 3);
  assert.equal(scene.children[0].visible, true);
});

test('a view change refreshes the grass stream and preserves each visible seed', () => {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(54, 1.6, 0.075, 3500);
  const scroll = grassland(
    scene,
    () => 10,
    {},
    () => false,
  );
  camera.position.set(0, 11.5, 0);
  const beds = scene.children.filter((o) => o.geometry.isInstancedBufferGeometry);
  assert.equal(beds.length, 2);
  for (const yaw of [0, Math.PI * 0.5, Math.PI, 0]) {
    camera.rotation.y = yaw;
    const cells = scroll(0, 0, camera);
    const near = beds[0].geometry;
    const root = near.attributes.bladeRoot;
    assert.ok(near.instanceCount > 0);
    assert.ok(near.instanceCount <= root.count);
    const shown = new Set();
    for (let i = 0; i < near.instanceCount; i++) shown.add(root.getX(i) + ',' + root.getZ(i));
    const view = new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    const p = new T.Vector3();
    let checked = 0;
    for (const {
      batch: [bed],
    } of cells.values()) {
      if (!bed.visible) continue;
      for (let i = 0; i < bed.count; i++) {
        const j = i * root.data.stride;
        p.fromArray(bed.data, j);
        const reach = 29 - 18 * T.MathUtils.smoothstep(bed.data[j + 10], 0.26, 0.98);
        if (!view.containsPoint(p) || p.distanceTo(camera.position) >= reach) continue;
        assert.ok(shown.has(p.x + ',' + p.z));
        checked++;
      }
    }
    assert.ok(checked > 1000);
    const version = root.data.version;
    scroll(0, 0, camera);
    assert.equal(root.data.version, version);
  }
});

test('terrain tiles share topology and upload each independent tile in one transaction', () => {
  const scene = new T.Scene(),
    field = makeField();
  const move = terrainTiles(scene, field, new T.MeshBasicMaterial());
  move(0, 0);
  const index = scene.children[0].geometry.index;
  const buffers = new Set();
  for (const { geometry: g } of scene.children) {
    assert.equal(g.index, index);
    const { position, normal, lod, terrain } = g.attributes;
    for (const a of [normal, lod, terrain]) assert.equal(a.data, position.data);
    buffers.add(position.data);
  }
  assert.equal(buffers.size, scene.children.length);
});

test('mounts stream before visibility, keep the rider and free shared skin and bones exactly once', () => {
  const scene = new T.Scene(),
    regions = new Regions(0);
  const cache = mountCache(scene, () => 0, {}, regions);
  const herd = ['bay', 'hart', 'frost', 'ibex', 'fjord'].map((kind, i) => ({
    kind,
    x: 500 * i,
    z: 0,
    y: 0,
    yaw: 0,
    grounded: true,
    visible: true,
  }));
  const p = { x: -220, z: 0, herd, horse: herd[0], mount: 0 };
  function at(x, dt = 1 / 60) {
    p.x = x;
    cache.sync(p, dt, true);
    regions.update(p, dt, 3, 0);
  }
  for (let x = -220; x <= -130; x += 1.5) at(x);
  assert.equal(scene.children.length, 1);
  const bay = scene.children[0];
  assert.equal(bay.visible, false);
  at(-110);
  assert.equal(bay.visible, true);
  const skin = bay.children[0];
  let geometries = 0,
    textures = 0;
  skin.geometry.addEventListener('dispose', () => geometries++);
  skin.skeleton.computeBoneTexture();
  skin.skeleton.boneTexture.addEventListener('dispose', () => textures++);
  at(500);
  at(0);
  assert.equal(scene.children[0], bay);
  assert.equal(geometries, 0);
  at(1000);
  at(1500);
  assert.ok(cache.size <= 3);
  assert.equal(geometries, 0);
  at(2000);
  assert.equal(geometries, 1);
  assert.equal(textures, 1);
  assert.equal(bay.parent, null);
  p.mount = 1;
  p.horse.x = 2110;
  at(2110);
  assert.ok(cache.saddle);
  assert.notEqual(scene.children.at(-1), bay);
  for (let i = 0; i < 310; i++) at(2110);
  assert.equal(cache.size, 2);
  p.horse.x = 3200;
  for (let i = 0; i < 310; i++) at(3200);
  assert.equal(cache.size, 1);
  assert.equal(scene.children.length, 1);
  assert.ok(cache.saddle);
  assert.equal(geometries, 1);
});

test('discarding unfinished mount work leaves no rig in the scene', () => {
  const scene = new T.Scene(),
    regions = new Regions(0);
  const cache = mountCache(scene, () => 0, {}, regions);
  const animal = { kind: 'bay', visible: true, x: 0, z: 0 };
  const p = { herd: [animal], x: 131, z: 0 };
  cache.sync(p, 1 / 60, true);
  regions.update(p, 1 / 60);
  assert.equal(cache.size, 1);
  assert.equal(scene.children.length, 0);
  p.x = 450;
  cache.sync(p, 1 / 60, true);
  regions.update(p, 1 / 60);
  assert.equal(cache.size, 0);
  assert.equal(regions.active.size, 0);
  assert.equal(scene.children.length, 0);
});

test('music waits for decoding, handles rapid detours with two slots and restores playback offsets', () => {
  const clock = { currentTime: 0 },
    tracks = [];
  function createTrack(path) {
    const clip = {
      src: path,
      readyState: 0,
      currentTime: 0,
      paused: true,
      loads: 0,
      pause() {
        this.paused = true;
      },
      removeAttribute(name) {
        assert.equal(name, 'src');
        this.src = '';
      },
      load() {
        this.loads++;
        this.currentTime = 0;
        this.readyState = 0;
      },
    };
    const gain = {
      ramps: [],
      cancelScheduledValues() {
        this.ramps.length = 0;
      },
      setValueAtTime(v) {
        this.start = v;
      },
      linearRampToValueAtTime(v, t) {
        this.ramps.push([v, t]);
      },
    };
    tracks.push({ clip, gain });
    return { clip, level: { gain } };
  }
  const music = regionalMusic(clock, createTrack, (c) => (c.paused = false));
  const at = (t, id) => {
    clock.currentTime = t;
    music.update(id);
  };
  music.resume('valley');
  const a = tracks[0];
  a.clip.readyState = 4;
  a.clip.currentTime = 17.25;
  at(1, 'ice');
  const b = tracks[1];
  at(2, 'ice');
  assert.equal(a.gain.ramps.length, 0);
  b.clip.readyState = 4;
  at(3, 'ice');
  assert.equal(a.gain.ramps.length, 20);
  assert.equal(a.gain.ramps.at(-1)[1], 7.6);
  at(4, 'sky');
  assert.equal(tracks.length, 2);
  assert.equal(b.clip.loads, 0);
  assert.ok(Math.abs(a.gain.start ** 2 + b.gain.start ** 2 - 1) < 1e-6);
  at(4.15, 'basin');
  assert.equal(b.clip.src, './orra.mp3');
  assert.equal(b.clip.loads, 1);
  b.clip.readyState = 4;
  at(4.2, 'basin');
  music.pause();
  assert.ok(tracks.every((t) => t.clip.paused));
  music.resume('basin');
  assert.ok(tracks.every((t) => !t.clip.paused));
  at(9, 'basin');
  assert.ok(a.clip.paused && !a.clip.src);
  at(10, 'valley');
  assert.equal(a.clip.currentTime, 17.25);
  a.clip.readyState = 4;
  at(10.1, 'valley');
  at(11, 'basin');
  at(12, 'valley');
  at(17, 'valley');
  assert.equal(tracks.length, 2);
  assert.equal(b.clip.src, '');
  assert.equal(music.paused, false);
});

test('switching map targets cancels speculative work without releasing the current village', () => {
  const regions = new Regions(0);
  let abandoned = 0, disposed = 0;
  function site(x) {
    return regions.add({
      x, z: 0, radius: 70,
      *build() {
        let complete = false;
        try {
          yield;
          complete = true;
          return {
            update() {},
            dispose() { disposed++; },
          };
        } finally {
          if (!complete) abandoned++;
        }
      },
    });
  }
  const home = site(0), bridge = site(1900), village = site(3100);
  regions.update({ x: 0, z: 0 }, 1 / 60);
  const current = home.resource;
  const task = regions.prefetch(1900, 0);
  task.next();
  task.return();
  regions.cancelPreview();
  assert.equal(abandoned, 1);
  assert.equal(bridge.task, null);
  assert.equal(home.resource, current);
  assert.equal(disposed, 0);

  for (const _ of regions.prefetch(3100, 0)) {}
  const prepared = village.resource;
  assert.ok(prepared);
  assert.equal(regions.lastX, 0);
  regions.update({ x: 3100, z: 0 }, 1 / 60);
  regions.cancelPreview();
  assert.equal(disposed, 1);
  assert.equal(village.resource, prepared);
  assert.equal(village.age, 1);
  assert.equal(regions.active.size, 1);
});

test('preview terrain keeps the old view intact and hits the warmed lattice on arrival', () => {
  let reads = 0;
  const field = { vertex(i, j) { reads++; return Math.sin(i) + Math.cos(j); } };
  const scene = new T.Scene();
  const move = terrainTiles(scene, field, new T.MeshBasicMaterial());
  const snapshot = () => scene.children.filter(m => m.visible).map(m => [
    m.position.x, m.position.z, m.geometry.attributes.position.data.version,
  ]);
  move(0, 0);
  const previous = snapshot();
  const before = reads;
  for (const _ of move.prepare(612, -1742)) {}
  assert.ok(reads > before);
  assert.deepEqual(snapshot(), previous);
  const warm = reads;
  move(612, -1742);
  assert.equal(reads, warm);
  assert.notDeepEqual(snapshot(), previous);
});

test('staged flower beds stay hidden, cancel cleanly and reuse the exact visible seeds', () => {
  const scene = new T.Scene();
  const scroll = grassland(scene, () => 62, {}, () => false);
  const visible = () => scene.children.filter(o => o.visible);
  scroll(0, 0);
  const home = visible();
  const request = scroll.prepare(438, -1891);
  for (let i = 0; i < 18; i++) request.next();
  request.return();
  scroll.clear();
  assert.deepEqual(visible(), home);
  for (const _ of scroll.prepare(612, -1742)) {}
  assert.deepEqual(visible(), home);
  const cells = scroll(612, -1742);
  scroll.clear();
  const reference = grassland(new T.Scene(), () => 62, {}, () => false)(612, -1742);
  for (const [key, expected] of reference) {
    const bed = cells.get(key).batch[0];
    if (!expected.batch[0].visible) continue;
    assert.equal(bed.count, expected.batch[0].count);
    assert.deepEqual(bed.data.subarray(0, bed.count * 11), expected.batch[0].data.subarray(0, bed.count * 11));
  }
});


test('paused previews share the live buffers, limit work and leave the canvas untouched', () => {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera();
  const previous = new T.WebGLRenderTarget(8, 8);
  let target = previous, renders = 0, linked = false, reads = 0;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(3 * 1024 * 256), 3));
  const program = { program: {}, isReady: () => linked, getUniforms() { reads++; } };
  const renderer = {
    getRenderTarget: () => target,
    setRenderTarget(value) { target = value; },
    compile: () => [new T.MeshBasicMaterial()],
    properties: { get: () => ({ currentProgram: program }) },
    render(group, view) {
      renders++;
      assert.equal(target.width, 1);
      assert.equal(view, camera);
      assert.equal(group.children.length, 1);
      const mesh = group.children[0];
      assert.equal(mesh.geometry, geometry);
      assert.equal(mesh.frustumCulled, false);
      assert.equal(mesh.material.visible, false);
    },
  };
  const gpu = regionGPU(renderer, camera, scene);
  gpu.upload(geometry);
  assert.ok(gpu.full);
  gpu.cancel();
  gpu.flushPreview();
  assert.equal(renders, 0);
  gpu.compile(scene);
  gpu.upload(geometry);
  gpu.flushPreview();
  assert.equal(target, previous);
  assert.equal(renders, 1);
  assert.equal(gpu.full, false);
  assert.equal(reads, 0);
  linked = true;
  gpu.flushPreview();
  gpu.compile(scene);
  gpu.clear();
  assert.equal(reads, 1);
  assert.equal(renders, 1);

  const fog = (scene.fog = new T.FogExp2());
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: new T.Texture() }));
  const surface = mesh.material;
  mesh.customDepthMaterial = new T.MeshDepthMaterial();
  renderer.compile = (item) => {
    assert.equal(scene.fog, null);
    assert.equal(item.material, mesh.customDepthMaterial);
    assert.equal(item.material.side, T.BackSide);
    assert.equal(item.material.map, surface.map);
    assert.equal(target.width, 1);
    throw new Error('compile interrupted');
  };
  assert.throws(() => gpu.compileDepth(mesh), /compile interrupted/);
  assert.equal(scene.fog, fog);
  assert.equal(target, previous);
  assert.equal(mesh.material, surface);
  assert.equal(mesh.customDepthMaterial.side, T.FrontSide);
  assert.equal(mesh.customDepthMaterial.map, null);
});

test('static baked arrays retire only on upload and rebuild exactly after eviction', () => {
  const stream = new Scenery(), group = new T.Group();
  const uploads = [];
  const regions = new Regions(0, {
    clear() {}, compile() {}, upload(g) { uploads.push(g); },
  });
  stream.box(0, 0, 0, 2, 2, 2, 0x8a6e45, 5);
  stream.stream(regions, group, new T.MeshLambertMaterial(), { x: 0, z: 0, full: 50, fade: 10 });
  const go = (x) => regions.update({ x, z: 0 }, 1 / 60);
  go(0);
  const [first] = uploads;
  const streams = (g) => [...Object.values(g.attributes), g.index];
  const originals = streams(first).map((a) => a.array.slice());
  const counts = streams(first).map((a) => a.count);
  for (const a of Object.values(first.attributes)) a.onUploadCallback();
  assert.ok(first.index.array);
  first.index.onUploadCallback();
  go(5);
  assert.equal(uploads.length, 1);
  assert.ok(streams(first).every((a) => a.array === null));
  assert.deepEqual(streams(first).map((a) => a.count), counts);
  assert.ok(first.boundingSphere.radius > 0);
  go(600);
  assert.equal(stream.baked.length, 0);
  go(0);
  assert.equal(uploads.length, 2);
  assert.deepEqual(streams(uploads[1]).map((a) => a.array), originals);
});

test('terrain workers drop stale replies, bound the queue and fall back after a failure', () => {
  const slots = [], replies = [];
  const queue = terrainQueue(() => {
    const slot = {
      sent: [],
      postMessage(message) { this.sent.push(message); },
      terminate() { this.closed = true; },
      finish() {
        const { id, batch } = this.sent.shift();
        this.onmessage({ data: { id, tiles: batch } });
      },
    };
    slots.push(slot);
    return slot;
  }, 2);
  const collect = (tile) => replies.push(tile.key);
  queue.start(Array.from({ length: 480 }, (_, i) => ({ key: i })), collect);
  assert.deepEqual(slots.map((slot) => slot.sent[0].batch.length), [8, 8]);
  queue.start([{ key: 'north' }], collect);
  assert.equal(queue.pending, 1);
  slots[1].finish();
  slots[0].finish();
  assert.deepEqual(replies, []);
  slots[1].finish();
  assert.deepEqual(replies, ['north']);
  assert.equal(queue.pending, 0);
  queue.start([{ key: 'west' }], collect);
  queue.cancel();
  slots[0].finish();
  assert.deepEqual(replies, ['north']);
  slots[0].onerror({ preventDefault() {} });
  assert.ok(slots.every((s) => s.closed));
  assert.equal(queue.available, false);
  assert.equal(queue.pending, 0);
});

test('partially prepared terrain is identical on cancellation, failure and immediate arrival', () => {
  const field = { vertex(i, j) { return Math.sin(i * 0.2) + Math.cos(j * 0.8); } };
  const scene = new T.Scene(), reference = new T.Scene(), mat = new T.MeshBasicMaterial();
  const slot = { postMessage(message) { this.current = message; }, terminate() {} };
  const queued = terrainTiles(scene, field, mat, terrainQueue(() => slot, 1));
  const direct = terrainTiles(reference, field, mat, terrainQueue(() => {}, 0));
  queued(0, 0);
  const preview = queued.prepare(612, -1742);
  preview.next();
  preview.return();
  queued.cancel();
  const other = queued.prepare(438, -1930);
  other.next();
  const stale = slot.current;
  slot.onmessage({ data: { id: stale.id, tiles: [] } });
  const { id, batch } = slot.current;
  const tiles = batch.map((spec) => {
    const heights = new Float32Array(heightLength), mask = new Float32Array(maskLength);
    sample(field, spec, heights);
    paint(spec, mask);
    return { key: spec.key, heights, mask };
  });
  slot.onmessage({ data: { id, tiles } });
  slot.onmessageerror({ preventDefault() {} });
  other.next();
  other.return();
  queued(438, -1930);
  direct(438, -1930);
  const collect = (group) => new Map(group.children.filter((m) => m.visible).map((mesh) => {
    const a = mesh.geometry.attributes.position;
    const bounds = mesh.geometry.boundingSphere.clone();
    mesh.geometry.computeBoundingSphere();
    assert.deepEqual(mesh.geometry.boundingSphere, bounds);
    return [[mesh.position.x, mesh.position.z, a.getX(1)].join(','), a.data.array];
  }));
  assert.deepEqual(collect(scene), collect(reference));
});

test('a cancelled landmark can be rebuilt in slices without losing the hand-painted meadow', () => {
  const scene = new T.Scene();
  const shared = { night: {}, halo: {}, split: {}, gust: { value: 0 }, clock: {}, feet: {}, grade: {} };
  const draw = wonderScenes(scene, new T.Texture(), makeField().height, shared, { box() {} });
  const p = { x: 0, z: 0, time: 0, split: 0 };
  draw(p, 0);
  const partial = draw.prepare(612, -1742);
  for (let i = 0; i < 6; i++) partial.next();
  partial.return();
  draw.cancel();
  assert.ok(scene.children.filter((child) => child.isGroup).every((g) => !g.visible && !g.children.length));
  let slices = 0;
  for (const _ of draw.prepare(612, -1742)) slices++;
  assert.ok(slices > 20);
  assert.ok(scene.children.filter((child) => child.isGroup).every((g) => !g.visible));
  draw({ ...p, x: 612, z: -1742 }, 0);
  let colors;
  scene.traverseVisible(({ geometry }) => {
    if (geometry?.attributes.treePart) colors = geometry.attributes.color;
  });
  assert.ok(colors?.count > 10000);
  assert.ok(colors.array.every(Number.isFinite));
});

test('the glacier mine fades its lamp without changing the global light count', () => {
  const scene = new T.Scene();
  const shared = { night: {}, halo: {}, split: {}, gust: { value: 0 }, clock: {}, feet: {}, grade: {} };
  const draw = wonderScenes(scene, new T.Texture(), makeField().height, shared, { box() {} });
  const lamps = () => {
    const active = [];
    scene.traverseVisible((obj) => { if (obj.isPointLight) active.push(obj); });
    return active;
  };
  const p = { x: 0, z: 0, time: 0, split: 0 };
  draw(p, 0);
  const [lamp] = lamps();
  assert.equal(lamp.intensity, 0);
  for (const _ of draw.prepare(108, -945)) {}
  assert.equal(lamp.intensity, 0);
  draw.cancel();
  draw({ ...p, x: 108, z: -945 }, 0);
  assert.deepEqual(lamps(), [lamp]);
  assert.deepEqual(lamp.position.toArray(), [-61, 77, -1167]);
  assert.equal(lamp.intensity, 75);
  draw(p, 0);
  assert.deepEqual(lamps(), [lamp]);
  assert.equal(lamp.intensity, 0);
});
