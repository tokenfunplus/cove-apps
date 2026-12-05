import { measure, ink } from './palette.js';
const channels = (hex) => measure(hex).rgb;
const inkFor = (hex) => ink(measure(hex));
const root = document.getElementById('hero');
const paper = document.getElementById('wash'),
  brush = paper.getContext('2d', { alpha: false });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let pigment = '',
  washFrame = 0,
  front,
  deposited,
  captionZones = [];
const smooth = (v) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};
function hash(x, y) {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
}
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(x - i),
    v = smooth(y - j);
  return (
    (1 - v) * ((1 - u) * hash(i, j) + u * hash(i + 1, j)) +
    v * ((1 - u) * hash(i, j + 1) + u * hash(i + 1, j + 1))
  );
}
function sizePaper() {
  const bounds = root.getBoundingClientRect();
  const width = Math.min(420, Math.max(160, Math.round(bounds.width * 0.55)));
  const height = Math.max(
    1,
    Math.min(620, Math.round((width * bounds.height) / Math.max(1, bounds.width))),
  );
  if (front && paper.width === width && paper.height === height) return;
  paper.width = width;
  paper.height = height;
  front = new Uint8Array(width * height);
  deposited = brush.createImageData(width, height);
  // A broad damp area advances obliquely, with finer variations where the fibres take up colour.
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const u = x / width,
        v = y / height;
      const broad = noise(3.5 * u + 0.7, 4 * v) - 0.5,
        bloom = noise(12 * u, 11 * v + 2) - 0.5;
      const fibres = noise(32 * u, 54 * v) - 0.5;
      const arrival =
        0.78 * (1 - u) +
        0.22 * (1 - v) +
        0.13 * Math.sin(5.9 * v + 2.8 * u) +
        0.21 * broad +
        0.08 * bloom +
        0.025 * fibres;
      front[y * width + x] = Math.round(255 * Math.max(0, Math.min(1, (arrival + 0.1) / 1.2)));
    }
}
function finishWash() {
  cancelAnimationFrame(washFrame);
  washFrame = 0;
  paper.hidden = true;
  for (const { element } of captionZones) {
    element.style.removeProperty('color');
    for (const token of ['--ink', '--quiet', '--line']) element.style.removeProperty(token);
  }
  captionZones = [];
}
function watchText() {
  const area = root.getBoundingClientRect();
  captionZones = Array.from(
    root.querySelectorAll('.folio-rule,.hero-record,.hero-actions button,figcaption'),
  )
    .filter((el) => !el.hidden)
    .map((element) => {
      const r = element.getBoundingClientRect();
      const x = Math.max(
        0,
        Math.min(
          paper.width - 1,
          Math.round(((r.left + r.width * 0.5 - area.left) * paper.width) / area.width),
        ),
      );
      const y = Math.max(
        0,
        Math.min(
          paper.height - 1,
          Math.round(((r.top + r.height * 0.5 - area.top) * paper.height) / area.height),
        ),
      );
      element.style.setProperty('--quiet', 'color-mix(in srgb,var(--ink) 90%,transparent)');
      element.style.setProperty('--line', 'color-mix(in srgb,var(--ink) 32%,transparent)');
      return { element, offset: 4 * (y * paper.width + x), ink: '' };
    });
}
export function changePaper(hex, animate = true) {
  if (hex === pigment) return;
  const previous = pigment;
  pigment = hex;
  const interrupted = !paper.hidden;
  // Preserve the published frame when another chip is pressed mid-wash.
  const snapshot = interrupted ? brush.getImageData(0, 0, paper.width, paper.height) : null;
  finishWash();
  root.style.setProperty('--bg', hex);
  root.style.setProperty('--ink', inkFor(hex));
  if (!previous || !animate || reducedMotion.matches) return;
  sizePaper();
  const samples = deposited.data;
  let source;
  if (snapshot) {
    const copy = document.createElement('canvas');
    copy.width = snapshot.width;
    copy.height = snapshot.height;
    copy.getContext('2d').putImageData(snapshot, 0, 0);
    brush.drawImage(copy, 0, 0, paper.width, paper.height);
    source = brush.getImageData(0, 0, paper.width, paper.height).data;
  } else {
    brush.fillStyle = previous;
    brush.fillRect(0, 0, paper.width, paper.height);
  }
  const a = channels(previous),
    b = channels(hex);
  const duration = interrupted
    ? 240
    : 960 + Math.min(410, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1.4);
  const weights = new Float32Array(256),
    depth = new Float32Array(256);
  const began = performance.now();
  watchText();
  paper.hidden = false;
  function spread(now) {
    const t = Math.min(1, Math.max(0, (now - began) / duration));
    if (t >= 1 || reducedMotion.matches) {
      finishWash();
      return;
    }
    // A translucent first wash leads the fuller pigment. Only the wet boundary catches the darker tint.
    const edge = t * 1.75 - 0.33;
    for (let i = 0; i < 256; i++) {
      const d = edge - i / 255;
      const first = smooth((d + 0.31) / 0.48);
      const second = smooth((d + 0.025) / 0.35);
      weights[i] = 0.2 * smooth(t) + 0.41 * first + 0.39 * second;
      const lip = 1 - Math.min(1, Math.abs(d - 0.035) / 0.065);
      depth[i] = 1 - 0.034 * lip * lip * Math.sin(Math.PI * t);
    }
    for (let i = 0, j = 0; i < front.length; i++, j += 4) {
      const key = front[i],
        w = weights[key],
        dry = (1 - w) * depth[key],
        wet = w * depth[key];
      samples[j] = (source ? source[j] : a[0]) * dry + b[0] * wet;
      samples[j + 1] = (source ? source[j + 1] : a[1]) * dry + b[1] * wet;
      samples[j + 2] = (source ? source[j + 2] : a[2]) * dry + b[2] * wet;
      samples[j + 3] = 255;
    }
    brush.putImageData(deposited, 0, 0);
    for (const zone of captionZones) {
      const j = zone.offset;
      const local =
        '#' +
        [samples[j], samples[j + 1], samples[j + 2]]
          .map((n) => n.toString(16).padStart(2, '0'))
          .join('');
      const ink = inkFor(local);
      if (zone.ink !== ink) {
        zone.element.style.color = ink;
        zone.ink = ink;
      }
    }
    washFrame = requestAnimationFrame(spread);
  }
  spread(began);
}
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) finishWash();
});
