"use strict";

// Infer a wet room only from a bath and vanity sharing a small, enclosed
// rectangle. An opening up to 120 cm is allowed on each edge. Moving a
// fixture out into a larger room restores the selected wood floor there.
function bayWetRooms(room) {
  const walls = room.partitions || [];
  const baths = room.items.filter((o) => o.type === "bath");
  const sinks = room.items.filter((o) => o.type === "vanity");
  const zones = [];
  function edge(low, high, start, end, vertical, limit) {
    let left = 0,
      right = limit;
    for (const p of walls) {
      const [x, z, w, d] = vertical
        ? [p.x, p.y, p.w, p.d]
        : [p.y, p.x, p.d, p.w];
      if (w > d || z >= end || z + d <= start) continue;
      if (x + w <= low) left = Math.max(left, x + w);
      if (x >= high) right = Math.min(right, x);
    }
    return [left, right];
  }
  for (const bath of baths)
    for (const sink of sinks) {
      const x = Math.min(bath.x, sink.x),
        z = Math.min(bath.y, sink.y);
      const u = Math.max(
        bath.x + footprint(bath).w,
        sink.x + footprint(sink).w,
      );
      const v = Math.max(
        bath.y + footprint(bath).d,
        sink.y + footprint(sink).d,
      );
      const [l, r] = edge(x, u, z, v, true, room.w);
      const [b, f] = edge(z, v, l, r, false, room.d);
      if (
        r - l > 410 ||
        f - b > 410 ||
        walls.some((p) => p.x < r && p.x + p.w > l && p.y < f && p.y + p.d > b)
      )
        continue;
      const covered = (a, h, left, right) =>
        Math.max(0, Math.min(a + h, right) - Math.max(a, left));
      let west = l === 0 ? 0 : f - b,
        east = r === room.w ? 0 : f - b,
        north = b === 0 ? 0 : r - l,
        south = f === room.d ? 0 : r - l;
      for (const p of walls) {
        if (p.x + p.w === l) west -= covered(p.y, p.d, b, f);
        if (p.x === r) east -= covered(p.y, p.d, b, f);
        if (p.y + p.d === b) north -= covered(p.x, p.w, l, r);
        if (p.y === f) south -= covered(p.x, p.w, l, r);
      }
      if (
        Math.max(west, east, north, south) > 120 ||
        zones.some((q) => q.x < r && q.x + q.w > l && q.z < f && q.z + q.d > b)
      )
        continue;
      zones.push({ x: l, z: b, w: r - l, d: f - b });
    }
  return zones;
}

// Geometry, materials and the exterior panorama are local to a single preview.
function buildBayShell(T, room, scene, images) {
  const { w, d, win, window: span, offset, door } = room;
  const height = 265,
    sill = 65,
    head = 234,
    pi = Math.PI;
  const walls = {},
    actions = [],
    emitters = [],
    fixtures = [],
    cuts = room.partitions || [];
  for (const name of ["back", "front", "left", "right", "ceiling"]) {
    walls[name] = new T.Group();
    walls[name].name = name;
    scene.add(walls[name]);
  }
  const { back, front, left, right, ceiling } = walls;
  let seed = 753571;
  function rng() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function canvas(x, y) {
    const el = document.createElement("canvas");
    el.width = x;
    el.height = y;
    return el.getContext("2d");
  }
  function texture(c, repeat = false) {
    const t = new T.CanvasTexture(c.canvas);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }
  function grain(c, amount) {
    const im = c.getImageData(0, 0, c.canvas.width, c.canvas.height),
      p = im.data;
    for (let i = 0; i < p.length; i += 4) {
      const step = (rng() - 0.5) * amount;
      p[i] += step;
      p[i + 1] += step;
      p[i + 2] += step;
    }
    c.putImageData(im, 0, 0);
  }
  function mat(color, roughness = 0.8, extra = {}) {
    return new T.MeshStandardMaterial({ color, roughness, ...extra });
  }
  function mesh(parent, g, m, x, y, z, casts = true) {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = casts;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  function block(group, m, x, y, z, a, b, c, casts = true) {
    if (a <= 0 || b <= 0 || c <= 0) return;
    return mesh(group, new T.BoxGeometry(a, b, c), m, x, y, z, casts);
  }
  function disc(group, m, x, y, z, radius, thickness, casts = false) {
    return mesh(
      group,
      new T.CylinderGeometry(radius, radius, thickness, 32),
      m,
      x,
      y,
      z,
      casts,
    );
  }

  // Adjacent boards share a texture atlas but have individual cuts, pores
  // and satin finishes. Red stores relief, green stores local roughness.
  function oak() {
    const W = 1536,
      H = 1024;
    const albedo = canvas(W, H),
      surface = canvas(W, H);
    const tint = albedo.createImageData(W, H),
      coat = surface.createImageData(W, H);
    const p = tint.data,
      q = coat.data;
    for (let row = 0; row < 12; row++) {
      const y = Math.round((row * H) / 12),
        dy = Math.round(((row + 1) * H) / 12) - y;
      const offset = Math.floor(rng() * 768);
      for (let board = 0; board < 2; board++) {
        const cut = offset + board * 768;
        const tone = 227 + 24 * rng(),
          age = rng() * 5;
        const sheen = 96 + 21 * rng();
        const knotX = 110 + rng() * 570,
          knotY = 9 + rng() * (dy - 18);
        const power = rng() ** 2;
        const phase = rng() * 2 * pi,
          frequency = 0.004 + rng() * 0.008;
        const stain = 3 + 5 * rng(),
          crown = rng() * 1.2 - 0.5;
        const rings = Array.from({ length: 1024 }, () => rng() - 0.5);
        const pore = new Float32Array(dy);
        const streak = new Float32Array(dy);
        for (let u = 0; u < 768; u++) {
          const x = (u + cut) % W;
          const slant =
            Math.sin(phase + u * frequency) * 2 +
            Math.sin(0.055 * u + phase) * 0.38;
          const curl = power * Math.exp(-(((u - knotX) / 57) ** 2));
          const edgeU = Math.min(1, u * 0.62, (767 - u) * 0.62);
          for (let v = 0; v < dy; v++) {
            const i = 4 * ((v + y) * W + x),
              r = (v - knotY) / 12;
            const envelope = curl * Math.exp(-0.5 * r * r);
            const bend = v + slant + envelope * 12 * r;
            const cathedral = Math.hypot(
              (bend - dy * crown) * 1.55,
              (u - 340) * 0.115,
            );
            const t =
              1.68 * cathedral +
              1.55 * Math.sin(cathedral * 0.29) +
              0.23 * rng();
            const fibre = (1 + Math.sin(t)) * 0.5;
            const curlLine = fibre ** 4;
            const knot = envelope ** 6;
            const edgeV = Math.min(1, v * 0.62, (dy - v - 1) * 0.62),
              edge = edgeU * edgeV;
            const band = rings[Math.floor(bend * 5 + 300)];
            const dust = rng() - 0.5;
            if (rng() < 0.012) pore[v] = 5 + 22 * rng();
            pore[v] *= 0.81;
            streak[v] = streak[v] * 0.94 + 1.85 * dust;
            const growth =
              stain * (curlLine - 0.28) + 7 * band + 6 * streak[v] + 13 * dust;
            const value = tone - growth - pore[v] - knot * 79 - (1 - edge) * 48;
            p[i] = value + age;
            p[i + 1] = value - 1.7 * age - knot * 19;
            p[i + 2] = value - 3.6 * age - knot * 23;
            p[i + 3] = 255;
            q[i] =
              167 +
              edge * 34 -
              (1 - edge) * 135 -
              growth * 0.82 -
              pore[v] -
              knot * 44;
            q[i + 1] =
              sheen + growth * 1.6 + 77 * (1 - edge) + 32 * knot + pore[v];
            q[i + 2] = 0;
            q[i + 3] = 255;
          }
        }
      }
    }
    albedo.putImageData(tint, 0, 0);
    surface.putImageData(coat, 0, 0);
    const finish = texture(surface, true);
    finish.colorSpace = T.NoColorSpace;
    return [texture(albedo, true), finish];
  }
  // Build limewash at several scales with seamless edges for large walls.
  function limewash() {
    const n = 512,
      c = canvas(n, n);
    c.fillStyle = "#faf9f6";
    c.fillRect(0, 0, n, n);
    for (const count of [4, 12, 32, 90, 192]) {
      const s = canvas(count + 1, count + 1);
      const field = Array.from({ length: count * count }, rng);
      for (let y = 0; y <= count; y++)
        for (let x = 0; x <= count; x++) {
          s.fillStyle =
            field[(y % count) * count + (x % count)] > 0.55
              ? "#fffdfa"
              : "#948778";
          s.fillRect(x, y, 1, 1);
        }
      c.globalAlpha = count === 4 ? 0.045 : 0.033;
      c.drawImage(s.canvas, 0.5, 0.5, count, count, 0, 0, n, n);
    }
    c.globalAlpha = 1;
    grain(c, 16);
    return texture(c, true);
  }
  const planks = !room.finish || room.finish.material === "wood";
  const [parquet, finish] = planks ? oak() : [];
  if (planks && room.finish) {
    const repeat = 100 / room.finish.scale;
    parquet.repeat.set(repeat, repeat);
    finish.repeat.copy(parquet.repeat);
  }
  // The wall and trim detail should not shift when changing floor material.
  seed = 981247;
  const plaster = limewash();
  const wallPaint = mat(paints[room.wall], 0.89, {
    map: plaster,
    bumpMap: plaster,
    bumpScale: 0.043,
    vertexColors: true,
  });
  const lid = mat("#fffaf2", 0.95, { map: plaster, vertexColors: true });
  const floor = !planks
    ? baySurface(T, room.finish, woods[room.floor], "floor")
    : mat(
        woods[room.floor],
        room.finish ? 2.05 - (1.89 * room.finish.gloss) / 100 : 1,
        {
          map: parquet,
          bumpMap: finish,
          bumpScale: 0.14,
          roughnessMap: finish,
          vertexColors: true,
        },
      );
  const ivory = mat("#f7f2e5", 0.64),
    oakTrim = mat("#ac7950", 0.48);
  const bronze = mat("#63503e", 0.47, { metalness: 0.27 });
  const brass = mat("#d2a467", 0.35, { metalness: 0.32 });
  const wetRooms = bayWetRooms(room);
  if (wetRooms.length) {
    const stone = canvas(768, 768);
    stone.fillStyle = "#b7b4ab";
    stone.fillRect(0, 0, 768, 768);
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 192,
        y = Math.floor(i / 4) * 192;
      const base = stone.createLinearGradient(x, y, x + 124, y + 190);
      base.addColorStop(0, i % 3 ? "#eeeae4" : "#e9e3d9");
      base.addColorStop(1, i % 2 ? "#e3ded4" : "#ede8de");
      stone.fillStyle = base;
      stone.fillRect(x + 1, y + 1, 190, 190);
      for (let n = 0; n < 780; n++) {
        stone.fillStyle = n % 3 ? "#a4937829" : "#fffef5af";
        stone.fillRect(
          x + 3 + rng() * 186,
          y + 3 + rng() * 186,
          1 + 2 * rng(),
          0.5 + rng(),
        );
      }
    }
    grain(stone, 12);
    const map = texture(stone, true);
    const limestone = mat(["#fff9ef", "#fbf4ea", "#f2f6f9"][room.floor], 0.41, {
      map,
      bumpMap: map,
      bumpScale: 0.18,
    });
    for (const { x, z, w, d } of wetRooms) {
      const g = new T.PlaneGeometry(w, d);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (uv.getX(i) * w) / 196, (uv.getY(i) * d) / 196);
      mesh(scene, g, limestone, x + w / 2, 0.1, z + d / 2, false).rotation.x =
        -pi / 2;
    }
  }

  // A divider is full height during a walk. Its plaster and skirting share
  // a floor-level pivot so the whole assembly cuts away in the overview.
  const partitions = new T.Group();
  scene.add(partitions);
  const partitionBands = cuts.map(({ x, y, w, d }) => ({
    cx: x + w / 2,
    cz: y + d / 2,
    rx: w / 2,
    rz: d / 2,
  }));

  // Keep surface grain continuous across the separate spans around an opening.
  // Soft vertex occlusion at the joins supplements the direct shadows.
  function slab(group, m, x, y, z, a, b, c, axis) {
    if (a <= 0 || b <= 0 || c <= 0) return;
    const cuts = (n) => Math.min(128, Math.ceil(n / 8));
    const g = new T.BoxGeometry(
      a,
      b,
      c,
      axis === 0 ? 1 : cuts(a),
      axis === 1 ? 1 : cuts(b),
      axis === 2 ? 1 : cuts(c),
    );
    const { position: pos, uv, normal } = g.attributes;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const X = x + pos.getX(i),
        Y = y + pos.getY(i),
        Z = z + pos.getZ(i);
      const sideX = Math.max(0, Math.min(X, w - X)),
        sideZ = Math.max(0, Math.min(Z, d - Z));
      const edgeY = Math.max(0, Math.min(Y, height - Y));
      const tx = Math.abs(normal.getX(i)) === 1 ? Z : X,
        ty = Math.abs(normal.getY(i)) === 1 ? Z : Y;
      if (m === floor) uv.setXY(i, tx / 300, ty / 200);
      else uv.setXY(i, tx / 94, ty / 94);
      let shadow = 1;
      if (axis !== 0) shadow *= 1 - 0.26 * Math.exp(-sideX / 15);
      if (axis !== 2) shadow *= 1 - 0.26 * Math.exp(-sideZ / 15);
      if (axis !== 1)
        shadow *= 1 - 0.24 * Math.exp(-edgeY / 14) - 0.1 * Math.exp(-Y / 85);
      if (group !== partitions && cuts.length) {
        let edge = 1800;
        for (const { cx, cz, rx, rz } of partitionBands) {
          const dx = Math.max(0, Math.abs(X - cx) - rx);
          const dz = Math.max(0, Math.abs(Z - cz) - rz);
          edge = Math.min(edge, dx * dx + dz * dz);
        }
        shadow *= 1 - 0.31 * Math.exp(-Math.sqrt(edge) / 13);
      }
      if (normal.getY(i) === 1 && Y > height - 1) shadow = 1;
      colors.set([shadow, shadow, shadow], i * 3);
    }
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    mesh(group, g, m, x, y, z);
  }
  slab(scene, floor, w / 2, -4, d / 2, w, 8, d, 1);
  slab(ceiling, lid, w / 2, height + 4, d / 2, w + 18, 8, d + 18, 1);
  slab(back, wallPaint, w / 2, height / 2, -4.5, w + 18, height, 9, 2);
  slab(right, wallPaint, w + 4.5, height / 2, d / 2, 9, height, d, 0);
  slab(front, wallPaint, w / 2, height / 2, d + 4.5, w + 18, height, 9, 2);
  if (span) {
    slab(left, wallPaint, -4.5, height / 2, win / 2, 9, height, win, 0);
    slab(
      left,
      wallPaint,
      -4.5,
      height / 2,
      (d + win + span) / 2,
      9,
      height,
      d - win - span,
      0,
    );
    slab(left, wallPaint, -4.5, sill / 2, win + span / 2, 9, sill, span, 0);
    slab(
      left,
      wallPaint,
      -4.5,
      (head + height) / 2,
      win + span / 2,
      9,
      height - head,
      span,
      0,
    );
  } else slab(left, wallPaint, -4.5, height / 2, d / 2, 9, height, d, 0);

  for (const { cx, cz, rx, rz } of partitionBands) {
    slab(
      partitions,
      wallPaint,
      cx,
      height / 2,
      cz,
      rx * 2,
      height,
      rz * 2,
      rx > rz ? 2 : 0,
    );
    block(partitions, ivory, cx, 4, cz, rx * 2 + 2.6, 8, rz * 2 + 2.6, false);
    block(partitions, ivory, cx, 8.4, cz, rx * 2 + 2, 0.8, rz * 2 + 2, false);
  }

  // Layered painted skirting with a narrow cap and a recessed toe.
  for (const [group, x, z, length, alongX] of [
    [left, 0.8, d / 2, d, false],
    [right, w - 0.8, d / 2, d, false],
    [back, w / 2, 0.8, w, true],
    [front, offset / 2, d - 0.8, offset, true],
    [front, (w + offset + door) / 2, d - 0.8, w - offset - door, true],
  ]) {
    block(
      group,
      ivory,
      x,
      4,
      z,
      alongX ? length : 1.6,
      8,
      alongX ? 1.6 : length,
      false,
    );
    block(
      group,
      ivory,
      x,
      8.3,
      z,
      alongX ? length : 1.23,
      0.6,
      alongX ? 1.23 : length,
      false,
    );
  }

  const transmitted = new T.Color();
  const glazing = span ? bayWindow(T, room, images, sill, head, left) : null;
  if (span) {
    const center = win + span / 2,
      H = head - sill,
      mid = sill + H / 2;
    // Timber trim and a shadow line along the recessed glazing.
    const bead = mat("#cfc5ae", 0.69),
      seal = mat("#978771", 0.69);
    const frame = Math.min(4, span * 0.12);
    const panes = bayPaneCount(span);
    const pitch = span / panes;
    for (let i = 0; i <= panes; i++) {
      const outer = i === 0 || i === panes;
      const z =
        win + i * pitch + (i === 0 ? frame / 2 : i === panes ? -frame / 2 : 0);
      const width = outer ? frame : 3.55;
      block(left, seal, -3.18, mid, z, 1, H, width + 0.9, false);
      block(left, bead, -1.82, mid, z, 2.1, H, width + 0.48, false);
      block(left, ivory, -1.5, mid, z, outer ? 8 : 5.4, H, width);
      if (outer) block(left, ivory, 1.54, mid, z, 2.9, H + 5, width + 1.2);
    }
    for (const y of [head - 2, sill + 2, head - 42]) {
      block(left, seal, -3.22, y, center, 1, 4.6, span, false);
      block(left, bead, -1.64, y, center, 2.5, 4.27, span, false);
      block(left, ivory, -0.35, y, center, 4.65, 3.65, span);
    }
    block(left, oakTrim, 0, sill - 0.97, center, 9.6, 2.1, span + 2.8);
    block(left, ivory, 2, sill - 3.8, center, 4, 3.5, span);
    block(left, bead, 2, sill - 5.76, center, 4, 0.45, span);
    if (span >= 90) {
      const z = panes > 1 ? win + pitch : win + frame / 2;
      block(left, bronze, 1.85, 116, z, 1.7, 9.6, 2.54);
      const pivot = disc(left, bronze, 3.67, 118, z, 1.08, 4.5);
      pivot.rotation.z = pi / 2;
      disc(left, bronze, 5.45, 112.72, z, 0.93, 12.4);
    }
    if (span >= 60) {
      const backReturn = Math.min(win, 13),
        frontReturn = Math.min(d - win - span, 13);
      const railCenter = center + (frontReturn - backReturn) * 0.5;
      const rail = disc(
        left,
        bronze,
        9,
        head + 13,
        railCenter,
        1.05,
        span + backReturn + frontReturn,
      );
      rail.rotation.x = pi / 2;
      // The woven normal detail repeats independently of the large folds.
      const linen = canvas(256, 256);
      const im = linen.createImageData(256, 256);
      const warp = Array.from({ length: 256 }, () => rng() * 21);
      for (let y = 0; y < 256; y++) {
        const weft = rng() * 12;
        for (let x = 0; x < 256; x++) {
          const i = 4 * (y * 256 + x);
          const t =
            222 +
            warp[x] +
            weft +
            rng() * 20 -
            (x % 4 < 1 || y % 3 < 1 ? 25 : 0);
          im.data.set([t, t - 3, t - 10, 255], i);
        }
      }
      linen.putImageData(im, 0, 0);
      const weave = texture(linen, true);
      const trans = canvas(192, 256),
        light = trans.createImageData(192, 256);
      for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 192; x++) {
          const u = x / 191,
            v = y / 255;
          // The changing sky tint is shared with the actual aperture.
          const bright = 0.14 + 0.83 * range((u - 0.1) * 2, 0, 1);
          const line = Math.sin(10 * pi * u - 0.4 * v);
          const level =
            range(0.15 + v * 5, 0, 1) * range((0.95 - v) * 2.8, 0, 1);
          const t = Math.floor(
            255 * bright * (0.76 + 0.24 * line) * (0.17 + 0.83 * level),
          );
          light.data.set([t, t, t * 0.95, 255], 4 * (y * 192 + x));
        }
      }
      trans.putImageData(light, 0, 0);
      const backlit = texture(trans);
      backlit.channel = 1;
      const fabric = mat("#f7f4e9", 0.98, {
        map: weave,
        bumpMap: weave,
        bumpScale: 0.019,
        emissiveMap: backlit,
        emissiveIntensity: 0.42,
        side: T.DoubleSide,
        vertexColors: true,
      });
      fabric.emissive = transmitted;
      const slides = [],
        targets = [];
      actions.push({
        id: "curtains",
        label: tr("Curtains"),
        targets,
        set(t) {
          for (const slide of slides) slide(t);
          left.updateMatrixWorld(true);
        },
      });
      for (const dir of [-1, 1]) {
        const edge = dir === -1 ? backReturn : frontReturn;
        const width = Math.min(0.17 * span, 30) + edge;
        const g = new T.PlaneGeometry(1, 1, 80, 26);
        g.setAttribute("uv1", g.attributes.uv.clone());
        const p = g.attributes.position,
          color = [];
        const outer = center + dir * (span * 0.5 + edge - 1);
        for (let i = 0; i < p.count; i++) {
          const t = p.getX(i) + 0.5,
            f = 0.5 - p.getY(i);
          const wave = pi * 10 * t,
            phase =
              wave + 0.4 * Math.sin(wave * 0.39 + f * 1.7) + 0.19 * f * dir;
          const reveal = width * (0.89 + f * 0.11);
          const x =
            8.8 +
            2.48 * Math.sin(phase) +
            0.8 * Math.sin(phase * 1.92) +
            f * Math.cos(5 * t);
          const y =
            head +
            11 -
            f * (head + 9) +
            0.57 * f * Math.sin(phase) +
            0.31 * f * Math.sin(phase / 2);
          const z = outer - dir * t * reveal;
          p.setXYZ(i, x, y, z);
          g.attributes.uv.setXY(i, (t * width) / 17, 1 - f * 13.25);
          const stitched = i % 81 === 0 || i % 81 === 80 || f === 1 || f === 0;
          const shade =
            (0.82 + 0.155 * Math.sin(phase) + 0.045 * Math.cos(phase * 2)) *
            (stitched ? 0.77 : 1);
          color.push(shade, shade, shade);
        }
        g.computeVertexNormals();
        g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
        const curtain = mesh(left, g, fabric, 0, 0, 0, false);
        targets.push(curtain);
        const rings = [];
        for (let i = 0; i < 5; i++) {
          const z = outer - (dir * (i + 0.55) * width * 0.89) / 5;
          const ring = mesh(
            left,
            new T.TorusGeometry(1.56, 0.22, 6, 16),
            brass,
            9,
            head + 12.5,
            z,
            false,
          );
          ring.rotation.z = 0.2;
          rings.push(ring);
        }
        // Fix the outer return to the wall. The hem catches up slightly after
        // the carriers. Keep the same woven surface as the pleats open.
        const rest = p.clone(),
          closed = Math.abs(center - outer) + 0.3;
        const amount = g.attributes.uv1;
        slides.push((t) => {
          curtain.castShadow = t > 0.01;
          for (let i = 0; i < p.count; i++) {
            const u = amount.getX(i),
              h = 1 - amount.getY(i);
            const k = t - 0.32 * h * t * (1 - t);
            const x = 8.8 + (rest.getX(i) - 8.8) * (1 - 0.44 * k);
            const z =
              rest.getZ(i) + (outer - dir * u * closed - rest.getZ(i)) * k;
            p.setXYZ(i, x, rest.getY(i), z);
          }
          p.needsUpdate = true;
          g.computeVertexNormals();
          g.computeBoundingSphere();
          const length = width * 0.89 * (1 - t) + closed * t;
          rings.forEach((ring, i) => {
            ring.position.z = outer - (dir * (i + 0.55) * length) / 5;
          });
        });
      }
    }
  }
  if (door) {
    const X = offset + door / 2,
      trim = Math.min(4.5, door * 0.07);
    // A continuous quarter-sawn veneer, with a recessed bronze reveal.
    const leaf = canvas(384, 896);
    leaf.fillStyle = "#eddfcc";
    leaf.fillRect(0, 0, 384, 896);
    for (let i = 0; i < 900; i++) {
      const u = rng() * 384;
      leaf.strokeStyle = rng() > 0.45 ? "#86512e12" : "#ffffff30";
      leaf.lineWidth = 0.3 + rng() * 0.86;
      leaf.beginPath();
      for (let y = 0; y <= 896; y += 14) {
        const wave =
          Math.sin(u * 0.114 + y * 0.012) * 0.66 +
          Math.sin(y * 0.005 + u * 0.18) * 1.6;
        leaf.lineTo(u + wave + (rng() - 0.5) * 0.5, y);
      }
      leaf.stroke();
    }
    for (let i = 1; i < 6; i++) {
      leaf.fillStyle = i % 2 ? "#ffffff24" : "#72432711";
      leaf.fillRect(i * 64, 0, 64, 896);
      leaf.fillStyle = "#754a2f45";
      leaf.fillRect(i * 64, 0, 0.8, 896);
    }
    grain(leaf, 12);
    const doorGrain = texture(leaf);
    const veneer = mat("#d1a577", 0.47, {
      map: doorGrain,
      bumpMap: doorGrain,
      bumpScale: 0.07,
    });
    block(front, bronze, X, 104, d - 0.7, door, 208, 1.4);
    block(front, veneer, X, 104, d - 1.84, door - 2.5 * trim, 206.8, 1.0);
    for (const x of [offset + trim / 2, offset + door - trim / 2]) {
      block(front, oakTrim, x, 104, d - 1.9, trim, 208, 3.8);
      block(front, veneer, x, 104, d - 3.92, 0.86 * trim, 208, 0.36);
    }
    block(front, oakTrim, X, 209.5, d - 1.9, door, 3, 3.8);
    if (door > 30) {
      const knob = X + door / 2 - trim - 8;
      disc(front, bronze, knob, 97, d - 2.9, 3, 1.3).rotation.x = pi / 2;
      disc(front, brass, knob, 97, d - 5.5, 1.1, 5.4).rotation.x = pi / 2;
      disc(front, brass, knob - 5, 97, d - 8, 1.04, 12).rotation.z = pi / 2;
      for (const y of [19, 104, 185])
        disc(front, brass, offset + trim, y, d - 3, 0.66, 7);
      const switchX = offset > 22 ? offset - 13 : offset + door + 13;
      if (switchX < w - 5) {
        block(front, ivory, switchX, 110, d - 0.8, 8.5, 8.5, 1.6);
        block(front, ivory, switchX, 110, d - 1.9, 4.7, 5.8, 0.75).rotation.x =
          0.09;
      }
    }
  }
  // Hang the print on an uninterrupted stretch of wall. Leave the space
  // above a fitted kitchen and behind tall casework free.
  function pictureCenter(width) {
    const occupied = cuts.concat(
      room.items.filter((o) => ["shelf", "kitchen", "lamp"].includes(o.type)),
    );
    const sofa = room.items.find((o) => o.type === "sofa" && o.y < 36 && !o.r);
    const candidates = sofa ? [sofa.x + sofa.w / 2] : [];
    candidates.push(w * 0.47);
    for (let gap = 0; gap < w * 0.5; gap += 10)
      candidates.push(w / 2 - gap, w / 2 + gap);
    return candidates.find(
      (x) =>
        x > width / 2 + 18 &&
        x < w - width / 2 - 18 &&
        !occupied.some(
          (o) =>
            o.y < 35 &&
            x + width / 2 + 15 > o.x &&
            x - width / 2 - 15 < o.x + footprint(o).w,
        ),
    );
  }
  const couch = room.items.find((o) => o.type === "sofa" && o.r === 0);
  const support =
    couch &&
    cuts.find(
      (p) =>
        p.w >= 164 &&
        p.y + p.d <= couch.y &&
        p.y + p.d > couch.y - 30 &&
        p.x < couch.x + couch.w * 0.5 &&
        p.x + p.w > couch.x + couch.w * 0.5,
    );
  const artWidth = Math.min(134, w * 0.32);
  const center = support
    ? range(
        couch.x + couch.w * 0.5,
        support.x + artWidth * 0.5 + 14,
        support.x + support.w - artWidth * 0.5 - 14,
      )
    : pictureCenter(artWidth);
  const mounted = new T.Group();
  if (support) {
    mounted.position.z = support.y + support.d;
    scene.add(mounted);
  } else back.add(mounted);
  if (w > 214 && center !== undefined) {
    const width = artWidth,
      h = width * 0.53,
      x = center,
      y = 161;
    const halo = canvas(512, 288);
    halo.shadowColor = "#48241070";
    halo.shadowBlur = 21;
    halo.shadowOffsetY = 7;
    halo.shadowOffsetX = 4;
    halo.fillStyle = "#482410";
    halo.fillRect(52, 35, 408, 218);
    halo.shadowBlur = 0;
    halo.shadowColor = "transparent";
    halo.clearRect(52, 35, 408, 218);
    const shade = new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      opacity: 0.64,
      map: texture(halo),
    });
    mesh(
      mounted,
      new T.PlaneGeometry((width * 512) / 409, (h * 288) / 219),
      shade,
      x,
      y,
      0.18,
      false,
    );
    const paper = canvas(960, 432);
    paper.fillStyle = "#efddc0";
    paper.fillRect(0, 0, 960, 432);
    paper.fillStyle = "#de7445";
    paper.beginPath();
    paper.arc(626, 136, 112, 0, pi * 2);
    paper.fill();
    function ink(color, draw) {
      paper.fillStyle = color;
      paper.beginPath();
      draw();
      paper.lineTo(960, 432);
      paper.lineTo(0, 432);
      paper.fill();
    }
    ink("#7c9888", () => {
      paper.moveTo(0, 290);
      paper.bezierCurveTo(140, 252, 272, 72, 395, 112);
      paper.bezierCurveTo(645, 191, 643, 335, 960, 212);
    });
    ink("#335e56", () => {
      paper.moveTo(0, 280);
      paper.bezierCurveTo(145, 372, 408, 425, 634, 276);
      paper.bezierCurveTo(792, 175, 890, 166, 960, 177);
    });
    ink("#173d3b", () => {
      paper.moveTo(0, 250);
      paper.bezierCurveTo(340, 422, 390, 315, 960, 295);
    });
    ink("#c69b63", () => {
      paper.moveTo(0, 308);
      paper.bezierCurveTo(147, 357, 368, 323, 702, 455);
      paper.lineTo(960, 460);
    });
    paper.strokeStyle = "#f6e2bd";
    paper.lineWidth = 5;
    paper.beginPath();
    paper.moveTo(0, 339);
    paper.bezierCurveTo(148, 382, 289, 348, 612, 447);
    paper.stroke();
    grain(paper, 25);
    const walnut = mat("#855638", 0.44),
      mount = mat("#f8f3e5");
    block(mounted, walnut, x, y, 1.8, width, h, 3.6);
    block(mounted, mount, x, y, 3.65, width - 3.3, h - 3.3, 0.22, false);
    const print = mat("#ffffff", 0.95, { map: texture(paper) });
    mesh(
      mounted,
      new T.PlaneGeometry(width * 0.87, h * 0.74),
      print,
      x,
      y,
      3.8,
      false,
    );
    for (const sign of [-1, 1]) {
      block(
        mounted,
        walnut,
        x + sign * (width / 2 - 0.78),
        y,
        3.92,
        1.56,
        h,
        1.1,
      );
      block(
        mounted,
        walnut,
        x,
        y + sign * (h / 2 - 0.78),
        3.92,
        width - 3.12,
        1.56,
        1.1,
      );
    }
  }
  // A concealed downlight follows each visible ring in the ceiling.
  const nx = Math.min(3, Math.ceil(w / 285)),
    nz = Math.min(3, Math.ceil(d / 285));
  function clearFixture(x, z) {
    return (
      x > 24 &&
      z > 24 &&
      x < w - 24 &&
      z < d - 24 &&
      partitionBands.every(
        ({ cx, cz, rx, rz }) =>
          Math.abs(x - cx) > rx + 43 || Math.abs(z - cz) > rz + 43,
      )
    );
  }
  function locate(x, z) {
    if (clearFixture(x, z)) return { x, z };
    for (const offset of [36, 60, 90, 120]) {
      for (let step = 0; step < 8; step++) {
        const phase = (step * pi) / 4;
        const u = x + offset * Math.cos(phase),
          v = z + offset * Math.sin(phase);
        if (clearFixture(u, v)) return { x: u, z: v };
      }
    }
  }
  for (const { x, z, w, d } of wetRooms) {
    if (fixtures.length < 10) fixtures.push({ x: x + w / 2, z: z + d / 2 });
  }
  for (let ix = 0; ix < nx; ix++)
    for (let iz = 0; iz < nz; iz++) {
      const fixture = locate((w * (ix + 0.5)) / nx, (d * (iz + 0.5)) / nz);
      if (!fixture || fixtures.length >= 10) continue;
      const { x, z } = fixture;
      if (
        wetRooms.some(
          (p) => x >= p.x && z >= p.z && x < p.x + p.w && z < p.z + p.d,
        )
      )
        continue;
      fixtures.push(fixture);
    }
  for (const [index, fixture] of fixtures.entries()) {
    const { x, z } = fixture;
    const panel = mat("#fff4da", 0.64, {
      emissive: "#ffe2ab",
      emissiveIntensity: 0.65,
    });
    fixture.id = "ceiling-" + (index + 1);
    fixture.material = panel;
    emitters.push(panel);
    disc(ceiling, ivory, x, 264.5, z, 8, 1.2);
    disc(ceiling, bronze, x, 263.85, z, 6.55, 0.42);
    disc(ceiling, panel, x, 263.55, z, 5.94, 0.3);
  }
  return {
    walls,
    transmitted,
    glazing,
    actions,
    emitters,
    fixtures,
    partitions,
    hanging: support ? mounted : null,
  };
}
