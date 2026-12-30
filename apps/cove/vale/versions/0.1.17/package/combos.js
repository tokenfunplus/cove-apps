// Stable IDs are shared by the spellbook, the rival AI and older saves.
const rows = [
  ['ETQ', 'Vanguard', 'Transform before charging. Hammerfall hits stunned foes again.'],
  ['QTW', 'Pursuit', 'Slow your quarry, mark it, then use haste to trigger extra shots.'],
  ['ETQ', 'Implosion', 'Trap foes in the vortex. Fire Q to collapse it early.'],
  ['TEQ', 'Ice guardian', 'Bind the weakest ally, then shield them. Lance chilled pursuers.'],
  ['WTQ', 'Storm archer', 'Haste fuels the storm. Stormshot reloads a lightning charge.'],
  ['TQE', 'Burning march', 'Walk through the enemy line. Cleave burning targets and reignite them.'],
  ['TWE', 'Rescuer', 'Call back fallen troops. Heal the survivors and stun their pursuers.'],
  ['RTQ', 'Siege', 'Summon the giant inside the bombardment to empower its fists.'],
  ['ETQ', 'Counterstrike', 'Hook an enemy into the shield and cleave after a counter.'],
  ['WQTW', 'Execution', 'Leave a shade, blink in, execute a wounded foe and return.'],
  ['WTR', 'Standard bearer', 'Plant the standard. Bash while shielded to double the impact.'],
  ['RTE', 'Storm rider', 'Gather foes, fly through them, then dive back to stun.'],
  ['ETR', 'Grove keeper', 'Summon saplings, raise their guardian, then refresh the grove.'],
  ['ETR', 'Venom chain', 'Seed the pool. Let venom jump before detonating it.'],
  ['WTEQ', 'Berserker', 'Spin into the pack. Stomp to double the next chop.'],
  ['WTQ', 'Pack leader', 'Become a wolf. Call the pack and mark prey with Storm Fang.'],
  ['TQR', 'Frost trail', 'Lay an icy path. Freeze slowed foes, then shatter them.'],
  ['ETQ', 'Retaliation', 'Taunt before bracing. Absorb hits, then pin the survivors.'],
  ['WTR', 'Ambush', 'Bind prey first. Weave the nest and pull snared foes together.'],
  ['ETQ', 'Soul harvest', 'Trade bone guards for soul bolts. Follow with a skull on cursed prey.'],
];
export function comboFor(id) {
  const [keys, role, hint] = rows[id];
  return { keys, role, hint };
}
export function recordStep(g, h, slot) {
  const { keys } = comboFor(h.champion ?? g.sides[h.team].hero);
  const index = h.combo?.until > g.time ? h.combo.index : 0;
  const key = 'QWERT'[slot];
  const next = key === keys[index] ? index + 1 : key === keys[0] ? 1 : 0;
  h.combo = next ? { index: next, until: g.time + (next === keys.length ? 1.4 : 4.8) } : null;
}
