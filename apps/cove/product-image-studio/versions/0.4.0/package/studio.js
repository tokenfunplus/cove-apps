import { byId, status, task, bind, updateControls } from "./kit.js";
import { backgrounds, defaults, frames, scenes, readSettings, render, position, placement, pngFile, decodePhoto } from "./composition.js";
import { sampleBottle } from "./sample.js";

const settings = { ...defaults };
const preview = byId("photo");
let original = null;
let cutout = null;
let comparing = false;
let sample = false;
let drag = null;
let paint = 0;

const photo = () => cutout || original;
let checkpoint = null;
let history = [];
let cursor = 0;
let replacePrompt;
let pairPrompt;

const state = () => JSON.stringify(settings);
export const changed = () => Boolean(photo() && (!sample || checkpoint)
  && (!checkpoint || checkpoint.original !== original || checkpoint.cutout !== cutout || checkpoint.state !== state()));

function updateState() {
  byId("image-tab").classList.toggle("dirty", changed());
  byId("temporary").hidden = !changed();
  byId("save-project").toggleAttribute("data-inactive", !photo());
  for (const [id, enabled] of [["undo", cursor > 0], ["redo", cursor < history.length - 1]]) {
    byId(id).toggleAttribute("data-inactive", !enabled);
  }
  updateControls();
}

function remember() {
  const next = state();
  if (next !== history[cursor]) {
    history = history.slice(0, cursor + 1);
    history.push(next);
    if (history.length > 50) history.shift();
    cursor = history.length - 1;
  }
  updateState();
}

function travel(step) {
  cursor += step;
  Object.assign(settings, JSON.parse(history[cursor]));
  refresh();
}

export function snapshot() {
  if (!photo()) throw new Error("Choose a photo to save.");
  const thumbnail = document.createElement("canvas");
  render(thumbnail, photo(), settings, settings.shape, 160);
  return { original, cutout, settings: { ...settings }, thumbnail };
}

export function markSaved(name) {
  checkpoint = { original, cutout, state: state() };
  sample = false;
  byId("filename").textContent = name;
  refresh();
}

export function restore(photos, name) {
  Object.assign(settings, readSettings(photos.settings));
  showImage(photos.original || null, name, false, photos.cutout || null, true);
  markSaved(name);
}

export function applyStyle(style) {
  Object.assign(settings, readSettings(style));
  refresh();
  status("Applied frame, backdrop, placement and light. Undo to revert.");
}

// A flattened preview lets the user review exactly what vision will see.
// 704 squared keeps even incompressible RGBA pixels below the 2 MiB review limit.
export function recognitionImage() {
  if (!photo()) return undefined;
  if (paint) {
    cancelAnimationFrame(paint);
    draw();
  }
  const reduced = document.createElement("canvas");
  const factor = 704 / Math.max(preview.width, preview.height);
  reduced.width = Math.round(preview.width * factor);
  reduced.height = Math.round(preview.height * factor);
  const ctx = reduced.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, reduced.width, reduced.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(preview, 0, 0, reduced.width, reduced.height);
  return reduced.toDataURL("image/png");
}

function showPosition() {
  const x = Math.round(settings.x * 100);
  const y = Math.round(settings.y * 100);
  byId("offset-x").value = x;
  byId("offset-y").value = y;
  for (const button of byId("anchors").children) {
    const selected = Math.sign(x) === Number(button.dataset.x) && Math.sign(y) === Number(button.dataset.y);
    button.setAttribute("aria-pressed", String(selected));
  }
}

function draw() {
  render(preview, photo(), settings);
  if (comparing) {
    // Compare at identical scale and position, with an unstyled background.
    render(byId("before"), original || cutout, { ...settings, color: null, shadow: 0 });
  }
  showPosition();
  paint = 0;
}

function schedule() {
  if (!paint) paint = requestAnimationFrame(draw);
}

let lastPreview;
function renderSwatches() {
  // Keep an identical centered crop for every backdrop, independent of the artboard.
  if (lastPreview?.photo === photo() && lastPreview?.light === settings.light) return;
  lastPreview = {photo: photo(), light: settings.light};
  for (const button of document.querySelectorAll("#scenes button")) {
    const scene = button.dataset.scene;
    render(button.firstElementChild, photo(), { ...defaults, ...scenes[scene], scene }, "square", 180);
  }
  for (const button of document.querySelectorAll("#swatches button[data-color]")) {
    const color = backgrounds[button.dataset.color];
    render(button.firstElementChild, photo(), { ...defaults, scene: "", color, light: settings.light }, "square", 168);
  }
}

function refresh() {
  const [width, height] = frames[settings.shape];
  preview.parentElement.style.setProperty("--ratio", width / height);
  preview.tabIndex = photo() ? 0 : -1;
  preview.setAttribute("aria-label", photo() ? "Move photo with the arrow keys" : "Empty canvas");
  byId("dimensions").textContent = width + " × " + height + " px";
  byId("empty-image").hidden = Boolean(photo());
  byId("sample").hidden = !sample;
  byId("compare").hidden = !photo();
  byId("compare").setAttribute("aria-pressed", String(comparing));
  byId("comparison").hidden = !comparing;
  byId("before-label").textContent = original ? "Original" : "Cutout";
  for (const button of document.querySelectorAll("#scenes button")) {
    button.setAttribute("aria-pressed", String(settings.light && button.dataset.scene === settings.scene));
  }
  byId("light-label").textContent = settings.scene ? "Light · " + settings.scene : "Studio light";
  const remove = byId("remove-background");
  const refine = !sample && original;
  remove.dataset.method = refine ? "local.cutout" : "images.removeBackground";
  byId("cutout-file-option").hidden = !refine;
  byId("describe-image").textContent = photo() && !cove.ui.getContext().phone ? (sample ? "Describe sample photo" : "Describe this photo") : "Choose a PNG to describe";
  remove.querySelector("span").textContent = refine ? (cutout ? "Refine cutout" : "Cut out this photo") : "Remove background";
  remove.title = refine ? "Use this photo in Cove’s local cutout tool" : "Choose a file in Cove to remove its background";
  for (const id of ["export-image", "export-all", "reset", "scale", "shadow", "offset-x", "offset-y"]) {
    byId(id).toggleAttribute("data-inactive", !photo());
  }
  for (const button of byId("anchors").children) button.toggleAttribute("data-inactive", !photo());
  for (const button of document.querySelectorAll("[data-shape]")) {
    button.setAttribute("aria-pressed", String(button.dataset.shape === settings.shape));
  }
  const selected = Object.keys(backgrounds).find(name => backgrounds[name] === settings.color);
  for (const button of document.querySelectorAll("#swatches button[data-color]")) {
    button.setAttribute("aria-pressed", String((!settings.scene || !settings.light) && button.dataset.color === selected));
  }
  if (settings.color) byId("custom").value = settings.color;
  byId("tone").textContent = selected ?? settings.color.toUpperCase();
  byId("custom-label").classList.toggle("selected", !selected && !(settings.scene && settings.light));
  byId("custom-label").style.setProperty("--color", settings.color ?? "transparent");
  byId("light").toggleAttribute("data-inactive", settings.color === null);
  byId("light").checked = settings.light && settings.color !== null;
  for (const id of ["scale", "shadow"]) {
    byId(id).value = settings[id];
    byId(id + "-value").textContent = settings[id] + "%";
  }
  renderSwatches();
  remember();
  schedule();
}

function resetPlacement() {
  for (const key of ["scale", "shadow", "x", "y"]) settings[key] = defaults[key];
}

function showImage(image, label, isSample = false, layer = null, preservePlacement = false) {
  original = image;
  byId("use-notes").checked = false;
  cutout = layer;
  history = [];
  cursor = 0;
  checkpoint = null;
  comparing = false;
  sample = isSample;
  drag = null;
  if (!preservePlacement) resetPlacement();
  byId("filename").textContent = label;
  refresh();
}

export function clearPhoto() {
  Object.assign(settings, defaults);
  showImage(null, "Drop a photo here or choose a file");
}

async function chooseFile(file) {
  if (!file) return;
  if (file.size > 24 * 1024 * 1024) throw new Error("Choose a photo up to 24 MB.");
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    throw new Error("Choose a PNG, JPEG or WebP photo.");
  }
  const source = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
  const image = await decodePhoto(source);
  if (changed() && !await replacePrompt()) return;
  showImage(image, file.name, false, null, !photo());
  status("Photo opened. Save project to keep an editable copy.");
}

async function removeBackground(fromFile = false) {
  // The older reviewed picker returns only a cutout. With a chosen photo,
  // reuse the same pixels in the interactive local tool instead.
  const existing = !fromFile && !sample && original;
  const result = existing
    ? await cove.local.cutout({ image: original.toDataURL("image/png") })
    : await cove.images.removeBackground();
  if (!result) {
    if (existing && cove.supports("images.removeBackground")) {
      status("You can also choose Cut out a file for automatic background removal with BiRefNet Lite.");
    }
    return;
  }
  if (!result.dataUrl?.startsWith("data:image/png;base64,")) throw new Error("Cove did not return a PNG cutout.");
  const image = await decodePhoto(result.dataUrl);
  // The picker does not identify its input. Never associate it with a different original.
  if (!existing) {
    if (original && !sample) {
      if (!await pairPrompt()) return;
    } else {
      if (changed() && !await replacePrompt()) return;
      showImage(null, "Reviewed cutout", false, image);
    }
  }
  cutout = image;
  comparing = false;
  refresh();
  status("Cutout ready. Check the edges before exporting.");
}

async function exportPhoto(all) {
  const canvas = document.createElement("canvas");
  const renderFile = shape => {
    render(canvas, photo(), settings, shape);
    return pngFile(canvas, shape);
  };
  const request = all
    ? { name: "product-photos.zip", files: Object.keys(frames).map(renderFile) }
    : renderFile(settings.shape);
  const result = await cove.media.export(request);
  status(result.downloaded ? "Photo export started." : "Export canceled.");
}

function registerAnchors() {
  // Place the visible layer toward the selected edge, keeping a small margin.
  function move(x, y) {
    if (!photo()) return;
    const [width, height] = frames[settings.shape];
    const [, , w, h] = placement(width, height, photo(), settings);
    position(settings, x * Math.max(.05, .46 - w / width / 2), y * Math.max(.05, .46 - h / height / 2));
    remember();
    schedule();
  }
  const locations = [["Top left", "Top", "Top right"], ["Left", "Center", "Right"], ["Bottom left", "Bottom", "Bottom right"]];
  const icons = byId("anchor-icons").content;
  for (const y of [-1, 0, 1]) {
    for (const x of [-1, 0, 1]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.action = "";
      button.dataset.x = x;
      button.dataset.y = y;
      button.title = locations[y + 1][x + 1];
      button.setAttribute("aria-label", button.title);
      const icon = (x || y ? icons.firstElementChild : icons.lastElementChild).cloneNode(true);
      icon.style.transform = "rotate(" + Math.atan2(y, x) * 180 / Math.PI + "deg)";
      button.append(icon);
      button.addEventListener("click", () => move(x, y));
      byId("anchors").append(button);
    }
  }
  for (const axis of ["x", "y"]) {
    const input = byId("offset-" + axis);
    const commit = () => {
      const value = input.valueAsNumber;
      if (Number.isFinite(value)) {
        const next = Math.round(value) / 100;
        position(settings, axis === "x" ? next : settings.x, axis === "y" ? next : settings.y);
      }
      showPosition();
      remember();
      schedule();
    };
    input.addEventListener("change", commit);
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") { event.preventDefault(); commit(); }
      if (event.key === "Escape") showPosition();
    });
  }
}

function registerPlacement() {
  function canMove() {
    return !byId("scale").disabled && photo();
  }
  preview.addEventListener("pointerdown", event => {
    if (!canMove() || event.button !== 0 || !event.isPrimary) return;
    preview.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: settings.x, top: settings.y };
  });
  preview.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id || !canMove()) return;
    const box = preview.getBoundingClientRect();
    position(settings, drag.left + (event.clientX - drag.x) / box.width, drag.top + (event.clientY - drag.y) / box.height);
    schedule();
  });
  preview.addEventListener("lostpointercapture", () => { drag = null; remember(); });
  preview.addEventListener("keydown", event => {
    const delta = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
    if (!delta || !canMove()) return;
    event.preventDefault();
    const step = event.shiftKey ? .05 : .01;
    position(settings, settings.x + step * delta[0], settings.y + step * delta[1]);
    remember();
    schedule();
  });
}

export function initStudio(trySample, onReplace, onPair) {
  replacePrompt = onReplace;
  pairPrompt = onPair;
  bind("camera", async () => {
    const shot = await cove.camera.capture({ count: 1 });
    if (!shot) return;
    const image = await decodePhoto(shot.photos[0].dataUrl);
    if (changed() && !await replacePrompt()) return;
    showImage(image, "Camera photo", false, null, !photo());
    status("Camera photo opened. Save project to keep a copy on your Mac.");
  });
  bind("undo", () => travel(-1));
  bind("redo", () => travel(1));
  byId("divider").addEventListener("input", event => {
    byId("comparison").style.setProperty("--split", event.target.value + "%");
  });
  byId("file").addEventListener("change", event => {
    const file = event.target.files[0];
    event.target.value = "";
    void task(() => chooseFile(file));
  });
  const stage = byId("stage");
  for (const name of ["dragover", "drop"]) {
    window.addEventListener(name, event => event.preventDefault());
  }
  stage.addEventListener("dragover", event => {
    event.preventDefault();
    stage.classList.add("drag");
  });
  stage.addEventListener("dragleave", () => stage.classList.remove("drag"));
  stage.addEventListener("drop", event => {
    event.preventDefault();
    stage.classList.remove("drag");
    void task(() => chooseFile(event.dataTransfer.files[0]));
  });
  for (const id of ["upload", "empty-image"]) bind(id, () => byId("file").click());
  bind("remove-background", removeBackground);
  bind("cutout-file", () => removeBackground(true));
  bind("compare", () => { comparing = !comparing; refresh(); });
  bind("reset", () => { resetPlacement(); refresh(); });
  byId("grid").addEventListener("click", () => {
    byId("guides").hidden = !byId("guides").hidden;
    byId("grid").setAttribute("aria-pressed", String(!byId("guides").hidden));
  });
  bind("export-image", () => exportPhoto(false));
  bind("export-all", () => exportPhoto(true));
  for (const [scene, style] of Object.entries(scenes)) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = "";
    button.dataset.scene = scene;
    button.title = scene + " lighting, color and shadow";
    const thumbnail = document.createElement("canvas");
    thumbnail.setAttribute("aria-hidden", "true");
    button.append(thumbnail, scene);
    byId("scenes").append(button);
    button.addEventListener("click", () => {
      Object.assign(settings, style, { scene, light: true });
      refresh();
    });
  }
  for (const [name, color] of Object.entries(backgrounds)) {
    const button = document.createElement("button");
    button.type = "button";
    button.title = name;
    button.id = name.toLowerCase();
    button.setAttribute("aria-label", name);
    button.dataset.action = "";
    button.dataset.color = name;
    button.style.setProperty("--color", color ?? "transparent");
    const thumbnail = document.createElement("canvas");
    thumbnail.setAttribute("aria-hidden", "true");
    button.append(thumbnail, name);
    byId("swatches").insertBefore(button, byId("custom-label"));
    button.addEventListener("click", () => { settings.color = color; settings.scene = ""; refresh(); });
  }
  byId("custom").addEventListener("input", event => {
    settings.color = event.target.value;
    settings.scene = "";
    refresh();
  });
  byId("light").addEventListener("change", event => { settings.light = event.target.checked; refresh(); });
  for (const button of document.querySelectorAll("[data-shape]")) {
    button.addEventListener("click", () => { settings.shape = button.dataset.shape; refresh(); });
  }
  for (const id of ["scale", "shadow"]) {
    byId(id).addEventListener("change", remember);
    byId(id).addEventListener("input", event => {
      settings[id] = Number(event.target.value);
      byId(id + "-value").textContent = settings[id] + "%";
      schedule();
    });
  }
  registerAnchors();
  registerPlacement();
  if (trySample) showImage(sampleBottle(), "CALA Cedar", true);
  else clearPhoto();
}
