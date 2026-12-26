// One cook, exclusive stations and at most four dishes. Times are absolute
// milliseconds. The public duration, wait and cleanup fields use minutes.
globalThis.DinerCore = (() => {
  "use strict";
  const MIN = 60000;
  const started = (d) => d.start != null;
  const done = (d) => d.end != null;
  const cleanup = (d) => (d.cleanup ?? 0) * MIN;

  function requireState(ok, reason) {
    if (!ok) throw new Error(reason);
  }

  function timestamp(value) {
    requireState(Number.isSafeInteger(value) && Math.abs(value) < 8.64e15, "Choose a valid time.");
  }

  function validate(meal, now) {
    timestamp(now);
    timestamp(meal.target);
    requireState(["draft", "live", "served"].includes(meal.phase), "Unknown dinner state.");
    requireState(Array.isArray(meal.dishes) && meal.dishes.length <= 4, "Plan up to four dishes.");
    const ids = new Set();
    for (const d of meal.dishes) {
      requireState(typeof d.id === "string" && d.id && !ids.has(d.id), "Each dish needs a unique ID.");
      ids.add(d.id);
      requireState(typeof d.name === "string" && d.name.trim(), "Name the dish.");
      requireState(typeof d.station === "string" && d.station.trim(), "Choose the equipment.");
      requireState(typeof d.hands === "boolean", "Choose hands-on or unattended.");
      requireState(Number.isInteger(d.minutes) && d.minutes >= 1 && d.minutes <= 240, "Use 1 to 240 whole minutes.");
      for (const n of [d.wait ?? 0, d.cleanup ?? 0]) {
        requireState(Number.isSafeInteger(n) && n >= 0 && n <= 1440, "Use whole minutes from 0 to 1440.");
      }
      if (started(d)) {
        timestamp(d.start);
        timestamp(d.due);
        requireState(meal.phase !== "draft" && d.due > d.start, "Check the start and timer times.");
        if (done(d)) {
          timestamp(d.end);
          requireState(d.end >= d.start, "The finish cannot precede the start.");
        }
      } else {
        requireState(!done(d) && d.due == null, "Confirm the start first.");
      }
    }
    if (meal.phase === "served") {
      timestamp(meal.servedAt);
      requireState(meal.dishes.length && meal.dishes.every((d) => done(d) && d.end <= meal.servedAt),
        "Confirm all finish times before serving.");
    }
  }

  // Find the nearest free cook interval in a sorted list of real commitments.
  function after(time, length, occupied) {
    for (const slot of occupied) {
      if (time + length <= slot.start) break;
      time = Math.max(time, slot.end);
    }
    return time;
  }

  function before(time, length, occupied) {
    for (let i = occupied.length - 1; i >= 0; i--) {
      if (time >= occupied[i].end) break;
      time = Math.min(time, occupied[i].start - length);
    }
    return time;
  }

  // A projected release can set the plan, but only an explicit out action
  // releases a station. A wash is needed only between uses of that station.
  function commitments(dishes, now) {
    const pinned = dishes.filter(started);
    const pending = dishes.filter((d) => !started(d));
    const released = (d) => d.end ?? Math.max(now, d.due);
    const cook = [];
    const stations = new Map();
    const washing = [];
    const active = pinned.filter((d) => !done(d));
    let forecast = now;
    for (const d of pinned) {
      const end = released(d);
      forecast = Math.max(forecast, end);
      if (d.hands) cook.push({ start: d.start, end });
      const prev = stations.get(d.station);
      if (!prev || !done(d) || end > released(prev)) stations.set(d.station, d);
    }
    cook.sort((a, b) => a.start - b.start);
    const free = new Map();
    const lastUses = Array.from(stations.values()).sort((a, b) => released(a) - released(b));
    for (const d of lastUses) {
      let end = released(d);
      if (cleanup(d) && pending.some((p) => p.station === d.station)) {
        const start = after(end, cleanup(d), cook);
        end = start + cleanup(d);
        cook.push({ start, end });
        cook.sort((a, b) => a.start - b.start);
        if (done(d)) washing.push({ d, start, end });
      }
      free.set(d.station, end);
    }
    function blockers(d) {
      const ids = active.filter((p) => p.station === d.station || (p.hands && d.hands)).map((p) => p.id);
      for (const wash of washing) {
        if (wash.end > now && (wash.d.station === d.station || (d.hands && wash.start <= now))) ids.push(wash.d.id);
      }
      return ids;
    }
    return { cook, free, forecast, pending, washing, blockers };
  }

  function* orders(items) {
    if (!items.length) yield [];
    for (const first of items) {
      for (const rest of orders(items.filter((d) => d !== first))) yield [first, ...rest];
    }
  }

  // For each order, the forward pass finds the earliest feasible dinner.
  // The reverse pass fits the dishes as late as possible to reduce waiting.
  function schedule(meal, now, facts, order) {
    const equipment = new Map(facts.free);
    let forecast = Math.max(meal.target, facts.forecast);
    let cookFree = now;
    const steps = order.map((dish, index) => {
      const station = dish.station;
      const duration = dish.minutes * MIN;
      const wash = order.slice(index + 1).some((d) => d.station === station) ? cleanup(dish) : 0;
      // An unattended dish only needs the cook during its changeover.
      const offset = dish.hands ? 0 : duration;
      const length = duration + wash - offset;
      let start = Math.max(now, equipment.get(station) ?? now);
      if (length) {
        start = after(Math.max(cookFree, start + offset), length, facts.cook) - offset;
        cookFree = start + offset + length;
      }
      const due = start + duration;
      equipment.set(station, due + wash);
      forecast = Math.max(forecast, due);
      return { dish, duration, wash, offset, length, due };
    });

    equipment.clear();
    let cookLimit = Infinity;
    const proposed = new Map();
    for (const step of steps.reverse()) {
      const { dish, duration, wash, offset, length } = step;
      const deadline = meal.staggered ? Math.max(meal.target, step.due) : forecast;
      const stationLimit = equipment.get(dish.station) ?? Infinity;
      let start = Math.min(deadline, stationLimit - wash) - duration;
      if (length) {
        start = before(Math.min(start + offset, cookLimit - length), length, facts.cook) - offset;
        cookLimit = start + offset;
      }
      equipment.set(dish.station, start);
      proposed.set(dish.id, { start, due: start + duration });
    }

    const serveAt = meal.staggered ? Math.max(now, meal.target) : forecast;
    let worst = 0;
    let total = 0;
    const rows = meal.dishes.map((d) => {
      const { start, due } = proposed.get(d.id) ?? d;
      const blockedBy = started(d) ? [] : facts.blockers(d);
      let status;
      if (done(d)) status = "done";
      else if (started(d)) status = due <= now ? "check" : "running";
      else if (blockedBy.length) status = "blocked";
      else status = start <= now ? "ready" : "planned";
      const wait = Math.max(0, serveAt - (d.end ?? Math.max(now, due))) / MIN;
      const excess = Math.max(0, wait - (d.wait ?? 0));
      worst = Math.max(worst, excess);
      total += wait;
      return { id: d.id, start, due: d.end ?? due, status, blockedBy, wait, excess };
    });
    return { rows, forecast, worst, total };
  }

  function nextAction(rows, dishes) {
    const hands = new Map(dishes.map((d) => [d.id, d.hands]));
    const checks = rows.filter((r) => r.status === "check");
    if (checks.length) {
      return checks.sort((a, b) => Number(hands.get(b.id)) - Number(hands.get(a.id)) || a.due - b.due)[0];
    }
    const active = new Set(rows.filter((r) => r.status === "running").map((r) => r.id));
    const time = (r) => active.has(r.id) ? r.due : r.start;
    const choices = rows.filter((r) => r.status !== "done" && !r.blockedBy.some((id) => active.has(id)));
    return choices.sort((a, b) => time(a) - time(b) || Number(active.has(b.id)) - Number(active.has(a.id)))[0] ?? null;
  }

  function plan(meal, now) {
    validate(meal, now);
    if (meal.phase === "served") {
      now = meal.servedAt;
      meal = { ...meal, target: now };
    }
    const facts = commitments(meal.dishes, now);
    let best;
    for (const order of orders(facts.pending)) {
      const s = schedule(meal, now, facts, order);
      // Stable ticket order breaks ties since orders() visits that order first.
      if (!best || s.forecast < best.forecast ||
          (s.forecast === best.forecast && (s.worst < best.worst ||
            (s.worst === best.worst && s.total < best.total)))) best = s;
    }
    return { rows: best.rows, forecast: best.forecast, next: nextAction(best.rows, meal.dishes) };
  }

  function apply(meal, action, now) {
    validate(meal, now);
    const dishes = meal.dishes.map((d) => ({ ...d }));
    const updated = { ...meal, dishes };
    const get = (id) => {
      const dish = dishes.find((d) => d.id === id);
      requireState(dish, "Choose a dish in this dinner.");
      return dish;
    };
    function start(d, at, previousStart) {
      timestamp(at);
      requireState(at <= now, "The actual start cannot be in the future.");
      requireState(!started(d), "This dish has already started.");
      const facts = commitments(dishes, now);
      // Correcting the cook's start must not turn an appliance's deferred
      // wash into a past event if the cook was already busy at release.
      const deferred = (p) => previousStart != null && d.hands && p.station !== d.station &&
        done(p) && previousStart <= p.end && at <= p.end;
      requireState(facts.blockers(d).every((id) => deferred(get(id))), "The cook or equipment is still busy.");
      const prior = dishes.filter((p) => done(p) && p !== d);
      for (const p of prior) {
        if (p.station === d.station) requireState(p.end + cleanup(p) <= at, "That station was still in use.");
        if (d.hands && p.hands) requireState(p.end <= at, "The cook was busy then.");
      }
      for (const wash of facts.washing) {
        if (d.hands || d.station === wash.d.station) {
          requireState(wash.end <= at || deferred(wash.d), "Cleanup was still in progress.");
        }
      }
      d.start = at;
      d.due = at + d.minutes * MIN;
    }
    function running(id, correcting = false) {
      const d = get(id);
      requireState(started(d) && !done(d), "Choose a running dish.");
      requireState(correcting || d.start <= now, "Check the clock before updating this dish.");
      return d;
    }

    requireState(meal.phase !== "served", "This dinner has already been served.");
    if (action.type === "target") {
      timestamp(action.at);
      updated.target = action.at;
      if (action.staggered != null) updated.staggered = !!action.staggered;
    } else if (action.type === "adopt") {
      requireState(meal.phase === "draft" && dishes.length, "Choose a draft with at least one dish.");
      updated.phase = "live";
    } else {
      requireState(meal.phase === "live", "Use this plan before starting a timer.");
      switch (action.type) {
        case "start":
          start(get(action.id), action.at ?? now);
          break;
        case "out":
        case "swap":
          running(action.id).end = now;
          if (action.type === "swap") start(get(action.nextId), now);
          break;
        case "extend": {
          const d = running(action.id);
          const by = action.minutes ?? 1;
          requireState(Number.isInteger(by) && by > 0 && by <= 240, "Add 1 to 240 whole minutes.");
          d.due = Math.max(now, d.due) + by * MIN;
          break;
        }
        case "correct": {
          const d = running(action.id, true);
          const previousStart = d.start;
          const duration = d.due - d.start;
          delete d.start;
          delete d.due;
          start(d, action.at, previousStart);
          d.due = d.start + duration;
          break;
        }
        case "serve":
          requireState(dishes.length && dishes.every(done), "Confirm each dish is out before serving.");
          requireState(dishes.every((d) => d.end <= now), "Check the clock before serving.");
          updated.phase = "served";
          updated.servedAt = now;
          break;
        default:
          throw new Error("Unknown dinner action.");
      }
    }
    return updated;
  }

  return Object.freeze({ plan, apply });
})();
