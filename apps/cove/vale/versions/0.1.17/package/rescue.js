// The bookkeeper uses ordinary travel orders. Roots, slows and body blocks
// can all delay him. The ledger stays recoverable if he reaches the bridge.
export function createRescue({ spawn, order, openSpot, get, distance, fx, task }) {
  function begin(g) {
    const s = g.story;
    const pursuit = s.choices.proof;
    const p = openSpot(g, pursuit ? { x: 33, z: 36.8 } : { x: 15.5, z: 34.5 });
    const role = pursuit ? 'courier' : 'stockade';
    task(g, role, p);
    const target = spawn(g, pursuit ? 'worker' : 'house', 1, p);
    target.storyRole = role;
    target.maxHp = target.hp = (pursuit ? [130, 180, 210] : [175, 235, 305])[g.difficulty];
    const event = (s.rescue = {
      kind: role,
      target: target.id,
      exit: pursuit ? { x: 40, z: 37 } : { x: 13, z: 28 },
      origin: { x: p.x, z: p.z },
      reinforced: false,
      guards: [],
      freed: [],
      done: false,
    });
    s.enemies = [target.id];
    if (pursuit) {
      target.speed = [1.075, 1.55, 1.85][g.difficulty];
      order(target, 'move', null, event.exit);
      return;
    }
    // Hold the door and leave a direct line of attack on it. Focusing the
    // door instead of trading blows allows a quick rescue under fire.
    for (const [kind, dz] of [
      ['archer', -2.4],
      ['guard', 2.15],
    ]) {
      const jailer = sentry(g, kind, { x: p.x + 1.8, z: p.z + dz });
      jailer.storyRole = 'jailer';
    }
  }

  function sentry(g, kind, p) {
    const u = spawn(g, kind, 1, openSpot(g, p));
    u.hp = u.maxHp = Math.round(u.maxHp * [0.65, 0.84, 1][g.difficulty]);
    u.damage = Math.round(u.damage * [0.8, 1, 1.1][g.difficulty]);
    g.story.rescue.guards.push(u.id);
    order(u, 'hold');
    fx(g, 'ring', u, '#ff8041', 1.1, 0.7);
    return u;
  }

  function freePorters(g, h, event) {
    for (const id of event.guards) {
      const u = get(g, id);
      if (!u) continue;
      order(u, 'move', null, event.exit);
      u.expiresAt = g.time + 2.2;
    }
    for (const dz of [-1, 1]) {
      const p = { x: event.origin.x, z: event.origin.z + dz };
      const u = spawn(g, 'worker', 0, openSpot(g, p));
      u.storyRole = 'porter';
      // Negative slots follow the party AI but do not use the permanent
      // companion roster, so the workers stay behind at the end of Act I.
      u.companion = true;
      u.slot = -1 - event.freed.length;
      u.hp = u.maxHp = 165;
      u.damage = 12;
      u.speed = 4.5;
      order(u, 'follow', h.id);
      event.freed.push(u.id);
      fx(g, 'heal', u, '#84edb7', 1.8, 0.9);
    }
  }

  function tick(g, h) {
    const s = g.story,
      event = s.rescue;
    if (!event || event.done || !h) return false;
    const target = get(g, event.target);
    if (event.kind === 'courier' && target && !event.reinforced && distance(target, event.exit) < 1) {
      event.reinforced = true;
      task(g, 'escortGuard', event.exit);
      order(target, 'hold');
      sentry(g, 'guard', { x: 40.4, z: 35.6 });
      sentry(g, 'archer', { x: 41.4, z: 38.6 });
      s.enemies = [target.id, ...event.guards];
    }
    const focus = get(g, s.enemies[0]);
    if (focus) {
      s.waypoint.x = focus.x;
      s.waypoint.z = focus.z;
      return false;
    }
    s.enemies = s.enemies.filter((id) => get(g, id));
    if (s.enemies.length) {
      const next = get(g, s.enemies[0]);
      s.waypoint = { x: next.x, z: next.z };
      return false;
    }
    if (event.kind === 'stockade') freePorters(g, h, event);
    event.done = true;
    return true;
  }

  return { begin, tick };
}
