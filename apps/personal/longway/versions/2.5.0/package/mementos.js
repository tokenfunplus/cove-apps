// Painted pins in chapter order. The two faces of each chapter stay distinct.
const souvenir = (() => {
  const path = (d, c = 'none') => '<path fill="' + c + '" d="' + d + '"/>'
  const dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
  const wheel = (n, mark) =>
    Array.from(
      { length: n },
      (_, i) => '<g transform="rotate(' + (360 * i) / n + ' 32 32)">' + mark + '</g>',
    ).join('')
  const gold = '#ffc450',
    blue = '#64b9bd',
    red = '#e76b43',
    ivory = '#fff3cb',
    wood = '#bc693d',
    leaf = '#88b857',
    ink = '#623929'
  const shell =
    path('M16 45Q2 37 9 28Q12 22 17 25Q26 19 29 28Q36 34 23 46Z', '#eba453') +
    path('M18 44L11 32M20 42L18 28M23 41L26 30')
  const art = [
    wheel(4, path('M31 32L19 16L31 7Z', red) + path('M31 32L32 8L40 19Z', ivory)) + dot(32, 32, 5, gold),
    path('M11 20Q40 12 52 32Q56 43 42 50') +
      path('M16 14l15 2-3 23-16-2Z', leaf) +
      path('M36 23l15 9-11 19-15-9Z', gold) +
      path('M16 21l14 2M14 31l14 2M34 30l13 8M28 38l14 8'),
    path(
      'M9 36Q9 31 15 26Q13 12 23 14Q30 14 31 21L36 21Q41 10 48 15Q55 18 51 27Q65 48 32 50Q10 49 9 36Z',
      leaf,
    ) +
      dot(23, 21, 3, ink) +
      dot(44, 21, 3, ink) +
      path('M16 36Q30 50 49 35'),
    dot(32, 32, 22, wood) +
      dot(32, 32, 17, '#dda266') +
      dot(25, 32, 4, ink) +
      dot(39, 32, 4, ink) +
      path('M19 24Q34 20 44 23M22 41Q33 44 43 40'),
    path('M14 47L20 16Q32 6 45 16L50 47Z', '#acc8c6') +
      path('M13 44H51V51H13Z', gold) +
      path('M28 31Q20 20 31 19Q43 17 36 31ZM29 35H36V40H29Z', ivory),
    path('M9 38Q5 26 22 26Q25 15 44 24Q54 24 55 37Q59 49 28 50Q12 51 9 38Z', blue) +
      path('M16 36q6 10 32 2M25 34q5 4 14 0') +
      path('M30 22Q24 18 33 7Q43 24 30 22Z', ivory),
    path('M32 20Q33 12 48 9Q46 20 32 20Z', leaf) +
      path('M20 22Q14 29 42 32Q56 34 46 44L41 48Q49 39 26 37Q2 33 20 22Z', gold) +
      path('M19 32Q6 15 36 18Q59 22 40 31Q52 19 24 25Z', '#dfa435') +
      path('M21 36Q17 47 46 43Q41 55 21 49Q10 45 21 36Z', red),
    [
      [21, 25],
      [42, 25],
      [31.5, 43],
    ]
      .map(
        ([x, y]) =>
          '<g transform="translate(' +
          x +
          ' ' +
          y +
          ')">' +
          path('M0 -12L10 -6V6L0 12L-10 6V-6Z', gold) +
          path('M-5 2V-3L0 -6L5 -3V3L0 6Z', '#dd8532') +
          '</g>',
      )
      .join(''),
    dot(32, 32, 22, '#bc8438') +
      dot(32, 32, 18, gold) +
      path('M28 17Q15 41 45 43Q29 56 19 36Q15 21 28 17Z', ivory) +
      dot(40, 24, 2, ivory),
    path('M15 48V14H49V48Z', wood) +
      path('M21 42V20H43V42Z', blue) +
      path('M31 20V41M21 31H42') +
      path('M8 42H55V50H8Z', gold) +
      path('M42 44Q32 35 41 32L51 37Z', red),
    wheel(6, path('M32 32V9M23 16L32 24L41 16', 'none')) +
      dot(32, 32, 6, '#bde8ee') +
      wheel(6, dot(32, 11, 2, ivory)),
    shell + '<g transform="translate(64 -4) scale(-1 1)">' + shell + '</g>' + path('M15 50Q32 56 50 47'),
    path('M28 16V10Q33 5 36 10V16') +
      path('M10 45L26 15H38L54 45Z', ivory) +
      path('M23 21H41L45 29H19ZM14 37H50L54 45H10Z', red) +
      path('M8 47H56L51 53H13Z', blue),
    path('M25 55L42 8') +
      path('M27 43Q17 35 34 20Q48 27 33 45Z', red) +
      path('M25 33L39 36L35 42L25 39Z', gold) +
      path('M17 12Q11 32 25 36Z', leaf),
    wheel(8, path('M27 20V8H37V20Z', gold)) +
      dot(32, 32, 17, gold) +
      dot(32, 32, 11, wood) +
      dot(32, 32, 5, ivory),
    path('M13 26Q14 -6 49 25') +
      path('M13 25L19 50Q32 57 45 50L51 25Z', wood) +
      path('M13 24Q31 16 51 24L50 30Q30 37 14 30Z', '#ec9948') +
      path('M22 36L24 46M31 37L32 48', ivory),
    path('M7 32Q32 42 57 31L44 49H20Z', wood) +
      path('M30 37V9L48 28L31 30Z', ivory) +
      path('M12 38L52 38M20 39L27 48M36 39L40 48'),
    dot(32, 32, 22, '#346a80') +
      path('M42 17C14 11 13 53 42 45Q23 33 42 17Z', gold) +
      path('M44 25L48 35M41 32L51 28', ivory),
    path('M43 25Q60 17 53 34Q50 39 43 39', ivory) +
      path('M11 19L29 19L33 24L37 19H47L44 43Q27 55 15 43Z', '#568bba') +
      path('M13 26L46 26M15 41H44M20 30L22 37'),
    path('M32 10V6M28 44V56M35 44V56M21 10H43V50H21Z', wood) +
      path('M22 15Q4 31 22 45H42Q60 31 42 15Z', red) +
      path('M28 15Q18 30 28 45H36Q46 30 36 15Z', gold) +
      path('M13 28H51M13 34H51'),
    path('M17 28L13 51M45 28L51 51') +
      path('M12 13H52V29H12Z', wood) +
      path('M12 32H52L57 41H7Z', gold) +
      path('M12 21H52M22 34L19 40M42 34L45 40'),
    path('M32 9V49Q31 60 22 51') +
      path('M6 33Q14 13 32 13Q51 13 58 33Q54 28 49 34Q43 28 38 34Q31 28 25 34Q19 28 14 34Z', red) +
      path('M14 33Q19 16 32 13L25 34Q19 29 14 33ZM38 34L32 13Q44 17 49 34Q42 28 38 34Z', ivory),
    '<g transform="rotate(-18 32 32)">' +
      path('M7 16H57V27Q49 32 57 37V48H7V37Q15 32 7 27Z', '#b2a1d7') +
      path('M40 18V23M40 28V35M40 41V46M21 41L30 23M26 31L22 24M26 34L33 31') +
      '</g>',
    path(
      'M26 26Q8 29 13 41Q19 50 26 26ZM39 12Q21 21 32 29Q43 33 39 12ZM52 32Q30 32 34 46Q43 55 52 32Z',
      wood,
    ) + path('M15 22Q15 10 28 14Q25 24 15 22Z', leaf),
  ]
  return (w) =>
    '<svg class="wishArt" aria-hidden="true" viewBox="0 0 64 64" stroke="#593926" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.15">' +
    dot(32, 32, 30, '#fff4ca') +
    '<circle cx="32" cy="32" r="27" fill="none" stroke="#d6aa60" stroke-dasharray="2 4" stroke-width="1.4"/>' +
    art[6 * w.id + 2 * w.chapter + w.index] +
    '</svg>'
})()
