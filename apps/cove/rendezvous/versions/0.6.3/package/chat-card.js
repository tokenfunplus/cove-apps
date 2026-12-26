// Landscape snapshot for Chat. Full fields remain in the accessible text record.
import { tr } from './i18n.js';

const INK = '#17140f';
const RED = '#c82213';
const PAPER = '#ffefd0';
const DISPLAY = 'Anton, Impact, system-ui, sans-serif';
const SERIAL = 'Menlo, monospace';
const W = 420, H = 180, SEAM = 265;

function line(ctx, value, x, y, width, size, family, weight, color = INK, align = 'center') {
  const text = value?.trim().replace(/\s+/g, ' ');
  if (!text) return;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  function draw(label) {
    const metrics = ctx.measureText(label);
    ctx.fillText(label, x, y + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
  }
  ctx.font = weight + ' ' + size + 'px ' + family;
  const measured = ctx.measureText(text).width;
  if (measured <= width) return draw(text);
  const minimum = Math.min(size, size > 22 ? 19 : 12);
  ctx.font = weight + ' ' + Math.max(minimum, Math.floor(size * width / measured)) + 'px ' + family;
  if (ctx.measureText(text).width <= width) return draw(text);
  const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  let visible = '';
  for (const { segment } of graphemes.segment(text)) {
    if (ctx.measureText(visible + segment + '…').width > width) break;
    visible += segment;
  }
  draw(visible + '…');
}

function paper(ctx) {
  const stock = new Path2D();
  stock.rect(0, 0, W, H);
  function punch(x, y, r) {
    stock.moveTo(x + r, y);
    stock.arc(x, y, r, 0, 2 * Math.PI);
  }
  for (const y of [0, H]) {
    punch(0, y, 9);
    punch(SEAM, y, 7);
    punch(W, y, 9);
  }
  for (let y = 14; y < H - 8; y += 8) punch(SEAM, y, 1.6);
  ctx.clip(stock, 'evenodd');
  const ivory = ctx.createLinearGradient(0, 0, W, 0);
  ivory.addColorStop(0, '#f6e1be');
  ivory.addColorStop(0.28, PAPER);
  ivory.addColorStop(0.62, '#f8e5c5');
  ivory.addColorStop(0.78, PAPER);
  ivory.addColorStop(1, '#f4dcb2');
  ctx.fillStyle = ivory;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#75522877';
  ctx.fillRect(SEAM - 0.5, 0, 1, H);
  ctx.fillStyle = RED;
  ctx.fill(new Path2D('M14 10H19L24 16 19 22H14L19 16ZM21 10H26L31 16 26 22H21L26 16Z'));
  ctx.fillStyle = INK;
  ctx.fillRect(14, 26, SEAM - 28, 2);
}

function print(ctx, art, template) {
  const cell = Math.max(0, ['express', 'live', 'social', 'standard'].indexOf(template));
  const w = art.naturalWidth / 2;
  const h = art.naturalHeight / 2;
  ctx.save();
  ctx.globalCompositeOperation = 'darken';
  ctx.drawImage(art, (cell % 2) * w + 2, Math.floor(cell / 2) * h + 2, w - 4, h - 4, 35, 64, 195, 84);
  ctx.restore();
}

function stub(ctx, f) {
  const x = (SEAM + W) / 2;
  const width = W - SEAM - 28;
  const cancelled = f.status === 'cancelled';
  ctx.fillStyle = cancelled ? RED : INK;
  ctx.fillRect(SEAM + 14, 10, width, 20);
  line(ctx, cancelled ? tr('CANCELLED') : f.date, x, 20, width - 6, 14, SERIAL, 700, PAPER);
  const detail = cancelled
    ? []
    : [f.start && tr('Starts ', '开始 ') + f.start, f.bring && tr('Bring ', '携带 ') + f.bring].filter(Boolean);
  const offset = (2 - detail.length) * 7;
  line(ctx, cancelled ? f.date : tr('MEET AT', '集合时间') + (f.zone ? ' · ' + f.zone : ''), x, 44 + offset, width, 12, SERIAL, 700);
  line(ctx, cancelled ? tr('VOID', '作废') : f.meet, x, 79 + offset, width, detail.length ? 50 : 56, DISPLAY, 400, RED);
  detail.forEach((text, i) => {
    line(ctx, text, x, 127 + (i - (detail.length - 1) / 2) * 18, width, 14, 'system-ui', 700);
  });
  const bars = [2, 1, 1, 3, 2, 1, 4, 1, 2, 3, 1, 1, 2, 1, 2, 5];
  ctx.fillStyle = INK;
  for (let i = 0, n = 0; n < width; i++) {
    const bar = bars[i % bars.length];
    if (i % 2 === 0) ctx.fillRect(SEAM + 14 + n, 151, Math.min(bar, width - n), 16);
    n += bar;
  }
}

export async function cardImage(record, maxBytes, maxSide) {
  if (!(maxBytes > 0 && maxSide >= W)) return null;
  try {
    const art = new Image();
    art.crossOrigin = 'anonymous';
    art.src = new URL('./assets/prints.png', import.meta.url).href;
    await Promise.all([art.decode(), document.fonts.load('400 50px ' + DISPLAY)]);
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(maxSide, W * 2);
    canvas.height = Math.round((canvas.width * H) / W);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / W, canvas.height / H);
    paper(ctx);
    const f = record.fields;
    const serial = record.id.slice(-6).toUpperCase();
    line(ctx, tr('RENDEZVOUS', '集合站'), 35, 16, 98, 13, SERIAL, 700, INK, 'left');
    line(ctx, 'NO. ' + serial + ' / V' + record.version, SEAM - 14, 16, 116, 11, SERIAL, 700, RED, 'right');
    const title = (f.title || tr('Rendezvous')).toUpperCase();
    const han = /\p{Script=Han}/u.test(title);
    line(ctx, title, SEAM / 2, 47, SEAM - 28, han ? 26 : 30, han ? 'system-ui' : DISPLAY, han ? 900 : 400);
    print(ctx, art, f.template);
    line(ctx, f.place, SEAM / 2, 161, SEAM - 28, 18, 'system-ui', 800);
    stub(ctx, f);
    for (const quality of [0.92, 0.76, 0.52]) {
      const url = canvas.toDataURL('image/webp', quality);
      if (url.startsWith('data:image/webp;base64,') && (url.length * 3) / 4 <= maxBytes) return url;
    }
  } catch {
    // A missing font or a failed canvas must not block the text snapshot.
  }
  return null;
}
