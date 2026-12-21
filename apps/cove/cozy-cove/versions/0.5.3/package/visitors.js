import * as T from './three.js';
import { group, batch, post, ball, box, rock } from './shore.js';

const { sin, cos, PI } = Math;
const eye = 0x321c2a,
  milk = 0xfff7db,
  white = 0xfffdf4,
  gold = 0xffbd2e;
const coral = 0xee4933,
  navy = 0x244774,
  teal = 0x138b83,
  mint = 0x46c9af;
const black = 0x312135,
  plum = 0x533045,
  butter = 0xffdf8d;
const palette = [
  [0xe99b69, 0x873728, coral, navy],
  [0xcb7447, 0x4f2b27, white, 0x2c5166],
  [0x925036, black, 0xffc44b, teal],
];
const paint = new T.MeshLambertMaterial();
function arc(g, color, x, y, z, r, d, half = false) {
  const hoop = new T.Mesh(new T.TorusGeometry(r, d, 6, 16, half ? PI : 2 * PI), paint);
  hoop.userData.tint = new T.Color(color);
  hoop.position.set(x, y, z);
  if (half) hoop.rotation.z = PI;
  g.add(hoop);
  return hoop;
}
function dot(g, c, x, y, z, r) {
  return rock(g, c, x, y, z, r, r, r);
}

function keeper(head, coat, hand) {
  const cap = group(head, 0, 0.236, -0.035);
  ball(cap, milk, 0, 0.032, 0, 0.389, 0.215, 0.348);
  post(cap, milk, 0, -0.019, 0, 0.787, 0.155).scale.z = 0.737;
  post(cap, navy, 0, -0.048, 0, 0.795, 0.04).scale.z = 0.741;
  ball(cap, coral, 0, 0.253, 0, 0.101, 0.089, 0.098);
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6;
    rock(cap, 0xffe7bb, 0.279 * cos(a), 0.116, 0.257 * sin(a), 0.039, 0.076, 0.034).rotation.z =
      -0.676 * cos(a);
  }
  const badge = group(cap, 0, 0.009, 0.378);
  post(badge, navy, 0, 0, 0, 0.19, 0.038).rotation.x = PI / 2;
  arc(badge, gold, 0, 0.044, 0.023, 0.019, 0.008);
  box(badge, gold, 0, -0.011, 0.026, 0.014, 0.086, 0.01);
  box(badge, gold, 0, 0.006, 0.026, 0.086, 0.014, 0.01);
  arc(badge, gold, 0, -0.008, 0.026, 0.048, 0.01, true);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = k * (0.317 + 0.022 * sin(i * 2));
      ball(
        head,
        i === 1 ? 0xa84222 : 0x903521,
        x,
        -0.129 - 0.069 * i,
        0.037 + i * 0.017,
        0.079 - 0.009 * i,
        0.086,
        0.09,
      );
    }
    dot(head, gold, k * 0.309, -0.301, 0.075, 0.052);
    for (const y of [0.363, 0.476]) dot(coat, gold, k * 0.075, y, 0.166, 0.023);
  }
  post(coat, navy, 0, 0.584, 0, 0.402, 0.09);
  post(coat, milk, 0, 0.593, 0, 0.411, 0.029);
  ball(coat, navy, -0.055, 0.534, 0.154, 0.134, 0.043, 0.044).rotation.z = 0.395;
  // A little brass hurricane lantern.
  arc(hand, navy, 0, -0.052, 0.05, 0.064, 0.011);
  post(hand, gold, 0, -0.166, 0.048, 0.132, 0.129);
  post(hand, navy, 0, -0.239, 0.048, 0.16, 0.026);
  post(hand, navy, 0, -0.098, 0.048, 0.169, 0.031);
  for (const k of [-1, 1]) box(hand, navy, k * 0.056, -0.162, 0.094, 0.015, 0.139, 0.017);
}

function chef(head, coat, hand) {
  post(head, white, 0, 0.21, -0.025, 0.685, 0.175);
  post(head, milk, 0, 0.146, -0.025, 0.706, 0.039);
  ball(head, white, 0, 0.364, -0.05, 0.369, 0.163, 0.338);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    ball(
      head,
      white,
      0.269 * cos(a),
      0.344 + 0.034 * sin(i * 2),
      -0.029 + 0.226 * sin(a),
      0.144,
      0.139,
      0.143,
    );
  }
  ball(head, white, 0.018, 0.408, -0.021, 0.21, 0.14, 0.218);
  for (const k of [-1, 1]) {
    ball(head, 0x543121, k * 0.083, -0.059, 0.315, 0.094, 0.038, 0.037).rotation.z = -k * 0.317;
    ball(head, 0x543121, k * 0.143, -0.064, 0.288, 0.052, 0.032, 0.024).rotation.z = k * 0.403;
  }
  ball(head, 0xe89063, 0, -0.029, 0.343, 0.043, 0.034, 0.038);
  ball(coat, navy, 0, 0.403, 0.099, 0.212, 0.155, 0.099);
  box(coat, navy, 0, 0.344, 0.143, 0.327, 0.224, 0.092);
  box(coat, 0x3c6488, 0, 0.372, 0.193, 0.17, 0.091, 0.027);
  for (const k of [-1, 1]) {
    box(coat, navy, 0.107 * k, 0.522, 0.139, 0.046, 0.168, 0.042).rotation.z = -k * 0.22;
    dot(coat, gold, 0.105 * k, 0.467, 0.193, 0.021);
    ball(coat, coral, k * 0.072, 0.58, 0.16, 0.109, 0.05, 0.047).rotation.z = -k * 0.295;
  }
  dot(coat, 0xc52329, 0, 0.555, 0.205, 0.046);
  const spoon = group(hand, -0.029, 0, 0.013);
  spoon.rotation.z = 0.229;
  post(spoon, 0xa0592c, 0, 0.049, 0, 0.036, 0.343);
  ball(spoon, 0xe98a38, 0, 0.255, 0, 0.084, 0.111, 0.037);
  rock(spoon, 0xac5427, 0, 0.25, 0.029, 0.059, 0.079, 0.016);
}

function painter(head, coat, hand) {
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    ball(head, i % 2 ? plum : black, 0.311 * cos(a), 0.041, -0.092 + 0.27 * sin(a), 0.111, 0.14, 0.12);
  }
  for (const k of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      ball(
        head,
        j === 1 ? plum : black,
        k * (0.328 + 0.025 * sin(j * 2)),
        0.092 - 0.084 * j,
        0.103,
        0.096,
        0.096,
        0.101,
      );
    arc(head, gold, k * 0.346, -0.14, 0.159, 0.053, 0.013);
    box(coat, teal, k * 0.114, 0.53, 0.129, 0.055, 0.189, 0.05).rotation.z = -k * 0.237;
    dot(coat, gold, k * 0.102, 0.497, 0.17, 0.026);
  }
  const beret = group(head, -0.026, 0.222, -0.041);
  beret.rotation.z = 0.202;
  post(beret, 0xbd314e, 0, -0.014, 0, 0.733, 0.103);
  ball(beret, 0xf95765, -0.063, 0.071, 0, 0.429, 0.149, 0.412);
  post(beret, 0xcd3149, -0.096, 0.219, 0, 0.043, 0.066);
  dot(beret, gold, 0.217, 0.027, 0.273, 0.047);
  ball(coat, teal, 0, 0.389, 0.052, 0.207, 0.184, 0.137);
  box(coat, mint, 0, 0.413, 0.181, 0.164, 0.096, 0.037);
  dot(coat, coral, -0.047, 0.434, 0.2, 0.024);
  const tray = group(hand, -0.049, 0, 0.088);
  tray.rotation.x = -0.832;
  ball(tray, butter, 0, 0, 0, 0.195, 0.137, 0.027);
  for (let i = 0; i < 5; i++) {
    const a = 0.35 + i * 0.84;
    ball(
      tray,
      [coral, gold, mint, navy, white][i],
      0.14 * cos(a),
      0.084 * sin(a),
      0.022,
      0.031,
      0.029,
      0.017,
    );
  }
  const brush = group(tray, -0.031, 0, 0.028);
  brush.rotation.z = 0.736;
  post(brush, 0x72372c, 0, 0.043, 0, 0.023, 0.319);
  post(brush, white, 0, 0.194, 0, 0.036, 0.064);
  ball(brush, coral, 0, 0.244, 0, 0.023, 0.049, 0.025);
}

export function visitor(index) {
  const [skin, hair, shirt, pants] = palette[index];
  const root = group(),
    body = group(root),
    head = group(body, 0, 0.927, -0.023);
  const eyes = group(head);
  const coat = group(body);
  const legs = [],
    arms = [];
  ball(coat, index ? pants : coral, 0, 0.337, 0, 0.202, 0.137, 0.164);
  ball(coat, shirt, 0, 0.462, 0, 0.208, 0.222, 0.169);
  if (!index) post(coat, coral, 0, 0.363, 0, 0.406, 0.163).scale.z = 0.315;
  ball(head, hair, 0, 0.022, -0.076, 0.372, 0.339, 0.342);
  ball(head, skin, 0, -0.011, 0.021, 0.349, 0.314, 0.314);
  for (const k of [-1, 1]) {
    ball(head, skin, k * 0.341, -0.034, 0.023, 0.057, 0.071, 0.062);
    ball(head, hair, k * 0.291, 0.084, 0.103, 0.082, 0.163, 0.109).rotation.z = k * 0.228;
    if (index !== 2)
      ball(head, hair, k * 0.128, 0.171, 0.229, 0.163, 0.077, 0.076).rotation.z = -k * 0.425;
    ball(head, hair, k * 0.138, 0.089, 0.296, 0.058, 0.013, 0.013).rotation.z = k * 0.09;
    ball(eyes, eye, k * 0.129, 0, 0.313, 0.036, 0.054, 0.024).rotation.y = k * 0.351;
    dot(eyes, white, k * 0.129 - 0.008, 0.017, 0.334, 0.012);
    ball(
      head,
      index === 2 ? 0xc15a49 : 0xfb7464,
      k * 0.201,
      -0.065,
      0.269,
      0.057,
      0.029,
      0.017,
    ).rotation.y = k * 0.614;
    const leg = group(body, k * 0.102, 0.28),
      arm = group(body, k * 0.176, 0.539, 0);
    legs.push(leg);
    arms.push(arm);
    ball(leg, pants, 0, -0.072, 0, 0.086, 0.13, 0.09);
    ball(leg, 0x613728, 0, -0.206, 0.042, 0.094, 0.074, 0.134);
    post(leg, index === 0 ? gold : 0xaa5a3c, 0, -0.147, 0, 0.17, 0.092);
    ball(arm, shirt, 0, -0.078, 0, 0.085, 0.131, 0.084);
    post(arm, index === 0 ? navy : milk, 0, -0.163, 0, 0.167, 0.061);
    ball(arm, skin, 0, -0.227, 0.009, 0.075, 0.081, 0.073);
    dot(arm, skin, -k * 0.067, -0.21, 0.044, 0.033);
  }
  arc(head, eye, 0, index === 1 ? -0.092 : -0.053, 0.327, 0.037, 0.009, true);
  const hand = group(arms[0], 0, -0.233, 0.034);
  [keeper, chef, painter][index](head, coat, hand);
  for (const joint of [coat, eyes, ...legs, ...arms]) batch(joint);
  batch(head, [eyes]);
  function animate(t, walking, greeting, together=false) {
    const step = walking ? sin(12 * t) : 0;
    const pulse = sin(t * 3.06 + index);
    const wave = sin(t * 9.1);
    body.position.y = 0.045 * Math.abs(step) + 0.007 * pulse + (greeting ? 0.026 * Math.abs(wave) : 0);
    body.rotation.z = 0.045 * step;
    head.rotation.x = -0.364 + 0.029 * pulse + (greeting ? 0.042 * wave : 0);
    head.rotation.z = greeting ? 0.075 + 0.049 * wave : 0.031 * pulse;
    head.rotation.y = walking ? 0 : 0.115 * sin(1.42 * t + index);
    eyes.scale.y = (t + index * 0.93) % 4.128 > 3.99 ? 0.089 : 1;
    legs[0].rotation.x = -0.613 * step;
    legs[1].rotation.x = 0.613 * step;
    arms[0].rotation.z = -0.331;
    arms[0].rotation.x = -0.39 + 0.198 * step;
    hand.rotation.x = 0.391;
    arms[1].rotation.order = 'ZXY';
    arms[1].position.x = greeting ? 0.227 : 0.176;
    arms[1].rotation.z = greeting ? 1.839 + 0.341 * wave : 0.262;
    arms[1].rotation.x = greeting ? -0.313 : -0.107 - 0.565 * step;
    if(together){
      head.rotation.x=-.09+.052*pulse;
      if(index===0) arms[1].rotation.x=-.72+.05*pulse;
      else if(index===2) arms[0].rotation.x=-1.37+.28*pulse;
      else arms[1].rotation.x=-.7+.25*pulse;
    }
  }
  animate(0, false, false);
  return { root, animate };
}
