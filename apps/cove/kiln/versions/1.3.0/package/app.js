let mode = "shape",
  brush = 0,
  tone = 0,
  brushSize = 8,
  editZoom = 1;
const seed = () => ({ p: vessel(), shelf: [] }),
  paints = ["#fff0cb", "#182f3e", "#d07736", "#711c11"];
function summary() {
  let p = state.p;
  return (
    p.name +
    " · " +
    (p.fired ? "Fired" : "In progress") +
    "\n" +
    p.h +
    " mm high × Ø " +
    2 * Math.max(...p.r) +
    " mm · " +
    p.wall +
    " mm wall\nRadii from foot to lip (mm): " +
    p.r.join(", ") +
    "\n" +
    finishes[p.glaze][0] +
    " · dip " +
    p.dip +
    "% · flow " +
    p.drip +
    "% · gloss " +
    p.shine +
    "% · fluting " +
    p.flute +
    "%" +
    (p.handle ? " · loop handle" : "") +
    (p.motif ? " · " + ["", "Sprig", "Tide", "Inlay"][p.motif] + " border" : "")
  );
}
// Show all ten sampled radii against the fitted profile before applying a vision estimate.
function silhouette(p) {
  const s = 124 / Math.max(p.h, 2 * Math.max(...p.r)),
    col = finishes[p.glaze][1];
  const contour = Array.from({ length: 91 }, (_, i) => [profile(p, i / 90) * s, (-p.h * i * s) / 90]);
  const path = [...contour, ...contour.reverse().map(([x, y]) => [-x, y])]
    .map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2))
    .join(" L");
  return (
    '<svg role="img" aria-label="Proposed shape with ten radius measurements" viewBox="-144 -138 288 154" width="100%" height="168"><path fill="' +
    col +
    '" d="M' +
    path +
    'Z"/>' +
    p.r
      .map((r, i) => {
        const y = (-i * p.h * s) / 9,
          x = r * s;
        return (
          '<path stroke="currentColor" opacity=".42" stroke-dasharray="2 2" d="M' +
          x +
          " " +
          y +
          ' H98"/><circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="2.4" fill="#d69b61"/><text x="104" y="' +
          (y + 3.4) +
          '" fill="currentColor" font-size="10">' +
          r +
          "</text>"
        );
      })
      .join("") +
    '<path d="M0 0 V' +
    -p.h * s +
    '" stroke="#fff" stroke-opacity=".6" stroke-dasharray="2 2"/></svg>'
  );
}
function render() {
  if (!view) {
    $("#app").innerHTML =
      '<div class="workspace"><aside id="forms"></aside><section class="stage"><div id="measure"></div><div id="controls"></div><div id="tip"></div><div id="heat"></div><div id="guide"></div><div id="caption"></div></section><aside id="inspector"></aside></div><footer></footer>';
    view = studio($(".stage"), { pitch: 0.243, yaw: -0.28, env: 0.71, hemi: 0.69, key: 2.36, rim: 1.4 });
    softboxes(view, true);
    view.renderer.toneMapping = T.ACESFilmicToneMapping;
    view.renderer.toneMappingExposure = 0.885;
    shadows(view, 215, 85, 0.34);
    opticalZoom(view);
    touchCamera(view, () => {
      if (draft === undefined) return;
      state = JSON.parse(draft);
      draft = undefined;
      $("#guide").replaceChildren();
      refine();
    });
    wheelModel();
    new ResizeObserver(() => measure()).observe($(".stage"));
  }
  let p = state.p;
  $(".workspace").dataset.mode = mode;
  const display = document.body.classList.contains("viewing");
  wheel.visible = !display;
  view.podium.visible = display;
  view.renderer.toneMappingExposure = display ? 0.74 : 0.885;
  $("#caption").innerHTML = display
    ? '<div class="edition">' +
      (p.fired ? "Edition " + p.fired : "Form study") +
      "</div><b>" +
      esc(p.name) +
      "</b><span>" +
      finishes[p.glaze][0] +
      " &nbsp; / &nbsp; Ø " +
      2 * Math.max(...p.r) +
      " × " +
      p.h +
      " mm</span>"
    : "";
  if (p.motif && p.motifInk && mode === "brush") brush = Math.max(0, paints.indexOf(p.motifInk));
  $("#top").innerHTML =
    '<div class="word">Kiln<span>.</span></div><span class="cap desktop">Pottery studio</span><i class="grow"></i>' +
    btn("retry", "", "", "ghost").replace("data-act", 'id="save" data-act') +
    btn(
      "shelf",
      phoneView() ? "Shelf" : "Shelf · " + state.shelf.length,
      "LibraryBig",
      "ghost",
      "Shelf · " + state.shelf.length,
    ) +
    btn("cove", '<span class="wide-label">Cove</span>', "Sparkles", "ghost", "Cove") +
    tool("export", "Download", "Export piece") +
    btn("fire", phoneView() ? "Fire" : "Fire piece", "Sun", "primary");
  $("#forms").innerHTML =
    "<h4>Forms</h4>" +
    shapes
      .map(([name], i) =>
        btn(
          "shape:" + i,
          '<i class="sample" style="--x:' + i * 20 + '%"></i>' + name,
          "",
          "form " + (name === p.name ? "selected" : ""),
          "Start with " + name,
        ),
      )
      .join("");
  $("#controls").innerHTML =
    undoTools() +
    tool(
      "spin",
      turning ? "Square" : "RotateCw",
      turning ? "Stop wheel" : "Spin wheel",
      turning ? "on" : "",
    ) +
    tool("light", tone === 1 ? "Moon" : "Sun", "Change studio light") +
    tool("home", "Focus", "Reset view") +
    tool(
      "studyView",
      document.body.classList.contains("viewing") ? "Minimize2" : "Maximize2",
      "Toggle gallery view",
    );
  $("#tip").innerHTML =
    icon(mode === "shape" ? "Hand" : mode === "brush" ? "Paintbrush" : "Move") +
    (document.body.classList.contains("viewing")
      ? "Drag to rotate · Pinch to zoom"
      : phoneView()
        ? {
            shape: "Drag clay to shape · Pinch to zoom",
            glaze: "Drag to rotate · Pinch to zoom",
            brush: "Paint on clay · Drag outside to turn",
          }[mode]
        : mode === "shape"
          ? "Drag the clay sideways to shape · Drag outside to orbit"
          : mode === "brush"
            ? "Paint on the clay · Spin to reach the other side"
            : "Drag to orbit your piece");
  $("#inspector").innerHTML =
    '<div class="row between"><h1>' +
    esc(p.name) +
    "</h1>" +
    tool("rename", "SquarePen", "Name piece", "ghost") +
    '<div id="size"></div></div><div class="tabs">' +
    ["Shape", "Glaze", "Brush"]
      .map((s) => btn("mode:" + s.toLowerCase(), s, "", s.toLowerCase() === mode ? "active" : ""))
      .join("") +
    '</div><div class="stack">' +
    (mode === "shape"
      ? slider("h", "Height", p.h, 45, 280, " mm") +
        slider("wall", "Wall thickness", p.wall, 3, 13, " mm") +
        slider("flute", "Fluting", p.flute, 0, 100, "%") +
        btn(
          "handle",
          phoneView() ? "Handle" : "Loop handle",
          p.handle ? "Check" : "Plus",
          p.handle ? "on" : "",
        ) +
        btn("profile", phoneView() ? "Adjust" : "Fine adjustment", "SlidersHorizontal") +
        btn("smooth", phoneView() ? "Smooth" : "Smooth profile", "Move")
      : mode === "glaze"
        ? slider("dip", "Dip depth", p.dip, 0, 100, "%") +
          slider("drip", "Glaze flow", p.drip, 0, 100, "%") +
          slider("shine", "Gloss", p.shine, 0, 100, "%")
        : '<h4>Slip brush</h4><div class="row">' +
          paints
            .map((c, i) =>
              btn(
                "paint:" + i,
                '<i style="background:' + c + '"></i>',
                "",
                "swatch " + (brush === i ? "active" : ""),
                "Slip " + (i + 1),
              ),
            )
            .join("") +
          "</div>" +
          '<div class="borders">' +
          ["Plain", "Sprig", "Tide", "Inlay"]
            .map((n, i) =>
              btn(
                "motif:" + i,
                '<svg viewBox="0 0 60 23" width="49" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="' +
                  [
                    "M10 12h40",
                    "M15 20Q24 13 30 2M22 14Q27 6 17 3Q15 8 22 14M25 10Q36 15 40 9Q35 6 25 10M35 21L43 6",
                    "M3 9q7-9 14 0t14 0t14 0t14 0M3 15q7-9 14 0t14 0t14 0t14 0",
                    "M0 11L10 3l10 8-10 8z M20 11L30 3l10 8-10 8z M40 11L50 3l10 8-10 8z",
                  ][i] +
                  '"/></svg>' +
                  n,
                "",
                (p.motif || 0) === i ? "on" : "",
              ),
            )
            .join("") +
          "</div>" +
          slider("brushSize", "Brush size", brushSize, 3, 24, " px") +
          btn("wipe", "Clear brushwork", "RotateCcw")) +
    '</div><div class="recipe">' +
    icon("CircleDashed") +
    (p.fired ? "Fired edition · " + p.fired : "Studio preview") +
    "</div>";
  $("footer").innerHTML =
    '<div class="caption"><h4>Glaze library</h4><em>' +
    finishes[p.glaze][0] +
    "</em></div>" +
    finishes
      .map(([n, c, d], i) =>
        btn(
          "glaze:" + i,
          '<i class="sample" style="--x:' + i * 20 + '%"></i>' + n,
          "",
          "chip " + (i === p.glaze ? "active" : ""),
        ),
      )
      .join("");
  if (!phoneView()) $("#inspector .row").after($("#size"));
  for (let b of all(".form,.tabs .btn,.chip,.swatch"))
    b.setAttribute("aria-pressed", String(b.matches(".selected,.active")));
  refine();
  gestures();
  badge();
}
compact.addEventListener("change", () => {
  if (view && state) render();
});
function measure() {
  let p = state.p;
  $("#size").textContent = "Ø " + 2 * Math.max(...p.r) + " × " + p.h + " mm";
  $("#measure").innerHTML =
    '<span class="cap">Wheel &nbsp;/&nbsp; ' +
    String(state.shelf.length + 1).padStart(2, "0") +
    '</span><span class="cap">' +
    ["Daylight", "Twilight", "Softbox"][tone] +
    "</span>";
}
function hit(e) {
  let r = view.canvas.getBoundingClientRect(),
    ray = new T.Raycaster();
  ray.setFromCamera(
    { x: (2 * (e.clientX - r.left)) / r.width - 1, y: 1 - (2 * (e.clientY - r.top)) / r.height },
    view.camera,
  );
  return ray.intersectObject(ceramic.children[0])[0];
}
function guide(t) {
  let p = state.p,
    r = profile(p, t),
    [x, y] = project(view, V(0, p.h * t, 0)),
    s = view.canvas.clientWidth / (view.camera.right - view.camera.left),
    rx = s * r;
  $("#guide").innerHTML =
    '<i style="width:' +
    2 * rx +
    "px;height:" +
    2 * rx * Math.sin(view.pitch) +
    "px;left:" +
    x +
    "px;top:" +
    y +
    'px"></i><b style="left:' +
    clamp(x + rx + 14, 10, view.canvas.clientWidth - 96) +
    "px;top:" +
    (y - 13) +
    'px">Ø ' +
    Math.round(2 * r) +
    " mm</b>";
}
function gestures() {
  view.orbit();
  let c = view.canvas,
    orbit = c.onpointerdown;
  c.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    if (busy || !editable()) return orbit(e);
    let touch = hit(e);
    if (!touch || mode === "glaze" || document.body.classList.contains("viewing")) return orbit(e);
    let p = state.p,
      base = clone(p),
      center = (touch.point.y / p.h) * 9,
      sign = e.clientX > c.getBoundingClientRect().left + c.clientWidth / 2 ? 1 : -1;
    checkpoint();
    c.setPointerCapture(e.pointerId);
    c.style.cursor = mode === "shape" ? "ew-resize" : "crosshair";
    let last;
    function move(m) {
      if (mode === "shape") {
        let delta = ((m.clientX - e.clientX) * sign * (view.camera.right - view.camera.left)) / c.clientWidth;
        p.r = base.r.map((r, i) =>
          clamp(Math.round(r + delta * Math.exp(-0.37 * (i - center) ** 2)), 17, 140),
        );
        p.fired = 0;
        refine(false, true);
        guide(center / 9);
      } else {
        let t = hit(m);
        if (!t) return;
        let { x, y } = t.uv;
        if (
          p.strokes.length >= Math.min(1500, Math.floor((170000 - JSON.stringify(state.shelf).length) / 38))
        )
          return notify("Brush layer full. Clear to repaint.");
        let count = last && Math.abs(last.x - x) < 0.5 ? Math.ceil(last.distanceTo(t.uv) * 116) : 1;
        for (let i = 1; i <= count; i++) {
          let v = last ? last.clone().lerp(t.uv, i / count) : t.uv;
          p.strokes.push([+v.x.toFixed(4), +v.y.toFixed(4), paints[brush], brushSize]);
          let g = skin.map.image.getContext("2d");
          g.fillStyle = paints[brush];
          for (let o of [-1, 0, 1]) {
            g.beginPath();
            g.ellipse((v.x + o) * 1024, (1 - v.y) * 512, brushSize, 1.24 * brushSize, 0, 0, TAU);
            g.fill();
          }
        }
        last = t.uv;
        p.fired = 0;
        skin.map.needsUpdate = true;
        view.paint();
      }
    }
    if (mode === "brush") move(e);
    else guide(center / 9);
    c.onpointermove = move;
    c.onlostpointercapture = () => {
      $("#guide").replaceChildren();
      c.onpointermove = null;
      c.style.cursor = "grab";
      changed();
    };
  };
}
function range(k, n, end) {
  if (k === "brushSize") {
    brushSize = n;
    return;
  }
  state.p[k] = n;
  state.p.fired = 0;
  if (end) render();
  else refine(!["h", "wall", "flute"].includes(k), true);
}
function update(fn) {
  edit(() => {
    state.p.fired = 0;
    fn(state.p);
  });
}
function shelf() {
  modal(
    "The shelf",
    state.shelf.length
      ? '<div class="pair">' +
          state.shelf
            .map(
              (q, i) =>
                '<div class="stack tile"><img alt="" src="' +
                q.image +
                '"><b>' +
                esc(q.p.name) +
                "</b><small>" +
                finishes[q.p.glaze][0] +
                " · " +
                q.p.h +
                ' mm</small><div class="row">' +
                btn("load:" + i, "Open copy", "Copy", "grow") +
                tool("remove:" + i, "Trash2", "Remove from shelf") +
                "</div></div>",
            )
            .join("") +
          "</div>"
      : "<p>Fire your first piece to keep an edition here. The clay on the wheel stays editable.</p>",
    "wide",
  );
}
function photo(w = 1200, h = 1400) {
  view.paint();
  return drawCanvas(w, h, (c, w, h) => {
    let g = c.createRadialGradient(w * 0.36, h * 0.42, 10, w * 0.43, h * 0.5, w * 0.89);
    g.addColorStop(0, ["#fff8eb", "#856456", "#fff"][tone]);
    g.addColorStop(1, ["#c5b29a", "#35292d", "#e9e7e5"][tone]);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    let r = Math.min(
      w / ((view.canvas.width * 330) / (view.camera.right - view.camera.left)),
      h / view.canvas.height,
    );
    c.drawImage(
      view.canvas,
      (w - view.canvas.width * r) / 2,
      (h - view.canvas.height * r) / 2,
      view.canvas.width * r,
      view.canvas.height * r,
    );
  });
}
async function portrait() {
  const p = state.p;
  await oxide(p.glaze);
  const { renderer, canvas } = view,
    ratio = renderer.getPixelRatio(),
    presenting = view.podium.visible;
  const { zoom, w, h } = view;
  let print;
  try {
    // Frame the entire piece even when the user is examining an enlarged detail.
    view.zoom = 1;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    view.w = Math.max(330, 2 * Math.max(...p.r) + (p.handle ? 112 : 28));
    view.h = Math.max(p.h + 115, 260, view.w);
    const dim = 1400;
    renderer.setPixelRatio(
      Math.min(
        3072 / Math.max(canvas.clientWidth, canvas.clientHeight),
        dim / Math.min(canvas.clientWidth, canvas.clientHeight),
      ),
    );
    view.paint();
    print = drawCanvas(1400, 1760, (ctx, width, height) => {
      let g = ctx.createRadialGradient(580, 510, 50, 640, 640, 1200);
      g.addColorStop(
        0,
        presenting ? ["#726150", "#845b50", "#646d78"][tone] : ["#fff8eb", "#906b5f", "#ffffff"][tone],
      );
      g.addColorStop(1, presenting ? "#171514" : ["#c5b29a", "#35292d", "#e9e7e5"][tone]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      const cw = dim * Math.max(1, aspect),
        ch = dim * Math.max(1, 1 / aspect);
      ctx.drawImage(canvas, (width - cw) / 2, 710 - ch / 2, cw, ch);
      ctx.textAlign = "center";
      ctx.fillStyle = presenting || tone === 1 ? "#edd598" : "#78391c";
      ctx.font = "500 30px Geist";
      ctx.fillText(p.fired ? "EDITION   /   " + p.fired : "FORM   STUDY", width / 2, 1410);
      ctx.fillStyle = presenting || tone === 1 ? "#ffefdc" : "#3c2a21";
      ctx.font = "italic 104px Instrument";
      ctx.fillText(p.name, width / 2, 1546, width - 210);
      ctx.font = "38px Geist";
      ctx.fillText(
        finishes[p.glaze][0] + "   /   Ø " + 2 * Math.max(...p.r) + " × " + p.h + " mm",
        width / 2,
        1644,
      );
    });
  } finally {
    Object.assign(view, { zoom, w, h });
    renderer.setPixelRatio(ratio);
    view.paint();
  }
  return media("Kiln.png", print.toDataURL());
}
async function fire() {
  if (state.shelf.length >= 12 || JSON.stringify(state).length > 177000)
    return notify("Shelf full. Remove one edition first.");
  if (!editable()) return notify("Read only");
  turning = false;
  let a = rot;
  await waiting(async () => {
    await oxide(state.p.glaze);
    await tween(1450, (t) => {
      rot = a + t * TAU;
      ceramic.rotation.y = rot;
      $("#heat").style.opacity = Math.sin(t * PI);
      view.paint();
    });
    edit(() => {
      state.p.fired = ((Math.random() * 99999) | 0) + 1;
      refine();
      state.shelf.unshift({ p: clone(state.p), image: photo(138, 146).toDataURL("image/jpeg", 0.68) });
    });
  });
  shelf();
}
async function movie() {
  closeModal();
  if (!window.MediaRecorder || !view.canvas.captureStream)
    throw Error("Movie capture unavailable. Try PNG instead.");
  turning = false;
  await oxide(state.p.glaze);
  render();
  let start = rot,
    c = photo(720, 840),
    stream = c.captureStream(24),
    recorder = new MediaRecorder(stream),
    chunks = [];
  try {
    await waiting(async () => {
      const recorded = new Promise((ok, no) => {
        recorder.onstop = ok;
        recorder.onerror = no;
      });
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.start();
      let t = performance.now();
      for (let i = 0; i <= 96; i++) {
        rot = start + (i * TAU) / 96;
        ceramic.rotation.y = rot;
        c.getContext("2d").drawImage(photo(720, 840), 0, 0);
        await new Promise((ok) => setTimeout(ok, Math.max(1, t + (1000 * (i + 1)) / 24 - performance.now())));
      }
      recorder.stop();
      await recorded;
      let type = recorder.mimeType.split(";")[0],
        url = await new Promise((resolve) => {
          let r = new FileReader();
          r.onload = () => resolve(r.result);
          r.readAsDataURL(new Blob(chunks, { type }));
        });
      await media("Kiln." + type.split("/")[1], url);
    });
  } finally {
    stream.getTracks().forEach((t) => t.stop());
    rot = start;
    render();
  }
}
async function act(a, [i]) {
  let p = state.p;
  switch (a) {
    case "shape":
      edit(() => (state.p = { ...vessel(+i), glaze: +i }));
      break;
    case "mode":
      mode = i;
      render();
      break;
    case "studyView":
      if (document.body.classList.toggle("viewing")) {
        editZoom = view.zoom;
        view.zoom = 1;
      } else view.zoom = editZoom;
      render();
      view.size();
      return;
    case "motif":
      return update((p) => {
        p.motif = +i;
        p.motifInk = paints[brush];
      });
    case "paint":
      brush = +i;
      if (p.motif) return update((p) => (p.motifInk = paints[brush]));
      render();
      break;
    case "wipe":
      update((p) => (p.strokes = []));
      break;
    case "glaze":
      update((p) => (p.glaze = +i));
      break;
    case "handle":
      update((p) => (p.handle = !p.handle));
      break;
    case "profile":
      modal(
        "Radii · foot to lip",
        '<div class="pair">' +
          p.r
            .map((n, i) =>
              field(
                "r" + i,
                [
                  "Foot",
                  "Heel",
                  "Lower body",
                  "Belly",
                  "Midpoint",
                  "Upper body",
                  "Shoulder",
                  "Neck",
                  "Collar",
                  "Lip",
                ][i] + " · mm",
                n,
              ),
            )
            .reverse()
            .join("") +
          "</div>" +
          btn("adjust", "Apply radii", "Check", "primary"),
      );
      break;
    case "adjust": {
      let r = p.r.map((n, i) => Number(val("r" + i)));
      if (r.some((x) => !(x >= 17 && x <= 140))) throw Error("Use radii between 17 and 140 mm");
      update((p) => (p.r = r.map(Math.round)));
      closeModal();
      break;
    }
    case "smooth":
      update(
        (p) => (p.r = p.r.map((x, j, r) => Math.round((x * 2 + (r[j - 1] || x) + (r[j + 1] || x)) / 4))),
      );
      break;
    case "spin":
      turning = !turning;
      render();
      if (turning) loop();
      break;
    case "home":
      rot = 0;
      wheel.rotation.y = 0;
      turning = false;
      view.pitch = 0.243;
      view.zoom = 1;
      view.yaw = -0.22;
      render();
      break;
    case "light":
      tone = (tone + 1) % 3;
      $(".stage").dataset.tone = tone;
      view.key.color.set([0xfff8ef, 0xffad7c, 0xf1f7ff][tone]);
      view.hemi.intensity = [1, 0.36, 1.6][tone];
      view.key.position.set([-4, 7, -1][tone], [6, 3, 7][tone], 5).normalize().multiplyScalar(860);
      view.paint();
      $("[data-act=light]").innerHTML = icon(["Sun", "Moon", "Lamp"][tone]);
      measure();
      break;
    case "rename":
      modal("Name your piece", field("name", "Title", p.name) + btn("named", "Done", "Check", "primary"));
      break;
    case "named":
      if (!val("name")) throw Error("Enter a title");
      edit(() => (p.name = val("name").slice(0, 22)));
      closeModal();
      break;
    case "fire":
      return fire();
    case "shelf":
      return shelf();
    case "load":
      edit(() => (state.p = clone(state.shelf[i].p)));
      closeModal();
      break;
    case "remove":
      edit(() => state.shelf.splice(+i, 1));
      shelf();
      break;
    case "export":
      modal(
        "Studio exports",
        btn("png", "Studio portrait · PNG", "Download") +
          btn("obj", "Wavefront OBJ · TXT", "Box") +
          btn("movie", "One revolution · Movie", "RotateCw") +
          btn("backup", "Studio archive · JSON", "FileJson") +
          "<small>Rename .obj.txt to .obj in your model viewer. Visual mesh only.</small>",
      );
      break;
    case "png":
      return waiting(portrait);
    case "obj":
      return file("kiln.obj.txt", potteryObj());
    case "movie":
      return movie();
    case "cove":
      return covePanel(
        has("images.recognize")
          ? "<h4>From a reference · Local vision</h4>" +
              btn("vision", "Trace a photo", "Scan") +
              (has("camera.capture") ? btn("vision:camera", "Take a photo", "Focus") : "")
          : "",
        "Give two short design critiques of this silhouette and a specific glaze adjustment. No firing instructions.",
      );
    case "vision":
      return waiting(async () => {
        let image;
        if (i) {
          image = (await host.camera.capture({ count: 1 }))?.photos[0].dataUrl;
          if (!image) return;
          let img = await imageOf(image);
          const scale = Math.min(600 / img.width, 600 / img.height, 1);
          image = drawCanvas(
            Math.max(1, Math.round(img.width * scale)),
            Math.max(1, Math.round(img.height * scale)),
            (c, w, h) => c.drawImage(img, 0, 0, w, h),
          ).toDataURL();
        }
        let r = await host.images.recognize({
          prompt:
            'Estimate vessel radii in mm at 10 equal levels bottom to top assuming height 200 mm. Return JSON only {"r":[10 numbers],"color":"one of Lagoon, Shino, Oat, Indigo, Lichen or Orchid"}.',
          ...(image ? { image } : {}),
        });
        if (!r) return;
        let q = JSON.parse(r.text.match(/\{[^}]+\}/)?.[0] || "{}");
        if (q.r?.length !== 10 || !Array.isArray(q.r) || !q.r.every(Number.isFinite))
          throw Error("Could not read that profile. Try a side view.");
        let copy = vessel();
        copy.r = q.r.map((n) => clamp(Math.round(n), 17, 140));
        copy.h = 200;
        copy.glaze = Math.max(
          0,
          finishes.findIndex((a) => a[0] === q.color),
        );
        copy.name = "Study";
        act.study = copy;
        modal(
          "Review the estimate",
          silhouette(copy) +
            "<p>Height 200 mm · " +
            finishes[copy.glaze][0] +
            "<br>Radii in mm · Estimated from a reference</p>" +
            btn("study", "Use this study", "Check", "primary"),
        );
      });
    case "study":
      edit(() => (state.p = act.study));
      closeModal();
      break;
  }
}
Promise.all([
  imageOf(minerals[6]).then((img) => {
    topography = img;
  }),
  oxide(0),
])
  .catch(() => {})
  .then(start);
