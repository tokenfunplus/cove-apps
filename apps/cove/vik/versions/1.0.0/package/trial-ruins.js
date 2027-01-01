import { masonry, PI, tau, cos, sin } from './trial-stone.js';

export function monument(group, b, materials) {
  const { put, bar, end } = masonry(group, materials);
  const { region: i, stone: c, metal: g, glow: l } = b;
  const ash = [
    0x876853, 0x976b88, 0x49546e, 0x5b392f, 0x629cc9, 0xa75232, 0xffedcc, 0x4b3673, 0x8a5542, 0x476485,
  ][i];
  const dark = 0x28323f;
  function stud(x, y, z, r = 0.24) {
    put('cut', x, y, z, r, r * 1.59, r, l, 0, 0, 0, true);
  }
  function ring(x, y, z, r) {
    put('hoop', x, y, z, r, r, r, g);
  }
  function pillar(x, z, h, w = 1, col = c) {
    put('drum', x, h * 0.5 - 0.24, z, w, h + 0.48, w, col);
    for (const y of [0.23, 0.57, h - 0.26, h])
      put('drum', x, y, z, w * 1.35, 0.25, w * 1.35, y === 0.57 ? g : ash);
    for (const y of [1, h - 0.55]) put('drum', x, y, z, w * 1.05, 0.1, w * 1.05, g);
    for (let j = 0; j < 4; j++) stud(x, h - 0.83 - j * 0.34, z + w * 0.51, j === 0 ? 0.38 : 0.14);
  }
  function deck(x, y, z, w, d) {
    put('slab', x, y, z, w, 0.48, d, c);
    put('slab', x, y + 0.23, z, w + 0.26, 0.11, d + 0.27, g);
  }
  function span(x, z, y, r, thickness, count, from = 0, to = PI) {
    for (let j = 0; j < count; j++) {
      const angle = from + ((j + 0.5) * (to - from)) / count,
        X = x + r * cos(angle),
        Y = y + r * sin(angle);
      put(
        'slab',
        X,
        Y,
        z,
        thickness,
        ((r * (to - from)) / count) * 0.985,
        1.12,
        j % 4 === 0 ? ash : c,
        angle,
      );
      put('slab', X, Y, z + 0.56, thickness * 0.56, ((r * (to - from)) / count) * 0.92, 0.05, g, angle);
      if (j % 2 === 0) stud(X, Y, z + 0.64, 0.27);
    }
  }
  function pendant(x, y, z, h, s = 1) {
    bar(x, y, z, x, y - h, z, 0.049, g);
    put('bell', x, y - h, z, 0.57 * s, 0.57 * s, 0.57 * s, g);
    put('drum', x, y - h - 0.29 * s, z, 0.67 * s, 0.072, 0.67 * s, ash);
    stud(x, y - h - 0.43 * s, z, 0.17 * s);
  }
  function fin(x, y, z, s, rot, col) {
    put('cut', x, y, z, 0.53 * s, s * 2.8, 0.44 * s, col, rot);
    put('cut', x, y, z + 0.12 * s, 0.23 * s, s * 2.13, 0.25 * s, l, rot, 0, 0, true);
  }
  // Individual paving stones leave the natural ground visible through cracks.
  for (let j = 0; j < 52; j++) {
    const a = (tau * j) / 52,
      r = 7.45 + 0.13 * sin(14 * a);
    put('slab', sin(a) * r, -0.084, cos(a) * r, 0.81, 0.21, 1.1, j % 3 ? ash : c, 0, a);
    if (j % 2 === 0) put('cut', sin(a) * r, 0.043, cos(a) * r, 0.23, 0.049, 0.49, g, 0, a);
  }
  put('drum', 0, -0.1, 0, 3.51, 0.32, 3.51, c);
  put('hoop', 0, 0.066, 0, 3.22, 3.22, 1.21, g, 0, 0, -PI / 2);
  for (let j = 0; j < 22; j++) {
    const a = (j * tau) / 22;
    stud(1.32 * sin(a), 0.091, 1.32 * cos(a), 0.084);
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j < 13; j++) {
      const a = side * (0.68 + j * 0.189),
        s = 0.24 + (0.5 + 0.5 * sin(j * 36)) * 1.35;
      put('rock', 9.46 * sin(a), -0.27, 9.46 * cos(a), s * 1.45, s * 0.86, s, j % 2 ? c : ash, 0.1, j);
    }
  }
  switch (i) {
    case 0:
      // Carved lintels between the two halves of a mountain gate.
      for (const k of [-1, 1]) {
        pillar(k * 6, -6, 8.7, 1.96);
        pillar(k * 8.3, -3, 4.6, 1.09);
        for (let j = 0; j < 5; j++) {
          const x = k * (6.3 - j * 0.63);
          deck(x, 6.1 + j * 0.57, -6, 2.8, 2.05);
          pendant(x, 6 + j * 0.55, -4.98, 0.98 + j * 0.094);
        }
        put('cut', k * 6, 9.7, -6, 1.62, 4.1, 1.56, g);
      }
      span(0, -6.65, 7.9, 3.2, 1.04, 13);
      ring(0, 8.1, -6, 4.2);
      ring(0, 8.1, -6, 3.55);
      stud(0, 8, -6, 1.45);
      for (let j = 0; j < 6; j++)
        put('slab', 0, 11.43 + j * 0.36, -6, 7 - j * 0.99, 0.33, 1.47, j % 2 ? ash : c);
      break;
    case 1:
      // Twin half mirrors frame the island, one warm and one cool.
      for (const k of [-1, 1]) {
        pillar(k * 5.7, -6, 6.74, 0.91);
        span(k * 5.7, -6, 5.8, 3.74, 0.46, 18, k === 1 ? -PI / 2 : PI / 2, k === 1 ? PI / 2 : 1.5 * PI);
        for (let n = 0; n < 8; n++)
          pendant(k * (1.7 + n * 0.52), 6.3 + 0.54 * sin(n * 0.22), -5.9, 0.42 + 0.95 * (1 + cos(n)));
      }
      deck(0, 6.65, -6, 12.8, 1.2);
      for (let j = 0; j < 6; j++) {
        const width = 14.2 - j * 1.92;
        put('slab', 0, 7.05 + j * 0.45, -6, width, 0.58, 2.82, j % 2 ? c : ash);
        put('slab', 0, 6.86 + j * 0.45, -6, width + 0.43, 0.12, 3, g);
      }
      for (let j = 0; j < 14; j++) {
        const a = (tau * j) / 14;
        put(
          'orb',
          1.71 * sin(a),
          6.95 + 1.71 * cos(a),
          -4.33,
          0.82,
          2.11,
          0.4,
          j % 2 ? 0xffb1b2 : 0xffe3ce,
          -a,
        );
      }
      ring(0, 6.95, -4.08, 2.63);
      stud(0, 6.95, -4, 1.39);
      break;
    case 2:
      // Fluted bronze pipes rise at the same intervals as the cataracts.
      for (let j = -9; j <= 9; j++) {
        const x = j * 0.86,
          h = 4 + 7 * Math.pow(Math.cos(j * 0.42), 2) + 2.5 * (1 - Math.abs(j) / 9),
          z = -7.62 + 0.031 * j * j;
        put('drum', x, h / 2 - 0.1, z, 0.81, h + 0.3, 0.81, j % 2 ? c : ash);
        for (const y of [1, h - 1.5, h - 0.2, h]) put('drum', x, y, z, 0.89, 0.17, 0.9, g);
        put('slab', x, h - 0.82, z + 0.39, 0.41, 0.77, 0.07, dark);
        put('slab', x, h - 1.14, z + 0.43, 0.4, 0.11, 0.05, l, 0, 0, 0, true);
        pendant(x, 2.81, z + 0.67, 0.24 + ((0.3 * (j + 9)) % 1.4), 0.8);
      }
      deck(0, 2.92, -7.2, 14.2, 1.57);
      for (const k of [-1, 1]) bar(k * 7, 2.8, -5, k * 7, 0.1, -0.7, 0.29, g);
      break;
    case 3:
      for (const k of [-1, 1]) {
        pillar(k * 4, -6, 10.1, 0.94, ash);
        pillar(k * 7.4, -4, 4.2, 0.83, ash);
        bar(k * 7.4, 4, -4, k * 4, 8, -6, 0.41, ash);
        bar(k * 4, 6.1, -6, 0, 9, -6, 0.44, g);
        for (let j = 0; j < 7; j++)
          pendant(
            k * (4.11 + j * 0.56),
            7.94 - j * 0.37,
            -6 + j * 0.35,
            0.38 + 0.47 * Math.abs(cos(j)),
            0.82,
          );
      }
      deck(0, 9, -6, 10.3, 1.48);
      for (let j = 0; j < 8; j++) {
        const w = 11 - j * 1.18;
        put('slab', 0, 9.49 + j * 0.59, -6, w, 0.68, 3.25, j % 2 ? c : 0x263d42);
        put('slab', 0, 9.29 + j * 0.59, -6, w + 0.42, 0.11, 3.51, g);
      }
      pendant(0, 9, -6, 3.5, 5.66);
      for (let j = 0; j < 12; j++) stud(1.42 * sin((j * PI) / 6), 5.04, -6 + 1.42 * cos((j * PI) / 6), 0.31);
      fin(0, 14, -6, 1.65, 0, g);
      break;
    case 4:
      for (const k of [-1, 1]) {
        pillar(k * 5.92, -5.65, 5.66, 1.74);
        for (let j = 0; j < 6; j++) {
          const h = 4 + 3.1 * cos(j * 0.82);
          fin(k * (1 + j * 1.27), h * 0.61, -7 + 0.05 * j * j, h * 0.68, -k * 0.094 * j, 0x91dcff);
        }
        bar(k * 6, 6, -5.66, 0, 9.1, -5.67, 0.58, g);
      }
      for (let j = 0; j < 9; j++) deck(0, 0.39 + j * 0.48, -8.5 + j * 0.16, 9 - j * 0.75, 1.42);
      ring(0, 8.52, -5.64, 5.66);
      fin(0, 9.08, -5.65, 2.58, 0, 0xf3ffff);
      break;
    case 5:
      for (const k of [-1, 1]) {
        for (let j = 0; j < 11; j++) {
          const w = 2.23 - 0.09 * j;
          put('slab', k * 6.1, j + 0.13, -5.5, w, 0.957, w, j % 3 ? ash : c);
          put('slab', k * 6.1, j + 0.13, -4.36 - 0.043 * j, 0.63, 0.62, 0.16, g, PI / 4);
        }
        put('cone', k * 6.1, 11.41, -5.5, 1.79, 1.81, 1.79, g);
      }
      span(0, -6.6, 6.12, 4.52, 0.87, 36, 0, tau);
      ring(0, 6.12, -6, 7.67);
      for (let j = 0; j < 20; j++) {
        const a = (j * tau) / 20;
        put('cut', 3.35 * cos(a), 6.12 + 3.35 * sin(a), -6, 1.29, 0.37, 0.41, g, a);
      }
      put('orb', 0, 6.12, -6, 4.05, 4.05, 0.93, 0xffce51, 0, 0, 0, true);
      break;
    case 6:
      for (let j = -4; j <= 4; j++) {
        const a = 0.32 * j;
        pillar(8.25 * sin(a), -8.25 * cos(a), 5.9 + 0.41 * cos(j * 2), 1.08);
        if (j < 4)
          put('slab', 8.2 * sin(a + 0.16), 5.95, -8.2 * cos(a + 0.16), 2.83, 0.65, 1.12, 0, -a - 0.16);
      }
      for (let j = 0; j < 6; j++) {
        const w = 12.4 - j * 1.7;
        put('drum', 0, 6.5 + j * 0.46, -7, w, 0.61, w * 0.43, j % 2 ? g : c);
      }
      fin(0, 9.4, -7, 1.3, 0, g);
      for (const k of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const x = k * (3.5 + j * 1.44);
          put('bell', x, 1.6, -6.28, 1.52, 0.61, 1.52, g, PI);
          put('drum', x, 2.93, -6.28, 0.38, 2.17, 0.38, 0xb2fff1, 0, 0, 0, true);
        }
      break;
    case 7:
      for (const k of [-1, 1]) {
        pillar(k * 6, -6, 8, 1.4);
        fin(k * 6, 8, -6, 2.9, 0.19 * k, g);
        bar(k * 6, 5, -6, k * 2, 7.51, -6, 0.33, g);
      }
      for (let j = 0; j < 3; j++)
        put(
          'hoop',
          0,
          7.81,
          -6,
          12 - j * 1.39,
          12 - j * 1.39,
          8,
          j === 2 ? l : g,
          j * 0.8,
          j * 0.7,
          0.22 + j * 0.44,
          j === 2,
        );
      for (let j = 0; j < 32; j++) {
        const a = (tau * j) / 32;
        stud(5.7 * cos(a), 7.81 + 5.7 * sin(a), -5.8, j % 4 === 0 ? 0.65 : 0.18);
      }
      fin(0, 7.81, -6, 2.36, 0.42, 0x4d4fce);
      break;
    case 8:
      for (let j = 0; j < 15; j++) {
        const w = 5.37 - 0.174 * j;
        put('drum', 0, 0.4 + j * 0.84, -8.35, w, 0.86, w, j % 6 > 2 ? 0xa83e34 : 0xffdba0);
        if (j % 3 === 0) put('drum', 0, 0.19 + j * 0.84, -8.35, w + 0.26, 0.18, w + 0.26, ash);
        if (j % 4 === 0) put('slab', 0, 0.42 + j * 0.84, -8.35 + w * 0.5, 0.48, 0.66, 0.12, dark);
      }
      for (const y of [12.52, 14.91]) put('drum', 0, y, -8.35, 4.72, 0.44, 4.72, g);
      put('cone', 0, 15.83, -8.35, 5.25, 2.14, 5.25, c);
      put('orb', 0, 13.78, -8.35, 2.41, 2.41, 2.41, l, 0, 0, 0, true);
      for (let j = 0; j < 8; j++) {
        const a = (j * tau) / 8;
        pillar(1.98 * sin(a), -8.35 + 1.98 * cos(a), 14.65, 0.21);
      }
      for (const k of [-1, 1]) {
        pillar(k * 6.22, -5, 5.6, 0.95, ash);
        bar(k * 6, 5, -5, 0, 10, -7, 0.15, dark);
        for (let j = 0; j < 7; j++)
          put(
            'cone',
            k * (6 - j * 0.63),
            4.57 + j * 0.51,
            -5.04 - 0.2 * j,
            0.57,
            1.14,
            0.16,
            j % 2 ? g : 0xef6554,
            PI,
          );
      }
      break;
    case 9:
      for (let k = -9; k <= 9; k++) {
        const a = k * 0.144,
          h = 8 + 2.9 * cos(a * 1.66);
        put(
          'orb',
          h * 0.5 * sin(a),
          1 + h * 0.48 * cos(a),
          -7.73 - 0.75 * cos(a),
          2.25,
          h,
          1.5,
          k % 2 ? 0xef928c : 0xd07da0,
          -a,
        );
        const x = h * sin(a),
          y = 1 + h * cos(a);
        bar(0, 1, -7.4, x, y, -7.26, 0.117, g);
        stud(x, y, -7.27, 0.58);
      }
      ring(0, 5.4, -6.68, 6.8);
      put('orb', 0, 5.4, -6.6, 3.85, 3.85, 3.85, 0xf7ffe1, 0, 0, 0, true);
      for (const k of [-1, 1]) {
        for (let j = 0; j < 7; j++) {
          const x = k * (6.3 + 0.29 * j),
            y = 1.4 + 1.51 * cos(0.85 * j);
          put('bell', x, 0.5 * y, -5.63 + 0.4 * j, 0.94, y + 0.38, 0.94, j % 2 ? 0xee5b54 : 0xffb152, PI);
          stud(x, y, -5.63 + 0.4 * j, 0.35);
        }
      }
      break;
  }
  // A local border grows over the outside of the paving, leaving a clear
  // entrance, three readable controls, and room to dodge in the middle.
  const blooms = [
    0xffd46e, 0xff9fab, 0xb687ff, 0xff7454, 0xafedff, 0xfdd97b, 0xe58fc1, 0xc798ff, 0xff803c, 0xfcac81,
  ];
  const flower = blooms[i];
  const sample = (k) => 0.5 + 0.5 * sin(k * 31.17 + cos(k * 3.113) * 5.88 + i);
  for (let k = 0; k < 268; k++) {
    const a = k * 2.39996,
      r = 8.09 + sample(k) * 2.14;
    const x = sin(a) * r,
      z = cos(a) * r;
    if (z > 0 && Math.abs(x) < 2.59) continue;
    const s = (0.14 + 0.24 * sample(k * 7)) * (0.86 + 0.43 * sin(a * 7 + i));
    if (i === 4 || i === 7) {
      const angle = 0.45 * sin(a * 4);
      for (let j = -1; j <= 1; j++) {
        const h = s * (j === 0 ? 2.8 : 1.7);
        put(
          'cut',
          x + 0.14 * j,
          h * 0.29,
          z,
          0.49 * s,
          h,
          s * 0.39,
          j === 0 ? l : ash,
          angle - 0.35 * j,
          k * 0.37,
          0,
          j === 0,
        );
      }
    } else if (i === 9) {
      const color = k % 2 ? 0xff697a : 0x9e76f9;
      for (let j = -1; j <= 1; j++) {
        const h = s * (j === 0 ? 1.85 : 1.31);
        put('orb', x + j * s * 0.42, h * 0.38, z, s * 0.33, h, 0.43 * s, color, -0.47 * j);
        put('orb', x + j * s * 0.59, h * 0.78, z, s * 0.24, s * 0.24, s * 0.24, 0xffdbae, 0, 0, 0, true);
      }
    } else {
      for (let j = -1; j <= 1; j++) {
        const hue = i === 5 ? 0xe2a853 : k % 3 ? 0x639749 : 0x9eb837;
        put('cone', x + s * 0.18 * j, s * 0.33, z, s * 0.31, s * 1.46, s * 0.29, hue, j * 0.63, a);
      }
      if (k % 3 !== 1) {
        put('orb', x, s * 0.91, z, s * 0.54, 0.24 * s, s * 0.54, k % 3 ? flower : 0xffefc9, 0.3, a, 0, true);
        put('orb', x, s * 1.033, z, s * 0.17, 0.11 * s, s * 0.17, 0xffcf52, 0, 0, 0, true);
      }
    }
  }
  for (let k = 0; k < 16; k++) {
    const a = (tau * k) / 16;
    const x = sin(a),
      z = cos(a);
    put('slab', x * 6.87, 0.03, z * 6.87, 0.113, 0.028, 0.55, g, 0, a);
    put('cut', x * 6.39, 0.058, z * 6.39, 0.197, 0.026, 0.39, l, 0, a, 0, true);
  }
  // Cinches, luminous rivets and enamel trim follow each site’s palette.
  for (const side of [-1, 1]) {
    const z = -3.24,
      x = side * 8.18;
    if (i === 2 || i === 6 || i === 9) continue;
    const h = i === 8 ? 3.71 : 2.59;
    put('drum', x, h * 0.5, z, 0.14, h, 0.14, ash);
    stud(x, h, z, 0.28);
    bar(x - 0.66, h - 0.21, z, x + 0.66, h - 0.21, z, 0.078, g);
    const silk = [0xb8371c, 0x954661, 0x167da2, 0x8f211a, 0x355291, 0x28756d, 0x289299, 0x8b4977, 0xc74326][
      i
    ];
    for (let n = 0; n < 9; n++) {
      const y = h - 0.32 - n * 0.15;
      const sway = 0.15 * sin(n * 0.6 + side);
      put(
        'slab',
        x,
        y,
        z + sway,
        1.04 - Math.max(0, n - 5) * 0.21,
        0.165,
        0.12,
        n === 1 || n === 6 ? g : silk,
        0,
        0.011 * n,
        0.12,
      );
    }
    put('cut', x, h - 0.87, z + 0.19, 0.47, 0.64, 0.12, g);
    stud(x, h - 0.87, z + 0.27, 0.19);
  }
  end();
}
