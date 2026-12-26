// Wall-clock state is serializable. A tick that crosses no boundary does not need a write.
globalThis.PaperTimer = (() => {
  const focusOptions = [1, 5, 10, 15, 20, 25, 30, 45, 60];
  const breakOptions = [20, 30, 45, 60, 90, 120];
  const sceneCount = 10;
  // Only settings added after the first release are optional in saved records.
  const addedSettings = {
    background: true,
    systemAlerts: true,
    menuBar: true,
    favorites: 0,
    quietView: false,
    returnCue: false,
  };
  const defaults = {
    ...addedSettings,
    scene: 7,
    focusMinutes: 20,
    breakSeconds: 20,
    music: true,
    ambience: true,
    muted: false,
    volume: 35,
    rotate: true,
  };

  function dateKey(now) {
    const d = new Date(now);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
  }

  function today(state, now) {
    return state.day === dateKey(now) ? state.count : 0;
  }

  function enter(state, phase, now, duration = 0) {
    return {
      ...state,
      phase,
      paused: false,
      held: 0,
      duration,
      deadline: now + duration,
      looping: phase === "focus" || (phase !== "idle" && state.looping),
      skipped: false,
      closingFrom: 24,
    };
  }

  function initial(now) {
    return enter({ ...defaults, day: dateKey(now), count: 0 }, "idle", now);
  }

  function settingAllowed(key, value) {
    if (key === "scene") return Number.isInteger(value) && value >= 0 && value < sceneCount;
    if (key === "favorites") return Number.isInteger(value) && value >= 0 && value < 2 ** sceneCount;
    if (key === "focusMinutes") return focusOptions.includes(value);
    if (key === "breakSeconds") return breakOptions.includes(value);
    if (key === "volume") return Number.isInteger(value) && value >= 0 && value <= 100;
    return typeof value === "boolean";
  }

  function valid(state) {
    if (!state || typeof state !== "object") return false;
    if (!Object.keys(defaults).every((key) => settingAllowed(key, state[key]))) return false;
    const { phase, looping, paused, held, deadline, duration, skipped, closingFrom, day, count } = state;
    if (![looping, paused, skipped].every((value) => typeof value === "boolean")) return false;
    if (!Number.isSafeInteger(deadline) || !Number.isSafeInteger(duration)) return false;
    if (!Number.isSafeInteger(held) || (paused ? held <= 0 || held > duration : held !== 0)) return false;
    if (typeof day !== "string" || !/^\d{4}-\d{1,2}-\d{1,2}$/.test(day)) return false;
    if (!Number.isSafeInteger(count) || count < 0) return false;
    if (state.activity) {
      const { runId, revision, cycle, skippedRests } = state.activity;
      if (
        !looping ||
        typeof runId !== "string" ||
        !runId ||
        ![revision, cycle, skippedRests].every((n) => Number.isSafeInteger(n) && n >= 0)
      )
        return false;
    }
    if (skipped) {
      return (
        phase === "closing" &&
        (state.activity ? duration === 6000 : !paused && duration > 0 && duration <= 3000) &&
        Number.isFinite(closingFrom) &&
        closingFrom >= 4 &&
        closingFrom <= 24
      );
    }
    if (closingFrom !== 24) return false;
    switch (phase) {
      case "idle":
        return !paused && !looping && duration === 0;
      case "focus":
        return looping && focusOptions.includes(duration / 60000);
      case "rest":
        return breakOptions.includes(duration / 1000);
      case "closing":
        return (!paused || !!state.activity) && duration === 6000;
      default:
        return false;
    }
  }

  function remaining(state, now) {
    if (state.phase === "idle") return state.focusMinutes * 60000;
    if (state.paused) return state.held;
    return Math.min(state.duration, Math.max(0, state.deadline - now));
  }

  // Map real intervals onto the original 30-second paper choreography.
  function position(state, now) {
    const left = remaining(state, now);
    const elapsed = state.phase === "idle" ? Math.max(0, now - state.deadline) : state.duration - left;
    if (state.phase === "rest") {
      if (elapsed < 8000) return 4 + elapsed / 1000;
      return 12 + (12 * (elapsed - 8000)) / (state.duration - 8000);
    }
    if (state.phase === "closing") {
      const end = state.closingFrom < 12 ? 0 : 30;
      return state.closingFrom + (end - state.closingFrom) * (elapsed / state.duration);
    }
    const drift = 1.3 * (1 - Math.cos((elapsed * Math.PI) / 7000));
    if (state.phase === "idle" || left >= 3000) return drift;
    return drift + (4 - drift) * (1 - left / 3000);
  }

  function focus(state, now) {
    return enter(state, "focus", now, state.focusMinutes * 60000);
  }

  function rest(state, now) {
    return enter(state, "rest", now, state.breakSeconds * 1000);
  }

  // Start just after a manual pick, even when it is outside the favorites.
  // Bound work by the number of scenes, including after many cycles away.
  function nextScene({ scene, rotate, favorites }, steps = 1) {
    if (!rotate || !steps) return scene;
    if (!favorites) return (scene + (steps % sceneCount)) % sceneCount;
    const choices = [];
    for (let offset = 1; offset <= sceneCount; offset++) {
      const index = (scene + offset) % sceneCount;
      if (favorites & (1 << index)) choices.push(index);
    }
    return choices[(steps - 1) % choices.length];
  }

  function tick(state, now) {
    if (state.paused || state.phase === "idle" || state.deadline > now) return state;
    // Returning to an overdue focus gives the user one full break. Never simulate
    // a sequence of completed cycles while the app was closed or the Mac slept.
    if (state.phase === "focus") return rest(state, now);
    if (state.phase === "rest") {
      const completed = state.deadline;
      state = enter(
        {
          ...state,
          day: dateKey(completed),
          count: today(state, completed) + 1,
        },
        "closing",
        completed,
        6000,
      );
      if (now < state.deadline) return state;
    }
    if (!state.looping) return enter(state, "idle", now);
    if (!state.skipped) state = { ...state, scene: nextScene(state) };
    return focus(state, now);
  }

  function update(state, action, now, value) {
    switch (action) {
      case "tick":
        return tick(state, now);
      case "start":
        if (state.phase === "idle") return focus(state, now);
        break;
      case "break":
        if (state.phase === "idle" || (state.phase === "focus" && !state.paused)) return rest(state, now);
        break;
      case "pause":
        if (state.phase !== "focus" && state.phase !== "rest") break;
        if (state.paused) return { ...state, paused: false, deadline: now + state.held, held: 0 };
        if (now < state.deadline) return { ...state, paused: true, held: remaining(state, now) };
        break;
      case "skip": {
        if (state.phase !== "rest") break;
        const closingFrom = position(state, now);
        // Reverse a partial reveal. Once fully open, continue toward the close.
        const duration = closingFrom < 12 ? Math.round(250 * closingFrom) : 3000;
        return { ...enter(state, "closing", now, duration), skipped: true, closingFrom };
      }
      case "reset":
        if (state.phase !== "idle") {
          const { activity, ...local } = state;
          return enter(local, "idle", now);
        }
        break;
      case "settings": {
        if (!value || typeof value !== "object") break;
        const patch = {};
        for (const key of Object.keys(defaults)) {
          if (settingAllowed(key, value[key]) && value[key] !== state[key]) patch[key] = value[key];
        }
        if (Object.keys(patch).length) return { ...state, ...patch };
        break;
      }
    }
    return state;
  }

  function restore(state) {
    const value = { ...addedSettings, ...state };
    if (!valid(value)) throw new Error("The saved timer is invalid.");
    return value;
  }
  return { initial, valid, update, remaining, position, today, dateKey, restore, nextScene };
})();
