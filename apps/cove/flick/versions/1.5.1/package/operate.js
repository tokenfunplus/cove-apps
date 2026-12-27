"use strict";
let busy = false,
  tipTimer;
async function run(fn) {
  if (busy || locking) return;
  try {
    const result = fn();
    if (result?.then) {
      busy = true;
      await result;
    }
  } catch (e) {
    if (e.name !== "AbortError") fail(e);
  } finally {
    busy = false;
  }
}
function selected(p) {
  const [a, b] = range();
  return p.frames.slice(a, b + 1);
}
function move(to) {
  const [a, b] = range(),
    n = size();
  const target = clamp(to, 0, reel().frames.length - n);
  if (!current() || target === a) return;
  return transaction(
    (p) => p.frames.splice(target, 0, ...p.frames.splice(a, n)),
    {
      index: target,
      after: () => {
        if (n > 1) mark = target + n - 1;
      },
    },
  );
}
function frameRate(fps) {
  const n = clamp(fps, 2, 24);
  if (n !== reel().fps) return transaction((p) => (p.fps = n));
}
function hold(by) {
  if (!current()) return;
  const m = mark;
  return transaction(
    (p) => selected(p).forEach((f) => (f.h = clamp((f.h || 1) + by, 1, 96))),
    {
      after: () => (mark = m),
    },
  );
}
function help() {
  modal(
    "Inside Flick",
    `<p>Start a new reel from Reels, or edit the example. All edits are local. A shutter release opens Cove’s camera. Line up the result against your previous shot before saving.</p>
 ${label("The cutting bench")}<p>Drag film to reorder, tap a frame to inspect it. Select two endpoints to work on a range. On touch, slide the strip to browse. Use Edit arrows to move frames. Hold changes duration without creating copies.</p>
 ${label("The paper stage")}<p>Queue fox poses in either set. For a custom move, choose a rocket or robot and drag it. Shoot again to fix the pose in the film. Move it, then increase In-betweens to fill in the motion.</p>
 ${label("Shortcuts")}<div class="sheetText">Space    Play or pause
←  →     Step through frames
Shift + arrow    Extend selection
C    Capture      D    Duplicate
T    Caption      G    Grid
O    Onion skin    F    Screening room
[  ]    Shorten or hold
⌘ Z    Undo       ⇧ ⌘ Z    Redo</div>
 <p>Up to 144 frames per reel. Keep a separate export of your photos. Saving a reel on a paired phone requires editing access.</p>${foot("Got it")}`,
    { ok: closeSheet },
  );
}
function focusMode() {
  focused = !focused;
  document.body.classList.toggle("focus", focused);
  $("#transport").innerHTML = transport();
  updateScene();
  fit();
}
function setOnion() {
  onion = !onion;
  if (onion && !opacity) opacity = 34;
  $("#deck").innerHTML = deck();
  updateScene();
  if (onion && reel().frames.length < 2)
    say("Add a second frame to compare exposures.");
}
function changeZoom(by) {
  zoom = clamp(zoom + by, 0.65, 1.65);
  $("#tools").innerHTML = toolBar();
  buildFilm();
  highlight();
}
function doAction(a) {
  if (sheetOpen()) {
    if (a === "close") return cancelSheet();
    const [key, index] = a.split(":");
    return actions[key]?.(Number(index));
  }
  if (a !== "play") stop();
  const p = reel(),
    [lo, hi] = range();
  switch (a) {
    case "play":
      return play();
    case "first":
      return choose(0);
    case "next":
      return choose((at + 1) % p.frames.length);
    case "prev":
      return choose((at + p.frames.length - 1) % p.frames.length);
    case "help":
      return help();
    case "grid":
      grid = !grid;
      $("#transport").innerHTML = transport();
      return updateScene();
    case "focus":
      focusMode();
      if (focused) startScreening().catch(fail);
      return;
    case "mode":
      return transaction((d) => (d.mode = nextMode(d.mode)));
    case "new":
      return rename(true);
    case "rename":
      return rename();
    case "shelf":
      return library();
    case "plan":
      return storyboard();
    case "undo":
      return timeTravel(true);
    case "redo":
      return timeTravel(false);
    case "timer":
      return cameraSettings();
    case "camera":
      return camera();
    case "replace":
      return camera(true);
    case "import":
      return importMenu();
    case "puppets":
      return puppets();
    case "tutorial":
      return lesson();
    case "room":
      return studioMenu();
    case "sound":
      return soundDesk();
    case "framing":
      return framing();
    case "cue":
      return shotGuide();
    case "inspect":
      return inspectFrames();
    case "language":
      return showLanguage();
    case "adjust":
      if (current()?.actor)
        return theatre(castNames.indexOf(current().actor), true);
      if (current()) return adjust("edit");
      return;
    case "caption":
      return captions();
    case "export":
      return exportMenu();
    case "shoot":
    case "edit":
      tab = a;
      $("#deck").innerHTML = deck();
      return;
    case "retry":
      return render();
    case "ghost":
      return setOnion();
    case "speed":
      return speed();
    case "slower":
      return frameRate(p.fps - 1);
    case "faster":
      return frameRate(p.fps + 1);
    case "uniform":
      return transaction((p) =>
        selected(p).forEach((f) => (f.h = current().h || 1)),
      );
    case "less":
      return hold(-1);
    case "more":
      return hold(1);
    case "left":
      return move(lo - 1);
    case "right":
      return move(lo + 1);
    case "larger":
      return changeZoom(0.2);
    case "smaller":
      return changeZoom(-0.2);
    case "add":
      return modal(
        "Add after frame " + (current() ? at + 1 : 0),
        choice("camera", "Camera", "Capture with Cove") +
          choice("photos", "Images", "Import photographs") +
          choice("puppet", "Shapes", "Open puppet stages"),
        {
          camera: () => {
            closeSheet();
            return camera();
          },
          photos: importMenu,
          puppet: puppets,
        },
      );
    case "multi":
      mark = mark === null ? at : null;
      highlight();
      $("#tools").innerHTML = toolBar();
      if (mark !== null) say("Choose the other end of the range.");
      return;
    case "dup":
      if (current())
        return transaction(
          (d) => d.frames.splice(hi + 1, 0, ...clone(selected(d))),
          { index: hi + size() },
        );
      return;
    case "remove":
      if (current()) {
        const erase = () =>
          transaction((d) => d.frames.splice(lo, size()), {
            index: lo,
            after: closeSheet,
          });
        if (size() > 1)
          return modal(
            "Remove " + size() + " frames?",
            `<p>Undo is available until you switch reels or close Flick.</p>${foot("Remove", "Trash2", btn("close", "", "Cancel", "flat"))}`,
            { ok: erase },
          );
        return erase();
      }
      return;
    case "reverse":
      if (current())
        return transaction((d) => {
          if (mark === null) d.frames.reverse();
          else d.frames.splice(lo, size(), ...selected(d).reverse());
        });
      return;
    case "hide":
      $("#inbox").hidden = true;
      return;
    case "incoming":
      return reviewIdea();
  }
}
function changeSlider(el, n) {
  const min = +el.ariaValueMin,
    max = +el.ariaValueMax,
    v = clamp(Math.round(n), min, max);
  el.ariaValueNow = v;
  el.style.setProperty("--fraction", (100 * (v - min)) / (max - min) + "%");
  if (el.dataset.slider === "seek") {
    if (current() && at !== v) choose(v);
  } else if (el.dataset.slider === "alpha") {
    opacity = v;
    onion = v > 0;
    $("#pct").textContent = v + "%";
    $(".switch").ariaChecked = String(onion);
    updateScene();
  } else if (el.hasAttribute("data-dial")) {
    $(".knobTop").style.transform =
      "rotate(" + (((v - 2) / 22) * 276 - 138) + "deg)";
    $(".rateText b").textContent = v + " fps";
  } else slide?.(el.dataset.slider, v);
}
function hideTip() {
  clearTimeout(tipTimer);
  $("#hint").hidden = true;
}
document.addEventListener("pointerover", (e) => {
  hideTip();
  const t = e.target.closest("[data-hint]");
  if (!t || !t.dataset.hint || e.pointerType !== "mouse" || pointer) return;
  tipTimer = setTimeout(() => {
    if (!t.isConnected || !t.matches(":hover")) return;
    const r = t.getBoundingClientRect(),
      el = $("#hint");
    el.textContent = t.dataset.hint;
    el.hidden = false;
    el.style.left =
      clamp(
        r.left + r.width / 2 - el.offsetWidth / 2,
        5,
        innerWidth - el.offsetWidth - 5,
      ) + "px";
    el.style.top =
      (r.top > 50 ? r.top - el.offsetHeight - 8 : r.bottom + 8) + "px";
  }, 480);
});
document.addEventListener("pointerout", hideTip);
document.addEventListener("click", (e) => {
  hideTip();

  if (e.target === $("#veil") && !busy && !locking) return cancelSheet();
  const el = e.target.closest("[data-act]");
  if (
    el &&
    el.ariaDisabled !== "true" &&
    (!sheetOpen() || el.closest("#sheet"))
  ) {
    const active = el === document.activeElement;
    const act = el.dataset.act;
    if (
      busy &&
      sheetOpen() &&
      !locking &&
      ["cancel", "close"].includes(act) &&
      dismiss
    ) {
      cancelSheet();
      return;
    }
    run(() => doAction(act));
    if (active && !el.isConnected && !sheetOpen())
      document
        .querySelector('[data-act="' + act + '"]')
        ?.focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  const target = e.target;
  if (e.target.closest(".jog") && e.key.startsWith("Arrow")) {
    choose(at + (/Right|Up/.test(e.key) ? 1 : -1));
    e.preventDefault();
    return;
  }
  if (sheetOpen() && e.key === "Tab") {
    const keys = all('#sheet [tabindex="0"],#sheet [contenteditable]');
    if (
      (e.shiftKey && target === keys[0]) ||
      (!e.shiftKey && target === keys.at(-1))
    ) {
      e.preventDefault();
      keys[e.shiftKey ? keys.length - 1 : 0]?.focus();
    }
    return;
  }
  if (e.key === "Escape") {
    e.preventDefault();
    if (sheetOpen()) {
      if (!locking && (!busy || dismiss)) cancelSheet();
    } else if (focused) focusMode();
    else {
      stop();
      mark = null;
      render();
    }
    return;
  }
  if (target.isContentEditable) {
    if (e.key === "Enter" && !target.classList.contains("long")) {
      e.preventDefault();
      if (target.id === "name" || target.id === "text")
        run(() => doAction("ok"));
    }
    return;
  }
  if (target.matches("[role=slider]") && e.key.startsWith("Arrow")) {
    e.preventDefault();
    changeSlider(
      target,
      +target.ariaValueNow + (/Up|Right/.test(e.key) ? 1 : -1),
    );
    if (target.hasAttribute("data-dial"))
      run(() => frameRate(+target.ariaValueNow));
    return;
  }
  if ((e.key === "Enter" || e.key === " ") && target.hasAttribute("data-act")) {
    e.preventDefault();
    target.click();
    return;
  }
  if (sheetOpen() || busy || locking) return;
  if (e.metaKey || e.ctrlKey) {
    if (e.key.toLowerCase() === "z") {
      e.preventDefault();
      run(() => doAction(e.shiftKey ? "redo" : "undo"));
    }
    return;
  }
  if (/^Arrow(Left|Right)$/.test(e.key)) {
    e.preventDefault();
    choose(at + (e.key === "ArrowRight" ? 1 : -1), e.shiftKey);
    return;
  }
  const action = {
    " ": "play",
    home: "first",
    g: "grid",
    o: "ghost",
    f: "focus",
    d: "dup",
    c: "camera",
    t: "caption",
    backspace: "remove",
    delete: "remove",
    "[": "less",
    "]": "more",
    "?": "help",
  }[e.key.toLowerCase()];
  if (action && !e.altKey) {
    e.preventDefault();
    if (!e.repeat || ["more", "less"].includes(action))
      run(() => doAction(action));
  }
});
document.addEventListener("input", (e) => {
  if (
    e.target.dataset.limit &&
    e.target.textContent.length > +e.target.dataset.limit
  ) {
    e.target.textContent = Array.from(e.target.textContent)
      .slice(0, +e.target.dataset.limit)
      .join("");
    getSelection()?.selectAllChildren(e.target);
    getSelection()?.collapseToEnd();
  }
});
function slideTo(el, x) {
  const r = el.getBoundingClientRect();
  changeSlider(
    el,
    +el.ariaValueMin +
      ((x - r.x) / r.width) * (el.ariaValueMax - el.ariaValueMin),
  );
}
document.addEventListener("pointerdown", (e) => {
  hideTip();
  if (
    busy ||
    locking ||
    e.button !== 0 ||
    pointer ||
    e.target.closest(".trim,.jog")
  )
    return;
  const el = e.target.closest("[role=slider],.cell,#stage,#scene");
  if (!el) return;
  stop();
  const kind = el.hasAttribute("data-dial")
    ? "dial"
    : el.dataset.slider
      ? "slider"
      : el.id || "cell";
  pointer = {
    kind,
    el,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    base: +el.ariaValueNow,
    idx: +el.dataset.ix,
  };
  if (kind === "slider") slideTo(el, e.clientX);
  el.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  const d = pointer;
  if (!d || d.id !== e.pointerId) return;
  const dx = e.clientX - d.x,
    dy = e.clientY - d.y;
  if (Math.hypot(dx, dy) > 4) d.drag = true;
  if (d.kind === "cell" && d.drag) {
    const film = $("#film"),
      r = film.getBoundingClientRect();
    if (e.clientX < r.left + 36) film.scrollLeft -= 12;
    if (e.clientX > r.right - 36) film.scrollLeft += 12;
    const dest = Array.from(film.querySelectorAll(".cell")).reduce(
      (acc, item, i) =>
        item.offsetLeft <= e.clientX - r.left + film.scrollLeft ? i : acc,
      0,
    );
    all(".dropAt").forEach((n) => n.classList.remove("dropAt"));
    film.children[dest].classList.add("dropAt");
    d.dest = dest;
    d.el.style.opacity = 0.55;
    d.el.style.translate = dx + "px 0";
    d.el.style.zIndex = 4;
  }
  if (d.kind === "stage") {
    pan?.((dx * 1280) / d.el.offsetWidth, (dy * 720) / d.el.offsetHeight);
    d.x = e.clientX;
    d.y = e.clientY;
  }
  if (d.kind === "scene" && d.drag && current()) {
    d.start ??= at;
    choose(d.start + Math.round(dx / 18));
  }
  if (d.kind === "slider") slideTo(d.el, e.clientX);
  if (d.kind === "dial") changeSlider(d.el, d.base + (dx - dy) / 5);
});
function release(e) {
  const d = pointer;
  if (!d || e.pointerId !== d.id) return;
  pointer = null;
  const cancelled = e.type === "pointercancel";
  if (d.kind === "cell") {
    d.el.style.opacity = d.el.style.translate = d.el.style.zIndex = "";
    all(".dropAt").forEach((n) => n.classList.remove("dropAt"));
    if (cancelled) return;
    choose(d.idx, e.shiftKey, false);
    if (d.drag && d.dest !== undefined) run(() => move(d.dest));
  }
  if (d.kind === "dial") {
    if (!cancelled && d.drag) run(() => frameRate(+d.el.ariaValueNow));
    else if (!cancelled) run(speed);
    else $("#deck").innerHTML = deck();
  }
  if (d.kind === "scene" && !cancelled && !d.drag && current())
    run(() => doAction(focused ? "play" : "adjust"));
}
document.addEventListener("pointerup", release);
document.addEventListener("pointercancel", release);
$("#film").addEventListener(
  "wheel",
  (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && innerWidth > 779) {
      e.preventDefault();
      $("#film").scrollLeft += e.deltaY;
    }
  },
  { passive: false },
);
document.addEventListener("paste", (e) => {
  if (
    e.target.isContentEditable ||
    !e.clipboardData.files.length ||
    (sheetOpen() && !actions.pick)
  )
    return;
  e.preventDefault();
  run(() => files([...e.clipboardData.files]));
});
document.addEventListener("dragover", (e) => {
  e.preventDefault();
  if (!sheetOpen() || actions.pick || actions.load)
    document.body.classList.add("drop");
});
document.addEventListener("dragleave", (e) => {
  if (!e.relatedTarget) document.body.classList.remove("drop");
});
document.addEventListener("drop", (e) => {
  document.body.classList.remove("drop");
  e.preventDefault();
  if (!sheetOpen() || actions.pick || actions.load)
    run(() => files([...e.dataTransfer.files]));
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
  else pollChanges().catch(() => {});
});
async function start() {
  if (host) {
    await host.ready;
    await host.sql.migrate(migration);
    await adopt(await readShelf());
    host.actions.register("reel.review", reviewItems);
    host.ui.onContextChange((c) => {
      receive(c);
      actions.refreshExports?.().catch(fail);
      if (!locking && !pointer) {
        $("#bar").innerHTML = head();
        $("#deck").innerHTML = deck();
      }
    });
    receive(context());
    setInterval(() => pollChanges().catch(() => {}), 4000);
  }
  if (typeof initLanguage === "function") await initLanguage();
  render();
  new ResizeObserver(fit).observe($("#glass"));
  new ResizeObserver(() => {
    $("#film").style.setProperty(
      "--run",
      $("#film").lastElementChild.offsetLeft +
        $("#film").lastElementChild.offsetWidth +
        12 +
        "px",
    );
  }).observe($("#film"));
}
start().catch(() =>
  say("Flick could not load your shelf. Reconnect or reopen the app.", true),
);
