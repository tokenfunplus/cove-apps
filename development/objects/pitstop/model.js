const paints = ["#fe642b", "#b4c5bc", "#dde2ea", "#3b73cd", "#9c1426", "#254e48", "#323538", "#deac49"];
let view,
  car,
  night = false;
// Mirror the ceiling panels, long side rails and soft boxes in linear HDR.
// Reuse the environment while paint, vehicle or plate changes.
function garageRig(view, night) {
  if (view.rigNight === night) return;
  const w = 512,
    h = 256,
    data = new Uint16Array(w * h * 4);
  const smooth = (x) => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const band = (x, center, radius, feather) =>
    smooth((radius + feather - Math.abs(x - center)) / (2 * feather));
  const ceiling = night ? [0.427, 0.635, 0.943] : [1, 0.975, 0.94],
    rail = night ? [0.076, 0.735, 1] : [1, 0.601, 0.283],
    front = night ? [0.72, 0.87, 1] : [1, 0.977, 0.93],
    rear = night ? [1, 0.066, 0.016] : [1, 0.66, 0.42];
  const azimuth = Array.from({ length: w }, (_, i) => {
    const u = (i + 0.5) / w,
      dx = Math.cos((u - 0.5) * TAU),
      side = Math.abs(Math.sin((u - 0.5) * TAU));
    return {
      dx,
      side,
      wall: 0.48 + 0.52 * Math.cos(u * TAU * 4) ** 2,
      rail: 0.36 + 0.64 * side,
      horizon: (0.41 + 0.59 * side) * band(dx, 0.31, 0.78, 0.12),
      column: band(dx, 0.078, 0.038, 0.026),
      head: band(u, 0.459, 0.022, 0.012),
      headSide: band(u, 0.667, 0.041, 0.014),
      tail: band(u, 0.109, 0.017, 0.012),
      tailSide: band(u, 0.904, 0.042, 0.021),
    };
  });
  const one = T.DataUtils.toHalfFloat(1);
  for (let j = 0; j < h; j++) {
    const v = (j + 0.5) / h,
      height = Math.tan((v - 0.5) * PI);
    const ambient = 0.053 + 0.21 * smooth((v - 0.5) / 0.32) + 0.105 * band(v, 0.856, 0.122, 0.065);
    const wall = 0.245 * band(v, 0.647, 0.095, 0.052),
      floor = 0.23 * band(v, 0.356, 0.079, 0.063);
    const strips = band(v, 0.545, 0.009, 0.006) * (night ? 4.21 : 1.57),
      column = band(v, 0.592, 0.094, 0.042) * 1.92;
    const horizon = band(v, 0.602, 0.007, 0.004) * (night ? 1.9 : 2.37);
    const head = band(v, 0.634, 0.161, 0.031),
      headSide = band(v, 0.575, 0.066, 0.028);
    const tail = band(v, 0.578, 0.131, 0.021),
      tailSide = band(v, 0.577, 0.061, 0.037);
    for (let i = 0; i < w; i++) {
      const a = azimuth[i],
        offset = (j * w + i) * 4;
      let panels = 0;
      if (height > 0) {
        const x = a.dx / height,
          z = a.side / height;
        const seam = band(Math.abs(x % 1.12), 0.56, 0.057, 0.021);
        panels =
          band(z, 0.86, 0.295, 0.026) * band(x, 0, 3.24, 0.31) * (1 - 0.927 * seam) * (night ? 2.754 : 4.002);
      }
      const studio = ambient + floor * (0.48 + 0.52 * a.side) + panels + wall * a.wall;
      const line = strips * a.rail + column * a.column;
      const key = horizon * a.horizon + (head * a.head + headSide * a.headSide) * (night ? 2.4 : 3.14);
      const rim = (tail * a.tail + tailSide * a.tailSide) * (night ? 1.82 : 1.64);
      for (let k = 0; k < 3; k++)
        data[offset + k] = T.DataUtils.toHalfFloat(
          ceiling[k] * studio + rail[k] * line + front[k] * key + rear[k] * rim,
        );
      data[offset + 3] = one;
    }
  }
  const env = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType);
  // clearGroup() disposes maps on individual materials. Only a lighting change retires this one.
  env.userData.retain = true;
  env.mapping = T.EquirectangularReflectionMapping;
  env.magFilter = env.minFilter = T.LinearFilter;
  env.needsUpdate = true;
  view.scene.environment?.dispose();
  view.scene.environment = env;
  view.rigNight = night;
  view.renderer.toneMapping = T.ACESFilmicToneMapping;
  view.renderer.toneMappingExposure = night ? 1.109 : 0.899;
}

function buildVehicle(v) {
  if (!view) {
    view = studio($(".stage"), { pitch: 0.246, yaw: 0.729, env: 0.86, key: 2.3, rim: 2.75 });

    opticalZoom(view);
    touchCamera(view);
    view.canvas.addEventListener("pointerdown", () => {
      presetSerial++;
      markCamera("");
    });
    shadows(view, 3.5, 0.45, 0.004);
    view.orbit((e) => {
      let b = view.canvas.getBoundingClientRect(),
        r = new T.Raycaster();
      r.setFromCamera(
        { x: (2 * (e.clientX - b.left)) / b.width - 1, y: 1 - (2 * (e.clientY - b.top)) / b.height },
        view.camera,
      );
      let p = r.intersectObject(car, true)[0]?.object;
      if (!p) return;
      while (p && !p.userData.link) p = p.parent;
      run(p?.userData.link || "custom");
    });
  }
  const switched = view.carId !== v.id || view.type !== v.type || view.body !== v.body;
  // Expense edits and tab changes do not change any meshes.
  const surfaceKey = JSON.stringify([v.paint, v.plate, night]);
  if (!switched && view.surfaceKey === surfaceKey) {
    view.size();
    return;
  }
  view.surfaceKey = surfaceKey;
  view.carId = v.id;
  view.type = v.type;
  view.body = v.body;
  if (switched) {
    view.yaw = 0.729;
    view.pitch = 0.246;
    view.zoom = 1;
    presetSerial++;
    markCamera("home");
  }
  garageRig(view, night);
  if (car) clearGroup(view.root);
  car = group(view.root);
  const bike = v.type !== "Car",
    pedal = v.type === "Bicycle",
    body = new T.MeshPhysicalMaterial({
      color: paints[v.paint],
      roughness: 0.217,
      clearcoat: 1,
      clearcoatRoughness: 0.085,
      metalness: 0.591,
    }),
    carbon = mat("#15171a", { roughness: 0.54 }),
    black = mat("#0a0c0d"),
    rim = mat("#999b9b", { metalness: 0.84, roughness: 0.22 }),
    steel = mat("#585d61", { metalness: 0.72 }),
    rubber = mat("#17181a", { roughness: 0.93 }),
    glass = new T.MeshPhysicalMaterial({
      color: "#0b1d29",
      transparent: true,
      opacity: 0.742,
      depthWrite: false,
      forceSinglePass: true,
      metalness: 0.384,
      roughness: 0.108,
      clearcoat: 0.659,
      clearcoatRoughness: 0.129,
      envMapIntensity: night ? 0.496 : 0.334,
      envMap: view.scene.environment,
    }),
    amber = mat("#ff831c", { emissive: 0xff6500, emissiveIntensity: night ? 0.36 : 0.32 }),
    white = mat("#f0f9ff", { emissive: night ? 0xe2f6ff : 0xfff9eb, emissiveIntensity: night ? 3.4 : 0.74 }),
    red = mat("#d9101c", { emissive: 0xff0206, emissiveIntensity: night ? 1.1 : 0.23 });
  const tor = (g, m, x, y, z, r, t) =>
      mesh(g, new T.TorusGeometry(r, t, r < 0.095 ? 6 : 12, r < 0.095 ? 32 : 68), m, x, y, z),
    disc = (g, m, x, y, z, r, t) => {
      let a = mesh(g, new T.CylinderGeometry(r, r, t, 48), m, x, y, z);
      a.rotation.x = PI / 2;
      return a;
    };
  function wheel(x, z, s) {
    let g = group(car, x, 0.383, z);
    g.userData.link = "tires";
    if (pedal) tor(g, rubber, 0, 0, 0, 0.361, 0.023);
    else {
      tor(g, rubber, 0, 0, 0, 0.302, 0.081);
      for (let j = -2; j <= 2; j++) {
        let r = 0.383 - 0.0056 * j * j;
        tor(g, black, 0, 0, j * 0.024, r, 0.004);
      }
      for (let i = 0; i < 54; i++) {
        let a = (i * TAU) / 54;
        for (let l of [-1, 1]) {
          let o = box(
            g,
            rubber,
            Math.sin(a) * 0.375,
            Math.cos(a) * 0.375,
            l * (bike ? 0.022 : 0.044),
            0.016,
            0.015,
            0.064,
          );
          o.rotation.z = -a;
          o.rotateY(l * 0.39);
        }
      }
    }
    let dz = 0.025,
      R = pedal ? 0.332 : 0.252;
    tor(g, rim, 0, 0, dz, R, 0.013);
    if (!pedal) {
      tor(g, carbon, 0, 0, dz - s * 0.007, R + 0.033, 0.026);
      tor(g, rubber, 0, 0, dz - s * 0.021, R + 0.067, 0.012);
      for (let i = 0; i < 25; i++) {
        let a = (i * TAU) / 25;
        disc(g, black, 0.161 * Math.sin(a), 0.161 * Math.cos(a), dz - s * 0.04, 0.006, 0.004);
      }
      for (let i = 0; i < 5; i++) {
        let a = (i * TAU) / 5;
        for (let side of [-1, 1]) {
          let spoke = box(
            g,
            rim,
            0.143 * Math.sin(a + side * 0.136),
            0.143 * Math.cos(a + side * 0.136),
            dz + s * 0.012,
            0.021,
            0.19,
            0.022,
            0.004,
          );
          spoke.rotation.z = -a - side * 0.25;
          spoke.rotateX(s * 0.103);
        }
      }
    }
    tor(g, steel, 0, 0, dz, R - 0.019, 0.011);
    if (!pedal) {
      disc(g, steel, 0, 0, dz - s * 0.055, 0.207, 0.026);
      box(g, amber, -0.17, 0, dz - s * 0.032, 0.065, 0.158, 0.04, 0.02);
      for (let r of [0.13, 0.18]) tor(g, rim, 0, 0, dz - s * 0.04, r, 0.004);
    }
    for (let i = 0; i < (pedal ? 22 : 5); i++) {
      let a = (i * TAU) / (pedal ? 22 : 5);
      box(
        g,
        pedal ? rim : steel,
        Math.sin(a) * R * 0.49,
        Math.cos(a) * R * 0.49,
        dz,
        pedal ? 0.006 : 0.029,
        R,
        0.014,
      ).rotation.z = -a + 0.08;
    }
    disc(g, carbon, 0, 0, dz, 0.069, 0.048);
    disc(g, body, 0, 0, dz + s * 0.024, 0.038, 0.018);
    for (let i = 0; i < 5; i++)
      disc(
        g,
        rim,
        0.051 * Math.sin((i * TAU) / 5),
        0.051 * Math.cos((i * TAU) / 5),
        dz + s * 0.027,
        0.009,
        0.01,
      );
  }
  function patch(g, material, rows) {
    let a = [],
      uv = [],
      indices = [],
      n = rows[0].length;
    rows.forEach((row, j) =>
      row.forEach((v, i) => {
        a.push(...v);
        uv.push(i / (n - 1), j / (rows.length - 1));
        let k = j * n + i;
        if (i && j) indices.push(k - n - 1, k - n, k, k - n - 1, k, k - 1);
      }),
    );
    let geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    material.side = T.DoubleSide;
    return mesh(g, geom, material);
  }
  function plate(x, y) {
    let map = tex(
      drawCanvas(512, 136, (c, w, h) => {
        const enamel = c.createLinearGradient(0, 0, 0, h);
        enamel.addColorStop(0, "#b1aaa1");
        enamel.addColorStop(0.164, "#fff8e5");
        enamel.addColorStop(0.896, "#eee6d2");
        enamel.addColorStop(1, "#b2aba4");
        c.fillStyle = enamel;
        c.fillRect(0, 0, w, h);
        c.lineWidth = 3;
        c.strokeStyle = "#242727";
        c.strokeRect(8, 8, w - 16, h - 16);
        for (let z of [29, 483]) {
          c.fillStyle = "#fdfde7";
          c.beginPath();
          c.arc(z, 68, 9, 0, TAU);
          c.fill();
          c.fillStyle = "#343533";
          c.beginPath();
          c.arc(z, 67, 8, 0, TAU);
          c.fill();
          c.fillStyle = "#97968a";
          c.fillRect(z - 5, 66, 10, 2);
        }
        c.fillStyle = "#191f21";
        c.font = "700 86px ui-monospace, Menlo, monospace";
        c.textAlign = "center";
        c.fillText(v.plate || "PITSTOP", w / 2, 99, w - 86);
      }),
    );
    let p = mesh(car, new T.PlaneGeometry(0.5, 0.129), mat("#fff", { map }), x, y, 0);
    p.rotation.y = (Math.sign(x) * PI) / 2;
  }
  // Keep the rolling gear independently pickable while merging static trim by material.
  function batchStatics() {
    car.updateMatrixWorld(true);
    let batches = new Map();
    car.traverse((m) => {
      if (!m.isMesh || m.material.transparent || m.geometry.type === "PlaneGeometry") return;
      let isWheel = !!m.parent.userData.link;
      let key = m.material.id + "-" + isWheel,
        entry = batches.get(key);
      if (!entry)
        batches.set(key, (entry = { material: m.material, meshes: [], count: 0, indices: 0, isWheel }));
      entry.count += m.geometry.attributes.position.count;
      entry.indices += m.geometry.index?.count ?? m.geometry.attributes.position.count;
      entry.meshes.push(m);
    });
    for (const { meshes, count, indices, material, isWheel } of batches.values()) {
      if (meshes.length < 2) continue;
      const pos = new Float32Array(count * 3),
        normals = new Float32Array(count * 3),
        uv = new Float32Array(count * 2),
        ids = count > 65534 ? new Uint32Array(indices) : new Uint16Array(indices);
      let i = 0,
        k = 0;
      for (let m of meshes) {
        const geo = m.geometry;
        geo.applyMatrix4(m.matrixWorld);
        pos.set(geo.attributes.position.array, i * 3);
        normals.set(geo.attributes.normal.array, i * 3);
        if (geo.attributes.uv) uv.set(geo.attributes.uv.array, i * 2);
        if (geo.index) for (let j of geo.index.array) ids[k++] = j + i;
        else for (let j = 0; j < geo.attributes.position.count; j++) ids[k++] = j + i;
        i += geo.attributes.position.count;
        m.parent.remove(m);
        geo.dispose();
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.BufferAttribute(pos, 3));
      geometry.setAttribute("normal", new T.BufferAttribute(normals, 3));
      geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
      geometry.setIndex(new T.BufferAttribute(ids, 1));
      let surface = mesh(car, geometry, material);
      if (isWheel) surface.userData.link = "tires";
    }
  }
  const satin = mat("#7b8589", { metalness: 0.9, roughness: 0.29 }),
    bright = mat("#d5d6d2", { metalness: 0.82, roughness: 0.195 }),
    darkMetal = mat("#32383d", { metalness: 0.74, roughness: 0.31 });
  const series = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
  const bulb = (p, m, x, y, z, w, h, d) => {
    const b = mesh(p, new T.SphereGeometry(1, w < 0.076 ? 14 : 22, w < 0.076 ? 9 : 14), m, x, y, z);
    b.scale.set(w, h, d);
    return b;
  };
  function smallBox(g, m, x, y, z, w, h, d, r) {
    // Round the edges without adding subdivisions across the flat centers.
    const geom = new T.BoxGeometry(w, h, d, 5, 5, 5),
      positions = geom.attributes.position,
      normals = geom.attributes.normal;
    r = Math.min(r, 0.499 * w, 0.499 * h, 0.499 * d);
    const low = V(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < positions.count; i++) {
      let corner = V().fromBufferAttribute(positions, i);
      let p = V(Math.sign(corner.x) * low.x, Math.sign(corner.y) * low.y, Math.sign(corner.z) * low.z);
      corner.set(corner.x / w, corner.y / h, corner.z / d);
      for (let axis of ["x", "y", "z"])
        corner[axis] = Math.sign(corner[axis]) * Math.max(0, Math.abs(corner[axis]) - 0.101);
      corner.normalize();
      p.addScaledVector(corner, r);
      positions.setXYZ(i, p.x, p.y, p.z);
      normals.setXYZ(i, corner.x, corner.y, corner.z);
    }
    return mesh(g, geom, m, x, y, z);
  }
  function stroke(g, points, m, r = 0.003) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    return mesh(g, new T.TubeGeometry(curve, Math.max(points.length, 8), r, 6, false), m);
  }
  const projector = mat("#244661", {
    metalness: 0.77,
    roughness: 0.103,
    emissive: 0x204d73,
    emissiveIntensity: 0.221,
  });
  const crystal = mat("#6588a6", {
    transparent: true,
    opacity: 0.218,
    depthWrite: false,
    roughness: 0.06,
    metalness: 0.47,
    envMap: view.scene.environment,
    envMapIntensity: 1.48,
  });
  function glassLamp(g, x, y, z, angle, radius) {
    const cluster = group(g, x, y, z);
    cluster.rotation.y = PI / 2;
    cluster.rotateX(-angle);
    cluster.scale.setScalar(radius);
    const ring = (material, level, r, t) =>
      mesh(cluster, new T.TorusGeometry(r, t, 7, 48), material, 0, 0, level);
    const layer = (m, level, r, d) => disc(cluster, m, 0, 0, level, r, d);
    layer(body, -0.236, 1.139, 0.413);
    layer(carbon, -0.127, 1.113, 0.331);
    ring(bright, -0.021, 1.069, 0.051);
    ring(black, 0.061, 0.985, 0.084);
    ring(satin, 0.137, 0.925, 0.028);
    ring(white, 0.148, 0.841, 0.067);
    layer(darkMetal, 0.041, 0.81, 0.051);
    // Cut reflector facets around a recessed glass projector.
    for (let i = 0; i < 28; i++) {
      const a = (TAU * i) / 28;
      const tile = box(
        cluster,
        i % 2 ? satin : steel,
        0.648 * Math.sin(a),
        0.648 * Math.cos(a),
        0.097,
        0.079,
        0.231,
        0.043,
      );
      tile.rotation.z = -a;
      tile.rotateY(0.44);
    }
    ring(bright, 0.127, 0.516, 0.046);
    ring(black, 0.161, 0.412, 0.074);
    ring(satin, 0.212, 0.366, 0.028);
    bulb(cluster, night ? white : projector, 0, 0, 0.174, 0.371, 0.371, 0.149);
    bulb(cluster, white, -0.092, 0.14, 0.311, 0.128, 0.042, 0.016);
    if (!night) bulb(cluster, bright, 0.075, -0.165, 0.301, 0.06, 0.035, 0.012);
    const dome = new T.SphereGeometry(1, 40, 9, 0, TAU, 0, PI / 2);
    dome.rotateX(PI / 2);
    mesh(cluster, dome, crystal, 0, 0, 0.144).scale.set(0.929, 0.929, 0.224);
  }
  if (!bike) {
    const laserEtch = tex(
      drawCanvas(512, 512, (ctx, w, h) => {
        ctx.fillStyle = "#26272b";
        ctx.fillRect(0, 0, w, h);
        ctx.translate(256, 256);
        for (let i = 0; i < 160; i++) {
          ctx.fillStyle = i % 10 ? "#37393b" : "#67696b";
          ctx.fillRect(-1, -247, 1.5, i % 10 ? 4 : 10);
          ctx.rotate(TAU / 160);
        }
        for (const [a, word, step, size] of [
          [
            0,
            v.body === "electric"
              ? "ION"
              : v.body === "pickup"
                ? "RIDGE"
                : v.body === "estate"
                  ? "TOUR"
                  : "VECTOR",
            0.13,
            25,
          ],
          [PI, "TOURING   245 / 40   ZR 19", 0.076, 17],
          [PI / 2, "RS   4", 0.091, 20],
          [-PI / 2, "TRACTION   A", 0.071, 13],
        ]) {
          ctx.save();
          ctx.rotate(a - ((word.length - 1) * step) / 2);
          ctx.font = "bold " + size + "px sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#818580";
          for (let c of word) {
            ctx.fillText(c, 0, -205);
            ctx.rotate(step);
          }
          ctx.restore();
        }
        for (let r of [184, 190, 231, 234, 250]) {
          ctx.strokeStyle = r === 190 ? "#585c61" : "#121419";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, TAU);
          ctx.stroke();
        }
      }),
    );
    const sidewall = mat("#ddd", { map: laserEtch, bumpMap: laserEtch, bumpScale: 0.07, roughness: 0.78 });
    const treadMap = tex(
      drawCanvas(256, 512, (ctx, w, h) => {
        ctx.fillStyle = "#44464a";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#0c0c0d";
        ctx.lineWidth = 5;
        for (let x of [42, 84, 172, 214]) {
          ctx.fillRect(x - 2, 0, 5, 512);
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, 512);
          ctx.stroke();
        }
        for (let y = -1; y < 17; y++) {
          for (let s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(128 + s * 5, y * 32 + 6);
            ctx.lineTo(128 + s * 44, y * 32 + 20);
            ctx.lineTo(128 + s * 68, y * 32 + 22);
            ctx.lineTo(128 + s * 128, y * 32 + 32);
            ctx.stroke();
          }
        }
      }),
      true,
    );
    treadMap.repeat.y = 5;
    const tread = mat("#858585", { map: treadMap, bumpMap: treadMap, bumpScale: 0.03, roughness: 0.81 });
    // Bake machining and cooling holes into the disc face. The caliper and rim remain dimensional.
    const machining = tex(
      drawCanvas(512, 512, (c, w, h) => {
        c.fillStyle = "#a6a9aa";
        c.fillRect(0, 0, w, h);
        c.translate(w / 2, h / 2);
        const rng = random(342);
        for (let j = 0; j < 355; j++) {
          c.strokeStyle = j % 2 ? "#49464372" : "#f7f8ea94";
          c.lineWidth = 0.5 + rng() * 0.95;
          const a = rng() * TAU;
          c.beginPath();
          c.arc(0, 0, 117 + rng() * 139, a, a + rng() * 3.64);
          c.stroke();
        }
        c.fillStyle = "#626264";
        c.beginPath();
        c.arc(0, 0, 141, 0, TAU);
        c.fill();
        for (let r of [123, 126, 139, 144, 245, 252]) {
          c.lineWidth = r === 144 ? 3 : 1.75;
          c.strokeStyle = "#181c21ac";
          c.beginPath();
          c.arc(0, 0, r, 0, TAU);
          c.stroke();
        }
        for (let i = 0; i < 21; i++) {
          c.rotate(TAU / 21);
          c.save();
          for (let k = 0; k < 3; k++) {
            c.rotate(0.066);
            c.fillStyle = "#fbfbf9";
            c.beginPath();
            c.arc(1, 170 + 30 * k, 7.2, 0, TAU);
            c.fill();
            c.fillStyle = "#17171a";
            c.beginPath();
            c.arc(0, 169 + 30 * k, 7, 0, TAU);
            c.fill();
          }
          c.restore();
        }
      }),
    );
    const rotor = mat("#e7e4df", {
      map: machining,
      bumpMap: machining,
      bumpScale: 0.018,
      metalness: 0.68,
      roughness: 0.367,
    });
    const brake = mat("#f83112", {
      metalness: 0.29,
      roughness: 0.305,
      emissive: 0xae1606,
      emissiveIntensity: night ? 0.24 : 0.061,
    });
    const well = mat("#111214", { roughness: 0.94 });
    function sportsWheel(x, s) {
      const hub = group(car, x, v.body === "pickup" ? 0.425 : 0.376, s * 0.816);
      if (v.body === "pickup") hub.scale.set(1.12, 1.12, 1.08);
      hub.userData.link = "tires";
      const hoop = (m, z, r, t) => mesh(hub, new T.TorusGeometry(r, t, 7, 54), m, 0, 0, s * z);
      const circle = (m, z, r, t) => disc(hub, m, 0, 0, s * z, r, t);
      circle(well, -0.144, 0.369, 0.026);
      patch(
        hub,
        tread,
        series(80, (a) =>
          [
            [-0.139, 0.316],
            [-0.13, 0.353],
            [-0.11, 0.375],
            [-0.074, 0.377],
            [0, 0.378],
            [0.074, 0.377],
            [0.11, 0.375],
            [0.13, 0.353],
            [0.139, 0.316],
          ].map(([z, r]) => [Math.sin(TAU * a) * r, Math.cos(TAU * a) * r, s * z]),
        ),
      );
      let side = patch(
        hub,
        sidewall,
        series(80, (a) =>
          [
            [0.136, 0.351],
            [0.143, 0.337],
            [0.146, 0.31],
            [0.143, 0.276],
            [0.14, 0.251],
          ].map(([z, r]) => [Math.sin(TAU * a) * r, Math.cos(TAU * a) * r, s * z]),
        ),
      );
      const geo = side.geometry,
        { position, uv } = geo.attributes;
      for (let i = 0; i < position.count; i++)
        uv.setXY(i, 0.5 + position.getX(i) / 0.704, 0.5 + position.getY(i) / 0.704);
      circle(black, -0.04, 0.26, 0.175);
      hoop(black, 0.115, 0.233, 0.029);
      hoop(bright, 0.144, 0.253, 0.01);
      hoop(bright, 0.144, 0.24, 0.003);
      hoop(satin, 0.135, 0.238, 0.007);
      circle(rotor, 0.076, 0.204, 0.024);
      hoop(satin, 0.089, 0.114, 0.006);
      hoop(steel, 0.09, 0.2, 0.004);
      const caliper = smallBox(hub, brake, -0.159, 0.024, s * 0.103, 0.075, 0.185, 0.027, 0.013);
      caliper.rotation.z = -0.165;
      smallBox(hub, black, -0.179, 0.02, s * 0.117, 0.009, 0.093, 0.005, 0.001).rotation.z = -0.165;
      for (let k = -1; k <= 1; k++)
        box(hub, bright, -0.155 + 0.0022 * k, 0.02 + 0.013 * k, s * 0.118, 0.021, 0.006, 0.004).rotation.z =
          -0.47;
      for (let k of [-1, 1]) disc(hub, satin, -0.166 + 0.011 * k, 0.023 + 0.071 * k, s * 0.115, 0.008, 0.006);
      for (let i = 0; i < 7; i++) {
        const a = (TAU * i) / 7;
        for (let k of [-1, 1]) {
          const r = 0.146,
            b = a + k * 0.173;
          let arm = smallBox(
            hub,
            darkMetal,
            Math.sin(b) * r,
            Math.cos(b) * r,
            s * 0.138,
            0.026,
            0.207,
            0.026,
            0.005,
          );
          arm.rotation.z = -a - k * 0.245;
          arm.rotateX(s * 0.137);
          let lip = box(hub, bright, Math.sin(b) * r, Math.cos(b) * r, s * 0.151, 0.013, 0.191, 0.004);
          lip.rotation.z = arm.rotation.z;
          lip.rotateX(s * 0.137);
        }
      }
      circle(darkMetal, 0.125, 0.077, 0.035);
      hoop(bright, 0.143, 0.077, 0.003);
      circle(black, 0.145, 0.04, 0.012);
      hoop(satin, 0.15, 0.036, 0.003);
      for (let i = 0; i < 5; i++) {
        const a = (TAU * i) / 5;
        const x = 0.057 * Math.cos(a),
          y = 0.057 * Math.sin(a);
        disc(hub, black, x, y, 0.145 * s, 0.013, 0.006);
        const nut = mesh(hub, new T.CylinderGeometry(0.009, 0.009, 0.008, 6), bright, x, y, s * 0.149);
        nut.rotation.x = PI / 2;
      }
      for (let i = -1; i <= 1; i++)
        box(hub, body, i * 0.012, 0, 0.152 * s, 0.006, 0.035, 0.002).rotation.z = -0.37;
    }
    // The roof, window openings and wheel wells share dimensions with the side panels.
    function coachwork(style) {
      const truck = style === "pickup",
        compact = style === "electric";
      const length = truck ? 2.29 : compact ? 1.885 : 2.235,
        axle = truck ? 1.42 : compact ? 1.215 : 1.345;
      const sill = truck ? 0.34 : 0.223,
        shoulder = truck ? 1.152 : compact ? 0.976 : 1.012;
      const bottom = truck ? 0.425 : 0.376,
        arch = truck ? 0.475 : 0.421;
      const top = truck ? 1.815 : compact ? 1.494 : 1.513;
      const back = truck ? -0.545 : -length + 0.14,
        front = compact ? 1.153 : truck ? 1.067 : 0.949;
      const frontTop = compact ? 0.32 : truck ? 0.623 : 0.295,
        backTop = truck ? -0.487 : compact ? -1.25 : -1.747;
      const roof = compact ? darkMetal : body;
      const tint = new T.MeshPhysicalMaterial({
        color: "#0e1e29",
        metalness: 0.59,
        roughness: 0.174,
        clearcoat: 0.32,
        envMapIntensity: 0.61,
        side: T.DoubleSide,
      });
      const panel = (m, x, y, z, w, h, d, r = 0.016) => smallBox(car, m, x, y, z, w, h, d, r);
      const trim = (p, m = carbon, r = 0.01) => stroke(car, p, m, r);
      const beam = (x) => 0.941 + 0.019 * Math.cos(x * 2.31) - 0.111 * Math.pow(Math.abs(x) / length, 14);
      const line = (x) =>
        shoulder -
        0.019 * Math.cos(1.7 * x) -
        Math.pow(Math.max(0, x - 0.9) / (length - 0.9), 2) * (truck ? 0.024 : compact ? 0.169 : 0.101);
      const wellY = (x) => {
        const t = Math.abs(Math.abs(x) - axle);
        return t <= arch ? bottom + Math.sqrt(Math.max(0, arch * arch - t * t)) : sill;
      };
      const span = [
        ...series(148, (t) => length * (2 * t - 1)),
        ...[-1, 1].flatMap((s) =>
          [-1, 1].flatMap((j) => [s * axle + j * arch, s * axle + j * (arch + 0.001)]),
        ),
      ].sort((a, b) => a - b);
      const station = (x, t) => {
        const width = beam(x),
          belt = line(x),
          y = wellY(x);
        return [
          x,
          y + (belt - y) * t,
          width +
            0.018 * Math.sin(PI * t) -
            0.028 * Math.pow(1 - t, 3) -
            0.011 * Math.exp(-(((t - 0.79) / 0.044) ** 2)),
        ];
      };
      const sideAt = (x, y, s) => [
        x,
        y,
        s * (station(x, clamp((y - wellY(x)) / (line(x) - wellY(x)), 0, 1))[2] + 0.002),
      ];
      panel(black, 0, sill + 0.12, 0, 2 * length - 0.09, 0.25, 1.34, 0.06);
      patch(
        car,
        body,
        span.map((x) =>
          series(26, (t) => {
            const z = 2 * t - 1;
            return [x, line(x) + 0.09 * (1 - z ** 10) + 0.012 * (1 - z * z), z * beam(x)];
          }),
        ),
      );
      for (const s of [-1, 1]) {
        patch(
          car,
          body,
          span.map((x) =>
            series(16, (t) => {
              const [a, b, c] = station(x, t);
              return [a, b, c * s];
            }),
          ),
        );
        for (const j of [-1, 1]) {
          const x = j * axle;
          sportsWheel(x, s);
          const arc = series(42, (t) => [x + arch * Math.cos(t * PI), bottom + arch * Math.sin(t * PI)]);
          arc.unshift([x + arch, sill]);
          arc.push([x - arch, sill]);
          patch(
            car,
            well,
            arc.map(([a, b]) => [
              [a, b, 0.61 * s],
              [a, b, (beam(a) + 0.006) * s],
            ]),
          );
          trim(
            arc.map(([a, b]) => [a, b, (beam(a) + 0.014) * s]),
            truck || compact ? carbon : body,
            truck ? 0.045 : 0.022,
          );
        }
        panel(truck ? carbon : darkMetal, 0, sill + 0.032, 0.939 * s, 2 * (axle - arch), 0.098, 0.066, 0.021);
        panel(
          truck ? satin : bright,
          0,
          sill + 0.053,
          0.978 * s,
          2 * (axle - arch) - 0.04,
          0.019,
          0.022,
          0.008,
        );
        if (truck) panel(satin, 0, 0.314, 1.016 * s, 1.88, 0.054, 0.124);
        // Hood seams follow the crown of the front deck.
        trim(
          series(24, (t) => {
            const x = front + 0.074 + t * (length - front - 0.103),
              z = 0.65 - 0.067 * t;
            return [x, line(x) + 0.09 * (1 - z ** 10) + 0.012 * (1 - z * z), s * z * beam(x)];
          }),
          carbon,
          0.0034,
        );
        const lower = truck ? 0.51 : 0.347;
        trim(
          [
            [-0.77, lower + 0.017, s * 0.959],
            [0, lower, s * 0.956],
            [0.695, lower + 0.063, s * 0.968],
          ],
          truck ? carbon : body,
          truck ? 0.014 : 0.011,
        );
        // Two curved flank creases, inset door gaps, handles and mirrors.
        trim(
          series(48, (t) => {
            const x = -length + 0.11 + t * (2 * length - 0.22);
            return sideAt(x, line(x) - 0.057, s);
          }),
          body,
          0.007,
        );
        for (const x of truck ? [back + 0.019, 0.854] : [-1.12, -0.118, 0.775]) {
          const end = clamp(x, -axle + arch + 0.065, axle - arch - 0.061);
          trim(
            series(22, (t) => {
              const a = x + (end - x) * Math.sin((t * PI) / 2);
              return sideAt(a, line(x) * (1 - t) + (sill + 0.084) * t, s);
            }),
            carbon,
            0.004,
          );
        }
        for (const x of truck ? [-0.3] : [-0.905, 0.062]) {
          panel(carbon, x, shoulder - 0.133, 0.973 * s, 0.195, 0.045, 0.022, 0.016);
          panel(compact ? satin : body, x, shoulder - 0.125, 0.992 * s, 0.158, 0.026, 0.031, 0.01);
        }
        const x = front - 0.23;
        trim(
          [
            [x, shoulder + 0.074, s * 0.8],
            [x, shoulder + 0.105, s * 0.961],
            [x - 0.02, shoulder + 0.14, s * 1.015],
          ],
          carbon,
          0.025,
        );
        panel(black, x - 0.02, shoulder + 0.151, s * 1.025, 0.164, 0.093, 0.195, 0.042);
        panel(truck ? carbon : body, x + 0.007, shoulder + 0.187, s * 1.025, 0.163, 0.063, 0.196, 0.031);
        panel(glass, x - 0.103, shoulder + 0.161, s * 1.025, 0.013, 0.065, 0.144);
        // Side glazing runs along the rake of the two windshields.
        const lo = shoulder + 0.075,
          hi = top - 0.044;
        const side = (u, t) => [
          back + (backTop - back) * t + u * ((front - back) * (1 - t) + (frontTop - backTop) * t),
          lo + (hi - lo) * t,
          s * (0.852 - 0.139 * t + 0.012 * Math.sin(PI * t)),
        ];
        patch(
          car,
          tint,
          series(8, (t) => series(16, (u) => side(u, t))),
        );
        for (const t of [0, 1])
          trim(
            series(10, (u) => side(u, t)),
            compact ? black : bright,
            0.017,
          );
        for (const u of [0, 1])
          trim(
            series(10, (t) => side(u, t)),
            roof,
            0.038,
          );
        for (const x of truck ? [-0.31] : [-0.116, ...(compact ? [] : [-1.13])]) {
          trim(
            series(10, (t) => {
              let p = side(0.3, t);
              return [x - 0.074 * t, p[1], p[2]];
            }),
            darkMetal,
            0.039,
          );
        }
        if (!compact && !truck) {
          for (const x of [-1.63, -0.76, 0.081]) panel(carbon, x, top + 0.058, s * 0.571, 0.12, 0.069, 0.068);
          trim(
            [
              [-1.724, top + 0.06, s * 0.571],
              [-1.602, top + 0.102, s * 0.571],
              [-0.06, top + 0.102, s * 0.571],
              [0.139, top + 0.06, s * 0.571],
            ],
            satin,
            0.022,
          );
        }
      }
      for (const j of [-1, 1]) {
        const face = (t, z) => [
          (j > 0 ? front : back) * (1 - t) +
            (j > 0 ? frontTop : backTop) * t +
            j * (1 - z * z) * (0.063 + 0.032 * Math.sin(PI * t)),
          shoulder + 0.075 + (top - shoulder - 0.119) * t,
          z * (0.852 - 0.139 * t),
        ];
        patch(
          car,
          tint,
          series(9, (t) => series(22, (u) => face(t, 2 * u - 1))),
        );
        trim(
          series(26, (u) => face(0, 2 * u - 1)),
          black,
          0.014,
        );
        trim(
          series(26, (u) => face(1, 2 * u - 1)),
          roof,
          0.029,
        );
        if (j > 0)
          for (const s of [-1, 1])
            trim(
              series(9, (u) => face(0.08 + u * 0.041, s * 0.37 + 0.51 * (u - 0.5))),
              black,
              0.012,
            );
      }
      panel(roof, (frontTop + backTop) / 2, top - 0.006, 0, frontTop - backTop + 0.142, 0.105, 1.493, 0.052);
      if (!truck)
        panel(
          black,
          (frontTop + backTop) / 2,
          top + 0.046,
          0,
          frontTop - backTop - 0.186,
          0.019,
          1.218,
          0.008,
        );
      if (truck) {
        panel(carbon, -1.425, shoulder + 0.107, 0, 1.46, 0.022, 1.58);
        for (let j = -6; j <= 6; j++) panel(black, -1.408, shoulder + 0.124, j * 0.117, 1.428, 0.019, 0.025);
        for (const s of [-1, 1]) {
          panel(body, -1.435, shoulder + 0.119, s * 0.826, 1.61, 0.152, 0.121, 0.028);
          panel(black, -1.435, shoulder + 0.2, s * 0.826, 1.64, 0.037, 0.126);
          trim(
            [
              [-0.78, shoulder + 0.128, s * 0.701],
              [-0.754, 1.665, s * 0.681],
              [-0.791, 1.737, s * 0.68],
              [-1.24, shoulder + 0.13, s * 0.704],
            ],
            steel,
            0.043,
          );
        }
        panel(body, -length + 0.06, shoulder + 0.103, 0, 0.106, 0.151, 1.685);
        panel(steel, -0.777, 1.728, 0, 0.082, 0.07, 1.397);
      } else panel(roof, backTop - 0.081, top - 0.008, 0, 0.216, 0.068, 1.547, 0.033);
      // Bumpers, inset light clusters, door guards and directional lamp signatures.
      for (const j of [-1, 1]) {
        const x = j * length,
          h = line(x) + 0.047,
          nose = j > 0;
        panel(body, x - j * 0.11, (sill + h) / 2, 0, 0.271, h - sill, 1.759, 0.085);
        panel(carbon, x, sill + 0.089, 0, 0.122, 0.181, 1.745, 0.041);
        panel(satin, x + j * 0.068, sill + 0.038, 0, 0.035, 0.038, 1.377);
        if (nose) {
          panel(
            darkMetal,
            x + 0.046,
            h - 0.135,
            0,
            0.055,
            truck ? 0.262 : compact ? 0.096 : 0.159,
            1.668,
            0.027,
          );
          if (truck || !compact)
            for (let b = -6; b <= 6; b++)
              panel(
                truck ? steel : satin,
                x + 0.079,
                h - 0.144,
                b * 0.073,
                0.024,
                truck ? 0.199 : 0.109,
                0.018,
              );
          panel(black, x + 0.044, sill + 0.246, 0, 0.052, 0.108, 1.201);
          for (let k = -1; k <= 1; k++)
            panel(steel, x + 0.073, sill + 0.245 + k * 0.032, 0, 0.008, 0.006, 1.127);
          if (compact) panel(white, x + 0.081, h - 0.12, 0, 0.013, 0.015, 1.448);
        } else {
          panel(darkMetal, x - 0.039, h - 0.141, 0, 0.043, 0.137, 1.691);
          panel(red, x - 0.069, h - 0.108, 0, 0.012, 0.022, 1.611);
        }
        for (const s of [-1, 1]) {
          if (nose && truck) {
            glassLamp(car, x + 0.079, h - 0.128, s * 0.656, 0, 0.114);
            panel(amber, x + 0.093, h - 0.103, s * 0.798, 0.016, 0.119, 0.038);
          } else {
            for (let k = 0; k < 3; k++)
              panel(
                nose ? white : red,
                x + j * 0.089,
                h - 0.11 - k * 0.032,
                s * (0.642 + 0.015 * k),
                0.026,
                0.014,
                0.309 - k * 0.041,
                0.007,
              );
            panel(nose ? amber : red, x + j * 0.085, h - 0.118, s * 0.821, 0.025, 0.075, 0.024);
          }
          panel(darkMetal, x + j * 0.047, sill + 0.235, 0.72 * s, 0.068, 0.092, 0.175, 0.031);
          panel(nose ? white : red, x + j * 0.087, sill + 0.241, 0.72 * s, 0.012, 0.018, 0.113);
          panel(nose ? amber : red, x - j * 0.184, h - 0.113, s * 0.933, 0.137, 0.037, 0.022);
          if (nose) {
            panel(carbon, x + 0.037, sill + 0.27, 0.721 * s, 0.043, 0.146, 0.204, 0.016);
            for (let k = -1; k <= 1; k++)
              panel(
                truck ? satin : steel,
                x + 0.06,
                sill + 0.292 + 0.021 * k,
                0.725 * s,
                0.014,
                0.008,
                0.183,
              );
            panel(white, x + 0.078, sill + 0.234, 0.724 * s, 0.021, 0.016, 0.142);
          } else {
            panel(darkMetal, x - 0.041, h - 0.172, s * 0.705, 0.049, 0.2, 0.24, 0.022);
            for (let j = 0; j < 4; j++)
              panel(red, x - 0.071, h - 0.152 - 0.027 * j, s * 0.71, 0.025, 0.014, 0.211);
          }
        }
        panel(carbon, x + j * 0.048, sill + 0.244, 0, 0.053, 0.166, 0.54);
        plate(x + j * 0.093, sill + 0.246);
        if (nose)
          for (let k = -1; k <= 1; k++)
            panel(bright, x + 0.098, h - 0.133, 0.028 * k, 0.021, 0.047, 0.013).rotation.x = -0.3;
      }
    }

    if (v.body && v.body !== "gt") coachwork(v.body);
    else {
      // Shared stations keep the fenders, painted deck, doors and glass on one surface.
      const axle = 1.332,
        arch = 0.414;
      for (let s of [-1, 1]) for (let a of [-axle, axle]) sportsWheel(a, s);
      smallBox(car, well, 0, 0.22, 0, 4.17, 0.12, 1.49, 0.055);
      // Each station specifies the half beam, outer shoulder, and hood crown in metres.
      const stations = [
        [-2.175, 0.754, 0.776, 0.85],
        [-2.132, 0.846, 0.835, 0.863],
        [-1.99, 0.932, 0.905, 0.862],
        [-1.65, 0.986, 0.94, 0.851],
        [-1.33, 1.003, 0.957, 0.844],
        [-1.045, 0.986, 0.92, 0.825],
        [-0.74, 0.948, 0.856, 0.833],
        [-0.29, 0.919, 0.828, 0.838],
        [0.345, 0.907, 0.815, 0.838],
        [0.77, 0.928, 0.838, 0.838],
        [1.09, 0.966, 0.89, 0.823],
        [1.36, 0.976, 0.909, 0.793],
        [1.63, 0.958, 0.872, 0.74],
        [1.92, 0.929, 0.775, 0.658],
        [2.078, 0.86, 0.693, 0.607],
        [2.152, 0.778, 0.629, 0.569],
        [2.181, 0.7, 0.568, 0.575],
      ];
      function station(x) {
        let i = 1;
        while (i < stations.length - 1 && stations[i][0] < x) i++;
        const a = stations[Math.max(0, i - 2)],
          b = stations[i - 1],
          c = stations[i],
          d = stations[Math.min(i + 1, stations.length - 1)],
          dx = c[0] - b[0],
          t = clamp((x - b[0]) / dx, 0, 1),
          t2 = t * t,
          t3 = t2 * t;
        return [1, 2, 3].map(
          (k) =>
            b[k] * (2 * t3 - 3 * t2 + 1) +
            c[k] * (-2 * t3 + 3 * t2) +
            ((c[k] - a[k]) / (c[0] - a[0])) * dx * (t3 - 2 * t2 + t) +
            ((d[k] - b[k]) / (d[0] - b[0])) * dx * (t3 - t2),
        );
      }
      function surface(x) {
        const [w, h, c] = station(x);
        const distance = Math.abs(Math.abs(x) - axle),
          opening =
            distance <= arch ? 0.376 + Math.sqrt(Math.max(0, arch * arch - distance * distance)) : 0.202;
        const flare = Math.exp(-(distance ** 2) * 5.4);
        function deck(t) {
          const n = Math.abs(t),
            roll = Math.max(0, (n - 0.821) / 0.179);
          const f = Math.exp(-(((n - 0.771) / 0.236) ** 2));
          return (
            c +
            (h + 0.025 - c) * f -
            0.017 * n * n -
            0.043 * roll * roll +
            0.013 * Math.exp(-(((n - 0.6) / 0.036) ** 2)) * flare
          );
        }
        function belt(t) {
          return (
            w +
            0.019 * Math.sin(t * PI * 1.7) +
            0.02 * t -
            0.022 * t * t +
            0.019 * flare * t -
            0.012 * Math.exp(-(((t - 0.797) / 0.073) ** 2)) +
            0.007 * Math.exp(-(((t - 0.895) / 0.068) ** 2)) +
            0.032 *
              Math.exp(
                -(
                  ((Math.hypot(distance, Math.max(0, deck(1) - 0.376 + (0.202 - deck(1)) * t)) - 0.434) /
                    0.048) **
                  2
                ),
              )
          );
        }
        const lip = deck(1);
        return { deck, belt, lip, w, h, opening, flare };
      }
      const xs = [
        ...series(200, (t) => -2.175 + t * 4.356),
        ...[-1, 1].flatMap((d) =>
          [-1, 1].flatMap((a) => [
            a * axle + d * arch,
            a * axle + d * (arch + 0.002),
            a * axle + d * (arch + 0.018),
            a * axle + d * (arch - 0.001),
            a * axle + d * (arch - 0.005),
          ]),
        ),
        0.843,
        -1.377,
      ].sort((a, b) => a - b);
      const central = [];
      for (const x of xs) {
        const { deck, w } = surface(x);
        central.push(
          series(28, (t) => {
            let k = (2 * t - 1) * 0.786;
            return [x, deck(k), k * w];
          }),
        );
      }
      patch(car, body, central.slice(0, xs.indexOf(-1.377) + 1));
      patch(car, body, central.slice(xs.indexOf(0.843)));
      // Paired enamel inlays run exactly over the non-planar bonnet skin.
      const stripeInk = mat(
        v.paint === 0 || v.paint === 1 || v.paint === 2 || v.paint === 7 ? "#262a2c" : "#e5dfc9",
        { roughness: 0.36, metalness: 0.33 },
      );
      for (let [lo, hi] of [
        [0.158, 0.253],
        [0.269, 0.288],
      ]) {
        patch(
          car,
          stripeInk,
          xs
            .filter((x) => x >= 1.01 && x <= 2.152)
            .map((x) => {
              let f = surface(x);
              return series(6, (k) => {
                let z = lo + (hi - lo) * k;
                return [x, f.deck(z / f.w) + 0.00165, z];
              });
            }),
        );
      }
      // Deep reveal around the opening. A second return into the liner avoids paper-thin wing edges.
      for (let s of [-1, 1]) {
        const shell = [],
          returns = [],
          sill = [],
          stripe = [],
          pinstripe = [];
        for (const x of xs) {
          const { deck, belt, w, lip, opening } = surface(x);
          let limit = (lip - opening) / (lip - 0.202);
          function side(t) {
            t = Math.min(limit, t);
            return [x, lip + (0.202 - lip) * t, s * belt(t)];
          }
          let row = series(13, (k) => {
            let u = 0.786 + 0.214 * k;
            return [x, deck(u), s * w * u];
          });
          for (let t of [
            0.028, 0.068, 0.121, 0.17, 0.21, 0.25, 0.29, 0.33, 0.37, 0.41, 0.45, 0.5, 0.55, 0.6, 0.65, 0.696,
            0.721, 0.755, 0.792, 0.824, 0.865, 0.901, 0.938, 0.982, 1,
          ])
            row.push(side(t));
          shell.push(row);
          const edge = side(1);
          returns.push([edge, [x, opening - 0.003, edge[2] - 0.02 * s], [x, opening - 0.003, s * 0.655]]);
          if (Math.abs(x) <= axle - arch) {
            const band = (t) => [x, lip + (opening - lip) * t, s * (belt(t) + 0.002)];
            stripe.push([band(0.74), band(0.787), band(0.826)]);
            pinstripe.push([band(0.695), band(0.708)]);
            sill.push([
              [x, 0.213, s * (w + 0.009)],
              [x, 0.184, s * (w + 0.024)],
              [x, 0.162, s * (w + 0.01)],
              [x, 0.158, s * 0.66],
            ]);
          }
        }
        patch(car, body, shell);
        patch(car, well, returns);
        patch(car, darkMetal, sill);
        for (let x of [-0.917, 0.917])
          smallBox(car, darkMetal, x, 0.187, s * 0.819, 0.021, 0.059, 0.274, 0.007);
        patch(car, carbon, stripe);
        patch(car, bright, pinstripe);
        for (let a of [-axle, axle]) {
          let lip = series(60, (t) => {
            const x = a + Math.cos(PI * t) * arch;
            const y = 0.376 + Math.sin(PI * t) * arch,
              f = surface(x);
            return [x, y, s * f.belt((f.lip - y) / (f.lip - 0.202))];
          });
          stroke(car, lip, carbon, 0.008);
          const hoop = series(48, (t) => {
            const x = a + Math.cos(PI * t) * 0.418,
              y = 0.376 + Math.sin(PI * t) * 0.418;
            return [
              [x, y, s * 0.639],
              [x, y, s * 0.956],
            ];
          });
          patch(car, well, hoop);
        }
        // A single line winds down both shut lines and through the lower swage.
        const doorPoint = ([x, t]) => {
          const { lip, belt, opening } = surface(x);
          return [x, lip + (opening - lip) * t, s * (belt(t) + 0.002)];
        };
        stroke(
          car,
          [
            [-0.7, 0.001],
            [-0.696, 0.12],
            [-0.69, 0.31],
            [-0.674, 0.52],
            [-0.63, 0.72],
            [-0.58, 0.821],
            [-0.507, 0.855],
            [0, 0.855],
            [0.555, 0.855],
            [0.65, 0.79],
            [0.676, 0.705],
            [0.712, 0.46],
            [0.72, 0.27],
            [0.713, 0.11],
            [0.706, 0.004],
          ].map(doorPoint),
          carbon,
          0.0037,
        );
        const handle = doorPoint([-0.502, 0.157]);
        smallBox(car, black, ...handle, 0.203, 0.041, 0.017, 0.008);
        smallBox(car, satin, handle[0], handle[1] + 0.008, handle[2] + s * 0.012, 0.178, 0.016, 0.012, 0.005);
        const amberMark = station(1.955);
        smallBox(
          car,
          amber,
          1.949,
          0.499,
          s * (amberMark[0] + 0.028),
          0.117,
          0.025,
          0.012,
          0.006,
        ).rotation.y = 0.309 * s;
        for (let j = 0; j < 3; j++) {
          const x = 0.779 + 0.044 * j;
          stroke(
            car,
            series(7, (t) => doorPoint([x - 0.06 * t, 0.266 + 0.267 * t])),
            darkMetal,
            0.012,
          );
        }
        stroke(
          car,
          series(31, (t) => {
            let x = 0.898 + t * 1.188,
              { deck, w } = surface(x),
              k = 0.574 - 0.055 * t;
            return [x, deck(k) + 0.001, s * w * k];
          }),
          carbon,
          0.0035,
        );
      }
      // Tapered fastback greenhouse, with pillared wraparound screens and a visible cockpit.
      const canopyCurve = new T.CatmullRomCurve3(
        [
          [-1.7, 0.811, 0.824],
          [-1.29, 1.052, 0.762],
          [-0.89, 1.266, 0.681],
          [-0.64, 1.33, 0.644],
          [-0.15, 1.342, 0.638],
          [0.121, 1.294, 0.65],
          [0.425, 1.115, 0.702],
          [0.814, 0.907, 0.796],
          [1.038, 0.79, 0.82],
        ].map((p) => V(...p)),
        false,
        "catmullrom",
        0.47,
      );
      const cabin = (t, k, offset = 0) => {
        const p = canopyCurve.getPoint(t);
        return [
          p.x + 0.059 * (t - 0.5) * 2 * (1 - k * k),
          p.y + 0.051 * (1 - k * k) + 0.021 * (1 - k ** 10) + offset,
          k * p.z,
        ];
      };
      const pane = (a, b, material) =>
        patch(
          car,
          material,
          series(22, (i) => series(32, (j) => cabin(a + (b - a) * i, 2 * j - 1))),
        );
      pane(0, 0.298, glass);
      pane(0.298, 0.331, carbon);
      pane(0.331, 0.606, body);
      pane(0.606, 0.62, carbon);
      pane(0.62, 1, glass);
      for (let [lo, hi] of [
        [0.158, 0.253],
        [0.269, 0.288],
      ]) {
        patch(
          car,
          stripeInk,
          series(22, (i) =>
            series(6, (j) => {
              let t = 0.331 + 0.275 * i;
              return cabin(t, (lo + (hi - lo) * j) / cabin(t, 1)[2], 0.00165);
            }),
          ),
        );
      }
      for (let t of [0.062, 0.298, 0.612, 0.923])
        stroke(
          car,
          series(40, (k) => cabin(t, 2 * k - 1, 0.002)),
          carbon,
          0.008,
        );
      const leather = mat("#764532", { roughness: 0.616 }),
        stitch = mat("#cf8752", { roughness: 0.66 });
      for (let s of [-1, 1]) {
        const flank = (t, h, extra = 0) => {
          const [x, y, z] = cabin(t, 1),
            q = surface(x);
          const foot = q.w * 0.867;
          return [
            x,
            q.deck(0.867) - 0.033 + (y - q.deck(0.867) + 0.033) * h,
            s * (foot + (z - foot) * h + 0.015 * Math.sin(PI * h) + extra),
          ];
        };
        function sideWindow(a, b, m) {
          patch(
            car,
            m,
            series(24, (t) => series(8, (h) => flank(a + t * (b - a), h))),
          );
        }
        sideWindow(0, 0.229, body);
        sideWindow(0.229, 0.292, glass);
        sideWindow(0.292, 0.325, carbon);
        sideWindow(0.325, 0.926, glass);
        sideWindow(0.926, 1, body);
        stroke(
          car,
          series(52, (t) => flank(0.225 + 0.712 * t, 1)),
          body,
          0.026,
        );
        stroke(
          car,
          series(52, (t) => flank(0.23 + 0.697 * t, 0.926, 0.004)),
          carbon,
          0.011,
        );
        stroke(
          car,
          series(52, (t) => flank(0.23 + 0.701 * t, 0.135, 0.009)),
          carbon,
          0.012,
        );
        stroke(
          car,
          series(52, (t) => flank(0.225 + 0.69 * t, 0.168, 0.012)),
          bright,
          0.005,
        );
        for (let t of [0.23, 0.306, 0.918])
          stroke(
            car,
            series(8, (h) => flank(t, h, 0.003)),
            carbon,
            0.013,
          );
        for (let j = 0; j < 4; j++) {
          stroke(
            car,
            series(6, (h) => flank(0.155 + j * 0.015 - h * 0.02, 0.245 + 0.535 * h, 0.003)),
            darkMetal,
            0.008,
          );
        }
        smallBox(car, carbon, -0.225, 0.726, s * 0.744, 1.79, 0.212, 0.083, 0.037);
        smallBox(car, leather, -0.453, 0.851, s * 0.379, 0.17, 0.52, 0.447, 0.08).rotation.z = 0.27;
        smallBox(car, leather, -0.551, 1.105, s * 0.379, 0.184, 0.228, 0.326, 0.078).rotation.z = 0.27;
        for (let j of [-1, 1])
          stroke(
            car,
            [
              [-0.391, 0.868, s * 0.379 + j * 0.145],
              [-0.444, 1.044, s * 0.379 + j * 0.134],
              [-0.459, 1.165, s * 0.379 + j * 0.11],
            ],
            stitch,
            0.007,
          );
        stroke(
          car,
          [
            [0.532, 0.854, s * 0.834],
            [0.475, 0.899, s * 0.987],
            [0.445, 0.919, s * 1.049],
          ],
          carbon,
          0.022,
        );
        bulb(car, carbon, 0.441, 0.936, s * 1.047, 0.117, 0.042, 0.107);
        bulb(car, body, 0.446, 0.958, s * 1.047, 0.119, 0.047, 0.109);
        bulb(car, satin, 0.521, 0.947, s * 1.103, 0.026, 0.008, 0.018);
        bulb(car, black, 0.384, 0.946, s * 1.047, 0.069, 0.05, 0.089);
        bulb(car, bright, 0.362, 0.95, s * 1.047, 0.093, 0.042, 0.079);
      }
      smallBox(car, carbon, 0.577, 0.787, 0, 0.472, 0.138, 1.49, 0.059);
      // Dark door tops, wiper blades, and a center mirror keep the windscreen readable at close range.
      for (let s of [-1, 1]) {
        stroke(
          car,
          series(22, (t) => cabin(0.886 + 0.018 * t, 0.09 + (t - 0.5) * 0.79 + 0.428 * s, 0.007)),
          well,
          0.007,
        );
        stroke(
          car,
          [cabin(0.911, -0.33 + 0.42 * s, 0.004), cabin(0.896, 0.034 + 0.42 * s, 0.011)],
          carbon,
          0.008,
        );
      }
      smallBox(car, carbon, 0.255, 1.208, 0, 0.036, 0.069, 0.229, 0.017);
      stroke(
        car,
        [
          [0.25, 1.208, 0],
          [0.281, 1.263, 0],
        ],
        black,
        0.013,
      );
      smallBox(car, well, -0.019, 0.589, 0, 2.66, 0.17, 1.558, 0.072);
      smallBox(car, well, -1.169, 0.812, 0, 0.609, 0.166, 1.514, 0.067);
      let steering = tor(car, carbon, 0.254, 0.932, 0.39, 0.132, 0.013);
      steering.rotation.y = 1.17;
      steering.rotation.z = -0.31;
      smallBox(car, darkMetal, 0.26, 0.937, 0.392, 0.084, 0.05, 0.138, 0.023);
      stroke(
        car,
        [
          [0.498, 0.846, 0.35],
          [0.407, 0.882, 0.351],
          [0.257, 0.932, 0.389],
        ],
        carbon,
        0.028,
      );
      for (let k = -2; k <= 2; k++)
        stroke(
          car,
          series(26, (t) => cabin(0.053 + k * 0.007, t * 1.03 - 0.515, 0.004)),
          carbon,
          0.005,
        );
      // Rounded fascias tucked behind the upper skin. Separate lower splitter, intake frames and lamps.
      function closeEnd(x) {
        const { belt, lip, w, opening, deck } = surface(x);
        let rows = series(20, (k) => {
          return series(60, (j) => {
            let t = 2 * j - 1;
            return [
              x + (x > 0 ? 1 : -1) * 0.057 * (1 - t * t) * Math.sin(k * PI),
              deck(t) * (1 - k) + opening * k,
              t * belt(k),
            ];
          });
        });
        patch(car, body, rows);
      }
      closeEnd(-2.175);
      closeEnd(2.181);
      smallBox(car, body, 2.092, 0.398, 0, 0.25, 0.367, 1.649, 0.089);
      smallBox(car, carbon, 2.081, 0.191, 0, 0.399, 0.056, 1.792, 0.027);
      smallBox(car, carbon, 2.229, 0.361, 0, 0.069, 0.262, 1.025, 0.034);
      smallBox(car, black, 2.249, 0.367, 0, 0.049, 0.221, 0.992, 0.024);
      for (let j = 0; j < 8; j++) box(car, satin, 2.277, 0.272 + 0.026 * j, 0, 0.012, 0.005, 0.956);
      for (let j = -9; j <= 9; j++) box(car, carbon, 2.276, 0.36, j * 0.05, 0.009, 0.187, 0.006);
      smallBox(car, carbon, 2.265, 0.461, 0, 0.049, 0.144, 0.531, 0.017);
      plate(2.298, 0.46);
      for (let s of [-1, 1]) {
        smallBox(car, carbon, 2.22, 0.349, 0.686 * s, 0.06, 0.173, 0.246, 0.026);
        smallBox(car, black, 2.241, 0.35, 0.688 * s, 0.033, 0.145, 0.213, 0.016);
        for (let j = 0; j < 5; j++) box(car, steel, 2.26, 0.305 + 0.024 * j, 0.685 * s, 0.009, 0.007, 0.19);
        smallBox(car, carbon, 2.254, 0.475, s * 0.683, 0.024, 0.055, 0.23, 0.011);
        for (let i = -3; i <= 3; i++)
          box(car, amber, 2.269, 0.475, s * (0.683 + 0.029 * i), 0.012, 0.028, 0.022);
        // Recessed projectors taper into the tips of the two front wings.
        const axis = 0.59,
          r = 0.15,
          cx = 2.171,
          cy = 0.655,
          cz = 0.65 * s;
        patch(
          car,
          body,
          series(28, (t) =>
            series(54, (q) => {
              let a = q * TAU,
                dy = Math.cos(a) * r,
                dz = Math.sin(a) * r;
              let k = 1.13 + 0.235 * Math.sin(PI * t) + 0.072 * t,
                fall = 0.138 * t * t;
              return [
                cx - Math.sin(axis) * dy * 1.13 - 0.024 - 0.548 * t,
                cy + Math.cos(axis) * dy * k + 0.136 * t - fall,
                cz + dz * k + 0.112 * s * t,
              ];
            }),
          ),
        );
        glassLamp(car, cx, cy, cz, axis, r);
      }
      smallBox(car, carbon, 2.212, 0.572, 0, 0.017, 0.048, 0.086, 0.007).rotation.z = 0.71;
      for (let j = -1; j < 2; j++)
        box(car, bright, 2.226, 0.576, j * 0.018, 0.008, 0.041, 0.009).rotation.z = 0.82;
      // Ribbed lenses sit beneath the integrated tail spoiler.
      smallBox(car, body, -2.085, 0.473, 0, 0.256, 0.509, 1.744, 0.097);
      smallBox(car, carbon, -2.14, 0.272, 0, 0.237, 0.171, 1.638, 0.082);
      smallBox(car, black, -2.23, 0.696, 0, 0.057, 0.195, 1.66, 0.028);
      smallBox(car, darkMetal, -2.182, 0.825, 0, 0.036, 0.048, 1.518, 0.014);
      const smoked = mat("#4e0911", {
        metalness: 0.384,
        roughness: 0.212,
        emissive: 0x750a0c,
        emissiveIntensity: night ? 0.43 : 0.08,
      });
      smallBox(car, smoked, -2.258, 0.715, 0, 0.02, 0.081, 1.612, 0.01);
      smallBox(car, red, -2.271, 0.728, 0, 0.014, 0.019, 1.577, 0.006);
      smallBox(car, darkMetal, -2.248, 0.493, 0, 0.075, 0.167, 0.626, 0.031);
      plate(-2.289, 0.49);
      for (let s of [-1, 1]) {
        // A continuous running light folds into two ribbed stop lenses.
        smallBox(car, smoked, -2.267, 0.7, s * 0.584, 0.042, 0.155, 0.455, 0.02);
        smallBox(car, red, -2.288, 0.743, s * 0.582, 0.012, 0.024, 0.431, 0.005);
        smallBox(car, red, -2.288, 0.731, s * 0.372, 0.012, 0.037, 0.023, 0.005);
        smallBox(car, red, -2.288, 0.722, s * 0.786, 0.012, 0.056, 0.023, 0.005);
        for (let j = 0; j < 9; j++) {
          box(car, red, -2.286, 0.699, s * (0.391 + j * 0.044), 0.014, 0.045, 0.017).rotation.x = s * 0.365;
        }
        box(car, black, -2.289, 0.65, s * 0.582, 0.006, 0.039, 0.414);
        for (let j = 0; j < 7; j++)
          box(car, amber, -2.296, 0.65, s * (0.598 + j * 0.029), 0.009, 0.021, 0.024);
        box(car, night ? bright : white, -2.296, 0.65, s * 0.423, 0.009, 0.022, 0.097);
        box(car, night ? white : satin, -2.288, 0.575, s * 0.164, 0.012, 0.008, 0.066);
        let pipe = group(car, -2.237, 0.262, 0.601 * s);
        pipe.rotation.y = -PI / 2;
        disc(pipe, steel, 0, 0, 0, 0.083, 0.221);
        disc(pipe, black, 0, 0, 0.113, 0.074, 0.013);
        tor(pipe, darkMetal, 0, 0, 0.119, 0.066, 0.006);
        tor(pipe, satin, 0, 0, 0.122, 0.072, 0.003);
        tor(pipe, bright, 0, 0, 0.116, 0.08, 0.005);
        box(car, carbon, -2.024, 0.914, s * 0.602, 0.111, 0.12, 0.035).rotation.z = 0.36;
      }
      const spoiler = series(48, (t) => {
        const k = t * 2 - 1,
          z = k * 0.93,
          h = 0.975 + 0.024 * k * k;
        return [
          [-1.93, h - 0.014, z],
          [-1.982, h + 0.01, z],
          [-2.123, h + 0.023, z],
          [-2.13, h + 0.007, z],
          [-2.032, h - 0.012, z],
          [-1.93, h - 0.014, z],
        ];
      });
      patch(car, body, spoiler);
      for (let j = -3; j <= 3; j++) box(car, carbon, -2.168, 0.212, j * 0.118, 0.192, 0.092, 0.015);
    }
  } else {
    wheel(-0.81, 0, 1);
    wheel(0.81, 0, 1);
    const wheelTrim = group(car);
    wheelTrim.userData.link = "tires";
    let a = [-0.81, 0.386, 0.08],
      b = [-0.384, 1.02, 0.08],
      c = [0.445, 1.04, 0.08],
      d = [-0.127, 0.329, 0.08],
      e = [0.81, 0.381, 0.08];
    for (let s of [-1, 1])
      for (let [u, z] of [
        [a, b],
        [a, d],
        [b, d],
        [b, c],
        [c, d],
        [c, e],
      ])
        tube(
          car,
          [u, [u[0] * 0.5 + z[0] * 0.5, (u[1] + z[1]) * 0.5, 0.079], z].map(([x, y, w]) => [x, y, s * w]),
          pedal ? 0.022 : 0.042,
          u === c && z === e ? rim : body,
        );
    tube(
      car,
      [
        [0.37, 1.21, -0.37],
        [0.4, 1.31, -0.32],
        [0.467, 1.21, 0],
        [0.4, 1.31, 0.32],
        [0.37, 1.21, 0.37],
      ],
      0.028,
      carbon,
    );
    box(car, carbon, -0.41, 1.11, 0, pedal ? 0.31 : 0.76, 0.094, pedal ? 0.147 : 0.31, 0.046);
    tube(
      car,
      [
        [0.466, 1.22, 0],
        [0.438, 1.102, 0],
        [0.445, 1.033, 0],
      ],
      0.043,
      rim,
    );
    disc(car, carbon, 0.445, 1.04, 0, 0.057, 0.212);
    tube(
      car,
      [
        [-0.41, 1.094, 0],
        [-0.382, 1.02, 0],
        [-0.322, 0.89, 0],
      ],
      0.036,
      steel,
    );
    disc(car, carbon, -0.383, 1.019, 0, 0.042, 0.194);
    for (let x of [-0.81, 0.81]) disc(wheelTrim, rim, x, 0.38, 0, 0.036, 0.206);
    for (let s of [-1, 1]) {
      box(car, carbon, 0.389, 1.242, s * 0.35, 0.084, 0.17, 0.057, 0.023).rotation.x = -0.27 * s;
      if (pedal) {
        disc(car, rim, -0.127, 0.329, 0, 0.03, 0.312);
        box(car, steel, -0.127 + s * 0.056, 0.329 - s * 0.045, s * 0.162, 0.16, 0.029, 0.023).rotation.z =
          -0.66;
        box(car, carbon, -0.127 + s * 0.112, 0.329 - s * 0.091, s * 0.188, 0.076, 0.029, 0.106, 0.009);
      } else {
        tube(
          car,
          [
            [0.39, 1.24, s * 0.343],
            [0.289, 1.375, s * 0.38],
            [0.279, 1.441, s * 0.447],
          ],
          0.012,
          rim,
        );
        box(car, carbon, 0.279, 1.441, s * 0.447, 0.044, 0.086, 0.142, 0.021);
        box(car, rim, -0.193, 0.42, s * 0.227, 0.122, 0.026, 0.148, 0.01);
        disc(car, steel, -0.057, 0.482, s * 0.239, 0.148, 0.062);
        disc(car, carbon, -0.057, 0.482, s * 0.275, 0.1, 0.023);
        for (let x of [-0.81, 0.81]) {
          let pts = Array.from({ length: 22 }, (_, j) => [
            x + 0.412 * Math.cos(0.57 + j * 0.093),
            0.38 + 0.412 * Math.sin(0.57 + j * 0.093),
            s * 0.041,
          ]);
          tube(car, pts, 0.047, body);
        }
      }
    }
    if (!pedal) {
      box(car, steel, -0.024, 0.674, 0, 0.465, 0.405, 0.451, 0.088);
      box(car, red, -0.814, 1.051, 0, 0.104, 0.058, 0.263, 0.029);
    } else {
      tor(car, steel, -0.13, 0.34, 0.12, 0.126, 0.012);
      tube(
        car,
        [
          [-0.81, 0.441, 0.09],
          [-0.13, 0.466, 0.13],
          [-0.025, 0.334, 0.13],
          [-0.13, 0.216, 0.13],
          [-0.81, 0.331, 0.09],
        ],
        0.009,
        steel,
      );
    }
    // Split cables and hubs are readable from either side of the workstand.
    const leather = mat("#623828", { roughness: 0.76 });
    for (let sign of [-1, 1]) {
      const s = sign;
      stroke(
        car,
        [
          [0.389, 1.22, s * 0.325],
          [0.5, 1.151, s * 0.298],
          [0.535, 1.098, s * 0.198],
          [0.49, 1.02, s * 0.108],
          [0.604, 0.769, s * 0.092],
          [0.754, 0.488, s * 0.085],
        ],
        black,
        pedal ? 0.005 : 0.008,
      );
      stroke(
        car,
        [
          [0.394, 1.249, s * 0.329],
          [0.417, 1.26, s * 0.268],
          [0.493, 1.172, s * 0.293],
          [0.513, 1.145, s * 0.331],
        ],
        bright,
        0.009,
      );
      smallBox(car, steel, 0.437, 1.247, s * 0.351, 0.034, 0.093, 0.044, 0.015).rotation.x = -0.31 * s;
      if (pedal) {
        // Split stays, light tan sidewalls, a rear cassette and a hollow chainring.
        for (let x of [-0.81, 0.81]) {
          tor(wheelTrim, leather, x, 0.383, s * 0.01, 0.355, 0.012);
          tor(wheelTrim, carbon, x, 0.383, s * 0.011, 0.303, 0.022);
          tor(wheelTrim, bright, x, 0.383, s * 0.018, 0.333, 0.005);
          disc(wheelTrim, black, x, 0.383, s * 0.105, 0.027, 0.027);
          disc(wheelTrim, bright, x, 0.383, s * 0.122, 0.013, 0.008);
          disc(wheelTrim, steel, x, 0.383, s * 0.059, 0.108, 0.006);
          for (let k = 0; k < 20; k++)
            disc(
              wheelTrim,
              black,
              x + 0.089 * Math.cos((k * TAU) / 20),
              0.383 + 0.089 * Math.sin((k * TAU) / 20),
              s * 0.063,
              0.006,
              0.002,
            );
        }
        stroke(
          car,
          [
            [0.441, 1.053, s * 0.086],
            [0.22, 0.989, s * 0.094],
            [-0.329, 0.902, s * 0.103],
            [-0.594, 0.549, s * 0.088],
            [-0.83, 0.394, s * 0.099],
          ],
          carbon,
          0.005,
        );
        stroke(
          car,
          [
            [-0.415, 1.078, s * 0.022],
            [-0.481, 1.085, s * 0.037],
            [-0.487, 1.121, s * 0.051],
          ],
          rim,
          0.006,
        );
        for (let j = 0; j < 3; j++) {
          const t = 0.174 + j * 0.054,
            x = 0.445 - 0.572 * t,
            y = 1.04 - 0.711 * t;
          tube(
            car,
            [
              [x - 0.013, y - 0.016, 0.08 * s],
              [x + 0.013, y + 0.016, 0.08 * s],
            ],
            0.024,
            carbon,
          );
        }
      } else {
        // Brushed forks, preloaded rear springs and a perforated heat shield.
        disc(wheelTrim, satin, 0.81, 0.383, s * 0.121, 0.025, 0.046);
        tube(
          car,
          [
            [0.69, 0.619, s * 0.081],
            [0.6, 0.79, s * 0.081],
          ],
          0.048,
          darkMetal,
        );
        for (let j = 0; j < 6; j++)
          tube(
            car,
            [
              [0.659 - 0.014 * j, 0.677 + 0.026 * j, s * 0.081],
              [0.652 - 0.014 * j, 0.69 + 0.026 * j, s * 0.081],
            ],
            0.051,
            rubber,
          );
        const coil = series(91, (t) => [
          -0.788 + 0.282 * t + 0.028 * Math.cos(TAU * 11 * t),
          0.429 + t * 0.479 - 0.018 * Math.cos(TAU * 11 * t),
          s * (0.146 + 0.036 * Math.sin(TAU * 11 * t)),
        ]);
        stroke(car, coil, bright, 0.008);
        tube(
          car,
          [
            [-0.815, 0.387, s * 0.145],
            [-0.434, 1.015, s * 0.145],
          ],
          0.026,
          steel,
        );
        smallBox(car, darkMetal, -0.308, 0.669, s * 0.14, 0.263, 0.237, 0.126, 0.05);
        for (let j = 0; j < 6; j++)
          disc(
            car,
            bright,
            -0.058 + 0.082 * Math.cos((TAU * j) / 6),
            0.482 + 0.082 * Math.sin((TAU * j) / 6),
            0.29 * s,
            0.011,
            0.014,
          );
        tube(
          car,
          [
            [0.29, 0.73, s * 0.09],
            [0.364, 0.843, s * 0.089],
            [0.363, 0.976, s * 0.079],
          ],
          0.029,
          carbon,
        );
        bulb(car, amber, 0.544, 0.965, s * 0.165, 0.05, 0.029, 0.037);
        bulb(car, amber, -0.817, 1.044, s * 0.163, 0.042, 0.028, 0.038);
        stroke(
          car,
          [
            [0.082, 0.711, s * 0.164],
            [0.257, 0.628, s * 0.186],
            [0.295, 0.457, s * 0.217],
            [0.18, 0.322, s * 0.225],
            [0.027, 0.298, s * 0.229],
            [-0.38, 0.334, s * 0.229],
          ],
          steel,
          0.035,
        );
        tube(
          car,
          [
            [-0.296, 0.336, s * 0.225],
            [-0.904, 0.439, s * 0.225],
          ],
          0.069,
          darkMetal,
        );
        tube(
          car,
          [
            [-0.881, 0.436, s * 0.225],
            [-0.917, 0.443, s * 0.225],
          ],
          0.073,
          bright,
        );
        tube(
          car,
          [
            [-0.898, 0.438, s * 0.225],
            [-0.93, 0.445, s * 0.225],
          ],
          0.047,
          black,
        );
        let shield = smallBox(car, satin, -0.543, 0.376, s * 0.286, 0.404, 0.072, 0.021, 0.01);
        shield.rotation.z = -0.174;
        for (let j = 0; j < 15; j++)
          disc(car, black, -0.721 + j * 0.025, 0.406 - 0.0043 * j, s * 0.299, 0.009, 0.006);
      }
    }
    if (pedal) {
      stroke(
        car,
        [
          [-0.41, 1.126, 0],
          [-0.385, 1.023, 0],
          [-0.32, 0.858, 0],
        ],
        steel,
        0.035,
      );
      for (let j = 0; j < 5; j++)
        disc(wheelTrim, steel, -0.81, 0.383, 0.068 + j * 0.011, 0.088 - 0.011 * j, 0.009);
      for (let j = 0; j < 5; j++) {
        const a = (TAU * j) / 5;
        box(
          car,
          carbon,
          -0.127 + 0.065 * Math.cos(a),
          0.329 + 0.065 * Math.sin(a),
          0.12,
          0.134,
          0.024,
          0.022,
        ).rotation.z = a;
      }
      stroke(
        car,
        [
          [-0.75, 0.382, 0.113],
          [-0.81, 0.331, 0.121],
          [-0.746, 0.277, 0.121],
          [-0.832, 0.245, 0.121],
        ],
        carbon,
        0.011,
      );
      disc(car, rim, -0.832, 0.245, 0.121, 0.029, 0.014);
      for (let j = 0; j < 4; j++) {
        let x = 0.283 - j * 0.044;
        box(car, rim, x, 1.033, 0.08, 0.01, 0.055, 0.046).rotation.z = -0.237;
      }
      smallBox(car, red, -0.57, 1.117, 0, 0.021, 0.034, 0.087, 0.009);
    } else {
      const fuel = series(30, (k) => {
        let a = (k - 0.5) * PI,
          t = Math.max(0.007, Math.cos(a));
        let x = 0.126 + 0.361 * Math.sin(a);
        return series(40, (j) => {
          const c = TAU * j;
          return [
            x,
            1.068 + 0.18 * t * Math.sin(c) + 0.047 * Math.sin(a),
            (0.245 + 0.03 * Math.sin(a)) * t * Math.cos(c),
          ];
        });
      });
      patch(car, body, fuel);
      for (let s of [-1, 1]) {
        stroke(
          car,
          series(22, (k) => {
            let a = (k - 0.5) * 2.77,
              t = Math.cos(a);
            return [
              0.126 + 0.361 * Math.sin(a),
              1.068 + 0.18 * t * 0.314 + 0.047 * Math.sin(a),
              s * (0.245 + 0.03 * Math.sin(a)) * t * 0.965,
            ];
          }),
          darkMetal,
          0.009,
        );
        bulb(car, bright, 0.104, 1.047, s * 0.245, 0.083, 0.028, 0.005);
        for (let j = -1; j < 2; j++)
          box(car, black, 0.104 + j * 0.028, 1.047, s * 0.251, 0.012, 0.04, 0.005).rotation.z = -0.33;
      }
      mesh(car, new T.CylinderGeometry(0.055, 0.059, 0.02, 36), satin, 0.214, 1.254, 0);
      mesh(car, new T.CylinderGeometry(0.04, 0.04, 0.01, 36), steel, 0.214, 1.267, 0);
      for (let j = 0; j < 14; j++)
        smallBox(
          car,
          leather,
          -0.748 + 0.048 * j,
          1.159 + 0.012 * Math.cos(j * 0.24),
          0,
          0.047,
          0.056,
          0.314,
          0.019,
        );
      bulb(car, darkMetal, 0.523, 1.097, 0, 0.132, 0.133, 0.134);
      glassLamp(car, 0.627, 1.097, 0, 0.018, 0.119);
      for (let i = -4; i < 5; i++) {
        let y = 0.674 + i * 0.033;
        smallBox(car, darkMetal, -0.009, y, 0, 0.461, 0.022, 0.494, 0.01);
        for (let s of [-1, 1]) box(car, bright, -0.009, y + 0.007, s * 0.247, 0.447, 0.003, 0.004);
      }
    }
  }
  if (switched)
    view.target.set(
      0,
      bike ? 0.632 : v.body === "pickup" ? 0.81 : v.body && v.body !== "gt" ? 0.703 : 0.55,
      0,
    );
  view.w = bike ? 3.22 : v.body === "pickup" ? 5.95 : v.body === "electric" ? 5.18 : 5.72;
  view.h = bike ? 2.12 : 3.48;
  view.key.color.set(night ? 0xc7d8ff : 0xfff7f2);
  view.hemi.groundColor.set(0x968579);
  view.hemi.intensity = night ? 0.168 : 0.491;
  view.key.intensity = night ? 0.97 : 2.01;
  view.key.position
    .set(...(night ? [4, 8, -7] : [-4, 7, 4]))
    .normalize()
    .multiplyScalar(14);
  view.rim.position.set(3, 2, -3);
  view.rim.intensity = night ? 2.14 : 1.54;
  view.rim.color.set(night ? 0x91cfff : 0xe2edff);
  view.scene.environmentIntensity = night ? 0.719 : 0.826;
  batchStatics();
  car.traverse((m) => {
    if (m.isMesh && !m.material.transparent && m.geometry.type !== "PlaneGeometry") {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  view.renderer.shadowMap.autoUpdate = false;
  view.renderer.shadowMap.needsUpdate = true;
  gallery(bike, pedal, paints[v.paint]);

  view.size();
}
function gallery(bike, pedal, paint) {
  const design = bike ? "" : view.body,
    axle = design === "pickup" ? 1.42 : design === "electric" ? 1.215 : 1.332;
  let g = group(view.root),
    r = bike ? 1.46 : 2.64,
    rng = random(),
    accent = night ? "#8dc6ff" : "#ffe3aa";
  let surface = tex(
    drawCanvas(1024, 1024, (c, w, h) => {
      let wash = c.createRadialGradient(430, 377, 165, 512, 512, 535);
      wash.addColorStop(0, night ? "#505a69" : "#6b6e70");
      wash.addColorStop(0.85, night ? "#3b424d" : "#474849");
      wash.addColorStop(1, night ? "#141823" : "#25272b");
      c.fillStyle = wash;
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 32000; j++) {
        c.fillStyle = rng() < 0.5 ? "#10101012" : "#ffffff10";
        c.fillRect(w * rng(), h * rng(), rng() * 4, 1.5);
      }
      // Circular brushing and a dark pressure footprint under each tire.
      c.save();
      c.translate(512, 512);
      for (let i = 0; i < 350; i++) {
        c.beginPath();
        const radius = rng() * 507,
          begin = rng() * TAU;
        c.arc(0, 0, radius, begin, begin + 0.2 + rng() * 2.7);
        c.lineWidth = 0.28 + rng() * 0.78;
        c.strokeStyle = i % 2 ? "#e6ecf617" : "#040d1524";
        c.stroke();
      }
      c.scale(512 / r, 512 / r);
      function pool(x, z, w, d, color, alpha = 1, fall = 0.36) {
        c.save();
        c.translate(x, z);
        c.scale(w, d);
        const wash = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        wash.addColorStop(0, color + "ff");
        wash.addColorStop(fall, color + "dc");
        wash.addColorStop((fall + 1) * 0.5, color + "4d");
        wash.addColorStop(1, color + "00");
        c.fillStyle = wash;
        c.globalAlpha = alpha;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      if (!bike) {
        pool(0, 0, 2.65, 1.39, "#020307", 0.94, 0.57);
        for (let s of [-1, 1]) {
          pool(0, s * 0.868, 1.642, 0.265, paint, night ? 0.15 : 0.213, 0.32);
          if (night) {
            pool(-2.27, 0.601 * s, 0.57, 0.45, "#ff0808", 0.612, 0.28);
            pool(2.42, 0.576 * s, 0.43, 0.37, "#c5e5ff", 0.521, 0.31);
          }
          for (let x of [-axle, axle]) {
            pool(x, s * 0.816, 0.73, 0.438, "#020309", 0.965, 0.47);
            pool(x, s * 0.816, 0.289, 0.23, "#000103", 1, 0.6);
          }
        }
      } else {
        pool(0, 0, 1.42, 0.46, "#030509", 0.87, 0.45);
        for (let x of [-0.81, 0.81]) pool(x, 0, 0.38, pedal ? 0.139 : 0.215, "#000306", 0.952, 0.39);
      }
      c.restore();
      c.translate(512, 512);
      for (let i = 0; i < 180; i++) {
        c.rotate(PI / 90);
        c.fillStyle = i % 15 ? "#e1e2de47" : accent;
        c.fillRect(-1, 459, 2, i % 15 ? 5 : 14);
      }
      for (let i of [453, 480, 498]) {
        c.strokeStyle = i === 498 ? "#e8ecf178" : "#101010a1";
        c.lineWidth = i === 480 ? 4 : 1.8;
        c.beginPath();
        c.arc(0, 0, i, 0, TAU);
        c.stroke();
      }
    }),
  );
  let plinth = mesh(
    g,
    new T.CylinderGeometry(r, r * 0.994, 0.092, 160),
    mat(night ? "#34374a" : "#292c32", { roughness: 0.41, metalness: 0.42 }),
    0,
    -0.051,
    0,
  );
  let pad = mesh(
    g,
    new T.CircleGeometry(r * 0.999, 160),
    mat("#ffffff", {
      map: surface,
      roughness: 0.987,
      metalness: 0.035,
      envMap: view.scene.environment,
      envMapIntensity: 0.033,
    }),
    0,
    -0.002,
    0,
  );
  pad.rotation.x = -PI / 2;
  pad.receiveShadow = bike;
  let band = mesh(
    g,
    new T.TorusGeometry(r, 0.005, 10, 180),
    new T.MeshBasicMaterial({ color: accent }),
    0,
    -0.021,
    0,
  );
  band.rotation.x = PI / 2;
  const footing = tex(
    drawCanvas(256, 256, (c) => {
      const light = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      light.addColorStop(0, "#03060bff");
      light.addColorStop(0.79, "#000107ef");
      light.addColorStop(0.86, "#06091262");
      light.addColorStop(1, "#090b1100");
      c.fillStyle = light;
      c.fillRect(0, 0, 256, 256);
    }),
  );
  mesh(
    g,
    new T.PlaneGeometry(r * 2.43, r * 2.43),
    new T.MeshBasicMaterial({ map: footing, depthWrite: false, transparent: true }),
    0,
    -0.104,
    0,
  ).rotation.x = -PI / 2;
  if (!night || pedal) return;
  for (let s of [-1, 1]) {
    let flare = tex(
      drawCanvas(128, 128, (c, w, h) => {
        let rad = c.createRadialGradient(64, 64, 2, 64, 64, 64);
        rad.addColorStop(0, "#ffffffff");
        rad.addColorStop(0.11, "#f2f8ffa3");
        rad.addColorStop(0.33, "#c3d8ff40");
        rad.addColorStop(1, "#add7ff00");
        c.fillStyle = rad;
        c.fillRect(0, 0, w, h);
      }),
    );
    let bloom = new T.Sprite(
      new T.SpriteMaterial({
        map: flare,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity: 0.72,
        transparent: true,
      }),
    );
    bloom.scale.set(bike ? 0.61 : 1.25, bike ? 0.52 : 0.46, 1);
    bloom.position.set(
      bike
        ? 0.66
        : design === "electric"
          ? 1.991
          : design === "pickup"
            ? 2.39
            : design === "estate"
              ? 2.345
              : 2.226,
      bike ? 1.097 : design === "pickup" ? 1.04 : design === "estate" ? 0.853 : 0.691,
      bike ? 0 : 0.65 * s,
    );
    g.add(bloom);
    let tail = bloom.clone();
    tail.material = bloom.material.clone();
    tail.material.color.set("#ff4826");
    tail.position.set(
      bike ? -0.886 : design === "electric" ? -1.983 : design === "pickup" ? -2.38 : -2.336,
      bike
        ? 1.051
        : design === "pickup"
          ? 1.056
          : design === "estate"
            ? 0.9
            : design === "electric"
              ? 0.9
              : 0.68,
      bike ? 0 : 0.58 * s,
    );
    if (!bike) tail.scale.set(0.954, 0.394, 1);
    tail.material.opacity = 0.94;
    g.add(tail);
    let pool = mesh(
      g,
      new T.PlaneGeometry(bike ? 0.63 : 0.96, 0.59),
      new T.MeshBasicMaterial({
        map: flare,
        transparent: true,
        opacity: 0.47,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      bike ? 1.167 : 2.435,
      0.004,
      bike ? 0 : s * 0.551,
    );
    pool.rotation.x = -PI / 2;
    if (bike) break;
  }
}
let selectedCamera = "home";
function markCamera(key) {
  selectedCamera = key;
  for (let btn of all('#angles [data-act^="angle:"]'))
    btn.setAttribute("aria-pressed", String(btn.dataset.act === "angle:" + key));
}
function cameraPreset(key) {
  markCamera(key);
  const bike = vehicle().type !== "Car";
  let [yaw, pitch, zoom, x, y, z] =
    key === "side"
      ? [0, 0.052, 1.07, 0, bike ? 0.72 : 0.65, 0]
      : key === "rear"
        ? [-0.94, 0.265, 1, 0, bike ? 0.64 : 0.55, 0]
        : key === "wheel"
          ? [0.27, 0.126, 2.38, bike ? 0.76 : 1.25, 0.474, bike ? 0.05 : 0.7]
          : [0.729, 0.246, 1, 0, bike ? 0.64 : 0.55, 0];
  let a = view.yaw,
    b = view.pitch,
    c = view.zoom,
    origin = view.target.clone(),
    end = V(
      x,
      y +
        (!bike && key !== "wheel"
          ? view.body === "pickup"
            ? 0.26
            : view.body && view.body !== "gt"
              ? 0.153
              : 0
          : 0),
      z,
    ),
    seq = ++presetSerial;
  return tween(515, (t) => {
    if (seq !== presetSerial) return;
    view.yaw = a + Math.atan2(Math.sin(yaw - a), Math.cos(yaw - a)) * t;
    view.pitch = b + (pitch - b) * t;
    view.zoom = c + (zoom - c) * t;
    view.target.copy(origin).lerp(end, t);
    view.paint();
  });
}
let presetSerial = 0;
