// The beta.29 edition uses the same timer, audio lease and database as 0.7.
globalThis.PaperActivity = {
  project(state, _item, now) {
    return state.activity ? PaperTimer.update(state, "reset", now) : state;
  },
  connect(_cove, store) {
    const access = { supported: false, allowed: false, timerEnded: false, missedBreak: false };
    async function run(action, value, now, displayed) {
      const state = await store.read();
      // Never convert a host schedule into a second, unowned timer on upgrade.
      if (state.activity) {
        access.timerEnded = true;
        return store.apply("activity", null, now);
      }
      if (action === "checkAccess" || action === "refresh") return state;
      if (action === "open" || action === "tick") return store.apply("tick", null, now);
      if (action === "settings") return store.apply(action, value, now);
      if (displayed && (displayed.paused !== state.paused ||
          displayed.phase !== state.phase || displayed.deadline !== state.deadline)) return state;
      return store.apply(action, value, now);
    }
    return { access, run };
  },
};
