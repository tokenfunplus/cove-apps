// Small painted inventory studies. Number each paint server per instance:
// the same object can be in the bag, quick slot and detail view at once.
let serial = 0;
const ink = '#132135',
  edge = '#652d28',
  cream = '#fff5bb';
const path = (d, fill, stroke = 'none', w = 1.5) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const line = (d, color, w = 1.4) => path(d, 'none', color, w);
const circle = (x, y, r, fill, stroke = 'none', width = 1.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const repeat = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');
const star = (x, y, r, col = cream) =>
  group(
    `translate(${x} ${y}) scale(${r})`,
    path('M0-1 Q.11-.11.72 0 Q.11.12 0 1 Q-.11.12-.72 0 Q-.11-.11 0-1', col),
  );
const pair = (markup) => markup + group('translate(100 0) scale(-1 1)', markup);

function feather({ gold, paint }) {
  const flame = paint('#fffac0', '#ffc43e', '#ff6915', '#cf2724');
  const plume =
    'M25 77Q20 69 18 66L24 68Q17 55 25 43L28 51Q28 35 42 25L41 35Q47 19 63 15L60 20Q74 9 87 8Q86 27 75 39L68 40L73 43Q65 58 47 59L57 62Q49 70 36 69L43 73Q34 78 25 77Z';
  return [
    path(plume, flame, ink, 3.6),
    path(
      'M25 75Q32 41 68 21Q55 32 52 40Q76 23 85 11Q78 29 62 40L72 39Q70 44 50 51L63 50Q58 55 43 59L51 62Q43 65 35 66L39 72Z',
      '#bc311b',
    ),
    path(
      'M35 65Q51 64 56 62Q44 72 32 68L40 72L27 76ZM42 54Q62 44 74 43Q61 54 42 57ZM56 37Q71 31 86 9Q78 31 56 40Z',
      '#ff9517',
    ),
    path(
      'M22 60Q22 51 25 47L26 55Q28 61 29 65L28 69ZM31 47Q34 36 40 30L38 42L35 47L35 40ZM44 33Q50 21 59 19L56 23L57 23Q49 28 44 37ZM59 26Q73 12 85 10L78 18Z',
      '#fff098',
    ),
    line(
      'M29 58Q28 44 38 31M46 41Q48 32 55 26M44 48L45 36M27 62L25 53M55 50L68 47M35 65Q43 67 51 63M64 36Q78 27 81 22',
      '#ffd04c',
      1.3,
    ),
    line(plume, '#ffd56d', 1.5),
    path('M11 91Q34 50 81 15Q35 58 16 94Z', gold, edge, 1.2),
    line('M14 91Q32 57 73 22', '#fffadd', 2.2),
    path('M17 77L23 65L35 75L25 82Z', gold, edge),
    path('M18 77L23 69L29 75L22 80Z', '#076678', ink, 1),
    path('M18 77L23 69L24 75Z', '#9ffff1'),
    star(68, 17, 7, '#fffde5'),
    star(73, 57, 7),
    star(16, 35, 4),
    star(49, 76, 3),
  ].join('');
}

function dial({ gold, paint }) {
  const face = paint('#163752', '#006b72', '#192943');
  const marks = repeat(32, (i) =>
    group(
      `rotate(${11.25 * i} 50 54)`,
      line(i % 4 ? 'M50 23V25' : 'M50 22V26', i % 4 ? '#fcbd60' : cream, i % 4 ? 1 : 2),
    ),
  );
  const rose = repeat(8, (i) =>
    group(
      `rotate(${45 * i} 50 54)`,
      path('M50 54L45 49L50 ' + (i % 2 ? 34 : 28) + 'L55 49Z', i % 2 ? '#258f9e' : '#44eddb', ink, 1) +
        path('M50 54L50 ' + (i % 2 ? 34 : 28) + 'L55 49Z', i % 2 ? '#165978' : '#06868c'),
    ),
  );
  return group(
    'rotate(-15 50 53)',
    [
      circle(50, 12, 9, gold, ink, 2),
      circle(50, 12, 5, '#123344', edge, 1),
      path('M43 16L57 16L60 23H40Z', gold, edge),
      circle(50, 56, 39, '#824328', ink, 3),
      circle(50, 53, 38, gold, edge),
      line('M15 46Q22 19 48 17M71 23L79 31', cream, 2),
      circle(50, 54, 34, face, ink, 1.8),
      circle(50, 54, 32, 'none', '#efac4d', 1),
      marks,
      circle(50, 54, 25, 'none', '#30ecda', 1.6),
      circle(50, 54, 20, 'none', '#54babe', 0.8),
      rose,
      group(
        'rotate(42 50 54)',
        [
          path('M50 22L57 54L50 84L43 54Z', gold, ink, 2),
          path('M50 23V55L44 54Z', '#fffde4'),
          path('M44 54L50 83L56 54Z', '#70fada'),
          path('M50 55L50 83L56 54Z', '#00a8ab'),
        ].join(''),
      ),
      circle(50, 54, 8, gold, ink, 1.8),
      circle(50, 54, 4.5, '#059f99', edge, 1),
      circle(49, 52, 2, '#edffff'),
      path('M20 46A31 31 0 0 1 63 26Q40 31 25 56Z', '#e2ffff33'),
      star(25, 27, 7, '#fffee4'),
      star(76, 78, 3),
    ].join(''),
  );
}

function boots({ gold, paint }) {
  const leather = paint('#ff9d4b', '#e84727', '#ae2830', '#5d2633');
  const wing = paint('#ffffed', '#e2f6fa', '#85bfd7');
  return group(
    'rotate(9 50 50)',
    [
      path(
        'M36 17L70 14L65 33L63 60Q72 73 66 85L50 87L49 82Q26 94 10 86Q4 70 17 65Q30 63 36 51L40 32Z',
        leather,
        ink,
        3.5,
      ),
      path(
        'M57 27Q51 45 52 55L47 55L51 66Q37 79 11 77L13 85L34 85L47 79L64 78L65 69L60 51L69 24Z',
        '#792339',
      ),
      path('M15 65Q28 66 34 55L40 62Q30 69 10 74Z', '#ff9856'),
      path('M9 78Q25 83 49 71Q55 68 67 70L67 84L51 87L49 81Q27 94 10 86Z', '#3b2531', ink, 2),
      line('M10 79Q24 85 47 74Q58 69 66 72', '#ffcc64', 2.5),
      line('M19 86L28 86L34 84M55 82L64 81', '#c6754b', 1.7),
      path('M35 54Q47 58 64 49L65 60Q50 67 31 61Z', '#73352d', edge),
      line('M34 60Q43 63 60 57', '#f2a63a', 2),
      path('M28 13Q49 17 74 8L71 29Q48 40 33 33Z', leather, ink, 2.6),
      path('M29 12Q52 17 74 8L71 16Q47 24 30 19Z', gold, edge, 1.1),
      path('M33 29Q52 33 72 23L71 29Q50 39 33 33Z', gold, edge, 1.1),
      line('M39 23L45 23M35 23L35 24M14 70L19 68', '#ffd78c', 2.3),
      path('M39 35L53 35L49 53L34 54Z', '#75202a'),
      line('M39 37L49 40L37 45L47 49L36 52M51 36L39 42L47 45L36 49', '#ffdc88', 1.8),
      path(
        'M52 54C53 43 65 39 72 32Q81 24 88 10Q95 30 80 43L90 39Q86 51 74 55L81 56Q76 65 56 61Z',
        wing,
        ink,
        2.6,
      ),
      path('M59 52Q79 39 87 20Q86 39 59 55M61 57Q80 50 84 45Q80 52 64 59Z', '#8db4d2'),
      line('M58 49C66 43 83 29 87 18M61 55Q81 46 87 42M62 59L76 58', '#fffcdb', 2.4),
      circle(56, 56, 9, gold, edge, 1.8),
      circle(56, 56, 5.5, '#6f252b', ink, 1),
      path('M52 56L56 51L60 56L56 61Z', '#29eacf'),
      path('M52 56L56 51V56Z', '#edffff'),
      path('M16 65L26 63L31 69L30 77L25 79Q27 69 16 65Z', gold, edge, 1),
      star(72, 25, 5, '#fffce2'),
    ].join(''),
  );
}

function brooch({ gold, silver, paint }) {
  const enamel = paint('#065164', '#159b87', '#8de7ba', '#195568');
  return group(
    'rotate(11 50 50)',
    [
      path(
        'M50 3L60 12Q80 15 81 35L91 50L82 65Q79 85 60 88L50 97L40 88Q22 84 18 65L9 50L19 35Q21 16 40 12Z',
        silver,
        ink,
        2.5,
      ),
      path('M50 8C97 9 97 91 50 92C3 91 3 9 50 8Z', silver, '#36405e', 1.4),
      path('M50 14C88 14 88 86 50 86C12 86 12 14 50 14Z', enamel, ink, 2),
      pair(
        line('M46 11Q21 15 18 46Q21 74 38 83', '#fff8db', 1.8) +
          path('M15 43L26 50L15 57L10 50Z', gold, '#42546c', 1) +
          path('M15 46L20 50L15 54L12 50Z', '#087980'),
      ),
      line('M33 71Q51 86 68 69M29 64L30 68M70 65L69 68', '#b7ffdc', 1.5),
      path('M28 42Q26 18 52 17Q68 17 72 30Q49 19 28 42Z', '#b0ffef66'),
      // A leaping winter hare in silver relief.
      path(
        'M33 49Q28 47 28 42Q29 35 39 35Q43 27 58 24Q56 30 47 35Q58 29 67 31Q63 38 47 40L46 44Q57 39 64 45C74 40 77 54 68 54Q68 59 74 65Q74 70 68 68L57 60Q48 64 45 60L51 54L43 52L30 61C25 63 23 58 28 55L37 48Z',
        silver,
        '#11415a',
        1.9,
      ),
      path(
        'M29 42Q32 36 39 37L44 41Q42 45 39 47L42 48Q53 43 59 45Q49 46 50 51L45 49L38 48L32 45Z',
        '#fffbda',
      ),
      path('M42 36L55 26L47 34ZM47 37L63 32L56 36Z', '#db9466'),
      line('M57 48Q51 49 52 55L48 59M64 54L59 59', '#6d929c', 1.5),
      circle(35, 41, 1.8, '#133040'),
      repeat(2, (i) =>
        group(
          `rotate(${180 * i} 50 50)`,
          path('M31 15L41 13L50 5L59 13L69 15L55 18L50 23L45 18Z', gold, '#445262', 1.2) +
            path('M50 8L56 14L50 20L44 14Z', '#10788a', ink, 0.8) +
            path('M50 8L50 14L44 14Z', '#82fff2'),
        ),
      ),
      star(66, 23, 6, '#f5ffff'),
      star(34, 65, 3, '#edfff4'),
    ].join(''),
  );
}

function shell({ gold, paint }) {
  const ocean = paint('#cdfff4', '#58eff9', '#1888db', '#334388', '#212557');
  const edge =
    'M50 82Q11 72 9 54Q4 45 11 39Q7 28 20 26Q21 16 34 17Q39 8 50 9Q61 8 66 17Q79 16 80 26Q93 28 89 39Q96 45 91 54Q89 72 50 82Z';
  return group(
    'rotate(-16 50 50)',
    [
      path('M26 59Q23 69 25 78L41 76L50 90L59 76L75 78Q77 69 74 59Z', gold, ink, 2.5),
      path(edge, ocean, ink, 3.2),
      pair(
        [
          path(
            'M50 78Q31 39 34 17Q23 34 50 78M48 78Q21 45 20 26Q12 45 48 78M47 78Q14 54 11 39Q7 56 47 78Z',
            '#185196',
          ),
          path(
            'M50 73Q33 26 45 12Q35 14 35 24Q34 41 50 73M43 67Q24 36 27 21Q14 27 43 67M38 67Q16 46 16 30Q7 41 38 67Z',
            '#b8fbff',
          ),
          path('M13 57Q16 69 43 77L35 73L32 67L26 68L26 63L21 63L18 58Z', '#754bb2'),
          line('M10 50Q25 71 50 74M23 36L30 51M28 31L30 37M38 24L39 31', '#91fff6', 1.5),
          line('M20 26Q28 57 48 71M34 18Q35 48 50 74', '#ffdfa2', 1.2),
          path('M26 66L48 77L34 78L27 75L32 73Z', gold, '#374472', 1),
        ].join(''),
      ),
      line(
        'M10 46Q8 41 12 39Q10 27 21 27Q22 17 35 18Q41 10 50 10Q60 10 66 18Q78 17 80 27Q90 29 88 39Q93 42 91 51',
        '#e4fffb',
        2.4,
      ),
      line('M50 14V49', '#f2ffff', 2),
      path(
        'M32 72Q37 72 40 67Q40 57 50 53Q60 57 60 67Q63 72 68 72L54 84L50 87L46 84Z',
        gold,
        '#2c3772',
        1.7,
      ),
      circle(50, 68, 11, '#3e4493', ink, 1.5),
      circle(50, 67, 9.8, paint('#fffdeb', '#c4ffff', '#c6a1ff', '#489ee1')),
      circle(47, 63, 3.5, '#fff'),
      line('M45 74Q51 78 57 72', '#fffade', 1.2),
      star(35, 28, 7, '#fffff5'),
      star(74, 44, 6, '#efffff'),
      star(57, 60, 4, '#fff'),
    ].join(''),
  );
}

function heart({ gold, paint }) {
  const red = paint('#ffb890', '#ff3654', '#c61445', '#680d45');
  return group(
    'rotate(-6 50 50)',
    [
      pair(
        repeat(6, (i) =>
          group(
            `translate(${21 + 5.1 * i} ${12 + 3.1 * i}) rotate(${i % 2 ? -51 : -58})`,
            '<ellipse rx="3.3" ry="5.8" stroke="#612926" stroke-width="4.2" fill="none"/>' +
              '<ellipse rx="3.3" ry="5.8" stroke="#ffcd64" stroke-width="2.1" fill="none"/>' +
              line('M-3 -2Q-2-6 0-6', cream, 1.4),
          ),
        ),
      ),
      circle(50, 28, 8, gold, edge, 2),
      circle(50, 28, 4, ink, edge, 1),
      path(
        'M50 92Q39 77 23 69C-3 52 13 19 38 27L50 34L62 27C87 19 103 52 77 69Q61 77 50 92Z',
        gold,
        ink,
        3.4,
      ),
      pair(
        [
          path('M11 41L7 32L21 38L27 51L19 48L16 55L22 65L11 56L12 50L6 42Z', gold, edge, 1.6),
          path('M16 43L12 40L19 42L23 49L16 46Z', cream),
          line('M19 34Q32 23 43 32', cream, 2.7),
          line('M17 60Q21 66 33 72', '#8d4830', 2.4),
        ].join(''),
      ),
      path('M50 84L23 61L19 45L28 34L40 35L50 42L60 35L72 34L81 45L77 61Z', red, '#812138', 2),
      path('M50 44L64 47L77 60L50 84L24 60L36 47Z', '#ac1043'),
      path('M50 44L64 48L49 74L35 48Z', '#f02d59'),
      path('M36 48L39 36L50 42L60 36L64 48L50 53Z', '#ff6779'),
      path('M24 60L35 48L50 81L41 73Z', '#eb4b67'),
      path('M50 82L56 70L76 60Z', '#ff7184'),
      path('M21 45L29 35L40 36L35 48L30 54Z', '#ffb792'),
      path('M60 36L72 35L80 45L69 42L65 47Z', '#ff806a'),
      path('M24 44L30 36L38 36L34 43L26 47Z', '#ffe7c5'),
      path('M50 49L44 37L50 30L56 37Z', gold, edge, 1),
      path('M50 92L35 76L45 80L50 73L55 80L65 76Z', gold, edge, 1.4),
      star(33, 43, 7, '#fff'),
      star(71, 57, 4, cream),
      star(50, 81, 4, cream),
    ].join(''),
  );
}

function lantern({ gold, paint }) {
  const glass = paint('#044450', '#0b9f77', '#ccff87', '#249d7c', '#0a4454');
  return group(
    'rotate(11 50 49)',
    [
      circle(50, 13, 9, gold, ink, 2),
      circle(50, 13, 5, '#113441', edge, 1),
      path('M29 36H71L75 76L50 87L25 76Z', glass, ink, 3),
      path('M28 39L39 42L36 79L25 73ZM72 39L61 42L64 79L75 73Z', '#04395670'),
      path('M27 68L32 44L37 47L35 54ZM41 48L42 43H55L45 51L40 55Z', '#baffed98'),
      path('M24 37L26 34L41 23L42 17H58L59 23L74 34L76 37L50 44Z', gold, ink, 2.6),
      path('M24 36L43 25H53L67 35L50 39Z', '#713b2e'),
      path('M42 25L50 26L38 38L28 36ZM50 26L54 25L66 36L62 37Z', '#17535b'),
      line('M42 22H57M31 32L40 26M26 36L50 41L74 36', cream, 1.5),
      pair(
        [
          path('M26 38L32 39L29 72L23 73Z', gold, edge, 1.6),
          path('M39 40L42 41L39 78L35 76Z', gold, edge, 1.2),
          line('M28 41L25 68M40 43L37 70', cream, 1.3),
          path('M29 51L25 56L28 61L32 56Z', gold, edge, 1.2),
        ].join(''),
      ),
      path('M21 70L50 76L79 70L81 77L71 84L54 88L50 95L46 88L29 84L19 77Z', gold, ink, 2.5),
      path('M22 77L50 82L78 77L68 83L50 86L32 83Z', '#612f2d'),
      line('M22 73L50 79L78 73', cream, 1.9),
      path('M50 72L57 80L50 89L43 80Z', gold, edge),
      path('M50 75L54 80L50 85L46 80Z', '#007060'),
      circle(50, 56, 20, '#9bff9238'),
      circle(50, 56, 13, '#e0ff8970'),
      path('M50 69Q39 64 45 55Q48 59 49 53Q52 47 48 43Q56 46 55 58L58 54Q62 64 50 69Z', '#fff878'),
      star(50, 59, 9, '#fffff1'),
      star(17, 52, 6, '#cfff86'),
      star(80, 29, 5, '#feff91'),
      circle(15, 33, 2, '#b9f993'),
      circle(87, 55, 2.3, '#edff9d'),
    ].join(''),
  );
}

function horn({ gold, paint }) {
  const bone = paint('#ffffed', '#f9e7b4', '#f3c979', '#ae6340');
  const blue = paint('#69efff', '#2089e9', '#30318d', '#181646');
  return [
    // A thin carrying braid with a split tassel near the mouthpiece.
    line('M31 42Q76 86 81 40', '#402437', 5),
    line('M31 42Q76 86 81 40', '#d57a31', 2.6),
    path('M7 31Q12 72 38 80Q78 91 91 25L84 23Q64 65 45 17Z', bone, ink, 3.6),
    path('M12 43Q33 86 66 67Q79 59 88 35Q77 80 49 81Q20 80 12 43Z', '#a35e3e'),
    path('M35 48Q53 67 77 47Q57 74 35 48Z', '#ffffed'),
    line('M40 54Q55 69 73 55M64 61L70 57', '#fdf3c7', 1.8),
    line('M24 66Q31 76 48 77M31 64L39 70L45 64L51 68L56 62', '#ffda89', 1.7),
    line('M28 63L36 66M42 62L46 66M52 60L54 64', '#b67444', 1.2),
    path('M11 46Q31 52 51 29L59 39Q47 62 16 59Z', blue, ink, 2),
    path(
      'M14 55L20 51L27 55L33 49L40 50L43 43L51 42L54 34L57 42L50 46L46 52L37 53L31 58L24 56L19 58Z',
      '#5fdffe',
    ),
    path('M14 57Q37 60 57 36L61 41Q46 66 17 62Z', gold, edge, 1.5),
    path('M6 27L12 48Q17 56 38 45Q54 37 50 24L44 13Z', gold, ink, 2.2),
    group(
      'rotate(-22 26 25)',
      [
        '<ellipse cx="26" cy="25" rx="21" ry="13" fill="' + gold + '" stroke="#502436" stroke-width="2"/>',
        '<ellipse cx="26" cy="25" rx="16.6" ry="9" fill="' +
          blue +
          '" stroke="#5e2926" stroke-width="1.6"/>',
        path('M11 25Q25 17 41 25Q34 12 19 17Q12 19 11 25Z', '#111b41'),
        line('M15 31Q25 36 38 31', '#92edff', 2),
        line('M9 20Q19 9 38 16', cream, 2.2),
      ].join(''),
    ),
    path('M30 42L43 46L40 61L27 56Z', gold, edge, 1.5),
    path('M31 46L40 48L38 57L30 54Z', blue, ink, 1),
    path('M31 46L40 48L34 51Z', '#dcffff'),
    path('M69 42Q76 55 85 51L88 42Q81 42 77 33Z', blue, edge, 1.7),
    path(
      'M66 43L71 39Q78 50 86 48L84 54Q74 54 66 43ZM74 35L78 29L89 35L88 42Q81 43 74 35Z',
      gold,
      edge,
      1.4,
    ),
    path('M76 29L85 15L95 21L90 35Q82 35 76 29Z', gold, ink, 2),
    line('M83 20L81 26M74 48L80 51', cream, 2),
    path('M70 63L80 69L75 78L83 90L73 87L71 94L65 81Z', blue, ink, 2),
    circle(73, 70, 5, gold, edge, 1.2),
    circle(72, 69, 1.8, cream),
    star(39, 45, 6, '#fff'),
    star(58, 23, 4),
    star(21, 67, 5),
  ].join('');
}

function clasp({ gold, silver, paint }) {
  const steel = paint('#658dbc', '#304b7d', '#172947', '#3381aa');
  const sapphire = paint('#a6ffff', '#3dcfff', '#1762dc', '#172b83');
  return [
    circle(50, 51, 38, gold, ink, 3),
    circle(50, 51, 34, steel, edge, 1.5),
    pair(
      path('M20 42L11 38L5 49L13 61L23 55Z', gold, ink, 2) +
        path('M8 49L12 43L17 50L13 56Z', sapphire, ink, 1.3) +
        line('M10 48L12 45M34 19L44 15', cream, 2),
    ),
    path(
      'M50 19L62 22L84 6L81 35L88 44L81 44L91 62L80 60L85 73L70 69L61 84L50 95L39 84L30 69L15 73L20 60L9 62L19 44L12 44L19 35L16 6L38 22Z',
      silver,
      ink,
      3,
    ),
    pair(
      [
        path('M18 10L36 23L27 30L20 36Z', steel),
        path('M20 16L31 24L26 27L26 23L22 32Z', '#76d0fb'),
        path('M19 34L17 7L38 22L33 21L20 12L22 30Z', gold, '#333854', 1),
        path('M20 44L28 41L15 58L25 56L19 68L34 64L28 54L41 69L36 50Z', '#668ab3'),
        path('M15 42L30 27L42 23L35 29L39 29L22 40ZM12 60L29 44L26 51ZM20 67L34 55L31 62Z', '#f7fffb'),
      ].join(''),
    ),
    path('M50 20L63 23L75 41L68 48L64 65L50 90L36 65L32 48L25 41L37 23Z', steel, ink, 1.5),
    pair(
      [
        path('M28 36L36 29L48 45L40 46Z', '#87c4ef'),
        path('M24 40L37 43L45 52L33 49Z', ink),
        path('M30 43L38 45L42 50L34 47Z', '#ffb32b'),
        line('M33 44L37 46', '#fffed5', 1.8),
        path('M23 48L39 53L44 59L48 55L44 70L30 61L38 61Z', silver),
        path('M28 51L39 54L42 59Z', '#fffff2'),
        path('M31 70L38 72L43 82L36 77Z', gold, ink, 1.2),
      ].join(''),
    ),
    path('M50 43L61 66L57 76L50 82L43 76L39 66Z', silver, ink, 1.6),
    path('M50 48L56 65L51 70L46 65Z', '#fbfff6'),
    path('M39 66L47 63L60 66L55 72L50 75L45 72Z', ink),
    line('M44 66L50 65L54 66', '#7994ba', 1.8),
    path('M50 12L63 27L50 46L37 27Z', gold, ink, 1.7),
    path('M50 17L59 28L50 41L41 28Z', sapphire, '#203a64', 1.2),
    path('M41 28L50 17L48 26L44 31Z', '#ccffff'),
    path('M48 26L59 28L50 41Z', '#1857ce'),
    path('M48 26L55 28L50 34Z', '#4dd9ff'),
    star(45, 24, 6, '#fff'),
    star(78, 56, 5, '#fff'),
    star(24, 74, 3),
  ].join('');
}

function spur({ gold, paint }) {
  const leather = paint('#ffc16d', '#c2512e', '#813024', '#3a1d2a');
  const emerald = paint('#b5ffdb', '#00ce94', '#007164', '#093451');
  // Each polished face of the rowel catches a narrow band of light.
  const wheel = group(
    'translate(73 66) rotate(10)',
    [
      path(
        'M0-23L5-12L16-16L12-5L23 0L12 5L16 16L5 12L0 23L-5 12L-16 16L-12 5L-23 0L-12-5L-16-16L-5-12Z',
        gold,
        ink,
        2.9,
      ),
      repeat(8, (i) =>
        group(
          'rotate(' + i * 45 + ')',
          path('M0-22L5-12L0 0Z', '#b85622') + path('M0-22L-4-12L0-8Z', cream),
        ),
      ),
      circle(0, 0, 12, gold, edge, 1.6),
      circle(0, 0, 8.7, emerald, ink, 1.5),
      path('M-8 0L0-8L7 3L-3 6Z', '#00bb85'),
      path('M-8 0L0-8L-2-2L-6 2Z', '#ebffeb'),
      path('M-3 6L-2-2L7 3Z', '#58f2a1'),
      star(-5, -6, 5, '#fff'),
    ].join(''),
  );
  return [
    // Curved heel band, inner leather lining and stitched ankle strap.
    path('M14 30Q43 9 66 27Q83 39 67 61L53 69Q62 54 53 46Q40 35 19 45Z', gold, ink, 3),
    path('M16 34Q41 16 60 29Q73 40 61 53Q47 33 19 44Z', '#582228', edge, 1.5),
    line('M22 30Q44 16 59 26M67 31L70 36', cream, 2),
    path('M19 79Q45 59 46 30L37 13L23 14Q36 36 9 67Z', leather, ink, 2.8),
    path('M15 60Q34 34 27 19L34 17Q43 37 21 64Z', '#eb8441'),
    path('M35 20L44 33L40 46L32 52Q40 31 35 20Z', '#70212b'),
    group(
      'rotate(-19 31 25)',
      [
        path('M16 14L20 10H43L47 14V32L43 36H20L16 32Z', gold, ink, 2.5),
        path('M22 16H41V30H22Z', leather, edge, 1.8),
        line('M19 15L21 13H38M40 34L44 31', cream, 2),
        path('M29 12H33L34 26L30 27Z', gold, edge, 1),
        circle(32, 26, 2, cream),
      ].join(''),
    ),
    line('M30 41L29 44M27 48L25 51M23 55L21 58', '#ffde9a', 1.9),
    path('M8 66Q55 62 72 42L76 57L64 71Q40 86 13 87L6 81Z', gold, ink, 3),
    path('M10 71Q44 68 65 54L62 66Q42 80 12 82Z', '#6e2e29', edge, 1.5),
    path('M12 73Q37 72 60 60L55 67L38 73L23 76L12 76Z', '#c37330'),
    line('M14 68Q41 66 56 57M15 85L36 81', cream, 2),
    path('M54 49L67 44L75 60L67 72L56 70L47 58Z', gold, edge, 1.7),
    path('M15 61L28 70L19 87L6 78Z', gold, ink, 2.2),
    path('M16 66L23 72L18 82L10 77Z', emerald, edge, 1.3),
    path('M16 66L16 73L10 77Z', '#d4ffec'),
    line('M30 74L37 69L45 69L51 62', '#ffd98a', 2),
    circle(38, 71, 3.5, gold, edge, 1.2),
    wheel,
    star(23, 13, 7, '#fff'),
    star(82, 29, 6),
    star(40, 88, 4),
  ].join('');
}

function torc({ silver, gold, paint }) {
  const ice = paint('#ffffff', '#87feff', '#2384e7', '#102b71');
  return [
    pair(path('M42 13 Q5 16 9 48 Q11 71 46 80 L50 70 Q19 61 18 42 Q15 24 41 19 Z', silver, ink, 3)),
    pair(line('M16 50 Q22 65 45 70', '#2e5793', 3)),
    pair(path('M30 13 L42 11 L47 15 L42 22 L32 23 Z', gold, ink, 2)),
    pair(path('M44 71 L25 65 L16 54 L25 57 L19 39 L30 53 L35 53 L32 40 L47 58 Z', gold, ink, 2.4)),
    path('M50 45 L68 66 L50 92 L32 66Z', gold, ink, 3),
    path('M50 52 L62 66 L50 85 L38 66 Z', ice, '#19395a', 2),
    path('M50 52 L49 68 L38 66 Z', '#eaffff'),
    line('M38 66L49 68L61 66M49 68L50 84', '#6ff7ff'),
    star(41, 61, 8, '#fff'),
    star(74, 26, 9),
    star(25, 75, 5),
  ].join('');
}
function coatArt(id, { paint, gold }) {
  const [hi, base, shade, trim] = {
    coat: ['#ffda67', '#ed8e1a', '#974523', '#ed3922'],
    ranger: ['#7dce81', '#15815a', '#103538', '#fac044'],
    polar: ['#83ddff', '#3b73c9', '#213268', '#fff5de'],
    raven: ['#909cbc', '#3a425f', '#211d37', '#c91f3b'],
  }[id];
  const dye = paint(hi, base, shade),
    scarf = paint('#fffddb', trim, trim);
  const winter = id === 'polar',
    royal = id === 'raven';
  return [
    path('M24 25L42 16L58 16L76 25L93 68L77 76L67 57L75 83L50 89L25 83L33 57L23 76L7 68Z', dye, ink, 3),
    pair(line('M31 40L33 57L24 81M8 64L24 71', shade, 3)),
    pair(path('M14 56L28 62L23 75L7 69Z', winter ? scarf : '#713621', ink, 2)),
    pair(line('M11 62L23 67M26 79L47 82', cream, 2)),
    pair(path('M38 31L47 35L48 85L35 81L39 54Z', base)),
    line('M50 31V84', gold, 3),
    path('M30 54Q50 60 70 54L69 64Q50 68 31 64Z', '#623326', ink, 2),
    path('M44 56H56V66H44Z', gold, ink, 1.5),
    pair(path('M50 20L33 15L16 29L11 45L32 42L50 32Z', royal ? dye : scarf, ink, 2.7)),
    pair(line('M14 41L29 38L39 32', royal ? gold : cream, 2)),
    path('M31 16Q50 27 69 16Q73 23 70 27L50 40L29 26Z', scarf, ink, 2),
    path('M32 16Q50 8 68 16L50 24Z', shade, ink, 1.6),
    circle(50, 36, 6, gold, ink, 1.5),
    circle(50, 36, 3, base),
    royal ? pair(line('M33 42L48 49M32 48L48 55', gold, 2)) : '',
    winter ? pair(line('M41 70L35 74L41 78L47 74Z', cream, 2)) : '',
    star(24, 25, 8, '#fff'),
    star(72, 76, 6),
  ].join('');
}
function weaponArt(id, { paint, gold }) {
  const axe = id === 'cinder',
    ice = id === 'rime',
    leaf = id === 'briar';
  const hue = axe ? '#fa4721' : ice ? '#639fff' : leaf ? '#71d844' : '#2dcacc';
  const steel = paint('#fffde5', hue, ice ? '#234bcb' : axe ? '#7c182a' : '#155453');
  const head = axe
    ? path('M29 6Q49 26 73 5L85 15Q92 32 76 46Q63 30 50 34L24 39Q13 23 29 6Z', '#342538', ink, 3) +
      path('M74 6Q97 24 76 45L69 39Q82 23 67 12Z', steel, cream, 2) +
      line('M33 17L27 25L32 30M44 12L49 7L54 12', gold, 3)
    : path(
        leaf
          ? 'M48 70Q32 32 58 -5Q54 27 61 62L52 74Z'
          : ice
            ? 'M50 -6L65 21L59 32L65 62L50 75L35 62L41 32L35 21Z'
            : 'M50 -5L59 21L58 59L63 68L50 75L37 68L42 59L41 21Z',
        steel,
        ink,
        3,
      ) +
      line(leaf ? 'M55 7Q42 35 53 61' : 'M50 1V65', cream, 2.6) +
      path('M24 51L50 68L76 51L69 70L50 76L31 70Z', gold, ink, 2.7) +
      pair(path('M50 65L30 42L31 61L47 72Z', steel, ink, 2));
  const center = axe ? 23 : 68;
  return group(
    'rotate(41 50 50)',
    [
      path('M46 25H54V98H46Z', '#532438', ink, 3),
      repeat(9, (i) => line('M46 ' + (36 + i * 7) + 'l8 -3', gold, 2)),
      head,
      group(
        'translate(50 ' + center + ')',
        path('M0-13L11 0L0 12L-11 0Z', gold, ink, 2) +
          path('M0-8L6 0L0 7L-6 0Z', hue, ink, 1.3) +
          star(-2, -3, 4, '#fff'),
      ),
      circle(50, 97, 5, gold, ink, 2),
      star(58, 15, 9, 'white'),
    ].join(''),
  );
}
const styles = Object.fromEntries(
  ['ranger', 'polar', 'raven', 'coat', 'starblade', 'rime', 'briar', 'cinder'].map((id, i) => [
    id,
    (p) => (i < 4 ? coatArt : weaponArt)(id, p),
  ]),
);

function soles({ gold, paint }) {
  const leather = paint('#534968', '#312739', '#191c2e', '#782c26');
  const fire = paint('#fff7ab', '#ffab22', '#ff511a', '#a81818');
  const sole = [
    path('M13 20Q18 7 33 10Q50 12 48 30L39 56L39 77Q37 89 24 88Q10 86 12 72L14 51L10 32Z', leather, ink, 3),
    path('M14 36Q32 42 46 33L41 46Q29 51 15 46ZM14 63L39 56V65L13 72Z', gold, edge, 2),
    path('M22 38Q14 28 24 19Q23 25 29 28L34 14Q46 29 32 39L28 44Z', fire, edge, 1.5),
    path('M19 74L26 69L34 73L26 83Z', fire, edge, 1.4),
    line('M27 32L30 34L34 26', cream, 3),
  ].join('');
  return (
    group('translate(4 -3) rotate(-11 30 54)', sole) +
    group('translate(47 5) rotate(15 30 60)', sole) +
    star(84, 17, 7)
  );
}
function ember({ gold, paint }) {
  const glow = paint('#fff9c8', '#ffbf21', '#ff4c1c', '#ae1a24');
  return [
    circle(50, 54, 31, 'none', ink, 15),
    circle(50, 54, 31, 'none', gold, 10),
    pair(path('M10 38L17 19L43 29L47 45L36 53L14 50Z', gold, ink, 2.5)),
    path('M50 6L72 29L50 55L28 29Z', glow, edge, 3),
    path('M50 12L60 28L50 45L40 28Z', cream),
    star(77, 68, 8),
    star(35, 20, 5),
  ].join('');
}
function sash({ gold, paint }) {
  const silk = paint('#d6fff8', '#26d8c8', '#12718b', '#10325a');
  return [
    path('M14 15Q52 38 73 21L91 53Q52 72 16 48L9 32Z', silk, ink, 3.3),
    line('M15 24Q51 46 78 27M17 42Q46 60 84 48', gold, 3),
    path(
      'M54 43Q59 73 31 91L29 80L14 83Q39 69 38 42ZM63 42Q88 65 72 89L66 76L54 84Q65 65 49 43Z',
      silk,
      ink,
      3,
    ),
    line('M46 54Q42 71 28 76M59 52Q68 61 66 71', cream, 2),
    path('M50 23L70 42L50 62L30 42Z', gold, ink, 2.8),
    path('M50 30L62 42L50 54L38 42Z', '#135a6b', ink, 1.9),
    path('M50 33Q64 52 50 51Q36 51 50 33', '#8dffff'),
    star(43, 31, 9),
    star(81, 61, 6),
  ].join('');
}
function pearl({ gold, paint }) {
  const shell = paint('#f8bee3', '#ac7cdc', '#664899', '#282e67');
  const pool = paint('#fff', '#a6fbff', '#4597db', '#8c6ed4');
  return [
    pair(path('M50 89Q24 85 10 55L19 58L11 32Q12 21 25 23Q26 11 37 15Q44 5 50 9Z', shell, ink, 3)),
    pair(line('M50 76L24 24M50 66L37 16M50 70L14 39', '#f1bffe', 2.4)),
    circle(50, 49, 24, gold, ink, 2.7),
    circle(50, 49, 20, pool, '#27648d', 1.5),
    circle(43, 42, 6, '#fff'),
    pair(path('M50 88Q21 82 12 56Q35 73 50 62L51 79Z', shell, ink, 2.1)),
    pair(line('M50 68Q33 79 12 56', gold, 4)),
    path('M50 61L59 75L50 91L41 75Z', gold, ink, 2.1),
    star(70, 32, 12),
    star(22, 65, 6),
  ].join('');
}
function acorn({ gold, paint }) {
  const nut = paint('#fffa8e', '#ffb336', '#be5e1d');
  const leaf = paint('#dcff78', '#7eca33', '#197346');
  return [
    pair(path('M47 74Q16 76 8 57L20 58Q10 42 10 28Q24 33 31 44L32 30Q51 46 47 74Z', leaf, ink, 2.4)),
    pair(line('M14 36L33 62', '#fffba3', 2)),
    line('M49 31Q46 18 61 10', ink, 8),
    line('M49 31Q46 18 61 10', gold, 4),
    path('M26 44Q24 76 50 89Q75 77 74 44Z', nut, ink, 3.2),
    path('M21 47Q21 23 50 23Q78 23 79 47Q51 58 21 47Z', gold, ink, 2.8),
    line('M25 44L36 32L50 45L64 32L75 43M33 48L50 30L67 48', '#99511a', 2.7),
    line('M34 55Q35 66 41 72', cream, 4),
    star(56, 61, 12),
    star(29, 27, 8),
  ].join('');
}
import {trialIcons} from './trial-icons.js';
const icons = {
  sounder({ gold, paint }) {
    const lead = paint('#fff0c8','#819da0','#24465b');
    return `<g stroke="#4b3226" stroke-width="3"><path d="M44 36C14 16 16 75 41 66C60 60 28 9 57 10Q84 11 66 38" fill="none" stroke="${gold}" stroke-width="7"/><circle cx="65" cy="41" r="9" fill="none" stroke="${gold}" stroke-width="6"/><path fill="${lead}" d="M59 47L71 47L84 79L68 89L41 82Z"/><path fill="${gold}" d="M48 68L80 69L82 76L45 75Z"/></g>`;
  },
  tideglass({ gold, paint }) {
    const blue = paint('#e3fffd','#47dacc','#087a98','#192262');
    return `<path fill="${gold}" stroke="#683d1b" stroke-width="3" d="M49 7Q98 48 78 75Q50 105 21 74Q2 50 49 7"/><path fill="${blue}" d="M49 15Q89 50 72 71Q49 95 27 70Q13 53 49 15"/><path fill="#fff" d="M48 23L28 56L39 51ZM58 47L62 56L73 58L63 62L59 73L55 62L45 58L55 55Z"/>`;
  },
  purse({ gold, paint }) {
    return `<path fill="${paint('#df813b','#a13725','#4e1d2a')}" stroke="#57202d" stroke-width="3" d="M30 12L51 21L71 10L63 32Q110 90 51 89Q-10 90 37 32Z"/><path fill="none" stroke="${gold}" stroke-width="7" d="M32 34L67 30M62 31Q91 25 81 57"/><circle cx="51" cy="62" r="16" fill="${gold}"/><path fill="#863b1c" d="M51 50L60 62L51 74L42 62Z"/>`;
  },
  ...trialIcons,
  pearl,
  acorn,
  sash,
  soles,
  ember,
  ...styles,
  torc,
  feather,
  dial,
  boots,
  brooch,
  shell,
  heart,
  lantern,
  horn,
  clasp,
  spur,
};
export function relicArt(id) {
  if (!Object.hasOwn(icons, id)) return '';
  const prefix = 'vik-relic-' + ++serial + '-';
  const gradients = [];
  function paint(...colors) {
    const key = prefix + gradients.length;
    gradients.push(
      `<linearGradient id="${key}" x1=".12" y1="0" x2=".5" y2="1">${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`,
    );
    return 'url(#' + key + ')';
  }
  const gold = paint('#fff8bb', '#ffcb5a', '#df7926', '#ffe07a', '#bb5f2c');
  const silver =
    id === 'brooch' || id === 'clasp' || id === 'torc'
      ? paint('#ffffff', '#dffffe', '#84b4c9', '#fbfaf6', '#7082ae')
      : null;
  const art = icons[id]({ gold, silver, paint });
  return `<svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${gradients.join('')}</defs><g stroke="none" stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
}
