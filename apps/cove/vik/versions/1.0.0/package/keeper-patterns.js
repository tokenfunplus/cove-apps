// All positions are captured on the first frame of a tell. Combat and the
// ground projection use the same geometry, even if the player runs away.
const { abs, hypot, max, min, sin, cos } = Math;
export const keepers = {
  falls: { health: 24, reach: 11.6, pace: 4.7 },
  lake: { health: 29, reach: 9.4, pace: 3.9 },
  wood: { health: 26, reach: 8.3, pace: 5.2 },
};

export function keeperPattern(e, p) {
  const { x, z, yaw, keeper: kind } = e;
  const late = e.phase === 2;
  const dx = sin(yaw),
    dz = -cos(yaw);
  if (kind === 'falls') {
    // Avoid pushing the mill guardian through the doorway or the walls
    // when the traveler lures it to the edge of the chamber.
    const endX = dx < 0 ? -13.35 : 13.35,
      endZ = dz < 0 ? -82.3 : -52.5;
    const length = max(
      0,
      min(dx ? (endX - x) / dx : Infinity, dz ? (endZ - z) / dz : Infinity, hypot(p.x - x, p.z - z) + 3.1),
    );
    return {
      kind,
      x,
      z,
      yaw,
      dx,
      dz,
      length,
      width: late ? 1.96 : 1.63,
      windup: late ? 1.12 : 1.33,
      duration: 0.36 + length / (late ? 29 : 24),
    };
  }
  if (kind === 'lake') {
    // The pocket under the shell stays dry for the entire wave.
    return {
      kind,
      x,
      z,
      yaw,
      inner: late ? 3.04 : 3.5,
      outer: late ? 11.3 : 9.5,
      windup: late ? 1.21 : 1.39,
      duration: late ? 0.93 : 1.16,
    };
  }
  const flowers = [{ x: p.x, z: p.z }];
  // Two diagonals point back toward the caster. In the second half they
  // mirror across the player, leaving both sideways dodge paths clear.
  for (const row of late ? [-1, 1] : [-1]) {
    for (const s of [-1, 1]) {
      const a = p.x + row * 3.65 * dx - s * 2.87 * dz;
      const b = p.z + row * 3.65 * dz + s * 2.87 * dx;
      if (abs(a) < 14.5 && b < -51.5 && b > -83.5) flowers.push({ x: a, z: b });
    }
  }
  return {
    kind,
    x,
    z,
    yaw,
    flowers,
    radius: late ? 2.38 : 1.96,
    windup: late ? 1.27 : 1.49,
    duration: 0.56,
  };
}

export function waveRadius(mark, t) {
  return mark.inner + (mark.outer - mark.inner) * t;
}

export function dangerAt(mark, p, t, previous = t) {
  if (mark.kind === 'falls') {
    const a = p.x - mark.x,
      b = p.z - mark.z;
    const forward = a * mark.dx + b * mark.dz;
    return (
      abs(a * mark.dz - b * mark.dx) <= mark.width &&
      forward >= previous * mark.length - 0.12 &&
      forward <= t * mark.length + 1.2
    );
  }
  if (mark.kind === 'lake') {
    const d = hypot(p.x - mark.x, p.z - mark.z);
    return (
      d >= mark.inner &&
      d <= mark.outer &&
      d >= waveRadius(mark, previous) - 0.35 &&
      d <= waveRadius(mark, t) + 0.35
    );
  }
  return mark.flowers.some((o) => hypot(p.x - o.x, p.z - o.z) <= mark.radius);
}
