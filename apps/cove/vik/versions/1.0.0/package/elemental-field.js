import * as T from './three.js';

// Nearby grass samples one small moving field, independent of the number of
// fires, damp patches and gusts. Red is charring, green is moisture. The last
// two channels store the direction and strength of the air pushing the grass.
const side = 128,
  step = 3;
const sat = (x) => Math.max(0, Math.min(1, x));
export function fieldPaint(shared) {
  if (!shared) return () => {};
  const data = new Uint8Array(side * side * 4);
  const tex = new T.DataTexture(data, side, side);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  const baseline = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i += 4) baseline[i + 2] = baseline[i + 3] = 128;
  tex.needsUpdate = true;
  const offset = new T.Vector3();
  shared.elementOrigin = { value: offset };
  shared.elementMap = { value: tex };
  let last = -1;
  return (p, effects) => {
    if (!effects || !(effects.patches.length || effects.bursts.length)) {
      offset.z = 0;
      return;
    }
    if (offset.z && last < p.time && p.time - last < 0.048) return;
    last = p.time;
    const left = Math.floor(p.x * step) - side / 2,
      back = Math.floor(p.z * step) - side / 2;
    data.set(baseline);
    let active = false;
    function mark(e, gust) {
      const { kind, dx, dz, age, life } = e;
      if (gust ? kind !== 'wind' : !['fire', 'wet', 'char', 'ice'].includes(kind)) return;
      const t = sat(age / life);
      const r = Math.max(0.4, e.r) * step;
      const x = e.x * step - left,
        z = e.z * step - back;
      const fade = kind === 'char' ? 1 - t : sat((life - age) * 2);
      for (let j = Math.max(0, Math.floor(z - r)); j < Math.min(side, z + r); j++) {
        for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(side, x + r); i++) {
          const d = Math.hypot(i + 0.5 - x, j + 0.5 - z) / r;
          if (d > 1) continue;
          const idx = (j * side + i) * 4;
          active = true;
          const strength = fade * sat((1 - d) * 4);
          if (gust) {
            const f = 127 * strength * Math.sin(Math.PI * t);
            data[idx + 2] = 128 + f * dx;
            data[idx + 3] = 128 + f * dz;
          } else {
            const index = idx + (kind === 'wet' || kind === 'ice' ? 1 : 0);
            data[index] = Math.max(data[index], strength * 255);
          }
        }
      }
    }
    for (const e of effects.patches) mark(e, false);
    for (const e of effects.bursts) mark(e, true);
    offset.set(left / step, back / step, active ? step / side : 0);
    tex.needsUpdate = active;
  };
}
