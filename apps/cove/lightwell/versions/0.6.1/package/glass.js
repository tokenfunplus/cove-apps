import {contours} from './tracery.js';
import {moodOf, monthTitle, numberOf} from './calendar.js';

// Paths follow individual pieces of glass in the original 1052 x 1024 window.
// The interior points anchor highlights and give each pane a keyboard focus target.
export const panes = [
  [139,259,'M105 305 Q115 249 161 183 L173 229 Q141 255 147 293 Z'],
  [252,162,'M173 174 Q214 124 265 95 Q353 171 329 289 L316 292 Q332 247 277 228 Q265 199 247 204 Q220 187 200 225 L181 226 Q170 200 173 174Z'],
  [359,108,'M337 58 L371 45 Q372 68 387 126 L361 196 Q321 122 337 58Z'],
  [411,58,'M385 41 L475 17 Q424 57 395 116 Q377 61 385 41Z'],
  [815,71,'M767 33 Q823 53 849 74 L847 122 Q774 78 767 33Z'],
  [889,136,'M862 82 Q896 109 933 152 L920 202 Q887 156 859 136 Q854 104 862 82Z'],
  [964,244,'M952 186 Q978 238 987 299 Q979 280 943 236 Q942 199 952 186Z'],
  [808,148,'M772 122 L793 109 Q845 143 851 174 Q827 192 786 172 Z'],
  [818,224,'M787 178 Q831 196 852 180 L852 246 Q795 251 758 294 Q779 257 784 224 L798 224 L797 212 L789 209Z'],
  [885,229,'M864 178 Q912 230 922 266 Q891 247 863 246Z'],
  [898,303,'M863 273 Q928 263 935 308 L934 346 Q915 329 899 334 Q884 314 862 315Z'],
  [784,337,'M752 420 Q719 305 851 274 L850 319 Q824 331 822 358 Q752 392 802 436 L787 436Z'],
  [962,373,'M943 307 Q972 350 988 416 Q966 401 947 408 Q965 387 945 356 Z'],
  [717,384,'M700 356 L725 336 L740 354 Q731 390 742 418 Q723 414 700 419Z'],
  [661,405,'M638 378 Q671 370 689 360 L689 422 L665 436 L605 436Z'],
  [397,305,'M361 280 Q387 277 414 266 L448 312 Q421 331 395 370 Q411 322 358 293Z'],
  [308,436,'M315 377 L337 387 L337 438 Q308 450 267 500 Q279 443 315 377Z'],
  [695,811,'M593 811 C593 797 641 793 667 782 Q674 778 687 779 Q730 782 776 782 C807 782 820 795 803 809 Q787 820 769 831 Q764 836 738 836 L660 836 Q649 836 644 834 Q620 825 603 820 Q593 817 593 811Z'],
  [201,444,'M159 442 Q199 426 215 391 Q248 448 246 521 Q231 453 161 450Z M104 420 L149 446 L150 451 Q122 462 104 497Z'],
  [172,521,'M125 542 Q145 491 190 478 Q207 503 202 560 Q167 539 125 542Z'],
  [157,604,'M119 551 Q168 551 202 575 Q206 622 221 654 Q164 633 106 669 Q101 606 119 551Z'],
  [147,684,'M106 683 Q160 640 224 666 L239 710 Q160 669 105 748 Z'],
  [212,824,'M154 807 Q178 780 241 799 Q258 831 256 857 L155 857Z'],
  [390,673,'M366 689 L422 596 Q418 614 404 632 L412 690 Z M436 620 L463 567 Q458 597 445 634 L455 690 L435 690Z'],
  [533,617,'M495 574 L614 574 Q558 616 557 692 L481 692 L477 623Z'],
  [683,648,'M569 690 Q575 542 776 609 Q786 646 779 691 L570 692Z'],
  [832,566,'M780 553 Q804 543 819 523 Q864 585 869 647 Q841 584 780 553Z'],
  [690,504,'M640 559 Q623 434 754 454 Q683 507 744 546 Q693 533 640 559Z'],
  [582,525,'M501 561 L510 540 Q578 478 599 446 L652 446 Q619 499 628 561Z'],
  [701,753,'M577 738 Q631 728 741 740 Q888 742 864 764 Q847 779 677 772 Q559 753 577 738Z'],
  [130,329,'M104 316 L151 302 L167 316 Q141 318 104 372Z']
];

const width = 1052, height = 1024;
function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', {willReadFrequently:true});
}
const clamp = x => Math.max(0, Math.min(1, x));
const rgb = color => color.slice(1).match(/../g).map(s => parseInt(s, 16));

// Build a reusable pixel stencil. Only the glass receives dye, preserving
// dark leading, the rolled texture and the original white specular flecks.
function stencil(base, mask, [x, y, d]) {
  const path = new Path2D(d);
  mask.clearRect(0, 0, width, height);
  mask.fill(path);
  const left = Math.max(0, x - 250), top = Math.max(0, y - 155);
  const w = Math.min(width - left, 500), h = Math.min(height - top, 310);
  const coverage = mask.getImageData(left, top, w, h).data;
  const pixels = [];
  for (let i = 0; i < w * h; i++) {
    const a = coverage[i * 4 + 3];
    if (a === 0) continue;
    const u = left + i % w, v = top + Math.floor(i / w);
    const offset = 4 * (u + v * width);
    const [r,g,b] = [base[offset], base[offset + 1], base[offset + 2]];
    const light = (r * 0.27 + g * 0.53 + b * 0.2) / 255;
    pixels.push({offset, light, alpha: a / 255 * clamp((light - 0.12) * 5),
      fire: Math.max(0, 1 - Math.hypot((u-x)/85, (v-y)/65))});
  }
  return {x, y, path, pixels};
}
function tint(data, source, pane, mood) {
  const color = mood && rgb(mood.color);
  const average = pane.pixels.reduce((sum, p) => sum + p.light, 0) / pane.pixels.length;
  for (const {offset, light, alpha, fire} of pane.pixels) {
    // Each piece has different exposure, especially between sky and river.
    const value = clamp(0.63 + 1.4 * (light - average) + fire * 0.11);
    const specular = Math.pow(value, 9) * .73;
    for (let c = 0; c < 3; c++) {
      const original = source[offset + c];
      if (color) {
        const channel = Math.pow(color[c] / 255, 1.55) * 255;
        const dyed = channel * value * 1.17 + (255 - channel) * specular;
        data[offset + c] = original + (dyed - original) * alpha * 0.96;
      } else {
        const clear = light * 240 + 25;
        data[offset + c] = original + (clear - original) * alpha * (average > 0.65 ? 0.12 : 0.36);
      }
    }
  }
}

function refract(ctx, pane, color, selected) {
  // Oblique light falls from the window onto the sill, below the wood trim.
  const x = pane.x * 0.8 + 78;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 904, width, 90);
  ctx.clip();
  ctx.globalCompositeOperation = 'screen';
  ctx.transform(1, 0, 1.85, 1, x, 951);
  ctx.scale(1, 1.9);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 68);
  glow.addColorStop(0, color + (selected ? 'a8' : '42'));
  glow.addColorStop(0.36, color + '1c');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(-69, -69, 138, 138);
  ctx.restore();
}
function emphasize(ctx, pane, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffc64b';
  ctx.lineJoin = 'round';
  ctx.stroke(pane.path);
  ctx.shadowBlur = 8;
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#fffde2';
  ctx.stroke(pane.path);
  ctx.restore();
}

export async function openGlass(canvas, key = 'window') {
  const scene = new Image();
  scene.crossOrigin = 'anonymous';
  scene.src = 'art/' + key + '.webp';
  await scene.decode();
  const glass = canvas.getContext('2d');
  const scratch = surface();
  scratch.drawImage(scene, 0, 0, width, height);
  const geometry = key === 'window' ? panes : contours(key);
  if (key === 'window') {
    // The original illustration had a permanent glint around the June 18 ripple.
    // Restore the bronze seam before lighting only the currently selected pane.
    const ripple = new Path2D(panes[17][2]);
    scratch.save();
    scratch.lineJoin = 'round';
    for (const [lineWidth, strokeStyle] of [[8, '#594219'], [5, '#261805'], [1.1, '#bd873b']]) {
      scratch.lineWidth = lineWidth;
      scratch.strokeStyle = strokeStyle;
      scratch.stroke(ripple);
    }
    scratch.clip(ripple);
    scratch.fillStyle = '#163b424f';
    scratch.fillRect(580, 770, 250, 75);
    scratch.restore();
  }
  const original = scratch.getImageData(0, 0, width, height);
  const pieces = geometry.map(item => stencil(original.data, scratch, item));
  const clear = new ImageData(new Uint8ClampedArray(original.data), width, height);
  pieces.forEach(piece => tint(clear.data, original.data, piece));
  const saved = surface();
  let cached = '';
  function paint(ctx, rows, active, preview) {
    const id = JSON.stringify(rows.map(({day, mood}) => [day, mood]));
    if (cached !== id) {
      const layer = new ImageData(new Uint8ClampedArray(clear.data), width, height);
      for (const row of rows) tint(layer.data, original.data, pieces[numberOf(row.day)-1], moodOf(row.mood));
      saved.putImageData(layer, 0, 0);
      for (const row of rows) refract(saved, pieces[numberOf(row.day)-1], moodOf(row.mood).color);
      cached = id;
    }
    ctx.drawImage(saved.canvas, 0, 0);
    if (active && preview) {
      const piece = pieces[active - 1];
      const layer = new ImageData(new Uint8ClampedArray(clear.data), width, height);
      tint(layer.data, original.data, piece, preview);
      scratch.putImageData(layer, 0, 0);
      ctx.save();
      ctx.clip(piece.path);
      ctx.drawImage(scratch.canvas, 0, 0);
      ctx.restore();
      refract(ctx, piece, preview.color, true);
      emphasize(ctx, piece, preview.color);
    }
  }
  return {
    key, geometry,
    draw: (rows, active, preview) => paint(glass, rows, active, preview),
    renderInto: (target, rows, active, preview) => paint(target.getContext('2d'), rows, active, preview),
    hit(x, y) {
      return pieces.findIndex(p => glass.isPointInPath(p.path, x, y)) + 1;
    },
    portrait(rows, month, markdown) {
      const page = surface();
      paint(page, rows);
      page.textAlign = 'center';
      page.fillStyle = '#ffda93';
      page.font = 'italic 21px Baskerville, Georgia, serif';
      page.fillText('Lightwell   ·   ' + monthTitle(month), width / 2, 1016);
      if (!markdown) return page.canvas.toDataURL('image/png');
      // A text-only host can save a self-contained Markdown picture under 1 MiB.
      for (const quality of [.93, .85, .75, .58]) {
        const image = page.canvas.toDataURL('image/jpeg', quality);
        if (image.length < 1048000) return image;
      }
      throw new Error('The window is too large for text export.');
    }
  };
}
