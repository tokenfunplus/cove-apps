const clamp = (n) => Math.min(1, Math.max(0, n));

// The inflated mesh is centered and fitted to the entire drawing. Work in
// paper coordinates so pulling one ear doesn't lift the eyes on the face.
export function paperFrame(strokes) {
  let left = 1,
    top = 1,
    right = 0,
    bottom = 0;
  for (const line of strokes)
    for (const [x, y] of line) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  return {
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
    unit: Math.min(2.92 / (right - left), 3.3 / (bottom - top)),
  };
}

export function movePins(before, after, grip, tip, reach) {
  const a = paperFrame(before),
    b = paperFrame(after);
  const originals = new Map(),
    moved = new Map();
  function project(from, to, start, end, cache, inverse) {
    return (pin) => {
      const key = pin.x + ',' + pin.y;
      const previous = cache.get(key);
      if (previous) return { ...pin, ...previous };
      const x = from.cx + pin.x / from.unit,
        y = from.cy - pin.y / from.unit;
      const u = clamp(Math.hypot(x - start[0], y - start[1]) / (reach * 0.8));
      const weight = 1 - u * u * (3 - 2 * u);
      const p = {
        x: (x + (end[0] - start[0]) * weight - to.cx) * to.unit,
        y: (to.cy - y - (end[1] - start[1]) * weight) * to.unit,
      };
      // A pin added later can still be mapped back. Existing pins undo
      // exactly, even when the seam has been pulled back over itself.
      cache.set(key, p);
      inverse.set(p.x + ',' + p.y, { x: pin.x, y: pin.y });
      return { ...pin, ...p };
    };
  }
  return {
    forward: project(a, b, grip, tip, moved, originals),
    reverse: project(b, a, tip, grip, originals, moved),
  };
}
const rounded = (n) => Math.round(clamp(n) * 10000) / 10000;

// Test segments, including the closing edge. The last stroke was drawn
// on top, so it wins a tie at a crossing.
export function nearestEdge(strokes, [x, y], tolerance) {
  let best = tolerance * tolerance;
  let hit = null;
  strokes.forEach((path, index) => {
    for (let i = 0; i < path.length; i++) {
      const [a, b] = path[i];
      const [c, d] = path[(i + 1) % path.length];
      const u = c - a,
        v = d - b;
      const t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1));
      const px = a + t * u,
        py = b + t * v;
      const distance = (x - px) ** 2 + (y - py) ** 2;
      if (distance > best) continue;
      best = distance;
      hit = { index, segment: i, t, point: [px, py] };
    }
  });
  return hit;
}

// Measure along the seam rather than across the paper. Two ears can
// nearly touch while remaining far apart along the same outline.
export function createTug(strokes, { index, segment, t, point }, radius = 0.24) {
  const path = strokes[index];
  const samples = [{ p: path[0], s: 0 }];
  let length = 0;
  for (let i = 0; i < path.length; i++) {
    const p = path[(i + 1) % path.length];
    length += Math.hypot(p[0] - path[i][0], p[1] - path[i][1]);
    samples.push({ p, s: length });
  }
  if (!length) return () => strokes;
  const reach = Math.min(Math.max(0.01, radius), length / 2);
  let spare = 3000 - strokes.reduce((n, line) => n + line.length, 0);
  const a = samples[segment].s,
    b = samples[segment + 1].s;
  // At the point limit grab the nearer vertex instead of evicting a stroke.
  const center = a + (b - a) * (spare > 0 ? t : Math.round(t));

  // A straight side may have no vertices near the pointer. Split only
  // the affected arc, filling the widest gaps first when space is tight.
  function insert(offset) {
    if (spare <= 0) return;
    const s = (center + offset + length) % length;
    const i = samples.findIndex((q) => q.s >= s);
    if (i <= 0) return;
    const l = samples[i - 1],
      r = samples[i];
    const minGap = offset === 0 ? 0.001 : reach / 32;
    if (s - l.s < minGap || r.s - s < minGap) return;
    const f = (s - l.s) / (r.s - l.s);
    const p = l.p.map((value, axis) => value + f * (r.p[axis] - value));
    samples.splice(i, 0, { p, s, inserted: true });
    spare--;
  }
  insert(0);
  for (let n = 1; n <= 16; n *= 2) {
    for (let j = 1; j <= n; j += 2) {
      insert((reach * j) / n);
      insert((-reach * j) / n);
    }
  }
  samples.pop();
  const weights = samples.map(({ s }) => {
    const d = Math.abs(s - center);
    const u = Math.min(1, Math.min(d, length - d) / reach);
    // Zero slope and curvature at the tip and at both ends of the pull.
    return 1 - u ** 3 * (10 + u * (6 * u - 15));
  });

  // Always start from pointer-down coordinates, even after a long drag.
  return (dx, dy) => {
    dx = clamp(point[0] + dx) - point[0];
    dy = clamp(point[1] + dy) - point[1];
    if (!dx && !dy) return strokes;
    const line = [];
    const same = (a, b) => a && a[0] === b[0] && a[1] === b[1];
    samples.forEach(({ p, inserted }, i) => {
      const w = weights[i];
      const q = w === 0 && !inserted ? p : [rounded(p[0] + w * dx), rounded(p[1] + w * dy)];
      if (!same(line.at(-1), q)) line.push(q);
    });
    if (same(line[0], line.at(-1))) line.pop();
    if (line.length < 3) return strokes;
    const next = strokes.slice();
    next[index] = line;
    return next;
  };
}
