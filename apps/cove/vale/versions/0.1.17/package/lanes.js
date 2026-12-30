import { lanePaths } from './battlefield.js';
import { W, H, starts, bridges, riverX, camps, shops, walkable } from './map.js';
import { nearShop, carried } from './items.js';

const pt = (x, z) => ({ x, z });
const mirror = (p) => pt(W - p.x, H - p.z);
const sides = [0, 1];
const laneIds = [0, 1, 2];
const crowdLimit = 8;
const siegeRank = (g) => Math.min(5, Math.max(0, Math.floor((g.time + 1e-7 - 300) / 60)));
const close = (a, b, d) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 <= d ** 2;
function nearest(list, score) {
  let best = Infinity,
    chosen = null;
  for (const v of list) {
    const n = score(v);
    if (n < best) {
      best = n;
      chosen = v;
    }
  }
  return chosen;
}

// The western half of each road follows dry land. Turn it through 180° to
// build the opposite bank. A wave and its counterpart travel identical routes.
function routes(g) {
  return lanePaths({ W, H, starts, bridges, riverX, id: g.map });
}

function at(d, path, dist) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      len = dist(a, b);
    if (d <= len) return pt(a.x + ((b.x - a.x) * d) / len, a.z + ((b.z - a.z) * d) / len);
    d -= len;
  }
  return path.at(-1);
}

export function createLanes({
  spawn,
  order,
  openSpot,
  distance,
  message,
  fx,
  damage,
  experience,
  aiMagic,
  findKind,
  get,
  inventory,
  eliteKinds,
}) {
  function towerSite(g, path) {
    const len = path.slice(1).reduce((n, p, i) => n + distance(p, path[i]), 0);
    const base = len * 0.27;
    // Keep tower footprints off bridge mouths, shops, camps and route anchors.
    for (const offset of [0, 2, -2, 4, -4, 6, -6, 8, -8, 10]) {
      const center = at(base + offset, path, distance);
      for (let j = 0; j < 12; j++) {
        const w = (j * Math.PI) / 6;
        const p = pt(center.x + 3.15 * Math.cos(w), center.z + 3.15 * Math.sin(w));
        if (
          !walkable(p.x, p.z, 1.6) ||
          path.some((q) => close(p, q, 2.1)) ||
          [...camps, ...shops].some((q) => close(p, q, 5.5)) ||
          g.objectives.sites.some((q) => close(p, q, 7)) ||
          close(g.objectives.boss, p, 12) ||
          g.entities.some((e) => !e.speed && close(p, e, e.kind === 'tower' ? 12 : e.r + 1.55))
        )
          continue;
        return p;
      }
    }
    return openSpot(g, at(base, path, distance));
  }

  function init(g) {
    const paths = routes(g);
    g.lanes = {
      paths,
      wave: 0,
      next: 3,
      interval: 24,
      towers: [3, 3],
      tick: 0,
      pay: 8,
      stats: sides.map(() => ({ kills: 0, gold: 0, heroKills: 0, towers: 0 })),
      ai: { next: 1, shop: 8, roam: 78, lane: 1, rotate: 49 },
    };
    for (const team of sides) {
      const s = g.sides[team];
      s.gold = team === 0 && !g.difficulty ? 390 : 235;
      s.wood = 0;
      const base = findKind(g, team, 'keep');
      // Easy grants one extra siege volley of breathing room at home.
      base.hp = base.maxHp = g.difficulty ? 3900 : team ? 3600 : 4200;
      base.fountain = true;
      base.damage = 52;
      base.range = 9;
      base.period = 1.1;
    }
    for (const lane of laneIds) {
      const pos = towerSite(g, paths[lane]);
      for (const team of sides) {
        const tower = spawn(g, 'tower', team, team ? mirror(pos) : pos);
        tower.lane = team ? 2 - lane : lane;
        tower.hp = tower.maxHp = 1640;
        tower.damage = [52, 43, 44, 49, 52][g.sides[team].race];
        tower.range = 9.5;
        tower.period = 0.98;
        tower.sight = 14;
      }
    }
  }
  function structureFactor(g, e, attacker) {
    if (e.team > 1 || attacker.team > 1) return 1;
    if (e.kind === 'keep' && g.lanes.towers[e.team] === 3) return 0;
    return g.entities.some(
      (u) => u.team === attacker.team && u.lane != null && u.speed && u.hp > 0 && close(e, u, 13),
    )
      ? attacker.kind === 'siege'
        ? 1 + siegeRank(g) * 0.24
        : 1
      : 0.25;
  }

  // Shells still require an actual target and line of advance. Only the
  // initial, non-spell hit calls this hook. Keep splash out of neutral camps.
  function splash(g, target, source) {
    if (!source || source.team > 1 || !siegeRank(g) || target.team > 1) return;
    const radius = 3.35;
    fx(g, 'burst', target, '#ffaf56', radius, 0.48);
    for (const t of g.entities) {
      if (t === target || t.team !== target.team || !t.speed || t.hp <= 0 || !close(target, t, radius))
        continue;
      damage(g, t, source, Math.round(source.damage * 0.6), 'stone', 'quake');
    }
  }
  function reward(g, team, n) {
    g.sides[team].gold += n;
    g.lanes.stats[team].gold += n;
  }
  function kill(g, e, killer) {
    const state = g.lanes;
    if (e.kind === 'hero' && !e.companion)
      g.sides[e.team].respawn = 8 + e.level + 2 * siegeRank(g) - (!e.team && !g.difficulty ? 2 : 0);
    if (e.kind === 'tower' && e.lane != null) {
      state.towers[e.team]--;
      message(
        g,
        e.team ? 'Tower down! The enemy fountain is vulnerable.' : 'Tower lost! Defend the fountain.',
      );
    }
    if (e.team > 1 || killer.team > 1 || killer.team === e.team || e.expiresAt) return;
    const stats = state.stats[killer.team];
    const h = findKind(g, killer.team, 'hero');
    if (e.kind === 'hero') {
      stats.heroKills++;
      reward(g, killer.team, 60);
    } else if (e.kind === 'tower') {
      stats.towers++;
      reward(g, killer.team, 85);
    } else if (e.lane != null) {
      stats.kills++;
      const nearby = h && close(h, e, 16);
      reward(g, killer.team, 5 + (nearby ? 8 : 0));
      if (nearby) {
        if (e.lane === 0) {
          h.hp = Math.min(h.maxHp, h.hp + 20);
          fx(g, 'heal', h, '#65e59e', 1.4, 0.52);
        } else if (e.lane === 1) experience(g, h, 5);
        else reward(g, killer.team, 4);
      }
    }
  }

  function march(g, u) {
    const path = g.lanes.paths[u.lane],
      step = u.team ? -1 : 1;
    const p = path[u.node];
    if (!p) return;
    if (u.focus && get(g, u.focus)) return;
    if (
      path[u.node + step] &&
      (close(u, p, 2.15) || (u.order === 'idle' && u.dest == null && close(u, p, 3.5)))
    )
      u.node += step;
    if (u.toNode === u.node && u.order === 'attackMove') return;
    u.toNode = u.node;
    order(u, 'attackMove', null, path[u.node]);
  }
  function deploy(g, team, lane, kind, index) {
    const path = g.lanes.paths[lane];
    const route = team ? [...path].reverse() : path;
    const q = at(index < 2 ? 6 : 4.35, route, distance);
    const dx = route[1].x - route[0].x,
      dz = route[1].z - route[0].z;
    const d = (index % 2 ? 0.71 : -0.71) / Math.hypot(dx, dz);
    const u = spawn(g, kind, team, openSpot(g, pt(q.x - dz * d, q.z + dx * d)));
    const race = g.sides[team].race;
    const guard = kind === 'guard',
      archer = kind === 'archer',
      siege = kind === 'siege';
    const growth = Math.min(1.5, 1 + Math.floor((g.lanes.wave - 1) / 3) * 0.09);
    // Equalize the line troops' staying power after native healing, armor and
    // lifesteal. Elite waves retain their faction's special attacks.
    const hp = guard ? [171, 195, 188, 161, 163][race] : archer ? 135 : siege ? 220 : u.maxHp;
    const hit = guard
      ? [16, 16, 13, 16, 15][race]
      : archer
        ? [18, 15, 18, 17, 17][race]
        : siege
          ? 36
          : u.damage * 0.87;
    // After seven minutes, increase damage only. Scaling health indefinitely
    // would let two fortified waves clog a bridge and starve both teams of reinforcements.
    const pressure = siegeRank(g);
    u.hp = u.maxHp = Math.round(hp * growth);
    u.damage = Math.round(hit * growth * (1 + pressure * (siege ? 0.22 : 0.12)));
    const haste = pressure ? Math.min(0.95, 0.23 * pressure) : 0;
    u.speed = siege ? 3.7 + haste : archer ? 4.05 : guard ? 4.2 : 4.2 + haste;
    u.period = guard ? 1.14 : archer ? 1.27 : siege ? 2.4 : u.period;
    u.range = guard ? 0.7 : archer ? 6.45 : siege ? 9.1 : u.range;
    u.lane = lane;
    u.wave = g.lanes.wave;
    u.node = team ? path.length - 2 : 1;
    u.sight = Math.max(9, u.range + 1);
    march(g, u);
  }
  function wave(g) {
    const state = g.lanes,
      n = ++state.wave;
    state.interval = g.time >= 420 ? 15 : g.time >= 300 ? 19 : 24;
    state.next = g.time + state.interval;
    if (g.time >= 300 && !state.siege) {
      state.siege = true;
      message(g, 'Final push! Reinforcements arrive faster.');
    }
    if (n === 3) message(g, 'Siege engines have joined the waves.');
    if (n === 4) message(g, 'Elite reinforcements have arrived.');
    // In a long battle, split the artillery onto opposite flanks. Each side gets
    // the same weapons on mirrored roads, with time to respond before they swap.
    if (state.heavy && (n - state.heavy) % 3 === 0) {
      state.flank = state.flank === 2 ? 0 : 2;
      message(
        g,
        state.flank
          ? 'Double siege on bottom lane. Watch the top!'
          : 'Double siege on top lane. Watch the bottom!',
      );
    }
    for (const lane of laneIds)
      for (const team of n % 2 ? sides : [1, 0]) {
        const count = g.entities.filter(
          (e) => e.hp > 0 && e.lane === lane && e.team === team && e.speed,
        ).length;
        const kinds = ['guard', 'guard', 'archer'];
        if (n % 4 === 0 || (n >= 8 && n % 2 === 0) || g.time >= 360)
          kinds[1] = eliteKinds[g.sides[team].race];
        if (state.heavy) {
          const flank = team ? 2 - state.flank : state.flank;
          if (lane === flank) kinds[2] = 'siege';
          if (lane === flank || lane === 1) kinds.push('siege');
        } else if (n % 3 === 0 || state.siege) kinds.push('siege');
        // Keep the back line and the elite when the deployment cap is tight.
        for (let i = Math.max(0, kinds.length + count - crowdLimit); i < kinds.length; i++)
          deploy(g, team, lane, kinds[i], i);
      }
  }

  // The rival uses ordinary shop and forge orders. It must walk into range
  // and pay in full, including for components not recovered from a camp.
  function buy(g, h) {
    const side = g.sides[1];
    const failed = (action, id) => inventory.command(g, h, action, id) !== null;
    for (const [base, potion, result] of [
      ['ring', 'health', 'bastion'],
      ['blade', 'haste', 'emberfang'],
      ['boots', 'health', 'windstep'],
    ]) {
      if (carried(side).includes(result)) continue;
      if (!carried(side).includes(base) && failed('buyItem', base)) break;
      if (!g.difficulty) break;
      if (!carried(side).includes(potion) && failed('buyItem', potion)) break;
      if (failed('forgeItem', result)) break;
    }
    for (const key of ['health', 'mana'])
      if (!carried(side).includes(key)) inventory.command(g, h, 'buyItem', key);
  }
  function move(g, h, q, action = 'move') {
    if (h.order === action && h.dest && close(q, h.dest, 1.6)) return;
    order(h, action, null, openSpot(g, q));
  }
  function allyFront(g, lane) {
    const own = g.entities.filter((e) => e.lane === lane && e.team === 1 && e.speed && e.hp > 0);
    return nearest(own, (e) => e.node * 200 + distance(e, g.lanes.paths[lane][e.node]));
  }
  function rival(g, h) {
    const s = g.lanes.ai,
      time = g.time,
      d = g.difficulty,
      side = g.sides[1];
    s.next = time + [1.6, 0.86, 0.59][d];
    if (!h || h.stun > time || h.casting || h.taunt) return;
    const home = starts[1],
      vital = h.hp / h.maxHp,
      bag = carried(side);
    const drink = (key) => {
      const i = bag.indexOf(key);
      if (i >= 0) inventory.command(g, h, 'useItem', i);
    };
    if (vital < 0.52) {
      drink('health');
      if (vital < 0.38) drink('barrier');
    }
    if (h.mana < 48) drink('mana');
    const risk = g.entities.filter((e) => e.hp > 0 && !e.team && e.speed && close(e, home, 16));
    if (vital < [0.22, 0.27, 0.33][d] || s.recover) {
      if (!close(home, h, 7.5) || vital < 0.86) {
        s.recover = true;
        if (!close(home, h, 6.2)) move(g, h, pt(home.x - 4, home.z + 2));
        else {
          if (h.order !== 'hold') order(h, 'hold');
          if (risk.length) {
            h.focus = nearest(risk, (e) => distance(h, e)).id;
            aiMagic(g, h);
          }
        }
        return;
      }
      s.recover = false;
    }
    // React to nearby hostiles and public damage alerts. Do not consult the
    // player's destination or chase a hero under an unopposed tower.
    const enemyTowers = g.entities.filter((e) => !e.team && !e.speed && e.hp > 0);
    const waveNear = (t) =>
      g.entities.some((e) => e.team === 1 && e.lane != null && e.speed && e.hp > 0 && close(t, e, 12));
    const exposed = enemyTowers.find((t) => close(t, h, 11.9) && !waveNear(t));
    if (exposed) {
      const angle = Math.atan2(h.z - exposed.z, h.x - exposed.x);
      move(g, h, pt(exposed.x + 14 * Math.cos(angle), exposed.z + 14 * Math.sin(angle)));
      return;
    }
    const pressure = nearest(
      g.entities.filter((e) => e.kind === 'tower' && e.team === 1 && e.hp > 0 && time - e.hitTime < 6),
      (e) => distance(e, h) + 17 * (e.hp / e.maxHp),
    );
    if (risk.length || time - findKind(g, 1, 'keep')?.hitTime < 5) {
      s.goal = null;
      if (!close(h, home, 14)) {
        move(g, h, home);
        return;
      }
    } else if (pressure && !close(h, pressure, 12) && !close(h, starts[0], 20)) {
      s.goal = null;
      s.lane = pressure.lane;
      move(g, h, pressure);
      return;
    }
    const targets = g.entities.filter((t) => {
      if (!t.team && t.hp > 0 && close(t, h, 11.2)) return !!t.speed || waveNear(t);
      return t.hp > 0 && t.camp != null && close(t, h, 6) && t.focus === h.id;
    });
    const enemy = nearest(targets, (t) => distance(t, h) + (t.kind === 'hero' ? -4 : !t.speed ? 3 : 0));
    if (enemy) {
      if (h.order !== 'attackMove') move(g, h, enemy, 'attackMove');
      h.focus = enemy.id;
      if (!enemy.speed || enemy.kind === 'hero') drink('haste');
      aiMagic(g, h);
      return;
    }
    if (risk.length) {
      move(g, h, risk[0]);
      return;
    }
    if (time > s.shop && !pressure && side.gold >= 180 && carried(side).includes(null)) {
      const shop = nearest(shops, (e) => distance(e, h));
      if (nearShop(h)) {
        buy(g, h);
        s.shop = time + 78;
      } else if (close(shop, h, 27)) {
        move(g, h, shop);
        return;
      } else s.shop = time + 16;
    }
    if (time > s.roam && !s.goal && vital > 0.61 && !pressure && h.level >= 3) {
      const boss = g.objectives.boss;
      const post = nearest(
        g.objectives.sites.filter((p) => p.owner !== 1),
        (p) => distance(h, p),
      );
      if (d && boss.id && h.level >= 6 && close(h, boss, 44)) s.goal = { boss: true, until: time + 27 };
      else if (post && close(post, h, 37))
        s.goal = { post: g.objectives.sites.indexOf(post), until: time + 24 };
      s.roam = time + 52;
    }
    if (s.goal) {
      const site = g.objectives.sites[s.goal.post],
        dragon = get(g, g.objectives.boss.id);
      if (time > s.goal.until || (s.goal.boss ? !dragon : site.owner === 1)) s.goal = null;
      else if (s.goal.boss) {
        if (h.order !== 'attack' || h.target !== dragon.id) order(h, 'attack', dragon.id);
        h.focus = dragon.id;
        aiMagic(g, h);
        return;
      } else {
        if (h.order !== 'secure') order(h, 'secure', null, pt(site.x, site.z));
        h.post = s.goal.post;
        return;
      }
    }
    if (time > s.rotate) {
      // Prefer a lane that has an escort and, when possible, a broken gate.
      const fronts = laneIds.map((i) => allyFront(g, i)).filter(Boolean);
      if (fronts.length) {
        const lead = nearest(
          fronts,
          (u) =>
            distance(h, u) * 0.55 +
            distance(starts[0], u) * 0.45 +
            (s.lane === u.lane ? 19 : 0) +
            (enemyTowers.some((t) => t.lane === u.lane) ? 17 : 0),
        );
        s.lane = lead.lane;
      }
      s.rotate = time + 46;
    }
    const lead = allyFront(g, s.lane);
    if (lead) {
      if (!close(lead, h, 2.4)) move(g, h, lead);
      else if (h.order !== 'hold') order(h, 'hold');
    } else {
      const base = g.entities.find(
        (e) => e.team === 1 && e.kind === 'tower' && e.lane === s.lane && e.hp > 0,
      );
      if (base && !close(h, base, 7)) move(g, h, base);
      else if (h.order !== 'hold') order(h, 'hold');
    }
  }
  function tick(g, dt) {
    const s = g.lanes;
    if (siegeRank(g) && !s.heavy) {
      s.heavy = s.wave + 1;
      message(g, 'Heavy siege! Shells now burst and heroes take longer to return.');
    }
    if (g.time + 1e-7 >= s.next) wave(g);
    const payday = g.time + 1e-7 >= s.pay;
    if (payday) s.pay += 8;
    for (const team of sides) {
      const h = findKind(g, team, 'hero');
      if (payday) {
        reward(g, team, 12);
        if (h) experience(g, h, 9);
      }
      if (!h) continue;
      if (close(h, starts[team], 8) && (h.hitTime == null || g.time - h.hitTime > 3)) {
        h.hp = Math.min(h.maxHp, h.hp + dt * h.maxHp * 0.13);
        h.mana = Math.min(h.maxMana, h.mana + dt * h.maxMana * 0.15);
      }
      h.mana = Math.min(h.maxMana, h.mana + dt * 1.35);
    }
    if (g.time >= s.tick) {
      s.tick = g.time + 0.22;
      for (const u of g.entities) if (u.lane != null && u.speed && u.hp > 0) march(g, u);
    }
    if (g.time >= s.ai.next) rival(g, findKind(g, 1, 'hero'));
  }
  return { init, tick, kill, structureFactor, splash };
}
