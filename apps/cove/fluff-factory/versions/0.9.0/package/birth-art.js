import { personality } from './i18n.js';
import { printCopy } from './print-copy.js';

export const papers = {
  peach: ['#ef8973', '#ffe2c8', '#cc4d3b', '#b7e1d3', '#fae3b6'],
  mint: ['#71b9a7', '#d5efe0', '#286f60', '#ffc1ac', '#dbede3'],
  lilac: ['#b4a2dc', '#e6ddfa', '#725293', '#ffcd94', '#f3e1ef'],
};
const cocoa = '#553126',
  paper = '#fffbec';
const mono = '"SFMono-Regular", Menlo, monospace';

// Rounded brush lettering. Each glyph is set on its own slightly tilted baseline.
const lettering = [
  'M78 10Q60 17 16 20 M12 46L86 37 M6 71L91 58 M46 18L46 77Q46 92 62 92L79 90Q91 88 90 76',
  'M23 8L6 36L25 33M30 23L8 63L30 58M5 86L30 77 M38 31L93 24 M38 56L67 52 M51 40Q52 75 37 85 M69 7Q68 69 87 90Q94 96 96 77 M88 9L92 13 M87 42Q81 70 57 87',
  'M17 15L17 42L82 40L82 14 M49 6L49 86 M10 62L10 89L90 86L90 59',
  'M26 15Q21 34 10 42 M24 31L86 26 M51 6L51 88 M19 59L80 55 M6 90L94 86',
  'M13 10L26 21 M5 41L21 39L21 84L36 73 M40 16L90 13 M66 16L66 87 M67 50L89 48 M46 45L46 87 M36 88L94 86',
];

function header(g, lang, copy, dark, light) {
  g.save();
  g.lineCap = g.lineJoin = 'round';
  function sticker(text, x, y, width, face) {
    g.strokeStyle = '#fff';
    g.lineWidth = 19;
    g.strokeText(text, x, y, width);
    g.fillStyle = light;
    g.fillText(text, x, y + 7, width);
    g.fillStyle = face;
    g.fillText(text, x, y, width);
  }
  if (!['zh', 'ja', 'ko'].includes(lang)) {
    g.font = '670 98px ' + copy.font;
    sticker(copy.title, 600, 246, 736, cocoa);
  } else {
    g.font = (lang === 'ja' ? '700' : '900') + ' 120px ' + copy.font;
    [...copy.title].forEach((letter, i) => {
      g.save();
      g.translate(600 + (i - 2) * 139, 238 + [1, -5, 1, -4, 2][i]);
      g.rotate([-0.09, 0.025, -0.035, 0.055, -0.035][i]);
      const face = i === 2 ? dark : cocoa;
      if (lang === 'zh') {
        g.scale(1.17, 1.2);
        g.translate(-50, -49);
        const path = new Path2D(lettering[i]);
        for (const [color, y, size] of [
          ['#fff', 3, 25],
          [light, 6, 15],
          [face, 0, 11.6],
        ]) {
          g.strokeStyle = color;
          g.lineWidth = size;
          g.translate(0, y);
          g.stroke(path);
          g.translate(0, -y);
        }
      } else {
        sticker(letter, 0, 0, 125, face);
      }
      g.restore();
    });
  }
  g.restore();
}

function drawSketch(g, toy, copy) {
  // The starter rabbit has no hand-drawn source. Give it a separate factory mark.
  g.save();
  g.translate(222, 838);
  g.rotate(-0.14);
  g.shadowColor = '#79421e34';
  g.shadowBlur = 15;
  g.shadowOffsetY = 9;
  g.fillStyle = '#fffefa';
  g.fillRect(-111, -109, 222, 223);
  g.shadowColor = 'transparent';
  g.strokeStyle = '#6e9faf32';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let n = -91; n <= 96; n += 19) {
    g.moveTo(n, -109);
    g.lineTo(n, 114);
    g.moveTo(-111, n);
    g.lineTo(111, n);
  }
  g.stroke();
  g.save();
  g.rotate(0.07);
  g.fillStyle = '#ffd879d9';
  g.fillRect(-66, -121, 132, 34);
  g.restore();
  g.lineWidth = 4.2;
  g.strokeStyle = '#634035';
  const strokes = toy.strokes;
  if (strokes) {
    const pts = strokes.flat();
    const xs = pts.map((p) => p[0]),
      ys = pts.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs),
      h = Math.max(...ys) - Math.min(...ys);
    const cx = Math.min(...xs) + w / 2,
      cy = Math.min(...ys) + h / 2;
    const unit = Math.min(166 / w, 130 / h);
    for (const line of strokes) {
      g.beginPath();
      for (const [x, y] of line) g.lineTo((x - cx) * unit, (y - cy) * unit - 15);
      g.closePath();
      g.fillStyle = toy.color + '8c';
      g.fill('evenodd');
      g.stroke();
    }
  } else {
    const head = new Path2D(
      'M-52-23C-83-96-35-98-20-36Q0-42 20-36C35-98 83-96 52-23C96 50 25 52 0 52C-25 52-96 50-52-23Z'
    );
    g.fillStyle = toy.color;
    g.fill(head);
    g.stroke(head);
    g.stroke(new Path2D('M-27 4v4 M27 4v4 M-10 15Q0 24 10 15'));
  }
  g.fillStyle = cocoa;
  g.textAlign = 'center';
  g.font = '600 27px ' + copy.font;
  g.fillText(strokes ? copy.sketch : copy.original, 0, 83, 192);
  g.restore();
}

function seal(g, copy) {
  g.save();
  g.translate(969, 858);
  g.rotate(0.18);
  const ink = '#d84532';
  g.fillStyle = '#fff9e8f2';
  g.strokeStyle = ink;
  for (const r of [106, 92]) {
    g.beginPath();
    g.arc(0, 0, r, 0, 2 * Math.PI);
    if (r === 106) g.fill();
    g.lineWidth = r === 106 ? 7 : 2.5;
    g.stroke();
  }
  g.fillStyle = ink;
  g.fill(new Path2D('M0-25C-55-56-12-83 0-60C12-83 55-56 0-25Z'));
  g.font = '700 40px ' + copy.font;
  if (g.measureText(copy.hugTest).width > 164) g.font = '700 34px ' + copy.font;
  g.fillText(copy.hugTest, 0, 5, 164);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-61, 34);
  g.lineTo(61, 34);
  g.stroke();
  g.font = '650 27px ' + copy.font;
  g.fillText(copy.passed, 0, 57, 115);
  g.restore();
}

function patch(g, x, y, r, fill, tilt) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(r / 32, r / 32);
  const shape = new Path2D('M0-34Q3-10 12-7L32 0Q8 4 6 13L0 34Q-3 9-13 6L-32 0Q-7-5-5-16Z');
  g.fillStyle = fill;
  g.lineWidth = 3.7;
  g.strokeStyle = cocoa;
  g.fill(shape);
  g.stroke(shape);
  g.restore();
}

// A wide drawing can occupy only a fraction of the square portrait.
// Find the last solid row so its shadow stays beneath the actual plush.
function baseOf(photo) {
  const sample = document.createElement('canvas');
  sample.width = sample.height = 96;
  const ctx = sample.getContext('2d');
  ctx.drawImage(photo, 0, 0, 96, 96);
  const { data } = ctx.getImageData(0, 0, 96, 96);
  for (let i = data.length - 1; i >= 0; i -= 4) {
    if (data[i] > 100) return (1 + Math.floor(i / (96 * 4))) / 96;
  }
  return 1;
}

export function birthArt(toy, photo, { lang = 'en', theme = 'peach', owner = '' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.lang = lang;
  canvas.width = 1200;
  canvas.height = 1600;
  const g = canvas.getContext('2d');
  const copy = printCopy(lang);
  const sans = copy.font;
  const [bright, light, dark, contrast, soft] = papers[theme];
  const { serial, day, persona, reissued } = toy.birth;
  function word(value, x, y, size, weight = 550, color = cocoa, width = 988, font = sans) {
    g.fillStyle = color;
    g.font = weight + ' ' + size + 'px ' + font;
    const measured = g.measureText(value).width;
    if (measured > width)
      g.font = weight + ' ' + Math.max(24, Math.floor((size * width) / measured)) + 'px ' + font;
    g.fillText(value, x, y, width);
  }
  function rect(x, y, w, h, r, fill) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
  }
  function dash(path, color, w = 3, arr = [10, 13]) {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.setLineDash(arr);
    g.stroke(path);
    g.setLineDash([]);
  }
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = bright;
  g.fillRect(0, 0, 1200, 1600);
  g.fillStyle = '#fff7e76d';
  for (let x = 0; x < 1200; x += 64) g.fillRect(x, 0, 32, 1600);
  for (let y = 0; y < 1600; y += 64) g.fillRect(0, y, 1200, 32);
  g.shadowColor = '#7c341b56';
  g.shadowOffsetY = 12;
  g.shadowBlur = 24;
  rect(48, 48, 1104, 1504, 54, paper);
  g.shadowColor = 'transparent';
  g.shadowBlur = g.shadowOffsetY = 0;
  const frame = new Path2D();
  frame.roundRect(69, 69, 1062, 1462, 39);
  dash(frame, bright, 3.2, [12, 13]);
  g.textAlign = 'left';
  word(copy.factory.toUpperCase(), 117, 126, 34, 660, dark);
  g.textAlign = 'right';
  word('No. ' + serial, 1082, 126, 32, 650, cocoa, 430, mono);
  g.textAlign = 'center';
  header(g, lang, copy, dark, bright);
  word(copy.subtitle, 600, 346, 23, 580, dark);
  g.save();
  g.translate(600, 685);
  g.scale(1, 0.72);
  const halo = g.createRadialGradient(0, 0, 50, 0, 0, 450);
  halo.addColorStop(0, light);
  halo.addColorStop(0.65, light);
  halo.addColorStop(1, paper);
  g.fillStyle = halo;
  g.fillRect(-450, -450, 900, 900);
  g.restore();
  patch(g, 173, 242, 36, '#ffcf58', -0.18);
  patch(g, 1028, 225, 43, '#ffcf58', 0.15);
  patch(g, 1077, 280, 17, contrast, 0.1);
  patch(g, 222, 482, 27, contrast, 0.13);
  patch(g, 978, 596, 31, '#ffcf58', -0.19);
  patch(g, 1029, 538, 14, contrast, -0.08);
  g.save();
  g.translate(949, 460);
  g.rotate(0.23);
  g.fillStyle = '#f68372';
  const heart = new Path2D('M0 31C-71-9-29-54 0-22C19-59 73-19 0 31Z');
  g.fill(heart);
  g.strokeStyle = cocoa;
  g.lineWidth = 4;
  g.stroke(heart);
  g.restore();
  const side = 650,
    top = 360;
  g.save();
  g.translate(600, top + side * baseOf(photo) - 4);
  g.scale(1, 0.115);
  const shadow = g.createRadialGradient(0, 0, 0, 0, 0, 315);
  shadow.addColorStop(0, '#6e472c5a');
  shadow.addColorStop(1, '#6e472c00');
  g.fillStyle = shadow;
  g.fillRect(-317, -317, 634, 634);
  g.restore();
  g.shadowColor = '#60351c37';
  g.shadowBlur = 24;
  g.shadowOffsetY = 13;
  g.drawImage(photo, 600 - side / 2, top, side, side);
  g.shadowColor = 'transparent';
  g.shadowBlur = g.shadowOffsetY = 0;
  drawSketch(g, toy, copy);
  seal(g, copy);
  g.lineWidth = 5;
  g.strokeStyle = cocoa;
  g.stroke(new Path2D('M207 681C206 620 309 620 293 648C270 677 237 596 340 563M317 561L344 562L335 584'));
  const name = toy.name;
  g.font = '650 93px ' + sans;
  const length = Math.min(882, g.measureText(name).width + 67);
  g.lineWidth = 31;
  g.strokeStyle = contrast;
  g.beginPath();
  g.moveTo(600 - length / 2, 1095);
  g.quadraticCurveTo(610, 1083, 600 + length / 2, 1086);
  g.stroke();
  word(name, 600, 1065, 93, 670, cocoa, 842);
  dash(new Path2D('M121 1141H1079M121 1301H1079'), '#d5b594', 3, [8, 11]);
  dash(new Path2D('M450 1172V1272M797 1172V1272'), '#d5b594', 2.5, [6, 9]);
  const entries = [
    [277, reissued ? copy.registered : copy.born, day.replaceAll('-', '.')],
    [622, copy.personality, personality(persona, lang)],
    [927, copy.stuffing, toy.stuffing + '%'],
  ];
  for (const [x, title, value] of entries) {
    word(title, x, 1191, 29, 520, '#94664b', 262);
    word(value, x, 1247, 47, 620, cocoa, 298);
  }
  rect(114, 1335, 972, 117, 24, soft);
  g.save();
  g.translate(232, 1337);
  g.rotate(-0.06);
  rect(-100, -24, 200, 48, 9, dark);
  word(copy.note, 0, 1, 26, 625, paper, 177);
  g.restore();
  word(copy.notes[persona], 600, 1404, 41, 580, cocoa, 908);
  if (owner.trim()) word(copy.owner + '  ' + owner.trim(), 600, 1492, 30, 560, dark, 825);
  else word(copy.motto, 600, 1492, 29, 560, dark, 866);
  return canvas;
}
