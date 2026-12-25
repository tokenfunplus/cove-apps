"use strict";
let room = example(),
  iso = true,
  selected = 2,
  undoStack = [],
  redoStack = [],
  drag = null,
  revision = 0,
  saveState = "Example room",
  snap = 5;
const picked = () => room.items.find((o) => o.id === selected);
const nextId = () => 1 + Math.max(0, ...room.items.map((o) => o.id));
const num = (key, label, value, min = 0, max = 1400) =>
  `<label>${tr(label)}<input name="${key}" type="number" required min="${min}" max="${max}" inputmode="numeric" value="${esc(value)}"></label>`;
const glyphs = {
  sofa: "M4 12V7Q4 4 7 4H23Q26 4 26 7V12M6 18V14A2 2 0 0 0 2 14V21H28V14A2 2 0 0 0 24 14V18ZM5 21V23M25 21V23M15 5V17",
  chair:
    "M7 13V6Q7 3 10 3H20Q23 3 23 6V13M7 17V13H3L5 20H25L27 13H23V17ZM8 20L7 23M22 20L23 23",
  table: "M3 12H27V16H3ZM6 16V22M24 16V22M9 12V7H14V12",
  desk: "M2 9H28V12H2ZM5 12V23M25 12V23M16 12V17H25M7 9L5 4H15L17 9",
  bed: "M3 22V6M3 17H27V22M3 13H9V10H4M9 17V10H25L27 13V17",
  shelf: "M6 3H24V23H6ZM6 10H24M6 17H24M10 6V10M17 12V17M20 12V17M12 6L14 10",
  plant:
    "M10 16H20L19 23H11ZM15 16V8Q15 3 23 3Q23 10 15 10M15 14Q6 14 6 6Q15 6 15 14",
  lamp: "M10 22H20M15 22V12M6 12L10 3H20L24 12ZM20 12V16",
  rug: "M5 6H25V21H5ZM8 9H22V18H8ZM2 8H5M2 13H5M2 18H5M25 8H28M25 13H28M25 18H28",
  kitchen:
    "M2 10H28V22H2ZM2 13H28M11 13V22M20 13V22M6 10V6a2 2 0 0 1 4 0V7M19 8h6",
  dining:
    "M3 11h24v3H3zM6 14v9M24 14v9M9 11V6Q9 4 11 4h8q2 0 2 2v5M10 21h10M10 21v2m10-2v2",
  bath: "M2 12h26M3 12l2 6q.7 3 4 3h12q3 0 4-3l2-6M6 12V6a3 3 0 0 1 6 0v1M9 21v2M21 21v2",
  vanity: "M2 11h13v11H2zM8 11V6h4v1M18 14h10q0 5-5 5h-1v3h-2zM20 14V8h-2v6",
  box: "M4 7L15 2L26 7V19L15 24L4 19ZM4 7L15 12L26 7M15 12V24",
};
function symbol(type) {
  return `<svg viewBox="0 0 30 26" width="32" height="28" aria-hidden="true"><path d="${glyphs[type]}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function remember() {
  const stamp = ++revision;
  saveState = "Saving…";
  const show = () => {
    if ($("#savedState")) $("#savedState").textContent = tr(saveState);
  };
  show();
  saveDraft("board", room)
    .then(() => {
      if (revision === stamp) {
        saveState = "Draft saved";
        show();
      }
    })
    .catch((e) => {
      if (revision === stamp) {
        saveState = "Unsaved · export a copy";
        show();
        fail(e);
      }
    });
}
function apply(next, id = selected) {
  requireEditable();
  const value = verify(next);
  undoStack.push(room);
  if (undoStack.length > 60) undoStack.shift();
  redoStack = [];
  if (value.w !== room.w || value.d !== room.d) resetZoom();
  room = value;
  selected = id;
  remember();
  paint();
}
function update(fn, id = selected) {
  const copy = structuredClone(room);
  fn(
    copy,
    copy.items.find((o) => o.id === selected),
  );
  apply(copy, id);
}
function historyStep(redo) {
  requireEditable();
  const from = redo ? redoStack : undoStack;
  if (!from.length) return;
  (redo ? undoStack : redoStack).push(room);
  room = from.pop();
  if (!picked()) selected = room.items.find((o) => o.type !== "rug")?.id;
  remember();
  paint();
}
const icons = {
  samples: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  moon: "M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z",
  walk: "M1 12Q12 -3 23 12Q12 27 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  import: "M12 16V2M6 8l6-6 6 6M3 14v7h18v-7",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M19 19l-1.5-1.5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16",
  lens: "M3 6h5l1-2h6l1 2h5v14H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  close: "M5 5l14 14M19 5L5 19",
  back: "M11 4L3 12l8 8M3 12h18",
  home: "M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V10",
  orbit: "M11 4a8 8 0 1 1-7 11M3 5l1 6 6-2M4 11a8 8 0 0 1 5-6",
  move: "M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3",
  undo: "M8 4L3 9l5 5M3 9h12a6 6 0 0 1 0 12h-4",
  redo: "M16 4l5 5-5 5m5-5H9a6 6 0 0 0 0 12h4",
  ruler: "M3 15 15 3l6 6L9 21Zm3-3 3 3m0-6 2 2m1-5 3 3",
  plan: "M3 3h18v18H3Zm7 0v10H3m11 0h7",
  cube: "M12 2 2 7.5v9L12 22l10-5.5v-9ZM2 7.5 12 13l10-5.5M12 13v9",
  compare: "M3 5h7v14H3Zm11 0h7v14h-7Z",
  folder: "M2 6h7l2 2h11v12H2Zm0 2h9",
  more: "M4 12a1 1 0 1 1 2 0 1 1 0 1 1-2 0Zm7 0a1 1 0 1 1 2 0 1 1 0 1 1-2 0Zm7 0a1 1 0 1 1 2 0 1 1 0 1 1-2 0Z",
  arrow: "M7 10l5 5 5-5",
  edit: "M3 21l1-5L17 3l4 4L8 20Zm12-16 4 4",
  check: "M4 12l5 5L20 6",
  save: "M4 3h16v18l-8-5-8 5Z",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  rotate: "M4 11a8 8 0 1 1 2.7 7M4 5v6h6",
  copy: "M8 8h13v13H8ZM4 15H3V3h11v1",
  remove: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7",
  stars: "M10 3q0 9-8 10 8 0 8 9 1-9 8-9-8-1-8-10ZM19 2v6m-3-3h6",
  chat: "M3 4h18v13H9l-6 4ZM7 9h10m-10 4h6",
  grid: "M5 3v18M12 3v18M19 3v18M3 5h18M3 12h18M3 19h18",
  alert: "M12 3 2 20h20Zm0 6v5m0 3h.1",
  fit: "M3 9V3h6M3 15v6h6m6 0h6v-6m0-6V3h-6",
};
const icon = (name) =>
  `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
const brand = `<svg aria-hidden="true" viewBox="0 0 36 40" width="34" height="38"><path fill="#bc6237" d="M1 10 18 1l17 9-17 9Z"/><path fill="currentColor" d="M1 13l15 8v17L1 30zm19 8 15-8v17l-15 8z"/></svg>`;
function usePlan(next) {
  requireEditable();
  const value = verify(next);
  view.showTrace = true;
  resetZoom();
  iso = false;
  apply(value, null);
  say(tr("Plan ready. Select Walk in to explore."));
}
function planOptions() {
  if (!room.trace) return importFloorPlan();
  const close = dialog(
    tr("Floor plan"),
    `<button type="button" id="showTrace">${tr(view.showTrace ? "Hide reference in Plan" : "Show reference in Plan")}</button>
  <button type="button" class="edit" id="editTrace">${tr("Edit traced walls and openings")}</button>
  <button type="button" class="edit" id="changeTrace">${tr("Import another plan")}</button>
  <button type="button" class="edit" id="dropTrace">${tr("Remove reference image")}</button>
  <small>${tr("The image stays with this copy. Chat, model prompts and exports omit it. Removing the image leaves your measurements, walls and furniture in place.")}</small>`,
  );
  bind("#showTrace", () => {
    close();
    view.showTrace = !view.showTrace;
    iso = false;
    paint();
  });
  bind("#editTrace", () => {
    close();
    importFloorPlan(room.trace);
  });
  bind("#changeTrace", () => {
    close();
    importFloorPlan();
  });
  bind("#dropTrace", () => {
    close();
    update((r) => delete r.trace);
  });
}
const view = { showTrace: true, guides: false, scale: 1, x: 0, y: 0 };
let pan = null,
  nextFrame;
function resetZoom() {
  view.scale = 1;
  view.x = 0;
  view.y = 0;
}
function zoom(factor) {
  const stage = $("#stage"),
    svg = stage?.querySelector("svg");
  if (!svg) return;
  view.scale = range(factor, 0.75, 2.5);
  const p = projection(room, iso),
    width = p.width / view.scale,
    height = p.height / view.scale;
  const cx = (p.width - width) / 2,
    cy = (p.height - height) / 2;
  view.x = range(view.x, -Math.max(cx, 0), Math.max(cx, 0));
  view.y = range(view.y, -Math.max(cy, 0), Math.max(cy, 0));
  svg.setAttribute(
    "viewBox",
    [cx + view.x, cy + view.y, width, height].join(" "),
  );
  $("#percent").textContent = Math.round(view.scale * 100) + "%";
  $("#plus").disabled = view.scale >= 2.5;
  $("#minus").disabled = view.scale <= 0.75;
  stage.classList.toggle("pannable", view.scale > 1);
}
const shelfNames = {
  chair: "Chair",
  desk: "Desk",
  table: "Table",
  shelf: "Shelf",
  lamp: "Lamp",
  dining: "Dining",
  bath: "Bath",
  vanity: "Vanity",
};
const thumb = (k, tone) =>
  `<span class="model">${furnitureThumb(k, tone)}</span>`;
function repaintLanguage() {
  if (saveState === "Example room" && !revision) room = example();
  paint();
}
function paint() {
  document.body.classList.toggle("framed", !!host);
  cancelAnimationFrame(nextFrame);
  nextFrame = 0;
  pan = null;
  const keyboardFocus = document.activeElement.matches("button:focus-visible")
    ? document.activeElement.id
    : "";
  root.innerHTML = `<header><h1>${brand}Bay</h1>${languageMenu()}<button id="measure" aria-label="${tr("Room measurements")}"><strong>${esc(room.title)}</strong>${icon("arrow")}<small>${room.w} × ${room.d} cm</small></button>
 <div class="push actions"><button id="samples" aria-label="${tr("Sample layouts")}" title="${tr("Sample layouts")}">${icon("samples")}<span>${tr("Samples")}</span></button><button id="floorPlan" aria-label="${tr(room.trace ? "Floor plan options" : "Import floor plan")}" title="${tr(room.trace ? "Floor plan options" : "Import floor plan")}" class="${room.trace ? "" : "edit"}">${icon(room.trace ? "map" : "import")}<span>${tr(room.trace ? "Floor plan" : "Import plan")}</span></button><button id="open">${icon("folder")}${tr("Layouts")}</button><button id="compare">${icon("compare")}${tr("Compare")}</button><button id="save" class="primary edit">${icon("save")}${tr("Save layout")}</button><button id="more" aria-label="${tr("More room tools")}" title="${tr("Import, export and room tools")}">${icon("more")}</button></div></header>
 <section class="studio"><div class="drawing">
 <div class="board"><div class="bar"><div class="tabs"><button id="plan" aria-pressed="${!iso}">${icon("plan")}${tr("Plan")}</button><button id="iso" aria-pressed="${iso}">${icon("cube")}${tr("Model")}</button><button id="walk" title="${tr("Explore this room in 3D")}">${icon("walk")}${tr("Walk in")}</button></div>
 <div class="tabs history edit"><button aria-label="${tr("Undo")}" title="${tr("Undo")}" id="undo" ${!undoStack.length ? "disabled" : ""}>${icon("undo")}</button><button id="redo" aria-label="${tr("Redo")}" title="${tr("Redo")}" ${!redoStack.length ? "disabled" : ""}>${icon("redo")}</button></div>
 <button id="guides" class="push" title="${tr("Distances to walls")}" aria-label="${tr("Distances to walls")}" aria-pressed="${view.guides}">${icon("ruler")}<span>${tr("Distances")}</span></button></div>
 <div id="stage"></div>
 <div class="meta"><button id="snap" title="${tr("Change snap interval")}">${icon("grid")}<span>${tr("Snap {0} cm", snap)}</span></button>
 <div class="zoom"><button id="minus" aria-label="${tr("Zoom out")}">${icon("minus")}</button><button id="percent" title="${tr("Reset zoom")}" aria-label="${tr("Reset zoom")}">100%</button><button id="plus" aria-label="${tr("Zoom in")}">${icon("plus")}</button></div></div></div>
 <div class="shelf edit">${Object.keys(kit)
   .map(
     (k) =>
       `<button data-add="${k}" aria-label="${tr("Add {0}", tr(kit[k][0]))}" title="${tr("Add {0}", tr(kit[k][0]))}">${thumb(k)}<span>${tr(shelfNames[k] || kit[k][0])}</span></button>`,
   )
   .join("")}</div></div>
 <aside><div class="room-bar"><span>${((room.w * room.d) / 10000).toFixed(1)} m²</span><small id="savedState">${tr(saveState)}</small><button class="push" id="walls" title="${tr("Edit room size and openings")}">${tr("Room")} ${icon("edit")}</button></div>
 <section id="inspect"></section><div id="report"></div>
 <div class="integration"><button id="suggest" class="edit">${icon("stars")}${tr("Rearrange")}</button><button data-review>${icon("chat")}${tr("Chat card")}</button></div></aside></section>
 <footer id="shortcuts"><span>${icon("move")}${tr("Drag to arrange")}</span><span><kbd>R</kbd>${tr("Rotate")}</span><span><kbd>D</kbd>${tr("Distances")}</span><span><kbd>0</kbd>${tr("Reset view")}</span><span class="push">${tr("{0} / 30 pieces　·　{1} interior walls", room.items.length, (room.partitions || []).length)}</span></footer>`;
  bindLanguage(root, repaintLanguage);
  bind("#samples", () => showSamples());
  bind("#walk", () => walkIn());
  bind("#floorPlan", () => planOptions());
  bind("#measure,#walls", () => measure());
  bind("#plan,#iso", (b) => {
    if ((b.id === "iso") === iso) return;
    iso = !iso;
    resetZoom();
    paint();
    $("#stage").classList.add("enter");
  });
  bind("#guides", (b) => {
    view.guides = !view.guides;
    b.setAttribute("aria-pressed", view.guides);
    draw();
  });
  bind("#minus,#plus,#percent", (b) => {
    if (b.id === "percent") resetZoom();
    zoom(view.scale + (b.id === "minus" ? -0.25 : b.id === "plus" ? 0.25 : 0));
  });
  bind("#snap", () => {
    snap = snap === 5 ? 1 : snap === 1 ? 10 : 5;
    $("#snap span").textContent = "Snap " + snap + " cm";
  });
  bind("#undo,#redo", (b) => historyStep(b.id === "redo"));
  bind("[data-add]", (b) => add(b.dataset.add));
  bind("#save", () => saveLayout());
  bind("#more", () => more());
  bind("#suggest", () => suggest());
  bind("#open,#compare", (b) => library(b.id === "compare"));
  const stage = $("#stage");
  stage.onpointerdown = guard((e) => {
    if (
      e.isPrimary &&
      e.button === 0 &&
      !e.target.closest("[data-piece]") &&
      view.scale > 1
    ) {
      const m = stage.firstChild.getScreenCTM();
      pan = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        u: view.x,
        v: view.y,
        s: m.a,
      };
      stage.setPointerCapture(e.pointerId);
    } else startDrag(stage, e);
  });
  stage.onpointermove = guard((e) => {
    if (pan?.id === e.pointerId) {
      view.x = pan.u - (e.clientX - pan.x) / pan.s;
      view.y = pan.v - (e.clientY - pan.y) / pan.s;
      zoom(view.scale);
    } else move(stage, e);
  });
  stage.onpointerup = guard((e) => {
    pan = null;
    finish(stage, e);
  });
  stage.onlostpointercapture = stage.onpointercancel = guard(() => {
    pan = null;
    if (drag) {
      room = drag.before;
      drag = null;
      paint();
    }
  });
  stage.onkeydown = guard((e) => keys(stage, e));
  inspect();
  draw();
  tools();
  if (keyboardFocus)
    document.getElementById(keyboardFocus)?.focus({ preventScroll: true });
}
function draw() {
  const stage = $("#stage");
  const o = picked(),
    list = issues(room);
  stage.innerHTML = scene(room, iso, selected, true, {
    showTrace: view.showTrace,
    showMeasures: view.guides || (!!drag && drag.moved),
  });
  zoom(view.scale);
  if (o && $("#pos")) $("#pos").textContent = `X  ${o.x}　 Y  ${o.y} cm`;
  const conflict = list.find((c) => c.ids.includes(selected)) || list[0];
  $("#report").innerHTML = conflict
    ? `<div class="check error" role="status">${icon("alert")}<div><strong>${esc(conflict.msg)}</strong>${list.length > 1 ? `<small>${tr("And {0} more", list.length - 1)}</small>` : ""}</div><button class="edit" id="resolve">${tr(conflict.ids.length ? "Find space" : "Edit walls")}</button></div>`
    : `<div class="check">${icon("check")}<div><strong>${tr("Clear footprint")}</strong><small>${tr(room.door ? "No overlaps or blocked door swing." : "No furniture overlaps.")}</small></div></div>`;
  installClearance();
  bind("#resolve", () => {
    if (!conflict.ids.length) return editPartitions();
    const id = conflict.ids.includes(selected) ? selected : conflict.ids[0];
    const next = structuredClone(room),
      item = next.items.find((v) => v.id === id);
    if (item.locked) throw Error(tr("Unlock this piece to move it."));
    if (!relocate(next, item))
      throw Error(
        tr("No clear position found. Try rotating or resizing the piece."),
      );
    apply(next, id);
  });
}
const materialNames = {
  tone: ["Juniper", "Clay", "Saffron", "Oak", "Slate", "Oat"],
  floor: ["White oak", "Warm walnut", "Ash"],
  wall: ["Ivory", "Sage", "Mist", "Blush"],
};
function finishes(label, prop, colors, target) {
  return `<div class="palette ${prop}"><small>${tr(label)}</small>${colors.map((color, i) => `<button data-prop="${prop}" data-shade="${i}" data-color="${color}" style="--sample:${color}" aria-label="${tr(label)} · ${tr(materialNames[prop][i] || "Original")}" title="${tr(materialNames[prop][i] || "Original")}" aria-pressed="${prop === "tone" ? target.tone === color : target[prop] === i}"></button>`).join("")}</div>`;
}
function inspect() {
  const o = picked(),
    tones = ["#698d89", "#c47748", "#dfb666", "#ab7e56", "#8c98ac", "#e1d6c3"];
  if (o && !tones.includes(kit[o.type][3])) tones.push(kit[o.type][3]);
  if (o && !tones.includes(o.tone)) tones.push(o.tone);
  $("#inspect").innerHTML =
    `<button class="item" id="list">${o ? thumb(o.type, o.tone) : symbol("box")}<span><small>${tr(o ? "Selected" : "Furniture")} · ${tr("{0} in room", room.items.length)}</small><strong>${esc(o?.name || tr("Choose a piece"))}</strong></span>${icon("arrow")}</button>
 ${
   o
     ? `<button id="edit" class="dims" title="${tr("Edit size and position")}"><span><strong>${footprint(o).w} × ${footprint(o).d} cm</strong><small id="pos"></small></span>${icon("edit")}</button>
 <div class="moves edit"><button id="rotate" title="${tr("Rotate 90 degrees")}">${icon("rotate")}${tr("Rotate")}</button><button id="copy">${icon("copy")}${tr("Copy")}</button><button id="remove" title="${tr("Remove")}" aria-label="${tr("Remove")}">${icon("remove")}</button></div>`
     : `<p class="guide">${tr("Choose an object in the room or add one from the shelf.")}</p>`
 }
 <div class="edit materials">${o ? finishes("Finish", "tone", tones, o) : ""}${finishes("Floor", "floor", woods, room)}${finishes("Walls", "wall", paints, room)}</div>`;

  installBayMaterials();
  if (o) {
    const pin = document.createElement("button");
    pin.id = "pinItem";
    pin.className = "edit";
    pin.title = pin.ariaLabel = tr(
      o.locked ? "Unlock position" : "Lock position",
    );
    pin.setAttribute("aria-pressed", !!o.locked);
    pin.innerHTML =
      '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0' +
      (o.locked ? "v3" : "") +
      'M12 14v3"/></svg>';
    $(".moves").prepend(pin);
    pin.onclick = guard(() =>
      update((r, item) => (item.locked = !item.locked)),
    );
    if (o.locked)
      for (const b of $$("#rotate,#edit,#remove")) b.disabled = true;
  }
  bind("#list", () => {
    const close = dialog(
      tr("Furniture"),
      room.items.length
        ? room.items
            .map(
              (o) =>
                `<button type="button" class="item" data-select="${o.id}">${thumb(o.type, o.tone)} ${esc(o.name)} <small class="push">${footprint(o).w} × ${footprint(o).d}</small></button>`,
            )
            .join("")
        : `<p>${tr("Choose furniture beneath the drawing.")}</p>`,
    );
    bind("[data-select]", (b) => {
      selected = Number(b.dataset.select);
      close();
      draw();
      inspect();
    });
  });
  bind("#edit", () => editPiece(o));
  bind("#rotate", () => update((r, o) => turn(o, r)));
  bind("#copy", () => insert({ ...o, locked: false, id: nextId() }));
  bind("#remove", () =>
    update((r) => {
      r.items = r.items.filter((v) => v.id !== selected);
    }, null),
  );
  bind("[data-prop]", (b) =>
    update((r, o) => {
      const { prop, shade } = b.dataset;
      if (prop === "tone") o.tone = b.dataset.color;
      else r[prop] = Number(shade);
    }),
  );
}
function startDrag(el, e) {
  if (e.button !== 0 || !e.isPrimary || drag) return;
  const g = e.target.closest("[data-piece]");
  if (!g) return;
  selected = Number(g.dataset.piece);
  if (writable() && !picked()?.locked) {
    const inverse = el.firstChild.getScreenCTM().inverse();
    el.setPointerCapture(e.pointerId);
    const point = (ev) =>
      new DOMPoint(ev.clientX, ev.clientY).matrixTransform(inverse);
    drag = {
      pointer: e.pointerId,
      point,
      origin: point(e),
      before: room,
      o: picked(),
    };
    room = structuredClone(room);
  }
  inspect();
  draw();
}
function move(el, e) {
  if (drag?.pointer !== e.pointerId) return;
  const pt = drag.point(e),
    base = drag.o,
    { w, d } = footprint(base);
  const [dx, dy] = projection(room, iso).shift(
    pt.x - drag.origin.x,
    pt.y - drag.origin.y,
  );
  picked().x = range(
    base.x + Math.round(dx / snap) * snap,
    0,
    Math.max(0, room.w - w),
  );
  picked().y = range(
    base.y + Math.round(dy / snap) * snap,
    0,
    Math.max(0, room.d - d),
  );
  drag.moved = true;
  if (!nextFrame)
    nextFrame = requestAnimationFrame(() => {
      nextFrame = 0;
      if (drag) draw();
    });
}
function finish(el, e) {
  if (drag?.pointer !== e.pointerId) return;
  cancelAnimationFrame(nextFrame);
  nextFrame = 0;
  const next = room,
    original = drag.o;
  room = drag.before;
  drag = null;
  const moved = next.items.find((o) => o.id === selected);
  if (moved.x !== original.x || moved.y !== original.y) apply(next);
  else draw();
}
function keys(el, e) {
  const g = e.target.closest("[data-piece]");
  if (!g) return;
  if (drag || e.ctrlKey || e.altKey || e.metaKey) return;
  const step = e.shiftKey ? 10 : 1;
  const delta = {
    ArrowLeft: [-step, 0],
    ArrowUp: [0, -step],
    ArrowRight: [step, 0],
    ArrowDown: [0, step],
  }[e.key];
  if (!delta && !["Enter", " "].includes(e.key)) return;
  e.preventDefault();
  selected = Number(g.dataset.piece);
  if (delta && writable() && !picked()?.locked)
    update((r, o) => {
      const { w, d } = footprint(o);
      o.x = range(o.x + delta[0], 0, Math.max(0, r.w - w));
      o.y = range(o.y + delta[1], 0, Math.max(0, r.d - d));
    });
  else {
    draw();
    inspect();
  }
  $('[data-piece="' + selected + '"]')?.focus({ preventScroll: true });
}
document.addEventListener(
  "keydown",
  guard((e) => {
    if (
      drag ||
      pan ||
      $("dialog[open]") ||
      e.isComposing ||
      e.target.closest("input,textarea,select,[contenteditable]")
    )
      return;
    if (e.ctrlKey || e.metaKey) {
      if (writable() && e.key.toLowerCase() === "z") {
        e.preventDefault();
        historyStep(e.shiftKey);
      }
      return;
    }
    if (e.altKey) return;
    if (e.key === "0") {
      resetZoom();
      zoom(1);
    }
    if (e.key.toLowerCase() === "r" && picked() && writable()) {
      e.preventDefault();
      $("#rotate").click();
    }
    if (e.key.toLowerCase() === "d") $("#guides").click();
  }),
);
function measure(empty = false) {
  const r = empty
    ? {
        ...example(),
        title: "",
        w: "",
        d: "",
        offset: 0,
        door: 0,
        window: 0,
        win: 0,
        items: [],
      }
    : room;
  dialog(
    empty ? tr("New room") : tr("Room measurements"),
    `<label>${tr("Name")}<input name="title" required maxlength="52" value="${esc(r.title)}"></label>
 <div class="row">${num("w", "Width · cm", r.w, 150)}${num("d", "Depth · cm", r.d, 150)}</div>
 <small>${tr("Use whole centimetres. Rectangular room. The plan starts at the back left. Use zero width to omit an opening.")}</small>
 <div class="row">${num("door", "Front door · cm", r.door, 0, 180)}${num("offset", "Hinge from left", r.offset)}</div>
 <div class="row">${num("window", "Left window · cm", r.window)}${num("win", "From back", r.win)}</div>
 <small>${tr("The front door opens inward, hinged on the left. Window height and furniture heights are illustrative.")}</small>`,
    empty ? tr("Start room") : tr("Apply measurements"),
    (f) => {
      const entry = { ...r, title: f.get("title").trim() };
      for (const key of ["w", "d", "door", "offset", "window", "win"])
        entry[key] = Number(f.get(key));
      if (!entry.door) entry.offset = 0;
      if (!entry.window) entry.win = 0;
      if (
        entry.offset + entry.door > entry.w ||
        entry.window + entry.win > entry.d
      )
        throw Error(
          tr(
            "An opening extends beyond its wall. Adjust its size or starting position.",
          ),
        );
      if (r.partitions && (r.w !== entry.w || r.d !== entry.d)) {
        entry.partitions = r.partitions.map((p) => {
          const x = Math.round((p.x * entry.w) / r.w),
            y = Math.round((p.y * entry.d) / r.d);
          return {
            x,
            y,
            w: Math.max(1, Math.round(((p.x + p.w) * entry.w) / r.w) - x),
            d: Math.max(1, Math.round(((p.y + p.d) * entry.d) / r.d) - y),
          };
        });
      }
      apply(entry, empty ? null : selected);
    },
  );
}
function editPiece(o, source = null) {
  const fresh = !room.items.some((k) => k.id === o.id);
  let style = o.type;
  const types = fresh
    ? `<div class="typebar" aria-label="${tr("Furniture type")}">${Object.keys(
        kit,
      )
        .map(
          (k) =>
            `<button type="button" data-kind="${k}" aria-label="${tr(kit[k][0])}" title="${tr(kit[k][0])}" aria-pressed="${k === style}">${symbol(k)}</button>`,
        )
        .join(
          "",
        )}</div><small id="stylename">${tr(kit[style][0])} · ${tr("appearance only, using your measurements")}</small>`
    : "";
  const tip =
    source !== null
      ? `<p class="clipText">${esc(source)}</p><small>${tr("Check width and depth in cm. Values in inches are rounded to the nearest cm. Confirm the order before placing.")}</small>`
      : "";
  dialog(
    fresh ? tr("Place furniture") : tr("Size & position"),
    tip +
      types +
      `<label>${tr("Name")}<input required name="name" maxlength="36" value="${esc(o.name)}"></label>
 <div class="row">${num("w", "Width · cm", o.w, 5)}${num("d", "Depth · cm", o.d, 5)}</div>
 ${fresh ? "" : `<div class="row">${num("x", "X from left", o.x)}${num("y", "Y from back", o.y)}</div><small>${tr("Position uses the top-left of the rotated footprint. Rotation {0}°.", o.r * 90)}</small>`}
 <small>${tr("The plan checks rectangular footprints and the door arc. Rugs can sit beneath furniture. Allow extra space for walking and moving parts.")}</small>`,
    fresh ? tr("Place in room") : tr("Apply changes"),
    (f) => {
      const name = f.get("name").trim();
      if (!name) throw Error(tr("Give this piece a name."));
      const item = {
        ...o,
        name,
        type: style,
        tone: fresh ? kit[style][3] : o.tone,
        w: Number(f.get("w")),
        d: Number(f.get("d")),
      };
      if (fresh) insert(item);
      else
        update((r, current) =>
          Object.assign(current, item, {
            x: Number(f.get("x")),
            y: Number(f.get("y")),
          }),
        );
    },
  );
  bind("[data-kind]", (b) => {
    const name = $("[name=name]");
    if (!name.value || name.value === tr(kit[style][0]))
      name.value = tr(kit[b.dataset.kind][0]);
    style = b.dataset.kind;
    $("#stylename").textContent =
      tr(kit[style][0]) +
      " · " +
      tr("appearance only, using your measurements");
    $$("[data-kind]").forEach((n) => n.setAttribute("aria-pressed", n === b));
  });
}
function add(type) {
  const o = make(type, nextId(), 0, 0);
  if (type === "box") return editPiece(o);
  insert(o);
}
function insert(o) {
  if (room.items.length >= 30)
    throw Error(tr("A layout can hold up to 30 pieces."));
  place(room, o);
  update((r) => r.items.push(o), o.id);
}
