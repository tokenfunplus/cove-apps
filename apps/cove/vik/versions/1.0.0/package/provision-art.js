// Small enamel illustrations for the kitchen, shop counter and inn.
const path = (d, fill, stroke = 'none') =>
  '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '"/>';
const oval = (x, y, rx, ry, color) =>
  '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '"/>';
const cream = '#fff3c8',
  ink = '#562d28',
  orange = '#f3a047',
  wheat = '#edc57e',
  leaf = '#97cd61',
  clay = '#b45938';
const berry = (x, y, s) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') scale(' +
  s +
  ')">' +
  [
    [0, -3],
    [-3, 0],
    [3, 0],
    [0, 3],
  ]
    .map(([dx, dy], i) => oval(dx, dy, 3.3, 3.4, ['#ffb32c', '#ff8021', '#eb571e', '#be3926'][i]))
    .join('') +
  oval(-2, -3, 1.6, 1.1, cream) +
  '</g>';
const herbs = (x, y) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ')">' +
  path('M0 0Q-11 -1 -11 -10Q0 -9 0 0M0 0Q-1 -10 10 -12Q11 -3 0 0', leaf, '#416450') +
  path('M-8 -7L0 0 7 -9', 'none', '#3b7754') +
  '</g>';
const steam = path('M23 20q-3-3 0-6t0-6M34 18q-3-3 0-6t0-6M43 19q-3-2 0-4', 'none', '#fce1b8');
function bowl(base, top) {
  return (
    path('M10 30Q13 54 32 54Q51 54 54 30Z', '#be522c', ink) +
    path('M11 30Q16 50 32 50Q44 50 52 32Z', '#f59e57') +
    path('M14 38q18 11 36 0l-2 5q-15 10-32 0Z', '#1d6670') +
    path('M20 43l3 3 3-2 4 4 4-3 4 2 4-4', 'none', cream) +
    oval(32, 30, 22, 9, cream) +
    oval(32, 31, 19, 7, base) +
    top
  );
}
const roll =
  path('M9 28Q11 15 29 15Q45 12 54 28Q62 46 42 50L21 49Q4 47 9 28', clay, ink) +
  oval(31, 30, 22, 14, orange) +
  path('M44 36C25 48 7 29 26 21C45 14 57 33 37 36S21 25 36 29', 'none', '#9a421f') +
  path('M14 27Q20 15 34 18M20 30Q22 39 34 39M34 24Q44 23 44 30', 'none', cream);
const arts = {
  rye:
    path('M18 13L27 15L34 12 45 13 39 22Q54 36 49 50Q45 57 13 52Q8 42 23 22Z', wheat, ink) +
    path('M40 23Q54 39 48 50L21 53Q41 49 40 23', '#be7740') +
    path('M22 21L40 20M23 24L39 23M18 18L35 19', 'none', '#884b2b') +
    path(
      'M24 44L34 29M29 37Q23 36 27 30M29 37Q35 38 38 33M26 41Q21 40 23 35M26 41Q29 44 34 40',
      'none',
      '#835035',
    ),
  milk:
    path('M24 11H39V22Q49 29 48 35V51Q33 58 15 51V35Q15 28 24 22Z', '#bae2e9', ink) +
    path('M21 30H42L46 36V50Q31 54 18 50V34Z', '#fffce0') +
    path('M17 34Q32 38 46 34V45Q32 49 17 45Z', '#4c92af') +
    path('M31 37L36 41 31 45 26 41Z', cream) +
    path('M20 32V49M27 17V22', 'none', '#fff') +
    path('M22 10H41V16L23 16Z', clay, ink),
  berries:
    path('M25 40Q30 12 50 8Q45 39 25 40', leaf, '#47603f') +
    herbs(24, 31) +
    berry(23, 39, 2.1) +
    berry(42, 37, 1.8) +
    berry(34, 22, 1.6),
  roll,
  tea:
    steam +
    path('M45 27Q60 26 54 37L44 43', 'none', wheat) +
    path('M10 24H48L44 43Q32 57 16 44Z', '#e7dbbc', ink) +
    path('M13 33L46 33 44 42Q27 47 15 42Z', '#2c7979') +
    oval(29, 25, 20, 7, cream) +
    oval(29, 26, 17, 5, '#b6721e') +
    herbs(39, 26) +
    path('M25 38L30 42 34 38 30 35Z', cream),
  trout:
    oval(32, 36, 28, 14, '#7a3d2c') +
    oval(32, 33, 27, 14, wheat) +
    path('M15 34Q27 15 52 30Q41 46 15 34L7 42 6 26Z', '#cb5e3b', ink) +
    path('M21 32L25 27M27 35L32 27M34 34L38 27', 'none', cream) +
    oval(44, 31, 1.5, 1.5, ink) +
    herbs(25, 26),
  porridge:
    steam +
    bowl(
      '#e8b469',
      path('M16 31Q25 21 47 30L43 33 26 36Z', cream) + path('M28 27L38 29 34 33 24 31Z', '#ffbd39'),
    ),
  skyr: bowl(
    '#b7d9e8',
    oval(31, 29, 17, 6, '#fff9e8') + herbs(34, 27) + berry(37, 28, 0.95) + berry(26, 24, 1.13),
  ),
  bun: roll + berry(35, 22, 1.32) + berry(23, 28, 0.86) + path('M17 38Q26 40 42 32', 'none', cream),
  stew: steam + bowl('#ab4f23', oval(24, 30, 6, 3, '#f7d15e') + oval(40, 32, 5, 3, orange) + herbs(33, 30)),
  cake:
    oval(31, 45, 28, 8, '#61adbc') +
    oval(31, 43, 27, 7, cream) +
    [39, 33, 27].map((y) => oval(32, y, 21, 6, clay) + oval(32, y - 2, 21, 5, wheat)).join('') +
    path('M17 23Q28 15 45 25L39 29V36Q36 41 34 35L33 28L25 27V33Q21 36 21 31V27Z', orange) +
    berry(29, 18, 1.09),
  stay:
    path('M7 50V14L26 8V27L57 32V47L14 39V51Z', '#ba6940', ink) +
    path('M10 37L10 25Q15 16 31 19L54 29 54 42Z', cream, ink) +
    path('M23 24L36 20 55 29V42L22 37Z', '#d44e35', ink) +
    path('M29 24L43 30 51 27M26 33L50 38M31 28L38 33', 'none', '#fecd78') +
    path('M41 49V35L58 28V44L54 47V43L45 48V51Z', '#9d5835', ink) +
    path('M43 37L56 32', 'none', wheat) +
    path('M50 6Q43 19 59 16Q49 26 43 14Q42 8 50 6', cream),
};
export const coin =
  '<svg class="payCoin" viewBox="0 0 20 20" aria-hidden="true" stroke="none">' +
  oval(10, 11, 9, 9, '#934520') +
  oval(10, 9.5, 9, 9, '#ffd979') +
  oval(10, 9.5, 7.4, 7.4, '#e3902e') +
  path('M10 3L15 9.5 10 16 5 9.5ZM10 7L8 9.5 10 12 12 9.5Z', cream) +
  '</svg>';
export function illustration(id) {
  return (
    '<svg class="goodsArt" viewBox="0 0 64 64" aria-hidden="true" style="stroke:none">' +
    oval(32, 52, 23, 3.8, '#07192555') +
    arts[id] +
    '</svg>'
  );
}
