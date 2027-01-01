// One hand-painted atlas. Each square occupies a single 512px quadrant. All
// paint comes from a local seed, including the lichen and the dappled coats.
import * as T from './three.js';
import { randomStream } from './valley.js';

export function paintAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const p = canvas.getContext('2d'),
    r = randomStream(1731);
  const pick = (colors) => colors[Math.floor(colors.length * r())];
  function mark(c, ...points) {
    p.fillStyle = c;
    p.beginPath();
    for (let i = 0; i < points.length; i += 2) p.lineTo(points[i], points[i + 1]);
    p.fill();
  }
  function fleck(c, x, y, w, h) {
    mark(
      c,
      x - w,
      y,
      x + w * 0.1,
      y - h,
      x + w,
      y - h * 0.27,
      x + w * 0.45,
      y + h,
      x - w * 0.6,
      y + h * 0.54,
    );
  }
  function wash(x, y, width, height, a, b) {
    const grad = p.createLinearGradient(x, y, x, y + height);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    p.fillStyle = grad;
    p.fillRect(x, y, width, height);
  }
  function cell(x, y, draw) {
    p.save();
    p.translate(x, y);
    p.beginPath();
    p.rect(0, 0, 512, 512);
    p.clip();
    draw();
    p.restore();
  }
  cell(0, 0, () => {
    p.fillStyle = '#3a2a2a';
    p.fillRect(0, 0, 512, 512);
    for (let line = 0; line < 8; line++) {
      const y = line * 64;
      const shade = pick(['#927763', '#856f68', '#987862', '#af9072']);
      wash(0, y, 512, 60, shade, pick(['#ecceb1', '#dfc5a6', '#eed4b7', '#f9dfb3']));
      const knot = 24 + 420 * r(),
        ky = y + 25 + r() * 8;
      for (let k = 0; k < 160; k++) {
        const x = 512 * r(),
          row = y + 5 + r() * 53;
        const w = 10 + r() * 180,
          color = pick(['#58211935', '#260c1719', '#41272725', '#f8e7ac42', '#fff1d72e']);
        const ripple = (v) =>
          row +
          Math.sin(v * 0.014 + row * 0.1) * 2 +
          11 * Math.exp(-((v - knot) ** 2) / 750) * (row < ky ? -1 : 1) * Math.exp(-((ky - row) ** 2) / 220);
        mark(
          color,
          x - w,
          ripple(x - w),
          x - w * 0.5,
          ripple(x - w * 0.5),
          x,
          ripple(x),
          x + w * 0.5,
          ripple(x + w * 0.5),
          x + w,
          ripple(x + w),
          x + w * 0.5,
          ripple(x + w * 0.5) + r() * 2,
          x,
          ripple(x) + r() * 4,
          x - w * 0.5,
          ripple(x - w * 0.5) + r() * 2,
        );
      }
      fleck('#8d614a', knot, ky, 23, 6);
      fleck('#553b35', knot + 1, ky, 13, 3);
      fleck('#feefdd9c', knot, ky + 6, 17, 1.6);
      mark('#fff1c9ac', 0, y + 56, 512, y + 58, 512, y + 60, 0, y + 60);
      mark('#34222755', 0, y, 512, y, 512, y + 7, 0, y + 3);
      for (let k = 0; k < 8; k++) {
        const x = r() * 512;
        mark('#291b2388', x, y + 60, x - 1, y + 55, x - 43 * r(), y + 54 - r() * 7, x + 2, y + 60);
      }
    }
  });
  cell(512, 0, () => {
    p.fillStyle = '#938371';
    p.fillRect(0, 0, 512, 512);
    const palette = [
      '#b7ac9f',
      '#c5b5a1',
      '#e0ceb0',
      '#ede4d4',
      '#d4c6bc',
      '#dbd3c9',
      '#f7ece1',
      '#c4bcb5',
      '#c9c6c7',
    ];
    for (let y = -6; y < 512;) {
      const h = 18 + r() * 17;
      for (let x = -r() * 35; x < 512;) {
        const w = 18 + r() * 39;
        const a = 1 + r() * 3,
          b = 1 + r() * 4,
          c = 1 + r() * 5,
          d = 1 + r() * 5;
        const points = [
          x + a,
          y + 1,
          x + w - b,
          y + 1,
          x + w - 1,
          y + b,
          x + w - 0.5,
          y + h - c,
          x + w - c,
          y + h - 1,
          x + d,
          y + h - 1,
          x + 0.5,
          y + h - d,
          x,
          y + a,
        ];
        mark(pick(palette), ...points);
        mark('#fffbdfae', x + a, y + 1, x + w - b, y + 1, x + w - 3, y + 2, x + 6, y + 4, x, y + h * 0.6);
        mark(
          '#68535b54',
          x + 1,
          y + h - d,
          x + w * 0.5,
          y + h - 4,
          x + w - 2,
          y + h - 5,
          x + w - 1,
          y + h - c,
          x + w - c,
          y + h - 1,
          x + d,
          y + h - 1,
        );
        for (let i = 0; i < 8; i++)
          fleck(pick(['#fffdd530', '#91755d2f', '#80738933']), x + w * r(), y + r() * h, r() * 9, r() * 6);
        x += w;
      }
      y += h;
    }
  });
  // Reserve the last strip of the masonry quadrant for close-range finishes.
  // Keep a separate seed here so the coats and slate never change with it.
  cell(512, 384, () => {
    const ink = randomStream(85521);
    wash(0, 0, 161, 128, '#ffebd4', '#b0a59e');
    for (let k = 0; k < 183; k++) {
      const x = ink() * 160,
        y = ink() * 124;
      const radius = 2 + ink() * 19;
      fleck(k % 3 ? '#58463519' : '#fffde842', x, y, radius, 0.62 * radius * ink());
    }
    mark('#613e2730', 11, 37, 61, 11, 43, 32, 43, 41, 17, 54);
    mark('#fff6cd54', 8, 28, 43, 12, 25, 15, 18, 21, 6, 22);
    mark('#806b5533', 12, 101, 55, 90, 89, 85, 125, 66, 101, 91, 48, 113);
    for (let k = 0; k < 45; k++) {
      const x = 9 + ink() * 139,
        y = ink() * 119;
      fleck(k % 3 ? '#713a2955' : '#fff6d6b2', x, y, ink() * 3, ink() * 2);
    }
    // A cool reflected ridge and its sunlit cloud bank, viewed through old
    // panes of glass. The interior stays dark below the sill.
    wash(160, 0, 161, 128, '#34546f', '#bad9cb');
    mark('#b5c9d1', 167, 40, 194, 36, 205, 25, 225, 22, 234, 14, 255, 14, 276, 21, 292, 33, 316, 38);
    mark('#e3dad2', 195, 34, 215, 29, 222, 25, 234, 26, 250, 18, 268, 24, 251, 21, 234, 32);
    mark('#495974', 160, 71, 160, 38, 188, 53, 199, 47, 231, 62, 265, 45, 278, 47, 308, 26, 320, 32, 320, 93);
    mark('#243443', 160, 63, 212, 73, 260, 53, 282, 60, 314, 46, 320, 50, 320, 128, 160, 128);
    for (let i = 0; i < 15; i++) {
      const x = 165 + i * 10;
      const y = 76 + Math.sin(i * 0.4) * 12;
      const h = 12 + ink() * 12;
      mark('#1d303a', x - 9, y, x, y - h, x + 9, y);
    }
    wash(160, 58, 161, 70, '#08141900', '#0c2028ea');
    for (const i of [201, 228, 289, 305])
      mark('#c9f5f937', i, 0, i + 6 + ink() * 16, 0, i - 28, 67, i - 33, 61);
    for (let k = 0; k < 25; k++) fleck('#bcd5df49', 164 + ink() * 141, 14 + ink() * 58, ink() * 5, 0.81);
    // Tapestry weave for the rug and the carved bands over the gallery.
    p.save();
    p.beginPath();
    p.rect(320, 0, 192, 128);
    p.clip();
    p.fillStyle = '#bd7957';
    p.fillRect(320, 0, 192, 128);
    for (const y of [15, 24, 106, 113]) {
      p.fillStyle = '#fae8b5';
      p.fillRect(320, y, 192, 4);
    }
    for (let j = -1; j < 5; j++) {
      const cx = 345 + 48 * j;
      mark('#604238', cx - 24, 63, cx, 26, cx + 24, 63, cx, 104);
      mark('#e5b975', cx - 20, 63, cx, 31, cx + 20, 63, cx, 98);
      mark(
        '#f7efd0',
        cx - 21,
        63,
        cx - 4,
        56,
        cx,
        38,
        cx + 4,
        56,
        cx + 21,
        63,
        cx + 4,
        71,
        cx,
        89,
        cx - 4,
        71,
      );
      fleck('#815343', cx, 63, 5, 10);
    }
    for (let i = 0; i < 192; i += 3) {
      p.fillStyle = i % 2 ? '#fff4ba31' : '#281f1624';
      p.fillRect(i + 320, 0, 1, 128);
    }
    p.restore();
  });
  cell(0, 512, () => {
    p.fillStyle = '#524449';
    p.fillRect(0, 0, 512, 512);
    const slate = ['#b3a798', '#847e83', '#9b9eab', '#b5b6b6', '#c9c7c0', '#d3c8ab', '#c2b9ad', '#90857a'];
    for (let row = 0; row < 16; row++) {
      const y = row * 32;
      for (let x = -r() * 19; x < 512;) {
        const w = 18 + r() * 28,
          h = 29 - r() * 3;
        mark(
          pick(slate),
          x,
          y,
          x + w - 1,
          y,
          x + w - 2,
          y + h - 2,
          x + w - 5,
          y + h,
          x + 4,
          y + h + r() * 2,
          x + 1,
          y + h - 1,
        );
        mark('#fff8e16b', x + 2, y + h - 1, x + w - 2, y + h - 6, x + w - 4, y + h, x + 3, y + h + 1);
        mark('#2e242f66', x, y, x + w, y, x + w - 1, y + r() * 9, x + 2, y + r() * 7);
        for (let k = 0; k < 6; k++)
          fleck(
            k % 2 ? '#eee7d240' : '#27213933',
            x + w * r(),
            y + 6 + (h - 8) * r(),
            3 + r() * 7,
            1 + r() * 3,
          );
        x += w;
      }
    }
    for (let i = 0; i < 53; i++) {
      const x = r() * 512,
        y = r() * 512;
      for (let k = 0; k < 32; k++) {
        const dx = x + r() * 37,
          dy = y + Math.sin(dx * 0.12) * 7 + r() * 14;
        fleck(
          pick(['#6f762db3', '#9c9a2fce', '#d0bf4c9c', '#614e396b', '#ddd0768c']),
          dx,
          dy,
          r() * 11,
          r() * 6,
        );
      }
    }
  });
  cell(512, 512, () => {
    p.fillStyle = '#fff9ec';
    p.fillRect(0, 0, 512, 512);
    // Keep a broad white stripe from the withers to the belly.
    const patch = (x, y, w, h) => {
      const path = [];
      for (let i = 0; i < 82; i++) {
        const a = (i * Math.PI) / 41;
        const m = 0.975 + 0.024 * Math.sin(11 * a) + 0.06 * Math.sin(5 * a + 0.45) + r() * 0.058;
        path.push(x + m * w * Math.sin(a), y + m * h * Math.cos(a));
      }
      mark('#a55229', ...path);
    };
    patch(240, 32, 115, 85);
    patch(350, 95, 65, 55);
    patch(132, 89, 44, 62);
    patch(236, 178, 61, 43);
    patch(305, 237, 88, 72);
    patch(145, 267, 58, 88);
    patch(203, 245, 71, 87);
    patch(108, 205, 18, 14);
    patch(334, 311, 40, 27);
    patch(242, 493, 130, 110);
    patch(130, 421, 32, 44);
    patch(382, 449, 28, 39);
    patch(330, 394, 29, 45);
    patch(397, 302, 9, 15);
    for (let i = 0; i < 4200; i++) {
      const x = r() * 512,
        y = r() * 512;
      fleck(i % 2 ? '#f9c48819' : '#5131280f', x, y, 1 + r() * 2, 1 + r() * 6);
    }
    wash(0, 0, 512, 512, '#ffffff09', '#57160719');
  });
  // A broken edge on the paint keeps the brush strokes visible on oblique
  // surfaces, without an extra noise sample per rendered pixel.
  const image = p.getImageData(0, 0, 1024, 1024);
  const pix = image.data;
  for (let i = 0; i < pix.length; i += 4) {
    const g = (r() - 0.5) * 19;
    pix[i] += g;
    pix[i + 1] += g;
    pix[i + 2] += g * 0.92;
  }
  p.putImageData(image, 0, 0);
  p.fillStyle = '#fff';
  p.fillRect(504, 504, 16, 16);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
