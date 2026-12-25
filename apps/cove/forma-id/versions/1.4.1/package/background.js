"use strict";

function hsvFromHex(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((part) => parseInt(part, 16) / 255);
  const v = Math.max(r, g, b),
    d = v - Math.min(r, g, b);
  const sector = !d ? 0 : v === r ? (g - b) / d : v === g ? 2 + (b - r) / d : 4 + (r - g) / d;
  return { h: (sector * 60 + 360) % 360, s: v ? d / v : 0, v };
}
function hexFromHSV({ h, s, v }) {
  return (
    "#" +
    [5, 3, 1]
      .map((n) => {
        const k = (n + h / 60) % 6;
        const c = v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)));
        return Math.round(255 * c)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

function palette() {
  if (!source || busy) return;
  try {
    getMask();
    if (!hasForeground(mask)) return notify(t("noSubject"));
  } catch {
    return notify(t("failed"));
  }
  const initial = lastBackdrop || color;
  const colors = {
    solid: typeof initial === "string" ? initial : "#a4cdfa",
    from: initial?.from || "#8aabea",
    to: initial?.to || "#efdcff",
  };
  let photo = initial?.image ? { ...initial } : null;
  let mode = photo ? "picture" : initial?.from ? "gradient" : "solid",
    stop = "from",
    hsv,
    reading = false;
  const tabs = ["solid", "gradient", "picture"];
  modal(
    t("other"),
    '<div id="backdrop"><div class="row" id="bgTabs">' +
      tabs.map((k) => button(k)).join("") +
      "</div>" +
      '<div id="mix"><div id="bgProof"><canvas id="bgPreview"></canvas></div>' +
      '<div id="paintBox"><div id="shade" tabindex="0" role="group"><span></span></div>' +
      '<input type="range" id="hue" min="0" max="360" step="1">' +
      '<div id="codeField"><span></span><input spellcheck="false" id="hex" autocomplete="off"></div></div>' +
      '<div id="photoBox"><input type="file" accept="image/png,image/jpeg,image/webp" id="bgFile" hidden>' +
      button("selectBg") +
      '<div id="photoNote"></div></div></div>' +
      '<div id="bgOptions"><div id="swatchList"><div id="stops">' +
      button("topColor") +
      button("endColor") +
      "</div>" +
      '<div id="palette"></div></div><div id="photoOptions"><label>' +
      t("zoom") +
      '<input type="range" id="bgZoom" min="100" max="300"></label>' +
      button("fitBg") +
      "</div></div>" +
      '<div id="bgError" role="alert"></div>' +
      button("apply", "primary") +
      "</div>",
  );
  const board = $("bgPreview"),
    input = $("hex"),
    shade = $("shade"),
    file = $("bgFile"),
    apply = $("apply");
  const scale = 440 / Math.max(format.w, format.h);
  board.width = Math.round(format.w * scale);
  board.height = Math.round(format.h * scale);
  label(input, t("chooseColor"));
  label(shade, t("shade"));
  label($("hue"), t("hue"));
  label(board, t("posHelp"));
  const active = () => (mode === "gradient" ? stop : "solid");
  const value = () =>
    mode === "picture" ? photo : mode === "solid" ? colors.solid : { from: colors.from, to: colors.to };
  function preview() {
    draw(board, subject, value() || "#f6f6fa");
    apply.disabled = mode === "picture" && (!photo || reading);
  }
  function swatch() {
    shade.style.setProperty("--hue", hsv.h);
    shade.firstChild.style.left = hsv.s * 100 + "%";
    shade.firstChild.style.top = (1 - hsv.v) * 100 + "%";
    $("hue").value = hsv.h;
    $("codeField").firstChild.style.background = colors[active()];
    for (const [id, k] of [
      ["topColor", "from"],
      ["endColor", "to"],
    ]) {
      $(id).style.setProperty("--sample", colors[k]);
      pressed(id, stop === k);
    }
    for (const b of $("palette").children) b.setAttribute("aria-pressed", b.dataset.hex === colors[active()]);
    preview();
  }
  function sync() {
    $("bgError").textContent = "";
    input.value = colors[active()].toUpperCase();
    hsv = hsvFromHex(input.value);
    swatch();
  }
  function render() {
    const image = mode === "picture";
    for (const id of tabs) pressed(id, mode === id);
    $("paintBox").hidden = $("swatchList").hidden = image;
    $("photoBox").hidden = $("photoOptions").hidden = !image;
    $("stops").hidden = mode !== "gradient";
    $("selectBg").textContent = t(photo ? "replaceBg" : "selectBg");
    $("photoNote").textContent = t(reading ? "reading" : photo ? "posHelp" : "imageHelp");
    $("fitBg").disabled = $("bgZoom").disabled = !photo || reading;
    $("bgZoom").value = (photo?.zoom || 1) * 100;
    board.tabIndex = image && photo ? 0 : -1;
    board.classList.toggle("pan", image && !!photo);
    sync();
  }
  for (const id of tabs)
    $(id).onclick = () => {
      mode = id;
      render();
    };
  $("topColor").onclick = () => {
    stop = "from";
    sync();
  };
  $("endColor").onclick = () => {
    stop = "to";
    sync();
  };
  for (const code of [
    "ffffff",
    "ebeef2",
    "cfd8e5",
    "a4cdfa",
    "408ddf",
    "1b4589",
    "fde9cd",
    "f6b5b3",
    "bf2e47",
    "b3ded3",
    "bda8ec",
    "222938",
  ]) {
    const hex = "#" + code;
    const b = option("", () => {
      colors[active()] = hex;
      sync();
    });
    label(b, hex.toUpperCase());
    b.style.background = b.dataset.hex = hex;
    $("palette").append(b);
  }
  input.oninput = () => {
    $("bgError").textContent = "";
    const val = input.value.trim().replace(/^#/, "");
    if (!/^([0-9a-f]{6}|[0-9a-f]{3})$/i.test(val)) {
      apply.disabled = true;
      return;
    }
    colors[active()] = "#" + (val.length === 3 ? val.replace(/./g, "$&$&") : val).toLowerCase();
    hsv = hsvFromHex(colors[active()]);
    swatch();
  };
  input.onblur = () => {
    if (apply.disabled && mode !== "picture") $("bgError").textContent = t("colorError");
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      if (apply.disabled) $("bgError").textContent = t("colorError");
      else apply.click();
    }
  };
  function fromPicker() {
    colors[active()] = hexFromHSV(hsv);
    input.value = colors[active()].toUpperCase();
    $("bgError").textContent = "";
    swatch();
  }
  $("hue").oninput = (e) => {
    hsv.h = +e.target.value;
    fromPicker();
  };
  const clamp = (v) => clampTo(v, 0, 1);
  function pick(e) {
    const r = shade.getBoundingClientRect();
    hsv.s = clamp((e.clientX - r.left) / r.width);
    hsv.v = clamp(1 - (e.clientY - r.top) / r.height);
    fromPicker();
  }
  shade.onpointerdown = (e) => {
    shade.setPointerCapture(e.pointerId);
    pick(e);
  };
  shade.onpointermove = (e) => {
    if (shade.hasPointerCapture(e.pointerId)) pick(e);
  };
  shade.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const step = e.shiftKey ? 0.1 : 0.01;
    hsv.s = clamp(hsv.s + step * ((e.key === "ArrowRight") - (e.key === "ArrowLeft")));
    hsv.v = clamp(hsv.v + step * ((e.key === "ArrowUp") - (e.key === "ArrowDown")));
    fromPicker();
  };
  $("selectBg").onclick = () => file.click();
  let request = 0;
  file.onchange = async () => {
    const selected = file.files[0];
    if (!selected) return;
    file.value = "";
    const token = ++request;
    reading = true;
    render();
    const isCurrent = () => request === token && dialog.open && $("bgFile") === file;
    try {
      const image = await readImage(selected);
      if (!isCurrent()) return;
      photo = { image: scaledImage(image), x: 0.5, y: 0.5, zoom: 1 };
      reading = false;
      if (mode === "picture") render();
    } catch {
      if (!isCurrent()) return;
      reading = false;
      if (mode === "picture") {
        render();
        $("bgError").textContent = t("fileError");
      }
    }
  };
  $("bgZoom").oninput = (e) => {
    photo.zoom = +e.target.value / 100;
    preview();
  };
  $("fitBg").onclick = () => {
    photo = { ...photo, x: 0.5, y: 0.5, zoom: 1 };
    render();
  };
  let origin;
  board.onpointerdown = (e) => {
    if (!photo || mode !== "picture") return;
    board.setPointerCapture(e.pointerId);
    origin = { x: e.clientX, y: e.clientY, photo };
  };
  board.onpointermove = (e) => {
    if (!board.hasPointerCapture(e.pointerId)) return;
    const r = board.getBoundingClientRect(),
      { image, zoom } = origin.photo;
    const k = Math.max(r.width / image.width, r.height / image.height) * zoom;
    const dx = image.width * k - r.width,
      dy = image.height * k - r.height;
    photo = {
      ...origin.photo,
      x: dx > 0.01 ? clamp(origin.photo.x - (e.clientX - origin.x) / dx) : 0.5,
      y: dy > 0.01 ? clamp(origin.photo.y - (e.clientY - origin.y) / dy) : 0.5,
    };
    preview();
  };
  board.onkeydown = (e) => {
    if (!photo || mode !== "picture" || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    photo.x = clamp(photo.x + 0.05 * ((e.key === "ArrowLeft") - (e.key === "ArrowRight")));
    photo.y = clamp(photo.y + 0.05 * ((e.key === "ArrowUp") - (e.key === "ArrowDown")));
    preview();
  };
  apply.onclick = () => {
    const choice = value();
    if (!choice) return;
    closeModal();
    lastBackdrop = choice;
    changeColor(choice);
  };
  render();
  $(mode).focus();
}
