// Front of the bath. The opening stays transparent so the plush can sit
// between this curved rim and the back of the tub.
function bubbles(points) {
  return points
    .map(
      ([x, y, r]) => `<g transform="translate(${x} ${y}) scale(${r / 10})">
    <circle r="10" fill="url(#tubBubble)" stroke="#efffff" stroke-width="1.1"/>
    <path d="M-7-2Q-6-6-2-7" fill="none" stroke="white" stroke-width="2.4"/>
    <path d="M4 7Q7 6 7 3" fill="none" stroke="#fff7da" stroke-width="1.3"/>
    <circle cx="1.4" cy="-6.9" r="1.1" fill="white"/>
  </g>`
    )
    .join('');
}

function foam(points) {
  return points
    .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#tubFoam)"/>`)
    .join('');
}

const foot = `<ellipse cx="107" cy="131" rx="32" ry="6" fill="url(#tubShadow)"/>
  <path d="M101 102H129C129 112 115 118 117 124Q121 133 104 133C87 133 85 124 92 119Q101 114 101 102Z" fill="url(#tubBrass)" stroke="#ab7544" stroke-width="1.3"/>
  <path d="M92 124Q104 117 117 123" stroke="#ba7636" stroke-width="2.4" fill="none"/>
  <path d="M94 125Q100 122 107 123" stroke="#fff3b6" stroke-width="2.7" fill="none"/>`;

const duck = `<g id="duckArt" stroke-linejoin="round">
  <path d="M425 31Q443 21 458 30Q475 38 485 25C491 19 495 41 485 50C472 63 425 67 419 49Q416 39 425 31Z" fill="url(#tubDuck)" stroke="#d88729" stroke-width="1.5"/>
  <path d="M456 39Q469 41 476 37C483 37 475 51 459 51Q447 51 448 44Q448 39 456 39" fill="#e99a31"/>
  <path d="M454 38Q468 40 475 35C482 35 475 48 459 49Q447 49 447 43Q447 38 454 38" fill="url(#tubDuck)"/>
  <path d="M419 28C415 16 423 5 435 5C449 4 459 14 457 27Q456 35 447 40L429 40Q421 38 419 28Z" fill="url(#tubDuck)"/>
  <path d="M419 29C415 16 423 5 435 5C449 4 459 14 457 27" fill="none" stroke="#dc922c" stroke-width="1.5"/>
  <path d="M424 15Q428 9 436 9" stroke="#fff9bc" stroke-width="3.7" fill="none"/>
  <path d="M420 24C415 26 409 24 407 27C405 32 418 36 424 31Q426 27 420 24Z" fill="#f5803d" stroke="#c46927" stroke-width="1.3"/>
  <path d="M410 28Q416 30 422 28" stroke="#ffbd62" stroke-width="1.6" fill="none"/>
  <ellipse cx="429" cy="22" rx="3.6" ry="4.1" fill="#4f2d21"/>
  <circle cx="428" cy="20.6" r="1.22" fill="white"/>
  <ellipse cx="437" cy="28.5" rx="5.1" ry="2.9" fill="#ff905a"/>
</g>`;

const enamel = 'M17 39C35 114 76 122 270 122S505 114 523 39C437 75 103 75 17 39Z';
const drips =
  'M35 47C38 40 46 41 51 46C57 36 70 36 75 48C88 43 99 50 96 59C106 54 119 59 117 70C115 82 100 81 97 75C90 86 79 73 79 87C80 99 67 100 68 86Q69 73 60 71C51 69 58 59 49 60Q31 63 35 47Z';
export const tubArt = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 540 140" width="100%" height="100%" stroke-linecap="round">
  <defs>
    <radialGradient id="tubShadow">
      <stop stop-color="#584630" stop-opacity=".49"/>
      <stop offset=".65" stop-color="#604426" stop-opacity=".23"/>
      <stop offset="1" stop-color="#644123" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tubBrass" x2="1" y2=".25">
      <stop stop-color="#b37137"/><stop offset=".23" stop-color="#ffcc6f"/>
      <stop offset=".43" stop-color="#ffe79c"/><stop offset=".71" stop-color="#dd9340"/>
      <stop offset="1" stop-color="#9a5630"/>
    </linearGradient>
    <linearGradient id="tubBody" x2="0" y2="1">
      <stop stop-color="#52a297"/><stop offset=".36" stop-color="#97dbcb"/>
      <stop offset=".53" stop-color="#a9e3d5"/><stop offset=".78" stop-color="#80cabb"/>
      <stop offset=".95" stop-color="#58ac9f"/><stop offset="1" stop-color="#4f9f91"/>
    </linearGradient>
    <linearGradient id="tubGlaze">
      <stop stop-color="#17685d" stop-opacity=".21"/><stop offset=".12" stop-color="white" stop-opacity=".3"/>
      <stop offset=".36" stop-color="#effff0" stop-opacity=".16"/>
      <stop offset=".69" stop-color="#d9ffe8" stop-opacity=".04"/>
      <stop offset=".94" stop-color="#237567" stop-opacity=".19"/>
      <stop offset="1" stop-color="#18564c" stop-opacity=".43"/>
    </linearGradient>
    <linearGradient id="tubLip" x2="0" y2="1">
      <stop stop-color="#e2fff2"/><stop offset=".38" stop-color="#fffeea"/>
      <stop offset=".75" stop-color="#fffdf0"/><stop offset=".94" stop-color="#d8ecdc"/>
      <stop offset="1" stop-color="#b7d7c9"/>
    </linearGradient>
    <radialGradient id="tubDuck" cx=".32" cy=".2" r=".83">
      <stop stop-color="#ffed83"/><stop offset=".49" stop-color="#ffdd4c"/>
      <stop offset=".83" stop-color="#ffc030"/><stop offset="1" stop-color="#f4a52b"/>
    </radialGradient>
    <radialGradient id="tubFoam" cx=".36" cy=".23" r=".83">
      <stop stop-color="white"/><stop offset=".49" stop-color="#fbffff"/>
      <stop offset=".82" stop-color="#e3f5f8"/><stop offset="1" stop-color="#c6e7eb"/>
    </radialGradient>
    <radialGradient id="tubBubble" cx=".44" cy=".42" r=".63">
      <stop stop-color="#ecffff" stop-opacity=".18"/><stop offset=".55" stop-color="#e4faff" stop-opacity=".47"/>
      <stop offset=".77" stop-color="#a1daee" stop-opacity=".8"/><stop offset=".88" stop-color="#f9e0f4" stop-opacity=".93"/>
      <stop offset="1" stop-color="#faffff"/>
    </radialGradient>
  </defs>
  <ellipse cx="270" cy="120" rx="243" ry="20" fill="url(#tubShadow)"/>
  ${foot}<g transform="translate(540) scale(-1 1)">${foot}</g>
  <path d="${enamel}" fill="url(#tubBody)" stroke="#4e9285" stroke-width="1.5"/>
  <path d="${enamel}" fill="url(#tubGlaze)"/>
  <path d="M20 46C105 85 435 85 520 46L514 61C433 93 107 93 26 61Z" fill="#286d69" opacity=".24"/>
  <path d="M51 79Q60 93 94 99" fill="none" stroke="#f7fff4" stroke-width="6" opacity=".68"/>
  <path d="M105 101L115 102M127 102L130 103" fill="none" stroke="#f7fff4" stroke-width="4" opacity=".7"/>
  <path d="M418 110Q475 104 491 83" fill="none" stroke="#adf3df" stroke-width="2.2" opacity=".59"/>
  <path d="M5 32Q7 27 15 29C118 67 418 67 525 29Q533 27 535 32Q540 40 530 45C456 85 84 85 10 45Q0 40 5 32Z" fill="url(#tubLip)" stroke="#74a799" stroke-width="1.5"/>
  <path d="M15 34C121 74 419 74 525 34" stroke="white" stroke-width="5.5" fill="none"/>
  <path d="M32 50C121 82 416 82 509 50" fill="none" stroke="#aac9ba" stroke-width="1.7"/>
  <g transform="translate(270 96)">
    <ellipse cy="3" rx="22" ry="17" fill="url(#tubShadow)"/>
    ${Array.from({ length: 6 }, (_, i) => `<ellipse cy="-8" rx="5.3" ry="6.7" transform="rotate(${i * 60})" fill="#fff8e4"/>`).join('')}
    <circle r="6.1" fill="#dc9c3e"/>
    <circle cy="-.7" r="5.8" fill="url(#tubDuck)"/>
    <circle cx="-1.8" cy="-3" r="1.6" fill="#fff7b9"/>
  </g>
  ${foam([
    [18, 31, 8],
    [34, 29, 14],
    [54, 24, 20],
    [80, 31, 12],
    [99, 37, 16],
    [126, 42, 9],
    [137, 47, 6],
    [376, 49, 6],
    [387, 45, 10],
    [407, 43, 9],
    [486, 35, 13],
    [505, 29, 15],
    [521, 30, 8],
  ])}
  ${duck}
  ${foam([
    [23, 38, 12],
    [43, 35, 12],
    [64, 35, 17],
    [85, 43, 13],
    [107, 47, 11],
    [119, 42, 12],
    [134, 48, 7],
    [148, 50, 6],
    [171, 53, 4],
    [367, 55, 5],
    [387, 52, 8],
    [403, 51, 15],
    [421, 49, 9],
    [435, 51, 11],
    [450, 56, 8],
    [462, 57, 6],
    [478, 49, 12],
    [488, 40, 11],
    [503, 35, 8],
  ])}
  <path d="${drips}" fill="#428580" opacity=".25" transform="translate(0 3)"/>
  <path d="${drips}" fill="#effcfc"/>
  ${foam([
    [43, 47, 10],
    [61, 49, 14],
    [84, 54, 18],
    [99, 61, 8],
    [109, 67, 10],
    [395, 60, 10],
    [413, 65, 8],
    [418, 58, 10],
    [437, 61, 8],
    [497, 47, 14],
    [510, 45, 7],
  ])}
  <path d="M71 81V88" stroke="white" stroke-width="3"/>
  ${bubbles([
    [12, 12, 5],
    [27, 18, 7],
    [56, 35, 9],
    [84, 15, 5],
    [108, 13, 10],
    [127, 20, 3],
    [103, 59, 5],
    [30, 58, 6],
    [140, 53, 9],
    [151, 34, 4],
    [164, 51, 5],
    [377, 54, 5],
    [400, 32, 5],
    [423, 58, 8],
    [457, 53, 4],
    [500, 13, 7],
    [515, 19, 4],
    [485, 61, 8],
    [391, 78, 5],
  ])}
</svg>`;
