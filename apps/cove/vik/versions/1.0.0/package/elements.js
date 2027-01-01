import { waterline } from './hinterland.js';
import { heatAt } from './magma.js';
import { breezeAt } from './weather.js';
import { bells, carvingInView, ring } from './windbells.js';

const { sin, cos, hypot, max, min, abs } = Math;
export const powers = ['fire', 'water', 'ice', 'spark', 'wind', 'axe'];
const radius = { fire: 1.85, water: 3.55, ice: 3.45, spark: 2.5, wind: 3.4, axe: 0.85 };
const within = (a, b, r) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 <= r * r;
const inside = (a, b) => within(a, b, b.r);
const touches = (a, b) => within(a, b, a.r + b.r);
const covers = (q, x, z) => (x - q.x) ** 2 + (z - q.z) ** 2 <= q.r * q.r;
const safeCoordinate = (n) => Number.isFinite(n) && abs(n) < 1e6;
export function canChannel(p) {
  return (
    !p.room &&
    !p.inVault &&
    !p.island &&
    !p.speaker &&
    !p.climbing &&
    !p.ringing &&
    !p.mounted &&
    !p.wild.rider &&
    !p.wild.aim &&
    !p.deck &&
    p.combat.action !== 'down' &&
    p.combat.action !== 'hurt' &&
    (p.boat.mode === 'rowing' || (p.boat.mode === 'tied' && p.rideState === 'foot' && p.grounded))
  );
}
export function rememberElements(p) {
  const f = p.elements;
  return {
    rung: f.rung.slice(),
    ice: f.patches
      .filter((q) => q.kind === 'ice' && q.water)
      .map((q) => [q.x, q.z, Math.max(2, q.life - q.age)]),
  };
}
export function fireLift(p) {
  if (!p.elements) return null;
  for (const q of p.elements.patches) {
    if (q.lift && p.y < q.lift.top + 3 && within(p, q, q.lift.r)) return q.lift;
  }
  return null;
}
export function createElements(p, terrain, objects) {
  let f;
  const depth = (x, z) => waterline(x, z) - terrain(x, z);
  function surface(x, z) {
    let y = terrain(x, z);
    if (p.logs?.length) y = max(y, objects.timber.surface(p, x, z));
    if (f?.frost)
      for (const q of f.patches)
        if (q.kind === 'ice' && q.water && covers(q, x, z) && abs(q.y - waterline(x, z)) < 0.3)
          y = max(y, q.y);
    return y;
  }
  function place(x, z) {
    const ground = terrain(x, z),
      sea = waterline(x, z);
    return { x, z, y: max(ground, sea) + 0.045, water: sea - ground > 0.04 };
  }
  function reset(data) {
    f = p.elements = {
      chopTime: -5,
      mode: null,
      target: null,
      patches: [],
      bursts: [],
      frost: false,
      wait: 0,
      boost: 0,
      rung: [
        ...new Set(Array.isArray(data?.rung) ? data.rung.filter((i) => Number.isInteger(i) && bells[i]) : []),
      ],
      lastBell: -1,
      bellTime: -10,
    };
    if (Array.isArray(data?.ice))
      for (const point of data.ice.slice(-26)) {
        if (!Array.isArray(point)) continue;
        const [x, z, time] = point;
        if (!safeCoordinate(x) || !safeCoordinate(z) || !Number.isFinite(time) || depth(x, z) <= 0.04)
          continue;
        patch('ice', place(x, z), radius.ice, min(48, max(3, time)));
      }
  }
  // Preserve the plate supporting the traveler. When the pool fills, replace
  // an older distant patch rather than dropping the traveler through the ice.
  function protectedIce(q) {
    return q.kind === 'ice' && q.water && !p.onLake && !p.inVault && within(p, q, q.r + 0.4) && p.y < q.y + 6;
  }
  function erase(q) {
    const i = f.patches.indexOf(q);
    if (i >= 0) f.patches.splice(i, 1);
  }
  function patch(kind, a, r, life) {
    const at = place(a.x, a.z);
    const same = f.patches.find((q) => q.kind === kind && within(q, at, kind === 'ice' ? 0.45 : 1.1));
    if (same) {
      same.life = life;
      same.age = 0;
      return same;
    }
    if (f.patches.length >= 26) {
      const i = f.patches.findIndex((q) => !protectedIce(q));
      if (i < 0) return;
      f.patches.splice(i, 1);
    }
    const q = { ...at, kind, r, age: 0, life, dx: a.dx ?? 0.67, dz: a.dz ?? -0.74 };
    if (kind === 'fire' || kind === 'steam') {
      q.lift = {
        x: q.x,
        z: q.z,
        base: q.y,
        top: q.y + (kind === 'steam' ? 26 : 40) + f.rung.length * 2,
        r: kind === 'steam' ? 4.6 : 5.5,
        summoned: true,
      };
    }
    if (kind === 'ice') {
      f.frost = true;
      q.y += 0.08;
    }
    f.patches.push(q);
    return q;
  }
  function touching(a, kind) {
    return f.patches.find((q) => q.kind === kind && inside(a, q));
  }
  function target(kind, yaw, pitch, fromWeapon = false) {
    const dx = sin(yaw),
      dz = -cos(yaw);
    // Keep the reticle and cast in range of the visible carving. Preserve
    // the heading so the player can still pick dry ground beside the bell.
    const nearBell = !fromWeapon && kind !== 'axe' && carvingInView(p, yaw) >= 0;
    const reach = nearBell ? 3.2 : 8;
    let d = kind === 'axe' ? 1.65 : max(1.7, min(reach, 5.12 - 5.8 * pitch));
    // When the first disc would start beyond the shore, keep its rim
    // underfoot. On an existing plate the traveler can aim farther ahead.
    if (kind === 'ice' && depth(p.x, p.z) > -0.5 && !touching(p, 'ice')) d = min(3.2, d);
    let x = p.x + dx * d,
      z = p.z + dz * d;
    if (kind === 'axe') {
      const t = objects.timber.near(p);
      if (t) {
        x = t.x;
        z = t.z;
      }
    }
    const a = { ...place(x, z), kind, r: radius[kind], dx, dz };
    if (kind === 'ice' && !a.water) {
      // At a shallow shore snap to the first water in front of the traveler.
      for (let i = 0.5; i <= 2.5 && d + i <= min(reach, 5.7); i += 0.5)
        if (depth(x + dx * i, z + dz * i) > 0.04) {
          Object.assign(a, place(x + dx * i, z + dz * i));
          break;
        }
    }
    return a;
  }
  function steam(a) {
    patch('steam', a, 2.25, 6);
    ring(p, a, 'steam');
  }
  function drenched(){
    return p.climate?.wet>.04 || p.climate?.rain>.005;
  }
  function burn(a, spread = 0) {
    if(p.climate?.damp)return;
    if (a.water || touching(a, 'wet')) {
      steam(a);
      return;
    }
    if (touching(a, 'char') || (!objects.clear(a.x, a.z, 0.1) && !bells.some((b) => within(b, a, 1)))) return;
    const q = patch('fire', a, 1.85, 10 - spread);
    if (q && q.spread == null) q.spread = spread;
  }
  function scorch(q) {
    erase(q);
    patch('char', q, q.r, 13);
  }
  function blow(q, dx, dz) {
    q.dx = dx;
    q.dz = dz;
    const a = { ...place(q.x + dx * 2.9, q.z + dz * 2.9), dx, dz };
    if (!touching(a, 'fire') && !touching(a, 'ice') && abs(q.y - a.y) < 2.1) burn(a, min(3, q.spread + 1));
    if (touching(a, 'fire')) {
      ring(p, q, 'carry', 5);
      ring(p, a, 'carry');
    }
  }
  function electrify(a) {
    // Flood-fill overlapping wet patches. Dry gaps and ice interrupt the chain.
    const pool = [],
      queue = [a];
    for (const point of queue)
      for (const q of f.patches) {
        if (
          q.kind !== 'wet' ||
          pool.includes(q) ||
          !(point === a ? inside(point, q) : touches(point, q)) ||
          touching(q, 'ice')
        )
          continue;
        pool.push(q);
        queue.push(q);
        a.points.push({ x: q.x, y: q.y + 0.22, z: q.z });
      }
    a.charged = !touching(a,'ice') && !!(pool.length || a.water || drenched());
    if (a.charged) {
      for (const q of queue) ring(p, q, 'charge', q.r + 0.48);
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const radius=drenched()?5.1:3.26;
        const x = a.x + cos(angle) * radius,
          z = a.z + sin(angle) * radius;
        a.points.push({ x, y: max(terrain(x, z), waterline(x, z)) + 0.19, z });
      }
    } else if (!touching(a, 'ice')) burn(a);
    return pool;
  }
  function affect(a, pool, combat) {
    if (!p.combat.active || p.combat.field) return;
    for (const e of p.combat.enemies) {
      if (!e.hp || e.state === 'sleep' || e.state === 'return' || abs(e.y - a.y) > 4) continue;
      const wet = drenched() || !!touching(e, 'wet') || (a.kind === 'ice' && !!touching(e, 'ice')?.frozenWet);
      const conducts =
        a.charged &&
        ((drenched()&&within(e,a,5.6)&&!touching(e,'ice')) || pool.some((q) => inside(e, q)) || (a.water && within(e, a, 7) && depth(e.x, e.z) > -0.2));
      if (!conducts && !within(e, a, a.r + 0.4)) continue;
      if (a.kind === 'spark') a.points.push({ x: e.x, y: e.y + 1.18, z: e.z });
      combat.element(e, a.kind, conducts || wet, a.dx, a.dz);
    }
  }
  function react(a, combat) {
    const kind = a.kind;
    const nearby = f.patches.filter((q) => within(q, a, a.r + q.r * 0.55) && abs(a.y - q.y) < 4);
    let pool = [];
    if (kind === 'water') {
      for (const q of nearby)
        if (q.kind === 'fire') {
          scorch(q);
          steam(q);
        }
      if (heatAt(a.x, a.z, a.y)) steam(a);
      if(p.climate?.snow>.25 && !heatAt(a.x,a.z,a.y)){
        const frozen=patch('ice',a,a.r,29);
        if(frozen)frozen.frozenWet=true;
        ring(p,a,'frost');
      }else patch('wet', a, a.r, 22);
    } else if (kind === 'fire') {
      let boiled = a.water;
      for (const q of nearby) {
        if (q.kind === 'ice') {
          if (protectedIce(q)) {
            q.age = q.life - 2;
            boiled = true;
            continue;
          }
          erase(q);
          patch('wet', q, 3.55, 18);
          ring(p, q, 'thaw');
          boiled = true;
        } else if (q.kind === 'wet') {
          erase(q);
          boiled = true;
        }
      }
      if (boiled) steam(a);
      else if(p.climate?.damp){
        a.quenched=true;
        a.life=.58;
        if(!p.combat.active && p.time-(f.dampHint??-10)>4){
          f.dampHint=p.time;
          p.notice=p.climate.snow>.05?'Snow smothers the flame.':p.climate.rain>.005?'Rain puts out the flame.':'The grass is still wet.';
        }
      } else burn(a);
    } else if (kind === 'ice') {
      let froze = false;
      for (const q of nearby) {
        if (q.kind === 'fire') {
          scorch(q);
          steam(q);
        }
        if (q.kind === 'wet') {
          erase(q);
          const plate = patch('ice', q, 3.45, 28 + f.rung.length);
          if (plate) plate.frozenWet = true;
          ring(p, q, 'frost');
          froze = true;
        }
      }
      if(a.water||!froze){
        const sheet=patch('ice',a,a.water||drenched()?3.45:2.35,a.water?34+f.rung.length:drenched()?28:12);
        if(sheet && drenched())sheet.frozenWet=true;
      }
      if (a.water||drenched()) ring(p, a, 'frost');
    } else if (kind === 'wind') {
      if (p.boat.mode === 'rowing') f.boost = 3.4;
      for (const q of nearby) if (q.kind === 'fire') blow(q, a.dx, a.dz);
    } else if (kind === 'spark') pool = electrify(a);
    // Weapon hits already resolve their own arc and damage. Leave the
    // terrain response in place without hitting the same guard twice.
    if (combat && !a.quenched) affect(a, pool, combat);
  }
  function cast(kind, yaw, pitch, combat, fromWeapon = false) {
    if (
      !powers.includes(kind) ||
      !canChannel(p) ||
      (!fromWeapon && (f.wait > 0 || p.combat.action !== 'idle'))
    )
      return false;
    const a = target(kind, yaw, pitch, fromWeapon);
    if (p.onLake && kind !== 'wind') return false;
    if (kind === 'axe') {
      if (!objects.timber.chop(p, terrain)) return false;
      if (!fromWeapon) f.chopTime = p.time;
      p.combat.events.push({ kind: 'chop', x: a.x, y: a.y, z: a.z });
    } else {
      const palm = { x: p.x + cos(yaw) * 0.38, y: p.y + 1.16, z: p.z + sin(yaw) * 0.38 };
      Object.assign(a, {
        points: [palm, { x: a.x, y: a.y + 0.19, z: a.z }],
        life: kind === 'spark' ? 0.5 : kind === 'wind' ? 1.5 : 0.87,
        age: 0,
      });
      react(a, fromWeapon ? null : combat);
      if (f.bursts.length === 8) f.bursts.shift();
      f.bursts.push(a);
      p.combat.events.push({ kind: a.quenched?'hiss':'cast-' + kind, x: a.x, y: a.y, z: a.z });
    }
    if (!fromWeapon) {
      f.wait = kind === 'axe' ? 0.78 : kind === 'spark' ? 1.42 : 0.66;
      if (!p.onLake && !p.combat.active) {
        p.yaw = Math.atan2(a.x - p.x, p.z - a.z);
        p.runePulse = kind === 'axe' ? null : { x: a.x, z: a.z, time: p.time, focus: false, turn: true };
      }
    }
    return true;
  }
  function aim(yaw, pitch) {
    f.target = f.mode && canChannel(p) ? target(f.mode, yaw, pitch) : null;
  }
  function step(dt, combat) {
    f.wait = max(0, f.wait - dt);
    f.boost = max(0, f.boost - dt);
    if (!f.patches.length && !f.bursts.length) {
      f.frost = false;
      return;
    }
    for (let i = f.bursts.length - 1; i >= 0; i--) {
      const a = f.bursts[i];
      a.age += dt;
      if (a.age >= a.life) f.bursts.splice(i, 1);
    }
    for (let i = f.patches.length - 1; i >= 0; i--) {
      const q = f.patches[i];
      // Rain quenches burning grass and its updraft on the same tick.
      if(q.kind==='fire'&&p.climate?.damp){
        scorch(q);
        p.combat.events.push({kind:'hiss',x:q.x,y:q.y,z:q.z});
        continue;
      }
      q.age += dt * (q.kind==='ice'?1-.54*(p.climate?.snow??0):1);
      if (q.age >= q.life) {
        if (protectedIce(q)) {
          q.age = q.life - 1;
          continue;
        }
        if (q.kind === 'fire') scorch(q);
        else erase(q);
        continue;
      }
      if (q.kind === 'fire') {
        if (!q.drifted && q.spread < 2 && q.age > (p.climate?.wind>.55?1.2:2.5) && breezeAt(p.time,p.climate).gust > 0.35) {
          q.drifted = true;
          blow(q, 0.67, -0.74);
        }
        if (p.combat.active && !p.combat.field && q.age >= (q.nextHit ?? 1.4)) {
          q.nextHit = q.age + 1.65;
          for (const e of p.combat.enemies)
            if (e.hp && inside(e, q) && abs(e.y - q.y) < 3) combat.element(e, 'fire', false, 0, 0);
        }
      }
    }
    f.frost = f.patches.some((q) => q.kind === 'ice');
  }
  return {
    surface,
    reset,
    step,
    aim,
    cast,
    rest(elapsed){
      // Keep the plate under a resting traveler, even on an overnight skip.
      f.patches=f.patches.filter(q=>{
        if(q.kind==='fire'&&p.climate.damp)return false;
        q.age+=elapsed;
        if(q.age<q.life)return true;
        if(!protectedIce(q))return false;
        q.age=q.life-2;return true;
      });
      f.frost=f.patches.some(q=>q.kind==='ice');
      f.bursts.length=0;
      f.wait=f.boost=0;
      f.bellTime=-10;
    },
    icy: () => f.frost && !p.island && !p.inVault && !p.mounted && touching(p, 'ice'),
  };
}
