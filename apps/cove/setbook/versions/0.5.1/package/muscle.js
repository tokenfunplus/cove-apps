(() => {
  'use strict';
  // Each path describes one side, measured from the centre of the body.
  const silhouette = `M0 5 Q15 5 15 20 L14 28 Q18 26 15 34 L13 35
    Q10 41 10 48 C14 52 24 54 34 57 Q44 61 45 77 L50 102
    Q50 110 54 119 Q58 126 60 145 L64 157 L71 167 Q72 172 68 170
    L65 166 L65 180 Q64 186 60 184 L56 178 Q54 174 55 162
    L43 136 Q40 128 40 120 C34 110 33 105 32 94 Q23 104 22 119
    Q22 135 26 145 Q32 162 32 181 Q32 196 27 211 Q26 216 28 227
    C33 246 25 267 23 283 L23 294 Q24 300 31 308 Q34 314 29 315
    L13 315 Q9 314 10 309 L12 295 L10 273 Q5 250 8 231 L9 221
    Q10 211 6 200 L1 166 L0 166`;

  const tendon = `M10 214 Q17 208 24 214 Q25 225 18 228 Q12 226 10 214Z
    M55 157 L60 161 M16 302 L22 301 M8 38 Q8 43 0 45`;

  const forearm = 'M43 117 Q51 114 55 126 L61 155 Q49 145 43 117Z M42 120 Q42 138 56 157 L50 139Z';
  const front = [
    ['shoulders', 'M11 40 Q10 52 30 57 L7 61 L4 58Z M30 58 Q43 59 44 78 L36 76 Q34 68 25 62Z'],
    ['chest', 'M2 62 Q23 56 34 76 Q30 90 5 87 Q1 86 1 78Z'],
    ['biceps', 'M36 78 Q47 81 48 108 L43 114 Q34 106 34 94Z'],
    ['forearms', forearm],
    [
      'abs',
      'M2 90 Q10 90 12 94 L11 103 L1 102Z M2 104 L11 105 L10 114 L1 114Z M1 116 L10 116 L10 125 L1 126Z M1 128 L10 127 Q10 141 2 149Z',
    ],
    ['abs', 'M13 91 Q24 91 31 84 L27 98 L14 105Z M14 107 L24 100 Q17 119 23 138 L12 146Z'],
    [
      'quads',
      'M23 144 Q38 180 24 209 Q19 202 20 188 Q27 163 17 151Z M16 152 Q25 159 19 191 L14 201 Q7 181 7 165Z M15 203 L19 191 L20 209 L11 211 L8 194Z',
    ],
    ['quads', 'M2 155 L13 148 L5 165 L8 189 Q2 183 2 155Z'],
    ['calves', 'M24 224 Q33 238 22 277 L19 247Z M11 228 Q6 247 14 272 L16 233Z'],
  ];
  const back = [
    ['back', 'M2 39 L9 44 Q10 54 28 58 L16 69 L3 91Z'],
    ['shoulders', 'M30 58 Q43 61 44 78 Q35 72 23 69Z'],
    [
      'back',
      'M5 89 L17 71 L33 77 Q30 95 19 109 L5 123Z M3 95 L7 124 L2 140Z M19 111 L20 131 L10 137 L9 122Z',
    ],
    ['triceps', 'M35 77 Q47 83 48 111 L42 109 L40 99 L39 108 Q31 97 35 77Z'],
    ['forearms', forearm],
    ['glutes', 'M2 142 Q19 126 26 149 Q32 166 18 169 Q4 169 2 163Z'],
    [
      'hamstrings',
      'M8 168 Q21 176 28 165 Q34 191 24 212 L21 190 L16 179 L15 201 L11 209Z M17 184 Q24 197 18 211Z',
    ],
    ['hamstrings', 'M2 165 L8 171 L10 199 Q4 188 2 165Z'],
    ['calves', 'M13 223 Q6 235 10 251 L14 262 Q21 250 15 226Z M20 225 Q32 231 24 262 Q17 254 20 225Z'],
  ];
  const { t, h } = SB;
  // Reuse the anatomy from the progress view for small, noninteractive thumbnails.
  SB.muscleThumb = (muscle) => {
    if (muscle === 'other') return SB.icon('dumbbell');
    const rear = ['hamstrings', 'glutes', 'triceps', 'back', 'calves'].includes(muscle);
    const top = { quads: 103, glutes: 81, hamstrings: 111, calves: 170, abs: 38, forearms: 54 }[muscle] ?? 3;
    const zones = (rear ? back : front)
      .map(([key, path]) => `<path class="${key === muscle ? 'sb-hotspot' : 'sb-zone'}" d="${path}"/>`)
      .join('');
    const half = `<path d="${silhouette}"/>${zones}`;
    return `<svg viewBox="-76 ${top} 152 152" aria-hidden="true"><g transform="scale(-1 1)">${half}</g>${half}</svg>`;
  };
  SB.muscleMap = (totals, selected) => {
    const max = Math.max(1, ...Object.values(totals));
    const figure = (side, title) => {
      const paths = side
        .map(([key, path]) => {
          const count = totals[key] || 0;
          const shade = count ? Math.ceil((count / max) * 4) : 0;
          return `<path class="pr-zone pr-z${shade}${selected === key ? ' pr-active' : ''}"
          data-action="pr-muscle" data-key="${key}" d="${path}"><title>${h(SB.muscleName(key))} · ${count} ${t(count === 1 ? 'set' : 'sets', '组')}</title></path>`;
        })
        .join('');
      const half = `<path class="pr-contour" d="${silhouette}"/><path class="pr-tendon" d="${tendon}"/>${paths}`;
      return `<div><svg viewBox="-75 0 150 320" aria-hidden="true" class="pr-figure"><g transform="scale(-1 1)">${half}</g>${half}</svg><span>${title}</span></div>`;
    };
    return `<div class="pr-figures">${figure(front, t('Front', '正面'))}${figure(back, t('Back', '背面'))}</div>`;
  };
})();
