import { windowCamera, panWindow } from './cabin-views.js';
import { enterHouse,leaveHouse,walkInside,roomCamera } from './indoors.js';
import { restoreProvisions,tickProvisions,sprintFactor,jumpFactor } from './provisions.js';
import {restoreClimate,advanceClimate,canWait,dayLength} from './climate.js';
import {bells} from './windbells.js';
import {createElements} from './elements.js';
import {createTimber} from './timber.js';
import {offshore} from './frontier.js';
import { startHeat, heatStep } from './magma.js';
import { sanctums, adjust, traceRoots, portalStop, reward } from './sanctums.js';
import {
  cave,
  snowExit,
  restoreVault,
  vaultAction,
  vaultClear,
  vaultResolve,
  caveCamera,
  strikeCrystal,
} from './vault.js';
import { equip } from './treasures.js';
import {supports} from './trail-sites.js';
import { caveCeiling, islandAt } from './skerries.js';
import {shrines} from './trials.js';
import { fieldChests as chests, mechanisms } from './treasures.js';
import { cover, rideWild, collectWild } from './wildlife.js';
import { firstWonder, atlasSites as sites } from './valley.js';
import {
  surfaceY,
  canStand,
  updateWonders,
  initWonders,
  advanceShelf,
  safeShelf,
  catchShelf,
  hint,
  lowGravity,
  lakeOffset,
  basinShift,
  westTowerX,
  turtle,
  skiffPoint,
} from './wonders.js';
import { peakWall, shock } from './sleeper.js';
import { advanceVale, resetVale, stepOff, keepClear, obstructsVale, deck } from './longwalk.js';
import { atDial, keepsakes, loadJourney, landing } from './journey.js';
import { createCombat } from './combat.js';
import { createFlight, insideIsle, featherStone, canTakeFeather } from './flight.js';
import { islandHeight, clearIsland } from './isle.js';
import { waterline } from './hinterland.js';
import { clamp, skySite,lakeSite, huts, cows, fence, tower } from './valley.js';

import { neighborhood } from './neighbors.js';
import { createBoating } from './boating.js';
import { createRiding, paces, ridingRadius } from './riding.js';
import { obstruction } from './diving.js';
import { specialTravel, wingCommand } from './mythic.js';

const { cos, sin, exp, hypot, atan2, PI, min, max } = Math;
const controls=[...mechanisms,...shrines];
const angle = (x) => atan2(sin(x), cos(x));
const ease = (rate, dt) => 1 - exp(-rate * dt);
const radius = 0.31;
export function collisions() {
  const timber = createTimber();
  const buckets = new Map();
  const keyOf = (i, j) => i + ',' + j;
  const cache = new Map();
  let nearby;
  function box(x, z, w, d, rot, h, type, fades = false) {
    if(nearby)cache.clear();
    const r = hypot(w, d) + 1.8;
    const item = { x, z, w, d, c: cos(rot), s: sin(rot), h, type, fades };
    for (let i = Math.floor((x - r) / 9); i <= Math.floor((x + r) / 9); i++)
      for (let j = Math.floor((z - r) / 9); j <= Math.floor((z + r) / 9); j++) {
        const key = keyOf(i, j);
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(item);
      }
  }
  for (const b of bells) box(b.x,b.z,0.39,0.39,0,1.8,'bell');
  for (const o of chests) {
    box(o.x, o.z, 0.68, 0.44, o.yaw, 0.89, 'rock');
    for (const s of o.stones || []) box(s.x, s.z, 0.47, 0.47, s.yaw, 1.65, 'rune');
  }
  for(const b of shrines)for(const [u,v,w,d,h] of supports(b.region)){
    box(b.x+u*cos(b.yaw)+v*sin(b.yaw),b.z+v*cos(b.yaw)-u*sin(b.yaw),w,d,b.yaw,h,'rock',true);
  }
  const tree = sanctums.wood;
  const rot = tree.yaw;
  box(tree.x - 3.5 * sin(rot), tree.z - 3.5 * cos(rot), 2.95, 1.65, rot, 20, 'wood');
  for (const s of [-1, 1])
    box(tree.x + s * 3.25 * cos(rot), tree.z - s * 3.25 * sin(rot), 0.88, 2.15, rot, 9, 'wood');
  // The arch projects out of the rock face. Keep the climb above it walkable.
  for (const s of [-1, 1])
    box(
      cave.x + s * 3.33 * Math.cos(cave.yaw),
      cave.z - s * 3.33 * Math.sin(cave.yaw),
      0.98,
      1.5,
      cave.yaw,
      4.1,
      'rock',
    );
  box(cave.x - 2.6 * Math.sin(cave.yaw), cave.z - 2.6 * Math.cos(cave.yaw), 4.15, 1.5, cave.yaw, 3, 'rock');
  box(
    cave.x - 0.68 * Math.sin(cave.yaw),
    cave.z - 0.68 * Math.cos(cave.yaw),
    2.48,
    1,
    cave.yaw,
    4.6,
    'rock',
  );
  for (const [x, z, r, h] of cover) box(x, z, r * 0.85, r * 0.85, 0, h, 'rock');
  box(featherStone.x, featherStone.z, 0.75, 0.75, 0, 1, 'rock');
  for (const [x, z, yaw, s] of huts) box(x, z, 5.37 * s, 3.86 * s, yaw, 6.8 * s, 'house');
  for (const [x, z, yaw, s] of cows)
    box(x + 0.14 * sin(yaw), z + 0.14 * cos(yaw), 0.38 * s, 1.21 * s, yaw, 1.48 * s, 'cow');
  for (let i = 1; i < fence.length; i++) {
    const [x, z] = fence[i - 1],
      [a, b] = fence[i];
    box((x + a) * 0.5, (z + b) * 0.5, 0.075, hypot(a - x, b - z) * 0.5, atan2(a - x, b - z), 1.1, 'fence');
  }
  const none = [];
  function near(x, z) {
    const ix = Math.floor(x / 9),
      iz = Math.floor(z / 9),
      key = keyOf(ix, iz);
    const local = buckets.get(key) || none;
    if (!nearby || x * x + (z + 70) ** 2 < 310 * 310) return local;
    if (!cache.has(key)) {
      const extra = nearby(ix * 9 + 4.5, iz * 9 + 4.5);
      if (cache.size >= 640) cache.delete(cache.keys().next().value);
      cache.set(key, local.concat(extra.map((o) => ({ ...o, w: o.r, d: o.r, c: 1, s: 0 }))));
    }
    return cache.get(key);
  }
  function resolve(p, ground, margin = radius, terrain) {
    for (const o of near(p.x, p.z)) {
      if(o.type==='tree'&&timber.cut(o.x,o.z))continue;
      const x = p.x - o.x,
        z = p.z - o.z;
      let a = x * o.c - z * o.s,
        b = x * o.s + z * o.c;
      const sw = o.w + margin,
        sd = o.d + margin;
      if (Math.abs(a) >= sw || Math.abs(b) >= sd) continue;
      // Flying over a roof must not trigger its ground footprint.
      if (p.flight && p.y > ground + o.h + 0.1) continue;
      // A boulder's shoulder rises toward its crown. Use hoof clearance
      // across that profile so a jump can start right at the near edge.
      if (o.type === 'rock' && p.mounted && !p.grounded) {
        const edge = min(sw - Math.abs(a), sd - Math.abs(b));
        const top = o.h * Math.sqrt(clamp(edge / (margin + 0.25 * o.w)));
        const base = terrain ? terrain(o.x, o.z) : ground;
        if (p.y - base > top) continue;
      }
      // A low rail can be vaulted. Never strand the player inside a solid on landing.
      if (o.type === 'fence' && p.y - ground > o.h) continue;
      if (sw - Math.abs(a) < sd - Math.abs(b)) a = a < 0 ? -sw : sw;
      else b = b < 0 ? -sd : sd;
      p.x = o.x + a * o.c + b * o.s;
      p.z = o.z - a * o.s + b * o.c;
    }
  }
  function obstructed(x, z, y, h, camera = false) {
    for (const o of near(x, z)) {
      const a = x - o.x,
        b = z - o.z;
      if (o.type === 'tree' || o.type === 'cow' || o.type === 'fence' || o.type === 'rune') continue;
      // Shelter fabric and shrine masonry fade across the camera boom.
      // Their colliders remain solid for walking, projectiles and observation.
      if (camera && (o.type === 'tent' || o.fades)) continue;
      const margin = o.type === 'house' && y - h > 2.9 ? 0.62 : 0.2;
      if (
        y < h + o.h + 0.25 &&
        Math.abs(a * o.c - b * o.s) < o.w + margin &&
        Math.abs(a * o.s + b * o.c) < o.d + margin
      )
        return true;
    }
    return false;
  }
  return {
    resolve,
    box,
    timber,
    setTerrainObstacles(get) {
      nearby = get;
      cache.clear();
    },
    clear(x, z, margin = radius) {
      for (const o of near(x, z)) {
        if(o.type==='tree'&&timber.cut(o.x,o.z))continue;
        const a = x - o.x,
          b = z - o.z;
        if (Math.abs(a * o.c - b * o.s) < o.w + margin && Math.abs(a * o.s + b * o.c) < o.d + margin)
          return false;
      }
      return true;
    },
    obstructed,
    tree: (x, z, r) => box(x, z, r, r, 0, 9, 'tree'),
    rock: (x, z, r, h) => box(x, z, r * 0.92, r * 0.92, 0, h, 'rock'),
  };
}

export const minZoom = 1.45,
  maxZoom = 11.5;
const viewDefaults = { bearing: 0, tilt: 0.126, distance: 6.5 };
export function createWalker(terrain, objects) {
  const p = {};
  const elements=createElements(p,terrain,objects);
  const height=elements.surface;
  const view = {};
  const combat = createCombat(p, (x, z) => (p.inVault ? 0 : height(x, z)), {
    channel:(kind,yaw)=>elements.cast(kind,yaw,view.pitch,combat,true),
    obstructed: (x, z, y, h) => (p.inVault ? !vaultClear(p, x, z, 0.08) : objects.obstructed(x, z, y, h)),
    clear: (x, z, r) => (p.inVault ? vaultClear(p, x, z, r) : objects.clear(x, z, r)),
    resolve: (target, y, r) => (p.inVault ? vaultResolve(p, target, r) : objects.resolve(target, y, r)),
  });
  const air = createFlight(p, height, objects);
  const riding = createRiding(
    p,
    (x, z) => (p.shelf === 'road' && x > 815 && z < -3075 ? surfaceY('road', x, z, p.tide) : height(x, z)),
    objects,
  );
  const boating = createBoating(p, view, terrain, objects);
  const neighbors = neighborhood(p, height, objects);
  let coyote = 0,
    jump = 0,
    openOnJump = false,
    followY = 0,
    arm = 1,
    viewDelay = 0,
    lift = 0,
    wingView = 0,
    slopeView = 0,
    inspecting = 0,
    shoulder = 0;
  const onVik = (x, z) => Math.abs(x - 74) < 118 && Math.abs(z + 80) < 123 && height(x, z) < 0;
  const floor = (x, z) =>
    p.inVault ? 0 : p.treading && onVik(x,z) ? .08 : p.shelf
      ? surfaceY(p.shelf, x, z, p.tide)
      : p.onGiant
        ? Math.abs(p.onGiant) === 2
          ? p.peak.y
          : p.giant.y + deck
        : p.island
          ? max(height(x, z), islandHeight(x, z))
          : height(x, z);
  function reset(save) {
    p.camera = null;
    p.room=null;
    restoreVault(p, save);
    p.island=false;
    objects.timber.restore(p,save?.logs,terrain);
    elements.reset(save?.elements);
    p.runePulse = null;
    if (p.inVault) save = { ...save, afloat: false, mounted: false, deck: 0, island: false };
    let {
      x = 0,
      z = 0,
      yaw = 0,
      bearing = 0,
      tilt = viewDefaults.tilt,
      distance = viewDefaults.distance,
    } = save || {};
    p.treading = !!(
      !p.inVault &&
      !save?.afloat &&
      !save?.mounted &&
      !save?.deck &&
      !save?.island &&
      (save?.devReturn || (Array.isArray(save?.treasures) && save.treasures.includes('pearl'))) &&
      (!Array.isArray(save.equipped) || save.equipped.includes('pearl')) &&
      Number.isFinite(x) &&
      Number.isFinite(z) &&
      onVik(x, z)
    );
    // Boat checks include the moving island as well as the bed.
    p.tide = Number.isFinite(save?.tide) ? save.tide : 0;
    p.split = save?.westBell ? 1 : 0;
    if (
      ![x, z, yaw, bearing, tilt, distance].every(Number.isFinite) ||
      !Number.isSafeInteger(Math.trunc(x)) ||
      !Number.isSafeInteger(Math.trunc(z)) ||
      (!p.inVault&&!p.treading&&height(x, z) < Math.min(0,waterline(x,z))-.13 && !boating.valid(save) && !safeShelf(save))
    ) {
      // A changed shoreline or invalid camera should only reset the stop.
      // Keep unlocks, inventory and the selected mount from this save.
      save = { ...save, mounted: false, island: false, afloat: false, deck: 0 };
      x = z = yaw = bearing = 0;
      tilt = viewDefaults.tilt;
      distance = viewDefaults.distance;
    }
    // A camp saved before the basin filled may now be underwater. Keep
    // its progress and move to the nearest bank instead of resetting it.
    const onIsland = !!(
      save?.island &&
      !save.mounted &&
      Number.isFinite(islandHeight(x, z)) &&
      clearIsland(x, z, 0.309)
    );
    if (p.inVault && !vaultClear(p, x, z, 0.25)) {
      x = 0;
      z = -2;
    }
    p.onGiant = 0;
    p.shelf = '';
    air.reset(onIsland, save?.canGlide);
    if (!p.inVault && !onIsland && !safeShelf(save) && waterline(x, z) > 0 && height(x, z) < waterline(x, z) - 0.13) {
      shore: for (let r = 1; r <= 150; r += 2)
        for (let i = 0; i < 24; i++) {
          const u = x + r * cos((i * PI) / 12),
            v = z + r * sin((i * PI) / 12);
          if (height(u, v) > waterline(u, v) + 0.32 && objects.clear(u, v, 0.8)) {
            x = u;
            z = v;
            break shore;
          }
        }
    }
    Object.assign(p, {
      x,
      z,
      y: floor(x, z),
      yaw,
      grounded: true,
      speed: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      turn: 0,
      time: 0,
      slope: 0,
      edge: null,
    });
    Object.assign(view, {
      bearing,
      tilt: clamp(tilt, -1.31, 1.15),
      distance: clamp(distance, minZoom, maxZoom),
    });
    view.yaw = bearing;
    view.pitch = view.tilt;
    view.zoom = view.distance;
    initWonders(p, save);
    riding.reset(save?.mounted === true && (!p.shelf || p.shelf === 'road'), save?.metHorse === true, save);
    boating.reset(save);
    restoreClimate(p,save?.minutes);
    neighbors.reset(save);
    if (p.inVault) {
      p.nearHorse = false;
      p.neighbor = p.nearKind = null;
      p.lakeAction = '';
      p.bySea = false;
    }
    combat.reset(save);
    p.heat = startHeat();
    loadJourney(p, save);
    restoreProvisions(p,save?.provisions);
    if (save?.room) enterHouse(p, view, save.room);
    resetVale(p, save, height);
    p.actionHint = hint(p);
    followY = p.y;
    openOnJump = false;
    coyote = 0.1;
    jump = 0;
    arm = 1;
    p.wild.following = false;
    p.wild.pan = 0;
    viewDelay = lift = shoulder = slopeView = inspecting = wingView = 0;
  }
  reset();
  function recenter() {
    view.bearing = view.yaw + angle((p.room?.yaw ?? p.yaw) - view.yaw);
    view.tilt = viewDefaults.tilt;
    viewDelay = 0.6;
  }
  function look(dx, dy) {
    if (p.room?.lookout) return panWindow(p.room, dx, dy);
    if (p.wild.following) p.wild.breakAway = true;
    if (p.runePulse) p.runePulse.focus = false;
    view.bearing += dx;
    view.tilt = clamp(view.tilt + dy, p.wild.rider === 'whale' ? 0.05 : -1.31, 1.15);
    if (p.peak && Math.abs(dy) > 0.0005) manualPeak = true;
    viewDelay = 1.25;
  }
  function collectFeather() {
    if (!canTakeFeather(p)) return false;
    p.canGlide = true;
    p.featherTime = p.time;
    return true;
  }
  function toggleWings() {
    if (p.treading) return;
    if ((!p.flight || p.leavingShoulder) && hypot(p.vx, p.vz) < 0.35) p.yaw = view.yaw;
    air.deploy();
  }
  function tick(dt, input) {
    if (p.combat.hitStop > 0) {
      p.combat.hitStop = Math.max(0, p.combat.hitStop - dt);
      return;
    }
    p.time += dt;
    updateWonders(p, dt);
    // Preserve the local orbit on both moving decks, including turns
    // across the walking cycle. Manual orbit still controls the view.
    const elder = Math.abs(p.onGiant) === 2;
    const previousDeck = p.onGiant && (elder ? p.peak : p.giant);
    advanceVale(p, height, dt);
    const nextDeck = p.onGiant && (elder ? p.peak : p.giant);
    if (previousDeck && nextDeck) {
      const delta = angle(nextDeck.yaw - previousDeck.yaw);
      view.yaw -= delta;
      view.bearing -= delta;
      followY += nextDeck.y - previousDeck.y;
    }
    advanceClimate(p,dt);
    tickProvisions(p,dt);
    if (p.room) {
      objects.timber.tick(p,dt);
      elements.step(dt,combat);
      neighbors.tick(dt);
      p.neighbor=null;
      if (p.room.lookout) {
        if (Math.hypot(input.forward || 0, input.right || 0) <= .12) {
          panWindow(p.room, (input.pan || 0)*dt*1.3, (input.pitch || 0)*dt);
          return;
        }
        delete p.room.lookout;
      }
      walkInside(p,view,dt,input);
      return;
    }
    if(!p.inVault){
      objects.timber.tick(p,dt);
      elements.step(dt,combat);
    }
    if (
      p.runePulse &&
      (input.forward ||
        input.right ||
        !p.grounded ||
        p.mounted ||
        p.speaker ||
        p.time - p.runePulse.time > 3.2)
    )
      p.runePulse.focus = false;
    p.wild.pitch = view.pitch;
    if (
      !p.inVault &&
      !p.combat.active &&
      (!p.wild.drake.visible || hypot(p.x - 232, p.z + 1660) > 26) &&
      p.grounded &&
      p.rideState === 'foot' &&
      !p.onLake &&
      !p.island &&
      (!p.wild.returnPoint || hypot(p.x - p.wild.returnPoint.x, p.z - p.wild.returnPoint.z) > 32)
    ) {
      p.wild.returnPoint = { x: p.x, z: p.z };
    }
    if (combat.tick(dt, input, view.yaw)) {
      const rim = p.combat.cache?.id === 'kiln';
      view.bearing = view.yaw = p.yaw = rim ? 0.56 : p.combat.cache?.boss ? p.combat.cache.yaw : 0;
      view.tilt = view.pitch = rim ? 0.39 : viewDefaults.tilt;
      followY = p.y;
      arm = 1;
      jump = 0;
      viewDelay = 0;
      return;
    }
    if (!p.speaker) travel(dt, input);
    const refuge = heatStep(p, dt);
    if (refuge) {
      reset({ ...keepsakes(p), ...refuge, mounted: false });
      p.notice = 'Back on cool stone. Your belongings are safe.';
      return;
    }
    if (!p.inVault) neighbors.tick(dt);
    p.actionHint = hint(p);
    if (
      p.deck === 2 &&
      basinShift(p.x) &&
      p.ringing &&
      p.time > p.ringTime + 0.22 &&
      p.time - p.ringTime < 0.4 &&
      !p.toldStairs
    ) {
      p.toldStairs = true;
      p.notice = 'The water is parting. Look under the north side of the tower.';
    }
  }
  function travel(dt, input) {
    viewDelay -= dt;
    if (input.pan || input.pitch) look((input.pan || 0) * dt * 2.27, (input.pitch || 0) * dt * 1.67);
    air.animate(dt);
    const battle = p.combat;
    const w = p.wild,
      d = w.drake,
      age = d.flightAge;
    const watch =
      d.visible &&
      !d.angry &&
      !battle.active &&
      !w.rider &&
      !p.mounted &&
      !p.onLake &&
      !w.aim &&
      !w.ready &&
      p.grounded;
    const offset = angle(atan2(d.x - p.x, p.z - d.z) - view.bearing);
    // Only follow if the traveler was already watching the quiet animal.
    // Never restart a cancelled pan in the course of the same launch.
    if (!(age >= -4 && age < 10.75)) w.breakAway = false;
    if (!watch || input.right || input.forward || viewDelay > 0 || jump > 0 || age >= 10.75 || age < -4) {
      if (w.following) w.breakAway = true;
      w.following = false;
    } else if (
      !w.breakAway &&
      age >= -3.92 &&
      age < 0.55 &&
      Math.abs(offset) < 0.63 &&
      hypot(d.x - p.x, d.z - p.z) < 69 &&
      w.watch === d
    ) {
      w.following = true;
    }
    w.pan +=
      (Number(w.following) - w.pan) * ease(w.following ? 2.4 : w.breakAway && age < 10 ? 8 : 1.78, dt);
    if (w.following) {
      view.bearing += clamp(offset * ease(5.5, dt), -1.75 * dt, 1.75 * dt);
    } else if (
      battle.active &&
      battle.focus &&
      !p.wild.aim &&
      !battle.block &&
      battle.arm !== 'bow' &&
      viewDelay <= 0 &&
      (battle.action === 'attack' || (!input.forward && !input.right))
    ) {
      const e = battle.focus;
      const shoulder = 0.77 * clamp((6 - hypot(e.x - p.x, e.z - p.z)) * 0.25);
      const delta = angle(atan2(e.x - p.x, p.z - e.z) + shoulder - view.bearing);
      view.bearing += clamp(delta * ease(3.85, dt), -3.6 * dt, 3.6 * dt);
    } else if (
      p.inVault &&
      !battle.active &&
      viewDelay <= 0 &&
      !input.forward &&
      !input.right &&
      (p.time - p.guardGateTime < 1.35 || (p.vault.boss && p.time - p.stagTime < 1.35))
    ) {
      // Gently bring the newly opened passage or chest into view, unless the player steers.
      const target = p.vault.boss ? -77 : -45;
      const turn = angle(atan2(-p.x, p.z - target) - view.bearing);
      view.bearing += clamp(turn * ease(4.7, dt), -3.4 * dt, 3.4 * dt);
    } else if (p.flight && viewDelay <= 0) {
      view.bearing += angle(p.yaw - view.bearing) * ease(6.5, dt);
    } else if (p.auto === 'route' && viewDelay <= 0 && p.mounted) {
      view.bearing += angle(p.yaw - view.bearing) * ease(3.6, dt);
    } else if (!p.flight && !p.onLake && input.follow && viewDelay <= 0 && input.forward > 0) {
      view.bearing += input.right * 1.15 * dt;
    }
    if (p.shoulderWind && p.peak && viewDelay <= 0 && p.y > p.peak.y - 4) {
      // On descent keep the landing in sight before lifting to the eye.
      // This only follows the assisted flight. Manual orbit has priority.
      const aloft = clamp((p.y - p.peak.y - 9) / 55);
      const tilt = p.vy < -3 ? -0.26 + 0.65 * aloft : 0.31;
      view.tilt += (tilt - view.tilt) * ease(p.vy < -3 ? 1.76 : 0.84, dt);
    }
    view.yaw += angle(view.bearing - view.yaw) * ease(27, dt);
    view.pitch += (view.tilt - view.pitch) * ease(25, dt);
    view.zoom += (view.distance - view.zoom) * ease(12, dt);

    if (p.wild.rider) {
      followY = p.y;
      jump = 0;
      return;
    }
    if (!p.inVault && (boating.step(dt, input, viewDelay > 0) || riding.step(dt))) {
      followY += (p.y - followY) * ease(13, dt);
      jump = 0;
      return;
    }
    if (p.flight) {
      air.step(dt, input);
      const tilt = -0.094 - p.dive * 0.28 + p.lift * 0.072 - (p.windTrail ? 0.17 : 0);
      slopeView += ((viewDelay > 0 ? 0 : tilt) - slopeView) * ease(3.5, dt);
      followY += (p.y - followY) * ease(17, dt);
      coyote = jump = 0;
      boating.actions();
      return;
    }
    if (p.mounted) {
      riding.steer(dt, view, input);
    } else if ((battle.active || p.wild.ready) && battle.action !== 'idle') {
      combat.steer(dt);
    } else {
      const a = sin(view.yaw),
        b = cos(view.yaw);
      const len = hypot(input.forward, input.right);
      const speed =
        ((battle.block || p.wild.aim ? 0.46 : 1) *
          (input.run ? (p.equipped.includes('boots') ? 10 : 7.4)*(p.equipped.includes("sandlace")?1.16:1)*(p.post?.tailwind>0?1.25:1)*sprintFactor(p) : 3.9)) /
        max(1, len);
      const dx = (a * input.forward + b * input.right) * speed,
        dz = (-b * input.forward + a * input.right) * speed;
      // Ice carries momentum, but braking still stops the player within one plate.
      const traction=elements.icy() ? (len>0?6.5:5) : (len>0?14:21);
      const mix = ease(p.grounded ? traction : 4.1, dt);
      p.vx += (dx - p.vx) * mix;
      p.vz += (dz - p.vz) * mix;
      const target = p.runePulse?.focus ? p.runePulse : null;
      const yawDiff =
        len > 0.04
          ? angle(atan2(dx, -dz) - p.yaw)
          : target
            ? angle(atan2(target.x - p.x, p.z - target.z) - p.yaw)
            : 0;
      const rotate = clamp(yawDiff * ease(19, dt), -dt * 12, dt * 12);
      p.yaw += rotate;
      p.turn += (rotate / dt - p.turn) * ease(8, dt);
    }
    if (p.wild.aim || battle.block) p.yaw = view.yaw;
    coyote = p.grounded ? 0.095 : coyote - dt;
    if (jump > 0 && coyote > 0 && !p.swimming && !p.soaring) {
      p.vy = lowGravity(p.x,p.z) ? 14.8 : p.mounted
        ? paces[p.horse.kind].jump
        : p.equipped.includes('brooch')
          ? 9.75
          : p.wild.rope
            ? 8.86
            : 7.55;
      if (!p.mounted) p.vy *= jumpFactor(p);
      p.grounded = false;
      coyote = jump = 0;
      if (openOnJump) toggleWings();
      openOnJump = false;
    }
    jump -= dt;
    const ox = p.x,
      oz = p.z;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.edge = null;
    if (advanceShelf(p, ox, oz)) {
      coyote = jump = 0;
      return;
    }
    if (p.inVault) {
      vaultResolve(p, p, radius, ox, oz);
      traceRoots(p);
      p.speed += (hypot(p.x - ox, p.z - oz) / dt - p.speed) * ease(21, dt);
      if (!p.grounded) {
        p.vy -= 21 * dt;
        p.y += p.vy * dt;
        if (p.y <= 0) {
          p.y = p.vy = 0;
          p.grounded = true;
        }
      }
      followY += (p.y * 0.5 - followY) * ease(13, dt);
      return;
    }
    if (specialTravel(p, dt, input, ox, oz, height, objects)) {
      if (p.auto) riding.cancel();
      coyote = jump = 0;
      slopeView += ((p.soaring ? -0.11 : 0) - slopeView) * ease(4.2, dt);
      followY += (p.y - followY) * ease(18, dt);
      riding.sync();
      boating.actions();
      return;
    }
    if (p.island) {
      if (!clearIsland(p.x, p.z)) {
        if (clearIsland(ox, p.z)) p.x = ox;
        else if (clearIsland(p.x, oz)) p.z = oz;
        else {
          p.x = ox;
          p.z = oz;
        }
      }
      if (!isFinite(islandHeight(p.x, p.z))) {
        p.island = p.grounded = false;
        p.flight = true;
        coyote = 0;
        return;
      }
    }
    if (stepOff(p)) {
      coyote = 0;
      jump = 0;
      return;
    }
    if (!p.shelf) keepClear(p);
    if (!p.shelf && !p.onGiant && !p.island && p.grounded && ox * ox + (oz + 70) ** 2 > 290 ** 2) {
      // Spend part of the stride on elevation so that a steep face
      // takes time to climb. No slope forces the explorer to turn back.
      const rise = height(p.x, p.z) - p.y,
        span = hypot(p.x - ox, p.z - oz);
      if (span > 1e-6 && Math.abs(rise) > 0.24 * span) {
        const effort =
          rise <= 0
            ? 1
            : p.mounted
              ? (paces[p.horse.kind].climb ?? 1)
              : p.equipped.includes('piton') && rise>0 ? (p.equipped.includes('polar')?.16:.32)
              : p.equipped.includes('polar')
                ? 0.5
                : 1;
        const scale = span / hypot(span, (Math.abs(rise) - 0.24 * span) * effort);
        p.x = ox + (p.x - ox) * scale;
        p.z = oz + (p.z - oz) * scale;
      }
    }
    if (!p.shelf && !p.onGiant && !p.island && !p.mounted) {
      riding.avoidHorse();
      neighbors.avoid();
    }
    if (!p.shelf && !p.onGiant && !p.island) objects.resolve(p, height(p.x, p.z), p.mounted ? ridingRadius : radius, height);
    p.treading =
      p.rideState === 'foot' &&
      !p.island &&
      !p.wild.rider &&
      p.equipped.includes('pearl') &&
      onVik(p.x, p.z);
    if (p.treading) {
      if (
        max(Math.abs(p.x - tower[0]), Math.abs(p.z - tower[1])) < 4.7 ||
        hypot(p.x - p.boat.x, p.z - p.boat.z) < 1.72
      ) {
        p.x = ox;
        p.z = oz;
      }
    }
    if (!p.shelf && !p.onGiant && !p.island && !p.treading && height(p.x, p.z) < waterline(p.x, p.z) - 0.12) {
      // Slide along the shoreline instead of freezing both axes.
      p.edge = 'water';
      const nx = height(ox + 0.3, oz) - height(ox - 0.3, oz),
        nz = height(ox, oz + 0.3) - height(ox, oz - 0.3);
      const step = max(0, ((ox - p.x) * nx + (oz - p.z) * nz) / max(0.00001, nx * nx + nz * nz));
      p.x += step * nx;
      p.z += step * nz;
      if (height(p.x, p.z) < waterline(p.x, p.z) - 0.12) {
        p.x = ox;
        p.z = oz;
      }
    }
    let h = floor(p.x, p.z);
    p.speed += (hypot(p.x - ox, p.z - oz) / dt - p.speed) * ease(21, dt);
    const aheadX = p.x + sin(p.yaw) * 0.45,
      aheadZ = p.z - cos(p.yaw) * 0.45;
    const slope =
      (p.island && !isFinite(islandHeight(aheadX, aheadZ))) || (p.shelf && !isFinite(floor(aheadX, aheadZ)))
        ? 0
        : (floor(aheadX, aheadZ) - h) / 0.45;
    p.slope += (clamp(slope, -0.75, 0.75) - p.slope) * ease(6, dt);
    // Ease the view up on the long approach to a summit. Looking around
    // by hand temporarily overrides this just as it does on an auto-ride.
    const grade =
      !p.shelf && !p.onGiant && !p.island && viewDelay < 0 && p.speed > 0.2 && hypot(p.x, p.z + 70) > 282
        ? (height(p.x + sin(view.yaw) * 8, p.z - cos(view.yaw) * 8) - h) / 8
        : 0;
    slopeView += (clamp(Math.atan(grade) * 0.65, -0.24, 0.48) - slopeView) * ease(3.4, dt);
    if (!p.grounded) {
      const lastY = p.y;
      p.vy -= (lowGravity(p.x, p.z) ? 4.8 : 21) * dt;
      p.y += p.vy * dt;
      if (!p.mounted && lowGravity(p.x, p.z) && p.vy < 0 && catchShelf(p, lastY)) h = floor(p.x, p.z);
      if (p.y <= h) {
        p.grounded = true;
        p.vy = 0;
      }
    }
    if (p.grounded) p.y = h;
    else if (p.x < -990 && p.y < 8) {
      const roof = caveCeiling(p.x,p.z) - (p.mounted ? 2.72 : 1.86);
      if (p.y > roof) {
        p.y = max(h, roof);
        p.vy = min(0, p.vy);
      }
    }
    followY += (h + (p.y - h) * 0.5 - followY) * ease(13, dt);
    if (p.mounted) riding.sync();
    boating.actions();
  }

  let framing = 0;
  const noShake = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reveal = 0,
    wide = 0,
    manualPeak = false;
  function placeCamera(camera, dt) {
    if (p.room?.lookout) return windowCamera(camera, p.room);
    if (p.room) return roomCamera(p,view,camera);
    const dragon = p.wild.drake;
    const pan = p.wild.pan,
      track = pan > 0.0005;
    const e=p.peak;
    if(!e||e.age<0)manualPeak=false;
    const watch=e&&e.age>=0&&!manualPeak&&p.grounded&&!p.onGiant&&p.y<208&&!noShake?.matches&&Math.abs(angle(atan2(e.x-p.x,p.z-e.z)-view.yaw))<.89;
    const sway=watch?clamp((e.age-.7)*.62)*clamp((41-e.age)/9):0;
    const aim=watch?atan2(e.y+63-p.y,Math.max(100,hypot(e.x-p.x,p.z-e.z))):0;
    reveal+=((watch?sway*clamp(aim*.605+.057+view.pitch,0,.6):0)-reveal)*ease(2.55,dt);
    wide+=((watch?sway*(8+e.rise*20):0)-wide)*ease(1.8,dt);
    const vfov = 54 + wide + clamp((1.25 - camera.aspect) * 13, 0, 12) + pan * (6 + 9 * (dragon.air || 0));
    if (camera.updateProjectionMatrix && Math.abs(camera.fov - vfov) > 0.015) {
      camera.fov = vfov;
      camera.updateProjectionMatrix();
    }
    const spectacle =
      dragon.visible &&
      dragon.angry &&
      !p.wild.aim &&
      Math.abs(angle(atan2(dragon.x - p.x, p.z - dragon.z) - view.yaw)) < 0.91;
    framing += ((spectacle ? 1 : 0) - framing) * ease(3.2, dt);
    const battle = p.combat;
    // Raise the boom to read a horizontal pointer, without changing the
    // saved camera or the direction used for walking. Any look cancels it.
    const focus = p.runePulse?.focus ? p.runePulse : null;
    const delta = focus ? angle(atan2(focus.x - p.x, p.z - focus.z) - view.yaw) : 0;
    const inspect = focus && Math.abs(delta) < 1.16;
    inspecting += ((inspect ? 1 : 0) - inspecting) * ease(5.3, dt);
    const normal =
      view.pitch -
      slopeView -
      (p.pitchSwim || 0) * 0.46 -
      framing * clamp(0.21 + view.pitch, 0, 0.29) +
      (battle.field || battle.arm === 'bow' || !battle.active ? 0 : 0.195) * battle.draw +
      0.012 * battle.flash * sin(78 * p.time);
    const onWhale = p.wild.rider === 'whale';
    const pitch = onWhale
      ? max(0.05, normal)
      : normal - reveal + inspecting * max(0, (p.runePulse?.turn ? 0.6 : 0.29) - normal);
    // When the traveler stops in front of someone, open a small sightline
    // past their shoulder. Steering and manual orbit retain the original bearing.
    let shift = 0;
    if (inspect && Math.abs(delta) < 0.57) {
      const side = delta < -0.11 ? -1 : 1;
      shift = side * 0.57 - delta;
    } else if (p.neighbor && viewDelay <= 0 && !p.speaker) {
      const delta = angle(atan2(p.neighbor.x - p.x, p.z - p.neighbor.z) - view.yaw);
      if (Math.abs(delta) < 0.62) {
        const side = delta < -0.18 ? -1 : 1;
        shift = (side * 0.62 - delta) * clamp(1 - p.speed / 3.6);
      }
    }
    shoulder += (shift - shoulder) * ease(4.2, dt);
    const yaw = view.yaw - shoulder;
    // Retain the walking zoom as a preference. While mounted, give the tail
    // space and raise the focus to the saddle, independently of gait bounce.
    const mounted = p.mount * p.mount * (3 - 2 * p.mount);
    const seated = p.boat.aboard;
    // Reserve room for a three-metre half-span plus a margin around
    // the flexing tips, including when the app is in a portrait pane.
    const flightWidth = Math.tan((camera.fov * PI) / 360) * camera.aspect;
    const airZoom = max(view.zoom + 1.85, 1 + 3.55 / max(flightWidth, 0.17), 6.15);
    wingView += ((p.soaring ? 1 : 0) - wingView) * ease(7.5, dt);
    // Keep the close view on the whale's back, but let the far end of the
    // zoom range frame its full silhouette from the side.
    const panorama = onWhale ? 22 * clamp((view.zoom - 4) / (maxZoom - 4)) : 0;
    const zoom =
      framing * 5.2 +
      pan * (4.7 - 2.8 * (dragon.air || 0)) +
      panorama +
      (p.wild.rider ? 8 : 0) +
      view.zoom +
      inspecting * max(0, 6.5 - view.zoom) +
      battle.draw * (camera.aspect < 0.85 ? 2.6 : 1.03) +
      p.wings * (airZoom - view.zoom) +
      seated * 1.35 +
      (wingView * max(1.6, 4.25 / max(flightWidth, 0.17) - view.zoom) + p.rush * 1.85) +
      mounted * ((p.horse.kind === 'wyrm' ? 3.18 : 1.68) + 0.42 * clamp(p.speed / 15));
    if (p.inVault) return caveCamera(camera, p, yaw, pitch, zoom, followY);
    const fovScale = Math.tan((camera.fov * PI) / 360);
    // At portrait distance, frame the upper body without pushing the
    // eyes to the top edge when the user rotates around to the front.
    const close = clamp((3.2 - zoom) / (3.2 - minZoom));
    const offset =
      (p.mounted && p.horse.kind === 'wyrm' ? 2.12 : 1) *
      min(0.158, 0.13 * camera.aspect) *
      zoom *
      (1 - 0.53 * close) *
      (1 - 0.91 * p.wings - 0.82 * wingView) *
      (1 - 0.42 * mounted) *
      (1 - 0.8 * seated) *
      (1 - 0.8 * battle.draw) *
      (onWhale ? 0.2 : p.deck ? 0.32 : 1);
    // Lift above an uphill camera position before shortening the boom. This keeps
    // the avatar framed even when the player runs down a steep embankment.
    const saddleClose = mounted * clamp((7.7 - zoom) / 3);
    const base =
      pitch +
      atan2(
        (0.42 - 0.15 * p.wings - 0.13 * wingView - 0.118 * mounted - 0.12 * seated - (onWhale ? 0.25 : p.deck ? 0.12 : 0)) *
          fovScale,
        1,
      ) -
      clamp((6.5 - zoom) * 0.047, 0, 0.155) -
      0.092 * saddleClose;
    const bx = p.x - sin(yaw) * zoom,
      bz = p.z + cos(yaw) * zoom;
    const behind =
      p.shelf === 'street' && cos(yaw) > 0.2
        ? Math.max(height(bx, bz), -12 + Math.max(0, Math.min(16, bz + 122)) * 0.8)
        : height(bx, bz);
    let extra = clamp(atan2(behind - followY - 0.36 - 0.34 * mounted, zoom) - base, 0, 0.62);
    // Lift over nearby stones instead of snapping the camera into the
    // avatar when turning from the last stone back towards the chest.
    if (!mounted && !p.flight)
      for (const box of controls) {
        if (Math.abs(p.x - box.x) > zoom + 9 || Math.abs(p.z - box.z) > zoom + 9) continue;
        for (const s of box.stones) {
          const dx = s.x - p.x,
            dz = s.z - p.z;
          const along = -dx * sin(yaw) + dz * cos(yaw);
          if (along <= 0 || along > zoom + 1) continue;
          const side = Math.abs(dx * cos(yaw) + dz * sin(yaw) - (along * offset) / zoom);
          if (side > 1.65) continue;
          const cover = clamp((1.65 - side) / 0.95) * clamp(along / 0.84) * clamp(zoom + 1 - along);
          const top = height(s.x, s.z) + 1.88;
          const required = atan2(top - max(followY + 1.26, p.y + 0.85), max(0.62, along - 0.43));
          extra = max(extra, clamp(required - base, 0, 0.85) * cover);
        }
      }
    lift += (extra - lift) * ease(extra > lift ? 18 : 6, dt);
    const orbit = base + lift;
    const stairCam =
      p.shelf === 'street' && cos(yaw) > 0.3 ? Math.min(zoom, Math.max(1.98, -106.48 - p.z)) : zoom;
    const r = stairCam * cos(orbit);
    const dx = cos(yaw) * offset - sin(yaw) * r,
      dz = sin(yaw) * offset + cos(yaw) * r;
    const dy = stairCam * sin(orbit),
      y =
        max(p.y + 0.85, followY + 1.26 + close * 0.128) +
        mounted * 0.61 -
        saddleClose * 0.145 -
        seated * 0.37;
    // Sweep the boom forward on obstruction, easing out only on clear ground.
    const byGrotto = p.x < -990 && islandAt(p.x, p.z)?.cave;
    // After disembarking, the whale can turn between the camera and the
    // traveller. Sweep against an ellipsoid aligned with its body.
    const whale = p.wild.whale;
    const nearWhale = !onWhale && whale.visible && Math.abs(p.y - whale.y) < zoom + 8 &&
      hypot(p.x - whale.x, p.z - whale.z) < zoom + 24;
    const wx = nearWhale && sin(whale.yaw), wz = nearWhale && cos(whale.yaw);
    let free = 1;
    for (let i = 1; i <= 42; i++) {
      const t = i / 42,
        x = p.x + t * dx,
        z = p.z + t * dz;
      const h = height(x, z);
      const towerWall =
        (p.onLake || (p.flight && y + dy * t < 12.8)) &&
        Math.max(Math.abs(x - tower[0] - basinShift(x)), Math.abs(z - tower[1])) < 1.82;
      const skyWall =
        insideIsle(x, y + dy * t - 0.4, z) ||
        (Math.abs(y + dy * t - islandHeight(x, z)) < 11 && !clearIsland(x, z));
      const cliff = p.wild.cliff?.(x, z, y + dy * t);
      if (nearWhale) {
        const side = (x - whale.x) * wz + (z - whale.z) * wx;
        const along = (x - whale.x) * wx - (z - whale.z) * wz;
        const above = y + dy * t - whale.y;
        if ((side / 6.1) ** 2 + (along / 18) ** 2 + (above / 4.9) ** 2 < 1) {
          free = max(0.08, (i - 1) / 42);
          break;
        }
      }
      if (
        (p.depth > 1 && obstruction(x, y + dy * t, z, height, 0.23)) ||
        (byGrotto && y + dy * t < 15.6 && y + dy * t > caveCeiling(x, z) - 0.36) ||
        (p.shelf === 'street' && y + dy * t < surfaceY('street', x, z, 0) + 0.46) ||
        (!p.shelf &&
          Math.abs(x - 438) < 2.64 &&
          Math.abs(z + 1930) < 35 &&
          Math.abs(x - 438) > 1.96 &&
          y + dy * t < height(x, z) + 1.39) ||
        !canStand(p.shelf, x, z) ||
        peakWall(e,x,y+dy*t,z)||obstructsVale(p.giant,x,y+dy*t,z)||
        towerWall ||
        skyWall ||
        cliff ||
        y + dy * t < h + 0.6 ||
        objects.obstructed(x, z, y + dy * t, h, true)
      ) {
        // Even the shortest default boom can reach through a rock face
        // at the rear of the arch. Allow the lens to tuck up to the player.
        free = max(byGrotto ? 0 : 0.125, (i - 1) / 42);
        break;
      }
    }
    arm = min(free, arm + (free - arm) * ease(7.3, dt));
    const x = p.x + dx * arm,
      z = p.z + dz * arm;
    const water = p.shelf==='street'?-13:waterline(x,z);
    let cameraY = max(y + dy * arm, p.onGiant?p.y+1.28:-Infinity,height(x, z) + 0.59, water + 0.55);
    if (p.depth > 0) {
      const ceiling = water + max(-0.52, 3.58 - p.depth) + 12 * max(0, 1 - p.depth);
      cameraY = max(height(x, z) + 0.52, water + 0.55 - p.depth, min(y + dy * arm, ceiling));
    }
    camera.position.set(x, cameraY, z);
    const q = noShake?.matches ? 0 : shock(p),
      clock = p.time;
    const upward = (e || p.giant) && pitch < -0.12 ? clamp((-pitch - 0.12) * 5) : 0;
    camera.position.y += q * (0.135 * sin(clock * 39) + 0.057 * sin(clock * 61.7));
    camera.position.x += q * 0.054 * sin(clock * 29.2);
    const lowAngle = -pitch - lift * (1 - upward);
    const keepBoots =
      Math.atan(fovScale * 0.943) -
      Math.atan2(camera.position.y - p.y, Math.max(0.5, hypot(x - p.x, z - p.z)));
    const framed = watch && sway > 0 ? Math.min(lowAngle, Math.max(0.448 * e.rise, keepBoots)) : lowAngle;
    let azimuth = yaw,
      elevation = framed,
      roll = -0.053 * p.wings * p.bank;
    if (track) {
      const vx = dragon.x - x,
        vz = z - dragon.z,
        dist = hypot(vx, vz);
      const aim = atan2(dragon.y + 1.82 + 2.62 * (dragon.spread || 0) - camera.position.y, dist);
      const near = clamp(1 - dist / 72);
      const thump =
        ((dragon.drive || 0) * 0.013 +
          (dragon.bellow || 0) * 0.0027 +
          Math.abs(dragon.pressure || 0) * 0.004) *
        near;
      elevation += pan * (aim - elevation + thump * sin(49 * p.time));
      azimuth += pan * clamp(angle(atan2(vx, vz) - yaw), -0.38, 0.38);
      roll += pan * ((dragon.bank || 0) * 0.052 + thump * sin(31 * p.time));
    }
    if (p.depth > 0) elevation -= atan2(cameraY - y - dy * arm, max(1, r * arm));
    camera.rotation.set(elevation+q*.012*sin(clock*34), -azimuth+q*.007*cos(clock*23.8), roll, 'YXZ');
    // The next observation uses the angle and boom the player actually saw.
    p.camera = camera;
    return arm * zoom;
  }
  return {
    p,
    view,
    reset,
    look,
    tick,
    recenter,
    placeCamera,
    enterHouse(){
      if(!enterHouse(p,view))return false;
      jump=0;openOnJump=false;
      return true;
    },
    leaveHouse(){
      if(!leaveHouse(p,view))return false;
      arm=1;
      followY=p.y;
      viewDelay=1.2;
      return true;
    },
    waitUntil(minutes) {
      const elapsed=minutes-p.climate.minutes;
      if(!canWait(p)||!Number.isFinite(elapsed)||elapsed<=0||elapsed>dayLength*2.1)return false;
      restoreClimate(p,minutes);
      elements.rest(elapsed);
      objects.timber.tick(p,elapsed);
      p.runePulse=null;
      p.vx=p.vz=p.speed=p.boat.speed=jump=0;
      p.hornLift=null;
      p.hornTime-=elapsed;
      if(p.post)p.post.tailwind=max(0,p.post.tailwind-elapsed);
      neighbors.reschedule?.();
      return true;
    },
    useVault() {
      const action = vaultAction(p);
      if (!action) return;
      if (action.id === 'enter') {
        reset({
          ...keepsakes(p),
          inVault: true,
          vaultId: action.vaultId,
          x: 0,
          z: -2,
          tilt: action.vaultId === 'falls' || action.vaultId === 'wood' ? 0.34 : 0.11,
          distance: 5,
        });
      } else if (action.id === 'leave') {
        reset({ ...keepsakes(p), ...(p.vaultId === 'rime' ? snowExit : portalStop(p.vaultId, true)) });
      } else if (action.id === 'adjust' || action.id === 'restart') {
        return adjust(p, action);
      } else if (action.id === 'read') {
        p.readArch = true;
      } else if (action.id === 'chime') {
        return strikeCrystal(p, action.index);
      } else if (action.id === 'claim') {
        const id = reward(p.vaultId);
        p.treasures.push(id);
        if (!p.equipped.includes(id)) equip(p, id);
        p.torcTime = p.time;
      }
      return action.id;
    },
    startTalk: () => {
      jump = 0;
      return neighbors.begin();
    },
    endTalk: neighbors.end,
    collectFeather,
    collectDial() {
      if (!atDial(p)) return false;
      p.hasDial = true;
      p.dialTime = p.time;
      return true;
    },
    travelTo(seen, goal, pin = -1) {
      const to = landing(p, height, objects, seen, goal, pin);
      if (!to) return false;
      reset({ ...keepsakes(p), ...to });
      p.warpTime = p.time;
      return true;
    },
    aimElement:()=>!p.room&&elements.aim(view.yaw,view.pitch),
    castElement:(kind=p.elements.mode)=>!p.room&&elements.cast(kind,view.yaw,view.pitch,combat),
    nearTree:()=>objects.timber.near(p),
    technique: () => combat.technique(view.yaw),
    attack: combat.attack,
    shoot: () => combat.shoot(view.yaw),
    collectWild: () => collectWild(p),
    dodge: combat.dodge,
    replay: combat.replay,
    interact(board = false) {
      const action = !board && hint(p);
      if (!action) return boating.interact(board);
      const go = (x, z, shelf = '', bearing = 0, extra = {}) =>
        reset({ ...keepsakes(p), x, z, shelf, bearing, yaw: bearing, tide: p.tide, ...extra });
      switch (action) {
        case 'Glide to the spray':
          p.vy = 7.6;
          p.grounded = false;
          air.deploy();
          p.toRiver = true;
          view.tilt = -0.14;
          break;
        case 'Glide with the herd':
          p.vy = 7.6;
          p.grounded = false;
          stepOff(p);
          air.deploy();
          p.followHerd = true;
          p.snowTime = -8;
          view.tilt = 0.25;
          break;
        case 'Take the old stairs':
          go(westTowerX, -114.3, 'street', 0, { tilt: 0.25 });
          break;
        case 'Return to the tower':
          go(westTowerX, -106, '', Math.PI, { deck: 1 });
          break;
        case 'Enter the mine':
          go(-61, -1150);
          break;
        case 'Follow the tunnel':
          go(westTowerX, -144, 'street', Math.PI, { westBell: true });
          break;
        case 'Climb the rope':
          go(52, -1134, 'ship', 1.24);
          break;
        case 'Climb down the rope':
          go(52, -1132, '', Math.PI);
          break;
        case 'Turn the helm':
          p.helm = p.time;
          p.whaleSeen = true;
          p.notice = 'A whale calls from the blue ice.';
          view.bearing = view.yaw + angle(-0.26 - view.yaw);
          view.tilt = -0.12;
          break;
        case 'Read the logbook':
          p.notice = 'Day 42. We moored to a peak. At dawn the sea was gone.';
          break;
        case 'Read the inn ledger':
          p.notice = 'Three beds for the miners. They left by the north arch.';
          break;
        case 'Climb onto the island': {
          const q = turtle(p.tide);
          go(q.x, q.z + 7, 'shell');
          break;
        }
        case 'Return to the skiff': {
          const q = skiffPoint(p.tide);
          go(q.x, q.z, '', -1.57, { afloat: true });
          break;
        }
      }
      return true;
    },
    autoRow: boating.autoRow,
    chooseMount: (kind) => !p.treading && !p.inVault && riding.choose(kind),
    toggleMount: () => !p.room &&
      p.combat.action !== 'down' &&
      !p.inVault &&
      !p.island &&
      !p.onGiant &&
      (!p.shelf || p.shelf === 'road') &&
      !p.flight &&
      !p.speaker &&
      !p.onLake &&
      !p.lakeAction &&
      !p.treading &&
      riding.toggle(),
    autoRide: (goal = -1) => !p.room &&
      p.combat.action !== 'down' &&
      !p.inVault &&
      !p.island &&
      !p.onGiant &&
      p.grounded &&
      !p.shelf && goal < firstWonder && !p.treading&&goal !== skySite && goal!==lakeSite && !offshore(sites[goal]) &&
      !p.speaker &&
      !p.onLake &&
      riding.autoRide(goal),
    stopRide: () => {
      p.boat.auto = false;
      riding.cancel();
    },
    previewRide: (goal) =>
      goal>=firstWonder || p.shelf || p.onGiant || p.inVault ||
      p.treading ||
      p.island ||
      p.flight ||
      p.soaring ||
      p.swimming ||
      goal === skySite ||
      goal === lakeSite || offshore(sites[goal])
        ? null
        : riding.preview(goal),
    queueJump: () => {
      if (p.room) return;
      if (p.wild.rider) {
        rideWild(p);
        return;
      }
      if (p.onLake || p.speaker || (p.combat.active && p.combat.action !== 'idle')) return;
      if (p.swimming || (p.mounted && p.horse.kind === 'wyrm')) return;
      if (p.rideState === 'riding' && p.horse.kind === 'pegasus') {
        riding.cancel();
        wingCommand(p);
        jump = 0;
        return;
      }
      if (!p.grounded && p.rideState === 'foot') {
        jump = 0;
        if (p.canGlide && !p.inVault) toggleWings();
      } else {
        openOnJump = !p.inVault && p.canGlide && jump > 0 && p.rideState === 'foot';
        jump = 0.13;
      }
    },
  };
}
