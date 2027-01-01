import * as T from './three.js';
import { grid, centerZ } from './valley.js';
import { backgroundTerrain } from './terrain-queue.js';
import { sample, paint, count, edge, halo, heightLength, maskLength } from './terrain-samples.js';

const { max, abs, floor, round } = Math;
const width = grid * count,
  levels = 4;
const radius = 2750;
const stride = 12;

// A near vertex moves to the next coarser triangle before its patch is
// exchanged. On a shared edge it lands at the exact midpoint of its
// neighbours. The fixed diagonal also matches the simulation's surface.
export const terrainVertex = `
    vec3 transformed=position;
    vec2 delta=abs(position.xz+modelMatrix[3].xz-feet.xz);
    float blend=smoothstep(3.05,3.48,max(delta.x,delta.y)*lod.y);
    transformed.y=mix(position.y,lod.x,blend);
    vLand=transformed+modelMatrix[3].xyz;
    if(terrain.y<-.14 && transformed.y<29.)transformed.y=29.;
    if(terrain.y<-.9 && distance(vLand.xz,vec2(1192.,-2250.))<87.&&transformed.y<458.)transformed.y=458.;
    vTerrain=terrain;
    vSlope=normal;
`;

// Only the vertex streams vary between patches. The topology is immutable.
const lattice = new T.PlaneGeometry(1, 1, count, count).index;
function patch() {
  const geo = new T.BufferGeometry();
  geo.setIndex(lattice);
  // These channels are always regenerated together. A recycled tile only
  // needs one upload, with the same 32-bit samples as the walking surface.
  const data = new T.InterleavedBuffer(new Float32Array(edge * edge * 11), 11);
  data.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0));
  geo.setAttribute('normal', new T.InterleavedBufferAttribute(data, 3, 3));
  geo.setAttribute('lod', new T.InterleavedBufferAttribute(data, 2, 6));
  geo.setAttribute('terrain', new T.InterleavedBufferAttribute(data, 3, 8));
  return geo;
}

function fill(tile, { i: ix, j: iz, level }, samples, mask) {
  const scale = (1 << level) * grid, size = scale * count;
  tile.position.set(ix * size, 0, iz * size + centerZ);
  const data = tile.geometry.attributes.position.data;
  const vertices = data.array;
  let minY = Infinity, maxY = -Infinity;
  for (let j = 0, k = 0; j < edge; j++)
    for (let i = 0; i < edge; i++, k++) {
      const a = (j + 1) * halo + i + 1;
      const dx = samples[a - 1] - samples[a + 1],
        dz = samples[a - halo] - samples[a + halo];
      const v = 2 * scale;
      const inv = 1 / Math.sqrt(dx * dx + v * v + dz * dz);
      const h = samples[a], offset = k * 11;
      if (h < minY) minY = h;
      if (h > maxY) maxY = h;
      vertices[offset] = i * scale;
      vertices[offset + 1] = h;
      vertices[offset + 2] = j * scale;
      vertices[offset + 3] = dx * inv;
      vertices[offset + 4] = v * inv;
      vertices[offset + 5] = dz * inv;
      const across = (i & 1) - (j & 1) * halo;
      vertices[offset + 6] = (samples[a - across] + samples[a + across]) * 0.5;
      vertices[offset + 7] = level === levels ? 0 : 1 / size;
      vertices[offset + 8] = mask[3 * k];
      vertices[offset + 9] = mask[3 * k + 1];
      vertices[offset + 10] = mask[3 * k + 2];
    }
  data.needsUpdate = true;
  // The x/z extent is fixed. Use the same bounding-box midpoint and
  // farthest vertex as BufferGeometry, without a second bounds traversal.
  const bounds = tile.geometry.boundingSphere ??= new T.Sphere();
  const mid = size / 2, y = (minY + maxY) / 2;
  bounds.center.set(mid, y, mid);
  let radius2 = 0;
  for (let k = 0; k < vertices.length; k += 11) {
    const dx = vertices[k] - mid, dy = vertices[k + 1] - y, dz = vertices[k + 2] - mid;
    radius2 = max(radius2, dx * dx + dy * dy + dz * dz);
  }
  bounds.radius = Math.sqrt(radius2);
}

// This quadtree only contains the current view and a small reuse pool.
// Parent and child patches use the same global lattice, including in the
// negative quadrants. Snap the split decisions, never the rendered height.
export function terrainTiles(scene, field, material, queue = backgroundTerrain()) {
  const live = new Map(),
    pool = [];
  const upcoming = [];
  let lastX = Infinity,
    lastZ = Infinity;
  const root = width * (1 << levels),
    margin = stride * 2;
  // Keep the original height budget. Surface masks live only until their
  // destination is drawn or cancelled, never in a second permanent cache.
  const heights = new Map(), ready = new Map();
  const scratch = new Float32Array(maskLength);
  function remember(key, data) {
    heights.delete(key);
    if (heights.size >= 2560) heights.delete(heights.keys().next().value);
    heights.set(key, data);
  }
  function samples(spec) {
    let data = heights.get(spec.key);
    if (!data) {
      if (heights.size >= 2560) {
        const first = heights.keys().next().value;
        data = heights.get(first);
        heights.delete(first);
      } else data = new Float32Array(heightLength);
      sample(field, spec, data);
    }
    remember(spec.key, data);
    return data;
  }
  function reset() {
    queue.cancel();
    ready.clear();
  }
  function dispatch(batch) {
    if (!batch.length || !queue.available) return;
    const jobs = batch.map((spec) => ({ ...spec, cached: heights.has(spec.key) }));
    queue.start(jobs, ({ key, heights: data, mask }) => {
      if (data) remember(key, data);
      if (ready.size < 448) ready.set(key, mask);
    });
  }
  function build(spec, visible) {
    let tile = pool.pop();
    if (!tile) {
      tile = new T.Mesh(patch(), material);
      tile.receiveShadow = true;
      tile.layers.enable(1);
      scene.add(tile);
    }
    const mask = ready.get(spec.key);
    if (!mask) paint(spec, scratch);
    else ready.delete(spec.key);
    fill(tile, spec, samples(spec), mask ?? scratch);
    tile.visible = visible;
    live.set(spec.key, tile);
  }
  function plan(x, z, preview) {
    const cx = round(x / stride) * stride,
      cz = round((z - centerZ) / stride) * stride;
    if (!preview && cx === lastX && cz === lastZ) {
      // Spread the next refinement over the approach instead of building
      // an entire row of patches on the frame that crosses its threshold.
      if (upcoming.length) {
        const until = performance.now() + 1.3;
        do {
          if (queue.pending && !ready.has(upcoming.at(-1).key)) break;
          build(upcoming.pop(), false);
        } while (upcoming.length && performance.now() < until);
      }
      return;
    }
    if (!preview) {
      lastX = cx;
      lastZ = cz;
      upcoming.length = 0;
    }
    const need = [],
      keep = new Set();
    function request(i, j, level, ahead) {
      const key = level + ':' + i + ',' + j;
      if (preview && ahead) return;
      keep.add(key);
      const tile = live.get(key);
      if (tile) {
        if (!preview) tile.visible = ahead === 0;
      } else (ahead ? upcoming : need).push({ key, i, j, level, ahead });
    }
    function visit(i, j, level) {
      const size = width * (1 << level);
      const dist = max(abs(cx - (i + 0.5) * size), abs(cz - (j + 0.5) * size)) - 0.5 * size;
      if (dist > radius + margin) return;
      const split = size * 1.875;
      if (level > 0 && dist < split) {
        if (dist >= split - margin) request(i, j, level, split - dist);
        for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) visit(i * 2 + u, j * 2 + v, level - 1);
      } else {
        request(i, j, level, max(0, dist - radius));
        if (level > 0 && dist <= split + margin)
          for (let u = 0; u < 2; u++)
            for (let v = 0; v < 2; v++) request(i * 2 + u, j * 2 + v, level - 1, dist - split + stride);
      }
    }
    const reach = radius + margin;
    for (let i = floor((cx - reach) / root); i <= floor((cx + reach) / root); i++)
      for (let j = floor((cz - reach) / root); j <= floor((cz + reach) / root); j++) visit(i, j, levels);
    if (preview) return need;
    for (const [key, t] of live)
      if (!keep.has(key)) {
        live.delete(key);
        t.visible = false;
        pool.push(t);
      }
    for (const spec of need) build(spec, true);
    reset();
    upcoming.sort((a, b) => b.ahead - a.ahead);
    dispatch(upcoming);
  }
  const update = (x, z) => plan(x, z, false);
  update.cancel = reset;
  update.prepare = function* (x, z) {
    reset();
    const need = plan(x, z, true);
    dispatch(need);
    yield;
    // Help from the other end of the queue. If workers are unavailable
    // or fail mid-flight, the original deterministic sampler takes over.
    let index = 0;
    while (index < need.length && ready.size < 448) {
      const spec = queue.available ? queue.take() : need[index++];
      if (!spec) break;
      if (ready.has(spec.key)) continue;
      samples(spec);
      const mask = new Float32Array(maskLength);
      paint(spec, mask);
      ready.set(spec.key, mask);
      yield;
    }
  };
  return update;
}
