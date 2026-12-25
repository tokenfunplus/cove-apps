"use strict";
// Each home is a fresh editor layout. Shelf sizes apply unless a piece
// has its own width and depth. All openings between partitions are gaps.
function sampleHomes() {
  function home(
    title,
    caption,
    size,
    opening,
    finish,
    walls,
    pieces,
    viewpoint,
  ) {
    const [w, d] = size,
      [offset, win, span] = opening,
      [wall, floor] = finish;
    const layout = verify({
      title: tr(title),
      w,
      d,
      door: 90,
      offset,
      win,
      window: span,
      wall,
      floor,
      partitions: walls.map(([x, y, w, d]) => ({ x, y, w, d })),
      items: pieces.map(([type, x, y, r = 0, width, depth, tone], index) => {
        const item = make(type, index + 1, x, y, r);
        if (width) item.w = width;
        if (depth) item.d = depth;
        if (tone) item.tone = tone;
        return item;
      }),
    });
    return { layout, caption, viewpoint };
  }
  return [
    home(
      "Studio",
      "A bookcase screens the bed from the sitting area.",
      [500, 640],
      [170, 35, 226],
      [0, 0],
      [
        [296, 374, 204, 10],
        [296, 384, 10, 66],
        [296, 544, 10, 96],
      ],
      [
        ["rug", 23, 58, 0, 238, 185],
        ["lamp", 10, 14],
        ["sofa", 51, 15],
        ["table", 96, 151],
        ["shelf", 272, 10, 1, 152, 32],
        ["bed", 350, 9, 0, 135, 200, "#ae8574"],
        ["plant", 441, 234],
        ["kitchen", 4, 393, 3],
        ["dining", 133, 313, 0, 112, 125],
        ["vanity", 331, 387],
        ["bath", 324, 560, 2],
      ],
      [269, 372, 158, 40],
    ),
    home(
      "One bedroom",
      "A separate bedroom and an open kitchen with space for four.",
      [750, 640],
      [306, 48, 254],
      [1, 0],
      [
        [420, 0, 10, 232],
        [420, 326, 10, 125],
        [420, 545, 10, 95],
        [430, 362, 320, 10],
      ],
      [
        ["rug", 58, 66, 0, 277, 204, "#d5aa87"],
        ["sofa", 87, 15, 0, 226, 94, "#829392"],
        ["lamp", 38, 25],
        ["plant", 327, 18],
        ["table", 137, 164],
        ["chair", 13, 220, 3],
        ["shelf", 377, 56, 1],
        ["dining", 129, 349],
        ["kitchen", 8, 576, 2, 268, 60],
        ["bed", 487, 9],
        ["lamp", 447, 11],
        ["desk", 681, 147, 1],
        ["plant", 454, 308],
        ["bath", 670, 432, 1],
        ["vanity", 459, 376],
        ["shelf", 481, 602, 2],
      ],
      [362, 416, 143, 95],
    ),
    home(
      "One + study",
      "Two quiet rooms at the far end of a long, narrow home.",
      [600, 900],
      [225, 339, 264],
      [2, 2],
      [
        [352, 0, 10, 302],
        [0, 302, 249, 10],
        [345, 302, 43, 10],
        [482, 302, 118, 10],
        [367, 629, 233, 10],
        [367, 639, 10, 66],
        [367, 799, 10, 101],
      ],
      [
        ["bed", 65, 6, 0, 165, 200, "#72928b"],
        ["lamp", 251, 18],
        ["plant", 18, 254],
        ["shelf", 314, 36, 1],
        ["desk", 403, 8, 0, 155, 68],
        ["shelf", 558, 104, 1],
        ["chair", 391, 146, 0, 70, 70, "#b77954"],
        ["plant", 497, 219],
        ["rug", 66, 376, 0, 271, 175],
        ["lamp", 8, 337],
        ["sofa", 50, 323, 0, 191, 88, "#758199"],
        ["table", 92, 458],
        ["plant", 506, 332],
        ["shelf", 555, 438, 1, 156],
        ["chair", 354, 497, 1],
        ["kitchen", 4, 652, 3],
        ["dining", 149, 619, 0, 148, 157],
        ["bath", 407, 820, 2],
        ["vanity", 409, 644],
      ],
      [365, 605, 152, 371],
    ),
    home(
      "Two bedrooms",
      "Two bedrooms share a wide living and dining space.",
      [900, 800],
      [337, 350, 266],
      [0, 0],
      [
        [447, 0, 10, 314],
        [0, 314, 311, 10],
        [407, 314, 106, 10],
        [609, 314, 291, 10],
        [643, 515, 257, 10],
        [643, 525, 10, 78],
        [643, 699, 10, 101],
      ],
      [
        ["bed", 109, 10, 0, 172, 200, "#819a98"],
        ["lamp", 62, 18],
        ["shelf", 404, 37, 1],
        ["plant", 17, 246],
        ["desk", 116, 260, 2, 130, 51],
        ["bed", 666, 8, 0, 138, 197, "#a7826d"],
        ["lamp", 818, 25],
        ["desk", 477, 8],
        ["shelf", 855, 178, 1],
        ["plant", 622, 257],
        ["rug", 40, 392, 0, 273, 177],
        ["sofa", 78, 338, 0, 222, 92, "#6b9289"],
        ["lamp", 24, 343],
        ["table", 123, 478],
        ["chair", 329, 462, 1],
        ["plant", 23, 552],
        ["kitchen", 14, 736, 2, 282, 60],
        ["dining", 447, 518],
        ["shelf", 858, 357, 1],
        ["plant", 804, 440],
        ["vanity", 694, 530],
        ["bath", 703, 719, 2],
      ],
      [353, 698, 153, 389],
    ),
    home(
      "Three bedrooms",
      "Three sleeping spaces, two bathrooms and a shared family table.",
      [1100, 900],
      [401, 382, 293],
      [1, 1],
      [
        [394, 0, 10, 341],
        [737, 0, 10, 341],
        [0, 341, 290, 10],
        [386, 341, 51, 10],
        [533, 341, 233, 10],
        [862, 341, 238, 10],
        [678, 616, 10, 284],
        [688, 616, 42, 10],
        [826, 616, 106, 10],
        [1028, 616, 72, 10],
        [889, 626, 10, 274],
      ],
      [
        ["bed", 89, 12, 0, 185, 205, "#819692"],
        ["lamp", 45, 18],
        ["lamp", 284, 18],
        ["desk", 325, 30, 1],
        ["plant", 24, 267],
        ["shelf", 86, 301, 2, 138, 32],
        ["bed", 542, 8, 0, 138, 195],
        ["desk", 413, 50, 3],
        ["shelf", 692, 170, 1],
        ["bed", 884, 8, 0, 132, 195, "#b3816d"],
        ["lamp", 1033, 19],
        ["desk", 757, 9, 0, 109],
        ["chair", 760, 145],
        ["plant", 1031, 270],
        ["rug", 59, 421, 0, 310, 209, "#caa882"],
        ["sofa", 64, 363, 0, 218, 93, "#e0c9a9"],
        ["lamp", 17, 370],
        ["plant", 560, 371],
        ["table", 116, 511, 0, 129, 64],
        ["chair", 378, 524, 1, 80, 80, "#597b7a"],
        ["shelf", 56, 859, 2, 214, 35],
        ["kitchen", 1036, 360, 1, 232, 60],
        ["dining", 494, 560, 0, 163, 203],
        ["plant", 704, 530],
        ["bath", 708, 818, 2],
        ["vanity", 702, 641, 3],
        ["bath", 923, 818, 2],
        ["vanity", 1038, 645, 1],
      ],
      [387, 748, 165, 419],
    ),
    {
      layout: example(),
      caption: "A small sitting room with a reading chair by the window.",
    },
  ];
}

// A saved sample opens on the living area, even after a title change.
// For a custom plan, an edited wall or an obstructed view, use the entry.
function sampleViewpoint(layout, route) {
  if (layout.trace || !layout.partitions?.length) return;
  const match = sampleHomes().find(
    ({ layout: s }) =>
      s.w === layout.w &&
      s.d === layout.d &&
      s.offset === layout.offset &&
      JSON.stringify(s.partitions) === JSON.stringify(layout.partitions),
  );
  if (match?.viewpoint && route.clear(...match.viewpoint))
    return match.viewpoint;
}

function footprintTile({
  w,
  d,
  items,
  partitions = [],
  win,
  window: span,
  offset,
  door,
}) {
  const pen = Math.max(w, d) * 0.034;
  const rect = (o, fill, extra = "") =>
    `<rect x="${o.x}" y="${o.y}" width="${footprint(o).w}" height="${footprint(o).d}" fill="${fill}" ${extra}/>`;
  return `<svg aria-hidden="true" viewBox="${-pen} ${-pen} ${w + 2 * pen} ${d + 2 * pen}">
    <rect width="${w}" height="${d}" fill="#fffcf3"/>
    ${items.map((o) => rect(o, o.tone, `rx="${pen * 0.37}"`)).join("")}
    ${partitions.map((o) => rect(o, "#3c5454", `stroke="#3c5454" stroke-width="${pen * 0.36}"`)).join("")}
    <path d="M${offset} ${d}H0V0H${w}V${d}H${offset + door}" stroke="#3c5454" stroke-width="${pen}" fill="none"/>
    <path d="M0 ${win}v${span}" stroke="#93c3c8" stroke-width="${pen * 1.1}"/></svg>`;
}

function showSamples(index = 3, model = false, furnished = true) {
  if ($("dialog[open]")) return;
  const homes = sampleHomes();

  const modal = document.createElement("dialog");
  modal.id = "samplesPanel";
  modal.setAttribute("aria-labelledby", "samplesHeading");
  const at = (id) => modal.querySelector("#" + id);
  const area = ({ w, d }) => Number(((w * d) / 1e4).toFixed(1)) + " m²";
  modal.innerHTML = `<div class="samplesCap">${brand}<h2 id="samplesHeading">${tr("Sample layouts")}</h2><div id="samplesLanguage" class="push">${languageMenu()}</div>
    <button id="samplesClose" aria-label="${tr("Close samples")}">${icon("close")}</button></div>
    <div class="sampleGrid">
     <div id="samplesList" role="group" aria-label="${tr("Choose a layout")}">
      ${homes
        .map(
          (
            { layout },
            i,
          ) => `<button data-home="${i}"><span class="sampleTile">${footprintTile(layout)}</span>
        <span>${esc(layout.title)}<small>${area(layout)}</small></span></button>`,
        )
        .join("")}
     </div>
     <div class="sampleBody">
       <div class="sampleInfo">
         <div aria-live="polite" aria-atomic="true"><h3 id="sampleTitle"></h3><small id="sampleSize"></small></div>
         <div class="sampleSwitch" role="group" aria-label="${tr("View")}">
           <button id="samplePlan">${icon("plan")}${tr("Plan")}</button><button id="sampleModel">${icon("cube")}${tr("Model")}</button>
         </div>
       </div>
       <div id="sampleDrawing"></div>
       <p id="sampleDescription"></p>
     </div>
    </div>
    <div class="samplesFoot">
      <label><input id="sampleFurnished" type="checkbox" checked> ${tr("Include furniture")}</label>
      <div><button id="sampleWalk" class="outline">${icon("walk")}${tr("Walk in")}</button>
      <button id="sampleApply" class="primary edit" title="${tr("Replace the draft. Undo to restore it.")}">${tr("Use layout")} ${icon("back")}</button></div>
    </div>`;
  document.body.append(modal);
  const options = Array.from(modal.querySelectorAll("[data-home]"));
  function current() {
    const { layout } = homes[index];
    return at("sampleFurnished").checked ? layout : { ...layout, items: [] };
  }
  function render() {
    const layout = current();
    at("sampleTitle").textContent = layout.title;
    at("sampleSize").textContent =
      `${area(layout)}    ·    ${layout.w / 100} × ${layout.d / 100} m`;
    at("sampleDescription").textContent = tr(
      layout.items.length
        ? homes[index].caption
        : "Start with the walls, window and entrance. Add your own furniture in the editor.",
    );
    at("sampleDrawing").innerHTML = scene(layout, model, null, false, {
      labels: false,
    });
    at("sampleDrawing").classList.toggle("isModel", model);
    options.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    at("samplePlan").setAttribute("aria-pressed", !model);
    at("sampleModel").setAttribute("aria-pressed", model);
  }
  options.forEach(
    (b, i) =>
      (b.onclick = () => {
        index = i;
        render();
      }),
  );
  at("samplesList").onkeydown = (e) => {
    const delta = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[
      e.key
    ];
    if (!delta) return;
    e.preventDefault();
    const target =
      options[
        (Number(e.target.dataset.home) + delta + options.length) %
          options.length
      ];
    target.focus();
    target.click();
  };
  at("sampleFurnished").onchange = render;
  at("samplePlan").onclick = () => {
    model = false;
    render();
  };
  at("sampleModel").onclick = () => {
    model = true;
    render();
  };
  at("sampleWalk").onclick = () => walkIn(current(), true);
  at("sampleApply").onclick = guard(() => {
    requireEditable();
    const layout = current();
    modal.close();
    usePlan(layout);
    say(tr("Sample applied. Undo restores the previous draft."));
  });
  at("samplesClose").onclick = () => modal.close();
  modal.onclose = () => modal.remove();
  at("sampleFurnished").checked = furnished;
  bindLanguage(modal, () => {
    const keep = at("sampleFurnished").checked;
    modal.close();
    modal.remove();
    repaintLanguage();
    showSamples(index, model, keep);
    $("#samplesLanguage select")?.focus({ preventScroll: true });
  });
  render();
  modal.showModal();
  options[index].focus({ preventScroll: true });
}
