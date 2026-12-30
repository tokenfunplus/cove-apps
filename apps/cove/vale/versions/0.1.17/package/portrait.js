import { paintings } from './art.js';

// Resolve the art through CSS so an installed package and the standalone
// offline preview can share a single copy of each portrait sheet.
const sheets = new Map();
export function showPortrait(canvas, hero, closeUp) {
  const family = paintings.findIndex((ids) => ids.includes(hero));
  const column = paintings[family].indexOf(hero);
  if (!sheets.has(family)) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const tile = document.querySelector('#hero .family' + family);
    if (!tile) return;
    img.src = getComputedStyle(tile).backgroundImage.slice(5, -2);
    sheets.set(family, img);
  }
  const image = sheets.get(family);
  const c = canvas.getContext('2d');
  const width = (canvas.width = 1008),
    height = (canvas.height = 798);
  const tone = ['#ffcd65', '#80eebe', '#ff8542', '#93eaff', '#dca0ff'][family];
  function paint() {
    if (!image.naturalWidth) return;
    const src = image.width / 4;
    const w = closeUp ? 756 : 536;
    const sh = ((src - 8) * height) / w;
    const sy = Math.min(image.height - sh, (hero === 18 ? 0.175 : closeUp ? 0.035 : 0) * image.height);
    const left = (width - w) / 2;
    c.save();
    const halo = c.createRadialGradient(504, 389, 140, 504, 389, 475);
    halo.addColorStop(0, tone + 'ac');
    halo.addColorStop(0.65, '#0e182ed1');
    halo.addColorStop(1, '#03101900');
    c.fillStyle = halo;
    c.fillRect(0, 0, width, height);
    c.translate(width / 2, 390);
    c.strokeStyle = tone + '96';
    c.lineWidth = 1.7;
    for (const r of [323, 336, 341]) {
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.stroke();
    }
    for (let i = 0; i < 144; i++) {
      c.rotate(Math.PI / 72);
      c.fillStyle = tone + (i % 6 ? '90' : 'fa');
      if (i % 12 === 0) {
        c.beginPath();
        c.moveTo(0, 312);
        c.lineTo(9, 331);
        c.lineTo(0, 364);
        c.lineTo(-9, 331);
        c.fill();
      } else c.fillRect(-1.2, 326, 2.4, i % 6 ? 4 : 9);
    }
    c.restore();
    const layer = document.createElement('canvas');
    layer.width = w;
    layer.height = height;
    const p = layer.getContext('2d');
    p.imageSmoothingQuality = 'high';
    p.drawImage(image, column * src + 4, sy, src - 8, sh, 0, 0, w, height);
    p.globalCompositeOperation = 'destination-in';
    const edge = p.createLinearGradient(0, 0, w, 0);
    for (const [x, a] of [
      [0, 0],
      [0.065, 0.62],
      [0.16, 1],
      [0.84, 1],
      [0.935, 0.62],
      [1, 0],
    ])
      edge.addColorStop(x, 'rgba(0,0,0,' + a + ')');
    p.fillStyle = edge;
    p.fillRect(0, 0, w, height);
    const fade = p.createLinearGradient(0, 0, 0, height);
    fade.addColorStop(0, '#0000');
    fade.addColorStop(0.08, '#000');
    fade.addColorStop(0.82, '#000');
    fade.addColorStop(1, '#0000');
    p.fillStyle = fade;
    p.fillRect(0, 0, w, height);
    c.drawImage(layer, left, 0);
  }
  if (image.complete) paint();
  else image.addEventListener('load', paint, { once: true });
  return () => image.removeEventListener('load', paint);
}
