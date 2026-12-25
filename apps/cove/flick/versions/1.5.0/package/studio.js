"use strict";
const ic = (n, w = 18) =>
  n
    ? `<svg aria-hidden="true" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">${glyphs[n]}</svg>`
    : "";
function btn(action, icon, label = "", style = "", tip = label, off = false) {
  return `<div role="button" class="key ${style}" data-act="${action}" tabindex="${off ? -1 : 0}" aria-label="${esc(tip)}" data-hint="${esc(tip)}" ${off ? 'aria-disabled="true"' : ""}>${ic(icon)}${label ? `<span>${esc(label)}</span>` : ""}</div>`;
}
const field = (name, value, ph = "", limit = 40, multi = false) =>
  `<div class="field ${multi ? "long" : ""}" role="textbox" aria-label="${esc(ph || name)}" id="${name}" data-ph="${esc(ph)}" data-limit="${limit}" contenteditable="plaintext-only" spellcheck="false">${esc(value)}</div>`;
const slider = (name, value, min, max, label) =>
  `<div tabindex="0" role="slider" aria-label="${esc(label)}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" data-slider="${name}" class="range" style="--fraction:${(100 * (value - min)) / (max - min)}%"><i></i></div>`;
const stepper = (min, plus, val, label, unit = "", off = false) =>
  `<div class="stepper">${btn(min, "Minus", "", "flat", "Decrease " + label, off)}<b>${val}${unit}</b>${btn(plus, "Plus", "", "flat", "Increase " + label, off)}</div>`;
let tab = "shoot",
  onion = false,
  opacity = 34,
  grid = false,
  playing = false,
  focused = false,
  pointer = null,
  zoom = 1,
  notice,
  serial = 0,
  thumbToken = 0,
  playID = 0,
  pausedLoad = false;
const modes = {
  once: ["StepForward", "Once"],
  loop: ["Repeat", "Loop"],
  bounce: ["ArrowLeftRight", "Bounce"],
};
const nextMode = (m) => ({ once: "loop", loop: "bounce", bounce: "once" })[m];
const sheetOpen = () => !$("#veil").hidden;
const fx = () => (current()?.puppet || current()?.actor ? "Pose" : "Align");
const head =
  () => `<div class="identity"><i></i><i></i><i></i><strong>Flick</strong></div>
<div class="vline"></div>
<div class="titleBlock">${btn("rename", "", reel().name, "flat title", "Rename reel") + ic("Pencil", 13)}<small>${!host ? "Preview · session only" : !writable() ? "Read only" : !revision ? "Sample reel" : context().phone ? "Saved to Mac" : "Saved locally"}</small></div>
<div class="push"></div>
${btn("new", "Plus", "", "flat addReel", "New reel")}${btn("shelf", "LibraryBig", "Reels", "flat compact", "Open reels & examples")}
${btn("plan", "Clapperboard", "Storyboard", "flat compact")}
${(!revision ? btn("tutorial", "Play", "My first film", "flat tutorial", "My first film") : "") + btn("sound", "AudioLines", "Sound", "flat compact", "Sound desk") + btn("room", "Menu", "", "flat", "Studio menu")}
${btn("help", "CircleHelp", "", "flat", "Studio guide & shortcuts")}
${btn("export", "ArrowUpRight", "Export", "hot", "Export reel", !current())}`;
function say(msg, sticky = false) {
  clearTimeout(notice);
  const e = $("#status");
  e.hidden = false;
  e.textContent = msg;
  if (!sticky) notice = setTimeout(() => (e.hidden = true), 3400);
}
function fail(e) {
  say(e?.message || "That action could not be completed.");
}
function toolBar() {
  const n = !current(),
    multi = mark !== null;
  return `${btn("inspect", "ScanLine", "", "flat", "Check frames", n)}<div class="label counter" data-count="${at + 1}/${reel().frames.length}">${ic("Film", 17)}${reel().frames.length} frames <b>·</b> ${seconds(reel())}s</div><div class="push"></div>${cueButton()}${btn("undo", "Undo2", "", "flat", "Undo · ⌘ Z", !undo.length) + btn("redo", "Redo2", "", "flat", "Redo · ⇧ ⌘ Z", !redo.length)}
 <div class="vline"></div>
 ${btn("multi", "SquareDashed", multi ? String(size()) + " selected" : "Select", "flat " + (multi ? "chosen" : "compact"), multi ? "Clear selection" : "Select a range", n)}
 ${btn("dup", "CopyPlus", "Duplicate", "flat compact", "Duplicate · D", n)}
 ${btn("reverse", "ArrowLeftRight", "", "flat", multi ? "Reverse selection" : "Reverse reel", n)}
 ${btn("caption", "Type", "", "flat", "Caption · T", n)}
 ${btn("remove", "Trash2", "", "flat danger", "Delete · Backspace", n)}
 <div class="vline wide"></div><div class="wide">${btn("smaller", "ZoomOut", "", "flat", "Smaller thumbnails", zoom <= 0.65)}${btn("larger", "ZoomIn", "", "flat", "Larger thumbnails", zoom >= 1.65)}</div>`;
}
function readout(i) {
  const p = reel();
  let t = 0;
  for (let j = 0; j < i; j++) t += p.frames[j].h || 1;
  return (
    pad(Math.floor(t / p.fps / 60)) +
    ":" +
    pad(Math.floor(t / p.fps) % 60) +
    "<b>:" +
    pad(t % p.fps) +
    "</b>"
  );
}
function transport() {
  const off = !current(),
    [icon, label] = modes[reel().mode];
  return `${btn("speed", "", reel().fps + " fps", "press mRate", "Frame rate")}<div class="lcd" id="time" aria-label="Minutes, seconds, frames">${readout(at)}</div>
 <div tabindex="0" role="slider" data-jog aria-label="Jog wheel" aria-valuemin="0" aria-valuemax="${Math.max(0, reel().frames.length - 1)}" aria-valuenow="${at}" class="jog"><i></i></div><div class="transportKeys">${btn("first", "SkipBack", "", "flat", "First frame · Home", off)}
 ${btn("prev", "ChevronLeft", "", "press", "Previous · ←", off)}
 ${btn("play", playing ? "Pause" : "Play", "", "play", playing ? "Pause · Space" : "Play · Space", off)}
 ${btn("next", "ChevronRight", "", "press", "Next · →", off)}
 ${btn("mode", icon, "", "flat " + (reel().mode === "once" ? "" : "lit"), label + " · switch to " + modes[nextMode(reel().mode)][1])}</div>
 <div class="utilities">${btn("framing", "Frame", "", "flat", "Aspect & transitions")}${btn("grid", "Grid3X3", "", "flat " + (grid ? "lit" : ""), "Rule of thirds · G")}
 ${btn("focus", focused ? "Minimize" : "Maximize", "", "flat", focused ? "Exit screening · Esc" : "Screening room · F")}</div>`;
}
function dial(val) {
  const angle = ((val - 2) / 22) * 276 - 138;
  return `<div class="dial" data-dial tabindex="0" role="slider" aria-label="Frame rate" aria-valuenow="${val}" aria-valuemin="2" aria-valuemax="24">
 ${Array.from({ length: 23 }, (_, i) => `<i style="transform:rotate(${(i / 22) * 276 - 138}deg)" class="${i % 5 ? "" : "fat"}"></i>`).join("")}
 <div class="knob"><div class="knobTop" style="transform:rotate(${angle}deg)"><b></b></div></div>
 </div>`;
}
function deck() {
  const f = current(),
    n = !f,
    edit = tab === "edit";
  const rate = `<div class="rate">${dial(reel().fps)}<div class="rateText"><div class="label">Speed</div>${stepper("slower", "faster", reel().fps, "frame rate", " fps")}</div></div>`;
  const ghost = `<div class="ghostControls"><div class="row">${ic("Layers", 18)}<strong>Onion skin</strong><div class="push"></div>
 <div tabindex="0" role="switch" aria-checked="${onion}" aria-label="Onion skin" data-act="ghost" class="switch"><i></i></div></div>
 <div class="row">${slider("alpha", opacity, 0, 90, "Previous frame opacity")}<b id="pct">${opacity}%</b></div></div>`;
  const shooting = `<div class="cameraRow">
 <div class="shutter" role="button" tabindex="0" data-act="camera" data-hint="Capture · C" aria-label="Capture"><div>${ic("Camera", 32)}</div></div>
 <div class="camTitle">Capture ${context().phone && !context().cameraLooks ? "" : btn("timer", "Timer", "", "flat", "Camera interval")} </div>
 </div>
 <div class="sources">${btn("import", "ImagePlus", "Import", "press", "Import photos")}
 ${btn("puppets", "Shapes", "Puppets", "press", "Animate fox & paper puppets")}</div>`;
  const editing = `<div class="editTools">
 <div class="row">${mark !== null ? btn("uniform", "Clock", "Hold", "press", "Hold") : `<strong>Hold</strong>`}${stepper("less", "more", f?.h || 1, "hold", "×", n)}</div>
 <div class="sources">${btn("adjust", f?.puppet || f?.actor ? "Move" : "Crop", fx(), "press", "Adjust current frame", n)}
 ${btn("caption", "Type", "Caption", "press", "Caption selection", n)}</div>
 <div class="sources">${btn("left", "MoveLeft", "", "press", "Move earlier", n)}
 ${btn("right", "MoveRight", "", "press", "Move later", n)}${btn("replace", "Replace", "", "press", "Replace from camera", n)}</div></div>`;
  return `<div class="tabs">${btn("shoot", "Aperture", "Shoot", edit ? "" : "active") + btn("edit", "SlidersHorizontal", "Edit", edit ? "active" : "")}</div>
 <div class="deckMain">${edit ? editing : shooting}</div>${ghost}${rate}`;
}
function updateScene(i = at) {
  const token = ++serial,
    p = reel(),
    f = p.frames[i],
    prev = p.frames[i === 0 && p.mode === "loop" ? p.frames.length - 1 : i - 1],
    ghost = onion && !playing && !focused && prev !== f && !!prev;
  const c = $("#scene"),
    label = $("#viewLabel"),
    empty = $("#empty");
  const [w, h] = outputSize(p);
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  $("#time").innerHTML = readout(i);
  $("#stamp").innerHTML = readout(i);
  const track = $("#track"),
    lastIndex = Math.max(0, p.frames.length - 1);
  track.ariaValueMax = lastIndex;
  track.ariaValueNow = i;
  track.style.setProperty("--fraction", (i / (lastIndex || 1)) * 100 + "%");
  const cue = nextCue(p).beat;
  const jog = $(".jog");
  if (jog) {
    jog.ariaValueNow = i;
    jog.style.setProperty("--angle", i * 28 + "deg");
  }
  $("#shotLine").textContent = cue
    ? "SHOT " + pad(p.beats.indexOf(cue) + 1) + "   /   " + cue.seconds + "s"
    : "FLICK   /   " + p.fps + " FPS";
  $("#shotText").textContent = cue?.line || p.name;
  $("#screen").classList.toggle("cinematic", playing || focused);
  $("#thirds").hidden = !grid || playing || focused;
  label.hidden = playing || focused || !f;
  label.innerHTML = `<i></i> ${String(i + 1).padStart(3, "0")} <span>/ ${String(p.frames.length).padStart(3, "0")}</span> ${ghost ? ic("Layers", 14) : ""}`;
  empty.innerHTML = "";
  if (!f) {
    drawFrame(c, null);
    empty.innerHTML = `${ic("Aperture", 42)}<b>Set your first frame</b><span>Capture a photo or drag images here.</span>${btn("puppets", "Shapes", "Choose a puppet", "glassKey")}`;
    return;
  }
  const paint = (img, old) => {
    if (serial === token) {
      composite(c, f, img, ghost ? prev : null, opacity / 100, old);
      if (playing) mixTransition(c, p, i);
    }
  };
  if (
    (f.puppet || assets.has(keyOf(f))) &&
    (!ghost || prev.puppet || assets.has(keyOf(prev)))
  )
    paint(
      assets.get(keyOf(f)) || preparedFelt(f.actor),
      ghost && assets.get(keyOf(prev)),
    );
  else {
    Promise.all([loadFrame(f), ghost ? loadFrame(prev) : null])
      .then(([a, b]) => paint(a, b))
      .catch(() => {
        if (serial !== token) return;
        if (playing) stop();
        drawFrame(c, null);
        empty.innerHTML = `<b>Photo unavailable</b>${btn("retry", "RefreshCw", "Retry", "glassKey")}`;
      });
  }
}
function buildFilm() {
  const film = $("#film"),
    p = reel(),
    token = ++thumbToken;
  film.style.setProperty("--frame", Math.round(108 * zoom) + "px");
  film.innerHTML =
    p.frames
      .map(
        (f, i) =>
          `<div class="cell" data-ix="${i}" tabindex="-1" role="button" aria-label="Frame ${i + 1}"><canvas width="288" height="162"></canvas><i class="trim" data-edge="${i}"></i><small>${pad(i + 1)}</small>${f.h > 1 || f.title ? `<b>${f.title ? "T " : ""}${f.h > 1 ? f.h + "×" : ""}</b>` : ""}</div>`,
      )
      .join("") + btn("add", "Plus", "", "add", "Insert after selection");
  const cells = Array.from(film.querySelectorAll(".cell"));
  cells.forEach((c, i) => {
    c.style.width = cellWidth(p.frames[i].h || 1) + "px";
    if (p.frames[i].transition) c.classList.add("cutpoint");
  });
  const order = cells
    .map((_, i) => i)
    .sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  film.style.setProperty(
    "--run",
    film.lastElementChild.offsetLeft +
      film.lastElementChild.offsetWidth +
      12 +
      "px",
  );
  const run = async () => {
    while (order.length && token === thumbToken) {
      const i = order.shift(),
        f = p.frames[i];
      try {
        const img = await proof(f);
        if (token === thumbToken) drawFrame(cells[i].firstChild, f, img);
      } catch {
        cells[i].classList.add("lost");
      }
    }
  };
  run();
  run();
  if (
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    film.dataset.reel !== p.id
  )
    film.animate(
      [
        { transform: "translateX(26px)", opacity: 0.35 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 240, easing: "ease-out" },
    );
  film.dataset.reel = p.id;
}
function highlight(index = at, scroll = true) {
  const film = $("#film"),
    [lo, hi] = range();
  $(".counter").dataset.count =
    (current() ? index + 1 : 0) + "/" + reel().frames.length;
  for (const el of film.querySelectorAll(".selected,.here"))
    el.classList.remove("selected", "here");
  if (!playing && mark !== null)
    for (let j = lo; j <= hi; j++) film.children[j]?.classList.add("selected");
  const cursor = film.children[index];
  if (!cursor || !current()) return;
  cursor.classList.add("here");
  if (scroll) {
    const left = cursor.offsetLeft - film.scrollLeft;
    if (left < 15 || left + cursor.offsetWidth > film.clientWidth - 15)
      film.scrollLeft = cursor.offsetLeft - film.clientWidth * 0.4;
  }
}
function render() {
  $("#bar").innerHTML = head();
  $("#transport").innerHTML = transport();
  $("#tools").innerHTML = toolBar();
  $("#deck").innerHTML = deck();
  buildFilm();
  highlight();
  updateScene();
  fit();
}
function choose(index, extend = false, scroll = true) {
  stop();
  if (!current()) return;
  if (extend && mark === null) mark = at;
  at = clamp(index, 0, reel().frames.length - 1);
  highlight(at, scroll);
  updateScene();
  $("#tools").innerHTML = toolBar();
  $("#deck").innerHTML = deck();
}
function fit() {
  const a = $("#glass"),
    s = $("#screen");
  const [w0, h0] = outputSize(reel()),
    ratio = w0 / h0;
  const w = Math.floor(
    Math.min(a.clientWidth - 12, (a.clientHeight - 12) * ratio),
  );
  const extra = a.clientHeight - w / ratio;
  a.classList.toggle("withCue", extra > 146 && !focused);
  a.classList.toggle("withTrack", extra > 80 && !focused);
  a.style.setProperty("--extra", extra + "px");
  s.style.width = Math.max(0, w) + "px";
  s.style.height = Math.max(0, w / ratio) + "px";
}
function stop() {
  if (!playing && !pausedLoad) return;
  playID++;
  stopSound();
  playing = false;
  pausedLoad = false;
  $("#transport").innerHTML = transport();
  highlight();
  updateScene();
}
async function play() {
  if (playing || pausedLoad) {
    stop();
    return;
  }
  if (!current()) return;
  const p = reel(),
    [lo, hi] = range(),
    partial = mark !== null && lo !== hi;
  const seq = partial
      ? ticks({ ...p, mode: "loop", frames: selected(p) }).map((i) => i + lo)
      : ticks(p),
    id = ++playID;
  const start =
    partial || (at === p.frames.length - 1 && p.mode === "once")
      ? 0
      : seq.indexOf(at);
  const offset =
    p.frames.slice(0, lo).reduce((sum, f) => sum + (f.h || 1), 0) / p.fps;
  pausedLoad = true;
  try {
    for (const index of seq.slice(start, start + 5))
      await loadFrame(p.frames[index]);
    if (id !== playID) return;
    if (p.tracks?.length)
      await startSound(
        p,
        partial ? offset : start / p.fps,
        partial || p.mode !== "once",
        partial ? offset : 0,
        partial ? offset + seq.length / p.fps : foleyEnd(p),
      );
  } catch (e) {
    pausedLoad = false;
    throw e;
  }
  if (id !== playID) return;
  pausedLoad = false;
  playing = true;
  $("#transport").innerHTML = transport();
  let clock = performance.now(),
    last = -1;
  function draw(now) {
    if (id !== playID) return;
    const n = start + Math.floor((Math.max(0, now - clock) * p.fps) / 1000);
    if (n >= seq.length && !partial && p.mode === "once") {
      stop();
      return;
    }
    const i = seq[Math.max(0, n) % seq.length];
    if (i !== last) {
      const item = p.frames[i];
      if (!item.puppet && !assets.has(keyOf(item))) {
        clock = now - ((n - start) * 1000) / p.fps;
        loadFrame(item)
          .then(() => {
            if (id === playID) {
              clock = performance.now() - ((n - start) * 1000) / p.fps;
              requestAnimationFrame(draw);
            }
          })
          .catch((e) => {
            if (id === playID) {
              stop();
              fail(e);
            }
          });
        return;
      }
      at = i;
      last = i;
      updateScene(i);
      highlight(i);
      for (let j = 1; j <= 3; j++)
        loadFrame(p.frames[seq[(n + j) % seq.length]]).catch(() => {});
    }
    requestAnimationFrame(draw);
  }
  draw(clock);
}
