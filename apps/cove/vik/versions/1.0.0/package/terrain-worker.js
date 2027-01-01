import { makeField } from './valley.js';
import { sample, paint, maskLength, heightLength } from './terrain-samples.js';

// Only immutable terrain crosses the boundary. The main thread owns the
// moving camera, simulation, tile lifetime, and every WebGL object.
const field = makeField();
self.onmessage = ({ data: { id, batch } }) => {
  const buffers = [];
  const tiles = batch.map((spec) => {
    const heights = spec.cached ? null : new Float32Array(heightLength);
    const mask = new Float32Array(maskLength);
    if (heights) {
      sample(field, spec, heights);
      buffers.push(heights.buffer);
    }
    paint(spec, mask);
    buffers.push(mask.buffer);
    return { key: spec.key, heights, mask };
  });
  self.postMessage({ id, tiles }, buffers);
};
