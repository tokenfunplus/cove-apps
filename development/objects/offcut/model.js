const materials = [
  ["Oak", "#be8852", "#704021"],
  ["Walnut", "#774831", "#361d11"],
  ["Ash", "#e8cf9f", "#ac8b63"],
  ["Charcoal", "#494744", "#1c1c20"],
];
const recipes = [
  ["Low console", 1380, 690, 420, 2, 1, true, true],
  ["Bookcase", 920, 1650, 330, 1, 4, false, true],
  ["Side table", 490, 520, 460, 0, 0, false, false],
  ["Wall shelf", 1160, 480, 280, 2, 0, false, false],
];
function design(i = 0) {
  let [name, w, h, d, cols, rows, doors, back] = recipes[i];
  return {
    id: uid(),
    name,
    w,
    h,
    d,
    cols,
    rows,
    doors,
    back,
    t: 19,
    finish: 0,
    reeded: i === 0,
    price: 78,
    kerf: 3,
    stockW: 2440,
    stockH: 1220,
    grain: true,
    remnants: [],
  };
}
function validate(p) {
  for (let [key, min, max] of [
    ["w", 320, 2600],
    ["h", 260, 2400],
    ["d", 180, 900],
    ["t", 12, 36],
    ["cols", 0, 4],
    ["rows", 0, 7],
    ["price", 0, 99999],
    ["kerf", 0, 15],
    ["stockW", 300, 5200],
    ["stockH", 180, 3000],
  ])
    if (
      !Number.isFinite(p[key]) ||
      p[key] < min ||
      p[key] > max ||
      (!["price", "kerf"].includes(key) && !Number.isInteger(p[key]))
    )
      throw Error("Check " + key + " · " + min + "–" + max);
  if ((p.w - (p.cols + 2) * p.t) / (p.cols + 1) < 75 || (p.h - (p.rows + 2) * p.t) / (p.rows + 1) < 70)
    throw Error("These openings are too small. Increase width or height or remove divisions.");
}
function parts(p) {
  let { w, h, d, t, cols, rows, doors, back } = p,
    inner = w - 2 * t,
    depth = d - (doors ? t + 2 : 0) - (back ? t : 0),
    cells = cols + 1,
    cw = Math.floor((inner - t * cols) / cells),
    z = (back ? t : 0) / 2 - (doors ? t + 2 : 0) / 2,
    out = [];
  function add(name, x, y, z, w, h, d, grain, normal) {
    let n = out.length + 1;
    out.push({
      id: String(n).padStart(2, "0"),
      name,
      x,
      y,
      z,
      w,
      h,
      d,
      grain,
      L: grain === "x" ? w : h,
      W: normal === "z" ? (grain === "x" ? h : w) : d,
      normal,
    });
  }
  for (let s of [-1, 1]) {
    add(s < 0 ? "Bottom" : "Top", 0, h / 2 + (s * (h - t)) / 2, z, w, t, depth, "x", "y");
    add(s < 0 ? "Left side" : "Right side", (s * (w - t)) / 2, h / 2, z, t, h - 2 * t, depth, "y", "x");
  }
  for (let i = 1; i < cells; i++)
    add("Divider " + i, -w / 2 + t + i * (cw + t) - t / 2, h / 2, z, t, h - 2 * t, depth, "y", "x");
  for (let i = 0; i < cells; i++) {
    let x = -w / 2 + t + i * (cw + t),
      width = i === cols ? w / 2 - t - x : cw;
    for (let j = 1; j <= rows; j++)
      add(
        "Shelf " + (i + 1) + "." + j,
        x + width / 2,
        t + ((h - 2 * t) * j) / (rows + 1),
        z,
        width,
        t,
        depth,
        "x",
        "y",
      );
    if (doors && (i === 0 || i === cols))
      add("Door " + (i + 1), x + width / 2, h / 2, d / 2 - t / 2, width - 4, h - 2 * t - 4, t, "y", "z");
  }
  if (back) add("Back", 0, h / 2, -d / 2 + t / 2, w, h, t, w >= h ? "x" : "y", "z");
  return out;
}
// Guillotine splitting. Keep the kerf on the waste side and never count a sliver twice.
function nest(p, items, mode = 0) {
  let stock = [],
    miss = [],
    used = 0;
  function sheet(w, h, reuse) {
    return { w, h, reuse, placed: [], free: [{ x: 0, y: 0, w, h }] };
  }
  for (let rem of p.remnants) stock.push(sheet(rem.w, rem.h, true));
  function place(piece, board) {
    let best,
      k = p.kerf;
    for (let [i, r] of board.free.entries())
      for (let flip of p.grain ? [false] : [false, true]) {
        let w = flip ? piece.W : piece.L,
          h = flip ? piece.L : piece.W;
        if (w > r.w || h > r.h) continue;
        let score = r.w * r.h - w * h + Math.min(r.w - w, r.h - h) * 25;
        if (!best || best.score > score) best = { ...r, w, h, i, score, flip };
      }
    if (!best) return false;
    let { i, x, y, w, h, flip } = best,
      r = board.free.splice(i, 1)[0],
      dw = r.w - w - k,
      dh = r.h - h - k;
    let split = mode % 2 ? dw > dh : dw * h > dh * w;
    if (dw > 0) board.free.push({ x: x + w + k, y, w: dw, h: split ? r.h : h });
    if (dh > 0) board.free.push({ x, y: y + h + k, w: split ? w : r.w, h: dh });
    board.placed.push({ x, y, w, h, flip, id: piece.id });
    used += w * h;
    return true;
  }
  const rank = (z) => (mode >= 4 ? z.W : mode >= 2 ? Math.max(z.L, z.W) : z.L * z.W);
  for (let piece of items.slice().sort((a, b) => rank(b) - rank(a))) {
    if (stock.some((s) => place(piece, s))) continue;
    let b = sheet(p.stockW, p.stockH, false);
    if (place(piece, b)) stock.push(b);
    else miss.push(piece);
  }
  stock = stock.filter((b) => b.placed.length);
  let count = stock.filter((b) => !b.reuse).length,
    total = stock.reduce((s, b) => s + b.w * b.h, 0),
    left = stock.flatMap((b) => b.free).sort((a, b) => b.w * b.h - a.w * a.h);
  return {
    stock,
    miss,
    count,
    price: count * p.price,
    util: total ? Math.round((1000 * used) / total) / 10 : 0,
    left,
    used,
  };
}
function bestPlan(p, items) {
  let tries = Array.from({ length: 6 }, (_, i) => nest(p, items, i));
  return tries.sort(
    (a, b) =>
      a.miss.length - b.miss.length ||
      a.count - b.count ||
      b.util - a.util ||
      (b.left[0]?.w || 0) * (b.left[0]?.h || 0) - (a.left[0]?.w || 0) * (a.left[0]?.h || 0),
  )[0];
}
let lightMode = 0,
  room = phoneView() ? 1 : 0,
  showDimensions = !room,
  view,
  panels = [],
  grainCache = new Map(),
  explode = 0,
  doorAngle = 0,
  focusId = "",
  look = 0;
// Separate cross-cut strips share each longitudinal map. Decoding once keeps
// pointer drags independent of the number of large textures on the device.
const timberFiles = ["__ASSET:wood-rift.webp__", "__ASSET:wood-crown.webp__"];
function timber(index) {
  if (grainCache.has(index)) return grainCache.get(index);
  const map = tex(
    drawCanvas(2, 2, (ctx) => {
      ctx.fillStyle = "#cacaca";
      ctx.fillRect(0, 0, 2, 2);
    }),
  );
  map.userData.retain = true;
  grainCache.set(index, map);
  const image = new Image();
  image.onload = () => {
    map.dispose();
    map.image = image;
    map.needsUpdate = true;
    view?.paint();
  };
  image.src = "data:image/webp;base64," + timberFiles[index];
  return map;
}
// Build each board in a single pass. A tight set of edge loops limits
// machining detail to the arrises and the bead runs on the door front.
function boardGeometry(r, p, reeded) {
  const size = [r.w, r.h, r.d],
    half = size.map((s) => s * 0.5),
    round = Math.min(p.t * 0.168, 3.2);
  const axis = "xyz".indexOf(r.grain),
    face = "xyz".indexOf(r.normal),
    wide = 3 - axis - face;
  const pos = [],
    normal = [],
    color = [],
    uv = [],
    idx = [];
  const seed = Number(r.id),
    rand = random(seed * 379 + 9);
  const du = Math.min(size[axis] / 1680, 0.978),
    dv = Math.min(size[wide] / 1120, 0.978);
  const u0 = 0.009 + rand() * (0.982 - du),
    v0 = 0.009 + rand() * (0.982 - dv);
  const margin = Math.min(12, r.w * 0.095);
  const runs = Math.max(4, Math.round((r.w - 2 * margin) / 24));
  const cutWidth = (r.w - 2 * margin) / runs,
    depth = Math.min(4.8, cutWidth * 0.27, p.t * 0.3);
  const smooth = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const pitch = (p.h - 2 * p.t) / (p.rows + 1);
  const rowY = Array.from({ length: p.rows }, (_, i) => p.t + pitch * (i + 1) - r.y);
  const cw = Math.floor((p.w - 2 * p.t - p.cols * p.t) / (p.cols + 1));
  const rowX = Array.from({ length: p.cols }, (_, i) => -p.w * 0.5 + p.t * 0.5 + (cw + p.t) * (i + 1) - r.x);
  function marks(a, carve) {
    const m = half[a],
      run = [-m, -m + round * 0.46, -m + round, m - round, m - round * 0.46, m];
    function add(t) {
      if (Math.abs(t) < m - round - 0.1) run.push(t);
    }
    if (m > 40 && !(carve && a === 0)) {
      for (const s of [-1, 1]) for (const t of [8, 23, 52]) add((m - t) * s);
      for (let i = -2; i <= 2; i++) add(i * m * 0.31);
    }
    if (carve && a === 0) {
      for (let i = 0; i <= runs * 10; i++) add(-m + margin + (cutWidth * i) / 10);
    }
    if (!carve && ((a === 1 && face === 0) || (r.name === "Back" && a !== 2))) {
      for (let center of a === 1 ? rowY : rowX) {
        for (const offset of [-34, -13, 0, 13, 34]) add(center + offset);
      }
    }
    return [...new Set(run)].sort((a, b) => a - b);
  }
  const marksByAxis = [0, 1, 2].map((a) => marks(a, false));
  const isDoor = r.name.startsWith("Door");
  for (let dim = 0; dim < 3; dim++)
    for (let sign of [-1, 1]) {
      const u = (dim + 1) % 3,
        v = (dim + 2) % 3;
      const front = dim === 2 && sign > 0;
      const carve = reeded && front;
      const a = carve ? marks(u, true) : marksByAxis[u],
        b = marksByAxis[v];
      let start = pos.length / 3;
      for (let j = 0; j < b.length; j++)
        for (let i = 0; i < a.length; i++) {
          let q = [0, 0, 0];
          q[dim] = sign * half[dim];
          q[u] = a[i];
          q[v] = b[j];
          const n = [0, 0, 0];
          for (let k = 0; k < 3; k++) n[k] = q[k] - clamp(q[k], -half[k] + round, half[k] - round);
          const length = Math.hypot(...n);
          for (let k = 0; k < 3; k++) {
            n[k] /= length;
            q[k] += n[k] * (round - length);
          }
          const [x, y, z] = q;
          let shade = 1;
          const rim = Math.abs(n[dim]);
          if (carve && Math.abs(x) < half[0] - margin && Math.abs(y) < half[1] - round) {
            const phi = ((x + half[0] - margin) * TAU) / cutWidth;
            const band = (1 - Math.cos(phi)) * 0.5,
              taper = smooth((half[1] - Math.abs(y) - round) / 18);
            const amount = Math.pow(band, 1.54);
            q[2] -= taper * depth * amount;
            const slope = (taper * depth * 1.54 * Math.pow(band, 0.54) * Math.sin(phi) * PI) / cutWidth;
            n[2] = 1 / Math.hypot(slope, 1);
            n[0] = slope * n[2];
            shade *= 1 - 0.58 * taper * amount;
          }
          if (dim === axis) {
            // End grain runs across the actual board width and thickness.
            const s = q[wide] / size[wide] + 0.5;
            uv.push(
              (0.992 - Math.min(0.97, size[wide] / 1680)) * v0 + s * Math.min(0.97, size[wide] / 1680),
              0.053 + q[face] / 1260,
            );
            shade *= 0.86;
          } else {
            const along = q[axis] / size[axis] + 0.5;
            const across = q[wide] / size[wide] + 0.5;
            const roll = dim === wide ? (sign * q[face]) / 1120 : 0;
            uv.push(u0 + du * along, 1 - (8 / 9) * clamp(v0 + dv * across + roll, 0.008, 0.992));
          }
          if (!isDoor) {
            // Occlusion is strongest at shelf intersections and inside the back.
            const dz = z / size[2] + 0.5;
            const seam = (distance, reach) => smooth(Math.max(0, distance) / reach);
            const xNear = half[0] - Math.abs(x),
              yNear = half[1] - Math.abs(y);
            const nearest = (t, centers) =>
              centers.reduce((d, j) => Math.min(d, Math.abs(t - j) - p.t * 0.5), Infinity);
            if (r.name === "Back" && front) {
              const xJoint = Math.min(xNear - p.t, nearest(x, rowX));
              const yJoint = Math.min(yNear - p.t, nearest(y, rowY));
              shade *= 0.39 * (0.42 + 0.58 * seam(xJoint, 73)) * (0.43 + 0.57 * seam(yJoint, 66));
            }
            if (face === 0 && dim === 0 && (r.name.startsWith("Divider") || r.x * sign < 0)) {
              shade *=
                (p.back ? 0.33 + 0.67 * dz : 0.79 + 0.21 * dz) *
                (0.42 + 0.58 * seam(Math.min(yNear, nearest(y, rowY)), 47));
            }
            if (
              face === 1 &&
              dim === 1 &&
              ((r.name !== "Top" && sign > 0) || (r.name !== "Bottom" && sign < 0))
            ) {
              const xJoint = r.name.startsWith("Shelf") ? xNear : Math.min(xNear - p.t, nearest(x, rowX));
              shade *= (p.back ? 0.31 + 0.69 * dz : 0.73 + 0.27 * dz) * (0.4 + 0.6 * seam(xJoint, 52));
            }
          }
          const drift = (-(r.x + x) / p.w) * 0.56 + ((r.y + y) / p.h) * 0.44;
          shade *= (0.79 + 0.33 * smooth(drift + 0.24)) * (0.92 + 0.08 * rim);
          pos.push(...q);
          normal.push(...n);
          color.push(shade, shade * 0.995, shade * 0.983);
          if (i && j) {
            const k = start + j * a.length + i;
            const l = k - a.length;
            if (sign > 0) idx.push(l - 1, l, k, k, k - 1, l - 1);
            else idx.push(l - 1, k, l, k, l - 1, k - 1);
          }
        }
    }
  const geo = new T.BufferGeometry();
  for (const [name, values, itemSize] of [
    ["position", pos, 3],
    ["normal", normal, 3],
    ["color", color, 3],
    ["uv", uv, 2],
  ]) {
    geo.setAttribute(name, new T.Float32BufferAttribute(values, itemSize));
  }
  geo.setIndex(idx);
  return geo;
}
function recalc() {
  let p = active();
  work = parts(p);
  layout = bestPlan(p, work);
  if (!work.some((q) => q.id === focusId)) focusId = "";
}
const roomClearance = () => clamp((view.canvas.clientHeight - 206) / 165, 0, 1);
const roomCrop = () => 0.95 - 0.18 * roomClearance();
function build() {
  if (!view) {
    view = studio($(".viewport"), {
      yaw: room ? 0.34 : 0.64,
      pitch: room ? 0.14 : 0.35,
      hemi: 0.92,
      env: 0.61,
      key: 1.87,
    });
    softboxes(view, true);
    view.sun = northWindow();
    opticalZoom(view);
    touchCamera(view);
    view.onPaint = dimensions;
    // Anchor the assembled cabinet to the floor. Recenter as it comes apart or the viewer zooms in.
    view.beforePaint = (span) => {
      if (!room) return;
      const p = active(),
        k = explode / 100,
        half = p.h * 0.5 + Math.min(345, Math.max(p.w, p.h) * 0.245) * k;
      if (view.roomHeight !== view.canvas.clientHeight) {
        view.roomHeight = view.canvas.clientHeight;
        $(".stage").style.setProperty("--room-y", 100 * roomCrop() + "%");
      }
      const clearance =
        0.179 +
        0.099 * roomClearance() -
        0.034 * Math.sin((doorAngle * PI) / 180) -
        0.14 * Math.max(0, view.pitch - 0.19);
      const floor = (clearance * span) / Math.max(0.75, Math.cos(view.pitch));
      const blend = (1 - k) * clamp(2 - view.zoom, 0, 1) * clamp((1.1 - view.pitch) * 2, 0, 1);
      view.target.y = half + (Math.min(floor, half + span * 0.158) - half) * blend;
    };
    view.renderer.shadowMap.enabled = true;
    view.renderer.shadowMap.type = T.PCFShadowMap;
    view.key.shadow.radius = 3.4;
    view.renderer.shadowMap.autoUpdate = false;
    view.key.castShadow = true;
    view.key.shadow.mapSize.set(2048, 2048);
    view.key.shadow.bias = -0.00023;
    view.key.shadow.normalBias = 1.8;
    view.key.position.set(-2850, 3370, 3960);
    view.scene.add(view.key.target);
    view.orbit((e) => {
      let r = view.canvas.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        { x: (2 * (e.clientX - r.left)) / r.width - 1, y: 1 - (2 * (e.clientY - r.top)) / r.height },
        view.camera,
      );
      let pick = ray.intersectObject(view.root, true).find((i) => i.object.userData.piece);
      select(pick?.object.userData.piece || "");
    });
  }
  let p = active();
  clearGroup(view.root);
  let radius = Math.max(p.w, p.h, p.d) * 1.35;
  Object.assign(view.key.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: 2,
    far: 9500,
  });
  view.key.shadow.camera.updateProjectionMatrix();
  view.key.target.position.y = p.h * 0.32;
  lightRig();
  panels = work.map((part, i) => {
    let { w, h, d, normal, id } = part,
      g = group(view.root),
      isDoor = part.name.startsWith("Door"),
      hinge = isDoor ? (part.x > 0 ? 1 : -1) : 0;
    const map = timber(
      Number((normal === "z" && !p.reeded && p.finish === 1) || part.name === "Top" || part.name === "Back"),
    );
    const tone = new T.Color(["#d49b63", "#874e31", "#f3d6ab", "#484745"][p.finish]).multiplyScalar(
      1.39 + ((i * 7) % 11) / 170,
    );
    const surface = mat(tone, {
      map,
      bumpMap: map,
      bumpScale: 0.14,
      roughness: isDoor ? 0.44 : 0.54,
      vertexColors: true,
    });
    const panel = mesh(g, boardGeometry(part, p, isDoor && p.reeded), surface, (-hinge * w) / 2, 0, 0);

    panel.userData.piece = id;
    panel.castShadow = true;
    panel.receiveShadow = true;
    if (hinge) {
      hardware(g, w, h, d, hinge, id, p.finish);
    }
    if (normal === "x") dowels(g, id, h, d);
    if (normal === "y" && part.name !== "Top") {
      let m = contact(g, w * 0.98, d * 0.75, h / 2 + 0.25, 0.2, 0, -d * 0.08);
      m.scale.x = 0.94;
    }
    return { part, g, panel, hinge };
  });
  contact(view.root, p.w * 1.88, p.d * 2.42, -3, 0.52);
  contact(view.root, p.w * 1.45, p.d * 1.55, -1, 0.65);
  makeShadowMat(radius);
  arrange();
}
function arrange() {
  let p = active(),
    k = explode / 100,
    space = Math.min(345, Math.max(p.w, p.h) * 0.245);
  for (let { part: r, g, hinge, panel } of panels) {
    let lift = (r.y / p.h - 0.5) * space * 2,
      front = r.normal === "z" ? Math.sign(r.z) * space * 1.55 : 0;
    g.position.set(r.x * (1 + 0.39 * k) + (hinge * r.w) / 2, r.y + k * (lift + space), r.z + front * k);
    g.rotation.y = (hinge * doorAngle * PI) / 180;
    panel.castShadow = look === 0;
    {
      const m = panel.material;
      m.emissive.setHex(r.id === focusId ? 0x97510b : 0);
      m.opacity = look === 1 ? 0.43 : 1;
      m.transparent = look === 1;
      m.wireframe = look === 2;
    }
  }
  view.w = (Math.hypot(p.w, p.d) * 1.29 + (doorAngle ? 200 : 0)) * (1 + 0.63 * k);
  view.h = (p.h * 1.31 + Math.hypot(p.w, p.d) * 0.62) * (1 + 0.57 * k) * (phoneView() ? 0.92 : 1);
  if (room) {
    view.h = (p.h + Math.hypot(p.w, p.d) * 0.245) * 1.85 * (1 + 0.65 * k);
    view.w *= 1.045;
  }
  view.target.y = p.h * 0.5 + space * k;
  view.renderer.shadowMap.needsUpdate = true;
  castFloor(k);
  view.paint();
}
function boardSVG(b) {
  return (
    '<svg class="sheet" viewBox="0 0 ' +
    b.w +
    " " +
    b.h +
    '" role="img" aria-label="Cut sheet ' +
    b.w +
    " by " +
    b.h +
    '"><rect width="100%" height="100%" fill="#eeeae0"/>' +
    b.free
      .map(
        (r) =>
          '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#d6d9cf"/>',
      )
      .join("") +
    b.placed
      .map(
        (r) =>
          '<g><rect x="' +
          r.x +
          '" y="' +
          r.y +
          '" width="' +
          r.w +
          '" height="' +
          r.h +
          '" stroke="#5e432d" stroke-width="2" fill="' +
          (focusId === r.id ? "#f8792c" : "#d3aa78") +
          '"/><text x="' +
          (r.x + r.w / 2) +
          '" y="' +
          (r.y + r.h / 2) +
          '" fill="#241e14" text-anchor="middle" font-family="Geist" font-size="' +
          Math.min(92, r.h * 0.46, r.w * 0.32) +
          '">' +
          r.id +
          (r.flip ? " ↑" : " →") +
          "</text></g>",
      )
      .join("") +
    "</svg>"
  );
}
async function pdf() {
  let p = active(),
    doc = await PDFLib.PDFDocument.create(),
    font = await doc.embedFont(PDFLib.StandardFonts.Helvetica),
    page,
    y;
  function text(str, x, t, s = 11) {
    page.drawText(String(str).replace(/[^ -~]/g, "?"), { x, y: t, size: s, font });
  }
  function newPage(title) {
    page = doc.addPage([595, 842]);
    text("OFFCUT   /   " + title, 38, 792, 19);
    text(
      "ALL DIMENSIONS IN MM     /     " +
        p.w +
        " x " +
        p.h +
        " x " +
        p.d +
        "    /    " +
        materials[p.finish][0] +
        "   " +
        p.t +
        " mm",
      38,
      759,
    );
    y = 717;
    text(
      "Planning estimate only. Confirm measurements, grain, joints and hardware before cutting.",
      38,
      28,
      10,
    );
  }
  newPage("Workshop plan");
  text(
    p.name
      .replace(/[^ -~]/g, "")
      .trim()
      .slice(0, 44),
    340,
    793,
    12,
  );
  text(
    "Case with " +
      p.cols +
      " dividers and " +
      p.rows +
      " shelf levels. " +
      (p.back ? "Full back. " : "Open back. ") +
      (p.doors ? "Inset doors, 2 mm reveal." : ""),
    38,
    713,
  );
  text(
    layout.count +
      " new sheets   /   $" +
      layout.price.toFixed(2) +
      "   /   " +
      layout.util +
      "% area used    /    " +
      p.kerf +
      " mm kerf",
    38,
    692,
  );
  text(
    "Stock " +
      p.stockW +
      " x " +
      p.stockH +
      "    /    " +
      (p.grain ? "Grain along stock length" : "Rotation allowed"),
    38,
    670,
  );
  let img = await doc.embedPng(view.canvas.toDataURL()),
    s = Math.min(506 / img.width, 470 / img.height);
  page.drawImage(img, {
    x: (595 - img.width * s) / 2,
    y: 372 - (img.height * s) / 2,
    width: img.width * s,
    height: img.height * s,
  });
  text("Case uses butt joints. Doors and back use the same thickness as the case.", 38, 105);
  if (p.reeded && p.doors)
    text("Reeded fronts shown. Surface detail only. Check routing depth on scrap.", 38, 125);
  text("Allow separately for hardware, trim and finishing. Check wall clearance and stability.", 38, 85);
  newPage("Cut list");
  for (let part of work) {
    if (y < 75) newPage("Cut list continued");
    text(part.id + "   " + part.name, 38, y);
    text(part.L + " x " + part.W + " x " + p.t, 224, y);
    text("Grain along " + part.L, 394, y);
    y -= 20;
  }
  for (let [i, b] of layout.stock.entries()) {
    newPage("Sheet " + (i + 1) + (b.reuse ? "  /  remnant" : "  /  new"));
    text(b.w + " x " + b.h + "   /   Origin at top left. Saw allowance " + p.kerf + " mm.", 38, 721);
    let k = Math.min(510 / b.w, 325 / b.h);
    function rect(r, color) {
      page.drawRectangle({
        x: 40 + r.x * k,
        y: 697 - (r.y + r.h) * k,
        width: r.w * k,
        height: r.h * k,
        color,
        borderWidth: 0.45,
        borderColor: PDFLib.rgb(0.28, 0.23, 0.17),
      });
    }
    rect({ x: 0, y: 0, w: b.w, h: b.h }, PDFLib.rgb(0.92, 0.92, 0.89));
    for (let r of b.placed) {
      rect(r, PDFLib.rgb(0.84, 0.71, 0.54));
      text(
        r.id,
        40 + (r.x + r.w / 2) * k - 5,
        697 - (r.y + r.h / 2) * k - 3,
        Math.min(11, r.w * k * 0.45, r.h * k * 0.6),
      );
    }
    y = 338;
    text("Part       X, Y from origin       Width x height         Grain direction", 38, y);
    y -= 20;
    for (let r of b.placed) {
      if (y < 72) newPage("Sheet " + (i + 1) + " continued");
      text(r.id, 38, y);
      text(r.x + ", " + r.y, 90, y);
      text(r.w + " x " + r.h, 200, y);
      text(r.flip ? "Vertical" : "Horizontal", 340, y);
      y -= 17;
    }
  }
  await media("Offcut.pdf", await doc.saveAsBase64({ dataUri: true }));
}
// Batch turned parts of each alloy. Keep the parent transform for opening
// doors and the original part ID for picking through the hardware.
function combineFittings(g, m, parts, id) {
  let points = [],
    normal = [],
    indices = [];
  for (let geometry of parts) {
    const { position: p, normal: n } = geometry.attributes;
    const start = points.length / 3;
    for (let k = 0; k < p.count; k++) {
      points.push(p.getX(k), p.getY(k), p.getZ(k));
      normal.push(n.getX(k), n.getY(k), n.getZ(k));
    }
    if (geometry.index) for (const i of geometry.index.array) indices.push(start + i);
    else for (let i = 0; i < p.count; i++) indices.push(start + i);
    geometry.dispose();
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  geo.setIndex(indices);
  const obj = mesh(g, geo, m);
  obj.castShadow = true;
  obj.receiveShadow = true;
  obj.userData.piece = id;
}
function dowels(g, id, h, d) {
  const pins = [];
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      pins.push(new T.CylinderGeometry(4, 4, 1.6, 12).translate(0, s * (h / 2 + 0.12), t * (d / 2 - 36)));
    }
  combineFittings(g, mat("#865d39"), pins, id);
}
function hardware(g, w, h, d, hinge, id, finish) {
  const brass = [],
    inset = [],
    steel = [];
  const x = hinge * (Math.min(40, w * 0.28) - w),
    stem = d * 0.5 + 29;
  const L = Math.min(76, h * 0.36);
  const turn = (list, x, y, z, outline) =>
    list.push(
      new T.LatheGeometry(
        outline.map(([r, Y]) => new T.Vector2(r, Y)),
        24,
      ).translate(x, y, z),
    );
  const pin = (list, x, y, z, r, depth) =>
    list.push(new T.CylinderGeometry(r, r, depth, 18).rotateX(PI / 2).translate(x, y, z));
  const block = (list, x, y, z, w, h, d) => list.push(new T.BoxGeometry(w, h, d).translate(x, y, z));
  for (let sign of [-1, 1]) {
    const base = sign * (L - 17);
    pin(inset, x, base, d / 2 - 1, 15, 9);
    pin(brass, x, base, d / 2 + 4.1, 13, 3);
    pin(inset, x, base, d / 2 + 6, 9.3, 1.6);
    pin(brass, x, base, d / 2 + 16, 6.2, 22);
    const cx = -hinge * Math.min(23, w * 0.32),
      cy = sign * (h / 2 - Math.min(86, h * 0.24)),
      cz = -d / 2;
    pin(steel, cx, cy, cz, 17, 5);
    pin(inset, cx, cy, cz - 3, 13, 2);
    block(steel, -hinge * 12, cy, cz - 6, 25, 13, 8);
    block(inset, -hinge * 12, cy, cz - 10, 21, 3, 1);
    for (const t of [-1, 1]) {
      pin(brass, cx, cy + t * 12, cz - 2, 3, 5);
      block(inset, cx, cy + t * 12, cz - 5, 4, 0.7, 1);
    }
    block(steel, -hinge * 3, cy, cz - 6, 4, 22, 6);
    pin(inset, -hinge * 8, cy, cz - 9, 2.3, 5);
    const ring = sign * (L - 5);
    turn(inset, x, ring, stem, [
      [8.5, -3],
      [9.6, -2],
      [9.6, 2],
      [8.5, 3],
    ]);
    turn(brass, x, sign * (L + 0.4), stem, [
      [0, -3.1],
      [8.4, -3.1],
      [9.3, -2],
      [9.3, 2],
      [8.4, 3.1],
      [0, 3.1],
    ]);
  }
  turn(brass, x, 0, stem, [
    [8.6, -L + 4],
    [9.4, -L + 8],
    [9.4, -L + 16],
    [8.6, -L + 23],
    [8.6, L - 23],
    [9.4, L - 16],
    [9.4, L - 8],
    [8.6, L - 4],
  ]);
  combineFittings(
    g,
    mat(finish === 3 ? "#ebcc8f" : "#e4b476", { roughness: 0.245, metalness: 0.73 }),
    brass,
    id,
  );
  combineFittings(g, mat("#36251a", { roughness: 0.43, metalness: 0.43 }), inset, id);
  combineFittings(g, mat("#a99f8d", { roughness: 0.35, metalness: 0.76 }), steel, id);
}
function northWindow() {
  const source = new T.SpotLight(0xfff7eb, 0, 0, 0.46, 1, 2);
  // The soft jamb and narrow mullion project across the assembly in world space.
  source.map = tex(
    drawCanvas(256, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 48, w, h - 48);
      for (const [t, value] of [
        [0, 0],
        [0.2, 0],
        [0.33, 180],
        [0.38, 215],
        [0.411, 150],
        [0.425, 55],
        [0.47, 237],
        [0.525, 248],
        [0.56, 222],
        [0.66, 20],
        [0.7, 55],
        [0.82, 0],
        [1, 0],
      ])
        g.addColorStop(t, "rgb(" + value + "," + value + "," + value + ")");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
  );
  source.target = view.key.target;
  view.scene.add(source);
  return source;
}

function lightRig() {
  let [x, y, z, k, ambient, hue] = [
    [-2850, 3270, 3690, 2.04, 0.68, 0xfffaef],
    [4270, 1890, 3010, 2.71, 0.42, 0xffd09e],
    [-1360, 4580, 2630, 1.28, 1.32, 0xe3eeff],
  ][lightMode];
  if (room === 1) x = Math.abs(x);
  if (room === 2) x = -Math.abs(x);
  view.key.position.set(x, y, z);
  view.key.intensity = k * [0.78, 0.75, 1][lightMode];
  view.sun.position.set(x, y, z);
  view.sun.color.set(hue);
  let distance = view.sun.position.distanceTo(view.sun.target.position);
  view.sun.intensity = [1.7, 2.1, 0][lightMode] * distance * distance;
  view.sun.angle = Math.atan((Math.max(active().w, active().h) * 1.07) / distance);
  view.key.color.set(hue);
  view.hemi.intensity = ambient;
  view.rim.intensity = lightMode === 1 ? 1.6 : 1.03;
  view.scene.environmentIntensity = lightMode === 1 ? 0.36 : 0.54;
  $(".stage").dataset.light = lightMode;
}
function dimensions() {
  let el = $("#drafting");
  if (!el || !view || !view.canvas.clientWidth) return;
  let p = active(),
    w = p.w / 2,
    h = p.h,
    d = p.d / 2;
  let out = "",
    width = view.canvas.clientWidth,
    height = view.canvas.clientHeight;
  if (!showDimensions || explode || doorAngle || view.zoom > 1.15 || view.pitch > 1.2 || width < 290) {
    el.replaceChildren();
    return;
  }
  function line(a, b, label, offset) {
    let [x, y] = project(view, V(...a)),
      [X, Y] = project(view, V(...b)),
      len = Math.hypot(X - x, Y - y);
    if (len < (phoneView() ? 34 : 73)) return;
    let u = -(Y - y) / len,
      v = (X - x) / len,
      k = offset;
    let midX = (x + X) / 2,
      midY = (y + Y) / 2;
    if (a[2] !== b[2] ? v < 0 : (midX - width / 2) * u + (midY - height / 2) * v < 0) k *= -1;
    let dx = u * k,
      dy = v * k,
      lx = midX + dx,
      ly = midY + dy;
    if (lx < 16 || lx > width - 16 || ly < (phoneView() ? 12 : 65) || ly > height - (phoneView() ? 14 : 48))
      return;
    out +=
      '<path d="M' +
      x +
      " " +
      y +
      "l" +
      dx * 1.23 +
      " " +
      dy * 1.23 +
      "M" +
      X +
      " " +
      Y +
      "l" +
      dx * 1.23 +
      " " +
      dy * 1.23 +
      "M" +
      (x + dx) +
      " " +
      (y + dy) +
      "L" +
      (X + dx) +
      " " +
      (Y + dy) +
      '"/><circle cx="' +
      (x + dx) +
      '" cy="' +
      (y + dy) +
      '" r="2"/><circle cx="' +
      (X + dx) +
      '" cy="' +
      (Y + dy) +
      '" r="2"/><text x="' +
      lx +
      '" y="' +
      (ly + 4) +
      '">' +
      label +
      "</text>";
  }
  let sign = Math.cos(view.yaw) >= 0 ? 1 : -1,
    side = Math.sin(view.yaw) >= 0 ? 1 : -1,
    gap = width < 600 ? 16 : 25;
  line([-w, 0, d * sign], [w, 0, d * sign], p.w, gap);
  line([w * side, 0, -d], [w * side, 0, d], p.d, gap);
  line([-w * side, 0, d * sign], [-w * side, h, d * sign], p.h, gap);
  el.innerHTML = out;
}
// Project the assembled panel corners onto the floor. Diffusion grows with height.
function makeShadowMat(radius) {
  let canvas = drawCanvas(512, 512),
    shadow = tex(canvas);
  let floor = mesh(
    view.root,
    new T.PlaneGeometry(radius * 4, radius * 4),
    new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }),
    0,
    -5,
    0,
  );
  floor.rotation.x = -PI / 2;
  view.ground = { canvas, shadow, scale: 128 / radius };
}
function castFloor(k) {
  let { canvas, shadow, scale } = view.ground,
    l = view.key.position.clone().sub(view.key.target.position),
    c = canvas.getContext("2d");
  let lt = (0.55 * l.x) / l.y,
    rt = (0.55 * l.z) / l.y;
  c.clearRect(0, 0, 512, 512);
  view.root.updateMatrixWorld(true);
  function hull(points) {
    let h = [];
    for (let p of points) {
      while (h.length > 1) {
        let a = h.at(-2),
          b = h.at(-1);
        if ((b.x - a.x) * (p.z - a.z) - (p.x - a.x) * (b.z - a.z) > 0) break;
        h.pop();
      }
      h.push(p);
    }
    return h.slice(0, -1);
  }
  c.fillStyle = room === 2 ? "#080c1a" : "#332318";
  let paths = [new Path2D(), new Path2D()];
  for (let { panel, part } of panels) {
    let pts = [];
    for (let x of [-part.w / 2, part.w / 2])
      for (let y of [-part.h / 2, part.h / 2])
        for (let z of [-part.d / 2, part.d / 2]) {
          let p = V(x, y, z).applyMatrix4(panel.matrixWorld);
          pts.push({ x: 256 + scale * (p.x - p.y * lt), z: 256 + scale * (p.z - p.y * rt) });
        }
    pts.sort((a, b) => a.x - b.x || a.z - b.z);
    let order = [...hull(pts), ...hull(pts.reverse())],
      path = paths[panel.parent.position.y > active().h * 0.52 ? 1 : 0];
    path.moveTo(order[0].x, order[0].z);
    for (let o of order) path.lineTo(o.x, o.z);
    path.closePath();
  }
  c.save();
  for (let i = 1; i >= 0; i--) {
    c.filter = "blur(" + ((i ? 8 : 4) + k * 7) + "px)";
    c.globalAlpha = (i ? 0.127 : 0.19) * (1 - 0.64 * k) * (lightMode === 2 ? 0.47 : 1);
    c.fill(paths[i]);
  }
  c.restore();
  // Contact at the bottom rail stays crisp while the distant silhouette is diffused.
  const base = active(),
    w = base.w * scale,
    d = base.d * scale;
  c.save();
  c.globalAlpha = (room ? 0.64 : 0.47) * (1 - k);
  c.filter = "blur(1.45px)";
  c.fillRect(256 - w / 2, 256 - d / 2, w, d);
  c.globalAlpha = (room ? 0.35 : 0.24) * (1 - k);
  c.filter = "blur(3.25px)";
  c.fillRect(255 - w / 2, 255 - d / 2, w + 2, d + 2);
  if (room) {
    c.globalAlpha = 0.32 * (1 - k);
    c.filter = "blur(6px)";
    c.fillRect(256 - w / 2 - 4 - lt * 6, 256 - d / 2 - 3 - rt * 4, w + 8, d + 7);
  }
  c.restore();

  shadow.needsUpdate = true;
}

// The detail viewer shares the assembly's geometry. Only its local material
// and renderer are released when the user returns to the design.
let flipPanel;
function inspectPart() {
  const source = panels.find((item) => item.part.id === focusId);
  if (!source) return;
  const { part: r, g, panel, hinge } = source,
    p = active();
  const sheet = layout.stock.findIndex((b) => b.placed.some((part) => part.id === r.id));
  modal(
    r.id + " · " + r.name,
    '<div class="partPreview"><div class="partStamp">' +
      esc(materials[p.finish][0]) +
      " &nbsp;/&nbsp; " +
      p.t +
      " mm</div></div>" +
      '<div class="row between partTools"><div><h4>' +
      (sheet === -1 ? "Unplaced" : "Sheet " + (sheet + 1)) +
      "</h4><h3>" +
      r.L +
      " × " +
      r.W +
      " mm</h3></div>" +
      btn("flipPart", "Flip over", "RotateCw") +
      "</div><small>Along grain × across grain. Drag to rotate the part.</small>",
    "wide",
  );
  const viewer = studio($(".partPreview"), { pitch: 0.24, yaw: -0.42, hemi: 0.68, key: 2.12, env: 0.64 });
  softboxes(viewer, true);
  const pivot = group(viewer.root);
  const copy = g.clone(true);
  copy.rotation.set(0, 0, 0);
  copy.position.set((hinge * r.w) / 2, 0, 0);
  pivot.add(copy);
  if (r.normal === "y") pivot.rotation.x = PI / 2;
  if (r.normal === "x") pivot.rotation.y = -PI / 2;
  const material = panel.material.clone();
  material.emissive.setHex(0);
  material.transparent = false;
  material.opacity = 1;
  material.wireframe = false;
  copy.children[g.children.indexOf(panel)].material = material;
  copy.children.filter((e) => e.material?.transparent).forEach((e) => (e.visible = false));
  const width = r.normal === "x" ? r.d : r.w,
    height = r.normal === "y" ? r.d : r.h;
  viewer.w = width * 1.24 + 32;
  viewer.h = (height + width * 0.15) * 1.47 + 32;
  viewer.key.position.set(-3, 5, 6);
  viewer.orbit();
  opticalZoom(viewer);
  touchCamera(viewer);
  let epoch = 0;
  viewer.canvas.addEventListener("pointerdown", () => epoch++, true);
  flipPanel = () => {
    const token = ++epoch,
      initial = viewer.yaw;
    return tween(530, (t) => {
      if (token !== epoch || !viewer.canvas.isConnected) return;
      viewer.yaw = initial + t * PI;
      viewer.paint();
    });
  };
  const retire = new MutationObserver(() => {
    if (viewer.canvas.isConnected) return;
    retire.disconnect();
    epoch++;
    flipPanel = null;
    viewer.observer.disconnect();
    viewer.scene.environment.dispose();
    material.dispose();
    viewer.renderer.dispose();
    viewer.renderer.forceContextLoss();
  });
  retire.observe($("#layer"), { subtree: true, childList: true });
  viewer.size();
}
