// The treads and the ramp followed by the traveller use the same span.
export const stairs = { height: 3.76, start: 1.05, end: 3.95, z: 3.06, rail: 2.12, steps: 17 };

const { height, start, end, rail } = stairs;
export const slope = height / (end - start);
// Run the smooth walking surface through the middle of each tread.
const first = start - ((end - start) * 0.5) / stairs.steps;
export const deckAt = (x) => Math.min(height, Math.max(0, (x - first) * slope));

// Both ends are open, but the railing on the long edge is continuous.
// The two storeys overlap to the left of the bottom step.
export function stairFloor(x, z, previous) {
  const clearance = 0.255;
  const lane = rail + 0.47;
  if (z >= lane && (x >= start || previous < height)) return deckAt(x);
  if (previous > 0 && previous < height) return null;
  if (x > start - clearance && z > rail - clearance) {
    if (previous === height) {
      if (x < end + clearance) return null;
    } else if (z < lane) return null;
  }
  return previous;
}
