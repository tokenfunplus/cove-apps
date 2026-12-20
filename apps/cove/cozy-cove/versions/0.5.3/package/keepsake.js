import * as T from './three.js';
import { post, box, group, ball, batch } from './shore.js';
import { visitor } from './visitors.js';
import { areas } from './journey.js';
import { tales } from './memories.js';

const gold = 0xffc24c,
  heart = 0xe7524a,
  cream = 0xffefc7,
  wood = 0xb86038,
  ink = 0x344666,
  mint = 0x37caba;
const { sin, cos, PI } = Math;
function craft(p, i) {
  if (i === 0) {
    for (let n = -3; n <= 3; n++)
      box(
        p,
        n % 2 ? 0xffbc75 : 0xe88743,
        n * 0.15,
        0.14 - n * n * 0.011,
        0,
        0.146,
        0.074,
        0.59,
      ).rotation.z = -0.14 * n;
    for (const z of [-0.28, 0.28]) {
      for (const x of [-0.47, 0.47]) {
        post(p, heart, x, 0.223, z, 0.077, 0.45);
        ball(p, gold, x, 0.47, z, 0.059);
      }
      box(p, heart, 0, 0.38, z, 0.97, 0.063, 0.055);
    }
    for (const x of [-1, 1])
      ball(p, heart, x * 0.054, 0.612, 0, 0.076, 0.122, 0.06).rotation.z = -x * 0.605;
  } else if (i === 1) {
    post(p, heart, 0, 0.111, 0, 0.58, 0.213);
    post(p, cream, 0, 0.226, 0, 0.7, 0.108);
    post(p, 0xc46c21, 0, 0.282, 0, 0.644, 0.019);
    for (let n = 0; n < 7; n++) {
      const x = sin(n * 2.3) * 0.193,
        z = cos(n * 2.3) * 0.193;
      ball(p, n % 2 ? 0x60ad48 : 0xffad2e, x, 0.299, z, 0.075, 0.035, 0.042);
    }
    post(p, cream, 0, 0.38, 0, 0.12, 0.191);
    ball(p, 0xd36a29, 0, 0.496, 0, 0.175, 0.095, 0.175);
    post(p, wood, 0.257, 0.47, 0.12, 0.046, 0.63).rotation.z = -0.59;
  } else if (i === 2) {
    post(p, wood, 0, 0.388, -0.09, 0.046, 0.78);
    box(p, wood, 0, 0.727, 0, 0.89, 0.049, 0.059);
    for (const n of [-1, 0, 1]) {
      const h = n ? 0.4 : 0.19;
      post(p, gold, n * 0.29, (h + 0.72) * 0.5, 0, 0.019, 0.72 - h);
      for (let j = -2; j <= 2; j++)
        ball(
          p,
          [0xff987b, 0xffdb86, 0x5adcd4][n + 1],
          n * 0.29 + j * 0.036,
          h,
          0.005,
          0.041,
          0.104,
          0.043,
        ).rotation.z = -j * 0.247;
      ball(p, cream, n * 0.29, h - 0.106, 0, 0.042);
    }
  } else if (i === 3) {
    for (const s of [-1, 1]) {
      const l = group(p, 0.18 * s, 0, 0);
      if (s < 0) l.scale.setScalar(0.75);
      post(l, ink, 0, 0.054, 0, 0.286, 0.096);
      post(l, heart, 0, 0.282, 0, 0.224, 0.398);
      post(l, cream, 0, 0.267, 0, 0.228, 0.174);
      post(l, ink, 0, 0.498, 0, 0.303, 0.054);
      ball(l, 0xffea79, 0, 0.629, 0, 0.104, 0.154, 0.104);
      ball(l, heart, 0, 0.766, 0, 0.156, 0.087, 0.156);
    }
  } else if (i === 4) {
    ball(p, mint, 0, 0.24, 0, 0.323, 0.225, 0.267);
    post(p, ink, 0, 0.45, 0, 0.29, 0.043);
    ball(p, gold, 0, 0.51, 0, 0.06);
    post(p, mint, 0.316, 0.364, 0, 0.105, 0.384).rotation.z = -0.88;
    for (let k = 0; k < 13; k++)
      ball(p, ink, 0.301 * cos((PI * k) / 12), 0.354 + 0.373 * sin((PI * k) / 12), -0.038, 0.052);
  } else {
    box(p, 0x3198ae, 0, 0.374, 0, 0.886, 0.694, 0.091);
    for (const x of [-0.428, 0.428]) box(p, wood, x, 0.368, 0.087, 0.054, 0.761, 0.115);
    for (const y of [0.02, 0.72]) box(p, wood, 0, y, 0.087, 0.943, 0.055, 0.115);
    ball(p, gold, 0.19, 0.533, 0.065, 0.101, 0.101, 0.029);
    for (const x of [-0.19, 0.12]) {
      const peak = new T.Mesh(
        new T.ConeGeometry(0.224, 0.344, 4),
        new T.MeshLambertMaterial({ color: cream }),
      );
      peak.position.set(x, 0.239, 0.092);
      p.add(peak);
    }
    box(p, 0x8d63a2, 0, 0.397, 0.161, 0.831, 0.025, 0.029);
  }
  batch(p);
}
// Keep the island, lighting and player in place while the two friends work.
export function workshop(parent, player) {
  const root = group(parent),
    bench = group(root, 0, 0, 0.81),
    friends = new Map(),
    pieces = new Map();
  root.visible = false;
  for (const n of [-1, 1])
    for (const s of [-1, 1]) post(bench, wood, n * 0.482, 0.217, 0.231 * s, 0.085, 0.434);
  box(bench, wood, 0, 0.425, 0, 1.233, 0.097, 0.725);
  box(bench, mint, 0, 0.477, 0, 1.263, 0.035, 0.761);
  for (let j = -5; j <= 5; j++)
    box(bench, j % 2 ? cream : gold, j * 0.109, 0.459, 0.39, 0.069, 0.034, 0.025);
  const lamp = new T.PointLight(0xffdfa1, 3.1, 3.7);
  lamp.position.set(0.07, 1.66, 1.34);
  root.add(lamp);
  post(bench, ink, -0.526, 0.536, 0.246, 0.114, 0.053);
  post(bench, 0xffe375, -0.526, 0.643, 0.246, 0.107, 0.176);
  post(bench, heart, -0.526, 0.755, 0.246, 0.132, 0.051);
  ball(bench, gold, -0.526, 0.802, 0.246, 0.034);
  batch(bench);
  const glow = Array.from({ length: 20 }, (_, n) => {
    const star = new T.Mesh(
      new T.OctahedronGeometry(0.048),
      new T.MeshBasicMaterial({ color: n % 3 ? [0xfffdc7, gold][n % 2] : 0xff8b92 }),
    );
    root.add(star);
    return star;
  });
  let friend,
    piece,
    finished = -1,
    before,
    age = 0;
  function show(i) {
    if (root.visible) hide();
    const { who, area } = tales[i],
      { x, z } = areas[area];
    before = { pos: player.root.position.clone(), turn: player.root.rotation.y };
    root.position.set(x, 0.05, z + 0.18);
    root.visible = true;
    if (!friends.has(who)) {
      const actor = visitor(who);
      friends.set(who, actor);
      root.add(actor.root);
    }
    friend = friends.get(who);
    friend.root.visible = true;
    friend.root.position.set(0.785, 0, 0);
    friend.root.rotation.y = -0.61;
    player.root.position.set(x - 0.774, 0.055, z + 0.18);
    player.root.rotation.y = 0.64;
    if (!pieces.has(i)) {
      const g = group(root);
      craft(g, i);
      pieces.set(i, g);
    }
    piece = pieces.get(i);
    piece.position.set(0, 0.504, 0.81);
    piece.visible = true;
    finished = -1;
    age = 0;
  }
  function hide() {
    if (!root.visible) return;
    root.visible = friend.root.visible = piece.visible = false;
    player.root.position.copy(before.pos);
    player.root.rotation.y = before.turn;
  }
  function animate(t, reduce) {
    age = t;
    const done = finished >= 0,
      dt = done ? t - finished : 0;
    const amt = done ? (reduce ? 1 : 1 - Math.exp(-dt * 5)) : 0;
    friend.animate(reduce ? 0 : t, false, !reduce && ((!done && t < 1.05) || (done && dt < 1.73)), true);
    player.animate(reduce ? 0 : t, false, done && dt < 1 && !reduce ? 'harvest' : '');
    piece.rotation.y = reduce ? 0 : sin(t * 1.65) * 0.16 + amt * 2 * PI;
    piece.scale.setScalar(0.62 + 0.38 * amt);
    piece.position.y = 0.507 + 0.09 * amt + (reduce ? 0 : Math.abs(sin(amt * PI)) * 0.331);
    glow.forEach((star, j) => {
      star.visible = done;
      if (!done) return;
      const v = (j * 0.618 + (reduce ? 0 : dt * 0.52)) % 1,
        a = j * 2.4;
      star.position.set(0.73 * sin(a) * (0.58 + v), 0.54 + v * 1.126, 0.81 + cos(a) * 0.43);
      star.scale.setScalar(sin(PI * v) * 1.19);
    });
  }
  return {
    show,
    hide,
    animate,
    finish() {
      finished = age;
    },
  };
}
