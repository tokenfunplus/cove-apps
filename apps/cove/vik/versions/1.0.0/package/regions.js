// Register footprints once. A bucket includes the complete approach apron
// of each site, so a fast rider cannot skip a small cell between samples.
const side = 320;
const cell = (v) => Math.floor(v / side);
const key = (x, z) => x + '/' + z;
const distance = (site, x, z) => Math.hypot(x - site.x, z - site.z);

export class Regions {
  constructor(budget = 2.2, gpu = null) {
    this.gpu = gpu;
    this.budget = budget;
    this.buckets = new Map();
    this.active = new Set();
    this.jobs = [];
  }

  add({ x, z, radius, build, lead = 125, retain = 95 }) {
    const warm = radius + lead;
    const site = { x, z, radius, warm, drop: warm + retain, build };
    for (let i = cell(x - warm); i <= cell(x + warm); i++)
      for (let j = cell(z - warm); j <= cell(z + warm); j++) {
        const k = key(i, j);
        if (!this.buckets.has(k)) this.buckets.set(k, []);
        this.buckets.get(k).push(site);
      }
    return site;
  }

  // Moving actors use the same frame budget without registering stale
  // positions in the static grid. The caller owns their retention policy.
  activate(site) {
    if (this.active.has(site)) return;
    site.task = site.build();
    this.active.add(site);
  }

  evict(site) {
    if (!this.active.delete(site)) return;
    site.task?.return();
    site.resource?.dispose();
    site.resource = site.task = null;
  }

  // Queue shader linking for a landmark's companion effects before its
  // first visible frame. They keep their own clocks and materials.
  prepare(group, x, z, radius) {
    const gpu = this.gpu;
    if (!gpu) return;
    this.add({
      x,
      z,
      radius,
      *build() {
        gpu.compile(group);
        return { update() {}, dispose() {} };
      },
    });
  }

  advance(site, immediate) {
    const result = site.task.next();
    if (!result.done) return;
    site.resource = result.value;
    site.task = null;
    site.age = immediate ? 1 : 0;
  }

  // A map selection has no effect on the live camera, simulation or LOD.
  // Only sites first acquired by this preview can be cancelled with it.
  *prefetch(x, z) {
    const nearby = this.buckets.get(key(cell(x), cell(z)));
    if (!nearby) return;
    for (const site of nearby) {
      if (distance(site, x, z) > site.radius + 12) continue;
      if (!this.active.has(site)) {
        this.activate(site);
        (this.pending ??= new Set()).add(site);
      }
      while (site.task) {
        this.advance(site, false);
        yield;
      }
    }
  }

  cancelPreview() {
    if (!this.pending) return;
    for (const site of this.pending) this.evict(site);
    this.pending.clear();
  }

  update(p, dt, time, gust) {
    this.pending?.clear();
    this.gpu?.clear();
    const { x, z } = p;
    // During initial load and save restore there is no approach path. Finish
    // the visible set before the first frame, leaving the apron for later.
    const jump = this.lastX === undefined || Math.hypot(x - this.lastX, z - this.lastZ) > 80;
    const scale = Math.min(1 / Math.max(dt, 0.001), 60);
    const dx = jump ? 0 : (x - this.lastX) * scale;
    const dz = jump ? 0 : (z - this.lastZ) * scale;
    this.lastX = x;
    this.lastZ = z;
    const nearby = this.buckets.get(key(cell(x), cell(z)));
    if (nearby)
      for (const site of nearby) {
        if (!this.active.has(site) && distance(site, x, z) <= site.warm) this.activate(site);
      }
    this.jobs.length = 0;
    for (const site of this.active) {
      const d = (site.d = distance(site, x, z));
      if (d > site.drop) {
        this.evict(site);
      } else if (site.task) {
        // Prefetch in every direction. Look ahead when choosing which
        // generator to advance, keeping a turn back towards town safe.
        site.priority = Math.min(d, distance(site, x + dx * 2, z + dz * 2)) - site.radius;
        this.jobs.push(site);
      }
    }
    this.jobs.sort((a, b) => a.priority - b.priority);
    const until = performance.now() + this.budget;
    let steps = 0;
    for (const site of this.jobs) {
      const immediate = site.urgent || (jump && site.d <= site.radius);
      while (site.task && (immediate || !steps || (steps < 4 && performance.now() < until))) {
        this.advance(site, immediate);
        if (!immediate) steps++;
      }
    }
    for (const site of this.active)
      if (site.resource) {
        site.age = site.urgent || (jump && site.d <= site.radius) ? 1 : Math.min(1, site.age + dt * 2.5);
        site.resource.update(p, dt, time, gust, site.d, site.age);
      }
  }
}

// Complementary masks maintain an opaque depth buffer during LOD changes.
// Each independently fading material owns a uniform, sharing the same program.
export function dissolve(material, weight, inverse = false) {
  const compile = material.onBeforeCompile,
    cache = material.customProgramCacheKey();
  material.customProgramCacheKey = () => cache + '|distance:' + inverse;
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.uniforms.regionCoverage = weight;
    shader.fragmentShader =
      'uniform float regionCoverage;\n' +
      shader.fragmentShader.replace(
        /void\s+main\s*\(\s*\)\s*\{/,
        (start) =>
          start +
          `
        float regionCutoff=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
        if(regionCutoff${inverse ? '<' : '>='}regionCoverage)discard;
      `,
      );
  };
  return material;
}

// The body and its ink share a skeleton and vertex data. Shared atlases are
// owned by the world and must survive an eviction.
export function release(root) {
  root.removeFromParent();
  const assets = new Set();
  root.traverse((o) => {
    if (o.geometry) assets.add(o.geometry);
    if (o.material) assets.add(o.material);
    if (o.skeleton) assets.add(o.skeleton);
    if (o.isInstancedMesh) assets.add(o);
  });
  for (const a of assets) a.dispose();
}

// Include attached glass, cloth and particles in the enclosing site's fade.
export function fadeGroup(group, weight, ...excluded) {
  const seen = new Set(excluded);
  group.traverse(({ material }) => {
    if (!material || seen.has(material)) return;
    seen.add(material);
    dissolve(material, weight);
  });
}
