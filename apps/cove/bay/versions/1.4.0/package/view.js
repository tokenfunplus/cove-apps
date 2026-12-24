"use strict";
// Floor positions are measured from the rear left corner. The inverse maps
// pointer deltas through the same projection used for every piece of furniture.
function projection(room, iso) {
  const { w, d } = room;
  const h = range((w + d) * 0.222, 146, 222);
  const px = 0.866,
    py = 0.442;
  const scale = range(Math.max(w, d) / 420, 0.76, 2.6);
  const margin = iso ? 28 : 50 * scale;
  const top = iso ? h + 21 : 41 * scale;
  return {
    h,
    scale,
    width: (iso ? (w + d) * px : w) + margin * 2,
    height: (iso ? (w + d) * py : d) + top + (iso ? 45 : 40 * scale),
    at: (x, y, z = 0) =>
      iso
        ? [margin + (d + x - y) * px, top + (x + y) * py - z]
        : [margin + x, top + y],
    shift: (dx, dy) =>
      iso ? [(dy / py + dx / px) / 2, (dy / py - dx / px) / 2] : [dx, dy],
  };
}
function shade(color, delta) {
  return (
    "#" +
    color
      .slice(1)
      .match(/../g)
      .map((v) =>
        range(parseInt(v, 16) + delta, 0, 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
// The furniture shelf uses the same models as the room. Cache the static
// geometry, but always assign fresh IDs for paint references in the DOM.
const furnitureTiles = new Map();
let diagramSequence = 0;
function furnitureThumb(type, tone) {
  if (!Object.hasOwn(kit, type)) return "";
  const key = type + (tone || "");
  if (!furnitureTiles.has(key)) {
    const item = make(type, 1, 0, 0, type === "chair" ? 3 : 0);
    if (tone) item.tone = tone;
    const room = {
      ...footprint(item),
      title: item.name,
      items: [item],
      win: 0,
      offset: 0,
      door: 0,
      window: 0,
      wall: 0,
      floor: 0,
    };
    if (furnitureTiles.size >= 48)
      furnitureTiles.delete(furnitureTiles.keys().next().value);
    furnitureTiles.set(key, scene(room, true, null, false, { tile: true }));
  }
  const id = "bay" + ++diagramSequence + "-";
  return furnitureTiles.get(key).replaceAll("bayTile-", id);
}
function scene(
  room,
  iso = true,
  selected = null,
  interactive = false,
  opts = {},
) {
  const { w, d, items, win, window: span, offset, door } = room;
  const p = projection(room, iso),
    a = p.at,
    { h, scale } = p;
  const wall = paints[room.wall],
    wood = woods[room.floor];
  const ink = "#245358",
    red = "#b9412d",
    mint = "#1c7779";
  const checks = issues(room),
    bad = (id) => checks.some((k) => k.ids.includes(id));
  const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const f = (n) => Math.round(n * 100) / 100;
  const point = (x, y, z) => a(x, y, z).map(f).join(" ");
  const list = (points) => points.map((pt) => point(...pt)).join(" ");
  const poly = (points, c) => `<polygon points="${list(points)}" fill="${c}"/>`;
  const line = (points, c, sw = 1, extra = "") =>
    `<polyline points="${list(points)}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const path = (v, c, extra = "") => `<path d="${v}" fill="${c}" ${extra}/>`;
  const rect = (x, y, l, b, c, r = 0, extra = "") =>
    `<rect x="${f(x)}" y="${f(y)}" width="${f(l)}" height="${f(b)}" rx="${f(r)}" fill="${c}" ${extra}/>`;
  const oval = (x, y, rx, ry, c, extra = "") =>
    `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" ${extra}/>`;
  const text = (x, y, s, size, color = ink, weight = 500) =>
    `<text x="${f(x)}" y="${f(y)}" font-family="Helvetica,Arial,sans-serif" font-size="${f(size)}" fill="${color}" text-anchor="middle" font-weight="${weight}">${esc(s)}</text>`;
  const group = (tr, body, attrs = "") =>
    `<g transform="${tr}" ${attrs}>${body}</g>`;
  const outline = (c, t = 0.8) => `stroke="${c}" stroke-width="${t}"`;
  // Keep each surface's paint servers independent when two layouts are compared.
  const prefix = opts.tile ? "bayTile-" : "bay" + ++diagramSequence + "-";
  const defs = new Map();
  function paint(key, fn) {
    if (!defs.has(key)) {
      const id = prefix + defs.size;
      defs.set(key, { id, markup: fn(id) });
    }
    return "url(#" + defs.get(key).id + ")";
  }
  const grad = (colors, axis = "x") =>
    paint(axis + colors.join(), (id) => {
      const radial = axis === "r",
        tag = radial ? "radialGradient" : "linearGradient";
      const dir =
        {
          y: 'x2="0" y2="1"',
          diag: 'x2="1" y2="1"',
          up: 'x1="0" y1="1" x2="1" y2="0"',
        }[axis] || "";
      return `<${tag} id="${id}" ${dir}>${colors.map((c, i) => `<stop offset="${f(i / (colors.length - 1))}" stop-color="${c.slice(0, 7)}" stop-opacity="${c.length === 9 ? f(parseInt(c.slice(-2), 16) / 255) : 1}"/>`).join("")}</${tag}>`;
    });
  const pattern = (name, width, height, body) =>
    paint(
      name,
      (id) =>
        `<pattern id="${id}" width="${width}" height="${height}" patternUnits="userSpaceOnUse">${body}</pattern>`,
    );
  const glass = grad(["#b8914e", "#fff6c5", "#cc9c55", "#815126", "#c99048"]);
  const linen = pattern(
    "thread",
    3,
    3,
    '<path d="M0 0H3M0 0V3" fill="none" stroke="#fffceb" stroke-opacity=".23" stroke-width=".8"/><path d="M0 2H3" stroke="#2f1409" stroke-opacity=".1" stroke-width=".6"/>',
  );
  const shadow = grad(
    ["#39201382", "#442b1873", "#482e1e35", "#4a2f2100"],
    "r",
  );
  // A floor or wall is an affine plane so curves, patterns and outlines keep
  // their physical proportions as a piece turns.
  function plane(origin, dx, dy, body, extra = "") {
    const [x, y] = a(...origin),
      u = a(...dx),
      v = a(...dy);
    return group(
      "matrix(" +
        [u[0] - x, u[1] - y, v[0] - x, v[1] - y, x, y]
          .map((k) => Math.round(k * 1000) / 1000)
          .join(" ") +
        ")",
      body,
      extra,
    );
  }
  const floor = (z, body, attrs) =>
    plane([0, 0, z], [1, 0, z], [0, 1, z], body, attrs);
  const ambient = (x, y, z, l, b, opacity = 1) =>
    floor(z, oval(x, y, l, b, shadow, `opacity="${opacity}"`));
  const planeRect = (x, y, z, l, b, c, r = 0, extra = "") =>
    floor(z, rect(x, y, l, b, c, r, extra));
  function board(x, y, z, l, b, t, c, top = null) {
    const X = x + l,
      Y = y + b,
      Z = z + t;
    return (
      poly(
        [
          [x, Y, z],
          [X, Y, z],
          [X, Y, Z],
          [x, Y, Z],
        ],
        grad([shade(c, -10), shade(c, -26)], "y"),
      ) +
      poly(
        [
          [X, y, z],
          [X, Y, z],
          [X, Y, Z],
          [X, y, Z],
        ],
        grad([shade(c, -28), shade(c, -51)], "y"),
      ) +
      poly(
        [
          [x, y, Z],
          [X, y, Z],
          [X, Y, Z],
          [x, Y, Z],
        ],
        top || grad([shade(c, 19), shade(c, 1)], "up"),
      )
    );
  }
  function cylinder(x, y, z, r, t, c, base = r) {
    const [cx, cy] = a(x, y, z),
      rr = r * 1.225,
      rb = base * 1.225;
    return (
      path(
        `M${cx - rr} ${cy - t}h${rr * 2}L${cx + rb} ${cy}a${rb} ${rb * 0.51} 0 0 1 ${-2 * rb} 0Z`,
        c.startsWith("#")
          ? grad([shade(c, 2), shade(c, 23), c, shade(c, -20), shade(c, -48)])
          : c,
      ) + oval(cx, cy - t, rr, rr * 0.51, c.startsWith("#") ? shade(c, 21) : c)
    );
  }
  // The visible halves of the four fillets form one continuous profile.
  function soft(x, y, z, l, b, t, r, c, fabric = true) {
    r = Math.min(l / 2, b / 2, r);
    const X = x + l,
      Y = y + b,
      q = r * 0.293,
      Z = z + t;
    const start = point(x + q, Y - q, Z),
      end = point(X - q, y + q, Z);
    const L = point(x + q, Y - q, z),
      R = point(X - q, y + q, z);
    const lower = `M${start}L${L}Q${point(x + 0.54 * r, Y, z)} ${point(x + r, Y, z)} L${point(X - r, Y, z)} Q${point(X, Y, z)} ${point(X, Y - r, z)} L${point(X, y + r, z)} Q${point(X, y + 0.54 * r, z)} ${R}L${end}Z`;
    const split = f(l / (l + b));
    const sides = paint(
      "side" + c + split,
      (id) =>
        `<linearGradient id="${id}"><stop stop-color="${shade(c, 12)}"/><stop offset=".12" stop-color="${shade(c, -9)}"/><stop offset="${Math.max(0.12, split - 0.08)}" stop-color="${shade(c, -23)}"/><stop offset="${Math.min(1, Math.max(0.12, split + 0.05))}" stop-color="${shade(c, -49)}"/><stop offset="1" stop-color="${shade(c, -38)}"/></linearGradient>`,
    );
    const top = grad([shade(c, 29), shade(c, 9), shade(c, -5)], "diag");
    return (
      path(lower, sides) +
      planeRect(x, y, Z, l, b, top, r, outline(shade(c, 27), 0.7)) +
      (fabric ? planeRect(x, y, Z, l, b, linen, r) : "")
    );
  }
  function shell() {
    const result = [];
    // Cut edge, warm wood veneer, staggered planks and alternating grain.
    result.push(
      planeRect(5, 5, -15, w, d, "#422c1e18", 3),
      board(0, 0, -12, w, d, 12, shade(wood, -34)),
      board(0, 0, -5, w, d, 5, wood),
    );
    const parquet = pattern(
      "parquet",
      148,
      72,
      seq(6, (i) => {
        const c = shade(wood, [7, 16, 1, 11, -4, 8][i]),
          y = i * 12,
          x = (23 + 53 * i) % 148;
        const grain = seq(
          4,
          (j) => `M0 ${y + 2 + j * 2.5}q40 ${j % 2 ? 1.9 : -1.8} 76 0t72 0`,
        );
        return (
          rect(0, y, 148, 12, grad([c, shade(c, 11)], "y")) +
          path(grain, "none", outline("#fff4dd41", 0.55)) +
          path(
            `M0 ${y}h148 M${x} ${y}v12`,
            "none",
            outline("#7651337d", 0.65),
          ) +
          path(`M0 ${y + 1}h148`, "none", outline("#fff7de9a", 0.65))
        );
      }),
    );
    result.push(
      planeRect(0, 0, 0, w, d, parquet),
      planeRect(
        0,
        0,
        0,
        w,
        d,
        grad(["#fff2ca40", "#af634015", "#72442a3e"], "diag"),
      ),
      planeRect(
        0,
        0,
        0,
        w,
        d * 0.17,
        grad(["#59391e65", "#60381613", "#60381600"], "y"),
      ),
      planeRect(
        0,
        0,
        0,
        w * 0.15,
        d,
        grad(["#60381683", "#6038161a", "#60381600"]),
      ),
    );
    result.push(
      board(-9, -9, 0, 9, d + 9, h, wall, "#fff8e6"),
      board(0, -9, 0, w, 9, h, shade(wall, 7), "#fffdf6"),
    );
    const rear = (x, z, body) =>
      plane([x, 0, z], [x + 1, 0, z], [x, 0, z - 1], body);
    const west = (y, z, body) =>
      plane([0, y, z], [0, y - 1, z], [0, y, z - 1], body);
    const wash = (extent, day) =>
      rect(
        0,
        0,
        extent,
        h,
        grad(
          [shade(wall, day - 6), shade(wall, day + 13), shade(wall, day - 15)],
          "diag",
        ),
      ) +
      rect(
        0,
        h * 0.48,
        extent,
        h * 0.52,
        grad(["#60432100", "#75532a2a"], "y"),
      );
    result.push(
      rear(
        0,
        h,
        wash(w, 6) + rect(0, 0, w * 0.13, h, grad(["#54382230", "#52391800"])),
      ),
      west(
        d,
        h,
        wash(d, -13) +
          rect(d * 0.8, 0, d * 0.2, h, grad(["#52391800", "#54382236"])),
      ),
    );
    result.push(
      board(0, 0, 0, 2, d, 8, "#f5ebd6"),
      board(2, 0, 0, w - 2, 2, 8, "#fff9ec"),
    );
    if (span > 0) {
      const sill = h * 0.245,
        wh = h * 0.655,
        edge = span + win,
        bar = Math.min(3, span / 6);
      const sky = grad(["#a6cbd5", "#ddedeb", "#fff5df"], "y");
      let pane = rect(0, 0, span, wh, sky);
      if (span > 22) {
        pane += path(
          `M0 ${wh * 0.64}Q${span * 0.17} ${wh * 0.44} ${span * 0.48} ${wh * 0.65} T${span} ${wh * 0.57} V${wh}H0Z`,
          "#bcd3c6",
        );
        pane += path(
          `M0 ${wh * 0.76} Q${span * 0.23} ${wh * 0.85} ${span * 0.65} ${wh * 0.69} T${span} ${wh * 0.72}V${wh}H0Z`,
          "#8db5ab",
        );
        const crowns = [
          "#7c9a7b",
          "#78987b",
          "#adc098",
          "#86aa87",
          "#547859",
          "#a0b97a",
        ];
        pane += seq(13, (i) =>
          oval(
            (span * (i + 1)) / 14,
            wh * (0.84 + 0.06 * Math.sin(i * 3.5)),
            Math.min(10, span / 14),
            wh * (0.1 + 0.03 * Math.cos(i)),
            crowns[i % 6],
          ),
        );
        pane += rect(0, wh * 0.88, span, wh * 0.12, "#92aa7a");
        pane += path(
          `M${span * 0.1} 0H${span * 0.39}L0 ${wh * 0.86}V${wh * 0.64}ZM${span * 0.74} 0H${span * 0.79}L${span * 0.42} ${wh}H${span * 0.37}Z`,
          "#fffff93f",
        );
      }
      pane += rect(0, 0, span, wh, "none", 0, outline("#89785e", bar * 2));
      const n = range(Math.round(span / 53), 1, 5);
      for (let i = 1; i < n; i++)
        pane += rect((i * span) / n - bar / 2, 0, bar, wh, "#fffcee");
      pane += rect(0, wh * 0.27, span, 1.9, "#fffdf3");
      result.push(
        west(edge, sill + wh, pane),
        board(0, win, sill - 3, 9, span, 3, "#f7ebd4"),
        board(0, win, sill + wh, 3, span, 3, "#fffbed"),
      );
      if (span >= 60) {
        const curtain = span * 0.115,
          l = wh + sill - 14;
        result.push(board(0, win, sill + wh + 2, 7, span, 2, "#ae794d"));
        const cloth = grad([
          "#ddd1b9",
          "#fffcf3",
          "#efe8d4",
          "#c5bca8",
          "#fdf6e0",
          "#ffffff",
          "#d2c7ac",
          "#fff7e7",
        ]);
        for (const pos of [edge, win + curtain]) {
          result.push(
            west(
              pos,
              sill + wh + 1,
              rect(0, 0, curtain, l, cloth, 2, `opacity=".94"`) +
                rect(0, l - 4, curtain, 1, "#c1af8a"),
            ),
          );
        }
      }
    }
    if (w > 214) {
      const artW = Math.min(w * 0.32, 134),
        artH = Math.min(h * 0.37, artW * 0.53);
      const left = w * 0.47 - artW / 2,
        top = h * 0.88;
      const image = group(
        `scale(${artW / 124} ${artH / 60})`,
        rect(0, 0, 124, 60, "#765333") +
          rect(1.8, 1.8, 120.4, 56.4, "#fff9e7") +
          rect(7, 7, 110, 46, "#efe3cf") +
          oval(78, 24, 13, 13, "#d5794f") +
          path("M7 45C28 37 36 16 51 19S86 39 117 31V53H7Z", "#778f80") +
          path("M7 35C32 47 63 49 82 38S104 21 117 23V53H7Z", "#284e49") +
          path("M7 39Q57 48 81 53H7Z", "#c3a16b") +
          path("M7 41Q42 42 71 53", "none", outline("#f5e6c6", 1.2)),
      );
      result.push(
        rear(left + 3, top - 3, rect(0, 0, artW + 1, artH + 1, "#38230d3b")),
        rear(left, top, image),
      );
    }
    return result.join("");
  }

  function plan() {
    const rule = (A, B) =>
      line([A, B], ink, 0.8 * scale) +
      [A, B]
        .map(([x, y]) =>
          line(
            [
              [x - 3 * scale, y + 3 * scale],
              [x + 3 * scale, y - 3 * scale],
            ],
            ink,
            1.2 * scale,
          ),
        )
        .join("");
    const grid = pattern(
      "grid",
      25,
      25,
      path("M0 25V0H25", "none", outline("#387d7c31", 0.9)),
    );
    const underlay =
      planeRect(0, 0, 0, w, d, "#fbfaf3") +
      (room.trace && opts.showTrace
        ? floor(
            0,
            `<image href="${esc(room.trace)}" width="${w}" height="${d}" preserveAspectRatio="none" opacity=".72" pointer-events="none"/>`,
          )
        : "") +
      planeRect(0, 0, 0, w, d, grid) +
      planeRect(-3, -3, 0, w + 6, d + 6, "none", 0, outline("#354d50", 6));
    const opening = span
      ? line(
          [
            [0, win],
            [0, win + span],
          ],
          "#f8fcff",
          7,
        ) +
        line(
          [
            [0, win],
            [0, win + span],
          ],
          "#84b1bd",
          3,
        )
      : "";
    return (
      underlay +
      opening +
      '<g class="dimension">' +
      rule([0, -17 * scale], [w, -17 * scale]) +
      rule([-17 * scale, 0], [-17 * scale, d]) +
      text(a(w / 2, 0)[0], 15 * scale, w + " cm", 13 * scale) +
      group(
        `translate(${21 * scale} ${a(0, d / 2)[1]}) rotate(-90)`,
        text(0, 0, d + " cm", 13 * scale),
      ) +
      "</g>"
    );
  }
  function entry() {
    if (!door) return "";
    const theta = Array.from({ length: 41 }, (_, i) => [
      offset + Math.cos((i * Math.PI) / 80) * door,
      d - Math.sin((i * Math.PI) / 80) * door,
    ]);
    const blocked = checks.some((k) => k.msg.endsWith("door swing.")),
      c = blocked ? red : ink;
    const pos = a(offset + door / 2, d);
    return (
      poly([[offset, d], ...theta], blocked ? "#d0312736" : "#2b5e6512") +
      line(theta, c, 1.45, 'stroke-dasharray="4 3"') +
      line(
        [
          [offset, d],
          [offset + door, d],
        ],
        iso ? "#fff4d9" : "#fffdf7",
        iso ? 4 : 9,
      ) +
      line(
        [
          [offset, d],
          [offset, d - door],
        ],
        c,
        3,
      ) +
      oval(...a(offset, d), 3.4, 3.4, c, outline("#fff5df", 1)) +
      `<g class="dimension">${text(range(pos[0], 34, p.width - 34), pos[1] + (iso ? 24 : 27 * scale), door + " cm", iso ? 13 : 12 * scale, c)}</g>`
    );
  }
  function daylight() {
    if (!span || !iso) return "";
    const count = range(Math.round(span / 53), 1, 5),
      step = span / count;
    const reach = Math.min(w * 0.63, h * 1.63);
    if (span < 14) return "";
    const light = grad(["#fffde7c9", "#ffefb99a", "#fff1c034"], "diag");
    const pane = (x, u, v, l) =>
      poly(
        [
          [x, u],
          [x + l, u + l * 0.3],
          [x + l, v + l * 0.3],
          [x, v],
        ],
        light,
      );
    const clip = paint(
      "floor-clip",
      (id) =>
        `<clipPath id="${id}">${poly(
          [
            [0, 0],
            [w, 0],
            [w, d],
            [0, d],
          ],
          "#fff",
        )}</clipPath>`,
    );
    return `<g clip-path="${clip}" pointer-events="none">${seq(count, (i) => {
      const y = win + step * i;
      return (
        pane(12, y + 3, y + step - 1, reach * 0.7) +
        pane(
          17 + reach * 0.7,
          y + 4.5 + reach * 0.21,
          y + step + 0.5 + reach * 0.21,
          reach * 0.25,
        )
      );
    })}</g>`;
  }
  function ground(o) {
    const { x, y, type } = o,
      { w: l, d: b } = footprint(o);
    const round = ["plant", "lamp", "table"].includes(type),
      shadowR = round ? Math.min(l, b) / 3 : 6;
    const sx = type === "lamp" ? 12 : 5;
    return (
      ambient(
        x + l * 0.52 + sx,
        y + b * 0.53,
        1,
        l * 0.76 + 4,
        b * 0.75 + 4,
        0.92,
      ) +
      planeRect(x + sx, y + 4, 1, l, b, "#2313051d", shadowR) +
      planeRect(x + sx * 1.7, y + 8, 1, l, b, "#47260812", shadowR)
    );
  }
  function piece(o) {
    const { x, y, id, type, tone: c, r, w: l, d: b } = o,
      { w: fw, d: fd } = footprint(o);
    const attrs = interactive
      ? `data-piece="${id}" tabindex="0" role="button" aria-pressed="${id === selected}" aria-label="${esc(o.name)} · ${fw} × ${fd} cm"`
      : "";
    // Map item-local coordinates to the room before rendering the camera-facing faces.
    const loc = (u, v, z = 0) =>
      [
        [x + u, y + v, z],
        [x + b - v, y + u, z],
        [x + l - u, y + b - v, z],
        [x + v, y + l - u, z],
      ][r];
    const block = (u, v, z, m, n, t, color, curve = 0, cloth = false) => {
      const [A, B] = loc(u, v),
        [C, D] = loc(u + m, v + n);
      const box = [
        Math.min(A, C),
        Math.min(B, D),
        z,
        Math.abs(A - C),
        Math.abs(B - D),
        t,
        color,
      ];
      return curve
        ? soft(...box.slice(0, 6), curve, color, cloth)
        : board(...box);
    };
    const surface = (z, body) =>
      plane(loc(0, 0, z), loc(1, 0, z), loc(0, 1, z), body);
    const [cx, cy] = loc(l / 2, b / 2);
    const foot = Math.min(fw, fd);
    const legs = (height, margin = 0.115, width = 3.4) =>
      [margin, 1 - margin]
        .map((u) =>
          [margin, 1 - margin]
            .map((v) => {
              const A = loc(u * l, v * b),
                B = loc((u * 1.08 - 0.04) * l, (v * 1.08 - 0.04) * b);
              return (
                ambient(B[0], B[1], 0, 6, 5, 0.62) +
                line([B, [A[0], A[1], height]], "#482b1e", width * 0.62) +
                line(
                  [
                    [B[0], B[1], height * 0.3],
                    [A[0], A[1], height],
                  ],
                  "#764729",
                  width,
                )
              );
            })
            .join(""),
        )
        .join("");

    // Draw fitted pieces in their reference dimensions, matching the positions
    // in the walk-through. Details on each deck are shared by both projections.
    const fitted = ["kitchen", "bath", "vanity", "dining"].includes(type);
    function fixture() {
      const [, width, depth] = kit[type];
      const sx = l / width,
        sy = b / depth,
        factor = Math.min(sx, sy);
      const pos = (u, v, z) => loc(u * sx, v * sy, z);
      const part = (u, v, z, m, n, t, color, radius = 0, cloth = false) =>
        block(
          u * sx,
          v * sy,
          z,
          m * sx,
          n * sy,
          t,
          color,
          radius * factor,
          cloth,
        );
      const deck = (z, body) => surface(z, group(`scale(${sx} ${sy})`, body));
      const stone = grad(["#ece7da", "#fffef5", "#e1e3df"], "diag");
      const edge = outline("#899b99", 1.1);
      const tap = (u, v, z) => {
        const height = type === "kitchen" ? 26 : 16;
        const shape = [
          pos(u, v, z),
          pos(u, v, z + height),
          pos(u, v + 14, z + height),
          pos(u, v + 14, z + height - 4),
        ];
        return (
          deck(z, oval(u, v, 4, 4, "#c9c7ba", edge)) +
          line(shape, "#506365", 4 * factor) +
          line(shape, "#e4e9e6", 2 * factor)
        );
      };
      if (type === "bath") {
        const inside = grad(["#99afae", c, "#eff8f8", "#e3eae6"], "diag");
        return (
          (iso
            ? part(4, 4, 0, 152, 68, 8, "#c8c9c1", 28) +
              part(0, 0, 7, 160, 76, 49, "#e9eeec", 28)
            : "") +
          deck(
            56,
            rect(0, 0, 160, 76, stone, 28, edge) +
              rect(5, 5, 150, 66, inside, 24, edge) +
              rect(16, 14, 128, 48, grad(["#fffcf5", c], "up"), 19) +
              oval(131, 38, 3, 3, "#758582", outline("#fffef6", 1)),
          ) +
          tap(131, 6, 56)
        );
      }
      if (type === "dining") {
        const chair = (u, near) => {
          const v = near ? 156 : 24,
            back = near ? 174 : 6;
          const cushion = "#dfc8a2";
          if (!iso)
            return deck(
              0,
              rect(u - 22, v - 23, 44, 46, cushion, 9, outline(shade(c, -27))) +
                rect(u - 21, back - 3, 42, 6, c, 3),
            );
          const oak = shade(c, -22);
          let body = "";
          for (const dx of [-17, 17]) {
            body += line(
              [pos(u + dx, back, 0), pos(u + dx, back, 77)],
              oak,
              3.7 * factor,
            );
            body += line(
              [pos(u + dx, 2 * v - back, 0), pos(u + dx, 2 * v - back, 40)],
              oak,
              3.5 * factor,
            );
          }
          return (
            body +
            part(u - 22, v - 23, 38, 44, 46, 4, c, 8) +
            part(u - 22, v - 23, 42, 44, 46, 4, cushion, 8, true) +
            part(u - 21, back - 3, 67, 42, 6, 14, c, 3)
          );
        };
        const drawRow = (near) =>
          r < 2
            ? chair(46, near) + chair(114, near)
            : chair(114, near) + chair(46, near);
        const forward = r === 0 || r === 3;
        let table = drawRow(!forward);
        if (iso) {
          for (const u of [18, 142])
            for (const v of [56, 124])
              table += part(u - 3, v - 3, 0, 6, 6, 71, shade(c, -7), 2);
          table += part(9, 48.5, 70, 142, 83, 5, c, 8);
        } else table += drawRow(forward);
        const place = (u, v) =>
          oval(u, v, 13, 13, "#fdf9ee", outline("#c8a780", 1)) +
          oval(u, v, 9, 9, "#e9e1ce", outline("#fffef7", 1));
        table += deck(
          75,
          rect(
            9,
            48.5,
            142,
            83,
            grad([shade(c, 38), shade(c, 17), c], "diag"),
            8,
            outline(shade(c, -16), 1),
          ) +
            rect(66, 49, 28, 82, "#e6dbc0", 1.5) +
            rect(66, 49, 28, 82, linen, 1.5) +
            seq(4, (i) => place(i % 2 ? 114 : 46, i < 2 ? 68 : 112)),
        );
        if (iso) {
          const [u, v] = pos(80, 90);
          table +=
            ambient(u, v, 75, 12 * factor, 11 * factor) +
            cylinder(u, v, 75, 7 * factor, 11, "#b36f50", 5 * factor) +
            cylinder(u, v, 86, 3 * factor, 6, "#bb7955", 7 * factor);
          for (const dx of [-9, 2, 10]) {
            const stem = pos(80 + dx, 90 + dx / 3, 111 - Math.abs(dx));
            table +=
              line([pos(80, 90, 92), stem], "#5a714e", 1.2 * factor) +
              oval(...a(...stem), 4 * factor, 5, "#778965");
          }
          table += drawRow(forward);
        }
        return table;
      }
      const kitchen = type === "kitchen",
        run = kitchen ? 240 : 82;
      const z = kitchen ? 90 : 84,
        count = kitchen ? 4 : 2;
      let counter = "";
      if (iso) {
        counter +=
          part(3, 1, 0, run - 6, depth - 6, 9, shade(c, -42)) +
          part(1, 0, 8, run - 2, depth - 2, z - 12, c);
        if (r === 0 || r === 3) {
          const slats = pattern(
            "flutes" + c,
            4,
            8,
            rect(0, 0, 4, 8, shade(c, -12)) +
              rect(0, 0, 1, 8, shade(c, -30)) +
              rect(1, 0, 1, 8, shade(c, 4)),
          );
          const span = (run - 2) / count;
          counter += plane(
            pos(1, depth - 2, 8),
            pos(2, depth - 2, 8),
            pos(1, depth - 2, 9),
            rect(0, 0, run - 2, z - 12, shade(c, -40)) +
              seq(
                count,
                (i) =>
                  rect(i * span + 0.55, 0, span - 1.1, z - 14, slats, 0.8) +
                  rect((i + 0.5) * span - 9, z - 23, 18, 2.5, glass, 1),
              ),
          );
        }
        counter += part(0, 0, z - 4, run, depth, 4, "#e8e5d9", 1.5);
      }
      counter += deck(
        z,
        rect(0, 0, run, depth, stone, 2, outline(shade(c, -15), 1.2)),
      );
      if (kitchen) {
        const metal = grad(
          ["#57696a", "#a4b0ae", "#e4e9e7", "#a2afae"],
          "diag",
        );
        return (
          counter +
          deck(
            z,
            rect(27, 12, 56, 42, "#dbdeda", 5, edge) +
              rect(30, 15, 50, 36, metal, 4, edge) +
              oval(55, 34, 3, 3, "#738482", outline("#d7ddda")) +
              rect(
                155,
                6,
                60,
                49,
                grad(["#182328", "#445154", "#162226"], "diag"),
                2,
              ) +
              seq(4, (i) =>
                oval(
                  i % 2 ? 199 : 171,
                  i < 2 ? 19 : 41,
                  i === 2 ? 11 : 9,
                  i === 2 ? 11 : 9,
                  "none",
                  outline("#a0afae", 1),
                ),
              ),
          ) +
          tap(55, 7, z)
        );
      }
      counter +=
        deck(
          z,
          oval(41, 31, 21, 21, "#fffffa", edge) +
            oval(41, 31, 18, 18, grad(["#b0c3c2", "#f9faf5"], "diag")) +
            oval(41, 31, 2, 2, "#849796"),
        ) + tap(41, 6, z);
      let bowl = "";
      if (iso)
        bowl +=
          part(97, 7, 0, 24, 38, 32, "#e5e8e2", 11) +
          part(91, 10, 30, 36, 48, 13, "#f3f3eb", 18);
      bowl += deck(
        43,
        rect(91, 10, 36, 48, stone, 18, edge) +
          rect(95, 15, 28, 38, "#fcfaf3", 14, outline("#bdc9c8")),
      );
      const tank =
        (iso ? part(90, 0, 0, 38, 15, 74, "#f3f3eb", 4) : "") +
        deck(
          74,
          rect(90, 0, 38, 15, stone, 4, edge) +
            oval(109, 7, 3, 3, "#adc0bd", edge),
        );
      const toilet = iso && (r === 0 || r === 3) ? tank + bowl : bowl + tank;
      return r === 0 || r === 1 ? counter + toilet : toilet + counter;
    }
    let result = "";
    if (type === "rug") {
      const base = shade(c, 19);
      const motif = pattern(
        "rug" + c,
        28,
        20,
        rect(0, 0, 28, 20, base) +
          path(
            "M0 10L14 0L28 10L14 20Z M7 10L14 5L21 10L14 15Z",
            "none",
            outline(shade(c, -7), 1.7),
          ) +
          oval(14, 10, 2.2, 2.2, shade(c, -23)),
      );
      const inner =
        rect(0, 0, l, b, iso ? motif : base, 3) + rect(0, 0, l, b, linen, 3);
      const border = Math.min(foot * 0.09, 9);
      result += surface(
        0.32,
        seq(2, (i) =>
          path(
            `M${border * 0.4} 0v${b} M${l - border * 0.4} 0v${b}`,
            "none",
            outline(i ? base : shade(c, -8), border) +
              (i ? ' stroke-dasharray="1 1.6"' : ""),
          ),
        ) +
          inner +
          rect(
            border / 2,
            border / 2,
            l - border,
            b - border,
            "none",
            3,
            outline(shade(c, 6), border),
          ) +
          rect(
            border,
            border,
            l - 2 * border,
            b - 2 * border,
            "none",
            2,
            outline(shade(c, -28), 1.4),
          ),
      );
    } else if (!iso) {
      // Keep plan silhouettes inside their measured footprints.
      const color = shade(c, 39),
        stroke = outline(shade(c, -37), 1.15),
        rad = Math.min(5, foot / 5);
      let motif = rect(0, 0, l, b, color, rad, stroke);
      if (["sofa", "chair", "bed"].includes(type)) {
        const n = type === "sofa" ? 3 : type === "chair" ? 1 : 2;
        motif += seq(n, (i) =>
          rect(
            l * (0.08 + (i * 0.84) / n),
            b * 0.03,
            (l * 0.84) / n,
            b * 0.22,
            c,
            rad,
            stroke,
          ),
        );
        if (type !== "bed")
          motif += seq(2, (i) =>
            rect(i * 0.92 * l, 0, 0.08 * l, b, shade(c, -3), rad, stroke),
          );
        else motif += rect(0, b * 0.74, l, b * 0.17, c, rad);
      } else if (type === "plant" || type === "lamp") {
        motif =
          oval(l / 2, b / 2, l / 2, b / 2, color, stroke) +
          (type === "plant"
            ? seq(7, (i) =>
                oval(
                  l * 0.5 + Math.cos(i * 0.9) * l * 0.2,
                  b * 0.5 + Math.sin(i * 0.9) * b * 0.2,
                  l * 0.16,
                  b * 0.16,
                  i % 2 ? "#849568" : "#608160",
                ),
              )
            : oval(l / 2, b / 2, l * 0.31, b * 0.31, "#ffefcb", stroke));
      } else if (type === "shelf") {
        motif += seq(9, (i) =>
          rect(
            l * (0.04 + i * 0.103),
            b * 0.13,
            l * 0.08,
            b * 0.4,
            shade(c, 12 - (i % 3) * 20),
            0.6,
          ),
        );
      }
      result += fitted ? fixture() : surface(0, motif);
      const [tx, ty] = a(cx, cy),
        labelUnits = Array.from(o.name).reduce(
          (sum, c) => sum + (c.charCodeAt(0) > 255 ? 1 : 0.58),
          0,
        ),
        size = Math.min(
          12 * scale,
          (fw * 0.76) / Math.max(4, labelUnits),
          fd * 0.245,
        );
      if (size >= 8 && opts.labels !== false) {
        const withSize = fd > size * 3.7 && fw > size * 6.4;
        if (fitted) {
          const labelWidth = Math.min(
            fw * 0.96,
            size * Math.max(labelUnits + 1, withSize ? 5.5 : 1),
          );
          result += rect(
            tx - labelWidth / 2,
            ty - size * (withSize ? 1 : 0.65),
            labelWidth,
            size * (withSize ? 2.64 : 1.52),
            "#fffdf2ec",
            size * 0.34,
          );
        }
        result += text(
          tx,
          ty + (withSize ? 1 : size * 0.43),
          o.name,
          size,
          "#18333a",
          600,
        );
        if (withSize)
          result += text(
            tx,
            ty + size * 1.24,
            fw + " × " + fd,
            size * 0.82,
            "#294049",
          );
      }
    } else if (fitted) {
      result += fixture();
    } else if (type === "chair" || type === "sofa") {
      const chair = type === "chair",
        arms = l * (chair ? 0.106 : 0.066),
        n = chair ? 1 : 3;
      const plinth = chair ? "#ae7041" : shade(c, -6);
      result +=
        legs(16, 0.105, 4.8) +
        block(0, 0, 12, l, b, 12, plinth, 4) +
        block(0, 0, 21, l, b, 9, shade(c, -11), 6, true);
      if (chair) result += block(0, 0, 14, l, b, 3, "#73462a", 4);
      const pads = [];
      const pad = (u, v, z, m, n, t, col, radius, cloth = true) => {
        const pos = loc(u + m * 0.5, v + n * 0.5);
        pads.push({
          depth: pos[0] + pos[1],
          draw: () => {
            const item = block(u, v, z, m, n, t, col, radius, cloth);
            if (!cloth || m < 15 || n < 10) return item;
            // Piping and a top stitch follow the edge of each seat.
            const seam = surface(
              z + t + 0.1,
              rect(
                u + 1.2,
                v + 1.2,
                m - 2.4,
                n - 2.4,
                "none",
                radius,
                outline(shade(col, 34), 0.7),
              ),
            );
            const tuft =
              t > 28 && (r === 0 || r === 3)
                ? [0.33, 0.67]
                    .map((fraction) => {
                      const [xx, yy] = a(
                        ...loc(u + fraction * m, v + n, z + t * 0.64),
                      );
                      return (
                        oval(
                          xx,
                          yy,
                          2.5,
                          2.6,
                          grad(
                            [shade(col, -36), shade(col, -24), shade(col, -16)],
                            "r",
                          ),
                        ) + oval(xx, yy, 1.05, 1, shade(col, 6))
                      );
                    })
                    .join("")
                : "";
            return item + seam + tuft;
          },
        });
      };
      const cushion = (l - arms * 2) / n;
      for (let i = 0; i < n; i++) {
        const u = arms + i * cushion;
        pad(u, 0.221 * b, 27, cushion, 0.77 * b, 15, shade(c, 12), 8);
        pad(u, 0, 27, cushion, 0.225 * b, 47, shade(c, 4), 8);
      }
      for (const u of [0, l - arms]) {
        pad(u, 0, 20, arms, b, chair ? 18 : 34, c, 6);
        if (chair) {
          for (const v of [0.19, 0.86])
            pad(
              u + arms * 0.3,
              v * b,
              35,
              arms * 0.4,
              0.055 * b,
              17,
              "#86502a",
              1,
              false,
            );
          pad(u, b * 0.08, 51, arms, b * 0.9, 4, "#b17646", 2, false);
        }
      }
      // Accent pillows have slightly uneven corners and a folded seam.
      if (r === 0 || r === 3) {
        for (const [u, k, light] of chair
          ? [[0.47, 9, true]]
          : [
              [0.18, 11, false],
              [0.79, -14, true],
            ]) {
          const [tx, ty] = a(...loc(l * u, b * 0.35, 56)),
            s = Math.min(chair ? 0.76 : 0.94, l / (chair ? 76 : 168), b / 77);
          const fabric = light
            ? grad(["#fffbdd", "#ffdfab", "#b88e5f"], "diag")
            : grad(["#ffc970", "#d98b39", "#8d4521"], "diag");
          const pillow =
            oval(tx, ty + 12, 24 * s, 9 * s, shadow) +
            group(
              `translate(${f(tx)} ${f(ty)}) rotate(${k + (r === 0 ? 16 : -16)}) scale(${s})`,
              path(
                "M-18 -12 Q-17 -18 -9 -17 Q0 -15 14 -18 Q20 -16 18 -11 Q16 2 20 13 Q14 18 0 14 Q-13 16 -17 16 Q-14 6 -18 -12Z",
                fabric,
                outline(light ? "#ceb387" : "#be7133", 1),
              ) +
                path(
                  "M-13 -10Q-10 1 -14 11 M12 -13Q12 -4 16 10",
                  "none",
                  outline("#fff8da91", 0.9),
                ) +
                (light
                  ? path(
                      "M-6 -16 V14 M0 -16V14 M6 -16V14",
                      "none",
                      outline("#b65d3f", 2.8),
                    )
                  : ""),
            );
          const pos = loc(l * u, b * 0.37);
          pads.push({ depth: pos[0] + pos[1] + 35, draw: () => pillow });
        }
      }
      result += pads
        .sort((a, b) => a.depth - b.depth)
        .map((q) => q.draw())
        .join("");
    } else if (type === "desk" || type === "table") {
      const z = type === "desk" ? 71 : 37;
      const radius = type === "desk" ? 3 : Math.min(23, foot * 0.41);
      result += legs(z, 0.16, 4.7) + block(0, 0, z, l, b, 5, c, radius);
      result += surface(
        z + 5,
        rect(1, 1, l - 2, b - 2, "none", radius, outline("#f9ecd98c", 1)),
      );
      const [tx, ty] = loc(l * (type === "desk" ? 0.84 : 0.73), b * 0.5);
      if (foot > 32) {
        result += surface(
          z + 5.1,
          path(
            seq(
              8,
              (i) =>
                `M${l * 0.2} ${b * (0.21 + i * 0.075)} q${l * 0.17} 3 ${l * 0.32} 0t${l * 0.24} 1`,
            ),
            "none",
            outline("#ffebc838", 0.58),
          ),
        );
      }
      const k = Math.min(1, foot / 36);
      if (type === "desk" && l >= 70 && b >= 35) {
        const screen = (u, v) =>
          loc(l * 0.23 + u, b * 0.24 - v * 0.15, z + 6 + v);
        result += block(l * 0.23, b * 0.24, z + 5, 39, 25, 1.5, "#ccc9bf", 1.6);
        result += surface(
          z + 6.7,
          rect(l * 0.23 + 2, b * 0.24 + 2, 35, 12, "#444441", 1.2) +
            rect(l * 0.23 + 13, b * 0.24 + 15, 14, 8, "#aba79d", 1),
        );
        result += poly(
          [screen(0, 0), screen(39, 0), screen(39, 24), screen(0, 24)],
          "#5c605e",
        );
        if (r === 0 || r === 3) {
          result += poly(
            [screen(1, 1), screen(38, 1), screen(38, 23), screen(1, 23)],
            grad(["#87a3ae", "#e6d8c4"], "y"),
          );
          result += poly(
            [
              screen(1, 1),
              screen(38, 1),
              screen(38, 15),
              screen(10, 4),
              screen(1, 9),
            ],
            "#466368",
          );
        }
      } else {
        result +=
          block(
            l * 0.18,
            b * 0.31,
            z + 5,
            l * 0.29,
            b * 0.46,
            3,
            "#395249",
            1,
          ) +
          block(l * 0.2, b * 0.265, z + 8, l * 0.23, b * 0.42, 2, "#fff3d5", 1);
        result += surface(
          z + 10,
          rect(l * 0.23, b * 0.3, l * 0.17, b * 0.12, "#b5643e") +
            rect(l * 0.23, b * 0.45, l * 0.12, 0.9, "#716e5e"),
        );
      }
      result +=
        ambient(tx, ty, z + 5, 14 * k, 11 * k, 0.65) +
        cylinder(tx, ty, z + 5, 8 * k, 1, "#ceb28c") +
        cylinder(tx, ty, z + 6, 5 * k, 7 * k, "#fff4dd", 3.8 * k) +
        oval(...a(tx, ty, z + 6 + 7 * k), 4.8 * k, 2.4 * k, "#59371c");
    } else if (type === "shelf" || type === "box") {
      const shelf = type === "shelf",
        top = shelf ? 87 : 58;
      result += legs(10, 0.09, 3.7) + block(0, 0, 8, l, b, 6, c, 1);
      const back = () => block(0, 0, 13, l, b * 0.08, top - 15, shade(c, -33));
      if (r === 0 || r === 3) result += back();
      else
        result += block(0, b * 0.95, 13, l, b * 0.05, top - 15, shade(c, -29));
      const endPanel = (u) => block(u, 0, 11, l * 0.035, b, top - 12, c);
      const nearEnd = r === 0 || r === 1;
      result += endPanel(nearEnd ? 0 : l * 0.965);
      const colors = [
        "#385954",
        "#cd8e4c",
        "#e6c39e",
        "#fbf0d8",
        "#903f2c",
        "#536877",
        "#ead9bc",
      ];
      if (shelf) {
        for (let j = 0; j < 2; j++) {
          const z = 14 + j * 35;
          result += block(0, 0, z - 3, l, b, 3, c);
          const indexes = Array.from({ length: 13 }, (_, i) =>
            r === 2 || r === 3 ? 12 - i : i,
          );
          for (const i of indexes) {
            const u = l * (0.05 + 0.069 * i);
            if ((i < 4 && j === 0) || (i > 8 && j === 1)) {
              if (i === (j === 0 ? 0 : 9))
                result += seq(5, (k) =>
                  block(
                    u,
                    b * 0.16,
                    z + 4 * k,
                    l * 0.25,
                    b * 0.72,
                    4,
                    colors[(k + 2 * j) % 7],
                  ),
                );
              continue;
            }
            const bh = 20 + ((i * 5 + j * 17) % 12),
              spine = colors[(i + j) % 7],
              topY = r === 1 || r === 2 ? b * 0.105 : b * 0.895;
            result += block(u, b * 0.11, z, l * 0.062, b * 0.78, bh, spine);
            if (i % 3 !== 0)
              result += line(
                [
                  loc(u, topY, z + bh - 5),
                  loc(u + l * 0.062, topY, z + bh - 5),
                ],
                "#ffebbc",
                1.25,
              );
          }
        }
      } else {
        result += block(0, 0, 12, l, b, top - 13, shade(c, -18));
        if (r === 0 || r === 3) {
          for (const t of [0.02, 0.515]) {
            result +=
              block(l * t, b * 0.97, 13, l * 0.46, b * 0.03, 40, c, 1) +
              block(l * (t + 0.19), b, 41, l * 0.09, b * 0.02, 2, "#cfa458");
          }
        }
      }
      if (!shelf && r !== 0 && r !== 3) result += back();
      result += endPanel(nearEnd ? l * 0.965 : 0);
      result += block(0, 0, top - 4, l, b, 4, c, 1.8);
      if (shelf && foot > 20) {
        const [vx, vy] = loc(l * 0.23, b * 0.46);
        result +=
          ambient(vx, vy, top, 17, 12, 0.72) +
          cylinder(vx, vy, top, 9, 12, "#ecdfc8", 6) +
          cylinder(vx, vy, top + 12, 4, 5, "#efe1cc", 9) +
          cylinder(vx, vy, top + 17, 4, 4, "#efe1cc");
        result +=
          block(0.53 * l, b * 0.2, top, 0.31 * l, 0.62 * b, 3, "#4e6660") +
          block(0.51 * l, b * 0.25, top + 3, 0.29 * l, 0.55 * b, 3, "#e8b16c");
      }
    } else if (type === "bed") {
      const headboard = () => block(0, 0, 8, l, b * 0.04, 75, "#ac7754", 4);
      if (r === 0 || r === 3) result += headboard();
      result +=
        legs(12) +
        block(0, 0, 8, l, b, 20, "#996748", 3) +
        block(0, 0, 28, l, b, 14, "#f8eed9", 8, true);
      result += block(0, 0.26 * b, 36, l, b * 0.74, 15, c, 10, true);
      result += seq(2, (i) =>
        block(
          l * (0.05 + i * 0.46),
          b * 0.04,
          43,
          l * 0.43,
          b * 0.17,
          11,
          "#fcf6e7",
          9,
          true,
        ),
      );
      result +=
        block(0, b * 0.76, 48, l, b * 0.19, 6, "#d4a357", 3, true) +
        surface(
          54,
          seq(4, (i) =>
            rect(0, b * (0.78 + i * 0.02), l, b * 0.005, "#f8e9ba"),
          ),
        );
      if (r === 1 || r === 2) result += headboard();
    } else if (type === "plant") {
      const R = Math.min(32, foot * 0.4),
        clay = shade(c, -7);
      result +=
        cylinder(cx, cy, 1, R, 28, clay, R * 0.71) +
        cylinder(cx, cy, 23, R * 1.05, 6, shade(c, 7), R) +
        oval(...a(cx, cy, 30), R * 1.1, R * 0.53, "#4c3728");
      const foliage = [
        "#33523d",
        "#45663f",
        "#78934f",
        "#668343",
        "#57814c",
        "#a1ae63",
      ];
      result += seq(16, (i) => {
        const alpha = i * 2.4,
          dx = Math.sin(alpha),
          dy = Math.cos(alpha);
        const end = [cx + dx * R * 0.95, cy + dy * R * 0.95, 42 + i * 4.48];
        const [tx, ty] = a(...end);
        const angle = (dx - dy) * 48 + Math.sign(dx - dy) * 14;
        const leaf = foliage[i % 6],
          k = range(R / 16, 0.22, 1.1);
        return (
          line([[cx, cy, 30], end], "#657344", 1.3 * k) +
          group(
            `translate(${f(tx)} ${f(ty)}) rotate(${f(angle)}) scale(${k})`,
            path(
              "M0 2Q-16 -7 -2 -24Q1 -29 2 -32Q16 -10 0 2Z",
              grad([shade(leaf, 22), leaf, shade(leaf, -23)], "diag"),
            ) +
              path(
                "M0 3L1 -27 M0 -8L7 -15 M1 -14L-5 -20",
                "none",
                outline("#b1c07f9b", 0.7),
              ),
          )
        );
      });
    } else if (type === "lamp") {
      const z = 102,
        R = Math.min(foot * 0.51, 28);
      result +=
        cylinder(cx, cy, 0.7, R * 0.77, 2, "#76552f") +
        cylinder(cx, cy, 2, 1.6, z, glass);
      const [tx, ty] = a(cx, cy, z);
      result += oval(
        tx,
        ty,
        R * 2.8,
        R * 2.8,
        grad(["#ffc35e94", "#ffce662e", "#ffce6600"], "r"),
      );
      const base = R * 1.21;
      result += path(
        `M${tx - base} ${ty}l${base * 0.32} -26h${base * 1.36}l${base * 0.32} 26Z`,
        grad(["#d5a95e", "#fff3b1", "#fff4c3", "#dfc194", "#a78249"]),
      );
      result += seq(23, (i) => {
        const k = i / 11 - 1;
        return path(
          `M${tx + k * base * 0.675} ${ty - 26} L${tx + k * base} ${ty}`,
          "none",
          outline("#9e6a2b81", 0.85),
        );
      });
      result +=
        oval(
          tx,
          ty - 26,
          base * 0.68,
          base * 0.34,
          "#ffefb5",
          outline("#9d7535", 1),
        ) +
        oval(tx, ty, base, base * 0.46, "#ffe7a0", outline("#b3844b", 1)) +
        oval(tx, ty, base * 0.96, base * 0.4, "#fff5c2");
    }
    const hit = interactive ? planeRect(x, y, 0.5, fw, fd, "transparent") : "";
    return `<g ${attrs}>${hit}${interactive && iso && id === selected ? outlinePiece(o) : ""}${result}</g>`;
  }

  function annotation(o) {
    const { x, y, id } = o,
      { w: l, d: b } = footprint(o);
    const hot = bad(id),
      focus = id === selected;
    if (!hot && !focus) return "";
    const edge = hot ? red : mint;
    const marked = hot || !iso;
    const corners = seq(4, (i) => {
      const X = x + (i % 2 ? l : 0),
        Y = y + (i >= 2 ? b : 0),
        dx = (i % 2 ? -1 : 1) * Math.min(l * 0.25, 11),
        dy = (i >= 2 ? -1 : 1) * Math.min(b * 0.25, 11);
      const pts = [
        [X + dx, Y, 1],
        [X, Y, 1],
        [X, Y + dy, 1],
      ];
      return line(pts, "#fffced", 4) + line(pts, edge, 2.3);
    });
    let result = marked
      ? planeRect(
          x,
          y,
          1,
          l,
          b,
          hot ? "#c9352524" : "none",
          1,
          outline(edge, 2),
        )
      : "";
    if (focus && interactive && !iso) result += corners;
    if (focus && opts.showMeasures) {
      const guides = [
        [[0, y + b / 2], [x, y + b / 2], x],
        [[x + l, y + b / 2], [w, y + b / 2], w - x - l],
        [[x + l / 2, 0], [x + l / 2, y], y],
        [[x + l / 2, y + b], [x + l / 2, d], d - y - b],
      ];
      for (const [A, B, distance] of guides) {
        if (!distance) continue;
        const u = a(...A),
          v = a(...B),
          tx = (u[0] + v[0]) / 2,
          ty = (u[1] + v[1]) / 2;
        const tag = distance + " cm",
          sz = (iso ? 11 : 12) * scale,
          labelW = tag.length * sz * 0.58 + 12;
        const col = distance < 0 ? red : ink;
        const tagX = range(tx, labelW * 0.5 + 3, p.width - labelW * 0.5 - 3),
          tagY = range(ty, sz + 2, p.height - sz - 2);
        result +=
          line([A, B], "#fffafaaf", 3) +
          line([A, B], col, 1.2, 'stroke-dasharray="3 3"');
        result += oval(...u, 2.4, 2.4, col) + oval(...v, 2.4, 2.4, col);
        result +=
          rect(
            tagX - labelW / 2,
            tagY - sz * 0.85,
            labelW,
            sz * 1.7,
            col,
            sz * 0.48,
          ) + text(tagX, tagY + sz * 0.35, tag, sz, "#fffefa", 600);
      }
    }
    return result;
  }
  const sorted = items
      .slice()
      .sort(
        (a, b) => a.x + a.y + (a.w + a.d) / 2 - b.x - b.y - (b.w + b.d) / 2,
      ),
    rugs = sorted.filter((o) => o.type === "rug"),
    solid = sorted.filter((o) => o.type !== "rug");
  const outlinePiece = (o) => {
    const { w: l, d: b } = footprint(o);
    const x = o.x - 2,
      y = o.y - 2;
    return `<g pointer-events="none">${planeRect(x, y, 1, l + 4, b + 4, "none", 3, outline("#fffeeb", 4))}${planeRect(x, y, 1, l + 4, b + 4, "none", 3, outline(mint, 1.65))}</g>`;
  };
  if (opts.tile) {
    const item = items[0],
      height = {
        sofa: 76,
        chair: 76,
        table: 52,
        desk: 105,
        bed: 85,
        shelf: 105,
        plant: 126,
        lamp: 132,
        rug: 1,
        bath: 66,
        kitchen: 95,
        dining: 84,
        vanity: 88,
        box: 61,
      }[item.type];
    const [left, base] = a(0, d),
      [right] = a(w, 0),
      top = a(0, 0)[1] - height,
      bottom = a(w, d)[1];
    const viewBox = [left - 10, top - 6, right - left + 20, bottom - top + 20]
      .map(f)
      .join(" ");
    const body =
      (item.type === "rug"
        ? ""
        : ambient(w * 0.51, d * 0.51, 0, w * 0.64, d * 0.64, 0.62)) +
      piece(item);
    const used = [...defs.values()]
      .filter((k) => body.includes("url(#" + k.id + ")"))
      .map((k) => k.markup)
      .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" aria-hidden="true" focusable="false"><defs>${used}</defs>${body}</svg>`;
  }
  const body =
    (iso ? shell() : plan()) +
    rugs.map(piece).join("") +
    (iso ? daylight() + solid.map(ground).join("") : "") +
    (room.partitions || [])
      .map(({ x, y, w, d }) =>
        iso
          ? board(x, y, 0, w, d, Math.min(78, h * 0.52), shade(wall, -24), wall)
          : planeRect(x, y, 0, w, d, "#354d50"),
      )
      .join("") +
    entry() +
    solid.map(piece).join("") +
    `<g pointer-events="none">${sorted.map(annotation).join("")}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.width} ${p.height}" role="${interactive ? "group" : "img"}" aria-label="${esc(room.title)} · ${tr(iso ? "isometric" : "floor plan")}"><defs>${[...defs.values()].map((k) => k.markup).join("")}</defs>${body}</svg>`;
}
