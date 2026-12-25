"use strict";
const formats = {
  wide: [1280, 720],
  tall: [720, 1280],
  square: [960, 960],
  classic: [960, 720],
};
function outputSize(p) {
  return formats[p.format] || formats.wide;
}
const cropPlate = board();
function drawFrame(c, f, img, p = reel()) {
  const g = c.getContext("2d"),
    [w, h] = outputSize(p),
    r = w / h,
    windowW = Math.min(c.width, c.height * r),
    windowH = windowW / r;
  if (!f) {
    g.fillStyle = "#191b1b";
    g.fillRect(0, 0, c.width, c.height);
    return;
  }
  if (r === 16 / 9 && Math.abs(c.width / c.height - r) < 0.02)
    drawExposure(c, f, img);
  else {
    g.fillStyle = "#191b1b";
    g.fillRect(0, 0, c.width, c.height);
    if (img && !f.actor && !f.puppet) {
      const scale =
        Math.max(windowW / img.width, windowH / img.height) * (f.s || 1);
      g.save();
      g.translate(c.width / 2, c.height / 2);
      g.beginPath();
      g.rect(-windowW / 2, -windowH / 2, windowW, windowH);
      g.clip();
      g.translate(
        (((f.x ?? 640) - 640) * windowW) / 1280,
        (((f.y ?? 360) - 360) * windowH) / 720,
      );
      g.rotate(((f.r || 0) * Math.PI) / 180);
      g.drawImage(
        img,
        (-img.width * scale) / 2,
        (-img.height * scale) / 2,
        img.width * scale,
        img.height * scale,
      );
      g.restore();
    } else {
      drawExposure(cropPlate, f, img);
      const srcW = 720 * r,
        center = f.actor ? f.x * 0.8 + f.propX * 0.2 : (f.x ?? 640);
      g.drawImage(
        cropPlate,
        clamp(center - srcW / 2, 0, 1280 - srcW),
        0,
        srcW,
        720,
        (c.width - windowW) / 2,
        (c.height - windowH) / 2,
        windowW,
        windowH,
      );
    }
  }
  if (!f.title) return;
  g.save();
  g.translate((c.width - windowW) / 2, (c.height - windowH) / 2);
  g.scale(windowW / w, windowH / h);
  g.font =
    "bold " +
    Math.round(Math.min(w, h) * 0.072) +
    "px " +
    ({ Serif: "Georgia,serif", Mono: "monospace", Sans: "system-ui" }[f.font] ||
      "system-ui");
  g.textAlign = "center";
  g.textBaseline = "middle";
  const boxW = Math.min(w * 0.89, g.measureText(f.title).width) + 40;
  const x = clamp((w * (f.tx ?? 50)) / 100, boxW / 2 + 5, w - boxW / 2 - 5),
    y = clamp((h * (f.ty ?? (f.top ? 13 : 87))) / 100, 50, h - 50);
  if (!f.outline) {
    g.fillStyle = f.light ? "#fff2cf" : "#111a1bdb";
    g.beginPath();
    g.roundRect(x - boxW / 2, y - 40, boxW, 80, 16);
    g.fill();
  } else {
    g.strokeStyle = f.light ? "white" : "#1f211d";
    g.lineJoin = "round";
    g.lineWidth = 8;
    g.strokeText(f.title, x, y, w * 0.89);
  }
  g.fillStyle = f.light ? "#161818" : "white";
  g.fillText(f.title, x, y, w * 0.89);
  g.restore();
}
function mixTransition(c, p, i, prior) {
  for (let j = i; j >= Math.max(1, i - 2); j--) {
    const style = p.frames[j].transition;
    if (!style) continue;
    const f = p.frames[j - 1],
      data = prior || assets.get(keyOf(f)) || preparedFelt(f.actor);
    if (!data && !f.puppet) return;
    const prev = board(c.width, c.height);
    drawFrame(prev, f, data, p);
    const g = c.getContext("2d"),
      t = (i - j + 1) / 4;
    g.save();
    if (style === "wipe")
      g.drawImage(
        prev,
        t * c.width,
        0,
        c.width * (1 - t),
        c.height,
        t * c.width,
        0,
        c.width * (1 - t),
        c.height,
      );
    else {
      g.globalAlpha = 1 - t;
      g.drawImage(prev, 0, 0);
    }
    g.restore();
    return;
  }
}
async function paintFrame(c, p, i) {
  const f = p.frames[i];
  drawFrame(c, f, await loadFrame(f), p);
  for (let j = i; j >= Math.max(1, i - 2); j--)
    if (p.frames[j].transition) {
      mixTransition(c, p, i, await loadFrame(p.frames[j - 1]));
      return;
    }
}
function framing() {
  let format = reel().format || "wide",
    mix = current()?.transition || "";
  const views = ["16:9", "9:16", "1:1", "4:3"],
    effects = ["", "fade", "wipe"];
  async function show() {
    const key = modal(
      "Framing & cuts",
      `<div class="stage"><canvas id="framing"></canvas></div><div class="formatKeys">${Object.keys(
        formats,
      )
        .map((key, i) =>
          btn("ratio:" + i, "", views[i], key === format ? "hot" : "press"),
        )
        .join("")}</div>` +
        label("Transition into this frame") +
        `<div class="formatKeys">${["Cut", "Dissolve", "Wipe"].map((name, i) => btn("effect:" + i, "", name, mix === effects[i] ? "hot" : "press", "", !at)).join("")}</div><p>Format applies to the reel. Transitions blend from the previous frame over three positions.</p>` +
        foot("Apply"),
      {
        ratio: (i) => {
          format = Object.keys(formats)[i];
          return show();
        },
        effect: (i) => {
          mix = effects[i];
          return show();
        },
        ok: async () => {
          if (
            await transaction((p) => {
              p.format = format;
              if (at && mix) p.frames[at].transition = mix;
              else if (p.frames[at]) delete p.frames[at].transition;
            })
          )
            closeSheet();
        },
      },
    );
    const c = $("#framing"),
      p = clone(reel());
    p.format = format;
    [c.width, c.height] = outputSize(p);
    c.style.aspectRatio = c.width + "/" + c.height;
    if (current()) {
      p.frames[at].transition = mix;
      await paintFrame(c, p, at);
    }
  }
  return show();
}
async function titleDesk() {
  const f = current();
  if (!f) return;
  let style = {
    font: f.font || "Sans",
    tx: f.tx ?? 50,
    ty: f.ty ?? (f.top ? 13 : 87),
    light: !!f.light,
    outline: !!f.outline,
    typewriter: !!f.typewriter,
  };
  const t = modal(
    "Caption",
    `<div class="stage"><canvas id="letter"></canvas></div>` +
      field("text", f.title || "", "Write a title", 90) +
      `<div class="formatKeys" id="styles"></div><p>Drag the title anywhere. Select multiple frames to reveal a letter at a time.</p>` +
      foot("Apply", "Check", btn("clear", "Trash2", "Clear", "flat")),
    {
      face: (i) => {
        style.font = ["Sans", "Serif", "Mono"][i];
        refresh();
      },
      ink: () => {
        style.light = !style.light;
        refresh();
      },
      line: () => {
        style.outline = !style.outline;
        refresh();
      },
      type: () => {
        style.typewriter = !style.typewriter;
        refresh();
      },
      ok: () => commit(false),
      clear: () => commit(true),
    },
  );
  const c = $("#letter");
  [c.width, c.height] = outputSize(reel());
  c.style.aspectRatio = c.width + "/" + c.height;
  let img;
  function refresh() {
    $("#styles").innerHTML =
      ["Sans", "Serif", "Mono"]
        .map((s, i) =>
          btn("face:" + i, "", s, style.font === s ? "hot" : "press"),
        )
        .join("") +
      btn("ink", "Palette", style.light ? "Ivory" : "Ink", "press") +
      btn("line", "", "Outline", style.outline ? "hot" : "press") +
      btn(
        "type",
        "Type",
        "Reveal",
        style.typewriter ? "hot" : "press",
        "Typewriter",
        size() < 2,
      );
    drawFrame(c, { ...f, ...style, title: one("text", 90) || "Aa" }, img);
  }
  async function commit(clear) {
    const full = clear ? "" : one("text", 90),
      chars = Array.from(full);
    if (
      await transaction((p) =>
        selected(p).forEach((frame, i) =>
          Object.assign(frame, style, {
            title: style.typewriter
              ? chars
                  .slice(0, Math.ceil((chars.length * (i + 1)) / size()))
                  .join("")
              : full,
          }),
        ),
      )
    )
      closeSheet();
  }
  $("#text").oninput = refresh;
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    c.onpointermove(e);
  };
  c.onpointermove = (e) => {
    if (!c.hasPointerCapture(e.pointerId)) return;
    const r = c.getBoundingClientRect();
    style.tx = clamp(
      Math.round((100 * (e.clientX - r.left)) / r.width),
      0,
      100,
    );
    style.ty = clamp(
      Math.round((100 * (e.clientY - r.top)) / r.height),
      0,
      100,
    );
    refresh();
  };
  img = await loadFrame(f);
  if (t === session) {
    refresh();
    focusField("text");
  }
}
function cellWidth(h) {
  return Math.round(108 * zoom * (1 + Math.log2(Math.max(1, h)) * 0.61));
}
let mechanical;
document.addEventListener("pointerdown", (e) => {
  const grip = e.target.closest(".trim,.jog");
  if (!grip || busy || locking || pointer || !current() || e.button !== 0)
    return;
  stop();
  e.preventDefault();
  grip.setPointerCapture(e.pointerId);
  const index = grip.dataset.edge === undefined ? null : +grip.dataset.edge;
  const original = index === null ? at : reel().frames[index].h || 1;
  mechanical = {
    grip,
    index,
    original,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    n: original,
  };
});
document.addEventListener("pointermove", (e) => {
  const d = mechanical;
  if (!d || d.id !== e.pointerId) return;
  const dx = e.clientX - d.x,
    dy = e.clientY - d.y;
  if (d.index === null) {
    d.n = clamp(
      d.original + Math.round((dx - dy) / 10),
      0,
      reel().frames.length - 1,
    );
    if (at !== d.n) choose(d.n);
    return;
  }
  d.n = clamp(d.original + Math.round(dx / 15), 1, 96);
  d.grip.parentElement.style.width = cellWidth(d.n) + "px";
  d.grip.dataset.count = d.n + "×";
});
function dropGrip(e) {
  const d = mechanical;
  if (!d || d.id !== e.pointerId) return;
  mechanical = null;
  if (d.index === null) return;
  delete d.grip.dataset.count;
  if (e.type === "pointercancel" || d.original === d.n) {
    d.grip.parentElement.style.width = cellWidth(d.original) + "px";
    return;
  }
  run(() =>
    transaction(
      (p) => {
        p.frames[d.index].h = d.n;
      },
      { index: d.index },
    ),
  );
}
document.addEventListener("pointerup", dropGrip);
document.addEventListener("pointercancel", dropGrip);
async function startScreening() {
  if (!current()) return;
  const el = document.createElement("div");
  el.className = "leader";
  $("#glass").append(el);
  try {
    for (const n of [3, 2, 1]) {
      if (!focused || playing) return;
      el.textContent = n;
      await sleep(430);
    }
    if (focused && !playing) {
      at = 0;
      mark = null;
      await play();
    }
  } finally {
    el.remove();
  }
}
function shutterClick() {
  $("#glass").animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 210 });
  if (!window.AudioContext) return;
  try {
    const ctx = foleyEngine();
    Promise.resolve(ctx)
      .then((ac) => {
        const s = ac.createBufferSource(),
          b = ac.createBuffer(
            1,
            Math.round(ac.sampleRate * 0.065),
            ac.sampleRate,
          );
        const d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++)
          d[i] = (0.5 - Math.random()) * 0.17 * Math.exp((-i / d.length) * 5);
        s.buffer = b;
        s.connect(ac.destination);
        s.start();
      })
      .catch(() => {});
  } catch {}
}
