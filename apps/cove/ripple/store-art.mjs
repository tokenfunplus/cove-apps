// Rebuild the storefront cover with the same pigment simulation and silk renderer as the app.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { webpDimensions } from '../../../scripts/webp.mjs';

const version = '1.1.0';
const source = join(import.meta.dirname, 'versions', version, 'package');
const output = join(import.meta.dirname, '../../../.artifacts/app-media/cove/ripple', version);
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--disable-background-networking'],
});
try {
  const page = await browser.newPage({ offline: true });
  await page.route('**/*', (route) => route.abort());
  for (const name of ['calendar', 'lacquer', 'recipe', 'print', 'objects']) {
    await page.addScriptTag({ path: join(source, name + '.js') });
  }

  const { data, thumbnail } = await page.evaluate(paint);
  const bytes = Buffer.from(data.split(',')[1], 'base64');
  const { width, height } = await webpDimensions(bytes);
  await mkdir(output, { recursive: true });
  const file = join(output, 'cover.webp');
  await writeFile(file, bytes);
  await writeFile(join(output, 'cover-small.png'), Buffer.from(thumbnail.split(',')[1], 'base64'));
  console.log(`${file} (${width} x ${height}, ${bytes.length} bytes)`);
} finally {
  await browser.close();
}

async function paint() {
  const width = 3840,
    height = 2160;
  const scale = width / 1600;
  const canvas = RipplePrint.canvas(width, height);
  const c = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  c.scale(scale, scale);

  let seed = 80025;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function wash(gradient, ...colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function flood(color) {
    c.fillStyle = color;
    c.fillRect(0, 0, 1600, 900);
  }

  // Fragments of torn gold, speckled in and around the print.
  const piece = new Path2D('M-0.8 0 L0.5 -0.52 L0.43 0 L0.72 0.3 L0.39 1 L-0.27 0.4 Z');
  function flake(g, x, y, size, angle) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(size, size * (0.67 + Math.cos(x) * 0.3));
    g.fill(piece);
    g.restore();
  }

  function paper() {
    flood(
      wash(c.createLinearGradient(300, -40, 890, 1120), '#f5ebd7', '#fff4e2', '#ead6b8', '#be9c79'),
    );
    c.save();
    c.translate(14, -40);
    c.rotate(1.092);
    c.fillStyle = wash(
      c.createLinearGradient(0, 120, 590, -42),
      '#225152',
      '#1e4847',
      '#133a32',
      '#537169',
      '#0e3837',
    );
    c.shadowColor = '#4524118a';
    c.shadowBlur = 8;
    c.shadowOffsetX = 4;
    c.fillRect(-20, 0, 1800, 800);
    c.shadowColor = 'transparent';
    for (const y of [5, 14, 18, 21]) {
      c.fillStyle = '#ddbb76aa';
      c.fillRect(-18, y, 1700, y === 14 ? 2.6 : 0.9);
    }
    c.clip(new Path2D('M-20 30H1790V800H-20Z'));
    c.strokeStyle = '#f4dc931e';
    c.lineWidth = 0.95;
    for (let j = 0; j < 22; j++) {
      for (let i = -1; i < 28; i++) {
        for (let r = 3; r <= 32; r += 5.7) {
          c.beginPath();
          c.arc(i * 64 + (j % 2) * 32, 46 + 24 * j, r, Math.PI, 2 * Math.PI);
          c.stroke();
        }
      }
    }
    c.restore();
    for (let i = 0; i < 110000; i++) {
      const x = random() * 1600,
        y = random() * 900;
      const t = random() * Math.PI;
      const r = 1 + random() ** 7 * 17;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + 0.48 * r * Math.cos(t),
        y + 0.5 * r * Math.sin(t),
        x + r * Math.cos(t + 0.22),
        y + r * Math.sin(t + 0.22),
      );
      c.strokeStyle = random() > 0.4 ? '#ffffdf28' : '#79461110';
      c.lineWidth = 0.25 + random() ** 2 * 0.92;
      c.stroke();
    }
  }

  // Curl one drop of foil through each seasonal bath. Supersample the silk
  // before placing both fans so the texture follows the angle of each mount.
  function fan(season, cx, cy, size, angle, turns, seal) {
    const s = 3;
    const bath = {
      w: 1000 * s,
      h: 680 * s,
      colors: RippleCalendar.edition(season).colors,
      seed: 51,
      palette: -2,
    };
    const engine = Recipe.create(bath);
    engine.drop(380 * s, 321 * s, 49 * s, 4);
    engine.advance(2, false);
    let x = 270 * s,
      y = 353 * s;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI + i * 0.191;
      const u = (380 + 115 * Math.cos(a)) * s,
        v = (315 + 115 * Math.sin(a)) * s;
      engine.stroke(x, y, u, v, 'swirl', false);
      if (i % 2 === 0) engine.advance(1, false);
      x = u;
      y = v;
    }
    engine.advance(40);
    const dip = {
      x: 353 * s,
      y: 358 * s,
      size: 530 * s,
      turns: Array.from({ length: 101 }, (_, i) => Math.round(turns * Math.min(1, i / 57))),
    };
    const pat = RipplePrint.transfer(engine.canvas, dip, bath, 2300);

    const g = pat.dest.getContext('2d');
    g.fillStyle = wash(
      g.createLinearGradient(100, 940, 1520, 2010),
      '#f6d282',
      '#bc7e39',
      '#ffe69b',
      '#f7e9bf',
      '#d69d41',
      '#ac6025',
      '#ffebbf',
    );

    for (let i = 0; i < 4300; i++) {
      const a = random() * Math.PI * 2;
      const r = random() * 1098;
      const x = 1150 + Math.cos(a) * r,
        y = 1150 + Math.sin(a) * r;
      const v = Math.sin(0.015 * x + Math.sin(y * 0.014)) + Math.sin(y * 0.011);
      if (random() > 0.16 && v < 0.88) continue;
      const q = 1.1 + 13 * random() ** 5;
      flake(g, x, y, q * 1.21, 0.85 * r);
    }
    const layer = RipplePrint.canvas(width, height);
    const art = layer.getContext('2d');
    art.scale(scale, scale);
    art.translate(cx, cy);
    art.rotate(angle);
    art.scale(size, size);
    art.translate(-500, -448);
    RippleArt.draw(art, 'fan', pat.dest, seal, -0.32, season);

    // The backing shadow follows the scallops and the braided tassel.
    c.save();
    c.shadowBlur = scale * 20;
    c.shadowOffsetX = scale * 21;
    c.shadowOffsetY = scale * 30;
    c.shadowColor = '#44271254';
    c.drawImage(layer, 0, 0, 1600, 900);
    c.restore();
  }

  // Soft bamboo silhouettes in the raking light.
  function shadows() {
    const layer = RipplePrint.canvas(1600, 900);
    const b = layer.getContext('2d');
    const blade = new Path2D('M0 0 Q3 -3 20 -6 Q55 -12 100 12 Q75 5 48 6 Q16 8 0 0');
    function leaf(x, y, angle, size, turn = 1) {
      b.save();
      b.translate(x, y);
      b.rotate(angle);
      b.scale(size, size * turn);
      b.fill(blade);
      b.restore();
    }
    b.lineWidth = 5;
    b.stroke(new Path2D('M1465 -80 Q1590 1 1635 199 M1550 -13 Q1400 81 1330 128'));
    leaf(1528, 2, -0.22, 2.3);
    leaf(1528, 2, 0.5, 1.84);
    leaf(1542, 2, 2.3, 1.98, -0.75);
    b.stroke(new Path2D('M1280 -50 Q1300 74 1490 259 Q1550 324 1560 419 M1310 34 Q1265 162 1165 222'));
    leaf(1312, 29, 2.6, 2.2);
    leaf(1315, 41, 2, 1.8, -1);
    leaf(1340, 95, 1.5, 2.8);
    leaf(1422, 186, 0.02, 2.9);
    leaf(1422, 187, 0.4, 1.8);
    leaf(1420, 184, 1.72, 2.15, -1);
    leaf(1420, 184, 1.28, 2.5, -1);
    leaf(1556, 394, 2.05, 1.9);
    leaf(1551, 386, 1.6, 2.35, -1);
    leaf(1558, 397, 1.18, 1.86);
    leaf(1170, 218, 1.88, 1.81, -1);
    leaf(1176, 212, 2.53, 1.75);
    leaf(1173, 214, 2.92, 1.62);
    leaf(68, 3, 0.37, 2.6);
    leaf(67, 0, 0.86, 3.2);
    leaf(61, 1, 1.39, 2.7, -1);
    leaf(58, 12, 2.14, 1.7);
    c.save();
    c.globalAlpha = 0.22;
    c.filter = 'blur(' + scale * 6.6 + 'px)';
    c.drawImage(layer, 26, -34);
    c.restore();
  }

  function grain() {
    const frame = c.getImageData(0, 0, width, height);
    const pixels = frame.data;
    for (let j = 0; j < pixels.length; j += 4) {
      const speck = (random() + random() + random() - 1.5) * 8.5;
      for (let k = 0; k < 3; k++) pixels[j + k] += speck;
    }
    c.putImageData(frame, 0, 0);
  }

  paper();
  // Spring Equinox (crabapple) and Summer Solstice (lotus).
  fan(3, 1097, 365, 0.784, 0.808, 138, '\u68e0');
  fan(9, 493, 376, 0.833, -0.906, 0, '\u8377');

  // A few flecks of the foil carried onto the paper.
  c.fillStyle = wash(
    c.createLinearGradient(1100, 754, 1540, 540),
    '#c99743',
    '#edc06a',
    '#ab6522',
    '#ffe297',
    '#dca04b',
  );
  for (let i = 0; i < 280; i++) {
    const a = random() * 2 * Math.PI;
    const r = 225 * random() ** 2;
    const x = 1325 + Math.cos(a) * r,
      y = 764 + Math.sin(a) * r * 0.66;
    if (x < 1180 || x > 1510) continue;
    const angle = random() * 4;
    flake(c, x, y, 0.4 + random() ** 9 * 8, angle);
  }
  shadows();
  c.save();
  c.globalCompositeOperation = 'multiply';
  flood(
    wash(
      c.createLinearGradient(530, 90, 975, 984),
      '#8e8a6a60',
      '#e8d7ba79',
      '#fff',
      '#fff',
      '#fffcf4',
      '#c3a2833c',
      '#f8dec469',
      '#fffdf5',
      '#b2baac66',
    ),
  );
  c.restore();
  grain();
  const thumb = RipplePrint.canvas(768, 432);
  const reduced = await createImageBitmap(canvas, {
    resizeWidth: thumb.width,
    resizeHeight: thumb.height,
    resizeQuality: 'high',
  });
  thumb.getContext('2d').drawImage(reduced, 0, 0);
  reduced.close();
  return { data: canvas.toDataURL('image/webp', 0.89), thumbnail: thumb.toDataURL('image/png') };
}
