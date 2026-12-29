// One cook, one of each named tool. A passive wait keeps its tool occupied.
// Times are relative to now, so an extension only moves unfinished steps.
export function plan(dishes, completed = [], running = []) {
  const done = new Set(completed);
  const available = new Map();
  const owner = new Map();
  const dishFree = dishes.map(() => 0);
  let handsFree = 0;
  function reserve(slot) {
    const { dish, step, end } = slot;
    const part = dishes[dish].steps[step];
    dishFree[dish] = end;
    if (part.tool && part.tool !== "none") available.set(part.tool, end);
    if (!part.passive) handsFree = end;
  }
  for (const current of running) {
    done.add(current.id);
    reserve(current);
  }

  const queues = dishes.map((recipe, dish) => {
    const queue = [];
    let tail = 0,
      hasWait = false;
    for (let step = recipe.steps.length - 1; step >= 0; step--) {
      const id = dish + ":" + step;
      if (done.has(id)) continue;
      const part = recipe.steps[step];
      const length = Math.max(0, Number(part.minutes) || 0);
      tail += length;
      hasWait ||= !!part.passive;
      queue.push({ dish, step, id, length, tail, part, hasWait });
    }
    return queue;
  });

  const result = [];
  // Adjacent pan/pot steps are one continuous dish. Keep that tool for
  // the same recipe, even when we put another dish on during a simmer.
  function hold(queue) {
    const next = queue.at(-1);
    if (!next) return;
    const { dish, step, part } = next;
    if ((part.tool === "pan" || part.tool === "pot") && dishes[dish].steps[step - 1]?.tool === part.tool)
      owner.set(part.tool, dish);
  }
  queues.forEach(hold);
  while (true) {
    let best;
    for (const queue of queues) {
      const item = queue.at(-1);
      if (!item) continue;
      const holder = owner.get(item.part.tool);
      if (holder !== undefined && holder !== item.dish) continue;
      const start = Math.max(
        dishFree[item.dish],
        available.get(item.part.tool) || 0,
        item.part.passive ? 0 : handsFree,
      );
      // Start long simmers early. Once they're under way, finish chopping
      // before heating other pans. Never interrupt a dish already on the stove.
      const waiting = item.part.passive
        ? 4
        : holder !== undefined
          ? 3
          : item.hasWait
            ? 2
            : item.part.tool === "board"
              ? 1
              : 0;
      if (
        !best ||
        start < best.start ||
        (start === best.start &&
          (waiting > best.waiting || (waiting === best.waiting && item.tail > best.tail)))
      ) {
        best = { ...item, start, waiting, end: start + item.length };
      }
    }
    if (!best) break;
    queues[best.dish].pop();
    reserve(best);
    owner.delete(best.part.tool);
    hold(queues[best.dish]);
    result.push({ id: best.id, dish: best.dish, step: best.step, start: best.start, end: best.end });
  }
  // Work backwards from the serving time. Leave prep and already-hot
  // sequences in place, and move quick finishes into real gaps as late as
  // possible, preserving the order of each tool and of the cook's hands.
  const horizon = Math.max(0, ...dishFree);
  const deadline = dishes.map(() => horizon);
  let handsBy = horizon;
  available.clear();
  for (let i = result.length - 1; i >= 0; i--) {
    const slot = result[i],
      { dish, step } = slot;
    const parts = dishes[dish].steps;
    const { tool, passive } = parts[step];
    const usesTool = tool && tool !== "none";
    const onStove = (t) => t === "pan" || t === "pot";
    let first = step;
    while (first && onStove(parts[first - 1].tool)) first--;
    const hot = first < step && done.has(dish + ":" + first);
    if (tool !== "board" && !hot) {
      const latest = Math.min(
        deadline[dish],
        passive ? horizon : handsBy,
        usesTool ? (available.get(tool) ?? horizon) : horizon,
      );
      // A wait must be started by the cook before their next hands-on step.
      const gap = Math.min(latest - slot.end, (result[i + 1]?.start ?? horizon) - slot.start);
      if (gap > 1e-8) {
        slot.start += gap;
        slot.end += gap;
      }
    }
    deadline[dish] = slot.start;
    if (usesTool) available.set(tool, slot.start);
    if (!passive) handsBy = slot.start;
  }
  return result;
}

// One household pan fits about three portions and a pot about six.
// Never split the author's base yield. Repeat a whole hot sequence per batch,
// not each step in isolation. Passive waits retain the original duration.
export function forServings(recipe, servings) {
  const base = recipe.servings || 2;
  if (!Number.isFinite(servings) || servings <= base || servings > 12) return recipe;
  const parts = recipe.steps;
  const hot = (s) => s.tool === "pan" || s.tool === "pot";
  const first = parts.findIndex(hot);
  const last = parts.findLastIndex(hot);
  const capacity = Math.max(base, parts.some((s) => s.tool === "pan") ? 3 : 6);
  const batches = first < 0 ? 1 : Math.ceil(servings / capacity);
  const steps = [];
  function append(part, batch = 0) {
    const factor = servings / (batch ? batches : 1) / base;
    const variable = part.tool === "board" ? 0.65 : 0.3;
    const minutes = part.passive
      ? part.minutes
      : Math.ceil(part.minutes * (1 + variable * Math.max(0, factor - 1)));
    steps.push({ ...part, minutes, ...(batch && batches > 1 ? { batch, batches } : {}) });
  }
  if (first < 0) {
    for (const part of parts) append(part);
  } else {
    for (const part of parts.slice(0, first)) append(part);
    for (let batch = 1; batch <= batches; batch++)
      for (let i = first; i <= last; i++) append(parts[i], batch);
    for (const part of parts.slice(last + 1)) append(part);
  }
  return { ...recipe, steps, batches };
}

export function batchLabel(step, lang) {
  if (!step.batch) return "";
  return (
    (lang === "zh"
      ? "第 " + step.batch + "/" + step.batches + " 批"
      : "Batch " + step.batch + "/" + step.batches) + " · "
  );
}

export function estimate(dishes, servings) {
  const menu = servings ? dishes.map((recipe) => forServings(recipe, servings)) : dishes;
  return Math.ceil(plan(menu).reduce((max, slot) => Math.max(max, slot.end), 0));
}

// Timers can run down without the page open. A dish only advances and
// releases its pan when the cook explicitly checks off the step.
export function kitchen(dishes, state, time) {
  const now = state.pausedAt || time;
  const running = state.running.map((slot) => ({
    ...slot,
    start: 0,
    end: Math.max(0, slot.until - now) / 60000,
  }));
  const pending = plan(dishes, state.completed, running);
  const part = ({ dish, step }) => dishes[dish].steps[step];
  const busy = running.find((slot) => !part(slot).passive);
  const next = pending[0];
  const blocked =
    !next ||
    running.some(
      (other) =>
        other.dish === next.dish ||
        (part(next).tool && part(next).tool !== "none" && part(next).tool === part(other).tool),
    );
  const due = running.find((slot) => !slot.end);
  const upcoming = !busy && !due && !blocked && next.start > 0 && running.length ? next : null;
  const soonest = running.reduce((best, slot) => (!best || slot.until < best.until ? slot : best), null);
  const first = busy || due || (blocked || upcoming ? soonest : next);
  return {
    first,
    upcoming,
    parallel: running.filter((slot) => slot !== first),
    queue: pending.filter((slot) => slot !== first),
    remaining: Math.max(0, ...running.map((x) => x.end), ...pending.map((x) => x.end)),
  };
}

export function pauseOrResume(state, time) {
  if (state.pausedAt) {
    const gap = Math.max(0, time - state.pausedAt);
    state.startedAt += gap;
    for (const timer of state.running) timer.until += gap;
    state.pausedAt = 0;
  } else {
    state.pausedAt = time;
  }
}
