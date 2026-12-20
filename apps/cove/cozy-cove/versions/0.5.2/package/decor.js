// Sizes are kept below one floor tile so the pieces also fit when turned.
export const places = [
  [1.82, 0.005, 2.05],
  [0, 0.006, 2.18],
  [-1.7, 0.004, 1.95],
  [-0.67, 0.01, -1.02],
  [0.7, 0.01, -1.02],
  [1.96, 0.005, 0.48],
  [4.96, 0.004, -0.48, 'sunroom'],
  [6.67, 0.004, -0.48, 'sunroom'],
  [4.96, 0.004, 1.46, 'sunroom'],
  [6.67, 0.004, 1.46, 'sunroom'],
  [-2.58, 0.002, 3.95, 'deck'],
  [-0.85, 0.002, 3.95, 'deck'],
  [0.85, 0.002, 3.95, 'deck'],
  [2.58, 0.002, 3.95, 'deck'],
];
export const plans = {
  deck: ['Ocean deck', '海景露台', 125, 'beach'],
  sunroom: ['Glasshouse café', '玻璃茶室', 240, 'plant'],
};
export const palettes = [
  ['Driftwood', '原木海岸', 0, '#2c8786', '#e8513c'],
  ['Berry cream', '草莓奶霜', 0, '#fd9c86', '#d94b74'],
  ['Meadow', '春日草场', 60, '#8db653', '#feb83f'],
  ['Midnight', '星夜蓝', 90, '#437999', '#6155bf'],
];
export const furniture = {
  basket: ['Pip’s bed', '皮皮的窝', 0, 'heart'],
  tea: ['Tea for two', '两人茶桌', 0, 'soup'],
  daisy: ['Daisy stool', '雏菊坐墩', 0, 'flower'],
  shelf: ['Harbor library', '迷你书架', 28, 'book'],
  chair: ['Cloud chair', '云朵沙发', 36, 'bed'],
  citrus: ['Orange tree', '盆栽橘树', 42, 'apple'],
  beacon: ['Beacon light', '灯塔夜灯', 52, 'lighthouse'],
  cake: ['Cake stand', '甜点架', 62, 'pie'],
  piano: ['Upright piano', '立式钢琴', 95, 'record'],
  ship: ['Pond yacht', '帆船模型', 69, 'map'],
  easel: ['Watercolor kit', '水彩画架', 72, 'beach'],
  fern: ['Flower cart', '鲜花小车', 80, 'plant'],
  stars: ['Telescope', '观星镜', 108, 'star'],
  stove: ['Brick hearth', '暖炉', 120, 'lamp'],
};
const named = (entry, table) => typeof entry === 'string' && Object.hasOwn(table, entry);
const index = (i, table) => Number.isSafeInteger(i) && i >= 0 && i < table.length;
export const usableSpot = (d, i) => index(i, places) && (!places[i][3] || d[places[i][3]]);
export function freshDecor() {
  const cells = places.map(() => null);
  cells[0] = { id: 'basket', turn: 0 };
  return {
    cells,
    owned: ['basket', 'daisy', 'tea'],
    deck: false,
    sunroom: false,
    colors: [0, 1],
    theme: 0,
  };
}
export function validDecor(d) {
  if (!d || typeof d.deck !== 'boolean' || typeof d.sunroom !== 'boolean') return false;
  const unique = (arr, max) =>
    Array.isArray(arr) && arr.length <= max && new Set(arr).size === arr.length;
  if (!unique(d.owned, Object.keys(furniture).length) || !d.owned.every((k) => named(k, furniture)))
    return false;
  if (
    !unique(d.colors, palettes.length) ||
    !d.colors.every((i) => index(i, palettes)) ||
    !d.colors.includes(d.theme)
  )
    return false;
  if (!Array.isArray(d.cells) || d.cells.length !== places.length) return false;
  const placed = new Set();
  for (const [i, item] of d.cells.entries()) {
    if (item === null) continue;
    if (
      !item ||
      !usableSpot(d, i) ||
      !d.owned.includes(item.id) ||
      placed.has(item.id) ||
      !Number.isInteger(item.turn) ||
      item.turn < 0 ||
      item.turn > 3
    )
      return false;
    placed.add(item.id);
  }
  return true;
}
export function pipBasket(s) {
  const i = s.decor?.cells.findIndex((o) => o?.id === 'basket') ?? -1;
  if (i < 0) return null;
  const [x, y, z] = places[i];
  return { x, y: y + 0.175, z, yaw: (s.decor.cells[i].turn * Math.PI) / 2 };
}
export function decorate(s, action, value) {
  const d = s.decor;
  if (!s.room || !validDecor(d) || !Number.isSafeInteger(s.coins) || s.coins < 0) return false;
  if (action === 'extend') {
    if (!named(value, plans) || d[value] || s.coins < plans[value][2]) return false;
    s.coins -= plans[value][2];
    d[value] = true;
    return true;
  }
  if (action === 'paint') {
    if (!index(value, palettes) || d.theme === value) return false;
    if (!d.colors.includes(value)) {
      if (s.coins < palettes[value][2]) return false;
      s.coins -= palettes[value][2];
      d.colors.push(value);
    }
    d.theme = value;
    return true;
  }
  const i = value?.at;
  if (!usableSpot(d, i)) return false;
  const previous = d.cells[i];
  if (action === 'place') {
    const id = value.id;
    if (!named(id, furniture) || d.cells.some((item) => item?.id === id)) return false;
    if (!d.owned.includes(id)) {
      const price = furniture[id][2];
      if (s.coins < price) return false;
      s.coins -= price;
      d.owned.push(id);
    }
    d.cells[i] = { id, turn: 0 };
    return true;
  }
  if (!previous) return false;
  if (action === 'turn') previous.turn = (previous.turn + 1) % 4;
  else if (action === 'pack') d.cells[i] = null;
  else if (action === 'move' && usableSpot(d, value.to) && i !== value.to) {
    d.cells[i] = d.cells[value.to];
    d.cells[value.to] = previous;
  } else return false;
  return true;
}
