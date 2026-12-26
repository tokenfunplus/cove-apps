// Measure and compose in paper units so the printer and PNG use the same layout.
import { tr, isChinese } from './i18n.js';

const WIDTH = 450;
const INK = '#13120f';
const RED = '#d32314';
const DISPLAY = '400 100px Anton, Impact, sans-serif';
const LABEL = '700 30px "Arial Narrow", Arial, sans-serif';
const BODY = '500 20px system-ui, sans-serif';
const SERIAL = '700 13px Menlo, monospace';
const MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
let prints;

async function illustration(template) {
  if (!prints) {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = new URL('./assets/prints.png', import.meta.url).href;
    prints = image.decode().then(() => image);
  }
  const image = await prints;
  const cell = Math.max(0, ['express', 'live', 'social', 'standard'].indexOf(template));
  const w = image.naturalWidth / 2,
    h = image.naturalHeight / 2;
  return [image, (cell % 2) * w + 2, Math.floor(cell / 2) * h + 2, w - 4, h - 4];
}

function wrap(ctx, text, font, width) {
  ctx.font = font;
  const lines = [];
  const fits = (value) => ctx.measureText(value).width <= width;
  for (const paragraph of text.trim().split(/\r?\n/)) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (fits(next)) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      // Unspaced addresses, URLs and CJK text can span the full width.
      const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word);
      for (const { segment } of segments) {
        if (line && !fits(line + segment)) {
          lines.push(line);
          line = '';
        }
        line += segment;
      }
    }
    lines.push(line);
  }
  return lines;
}

// Fit the actual ink bounds, including accents or fallback glyphs.
function type(ctx, text, font, x, y, w, h, color = INK, slant = 0) {
  if (!text) return;
  ctx.save();
  ctx.font = font === DISPLAY && /\p{Script=Han}/u.test(text) ? '900 100px system-ui, sans-serif' : font;
  ctx.fillStyle = color;
  const m = ctx.measureText(text);
  const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  if (width && height) {
    const sx = Math.min((w - slant) / width, (h / height) * 1.1);
    ctx.translate(x + (w - width * sx - slant) / 2, y + h);
    ctx.transform(sx, 0, -slant / height, h / height, 0, 0);
    ctx.fillText(text, m.actualBoundingBoxLeft, -m.actualBoundingBoxDescent);
  }
  ctx.restore();
}

// Punch the corners, tear line and serrated bottom edge out of the paper.
function stock(ctx, seam, height) {
  const shape = new Path2D();
  shape.rect(0, 0, WIDTH, height);
  function punch(x, y, r) {
    shape.moveTo(x + r, y);
    shape.arc(x, y, r, 0, 2 * Math.PI);
  }
  for (const edge of [0, WIDTH]) {
    punch(edge, 0, 18);
    punch(edge, seam, 8);
    punch(edge, height, 23);
  }
  for (let x = 15; x < WIDTH; x += 15) punch(x, seam, 2.55);
  for (let x = 30; x < WIDTH - 23; x += 10) punch(x, height + 1, 2.65);
  ctx.clip(shape, 'evenodd');
  const ivory = ctx.createLinearGradient(0, 0, WIDTH, 0);
  ivory.addColorStop(0, '#f6e1bd');
  ivory.addColorStop(0.15, '#fceccd');
  ivory.addColorStop(0.68, '#ffefd2');
  ivory.addColorStop(1, '#f6e3c3');
  ctx.fillStyle = ivory;
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.fillStyle = '#5d432980';
  ctx.fillRect(0, seam - 0.38, WIDTH, 0.76);
}

function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

let grain;
function texture(ctx, height) {
  if (!grain) {
    grain = document.createElement('canvas');
    grain.width = grain.height = 256;
    const tile = grain.getContext('2d');
    const pixels = tile.createImageData(256, 256);
    const rng = random(411);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const light = rng() < 0.5;
      pixels.data[i] = light ? 255 : 81;
      pixels.data[i + 1] = light ? 250 : 54;
      pixels.data[i + 2] = light ? 221 : 28;
      pixels.data[i + 3] = rng() ** 3 * (rng() < 0.024 ? 95 : 22);
    }
    tile.putImageData(pixels, 0, 0);
  }
  ctx.save();
  ctx.scale(0.73, 0.73);
  ctx.fillStyle = ctx.createPattern(grain, 'repeat');
  ctx.fillRect(0, 0, WIDTH / 0.73, height / 0.73);
  ctx.restore();
}

function barcode(ctx, record, top) {
  // Decorative bars stay stable between preview and export of a revision.
  let seed = 0;
  for (const c of record.id + '/' + record.version) seed = Math.imul(seed, 31) + c.charCodeAt(0);
  const rng = random(seed);
  ctx.fillStyle = INK;
  for (let x = 49; x < 399; ) {
    const bar = 2 + Math.floor(rng() * 4) * 1.65;
    ctx.fillRect(x, top, bar, 44);
    x += bar + 2 + Math.floor(rng() * 5);
  }
}

export async function paintTicket(canvas, record, { preview = false, width = 1200 } = {}) {
  const f = record.fields;
  const [art] = await Promise.all([illustration(f.template), document.fonts.load(DISPLAY)]);
  const ctx = canvas.getContext('2d');
  const title = wrap(ctx, (f.title || tr('Untitled', '未命名')).toUpperCase(), DISPLAY, 740);
  const lineHeight = title.length === 1 ? 96 : title.length === 2 ? 54 : 44;
  const artY = 29 + lineHeight * title.length;
  const timeY = artY + 204;
  const place = (f.place || tr('TBD', '待定')).toUpperCase();
  const longPlace = ctx.measureText(place).width > 735 || place.includes('\n');
  const address = longPlace ? wrap(ctx, place, DISPLAY, 1370) : [place];
  const seam = timeY + 152 + (address.length - 1) * 33;
  const performance =
    f.template === 'live' || /\b(live|concert|show|theatre|theater)\b|音乐节|音乐会|演唱会|演出/i.test(f.title);
  const cancelled = f.status === 'cancelled';
  const start = !cancelled && f.start ? (performance ? tr('Showtime ', '开演 ') : tr('Starts ', '开始 ')) + f.start : '';
  const bring = !cancelled && f.bring ? tr('Bring ', '携带 ') + f.bring : '';
  const stacked = start && bring && wrap(ctx, bring, LABEL, 306).length > 1;
  const details = stacked || !start ? wrap(ctx, bring, LABEL, 604) : [];
  const notes = f.notes?.trim() ? wrap(ctx, f.notes.replace(/(\r?\n\s*){3,}/g, '\n\n'), BODY, 394) : [];
  const extra = (stacked || !start) && bring ? details.length - (start ? 0 : 1) : 0;
  const notesY = seam + (start || bring ? 54 : 16) + extra * 30;
  const barY = notesY + (notes.length ? notes.length * 26 + 12 : 0);
  const height = barY + 85;

  // Respect mobile canvas limits even for long notes with many line breaks.
  canvas.width = Math.min(Math.round(width), Math.floor((12000 * WIDTH) / height));
  canvas.height = Math.round((canvas.width * height) / WIDTH);
  ctx.save();
  ctx.scale(canvas.width / WIDTH, canvas.height / height);
  stock(ctx, seam, height);
  title.forEach((line, i) => type(ctx, line, DISPLAY, 20, 30 + i * lineHeight, 410, lineHeight - 8, INK, 6));
  ctx.globalCompositeOperation = 'darken';
  ctx.drawImage(...art, 18, artY, 414, 197);
  ctx.globalCompositeOperation = 'source-over';

  if (preview) type(ctx, record.example ? tr('EXAMPLE', '样票') : tr('PREVIEW', '预览'), SERIAL, 161, 9, 128, 12, RED);
  if (cancelled) {
    ctx.save();
    ctx.translate(225, artY + 99);
    ctx.rotate(-0.15);
    ctx.fillStyle = '#ffefd2f5';
    ctx.fillRect(-157, -36, 314, 72);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 4;
    ctx.strokeRect(-151, -30, 302, 60);
    type(ctx, tr('CANCELLED'), DISPLAY, -142, -21, 284, 42, RED);
    ctx.restore();
  }
  const [year, month, day] = (f.date || '').split('-');
  const date = month && day
    ? (isChinese() ? month + '.' + day : MONTHS[Number(month) - 1] + ' ' + Number(day))
    : tr('TBD', '待定');
  // Keep the year and the distinction between meeting and start time visible
  // even when the printed PNG is reduced to a small chat bubble.
  const block = longPlace ? 77 : 118;
  const dateY = timeY + (block - 77) / 2;
  type(ctx, year || tr('DATE', '日期'), LABEL, 26, dateY, 151, 14);
  type(ctx, date, DISPLAY, 26, dateY + 20, 151, 57, INK, 3);
  ctx.fillStyle = INK;
  ctx.fillRect(197, timeY + 3, 2.4, block);
  type(ctx, cancelled ? tr('VOID', '作废') : tr('MEET AT', '集合时间'), LABEL, 219, timeY, 204, 14);
  type(ctx, cancelled ? tr('CANCELLED') : f.meet || '--:--', DISPLAY, 219, timeY + 20, 204, 57, RED);
  address.forEach((line, i) => {
    if (longPlace) type(ctx, line, DISPLAY, 26, timeY + 93 + i * 33, 398, 26);
    else type(ctx, line, DISPLAY, 218, timeY + 86, 206, 36);
  });

  const shared = start && bring && !stacked;
  if (shared) {
    ctx.fillRect(224, seam + 16, 2, 28);
    type(ctx, bring, LABEL, 247, seam + 18, 176, 23);
  }
  type(ctx, start, LABEL, 27, seam + 18, shared ? 176 : 396, 23);
  details.forEach((line, i) => type(ctx, line, LABEL, 27, seam + 18 + (i + (start ? 1 : 0)) * 30, 396, 23));
  if (notes.length) {
    ctx.font = BODY;
    ctx.fillStyle = INK;
    ctx.fillRect(27, notesY, 396, 1);
    notes.forEach((line, i) => ctx.fillText(line, 28, notesY + 27 + i * 26, 394));
  }
  barcode(ctx, record, barY);
  const issued =
    !preview && record.issuedAt
      ? tr('ISSUED ', '出票 ') + new Date(record.issuedAt).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
      : '';
  const serial = ['V' + record.version, f.zone, issued].filter(Boolean).join('  /  ');
  type(ctx, serial, SERIAL, 29, barY + 54, 392, 11);
  texture(ctx, height);
  ctx.restore();
}

export async function ticketThumbnail(record, maxBytes, maxSide) {
  const canvas = document.createElement('canvas');
  await paintTicket(canvas, record, { width: Math.min(maxSide, 288) });
  const ratio = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
  const scaled = document.createElement('canvas');
  scaled.width = Math.max(1, Math.floor(canvas.width * ratio));
  scaled.height = Math.max(1, Math.floor(canvas.height * ratio));
  scaled.getContext('2d').drawImage(canvas, 0, 0, scaled.width, scaled.height);
  for (const quality of [0.76, 0.56, 0.35]) {
    const image = scaled.toDataURL('image/webp', quality);
    if (image.startsWith('data:image/') && image.length * 0.75 <= maxBytes) return image;
  }
  return null;
}
