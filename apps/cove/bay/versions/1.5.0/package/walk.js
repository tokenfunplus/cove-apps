"use strict";
const clockLabel = (t) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(t % 60).padStart(2, "0");
function walkIn(layout = room, preview = false) {
  if (
    $("dialog[open]") &&
    !(preview && $("#samplesPanel[open]") && !$("#tour"))
  )
    return;
  layout = verify(layout);
  const route = bayRoute(layout),
    windowShot = route.windowView(),
    shot = sampleViewpoint(layout, route);
  const start = shot ? { x: shot[0], z: shot[1] } : route.find();
  const back = tr(preview ? "Back to samples" : "Back to editor");
  const modal = document.createElement("dialog");
  modal.id = "tour";
  modal.setAttribute("aria-label", tr("Bay 3D preview"));
  const settings = { ...(layout.lighting || lightingPresets.Daylight) };
  const viewState = {};
  const listen = new AbortController(),
    on = (el, event, cb, opts = {}) =>
      el.addEventListener(event, cb, { ...opts, signal: listen.signal });
  const at = (id) => modal.querySelector("#" + id);
  const sliders = (data, group = "") =>
    data
      .map(
        ([
          name,
          label,
          min,
          max,
          unit = "",
          step = 1,
        ]) => `<label class="tune"><span>${tr(label)}</span><output for="light-${name}"></output>
    <input type="range" id="light-${name}" data-${group || "light"}="${name}" data-unit="${unit}" min="${min}" max="${max}" step="${step}"></label>`,
      )
      .join("");
  const camera = can("media.export") || !host;
  modal.innerHTML = `<canvas id="baySpace" role="application" aria-label="${tr("Room. Drag to look around. W A S D to move, arrows to turn and walk, 0 to reset.")}" tabindex="0"></canvas>
   <div id="tourTop">
    <div class="tourTitle"><button id="exitTour" title="${back}" aria-label="${back}">${icon("back")}</button><strong>${esc(layout.title)}</strong></div>
    <div id="tourModes" class="glass"><button id="onFoot" ${!start ? "disabled" : ""}>${icon("walk")}${tr("Walk")}</button><button id="above">${icon("orbit")}${tr("Orbit")}</button></div>
    <div class="tourActions"><button id="lightButton" aria-label="${tr("Lighting and camera settings")}" title="${tr("Lighting and camera settings")}" aria-expanded="false" aria-controls="lightPanel">${icon("sun")}<span>${tr("Lighting")}</span><time></time></button><button id="resetTour" title="${tr("Reset view")} · 0" aria-label="${tr("Reset view")}">${icon("home")}</button>
      ${camera ? `<button id="capture" aria-label="${tr("Save rendered image")}" title="${tr("Save rendered image")}">${icon("lens")}</button>` : ""}
      <button id="focusTour" title="${tr("Hide controls")} · H" aria-label="${tr("Hide controls")}">${icon("fit")}</button></div>
   </div>
   <button id="studioButton" class="glass" aria-controls="lightPanel" aria-expanded="false">${icon("folder")}${tr("Rooms & views")}</button>
   <div id="tourBottom">
     <div id="mapWrap"><button id="location" aria-label="${tr("Place viewpoint on plan")}" title="${tr("Click a clear spot to stand there")}"></button></div>
     <div id="pad" aria-hidden="true"><i>${icon("move")}</i></div>
     <div id="tourHint"></div>
     <div class="tourTools">
       ${windowShot ? `<button id="byWindow" class="glass"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="17" rx="1.5"/><path d="M4 9h16M12 3v17M2 21h20"/></svg><span>${tr("Window view")}</span></button>` : ""}
     <div id="quickLight" class="glass" role="group" aria-label="${tr("Time of day")}">
      <button data-period="Daylight">${icon("sun")}${tr("Day")}</button>
      <button data-period="Night">${icon("moon")}${tr("Night")}</button>
     </div>
     </div>
   </div>
   <div id="lightPanel" hidden>
     <div class="panelTitle"><strong>${tr("Light & camera")}</strong><button id="closeLight" aria-label="${tr("Close settings")}">${icon("close")}</button></div>
     <div id="studioTabs"></div>
     <div class="panelScroll">
     <div id="lightSection">
       <div id="outsideChoices"></div>
       <div class="times">${Object.keys(lightingPresets)
         .map(
           (name) => `<button data-sky="${name}"><i></i>${tr(name)}</button>`,
         )
         .join("")}</div>
       ${sliders([
         ["time", "Time of day", 360, 1260, "", 5],
         ["azimuth", "Sun direction", -65, 65, "°"],
         ["sun", "Sunlight", 0, 200, "%"],
         ["softness", "Shadow softness", 0, 100, "%"],
       ])}
       ${layout.window ? "" : `<small>${tr("This room has no window. Add one under Room to let direct light in.")}</small>`}
       <hr>
       ${sliders([
         ["fill", "Ambient light", 0, 180, "%"],
         ["lamp", "Room lights", 0, 200, "%"],
         ["warmth", "Lamp color", 2200, 6000, " K", 50],
         ["exposure", "Exposure", 40, 180, "%"],
       ])}
       <hr>
       <div id="lensControls">${sliders(
         [
           ["eye", "Eye height", 80, 200, " cm"],
           ["fov", "Field of view", 42, 88, "°"],
         ],
         "lens",
       )}</div>
       <div class="qualityRow">${tr("Rendering")}<button id="quality" aria-pressed="true">${tr("Fine")}</button></div>
       <small>${tr(preview ? "Lighting in this sample is temporary." : "Keep lighting with the draft.")} ${tr("Camera and rendering choices last for this visit.")}</small>
     </div>
     <div id="studioContent" hidden></div>
     </div>
   <div class="panelFoot"><button id="originalLight">${tr("Reset")}</button><button id="keepLight" class="primary edit">${tr("Keep lighting")}</button></div>
   </div>
   <button id="revealTour" hidden aria-label="${tr("Show controls")}" title="${tr("Show controls")} · H">${icon("fit")}</button>
   <div id="tourNotice" role="status" hidden></div>
   <div id="tourLoad" role="status"><div>${brand}<strong>${tr("Preparing the room…")}</strong></div></div>`;
  document.body.append(modal);
  modal.showModal();
  if (preview || !writable()) at("keepLight").hidden = true;
  const canvas = at("baySpace"),
    controls = at("lightPanel"),
    map = at("location"),
    pad = at("pad");
  let studio,
    weatherTimer,
    engine,
    resizer,
    request = 0,
    last = 0,
    paused = false,
    noticeTimer,
    quality = true;
  const activeKeys = new Set(),
    stick = { x: 0, y: 0 };
  const clampPitch = (x) => range(x, -1.38, 1.38);
  function message(text) {
    clearTimeout(noticeTimer);
    const bar = at("tourNotice");
    bar.hidden = false;
    bar.textContent = tr(text);
    noticeTimer = setTimeout(() => (bar.hidden = true), 3300);
  }
  function endMove() {
    activeKeys.clear();
    stick.x = stick.y = 0;
    pad.firstChild.style.transform = "";
    last = 0;
  }
  function leave() {
    if (!modal.isConnected) return;
    clearTimeout(noticeTimer);
    clearTimeout(weatherTimer);
    studio?.dispose();
    listen.abort();
    cancelAnimationFrame(request);
    resizer?.disconnect();
    modal.close();
    modal.remove();
    engine?.dispose();
    engine = null;
    $(preview ? "#sampleWalk" : "#walk")?.focus({ preventScroll: true });
  }
  function trouble(reason) {
    paused = true;
    endMove();
    const load = at("tourLoad");
    load.hidden = false;
    load.innerHTML = `<div>${brand}<strong>${tr("3D view unavailable")}</strong><p>${esc(tr(reason))}</p><button id="backToPlan">${back}</button></div>`;
    at("backToPlan").onclick = leave;
    at("backToPlan").focus();
  }
  // A window visit borrows the camera only. Keep any lighting changes
  // the visitor makes while looking out, including after a return to Orbit.
  let previousView = null;
  function showReturn(view) {
    previousView = view;
    if (!windowShot) return;
    const button = at("byWindow");
    button.classList.toggle("returning", !!view);
    button.querySelector("span").textContent = view
      ? tr("Previous view")
      : tr("Window view");
  }
  if (windowShot)
    at("byWindow").onclick = () => {
      const restore = previousView;
      showReturn(restore ? null : structuredClone(viewState));
      Object.assign(viewState, restore || structuredClone(windowShot));
      setMode(viewState.orbit);
      sync();
    };
  function home(orbit = false) {
    showReturn(null);
    const pos = start ? { ...start } : { x: layout.w / 2, z: layout.d / 2 };
    Object.assign(viewState, {
      pos,
      yaw: Math.atan2(
        (shot?.[2] ?? layout.w * 0.4) - pos.x,
        pos.z - (shot?.[3] ?? layout.d * 0.26),
      ),
      pitch: shot ? -0.25 : -0.275,
      eye: 144,
      fov: 67,
      spin: layout.partitions?.length ? 0.28 : 0.69,
      tilt: layout.partitions?.length ? 1.03 : 0.62,
      distance: 0.97,
      orbit: orbit || !start,
    });
    if (!start) message("No open standing space. Orbit to inspect the room.");
    sync();
    setMode(viewState.orbit);
  }
  function setMode(orbit) {
    endMove();
    viewState.orbit = orbit;
    modal.classList.toggle("orbiting", orbit);
    at("onFoot").setAttribute("aria-pressed", !orbit);
    at("above").setAttribute("aria-pressed", orbit);
    at("lensControls").hidden = orbit;
    at("tourHint").textContent = orbit
      ? tr("Drag to orbit    ·    Scroll to zoom")
      : tr("W A S D   to move    ·    Drag to look");
    at("mapWrap").hidden = orbit;
    drawSoon();
    canvas.focus({ preventScroll: true });
  }
  function lightingPanel(show, tab = "light") {
    if (show) studio?.panel(tab);
    at("studioButton").setAttribute("aria-expanded", show && tab !== "light");
    if (show && !at("revealTour").hidden) chrome(true);
    controls.hidden = !show;
    at("lightButton").setAttribute("aria-expanded", show && tab === "light");
    modal.classList.toggle("tuning", show);
    if (show) at("closeLight").focus({ preventScroll: true });
    else canvas.focus({ preventScroll: true });
  }
  function chrome(show) {
    if (!show) lightingPanel(false);
    modal.classList.toggle("cinema", !show);
    at("revealTour").hidden = show;
    canvas.focus({ preventScroll: true });
  }
  function sync() {
    for (const el of modal.querySelectorAll("[data-light],[data-lens]")) {
      const name = el.dataset.light || el.dataset.lens;
      const val = el.dataset.light ? settings[name] : viewState[name];
      el.value = val;
      el.style.setProperty(
        "--position",
        (100 * (val - el.min)) / (el.max - el.min) + "%",
      );
      el.previousElementSibling.value =
        name === "time" ? clockLabel(val) : val + el.dataset.unit;
    }
    for (const el of modal.querySelectorAll("[data-sky],[data-period]")) {
      const preset = lightingPresets[el.dataset.sky || el.dataset.period];
      el.setAttribute(
        "aria-pressed",
        Object.keys(preset).every((k) => settings[k] === preset[k]),
      );
    }
    at("lightButton").querySelector("time").textContent = clockLabel(
      settings.time,
    );
  }
  function changeLight() {
    sync();
    engine?.light(settings, layout.lights);
    drawSoon();
  }
  function makeMap() {
    const { w, d } = layout,
      scale = Math.max(w, d) / 145;
    const rect = (o, fill) =>
      `<rect x="${o.x}" y="${o.y}" width="${footprint(o).w}" height="${footprint(o).d}" rx="${1.7 * scale}" fill="${fill}"/>`;
    map.innerHTML = `<svg viewBox="-6 -6 ${w + 12} ${d + 12}" aria-hidden="true"><rect width="${w}" height="${d}" fill="#162a2f59" stroke="#fffcec" stroke-width="${2 * scale}"/>
    ${layout.items
      .filter((o) => o.type !== "rug")
      .map((o) => rect(o, "#ffffff69"))
      .join("")}
    ${(layout.partitions || []).map((o) => rect(o, "#fffdec")).join("")}
    <path d="M${layout.offset} ${d}h${layout.door}" stroke="#596564" stroke-width="${3 * scale}"/><path d="M0 ${layout.win}v${layout.window}" stroke="#92e5ef" stroke-width="${4 * scale}"/>
    <g id="pov"><path d="M0 0l-42 -60q42 -26 84 0Z" fill="#ffc67d5c"/>
    <circle r="6" fill="#ffaf59" stroke="white" stroke-width="2"/><path d="M-4 -10L0 -17 4 -10Z" fill="white"/></g></svg>`;
    map.onclick = (e) => {
      if (!e.detail) return home();
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        map.firstChild.getScreenCTM().inverse(),
      );
      const target = route.find(p.x, p.y, 19);
      if (!target) return message("Choose clear floor space on the map.");
      viewState.pos = target;
      canvas.focus({ preventScroll: true });
      drawSoon();
    };
  }
  function drawSoon() {
    if (request || paused || !engine || document.hidden || studio?.filming)
      return;
    clearTimeout(weatherTimer);
    request = requestAnimationFrame(drawFrame);
  }
  function drawFrame(now) {
    request = 0;
    if (paused || !engine || studio?.filming) return;
    const dt = last ? Math.min(0.055, (now - last) * 0.001) : 0.016;
    const axis = (a, b) =>
      Number(activeKeys.has(a)) - Number(activeKeys.has(b));
    const forward = axis("w", "s") + axis("arrowup", "arrowdown") - stick.y;
    const turn = axis("arrowright", "arrowleft");
    const right = axis("d", "a") + stick.x;
    const moving = !!(forward || turn || right);
    last = moving ? now : 0;
    const v = viewState;
    if (v.orbit) {
      v.spin += (turn + right) * dt * 1.35;
      v.tilt = range(v.tilt + forward * dt, 0.11, 1.54);
    } else {
      v.yaw += turn * dt * 1.78;
      const pace =
        ((activeKeys.has("shift") ? 235 : 117) * dt) /
        Math.max(1, Math.hypot(forward, right));
      route.move(
        v.pos,
        (Math.sin(v.yaw) * forward + Math.cos(v.yaw) * right) * pace,
        (-Math.cos(v.yaw) * forward + Math.sin(v.yaw) * right) * pace,
      );
      at("pov").setAttribute(
        "transform",
        `translate(${v.pos.x} ${v.pos.z}) rotate(${(v.yaw * 180) / Math.PI}) scale(${Math.max(layout.w, layout.d) / 145})`,
      );
    }
    const active = studio?.step(now);
    const weather = engine.frame(v, quality ? 1 : 0.72);
    if (moving || active) drawSoon();
    else if (
      weather &&
      !v.orbit &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      weatherTimer = setTimeout(drawSoon, 80);
  }
  at("exitTour").onclick = leave;
  at("resetTour").onclick = () => home(viewState.orbit);
  at("above").onclick = () => setMode(true);
  at("onFoot").onclick = () => setMode(false);
  at("focusTour").onclick = () => chrome(false);
  at("revealTour").onclick = () => chrome(true);
  at("studioButton").onclick = () =>
    lightingPanel(controls.hidden || studio?.tab === "light", "views");
  at("lightButton").onclick = () =>
    lightingPanel(controls.hidden || studio?.tab !== "light");
  at("closeLight").onclick = () => lightingPanel(false);
  at("originalLight").onclick = () => {
    studio?.reset();
    changeLight();
  };
  at("quality").onclick = (e) => {
    quality = !quality;
    e.currentTarget.textContent = tr(quality ? "Fine" : "Fast");
    e.currentTarget.setAttribute("aria-pressed", quality);
    drawSoon();
  };
  at("keepLight").onclick = () => {
    if (preview || !writable())
      return message("Open an editable copy to keep lighting.");
    studio.keep();

    lightingPanel(false);
    message("Lighting applied to the draft.");
  };
  for (const el of modal.querySelectorAll("[data-sky],[data-period]"))
    el.onclick = () => {
      Object.assign(
        settings,
        lightingPresets[el.dataset.sky || el.dataset.period],
      );
      changeLight();
      if (el.dataset.period && !controls.hidden) lightingPanel(false);
    };
  for (const el of modal.querySelectorAll("[data-light],[data-lens]"))
    el.oninput = () => {
      if (el.dataset.lens) {
        viewState[el.dataset.lens] = Number(el.value);
        sync();
        drawSoon();
      } else {
        settings[el.dataset.light] = Number(el.value);
        if (["lamp", "warmth"].includes(el.dataset.light))
          studio?.adjustAll(el.dataset.light, Number(el.value));
        changeLight();
      }
    };
  if (camera)
    at("capture").onclick = async () => {
      const b = at("capture");
      b.disabled = true;
      try {
        endMove();
        engine.frame(viewState, 1.75);
        const dataUrl = canvas.toDataURL("image/png");
        drawSoon();
        if (host) {
          const result = await host.media.export({
            name: "Bay-view.png",
            dataUrl,
          });
          if (!result?.downloaded) return;
        } else {
          const a = document.createElement("a");
          a.href = dataUrl;
          a.download = "Bay-view.png";
          a.click();
        }
        message("View captured without controls.");
      } catch (e) {
        message(guidance(e));
      } finally {
        b.disabled = false;
      }
    };
  modal.oncancel = (e) => {
    e.preventDefault();
    if (studio?.filming) studio.cancel();
    else if (!controls.hidden) lightingPanel(false);
    else if (!at("revealTour").hidden) chrome(true);
    else leave();
  };
  on(modal, "keydown", (e) => {
    if (
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.isComposing ||
      studio?.filming ||
      e.target.matches("input,select,textarea")
    )
      return;
    const k = e.key.toLowerCase();
    if (k === "0") home(viewState.orbit);
    if (k === "pageup" || k === "pagedown") {
      e.preventDefault();
      viewState.pitch = clampPitch(
        viewState.pitch + (k === "pageup" ? 0.085 : -0.085),
      );
      drawSoon();
    }
    if (k === "l" && !e.repeat) lightingPanel(controls.hidden);
    if (k === "h" && !e.repeat) chrome(modal.classList.contains("cinema"));
    if (
      ![
        "w",
        "a",
        "s",
        "d",
        "shift",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ].includes(k)
    )
      return;
    e.preventDefault();
    activeKeys.add(k);
    drawSoon();
  });
  on(window, "keyup", (e) => activeKeys.delete(e.key.toLowerCase()));
  on(window, "blur", endMove);
  on(document, "visibilitychange", () => {
    endMove();
    if (document.hidden && studio?.filming) studio.cancel();
    if (document.hidden) {
      cancelAnimationFrame(request);
      request = 0;
    } else drawSoon();
  });
  on(window, "pagehide", leave);
  let pointer = null,
    tap;
  const touches = new Map();
  function pinch() {
    const [a, b] = Array.from(touches.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  function lens(delta) {
    if (viewState.orbit)
      viewState.distance = range(
        viewState.distance * Math.exp(delta),
        0.52,
        1.85,
      );
    else {
      viewState.fov = range(viewState.fov + delta * 42, 42, 88);
      sync();
    }
    drawSoon();
  }
  canvas.onwheel = (e) => {
    e.preventDefault();
    lens(range(e.deltaY, -200, 200) * 0.0012);
  };
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!controls.hidden && innerWidth < 731) lightingPanel(false);
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    tap = touches.size ? null : { x: e.clientX, y: e.clientY, id: e.pointerId };
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    touches.delete(e.pointerId);
    tap = null;
  };
  canvas.onpointerup = (e) => {
    touches.delete(e.pointerId);
    if (tap?.id === e.pointerId && !studio?.filming) {
      const box = canvas.getBoundingClientRect();
      const hit = engine?.pick(
        (2 * (e.clientX - box.left)) / box.width - 1,
        1 - (2 * (e.clientY - box.top)) / box.height,
      );
      if (hit) studio.interact(hit);
    }
    tap = null;
  };
  canvas.onpointermove = (e) => {
    const prev = touches.get(e.pointerId);
    if (!prev) return;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 5) tap = null;
    const old = touches.size > 1 ? pinch() : 0,
      dx = e.clientX - prev.x,
      dy = e.clientY - prev.y;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (old > 1 && pinch() > 1) {
      lens(Math.log(old / pinch()));
      return;
    }
    if (viewState.orbit) {
      viewState.spin -= dx * 0.007;
      viewState.tilt = range(viewState.tilt + dy * 0.006, 0.11, 1.54);
    } else {
      viewState.yaw += dx * 0.005;
      viewState.pitch = clampPitch(viewState.pitch - dy * 0.005);
    }
    drawSoon();
  };
  const steer = (e) => {
    if (pointer !== e.pointerId) return;
    const r = pad.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const len = Math.max(28, Math.hypot(x, y));
    stick.x = x / len;
    stick.y = y / len;
    pad.firstChild.style.transform = `translate(${stick.x * 27}px,${stick.y * 27}px)`;
    drawSoon();
  };
  pad.onpointerdown = (e) => {
    if (pointer !== null) return;
    pad.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    steer(e);
  };
  pad.onpointermove = steer;
  pad.onpointerup =
    pad.onpointercancel =
    pad.onlostpointercapture =
      (e) => {
        if (pointer === e.pointerId) {
          pointer = null;
          endMove();
        }
      };
  makeMap();
  home();
  async function init() {
    if (!modal.open) return;
    try {
      if (typeof bayRender !== "function" || typeof BayEngine === "undefined")
        throw Error("The renderer did not load. Reopen Bay and try again.");
      const images = layout.window
        ? await bayExteriorImages(layout.environment || "bay")
        : null;
      if (!modal.open) return;
      engine = bayRender(BayEngine, canvas, layout, images);
      sync();
      engine.light(settings, layout.lights);
      studio = bayStudio({
        at,
        modal,
        engine,
        settings,
        viewState,
        route,
        layout,
        preview,
        changeLight,
        sync,
        lightingPanel,
        drawSoon,
        message,
        endMove,
        go(v) {
          showReturn(null);
          Object.assign(viewState, structuredClone(v));
          setMode(viewState.orbit);
          sync();
        },
      });
      resizer = new ResizeObserver(drawSoon);
      resizer.observe(canvas);
      on(canvas, "webglcontextlost", () =>
        trouble("The graphics session ended. Close the view and try again."),
      );
      drawFrame(performance.now());
      at("tourLoad").hidden = true;
      canvas.focus({ preventScroll: true });
    } catch (e) {
      trouble(
        e.message?.startsWith("WebGL 2 is unavailable.") ||
          e.message?.startsWith("The renderer did not load.")
          ? e.message
          : "Close the view and try again.",
      );
    }
  }
  if (document.readyState !== "complete" && typeof bayRender !== "function")
    on(window, "load", init, { once: true });
  else requestAnimationFrame(() => requestAnimationFrame(init));
}
