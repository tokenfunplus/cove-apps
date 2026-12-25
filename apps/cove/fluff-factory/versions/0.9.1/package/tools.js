const icons = {
  ticket:
    '<path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6zM15 6v2m0 3v2m0 3v2"/><path d="M9 10v4m-2-2h4"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 9H21M3 15H21"/>',
  gift: '<path d="M3 8H21V12H3ZM4.5 12V21H19.5V12M12 8V21M12 8C3 8 4 0 9 3Q11 4 12 8C21 8 20 0 15 3Q13 4 12 8Z"/>',
  diploma:
    '<rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M7 9H15M7 13H10"/><circle cx="16" cy="15" r="3.4" fill="#fffaf1"/><path d="M14 18 13 22l3-1 3 1-1-4"/>',
  refresh: '<path d="M20 4v6h-6m6 0A8.5 8.5 0 0 0 5 7M4 20v-6h6m-6 0a8.5 8.5 0 0 0 15 3"/>',
  pull: '<path d="M3 20q5 0 6-5c1-4 5-4 6 0q1 5 6 5M12 11V2m-4 4 4-4 4 4"/><circle cx="12" cy="13" r="2.1" fill="#fff9ee"/>',
  turn: '<path d="M20 10a8.2 8.2 0 1 0-2 8M20 4v6h-6"/>',
  dice: '<g transform="rotate(-13 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.25M16 16h.25M12 12h.25M8 16h.25M16 8h.25" stroke-width="3.1"/></g>',
  pencil: '<path d="M4 15 15 4Q17 2 19 4L20 5Q22 7 20 9L9 20 3 21ZM13 6 18 11M4 15 9 20"/>',
  shelf:
    '<path d="M3 10H21V20H3ZM2 6H22V10H2ZM9 14H15"/><path d="M12 6Q6 6 6 3Q7 0 12 6Q16 0 18 3Q18 6 12 6"/>',
  undo: '<path d="M9 5 3 11 9 17M3 11H14Q21 11 21 19"/>',
  redo: '<path d="M15 5 21 11 15 17M21 11H10Q3 11 3 19"/>',
  trash: '<path d="M3 6H21M9 6V3H15V6M5 6 6 21H18L19 6M10 10V17M14 10V17"/>',
  next: '<path d="M5 12H19M13 6 19 12 13 18"/>',
  back: '<path d="M19 12H5M11 6 5 12 11 18"/>',
  cloud: '<path d="M7 19Q2 19 2 14Q2 10 6 10C6 2 16 2 17 9Q22 9 22 14Q22 19 17 19ZM7 10Q8 10 9 11"/>',
  check: '<path d="M4 12 10 18 20 6"/>',
  magic: '<path d="M3 18 14 7 17 10 6 21ZM11 10 14 13M18 2V6M16 4H20M5 5V9M3 7H7M19 14V20M16 17H22"/>',
  thread: '<path d="M4 5H20V8H4ZM4 17H20V20H4ZM6 8V17M18 8V17M6 13 18 10M6 16 18 13"/>',

  slip: '<path d="M5 3L8 5L12 3L16 5L19 3V21L16 19L12 21L8 19L5 21ZM9 10H15M9 14H13"/>',
  help: '<path d="M8 8.7C8.3 3.5 15.6 3.8 15.6 8.3C15.6 11.6 12 11.4 12 14"/><circle cx="12" cy="18.4" r=".5"/>',
  mute: '<path d="M3 9H6L11 5V19L6 15H3ZM16 10L21 15M21 10L16 15"/>',
  sound: '<path d="M3 9H6L11 5V19L6 15H3ZM15 9Q18 12 15 15M18 5.6Q24 12 18 18.4"/>',
  camera:
    '<path d="M2 9Q2 6.8 4.5 6.8H7L9.2 4H15L17 6.8H19.5Q22 6.8 22 9V18Q22 20 19.5 20H4.5Q2 20 2 18Z"/><circle cx="12" cy="13" r="4.1"/>',
  close: '<path d="M6 6L18 18M18 6L6 18"/>',
  minus: '<path d="M5 12H19"/>',
  plus: '<path d="M5 12H19M12 5V19"/>',
  adjust:
    '<path d="M3 6H8M12 6H21M3 12H14M18 12H21M3 18H6M10 18H21"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  save: '<path d="M12 3V16M7 11L12 16L17 11M4 16V19Q4 21 6 21H18Q20 21 20 19V16"/>',
  bounce: '<circle cx="12" cy="11.5" r="5.8"/><path d="M10 1V2.3M14 1V2.3M5 17L3 15M19 17L21 15M8 21H16"/>',
};

const art = {
  gift: '<path fill="#ffce79" d="M5 19H43V43Q43 47 39 47H9Q5 47 5 43Z"/><path d="M24 14C-2 15 9-9 18 5Q22 10 24 14C46 9 37-6 29 4Z" fill="#ef7c68" stroke-width="2"/><rect x="2" y="13" width="44" height="12" rx="3" fill="#ffe1a5"/><path fill="#e76c58" d="M19 13H29V47H19Z"/><path d="M33 30l1.5 4 4 .5-3 2.5.8 4-3.3-2-3.3 2 .8-4-3-2.5 4-.5z" fill="#fff4dd" stroke="none"/>',
  diploma:
    '<g transform="rotate(-9 25 25)"><rect x="4" y="4" width="36" height="43" rx="5" fill="#ffedc9" stroke-width="2"/><path d="M11 13h22M11 19h17M11 25h11" stroke-width="2.8"/><path fill="#65b59d" d="M27 34 24 49 32 45 39 49 37 35"/><circle cx="32" cy="32" r="10" fill="#f37a65"/><path fill="#ffefd2" stroke="none" d="M32 38Q20 29 28 27Q30 26 32 29Q36 24 38 29Q39 33 32 38Z"/></g>',
  poke: `<path stroke="#d75d41" stroke-width="3.2" d="M14 4V1M7 8 3 5M21 6 24 2"/>
    <path fill="#ffcf94" d="M14 36C12 31 5 29 7 25Q9 21 16 25L11 14C9 8 16 7 18 11L22 19Q26 14 30 19Q36 17 37 22Q43 20 44 26C45 35 40 41 37 44L24 47Z"/>
    <path stroke="#efa66e" stroke-width="3" d="M13 28Q22 43 27 43L37 40M22 19 24 23M30 19 31 22M37 22V25"/>`,
  brush: `<g transform="rotate(38 25 25)"><rect x="20" y="24" width="10" height="25" rx="5" fill="#d98c48"/>
    <rect x="10" y="2" width="30" height="32" rx="14" fill="#f0b470"/>
    <rect x="13.5" y="5" width="23" height="24.5" rx="11" fill="#e28262" stroke="#a95634" stroke-width="1.4"/>
    <path d="M18 12 17 10M24 11 23 8M30 11 29 9M20 18 19 15M26 17 25 14M32 18 31 15M20 24 19 21M26 24 25 21M31 24 30 21" stroke="#783b2b" stroke-width="2.4"/>
    <path d="M23 38V43" stroke="#f8cd8a" stroke-width="2.4"/></g>`,
  lift: `<path d="M25 2 18 9H22V17H28V9H32Z" fill="#f58e72" stroke="#bf5744" stroke-width="2"/>
    <path fill="#ffd39e" d="M9 31Q6 27 10 25L21 20C26 17 29 21 26 24L21 27Q34 21 37 25C42 25 44 30 42 35L39 43L22 47L17 40Q14 38 9 40C5 41 2 35 7 33L13 32Z"/>
    <path d="M15 31 21 27M27 26 27 29M34 26 35 29" stroke="#ba7447" stroke-width="2"/>
    <path d="M21 43 40 39 41 45 23 49Z" fill="#82c2b7"/>`,
  rotate: `<path fill="#92c3b0" stroke="#397f71" d="M14 15Q1 18 3 26Q4 34 21 34L20 39 32 31 21 23 21 28Q0 26 14 15ZM36 34Q49 28 47 22Q44 13 28 14L29 9 17 17 29 24 28 20Q49 22 36 34Z"/>`,
  reset: `<path d="M11 15A17 17 0 1 1 9 32" stroke="#9a674a" stroke-width="5"/><path d="M4 7 5 22 19 19Z" fill="#9a674a" stroke="#9a674a" stroke-width="2"/>`,
};

export function icon(kind) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${kind === 'help' ? 3 : 2.2}" stroke-linecap="round" stroke-linejoin="round">${icons[kind]}</svg>`;
}
export function decorate() {
  for (const e of document.querySelectorAll('[data-icon]')) e.innerHTML = icon(e.dataset.icon);
  for (const e of document.querySelectorAll('[data-art]')) {
    e.innerHTML = `<svg aria-hidden="true" viewBox="-2 -2 54 54" fill="none" stroke="#945730" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${art[e.dataset.art]}</svg>`;
  }
}

// Draw tiny fabric samples with actual raised fibers and shared lighting.
export function sample(canvas, color, long = false, round = true) {
  const g = canvas.getContext('2d');
  canvas.width = round ? 108 : 252;
  canvas.height = round ? 108 : 96;
  const w = canvas.width,
    h = canvas.height;
  let seed = 602;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  g.fillStyle = color;
  if (round) g.fillRect(0, 0, w, h);
  else {
    g.beginPath();
    g.ellipse(w / 2, h * 0.89, w * 0.39, h * 0.62, 0, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < (round ? 1950 : 3000); i++) {
    const x = random() * w,
      y = random() * h;
    const u = (x / w - 0.5) * 2,
      v = y / h - 0.89;
    if (!round && (u * u) / 0.61 + (v * v) / 0.39 > 1) continue;
    const l = long ? 13 + random() * 16 : 4 + random() * 7;
    const dir = 0.52 * Math.sin(x * 0.07 + y * 0.16) + (random() - 0.5) * 1.4 + (round ? 0.25 : u * 0.85);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + dir * l * 0.48, y - l * 0.6, x + dir * l, y - l);
    g.lineWidth = 1.6;
    g.strokeStyle =
      random() > 0.5 ? (round ? '#fffdec25' : '#fffdec38') : round ? '#703c270f' : '#703c271a';
    g.stroke();
  }
  const shadow = g.createRadialGradient(w * 0.36, h * 0.31, h * 0.07, w * 0.45, h * 0.35, w * 0.61);
  shadow.addColorStop(0, '#fff8ed2b');
  shadow.addColorStop(0.45, '#76422500');
  shadow.addColorStop(1, '#67321b66');
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = shadow;
  g.fillRect(0, 0, w, h);
}
