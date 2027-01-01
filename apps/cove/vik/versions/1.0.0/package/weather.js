import { randomStream, smooth } from './valley.js';

// A gust and its foley share an eight-second envelope. Use simulation time
// so the wind cannot run on ahead while the trail guide is open.
export function breezeAt(time, climate) {
  const id = Math.floor(time / 29);
  const rand = randomStream(1357 ^ Math.imul(id + 1, 194739));
  const start = id * 29 + (id === 0 ? 2.7 : rand() * 12);
  const rate = 0.91 + rand() * 0.16;
  const age = (time - start) * rate;
  const strength = 0.68 + 0.32 * rand();
  const lift = smooth(0, 3.65, age) * (1 - smooth(3.7, 8, age));
  const crosswind = Math.max(0, (climate?.wind ?? 0) - .08);
  return { id,age,rate,strength, gust: Math.min(1.35, strength*lift + crosswind*(.87+.13*Math.sin(time*1.9))) };
}
