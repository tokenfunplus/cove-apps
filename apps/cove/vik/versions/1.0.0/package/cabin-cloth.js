import * as T from './three.js';
import { randomStream } from './valley.js';

function painted(width, height, draw) {
  const paper = document.createElement('canvas');
  paper.width = width;
  paper.height = height;
  draw(paper.getContext('2d'));
  const texture = new T.CanvasTexture(paper);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const bright = '#f9d99d',
  cream = '#ffeaba',
  ink = '#492e35';
export function kilim(craft, id) {
  const color = '#' + craft.red.toString(16).padStart(6, '0'),
    cool = '#' + craft.green.toString(16).padStart(6, '0');
  return painted(1024, 680, (g) => {
    function rect(x, y, w, h, c) {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    }
    function diamond(x, y, w, c) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x - w, y);
      g.lineTo(x, y - w);
      g.lineTo(x + w, y);
      g.lineTo(x, y + w);
      g.fill();
    }
    function snowflake(x, y, s, c) {
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        g.rotate((i * Math.PI) / 4);
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(0, -8);
        g.lineTo(14, -44);
        g.lineTo(0, -75);
        g.lineTo(-14, -44);
        g.fill();
        g.restore();
      }
      diamond(x, y, 14 * s, bright);
    }
    rect(0, 0, 1024, 680, ink);
    rect(7, 7, 1010, 666, color);
    rect(12, 12, 1000, 656, bright);
    rect(15, 15, 994, 650, cool);
    rect(55, 55, 914, 570, color);
    rect(64, 64, 896, 552, bright);
    rect(67, 67, 890, 546, ink);
    rect(74, 74, 876, 532, color);
    for (let i = 0; i <= 32; i++)
      for (const y of [35, 645]) {
        diamond(32 + i * 30, y, 14, bright);
        diamond(32 + i * 30, y, 8, color);
      }
    for (let i = 0; i < 19; i++)
      for (const x of [34, 990]) {
        diamond(x, 70 + i * 30, 14, bright);
        diamond(x, 70 + i * 30, 8, color);
      }
    for (const y of [115, 565])
      for (let i = 0; i <= 12; i++) {
        const x = 116 + i * 66;
        diamond(x, y, 24, cool);
        diamond(x, y, 18, cream);
        diamond(x, y, 11, color);
        diamond(x, y, 5, bright);
        if (i !== 12) {
          diamond(x + 33, y, 7, bright);
          diamond(x + 33, y - 20, 6, bright);
          diamond(x + 33, y + 20, 6, bright);
        }
      }
    if ([1, 10, 2, 15, 17].includes(id)) {
      for (const x of [175, 847]) {
        for (const y of [212, 340, 468]) {
          diamond(x, y, 66, cool);
          diamond(x, y, 59, cream);
          diamond(x, y, 52, ink);
          snowflake(x, y, 0.526, bright);
        }
      }
      g.save();
      g.translate(512, 340);
      g.scale(1.45, 1);
      for (const [w, c] of [
        [198, bright],
        [188, ink],
        [165, cream],
        [159, cool],
        [109, color],
        [98, ink],
      ])
        diamond(0, 0, w, c);
      snowflake(0, 0, 1.272, cream);
      g.restore();
      for (const x of [321, 703]) for (const y of [187, 493]) snowflake(x, y, 0.624, cream);
    } else if ([3, 4, 7, 13, 16].includes(id)) {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 6; i++) {
          const x = 163 + 140 * i,
            y = 210 + j * 130;
          diamond(x, y, 67, (i + j) % 2 ? ink : cool);
          diamond(x, y, 58, bright);
          diamond(x, y, 51, (i + j) % 2 ? cool : color);
          snowflake(x, y, 0.562, cream);
          if (j < 2 && i < 5) diamond(x + 70, y + 65, 31, bright);
        }
    } else {
      for (const x of [235, 512, 789]) {
        for (const y of [186, 494]) snowflake(x, y, 0.325, bright);
        diamond(x, 340, 144, ink);
        diamond(x, 340, 134, cream);
        diamond(x, 340, 128, cool);
        diamond(x, 340, 104, ink);
        diamond(x, 340, 96, color);
        snowflake(x, 340, 1.09, cream);
      }
      for (const x of [116, 374, 650, 908])
        for (const y of [217, 463]) {
          diamond(x, y, 39, bright);
          diamond(x, y, 30, cool);
          diamond(x, y, 15, cream);
          diamond(x, y, 9, color);
          for (const k of [-1, 1]) diamond(x, y + k * 49, 8, bright);
        }
    }
    const r = randomStream(id + 7117);
    for (let i = 0; i < 6000; i++)
      rect(r() * 1024, r() * 680, 2 + r() * 15, 1 + r() * 2, r() < 0.5 ? '#ffe8c529' : '#26131e20');
    for (let i = 0; i < 680; i += 4) rect(0, i, 1024, 1, '#21132640');
    for (let i = 0; i < 1024; i += 5) rect(i, 0, 1, 680, '#fff4d618');
  });
}
