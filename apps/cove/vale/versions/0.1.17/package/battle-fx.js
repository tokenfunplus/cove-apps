import * as T from './three.js';
import { projectileOrigin } from './projectiles.js';
import { drawSpell } from './spells-fx.js';

const tau = Math.PI * 2;
const sat = (n) => Math.min(1, Math.max(0, n));
const at = (p, a, d) => ({ x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d });
const noise = (i) => {
  const x = Math.sin(i * 77.87) * 32156.88;
  return x - Math.floor(x);
};
const point = new T.Vector3();
const copper = '#ff9841';

// Material swaps are shared by every copy. The short emissive response
// catches the whole silhouette without washing the terrain in white.
const palette = new WeakMap();
export function hitLight(m, e, now) {
  const age = now - (e.hitTime ?? -10);
  const flash = age < 0.067 ? (e.blockTime === e.hitTime ? 3 : 2) : age < 0.14 ? 1 : 0;
  if ((m.flash || 0) === flash) return;
  m.flash = flash;
  m.obj.traverse((part) => {
    if (!part.isMesh) return;
    let mats = palette.get(part.material);
    if (!mats) {
      const original = part.material;
      mats = [original];
      for (const tint of [0x582210, 0xb96738, 0x398bb4]) {
        const copy = original.clone();
        copy.onBeforeCompile = original.onBeforeCompile;
        copy.emissive.setHex(tint);
        mats.push(copy);
      }
      for (const mat of mats) palette.set(mat, mats);
    }
    part.material = mats[flash];
  });
}

// Keep the animated footprint on the terrain so units occlude the runes.
// Each canvas is reused by the next spell, including after restarting.
export function makeSpellGround(scene) {
  const pool = [];
  function make() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = T.LinearFilter;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 2;
    scene.add(mesh);
    const layer = { mesh, tex, ctx: canvas.getContext('2d') };
    pool.push(layer);
    return layer;
  }
  return (events, time) => {
    let i = 0;
    for (const f of events) {
      if (f.kind !== 'spell' || i >= 8) continue;
      const layer = pool[i] || make(),
        { mesh, tex, ctx } = layer;
      const size = f.radius * 2.8;
      mesh.position.set(f.x, 0.071 + i * 0.001, f.z);
      mesh.scale.set(size, size, 1);
      mesh.visible = true;
      i++;
      if (layer.f === f && layer.time === time) continue;
      ctx.clearRect(0, 0, 512, 512);
      drawSpell(ctx, f, (time - f.start) / f.duration, 512 / size, () => ({ x: 256, y: 256 }), 'ground');
      tex.needsUpdate = true;
      layer.f = f;
      layer.time = time;
    }
    for (; i < pool.length; i++) pool[i].mesh.visible = false;
  };
}

function glow(c, x, y, r, color, strength) {
  if (!(r > 0.01)) return;
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, '#fffbdc');
  light.addColorStop(0.24, color + 'cc');
  light.addColorStop(1, color + '00');
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha *= sat(strength);
  c.fillStyle = light;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function wedge(c, x, y, a, l, w, color) {
  const dx = Math.cos(a),
    dy = Math.sin(a);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - dy * w, y + dx * w);
  c.lineTo(x + dx * l, y + dy * l);
  c.lineTo(x + dy * w, y - dx * w);
  c.closePath();
  c.fill();
}
function impact(c, f, t, px, screen) {
  const { angle: a, force: k, surface } = f,
    block = surface === 'shield';
  const p = screen(
    at(f, a, 0.63 * f.radius),
    f.unit === 'wolf' ? 0.69 : Math.min(1.75, 0.58 + 0.8 * f.radius),
  );
  const r = px * (0.53 + k * 0.72);
  const flash = sat(1 - t * 3.2);
  glow(c, p.x, p.y, r * flash, f.color, 0.94);
  c.globalCompositeOperation = 'lighter';
  const dir = Math.atan2(0.669 * Math.cos(a), Math.sin(a));
  if (block) {
    c.strokeStyle = '#9effff';
    c.lineWidth = 2;
    c.globalAlpha = 1 - t;
    c.beginPath();
    c.arc(p.x, p.y, r * (0.38 + 0.3 * t), dir + 0.65, dir + tau - 0.65);
    c.stroke();
  }
  for (let i = 0; i < 7 + 6 * k; i++) {
    const seed = f.target + f.start * 7 + i * 1.53;
    const theta = dir + (noise(seed) - 0.5) * 4.78;
    const h = r * (0.34 + 0.92 * noise(seed + 0.1));
    const d = h * (1 - (1 - t) ** 2);
    c.globalAlpha = sat(1.24 - 1.42 * t);
    const color = i % 3 ? f.color : '#fff6d1';
    if (flash > 0) wedge(c, p.x, p.y, theta, h * (0.31 + 0.46 * flash), (0.014 + 0.028 * flash) * r, color);
    wedge(
      c,
      p.x + Math.cos(theta) * d,
      p.y + Math.sin(theta) * d + t * t * r * 0.66,
      theta + 0.21 * t,
      0.21 * h * (1 - t),
      Math.max(0.48, 0.021 * r * (1 - t)),
      color,
    );
  }
}
function dust(c, f, t, px, screen) {
  const elapsed = t * f.duration - ({ wolf: 0.44, golem: 0.63, siege: 0.4 }[f.unit] ?? 0.56);
  if (elapsed < 0 || elapsed > 0.52) return;
  const u = elapsed / 0.52;
  for (let i = 0; i < 9; i++) {
    const seed = f.body.id + i;
    const p = screen(at(f, i * 2.4, (0.28 + noise(seed)) * (u + 0.28)), u * 0.42);
    const r = px * (0.19 + 0.27 * u) * (0.66 + noise(seed + 0.5));
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, '#dfbd89');
    g.addColorStop(1, '#98734800');
    c.fillStyle = g;
    c.globalAlpha = 0.48 * (1 - u);
    c.fillRect(p.x - r, p.y - r, r * 2, r * 2);
  }
}

function trail(c, m, time, offhand, px, screen, color) {
  if (!m?.obj.visible || !m.obj.userData.tip) return;
  const tip = m.obj.userData.tip(point, offhand);
  const name = offhand ? 'leftEdge' : 'edge';
  const path = (m[name] ??= []);
  if (path.at(-1)?.time !== time) path.push({ x: tip.x, y: tip.y, z: tip.z, time });
  while (path.length && time - path[0].time > 0.126) path.shift();
  if (path.length < 2) return;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (let i = 1; i < path.length; i++) {
    const p = screen(path[i - 1], path[i - 1].y),
      q = screen(path[i], path[i].y);
    c.globalAlpha = 0.16 + 0.74 * sat(1 - (time - path[i - 1].time) * 8);
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(q.x, q.y);
    c.strokeStyle = color + '70';
    c.lineWidth = 0.115 * px;
    c.stroke();
    c.strokeStyle = '#fff7c6';
    c.lineWidth = 0.03 * px;
    c.stroke();
  }
}

// Read the attack on the way in. Use the same flight path and landing
// time as damage resolution, including for a moving locked target.
function spellMissile(c, f, t, px, pos, p, a) {
  const name = f.effect;
  if (['spark', 'fork', 'stormfang', 'tempest', 'sunray'].includes(name)) {
    const seed = Math.floor(16 * t);
    c.beginPath();
    for (let i = 0; i <= 13; i++) {
      const v = i / 13,
        u = t * v,
        o = pos(u);
      const d = px * (noise(seed * 11 + i) - 0.5) * Math.sin(Math.PI * v) * (name === 'sunray' ? 0.08 : 0.95);
      c.lineTo(o.x - Math.sin(a) * d, o.y + Math.cos(a) * d);
    }
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (const [color, w] of [
      [f.color + '50', 0.31],
      [f.color, 0.11],
      ['#fffeed', 0.049],
    ]) {
      c.strokeStyle = color;
      c.lineWidth = Math.max(1, w * px);
      c.stroke();
    }
    glow(c, p.x, p.y, px * 0.68, f.color, 1);
    return true;
  }
  if (['frost', 'breath', 'hailstone', 'pike', 'harpoon', 'rain', 'volley'].includes(name)) {
    c.translate(p.x, p.y);
    c.rotate(a);
    c.scale(px, px);
    const bow = name === 'volley' || name === 'rain';
    for (let i = bow ? -1 : 0; i <= (bow ? 1 : 0); i++) {
      c.save();
      c.translate(-0.35 * Math.abs(i), i * 0.48);
      c.rotate(i * 0.1);
      glow(c, -0.32, 0, 0.88, f.color, 0.77);
      wedge(c, 0.34, 0, 0, 1.47, 0.22, f.color);
      wedge(c, 0.4, 0, 0, 1.25, 0.084, '#f4feff');
      wedge(c, -0.38, 0, Math.PI, 0.44, 0.23, f.color);
      c.restore();
    }
    return true;
  }
  if (
    [
      'skull',
      'fang',
      'rupture',
      'silk',
      'web',
      'raise',
      'curse',
      'coil',
      'trap',
      'eclipse',
      'fire',
      'nova',
      'brood',
    ].includes(name)
  ) {
    const violet = ['trap', 'eclipse', 'nova', 'fire'].includes(name);
    for (const side of [-1, 1]) {
      c.beginPath();
      for (let j = 0; j <= 16; j++) {
        const u = j / 16,
          o = pos(t * (0.3 + 0.7 * u));
        const bend = Math.sin(Math.PI * u) * Math.sin(u * 7 - t * 11) * px * side * 0.45;
        c.lineTo(o.x - Math.sin(a) * bend, o.y + Math.cos(a) * bend);
      }
      c.strokeStyle = f.color;
      c.lineWidth = 0.066 * px;
      c.stroke();
    }
    glow(c, p.x, p.y, px * 0.89, f.color, 0.78);
    c.translate(p.x, p.y);
    c.scale(px, px);
    c.rotate(t * 6);
    c.fillStyle = violet ? '#180d32' : '#18222b';
    c.strokeStyle = f.color;
    c.lineWidth = 0.06;
    c.beginPath();
    c.arc(0, 0, 0.29, 0, tau);
    c.fill();
    c.stroke();
    for (let j = 0; j < 4; j++) {
      c.rotate(tau * 0.25);
      wedge(c, 0.5, 0, 0, 0.28, 0.09, '#ffffe0');
    }
    return true;
  }
  return false;
}
const muzzle = new WeakMap();
function shot(c, f, t, px, screen, models) {
  const physical = projectileOrigin(f);
  const magic = f.effect || f.weapon === 'bolt';
  const heavy = f.weapon === 'stone';
  const tower = f.unit === 'tower';
  if (!physical && !muzzle.has(f)) {
    const obj = models.get(f.source?.id)?.obj;
    const v = obj?.visible && obj.userData.tip?.(point);
    muzzle.set(f, v ? v.clone() : { x: f.x, z: f.z, y: tower ? 3.24 : 1.3 });
  }
  const b = physical || muzzle.get(f);
  const end = f.effect ? 0.12 : 0.92;
  const pos = (u) =>
    screen(
      { x: b.x + (f.toX - b.x) * u, z: b.z + (f.toZ - b.z) * u },
      b.y * (1 - u) + end * u + Math.sin(u * Math.PI) * (heavy ? 2.7 : magic ? 0.24 : 0.65),
    );
  const p = pos(t),
    q = pos(t - 0.055);
  const a = Math.atan2(p.y - q.y, p.x - q.x);
  if (f.effect && !physical && spellMissile(c, f, t, px, pos, p, a)) return;
  if (physical && f.effect === 'harpoon') {
    c.strokeStyle = '#102334';
    c.lineWidth = 0.085 * px;
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const link = pos((t * i) / 11);
      c.lineTo(link.x, link.y);
    }
    c.stroke();
    c.strokeStyle = '#90e7ff';
    c.lineWidth = 0.047 * px;
    c.setLineDash([0.145 * px, 0.07 * px]);
    c.stroke();
  }
  if (magic || heavy || f.weapon === 'thorn') {
    const color = heavy ? copper : f.color;
    const strength = physical ? (heavy ? 0.14 : 0.28) : 1;
    for (let i = 0; i <= 6; i += physical ? 0.5 : 1) {
      const o = pos(Math.max(0, t - 0.032 * i));
      glow(c, o.x, o.y, px * (0.47 - 0.046 * i), color, strength * (0.72 - 0.083 * i));
    }
  }
  if (magic || physical) return;
  c.translate(p.x, p.y);
  c.rotate(a);
  c.scale(px, px);
  if (heavy) {
    c.fillStyle = '#462318';
    c.beginPath();
    c.arc(0, 0, 0.16, 0, tau);
    c.fill();
    c.fillStyle = '#ec9e52';
    c.fillRect(-0.08, -0.1, 0.14, 0.08);
  } else {
    c.fillStyle = '#24170e';
    c.fillRect(-0.84, -0.028, 0.84, 0.06);
    c.fillStyle = '#f5d896';
    c.fillRect(-0.84, -0.023, 0.82, 0.024);
    wedge(c, -0.05, 0, 0, 0.22, 0.076, '#f7edda');
    wedge(c, -0.63, 0, Math.PI, 0.3, 0.088, f.color);
  }
}
// A heal follows a smooth rising arc. A lightning fork changes shape each
// frame so a player can tell which neighbor was hit by the bounce.
function wildLink(c, f, t, px, screen) {
  const healing = f.kind === 'lifeline';
  const a = screen(f, healing ? 2.13 : 0.97);
  const b = screen({ x: f.toX, z: f.toZ }, 0.9);
  const line = [];
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - t ** 2;
  c.beginPath();
  for (let i = 0; i <= 16; i++) {
    const k = i / 16;
    const n = 4 * k * (1 - k);
    const lift = healing ? 0.61 : noise(i + 19 * Math.floor(8 * t)) * 0.56 - 0.19;
    const x = a.x * (1 - k) + b.x * k;
    const y = a.y * (1 - k) + b.y * k - px * n * lift;
    line.push({ x, y });
    c.lineTo(x, y);
  }
  c.lineJoin = 'round';
  c.strokeStyle = f.color + '65';
  c.lineWidth = px * 0.149;
  c.stroke();
  c.strokeStyle = f.color;
  c.lineWidth = Math.max(1.4, px * 0.043);
  c.stroke();
  const bead = line[Math.floor(t * 16)];
  glow(c, bead.x, bead.y, px * 0.49, f.color, 0.81);
}

function campFire(c, f, t, px, screen) {
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - t * t;
  const base = screen(f, 0.06);
  glow(c, base.x, base.y, px * f.radius, '#ff3604', 0.32);
  for (let i = 0; i < 25; i++) {
    const p = at(f, i * 2.4, f.radius * Math.sqrt(noise(i + 1)) * 0.94);
    const b = screen(p, 0.085);
    const phase = sat((t - 0.17 * noise(3 * i)) * 1.24);
    const rise = Math.sin(Math.PI * phase) * px * (0.38 + 1.02 * noise(i + 4));
    if (rise < 0.02) continue;
    const sway = rise * 0.23 * Math.sin(i + 11 * t),
      w = Math.min(rise * 0.46, px * (0.11 + 0.15 * noise(i + 5)));
    const tip = b.x + 0.28 * rise * Math.cos(i + 7 * t);
    const gradient = c.createLinearGradient(0, b.y, 0, b.y - rise);
    gradient.addColorStop(0, '#ff6c1600');
    gradient.addColorStop(0.18, '#ffd436a6');
    gradient.addColorStop(0.46, '#ff4b158a');
    gradient.addColorStop(1, '#fc401529');
    c.fillStyle = gradient;
    c.beginPath();
    c.moveTo(b.x - w, b.y);
    c.bezierCurveTo(b.x - 1.23 * w - sway, b.y - 0.49 * rise, tip + sway, b.y - 0.43 * rise, tip, b.y - rise);
    c.bezierCurveTo(
      tip + sway + w,
      b.y - 0.52 * rise,
      b.x + 1.52 * w - sway,
      b.y - 0.41 * rise,
      b.x + w,
      b.y,
    );
    c.quadraticCurveTo(b.x, b.y + 0.13 * rise, b.x - w, b.y);
    c.fill();
    glow(c, b.x, b.y, px * 0.49, '#ff6d08', 0.52);
    c.fillStyle = '#ffdf71';
    c.fillRect(tip + sway, b.y - phase * px * (1.28 + noise(i)), 0.042 * px, 0.075 * px);
  }
}
export function drawBattle(c, f, time, px, screen, models) {
  const age = time - f.start,
    t = sat(age / f.duration);
  c.save();
  if (f.kind === 'lifeline' || f.kind === 'fork') wildLink(c, f, t, px, screen);
  else if (f.kind === 'bonfire') campFire(c, f, t, px, screen);
  else if (f.kind === 'spell') drawSpell(c, f, t, px, screen, 'air');
  else if (f.kind === 'shot') shot(c, f, t, px, screen, models);
  else if (f.kind === 'impact') impact(c, f, t, px, screen);
  else if (f.kind === 'fall') dust(c, f, t, px, screen);
  else if (f.kind === 'swing') {
    const hand = f.unit === 'reaver' && age > 0.32;
    if (age > 0.094 && (age < 0.34 || hand))
      trail(c, models.get(f.actor), time, hand, px, screen, f.weapon === 'hammer' ? copper : '#b0ceff');
  } else if (f.kind === 'cast') {
    const m = models.get(f.actor);
    const v = m?.obj.userData.tip?.(point);
    const p = v ? screen(v, v.y) : screen(f, 1.8);
    glow(c, p.x, p.y, px * (0.2 + 0.68 * t), f.color, t);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + 4 * t,
        r = (1 - t) * px;
      wedge(c, p.x + r * Math.cos(a), p.y + r * Math.sin(a), a, 0.19 * px, 0.027 * px, f.color);
    }
  }
  c.restore();
}
