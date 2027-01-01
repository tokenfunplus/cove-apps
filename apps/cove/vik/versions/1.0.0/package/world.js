import { shopSigns } from './shop-signs.js';
import { roomScene } from './room-scene.js';
import {precipitation} from './precipitation.js';
import {evening} from './evening.js';
import {elementalArt} from './elemental-art.js';
import {windbellArt} from './windbell-art.js';
import {timberScene} from './timber-art.js';
import {templeEntrances} from './temple-entrances.js';
import {outerScenery} from './outcrops.js';
import { furnace } from './furnace.js';
import { createInterior } from './vault-scene.js';
import { caveMouth } from './cave-mouth.js';
import { basalt } from './basalt.js';
import { eruption } from './eruption.js';
import { wildScene } from './wild-scene.js';
import { caches } from './caches.js';
import { lakeOffset, basinShift } from './wonders.js';
import { wonderScenes } from './wonder-scenes.js';
import { createWayfinder } from './wayfinder.js';
import { artEffects } from './art-effects.js';
import { createImpacts } from './impact.js';
import { huntSigns } from './hunt-signs.js';
import { makeBeast } from './range-beasts.js';
import {trialBeasts} from './trial-guard.js';
import { createSentinel } from './sentinel.js';
import { cloudbanks } from './cloudbanks.js';
import { island } from './island.js';
import { islandHeight } from './isle.js';
import { plumeStone } from './plume-stone.js';
import { featherStone } from './flight.js';
import { thermals } from './thermals.js';
import { avalanche } from './avalanche.js';
import { colossi } from './colossi.js';
import { signs } from './signs.js';
import { skates } from './skates.js';
import { haven } from './haven.js';
import { coastalIslands } from './shore-art.js';
import { sanctuary } from './sanctuary.js';
import { crossing } from './crossing.js';
import { details } from './trails.js';
import * as T from './three.js';
import { undersea } from './undersea.js';
import { ocean } from './ocean.js';
import { smooth, makeField, walkingSurface, huts, cows, fence, tower } from './valley.js';
import { createLandscape, cloudLight } from './landscape.js';
import { blocked, forest } from './flora.js';
import { wilds, wildSize, wildTile, prepareWoods } from './wilds.js';
import { alpineDetails } from './alpine-details.js';
import { grassland } from './meadow.js';
import { createVillage } from './village.js';
import { hares } from './hares.js';
import { butterflies } from './butterflies.js';
import { breezeAt } from './weather.js';
import { Scenery } from './scenery.js';
import { regionGPU } from './region-gpu.js';
import { Regions } from './regions.js';
import { residents } from './residents.js';
import { portraitCamera } from './portrait.js';
import { createTraveler } from './traveler.js';
import { mountCache } from './mount-cache.js';
import { createSkiff } from './skiff.js';
import { createBelfry } from './belfry.js';
import { wake } from './wake.js';
import { hoofbeats } from './hoofbeats.js';

export function buildWorld(canvas, colliders) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0x81bbfa);
  scene.fog = new T.FogExp2(0xa6d3f2, 0.00246);
  const camera = new T.PerspectiveCamera(54, 16 / 9, 0.075, 3500);
  const storm = new T.Color(0x556e9a);
  const sun = new T.DirectionalLight(0xffefcf, 2.54);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 0.3, far: 125 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00018;
  scene.add(new T.HemisphereLight(0xd1e6ff, 0xe0d8d4, 1.68), sun, sun.target);
  const field = makeField(),
    height = field.height;

  // Reflections omit dense blades and include the traveler on the lake.
  scene.traverse((obj) => {
    if (obj.isLight || obj.isMesh) obj.layers.enable(1);
  });
  const landscape = createLandscape(scene, field);
  const gpu = regionGPU(renderer, camera, scene);
  const regions = new Regions(2.2, gpu);
  const vents = eruption(scene, landscape.shared, regions);
  const drawWeather=precipitation(scene,height,landscape.shared,camera);
  const drawEvening=evening(scene,height);
  const coastWeather = ocean(scene, landscape.shared, height, colliders, sun);
  const stacks=basalt(scene,height,colliders,landscape.shared);
  const outer=outerScenery(scene,height,colliders,landscape.shared);
  const drawFurnace = furnace(scene,height,colliders,landscape.shared);
  const village = createVillage(scene, height, regions, landscape.shared, Scenery);
  const shells = huts.map(([x, z, r, s]) => [village.chalet(x, height(x, z), z, r, s)]);
  for (const [x, z, r, s] of cows) village.cow(x, height(x, z), z, r, s);
  village.tower(tower[0], 0, tower[1], 0, 1).traverse((obj) => obj.layers.enable(1));
  village.fence(fence.map(([x, z]) => [x, height(x, z), z]));
  village.finish();
  const westTower = village.tower(tower[0] + lakeOffset, 0, tower[1], 0, 1);
  westTower.traverse((obj) => obj.layers.enable(1));
  const annex = new T.Group();
  annex.position.x = lakeOffset;
  scene.add(annex);
  const remoteBell = createBelfry(annex, village.woodAtlas);
  const belfry = createBelfry(scene, village.woodAtlas);
  const skiff = createSkiff();
  scene.add(skiff.root);
  skiff.root.traverse((o) => o.layers.enable(1));
  const ripples = wake(scene);
  let mirrored = false;
  const drawLogs=timberScene(scene,colliders,landscape.shared);
  const drawElements=elementalArt(scene,height,landscape.shared);
  const drawBells=windbellArt(scene,height);
  const trees = forest(scene, height, colliders, landscape.shared);
  const grass = grassland(scene, height, landscape.shared, blocked);
  const wilderness = wilds(scene, height, landscape.shared);
  const forestWarmup = wilderness.prepare(gpu);
  let forestReady = false;
  const crossingFrame = crossing(scene, height, colliders, landscape.shared, village.woodAtlas, regions);
  const sanctuaryFrame = sanctuary(scene, height, colliders, landscape.shared, village.woodAtlas, regions);
  const havenFrame = haven(scene, height, colliders, landscape.shared, village.woodAtlas, regions, shells);
  const interiors = new Map();
  const entrances = templeEntrances(scene, height);
  const mouth = caveMouth(scene, height);
  const encounter = wildScene(scene, height);
  const treasureFrame = caches(scene, height);
  const wayfinder = createWayfinder(scene, height);
  const techniques = artEffects(scene, height);
  const impacts = createImpacts(scene, height);
  const warnZones = huntSigns(scene, height);
  const guardians = [];
  const dens = new Map();
  const beasts=trialBeasts(scene);
  function courtyard(p, dt, time) {
    const cache = p.combat.cache;
    const nearby = cache
      ? Math.hypot(p.x - cache.x, p.z - cache.z) < 76 && Math.abs(p.y - p.combat.enemies[0].y) < 70
      : Math.abs(p.z + 2094) < 96 && Math.abs(p.x - 391) < 96 && Math.abs(p.y - 132) < 94;
    warnZones(p);
    if(beasts(p,time,nearby)){
      for (const model of guardians)if(model)model.root.visible=false;
      impacts(p,dt,time);return;
    }
    if (!nearby && !guardians.length) return;
    for (const [index, enemy] of p.combat.enemies.entries()) {
      const key = enemy.beast ? enemy.beast + index : '';
      if (guardians[index]?.key !== key) {
        if (guardians[index]) guardians[index].root.visible = false;
        guardians[index] = null;
      }
      if (!guardians[index] && (enemy.state === 'dead' || !nearby)) continue;
      if (!guardians[index]) {
        const slot = key || 'guard' + index;
        if (!dens.has(slot)) {
          const model = enemy.beast ? makeBeast(enemy.beast) : createSentinel(enemy.alpha);
          model.key = key;
          scene.add(model.root);
          dens.set(slot, model);
        }
        guardians[index] = dens.get(slot);
      }
      const { root, update } = guardians[index];
      root.visible = nearby && enemy.state !== 'dead';
      if (!root.visible) continue;
      root.position.set(enemy.x, enemy.y, enemy.z);
      root.rotation.y = -enemy.yaw;
      update(enemy, dt, time);
    }
    impacts(p, dt, time);
  }
  const cairn = plumeStone(scene, height, featherStone);
  const updrafts = thermals(scene, height);
  const islandFrame = island(scene, landscape.shared);
  const clouds = cloudbanks(scene, landscape.shared);
  const landmarks = signs(scene, regions);
  const skatesFrame = skates(scene, regions);

  const dustFrame = avalanche(scene, height, landscape.shared);
  const wonderFrame = wonderScenes(scene, village.woodAtlas, height, landscape.shared, colliders, gpu);
  const colossiFrame = colossi(scene, height, landscape.shared);
  const peaks = alpineDetails(scene, height, colliders, landscape.shared, village.woodAtlas, regions);
  // Route previews can inspect an unloaded forest. Reuse the very same
  // deterministic roots that the instanced tree renderer draws at arrival.
  colliders.setTerrainObstacles((x, z) => {
    const solids = [];
    for (let i = Math.floor((x - 10) / wildSize); i <= Math.floor((x + 10) / wildSize); i++)
      for (let j = Math.floor((z - 10) / wildSize); j <= Math.floor((z + 10) / wildSize); j++)
        for (const o of wildTile(i, j, height)) {
          if (Math.abs(o.x - x) < 6.5 + o.r && Math.abs(o.z - z) < 6.5 + o.r) solids.push(o);
        }
    return solids;
  });
  const wings = butterflies(scene, height);
  const flocks = details(scene, height, colliders, village.woodAtlas);
  const rabbits = hares(scene, height, colliders);
  const ground = walkingSurface(height);
  let onIsland = false,
    onTide = false;
  const avatar = createTraveler((x, z) =>
    onTide
      ? Math.max(ground(x, z), 0.08)
      : onIsland
        ? Math.max(ground(x, z), islandHeight(x, z))
        : ground(x, z),
  );
  const mounts = mountCache(scene, ground, landscape.shared, regions);
  scene.add(avatar.root);
  avatar.root.traverse((o) => o.layers.enable(3));
  let diveFrame;
  const fill = scene.children.find((o) => o.isHemisphereLight);
  sun.layers.enable(3);
  fill.layers.enable(3);
  const portrait = portraitCamera(ground, colliders);
  residents(regions, scene, landscape.shared);
  const kick = hoofbeats(scene, ground);
  const pigments = new Set();
  for (const model of [avatar, skiff])
    model.root.traverse(({ material }) => {
      if (material?.isMeshLambertMaterial) pigments.add(material);
    });
  scene.traverse(({ material }) => {
    if (material?.isMeshLambertMaterial && material.map === village.woodAtlas) pigments.add(material);
  });
  for (const material of pigments) cloudLight(material, landscape.shared);
  shells.push(scene.children.filter((obj) => obj.name === 'Icefield Hut' || obj.name === 'Hut windows'));
  const islandsFrame = coastalIslands(scene,height,colliders,landscape.shared,village.woodAtlas,regions,shells);
  shopSigns(scene, height, shells);
  const drawRoom = roomScene(village.woodAtlas, height);
  // Only one destination can be in flight. While a menu is open the
  // previous frame stays intact, including its terrain and grass rings.
  function* architecture(x, z) {
    while (!forestReady) {
      forestReady = forestWarmup.next().done;
      yield;
    }
    wayfinder.prepare(gpu);
    yield;
    yield* regions.prefetch(x, z);
    yield* encounter.prepare(x, z, gpu);
    yield* wonderFrame.prepare(x, z);
  }
  function* groundCover(x, z) {
    yield* grass.prepare(x, z);
    yield* prepareWoods(x, z, height);
  }
  let destination, buildings, terrain, cover, timer;
  function finishPreview() {
    clearTimeout(timer);
    timer = null;
    buildings?.return();
    cover?.return();
    terrain?.return();
    buildings = cover = terrain = destination = null;
  }
  function preview(point) {
    if (destination && point && destination.x === point.x && destination.z === point.z) return;
    if (destination) {
      finishPreview();
      gpu.cancel();
      regions.cancelPreview();
      wonderFrame.cancel();
      landscape.cancel();
      grass.clear();
    }
    if (!point) return;
    destination = point;
    const { x, z } = point;
    terrain = landscape.prepare(x, z);
    terrain.next(); // Dispatch before the next animation frame.
    cover = groundCover(x, z);
    buildings = architecture(x, z);
    schedule();
  }
  // Use the idle time between menu frames for deterministic CPU work.
  // Keep all scene uploads on the animation frame and always let input run.
  function work(until) {
    while ((terrain || cover) && performance.now() < until) {
      if (cover && cover.next().done) cover = null;
      if (terrain && terrain.next().done) terrain = null;
    }
  }
  function schedule() {
    if (timer != null || (!terrain && !cover)) return;
    timer = setTimeout(() => {
      timer = null;
      if (!destination || document.hidden) return;
      work(performance.now() + 5);
      schedule();
    }, 0);
  }
  function prepare() {
    if (!destination) return;
    const until = performance.now() + 7;
    while (buildings && !gpu.full && performance.now() < until) {
      if (buildings.next().done) buildings = null;
    }
    gpu.flushPreview();
    work(until);
    schedule();
  }
  function draw(p, dt, time, distance = 8) {
    if (destination) {
      if (Math.hypot(destination.x - p.x, destination.z - p.z) > 18 || p.inVault || p.room || p.depth > 0)
        preview(null);
      else finishPreview();
    }
    camera.layers.set(0);
    if (p.room) {
      return drawRoom(renderer, camera, p, dt, time, distance,
        (target) => outside(p, dt, time, distance, target));
    }
    if (p.inVault) {
      if (!interiors.has(p.vaultId)) interiors.set(p.vaultId, createInterior(p.vaultId));
      return interiors.get(p.vaultId)(renderer, camera, p, dt, time, distance);
    }
    return outside(p, dt, time, distance);
  }
  function outside(p, dt, time, distance, target) {
    const weather = breezeAt(time,p.climate);
    landscape.shared.gust.value = weather.gust;
    flocks(time);
    const solo = target || portrait(camera, p, dt);
    avatar.root.visible = !solo && (distance > 1.23 || !!p.speaker);
    mounts.sync(p, dt, avatar.root.visible);
    regions.update(p, dt, time, weather.gust);
    // Keep the same work spread out on foot if the map is never opened.
    if (!forestReady && !regions.jobs.length) forestReady = forestWarmup.next().done;
    const { x, y, z } = p;
    avatar.root.position.set(x, y, z);
    const boat = p.boat;
    skiff.root.position.set(boat.x, 0, boat.z);
    skiff.root.rotation.y = -boat.yaw;
    const pose = skiff.update(dt, boat);
    landscape.shared.skiffMotion.value = Math.min(1, Math.abs(boat.speed) / 5);
    landscape.shared.boatFrame.value.set(boat.x, boat.z, Math.cos(boat.yaw), Math.sin(boat.yaw));
    ripples(boat, pose, dt);
    const west = basinShift(p.x);
    westTower.visible = annex.visible = Math.hypot(p.x - lakeOffset - 77, p.z + 103) < 550;
    if (annex.visible) remoteBell(p.time, p.time - p.ringTime);
    belfry(p.time, west ? 100 : p.time - p.ringTime);

    const reflectTraveler = p.treading || p.onLake || p.skim > 0;
    if (mirrored !== reflectTraveler) {
      mirrored = reflectTraveler;
      avatar.root.traverse((o) => (mirrored ? o.layers.enable(1) : o.layers.disable(1)));
    }
    avatar.root.rotation.y = -p.yaw + (boat.aboard > 0 ? Math.PI : 0);
    const h = p.horse;
    const saddle = mounts.saddle;
    onIsland = p.island;
    onTide = p.treading;
    techniques(p);
    avatar.update(
      dt,
      p,
      weather.gust,
      p.mount > 0 ? saddle : undefined,
      boat.aboard > 0 ? pose : undefined,
    );
    kick(h, saddle?.hoof, time, weather.gust, canvas.height * camera.projectionMatrix.elements[5] * 0.5);
    landscape.shared.tracks.value.set(Math.sin(p.yaw), -Math.cos(p.yaw));
    landscape.shared.rider.value = p.mount;
    const a = Math.round(x * 4) / 4,
      b = Math.round(y * 4) / 4,
      c = Math.round(z * 4) / 4;
    sun.target.position.set(a, b, c);
    sun.position.set(a - 38, b + 45, c + 20);
    const e = p.peak;
    const eclipse = e
      ? (1 - smooth(274, 672, Math.hypot(p.x - e.x, p.z - e.z))) *
        (1 - smooth(245, 480, p.y)) *
        smooth(1.45, 5.9, e.age)
      : 0;
    // The two snowbound hollows sit under a low overcast. Keep the effect
    // local, including in altitude, so the valley and the high sky stay clear.
    const cloud = Math.max(
      smooth(202, 74, Math.hypot(x + 215, z + 1574, y - 276)),
      smooth(167, 64, Math.hypot(x - 973, z + 2311, y - 238)),
    );
    landscape.shared.eclipse.value = Math.max(eclipse, 0.78 * cloud);
    const dusk = wonderFrame(p, weather.gust);
    scene.fog.density = (0.00246 - 0.00182 * smooth(70, 295, y)) * (1 - eclipse * 0.21) + cloud * 0.00196;
    coastWeather.update(p, dt, time);
    // The sundial establishes fresh daylight and fog before local shadows.
    sun.intensity *= (1 - 0.65 * eclipse - 0.25 * cloud) * (1 - 0.78 * dusk);
    scene.fog.color.lerp(storm, Math.max(eclipse * 0.68, dusk, 0.52 * cloud));
    islandsFrame(p, time);
    landscape.shared.feet.value.set(x, y, z);
    landscape.update(time);
    if (p.depth > 0 && camera.position.y < 0) {
      diveFrame ??= undersea(scene, landscape.shared, height);
      camera.layers.set(3);
      const dim = smooth(18, 130, p.depth);
      scene.fog.color.setRGB(0.008 - 0.006 * dim, 0.18 - 0.168 * dim, 0.34 - 0.285 * dim);
      scene.fog.density = p.equipped.includes('tideglass') ? 0.0175 : 0.029;
      sun.color.setRGB(0.31 - 0.18 * dim, 0.83 - 0.37 * dim, 1);
      sun.intensity = 1.68 - 0.81 * dim;
      fill.intensity = 1.52 - 0.59 * dim;
      diveFrame(p, time);
      renderer.render(scene, camera);
      return { weather, phase: avatar.phase, hoof: saddle?.hoof };
    }
    vents(p);
    stacks(p);
    drawFurnace(p, time);
    village.update(dt, time, p);
    rabbits(p, dt, time);
    drawLogs(p,dt);
    drawElements(p,dt);
    drawWeather(p,dt,time);
    drawEvening(p,time);
    drawBells(p,dt);
    trees(x, z);
    wilderness(x, z);
    cairn(p, dt, time, weather.gust);
    updrafts(p, dt, time, weather.gust);
    islandFrame(p, dt, time, weather.gust);
    clouds(p, dt, time, weather.gust);
    landscape.shared.skim.value.set(p.x, p.z, p.skim, p.yaw);
    skatesFrame(p, dt, time, weather.gust);
    landmarks(p, time);
    colossiFrame(p, time);
    dustFrame(p);
    havenFrame(p, dt, time, weather.gust);
    sanctuaryFrame(p, dt, time, weather.gust);
    courtyard(p, dt, time);
    encounter(p, p.time);
    wayfinder(p, dt, time);
    mouth(p, dt, time);
    entrances(p, dt, time);
    treasureFrame(p, dt, time);
    crossingFrame(p, dt, time, weather.gust);
    peaks(p, dt, time, weather.gust, avatar.phase, saddle?.hoof, saddle?.phase);
    const cells = grass(camera.position.x, camera.position.z, camera);
    grass.clear();
    wings(cells, p, camera.position, dt, time, weather.gust);
    outer(p,camera,time);
    if (target) {
      const hidden = (shells[p.room.id] || []).filter((obj) => obj.visible);
      for (const obj of hidden) obj.visible = false;
      try {
        renderer.setRenderTarget(target);
        renderer.render(scene, camera);
      } finally {
        for (const obj of hidden) obj.visible = true;
      }
    } else {
      landscape.reflect(renderer, camera);
      renderer.render(scene, camera);
    }
    return { weather, phase: avatar.phase, hoof: saddle?.hoof };
  }
  return { camera, renderer, field, landscape, regions, draw, preview, prepare };
}
