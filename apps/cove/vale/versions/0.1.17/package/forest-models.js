// All coordinates are authored in the model's bind pose. The shared creature
// rig places the joints, attack anchors and hit reactions on the same clock.
export function forestModels({ Sculpt, part, panel, cluster, tile }) {
  const sides = [-1, 1],
    ink = 0x1b1523,
    bone = 0xf7e4ae,
    gold = 0xeeb552;
  const ball = (m, ...shape) => m.add(cluster, ...shape);
  function span(m, color, a, b, c, d) {
    panel(m, tile.silk, color, a, b, c, d);
    panel(m, tile.silk, color, d, c, b, a);
  }
  function branch(m, color, path, widths) {
    for (let i = 1; i < path.length; i++)
      m.beam(color, widths[i - 1], path[i - 1], path[i], widths[i] / widths[i - 1], 7);
  }
  function stag(root) {
    const body = new Sculpt(),
      head = new Sculpt(),
      tail = new Sculpt();
    const moss = 0x1f6242,
      fir = 0x113c3c,
      pelt = 0x9d6034,
      cream = 0xebcb8d,
      sprout = 0x9ae75d;
    body.painted(tile.wool, cluster, pelt, 0, 1.03, -0.02, 0.73, 0.72, 1.47);
    ball(body, cream, 0, 0.91, 0.01, 0.64, 0.52, 1.29);
    ball(body, pelt, 0, 1.06, -0.48, 0.76, 0.71, 0.72);
    body.beam(fir, 0.72, [0, 1.04, 0.39], [0, 1.64, 0.72], 0.54, 9);
    ball(head, moss, 0, 1.6, 0.79, 0.51, 0.54, 0.59, 0.26);
    head.beam(pelt, 0.4, [0, 1.57, 0.84], [0, 1.4, 1.23], 0.64, 8);
    head.rock(ink, 0, 1.42, 1.23, 0.27, 0.21, 0.21);
    head.jewel(gold, 0, 1.74, 0.99, 0.23, 0.34, 0.08, -0.2);
    head.jewel(sprout, 0, 1.74, 1.032, 0.14, 0.22, 0.07, -0.2);
    tail.jewel(cream, 0, 1.15, -0.87, 0.29, 0.32, 0.58, -0.83);
    for (const s of sides) {
      for (const z of sides) {
        const leg = new Sculpt(),
          hip = [s * 0.227, 0.99, z * 0.45],
          knee = [s * 0.255, 0.54, z * 0.51 - 0.075],
          foot = [s * 0.27, 0.087, z * 0.5 + 0.05];
        branch(leg, pelt, [hip, knee, foot], [0.28, 0.135, 0.08]);
        leg.beam(fir, 0.136, knee, foot, 0.72, 7);
        leg.post(7, 0.79, ink, foot[0], 0.08, foot[2] + 0.035, 0.173, 0.15, 0.211);
        leg.post(8, 1, gold, foot[0], 0.27, foot[2] - 0.051, 0.126, 0.07, 0.13);
        part(root, 'leg' + s + ':' + z, leg, ...hip);
      }
      for (let j = 0; j < 4; j++) {
        body.jewel(
          j % 2 ? moss : fir,
          s * 0.234,
          1.419 - j * 0.123,
          0.614 - j * 0.08,
          0.32,
          0.542,
          0.41,
          0.5,
          0,
          s * 0.4,
        );
        body.rock(
          cream,
          s * (0.31 - 0.024 * j),
          1.17 + 0.06 * Math.sin(j * 2),
          -0.6 + j * 0.123,
          0.106,
          0.085,
          0.1,
        );
      }
      head.jewel(pelt, s * 0.355, 1.72, 0.684, 0.33, 0.19, 0.55, 0.2, -s * 0.83, s * 0.34);
      head.jewel(cream, s * 0.396, 1.77, 0.7, 0.21, 0.119, 0.409, 0.19, -s * 0.83, s * 0.44);
      head.rock(ink, s * 0.174, 1.63, 0.983, 0.181, 0.146, 0.111);
      head.jewel(sprout, s * 0.185, 1.636, 1.034, 0.112, 0.083, 0.08, 0, 0, s * 0.14);
      const crown = [
        [s * 0.118, 1.779, 0.72],
        [s * 0.287, 2.024, 0.585],
        [s * 0.612, 2.167, 0.497],
        [s * 0.853, 2.271, 0.187],
        [s * 0.96, 2.533, 0.07],
      ];
      branch(head, gold, crown, [0.151, 0.133, 0.11, 0.08, 0.008]);
      for (let i = 1; i < 4; i++) {
        const [x, y, z] = crown[i];
        branch(
          head,
          bone,
          [crown[i], [x - s * 0.04, y + 0.172, z + 0.09], [x + s * 0.01, y + 0.278, z + 0.19]],
          [0.076, 0.05, 0.006],
        );
        head.jewel(sprout, x + s * 0.064, y + 0.077, z, 0.126, 0.189, 0.074, 0.01, 0, -s * 0.544);
      }
    }
    const base = part(root, 'torso', body, 0, 1, 0.02);
    part(base, 'muzzle', head, 0, 1.57, 0.65);
    part(base, 'tail', tail, 0, 1.127, -0.717);
  }
  function scarab(root) {
    const body = new Sculpt(),
      head = new Sculpt(),
      black = 0x182235,
      jade = 0x14777c,
      sun = 0xd18625;
    ball(body, black, 0, 0.65, -0.15, 1.315, 0.91, 1.82);
    ball(body, gold, 0, 0.745, 0.31, 1.307, 0.928, 0.964);
    ball(body, jade, 0, 0.773, 0.342, 1.219, 0.935, 0.867);
    ball(head, black, 0, 0.617, 0.775, 0.922, 0.638, 0.734);
    head.jewel(sun, 0, 0.857, 0.914, 0.42, 0.645, 0.316, 0.415);
    head.beam(gold, 0.213, [0, 0.88, 0.961], [0, 1.252, 1.326], 0.5, 8);
    const base = part(root, 'torso', body, 0, 0.72, 0);
    for (const s of sides) {
      const shell = new Sculpt();
      ball(shell, sun, s * 0.32, 0.896, -0.357, 0.684, 0.905, 1.457, 0, -s * 0.138);
      ball(shell, 0x1b4f62, s * 0.315, 0.95, -0.354, 0.624, 0.88, 1.382, 0, -s * 0.138);
      for (let j = 0; j < 3; j++) {
        shell.jewel(
          jade,
          s * 0.315,
          1.326 - 0.048 * j * j,
          -0.118 - j * 0.281,
          0.355,
          0.162,
          0.399,
          0.259 * j,
          0,
          -s * 0.256,
        );
        shell.jewel(
          gold,
          s * 0.312,
          1.376 - 0.048 * j * j,
          -0.118 - j * 0.281,
          0.183,
          0.134,
          0.248,
          0.259 * j,
          0,
          -s * 0.226,
        );
        const leg = new Sculpt(),
          hip = [s * 0.46, 0.576, 0.428 - 0.398 * j],
          knee = [s * (1.03 - 0.11 * (j - 1) ** 2), 0.779, 0.68 - 0.698 * j],
          foot = [s * 1.078, 0.024, 0.91 - 0.9 * j];
        branch(leg, black, [hip, knee, foot], [0.157, 0.197, 0.031]);
        leg.jewel(sun, ...knee, 0.291, 0.315, 0.298);
        leg.beam(jade, 0.224, knee, [s * 1.06, 0.345, 0.796 - 0.811 * j], 0.71, 7);
        part(root, 'foot' + s + ':' + j, leg, ...hip);
      }
      head.jewel(0xffec67, s * 0.279, 0.735, 1.03, 0.18, 0.117, 0.134, 0, 0, s * 0.4);
      branch(
        head,
        bone,
        [
          [s * 0.211, 0.52, 0.87],
          [s * 0.46, 0.503, 1.249],
          [s * 0.22, 0.69, 1.508],
        ],
        [0.216, 0.181, 0.012],
      );
      part(base, 'carapace' + s, shell, 0, 1.29, -0.32);
    }
    part(base, 'muzzle', head, 0, 0.6, 0.48);
  }
  function manta(root) {
    const body = new Sculpt(),
      head = new Sculpt(),
      tail = new Sculpt();
    const sea = 0x25598d,
      night = 0x282054,
      sky = 0x6de3ff,
      shine = 0xbbfffe;
    ball(body, night, 0, 1.148, -0.134, 0.98, 0.611, 1.421);
    ball(body, sky, 0, 1.059, 0.052, 0.931, 0.501, 1.279);
    ball(head, sea, 0, 1.24, 0.264, 1.106, 0.441, 1.022);
    head.jewel(shine, 0, 1.431, 0.362, 0.244, 0.117, 0.646);
    const base = part(root, 'torso', body, 0, 1.19, 0);
    for (const s of sides) {
      head.jewel(shine, s * 0.326, 1.287, 0.653, 0.18, 0.114, 0.14);
      branch(
        head,
        sky,
        [
          [s * 0.338, 1.19, 0.527],
          [s * 0.498, 1.142, 0.835],
          [s * 0.392, 1.383, 1.125],
        ],
        [0.217, 0.112, 0.015],
      );
      const wing = new Sculpt();
      const bands = [
        [0.21, 0.578, -0.707, 1.285],
        [0.712, 0.57, -0.699, 1.371],
        [1.152, 0.279, -0.507, 1.353],
        [1.678, -0.19, -0.286, 1.52],
      ];
      for (let j = 0; j < 3; j++) {
        const [x, f, b, y] = bands[j],
          [u, v, w, h] = bands[j + 1];
        const at = (k) => [s * x, y, f + (b - f) * k],
          other = (k) => [s * u, h, v + (w - v) * k];
        for (const [a, t, color] of [
          [0, 0.21, sky],
          [0.21, 0.57, sea],
          [0.57, 0.65, sky],
          [0.65, 1, night],
        ])
          span(wing, color, at(a), other(a), other(t), at(t));
        wing.beam(sea, 0.127 - 0.026 * j, at(0.04), other(0.04), 0.784, 7);
        wing.jewel(shine, s * (x + 0.071), y + 0.04, f * 0.72 + b * 0.28, 0.103, 0.073, 0.115);
      }
      part(base, 'wing' + s, wing, s * 0.27, 1.21, 0.1);
    }
    branch(
      tail,
      sea,
      [
        [0, 1.13, -0.517],
        [0, 1.249, -1.074],
        [0, 1.536, -1.654],
        [0, 1.688, -1.99],
      ],
      [0.278, 0.131, 0.068, 0.013],
    );
    tail.jewel(shine, 0, 1.616, -1.83, 0.174, 0.195, 0.423, 0.4);
    part(base, 'muzzle', head, 0, 1.164, 0.173);
    part(base, 'tail', tail, 0, 1.152, -0.489);
  }
  function wyvern(root) {
    const body = new Sculpt(),
      head = new Sculpt(),
      tail = new Sculpt();
    const bark = 0x482036,
      rust = 0x9b2e1d,
      ember = 0xfb531d,
      flame = 0xffc43c;
    ball(body, rust, 0, 1.398, -0.116, 0.91, 0.97, 1.719, 0.197);
    ball(body, gold, 0, 1.31, 0.189, 0.77, 0.946, 1.331, 0.237);
    body.beam(rust, 0.669, [0, 1.415, 0.357], [0, 1.993, 0.764], 0.719, 9);
    for (let i = 0; i < 5; i++) {
      body.jewel(i % 2 ? bark : ember, 0, 1.89 - 0.038 * i, 0.193 - 0.22 * i, 0.318, 0.53, 0.493, -0.492);
      body.rock(gold, 0, 1.36 + 0.119 * i, 0.724 + 0.04 * i, 0.525 - 0.036 * i, 0.264, 0.349);
    }
    const base = part(root, 'torso', body, 0, 1.46, 0);
    ball(head, rust, 0, 1.995, 0.859, 0.817, 0.737, 0.876);
    head.beam(rust, 0.568, [0, 1.983, 1.047], [0, 1.738, 1.67], 0.579, 8);
    head.jewel(bark, 0, 1.821, 1.688, 0.362, 0.205, 0.208, 0.31);
    for (let j = 0; j < 3; j++)
      head.jewel(
        j === 0 ? flame : ember,
        0,
        2.33 - j * 0.108,
        0.601 + j * 0.195,
        0.214,
        0.337,
        0.28,
        -0.451,
      );
    head.beam(ember, 0.417, [0, 1.782, 1.026], [0, 1.643, 1.579], 0.75, 7);
    for (const s of sides) {
      head.jewel(flame, s * 0.291, 2.076, 1.155, 0.247, 0.174, 0.216, 0, 0, s * 0.4);
      head.jewel(ink, s * 0.319, 2.072, 1.207, 0.077, 0.105, 0.074, 0, 0, s * 0.37);
      head.jewel(bark, s * 0.073, 1.913, 1.553, 0.066, 0.069, 0.129, 0.25);
      head.jewel(bark, s * 0.28, 2.181, 1.08, 0.282, 0.12, 0.41, 0.311, 0, s * 0.47);
      branch(
        head,
        bone,
        [
          [s * 0.218, 2.12, 0.753],
          [s * 0.434, 2.387, 0.447],
          [s * 0.397, 2.562, 0.077],
        ],
        [0.177, 0.103, 0.009],
      );
      for (let i = 0; i < 3; i++)
        head.jewel(bone, s * (0.181 + 0.019 * i), 1.63 + 0.047 * i, 1.537 - 0.13 * i, 0.077, 0.221, 0.121);
      const wy = new Sculpt(),
        a = [s * 0.401, 1.619, 0.357],
        b = [s * 1.038, 2.326, 0.496],
        c = [s * 2.087, 1.848, -0.324];
      const spars = [
        c,
        [s * 1.681, 1.509, -0.819],
        [s * 1.176, 1.416, -0.849],
        [s * 0.711, 1.45, -0.861],
        [s * 0.311, 1.438, -0.667],
      ];
      for (let j = 0; j < 4; j++) {
        const p = spars[j],
          q = spars[j + 1];
        const at = (end, k) => b.map((n, i) => n * (1 - k) + end[i] * k);
        span(wy, j % 2 ? rust : ember, b, at(p, 0.68), at(q, 0.68), b);
        span(wy, rust, at(p, 0.68), at(p, 0.88), at(q, 0.88), at(q, 0.68));
        span(wy, bark, at(p, 0.88), p, q, at(q, 0.88));
        wy.beam(bark, 0.076, b, p, 0.24, 6);
      }
      span(wy, rust, a, b, spars[4], a);
      branch(wy, bark, [a, b, c], [0.187, 0.141, 0.018]);
      wy.beam(bone, 0.127, b, [s * 1.137, 2.617, 0.512], 0.047, 7);
      part(base, 'wing' + s, wy, ...a);
      const leg = new Sculpt(),
        hip = [s * 0.294, 1.216, -0.461],
        heel = [s * 0.428, 0.714, -0.703];
      leg.beam(rust, 0.334, hip, heel, 0.575, 7);
      leg.rock(bark, ...heel, 0.301, 0.221, 0.318);
      for (let j = -1; j <= 1; j++)
        leg.beam(bone, 0.115, heel, [s * 0.43 + 0.135 * j, 0.565, -0.342], 0.043, 7);
      part(base, 'leg' + s + ':-1', leg, ...hip);
    }
    const spikes = [
      [0, 1.226, -0.611],
      [0, 1.268, -1.181],
      [0, 1.56, -1.843],
      [0, 2.039, -2.106],
    ];
    branch(tail, rust, spikes, [0.417, 0.267, 0.136, 0.025]);
    for (let i = 1; i < 4; i++) tail.jewel(i % 2 ? ember : bark, ...spikes[i], 0.235, 0.458, 0.317, -0.442);
    part(base, 'muzzle', head, 0, 1.916, 0.613);
    part(base, 'tail', tail, 0, 1.296, -0.644);
  }
  return { stag, scarab, manta, wyvern };
}
