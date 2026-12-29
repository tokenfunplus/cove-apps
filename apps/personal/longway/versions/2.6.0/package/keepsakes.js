// Each sketch uses the same pen weight. Local coordinates make the small
// repeating details legible on a shelf and on a full journal page.
window.findArt = (() => {
  const pen = '#54392d',
    snow = '#fff6d2',
    ochre = '#da8034',
    gold = '#ffc652'
  const mint = '#7cb98a',
    pine = '#457e64',
    brown = '#894b32'
  const line = (d, stroke = pen, width = 2) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`
  const shape = (fill, d, stroke = pen, width = 2.6) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const wash = (fill, d) => shape(fill, d, 'none')
  const oval = (fill, x, y, rx, ry = rx, stroke = 'none', width = 2.4) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`
  const tilt = (angle, body) => group(`rotate(${angle} 48 48)`, body)
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
  const glint = (x, y, size = 1, fill = snow) =>
    group(
      `translate(${x} ${y}) scale(${size})`,
      wash(fill, 'M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9'),
    )
  const sprig = (violet, shadow, light, size) =>
    shape(mint, 'M47 75 Q25 75 19 54 Q40 54 47 75 M49 66 Q51 49 73 50 Q66 65 49 66', pen, 2.1) +
    line('M47 75 L29 60 M49 66 L64 55', pine, 1.7) +
    line('M48 88 Q51 62 48 24', pen, 5.1) +
    line('M48 88 Q51 62 48 24', mint, 2.1) +
    oval(light, 48, 15, 5, 8, pen, 2) +
    repeat(size, (i) => {
      const r = 0.55 + i * 0.117
      const k = 14 + (i * 31) / (size - 1)
      return group(
        `translate(48 ${k}) scale(${r})`,
        shape(
          i % 2 ? shadow : violet,
          'M0 12 C-18 11 -16 -10 -5 -3 Q0 -1 0 4 Q3 -6 10 -4 C18 -1 11 13 0 12Z',
          pen,
          2,
        ) +
          line('M-9 0 Q-9 4 -5 5 M9 -1 L7 2', light, 2.8) +
          oval(snow, 0, 8, 2.7, 1.8),
      )
    })

  const sketches = [
    // Lupine sprig
    tilt(22, sprig('#728dff', '#6c66d9', '#c8c8ff', 6)),
    // Brass bell
    tilt(
      17,
      oval(ochre, 48, 19, 9, 10, pen) +
        oval(snow, 48, 19, 4, 5, pen, 1.6) +
        shape(gold, 'M15 68 Q16 63 20 59 C29 46 22 24 44 21 Q70 19 72 45 Q74 55 81 61 Q86 69 80 72 L18 74Z') +
        wash('#e79129', 'M51 22 Q69 22 71 46 Q73 56 80 62 L65 61 Q56 57 60 41 Q60 28 51 22') +
        line('M35 34 Q32 39 32 49 M31 54 L30 55', snow, 4) +
        line('M24 55 Q48 46 73 54 M21 60 Q48 51 77 60', brown, 1.8) +
        oval('#f3a648', 48, 69, 34, 10, pen) +
        oval('#89432c', 48, 70, 27.5, 6, pen, 1.7) +
        oval(ochre, 48, 76, 7.5, 8, pen) +
        oval(snow, 45, 73, 2.5),
    ),
    // Spotted feather
    tilt(
      37,
      shape(
        '#3d8883',
        'M48 6 Q66 13 68 37 L62 42 L68 41 Q66 58 51 73 L48 84 Q44 72 32 62 L40 61 L30 57 Q22 39 34 20 L37 25 L37 16Z',
      ) +
        wash('#87bc9c', 'M48 8 Q42 35 48 75 L33 63 L44 61 L31 56 Q24 40 33 24 L38 30 L38 17Z') +
        wash('#254e5f', 'M49 67 Q60 52 66 44 Q64 60 49 73Z') +
        repeat(6, (i) => oval('#fff6c1', 37 + (i - 2.4) ** 2 * 0.85, 23 + 8 * i, 2.5)) +
        repeat(5, (i) => oval('#fff6c1', 58 - (i - 2) ** 2 * 0.92, 22 + 9 * i, 2.9)) +
        line('M49 88 Q42 53 48 13', pen, 3) +
        line('M49 87 Q46 68 46 52', snow, 1.4),
    ),
    // Pine cone
    tilt(
      24,
      shape(brown, 'M46 87 L45 73 L51 73 L53 86Z') +
        shape('#743d2b', 'M47 10 C24 13 13 48 27 69 Q48 91 68 70 C82 48 69 9 47 10Z') +
        repeat(6, (i) => {
          const width = [1, 2, 3, 4, 3, 2][i]
          return repeat(width, (j) =>
            group(
              `translate(${48 + (j - (width - 1) / 2) * 13.7} ${10 + i * 10.5})`,
              shape(
                j < width * 0.5 ? '#bd6634' : '#9c492a',
                'M0 18 C-7 13 -13 3 -4 0 Q5 -3 9 4 Q9 10 0 18Z',
                pen,
                1.8,
              ) +
                wash('#ecaa63', 'M-7 5 Q0 -4 7 4 Q1 3 -4 10Z') +
                line('M0 12 L3 8', '#773c27', 1.3),
            ),
          )
        }),
    ),
    // Amber drop
    tilt(
      13,
      shape('#e98412', 'M48 8 C45 17 14 44 20 65 C27 93 71 93 77 62 Q80 46 64 30 Q54 19 48 8Z') +
        wash(gold, 'M48 12 C35 32 11 53 27 72 Q59 87 66 58 Q69 43 48 12') +
        wash('#ffdc76', 'M50 22 Q21 43 27 63 L39 70 L56 63 L61 45Z') +
        wash('#bc5717', 'M73 55 Q69 77 40 80 Q77 87 75 54') +
        line('M40 34 Q31 44 30 53', snow, 4.2) +
        shape(pine, 'M42 61 Q43 45 58 44 Q59 60 42 61Z', brown, 1.7) +
        line('M38 65 L52 51', brown, 1.7) +
        oval('#fff5a7', 61, 64, 3.5) +
        glint(59, 34, 0.78),
    ),
    // Acorn cap, hollow side up
    tilt(
      -21,
      shape(brown, 'M43 70 L50 66 Q51 76 59 81 L53 85 Q44 82 43 70Z') +
        shape('#a9572f', 'M13 39 Q17 69 45 75 Q76 74 83 39Z') +
        wash('#d58b47', 'M16 43 Q21 64 43 73 Q61 71 63 52Z') +
        repeat(4, (i) => line(`M${22 + 12 * i} 55 q6 13 12 0`, brown, 2.2)) +
        repeat(2, (i) => line(`M${34 + 12 * i} 63 q7 11 12 0`, brown, 2.2)) +
        oval('#efb768', 48, 38, 36, 20, pen) +
        oval('#87482a', 48, 38, 29, 15, pen, 1.8) +
        wash('#ba6a35', 'M21 42 Q42 21 74 42 Q42 62 21 42') +
        line('M24 25 Q33 20 44 20', snow, 2.6),
    ),
    // Scallop shell
    tilt(
      12,
      shape('#ea7c68', 'M34 67 L27 79 Q26 84 47 78 Q69 84 68 79 L61 67Z') +
        shape(
          '#ffaf87',
          'M48 77 Q40 78 16 53 Q3 38 17 32 Q15 19 31 20 Q38 8 48 15 Q57 7 65 20 Q81 19 79 32 Q94 39 80 53 Q56 78 48 77Z',
        ) +
        wash(
          '#ffd5a1',
          'M48 74 L19 34 Q16 24 30 23Z M48 74 L33 21 Q43 11 48 16Z M48 74 L66 22 Q80 21 77 31Z',
        ) +
        wash('#e47b61', 'M46 74 L31 23 L40 59Z M51 74 L76 37 L64 61Z') +
        line(
          'M17 32 Q25 47 44 72 M31 20 L46 71 M48 15 V74 M65 20 L50 71 M79 32 Q71 49 53 72',
          '#a65445',
          1.7,
        ) +
        line('M17 41 Q16 38 20 37 M38 19 Q40 16 43 17 M72 26 L74 28', snow, 3.5) +
        oval(snow, 32, 44, 1.8) +
        oval(snow, 62, 48, 1.6),
    ),
    // Blue sea glass
    tilt(
      -12,
      shape(
        '#47b7b8',
        'M11 54 L35 18 Q40 11 51 16 L80 35 Q86 39 82 48 L62 79 Q59 83 50 82 L16 72 Q5 69 11 54Z',
      ) +
        wash('#84dccc', 'M38 18 Q45 12 58 23 L73 35 L64 49 L32 60 L14 53Z') +
        wash('#2b8299', 'M13 65 L48 70 L76 44 L82 39 L81 46 L61 78 Q57 83 47 80 L16 70Z') +
        wash('#bdecda', 'M37 20 L32 45 L17 51Z M72 36 L46 19 L59 42Z') +
        line('M28 38 L39 22 Q42 18 48 22', snow, 3.6) +
        glint(51, 43, 0.93) +
        oval(snow, 37, 53, 2.4) +
        oval(snow, 68, 47, 2),
    ),
    // Knotted rope
    (() => {
      const rope = (d) =>
        line(d, pen, 15) +
        line(d, '#d58644', 10.5) +
        line(d, '#ffdf91', 5.8) +
        `<path d="${d}" fill="none" stroke="#99572d" stroke-width="8" stroke-dasharray="1.5 7" stroke-linecap="butt"/>`
      return tilt(
        27,
        rope('M26 79 Q26 65 43 47 C63 29 29 24 36 13') +
          rope('M67 77 Q67 62 46 45 Q17 13 28 30 Q53 -3 67 20 C74 29 57 48 45 53') +
          rope('M28 49 C12 69 64 67 71 46 Q74 32 53 33') +
          rope('M25 78 C30 57 66 48 62 37 Q55 28 33 42 L28 49') +
          line('M19 70 L35 79 M60 78 L73 70', pen, 3),
      )
    })(),
    // Pear
    tilt(
      8,
      shape(
        '#afc44a',
        'M48 24 Q61 23 64 43 C66 56 80 58 77 73 Q70 90 48 83 Q23 92 17 71 Q12 52 30 46 Q32 26 48 24Z',
      ) +
        wash('#e5d852', 'M44 26 Q60 29 57 47 Q69 56 61 70 Q55 83 31 82 Q2 68 31 48 Q34 30 44 26') +
        wash('#ed9748', 'M23 61 Q39 51 45 66 Q42 84 25 77 Q17 69 23 61') +
        line('M45 31 Q50 32 53 30 M49 30 Q48 18 40 10', pen, 4.5) +
        shape('#569c69', 'M48 22 Q60 1 81 16 Q64 31 48 22Z', pen, 2) +
        line('M49 22 L68 16', mint, 2.3) +
        line('M39 37 L37 42 M31 54 L27 56', snow, 4.3) +
        repeat(6, (i) => oval('#a06436', 49 + i * 3.8, [63, 73, 66, 58, 69, 65][i], 1.25)),
    ),
    // Honeycomb
    tilt(
      -8,
      shape('#fbac25', 'M50 54 L74 50 L75 69 Q74 76 70 74 V79 Q65 88 60 79 L59 68 Q53 71 50 66Z') +
        line('M64 74 L64 79', snow, 2.5) +
        repeat(7, (i) => {
          const x = [48, 71, 71, 48, 25, 25, 48][i],
            y = [16, 29, 55, 68, 55, 29, 42][i]
          return group(
            `translate(${x} ${y + 4})`,
            shape(gold, 'M0 -15 L13 -7.5 V7.5 L0 15 L-13 7.5 V-7.5Z', pen, 1.8) +
              wash('#cf6c21', 'M0 -10 L8 -5 V5 L0 10 L-8 5 V-5Z') +
              wash(i === 3 ? '#fff19a' : '#ed901b', 'M-8 0 L0 -5 L8 0 V5 L0 10 L-8 5Z') +
              line('M-8 8 L0 12 L6 9', '#ffef99', 2.1),
          )
        }),
    ),
    // Copper key
    tilt(
      41,
      shape('#df8451', 'M42 36 H54 V63 H67 V70 H62 V75 H67 V83 H53 V87 H42Z') +
        wash('#ffb36c', 'M44 37 H49 V85 H44Z') +
        line('M41 52 H55 M41 57 H55 M47 60 V72', brown, 2.2) +
        shape('#eba065', 'M48 48 Q24 48 29 30 Q22 12 40 12 Q48 4 56 12 Q74 12 67 30 Q72 48 48 48Z') +
        oval('#b05835', 48, 27, 16, 15) +
        shape('#fff2c5', 'M48 38 C45 38 36 28 36 24 Q38 15 48 22 Q59 15 60 24 C60 28 51 38 48 38Z', pen, 2) +
        line('M32 22 Q31 17 39 16 M45 12 Q48 10 51 12', snow, 3),
    ),
    // Cattail
    shape('#91ae56', 'M41 82 Q14 56 18 23 Q36 39 41 82Z') +
      line('M40 81 L24 42', pine, 2.3) +
      line('M42 83 Q44 44 61 10', pen, 5.6) +
      line('M42 83 Q44 44 61 10', '#dfb753', 2.5) +
      tilt(
        17,
        shape('#9a5232', 'M43 23 Q43 12 52 12 Q61 12 61 22 L60 46 Q60 54 51 55 Q42 54 42 46Z') +
          wash('#bb7044', 'M45 21 Q46 13 53 14 L53 48 Q48 53 44 48Z') +
          line('M48 20 L47 33 M47 38 L47 41', '#ffcf84', 3) +
          line('M55 46 L56 42 M55 32 L56 30 M55 39 L56 36', '#7a382c', 1.9),
      ) +
      shape(mint, 'M41 84 Q48 55 77 44 Q68 67 41 84Z') +
      line('M43 81 Q61 62 67 55', pine, 2),
    // Paper boat
    tilt(
      -9,
      shape('#ffe5ac', 'M10 48 L41 34 L52 35 L85 47 L47 68Z') +
        shape('#f1b86b', 'M22 61 L59 17 L71 65Z') +
        wash('#fff6cf', 'M26 58 L57 21 L46 61Z') +
        line('M40 45 L48 38 M34 56 L50 42 M52 52 L58 49', '#be7348', 2) +
        shape('#f9c574', 'M10 47 L47 59 L86 46 L68 73 Q46 78 26 73Z') +
        wash('#ffefd0', 'M14 50 L46 60 L34 73 L27 72Z') +
        wash('#fff7da', 'M35 73 L47 61 L82 49 L68 70Z') +
        line('M34 74 L47 59', pen, 2) +
        line('M29 83 Q40 81 45 83 M50 81 Q61 83 71 80', '#57939c', 3),
    ),
    // Frog whistle
    tilt(
      6,
      shape('#56ac79', 'M52 48 L79 37 Q87 41 86 51 L63 66Z') +
        line('M78 39 L83 53', pine, 3) +
        shape(
          '#78b67b',
          'M17 43 C9 37 15 20 25 20 Q36 18 39 29 Q46 28 50 30 Q55 19 65 23 C78 25 76 40 70 44 Q86 59 68 71 Q34 87 13 63 Q7 56 17 43Z',
        ) +
        wash('#cbe08c', 'M17 54 Q38 67 61 53 Q67 72 41 74 Q12 71 17 54') +
        oval(snow, 26, 34, 9, 10, pen, 2) +
        oval(snow, 61, 35, 9, 10, pen, 2) +
        oval(pen, 28, 35, 4.4, 5.6) +
        oval(pen, 59, 35, 4.4, 5.6) +
        oval(snow, 29, 33, 1.7) +
        oval(snow, 60, 33, 1.7) +
        oval('#ec9a62', 20, 50, 5, 3) +
        oval('#ec9a62', 64, 50, 5, 3) +
        line('M25 51 Q36 63 57 51 M39 46 L39 47 M45 46 L45 47', pen, 2.5) +
        oval('#509968', 67, 67, 11, 8, pen, 2) +
        line('M61 71 L64 68 M67 73 L70 70', pen, 1.9) +
        oval('#509968', 22, 68, 11, 8, pen, 2) +
        line('M20 74 L21 70 M26 73 L27 69', pen, 1.9) +
        oval(pen, 45, 35, 4, 2.8),
    ),
    // Striped stone
    tilt(
      -17,
      shape('#b76343', 'M9 54 Q10 26 39 22 C59 17 70 23 82 44 Q94 71 62 75 Q2 83 9 54Z') +
        wash('#e08755', 'M10 58 Q13 25 40 23 Q64 18 75 37 Q56 58 10 58') +
        wash('#724739', 'M17 69 Q67 69 83 49 Q90 71 62 74 Q31 78 17 69') +
        wash('#de9563', 'M13 44 Q32 43 47 33 Q63 23 74 34 L76 37 Q64 28 45 40 Q27 49 12 50Z') +
        line('M11 55 Q31 55 46 45 Q70 31 80 43', '#fff1be', 4) +
        line('M13 63 Q37 62 55 52 Q70 43 82 49', '#f7b580', 2.2) +
        line('M25 33 Q31 27 42 27', snow, 4) +
        oval('#7d422e', 61, 57, 2) +
        oval('#995233', 50, 60, 1.5),
    ),
    // Sun tile
    tilt(
      10,
      shape('#a5442c', 'M13 17 L16 12 L84 15 L82 79 L77 84 L13 81Z') +
        shape('#dc7044', 'M14 17 L78 19 L77 83 L13 81Z') +
        shape('#7da9a3', 'M18 21 L74 23 L73 78 L17 76Z', pen, 2) +
        repeat(12, (i) => tilt(i * 30, shape(gold, 'M44 34 L46 23 L50 34Z', brown, 1.6))) +
        oval('#ffba44', 47, 49, 16, 16, brown, 2.4) +
        wash('#ffdc75', 'M33 46 Q36 32 48 35 Q60 36 60 49 Q55 61 40 58 Q31 56 33 46') +
        line('M39 46 Q41 44 43 46 M50 45 Q53 43 55 46 M41 52 Q44 56 53 51', pen, 2.2) +
        line('M21 35 L22 25 L33 25 M59 73 H69 L70 63', snow, 2) +
        oval(snow, 23, 70, 2.5) +
        oval(snow, 68, 29, 2.5),
    ),
    // Lizard charm
    tilt(
      21,
      oval(ochre, 50, 12, 6, 6, pen, 2) +
        oval(snow, 50, 12, 2.4) +
        line('M44 36 Q29 47 20 26 M57 37 Q70 42 76 25 M42 56 Q28 51 25 67 M58 55 Q68 49 75 64', pen, 8) +
        line('M44 36 Q29 47 20 26 M57 37 Q70 42 76 25 M42 56 Q28 51 25 67 M58 55 Q68 49 75 64', mint, 4) +
        line(
          'M20 26 L14 24 M20 26 L18 20 M20 26 L24 22 M76 25 L72 21 M76 25 L77 19 M76 25 L82 23 M25 67 L20 68 M25 67 L24 73 M25 67 L30 71 M75 64 L71 69 M75 64 L77 70 M75 64 L81 66',
          pen,
          3.2,
        ) +
        shape(
          '#5baf80',
          'M45 30 Q30 23 50 14 Q68 24 55 31 Q68 46 54 61 C43 78 63 83 67 73 Q68 85 57 86 Q34 85 42 62 Q30 53 45 30Z',
        ) +
        wash('#abd272', 'M47 34 Q42 46 45 57 Q53 53 53 42Z M45 25 L49 19 L52 25Z') +
        oval(pen, 43, 24, 2.8) +
        oval(pen, 57, 24, 2.8) +
        repeat(4, (i) => oval(gold, 50 - i, 34 + i * 8, 2.1)) +
        line('M43 67 Q40 76 48 81', gold, 2.2),
    ),
    // Snow crystal
    tilt(
      8,
      repeat(6, (i) => tilt(i * 60, line('M48 48 V11 M35 18 L48 30 L61 18 M40 36 L48 40 L56 36', pen, 8.2))) +
        repeat(6, (i) =>
          tilt(
            i * 60,
            line('M48 48 V11 M35 18 L48 30 L61 18 M40 36 L48 40 L56 36', '#87dce6', 4.6) +
              line('M48 43 V11 M35 18 L48 30 L61 18', '#eefbff', 1.9),
          ),
        ) +
        shape('#5493c3', 'M48 38 L57 43 V53 L48 58 L39 53 V43Z', pen, 1.8) +
        glint(48, 48, 0.84, 'white'),
    ),
    // Red mitten
    tilt(
      20,
      shape(
        '#cd3c35',
        'M30 68 L18 49 Q12 38 19 34 Q26 30 33 42 L34 28 Q35 9 53 9 Q76 8 76 33 Q76 54 65 71Z',
      ) +
        wash('#ed5e45', 'M30 66 L19 48 Q15 40 20 36 Q27 34 30 43 L34 50 L36 29 Q39 5 61 12 Q76 32 58 67Z') +
        line('M33 40 L35 46 M42 18 Q48 12 53 14 M22 38 L26 40', '#ffb371', 3) +
        repeat(3, (i) => group(`translate(${43 + i * 12} 33)`, wash(snow, 'M0 -4 L4 1 L0 6 L-4 1Z'))) +
        line('M38 45 L44 51 L50 45 L56 51 L62 45 L68 51', snow, 3.3) +
        shape('#c63832', 'M28 63 Q48 61 70 66 L68 82 Q39 83 26 79Z') +
        repeat(7, (i) => line(`M${32 + 5.2 * i} ${67 + (i % 2)} l-1 ${6 + (i % 3)}`, snow, 2.3)),
    ),
    // Compass
    tilt(
      -14,
      oval(ochre, 48, 15, 9, 9, pen) +
        oval(snow, 48, 15, 5, 5, pen, 1.8) +
        oval(ochre, 48, 53, 35, 35, pen) +
        oval(gold, 48, 50, 35, 34, pen) +
        oval('#fff1bd', 48, 50, 28.9, 28.2, pen, 2) +
        repeat(16, (i) =>
          group(`rotate(${i * 22.5} 48 50)`, line(`M48 25 L48 ${i % 2 ? 27 : 30}`, i % 2 ? brown : pen, 2)),
        ) +
        group(
          'rotate(41 48 50)',
          shape('#468688', 'M48 24 L57 49 L48 76 L39 50Z') +
            shape('#ee5941', 'M48 24 L57 50 L39 50Z', pen, 2) +
            wash('#ff9f67', 'M48 30 V49 H41Z') +
            wash('#85cbb2', 'M48 70 V51 H55Z') +
            oval(gold, 48, 50, 4.2, 4.2, pen, 2),
        ) +
        line('M26 27 L33 22 M39 20 L41 19', snow, 2.8),
    ),
    // Lavender bunch
    tilt(
      13,
      repeat(3, (i) =>
        group(
          `rotate(${(i - 1) * 27} 48 73) translate(12 ${i === 1 ? 1 : 10}) scale(.75)`,
          sprig(i === 1 ? '#8f72c4' : '#b48bcc', '#7759a6', '#f0baf6', 5),
        ),
      ) +
        line('M42 60 L49 83 M47 60 L42 82 M52 60 L41 84', pen, 5.3) +
        line('M42 60 L49 83 M47 60 L42 82 M52 60 L41 84', mint, 2.2) +
        shape(gold, 'M47 62 C27 42 20 67 46 65 C72 45 74 72 47 62Z', pen, 2) +
        line('M47 63 L35 76 M46 65 L57 75', brown, 4) +
        oval(gold, 47, 63, 4.5, 4.5, pen, 2),
    ),
    // Crescent pin
    tilt(
      -16,
      line('M20 74 L75 35', pen, 5) +
        line('M20 74 L75 35', '#dcc19a', 2.3) +
        shape(
          '#aac7cb',
          'M59 10 C17 4 2 59 35 79 Q65 96 86 59 Q65 80 47 58 Q42 53 44 47 L52 45 L44 38 Q42 24 59 10Z',
        ) +
        wash('#f2f5e5', 'M53 11 Q10 20 29 63 Q45 87 74 72 Q54 76 45 58 L41 48 L47 44 L42 40 Q40 22 53 11') +
        line('M30 37 Q35 41 38 37 M35 52 Q38 56 44 53', pen, 2.3) +
        oval('#efab88', 30, 46, 5, 3) +
        shape(gold, 'M69 12 L73 24 L85 28 L74 33 L69 44 L65 33 L53 28 L65 24Z', pen, 2.3) +
        glint(69, 27, 0.78) +
        glint(31, 67, 0.71),
    ),
    // Tiny teapot
    tilt(
      8,
      oval('#477cac', 73, 49, 15, 18, pen) +
        oval('#fff2ca', 73, 49, 9, 12, pen, 1.9) +
        shape('#427aa4', 'M38 33 Q25 33 26 47 Q17 46 16 35 L6 38 Q12 62 34 69 Q56 85 71 65 Q84 46 64 33Z') +
        wash('#5b9fc4', 'M36 35 Q28 39 27 51 Q16 48 15 38 L8 39 Q13 55 32 61 Q51 73 64 57 Q68 45 56 34Z') +
        shape('#41648a', 'M34 69 Q47 75 66 70 L64 78 Q48 81 37 78Z', pen, 2.2) +
        line('M28 43 Q46 48 70 43 M33 61 Q47 68 69 61', snow, 2.7) +
        repeat(3, (i) =>
          group(
            `translate(${37 + i * 13} ${54 + (i % 2)})`,
            wash('#e3e5c8', 'M0 -4 Q2 -5 2 -2 Q6 -3 4 0 Q6 3 2 2 Q0 6 -2 2 Q-6 3 -4 0 Q-6 -3 -2 -2Z') +
              oval(gold, 0, 0, 1.8),
          ),
        ) +
        oval('#285684', 11, 36, 6, 2.8, pen, 1.8) +
        oval(gold, 50, 20, 6, 6, pen) +
        shape('#77b8ce', 'M29 33 Q49 13 71 33 Q69 40 29 36Z') +
        line('M39 30 H47', snow, 3),
    ),
    // Paper lantern
    tilt(
      10,
      line('M36 22 C33 1 62 1 60 22', pen, 3.4) +
        shape('#be4331', 'M47 69 L52 71 L57 88 L49 86 L46 89 L39 86Z') +
        line('M48 76 L46 84 M50 75 L52 83', '#ff8150', 2) +
        oval(gold, 48, 72, 5, 4, pen, 2) +
        shape(ochre, 'M34 60 H62 V67 Q49 71 34 67Z') +
        shape(gold, 'M33 18 Q48 14 63 18 V26 H33Z') +
        shape('#be352e', 'M33 23 Q48 20 63 23 C83 30 84 54 63 63 Q48 66 33 63 C12 55 12 31 33 23Z') +
        wash('#f75a3c', 'M33 24 Q46 22 61 24 C78 39 69 60 48 61 C17 62 11 35 33 24Z') +
        wash('#ffa649', 'M41 24 Q22 40 39 60 Q54 58 60 46 Q65 35 53 23Z') +
        repeat(6, (i) => {
          const edge = [25, 21, 20, 20, 21, 25][i]
          return group(
            `translate(0 ${28 + 5.7 * i})`,
            line(`M${edge} 0 Q48 5 ${96 - edge} 0`, '#a63328', 1.55) +
              line(`M${edge + 7} -2 L47 0`, gold, 1.7),
          )
        }) +
        shape(gold, 'M48 30 L60 43 L48 56 L36 43Z', '#ae3328', 2) +
        glint(48, 43, 1.05),
    ),
    // Bamboo dragonfly
    tilt(
      -27,
      line(
        'M21 16 Q29 11 50 11 Q64 11 72 15 M76 17 L79 19 M17 40 Q26 45 36 45 M58 45 Q72 44 81 38',
        '#be7234',
        2.1,
      ) +
        shape('#a2b856', 'M44 26 L52 26 L51 83 Q48 87 45 83Z') +
        line('M47 35 V79', '#e0de81', 2) +
        shape(mint, 'M43 55 H53 L52 59 H44Z', pine, 1.7) +
        shape(ochre, 'M47 28 Q11 7 8 25 Q7 35 46 33 Q83 47 88 30 Q91 17 50 28Z') +
        wash(gold, 'M45 29 Q12 11 10 25 Q22 24 45 31 M53 30 Q86 21 86 29 Q84 37 53 33') +
        shape(
          '#df5135',
          'M10 20 Q4 27 17 31 L20 18 Q13 17 10 20 M86 26 Q92 34 79 38 L76 25 Q83 24 86 26',
          pen,
          2,
        ) +
        line('M23 23 L32 26 M69 30 L63 31', snow, 2.8) +
        oval('#267f72', 48, 30, 7.5, 6.5, pen) +
        oval(snow, 46, 28, 2.2, 1.9) +
        glint(19, 54, 1, gold) +
        glint(74, 51, 0.77, gold),
    ),
    // Plum fan
    tilt(
      -10,
      shape('#df8452', 'M5 42 Q12 16 48 14 Q80 15 91 42 L48 78Z') +
        wash('#ffe4ad', 'M8 42 Q20 17 48 18 Q78 18 88 42 L63 56 Q52 44 33 56Z') +
        repeat(7, (i) =>
          group(
            `rotate(${i * 16 - 48} 48 77)`,
            wash('#f9c18a', 'M48 77 L48 18 L40 19Z') +
              line('M48 19 V51', '#d28456', 1.1) +
              line('M48 51 V77', brown, 2.4),
          ),
        ) +
        line('M16 43 Q32 31 42 39 Q55 43 64 30 M32 36 L36 29 M54 37 L66 38 L73 35', pen, 2.3) +
        repeat(4, (i) =>
          group(
            ['translate(26 40)', 'translate(37 28)', 'translate(47 39)', 'translate(63 30)'][i],
            repeat(5, (n) => group(`rotate(${72 * n})`, oval('#cf3f39', 0, -3.2, 2.6, 3.4))) +
              oval(gold, 0, 0, 2.3) +
              oval(snow, -0.7, -0.8, 1),
          ),
        ) +
        oval('#cf3f39', 74, 34, 3.5, 2.6) +
        line('M7 42 L55 82 M89 42 L41 82', pen, 6.7) +
        line('M7 42 L55 82 M89 42 L41 82', ochre, 3.3) +
        oval(gold, 48, 76, 4.5, 4.5, pen, 2),
    ),
    // Glass float
    tilt(
      14,
      line('M48 27 C18 2 75 1 48 27', pen, 8) +
        line('M48 27 C18 2 75 1 48 27', '#efba71', 3.7) +
        oval('#257989', 48, 54, 32, 32, pen, 3) +
        oval('#44bbba', 45, 50, 28, 27) +
        oval('#7fdbcb', 39, 45, 19, 18) +
        line('M55 78 Q73 73 75 51', '#88eaca', 3.9) +
        oval('#38aab1', 52, 50, 7, 7, '#ceeecb', 1.9) +
        oval(snow, 50, 47, 2.5) +
        oval('#b6f7d4', 38, 61, 3.2) +
        [pen, '#efba71']
          .map((color, i) =>
            line(
              'M45 25 Q37 41 18 47 Q26 69 48 84 Q69 71 78 47 Q59 43 51 25 M31 31 Q32 55 70 75 M65 31 Q64 55 26 75',
              color,
              i ? 2.7 : 5.7,
            ),
          )
          .join('') +
        shape(gold, 'M38 21 Q47 18 58 21 L57 27 Q48 30 39 27Z') +
        line('M44 22 L45 26 M50 22 L51 26', brown, 1.6) +
        glint(31, 40, 1.22) +
        glint(43, 33, 0.61),
    ),
    // Wooden gull
    tilt(
      -7,
      shape('#de945b', 'M17 57 L9 70 L19 70 L14 76 Q35 77 48 61Z') +
        shape('#e7b068', 'M29 59 Q22 43 25 14 Q51 21 55 48 L38 64Z') +
        wash(brown, 'M26 16 Q44 22 48 33 L40 29 L40 34 L26 27Z') +
        shape(gold, 'M71 34 Q87 37 90 46 L66 46Z') +
        shape('#f8dc99', 'M13 64 Q30 61 46 43 Q54 35 59 31 C68 24 80 31 77 44 Q70 78 13 64Z') +
        wash(snow, 'M29 60 Q52 41 60 33 Q67 27 75 35 Q79 47 59 52 Q44 60 29 60') +
        oval(brown, 69, 37, 4.6, 4.1) +
        oval(pen, 69, 37, 2.4) +
        oval(snow, 70, 36, 1) +
        shape('#e5b264', 'M55 50 Q62 56 50 61 Q15 64 5 34 Q27 36 55 50Z') +
        wash('#ffdf95', 'M12 37 Q43 45 55 52 Q59 55 50 55 Q32 53 12 37') +
        wash(brown, 'M7 36 L26 41 L21 43 L32 49 L23 48 L32 56 Q17 54 7 36') +
        line('M31 47 Q40 52 47 52 M43 56 L49 57 M46 65 Q61 62 63 58', '#a75e37', 1.8) +
        line('M30 83 Q53 78 67 75 M59 81 L73 77', '#40959b', 2.2),
    ),
    // Crab buckle
    tilt(
      8,
      shape(brown, 'M28 56 H68 L64 82 H32Z') +
        shape(ochre, 'M37 59 H59 L57 76 H39Z') +
        line('M48 70 V84', pen, 6) +
        line('M48 70 V84', gold, 2.5) +
        ['', 'translate(96 0) scale(-1 1)']
          .map((t) =>
            group(
              t || 'translate(0 0)',
              line(
                'M31 54 L16 51 L8 57 M31 59 L18 62 L13 69 M33 63 L26 69 L25 76 M31 49 L18 42 L16 35',
                pen,
                6.8,
              ) +
                line(
                  'M31 54 L16 51 L8 57 M31 59 L18 62 L13 69 M33 63 L26 69 L25 76 M31 49 L18 42 L16 35',
                  '#f59954',
                  3.2,
                ) +
                shape('#cf5233', 'M20 42 C1 39 5 17 19 13 L20 28 L29 18 Q38 34 20 42Z') +
                wash('#ff9745', 'M11 32 Q8 23 17 17 L18 30 L28 22 Q26 37 11 32') +
                line('M13 26 L15 22', snow, 2.6) +
                oval('#ffc467', 39, 33, 6.6, 7, pen) +
                oval(pen, 40, 33, 3) +
                oval(snow, 41, 32, 1.3),
            ),
          )
          .join('') +
        shape('#cb4d31', 'M22 48 Q22 37 48 37 Q74 37 74 48 Q71 68 48 68 Q25 68 22 48Z') +
        oval('#f78942', 47, 48, 22, 9.8) +
        line('M31 45 Q36 42 42 42 M38 61 Q48 65 58 61', gold, 2.7) +
        line('M44 51 Q48 55 52 51', pen, 2.1) +
        glint(60, 45, 0.85),
    ),
    // Tea bowl
    tilt(
      -7,
      oval('#5e9785', 48, 72, 16, 6, pen) +
        shape('#98d9c2', 'M10 34 C13 81 83 87 86 34Z') +
        wash('#5eaf99', 'M20 56 Q60 79 78 39 L84 36 Q80 69 48 71 Q30 70 20 56') +
        line('M22 49 Q25 56 31 59', snow, 3.4) +
        oval('#ddf7df', 48, 33, 38, 14, pen) +
        oval(pine, 48, 33, 32, 10, pen, 1.7) +
        oval('#b5d672', 48, 35, 30, 7.4) +
        line('M26 34 Q35 30 42 31', snow, 2.4) +
        shape('#ffa8ae', 'M48 37 Q52 27 65 31 L61 34 L64 36 Q57 40 48 37Z', brown, 1.5) +
        line('M42 52 Q58 66 72 48 M57 57 L62 50 M54 57 L62 60', pine, 1.7) +
        oval('#ff9e9b', 43, 53, 5, 3.5, brown, 1.5) +
        glint(72, 19, 0.8),
    ),
    // Blossom hairpin
    tilt(
      35,
      shape(gold, 'M42 27 L53 26 Q53 82 48 94 Q43 89 42 27Z') +
        line('M48 45 V78', snow, 2) +
        line('M49 25 Q78 9 80 42', brown, 2) +
        oval('#f88188', 80, 46, 6, 8, pen) +
        oval(snow, 78, 44, 2) +
        shape(mint, 'M53 30 Q62 4 76 8 Q75 26 53 30Z') +
        line('M59 25 L70 14', pine, 1.8) +
        group(
          'translate(47 28)',
          repeat(5, (i) =>
            group(
              `rotate(${72 * i})`,
              shape('#ffacb2', 'M0 1 Q-18 -17 -5 -25 L0 -20 L5 -25 Q18 -17 0 1Z', pen, 2) +
                line('M1 -6 L4 -14', '#ff787e', 3) +
                oval('#ffebd5', -5, -16, 2.5, 4),
            ),
          ) + oval(gold, 0, 0, 6.5, 6.5, pen) + oval(snow, -2, -2, 2.4),
        ),
    ),
    // Bird chime
    tilt(
      9,
      line('M48 4 V24 M48 50 L48 66', pen, 2.6) +
        shape(mint, 'M39 62 Q46 57 56 60 Q56 75 66 84 L48 90 Q40 80 39 62Z') +
        line('M44 68 Q48 77 54 83', snow, 2.4) +
        oval(ochre, 48, 54, 6, 6, pen) +
        shape('#5672aa', 'M74 37 L90 22 L84 39 L90 48 L67 44Z') +
        shape('#6e9bc8', 'M13 41 Q13 16 38 18 Q55 19 56 26 Q63 31 79 34 Q68 52 43 54 Q20 55 13 41Z') +
        wash(snow, 'M15 41 Q26 33 40 40 Q58 47 73 39 Q62 53 38 53 Q21 53 15 41') +
        shape('#496187', 'M42 36 Q58 19 77 18 Q72 35 58 39 Q50 41 42 36Z', pen, 2) +
        line('M57 33 L68 26', '#92b9e4', 2.5) +
        shape(gold, 'M14 32 L4 39 L16 40Z', pen, 2) +
        oval(pen, 26, 32, 4.2) +
        oval(snow, 25, 31, 1.5) +
        oval('#ffb497', 33, 39, 4, 2.5) +
        glint(16, 16, 0.7),
    ),
    // Mooncap lamp
    line('M18 59 C1 3 95 3 78 59', pen, 4.5) +
      line('M18 59 C1 3 95 3 78 59', gold, 1.6) +
      oval(ochre, 48, 11, 6, 7, pen) +
      oval(snow, 47, 10, 2.5) +
      oval('#beecf2', 48, 51, 26, 27) +
      shape('#fff6cd', 'M43 40 Q43 58 35 69 L60 69 Q52 56 54 40Z') +
      oval('#53c6dd', 48, 43, 28, 10, pen) +
      line('M32 44 L38 49 M40 45 L44 50 M63 43 L57 49 M50 45 L50 50', snow, 2) +
      shape('#487fc8', 'M19 42 Q22 21 48 21 Q70 21 77 42 Q73 49 57 44 Q48 40 36 45 Q22 48 19 42Z') +
      oval('#8af3f7', 33, 34, 5, 3.3) +
      oval(snow, 48, 27, 4.4, 3) +
      oval('#8af3f7', 62, 34, 3.7) +
      shape(ochre, 'M14 58 Q48 72 82 58 Q69 85 48 83 Q25 83 14 58Z') +
      line('M22 65 Q45 75 73 65 M33 76 Q51 80 63 74', gold, 2.5) +
      line('M32 65 L41 81 M48 66 V82 M64 65 L55 81', pen, 2) +
      glint(81, 28, 0.9) + glint(13, 42, 0.6),
    // Snail brooch
    tilt(
      -12,
      line('M66 53 L63 31 M75 51 L83 29', pen, 4) +
        oval(gold, 63, 29, 4.8, 4.8, pen) +
        oval(gold, 84, 27, 4.8, 4.8, pen) +
        shape(gold, 'M7 67 Q35 65 56 57 Q62 37 79 44 Q93 52 82 63 Q73 81 19 74Z') +
        wash(ochre, 'M16 69 Q50 76 80 63 Q69 80 20 73Z') +
        oval(pen, 78, 52, 2.3) +
        line('M82 58 Q78 62 74 58', pen, 2) +
        oval(ochre, 36, 43, 25, 25, pen) +
        oval(gold, 35, 40, 21, 20) +
        line('M41 66 C72 41 43 10 22 32 C10 47 34 64 44 49 C52 38 39 30 33 39 Q30 46 37 45', brown, 3.5) +
        line('M19 37 Q21 29 29 26 M48 42 Q48 48 43 51', snow, 3.5) +
        oval('#62b99f', 36, 42, 5.5, 5.5, pen, 1.7) +
        glint(39, 22, 0.9),
    ),
    // Spore print
    tilt(
      -11,
      shape('#312f4b', 'M13 12 L78 8 L84 82 L14 86Z') +
        line('M18 16 L74 13 L79 78 L19 81Z', '#aaa2c2', 1.7) +
        repeat(28, (i) => tilt(360 * i / 28,
          line(i % 3 ? 'M48 38 L48 24' : 'M48 34 L48 21', i % 2 ? '#dae9f8' : '#acbbde', 2) +
          oval(snow, 48, i % 3 ? 21 : 27, 1.1),
        )) +
        oval('#ddeaff', 48, 50, 4, 3.4) +
        oval(snow, 43, 46, 1.7) +
        oval(snow, 48, 44, 1.6) +
        oval(snow, 53, 46, 1.7) +
        glint(26, 24, 0.7) + glint(72, 68, 0.8),
    ),
    // Model balloon
    tilt(
      8,
      line('M32 55 L39 77 M64 55 L57 77', pen, 2.4) +
        shape('#ec6b40', 'M39 63 C25 55 7 38 19 20 C28 1 67 0 77 20 C89 38 71 55 57 63Z') +
        shape('#ffecc1', 'M44 62 C22 47 20 11 45 7 Q32 18 47 62Z M52 62 C74 47 76 11 51 7 Q64 18 49 62Z', brown, 1.5) +
        line('M18 38 Q30 52 38 43 Q48 54 58 43 Q69 52 78 38', pen, 2.1) +
        oval(gold, 38, 44, 3, 3, pen, 1.6) +
        oval(gold, 58, 44, 3, 3, pen, 1.6) +
        shape(ochre, 'M35 58 H61 L58 64 H38Z', pen, 2) +
        oval('#438367', 48, 74, 5.5, 5.5, pen, 1.8) +
        line('M45 70 L42 67 M51 70 L54 67', pen, 1.5) +
        shape(gold, 'M35 75 H61 L58 87 Q49 91 38 87Z') +
        line('M40 80 H56 M43 85 H53', ochre, 2.1) +
        glint(28, 20, 0.9),
    ),
    // Sunflower rosette
    tilt(
      10,
      shape('#da7049', 'M34 46 L15 85 L29 81 L35 91 L50 54 L60 91 L68 80 L81 82 L61 42Z') +
        line('M36 60 L28 77 M60 61 L67 76', gold, 2.9) +
        group(
          'translate(48 37)',
          repeat(12, (i) =>
            group(
              `rotate(${30 * i})`,
              shape(i % 2 ? gold : '#ffad39', 'M0 -9 Q-15 -20 0 -32 Q15 -20 0 -9Z', pen, 1.8) +
                line('M0 -19 L1 -25', snow, 1.8),
            ),
          ) +
            oval(brown, 0, 0, 16, 16, pen) +
            oval(ochre, 0, 0, 11, 11) +
            repeat(7, (i) => group(`rotate(${360 * i / 7})`, oval(pen, 0, -8, 1.8))) +
            oval(gold, -1, -1, 3.5),
        ),
    ),
    // Silk windsock
    tilt(
      -8,
      line('M12 87 L12 16 M12 22 L31 9 M12 22 L31 55', pen, 3) +
        oval(gold, 12, 16, 5, 5, pen) +
        shape('#f17a3c', 'M31 9 C64 5 63 44 91 43 L88 63 C63 66 57 49 31 55Z') +
        wash(snow, 'M47 12 Q55 13 61 23 Q60 38 50 54 L39 53 Q49 39 47 12 M71 34 Q75 39 81 41 Q81 53 74 61 L64 58 Q72 47 71 34') +
        line('M37 44 C57 41 66 58 86 56', '#c35539', 2.5) +
        oval(gold, 31, 32, 11, 23, pen) +
        oval(brown, 31, 32, 7, 18, pen, 1.8) +
        line('M36 21 Q40 33 35 43', ochre, 2) +
        line('M71 15 Q81 13 85 22 M76 23 L87 29 M37 70 Q47 67 51 71', pine, 2.3),
    ),
    // Star chart
    tilt(
      -9,
      shape('#354771', 'M8 17 L34 10 L60 19 L87 12 V76 L61 84 L34 76 L8 82Z') +
        wash('#53699a', 'M35 12 L59 20 L60 82 L35 75Z') +
        line('M34 11 V75 M60 20 L61 83', pen, 2.1) +
        line('M16 34 L27 57 L44 39 L54 50 L70 46 L78 31 M44 39 L48 27', gold, 1.9) +
        oval(snow, 16, 34, 2.7) + oval(snow, 54, 50, 2.6) + oval(snow, 70, 46, 2.6) +
        glint(27, 57, 0.96) + glint(44, 39, 1.1) + glint(78, 31, 0.8) + glint(48, 27, 0.6) +
        oval(snow, 25, 24, 1.5) + oval(snow, 75, 65, 1.6) + oval(snow, 39, 57, 1.2) +
        line('M14 72 L25 70 M14 67 L20 66 M69 73 L80 70', '#98c5d2', 2),
    ),
    // Blue geode
    tilt(
      14,
      shape('#948e8b', 'M8 47 L14 25 L34 10 L60 8 L79 20 L89 43 L85 66 L66 84 L38 87 L17 76Z') +
        wash('#6b6270', 'M10 48 L28 61 L47 74 L74 69 L87 50 L84 65 L65 83 L39 85 L18 75Z') +
        shape('#d2e7e2', 'M15 42 L22 23 L41 13 L60 13 L79 27 L84 47 L71 67 L47 76 L25 65Z', pen, 1.9) +
        shape('#353b71', 'M20 41 L30 23 L50 18 L69 23 L78 45 L66 61 L47 68 L32 62Z', pen, 1.8) +
        group(
          'translate(49 43)',
          repeat(9, (i) =>
            group(
              `rotate(${i * 40}) scale(1 ${i % 2 ? 0.88 : 1})`,
              shape(i % 2 ? '#418bcc' : '#68d6f0', 'M-6 -21 L0 -27 L8 -21 L5 -14 L0 -8 L-5 -13Z', '#383869', 1.4) +
                wash('#c5f4ff', 'M-5 -20 L0 -24 L0 -10 L-4 -14Z'),
            ),
          ),
        ) +
        glint(34, 29, 1.2) + glint(62, 53, 0.8),
    ),
    // Pocket telescope
    tilt(
      -33,
      shape(ochre, 'M8 41 H35 V55 H8Z') +
        shape(gold, 'M25 37 H56 V59 H25Z') +
        line('M28 41 H47 M12 45 H22', snow, 2.5) +
        shape(brown, 'M43 33 H77 V63 H43Z') +
        line('M51 40 L68 40', '#dc8c50', 3) +
        shape(gold, 'M40 32 H47 V64 H40Z M68 30 H78 V66 H68Z M6 38 H13 V58 H6Z') +
        line('M43 38 V46 M72 36 V45', snow, 2.4) +
        oval(ochre, 78, 48, 11, 18, pen) +
        oval('#3e6089', 78, 48, 7.5, 14, pen, 1.8) +
        line('M76 39 Q72 45 75 51', '#a8eaf4', 2.5) +
        glint(81, 45, 0.78) + glint(54, 24, 0.79),
    ),
  ]
  return (index) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${sketches[index] || ''}</svg>`
})()
