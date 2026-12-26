// Upright swimmers. Each animal owns two indexed meshes. The deformation clocks
// are private per animal, and GPU programs are shared across instances.
window.Drifters = (() => {
  "use strict";
  const T = window.THREE,
    { PI, cos, sin, pow, max, min, abs, sqrt } = Math,
    tau = PI * 2;
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const radial = (a, r, y = 0) => V(r * cos(a), y, r * sin(a));
  const C = (x, y, t = 0) => new T.Color(x).lerp(new T.Color(y ?? x), t);
  const clamp = (x) => max(0, min(x, 1));
  function surface() {
    const positions = [],
      colors = [],
      indices = [],
      seams = [];
    function grid(n, m, point, wrap = true) {
      for (let j = 0; j <= m; j++) {
        const start = positions.length / 3;
        for (let i = 0; i <= n; i++) {
          const k = start + i;
          const [p, c, alpha = 1] = point(i / n, j / m, i, j);
          const rgb = c.isColor ? c : new T.Color(c);
          positions.push(p.x, p.y, p.z);
          colors.push(rgb.r, rgb.g, rgb.b, alpha);
          if (i && j) indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
        }
        if (wrap) seams.push(start, start + n);
      }
    }
    function oval(center, scale, color, n = 12, m = 8) {
      grid(n, m, (u, t) => {
        const b = (t - 0.5) * PI;
        return [
          radial(-u * tau, cos(b), sin(b))
            .multiply(scale)
            .add(center),
          color,
        ];
      });
    }
    function cord(fn, radius, tint, n = 5, m = 9, opacity = 1) {
      let p,
        x = V(1),
        z,
        r,
        c,
        alpha;
      grid(n, m, (u, t, i) => {
        if (!i) {
          p = fn(t);
          const dir = fn(min(t + 0.001, 1))
            .sub(fn(max(t - 0.001, 0)))
            .normalize();
          if (abs(dir.dot(x)) > 0.97) x = abs(dir.y) < 0.92 ? V(0, 1) : V(0, 0, 1);
          z = dir.clone().cross(x).normalize();
          x = z.clone().cross(dir).normalize();
          r = typeof radius === "number" ? radius : radius(t);
          c = typeof tint === "function" ? tint(t) : tint;
          alpha = typeof opacity === "number" ? opacity : opacity(t);
        }
        return [
          p
            .clone()
            .addScaledVector(x, r * cos(u * tau))
            .addScaledVector(z, r * sin(u * tau)),
          c,
          alpha,
        ];
      });
    }
    function finish() {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
      g.setIndex(indices);
      g.computeVertexNormals();
      const normal = g.attributes.normal;
      for (let i = 0; i < seams.length; i += 2) {
        const a = seams[i],
          b = seams[i + 1];
        const n = V().fromBufferAttribute(normal, a).add(V().fromBufferAttribute(normal, b)).normalize();
        for (const j of [a, b]) normal.setXYZ(j, n.x, n.y, n.z);
      }
      return g;
    }
    return { grid, oval, cord, finish };
  }
  function horse(body, fins, rnd) {
    const ochre = 0xcf680e,
      honey = 0xffba29,
      cream = 0xffefac,
      dark = 0x8b3812;
    const gold = C(0xf2851f, 0xffcc39, rnd());
    // Side-view spine and beam. The trunk has deep rings, while the gripping
    // tail tapers down into a tight spiral with a squarer cross-section.
    const stations = [
      [-0.021, 0.35, 0.049, 0.046],
      [-0.092, 0.325, 0.066, 0.056],
      [-0.122, 0.256, 0.064, 0.056],
      [-0.105, 0.184, 0.061, 0.058],
      [-0.06, 0.109, 0.079, 0.068],
      [-0.027, 0.046, 0.096, 0.076],
      [-0.021, -0.024, 0.105, 0.081],
      [-0.047, -0.099, 0.079, 0.064],
      [-0.093, -0.161, 0.048, 0.043],
      [-0.117, -0.238, 0.036, 0.035],
      [-0.121, -0.316, 0.031, 0.03],
      [-0.088, -0.399, 0.027, 0.027],
      [-0.011, -0.447, 0.024, 0.024],
      [0.079, -0.438, 0.021, 0.021],
      [0.14, -0.378, 0.019, 0.018],
      [0.145, -0.308, 0.017, 0.016],
      [0.104, -0.264, 0.015, 0.014],
      [0.047, -0.265, 0.013, 0.012],
      [0.014, -0.305, 0.011, 0.01],
      [0.03, -0.349, 0.009, 0.009],
      [0.066, -0.361, 0.007, 0.007],
      [0.085, -0.338, 0.004, 0.004],
      [0.078, -0.321, 0.0008, 0.0008],
    ];
    const curve = new T.CatmullRomCurve3(stations.map(([x, y]) => V(x, y)));
    function frame(t) {
      const q = t * (stations.length - 1),
        i = min(stations.length - 2, Math.floor(q)),
        f = q - i;
      const R = (k) => stations[i][k] * (1 - f) + stations[i + 1][k] * f;
      const tangent = curve.getTangent(t);
      return [curve.getPoint(t), V(-tangent.y, tangent.x, 0), R(2), R(3)];
    }
    const stationAt = (ring) => (ring < 12 ? (ring * 8.1) / 12 / 22 : (8.1 + ((ring - 12) * 13.9) / 27) / 22);
    let axes;
    body.grid(28, 156, (u, t, i) => {
      const q = 39 * t;
      if (i === 0) axes = frame(stationAt(q));
      const [p, x, a, b] = axes;
      const angle = tau * u,
        front = cos(angle),
        side = sin(angle);
      const ridge = 0.5 + 0.5 * cos(q * tau),
        spine = 0.5 + 0.5 * cos(angle * (q < 12 ? 6 : 4));
      const k = 0.94 + (0.078 * ridge + 0.058 * spine + 0.093 * ridge * spine) * (1 - 0.55 * max(0, front));
      const point = p.clone().addScaledVector(x, a * front * k * (q < 12 && front > 0 ? 1.12 : 1));
      point.z = b * side * k;
      const marbling = sin(12 * angle + q * 0.9) * cos(2 * q + angle * 3);
      const color = C(ochre, gold, 0.53 + 0.31 * front + 0.14 * spine);
      color.lerp(C(cream), 0.43 * pow(max(0, front), 3) + 0.28 * ridge * spine);
      color.multiplyScalar(
        0.69 + 0.26 * ridge + 0.16 * marbling + 0.18 * spine + 0.11 * sin(q * 2.5 + angle),
      );
      return [point, color];
    });
    for (let i = 1; i < 17; i++) {
      const [p, x, a, b] = frame(stationAt(i));
      const length = a * (i < 9 ? 0.43 : 0.27) * (0.68 + rnd() * 0.62);
      const root = p.clone().addScaledVector(x, -0.91 * a);
      const tangent = V(x.y, -x.x, 0);
      body.cord(
        (t) =>
          root
            .clone()
            .addScaledVector(x, -length * t)
            .addScaledVector(tangent, -t * t * length * 0.74),
        (t) => a * 0.207 * pow(1 - t, 1.28),
        (t) => C(gold, cream, t),
        5,
        3,
      );
      if (i > 13) continue;
      for (const sign of [-1, 1]) {
        const at = p
          .clone()
          .addScaledVector(x, -0.38 * a)
          .add(V(0, 0, b * sign));
        const sz = 0.0084 * (0.57 + rnd() * 0.71);
        body.oval(at, V(sz, sz * 0.92, sz * 0.54), dark, 6, 3);
        body.oval(at.clone().add(V(0, 0, 0.0034 * sign)), V(sz * 0.61, sz * 0.6, sz * 0.52), cream, 6, 3);
        const off = p
          .clone()
          .addScaledVector(x, 0.48 * a)
          .add(V(0, 0, b * 0.923 * sign));
        body.oval(off, V(0.0047, 0.0055, 0.0049), cream, 5, 3);
      }
    }
    // Brow, cheeks and a hollow trumpet ending in a rolled lip.
    const profile = [
      [-0.106, 0.344, 0.009, 0.015, dark],
      [-0.094, 0.348, 0.058, 0.046, ochre],
      [-0.067, 0.353, 0.074, 0.065, gold],
      [-0.021, 0.346, 0.086, 0.077, honey],
      [0.018, 0.331, 0.081, 0.075, gold],
      [0.05, 0.313, 0.063, 0.059, honey],
      [0.077, 0.295, 0.039, 0.042, gold],
      [0.101, 0.284, 0.026, 0.026, gold],
      [0.159, 0.259, 0.02, 0.02, honey],
      [0.192, 0.247, 0.024, 0.024, gold],
      [0.208, 0.241, 0.03, 0.03, ochre],
      [0.219, 0.238, 0.03, 0.028, cream],
      [0.222, 0.237, 0.02, 0.019, ochre],
      [0.214, 0.24, 0.014, 0.014, 0x41150b],
      [0.206, 0.242, 0.001, 0.001, 0x251013],
    ];
    body.grid(32, profile.length - 1, (u, t, i, j) => {
      const [x, y, a, b, c] = profile[j],
        angle = u * tau;
      const f = cos(angle),
        k = 1 + 0.053 * cos(7 * angle + j * 0.22);
      const p = V(x + (j > 5 ? 0.39 : 0.1) * f * a, y + a * f * k, b * sin(angle) * k);
      return [p, C(c, cream, 0.47 * max(0, -f)).multiplyScalar(0.93 + 0.14 * cos(7 * angle + j * 0.22))];
    });
    for (const side of [-1, 1]) {
      const eye = V(0.029, 0.344, 0.063 * side);
      const bead = (z, x, y, r, d, c) => body.oval(eye.clone().add(V(x, y, z * side)), V(r, r, d), c, 14, 8);
      bead(0, 0, 0, 0.036, 0.019, 0xaf570a);
      bead(0.007, 0, 0, 0.032, 0.018, 0xffe491);
      bead(0.014, 0.002, 0, 0.026, 0.015, 0x534026);
      bead(0.018, 0.003, 0.001, 0.022, 0.015, 0xb0ad58);
      bead(0.026, 0.006, 0.002, 0.016, 0.011, 0x091922);
      bead(0.036, 0.01, 0.009, 0.0046, 0.003, 0xfffee1);
      for (let j = 0; j < 10; j++) {
        const p = V(
          -0.065 + 0.009 * j,
          0.339 - 0.034 * sin(j * 0.28),
          (0.069 + 0.007 * sin(j * 0.35)) * side,
        );
        body.oval(p, V(0.004, 0.0031, 0.0036), cream, 6, 4);
      }
      body.cord(
        (t) => V(0.011 + 0.055 * t, 0.366 + 0.025 * sin(t * PI) - 0.016 * t, side * (0.072 - 0.015 * t)),
        (t) => 0.007 * sin(PI * t),
        cream,
        7,
        9,
      );
    }
    body.grid(36, 9, (u, t) => {
      const a = tau * u,
        k = 0.5 + 0.5 * cos(5 * a),
        d = 0.045 * (1 - 0.32 * sin(t * PI) + 0.18 * k - 0.23 * t);
      const crest = 0.052 + 0.016 * cos(a + 0.9) + (0.024 + 0.013 * sin(2 * a)) * k;
      return [
        radial(-a, d, 0.391 + crest * t).add(V(-0.027 - 0.054 * t)),
        C(ochre, cream, 0.24 + 0.38 * k + 0.37 * t),
      ];
    });
    body.oval(V(-0.064, 0.431), V(0.034, 0.014, 0.029), ochre, 12, 7);
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5;
      const p = radial(-a, 0.029, 0.419).add(V(-0.064));
      const len = 0.041 + 0.031 * rnd();
      body.cord(
        (t) => p.clone().add(V(-t * len * 0.75, t * len, 0.016 * sin(a) * t)),
        (t) => 0.013 * (1 - t),
        (t) => C(ochre, cream, t),
        6,
        4,
      );
    }
    // Membranes and their rays use separate phase-delayed flexing.
    function fan(origin, span, height, width, sign, n) {
      function place(u, t) {
        const arc = sin(PI * u),
          d = width * t * (0.4 + 0.59 * arc + 0.068 * cos(n * tau * u));
        return origin
          .clone()
          .add(
            V(
              -d - span * u,
              height * (0.5 - u) * (1 + 0.63 * t),
              sign * (0.75 * d + 0.011 * sin(u * PI)) + 0.011 * t * sin(u * 6 * PI),
            ),
          );
      }
      fins.grid(
        n * 4,
        6,
        (u, t) => [place(u, t), C(0xffc640, 0xfffacc, t), 0.34 + 0.24 * cos(n * tau * u)],
        false,
      );
      for (let j = 0; j <= n; j++)
        fins.cord(
          (t) => place(j / n, t),
          (t) => 0.0019 * (1 - 0.86 * t),
          cream,
          4,
          5,
          0.74,
        );
    }
    fan(V(-0.1, 0.003), 0.017, 0.125, 0.106, 0, 15);
    for (let s of [-1, 1]) fan(V(-0.049, 0.295, s * 0.058), 0.01, 0.048, 0.061, s, 8);
  }
  function moon(inner, bell, rnd) {
    const ice = 0xd1fcff,
      blue = 0x649cfc,
      rose = 0xffabdd,
      pearl = 0xffefd9;
    const tone = C(0x88dcff, 0xb294ff, rnd());
    // Eight shallow sensory notches interrupt the rim. Radial canals branch
    // between them and meet the ring canal near the margin of the bell.
    function dome(a, t) {
      const b = t * 1.719,
        skirt = t ** 7;
      const radius = 0.318 * sin(b) * (1 + 0.009 * cos(a * 8) * t + 0.015 * skirt * cos(32 * a));
      const y = 0.202 + 0.241 * cos(b) + skirt * (0.011 * cos(8 * a) + 0.007 * sin(32 * a));
      return radial(a, radius, y);
    }
    bell.grid(112, 20, (u, t) => {
      const a = u * tau,
        p = dome(a, t);
      const sheen = 0.5 + 0.5 * cos(16 * a + 0.45 * sin(a * 8));
      const edge = pow(t, 13);
      const color = C(tone, ice, 0.53 * sheen + 0.22 * edge);
      return [p, color, 0.145 + 0.055 * sheen + 0.22 * edge + 0.11 * (1 - t)];
    });
    for (let j = 0; j < 16; j++) {
      const a = (j * tau) / 16;
      const path = (t, side) =>
        dome(a + 0.027 * sin(12 * t + 2 * j) + side * 0.161 * pow(max(0, (t - 0.42) / 0.58), 0.81), t);
      bell.cord(
        (t) => path(0.163 + 0.806 * t, 0),
        (t) => 0.0031 - 0.0014 * t,
        ice,
        3,
        16,
        0.39,
      );
      if (j % 2 === 0)
        for (let side of [-1, 1]) bell.cord((t) => path(0.42 + t * 0.551, side), 0.0016, ice, 3, 10, 0.3);
      for (let i = 0; i < 4; i++) {
        const p = dome(a + 0.113 * i, 0.748 + 0.19 * rnd());
        const sz = 0.0028 + 0.002 * rnd();
        bell.oval(p, V(sz, sz, sz), i % 2 ? tone : ice, 5, 3);
      }
    }
    bell.cord((t) => dome(t * tau, 0.96), 0.0047, 0xf4cdff, 6, 128, 0.79);
    bell.cord((t) => dome(t * tau, 1), 0.0033, ice, 5, 128, 0.81);
    for (let i = 0; i < 72; i++) {
      const a = (i * tau) / 72,
        p = dome(a, 1);
      const len = 0.042 + 0.081 * rnd() + 0.041 * cos(a * 8) ** 2;
      inner.cord(
        (t) => p.clone().add(radial(a, 0.017 * sin(t * 4) + 0.012 * t * cos(i * 2 + t * 6), -len * t)),
        (t) => 0.0029 * (1 - 0.79 * t),
        (t) => C(ice, tone, t),
        3,
        6,
        (t) => 0.68 - 0.45 * t,
      );
    }
    for (let j = 0; j < 4; j++) {
      const a = j * PI * 0.5 + 0.42;
      const loop = (t) => {
        const b = t * PI * 1.69 - PI * 0.845;
        const d = 0.086 + 0.057 * cos(b);
        return radial(a, d, 0.379 - 0.035 * cos(b)).add(radial(a + PI * 0.5, 0.041 * sin(b)));
      };
      inner.cord(
        loop,
        (t) => 0.012 + 0.004 * sin(PI * t),
        (t) => C(rose, pearl, 0.42 + 0.36 * cos(t * 32 * PI)),
        7,
        28,
        0.78,
      );
      inner.cord((t) => loop(t).add(V(0, 0.011)), 0.0035, pearl, 4, 24, 0.79);
      // Four rippled oral arms move as sheets with scalloped outer edges.
      const len = 0.555 + 0.172 * rnd();
      function arm(u, t) {
        const edge = 2 * u - 1;
        const w = 0.05 * (0.47 + 0.53 * sin(pow(t, 0.72) * PI)) * sqrt(1 - t);
        const radius = 0.062 + 0.04 * t + 0.042 * sin(t * 7 + a);
        const p = radial(a, radius, 0.271 - len * t);
        const spin = a + 0.78 + t * 9 + cos(t * 13 + j) * 0.5;
        p.add(radial(spin, w * edge * (1 + 0.21 * sin(42 * t)), 0.009 * edge * sin(38 * t + a)));
        p.add(radial(spin + 1.57, w * edge ** 2 * 0.57 * sin(t * 39 + a), 0));
        return p;
      }
      inner.grid(
        4,
        50,
        (u, t) => {
          const f = abs(2 * u - 1);
          return [
            arm(u, t),
            C(tone, j % 2 ? ice : 0xffd0ee, 0.34 + 0.51 * f),
            0.4 + 0.26 * f + 0.14 * cos(t * 61 + u * 2),
          ];
        },
        false,
      );
      for (let u of [0, 1])
        inner.cord(
          (t) => arm(u, t),
          (t) => 0.0046 * (1 - 0.89 * t),
          ice,
          3,
          50,
          0.57,
        );
      inner.cord(
        (t) => arm(0.5, t),
        (t) => 0.012 * (1 - 0.91 * t),
        rose,
        5,
        34,
        0.48,
      );
    }
    for (let j = 0; j < 10; j++) {
      const a = (j * tau) / 10,
        len = 0.471 + 0.239 * rnd();
      inner.cord(
        (t) =>
          radial(a + 0.133 * sin(j + t * 9), 0.228 + 0.047 * sin(t * 7 + a) - 0.083 * t, 0.214 - len * t),
        (t) => 0.0028 * (1 - 0.74 * t),
        j % 3 ? tone : ice,
        3,
        22,
        (t) => 0.67 - 0.39 * t,
      );
    }
    inner.grid(40, 9, (u, t) => [
      radial(tau * u, 0.027 + 0.093 * sin(t * PI * 0.89), 0.141 + 0.24 * t),
      C(rose, blue, 0.45 + 0.37 * cos(tau * u * 8)),
      0.25 + 0.11 * cos(tau * u * 8),
    ]);
  }
  const pulse = `
    float phase=drift.x*2.38;
    float depth=max(0.,.21-position.y);
    float below=smoothstep(0.,.23,depth);
    float wave=sin(phase-depth*7.6);
    float bell=smoothstep(.1,.44,position.y);
    float contract=.5+.5*wave;
    transformed.xz*=1.04-(.153+.032*clamp(drift.y,0.,2.))*contract*(1.-.77*bell);
    transformed.y+=.026*wave*(.81-bell)-.009*bell*wave;
    transformed.x+=below*depth*(.123*sin(phase*.54-depth*6.)+.057*cos(phase-depth*11.+position.z*15.));
    transformed.z+=below*depth*.102*cos(phase*.7-depth*8.4+position.x*9.);
  `;
  const sway = `
    float tail=1.-smoothstep(-.43,-.12,position.y);
    float wave=drift.x*2.09+position.y*7.;
    transformed.x+=tail*.024*sin(wave);
    transformed.z+=tail*.033*cos(wave+position.x*8.);
    transformed.y+=tail*.014*cos(wave+position.x*4.);
  `;
  const flick = `
    float gill=smoothstep(.19,.25,position.y);
    float part=mix(1.-smoothstep(-.198,-.116,position.x),1.-smoothstep(-.114,-.05,position.x),gill);
    transformed.z+=part*(.021+.009*clamp(drift.y,0.,2.))*sin(drift.x*28.+position.y*77.+position.z*21.);
    transformed.x+=part*.008*cos(drift.x*28.+position.y*77.);
  `;
  function make(kind, seed = 0) {
    if (kind !== "seahorse" && kind !== "jelly") throw new Error("Unknown drifter: " + kind);
    let salt = 31;
    for (const c of String(seed)) salt = (Math.imul(salt, 31) + c.charCodeAt(0)) | 0;
    const rnd = () => ((salt = Math.imul(1664525, salt) + 1013904223) >>> 0) / 4294967296;
    const group = new T.Group(),
      first = surface(),
      second = surface(),
      jelly = kind === "jelly";
    const clock = { value: new T.Vector2() };
    // Use the seahorse's eye line or a drift point under the jelly's bell.
    group.userData.eye = kind === "seahorse" ? new T.Vector3(0.029, 0.344, 0) : new T.Vector3(0, 0.19, 0);
    group.userData.drifter = { clock, phase: rnd() * tau, rate: 0.91 + 0.18 * rnd() };
    if (jelly) moon(first, second, rnd);
    else horse(first, second, rnd);
    function add(data, outer) {
      const thin = jelly || outer;
      const mat = thin
        ? new T.MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
          })
        : new T.MeshPhongMaterial({
            vertexColors: true,
            shininess: 36,
            specular: 0x574836,
            side: T.DoubleSide,
          });
      if (thin) mat.forceSinglePass = true;
      mat.customProgramCacheKey = () => kind + "-drift-" + outer + ":" + mat.onBeforeCompile.toString();
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.drift = clock;
        const vars = "uniform vec2 drift; varying vec3 localPoint; varying float glancing;\n";
        sh.vertexShader =
          vars +
          sh.vertexShader.replace(
            "#include <begin_vertex>",
            `
          #include <begin_vertex>
          localPoint=position;
          glancing=1.-abs(dot(normalize(normalMatrix*normal),normalize(-(modelViewMatrix*vec4(position,1.)).xyz)));
          ${jelly ? pulse : outer ? flick : sway}
        `,
          );
        const tint = jelly
          ? `
          float halo=smoothstep(.31,.997,glancing);
          float shimmer=.92+.08*sin(2.38*drift.x+localPoint.y*10.);
          outgoingLight=shimmer*(diffuseColor.rgb*(1.03+halo*.37)+vec3(.072,.136,.189)*halo);
          diffuseColor.a=min(.94,diffuseColor.a*(.91+.44*halo)+halo*.073);
        `
          : outer
            ? `
          outgoingLight*=.84+.14*glancing;
        `
            : `
          vec3 cell=localPoint*141.;
          float fleck=sin(cell.x*1.11+cell.z+.71*sin(cell.y*2.1))*sin(cell.y*2.22+cell.x+.52*cos(cell.z*3.));
          float spot=smoothstep(.61,.98,fleck);
          float grain=sin(3.7*cell.x+cos(4.*cell.z))*cos(2.8*cell.y+cell.x);
          float freckle=smoothstep(.72,.93,sin(.91*cell.y+sin(1.6*cell.x))*cos(1.03*cell.x+.87*cell.z));
          float skin=smoothstep(.018,.25,vColor.r-vColor.b);
          outgoingLight*=1.+skin*(.19*fleck+.088*grain-.32*spot-.29*freckle);
          outgoingLight+=skin*(vec3(.064,.039,.009)*glancing+vec3(.25,.17,.086)*smoothstep(.74,.98,-fleck));
        `;
        sh.fragmentShader =
          vars +
          sh.fragmentShader.replace("#include <opaque_fragment>", tint + "\n#include <opaque_fragment>");
      };
      const mesh = new T.Mesh(data.finish(), mat);
      mesh.renderOrder = thin ? (outer ? 3 : 2) : 0;
      group.add(mesh);
    }
    add(first, false);
    add(second, true);
    return group;
  }
  function animate(group, time, speed = 1) {
    const { clock, phase, rate } = group.userData.drifter;
    clock.value.set(phase + time * rate, speed);
  }
  return { make, animate };
})();
