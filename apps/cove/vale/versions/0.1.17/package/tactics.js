import { disable } from './control.js';
// The cast may have started in a previous frame or save. Only store plain
// positions, source IDs and simulation timestamps in the resulting effects.
export const tacticText = {
  slam: 'Charge forward. Hit foes along the path and at the landing for 70 and stun for 1.5s.',
  spring:
    'Heal 105 and shield 50 for 9s. The spring heals 18 each second for 6s and traps intruders once for 2s.',
  trap: 'Pull foes in, deal 40 and stun for 3s. The trap echoes for 75 after 1.5s.',
  aegis: 'Shield allies for 150 for 9s. The first weapon hit freezes nearby foes for 2s.',
  surge: 'Leap back and dodge weapons for 1s. Allies gain 45% haste for 9s.',
  embers: 'Deal 110, slow for 3s and ignite for 6s. Hit burning foes with Q to blast nearby troops for 60.',
  seraph: 'Deal 165 and grant a 145 shield for 9s. Summon a seraph to fight and heal for 12s.',
  caldera:
    'Erupt 3 times for 90 each. Lava slows for 6s and scorches for 20 each second from seconds 3 to 5.',
  harpoon: 'Hook for 60 and slow for 4s. If Q is cooling down, reset it and double its damage for 4s.',
  veil: 'Gain 45% haste and halve incoming damage for 5s. Press W again to return to your shadow for free.',
};

export function createTactics({ damage, fx, spawn, openSpot, order, distance, canStand, drawIn }) {
  function dash(g, h, to) {
    const start = { x: h.x, z: h.z };
    const n = Math.ceil(distance(start, to) / 0.2);
    for (let i = 1; i <= n; i++) {
      const p = { x: start.x + ((to.x - start.x) * i) / n, z: start.z + ((to.z - start.z) * i) / n };
      if (!canStand(g, p, h.r)) break;
      Object.assign(h, p);
    }
    // A dash interrupts the route, not the player's attack-move order.
    h.path = null;
    return { x: h.x, z: h.z };
  }
  function alongCharge(e, from, p, width = 0.9) {
    if (!e.speed) return false;
    const dx = p.x - from.x,
      dz = p.z - from.z;
    const t = ((e.x - from.x) * dx + (e.z - from.z) * dz) / (dx * dx + dz * dz || 1);
    return t >= 0 && t <= 1 && Math.hypot(e.x - from.x - t * dx, e.z - from.z - t * dz) <= e.r + width;
  }
  function backstep(g, h) {
    let d = 11,
      dx = Math.sin(h.angle),
      dz = Math.cos(h.angle);
    for (const foe of g.entities) {
      if (!foe.speed || foe.team === h.team || foe.hp <= 0) continue;
      const length = distance(h, foe);
      if (length >= d || length < 0.01) continue;
      dx = (foe.x - h.x) / length;
      dz = (foe.z - h.z) / length;
      d = length;
    }
    dash(g, h, { x: h.x - dx * 3.6, z: h.z - dz * 3.6 });
    h.dodge = g.time + 1;
  }
  function recall(g, h) {
    const from = { x: h.x, z: h.z };
    Object.assign(h, openSpot(g, h.anchor));
    delete h.anchor;
    for (const u of g.entities) if (u.summon === 'shade' && u.owner === h.id) u.expiresAt = g.time;
    order(h);
    h.strike = null;
    h.castTime = h.attackTime = g.time;
    h.castEffect = 'blink';
    Object.assign(fx(g, 'spell', h, '#bb7aff', 2.4, 0.89), {
      effect: 'blink',
      from,
      targets: [],
      weapon: 'spell',
      force: 0.7,
    });
  }
  function place(g, key, p, radius, h) {
    if (key === 'spring' || key === 'caldera') {
      g.fields ??= [];
      g.fields.push({
        key,
        x: p.x,
        z: p.z,
        radius,
        team: h.team,
        id: h.id,
        kind: 'hero',
        until: g.time + 6,
        next: g.time + 1,
        armed: g.time + 0.5,
      });
    } else if (key === 'seraph') {
      const ally = spawn(g, 'seraphim', h.team, openSpot(g, { x: p.x + 1.5, z: p.z + 1.5 }));
      ally.expiresAt = g.time + 12;
      ally.summon = 'seraph';
      ally.owner = h.id;
      order(ally, 'follow', h.id);
      fx(g, 'ring', ally, '#fff1a2', 2.1, 0.8);
    }
  }
  function fields(g) {
    if (!g.fields?.length) return;
    g.fields = g.fields.filter((f) => {
      const spring = f.key === 'spring';
      const pulse = g.time + 1e-7 >= f.next;
      const armed = spring && f.armed && g.time >= f.armed;
      if (spring && !armed && !pulse) return true;
      let caught = false;
      for (const e of g.entities) {
        if (!e.speed || e.hp <= 0 || distance(f, e) > f.radius + e.r) continue;
        if (e.team === f.team) {
          if (spring && pulse && e.hp < e.maxHp) {
            e.hp = Math.min(e.maxHp, e.hp + 18);
            fx(g, 'heal', e, '#78ffb1', 1.2, 0.5);
          }
        } else if (spring) {
          if (!armed) continue;
          disable(g, e, 2);
          caught = true;
        } else {
          e.slow = Math.max(e.slow || 0, Math.min(f.until, g.time + 0.2));
          if (pulse && f.next >= f.until - 3 - 1e-7 && f.next < f.until - 1e-7)
            damage(g, e, f, 20, 'spell', 'caldera');
        }
      }
      if (caught) {
        f.armed = 0;
        fx(g, 'burst', f, '#68f08a', f.radius, 0.6);
      }
      if (pulse) f.next++;
      return g.time + 1e-7 < f.until;
    });
  }
  function ward(g, e) {
    e.frostWard = 0;
    fx(g, 'burst', e, '#79eaff', 3.5, 0.72);
    for (const foe of g.entities)
      if (foe.team !== e.team && foe.speed && foe.hp > 0 && distance(foe, e) <= 3.5 + foe.r)
        disable(g, foe, 2);
  }
  function affect(g, key, e, p, caster) {
    if (key === 'trap') drawIn(g, e, p, 3.6);
    if (key === 'embers') e.ignited = g.time + 6;
    if (key === 'harpoon' && caster?.cooldowns[0] > 0) {
      caster.cooldowns[0] = 0;
      caster.cleaveReady = g.time + 4;
      fx(g, 'ring', caster, '#8edcff', 1.7, 0.5);
    }
  }
  // A single cleave can detonate multiple marks, but their overlapping
  // explosions cannot damage the same bystander twice.
  function detonate(g, source, marks) {
    for (const p of marks) {
      p.ignited = 0;
      fx(g, 'burst', p, '#ff6a14', 3.5, 0.62);
    }
    for (const foe of g.entities)
      if (
        foe.speed &&
        foe.hp > 0 &&
        foe.team !== source.team &&
        marks.some((p) => distance(foe, p) <= 3.5 + foe.r)
      )
        damage(g, foe, source, 60, 'spell', 'flame');
  }
  return { dash, alongCharge, backstep, recall, place, fields, ward, affect, detonate };
}
