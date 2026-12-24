"use strict";

// Draw a measured example sheet in centimetres, including the adjacent bays.
function baySampleSheet() {
  const sheet = document.createElement("canvas");
  sheet.width = 1800;
  sheet.height = 1410;
  const c = sheet.getContext("2d");
  c.scale(3, 3);
  c.fillStyle = "#f9f8f3";
  c.fillRect(0, 0, 600, 470);
  c.translate(82, 72);
  const stroke = (points, width = 1, color = "#687c80") => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
  };
  const box = (x, y, w, h, color = "#345059") => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const arc = (x, y, r, from = 0, to = Math.PI * 2) => {
    c.beginPath();
    c.arc(x, y, r, from, to);
    c.lineWidth = 0.9;
    c.strokeStyle = "#60797c";
    c.stroke();
  };
  const label = (text, x, y, size = 10) => {
    c.font = `500 ${size}px ui-monospace, monospace`;
    c.fillStyle = "#345059";
    c.textAlign = "center";
    c.fillText(text, x, y);
  };
  function dim(len) {
    stroke(
      [
        [0, -20],
        [0, -49],
      ],
      0.6,
    );
    stroke(
      [
        [len, -20],
        [len, -49],
      ],
      0.6,
    );
    stroke(
      [
        [0, -34],
        [len, -34],
      ],
      0.6,
    );
    for (const x of [0, len])
      stroke(
        [
          [x - 4, -30],
          [x + 4, -38],
        ],
        1.3,
      );
    box(len / 2 - 25, -43, 50, 18, "#f9f8f3");
    label((len / 100).toFixed(2) + " m", len / 2, -30, 11);
  }
  dim(420);
  c.save();
  c.translate(0, 320);
  c.rotate(-Math.PI / 2);
  dim(320);
  c.restore();
  box(-11, -11, 560, 11);
  box(420, -11, 11, 415);
  box(420, 163, 130, 9);
  box(-11, 320, 319, 11);
  box(391, 320, 40, 11);
  box(-11, 0, 11, 87);
  box(-11, 237, 11, 170);
  for (const y of [1, 320])
    stroke(
      [
        [-20, y],
        [455, y],
      ],
      0.4,
      "#b9cacd",
    );
  for (const x of [-10, -6, -1])
    stroke([
      [x, 87],
      [x, 237],
    ]);
  for (const y of [91, 162, 233]) box(-10, y, 9, 2);
  stroke(
    [
      [308, 320],
      [308, 237],
    ],
    2.2,
  );
  arc(308, 320, 83, -Math.PI / 2, 0);
  label(tr("L I V I N G"), 210, 151, 12);
  label("13.44 m²", 210, 168);
  for (const x of [462, 502])
    for (let y = 0; y < 153; y += 38) {
      c.strokeStyle = "#b0b9b6";
      c.strokeRect(x, y, 38, 38);
    }
  for (let i = 0; i < 11; i++)
    stroke(
      [
        [428, 193 + i * 14],
        [534, 193 + i * 14],
      ],
      0.6,
    );
  stroke(
    [
      [481, 320],
      [481, 213],
      [477, 222],
    ],
    1.4,
  );
  c.setLineDash([4, 3]);
  stroke(
    [
      [149, 359],
      [498, 359],
    ],
    0.85,
  );
  c.setLineDash([]);
  label(tr("H A L L"), 92, 363, 10);
  label("A – 02", 470, 385, 9);
  return sheet;
}

function importFloorPlan(existing) {
  requireEditable();
  if (document.querySelector("#planImport")) return;
  const modal = document.createElement("dialog");
  modal.id = "planImport";
  modal.setAttribute("aria-labelledby", "traceHeadline");
  modal.innerHTML = `<div class="trace-head">
     <div><div class="mono" id="traceStep"></div><h2 id="traceHeadline"></h2></div>
     <button type="button" id="traceClose" aria-label="${tr("Close import")}">×</button>
   </div><div id="traceBody"></div><div role="alert" id="traceError"></div>`;
  const find = (id) => modal.querySelector("#trace" + id);
  const body = find("Body");
  let raster = null,
    crop = null,
    review = false,
    editing = false,
    loading = false,
    keep = false;
  let data,
    selected = -1,
    thickness = 12,
    locked = true,
    anchor = "w",
    drag = null;
  let changedImage = false;
  const blank = existing === "blank";
  const rotations = new Map();
  let quarter = 0;
  function openingSnapshot() {
    const { offset, door, win, window } = data;
    return { offset, door, win, window };
  }
  function decode(value) {
    const [prefix, text] = value.split(",");
    if (
      !text ||
      !["data:image/png;base64", "data:image/jpeg;base64"].includes(prefix)
    )
      throw Error(tr("Choose a readable plan image."));
    const raw = atob(text),
      bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return new Blob([bytes], { type: prefix.slice(5, -7) });
  }
  async function pick() {
    if (loading) return;
    if (!host) return find("File").click();
    if (!can("local.orient")) return;
    warn("");
    loading = true;
    find("Pick").disabled = true;
    find("Pick").textContent = tr("Review in Cove…");
    try {
      const result = await host.local.orient();
      if (!modal.open || !result) return;
      loading = false;
      await load(decode(result.dataUrl), false, true);
    } catch (err) {
      if (modal.open)
        warn(
          tr(
            "Cove could not open this plan. Check local orientation access or drop a PNG, JPEG or WebP here.",
          ),
        );
    } finally {
      loading = false;
      if (find("Pick")) {
        find("Pick").textContent = tr("Choose image or PDF");
        find("Pick").disabled = false;
      }
    }
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const warn = (message) => {
    find("Error").textContent = message;
  };
  const step = (stage, title) => {
    warn("");
    drag = null;
    find("Step").textContent = tr("Floor plan   /   {0}", stage);
    find("Headline").textContent = title;
    modal.scrollTop = 0;
  };
  const finish = () => {
    modal.close();
    modal.remove();
    raster = null;
  };
  const on = (id, fn) => {
    find(id).onclick = fn;
  };
  on("Close", finish);
  modal.oncancel = (e) => {
    e.preventDefault();
    finish();
  };
  modal.onkeydown = (e) => e.stopPropagation();
  document.body.append(modal);
  const field = (id, label, value, min, max) =>
    `<label>${label}<input type="number" id="trace${id}" value="${value}" min="${min}" max="${max}" inputmode="numeric" required></label>`;
  const button = (id, title, cls = "outline") =>
    `<button type="button" class="${cls}" id="trace${id}">${title}</button>`;
  const check = (id, label, active) =>
    `<label class="trace-check"><input type="checkbox" id="trace${id}" ${active ? "checked" : ""}>${label}</label>`;
  const read = (id) => find(id).valueAsNumber;
  const valid = (...ids) => ids.every((id) => find(id).reportValidity());
  const full = () => ({ x: 0, y: 0, w: raster.width, h: raster.height });
  const newPlan = () => ({
    title: tr("Imported room"),
    w: room.w,
    d: room.d,
    offset: 0,
    door: 0,
    win: 0,
    window: 0,
    partitions: [],
  });
  function begin() {
    step("01", tr("Import a floor plan"));
    rotations.clear();
    quarter = 0;
    body.innerHTML = `<div id="traceDrop">
     ${host ? "" : '<input hidden type="file" id="traceFile" accept="image/png,image/jpeg,image/webp">'}
     <svg width="84" height="68" viewBox="0 0 84 68" fill="none" aria-hidden="true">
     <path fill="var(--paper)" stroke="var(--line)" d="m7 12 59-8 7 50-59 8z"/>
     <path fill="var(--paper)" d="M15 14h61v48H15z"/>
     <path stroke="currentColor" stroke-width="3" d="M42 60H17V16H74V60H57M56 16V36H74M17 35H28M38 35H42V16"/>
     <path stroke="var(--extra)" stroke-width="1.6" d="M42 60V45A15 15 0 0 1 57 60M28 35V25A10 10 0 0 1 38 35"/>
     </svg>
     <strong>${tr("Drop a plan or a screenshot")}</strong>
     <small>${tr("PNG, JPEG or WebP · Up to 16 MB")}</small>
     ${!host || can("local.orient") ? button("Pick", host ? tr("Choose image or PDF") : tr("Choose image"), "primary") : ""}
     ${host && can("local.orient") ? `<small>${tr("Review one PNG, JPEG or PDF page in Cove · 4 MB")}</small>` : ""}
     </div>
     <button type="button" id="traceExample"><span><b>${tr("Try an example plan")}</b><small>${tr("4.20 × 3.20 m · Living room")}</small></span><span aria-hidden="true">→</span></button>
     <button type="button" id="traceSamples">${tr("Browse furnished layouts →")}</button>
     <small>${tr("Mark the room and enter one known length. Bay keeps a scaled image of the selected area with your layout.")}</small>`;
    if (find("Pick")) on("Pick", pick);
    if (find("File"))
      find("File").onchange = (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (file) load(file);
      };
    const drop = find("Drop");
    drop.ondragover = (e) => {
      e.preventDefault();
      drop.classList.add("over");
    };
    drop.ondragleave = () => drop.classList.remove("over");
    drop.ondrop = (e) => {
      e.preventDefault();
      drop.classList.remove("over");
      if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]);
    };
    on("Samples", () => {
      if (!loading) {
        finish();
        showSamples();
      }
    });
    on("Example", () => {
      if (loading) return;
      raster = baySampleSheet();
      data = {
        ...newPlan(),
        title: tr("Living room"),
        w: 420,
        d: 320,
        offset: 308,
        door: 83,
        win: 87,
        window: 150,
      };
      crop = { x: 82 * 3, y: 72 * 3, w: 420 * 3, h: 320 * 3 };
      editing = false;
      keep = room.w === 420 && room.d === 320;
      locked = true;
      anchor = "w";
      measure();
    });
  }
  async function load(file, saved = false, approved = false) {
    if (loading) return;
    loading = true;
    warn("");
    modal.setAttribute("aria-busy", "true");
    let image;
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        !file.size ||
        file.size > (approved ? 17 : 16) * 1024 * 1024
      )
        throw Error(tr("Choose a PNG, JPEG or WebP image up to 16 MB."));
      const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const signature = String.fromCharCode(...head);
      if (
        !(
          signature.startsWith("\x89PNG\r\n\x1a\n") ||
          signature.startsWith("\xff\xd8\xff") ||
          (signature.startsWith("RIFF") && signature.endsWith("WEBP"))
        )
      )
        throw Error(tr("Use a PNG, JPEG or WebP screenshot of your plan."));
      try {
        image = await createImageBitmap(file);
      } catch {
        throw Error(tr("This image could not be read. Try another copy."));
      }
      if (!modal.open) return;
      const { width: w, height: h } = image;
      if (Math.min(w, h) < 24 || w * h > 32000000 || Math.max(w, h) > 16000)
        throw Error(
          tr(
            "Use a plan up to 32 megapixels with each side between 24 and 16,000 pixels.",
          ),
        );
      const scale = Math.min(1, 3072 / Math.max(w, h));
      if (Math.min(w, h) * scale < 16)
        throw Error(tr("Choose a less elongated crop of the floor plan."));
      raster = document.createElement("canvas");
      raster.width = Math.round(w * scale);
      raster.height = Math.round(h * scale);
      const ctx = raster.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, raster.width, raster.height);
      ctx.drawImage(image, 0, 0, raster.width, raster.height);
      crop = full();
      editing = saved;
      keep = saved;
      anchor = "w";
      locked = !saved;
      if (saved) {
        const {
          title,
          w,
          d,
          offset,
          door,
          window,
          win,
          partitions = [],
        } = room;
        data = {
          title,
          w,
          d,
          offset,
          door,
          window,
          win,
          partitions: structuredClone(partitions),
        };
        inspectPlan();
      } else {
        data = newPlan();
        rescale();
        measure();
      }
    } catch (err) {
      if (modal.open) warn(err.message);
    } finally {
      image?.close();
      loading = false;
      modal.removeAttribute("aria-busy");
    }
  }
  function rescale() {
    if (!locked) return;
    if (anchor === "w") data.d = Math.round((data.w * crop.h) / crop.w);
    else data.w = Math.round((data.d * crop.w) / crop.h);
    for (const [id, key] of [
      ["Width", "w"],
      ["Depth", "d"],
    ]) {
      if (find(id) && key !== anchor) find(id).value = data[key];
    }
  }
  const work = (tools, fields, prev, next) => `<div class="trace-work">
     <div class="trace-view"><div class="trace-board"><canvas tabindex="0" id="traceCanvas" aria-label="${review ? tr("Trace walls. Drag or use Add wall. Left and right arrow keys select walls.") : tr("Choose the room. Arrow keys move the selection. Hold Shift to resize.")}"></canvas></div><div class="trace-tools">${tools}</div></div>
     <div class="trace-settings">${fields}</div></div>
     <div class="trace-foot">${prev}${next}</div>`;
  function measure() {
    review = false;
    step("02", tr("Set the room scale"));
    body.innerHTML = work(
      button("Rotate", icon("rotate") + tr("Rotate")) +
        button("Full", tr("Full image")),
      `<p>${tr("Drag across the plan to mark a room. Adjust the corners or drag inside to move. Keep the entrance at the bottom.")}</p>
       <label>${tr("Room name")}<input type="text" id="traceName" value="${esc(data.title)}" required maxlength="52"></label>
       <div class="trace-pair">${field("Width", tr("Width · cm"), data.w, 150, 1400)}${field("Depth", tr("Depth · cm"), data.d, 150, 1400)}</div>
       ${check("Ratio", tr("Link dimensions to image"), locked)}
       <small>${tr("Check the scale against a known length. Enter a whole number between 150 and 1,400 cm. Unlink to set both sides.")}</small>`,
      button("Back", editing ? tr("Cancel") : tr("Change image"), ""),
      button("Next", tr("Review walls →"), "primary"),
    );
    find("Name").oninput = (e) => (data.title = e.target.value);
    find("Ratio").onchange = (e) => {
      locked = e.target.checked;
      rescale();
      draw();
    };
    for (const [id, key] of [
      ["Width", "w"],
      ["Depth", "d"],
    ]) {
      find(id).oninput = () => {
        if (!Number.isFinite(read(id))) return;
        anchor = key;
        data[key] = read(id);
        rescale();
        draw();
      };
    }
    on("Rotate", () => {
      const turned = document.createElement("canvas");
      turned.width = raster.height;
      turned.height = raster.width;
      const brush = turned.getContext("2d");
      brush.translate(turned.width, 0);
      brush.rotate(Math.PI / 2);
      brush.drawImage(raster, 0, 0);
      raster = turned;
      crop = {
        x: raster.width - crop.y - crop.h,
        y: crop.x,
        w: crop.h,
        h: crop.w,
      };
      rotations.set(quarter, openingSnapshot());
      quarter = (quarter + 1) % 4;
      data.partitions = data.partitions.map((part) => ({
        x: data.d - part.y - part.d,
        y: part.x,
        w: part.d,
        d: part.w,
      }));
      [data.w, data.d] = [data.d, data.w];
      anchor = anchor === "w" ? "d" : "w";
      Object.assign(
        data,
        rotations.get(quarter) || { door: 0, offset: 0, window: 0, win: 0 },
      );
      changedImage = true;
      measure();
    });
    on("Full", () => {
      crop = full();
      changedImage = true;
      rescale();
      draw();
    });
    on("Back", () => {
      if (editing) return finish();
      raster = null;
      begin();
      (find("Pick") || find("Example")).focus({ preventScroll: true });
    });
    on("Next", () => {
      if (!valid("Name", "Width", "Depth")) return;
      if (!data.title.trim()) return warn(tr("Enter a room name."));
      if (crop.w < 8 || crop.h < 8)
        return warn(tr("Mark a larger room on the image."));
      normalise();
      inspectPlan();
    });
    canvasEvents();
    draw();
    find("Canvas").focus({ preventScroll: true });
  }
  function normalise() {
    data.offset = clamp(data.offset, 0, data.w);
    data.door = Math.min(data.door, data.w - data.offset, data.d);
    data.win = clamp(data.win, 0, data.d);
    data.window = Math.min(data.window, data.d - data.win);
    fitPartitions();
  }
  function fitPartitions() {
    for (const wall of data.partitions) {
      wall.w = Math.min(wall.w, data.w);
      wall.d = Math.min(wall.d, data.d);
      wall.x = clamp(wall.x, 0, data.w - wall.w);
      wall.y = clamp(wall.y, 0, data.d - wall.d);
    }
  }

  function inspectPlan() {
    review = true;
    selected = -1;
    step(
      blank ? tr("Partitions") : "03",
      blank ? tr("Draw walls & openings") : tr("Trace walls & openings"),
    );
    body.innerHTML = work(
      button("Add", tr("＋ Wall")) +
        button("Remove", tr("Delete wall")) +
        button("Undo", tr("Undo")),
      `<div class="trace-scale"><b>${esc(data.title)}</b><small>${data.w} × ${data.d} cm</small></div>
       <p>${tr("Drag to draw a straight wall. Tap one to edit it.")}${blank ? " " + tr("Grid squares are 50 cm.") : ""}</p>
       <div class="trace-pair">${field("Thickness", tr("Thickness · cm"), thickness, 1, 60)}<small id="traceCount"></small></div>
       <div id="traceWallEditor" hidden></div>
       <div class="trace-openings">
         <div class="trace-pair">${field("Door", tr("Front door · cm"), data.door, 0, Math.min(data.w, data.d, 180))}${field("Offset", tr("From left"), data.offset, 0, data.w)}</div>
         <div class="trace-pair">${field("Window", tr("Left window · cm"), data.window, 0, data.d)}${field("Win", tr("From back"), data.win, 0, data.d)}</div>
         <small>${tr("Zero width omits an opening.")}</small>
       </div>
       ${room.items.length ? check("Keep", tr("Keep current furniture ({0})", room.items.length), keep) : ""}
       <small>${tr("Apply to the draft. Undo restores the previous room.")}</small>`,
      button("Back", blank ? tr("Cancel") : tr("← Scale"), ""),
      button(
        "Apply",
        editing ? tr("Apply changes") : tr("Use floor plan"),
        "primary",
      ),
    );
    const history = [];
    const snapshot = () => {
      history.push(structuredClone(data.partitions));
      if (history.length > 50) history.shift();
    };
    function editWall(index) {
      selected = index;
      const panel = find("WallEditor"),
        wall = data.partitions[index];
      panel.hidden = !wall;
      if (wall) {
        panel.innerHTML = `<div class="trace-pair">${field("WallX", tr("From left"), wall.x, 0, data.w - 1)}${field("WallY", tr("From back"), wall.y, 0, data.d - 1)}</div>
        <div class="trace-pair">${field("WallW", tr("Width · cm"), wall.w, 1, data.w)}${field("WallD", tr("Depth · cm"), wall.d, 1, data.d)}</div>`;
        for (const k of ["x", "y", "w", "d"]) {
          const input = find("Wall" + k.toUpperCase());
          input.onchange = () => {
            if (!input.checkValidity()) return;
            snapshot();
            wall[k] = input.valueAsNumber;
            if (k === "x" || k === "y") {
              wall.w = Math.min(wall.w, data.w - wall.x);
              wall.d = Math.min(wall.d, data.d - wall.y);
            }
            fitPartitions();
            for (const key of ["x", "y", "w", "d"])
              find("Wall" + key.toUpperCase()).value = wall[key];
            sync();
          };
        }
      } else panel.replaceChildren();
      sync();
    }
    function sync() {
      find("Count").textContent =
        selected < 0
          ? tr("{0} / 24 walls", data.partitions.length)
          : tr("Wall {0} of {1}", selected + 1, data.partitions.length);
      find("Remove").disabled = selected < 0;
      find("Undo").disabled = !history.length;
      find("Add").disabled = data.partitions.length >= 24;
      draw();
    }
    const add = (wall) => {
      warn("");
      if (data.partitions.length >= 24) {
        draw();
        return warn(tr("The room already contains 24 walls."));
      }
      snapshot();
      data.partitions.push(wall);
      editWall(data.partitions.length - 1);
    };
    for (const key of ["door", "offset", "window", "win"]) {
      const input = find(key[0].toUpperCase() + key.slice(1));
      input.oninput = () => {
        if (input.validity.valid) {
          data[key] = input.valueAsNumber;
          warn("");
          draw();
        }
      };
    }
    find("Thickness").oninput = (e) => {
      if (e.target.validity.valid) thickness = e.target.valueAsNumber;
    };
    if (find("Keep"))
      find("Keep").onchange = (e) => {
        keep = e.target.checked;
        draw();
      };
    on("Back", blank ? finish : measure);
    on("Add", () => {
      if (!valid("Thickness")) return;
      add({
        x: Math.round(data.w * 0.25),
        y: Math.round((data.d - thickness) / 2),
        w: Math.round(data.w * 0.5),
        d: thickness,
      });
    });
    on("Remove", () => {
      if (selected < 0) return;
      snapshot();
      data.partitions.splice(selected, 1);
      editWall(-1);
    });
    on("Undo", () => {
      if (!history.length) return;
      data.partitions = history.pop();
      editWall(-1);
    });
    on("Apply", async () => {
      if (loading || !valid("Door", "Offset", "Window", "Win")) return;
      if (selected >= 0 && !valid("WallX", "WallY", "WallW", "WallD")) return;
      if (
        (data.door && data.offset + data.door > data.w) ||
        (data.window && data.win + data.window > data.d)
      )
        return warn(
          tr("An opening extends beyond its wall. Check the width and offset."),
        );
      warn("");
      loading = true;
      find("Apply").disabled = true;
      try {
        requireEditable();
        const next = {
          ...room,
          ...data,
          title: data.title.trim(),
          offset: data.door ? data.offset : 0,
          win: data.window ? data.win : 0,
          items: keep ? structuredClone(room.items) : [],
          trace: blank
            ? undefined
            : editing && !changedImage
              ? existing
              : compress(),
        };
        if (blank) delete next.trace;
        await usePlan(next);
        finish();
      } catch (err) {
        warn(guidance(err));
      } finally {
        loading = false;
        find("Apply").disabled = false;
      }
    });
    canvasEvents(editWall, add);
    sync();
    find("Canvas").focus({ preventScroll: true });
  }
  // Retain only the calibrated crop. Limit encoded size for copy-local SQL.
  function compress() {
    const out = document.createElement("canvas");
    const brush = out.getContext("2d");
    for (let target = 1500; target > 220; target = Math.floor(target * 0.76)) {
      const scale = Math.min(1, target / Math.max(crop.w, crop.h));
      out.width = Math.max(1, Math.round(crop.w * scale));
      out.height = Math.max(1, Math.round(crop.h * scale));
      brush.imageSmoothingQuality = "high";
      brush.drawImage(
        raster,
        crop.x,
        crop.y,
        crop.w,
        crop.h,
        0,
        0,
        out.width,
        out.height,
      );
      const jpeg = out.toDataURL("image/jpeg", 0.83);
      if (jpeg.startsWith("data:image/jpeg;base64,") && jpeg.length <= 125000)
        return jpeg;
    }
    throw Error(tr("Image too detailed. Select a smaller crop and try again."));
  }
  function screenCrop() {
    const c = find("Canvas"),
      k = c.width / raster.width,
      v = c.height / raster.height;
    return { x: crop.x * k, y: crop.y * v, w: crop.w * k, h: crop.h * v };
  }
  function draw() {
    const c = find("Canvas");
    const w = review ? data.w : raster.width,
      h = review ? data.d : raster.height;
    const k = 1440 / Math.max(w, h);
    const px = Math.max(1, Math.round(w * k)),
      py = Math.max(1, Math.round(h * k));
    if (c.width !== px) c.width = px;
    if (c.height !== py) c.height = py;
    const ctx = c.getContext("2d");
    ctx.resetTransform();
    ctx.lineWidth = 1;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    if (!review) {
      const r = screenCrop();
      ctx.drawImage(raster, 0, 0, c.width, c.height);
      ctx.fillStyle = "#0c252d82";
      ctx.beginPath();
      ctx.rect(0, 0, c.width, c.height);
      ctx.rect(r.x, r.y, r.w, r.h);
      ctx.fill("evenodd");
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#d95927";
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      const size = Math.min(23, r.w / 7, r.h / 7);
      for (const [x, y] of [
        [r.x, r.y],
        [r.x + r.w, r.y],
        [r.x, r.y + r.h],
        [r.x + r.w, r.y + r.h],
      ]) {
        ctx.beginPath();
        ctx.arc(
          clamp(x, size, c.width - size),
          clamp(y, size, c.height - size),
          size * 0.85,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = "white";
        ctx.fill();
        ctx.stroke();
      }
      return;
    }
    if (blank) {
      ctx.save();
      ctx.scale(c.width / w, c.height / h);
      ctx.strokeStyle = "#dbe4e6";
      ctx.lineWidth = 2 / k;
      ctx.beginPath();
      for (let i = 50; i < w; i += 50) {
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
      }
      for (let i = 50; i < h; i += 50) {
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
      }
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.globalAlpha = 0.55;
      ctx.drawImage(
        raster,
        crop.x,
        crop.y,
        crop.w,
        crop.h,
        0,
        0,
        c.width,
        c.height,
      );
      ctx.globalAlpha = 1;
    }
    ctx.scale(c.width / w, c.height / h);
    if (keep) {
      // A quiet footprint layer helps place walls around the current furniture.
      ctx.save();
      ctx.setLineDash([9 / k, 5 / k]);
      ctx.lineWidth = 2 / k;
      for (const piece of room.items) {
        const f = footprint(piece);
        const { x, y, tone } = piece;
        ctx.fillStyle = tone + (piece.type === "rug" ? "18" : "44");
        ctx.strokeStyle = tone + "b0";
        ctx.fillRect(x, y, f.w, f.d);
        ctx.strokeRect(x, y, f.w, f.d);
      }
      ctx.restore();
    }
    const edge = 8 / k;
    ctx.strokeStyle = "#20484a";
    ctx.lineWidth = edge * 2;
    ctx.strokeRect(0, 0, w, h);
    if (data.window) {
      ctx.fillStyle = "#67bcdb";
      ctx.fillRect(0, data.win, edge * 2, data.window);
    }
    if (data.door) {
      ctx.fillStyle = "#fffefa";
      ctx.fillRect(data.offset, h - edge, data.door, edge);
      ctx.strokeStyle = "#b44f22";
      ctx.lineWidth = edge * 0.66;
      ctx.beginPath();
      ctx.moveTo(data.offset, h);
      ctx.arc(data.offset, h, data.door, -Math.PI / 2, 0);
      ctx.stroke();
    }
    const rectangle = ({ x, y, w, d }, tint) => {
      ctx.fillStyle = tint;
      ctx.fillRect(x, y, w, d);
      ctx.lineWidth = 2 / k;
      ctx.strokeStyle = "#fff";
      ctx.strokeRect(x, y, w, d);
    };
    data.partitions.forEach((wall, i) =>
      rectangle(wall, i === selected ? "#bf582b" : "#1d4f54"),
    );
    if (drag?.preview) {
      const wall = drag.preview;
      rectangle(wall, "#c35b2ebd");
      const center = clamp((wall.x + wall.w / 2) * k, 102, c.width - 102);
      const y = clamp((wall.y + wall.d / 2) * k - 44, 44, c.height - 45);
      ctx.resetTransform();
      ctx.fillStyle = "#163a3c";
      ctx.beginPath();
      ctx.roundRect(center - 95, y - 39, 190, 78, 13);
      ctx.fill();
      ctx.font = "500 39px sans-serif";
      ctx.fillStyle = "#fffefa";
      ctx.textAlign = "center";
      ctx.fillText(Math.max(wall.w, wall.d) + " cm", center, y + 13);
    }
  }
  function wallBetween(p, q) {
    const horizontal = Math.abs(q.x - p.x) >= Math.abs(q.y - p.y);
    const length = Math.abs(horizontal ? q.x - p.x : q.y - p.y);
    if (length < 3) return null;
    return horizontal
      ? {
          x: Math.min(p.x, q.x),
          y: clamp(p.y - Math.floor(thickness / 2), 0, data.d - thickness),
          w: length,
          d: thickness,
        }
      : {
          x: clamp(p.x - Math.floor(thickness / 2), 0, data.w - thickness),
          y: Math.min(p.y, q.y),
          w: thickness,
          d: length,
        };
  }
  function canvasEvents(editWall, add) {
    const c = find("Canvas");
    const coordinates = (e) => {
      const rect = c.getBoundingClientRect();
      const w = review ? data.w : raster.width,
        h = review ? data.d : raster.height;
      return {
        x: Math.round(clamp((e.clientX - rect.left) / rect.width, 0, 1) * w),
        y: Math.round(clamp((e.clientY - rect.top) / rect.height, 0, 1) * h),
        tolerance: Math.min(w / 5, Math.max(1, (w * 16) / rect.width)),
      };
    };
    c.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const point = coordinates(e);
      const { x, y, tolerance } = point;
      c.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, point, start: { ...crop } };
      if (review) return;
      const inside =
        x >= crop.x &&
        x <= crop.x + crop.w &&
        y >= crop.y &&
        y <= crop.y + crop.h;
      const right = crop.x + crop.w,
        bottom = crop.y + crop.h;
      const leftEdge = Math.abs(x - crop.x) < tolerance,
        rightEdge = Math.abs(x - right) < tolerance;
      const topEdge = Math.abs(y - crop.y) < tolerance,
        bottomEdge = Math.abs(y - bottom) < tolerance;
      if ((leftEdge || rightEdge) && (topEdge || bottomEdge)) {
        drag.corner = {
          x: leftEdge ? right : crop.x,
          y: topEdge ? bottom : crop.y,
        };
      } else if (
        !inside ||
        (crop.w === raster.width && crop.h === raster.height)
      )
        drag.corner = point;
    };
    c.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      const q = coordinates(e),
        p = drag.point;
      if (review) {
        drag.preview = wallBetween(p, q);
        draw();
        return;
      }
      const dx = q.x - p.x,
        dy = q.y - p.y,
        a = drag.corner,
        start = drag.start;
      if (a) {
        if (Math.abs(a.x - q.x) < 8 || Math.abs(a.y - q.y) < 8) return;
        crop = {
          x: Math.min(a.x, q.x),
          y: Math.min(a.y, q.y),
          w: Math.abs(a.x - q.x),
          h: Math.abs(a.y - q.y),
        };
      } else {
        crop.x = clamp(start.x + dx, 0, raster.width - start.w);
        crop.y = clamp(start.y + dy, 0, raster.height - start.h);
      }
      changedImage = true;
      rescale();
      draw();
    };
    c.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return;
      const p = drag.point,
        q = coordinates(e);
      drag = null;
      if (!review) return;
      const wall = wallBetween(p, q);
      if (wall && valid("Thickness")) add(wall);
      else {
        const pad = Math.min(7, p.tolerance / 2);
        editWall(
          data.partitions.findIndex(
            (w) =>
              p.x >= w.x - pad &&
              p.x <= w.x + w.w + pad &&
              p.y >= w.y - pad &&
              p.y <= w.y + w.d + pad,
          ),
        );
      }
    };
    c.onpointercancel = c.onlostpointercapture = (e) => {
      if (drag?.id !== e.pointerId) return;
      if (!review) {
        crop = drag.start;
        rescale();
      }
      drag = null;
      draw();
    };
    c.onkeydown = (e) => {
      if (review) {
        if (
          data.partitions.length &&
          (e.key === "ArrowRight" || e.key === "ArrowLeft")
        ) {
          e.preventDefault();
          const n = data.partitions.length;
          editWall(
            selected < 0
              ? e.key === "ArrowRight"
                ? 0
                : n - 1
              : (selected + n + (e.key === "ArrowRight" ? 1 : -1)) % n,
          );
        }
        if (selected >= 0 && (e.key === "Backspace" || e.key === "Delete")) {
          e.preventDefault();
          find("Remove").click();
        }
        return;
      }
      const d = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      }[e.key];
      if (!d) return;
      e.preventDefault();
      const step = e.altKey ? 1 : Math.max(1, Math.round(raster.width / 240));
      if (e.shiftKey) {
        crop.w = clamp(crop.w + d[0] * step, 8, raster.width - crop.x);
        crop.h = clamp(crop.h + d[1] * step, 8, raster.height - crop.y);
      } else {
        crop.x = clamp(crop.x + d[0] * step, 0, raster.width - crop.w);
        crop.y = clamp(crop.y + d[1] * step, 0, raster.height - crop.h);
      }
      changedImage = true;
      rescale();
      draw();
    };
  }
  begin();
  modal.showModal();
  if (blank) {
    const { title, w, d, offset, door, window, win, partitions = [] } = room;
    data = {
      title,
      w,
      d,
      offset,
      door,
      window,
      win,
      partitions: structuredClone(partitions),
    };
    editing = true;
    keep = true;
    inspectPlan();
  } else if (
    typeof existing === "string" &&
    existing.startsWith("data:image/jpeg;base64,")
  ) {
    try {
      load(decode(existing), true);
    } catch {
      warn(tr("Cannot read the saved image. Import another plan."));
    }
  }
}
