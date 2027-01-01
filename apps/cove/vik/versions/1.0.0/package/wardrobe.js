// Style IDs share the inventory, but never stack like the passive relics.
// Each original piece is represented by an empty slot, including in old saves.
export const looks = {
  ranger: ['Woodland coat', 'A short green cape fastened with a brass leaf.'],
  polar: ['Snow parka', 'A blue wool coat with a sheepskin collar and knitted cap.'],
  raven: ['Raven guard', 'A scarlet cloak and gilded pauldrons from the northern watch.'],
  briar: ['Briar sabre', 'A curved green blade with a guard shaped like two leaves.'],
  rime: ['Icebreaker', 'An ice-blue greatsword cut from a single crystal.'],
  cinder: ['Basalt axe', 'A broad axe with a glowing edge of volcanic glass.'],
};
export const outfits = ['ranger', 'polar', 'raven'];
export const weapons = ['briar', 'rime', 'cinder'];
export function slot(id) {
  if (outfits.includes(id)) return outfits;
  if (weapons.includes(id)) return weapons;
}
export function worn(state, group) {
  return state.equipped?.find((id) => group.includes(id));
}
export const caches = [
  { id: 'ranger', x: -30, z: -24, yaw: 1.35 },
  { id: 'briar', x: -82, z: -103, yaw: 1.37 },
  { id: 'polar', x: 112, z: -938, yaw: -2.35 },
  { id: 'rime', x: 449, z: -1594, yaw: Math.PI },
  { id: 'raven', x: 389, z: -2064, yaw: 0.21 },
  { id: 'cinder', x: 876, z: -1622, yaw: 0.53 },
];

export function weaponType(id) {
  return id === 'cinder' ? 'axe' : 'sword';
}
// A weapon picked up in the field, the shortcut keys and the wardrobe
// must agree on what is in the traveler's hand.
export function selectArm(p, arm) {
  const id = worn(p, weapons);
  if (id && weaponType(id) !== arm) p.equipped = p.equipped.filter((it) => it !== id);
  p.wild.arm = p.combat.arm = arm;
}
export function changeBlade(p, id) {
  // Outside combat, changing weapons dismisses any unfinished practice swing.
  if (!p.combat.active && p.combat.action === 'attack') {
    p.combat.action = 'idle';
    p.combat.art = null;
    p.combat.progress = 0;
  }
  const arm = weaponType(id);
  if (!p.wild.gear.includes(arm)) p.wild.gear.push(arm);
  selectArm(p, arm);
  p.wild.aim = p.combat.charge = 0;
  p.combat.block = false;
}
export function weaponName(p, arm, fallback) {
  const id = worn(p, weapons);
  return id && arm === weaponType(id) ? looks[id][0] : fallback;
}
