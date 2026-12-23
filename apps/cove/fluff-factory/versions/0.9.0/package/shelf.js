import { featureSize } from './features.js';
import { coats } from './pile.js';
import { validBirth } from './registry.js';

export const palette = new Map([
  ['Vanilla', '#fff2de'],
  ['Peach', '#f5bec0'],
  ['Biscuit', '#cf9867'],
  ['Mint', '#abdaca'],
  ['Lilac', '#c8b9e3'],
  ['Butter', '#ffda80'],
]);

// Ten finished patterns and a draft fit the 256 KiB SQL result limit.
// Store normalized coordinates as four-decimal fixed point numbers.
export const capacity = 10;
export const pinLimit = 20;
const pointLimit = 3000;
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const colors = new Set(palette.values());

function invalid() {
  throw new Error('Invalid saved toy box or draft.');
}

function encodePath(path) {
  const bytes = new Uint8Array(path.length * 4);
  const view = new DataView(bytes.buffer);
  path.forEach(([x, y], i) => {
    view.setUint16(4 * i, Math.round(x * 10000));
    view.setUint16(4 * i + 2, Math.round(y * 10000));
  });
  return btoa(String.fromCharCode(...bytes));
}

function decodeLines(lines, allowEmpty) {
  if (!Array.isArray(lines) || (!allowEmpty && !lines.length) || lines.length > 16) invalid();
  let remaining = pointLimit;
  return lines.map((code) => {
    if (typeof code !== 'string' || code.length > 4 * Math.ceil((remaining * 4) / 3)) invalid();
    const raw = atob(code);
    if (raw.length < 12 || raw.length % 4 || raw.length > remaining * 4) invalid();
    remaining -= raw.length / 4;
    const view = new DataView(Uint8Array.from(raw, (c) => c.charCodeAt(0)).buffer);
    const path = [];
    for (let i = 0; i < raw.length; i += 4) {
      const x = view.getUint16(i),
        y = view.getUint16(i + 2);
      if (x > 10000 || y > 10000) invalid();
      path.push([x / 10000, y / 10000]);
    }
    return path;
  });
}

function readPin(pin) {
  if (!record(pin)) invalid();
  const { kind, x, y, scale, angle } = pin;
  if (
    typeof kind !== 'string' ||
    !Object.hasOwn(featureSize, kind) ||
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(scale) ||
    scale < 0.2 ||
    scale > 2 ||
    (angle !== undefined && !Number.isFinite(angle))
  )
    invalid();
  const result = { kind, x, y, scale };
  if (angle !== undefined) result.angle = angle % 360;
  return result;
}

function packToy({
  name,
  color,
  stuffing,
  fluffy,
  strokes,
  features,
  print,
  accent,
  birth,
  baths,
  secret,
  catches,
}) {
  return {
    name,
    color,
    stuffing,
    fluffy,
    lines: strokes?.map(encodePath),
    features,
    print,
    accent,
    birth,
    baths,
    secret,
    catches,
  };
}

function readToy(row, starter, step) {
  if (!record(row)) invalid();
  const isDraft = step !== undefined;
  const name = typeof row.name === 'string' ? row.name : '';
  const fill = Number.isInteger(row.stuffing) && row.stuffing >= (isDraft ? 0 : 25) && row.stuffing <= 100;
  if (
    isDraft &&
    (!fill ||
      typeof row.name !== 'string' ||
      name.length > 18 ||
      !colors.has(row.color) ||
      typeof row.fluffy !== 'boolean')
  )
    invalid();
  const toy = {
    name: isDraft ? name : name.trim().slice(0, 18) || (starter ? 'Mochi' : 'Puff'),
    color: colors.has(row.color) ? row.color : palette.get('Vanilla'),
    fluffy: row.fluffy === true,
    stuffing: fill ? row.stuffing : 70,
  };
  if (row.secret === true) toy.secret = true;
  if (Number.isSafeInteger(row.baths) && row.baths > 0) toy.baths = row.baths;
  if (Number.isSafeInteger(row.catches) && row.catches > 0) toy.catches = row.catches;
  if (validBirth(row.birth)) {
    const { serial, day, persona, reissued } = row.birth;
    toy.birth = { serial, day, persona, reissued: reissued === true };
  }
  if (starter) {
    // A corrupt shelf missing its starter must not silently discard a pattern.
    if (row.lines !== undefined || row.strokes !== undefined) invalid();
  } else {
    if (coats.includes(row.print)) toy.print = row.print;
    if (colors.has(row.accent)) toy.accent = row.accent;
    toy.strokes = decodeLines(row.lines, step === 'draw');
    if (!Array.isArray(row.features) || row.features.length > pinLimit) invalid();
    toy.features = row.features.map(readPin);
  }
  return toy;
}

export function packShelf(toys, active, sound, language = 'en') {
  return { active, sound, language, toys: toys.map(packToy) };
}

export function readShelf(data) {
  // Early versions stored just the starter's preferences.
  if (data != null && !record(data)) invalid();
  const rows = data?.toys === undefined ? [data ?? {}] : data.toys;
  if (!Array.isArray(rows) || !rows.length || rows.length > capacity + 1) invalid();
  const toys = rows.map((row, i) => ({ ...readToy(row, i === 0), sound: data?.sound === true }));
  return { toys, active: Number.isInteger(data?.active) && toys[data.active] ? data.active : 0 };
}

export function packDraft({ toy, index, step }) {
  return { toy: packToy(toy), index, step };
}

export function readDraft(raw, numberOfToys) {
  if (raw == null) return null;
  const { toy, index, step } = raw;
  if (
    !Number.isInteger(numberOfToys) ||
    numberOfToys < 1 ||
    numberOfToys > capacity + 1 ||
    !Number.isInteger(index) ||
    (index !== -1 && (index < 1 || index >= numberOfToys)) ||
    !['draw', 'stuff', 'face'].includes(step)
  )
    invalid();
  return { toy: readToy(toy, false, step), index, step };
}

// Keep color variants distinguishable at toy-box size without loading
// a second full 3D mesh or storing thumbnail images with the patterns.
function printTile(ctx, toy) {
  if (!toy.print || toy.print === 'solid') return;
  const accent = toy.accent || palette.get('Vanilla');
  ctx.fillStyle = accent;
  if (toy.print === 'fade') {
    const gradient = ctx.createLinearGradient(0, 26, 0, 146);
    gradient.addColorStop(0, toy.color);
    gradient.addColorStop(1, accent);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 172, 172);
  } else if (toy.print === 'stripes') {
    for (let y = 8; y < 172; y += 24) ctx.fillRect(0, y, 172, 10);
  } else {
    const patches = toy.print === 'patches';
    const spacing = patches ? 55 : 24;
    for (let row = 0; row * spacing <= 172; row++) {
      for (let x = ((row % 2) * spacing) / 2; x < 190; x += spacing) {
        ctx.beginPath();
        ctx.ellipse(x, row * spacing, patches ? 29 : 6, patches ? 16 : 6, x, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  }
}

export function drawTile(canvas, toy) {
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.height = 172;
  const pts = toy.strokes.flat();
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs),
    h = Math.max(...ys) - Math.min(...ys);
  const x0 = Math.min(...xs) + w / 2,
    y0 = Math.min(...ys) + h / 2;
  const scale = 140 / Math.max(w, h);
  const outline = new Path2D();
  for (const stroke of toy.strokes) {
    stroke.forEach(([x, y], i) =>
      outline[i ? 'lineTo' : 'moveTo'](86 + (x - x0) * scale, 86 + (y - y0) * scale)
    );
    outline.closePath();
  }
  ctx.strokeStyle = '#b07e58';
  ctx.lineWidth = 3;
  ctx.fillStyle = toy.color;
  ctx.stroke(outline);
  ctx.fill(outline);
  ctx.clip(outline);
  printTile(ctx, toy);
  ctx.strokeStyle = '#9b50364d';
  ctx.lineWidth = 9;
  ctx.setLineDash([4, 5]);
  ctx.stroke(outline);
  ctx.setLineDash([]);
  const unit = scale / Math.min(2.92 / w, 3.3 / h);
  for (const p of toy.features) {
    const [rx, ry] = featureSize[p.kind];
    const colors = {
      bow: '#dc455d',
      star: '#f4b343',
      crown: '#ffb939',
      cherry: '#c63a50',
      flower: '#fff7d0',
      sprout: '#529e6e',
      bandage: '#d58d69',
      heart: '#ed6d6d',
      blush: '#ed8e7d',
      nose: '#ed8e7d',
    };
    ctx.fillStyle = colors[p.kind] || '#593124';
    ctx.beginPath();
    ctx.ellipse(
      86 + p.x * unit,
      86 - p.y * unit,
      rx * p.scale * unit,
      ry * p.scale * unit,
      (-(p.angle || 0) * Math.PI) / 180,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}
