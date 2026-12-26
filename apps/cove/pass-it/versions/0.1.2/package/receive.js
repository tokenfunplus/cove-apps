(() => {
  "use strict";

  const get = id => document.getElementById(id);
  const state = { busy: false, hasImage: false, results: [], index: 0, error: "" };
  const errors = {
    IMAGE_FORMAT: "Use a PNG, JPEG or WebP",
    IMAGE_SIZE: "Use an image up to 12 MiB and 20 MP",
    IMAGE_INVALID: "Could not read this image",
  };
  let ui, image, revision = 0;
  let allResults = [];
  let availableWidth = 0, availableHeight = 0;

  function paint(canvas, source) {
    const scale = Math.min(1, 1280 / Math.max(source.width, source.height));
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source.source, 0, 0, canvas.width, canvas.height);
  }

  function fit() {
    if (!image || !availableWidth || !availableHeight) return;
    const scale = Math.min(availableWidth / image.width, availableHeight / image.height);
    get("print").style.width = Math.max(1, image.width * scale) + "px";
    get("print").style.height = Math.max(1, image.height * scale) + "px";
  }

  // Use the four projected corners, even for a rotated or perspective-distorted symbol.
  function marker({ points }, index) {
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const width = Math.max(...xs) - left;
    const height = Math.max(...ys) - top;
    const button = document.createElement("button");
    button.className = "qr-target";
    button.type = "button";
    Object.assign(button.style, {
      left: left * 100 + "%", top: top * 100 + "%",
      width: width * 100 + "%", height: height * 100 + "%",
    });

    const svgNS = "http://www.w3.org/2000/svg";
    const frame = document.createElementNS(svgNS, "svg");
    frame.setAttribute("viewBox", "0 0 100 100");
    frame.setAttribute("preserveAspectRatio", "none");
    frame.setAttribute("aria-hidden", "true");
    const corners = points.map(p => ({ x: 100 * (p.x - left) / width, y: 100 * (p.y - top) / height }));
    const path = corners.map(({ x, y }, i) => {
      const near = p => (x * .8 + p.x * .2) + " " + (y * .8 + p.y * .2);
      return "M" + near(corners[(i + 3) % 4]) + " L" + x + " " + y + " L" + near(corners[(i + 1) % 4]);
    }).join(" ");
    for (const stroke of ["white", "currentColor"]) {
      const lines = document.createElementNS(svgNS, "path");
      lines.setAttribute("d", path);
      lines.setAttribute("stroke", stroke);
      lines.setAttribute("vector-effect", "non-scaling-stroke");
      frame.append(lines);
    }
    button.append(frame);
    if (state.results.length > 1) {
      const number = document.createElement("span");
      number.textContent = index + 1;
      button.append(number);
    }
    if (ui.motion()) button.classList.add("settle");
    bindChoice(button, index);
    return button;
  }

  // Both the image and its numbered list are keyboard navigable. Don't
  // transfer focus between them when the user moves to another result.
  function bindChoice(button, index) {
    button.addEventListener("click", () => select(index));
    button.addEventListener("keydown", event => {
      const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!delta) return;
      event.preventDefault();
      event.stopPropagation();
      select((index + delta + state.results.length) % state.results.length);
      button.parentElement.children[state.index].focus({ preventScroll: true });
    });
  }

  function setResults(hits, index = 0) {
    state.results = hits;
    state.index = index;
    get("targets").replaceChildren(...hits.map(marker));
    get("scanList").replaceChildren(...hits.map((_, i) => {
      const button = document.createElement("button");
      button.type = "button";
      const number = document.createElement("b");
      number.textContent = i + 1;
      const label = document.createElement("span");
      label.dir = "auto";
      button.append(number, document.createElement("small"), label);
      bindChoice(button, i);
      return button;
    }));
  }

  function showAll() {
    const current = state.results[state.index];
    const index = allResults.findIndex(hit => hit.points === current?.points);
    setResults(allResults, Math.max(0, index));
    state.error = "";
    update();
    const group = get("scanResults").hidden ? get("targets") : get("scanList");
    group.children[state.index]?.focus({ preventScroll: true });
  }

  function refresh() {
    get("preview").setAttribute("aria-label", ui.t("Image preview"));
    const total = state.results.length;
    const canRestore = allResults.length > total;
    const suggestCrop = total === 1 && !canRestore && image.height > 2 * image.width;
    const list = get("scanList");
    const count = get("scanCount");
    get("scanResults").hidden = state.busy || (!canRestore && total < 2 && !suggestCrop);
    get("scanHint").hidden = !suggestCrop;
    get("scanHint").textContent = ui.t("Select an area to look for more.");
    if (canRestore) {
      const restore = document.createElement("button");
      restore.type = "button";
      restore.textContent = ui.t("All codes") + " (" + allResults.length + ")";
      restore.onclick = showAll;
      count.replaceChildren(restore);
    } else {
      count.textContent = ui.t("Codes found") + " · " + total;
    }
    list.setAttribute("aria-label", ui.t("Codes found") + " " + total);
    [...get("targets").children].forEach((button, i) => {
      const row = list.children[i];
      const data = PassPayload.describe(state.results[i].text);
      const name = data.sensitive ? ui.t("hidden") : data.text;
      // A shared domain often hides the only useful part of a short label.
      const host = data.sensitive ? "" : data.host;
      const path = host && name.replace(/^https?:\/\/[^/?#]+/i, "");
      row.children[1].textContent = path && path !== "/" ? host : "";
      row.lastElementChild.textContent = path && path !== "/" ? path : host || name;
      row.title = name.length > 100 ? name.slice(0, 99) + "…" : name;
      for (const control of [row, button]) {
        control.setAttribute("aria-label", ui.t("Code") + " " + (i + 1) + " · " + row.title);
        control.setAttribute("aria-pressed", String(i === state.index));
        control.tabIndex = i === state.index ? 0 : -1;
      }
    });
    const row = list.children[state.index];
    if (row && list.clientHeight) {
      if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
      else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
    }
  }

  function update() {
    state.hasImage = Boolean(image);
    get("pick").hidden = state.hasImage || state.busy;
    get("photo").hidden = !state.hasImage && !state.busy;
    get("print").hidden = !state.hasImage;
    get("cancelRead").hidden = !state.busy;
    get("replace").hidden = state.busy;
    get("crop").disabled = state.busy;
    get("targets").hidden = state.busy;
    if (!state.busy) get("sweep").classList.remove("reading");
    refresh();
    ui.onChange();
  }

  function select(index) {
    if (state.busy || !Number.isInteger(index) || !state.results[index]) return;
    state.index = index;
    update();
  }

  function clear() {
    revision++;
    image?.close();
    image = null;
    state.busy = false;
    state.error = "";
    allResults = [];
    setResults([]);
    get("preview").width = get("preview").height = 0;
    update();
  }

  function cancel() {
    if (!state.busy) return;
    revision++;
    state.busy = false;
    if (!state.results.length) state.error = "CANCELLED";
    update();
  }

  async function read(file, region) {
    const token = ++revision;
    const stale = () => token !== revision;
    const previousError = state.error;
    state.busy = true;
    state.error = "";
    update();
    if (file) {
      let next;
      try {
        next = await PassQR.loadImage(file);
        if (stale()) return next.close();
        paint(get("preview"), next);
      } catch (error) {
        next?.close();
        if (stale()) return;
        const code = errors[error.code] ? error.code : "IMAGE_INVALID";
        state.error = image ? previousError : code;
        if (image) ui.notice(ui.t(errors[code]));
        state.busy = false;
        update();
        return;
      }
      image?.close();
      image = next;
      allResults = [];
      setResults([]);
      fit();
    }
    if (stale()) return;
    update();
    if (ui.motion()) get("sweep").classList.add("reading");
    try {
      const hits = await PassQR.decode(image, { region, cancelled: stale });
      if (stale()) return;
      // A crop focuses the selected area, but must not discard previous
      // discoveries. Restore the union without rescanning the entire poster.
      allResults = allResults.length ? PassQR.merge(hits, allResults) : hits;
      setResults(region ? hits : allResults);
      state.error = state.results.length ? "" : "NO_CODE";
      if (hits.length === 8) ui.notice(ui.t("Showing the first 8 codes"));
    } catch (error) {
      if (stale()) return;
      setResults([]);
      state.error = ["CANCELLED", "UNSUPPORTED_DATA", "INVALID_REGION"].includes(error.code) ? error.code : "DECODER";
    }
    state.busy = false;
    update();
  }

  function load(file) {
    if (file) return read(file);
  }

  function retry() {
    if (image && !state.busy) return read();
  }

  function accept(files) {
    if (files.length > 1) return ui.notice(ui.t("One image at a time"));
    if (files.length) {
      ui.onFile(files[0]);
      return load(files[0]);
    }
  }

  function init(callbacks) {
    ui = callbacks;
    const hint = document.createElement("small");
    hint.id = "scanHint";
    get("scanResults").append(hint);
    const fileInput = get("imageFile");
    for (const id of ["pick", "replace"]) get(id).addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
      const files = [...fileInput.files];
      fileInput.value = "";
      accept(files);
    });
    get("discard").addEventListener("click", () => {
      clear();
      get("pick").focus({ preventScroll: true });
    });
    get("cancelRead").addEventListener("click", cancel);
    get("crop").addEventListener("click", crop);

    const blocked = () => document.querySelector("dialog[open]") !== null;
    document.addEventListener("paste", event => {
      if (blocked() || event.defaultPrevented) return;
      const files = [...(event.clipboardData?.files || [])];
      if (!files.some(file => file.type.startsWith("image/"))) return;
      event.preventDefault();
      accept(files);
    });
    const leave = () => get("machine").classList.remove("dragging");
    document.addEventListener("dragover", event => {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      get("machine").classList.toggle("dragging", !blocked());
      event.dataTransfer.dropEffect = blocked() ? "none" : "copy";
    });
    document.addEventListener("dragleave", event => {
      if (!event.relatedTarget) leave();
    });
    document.addEventListener("dragend", leave);
    document.addEventListener("drop", event => {
      leave();
      const files = [...(event.dataTransfer?.files || [])];
      if (!files.length) return;
      event.preventDefault();
      if (!blocked()) accept(files);
    });
    const observer = new ResizeObserver(([entry]) => {
      availableWidth = entry.contentRect.width;
      availableHeight = entry.contentRect.height;
      fit();
    });
    observer.observe(get("scanImage"));
    refresh();
  }

  function crop() {
    if (!image || state.busy) return;
    const token = revision;
    const body = ui.modal(ui.t("Select area"));
    const help = document.createElement("p");
    const tall = image.height > 2 * image.width;
    help.textContent = ui.t(tall ? "Scroll to the code, then drag or adjust the edges below." :
      "Drag around a QR code or adjust the edges below.");
    const viewport = document.createElement("div");
    viewport.className = "crop-viewport";
    if (tall) {
      viewport.tabIndex = 0;
      viewport.setAttribute("aria-label", ui.t("Image preview"));
    }
    const stage = document.createElement("div");
    stage.className = "crop-stage";
    const canvas = document.createElement("canvas");
    paint(canvas, image);
    const frame = document.createElement("div");
    frame.className = "crop-frame";
    if (!tall) stage.style.width = "min(100%, calc((var(--crop-height) - 4px) * " + image.width / image.height + "))";
    stage.append(canvas, frame);
    viewport.append(stage);
    const edges = document.createElement("div");
    edges.className = "crop-edges";
    const controls = document.createElement("div");
    controls.className = "row";
    const reset = document.createElement("button");
    reset.className = "key";
    reset.type = "button";
    reset.textContent = ui.t("Reset");
    const submit = document.createElement("button");
    submit.className = "key primary";
    submit.type = "button";
    submit.textContent = ui.t("Read area");
    controls.append(reset, submit);
    body.append(help, viewport, edges, controls);

    // One set of percentages for both gestures and native keyboard sliders.
    let box = [0, 0, 100, 100];
    const sliders = ["Left", "Top", "Right", "Bottom"].map((key, i) => {
      const label = document.createElement("label");
      const value = document.createElement("span");
      const range = document.createElement("input");
      range.type = "range";
      range.setAttribute("aria-label", ui.t(key));
      range.addEventListener("input", () => {
        box[i] = Number(range.value);
        render();
        if (tall && i % 2) viewport.scrollTop = stage.clientHeight * box[i] / 100 - viewport.clientHeight / 2;
      });
      label.append(ui.t(key), value, range);
      edges.append(label);
      return { range, value };
    });
    function render() {
      sliders.forEach(({ range, value }, i) => {
        range.min = i < 2 ? 0 : box[i - 2] + 1;
        range.max = i < 2 ? box[i + 2] - 1 : 100;
        range.value = box[i];
        value.textContent = box[i] + "%";
        range.setAttribute("aria-valuetext", value.textContent);
      });
      frame.style.inset = [box[1], 100 - box[2], 100 - box[3], box[0]].map(n => n + "%").join(" ");
    }

    function pointer(event) {
      const rect = stage.getBoundingClientRect();
      const pct = value => Math.max(0, Math.min(100, Math.round(100 * value)));
      return [pct((event.clientX - rect.left) / rect.width), pct((event.clientY - rect.top) / rect.height)];
    }
    let anchor;
    stage.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !event.isPrimary) return;
      anchor = pointer(event);
      stage.setPointerCapture(event.pointerId);
    });
    function drag(event) {
      if (!anchor || !stage.hasPointerCapture(event.pointerId)) return;
      const [x, y] = pointer(event);
      const [ax, ay] = anchor;
      if (ax === x || ay === y) return;
      box = [Math.min(x, ax), Math.min(y, ay), Math.max(x, ax), Math.max(y, ay)];
      render();
    }
    stage.addEventListener("pointermove", drag);
    stage.addEventListener("pointerup", drag);
    stage.addEventListener("lostpointercapture", () => { anchor = undefined; });
    reset.addEventListener("click", () => {
      box = [0, 0, 100, 100];
      viewport.scrollTop = 0;
      render();
    });
    submit.addEventListener("click", () => {
      ui.close();
      if (token !== revision || !image) return;
      const [x, y, right, bottom] = box.map(n => n / 100);
      read(null, { x, y, width: right - x, height: bottom - y });
    });
    render();
  }

  globalThis.PassReceive = Object.freeze({ init, state, load, clear, cancel, select, retry, refresh });
})();
