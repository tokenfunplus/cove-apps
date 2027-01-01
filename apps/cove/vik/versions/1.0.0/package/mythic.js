import { caveRock } from './sea-cave.js';
import { fossilContact } from './ribcage.js';
import { clearDepth, swimDepth, slideAlongHull, obstruction } from './diving.js';
import { seaShore } from './strand.js';
import { glacier } from './highlands.js';
import { waterline } from './hinterland.js';
import { clamp, smooth, tower } from './valley.js';

const { abs, cos, sin, exp, hypot, max, min } = Math;

export const ridingTips = {
  wyrm: globalThis.matchMedia?.('(pointer: coarse)').matches
    ? 'Hold Descend in deep water. Hold Rise to surface, or release to hover.'
    : 'In deep water, hold C to descend or Space to rise. Release to hover.',
  pegasus: 'Tap jump to fly. Hold to climb. Tap again over land to settle.',
  sleipnir: 'Sprint straight on flat, snow-free ground to build speed.',
  kelpie: 'Ride into a lake to swim. Return to shore to dismount.',
};

export function clearPowers(p) {
  clearDepth(p);
  Object.assign(p, {
    soaring: false,
    swimming: false,
    landing: false,
    clearance: 0,
    rush: 0,
    wingPress: 0,
  });
}

// Taking off and landing share the jump control. A longer press while
// airborne switches from a pending touchdown to climbing.
export function wingCommand(p) {
  if (!p.soaring) {
    if (!p.grounded) return;
    p.soaring = true;
    p.grounded = false;
    p.landing = false;
    p.clearance = 14;
    p.vy = 6;
    p.wingPress = 0;
  } else {
    p.landing = !p.landing;
    p.wingPress = 0.2;
  }
}

export function speedFor(p, input, height, objects, dt, ordinary) {
  if (p.soaring) return p.landing ? 11 : input.run ? 30 : 18;
  if (p.depth>0.3) return (input.run ? 14 : 6.9)*(p.equipped?.includes('nautilus')?1.35:1);
  if (p.swimming) return (p.equipped?.includes('tern')?1.25:1)*(p.horse.kind === 'wyrm' ? (input.run ? 32 : 19) : input.run ? 22 : 13);
  if (p.horse.kind !== 'sleipnir') return ordinary;
  const flat = abs(p.slope) < 0.27 && p.y < 155 && glacier(p.x, p.z) < 0.3;
  let charging =
    flat && p.grounded && input.run && p.speed > 13 && abs(p.turn) < 0.46 && p.auto !== 'route';
  if (charging) {
    const x = p.x + sin(p.yaw) * 6,
      z = p.z - cos(p.yaw) * 6;
    const y = height(x, z);
    charging = abs(y - p.y) < 1.68 && y > waterline(x, z) && objects.clear(x, z, 1.4);
  }
  p.rush = clamp(p.rush + dt * (charging ? 0.65 : -3.7));
  return flat ? ordinary + (input.run ? (42 - ordinary) * smooth(0, 1, p.rush) : 0) : min(ordinary, 12);
}

export function specialTravel(p, dt, input, ox, oz, height, objects) {
  if (!p.mounted) return false;
  const level = waterline(p.x, p.z),
    ground = height(p.x, p.z);
  const towerDistance = max(abs(p.x - tower[0]), abs(p.z - tower[1]));
  if (p.soaring) {
    p.wingPress = max(0, p.wingPress - dt);
    if (input.rise && !p.wingPress) {
      p.landing = false;
      p.clearance = min(65, p.clearance + dt * 15);
    }
    const canLand = ground >= level - 0.08 && towerDistance > 5.4 && objects.clear(p.x, p.z, 0.87);
    if (p.landing && !p.wingPress && !canLand) {
      p.landing = false;
      p.notice = 'Find open ground to land.';
    }
    const landing = p.landing && !p.wingPress;
    const surface = max(ground, level);
    // Look down the flight path so rising terrain lifts the wings before
    // the hooves reach a ridge. Over the lake, clear the belfry spire.
    const x = p.x + p.vx * 0.58,
      z = p.z + p.vz * 0.58;
    const overTower = smooth(40, 10, hypot(p.x - tower[0], p.z - tower[1]));
    const floor = max(surface, 30 * overTower);
    const target = landing ? ground : max(floor + p.clearance, height(x, z) + p.clearance * 0.85);
    const up = clamp((target - p.y) * 2.8, -16, 24);
    p.vy += (up - p.vy) * (1 - exp(-7 * dt));
    p.y = max(floor, p.y + p.vy * dt);
    if (landing && p.y <= ground + 0.12) {
      p.y = ground;
      p.grounded = true;
      p.vy = 0;
      clearPowers(p);
    }
  } else if (p.horse.kind === 'kelpie' || p.horse.kind === 'wyrm') {
    if (p.horse.kind === 'wyrm' && !seaShore(p.x, p.z, ground)) {
      p.x = ox;
      p.z = oz;
      p.vx = p.vz = p.speed = 0;
      p.edge = 'strand';
      if (!p.horse.beached) p.notice = 'Dismount to explore inland.';
      p.horse.beached = true;
      return false;
    }
    if (p.speed > 0.2) p.horse.beached = false;
    if (ground >= level - 0.1 || (!p.grounded && !p.swimming && p.y > level)) {
      if (p.swimming) {
        clearDepth(p);
        p.swimming = false;
        p.grounded = true;
        p.skim = 0;
        p.y = ground;
      }
      return false;
    }
    if(p.depth>0) slideAlongHull(p,ox,oz,height);
    if (
      towerDistance < 5.25 ||
      hypot(p.x - p.boat.x, p.z - p.boat.z) < 2.25 ||
      !objects.clear(p.x, p.z, 0.6)
    ) {
      p.x = ox;
      p.z = oz;
      if (!p.swimming) return false;
    }
    p.grounded = false;
    p.swimming = true;
    p.vy = 0;
    p.skim = smooth(0, 6, p.speed);
    const bottom=height(p.x,p.z),surface=waterline(p.x,p.z);
    if(p.horse.kind==='wyrm'){
      const before=p.y;
      p.y=swimDepth(p,input,dt,surface,bottom);
      // A rib or cavern roof can overhang open water. Stop at the underside as well as the top.
      const blocked = p.depth > 0 && (p.y < before
        ? obstruction(p.x, p.y, p.z, height, 0.85)
        : caveRock(p.x, p.y, p.z, 0.85) || fossilContact(p.x, p.y, p.z, 0.85));
      if (blocked && !obstruction(p.x, before, p.z, height, 0.85)) {
        p.depth=Math.max(0,p.depth+p.y-before);
        p.y=before;
        p.vertical=0;
      }
    }else p.y = max(bottom, surface - 0.8 + 0.05 * sin(4.5 * p.time));
  } else return false;
  p.slope = 0;
  p.speed += (hypot(p.x - ox, p.z - oz) / dt - p.speed) * (1 - exp(-21 * dt));
  return true;
}
