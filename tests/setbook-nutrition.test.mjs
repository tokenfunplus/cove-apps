import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const pkg = new URL('../apps/cove/setbook/versions/0.2.2/package/', import.meta.url);
const data = new Map();
const ctx = vm.createContext({
  TextEncoder,
  module: {},
  SB: {
    t: (en) => en,
    on() {},
    records: (type) => data.get(type) || [],
    get: (type, id) => data.get(type)?.find((x) => x.id === id),
  },
});
for (const file of ['food-data.js', 'nutrition.js']) {
  vm.runInContext(readFileSync(new URL(file, pkg), 'utf8'), ctx, { filename: file });
}
const { search, foods, portion, mealValues, itemValues, sum, readLabel, parseCSV, reviewRows } =
  ctx.module.exports;
const header =
  'Date,Time,Meal,Name,Servings,Calories (kcal),Protein (g),Carbs (g),Fat (g),Fiber (g),Sugar (g),Sodium (mg),Saturated fat (g),Cholesterol (mg),Calcium (mg),Iron (mg),Potassium (mg),Vitamin C (mg)';
const line = '2026-04-07,12:38,Lunch,"Rice, ""large""",2,360,35.055,42.255,3.99,,,,,,,,,';
const plain = (o) => JSON.parse(JSON.stringify(o));

test('Setbook indexes the offline USDA, packaged food and recipe tables', () => {
  assert.equal(foods().size, 7740 + 4096 + 42);
  assert.equal(search('rice')[0].fdc, 168878);
  assert.equal(search('\u7c73\u996d')[0].fdc, 168878);
  assert.equal(search('uncooked white rice')[0].fdc, 168877);
  assert.equal(search('chicken breast')[0].fdc, 171477);
  assert.equal(search('\u751f\u9e21\u80f8\u8089')[0].fdc, 171077);
  assert.equal(search('\u756a\u8304\u7092\u86cb')[0].id, 'dish-tomato-egg');
  assert.equal(search('000300300152')[0].fdc, 2088466);
  assert.equal(search('00000300300152')[0].fdc, 2088466);
  assert.equal(search('', 'recipes').length, 42);
  for (const food of foods().values()) assert.ok(food.v.slice(0, 4).every(Number.isFinite));
});

test('grams, serving sizes and energy totals are calculated without a model', () => {
  const meal = {
    day: '2026-04-01',
    time: '12:30',
    items: [portion(search('rice')[0], 150), portion(search('chicken breast')[0])],
  };
  const numbers = mealValues(meal);
  assert.equal(numbers[0], 360);
  assert.ok(Math.abs(numbers[1] - 35.055) < 1e-6);
  assert.ok(Math.abs(numbers[2] - 42.255) < 1e-6);
  assert.ok(Math.abs(numbers[3] - 3.99) < 1e-6);
  const dumpling = foods().get('dish-dumpling');
  const serving = itemValues(portion(dumpling, 1, dumpling.parts[0][1], 'serving'));
  assert.ok(Math.abs(serving[0] - mealValues(dumpling)[0] * 10) < 1e-6);
  assert.equal(
    sum([
      [10, null],
      [20, 10],
    ])[1],
    null,
  );
  data.set('meal', [meal]);
  data.set('target', [
    { id: '2026-04-01', v: [2100, 110] },
    { id: '2026-04-03', v: [2200, 120] },
  ]);
  assert.deepEqual(plain(ctx.SB.macroSummary('2026-04-01')), {
    kcal: 360,
    protein: 35.055,
    goal: 2100,
    proteinGoal: 110,
  });
  assert.equal(ctx.SB.macroSummary('2026-03-31').goal, null);
  assert.equal(ctx.SB.macroSummary('2026-04-06').goal, 2200);
  data.clear();
});

test('personal barcodes take priority over the packaged catalog', () => {
  data.set('food', [{ id: 'custom', title: 'Test snack', code: '000300300152', v: [42, 2, 4, 2], base: 30 }]);
  const snack = search('00000300300152')[0];
  assert.equal(snack.id, 'custom');
  assert.equal(itemValues(portion(snack, 2, 30, 'serving'))[0], 84);
  assert.equal(itemValues(portion(snack, 15))[0], 21);
  data.clear();
});

test('Morsel CSV uses meal totals once and flags intra-file and previously imported duplicates', () => {
  const csv = '\uFEFF' + [header, line, line].join('\r\n');
  const rows = parseCSV(csv);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, 'Rice, "large"');
  assert.equal(rows[0].originalServings, 2);
  assert.equal(mealValues(rows[0])[0], 360);
  assert.equal(mealValues(rows[0])[9], null);
  assert.deepEqual(plain(reviewRows(rows, []).map((x) => x.selected)), [true, false]);
  assert.equal(
    reviewRows(rows, rows).some((x) => x.selected),
    false,
  );
  const wrapped = parseCSV(header + '\n' + line.replace('Rice', 'Rye\nBread'));
  assert.equal(wrapped[0].name, 'Rye\nBread, "large"');
  for (const s of [
    'bad',
    line.replace('2026-04-07', '2026-02-31'),
    line.replace('12:38', '25:30'),
    line.replace('360', '-90'),
    line.replace('360', 'NaN'),
    line.replace('360', ''),
    line.replace('Rice', '"Rice'),
  ])
    assert.throws(() => parseCSV(header + '\n' + s));
  assert.throws(() => parseCSV('x'.repeat(1048577)), /1 MiB/);
});

test('nutrition label preview handles kJ, kcal, decimals and missing fields', () => {
  assert.deepEqual(plain(readLabel('Calories 183\nTotal Fat 3.5g\nProtein 8g\nTotal Carbohydrates 30g')), [
    '183',
    '8',
    '30',
    '3.5',
  ]);
  assert.deepEqual(
    plain(
      readLabel(
        '\u80fd\u91cf 418.4 \u5343\u7126\n\u86cb\u767d\u8d28 5.5g\n\u8102\u80aa 1g\n\u78b3\u6c34\u5316\u5408\u7269 20g',
      ),
    ),
    [100, '5.5', '20', '1'],
  );
  assert.deepEqual(plain(readLabel('Energy 1,255 kJ\nProtein 10,5 g\nSaturated Fat 2g')), [
    300,
    '10.5',
    '',
    '',
  ]);
  assert.deepEqual(plain(readLabel('Energy 251 kJ / 60 kcal')), ['60', '', '', '']);
});

function diary(csv = '') {
  const rows = new Map();
  const actions = new Map();
  const view = { date: '2026-04-07', html: '' };
  const inputs = {
    'nut-import-rows': {},
    'nut-count': {
      nextElementSibling: {},
      isConnected: true,
      closest: () => ({ querySelectorAll: () => [] }),
    },
    'nut-day': { defaultValue: view.date },
  };
  const document = { getElementById: (id) => inputs[id], addEventListener() {} };
  const context = vm.createContext({
    TextEncoder,
    crypto,
    document,
    structuredClone,
    navigator: { language: 'en-US' },
    window: {},
    cove: { files: { open: async () => ({ text: csv }) } },
  });
  const load = (file) => vm.runInContext(readFileSync(new URL(file, pkg), 'utf8'), context, { filename: file });
  load('core.js');
  const SB = vm.runInContext('SB', context);
  Object.assign(SB, {
    today: () => view.date,
    on: (name, fn) => actions.set(name, fn),
    modal: (_, html) => (view.html = html),
    records: (type) => [...(rows.get(type)?.values() || [])],
    get: (type, id) => rows.get(type)?.get(id),
    async save(type, value) {
      if (!rows.has(type)) rows.set(type, new Map());
      rows.get(type).set(value.id, structuredClone(value));
    },
    batch: (changes) => Promise.all(changes.map(({ type, value }) => SB.save(type, value))),
    close() {},
    render() {},
    toast() {},
  });
  load('nutrition.js');
  const click = (name, key = '') => actions.get('nut-' + name)({ dataset: { key } });
  const submit = (name) => {
    const key = view.html.match(new RegExp('data-action="nut-' + name + '" data-key="([^"]+)"'))?.[1];
    assert.ok(key);
    return click(name, key);
  };
  const input = (name, value) => {
    inputs['nut-' + name] = { value: String(value), valueAsNumber: value, validity: { valid: true } };
  };
  return { SB, view, click, submit, input };
}

test('Morsel manual calories preserve missing macros in review, meal editing and daily totals', async () => {
  const quick = '"2026-04-07","17:15","Snack","Quick add","1","420"' + ',""'.repeat(12);
  const csv = [header, line, quick].join('\r\n');
  const { SB, view, click } = diary(csv);
  await SB.save('target', { id: view.date, v: [2200, 120, 200, 60] });
  await click('import');
  assert.match(view.html, /Missing values .*Protein, Carbs, Fat/);
  await click('apply');
  const meals = SB.records('meal');
  assert.equal(meals.length, 2);
  assert.deepEqual(plain(mealValues(meals[1]).slice(0, 4)), [420, null, null, null]);
  assert.deepEqual(plain(SB.macroSummary(view.date)), {
    kcal: 780,
    protein: null,
    goal: 2200,
    proteinGoal: 120,
  });
  assert.doesNotMatch(SB.nutrition(), /<progress|NaN|>null</);
  assert.match(SB.nutrition(), /Missing values .*Protein, Carbs, Fat/);
  await click('edit', meals[1].id);
  assert.match(view.html, /Missing values .*Protein, Carbs, Fat/);
  assert.doesNotMatch(view.html, /Protein<strong>0/);
  assert.equal(reviewRows(parseCSV(csv), meals).some((row) => row.selected), false);
  const [partial] = parseCSV(header + '\n' + line.replace('35.055,42.255,3.99', '0,,3.99'));
  assert.deepEqual(plain(mealValues(partial).slice(0, 4)), [360, 0, null, 3.99]);
  assert.throws(() => parseCSV(header + '\n' + quick.replace('"420"', '""')));
});

test('water edits and targets use the displayed diary day across midnight', async () => {
  const old = '2026-04-07';
  const next = '2026-04-08';
  for (const action of ['water', 'goals', 'quick-add']) {
    const { SB, view, click, input, submit } = diary();
    await SB.save('pref', { id: 'water-' + old, ml: 2000 });
    await SB.save('pref', { id: 'water-' + next, ml: 250 });
    await SB.save('target', { id: next, v: [2400, 123] });
    if (action !== 'quick-add') await click(action);
    view.date = next;
    if (action === 'quick-add') await click('water', '250');
    else if (action === 'water') {
      input('ml', 2250);
      await submit('save-water');
    } else {
      [2200, 120, 200, 60, 2000].forEach((value, index) => input('g' + index, value));
      await submit('save-goals');
    }
    assert.equal(SB.get('pref', 'water-' + next).ml, 250);
    assert.equal(SB.macroSummary(next).goal, 2400);
    assert.equal(SB.get('pref', 'water-' + old).ml, action === 'goals' ? 2000 : 2250);
    assert.equal(SB.macroSummary(old).goal, action === 'goals' ? 2200 : null);
    assert.match(SB.nutrition(), /id="nut-day"[^>]+value="2026-04-07"/);
  }
});
