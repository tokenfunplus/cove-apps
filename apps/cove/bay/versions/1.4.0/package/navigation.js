"use strict";
const bayPaneCount = (span) => Math.max(1, Math.round(span / 72));
// A circular footprint slides along edges. Subdivide all movement so even a
// one-centimetre partition stops a long frame or a diagonal sprint.
function bayRoute(layout) {
  const solid = [
    ...(layout.partitions || []),
    ...layout.items
      .filter((o) => o.type !== "rug")
      .map((o) => ({ x: o.x, y: o.y, ...footprint(o) })),
  ];
  const radius = 16;
  function clear(x, z) {
    if (
      !Number.isFinite(x + z) ||
      x < radius ||
      z < radius ||
      x > layout.w - radius ||
      z > layout.d - radius
    )
      return false;
    return !solid.some((o) => {
      const dx = x - range(x, o.x, o.x + o.w),
        dz = z - range(z, o.y, o.y + o.d);
      return dx * dx + dz * dz < radius * radius;
    });
  }
  function move(pos, dx, dz) {
    const steps = Math.ceil(Math.hypot(dx, dz) / 4);
    for (let i = 0; i < steps; i++) {
      if (clear(pos.x + dx / steps, pos.z)) pos.x += dx / steps;
      if (clear(pos.x, pos.z + dz / steps)) pos.z += dz / steps;
    }
  }
  // Start near the entry, looking across the room. The map can also place
  // the camera in a disconnected area without walking through a wall.
  function find(
    x = layout.door ? layout.offset + layout.door * 0.6 : layout.w * 0.8,
    z = layout.d - 26,
    limit = Infinity,
  ) {
    if (clear(x, z)) return { x, z };
    let best = null,
      dist = limit * limit;
    for (let j = radius; j <= layout.d - radius; j += 5) {
      if ((z - j) ** 2 > dist) continue;
      for (let i = radius; i <= layout.w - radius; i += 5) {
        const e = (i - x) ** 2 + (j - z) ** 2;
        if (e <= dist && clear(i, j)) {
          dist = e;
          best = { x: i, z: j };
        }
      }
    }
    // A passage can be exactly one diameter wide and miss the grid.
    if (!best) {
      const xs = [radius, layout.w - radius, x],
        zs = [radius, layout.d - radius, z];
      for (const o of solid) {
        xs.push(o.x - radius, o.x + o.w + radius);
        zs.push(o.y - radius, o.y + o.d + radius);
      }
      for (const i of xs)
        for (const j of zs) {
          const e = (i - x) ** 2 + (j - z) ** 2;
          if (e <= dist && clear(i, j)) {
            dist = e;
            best = { x: i, z: j };
          }
        }
    }
    return best;
  }
  // Look straight through the opening. Only consider positions with a
  // clear corridor to the glass, even when a thin wall splits a window.
  function windowView() {
    const span = layout.window;
    if (!span) return null;
    const center = layout.win + span / 2;
    const distance = range(Math.round(span * 0.58), 109, 135);
    const facing =
      center - (bayPaneCount(span) % 2 === 0 ? Math.min(15, span * 0.08) : 0);
    let pos = null,
      cost = Infinity;
    for (
      let z = Math.ceil(center - span * 0.32);
      z <= center + span * 0.32;
      z++
    ) {
      const side = (z - facing) ** 2;
      if (side >= cost) continue;
      let x = Math.min(distance, layout.w - radius);
      for (const o of solid) {
        if (z > o.y - radius && z < o.y + o.d + radius)
          x = Math.min(x, o.x - radius);
      }
      const score = (x - distance) ** 2 + side;
      if (x >= 48 && score < cost && clear(x, z)) {
        pos = { x, z };
        cost = score;
      }
    }
    return pos
      ? {
          pos,
          yaw: -Math.PI / 2,
          pitch: -0.06,
          eye: 148,
          fov: 65,
          orbit: false,
        }
      : null;
  }
  return { clear, move, find, windowView };
}
const lightingPresets = {
  Morning: {
    time: 510,
    azimuth: -18,
    sun: 90,
    fill: 108,
    lamp: 5,
    warmth: 3300,
    exposure: 102,
    softness: 52,
  },
  Daylight: {
    time: 895,
    azimuth: 24,
    sun: 100,
    fill: 100,
    lamp: 12,
    warmth: 3100,
    exposure: 100,
    softness: 38,
  },
  Sunset: {
    time: 1030,
    azimuth: 29,
    sun: 116,
    fill: 77,
    lamp: 68,
    warmth: 2600,
    exposure: 103,
    softness: 44,
  },
  Night: {
    time: 1210,
    azimuth: 12,
    sun: 0,
    fill: 65,
    lamp: 123,
    warmth: 3000,
    exposure: 104,
    softness: 73,
  },
};
function editPartitions() {
  importFloorPlan(room.trace || "blank");
}
if (typeof module !== "undefined")
  module.exports = { bayRoute, lightingPresets };
