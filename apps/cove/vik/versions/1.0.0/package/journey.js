import {rememberElements} from './elements.js';
import {branches,portalStop} from './sanctums.js';
import {viewpoints} from './frontier.js';
import { chronicle } from './wildlife.js';
import { loadTreasures } from './treasures.js';
import { firstWonder, atlasSites as sites, skySite, caveSite, siteAt } from './valley.js';
import { specialStop } from './wonders.js';
import { clearIsland, islandHeight } from './isle.js';
import { waterline } from './hinterland.js';
import { skerries } from './skerries.js';

const { sin, cos, hypot, PI } = Math;
const maxPins = 12;

export function keepsakes(p) {
  return {
    ...(p.devReturn ? { devReturn: p.devReturn } : {}),
    // Keep the original chamber in its old save field for existing camps.
    vault: { ...p.vaults.rime },
    vaults: Object.fromEntries(
      branches.map((id) => [id, { ...p.vaults[id], state: p.vaults[id].state.slice() }]),
    ),
    defeated: [...p.defeated],
    minutes:p.climate?.minutes,
    provisions:{ ...p.provisions },
    logs:p.logs,
    elements:rememberElements(p),
    post:{...p.post},
    trials:Object.fromEntries(Object.entries(p.trials).map(([id,state])=>[id,state.slice()])),
    puzzles: Object.fromEntries(Object.entries(p.puzzles).map(([id, values]) => [id, values.slice()])),
    ...chronicle(p),
    treasures: p.treasures,
    salvage: p.salvage,
    equipped: p.equipped,
    canGlide: p.canGlide,
    orreryAwake: p.combat.cleared,
    hasDial: p.hasDial,
    pins: p.pins,
    mounts: p.mounts,
    steed: p.horse.kind,
    metHorse: p.metHorse,
    memory: p.memory,
    bellRung: p.bellRung,
    westBell: p.openWater,
    whaleSeen: p.whaleSeen,
  };
}

export function loadJourney(p, save) {
  loadTreasures(p, save);
  p.hasDial = !!p.devReturn || (p.combat.cleared && save?.hasDial === true);
  p.warpTime = p.dialTime = -100;
  p.pins = [];
  if (Array.isArray(save?.pins)) {
    for (const pin of save.pins.slice(0, maxPins)) {
      if (!pin || ![pin.x, pin.z].every((v) => Number.isFinite(v) && Number.isSafeInteger(Math.trunc(v))))
        continue;
      p.pins.push({ x: pin.x, z: pin.z, island: pin.island === true });
    }
  }
}

export function atDial(p) {
  return (
    p.combat.cleared &&
    p.combat.celebration < 3.7 &&
    !p.combat.active &&
    !p.hasDial &&
    p.rideState === 'foot' &&
    p.grounded &&
    !p.flight &&
    !p.onLake &&
    !p.speaker &&
    hypot(p.x - 391, p.z + 2094) < 3.6
  );
}
export function canStop(p) {
  return (
    !p.room &&
    !p.treading &&
    !p.inVault &&
    p.grounded &&
    !p.combat.active &&
    !p.onLake &&
    !p.flight &&
    !p.speaker &&
    ['foot', 'riding'].includes(p.rideState)
  );
}
export function plantFlag(p) {
  if (!canStop(p) || p.onGiant || p.shelf) return -1;
  const same = p.pins.findIndex((pin) => pin.island === p.island && hypot(pin.x - p.x, pin.z - p.z) < 4);
  if (same !== -1) return same;
  if (p.pins.length >= maxPins) return -1;
  return p.pins.push({ x: p.x, z: p.z, island: p.island }) - 1;
}

export function travelAllowed(p, seen, goal, pin = -1) {
  if (!Number.isInteger(pin) || pin < -1) return false;
  if (!p.hasDial || !canStop(p)) return false;
  if (pin >= 0) return !!p.pins[pin];
  return Number.isInteger(goal) && !!sites[goal] && seen.has(goal);
}

// Resolve a visited point to a walkable spot. In particular, an island and
// a shore can share the same two map coordinates at different elevations.
export function landing(p, height, objects, seen, goal, pin = -1) {
  if (!travelAllowed(p, seen, goal, pin)) return;
  if(pin<0&&goal>caveSite&&goal<=caveSite+branches.length)return portalStop(branches[goal-caveSite-1]);
  if (pin < 0 && goal >= firstWonder) {
    const stop = specialStop(goal - firstWonder);
    if (stop) return stop;
    return { x: sites[goal][1], z: sites[goal][2] };
  }
  const target = pin >= 0 ? p.pins[pin] : { x: sites[goal][1], z: sites[goal][2], island: goal === skySite };
  for (let ring = 0; ring <= 18; ring++) {
    const n = ring ? 16 : 1;
    for (let i = 0; i < n; i++) {
      const a = (i * PI * 2) / n;
      const x = target.x + sin(a) * ring * 0.56,
        z = target.z + cos(a) * ring * 0.56;
      if (target.island) {
        if (!p.canGlide || !Number.isFinite(islandHeight(x, z)) || !clearIsland(x, z, 0.65)) continue;
      } else {
        const ground = height(x, z);
        if (!Number.isFinite(ground) || ground < waterline(x, z) - 0.09 || !objects.clear(x, z, 0.56))
          continue;
        if (pin < 0 && siteAt(x, z, ground) !== goal) continue;
        const shore = pin < 0 && skerries.find(s => s.site === sites[goal]);
        if (shore) {
          const tall = ['abbey','crown','wreck','mast','needles'].includes(shore.kind);
          return { x, z, yaw: -shore.yaw, bearing: -shore.yaw, tilt: tall ? -.175 : shore.port ? .085 : .02 };
        }
      }
      if (pin < 0) {
        const lookout = {
          ...viewpoints,
          'Rime Cave': [-Math.PI / 8, 0.06],
          Nordhorn: [0.666, -0.082],
          Hverdal: [0.04, 0.105],
          'Black Strand': [2.032, 0.092],
          Eldfell: [0.4, 0.37],
        }[sites[goal][0]];
        if (lookout) return { x, z, yaw: lookout[0], bearing: lookout[0], tilt: lookout[1], island: false };
      }
      return { x, z, island: target.island, tilt: 0.095 };
    }
  }
}
