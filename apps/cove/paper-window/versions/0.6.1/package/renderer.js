// Each cutout has its own contour, pivot and (when raised) separately moving shadow.
globalThis.PaperStage = function createStage(stage) {
  const { heightOf, handwork, initAtlas, world } = PaperMotion;
  const order = initAtlas(PaperScenes);
  const stack = stage.querySelector("#layers");
  const type = {
    ":work": stage.querySelector("#work"),
    ":rest": stage.querySelector("#rest"),
    ":welcome": stage.querySelector("#welcome"),
  };
  let felt, current, requested, preparing;
  const cache = new Map();

  function panel(pieces, asset, scale = 1) {
    const { id, x, y, w, h } = asset;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(w * scale);
    canvas.height = Math.ceil(h * scale);
    Object.assign(canvas.style, {
      left: x / 15.36 + "%",
      top: y / 10.24 + "%",
      width: w / 15.36 + "%",
      height: h / 10.24 + "%",
    });
    pieces[id] = { canvas, asset };
    return canvas;
  }

  function cast(pieces, a, img, depth) {
    const edge = Math.ceil(48 * depth);
    const box = { id: "cast-" + a.id, x: a.x - edge, y: a.y - edge, w: a.w + edge * 2, h: a.h + edge * 2 };
    const canvas = panel(pieces, box, 0.48);
    const q = canvas.getContext("2d");
    q.scale(canvas.width / box.w, canvas.height / box.h);
    q.shadowOffsetX = canvas.width * 2;
    q.shadowColor = "rgba(22,10,32," + (depth < 0.6 ? 0.29 : 0.48) + ")";
    q.shadowBlur = 17 * depth;
    q.drawImage(img, edge - 2 * box.w, edge, a.w, a.h);
    q.shadowColor = "rgba(12,6,24," + (depth < 0.6 ? 0.35 : 0.55) + ")";
    q.shadowBlur = 8 * depth;
    q.drawImage(img, edge - 2 * box.w, edge, a.w, a.h);
  }

  async function decode(markup) {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup);
    await img.decode();
    return img;
  }

  // Print the visible patch order into the red channel. Opaque marks hide
  // seams underneath them. Adjacent shapes cut from the same color share a lip.
  function stencil(markup) {
    const start = markup.lastIndexOf("</defs>") + "</defs>".length;
    const body = markup.slice(start);
    const shapes = /<(?:rect|ellipse|circle|path|polygon|use)\b[^>]*>/g;
    const step = 232 / (body.match(shapes)?.length || 1);
    let previous,
      layer = 0;
    return (
      markup.slice(0, start) +
      body
        .replace(shapes, (tag) => {
          const fill = tag.match(/\bfill="([^"]+)"/)?.[1];
          if (/^url\(#(glhot|gllight|glice|bk-warm)\)$/.test(fill)) return "";
          const ribbon = fill === "none" && Number(tag.match(/stroke-width="([^"]+)"/)?.[1]) >= 8;
          if (fill === "none" && !ribbon) return tag;
          if (!fill || ribbon || fill !== previous) layer++;
          previous = fill;
          const dye = "rgb(" + Math.round(20 + step * layer) + ",0,0)";
          const mark = (ribbon ? "stroke:" : "fill:") + dye + ";color:" + dye;
          return tag.replace(/^<\w+/, '$& style="' + mark + '"');
        })
        .replace("</svg>", "<style>*{filter:none;stroke:none;opacity:1}</style></svg>")
    );
  }

  function release(pieces) {
    for (const piece of Object.values(pieces)) piece.canvas.width = 1;
  }

  async function prepare(id) {
    const pieces = {};
    const assets = PaperSheets[id];
    if (!felt) felt = handwork();
    let stamp = performance.now();
    for (const [index, { markup, ...asset }] of assets.entries()) {
      if (id !== requested) {
        release(pieces);
        return;
      }
      const { id: key, w, h } = asset;
      const d = heightOf(key);
      const [img, pattern] = await Promise.all([
        decode(markup),
        ((d && !key.includes("shutter")) || key === "stage-sky") && decode(stencil(markup)),
      ]);
      const ctx = panel(pieces, asset).getContext("2d", { willReadFrequently: true });
      let layers;
      if (pattern) {
        ctx.drawImage(pattern, 0, 0, w, h);
        layers = ctx.getImageData(0, 0, w, h).data;
        ctx.clearRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      const buf = ctx.getImageData(0, 0, w, h);
      buf.data.set(felt(buf.data, w, h, key, index + id * 23, layers));
      ctx.putImageData(buf, 0, 0);
      if (d) {
        // The narrow pressure shadow stays next to the cut edge. The wider
        // shadow follows the lift of the sheet independently during a turn.
        cast(pieces, asset, ctx.canvas, d);
        ctx.globalCompositeOperation = "destination-over";
        ctx.shadowColor = "rgba(9, 3, 18, 0.73)";
        ctx.shadowBlur = 10 * d;
        ctx.shadowOffsetX = w * 2;
        ctx.drawImage(ctx.canvas, -2 * w, 0);
      }
      if (performance.now() - stamp > 16) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        stamp = performance.now();
      }
    }
    cache.set(id, pieces);
  }

  async function mount(id) {
    requested = id;
    stage.setAttribute("aria-busy", "true");
    // Keep the current scene mounted while the next one is being cut.
    if (preparing) await preparing;
    if (id !== requested) return;
    if (!cache.has(id)) {
      for (const [key, pieces] of cache) {
        if (key !== current) {
          release(pieces);
          cache.delete(key);
        }
      }
      preparing = prepare(id);
      try {
        await preparing;
      } finally {
        preparing = null;
      }
    }
    if (id !== requested) return;
    const layers = cache.get(id);
    const pile = document.createDocumentFragment();
    for (const key of order[id]) pile.append(type[key] || layers[key].canvas);
    stack.replaceChildren(pile);
    current = id;
    stage.dataset.sceneId = id;
    stage.setAttribute("aria-busy", "false");
  }

  function transform(piece, pose) {
    const { canvas, asset } = piece;
    const [x, y, a, ox, oy, opacity, scale, wide] = pose;
    const code = pose.join(",");
    if (piece.code === code) return;
    piece.code = code;
    if (a || scale) {
      canvas.style.transformOrigin =
        ((ox - asset.x) / asset.w) * 100 + "% " + ((oy - asset.y) / asset.h) * 100 + "%";
    }
    canvas.style.transform =
      "translate3d(" +
      ((x / asset.w) * 100).toFixed(3) +
      "%," +
      ((y / asset.h) * 100).toFixed(3) +
      "%,0)" +
      (a ? " rotate(" + a.toFixed(3) + "deg)" : "") +
      (scale ? " scale(" + (wide || 1).toFixed(4) + "," + scale.toFixed(4) + ")" : "");
    canvas.style.opacity = opacity;
  }
  function place(el, pose) {
    el.style.transform =
      "translate3d(" + (pose[0] / 15.36).toFixed(3) + "cqw," + (pose[1] / 15.36).toFixed(3) + "cqw,0)";
    el.style.opacity = pose[5];
  }
  // Ease the individual felt pieces out of the still frame. The live
  // choreography can be many seconds ahead when the user looks back.
  let still, wake;
  function draw(t, hold = false, reduced = false) {
    if (current === undefined) return;
    const poses = world(t, current);
    const pieces = cache.get(current);
    if (reduced) still = undefined;
    else if (hold) {
      still = { scene: current, poses };
      wake = undefined;
    } else if (still) {
      const now = performance.now();
      wake ??= now;
      const progress = Math.min(1, (now - wake) / 620);
      if (progress === 1 || t < 4 || still.scene !== current) still = undefined;
      else {
        const weight = progress * progress * (3 - 2 * progress);
        for (const key of order[current]) {
          const from = still.poses[key], to = poses[key];
          if (!pieces[key] || !from || !to) continue;
          poses[key] = to.map((value, i) => value + ((from[i] ?? value) - value) * (1 - weight));
        }
      }
    }
    for (const key of order[current]) if (pieces[key] && poses[key]) transform(pieces[key], poses[key]);
    place(type[":work"], poses.workText);
    place(type[":rest"], poses.center);
    place(type[":welcome"], poses.welcome);
    place(stage.querySelector("#brand"), poses.brand);
    place(stage.querySelector("#edge"), poses.small);
    place(stage.querySelector("#pause"), poses.pause);
    place(stage.querySelector("#break"), poses.take);
  }
  return { mount, draw };
};
