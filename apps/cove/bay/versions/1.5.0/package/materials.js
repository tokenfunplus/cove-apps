"use strict";

// Physical dimensions (cm) of one tile. Smaller patterns stay close to
// textile scale even on a large floor or a broad table.
const bayStock = {
  wood: { label: "Wood", cm: 93, gloss: 41, bump: 0.075 },
  linen: { label: "Linen", cm: 18, gloss: 9, bump: 0.085 },
  leather: { label: "Leather", cm: 24, gloss: 49, bump: 0.133 },
  marble: { label: "Marble", cm: 134, gloss: 78, bump: 0.028 },
  concrete: { label: "Microcement", cm: 82, gloss: 21, bump: 0.107 },
};

// Generate only a requested surface. The inspector and WebGL share these
// periodic albedo, height (red) and roughness (green) maps.
const bayTiles = new Map();
function bayTile(kind) {
  if (bayTiles.has(kind)) return bayTiles.get(kind);
  const n = 384,
    tau = Math.PI * 2;
  let seed = 73839;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function canvas() {
    const el = document.createElement("canvas");
    el.width = el.height = n;
    return el.getContext("2d");
  }
  const diff = canvas(),
    relief = canvas(),
    d = diff.createImageData(n, n),
    r = relief.createImageData(n, n);
  const field = Float32Array.from({ length: 256 * 256 }, () => rand() - 0.5);
  const fade = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  function noise(u, v, w, h = w) {
    const x = (u - Math.floor(u)) * w,
      y = (v - Math.floor(v)) * h;
    const i = Math.floor(x),
      j = Math.floor(y);
    const a = j * 256,
      b = ((j + 1) % h) * 256,
      k = (i + 1) % w;
    const s = fade(x - i);
    return mix(
      mix(field[a + i], field[a + k], s),
      mix(field[b + i], field[b + k], s),
      fade(y - j),
    );
  }
  const { sin, cos, abs, exp } = Math;
  const cells = 39;
  function pebble(u, v) {
    const x = u * cells,
      y = v * cells;
    let near = 4,
      next = 4;
    const a = Math.floor(x),
      b = Math.floor(y);
    for (let j = b - 1; j <= b + 1; j++)
      for (let i = a - 1; i <= a + 1; i++) {
        const k = ((j + cells) % cells) * 256 + ((i + cells) % cells);
        const dx = x - i - 0.5 - 0.86 * field[k],
          dy = y - j - 0.5 - 0.86 * field[k + 128];
        const dist = dx * dx + dy * dy;
        if (dist < near) {
          next = near;
          near = dist;
        } else if (dist < next) next = dist;
      }
    return Math.sqrt(next) - Math.sqrt(near);
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = x / n,
        v = y / n,
        i = 4 * (y * n + x);
      const grain = rand() - 0.5,
        J = noise(u, v, 5),
        K = noise(u, v, 17),
        F = noise(u, v, 71);
      let light = 239,
        height = 135,
        roughness = 225,
        warm = 0;
      if (kind === "wood") {
        const knot =
          1 - cos(tau * (u - 0.32)) + 4.6 * (1 - cos(tau * (v - 0.41)));
        const arc =
          v +
          0.021 * noise(u, v, 3, 4) +
          0.006 * noise(u, v, 8, 19) +
          0.043 * exp(-2.4 * knot);
        const ring = Math.pow(
          0.5 + 0.5 * cos(arc * tau * 32 + sin(arc * tau * 7 + tau * u)),
          6,
        );
        const fibre = noise(u, arc, 21, 231);
        light =
          233 -
          45 * ring +
          44 * fibre +
          21 * noise(u, v, 2, 23) +
          21 * grain -
          90 * exp(-50 * knot);
        height += 41 * fibre + 24 * grain - 36 * ring;
        roughness += 36 * ring + 27 * fibre;
        warm = 8 + 5 * ring;
      } else if (kind === "linen") {
        const warp = ((x >> 2) + (y >> 2)) % 2 === 0;
        const thread = 0.51 + 0.49 * sin(((warp ? x : y) * tau) / 4);
        const slub = warp ? noise(u, v, 96, 7) : noise(u, v, 9, 96);
        light = 200 + 40 * thread + 54 * slub + 37 * grain + 14 * K;
        height += 118 * (thread - 0.5) + 49 * grain + 38 * slub;
        roughness += 34 * thread;
        warm = 3;
      } else if (kind === "leather") {
        const seam = exp(-12 * pebble(u + 0.007 * F, v + 0.006 * K));
        const crease = exp(-21 * abs(noise(u + 0.06 * J, v + 0.048 * K, 6)));
        height += 30 * F - 62 * seam + 31 * grain + 23 * J - 21 * crease;
        light = 238 + 9 * K + 12 * F + 18 * grain - 27 * seam - 13 * crease;
        roughness += 38 * seam - 22 * F + 24 * grain;
        warm = 5;
      } else if (kind === "marble") {
        const bend = J * 0.11 + K * 0.036 + F * 0.012 + grain * 0.0017;
        const main = abs(sin(tau * (u + v + bend + 0.059 * sin(tau * v))));
        const vein = exp(-43 * main) + 0.54 * exp(-4.8 * main);
        const hair = exp(-50 * abs(sin(tau * (u - 2 * v + 2 * bend))));
        light =
          245 +
          12 * J +
          11 * K +
          7 * F +
          7 * grain -
          (42 + 58 * J) * vein -
          (19 + 24 * K) * hair;
        height += 14 * grain - 26 * vein + 12 * K;
        roughness += 21 * vein - 28 * K;
        warm = -3 * vein + 1;
      } else {
        const pores = rand() ** 37;
        const stroke = noise(u + J * 0.1, v + K * 0.012, 4, 42);
        light =
          231 +
          27 * J +
          12 * K +
          15 * F +
          17 * stroke +
          28 * grain -
          63 * pores;
        height += 42 * F + 32 * grain + 24 * stroke - 93 * pores;
        roughness += 35 * stroke + 38 * pores;
        warm = 2;
      }
      d.data[i] = light;
      d.data[i + 1] = light - warm * 0.48;
      d.data[i + 2] = light - warm;
      d.data[i + 3] = 255;
      r.data[i] = height;
      r.data[i + 1] = roughness;
      r.data[i + 3] = 255;
    }
  diff.putImageData(d, 0, 0);
  relief.putImageData(r, 0, 0);
  const tile = { color: diff.canvas, detail: relief.canvas };
  bayTiles.set(kind, tile);
  return tile;
}
const bayUV = {
  floor: [300, 200],
  wood: [102, 42],
  linen: [23, 23],
  kilim: [240, 165],
  enamel: [110, 50],
  shade: [90, 28],
  ceramic: [98, 29],
};
// Stone takes a subtler tint than wood or textiles. Keep the user's
// original pigment untouched when switching back to a previous material.
function baySurfaceTint(material, tone) {
  if (material !== "marble" && material !== "concrete") return tone;
  const amount = material === "marble" ? 0.79 : 0.6;
  const neutral = material === "marble" ? [254, 253, 248] : [193, 192, 188];
  const rgb = neutral.map((v, i) =>
    Math.round(
      v * amount +
        (1 - amount) * parseInt(tone.slice(1 + 2 * i, 3 + 2 * i), 16),
    ),
  );
  return "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
}
function baySurface(T, recipe, tone, surface) {
  const { material, scale, gloss } = recipe;
  const data = bayStock[material],
    tile = bayTile(material);
  const [x, y] = bayUV[surface] || [70, 50];
  const width = data.cm * (scale / 100);
  // Reuse texture sources within a render, with a private UV transform
  // per finish. Renderer teardown can release every clone independently.
  function texture(name) {
    if (!tile[name + "Source"]) {
      const map = new T.CanvasTexture(tile[name]);
      if (name === "color") map.colorSpace = T.SRGBColorSpace;
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.anisotropy = 4;
      tile[name + "Source"] = map;
    }
    const map = tile[name + "Source"].clone();
    map.repeat.set(x / width, y / width);
    return map;
  }
  const relief = texture("detail");
  const options = {
    color: baySurfaceTint(material, tone),
    map: texture("color"),
    bumpMap: relief,
    bumpScale: (data.bump * scale) / 100,
    roughnessMap: relief,
    roughness: 1 - (0.91 * gloss) / 100,
    vertexColors: true,
  };
  if (surface === "shade") {
    Object.assign(options, {
      side: T.DoubleSide,
      emissive: "#ffb96a",
      emissiveIntensity: 0.7,
    });
  }
  if (material === "linen") {
    return new T.MeshPhysicalMaterial({
      ...options,
      sheen: 0.33,
      sheenColor: "#dfd5ca",
      sheenRoughness: 0.82,
    });
  }
  if (material === "leather" || material === "marble") {
    return new T.MeshPhysicalMaterial({
      ...options,
      clearcoat: (0.34 * gloss) / 100,
      clearcoatRoughness: options.roughness * 0.72,
    });
  }
  return new T.MeshStandardMaterial(options);
}

// A light sweeps across the sample under the pointer. Use the same tile as
// the 3D mesh and vary the reflected lobe with the selected gloss.
function baySwatch(canvas, recipe, tint, highlight = 0.66) {
  const g = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  const { material, gloss, scale } = recipe;
  const tile = bayTile(material).color;
  const size = Math.max(0.12, (bayStock[material].cm * scale) / 100 / 56) * w;
  g.fillStyle = baySurfaceTint(material, tint);
  g.fillRect(0, 0, w, h);
  g.save();
  g.globalCompositeOperation = "multiply";
  g.scale(size / tile.width, size / tile.height);
  g.fillStyle = g.createPattern(tile, "repeat");
  g.fillRect(0, 0, (tile.width * w) / size, (tile.height * h) / size);
  g.restore();
  const k = gloss / 100;
  const light = g.createLinearGradient(0, 0, w, h * 0.48);
  const falloff = 0.03 + 0.23 * (1 - k);
  light.addColorStop(0, "rgba(48,19,8,.18)");
  light.addColorStop(highlight - falloff, "rgba(255,250,233,.02)");
  light.addColorStop(
    highlight,
    "rgba(255,255,246," + (0.07 + 0.57 * k * k) + ")",
  );
  light.addColorStop(highlight + 0.48 * falloff, "rgba(255,250,233,.09)");
  light.addColorStop(1, "rgba(47,26,18,.24)");
  g.fillStyle = light;
  g.fillRect(0, 0, w, h);
}
function bayRecipe(material) {
  return { material, gloss: bayStock[material].gloss, scale: 100 };
}
function installBayMaterials() {
  const holder = $("#inspect .materials");
  if (!holder || !writable()) return;
  const item = picked();
  const current = item ? item.finish : room.finish;
  holder.insertAdjacentHTML(
    "beforeend",
    `<button type="button" id="bayMaterials"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="2" width="7" height="19" rx="1.8"/><path d="m10 7 4-3 4 4L9 20m5-7h7v8H7"/><circle cx="6.5" cy="17.5" r=".65"/></svg><span>${tr("Material library")}</span><small>${current ? tr(bayStock[current.material].label) : "3D"}</small>${icon("arrow")}</button>`,
  );
  bind("#bayMaterials", () => bayMaterialDialog(item));
}
function bayMaterialDialog(item) {
  const surfaces = [
    {
      name: tr("Floor"),
      tone: woods[room.floor],
      original: room.finish,
      base: "wood",
    },
  ];
  if (item) {
    const defaults = {
      sofa: "linen",
      chair: "linen",
      rug: "linen",
      bed: "linen",
      lamp: "linen",
      bath: "marble",
      plant: "concrete",
    };
    surfaces.unshift({
      name: item.name,
      tone: item.tone,
      original: item.finish,
      base: defaults[item.type] || "wood",
    });
  }
  let selected = 0;
  const drafts = surfaces.map((o) => (o.original ? { ...o.original } : null));
  const saved = surfaces.map(() => new Map());
  dialog(
    tr("Material library"),
    `<div class="bayFinish">
  <div class="baySurfaces">${surfaces.map((o, i) => `<button type="button" data-surface="${i}" title="${esc(o.name)}">${esc(o.name)}</button>`).join("")}</div>
  <div class="bayCloth">
  <canvas id="baySwatch" width="840" height="234" aria-hidden="true"></canvas>
  <span id="surfaceLabel"></span></div>
  <div id="bayStock">${Object.entries(bayStock)
    .map(
      ([id, data]) =>
        `<button type="button" data-material="${id}"><canvas width="144" height="88" aria-hidden="true"></canvas>${tr(data.label)}</button>`,
    )
    .join("")}</div>
  <label for="bayGloss">${tr("Gloss")}<output id="glossValue" for="bayGloss"></output></label><input type="range" min="0" max="100" id="bayGloss">
  <label for="bayScale">${tr("Texture size")}<output id="scaleValue" for="bayScale"></output></label><input type="range" min="25" max="300" step="1" id="bayScale">
  <div class="bayFinishFoot"><small>${tr("Preview in the 3D walkthrough")}</small><button type="button" id="bayStockReset">${tr("Use original finish")}</button></div>
  </div>`,
    tr("Apply changes"),
    () => {
      update((next, piece) => {
        const records = item ? [piece, next] : [next];
        for (const [i, record] of records.entries()) {
          if (drafts[i]) record.finish = drafts[i];
          else delete record.finish;
        }
      });
    },
  );
  const gloss = $("#bayGloss"),
    scale = $("#bayScale");
  const recipe = () => drafts[selected] || bayRecipe(surfaces[selected].base);
  function render(highlight) {
    const target = surfaces[selected];
    const state = recipe();
    baySwatch($("#baySwatch"), state, target.tone, highlight);
    $("#glossValue").value = state.gloss + "%";
    $("#scaleValue").value = state.scale + "%";
    $("#surfaceLabel").textContent =
      tr(bayStock[state.material].label) +
      (drafts[selected] ? "" : " · " + tr("Sample"));
    $("#bayStockReset").disabled = !drafts[selected];
    for (const b of $$("#bayStock button")) {
      b.setAttribute(
        "aria-pressed",
        String(b.dataset.material === drafts[selected]?.material),
      );
    }
  }
  function refresh() {
    gloss.value = recipe().gloss;
    scale.value = recipe().scale;
    for (const b of $$(".baySurfaces button"))
      b.setAttribute(
        "aria-pressed",
        String(Number(b.dataset.surface) === selected),
      );
    render();
  }
  function showSurface() {
    for (const b of $$("#bayStock button")) {
      baySwatch(
        b.querySelector("canvas"),
        bayRecipe(b.dataset.material),
        surfaces[selected].tone,
      );
    }
    refresh();
  }
  function retain() {
    if (drafts[selected])
      saved[selected].set(drafts[selected].material, drafts[selected]);
  }
  bind(".baySurfaces button", (b) => {
    selected = Number(b.dataset.surface);
    showSurface();
  });
  bind("#bayStock button", (b) => {
    retain();
    const name = b.dataset.material;
    drafts[selected] = saved[selected].get(name) || bayRecipe(name);
    refresh();
  });
  bind("#bayStockReset", () => {
    retain();
    drafts[selected] = null;
    refresh();
  });
  bind(
    "#bayGloss,#bayScale",
    () => {
      drafts[selected] = {
        ...recipe(),
        gloss: Number(gloss.value),
        scale: Number(scale.value),
      };
      render();
    },
    "input",
  );
  const preview = $("#baySwatch");
  preview.onpointermove = (e) =>
    render(0.27 + 0.49 * range(e.offsetX / preview.clientWidth, 0, 1));
  preview.onpointerleave = () => render();
  showSurface();
}
