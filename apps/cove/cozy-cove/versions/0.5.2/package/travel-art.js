// Small, reusable cut-paper shapes. The artwork uses a 600 × 300 picture plane.
const paper = '#fff9dc',
  gold = '#ffcc4c',
  ink = '#532a36';
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const shape = (fill, d, stroke = 'none', width = 2) =>
  `<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (c, w, d) => shape('none', d, c, w);
const dot = (color, x, y, rx, ry = rx) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const rect = (c, x, y, w, h, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const group = (x, y, s, art, angle = 0, flip = false) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${flip ? -s : s} ${s})">${art}</g>`;
const paint = (id) => `url(#@${id})`;
const gradient = (id, colors, radial = false) => {
  const type = radial ? 'radialGradient' : 'linearGradient';
  const stops = colors.split(' ');
  return (
    `<${type} id="@${id}" ${radial ? '' : 'x2="0" y2="1"'}>` +
    stops
      .map((color, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="#${color}"/>`)
      .join('') +
    `</${type}>`
  );
};
const halo = (x, y, r) => dot(paint('halo'), x, y, r);
const star = (x, y, s, c = paper) =>
  group(x, y, s, shape(c, 'M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11'));
const stars = (h) =>
  '<g class="travel-spark">' +
  repeat(40, (i) => dot(paper, (i * 103) % 599, (i * 41) % h, [1, 1.4, 1.8][i % 3])) +
  star(120, 32, 0.8) +
  star(469, 66, 0.65) +
  star(356, 24, 0.56) +
  star(282, 87, 0.65) +
  '</g>';
const sun = (x, y, r) => halo(x, y, r * 3) + dot('#fff6c3', x, y, r + 3) + dot(paper, x, y, r);
const cloud = (x, y, s, color = paper) =>
  group(
    x,
    y,
    s,
    shape(color, 'M-64 0q4-9 20-9q5-15 20-12a25 25 0 0 1 48 4q21-6 25 11q11-2 17 6z') +
      line(color, 3, 'M-45 7h43m10 0h8'),
  );
const waves = (y, color) =>
  repeat(28, (i) => {
    const x = (i * 107) % 585,
      width = 8 + ((i * 5) % 25);
    return rect(color, x, y + ((i * 23) % 62), width, i % 4 === 0 ? 3 : 2, 1);
  });
const leaf = (x, y, s, angle, color) =>
  group(
    x,
    y,
    s,
    shape(color, 'M0 8L-13 3-9 0-14-6-5-4-5-11-2-8 0-17 5-6 10-9 8-3 16-4 10 2 14 4z') +
      line('#7d4737', 1.3, 'M0 13V-4m0 8l6-5m-6 5l-7-6'),
    angle,
  );
const pine = (x, y, s, snow = true) =>
  group(
    x,
    y,
    s,
    shape('#4f3650', 'M-3 3l2-43h3L4 3z') +
      shape('#174259', 'M0-83l15 30-5-2 12 22-7-2 14 24-26 5-31-6 14-22-8 2 13-24-6 3z') +
      shape('#238280', 'M0-83l-16 32 6-4-12 23 9-3-15 23 25-8z') +
      (snow
        ? shape(
            '#dbf9ef',
            'M0-83l-16 32 11-6 6 3 8-5 7 8ZM-10-51l-11 18 14-5 9 4 7-6 12 7-12-18 2 7-10 4-6-3-8 3ZM-14-30l-14 18 19-5 9 3 9-4 19 7-14-20 2 8-8-1-8 4-10-4-7 3Z',
          )
        : ''),
  );
const pines = (x, y, n, size, snow = true) =>
  repeat(n, (i) =>
    pine(x + i * size * 26, y + ((i * 7) % 19), [1, 0.68, 0.86, 1.26, 0.76][i % 5] * size, snow),
  );
const blossom = (x, y, s, c = paper) =>
  group(x, y, s, repeat(5, (i) => group(0, 0, 1, dot(c, 0, -7, 4.7, 6), i * 72)) + dot(gold, 0, 0, 5));
const fern = (x, y, s, angle = 0, c = '#227462', light = '#91c744') =>
  group(
    x,
    y,
    s,
    shape(
      c,
      'M0 0Q-44-6-51-36Q-18-37 0 0Q-32-35-12-57Q2-55 1-17Q6-50 32-45Q29-19 0 0Q27-28 45-13Q43-2 0 0',
    ) + line(light, 2.6, 'M-31-25L0 0-10-38M18-33L0 0 31-12'),
    angle,
  );
const paw = (x, y, s) =>
  group(
    x,
    y,
    s,
    shape(paper, 'M-12 4q-1-9 11-10 12-1 13 9 0 9-12 7-11 2-12-6z', ink, 2.3) +
      line('#d29266', 1.5, 'M-4 9V5M3 9V5'),
  );

// Maple wears a tiny blue envelope at the knot of her scarf.
function maple(x, y, scale, pose, flip = false) {
  const happy = pose === 'picnic' || pose === 'bath',
    wind = pose === 'ship' || pose === 'rail';
  const fur = paint('fur'),
    patch = '#81433a',
    red = '#e7353d',
    warm = '#de754a';
  const body =
    (wind || pose === 'bath'
      ? ''
      : shape(warm, 'M-15 49C-45 71-77 51-71 34s16-11 15 2q-2 18 30-1z', ink, 3) +
        shape(patch, 'M-69 41Q-65 52-53 57L-45 45Q-52 46-56 38Z') +
        shape(paper, 'M-70 37q0-11 8-10q6 2 5 9z')) +
    (wind
      ? shape(fur, 'M-29 45Q-34 39-22 16H22Q34 40 27 45Z', ink, 3)
      : shape(fur, 'M-29 55Q-40 39-22 16H22Q38 40 27 56Q3 66-29 55Z', ink, 3) +
        dot(paper, 1, 43, 17, 17) +
        paw(-17, 55, 1) +
        paw(17, 55, 1));
  const scarf =
    (wind
      ? shape(red, 'M-21 16Q-48 14-66 24T-114 14l14 16-14 8q28 9 49-1t44-8z', ink, 2.5) +
        line(paper, 3, 'M-91 23l-3 18M-83 25l-3 16')
      : shape(red, 'M-13 18Q-53 10-55 37l14-2 4 7 21-17z', ink, 2.5)) +
    shape('#ba2132', 'M-25 14q-11 8 0 15L0 41 24 29q12-8 0-16z', ink, 2.6) +
    shape('#ff4a3d', 'M-30 16q-9 10 5 14 30 7 54-5l-1-11z', ink, 2.5) +
    group(
      1,
      36,
      1,
      rect('#412f39', -12, -8, 24, 17, 3) +
        rect('#359ade', -10, -6, 20, 13, 2) +
        shape('#80ddfa', 'M-10-6H10L0 2Z') +
        line(paper, 1.8, 'M-9-5L0 2 9-5') +
        dot(gold, 0, 2, 2.2),
      -6,
    );
  const eyes = happy
    ? line('#341e25', 3.8, 'M-21 0q5-9 11-1M11-1q6-8 11 1')
    : [-1, 1]
        .map((dir) => dot('#331c26', dir * 16, -2, 5.4, 7.1) + dot(paper, dir * 16 + 1, -5, 2.2))
        .join('');
  const face =
    shape(
      fur,
      'M-39-9L-36-39Q-35-47-28-43L-13-32Q0-36 14-32L31-44Q38-47 38-38L40-8C49 21 25 27 2 27S-47 23-39-9Z',
      ink,
      3.3,
    ) +
    shape(patch, 'M-38-9L-34-39Q-33-45-28-41L-14-31Q-7-33 1-32Q-6-26-5-17Q-2 5-16 9Q-38 16-39 4Z') +
    shape('#ff8f88', 'M-33-18l2-19 13 11zM21-27l12-10 1 20Z') +
    shape(paper, 'M-38 8Q-18 15-9 4Q-2-2 0-20Q4-7 7-2Q17 13 37 9Q34 25 2 25T-38 8') +
    dot('#ff8561', -23, 6, 6, 3.4) +
    dot('#ff8561', 24, 6, 6, 3.4) +
    eyes +
    line(ink, 2.1, 'M-6 9q3 4 7-1 3 5 7 1M1 8V5M-31 6l-15-2m16 6l-15 5M33 6l14-2m-15 6l14 5') +
    shape(ink, 'M-3 4Q1 2 5 4Q1 11-3 4') +
    (pose === 'bath'
      ? group(
          0,
          -35,
          1,
          rect('#8aaecc', -17, -6, 34, 14, 4) +
            rect(paper, -16, -8, 35, 12, 4) +
            line('#649fb5', 2, 'M-10-6v8m4-8v8'),
          -4,
        )
      : '');
  return group(
    x,
    y,
    scale,
    body +
      scarf +
      group(0, 0, 1, face, pose === 'mill' ? -12 : pose === 'bath' ? 5 : -4, flip) +
      (pose === 'mill'
        ? shape(warm, 'M19 49q-4-16 19-25l6 9q-14 22-25 16', ink, 2.6) + paw(41, 24, 0.98)
        : ''),
    0,
    flip,
  );
}

function postmark() {
  return group(
    554,
    44,
    1,
    '<g opacity=".88">' +
      dot('#fff4d5', 0, 0, 32) +
      dot('#ac453b', 0, 0, 29) +
      dot('#fff4d5', 0, 0, 26) +
      repeat(28, (i) => group(0, 0, 1, dot('#c45243', 0, -23.5, 1.15), (i * 360) / 28)) +
      shape('#be4838', 'M-11 7Q0-13 11 7C18 23 5 13 0 14S-19 22-11 7') +
      dot('#be4838', -14, -4, 3.8, 5.1) +
      dot('#be4838', 14, -4, 3.8, 5.1) +
      dot('#be4838', -5, -11, 4.3, 5.8) +
      dot('#be4838', 5, -11, 4.3, 5.8) +
      '</g>',
    19,
  );
}

function picnic() {
  const crown = (x, y, s, c, b) =>
    group(
      x,
      y,
      s,
      shape(
        b,
        'M-47 7Q-75-24-40-35Q-30-73 0-58Q34-64 38-36Q75-31 56-1Q57 35 23 31Q9 53-13 34Q-48 36-47 7',
      ) +
        shape(
          c,
          'M-47 7Q-75-24-40-35Q-30-73 0-58Q34-64 38-36Q75-31 56-1Q37 11 25 1Q14 20-9 6Q-31 23-47 7',
        ) +
        line('#ffdf63', 4, 'M-35-10l5-2m2-18l7-5m4 10l5 2M9-42l7 5M26-15l4-3M8-7l-5-2'),
    );
  return (
    gradient('autumn', 'b7ece5 ffe592 ffa841') +
    gradient('falls', '6cd6c4 89ebe4 ffffe1') +
    rect(paint('autumn'), 0, 0, 600, 210) +
    sun(278, 65, 32) +
    cloud(340, 66, 0.55) +
    shape('#f18a54', 'M0 155L194 49l60 56 34-21 46 36 121-76L600 92v115H0z') +
    repeat(9, (i) => crown(48 + i * 72, 118 - ((i * 13) % 35), 0.8, '#ffba2e', '#d36c31')) +
    shape('#733846', 'M236 175l20-66 48-9 9-22 62 3 16-9 68 7 56-19 85 23v120H232z') +
    shape('#ae5946', 'M306 109l18-28h20l-5 30-22 15zm164-26 35 4 7 43-26-7zm46 9 55-9v56l-38-5z') +
    rect('#29aaa4', 0, 168, 600, 100) +
    waves(170, '#b5fae0') +
    shape(paint('falls'), 'M325 87q79-9 131-3q-7 43 22 90H311q32-70 14-87Z') +
    line(
      paper,
      5,
      'M330 87q46-5 59-3m19 0h40M345 89q6 20 2 33m-4 17-3 12M370 90l-3 45m44-47 3 24m1 9 2 21m19-50 14 65',
    ) +
    line('#3ebaa8', 4, 'M361 96l-6 58m39-57 1 28M426 96l4 23') +
    dot('#ceffed', 389, 173, 106, 12) +
    repeat(10, (i) => dot(paper, 302 + i * 19, 166 + (i % 3), 15, 9 + ((i * 13) % 15))) +
    repeat(8, (i) => dot(paper, 312 + i * 21, 133 + ((i * 19) % 16), 2 + (i % 3))) +
    shape('#a7a12d', 'M-20 147Q116 149 181 179T340 213q104 40 149 6t123-58v146H-20z') +
    shape('#69943b', 'M-10 244Q188 187 399 253Q523 268 600 188V310H-10Z') +
    shape('#694039', 'M7 224Q92 180 47-19l59 1-2 95 69-42 5 6-72 64q-18 85 31 109l-57-7-36 16Z') +
    line('#a4522d', 8, 'M89 62q-9 126 5 134M61 180q10-33 4-68') +
    crown(120, 5, 1.47, '#fe9932', '#c94423') +
    crown(225, 2, 0.77, '#ffd14e', '#ee7328') +
    crown(7, 37, 1.17, '#e64626', '#ad3023') +
    crown(549, 25, 1.46, '#ff8b2e', '#d14426') +
    crown(587, 141, 0.98, '#f6521c', '#a84425') +
    shape('#fff89933', 'M205 39L80 239l49 7L235 41zm45-2L134 254l24-5L264 42Z') +
    '<defs><pattern id="@cloth" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(7)"><rect width="28" height="28" fill="#fff3d0"/><path fill="#f94640" fill-opacity=".55" d="M0 0h28v14H0z"/><path fill="#e6322c" fill-opacity=".55" d="M0 0h14v28H0z"/></pattern></defs>' +
    shape(paint('cloth'), 'M88 187L363 207L426 290L23 264Z', paper, 5) +
    dot('#ac3b3066', 207, 239, 94, 14) +
    maple(207, 163, 1.27, 'picnic') +
    group(
      336,
      235,
      1,
      line(ink, 9, 'M-32-6q8-87 62 0') +
        line('#fcad45', 5, 'M-32-6q8-87 62 0') +
        dot('#df3f2d', -16, -16, 15) +
        dot('#e5e247', 4, -15, 15) +
        dot('#fb5e31', 19, -15, 14) +
        shape('#67963c', 'M-17-29q-14-15-21-4l21 4M15-26q4-22 21-13q-10 12-21 13') +
        shape('#cc6f2d', 'M-38-14h76l-7 37h-61z', ink, 3) +
        line('#ffd266', 5, 'M-26-10l4 27m10-28 2 30m11-30v30m11-30-2 30m17-30-6 30M-39-13h78') +
        line('#9c4826', 3, 'M-32 0h65M-30 13h61'),
    ) +
    dot('#dc2f23', 276, 249, 14, 12) +
    line('#563730', 3, 'M276 239l-3-10') +
    dot(paper, 271, 244, 3) +
    repeat(9, (i) =>
      leaf(
        43 + i * 64,
        75 + ((i * 71) % 190),
        0.65 + (i % 3) * 0.15,
        i * 61,
        i % 2 ? '#ffb61f' : '#f04a1c',
      ),
    ) +
    fern(33, 300, 1.72, 20) +
    fern(549, 296, 1.55, -19) +
    fern(466, 319, 1.34, 30) +
    blossom(55, 275, 1.1) +
    blossom(89, 292, 0.84) +
    blossom(533, 267, 1.25) +
    blossom(570, 253, 0.67) +
    star(394, 189, 0.9) +
    star(301, 116, 0.8) +
    leaf(291, 89, 1.2, 25, '#e54c27')
  );
}

function windowFrame(x, y, s) {
  return group(
    x,
    y,
    s,
    rect('#4b2736', -14, -17, 28, 35, 4) +
      rect('#ffcf59', -11, -14, 22, 28, 3) +
      line('#b55a31', 3, 'M0-15V14M-11-2h22') +
      halo(0, 0, 38),
  );
}
const glow = (x, y, r) => halo(x, y, r) + dot('#fff86c', x, y, 3.2);
function mill() {
  return (
    gradient('dusk', '272857 7964a3 f39889 ffac66') +
    gradient('lake', '964676 183569 143259') +
    rect(paint('dusk'), 0, 0, 600, 190) +
    stars(115) +
    shape('#ffe8a6', 'M243 26a24 24 0 1 0 34 27Q238 67 243 26') +
    shape('#5a477d', 'M0 158L135 85l64 25 61-19 101 56L600 66v125H0Z') +
    pines(19, 172, 14, 0.89, false) +
    pines(520, 181, 5, 1.37, false) +
    rect(paint('lake'), 0, 178, 600, 122) +
    waves(180, '#ca7497') +
    shape('#e79261', 'M363 184h110l-23 7 16 8-63-2-10-8h-21zm31 18h54l-14 5 18 2-30 4-13-6z') +
    shape('#d17a52', 'M300 95h85l49-51 60 52v77H300Z', ink, 4) +
    shape('#91473b', 'M309 110h76v64h-76z') +
    line('#673240', 7, 'M389 91v85m95-79v78M379 127h112M301 172h210') +
    shape('#823447', 'M274 103l43-64h121l68 66-19 1-53-52-50 55z', ink, 4) +
    line('#f8854f', 6, 'M281 99l38-59h119l64 62M384 101l50-55M316 60h87M324 83h53') +
    windowFrame(435, 96, 0.92) +
    windowFrame(462, 149, 1) +
    windowFrame(407, 149, 0.94) +
    shape('#6c4054', 'M462 66v-39l17 2v53z', ink, 3) +
    line('#e78553', 4, 'M456 27h27') +
    group(
      331,
      147,
      1,
      dot('#552c36', 0, 0, 54) +
        dot('#ad5241', 0, 0, 49) +
        dot('#5d2b42', 0, 0, 42) +
        repeat(10, (i) =>
          group(0, 0, 1, rect('#d47649', -3, -48, 7, 52) + rect('#dda066', -12, -56, 23, 7, 2), i * 36),
        ) +
        dot('#733437', 0, 0, 14) +
        dot('#ffc059', 0, 0, 6),
    ) +
    line('#f9c5b8', 4, 'M272 191q50 6 102-1m-8 6h21m-121-9h-12') +
    shape('#693353', 'M0 210h253l96 90H0Z', ink, 4) +
    line('#d57953', 6, 'M0 212h251M0 243h284M0 280h320M67 210l-36 90m205-90 53 90') +
    group(38, 26, 1.5, pine(8, 117, 1.3, false)) +
    line(ink, 3, 'M-8 10Q105 76 211-4') +
    repeat(6, (i) => {
      const x = 10 + i * 34,
        y = 19 + i * 16 - i * i * 3.45;
      return rect('#ff7c35', x - 6, y, 14, 22, 7) + glow(x + 1, y + 11, 25);
    }) +
    dot('#44213d', 149, 244, 77, 11) +
    maple(145, 168, 1.22, 'mill') +
    group(
      253,
      236,
      1,
      shape('#82d9bf66', 'M-13-19h26q11 25 2 37h-30q-9-12 2-37', paper, 2) +
        rect('#b96b4c', -16, -26, 32, 9, 2) +
        glow(-6, 0, 18) +
        glow(7, 9, 16),
    ) +
    fern(572, 290, 1.73, -22, '#142548', '#338785') +
    fern(23, 299, 1.73, 11, '#142548', '#338785') +
    fern(479, 317, 1.36, -10, '#142548', '#338785') +
    '<g class="travel-spark">' +
    [
      [220, 116, 33],
      [252, 88, 19],
      [70, 155, 16],
      [94, 78, 22],
      [409, 235, 20],
      [497, 261, 29],
      [544, 143, 18],
      [522, 212, 25],
      [327, 245, 18],
      [35, 214, 17],
    ]
      .map((p) => glow(...p))
      .join('') +
    star(220, 116, 1.2) +
    '</g>'
  );
}

function sailing(x, y, s) {
  return group(
    x,
    y,
    s,
    line(ink, 4, 'M0-89V0') +
      shape('#fb6240', 'M1-89l-29 5 28 8Z') +
      shape(paper, 'M5-79Q39-52 48-6H5zM-5-68V-5h-38z') +
      shape('#ff9564', 'M6-44l30 4 5 12-35-6z') +
      shape('#c74d3a', 'M-57-1Q-4 3 59-2L40 16H-35Z', ink, 2.8) +
      line('#ffde80', 4, 'M-43 6h84') +
      line(paper, 3.4, 'M-60 17h117m-78 7h56'),
  );
}
function shell(x, y, s, rotation) {
  return group(
    x,
    y,
    s,
    shape(
      '#ffa6a1',
      'M-7 11Q-29-4-17-10Q-16-17-9-14Q-4-23 2-17Q13-22 13-12Q24-12 19 1L8 11V16H-8Z',
      '#c15151',
      2.2,
    ) + line(paper, 2.8, 'M0 9V-14M4 8l6-18M8 8l8-12M-11-10l7 18M-16-5l9 14M-6 11H6'),
    rotation,
  );
}
function reef() {
  return (
    gradient('day', '38b5e7 7ee3e5 fff6bf') +
    gradient('tide', '028ab6 12c9c2 74e9c8') +
    rect(paint('day'), 0, 0, 600, 145) +
    sun(383, 54, 32) +
    cloud(92, 78, 1.4) +
    cloud(325, 75, 0.66) +
    cloud(499, 97, 1.18) +
    shape(
      '#348b93',
      'M0 149l27-27 47 2 23-18 34 27 23-6 37 21 130-6 71-16 44-22 20 7 38-19 43 34 63-2v42z',
    ) +
    rect(paint('tide'), 0, 142, 600, 132) +
    waves(147, '#c2fff0') +
    sailing(180, 132, 0.85) +
    line('#2f6371', 3, 'M282 55q10-4 17 5 5-12 17-10M307 36q6-2 10 3 5-6 11-6') +
    shape('#ffdb87', 'M0 254Q111 276 257 216Q421 160 600 194V300H0Z') +
    line(paper, 6, 'M0 254Q111 276 257 216Q421 160 600 194') +
    shape('#9b5836', 'M581 220Q536 94 454 77l5-14q102 13 153 155Z', ink, 4) +
    line('#f3994c', 6, 'M505 89l-8 10m47 16-11 10m37 22-12 9m34 19-13 14') +
    group(
      460,
      68,
      1,
      repeat(6, (i) =>
        group(
          0,
          0,
          [1, 0.92, 1.14, 1.2, 1.12, 0.99][i],
          shape(
            i % 2 ? '#0b7966' : '#09936b',
            'M0 0Q45-73 122-6L91-8l6-7-16 6H67l6-8-16 8-16 2 10-10-22 12z',
          ) + line('#aedc50', 3, 'M2-2Q41-35 100-14'),
          [-128, -78, -20, 30, 163, 207][i],
        ),
      ),
    ) +
    dot('#996337', 460, 74, 13) +
    dot('#b7803b', 480, 72, 12) +
    dot('#85502d', 476, 83, 10) +
    repeat(17, (i) => dot('#edaa61', 242 + ((i * 67) % 382), 214 + ((i * 31) % 91), 4, 2)) +
    dot('#d5845688', 413, 238, 96, 15) +
    maple(402, 163, 1.24, 'shore', true) +
    group(
      402,
      122,
      1,
      shape('#ffbd43', 'M-40-4Q-34-48 4-42Q38-38 42-1z', ink, 3) +
        shape('#f54d45', 'M-36-20Q-4-13 38-20L43-5H-39z') +
        shape('#ffe285', 'M-63-9Q0-5 60-12Q58 5-5 7Q-66 6-63-9Z', ink, 3) +
        blossom(37, -15, 1.03),
      9,
    ) +
    shell(306, 235, 1.06, 23) +
    shell(443, 264, 0.83, -19) +
    shell(510, 212, 0.67, 18) +
    group(
      208,
      265,
      1,
      shape('#fa7248', 'M0-25L8-8 26-6 12 5 16 23 0 12-17 23-12 5-26-6-7-8Z', '#c54a37', 2) +
        repeat(5, (i) => group(0, 0, 1, dot(paper, 0, -12, 2), i * 72)),
    ) +
    fern(29, 299, 1.63, 13) +
    fern(593, 310, 1.71, -22) +
    line('#eb663f', 12, 'M81 304l7-35-7-24m3 30-21-8-9-23m32 30 23-14 6-32m-5 26 18-7 6-12') +
    line('#ff9a69', 4, 'M85 300l7-29-8-23m22 11 7-25M64 266l-8-22') +
    blossom(539, 282, 1.7, '#ff684e') +
    blossom(573, 264, 1.3, paper) +
    group(
      56,
      188,
      1,
      shape('#ff9c2d', 'M-12 0q10-18 29 0-16 17-29 0l-12 9V-9z') +
        dot(ink, 8, -1, 2) +
        line(paper, 4, 'M-4-5v10'),
    ) +
    dot(paper, 68, 173, 2) +
    dot(paper, 73, 162, 3) +
    star(152, 171, 0.92) +
    star(279, 149, 0.77) +
    star(91, 192, 0.68) +
    star(260, 229, 0.9)
  );
}

function ferry() {
  return (
    gradient('night', '132243 21457f 4665a4 bf7194') +
    gradient('water', '32669a 135180 16294d') +
    rect(paint('night'), 0, 0, 600, 200) +
    stars(144) +
    sun(293, 79, 39) +
    dot('#f9e4ac', 310, 60, 7) +
    dot('#f9e4ac', 321, 72, 3.7) +
    dot('#f9e4ac', 273, 96, 4.2) +
    cloud(341, 114, 0.82, '#c8bdd3') +
    cloud(52, 83, 0.66, '#d4c4da') +
    shape('#463e77', 'M0 182l62-51 95 17 50-25 64 40 114-32 97 13 62-11 56-27v91H0Z') +
    shape('#2d3762', 'M0 182l58-17 68 2 58-16 33 5 64 21 55-14 66-19 100 16 98-23v56H0Z') +
    rect(paint('water'), 0, 182, 600, 120) +
    waves(184, '#8eb4e1') +
    waves(244, '#4b7baa') +
    shape(
      '#fbe1b6',
      'M267 186h70l-24 6 12 4-35 2 13 5h25l-21 6 11 5h-51l24-6-22-6 8-3-17-6 14-1zM281 221h39l-17 4h-17zM253 231h58l26 5h-66zM233 252h30l-15 5h-33z',
    ) +
    shape('#132949', 'M0 91L51 121l51 37 49-9 42 10 39 23 11 17H0Z') +
    shape('#266181', 'M0 148L111 148 152 158 125 181 62 177 50 189 0 184Z') +
    shape('#243b58', 'M81 157l69-11 40 12-37 6 19 33h-64z') +
    pines(2, 151, 5, 0.81, false) +
    pine(180, 171, 0.61, false) +
    line('#8dceda', 4, 'M0 201h238m-36-7 9-6m-7 6-2-13m-168 11 9-6M77 207h55') +
    group(
      131,
      148,
      1,
      shape('#fff0c9', 'M-16-79L-24 2Q-3 12 25 1L16-79Z', '#332a4b', 3) +
        shape('#ea4b47', 'M-17-63l35 4 1 19-38-6zM-21-24l44 5 1 17-47-4z') +
        shape('#63395855', 'M-16-81L-24 1l20 5-6-87z') +
        shape('#37435d', 'M-24-88H24V-78H-24Z M-6-9q5-9 12 0V7H-6Z', ink) +
        rect(gold, -16, -108, 32, 20) +
        line(ink, 3, 'M-17-110V-87M17-110V-87M-6-110V-87M6-110V-87M0-130V-114') +
        shape('#ff5252', 'M-24-108q8-15 24-15t24 15z', ink, 3) +
        halo(0, -98, 56) +
        shape('#ffe89744', 'M10-104l473-77v122L10-92Z') +
        shape('#fff6b9a1', 'M10-104l461-75v38L10-97Z') +
        dot(paper, 0, -99, 8),
    ) +
    line('#2b2840', 5, 'M298-10Q507 94 630 32') +
    repeat(5, (i) =>
      group(
        326 + i * 45,
        4 + 21 * i - i * i * 2.8,
        0.85,
        shape(['#ff6163', '#f6be2b', '#66e2d4'][i % 3], 'M-15-6L13 1 0 23Z'),
        -6,
      ),
    ) +
    shape('#834336', 'M291 211Q474 211 630 145V310H343Z', ink, 4) +
    shape('#2e5362', 'M294 240Q485 225 620 164L617 278Q474 327 323 281Z', ink, 4) +
    line('#ff8150', 9, 'M303 263Q496 267 631 215') +
    shape('#efd2aa', 'M280 204Q467 204 625 147L610 173Q433 229 308 238Z', ink, 3) +
    repeat(
      3,
      (i) =>
        dot('#ffbb54', 397 + i * 74, 276 - i * i * 7, 13) +
        dot('#283052', 397 + i * 74, 276 - i * i * 7, 8),
    ) +
    maple(431, 132, 1.27, 'ship', true) +
    line('#ffcd77', 7, 'M329 235V171m227 32V158') +
    line('#412c44', 11, 'M314 190Q467 202 620 149') +
    line('#eb9752', 5, 'M314 187Q467 199 620 146') +
    paw(396, 193, 1.23) +
    paw(461, 187, 1.23) +
    group(
      328,
      170,
      0.9,
      rect('#ffca45', -12, -17, 24, 34, 5) +
        line(ink, 5, 'M-14-16h28m-28 31h28') +
        halo(0, 0, 37) +
        line(paper, 3, 'M-7-8V5'),
    ) +
    shape('#72c9e9', 'M0 292Q48 240 120 274T280 273L246 249Q287 248 318 276Q356 299 454 285L427 305H0Z') +
    line('#d6fcf5', 6, 'M2 293Q48 240 120 274T280 273L246 249Q283 248 318 276Q344 290 387 290') +
    dot('#ddfff7', 271, 238, 6) +
    dot('#ddfff7', 250, 230, 3.4) +
    star(191, 244, 0.8) +
    star(71, 214, 0.65) +
    star(307, 186, 0.78)
  );
}

const mountain = (x, y, s, a, b) =>
  group(
    x,
    y,
    s,
    shape(a, 'M-160 134L-81 56-65 57-14 2 0 0 69 68 87 62 150 134Z') +
      shape(b, 'M-82 56L-65 57-14 2 0 0-11 46 27 73-1 60 9 101-19 60-83 134H-136Z') +
      shape(
        '#fff4eb',
        'M-105 83L-81 56-65 57-14 2 0 0 38 37 5 25 16 44-10 30-16 54-22 38-43 57-33 36-67 78-66 63Z',
      ) +
      shape('#e5d6fb', 'M-7 10L0 0 38 37 5 25 16 44-10 30 3 32Z'),
  );
const gem = (x, y, s, a, b, angle) =>
  group(
    x,
    y,
    s,
    shape(a, 'M-15 0L-18-54 3-86 17-60 16 0Z', '#eeeaff', 2.8) +
      shape(b, 'M-13-54L3-85 6-50 0-5-14-18Z') +
      shape('#ffffffa1', 'M-15-54L3-86 0-59 15-61 7-51Z') +
      line(paper, 2.6, 'M3-85L5-53 0-7 M-12-48L-11-29'),
    angle,
  );
const stones = (x, y, s) =>
  group(
    x,
    y,
    s,
    shape('#4b4d75', 'M-48 0L-38-25-12-37 18-33 42-19 52 0Z') +
      shape('#79789c', 'M-47 0L-38-25-12-37 18-33 2-23-5-5z') +
      shape('#deffff', 'M-50-6Q-46-37-18-41Q29-51 48-13Q21-24 6-13T-21-12Q-29-19-50-6Z'),
  );

function springs() {
  return (
    gradient('sunrise', '759bcc f098ac ffd098 fff2b9') +
    gradient('pool', '46c5c7 48e8d5 1282a2') +
    rect(paint('sunrise'), 0, 0, 600, 205) +
    sun(254, 65, 37) +
    cloud(150, 83, 0.77, '#ffe7cf') +
    cloud(423, 57, 0.65, '#ffdabc') +
    mountain(410, 58, 0.93, '#a989bc', '#ddbbdf') +
    mountain(47, 64, 0.89, '#b27695', '#f7aeb7') +
    mountain(188, 27, 1.18, '#6b649b', '#d68a9b') +
    mountain(9, 104, 0.56, '#676793', '#936696') +
    shape('#fbf1ee', 'M0 144Q72 175 159 153T343 152Q454 186 600 117V220H0Z') +
    pines(23, 173, 8, 0.71) +
    pines(501, 160, 7, 1.03) +
    rect(paint('pool'), 0, 175, 600, 129) +
    waves(175, '#bcf9e7') +
    stones(49, 178, 1.23) +
    stones(132, 186, 0.91) +
    stones(221, 174, 0.74) +
    stones(501, 176, 1.11) +
    gem(103, 164, 0.78, '#9363e7', '#b99cff', -24) +
    gem(76, 166, 1.14, '#157eb5', '#70dfff', 10) +
    gem(120, 176, 0.53, '#496bd2', '#ac99fe', 31) +
    gem(529, 185, 0.92, '#8871e0', '#e39ce8', -19) +
    gem(547, 181, 1.26, '#087aaa', '#6bf8dc', 18) +
    stones(126, 199, 0.69) +
    stones(33, 198, 0.99) +
    stones(571, 195, 0.93) +
    maple(351, 166, 1.21, 'bath') +
    dot('#5de2d1', 357, 236, 125, 19) +
    dot('#0fb1b2', 355, 225, 106, 18) +
    line('#99ffff', 3, 'M272 237q54 21 148 5M423 241l48-10') +
    shape('#36cbbb', 'M268 205Q289 210 316 207T362 210Q408 202 442 207V230H268Z') +
    line(
      paper,
      4,
      'M244 215q44-6 61-2t30-3m11 1q25-5 64-3t46 4m-41 14 54-6m-136 23q21-5 52-1m-124-14 24 2',
    ) +
    paw(315, 210, 1.06) +
    paw(387, 210, 1.06) +
    group(
      217,
      218,
      0.93,
      shape('#ffcd2d', 'M13-5Q-32-19-34-8Q-30 16 0 16Q22 17 25-1Z', ink, 3) +
        dot(ink, 12, -13, 18) +
        dot('#ffdc32', 12, -13, 15.4) +
        dot(ink, 17, -17, 2.8) +
        shape('#fc6c2b', 'M24-12l15 4-15 5z', ink, 2) +
        dot('#ffab13', -8, 2, 11, 6) +
        line(paper, 3, 'M-35 16h70'),
    ) +
    line(
      '#fff6ead1',
      7,
      'M250 166c25-34-25-33-5-67M284 152c20-17-8-22 2-38M461 190c34-31-24-35 1-70M490 164q5-10-2-20',
    ) +
    stones(495, 301, 1.2) +
    stones(157, 313, 1.39) +
    stones(73, 278, 0.85) +
    gem(71, 319, 1, '#5263d5', '#bb91fd', -24) +
    gem(93, 322, 1.29, '#175893', '#49e9f7', 10) +
    gem(115, 325, 0.89, '#9763ec', '#e79cff', 33) +
    gem(558, 309, 1.19, '#565bd3', '#9f8df9', -9) +
    gem(532, 311, 0.96, '#148bc2', '#74f2ff', -32) +
    '<g class="travel-spark">' +
    star(63, 96, 1) +
    star(131, 142, 0.8) +
    star(534, 101, 1.1) +
    star(128, 252, 1.13) +
    star(542, 223, 1.22) +
    star(297, 272, 0.65) +
    star(415, 90, 0.9) +
    '</g>'
  );
}

function train() {
  return (
    gradient('arctic', '081f50 214a90 7056a3 f092a5') +
    gradient('aurora', '45ffa500 25e4cf82 8fffb9') +
    gradient('curtain', '7368ff00 637aff9e bfabff') +
    gradient('inside', 'ffeb94 ec7234 b54335') +
    rect(paint('arctic'), 0, 0, 600, 234) +
    shape(paint('curtain'), 'M0 0H480Q328 145 192 92T0 137Z') +
    shape(paint('aurora'), 'M0 0H459C332 4 305 143 185 76S39 139 0 88Z') +
    line('#83ffcb', 3, 'M0 88C42 143 66 11 185 76S332 4 459 0') +
    shape(paint('aurora'), 'M117 0H378Q285 69 209 33T117 0') +
    repeat(24, (i) =>
      rect('#dcffce26', 29 + i * 11, 0, 3 + (i % 4), 68 - Math.floor(23 * Math.sin(i * 0.27))),
    ) +
    stars(132) +
    line('#f7ebba', 3, 'M48 48l56-24') +
    star(47, 48, 1) +
    mountain(33, 132, 0.87, '#305787', '#6294b1') +
    mountain(202, 100, 0.87, '#263464', '#6864b1') +
    shape('#aecbe2', 'M0 225Q139 195 234 196L407 160V300H0Z') +
    pines(10, 238, 14, 0.72) +
    group(
      135,
      218,
      0.7,
      rect('#b74538', -39, -32, 73, 37) +
        shape('#ecfaff', 'M-51-30L0-69 51-30 26-32 0-48-31-26Z') +
        windowFrame(-18, -15, 0.6) +
        windowFrame(15, -15, 0.61),
    ) +
    shape('#435582', 'M0 245Q120 197 365 247V300H0Z') +
    shape('#cfedff', 'M0 234Q70 211 231 223L203 251l-108-9z') +
    pine(66, 297, 1.37) +
    pine(-6, 279, 1.86) +
    pine(205, 281, 1.21) +
    shape('#122342', 'M246 302L327 83Q338 64 364 61L600 0V300Z') +
    shape('#08665d', 'M270 288L333 91 614 35V300Z') +
    shape('#103e50', 'M323 91L340 56Q373 21 600-8V41Z') +
    shape('#caf2fe', 'M324 90L330 65Q340 43 397 34L600-2V11L372 53Q339 62 324 90Z') +
    shape('#fcb748', 'M320 92L600 37V47L317 99ZM277 236L600 264V274L275 243Z') +
    shape('#923846', 'M267 268L600 289V308L255 293Z') +
    shape('#af6642', 'M303 207L334 121 378 115 362 208Z', ink, 4) +
    shape('#ffcf6a', 'M313 199L340 128 367 124 354 199Z') +
    shape('#e68c43', 'M336 124L362 119 325 170ZM367 128L353 206 342 205Z') +
    shape('#773b39', 'M399 215L409 97 582 62V230Z', '#1b3136', 6) +
    shape(paint('inside'), 'M410 210L418 105 573 74V216Z', gold, 4) +
    shape('#d33c40', 'M418 106L459 99Q432 134 422 169L411 187ZM571 79L535 86Q533 124 571 166Z') +
    line('#fa7d48', 5, 'M427 106L422 142M445 106L428 127M548 89L566 134') +
    line('#803c35', 3, 'M429 110Q485 148 547 85') +
    repeat(5, (i) => glow(445 + 23 * i, 119 + i * 6 - i * i * 3.4, 18)) +
    maple(472, 167, 1.04, 'rail', true) +
    shape('#985333', 'M375 209L599 215V235L376 225Z', ink, 3) +
    line('#facc7e', 6, 'M379 212L593 219') +
    paw(435, 214, 1.12) +
    paw(499, 216, 1.12) +
    group(
      276,
      205,
      0.93,
      shape('#bd4538', 'M-13 7v-99l29-17 14 13-21 103Z', '#342238', 3) +
        shape('#443545', 'M-25-85v-19l39-17 25 13-6 17L0-76Z') +
        halo(-10, -3, 48) +
        dot('#ffd475', -10, -3, 14) +
        dot(paper, -12, -5, 8),
    ) +
    shape(
      '#d5e8ff99',
      'M269 116Q212 120 184 98Q135 110 120 78Q76 89 49 68Q16 81-6 60V25Q45 26 64 55Q115 45 137 65Q171 64 188 78Q229 80 241 100Q274 95 269 116',
    ) +
    '<g class="travel-spark">' +
    repeat(23, (i) => dot('#ecfeff', (i * 73) % 631, 104 + ((i * 79) % 190), 1.4 + (i % 3))) +
    '</g>'
  );
}

const postcardScenes = [picnic, mill, reef, ferry, springs, train];
// Each copy needs its own gradients, including two prints of the same trip.
let serial = 0;
export function travelArt(id, small = false) {
  const draw = postcardScenes[Number(id)] ?? picnic;
  const defs =
    gradient('fur', 'f7a469 e68050 c0543c') + gradient('halo', 'fff896cb ffe68470 ffd27c00', true);
  const artwork = defs + draw() + (small ? '' : postmark());
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="travel-art' +
    (small ? ' travel-thumb' : '') +
    '" width="100%" viewBox="0 0 600 300" stroke-linecap="round" stroke-linejoin="round">' +
    artwork.replaceAll('@', 'travel-' + ++serial + '-') +
    '</svg>'
  );
}
