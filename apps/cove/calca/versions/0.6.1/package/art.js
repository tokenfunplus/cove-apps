// Small deterministic landscape printed on the sheet. No remote assets.
function landscape() {
  let seed = 716;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let s =
    '<svg class="mountains" aria-hidden="true" viewBox="0 0 620 155" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="fog"><stop stop-color="white" stop-opacity="0"/><stop offset=".45" stop-color="white"/></linearGradient><mask id="edge"><rect width="620" height="155" fill="url(#fog)"/></mask></defs><g mask="url(#edge)" fill="currentColor">';
  s += '<circle opacity=".14" cx="423" cy="56" r="37"/>';
  for (let i = 0; i < 48; i++) {
    const x = 80 + rnd() * 550,
      y = 20 + rnd() * 90;
    s +=
      '<path stroke="currentColor" opacity=".12" stroke-width=".8" d="M' +
      x +
      " " +
      y +
      "h" +
      (5 + rnd() * 50) +
      '"/>';
  }
  function line(x, y, u, v, depth = 0) {
    if (depth >= 5) return [[x, y]];
    const mx = (x + u) / 2,
      my = (y + v) / 2 + (rnd() - 0.5) * (u - x) * 0.26;
    return [...line(x, y, mx, my, depth + 1), ...line(mx, my, u, v, depth + 1)];
  }
  function range(points, strength, pines = false) {
    const pts = points
      .slice(1)
      .flatMap(([u, v], i) => line(...points[i], u, v));
    const path = pts
      .map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1))
      .join("L");
    s +=
      '<path fill="var(--paper)" d="M' +
      path +
      'V160H0Z"/><path opacity="' +
      strength +
      '" d="M' +
      path +
      'V160H0Z"/>';
    let ink = "";
    for (let i = 1; i < pts.length; i++) {
      let [x, y] = pts[i],
        h = (155 - y) * rnd();
      if (pines) {
        h = 3 + Math.pow(rnd(), 4) * Math.max(7, (x - 350) * 0.14);
        const w = h * 0.18;
        ink +=
          "M" +
          x.toFixed(1) +
          " " +
          (y - h).toFixed(1) +
          "l" +
          w.toFixed(1) +
          " " +
          (h + 2).toFixed(1) +
          "h-" +
          (2 * w).toFixed(1) +
          "z";
      } else {
        const dx = pts[i - 1][1] > y ? -1 : 1;
        ink +=
          "M" +
          x.toFixed(1) +
          " " +
          y.toFixed(1) +
          "l" +
          (dx * h * 0.65).toFixed(1) +
          " " +
          h.toFixed(1) +
          "l2 -1z";
      }
    }
    s += '<path opacity="' + strength + '" d="' + ink + '"/>';
  }
  range(
    [
      [0, 135],
      [145, 86],
      [188, 95],
      [280, 55],
      [311, 72],
      [355, 48],
      [420, 89],
      [481, 55],
      [515, 78],
      [566, 46],
      [635, 88],
    ],
    0.13,
  );
  range(
    [
      [0, 150],
      [170, 105],
      [232, 83],
      [261, 90],
      [321, 47],
      [341, 61],
      [368, 76],
      [395, 92],
      [428, 102],
      [496, 70],
      [537, 88],
      [635, 72],
    ],
    0.23,
  );
  range(
    [
      [0, 144],
      [142, 132],
      [203, 117],
      [242, 111],
      [285, 116],
      [354, 99],
      [380, 109],
      [446, 118],
      [490, 106],
      [569, 83],
      [630, 95],
    ],
    0.33,
  );
  range(
    [
      [0, 162],
      [222, 144],
      [279, 131],
      [339, 123],
      [406, 142],
      [470, 132],
      [521, 120],
      [632, 102],
    ],
    0.48,
    true,
  );
  range(
    [
      [0, 160],
      [301, 156],
      [460, 151],
      [515, 139],
      [552, 135],
      [629, 119],
    ],
    0.73,
    true,
  );
  return (
    s +
    '<path d="M205 47q5 -2 10 3q3 -6 9 -6m14 -11q4 -2 8 2q3 -4 7 -4m-3 20q3 -1 6 2q2 -3 5 -3" stroke="currentColor" stroke-width="1.5" fill="none"/></g></svg>'
  );
}

const strokes = {
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6",
  pin: "M15 3l6 6-4 1-4 5v5l-9-9h5l5-4zM8 16l-5 5",
  focus: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  import: "M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5",
  up: "M6 15l6-6 6 6",

  sale: "M3 3h9l9 9-9 9-9-9zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  ruler: "M2 15 15 2l7 7L9 22zM6 11l3 3m0-6 2 2m1-5 3 3",
  globe:
    "M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  spark:
    "M10 4C9 10 8 11 2 12c6 1 7 2 8 8 1-6 2-7 8-8-6-1-7-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2.5-2.5h5",
  compare: "M3 4h7v16H3zM14 4h7v16h-7z",
  undo: "M9 5L3 11l6 6M4 11h10q7 0 7 8",
  redo: "M15 5l6 6-6 6m5-6H10q-7 0-7 8",
  menu: "M3 4h18v16H3zM9 4v16",
  plus: "M5 12h14M12 5v14",
  close: "M6 6l12 12M18 6L6 18",
  mountain: "M2 19l9-15 5 9 2-3 5 9zM7 11l3 1 2-2 3 1",
  pen: "M5 15L16 4l4 4L9 19l-6 2zM14 6l4 4M5 15l4 4",
  stack: "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  food: "M4 3v6q3 5 6 0V3M7 3v18M19 21V3q-5 2-5 11h5",
  sheet: "M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h5",
  help: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  chat: "M20 14a4 4 0 0 1-4 4H9l-5 3v-5a4 4 0 0 1-1-3V8a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4zM8 9h7m-7 4h4",
  arrow: "M6 18L18 6M7 6h11v11",
  back: "M20 12H4m7-7-7 7 7 7",
  reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  tick: "M4 12l5 5 11-11",
  adjust:
    "M3 7h4m6 0h8M7 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 17h9m6 0h3m-9 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  more: "M5 12h.1m6.9 0h.1m6.9 0h.1",
  copy: "M9 9h11v12H9zM5 15H3V3h12v2",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  moon: "M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12l1 1M5 19l1-1M18 6l1-1M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0",
  down: "M6 9l6 6 6-6",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3",
  chart: "M3 17l6-7 4 4 8-10M15 4h6v6",
};
function icon(name) {
  return (
    '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (name === "more" ? 4 : 1.7) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    strokes[name] +
    '"/></svg>'
  );
}

// A family of engraved curves for the other notebook covers.
function waves(symbol) {
  const index = ["sheet", "stack", "pen", "chart", "food"].indexOf(symbol);
  let paths = "";
  for (let i = 0; i < 43; i++) {
    const t = i / 42,
      shift = 22 * Math.sin(t * 3.14 + index);
    const path = [
      "M0 158",
      "C150 160 206 " + (20 + t * 200) + " 306 " + (100 + t * 52 + shift),
      "S425 " + (200 - t * 246 + shift) + " 513 " + (90 + t * 50 - shift),
      "S584 " + (140 - t * 137) + " 630 " + (88 - t * 68 + shift),
    ].join(" ");
    paths +=
      '<path stroke="currentColor" stroke-width="1.15" opacity="' +
      (0.14 + 0.41 * t) +
      '" d="' +
      path +
      '"/>';
  }
  return (
    '<svg class="mountains" aria-hidden="true" viewBox="0 0 620 155" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="fade"><stop stop-opacity="0" stop-color="white"/><stop offset=".55" stop-color="white"/></linearGradient><mask id="edge"><rect width="620" height="155" fill="url(#fade)"/></mask></defs><g fill="none" mask="url(#edge)">' +
    paths +
    "</g></svg>"
  );
}

// Shared drafting lines and distinct motifs for the notebook templates.
function coverArt(symbol) {
  if (symbol === "mountain") return landscape();
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const radial = (cx, cy, r, n) =>
    repeat(
      n,
      (i) =>
        '<path transform="rotate(' +
        (360 * i) / n +
        " " +
        cx +
        " " +
        cy +
        ')" d="M' +
        cx +
        " " +
        (cy - r) +
        "v" +
        (i % 5 ? 4 : 10) +
        '"/>',
    );
  const hatch =
    repeat(22, (i) => '<path d="M' + (165 + 20 * i) + ' 155v-133" />') +
    repeat(7, (i) => '<path d="M170 ' + (35 + i * 20) + 'H620"/>');
  let drawing = "";
  switch (symbol) {
    case "pen":
      drawing =
        '<circle cx="474" cy="90" r="64"/><circle cx="474" cy="90" r="44"/><path d="M330 90H620M474 8V155M354 28H606L474 154Z" opacity=".42"/>' +
        repeat(
          20,
          (i) =>
            '<ellipse cx="474" cy="90" rx="64" ry="29" transform="rotate(' +
            9 * i +
            ' 474 90)" opacity=".55"/>',
        ) +
        '<path d="M348 142L574 14M367 120L556 14" stroke-dasharray="5 5"/>';
      break;
    case "stack":
      drawing = repeat(
        6,
        (i) =>
          '<g transform="translate(' +
          (345 + 32 * i) +
          " " +
          (81 - i * 12) +
          ')"><path d="M0 21L47 0L94 21V101H0Z" fill="var(--paper)"/><path d="M0 21L47 42L94 21M47 42V110"/><path d="M47 42L94 21V110H47Z" fill="currentColor" fill-opacity=".17"/>' +
          repeat(
            13,
            (k) => '<path opacity=".5" d="M2 ' + (26 + k * 6) + 'l42 19"/>',
          ) +
          "</g>",
      );
      break;
    case "food":
      drawing =
        '<g transform="rotate(-12 470 94)">' +
        repeat(
          4,
          (i) => '<circle cx="470" cy="94" r="' + [69, 66, 52, 48][i] + '"/>',
        ) +
        radial(470, 94, 64, 120) +
        '<path stroke-width="2.4" d="M374 35v32q0 10 10 10t10-10V35m-13 0v32m6 0V35m-3 42v77M558 154V36q-13 6-13 64h13"/>' +
        '<g fill="currentColor" fill-opacity=".13">' +
        repeat(
          3,
          (i) =>
            '<g transform="rotate(' +
            i * 120 +
            ' 470 94)"><path d="M470 94Q440 52 485 59Q495 83 470 94Z"/><path d="M470 94l10-29"/></g>',
        ) +
        "</g></g>";
      break;
    case "chart":
      drawing = repeat(
        3,
        (i) =>
          '<g transform="translate(' +
          (323 + i * 83) +
          " " +
          (60 - i * 19) +
          ')"><circle cx="68" cy="69" r="65" fill="var(--paper)"/><circle cx="68" cy="69" r="61"/>' +
          radial(68, 69, 58, 60) +
          '<path d="M68 69V18A51 51 0 0 1 119 69Z" fill="currentColor" fill-opacity=".12"/><path stroke-width="3" d="M68 21V69l' +
          ["-28 16", "20 25", "28 -15"][i] +
          '"/><circle cx="68" cy="69" r="4" fill="currentColor"/></g>',
      );
      break;
    case "ruler":
      drawing =
        '<g transform="rotate(-14 470 87)"><rect x="268" y="55" width="380" height="58" rx="6" fill="currentColor" fill-opacity=".08"/>' +
        repeat(
          73,
          (i) =>
            '<path d="M' +
            (279 + 5 * i) +
            " 55v" +
            (i % 10 ? (i % 5 ? 9 : 17) : 28) +
            '"/>',
        ) +
        '<circle cx="592" cy="99" r="6"/></g><path d="M373 21V155M570 9V155M373 25H570m-9-5 9 5-9 5M382 20l-9 5 9 5"/>';
      break;
    case "sale":
      drawing = repeat(
        3,
        (i) =>
          '<g transform="translate(' +
          (322 + i * 73) +
          " " +
          (95 - i * 28) +
          ') rotate(-16)"><path d="M0 0H106L137 43L106 86H0Z" fill="var(--paper)"/><circle cx="108" cy="43" r="8"/><path d="M0 5H103L130 43L103 81H0Z" stroke-dasharray="3 4"/>' +
          repeat(
            8,
            (j) => '<path d="M' + (10 + j * 4) + ' 12v62" opacity=".45"/>',
          ) +
          '<path d="M49 64L88 21M64 30a7 7 0 1 1-14 0a7 7 0 1 1 14 0M87 55a7 7 0 1 1-14 0a7 7 0 1 1 14 0" stroke-width="2.2"/></g>',
      );
      break;
    default:
      return waves(symbol);
  }
  return (
    '<svg class="mountains" aria-hidden="true" viewBox="0 0 620 155" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="fade"><stop offset=".18" stop-opacity="0" stop-color="white"/><stop offset=".72" stop-color="white"/></linearGradient><mask id="edge"><rect width="620" height="155" fill="url(#fade)"/></mask></defs><g mask="url(#edge)" stroke="currentColor" fill="none" opacity=".82" stroke-linecap="round" stroke-linejoin="round"><g opacity=".14">' +
    hatch +
    "</g>" +
    drawing +
    "</g></svg>"
  );
}
