const transcriptLimit = 20;
const lowWatermark = 1;
const batchSize = 4;

export function tavernConversation({ generate, cancel, onChange }) {
  let running = false, current = null, request = null, error = null;
  let history = [], queue = [], cancellation = Promise.resolve();

  function publish() {
    if (error && !current && !queue.length) running = false;
    onChange({ running, error, waiting: running && !current && !queue.length, spoken: history.length });
  }

  async function refill() {
    if (!running || request || error || queue.length > lowWatermark) return;
    const ticket = { sent: false };
    request = ticket;
    try {
      await cancellation;
      if (request !== ticket) return;
      const continuity = [...history, ...(current ? [current] : []), ...queue];
      const seen = new Set(continuity.map(turn => turn.line));
      const next = [];
      for (let attempt = 0; attempt < 2 && next.length < 2; attempt++) {
        ticket.sent = true;
        const lines = await generate([...continuity, ...next].slice(-6));
        if (request !== ticket) return;
        ticket.sent = false;
        for (const turn of lines) {
          if (next.length === batchSize) break;
          if (seen.has(turn.line)) continue;
          seen.add(turn.line);
          next.push(turn);
        }
      }
      if (!next.length) error = "tavernUnclear";
      queue.push(...next);
    } catch (failure) {
      if (request !== ticket) return;
      const detail = String(failure?.message ?? "");
      error = /choose|model.*(settings|install|unavailable)|allow ai|disabled/i.test(detail)
        ? "tavernModelRequired" : "tavernFailed";
    } finally {
      if (request === ticket) {
        request = null;
        publish();
      }
    }
  }

  function stop() {
    const pending = request;
    request = null;
    running = false;
    error = null;
    current = null;
    queue = [];
    if (pending?.sent) cancellation = Promise.resolve().then(cancel).catch(() => {});
    publish();
  }

  return {
    start() {
      if (running) return;
      running = true;
      error = null;
      publish();
      void refill();
    },
    take() {
      if (!running || current || !queue.length) return null;
      current = queue.shift();
      publish();
      void refill();
      return current;
    },
    finish() {
      if (!current) return;
      history.push(current);
      if (history.length > transcriptLimit) history.shift();
      current = null;
      publish();
      void refill();
    },
    stop,
    reset() {
      history = [];
      stop();
    },
  };
}
