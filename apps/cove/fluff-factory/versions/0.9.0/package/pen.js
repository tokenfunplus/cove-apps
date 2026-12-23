import { createTug, nearestEdge, movePins } from './tug.js';

// All paths, including the samples, use the same normalized drawing coordinates.
// The last edge is implicit so an open-ended doodle can still become a pattern.
const maxStrokes = 16;
const maxPoints = 3000;
const maxHistory = 48;
const clamp = (n) => Math.min(1, Math.max(0, n));
const squared = ([x, y], [a, b]) => (x - a) ** 2 + (y - b) ** 2;

function distanceToEdge([x, y], [a, b], [c, d]) {
  const dx = c - a,
    dy = d - b;
  const t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1));
  return (x - a - t * dx) ** 2 + (y - b - t * dy) ** 2;
}

// Iterative Ramer-Douglas-Peucker reduction retains corners, including the ones
// at either end of the closing edge. A long stroke never evicts an earlier one.
function simplify(points, tolerance) {
  const last = points.length - 1;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[last] = 1;
  const stack = [[0, last]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = tolerance * tolerance,
      chosen = -1;
    for (let i = a + 1; i < b; i++) {
      const d = distanceToEdge(points[i], points[a], points[b]);
      if (d > best) {
        best = d;
        chosen = i;
      }
    }
    if (chosen < 0) continue;
    keep[chosen] = 1;
    stack.push([a, chosen], [chosen, b]);
  }
  return points.filter((_, i) => keep[i]);
}

function outline(points, budget, fresh = false) {
  if (!Array.isArray(points) || budget < 3) return null;
  let path = [];
  for (const p of points) {
    if (!Array.isArray(p) || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
    const q = [clamp(p[0]), clamp(p[1])];
    if (!path.length || squared(q, path.at(-1)) > 1e-8) path.push(q);
  }
  if (path.length < 3) return null;
  if (squared(path[0], path.at(-1)) < 1e-6) path.pop();

  if (fresh) {
    // Cut only a few pixels off each corner, even at sparse input rates.
    const rounded = [];
    for (let i = 0; i < path.length; i++) {
      const [x, y] = path[i];
      for (const index of [i - 1, i + 1]) {
        const [a, b] = path[(index + path.length) % path.length];
        const f = Math.min(0.24, 0.009 / Math.hypot(x - a, y - b));
        rounded.push([x + (a - x) * f, y + (b - y) * f]);
      }
    }
    path = simplify(rounded, 0.00135);
  }
  let tolerance = 0.002;
  while (path.length > budget) {
    path = simplify(path, tolerance);
    tolerance *= 1.65;
  }
  if (path.length < 3) return null;
  const start = path[0];
  const far = path.reduce((a, b) => (squared(start, a) > squared(start, b) ? a : b));
  // Reject taps and straight lines without rejecting self-crossing loops.
  if (squared(start, far) < 0.00035 || !path.some((p) => distanceToEdge(p, start, far) > 0.00004))
    return null;
  return path.map((p) => p.map((n) => Math.round(n * 10000) / 10000));
}

const examples = {
  bunny: [
    [33, 19],
    [40, 17, 43, 30, 44, 40],
    [48, 39, 52, 39, 56, 40],
    [57, 29, 60, 17, 67, 19],
    [75, 20, 73, 36, 69, 45],
    [80, 51, 87, 68, 79, 79],
    [70, 91, 30, 91, 21, 79],
    [13, 68, 20, 51, 31, 45],
    [27, 36, 25, 20, 33, 19],
  ],
  cloud: [
    [18, 42],
    [16, 29, 31, 23, 40, 30],
    [47, 13, 70, 16, 72, 36],
    [89, 31, 99, 53, 87, 62],
    [89, 79, 69, 83, 61, 77],
    [52, 89, 36, 86, 32, 76],
    [16, 83, 5, 71, 9, 59],
    [4, 53, 9, 42, 18, 42],
  ],
  star: [
    [48, 10],
    [55, 8, 58, 21, 64, 30],
    [69, 35, 91, 29, 93, 40],
    [95, 48, 81, 55, 76, 62],
    [74, 67, 85, 85, 76, 89],
    [69, 94, 56, 81, 49, 80],
    [42, 79, 28, 94, 21, 87],
    [14, 81, 26, 66, 22, 59],
    [19, 53, 4, 45, 8, 36],
    [11, 29, 30, 34, 34, 29],
    [39, 25, 40, 12, 48, 10],
  ],
  bean: [
    [53, 12],
    [70, 6, 86, 17, 87, 34],
    [87, 49, 78, 54, 66, 56],
    [55, 58, 62, 72, 52, 82],
    [37, 99, 13, 86, 12, 66],
    [10, 43, 26, 21, 53, 12],
  ],
  cat: [
    [17, 43],
    [17, 30, 13, 12, 21, 11],
    [26, 10, 37, 22, 41, 24],
    [47, 23, 54, 23, 59, 24],
    [66, 20, 76, 10, 81, 13],
    [87, 16, 83, 34, 83, 43],
    [88, 50, 92, 58, 90, 67],
    [87, 82, 70, 88, 50, 88],
    [30, 88, 13, 83, 10, 67],
    [8, 58, 12, 49, 17, 43],
  ],
  heart: [
    [50, 29],
    [53, 29, 58, 12, 73, 14],
    [88, 16, 95, 31, 91, 47],
    [87, 63, 66, 81, 55, 87],
    [51, 90, 48, 90, 43, 87],
    [29, 78, 8, 60, 8, 40],
    [8, 22, 19, 11, 33, 14],
    [44, 16, 47, 29, 50, 29],
  ],
};

export function examplePath(name) {
  const curves = examples[name];
  if (!Array.isArray(curves)) return null;
  const path = [];
  let [x, y] = curves[0];
  for (const [a, b, c, d, e, f] of curves.slice(1)) {
    for (let j = 0; j < 18; j++) {
      const t = j / 18,
        u = 1 - t;
      path.push([
        (x * u ** 3 + 3 * a * t * u * u + 3 * c * t * t * u + e * t ** 3) / 100,
        (y * u ** 3 + 3 * b * t * u * u + 3 * d * t * t * u + f * t ** 3) / 100,
      ]);
    }
    x = e;
    y = f;
  }
  return outline(path, maxPoints, true);
}

// Adding fabric can change the fitted center and scale. Reuse the pull
// transform with no displacement so pins stay on their original paper points.
function reframe(previous, next) {
  if (!previous.length || previous === next) return;
  return movePins(previous, next, [0, 0], [0, 0], 1);
}

export function createPen(canvas, onChange = () => {}, onMove = () => {}, onMiss = () => {}) {
  const ctx = canvas.getContext('2d');
  const samples = new WeakMap();
  const transforms = new WeakMap();
  const before = [],
    after = [];
  let strokes = [],
    pending = null,
    addition,
    pointer = null,
    disposed = false;
  let frame = 0,
    px = 1;
  let pull = false,
    reach = 0.24,
    tug,
    hover;
  const oldTouchAction = canvas.style.touchAction;
  canvas.style.touchAction = 'none';
  const remaining = () => maxPoints - strokes.reduce((sum, line) => sum + line.length, 0);
  const full = () => strokes.length >= maxStrokes || remaining() < 3;

  function render() {
    frame = 0;
    ctx.setTransform(canvas.width, 0, 0, canvas.height, 0, 0);
    ctx.clearRect(0, 0, 1, 1);
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const path of tug?.next || strokes) {
      ctx.beginPath();
      ctx.moveTo(...path[0]);
      for (let i = 1; i < path.length; i++) ctx.lineTo(...path[i]);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,168,124,.60)';
      ctx.fill('evenodd');
      ctx.strokeStyle = '#764431';
      ctx.lineWidth = 4.5 * px;
      ctx.stroke();
      ctx.strokeStyle = '#ffebc9';
      ctx.lineWidth = 1.45 * px;
      ctx.setLineDash([3.5 * px, 5.5 * px]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (hover || tug) {
      const [x, y] = tug?.point || hover.point;
      ctx.beginPath();
      ctx.arc(x, y, (tug ? 13 : 10) * px, 0, Math.PI * 2);
      ctx.fillStyle = '#45977d46';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, (tug ? 6.5 : 5) * px, 0, Math.PI * 2);
      ctx.fillStyle = '#33826c';
      ctx.fill();
      ctx.lineWidth = px * 2;
      ctx.strokeStyle = '#fffcf2';
      ctx.stroke();
    }
    if (!pending?.length) return;
    const start = pending[0],
      end = pending.at(-1);
    const close = squared(start, end) < (13 * px) ** 2 && pending.length > 4;
    ctx.beginPath();
    ctx.moveTo(...start);
    for (let i = 1; i < pending.length; i++) ctx.lineTo(...pending[i]);
    ctx.fillStyle = close ? '#ffa87c88' : '#ffa87c38';
    ctx.fill('evenodd');
    ctx.strokeStyle = '#75402d';
    ctx.lineWidth = 3.4 * px;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(...end);
    ctx.lineTo(...start);
    ctx.setLineDash([4 * px, 5 * px]);
    ctx.strokeStyle = '#cf6249';
    ctx.lineWidth = 2 * px;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(...start, (close ? 9 : 6) * px, 0, 2 * Math.PI);
    ctx.fillStyle = close ? '#388474' : '#e46551';
    ctx.fill();
    ctx.strokeStyle = '#fffcf2';
    ctx.stroke();
  }

  function redraw() {
    if (!frame && !disposed) frame = requestAnimationFrame(render);
  }
  function notify(remap) {
    redraw();
    if (!disposed)
      onChange({
        hasDrawing: strokes.length > 0,
        drawing: pointer !== null,
        pull,
        remap,
        sample: samples.get(strokes[0]),
        canUndo: before.length > 0,
        canRedo: after.length > 0,
        atLimit: full(),
      });
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    px = 1 / Math.min(w, h);
    redraw();
  }
  function commit(next, warp) {
    before.push(strokes);
    if (before.length > maxHistory) before.shift();
    after.length = 0;
    strokes = next;
    if (!strokes.length) pull = false;
    if (warp) transforms.set(next, warp);
    notify(warp?.forward);
  }

  function position(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }
  function findEdge(e) {
    // In Draw, only grab the seam itself. Pull adds a generous touch target.
    if (e.altKey && !pull) return null;
    const tolerance = pull ? (e.pointerType === 'touch' ? 25 : 16) : 2.25;
    return nearestEdge(strokes, position(e), tolerance / canvas.getBoundingClientRect().width);
  }
  function reshape(e) {
    const [x, y] = position(e);
    const dx = x - tug.start[0],
      dy = y - tug.start[1];
    const moved = Math.hypot(dx, dy) >= px * 1.5;
    tug.next = moved ? tug.at(dx, dy) : strokes;
    tug.point = moved ? [clamp(tug.hit.point[0] + dx), clamp(tug.hit.point[1] + dy)] : tug.hit.point;
    tug.warp =
      tug.next === strokes ? null : movePins(strokes, tug.next, tug.hit.point, tug.point, tug.reach);
  }
  function append(e) {
    addition = null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const samples = e.getCoalescedEvents?.() ?? [];
    const add = ({ clientX, clientY }) => {
      const point = [clamp((clientX - rect.left) / rect.width), clamp((clientY - rect.top) / rect.height)];
      if (!pending.length || squared(point, pending.at(-1)) > 1e-6) pending.push(point);
    };
    for (const sample of samples) add(sample);
    add(e);
    if (pending.length > maxPoints * 2) {
      pending = simplify(pending, 0.0018);
      // Bound even a pathological scribble where every point is a corner.
      if (pending.length > maxPoints * 2) {
        pending = pending.filter((_, i) => i % 2 === 0 || i === pending.length - 1);
      }
    }
  }
  // Preview and pins use the same temporary outline. Only simplify the
  // current stroke when the preview or an existing pin actually needs it.
  function extend() {
    if (!addition) {
      const path = outline(pending, remaining(), true);
      const next = path ? [...strokes, path] : strokes;
      addition = { next, warp: reframe(strokes, next) };
    }
    return addition;
  }
  function previewPin(pin) {
    return extend().warp?.forward(pin) ?? pin;
  }
  function begin(e) {
    if (pointer !== null || e.button !== 0) return;
    const hit = findEdge(e);
    if (!hit && pull) return onMiss('Drag the stitched edge or choose Draw to add a shape.');
    if (!hit && full()) return onMiss('Undo a stroke to draw more.');
    canvas.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    hover = null;
    if (hit) {
      tug = {
        hit,
        reach,
        start: position(e),
        point: hit.point,
        next: strokes,
        at: createTug(strokes, hit, reach),
      };
      canvas.style.cursor = 'grabbing';
    } else {
      pending = [];
      append(e);
    }
    notify();
  }
  function move(e) {
    if (pointer === null) {
      if (!strokes.length || e.pointerType === 'touch') return;
      const hit = findEdge(e);
      if (!hit && !hover) return;
      hover = hit;
      canvas.style.cursor = hit ? 'grab' : '';
      redraw();
      return;
    }
    if (e.pointerId !== pointer) return;
    if (tug) reshape(e);
    else append(e);
    redraw();
    onMove(tug ? tug.warp?.forward : strokes.length ? previewPin : undefined);
  }
  function release() {
    const id = pointer;
    pointer = null;
    pending = null;
    addition = null;
    tug = hover = null;
    canvas.style.cursor = '';
    if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  function complete(e) {
    if (e.pointerId !== pointer) return;
    if (tug) {
      reshape(e);
      const { next, hit, warp } = tug;
      const sample = samples.get(strokes[hit.index]);
      release();
      if (next === strokes) return notify();
      if (sample) samples.set(next[hit.index], sample);
      commit(next, warp);
      return;
    }
    append(e);
    const { next, warp } = extend();
    release();
    if (next !== strokes) commit(next, warp);
    else notify();
  }
  function cancel(e) {
    if (e.pointerId !== pointer) return;
    release();
    notify();
  }
  function travel(from, to) {
    release();
    let remap;
    if (from.length) {
      remap = from === before ? transforms.get(strokes)?.reverse : transforms.get(from.at(-1))?.forward;
      to.push(strokes);
      strokes = from.pop();
    }
    if (!strokes.length) pull = false;
    notify(remap);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const events = {
    pointerdown: begin,
    pointermove: move,
    pointerup: complete,
    pointercancel: cancel,
    lostpointercapture: cancel,
    pointerleave() {
      if (hover) {
        hover = null;
        canvas.style.cursor = '';
        redraw();
      }
    },
  };
  for (const [name, handler] of Object.entries(events)) canvas.addEventListener(name, handler);
  window.addEventListener('resize', resize);
  resize();
  queueMicrotask(notify);

  return {
    getStrokes: () => strokes.map((path) => path.map((point) => point.slice())),
    setPull(enabled) {
      release();
      pull = enabled && !!strokes.length;
      notify();
    },
    setReach(value) {
      reach = value;
    },
    // Close a temporary copy just as we will on release. Sampling the live
    // stroke must not add an undo step or consume any of the drawing budget.
    previewStrokes() {
      if (tug) return tug.next;
      return pending ? extend().next : strokes;
    },
    setStrokes(input) {
      if (!Array.isArray(input)) return;
      const next = [];
      let budget = maxPoints;
      for (const source of input.slice(0, maxStrokes)) {
        const path = outline(source, budget);
        if (!path) continue;
        next.push(path);
        budget -= path.length;
      }
      if (input.length && !next.length) return;
      release();
      strokes = next;
      pull = false;
      reach = 0.24;
      before.length = after.length = 0;
      // A saved design can be unpicked one original stroke at a time.
      let previous = [];
      for (let i = 1; i <= strokes.length; i++) {
        const current = i === strokes.length ? strokes : strokes.slice(0, i);
        before.push(previous);
        if (previous.length) transforms.set(current, reframe(previous, current));
        previous = current;
      }
      notify();
    },
    undo: () => travel(before, after),
    redo: () => travel(after, before),
    clear() {
      release();
      if (strokes.length) commit([]);
      else notify();
    },
    example(name) {
      const path = examplePath(name);
      if (!path) return;
      release();
      samples.set(path, name);
      pull = true;
      commit([path]);
    },
    dispose() {
      disposed = true;
      release();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      for (const [name, handler] of Object.entries(events)) canvas.removeEventListener(name, handler);
      canvas.style.touchAction = oldTouchAction;
      if (frame) cancelAnimationFrame(frame);
    },
  };
}
