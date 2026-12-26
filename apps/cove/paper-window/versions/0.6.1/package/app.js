(() => {
  const $ = (id) => document.getElementById(id);
  const { labels, names } = PaperScenes;
  const timer = PaperTimer;
  const stage = PaperStage($("window"));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let sound;
  const sceneOrder = [7, 8, 9, 0, 1, 2, 3, 4, 5, 6];
  const tallPanel = matchMedia("(max-width: 540px) and (min-height: 650px)");
  const root = document.documentElement;
  let state,
    session,
    requested,
    noticeTimer,
    queue = Promise.resolve();
  let tickPending = false,
    needsGesture = false,
    frame,
    previous = 0,
    retryAt = 0;
  let previewVolume = null;
  const intervals = document.querySelectorAll(".interval");
  // Keep recent edits visible while older SQL writes finish. Rapid changes
  // to adjacent controls must not move the slider or clear a checkbox.
  const pendingEdits = new Set();
  const preferences = () => pendingEdits.size ? Object.assign({}, state, ...pendingEdits) : state;
  function text(id, value) {
    if ($(id).textContent !== value) $(id).textContent = value;
  }
  function notify(message, duration = 3500) {
    clearTimeout(noticeTimer);
    $("notice").hidden = false;
    text("notice", message);
    if (duration) noticeTimer = setTimeout(() => ($("notice").hidden = true), duration);
  }
  function enableAudio() {
    sound.stop();
    if (needsGesture) return;
    needsGesture = true;
    $("activate").hidden = false;
  }
  function activated() {
    if (!state) return;
    try {
      sound.unlock(state.scene);
      needsGesture = false;
      $("activate").hidden = true;
    } catch {
      enableAudio();
    }
  }
  function clock(ms) {
    const seconds = Math.ceil(ms / 1000);
    return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
  }
  function reportReturn() {
    if ($("book").inert) return;
    const access = session.access;
    if (access.timerEnded) notify("Your last timer ended. Start focus to set a new reminder.", 6500);
    else if (access.missedBreak) notify("A break passed while you were away. Your timer kept going.", 6500);
    access.missedBreak = access.timerEnded = false;
  }
  function paint(now) {
    const left = timer.remaining(state, now);
    const { phase, paused, focusMinutes } = state;
    const rest = phase === "rest";
    const focus = phase === "focus";
    const position = timer.position(state, now);
    const seconds = clock(left);
    const status = paused ? "Paused" : rest ? "Look away" : focus ? "Focus" : "Back in";
    const interval = phase === "idle" ? "" : status + " · " + seconds;
    for (const node of intervals) {
      if (node.textContent !== interval) node.textContent = interval;
    }
    const stillClosing = reduce.matches && phase === "closing";
    text("time", focus || stillClosing ? seconds : rest ? "00:00" : clock(focusMinutes * 60000));
    text("restTime", rest ? seconds : "00:00");
    text("edge", rest ? seconds : "");
    text("spokenTime", seconds);
    const count = timer.today(state, now);
    text("today", count + (count === 1 ? " break today" : " breaks today"));
    const settled = rest && state.quietView && position >= 12;
    const shade = $("shade");
    if (previous === 0 || (!paused && !settled && !reduce.matches) || settled !== shade.classList.contains("dim")) {
      shade.classList.toggle("dim", settled);
      const time = reduce.matches ? (rest ? 15 : 0) : settled ? 12 : position;
      stage.draw(time, settled, reduce.matches);
    }
    const settings = preferences();
    const mix = previewVolume === null ? settings : { ...settings, volume: previewVolume, muted: false };
    if (!needsGesture && !document.hidden) sound.sync(mix, now, position, state);
  }
  function desktopSettings() {
    $("window").dataset.clock = "local";
    $("stopSession").hidden = !state.looping;
    text("timingNote", state.phase === "idle"
      ? "Focus repeats. A standalone break runs once."
      : "New lengths apply to the next interval.");
    text("reminder", "Keep Paper Window open for break reminders.");
    text("desktopNote", "Keep Paper Window open for reminders. This edition does not run in the background.");
  }
  function showState(next) {
    const before = state;
    state = next;
    const { phase, paused, muted, volume, music, ambience, scene, focusMinutes, breakSeconds } = state;
    const idle = phase === "idle",
      rest = phase === "rest",
      closing = phase === "closing";
    const root = $("window");
    root.dataset.phase = phase;
    root.dataset.paused = String(paused);
    root.dataset.skipped = String(state.skipped);
    const title = paused ? "Paused" : idle || !state.looping ? "Focus time" : "Next break in";
    text("heading", reduce.matches && closing ? "Closing in" : title);
    if (before?.phase !== phase || before.paused !== paused) {
      text(
        "announcement",
        paused
          ? "Paused"
          : rest
            ? "Look away for " + Math.ceil(timer.remaining(state, Date.now()) / 1000) + " seconds"
            : closing
              ? "Welcome back"
              : idle
                ? "Ready to focus"
                : "Focusing",
      );
    }
    $("start").hidden = !idle;
    $("pause").hidden = idle;
    $("pause").inert = closing && !paused;
    $("pause").querySelector("span").textContent = paused ? "Resume" : "Pause";
    $("pause")
      .querySelector("use")
      .setAttribute("href", paused ? "#play" : "#bars");
    $("break").hidden = phase === "focus" && paused;
    $("pause").classList.toggle("paper", paused);
    text("break", idle ? "Take a break" : "Break now");
    $("break").title = idle ? "Take a single break" : "End this focus interval and start a break";
    $("break").inert = rest || closing;
    $("break").setAttribute("aria-hidden", String(rest || closing));
    $("break").classList.toggle("paper", !idle);
    $("skip").hidden = !rest;
    $("reset").hidden = !state.looping || closing || rest;
    const quiet = muted || !volume || (!music && !ambience && !state.returnCue);
    if (quiet && needsGesture) {
      needsGesture = false;
      $("activate").hidden = true;
    }
    $("mute")
      .querySelector("use")
      .setAttribute("href", quiet ? "#volumeOff" : "#volumeOn");
    $("mute").title = quiet ? "Enable sound" : "Mute";
    $("mute").setAttribute("aria-label", $("mute").title);
    const settings = preferences();
    for (const id of ["focusMinutes", "breakSeconds"]) $(id).value = String(settings[id]);
    if (previewVolume === null) $("volume").value = String(settings.volume);
    for (const id of ["music", "ambience", "rotate", "returnCue", "quietView"]) $(id).checked = settings[id];
    renderFavorites(settings);
    text("level", (previewVolume ?? settings.volume) + "%");
    const changed = (phase === "focus" && state.duration !== focusMinutes * 60000) ||
      (rest && state.duration !== breakSeconds * 1000);
    text("schedule", changed
      ? "Next · " + focusMinutes + " min / " + breakSeconds + " sec"
      : focusMinutes + " min focus · " + breakSeconds + " sec break");
    if (requested !== scene) {
      requested = scene;
      $("thumbnail").src = "art/" + names[scene] + ".webp";
      document.documentElement.style.setProperty("--scenery", 'url("art/' + names[scene] + '.webp")');
      text("sceneName", labels[scene]);
      for (const button of $("choices").children)
        button.setAttribute("aria-pressed", String(+button.dataset.scene === scene));
      stage
        .mount(scene)
        .then(() => {
          if (requested !== scene) return;
          previous = 0;
          paint(Date.now());
          if ($("book").inert) {
            $("book").inert = false;
            $("notice").hidden = true;
            reportReturn();
          }
        })
        .catch(() => {
          requested = undefined;
          $("window").setAttribute("aria-busy", "false");
          $("book").inert = false;
          notify("This scene could not load. Choose another scene.", 6000);
        });
    }
    desktopSettings();
    reportReturn();
    previous = 0;
    paint(Date.now());
  }

  // Serialize writes, including edits made while a previous control is saving.
  function dispatch(action, value) {
    const now = Date.now();
    const displayed = state;
    if (action === "settings") pendingEdits.add(value);
    queue = queue
      .then(async () => {
        let next;
        try {
          next = await session.run(action, value, now, displayed);
        } finally {
          if (action === "settings") pendingEdits.delete(value);
        }
        if (next !== state || action === "settings") showState(next);
        else {
          desktopSettings();
          reportReturn();
          if (action === "tick") retryAt = Date.now() + 500;
        }
      })
      .catch(() => {
        if (action === "tick") retryAt = Date.now() + 5000;
        showState(state);
        notify(
          action === "refresh"
            ? "Could not sync this timer. Check that Cove is connected."
            : "Could not save this change. Check that Cove is connected.",
        );
      });
    return queue;
  }
  function animate(stamp) {
    frame = requestAnimationFrame(animate);
    if (!state || document.hidden) return;
    const now = Date.now();
    if (!state.paused && state.phase !== "idle" && now >= state.deadline && now >= retryAt && !tickPending) {
      tickPending = true;
      dispatch("tick").finally(() => {
        tickPending = false;
      });
    }
    const moving =
      (state.phase === "rest" && !(state.quietView && state.deadline - now <= state.duration - 8000)) ||
      state.phase === "closing" ||
      (state.phase === "focus" && state.deadline - now < 3000);
    const gap = state.paused ? 500 : moving && !reduce.matches ? 1000 / 65 : 100;
    if (stamp - previous < gap) return;
    paint(now);
    previous = stamp;
  }

  // A tall panel has room for direct scene selection. Reuse the same buttons
  // in a dialog on shorter screens and in the expanded landscape view.
  function layoutScenes() {
    const embedded = tallPanel.matches;
    if ($("gallery").open) $("gallery").close();
    $(embedded ? "tray" : "gallery").append($("choices"));
    $("tray").hidden = !embedded;
    $("scenePicker").setAttribute("aria-controls", embedded ? "tray" : "gallery");
    if (embedded) $("scenePicker").setAttribute("aria-expanded", "true");
    else $("scenePicker").removeAttribute("aria-expanded");
    $("scenePicker").setAttribute("aria-haspopup", embedded ? "false" : "dialog");
  }
  function contextChanged(context) {
    $("expand").hidden = context.surface !== "panel" || context.width > 740 || !cove.supports?.("ui.requestExpand");
  }
  function renderFavorites({ favorites, rotate }) {
    let count = 0;
    for (const button of $("favoritesList").children) {
      const selected = !!(favorites & (1 << +button.dataset.favorite));
      if (selected) count++;
      button.setAttribute("aria-pressed", String(selected));
    }
    text("selection", count ? count + " selected" : "All scenes");
    text("rotationHint", !rotate
      ? "Turn on rotation in Settings to use your favorites."
      : count ? "Only selected scenes will rotate." : "Choose scenes to rotate, or leave all ten in the mix.");
    $("clearFavorites").disabled = !count;
  }
  function updateFavorites(favorites) {
    dispatch("settings", { favorites });
    renderFavorites(preferences());
  }
  function buildControls() {
    for (const [id, options, unit] of [
      ["focusMinutes", [1, 5, 10, 15, 20, 25, 30, 45, 60], " min"],
      ["breakSeconds", [20, 30, 45, 60, 90, 120], " sec"],
    ]) {
      for (const n of options) $(id).add(new Option(n + unit, String(n)));
      $(id).onchange = () => dispatch("settings", { [id]: +$(id).value });
    }
    for (const id of ["music", "ambience", "rotate", "returnCue", "quietView"]) {
      $(id).onchange = () => {
        const patch = { [id]: $(id).checked };
        if (["music", "ambience", "returnCue"].includes(id) && patch[id]) patch.muted = false;
        dispatch("settings", patch);
      };
    }
    $("stopSession").onclick = () => dispatch("reset");
    $("volume").oninput = () => {
      previewVolume = +$("volume").value;
      text("level", previewVolume + "%");
      paint(Date.now());
    };
    $("volume").onchange = () => {
      const volume = +$("volume").value;
      previewVolume = null;
      dispatch("settings", { volume, muted: false });
    };
    for (const i of sceneOrder) {
      const button = document.createElement("button");
      button.dataset.scene = i;
      button.title = labels[i];
      button.setAttribute("aria-label", labels[i]);
      const image = new Image();
      image.src = "art/" + names[i] + ".webp";
      image.alt = "";
      button.append(image, labels[i]);
      button.onclick = () => {
        if ($("gallery").open) $("gallery").close();
        dispatch("settings", { scene: i });
      };
      $("choices").append(button);
      const favorite = document.createElement("button");
      favorite.dataset.favorite = i;
      favorite.append(image.cloneNode(), labels[i]);
      favorite.onclick = () => updateFavorites(preferences().favorites ^ (1 << i));
      $("favoritesList").append(favorite);
    }
    $("pickFavorites").onclick = () => $("favoritesDialog").showModal();
    $("clearFavorites").onclick = () => updateFavorites(0);
    for (const id of ["start", "break", "pause", "skip", "reset"]) $(id).onclick = () => dispatch(id);
    $("mute").onclick = () => {
      const { volume, muted, music, ambience, returnCue } = preferences();
      const patch = { muted: !muted && volume > 0 && (music || ambience || returnCue) };
      if (!volume) patch.volume = 35;
      if (!music && !ambience && !returnCue) patch.music = true;
      dispatch("settings", patch);
    };
    $("expand").onclick = async () => {
      try {
        if ((await cove.ui.requestExpand()).ok) return;
      } catch {}
      notify("Open the page view for more room.");
    };
    $("settings").onclick = () => {
      $("preferences").showModal();
      $("preferences").querySelector(".pane").scrollTop = 0;
      dispatch("checkAccess");
    };
    $("scenePicker").onclick = () => {
      if (tallPanel.matches) {
        $("tray").hidden = !$("tray").hidden;
        $("scenePicker").setAttribute("aria-expanded", String(!$("tray").hidden));
        return;
      }
      $("gallery").showModal();
      $("choices").querySelector('[aria-pressed="true"]').focus();
    };
    layoutScenes();
    tallPanel.addEventListener("change", layoutScenes);
    for (const dialog of document.querySelectorAll("dialog")) {
      for (const button of dialog.querySelectorAll("[data-close]")) button.onclick = () => dialog.close();
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const { left, right, top, bottom } = dialog.getBoundingClientRect();
        if (event.clientY < top || event.clientY > bottom || event.clientX < left || event.clientX > right)
          dialog.close();
      });
    }
    document.addEventListener("click", activated, true);
    document.addEventListener("keydown", (event) => {
      if (
        event.code !== "Space" ||
        event.repeat ||
        event.target !== document.body ||
        document.querySelector("dialog[open]")
      )
        return;
      event.preventDefault();
      activated();
      dispatch(state.phase === "idle" ? "start" : "pause");
    });
  }
  function foreground() {
    if (!state || document.hidden) return;
    dispatch("checkAccess").then(() => {
      previous = 0;
    });
  }
  async function boot() {
    await cove.ready;
    const store = PaperStore(cove.sql);
    sound = PaperSound(enableAudio, store);
    session = PaperActivity.connect(cove, store);
    buildControls();
    reduce.addEventListener("change", () => { if (state) showState(state); });
    contextChanged(cove.ui.getContext());
    cove.ui.onContextChange(contextChanged);
    await store.open();
    showState(await session.run("open", null, Date.now()));
    if (state.phase === "focus" && !state.muted && state.volume && (state.music || state.ambience || state.returnCue))
      enableAudio();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) sound.stop();
      else foreground();
    });
    window.addEventListener("focus", foreground);
    window.addEventListener("pagehide", () => {
      sound.stop();
      cancelAnimationFrame(frame);
    });
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        foreground();
        frame = requestAnimationFrame(animate);
      }
    });
    // Check menu actions and shared SQL only while this window is visible.
    async function poll() {
      if (!document.hidden) await dispatch("refresh");
      setTimeout(poll, state.activity ? 2200 : 5000);
    }
    setTimeout(poll, 2200);
    frame = requestAnimationFrame(animate);
  }
  boot().catch(() => notify("Paper Window could not open its timer. Reopen the app in Cove.", 0));
})();
