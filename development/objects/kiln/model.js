const shapes = [
  ["Sora", 202, [52, 68, 79, 85, 84, 76, 56, 38, 35, 39]],
  ["Bowl", 94, [46, 60, 72, 82, 91, 99, 106, 111, 114, 115]],
  ["Carafe", 244, [51, 64, 68, 70, 69, 64, 43, 22, 20, 23]],
  ["Cup", 109, [34, 40, 45, 46, 46, 46, 46, 47, 49, 50]],
  ["Urn", 182, [47, 62, 73, 79, 83, 83, 79, 67, 58, 59]],
  ["Dish", 53, [52, 61, 70, 80, 89, 98, 109, 119, 130, 138]],
];
const finishes = [
  ["Lagoon", "#174a4d", "#96c9b5"],
  ["Shino", "#b34c26", "#ecc59c"],
  ["Oat", "#c9ac85", "#fff5df"],
  ["Indigo", "#1c2948", "#537ba3"],
  ["Lichen", "#657443", "#c8cd86"],
  ["Orchid", "#955569", "#e6acb5"],
];
let view,
  ceramic,
  wheel,
  skin,
  ink,
  turning = false,
  rot = 0;
function vessel(i = 0) {
  let [name, h, r] = shapes[i];
  return {
    name,
    h,
    r: [...r],
    wall: 6,
    flute: i === 0 ? 18 : 0,
    glaze: 0,
    dip: 89,
    drip: 23,
    shine: 83,
    handle: i === 3,
    strokes: [],
    fired: 0,
  };
}
function profile(p, t) {
  let s = clamp(t, 0, 1) * 9,
    i = Math.min(Math.floor(s), 8),
    u = s - i,
    [a, b, c, d] = [-1, 0, 1, 2].map((k) => p.r[clamp(i + k, 0, 9)]);
  return clamp(b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))), 16, 143);
}
function potGeometry(p, n = 144, m = 86) {
  const pos = [],
    uv = [],
    idx = [],
    color = [],
    rows = [];
  function row(t, off = 0, lift = 0, scale = 1) {
    rows.push([t, off, lift, scale]);
  }
  row(0, 0, 0, 0.0001);
  row(0, -5);
  row(0.003, -3.4);
  row(0.009, -3);
  row(0.012, -0.42);
  for (let i = 2; i <= m; i++) row(i / m);
  for (let j = 1; j <= 8; j++)
    row(1, ((Math.cos((j * PI) / 8) - 1) * p.wall) / 2, (Math.sin((j * PI) / 8) * p.wall) / 2);
  for (let i = m - 1; i >= 0; i--) {
    let t = i / m;
    if (t * p.h > p.wall + 1) row(t, -p.wall);
  }
  row(p.wall / p.h, -p.wall - 2);
  row(p.wall / p.h, 0, 0, 0.0001);
  rows.forEach(([t, o, y, k], j) => {
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        a = u * TAU + PI,
        r =
          (profile(p, t) +
            o +
            Math.sin(24 * a) * p.flute * 0.044 * Math.sin(PI * t) +
            (0.17 * Math.sin(92 * t + Math.sin(a) * 0.5) + 0.17 * Math.cos(63 * t + Math.sin(a * 3))) *
              Math.sin(PI * t)) *
          k;
      pos.push(
        Math.sin(a) * r,
        t * p.h + y + Math.pow(t, 8) * (0.49 * Math.sin(a * 3) + 0.31 * Math.sin(a * 6)),
        Math.cos(a) * r,
      );
      uv.push(u, t);
      let occlusion = j > m + 10 ? 0.095 + 0.905 * Math.pow(t, 8) : 0.57 + 0.43 * Math.min(1, t * 8);
      color.push(occlusion, occlusion, occlusion);
      if (i && j) {
        let v = j * (n + 1) + i;
        idx.push(v - n - 2, v - n - 1, v, v - n - 2, v, v - 1);
      }
    }
  });
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  let normals = g.attributes.normal;
  for (let i = 0; i < normals.count; i += n + 1) {
    let a = V()
      .fromBufferAttribute(normals, i)
      .add(V().fromBufferAttribute(normals, i + n))
      .normalize();
    for (let j of [i, i + n]) normals.setXYZ(j, a.x, a.y, a.z);
  }
  return g;
}
const minerals = [
  "data:image/webp;base64,__ASSET:mineral-0.webp__",
  "data:image/webp;base64,__ASSET:mineral-1.webp__",
  "data:image/webp;base64,__ASSET:mineral-2.webp__",
  "data:image/webp;base64,__ASSET:mineral-3.webp__",
  "data:image/webp;base64,__ASSET:mineral-4.webp__",
  "data:image/webp;base64,__ASSET:mineral-5.webp__",
  "data:image/webp;base64,__ASSET:mineral-6.webp__",
];
const deposits = new Map(),
  pending = new Map();
let topography;
function oxide(i) {
  if (deposits.has(i)) return Promise.resolve(deposits.get(i));
  if (pending.has(i)) return pending.get(i);
  const work = imageOf(minerals[i])
    .then((img) => {
      deposits.set(i, img);
      while (deposits.size > 2) {
        const key = [...deposits.keys()].find((k) => k !== state?.p?.glaze && k !== i);
        if (key == null) break;
        deposits.delete(key);
      }
      return img;
    })
    .finally(() => pending.delete(i));
  pending.set(i, work);
  return work;
}
function impress(g, p) {
  const y = 310,
    col = p.motifInk || "#fdebd1";
  g.save();
  g.fillStyle = g.strokeStyle = col;
  g.globalAlpha = 0.86;
  g.lineWidth = 1.7;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (p.motif === 1) {
    for (let x = 0; x < 1024; x += 64) {
      g.save();
      g.translate(x + 32, y);
      g.beginPath();
      g.moveTo(-14, 24);
      g.quadraticCurveTo(5, -3, 10, -35);
      g.stroke();
      for (let i = 0; i < 5; i++) {
        g.save();
        g.translate(-10 + i * 4.3, 18 - i * 11);
        g.rotate((i % 2 ? 0.68 : -0.7) + 0.25);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(-9, -8, 0, -25);
        g.quadraticCurveTo(7, -11, 0, 0);
        g.fill();
        g.restore();
      }
      g.restore();
    }
  } else if (p.motif === 2) {
    for (let j = -2; j <= 2; j++) {
      g.beginPath();
      for (let x = 0; x <= 1024; x++)
        g.lineTo(x, y + j * 7 + 13 * Math.sin((TAU * x) / 128 + j * 0.6) + 5 * Math.sin((TAU * x) / 64));
      g.stroke();
    }
  } else if (p.motif === 3) {
    for (let i of [-1, 1]) {
      g.fillRect(0, y + i * 19, 1024, 2);
      g.fillRect(0, y + i * 24, 1024, 1);
    }
    for (let x = 0; x < 1024; x += 32) {
      g.beginPath();
      g.moveTo(x + 4, y);
      g.lineTo(x + 16, y - 13);
      g.lineTo(x + 28, y);
      g.lineTo(x + 16, y + 13);
      g.closePath();
      g.stroke();
      g.beginPath();
      g.arc(x + 16, y, 3.5, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}
function glaze(p, preview = false) {
  const img = deposits.get(p.glaze),
    w = preview ? 768 : 2048,
    h = w / 2;
  if (!img)
    oxide(p.glaze)
      .then(() => {
        if (view && state.p.glaze === p.glaze && !dragging) refine();
      })
      .catch(() => notify("Material preview unavailable"));
  const c = drawCanvas(w, h),
    depth = drawCanvas(w / 2, h / 2),
    rough = drawCanvas(w / 2, h / 2);
  const g = c.getContext("2d"),
    relief = depth.getContext("2d"),
    mask = rough.getContext("2d");
  g.scale(w / 1024, w / 1024);
  for (let ctx of [relief, mask]) ctx.scale(w / 2048, w / 2048);
  g.fillStyle = "#a46d4c";
  g.fillRect(0, 0, 1024, 512);
  if (topography) {
    relief.drawImage(topography, 0, 0, 1024, 512);
    g.save();
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = 0.39;
    g.drawImage(topography, 0, 0, 1024, 512);
    g.restore();
  }
  const outline = new Path2D();
  outline.moveTo(0, -4);
  for (let x = 0; x <= 1024; x++) {
    let a = (TAU * x) / 1024;
    let y =
      p.dip === 0
        ? -3
        : p.dip === 100
          ? 518
          : 5.12 * p.dip +
            3 * Math.cos(5 * a) +
            0.241 *
              p.drip *
              (Math.sin(9 * a) +
                2.5 * Math.pow(0.5 + 0.5 * Math.cos(16 * a + 1.3 * Math.sin(7 * a)), 10) +
                0.33 * Math.sin(29 * a) +
                0.14 * Math.cos(54 * a));
    outline.lineTo(x, y);
  }
  outline.lineTo(1024, -4);
  outline.closePath();
  mask.fillStyle = "#fafafa";
  mask.fillRect(0, 0, 1024, 512);
  mask.fillStyle =
    "rgb(" +
    Array(3)
      .fill(225 - p.shine * 1.81)
      .join(",") +
    ")";
  mask.fill(outline);
  relief.strokeStyle = "#f8f8f8";
  relief.lineWidth = 2;
  relief.stroke(outline);
  g.save();
  g.clip(outline);
  if (img) {
    // Offset the tile after firing. The wrap keeps the silk-screened seam continuous.
    let dx = p.fired % 1024;
    g.drawImage(img, -dx, 0, 1024, 512);
    if (dx) g.drawImage(img, 1024 - dx, 0, 1024, 512);
  } else {
    g.fillStyle = finishes[p.glaze][1];
    g.fillRect(0, 0, 1024, 512);
  }
  let lip = g.createLinearGradient(0, 0, 0, 23);
  lip.addColorStop(0, "#401d0a");
  lip.addColorStop(0.09, "#845126");
  lip.addColorStop(0.22, "#d9a564a8");
  lip.addColorStop(0.5, "#ffedca45");
  lip.addColorStop(1, "#ffeedd00");
  g.fillStyle = lip;
  g.fillRect(0, 0, 1024, 24);
  g.strokeStyle = "#1b121586";
  g.lineWidth = 5;
  g.stroke(outline);
  if (p.fired && topography) {
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = 0.18;
    g.drawImage(topography, 0, 0, 1024, 512);
  }
  g.restore();
  const rng = random(440 + p.fired);
  for (let j = 0; j < (preview ? 50 : 660); j++) {
    let y = rng() * 512;
    g.fillStyle = rng() > 0.45 ? "#51281a09" : "#fff8e00c";
    g.fillRect(rng() * 1024, y, rng() * 620, 0.35 + rng() * 0.81);
  }
  if (p.motif) impress(g, p);
  for (let [x, y, color, size] of p.strokes) {
    g.fillStyle = color;
    for (let o of [-1, 0, 1]) {
      g.beginPath();
      g.ellipse((x + o) * 1024, (1 - y) * 512, size, size * 1.24, 0, 0, TAU);
      g.fill();
    }
  }
  let surface = tex(c),
    bump = new T.CanvasTexture(depth),
    micro = new T.CanvasTexture(rough);
  return new T.MeshPhysicalMaterial({
    vertexColors: true,
    clearcoat: 0.29,
    clearcoatRoughness: 0.57,
    clearcoatRoughnessMap: micro,
    roughnessMap: micro,
    map: surface,
    bumpMap: bump,
    bumpScale: 1.09,
    roughness: 0.94,
    metalness: 0.008,
    envMapIntensity: 0.76,
  });
}
function makePot(p, material, n, m) {
  let g = new T.Group();
  mesh(g, potGeometry(p, n, m), material);
  if (p.handle) {
    let a = profile(p, 0.78) - 2,
      b = profile(p, 0.25) - 2,
      r = Math.max(...p.r);
    let handle = tube(
      g,
      [
        [a, 0.78 * p.h, 0],
        [r + 24, p.h * 0.795, 0],
        [r + 39, p.h * 0.65, 0],
        [r + 32, p.h * 0.44, 0],
        [b + 10, p.h * 0.27, 0],
        [b, p.h * 0.25, 0],
      ],
      Math.max(5, p.wall * 0.92),
      material,
    );
    let attrs = handle.geometry.attributes;
    handle.geometry.setAttribute(
      "color",
      new T.Float32BufferAttribute(new Float32Array(attrs.position.count * 3).fill(0.98), 3),
    );
    for (let j = 0; j < attrs.uv.count; j++)
      attrs.uv.setY(j, clamp(attrs.position.getY(j) / p.h, 0.01, 0.99));
  }
  return g;
}
function wheelModel() {
  wheel = group(view.root);
  let wood = tex(
    drawCanvas(512, 512, (c, w, h) => {
      c.fillStyle = "#997151";
      c.fillRect(0, 0, w, h);
      let r = random();
      for (let i = 0; i < 2150; i++) {
        let y = r() * 517;
        c.strokeStyle = r() < 0.55 ? "#4f250c22" : "#ffeaca26";
        c.beginPath();
        for (let x = 0; x < 560; x += 24)
          c.lineTo(x, y + 3 * Math.sin(0.013 * x + y * 0.018) + 0.52 * Math.sin(x * 0.024 + y * 0.18));
        c.stroke();
      }
      for (let i = 0; i < 260; i++) {
        c.beginPath();
        c.strokeStyle = r() < 0.35 ? "#44230c24" : "#fffada20";
        c.arc(247, 255, r() * 370, 0, TAU);
        c.stroke();
      }
    }),
  );
  for (let [r, h, y, color] of [
    [145, 14, -7.5, "#ffffff"],
    [144, 3, -16, "#b38851"],
    [141, 3, -19, "#473427"],
    [139, 12, -26, "#59311e"],
    [136, 2, -33, "#322116"],
    [123, 11, -37, "#493526"],
  ])
    mesh(
      wheel,
      new T.CylinderGeometry(r, r, h, 128),
      mat(color, { map: color === "#ffffff" ? wood : null }),
      0,
      y,
      0,
    );
  // Batch all wheel graduations into one draw call.
  const ticks = new T.InstancedMesh(new T.BoxGeometry(0.56, 0.34, 1), mat("#513121"), 144);
  for (let i = 0; i < 144; i++) {
    const a = (TAU * i) / 144,
      sz = i % 12 === 0 ? 9 : i % 3 === 0 ? 5 : 2.4;
    const m = new T.Matrix4().makeRotationY(a).scale(V(1, 1, sz));
    m.setPosition(Math.sin(a) * (140 - sz / 2), -0.48, Math.cos(a) * (140 - sz / 2));
    ticks.setMatrixAt(i, m);
  }
  wheel.add(ticks);
  for (let [r, y, t, col] of [
    [144, -1, 0.92, "#e0b084"],
    [144, -14, 1.4, "#9e754e"],
    [141, -18, 1.1, "#e4b76b"],
    [138, -23, 0.58, "#442519"],
    [138, -30, 0.76, "#3f2620"],
  ])
    mesh(
      wheel,
      new T.TorusGeometry(r, t, 8, 180),
      mat(col, { metalness: y === -18 ? 0.85 : 0.07, roughness: 0.33 }),
      0,
      y,
      0,
    ).rotation.x = PI / 2;
  for (let n of wheel.children) n.receiveShadow = true;
  for (let r of [64, 87, 115, 130, 139, 142])
    mesh(wheel, new T.TorusGeometry(r, 0.55, 8, 144), mat("#674732"), 0, -0.4, 0).rotation.x = PI / 2;
  contact(wheel, 515, 410, -43, 0.67, 47, -19);
  const podium = (view.podium = group(view.root));
  // Turned basalt with one recessed brass fillet.
  const grain = new T.CanvasTexture(
    drawCanvas(512, 512, (ctx, w, h) => {
      const noise = random(2223),
        d = ctx.createImageData(w, h);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = 70 + noise() * 135 + (noise() > 0.992 ? 40 : 0);
        d.data.set([v, v, v, 255], i);
      }
      ctx.putImageData(d, 0, 0);
    }),
  );
  for (const [r, h, y, brass] of [
    [135, 8, -4.4, false],
    [134, 1.3, -9, true],
    [133, 18, -18.8, false],
  ]) {
    const surface = brass
      ? mat("#ebbb73", { metalness: 0.82, roughness: 0.28 })
      : mat("#443b35", { map: grain, roughness: 0.71, bumpMap: grain, bumpScale: 0.45 });
    mesh(podium, new T.CylinderGeometry(r, r, h, 192), surface, 0, y, 0).receiveShadow = true;
  }
  mesh(podium, new T.TorusGeometry(134.4, 0.56, 8, 192), mat("#786a59"), 0, -0.65, 0).rotation.x = PI / 2;
  contact(podium, 475, 415, -28, 0.93, 10, -12);
  contact(podium, 315, 324, -27.9, 0.98);
  contact(wheel, 370, 348, -42, 0.84);
}
function refine(recoat = true, preview = false) {
  let p = state.p;
  if (ceramic) {
    view.root.remove(ceramic);
    if (!recoat) ceramic.children.filter((c) => c.material === skin).forEach((c) => (c.material = null));
    clearGroup(ceramic);
  }
  if (recoat) skin = glaze(p, preview);
  ceramic = preview ? makePot(p, skin, 96, 54) : makePot(p, skin, 192, 104);
  contact(ceramic, p.r[0] * 3.28, p.r[0] * 3.28, -0.3, 0.94);
  view.root.add(ceramic);
  for (let n of ceramic.children) if (n.material === skin) n.castShadow = n.receiveShadow = true;
  ceramic.rotation.y = rot;
  view.w = 388;
  view.h = Math.max(345, p.h + 198);
  view.target.y = p.h * 0.48 - 19;
  if (view.podium.visible) {
    const radius = Math.max(...p.r) + (p.handle ? 45 : 0);
    view.w = Math.max(314, radius * 2.22);
    view.h = Math.max(287, p.h + 116) * 1.25;
    view.target.y = p.h * 0.46 - 17;
  }
  view.paint();
  measure();
}
function loop() {
  if (!turning) return;
  rot += 0.013;
  wheel.rotation.y = rot;
  ceramic.rotation.y = rot;
  view.paint();
  requestAnimationFrame(loop);
}
function potteryObj() {
  let g = makePot(state.p, mat("#ccc"), 64, 38),
    lines = ["# Kiln | millimetres"],
    offset = 1;
  for (let m of g.children) {
    let {
      index,
      attributes: { position: v },
    } = m.geometry;
    for (let i = 0; i < v.count; i++)
      lines.push("v " + [v.getX(i), v.getY(i), v.getZ(i)].map((x) => x.toFixed(3)).join(" "));
    for (let i = 0; i < index.count; i += 3)
      lines.push("f " + [0, 1, 2].map((j) => index.getX(i + j) + offset).join(" "));
    offset += v.count;
  }
  clearGroup(g);
  return lines.join("\n");
}
