import { advanced } from './advancement.js';
// Use the same interpretation for the hover hint and for a released click.
// Empty space is deliberately harmless when nothing can take the order.
export function clickPlan(units, hit, smart, secondary = false) {
  const first = units[0];
  const friendly = first?.team === 0;
  const select = hit ? 'select' : 'clear';
  if (!secondary && !smart) return select;
  if (!friendly) return secondary ? 'unavailable' : select;
  if (!first.speed) {
    if (secondary && (first.kind === 'keep' || first.kind === 'barracks' || advanced[first.kind]?.building))
      return 'rally';
    return secondary ? 'unavailable' : select;
  }
  if (!hit) return 'move';
  const worker = units.some((unit) => unit.kind === 'worker');
  if (hit.kind === 'mine' || hit.kind === 'wood') {
    if (worker) return hit.kind === 'mine' ? 'mine' : 'chop';
    return secondary ? 'move' : 'select';
  }
  if (hit.team !== 0) return 'attack';
  if (!hit.speed && (hit.hp < hit.maxHp || hit.progress < 1)) {
    if (worker) return hit.progress < 1 ? 'build' : 'repair';
    if (secondary) return 'move';
  }
  if (!secondary) return 'select';
  return units.includes(hit) ? 'ignore' : 'follow';
}

export const gestures = {
  mine: 'Mine gold',
  chop: 'Gather timber',
  repair: 'Repair',
  build: 'Finish building',
  attack: 'Attack',
  move: 'Move',
  attackMove: 'Attack move',
  rally: 'Rally',
  follow: 'Follow',
};
export const commandColor = {
  move: '#95fa63',
  attack: '#ff704e',
  attackMove: '#ff9554',
  chop: '#b2f775',
  mine: '#ffdc62',
  repair: '#8ff4ed',
  build: '#ffdf89',
  follow: '#91ddff',
  rally: '#ffda76',
};
