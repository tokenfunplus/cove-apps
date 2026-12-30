import { W, H, starts, prospects } from './map.js';

// Save one bit per two-by-two patch. The sight circles are transient, but
// explored ground and a confirmed keep location survive a retreat or reload.
const patch = 2;
const col = (x) => Math.max(0, Math.min(Math.ceil(W / patch) - 1, Math.floor(x / patch)));
const row = (z) => Math.max(0, Math.min(Math.ceil(H / patch) - 1, Math.floor(z / patch)));
const stride = () => Math.ceil(W / patch / 32);
const index = (x, z) => z * stride() + (x >> 5);
export function explored(g, p) {
  if (!g?.survey) return true;
  const x = col(p.x);
  return !!(g.survey.bits[index(x, row(p.z))] & (1 << (x & 31)));
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const guard = (g) => g.entities.find((e) => e.hp > 0 && e.id === g.survey.guard);
function advance(g, u, order) {
  const s = g.survey;
  const next = prospects
    .filter((p, i) => !(s.checked & (1 << i)))
    .sort((a, b) => distance(u, a) - distance(u, b))[0];
  if (!next || s.keep) {
    s.guard = null;
    order(u, 'defend', null, { ...starts[0] });
    return;
  }
  s.departed = g.time;
  order(u, 'scout', null, { ...next });
}
export function dispatch(g, order) {
  const s = g.survey;
  if (!s || s.keep) return;
  const patrol = guard(g);
  if (patrol?.order === 'scout') {
    order(patrol, 'defend', null, { ...starts[0] });
    s.guard = null;
    return;
  }
  const u = g.entities
    .filter(
      (e) =>
        e.team === 0 &&
        e.hp > 0 &&
        e.speed &&
        e.kind !== 'hero' &&
        e.kind !== 'worker' &&
        !e.expiresAt &&
        !e.summon,
    )
    .sort(
      (a, b) => Number(b.kind === 'guard') - Number(a.kind === 'guard') || b.hp / b.maxHp - a.hp / a.maxHp,
    )[0];
  if (!u) return 'Train a soldier to scout.';
  s.guard = u.id;
  advance(g, u, order);
}
export function survey(g, order, message) {
  if (g.map !== 'wilds') return;
  const s = (g.survey ??= {
    bits: Array(stride() * Math.ceil(H / patch)).fill(0),
    area: 0,
    checked: 0,
    next: 0,
    guard: null,
    keep: false,
  });
  if (g.time < s.next) return;
  s.next = g.time + 0.2;
  const keep = starts[1];
  for (const e of g.entities) {
    if (e.team !== 0 || e.hp <= 0) continue;
    const r = e.progress === 1 ? e.sight : 5;
    if (!s.keep && e.x > W / 2) {
      for (const [i, p] of prospects.entries()) if (distance(e, p) <= r) s.checked |= 1 << i;
    }
    if (!s.keep && distance(e, keep) <= r) {
      s.keep = true;
      message(g, 'Enemy keep spotted! Its position is marked in red.');
    }
    for (let z = row(e.z - r); z <= row(e.z + r); z++) {
      const dx = Math.sqrt(Math.max(0, r * r - ((z + 0.5) * patch - e.z) ** 2));
      for (let x = col(e.x - dx); x <= col(e.x + dx); x++) {
        const bit = 1 << (x & 31),
          i = index(x, z);
        if (!(s.bits[i] & bit)) {
          s.bits[i] |= bit;
          s.area++;
        }
      }
    }
  }
  if (!s.guard) return;
  const u = guard(g);
  if (!u || u.order !== 'scout') {
    if (!u) message(g, 'Scout lost. Send another soldier or explore with your hero.');
    s.guard = null;
    return;
  }
  if (s.keep || u.hp < u.maxHp * 0.38 || g.time - s.departed > 96) {
    s.guard = null;
    order(u, 'defend', null, { ...starts[0] });
    if (!s.keep) message(g, 'Your scout is returning to safety.');
  } else if (
    distance(u, u.dest) <= u.sight ||
    prospects.some((p, i) => p.x === u.dest.x && p.z === u.dest.z && s.checked & (1 << i))
  )
    advance(g, u, order);
}
export const progress = (g) =>
  Math.floor((100 * g.survey.area) / (Math.ceil(W / patch) * Math.ceil(H / patch)));
const canvases = new WeakMap();
export function shroud(g) {
  if (!g.survey) return;
  let c = canvases.get(g);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.ceil(W / patch);
    c.height = Math.ceil(H / patch);
    canvases.set(g, c);
  }
  if (c.area !== g.survey.area) {
    c.area = g.survey.area;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#06111b';
    ctx.fillRect(0, 0, c.width, c.height);
    for (let z = 0; z < c.height; z++)
      for (let x = 0; x < c.width; x++)
        if (g.survey.bits[index(x, z)] & (1 << (x & 31))) ctx.clearRect(x, z, 1, 1);
  }
  return c;
}

export function biome(id, seed) {
  return id === 'wilds' ? ['vale', 'frost', 'cinder'][seed % 3] : id;
}
