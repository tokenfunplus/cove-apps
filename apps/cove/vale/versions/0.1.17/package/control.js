// Preserve full control durations against armies. Heroes have a short
// recovery window so chaining stuns cannot erase their opportunity to react.
export function disable(g, e, duration, status = 'stun') {
  if (e.kind === 'ashwing') duration = Math.min(duration, 0.65);
  if (e.kind === 'hero') {
    const repeated = e.resolveUntil > g.time;
    duration = Math.min(duration, repeated ? 0.45 : 1.4);
    if (!repeated) e.resolveUntil = g.time + 4;
  }
  e[status] = Math.max(e[status] || 0, g.time + duration);
}
