import { briefTerms } from './brief.js';
import { searchWords } from './locale.js';
import { glosses } from './glosses.js';
import { traditionalNames } from './messages.js';
import { colors } from './colors.js';

export const groups = [...new Set(colors.map((c) => c.group))];
export const normalize = (text) =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s#·_-]/g, '')
    .toLowerCase();
const channel = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export function measure(hex) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
  const [r, g, b] = rgb.map((x) => channel(x / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    rgb,
    L,
    a,
    b: B,
    C: Math.hypot(a, B),
    h: ((Math.atan2(B, a) * 180) / Math.PI + 360) % 360,
    Y: 0.2126 * r + 0.7152 * g + 0.0722 * b,
  };
}
export const catalogue = colors.map((c) => ({ ...c, ...measure(c.hex) }));
export const byId = new Map(catalogue.map((c) => [c.id, c]));
export const byName = new Map(catalogue.map((c) => [c.name, c]));
export const defaultColor = byName.get('胭脂');
const degrees = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const distance = (a, b) => (a.L - b.L) ** 2 + (a.a - b.a) ** 2 + (a.b - b.b) ** 2;
export const nearest = (c, count = 6) =>
  catalogue
    .filter((x) => x.hex !== c.hex)
    .sort((a, b) => distance(a, c) - distance(b, c))
    .slice(0, count);
const darkInk = measure('#191817').Y,
  lightInk = measure('#fffaf1').Y;
export function ink(c) {
  const lum = c.Y + 0.05,
    dark = lum / (darkInk + 0.05),
    light = (lightInk + 0.05) / lum;
  if (Math.max(dark, light) >= 4.5) return dark >= light ? '#191817' : '#fffaf1';
  return lum / 0.05 >= 1.05 / lum ? '#000000' : '#ffffff';
}
export const descriptor = (c) =>
  (c.L > 0.82 ? '浅调' : c.L < 0.46 ? '深调' : '中明度') +
  ' · ' +
  (c.C < 0.06 ? '低彩度' : c.C > 0.15 ? '高彩度' : '柔和彩度');
const anchors = {
  剔红漆盒: ['red-lacquer', '胭脂', '朱红', '大红', '绯红'],
  刺绣团扇: ['silk-fan', '桃红', '海棠红'],
  丝绣香囊: ['embroidered-pouch', '茜色', '绛紫', '紫色'],
  莲瓣白瓷碗: ['lotus-bowl', '藕色', '象牙白', '牙色'],
  竹骨折扇: ['folding-fan', '枯黄', '缃色'],
  花卉纹珐琅彩碗: ['enamel', '姜黄', '橘黄'],
  料器鼻烟壶: ['snuff-bottle', '琥珀', '橙色'],
  紫砂壶: ['clay-pot', '赭色', '驼色', '栗色'],
  竹编茶杯: ['bamboo-cup', '竹青', '柳绿'],
  青釉碗: ['ru', '水色', '月白', '鸭卵青', '花白'],
  玉璧: ['jade-disc', '蟹壳青', '玉色', '豆绿'],
  青铜鼎: ['bronze', '铜绿', '黛绿'],
  蓝印花布: ['blue-calico', '靛蓝', '苍青', '蓝灰色'],
  青花瓷瓶: ['blue', '群青', '霜色'],
  掐丝珐琅盖罐: ['cloisonne', '藏青', '宝蓝'],
  端砚: ['inkstone', '墨色', '苍色'],
  建盏: ['jian', '玄青', '棕黑'],
  黑漆盒: ['black-lacquer', '漆黑', '黑色'],
};
const artSeeds = Object.entries(anchors).flatMap(([label, [file, ...names]]) =>
  names.map((name) => ({ label, file, color: byName.get(name) })),
);
export function artFor(c) {
  return (
    artSeeds.find((x) => x.color.id === c.id) ??
    artSeeds.reduce((best, x) => (distance(x.color, c) < distance(best.color, c) ? x : best))
  );
}
export function search(text) {
  const q = normalize(text);
  if (!q) return catalogue;
  const matches = catalogue.filter((c) => {
    const object = artFor(c).label;
    return [c.name, c.hex, c.pinyin, c.group, object, ...searchWords(c.name, c.group, object)].some(
      (word) => normalize(word).includes(q),
    );
  });
  const exact = (c) =>
    [c.name, c.hex, c.pinyin, glosses[c.name], traditionalNames[c.name]].some(
      (word) => normalize(word) === q,
    );
  return matches.sort((a, b) => Number(exact(b)) - Number(exact(a)));
}
const hues = [
  [/青绿|蓝绿|水绿|teal/i, 174],
  [/粉|桃花|樱花|pink/i, 355],
  [/紫|purple/i, 310],
  [/红|朱砂|喜庆|red/i, 25],
  [/黄|金秋|纸本|yellow/i, 88],
  [/橙|橘|orange/i, 55],
  [/棕|褐|陶土|brown/i, 51],
  [/绿|竹|茶园|春茶|green/i, 150],
  [/蓝|海洋|blue/i, 252],
  [/青/i, 182],
  [/暖/, 63],
  [/冷/, 235],
];
const crafts = [
  [/紫砂/, 'clay-pot'],
  [/青花/, 'blue'],
  [/汝窑|青釉/, 'ru'],
  [/珐琅彩/, 'enamel'],
  [/景泰蓝|掐丝珐琅/, 'cloisonne'],
  [/青铜|铜鼎/, 'bronze'],
  [/建盏/, 'jian'],
  [/竹编/, 'bamboo-cup'],
  [/蓝印花布/, 'blue-calico'],
  [/玉璧/, 'jade-disc'],
  [/团扇/, 'silk-fan'],
  [/折扇/, 'folding-fan'],
  [/端砚/, 'inkstone'],
  [/剔红/, 'red-lacquer'],
];
function profile(brief) {
  const blocked = [];
  const positive = brief.replace(
    /(?:不要|避免|别|不想要|拒绝|不偏|不能)(?:太|偏|发|带|用|过于)?(青绿|红|黄|紫|蓝|橙|粉|绿|黑|白|鲜艳|艳|暗|亮)/g,
    (_, x) => {
      blocked.push(x);
      return ' ';
    },
  );
  const craft = crafts.find(([pattern]) => pattern.test(positive));
  const colorTerms = craft ? positive.replace(craft[0], '') : positive;
  const found = hues.find(([re]) => re.test(colorTerms));
  const family = /青绿|蓝绿|水绿/.test(colorTerms)
    ? undefined
    : colorTerms.match(/(红|黄|蓝|绿)(?:色|系)/)?.[1];
  const pale = /浅|淡|留白|清透|背景|light|pastel/i.test(positive);
  const deep = /深|暗|标题|正文|墨|dark/i.test(positive);
  const muted =
    /灰|雾|低饱和|低彩度|克制|素雅|安静|柔和|沉稳|muted/i.test(positive) ||
    blocked.some((x) => ['艳', '鲜艳'].includes(x));
  const vivid = /鲜艳|明艳|高饱和|鲜明|vivid/i.test(positive);
  const neutral = /黑|白|中性|银|灰/.test(positive) && !found;
  const light = pale
    ? 0.84
    : deep
      ? 0.4
      : /黑/.test(positive)
        ? 0.27
        : /白/.test(positive)
          ? 0.93
          : blocked.includes('暗')
            ? 0.76
            : 0.66;
  return {
    h: found?.[1],
    family,
    pale,
    deep,
    muted,
    craft: craft?.[1],
    light,
    chroma: neutral ? 0.018 : muted ? 0.047 : vivid ? 0.19 : 0.105,
    blocked,
    known: !!(craft || found || pale || deep || muted || vivid || neutral || blocked.length),
  };
}
export function recommend(brief, limit = 3) {
  const q = brief.trim();
  if (!q) return [];
  const direct = search(q).filter((c) =>
    [c.hex, c.name, c.pinyin, glosses[c.name], traditionalNames[c.name]].some(
      (x) => normalize(x) === normalize(q),
    ),
  );
  if (direct.length)
    return direct.slice(0, limit).map((color) => ({ color, reason: '与输入的色名或色值一致。' }));
  const p = profile(briefTerms(q));
  if (!p.known) {
    return search(q)
      .slice(0, limit)
      .map((color) => ({ color, reason: '与「' + q + '」的器物或色名相符。' }));
  }
  function score(c) {
    let cost = Math.abs(c.L - p.light) * 1.15 + Math.abs(c.C - p.chroma) * 2.8;
    if (p.h !== undefined) cost += (degrees(c.h, p.h) / 180) * 0.82 + Math.max(0, 0.032 - c.C) * 4;
    if (p.family && p.family !== c.group) cost += 0.42;
    if (p.craft) {
      const seeds = artSeeds.filter((x) => x.file === p.craft);
      const nearestSeed = Math.min(...seeds.map((x) => Math.sqrt(distance(c, x.color))));
      cost += 1.8 * nearestSeed + (artFor(c).file === p.craft ? 0 : 0.28);
      if (!p.h && seeds.some((x) => x.color.id === c.id)) cost -= 0.32;
    }
    for (const x of p.blocked) {
      const hue = hues.find(([re]) => re.test(x));
      if (hue && c.C > 0.027) cost += Math.max(0, 1 - degrees(c.h, hue[1]) / 48) * 0.85;
    }
    return cost;
  }
  const ranked = catalogue
    .map((color) => ({ color, score: score(color) }))
    .sort((a, b) => a.score - b.score);
  const picked = [];
  for (const entry of ranked) {
    if (picked.length >= 3 && entry.score > ranked[0].score + 0.26) break;
    const { color } = entry;
    if (
      picked.length >= 3 &&
      ((p.muted && color.C > 0.09) || (p.pale && color.L < 0.69) || (p.deep && color.L > 0.62))
    )
      continue;
    if (picked.every((c) => distance(c, color) > 0.028 ** 2)) picked.push(color);
    if (picked.length === limit) break;
  }
  return explainChoices(picked);
}
function explainChoices(picked) {
  if (!picked.length) return [];
  if (picked.length === 1) return [{ color: picked[0], reason: usage(picked[0]) }];
  const lightest = picked.reduce((a, b) => (a.L >= b.L ? a : b));
  const boldest = picked.filter((c) => c !== lightest).reduce((a, b) => (a.C >= b.C ? a : b));
  return picked.map((color) => {
    let reason;
    if (color === lightest)
      reason =
        color.L > 0.72
          ? '组中最浅，适合铺大面积底色，给标题留出空间。'
          : '组中明度最高，适合从深底中提亮局部。';
    else if (color === boldest)
      reason =
        (color.C < 0.06 ? '色调柔和，仍有足够的辨识度' : '着色较浓') +
        '，适合标识、题签或小面积强调。';
    else
      reason =
        color.L < 0.48
          ? '明度偏低，适合压住标题或深色边框。'
          : color.C < 0.065
            ? '灰度较高，适合分区底纹，衬托主色。'
            : '适合用作辅色，衔接底色和局部强调。';
    return { color, reason };
  });
}
export function usage(c) {
  const tone = c.C < 0.06 ? '带灰、色感克制' : c.C > 0.15 ? '色彩鲜明' : '彩度适中';
  return (
    tone +
    '，' +
    (c.L > 0.79
      ? '适合大面积底色，留出文字的层次。'
      : c.L < 0.48
        ? '适合标题或深色版面的小面积强调。'
        : '适合作为主视觉或与浅底并置的辅色。')
  );
}
export function snapItem(c, reason) {
  return {
    label: c.name,
    detail: c.group + '系 · ' + c.hex,
    content: [c.name + ' ' + c.hex, reason || usage(c), 'Oklab lightness (0–100): ' + (100 * c.L).toFixed(2)].join('\n'),
  };
}
export function familyItem(group) {
  const rows = catalogue.filter((c) => c.group === group);
  return {
    label: group + '系色表',
    detail: rows.length + ' 色',
    content: rows.map((c) => c.name + ' ' + c.hex).join('\n'),
  };
}
export function decodeSnapshot(snapshot) {
  const result = [],
    seen = new Set();
  for (const item of snapshot?.items ?? []) {
    if (!item || typeof item.content !== 'string' || typeof item.label !== 'string') continue;
    const [first, ...rest] = item.content.split('\n');
    // Lightness is a measured attachment field. Keep the original design note in the card.
    if (/^Oklab lightness \(0–100\): \d{1,3}\.\d{2}$/.test(rest.at(-1))) rest.pop();
    const family =
      item.label.endsWith('系色表') ||
      (rest.length > 0 && [first, ...rest].every((line) => /^.{1,40} #[a-f\d]{6}$/i.test(line)));
    const rows = family
      ? item.content.split('\n').map((line) => {
          const match = line.match(/^(.{1,40}) (#[a-f\d]{6})$/i);
          return (
            match && {
              name: match[1],
              hex: match[2],
              reason: '',
              group: byName.get(match[1])?.group ?? '',
            }
          );
        })
      : [
          {
            name: item.label,
            hex: first.startsWith(item.label + ' ') ? first.slice(item.label.length + 1) : '',
            reason: rest.join(' ').slice(0, 240),
            group: (item.detail || '').split('系')[0],
          },
        ];
    for (const row of rows) {
      if (
        !row ||
        !row.name ||
        row.name.length > 40 ||
        !/^#[0-9a-f]{6}$/i.test(row.hex) ||
        seen.has(row.name + row.hex)
      )
        continue;
      seen.add(row.name + row.hex);
      result.push(row);
    }
  }
  return result;
}
export function modelSelection(text, candidates) {
  const response = text
    .trim()
    .replace(/^```(?:json)?\s*|\s*```$/gi, '')
    .trim();
  if (!/^\[\s*\d+(?:\s*,\s*\d+){0,2}\s*\]$/.test(response)) throw Error('模型返回的候选格式无效。');
  const indices = JSON.parse(response);
  if (
    new Set(indices).size !== indices.length ||
    indices.some((i) => i < 1 || i > candidates.length)
  ) {
    throw Error('模型返回的候选超出色谱或有重复。');
  }
  return explainChoices(indices.map((i) => candidates[i - 1]));
}
