(() => {
  "use strict";
  const { actors, extra, skin, lips, eyes } = RehearsalCast;
  const stride = 8;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function smooth(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }

  // Coordinates are fractions of the camera frame, with +y down and +z toward the lens.
  // The face surface has open boundaries at the eyelids and lip seal. The eyes and
  // oral cavity have separate materials and share those boundaries as the jaw moves.
  function create(id) {
    if (!Object.hasOwn(actors, id)) throw new Error("Missing portrait");
    const { xyz, file, tile } = actors[id];
    const point = (n) => xyz[n] / 10000;
    const x = (i) => point(3 * i),
      y = (i) => point(3 * i + 1),
      z = (i) => -point(3 * i + 2);
    const cx = (x(33) + x(263)) / 2,
      cy = (y(33) + y(263)) / 2;
    const jawWidth = x(454) - x(234);
    const lipX = x(13),
      lipY = y(13);
    const span = (x(308) - x(78)) / 2;
    const lipSlope = (y(308) - y(78)) / (2 * span);
    const dental = new Float32Array(468 * 2);
    const nodes = [];
    for (let i = 0; i < 468; i++) nodes.push([x(i), y(i), z(i)]);
    // A nearly collinear lip corner can fold when the head turns. Leave
    // a small strip of upper lip between the outer rim and the lip seam.
    for (const [outer, inner, rim] of [[61, 78, 185], [291, 308, 409]]) {
      const slope = (y(inner) - y(outer)) / (x(inner) - x(outer));
      const line = y(outer) + (x(rim) - x(outer)) * slope;
      nodes[rim][1] = Math.min(y(rim), line - 0.022 * span);
    }
    // Continue the head into the hair and shoulders, anchoring the edges of the set.
    for (let j = 0; j < extra.length; j += 2) {
      const a = extra[j],
        b = extra[j + 1];
      const r = Math.hypot((a - cx) / 0.31, (b - cy + 0.045) / 0.42);
      nodes.push([a, b, -0.14 + 0.105 * Math.sqrt(Math.max(0, 1 - r * r))]);
    }
    const indices = skin.slice();
    const base = nodes.length;
    const duplicates = [];
    function insert(rows, material) {
      const first = base + duplicates.length;
      const n = rows[0].length;
      for (let row = 0; row < 2; row++) {
        rows[row].forEach((source, j) => {
          const u = material === 1 ? (x(source) - lipX) / span : j / (n - 1);
          duplicates.push({ source, material, u, row });
          if (!row && j < n - 1) {
            const a = first + j;
            indices.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
          }
        });
      }
    }
    insert(lips, 1);
    eyes.forEach((rows) => insert(rows, 2));

    const data = new Float32Array(stride * (base + duplicates.length));
    const lids = new Map(),
      seal = new Map();
    for (const [side, [top, bottom]] of eyes.entries()) {
      top.forEach((a, i) => {
        const b = bottom[i];
        // Match the two contours in all three dimensions even when the head turns.
        const join = nodes[a].map((value, axis) => value * 0.17 + nodes[b][axis] * 0.83);
        for (const idx of [a, b]) {
          const [du, dv, dw] = join.map((value, axis) => value - nodes[idx][axis]);
          lids.set(idx, { du, dv, dw, side });
        }
      });
    }
    lips.forEach((row, k) =>
      row.forEach((a, j) => {
        // Each actor's lip seam is slanted and has a different Cupid's bow.
        // Smooth local bumps as the lips part. Both surfaces meet at the commissures.
        const t = j / (row.length - 1);
        const r = Math.abs((x(a) - lipX) / (j < 5 ? lipX - x(78) : x(308) - lipX));
        const aperture = Math.pow(Math.max(0, 1 - r * r), 1.42);
        const restLine = y(78) + ((y(308) - y(78)) * (x(a) - x(78))) / (2 * span);
        const arch = restLine + (lipY - (y(78) + y(308)) / 2) * Math.sin(t * Math.PI);
        seal.set(a, { aperture, flatten: arch - y(a), lower: k === 1 });
      }),
    );
    const upper = new Set([0, 37, 39, 40, 185, 267, 269, 270, 409]);
    const lower = new Set([17, 84, 91, 146, 181, 314, 321, 375, 405]);
    const weights = nodes.map(([a, b], i) => {
      const j = i * stride;
      data[j + 3] = a;
      data[j + 4] = b;
      const r = (a - lipX) / span,
        d = (b - lipY) / span;
      const lip = Math.exp(-0.48 * r * r - 2.8 * d * d);
      const side = a < cx ? -1 : 1;
      const lateral = Math.abs(a - cx);
      const brow = Math.exp(-(((lateral - 0.09) / 0.063) ** 2 + ((b - cy + 0.046) / 0.028) ** 2));
      const cheek = Math.exp(-(((lateral - 0.11) / 0.056) ** 2 + ((b - cy - 0.084) / 0.053) ** 2));
      const crease = Math.exp(-(((lateral - 0.092) / 0.041) ** 2 + ((b - cy + 0.025) / 0.016) ** 2));
      const nostril = Math.exp(-(((Math.abs(r) - 0.54) / 0.32) ** 2 + ((d + 0.91) / 0.48) ** 2));
      const buccal = Math.exp(-(((Math.abs(r) - 1.62) / 0.76) ** 2 + ((d + 0.4) / 0.82) ** 2));
      const radial = Math.hypot((a - cx) / (0.74 * jawWidth), (b - cy + 0.035) / 0.48);
      const head =
        i < 468 ? 1 : smooth((1.37 - radial) / 0.54) * smooth((0.98 - b) / 0.23) * smooth(b / 0.125);
      const mandible =
        smooth((b - lipY + 0.022) / 0.065) *
        smooth((0.91 - b) / 0.15) *
        smooth((0.24 - Math.abs(a - cx)) / 0.135);
      const corner = Math.exp(-((Math.abs(r) - 1) ** 2 / 0.3 + d * d * 3.5));
      return { head, mandible, r, lip, brow, corner, side, cheek, crease, nostril, buccal };
    });
    duplicates.forEach(({ material, u, row }, k) => {
      const j = (base + k) * stride;
      data[j + 5] = material;
      data[j + 6] = u;
      data[j + 7] = row;
    });

    function pose({
      pitch = 0,
      yaw = 0,
      roll = 0,
      nod = 0,
      sway = 0,
      breath = 0,
      blink = 0,
      blinkRight = blink,
      squint = 0,
      lean = 0,
      brow = 0,
      arch = 0,
      gazeX = 0,
      gazeY = 0,
      smile = 0,
      open = 0,
      jaw = open,
      round = 0,
      wide = 0,
      lift = 0,
      lower: pull = 0,
      press = 0,
      rollIn = 0,
      shrug = 0,
      cheek: puff = 0,
      nose = 0,
      corners = 0,
      offset = 0,
    } = {}) {
      const sp = Math.sin(pitch),
        cp = Math.cos(pitch),
        sy = Math.sin(yaw),
        cyaw = Math.cos(yaw);
      const sr = Math.sin(roll),
        cr = Math.cos(roll);
      const jawAngle = 0.15 * jaw,
        sj = Math.sin(jawAngle),
        cj = Math.cos(jawAngle);
      const lidMotion = [blink, blinkRight].map((value) => clamp(value + (1 - value) * squint));
      for (let i = 0; i < base; i++) {
        const [u, v, w] = nodes[i];
        const k = i * stride;
        const { head, mandible, r, lip, brow: front, corner, side, cheek, crease, nostril, buccal } = weights[i];
        let a = u,
          b = v,
          c = w;
        const lid = lids.get(i);
        if (lid) {
          const amount = lidMotion[lid.side];
          a += amount * lid.du;
          b += amount * lid.dv;
          c += amount * lid.dw + 0.0016 * Math.sin(amount * Math.PI);
        } else {
          b -= front * (brow + arch * side) * 0.008;
          b += crease * (side < 0 ? blink : blinkRight) * 0.006;
          // The nasolabial fold lifts with the upper lip. Puffing changes
          // the depth of the cheek even with the teeth held together.
          const fold = 0.56 * nose + 0.44 * lift;
          a += side * (0.002 * nose * nostril + 0.003 * puff * buccal);
          b -= 0.003 * fold * nostril + 0.0036 * buccal * (fold + corners * 0.45);
          c += 0.009 * buccal * puff + 0.002 * nostril * nose;
          b += cheek * (0.003 * jaw - 0.005 * smile - 0.0028 * wide);
          a += cheek * side * (0.002 * smile - 0.004 * round + 0.0025 * wide);
          c += cheek * (0.003 * smile + 0.002 * wide - 0.002 * jaw);
        }
        // Hinge the mandible about the joints in front of the ears. Lip closure
        // and protrusion are independent of this joint, as in rounded vowels.
        if (mandible > 0) {
          const dy = b - cy - 0.064,
            dz = c + 0.135;
          b += ((cj - 1) * dy + sj * dz) * mandible;
          c += (-sj * dy + (cj - 1) * dz) * mandible;
        }
        const cornerDrop = jaw * 0.003 + span * (0.125 * round - 0.045 * wide) * corner;
        const edge = seal.get(i);
        if (edge || upper.has(i) || lower.has(i) || i === 61 || i === 291) {
          const body = Math.max(0, 1 - r * r);
          const vertical = span * (0.54 + 0.16 * round) * open;
          b = v + cornerDrop;
          if (edge) {
            // Rounding narrows the gap toward the sides. Spread vowels
            // expose a little more of the upper teeth at the same jaw angle.
            const aperture = edge.aperture * (1 + wide * 0.32 * (1 - body)) * Math.pow(body, round * 2.7);
            const upperShare = 0.211 + 0.12 * wide + 0.08 * round + 0.092 * lift - 0.047 * pull;
            b += edge.flatten * smooth(open * 3.3) + vertical * aperture * (edge.lower ? 1 - upperShare : -upperShare);
            c += (edge.lower ? -0.002 : 0.001) * open * aperture;
            // The contact shadow in the resting texture belongs to the
            // closed seam. Roll it inside each lip as that surface parts.
            data[k + 4] = v + (edge.lower ? 1 : -1) * 0.038 * span * aperture * smooth(open * 3.6);
          } else if (lower.has(i)) {
            b += ((0.67 + 0.052 * pull) * vertical + 0.0025 * jaw - 0.0016 * press) * Math.pow(body, 1.25);
          } else if (upper.has(i)) {
            b -= ((0.166 + 0.07 * lift) * vertical - 0.002 * rollIn) * Math.pow(body, 1.25);
          }
        }
        if (lip > 0.0001) {
          a += offset * lip * span * 0.041;
          b -= corners * corner * 0.004 + lip * shrug * 0.0022;
          c += lip * (0.003 * press - 0.004 * rollIn);
          a += (a - lipX) * lip * (wide * 0.115 - round * 0.37) + side * corner * smile * 0.003;
          c += (round * 0.013 - wide * 0.002) * lip;
          b -= corner * smile * (0.007 + side * arch * 0.004);
        }
        if (edge) {
          // Coordinates in the skull's frame keep the upper teeth fixed in space
          // behind the lips instead of stretching them across the moving gap.
          dental[i * 2] = (a - lipX) / span;
          dental[i * 2 + 1] = (b - lipY - lipSlope * (a - lipX)) / span;
        }
        // Rigid three-axis head rotation around the neck, blended into the torso.
        const dx = a - cx,
          dy = b - cy - 0.11,
          dz = c + 0.103;
        const ax = dx * cyaw + dz * sy,
          az = dz * cyaw - dx * sy;
        const ay = dy * cp + az * sp;
        const shoulder = smooth((b - 0.53) / 0.25) * smooth((1 - b) / 0.17);
        // Perspective around the optical axis as the listener leans toward the lens.
        const depth = az * cp - dy * sp;
        const scale = 1 / (1 - lean * (0.026 + 0.05 * depth));
        data[k] = a + head * ((ax * cr - ay * sr) * scale - dx + sway);
        data[k + 1] =
          b + head * ((ay * cr + ax * sr) * scale - dy + nod) - breath * (0.002 * head + 0.004 * shoulder);
        data[k + 2] = c + head * (depth - dz + lean * 0.035);
      }
      for (let j = 0; j < duplicates.length; j++) {
        const { source, material, u } = duplicates[j];
        const k = (base + j) * stride,
          src = source * stride;
        data[k] = data[src];
        data[k + 1] = data[src + 1];
        data[k + 2] = data[src + 2];
        if (material === 1) {
          data[k + 3] = dental[source * 2];
          data[k + 4] = dental[source * 2 + 1];
        } else if (material === 2) {
          const lid = lids.get(source);
          const amount = lidMotion[lid.side];
          const weight = Math.sin(u * Math.PI);
          data[k + 3] = data[src + 3] + amount * lid.du - weight * gazeX;
          data[k + 4] = data[src + 4] + amount * lid.dv - weight * gazeY * (1 - amount);
        }
      }
      return data;
    }
    return { file, tile, pose, indices: new Uint16Array(indices), stride, base };
  }
  globalThis.RehearsalRig = { create };
})();
