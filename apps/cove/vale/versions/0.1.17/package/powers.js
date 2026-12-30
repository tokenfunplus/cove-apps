// Timed abilities keep their next use on the unit so a save, retarget, or
// attack-speed buff cannot bypass the cooldown.
const ready = (g, unit) => !(unit.powerAt > g.time + 1e-7);
const extend = (unit, key, until) => {
  unit[key] = Math.max(unit[key] || 0, until);
};

export function createPowers({ damage, fx, protect, get, distance, definition }) {
  const building = (g, unit) => definition(g.sides[unit.team]?.race, unit.kind)?.building;

  function onTrain(g, unit, site) {
    const race = g.sides[site.team].race;
    const mounted = race === 0 && (unit.kind === 'guard' || unit.kind === 'lancer');
    const armored = race === 2 && (unit.kind === 'guard' || unit.kind === 'brute');
    if (!mounted && !armored) return;
    const required = mounted ? 'stable' : 'pit';
    if (
      !g.entities.some((e) => e.team === site.team && e.kind === required && e.progress === 1 && e.hp > 0)
    )
      return;
    if (mounted) extend(unit, 'gallop', g.time + 12);
    else protect(unit, 60, g.time, 18);
    fx(g, 'ring', unit, mounted ? '#ffcf58' : '#ff8842', 1.5, 0.52);
  }

  function stepSite(g, site) {
    const timber = site.kind === 'den';
    if (timber || site.kind === 'spire') {
      site.nextIncome ??= g.time + 6;
      if (site.nextIncome > g.time + 1e-7) return;
      if (timber) g.sides[site.team].wood += 4;
      else g.sides[site.team].gold += 7;
      site.nextIncome = g.time + 6;
      fx(g, 'ring', site, timber ? '#96ed68' : '#edbd54', site.r, 0.5);
      return;
    }
    const ice = site.kind === 'runehall';
    if ((!ice && site.kind !== 'ossuary') || site.nextField > g.time + 1e-7) return;
    site.nextField = g.time + 6;
    const { radius, tint } = definition(g.sides[site.team].race, site.kind);
    // Staggering two identical buildings must not double the debuff uptime.
    const timer = ice ? 'nextChill' : 'nextCurse';
    let active = false;
    for (const foe of g.entities) {
      if (!foe.speed || foe.hp <= 0 || foe.team !== 1 - site.team || foe[timer] > g.time + 1e-7) continue;
      if (distance(site, foe) > radius) continue;
      extend(foe, ice ? 'slow' : 'weak', g.time + 3);
      foe[timer] = g.time + 6;
      active = true;
    }
    if (active) fx(g, 'burst', site, tint, radius, 0.9);
  }

  function stepUnit(g, source) {
    if (source.kind !== 'seraphim' || !ready(g, source)) return;
    let patient;
    for (const ally of g.entities) {
      if (ally.team !== source.team || !ally.speed || ally.hp <= 0 || ally.hp >= ally.maxHp) continue;
      if (distance(source, ally) > 7) continue;
      if (!patient || ally.hp / ally.maxHp < patient.hp / patient.maxHp) patient = ally;
    }
    if (!patient) {
      source.powerAt = g.time + 0.25;
      return;
    }
    source.powerAt = g.time + 6;
    patient.hp = Math.min(patient.maxHp, patient.hp + 85);
    fx(g, 'heal', patient, '#ffe490', 1.8, 0.68);
    if (g.sides[source.team].tech?.covenant) {
      protect(patient, 90, g.time, 6);
      fx(g, 'ring', patient, '#ffbe47', 2.1, 0.55);
    }
  }

  // Only the original weapon hit gets bonuses. Spell and splash damage
  // must not trigger additional procs or benefit from weapon research.
  function amplify(g, attacker, defender, amount, weapon, effect) {
    if (effect || weapon === 'spell') return amount;
    const offense = g.sides[attacker.team]?.tech;
    const defense = g.sides[defender.team]?.tech;
    switch (attacker.kind) {
      case 'lancer':
        if (defender.speed && ready(g, attacker)) amount += 45;
        break;
      case 'lynx':
        if (defender.slow > g.time) amount = Math.round(amount * 1.5);
        break;
      case 'brute':
        if (attacker.hp < 0.4 * attacker.maxHp) amount *= 2;
        break;
      case 'juggernaut':
        if (building(g, defender)) amount *= 4;
        break;
      case 'weaver':
        if (offense?.venom && defender.slow > g.time) amount += 18;
        break;
      case 'revenant':
        if (offense?.reap && defender.speed && defender.hp < defender.maxHp * 0.35) amount *= 3;
        break;
    }
    if (offense?.shatter && defender.stun > g.time && !building(g, attacker))
      amount = Math.round(amount * 1.3);
    if (attacker.weak > g.time) amount = Math.max(1, Math.round(amount * 0.75));
    if (defender.kind === 'vault') return Math.max(1, amount - 15);
    if (defender.kind === 'juggernaut') return Math.max(1, amount - 10);
    if (defense?.barding && (defender.kind === 'guard' || defender.kind === 'lancer'))
      return Math.max(1, amount - 6);
    return amount;
  }

  function splash(g, source, target, amount, effect, tech) {
    const ice = source.kind === 'colossus';
    if (ice && tech?.permafrost && target.speed && target.hp > 0) extend(target, 'stun', g.time + 2);
    for (const foe of g.entities) {
      if (
        foe === target ||
        !foe.speed ||
        foe.team === source.team ||
        foe.hp <= 0 ||
        distance(target, foe) > 3
      )
        continue;
      damage(g, foe, source, amount, 'spell', effect);
      if (foe.hp <= 0) continue;
      if (ice && tech?.permafrost) extend(foe, 'stun', g.time + 2);
      if (!ice && tech?.canopy) extend(foe, 'slow', g.time + 3);
    }
    fx(g, 'burst', target, ice ? '#8fe4ff' : '#89fb89', 3, 0.56);
  }

  function onHit(g, source, target) {
    const tech = g.sides[source.team]?.tech;
    switch (source.kind) {
      case 'lancer':
      case 'oracle': {
        // Ranged hits carry a launch snapshot. Apply the cooldown to the
        // living caster, or honor the snapshot if the caster has since died.
        const caster = get(g, source.id) || source;
        if (!target.speed || !ready(g, caster)) return;
        caster.powerAt = g.time + 6;
        const joust = source.kind === 'lancer';
        if (target.hp > 0) extend(target, 'stun', g.time + (joust ? 1 : 1.5));
        fx(g, 'burst', target, joust ? '#ffd267' : '#8cedff', 1.8, 0.48);
        break;
      }
      case 'lynx':
      case 'weaver':
        if (target.speed && target.hp > 0 && (source.kind === 'weaver' || tech?.snares))
          extend(target, 'slow', g.time + 2);
        break;
      case 'drake':
        splash(g, source, target, Math.round(source.damage * 0.45), 'volley', tech);
        break;
      case 'juggernaut':
        if (!tech?.demolition) return;
        for (const wall of g.entities) {
          if (wall === target || wall.team === source.team || wall.hp <= 0 || !building(g, wall)) continue;
          if (distance(target, wall) > 4) continue;
          damage(g, wall, source, 60, 'spell', 'flame');
          fx(g, 'burst', wall, '#ff8139', wall.r, 0.54);
        }
        break;
      case 'colossus':
        if (!ready(g, source)) return;
        source.powerAt = g.time + 5;
        splash(g, source, target, 60, 'frost', tech);
        break;
      case 'revenant':
        if (target.speed && source.hp > 0 && source.hp < source.maxHp) {
          source.hp = Math.min(source.maxHp, source.hp + 55);
          fx(g, 'heal', source, '#dc78ff', 1.6, 0.52);
        }
        break;
    }
  }

  return { stepUnit, stepSite, onTrain, amplify, onHit };
}
