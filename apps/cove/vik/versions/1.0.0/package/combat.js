import { dens, formation, resetBeast, huntPattern, inDanger } from './hunts.js';
import { weapons } from './wardrobe.js';
import { equippedBlade, moves } from './arts.js';
import { keepers, keeperPattern, dangerAt } from './keeper-patterns.js';
import { kiln } from './magma.js';
import { recoverWild, wildlife, calm, wound, range } from './wildlife.js';
import { bolts, launch, fixture, fixtures, canDraw, prepareFixtures } from './arsenal.js';
import { clamp } from './valley.js';
import {shrines,solved} from './trials.js';
import { chests } from './treasures.js';

const { hypot, sin, cos, atan2, min, max, abs, PI } = Math;
const angle = (a) => atan2(sin(a), cos(a));
const orrery = { x: 391, z: -2094 };
const caches = [...chests.filter((o) => o.guard), kiln, ...dens,...shrines];
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z);
const facing = (a, b) => atan2(b.x - a.x, a.z - b.z);
const swings = [0.45, 0.48, 0.64];
export const dodgeDelay = 0.88;
export const dodgeCooldown = (p) => dodgeDelay * (p.equipped?.includes('clasp') ? 0.65 : 1);
export const strikeRadius = (e) => (e.frost ? 3.25 : e.alpha ? 2.35 : e.reach??2);
export const frostRadius = 4.6;
const bodyRadius = (e) => (e.frost ? 1 : e.alpha ? 0.78 : 0.62);
const gapTo = (e) => (e.frost ? 2.4 : e.alpha ? 1.56 : 1.2);
const watch = { x: 0, z: -34 };
const hall = { x: 0, z: -68 };

function guardian(center, x, z, yaw, alpha = false) {
  const maxHp = alpha ? 10 : center.guard === 1 ? 4 : 5;
  return { homeX: center.x + x, homeZ: center.z + z, rest: yaw, alpha, maxHp };
}

export function createCombat(p, height, objects) {
  prepareFixtures(height);
  const court = [
    guardian(orrery, -3.45, 10, 2.65),
    guardian(orrery, 4, 5, -2.58),
    guardian(orrery, 0, -5.7, PI, true),
  ];
  let enemies = court;
  const c = (p.combat = { enemies, events: [], maxHp: 5 });
  let attackTime, dodgeTime, comboTime, invincible, turn, interval, second, elapsed;

  // Keep the two sentry slots and the antlered slot in the same order for
  // the renderer. A chest never borrows the orrery's final guardian.
  function flank(chest, side) {
    const start = chest.yaw + (chest.guard === 1 ? 0 : side * 1.1);
    const radius = chest.guard === 1 ? 3.1 : 2.7;
    for (let i = 0; i < 16; i++) {
      const a = start + side * (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (PI / 8);
      const e = guardian(chest, sin(a) * radius, cos(a) * radius, PI - chest.yaw - side * 0.26);
      if (objects.clear(e.homeX, e.homeZ, 0.85) || i === 15) return e;
    }
  }
  function nearbyCache() {
    let nearest=null, range=Infinity;
    for(const chest of caches){
      const dx=Math.abs(chest.x-p.x),dz=Math.abs(chest.z-p.z);
      if(dx>=84||dz>=84||(chest.mode&&!solved(p,chest)))continue;
      if(dx*dx+dz*dz<range){nearest=chest;range=dx*dx+dz*dz}
    }
    return nearest;
  }
  function placeGuards(chest, save) {
    c.cache = chest;
    enemies = c.enemies =
      chest?.boss ? formation(chest,guardian) : chest === kiln
        ? [
            guardian(kiln, -5, 1, 2.91),
            guardian(kiln, 1.5, 5, -1.92),
            guardian(kiln, 3.9, -5.2, -2.5, true),
          ]
        : chest
          ? [flank(chest, -1), flank(chest, 1), guardian(chest, 0, 0, 0, true)]
          : court;
    const cleared = chest
      ? (Array.isArray(save?.defeated) && save.defeated.includes(chest.id)) ||
        (Array.isArray(save?.treasures) && save.treasures.includes(chest.id))
      : c.cleared;
    for (const [i, e] of enemies.entries()) {
      e.cinder = chest === kiln;
      e.reach=chest?.mode?[2.38,1.78,2.14,1.69,1.96,1.82,2.56,2.16,1.76,2.24][chest.region]:2;
      e.absent = !!chest && i >= chest.guard;
      restore(e, cleared);
    }
  }

  function placeVault() {
    c.cache = null;
    c.vault = p.vault.guards ? 'boss' : 'guards';
    const keeper = Object.hasOwn(keepers, p.vaultId) ? p.vaultId : null;
    const formation = {
      falls: [
        [-4.8, 1, 2.45],
        [4.8, 1, -2.45],
      ],
      lake: [
        [-1.7, 1, 2.86],
        [1.7, -4, -2.96],
      ],
      wood: [
        [-1, 2.4, 2.9],
        [5.9, -0.2, -2.48],
      ],
    }[keeper] || [
      [-3.75, 1, 2.67],
      [3.35, -2.4, -2.84],
    ];
    enemies = c.enemies = [
      ...formation.map((args) => guardian(watch, ...args)),
      { ...guardian(hall, 0, 0, PI, true), frost: true, keeper, maxHp: keepers[keeper]?.health ?? 20 },
    ];
    for (const e of enemies) restore(e, e.frost ? p.vault.boss : p.vault.guards);
  }

  function state(e, name, seconds = 1) {
    if (e.beast && name === 'stagger') e.pattern = null;
    e.state = name;
    e.duration = seconds;
    e.progress = 0;
    e.speed = 0;
  }
  function restore(e, cleared) {
    cleared ||= e.absent;
    e.frozen = 0;
    e.id = 'guardian';
    e.eye = e.frost ? 2 : 1;
    e.radius = e.frost ? 1.75 : e.alpha ? 1.3 : 0.95;
    e.role = enemies === court ? ['warden', 'slinger', 'chief'][enemies.indexOf(e)] : 'sentry';
    if (c.vault && !e.frost) {
      if (p.vaultId === 'falls') e.role = 'sprinter';
      if (p.vaultId === 'lake' && e === enemies[0]) e.role = 'warden';
      if (p.vaultId === 'wood' && e === enemies[1]) e.role = 'slinger';
    }
    if (e.beast) resetBeast(e, c.cache);
    if(c.cache?.mode)e.role=c.cache.foes[enemies.indexOf(e)]||'sentry';
    e.guardWait = 0;
    e.x = e.aimX = e.homeX;
    e.z = e.aimZ = e.homeZ;
    e.y = height(e.x, e.z);
    e.yaw = e.rest;
    e.cast = 0;
    e.spell = 0;
    e.guarding = false;
    e.search = 0;
    e.hp = cleared ? 0 : e.maxHp;
    e.flash = e.alert = 0;
    if (e.frost) {
      e.phase = 1;
      e.frostNext = !!e.keeper;
      e.pattern = null;
    }
    state(e, cleared ? 'dead' : 'sleep');
  }
  function action(name, duration = 1) {
    c.art = null;
    c.action = name;
    c.duration = duration;
    c.progress = 0;
  }
  function reset(save) {
    recoverWild(p, save);
    c.recast = { briar: 0, rime: 0, cinder: 0 };
    c.ripple = null;
    c.cleared = save?.orreryAwake === true;
    c.active = c.replay = c.atAltar = c.ridingNear = false;
    c.draw = c.flash = c.dodgeWait = c.hitStop = c.celebration = 0;
    c.focus = null;
    c.hp = c.maxHp;
    c.combo = -1;
    c.events.length = 0;
    attackTime = dodgeTime = comboTime = invincible = interval = second = elapsed = turn = 0;
    action('idle');
    c.vault = null;
    c.shield = c.acorn = false;
    c.shieldFlash = 0;
    if (p.inVault) placeVault();
    else placeGuards(nearbyCache(), save);
  }
  function emit(kind, o, alpha = false) {
    c.events.push({
      kind,
      x: o.x,
      y: o.y,
      z: o.z,
      yaw: o.yaw,
      alpha,
      cache: c.cache?.id,
      vault: c.vault,
      frost: !!o.frost,
      pattern: kind === 'warn' || kind === 'slam' ? o.pattern : undefined,
      burst: kind === 'warn' ? o.state === 'cast' : !!o.burst,
    });
  }
  function wake(e) {
    state(e, 'wake', e.alpha ? 1.45 : 1.16);
    emit('wake', e, e.alpha);
  }
  function start(replay = false) {
    if (c.active) return;
    c.active = true;
    c.atAltar = false;
    c.replay = replay;
    c.springWait=12;
    c.shield = !!p.equipped?.includes('torc');
    c.acorn = !!p.equipped?.includes('acorn');
    c.shieldFlash = 0;
    if (!p.heat?.recovery) c.hp = c.maxHp;
    c.dodgeWait = c.flash = 0;
    c.combo = -1;
    attackTime = dodgeTime = invincible = comboTime = elapsed = 0;
    action('idle');
    if (c.vault && p.vault.guards) {
      c.vault = 'boss';
      c.focus = enemies[2];
      wake(c.focus);
      interval = 1.45;
      return;
    }
    for (const e of enemies) if (replay || e.state === 'return') restore(e, false);
    const lead = !enemies[1].hp || distance(p, enemies[0]) < distance(p, enemies[1]) ? 0 : 1;
    second = 1 - lead;
    wake(enemies[lead]);
    c.focus = enemies[lead];
    interval = c.vault && p.vaultId === 'lake' ? 2.55 : 1.35;
  }
  function retreat() {
    c.active = c.replay = false;
    c.focus = null;
    c.shield = c.acorn = false;
    c.shieldFlash = 0;
    action('idle');
    c.hp = c.maxHp;
    attackTime = dodgeTime = 0;
    if (c.vault) {
      p.wild.bolts.length = 0;
      for (const e of enemies) restore(e, e.frost ? p.vault.boss : p.vault.guards);
      return;
    }
    for (const e of enemies) {
      const cleared = c.cache ? p.defeated.includes(c.cache.id) : c.cleared;
      e.pattern = null;
      if (cleared || !e.hp || e.state === 'sleep') restore(e, cleared);
      else state(e, 'return', 4);
    }
  }
  function finish() {
    c.active = c.replay = false;
    c.focus = null;
    c.shield = c.acorn = false;
    p.wild.bolts.length = 0;
    if (!c.cache && !c.vault) for (const a of enemies) if (a.hp) restore(a, true);
    attackTime = dodgeTime = 0;
    if (c.vault) {
      p.vault[c.vault] = true;
      if (c.vault === 'guards') p.guardGateTime = p.time;
      else p.stagTime = p.time;
      emit('victory', c.vault === 'boss' ? enemies[2] : { x: 0, y: 0, z: -45, yaw: 0 });
      return;
    }
    if (c.cache === kiln && !p.treasures.includes('ember')) {
      p.treasures.push('ember');
      if (!p.equipped.includes('ember')) p.equipped.push('ember');
    }
    if (c.cache) {
      if (!p.defeated.includes(c.cache.id)) p.defeated.push(c.cache.id);
      if (c.cache.boss) c.celebration = 3;
    } else c.cleared = true;
    if (!c.cache) c.celebration = 4;
    const { x, z } = c.cache || orrery;
    emit('victory', { x, y: height(x, z), z, yaw: 0 });
  }

  // The courtyard pillars block both charge lines and sword reach.
  function clearLine(a, b, r = 0.08) {
    const n = Math.ceil(distance(a, b) / 0.42);
    for (let i = 1; i < n; i++) {
      if (!objects.clear(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, r)) return false;
    }
    return true;
  }
  function move(e, yaw, step, dt) {
    const x = e.x,
      z = e.z;
    e.x += sin(yaw) * step;
    e.z -= cos(yaw) * step;
    objects.resolve(e, e.y, bodyRadius(e));
    e.speed = hypot(e.x - x, e.z - z) / dt;
  }
  function walkTo(e, dest, pace, dt) {
    // Keep the same shoulder against a pillar while rounding it.
    const side = e.homeX < (c.vault ? 0 : (c.cache || orrery).x) ? -1 : 1;
    let dir = facing(e, dest);
    if (c.cache && dest === p && distance(c.cache, e) < 3.7 && !clearLine(e, p, 0.49)) {
      // A traveler can stand flush against the opposite side of the chest.
      // Circle the latch instead of pushing straight into its collision box.
      const a = facing(c.cache, e) + 0.78 * side;
      dir = facing(e, { x: c.cache.x + sin(a) * 2.4, z: c.cache.z - cos(a) * 2.4 });
    }
    let path = dir;
    for (const a of [0, 0.53, -0.53, 1.06, -1.06, 1.53, -1.53]) {
      const test = dir + a * side;
      if (objects.clear(e.x + sin(test) * 0.78, e.z - cos(test) * 0.78, bodyRadius(e) + 0.03)) {
        path = test;
        break;
      }
    }
    e.yaw += clamp(angle(path - e.yaw), -6 * dt, 6 * dt);
    move(e, path, min(distance(e, dest), dt * pace), dt);
  }
  function living(e) {
    return e.hp > 0 && !['sleep', 'return'].includes(e.state);
  }
  function target() {
    let best = null,
      score = Infinity;
    for (const e of enemies) {
      if (!living(e)) continue;
      const d = distance(e, p);
      const cost = d + (d < 5 && !clearLine(p, e) ? 5 : 0) + (e === c.focus ? -0.57 : 0);
      if (cost < score) {
        best = e;
        score = cost;
      }
    }
    return best;
  }
  function impact(e, amount, shot = false) {
    if (!e.hp || e.state === 'fall') return;
    if (
      c.field ||
      (c.vault && (!p.vault.solved || (e.frost && !p.vault.guards) || p.z > (e.frost ? -51 : -24)))
    )
      return;
    if (c.cache?.boss && !c.active && shot && distance(p, c.cache) > 23) return;
    if (!c.active && shot) start();
    if (e.state === 'sleep') {
      if (e.alpha && enemies.slice(0, 2).some((a) => a.hp)) return;
      wake(e);
    }
    if (e.guarding && abs(angle(facing(e, p) - e.yaw)) < 1.17 && c.arm !== 'axe' && c.combo !== 2) {
      emit('tick', e);
      e.guarding = false;
      e.guardWait = 1.3;
      return;
    }
    e.hp = max(0, e.hp - amount);
    e.flash = 1;
    emit('hit', e, e.alpha);
    if (!e.hp) {
      e.pattern = null;
      state(e, 'fall', 1);
      if (p.equipped.includes('ember')) c.hp = min(c.maxHp, c.hp + 1);
      emit('death', e, e.alpha);
      if (
        e.alpha ||
        (c.cache && enemies.every((foe) => !foe.hp)) ||
        (c.vault === 'guards' && !enemies[0].hp && !enemies[1].hp)
      )
        finish();
    } else if (e.beast && e.alpha) {
      // A buffered player combo must not cancel the telegraphed footprint.
      if (e.phase === 1 && e.hp <= e.maxHp / 2) {
        e.phase = 2;
        e.special = true;
        emit('surge', e, true);
      }
    } else if (e.frost && e.phase === 1 && e.hp <= e.maxHp / 2) {
      e.phase = 2;
      // A phase change must never move an already marked strike.
      if (!e.pattern) cast(e);
    } else if (
      !e.frost &&
      !e.pattern &&
      (c.combo === 2 || c.arm === 'axe' || e.cast > 0) &&
      e.state !== 'pounce' &&
      !(e.alpha && e.state === 'windup')
    ) {
      e.cast = 0;
      state(e, 'stagger', e.alpha ? 0.32 : p.equipped.includes('icefang')?.82:.55);
    }
  }
  function hit(beat = 0) {
    if(!c.vault && !beat) {
      const field=c.art==='cinder'?'fire':c.art==='rime'?'ice':c.arm==='axe'?'axe':null;
      if(field)objects.channel?.(field,p.yaw);
    }
    const art = moves[c.art],
      blade = equippedBlade(p);
    const w = p.wild;
    let landed = false;
    const radius =
      art?.radius ??
      (c.arm === 'spear'
        ? 4.8
        : c.arm === 'axe'
          ? 3.3
          : blade === 'rime'
            ? 3.85
            : c.combo === 2
              ? 3.55
              : 3.14);
    const arc =
      art?.arc ??
      (c.arm === 'spear'
        ? 0.62
        : blade === 'rime'
          ? 1.04
          : blade === 'cinder'
            ? 1.83
            : c.combo === 2
              ? 1.99
              : 1.31);
    const power = art
      ? art.power + (c.art === 'briar' && beat === 2 ? 1 : 0)
      : c.arm === 'axe'
        ? 3
        : blade === 'rime'
          ? 2
          : c.arm === 'spear' || c.combo === 2
            ? 2
            : 1;
    if (art) {
      c.ripple = { id: c.art, beat, x: p.x, y: p.y, z: p.z, yaw: p.yaw, time: p.time };
      emit(c.art === 'cinder' ? 'hit' : c.art === 'rime' ? 'stone-light' : 'swing', p, true);
    }
    for (const e of enemies) {
      if (!living(e) || (e.state === 'wake' && e.progress < 0.46)) continue;
      if (distance(p, e) > radius || abs(angle(facing(p, e) - p.yaw)) > arc || !clearLine(p, e)) continue;
      landed = true;
      const before = e.hp;
      impact(e, power);
      if (c.art === 'rime' && e.hp > 0 && e.hp < before && !e.alpha && !e.frost && !e.pattern) {
        e.frozen = 2;
        e.speed = 0;
      }
    }
    for (const e of w.animals) {
      if (
        !e.visible ||
        !e.hp ||
        e.retired ||
        !['dragon', 'wolf', 'eagle'].includes(e.id) ||
        abs(e.y - p.y) > 5.1
      )
        continue;
      if (
        distance(p, e) > radius + e.radius * 0.8 ||
        abs(angle(facing(p, e) - p.yaw)) > arc ||
        !clearLine(p, e)
      )
        continue;
      wound(p, e, power * (e.recover ? 2 : 1));
      landed = true;
    }
    if (!art) for (const f of fixtures)
      if (range(p, f) < radius + 0.6 && abs(angle(facing(p, f) - p.yaw)) < arc && clearLine(p, f))
        fixture(p, f, c.arm, finish);
    if (landed) c.hitStop = c.combo === 2 ? 0.065 : 0.039;
  }
  // Each tell has a fixed footprint. The guardian and traveler may move
  // during release, but neither can pull the target out from under a dodge.
  function cast(e) {
    e.aimX = e.x;
    e.aimZ = e.z;
    e.frostNext = false;
    if (e.keeper) {
      e.yaw = facing(e, p);
      e.pattern = keeperPattern(e, p);
      e.spent = false;
    }
    interval = e.pattern?.windup ?? 1.4;
    state(e, 'cast', interval);
    emit('warn', e, true);
  }
  function warnBeast(e) {
    e.pattern = huntPattern(e, p, (x, z, r) => objects.clear(x, z, r));
    e.yaw = e.pattern.yaw;
    e.special = false;
    e.spent = false;
    interval = e.pattern.windup + e.pattern.duration + 0.4;
    state(e, 'cast', e.pattern.windup);
    emit('warn', e, e.alpha);
  }
  function beastAttack(e, dt, done) {
    const mark = e.pattern;
    if (e.state === 'cast') {
      if (done) {
        state(e, mark.rush ? 'pounce' : 'recover', mark.duration);
        emit('slam', { ...e, burst: true }, e.alpha);
      }
      return;
    }
    const t = e.progress,
      prev = max(0, t - dt / e.duration);
    if (mark.rush) {
      const length = mark.lanes[0].length;
      move(e, mark.yaw, max(0, t * length - distance(mark, e)), dt);
    }
    // Pools deal damage once. Each wave of a double ring can land once.
    // A perfect guard can immediately cancel the rest of the pattern.
    if (mark.pulses?.length === 2 && prev < mark.pulses[1] && t >= mark.pulses[1]) e.spent = false;
    if (!e.spent && inDanger(mark, p, prev, t) && (mark.rush || p.y - height(p.x, p.z) < 0.88)) {
      e.spent = true;
      hurt(e, 1);
    }
    if (done && e.pattern) {
      e.pattern = null;
      state(e, 'recover', mark.rush ? 1.27 : 0.82);
    }
  }
  function release(e) {
    const mark = e.pattern;
    emit('slam', { ...e, burst: true }, true);
    if (mark.kind === 'falls') {
      state(e, 'pounce', mark.duration);
    } else {
      state(e, 'recover', mark.duration);
      if (mark.kind === 'wood') {
        // All blooms erupt together. Overlapping petals count as one hit.
        if (dangerAt(mark, p, 0) && p.y < 1.02) hurt(e, 1);
      }
    }
  }
  function advancePattern(e, dt, done) {
    const mark = e.pattern;
    const prev = max(0, e.progress - dt / e.duration);
    if (mark.kind === 'falls') {
      const covered = distance(mark, e);
      move(e, mark.yaw, max(0, e.progress * mark.length - covered), dt);
    }
    if (mark.kind !== 'wood' && !e.spent && dangerAt(mark, p, e.progress, prev)) {
      e.spent = true;
      if (mark.kind === 'falls' || p.y < 0.93) hurt(e, 1);
    }
    if (done && e.pattern) {
      e.pattern = null;
      state(e, 'recover', e.keeper === 'falls' ? 1.23 : e.keeper === 'wood' ? 0.92 : 0.55);
    }
  }
  function slam(e) {
    const burst = e.state === 'cast';
    const impact = { x: e.aimX, y: height(e.aimX, e.aimZ), z: e.aimZ, yaw: e.yaw, frost: e.frost, burst };
    emit('slam', impact, e.alpha);
    if (e.frost && !burst) e.frostNext = !!e.keeper || e.phase === 2;
    state(e, 'recover', e.frost ? (burst ? 1.22 : 0.84) : e.alpha ? 1.02 : 1.32);
    if (
      invincible > 0 ||
      distance(p, impact) > (burst ? frostRadius : strikeRadius(e)) ||
      p.y - impact.y > 1.02 ||
      !clearLine(impact, p)
    )
      return;
    hurt(e, 1);
  }
  function hurt(e, amount, fire = false) {
    if (invincible > 0 || c.action === 'down' || !c.active) return;
    const w = p.wild;
    if (fire && w.scale && !w.shield) {
      w.shield = 1;
      invincible = 1.6;
      emit('tick', p);
      return;
    }
    if (!fire && c.block && abs(angle(facing(p, e) - p.yaw)) < 1.65) {
      emit('tick', p);
      invincible = 0.45;
      if (w.guardTime < (p.equipped.includes("lakeglass")?.48:.3) && e.id === 'guardian') {
        e.cast = 0;
        e.pattern = null;
        state(e, 'stagger', 1.85);
        e.guarding = false;
        w.notice = 'Parry';
      } else if (w.guardTime >= (p.equipped.includes("lakeglass")?.48:.3)) w.cool = 0.72;
      return;
    }
    invincible = 1.07;
    if (c.shield) {
      c.shield = false;
      c.shieldFlash = 1;
      c.hitStop = 0.044;
      emit('block', p);
      return;
    }
    if (c.acorn && amount >= c.hp) {
      c.acorn = false;
      c.hp = 1;
      invincible = 1.65;
      c.hitStop = 0.069;
      emit('sprout', p);
      return;
    }
    c.hp = max(0, c.hp - amount);
    c.flash = 1;
    c.hitStop = 0.062;
    attackTime = comboTime = 0;
    turn = facing(e, p);
    action(c.hp ? 'hurt' : 'down', c.hp ? 0.34 : 1.25);
    emit('hurt', p);
  }

  function stepEnemy(e, dt) {
    e.flash = max(0, e.flash - 5.3 * dt);
    if (e.state === 'sleep' || e.state === 'dead') return;
    if (e.frozen > 0 && living(e)) {
      e.frozen = max(0, e.frozen - dt);
      return;
    }
    e.frozen = 0;
    e.progress = min(1, e.progress + dt / e.duration);
    const done = e.progress >= 1;
    if (e.state === 'fall') {
      if (done) state(e, 'dead');
      return;
    }
    if (e.state === 'return') {
      e.alert = max(0, e.alert - dt);
      const home = { x: e.homeX, z: e.homeZ };
      if (done || distance(e, home) < 0.16) restore(e, false);
      else walkTo(e, home, 5.3, dt);
      return;
    }
    e.alert = min(1, e.alert + dt * 2.4);
    if (e.pattern?.wild) return beastAttack(e, dt, done);
    if (e.pattern) {
      if (e.state === 'cast') {
        if (done) release(e);
      } else advancePattern(e, dt, done);
      return;
    }
    if (e.state === 'stalk') {
      const d = distance(e, p);
      const sight = clearLine(e, p, 0.15);
      e.guardWait = max(0, (e.guardWait || 0) - dt);
      e.spell -= dt;
      e.guarding = e.role === 'warden' && sight && d < 5.5 && e.guardWait <= 0 && interval > 0.48;
      if (e.cast > 0) {
        e.cast -= dt;
        if (e.cast <= 0) {
          const dir = facing(e, e.mark);
          const speed = 13;
          const duration = max(0.2, distance(e, e.mark) / speed);
          p.wild.bolts.push({
            hostile: true,
            kind: 'ember',
            source: e,
            x: e.x,
            z: e.z,
            y: e.y + 1.46,
            vx: sin(dir) * speed,
            vz: -cos(dir) * speed,
            vy: (e.mark.y - e.y - 0.46) / duration + 5 * duration,
            life: 2.2,
          });
          e.spell = 4.9;
          emit('loose', e);
        }
        return;
      }
      if (!sight) {
        if (!e.search) {
          e.track = { x: p.x, z: p.z };
          e.search = 2;
        }
        const noise = p.wild.lastNoise;
        if (noise && p.wild.clock - noise.time < 3 && distance(noise, e) < 22) e.track = noise;
        e.search = max(0, e.search - dt);
        walkTo(e, e.track, 3.15, dt);
        return;
      }
      e.search = 0;
      if (
        e.role === 'slinger' &&
        elapsed > (c.vault ? 1.7 : 3.5) &&
        d > 5.6 &&
        d < 16 &&
        e.spell <= 0 &&
        living(enemies[0])
      ) {
        e.mark = { x: p.x, y: p.y, z: p.z };
        e.yaw = facing(e, p);
        e.cast = 1.14;
        emit('warn', e);
        return;
      }
      const reach = e.alpha || e.role === 'sprinter' ? 6.9 : 5.2;
      if (e.beast && interval <= 0 && (e.special || (e.alpha && d >= reach)) && d < (e.alpha ? 12.8 : 7.6)) {
        warnBeast(e);
      } else if (e.frostNext && d < (keepers[e.keeper]?.reach ?? frostRadius) && interval <= 0) {
        cast(e);
      } else if (interval <= 0 && d < reach && clearLine(e, p, 0.49)) {
        // Fix the landing point before the first warning frame. A dodge
        // always escapes the mark even when it happens early.
        if (e.beast) e.special = e.alpha || e.role === 'charger';
        e.aimX = p.x;
        e.aimZ = p.z;
        e.yaw = facing(e, p);
        e.fromX = e.x;
        e.fromZ = e.z;
        state(e, 'windup', c.cache?.mode ? [1.1,.86,.87,.62,.77,.69,1.22,1.03,.71,.91][c.cache.region] : (e.frost && e.phase === 2) || e.role === 'sprinter' ? 0.72 : 0.94);
        interval = e.alpha ? 1.54 : e.role === 'sprinter' ? 1.7 : 1.95;
        emit('warn', e, e.alpha);
      } else if (e.role === 'slinger' && living(enemies[0]) && elapsed > 3.5 && d > 3.6) {
        const f = facing(enemies[0], p) + PI * 0.6;
        walkTo(e, { x: p.x + sin(f) * 6, z: p.z - cos(f) * 6 }, 3, dt);
      } else if (d > (e.frost ? 2.55 : 2.2) || (c.cache && !clearLine(e, p, 0.49)))
        walkTo(
          e,
          p,
          e.beast && e.alpha
            ? c.cache.pace
            : e.role === 'sprinter' && e.beast
              ? 5.22
              : (keepers[e.keeper]?.pace ?? (e.frost ? 4.8 : e.alpha ? 4.05 : 3.32)),
          dt,
        );
      else {
        e.yaw += angle(facing(e, p) - e.yaw) * min(1, dt * 9);
        e.speed = 0;
      }
    } else if (e.state === 'cast') {
      if (done) slam(e);
    } else if (e.state === 'windup') {
      if (done) state(e, 'pounce', 0.36);
    } else if (e.state === 'pounce') {
      const span = hypot(e.aimX - e.fromX, e.aimZ - e.fromZ);
      const t = 0.5 - 0.5 * cos(PI * e.progress);
      // The forepaws land in the marked circle, the body just behind.
      const length = max(0, span - (e.frost ? 2.4 : e.alpha ? 1.62 : 1.3)) * t;
      const left = length - hypot(e.x - e.fromX, e.z - e.fromZ);
      move(e, e.yaw, max(0, left), dt);
      if (done) slam(e);
    } else if (done) state(e, 'stalk');
  }

  function player(dt, input, yaw) {
    if (c.action !== 'idle') {
      const old = c.progress;
      c.progress = min(1, old + dt / c.duration);
      if (c.action === 'attack') {
        if (c.art) {
          const beats = moves[c.art].hits;
          for (let i = 0; i < beats.length && c.art; i++)
            if (old < beats[i] && c.progress >= beats[i]) hit(i);
        } else if (old < 0.4 && c.progress >= 0.4) hit();
      }
      if (c.progress >= 1) action('idle');
    }
    if ((!c.active && !p.wild.ready) || !p.grounded) return;
    if (dodgeTime > 0 && c.dodgeWait <= 0 && (c.action === 'idle' || c.action === 'attack')) {
      dodgeTime = attackTime = 0;
      c.dodgeWait = dodgeCooldown(p);
      c.dodgeYaw =
        hypot(input.right, input.forward) > 0.16
          ? yaw + atan2(input.right, input.forward)
          : (c.focus ? facing(p, c.focus) : p.yaw) + PI / 2;
      invincible = max(invincible, 0.46);
      action('dodge', 0.43);
      emit('dodge', p);
    } else if (c.block || c.arm === 'bow' || p.wild.aim > 0) {
      p.yaw += angle(yaw - p.yaw) * min(1, dt * 18);
    } else if (c.action === 'idle' && attackTime > 0) {
      attackTime = 0;
      c.combo = comboTime > 0 ? (c.combo + 1) % 3 : 0;
      const span =
        moves[equippedBlade(p)]?.tempo[c.combo] ??
        swings[c.combo] * (c.arm === 'axe' ? 1.48 : c.arm === 'spear' ? 1.15 : 1);
      comboTime = span + 0.66;
      action('attack', span);
      turn = c.focus && (c.vault || distance(c.focus, p) < 7) ? facing(p, c.focus) : yaw;
      emit('swing', p, c.combo === 2);
    }
  }

  // Revive beyond the wake radius. The player can see the chest again
  // without being forced back into a fight or into an obstacle.
  function revive() {
    const center = c.cache || orrery;
    p.x = c.vault ? 0 : center.x;
    p.z = c.vault ? (c.vault === 'boss' ? -52 : -25) : center.z + 28;
    if (c.cache === kiln) {
      // The near lip is above the lava and faces the central court.
      p.x = 1153.6;
      p.z = -2153.8;
    } else if (c.cache) {
      for (let i = 0; i < 24; i++) {
        const a = (i * PI) / 12 - (c.cache.boss ? c.cache.yaw : 0);
        const radius = c.cache.boss ? 21 : 12;
        const x = center.x + radius * sin(a),
          z = center.z + radius * cos(a);
        if ((height(x,z)<.4 && center.id!=="nautilus") || !objects.clear(x, z, 0.8)) continue;
        p.x = x;
        p.z = z;
        break;
      }
    }
    p.y = height(p.x, p.z);
    p.vx = p.vy = p.vz = p.speed = p.yaw = 0;
    p.grounded = true;
    emit('revive', p);
  }
  function tick(dt, input, yaw) {
    for (const id of weapons) if (c.recast[id] > 0) c.recast[id] = max(0, c.recast[id] - dt);
    if (c.art && (!canDraw(p) || (!c.active && !p.wild.ready))) action('idle');
    if (c.ripple && p.time - c.ripple.time > 1.25) c.ripple = null;
    if (!c.vault && !c.active) {
      const chest = nearbyCache();
      if (chest !== c.cache) placeGuards(chest, p);
    }
    const center = c.cache || orrery;
    const w = p.wild;
    // Wilderness encounters start in wildlife(), outside start(). Arm
    // the acorn before the very first contact there, too.
    if (!c.active && !c.vault) c.acorn = !!p.equipped?.includes('acorn');
    if (!c.vault && c.action !== 'down') wildlife(p, dt, yaw, height, clearLine, hurt, objects.obstructed);
    if (!canDraw(p)) {
      w.ready = false;
      w.aim = 0;
      c.charge = 0;
    }
    w.cool = max(0, w.cool - dt);
    w.shotWait = max(0, w.shotWait - dt);
    c.block = !!input.block && c.action === 'idle' && c.active && c.arm !== 'bow' && w.cool <= 0;
    w.guardTime = c.block ? (w.guardTime || 0) + dt : 0;
    if (c.block) attackTime = 0;
    if (w.aim) {
      w.aim = min(1, w.aim + dt * 1.28);
      c.charge = w.aim;
    }
    if (w.bolts.length) bolts(p, dt, height, objects, hurt, impact, finish);
    const radius = distance(p, center);
    const cleared = c.cache ? p.defeated.includes(c.cache.id) : c.cleared;
    const onFoot = p.rideState === 'foot' && !p.flight && !p.onLake && !p.speaker && !p.island;
    c.ridingNear =
      !c.vault && !cleared && p.rideState === 'riding' && radius < (c.cache?.boss ? 16 : c.cache ? 10 : 15);
    c.atAltar =
      !c.vault &&
      !c.cache &&
      p.hasDial &&
      p.time - p.dialTime > 5 &&
      c.cleared &&
      !c.active &&
      c.celebration <= 0 &&
      onFoot &&
      p.grounded &&
      radius < 3.4;
    if (c.cache?.boss)
      c.atAltar = cleared && !c.active && c.celebration <= 0 && onFoot && p.grounded && radius < 4.5;
    c.draw = clamp(c.draw + (c.active || w.ready ? 3.6 : -2.9) * dt);
    c.flash = max(0, c.flash - dt * 3.8);
    c.shieldFlash = max(0, c.shieldFlash - dt * 2.1);
    c.celebration = max(0, c.celebration - dt);
    if (c.action === 'down') {
      c.progress += dt / c.duration;
      if (c.progress >= 1) {
        if (c.field) {
          const e = w.enemy;
          const stop = w.returnPoint || { x: e.homeX + 38, z: e.homeZ + 20 };
          calm(p);
          p.x = stop.x;
          p.z = stop.z;
          w.notice = 'Back on safe ground.';
          p.y = height(p.x, p.z);
          p.vx = p.vy = p.vz = p.speed = p.yaw = 0;
          p.grounded = true;
          emit('revive', p);
        } else {
          retreat();
          revive();
        }
        return true;
      }
      return;
    }
    const outside = c.vault
      ? p.z > (c.vault === 'boss' ? -51 : -24)
      : radius > (c.cache?.boss ? 25 : c.cache === kiln ? 21 : c.cache ? 16 : 26.5);
    if (c.active && !c.field && (!onFoot || outside)) retreat();
    if (c.vault) {
      if (
        !c.active &&
        onFoot &&
        p.grounded &&
        p.vault.solved &&
        !p.vault.boss &&
        p.z < (p.vault.guards ? -55 : -27)
      )
        start();
    } else if (!c.active && !cleared && onFoot && p.grounded) {
      const wakeDistance =
        c.cache?.boss ? radius < 15 : c.cache === kiln
          ? radius < 13.6
          : c.cache
            ? radius < (c.cache.mode?9.7:7.5)
            : radius < 19.5 && (radius < 10 || enemies.slice(0, 2).some((e) => distance(p, e) < 10.8));
      if (wakeDistance) start();
    }
    if (c.active) {
      elapsed += dt;
      if(p.equipped.includes('phial') && c.hp>0 && c.hp<c.maxHp && (c.springWait=(c.springWait??12)-dt)<=0){
        c.hp++;c.springWait=12;
      }
      interval -= dt;
    }
    if (c.active || w.ready) {
      invincible -= dt;
      comboTime -= dt;
      c.dodgeWait = max(0, c.dodgeWait - dt);
    }
    if (c.field) {
      c.focus =
        w.enemy.id === 'wolf'
          ? w.pack.filter((e) => !e.retired).sort((a, b) => distance(a, p) - distance(b, p))[0]
          : w.enemy;
      if (c.focus?.id === 'dragon' && distance(c.focus, p) > 12) c.focus = null;
    }
    if (c.active && !c.field) {
      const other = enemies[second],
        lead = enemies[1 - second],
        boss = enemies[2];
      if (
        c.vault !== 'boss' &&
        other.state === 'sleep' &&
        (elapsed >
          (c.cache?.boss
            ? 2.15
            : c.cache
              ? 3.2
              : other.role === 'slinger'
                ? 0.65
                : other.role === 'sprinter'
                  ? 3.4
                  : 6.5) ||
          !lead.hp ||
          distance(other, p) < 5.2)
      )
        wake(other);
      if (!c.vault && boss.state === 'sleep' && !lead.hp && !other.hp) wake(boss);
      c.focus = target();
    }
    player(dt, input, yaw);
    attackTime -= dt;
    dodgeTime -= dt;
    if (c.field) return;
    for (const e of enemies) stepEnemy(e, dt);
    if (c.cache) {
      // Unlike the level courtyard, the hillsides vary by several metres.
      for (const e of enemies) {
        if (e.state !== 'sleep' && e.state !== 'dead') e.y = height(e.x, e.z);
      }
    }
    if (!c.active) return;
    for (const e of enemies) {
      if (!living(e)) continue;
      for (const o of [p, ...enemies]) {
        if (e === o || (o !== p && !living(o))) continue;
        const d = distance(o, e);
        const gap = o === p ? (e.beast && e.alpha ? 2.15 : gapTo(e)) : 1.97;
        if (d >= gap || e.pattern || e.state === 'pounce' || e.state === 'windup' || e.state === 'cast')
          continue;
        const a = facing(o, e);
        e.x += sin(a) * min(gap - d, dt * 7);
        e.z -= cos(a) * min(gap - d, dt * 7);
        objects.resolve(e, e.y, bodyRadius(e));
      }
    }
  }
  function steer(dt) {
    if (!c.active && !p.wild.ready) return;
    let dir = turn,
      pace = 0;
    if (c.action === 'attack') {
      p.yaw += angle(turn - p.yaw) * min(1, dt * 29);
      if (c.progress < 0.5 && (!c.focus || distance(p, c.focus) > (c.focus.frost ? 2.6 : 1.74)))
        pace = (c.art === 'briar' ? 10.5 : c.art ? 1.1 : 5.5) * sin(PI * c.progress * 2);
    } else if (c.action === 'dodge') {
      dir = c.dodgeYaw;
      pace = 13.8 * sin(c.progress * PI);
    } else if (c.action === 'hurt') pace = 4.4 * (1 - c.progress);
    else if (c.action === 'idle') return;
    p.vx = sin(dir) * pace;
    p.vz = -cos(dir) * pace;
    p.turn = 0;
  }
  return {
    reset,
    tick,
    steer,
    element(e,kind,wet,dx,dz){
      if(!c.active || c.field || c.vault || !living(e) || !clearLine(p,e) || c.action==='down')return;
      if(kind==='spark') {
        impact(e,wet?3:1);
        if(wet&&e.hp&&!e.alpha)state(e,'stagger',1.4);
      }else if(kind==='fire'){
        if(e.frozen>0)e.frozen=0;
        if(!wet)impact(e,1);
      }else if(kind==='ice'&&!e.alpha){
        e.frozen=wet?3:1.32;
        e.speed=0;
      }else if(kind==='wind'&&!e.alpha){
        for(let i=0;i<10;i++){
          const x=e.x+dx*.28,z=e.z+dz*.28;
          if(!objects.clear(x,z,bodyRadius(e))||Math.abs(height(x,z)-e.y)>.55)break;
          e.x=x;e.z=z;e.y=height(x,z);
        }
        state(e,'stagger',.42);
      }
    },
    replay() {
      if (!c.atAltar) return false;
      start(true);
      return true;
    },
    shoot(yaw) {
      const w = p.wild;
      if (w.aim && canDraw(p) && c.action === 'idle' && !w.shotWait) launch(p, yaw, w.aim, height);
      w.aim = c.charge = 0;
    },
    technique(yaw) {
      const id = equippedBlade(p),
        art = moves[id];
      if (
        !art ||
        !canDraw(p) ||
        p.treading ||
        c.action !== 'idle' ||
        c.block ||
        c.recast[id] > 0 ||
        p.wild.aim
      )
        return false;
      p.wild.ready = true;
      attackTime = dodgeTime = comboTime = 0;
      c.combo = 2;
      turn = c.focus && distance(c.focus, p) < art.radius + 2 ? facing(p, c.focus) : yaw;
      action('attack', art.duration);
      c.art = id;
      c.recast[id] = art.cooldown*(p.equipped.includes('siderite')?.78:1);
      emit('swing', p, true);
      return true;
    },
    attack(thrown = false) {
      const w = p.wild;
      if ((!c.active && !w.ready) || !canDraw(p) || c.block) return;
      if (c.arm === 'bow' || (c.arm === 'spear' && thrown)) {
        if (!w.shotWait && c.action === 'idle' && !w.aim) w.aim = 0.01;
        return;
      }
      if (c.action === 'down' || c.action === 'hurt') return;
      attackTime = 0.27;
    },
    dodge() {
      if (c.active && c.action !== 'down') dodgeTime = 0.2;
    },
  };
}
