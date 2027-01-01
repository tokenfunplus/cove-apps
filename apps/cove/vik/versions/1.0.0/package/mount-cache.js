import { createHorse } from './horse.js';
import { prepareHorse } from './horse-model.js';
import { cloudLight } from './landscape.js';
import { fadeGroup, release } from './regions.js';
import { smooth } from './valley.js';

const capacity = 3;
const full = 110,
  radius = 128;
const grace = 5;

// When orbiting uphill after a dismount, the lens can pass through the
// saddle. Fade from the edge of the resting animal in its own axes, so a
// horse beside the player remains solid even when the camera is close.
export function mountCoverage(p, h) {
  const eye = p.camera?.position;
  if (!eye || (p.horse === h && p.mount > 0)) return 1;
  const x = eye.x - h.x,
    z = eye.z - h.z;
  if (Math.abs(x) > 6 || Math.abs(z) > 6) return 1;
  const c = Math.cos(h.yaw),
    s = Math.sin(h.yaw);
  const across = Math.abs(x * c + z * s);
  const along = Math.abs(z * c - x * s);
  const gap = Math.max(
    across - 0.56,
    along - (h.kind === 'wyrm' ? 3.7 : 1.72),
    Math.abs(eye.y - h.y - 1.22) - 1.33,
  );
  return smooth(0.32, 1.04, gap);
}

// Keep gameplay state on the herd, independent of the short-lived rigs.
// A visible rider always takes precedence over speculative work.
export function mountCache(scene, ground, shared, regions) {
  const entries = new Map();
  const candidates = [];
  let riderVisible;
  const cache = {
    saddle: null,
    get size() {
      return entries.size;
    },
    sync(p, dt, visible) {
      cache.saddle = null;
      riderVisible = visible;
      candidates.length = 0;
      // Expand the approach distance at speed. Standing at the end of
      // a meadow should not keep every rig in the neighbouring fields.
      const step = regions.lastX === undefined ? 0 : Math.hypot(p.x - regions.lastX, p.z - regions.lastZ);
      const speed = step > 80 ? 0 : step / Math.max(dt, 0.001);
      const warm = radius + 4 + Math.min(72, speed * 1.4);
      for (const animal of p.herd) {
        const { kind, x, z } = animal;
        const d = animal.visible ? Math.hypot(x - p.x, z - p.z) : Infinity;
        let site = entries.get(kind);
        if (d > warm && !site) continue;
        if (!site) site = { radius, drop: Infinity, build, idle: 0 };
        const held = entries.has(kind);
        site.idle = d <= warm ? 0 : site.idle + dt;
        if (site.idle >= grace || (d > radius + 80 && site.task)) {
          discard(site);
          continue;
        }
        site.x = x;
        site.z = z;
        site.animal = animal;
        site.urgent = d < 32;
        // Prefer a prepared rig over a slightly closer unseen candidate,
        // and the most recently visited one among idle entries.
        site.rank = d <= radius ? d : d <= warm ? d + (held ? 0 : 12) : 240 + site.idle;
        candidates.push(site);
      }
      candidates.sort((a, b) => a.rank - b.rank);
      // If a dense herd is in sight, only the unseen cache is expendable.
      let keep = capacity;
      while (candidates[keep]?.rank <= radius) keep++;
      for (let i = keep; i < candidates.length; i++) discard(candidates[i]);
      for (let i = 0; i < Math.min(keep, candidates.length); i++) {
        const site = candidates[i];
        entries.set(site.animal.kind, site);
        regions.activate(site);
      }
    },
  };
  function discard(site) {
    regions.evict(site);
    entries.delete(site.animal.kind);
  }
  function* build() {
    const site = this;
    const kind = site.animal.kind;
    const rig = yield* prepareHorse(kind);
    const { root, update } = createHorse(ground, kind, rig);
    if (kind==='wyrm') root.traverse(o=>o.layers.enable(3));
    const weight = { value: 0 };
    cloudLight(rig.skin.material, shared);
    fadeGroup(root, weight);
    regions.gpu?.compile(root);
    regions.gpu?.upload(rig.skin.geometry);
    root.visible = false;
    scene.add(root);
    return {
      dispose() {
        release(root);
      },
      update(p, dt, time, gust, d, age) {
        const h = site.animal;
        weight.value = age * (1 - smooth(full, radius, d)) * mountCoverage(p, h);
        root.visible = h.visible && weight.value > 0 && (h !== p.horse || p.mount <= 0 || riderVisible);
        if (!root.visible) return;
        root.position.set(h.x, h.y, h.z);
        root.rotation.y = -h.yaw;
        const pose = update(dt, h, gust);
        if (h === p.horse) cache.saddle = pose;
      },
    };
  }
  return cache;
}
