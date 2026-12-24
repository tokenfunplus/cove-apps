"use strict";
function bayCamera(v) {
  const angle = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  const { pos, pitch, orbit, eye, fov, tilt, distance } = v;
  return {
    pos: { ...pos },
    pitch,
    orbit,
    eye,
    fov,
    tilt,
    distance,
    yaw: angle(v.yaw),
    spin: angle(v.spin),
  };
}
function bayStanding(s) {
  return {
    pos: { ...s.pos },
    yaw: s.yaw,
    pitch: s.pitch,
    orbit: false,
    eye: 144,
    fov: 67,
    tilt: 1,
    spin: 0.3,
    distance: 1,
  };
}
function bayStudio(api) {
  const {
    modal,
    at,
    engine,
    settings,
    layout,
    preview,
    changeLight,
    viewState,
    go,
    lightingPanel,
    route,
    drawSoon,
    message,
  } = api;
  const tabs = {
    views: "Views",
    light: "Lighting",
    objects: "Objects",
    film: "Film",
  };
  const scenes = {
    bay: "Bay coast",
    city: "City",
    forest: "Forest",
    court: "Courtyard",
    rain: "Rain",
    snow: "Snow",
  };
  const panel = at("lightPanel"),
    content = at("studioContent"),
    stops = bayRooms(layout);
  const editable = () => !preview && writable();
  const snapshot = () => ({
    lighting: { ...settings },
    environment: layout.environment || "bay",
    lights: structuredClone(layout.lights || {}),
  });
  let baseline = snapshot(),
    tab,
    revision = 0;
  layout.views ??= [];
  layout.lights ??= {};
  const film = bayFilm(api, stops);
  const each = (selector, fn) =>
    panel
      .querySelectorAll(selector)
      .forEach((el) => (el.onclick = () => fn(el)));
  at("studioTabs").innerHTML = Object.entries(tabs)
    .map(([key, label]) => `<button data-studio="${key}">${tr(label)}</button>`)
    .join("");
  each("[data-studio]", (el) => lightingPanel(true, el.dataset.studio));
  function show(section) {
    tab = section;
    panel.querySelector(".panelTitle strong").textContent = tr(
      {
        views: "Rooms & views",
        light: "Light & camera",
        objects: "Lights & furniture",
        film: "Make a film",
      }[tab],
    );
    panel.querySelector(".panelFoot").hidden = !["light", "objects"].includes(
      tab,
    );
    panel.querySelector(".panelScroll").scrollTop = 0;
    at("lightSection").hidden = tab !== "light";
    content.hidden = tab === "light";
    for (const b of panel.querySelectorAll("[data-studio]"))
      b.setAttribute("aria-pressed", b.dataset.studio === tab);
    content.replaceChildren();
    if (tab === "views") renderViews();
    if (tab === "objects") renderObjects();
    if (tab === "film") film.panel(content);
  }
  function renderViews() {
    const views = layout.views;
    const nextName = tr("View {0}", views.length + 1);
    content.innerHTML = `<div class="roomChips">${stops.map((s, i) => `<button data-jump="${i}">${icon("walk")}${esc(s.name)}</button>`).join("")}</div>
      <div class="studioLabel">${tr("Saved views")}<span>${views.length} / 8</span></div>
      ${views
        .map(
          (
            v,
            i,
          ) => `<div class="savedShot"><button data-visit="${i}">${icon(v.orbit ? "orbit" : "lens")}<span>${esc(v.name)}<small>${clockLabel(v.lighting.time)} · ${v.orbit ? tr("Orbit") : Math.round(v.fov) + "°"} · ${tr(scenes[v.environment])}</small></span></button>
        ${editable() ? `<button data-forget="${i}" aria-label="${esc(tr("Remove {0}", v.name))}">${icon("remove")}</button>` : ""}</div>`,
        )
        .join("")}
      ${editable() && views.length < 8 ? `<div class="saveShot"><input id="shotName" aria-label="${tr("View name")}" placeholder="${nextName}" maxlength="36"><button id="saveShot">${icon("plus")}${tr("Save view")}</button></div>` : ""}
      <small>${tr(editable() ? "Views keep the lens, lighting and scenery. They stay on this device." : "Open this layout in the editor to save views.")}</small>`;
    each("[data-jump]", (b) => {
      const s = stops[+b.dataset.jump];
      go(bayStanding(s));
      lightingPanel(false);
      message(s.name);
    });
    each("[data-visit]", async (b) => {
      const v = views[+b.dataset.visit];
      if (!v.orbit && !route.clear(v.pos.x, v.pos.z))
        return message(
          "This position is blocked. Move the furniture or save another view.",
        );
      if (!(await restore(v)) || panel.hidden || tab !== "views") return;
      const pose = bayCamera(v);
      if (v.orbit && !route.clear(v.pos.x, v.pos.z))
        pose.pos = route.find() || { x: layout.w / 2, z: layout.d / 2 };
      go(pose);
      lightingPanel(false);
    });
    function writeViews(arr) {
      update((r) => (r.views = arr));
      layout.views = structuredClone(room.views);
      renderViews();
    }
    each("[data-forget]", (b) => {
      const n = +b.dataset.forget;
      b.textContent = tr("Delete");
      b.onclick = guard(() => writeViews(views.filter((_, i) => i !== n)));
      b.onblur = () => {
        if (b.isConnected) renderViews();
      };
    });
    if (at("saveShot")) {
      at("saveShot").onclick = guard(() => {
        const name = at("shotName").value.trim() || nextName;
        writeViews([
          ...views,
          { name, ...bayCamera(viewState), ...snapshot() },
        ]);
        message("View saved.");
      });
      at("shotName").onkeydown = (e) => {
        if (e.key === "Enter" && !e.isComposing) at("saveShot").click();
      };
    }
  }
  function markScene() {
    for (const b of panel.querySelectorAll("[data-exterior]"))
      b.setAttribute(
        "aria-pressed",
        b.dataset.exterior === (layout.environment || "bay"),
      );
  }
  async function restore(values) {
    const id = ++revision;
    const env = values.environment;
    const choices = at("outsideChoices");
    at("keepLight").disabled = true;
    try {
      if (layout.window && env !== (layout.environment || "bay")) {
        choices.setAttribute("aria-busy", "true");
        const images = await bayExteriorImages(env);
        if (id !== revision || !modal.open) return false;
        engine.setExterior(env, images);
      }
      layout.environment = env;
      if (values.lighting) {
        Object.assign(settings, values.lighting);
        layout.lights = structuredClone(values.lights);
      }
      markScene();
      changeLight();
      if (tab === "objects") renderObjects();
      return true;
    } catch {
      message("Could not load this scene. Try again.");
      return false;
    } finally {
      if (id === revision) {
        choices.removeAttribute("aria-busy");
        at("keepLight").disabled = false;
      }
    }
  }
  if (layout.window) {
    at("outsideChoices").innerHTML =
      `<div class="studioLabel">${tr("Outside")}</div><div class="sceneGrid">${bayEnvironments.map((k) => `<button data-exterior="${k}"><i></i>${tr(scenes[k])}</button>`).join("")}</div>`;
    markScene();
    each("[data-exterior]", (b) =>
      restore({ environment: b.dataset.exterior }),
    );
  }
  const states = engine.actions.map((action) => ({
    action,
    amount: 0,
    goal: 0,
  }));
  function toggle(state) {
    state.from = state.amount;
    state.goal = 1 - state.goal;
    state.start = performance.now();

    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      state.start -= 1250;
    drawSoon();
  }
  function step(now) {
    let moving = false;
    for (const state of states) {
      if (state.amount === state.goal) continue;
      const t = range(
        (now - state.start) / (state.action.id === "curtains" ? 1050 : 650),
        0,
        1,
      );
      state.amount =
        t === 1
          ? state.goal
          : state.from + (state.goal - state.from) * t * t * (3 - 2 * t);
      state.action.set(state.amount);
      engine.invalidate();
      moving ||= t < 1;
    }
    return moving;
  }
  const groups = new Map();
  for (const [index, fixture] of engine.fixtures.entries()) {
    const { x, z, id } = fixture;
    const stop = bayRoomAt(layout, x, z);
    const key = stop?.id ?? "all";
    if (!groups.has(key))
      groups.set(key, { name: stop?.name || tr("Room"), members: [] });
    const item = layout.items.find((o) => String(o.id) === id);
    const label = fixture.task
      ? tr("Desk lamp {0}", id)
      : item?.name || tr("Ceiling {0}", id.split("-")[1]);
    groups.get(key).members.push({ index, label, id });
  }
  let groupIndex = 0,
    memberIndex = -1;
  const read = (id) =>
    layout.lights[id] ?? {
      on: settings.lamp > 0,
      level: settings.lamp,
      kelvin: settings.warmth,
    };
  function renderObjects() {
    const roomGroups = [...groups.values()],
      group = roomGroups[groupIndex];
    const selected = group
      ? memberIndex < 0
        ? group.members
        : [group.members[memberIndex]]
      : [];
    const average = (field) =>
      Math.round(
        selected.reduce((n, m) => n + read(m.id)[field], 0) / selected.length,
      );
    const slider = (key, label, unit, min, max, step) =>
      `<label class="tune"><span>${tr(label)}</span><output>${average(key)}${unit}</output><input data-adjust="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${average(key)}" data-unit="${unit}"></label>`;
    content.innerHTML = `<div class="propActions">${states.map(({ action, goal }, i) => `<button data-prop-action="${i}" aria-pressed="${!!goal}"><span>${esc(action.label)}</span>${tr(action.id === "curtains" ? (goal ? "Open" : "Draw") : goal ? "Close" : "Open")}</button>`).join("")}</div>
      <small>${tr("Tap a lamp, curtain or cabinet door in the room to use it.")}</small>
      ${
        group
          ? `<div class="studioLabel">${tr("Room lights")}<button id="followLight">${tr("Use preset")}</button></div>
      <select id="fixtureRoom" aria-label="${tr("Room")}">${roomGroups.map((g, i) => `<option value="${i}" ${i === groupIndex ? "selected" : ""}>${esc(g.name)}</option>`).join("")}</select>
      <div class="roomChips lamps"><button data-fixture="-1" aria-pressed="${memberIndex < 0}">${tr("Whole room")}</button>${group.members.map(({ label, id }, i) => `<button data-fixture="${i}" aria-pressed="${i === memberIndex}"><i data-bulb="${id}" class="${read(id).on ? "lit" : ""}"></i>${esc(label)}</button>`).join("")}</div>
      <button id="power" aria-pressed="${selected.some((m) => read(m.id).on)}">${icon("sun")}${tr(selected.some((m) => read(m.id).on) ? "Turn off" : "Turn on")}</button>
      ${slider("level", "Brightness", "%", 0, 200, 1)}${slider("kelvin", "Lamp color", " K", 2200, 6000, 50)}
      <small>${tr("Individual settings override the time presets. Keep lighting to save them.")}</small>`
          : ""
      }`;
    each("[data-prop-action]", (b) => {
      toggle(states[+b.dataset.propAction]);
      if (innerWidth < 731) lightingPanel(false);
      else renderObjects();
    });
    if (!group) return;
    at("fixtureRoom").onchange = (e) => {
      groupIndex = +e.target.value;
      memberIndex = -1;
      renderObjects();
    };
    each("[data-fixture]", (el) => {
      memberIndex = +el.dataset.fixture;
      renderObjects();
    });
    function set(change) {
      for (const m of selected) {
        const result = change(read(m.id));
        if (result) layout.lights[m.id] = result;
        else delete layout.lights[m.id];
        panel
          .querySelector(`[data-bulb="${m.id}"]`)
          .classList.toggle("lit", read(m.id).on);
      }
      changeLight();
    }
    at("power").onclick = () => {
      const on = !selected.some((m) => read(m.id).on);
      set((s) => ({ ...s, on, level: s.level || 100 }));
      renderObjects();
    };
    at("followLight").onclick = () => {
      set(() => null);
      renderObjects();
    };
    for (const slider of content.querySelectorAll("[data-adjust]")) {
      const progress = () =>
        slider.style.setProperty(
          "--position",
          (100 * (slider.value - slider.min)) / (slider.max - slider.min) + "%",
        );
      progress();
      slider.oninput = () => {
        const key = slider.dataset.adjust;
        progress();
        slider.previousElementSibling.value =
          slider.value + slider.dataset.unit;
        set((s) => ({
          ...s,
          [key]: +slider.value,
          on: key === "level" ? +slider.value > 0 : s.on,
        }));
        if (key === "level") {
          const on = +slider.value > 0;
          at("power").setAttribute("aria-pressed", on);
          at("power").lastChild.textContent = tr(on ? "Turn off" : "Turn on");
        }
      };
    }
  }
  return {
    get tab() {
      return tab;
    },
    panel: show,
    step,
    get filming() {
      return film.active;
    },
    cancel: film.cancel,
    dispose() {
      revision++;
      film.dispose();
    },
    interact(id) {
      const action = states.find((s) => s.action.id === id);
      if (action) toggle(action);
      else {
        const s = read(id);
        layout.lights[id] = { ...s, on: !s.on, level: s.level || 100 };
        changeLight();
      }
      if (tab === "objects") renderObjects();
    },
    reset() {
      restore(baseline);
    },
    adjustAll(key, value) {
      for (const s of Object.values(layout.lights)) {
        if (key === "warmth") s.kelvin = value;
        else {
          s.level = value;
          s.on = value > 0;
        }
      }
    },
    keep() {
      if (!editable()) return;
      const saved = snapshot();
      update((r) => Object.assign(r, saved));
      baseline = saved;
    },
  };
}
