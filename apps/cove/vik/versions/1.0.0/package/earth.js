import * as T from './three.js';
import { randomStream } from './valley.js';

// A tile of dry brush strokes and embedded slate. Bake once so the smallest
// flecks blend into the road colour as they recede into the distance.
export function scree() {
  const size = 1024,
    rand = randomStream(67794);
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = size;
  const c = sheet.getContext('2d');
  c.fillStyle = '#e6c58e';
  c.fillRect(0, 0, size, size);
  const swatches = ['#c79a6c', '#ae8660', '#f3d497', '#fff1c4', '#ecd4a0', '#d2b182', '#fce8b5', '#f3d399'];
  function fill(path, color, a = 1) {
    c.globalAlpha = a;
    c.beginPath();
    for (const [x, y] of path) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  // Re-draw strokes that overlap an edge at the other side of the tile.
  function print(x, y, w, h, a, paint) {
    const margin = 1.6 * Math.max(w, h);
    const ox = x < margin ? size : x > size - margin ? -size : 0;
    const oy = y < margin ? size : y > size - margin ? -size : 0;
    for (let i = 0; i <= (ox ? 1 : 0); i++)
      for (let j = 0; j <= (oy ? 1 : 0); j++) {
        c.setTransform(
          w * Math.cos(a),
          w * Math.sin(a),
          -h * Math.sin(a),
          h * Math.cos(a),
          x + ox * i,
          y + oy * j,
        );
        paint();
      }
  }
  for (let i = 0; i < 12500; i++) {
    const w = i < 400 ? 25 + rand() * 84 : 1.2 + 11 * rand() ** 3;
    const col = swatches[Math.floor(rand() * swatches.length)];
    const stroke = [
      [-1, 0],
      [-0.42, -0.8],
      [0.09, -0.53 - rand() * 0.5],
      [1, 0],
      [0.3, 0.51],
      [-0.22, 0.48 + rand() * 0.4],
    ];
    const a = 0.09 + rand() * (i < 400 ? 0.14 : 0.45);
    print(rand() * size, rand() * size, w, w * (0.21 + rand() * 0.52), rand() - 0.5, () =>
      fill(stroke, col, a),
    );
  }
  for (let i = 0; i < 272; i++) {
    const x = rand() * size,
      y = rand() * size;
    for (let j = 0; j < 4; j++) {
      const w = (j ? 1.7 : 3) + rand() ** 4 * (j ? 5 : 15);
      const v = rand(),
        rock = v < 0.17 ? '#a59382' : v < 0.42 ? '#c8aa87' : v < 0.73 ? '#e7cb9d' : '#f9e1ae';
      const shape = [
        [-1, -0.23],
        [-0.38, -0.88],
        [0.65, -0.7],
        [1, 0.01],
        [0.64, 0.64],
        [-0.45, 0.9],
      ];
      print(
        (x + rand() * 74) % size,
        (y + rand() * 74) % size,
        w,
        w * (0.44 + 0.41 * rand()),
        rand() * 2.2 - 1.1,
        () => {
          fill(
            shape.map(([x, y]) => [x + 0.08, y + 0.28]),
            '#795435',
            0.54,
          );
          fill(shape, rock);
          fill([shape[1], shape[2], [0.16, -0.36], [-0.8, 0.02], shape[0]], '#fff4cb', 0.78);
          fill([shape[3], shape[4], shape[5], [0.29, 0.24]], '#9b684e', 0.38);
        },
      );
    }
  }
  const t = new T.CanvasTexture(sheet);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
