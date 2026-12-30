import { camps } from './map.js';

export function forestUnits(unit) {
  return {
    stag: unit(
      'Balmhorn',
      'Focus the Balmhorn. Its hits heal an ally for 44 HP every 5s.',
      0,
      0,
      0,
      0,
      155,
      0.56,
      4.1,
      10,
      0.92,
      1.29,
      7,
    ),
    scarab: unit(
      'Sun scarab',
      'At half health the scarab blocks 60% of weapon damage for 3s. Use spells.',
      0,
      0,
      0,
      0,
      288,
      0.77,
      3.1,
      24,
      1,
      1.43,
      8,
    ),
    manta: unit(
      'Storm ray',
      'Spread out. The ray can shock a second target within 3.2 m.',
      0,
      0,
      0,
      0,
      150,
      0.58,
      3.58,
      15,
      4.35,
      1.63,
      7,
    ),
    wyvern: unit(
      'Ember wyvern',
      'Dodge all three fire bursts or stun the wyvern to stop them.',
      0,
      0,
      0,
      0,
      615,
      0.95,
      3.05,
      32,
      3.7,
      1.74,
      8,
    ),
  };
}

export const defenderXP = { stag: 45, scarab: 75, manta: 50, wyvern: 145 };

// Only interact with the pack under attack. A shock or fire patch must not
// pull a passing wave into combat on a nearby lane.
export function keeperSkills({ get, distance, damage, fx }) {
  function engaged(source, target) {
    return (
      target.hp > 0 &&
      target.speed &&
      target.team < 2 &&
      (source.focus === target.id ||
        target.target === source.id ||
        distance(target, camps[source.camp]) <= 4.25)
    );
  }
  function shell(g, e) {
    if (e.hp <= 0 || e.hp > e.maxHp * 0.5 || e.nextShell > g.time || e.silenced > g.time) return;
    e.nextShell = g.time + 12;
    e.shellUntil = g.time + 3;
    fx(g, 'ring', e, '#ffdf72', 1.95, 0.7);
  }
  function strike(g, source, target) {
    // A bolt carries its own basic damage. New casts need a living shooter.
    const e = get(g, source.id);
    if (
      !e ||
      e.camp == null ||
      e.returning ||
      e.stun > g.time ||
      e.silenced > g.time ||
      e.nextRoar > g.time
    )
      return;
    if (e.kind === 'stag') {
      let patient = null;
      for (const ally of g.entities) {
        if (
          ally === e ||
          ally.camp !== e.camp ||
          ally.hp <= 0 ||
          ally.hp >= ally.maxHp ||
          distance(e, ally) > 6
        )
          continue;
        if (!patient || ally.hp / ally.maxHp < patient.hp / patient.maxHp) patient = ally;
      }
      if (!patient) return;
      patient.hp = Math.min(patient.maxHp, patient.hp + 44);
      e.nextRoar = g.time + 5;
      fx(g, 'lifeline', e, '#99fd9a', 1, 0.65, patient);
      fx(g, 'heal', patient, '#8efc98', 1.55, 0.85);
    } else if (e.kind === 'manta') {
      let other = null,
        nearest = 3.2;
      for (const t of g.entities) {
        if (t === target || t.team !== target.team || !engaged(e, t)) continue;
        const d = distance(t, target);
        if (d <= nearest) {
          other = t;
          nearest = d;
        }
      }
      if (!other) return;
      fx(g, 'fork', target, '#87edff', 1, 0.41, other);
      damage(g, other, e, Math.round(e.damage * 0.75), 'bolt', 'stormfang');
    } else if (e.kind === 'wyvern') {
      if (!engaged(e, target)) return;
      e.nextRoar = g.time + 8;
      e.tremor = { x: target.x, z: target.z, radius: 2.6, start: g.time, at: g.time + 1.35, left: 3 };
    }
  }

  // Each pulse checks position again. Stuns cancel both the windup and any
  // remaining pulses. No timers or references live outside the save.
  function breath(g, e) {
    const mark = e.tremor;
    if (e.stun > g.time || e.silenced > g.time) {
      delete e.tremor;
      return;
    }
    if (g.time + 1e-7 < mark.at) return;
    fx(g, 'bonfire', mark, '#ff7419', mark.radius, 0.76);
    for (const foe of g.entities) {
      if (engaged(e, foe) && distance(mark, foe) <= mark.radius) damage(g, foe, e, 25, 'spell', 'flame');
    }
    if (--mark.left === 0) delete e.tremor;
    else {
      mark.start = g.time;
      mark.at = g.time + 0.55;
    }
  }
  return { strike, shell, breath };
}
