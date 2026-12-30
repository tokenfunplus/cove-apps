import { ultimates } from './disciplines.js';
import { disable } from './control.js';
// The permanent IDs for these champions start at 10.
function hero(name, desc, talent, hp, damage, range, weapon) {
  return { name, desc, talent, hp, damage, range, weapon };
}
export const wildHeroes = [
  hero(
    'Cedric',
    'Lance commander who rallies the front line.',
    'Shielded attacks deal 18 extra damage.',
    535,
    32,
    1.45,
    'blade',
  ),
  hero(
    'Zephyr',
    'Storm gryphon who dives into enemy ranks.',
    'Every third attack stuns for 1s.',
    410,
    28,
    7.1,
    'bolt',
  ),
  hero(
    'Rowan',
    'Ancient treant who grows a living army.',
    'Each weapon hit heals nearby saplings for 25.',
    580,
    30,
    1.25,
    'hammer',
  ),
  hero(
    'Syth',
    'Serpent dryad who detonates venom.',
    'Weapon hits poison for 6 damage each second for 5s.',
    402,
    26,
    7.3,
    'thorn',
  ),
  hero(
    'Drog',
    'Twin-axe berserker who crushes stunned foes.',
    'Below 50% health, weapon hits deal 16 extra damage.',
    535,
    35,
    1.05,
    'blade',
  ),
  hero(
    'Fen',
    'Shaman who transforms into a giant wolf.',
    'Wolf bites restore 20 health.',
    462,
    29,
    6.4,
    'bolt',
  ),
  hero('Skadi', 'Ice dragon who hunts chilled prey.', 'Weapon hits slow for 2s.', 460, 31, 6.5, 'bolt'),
  hero(
    'Borin',
    'Polar bear who draws fire from allies.',
    'Reduce weapon damage by 6 while below 50% health.',
    610,
    31,
    1.12,
    'claw',
  ),
  hero(
    'Velka',
    'Spider queen who hunts with her brood.',
    'Striking a snared foe restores 30 health.',
    465,
    34,
    1.15,
    'claw',
  ),
  hero(
    'Moros',
    'Skeletal lich who raises fallen soldiers.',
    'Recover 18 mana when an enemy troop dies within 9 range.',
    400,
    31,
    7,
    'bolt',
  ),
];
function skill(effect, name, desc, range, radius, mana, cd) {
  return { effect, name, desc, range, radius, mana, cd };
}
export const wildBooks = [
  [
    skill('pike', 'Sun Pike', 'Pierce a line for 85 damage.', 9, 2, 23, 5),
    skill('wall', 'Shield Wall', 'Shield nearby allies for 135 for 9s.', 0, 6, 35, 16),
    skill('banner', 'Marching Orders', 'Cleanse slows and grant allies 45% haste for 7s.', 0, 7, 38, 17),
    skill('bash', 'Shield Bash', 'Stun for 2s and deal 120 damage, doubled while shielded.', 0, 5, 78, 34),
    ultimates[10],
  ],
  [
    skill('fork', 'Forked Bolt', 'Strike up to 3 foes for 80 each.', 11, 5, 24, 5),
    skill('gust', 'Gust Rider', 'Dodge weapons for 3s and gain 45% haste for 6s.', 0, 3, 32, 15),
    skill('talon', 'Golden Dive', 'Dive for 95 damage and stun for 1s.', 9, 3.8, 40, 12),
    skill('twister', 'Cyclone Eye', 'Pull foes inward, stun for 2s and deal 165 damage.', 12, 5.6, 80, 36),
    ultimates[11],
  ],
  [
    skill('roots', 'Creeping Roots', 'Deal 55 damage and immobilize for 3s.', 10, 3.7, 25, 6),
    skill('bark', 'Heartwood', 'Shield nearby allies for 100 and heal 65.', 0, 6, 38, 16),
    skill('saplings', 'Awaken Grove', 'Summon 3 saplings for 14s.', 9, 4, 48, 21),
    skill(
      'bloom',
      'Life Blossom',
      'Heal allies for 170 and refresh nearby saplings for 14s.',
      0,
      8,
      80,
      33,
    ),
    ultimates[12],
  ],
  [
    skill('fang', 'Emerald Fang', 'Deal 55 damage and poison for 12 per second for 5s.', 11, 3.2, 24, 6),
    skill('mist', 'Mist Skin', 'Halve damage for 6s and remove poison.', 0, 3, 35, 14),
    skill(
      'coil',
      'Constrict',
      'Stun for 2s. A 5s venom pool poisons entrants for 10 per second for 5s.',
      10,
      4,
      43,
      15,
    ),
    skill('rupture', 'Venom Burst', 'Deal 150 damage and consume poison for 110 more.', 12, 5.6, 80, 34),
    ultimates[13],
  ],
  [
    skill('twinaxe', 'Twin Chop', 'Deal 80 damage, doubled against stunned foes.', 0, 4, 23, 5),
    skill('fury', 'Red Frenzy', 'Gain 45% haste and 30% life drain for 8s.', 0, 3, 36, 16),
    skill('stomp', 'War Stomp', 'Deal 60 damage and stun for 3s.', 0, 5, 40, 15),
    skill('leap', 'Skull Breaker', 'Leap for 185 damage and reset Twin Chop.', 9, 4.8, 78, 32),
    ultimates[14],
  ],
  [
    skill('stormfang', 'Storm Fang', 'Deal 75 damage. In wolf form, also stun for 2s.', 10, 3.3, 23, 5),
    skill(
      'wolfshape',
      'Dire Wolf',
      'Transform for 9s. Gain 20 melee damage and 35% movement speed.',
      0,
      3,
      30,
      15,
    ),
    skill('totem', 'Ancestor Totem', 'Heal nearby allies for 28 each second for 6s.', 0, 6, 42, 18),
    skill('howl', 'Pack Howl', 'Allies gain 45% haste and a 150 shield for 9s.', 0, 8, 76, 35),
    ultimates[15],
  ],
  [
    skill('breath', 'Hoarfrost', 'Deal 66 damage and freeze slowed foes for 2s.', 10, 3.5, 24, 5),
    skill('scales', 'Frozen Scales', 'Gain a 165 shield for 9s and cleanse slows.', 0, 3, 33, 15),
    skill('swoop', 'Glacier Dive', 'Dive for 85 damage and slow for 5s.', 9, 4, 42, 13),
    skill('hailstone', 'Frozen Comet', 'Deal 175 damage, plus 70 against slowed foes.', 12, 5.5, 82, 35),
    ultimates[16],
  ],
  [
    skill('paw', 'Heavy Paw', 'Deal 80 damage and stun for 1s.', 0, 4, 24, 6),
    skill('snowguard', 'Snow Shelter', 'Shield allies for 115 and remove slows.', 0, 7, 38, 16),
    skill('roar', 'Challenge', 'Taunt nearby troops for 4s and gain a 140 shield.', 0, 6, 40, 16),
    skill(
      'stampede',
      'Bear Charge',
      'Charge for 160 damage along the path and stun for 2s.',
      9,
      4.5,
      75,
      33,
    ),
    ultimates[17],
  ],
  [
    skill('mandible', 'Toxic Bite', 'Deal 70 damage and poison for 8 per second for 5s.', 0, 4, 24, 5),
    skill('web', 'Silken Bind', 'Immobilize for 4s and deal 42 damage.', 10, 4, 35, 13),
    skill('brood', 'Spider Nest', 'Hatch 3 spiders for 14s.', 9, 4, 46, 20),
    skill('silk', 'Silk Vortex', 'Pull and hit for 150. Snared foes take 95 more.', 11, 5.6, 80, 35),
    ultimates[18],
  ],
  [
    skill('skull', 'Soul Skull', 'Deal 78 damage, plus 50 against cursed foes.', 11, 3, 25, 5),
    skill(
      'leech',
      'Spirit Theft',
      'Deal 50 damage, drain up to 30 enemy hero mana and regain 22 mana per troop hit.',
      0,
      6.5,
      30,
      15,
    ),
    skill('raise', 'Bone Guard', 'Raise 3 skeletons for 14s.', 10, 4, 45, 19),
    skill(
      'curse',
      'Grave Chill',
      'Deal 140 damage. Curse foes for 8s to take 25% more weapon damage.',
      11,
      5,
      78,
      33,
    ),
    ultimates[19],
  ],
];
for (const book of wildBooks) book.slice(0, 4).forEach((s, i) => (s.level = i + 1));

// Debuffs, companions and delayed effects use absolute times and plain IDs so
// a saved battle can resume with the caster in a different position or dead.
const extend = (e, k, t) => (e[k] = Math.max(e[k] || 0, t));
const mend = (e, n) => (e.hp = Math.min(e.maxHp, e.hp + n));
export const summonTypes = {
  elder: 'Elder guardian',
  spirit: 'Returned spirit',
  sapling: 'Sapling',
  wolf: 'Spirit wolf',
  spider: 'Broodling',
  skeleton: 'Bone guard',
  colossus: 'Molten giant',
  shade: 'Night shade',
  seraph: 'Seraph',
};
const snapshot = (h) => ({ id: h.id, team: h.team, kind: 'hero', x: h.x, z: h.z });
const summons = { saplings: 'sapling', brood: 'spider', raise: 'skeleton' };
const bodies = {
  sapling: ['thorn', 170, 17],
  spider: ['spider', 105, 13],
  skeleton: ['guard', 155, 19],
  wolf: ['wolf', 175, 22],
};
const support = new Set([
  'wall',
  'banner',
  'gust',
  'bark',
  'bloom',
  'mist',
  'fury',
  'wolfshape',
  'totem',
  'howl',
  'scales',
  'snowguard',
]);
const personal = new Set(['gust', 'mist', 'fury', 'wolfshape', 'scales']);
const leaps = new Set(['leap', 'talon', 'swoop', 'stampede']);
const power = {
  pike: 85,
  bash: 120,
  fork: 80,
  talon: 95,
  twister: 165,
  roots: 55,
  fang: 55,
  rupture: 150,
  twinaxe: 80,
  stomp: 60,
  leap: 185,
  stormfang: 75,
  breath: 66,
  swoop: 85,
  hailstone: 175,
  paw: 80,
  stampede: 160,
  mandible: 70,
  web: 42,
  silk: 150,
  skull: 78,
  leech: 50,
  curse: 140,
};
const stuns = { bash: 2, talon: 1, twister: 2, stomp: 3, paw: 1, stampede: 2, coil: 2 };
const poisonPower = { fang: 12, mandible: 8, coil: 10 };
export function createWild({
  get,
  damage,
  protect,
  drawIn,
  fx,
  openSpot,
  spawn,
  order,
  distance,
  tactics,
  updateStats,
}) {
  function poison(g, e, h, amount) {
    // Hitting again must not keep postponing the next damage tick.
    if (e.venom?.until > g.time && e.venom.amount > amount) return;
    e.venom = { source: snapshot(h), amount, until: g.time + 5, next: e.venom?.next ?? g.time + 1 };
  }
  function summon(g, h, p, key) {
    if (key === 'colossus' || key === 'shade') {
      const stone = key === 'colossus';
      const u = spawn(g, 'guard', h.team, openSpot(g, p));
      const hp = stone ? 525 : 130;
      Object.assign(u, {
        summon: key,
        owner: h.id,
        hp,
        maxHp: hp,
        damage: stone ? 38 : 17,
        expiresAt: g.time + (stone ? 18 : 5),
        range: stone ? 1.45 : 4.5,
        period: stone ? 1.5 : 1.15,
        attackTime: g.time - (stone ? 0.48 : 0.75),
        speed: stone ? 3.35 : 4.2,
        r: stone ? 0.9 : 0.55,
      });
      order(u, stone ? 'follow' : 'hold', stone ? h.id : null);
      fx(g, 'ring', u, stone ? '#ff772a' : '#ce88ff', stone ? 3 : 1.8, 0.62);
      return;
    }
    const [kind, hp, attack] = bodies[key];
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      const q = openSpot(g, { x: p.x + Math.cos(angle) * 1.6, z: p.z + Math.sin(angle) * 1.6 });
      const u = spawn(g, kind, h.team, q);
      Object.assign(u, { summon: key, owner: h.id, hp, maxHp: hp, damage: attack, expiresAt: g.time + 14 });
      order(u, 'follow', h.id);
      fx(g, 'ring', u, '#b8f9ac', 1.4, 0.58);
    }
  }
  function strike(g, h, t, id, n) {
    const actor = get(g, h.id);
    if (id === 10 && h.shield > 0 && h.ward > g.time) n += 18;
    if (id === 14 && h.hp < h.maxHp / 2) n += 16;
    if (!t.speed) return n;
    if (id === 11 && actor) {
      actor.thunder = ((actor.thunder || 0) + 1) % 3;
      if (!actor.thunder) {
        disable(g, t, 1);
        fx(g, 'burst', t, '#fff591', 1.6, 0.4);
      }
    }
    if (id === 12 && actor)
      for (const u of g.entities) {
        if (u.summon === 'sapling' && u.team === actor.team && u.hp > 0 && distance(u, actor) <= 8)
          mend(u, 25);
      }
    if (id === 13) poison(g, t, h, 6);
    if (id === 15 && actor?.form === 'wolf') mend(actor, 20);
    if (id === 16) extend(t, 'slow', g.time + 2);
    if (id === 18 && actor && t.rooted > g.time) mend(actor, 30);
    return n;
  }
  function assist(g, e, k) {
    if (k === 'wall') protect(e, 135, g.time);
    if (k === 'banner' || k === 'scales' || k === 'snowguard') e.slow = 0;
    if (k === 'gust') e.dodge = g.time + 3;
    if (k === 'bark') {
      protect(e, 100, g.time);
      mend(e, 65);
    }
    if (k === 'bloom') {
      mend(e, 170);
      if (e.summon === 'sapling') e.expiresAt = g.time + 14;
    }
    if (k === 'mist') {
      e.veil = g.time + 6;
      delete e.venom;
    }
    if (k === 'fury') e.pact = g.time + 8;
    if (k === 'wolfshape') {
      e.form = 'wolf';
      e.formUntil = g.time + 9;
      e.path = null;
      updateStats(g, e);
    }
    if (k === 'howl') protect(e, 150, g.time);
    if (k === 'scales') protect(e, 165, g.time);
    if (k === 'snowguard') protect(e, 115, g.time);
    const haste = { banner: 7, howl: 9, fury: 8, gust: 6 }[k];
    if (haste) extend(e, 'haste', g.time + haste);
  }
  function hit(g, h, caster, e, k, p) {
    let n = power[k] || 0;
    if (k === 'bash' && h.shield > 0 && h.ward > g.time) n *= 2;
    if (k === 'rupture' && e.venom) {
      n += 110;
      delete e.venom;
    }
    if (k === 'twinaxe' && e.stun > g.time) n *= 2;
    if (k === 'hailstone' && e.slow > g.time) n += 70;
    if (k === 'silk' && e.rooted > g.time) n += 95;
    if (k === 'skull' && e.cursed > g.time) n += 50;
    if (k === 'leech' && e.speed && caster) {
      const stolen = e.kind === 'hero' ? Math.min(30, e.mana) : 0;
      if (stolen) e.mana -= stolen;
      caster.mana = Math.min(caster.maxMana, caster.mana + 22 + stolen);
    }
    if (n) damage(g, e, h, e.speed ? n : n * 0.35, 'spell', k);
    if (!e.speed || e.hp <= 0) return;
    if (poisonPower[k]) poison(g, e, h, poisonPower[k]);
    if (stuns[k]) disable(g, e, stuns[k]);
    if ((k === 'stormfang' && h.form === 'wolf') || (k === 'breath' && e.slow > g.time)) disable(g, e, 2);
    if (k === 'twister' || k === 'silk') drawIn(g, e, p, 5);
    if (k === 'roots' || k === 'web') extend(e, 'rooted', g.time + (k === 'roots' ? 3 : 4));
    if (k === 'swoop') extend(e, 'slow', g.time + 5);
    if (k === 'curse') extend(e, 'cursed', g.time + 8);
    if (k === 'roar' && caster) {
      e.taunt = { until: g.time + 4, id: caster.id };
      e.strike = null;
      e.path = null;
    }
  }
  function resolve(g, h, p, a, area) {
    const k = a.effect,
      caster = get(g, h.id);
    if (leaps.has(k) && caster) {
      p = tactics.dash(g, caster, p);
      Object.assign(area, p);
      if (k === 'leap') caster.cooldowns[0] = 0;
    }
    if (k === 'coil') {
      g.pools ??= [];
      g.pools.push({
        x: p.x,
        z: p.z,
        radius: a.radius,
        until: g.time + 5,
        team: h.team,
        source: snapshot(h),
        hit: [],
      });
    }
    if (summons[k]) return summon(g, h, p, summons[k]);
    if (k === 'roar' && caster) protect(caster, 140, g.time);
    if (k === 'totem') {
      g.totems ??= [];
      g.totems.push({ x: p.x, z: p.z, radius: a.radius, team: h.team, next: g.time + 1, ticks: 6 });
    }
    const friendly = support.has(k);
    const targets = g.entities.filter((e) => {
      if (e.hp <= 0 || (!e.speed && (friendly || e.team === 2)) || (e.team === h.team) !== friendly)
        return false;
      if (personal.has(k) && e.id !== h.id) return false;
      return (
        distance(e, p) <= a.radius + e.r ||
        ((k === 'pike' || k === 'stampede' || k === 'breath') && tactics.alongCharge(e, area.from, p))
      );
    });
    if (k === 'fork') {
      targets.sort((u, v) => distance(u, p) - distance(v, p));
      targets.splice(3);
    }
    for (const e of targets) {
      if (e.speed && area.targets.length < 10) area.targets.push({ x: e.x, z: e.z, id: e.id });
      if (k === 'coil') g.pools.at(-1).hit.push(e.id);
      if (friendly) assist(g, e, k);
      else hit(g, h, caster, e, k, p);
    }
  }
  function tick(g) {
    if (g.pools?.length)
      g.pools = g.pools.filter((f) => {
        if (g.time >= f.until) return false;
        for (const e of g.entities) {
          if (
            !e.speed ||
            e.hp <= 0 ||
            e.team === f.source.team ||
            distance(e, f) > f.radius + e.r ||
            f.hit.includes(e.id)
          )
            continue;
          f.hit.push(e.id);
          poison(g, e, f.source, 10);
        }
        return true;
      });
    if (g.totems?.length)
      g.totems = g.totems.filter((site) => {
        if (site.next > g.time + 1e-7) return true;
        for (const e of g.entities)
          if (e.team === site.team && e.speed && e.hp > 0 && distance(e, site) <= site.radius + e.r)
            mend(e, 28);
        fx(g, 'heal', site, '#8afaca', site.radius, 0.7);
        site.next++;
        return --site.ticks > 0;
      });
    for (const e of g.entities) {
      if (e.hp <= 0) continue;
      if (e.formUntil <= g.time + 1e-7) {
        delete e.form;
        delete e.formUntil;
        e.strike = null;
        updateStats(g, e);
        fx(g, 'ring', e, '#afebff', 2, 0.6);
      }
      const v = e.venom;
      if (!v || v.next > g.time + 1e-7) continue;
      damage(g, e, v.source, v.amount, 'spell', 'fang');
      fx(g, 'burst', e, '#96fb45', 0.8, 0.36);
      if (++v.next > v.until + 1e-7) delete e.venom;
    }
  }
  return { tick, resolve, strike, summon, poison, leaps };
}
