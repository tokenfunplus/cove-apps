import { printCopy } from './print-copy.js';

const copy = {
  en: [
    'Claw Challenge',
    'Personal best',
    'I caught a handful of air!',
    'One tiny passenger!',
    'A pair of cuddle buddies!',
    'Three’s a cuddle pile!',
    'Four fluffballs, two arms!',
    'Five for five! Group hug!',
  ],
  zh: [
    '抓娃娃挑战',
    '个人最佳',
    '抓到了一把空气！',
    '拎走一只小可爱！',
    '一手一只，刚刚好！',
    '三只毛球，抱成一团！',
    '四只到手，胳膊不够用啦！',
    '五抓全中，集体抱抱！',
  ],
  ja: [
    'クレーンに５回挑戦',
    '自己ベスト',
    '空気をぎゅっとつかんだよ！',
    'ちいさな相棒をお迎え！',
    '両手にひとりずつ！',
    '３つのもふもふ、お団子に！',
    '４つも！ 両手じゃ足りない！',
    '５回とも大成功！ みんなでぎゅっ！',
  ],
  ko: [
    '인형뽑기 5회 도전',
    '최고 기록',
    '공기 한 줌을 잡았어요!',
    '작은 친구가 생겼어요!',
    '한 손에 하나씩, 딱 좋아요!',
    '셋이서 옹기종기!',
    '넷이나! 팔이 모자라요!',
    '다섯 번 모두 성공! 다 같이 포옹!',
  ],
};
const ink = '#60342b',
  mint = '#15766f',
  red = '#ea5944',
  honey = '#ffc84c',
  paper = '#fff9e6';
const tau = Math.PI * 2;

function shape(g, path, fill, stroke = ink, line = 5) {
  g.fillStyle = fill;
  g.fill(path);
  if (!line) return;
  g.lineWidth = line;
  g.strokeStyle = stroke;
  g.stroke(path);
}
function box(g, x, y, w, h, r, ...colors) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  shape(g, p, ...colors);
}
function dot(g, x, y, radius, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, tau);
  g.fill();
}
function sparkle(g, x, y, r, color) {
  g.save();
  g.translate(x, y);
  g.scale(r / 36, r / 36);
  shape(g, new Path2D('M0 -39Q5 -6 32 0Q5 6 0 39Q-5 6 -32 0Q-5 -6 0 -39Z'), color, paper, 6);
  g.restore();
}
function star(g, x, y, r, color) {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10 - Math.PI / 2,
      d = i % 2 ? r * 0.54 : r;
    p.lineTo(x + d * Math.cos(a), y + d * Math.sin(a));
  }
  p.closePath();
  shape(g, p, color, color, 6);
}

function ticket(g) {
  g.fillStyle = '#ffdfab';
  g.fillRect(0, 0, 1200, 1600);
  g.fillStyle = '#eb805242';
  for (let i = 0; i < 1600; i += 88) {
    g.fillRect(0, i, 1200, 44);
    g.fillRect(i, 0, 44, 1600);
  }
  const cut = new Path2D(
    'M118 80H1082Q1130 80 1130 128V1200A48 48 0 0 0 1130 1296V1480Q1130 1528 1082 1528H118Q70 1528 70 1480V1296A48 48 0 0 0 70 1200V128Q70 80 118 80Z'
  );
  g.save();
  g.shadowColor = '#87391960';
  g.shadowBlur = 22;
  g.shadowOffsetY = 16;
  shape(g, cut, paper, '#934629', 6);
  g.restore();
  g.save();
  g.clip(cut);
  g.fillStyle = '#bcebd8';
  g.fillRect(70, 80, 1060, 1020);
  for (let i = 0; i < 24; i++) {
    g.save();
    g.translate(600, 760);
    g.rotate((i * tau) / 24);
    shape(g, new Path2D('M0 0L-67 990H67Z'), '#ffffff3d', ink, 0);
    g.restore();
  }
  g.fillStyle = red;
  g.fillRect(70, 80, 1060, 194);
  for (let i = 0; i < 10; i++) {
    const color = i % 2 ? '#ffae79' : '#ff785d';
    dot(g, 123 + i * 106, 274, 53, '#b9543b');
    dot(g, 123 + i * 106, 265, 53, color);
    g.fillStyle = color;
    g.fillRect(70 + i * 106, 195, 106, 70);
  }
  for (let i = 0; i <= 12; i++) dot(g, 72 + 88 * i, 1100, 60, paper);
  g.restore();
  g.setLineDash([12, 14]);
  box(g, 93, 103, 1014, 1402, 29, 'transparent', '#a84c364f', 4);
  g.setLineDash([]);
  box(g, 121, 112, 958, 151, 72, '#973d30', '#813322', 6);
  box(g, 121, 102, 958, 151, 72, red, '#9d3626', 6);
  for (let i = 0; i < 15; i++) for (const y of [118, 237]) dot(g, 194 + 58 * i, y, 7, '#fff5a7');
  for (const x of [141, 1059]) dot(g, x, 178, 8, '#fff5a7');
  for (const [x, y, r, color] of [
    [204, 451, 52, honey],
    [311, 529, 32, paper],
    [931, 407, 44, honey],
    [989, 529, 29, red],
    [207, 653, 25, paper],
    [1013, 653, 21, paper],
  ])
    sparkle(g, x, y, r, color);
}

// A three-piece enamel claw holds the first score digit by its top edge.
function claw(g, x, y) {
  g.save();
  g.translate(x, y);
  box(g, -9, -86, 18, 79, 8, mint);
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    shape(
      g,
      new Path2D('M27 -15L113 18Q122 23 122 35L114 84Q112 94 97 98L77 99Q65 98 73 87L91 72L94 40L20 10Z'),
      '#45b4af'
    );
    shape(g, new Path2D('M45 -2L104 24L101 31L43 8Z'), '#b5f9e9', ink, 0);
    dot(g, 108, 30, 17, ink);
    dot(g, 108, 30, 11, honey);
    g.restore();
  }
  box(g, -57, -33, 114, 62, 28, red);
  box(g, -40, -22, 80, 30, 15, honey, ink, 4);
  for (const i of [-1, 0, 1]) dot(g, i * 22, -7, 6, paper);
  g.restore();
}

function empty(g) {
  g.save();
  g.translate(600, 883);
  g.rotate(-0.07);
  const puff = new Path2D(
    'M-145 89C-263 89 -266 -72 -165 -75C-146 -173 -59 -141 -38 -120C11 -205 134 -159 134 -88C265 -89 279 92 161 90C133 154 40 154 5 116C-42 168 -130 143 -145 89Z'
  );
  shape(g, puff, paper, '#fffdf8', 29);
  shape(g, puff, paper, ink, 7);
  g.setLineDash([11, 12]);
  g.scale(0.93, 0.9);
  shape(g, puff, paper, '#dcab79', 4);
  g.setLineDash([]);
  for (const s of [-1, 1]) {
    dot(g, 65 * s, -3, 14, ink);
    dot(g, 65 * s - 4, -8, 4, 'white');
    box(g, 100 * s - 21, 16, 42, 23, 11, '#ffaf99', ink, 0);
  }
  dot(g, 0, 24, 17, ink);
  dot(g, 0, 24, 10, paper);
  g.restore();
}

function portrait(g, toy, x, y, size, tilt, font) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  const d = size / 2;
  g.save();
  g.shadowColor = '#70382050';
  g.shadowBlur = 14;
  g.shadowOffsetY = 12;
  g.drawImage(toy.image, -d, -d, size, size);
  g.restore();
  g.font = '560 35px ' + font;
  let name = toy.name;
  const limit = size - 68;
  if (g.measureText(name).width > limit) g.font = '560 28px ' + font;
  if (g.measureText(name).width > limit) {
    const pieces = Intl.Segmenter
      ? Array.from(new Intl.Segmenter().segment(name), ({ segment }) => segment)
      : Array.from(name);
    while (pieces.length && g.measureText(pieces.join('') + '…').width > limit) pieces.pop();
    name = pieces.join('') + '…';
  }
  const w = Math.max(121, g.measureText(name).width + 40);
  box(g, -w / 2, d - 30, w, 55, 27, paper, '#bb6a49', 4);
  g.fillStyle = ink;
  g.fillText(name, 0, d - 3);
  g.restore();
}

function stub(g, round, best, label, factory, font) {
  g.setLineDash([10, 16]);
  box(g, 157, 1248, 886, 0, 0, 'transparent', '#c88762', 5);
  g.setLineDash([]);
  round.forEach((toy, i) => {
    const x = 200 + i * 114,
      y = 1348;
    if (toy) {
      dot(g, x, y + 6, 46, '#bf472f');
      dot(g, x, y, 46, red);
      dot(g, x, y, 39, '#ffc652');
      star(g, x, y, 23, paper);
    } else {
      g.setLineDash([8, 10]);
      box(g, x - 40, y - 40, 80, 80, 40, '#f3e1c5', '#c99a6f', 4);
      g.setLineDash([]);
      box(g, x - 16, y - 4, 32, 8, 4, '#be855d', ink, 0);
    }
  });
  g.fillStyle = ink;
  g.font = '630 41px ' + font;
  g.fillText(factory, 430, 1453, 550);
  box(g, 757, 1282, 300, 117, 28, '#d5eee1', mint, 4);
  g.fillStyle = mint;
  g.font = '560 31px ' + font;
  g.fillText(label, 907, 1316, 267);
  g.font = '670 55px ' + font;
  g.fillText(best + ' / 5', 907, 1364);
  for (let x = 770, i = 0; x < 1039; i++) {
    const w = [6, 3, 4, 10, 6, 2, 9, 3, 6, 2, 5][i % 11];
    g.fillRect(x, 1427, w, i % 9 === 0 ? 51 : 45);
    x += w + 4;
  }
}

export function clawTicket(round, best, locale = 'en') {
  const card = document.createElement('canvas');
  card.width = 1200;
  card.height = 1600;
  const g = card.getContext('2d');
  const { font, factory } = printCopy(locale);
  const [title, label, ...notes] = Object.hasOwn(copy, locale) ? copy[locale] : copy.en;
  const wins = round.filter(Boolean),
    count = wins.length;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = g.lineCap = 'round';
  ticket(g);
  g.font = '700 83px ' + font;
  g.fillStyle = '#9e3227';
  g.fillText(title, 600, 186, 805);
  g.fillStyle = paper;
  g.fillText(title, 600, 179, 805);
  claw(g, 487, 371);
  g.font = '700 240px ' + font;
  for (const [text, x, y, color, angle] of [
    [count, 487, 532, red, -0.09],
    ['/', 628, 549, mint, 0.08],
    [5, 771, 559, mint, 0.09],
  ]) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.strokeStyle = paper;
    g.lineWidth = 25;
    g.strokeText(text, 0, 0);
    g.fillStyle = ink;
    g.fillText(text, 0, 9);
    g.fillStyle = color;
    g.fillText(text, 0, 0);
    g.restore();
  }
  if (!count) empty(g);
  else if (count <= 3) {
    const size = [0, 446, 415, 328][count];
    wins.forEach((toy, i) => {
      const side = i - (count - 1) / 2;
      portrait(g, toy, 600 + side * (size + 2), 870 - Math.abs(side) * 19, size, 0.097 * side, font);
    });
  } else {
    // Stagger the two rows so the labels never cover the faces behind them.
    for (const offset of [-1, 0, 1]) {
      const x = 600 + offset * 89,
        y = 747 + Math.abs(offset) * 28;
      const r = offset ? 25 : 37;
      star(g, x, y, r + 9, paper);
      star(g, x, y, r, honey);
    }
    wins.forEach((toy, i) => {
      const back = i < 2;
      const side = back ? i - 0.5 : i - 2 - (count - 3) / 2;
      portrait(
        g,
        toy,
        600 + side * (back ? 638 : 287),
        back ? 730 : 981,
        back ? 229 : 232,
        side * 0.08,
        font
      );
    });
  }
  g.fillStyle = ink;
  g.font = '640 56px ' + font;
  g.fillText(notes[count], 600, 1175, 882);
  stub(g, round, best, label, factory, font);
  return card;
}
