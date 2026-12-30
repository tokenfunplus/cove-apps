import { makeBodies } from './spell-bodies.js';
import { makeProjectiles } from './projectiles.js';
import { modeOf } from './cast-types.js';
// A separate, short skirmish uses the regular cast, projectile and hit logic.
// No entity, timer or order from the live game is reused here.
import { mapId } from './map.js';
import { drawFields } from './field-marks.js';
import * as T from './three.js';
import { createGame, command, step, spells, updateStats } from './engine.js';
import { unitModel } from './models.js';
import { drawSpell, spellColor, spellDuration } from './spells-fx.js';
import { drawBattle } from './battle-fx.js';

let renderer;
const w = 720,
  h = 570,
  x = 22,
  z = 34,
  tilt = 0.61,
  vertical = Math.sqrt(1 - tilt * tilt);
const support = new Set([
  'heal',
  'shield',
  'haste',
  'spring',
  'aegis',
  'surge',
  'forge',
  'halo',
  'rime',
  'bloodpact',
  'veil',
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
// Keep both sides close enough for melee chains, with one injured guard
// in front for barriers and heals. All orders go through the normal engine.
function skirmish(g, mage, hero) {
  const guards = g.entities.filter((e) => e.kind === 'guard');
  const [front, reserve] = guards.filter((e) => !e.team);
  const [foe, flank] = guards.filter((e) => e.team);
  g.entities = [mage, ...guards];
  Object.assign(mage, { x: x - 2.35, z, angle: 1.5 });
  if ([5, 6, 15].includes(hero)) mage.hp -= 160;
  Object.assign(front, { x: x - 0.6, z: z - 2.1, hp: 105, maxHp: 460 });
  Object.assign(reserve, { x: x - 2, z: z + 2.55, hp: 270, maxHp: 460 });
  Object.assign(foe, { x: x + 1.15, z: z - 0.35, hp: hero === 9 ? 355 : 960, maxHp: 960 });
  Object.assign(flank, { x: x + 3.55, z: z + 1.6, hp: 870, maxHp: 960 });
  for (const e of g.entities) Object.assign(e, { order: 'hold', attackTime: 0 });
  // Let the enemy strike down a guard so the resurrection can bring him back.
  if (hero === 6) {
    front.hp = 1;
    foe.attackTime = -10;
    Object.assign(foe, { order: 'attack', target: front.id });
    step(g, 0.65);
  }
  Object.assign(foe, { order: 'attack', target: hero === 3 ? front.id : mage.id });
  return { g, mage, next: 0, at: g.time };
}
function nextSpell(state, hero, slots, onStep) {
  const { g, mage, next, at } = state;
  if (mage.casting || g.time < at || next >= slots.length) return;
  const slot = slots[next],
    spell = spells[hero][slot];
  const target = { slot };
  if (spell.range && !['lock', 'summon'].includes(modeOf(spell))) {
    const dist = (e) => Math.hypot(e.x - mage.x, e.z - mage.z);
    const enemies = g.entities
      .filter((e) => e.team && e.hp > 0 && dist(e) <= spell.range)
      .sort((a, b) => dist(a) - dist(b));
    // Aim through the formation for a charge, or at the closest foe for a burst.
    const aim = modeOf(spell) === 'line' ? enemies.at(-1) : enemies[0];
    if (!aim) return;
    target.x = aim.x;
    target.z = aim.z;
  }
  if (command(g, [mage.id], 'cast', target) !== null) return;
  // Carry the moving attacks through the line and give delayed finishers
  // time to connect before following up or recalling the assassin.
  if (spell.effect === 'cataclysm' || spell.effect === 'whirlwind')
    command(g, [mage.id], 'move', { x: x + 2.4, z: z + 0.25 });
  if (spell.effect === 'veil' && next > 0) command(g, [mage.id], 'hold');
  onStep?.(slot, next);
  state.next++;
  const pause = { judgment: 1.55, bloodmoon: 1.95, mountain: 2.85 }[spell.effect] ?? 1.08;
  state.at = g.time + pause;
}
function practice(race, hero, slot) {
  const g = createGame({ race, hero, map: mapId });
  // Hero numbers from earlier mixed-faction saves are still playable.
  g.sides[0].hero = hero;
  g.ai.next = 100;
  const mage = g.entities.find((e) => !e.team && e.kind === 'hero');
  mage.level = 6;
  updateStats(g, mage);
  mage.mana = mage.maxMana;
  if (Array.isArray(slot) || slot === 4) return skirmish(g, mage, hero);
  const spell = spells[hero][slot],
    friendly = support.has(spell.effect);
  const targets = g.entities.filter((e) => e.team === Number(!friendly) && e.kind === 'guard');
  const mid = spell.range ? x + 1.35 : x;
  const stand = spell.effect === 'embers' ? x - 1.35 : spell.range ? x - 4.3 : x;
  Object.assign(mage, { x: stand, z, angle: spell.range ? 1.38 : 0.35 });
  targets.forEach((e, i) => {
    const sign = i ? 1 : -1;
    Object.assign(e, {
      x: mid + (spell.range ? sign * 1.18 : sign * 2.65),
      z: z + sign * 1.6,
      angle: friendly ? 0.35 : stand < mid || i ? -1.18 : 1.18,
      hp: friendly ? 65 : 450,
      maxHp: 450,
    });
  });
  if (spell.effect === 'caldera') {
    targets.forEach((e, i) => Object.assign(e, { x: mid + (i ? 1.65 : -2.55), z: z + (i ? 1.65 : 0.45) }));
  }
  const ambush = ['surge', 'aegis', 'spring'].includes(spell.effect);
  if (ambush) {
    const intruder = g.entities.find((e) => e.team === 1 && e.kind === 'guard');
    Object.assign(intruder, { x: mid + 2.7, z: z - 1.6, angle: -1.5 });
    targets.push(intruder);
  }
  const dummies =
    spell.effect === 'shield' ? g.entities.filter((e) => e.team === 1 && e.kind === 'guard') : [];
  g.entities = [mage, ...targets];
  for (const e of g.entities) Object.assign(e, { order: 'hold', period: 99, attackTime: 0 });
  if (spell.effect === 'aegis') Object.assign(targets.at(-1), { period: 1.0, attackTime: 0 });
  if (spell.effect === 'harpoon') mage.cooldowns[0] = 3;
  if (spell.effect === 'shield') {
    // Show the new melee reach in the rehearsal.
    for (const [i, d] of dummies.entries()) {
      Object.assign(d, {
        x: x + 1.85,
        z: z - 0.25 + i * 1.3,
        hp: 700,
        maxHp: 700,
        order: 'hold',
        attackTime: 0,
        period: 99,
      });
      g.entities.push(d);
    }
    Object.assign(mage, { period: 1, attackTime: 0 });
  }
  return { g, mage, target: ['lock', 'summon'].includes(modeOf(spell)) ? { slot } : { x: mid, z, slot } };
}

// Only one preview is visible at a time. Share one WebGL context between
// the turntable, the live spell demonstration and the manual in a match.
export function previewRenderer() {
  if (renderer === undefined) {
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(1008, 798, false);
    } catch {
      renderer = null;
    }
  }
  return renderer;
}

export function demonstrate(canvas, race, hero, slot, audio, inline = false, onStep) {
  const slots = Array.isArray(slot) ? slot : slot === 4 ? [4] : null;
  const spell = spells[hero][slots ? 4 : slot],
    tone = spellColor(spell.effect);
  const ctx = canvas.getContext('2d');
  canvas.width = 1008;
  canvas.height = 798;
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  const px = Math.min(slots ? 41 : 54, w / (2 * spell.radius + 5));
  const screen = (p, height = 0) => ({
    x: w * 0.5 + (p.x - x) * px,
    y: h * 0.65 + ((p.z - z) * tilt - height * vertical) * px,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(
    -w / 2 / px,
    w / 2 / px,
    (h * 0.65) / px,
    (-h * 0.35) / px,
    0.1,
    80,
  );
  camera.position.set(x, 32 * tilt, z + 32 * vertical);
  camera.lookAt(x, 0, z);
  const sun = new T.DirectionalLight(0xffe8cd, 2.6);
  sun.position.set(-10, 24, 20);
  const flash = new T.PointLight(tone, 0, 15);
  flash.position.set(x, 4, z);
  scene.add(sun, flash, new T.HemisphereLight(0xfff8ee, 0xb9c6e8, 1.68));
  let state = practice(race, hero, slot);
  const actors = new Map();
  const bodies = makeBodies(scene, vertical, true);
  const projectiles = makeProjectiles(scene);
  const renderer = previewRenderer();
  const loopAfter = slots
    ? (slots.length - 1) * 1.08 + 6
    : ({
        wolfshape: 5.3,
        saplings: 4,
        brood: 4,
        raise: 4,
        fang: 5.5,
        veil: 3.35,
        seraph: 4.3,
        trap: 3.25,
        spring: 6.6,
        caldera: 6.6,
        shield: 5.8,
        rain: 4.2,
        coil: 6,
        harpoon: 3.45,
        embers: 3.45,
        aegis: 3.45,
      }[spell.effect] ?? spellDuration(spell.effect) + 1.15);
  const seen = new WeakSet();
  let last = 0,
    start = 0,
    frameId,
    cancelSound;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now) {
    if (!canvas.isConnected || (!inline && !canvas.closest('dialog[open]'))) {
      cancelSound?.();
      return;
    }
    if (!start) start = now;
    if (last && now - last < 1000 / 48) {
      frameId = requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (state.g.time > loopAfter) state = practice(race, hero, slot);
    const { g, mage, target } = state;
    if (slots) nextSpell(state, hero, slots, onStep);
    else if (!mage.casting && mage.castTime == null) command(g, [mage.id], 'cast', target);
    if (spell.effect === 'veil' && mage.anchor) {
      if (g.time > 1.85) command(g, [mage.id], 'cast', target);
      else if (g.time > 0.58 && !state.moved) {
        command(g, [mage.id], 'move', { x: x + 3.85, z: z - 1.7 });
        state.moved = true;
      }
    }
    if (!state.combo && g.time > 1.38 && ['embers', 'harpoon'].includes(spell.effect)) {
      command(g, [mage.id], 'cast', { slot: 0 });
      state.combo = true;
    }
    if (still && slots) {
      // Use a single still at the ultimate, including any preceding casts.
      while (state.next > 0 && slots[state.next - 1] !== 4 && state.next < slots.length) {
        step(g, 1.1);
        const previous = state.next;
        nextSpell(state, hero, slots, onStep);
        if (previous === state.next) break;
      }
    }
    step(g, still ? (spell.effect === 'caldera' ? 2.3 : 0.99) : dt);
    const events = [...g.fx, ...g.flights];
    ctx.clearRect(0, 0, w, h);
    const center = screen({ x, z });
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.scale(1, tilt);
    const size = px * 6.8;
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
    light.addColorStop(0, tone + '49');
    light.addColorStop(1, tone + '00');
    ctx.fillStyle = light;
    ctx.fillRect(-size, -size, size * 2, size * 2);
    ctx.strokeStyle = '#d5b56f70';
    for (const factor of [0.89, 0.93, 0.97]) {
      ctx.beginPath();
      ctx.arc(0, 0, size * factor, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let k = 0; k < 48; k++) {
      ctx.rotate(Math.PI / 24);
      ctx.fillStyle = k % 6 ? '#bb9f5f60' : '#f4cc78ca';
      ctx.fillRect(-1.8, size * (k % 6 ? 0.9 : 0.87), 3.6, size * (k % 6 ? 0.022 : 0.076));
    }
    ctx.restore();
    if (renderer) bodies(events, g.time);
    const areas = events.filter((f) => f.kind === 'spell');
    for (const event of areas)
      drawSpell(ctx, event, (g.time - event.start) / event.duration, px, screen, 'ground');
    const area = areas.at(-1);
    flash.intensity = area ? Math.max(0, 1 - (g.time - area.start) * 1.4) * 30 : 0;
    for (const { obj } of actors.values()) obj.visible = false;
    for (const e of g.entities) {
      const form = e.form === 'titan' ? 21 : e.form === 'wolf' ? 20 : g.sides[e.team]?.hero;
      const old = actors.get(e.id);
      if (old && old.form !== form) {
        scene.remove(old.obj);
        actors.delete(e.id);
      }
      if (!actors.has(e.id) && renderer) {
        const side = g.sides[e.team];
        const obj = unitModel(e, side.race, form);
        actors.set(e.id, { obj, form });
        scene.add(obj);
      }
      const actor = actors.get(e.id);
      if (!actor) continue;
      const { obj } = actor;
      obj.visible = true;
      obj.position.set(e.x, 0, e.z);
      obj.rotation.y = e.angle;
      obj.userData.animate?.(g.time, e.moving, g.time - e.attackTime, e);
      const p = screen(e);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 1.24 * px, 0.69 * px, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#04041485';
      ctx.fill();
      ctx.strokeStyle = e.team ? '#fb8b7380' : '#96f1bf90';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (renderer) {
      projectiles(events, g.time, actors);
      renderer.render(scene, camera);
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
    }
    drawFields(ctx, g, px, screen);
    for (const f of events) {
      drawBattle(ctx, f, g.time, px, screen, actors);
      if (!still && !seen.has(f) && now - start < (slots ? loopAfter * 1000 : 1800)) {
        seen.add(f);
        const cancel = audio?.battle(f, 0, 1);
        if (typeof cancel === 'function') cancelSound = cancel;
      }
    }
    // Compact resource strips keep shields, healing and individual hits legible
    // even when several effects overlap. Summons retain just their team ring.
    if (slots) {
      for (const e of g.entities) {
        if (e.summon) continue;
        const p = screen(e),
          width = e === mage ? 76 : 50;
        const bar = (offset, fraction, color) => {
          const left = p.x - width / 2,
            top = p.y + px * 0.8 + offset;
          ctx.fillStyle = '#040913e8';
          ctx.fillRect(left - 2, top - 2, width + 4, 9);
          ctx.fillStyle = color;
          ctx.fillRect(left, top, width * Math.min(1, fraction), 5);
        };
        bar(0, e.hp / e.maxHp, e.team ? '#ff8567' : '#8eea55');
        if (e.ward > g.time && e.shield > 0) bar(-7, e.shield / 150, '#98f4ff');
        if (e === mage) bar(7, e.mana / e.maxMana, '#66baff');
      }
    }
    if (!still) frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(frameId);
    bodies.dispose?.();
    projectiles.dispose?.();
    cancelSound?.();
  };
}
