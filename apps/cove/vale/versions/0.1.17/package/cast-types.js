// A spell's input and what it does on contact are independent. For example,
// an aimed eruption summons a guardian while a quick summon needs no cursor.
const lock = new Set([
  'fire',
  'frost',
  'aegis',
  'spark',
  'brand',
  'magma',
  'harpoon',
  'fork',
  'roots',
  'fang',
  'stormfang',
  'web',
  'skull',
]);
const quick = new Set(['saplings', 'brood', 'raise']);
const lines = new Set(['slam', 'pike', 'stampede', 'sunray', 'breath']);
const casts = {
  lock: 'Auto lock',
  area: 'Choose area',
  line: 'Aim path',
  instant: 'Instant',
  summon: 'Quick summon',
  form: 'Transform',
};
export function modeOf({ effect, range, mode }) {
  if (mode) return mode;
  if (lock.has(effect)) return 'lock';
  if (quick.has(effect)) return 'summon';
  if (lines.has(effect)) return 'line';
  if (effect === 'shield' || effect === 'wolfshape') return 'form';
  return range ? 'area' : 'instant';
}
export const modeText = (spell) => casts[modeOf(spell)];
const groups = {
  Stun: 'slam quake judgment trap frost blizzard aegis glacier icepalace snare tempest brand fissure caldera avalanche bash talon twister coil stomp stormfang breath paw stampede mountain spring bloodmoon',
  Poison: 'fang coil rupture hydra mandible',
  Summon: 'caldera seraph saplings brood raise deathweb forestwake apotheosis wolfpack veil',
  Transform: 'wolfshape shield',
  Silence: 'fire',
  'Mana drain': 'leech',
  Immobilize: 'roots web forestwake deathweb',
  Pull: 'trap singularity harpoon eclipse twister silk stormwings',
  Taunt: 'roar',
  Slow: 'icepalace volley wildhunt nova frost embers caldera cleave harpoon maelstrom polarstorm swoop',
  'Life steal': 'drain bloodpact siphon cataclysm fury wolfpack',
  Healing: 'heal spring forge halo seraph apotheosis bark bloom totem icepalace wolfpack',
  Protection:
    'shield spring aegis halo seraph apotheosis rime maelstrom veil wall skyspikes bark mist howl scales snowguard icepalace mountain starfall forestwake deathcrown wildhunt bloodmoon',
  Dash: 'slam surge blink veil talon leap swoop stampede judgment stormwings bloodmoon',
  Haste: 'haste surge forge bloodpact veil banner gust fury howl wolfshape starfall forestwake',
  'Chain hit': 'spark fork hydra thunderlord deathcrown',
  'Ground effect': 'caldera spring coil totem singularity skyspikes deathweb polarstorm starfall',
  'Repeated hits':
    'wildhunt thunderlord cataclysm starfall maelstrom bloodmoon avalanche eclipse caldera trap skyspikes stormwings whirlwind polarstorm deathcrown rain',
  Combo:
    'embers flame magma cleave harpoon frost bash twinaxe leap stormfang hailstone rupture silk skull curse judgment singularity wildhunt thunderlord cataclysm starfall maelstrom bloodmoon skyspikes forestwake hydra whirlwind wolfpack polarstorm mountain deathweb deathcrown',
  Cleanse: 'halo apotheosis rime banner mist scales snowguard',
};
const tags = new Map();
for (const [key, row] of Object.entries(groups))
  for (const id of row.split(' ')) {
    if (!tags.has(id)) tags.set(id, []);
    tags.get(id).push(key);
  }
export const tagsOf = ({ effect }) => tags.get(effect) ?? ['Direct hit'];

export function lockTarget(g, h, spell, requested) {
  const help = spell.effect === 'aegis' || spell.effect === 'icepalace';
  let best,
    rank = Infinity;
  for (const e of g.entities) {
    if (!e.speed || e.boundDragon || e.hp <= 0 || (e.team === h.team) !== help) continue;
    const d = Math.hypot(h.x - e.x, h.z - e.z);
    if (d > spell.range) continue;
    if (requested != null) {
      if (e.id === requested) return e;
      continue;
    }
    const score = help
      ? (e.hp / e.maxHp) * 1000 + d
      : (e.id === h.target && h.order === 'attack'
          ? -200
          : e.id === h.focus
            ? -100
            : e.kind === 'hero'
              ? -20
              : 0) + d;
    if (score < rank) {
      best = e;
      rank = score;
    }
  }
  return best;
}
