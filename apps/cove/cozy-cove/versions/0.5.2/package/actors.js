import * as T from './three.js';

const pi = Math.PI,
  { sin, cos, abs } = Math;
const ink = 0x361e29,
  cream = 0xfff6df;

// Bake all the painted pieces on each moving joint into a single mesh.
function puppet() {
  const root = new T.Group(),
    parts = new Map();
  function joint(parent, x = 0, y = 0, z = 0) {
    const group = new T.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }
  function paint(parent, color, shape, x = 0, y = 0, z = 0) {
    if (!parts.has(parent)) parts.set(parent, { pos: [], nor: [], rgb: [], ids: [] });
    const { pos, nor, rgb, ids } = parts.get(parent),
      start = pos.length / 3;
    const palette = (Array.isArray(color) ? color : [color]).map((hex) => new T.Color(hex));
    shape.translate(x, y, z);
    pos.push(...shape.attributes.position.array);
    nor.push(...shape.attributes.normal.array);
    const n = shape.attributes.position.count;
    for (let i = 0; i < n; i++) {
      const c = palette[Math.floor((i * palette.length) / n)];
      rgb.push(c.r, c.g, c.b);
    }
    for (const i of shape.index.array) ids.push(start + i);
  }
  function egg(parent, color, x, y, z, w, h = w, d = w, tilt = 0, turn = 0) {
    const segments = w > 0.19 ? 16 : 10;
    const g = new T.SphereGeometry(1, segments, segments / 2 + 1);
    paint(parent, color, g.scale(w, h, d).rotateZ(tilt).rotateY(turn), x, y, z);
  }
  function bar(parent, color, from, to, r0, r1 = r0) {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to);
    const axis = b.clone().sub(a),
      mid = a.lerp(b, 0.5);
    const g = new T.CylinderGeometry(r1, r0, axis.length(), 10);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()));
    paint(parent, color, g, mid.x, mid.y, mid.z);
  }
  function bake() {
    const material = new T.MeshLambertMaterial({ vertexColors: true });
    for (const [parent, { pos, nor, rgb, ids }] of parts) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      g.setIndex(ids);
      const mesh = new T.Mesh(g, material);
      mesh.castShadow = true;
      parent.add(mesh);
    }
    parts.clear();
  }
  return { root, joint, paint, egg, bar, bake };
}

export function farmer() {
  const { root, joint, paint, egg, bar, bake } = puppet();
  const body = joint(root),
    head = joint(body, 0, 0.922, -0.022);
  const eyes = joint(head),
    limbs = [];
  const skin = 0xffbc88,
    hair = 0x653324,
    denim = 0x2081ba,
    gold = 0xffbf34;
  egg(body, cream, 0, 0.5, 0, 0.181, 0.186, 0.145);
  egg(body, denim, 0, 0.344, 0, 0.201, 0.154, 0.165);
  egg(body, 0x349bd3, 0, 0.437, 0.02, 0.169, 0.134, 0.144);
  egg(body, 0x146698, 0, 0.411, 0.157, 0.082, 0.052, 0.016);
  egg(head, hair, 0, 0.014, -0.065, 0.379, 0.342, 0.338);
  egg(head, skin, 0, -0.014, 0.022, 0.343, 0.312, 0.313);
  for (const s of [-1, 1]) {
    const leg = joint(body, s * 0.102, 0.28),
      arm = joint(body, s * 0.174, 0.54);
    limbs.push({ s, arm, leg });
    egg(leg, denim, 0, -0.064, 0, 0.089, 0.122, 0.094);
    egg(leg, 0x552f29, 0, -0.238, 0.04, 0.092, 0.043, 0.133);
    egg(leg, 0x9b4d2c, 0, -0.2, 0.041, 0.093, 0.078, 0.13);
    bar(leg, 0xb86637, [0, -0.191, 0], [0, -0.129, 0], 0.085, 0.095);
    egg(arm, cream, 0, -0.07, 0, 0.081, 0.142, 0.084);
    egg(arm, 0xffcf77, 0, -0.162, 0, 0.076, 0.036, 0.08);
    egg(arm, skin, 0, -0.213, 0.001, 0.067, 0.08, 0.069);
    bar(body, denim, [s * 0.101, 0.492, 0.125], [s * 0.125, 0.619, 0], 0.035);
    bar(body, denim, [s * 0.069, 0.398, -0.142], [s * 0.119, 0.586, -0.094], 0.032);
    egg(body, gold, s * 0.099, 0.496, 0.147, 0.026);

    egg(head, skin, s * 0.335, -0.036, 0.017, 0.062, 0.076, 0.062);
    egg(head, 0x733820, s * 0.291, 0.094, 0.099, 0.083, 0.178, 0.103, s * 0.19);
    egg(head, hair, s * 0.283, -0.072, -0.133, 0.112, 0.163, 0.144, s * 0.42);
    egg(head, 0x914729, s * 0.236, 0.143, 0.205, 0.102, 0.062, 0.061, -s * 0.79);
    egg(eyes, ink, s * 0.126, 0, 0.311, 0.037, 0.054, 0.022, 0, s * 0.36);
    egg(eyes, 0xfffbee, s * 0.125 - 0.008, 0.019, 0.332, 0.011);
    egg(head, 0xff8270, s * 0.198, -0.075, 0.267, 0.061, 0.032, 0.014, 0, s * 0.61);
  }
  egg(head, 0x7e3d28, -0.106, 0.166, 0.246, 0.172, 0.066, 0.069, 0.41);
  egg(head, hair, 0.093, 0.172, 0.244, 0.141, 0.063, 0.067, -0.58);
  paint(head, ink, new T.TorusGeometry(0.036, 0.009, 6, 10, pi).rotateZ(pi), 0, -0.056, 0.33);

  // Curved straw brim, stitched edging, red band and a daisy tucked under it.
  function straw(color, profile) {
    paint(
      head,
      color,
      new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y)),
        28,
      ),
    );
  }
  straw(0xb56127, [
    [0, 0.188],
    [0.418, 0.187],
    [0.531, 0.207],
    [0.538, 0.22],
    [0.532, 0.232],
    [0, 0.224],
  ]);
  straw(0xffbe46, [
    [0.534, 0.222],
    [0.527, 0.242],
    [0.466, 0.235],
    [0.35, 0.24],
    [0.323, 0.267],
    [0.299, 0.397],
    [0.269, 0.453],
    [0.221, 0.472],
    [0, 0.479],
  ]);
  straw(0xe74131, [
    [0.344, 0.243],
    [0.342, 0.265],
    [0.317, 0.354],
    [0.299, 0.36],
  ]);
  straw(0xffda70, [
    [0.513, 0.241],
    [0.51, 0.246],
    [0.489, 0.245],
    [0.486, 0.237],
  ]);
  const flower = joint(head, -0.246, 0.303, 0.239);
  flower.rotation.set(-0.24, -0.79, 0);
  for (let i = 0; i < 6; i++) {
    const a = (pi * i) / 3;
    egg(flower, cream, cos(a) * 0.05, sin(a) * 0.05, 0.008, 0.044, 0.028, 0.021, a);
  }
  egg(flower, gold, 0, 0, 0.026, 0.042);

  // Both tools pivot around the right hand so the strike stays attached to the arm.
  const pick = joint(limbs[1].arm, 0, -0.215, 0),
    axe = joint(limbs[1].arm, 0, -0.215, 0);
  for (const tool of [pick, axe]) {
    bar(tool, 0x985234, [0, 0.126, 0], [0, -0.6, 0], 0.031, 0.042);
    bar(tool, 0xfad494, [0, -0.42, 0], [0, -0.51, 0], 0.045, 0.045);
  }
  for (const side of [1, -1]) {
    bar(pick, 0x38485a, [0, -0.55, 0], [0, -0.51, 0.17 * side], 0.081, 0.053);
    bar(pick, 0x9cbacb, [0, -0.51, 0.17 * side], [0, -0.42, 0.28 * side], 0.054, 0.005);
  }
  bar(axe, 0x4d6a77, [0, -0.536, -0.09], [0, -0.536, 0.116], 0.072, 0.108);
  bar(axe, 0xdde9f1, [0, -0.536, 0.116], [0, -0.536, 0.191], 0.109, 0.142);
  const can = joint(body, -0.28, 0.35, 0.352);
  bar(can, 0x139e96, [0, -0.077, 0], [0, 0.087, 0], 0.118, 0.102);
  bar(can, 0x6ee5c1, [0, 0.077, 0], [0, 0.103, 0], 0.114);
  bar(can, 0x168b88, [0, -0.032, 0.069], [0, 0.073, 0.273], 0.047, 0.021);
  bar(can, 0xffc050, [0, 0.073, 0.273], [0, 0.093, 0.31], 0.042, 0.065);
  paint(can, 0x116267, new T.TorusGeometry(0.097, 0.016, 6, 14).rotateY(pi / 2), 0, 0.058, -0.095);
  const drops = [];
  for (let i = 0; i < 4; i++) {
    const drop = joint(root);
    egg(drop, 0x8be9ff, 0, 0, 0, 0.018, 0.034, 0.018);
    drops.push(drop);
  }
  bake();

  function animate(t, walking, action) {
    const step = walking ? sin(t * 12) : 0,
      wave = sin(t * 7);
    pick.visible = action === 'mine';
    axe.visible = action === 'chop';
    const striking = pick.visible || axe.visible;
    const bent = action === 'plant' || action === 'pet';
    const sleepy = action === 'sleep',
      fishing = action === 'fish';
    const watering = action === 'water',
      picking = action === 'harvest';
    body.position.y = 0.055 * abs(step) + (picking ? 0.1 * abs(wave) : 0.005 * sin(t * 3));
    body.rotation.x = bent ? 0.28 + 0.064 * wave : sleepy ? 0.21 : walking ? 0.073 : 0;
    body.rotation.z = step * 0.052;
    head.rotation.x = (sleepy ? -0.12 : bent ? -0.25 : -0.346) + 0.025 * sin(t * 3);
    head.rotation.y = walking || action ? 0 : sin(t * 1.46) * 0.128;
    head.rotation.z = sin(t * 2.1) * 0.038;
    eyes.scale.y = sleepy || t % 4.4 > 4.27 ? 0.1 : 1;
    for (const { s, arm, leg } of limbs) {
      leg.rotation.x = s * step * 0.61;
      arm.rotation.z = s * (picking ? 1.09 : fishing ? -0.2 : 0.21);
      arm.rotation.x =
        watering && s < 0
          ? -1.4
          : fishing
            ? -1.38 + 0.085 * wave
            : bent
              ? -0.93 + 0.27 * wave
              : picking
                ? -1.9
                : -0.1 - s * step * 0.67;
    }
    if (action === 'pour') {
      limbs[0].arm.rotation.x = -0.72 + 0.04 * wave;
      head.rotation.x = -0.06 + 0.04 * wave;
    }
    if (striking) {
      const swing = (1 + sin(t * 9)) / 2;
      limbs[1].arm.rotation.x = -2.43 + 1.46 * swing;
      limbs[1].arm.rotation.z = 0.14;
      body.rotation.x = 0.21 * swing;
    }
    can.visible = watering;
    can.rotation.x = 0.53 + 0.132 * wave;
    for (let i = 0; i < drops.length; i++) {
      const u = (t * 2.7 + i * 0.25) % 1;
      drops[i].visible = watering;
      drops[i].position.set(-0.28 + 0.04 * sin(i * 4) * u, 0.259 - 0.245 * u * u, 0.658 + 0.18 * u);
    }
  }
  animate(0, false, '');
  return { root, animate };
}

export function cat(courier = false) {
  const { root, joint, paint, egg, bar, bake } = puppet();
  const fur = courier ? 0xcb6336 : 0xff922a,
    stripe = courier ? 0x613526 : 0xcb511f;
  const body = joint(root),
    head = joint(body, 0, 0.457, 0.147);
  const tail = joint(body, 0, 0.251, -0.24),
    eyes = joint(head),
    feet = [];
  egg(body, fur, 0, 0.246, -0.041, 0.18, 0.186, 0.265);
  egg(body, cream, 0, 0.229, 0.087, 0.147, 0.154, 0.145);
  for (let i = 0; i < 3; i++) {
    const band = new T.SphereGeometry(1, 14, 2, pi * 0.092, pi * 0.816, pi / 2 - i * 0.24, 0.135);
    band.rotateX(-pi / 2).scale(0.183, 0.19, 0.27);
    paint(body, stripe, band, 0, 0.246, -0.041);
  }
  egg(body, courier ? 0xd63c2a : 0x118681, 0, 0.305, 0.104, 0.159, 0.043, 0.148);
  if (courier) {
    egg(body, 0xe73520, 0, 0.308, 0.094, 0.242, 0.064, 0.194);
    egg(body, 0xef3725, -0.22, 0.331, -0.01, 0.15, 0.042, 0.08, -0.42);
    egg(body, 0x286786, 0.18, 0.241, -0.12, 0.09, 0.128, 0.19);
    egg(head, 0x5b3026, -0.132, 0.064, 0.102, 0.141, 0.152, 0.106);
    egg(head, cream, 0.032, -0.042, 0.156, 0.119, 0.116, 0.064);
  }
  egg(body, 0xffc62e, 0, 0.286, 0.25, 0.045);
  egg(head, fur, 0, 0, 0, 0.274, 0.229, 0.222);
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) {
      const foot = joint(body, s * 0.092, 0.204, -0.043 + f * 0.14);
      feet.push({ foot, phase: f * s });
      egg(foot, fur, 0, -0.073, 0, 0.069, 0.112, 0.067);
      egg(foot, cream, 0, -0.155, 0.011, 0.07, 0.05, 0.08);
    }
    paint(
      head,
      courier && s === -1 ? stripe : fur,
      new T.ConeGeometry(0.115, 0.227, 6).rotateZ(-s * 0.25),
      s * 0.164,
      0.227,
      -0.017,
    );
    paint(
      head,
      0xff8870,
      new T.ConeGeometry(0.072, 0.135, 4).scale(1, 1, 0.52).rotateZ(-s * 0.25),
      s * 0.169,
      0.219,
      0.045,
    );
    egg(head, stripe, s * 0.073, 0.16, 0.131, 0.022, 0.054, 0.026, -s * 0.36);
    for (const a of [-1, 1]) {
      egg(head, stripe, s * 0.223, 0.006 + a * 0.051, 0.112, 0.061, 0.018, 0.015, s * a * 0.21, s * 0.97);
      bar(head, ink, [s * 0.137, -0.068, 0.179], [s * 0.28, -0.071 + a * 0.036, 0.202], 0.005, 0.003);
    }
    egg(eyes, ink, s * 0.104, 0.006, 0.201, 0.041, 0.052, 0.024, 0, s * 0.29);
    egg(eyes, 0xfffff9, s * 0.104 - 0.009, 0.025, 0.222, 0.013);
    egg(head, cream, s * 0.042, -0.054, 0.206, 0.069, 0.052, 0.037);
    paint(head, ink, new T.TorusGeometry(0.023, 0.006, 5, 9, pi).rotateZ(pi), s * 0.022, -0.049, 0.241);
  }
  egg(head, stripe, 0, 0.154, 0.138, 0.025, 0.066, 0.032);
  egg(head, 0x8f3e33, 0, -0.038, 0.243, 0.024, 0.014, 0.012);

  const path = [
    [0, 0, 0],
    [-0.059, 0.05, -0.112],
    [-0.111, 0.14, -0.16],
    [-0.138, 0.244, -0.164],
    [-0.163, 0.34, -0.151],
    [-0.223, 0.408, -0.132],
    [-0.296, 0.434, -0.112],
  ];
  const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)));
  paint(tail, [fur, stripe, fur, stripe, fur, cream], new T.TubeGeometry(curve, 23, 0.046, 8));
  egg(tail, cream, ...path.at(-1), 0.046);
  bake();

  function animate(t, walking, action) {
    const happy = action === 'pet',
      sleepy = action === 'sleep';
    const gait = walking ? sin(t * 17) : 0;
    body.position.y = 0.033 * abs(gait) + 0.006 * sin(t * 3.6) - (sleepy ? 0.105 : 0);
    body.rotation.x = action === 'nibble' ? 0.15 + 0.06 * sin(t * 8) : 0;
    body.rotation.z = gait * 0.052;
    head.rotation.x = (happy ? -0.63 : sleepy ? -0.09 : -0.384) + 0.04 * sin(t * 3);
    if (action === 'nibble') head.rotation.x = 0.57 + 0.22 * sin(t * 7);
    if (sleepy) head.rotation.x = 0.25;
    head.rotation.y = walking ? 0 : 0.18 * sin(t * 1.79);
    head.rotation.z = happy ? sin(t * 6.4) * 0.204 : 0.072 * cos(t * 2.13);
    eyes.scale.y = happy || sleepy || t % 3.86 > 3.747 ? 0.095 : 1;
    tail.rotation.y = 0.35 + sin(t * (happy ? 5.1 : 2.4)) * 0.61;
    tail.rotation.z = 0.16 * sin(t * 2.8);
    for (const { foot, phase } of feet) foot.rotation.x = sleepy ? -1.13 : phase * gait * 0.54;
  }
  animate(1, false, '');
  return { root, animate };
}
