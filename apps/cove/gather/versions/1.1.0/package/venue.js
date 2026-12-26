"use strict";
function venue3D(root, p, dusk, pose) {
  const T = THREE,
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(36, 1, 0.06, 240);
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
  const W = p.w / 50,
    H = p.h / 50,
    theme = p.theme,
    green = ["#69936a", "#6e968a", "#918e7a", "#889553"][theme];
  const seats = indexPlan(p),
    sky = dusk ? 0x342639 : [0xe5dcc4, 0xbadad9, 0xe1dbd1, 0xf0d9b6][theme];
  root.append(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  function texture(width, height, draw) {
    const cv = document.createElement("canvas");
    cv.width = width;
    cv.height = height;
    draw(cv.getContext("2d"), width, height);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  scene.background = texture(256, 256, (c, w, h) => {
    const wash = c.createLinearGradient(0, 0, 0, h);
    wash.addColorStop(0, dusk ? "#1d203b" : "#f6f4e8");
    wash.addColorStop(0.64, new T.Color(sky).getStyle());
    wash.addColorStop(1, dusk ? "#70443f" : ["#b5bf9c", "#a2c9cf", "#cecbc6", "#e3c199"][theme]);
    c.fillStyle = wash;
    c.fillRect(0, 0, w, h);
  });
  scene.fog = new T.Fog(sky, Math.max(W, H) * 1.8, Math.max(W, H) * 4.2);
  scene.add(
    new T.HemisphereLight(dusk ? 0xada8df : 0xfff9ea, dusk ? 0x775848 : 0xd4bea2, dusk ? 0.92 : 1.46),
  );
  let key = new T.DirectionalLight(dusk ? 0xffc89b : 0xffefda, dusk ? 0.82 : 1.96);
  key.position
    .set(-13, 16, -10)
    .normalize()
    .multiplyScalar(Math.hypot(W, H) * 0.6 + 12);
  key.castShadow = true;
  let radius = Math.hypot(W, H) * 0.54;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: 0.2,
    far: 100,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.00023;
  key.shadow.normalBias = 0.014;
  scene.add(key);
  const cache = {},
    groups = new Map(),
    tmp = new T.Object3D(),
    matrix = new T.Matrix4();
  let basis = new T.Matrix4(),
    seed = 349;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  let shapes = {
    box: new T.BoxGeometry(),
    disc: new T.CylinderGeometry(0.5, 0.5, 1, 80),
    rod: new T.CylinderGeometry(0.5, 0.5, 1, 9),
    leaf: new T.SphereGeometry(0.5, 8, 5),
    bud: new T.DodecahedronGeometry(0.5, 0),
    ...placeSettingShapes(T),
    orb: new T.SphereGeometry(0.5, 16, 12),
  };
  const skirt = new T.CylinderGeometry(0.5, 0.55, 1, 192, 8, true);
  for (let i = 0; i < skirt.attributes.position.count; i++) {
    const a = skirt.attributes.position,
      x = a.getX(i),
      z = a.getZ(i),
      r = 1 + Math.sin(Math.atan2(z, x) * 32 + a.getY(i) * 0.28) * (0.018 - 0.024 * a.getY(i));
    a.setXYZ(i, x * r, a.getY(i), z * r);
  }
  skirt.computeVertexNormals();
  shapes.skirt = skirt;
  function group(x, z, angle = 0) {
    basis.makeRotationY(-angle);
    basis.setPosition(x, 0, z);
  }
  function piece(form, color, x, y, z, w, h = w, d = w, ay = 0, az = 0, ax = 0, finish = "") {
    let name = form + finish;
    if (!groups.has(name)) groups.set(name, { list: [], form, finish });
    tmp.position.set(x, y, z);
    tmp.scale.set(w, h, d);
    tmp.rotation.set(ax, ay, az, "YXZ");
    tmp.updateMatrix();
    matrix.multiplyMatrices(basis, tmp.matrix);
    groups.get(name).list.push([matrix.clone(), (cache[color] ??= new T.Color(color))]);
  }
  const box = (...a) => piece("box", ...a),
    cyl = (...a) => piece("disc", ...a),
    stem = (...a) => piece("rod", ...a),
    bud = (...a) => piece("bud", ...a);
  const brass = "#ca9c5c",
    wood = ["#874c30", "#b78151", "#524036", "#663d2e"][theme],
    cloth = ["#fffbec", "#ecfaf5", "#fffaf2", "#eed1a9"][theme],
    napkin = ["#546e54", "#35787d", "#866548", "#913f4e"][theme];
  const petals = ["#fffdf2", "#d47965", "#ffd7ce", "#fff1d0", "#f4b79d"];
  function centerpiece() {
    piece("vase", brass, 0, 0.788, 0, 0.31, 0.228, 0.31);
    for (let i = 0; i < 28; i++) {
      const a = i * 2.39996,
        len = Math.sqrt((i + 1) / 28),
        r = len * 0.292;
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      const h = 1.198 - len * len * 0.19 + rand() * 0.044;
      const s = (0.105 + rand() * 0.061) * (1.15 - 0.24 * len);
      const color = ["#fff8dd", "#efaa94", "#fcd7bb", "#dc745e", "#fff8e8", "#f0bdad"][i % 6];
      piece("rose", color, x, h, z, s, s, s, a, 0, 0.15 + len * 0.96);
      if (i % 2 === 0)
        piece(
          "leaf",
          i % 4 === 0 ? green : "#426345",
          x * 0.94,
          1.016,
          z * 0.94,
          0.114,
          0.038,
          0.3,
          a,
          0.3,
          0.15,
        );
      if (i > 15) {
        piece("leaf", "#738760", x * 1.23, 1.009, z * 1.23, 0.078, 0.036, 0.21, a, 0.24, 0.35);
        for (let j = 0; j < 3; j++)
          piece(
            "leaf",
            "#fff7dc",
            x * 1.23 + rand() * 0.06,
            1.03 + rand() * 0.13,
            z * 1.23 + rand() * 0.04,
            0.026,
          );
      }
    }
  }
  function cluster(x, y, z, r, n = 12) {
    for (let j = 0; j < n; j++) {
      let a = rand() * 6.28,
        len = r * Math.sqrt(rand()),
        dx = Math.cos(a) * len,
        dz = Math.sin(a) * len,
        s = r * (0.32 + 0.48 * rand());
      piece(
        "leaf",
        rand() > 0.5 ? green : "#3c643e",
        x + dx,
        y,
        z + dz,
        s * 0.56,
        s * 0.29,
        s * 2,
        -a,
        0.4,
      );
      if (j % 3 !== 2)
        piece(
          j % 5 === 0 && r < 0.5 ? "rose" : "leaf",
          petals[j % 5],
          x + dx * 0.75,
          y + 0.58 * r - 0.49 * len,
          z + dz * 0.75,
          s,
          s * 0.87,
          s,
          rand() * 3,
          rand() * 3,
        );
    }
  }
  const bulbs = [];
  function light(x, y, z) {
    bulbs.push(new T.Vector3(x, y, z).applyMatrix4(basis));
    piece("orb", "#ffe7a3", x, y, z, 0.075, 0.093, 0.075, 0, 0, 0, "lit");
  }
  function typeboard(s, x, y, z, w, h, angle = 0) {
    let cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 192;
    let c = cv.getContext("2d");
    c.fillStyle = "#fff9e7";
    c.fillRect(0, 0, 512, 192);
    c.strokeStyle = "#a07841";
    c.lineWidth = 5;
    c.strokeRect(10, 10, 492, 172);
    letter(c, s, 256, 97, "94px Display,Georgia", "#592a30", 463);
    let map = new T.CanvasTexture(cv);
    map.colorSpace = T.SRGBColorSpace;
    let sign = new T.Mesh(
      new T.BoxGeometry(w, h, 0.019),
      new T.MeshStandardMaterial({ map, roughness: 0.85 }),
    );
    sign.position.set(x, y, z);
    sign.rotation.y = -angle;
    sign.applyMatrix4(basis);
    scene.add(sign);
  }
  function candle(x, z, h) {
    piece("turned", brass, x, 0.78, z, 0.049, h, 0.049);
    cyl(brass, x, 0.78 + h, z, 0.096, 0.024, 0.096);
    cyl("#f2cd85", x, 0.754 + h, z, 0.061, 0.058, 0.061);
    stem("#39240d", x, 1.015 + h, z, 0.005, 0.042, 0.005);
    cyl("#deb06a", x, 0.79, z, 0.12, 0.023, 0.12);
    stem("#fff2d9", x, 0.88 + h, z, 0.047, 0.23, 0.047);
    if (dusk) {
      piece("flame", "#ffefbb", x, 1.005 + h, z, 0.028, 0.097, 0.028, 0, -0.14, 0, "lit");
      bulbs.push(new T.Vector3(x, 1.045 + h, z).applyMatrix4(basis));
    }
  }
  box("#b4a07d", 0, -0.23, 0, W + 0.24, 0.42, H + 0.24);
  // Paint the floor once in world coordinates. Soft contact shadows stay
  // at the chair feet as the camera moves, even in a full 240-person venue.
  const resolution = Math.min(85, 2048 / Math.max(W, H));
  const floorMap = texture(Math.ceil(W * resolution), Math.ceil(H * resolution), (c, w, h) => {
    const base = ["#e6dcc6", "#f0e0c3", "#e3e3de", "#b48b66"][theme];
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    let seed = 683;
    const sample = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const step = w / W,
      board = theme === 3 ? step * 0.22 : step;
    for (let x = 0; x < w; x += board) {
      for (let y = theme === 3 ? -sample() * step : 0; y < h; y += step * (theme === 3 ? 2.5 : 1)) {
        let height = step * (theme === 3 ? 2.5 : 1);
        c.fillStyle = sample() > 0.48 ? "#ffffff11" : "#8561370a";
        c.fillRect(x, y, board, height);
        c.strokeStyle = theme === 3 ? "#42210e40" : "#78542a20";
        c.lineWidth = 0.65;
        c.strokeRect(x, y, board, height);
      }
    }
    for (let n = 0; n < (w * h) / 19; n++) {
      c.fillStyle = sample() > 0.5 ? "#472b1010" : "#ffffff38";
      c.fillRect(sample() * w, sample() * h, 0.85, sample() * 2 + 0.2);
    }
    c.scale(w / p.w, h / p.h);
    function pool(x, y, width, height, ink, opacity) {
      c.save();
      c.globalAlpha = opacity;
      c.translate(x, y);
      c.scale(width, height);
      const g = c.createRadialGradient(0, 0, 0.03, 0, 0, 1);
      g.addColorStop(0, ink);
      g.addColorStop(0.42, ink + "bb");
      g.addColorStop(1, ink + "00");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    for (const t of [...p.props, ...p.tables]) {
      const [x, y] = sizes(t);
      c.save();
      c.translate(t.x, t.y);
      c.rotate((t.angle * Math.PI) / 180);
      if (t.seats && dusk) pool(0, 0, x * 1.47, y * 1.47, "#ffd398", 0.99);
      pool(0, 0, x * 0.88, y * 0.88, "#46291b", 0.69);
      if (t.seats) for (const [a, b] of chairs(t)) pool(a, b, 28, 28, "#39201b", 0.42);
      c.restore();
    }
    if (theme !== 2)
      for (const x of [0, p.w]) for (const y of [0, p.h]) pool(x, y, 203, 182, "#364526", 0.47);
  });
  floorMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const floor = new T.Mesh(
    new T.PlaneGeometry(W, H),
    new T.MeshStandardMaterial({ map: floorMap, roughness: 0.86 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  for (let x of [-1, 1])
    for (let z of [-1, 1]) {
      if (theme !== 2) {
        for (let j = 0; j < 3; j++) {
          let bx = x * (W / 2 - (j === 1 ? 0.8 : 0)),
            bz = z * (H / 2 - (j === 2 ? 0.85 : 0)),
            ht = 2.3 + rand() * 1.2;
          stem("#88633b", bx, ht * 0.45, bz, 0.15, ht * 0.91, 0.15);
          for (let n = 0; n < 16; n++)
            bud(
              ["#659051", "#839b52", "#8aa963", "#486e44"][n % 4],
              bx + rand() * 1.55 - 0.78,
              ht + rand() - 0.5,
              bz + rand() * 1.55 - 0.78,
              1 + rand() * 0.6,
              1.45,
              1.2,
              rand() * 4,
              rand(),
            );
        }
      } else box("#e0dacb", x * (W / 2 - 0.29), 1.62, z * (H / 2 - 0.29), 0.56, 3.24, 0.56);
    }
  if (theme !== 2) {
    for (let z of [-1, 1])
      for (let j = 0; j < W * 2; j++) {
        let x = j * 0.5 - W / 2;
        if (z > 0 && Math.abs(x) < 2) continue;
        bud(green, x, 0.23, (z * H) / 2, 0.73, 0.69, 0.76, rand(), rand());
        if (j % 2 === 0) cluster(x, 0.5, (z * H) / 2, 0.32, 9);
      }
    for (let x of [-1, 1]) for (let j = 0; j < H; j++) cluster((x * W) / 2, 0.32, j - H / 2, 0.56, 11);
  }
  for (let t of p.tables) {
    group((t.x - p.w / 2) / 50, (t.y - p.h / 2) / 50, (t.angle * Math.PI) / 180);
    let [w, d] = sizes(t).map((n) => n / 50);
    if (t.kind === "round") {
      piece("skirt", cloth, 0, 0.406, 0, w, 0.72, w);
      cyl(cloth, 0, 0.75, 0, w + 0.02, 0.05, w + 0.02);
    } else {
      box(cloth, 0, 0.416, 0, w, 0.714, d);
      for (let x = -w / 2 + 0.03; x < w / 2; x += 0.16)
        for (let z of [-1, 1]) stem(cloth, x, 0.395, z * d * 0.5, 0.062, 0.72, 0.062);
    }
    if (t.kind === "round") {
      cyl(brass, 0, 0.778, 0, 1.31, 0.005, 1.31);
      cyl(napkin, 0, 0.781, 0, 1.26, 0.005, 1.26);
    } else box(napkin, 0, 0.776, 0, w, 0.006, 0.52);
    centerpiece();
    if (t.kind === "round") piece("rim", brass, 0, 0.776, 0, w - 0.04, 0.21, w - 0.04);
    candle(-0.44, -0.05, 0.32);
    candle(0.44, 0.05, 0.22);
    typeboard(t.name, 0, 0.937, 0.483, 0.49, 0.204);
    stem(brass, 0, 0.828, 0.483, 0.019, 0.089, 0.019);
    cyl(brass, 0, 0.79, 0.483, 0.125, 0.018, 0.125);
    if (dusk && p.tables.indexOf(t) < 10) {
      const lamp = new T.PointLight(0xffbc76, 2.65, 4.75);
      lamp.position.set((t.x - p.w / 2) / 50, 1.89, (t.y - p.h / 2) / 50);
      scene.add(lamp);
    }
    let parent = basis.clone();
    chairs(t).forEach(([x, z, a], j) => {
      let loc = new T.Matrix4().makeRotationY(-a);
      loc.setPosition(x / 50, 0, z / 50);
      basis.multiplyMatrices(parent, loc);
      for (let side of [-1, 1]) {
        for (let front of [-1, 1]) {
          piece("turned", wood, side * 0.21, 0.008, front * 0.19, 0.055, 0.444, 0.055);
          cyl(brass, side * 0.21, 0.036, front * 0.19, 0.044, 0.036, 0.044);
        }
        piece("turned", wood, side * 0.217, 0.442, -0.2, 0.051, 0.526, 0.051);
        piece("orb", brass, side * 0.217, 0.97, -0.2, 0.052);
        box(wood, side * 0.211, 0.21, 0, 0.026, 0.026, 0.39);
      }
      piece("arch", wood, 0, 0.939, -0.201, 1, 1, 1);
      piece("arch", wood, 0, 0.608, -0.201, 1, 0.54, 1);
      for (let n = -3; n <= 3; n++)
        piece("turned", wood, n * 0.055, 0.625, -0.243 + 0.003 * n * n, 0.022, 0.34, 0.022);
      piece("cushion", wood, 0, 0.445, 0, 0.5, 0.066, 0.48);
      piece("cushion", "#f3dfbe", 0, 0.5, 0, 0.487, 0.083, 0.454);
      if (t.seats[j]) {
        const hue = pigment(seats, seats.by.get(t.seats[j]))[0];
        for (let dir of [-1, 1]) {
          piece("leaf", hue, 0.061 * dir, 0.83, -0.269, 0.136, 0.075, 0.044, 0, 0.29 * dir);
          box(hue, dir * 0.041, 0.72, -0.268, 0.047, 0.212, 0.016, 0, 0.29 * dir);
        }
        piece("orb", hue, 0, 0.827, -0.283, 0.048);
      }
      piece("china", "#fbf4db", 0, 0.78, 0.705, 0.441, 0.022, 0.441);
      piece("rim", brass, 0, 0.803, 0.705, 0.433, 0.49, 0.433);
      piece("china", "#f7f6f3", 0, 0.799, 0.705, 0.368, 0.026, 0.368);
      piece("rim", brass, 0, 0.826, 0.705, 0.348, 0.31, 0.348);
      piece("cushion", napkin, 0, 0.841, 0.705, 0.148, 0.028, 0.264);
      piece("cushion", napkin, 0, 0.857, 0.705, 0.136, 0.016, 0.249);
      piece("cushion", brass, 0, 0.865, 0.705, 0.152, 0.014, 0.041);
      stem(green, 0.04, 0.876, 0.706, 0.009, 0.161, 0.009, 0, 0, 1.57);
      for (let k = 0; k < 4; k++)
        piece(
          "leaf",
          k % 2 ? green : "#82936b",
          0.04 + (k % 2 ? -0.013 : 0.013),
          0.88,
          0.725 + k * 0.02,
          0.02,
          0.013,
          0.05,
          k % 2 ? -0.7 : 0.7,
        );
      // At each setting local +Z points into the table, so +X is on the guest's left.
      for (const side of [-1, 1]) {
        piece("handle", brass, side * 0.252, 0.788, 0.558, 0.029, 0.209, 0.017, 0, 0, Math.PI / 2);
        piece("rim", brass, side * 0.252, 0.788, 0.624, 0.022, 0.14, 0.016, 0, 0, Math.PI / 2);
      }
      piece("fork", brass, 0.252, 0.791, 0.778, 0.055, 0.01, 0.047, 0, 0, -0.16);
      for (let k = -1.5; k <= 1.5; k++)
        piece("tine", brass, 0.252 + k * 0.0125, 0.796, 0.789, 0.0065, 0.073, 0.005, 0, 0, 1.44);
      piece("blade", brass, -0.25, 0.788, 0.792, 0.036, 0.009, 0.149, 0.08);
      for (let k = 0; k < 2; k++) {
        const z = 0.965 + 0.013 * k,
          x = -0.206 + 0.145 * k,
          h = k ? 0.112 : 0.142;
        cyl("#b5afa7", x, 0.787, z, 0.096, 0.009, 0.096);
        stem("#e5e6dc", x, 0.787 + h / 2, z, 0.013, h, 0.013);
        piece("flute", "#f6f8fa", x, 0.789 + h, z, 0.134, 0.147, 0.134, 0, 0, 0, "crystal");
        piece("rim", "#fffef3", x, 0.935 + h, z, 0.104, 0.19, 0.104);
        if (!k) cyl("#893d37", x, 0.982, z, 0.111, 0.052, 0.111);
      }
    });
  }
  for (let t of p.props) {
    group((t.x - p.w / 2) / 50, (t.y - p.h / 2) / 50, (t.angle * Math.PI) / 180);
    let [w, d] = sizes(t).map((n) => n / 50);
    if (t.kind === "dance") {
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 10; j++)
          box(
            (i + j) % 2 ? "#be8951" : "#e1bc87",
            ((i - 4.5) * w) / 10,
            0.02,
            ((j - 4.5) * d) / 10,
            w / 10,
            0.04,
            d / 10,
          );
    } else if (t.kind === "entry") {
      for (let x of [-1, 1]) {
        stem(brass, x * w * 0.48, 1.3, 0, 0.08, 2.6, 0.08);
        cluster(x * w * 0.48, 0.38, 0, 0.47, 22);
      }
      box(brass, 0, 2.6, 0, w, 0.085, 0.08);
      for (let i = -5; i <= 5; i++) cluster((i * w) / 11, 2.66 - 0.018 * i * i, 0, 0.27, 15);
    } else if (t.kind === "cake") {
      cyl(cloth, 0, 0.397, 0, w, 0.79, w);
      for (let i = 0; i < 3; i++) {
        cyl("#fff6dc", 0, 0.91 + i * 0.24, 0, 0.64 - i * 0.15, 0.24, 0.64 - i * 0.15);
        cyl(brass, 0, 0.809 + i * 0.24, 0, 0.65 - i * 0.15, 0.027, 0.65 - i * 0.15);
      }
      cluster(0, 1.56, 0, 0.15);
    } else if (t.kind === "flower") {
      cyl(brass, 0, 0.39, 0, 0.3, 0.77, 0.3);
      cluster(0, 0.89, 0, 0.55, 26);
    } else {
      let h = t.kind === "bar" ? 1.14 : 0.35;
      box(wood, 0, h / 2, 0, w, h, d);
      box("#b78649", 0, h, 0, w + 0.04, 0.053, d + 0.04);
      cluster(0.36 * w, h + 0.1, 0, 0.36);
      typeboard(t.name, 0, h + 0.25, 0, 1, 0.38);
    }
  }
  group(0, 0);
  for (let z of [-1, 1]) {
    let r = W * 0.48;
    for (let x of [-r, 0, r]) stem("#755339", x, 1.91, z * H * 0.47, 0.065, 3.82, 0.065);
    for (let i = -25; i <= 25; i++) {
      let x = (i * r) / 25,
        y = 3.8 - Math.sin((Math.abs(i) * Math.PI) / 25) * 0.68;
      light(x, y - 0.05, z * H * 0.47);
      if (i < 25) {
        let next = 3.8 - Math.sin((Math.abs(i + 1) * Math.PI) / 25) * 0.68,
          dx = r / 25;
        box(
          "#634731",
          x + dx / 2,
          (y + next) / 2,
          z * H * 0.47,
          Math.hypot(dx, next - y),
          0.018,
          0.018,
          0,
          Math.atan2(next - y, dx),
        );
      }
    }
  }
  const linen = linenTexture(T);
  for (let { list, form, finish } of groups.values()) {
    let material =
      finish === "lit"
        ? new T.MeshBasicMaterial({ color: 0xfff3b3 })
        : new T.MeshStandardMaterial({
            roughness: finish ? 0.14 : 0.69,
            metalness: finish ? 0.28 : 0.025,
            transparent: !!finish,
            opacity: finish ? 0.62 : 1,
          });
    if (form === "flute") material = studioGlass(T);
    if (["blade", "fork", "handle", "tine", "rim", "vase"].includes(form)) {
      material.roughness = 0.29;
      material.metalness = 0.32;
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          vec3 lightDir = reflect(-normalize(vViewPosition), normal);
          float window = smoothstep(0.78,1.,abs(lightDir.x * .78 + lightDir.y * .59 + lightDir.z*.21));
          float edge = smoothstep(.87, .998, abs(lightDir.y));
          outgoingLight += diffuseColor.rgb * (.21 + .55 * edge + .74 * window);
          #include <opaque_fragment>
        `,
        );
      };
    }
    if (form === "rose") {
      material.side = T.DoubleSide;
      material.vertexColors = true;
      material.roughness = 0.82;
      material.emissive.set(0x452316);
      material.emissiveIntensity = dusk ? 0.5 : 0.22;
    }
    if (form === "china") material.roughness = 0.24;
    if (form === "skirt" || form === "cushion") material.map = linen;
    let mesh = new T.InstancedMesh(shapes[form], material, list.length);
    list.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.receiveShadow = true;
    mesh.castShadow = !finish && form !== "rose" && form !== "rim";
    scene.add(mesh);
  }
  if (dusk && bulbs.length) {
    const halo = texture(96, 96, (c) => {
      let g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
      g.addColorStop(0, "#fff5bf");
      g.addColorStop(0.17, "#ffd880b0");
      g.addColorStop(0.48, "#ffb24930");
      g.addColorStop(1, "#ff9c3200");
      c.fillStyle = g;
      c.fillRect(0, 0, 96, 96);
    });
    const glow = new T.Points(
      new T.BufferGeometry().setFromPoints(bulbs),
      new T.PointsMaterial({
        map: halo,
        size: 1.45,
        transparent: true,
        opacity: 0.9,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.renderOrder = 2;
    scene.add(glow);
  }
  let yaw = -0.24,
    tilt = 0.875,
    dist = 30,
    aim = new T.Vector3(0, 0, 0),
    active = "",
    didFit = false;
  let seatIndex = -1;
  const horizon = venueHorizon(T, W, H, dusk, theme);
  scene.add(horizon);
  let markers = [],
    names = pose?.names ?? true;
  function placeLabels() {
    const t = p.tables.find((t) => t.id === active);
    for (let { el } of markers) el.remove();
    markers = [];
    if (!t || !names || seatIndex >= 0) return;
    let a = (t.angle * Math.PI) / 180;
    chairs(t).forEach(([x, z], i) => {
      const el = document.createElement("button"),
        g = seats.by.get(t.seats[i]);
      el.className = "tag3";
      el.textContent = pad(i + 1) + " · " + (g ? g.name : "Open");
      el.title = "View from seat " + el.textContent;
      el.setAttribute("aria-label", el.title);
      el.onclick = () => {
        sit(t, i);
        nav.querySelector("[data-do=eye3]").focus({ preventScroll: true });
      };
      root.append(el);
      const pos = new T.Vector3(
        (t.x - p.w / 2 + x * Math.cos(a) - z * Math.sin(a)) / 50,
        1.04,
        (t.y - p.h / 2 + z * Math.cos(a) + x * Math.sin(a)) / 50,
      );
      markers.push({ el, pos });
    });
  }
  function paint() {
    let s = Math.cos(tilt) * dist;
    cam.position.set(aim.x + Math.sin(yaw) * s, aim.y + Math.sin(tilt) * dist, aim.z + Math.cos(yaw) * s);
    const eyeLevel = seatIndex >= 0;
    const angle = eyeLevel ? clamp(69 + Math.max(0, 1.2 - cam.aspect) * 18, 69, 86) : 36;
    if (angle !== cam.fov) {
      cam.fov = angle;
      cam.updateProjectionMatrix();
    }
    horizon.visible = eyeLevel || cam.position.y < 2.35;
    cam.lookAt(aim);
    renderer.render(scene, cam);
    renderer.shadowMap.autoUpdate = false;
    const taken = [];
    const width = root.clientWidth,
      height = root.clientHeight;
    for (let { pos, el } of markers) {
      const pt = pos.clone().project(cam);
      const x = ((pt.x + 1) * width) / 2;
      const tagWidth = Math.min(width * 0.23, Math.max(60, el.textContent.length * 6.3 + 12), 166);
      let y = ((1 - pt.y) * height) / 2;
      el.hidden = pt.z > 1 || pt.z < -1 || x < 0 || x > width || y < 0 || y > height;
      if (el.hidden) continue;
      const left = clamp(x, tagWidth / 2 + 2, width - tagWidth / 2 - 2);
      for (const offset of [0, -30, 30, -60, 60]) {
        const test = clamp(y + offset, 29, height - 10);
        if (
          taken.every(
            (other) =>
              Math.abs(test - other.y) >= 28 || Math.abs(left - other.x) > (other.w + tagWidth) / 2 + 2,
          )
        ) {
          y = test;
          break;
        }
      }
      taken.push({ x: left, y, w: tagWidth });
      el.style.left = left + "px";
      el.style.top = y + "px";
    }
  }
  let frameId = 0,
    destination = null;
  function stopFlight() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    destination = null;
    root.classList.remove("flying");
  }
  function fly(goal, animated = true) {
    stopFlight();
    const from = aim.clone(),
      angle = yaw,
      pitch = tilt,
      radius = dist,
      begin = performance.now();
    const delta = Math.atan2(Math.sin(goal.yaw - yaw), Math.cos(goal.yaw - yaw));
    const duration = animated && !matchMedia("(prefers-reduced-motion: reduce)").matches ? 565 : 0;
    destination = goal;
    const lift = active && radius < 14 ? Math.min(6, from.distanceTo(goal.aim) * 0.47) : 0;
    if (duration) root.classList.add("flying");
    function move(now) {
      const phase = duration ? clamp((now - begin) / duration, 0, 1) : 1;
      const k = phase * phase * (3 - 2 * phase);
      aim.lerpVectors(from, goal.aim, k);
      yaw = angle + k * delta;
      tilt = pitch + (goal.tilt - pitch) * k;
      dist = radius + (goal.dist - radius) * k + Math.sin(k * Math.PI) * lift;
      paint();
      if (phase < 1) frameId = requestAnimationFrame(move);
      else stopFlight();
    }
    move(begin);
  }
  function reset(animated = false) {
    active = "";
    seatIndex = -1;
    if (didFit) updateTour();
    placeLabels();
    fly(
      {
        aim: new T.Vector3(),
        yaw: -0.19,
        tilt: 0.93,
        dist: Math.max((W * 2.08) / cam.aspect, H * 2.23, 15),
      },
      animated,
    );
  }
  function resize() {
    cam.aspect = root.clientWidth / Math.max(1, root.clientHeight);
    cam.far = Math.max(240, (4 * W) / cam.aspect);
    cam.updateProjectionMatrix();
    renderer.setSize(root.clientWidth, root.clientHeight);
    if (!didFit || (!active && !pose)) {
      reset();
      didFit = true;
    } else paint();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();
  let pts = new Map(),
    last;
  const pinch = () => {
    let [a, b] = pts.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  let canvas = renderer.domElement;
  let press;
  function pickTable(e) {
    const r = canvas.getBoundingClientRect();
    const direction = new T.Vector3(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      1 - ((e.clientY - r.top) / r.height) * 2,
      0,
    )
      .unproject(cam)
      .sub(cam.position)
      .normalize();
    if (direction.y >= 0) return;
    const point = cam.position.clone().addScaledVector(direction, (0.78 - cam.position.y) / direction.y);
    return p.tables.find((t) => {
      const [x, z] = localAt(t, point.x * 50 + p.w / 2, point.z * 50 + p.h / 2);
      const [w, h] = sizes(t);
      return t.kind === "round"
        ? Math.hypot(x, z) < w / 2 + 13
        : Math.abs(x) < w / 2 + 10 && Math.abs(z) < h / 2 + 12;
    });
  }
  canvas.onpointerdown = (e) => {
    stopFlight();
    press = pts.size ? null : { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, e);
    if (pts.size === 2) last = pinch();
  };
  canvas.onpointermove = (e) => {
    if (!pts.has(e.pointerId)) {
      canvas.style.cursor = seatIndex < 0 && pickTable(e) ? "pointer" : "grab";
      return;
    }
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 5) press = null;
    let a = pts.get(e.pointerId);
    pts.set(e.pointerId, e);
    if (seatIndex >= 0) {
      const eye = cam.position.clone();
      yaw -= (e.x - a.x) * 0.006;
      tilt = clamp(tilt + (e.y - a.y) * 0.006, -0.58, 1.06);
      aim
        .copy(eye)
        .sub(
          new T.Vector3(
            Math.sin(yaw) * Math.cos(tilt),
            Math.sin(tilt),
            Math.cos(yaw) * Math.cos(tilt),
          ).multiplyScalar(dist),
        );
    } else if (pts.size === 2) {
      let d = pinch();
      dist = clamp((dist * last) / Math.max(1, d), 2, 220);
      last = d;
    } else {
      yaw -= (e.x - a.x) * 0.009;
      tilt = clamp(tilt + (e.y - a.y) * 0.008, 0.102, 1.56);
    }
    paint();
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    pts.delete(e.pointerId);
    if (seatIndex < 0 && press && e.type === "pointerup") {
      const table = pickTable(e);
      if (table) visit(table);
    }
    press = null;
  };
  canvas.onwheel = (e) => {
    if (seatIndex >= 0) return;
    stopFlight();
    e.preventDefault();
    dist = clamp(dist * Math.exp(e.deltaY * 0.001), 2, 220);
    paint();
  };
  let nav = document.createElement("div");
  nav.className = "tour line";
  nav.innerHTML =
    ic("prev3", "ChevronLeft", "Previous table") +
    '<span class="clip">Venue tour</span>' +
    ic("next3", "ChevronRight", "Next table") +
    ic("eye3", "Armchair", "View from a seat") +
    ic("names3", "Users", "Show seat names on the tour", names ? "on" : "", 'aria-pressed="' + names + '"');
  if (p.tables.length) root.append(nav);
  nav.onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    const current = p.tables.find((t) => t.id === active) || p.tables[0];
    if (b.dataset.do === "eye3") return seatIndex === -1 ? sit(current, 0) : visit(current);
    if (seatIndex >= 0)
      return sit(
        current,
        (seatIndex + current.seats.length + (b.dataset.do === "prev3" ? -1 : 1)) % current.seats.length,
      );
    if (b.dataset.do === "names3") {
      names = !names;
      b.classList.toggle("on", names);
      b.setAttribute("aria-pressed", names);
      if (active) {
        placeLabels();
        paint();
        return;
      }
      if (!names) return;
    }
    let i = p.tables.findIndex((t) => t.id === active),
      n = p.tables.length,
      t =
        p.tables[
          i < 0 ? (b.dataset.do === "prev3" ? n - 1 : 0) : (i + (b.dataset.do === "prev3" ? -1 : 1) + n) % n
        ];
    visit(t);
  };
  function updateTour() {
    const seated = seatIndex >= 0;
    const toggle = nav.querySelector("[data-do=eye3]");
    toggle.classList.toggle("on", seated);
    toggle.setAttribute("aria-pressed", seated);
    toggle.title = seated ? "Return to table" : "View from a seat";
    toggle.setAttribute("aria-label", toggle.title);
    nav.querySelector("[data-do=names3]").hidden = seated;
    for (const b of nav.querySelectorAll("[data-do=prev3],[data-do=next3]")) {
      b.title = (b.dataset.do === "next3" ? "Next " : "Previous ") + (seated ? "seat" : "table");
      b.setAttribute("aria-label", b.title);
    }
  }
  function sit(t, j) {
    seatIndex = j;
    active = t.id;
    const [x, z, a] = chairs(t)[j];
    const angle = (t.angle * Math.PI) / 180,
      dx = x * Math.cos(angle) - z * Math.sin(angle),
      dz = z * Math.cos(angle) + x * Math.sin(angle);
    const eye = new T.Vector3((t.x + dx - p.w / 2) / 50, 1.27, (t.y + dz - p.h / 2) / 50);
    const nextYaw = Math.PI - a - angle,
      down = 0.247;
    const target = eye
      .clone()
      .sub(
        new T.Vector3(
          Math.sin(nextYaw) * Math.cos(down),
          Math.sin(down),
          Math.cos(nextYaw) * Math.cos(down),
        ),
      );
    nav.querySelector("span").textContent = t.name + " · Seat " + (j + 1);
    updateTour();
    placeLabels();
    fly({ aim: target, yaw: nextYaw, tilt: down, dist: 1 });
  }
  function visit(t) {
    seatIndex = -1;
    updateTour();
    active = t.id;
    nav.querySelector("span").textContent = t.name;
    const breadth = Math.max(7.2, (sizes(t)[0] + 105) / 30);
    placeLabels();
    fly({
      aim: new T.Vector3((t.x - p.w / 2) / 50, 0.78, (t.y - p.h / 2) / 50),
      yaw: (-t.angle * Math.PI) / 180 + 0.22,
      tilt: 0.69,
      dist: Math.max(breadth, (breadth + 1) / cam.aspect),
    });
  }
  if (pose) {
    ({ active, yaw, tilt, dist } = pose);
    seatIndex = pose.seatIndex ?? -1;
    updateTour();
    aim.copy(pose.aim);
    nav.querySelector("span").textContent = pose.title;
    placeLabels();
    paint();
  }
  return {
    go(id) {
      const t = p.tables.find((a) => a.id === id);
      if (t) visit(t);
    },
    pose: () => ({
      aim: (destination?.aim ?? aim).clone(),
      names,
      active,
      yaw: destination?.yaw ?? yaw,
      tilt: destination?.tilt ?? tilt,
      dist: destination?.dist ?? dist,
      seatIndex,
      title: nav.querySelector("span").textContent,
    }),
    reset() {
      pose = null;
      reset(true);
      nav.querySelector("span").textContent = "Venue tour";
    },
    canvas,
    dispose() {
      stopFlight();
      scene.background.dispose();
      linen.dispose();
      ro.disconnect();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      key.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
