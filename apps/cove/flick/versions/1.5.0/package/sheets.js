"use strict";
let actions = {},
  slide,
  pan,
  dismiss,
  oldFocus,
  session = 0;
function closeSheet() {
  if (!sheetOpen()) return;
  session++;
  $("#veil").hidden = true;
  $("#sheet").replaceChildren();
  $("#shell").inert = false;
  actions = {};
  slide = pan = dismiss = null;
  oldFocus?.focus({ preventScroll: true });
}
function cancelSheet() {
  if (dismiss) dismiss();
  else closeSheet();
}
function modal(title, body, handlers = {}, large = false, cancel) {
  $("#sheet").className = "";
  stop();
  if (!sheetOpen()) oldFocus = document.activeElement;
  session++;
  slide = pan = null;
  dismiss = cancel;
  actions = handlers;
  $("#hint").hidden = true;
  $("#status").hidden = true;
  $("#veil").hidden = false;
  $("#shell").inert = true;
  const s = $("#sheet");
  s.classList.toggle("large", large);
  s.innerHTML = `<div class="row heading"><h2 id="headline">${esc(title)}</h2><div class="push"></div>${btn("close", "X", "", "flat", "Close")}</div>${body}`;
  s.scrollTop = 0;
  s.querySelector("[tabindex]")?.focus({ preventScroll: true });
  return session;
}
const foot = (label, icon = "Check", extra = "", act = "ok") =>
  `<div class="bottom">${extra}${btn(act, icon, label, "hot")}</div>`;
const choice = (a, i, l) => btn(a, i, l, "choice");
const val = (name, max = 40) =>
  Array.from($("#" + name)?.innerText.trim() || "")
    .slice(0, max)
    .join("");
const one = (name, max = 40) => val(name, max).replace(/\s+/g, " ");
const label = (s) => `<div class="label">${esc(s)}</div>`;
function focusField(name) {
  const el = $("#" + name);
  el.focus();
  getSelection()?.selectAllChildren(el);
}
function saveFailure() {
  modal(
    "Save interrupted",
    `<p>This reel changed elsewhere, or Cove could not confirm the save. Check your connection and editing permission. Reload to check the last saved state or keep this edit as a new reel.</p>${choice("reload", "RefreshCw", "Reload saved shelf") + choice("copy", "CopyPlus", "Save my edit as a separate reel")}`,
    {
      reload: async () => {
        const row = await readShelf();
        if (row) await adopt(row);
        pending = null;
        closeSheet();
        render();
      },
      copy: async () => {
        const row = await readShelf();
        const p = clone(pending.data.reels.find((r) => r.id === pending.use));
        p.id = uid();
        p.name = p.name.slice(0, 32) + " · Copy";
        const data = row?.data || { reels: [], bin: [] };
        data.reels.unshift(p);
        data.bin = data.bin.filter((k) => !photoSet(data).has(k));
        await write(data, row?.rev || 0);
        pending = null;
        await adopt({ data, rev: (row?.rev || 0) + 1 });
        openReel(p.id);
      },
    },
    false,
    () => say("Choose how to recover this edit."),
  );
}
function rename(create = false) {
  modal(
    create ? "New reel" : "Rename reel",
    field("name", create ? "" : reel().name, "Reel name") +
      foot(create ? "Create reel" : "Save"),
    {
      ok: async () => {
        const name = one("name") || "Untitled reel";
        if (create) return addReel(blank(name));
        if (await transaction((p) => (p.name = name))) closeSheet();
      },
    },
  );
  focusField("name");
}
function library() {
  const samples = [parade(), ...[0, 3, 1, 2].map(example)];
  const tile = (p, i, sample) =>
    `<div class="tile"><div role="button" tabindex="0" data-act="${sample ? "try" : "open"}:${i}" aria-label="${esc(p.name)}"><canvas width="352" height="198"></canvas><strong>${esc(p.name)}</strong><small>${p.frames.length} frames · ${seconds(p)}s</small></div>${sample ? "" : `<div class="row">${p.id === id ? ic("CircleCheck", 15) : ""}<div class="push"></div>${btn("copy:" + i, "CopyPlus", "", "flat", "Copy reel") + btn("delete:" + i, "Trash2", "", "flat danger", "Remove reel")}</div>`}</div>`;
  modal(
    "Reel shelf",
    `<div class="row vaultKeys">${btn("new", "Plus", "New reel", "hot") + btn("vault", "Archive", "Projects", "press")}${btn("storage", "Archive", "Storage", "flat")}</div>${label("Workprints")}<div class="library">${shelf.reels.map((p, i) => tile(p, i, false)).join("")}</div>${label("Start from an example · creates a copy")}<div class="library">${samples.map((p, i) => tile(p, i, true)).join("")}</div>`,
    {
      new: () => rename(true),
      storage,
      vault,
      open: (i) => openReel(shelf.reels[i].id),
      try: (i) => addReel(samples[i]),
      copy: (i) => {
        const p = clone(shelf.reels[i]);
        p.id = uid();
        p.name = p.name.slice(0, 30) + " · Copy";
        return addReel(p);
      },
      delete: (i) => {
        const p = shelf.reels[i];
        modal(
          "Remove reel?",
          `<p>Remove “${esc(p.name)}” from this Mac? Check your backups before removing this reel. Unused photos remain in Storage until you clear them.</p>${foot("Remove", "Trash2", btn("cancel", "", "Keep", "flat"))}`,
          {
            cancel: library,
            ok: async () => {
              const replacement = blank("Untitled reel");
              const next = shelf.reels.find((r) => r.id !== p.id);
              if (
                await transaction(
                  (_, s) => {
                    s.reels.splice(i, 1);
                    if (!s.reels.length) s.reels.push(replacement);
                  },
                  {
                    history: "reset",
                    open: p.id === id ? (next || replacement).id : id,
                    index: 0,
                  },
                )
              )
                library();
            },
          },
          false,
          library,
        );
      },
    },
    true,
  );
  const ps = [...shelf.reels, ...samples];
  all(".tile canvas").forEach(async (c, i) => {
    const f = ps[i].frames[0];
    if (!f) return;
    try {
      drawFrame(c, f, await proof(f), ps[i]);
    } catch {
      c.replaceWith("Photo unavailable");
    }
  });
}
async function storage() {
  const usage = can("media.usage") ? await host.media.usage() : null;
  const reserved = photoSet({
    reels: [...shelf.reels, ...(await getCuts()).map((v) => v.p)],
  });
  const unused = shelf.bin.filter((key) => !reserved.has(key)).length;
  modal(
    "Photo storage",
    `<p>${usage ? `${usage.count} photos · ${(usage.used / 1048576).toFixed(1)} MB used of ${Math.floor(usage.limit / 1048576)} MB.` : "Photos are kept separately from reel data."} Export important frames before deleting this copy. A database backup does not include photos.</p><p>${unused} unused photos. Recent cuts keep their photos. Clearing unused photos also clears this editor’s undo history. Close other editing views first.</p>${btn("clean", "Trash2", "Clear unused photos", "press danger", "Clear unused photos", !unused || !!context().phone)}`,
    {
      clean: () =>
        modal(
          "Clear unused photos?",
          `<p>Unused photos will be permanently removed from Flick on this Mac.</p>${foot("Clear unused", "Trash2", btn("cancel", "", "Cancel", "flat"))}`,
          {
            cancel: library,
            ok: async () => {
              requireWrite();
              if (context().phone)
                throw Error("Clear unused photos on the Mac.");
              const row = host ? await readShelf() : null;
              if (host && (row?.rev || 0) !== revision)
                throw Error("Shelf changed. Reload before clearing photos.");
              const purged = new Set(),
                refs = photoSet({
                  reels: [...shelf.reels, ...(await getCuts()).map((x) => x.p)],
                });
              histories.clear();
              undo = [];
              redo = [];
              for (const k of shelf.bin)
                if (!refs.has(k)) {
                  if (host) {
                    // A shared phone copy can mark a pickup as saved but cannot delete it.
                    await host.sql.execute(
                      "DELETE FROM pickups WHERE photo=?",
                      [k],
                    );
                    await host.media.remove({ id: k });
                  } else memory.delete(k);
                  waitingPhotos.delete(k);
                  assets.delete(k);
                  if (typeof proofCache !== "undefined")
                    proofCache.delete("still:" + k);
                  purged.add(k);
                }
              const old = shelf.bin;
              // The transaction rebuilds the bin from its current contents.
              // Restore those contents on a failed save so cleanup can be retried.
              shelf.bin = old.filter((k) => !purged.has(k));
              let saved = false;
              try {
                saved = await transaction(() => {}, { history: "reset" });
              } finally {
                if (!saved) shelf.bin = old;
              }
              if (saved) library();
            },
          },
        ),
    },
  );
}
function captions() {
  if (!current()) return;
  return titleDesk();
}
function speed() {
  let fps = reel().fps;
  modal(
    "Projection speed",
    `<div class="row">${slider("speed", fps, 2, 24, "Frames per second")}<b id="number">${fps} fps</b></div>` +
      foot("Set speed"),
    {
      ok: async () => {
        if (await transaction((p) => (p.fps = fps))) closeSheet();
      },
    },
  );
  slide = (k, v) => {
    $("#number").textContent = (fps = v) + " fps";
  };
}
let count = 1,
  interval = 3;
function cameraSettings() {
  if (context().phone) return phoneSettings();
  modal(
    "Interval shutter",
    label("Photos per take") +
      `<div class="tabs">${[1, 2, 3, 4].map((i) => btn("count:" + i, "", i + "", count === i ? "active" : "")).join("")}</div>${label("Seconds between photographs")}<div class="tabs">${[1, 3, 5, 10].map((i) => btn("interval:" + i, "", i + "s", interval === i ? "active" : "")).join("")}</div><p>The Mac camera closes after each take. Enable Onion skin to align in compatible camera previews.</p>` +
      foot("Done"),
    {
      count: (i) => {
        count = i;
        cameraSettings();
      },
      interval: (i) => {
        interval = i;
        cameraSettings();
      },
      ok: closeSheet,
    },
  );
}
async function camera(replace = false) {
  if (!can("camera.capture"))
    return modal(
      "Capture",
      `<p>Open the installed Flick app and allow Camera in Cove. For phone capture, also enable Phone camera and editing when pairing. You can always stage a paper puppet or drop photos here.</p>${choice("paper", "Shapes", "Open puppet stage") + choice("import", "ImagePlus", "Import photos")}`,
      { paper: puppets, import: importMenu },
    );
  requireWrite();
  const result = await host.camera.capture(captureGuide(replace));
  if (result?.photos?.length) shutterClick();
  if (result?.photos?.length)
    await photos(
      result.photos.map((p) => p.dataUrl),
      replace,
    );
}
async function importMenu() {
  modal(
    "Import exposures",
    `<p>Drop up to 36 JPEG or PNG photos here in filename order, or paste a photo. Reframe them before saving. Imported frames are resized to a maximum of 1600 px.</p>${choice("pick", "ImagePlus", host ? "Choose a photo in Cove" : "Choose photos")}${choice("paper", "Shapes", "Make a frame with paper puppets")}`,
    {
      paper: puppets,
      pick: async () => {
        if (!host) {
          if (!window.showOpenFilePicker)
            throw Error("Drag and drop your files here or paste an image.");
          const handles = await window.showOpenFilePicker({
            multiple: true,
            types: [
              {
                description: "Photos",
                accept: {
                  "image/jpeg": [".jpg", ".jpeg"],
                  "image/png": [".png"],
                },
              },
            ],
          });
          return files(await Promise.all(handles.map((h) => h.getFile())));
        }
        if (!can("local.orient"))
          throw Error(
            "Enable photo orientation in Cove, or drop a photo on the editor.",
          );
        const result = await host.local.orient();
        if (result?.dataUrl) await photos([result.dataUrl]);
      },
    },
  );
}
async function files(list) {
  if (list.length && list.every((f) => /\.json$/i.test(f.name)))
    return readProjects(list);
  if (list.length > 36) throw Error("Choose up to 36 photos at a time.");
  if (
    !list.length ||
    list.some(
      (f) =>
        !["image/png", "image/jpeg"].includes(f.type) ||
        f.size > 24 * 1024 * 1024,
    )
  )
    throw Error("Choose JPEG or PNG photos up to 24 MB each.");
  stop();
  const urls = [];
  for (const file of list.sort((a, b) =>
    a.name.localeCompare(b.name, "en", { numeric: true }),
  ))
    urls.push(await fileData(file));
  return photos(urls);
}
async function photos(urls, replace = false) {
  if (reel().frames.length + urls.length - Number(replace) > MAX)
    throw Error("This take exceeds the 144-frame reel limit.");
  const takes = [];
  for (const url of urls) {
    const raw = await decode(url);
    if (raw.width * raw.height > 50000000)
      throw Error("Resize this image to 50 megapixels or less.");
    const k = Math.min(1, 1600 / Math.max(raw.width, raw.height)),
      c = board(Math.round(raw.width * k), Math.round(raw.height * k));
    c.getContext("2d").drawImage(raw, 0, 0, c.width, c.height);
    takes.push({ url: c.toDataURL("image/jpeg", 0.93), f: {} });
  }
  await adjust(replace ? "replace" : "take", takes);
}
async function adjust(kind, takes, puppet = 1) {
  const editing = kind === "edit",
    paper = kind === "puppets" || (editing && current().puppet);
  const anchor =
    editing || kind === "replace" ? reel().frames[at - 1] : current();
  let prev = anchor,
    fixed = false,
    blink = false;
  const base = editing
    ? clone(current())
    : paper
      ? prev?.puppet === puppet
        ? clone(prev)
        : { puppet, x: 640, y: 340, pose: 0 }
      : {};
  if (!editing) {
    delete base.title;
    delete base.h;
  }
  let f = base,
    idx = 0,
    alpha = prev || takes?.length > 1 ? (onion ? opacity : paper ? 0 : 32) : 0,
    steps = 0,
    img,
    prior,
    serial = 0;
  const setting = (key, title, v, a, b, unit) =>
    `<div class="setting"><span>${title}</span>${slider(key, v, a, b, title)}<b id="v${key}">${v}${unit}</b></div>`;
  function controls() {
    $("#settings").innerHTML =
      setting("scale", "Size", Math.round((f.s || 1) * 100), 30, 270, "%") +
      setting("rot", "Tilt", f.r || 0, -180, 180, "°") +
      (prev ? setting("ghost", "Onion", alpha, 0, 90, "%") : "") +
      (takes || !paper
        ? `<div class="alignTools">${prev ? btn("auto", "Crosshair", "Auto align", "press") + btn("blink", "Eye", blink ? "Current" : "Compare", "press") : ""}${takes?.length > 1 ? btn("fixed", "Focus", fixed ? "First locked" : "Previous", "press") + btn("carry", "CopyPlus", "Apply to all", "press") + btn("skip", "Trash2", "", "flat danger", "Discard this photo") : ""}</div>`
        : "") +
      (paper && !editing && prev?.puppet === f.puppet
        ? setting("tween", "In-betweens", steps, 0, 8, "")
        : "");
  }
  function paint() {
    if ($("#stage"))
      composite($("#stage"), f, img, prev, blink ? 1 : alpha / 100, prior);
  }
  function reset() {
    Object.assign(f, { x: 640, y: 360, s: 1, r: 0 });
    controls();
    paint();
  }
  async function select(i) {
    const ticket = ++serial;
    idx = i;
    blink = false;
    const reference = takes && i > 0 ? takes[fixed ? 0 : i - 1] : null;
    prev = reference?.f || anchor;
    if (takes) {
      f = takes[i].f;
      img = await decode(takes[i].url);
      if (ticket !== serial) return;
      $("#takeIndex").textContent = `${i + 1} / ${takes.length}`;
    } else if (!paper) img = await loadFrame(f);
    try {
      prior = reference ? await decode(reference.url) : await loadFrame(prev);
    } catch {
      alpha = 0;
    }
    if (id !== session) return;
    controls();
    paint();
  }
  function swap(n) {
    f.puppet = n;
    steps = 0;
    reset();
  }
  const save = async (again = false) => {
    requireWrite();
    if (editing) {
      if (await transaction((p) => (p.frames[at] = f))) closeSheet();
      return;
    }
    let batch;
    if (paper) {
      batch = [];
      if (steps && prev?.puppet === f.puppet)
        for (let i = 1; i <= steps; i++) {
          const mix = (a, b) => a + ((b - a) * i) / (steps + 1);
          batch.push({
            puppet: f.puppet,
            pose: prev.pose,
            x: Math.round(mix(prev.x, f.x)),
            y: Math.round(mix(prev.y, f.y)),
            r: Math.round(mix(prev.r || 0, f.r || 0)),
            s: +mix(prev.s || 1, f.s || 1).toFixed(3),
          });
        }
      batch.push(f);
    } else {
      batch = [];
      check({
        ...shelf,
        reels: shelf.reels.map((p) =>
          p.id === reel().id
            ? {
                ...p,
                frames: [
                  ...p.frames.slice(kind === "replace" ? 1 : 0),
                  ...takes.map((t) => ({ ...t.f, photo: "p".repeat(128) })),
                ],
              }
            : p,
        ),
      });
      for (const take of takes) {
        if (!take.id) take.id = await keep(take.url);
        batch.push({ ...take.f, photo: take.id });
      }
      if (kind === "replace") {
        const old = current();
        for (const k of ["h", "title", "top", "light"])
          if (old[k] != null) batch[0][k] = old[k];
      }
    }
    if (await insert(batch, kind === "replace" ? 1 : 0)) {
      closeSheet();
      say(`${batch.length} frame${batch.length === 1 ? "" : "s"} saved`);
      if (again) return adjust("puppets", undefined, f.puppet);
    }
  };
  const id = modal(
    editing ? "Adjust frame" : paper ? "Paper stage" : "Line up your take",
    `<div class="stage"><canvas width="960" height="540" id="stage"></canvas></div>
 <div class="row">${paper ? btn("pose", "RotateCw", "Pose", "press") + (editing ? "" : btn("rocket", "Rocket", "", "press", "Paper rocket") + btn("bot", "Bot", "", "press", "Clockwork robot")) : ""}${takes ? `${takes.length > 1 ? btn("back", "ChevronLeft", "", "press", "Previous photo") : ""}<b id="takeIndex"></b>${takes.length > 1 ? btn("next", "ChevronRight", "", "press", "Next photo") : ""}` : ""}<div class="push"></div>${btn("reset", "RotateCcw", "Reset", "flat")}</div>
 <div id="settings"></div><p>Drag to position. ${paper ? "Change the pose, then shoot again." : "The onion overlay is a guide and stays out of the film."} ${context().phone ? "Saving writes these frames to your Mac." : ""}</p>
 ${foot(editing ? "Apply" : paper ? "Shoot & finish" : kind === "replace" ? "Replace" : "Save to reel", "Check", paper && !editing ? btn("again", "Camera", "Shoot again", "press") : "")}`,
    {
      fixed: () => {
        fixed = !fixed;
        return select(idx);
      },
      blink: () => {
        blink = !blink;
        controls();
        paint();
      },
      auto: () => {
        if (!prev || !img || !prior || prev.actor || prev.puppet)
          return say("Choose two photographs with a steady background.");
        const dims = outputSize(reel());
        const offset = fineAlignment(
          { f: prev, img: prior },
          { f, img },
          Math.max(...dims) / 256,
        );
        if (!offset) return say("No steady background found. Drag to align.");
        pan(-offset.dx, -offset.dy);
        blink = false;
        controls();
        paint();
        say("Aligned. Check the edges before saving.");
      },
      skip: () => {
        takes.splice(idx, 1);
        return select(Math.min(idx, takes.length - 1));
      },
      carry: () => {
        for (const t of takes)
          Object.assign(t.f, {
            x: f.x ?? 640,
            y: f.y ?? 360,
            r: f.r || 0,
            s: f.s || 1,
          });
        return select(idx);
      },
      ok: () => save(),
      again: () => save(true),
      reset,
      pose: () => {
        f.pose = ((f.pose || 0) + 1) % 3;
        paint();
      },
      bot: () => swap(2),
      rocket: () => swap(1),
      back: () => select((idx + takes.length - 1) % takes.length),
      next: () => select((idx + 1) % takes.length),
    },
    true,
  );
  slide = (key, v) => {
    const unit = key === "rot" ? "°" : key === "tween" ? "" : "%";
    $("#v" + key).textContent = v + unit;
    if (key === "scale") f.s = v / 100;
    if (key === "rot") f.r = v;
    if (key === "ghost") alpha = v;
    if (key === "tween") steps = v;
    paint();
  };
  pan = (dx, dy) => {
    f.x = clamp(Math.round((f.x ?? 640) + dx), 0, 1280);
    f.y = clamp(Math.round((f.y ?? 360) + dy), 0, 720);
    paint();
  };
  const [w, h] = outputSize(reel());
  $("#stage").width = w;
  $("#stage").height = h;
  $("#stage").style.aspectRatio = w + "/" + h;
  await select(0);
}
