// All illustrations share a 48-unit canvas and a warm, dark keyline.
const ink = '#593e30',
  cream = '#fff5d7',
  honey = '#ffbc39',
  gold = '#ffdb56';
const coral = '#ff6c50',
  rust = '#cb493a',
  mint = '#70d7af',
  pine = '#388664';
const leaf = '#91cf51',
  teal = '#33b7af',
  ocean = '#278992',
  sky = '#8ce1f2';
const oak = '#b6643e',
  tan = '#ed9956',
  bark = '#84472f',
  white = '#fffef3';
const shape = (color, d, weight = 2.55) =>
  `<path d="${d}" fill="${color}" stroke="${ink}" stroke-width="${weight}"/>`;
const fill = (color, d) => `<path d="${d}" fill="${color}"/>`;
const line = (color, d, weight = 2.25) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}"/>`;
const dot = (color, x, y, r, border = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${ink}" stroke-width="${border}"/>`;
const turn = (degrees, body) => `<g transform="rotate(${degrees} 24 24)">${body}</g>`;
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const glint = (x, y, r) =>
  `<g transform="translate(${x} ${y}) scale(${r})">${fill(cream, 'M0 -1 Q.1 -.1 .85 0 Q.1 .1 0 1 Q-.1 .1 -.85 0 Q-.1 -.1 0 -1')}</g>`;

const steel = '#91a8bd',
  slate = '#597493',
  silver = '#d9edfa';
const place = (x, y, scale, body) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const fir = (color) =>
  shape(oak, 'M-3 -12H3V0H-3Z') +
  shape(color, 'M-12 -6L-6 -16H-10L-4 -25H-7L-1 -37Q0 -39 1 -37L7 -25H4L10 -16H6L12 -6Z') +
  fill(pine, 'M0 -8L3 -16H0L3 -25H0V-34L5 -26H2L8 -17H4L10 -8Z') +
  line('#e3f396', 'M-5 -20L-3 -23M-6 -10L-4 -13', 2);
const timber = (x, y) =>
  place(
    x,
    y,
    1,
    shape(oak, 'M-3 -6L12 -13C20 -16 25 -5 18 -1L3 6Z', 2.3) +
      line(tan, 'M3 -6L13 -10', 2.5) +
      line(bark, 'M9 0L17 -4', 1.8) +
      dot('#ffda94', 0, 0, 6.7, 2.3) +
      line(oak, 'M1 3Q-3 3 -3 0Q-3 -3 0 -3Q3 -3 3 0', 1.75),
  );
const boot =
  shape(honey, 'M7 6H23L22 25Q34 24 34 36H7Z') +
  fill('#eb792a', 'M17 10H22L21 26Q27 26 30 30L15 29Z') +
  line(cream, 'M11 14V23', 2.6) +
  shape(teal, 'M5 5H25V11H5Z', 2.3) +
  shape(ocean, 'M6 32H35V37L31 39H18L15 37V39H6Z', 2.3);

const icons = {
  sun:
    repeat(8, (i) => turn(i * 45, line(ink, 'M24 4v3', 6) + line(honey, 'M24 4v3', 2.4))) +
    dot(gold, 24, 24, 12.7, 2.6) +
    fill('#ffa335', 'M13 27Q29 36 34 18C39 33 20 43 13 27') +
    line(white, 'M17 22Q18 18 22 17', 3),
  cloud:
    shape(cream, 'M12 29C1 29 0 15 11 14C14 2 30 2 33 13C46 10 50 29 37 29Z') +
    fill('#a8daec', 'M6 22Q13 26 20 22Q28 28 35 23Q40 24 42 20Q43 27 37 27.5H12Q7 27 6 22') +
    line(white, 'M16 14Q18 9 24 10', 3) +
    repeat(3, (i) => {
      const d = `M${16 + i * 10} ${i === 1 ? 36 : 34}l-3 6`;
      return line(ink, d, 6) + line('#4ecced', d, 2.4);
    }),
  moon:
    shape(gold, 'M29 5A19 19 0 1 0 43 30Q17 34 29 5Z') +
    fill(honey, 'M9 16C9 35 30 39 40 32C31 49 1 41 9 16') +
    line(cream, 'M12 20Q13 13 20 11', 3) +
    shape(cream, 'M37 6L39 12L45 14L39 16L37 22L35 16L29 14L35 12Z', 2),
  coin:
    dot('#db7827', 24, 26, 19, 2.75) +
    dot(gold, 24, 22, 18.5, 2.6) +
    dot('#ffad2e', 24, 22, 13.9) +
    fill('#e08023', 'M11 25C9 7 36 2 38 23C33 8 14 11 11 25') +
    shape('#fff16b', 'M24 11L27.4 18L35 19L29.4 24.5L31 32L24 28L17 32L18.6 24.5L13 19L20.6 18Z', 1.85) +
    line(white, 'M11 13Q14 8 21 7', 3) +
    line(cream, 'M35 34L38 30', 2.5),
  heart:
    shape('#ff5962', 'M24 42C19 39 3 28 3 17C3 6 17 1 24 12C31 1 45 6 45 17C45 28 29 39 24 42Z') +
    fill('#d73946', 'M7 25Q26 38 43 16Q44 26 24 40Q11 31 7 25') +
    line('#ffdbce', 'M10 17Q10 12 16 12', 3.7),
  water:
    shape('#53c9e9', 'M24 3C27 9 39 21 39 29C39 49 9 49 9 29C9 21 21 9 24 3Z') +
    fill('#3297d4', 'M12 31Q28 43 36 23C43 43 16 50 12 31') +
    line(white, 'M15 28Q15 24 20 18', 3.6) +
    dot(cream, 17, 33, 1.6),

  bag:
    line(ink, 'M17 13V9C17 1 31 1 31 9V13', 6.5) +
    line(tan, 'M17 13V9C17 1 31 1 31 9V13', 2.4) +
    shape(oak, 'M11 24H6Q3 24 3 28V37Q3 40 8 40H40Q45 40 45 37V28Q45 24 42 24H37Z') +
    shape(tan, 'M10 19Q10 11 24 11Q38 11 38 19L40 38Q40 44 34 44H14Q8 44 8 38Z') +
    fill(oak, 'M10 18L38 18L38 29Q32 33 22 33Q14 33 10 29Z') +
    shape('#ffb44b', 'M9 21Q9 9 21 9H27Q39 9 39 21L37 24Q23 32 11 24Z') +
    line('#ffe49b', 'M14 17Q16 13 21 13', 3) +
    shape('#f8a344', 'M14 32H34V37Q34 40 31 40H17Q14 40 14 37Z', 2) +
    shape(oak, 'M20 21H28V30Q24 35 20 30Z', 2) +
    dot(gold, 24, 27, 2),
  book: turn(
    -11,
    shape(rust, 'M14 7H39V40Q39 43 36 43H13Q7 43 7 37V13Q7 7 14 7Z') +
      shape(cream, 'M36 31H13C6 31 6 41 13 41H36Z', 2.1) +
      line('#d29d70', 'M13 36H35', 1.8) +
      shape(teal, 'M25 35H32V45L28.5 42L25 45Z', 1.9) +
      shape(coral, 'M7 36V11Q7 5 14 5H36Q39 5 39 8V31H13Q7 31 7 36Z') +
      fill(rust, 'M9 31V12Q9 6 15 6V30H13Z') +
      line(ink, 'M15 6V30', 1.8) +
      line('#ffb787', 'M19 9H34', 2.5) +
      shape(gold, 'M26 13L28 17L33 18L29 22L30 26L26 24L22 26L23 21L20 18L24 17Z', 1.8),
  ),
  house:
    shape(cream, 'M8 21L24 8L40 21V42H8Z') +
    shape(tan, 'M32 17V6H39V21Z') +
    shape(coral, 'M3 21L21 5Q24 2 27 5L45 21L42 26L24 11L6 26Z') +
    line('#ffba76', 'M11 17L23 7', 2.4) +
    fill('#edb879', 'M9.5 25L24 13L38.5 25V29L24 17L9.5 29Z') +
    shape(teal, 'M18 42V30C18 22 30 22 30 30V42Z', 2.2) +
    dot(cream, 26, 34, 1.5) +
    dot(honey, 24, 20, 3, 1.8) +
    shape(leaf, 'M14 42H4Q1 35 6 34C7 28 15 32 14 38Z', 2) +
    shape(leaf, 'M34 42H44Q47 35 42 34C41 28 33 32 34 38Z', 2),
  seeds: turn(
    9,
    shape(cream, 'M10 5H38L37 40Q37 43 34 43H14Q11 43 11 40Z') +
      shape('#a8d861', 'M9 5Q9 3 11 3H37Q39 3 39 5V11H9Z') +
      line('#e8f8a1', 'M13 7H28') +
      line('#dcb888', 'M15 39H33', 3) +
      shape('#c7874b', 'M15 34Q24 26 33 34Z', 1.9) +
      line(ink, 'M24 31Q24 23 27 21', 2.5) +
      shape(leaf, 'M24 26Q14 27 14 18Q24 18 24 26Z', 2.15) +
      shape('#6ec05c', 'M25 24Q25 14 35 15Q35 24 25 24Z', 2.15),
  ),
  rod:
    line(ink, 'M37 9V38C37 46 28 44 29 39L30 37', 2.6) +
    line(ink, 'M8 37Q22 3 37 8', 6.5) +
    line(honey, 'M8 37Q22 3 37 8', 2.9) +
    line(ink, 'M6 42L13 27', 9) +
    line(oak, 'M6 42L13 27', 4.4) +
    dot(cream, 37, 28, 6.8, 2.4) +
    shape(coral, 'M30 28C30 18 44 18 44 28Z', 2.1) +
    dot(teal, 18, 33, 7.1, 2.6) +
    dot(cream, 18, 33, 3.7, 1.8) +
    line(ink, 'M18 33L23 39', 2.7) +
    dot(tan, 23, 39, 2.6, 1.8) +
    line(ink, 'M18 16L22 19M28 6L29 10', 2.1),
  bed:
    shape(oak, 'M5 11Q5 7 9 7Q13 7 13 11V32H37V24Q37 20 41 20Q45 20 45 24V41H38V37H12V41H5Z') +
    shape(cream, 'M9 23Q14 20 20 21H39V31H9Z', 2.1) +
    shape(white, 'M10 22Q10 13 16 14Q24 14 24 23Q20 26 10 22Z', 2.1) +
    shape(coral, 'M19 31V22Q19 17 24 17H35Q39 17 39 21V31Z') +
    fill(rust, 'M21 29V26H37V29Z') +
    line(cream, 'M24 19V30', 2.8) +
    glint(32, 24, 5) +
    line(tan, 'M9 11V28', 2.8) +
    line(tan, 'M11 34H37', 2.2),
  lamp:
    dot(honey, 24, 7, 4, 2.4) +
    shape(honey, 'M21 23H27V39H21Z') +
    line(ink, 'M35 25V33', 2) +
    dot(honey, 35, 33, 2.1, 1.6) +
    shape('#ffe373', 'M7 26L14 9Q24 6 34 9L41 26Q24 30 7 26Z') +
    fill('#ffb848', 'M29 9L33 10L39 25L32 26Z') +
    line(cream, 'M17 12L13 22', 3.3) +
    line(oak, 'M10 25Q24 28 38 25', 2.25) +
    shape(ocean, 'M12 40C12 34 36 34 36 40V43H12Z') +
    line(mint, 'M16 40H23'),
  star:
    dot(honey, 24, 7, 4.6, 2.4) +
    dot(cream, 24, 7, 1.7) +
    shape(
      gold,
      'M21 10Q24 5 27 10L32 19L42 20Q48 21 44 26L36 33L38 41Q38 46 33 44L24 39L15 44Q10 46 10 41L12 33L4 26Q0 21 6 20L16 19Z',
    ) +
    fill('#ffab35', 'M5 24L16 30L13 43L11 42L13 32ZM25 37L33 30L43 23L35 32L37 42L34 43Z') +
    line(cream, 'M18 22L23 13', 3.3) +
    dot(white, 12, 24, 1.8),

  carrot:
    shape('#76b943', 'M27 17C21 1 30 0 31 11C39 -2 48 6 36 14C48 13 46 25 32 21Z') +
    line('#c9ee62', 'M32 15L39 8', 2.4) +
    shape('#ff902e', 'M5 40C9 28 14 14 22 13C28 12 36 19 35 26C34 33 20 40 8 44Q3 45 5 40Z') +
    fill('#eb5921', 'M7 42Q29 28 32 20Q39 31 20 37L8 43Z') +
    line('#ffd768', 'M13 30Q17 19 22 18', 3.6) +
    line('#ae4625', 'M15 19L20 24M27 34L23 30M9 33L13 36', 2.25),
  berry:
    shape('#f34848', 'M7 19C12 7 36 8 41 19C47 32 30 44 24 44C18 44 1 32 7 19Z') +
    fill('#c5353f', 'M10 32Q32 42 40 20C46 30 28 44 23 42Z') +
    shape(
      '#89c84b',
      'M23 10Q20 5 24 3L28 4L27 10Q32 6 40 9L33 15Q36 16 37 21Q29 21 25 17L21 23L17 17Q14 20 8 19L14 13L10 9Q18 7 23 10Z',
      2.3,
    ) +
    line('#ffd1ae', 'M11 26L13 23', 3.1) +
    line('#ffe690', 'M19 27L20 28M29 24L28 25M36 27L35 28M25 33V34M17 34L18 35', 2.7),
  flower:
    line(ink, 'M24 27V44', 5.4) +
    shape(leaf, 'M24 42Q13 45 8 34Q20 32 24 42ZM24 42Q34 29 42 34Q36 45 24 42Z', 2.2) +
    `<g transform="translate(0 -5)">${repeat(9, (i) =>
      turn(i * 40, shape(i % 2 ? gold : honey, 'M19 19C12 5 36 5 29 19L24 24Z', 2)),
    )}` +
    dot('#b55b32', 24, 24, 9.1, 2.5) +
    dot('#f49c44', 21, 21, 1.8) +
    dot('#f49c44', 27, 23, 1.5) +
    dot('#813d24', 23, 28, 1.6) +
    '</g>',

  fish: turn(
    -13,
    shape('#82b9d1', 'M17 20L23 10Q32 9 30 20ZM18 27L27 37L31 29Z') +
      shape('#bbebf4', 'M34 21L44 14L42 24L44 34L34 27C24 38 5 33 3 25C3 17 24 10 34 21Z') +
      fill('#729dcb', 'M5 23Q20 11 34 23Q20 21 5 25') +
      fill(white, 'M8 28Q22 31 32 26Q21 36 8 28') +
      line(ink, 'M18 19Q21 23 18 30', 1.7) +
      dot(ink, 12, 23, 2.5) +
      dot(white, 11.5, 22.4, 0.9) +
      line('#456b9b', 'M24 25L29 23', 2.3),
  ),
  bream: turn(
    -8,
    shape(rust, 'M12 18L18 7L21 11L28 7L29 13L35 12L31 20ZM17 31L24 40L32 32Z') +
      shape(coral, 'M34 21Q39 15 45 15L42 24L45 33Q39 33 34 28C27 39 5 36 3 24C6 15 23 7 34 21Z') +
      fill('#ffb097', 'M6 27Q16 30 33 27Q22 39 6 27') +
      line('#ffce9b', 'M21 16L23 21M27 18L29 23', 2.7) +
      shape('#f8503b', 'M20 25L27 24L26 29Z', 1.7) +
      dot(ink, 12, 23, 2.7) +
      dot(white, 11.3, 22.4, 1.1) +
      line('#ac3e34', 'M16 19Q20 24 17 30', 2),
  ),
  fin:
    shape('#f5932d', 'M14 17Q16 8 30 4L28 9L35 9L29 19ZM17 30Q20 40 32 43L29 32Z') +
    shape(gold, 'M33 20Q37 14 45 12L42 24L45 36Q36 34 33 28C25 42 7 36 3 24C7 12 26 5 33 20Z') +
    fill('#fb8428', 'M17 14L22 13Q30 24 22 35L17 34Q24 23 17 14M26 15Q34 19 33 25L27 33Q30 22 26 15') +
    line(cream, 'M9 20L14 17', 2.5) +
    dot(ink, 12, 24, 2.7) +
    dot(white, 11.3, 23.4, 1.1) +
    line('#e6812a', 'M37 24H42', 2),
  ray:
    line(ink, 'M26 25Q26 36 37 37Q47 38 41 44', 4.3) +
    line('#8a94d7', 'M26 25Q26 36 37 37Q47 38 41 44', 1.6) +
    shape(
      '#788ada',
      'M4 10Q11 9 17 14Q24 6 31 14Q38 9 44 10C48 16 37 30 26 33Q24 36 22 33C11 30 0 16 4 10Z',
    ) +
    fill('#b7e9fa', 'M5 14Q8 22 17 23Q24 28 31 23Q40 22 43 14C43 21 30 31 24 33C17 30 7 23 5 14') +
    dot(ink, 19, 19, 2.15) +
    dot(ink, 29, 19, 2.15) +
    glint(24, 15, 3.5) +
    dot(cream, 11, 16, 1.5) +
    dot(cream, 37, 16, 1.5),

  plant:
    line(ink, 'M24 33L22 16M24 32Q25 24 36 20M24 32L13 23', 3) +
    shape(leaf, 'M23 24Q11 19 15 12L19 14L17 9Q23 -2 31 8L28 12L33 10Q36 19 23 24Z') +
    line(pine, 'M23 21L24 9', 2.1) +
    shape(
      '#4ea861',
      'M21 26Q11 14 5 18L9 21L4 22Q3 30 12 31L12 27L16 30L21 26ZM26 25Q32 13 41 16L39 20L44 20Q47 30 35 30L36 25L32 28Z',
      2.2,
    ) +
    shape(teal, 'M13 31H35L32 44H16Z') +
    fill(ocean, 'M16 34H33L31 43H26L28 37H17Z') +
    shape('#91dcca', 'M11 30H37V35H11Z', 2.2) +
    line(cream, 'M17 38H31', 2.4),
  record:
    shape(oak, 'M8 30H40V43H8Z') +
    shape(tan, 'M5 28H43V33H5Z') +
    line(bark, 'M13 36H35M13 40H35', 2.1) +
    fill(ink, 'M10 28C9 23 32 23 31 28Z') +
    dot(coral, 21, 26, 2.3) +
    shape(honey, 'M34 28Q36 21 23 22L21 9Q39 9 39 28Z') +
    turn(
      -29,
      shape(gold, 'M11 9C11 2 35 2 35 9Q35 17 23 19Q11 17 11 9Z') +
        fill('#c4742a', 'M14 10C14 5 32 5 32 10S14 16 14 10') +
        fill(bark, 'M18 12C18 9 28 9 28 12S18 15 18 12'),
    ) +
    line(cream, 'M31 13L34 16', 2),
  tank:
    shape(sky, 'M5 10H43V35H5Z') +
    fill('#35b6c4', 'M7 16Q14 13 21 16T41 15V34H7Z') +
    fill('#ffda85', 'M7 32Q18 29 24 31T41 30V35H7Z') +
    line('#409456', 'M11 31L9 24M11 31L14 27M37 31L39 24M37 31L35 26', 2.5) +
    shape('#ff8b40', 'M28 21L33 18V27L28 24Q20 31 15 22Q20 15 28 21Z', 1.9) +
    dot(ink, 20, 22, 1.35) +
    dot(white, 13, 19, 1.7) +
    dot(white, 17, 15, 1.2) +
    shape(oak, 'M6 35H42V43H6Z') +
    line(ink, 'M24 35V43') +
    dot(honey, 20, 39, 1.4) +
    dot(honey, 28, 39, 1.4) +
    shape(ocean, 'M4 6H44V11H4ZM4 32H44V36H4Z', 2.2) +
    line(mint, 'M8 8.5H20', 1.8),

  map:
    shape(cream, 'M5 12L17 7L30 12L42 8L45 38L32 43L17 38L3 43Z') +
    fill('#a6dc75', 'M6 13L16 9L16 24L5 27ZM18 26L31 30V41L18 36ZM33 17L41 12L42 24L33 29Z') +
    fill(sky, 'M5 30Q16 24 24 32Q33 39 43 28V35Q32 44 22 36Q14 30 5 36Z') +
    line('#b47d48', 'M17 8V37M31 14L32 42', 1.85) +
    line(bark, 'M9 23L11 25M14 21L16 20M20 22L21 24M24 27L26 28', 2.35) +
    shape(coral, 'M31 29Q20 19 20 13C20 -1 42 -1 42 13Q42 19 31 29Z') +
    dot(cream, 31, 13, 4.1, 2),
  wood: timber(10, 31) + timber(24, 37) + timber(16, 23),
  apple:
    shape('#f95546', 'M24 15C9 6 -1 22 11 39Q16 46 24 42Q33 46 38 37C48 20 38 7 24 15Z') +
    fill('#cc3240', 'M11 35Q33 44 39 19Q43 31 34 40Q30 43 24 40Q16 44 11 35') +
    line(ink, 'M24 18Q23 10 17 6', 4.3) +
    shape(leaf, 'M24 13Q25 2 39 4Q36 15 24 13Z', 2.3) +
    line('#ffdbb1', 'M12 26Q12 21 17 19', 3.6) +
    dot(cream, 13, 31, 1.6),
  mushroom:
    shape(cream, 'M18 20L14 36C10 47 38 47 34 36L30 20Z') +
    fill('#e9ac72', 'M18 25L31 24L33 38Q32 42 25 42L26 33L17 31Z') +
    shape('#f35b3f', 'M4 22C9 -3 39 -3 44 22C47 32 1 32 4 22Z') +
    fill(rust, 'M6 24Q29 28 39 14Q47 25 38 26Q19 30 6 24') +
    dot(cream, 14, 18, 4.15) +
    dot(cream, 25, 11, 3.7) +
    dot(cream, 34, 20, 3.3) +
    line(white, 'M20 34L19 38', 2.7),
  ore:
    shape(slate, 'M4 28L11 13L24 6L34 9L44 25L39 38L17 42L6 37Z') +
    fill(steel, 'M6 27L12 14L24 8L33 10L27 21L17 29Z') +
    fill('#394e6f', 'M18 40L23 30L42 24L38 37Z') +
    line(ink, 'M6 28L17 30L21 40M17 30L27 21L34 10', 1.9) +
    shape('#e4ad72', 'M9 24L13 16L21 14L18 22Z M26 33L29 25L37 23L35 31Z', 1.9) +
    line('#ffe5ad', 'M13 20L15 18M31 29L33 27', 2.35) +
    glint(25, 13, 3.8),
  gem:
    shape('#3f95f0', 'M7 18L22 4L36 7L42 20L27 43L11 39Z') +
    fill('#91e6ff', 'M9 18L22 6L35 8L23 20Z') +
    fill('#4461c9', 'M23 21L40 20L27 41L17 35Z') +
    fill('#4cc8f1', 'M9 19L23 21L16 36L12 38Z') +
    line('#234d88', 'M8 18L23 21L41 20M23 21L35 8M23 21L16 36L27 42', 1.9) +
    line(white, 'M14 17L22 10', 2.8) +
    glint(30, 26, 6.6),
  shell: turn(
    12,
    shape(coral, 'M18 33L14 41Q12 45 24 43Q36 45 34 41L30 33Z') +
      shape('#ffae96', 'M18 39Q-1 27 5 18Q5 12 12 12Q15 4 20 7Q25 1 30 7Q36 6 38 13C52 19 39 33 30 39Z') +
      fill('#ec7476', 'M6 23Q24 37 42 22Q39 31 30 37H18Q11 32 6 23') +
      line('#b95556', 'M12 15L20 35M21 10L23 35M30 10L26 35M37 15L29 35', 2) +
      line(cream, 'M15 14L17 19M25 10V16M34 14L32 19', 2.4),
  ),
  pearl:
    shape('#aa9ae4', 'M5 24Q1 16 8 13Q10 6 16 8Q24 -1 32 8Q39 6 40 13Q47 16 43 24L24 38Z') +
    line('#775396', 'M10 15L19 27M17 10L22 24M31 10L26 24M38 15L29 27') +
    dot('#e8f9ff', 24, 24, 11.6, 2.3) +
    fill('#9cd8f4', 'M15 28Q31 30 33 18Q37 29 26 34Q17 35 15 28') +
    dot(white, 20, 20, 4) +
    shape('#f49abb', 'M4 25Q24 39 44 25Q42 42 24 43Q6 42 4 25Z') +
    line('#b85885', 'M14 34L16 39M24 36V41M34 34L32 39', 2) +
    glint(30, 18, 5.5),

  wool:
    shape(cream, 'M10 19C2 24 4 32 9 33Q10 42 18 41Q24 47 30 41Q39 43 40 33Q47 29 39 19Z') +
    shape('#ffc69f', 'M14 15C-4 12 2 32 13 24ZM34 15C52 12 46 32 35 24Z') +
    shape('#f9dfb8', 'M11 19C11 8 37 8 37 19V26C37 41 11 41 11 26Z', 2.2) +
    shape(
      white,
      'M13 18Q6 16 9 10Q10 7 16 8Q20 0 27 6Q33 3 36 10Q43 13 37 19Q34 22 29 19Q24 24 20 19Q16 22 13 18Z',
    ) +
    dot(ink, 17, 25.5, 2.15) +
    dot(ink, 31, 25.5, 2.15) +
    fill(ink, 'M21 27Q24 26 27 27L24 31Z') +
    line(ink, 'M20 31Q22 33 24 30Q26 33 28 31', 1.65),
  hammer: place(
    1,
    4,
    0.94,
    turn(
      38,
      shape(tan, 'M20 15H28L29 42Q25 46 19 42Z') +
        line(oak, 'M26 21V40', 2.5) +
        shape(teal, 'M19 29H29V40H19Z', 2.2) +
        line(mint, 'M21 32H27M21 36H27', 1.6) +
        shape(steel, 'M11 7H30Q39 7 43 18L32 15L29 20H11Z') +
        fill(slate, 'M12 15H31L28 19H12Z') +
        shape(silver, 'M7 5H14V22H7Q4 22 4 19V8Q4 5 7 5Z') +
        line(white, 'M18 10H27', 2.5),
    ),
  ),
  pickaxe: turn(
    38,
    shape(tan, 'M21 6H27L28 42Q24 46 20 42Z') +
      line(oak, 'M25 21V40', 2.6) +
      line(bark, 'M21 36L26 34M21 40L26 38', 2.3) +
      shape(steel, 'M2 23Q8 6 24 7Q40 6 46 23Q34 15 24 16Q14 15 2 23Z') +
      line(silver, 'M10 15Q16 10 24 10', 2.2) +
      shape(slate, 'M19 7Q24 5 29 7V18H19Z', 2.3) +
      dot(gold, 24, 12, 2.35),
  ),
  shovel: turn(
    36,
    shape(tan, 'M21 13H27V35H21Z') +
      shape(coral, 'M14 4H34Q34 16 24 17Q14 16 14 4Z') +
      shape(cream, 'M19 8H29Q24 18 19 8Z', 1.95) +
      shape(steel, 'M11 25Q24 28 37 25Q40 39 24 45Q8 39 11 25Z') +
      fill(slate, 'M25 29L35 27Q36 38 25 43Z') +
      line(silver, 'M15 30Q15 36 21 39', 3) +
      shape(silver, 'M20 23H28L27 33L24 36L21 33Z', 2),
  ),
  soup:
    line(ink, 'M16 13Q12 10 16 6M25 12Q20 8 24 4', 2.4) +
    shape(ocean, 'M14 36H34V43H14Z') +
    shape(teal, 'M4 22Q4 39 24 40Q44 39 44 22Z') +
    fill(ocean, 'M12 35Q33 38 40 26L42 27Q35 45 12 35') +
    line(mint, 'M10 29L15 34', 3) +
    shape('#ffde88', 'M4 22C4 11 44 11 44 22C44 33 4 33 4 22Z') +
    dot(coral, 14, 22, 3.2) +
    dot(cream, 23, 19, 3.4) +
    line(pine, 'M21 24L25 23M29 19L31 20', 2.8) +
    line(ink, 'M31 24L43 7', 6.5) +
    line(tan, 'M31 24L43 7', 2.8),
  pie:
    shape(oak, 'M4 24L9 37Q24 46 39 37L44 24Z') +
    line('#ffa751', 'M12 31L14 36M21 32L22 38M30 32L29 37M38 31L36 35', 3) +
    shape(
      honey,
      'M3 23Q1 19 7 17Q7 11 14 12Q18 6 24 9Q31 6 34 12Q42 11 41 17Q47 19 45 23Q44 31 24 31Q4 31 3 23Z',
    ) +
    fill('#bc4050', 'M8 21C8 10 40 10 40 21C40 29 8 29 8 21') +
    line('#ffd577', 'M10 17L23 27M18 13L34 26M29 13L40 21M9 23L25 13M19 27L35 15M30 28L40 21', 3) +
    line(cream, 'M6 21L10 23M12 13L16 12', 2.2),
  skewer: turn(
    -39,
    line(ink, 'M0 25H47', 6) +
      line(tan, 'M0 25H47', 2.4) +
      shape(oak, 'M34 21L43 16L41 25L43 34L34 29Q12 44 5 25Q12 6 34 21Z') +
      fill(tan, 'M7 24Q15 10 34 22L31 29Q15 38 7 24') +
      line(bark, 'M20 19L16 29M26 20L22 30M31 22L28 28', 2.4) +
      dot(ink, 12, 24, 2) +
      shape(gold, 'M22 16Q25 5 37 10L30 21Z', 2.2) +
      line(cream, 'M27 14L30 16', 2.25),
  ),
  sprinkler:
    shape(ocean, 'M12 36Q24 31 36 36L40 42H8Z') +
    shape(steel, 'M20 18H28V36H20Z') +
    line(silver, 'M23 24V32') +
    shape(teal, 'M9 15H39V22H9Z') +
    shape(gold, 'M19 13H29V24H19Z', 2.1) +
    line(ocean, 'M11 13Q4 5 3 15M37 13Q44 5 45 15M16 11Q11 2 6 6M32 11Q37 2 42 6', 2.7) +
    shape(sky, 'M5 20Q-1 29 5 29Q11 29 5 20ZM43 20Q37 29 43 29Q49 29 43 20Z', 1.9) +
    line(mint, 'M15 39H26', 2),
  boots: place(13, -1, 0.93, boot) + place(-3, 5, 0.98, boot),

  lighthouse:
    shape(cream, 'M17 16H31L36 41H12Z') +
    fill(coral, 'M17 20H31L32 25L15 31L14 25ZM14 36L33 30L34 36L22 40H13Z') +
    shape(gold, 'M16 9H32V18H16Z') +
    line(cream, 'M21 11V16', 2.5) +
    shape(coral, 'M13 10L22 4Q24 2 26 4L35 10Z') +
    shape(ocean, 'M12 17H36V21H12Z', 2.2) +
    shape(ocean, 'M20 41V35Q24 29 28 35V41Z', 2) +
    line(honey, 'M5 8L10 11M4 18L10 16M43 8L38 11M44 18L38 16', 2.9) +
    shape(teal, 'M3 39Q9 34 15 39T27 39T39 39L45 38Q42 44 35 44H12Q5 44 3 39Z', 2.1),
  forest:
    place(35, 41, 0.81, fir('#69b878')) + place(16, 42, 1, fir(leaf)) + place(29, 45, 0.69, fir(mint)),
  mine:
    shape(slate, 'M3 36L5 23L16 8L26 5L39 12L45 33L40 39H6Z') +
    fill(steel, 'M5 30L7 23L17 9L26 7L35 12L24 16L13 16Z') +
    shape('#3e2a32', 'M13 19H35V37H13Z') +
    shape(tan, 'M10 16H16V38H10ZM32 16H38V38H32Z') +
    shape(oak, 'M8 13H40V20H8Z') +
    line(tan, 'M12 16H35', 2) +
    dot(ink, 13, 16.5, 1.5) +
    dot(ink, 35, 16.5, 1.5) +
    line(ink, 'M21 31L15 44M27 31L33 44', 4.5) +
    line(steel, 'M21 31L15 44M27 31L33 44', 1.9) +
    dot(honey, 24, 25, 2.2),
  beach:
    dot(honey, 36, 22, 7, 2.25) +
    shape('#ffdd85', 'M4 40Q12 21 40 36L44 40Z') +
    shape(tan, 'M21 14Q31 20 30 34H23Q26 24 19 17Z') +
    line(bark, 'M23 21L26 20M25 28L28 27', 1.85) +
    shape(
      leaf,
      'M20 13Q24 1 38 7L28 12Q41 11 42 19L25 17Q29 22 21 27L18 18L6 25Q4 18 12 15L3 13Q7 5 20 13Z',
    ) +
    dot(oak, 17, 17, 3.6, 2) +
    dot(oak, 23, 16, 3.3, 2) +
    shape(teal, 'M3 37Q9 41 15 38T27 38T39 38L45 36Q42 44 35 44H12Q5 44 3 37Z', 2.15),
  village:
    shape(tan, 'M7 15H12V35H7ZM36 15H41V35H36Z') +
    dot(leaf, 17, 28, 4.5, 2) +
    dot(coral, 25, 27, 4.8, 2) +
    dot(gold, 32, 28, 3.7, 2) +
    shape(oak, 'M7 32H41V43H7Z') +
    line(bark, 'M15 34V42M24 34V42M33 34V42', 1.9) +
    shape(tan, 'M5 30H43V35H5Z', 2.1) +
    shape(coral, 'M10 6H38L45 16V18Q41 25 37 19Q33 25 28 19Q24 25 20 19Q15 25 11 19Q7 25 3 18V16Z') +
    fill(cream, 'M16 7H21L20 17Q16 24 11 17ZM27 7H32L37 17Q32 24 28 17Z') +
    line(ink, 'M4 16H44', 2) +
    line('#ffbc8c', 'M11 9L9 12', 2),
  treasure:
    shape(oak, 'M6 21H42V38Q42 42 38 42H10Q6 42 6 38Z') +
    line(bark, 'M7 29H41M7 36H41', 2.1) +
    shape(honey, 'M6 23H12V41H6ZM36 23H42V41H36Z', 2) +
    shape(tan, 'M4 22V17Q4 7 14 7H34Q44 7 44 17V22Z') +
    fill(oak, 'M6 19Q7 14 12 14H42V21H6Z') +
    shape(gold, 'M8 21V16Q8 11 12 7H18Q14 12 14 16V21ZM40 21V16Q40 11 36 7H30Q34 12 34 16V21Z', 2) +
    shape(honey, 'M4 20H44V25H4Z', 2.15) +
    shape(gold, 'M18 20H30V30L24 34L18 30Z', 2.25) +
    dot(ink, 24, 25, 2.3) +
    line(ink, 'M24 26V29', 2.5),
};

export function icon(name, size = 32) {
  const art = Object.hasOwn(icons, name) ? icons[name] : '';
  const side = Number(size) || 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 48 48" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
}
