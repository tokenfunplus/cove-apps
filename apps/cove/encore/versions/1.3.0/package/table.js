// Six place settings. All GPU resources belong to one group at a time.
window.Tables = (() => {
  const style = (i) => (Number.isInteger(i) && i >= 0 && i < 6 ? i : 0);
  const preview = (i) => window.TEXTILES[style(i)][2];
  const make = (index, onReady, meal) => {
    const i = style(index),
      T = THREE,
      group = new T.Group(),
      tau = 2 * Math.PI;
    const { sin, cos, pow, abs } = Math,
      V = (...v) => new T.Vector3(...v);
    const material = (color, roughness = 0.76, metalness = 0) =>
      new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide });
    const table = material(0xffffff, [0.52, 0.95, 0.46, 0.32, 0.24, 0.89][i]);
    let ready = 0,
      failed = false,
      disposed = false;
    table.addEventListener("dispose", () => {
      disposed = true;
    });
    const loader = new T.TextureLoader();
    for (const [j, key] of ["map", "bumpMap"].entries()) {
      const tex = loader.load(
        window.TEXTILES[i][j],
        () => {
          if (++ready === 2 && !disposed && !failed) onReady?.(group, true);
        },
        undefined,
        () => {
          if (!disposed && !failed) onReady?.(group, false);
          failed = true;
        },
      );
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      const repeat = [3.5, 4, 5, 4.6, 3, 4.8][i];
      tex.repeat.setScalar(2 * repeat);
      tex.offset.set([0.18, 0.21, 0.35, 0.12, 0.2, 0.27][i] - repeat * 0.5, 0.19 - repeat * 0.5);
      tex.anisotropy = 4;
      if (!j) tex.colorSpace = T.SRGBColorSpace;
      table[key] = tex;
    }
    table.bumpScale = [0.003, 0.0018, 0.0015, 0.014, 0.0017, 0.0022][i];
    const base = new T.Mesh(new T.PlaneGeometry(32, 32), table);
    base.rotation.x = -Math.PI / 2;
    base.receiveShadow = true;
    group.add(base);

    // Merge static props by finish to keep ribbing, embroidery and flowers cheap.
    const batches = new Map();
    function add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const data = batches.get(mat) || { p: [], n: [], uv: [], idx: [] };
      batches.set(mat, data);
      geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, "YXZ")));
      geo.translate(x, y, z);
      const a = geo.attributes,
        count = data.p.length / 3;
      for (const v of a.position.array) data.p.push(v);
      for (const v of a.normal.array) data.n.push(v);
      for (const v of a.uv.array) data.uv.push(v);
      for (let j = 0; j < (geo.index?.count ?? a.position.count); j++)
        data.idx.push(count + (geo.index?.getX(j) ?? j));
      geo.dispose();
    }
    function sheet(w, h, fn) {
      const geo = new T.PlaneGeometry(1, 1, w, h),
        p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) p.setXYZ(j, ...fn((j % (w + 1)) / w, Math.floor(j / (w + 1)) / h));
      geo.computeVertexNormals();
      return geo;
    }
    const bead = (m, x, y, z, a, b, c, ry = 0, rz = 0, rx = 0) =>
      add(
        new T.SphereGeometry(1, a < 0.004 ? 5 : 12, a < 0.004 ? 4 : 7).scale(a, b, c),
        m,
        x,
        y,
        z,
        rx,
        ry,
        rz,
      );
    const cord = (m, r, pts, n = 9) =>
      add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, 6), m);
    const hoop = (m, x, y, z, r, s) => add(new T.TorusGeometry(r, s, 8, 52), m, x, y, z, Math.PI / 2);
    const canvas = (w, h, draw) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"));
      const map = new T.CanvasTexture(c);
      map.colorSpace = T.SRGBColorSpace;
      return map;
    };

    // A little strip of window light, reflected only in the metal.
    const silver = material([0xffdc9c, 0xf5f3ee, 0xeeb99a, 0xfcd99c, 0xffd696, 0xeaf0f2][i], 0.18, 0.8);
    const reflection = canvas(384, 192, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 192);
      for (const [v, c] of [
        [0, "#483c31"],
        [0.29, "#9e8f7a"],
        [0.47, "#130f0c"],
        [0.49, "#f8eae0"],
        [0.57, "#27221b"],
        [0.78, "#f5f5ff"],
        [1, "#bbb2ac"],
      ])
        g.addColorStop(v, c);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 384, 192);
      ctx.fillStyle = "#fff";
      for (let k of [23, 56, 149, 229, 250, 271, 349]) ctx.fillRect(k, 91, 14, 85);
      ctx.fillStyle = "#181310";
      ctx.fillRect(107, 100, 30, 76);
    });
    reflection.mapping = T.EquirectangularReflectionMapping;
    silver.envMap = reflection;
    silver.envMapIntensity = 1.55;
    const cloth = material([0x57473c, 0x547c9e, 0xaf675d, 0xd3bc8b, 0x33504f, 0xf5e1bb][i], 0.93);
    const piping = material([0xb49762, 0xe8e1d3, 0xe6b89b, 0x396357, 0xd7b067, 0xb34a42][i]);
    const thread = canvas(64, 64, (ctx) => {
      ctx.fillStyle = "#bebebe";
      ctx.fillRect(0, 0, 64, 64);
      for (let n = 0; n < 64; n += 4)
        for (let k = 0; k < 64; k += 4) {
          ctx.fillStyle = "#fff";
          ctx.fillRect(n, k, ...((n + k) % 8 ? [3, 5] : [5, 3]));
        }
    });
    thread.wrapS = thread.wrapT = T.RepeatWrapping;
    thread.repeat.set(3, 9);
    cloth.map = thread;
    const napX = -1.399,
      napZ = 0.055,
      napAngle = [0.125, 0.02, 0.065, 0.148, 0.063, 0.137][i];
    function place(x, y, z) {
      return [napX + x * cos(napAngle) + z * sin(napAngle), y, napZ + z * cos(napAngle) - x * sin(napAngle)];
    }
    function folded(x, z, k) {
      return place(
        x + k * 0.008,
        0.022 +
          k * 0.017 +
          0.003 * sin(z * 11 + x * 7) +
          0.004 * cos(x * 36 + z * 2) +
          0.002 * sin(x * 18) +
          0.002 * z,
        z + k * 0.018,
      );
    }
    for (let k = 0; k < 3; k++) {
      add(
        sheet(32, 22, (u, v) =>
          folded(0.304 * cos(tau * u), 0.78 - v * 1.56, k).map((a, d) =>
            d === 1 ? a + 0.012 * sin(u * tau) : a,
          ),
        ),
        cloth,
      );
      for (const sign of [-1, 1])
        cord(
          cloth,
          0.011,
          Array.from({ length: 24 }, (_, j) => folded((j / 23 - 0.5) * 0.598, sign * 0.78, k)),
          24,
        );
    }
    for (let side of [-1, 1])
      for (const n of [0.218, 0.246]) {
        const line = (z) => {
          const p = folded(n * side, z, 2);
          p[1] += 0.012;
          return p;
        };
        cord(
          piping,
          n === 0.218 ? 0.006 : 0.003,
          Array.from({ length: 21 }, (_, j) => line(j * 0.076 - 0.76)),
          28,
        );
        if (n === 0.246)
          for (let j = 0; j < 38; j++) {
            const [x, y, z] = line(j * 0.04 - 0.74);
            bead(piping, x + 0.017 * side, y, z, 0.0025, 0.002, 0.01, napAngle + 0.48 * side);
          }
      }

    // Tapered flatware with arched handles, individual tines and a hollow bowl.
    const sticks = ["noodle", "sushi", "dumpling", "tempura"].includes(meal);
    if (sticks) {
      const lacquer = material([0x471609, 0x3a3635, 0x471810, 0x84231b, 0xaa3924, 0x2f2622][i], 0.21, 0.06);
      const porcelain = material(0xefe2bf, 0.15, 0.03);
      const center = place(0, 0.084, -0.415);
      bead(porcelain, ...center, 0.16, 0.036, 0.058, napAngle);
      for (const side of [-1, 1]) {
        bead(silver, ...place(0.126 * side, 0.088, -0.415), 0.009, 0.026, 0.045, napAngle);
        function stick(mat, from, to, extra = 0) {
          const z = (from + to) / 2;
          const r = (x) => 0.021 + x * 0.011 + extra;
          add(
            new T.CylinderGeometry(r(to), r(from), to - from, 12),
            mat,
            ...place(side * (0.059 + z * 0.009), 0.122 - z * 0.042, z),
            Math.PI / 2 + 0.042,
            napAngle + side * 0.009,
          );
        }
        stick(lacquer, -0.74, 0.72);
        for (const z of [0.4, 0.442, 0.635, 0.682]) stick(silver, z, z + 0.012, 0.001);
      }
    }
    for (const fork of sticks ? [false] : [true, false]) {
      function local(x, y, z) {
        return fork ? place(x, y + 0.067, z) : [1.216 + x - 0.1 * z, y, z + 0.065];
      }
      const profile = [
        [0.695, 0.004, 0.003, 0.026],
        [0.684, 0.032, 0.009, 0.026],
        [0.657, 0.047, 0.013, 0.024],
        [0.602, 0.051, 0.014, 0.022],
        [0.5, 0.045, 0.014, 0.021],
        [0.255, 0.031, 0.012, 0.019],
        [0.056, 0.023, 0.011, 0.022],
        [-0.14, 0.019, 0.009, 0.046],
        [-0.245, 0.022, 0.009, 0.066],
        [-0.28, 0.025, 0.009, 0.071],
      ];
      if (fork)
        profile.push(
          [-0.318, 0.056, 0.009, 0.065],
          [-0.352, 0.08, 0.009, 0.053],
          [-0.385, 0.082, 0.009, 0.044],
          [-0.4, 0.081, 0.008, 0.041],
        );
      add(
        sheet(20, profile.length - 1, (u, v) => {
          const [z, w, d, y] = profile[Math.round(v * (profile.length - 1))];
          return local(w * cos(tau * u), y + d * sin(tau * u), z);
        }),
        silver,
      );
      for (let sign of [-1, 1])
        cord(
          silver,
          0.0027,
          profile.slice(1, 9).map(([z, w, d, y]) => local(sign * w * 0.7, y + d * 0.68, z)),
        );
      if (fork) {
        for (const m of [-3, -1, 1, 3])
          add(
            sheet(10, 15, (u, v) =>
              local(
                0.022 * m + (0.014 - 0.01 * v * v) * cos(tau * u),
                0.042 - 0.019 * sin(v * 3.35) + 0.027 * v * v + 0.008 * sin(tau * u) * (1 - 0.68 * v),
                -0.39 - v * 0.293,
              ),
            ),
            silver,
          );
      } else {
        add(
          sheet(48, 22, (u, v) => {
            const r = sin(v * Math.PI),
              x = cos(u * tau) * r;
            return local(
              0.132 * x * (1 - 0.11 * sin(u * tau)),
              0.012 + 0.065 * r * r + 0.004 * cos(v * Math.PI),
              -0.482 + sin(u * tau) * r * 0.208,
            );
          }),
          silver,
        );
      }
    }
    const glaze = material([0x984c2d, 0xe8eee8, 0x89383a, 0x487e68, 0x20514b, 0xf4ebde][i], 0.23, 0.1);
    const wax = material(0xffe8c4),
      seed = material(0xeaa13d),
      stem = material(0x6f7033);
    const cx = [0.92, 0.68, 0.75, 0.98, 0.65, 0.91][i],
      cz = [-1.175, -1.28, -1.24, -1.054, -1.26, -1.09][i];
    add(new T.CylinderGeometry(0.214, 0.18, 0.28, 54), glaze, cx, 0.148, cz);
    for (let j = 0; j < 46; j++) {
      const a = (tau * j) / 46;
      bead(glaze, cx + 0.198 * sin(a), 0.151, cz + 0.198 * cos(a), 0.013, 0.137, 0.017, a, 0, 0.119);
    }
    hoop(silver, cx, 0.288, cz, 0.21, 0.007);
    hoop(silver, cx, 0.013, cz, 0.184, 0.01);
    add(new T.CylinderGeometry(0.201, 0.2, 0.009, 48), wax, cx, 0.292, cz);
    hoop(wax, cx, 0.297, cz, 0.093, 0.003);
    cord(stem, 0.005, [
      [cx, 0.295, cz],
      [cx, 0.319, cz],
      [cx - 0.007, 0.333, cz],
    ]);
    const burn = new T.MeshBasicMaterial({ color: 0xfff1a4, side: T.DoubleSide });
    add(
      sheet(22, 20, (u, v) => {
        const r = 0.033 * Math.sqrt(v) * pow(1 - v, 1.3) * 1.8;
        return [cx + r * sin(u * tau) - 0.02 * v * v, 0.315 + v * 0.13, cz + r * cos(u * tau)];
      }),
      burn,
    );
    const glow = canvas(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 63);
      g.addColorStop(0, "#ffbc74");
      g.addColorStop(0.21, "#e8762266");
      g.addColorStop(1, "#dd591200");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    });
    const flame = new T.Sprite(
      new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, depthWrite: false }),
    );
    flame.scale.setScalar(0.67);
    flame.position.set(cx - 0.008, 0.38, cz);
    group.add(flame);
    group.userData.flame = flame;

    // A hand-tied posy laid above the plate, with leaves curling around the stems.
    const greens = [0x445537, 0x778044, 0x858e53, 0x394c30].map((c) => material(c));
    const petals = [
      material([0xe1ad70, 0xfff8e6, 0xeaa4a2, 0xf3e8d3, 0xf6dab9, 0xfcba66][i]),
      material([0xd07445, 0xf0ce64, 0xbf455c, 0xea8948, 0xc77d5e, 0xc44840][i]),
    ];
    for (let k = 0; k < 5; k++) {
      const len = 0.63 + 0.2 * sin(k * 9.4 + 0.7) + 0.085 * k;
      const X = (t) => -1.35 + t * len + 0.03 * sin(t * 3 + k) + [0, 0.16, 0.04, 0.12, 0.14, 0.07][i],
        Z = (t) => -1.04 - 0.155 * k * t + 0.049 * sin(t * 6 + k);
      const Y = (t) => 0.021 + k * 0.004 + 0.082 * t * t;
      cord(
        stem,
        0.007,
        Array.from({ length: 9 }, (_, j) => [X(j / 8), Y(j / 8), Z(j / 8)]),
        14,
      );
      for (let j = 0; j < 9; j++) {
        const t = 0.17 + j * 0.081,
          ang = (j % 2 ? 1 : -1) * 0.79 - k * 0.149;
        const r = (0.14 + 0.045 * cos(j * 7 + k)) * (1.18 - t * 0.51);
        add(
          sheet(6, 9, (u, v) => {
            const w = (u - 0.5) * r * 0.44 * sin(v * 3.14);
            return [
              X(t) + r * v * cos(ang) - w * sin(ang),
              Y(t) + 0.014 * v + 0.034 * sin(v * 3.14) + abs(w) * 0.46,
              Z(t) + r * v * sin(ang) + w * cos(ang),
            ];
          }),
          greens[(j + k) % 4],
        );
      }
      if (k > 0)
        for (let m = 0; m < 3; m++) {
          const a = (m * tau) / 3 + k,
            x = X(0.95) + 0.064 * cos(a),
            z = Z(0.95) + 0.073 * sin(a),
            y = 0.119 + k * 0.013 + m * 0.023;
          cord(stem, 0.003, [
            [X(0.86), Y(0.86), Z(0.86)],
            [x - 0.022, y - 0.019, z],
            [x, y, z],
          ]);
          const r = 0.043 + 0.018 * sin(a + k);
          for (let j = 0; j < 9; j++) {
            const b = (j * tau) / 9 + 0.72 * k;
            bead(
              petals[m + k === 4 || m === 2 ? 1 : 0],
              x + 0.58 * r * sin(b),
              y,
              z + 0.58 * r * cos(b),
              r * 0.25,
              r * 0.1,
              r * 0.58,
              b,
              0.25,
              -0.31 + 0.19 * sin(a + j),
            );
          }
          bead(seed, x, y + 0.009, z, r * 0.36, r * 0.27, r * 0.36);
        }
    }
    for (let j = 0; j < 6; j++) {
      const a = j * 1.77 + i,
        x = 0.54 + 0.16 * sin(a) + i * 0.04,
        z = 1.114 + 0.095 * cos(a);
      if (j < 4) bead(petals[j % 2], x, 0.005, z, 0.016, 0.005, 0.038, a);
      else bead(greens[j - 3], x, 0.009, z, 0.022, 0.009, 0.067, a);
    }
    for (const [mat, d] of batches) {
      const geo = new T.BufferGeometry();
      for (const [key, buffer, sz] of [
        ["position", d.p, 3],
        ["normal", d.n, 3],
        ["uv", d.uv, 2],
      ])
        geo.setAttribute(key, new T.Float32BufferAttribute(buffer, sz));
      geo.setIndex(d.idx);
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = mat !== burn;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  };
  return { make, preview };
})();
