// Keep at most one bounded message per worker in flight. A new destination
// replaces queued work immediately, even if an older batch is still running.
export function terrainQueue(factory, count) {
  const slots = [];
  let id = 0, todo = [], pending = 0, accept;
  function cancel() {
    id++;
    todo = [];
    pending = 0;
    accept = null;
  }
  function stop() {
    cancel();
    for (const slot of slots) slot.worker.terminate();
    slots.length = 0;
  }
  function send(slot) {
    if (slot.busy || !todo.length) return;
    const batch = todo.splice(-8);
    slot.busy = true;
    try {
      slot.worker.postMessage({ id, batch });
    } catch {
      stop();
    }
  }
  for (let i = 0; i < count; i++) {
    try {
      const worker = factory();
      const slot = { worker, busy: false };
      slots.push(slot);
      worker.onmessage = ({ data }) => {
        slot.busy = false;
        if (data.id === id) {
          pending -= data.tiles.length;
          for (const tile of data.tiles) accept(tile);
        }
        send(slot);
      };
      worker.onerror = worker.onmessageerror = (event) => {
        event.preventDefault();
        stop();
      };
    } catch {
      stop();
      break;
    }
  }
  return {
    cancel, stop,
    get pending() { return pending; },
    get available() { return slots.length > 0; },
    start(batch, receive) {
      cancel();
      if (!slots.length) return;
      accept = receive;
      todo = batch;
      pending = todo.length;
      for (const slot of slots) send(slot);
    },
    // The foreground can help after preloading the buildings and vegetation.
    take() {
      if (!todo.length) return;
      pending--;
      return todo.pop();
    },
  };
}

export function backgroundTerrain() {
  // Cove runs apps with an opaque origin and workers disabled. Do not try
  // to create one there. The identical sampler can be sliced across frames.
  const allowed = typeof Worker !== 'undefined' &&
    (globalThis.origin !== 'null' || location.protocol === 'file:');
  const count = !allowed ? 0 : navigator.hardwareConcurrency >= 6 ? 2 : 1;
  return terrainQueue(() => new Worker('./terrain-worker.js', { type: 'module' }), count);
}
