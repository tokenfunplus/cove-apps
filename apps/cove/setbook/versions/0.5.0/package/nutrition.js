'use strict';

(() => {
  const { t, h, icon } = SB;
  const $ = (id) => document.getElementById('nut-' + id);
  const slots = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  const slotName = (slot) => t(slot, ['早餐', '午餐', '晚餐', '加餐'][slots.indexOf(slot)]);
  const names = [
    'Calories',
    'Protein',
    'Carbs',
    'Fat',
    'Fiber',
    'Sugar',
    'Sodium',
    'Saturated fat',
    'Cholesterol',
    'Calcium',
    'Iron',
    'Potassium',
    'Vitamin C',
  ];
  const label = (i) =>
    t(
      names[i],
      [
        '热量',
        '蛋白质',
        '碳水',
        '脂肪',
        '膳食纤维',
        '糖',
        '钠',
        '饱和脂肪',
        '胆固醇',
        '钙',
        '铁',
        '钾',
        '维生素 C',
      ][i],
    );
  const unit = (i) => (i === 0 ? 'kcal' : i === 6 || i > 7 ? 'mg' : 'g');
  const fmt = (n, digits = 1) => (n == null ? '—' : String(+n.toFixed(digits)));
  const title = (f) => (SB.zh && f.zh ? f.zh : f.title);
  const option = (value, text, current) =>
    `<option value="${h(value)}"${value === current ? ' selected' : ''}>${h(text)}</option>`;
  const button = (action, text, cls = 'btn', data = '') =>
    `<button type="button" class="${cls}" data-action="nut-${action}" data-key="${h(data)}">${text}</button>`;
  const glyph = (action, name, text, data = '') =>
    `<button type="button" class="icon-btn" aria-label="${h(text)}" title="${h(text)}" data-action="nut-${action}" data-key="${h(data)}">${icon(name, 17)}</button>`;
  const number = (id, value = '', min = 0, max = 50000) =>
    `<input id="nut-${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="any" value="${h(value ?? '')}">`;
  const field = (caption, input) => `<label class="nut-field"><span>${caption}</span>${input}</label>`;
  const modal = (heading, body, wide = false) =>
    SB.modal(heading, `<div class="nut-modal">${body}</div>`, { wide });
  const on = (action, handler) => SB.on('nut-' + action, (el) => handler(el.dataset.key, el));
  const normalize = (s) =>
    s
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  const barcode = (s) => (/^\d{12,14}$/.test(s) ? s.padStart(14, '0') : s);
  const validDay = (d) =>
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  const validTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const clock = () => new Date().toTimeString().slice(0, 5);
  const currentSlot = () => slots[[11, 16, 21, 24].findIndex((n) => new Date().getHours() < n)];
  function readNumber(el, required = true) {
    if (!el.value && !el.validity.badInput && !required) return null;
    if (!el.value || !el.validity.valid || !Number.isFinite(el.valueAsNumber)) {
      el.focus();
      throw Error(t('Check the highlighted amount.', '请检查所选数值。'));
    }
    return el.valueAsNumber;
  }
  const scale = (v, factor) => names.map((_, i) => (v[i] == null ? null : v[i] * factor));
  // Missing values stay unknown, including in totals. A branded food may only list eight nutrients.
  const sum = (vectors) =>
    names.map((_, i) =>
      vectors.every((v) => Number.isFinite(v[i])) ? vectors.reduce((n, v) => n + v[i], 0) : null,
    );
  const itemValues = (item) => scale(item.v, (item.qty * item.size) / item.base);
  const mealValues = (m) => sum(m.items.map(itemValues));
  const mass = (m) => m.items.reduce((n, x) => n + x.qty * x.size, 0);
  const meals = () =>
    SB.records('meal')
      .slice()
      .sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time));
  const at = (day) => meals().filter((m) => m.day === day);
  function targets(day) {
    return (
      SB.records('target')
        .filter((x) => x.id <= day)
        .sort((a, b) => b.id.localeCompare(a.id))[0]?.v ?? []
    );
  }
  SB.macroSummary = (day) => {
    const [kcal, protein] = sum(at(day).map(mealValues)),
      [goal, proteinGoal] = targets(day);
    return { kcal, protein, goal: goal ?? null, proteinGoal: proteinGoal ?? null };
  };

  // The catalog stays outside the per-copy SQL quota. Logged items keep their own measurements.
  let catalog;
  function indexFood(f) {
    const words = [f.title, f.zh, f.description, f.alias, f.code].filter(Boolean);
    f.key = normalize(words.join(' '));
    f.terms = [f.title, f.zh, ...(f.alias || '').split('|')].filter(Boolean).map(normalize);
    return f;
  }
  function foods() {
    if (catalog) return catalog;
    const { foods, products, dishes } = globalThis.SetbookFoods;
    const entries = foods.map(([id, description, v, parts, alias, local, extra]) => {
      const [short, alt] = alias.split('|');
      const zh = (alt || local).split(' ')[0];
      return indexFood({
        id: 'fdc-' + id,
        title: short || description,
        zh,
        description,
        parts,
        v,
        base: 100,
        alias: [...(alt || '').split(' '), ...local.split(' '), extra].join('|'),
        fdc: id,
      });
    });
    const byId = new Map(entries.map((x) => [x.id, x]));
    for (const [id, name, alt, grams, weights, pieces] of dishes) {
      const items = Object.entries(weights).map(([key, qty]) => portion(byId.get('fdc-' + key), qty));
      const parts = pieces
        ? [
            ['serving', grams * pieces],
            ['piece', grams],
          ]
        : [['serving', grams]];
      entries.push(
        indexFood({
          id: 'dish-' + id,
          title: name,
          zh: alt.split(' ')[0],
          alias: alt.split(' ').join('|'),
          v: scale(sum(items.map(itemValues)), 100 / grams),
          base: 100,
          parts,
          items,
          cooked: grams,
        }),
      );
    }
    for (const [code, fdc, name, grams, ...v] of products) {
      entries.push(
        indexFood({ id: 'gtin-' + code, title: name, code, fdc, parts: [['serving', grams]], v, base: 100 }),
      );
    }
    catalog = new Map(entries.map((f) => [f.id, f]));
    return catalog;
  }
  function portion(f, qty = 100, size = 1, measure = 'g') {
    return { ref: f.id, title: f.title, zh: f.zh || '', base: f.base, v: f.v, qty, size, measure };
  }
  const resolveFood = (id) => SB.get('food', id) || foods().get(id);
  function search(query, group = '') {
    const q = normalize(query),
      tokens = q.split(' '),
      code = barcode(q);
    const own = SB.records('food').map((f) => indexFood({ ...f, personal: true }));
    if (!q && !group) {
      const recent = meals()
        .slice(0, 30)
        .flatMap((m) => m.items.map((x) => x.ref));
      return [
        ...new Set([
          ...recent,
          ...own.map((f) => f.id),
          ...[
            168878, 171477, 173424, 173944, 170894, 173904, 175168, 172475, 173180, 170379, 171265, 171688,
          ].map((id) => 'fdc-' + id),
        ]),
      ]
        .map(resolveFood)
        .filter(Boolean)
        .slice(0, 16);
    }
    let list = group === 'mine' ? own : [...own, ...foods().values()];
    if (group === 'recipes') list = list.filter((f) => f.items);
    const found = [];
    for (const f of list) {
      const match = f.code && barcode(f.code) === code;
      if (!match && !tokens.every((term) => f.key.includes(term))) continue;
      const rank =
        (match ? 100 : q && f.terms.includes(q) ? 70 : f.key.startsWith(q) ? 25 : 0) +
        (f.personal ? 15 : 0) +
        (f.zh ? 5 : 0) +
        (f.items ? 2 : 0);
      found.push({ f, rank });
    }
    return found.sort((a, b) => b.rank - a.rank).map((row) => row.f);
  }

  // Read standard quoted CSV, including escaped quotes and newlines inside names.
  function parseCSV(text) {
    if (new TextEncoder().encode(text).length > 1048576)
      throw Error(t('Choose a file up to 1 MiB.', '请选择不超过 1 MiB 的文件。'));
    const rows = [];
    let row = [],
      cell = '',
      quoted = false,
      closed = false;
    text = text.replace(/^\uFEFF/, '') + '\n';
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c !== '"') cell += c;
        else if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else if (c === ',' || c === '\n' || c === '\r') {
        row.push(cell);
        cell = '';
        closed = false;
        if (c !== ',') {
          if (row.length > 1 || row[0]) rows.push(row);
          row = [];
          if (c === '\r' && text[i + 1] === '\n') i++;
        }
      } else if (!closed && !cell && c === '"') quoted = true;
      else if (closed || c === '"') throw Error(t('Check the CSV quotation marks.', '请检查 CSV 引号。'));
      else cell += c;
    }
    if (quoted) throw Error(t('Unclosed quoted CSV field.', 'CSV 引号未闭合。'));
    const expected = [
      'Date',
      'Time',
      'Meal',
      'Name',
      'Servings',
      ...names.map((n, i) => n + ' (' + unit(i) + ')'),
    ];
    if (JSON.stringify(rows.shift()) !== JSON.stringify(expected) || !rows.length)
      throw Error(t('Choose a Morsel Meals CSV with records.', '请选择含记录的 Morsel 餐食 CSV。'));
    return rows.map((row, i) => {
      const [day, time, slot, name, serving, ...data] = row;
      const v = data.map((x) => (x === '' ? null : /^\d+(?:\.\d+)?$/.test(x) ? +x : NaN));
      if (
        row.length !== expected.length ||
        !validDay(day) ||
        !validTime(time) ||
        !slots.includes(slot) ||
        !name.trim() ||
        name.length > 256 ||
        !(+serving > 0 && +serving <= 50000) ||
        // Morsel manual entries may contain calories alone.
        v.some((n, j) => (n == null ? j === 0 : !(n >= 0 && n <= 1000000)))
      )
        throw Error(t('Check Morsel CSV row ', '请检查 Morsel CSV 行 ') + (i + 2));
      // CSV nutrient values already include the servings. The import starts as one aggregate.
      const importKey = JSON.stringify([day, time, slot, name, +serving, ...v]);
      return {
        day,
        time,
        slot,
        name,
        importKey,
        originalServings: +serving,
        items: [{ ref: 'morsel', title: name, v, base: 1, size: 1, qty: 1, measure: 'meal' }],
      };
    });
  }
  function reviewRows(rows, saved) {
    const seen = new Set(saved.map((x) => x.importKey).filter(Boolean));
    const signature = (m) =>
      JSON.stringify([
        m.day,
        m.time,
        m.slot,
        mealName(m),
        ...mealValues(m)
          .slice(0, 4)
          .map((v) => fmt(v, 3)),
      ]);
    const matching = new Set(saved.map(signature));
    return rows.map((m) => {
      const duplicate = seen.has(m.importKey) || matching.has(signature(m));
      seen.add(m.importKey);
      return { m, duplicate, selected: !duplicate };
    });
  }
  function readLabel(s) {
    const text = s
      .normalize('NFKC')
      .replace(/(\d),(?=\d{3}\b)/g, '$1')
      .replace(/(\d),(?=\d)/g, '$1.');
    const read = (re) => text.match(re)?.[1] ?? '';
    const kj = read(/([\d.]+)\s*(?:kj|千焦)/i);
    const kcal =
      read(/([\d.]+)\s*(?:kcal|千卡|大卡)/i) ||
      read(/(?:calories|热量)\s*:?\s*([\d.]+)(?![\d.]|\s*(?:kj|千焦))/i) ||
      (kj ? +(+kj / 4.184).toFixed(1) : '');
    return [
      kcal,
      read(/(?:protein|蛋白质)\s*:?\s*([\d.]+)/i),
      read(/(?:carb(?:ohydrate)?s?|碳水化合物)\s*:?\s*([\d.]+)/i),
      read(/(?:total fat|^\s*fat|(?<!饱和)脂肪)\s*:?\s*([\d.]+)/im),
    ];
  }
  let selectedDay,
    draft,
    custom,
    removedMeal,
    pickIndex = -1,
    filter = '',
    query = '';
  function day() {
    return selectedDay || SB.today();
  }
  function chooseDate(d) {
    if (!validDay(d)) return;
    selectedDay = d === SB.today() ? undefined : d;
    SB.render();
  }
  function missingMacros(v) {
    const missing = [1, 2, 3].filter((i) => v[i] == null).map(label);
    return missing.length
      ? `<small>${t('Missing values', '数据缺失')} · ${missing.join(t(', ', '、'))}</small>`
      : '';
  }
  const amounts = (v) =>
    `<div class="nut-values">${[0, 1, 2, 3]
      .map(
        (i) => `<span>${label(i)}<strong>${fmt(v[i], i ? 1 : 0)} <small>${unit(i)}</small></strong></span>`,
      )
      .join('')}</div>${missingMacros(v)}`;
  function facts(v) {
    return `<details class="nut-facts"><summary>${t('All nutrients', '全部营养成分')}</summary>${names
      .map((_, i) => `<div class="between"><span>${label(i)}</span><b>${fmt(v[i])} ${unit(i)}</b></div>`)
      .join('')}
      <small>${t('A dash means at least one ingredient has no value.', '横线表示至少有一种食材缺少该数值。')}</small></details>`;
  }
  const slotIcons = [
    'M3 17h18M5 20h14M7 14a5 5 0 0 1 10 0M12 3v3M4 6l2 2M20 6l-2 2M3 13h1M20 13h1',
    'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M19 19l-1.5-1.5M5 19l1.5-1.5M19 5l-1.5 1.5',
    'M21 14a9 9 0 0 1-11-11 9 9 0 1 0 11 11ZM17 3v6M14 6h6',
    'M4 7h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 8h1a3 3 0 0 1 0 6h-1M8 2v2M12 2v2M3 22h15',
  ];
  const slotIcon = (slot) =>
    `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${slotIcons[slots.indexOf(slot)]}"/></svg>`;
  const mealName = (m) => m.name || m.items.map(title).join(t(', ', '、'));
  function mealRow(m) {
    const v = mealValues(m);
    return `<div class="nut-log">
      ${button('edit', `<span><b>${h(mealName(m))}</b><small>${h(m.time)} · ${fmt(v[1])} g ${label(1)}${m.importKey ? ' · Morsel' : ''}</small></span><strong>${fmt(v[0], 0)} <small>kcal</small></strong>`, 'nut-log-main', m.id)}
      ${glyph('copy', 'copy', t('Copy meal', '复制餐食'), m.id)}
    </div>`;
  }
  function mealSection(list, slot) {
    const subset = list.filter((m) => m.slot === slot).reverse();
    return `<section class="nut-slot">
      <div class="between"><h3>${slotIcon(slot)}${slotName(slot)}</h3>
      ${button('add', icon('plus', 16) + t('Add', '添加'), 'btn small', slot)}</div>
      ${subset.map(mealRow).join('')}
    </section>`;
  }
  const water = (date) => SB.get('pref', 'water-' + date)?.ml ?? 0;
  // Keep the displayed date even if the diary or its editor stays open past midnight.
  const displayedDay = () => $('day')?.defaultValue || day();
  function summaryCard(v, goals) {
    const remaining = goals[0] ? goals[0] - v[0] : null;
    return `<section class="nut-energy">
      <div class="between"><b>${icon('flame', 18)}${t('Energy', '能量')}</b>
      ${button('goals', icon('target', 15) + t('Targets', '目标'), 'nut-goals')}</div>
      ${goals[0] && v[0] != null ? `<span aria-hidden="true" class="nut-ring" style="--fill:${Math.min(100, (v[0] * 100) / goals[0])}%"><b>${Math.round((v[0] * 100) / goals[0])}%</b></span>` : ''}
      <div class="nut-kcal">${fmt(v[0], 0)}<span>${goals[0] ? '/ ' + fmt(goals[0], 0) + ' ' : ''}kcal</span></div>
      <div class="nut-energy-note">${remaining === null ? t('Logged so far', '当前摄入') : fmt(Math.abs(remaining), 0) + t(remaining >= 0 ? ' kcal left' : ' kcal above target', remaining >= 0 ? ' kcal 剩余' : ' kcal 超出目标')}</div>
      <div class="nut-macros">${[1, 2, 3]
        .map(
          (i) =>
            `<div><div class="between"><span>${label(i)}</span><span><b>${fmt(v[i])}</b>${goals[i] ? ' / ' + fmt(goals[i]) : ''} g</span></div>
          ${goals[i] && v[i] != null ? `<progress value="${v[i]}" max="${goals[i]}"></progress>` : ''}</div>`,
        )
        .join('')}</div>
      ${missingMacros(v)}
    </section>`;
  }
  function lastWeek() {
    const totals = new Map();
    for (const m of SB.records('meal')) totals.set(m.day, (totals.get(m.day) || 0) + mealValues(m)[0]);
    const dates = Array.from({ length: 7 }, (_, i) => SB.shift(day(), i - 6));
    const perDay = dates.map((d) => totals.get(d));
    const known = perDay.filter(Number.isFinite);
    const peak = Math.max(1, ...known);
    const avg = known.length ? known.reduce((a, b) => a + b) / known.length : null;
    return `<section class="panel nut-week">
      <div class="between"><b>${t('Past 7 days', '最近 7 天')}</b><small>${t('Avg.', '均值')} ${fmt(avg, 0)} kcal</small></div>
      <div class="nut-bars">${dates
        .map((d, i) =>
          button(
            'day',
            `<small>${fmt(perDay[i], 0)}</small><span><i style="height:${(100 * (perDay[i] || 0)) / peak}%"></i></span>${SB.date(d, { day: 'numeric' })}`,
            'nut-bar',
            d,
          ),
        )
        .join('')}</div>
      <small>${t('Average includes logged days only.', '平均值仅计算已记录的日期。')}</small></section>`;
  }
  SB.nutrition = () => {
    const list = at(day()),
      v = sum(list.map(mealValues)),
      goals = targets(day());
    const observed = meals().filter((m) => m.day < day() && !list.some((x) => mealName(x) === mealName(m)));
    const recent = [...new Map(observed.reverse().map((m) => [mealName(m), m])).values()]
      .sort((a, b) => b.day.localeCompare(a.day))
      .slice(0, 3);
    return `<div class="nut-wrap">
      <div class="page-head"><h1>${t('Nutrition', '饮食')}</h1>
        <div class="nut-actions">${button('library', icon('book', 17) + t('Foods', '食物库'))}
        ${button('add', icon('plus', 18) + t('Log meal', '记一餐'), 'btn primary')}</div>
      </div>
      <div class="nut-date">
        ${glyph('move', 'chevron-left', t('Previous day', '前一天'), '-1')}
        <input type="date" id="nut-day" aria-label="${t('Diary date', '饮食日期')}" value="${day()}">
        ${glyph('move', 'chevron-right', t('Next day', '后一天'), '1')}
        ${day() !== SB.today() ? button('day', t('Today', '今天'), 'btn ghost small', SB.today()) : ''}
      </div>
      <div class="nut-columns">
        ${summaryCard(v, goals)}
        <div class="nut-journal">
          ${removedMeal ? button('undo', icon('undo', 16) + t('Undo meal deletion', '撤销餐食删除'), 'btn small') : ''}
          <div class="panel nut-diary">
            ${slots.map((slot) => mealSection(list, slot)).join('')}
            ${list.length ? facts(v) : ''}
          </div>
          ${
            recent.length
              ? `<div class="nut-recent"><h3>${t('Have it again', '再吃一次')}</h3>
            ${recent.map((m) => button('copy', `<span>${h(mealName(m))}</span>${icon('copy', 16)}`, 'btn small', m.id)).join('')}</div>`
              : ''
          }
          ${SB.supports('files.open') ? button('import', icon('upload', 16) + t('Import Morsel CSV', '导入 Morsel CSV'), 'btn ghost small') : ''}
        </div>
        <aside class="nut-extras">
          <section class="panel nut-water">
            <div><small>${t('Water', '饮水')}</small><b>${fmt(water(day()), 0)}${goals[4] ? ' / ' + fmt(goals[4], 0) : ''} ml</b></div>
            ${button('water', icon('plus', 15) + '250 ml', 'btn small', '250')}
            ${glyph('water', 'edit', t('Edit water intake', '编辑饮水量'))}
          </section>
          ${lastWeek()}
        </aside>
      </div>
    </div>`;
  };
  SB.afterNutrition = () => {
    $('day').onchange = (e) => chooseDate(e.target.value);
  };
  on('day', chooseDate);
  on('move', (n) => chooseDate(SB.shift(day(), +n)));
  function finish(msg, date) {
    SB.close();
    if (date) chooseDate(date);
    else SB.render();
    SB.toast(msg);
  }
  on('water', async (amount) => {
    const date = displayedDay();
    if (amount) {
      await SB.save('pref', { id: 'water-' + date, ml: water(date) + Number(amount) });
      chooseDate(date);
    } else
      modal(
        t('Water', '饮水'),
        field(SB.date(date) + ' · ml', number('ml', water(date))) +
          button('save-water', t('Save', '保存'), 'btn primary', date),
      );
  });
  on('save-water', async (date) => {
    await SB.save('pref', { id: 'water-' + date, ml: readNumber($('ml')) });
    finish(t('Water updated', '已更新饮水量'), date);
  });
  on('goals', () => {
    const date = displayedDay(),
      v = targets(date);
    modal(
      t('Daily targets', '每日目标'),
      `<p class="muted">${t('Effective from ', '生效日期 ')}${date}${t('. Leave a field blank to remove its target.', '。留空即可移除该项目标。')}</p>
      <div class="nut-grid">${[0, 1, 2, 3, 4].map((i) => field(i === 4 ? t('Water · ml', '饮水 · ml') : label(i) + ' · ' + unit(i), number('g' + i, v[i], 0.1))).join('')}</div>
      ${button('save-goals', t('Save targets', '保存目标'), 'btn primary', date)}`,
    );
  });
  on('save-goals', async (date) => {
    const v = Array.from({ length: 5 }, (_, i) => readNumber($('g' + i), false));
    await SB.save('target', { id: date, v });
    finish(t('Targets saved', '已保存目标'), date);
  });
  function newMeal(d, slot = currentSlot()) {
    return { id: SB.id(), day: d, time: clock(), slot, name: '', items: [] };
  }
  function openMeal(d, slot) {
    draft = newMeal(d, slot || currentSlot());
    pickFood();
  }
  SB.addMeal = (d) => openMeal(d || SB.today());
  on('add', (slot) => openMeal(day(), slot));
  on('edit', (id) => {
    draft = structuredClone(SB.get('meal', id));
    editor();
  });
  on('copy', (id) => {
    const m = SB.get('meal', id);
    draft = { ...newMeal(day(), m.slot), name: m.name, items: structuredClone(m.items) };
    editor();
  });
  function measureName(value) {
    if (value === 'g') return 'g';
    if (value === 'meal') return t('logged meal', '原餐');
    if (value === 'serving') return t('serving', '份');
    if (value === 'piece') return t('piece', '个');
    return value;
  }
  function portionText(x) {
    if (x.measure === 'g') return fmt(x.qty, 2) + ' g';
    return (
      fmt(x.qty, 2) +
      ' × ' +
      measureName(x.measure) +
      (x.measure === 'meal' ? '' : ' · ' + fmt(x.qty * x.size, 2) + ' g')
    );
  }
  function capture() {
    if (!$('name')) return;
    draft.name = $('name').value.trim();
    if (draft.recipe) {
      const current = $('yield').value;
      draft.yield = current && (draft.yield || +current !== mass(draft)) ? current : null;
      draft.servings = $('servings').value;
    } else {
      draft.day = $('date').value;
      draft.time = $('time').value;
      draft.slot = $('slot').value;
    }
  }
  function editor() {
    const m = draft,
      v = mealValues(m);
    const existing = !!SB.get(m.recipe ? 'food' : 'meal', m.id);
    const heading = m.recipe
      ? t('Recipe', '食谱')
      : existing
        ? t('Edit meal', '编辑餐食')
        : t('Log meal', '记一餐');
    const titleInput = field(
      m.recipe ? t('Recipe name', '食谱名称') : t('Meal name · optional', '餐名 · 选填'),
      `<input id="nut-name" maxlength="160" value="${h(m.name)}" placeholder="${h(m.items.map(title).join(t(', ', '、')))}">`,
    );
    const schedule = m.recipe
      ? `<div class="nut-grid">
      ${field(t('Cooked weight · g', '成品重量 · g'), number('yield', m.yield ?? (mass(m) || ''), 0.1))}
      ${field(t('Total servings', '总份数'), number('servings', m.servings ?? 1, 0.01, 1000))}</div>
      <small>${t('Totals below cover the whole recipe. Adjust cooked weight for water gained or lost.', '下方合计为整份食谱的营养。请按烹饪后的实际重量调整。')}</small>`
      : `<div class="nut-schedule">
        ${field(t('Meal', '餐别'), `<select id="nut-slot">${slots.map((s) => option(s, slotName(s), m.slot)).join('')}</select>`)}
        ${field(t('Date', '日期'), `<input type="date" id="nut-date" value="${h(m.day)}">`)}
        ${field(t('Time', '时间'), `<input type="time" id="nut-time" value="${h(m.time)}">`)}
      </div>`;
    modal(
      heading,
      `
      ${schedule}${titleInput}
      ${m.originalServings ? `<small>${t('Morsel totals include the original servings', 'Morsel 总量已包含原始份数')} · ${m.originalServings}</small>` : ''}
      <div class="nut-lines">${m.items
        .map(
          (x, i) =>
            `<div class="nut-log">${button(
              'resize',
              `<span><b>${h(title(x))}</b><small>${h(portionText(x))}</small></span>
          <strong>${fmt(itemValues(x)[0], 0)} <small>kcal</small></strong>`,
              'nut-log-main',
              i,
            )}
          ${glyph('drop', 'minus', t('Remove ingredient', '移除食材'), i)}</div>`,
        )
        .join('')}
      </div>
      ${button('ingredient', icon('plus', 16) + t('Add food', '添加食物'))}
      ${m.items.length ? amounts(v) + facts(v) : ''}
      <div class="nut-actions">
        ${existing ? glyph('delete', 'trash', t('Delete', '删除')) : ''}
        ${
          !m.recipe && m.items.length && !m.items.some((x) => x.measure === 'meal')
            ? button('make-recipe', icon('book', 15) + t('Save as recipe', '另存为食谱'), 'btn small')
            : ''
        }
        ${button('save', m.recipe ? t('Save recipe', '保存食谱') : t('Save meal', '保存餐食'), 'btn primary nut-push')}
      </div>`,
      true,
    );
  }
  on('ingredient', () => {
    capture();
    pickFood();
  });
  on('drop', (key) => {
    capture();
    draft.items.splice(+key, 1);
    editor();
  });
  on('resize', (key) => {
    capture();
    pickIndex = +key;
    const item = draft.items[pickIndex];
    const ref = resolveFood(item.ref);
    // Editing a logged meal must never replace an older value with a changed recipe.
    const unchanged = ref && ref.base === item.base && JSON.stringify(ref.v) === JSON.stringify(item.v);
    const food = unchanged
      ? ref
      : { id: item.ref, title: item.title, zh: item.zh, base: item.base, v: item.v, parts: [] };
    choosePortion(food, item);
  });
  on('delete', async () => {
    if (
      !(await SB.confirm(
        draft.recipe
          ? t('Delete this recipe? Logged meals are unchanged.', '删除食谱？已记录餐食不受影响。')
          : t('Delete this meal?', '删除这餐记录？'),
      ))
    )
      return;
    const old = draft.recipe ? null : SB.get('meal', draft.id);
    await SB.remove(draft.recipe ? 'food' : 'meal', draft.id);
    if (old) removedMeal = old;
    finish(t('Deleted', '已删除'));
  });
  on('undo', async () => {
    if (!removedMeal) return;
    if (SB.get('meal', removedMeal.id)) throw Error(t('Meal already restored.', '该餐食已恢复。'));
    await SB.save('meal', removedMeal);
    const date = removedMeal.day;
    removedMeal = null;
    chooseDate(date);
  });
  function requireItems() {
    if (!draft.items.length) throw Error(t('Add at least one food.', '请先添加食物。'));
  }
  function recipe(name, cooked, servings, id) {
    requireItems();
    if (!name) throw Error(t('Give the recipe a name.', '请填写食谱名称。'));
    return {
      id,
      title: name,
      items: draft.items,
      cooked,
      servings,
      base: 100,
      parts: [['serving', cooked / servings]],
      v: scale(mealValues(draft), 100 / cooked),
    };
  }
  on('save', async () => {
    capture();
    requireItems();
    if (draft.recipe) {
      const food = recipe(draft.name, readNumber($('yield')), readNumber($('servings')), draft.id);
      await SB.save('food', food);
      finish(t('Recipe saved', '已保存食谱'));
    } else {
      if (!validDay(draft.day) || !validTime(draft.time))
        throw Error(t('Check the date and time.', '请检查日期和时间。'));
      await SB.save('meal', draft);
      finish(t('Meal saved', '已保存餐食'), draft.day);
    }
  });
  on('make-recipe', () => {
    capture();
    modal(
      t('Save as recipe', '另存为食谱'),
      field(
        t('Recipe name', '食谱名称'),
        `<input id="nut-recipe-name" value="${h(draft.name)}" maxlength="120">`,
      ) +
        field(t('Cooked weight · g', '成品重量 · g'), number('yield', mass(draft), 0.1)) +
        field(t('Total servings', '总份数'), number('servings', 1, 0.01, 1000)) +
        `<small>${t('This saves a reusable recipe. The meal stays open for review.', '保存可复用的食谱，当前餐食仍需单独保存。')}</small>
      <div class="nut-actions">${button('back', t('Back', '返回'))}${button('store-recipe', t('Save recipe', '保存食谱'), 'btn primary nut-push')}</div>`,
    );
  });
  on('store-recipe', async () => {
    const f = recipe(
      $('recipe-name').value.trim(),
      readNumber($('yield')),
      readNumber($('servings')),
      SB.id(),
    );
    await SB.save('food', f);
    editor();
    SB.toast(t('Recipe saved', '已保存食谱'));
  });
  on('back', () => (draft ? editor() : showPicker()));
  on('library', () => {
    draft = null;
    pickFood();
  });
  on('new-recipe', () => {
    draft = { recipe: true, id: SB.id(), name: '', items: [] };
    pickFood();
  });
  on('edit-food', (id) => {
    const f = structuredClone(SB.get('food', id));
    if (!f.items) customFood(f);
    else {
      draft = { recipe: true, id, name: f.title, items: f.items, servings: f.servings, yield: f.cooked };
      editor();
    }
  });

  function pickFood() {
    filter = '';
    query = '';
    pickIndex = -1;
    showPicker();
  }
  function showPicker() {
    modal(
      draft ? t('Add food', '添加食物') : t('Food library', '食物库'),
      `
      <div class="nut-actions nut-find">
        ${draft && (draft.items.length || draft.recipe) ? glyph('back', 'chevron-left', t('Back', '返回')) : ''}
        <label class="nut-search">${icon('search', 17)}
          <input id="nut-search" type="search" autocomplete="off" maxlength="120" value="${h(query)}"
            aria-label="${t('Search foods, recipes or barcodes', '搜索食物、食谱或条码')}" placeholder="${t('Food or code', '食物或条码')}"></label>
        <button type="button" data-action="nut-custom" class="btn small" aria-label="${t('New food', '新建食物')}">${icon('plus', 16)}${t('New', '新建')}</button>
      </div>
      <div class="nut-actions">
        ${[
          ['', t('All', '全部')],
          ['recipes', t('Recipes', '食谱')],
          ['mine', t('My foods', '我的食物')],
        ]
          .map(([key, text]) => button('filter', text, 'chip' + (filter === key ? ' active' : ''), key))
          .join('')}
        ${draft ? '' : button('new-recipe', t('New recipe', '新建食谱'), 'btn ghost small nut-push')}
      </div>
      <div id="nut-results" class="nut-results"></div>
      <small>${t('USDA FoodData Central · SR Legacy 2018 and Branded 04/2025 · CC0. Dish recipes are estimates.', 'USDA FoodData Central · SR Legacy 2018 和 Branded 2025.04 · CC0。菜谱为估算值。')}</small>`,
      true,
    );
    const el = $('search');
    el.oninput = () => {
      query = el.value;
      results();
    };
    el.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        $('results').querySelector('button')?.click();
      }
    };
    results();
    if (window.matchMedia('(pointer:fine)').matches) {
      el.focus();
      el.select();
    }
  }
  function results() {
    const found = search(query, filter);
    const markup = found
      .slice(0, 60)
      .map((f) => {
        const description = f.items
          ? t('Recipe', '食谱')
          : f.code
            ? f.code
            : f.fdc
              ? 'USDA'
              : t('My food', '我的食物');
        return `<div class="nut-log">
        ${button('pick', `<span><b>${h(title(f))}</b><small>${h(description)} · ${fmt((f.v[0] * 100) / f.base, 0)} kcal / 100 g · ${fmt((f.v[1] * 100) / f.base)} g ${label(1)}</small></span>${icon('chevron-right', 15)}`, 'nut-log-main', f.id)}
        ${!draft && SB.get('food', f.id) ? glyph('edit-food', 'edit', t('Edit', '编辑'), f.id) : ''}</div>`;
      })
      .join('');
    $('results').innerHTML =
      (query.trim() || filter ? '' : `<div class="eyebrow">${t('Recent & common', '最近与常用')}</div>`) +
      (markup ||
        `<div class="empty">${t('No matches. Try a shorter name or create a food.', '未找到匹配，试试更短的名称或新建食物。')}
        ${button('custom', t('Add this food', '添加这个食物'), 'btn small')}</div>`) +
      (found.length > 60
        ? `<small>${t('Showing 60 results. Refine your search.', '显示前 60 项，请缩小搜索范围。')}</small>`
        : '');
    $('results').scrollTop = 0;
  }
  on('filter', (key) => {
    filter = key;
    showPicker();
  });
  on('pick', (id) => choosePortion(resolveFood(id)));
  on('picker', () => (pickIndex >= 0 ? editor() : showPicker()));
  let serving, choices;
  function choosePortion(f, item) {
    serving = f;
    const aggregate = f.id === 'morsel';
    choices = aggregate ? [['meal', 1]] : [['g', 1], ...f.parts];
    if (item && !choices.some((x) => x[0] === item.measure && x[1] === item.size))
      choices.push([item.measure, item.size]);
    const initial = item
      ? choices.findIndex((x) => x[0] === item.measure && x[1] === item.size)
      : f.items || f.code || f.personal || SB.get('food', f.id)
        ? Math.min(1, choices.length - 1)
        : 0;
    const quantity = item?.qty ?? (initial === 0 && !aggregate ? 100 : 1);
    const description = f.items
      ? `<details class="nut-facts"><summary>${t('Recipe ingredients', '食谱配料')} · ${fmt(f.cooked)} g</summary>
      ${f.items.map((x) => `<div class="between"><span>${h(title(x))}</span><b>${h(portionText(x))}</b></div>`).join('')}
      ${f.id.startsWith('dish-') ? `<small>${t('Example recipe. Cooking oil and portion sizes vary.', '示例配方，实际烹饪用油和份量可能不同。')}</small>` : ''}</details>`
      : f.fdc
        ? `<small>USDA FDC #${h(f.fdc)} · ${h(f.description || f.code)}</small>`
        : '';
    modal(
      t('Portion', '份量'),
      `
      <h3>${h(title(f))}</h3>${description}
      <div class="nut-grid nut-portion">
        ${field(t('Amount', '数量'), number('qty', quantity, 0.001, 50000))}
        ${field(t('Unit', '单位'), `<select id="nut-unit">${choices.map(([name, grams], i) => option(i, measureName(name) + (name === 'g' || aggregate ? '' : ' · ' + fmt(grams, 2) + ' g'), initial)).join('')}</select>`)}
      </div>
      <div id="nut-preview"></div>
      <div class="nut-actions">${button('picker', t('Back', '返回'))}
        ${button('use', pickIndex >= 0 ? t('Update', '更新') : draft?.recipe ? t('Add to recipe', '添加至食谱') : t('Add to meal', '添加至餐食'), 'btn primary nut-push')}</div>`,
    );
    const input = $('qty'),
      select = $('unit');
    const shortcuts = document.createElement('div');
    shortcuts.className = 'nut-actions nut-presets';
    $('preview').before(shortcuts);
    function preview() {
      const qty = input.valueAsNumber,
        size = choices[+select.value][1];
      for (const button of shortcuts.children) {
        const selected = Number(button.dataset.amount) === qty;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
      }
      const v = scale(f.v, (qty * size) / f.base);
      $('preview').innerHTML =
        qty > 0 && input.validity.valid
          ? (aggregate || choices[+select.value][0] === 'g'
              ? ''
              : `<p class="muted">${fmt(qty * size, 2)} g</p>`) +
            amounts(v) +
            facts(v)
          : '';
    }
    input.oninput = preview;
    function presets() {
      const grams = choices[+select.value][0] === 'g';
      shortcuts.replaceChildren(
        ...(grams ? [50, 100, 150, 200, 250] : [0.5, 1, 1.5, 2, 3]).map((amount) => {
          const button = document.createElement('button');
          button.className = 'chip';
          button.type = 'button';
          button.dataset.amount = amount;
          button.textContent = amount + (grams ? ' g' : ' ×');
          button.onclick = () => {
            input.value = amount;
            preview();
          };
          return button;
        }),
      );
    }
    presets();
    select.onchange = () => {
      input.value = select.value === '0' ? 100 : 1;
      presets();
      preview();
    };
    input.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('unit').closest('.nut-modal').querySelector('[data-action="nut-use"]').click();
      }
    };
    preview();
    if (window.matchMedia('(pointer:fine)').matches) {
      input.focus();
      input.select();
    }
  }
  on('use', () => {
    const [name, grams] = choices[+$('unit').value],
      qty = readNumber($('qty'));
    if (qty * grams > 50000) throw Error(t('Choose a smaller portion.', '请减小份量。'));
    const item = portion(serving, qty, grams, name);
    if (!draft) draft = newMeal(day());
    if (pickIndex >= 0) draft.items[pickIndex] = item;
    else {
      if (draft.items.length >= 40)
        throw Error(t('A meal supports up to 40 ingredients.', '一餐最多支持 40 种食物。'));
      draft.items.push(item);
    }
    pickIndex = -1;
    editor();
  });
  function customFood(f) {
    custom = f;
    const had = !!SB.get('food', f.id);
    const ocr = SB.supports('images.extractText');
    const phone = ocr && !!cove.ui.getContext().phone;
    const nutrientField = (i) => field(label(i) + ' · ' + unit(i), number('n' + i, f.v[i], 0, 1000000));
    modal(
      had ? t('Edit food', '编辑食物') : t('New food', '新建食物'),
      `
      ${field(t('Food name', '食物名称'), `<input id="nut-title" maxlength="120" value="${h(f.title)}">`)}
      <div class="nut-grid">
        ${field(t('Barcode · optional', '条码 · 选填'), `<input inputmode="numeric" maxlength="14" id="nut-code" value="${h(f.code)}">`)}
        ${field(t('Label serving · g', '标签每份重量 · g'), number('base', f.base, 0.01))}
      </div>
      <details class="nut-facts">
        <summary>${t('Read nutrition label', '读取营养成分表')}</summary>
        <p class="muted">${t('Paste one column. Check the grams per serving and all four amounts before saving.', '粘贴一列营养数据，保存前请核对标签每份重量及四项数值。')}</p>
        <textarea rows="4" id="nut-label" aria-label="${t('Nutrition label text', '营养成分表文本')}" maxlength="8192"></textarea>
        ${phone ? `<input id="nut-image" type="file" accept="image/jpeg,image/png,image/webp" aria-label="${t('Label photo', '营养标签照片')}">` : ''}
        <div class="nut-actions">
          ${ocr ? button('ocr', icon('image', 16) + t('Local OCR', '本地文字识别'), 'btn small') : ''}
          ${button('parse', t('Fill from text', '按文本填入'), 'btn small')}
        </div>
        <p id="nut-ocr-note" role="status"></p>
      </details>
      <div class="nut-grid">${[0, 1, 2, 3].map(nutrientField).join('')}</div>
      <details class="nut-facts"><summary>${t('More nutrients · optional', '更多营养成分 · 选填')}</summary>
        <div class="nut-grid">${names
          .slice(4)
          .map((_, i) => nutrientField(i + 4))
          .join('')}</div></details>
      <div class="nut-actions">
        ${button('picker', t('Back', '返回'))}
        ${had ? glyph('delete-food', 'trash', t('Delete food', '删除食物')) : ''}
        ${button('save-food', draft ? t('Save and use', '保存并使用') : t('Save food', '保存食物'), 'btn primary nut-push')}
      </div>`,
    );
  }
  on('custom', () => {
    const code = /^\d{6,14}$/.test(query.trim()) ? query.trim() : '';
    customFood({ id: SB.id(), title: code ? '' : query.trim(), code, v: [], base: 100 });
  });
  on('parse', () => {
    const values = readLabel($('label').value);
    values.forEach((n, i) => {
      $('n' + i).value = n;
    });
    $('ocr-note').textContent = values.every((n) => n !== '' && Number.isFinite(+n))
      ? t('Review all four amounts and the label serving size.', '请核对四项数值和标签每份重量。')
      : t('Some values are missing. Check the label and fill them in.', '部分数据缺失，请对照标签补填。');
  });
  on('ocr', async () => {
    const input = $('label'),
      before = input.value;
    let options;
    if ($('image')) {
      const file = $('image').files[0];
      if (!file || file.size > 16 * 1024 * 1024)
        throw Error(t('Choose a label photo up to 16 MiB.', '请选择不超过 16 MiB 的标签照片。'));
      const image = await createImageBitmap(file);
      try {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(1, 1600 / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        options = { image: canvas.toDataURL('image/jpeg', 0.8) };
      } finally {
        image.close();
      }
    }
    if ($('label') !== input) return;
    const result = await cove.images.extractText(options);
    if (!result || $('label') !== input || input.value !== before) return;
    input.value = result.text.slice(0, 8192);
    $('ocr-note').textContent = t(
      'Check the text, then fill from one column.',
      '请核对文本后，选用一列数据填入。',
    );
  });
  on('delete-food', async () => {
    if (
      !(await SB.confirm(
        t('Remove this food? Existing meals keep their values.', '删除此食物？已记录餐食的营养数据将保留。'),
      ))
    )
      return;
    await SB.remove('food', custom.id);
    showPicker();
  });
  on('save-food', async () => {
    const title = $('title').value.trim(),
      code = $('code').value.trim(),
      base = readNumber($('base'));
    if (!title) throw Error(t('Add the name of the food.', '请填写食物名称。'));
    if (code && !/^\d{6,14}$/.test(code))
      throw Error(t('Use 6–14 digits for the barcode.', '条码需为 6 至 14 位数字。'));
    if (code && SB.records('food').some((f) => f.id !== custom.id && barcode(f.code || '') === barcode(code)))
      throw Error(t('This barcode is already in My foods.', '我的食物中已有该条码。'));
    const v = names.map((_, i) => readNumber($('n' + i), i < 4));
    const f = { id: custom.id, title, code, base, v, parts: [['serving', base]] };
    await SB.save('food', f);
    if (draft) choosePortion(f);
    else {
      filter = 'mine';
      query = '';
      showPicker();
    }
  });

  let review,
    page = 0;
  const pageSize = 25;
  on('import', async () => {
    const file = await cove.files.open();
    if (!file) return;
    review = reviewRows(parseCSV(file.text), SB.records('meal'));
    page = 0;
    importPage();
  });
  function importPage() {
    const start = page * pageSize,
      total = Math.ceil(review.length / pageSize);
    const rows = review.slice(start, start + pageSize);
    const n = review.filter((x) => x.duplicate).length;
    modal(
      t('Review Morsel meals', '核对 Morsel 餐食'),
      `
      <p class="muted">${review.length}${t(' meals. Possible duplicates start unchecked', ' 餐，可能重复的记录默认不勾选')} · ${n}</p>
      <div class="nut-actions">
        ${button('select', t('New only', '仅新记录'), 'btn small', 'new')}${button('select', t('Clear', '清空选择'), 'btn ghost small')}
        <span class="nut-push">${page + 1} / ${total}</span>
        ${page ? glyph('page', 'chevron-left', t('Previous', '上一页'), -1) : ''}
        ${page + 1 < total ? glyph('page', 'chevron-right', t('Next', '下一页'), 1) : ''}
      </div>
      <div class="nut-results" id="nut-import-rows">${rows
        .map(
          ({ m, selected, duplicate }, i) =>
            `<label class="nut-review"><input type="checkbox" data-row="${i + start}" ${selected ? 'checked' : ''}>
        <span>${duplicate ? '<small>' + t('Possible duplicate', '可能重复') + '</small>' : ''}
          ${h(m.name)}<small>${h(m.day + ' ' + m.time)} · ${slotName(m.slot)}</small>${missingMacros(m.items[0].v)}</span><b>${fmt(m.items[0].v[0], 0)} kcal</b></label>`,
        )
        .join('')}
      </div>
      <div class="nut-actions"><span id="nut-count"></span>${button('apply', t('Import selected', '导入所选'), 'btn primary nut-push')}</div>`,
      true,
    );
    function refreshCount() {
      const count = review.filter((x) => x.selected).length;
      $('count').textContent = count + t(' selected', ' 项已选择');
      $('count').nextElementSibling.disabled = count === 0;
    }
    $('import-rows').onchange = (e) => {
      review[+e.target.dataset.row].selected = e.target.checked;
      refreshCount();
    };
    refreshCount();
  }
  on('select', (key) => {
    review.forEach((row) => {
      row.selected = key === 'new' && !row.duplicate;
    });
    importPage();
  });
  on('page', (key) => {
    page += +key;
    importPage();
  });
  on('apply', async () => {
    const chosen = review.filter((x) => x.selected);
    if (
      chosen.some((x) => x.duplicate) &&
      !(await SB.confirm(
        t(
          'Import the selected possible duplicates as separate entries?',
          '确认将所选可能重复餐食作为单独记录导入？',
        ),
      ))
    )
      return;
    if (!chosen.length) return;
    const target = $('count');
    let imported = 0;
    target
      .closest('.nut-modal')
      .querySelectorAll('button,input')
      .forEach((el) => {
        el.disabled = true;
      });
    try {
      for (let start = 0; start < chosen.length && target.isConnected; start += 40) {
        const slice = chosen.slice(start, start + 40);
        await SB.batch(
          slice.map(({ m }) => {
            const id = SB.id();
            return { type: 'meal', id, value: { id, ...m } };
          }),
        );
        slice.forEach((x) => {
          x.selected = false;
          x.duplicate = true;
        });
        imported += slice.length;
        target.textContent = imported + ' / ' + chosen.length;
      }
    } catch (e) {
      if (target.isConnected) importPage();
      throw e;
    } finally {
      if (imported && !target.isConnected) SB.render();
    }
    if (target.isConnected) {
      finish(t('Imported meals', '已导入餐食') + ' · ' + imported, chosen[0].m.day);
    }
  });

  if (typeof module !== 'undefined')
    module.exports = {
      parseCSV,
      reviewRows,
      readLabel,
      search,
      portion,
      mealValues,
      itemValues,
      sum,
      foods,
      validDay,
    };
})();
