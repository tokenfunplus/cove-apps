import { valeSite, atlasSites as sites, skySite, caveSite, tower, firstSeaSite } from './valley.js';
import { discoveries, regions, where } from './frontier.js';
import { landing, keepsakes } from './journey.js';
import { shrines } from './trials.js';
import { titleOf } from './trial-words.js';
import { branches, sanctums } from './sanctums.js';
import { at } from './peninsula.js';
import { grazing } from './riding.js';
import { quay, reef, wreck } from './diving.js';
import { city } from './drowned.js';
import { den, weapons } from './wildlife.js';
import { slot } from './wardrobe.js';
import { inventory, refreshHealth } from './treasures.js';
import { goods, provisionsLimit } from './provisions.js';

export function toggleUnlocks({ walker, camp }) {
  const { p } = walker;
  if (p.devReturn) {
    camp.restore(walker, p.devReturn);
    return true;
  }
  const before = camp.snapshot();
  if (!before) return false;
  // Freeze the same data a normal save would keep. Grant in place so a dive,
  // flight or battle continues without moving the player to the last camp.
  p.devReturn = JSON.parse(JSON.stringify(before));
  p.canGlide = p.hasDial = p.metHorse = true;
  p.mounts = Object.keys(grazing);
  Object.assign(p.wild, { gear: [...weapons], scale: true, wood: true, fish: true, rope: true });
  for (const [id, item] of Object.entries(goods)) if (item.staple) p.provisions[id] = provisionsLimit;
  p.equipped = [...p.equipped.filter(slot), ...inventory(p).filter((id) => !slot(id))];
  refreshHealth(p);
  return true;
}

const view = (x, z, yaw = 0, tilt = 0.095) => ({ x, z, yaw, bearing: yaw, tilt });
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const named = (group, name, point, area = '', key = slug(name)) => ({ group, name, point, area, key });

// Reuse the production landing search without granting a compass, stamping
// places as visited or changing the player's actual travel restrictions.
function siteStop(index, height, objects) {
  const [name] = sites[index];
  if (name === 'The Belfry')
    return { ...view(tower[0], tower[1] + 3.75, 0, -0.14), deck: 1, fromTower: true };
  if (name === 'Coral Garden') {
    const i = regions.findIndex(([place]) => place === name);
    const [, , , yaw, u, v, pitch] = regions[i];
    return view(...where(i, u, v), yaw, pitch);
  }
  const target = landing(
    { hasDial: true, canGlide: true, grounded: true, rideState: 'foot', combat: {} },
    height,
    objects,
    new Set([index]),
    index,
  );
  if (!target) return;
  if (index === skySite) target.canGlide = true;
  if (name === 'Eldfell') return view(...at(1167, 29), 0.695, 0.706);
  return target;
}

export function destinations() {
  const first = firstSeaSite - discoveries.length;
  const locations = sites.map(([name], i) =>
    named(
      i >= valeSite ? 'peaks' : i >= firstSeaSite ? 'sea' : i >= first ? 'wild' : i >= caveSite ? 'caves' : i >= skySite ? 'peaks' : i < 8 ? 'valley' : 'peaks',
      name,
      (h, objects) => siteStop(i, h, objects),
    ),
  );
  for (const b of shrines) {
    const r = b.region === 6 ? 9 : b.region === 7 ? 8.66 : 11.35;
    const tilt = [-0.13, -0.075, -0.14, -0.168, -0.097, -0.117, -0.185, -0.31, -0.219, -0.102][b.region];
    locations.push(
      named(
        'ruins',
        titleOf(b),
        () => view(b.x + Math.sin(b.yaw) * r, b.z + Math.cos(b.yaw) * r, -b.yaw, tilt),
        regions[b.region][0],
      ),
    );
  }
  for (const id of ['rime', ...branches]) {
    const s = sanctums[id];
    locations.push(
      named(
        'caves',
        s?.rooms[0] ?? 'Hall of Echoes',
        () => ({
          ...view(0, -2, 0, ['wood', 'falls'].includes(id) ? 0.34 : 0.11),
          inVault: true,
          vaultId: id,
          distance: 5,
        }),
        s?.site ?? 'Rime Cave',
      ),
    );
  }
  const dragon = grazing.wyrm;
  locations.push(named('sea', 'West Strand', () => view(dragon.x + 3, dragon.z, -Math.PI / 2, 0.08)));
  for (const [name, x, z, yaw, depth] of [
    ['The Longship', wreck.x + 11, wreck.z + 10, -0.82, 13],
    ['Old Quay', quay.x + 19, quay.z, -Math.PI / 2, 15],
    ['Coral Gardens', reef.x, reef.z + 8, 0, 8],
    ['The Drowned City', city.x + 31, city.z, -Math.PI / 2, 207],
  ]) {
    locations.push(named('sea', name, () => ({ ...view(x, z, yaw, 0.13), depth }), 'Western Sea'));
  }
  locations.push(named('peaks', 'Skard', () => view(den.x - 19, den.z + 5, 1.31, -0.1), 'Nordhorn'));
  locations.push(named('ruins', 'The Furnace', () => view(...at(1226, 37), 0.644, -0.135), 'Eldfell'));
  return locations;
}

export function jump({ walker, height, objects }, target) {
  const point = target.point(height, objects);
  if (!point) return false;
  const { p } = walker;
  const state = { ...keepsakes(p), distance: 6.3, ...point };
  if (!point.depth) walker.reset(state);
  else {
    // A camp only permits dry land or a boat. Board on the shore first;
    // arriving at depth needs the same mount and controls as normal diving.
    const { x, z, depth } = point;
    const submerged = Math.min(depth, -height(x, z) - 3.6);
    if (submerged < 1) return false;
    walker.reset({
      ...state,
      x: grazing.wyrm.x,
      z: grazing.wyrm.z,
      steed: 'wyrm',
      mounts: [...new Set([...p.mounts, 'wyrm'])],
      mounted: true,
      metHorse: true,
    });
    if (!p.mounted || p.horse.kind !== 'wyrm') return false;
    Object.assign(p, { x, z, y: -submerged - 0.8, depth: submerged, grounded: false, swimming: true });
  }
  p.warpTime = p.time;
  return true;
}
