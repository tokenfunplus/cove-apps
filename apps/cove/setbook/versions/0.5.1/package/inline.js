'use strict';

(() => {
  const el = (q) => document.querySelector(q);
  const modes = new Set(['weight', 'body', 'assisted', 'time', 'distance']);
  let zh = navigator.language.startsWith('zh'),
    unit = 'kg',
    index = 0,
    records = [],
    draft = '';
  const tr = (en, cn) => (zh ? cn : en);
  const can = (method) => !!window.cove?.supports?.(method);
  const amount = (kg) => +(kg * (unit === 'kg' ? 1 : 2.20462262185)).toFixed(2);
  const text = (tag, s) => {
    const node = document.createElement(tag);
    node.textContent = s;
    return node;
  };
  const validNumber = (n) => Number.isFinite(n) && n >= 0;
  const validName = (s) => typeof s === 'string' && s.trim().length > 0 && s.length <= 400;
  function parse(item) {
    const s = JSON.parse(item.content);
    if (
      s.format !== 'setbook/1' ||
      !validName(s.title) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(s.day) ||
      !validNumber(s.minutes) ||
      !validNumber(s.volumeKg) ||
      !Array.isArray(s.items) ||
      !s.items.length
    )
      throw Error('Invalid workout');
    let counted = 0;
    for (const row of s.items) {
      if (
        !validName(row.name) ||
        !validName(row.zh) ||
        !modes.has(row.mode) ||
        !Array.isArray(row.sets) ||
        !row.sets.length
      )
        throw Error('Invalid exercise');
      for (const v of row.sets) {
        const timed = row.mode === 'time' || row.mode === 'distance';
        if (
          !validNumber(timed ? v.seconds : v.reps) ||
          (row.mode === 'distance' && !validNumber(v.km)) ||
          (v.kg != null && !validNumber(v.kg))
        )
          throw Error('Invalid set');
        counted++;
      }
    }
    if (s.workSets !== counted) throw Error('Incomplete workout');
    return s;
  }
  function template(s) {
    const lines = ['Exercise\tSets\tReps\tKg\tSeconds\tKm\tType'];
    for (const row of s.items) {
      const clean = row.name
        .normalize('NFKC')
        .replace(/[\r\n\t;]+/g, ' ')
        .trim();
      // Keep the order of changing loads, reps and timed intervals intact.
      const groups = [];
      for (const v of row.sets) {
        const values = [v.reps, v.kg, v.seconds, v.km].map((n) => (validNumber(n) ? n : ''));
        const fields = [...values, v.drop ? 'drop' : 'work'].join('\t');
        if (groups.at(-1)?.fields === fields && groups.at(-1).count < 50) groups.at(-1).count++;
        else groups.push({ fields, count: 1 });
      }
      for (const g of groups) lines.push([clean, g.count, g.fields].join('\t'));
    }
    return lines.join('\n');
  }
  function setText(v, mode) {
    const prefix = v.drop ? tr('Drop ', '递减 ') : '';
    if (mode === 'time' || mode === 'distance') {
      const time = Math.floor(v.seconds / 60) + ':' + String(v.seconds % 60).padStart(2, '0');
      return prefix + (mode === 'distance' ? v.km + ' km · ' : '') + time;
    }
    const load =
      v.kg == null
        ? ''
        : (mode === 'assisted' ? tr('Assist ', '辅助 ') : '') + amount(v.kg) + ' ' + unit + ' × ';
    return prefix + load + v.reps + (v.kg == null ? tr(' reps', ' 次') : '');
  }
  function render() {
    const s = records[index];
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    el('#lang').textContent = tr('中文', 'EN');
    el('#message').textContent = '';
    if (!s) {
      el('#message').textContent = tr('This saved workout is unavailable.', '无法读取这份训练快照。');
      el('#entry').hidden = true;
      return;
    }
    el('#entry').hidden = false;
    el('#unit').hidden = false;
    el('#unit').textContent = unit;
    el('#unit').ariaLabel = tr('Switch weight unit', '切换重量单位');
    el('#pager').hidden = records.length === 1;
    el('#count').textContent = index + 1 + ' / ' + records.length;
    el('#prev').disabled = index === 0;
    el('#next').disabled = index === records.length - 1;
    el('#prev').ariaLabel = tr('Previous workout', '上次训练');
    el('#next').ariaLabel = tr('Next workout', '下次训练');
    el('time').textContent = s.day;
    el('h1').textContent = s.title;
    const stats = [
      [s.minutes, tr('Minutes', '分钟')],
      [s.workSets, tr('Work sets', '正式组')],
      [amount(s.volumeKg).toLocaleString(zh ? 'zh-CN' : 'en-US'), tr('Volume', '容量') + ' · ' + unit],
    ];
    el('#figures').replaceChildren(
      ...stats.map(([n, label]) => {
        const node = document.createElement('div');
        node.append(text('b', n), text('small', label));
        return node;
      }),
    );
    el('#exercises').replaceChildren(
      ...s.items.map((row) => {
        const node = document.createElement('article');
        node.append(
          text('b', zh ? row.zh : row.name),
          text('span', row.sets.map((v) => setText(v, row.mode)).join(' · ')),
        );
        return node;
      }),
    );
    el('#saved').textContent = tr('Saved workout', '已分享的训练');
    const source = template(s);
    const fits = new TextEncoder().encode(source).length <= 4096;
    draft = fits && can('ui.openPanelWithDraft') ? source : '';
    el('#open').hidden = !draft && !can('ui.openPanel');
    el('#open').textContent = draft
      ? tr('Use as template →', '用作模板 →')
      : tr('Open Setbook →', '打开 Setbook →');
    if (!fits)
      el('#message').textContent = tr(
        'This workout exceeds the template transfer limit.',
        '此训练超过模板传递上限。',
      );
  }
  el('#unit').onclick = () => {
    unit = unit === 'kg' ? 'lb' : 'kg';
    render();
  };
  el('#lang').onclick = () => {
    zh = !zh;
    render();
  };
  el('#prev').onclick = () => {
    if (index > 0) {
      index--;
      render();
      el('#exercises').scrollTop = 0;
    }
  };
  el('#next').onclick = () => {
    if (index + 1 < records.length) {
      index++;
      render();
      el('#exercises').scrollTop = 0;
    }
  };
  el('#open').onclick = async () => {
    el('#open').disabled = true;
    try {
      if (draft) await cove.ui.openPanelWithDraft(draft);
      else await cove.ui.openPanel();
    } catch {
      el('#message').textContent = tr('Could not open the panel. Try again.', '无法打开侧栏，请重试。');
    } finally {
      el('#open').disabled = false;
    }
  };
  async function boot() {
    await cove.ready;
    const snapshot = cove.ui.getContext().snapshot;
    records = snapshot.items.map(parse);
    zh = records[0]?.language === 'zh';
    render();
    if (can('ui.setInlineHeight')) {
      let last = 0;
      new ResizeObserver(() => {
        const height = Math.min(600, Math.max(120, Math.ceil(el('main').offsetHeight)));
        if (last === height) return;
        last = height;
        cove.ui.setInlineHeight(height).catch(() => {});
      }).observe(el('main'));
    }
  }
  boot().catch(() => {
    records = [];
    render();
  });
})();
