// Only the selected pair travels to Chat. Keep the readings with the input
// settings so an old card never needs to query a later version of the box.
import { habitats, simulate } from './climate.js';
import { languages as locales, translator } from './words.js';

const languages = Object.keys(locales);
export const fields = ['habitat', 'wind', 'speed', 'humidity', 'evaporation', 'height', 'temp'];
const limits = [
  [0, 3],
  [-1, 1],
  [1, 12],
  [20, 100],
  [0, 100],
  [100, 700],
  [-12, 32],
];
const readings = ['rain', 'snow', 'cloud', 'fog'];
const sites = ['west', 'east'];
const unit = {
  speed: ' m/s',
  humidity: '%',
  evaporation: '%',
  height: ' m',
  temp: ' °C',
  rain: ' mm',
  snow: ' mm',
  cloud: '%',
  fog: '%',
};

const copy = {
  habitat: ['Habitat', '生境', '環境', '서식지'],
  wind: ['Wind direction', '风向', '風の向き', '바람 방향'],

  west: ['West', '西', '西', '서쪽'],
  east: ['East', '东', '東', '동쪽'],
  toWest: ['Westward', '向西', '西へ', '서쪽으로'],
  toEast: ['Eastward', '向东', '東へ', '동쪽으로'],

  hour: [
    'One simulated hour · Snow is measured as meltwater.',
    '模拟一小时 · 雪量按融化后的水深计算。',
    '1時間のシミュレーション · 雪は融かした水の深さで表示。',
    '한 시간 모의실험 · 눈은 녹인 물의 깊이로 표시해요.',
  ],

  inputs: ['Conditions', '实验条件', '実験条件', '실험 조건'],
  changed: ['Changed', '改动', '変更点', '변경한 항목'],
  same: ['Same conditions', '条件相同', '同じ条件', '같은 조건'],
  sameQuestion: [
    'Try changing just one dial. Which gauge do you expect to move?',
    '试着只调一个旋钮。你觉得哪个观测值会变？',
    'つまみを一つだけ動かすと、どの観測値が変わるでしょう？',
    '다이얼 하나만 돌리면 어떤 관측값이 달라질까요?',
  ],
  multiple: [
    'Which change would you test on its own first?',
    '你最想先单独测试哪项改动？',
    'どの変更から一つずつ試してみますか？',
    '어느 항목부터 따로 바꿔 보고 싶나요?',
  ],
  noChange: [
    'Why did both sites give the same readings as before?',
    '为什么两个观测点的读数都和之前一样？',
    'なぜ両地点とも観測値が前と同じなのでしょう？',
    '두 지점의 관측값이 모두 그대로인 이유는 뭘까요?',
  ],
  rainSwap: [
    'Why did reversing the wind move the rain across the ridge?',
    '风向一变，为什么下雨的地方也跟着变了？',
    '風向きが逆になると、雨の降る場所も変わるのはなぜ？',
    '바람이 반대로 불면 비가 오는 쪽도 바뀌는 이유는 뭘까요?',
  ],
  questions: {
    wind: [
      'Which slope gets the rising air when the wind turns?',
      '转动风向后，空气会沿哪侧山坡上升？',
      '風向きが変わると、空気はどちらの斜面を上るでしょう？',
      '바람을 돌리면 공기가 어느 쪽 비탈을 따라 올라갈까요?',
    ],
    speed: [
      'How does wind speed affect what crosses the ridge?',
      '风速怎样影响越过山脊的水量？',
      '風速は尾根を越える水の量にどう影響するでしょう？',
      '풍속에 따라 산을 넘는 물의 양이 어떻게 달라질까요?',
    ],
    humidity: [
      'How did the starting humidity affect condensation?',
      '初始湿度怎样影响水汽凝结？',
      '初めの湿度で凝結のしかたはどう変わったのでしょう？',
      '처음의 습도가 응결에 어떤 영향을 줬을까요?',
    ],
    evaporation: [
      'How did evaporation change the moisture available to clouds?',
      '蒸发怎样改变能用来成云的水汽量？',
      '蒸発で雲のもとになる水蒸気はどう変わったのでしょう？',
      '증발이 구름을 만드는 수증기의 양에 어떤 영향을 줬을까요?',
    ],
    height: [
      'How much more does air cool on the taller ridge?',
      '山脊更高时，空气会多降温几度？',
      '尾根が高いと、空気はさらに何度冷えるでしょう？',
      '높은 산등성이에서는 공기가 몇 도 더 차가워질까요?',
    ],
    temp: [
      'How did the new temperature affect water in the box?',
      '温度改变后，箱子里的水发生了什么变化？',
      '気温を変えると、箱の中の水はどう変わったでしょう？',
      '온도를 바꾸면 상자 속 물이 어떻게 달라질까요?',
    ],
    habitat: [
      'How does the land change the weather in the same air?',
      '空气条件相同时，不同地貌怎样改变天气？',
      '同じ空気でも、地形によって天気が変わるのはなぜ？',
      '공기 조건이 같아도 지형에 따라 날씨가 어떻게 달라질까요?',
    ],
  },
};

const text = (key, lang) => copy[key]?.[languages.indexOf(lang)] ?? translator(lang)(key);
const value = (config, key, lang) => {
  if (key === 'habitat') return habitats[config.habitat].name(lang);
  if (key === 'wind') return config.wind < 0 ? '← ' + text('toWest', lang) : text('toEast', lang) + ' →';
  return config[key] + unit[key];
};
const number = (reading, key) => (unit[key] === ' mm' ? reading[key].toFixed(1) : reading[key]);
const changes = ({ a, b }) => fields.filter((key) => a[key] !== b[key]);

function question(data) {
  const { lang, ra, rb } = data;
  const keys = changes(data);
  if (!keys.length) return text('sameQuestion', lang);
  if (keys.length > 1) return text('multiple', lang);
  if (sites.every((s) => readings.every((k) => ra[s][k] === rb[s][k]))) return text('noChange', lang);
  if (keys[0] === 'wind' && (ra.west.rain - ra.east.rain) * (rb.west.rain - rb.east.rain) < 0) {
    return text('rainSwap', lang);
  }
  return copy.questions[keys[0]][languages.indexOf(lang)];
}

function configFrom(values) {
  if (!Array.isArray(values) || values.length !== fields.length || !values[1]) return null;
  if (!values.every((n, i) => Number.isInteger(n) && n >= limits[i][0] && n <= limits[i][1])) return null;
  return Object.fromEntries(fields.map((k, i) => [k, values[i]]));
}

function pack(config, result) {
  return [...fields.map((k) => config[k]), ...sites.flatMap((s) => readings.map((k) => result[s][k]))];
}

function unpack(values) {
  if (!Array.isArray(values) || values.length !== fields.length + 2 * readings.length) return null;
  const config = configFrom(values.slice(0, fields.length));
  if (!config) return null;
  const result = {};
  for (const [i, site] of sites.entries()) {
    const offset = fields.length + i * readings.length;
    const row = values.slice(offset, offset + readings.length);
    if (
      !row.every((n, j) => Number.isFinite(n) && n >= 0 && n <= 100 && Number.isInteger(j < 2 ? n * 10 : n))
    )
      return null;
    if (row[0] && row[1]) return null;
    result[site] = Object.fromEntries(readings.map((k, j) => [k, row[j]]));
  }
  return { config, result };
}

export function pair(a, b, lang = 'en') {
  const left = configFrom(fields.map((k) => a?.[k]));
  const right = configFrom(fields.map((k) => b?.[k]));
  if (!left || !right) return null;
  return {
    a: left,
    b: right,
    lang: languages.includes(lang) ? lang : 'en',
    ra: simulate(left),
    rb: simulate(right),
  };
}

export function readPair(snapshot) {
  if (!Array.isArray(snapshot?.items) || snapshot.items.length !== 1) return null;
  const raw = snapshot.items[0]?.content;
  if (typeof raw !== 'string' || raw.length > 4096) return null;
  const record = raw.split('\n').at(-1);
  if (!record.startsWith('CW1 ') || record.length > 512) return null;
  try {
    const data = JSON.parse(record.slice(4));
    if (!Array.isArray(data) || data.length !== 3 || !languages.includes(data[0])) return null;
    const left = unpack(data[1]);
    const right = unpack(data[2]);
    if (!left || !right) return null;
    return { a: left.config, b: right.config, lang: data[0], ra: left.result, rb: right.result };
  } catch {
    return null;
  }
}

export function item(data) {
  const { a, b, lang, ra, rb } = data;
  const label =
    value(a, 'habitat', lang) + (a.habitat === b.habitat ? ' · A → B' : ' → ' + value(b, 'habitat', lang));
  const runs = [
    ['A', a, ra],
    ['B', b, rb],
  ];
  // Keep the experiment and the station together even if the host excerpts
  // a single line. Eastward describes motion, not where the rain lands.
  const places = (config, s) => habitats[config.habitat][s](lang) + ' (' + text(s, lang) + ')';
  const summary = runs.map(([letter, config, result]) => {
    return (
      letter +
      ' · ' +
      sites
        .map((s) => {
          const metrics = ['rain'];
          if (ra[s].snow || rb[s].snow) metrics.push('snow');
          if (ra[s].fog || rb[s].fog) metrics.push('fog');
          if (!ra[s].rain && !rb[s].rain && !ra[s].snow && !rb[s].snow && ra[s].cloud !== rb[s].cloud)
            metrics.push('cloud');
          return (
            places(config, s) +
            ' ' +
            metrics.map((k) => text(k, lang) + ' ' + number(result[s], k) + unit[k]).join(' / ')
          );
        })
        .join(' · ')
    );
  });
  const detail = summary.join('\n');
  const lines = [text('hour', lang), ...summary];
  for (const [letter, config, result] of runs) {
    lines.push(letter + ' · ' + fields.map((k) => text(k, lang) + ' ' + value(config, k, lang)).join(' / '));
    for (const s of sites) {
      lines.push(
        letter +
          ' · ' +
          places(config, s) +
          ' · ' +
          readings.map((k) => text(k, lang) + ' ' + number(result[s], k) + unit[k]).join(' / '),
      );
    }
  }
  lines.push(question(data), 'CW1 ' + JSON.stringify([lang, pack(a, ra), pack(b, rb)]));
  return { label, detail, content: lines.join('\n') };
}

// A compact elevation profile for the report. Every ridge, cloud, droplet,
// arrow and fog bank is driven by that half of the saved record.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const modulo = (n, span) => ((n % span) + span) % span;

function weatherLayer(x, gauge, wind, id) {
  const { cloud, rain, snow, fog } = gauge;
  const amount = rain + snow;
  const reach = 62 + 0.65 * cloud;
  const density = amount > 0 ? Math.min(66, 16 + Math.ceil(amount * 8)) : 0;
  const drops = repeat(density, (i) => {
    const px = x - 47 + modulo(23 * i + 31 * i * i, 97);
    const y = 50 + modulo(i * 13 + i * i * 79, 61);
    return snow
      ? '<circle cx="' + px + '" cy="' + y + '" r="' + (i % 4 === 2 ? 1.9 : 1.35) + '"/>'
      : '<path d="M' + px + ' ' + y + 'l' + wind * 2 + ' ' + ((i % 3) + 7) + '"/>';
  });
  return `<g>
    <ellipse cx="${x}" cy="85" rx="63" ry="61" fill="url(#${id}-shade)" opacity="${amount ? 0.76 : cloud * 0.002}"/>
    <g fill="#fffaf1" stroke="${rain ? '#dfedff' : 'none'}" stroke-width="1.4" opacity=".9">${drops}</g>
    ${
      cloud
        ? `<image href="assets/puffs${amount ? 1 : 2}.webp" x="${x - reach / 2}" y="4" width="${reach}" height="59"
      preserveAspectRatio="none" opacity="${0.5 + cloud / 200}"/>`
        : ''
    }
    ${
      fog
        ? `<g opacity="${0.25 + fog * 0.007}" fill="url(#${id}-mist)">
      <ellipse cx="${x}" cy="102" rx="108" ry="29"/>
      <ellipse cx="${x - 7}" cy="95" rx="75" ry="8"/>
      <ellipse cx="${x + 9}" cy="111" rx="91" ry="7"/>
    </g>`
        : ''
    }
  </g>`;
}

const landmarks = [
  '<path d="M45 119V100H71V119M45 112H71" fill="#ffead0" stroke="#362f34" stroke-width="2"/><path d="M46 111L54 105L56 108L61 104L70 111" fill="#937b6b"/><path d="M241 121V112M257 122V111M270 121V112" stroke="#583027" stroke-width="3"/><path d="M232 114Q227 102 240 102Q251 90 260 102Q278 98 279 114Z" fill="#ffc2b4"/><circle cx="248" cy="111" r="7" fill="#da868d"/>',
  '<path d="M48 119L52 89H61L65 119" fill="#fff5ce"/><path d="M50 103H63V111H49Z M48 89L56 82L65 89Z" fill="#ae3536"/><path d="M52 94V89H61V94Z" fill="#ffe39c" stroke="#56392a"/><path d="M59 91L128 76V104Z" fill="#ffdf95" opacity=".32"/><path d="M238 118H278L272 123H242Z" fill="#8c3921"/><path d="M256 117V95L271 115H256Z" fill="#fff2d2"/>',
  '<path d="M29 119V107H83V119Z" fill="#9a341d"/><path d="M34 112H77" stroke="#ffc267" stroke-width="4" stroke-dasharray="7 2"/><path d="M241 117V102H269V117Z" fill="#893c23"/><path d="M236 104L255 89L274 104Z" fill="#fff8e8"/><path d="M247 110H263" stroke="#ffd999" stroke-dasharray="5 3" stroke-width="6"/>',
  '<path d="M37 119H76L70 124H43Z" fill="#9b4130"/><path d="M55 118V87L72 115H55Z" fill="#fff9d7"/><path d="M52 116V95L40 115Z" fill="#f6b66c"/><path d="M199 92H235V99H248V105H265V111H282V120H199Z" fill="#88a544" stroke="#e6c866" stroke-width="2"/>',
];

function profile(id, config, result) {
  const peak = 102 - config.height * 0.087;
  const snow = config.habitat === 2 || config.temp <= 0;
  const sea = config.habitat === 1 || config.habitat === 3;
  const sun = 65;
  const tip = Math.min(42, peak - 20);
  const trees = repeat(60, (i) => {
    const x = modulo(i * 97, 315);
    const h = 4 + modulo(i * 13, 11);
    const y = x < 160 ? 119 - (x / 38) ** 2 : 118 - ((320 - x) / 40) ** 2;
    return '<path d="M' + x + ' ' + y + 'l3 -' + h + 'l4 ' + h + 'Z"/>';
  });
  return `<svg class="report-profile" viewBox="0 0 320 136" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="${id}-sky" x2="0" y2="1">
        <stop stop-color="${snow ? '#162d58' : '#194267'}"/>
        <stop offset=".5" stop-color="${snow ? '#887797' : '#d5826a'}"/>
        <stop offset=".8" stop-color="${snow ? '#ffa889' : '#ffd788'}"/>
      </linearGradient>
      <radialGradient id="${id}-sun">
        <stop stop-color="#fff9d5"/><stop offset=".28" stop-color="#ffc067" stop-opacity=".85"/>
        <stop offset="1" stop-color="#ffc067" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-shade">
        <stop stop-color="#152945"/><stop offset=".57" stop-color="#233459" stop-opacity=".7"/>
        <stop offset="1" stop-color="#1b2a45" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-mist">
        <stop stop-color="#e5ebec"/><stop offset=".67" stop-color="#e5ebec" stop-opacity=".84"/>
        <stop offset="1" stop-color="#e5ebec" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}-peak" x2="0" y2="1">
        <stop stop-color="${snow ? '#fcf1ed' : '#ffda9f'}"/><stop offset=".5" stop-color="${snow ? '#9ca9c5' : '#b87440'}"/><stop offset="1" stop-color="#31505b"/>
      </linearGradient>
    </defs>
    <path fill="url(#${id}-sky)" d="M0 0H320V136H0Z"/>
    <circle cx="${sun}" cy="76" r="68" fill="url(#${id}-sun)"/>
    <circle cx="${sun}" cy="76" r="13" fill="#fffce4"/>
    <path d="M65 76L-10 62V66Z M65 76L187 71L170 75Z M65 76L29 25L40 54Z M65 76L125 27L108 48Z" fill="#ffe9ba" opacity=".25"/>
    <path d="M20 82H60 M67 66H103M111 66h14M224 73H258M265 73H294M281 61H320" stroke="#fffbc8" opacity=".55" stroke-linecap="round"/>
    <path d="M0 91L30 96L52 88L74 95L114 71L145 91L197 74L225 88L245 83L269 89L320 79V136H0Z" fill="#7f5765" opacity=".52"/>
    <path d="M0 113L22 104L53 110L72 98L92 100L136 88L217 100L257 99L275 103L320 91V136H0Z" fill="#3b4658" opacity=".69"/>
    <g transform="translate(0 117) scale(1 ${(117 - peak) / 80})">
      <path d="M45 0L82 -13L103 -36L117 -39L132 -63L144 -57L159 -80L172 -63L182 -65L199 -40L211 -37L219 -25L275 0Z" fill="url(#${id}-peak)"/>
      <path d="M159 -80L172 -63L182 -65L199 -40L211 -37L219 -25L275 0H120L171 -33L152 -22L164 -51L151 -46Z" fill="${snow ? '#4f6491' : '#31455d'}"/>
      <path d="M132 -63L144 -57L159 -80L172 -63L182 -65L186 -59L171 -59L166 -65L168 -56L157 -69L149 -54L144 -51Z" fill="#fff4da"/>
      <path d="M125 -28L140 -49L138 -38L151 -46L123 -8Z M188 -49L210 -21L195 -34Z" fill="#edcfaa" opacity=".46"/>
    </g>
    <path d="M0 111Q54 122 106 104T219 105T320 111V136H0Z" fill="${snow ? '#c9d8e1' : '#41624f'}"/>
    <g fill="#153949">${trees}</g>
    <path d="M0 116Q58 123 120 109T240 113T320 116V136H0Z" fill="${snow ? '#86a1bc' : '#1e4343'}"/>
    <image href="assets/plates${config.habitat}.webp" x="0" y="0" width="320" height="136" preserveAspectRatio="none" opacity=".24" style="mix-blend-mode:soft-light"/>
    <path d="M0 121H320V136H0Z" fill="${sea ? '#147083' : '#17384c'}"/>
    <path d="M4 124H21 M25 124H79 M41 126H92 M31 129H68 M78 129H98 M53 133H60 M249 125H284 M291 125H304 M273 130H297" stroke="#fbc47d" opacity=".55"/>
    ${landmarks[config.habitat]}
    ${weatherLayer(64, result.west, config.wind, id)}
    ${weatherLayer(256, result.east, config.wind, id)}
    <g fill="none" stroke-linecap="round" transform="${config.wind < 0 ? 'translate(320 0) scale(-1 1)' : ''}">
      <path d="M19 64C85 64 111 ${tip} 160 ${tip}S243 63 298 63" stroke="#172f4e" opacity=".56" stroke-width="6"/>
      <path d="M19 64C85 64 111 ${tip} 160 ${tip}S243 63 298 63" stroke="#fff0ba" stroke-width="${2.4 + config.speed / 12}"/>
      <path d="M283 53L300 63L283 72" stroke="#fff0ba" stroke-width="4"/>
    </g>
  </svg>`;
}

const icons = {
  cloud: 'M5 17a4 4 0 1 1 .9-7.9A6 6 0 0 1 17.6 9a4 4 0 0 1 .3 8Z',
  fog: 'M3 6h15M8 10h13M2 14h14M6 18h14',
  rain: 'M12 2Q5 11 5 15a7 7 0 1 0 14 0Q19 11 12 2Z',
  snow: 'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3',
};

function icon(key, lang) {
  const label = text(key, lang);
  return `<svg class="report-icon" viewBox="0 0 24 24" role="img" aria-label="${label}"><title>${label}</title><path d="${icons[key]}"/></svg>`;
}

function siteReading(site, name, lang) {
  const kind = site.snow ? 'snow' : 'rain';
  return `<div class="report-reading">
    <strong>${name}</strong>
    <div class="report-amount">${icon(kind, lang)} ${number(site, kind)} <small>mm</small></div>
    <div class="report-cover">
      <span>${icon('cloud', lang)} ${site.cloud}%</span><span>${icon('fog', lang)} ${site.fog}%</span>
    </div>
  </div>`;
}

function figure(letter, config, result, lang, showGauges) {
  const habitat = habitats[config.habitat];
  const wind = value(config, 'wind', lang) + ' · ' + value(config, 'speed', lang);
  return `<div class="report-figure">
    <div class="report-label"><b>${letter}</b> ${habitat.name(lang)}</div>
    ${profile('cw-' + letter, config, result)}
    <div class="report-wind">${wind}</div>
    ${showGauges ? `<div class="report-gauges">${sites.map((s) => siteReading(result[s], habitat[s](lang), lang)).join('')}</div>` : ''}
  </div>`;
}

function conditions({ a, b, lang }) {
  return `<table class="report-inputs">
    <thead><tr><th scope="col">A</th><th scope="col">${text('inputs', lang)}</th><th scope="col">B</th></tr></thead>
    <tbody>${fields
      .slice(1)
      .map(
        (k) => `<tr class="${a[k] !== b[k] ? 'report-diff' : ''}">
      <td>${value(a, k, lang)}</td>
      <th scope="row">${text(k, lang)}</th>
      <td>${value(b, k, lang)}</td>
    </tr>`,
      )
      .join('')}</tbody>
  </table>`;
}

export function comparison(data, mode = 'full') {
  const { a, b, ra, rb, lang } = data;
  const keys = changes(data);
  const summary = keys.length
    ? text('changed', lang) + ' · ' + keys.map((k) => text(k, lang)).join(' / ')
    : text('same', lang);
  return `<div class="report${mode === 'inputs' ? ' report-mode-inputs' : ''}">
    <div class="report-pair">
      ${figure('A', a, ra, lang, mode !== 'inputs')}
      ${figure('B', b, rb, lang, mode !== 'inputs')}
    </div>
    ${mode === 'gauges' ? '' : conditions(data)}
    <div class="report-foot">
      <img src="assets/pip0.webp" alt="">
      <div><div class="report-change">${summary}</div><div class="report-question">${question(data)}</div></div>
    </div>
    <div class="report-time">${text('hour', lang)}</div>
  </div>`;
}
