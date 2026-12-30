// The molten shell and the regalia are assembled once per team. The regular
// sculptor keeps all of the stone, gilt and cracks on a joint in one draw.
import * as T from './three.js';
const cache = new Map(),
  sides = [-1, 1];
const { sin, cos, PI } = Math;
const coal = 0x18121d,
  ash = 0x483847,
  stone = 0x302636,
  bronze = 0x944623,
  fire = 0xff5213,
  core = 0xffc232,
  gold = 0xd99435,
  light = 0xffedaa,
  white = 0xfffbe2;

function hot(m, strength, draw) {
  const at = m.colors.length;
  draw();
  for (let j = at; j < m.colors.length; j++) m.colors[j] *= strength;
}

// Broken ribbons of volcanic glass enclose a single incandescent seam.
function basalt(m, x, y, z, w, h, d, angle) {
  m.post(7, 0.88, stone, x, y, z, w, h, d, 0, angle);
  m.post(7, 1.16, ash, x, y + h * 0.55, z, w * 0.76, h * 0.15, d * 0.76, 0, angle);
  m.post(7, 0.85, coal, x, y - h * 0.42, z, w * 1.04, h * 0.18, d * 1.04, 0, angle);
  hot(m, 2.7, () => m.post(7, 0.97, fire, x, y - h * 0.25, z, w * 0.99, h * 0.078, d * 0.99, 0, angle));
}
function hammerArm(Sculpt, s) {
  const arm = new Sculpt(),
    fist = new Sculpt();
  arm.beam(coal, 0.36, [0, 0, 0], [s * 0.16, -0.73, -0.07], 0.93, 7);
  arm.rock(ash, 0, 0, 0, 0.86, 0.78, 0.88);
  hot(arm, 2.2, () => arm.rock(fire, s * 0.14, -0.61, -0.04, 0.398, 0.48, 0.45));
  basalt(fist, 0, -0.33, 0.07, 0.69, 0.56, 0.74, s * 0.31);
  fist.post(8, 0.98, bronze, 0, -0.49, 0.06, 0.76, 0.076, 0.79);
  // Plate knuckles step forward. A separate thumb curls round the palm.
  fist.rock(coal, 0, -0.78, 0.13, 0.89, 0.74, 0.84);
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.216;
    fist.post(5, 1.2, ash, x, -0.806, 0.39, 0.206, 0.4, 0.241, 0, j * 0.21);
    hot(fist, 2.6, () => fist.jewel(fire, x, -0.727, 0.517, 0.131, 0.18, 0.092));
  }
  fist.rock(stone, -s * 0.354, -0.7, 0.27, 0.29, 0.41, 0.39);
  for (const u of sides) {
    fist.beam(gold, 0.046, [s * 0.362, -0.19, 0.04], [s * 0.368, -0.34, 0.04 + u * 0.145], 1);
    fist.beam(core, 0.035, [s * 0.368, -0.34, 0.04 + u * 0.145], [s * 0.364, -0.46, 0.04], 1);
  }
  const elbow = fist.finish();
  elbow.position.set(s * 0.16, -0.7, -0.07);
  const shoulder = arm.finish();
  shoulder.position.set(s * 0.82, 0.92, 0);
  shoulder.add(elbow);
  return shoulder;
}
function buildColossus(Sculpt, team) {
  const figure = new T.Group(),
    chest = new Sculpt(),
    head = new Sculpt();
  const stoneSigil = team ? 0xff2229 : 0x54dbff;
  basalt(chest, 0, 0.08, 0, 0.89, 0.377, 0.72, 0.09);
  chest.post(9, 1.9, fire, 0, 0.63, 0, 0.688, 1, 0.51);
  chest.post(9, 1.16, coal, 0, 0.9, 0, 1.26, 0.68, 0.79);
  chest.rock(ash, 0, 1.02, -0.33, 1.29, 1.03, 0.85);
  for (const s of sides) {
    // Sloping pectorals and a ribbed mantle. Both front and back are visible
    // from the overhead camera, so the seams run around the entire waist.
    for (let i = 0; i < 3; i++) {
      const w = 0.29 + i * 0.08,
        y = 0.32 + i * 0.261;
      chest.beam(stone, 0.235, [s * 0.021, y - 0.066, 0.27], [s * (w + 0.14), y + 0.13, 0.22], 1.49, 5);
      hot(chest, 2.4, () =>
        chest.beam(fire, 0.049, [s * 0.04, y - 0.19, 0.37], [s * (w + 0.14), y + 0.01, 0.393], 1.25),
      );
      chest.beam(ash, 0.259, [0, y, -0.4], [s * (w + 0.11), y + 0.134, -0.38], 1.14);
      chest.beam(fire, 0.036, [0, y - 0.112, -0.495], [s * (w + 0.1), y - 0.01, -0.48], 1.46);
    }
    const x = s * 0.856;
    basalt(chest, x, 1.098, 0, 0.894, 0.44, 0.925, s * 0.35);
    chest.post(7, 0.94, bronze, x, 1.15, 0, 0.91, 0.091, 0.97, 0, s * 0.35);
    chest.jewel(gold, x, 1.1, 0.494, 0.32, 0.414, 0.131);
    hot(chest, 1.8, () => chest.jewel(stoneSigil, x, 1.125, 0.545, 0.175, 0.249, 0.061));
    for (let j = -1; j <= 1; j++) {
      const tip = [s * (1.17 + 0.13 * j), 1.82 - 0.147 * j, -0.192 + j * 0.306];
      chest.beam(stone, 0.312, [x, 1.264, j * 0.187], tip, 0.08, 5);
      hot(chest, 2, () =>
        chest.beam(
          fire,
          0.074,
          [x - s * 0.096, 1.332, j * 0.187 + 0.121],
          [tip[0] - 0.02 * s, tip[1] + 0.038, tip[2] + 0.02],
          0.24,
          5,
        ),
      );
    }
    head.beam(ash, 0.26, [s * 0.207, 0.24, 0], [s * 0.326, 0.436, -0.065], 0.77, 6);
    head.beam(coal, 0.214, [s * 0.326, 0.436, -0.065], [s * 0.427, 0.844, -0.263], 0.061, 6);
    hot(head, 2.5, () =>
      head.beam(fire, 0.078, [s * 0.338, 0.448, 0.03], [s * 0.427, 0.85, -0.263], 0.29, 5),
    );
  }
  chest.jewel(bronze, 0, 0.838, 0.447, 0.752, 0.968, 0.281);
  chest.jewel(coal, 0, 0.836, 0.488, 0.589, 0.806, 0.266);
  hot(chest, 3, () => {
    chest.jewel(fire, 0, 0.846, 0.536, 0.444, 0.674, 0.243);
    chest.jewel(core, 0, 0.852, 0.601, 0.236, 0.467, 0.174);
    chest.jewel(white, 0, 0.849, 0.67, 0.094, 0.26, 0.084);
  });
  head.rock(coal, 0, 0.19, 0, 0.744, 0.807, 0.727);
  head.post(6, 1.35, stone, 0, 0.008, 0.211, 0.304, 0.259, 0.266);
  head.jewel(ash, 0, 0.407, 0.231, 0.37, 0.658, 0.292);
  hot(head, 2, () => head.jewel(core, 0, 0.5, 0.325, 0.125, 0.31, 0.134));
  for (const s of sides) {
    head.rock(ash, s * 0.203, 0.294, 0.222, 0.324, 0.231, 0.389, -0.22, 0, s * 0.329);
    hot(head, 3.1, () => head.jewel(core, s * 0.135, 0.191, 0.347, 0.231, 0.085, 0.139, 0, 0, s * 0.35));
    head.beam(ash, 0.162, [s * 0.23, 0.147, 0.203], [s * 0.135, -0.175, 0.31], 0.48, 5);
    head.beam(core, 0.047, [s * 0.034, 0.057, 0.358], [s * 0.084, -0.036, 0.343], 0.26, 5);
  }
  const torso = chest.finish(),
    mask = head.finish();
  mask.position.set(0, 1.381, 0.29);
  torso.add(mask, hammerArm(Sculpt, 1), hammerArm(Sculpt, -1));
  figure.add(torso);
  for (const s of sides) {
    const upper = new Sculpt(),
      shin = new Sculpt();
    upper.rock(stone, 0, -0.25, 0, 0.603, 0.716, 0.535);
    upper.rock(fire, 0, -0.51, 0.047, 0.424, 0.344, 0.443);
    basalt(shin, 0, -0.21, 0, 0.516, 0.35, 0.546, 0.2 * s);
    shin.jewel(ash, 0, -0.026, 0.22, 0.478, 0.549, 0.265);
    shin.rock(coal, 0, -0.514, 0.108, 0.724, 0.383, 0.923);
    for (let j = -1; j <= 1; j++) shin.rock(ash, j * 0.177, -0.542, 0.421, 0.232, 0.229, 0.282);
    const hip = upper.finish(),
      knee = shin.finish();
    hip.position.x = s * 0.343;
    knee.position.set(0, -0.499, 0.044);
    hip.add(knee);
    figure.add(hip);
  }
  return figure;
}

// Each shower turns as a single mesh independent of the moving joints.
function sparks(Sculpt, bright) {
  const m = new Sculpt();
  hot(m, 3.5, () => {
    for (let i = 0; i < 27; i++) {
      const t = i * 2.4,
        r = 1.33 + 0.28 * sin(11 * i);
      m.jewel(
        bright ? light : i % 3 ? fire : core,
        r * sin(t),
        0.18 + ((i * 1.372) % 2.86),
        r * cos(t),
        0.055,
        0.068 + 0.115 * (i % 3),
        0.042,
        0.14,
      );
    }
  });
  const mesh = m.finish();
  mesh.castShadow = mesh.receiveShadow = false;
  return mesh;
}

const ease = (t, start, end) => {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
};
const pulse = (t, start, peak, hold, end) => ease(t, start, peak) * (1 - ease(t, hold, end));

export function makeColossus(Sculpt, team) {
  const key = 'forge' + team;
  if (!cache.has(key)) {
    const proto = buildColossus(Sculpt, team);
    proto.add(sparks(Sculpt, false));
    cache.set(key, proto);
  }
  const root = cache.get(key).clone(),
    [chest, rightLeg, leftLeg, embers] = root.children;
  const [head, right, left] = chest.children;
  let hand = right;
  root.userData.tip = (out) => hand.children[0].localToWorld(out.set(0, -0.88, 0.449));
  root.userData.animate = (t, moving, age = Infinity, e) => {
    const death = e?.deathTime ?? Infinity,
      fall = ease(t - death, 0, 0.79);
    const walk = moving && !fall ? 1 : 0,
      step = t * 7.29,
      roll = walk * sin(step);
    const hit = pulse(t - (e?.hitTime ?? -Infinity), 0, 0.069, 0.111, 0.3);
    const load = pulse(age, 0, 0.116, 0.155, 0.263),
      drive = pulse(age, 0.133, 0.23, 0.324, 0.774);
    const side = sin((e?.attackTime ?? 0) * 3.51) > 0 ? 1 : -1;
    hand = side === 1 ? right : left;
    const y = 1.176 - 0.07 * walk * cos(2 * step) - 0.136 * drive - 0.692 * fall;
    chest.position.set(0.086 * roll, y, 0.127 * drive - 0.067 * hit);
    chest.rotation.set(
      0.021 * sin(2 * t) + 0.186 * drive - 0.162 * load - 0.195 * hit + 1.22 * fall,
      -0.136 * roll + side * (0.45 * load - 0.53 * drive),
      -0.067 * roll + 0.13 * fall,
    );
    head.rotation.set(
      -0.215 + 0.05 * cos(3 * t) + 0.36 * (e?.stun > t ? 1 : 0),
      -chest.rotation.y * 0.631,
      0,
    );
    for (const s of sides) {
      const arm = s > 0 ? right : left,
        leg = s > 0 ? rightLeg : leftLeg;
      const force = arm === hand ? drive : 0,
        lift = arm === hand ? load : 0,
        stride = s * roll;
      arm.rotation.set(
        -0.161 + 0.326 * stride - 1.89 * lift - 0.672 * force + 0.45 * fall,
        -s * 0.257 * force,
        s * (0.125 + 0.286 * lift + 0.33 * fall),
      );
      arm.children[0].rotation.x = -0.151 - 0.662 * lift + 0.119 * force - 0.086 * stride;
      leg.position.y = y;
      leg.rotation.x = -0.124 - 0.49 * stride - 0.33 * drive - 0.95 * fall;
      leg.children[0].rotation.x =
        0.234 + 0.523 * walk * Math.max(0, s * cos(step)) + 0.55 * drive + 1.53 * fall;
    }
    embers.rotation.y = t * 1.57;
    embers.position.y = 0.15 * sin(3.6 * t);
    embers.visible = !fall;
  };
  root.userData.animate(0, false);
  return root;
}

// The crown, backplates and lightning follow the existing torso and hammer
// joints. Keeping those anchors also preserves the weapon trail on impact.
function regalia(Sculpt) {
  const mantle = new Sculpt(),
    corona = new Sculpt(),
    surge = new Sculpt();
  for (const s of sides) {
    mantle.post(10, 0.88, gold, s * 0.432, 1.258, -0.037, 0.563, 0.178, 0.662, 0.097, 0, -s * 0.255);
    mantle.post(10, 0.78, light, s * 0.457, 1.337, -0.042, 0.489, 0.094, 0.594, 0.097, 0, -s * 0.255);
    mantle.rock(0xbd7d38, s * 0.43, 1.404, -0.041, 0.51, 0.288, 0.58);
    mantle.jewel(white, s * 0.49, 1.392, 0.231, 0.124, 0.243, 0.136, 0.08, 0, -s * 0.3);
    for (let i = 0; i < 4; i++) {
      const x = 0.36 + 0.1 * i,
        y = 1.27 - i * 0.076;
      const end = [s * (0.674 + 0.178 * i), 2.013 - 0.207 * i, -0.57];
      const start = [s * x, y, -0.248];
      mantle.beam(0x955121, 0.203, start, end, 0.031, 5);
      mantle.beam(gold, 0.142, [s * x, y, -0.16], end, 0.021, 5);
      hot(mantle, 2.3, () => mantle.beam(light, 0.059, [s * x, y, -0.074], end, 0.02));
    }
    // Staggered lightning forks wrapping around both of the hammer heads.
    for (let i = 0; i < 6; i++) {
      const u = (PI * i) / 3;
      const p = (a, d, r) => [r * cos(a), r * sin(a) - 0.28 * d, d];
      const a = p(u, 0.04 * s, 0.17),
        b = p(u + 0.43, 0.192 * s, 0.36);
      const d = p(u - 0.21, 0.224 * s, 0.299),
        f = p(u + 0.14, 0.412 * s, 0.236);
      hot(surge, 4, () => {
        surge.beam(white, 0.021, a, b, 0.77);
        surge.beam(light, 0.028, b, d, 0.8);
        surge.beam(white, 0.019, d, f, 0.33);
      });
    }
    surge.post(8, 1, light, 0, -s * 0.139, s * 0.475, 0.364, 0.027, 0.364, 1.854);
    surge.jewel(0xffab2b, 0, -s * 0.14, s * 0.513, 0.224, 0.275, 0.071);
    hot(surge, 2, () => surge.jewel(white, 0, -s * 0.14, s * 0.54, 0.116, 0.191, 0.049));
  }
  for (let i = 0; i < 12; i++) {
    const u = (i * PI) / 6,
      x = sin(u),
      z = cos(u);
    const a = [x * 0.237, 0, z * 0.237],
      next = [0.237 * sin(u + PI / 6), 0, 0.237 * cos(u + PI / 6)];
    const tip = [x * 0.385, i % 2 ? 0.174 : 0.328, z * 0.385];
    corona.beam(gold, 0.053, a, next);
    corona.beam(gold, 0.094, a, tip, 0.041);
    hot(corona, 3.1, () => {
      corona.beam(light, 0.024, [x * 0.276, 0.01, z * 0.276], tip, 0.067);
      corona.jewel(white, ...tip, 0.04, 0.094, 0.04);
    });
  }
  const group = new T.Group();
  group.add(mantle.finish(), corona.finish(), surge.finish(), sparks(Sculpt, true));
  return group;
}
export function empowerBrann(Sculpt, root) {
  if (!cache.has('regalia')) cache.set('regalia', regalia(Sculpt));
  const [plates, crown, arcs, motes] = [...cache.get('regalia').clone().children];
  const figure = root.children[0],
    [breast, right] = figure.children[0].children;
  figure.scale.multiplyScalar(1.385);
  breast.add(plates, crown);
  right.children[0].add(arcs);
  arcs.position.set(0.274, 0.666, 0.702);
  arcs.rotation.y = -0.271;
  root.add(motes);
  const motion = root.userData.animate;
  root.userData.animate = (t, moving, age = Infinity, e) => {
    motion(t, moving, age, e);
    const flash = pulse(age, 0.04, 0.199, 0.286, 0.55),
      fade = ease(t - (e?.deathTime ?? Infinity), 0, 0.52);
    arcs.scale.setScalar(1 + 0.038 * sin(43 * t) + 0.236 * flash);
    arcs.visible = fade < 0.21;
    crown.position.set(0, 1.79 + 0.027 * cos(3.89 * t) + 0.118 * flash, 0.102);
    crown.rotation.y = t * 0.82;
    crown.scale.setScalar(1 - fade);
    motes.rotation.y = -t * 1.6;
    motes.position.y = 0.15 + 0.136 * cos(t * 4.38);
    motes.visible = !fade;
  };
  root.userData.animate(0, false);
  return root;
}
