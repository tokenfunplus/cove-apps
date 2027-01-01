import * as T from './three.js';
import { ancientSwimmer, drift } from './old-swimmer.js';

// Two families circle at different depths and in opposite directions.
// A calf follows a shorter track just inside its parent's wake.
export const pod = [
  // radius, mean elevation, size, phase, angular speed
  [163, -326, 1.04, 0, 0.033],
  [132, -350, 0.45, -0.97, 0.033],
  [163, -315, 0.93, 2.01, 0.033],
  [163, -320, 0.81, 3.98, 0.033],
  [119, -229, 0.84, 0.81, -0.039],
  [96, -254, 0.36, 1.88, -0.039],
  [119, -232, 0.72, 3.84, -0.039],
];
export function resident(member, time, offset = 0, out = new T.Vector3()) {
  const [r, y, , phase, rate] = member;
  const a = (time - 157) * rate + phase + (Math.sign(rate) * offset) / r;
  return out.set(
    -2680 + r * Math.cos(a),
    y + 6 * Math.sin(a * 2 + 0.4) + 3 * Math.sin(time * 0.13 + phase),
    175 + r * Math.sin(a),
  );
}
export function migrants(mesh) {
  let shared;
  const school = [null, ...pod].map((member, index) => {
    const scale = member ? member[2] : 1;
    const track = Array.from({ length: 33 }, () => new T.Vector3());
    const travel = { value: 0 };
    let body;
    function sample(t, i) {
      const offset = (i - 17) * 6 * scale;
      return member ? resident(member, t, offset, track[i]) : drift(t, offset, track[i]);
    }
    return (p) => {
      const inWater = p.depth > 151 && p.x < -1590 && p.x > -3230 && p.z > -585 && p.z < 790;
      // Cull from beyond the stone throat. Nothing synchronises to the rider.
      const inside = !member || (p.x < -2360 && p.depth > 165);
      const visible = inWater && inside && sample(p.time, 17).distanceTo(p) < (p.x < -2260 ? 605 : 367);
      if (visible && !body) {
        const model = member ? (shared ??= ancientSwimmer(true)) : ancientSwimmer();
        body = mesh(
          model,
          { ANCIENT: 1 },
          {
            track: { value: track },
            travel,
            resident: { value: member ? 1 : 0 },
            stature: { value: scale },
          },
        );
        body.layers.set(3);
        body.frustumCulled = false;
      }
      if (!body) return;
      body.visible = visible;
      if (!visible) return;
      travel.value = p.time * (1 + (1 - scale) * 0.37) + index * 4.23;
      for (let i = 0; i < track.length; i++) if (i !== 17) sample(p.time, i);
    };
  });
  return (p) => {
    for (const update of school) update(p);
  };
}
