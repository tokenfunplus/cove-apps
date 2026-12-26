// Encore streetscape. Geometry is batched per material and moving figure.
window.Street = (() => {
  const T = window.THREE,
    { sin, cos, PI } = Math,
    tau = 2 * PI;
  const v = (x, y, z) => new T.Vector3(x, y, z),
    up = v(0, 1, 0);
  const cube = new T.BoxGeometry(),
    ball = new T.SphereGeometry(1, 10, 7);
  const ico = new T.IcosahedronGeometry(1, 0),
    round = new T.CylinderGeometry(1, 1, 1, 10);
  const rim = new T.TorusGeometry(0.19, 0.012, 5, 22);
  const cap = new T.SphereGeometry(1, 14, 5, 0, tau, 0, PI * 0.5);
  function batch() {
    const pos = [],
      norm = [],
      rgb = [],
      index = [],
      a = v(),
      b = v(),
      m = new T.Matrix4(),
      n = new T.Matrix3(),
      q = new T.Quaternion();
    function put(shape, x, y, z, w, h, d, color, rot = 0) {
      if (typeof rot === "number") q.setFromAxisAngle(v(0, 0, 1), rot);
      else q.copy(rot);
      m.compose(v(x, y, z), q, v(w, h, d));
      n.getNormalMatrix(m);
      const { position, normal } = shape.attributes,
        tint = new T.Color(color),
        base = pos.length / 3;
      for (let j = 0; j < position.count; j++) {
        a.fromBufferAttribute(position, j).applyMatrix4(m);
        b.fromBufferAttribute(normal, j).applyMatrix3(n).normalize();
        pos.push(a.x, a.y, a.z);
        norm.push(b.x, b.y, b.z);
        rgb.push(tint.r, tint.g, tint.b);
      }
      if (shape.index) for (const i of shape.index.array) index.push(i + base);
      else for (let j = 0; j < position.count; j++) index.push(j + base);
    }
    const box = (...p) => put(cube, ...p),
      oval = (...p) => put(ball, ...p),
      post = (x, y, z, r, h, c) => put(round, x, y, z, r, h, r, c);
    function rod(x, y, z, X, Y, Z, r, c) {
      const dir = v(X - x, Y - y, Z - z);
      put(
        round,
        (x + X) / 2,
        (y + Y) / 2,
        (z + Z) / 2,
        r,
        dir.length(),
        r,
        c,
        new T.Quaternion().setFromUnitVectors(up, dir.normalize()),
      );
    }
    function mesh(parent, mat) {
      const g = new T.BufferGeometry();
      for (const [key, data] of [
        ["position", pos],
        ["normal", norm],
        ["color", rgb],
      ])
        g.setAttribute(key, new T.Float32BufferAttribute(data, 3));
      g.setIndex(index);
      const obj = new T.Mesh(g, mat);
      obj.receiveShadow = true;
      parent.add(obj);
      return obj;
    }
    return { put, box, oval, post, rod, mesh };
  }
  const motion = new WeakMap();
  function make(seed = 1, night = false, rain = false, weather = 0) {
    const autumn = weather === 3,
      snow = weather === 4,
      festival = weather === 5;
    let s = 78;
    for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) | 0;
    const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
    const group = new T.Group(),
      lit = new T.MeshStandardMaterial({ roughness: 0.76, vertexColors: true });
    const unlit = new T.MeshBasicMaterial({ vertexColors: true }),
      figures = [],
      blocks = [];
    let fixed = batch(),
      bulbs = batch(),
      parent = group;
    let { post, box, oval, rod, put } = fixed;
    const iron = 0x293639,
      brass = 0xae7640,
      walnut = 0xa55c35;
    function paint(w, h, fn) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      fn(c.getContext("2d"), w, h);
      const tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace;
      return tex;
    }
    function floor(x, y, z, w, h, mat, extend = false) {
      const geometry = new T.PlaneGeometry(w, h, 1, extend ? 9 : 1);
      if (extend) {
        // The first strip keeps the curb paint and lane dashes in place. Mirror
        // the unmarked asphalt across eight more strips for tall phone views.
        const { position, uv } = geometry.attributes;
        for (let j = 0; j <= 9; j++)
          for (let i = 0; i < 2; i++) {
            const k = j * 2 + i;
            position.setY(k, j === 0 ? h / 2 : -h / 2 - (j - 1) * h * 0.375);
            uv.setY(k, j === 0 ? 1 : j % 2 === 0 ? 0.375 : 0);
          }
      }
      const o = new T.Mesh(geometry, mat);
      o.rotation.x = -PI / 2;
      o.position.set(x, y, z);
      o.receiveShadow = true;
      parent.add(o);
    }
    function paving(road) {
      const h = road ? 6.32 : 4.68;
      const tile = paint(768, 1024, (c, w, H) => {
        c.fillStyle = road ? "#48494b" : "#564f4a";
        c.fillRect(0, 0, w, H);
        if (!road) {
          const sx = w / 9,
            sy = H / 17;
          for (let j = 0; j < 17; j++)
            for (let i = -1; i < 10; i++) {
              const x = (i + (j % 2) * 0.5) * sx,
                y = j * sy;
              const light = 51 + r() * 15;
              c.fillStyle = "hsl(33,11%," + light + "%)";
              c.beginPath();
              c.roundRect(x + 1.2, y + 1.7, sx - 2.5, sy - 2.9, 2 + r() * 4);
              c.fill();
              c.fillStyle = "#f8edd855";
              c.fillRect(x + 4, y + 2, sx - 8, 1.6);
              c.fillStyle = "#241b1944";
              c.fillRect(x + 4, y + sy - 3, sx - 8, 1.5);
            }
          const shadow = c.createLinearGradient(0, H * 0.59, 0, H * 0.84);
          shadow.addColorStop(0, "#1b1822bd");
          shadow.addColorStop(0.58, "#19182458");
          shadow.addColorStop(1, "#19182400");
          c.fillStyle = shadow;
          c.fillRect(0, 0, w, H);
        } else {
          c.fillStyle = "#252831";
          c.fillRect(0, 0, w, 45);
          c.fillStyle = "#e5b566";
          c.fillRect(0, 59, w, 5);
          c.fillRect(0, 71, w, 4);
          c.fillStyle = "#e7dbbc";
          c.fillRect(190, 516, 314, 9);
          for (let j = 0; j < 2; j++) {
            c.fillStyle = "#eecc96";
            c.fillRect(35 + 380 * j, 70, 10, 6);
          }
        }
        const bits = c.getImageData(0, 0, w, H),
          d = bits.data;
        for (let i = 0; i < d.length; i += 4) {
          const grain = (r() - 0.5) * (road ? 37 : 25) + (r() > 0.991 ? 31 : 0);
          for (let k = 0; k < 3; k++) d[i + k] += grain;
        }
        c.putImageData(bits, 0, 0);
        if (road) {
          for (let j = 0; j < 620; j++) {
            c.fillStyle = r() < 0.5 ? "#1517243d" : "#afb19627";
            c.fillRect(w * r(), H * r(), 2 + 26 * r(), 0.8 + r() * 2);
          }
          const edge = c.createLinearGradient(0, 0, 0, H * 0.28);
          edge.addColorStop(0, "#171724b0");
          edge.addColorStop(1, "#17172400");
          c.fillStyle = edge;
          c.fillRect(0, 0, w, H);
        }
        if (snow) {
          // Plough tracks along the lane and a trampled path between the snowbanks.
          const saved = s,
            layer = c.createLinearGradient(0, 0, 0, H);
          const bands = road
            ? [
                [0, 0.96],
                [0.052, 0.71],
                [0.135, 0.23],
                [0.21, 0.59],
                [0.342, 0.22],
                [0.49, 0.53],
                [1, 0.4],
              ]
            : [
                [0, 0.71],
                [0.674, 0.94],
                [0.73, 0.39],
                [0.78, 0.23],
                [0.84, 0.65],
                [0.9, 0.99],
                [1, 0.99],
              ];
          for (const [stop, amount] of bands) layer.addColorStop(stop, "rgba(218,235,255," + amount + ")");
          c.fillStyle = layer;
          c.fillRect(0, 0, w, H);
          for (let j = 0; j < 1460; j++) {
            const x = w * r(),
              y = H * (road ? r() * 0.55 : 0.62 + 0.38 * r());
            c.fillStyle = j % 5 ? "#edf8ff44" : "#6f859a33";
            c.fillRect(x, y, road ? 9 + 43 * r() : 1 + 5 * r(), 1 + r() * 2);
          }
          if (!road)
            for (let j = 0; j < 19; j++) {
              c.fillStyle = "#64748642";
              c.beginPath();
              c.ellipse(
                19 + j * 40,
                H * (0.788 + 0.008 * (j % 2) + 0.016 * sin(j * 0.65)),
                8,
                4,
                0.25 * cos(j),
                0,
                tau,
              );
              c.fill();
            }
          s = saved;
        }
      });
      tile.wrapS = T.RepeatWrapping;
      tile.repeat.x = 9;
      tile.anisotropy = 4;
      const pave = new T.MeshStandardMaterial({
        map: tile,
        bumpMap: tile,
        bumpScale: road ? 0.018 : 0.024,
        roughness: rain ? 0.31 : snow ? 0.68 : 0.79,
        color: rain ? 0x939fae : 0xffffff,
      });
      // Four soft bands beneath each shopfront echo the window bays. Distort
      // these on wet asphalt without rendering the district a second time.
      if (night) {
        pave.onBeforeCompile = (shader) => {
          shader.uniforms.wetLane = { value: rain ? 1 : 0 };
          shader.uniforms.warmth = { value: festival ? 1.28 : snow ? 0.61 : 1 };
          shader.uniforms.pavement = { value: road ? 0 : 1 };
          shader.fragmentShader =
            "uniform float wetLane,warmth,pavement;\n" +
            shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              `
            vec2 streetUv=vMapUv;
            float groove=sampledDiffuseColor.r-sampledDiffuseColor.b;
            float across=abs(fract(streetUv.x+.5+wetLane*(groove*.44+.008*sin(561.*streetUv.y)))-.5);
            float contact=clamp(1.-5.*abs(streetUv.y-.274),0.,1.);
            float stones=mix(.26,.58,smoothstep(.04,.12,sampledDiffuseColor.r));
            float lamp=exp(-8.1*(.5-across));
            float bays=exp(-11.*min(abs(across-.254),across));
            float halo=(.51*bays+.36*lamp+.09)*contact*contact;
            float lane=pow(max(0.,streetUv.y),4.)*(.12*bays+.35*lamp+.024);
            float light=mix(lane*(.23+wetLane*2.46),halo*(.71+wetLane*.36),pavement);
            outgoingLight+=light*vec3(1.,.418,.12)*warmth*stones;
            outgoingLight+=vec3(.12,.18,.34)*wetLane*stones*.31;
            #include <opaque_fragment>`,
            );
        };
        pave.customProgramCacheKey = () => "evening reflections";
      }
      floor(0, road ? -0.108 : 0, road ? 4.84 : -0.66, 38.25, h, pave, road);
    }
    paving(false);
    paving(true);
    box(0, -0.087, 1.49, 38.25, 0.15, 0.36, 0x655f5d);
    for (let j = -31; j <= 31; j++) {
      box(
        (j * 4.25) / 7,
        -0.047,
        1.592,
        0.599,
        0.111,
        0.18,
        new T.Color(0xc0b6a5).multiplyScalar(0.71 + ((j + 35) % 7) * 0.043),
      );
    }
    fixed.mesh(group, lit);
    const glow = paint(128, 128, (c) => {
      const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [p, a] of [
        [0, 1],
        [0.17, 0.57],
        [0.42, 0.19],
        [1, 0],
      ])
        grad.addColorStop(p, "rgba(255,255,255," + a + ")");
      c.fillStyle = grad;
      c.fillRect(0, 0, 128, 128);
    });
    const poolMat = new T.MeshBasicMaterial({
      map: glow,
      color: 0xffb054,
      transparent: true,
      opacity: night ? 0.53 : 0.1,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    const shadeMat = new T.MeshBasicMaterial({
      map: glow,
      color: 0x100d17,
      transparent: true,
      depthWrite: false,
      opacity: 0.77,
    });
    const lightMat = new T.SpriteMaterial({
      map: glow,
      color: 0xffbd65,
      opacity: night ? 0.48 : 0.12,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    if (rain) {
      const weatherSeed = s;
      const rainMap = paint(768, 768, (c, w, h) => {
        for (let i = 0; i < 84; i++) {
          const x = r() * w,
            y = r() * h,
            dx = 21 + 75 * r(),
            dy = 7 + 17 * r();
          c.fillStyle = "rgba(134,170,185," + (0.035 + 0.121 * r()) + ")";
          for (const offset of [0, w, -w]) {
            if (x + offset < -120 || x + offset > w + 120) continue;
            c.beginPath();
            for (let k = 0; k < 26; k++) {
              const a = (k * tau) / 26,
                d = 1 + 0.13 * sin(5 * a + i) + 0.09 * cos(8 * a + i);
              c.lineTo(x + offset + dx * d * cos(a), y + dy * d * sin(a));
            }
            c.closePath();
            c.fill();
          }
        }
        for (let i = 0; i < 1900; i++) {
          const f = r(),
            u = 1 - f;
          const x = w * (0.5 + (r() + r() - 1) * (0.072 + 0.23 * f) + 0.018 * sin(f * 39)),
            y = f * h;
          c.fillStyle = "rgba(255," + Math.floor(143 + 88 * r()) + ",85," + u * (r() * 0.39 + 0.08) + ")";
          c.fillRect(x, y, 2 + r() * 31, 1 + 3 * r());
        }
        for (let i = 0; i < 100; i++) {
          c.strokeStyle = "#d9f2ff44";
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(r() * w, r() * h, 4 + r() * 13, 2 + r() * 6, 0, 0, tau);
          c.stroke();
        }
      });
      s = weatherSeed;
      rainMap.wrapS = T.RepeatWrapping;
      rainMap.repeat.x = 9;
      floor(
        0,
        -0.103,
        4.84,
        38.25,
        6.32,
        new T.MeshBasicMaterial({
          map: rainMap,
          transparent: true,
          opacity: night ? 0.86 : 0.52,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
    }
    // All fixtures are merged into the same two batches as their block. The soft
    // bloom around the small festival lights shares one transparent quad mesh.
    const frost = 0xf2f7ff;
    const drift = new T.SphereGeometry(1, 8, 4);
    const fringe = new T.CylinderGeometry(0.34, 1, 1, 11);
    const lightWash =
      festival || snow
        ? new T.MeshBasicMaterial({
            transparent: true,
            blending: T.AdditiveBlending,
            depthWrite: false,
            map: glow,
            vertexColors: true,
            opacity: 0.57,
          })
        : null;
    let blooms;
    function bloom(x, y, z, size, tint) {
      blooms.push([x, y, z, size, tint]);
    }
    function lightHalos() {
      const geometry = new T.BufferGeometry();
      const pos = [],
        rgb = [],
        uv = [],
        idx = [];
      for (const [x, y, z, size, tint] of blooms) {
        const k = pos.length / 3,
          c = new T.Color(tint);
        for (const [u, t] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]) {
          pos.push(x + (u - 0.5) * size, y + (t - 0.5) * size, z + size * 0.14);
          rgb.push(c.r, c.g, c.b);
          uv.push(u, t);
        }
        idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      geometry.setIndex(idx);
      geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geometry.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
      geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      parent.add(new T.Mesh(geometry, lightWash));
    }
    function harvest(x, z, flower) {
      // A slatted handcart on two brass-hubbed wheels.
      for (const dx of [-0.31, 0.31]) {
        put(rim, x + dx, 0.129, z + 0.147, 0.65, 0.65, 0.85, iron);
        oval(x + dx, 0.129, z + 0.147, 0.032, 0.032, 0.017, brass);
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 4,
            X = 0.115 * cos(a),
            Y = 0.115 * sin(a);
          rod(x + dx - X, 0.129 - Y, z + 0.147, x + dx + X, 0.129 + Y, z + 0.147, 0.006, walnut);
        }
        post(x + dx, 0.115, z - 0.133, 0.023, 0.23, walnut);
      }
      box(x, 0.235, z, 0.893, 0.085, 0.365, walnut);
      for (let j = 0; j < 3; j++) {
        box(x, 0.294 + j * 0.053, z + 0.177, 0.886, 0.043, 0.026, j === 1 ? 0xc9864d : 0xb36834);
        box(x, 0.294 + j * 0.053, z - 0.177, 0.886, 0.043, 0.026, walnut);
      }
      for (const dx of [-0.438, -0.156, 0.156, 0.438]) {
        box(x + dx, 0.346, z, 0.023, 0.155, 0.375, 0xe1af6e);
      }
      if (flower) {
        for (let j = 0; j < 24; j++) {
          const X = x - 0.378 + (j % 8) * 0.108,
            Z = z + Math.floor(j / 8) * 0.075 - 0.08;
          const h = 0.46 + 0.09 * r();
          put(ico, X, h - 0.052, Z, 0.032, 0.09, 0.032, 0x516b2e, 0.46 * cos(j * 2));
          put(ico, X, h, Z, 0.067, 0.066, 0.064, [0xe33f25, 0xf88329, 0xffc722, 0xffeee1][j % 4], j);
          put(ico, X, h + 0.023, Z + 0.047, 0.032, 0.028, 0.026, 0xffdc54, j);
        }
      } else {
        for (let j = 0; j < 42; j++) {
          const id = j % 3,
            slot = Math.floor(j / 3) % 3,
            row = Math.floor(j / 9) % 3;
          const X = x + (id - 1) * 0.295 + (slot - 1) * 0.084,
            Z = z + (row - 1) * 0.09;
          const h = 0.414 + (j >= 27 ? 0.073 : 0) + 0.013 * r();
          put(ico, X, h, Z, 0.051, 0.047, 0.049, [0xa7ad35, 0xb92b1e, 0xeb7527][id], r() * PI);
          put(ico, X + 0.014, h + 0.045, Z, 0.022, 0.014, 0.013, 0x546125, 0.7);
        }
      }
      for (const dx of [-0.409, 0.409]) post(x + dx, 0.63, z - 0.139, 0.016, 0.78, 0x875130);
      // Hand-painted fruit motifs on the front of the cart.
      box(x, 0.338, z + 0.202, 0.28, 0.116, 0.014, 0xedd39d);
      box(x, 0.338, z + 0.214, 0.259, 0.093, 0.011, 0x243f38);
      for (const j of [-1, 0, 1]) {
        put(ico, x + j * 0.073, 0.337, z + 0.224, 0.024, 0.022, 0.007, [0xffdf75, 0xf97347, 0xeeab43][j + 1]);
        put(ico, x + j * 0.073 + 0.012, 0.36, z + 0.224, 0.015, 0.009, 0.008, 0x9ad05a, 0.4);
      }
      for (let j = 0; j < 9; j++) {
        const X = x + (j - 4) * 0.111,
          c = j % 2 ? 0xffeab7 : flower ? 0x367161 : 0xa73c2c;
        box(X, 0.962, z, 0.112, 0.044, 0.525, c);
        box(X, 0.915, z + 0.247, 0.112, 0.084, 0.023, c);
        oval(X, 0.881, z + 0.247, 0.056, 0.032, 0.013, c);
      }
      floor(x, 0.01, z, 1.24, 0.57, shadeMat);
    }
    function pine(x, z) {
      box(x, 0.12, z, 0.474, 0.24, 0.436, 0x793e31);
      box(x, 0.231, z, 0.508, 0.06, 0.469, 0xab6f4c);
      oval(x, 0.261, z, 0.277, 0.049, 0.249, frost);
      post(x, 0.535, z, 0.059, 0.59, 0x664431);
      for (let j = 0; j < 5; j++) {
        const width = 0.451 - 0.066 * j,
          h = 0.69 + j * 0.261;
        put(fringe, x, h, z, width, 0.482, width, j % 2 ? 0x215344 : 0x123d39);
        put(fringe, x, h + 0.076, z, width * 0.969, 0.39, width * 0.967, frost);
        for (let k = 0; k < 10; k++) {
          const a = (tau * k) / 10 + j * 2.04,
            X = x + width * 0.84 * cos(a),
            Z = z + width * 0.84 * sin(a);
          put(ico, X, h - 0.143, Z, width * 0.24, 0.13, width * 0.23, 0x185047, 0.21 * cos(a));
          put(drift, X, h - 0.093, Z, width * 0.249, 0.082, width * 0.257, 0xe2f1ff, 0.29 * cos(a));
          if (k % 2 === 0) {
            const hue = [0xffc744, 0xff5d33, 0xffefd2][(k + j) % 3];
            const xx = x + width * 1.022 * cos(a),
              zz = z + width * 1.022 * sin(a);
            bulbs.put(ico, xx, h - 0.168, zz, 0.026, 0.026, 0.026, hue, a);
            if (sin(a) > 0) bloom(xx, h - 0.168, zz, 0.239, hue);
          }
        }
      }
      const top = 2.04;
      bulbs.put(ico, x, top, z, 0.053, 0.109, 0.053, 0xffd075);
      bulbs.put(ico, x, top, z, 0.108, 0.042, 0.041, 0xffebac);
      bloom(x, top, z, 0.502, 0xffac39);
    }
    function wreath(x, z) {
      const h = 1.56;
      for (let j = 0; j < 27; j++) {
        const a = (tau * j) / 27,
          X = x + 0.172 * cos(a),
          Y = h + 0.172 * sin(a);
        put(ico, X, Y, z + 0.04, 0.048, 0.065, 0.042, j % 2 ? 0x34734b : 0x164337, a + 0.41);
        if (j % 3 === 0) put(ico, X, Y, z + 0.078, 0.024, 0.023, 0.024, j % 2 ? 0xe0362e : 0xffc861);
      }
      for (const side of [-1, 1]) {
        put(ico, x + side * 0.058, h - 0.134, z + 0.092, 0.062, 0.042, 0.041, 0xc33328, side * 0.28);
        box(x + side * 0.04, h - 0.222, z + 0.099, 0.031, 0.137, 0.017, 0xc52927, side * 0.37);
      }
      oval(x, h - 0.148, z + 0.105, 0.033, 0.033, 0.033, 0xffb347);
      put(cap, x, 2.332, z, 0.166, 0.078, 0.166, frost);
    }
    function snowFigure(x, z) {
      oval(x, 0.166, z, 0.189, 0.191, 0.18, frost);
      oval(x, 0.382, z, 0.14, 0.137, 0.132, frost);
      post(x, 0.293, z, 0.138, 0.056, 0xc93230);
      box(x + 0.083, 0.216, z + 0.163, 0.052, 0.166, 0.024, 0xdd4134, 0.22);
      post(x, 0.484, z, 0.143, 0.036, 0x1c3547);
      post(x, 0.546, z, 0.097, 0.105, 0x283644);
      post(x, 0.523, z, 0.099, 0.033, 0xb8292e);
      oval(x, 0.604, z, 0.108, 0.028, 0.104, frost);
      for (const dx of [-1, 1]) {
        put(ico, x + dx * 0.057, 0.408, z + 0.122, 0.015, 0.015, 0.016, 0x282332);
        rod(x + dx * 0.133, 0.217, z, x + dx * 0.251, 0.318, z + 0.031, 0.011, 0x633a2b);
      }
      rod(x, 0.381, z + 0.112, x + 0.039, 0.372, z + 0.213, 0.019, 0xf26628);
      for (const h of [0.114, 0.192, 0.242]) put(ico, x, h, z + 0.179, 0.016, 0.016, 0.016, iron);
      floor(x, 0.013, z, 0.58, 0.471, shadeMat);
    }
    function lantern(x, y, z, scale, index) {
      const tint = [0xff5624, 0xffb543, 0xff7062, 0xffd578][index % 4];
      const w = 0.132 * scale,
        h = 0.17 * scale;
      bulbs.oval(x, y, z, w, h, w, tint);
      for (const s of [-1, 1]) {
        post(x, y + s * h * 0.92, z, w * 0.54, 0.029 * scale, 0x542f29);
        post(x, y + s * h * 0.78, z, w * 0.653, 0.011 * scale, brass);
      }
      for (const level of [-0.41, 0, 0.41]) {
        const width = w * Math.sqrt(1 - level * level);
        bulbs.post(x, y + level * h, z, width * 1.013, 0.008 * scale, 0xf88f4a);
      }
      post(x, y - h - 0.047 * scale, z, 0.008 * scale, 0.097 * scale, brass);
      put(ico, x, y - h - 0.105 * scale, z, 0.028 * scale, 0.071 * scale, 0.028 * scale, 0xdf4125);
      bloom(x, y, z, 1.19 * scale, tint);
    }
    function garland(x, i) {
      const z = 0.382;
      const level = (t) => 3.897 - 0.365 * sin(t * PI) + 0.079 * cos(t * 2 * PI);
      post(x, 1.984, z, 0.024, 3.967, iron);
      post(x, 3.962, z, 0.044, 0.102, brass);
      for (let j = 1; j <= 16; j++) {
        const t = j / 16,
          X = x + 4.25 * t,
          Y = level(t);
        rod(X - 4.25 / 16, level(t - 1 / 16), z, X, Y, z, 0.009, iron);
        if (j % 4 === 2) {
          const scale = 0.83 + 0.109 * cos(i * 17 + j * 0.778);
          const length = 0.102 + 0.062 * cos(i * 3 + j);
          post(X, Y - 0.5 * length, z, 0.007, length, iron);
          lantern(X, Y - length - 0.171 * scale, z, scale, (i + 8 + Math.floor(j / 4)) % 4);
        } else {
          const tint = (j + i) % 2 === 0 ? 0xffbc4e : 0xfff3be;
          bulbs.put(ico, X, Y - 0.039, z, 0.027, 0.044, 0.027, tint);
          bloom(X, Y - 0.042, z, 0.344, tint);
        }
      }
      // Small paired lanterns flank the poles in the gaps between facades.
      rod(x - 0.256, 2.79, z, x + 0.256, 2.79, z, 0.015, brass);
      for (const side of [-1, 1]) {
        const X = x + side * 0.225;
        post(X, 2.743, z, 0.007, 0.102, iron);
        lantern(X, 2.557, z, 0.75, side > 0 ? 0 : 1);
      }
    }
    function lamp(x, z) {
      if (snow) wreath(x, z);
      post(x, 0.135, z, 0.082, 0.25, iron);
      post(x, 1.06, z, 0.034, 1.93, iron);
      for (const y of [0.09, 0.24, 1.73, 1.94]) post(x, y, z, 0.049, 0.034, brass);
      post(x, 1.98, z, 0.138, 0.051, iron);
      bulbs.post(x, 2.133, z, 0.115, 0.266, night ? 0xffebac : 0xf8dca7);
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          rod(x + a * 0.068, 1.99, z + b * 0.068, x + a * 0.102, 2.28, z + b * 0.102, 0.012, iron);
      post(x, 2.286, z, 0.166, 0.042, iron);
      oval(x, 2.305, z, 0.16, 0.084, 0.16, iron);
      post(x, 2.39, z, 0.021, 0.09, iron);
      oval(x, 2.434, z, 0.038, 0.038, 0.038, brass);
      const sprite = new T.Sprite(lightMat);
      sprite.position.set(x, 2.13, z + 0.14);
      sprite.scale.setScalar(night ? 1.54 : 0.88);
      parent.add(sprite);
      floor(x, 0.015, 0.88, 3.2, 1.55, poolMat);
      floor(x, -0.098, 2.85, 3.15, 2.29, poolMat);
    }
    function tree(x, z) {
      if (snow) {
        pine(x, z);
        return;
      }
      box(x, 0.11, z, 0.51, 0.22, 0.46, 0x815033);
      box(x, 0.206, z, 0.54, 0.056, 0.484, 0xbd7450);
      box(x, 0.242, z, 0.49, 0.026, 0.438, 0x3e312a);
      rod(x, 0.24, z, x - 0.026, 1.09, z, 0.051, 0x735037);
      for (let j = 0; j < 30; j++) {
        const a = j * 2.4,
          X = x + 0.187 * cos(a),
          Z = z + 0.166 * sin(a);
        put(ico, X, 0.266, Z, 0.057, 0.041, 0.045, j % 2 === 0 ? 0x63832a : 0x849549, a);
        if (j % 3 === 0) put(ico, X, 0.31, Z, 0.037, 0.033, 0.039, j % 2 === 0 ? 0xfec660 : 0xec7360, a);
      }
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          d = 0.165 + 0.06 * r(),
          X = x + cos(a) * d,
          H = 1.05 + 0.45 * r(),
          Z = z + sin(a) * d;
        rod(x - 0.026, 0.95, z, X, H, Z, 0.022, 0x674636);
        for (let j = 0; j < 18; j++) {
          const b = j * 2.4,
            color = new T.Color(autumn ? (i % 2 ? 0xb6250e : 0xe76815) : i % 2 ? 0x5a813e : 0x728a41)
              .lerp(new T.Color(autumn ? 0xffbd16 : 0xeab24f), (autumn ? 0.68 : 0.45) * r())
              .multiplyScalar(0.64 + 0.58 * r());
          put(
            ico,
            X + 0.136 * cos(b),
            H + (r() - 0.5) * 0.43,
            Z + 0.125 * sin(b),
            0.065 + 0.067 * r(),
            0.089 + 0.093 * r(),
            0.112,
            color,
            r() * PI,
          );
        }
      }
    }
    function bench(x, z) {
      if (snow) {
        oval(x, 0.265, z, 0.531, 0.043, 0.154, frost);
        oval(x, 0.491, z - 0.128, 0.547, 0.038, 0.057, frost);
      }
      for (let j = 0; j < 5; j++)
        box(x, 0.237, z + 0.11 - j * 0.056, 1.05, 0.033, 0.047, j % 2 ? walnut : 0xcd8144);
      for (let j = 0; j < 3; j++)
        box(x, 0.328 + j * 0.067, z - 0.134, 1.05, 0.058, 0.029, j === 1 ? walnut : 0xc27337);
      for (const dx of [-0.414, 0.414]) {
        for (const dz of [-0.1, 0.1]) post(x + dx, 0.116, z + dz, 0.021, 0.23, iron);
        post(x + dx, 0.356, z - 0.113, 0.018, 0.27, iron);
        box(x + dx, 0.216, z, 0.054, 0.043, 0.28, iron);
        box(x + dx, 0.309, z, 0.041, 0.032, 0.268, iron);
        post(x + dx, 0.264, z + 0.091, 0.015, 0.095, iron);
      }
    }
    function bike(x, z) {
      for (const X of [x - 0.315, x + 0.315]) {
        put(rim, X, 0.205, z, 1, 1, 1, iron);
        put(rim, X, 0.205, z, 0.92, 0.92, 0.65, 0xc3b799);
        for (let i = 0; i < 8; i++)
          rod(
            X,
            0.205,
            z,
            X + 0.18 * sin((tau * i) / 8),
            0.205 + 0.18 * cos((tau * i) / 8),
            z,
            0.003,
            0xbfb9a8,
          );
      }
      const frame = 0xc84b32;
      for (const [a, b, c, d] of [
        [-0.315, 0.205, -0.067, 0.466],
        [-0.315, 0.205, 0, 0.145],
        [-0.067, 0.466, 0, 0.145],
        [0, 0.145, 0.21, 0.43],
        [-0.067, 0.466, 0.21, 0.43],
        [0.315, 0.205, 0.174, 0.544],
      ])
        rod(x + a, b, z, x + c, d, z, 0.015, frame);
      rod(x + 0.174, 0.54, z - 0.09, x + 0.174, 0.54, z + 0.09, 0.015, iron);
      oval(x - 0.068, 0.493, z, 0.08, 0.026, 0.044, walnut);
      box(x + 0.299, 0.486, z, 0.157, 0.115, 0.154, 0xc6935b);
      for (let i = 0; i < 3; i++) box(x + 0.299, 0.443 + 0.042 * i, z, 0.164, 0.009, 0.16, 0x7e5539);
      oval(x, 0.15, z, 0.052, 0.052, 0.023, iron);
    }
    function snowbank(x) {
      // Taper the road-side edge near the drain. Integer frequencies match at
      // the block boundaries, even when the street wraps during a long swipe.
      const n = 42,
        bank = new T.PlaneGeometry(4.25, 1, n, 8).rotateX(-PI / 2);
      const pos = bank.attributes.position;
      for (let i = 0; i <= n; i++) {
        const f = i / n,
          a = f * tau,
          q = x + 4.25 * (f - 0.5);
        const drift = 0.5 + 0.22 * sin(4 * a) + 0.17 * cos(9 * a) + 0.1 * sin(13 * a);
        const gutter = Math.min(1, Math.abs(f - 0.5) * 11);
        const h = 0.047 + 0.091 * drift;
        const profile = [
          [1.44 - 0.16 * drift, -0.01],
          [1.519 - 0.114 * drift, h * 0.69],
          [1.575 - 0.044 * drift, h],
          [1.653, h * 0.92],
          [1.687, h * 0.44],
          [1.711 + 0.065 * drift * gutter, -0.024],
          [1.723 + 0.118 * drift * gutter, -0.045],
          [1.737 + 0.281 * drift * gutter, -0.069],
          [1.748 + 0.332 * drift * gutter, -0.115],
        ];
        profile.forEach(([z, y], j) => pos.setXYZ(j * (n + 1) + i, q, y, z));
      }
      bank.computeVertexNormals();
      put(bank, 0, 0, 0, 1, 1, 1, frost);
      bank.dispose();
    }
    // Keep pedestrian identity and timing independent from seasonal ornament counts.
    const castSeed = s;
    for (let i = -4; i < 4; i++) {
      const x = 2.125 + i * 4.25;
      parent = new T.Group();
      group.add(parent);
      blocks.push({ x, parent });
      fixed = batch();
      bulbs = batch();
      ({ post, box, oval, rod, put } = fixed);
      blooms = [];
      if (festival) garland(x, i);
      if (i % 2 === 0) lamp(x, 1.286);
      else tree(x, 1.25);
      if (i === 1 || i === -3) {
        bench(x - 0.89, 1.33);
        floor(x - 0.89, 0.009, 1.33, 1.52, 0.55, shadeMat);
      }
      floor(x, 0.008, 1.25, 1.02, 0.79, shadeMat);
      if (autumn) {
        if (i % 2 || i === 0) harvest(x + 0.88, 1.346, i % 2 === 0);
      } else if (snow) {
        if (i % 2 === 0) snowFigure(x + 0.629, 1.32);
        snowbank(x);
      }
      for (let j = 0; j < (snow ? 0 : autumn ? 76 : 13); j++) {
        const X = x + sin(j * 2.4) * (0.48 + r() * 1.03),
          Z = 0.48 + 0.99 * r();
        put(
          ico,
          X,
          0.013,
          Z,
          0.043,
          0.008,
          0.023,
          autumn ? [0xc7320f, 0xef6b13, 0xe5a116, 0xa53d0c][j % 4] : j % 2 === 0 ? 0xcd8645 : 0xddab52,
          0.15 * sin(j),
        );
        if (autumn && j < 38) {
          put(
            ico,
            X,
            -0.098,
            1.81 + r() * 0.717,
            0.042,
            0.009,
            0.026,
            j % 2 ? 0xe89618 : 0xd7520c,
            0.124 * cos(j),
          );
        }
      }
      if ((!autumn && !snow && i === -1) || (!snow && i === 2)) bike(x + 0.91, 1.34);
      for (const dx of i % 2 ? [1.71] : [-1.65]) {
        const X = x + dx;
        post(X, 0.17, 1.55, 0.038, 0.324, iron);
        post(X, 0.294, 1.55, 0.042, 0.029, brass);
        oval(X, 0.336, 1.55, 0.043, 0.04, 0.043, iron);
        if (snow) put(cap, X, 0.356, 1.55, 0.056, 0.039, 0.056, frost);
      }
      box(x, -0.102, 1.827, 0.432, 0.014, 0.169, 0x151d24);
      for (let j = -5; j <= 5; j++) box(x + j * 0.038, -0.09, 1.827, 0.012, 0.012, 0.167, iron);
      fixed.mesh(parent, lit).castShadow = true;
      if (i % 2 === 0 || festival || snow) bulbs.mesh(parent, unlit);
      if (blooms.length) lightHalos();
    }
    parent = group;
    s = castSeed;
    const coats = [0x406878, 0xb84832, 0x426e58, 0xe3ab3e, 0xb27586, 0xcb8a55, 0x395281, 0x765474];
    function walker(i) {
      const body = new T.Group(),
        p = batch(),
        legs = [],
        dir = i % 2 === 0 ? 1 : -1;
      const skin = [0xffc597, 0xad714a, 0xe09d72, 0x95543a][i % 4],
        coat = coats[i],
        hair = i % 3 === 0 ? 0x7e4229 : 0x34251f;
      const fabric = i % 2 ? 0x2d3747 : 0x434251,
        scarf = i % 2 ? 0xf3db9c : 0xe86239;
      const height = 0.92 + 0.13 * r(),
        hat = snow || i % 3 === 1;
      p.oval(0, 0.46, 0, 0.099, 0.164, 0.124, coat);
      p.post(0, 0.391, 0, 0.107, 0.118, coat);
      p.oval(0, 0.334, 0, 0.094, 0.04, 0.106, coat);
      p.post(0, 0.619, 0, 0.053, 0.06, skin);
      p.oval(0, 0.598, 0, 0.089, 0.037, 0.113, scarf);
      p.oval(0.018, 0.711, 0, 0.092, 0.113, 0.095, skin);
      p.oval(-0.019, 0.749, 0, 0.101, 0.097, 0.108, hair);
      p.oval(-0.064, 0.699, 0, 0.046, 0.073, 0.084, hair);
      for (const sign of [-1, 1]) {
        p.oval(0.087, 0.71, sign * 0.055, 0.011, 0.013, 0.009, 0x271b1b);
        p.oval(-0.013, 0.699, sign * 0.09, 0.019, 0.026, 0.014, skin);
      }
      if (snow) {
        p.box(0.077, 0.526, 0.093, 0.037, 0.167, 0.051, scarf, 0.12);
        p.box(0.077, 0.533, -0.093, 0.037, 0.166, 0.052, scarf, 0.12);
        p.oval(0, 0.602, 0, 0.101, 0.042, 0.122, scarf);
      }
      if (hat) {
        p.oval(0, 0.806, 0, 0.116, 0.068, 0.109, scarf);
        p.post(0.014, 0.795, 0, 0.128, 0.021, scarf);
        p.oval(0, 0.866, 0, 0.029, 0.029, 0.029, scarf);
      }
      if (!hat && i % 2) p.oval(-0.113, 0.726, 0, 0.053, 0.062, 0.061, hair);
      p.rod(-0.018, 0.553, -0.095, -0.063, 0.397, -0.139, 0.043, coat);
      p.oval(-0.065, 0.375, -0.139, 0.035, 0.042, 0.034, skin);
      const reach = rain ? 0.16 : 0.048;
      p.rod(0.002, 0.543, 0.104, 0.031, 0.419, 0.13, 0.042, coat);
      p.rod(0.031, 0.419, 0.13, reach, rain ? 0.516 : 0.361, 0.138, 0.039, coat);
      p.oval(reach, rain ? 0.516 : 0.356, 0.138, 0.035, 0.039, 0.033, skin);
      p.rod(0.045, 0.573, 0.089, -0.059, 0.38, 0.111, 0.012, 0x774624);
      p.box(-0.071, 0.356, 0.139, 0.172, 0.137, 0.051, 0x925632);
      p.box(-0.071, 0.388, 0.15, 0.178, 0.057, 0.055, 0xc1824b);
      p.box(-0.071, 0.364, 0.18, 0.024, 0.031, 0.006, 0xf3be57);
      if (rain) {
        const canvas = [0x9a3239, 0xebad43, 0x36808a, 0x526687][i % 4];
        const lift = dir > 0 ? 0.171 : 0;
        p.rod(0.16, 0.461, 0.138, 0.05, 1.108 + lift, 0.141, 0.008, iron);
        p.put(cap, 0.046, 0.937 + lift, 0.141, 0.357, 0.174, 0.34, canvas);
        for (let j = 0; j < 10; j++) {
          const a = (tau * j) / 10;
          p.rod(
            0.046 + 0.356 * cos(a),
            0.936 + lift,
            0.141 + 0.34 * sin(a),
            0.046 + 0.295 * cos(a),
            1.036 + lift,
            0.141 + 0.28 * sin(a),
            0.004,
            0xe7ceae,
          );
          p.oval(0.046 + 0.356 * cos(a), 0.936 + lift, 0.141 + 0.34 * sin(a), 0.008, 0.012, 0.008, brass);
        }
        p.post(0.047, 1.12 + lift, 0.141, 0.013, 0.046, iron);
      }
      p.mesh(body, lit);
      for (const sign of [-1, 1]) {
        const leg = batch();
        leg.rod(0, 0, 0, -0.009, -0.282, 0, 0.046, fabric);
        leg.oval(0.018, -0.288, 0, 0.069, 0.041, 0.049, 0x352a29);
        leg.box(0.014, -0.312, 0, 0.119, 0.017, 0.083, 0xc39167);
        const part = leg.mesh(body, lit);
        part.position.set(0, 0.333, sign * 0.055);
        legs.push(part);
      }
      const start = -15.1 + i * 4.25 + r() * 0.7;
      body.position.set(start, 0, dir > 0 ? 0.938 : 0.602);
      body.scale.setScalar(height);
      body.rotation.y = dir > 0 ? -0.09 : PI + 0.09;
      floor(start, 0.01, body.position.z, 0.55, 0.315, shadeMat);
      const shadow = group.children[group.children.length - 1];
      group.add(body);
      figures.push({ body, legs, shadow, dir, start, speed: 0.278 + r() * 0.09, phase: r() * tau });
    }
    for (let i = 0; i < 8; i++) walker(i);
    motion.set(group, { figures, blocks, offset: 0, last: 0, lightWash });
    animate(group, 0);
    return group;
  }
  function animate(group, t) {
    // The district recenters at each doorway. Keep all eight blocks moving continuously.
    const state = motion.get(group);
    if (state.lightWash) state.lightWash.opacity = 0.61 + 0.067 * sin(t * 1.94) + 0.024 * cos(t * 3.23);
    const delta = group.position.x - state.last;
    state.offset = (state.offset - 4.25 * Math.round(delta / 4.25)) % 34;
    state.last = group.position.x;
    for (const block of state.blocks) {
      const x = block.x + state.last + state.offset;
      block.parent.position.x = state.offset - 34 * Math.round(x / 34);
    }
    for (const f of state.figures) {
      const { body, legs, shadow, speed, start, phase, dir } = f;
      const step = sin(t * speed * 17.36 + phase);
      body.position.x =
        ((((start + 17 + dir * speed * t + state.offset + state.last) % 34) + 34) % 34) - 17 - state.last;
      shadow.position.x = body.position.x;
      body.position.y = 0.008 - 0.014 * step * step;
      legs[0].rotation.z = step * 0.314;
      legs[1].rotation.z = -step * 0.314;
    }
  }
  return { make, animate };
})();
