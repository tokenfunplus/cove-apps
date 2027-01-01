import { dissolve } from './regions.js';
import { smooth } from './valley.js';
import * as T from './three.js';
import { Batch } from './village.js';

// A recipe knows its final size. Write each channel directly into the
// GPU upload array instead of growing and then copying five JS arrays.
class Channel {
  length = 0;
  constructor(array, width) {
    this.width = width;
    this.array = array;
  }
  push(a, b, c) {
    this.array[this.length++] = a;
    if (this.width > 1) this.array[this.length++] = b;
    if (this.width > 2) this.array[this.length++] = c;
  }
}

export class Page extends Batch {
  constructor({ start, vertices, indices }) {
    super();
    this.vertexOffset = start;
    this.positions = new Channel(new Float32Array(vertices * 3), 3);
    this.normals = new Channel(new Float32Array(vertices * 3), 3);
    this.colors = new Channel(new Float32Array(vertices * 3), 3);
    this.uv = new Channel(new Float32Array(vertices * 2), 2);
    this.index = new Channel(vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices), 1);
  }

  geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(this.positions.array, 3));
    geo.setAttribute('normal', new T.BufferAttribute(this.normals.array, 3));
    geo.setAttribute('color', new T.BufferAttribute(this.colors.array, 3));
    geo.setAttribute('uv', new T.BufferAttribute(this.uv.array, 2));
    geo.setIndex(new T.BufferAttribute(this.index.array, 1));
    return geo;
  }
}

// Only baked pages are immutable. Their bounds and draw counts are final,
// and revisits rebuild them from the recipe after the last user leaves.
// Animated meshes and the source parts still need their complete arrays.
export function releaseSource() {
  this.array = null;
}

// Store one placement per architectural part. The builders still run once,
// so navigation, lighting anchors and seeded choices never depend on a visit.
// Each page expands into a mesh small enough for 16-bit indices. Keep page
// boundaries between parts and the original offset for painted atlas cells.
export class Scenery extends Batch {
  pages = [];
  vertices = 0;

  add(part, ...args) {
    const count = part.attributes.position.count;
    let page = this.pages.at(-1);
    if (!page || this.vertices + count - page.start > 16384) {
      page = { start: this.vertices, parts: [], vertices: 0, indices: 0 };
      this.pages.push(page);
    }
    // Batch.at replaces its origin rather than mutating the outer frame.
    page.parts.push({ origin: this.origin, shade: this.shade, part, args });
    page.vertices += count;
    page.indices += part.index?.count ?? count;
    this.vertices += count;
  }

  // Instances share both finished pages and work in progress. Cancelling a
  // request only discards the pages when the last interested site leaves.
  users = 0;
  baked = [];

  release() {
    if (--this.users) return;
    for (const g of this.baked) g.dispose();
    this.baked.length = 0;
  }

  stream(regions, parent, material, { x, z, full, fade, shadow = Infinity, fallback, extras }) {
    const recipe = this;
    const weight = { value: 0 };
    dissolve(material, weight);
    regions.add({
      x,
      z,
      radius: full + fade,
      *build() {
        const group = new T.Group();
        let attached = false;
        recipe.users++;
        try {
          if (extras) regions.gpu?.compile(extras);
          while (recipe.baked.length < recipe.pages.length) {
            const page = recipe.pages[recipe.baked.length];
            const batch = new Page(page);
            for (const { origin, shade, part, args } of page.parts) {
              batch.origin = origin;
              batch.shade = shade;
              batch.add(part, ...args);
            }
            const geometry = batch.geometry();
            geometry.computeBoundingSphere();
            if (regions.gpu) {
              if (!recipe.baked.length) regions.gpu.compile(new T.Mesh(geometry, material));
              for (const a of Object.values(geometry.attributes)) a.onUpload(releaseSource);
              geometry.index.onUpload(releaseSource);
              regions.gpu.upload(geometry);
            }
            recipe.baked.push(geometry);
            yield;
          }
          for (const geometry of recipe.baked) {
            const mesh = new T.Mesh(geometry, material);
            mesh.receiveShadow = shadow > 0;
            group.add(mesh);
          }
          parent.add(group);
          attached = true;
          return {
            update(p, dt, time, gust, d, age) {
              weight.value = age * (1 - smooth(full, full + fade, d));
              group.visible = weight.value > 0;
              if (fallback) fallback.visible = weight.value < 1;
              if (group.visible) for (const m of group.children) m.castShadow = d < shadow;
            },
            dispose() {
              group.removeFromParent();
              weight.value = 0;
              if (fallback) fallback.visible = true;
              recipe.release();
            },
          };
        } finally {
          if (!attached) recipe.release();
        }
      },
    });
    return weight;
  }
}
