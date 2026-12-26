// A board is cut once. Each neighbor walks the same control points backwards,
// including their final quantization. Coordinates here are in 100-unit cells.
(() => {
  "use strict";

  const motifs = {
    heart: [
      [-10, 8, -18, 11, -18, 17],
      [-18, 25, -8, 29, 0, 20],
      [8, 29, 18, 25, 18, 17],
      [18, 11, 10, 8, 8, 4],
    ],
    shell: [
      [-10, 8, -20, 9, -17, 17],
      [-17, 22, -13, 25, -9, 23],
      [-8, 29, -1, 29, 0, 25],
      [4, 29, 9, 28, 10, 23],
      [15, 25, 18, 21, 17, 16],
      [19, 10, 10, 8, 8, 4],
    ],
    clover: [
      [-10, 8, -18, 3, -18, 13],
      [-18, 18, -13, 21, -8.5, 19],
      [-11, 33, 11, 33, 8.5, 19],
      [13, 21, 18, 18, 18, 13],
      [18, 3, 10, 8, 8, 4],
    ],
  };

  function randomStream(key) {
    let n = 2166136261;
    for (const c of key) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return () => {
      n = (n + 0x6d2b79f5) | 0;
      let t = Math.imul(n ^ (n >>> 15), n | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Include the true interior extrema of each cubic instead of its control
  // polygon, so small tray previews keep a consistent scale and crop.
  function extend(bounds, axis, a, b, c, d) {
    let lo = Math.min(bounds[axis], d),
      hi = Math.max(bounds[axis + 2], d);
    const qa = d - 3 * c + 3 * b - a,
      qb = 2 * (a - 2 * b + c),
      qc = b - a;
    function at(t) {
      if (!(t > 0 && t < 1)) return;
      const s = 1 - t;
      const v = s * s * (s * a + 3 * t * b) + t * t * (3 * s * c + t * d);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    const disc = qb * qb - 4 * qa * qc;
    if (Math.abs(qa) < 1e-9) at(-qc / qb);
    else if (disc > 0) {
      const r = Math.sqrt(disc);
      at((-qb + r) / (2 * qa));
      at((-qb - r) / (2 * qa));
    }
    bounds[axis] = lo;
    bounds[axis + 2] = hi;
  }

  window.cutBoard = function cutBoard(cols, rows, seed = 1, style = "classic") {
    const wild = style === "wild";
    const random = randomStream(cols + "/" + rows + "/" + seed + "/" + style);
    const vary = (range) => (random() * 2 - 1) * range;
    const lattice = Array.from({ length: (cols + 1) * (rows + 1) }, (_, id) => {
      const x = id % (cols + 1),
        y = (id - x) / (cols + 1);
      return {
        dx: x === 0 || x === cols ? 0 : vary(wild ? 8 : 3.4),
        dy: y === 0 || y === rows ? 0 : vary(wild ? 8 : 3.4),
        slopes: [vary(wild ? 0.42 : 0.25), vary(wild ? 0.42 : 0.25)],
      };
    });
    const node = (x, y) => lattice[y * (cols + 1) + x];
    const round = (v) => Math.round(v * 100) / 100;
    const point = (x, y) => [round(x), round(y)];

    // Smooth displacements across grid lines. Map tangents with the same
    // local derivative as the knot to keep the shoulders of a joint smooth.
    function warp(x, y) {
      const i = Math.min(cols - 1, Math.floor(x / 100));
      const j = Math.min(rows - 1, Math.floor(y / 100));
      const u = x / 100 - i,
        v = y / 100 - j;
      const s = u * u * (3 - 2 * u),
        t = v * v * (3 - 2 * v);
      const a = node(i, j),
        b = node(i + 1, j),
        c = node(i, j + 1),
        d = node(i + 1, j + 1);
      function field(key) {
        const w = a[key],
          h = b[key] - w,
          k = c[key] - w,
          l = d[key] - h - k - w;
        return [w + s * h + t * k + s * t * l, 0.06 * u * (1 - u) * (h + l * t), 0.06 * v * (1 - v) * (k + l * s)];
      }
      const [dx, xx, xy] = field("dx"),
        [dy, yx, yy] = field("dy");
      return (p = x, q = y) => point(p + dx + (p - x) * xx + (q - y) * xy, q + dy + (p - x) * yx + (q - y) * yy);
    }

    const pieces = Array.from({ length: cols * rows }, (_, id) => {
      const col = id % cols,
        row = (id - col) / cols;
      return {
        id,
        row,
        col,
        cx: col * 100 + 50,
        cy: row * 100 + 50,
        edge: !col || col === cols - 1 || !row || row === rows - 1,
        special: false,
        motif: null,
      };
    });
    const cuts = pieces.map(() => []);
    const seams = [];
    for (const p of pieces) {
      if (p.row) seams.push({ p, neighbor: pieces[p.id - cols], axis: 0 });
      if (p.col) seams.push({ p, neighbor: pieces[p.id - 1], axis: 1 });
    }
    if (wild) {
      // Separate the ornaments so the positive and negative silhouettes both read.
      const used = new Set();
      const names = Object.keys(motifs),
        start = Math.floor(random() * names.length);
      const goal = Math.max(1, Math.round(pieces.length / 5));
      for (let i = seams.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [seams[i], seams[j]] = [seams[j], seams[i]];
      }
      for (const seam of seams) {
        if (used.size >= goal * 2) break;
        if (used.has(seam.p) || used.has(seam.neighbor)) continue;
        seam.motif = names[(start + used.size / 2) % names.length];
        used.add(seam.p);
        used.add(seam.neighbor);
      }
    }

    for (const { p, neighbor, axis, motif } of seams) {
      const sign = random() < 0.5 ? 1 : -1;
      if (motif) {
        const owner = (axis ? sign > 0 : sign < 0) ? p : neighbor;
        owner.special = true;
        owner.motif = motif;
      }
      // Design the cut in a local frame. Positive height points down along a
      // horizontal cut and left along a vertical one.
      const sx = motif ? 1 + vary(0.035) : 1.105 + vary(wild ? 0.13 : 0.11);
      const sy = motif ? 0.98 + vary(0.04) : 0.99 + vary(wild ? 0.17 : 0.105);
      const lean = vary(motif ? 0.045 : wild ? 0.24 : 0.12);
      const bias = vary(wild ? 3 : 1.4);
      const head = motifs[motif] || [
        [-13, 14, -13 + bias, 22, bias, 22],
        [13 + bias, 22, 13, 14, 8, 4],
      ];
      const knots = [[-16, -3], [-10, -2, -6.5, 1, -8, 4], ...head, [6.5, 1, 10, -2, 16, -3]];
      // Keep the cutter within the triangle assigned to this side. The two
      // neighboring tabs can face into the same piece without touching.
      let reach = 0;
      for (const segment of knots) {
        for (let i = 0; i < segment.length; i += 2)
          reach = Math.max(
            reach,
            Math.abs(segment[i] * sx + segment[i + 1] * lean) + Math.abs(segment[i + 1] * sy),
          );
      }
      const center = 50 + vary(Math.max(0, Math.min(wild ? 12 : 7, 45 - reach)));
      function local(x, y) {
        return [center + x * sx + y * lean, y * sy];
      }
      const X = 100 * p.col,
        Y = 100 * p.row;
      function world(u, v) {
        return axis ? [X - sign * v, Y + u] : [X + u, Y + sign * v];
      }
      const segments = [];
      let previous = warp(X, Y);
      function curve(x1, y1, x2, y2, x, y) {
        const end = warp(...world(x, y));
        segments.push([previous(), previous(...world(x1, y1)), end(...world(x2, y2)), end()]);
        previous = end;
      }
      const [l, ly] = local(-16, -3),
        [r, ry] = local(16, -3);
      const a = node(p.col, p.row).slopes[axis] * sign;
      const b = node(p.col + 1 - axis, p.row + axis).slopes[axis] * sign;
      const wing = 6 * sx;
      if (wild) {
        const crest = vary(l * 0.218);
        curve(l * 0.21, a * l * 0.21, l * 0.32, crest, l * 0.52, crest);
        curve(l * 0.7, crest, l - wing, ly - sy, l, ly);
      } else curve(l * 0.33, a * l * 0.33, l - wing, ly - sy, l, ly);
      for (const [x1, y1, x2, y2, x, y] of knots.slice(1))
        curve(...local(x1, y1), ...local(x2, y2), ...local(x, y));
      const rem = 100 - r;
      if (wild) {
        const crest = vary(rem * 0.218);
        curve(r + wing, ry - sy, r + rem * 0.3, crest, r + rem * 0.48, crest);
        curve(r + rem * 0.68, crest, 100 - rem * 0.21, -b * rem * 0.21, 100, 0);
      } else curve(r + wing, ry - sy, 100 - rem * 0.33, -b * rem * 0.33, 100, 0);
      cuts[p.id][axis ? 3 : 0] = [segments, !!axis];
      cuts[neighbor.id][axis ? 1 : 2] = [segments, !axis];
    }

    for (const p of pieces) {
      const corners = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ].map(([x, y]) => warp(100 * (p.col + x), 100 * (p.row + y))());
      const [x, y] = corners[0],
        bounds = [x, y, x, y];
      let path = "M" + x + " " + y;
      for (let k = 0; k < 4; k++) {
        const side = cuts[p.id][k];
        if (!side) {
          const [u, v] = corners[(k + 1) % 4];
          path += "L" + u + " " + v;
          bounds[0] = Math.min(bounds[0], u);
          bounds[1] = Math.min(bounds[1], v);
          bounds[2] = Math.max(bounds[2], u);
          bounds[3] = Math.max(bounds[3], v);
          continue;
        }
        const [segments, reverse] = side;
        for (let i = 0; i < segments.length; i++) {
          const seg = segments[reverse ? segments.length - i - 1 : i];
          const [a, b, c, d] = reverse ? [seg[3], seg[2], seg[1], seg[0]] : seg;
          path += "C" + b[0] + " " + b[1] + " " + c[0] + " " + c[1] + " " + d[0] + " " + d[1];
          for (let j = 0; j < 2; j++) extend(bounds, j, a[j], b[j], c[j], d[j]);
        }
      }
      p.path = path + "Z";
      p.x = Math.floor(bounds[0] - 0.5);
      p.y = Math.floor(bounds[1] - 0.5);
      p.w = Math.ceil(bounds[2] + 0.5) - p.x;
      p.h = Math.ceil(bounds[3] + 0.5) - p.y;
    }
    return pieces;
  };
})();
