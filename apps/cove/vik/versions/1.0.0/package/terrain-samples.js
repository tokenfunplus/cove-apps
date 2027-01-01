import { coast } from './peninsula.js';
import { grid, centerZ } from './valley.js';
import { climate, glacier, routeDistance } from './highlands.js';

export const count = 32, edge = count + 1, halo = count + 3;
export const heightLength = halo * halo, maskLength = edge * edge * 3;

// Cache only immutable samples, never meshes or GPU buffers. The one-cell
// halo preserves the original normal and LOD seams on a return trip.
export function sample(field, { i: ix, j: iz, level }, data) {
  const step = 1 << level;
  const x0 = ix * count * step, z0 = iz * count * step;
  for (let j = -1, k = 0; j <= edge; j++)
    for (let i = -1; i <= edge; i++)
      data[k++] = field.vertex(x0 + i * step, z0 + j * step);
}

export function paint({ i: ix, j: iz, level }, data) {
  const step = 1 << level;
  const x0 = ix * count * step, z0 = iz * count * step;
  for (let j = 0, k = 0; j < edge; j++)
    for (let i = 0; i < edge; i++) {
      const x = (x0 + i * step) * grid;
      const z = (z0 + j * step) * grid + centerZ;
      data[k++] = climate(x, z);
      data[k++] = x > 716 ? -coast(x, z) : glacier(x, z);
      data[k++] = routeDistance(x, z);
    }
}
