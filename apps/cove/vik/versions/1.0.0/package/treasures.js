import { dens } from './hunts.js';
import { islandChests } from './skerries.js';
import { coinLimit } from './provisions.js';
import {shrines,restoreTrials,solved,touchTrial} from './trials.js';
import { caches, slot, weapons, changeBlade, worn } from './wardrobe.js';
import { warmStone } from './magma.js';
import { placeStones, restoreSeals, sealed, activate } from './seals.js';

// One stable item ID per chest. Save these IDs, never array offsets or
// translated names. Only the nearby interaction knows a chest is here.
export const chests = [
  { id: 'boots', x: -17.3, z: -21.6, yaw: 0.61 },
  { id: 'shell', x: 18.1, z: -70.7, yaw: 2.223 },
  { id: 'lantern', guard: 1, x: -158.05, z: -19.55, yaw: 2.143 },
  { id: 'brooch', puzzle: 'order', x: 102, z: -949, yaw: 1.23 },
  { id: 'horn', x: 446, z: -1256, yaw: -0.55 },
  { id: 'clasp', guard: 2, x: 155, z: 21, yaw: -2.58 },
  { id: 'spur', puzzle: 'turn', x: 16, z: 89, yaw: 2.55 },
  { id: 'soles', x: warmStone[0], z: warmStone[1], yaw: 0.944 },
  { id: 'heart', x: 608, z: -1736, yaw: 2.5 },
  ...caches,
];

const coffers = islandChests.filter(box => box.coins);
export const allChests = [...chests, ...shrines, ...islandChests.filter(box => !box.coins)];
export const fieldChests = [...allChests, ...coffers];
export function claimed(p, box) {
  return (box.coins ? p.salvage : p.treasures)?.includes(box.id) ?? false;
}
const valid = new Set(['torc', 'acorn', 'sash', 'pearl', 'ember', ...allChests.map((c) => c.id)]);
const catalog = Object.freeze([...valid]);

// Chest, puzzle and encounter progress always use the actual collection.
// A developer can equip borrowed items without claiming their rewards.
export function inventory(p) {
  return p.devReturn ? catalog : p.treasures;
}

export const mechanisms = [...chests, ...islandChests].filter(o => o.puzzle);
for (const box of mechanisms) box.stones = placeStones(box);

export function loadTreasures(p, save) {
  p.devReturn = save?.devReturn;
  p.salvage = coffers.filter(b => Array.isArray(save?.salvage) && save.salvage.includes(b.id)).map(b => b.id);
  p.silverFound = 0;
  p.treasures = Array.isArray(save?.treasures)
    ? [...new Set(save.treasures.filter((id) => valid.has(id)))]
    : [];
  const selected = Array.isArray(save?.equipped) ? save.equipped : null;
  const used = new Set();
  p.equipped = inventory(p).filter((id) => {
    const group = slot(id);
    if (selected ? !selected.includes(id) : group) return false;
    if (!group) return true;
    if (used.has(group)) return false;
    used.add(group);
    return true;
  });
  const blade = worn(p, weapons);
  if (blade && p.wild) changeBlade(p, blade);
  p.defeated = allChests
    .filter(
      (box) =>
        box.guard &&
        (p.treasures.includes(box.id) || (Array.isArray(save?.defeated) && save.defeated.includes(box.id))),
    )
    .map((b) => b.id);
  if (p.treasures.includes('ember') || (Array.isArray(save?.defeated) && save.defeated.includes('kiln')))
    p.defeated.push('kiln');
  if (Array.isArray(save?.defeated))
    for (const { id } of dens) if (save.defeated.includes(id)) p.defeated.push(id);
  restoreTrials(p,save);
  restoreSeals(p, mechanisms, save);
  p.lastChest = null;
  p.chestTime = -100;
  refreshHealth(p);
}

export function refreshHealth(p) {
  if (p.combat.active && !p.devReturn) return;
  const missing = p.heat?.recovery || p.combat.active ? p.combat.maxHp - p.combat.hp : 0;
  p.combat.maxHp = (p.equipped.includes('heart') ? 7 : 5) + (p.wild?.fish ? 1 : 0);
  p.combat.hp = Math.max(1, p.combat.maxHp - missing);
}

export function equip(p, id) {
  if ((p.treading && id === 'pearl') || !inventory(p).includes(id) || p.combat.active) return false;
  if (p.equipped.includes(id)) p.equipped = p.equipped.filter((it) => it !== id);
  else {
    const group = slot(id);
    if (group) p.equipped = p.equipped.filter((other) => slot(other) !== group);
    p.equipped.push(id);
  }
  if (slot(id) === weapons && p.wild) changeBlade(p, worn(p, weapons));
  if (id === 'heart') refreshHealth(p);
  return true;
}

function canReach(p) {
  return !(
    p.inVault ||
    !p.grounded ||
    p.rideState !== 'foot' ||
    p.combat.active ||
    p.flight ||
    p.island ||
    p.speaker ||
    p.onLake ||
    p.lakeAction
  );
}
export function nearbyChest(p) {
  if (!canReach(p)) return;
  return fieldChests.find(
    (o) => Math.abs(p.x - o.x) < 3 && Math.hypot(p.x - o.x, p.z - o.z) < 3 && !claimed(p, o),
  );
}
export function chestAction(p) {
  if (!canReach(p)) return;
  for (const box of shrines) {
    if(Math.abs(p.x-box.x)>9 || Math.abs(p.z-box.z)>9 || solved(p,box))continue;
    const s=box.stones.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<2.65);
    if(s)return {box,i:s.i,label:['Touch the first mark','Touch the second mark','Touch the third mark'][s.i]};
  }
  for (const box of mechanisms) {
    if (Math.abs(p.x - box.x) > 10 || Math.abs(p.z - box.z) > 10 || !sealed(p, box)) continue;
    for (const s of box.stones) {
      if (Math.hypot(s.x - p.x, s.z - p.z) < 2.65) {
        return {
          box,
          i: s.i,
          label:
            box.puzzle === 'turn'
              ? 'Turn the dial'
              : p.puzzles[box.id][s.i]
                ? 'Read the carving'
                : 'Light the stone',
        };
      }
    }
  }
  const box = nearbyChest(p);
  if (!box) return;
  return {
    box,
    i: -1,
    label: !sealed(p, box) ? 'Open chest' : box.mode&&!solved(p,box) ? 'Read the seal' : box.guard ? 'Guarded chest' : 'Read the seal',
  };
}

export function useMechanism(p) {
  const action = chestAction(p);
  if (!action || !sealed(p, action.box)) return;
  if(action.box.mode)return touchTrial(p,action.box,action.i);
  if (action.box.guard) return 'guard';
  return activate(p, action.box, action.i);
}

export function openChest(p) {
  const chest = nearbyChest(p);
  if (!chest || sealed(p, chest)) return;
  p.chestTime = p.time;
  p.lastChest = chest.id;
  if (chest.coins) {
    p.salvage.push(chest.id);
    p.silverFound = Math.min(chest.coins, coinLimit - p.provisions.coins);
    p.provisions.coins += p.silverFound;
    return chest.id;
  }
  p.treasures.push(chest.id);
  if (!slot(chest.id) && !p.equipped.includes(chest.id)) equip(p, chest.id);
  return chest.id;
}

export function carried(p) {
  return [...(p.canGlide ? ['feather'] : []), ...(p.hasDial ? ['dial'] : []), ...inventory(p)];
}

export function guidingLight(p) {
  if (
    p.inVault ||
    (!p.equipped.includes('lantern') && !p.equipped.includes('ranger')) ||
    p.combat.active ||
    p.flight ||
    p.onLake ||
    p.island ||
    p.speaker
  )
    return;
  let closest,
    d = p.equipped.includes('ranger') ? (p.equipped.includes('lantern') ? 150 : 45) : 94;
  for (const o of fieldChests) {
    if (claimed(p, o)) continue;
    const range = Math.hypot(o.x - p.x, o.z - p.z);
    if (range < d) {
      closest = o;
      d = range;
    }
  }
  return d > 3 ? closest : undefined;
}
