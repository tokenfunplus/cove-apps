import { printCopy } from './print-copy.js';

const greetings = {
  en: ['Bath Day!', 'Soaked', 'All sudsy', 'FLUFF', 'Freshly fluffed and ready for hugs!', 'Bath No.'],
  zh: ['泡泡澡日记', '湿漉漉', '泡泡头', '蓬松度', '洗好啦，现在是香香的小毛球！', '洗澡次数'],
  ja: [
    'おふろ日記',
    'びしょぬれ',
    'あわあわ',
    'ふわふわ度',
    'ふわふわになったよ。ぎゅっとしてね！',
    'おふろ回数',
  ],
  ko: ['목욕 일기', '흠뻑', '거품 가득', '폭신함', '보송보송해졌어요. 꼭 안아 주세요!', '목욕 횟수'],
};
// Alternate the tile and paper colors on each visit, including repeat prints.
const palettes = [
  ['#6bc3b6', '#bdeee2', '#166f6a', '#fffccf'],
  ['#eb918f', '#ffdad5', '#a14257', '#fff1ce'],
  ['#a89bd6', '#dfdcff', '#655299', '#ffe6d9'],
];
const paper = '#fffbee',
  brown = '#573626',
  coral = '#df5844',
  honey = '#ffd066';
const tau = Math.PI * 2;

function bubble(g, x, y, r) {
  const film = g.createLinearGradient(x, y - r, x, y + r);
  film.addColorStop(0, '#fffffff0');
  film.addColorStop(0.45, '#ffffff29');
  film.addColorStop(0.82, '#aadaff91');
  film.addColorStop(1, '#ffeaf6');
  g.fillStyle = film;
  g.strokeStyle = '#ffffffdc';
  g.lineWidth = Math.min(5, r * 0.11);
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
  g.stroke();
  for (const [start, end, col] of [
    [3.46, 4.49, 'white'],
    [0.5, 1.5, '#fff0d8'],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = 0.135 * r;
    g.beginPath();
    g.arc(x, y, r * 0.72, start, end);
    g.stroke();
  }
}

function sparkle(g, x, y, scale, tilt) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(scale, scale);
  const star = new Path2D('M0-38Q6-6 32 0Q6 5 0 38Q-5 5-32 0Q-5-5 0-38Z');
  g.fillStyle = honey;
  g.strokeStyle = paper;
  g.lineWidth = 14;
  g.stroke(star);
  g.fill(star);
  g.strokeStyle = brown;
  g.lineWidth = 4;
  g.stroke(star);
  g.restore();
}

function duck(g, x, y) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.11);
  const body = new Path2D(
    'M-64 3C-130-83 14-124 4-23C15-16 49-7 72-28C97 41 44 73-5 69C-76 70-98 29-64 3Z'
  );
  const bill = new Path2D('M-93-41Q-99-34-111-34Q-118-19-95-17Q-85-11-75-21Q-74-36-93-41Z');
  for (const outline of [true, false]) {
    g.strokeStyle = outline ? paper : brown;
    g.lineWidth = outline ? 23 : 6;
    for (const path of [body, bill]) {
      g.fillStyle = path === bill ? '#ff8953' : '#ffce45';
      g.fill(path);
      g.stroke(path);
    }
  }
  g.fillStyle = '#f6ad37';
  g.fill(new Path2D('M-65 37Q11 76 69 19C44 82-42 74-65 37Z'));
  g.strokeStyle = '#c4792b';
  g.lineWidth = 5;
  g.stroke(new Path2D('M-11 21Q11 51 40 21'));
  g.fillStyle = brown;
  g.beginPath();
  g.arc(-62, -40, 7, 0, tau);
  g.fill();
  g.fillStyle = '#ff955f';
  g.beginPath();
  g.ellipse(-40, -19, 12, 7, 0, 0, tau);
  g.fill();
  g.strokeStyle = '#fff0ad';
  g.lineWidth = 8;
  g.stroke(new Path2D('M-54-66Q-39-73-29-64'));
  g.restore();
}

function tape(g, x, y, angle, color) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(-73, -24);
  for (let n = 0; n < 8; n++) g.lineTo(n % 2 ? -73 : -64, n * 6 - 18);
  g.lineTo(73, 24);
  for (let n = 0; n < 8; n++) g.lineTo(n % 2 ? 73 : 64, 18 - n * 6);
  g.closePath();
  g.clip();
  g.fillStyle = color;
  g.fillRect(-74, -25, 148, 50);
  g.fillStyle = '#fff8da80';
  for (let i = -78; i < 80; i += 24) g.fillRect(i, -24, 12, 48);
  for (let i = -24; i < 24; i += 24) g.fillRect(-74, i, 148, 12);
  g.restore();
}

export function bathCard(toy, photos, lang = 'en') {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  canvas.lang = lang;
  const g = canvas.getContext('2d');
  const { font, factory } = printCopy(lang);
  const [title, wet, suds, stamp, caption, count] = Object.hasOwn(greetings, lang)
    ? greetings[lang]
    : greetings.en;
  const visits = Math.max(1, toy.baths || 1);
  const [accent, tiles, ink, glow] = palettes[(visits - 1) % palettes.length];
  g.lineJoin = g.lineCap = 'round';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.imageSmoothingQuality = 'high';

  function rect(x, y, w, h, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function shadow(blur = 20) {
    g.shadowOffsetY = blur * 0.45;
    g.shadowColor = blur ? '#57362642' : 'transparent';
    g.shadowBlur = blur;
  }
  function text(s, x, y, size, weight, color, max = 1024) {
    g.font = weight + ' ' + size + 'px ' + font;
    const width = g.measureText(s).width;
    if (width > max) g.font = weight + ' ' + Math.floor((size * max) / width) + 'px ' + font;
    g.fillStyle = color;
    g.fillText(s, x, y, max);
  }
  function arcLabel() {
    const size = lang === 'en' ? 138 : 114;
    g.font = '700 ' + size + 'px ' + font;
    const letters = [...title];
    const advance = letters.map((c) => g.measureText(c).width + 5);
    const length = advance.reduce((a, b) => a + b, 0);
    for (const layer of [0, 1, 2]) {
      let left = -length / 2;
      for (const [i, c] of letters.entries()) {
        const x = left + advance[i] / 2;
        left += advance[i];
        g.save();
        g.translate(600 + x, 234 + x * x * 0.00018);
        g.rotate(x * 0.00036 + (i % 2 ? -0.035 : 0.035));
        if (layer === 0) {
          g.lineWidth = 31;
          g.strokeStyle = paper;
          g.strokeText(c, 0, 5);
        } else {
          g.fillStyle = layer === 1 ? '#ffae78' : ink;
          g.fillText(c, 0, layer === 1 ? 9 : 0);
        }
        g.restore();
      }
    }
  }

  // Two taped instant prints form the left side of the photo booth strip.
  function instant(photo, label, y, tilt, color, ribbon, foamy) {
    g.save();
    g.translate(261, y);
    g.rotate(tilt);
    shadow(16);
    rect(-141, -161, 282, 322, 8, '#fffefa');
    shadow(0);
    rect(-125, -145, 250, 240, 4, color);
    g.save();
    g.beginPath();
    g.rect(-125, -145, 250, 240);
    g.clip();
    shadow(8);
    g.drawImage(photo, -119, -144, 238, 238);
    shadow(0);
    if (foamy) {
      for (const spot of [
        [-80, 62, 25],
        [-104, 73, 13],
        [-60, 71, 11],
        [94, -45, 12],
        [76, -85, 21],
        [-93, -102, 11],
        [87, 84, 26],
      ])
        bubble(g, ...spot);
    } else {
      g.strokeStyle = '#429ccd';
      g.lineWidth = 6;
      g.stroke(new Path2D('M-97-56L-103-42M-80-49L-86-35M98-73L92-59M104-48L98-34'));
    }
    g.restore();
    text(label, 0, 127, 34, 590, brown, 232);
    tape(g, 0, -161, tilt * -0.66, ribbon);
    g.restore();
  }

  // Fabric backing, ivory paper, and a softly lit wall of enamel tiles.
  g.fillStyle = accent;
  g.fillRect(0, 0, 1200, 1600);
  g.fillStyle = '#fffdda6e';
  for (let x = 0; x < 1200; x += 54) g.fillRect(x, 0, 27, 1600);
  for (let y = 0; y < 1600; y += 54) g.fillRect(0, y, 1200, 27);
  shadow(22);
  rect(46, 46, 1108, 1508, 67, paper);
  shadow(0);
  rect(70, 70, 1060, 1060, 48, tiles);
  g.save();
  g.clip();
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 10; i++) {
      const x = 70 + 106 * i,
        y = 70 + 106 * j;
      rect(x + 3, y + 3, 100, 100, 14, '#ffffff26');
      g.strokeStyle = '#ffffff7a';
      g.lineWidth = 5;
      g.stroke();
    }
  const halo = g.createRadialGradient(762, 710, 190, 762, 710, 562);
  halo.addColorStop(0, glow);
  halo.addColorStop(1, glow + '00');
  g.fillStyle = halo;
  g.fillRect(70, 70, 1060, 1060);
  g.fillStyle = '#fffefaab';
  g.fill(
    new Path2D('M70 1100Q168 979 294 1059Q421 955 566 1039Q708 953 823 1012Q980 927 1130 1006V1130H70Z')
  );
  g.restore();

  g.fillStyle = ink;
  for (const x of [405, 795]) {
    g.beginPath();
    g.arc(x, 135, 6, 0, tau);
    g.fill();
  }
  text(factory.toUpperCase(), 600, 136, 34, 630, ink, 346);
  arcLabel();
  for (const spot of [
    [170, 202, 48],
    [223, 153, 16],
    [1024, 212, 65],
    [992, 118, 17],
    [1059, 300, 19],
    [455, 468, 21],
    [462, 949, 41],
    [1058, 565, 24],
    [1038, 875, 34],
  ])
    bubble(g, ...spot);
  sparkle(g, 465, 364, 0.76, 0.16);
  sparkle(g, 1037, 458, 1.12, 0.22);
  sparkle(g, 1076, 403, 0.53, -0.1);
  instant(photos[0], wet, 512, -0.092, '#d3effb', '#fc9a85db', false);
  instant(photos[1], suds, 897, 0.075, '#ffdad4', '#f8bd4be6', true);

  // Keep the final portrait full-size and preserve every strand of its outline.
  shadow(25);
  g.drawImage(photos[2], 425, 336, 685, 685);
  shadow(0);
  sparkle(g, 481, 844, 0.96, -0.12);
  sparkle(g, 638, 1024, 0.56, 0.12);
  sparkle(g, 848, 1053, 0.72, -0.17);
  duck(g, 999, 1037);
  bubble(g, 915, 1095, 18);
  bubble(g, 877, 1011, 13);

  g.textAlign = 'left';
  g.font = '670 90px ' + font;
  const nameWidth = Math.min(g.measureText(toy.name).width, 672);
  g.strokeStyle = honey;
  g.lineWidth = 28;
  g.stroke(new Path2D('M123 1286Q' + (138 + nameWidth * 0.5) + ' 1275 ' + (153 + nameWidth) + ' 1281'));
  text(toy.name, 127, 1249, 90, 670, brown, 672);
  text(caption, 130, 1360, 41, 520, ink, 679);
  g.setLineDash([10, 14]);
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.stroke(new Path2D('M120 1420H1080'));
  g.setLineDash([]);
  text(count + '  ' + String(visits).padStart(2, '0'), 128, 1483, 35, 580, ink, 430);
  const day = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  g.textAlign = 'right';
  text(
    [day.getFullYear(), pad(day.getMonth() + 1), pad(day.getDate())].join(' . '),
    1073,
    1484,
    34,
    520,
    ink
  );
  g.textAlign = 'center';
  g.save();
  g.translate(969, 1281);
  g.rotate(0.15);
  g.strokeStyle = coral;
  for (const radius of [116, 103]) {
    g.lineWidth = radius === 116 ? 8 : 3;
    g.beginPath();
    g.arc(0, 0, radius, 0, tau);
    g.stroke();
  }
  text(stamp, 0, -32, 38, 650, coral, 156);
  g.lineWidth = 4;
  g.stroke(new Path2D('M-73-4H73'));
  text('100%', 0, 36, 55, 670, coral, 164);
  g.restore();
  return canvas;
}
