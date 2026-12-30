import { captureTime } from './omens.js';
import { W, H, mapId, starts, posts } from './map.js';

const radius = 4.5;
const within = (a, b, r) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 <= r * r;
const fighter = (e) =>
  e.team < 2 && e.hp > 0 && e.speed > 0 && e.kind !== 'worker' && !e.summon && !e.expiresAt;
const nextPoint = (x, z) => ({ x, z, owner: null, claim: null, progress: 0, contested: false, held: 0 });

// Alternate banks on each hunt so neither team owns the shorter approach.
const lairs = { vale: [35, 24], reach: [60, 37], frost: [44, 33], cinder: [53, 27] };
function placeDragon(g) {
  const b = g.objectives.boss;
  const [x, z] = lairs[g.map] ?? lairs.vale;
  b.x = b.kills % 2 ? W - x : x;
  b.z = b.kills % 2 ? H - z : z;
}
export function prepareFront(g) {
  if (g.objectives) {
    const b = g.objectives.boss;
    if (g.lanes && b && !b.id && b.x === W / 2 && b.z === H / 2) placeDragon(g);
    return;
  }
  const [x, z] = { reach: [63, 78], frost: [45, 65], cinder: [49, 58] }[mapId] ?? [25, 31];
  g.objectives = {
    sites:
      mapId === 'wilds' ? posts.map((p) => nextPoint(p.x, p.z)) : [nextPoint(x, z), nextPoint(W - x, H - z)],
    boss: { x: W / 2, z: H / 2, id: null, at: Math.max(180, g.time + 30), damage: [0, 0], kills: 0 },
    boon: [0, 0],
    stats: [0, 1].map(() => ({ captures: 0, dragons: 0, payouts: 0 })),
  };
  if (g.mode === 'lanes') placeDragon(g);
}

export function reserved(g, p, r) {
  prepareFront(g);
  const { boss, sites } = g.objectives;
  return sites.some((s) => within(s, p, r + radius)) || within(boss, p, r + 5);
}

// Control is based on presence. A single scout can capture, but a summoned
// army cannot take territory. Reinforcing a contested point never speeds up the clock.
function territory(g, s, dt, fx, message) {
  let mask = 0;
  for (const e of g.entities) {
    if (fighter(e) && within(s, e, radius)) mask |= 1 << e.team;
    if (mask === 3) break;
  }
  s.contested = mask === 3;
  if (s.contested) return;
  const team = mask ? mask - 1 : null;
  if (s.owner != null && (team === null || team === s.owner)) {
    s.held += dt;
    if (s.held >= 15 - 1e-7) {
      s.held = 0;
      const side = g.sides[s.owner];
      side.gold += 12;
      if (!g.lanes) side.wood += 6;
      g.objectives.stats[s.owner].payouts++;
      fx(g, 'ring', s, '#ffe894', 2.4, 0.85);
    }
  }
  if (team === null || team === s.owner || (s.claim !== null && team !== s.claim)) {
    s.progress = Math.max(0, s.progress - dt / (team === null ? 6 : 3));
    if (s.progress <= 1e-7) {
      s.claim = null;
      s.progress = 0;
    }
    return;
  }
  if (s.claim !== team) {
    s.claim = team;
    if (s.owner === 0) message(g, 'Your resource post is under attack!');
  }
  s.progress += dt / captureTime(g);
  if (s.progress < 1 - 1e-7) return;
  const captured = s.owner === null;
  s.owner = captured ? team : null;
  s.progress = 0;
  s.claim = null;
  s.held = 0;
  if (captured) g.objectives.stats[team].captures++;
  fx(g, 'ring', s, captured ? (team ? '#ff7850' : '#64edff') : '#ffe090', radius, 1.25);
  message(
    g,
    captured
      ? team
        ? 'Enemy captured a resource post.'
        : 'Resource post secured.'
      : team
        ? 'Resource post lost!'
        : 'Enemy post neutralized.',
  );
}

export function createFront({
  spawn,
  fx,
  message,
  damage,
  experience,
  distance,
  order,
  group,
  combat,
  release,
  get,
}) {
  function tick(g, dt) {
    const { boss, sites } = g.objectives;
    for (const s of sites) territory(g, s, dt, fx, message);
    if (boss.id !== null) return;
    if (g.time >= boss.at - 1e-7) {
      const e = spawn(g, 'ashwing', 2, boss);
      e.home = { x: boss.x, z: boss.z };
      const power = Math.min(3, boss.kills);
      e.hp = e.maxHp = e.maxHp + power * 350;
      e.damage += power * 5;
      boss.id = e.id;
      boss.at = 0;
      boss.damage = [0, 0];
      fx(g, 'burst', boss, '#ff7638', 5, 1.6);
      message(
        g,
        g.lanes
          ? 'Ashwing has landed in the forest! Press G to locate the lair.'
          : 'Ashwing has landed on the central bridge!',
      );
    } else if (g.time + 20 >= boss.at && !boss.warned) {
      boss.warned = true;
      message(g, 'Ashwing arrives in 20 seconds.');
    }
  }
  function credit(g, e, attacker, lost) {
    if (attacker.team > 1 || lost <= 0) return;
    const b = g.objectives.boss;
    if (!e.engaged)
      message(
        g,
        attacker.team ? 'The enemy is challenging Ashwing!' : 'Ashwing engaged. Interrupt the blast!',
      );
    e.engaged = true;
    b.damage[attacker.team] += lost;
  }
  function slay(g, dragon, killer) {
    const { boss, boon, stats } = g.objectives;
    const [ours, theirs] = boss.damage;
    const team = ours === theirs ? killer.team : Number(ours < theirs);
    boss.id = null;
    boss.at = g.time + 240;
    boss.warned = false;
    boss.kills++;
    if (g.lanes) placeDragon(g);
    boss.lastWinner = team;
    stats[team].dragons++;
    g.sides[team].gold += 100;
    if (!g.lanes && !g.story) g.sides[team].wood += 50;
    g.sides[team].kills++;
    boon[team] = g.time + 60;
    const hero = g.entities.find((e) => !e.companion && e.kind === 'hero' && e.team === team && e.hp > 0);
    if (hero && within(hero, dragon, 16)) experience(g, hero, 140);
    fx(g, 'burst', dragon, '#ffb446', 6, 1.3);
    message(
      g,
      team
        ? 'Enemy won Ashwing’s blessing!'
        : g.story
          ? 'The last chain breaks.'
          : g.lanes
            ? 'Ashwing defeated! +100 gold. Blessing lasts 60s.'
            : 'Ashwing defeated! +100 gold, +50 timber. Blessing lasts 60s.',
    );
  }

  // A flying guardian holds its ground without aggroing passing traffic.
  // A full reset erases damage credit. Damage from separate visits cannot bank the reward.
  function dragon(g, e) {
    const b = g.objectives.boss;
    e.x = b.x;
    e.z = b.z;
    if (!e.engaged) return;
    let target = null,
      best = Infinity;
    for (const t of g.entities) {
      if (t.team > 1 || !t.speed || t.hp <= 0 || (g.lanes && t.lane != null) || !b.damage[t.team]) continue;
      const d = distance(e, t);
      if (d > 14) continue;
      const score = d + (t.id === e.focus ? -1.5 : 0);
      if (score < best) {
        target = t;
        best = score;
      }
    }
    if ((!target && g.time - e.hitTime > 6) || g.time - e.hitTime > 13) {
      e.hp = e.maxHp;
      e.engaged = false;
      e.strike = null;
      e.focus = null;
      delete e.tremor;
      e.exposed = 0;
      b.damage = [0, 0];
      return;
    }
    const casting = e.tremor;
    if (casting) {
      if (e.stun > g.time || e.silenced > g.time) {
        e.exposed = g.time + 3;
        delete e.tremor;
        fx(g, 'ring', e, '#92f9ff', 3.2, 1);
        message(g, 'Cast interrupted! Ashwing takes 25% more damage for 3s.');
      } else if (g.time + 1e-7 >= casting.at) {
        delete e.tremor;
        for (const t of g.entities) {
          if (t.team === 2 || !t.speed || t.hp <= 0 || !within(t, casting, casting.radius)) continue;
          damage(g, t, e, casting.heavy ? 118 : 88, 'spell', 'quake');
          t.slow = Math.max(t.slow || 0, g.time + 1.5);
        }
        fx(g, 'burst', casting, '#ff7828', casting.radius, 0.9);
      }
      return;
    }
    if (e.stun > g.time) {
      e.strike = null;
      return;
    }
    if (e.strike) return release(g, e);
    if (!target) return;
    const heavy = e.hp < e.maxHp * 0.5;
    e.focus = target.id;
    if (!e.nextBlast) e.nextBlast = g.time + 2.5;
    if (g.time >= e.nextBlast && !(e.silenced > g.time)) {
      e.tremor = {
        x: target.x,
        z: target.z,
        radius: heavy ? 5 : 4.2,
        start: g.time,
        at: g.time + 1.8,
        heavy,
      };
      e.nextBlast = g.time + (heavy ? 5.8 : 7.2);
      return;
    }
    if (distance(e, target) <= e.range + target.r + e.r) combat(g, e, target, 0);
    else if (g.time - e.attackTime > 2.2) {
      // The same tell and dodge window applies to archers outside claw range.
      e.attackTime = g.time;
      e.tremor = { x: target.x, z: target.z, radius: 3.1, start: g.time, at: g.time + 1.8, heavy: false };
    }
  }

  function dispatch(g, force, key) {
    const { boss, sites } = g.objectives;
    if (key === 'boss') {
      if (!get(g, boss.id)) return 'Ashwing has not arrived yet.';
      for (const e of force) {
        order(e, 'attack', boss.id);
        e.focus = boss.id;
      }
    } else if (key === 0 || key === 1) {
      const s = sites[key];
      force.forEach((e, i) => {
        const a = i * 2.4 + (e.team ? Math.PI : 0);
        const r = i < 7 ? 2.25 : 3.4;
        order(e, 'secure', null, { x: s.x + r * Math.sin(a), z: s.z + r * Math.cos(a) });
        e.post = key;
      });
    } else return 'Choose a destination.';
    return null;
  }

  // Use only public post state and boss health to plan. Reserve individual
  // squads so a scheduled raid never replaces a capture order mid-fight.
  function mission(g, army, defend = false) {
    const { ai, difficulty: d, time } = g;
    const { boss, sites } = g.objectives;
    const home = starts[1];
    const returnHome = (troops) => group(g, troops, 'defend', { x: home.x - 5, z: home.z + 2 });
    if (ai.mission) {
      const m = ai.mission;
      const live = army.filter((u) => m.ids.includes(u.id));
      const dragon = m.key === 'boss';
      const done = dragon
        ? !boss.id
        : sites[m.key].owner === 1 && sites[m.key].claim !== 0 && !sites[m.key].contested;
      const weak =
        live.length < Math.ceil(m.ids.length * 0.38) ||
        (dragon && live.some((u) => u.kind === 'hero' && u.hp < u.maxHp * 0.22));
      if (defend || done || weak || time >= m.until) {
        returnHome(live);
        ai.nextMission = time + (defend ? 12 : done ? [35, 16, 10][d] : [50, 30, 22][d]);
        delete ai.mission;
      } else return;
    }
    if (defend || time < [148, 75, 52][d] || time < ai.nextMission) return;
    const candidates = army.filter(
      (e) =>
        fighter(e) &&
        e.kind !== 'siege' &&
        e.hp >= e.maxHp * 0.54 &&
        !(!ai.secured && ai.expedition?.includes(e.id)) &&
        !(ai.incoming?.until > time && ai.incoming.ids.includes(e.id)) &&
        !(e.order === 'attackMove' && e.dest && within(e.dest, starts[0], 10)),
    );
    const hero = candidates.find((e) => e.kind === 'hero');
    const active = boss.id !== null;
    // Let the first raiding party clear the field and wait for reinforcements.
    // A lone guard with a handful of archers rarely survives two blasts.
    const minimum = d === 0 ? 4 : time < 230 ? 8 : 6;
    const attempt = active && time >= [285, 190, 180][d] && hero && candidates.length >= minimum;
    let key, force;
    if (attempt) {
      key = 'boss';
      force = [hero, ...candidates.filter((e) => e !== hero).sort((a, b) => b.hp - a.hp)].slice(
        0,
        [5, 9, 11][d],
      );
    } else {
      if (
        time >= ai.raid - 22 ||
        (!active && boss.at - time < 36) ||
        (active && d > 0 && time < [0, 190, 180][d])
      )
        return;
      // The nearer post is a safe opening. An exposed rival post is a later stealing opportunity.
      key = sites[1].owner !== 1 || sites[1].claim === 0 ? 1 : 0;
      if ((sites[key].owner === 1 && sites[key].claim !== 0) || (key === 0 && time < [345, 132, 90][d]))
        return;
      const goal = sites[key];
      force = candidates
        .filter((e) => e !== hero)
        .sort((a, b) => distance(a, goal) - distance(b, goal))
        .slice(0, [2, 3, 4][d]);
      if (hero && d > 0 && key === 1 && time < ai.raid - 35 && !ai.waves) force.unshift(hero);
      if (force.length < 2) return;
    }
    ai.mission = { key, ids: force.map((u) => u.id), until: time + (key === 'boss' ? 72 : 62) };
    dispatch(g, force, key);
  }
  return { tick, credit, slay, dragon, dispatch, mission };
}
