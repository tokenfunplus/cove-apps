import { createMovementView } from './movement-view.js';
import { makeBodies } from './spell-bodies.js';
import { makeProjectiles } from './projectiles.js';
import { explored, shroud } from './scouting.js';
import { pathsFor, laneNames, laneColors } from './battlefield.js';
import { drawChains } from './chains.js';
import { drawBlast, dragonPlate, sitePlate } from './objective-marks.js';
import { summonTypes } from './wild.js';
import { tradeLayer } from './trade-layer.js';
import { drawFields } from './field-marks.js';
import { tr } from './locale.js';
import { makeSpellGround, drawBattle, hitLight } from './battle-fx.js';
import * as T from './three.js';
import { makeTerrain } from './terrain.js';
import { selection } from './hud.js';
import { clickPlan, gestures, commandColor } from './input.js';
import { trees } from './advancement.js';
import { unitModel, makeModel, swayTrees, modelHeight } from './models.js';
import { makeRadar } from './radar.js';
import { W, H, mapId } from './map.js';
import { visible, canBuild, defs, definition, spells, heroes } from './engine.js';

export const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const heights = {
  wraith: 2.4,
  frostguard: 2.48,
  warden: 2.25,
  thorn: 2.15,
  reaver: 2.3,
  keep: 5.88,
  barracks: 3.85,
  house: 2.7,
  tower: 4.3,
  forge: 3,
  outpost: 3.4,
  worker: 1.6,
  guard: 2.3,
  archer: 2.15,
  siege: 1.7,
  hero: 3.12,
  wolf: 1.35,
  golem: 2.4,
  mine: 2.75,
  wood: 3.5,
};
const heroHeights = {
  10: 3.82,
  11: 3.35,
  12: 3.83,
  13: 3.27,
  14: 3.13,
  15: 3.12,
  16: 3.45,
  17: 2.6,
  18: 2.56,
  19: 3.22,
};
const heightOf = (g, e) =>
  e.fountain
    ? 5.1
    : ((e.summon === 'colossus'
        ? 3.55
        : e.form === 'titan'
          ? 4.05
          : e.kind === 'hero'
            ? e.form === 'wolf'
              ? 2.1
              : heroHeights[e.champion ?? g.sides[e.team]?.hero]
            : undefined) ??
      modelHeight(e.kind, g.sides[e.team]?.race, g.sides[e.team]?.tier ?? 1) ??
      (e.kind === 'keep' && g.sides[e.team]?.race === 2 ? 3.8 : heights[e.kind]));
const teamColors = ['#5bf2e9', '#ff634e', '#ffc35e'];
const pitch = (42 * Math.PI) / 180,
  angleScale = Math.sin(pitch),
  vertical = Math.cos(pitch),
  tau = 2 * Math.PI;
export const known = (g, e) =>
  e.boundDragon ||
  e.chainAnchor ||
  e.team === 0 ||
  ((e.kind === 'wood' || e.kind === 'mine') && explored(g, e)) ||
  visible(g, e.x, e.z);
function groundShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d'),
    f = c.createRadialGradient(32, 32, 3, 32, 32, 32);
  f.addColorStop(0, '#171008de');
  f.addColorStop(0.57, '#140f0985');
  f.addColorStop(1, '#11180600');
  c.fillStyle = f;
  c.fillRect(0, 0, 64, 64);
  return new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false }),
  );
}

// Keep markers on the terrain so feet, shields and ramparts occlude them.
function markerSet() {
  const geometry = new T.PlaneGeometry(2.22, 2.22);
  function circle(color, hero) {
    const layer = document.createElement('canvas');
    layer.width = layer.height = 256;
    const c = layer.getContext('2d');
    c.translate(128, 128);
    c.strokeStyle = color;
    c.shadowColor = '#091204';
    c.shadowBlur = 6;
    c.lineWidth = hero ? 5 : 7;
    c.beginPath();
    c.arc(0, 0, 112, 0, tau);
    c.stroke();
    if (hero) {
      const light = c.createRadialGradient(0, 0, 12, 0, 0, 108);
      light.addColorStop(0, color + '00');
      light.addColorStop(0.72, color + '24');
      light.addColorStop(1, color + '78');
      c.fillStyle = light;
      c.fill();
      c.fillStyle = '#ffdf94';
      c.lineWidth = 2;
      c.strokeStyle = '#ffe3a2';
      c.beginPath();
      c.arc(0, 0, 94, 0, tau);
      c.stroke();
      for (let i = 0; i < 20; i++) {
        c.rotate(tau / 20);
        if (i % 5) c.fillRect(-2, 96, 4, 10);
        else {
          c.beginPath();
          c.moveTo(0, 74);
          c.lineTo(9, 100);
          c.lineTo(0, 124);
          c.lineTo(-9, 100);
          c.fill();
        }
      }
    }
    const map = new T.CanvasTexture(layer);
    map.colorSpace = T.SRGBColorSpace;
    return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  }
  const colors = ['#6dff33', '#fd5443', '#ffb84d', '#fff395', '#7ceaff', '#4ff3ce'];
  const mats = [false, true].map((h) => colors.map((c) => circle(c, h)));
  return {
    create() {
      const ring = new T.Mesh(geometry, mats[0][0]);
      ring.rotation.x = -Math.PI / 2;
      ring.renderOrder = 3;
      return ring;
    },
    update(mesh, e, time, chosen, over, position) {
      const hero = e.kind === 'hero';
      mesh.visible = !!(hero || chosen || over);
      if (!mesh.visible) return;
      mesh.material =
        mats[Number(hero)][hero && !e.team && !e.companion ? 5 : over ? 3 : !chosen && !e.team ? 4 : e.team];
      mesh.position.set(position.x, 0.092, position.z);
      mesh.scale.setScalar(e.r * (hero ? 1.63 : e.speed ? 1.26 : 1.12));
      if (hero) mesh.rotation.z = time * 0.35;
    },
  };
}

export function createView(canvas, overlay, mini) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene();
  scene.background = new T.Color(0x234648);
  const sun = new T.DirectionalLight(0xfff2d8, 2.52);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.radius = 2.4;
  sun.shadow.bias = -0.00022;
  sun.shadow.normalBias = 0.021;
  sun.shadow.camera.near = 0.3;
  sun.shadow.camera.far = 160;
  scene.add(sun.target);
  // The painted ground remains unlit. Receive moving shadows on a separate plane.
  const receiver = new T.Mesh(
    new T.PlaneGeometry(W + 25, H + 25),
    new T.ShadowMaterial({ color: 0x231612, opacity: 0.51, depthWrite: false }),
  );
  receiver.rotation.x = -Math.PI / 2;
  receiver.position.set(W / 2, 0.005, H / 2);
  receiver.receiveShadow = true;
  scene.add(receiver);
  scene.add(new T.HemisphereLight(0xf1f3ff, 0xd4c5b0, 1.42), sun);
  const groundEffects = makeSpellGround(scene);
  const bodies = makeBodies(scene, vertical);
  const projectiles = makeProjectiles(scene);
  const worlds = new Map();
  let active, updateTerrain, drawMap;
  function loadWorld(match) {
    const key = mapId + '-' + match.mode + '-' + (match.seed ?? 0);
    if (active === key) return;
    if (active) scene.remove(worlds.get(active).layer);
    // A random frontier will rarely be visited again. Keep only one in the GPU cache.
    if (mapId === 'wilds')
      for (const [id, old] of worlds)
        if (id.startsWith('wilds-') && id !== key) {
          old.layer.traverse((o) => {
            o.geometry?.dispose();
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            for (const m of mats) {
              m?.map?.dispose();
              m?.dispose();
            }
          });
          worlds.delete(id);
        }
    if (!worlds.has(key)) {
      const layer = new T.Group();
      worlds.set(key, {
        layer,
        update: makeTerrain(layer, match.mode, pathsFor(match)),
        radar: makeRadar(mini, match),
      });
    }
    const world = worlds.get(key);
    scene.add(world.layer);
    updateTerrain = world.update;
    drawMap = world.radar;
    if (receiver.geometry.parameters.width !== W + 25 || receiver.geometry.parameters.height !== H + 25) {
      receiver.geometry.dispose();
      receiver.geometry = new T.PlaneGeometry(W + 25, H + 25);
      receiver.position.set(W / 2, 0.005, H / 2);
    }
    active = key;
  }
  const movement = createMovementView();
  const camera = new T.OrthographicCamera(-20, 20, 12, -12, 0.1, 180);
  const markers = markerSet(),
    shadow = groundShadow(),
    models = new Map();
  const ctx = overlay.getContext('2d');
  const trading = tradeLayer(scene, ctx, screen);
  const beacons = [];
  function posts(g) {
    const sites = g.objectives?.sites || [];
    for (let i = 0; i < Math.max(beacons.length, sites.length); i++) {
      const site = sites[i];
      const show = site && Math.abs(site.x - v.x) < v.w / 2 + 5 && Math.abs(site.z - v.z) < v.h / 2 + 5;
      if (!show) {
        if (beacons[i]) beacons[i].visible = false;
        continue;
      }
      if (!beacons[i]) {
        beacons[i] = makeModel('beacon');
        scene.add(beacons[i]);
      }
      const model = beacons[i];
      model.visible = true;
      model.position.set(site.x, 0.02, site.z);
      model.userData.update(site, g.time, visible(g, site.x, site.z));
    }
  }
  const fog = document.createElement('canvas'),
    mask = fog.getContext('2d');
  const v = { x: 17, z: 52, w: 35, h: 24 };
  let width = 0,
    height = 0,
    px = 0,
    zoom = 1,
    pr,
    game,
    marker,
    ghost;
  function resize() {
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    if (width === canvas.clientWidth && height === canvas.clientHeight && pr === dpr) return;
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    pr = dpr;
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    overlay.width = width * pr;
    overlay.height = height * pr;
    ctx.setTransform(pr, 0, 0, pr, 0, 0);
    fog.width = Math.ceil(width / 3);
    fog.height = Math.ceil(height / 3);
    setZoom(zoom);
  }
  function setZoom(s) {
    zoom = clamp(s, 0.45, 2.35);
    px = Math.max(width / 39, height / 23) / zoom;
    v.w = width / px;
    v.h = height / (px * angleScale);
    camera.left = -v.w / 2;
    camera.right = v.w / 2;
    camera.top = (0.5 * height) / px;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    const half = Math.min(Math.max(v.w, v.h) * 0.67 + 5, 64);
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half });
    sun.shadow.camera.updateProjectionMatrix();
  }
  function center(target) {
    const p = movement.position(target);
    v.x = clamp(p.x, Math.min(v.w * 0.25, W / 2), W - Math.min(v.w * 0.25, W / 2));
    v.z = clamp(p.z, Math.min(v.h * 0.25, H / 2), H - Math.min(v.h * 0.25, H / 2));
  }
  function pan(dx, dy) {
    center({ x: v.x + dx / px, z: v.z + dy / (px * angleScale) });
  }
  function world({ x, y }) {
    return { x: v.x + (x - width / 2) / px, z: v.z + (y - height / 2) / (px * angleScale) };
  }
  function screen(target, h = 0) {
    const p = movement.position(target);
    return {
      x: width / 2 + (p.x - v.x) * px,
      y: height / 2 + ((p.z - v.z) * angleScale - h * vertical) * px,
    };
  }
  function wheel(delta, p) {
    const before = world(p);
    setZoom(zoom * Math.exp(clamp(delta * 0.0014, -0.3, 0.3)));
    const now = world(p);
    center({ x: v.x + before.x - now.x, z: v.z + before.z - now.z });
  }
  // Hit test the plates as drawn, including the offsets that separate a crowd.
  const plates = [];
  const mission = document.getElementById('mission');
  const personal = (e) => e.team === 0 && e.kind === 'hero' && !e.companion;
  function pick(p) {
    if (!game || !p) return;
    for (const { e, x, y, w } of plates) {
      if (
        Math.abs(p.x - x) <= w / 2 &&
        p.y >= y - 15 &&
        p.y <= y + 14 &&
        e.hp > 0 &&
        models.get(e.id)?.obj.visible &&
        known(game, e)
      )
        return e;
    }
    let best,
      score = Infinity;
    for (const e of game.entities) {
      if (e.boundDragon || !models.get(e.id)?.obj.visible) continue;
      const h = heightOf(game, e) * (0.16 + 0.84 * e.progress);
      const foot = screen(e),
        crown = screen(e, h);
      let value;
      if (e.speed) {
        // Capsule from head to feet with a generous minimum at far zoom.
        // Prefer a figure in front of an overlapping roof or canopy.
        const radius = Math.max(17, e.r * px * 1.16 + 4);
        const dx = (p.x - foot.x) / radius;
        const dy = (p.y - clamp(p.y, crown.y + 0.23 * radius, foot.y)) / (0.73 * radius);
        const edge = Math.hypot(dx, dy);
        if (edge > 1) continue;
        value = edge * 0.66 + (0.21 * Math.abs(p.y - (foot.y + crown.y) / 2)) / radius;
      } else {
        const r = Math.max(14, e.r * px + 5);
        const center = 0.55 * foot.y + 0.45 * crown.y;
        const edge = Math.hypot(
          (p.x - foot.x) / (r * 1.12),
          (p.y - center) / (r * 0.57 + (foot.y - crown.y) * 0.46),
        );
        if (edge > 1) continue;
        value = 0.58 + 0.42 * edge;
      }
      if (value < score) {
        best = e;
        score = value;
      }
    }
    return best;
  }
  function renderEntities(g, displayTime) {
    updateTerrain(g.time);
    posts(g);
    swayTrees(g.time, g.entities, v);
    const live = new Set();
    const protectedAreas = [];
    const fallen = g.fx.filter((f) => f.body).map((f) => f.body);
    for (const e of [...g.entities, ...fallen]) {
      live.add(e.id);
      let m = models.get(e.id);
      const show = Math.abs(e.x - v.x) < v.w / 2 + 5 && Math.abs(e.z - v.z) < v.h / 2 + 7 && known(g, e);
      if (!show) {
        if (m) m.obj.visible = m.base.visible = m.marker.visible = false;
        continue;
      }
      // Keep nameplates, health bars and combatants clear of merchant tags.
      const fighting = g.time - e.hitTime < 2.4 || (e.kind !== 'worker' && g.time - e.attackTime < 2.4);
      if (e.kind === 'hero' || e.kind === 'ashwing' || fighting) {
        const head = screen(e, heightOf(g, e));
        const pad = fighting ? Math.max(28, px * 1.6) : 8;
        protectedAreas.push({
          x: head.x,
          half: Math.max(e.kind === 'hero' ? 50 : 22, e.r * px) + pad,
          top: head.y - 33 - pad,
          bottom: screen(e).y + pad,
        });
      }
      const s = g.sides[e.team];
      const tier = e.kind === 'keep' ? (s?.tier ?? 1) : 1;
      const form = e.form === 'titan' ? 21 : e.form === 'wolf' ? 20 : (e.champion ?? s?.hero);
      if (m && (m.tier !== tier || m.form !== form)) {
        scene.remove(m.obj, m.base, m.marker);
        m = null;
      }
      if (!m) {
        const obj = unitModel(e, e.loadout?.race ?? s?.race, form, tier);
        const base = shadow.clone();
        base.rotation.x = -Math.PI / 2;
        const r = e.r * (e.speed ? 3.25 : 3.1);
        base.scale.set(r * 1.16, r, 1);
        m = { obj, base, tier, form, marker: markers.create() };
        scene.add(obj, base, m.marker);
        models.set(e.id, m);
      }
      const { obj, base } = m;
      obj.visible = base.visible = true;
      const death = g.time - (e.deathTime ?? Infinity);
      const sink = clamp((death - 1.75) / 0.87, 0, 1);
      if (death >= 0) {
        m.marker.visible = false;
        base.visible = sink < 0.6;
      }
      const point = movement.position(e);
      obj.position.set(point.x, 0.045 - sink * sink * 2.6, point.z);
      if (e.boundDragon) {
        obj.position.y += e.rise || 0;
        base.visible = !e.rise;
      }
      hitLight(m, e, g.time);
      if (!e.speed) obj.scale.y = e.progress < 1 ? 0.16 + 0.84 * e.progress : 1;
      if (e.speed) {
        const dt = displayTime - (m.lastSeen ?? -Infinity);
        const diff = e.angle - obj.rotation.y;
        const turn = Math.atan2(Math.sin(diff), Math.cos(diff));
        // Turn on the short arc, including when crossing the +/- pi boundary.
        if (dt > 0.32 || Math.abs(turn) < 0.003) obj.rotation.y = e.angle;
        else obj.rotation.y += turn * (1 - Math.exp(-dt * (e.moving ? 13 : 19)));
        m.lastSeen = displayTime;
      } else if (e.kind === 'wood') obj.rotation.y = e.id * 2.1;
      obj.userData.animate?.(displayTime, e.moving, displayTime - e.attackTime, e, point);
      base.position.set(point.x + e.r * 0.08, 0.059, point.z - e.r * 0.04);
    }
    for (const [id, m] of models)
      if (!live.has(id)) {
        scene.remove(m.base, m.obj, m.marker);
        models.delete(id);
      }
    return protectedAreas;
  }
  function obscure(g) {
    mask.globalCompositeOperation = 'source-over';
    mask.fillStyle = '#03132699';
    mask.clearRect(0, 0, fog.width, fog.height);
    mask.fillRect(0, 0, fog.width, fog.height);
    if (g.survey) {
      const origin = screen({ x: 0, z: 0 });
      mask.drawImage(shroud(g), origin.x / 3, origin.y / 3, (W * px) / 3, (H * px * angleScale) / 3);
    }
    mask.save();
    mask.scale(1 / 3, angleScale / 3);
    mask.globalCompositeOperation = 'destination-out';
    for (const e of g.entities)
      if (!e.team && Math.abs(e.x - v.x) < v.w / 2 + 16 && Math.abs(e.z - v.z) < v.h / 2 + 16) {
        const { x, y } = screen(e),
          r = (e.progress < 1 ? 5 : e.sight) * px,
          sy = y / angleScale;
        const grad = mask.createRadialGradient(x, sy, r * 0.83, x, sy, r * 1.1);
        grad.addColorStop(0, 'black');
        grad.addColorStop(1, 'transparent');
        mask.fillStyle = grad;
        mask.fillRect(x - 1.1 * r, sy - 1.1 * r, 2.2 * r, 2.2 * r);
      }
    mask.restore();
    ctx.drawImage(fog, 0, 0, width, height);
  }
  function ring(p, r, color, line = 2, fill = '') {
    const { x, y } = screen(p, 0.08);
    ctx.beginPath();
    ctx.ellipse(x, y, px * r, px * r * angleScale, 0, 0, tau);
    ctx.lineWidth = line;
    ctx.strokeStyle = color;
    ctx.stroke();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }
  function rangeGuide(g, kind, p) {
    if (!['outpost', 'tower', 'runehall', 'ossuary', 'foundry', 'skybough'].includes(kind)) return;
    const d = definition(g.sides[0].race, kind);
    ctx.save();
    ctx.setLineDash([8, 6]);
    const tint = d.tint || '#e8cb89';
    ring(p, d.radius || d.range || d.sight, tint + 'b5', 1.5, tint + '0c');
    ctx.restore();
  }
  function bar(x, y, w, fraction, fill, h = 4) {
    ctx.fillStyle = '#061116e6';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w * clamp(fraction, 0, 1), h);
  }
  function label(str, x, y, color = '#ffe9b4') {
    str = tr(str);
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0a0a09e8';
    const w = ctx.measureText(str).width + 10;
    x = clamp(x, w / 2 + 2, width - w / 2 - 2);
    ctx.fillRect(x - w / 2, y - 14, w, 18);
    ctx.strokeStyle = '#bc945a';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - w / 2, y - 14, w, 18);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y - 1);
    return { x, y, w };
  }
  // The simulation already groups near-simultaneous hits. Float one damage
  // total per hero, to either side of the nameplates during a duel.
  function damageNumber(e, now, tag, other) {
    const age = now - e.hitTime;
    const amount = Math.round(e.hitLoss);
    if (!amount || age >= 0.88) return;
    ctx.save();
    ctx.font = 'bold 15px system-ui';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    const text = '−' + amount;
    const half = ctx.measureText(text).width * 0.5;
    const offset = tag.w / 2 + half + 7;
    const right = other && other.x !== tag.x ? tag.x > other.x : e.team === 1;
    let x = tag.x + (right ? offset : -offset);
    if (x - half < 4 || x + half > width - 4) x = 2 * tag.x - x;
    const y = Math.max(55, tag.y - 20 * age);
    ctx.globalAlpha = clamp((0.88 - age) / 0.28, 0, 1);
    ctx.strokeStyle = '#170e0c';
    ctx.fillStyle = e.team ? '#fff2ac' : '#ff927b';
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  // Small, short-lived chips fly off the contact point of each tool.
  function workChips(e, g) {
    if (e.cargo || e.moving || (e.order !== 'build' && e.order !== 'gather')) return;
    const hammer = e.order === 'build',
      ore = e.source === 'mine';
    const t = (g.time - e.attackTime - (hammer ? 0.24 : ore ? 0.33 : 0.31)) / 0.36;
    if (t < 0 || t > 1) return;
    const x = e.x + 0.98 * Math.sin(e.angle),
      z = e.z + 0.98 * Math.cos(e.angle);
    const colors = hammer ? ['#ffc85a', '#ffe1a2'] : ore ? ['#ffcf59', '#c49b5d'] : ['#c09250', '#f7d396'];
    ctx.save();
    ctx.globalAlpha = 1 - t * t;
    for (let i = 0; i < 6; i++) {
      const angle = 2.4 * i + e.id + e.attackTime;
      const r = (0.51 + 0.14 * (i % 3)) * t;
      const y = (hammer ? 0.95 : ore ? 0.27 : 0.62) * (1 - t) + (1.25 + (i % 3) * 0.66) * t * (1 - t);
      const p = screen({ x: x + Math.sin(angle) * r, z: z + Math.cos(angle) * r }, y);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(angle + t * 7);
      ctx.fillStyle = colors[i % 2];
      ctx.fillRect(-1, -1, Math.max(1.6, px * 0.035), Math.max(2.4, px * (ore ? 0.055 : 0.103)));
      ctx.restore();
    }
    ctx.restore();
  }
  function indicators(g, pick, ids, showLife, plan) {
    const leaders = [];
    plates.length = 0;
    const occlusion = mission && !mission.hidden ? mission.getBoundingClientRect() : null;
    for (const e of g.entities) {
      if (!models.get(e.id)?.obj.visible) continue;
      embers(e, g);
      const chosen = ids.includes(e.id),
        hero = e.kind === 'hero',
        over = pick === e;
      if (chosen && e.team === 0 && ids.length === 1) rangeGuide(g, e.kind, e);
      if (chosen || over || hero) {
        if (chosen && e.rally) {
          const a = screen(e),
            b = screen(e.rally);
          ctx.save();
          ctx.setLineDash([4, 5]);
          ctx.strokeStyle = '#ecffb4';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.restore();
          ring(e.rally, 0.55, '#fff484');
        }
      }
      if (e.kind === 'worker') workChips(e, g);
      if (e.stun > g.time) {
        const p = screen(e, heightOf(g, e) * 0.86);
        ctx.save();
        ctx.fillStyle = '#fff3a6';
        ctx.shadowColor = '#ff8a1d';
        ctx.shadowBlur = 5;
        for (let i = 0; i < 3; i++) {
          const a = g.time * 4 + (i * tau) / 3,
            size = clamp(px * 0.074, 2, 6);
          const x = p.x + Math.cos(a) * e.r * px * 0.93,
            y = p.y + Math.sin(a) * e.r * px * 0.28;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const r = k % 2 ? size * 0.32 : size;
            ctx.lineTo(x + Math.cos((k * tau) / 8) * r, y + Math.sin((k * tau) / 8) * r);
          }
          ctx.fill();
        }
        ctx.restore();
      } else if (
        e.slow > g.time ||
        e.haste > g.time ||
        e.gallop > g.time ||
        e.weak > g.time ||
        (e.ward > g.time && e.shield > 0)
      ) {
        const color =
          e.weak > g.time
            ? '#d87aff'
            : e.gallop > g.time
              ? '#ffcf58'
              : e.slow > g.time
                ? '#b2a4ff'
                : '#86eafe';
        ctx.save();
        for (let i = 0; i < 5; i++) {
          const angle = (i * tau) / 5 + g.time * 2;
          const t = (g.time * 1.35 + i * 0.4) % 1;
          const p = screen(
            { x: e.x + Math.cos(angle) * e.r, z: e.z + Math.sin(angle) * e.r },
            0.11 + t * 0.9,
          );
          ctx.fillStyle = color;
          ctx.globalAlpha = Math.sin(Math.PI * t);
          ctx.fillRect(p.x, p.y, 2, 5);
        }
        ctx.restore();
      }
      if (e.chainAnchor || e.boundDragon) continue;
      if (
        !showLife &&
        !e.storyRole &&
        !e.fountain &&
        !over &&
        !hero &&
        e.kind !== 'ashwing' &&
        e.progress === 1 &&
        !e.queue.length &&
        e.hp === e.maxHp
      )
        continue;
      if ((e.kind === 'wood' || e.kind === 'mine') && !over && !chosen) continue;
      const p = screen(e, heightOf(g, e) * (0.16 + 0.84 * e.progress));
      if (hero || e.kind === 'ashwing') {
        const foot = screen(e);
        if (foot.x < -10 || foot.x > width + 10 || foot.y < 0 || p.y >= height) continue;
        const inset = e.kind === 'ashwing' ? 100 : 68;
        const y = clamp(p.y - 8, 70, height - 10);
        const edge = occlusion && y < occlusion.bottom + 24 ? occlusion.left - 4 : width;
        leaders.push({ e, x: clamp(p.x, inset, Math.max(inset, edge - inset)), y, crown: p });
      } else {
        vitals(e, p.x, p.y - (e.speed ? 8 : 3));
      }
    }
    // Keep hero and boss plates apart, including when fighting at a viewport edge.
    leaders.sort((a, b) => a.y - b.y);
    for (let i = leaders.length - 2; i >= 0; i--) {
      const rear = leaders[i];
      for (let j = i + 1; j < leaders.length; j++) {
        const front = leaders[j];
        const boss = rear.e.kind === 'ashwing' || front.e.kind === 'ashwing';
        if (Math.abs(rear.x - front.x) < (boss ? 149 : 108)) {
          rear.y = Math.min(rear.y, front.y - (boss ? 42 : 35));
        }
      }
    }
    const nudge = Math.max(0, 68 - Math.min(68, ...leaders.map((l) => l.y)));
    for (const leader of leaders) {
      leader.y += nudge;
      if (Math.abs(leader.crown.x - leader.x) > 24 || leader.crown.y - leader.y > 47) {
        ctx.save();
        ctx.strokeStyle = personal(leader.e) ? '#68ffeec9' : '#ffeac082';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leader.x, leader.y + 5);
        ctx.lineTo(leader.crown.x, leader.crown.y + 5);
        ctx.stroke();
        ctx.restore();
      }
      const tag =
        leader.e.kind === 'ashwing'
          ? dragonPlate(ctx, leader.e, g.time, leader.x, leader.y)
          : vitals(leader.e, leader.x, leader.y);
      if (leader.e.kind === 'hero') {
        plates.push({ ...tag, e: leader.e, w: Math.max(68, tag.w) });
        if (personal(leader.e)) {
          // The gold chevron stays visible even through overlapping spell effects.
          ctx.save();
          ctx.translate(tag.x, tag.y - 17);
          ctx.fillStyle = '#75ffec';
          ctx.strokeStyle = '#291c0c';
          ctx.lineWidth = 4;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-13, -8);
          ctx.lineTo(0, -5);
          ctx.lineTo(13, -8);
          ctx.lineTo(0, 1);
          ctx.closePath();
          ctx.stroke();
          ctx.strokeStyle = '#ffe499';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fill();
          ctx.restore();
        }
      }
      damageNumber(
        leader.e,
        g.time,
        tag,
        leaders.find((l) => l !== leader),
      );
    }
    function vitals(e, center, row) {
      const hero = e.kind === 'hero',
        over = pick === e;
      const w = Math.round(clamp(e.r * px * 2, hero ? 54 : 29, hero ? 68 : 92)),
        x = Math.round(center - w / 2),
        y = Math.round(row);
      const color = teamColors[e.team];
      bar(x, y, w, e.hp / e.maxHp, personal(e) ? '#4ff3ce' : e.team === 0 ? '#81d53a' : color);
      const lag = clamp(1.42 - (g.time - e.hitTime) * 2.6, 0, 1);
      if (lag > 0 && e.hitLoss) {
        ctx.fillStyle = '#ffe49b';
        ctx.fillRect(
          x + (w * e.hp) / e.maxHp,
          y,
          w * Math.min(1 - e.hp / e.maxHp, (lag * e.hitLoss) / e.maxHp),
          4,
        );
      }
      if (e.ward > g.time && e.shield > 0) bar(x, y - 4, w, e.shield / 150, '#98f4ff', 2);
      if (hero) bar(x, y + 5, w, e.mana / e.maxMana, '#66baff', 3);
      if (e.progress < 1 || e.queue.length)
        bar(x, y + 6, w, e.progress < 1 ? e.progress : e.queue[0].progress, '#ffdd70');
      if (over || hero || e.storyRole || e.fountain) {
        const names = {
          courier: 'Bookkeeper',
          porter: 'Porter',
          stockade: 'Prison gate',
          jailer: 'Jailer',
          baron: 'Baron Voss',
          pip: 'Pip',
          mia: 'Mia',
        };
        const name = e.fountain
          ? 'Life fountain'
          : (names[e.storyRole] ??
            (e.summon
              ? summonTypes[e.summon]
              : hero
                ? heroes[e.champion ?? g.sides[e.team].hero].name + '  ' + e.level
                : e.kind === 'keep' && g.sides[e.team].tier > 1
                  ? defs[trees[g.sides[e.team].race].ages[g.sides[e.team].tier - 2]].name
                  : definition(g.sides[e.team]?.race, e.kind).name));
        const hint = over ? gestures[plan] : '';
        const text =
          e.stun > g.time
            ? 'Stunned'
            : e.silenced > g.time
              ? 'Silence'
              : hint
                ? plan === 'mine' || plan === 'chop'
                  ? hint
                  : hint + ' · ' + name
                : name;
        return label(
          text,
          clamp(center, 68, width - 68),
          clamp(y - 5, 58, height - 8),
          (over && commandColor[plan]) || '#fff1c6',
        );
      }
    }
  }
  // Each ember follows its own arc. The building's health determines how
  // many fires are active, so damage remains visible with bars hidden.
  function embers(e, g) {
    const furnace = e.kind === 'keep' && g.sides[e.team]?.race === 2;
    if (!defs[e.kind].building || e.progress < 1) return;
    const fires = e.hp < e.maxHp * 0.35 ? 4 : e.hp < e.maxHp * 0.65 ? 2 : furnace ? 1 : 0;
    if (!fires) return;
    ctx.save();
    for (let i = 0; i < fires; i++) {
      const a = i * 2.4,
        d = i ? e.r * 0.64 : 0;
      const p = screen(
        { x: e.x + Math.sin(a) * d, z: e.z + Math.cos(a) * d },
        heightOf(g, e) * (i ? 0.49 : furnace ? 0.96 : 0.74),
      );
      const size = px * (i ? 0.41 : furnace ? 0.39 : 0.59);
      for (let j = 0; j < 6; j++) {
        const t = (g.time * 0.38 + j / 6) % 1;
        const x = p.x + size * (t * 0.64 + Math.sin(j * 2 + t * 2) * 0.3),
          y = p.y - (0.55 + t * 2.6) * size;
        ctx.fillStyle = 'rgba(32,27,31,' + (furnace ? 0.23 : 0.16) * (1 - t) + ')';
        ctx.beginPath();
        ctx.arc(x, y, size * (0.22 + 0.53 * t), 0, tau);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
      const radius = size * (1 + 0.1 * Math.sin(g.time * 7));
      const light = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      light.addColorStop(0, '#ffae308f');
      light.addColorStop(1, '#ff510100');
      ctx.fillStyle = light;
      ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
      for (let j = 0; j < 9; j++) {
        const t = (g.time * 0.95 + j * 0.36) % 1;
        ctx.fillStyle = t < 0.3 ? '#ffe891aa' : '#ffa34199';
        ctx.fillRect(
          p.x + size * (Math.sin(j * 2) * 0.5 + 0.2 * t),
          p.y - t * size * 1.7,
          (1 - t) * 2.8,
          (1 - t) * 5,
        );
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }

  function effects(g, events) {
    for (const f of events) {
      const t = clamp((g.time - f.start) / f.duration, 0, 1),
        r = f.radius;
      if (!['ring', 'burst', 'heal'].includes(f.kind)) {
        drawBattle(ctx, f, g.time, px, screen, models);
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 1 - t;
        const radius = r * (0.2 + 0.8 * Math.sqrt(t));
        if (f.kind === 'ring') ring(f, radius, f.color, 1.4);
        else {
          const p = screen(f, 0.09),
            extent = Math.max(1, px * radius);
          const wash = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, extent);
          wash.addColorStop(0, f.color + '56');
          wash.addColorStop(0.57, f.color + '22');
          wash.addColorStop(1, f.color + '00');
          ctx.fillStyle = wash;
          ctx.fillRect(p.x - extent, p.y - extent, 2 * extent, 2 * extent);
        }
        for (let i = 0; i < (r >= 2 ? 28 : 7); i++) {
          const a = i * 2.4,
            s = r * Math.sqrt(t) * (0.38 + (0.62 * ((i * 7) % 11)) / 10);
          const b = screen(
            { x: f.x + Math.cos(a) * s, z: f.z + Math.sin(a) * s },
            (f.kind === 'heal' ? 3 * t : Math.sin(t * 3.14)) * (1 + (i % 3) * 0.45),
          );
          ctx.fillStyle = f.color;
          const size = (0.9 + 0.77 * (i % 3)) * (1.12 - t);
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, size, size * (f.kind === 'heal' ? 1.8 : 2.75), a + 1.57, 0, tau);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }
  function orderFeedback(g, hint) {
    if (!marker) return;
    const t = (g.time - marker.at) / 0.87;
    if (t >= 1) {
      marker = null;
      return;
    }
    const dest = screen(marker);
    ctx.save();
    ctx.globalAlpha = Math.min(1, 2.1 * (1 - t));
    ctx.strokeStyle = marker.color;
    ctx.lineWidth = 1.4;
    ctx.shadowColor = '#120f09';
    ctx.shadowBlur = 3;
    if (marker.from && t < 0.7) {
      const from = screen(marker.from);
      ctx.save();
      ctx.globalAlpha *= 0.64 * (1 - t / 0.7);
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = -t * 46;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(dest.x, dest.y);
      ctx.stroke();
      ctx.restore();
    }
    const r = (12 + 13 * (1 - t) ** 3) / px;
    ring(marker, r, marker.color, 2);
    ring(marker, r * 0.53, marker.color, 1.5, marker.color + '46');
    if (marker.label && !hint) {
      label(marker.label, clamp(dest.x, 64, width - 64), clamp(dest.y - 24, 60, height - 22), marker.color);
    }
    ctx.restore();
  }
  // A small destination reticle only appears where the main click would move.
  function reticle(pointer) {
    ctx.save();
    ctx.translate(pointer.x, pointer.y);
    ctx.scale(1, angleScale);
    ctx.strokeStyle = '#c7ff99';
    ctx.shadowColor = '#102005';
    ctx.shadowBlur = 2;
    ctx.lineWidth = 1.9;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.arc(0, 0, 11, -0.44, 0.44);
      ctx.stroke();
    }
    ctx.restore();
  }
  function frame(g, ui, radar, displayTime = movement.present(g)) {
    resize();
    if (game !== g) {
      for (const m of models.values()) scene.remove(m.obj, m.base, m.marker);
      models.clear();
      plates.length = 0;
      game = g;
      marker = null;
    }
    camera.position.set(v.x, 46 * angleScale, v.z + 46 * vertical);
    camera.lookAt(v.x, 0, v.z);
    sun.position.set(v.x - 37, 62, v.z + 28);
    sun.target.position.set(v.x, 0, v.z);
    const protectedAreas = renderEntities(g, displayTime);
    trading.render(g);
    const pointer = ui.pointer,
      mode = ui.mode,
      point = pointer && world(pointer);
    if (ghost) ghost.visible = false;
    if (point && mode?.action === 'build') {
      if (ghost?.name !== mode.kind || ghost.userData.race !== g.sides[0].race) {
        if (ghost) scene.remove(ghost);
        ghost = makeModel(mode.kind, 0, g.sides[0].race);
        ghost.name = mode.kind;
        ghost.userData.race = g.sides[0].race;
        scene.add(ghost);
      }
      ghost.visible = true;
      ghost.position.set(point.x, 0.1, point.z);
    }
    const hit = ui.drag?.pan || ui.drag?.select || mode?.action === 'build' ? null : pick(pointer);
    const over = !mode && (g.lanes || g.story) && hit?.team === 0 && !personal(hit) ? null : hit;
    const trade = trading.project(
      mode || ui.drag ? null : pointer,
      px,
      width,
      height,
      over,
      protectedAreas,
      g,
    );
    const plan =
      pointer && !trade && !mode && !ui.drag
        ? clickPlan(selection(g, ui.ids), over, ui.smart && !pointer.inspect)
        : null;
    for (const e of g.entities) {
      const m = models.get(e.id);
      if (m?.obj.visible)
        markers.update(m.marker, e, displayTime, ui.ids.includes(e.id), e === over, m.obj.position);
    }
    const events = [...g.fx, ...(g.flights || [])].filter(
      (f) => f.start <= g.time && (visible(g, f.x, f.z) || (f.toX != null && visible(g, f.toX, f.toZ))),
    );
    bodies(events, g.time);
    projectiles(events, g.time, models);
    groundEffects(events, g.time);
    renderer.render(scene, camera);
    ctx.clearRect(0, 0, width, height);
    obscure(g);
    if (g.lanes) {
      const base = g.entities.find((e) => e.fountain && e.team === 0);
      if (base) {
        ctx.save();
        ctx.setLineDash([12, 7]);
        ctx.lineDashOffset = -g.time * 7;
        ring(base, 8, '#99f7e692', 1.6, '#54fff309');
        ctx.restore();
        if (g.time < 18 || Math.hypot(v.x - base.x, v.z - base.z) < 9) {
          g.lanes.paths.forEach((path, i) => {
            const point = path[1],
              dx = point.x - base.x,
              dz = point.z - base.z;
            const reach = (i === 1 ? 12.5 : 8.4) / Math.hypot(dx, dz);
            const p = screen({ x: base.x + dx * reach, z: base.z + dz * reach }, 0.16);
            if (p.y > 65 && p.y < height - 30 && p.x > 40 && p.x < width - 40) {
              label(laneNames[i], p.x, p.y, laneColors[i]);
            }
          });
        }
      }
    }
    const cursor = ui.drag?.pan
      ? 'grabbing'
      : mode || plan === 'attack'
        ? 'crosshair'
        : over
          ? 'pointer'
          : 'default';
    if (overlay.style.cursor !== cursor) overlay.style.cursor = cursor;
    const night = clamp(0.5 - 0.75 * Math.cos((g.time * Math.PI) / 90), 0, 1);
    if (night > 0) {
      ctx.fillStyle = 'rgba(21,37,88,' + night * 0.31 + ')';
      ctx.fillRect(0, 0, width, height);
    }
    if (plan === 'move' && !marker) reticle(pointer);
    for (const [i, site] of (g.objectives?.sites || []).entries()) {
      if (!beacons[i]?.visible || !visible(g, site.x, site.z)) continue;
      const p = screen(site, 4.12);
      if (
        !protectedAreas.some(
          (a) => Math.abs(p.x - a.x) < a.half + 55 && p.y > a.top - 14 && p.y < a.bottom + 18,
        )
      )
        sitePlate(ctx, site, p, width, height);
    }
    drawFields(ctx, g, px, screen, (e) => known(g, e));
    if (g.story?.chains) drawChains(ctx, g, screen);
    // Keep danger telegraphs readable above overlapping spell effects.
    effects(g, events);
    for (const e of g.entities) {
      const mark = e.tremor;
      if (!mark || !visible(g, mark.x, mark.z)) continue;
      const phase = clamp((g.time - mark.start) / (mark.at - mark.start), 0, 1);
      if (e.kind === 'ashwing') {
        drawBlast(ctx, screen(mark, 0.08), mark.radius * px, angleScale, phase, mark.heavy);
        continue;
      }
      ctx.save();
      ring(mark, mark.radius, '#5c0f09', 5, '#e22e1933');
      ring(mark, mark.radius, '#ffad64', 2);
      ctx.setLineDash([9, 4]);
      ring(mark, mark.radius * phase, '#ffed9b', 2.5, '#ff4d252b');
      ctx.restore();
    }
    if (!mode) trading.draw(trade);
    indicators(g, over, ui.ids, ui.showLife, plan);
    orderFeedback(g, mode || (over && gestures[plan]));
    if (point && mode?.action === 'build') {
      const error = canBuild(g, mode.kind, point.x, point.z);
      const color = error ? '#ff684f' : '#7eff98';
      rangeGuide(g, mode.kind, point);
      ring(point, defs[mode.kind].r, color, 3, color + '44');
      if (error) label(error, pointer.x, pointer.y - 26, '#ffba94');
    }
    if (point && mode?.action === 'cast') {
      const h = g.entities.find((e) => !e.team && !e.companion && e.kind === 'hero');
      if (h) {
        const a = spells[g.sides[0].hero][mode.slot];
        ring(h, a.range, '#fff8cb', 1.5);
        const aim = over?.speed ? over : point;
        const dist = Math.hypot(aim.x - h.x, aim.z - h.z);
        const valid =
          mode.kind !== 'lock' ||
          (aim.speed &&
            (a.effect === 'aegis' || a.effect === 'icepalace' ? aim.team === h.team : aim.team !== h.team));
        const color = !valid || dist > a.range ? '#fd796b' : '#90fffc';
        if (mode.kind === 'line' && dist > 0.1) {
          const width = a.effect === 'polarstorm' ? 1.5 : 0.9;
          const dx = (width * (aim.z - h.z)) / dist,
            dz = (-width * (aim.x - h.x)) / dist;
          ctx.beginPath();
          for (const [i, [p, k]] of [
            [h, 1],
            [aim, 1],
            [aim, -1],
            [h, -1],
          ].entries()) {
            const q = screen({ x: p.x + dx * k, z: p.z + dz * k });
            if (i) ctx.lineTo(q.x, q.y);
            else ctx.moveTo(q.x, q.y);
          }
          ctx.closePath();
          ctx.fillStyle = color + '47';
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = color;
          ctx.stroke();
        }
        if (!['wildhunt', 'bloodmoon'].includes(a.effect))
          ring(aim, a.effect === 'polarstorm' ? 1.5 : a.radius, color, 2, color + '31');
        if (mode.kind === 'lock' && aim.speed) ring(aim, aim.r + 0.28, color, 3);
        if (dist > a.range || !valid)
          label(
            !valid ? 'Choose a valid unit.' : 'Target is out of range.',
            pointer.x,
            pointer.y - 24,
            '#ffb18c',
          );
      }
    }
    if (ui.drag?.select && pointer) {
      const { x, y } = ui.drag;
      ctx.fillStyle = '#79fcd520';
      ctx.strokeStyle = '#a1ffbf';
      ctx.lineWidth = 1;
      ctx.fillRect(x, y, pointer.x - x, pointer.y - y);
      ctx.strokeRect(x, y, pointer.x - x, pointer.y - y);
    }
    if (g.story?.waypoint && !ui.mode) {
      const goal = g.story.waypoint,
        p = screen(goal),
        pulse = Math.sin(g.time * 3.4);
      const edge = p.x < 24 || p.x > width - 24 || p.y < 80 || p.y > height - 32;
      const dx = p.x - width / 2,
        dy = p.y - height / 2;
      const t = Math.min(
        (width / 2 - 35) / Math.max(1, Math.abs(dx)),
        (height / 2 - 82) / Math.max(1, Math.abs(dy)),
        1,
      );
      const x = edge ? width / 2 + t * dx : p.x,
        y = edge ? height / 2 + t * dy : p.y - 45 - 4 * pulse;
      if (!edge) ring(goal, 1.6 + pulse * 0.12, '#ffe389', 2, '#ffc45718');
      ctx.save();
      ctx.translate(x, y);
      if (edge) ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
      ctx.shadowColor = '#3d2200';
      ctx.shadowBlur = 5;
      ctx.strokeStyle = '#ffde8e';
      ctx.lineWidth = 2;
      ctx.fillStyle = '#3a2609e8';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(-10, -1);
      ctx.lineTo(0, -12);
      ctx.lineTo(10, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffdf7d';
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.lineTo(0, 5);
      ctx.lineTo(4, -2);
      ctx.fill();
      ctx.restore();
    }
    if (radar) drawMap(g, v, ui.ids);
  }
  return {
    frame,
    movement,
    bounds: () => ({ ...v }),
    screen,
    world,
    pick,
    tradeAt: (p) => trading.hit(p, pick(p)),
    center,
    pan,
    wheel,
    inView: (p) => Math.abs(p.x - v.x) < v.w / 2 && Math.abs(p.z - v.z) < v.h / 2,
    reset(p, match) {
      loadWorld(match);
      resize();
      setZoom(width < 610 ? 1.16 : 0.73);
      center(p);
    },
    mark(p, action, units) {
      const lead = units[0];
      marker = {
        x: p.x,
        z: p.z,
        at: game.time,
        color: commandColor[action] || '#99daff',
        label: gestures[action],
        from: lead?.speed ? { x: lead.x, z: lead.z } : null,
      };
    },
  };
}
