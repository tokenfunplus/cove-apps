"use strict";

// Build each design at showroom size, then scale its horizontal footprint to
// the measured dimensions. All coordinates are in centimetres, with +Z forward.
function furnishBay(T, room, scene) {
  const { sin, cos, PI, sqrt, abs, min, max, pow } = Math,
    tau = 2 * PI;
  const bulbs = [],
    actions = [],
    designs = new Map(),
    materials = new Map();
  const vec = (...v) => new T.Vector3(...v);
  let seed = 117;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function texture(w, h, draw) {
    const previousSeed = seed;
    seed = 615;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    draw(g, w, h);
    seed = previousSeed;
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.anisotropy = 4;
    return map;
  }
  // Alternate pairs of threads, with small slubs of spun fibre and a wider
  // variation along the weft. The colour doubles as a shallow relief map.
  function cloth(g, w, h) {
    const data = g.createImageData(w, h),
      p = data.data;
    const threads = Array.from({ length: w }, () => random() * 24);
    for (let y = 0; y < h; y++) {
      const warp = random() * 20;
      for (let x = 0; x < w; x++) {
        const i = (x + w * y) * 4;
        const over = (Math.floor(x / 4) + Math.floor(y / 4)) % 2;
        const crossScale = (over ? x : y) % 4;
        const tuft = crossScale === 0 ? -23 : crossScale === 1 ? 19 : 2;
        const n =
          186 +
          warp +
          threads[x] +
          random() * 38 +
          tuft +
          6 * sin((PI * (x + y)) / 13);
        p[i] = n;
        p[i + 1] = n;
        p[i + 2] = n - 2;
        p[i + 3] = 255;
      }
    }
    g.putImageData(data, 0, 0);
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = random() < 0.5 ? "#fff8e944" : "#573e232f";
      g.fillRect(random() * w, random() * h, random() * 8 + 2, random() + 0.3);
    }
  }
  function grain(g, w, h) {
    const data = g.createImageData(w, h),
      p = data.data;
    const bands = Array.from({ length: h }, () => random() * 18);
    for (let y = 0; y < h; y++) {
      const v = (tau * y) / h;
      for (let x = 0; x < w; x++) {
        const i = (x + w * y) * 4,
          u = (x * tau) / w;
        const distort =
          0.057 * sin(u + v * 3) +
          0.009 * cos(u * 4 - 7 * v) +
          0.014 * cos(9 * v + u);
        const b = v + distort;
        // Nested arcs around a small knot in the sawn grain.
        const knot = 1 - cos(u - 0.88) + 3.8 * (1 - cos(b - 2.66));
        const arch = b + 0.28 * Math.exp(-knot * 1.35);
        const ring = sin(
          21 * arch + 1.22 * sin(6 * arch + u) + 0.4 * cos(49 * arch),
        );
        const vein = bands[Math.floor((arch / tau + 1) * h) % h];
        const n =
          227 +
          5 * sin(9 * b) +
          4 * sin(2 * u + 49 * b) +
          6 * cos(u * 3 + 84 * b) -
          23 * pow(abs(ring), 14) +
          random() * 12 +
          vein * 0.62 -
          53 * Math.exp(-knot * 125);
        p[i] = n;
        p[i + 1] = n - 3;
        p[i + 2] = n - 6;
        p[i + 3] = 255;
      }
    }
    g.putImageData(data, 0, 0);
    for (let i = 0; i < 13000; i++) {
      g.fillStyle = random() < 0.55 ? "#fff1d544" : "#69360c2b";
      g.fillRect(
        random() * w,
        random() * h,
        random() * 8 + 1,
        random() * 0.6 + 0.4,
      );
    }
  }
  function tapestry(g, w, h) {
    g.fillStyle = "#fffaf2";
    g.fillRect(0, 0, w, h);
    const umber = "#9a6d57",
      sand = "#dfc7a8",
      bone = "#fffdf4",
      ochre = "#cb9c6d",
      ink = "#85796b";
    function diamond(x, y, a, b, color, stroke = 0) {
      g.beginPath();
      g.moveTo(x - a, y);
      g.lineTo(x, y - b);
      g.lineTo(x + a, y);
      g.lineTo(x, y + b);
      g.closePath();
      g.strokeStyle = g.fillStyle = color;
      g.lineWidth = stroke;
      if (stroke) g.stroke();
      else g.fill();
    }
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 13; x++) {
        const u = 120 * x,
          v = 120 * y;
        diamond(u, v, 120, 60, sand, 4);
        diamond(u, v, 38, 24, ochre, 3);
        diamond(u, v, 8, 5, ink);
        diamond(u + 60, v + 60, 14, 14, umber);
      }
    for (const [pad, line, col] of [
      [0, 128, bone],
      [6, 8, ochre],
      [18, 3, umber],
      [53, 5, ink],
      [61, 2, ochre],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = line;
      g.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    }
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < w / 30; i++)
        diamond(
          15 + i * 30,
          side ? h - 35 : 35,
          11,
          9,
          i % 2 === 0 ? umber : ochre,
        );
      for (let i = 2; i < h / 30 - 2; i++)
        diamond(
          side ? w - 35 : 35,
          15 + i * 30,
          9,
          11,
          i % 2 === 0 ? umber : ochre,
        );
    }
    g.fillStyle = "#82563520";
    for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);
    for (let i = 0; i < 22000; i++)
      g.fillRect(random() * w, random() * h, 1 + random() * 3, 1);
  }
  function monitor(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#619899");
    sky.addColorStop(0.65, "#f1dbbd");
    sky.addColorStop(1, "#c78465");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff5cf";
    g.beginPath();
    g.arc(0.68 * w, 0.4 * h, 42, 0, tau);
    g.fill();
    ["#809c91", "#496f71", "#2f5054"].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x++)
        g.lineTo(
          x,
          h *
            (0.54 +
              i * 0.13 +
              0.12 * sin((4 * x) / w + i * 1.8) +
              0.05 * sin(x * 0.027 + i)),
        );
      g.lineTo(w, h);
      g.fill();
    });
  }
  function bookCover(g, w, h) {
    g.fillStyle = "#f1e6cf";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#3e4c46";
    g.font = "96px Georgia,serif";
    g.fillText("Form", 42, 107);
    g.fillStyle = "#a95b40";
    g.font = "bold 14px Arial,sans-serif";
    g.fillText("OBJECTS   /   VOLUME   03", 48, 149);
    g.beginPath();
    g.arc(546, 178, 112, 0, tau);
    g.fill();
    g.fillStyle = "#42554f";
    g.beginPath();
    g.moveTo(310, 388);
    g.bezierCurveTo(316, 170, 524, 158, 565, 388);
    g.fill();
    g.fillStyle = "#c1884a";
    g.fillRect(438, 293, 194, 95);
    g.lineWidth = 3;
    g.strokeStyle = "#eee3c6";
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(491, 385, 74 + 9 * i, PI, 2 * PI);
      g.stroke();
    }
    g.fillStyle = "#282c2c";
    g.font = "17px Georgia,serif";
    g.fillText("The everyday collection", 48, 391);
    g.fillRect(48, 337, 30, 2);
    g.fillStyle = "#856e4f33";
    g.fillRect(0, h - 21, w, 4);
  }
  function crema(g, w, h) {
    const r = w * 0.5;
    const light = g.createRadialGradient(r, r, 0, r, r, r);
    light.addColorStop(0, "#93532d");
    light.addColorStop(0.75, "#a36239");
    light.addColorStop(0.92, "#c9945f");
    light.addColorStop(1, "#6d391e");
    g.fillStyle = light;
    g.fillRect(0, 0, w, h);
    g.translate(r, r);
    for (let i = 0; i < 850; i++) {
      const a = random() * tau,
        b = r * (0.76 + 0.24 * random());
      g.fillStyle = i % 2 ? "#ffd0956a" : "#56290d6f";
      g.beginPath();
      g.arc(b * cos(a), b * sin(a), random() * 1.8, 0, tau);
      g.fill();
    }
    g.rotate(-0.44);
    g.translate(0, -20);
    const heart = new Path2D();
    heart.moveTo(0, -65);
    heart.bezierCurveTo(-103, -177, -149, -27, 0, 138);
    heart.bezierCurveTo(149, -27, 103, -177, 0, -65);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = "#ffefc9";
      g.fill(heart);
      g.scale(0.92, 0.94);
      g.fillStyle = "#b16a3c";
      g.fill(heart);
      g.translate(0, -12);
      g.scale(0.84, 0.84);
    }
    g.fillStyle = "#fff4dc";
    g.fill(heart);
    g.resetTransform();
    g.translate(r, r);
    g.rotate(-0.44);
    g.beginPath();
    g.moveTo(-9, -90);
    g.lineTo(0, 142);
    g.lineTo(9, -90);
    g.fill();
  }
  function leafPattern(g, w, h) {
    const glow = g.createLinearGradient(0, 0, w, 0);
    glow.addColorStop(0, "#9f9e81");
    glow.addColorStop(0.35, "#fbf9d4");
    glow.addColorStop(0.5, "#cfce93");
    glow.addColorStop(0.62, "#dddca4");
    glow.addColorStop(1, "#b7b98e");
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 20; i++) {
      const v = (i * h) / 19;
      for (const s of [-1, 1]) {
        g.strokeStyle = "#ffffff66";
        g.lineWidth = 2.1;
        g.beginPath();
        g.moveTo(w / 2, v);
        g.quadraticCurveTo(
          w / 2 + s * w * 0.27,
          v - h * 0.11,
          w / 2 + s * w * 0.5,
          v - h * 0.08,
        );
        g.stroke();
      }
    }
    g.fillStyle = "#fff4b5";
    g.fillRect(w * 0.493, 0, w * 0.014, h);
  }
  function ceramic(g, w, h) {
    g.fillStyle = "#fff5e2";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = random() < 0.5 ? "#7c51392c" : "#45210a33";
      g.beginPath();
      g.arc(random() * w, random() * h, random() ** 3 * 1.68 + 0.19, 0, tau);
      g.fill();
    }
    g.fillStyle = "#88563815";
    for (let i = 0; i < 35; i++) g.fillRect(0, random() * h, w, 0.8);
  }
  // Small chips and long veins of polished limestone. The same surface
  // coordinates cross the join between the worktop and its sink cutout.
  function limestone(g, w, h) {
    const data = g.createImageData(w, h),
      p = data.data;
    for (let y = 0; y < h; y++) {
      const v = (tau * y) / h;
      for (let x = 0; x < w; x++) {
        const u = (tau * x) / w,
          i = (x + y * w) * 4;
        const knot =
          0.65 * cos(4 * u + 3 * v) +
          0.43 * sin(5 * u - v) +
          0.11 * cos(11 * u + 6 * v);
        const fault = sin(3 * u + 2 * v + knot + 0.09 * sin(v * 17 + 13 * u));
        const f =
          232 +
          12 * knot -
          29 * fold(fault, 0.074) +
          17 * random() -
          32 * pow(random(), 22);
        p.set([f, f - 3, f - 9, 255], i);
      }
    }
    g.putImageData(data, 0, 0);
    for (let i = 0; i < 1950; i++) {
      g.fillStyle = i % 3 ? "#71644a36" : "#ffffffb3";
      g.fillRect(random() * w, random() * h, 1.7 * random(), random() * 1.5);
    }
  }
  function finish(name) {
    if (materials.has(name)) return materials.get(name);
    if (name === "contact") {
      const map = texture(96, 96, (g) => {
        const wash = g.createRadialGradient(48, 48, 0, 48, 48, 47);
        wash.addColorStop(0, "#211205b0");
        wash.addColorStop(0.52, "#25100470");
        wash.addColorStop(1, "#25100400");
        g.fillStyle = wash;
        g.fillRect(0, 0, 96, 96);
      });
      const material = new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
      });
      materials.set(name, material);
      return material;
    }
    let options = { roughness: 0.73, vertexColors: true };
    if (name === "wood" || name === "linen" || name === "ticking") {
      const wood = name === "wood";
      const map = wood
        ? texture(768, 384, grain)
        : name === "ticking"
          ? finish("linen").map
          : texture(384, 384, cloth);
      Object.assign(options, {
        map,
        bumpMap: map,
        bumpScale: wood ? 0.03 : 0.065,
        roughnessMap: map,
        roughness: wood ? 0.59 : 0.98,
      });
    }
    if (name === "ticking") {
      options.map = texture(640, 640, (g, w, h) => {
        cloth(g, w, h);
        g.globalCompositeOperation = "multiply";
        for (let side = -1; side <= 1; side++) {
          const x = w * (0.5 + 0.165 * side);
          g.fillStyle = "#b35a39";
          g.fillRect(x - 16, 0, 32, h);
          g.fillStyle = "#bc845d";
          for (const edge of [-22, 20]) g.fillRect(x + edge, 0, 2, h);
        }
      });
      options.bumpMap = options.roughnessMap = finish("linen").map;
    }
    if (name === "twill") {
      const map = texture(672, 384, (g, w, h) => {
        cloth(g, w, h);
        g.globalCompositeOperation = "multiply";
        // Herringbone yarns and unequal selvedges at the two folded ends.
        for (let y = -6; y < h + 6; y += 4) {
          g.strokeStyle = y % 8 ? "#84542c59" : "#ab895433";
          g.lineWidth = 1.32;
          g.beginPath();
          for (let i = 0; i <= w / 16; i++) g.lineTo(16 * i, y + 6 * (i % 2));
          g.stroke();
        }
        for (const [x, width, color] of [
          [18, 4, "#815232"],
          [27, 15, "#bc8147"],
          [47, 3, "#815232"],
          [555, 3, "#a36f42"],
          [562, 20, "#bc8147"],
          [586, 3, "#a36f42"],
          [614, 5, "#815232"],
          [624, 14, "#ba7b42"],
          [643, 3, "#815232"],
        ]) {
          g.fillStyle = color;
          g.fillRect(x, 0, width, h);
        }
      });
      Object.assign(options, {
        map,
        bumpMap: map,
        bumpScale: 0.078,
        roughness: 0.96,
      });
    }
    if (name === "cane") {
      const map = texture(128, 128, (g, w, h) => {
        g.fillStyle = "#62422a";
        g.fillRect(0, 0, w, h);
        for (const [a, n] of [
          [PI / 4, 1],
          [-PI / 4, 1],
          [0, 2],
          [PI / 2, 2],
        ]) {
          g.save();
          g.rotate(a);
          for (let i = -6; i <= 6; i++)
            for (let j = 0; j < n; j++) {
              const x =
                i * (a === 0 || a === PI / 2 ? 64 : 32 * sqrt(2)) +
                (n === 2 ? j * 14 - 7 : 0);
              g.fillStyle = "#422a1b96";
              g.fillRect(x - 9, -200, 18, 400);
              g.fillStyle = "#bf8d52";
              g.fillRect(x - 5, -200, 10, 400);
              g.fillStyle = "#f4ce8f";
              g.fillRect(x - 4, -200, 7, 400);
            }
          g.restore();
        }
      });
      Object.assign(options, {
        map,
        bumpMap: map,
        bumpScale: 0.056,
        roughness: 0.68,
      });
    }
    if (name === "kilim") {
      const map = texture(1440, 960, tapestry);
      Object.assign(options, {
        map,
        roughness: 1,
        bumpMap: map,
        bumpScale: 0.05,
      });
    }
    if (name === "ceramic") {
      const map = texture(512, 384, ceramic);
      Object.assign(options, {
        map,
        bumpMap: map,
        bumpScale: 0.035,
        roughness: 0.29,
      });
    }
    if (name === "leaves") {
      const map = texture(256, 512, leafPattern);
      Object.assign(options, {
        map,
        bumpMap: map,
        bumpScale: 0.048,
        roughness: 0.63,
        side: T.DoubleSide,
      });
    }
    if (name === "folio") {
      const map = texture(672, 480, bookCover);
      Object.assign(options, { map, roughness: 0.78 });
    }
    if (name === "crema") {
      const map = texture(384, 384, crema);
      Object.assign(options, { map, roughness: 0.37 });
    }
    if (name === "pages") {
      const map = texture(64, 128, (g, w, h) => {
        g.fillStyle = "#fff3dc";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < h; i++) {
          g.fillStyle = "rgba(121,79,38," + random() ** 3 * 0.32 + ")";
          g.fillRect(0, i, w, 1);
        }
      });
      Object.assign(options, { map, roughness: 0.86 });
    }
    if (name === "metal")
      Object.assign(options, { roughness: 0.32, metalness: 0.36 });
    if (name === "alloy")
      Object.assign(options, { roughness: 0.205, metalness: 0.67 });
    if (name === "enamel") Object.assign(options, { roughness: 0.21 });
    if (name === "stone") {
      const map = texture(576, 288, limestone);
      Object.assign(options, {
        map,
        roughnessMap: map,
        roughness: 0.4,
        bumpMap: map,
        bumpScale: 0.013,
      });
    }
    if (name === "leaf")
      Object.assign(options, { roughness: 0.6, side: T.DoubleSide });
    if (name === "screen") {
      const map = texture(512, 320, monitor);
      Object.assign(options, {
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
    }
    if (name === "shade")
      Object.assign(options, {
        emissive: "#ffb96a",
        emissiveIntensity: 0.7,
        side: T.DoubleSide,
      });
    const m =
      name === "linen" || name === "ticking"
        ? new T.MeshPhysicalMaterial({
            ...options,
            sheen: 0.31,
            sheenColor: "#d6cbc0",
            sheenRoughness: 0.8,
          })
        : new T.MeshStandardMaterial(options);
    materials.set(name, m);
    return m;
  }

  // Merge by finish so books, seams and plant leaves do not each require a draw call.
  const groups = new Map();
  let frame = new T.Matrix4(),
    hinge = null;
  // Keep fittings, pulls and door fronts together when batching by material.
  function door(side, x, z, build) {
    hinge = { side, x, z };
    build();
    hinge = null;
  }
  function at(x, y, z, angles, fn) {
    const previous = frame;
    const matrix = new T.Matrix4().makeRotationFromEuler(
      new T.Euler(...angles),
    );
    frame = previous.clone().multiply(matrix.setPosition(x, y, z));
    fn();
    frame = previous;
  }
  function part(
    g,
    color,
    surface = "plain",
    x = 0,
    y = 0,
    z = 0,
    angles = null,
  ) {
    const tinted = typeof color === "number";
    const key = surface + (tinted ? "-tone" : "") + (hinge ? hinge.side : "");
    if (!groups.has(key)) groups.set(key, { surface, tinted, hinge, data: [] });
    const { position: p, normal: n, uv } = g.attributes;
    const base = tinted ? new T.Color(color, color, color) : new T.Color(color);
    const colors = new Float32Array(3 * p.count);
    const vertical =
      surface === "wood" && g.parameters?.height > g.parameters?.width;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i),
        Y = p.getY(i),
        Z = p.getZ(i);
      if (
        !g.userData.structured &&
        (surface === "wood" || surface === "linen")
      ) {
        const a = abs(n.getX(i)),
          b = abs(n.getY(i)),
          c = abs(n.getZ(i));
        const u = a > max(b, c) ? Z : X,
          v = b >= max(a, c) ? Z : Y;
        if (surface === "linen") uv.setXY(i, u / 23, v / 23);
        else if (
          g.parameters?.depth > g.parameters?.width * 1.08 &&
          g.parameters.depth > g.parameters.height &&
          c < 0.7
        )
          uv.setXY(i, Z / 94, (a > b ? Y : X) / 39);
        else uv.setXY(i, (vertical ? v : u) / 102, (vertical ? u : v) / 42);
      }
      if (surface === "kilim") uv.setXY(i, 0.5 + X / 240, 0.5 + Z / 165);
      if (surface === "cane") uv.setXY(i, X / 5, Y / 5);
      if (surface === "stone") uv.setXY(i, (X + x + Y) / 116, (Z + z + Y) / 58);
      let k = 0.946 + 0.054 * n.getY(i);
      if (g.userData.structured) {
        k = g.userData.structured[i];
      } else if (surface === "leaf" || surface === "leaves") {
        const radius = sqrt(X * X + Z * Z);
        k *= min(1.52, 0.72 + Y * 0.023 + radius * 0.036);
      } else if (surface === "ceramic") {
        k *= min(1.08, 0.58 + Y * 0.039) + min(0.12, X * 0.008);
      } else if (surface === "linen") {
        k *= 1 + 0.13 * n.getY(i) + min(0.12, max(-0.31, Y * 0.015));
      } else if (surface === "wood" || surface === "plain") {
        k *= 0.94 + 0.13 * n.getY(i) + min(0.1, max(-0.15, Y * 0.018));
      }
      if (surface === "shade") k *= 0.87 + 0.13 * cos(48 * Math.atan2(Z, X));
      base.toArray(colors, 3 * i);
      for (let j = 0; j < 3; j++) colors[3 * i + j] *= k;
    }
    if (angles)
      g.applyMatrix4(
        new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)),
      );
    g.translate(x, y, z).applyMatrix4(frame);
    groups.get(key).data.push({ g, colors });
  }
  function batch({ surface, tinted, hinge, data }) {
    let nv = 0,
      ni = 0;
    for (const { g } of data) {
      nv += g.attributes.position.count;
      ni += g.index?.count ?? g.attributes.position.count;
    }
    const mesh = new T.BufferGeometry(),
      idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    for (const field of ["position", "normal", "color", "uv"]) {
      const size = field === "uv" ? 2 : 3;
      mesh.setAttribute(
        field,
        new T.BufferAttribute(new Float32Array(nv * size), size),
      );
    }
    let offset = 0,
      start = 0;
    for (const { g, colors } of data) {
      for (const field of ["position", "normal", "uv"]) {
        const attr = g.attributes[field];
        mesh.attributes[field].array.set(attr.array, offset * attr.itemSize);
      }
      mesh.attributes.color.array.set(colors, offset * 3);
      for (let i = 0; i < (g.index?.count ?? g.attributes.position.count); i++)
        idx[start++] = offset + (g.index ? g.index.getX(i) : i);
      offset += g.attributes.position.count;
      g.dispose();
    }
    mesh.setIndex(new T.BufferAttribute(idx, 1));
    return { geometry: mesh, surface, tinted, hinge };
  }

  // Project the bevel vertices onto a rounded profile, keeping the same
  // analytic normal at the shared edges of adjacent box faces.
  function block(x, y, z, w, h, d, r, c, mat, angles) {
    if (!r) return part(new T.BoxGeometry(w, h, d), c, mat, x, y, z, angles);
    const count = r > 2 ? 8 : 4;
    r = min(r, w * 0.499, h * 0.499, d * 0.499);
    const g = new T.BoxGeometry(w, h, d, count - 1, count - 1, count - 1);
    const { position: p, normal: n } = g.attributes;
    const extent = vec(w / 2, h / 2, d / 2),
      point = vec(),
      normal = vec();
    for (let i = 0; i < p.count; i++) {
      point.fromBufferAttribute(p, i);
      for (const axis of ["x", "y", "z"]) {
        normal[axis] =
          Math.sign(point[axis]) *
          (1 -
            Math.round(
              ((1 - abs(point[axis]) / extent[axis]) * (count - 1)) / 2,
            ) /
              (count / 2 - 1));
        point[axis] = Math.sign(point[axis]) * (extent[axis] - r);
      }
      normal.normalize();
      point.addScaledVector(normal, r);
      p.setXYZ(i, point.x, point.y, point.z);
      n.setXYZ(i, normal.x, normal.y, normal.z);
    }
    part(g, c, mat, x, y, z, angles);
  }
  function rod(a, b, r1, r2, color, mat = "wood", sides = 20) {
    const A = vec(...a),
      B = vec(...b),
      dir = B.clone().sub(A);
    const tube = new T.CylinderGeometry(r2, r1, dir.length(), sides);
    if (mat === "wood") {
      const uv = tube.attributes.uv;
      tube.userData.structured = new Float32Array(uv.count);
      for (let i = 0; i < uv.count; i++) {
        const k = uv.getY(i);
        tube.userData.structured[i] = 0.73 + 0.16 * k;
        uv.setXY(i, (k * dir.length()) / 75, uv.getX(i) * 0.58);
      }
    }
    tube.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), dir.normalize()),
    );
    part(tube, color, mat, ...A.lerp(B, 0.5).toArray());
  }
  function turned(x, y, z, profile, c, mat = "ceramic", sides = 32) {
    const g = new T.LatheGeometry(
      profile.map(([a, b]) => new T.Vector2(a, b)),
      sides,
    );
    part(g, c, mat, x, y, z);
  }
  function cord(points, r, c, mat = "plain", closed = false) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => vec(...p)),
      closed,
    );
    part(new T.TubeGeometry(curve, points.length * 2, r, 5, closed), c, mat);
  }
  function legs(w, d, height, r, paint) {
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const a = [x * w * 0.415, 0, z * d * 0.417],
          b = [x * w * 0.364, height, z * d * 0.344];
        rod(a, b, r * 0.61, r, paint);
        rod(a, [a[0], 1.25, a[2]], r * 0.635, r * 0.655, "#ae8243", "metal");
      }
  }

  const brass = "#cd9652",
    oak = "#a66c42",
    walnut = "#75462e",
    cream = "#f7ebd6";
  function contact(x, y, z, w, d) {
    part(new T.PlaneGeometry(w, d), "#ffffff", "contact", x, y + 0.09, z, [
      -PI / 2,
      0,
      0,
    ]);
  }
  // A cut of fabric with its own grain, relief and ambient shading at the seams.
  function clothPanel(cols, rows, sample, color, kind = "linen") {
    const g = new T.PlaneGeometry(2, 2, cols, rows);
    const { position: p, uv } = g.attributes;
    const baked = (g.userData.structured = new Float32Array(p.count));
    for (let i = 0; i < p.count; i++) {
      const [x, y, z, u, v, k] = sample(p.getX(i), p.getY(i));
      p.setXYZ(i, x, y, z);
      uv.setXY(i, u / 23, v / 23);
      baked[i] = k;
    }
    g.computeVertexNormals();
    part(g, color, kind);
  }
  function rim(n, m) {
    const points = [];
    for (let i = 0; i < n; i++) points.push([(2 * i) / n - 1, -1]);
    for (let j = 0; j < m; j++) points.push([1, (2 * j) / m - 1]);
    for (let i = 0; i < n; i++) points.push([1 - (2 * i) / n, 1]);
    for (let j = 0; j < m; j++) points.push([-1, 1 - (2 * j) / m]);
    return points;
  }
  function fold(t, w) {
    return Math.exp(-((t / w) ** 2));
  }
  function pad(w, h, d, index, back) {
    const n = back ? 38 : 28,
      m = back ? 26 : 22;
    const rx = w / 2 - 1.83,
      ry = h / 2 - 1.83,
      rz = d / 2;
    // Round the four corners and ease the face outwards under fill pressure.
    // The same outline stitches the back, side gusset and front together.
    function front(u, v, side = 1) {
      const corner = pow(1 + pow(abs(u * v), 10), -0.1);
      const fill = pow(max(0, (1 - u * u) * (1 - v * v)), 0.43);
      const edge = sin(8 * v + index) * 0.23 + cos(v * 11 + index) * 0.09;
      const x = u * (rx * corner + edge);
      const y =
        v *
        (ry * corner + 0.18 * cos(9 * u - index) + 0.13 * sin(4 * u + index));
      const wave =
        0.17 * sin(5 * u + v * 6 + index) + 0.11 * sin(v * 13 - 2 * u - index);
      let z = rz - 3.35 + 3.95 * fill + wave;
      let ao =
        1 -
        0.235 * pow(abs(u), 8) -
        (back ? 0.18 : 0.3) * pow(max(0, back ? -v : v), 4);
      if (back) {
        for (const s of [-1, 1]) {
          const dx = x - s * w * 0.177,
            dy = y - 4.7;
          const tension = fold(dx, 3.25) * fold(dy, 4);
          z -= side > 0 ? tension * 2.85 : 0;
          z -= 0.43 * fold(dx - dy * 0.43, 1.1) * fold(dy, 8);
          z -= 0.33 * fold(dx + dy * 0.4, 1.1) * fold(dy, 7);
          ao -= tension * 0.29;
        }
        z += 0.31 * fold(v + 0.51, 0.31) - 0.44 * fold(v + 0.82, 0.07);
      } else {
        z -= 0.69 * fold(v + 0.1, 0.48) * fold(u, 0.68);
        z -= 0.38 * fold(abs(u) - 0.78, 0.064) * fold(v - 0.52, 0.38);
      }
      if (index !== 1) {
        const offset = index === 2 ? 0.13 : -0.1;
        ao *=
          1 -
          0.51 *
            fold(u - offset, 0.58) *
            fold(v - (back ? 0.05 : 0.38), back ? 0.6 : 0.34);
      }
      z -=
        0.32 *
        (fold(u - 0.45 * v - 0.23, 0.068) + fold(u + 0.4 * v + 0.2, 0.067)) *
        pow(abs(v), 5) *
        fill;
      return [x, y, side * z, x, y, ao];
    }
    clothPanel(n, m, front, back ? 1.14 : 1.27);
    clothPanel(n, m, (u, v) => front(-u, v, -1), 0.89);
    const path = rim(n, m);
    clothPanel(
      path.length,
      6,
      (angle, t) => {
        const i = Math.round((angle + 1) * path.length * 0.5) % path.length;
        const [u, v] = path[i];
        const [x, y, a, , , ao] = front(u, v);
        const s = (1 - t * t) * 1.57;
        const dx = u ** 9,
          dy = v ** 9,
          scale = s / Math.hypot(dx, dy);
        return [
          x + dx * scale,
          y + dy * scale,
          a * t,
          (i * (w + h) * 2) / path.length,
          a * t,
          ao * (0.87 + 0.19 * t),
        ];
      },
      back ? 1.07 : 1.18,
    );
    const edge = path
      .filter((_, i) => i % 2 === 0)
      .map(([u, v]) => front(u, v).slice(0, 3));
    cord(edge, 0.21, 0.9, "plain", true);
    if (back) {
      for (const s of [-1, 1]) {
        const button = new T.SphereGeometry(1.07, 12, 8);
        button.scale(1, 0.92, 0.62);
        part(button, 0.7, "linen", s * w * 0.177, 4.7, rz - 1.82);
      }
    }
  }

  function pillow(x, y, z, size, angle, striped) {
    at(x, y, z, [-0.43, angle * 0.8, angle], () => {
      const radius = size / 2;
      const point = (u, v, s) => {
        const k = max(0, (1 - u * u) * (1 - v * v));
        const u2 = u * u,
          v2 = v * v;
        const seam = pow(1 + pow(abs(u * v), 24), -1 / 24);
        const pleat =
          fold(v + 0.44 * u - 0.28, 0.068) +
          fold(v - 0.39 * u + 0.23, 0.08) +
          0.8 * fold(v + u * 0.09 + 0.6, 0.064);
        const crease =
          fold(u + 0.41 * v - 0.3, 0.068) +
          fold(u - 0.3 * v + 0.26, 0.09) +
          fold(u - v * 0.15 - 0.51, 0.053);
        const dent = pow(abs(u), 4) * pleat + pow(abs(v), 5) * crease;
        const x =
          radius * u * seam * (0.88 + 0.12 * v2 + 0.021 * sin(6 * v + angle));
        const y =
          radius *
          v *
          seam *
          (0.86 + 0.14 * u2 + 0.026 * cos(7 * u + angle * 5));
        const z =
          s *
            radius *
            pow(k, 0.58) *
            (0.55 -
              0.29 * dent +
              0.018 * sin(10 * u + 4 * v) +
              0.014 * sin(17 * v - 4 * u)) +
          0.57 * sin(3 * u - 2 * v) +
          0.75 * cos(4 * v + 3 * u) +
          0.58 * sin(2 * u + 4 * v);
        return [
          x,
          y,
          z,
          11.5 * (u + 1),
          11.5 * (v + 1),
          0.96 - 0.21 * dent + 0.12 * v,
        ];
      };
      const linen = striped ? "#fff3da" : "#e5944d";
      for (const s of [-1, 1]) {
        clothPanel(
          38,
          32,
          (u, v) => point(s * u, v, s),
          linen,
          striped ? "ticking" : "linen",
        );
      }
      cord(
        rim(19, 16).map(([u, v]) => point(u, v, 1).slice(0, 3)),
        0.22,
        striped ? "#d2ad82" : "#ad5b30",
        "plain",
        true,
      );
    });
  }

  // A bent ash rail, with a broad hand rest and a rounded, tapered nose.
  function arm(sign) {
    const centered = sign * 33.3;
    for (const [a, b] of [
      [
        [-0.9, 17, -22],
        [0, 57, -30],
      ],
      [
        [0, 17, 25],
        [0, 51, 20],
      ],
    ]) {
      rod(
        [centered + a[0], a[1], a[2]],
        [centered + b[0], b[1], b[2]],
        2.05,
        1.97,
        walnut,
      );
    }
    const g = new T.PlaneGeometry(2, 2, 24, 34),
      { position: p, uv } = g.attributes;
    const baked = (g.userData.structured = new Float32Array(p.count));
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) * PI,
        t = (sin((p.getY(i) * PI) / 2) + 1) / 2;
      const h = 54.2 - 3.6 * t + 3.2 * cos(t * PI) - 1.27 * sin(t * tau);
      const stem = sqrt(max(0.0001, 1 - pow(abs(2 * t - 1), 22)));
      const x = cos(a) * (3.1 + 1.25 * sin(2 * t)) * stem;
      const y = sin(a) * 1.92 * stem;
      const z = 68 * t - 32;
      p.setXYZ(i, x + sign * 0.4 * sin(t * PI), h + y, z);
      uv.setXY(i, t * 0.91, 0.5 + a * 0.1);
      baked[i] = 0.97 + 0.18 * y;
    }
    g.computeVertexNormals();
    part(g, "#b57b4b", "wood", centered, 0, 0);
  }
  // Drape follows the right arm from the seat to the hanging hem. Sample
  // the same curve for piping and fringe so they stay sewn to the fabric.
  function throwBlanket() {
    const line = new T.CatmullRomCurve3(
      [
        [64, 43.4],
        [77, 43.5],
        [84.4, 43.1],
        [87.2, 45],
        [87.6, 51.5],
        [89.8, 56.1],
        [94.4, 57.4],
        [98, 56.1],
        [99.62, 52.2],
        [99.62, 42],
        [99.62, 32],
        [99.5, 21],
      ].map(([x, y]) => vec(x, y, 0)),
    );
    const sections = 54;
    const path = Array.from({ length: sections + 1 }, (_, i) => [
      line.getPointAt(i / sections),
      line.getTangentAt(i / sections),
    ]);
    const point = (u, v) => {
      const [p, t] = path[Math.round((u + 1) * 0.5 * sections)];
      const outer = min(1, max(0, (u - 0.1) * 3));
      const weave =
        sin(12 * v + 1.8 * u) +
        0.51 * cos(18 * v - 1.9 * u) +
        0.23 * sin(29 * v + u);
      const lift = 0.21 + (0.39 + 0.085 * outer) * weave;
      const waviness = 1.28 * sin(5 * v + u) + 0.37 * cos(13 * v - u);
      return [
        p.x - lift * t.y,
        p.y + lift * t.x + outer * waviness,
        16.9 - 20.4 * v + 1.3 * sin(6 * u) + 0.4 * sin(11 * u - 0.6 * v),
        11.5 * (u + 1),
        11.5 * (1 + v),
        0.96 + 0.1 * weave - 0.22 * outer,
      ];
    };
    clothPanel(sections, 52, point, "#ffeed1", "twill");
    for (const v of [-1, 1])
      cord(
        path.map((_, i) => point((2 * i) / sections - 1, v).slice(0, 3)),
        0.19,
        "#d4b995",
      );
    for (let i = 0; i < 25; i++) {
      const [x, y, z] = point(1, i / 12 - 1);
      for (const s of [-1, 1]) {
        const foot = [
          Math.min(100.62, x + 0.47 * sin(i)),
          y - 3.2 - 0.63 * sin(i * 3 + s),
          z + s * 0.38,
        ];
        rod([x, y + 0.15, z], foot, 0.26, 0.16, "#f0e1cb", "plain", 5);
      }
    }
  }
  function lounge(chair) {
    const w = chair ? 76 : 202,
      d = chair ? 76 : 88,
      armW = chair ? 7.5 : 13,
      count = chair ? 1 : 3;
    legs(w, d, 16, 3.2, walnut);
    block(
      0,
      16,
      0,
      w - 2,
      7,
      d - 1,
      2,
      chair ? oak : 0.58,
      chair ? "wood" : "linen",
    );
    block(
      0,
      23,
      0,
      chair ? w - 0.6 : w - 4,
      11,
      d - 1,
      4,
      chair ? 0.88 : 0.83,
      "linen",
    );
    if (!chair) {
      block(0, 14.7, 0, w - 2.4, 3.8, d - 1, 1.4, "#835532", "wood");
      block(0, 17.5, 0, w - 2.9, 1.9, d - 1.3, 0.86, 0.48, "linen");
    }
    block(0, 42, -d / 2 + 4, w - 1, 48, 8, 3, 0.79, "linen");
    const span = (w - armW * 2) / count;
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * span;
      at(x, 35, 11, [-PI / 2 + 0.025, 0.002 * i, 0.003], () =>
        pad(span - 0.1, d - 22, 15, i, false),
      );
      at(
        x,
        52,
        -d / 2 + 16,
        [-0.17 - 0.012 * sin(i * 2), 0.007 * cos(i), 0.013 * sin(i + 2)],
        () => pad(span - 0.25, 47, 20, i, true),
      );
    }
    for (const side of [-1, 1]) {
      const x = (side * (w - armW)) / 2;
      if (chair) arm(side);
      else {
        const inset = side > 0 ? 1.2 : 0;
        block(x - inset, 37, 0, armW - inset * 2, 39, d, 5, 1, "linen");
        at(x - inset, 56, -1, [-PI / 2, 0, 0], () =>
          cord(
            rim(14, 28).map(([u, v]) => {
              const k = pow(1 + pow(abs(u * v), 8), -0.125);
              return [u * (4.5 - inset) * k, v * 40 * k, -0.6];
            }),
            0.17,
            0.82,
            "plain",
            true,
          ),
        );
      }
    }
    if (!chair) {
      throwBlanket();
      pillow(-63, 55, -7, 37, 0.2, false);
    }
    pillow(
      chair ? -1 : 63,
      chair ? 53 : 55.5,
      chair ? 0 : -4,
      chair ? 30 : 36,
      chair ? -0.11 : -0.19,
      true,
    );
  }
  function book(x, y, z, w, h, d, cover, angle = 0) {
    at(x, y, z, [0, angle, 0], () => {
      block(
        0,
        h * 0.5,
        -0.24,
        w - 0.8,
        h - 0.24,
        d - 0.76,
        0,
        "#efdfbe",
        "pages",
      );
      block(0, h * 0.5, d * 0.5 - 0.28, w, h, 0.56, 0.2, cover);
      for (const v of [0.09, h - 0.09]) block(0, v, 0, w, 0.18, d, 0, cover);
      block(
        w * 0.18,
        h * 0.5,
        d * 0.5 + 0.035,
        w * 0.32,
        h * 0.15,
        0.07,
        0,
        "#e1c396",
      );
      block(
        -w * 0.3,
        h * 0.5,
        d * 0.5 + 0.035,
        w * 0.03,
        h * 0.7,
        0.07,
        0,
        "#e1c396",
      );
      block(
        -w * 0.08,
        h + 0.015,
        -d * 0.21,
        w * 0.57,
        0.03,
        d * 0.16,
        0,
        "#cc8b57",
      );
      block(
        -w * 0.17,
        h + 0.015,
        -d * 0.035,
        w * 0.38,
        0.03,
        d * 0.025,
        0,
        "#f9e9ca",
      );
    });
  }
  function coffee(x, y, z) {
    contact(x, y, z, 26, 24);
    const porcelain = "#ffeed4";
    turned(
      x,
      y,
      z,
      [
        [0, 0],
        [4, 0],
        [8, 0.8],
        [8, 1.1],
        [7, 1.26],
        [3.2, 0.6],
        [0, 0.6],
      ],
      "#dcc4a1",
    );
    turned(
      x,
      y + 0.6,
      z,
      [
        [0, 0],
        [3.2, 0],
        [3.8, 1],
        [4.6, 6.7],
        [4.54, 7],
        [4.31, 7],
        [4.2, 6.8],
        [3.7, 1],
        [0, 1],
      ],
      porcelain,
    );
    part(
      new T.TorusGeometry(2, 0.55, 8, 22),
      porcelain,
      "ceramic",
      x + 4.45,
      y + 4.22,
      z,
    );
    part(
      new T.CylinderGeometry(4.2, 4, 0.18, 32),
      "#b06a39",
      "plain",
      x,
      y + 6.66,
      z,
    );
    part(new T.CircleGeometry(4.14, 52), "#ffffff", "crema", x, y + 6.78, z, [
      -PI / 2,
      0,
      0,
    ]);
    part(
      new T.TorusGeometry(4.05, 0.093, 5, 32),
      "#c58852",
      "ceramic",
      x,
      y + 6.75,
      z,
      [PI / 2, 0, 0],
    );
  }
  function writingDesk() {
    legs(123, 62, 73, 3.3, walnut);
    block(0, 74, 0, 130, 4, 65, 1.7, 1.1, "wood");
    block(0, 66, 0, 91, 11, 54, 0.8, 0.61, "wood");
    for (const x of [-22.5, 22.5]) {
      block(x, 66, 27, 44.6, 10.4, 1.9, 0.5, 0.95, "wood");
      block(x, 67, 29, 10, 1, 2, 0.3, brass, "metal");
    }
    at(-10, 76, -1, [0, -0.05, 0], () => {
      block(0, 0.7, 0, 39, 1.4, 25, 0.65, "#c0c2c3", "metal");
      block(0, 1.45, 6, 14, 0.2, 9, 0.08, "#9b9fa0", "metal");
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 13; j++)
          block(
            (j - 6) * 2.63,
            1.5,
            -10 + i * 2.55,
            2.47,
            0.21,
            2.35,
            0,
            "#303433",
          );
      at(0, 13, -14.6, [-0.19, 0, 0], () => {
        block(0, 0, 0, 39, 24, 1, 0.49, "#393d40", "metal");
        part(new T.PlaneGeometry(36.5, 21.5), "#ffffff", "screen", 0, 0, 0.56);
      });
    });
    contact(-10, 76, -1, 65, 42);
    // The brass neck and frosted shade move with the desktop.
    contact(-48, 76, -14, 24, 24);
    turned(
      -48,
      76,
      -14,
      [
        [0, 0],
        [8.6, 0],
        [8.6, 1],
        [8, 1.6],
        [6.4, 2],
        [1.2, 2],
        [1.2, 27],
        [2.2, 28],
        [2.2, 30],
        [0, 30],
      ],
      brass,
      "metal",
    );
    turned(
      -48,
      76,
      -14,
      [
        [0, 27],
        [11, 27],
        [11.8, 27.5],
        [12, 28],
        [11.9, 30.2],
        [11, 32.5],
        [9, 35],
        [6, 36.6],
        [3, 37.3],
        [0, 37.6],
      ],
      "#ffefd5",
      "shade",
      56,
    );
    part(
      new T.TorusGeometry(11.85, 0.26, 6, 56),
      brass,
      "metal",
      -48,
      103.65,
      -14,
      [PI / 2, 0, 0],
    );
    coffee(33, 76, 1);
    book(38, 76, -19, 23, 1.8, 16, "#6c7560", 0.11);
    rod([28, 78, -22], [42, 78, -17], 0.36, 0.36, brass, "metal");
  }
  function table() {
    legs(98, 47, 39, 3, walnut);
    // A continuous turned bevel follows the oval, above a narrow shadow line.
    const profile = [
      [0.0000001, 37],
      [0.78, 37],
      [0.89, 37.2],
      [0.94, 37.7],
      [0.98, 38.6],
      [1, 39.9],
      [0.999, 40.8],
      [0.993, 41.5],
      [0.984, 41.86],
      [0.967, 42],
      [0.0000001, 42],
    ];
    const rim = new T.PlaneGeometry(2, 2, 104, profile.length - 1);
    const { position: p, uv } = rim.attributes;
    const baked = (rim.userData.structured = new Float32Array(p.count));
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) * PI;
      const [k, height] =
        profile[Math.round((p.getY(i) + 1) * 0.5 * (profile.length - 1))];
      const x = k * 56 * Math.sign(cos(a)) * pow(abs(cos(a)), 0.72);
      const z = -k * 27.5 * Math.sign(sin(a)) * pow(abs(sin(a)), 0.72);
      p.setXYZ(i, x, height, z);
      uv.setXY(i, 0.53 + x / 111, 0.52 + (z + height - 42) / 49);
      baked[i] = 0.63 + (0.43 * (height - 37)) / 5;
    }
    rim.computeVertexNormals();
    part(rim, 1.14, "wood");
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        rod(
          [x * 35.8, 34, z * 16.2],
          [x * 35.7, 37.2, z * 16.2],
          3.1,
          4.7,
          walnut,
        );
      }
    contact(-17, 42, -1, 53, 40);
    book(-17, 42, -1, 32, 3, 24, "#345452", 0.07);
    book(-19, 45, -2, 27, 2, 20, "#efe2c7", -0.09);
    at(-19, 47.06, -2, [0, -0.09, 0], () => {
      part(new T.PlaneGeometry(26.96, 19.96), "#ffffff", "folio", 0, 0, 0, [
        -PI / 2,
        0,
        0,
      ]);
    });
    coffee(25, 42, 3);
  }
  function casework(shelf) {
    const h = shelf ? 87 : 58,
      w = shelf ? 108 : 80,
      d = shelf ? 35 : 60;
    legs(w, d, 13, 2.4, walnut);
    for (const y of [11.5, h - 2]) block(0, y, 0, w, 4, d, 1, 1.05, "wood");
    block(0, h / 2 + 3, -d / 2 + 1, w - 3, h - 16, 2, 0, 0.48, "wood");
    for (const x of [-1, 1])
      block(
        x * (w / 2 - 1.75),
        h / 2 + 4,
        0,
        3.5,
        h - 16,
        d,
        0.6,
        0.94,
        "wood",
      );
    if (!shelf) {
      for (const side of [-1, 1]) {
        door(side, side * 36.2, 28.5, () => {
          block(side * 18.2, 33.7, 27, 36, 40, 3, 0.7, 1, "wood");
          block(side * 5, 39, 29.3, 1.6, 7, 1.4, 0.45, brass, "metal");
        });
      }
      block(0, 33.5, -1, 73, 1.7, 49, 0.42, 0.81, "wood");
      for (const y of [13.5, 34.4]) {
        for (let i = 0; i < 3; i++) {
          book(
            -19,
            y + i * 3.5,
            1,
            26,
            3.5,
            22,
            ["#63756f", "#e4c28b", "#b46445"][i],
            0.035 * i,
          );
        }
        block(15, y + 6, 0, 27, 12, 31, 0.88, "#efe2c6", "linen");
        block(15, y + 7, 15.5, 8, 1.8, 0.42, 0.2, "#946038", "wood");
      }
      return;
    }
    // Caned doors hide only the lower bay. Their brass pulls swing with
    // the rails, leaving the open upper shelves readable from across a room.
    for (const side of [-1, 1]) {
      door(side, 50.15 * side, 17.25, () => {
        const x = 25.2 * side;
        block(x, 29.75, 15.25, 46, 27.4, 1.85, 0.35, "#fff5de", "cane");
        for (const y of [15.5, 44]) {
          block(x, y, 15.6, 49.9, 3.55, 3, 0.47, 1, "wood");
        }
        for (const dx of [-23.2, 23.2]) {
          block(x + dx, 29.75, 15.6, 3.5, 25, 3, 0.39, 1, "wood");
        }
        rod(
          [side * 2.1, 32.7, 17],
          [side * 2.1, 32.7, 18.33],
          0.46,
          0.46,
          brass,
          "metal",
        );
        rod(
          [side * 2.1, 32.7, 18.28],
          [side * 2.1, 32.7, 19.1],
          1.21,
          1.16,
          brass,
          "metal",
        );
      });
    }
    block(0, 47.75, 0, 103, 3.5, 34, 0.36, 0.99, "wood");
    const colors = [
      "#435e58",
      "#b04f36",
      "#e9c28f",
      "#faf1d9",
      "#95422a",
      "#425c68",
      "#dbaf69",
    ];
    for (let j = 0; j < 2; j++) {
      const y = j ? 49.5 : 13.5;
      const start = j ? -47 : -14;
      for (let i = 0; i < 13; i++) {
        const x = start + 5 * i,
          t = 21 + ((i * 7 + j * 9) % 11),
          z = random() * 3 + 10;
        const color = colors[(i + 3 * j) % 7];
        block(x, y + t / 2, z - 11, 4.8, t, 22, 0, color);
        block(x, y + t - 0.09, z - 11, 4, 0.21, 21, 0, cream);
        block(x, y + t / 2, z, 4.8, t, 1, 0.44, color);
        for (const p of [y + t - 4, y + t - 5, y + 2])
          block(x, p, z + 0.5, 3.9, 0.36, 0.07, 0, "#eddab0");
      }
      for (let i = 0; i < 5; i++)
        book(
          j ? 32 : -33,
          y + i * 4,
          0,
          28,
          4,
          24,
          colors[i + j],
          0.05 * sin(i * 4),
        );
    }
    turned(
      -26,
      h,
      -2,
      [
        [0, 0],
        [6, 0],
        [8.5, 3],
        [9, 8],
        [8.5, 11],
        [6.5, 14],
        [4, 16],
        [3.6, 18],
        [3.8, 22],
        [3, 22],
        [2.8, 18],
        [4, 14],
        [0, 2],
      ],
      cream,
    );
    at(-26, h + 18, -2, [0, 0.12, 0], sprigs);
    contact(-26, h, -2, 26, 27);
    contact(20, h, -1, 48, 33);
    book(20, h, -1, 31, 3, 21, colors[0], -0.07);
    book(19, h + 3, 0, 29, 3, 18, colors[6], 0.02);
  }

  function sprigs() {
    for (const sign of [-1, 1]) {
      const branch = (t) => [
        sign * (t * t * 13 + sin(t * 4)),
        t * (sign < 0 ? 28 : 36),
        t * 5 * sign,
      ];
      cord(
        Array.from({ length: 8 }, (_, i) => branch(i / 7)),
        0.16,
        walnut,
        "plain",
      );
      for (let i = 0; i < 9; i++) {
        const p = branch(0.25 + (0.75 * i) / 8),
          s = i % 2 ? 1 : -1;
        const leaf = new T.SphereGeometry(1, 10, 7);
        leaf.scale(1.12, 3.55, 0.22);
        part(
          leaf,
          i % 3 ? "#739060" : "#405e43",
          "plain",
          p[0] + s * 2,
          p[1] + 2.3,
          p[2],
          [0.6 * sin(i), sign * 0.57, -s * 0.69],
        );
      }
    }
  }
  function bed() {
    legs(146, 190, 12, 3.2, walnut);
    block(0, 16, 0, 149, 15, 199, 2.7, oak, "wood");
    block(0, 23, 0, 148, 2, 198, 0.55, walnut, "wood");
    block(0, 25, 0, 150, 3.3, 200, 1.4, "#bd8350", "wood");
    block(0, 48, -97, 148, 72, 6, 2, oak, "wood");
    block(0, 61.5, -93.6, 136, 41, 1.4, 0.4, "#f9e9cf", "cane");
    for (const x of [-71.5, 71.5]) block(x, 48, -95, 7, 72, 10, 2, oak, "wood");
    for (const y of [41, 83])
      block(0, y, -93.3, 137, 5.7, 6.5, 1.7, oak, "wood");
    block(0, 35, 3, 142, 17, 185, 6, cream, "linen");
    block(0, 40, 25, 137, 12, 137, 5, 0.89, "linen");
    for (const s of [-1, 1]) {
      contact(34 * s, 43.5, -68, 71, 45);
      at(34 * s, 48.7, -69, [-1.89, 0.058 * s, 0], () => {
        const shape = (u, v, t = 1) => {
          const k = max(0, (1 - u * u) * (1 - v * v));
          const tuck =
            fold(v + 0.4 * u - 0.25, 0.075) * u ** 4 +
            fold(u + 0.21 * v, 0.065) * v ** 6;
          return [
            31 * u * (0.91 + 0.09 * v * v),
            19 * v * (0.89 + 0.11 * u * u),
            t * pow(k, 0.46) * (11 - 4 * tuck) + 0.57 * sin(6 * u) * v,
            31 * u,
            19 * v,
            0.98 - 0.25 * tuck,
          ];
        };
        clothPanel(32, 18, shape, "#fff4e2");
        clothPanel(32, 18, (u, v) => shape(-u, v, -1), "#f9eddd");
        cord(
          rim(16, 9).map(([u, v]) => shape(u, v).slice(0, 3)),
          0.32,
          "#e3c3a0",
          "plain",
          true,
        );
      });
    }
    // Draped duvet and a rolled saffron throw with two rows of hem stitching.
    const quilt = (u, v) => {
      const edge = pow(abs(u), 12);
      const lines = cos(6 * PI * u + 0.46 * sin(7 * v));
      const channel = pow(0.5 + 0.5 * lines, 8);
      const loft =
        0.59 * cos(12 * u + v) +
        0.33 * sin(32 * u - v * 4) +
        0.48 * sin(4 * u + 7 * v);
      const drape = pow((edge * 14) ** 4 + (v ** 14 * 13) ** 4, 0.25);
      return (
        52.4 +
        loft -
        drape -
        0.97 * channel +
        1.46 * fold(v + 0.28 * u - 0.36, 0.095) * fold(u + 0.37, 0.6) -
        0.93 * fold(v + 0.28 * u - 0.49, 0.065) * fold(u + 0.37, 0.65)
      );
    };
    at(0, 0, 24, [-PI / 2, 0, 0], () => {
      clothPanel(
        76,
        40,
        (u, v) => [
          74 * u,
          74 * v,
          quilt(u, v),
          74 * u,
          74 * v,
          1.12 - 0.33 * pow(abs(u), 10) - 0.12 * fold(v - 0.77, 0.18),
        ],
        1,
      );
      const edge = (u, v) => {
        const span = 18 * v - 42 + 1.15 * sin(5 * u) + 0.49 * cos(8 * u + v);
        return [
          74.5 * u,
          span,
          quilt(u, span / 74) +
            1.23 +
            0.29 * sin(v * 11 + 3 * u) +
            0.24 * sin(21 * u + v),
          74 * u,
          18 * v,
          0.95 + 0.1 * cos(v * 9 + u),
        ];
      };
      clothPanel(76, 16, edge, "#d59b52");
      for (const v of [-0.91, -0.76, 0.76, 0.91])
        cord(
          Array.from({ length: 57 }, (_, i) => edge(i / 28 - 1, v).slice(0, 3)),
          0.38,
          "#fff4d2",
          "plain",
        );
      for (const sign of [-1, 1])
        for (let i = 0; i < 23; i++) {
          const [x, y, z] = edge(sign, i / 11 - 1);
          rod(
            [x, y, z],
            [x + 0.3 * sign, y + 0.31 * sin(i), z - 3.8 - 0.5 * cos(i * 3)],
            0.41,
            0.22,
            "#fcdfae",
            "plain",
            5,
          );
        }
      clothPanel(
        76,
        12,
        (u, v) => [
          74 * u,
          58 + 8.5 * v,
          quilt(u, (58 + 8.5 * v) / 74) + 0.35 + 2.17 * (1 - v * v),
          74 * u,
          8.5 * v,
          0.98,
        ],
        1.23,
      );
    });
  }
  // Successive oval sections run from the underside, up a rounded lip and
  // down into a basin. The last parameter controls how square the corners are.
  function contour(x, y, z, profile, tone, finish, power = 0.65, steps = 48) {
    const g = new T.PlaneGeometry(2, 2, steps, profile.length - 1);
    const { position: p, uv, normal } = g.attributes;
    const baked = (g.userData.structured = new Float32Array(p.count));
    const ease = (t) => Math.sign(t) * pow(abs(t), power);
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) * PI;
      const [rx, rz, h, k] =
        profile[Math.round(((p.getY(i) + 1) / 2) * (profile.length - 1))];
      const X = max(0.001, rx) * ease(cos(a)),
        Z = -max(0.001, rz) * ease(sin(a));
      p.setXYZ(i, X, h, Z);
      uv.setXY(i, X / 110, (Z + h) / 50);
      baked[i] = k;
    }
    g.computeVertexNormals();
    // Blend the seam normals for continuous reflections on glossy edges.
    for (let first = 0; first < p.count; first += steps + 1) {
      const last = first + steps;
      const n = vec()
        .fromBufferAttribute(normal, first)
        .add(vec().fromBufferAttribute(normal, last))
        .normalize();
      for (const i of [first, last]) normal.setXYZ(i, n.x, n.y, n.z);
    }
    part(g, tone, finish, x, y, z);
  }
  const steel = "#bdc1bf",
    glaze = "#f9f7f0";
  function tap(x, y, z, reach, rise) {
    at(x, y, z, [0, 0, 0], () => {
      rod([0, 0, 0], [0, 1, 0], 3.1, 2.9, steel, "alloy");
      rod([0, 0.95, 0], [0, 8, 0], 2.13, 1.95, steel, "alloy");
      cord(
        [
          [0, 7, 0],
          [0, rise * 0.67, 0],
          [0, rise - 2.6, reach * 0.13],
          [0, rise, reach * 0.5],
          [0, rise - 2, reach * 0.84],
          [0, rise - 6, reach],
          [0, rise - 8, reach],
        ],
        1.11,
        steel,
        "alloy",
      );
      rod(
        [0, rise - 9, reach],
        [0, rise - 6.8, reach],
        1.35,
        1.35,
        steel,
        "alloy",
      );
      rod([0, 5.4, 0], [4.1, 5.4, 0], 1.7, 1.7, steel, "alloy");
      rod([3.7, 5.4, 0], [5.2, 12, 0], 0.59, 0.47, steel, "alloy");
    });
  }
  function drain(x, y, z) {
    for (const [dy, r, c] of [
      [0.12, 3.3, "#686763"],
      [0.34, 2.85, "#d3cec3"],
    ])
      rod([x, y, z], [x, y + dy, z], r + 0.05, r, c, "alloy", 28);
  }
  function kitchen() {
    const black = "#282b2f";
    block(0, 5, -3, 232, 10, 49, 0.2, 0.28, "wood");
    // Recessed sink cabinet, drain trap and two shelves flanking the pipes.
    block(54, 48.5, -2.5, 130, 77, 54, 0.5, 0.49, "wood");
    block(-65, 48.5, -28, 108, 77, 3, 0.2, 0.45, "wood");
    block(-65, 11, 0, 108, 2, 47, 0.2, 0.51, "wood");
    block(-117.6, 48.5, -1, 2.8, 77, 51, 0.25, 0.8, "wood");
    block(-65, 84, 22.9, 104, 6, 2, 0.22, 0.52, "wood");
    for (const x of [-96, -34]) {
      block(x, 38.5, -2, 38, 2.4, 49, 0.42, 0.68, "wood");
      block(x, 51, -7, 32, 22, 27, 1.2, "#c69867", "cane");
      block(x, 52, 6.45, 10, 1.8, 0.4, 0.26, "#6b4a2c", "wood");
      for (let i = 0; i < 5; i++) {
        turned(
          x,
          12 + 2.7 * i,
          2,
          [
            [0, 0],
            [8, 0],
            [9, 1],
            [12, 2],
            [14, 4],
            [14, 4.5],
            [12, 3.7],
            [8, 2],
            [0, 1.8],
          ],
          "#e8e5d8",
          "enamel",
        );
      }
    }
    cord(
      [
        [-65, 74, 3],
        [-65, 50, 3],
        [-65, 45, 3],
        [-65, 40, -3],
        [-65, 45, -10],
        [-65, 50, -12],
        [-65, 50, -28],
      ],
      2.67,
      steel,
      "alloy",
    );
    // Two fluted doors under the wet area. The dark bevel catches raking light.
    for (const x of [-92, -37.6]) {
      const side = x < -65 ? -1 : 1;
      door(side, x + 26.75 * side, 27.35, () => {
        block(x, 48.4, 25.4, 53.8, 76.2, 2.6, 0.45, 0.86, "wood");
        for (let i = -9; i <= 9; i++) {
          block(
            x + i * 2.83,
            48.4,
            26.7,
            2.55,
            75.9,
            1.25,
            0.6,
            0.97 + 0.07 * cos(i * 13),
            "wood",
          );
        }
        block(x, 80, 28, 14, 1.25, 2.3, 0.45, brass, "metal");
      });
    }
    for (const y of [23.1, 48.5, 73.9]) {
      block(24.6, y, 25.4, 69, 24.9, 3, 0.48, 1, "wood");
      block(24.6, y + 8.7, 27.3, 24, 0.95, 2.8, 0.35, brass, "metal");
    }
    // Recessed oven and its glass door.
    block(89.5, 48.5, 25, 59, 76, 3.8, 0.35, black, "alloy");
    block(89.5, 42.7, 27.1, 54, 49, 1, 0.4, "#343940", "enamel");
    block(89.5, 40.7, 27.6, 45, 35, 0.18, 0.05, "#1e232a", "enamel");
    for (const y of [29, 41, 53])
      block(89.5, y, 27.7, 42, 0.63, 0.08, 0, "#46403c", "alloy");
    block(89.5, 76.7, 27.35, 58.7, 16, 1, 0.36, steel, "alloy");
    for (const x of [69, 110]) {
      rod([x, 76, 27.8], [x, 76, 29.95], 3.7, 3.45, steel, "alloy");
      block(x, 78.2, 29.95, 0.35, 1.65, 0.1, 0, black);
      block(x, 62, 28.2, 1.2, 1.25, 1.7, 0.3, steel, "alloy");
    }
    rod([66, 62, 29], [113, 62, 29], 0.95, 0.95, steel, "alloy");
    block(89.5, 76.7, 27.9, 15, 5.2, 0.32, 0.12, black, "enamel");
    // Continuous stone counter with an actual opening below the steel rim.
    for (const [x, z, w, d] of [
      [-105, 0, 30, 60],
      [40, 0, 160, 60],
      [-65, -23, 50, 14],
      [-65, 26, 50, 8],
    ])
      block(x, 88.5, z, w, 3, d, 0, "#fff7e8", "stone");
    block(0, 92, -28, 240, 5.4, 3, 0.65, "#fff7e8", "stone");
    contour(
      -65,
      90,
      3,
      [
        [27.6, 20.8, 0, 0.74],
        [27.4, 20.6, 0.34, 1],
        [25.5, 19.5, 0.38, 0.96],
        [24.8, 18.9, -0.05, 0.91],
        [24, 18, -1, 0.9],
        [23.3, 17, -13, 0.7],
        [22.6, 16.4, -15, 0.64],
        [21, 15.2, -15.8, 0.63],
        [0, 0, -16, 0.76],
      ],
      steel,
      "alloy",
      0.32,
    );
    drain(-65, 74, -1);
    tap(-65, 90, -20, 20, 29);
    block(82, 90.45, 0, 63, 0.93, 48, 0.43, black, "enamel");
    for (const x of [67.7, 96.4]) {
      for (const z of [-11.6, 9.3]) {
        const large = x < 82 === z > 0;
        const radius = large ? 9.6 : 7.4;
        part(
          new T.TorusGeometry(radius, 0.16, 4, 40),
          "#a9a6a0",
          "alloy",
          x,
          90.93,
          z,
          [PI / 2, 0, 0],
        );
        block(x, 90.94, z, 3, 0.06, 0.18, 0, "#bcb8b3");
        block(x, 90.94, z, 0.18, 0.06, 3, 0, "#bcb8b3");
      }
      block(x, 90.94, 21, 12, 0.06, 0.2, 0, "#999592");
    }
    // A pair of earthenware crocks, end-grain board and a small fruit bowl.
    for (const [x, h, tint] of [
      [-105, 19, "#789588"],
      [-24, 13, cream],
    ]) {
      contact(x, 90, -14, 21, 20);
      turned(
        x,
        90,
        -14,
        [
          [0, 0],
          [6, 0],
          [6.4, 1.5],
          [6.4, h - 2],
          [5, h],
          [0, h],
        ],
        tint,
      );
      rod([x, 90 + h, -14], [x, 91.6 + h, -14], 5.3, 5.35, walnut);
    }
    at(6, 90, 3, [0, 0.115, 0], () => {
      contact(0, 0, 0, 58, 39);
      block(0, 1, 0, 37, 2, 28, 0.85, oak, "wood");
      block(21, 1, 0, 16, 2, 6, 0.85, oak, "wood");
      turned(
        -3,
        2,
        0,
        [
          [0, 0],
          [6, 0],
          [10, 4],
          [11.2, 6],
          [10.3, 6.1],
          [9, 4],
          [4, 1],
          [0, 1],
        ],
        "#4c7069",
      );
      for (const [x, y, z, c] of [
        [0, 6, -3, "#d29740"],
        [-6, 6, 2, "#afba56"],
        [1, 6.6, 3.75, "#db9d37"],
        [-4, 11, -1, "#edb445"],
      ])
        part(new T.SphereGeometry(3.7, 14, 10), c, "plain", x, y, z);
    });
  }
  function diningChair() {
    for (const side of [-1, 1]) {
      rod(
        [side * 19, 0, -18],
        [side * 17, 44, -15],
        1.28,
        1.98,
        0.75,
        "wood",
        12,
      );
      rod(
        [side * 19, 0, 20],
        [side * 17, 44, 16],
        1.28,
        1.98,
        0.75,
        "wood",
        12,
      );
      rod(
        [side * 17, 42, 16],
        [side * 18.5, 78, 21],
        1.93,
        1.45,
        0.9,
        "wood",
        12,
      );
      rod(
        [side * 17.8, 22, -16],
        [side * 17.8, 22, 18],
        1.16,
        1.16,
        0.71,
        "wood",
        12,
      );
    }
    block(0, 41, 0, 41, 3.6, 40, 1.55, 1, "wood");
    contour(
      0,
      42,
      0,
      [
        [0, 0, 0, 0.5],
        [19, 18, 0, 0.65],
        [21, 20, 1, 0.86],
        [21.5, 20.5, 3, 0.96],
        [20.7, 19.6, 5, 1.02],
        [18, 17, 5.55, 0.98],
        [0, 0, 5, 0.84],
      ],
      "#d9bc90",
      "linen",
      0.48,
      28,
    );
    // Bentwood back wraps around the shoulders and tilts away from the seat.
    const g = new T.BoxGeometry(45, 14, 2.3, 22, 4, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      const bend = x / 22.5;
      p.setXYZ(
        i,
        x * (1 + 0.004 * y),
        y - 3 * bend * bend,
        p.getZ(i) + 0.12 * y - 7.6 * bend * bend,
      );
    }
    g.computeVertexNormals();
    part(g, 1, "wood", 0, 76, 25);
  }
  function dining() {
    for (const side of [-1, 1]) {
      for (const x of [-34, 34])
        at(x, 0, side * 61, [0, side > 0 ? 0 : PI, 0], diningChair);
      for (const sign of [-1, 1]) {
        rod(
          [61 * sign, 0, side * 30],
          [58 * sign, 72, side * 27],
          2.65,
          3.8,
          0.81,
          "wood",
        );
        rod(
          [58 * sign, 69, side * 27],
          [58 * sign, 72, side * 27],
          4.3,
          4.7,
          0.67,
          "wood",
        );
      }
      block(0, 67, side * 26, 116, 8, 3, 1, 0.88, "wood");
      block(side * 58, 67, 0, 3, 8, 54, 1, 0.78, "wood");
    }
    contour(
      0,
      0,
      0,
      [
        [0, 0, 71, 0.61],
        [67, 38, 71, 0.65],
        [70, 40.8, 71.9, 0.82],
        [71, 41.5, 73, 0.94],
        [70.8, 41.3, 74.8, 1.1],
        [70, 40.5, 75, 1.12],
        [0, 0, 75, 1.12],
      ],
      1,
      "wood",
      0.41,
      56,
    );
    for (const side of [-1, 1]) {
      for (const x of [-34, 34]) {
        const z = side * 22;
        contact(x, 75, z, 38, 36);
        turned(
          x,
          75,
          z,
          [
            [0, 0],
            [7, 0],
            [12, 1.7],
            [12.5, 2.25],
            [12, 2.3],
            [8, 0.9],
            [0, 0.9],
          ],
          "#f5e7d2",
          "ceramic",
          24,
        );
        turned(
          x,
          75.9,
          z,
          [
            [0, 0],
            [3.5, 0],
            [5.6, 2.1],
            [6.1, 5],
            [5.6, 5.1],
            [4.85, 2.6],
            [3, 1],
            [0, 1],
          ],
          "#678684",
          "ceramic",
          24,
        );
        block(x + side * 16, 75.32, z, 1, 0.64, 20, 0.25, brass, "metal");
      }
    }
    contact(0, 75, 0, 29, 27);
    turned(
      0,
      75,
      0,
      [
        [0, 0],
        [5.5, 0],
        [7, 2],
        [7, 9],
        [6, 11],
        [3.6, 13],
        [3.3, 19],
        [2.6, 19],
        [2.6, 13],
        [0, 4],
      ],
      "#bf7251",
    );
    at(0, 91, 0, [0, 0.41, 0], sprigs);
  }
  function bath() {
    contour(
      0,
      0,
      0,
      [
        [0, 0, 0.1, 0.42],
        [60, 25, 0.1, 0.47],
        [60, 25, 2, 0.55],
        [61, 26, 2.2, 0.65],
        [64, 28, 3.8, 0.72],
        [68, 30, 8, 0.82],
        [73, 33, 19, 0.88],
        [78, 36.5, 37, 0.97],
        [79.8, 37.8, 49, 1],
        [80, 38, 54, 1],
        [79.8, 37.9, 55.2, 1],
      ],
      1,
      "enamel",
      0.71,
      68,
    );
    contour(
      0,
      0,
      0,
      [
        [79.8, 37.9, 55.2, 0.92],
        [79.4, 37.6, 55.9, 0.99],
        [78.7, 37.1, 56.15, 1],
        [76.3, 34.7, 56.15, 1],
        [75.5, 34, 55.75, 0.99],
        [75, 33.5, 54.3, 0.95],
        [73, 32.9, 44, 0.93],
        [69, 31.5, 30, 0.84],
        [62, 28.2, 18, 0.78],
        [56.7, 25.4, 13, 0.73],
        [53.3, 23.5, 11.45, 0.71],
        [49, 22, 11, 0.75],
        [0, 0, 11, 0.83],
      ],
      glaze,
      "enamel",
      0.71,
      68,
    );
    drain(42, 11, 0);
    // A short deck bridges the rear edge at the mixer.
    block(51, 54.8, -27, 20, 3, 14, 1.49, glaze, "enamel");
    tap(51, 56.3, -29, 20, 21);
  }
  function vanity() {
    // Tapered oak legs, recessed drawer surrounds and a shallow vessel basin.
    at(-29, 0, -2, [0, 0, 0], () => {
      legs(80, 53, 21, 2.7, walnut);
      block(0, 43, -1, 80, 56, 49, 0.65, 0.69, "wood");
      for (const y of [29, 56.5]) {
        block(0, y, 24, 79.5, 26.7, 2, 0.58, 1, "wood");
        block(0, y + 8, 25.8, 23, 0.9, 2.1, 0.3, brass, "metal");
      }
      block(0, 72, 0, 82, 3.5, 54, 0.9, glaze, "stone");
      contact(0, 73.75, 3, 61, 42);
      contour(
        0,
        73.75,
        3,
        [
          [0, 0, 0, 0.55],
          [14, 10, 0, 0.62],
          [17.5, 12, 1, 0.76],
          [21, 14, 4, 0.86],
          [23, 16, 8, 0.96],
          [23, 16, 10, 1],
          [22.8, 15.9, 10.4, 1],
          [21.9, 15.3, 10.4, 1],
          [21.6, 15, 10, 0.96],
          [20, 14, 6, 0.87],
          [16, 10, 3, 0.81],
          [10, 7, 2.15, 0.77],
          [0, 0, 2, 0.8],
        ],
        glaze,
        "enamel",
        0.85,
      );
      drain(0, 75.8, 0);
      tap(0, 73.75, -18, 15.4, 26);
      turned(
        32,
        73.75,
        1,
        [
          [0, 0],
          [3.5, 0],
          [3.5, 9],
          [3, 10],
          [1.6, 10.7],
          [1.6, 12],
          [0, 12],
        ],
        "#70654d",
      );
      rod([32, 85, 1], [32, 88, 1], 1.5, 1, brass, "metal");
      rod([32, 88, 1], [28, 88, 3], 0.5, 0.37, brass, "metal");
    });
    at(39, 0, 0, [0, 0, 0], () => {
      block(0, 39, -21, 36, 77, 16, 3.8, glaze, "enamel");
      block(0, 78, -20.9, 36.4, 2.4, 16.2, 1.1, glaze, "enamel");
      rod([0, 79, -21], [0, 79.5, -21], 3, 2.84, steel, "alloy");
      contour(
        0,
        0,
        5,
        [
          [0, 0, 0.1, 0.46],
          [13, 17, 0.1, 0.54],
          [14, 18, 2, 0.69],
          [12, 16, 13, 0.77],
          [13, 17, 19, 0.78],
          [17, 22, 23, 0.91],
          [18, 24, 30, 0.99],
          [18, 24, 39, 1],
          [17, 23, 40, 0.75],
          [0, 0, 40, 0.6],
        ],
        glaze,
        "enamel",
      );
      contour(
        0,
        40,
        6,
        [
          [0, 0, 0.05, 0.59],
          [16, 20, 0.05, 0.68],
          [17.5, 22, 0.8, 0.9],
          [17.5, 22, 2, 0.95],
          [17, 21, 2.5, 0.74],
          [17.8, 22.5, 3, 0.88],
          [17.6, 22, 4.6, 0.98],
          [16.7, 21, 5, 1],
          [0, 0, 5.45, 1],
        ],
        glaze,
        "enamel",
        0.81,
      );
    });
  }
  function rug() {
    block(0, 0.6, 0, 240, 1.2, 165, 0.49, 1, "kilim");
    for (const x of [-121, 121])
      for (let i = 0; i < 84; i++)
        block(x, 0.42, i * 1.9 - 79, 3, 0.67, 1.25, 0, "#e5d3b8");
  }
  function light() {
    turned(
      0,
      0,
      0,
      [
        [0, 0],
        [13, 0],
        [13, 1],
        [12, 2],
        [4, 2],
        [2, 3],
        [1, 5],
        [1, 107],
        [2, 110],
        [2, 116],
        [0, 116],
      ],
      "#9b7047",
      "metal",
    );
    const geo = new T.CylinderGeometry(12, 17, 28, 96, 1, true);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = (i % 97) % 2 === 0 ? 1 : 0.945;
      p.setXYZ(i, p.getX(i) * t, p.getY(i), p.getZ(i) * t);
    }
    geo.computeVertexNormals();
    part(geo, 1, "shade", 0, 117, 0);
    for (const [r, y] of [
      [12, 131],
      [16.75, 103],
    ]) {
      part(new T.TorusGeometry(r, 0.25, 5, 48), brass, "metal", 0, y, 0, [
        PI / 2,
        0,
        0,
      ]);
      part(new T.CircleGeometry(r * 0.98, 48), 0.89, "shade", 0, y, 0, [
        PI / 2,
        0,
        0,
      ]);
    }
  }
  function plant() {
    turned(
      0,
      0,
      0,
      [
        [0, 0],
        [13, 0],
        [14, 2],
        [17, 23],
        [18, 24],
        [18, 29],
        [16, 29],
        [15, 25],
        [0, 2],
      ],
      1,
      "ceramic",
    );
    turned(
      0,
      27,
      0,
      [
        [16, 0],
        [0, 0],
      ],
      "#4b3224",
      "plain",
    );
    for (const [r, y] of [
      [14.2, 4],
      [17.5, 25],
      [17.8, 27.6],
    ]) {
      part(new T.TorusGeometry(r, 0.29, 6, 42), 0.77, "ceramic", 0, y, 0, [
        PI / 2,
        0,
        0,
      ]);
    }
    const swatches = [
      "#527447",
      "#365c40",
      "#4e6e40",
      "#698340",
      "#3b6349",
      "#86a34d",
    ];
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        x = sin(a),
        z = cos(a),
        k = i / 16;
      const height = 48 + 42 * k,
        r = 5 + 4 * sin(k * PI);
      const start = [x * r, height, z * r];
      cord(
        [[x * 1.8, 27, z * 1.8], [x * 2, height * 0.75, z * 2], start],
        0.57,
        "#668547",
        "leaf",
      );
      at(...start, [0, a, 0], () => {
        const width = 5.7 + random() * 3.4,
          bend = 1.8 * random() - 1;
        function pos(t, u) {
          const w = width * pow(max(0.0001, sin(PI * t)), 0.62);
          const lift = t * (2 + 32 * k) + 9 * sin(t * PI);
          const length = t * (13.6 - 4 * k);
          const f = abs(u) * w * (0.34 + 0.11 * sin(t * 5 + i));
          return [
            w * u + t * t * bend * 4.5,
            lift - f * (1 - k) + (0.6 * sin(18 * t + i) * u * w) / 7,
            length - f * 0.68 + 3 * sin(t * PI),
          ];
        }
        const g = new T.PlaneGeometry(2, 2, 8, 16),
          p = g.attributes.position;
        for (let j = 0; j < p.count; j++)
          p.setXYZ(j, ...pos((1 + p.getY(j)) / 2, p.getX(j)));
        g.computeVertexNormals();
        part(g, swatches[i % 6], "leaves");
        cord(
          Array.from({ length: 7 }, (_, j) => pos(j / 7, 0)),
          0.14,
          "#a9b366",
          "leaf",
        );
      });
    }
  }

  const models = {
    sofa: [202, 88, () => lounge(false)],
    chair: [76, 76, () => lounge(true)],
    table: [112, 55, table],
    desk: [130, 65, writingDesk],
    bed: [150, 200, bed],
    shelf: [108, 35, () => casework(true)],
    box: [80, 60, () => casework(false)],
    lamp: [34, 34, light],
    plant: [42, 42, plant],
    rug: [245, 165, rug],
    bath: [160, 76, bath],
    vanity: [140, 58, vanity],
    kitchen: [240, 60, kitchen],
    dining: [160, 180, dining],
  };
  for (const item of room.items) {
    const { type, w, d, r, x, y, tone } = item;
    const [width, depth, build] = models[type];
    if (!designs.has(type)) {
      seed = 117;
      build();
      designs.set(type, Array.from(groups.values(), batch));
      groups.clear();
    }
    const object = new T.Group();
    object.position.set(x + (r % 2 ? d : w) / 2, 0, y + (r % 2 ? w : d) / 2);
    object.rotation.y = (-r * PI) / 2;
    object.scale.set(w / width, 1, d / depth);
    const doors = new Map(),
      targets = [];
    for (const { surface, tinted, geometry, hinge } of designs.get(type)) {
      let m;
      if (tinted && item.finish) {
        m = baySurface(T, item.finish, tone, surface);
      } else if (tinted) {
        m = finish(surface);
        m = m.clone();
        m.color.set(tone);
      } else m = finish(surface);
      if (surface === "shade") {
        // Each shade needs an independent emission channel.
        m = m.clone();
        const task = type === "desk";
        const source = object.localToWorld(
          task ? vec(-48, 105, -14) : vec(0, 117, 0),
        );
        bulbs.push({
          id: String(item.id),
          task,
          x: source.x,
          y: source.y,
          z: source.z,
          material: m,
        });
      }
      const mesh = new T.Mesh(geometry, m);
      if (type === "lamp" || surface === "shade")
        mesh.userData.baySwitch = String(item.id);
      mesh.receiveShadow = surface !== "contact";
      mesh.castShadow =
        surface !== "shade" && type !== "rug" && surface !== "contact";
      if (!hinge) {
        object.add(mesh);
        continue;
      }
      if (!doors.has(hinge)) {
        // Remove the item's nonuniform footprint scale before turning a leaf.
        // Otherwise a wide shallow cabinet would squash a fully opened door.
        const socket = new T.Group(),
          pivot = new T.Group(),
          leaf = new T.Group();
        socket.position.set(hinge.x, 0, hinge.z);
        socket.scale.set(width / w, 1, depth / d);
        leaf.scale.copy(object.scale);
        object.add(socket);
        socket.add(pivot);
        pivot.add(leaf);
        doors.set(hinge, { pivot, leaf });
      }
      mesh.position.set(-hinge.x, 0, -hinge.z);
      targets.push(mesh);
      doors.get(hinge).leaf.add(mesh);
    }
    if (doors.size) {
      actions.push({
        id: "cabinet-" + item.id,
        label: tr("{0} doors", item.name),
        targets,
        set(t) {
          for (const [{ side }, { pivot }] of doors)
            pivot.rotation.y = side * t * PI * 0.47;
          object.updateMatrixWorld(true);
        },
      });
    }
    scene.add(object);
  }
  return { bulbs, actions };
}
