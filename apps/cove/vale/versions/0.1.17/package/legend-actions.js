import { bloodCuts } from './ultimates.js';
import { disable } from './control.js';
// Each active skill stores only IDs, coordinates and simulation times. A
// projectile can land after its owner dies or after a save has been restored.
const pos = ({ x, z }) => ({ x, z });
const buff = (e, key, until) => {
  e[key] = Math.max(e[key] || 0, until);
};
const heal = (e, n) => {
  if (e.hp > 0) e.hp = Math.min(e.maxHp, e.hp + n);
};
const attached = new Set(['cataclysm', 'thunderlord', 'maelstrom', 'whirlwind', 'mountain', 'deathcrown']);
const watched = new Set(['icepalace', 'wildhunt', 'bloodmoon']);
const span = {
  judgment: 1.2,
  wildhunt: 7,
  singularity: 3,
  icepalace: 5,
  thunderlord: 8,
  cataclysm: 5,
  apotheosis: 0,
  starfall: 2.65,
  maelstrom: 6,
  bloodmoon: 1.55,
  skyspikes: 6,
  stormwings: 0.75,
  forestwake: 15,
  hydra: 1.4,
  whirlwind: 3,
  wolfpack: 14,
  polarstorm: 6,
  mountain: 2.5,
  deathweb: 7,
  deathcrown: 1.8,
};
export function createLegends({
  get,
  fx,
  damage,
  drawIn,
  tactics,
  protect,
  spawn,
  order,
  openSpot,
  wild,
  distance,
  isBuilding,
  spellColor,
}) {
  function active(g, h, key) {
    return g.legends?.find((v) => v.source.id === h.id && v.key === key && v.until > g.time);
  }
  function units(g, v, friend = false, p = v, r = v.radius) {
    return g.entities.filter(
      (e) => e.hp > 0 && e.speed && (e.team === v.source.team) === friend && distance(e, p) <= r + e.r,
    );
  }
  function close(g, v, p, r, skip = []) {
    return units(g, v, false, p, r)
      .filter((e) => !skip.includes(e.id))
      .sort((a, b) => distance(a, p) - distance(b, p))[0];
  }
  // Follow explicit attack orders before falling back to automatic focus.
  function priority(g, v, h) {
    const id = h.order === 'attack' ? h.target : h.focus;
    const ordered = get(g, id);
    if (ordered?.speed && ordered.team !== h.team && distance(h, ordered) <= v.radius + ordered.r)
      return ordered;
    return close(g, v, h, v.radius);
  }
  function hit(g, v, e, power) {
    damage(g, e, v.source, power, 'spell', v.key);
  }
  function arc(g, v, p, q) {
    const color = spellColor(v.key);
    fx(g, 'burst', q, color, 1.35, 0.36);
    (g.arcs ??= []).push({
      key: v.key,
      from: pos(p),
      to: pos(q),
      color,
      start: g.time,
      until: g.time + 0.34,
    });
  }
  function finish(g, v) {
    v.until = g.time;
    v.finished = true;
    const h = get(g, v.source.id);
    if (h) h.legendUntil = g.time;
  }
  function ice(g, v, p) {
    finish(g, v);
    fx(g, 'burst', p, '#b5fbff', v.radius, 0.65);
    const chilled = units(g, v, false, p);
    for (const e of chilled) {
      disable(g, e, 2);
      hit(g, v, e, p.id === v.source.id ? 135 : 105);
    }
  }
  function rescue(g, e) {
    const ward = g.legends?.find((v) => v.key === 'icepalace' && v.target === e.id && v.until > g.time);
    if (!ward) return false;
    e.hp = Math.min(e.maxHp, 170);
    fx(g, 'heal', e, '#c1ffff', 2, 0.6);
    ice(g, ward, e);
    return true;
  }
  function defend(g, e, attacker, amount, effect) {
    if (e.kind !== 'hero' || !g.legends?.length) return amount;

    const brace = active(g, e, 'mountain');
    if (brace) {
      brace.stored = Math.min(145, brace.stored + amount * 0.5);
      return amount * 0.5;
    }
    const axes = !effect && active(g, e, 'maelstrom');
    if (axes?.charges > 0) {
      const foe = get(g, attacker.id);
      if (foe?.speed && distance(e, foe) <= 11) {
        axes.charges--;
        buff(e, 'cleaveReady', g.time + 5);
        buff(foe, 'slow', g.time + 3);
        arc(g, axes, e, foe);
        hit(g, axes, foe, 70);
        // A counter protects nearby allies from successive volleys.
        for (const ally of units(g, axes, true, e)) if (ally !== e) protect(ally, 30, g.time, 2);
      }
    }
    return amount;
  }
  function strike(g, attacker, t) {
    if (!g.legends?.length || !t.speed) return;
    const h = get(g, attacker.id);
    if (!h) return;
    if (h.summon === 'elder') {
      const grove = active(g, { id: h.owner }, 'forestwake');
      if (grove) for (const foe of units(g, grove, false, t, 3)) if (foe !== t) hit(g, grove, foe, 46);
    }
    if (h.summon === 'wolf') {
      const pack = active(g, { id: h.owner }, 'wolfpack');
      if (pack) {
        const other = close(g, pack, t, 4, [t.id]);
        if (other) hit(g, pack, other, 30);
      }
      const owner = get(g, h.owner);
      if (owner?.form === 'wolf') heal(owner, 8);
    }

    if (h.kind !== 'hero') return;
    const mark = active(g, h, 'wildhunt');
    if (mark?.target === t.id && t.hp > 0) {
      arc(g, mark, h, t);
      hit(g, mark, t, 32);
      if (!--mark.charges) finish(g, mark);
    }
    const bolt = active(g, h, 'thunderlord');
    if (bolt?.charges > 0) {
      bolt.charges--;
      const visited = [];
      let prev = h,
        e = t;
      while (e && visited.length < 3) {
        visited.push(e.id);
        arc(g, bolt, prev, e);
        hit(g, bolt, e, 55);
        prev = e;
        e = close(g, bolt, prev, bolt.radius, visited);
      }
    }
  }
  function collapse(g, v, n) {
    finish(g, v);
    fx(g, 'burst', v, spellColor(v.key), v.radius, 0.6);
    for (const e of units(g, v)) hit(g, v, e, n);
  }
  function basic(g, h, p, key) {
    if (!g.legends?.length) return;
    if (key === 'fire') {
      const well = active(g, h, 'singularity');
      if (well && distance(p, well) <= well.radius && units(g, well, false, p, 3.1).length)
        collapse(g, well, units(g, well).length === 1 ? 315 : 275);
    }
    if (key === 'spark') {
      const bolt = active(g, h, 'thunderlord');
      if (bolt) bolt.charges++;
    }
    if (key === 'stormfang') {
      const pack = active(g, h, 'wolfpack'),
        prey = pack && close(g, pack, p, 3.3);
      if (prey)
        for (const u of g.entities)
          if (u.hp > 0 && u.summon === 'wolf' && u.owner === h.id) order(u, 'attack', prey.id);
    }
  }
  function grace(g, v, h) {
    for (const u of units(g, v, true)) {
      u.slow = u.rooted = u.stun = u.silenced = u.weak = u.cursed = 0;
      delete u.venom;
      delete u.taunt;
      protect(u, u === h ? 60 : 90, g.time);
      heal(u, u === h ? 110 : 135);
      fx(g, 'heal', u, '#ffea99', 1.6, 0.6);
    }
    const fallen = (g.graves || [])
      .filter((b) => b.team === h.team && b.until > g.time && distance(b, h) <= v.radius)
      .slice(-2);
    for (const b of fallen) {
      const u = spawn(g, b.kind, h.team, openSpot(g, b));
      Object.assign(u, {
        summon: 'spirit',
        owner: h.id,
        hp: 180,
        maxHp: 180,
        damage: 23,
        expiresAt: g.time + 12,
      });
      order(u, 'follow', h.id);
      arc(g, v, h, u);
      b.until = g.time;
    }
  }
  function start(g, h, p, a, area) {
    const key = a.effect;
    const source = {
      ...pos(h),
      id: h.id,
      team: h.team,
      kind: 'hero',
      ...(h.companion && { champion: h.champion }),
    };
    const v = {
      key,
      source,
      ...pos(p),
      target: p.target ?? null,
      radius: a.radius,
      start: g.time,
      until: g.time + span[key],
      phase: 0,
      next: g.time,
    };
    if (key === 'judgment' || key === 'stormwings' || key === 'bloodmoon') {
      const landing = tactics.dash(g, h, p);
      if (key !== 'bloodmoon') {
        Object.assign(v, landing);
        Object.assign(area, landing);
      }
    }
    area.targets = units(g, v, key === 'apotheosis' || key === 'icepalace')
      .slice(0, 10)
      .map((e) => ({ ...pos(e), id: e.id }));
    if (key === 'apotheosis') return grace(g, v, h);
    const target = get(g, v.target);
    switch (key) {
      case 'judgment':
        v.titan = h.form === 'titan';
        if (v.titan) h.cooldowns[0] = 0;
        v.next = v.until;
        break;
      case 'icepalace':
        for (const e of units(g, v)) buff(e, 'slow', g.time + 4);
        break;
      case 'wildhunt':
        if (!target) return;
        v.charges = 4;

        buff(h, 'dodge', g.time + 1.5);
        if (h.order === 'idle' || h.order === 'attackMove') h.focus = target.id;
        buff(target, 'slow', v.until);
        hit(g, v, target, 70);
        // The mark calls an opening volley once. Further arrows require Lyra's own hits.
        for (const ally of units(g, v, true, h, 8)
          .filter((e) => e.id !== h.id && e.kind !== 'worker')
          .slice(0, 3)) {
          if (target.hp <= 0) break;
          arc(g, v, ally, target);
          hit(g, v, target, 45);
        }
        break;
      case 'thunderlord':
        v.charges = 3;
        break;
      case 'starfall':
        v.next += 0.6;
        v.blessed = [];
        break;
      case 'maelstrom':
        v.charges = 4;
        protect(h, 145, g.time, 6);
        break;
      case 'bloodmoon':
        if (h.anchor?.until > g.time) h.anchor.until = Math.max(h.anchor.until, g.time + 3);
        v.next += bloodCuts[0];
        break;
      case 'stormwings': {
        const foes = units(g, v, false, v.source, 18).filter(
          (e) => tactics.alongCharge(e, source, v) || distance(e, v) <= v.radius + e.r,
        );
        const impact = foes.length === 1 ? 210 : 130;
        for (const e of foes) {
          drawIn(g, e, v, 9);
          hit(g, v, e, impact);
        }
        v.next = v.until;
        break;
      }
      case 'forestwake': {
        const u = spawn(g, 'thorn', h.team, openSpot(g, p));
        Object.assign(u, {
          summon: 'elder',
          owner: h.id,
          hp: 460,
          maxHp: 460,
          damage: 56,
          r: 0.86,
          speed: 4.2,
          range: 4.6,
          period: 1.35,
          expiresAt: v.until,
        });
        for (const ally of units(g, v, true)) protect(ally, ally.summon === 'sapling' ? 170 : 130, g.time);
        order(u, 'follow', h.id);
        v.target = u.id;
        for (const e of units(g, v)) buff(e, 'rooted', g.time + 2);
        break;
      }
      case 'hydra':
        v.visited = [];
        break;
      case 'whirlwind':
        h.rooted = h.slow = 0;
        h.spinUntil = v.until;
        break;
      case 'wolfpack':
        wild.summon(g, h, p, 'wolf');
        for (const wolf of g.entities.slice(-3)) Object.assign(wolf, { damage: 18, hp: 225, maxHp: 225 });
        break;
      case 'mountain':
        v.next = v.until;
        v.stored = 0;
        break;
      case 'deathcrown': {
        const bones = units(g, v, true)
          .filter((u) => u.owner === h.id && u.summon === 'skeleton')
          .slice(0, 3);
        v.charges = 2 + bones.length;
        if (bones.length) protect(h, 48 * bones.length, g.time);
        for (const u of bones) {
          arc(g, v, u, h);
          u.hp = 0;
        }
        break;
      }
    }
    area.actorId = h.id;
    h.legendUntil = v.until;
    (g.legends ??= []).push(v);
    advance(g, v);
  }
  function advance(g, v) {
    const { key, source } = v;
    const h = get(g, source.id),
      t = get(g, v.target);
    if (attached.has(key) || watched.has(key) || key === 'forestwake') {
      const follow = attached.has(key) ? h : t;
      if (!follow || (!h && ['bloodmoon', 'wildhunt'].includes(key))) return finish(g, v);
      Object.assign(v, pos(follow));
      const area = g.fx.find((f) => f.actorId === source.id && f.effect === key);
      if (area) Object.assign(area, pos(v));
    }
    if (
      key === 'wolfpack' &&
      !g.entities.some((u) => u.owner === source.id && u.hp > 0 && u.summon === 'wolf')
    )
      return finish(g, v);
    const done = g.time + 1e-7 >= v.until;
    if (g.time + 1e-7 < v.next) return;
    switch (key) {
      case 'judgment':
        for (const e of units(g, v, false, source, 18))
          if (tactics.alongCharge(e, source, v) || distance(e, v) <= v.radius + e.r) {
            disable(g, e, 1.6);
            const bonus = e.kind === 'hero' ? 65 : 35;
            hit(g, v, e, v.titan ? 180 + bonus : 180);
          }
        break;
      case 'singularity':
        if (done) return collapse(g, v, 235);
        for (const e of units(g, v)) drawIn(g, e, v, 1.5);
        v.next += 0.5;
        break;
      case 'icepalace':
        if (done) {
          heal(t, 170);
          ice(g, v, t);
        }
        return;
      case 'cataclysm':
        if (v.phase < 5) {
          const foes = units(g, v);
          for (const e of foes) {
            buff(e, 'ignited', g.time + 3);
            hit(g, v, e, foes.length === 1 ? 46 : 27);
          }
          if (foes.length) heal(h, 25);
          v.next++;
        }
        break;
      case 'starfall':
        if (v.phase < 5) {
          for (const e of g.entities) {
            if (e.hp <= 0 || distance(e, v) > v.radius + e.r) continue;
            if (e.team !== source.team) {
              if (e.speed) hit(g, v, e, e.kind === 'hero' ? 52 : 36);
              else if (isBuilding(e)) hit(g, v, e, 52 * 0.7);
            } else if (e.summon === 'colossus' && !v.blessed.includes(e.id)) {
              v.blessed.push(e.id);
              buff(e, 'haste', g.time + 3);
              protect(e, 90, g.time);
            }
          }
          v.next += 0.5;
        }
        break;
      case 'bloodmoon':
        arc(g, v, h, t);
        hit(g, v, t, v.phase < 3 ? 50 : 95 + (t.hp < t.maxHp * 0.4 ? 110 : 0));
        const shade = h.anchor?.until > g.time && h.anchor;
        if (shade) {
          const flanker = close(g, v, t, 5, [t.id]);
          if (flanker) {
            arc(g, v, shade, flanker);
            if (!v.phase) disable(g, flanker, 1.2);
            hit(g, v, flanker, 60);
          }
        }
        if (t.hp <= 0 && h.hp > 0) buff(h, 'dodge', g.time + 2);
        if (v.phase === 3) return finish(g, v);
        v.next += bloodCuts[v.phase + 1] - bloodCuts[v.phase];
        break;
      case 'skyspikes':
        if (v.phase < 2) {
          for (const e of units(g, v, true)) protect(e, 75, g.time, 3);
          for (const e of units(g, v)) hit(g, v, e, 75);
          fx(g, 'burst', v, '#ffdd7b', v.radius, 0.6);
          v.next += 3;
        }
        break;
      case 'stormwings':
        return collapse(g, v, 90);
      case 'forestwake':
        for (const e of units(g, v, true)) if (e.summon === 'sapling') buff(e, 'haste', g.time + 0.55);
        v.next += 0.5;
        break;
      case 'hydra': {
        const e = v.phase ? close(g, v, v, v.radius, v.visited) : t;
        if (!e) return finish(g, v);
        arc(g, v, v.phase ? v : source, e);
        v.visited.push(e.id);
        Object.assign(v, pos(e));
        hit(g, v, e, e.venom?.until > g.time ? 185 : 110);
        if (e.hp > 0) wild.poison(g, e, source, 12);
        if (v.visited.length === 4) return finish(g, v);
        v.next += 0.4;
        break;
      }
      case 'whirlwind':
        if (v.phase < 6) {
          for (const e of units(g, v)) hit(g, v, e, 42 + (e.stun > g.time ? 18 : 0));
          v.next += 0.5;
        }
        break;
      case 'polarstorm':
        if (v.phase < 6) {
          for (const e of units(g, v, false, source, 17)) {
            if (!tactics.alongCharge(e, source, v, 1.5) && distance(v, e) > 1.5 + e.r) continue;
            buff(e, 'slow', g.time + 1.6);
            hit(g, v, e, 38);
          }
          v.next++;
        }
        break;
      case 'mountain':
        for (const e of units(g, v)) {
          disable(g, e, 1.5);
          hit(g, v, e, 130 + v.stored);
        }
        fx(g, 'burst', v, '#90dcff', v.radius, 0.6);
        break;
      case 'deathweb': {
        if (done) return;
        const prey = units(g, v);
        if (prey.length) {
          for (const e of prey) {
            const bound = e.rooted > g.time;
            buff(e, 'rooted', g.time + 3);
            hit(g, v, e, bound ? 150 : 100);
          }
          wild.summon(g, source, v, 'spider');
          for (const spider of g.entities.slice(-3)) spider.expiresAt = g.time + 12;
          return finish(g, v);
        }
        v.next += 0.1;
        break;
      }
      case 'deathcrown': {
        const e = priority(g, v, h);
        if (!e) return finish(g, v);
        buff(e, 'cursed', g.time + 6);
        arc(g, v, h, e);
        hit(g, v, e, 55);
        const nearby = units(g, v, false, e, 4)
          .filter((other) => other !== e)
          .sort((a, b) => distance(e, a) - distance(e, b));
        for (const next of nearby.slice(0, 2)) {
          arc(g, v, e, next);
          buff(next, 'cursed', g.time + 6);
          hit(g, v, next, 30);
        }
        if (!--v.charges) return finish(g, v);
        v.next += 0.34;
        break;
      }
    }
    v.phase++;
  }
  function tick(g) {
    if (g.graves?.length) g.graves = g.graves.filter((b) => b.until > g.time);
    if (g.arcs?.length) g.arcs = g.arcs.filter((b) => b.until > g.time);
    if (!g.legends?.length) return;
    for (const v of g.legends) if (!v.finished) advance(g, v);
    g.legends = g.legends.filter((v) => v.until > g.time + 1e-7);
  }
  return { tick, start, basic, strike, defend, rescue };
}
