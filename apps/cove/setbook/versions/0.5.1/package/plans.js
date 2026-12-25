(() => {
  'use strict';
  const { t, h, icon, $, id, exName, exercise } = SB;
  const on = (action, handler) => SB.on('pl-' + action, handler);
  const button = (action, label, symbol, key = '', cls = 'btn', attrs = '') =>
    `<button type="button" class="${cls}" data-action="pl-${action}" data-key="${h(key)}" ${attrs}>${symbol ? icon(symbol, 17) : ''}${label}</button>`;
  const tool = (action, title, symbol, key = '', disabled = false) =>
    button(
      action,
      '',
      symbol,
      key,
      'icon-btn pl-tool',
      `title="${h(title)}" aria-label="${h(title)}" ${disabled ? 'disabled' : ''}`,
    );
  const option = (value, label, selected) =>
    `<option value="${h(value)}"${String(value) === String(selected) ? ' selected' : ''}>${h(label)}</option>`;
  const options = (labels, selected) =>
    Object.keys(labels)
      .map((k) => option(k, t(...labels[k]), selected))
      .join('');
  const eachDay = () =>
    t(
      ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    );
  const dayLabel = (plan, day, index) =>
    plan.mode === 'weekly' ? eachDay()[day.weekday] : t('Day ', '第 ') + (index + 1) + t('', ' 天');
  const restDay = () => t('Rest', '休息');
  const count = (n) => t(n + (n === 1 ? ' exercise' : ' exercises'), n + ' 个动作');
  const active = () => SB.get('pref', 'active');
  const recentSessions = () =>
    [...SB.records('session')].sort((a, b) => b.day.localeCompare(a.day) || b.started - a.started);
  const resolvePlan = (key) => SB.get('plan', key) || templates().find((p) => p.id === key);
  const metric = (mode) => mode === 'time' || mode === 'distance';
  const pair = (a, b) => a + (b && b !== a ? '–' + b : '');
  const caption = (item) => {
    const mode = exercise(item.exerciseId)?.mode;
    const target = metric(mode)
      ? (item.km ? item.km + ' km · ' : '') + item.seconds + ' s'
      : pair(item.reps, item.maxReps);
    const kind = item.kind === 'drop' ? t('Drop set · ', '递减组 · ') : '';
    return `${kind}${item.sets} × ${target}${item.kg != null ? ' · ' + SB.kg(item.kg) + ' ' + SB.unit : ''}`;
  };
  const defaultRest = 90;
  function prescription(exerciseId, sets, target, maxReps, rest = defaultRest, km) {
    const mode = exercise(exerciseId)?.mode;
    const base = { exerciseId, sets: sets ?? (mode === 'distance' ? 1 : 3), kg: null, rest };
    if (metric(mode))
      return {
        ...base,
        reps: 0,
        seconds: target ?? (mode === 'distance' ? 600 : 30),
        ...(mode === 'distance' ? { km: km ?? 1 } : {}),
      };
    return { ...base, reps: target ?? 8, ...(maxReps ? { maxReps } : {}) };
  }

  // Day numbers are ISO weekdays for weekly plans. Cycle plans follow the listed order.
  const catalog = (() => {
    const d = (weekday, en, zh, ...items) => ({
      name: [en, zh],
      weekday: weekday % 7,
      items,
    });
    const off = () => d(0, 'Rest', '休息');
    const plan = (key, en, zh, mode, ...days) => ({
      id: 'starter-' + key,
      name: [en, zh],
      mode,
      days: days.map((day, i) => ({ ...day, id: key + '-' + i })),
    });
    return [
      plan(
        'full',
        'Dumbbell foundations',
        '哑铃全身基础',
        'cycle',
        d(
          1,
          'Full body A',
          '全身 A',
          ['goblet', 3, 8, 10],
          ['db-bench', 3, 8, 10],
          ['one-row', 3, 10],
          ['db-rdl', 2, 10],
          ['plank', 2, 30, null, 45],
        ),
        off(),
        d(
          3,
          'Full body B',
          '全身 B',
          ['db-reverse', 2, 8],
          ['db-press', 3, 8, 10],
          ['db-row', 3, 10],
          ['bridge', 3, 12],
          ['dead-bug', 2, 10],
        ),
        off(),
      ),
      plan(
        'home',
        'No equipment',
        '徒手居家',
        'weekly',
        d(
          1,
          'Squat & push',
          '蹲与推',
          ['chair-squat', 2, 10],
          ['wall-pushup', 2, 10],
          ['bridge', 2, 12],
          ['bird-dog', 2, 8],
        ),
        d(
          3,
          'Balance & core',
          '平衡与核心',
          ['reverse-lunge', 2, 8],
          ['body-calf', 2, 12],
          ['dead-bug', 2, 8],
          ['plank', 2, 20],
        ),
        d(
          5,
          'Full body',
          '全身训练',
          ['air-squat', 2, 10],
          ['knee-pushup', 2, 8],
          ['bridge', 2, 10],
          ['side-plank', 2, 15],
        ),
      ),
      plan(
        'ppl',
        'Push / pull / legs',
        '推拉腿三分化',
        'cycle',
        d(
          1,
          'Push',
          '推',
          ['bench', 3, 6, 8, 120],
          ['db-incline', 3, 8, 10],
          ['db-press', 3, 8],
          ['lateral', 3, 12, 15, 60],
          ['pushdown', 3, 12],
        ),
        d(
          2,
          'Pull',
          '拉',
          ['pulldown', 3, 8, 10],
          ['row', 3, 8],
          ['seated-row', 3, 10],
          ['face-pull', 3, 12],
          ['curl', 3, 10],
        ),
        d(
          3,
          'Legs',
          '腿',
          ['squat', 3, 6, 8, 120],
          ['rdl', 3, 8],
          ['leg-press', 3, 10],
          ['leg-curl', 3, 10],
          ['calf', 3, 15],
        ),
        off(),
      ),
      plan(
        'split',
        'Upper / lower',
        '上下肢四练',
        'weekly',
        d(
          1,
          'Upper A',
          '上肢 A',
          ['bench', 3, 8],
          ['row', 3, 8],
          ['db-press', 3, 10],
          ['pulldown', 3, 10],
          ['pushdown', 2, 12],
        ),
        d(
          2,
          'Lower A',
          '下肢 A',
          ['squat', 3, 8],
          ['rdl', 3, 8],
          ['leg-extension', 2, 12],
          ['body-calf', 3, 12],
          ['plank', 2, 30],
        ),
        d(
          4,
          'Upper B',
          '上肢 B',
          ['db-incline', 3, 10],
          ['seated-row', 3, 10],
          ['lateral', 2, 12],
          ['face-pull', 2, 12],
          ['curl', 2, 10],
        ),
        d(
          5,
          'Lower B',
          '下肢 B',
          ['deadlift', 3, 5, null, 150],
          ['leg-press', 3, 10],
          ['thrust', 3, 10],
          ['leg-curl', 2, 12],
          ['crunch', 3, 12],
        ),
      ),
      plan(
        'strength',
        'Barbell strength',
        '杠铃力量',
        'weekly',
        d(1, 'Squat day', '深蹲日', ['squat', 3, 5, null, 180], ['bench', 3, 6, null, 120], ['row', 3, 8]),
        d(
          3,
          'Press day',
          '推举日',
          ['overhead', 3, 5, null, 120],
          ['front-squat', 3, 6, null, 120],
          ['rdl', 3, 8],
        ),
        d(
          5,
          'Deadlift day',
          '硬拉日',
          ['deadlift', 3, 5, null, 180],
          ['close-bench', 3, 8, null, 120],
          ['row', 3, 8],
        ),
      ),
      plan(
        'bands',
        'Resistance bands',
        '弹力带全身',
        'cycle',
        d(
          1,
          'Band circuit A',
          '弹力带 A',
          ['air-squat', 3, 12],
          ['band-press', 3, 10],
          ['band-row', 3, 10],
          ['band-walk', 2, 12],
        ),
        off(),
        d(
          3,
          'Band circuit B',
          '弹力带 B',
          ['band-bridge', 3, 12],
          ['band-overhead', 3, 10],
          ['band-apart', 3, 12],
          ['band-curl', 2, 10],
        ),
        off(),
      ),
      plan(
        'machines',
        'Machines only',
        '固定器械',
        'weekly',
        d(
          2,
          'Machine A',
          '器械 A',
          ['leg-press', 3, 10],
          ['chest-press', 3, 10],
          ['machine-row', 3, 10],
          ['machine-crunch', 2, 12],
        ),
        d(
          5,
          'Machine B',
          '器械 B',
          ['leg-curl', 3, 10],
          ['machine-press', 3, 10],
          ['machine-pulldown', 3, 10],
          ['seated-calf', 2, 12],
        ),
      ),
      plan(
        'move',
        'Walk & strengthen',
        '健走与力量',
        'weekly',
        d(1, 'Steady walk', '轻松健走', ['walk', 1, 1200, null, 0, 1.5]),
        d(
          3,
          'Home strength',
          '居家力量',
          ['chair-squat', 2, 10],
          ['wall-pushup', 2, 10],
          ['bridge', 2, 10],
          ['dead-bug', 2, 8],
        ),
        d(6, 'Long walk', '长距离健走', ['walk', 1, 1800, null, 0, 2]),
      ),
    ];
  })();
  function templates() {
    return catalog.map((plan) => ({
      ...plan,
      name: t(...plan.name),
      days: plan.days.map((day) => ({
        ...day,
        name: t(...day.name),
        items: day.items.map((args) => prescription(...args)),
      })),
    }));
  }

  function schedule(plan) {
    const days = plan.days.filter((d) => d.items.length).length;
    return plan.mode === 'weekly'
      ? t(days + ' days / week', '每周 ' + days + ' 练')
      : t(plan.days.length + '-day cycle', plan.days.length + ' 天循环');
  }
  function strip(plan) {
    const days =
      plan.mode === 'weekly'
        ? [1, 2, 3, 4, 5, 6, 0].map((n) => plan.days.find((d) => d.weekday === n))
        : plan.days;
    return `<span class="pl-strip" aria-hidden="true">${days
      .slice(0, 12)
      .map((d) => `<i class="${d?.items.length ? 'pl-on' : ''}"></i>`)
      .join('')}</span>`;
  }
  function planRow(plan, index, saved) {
    const label = saved && active()?.planId === plan.id ? t('Active', '使用中') : '';
    const names = plan.days
      .filter((d) => d.items.length)
      .map((d) => d.name)
      .join(' · ');
    return button(
      'preview',
      `<span class="pl-order">${String(index + 1).padStart(2, '0')}</span>
    <span class="pl-grow"><strong>${h(plan.name)}</strong><small>${h(names)}</small></span>
    <span class="pl-hint">${label ? `<b>${label}</b>` : strip(plan)}<small>${h(schedule(plan))}</small></span>${icon('chevron-right', 16)}`,
      '',
      plan.id,
      'pl-plan-row',
    );
  }
  function plans() {
    const personal = [...SB.records('plan')].sort(
      (a, b) => Number(active()?.planId === b.id) - Number(active()?.planId === a.id),
    );
    const library = templates();
    const tools = [
      ['import', 'upload', 'Import', '导入'],
      ['history', 'history', 'From history', '历史生成'],
      ['ai', 'sparkles', 'Plan builder', '智能编排'],
    ];
    return `<div class="page-head pl-heading"><h1>${t('Plans', '计划')}</h1><div class="row">
    ${button('library', t('Exercise library', '动作库'), 'dumbbell')}
    ${button('new', t('New plan', '新建计划'), 'plus', '', 'btn primary')}
    </div></div>
    <div class="pl-layout">
      <div class="pl-main">
        <div class="between"><h2>${t('My plans', '我的计划')}</h2><span class="pl-number">${personal.length}</span></div>
        ${
          personal.length
            ? `<div class="panel pl-list">${personal.map((p, i) => planRow(p, i, true)).join('')}</div>`
            : `<section class="pl-start">
            <div class="pl-start-art" aria-hidden="true">${[2, 4, 3, 6, 5, 8, 7, 10].map((n) => `<i style="height:${n * 10}%"></i>`).join('')}</div>
            <div class="pl-start-copy"><h2>${t('Build your first week', '安排第一周')}</h2>
              <p>${t('Pick a starter routine or paste a plan you already use.', '挑选一套示例，也可以直接粘贴你平时练的动作。')}</p>
              ${button('preview', t('Try dumbbell foundations', '试试哑铃基础'), 'arrow-right', library[0].id, 'btn primary')}
            </div>
          </section>`
        }
        <div class="pl-shortcuts">${tools.map(([name, glyph, en, zh]) => button(name, t(en, zh), glyph, '', 'btn')).join('')}</div>
      </div>
      <section class="pl-main"><div class="between"><h2>${t('Starter routines', '精选模板')}</h2><span class="pl-number">${library.length}</span></div>
      <div class="panel pl-list">${library.map((p, i) => planRow(p, i, false)).join('')}</div></section>
    </div>`;
  }

  function preview(key) {
    const plan = resolvePlan(key);
    if (!plan) return;
    const saved = SB.get('plan', key);
    const current = saved && key === active()?.planId;
    const weekly = plan.mode === 'weekly';
    const badge = current ? t('Active', '使用中') : saved ? t('Saved', '已保存') : t('Template', '示例');
    const days = plan.days
      .map((day, i) => {
        const sets = day.items.reduce((total, item) => total + item.sets, 0);
        if (!sets)
          return `<div class="pl-rest"><span>${dayLabel(plan, day, i)}</span> ${h(day.name || restDay())}</div>`;
        return `<details class="pl-review-day" ${plan.days.findIndex((d) => d.items.length) === i ? 'open' : ''}>
      <summary><span>${dayLabel(plan, day, i)}</span><strong>${h(day.name)}</strong><small>${t(sets + ' sets', sets + ' 组')}</small>${icon('chevron-down', 16)}</summary>
      <div class="pl-items">${day.items.map((item) => `<div><span>${h(exName(item.exerciseId))}${item.group ? ` <em>${h(item.group)}</em>` : ''}</span><b>${h(caption(item))}</b></div>`).join('')}</div>
      ${button('start', t('Start workout', '开始训练'), 'play', key, 'btn small dark', `data-day="${i}"`)}
      </details>`;
      })
      .join('');
    SB.modal(
      plan.name,
      `<div class="pl-review">
    <div class="between"><span class="eyebrow">${h(badge)} · ${h(schedule(plan))}</span>${strip(plan)}</div>
    <p class="muted">${
      weekly
        ? t('Follows the calendar. Unscheduled days are free.', '按周安排，未安排的日期留空。')
        : t('Follows the order below, independent of weekdays.', '按下方顺序循环，不固定星期。')
    }</p>
    ${days}
    <div class="pl-actions">
      ${saved ? tool('delete', t('Delete plan', '删除计划'), 'trash', key) + tool('duplicate', t('Duplicate', '复制'), 'copy', key) : ''}
      ${button('edit', saved ? t('Edit', '编辑') : t('Customize', '自定义'), 'edit', key)}
      ${button('activate', current ? t('Pause', '停用') : saved ? t('Activate', '启用') : t('Use plan', '使用计划'), current ? 'minus' : 'check', key, 'btn primary')}
    </div>
    </div>`,
    );
  }

  function clonePlan(p) {
    const copy = structuredClone(p);
    copy.id = id();
    copy.days.forEach((day) => {
      day.id = id();
    });
    return copy;
  }
  const put = (type, value) => ({ type, id: value.id, value });
  const selectPlan = (planId) => put('pref', { id: 'active', planId, index: 0 });
  function finish(message) {
    SB.close();
    SB.render();
    SB.toast(message);
  }
  on('preview', (el) => preview(el.dataset.key));
  on('start', (el) => {
    const plan = resolvePlan(el.dataset.key);
    SB.close();
    return SB.start(plan, plan.days[+el.dataset.day]);
  });
  on('activate', async (el) => {
    const key = el.dataset.key;
    const saved = SB.get('plan', key);
    if (saved && active()?.planId === key) {
      await SB.remove('pref', 'active');
      return finish(t('Plan paused', '计划已停用'));
    }
    const plan = saved || clonePlan(resolvePlan(key));
    await SB.batch([...(saved ? [] : [put('plan', plan)]), selectPlan(plan.id)]);
    finish(t('Active plan updated', '已设置当前计划'));
  });
  on('delete', async (el) => {
    const key = el.dataset.key;
    if (
      !(await SB.confirm(
        t(
          'Delete this plan? Completed workouts will remain in your history.',
          '删除此计划？已完成的训练会保留在历史中。',
        ),
      ))
    )
      return;
    const ops = [{ type: 'plan', id: key, value: null }];
    if (active()?.planId === key) ops.push({ type: 'pref', id: 'active', value: null });
    await SB.batch(ops);
    finish(t('Plan deleted', '已删除计划'));
  });
  on('duplicate', (el) => {
    const p = clonePlan(resolvePlan(el.dataset.key));
    p.name = t('Copy of ', '副本 · ') + p.name;
    editPlan(p);
  });
  on('new', () => editPlan());
  on('edit', (el) => editPlan(SB.get('plan', el.dataset.key) || clonePlan(resolvePlan(el.dataset.key))));
  on('history', () => {
    const recent = recentSessions();
    SB.modal(
      t('From history', '从历史生成'),
      recent.length
        ? recent
            .map((s) =>
              button(
                'from-session',
                `<span class="pl-grow"><strong>${h(s.name)}</strong><small>${h(SB.date(s.day))} · ${count(s.items.length)}</small></span>${icon('chevron-right', 16)}`,
                'history',
                s.id,
                'pl-plan-row',
              ),
            )
            .join('')
        : `<div class="empty">${t('Finish a workout to turn it into a plan.', '完成训练后，即可在这里将它转为计划。')}</div>`,
    );
  });
  on('from-session', (el) => SB.planFromSession(el.dataset.key));

  // Editing always uses a detached draft. Opening the picker and changing days keep the same draft.
  let draft,
    dayIndex,
    makeActive,
    importSource = '';
  const selectedDay = () => draft.days[dayIndex];
  const newDay = (i, days) => ({
    id: id(),
    name: t('Workout ', '训练 ') + (i + 1),
    weekday: [1, 2, 3, 4, 5, 6, 0].find((n) => !days.some((d) => d.weekday === n)) ?? (i + 1) % 7,
    items: [],
  });
  function editPlan(p, source = '') {
    draft = p ? structuredClone(p) : { id: id(), name: '', mode: 'cycle', days: [newDay(0, [])] };
    if (!draft.id || draft.id.startsWith('starter-')) draft = clonePlan(draft);
    if (!draft.days.length) draft.days.push(newDay(0, []));
    // Workouts use opaque IDs for linked exercises. Give each pair a readable editor label.
    for (const day of draft.days) {
      const groups = [...new Set(day.items.map((item) => item.group).filter(Boolean))];
      const names = groups.filter((group) => /^[A-Z]$/.test(group));
      for (const group of groups) {
        const members = day.items.filter((item) => item.group === group);
        if (members.length === 1) members[0].group = '';
        else if (!names.includes(group)) {
          const name =
            [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((c) => !names.includes(c)) || '#' + (names.length + 1);
          names.push(name);
          for (const item of members) item.group = name;
        }
      }
    }
    importSource = source;
    dayIndex = 0;
    makeActive = active()?.planId === draft.id || !active()?.planId;
    paintEditor();
  }
  function numberField(k, label, value, min, max, optional = false, step = 1) {
    return `<label>${h(label)}<input type="number" inputmode="${step === 1 ? 'numeric' : 'decimal'}" data-pl-value="${k}" step="${step}" min="${min}" max="${max}" ${optional ? '' : 'required'} value="${h(value)}" placeholder="—"></label>`;
  }
  function itemEditor(item, i, items) {
    const mode = exercise(item.exerciseId)?.mode;
    const timed = metric(mode);
    const measure = timed
      ? numberField('seconds', t('Time (s)', '时间（秒）'), item.seconds, 1, 86400)
      : numberField('reps', t('Reps', '次数'), item.reps, 1, 999) +
        numberField('maxReps', t('Up to', '最多'), item.maxReps, 1, 999, true);
    const load =
      mode === 'distance'
        ? numberField('km', 'km', item.km, 0.001, 1000, false, 'any')
        : timed || mode === 'body'
          ? ''
          : numberField(
              'kg',
              (mode === 'assisted' ? t('Assist ', '助力 ') : '') + SB.unit,
              item.kg == null ? '' : SB.kg(item.kg),
              0,
              5000,
              true,
              'any',
            );
    return `<li class="pl-item" data-pl-item="${i}">
    <div class="between">
      ${button('swap', `<strong>${h(exName(item.exerciseId))}</strong>${icon('chevron-down', 14)}`, '', i, 'pl-swap')}
      <span class="row">
        ${tool('up', t('Move up', '上移'), 'arrow-up', i, i === 0)}
        ${tool('down', t('Move down', '下移'), 'arrow-down', i, i === items.length - 1)}
        ${tool('remove', t('Remove exercise', '移除动作'), 'close', i)}
      </span>
    </div>
    <div class="pl-values">
      ${numberField('sets', t('Sets', '组数'), item.sets, 1, 50)}
      ${measure}${load}
      ${numberField('rest', t('Rest (s)', '休息（秒）'), item.rest ?? 90, 0, 3600)}
      <label>${t('Superset', '超级组')}<select data-pl-value="group">
        ${option('', '—', item.group)}${[...new Set(['A', 'B', 'C', 'D', 'E', 'F', item.group])]
          .filter(Boolean)
          .map((k) => option(k, k, item.group))
          .join('')}
      </select></label>
      <label class="pl-toggle pl-drop"><input type="checkbox" data-pl-value="kind" ${item.kind === 'drop' ? 'checked' : ''}>${t('Drop set', '递减组')}</label>
    </div>
  </li>`;
  }
  function paintEditor(keepScroll = false) {
    const top = keepScroll ? $('modalBody').scrollTop : 0;
    const day = selectedDay();
    const weekly = draft.mode === 'weekly';
    const saved = SB.get('plan', draft.id);
    const dayButtons = draft.days
      .map((d, i) =>
        button(
          'day',
          `<span>${h(dayLabel(draft, d, i))}</span><small>${h(d.name || restDay())}</small>`,
          '',
          i,
          'pl-day' + (i === dayIndex ? ' pl-current' : ''),
          `aria-pressed="${i === dayIndex}"`,
        ),
      )
      .join('');
    SB.modal(
      saved ? t('Edit plan', '编辑计划') : t('New plan', '新建计划'),
      `<section class="pl-editor">
    ${importSource ? button('source', t('Back to source', '返回原文'), 'chevron-left', '', 'btn ghost small') : ''}
    <div class="pl-pair">
      <label>${t('Plan name', '计划名称')}<input id="pl-name" maxlength="90" value="${h(draft.name)}" placeholder="${t('My routine', '我的计划')}"></label>
      <label>${t('Schedule', '安排')}<select id="pl-mode">${option('cycle', t('Cycle', '循环'), draft.mode)}${option('weekly', t('Weekly', '按周'), draft.mode)}</select></label>
    </div>
    <div class="pl-day-nav">
      <div class="pl-day-list">${dayButtons}</div>
      ${tool('add-day', t('Add day', '添加一天'), 'plus', '', draft.days.length >= (weekly ? 7 : 28))}
    </div>
    <div class="pl-day-line${weekly ? ' pl-weekly' : ''}">
      <label>${t('Day name', '当日名称')}<input id="pl-day-name" maxlength="80" value="${h(day.name)}" placeholder="${restDay()}"></label>
      ${weekly ? `<label>${t('Weekday', '星期')}<select id="pl-weekday">${[1, 2, 3, 4, 5, 6, 0].map((n) => option(n, eachDay()[n], day.weekday)).join('')}</select></label>` : ''}
      <div class="row">
        ${tool('day-prev', t('Earlier', '提前'), 'chevron-left', '', dayIndex === 0)}
        ${tool('day-next', t('Later', '推后'), 'chevron-right', '', dayIndex === draft.days.length - 1)}
        ${tool('copy-day', t('Copy day', '复制一天'), 'copy', '', draft.days.length >= (weekly ? 7 : 28))}
        ${tool('delete-day', t('Remove day', '删除当天'), 'trash', '', draft.days.length === 1)}
      </div>
      ${button('adjust', t('Rebuild', '重排'), 'sparkles', '', 'btn small', `aria-label="${t('Rebuild this day', '重新编排当天')}"`)}
    </div>
    ${
      day.items.length
        ? `<ol class="pl-item-list">${day.items.map(itemEditor).join('')}</ol>
      <small class="muted">${t('Use the same letter for exercises in a superset. Leave the load blank to decide during training.', '同一超级组使用相同字母。负重可留空，训练时填写。')}</small>`
        : `<p class="muted">${t('Leave this day empty for a rest day.', '当天留空即为休息日。')}</p>`
    }
    ${button('add-item', t('Add exercise', '添加动作'), 'plus', '', 'btn pl-add')}
    <div class="pl-actions">
      <label class="pl-toggle"><input id="pl-activate" type="checkbox"${makeActive ? ' checked' : ''}>${t('Active plan', '设为当前计划')}</label>
      ${button('save', t('Save plan', '保存计划'), 'check', '', 'btn primary')}
    </div>
  </section>`,
      { wide: true },
    );
    $('modalBody').scrollTop = top;
    const nav = document.querySelector('.pl-day-list');
    const current = nav.children[dayIndex];
    nav.scrollLeft = current.offsetLeft - nav.clientWidth / 2 + current.offsetWidth / 2;
    $('pl-name').oninput = (e) => (draft.name = e.target.value);
    $('pl-day-name').oninput = (e) => {
      day.name = e.target.value;
      current.querySelector('small').textContent = day.name || restDay();
    };
    $('pl-activate').onchange = (e) => (makeActive = e.target.checked);
    $('pl-mode').onchange = (e) => {
      if (e.target.value === 'weekly' && draft.days.length > 7) {
        e.target.value = 'cycle';
        return SB.toast(t('Reduce the cycle to seven days first.', '请先将循环缩短至七天以内。'));
      }
      draft.mode = e.target.value;
      if (draft.mode === 'weekly' && new Set(draft.days.map((d) => d.weekday)).size !== draft.days.length)
        draft.days.forEach((d, i) => (d.weekday = (i + 1) % 7));
      paintEditor();
    };
    if (weekly)
      $('pl-weekday').onchange = (e) => {
        const value = Number(e.target.value);
        const other = draft.days.find((d) => d.weekday === value);
        if (other) other.weekday = day.weekday;
        day.weekday = value;
        paintEditor(true);
      };
    document.querySelectorAll('[data-pl-value]').forEach((field) => {
      field.oninput = () => {
        const key = field.dataset.plValue;
        const item = day.items[+field.closest('[data-pl-item]').dataset.plItem];
        if (key === 'kind') {
          if (field.checked) item.kind = 'drop';
          else delete item.kind;
        } else if (key === 'group') item.group = field.value;
        else if (field.value === '') item[key] = null;
        else item[key] = key === 'kg' ? SB.toKg(field.value) : Number(field.value);
      };
    });
  }
  function move(array, from, to) {
    if (to >= 0 && to < array.length) array.splice(to, 0, array.splice(from, 1)[0]);
  }
  for (const [action, delta] of [
    ['up', -1],
    ['down', 1],
  ]) {
    on(action, (el) => {
      move(selectedDay().items, +el.dataset.key, +el.dataset.key + delta);
      paintEditor(true);
    });
    on(delta < 0 ? 'day-prev' : 'day-next', () => {
      if (draft.mode === 'weekly') {
        const other = draft.days[dayIndex + delta];
        [other.weekday, selectedDay().weekday] = [selectedDay().weekday, other.weekday];
      }
      move(draft.days, dayIndex, dayIndex + delta);
      dayIndex += delta;
      paintEditor();
    });
  }
  on('day', (el) => {
    dayIndex = +el.dataset.key;
    paintEditor();
  });
  on('add-day', () => {
    dayIndex = draft.days.length;
    draft.days.push(newDay(dayIndex, draft.days));
    paintEditor();
    $('pl-day-name').select();
  });
  on('copy-day', () => {
    const copy = structuredClone(selectedDay());
    copy.id = id();
    copy.weekday = newDay(draft.days.length, draft.days).weekday;
    copy.name = t('Copy of ', '副本 · ') + copy.name;
    dayIndex = draft.days.length;
    draft.days.push(copy);
    paintEditor();
  });
  on('delete-day', async () => {
    if (
      selectedDay().items.length &&
      !(await SB.confirm(t('Remove this day from the plan?', '从计划中删除这一天？')))
    )
      return;
    draft.days.splice(dayIndex, 1);
    dayIndex = Math.min(dayIndex, draft.days.length - 1);
    paintEditor();
  });
  on('remove', (el) => {
    selectedDay().items.splice(+el.dataset.key, 1);
    paintEditor(true);
  });
  function editExercise(i) {
    const day = selectedDay();
    const scroll = $('modalBody').scrollTop;
    const back = () => {
      paintEditor();
      $('modalBody').scrollTop = scroll;
    };
    pickExercise((key) => {
      if (i == null) day.items.push(prescription(key));
      else {
        const prev = day.items[i];
        const mode = exercise(key).mode;
        day.items[i] =
          mode === exercise(prev.exerciseId)?.mode
            ? { ...prev, exerciseId: key, kg: null }
            : { ...prescription(key, prev.sets), rest: prev.rest, group: prev.group, kind: prev.kind };
      }
      back();
      if (i == null) $('modalBody').scrollTop = $('modalBody').scrollHeight;
    }, back);
  }
  on('add-item', () => editExercise());
  on('swap', (el) => editExercise(+el.dataset.key));
  function validateDay(day) {
    if (day.items.length && !day.name.trim()) return t('Name this workout.', '请填写训练名称。');
    const range = (n, low, high, integer = true) =>
      Number.isFinite(n) && n >= low && n <= high && (!integer || Number.isInteger(n));
    for (const item of day.items) {
      const mode = exercise(item.exerciseId)?.mode;
      const fail = (text) => exName(item.exerciseId) + ' · ' + text;
      if (!mode) return t('Replace the missing exercise.', '请替换缺失的动作。');
      if (!range(item.sets, 1, 50) || !range(item.rest, 0, 3600))
        return fail(t('Use 1–50 sets and 0–3600 s rest.', '组数为 1–50，休息为 0–3600 秒。'));
      if (metric(mode)) {
        if (!range(item.seconds, 1, 86400) || (mode === 'distance' && !range(item.km, 0.001, 1000, false)))
          return fail(t('Enter a valid time and distance.', '请填写有效时间和距离。'));
      } else {
        if (!range(item.reps, 1, 999) || (item.maxReps != null && !range(item.maxReps, item.reps, 999)))
          return fail(t('Check the rep range (1–999).', '请检查次数范围（1–999）。'));
        if (item.kg != null && !range(item.kg, 0, 5000, false))
          return fail(t('Check the load.', '请检查负重。'));
      }
      if (item.group && day.items.filter((other) => other.group === item.group).length < 2)
        return fail(t('Choose a second exercise for superset ', '请再选一个动作加入超级组 ') + item.group);
    }
  }
  on('save', async () => {
    if (!draft.name.trim()) {
      $('pl-name').focus();
      return SB.toast(t('Enter a plan name.', '请填写计划名称。'));
    }
    if (!draft.days.some((d) => d.items.length))
      return SB.toast(t('Add at least one exercise.', '请至少添加一个动作。'));
    for (const [i, day] of draft.days.entries()) {
      const error = validateDay(day);
      if (error) {
        dayIndex = i;
        paintEditor();
        return SB.toast(error);
      }
    }
    const plan = structuredClone(draft);
    plan.name = plan.name.trim();
    for (const day of plan.days) day.name = day.name.trim() || restDay();
    if (plan.mode === 'weekly') plan.days.sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7));
    const changes = [put('plan', plan)];
    const current = active();
    if (makeActive) {
      const selection = selectPlan(plan.id);
      if (current?.planId === plan.id) {
        const previous = SB.get('plan', plan.id);
        const old = previous?.days[current.index]?.id;
        selection.value.index = Math.max(
          0,
          plan.days.findIndex((d) => d.id === old),
        );
        if (
          previous?.mode === 'cycle' &&
          plan.mode === 'cycle' &&
          current.completed &&
          plan.days[selection.value.index]?.id === old
        )
          selection.value.completed = current.completed;
      }
      changes.push(selection);
    } else if (current?.planId === plan.id) changes.push({ type: 'pref', id: 'active', value: null });
    await SB.batch(changes);
    finish(t('Plan saved', '已保存计划'));
  });

  // The same library is used in the standalone browser and exercise picker.
  let library;
  const meta = (key) => SB.get('exerciseMeta', key) || { id: key };
  const normalize = (text) =>
    String(text || '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s\p{P}\p{S}]+/gu, '');
  const terms = (ex) => [ex.id, ex.name, ex.zh, ...(ex.aliases || [])].filter(Boolean).map(normalize);
  function pickExercise(callback, back) {
    library = { callback, back, filter: 'all', q: '', muscle: '', equipment: '', scroll: 0 };
    displayLibrary();
  }
  const planLibrary = () => pickExercise(null);
  function displayLibrary() {
    const browsing = !library.callback;
    const filters = [
      ['all', 'All', '全部'],
      ...(SB.motion ? [['demo', 'In motion', '动作演示']] : []),
      ['fav', 'Favorites', '收藏'],
      ['recent', 'Recent', '最近'],
      ['custom', 'Custom', '自定义'],
    ];
    SB.modal(
      browsing ? t('Exercise library', '动作库') : t('Choose exercise', '选择动作'),
      `<div class="pl-library">
      <div class="pl-filters">
        <div class="row">
          ${library.back ? tool('back', t('Back', '返回'), 'chevron-left') : ''}
          <label class="pl-search">${icon('search', 17)}<input type="search" placeholder="${t('Search', '搜索动作')}" aria-label="${t('Search exercises', '搜索动作')}" value="${h(library.q)}" id="pl-search"></label>
          ${button('custom', t('New', '新建'), 'plus', '', 'btn dark')}
        </div>
        <div class="pl-pair">
          <select aria-label="${t('Muscle', '肌群')}" id="pl-muscle">${option('', t('All muscles', '所有肌群'), library.muscle)}${options(SB.muscles, library.muscle)}</select>
          <select aria-label="${t('Equipment', '器械')}" id="pl-equipment">${option('', t('All equipment', '所有器械'), library.equipment)}${options(SB.equipment, library.equipment)}</select>
        </div>
        <div class="sb-choices">${filters.map(([key, en, zh]) => button('scope', t(en, zh), '', key, 'chip' + (library.filter === key ? ' active' : ''), `aria-pressed="${key === library.filter}"`)).join('')}</div>
      </div>
      <div class="pl-results" id="pl-results"></div>
    </div>`,
      { wide: true },
    );
    $('pl-search').oninput = (e) => {
      library.q = e.target.value;
      renderResults();
    };
    for (const key of ['muscle', 'equipment'])
      $('pl-' + key).onchange = (e) => {
        library[key] = e.target.value;
        renderResults();
      };
    renderResults(library.scroll);
  }
  function renderResults(scroll = 0) {
    const q = normalize(library.q);
    const custom = new Set(SB.records('exercise').map((x) => x.id));
    const recent = new Set(recentSessions().flatMap((s) => s.items.map((x) => x.exerciseId)));
    const order = [...recent];
    const rows = SB.exercises().filter((ex) => {
      if (library.muscle && library.muscle !== ex.muscle) return false;
      if (library.equipment && library.equipment !== ex.equipment) return false;
      if (q && !terms(ex).some((s) => s.includes(q))) return false;
      if (library.filter === 'demo') return SB.motion.has(ex.id);
      if (library.filter === 'fav') return meta(ex.id).favorite;
      if (library.filter === 'custom') return custom.has(ex.id);
      if (library.filter === 'recent') return recent.has(ex.id);
      return true;
    });
    const priority = (e) =>
      (q && terms(e).includes(q) ? 0 : 10000) +
      (library.filter === 'recent'
        ? order.indexOf(e.id)
        : meta(e.id).favorite
          ? 0
          : custom.has(e.id)
            ? 1
            : 2);
    const collator = new Intl.Collator(t('en', 'zh-CN'));
    rows.sort((a, b) => priority(a) - priority(b) || collator.compare(exName(a.id), exName(b.id)));
    const picking = !!library.callback;
    $('pl-results').innerHTML =
      `<div class="eyebrow" role="status">${count(rows.length)}</div>` +
      (rows.length
        ? rows
            .map(
              (ex) =>
                `<div class="pl-result">
      ${SB.motion?.has(ex.id) ? `<canvas width="168" height="108" aria-hidden="true" class="motion-thumb" data-motion="${h(ex.id)}"></canvas>` : ''}
      ${button(
        picking ? 'choose' : 'detail',
        `<span class="pl-grow"><strong>${h(exName(ex.id))}${SB.motion?.has(ex.id) ? ` <i class="demo-badge">${icon('play', 12)}</i>` : ''}</strong><small>${h(SB.muscleName(ex.muscle))} · ${h(SB.equipmentName(ex.equipment))}</small></span>`,
        '',
        ex.id,
        'pl-result-title',
      )}
      ${favoriteButton(ex.id)}
      ${picking ? tool('detail', t('Details', '动作详情'), 'info', ex.id) : ''}
      ${tool(picking ? 'choose' : 'detail', picking ? t('Select', '选择') : t('Open', '打开'), picking ? 'plus' : 'chevron-right', ex.id)}
    </div>`,
            )
            .join('')
        : `<div class="empty">${t('No matches. Try another filter or add a custom exercise.', '没有符合条件的动作。请切换筛选条件或添加自定义动作。')}</div>`);
    $('pl-results').scrollTop = scroll;
    SB.drawThumbnails?.($('pl-results'));
  }
  function favoriteButton(key) {
    const fav = !!meta(key).favorite;
    const text = fav ? t('Remove from favorites', '取消收藏') : t('Favorite', '收藏');
    return button(
      'favorite',
      '',
      'star',
      key,
      'icon-btn pl-tool pl-favorite',
      `title="${text}" aria-label="${text}" aria-pressed="${fav}"`,
    );
  }
  on('favorite', async (el) => {
    const key = el.dataset.key;
    const old = meta(key);
    await SB.save('exerciseMeta', { ...old, favorite: !old.favorite });
    if (el.isConnected && $('pl-results')) renderResults($('pl-results').scrollTop);
    else if (el.isConnected) el.outerHTML = favoriteButton(key);
  });
  on('library', planLibrary);
  on('back', () => library.back?.());
  on('to-library', displayLibrary);
  on('scope', (el) => {
    library.filter = el.dataset.key;
    library.scroll = 0;
    displayLibrary();
  });
  on('choose', (el) => {
    const cb = library.callback;
    SB.close();
    return cb(el.dataset.key);
  });
  on('detail', (el) => {
    library.scroll = $('pl-results').scrollTop;
    showExercise(el.dataset.key, true);
  });
  function showExercise(key, fromLibrary = false) {
    if (!fromLibrary) library = null;
    const ex = exercise(key);
    if (!ex) return;
    const recent = recentSessions().find((s) => s.items.some((item) => item.exerciseId === key));
    const text = (SB.zh && ex.cueZh) || ex.cue;
    const secondary = ex.secondary || [];
    const zones = Object.fromEntries(secondary.map((m) => [m, 1]));
    zones[ex.muscle] = 4;
    const variation = SB.zh ? ex.name : ex.zh;
    const picking = fromLibrary && library.callback;
    SB.modal(
      exName(key),
      `<div class="pl-detail stack">
    <div class="between">
      ${fromLibrary ? button('to-library', t('Library', '动作库'), 'chevron-left', '', 'btn ghost small') : ''}
      <span class="muted">${variation && variation !== exName(key) ? h(variation) : ''}</span>${favoriteButton(key)}
    </div>
    ${SB.motionPanel?.(key) || ''}
    <div class="pl-muscle-info">
      <div class="pl-diagram" inert aria-hidden="true">${SB.muscleMap?.(zones) || ''}</div>
      <dl>
        <dt class="pl-target">${t('Target', '主要肌群')}</dt><dd>${h(SB.muscleName(ex.muscle))}</dd>
        ${secondary.length ? `<dt class="pl-helper">${t('Also works', '辅助肌群')}</dt><dd>${h(secondary.map(SB.muscleName).join(t(', ', '、')))}</dd>` : ''}
        <dt>${t('Equipment', '器械')}</dt><dd>${h(SB.equipmentName(ex.equipment))}</dd>
        <dt>${t('Track', '记录')}</dt><dd>${h(SB.modeName(ex.mode))}</dd>
      </dl>
    </div>
    ${text ? `<p>${h(text)}</p>` : ''}
    ${recent ? button('trend', t('Last trained ', '上次训练 ') + h(SB.date(recent.day)), 'chart', key) : ''}
    ${SB.alternativeLinks?.(key, fromLibrary) || ''}
    <label>${t('Personal notes', '个人笔记')}<textarea rows="3" id="pl-note" maxlength="1800" placeholder="${t('Grip, seat height, setup…', '握距、座椅高度、器械设置…')}">${h(meta(key).note)}</textarea></label>
    <div class="pl-actions">
      ${SB.get('exercise', key) ? tool('edit-ex', t('Edit custom exercise', '编辑自定义动作'), 'edit', key) : ''}
      ${button('save-note', t('Save notes', '保存笔记'), 'check', key, picking ? 'btn' : 'btn primary')}
      ${picking ? button('choose', t('Choose', '选用'), 'plus', key, 'btn primary') : ''}
    </div>
  </div>`,
      { wide: !!SB.motion?.has(key) },
    );
    SB.startDemo?.(key);
  }
  on('save-note', async (el) => {
    const key = el.dataset.key;
    await SB.save('exerciseMeta', { ...meta(key), note: $('pl-note').value.trim() });
    SB.toast(t('Notes saved', '已保存笔记'));
  });
  let returnFromTrend;
  on('trend', (el) => {
    const key = el.dataset.key;
    if (library?.back && !returnFromTrend) {
      const picker = library;
      const note = $('pl-note')?.value;
      returnFromTrend = () => {
        library = picker;
        showExercise(key, true);
        if (note != null && $('pl-note')) $('pl-note').value = note;
      };
    }
    SB.trend(key);
  });
  function customExercise(key) {
    const old = key && SB.get('exercise', key);
    const label = old ? old.name : library.q;
    const equipment = old?.equipment || library?.equipment || 'body';
    const defaultMode = (key) => (['body', 'band'].includes(key) ? 'body' : 'weight');
    SB.modal(
      old ? t('Edit exercise', '编辑动作') : t('Custom exercise', '自定义动作'),
      `<div class="pl-detail stack">
    <label>${t('Name', '名称')}<input id="pl-custom-name" maxlength="80" value="${h(label)}" autocomplete="off"></label>
    <div class="pl-pair">
      <label>${t('Target', '主要肌群')}<select id="pl-custom-muscle">${options(SB.muscles, old?.muscle || library?.muscle || 'other')}</select></label>
      <label>${t('Equipment', '器械')}<select id="pl-custom-equipment">${options(SB.equipment, equipment)}</select></label>
    </div>
    <label>${t('Track', '记录方式')}<select id="pl-custom-mode" ${old ? 'disabled' : ''}>${options(SB.modes, old?.mode || defaultMode(equipment))}</select></label>
    <label>${t('Instructions', '动作要点')}<textarea rows="3" id="pl-custom-cue" maxlength="800">${h(old?.cue)}</textarea></label>
    <div class="pl-actions">${library ? button('to-library', t('Library', '动作库'), 'chevron-left') : ''}
      ${button('create-ex', old ? t('Save', '保存') : library.callback ? t('Create & choose', '创建并选用') : t('Create', '创建'), 'check', key || '', 'btn primary')}
    </div></div>`,
    );
    if (!old) {
      const control = $('pl-custom-equipment');
      control.onchange = () => {
        $('pl-custom-mode').value = defaultMode(control.value);
      };
      $('pl-custom-mode').onchange = () => {
        control.onchange = null;
      };
    }
  }
  on('custom', () => {
    library.scroll = $('pl-results').scrollTop;
    customExercise();
  });
  on('edit-ex', (el) => customExercise(el.dataset.key));
  on('create-ex', async (el) => {
    const key = el.dataset.key;
    const name = $('pl-custom-name').value.trim();
    if (!normalize(name)) return SB.toast(t('Enter an exercise name.', '请填写动作名称。'));
    if (SB.exercises().some((ex) => ex.id !== key && terms(ex).includes(normalize(name))))
      return SB.toast(t('That exercise already exists.', '动作已存在。'));
    const ex = {
      id: key || id(),
      name,
      zh: name,
      muscle: $('pl-custom-muscle').value,
      secondary: [],
      equipment: $('pl-custom-equipment').value,
      mode: $('pl-custom-mode').value,
      cue: $('pl-custom-cue').value.trim(),
    };
    await SB.save('exercise', ex);
    if (!key && library?.callback) {
      SB.close();
      return library.callback(ex.id);
    }
    if (library) Object.assign(library, { filter: 'custom', muscle: '', equipment: '', q: '', scroll: 0 });
    showExercise(ex.id, !!library);
  });

  // Import deliberately accepts a limited grammar. Unmatched rows stay visible in the source.
  const fieldMatchers = {
    day: /^(day|workout|星期|日程|训练日|日期)$/,
    name: /^(exercise|exercisename|movement|name|动作|动作名|动作名称|训练动作|项目)$/,
    sets: /^(sets?|组|组数)$/,
    reps: /^(reps?|次数|每组次数|次)$/,
    both: /^(setsx?reps|组数次数|组次)$/,
    unit: /^(unit|weightunit|loadunit|单位|重量单位)$/,
    type: /^(type|settype|组类型)$/,
  };
  const timeUnits = /^(s|secs?|seconds?|mins?|minutes?|秒|秒钟|分钟|分)$/;
  const weightUnits = /^(kgs?|kilograms?|lbs?|pounds?|公斤|千克|磅|斤)$/;
  const measures = [
    ['load', /^(weight|load|负重|重量)/, weightUnits, 'kg'],
    ['rest', /^(resttime|rest|组间休息|休息时间|休息|间歇)/, timeUnits, 's'],
    ['time', /^(duration|time|时长|时间|秒数)/, timeUnits, 's'],
    ['distance', /^(distance|距离|里程)/, /^(km|公里|千米)$/, 'km'],
  ];
  const setbookHeader = ['day', 'session', 'exercise', 'type', 'kg', 'reps', 'seconds', 'km', 'rpe'];
  function tableLine(line, delimiter) {
    if (delimiter === '|') line = line.replace(/^\||\|$/g, '');
    const cells = [];
    let quoted = false,
      cell = '';
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"' && (quoted || !cell.trim())) {
        if (quoted && line[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = !quoted;
      } else if (c === delimiter && !quoted) {
        cells.push(cell.trim());
        cell = '';
      } else cell += c;
    }
    return quoted ? null : [...cells, cell.trim()];
  }
  function headerMap(cells, delimiter) {
    const keys = cells.map(normalize);
    if (keys.length < 2 || !keys.some((key) => fieldMatchers.name.test(key))) return null;
    const map = {
      delimiter,
      count: cells.length,
      units: {},
      unsupported: [],
      setbook: keys.length === setbookHeader.length && setbookHeader.every((k) => keys.includes(k)),
    };
    keys.forEach((key, i) => {
      if (map.setbook && key === 'session') map.session = i;
      for (const [column, pattern] of Object.entries(fieldMatchers)) {
        if (pattern.test(key)) {
          map[column] = i;
          return;
        }
      }
      for (const [field, prefix, units, fallback] of measures) {
        if (!prefix.test(key) && (field === 'rest' || !units.test(key))) continue;
        const unit = key.replace(prefix, '') || fallback;
        if (!units.test(unit) || map[field] != null) map.unsupported.push(i);
        else {
          map[field] = i;
          map.units[field] = unit;
        }
        return;
      }
    });
    return map.setbook ||
      ['sets', 'reps', 'both', 'time', 'load', 'distance'].some((field) => map[field] != null)
      ? map
      : null;
  }
  function withUnit(value, unit) {
    if (value?.includes(':') && timeUnits.test(unit)) return value;
    return !value || /[a-z\u4e00-\u9fff]/i.test(value) ? value : value + unit;
  }
  function fromTable(cells, columns, lookup) {
    const get = (k) => cells[columns[k]] || '';
    const name = get('name');
    const ex = lookup.get(normalize(name));
    if (!ex || columns.unsupported.some((i) => cells[i]) || cells.slice(columns.count).some(Boolean))
      return null;
    const timed = metric(ex.mode);
    const loaded = ['weight', 'assisted'].includes(ex.mode);
    let reps = get('reps'),
      time = get('time'),
      load = get('load'),
      distance = get('distance'),
      day = get('day');
    const kind = normalize(get('type'));
    if (['warm', 'warmup', '热身', '热身组'].includes(kind)) return { warm: true };
    const drop = ['drop', 'dropset', '递减', '递减组'].includes(kind);
    if (kind && !drop && !['work', 'regular', '正常组', '正式组'].includes(kind)) return null;
    if (columns.setbook) {
      day = [day, get('session')].filter(Boolean).join(' · ');
      // Older Setbook CSVs include zeroes for metrics the movement doesn't track.
      if (timed && +reps === 0) reps = '';
      if (!timed && +time === 0) time = '';
      if (!loaded && +load === 0) load = '';
      if (ex.mode !== 'distance' && +distance === 0) distance = '';
    }
    if ((time && !timed) || (load && !loaded) || (distance && ex.mode !== 'distance')) return null;
    if (timed && columns.time != null && !time) return null;
    if (timed && reps && !/(:\d{2}|minutes?|mins?|分钟|分|seconds?|secs?|s|秒钟?)$/i.test(reps)) return null;
    const unit = normalize(get('unit')) || columns.units.load;
    if ((unit && !weightUnits.test(unit)) || (time && reps) || (get('both') && (get('sets') || reps || time)))
      return null;
    const target = get('both') || reps || withUnit(time, columns.units.time);
    if (!target || (get('sets') && !/^\d+$/.test(get('sets')))) return null;
    const details = [
      get('sets') ? get('sets') + 'x' + target : target,
      withUnit(load, unit),
      withUnit(distance, columns.units.distance),
      get('rest') && 'rest ' + withUnit(get('rest'), columns.units.rest),
    ];
    return { day, name, drop, details: details.filter(Boolean).join(' ') };
  }
  function readTarget(ex, original) {
    let s = original
      .trim()
      .toLowerCase()
      .replace(/[×✕＊*]/g, 'x')
      .replace(/[–—~至]/g, '-');
    // Interpret clocks before reading a rest or duration. Never concatenate their digits.
    s = s.replace(/\d+(?::\d+)+/g, (clock) => {
      if (!/^\d+:[0-5]\d(?::[0-5]\d)?$/.test(clock)) return '#';
      return clock.split(':').reduce((seconds, part) => seconds * 60 + Number(part), 0) + 's';
    });
    if (metric(ex.mode) && /reps?|次|个/.test(s)) return null;
    let rest = defaultRest,
      kg = null,
      km;
    s = s.replace(
      /(?:rest|休息|间歇)\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(minutes?|mins?|分钟|分|seconds?|secs?|s|秒钟?)?/i,
      (_, v, u) => {
        rest = Number(v) * (/^(m|分)/.test(u) ? 60 : 1);
        return '';
      },
    );
    s = s.replace(/(\d+(?:\.\d+)?)\s*(kgs?|kilograms?|公斤|千克|lbs?|pounds?|磅|斤)/i, (_, v, u) => {
      kg = +(Number(v) * (/lb|pound|磅/.test(u) ? 0.45359237 : u === '斤' ? 0.5 : 1)).toFixed(5);
      return '';
    });
    s = s.replace(/(\d+(?:\.\d+)?)\s*(km|公里|千米)/i, (_, v) => {
      km = Number(v);
      return '';
    });
    // Separators left around an extracted weight or rest are allowed only at the edges.
    s = s.replace(/^[\s@,，]+|[\s@,，]+$/g, '');
    if (/^x?\s*\d+\s*(?:sets?|组|x)$/.test(s)) return null;
    // A trailing "sets" reverses the default sets × reps convention.
    s = s.replace(/^\s*x?\s*(\d+)\s*(?:reps?|次|个)?\s*x\s*(\d+)\s*(?:sets?|组)\s*$/, '$2x$1');
    s = s
      .replace(/每组/g, '')
      .replace(/sets?(?:\s+of)?|组/gi, 'x')
      .replace(/reps?|次|个/g, ' ');
    if (/\d\s+\d/.test(s)) return null;
    s = s.replace(/\s+/g, '').replace(/^x|x$/g, '').replace(/x+/g, 'x');
    const match = s.match(
      /^(?:(\d+)x)?(\d+(?:\.\d+)?)(?:-(\d+))?(minutes?|mins?|分钟|分|seconds?|secs?|s|秒钟?)?$/,
    );
    if (!match) return null;
    const [, rawSets, low, high, unit] = match;
    if ((metric(ex.mode) && high) || (!metric(ex.mode) && unit) || (km != null && ex.mode !== 'distance'))
      return null;
    if ((ex.mode === 'distance' && km == null) || (high && Number(high) < Number(low))) return null;
    if (kg != null && !['weight', 'assisted'].includes(ex.mode)) return null;
    const sets = rawSets ? Number(rawSets) : 1;
    const target = Number(low) * (/^(m|分)/.test(unit) ? 60 : 1);
    const result = prescription(ex.id, sets, target, high ? Number(high) : undefined, rest, km);
    result.kg = kg;
    return validateDay({ name: 'Check', items: [result] }) ? null : result;
  }
  const weekdays = [
    /^(?:sun(?:day)?\b|(?:周|星期)[日天])/i,
    /^(?:mon(?:day)?\b|(?:周|星期)一)/i,
    /^(?:tue(?:sday)?\b|(?:周|星期)二)/i,
    /^(?:wed(?:nesday)?\b|(?:周|星期)三)/i,
    /^(?:thu(?:rsday)?\b|(?:周|星期)四)/i,
    /^(?:fri(?:day)?\b|(?:周|星期)五)/i,
    /^(?:sat(?:urday)?\b|(?:周|星期)六)/i,
  ];
  function parsePlan(source) {
    const plan = { id: id(), name: t('Imported routine', '导入的计划'), mode: 'cycle', days: [] };
    const lookup = new Map();
    for (const ex of SB.exercises())
      for (const term of terms(ex)) if (!lookup.has(term)) lookup.set(term, ex);
    const issues = [];
    let current,
      columns,
      pendingDay,
      warmups = 0;
    function useDay(name) {
      // A repeated name after a rest or another workout starts a new cycle day.
      if (!name || current?.name !== name) {
        current = { ...newDay(plan.days.length, plan.days), name: name || t('Workout', '训练') };
        plan.days.push(current);
      }
      pendingDay = '';
    }
    const lines = String(source ?? '')
      .normalize('NFKC')
      .split(/[\r\n]+/g)
      .flatMap((line) => (line.includes('"') ? [line] : line.split(';')));
    for (const raw of lines) {
      let line = raw
        .trim()
        .replace(/^(?:[-•·*] |\d+[.)、]\s*|#+\s*)/, '')
        .replaceAll('**', '')
        .trim();
      if (!line || /^[-\s|:]+$|^\x60{3}/.test(line)) continue;
      if (line.length > 500 || plan.days.length > 28) {
        issues.push(line);
        continue;
      }
      const delimiter =
        columns?.delimiter ||
        (line.includes('\t')
          ? '\t'
          : line.startsWith('|') || (!line.startsWith('"') && line.includes('|'))
            ? '|'
            : ',');
      const cells = tableLine(delimiter === '\t' ? raw : line, delimiter);
      if (!cells) {
        issues.push(line);
        continue;
      }
      const header = headerMap(cells, delimiter);
      if (header) {
        columns = header;
        continue;
      }
      const heading =
        line.match(/^(?:day\s*[a-z0-9]+|第[一二三四五六七八九十\d]+天)/i) ||
        weekdays.find((re) => re.test(line))?.exec(line);
      if (heading && !(columns && cells.length > 1)) {
        columns = null;
        const content = line.slice(heading[0].length).replace(/^[\s:–-]+/, '');
        if (!/\d/.test(content) && !/^(?:rest(?: day)?|休息日?)$/i.test(content)) {
          pendingDay = line.replace(/[:：]$/, '');
          continue;
        }
        pendingDay = heading[0];
        line = content;
      }
      if (/^(?:rest(?: day)?|休息日?)$/i.test(line)) {
        plan.days.push({ ...newDay(plan.days.length, plan.days), name: pendingDay || restDay() });
        pendingDay = '';
        current = undefined;
        continue;
      }
      let row;
      if (columns && cells.length > 1) row = fromTable(cells, columns, lookup);
      else if (cells.length > 1 && lookup.has(normalize(cells[0]))) {
        const split = cells.length >= 3 && /^\d+$/.test(cells[1]);
        row = {
          name: cells[0],
          details: split
            ? cells[1] + 'x' + cells[2] + ' ' + withUnit(cells[3], 'kg')
            : cells.slice(1).join(' '),
        };
      } else {
        for (const match of line.matchAll(/\d+/g)) {
          const name = line.slice(0, match.index);
          if (!lookup.has(normalize(name))) continue;
          // Name matching ignores punctuation, but a leading sign belongs to the number.
          if (/[-−–—.]\s*$/.test(name)) break;
          row = { name, details: line.slice(match.index) };
          break;
        }
      }
      if (row?.warm) {
        warmups++;
        continue;
      }
      const ex = row && lookup.get(normalize(row.name));
      const item = ex && readTarget(ex, row.details);
      if (!item) {
        if (/[:：]$/.test(line) && cells.length === 1) pendingDay = line.slice(0, -1);
        else issues.push(line);
        continue;
      }
      if (!current || row.day || pendingDay) useDay(row.day || pendingDay);
      if (row.drop) item.kind = 'drop';
      if (columns?.setbook) {
        const previous = current.items.at(-1);
        if (previous?.exerciseId === item.exerciseId) {
          if (
            previous.sets < 50 &&
            ['kind', 'kg', 'reps', 'seconds', 'km'].every((k) => previous[k] === item[k])
          ) {
            previous.sets++;
            continue;
          }
          if (!item.kind) item.continuation = true;
        }
      }
      current.items.push(item);
    }
    const week = plan.days.map((d) => weekdays.findIndex((re) => re.test(d.name)));
    if (week.length && !week.includes(-1) && new Set(week).size === week.length) {
      plan.mode = 'weekly';
      plan.days.forEach((d, i) => (d.weekday = week[i]));
    }
    return { plan, issues, warmups, total: plan.days.reduce((n, d) => n + d.items.length, 0) };
  }
  function importPlan(source = '') {
    const sample = t(
      'Day 1\nBench press 3x8-10 45kg\nLat pulldown 3x10\nDay 2\nGoblet squat 3x10\nPlank 2x30s',
      '第一天\n卧推 3×8-10 45kg\n高位下拉 3×10\n第二天\n高脚杯深蹲 3×10\n平板支撑 2×30秒',
    );
    const file = SB.supports('files.open')
      ? button('file', t('File', '文件'), 'upload', '', 'btn small')
      : '';
    const ocr = SB.supports('images.extractText')
      ? button('ocr', t('Screenshot', '截图'), 'image', '', 'btn small')
      : '';
    SB.modal(
      t('Import plan', '导入计划'),
      `<div class="pl-import stack">
    <p class="muted">${t('Paste a routine or a table with Exercise, Sets and Reps columns. Add kg or lb to specify a load.', '粘贴训练文本或带动作、组数、次数表头的表格。重量请标注 kg 或 lb。')}</p>
    <div class="row pl-sources">${button('sample', t('Example', '示例'), 'book', '', 'btn small')}${file}${ocr}</div>
    <textarea rows="7" aria-label="${t('Workout text', '训练原文')}" id="pl-source" maxlength="30000" placeholder="${h(sample)}">${h(source)}</textarea>
    <div id="pl-parsed" aria-live="polite"></div>
    ${button('review', t('Review in editor', '进入编辑器核对'), 'arrow-right', '', 'btn primary')}
  </div>`,
    );
    const field = $('pl-source');
    field.oninput = previewImport;
    field.dataset.sample = sample;
    previewImport();
  }
  function previewImport() {
    const value = $('pl-source').value;
    const result = value.length <= 30000 ? parsePlan(value) : null;
    const ok = result?.total > 0 && result.plan.days.length <= 28;
    document.querySelector('[data-action="pl-review"]').disabled = !ok;
    if (!result || result.plan.days.length > 28) {
      $('pl-parsed').textContent = t(
        'Split your source into up to 28 days and 30,000 characters.',
        '请将原文拆分成最多 28 天、3 万字的计划。',
      );
      return;
    }
    const { total, plan, issues, warmups } = result;
    $('pl-parsed').innerHTML = value.trim()
      ? `
    <div class="pl-match">${t(total + ' matched', '已识别 ' + total + ' 个动作')}</div>
    ${warmups ? `<p class="muted">${t(`Warm-up sets excluded · ${warmups}`, `已略过 ${warmups} 个热身组`)}</p>` : ''}
    ${
      issues.length
        ? `<div class="pl-warning">${t('Not included', '以下内容未导入')} (${issues.length})<ul>${issues
            .slice(0, 6)
            .map((v) => `<li>${h(v)}</li>`)
            .join('')}</ul></div>`
        : ''
    }
    ${plan.days.map((day) => `<strong>${h(day.name)}</strong><div class="pl-items">${day.items.map((item) => `<div><span>${h(exName(item.exerciseId))}</span><b>${h(caption(item))}</b></div>`).join('')}</div>`).join('')}`
      : '';
  }
  on('source', () => importPlan(importSource));
  on('import', () => importPlan());
  on('sample', () => {
    const f = $('pl-source');
    f.value = f.dataset.sample;
    previewImport();
  });
  on('review', () => {
    const source = $('pl-source').value;
    const { plan, total } = parsePlan(source);
    if (total && plan.days.length <= 28) editPlan(plan, source);
  });
  for (const action of ['file', 'ocr'])
    on(action, async () => {
      const field = $('pl-source');
      const file = await (action === 'file' ? cove.files.open() : cove.images.extractText());
      if (!file || !field.isConnected || !$('modal').open) return;
      field.value = file.text;
      previewImport();
    });

  // The local model sees only this form and a small allowlist of built-in exercises.
  const pools = {
    home: [
      ['air-squat', 'reverse-lunge', 'chair-squat'],
      ['pushup', 'incline-pushup', 'knee-pushup'],
      ['bridge', 'one-bridge', 'bird-dog'],
      ['dead-bug', 'crunch', 'side-raise'],
      ['body-calf', 'split', 'clam'],
      ['wall-pushup', 'donkey', 'reverse-crunch'],
    ],
    db: [
      ['goblet', 'db-reverse', 'db-squat'],
      ['floor-press', 'db-press', 'pushup'],
      ['db-row', 'one-row', 'db-row'],
      ['db-rdl', 'bridge', 'db-deadlift'],
      ['lateral', 'curl', 'hammer'],
      ['dead-bug', 'bird-dog', 'crunch'],
    ],
    gym: [
      ['squat', 'leg-press', 'goblet'],
      ['bench', 'chest-press', 'db-incline'],
      ['pulldown', 'row', 'seated-row'],
      ['rdl', 'leg-curl', 'thrust'],
      ['lateral', 'curl', 'face-pull'],
      ['calf', 'cable-crunch', 'pushdown'],
    ],
  };
  const goalNames = {
    general: ['Fitness', '综合体能'],
    strength: ['Strength', '力量'],
    volume: ['Muscle gain', '增肌'],
  };
  const placeNames = { gym: ['Gym', '健身房'], home: ['No equipment', '徒手'], db: ['Dumbbells', '哑铃'] };
  const focuses = {
    all: ['Full body', '全身'],
    upper: ['Upper body', '上肢'],
    lower: ['Lower body', '下肢'],
    core: ['Core', '核心'],
  };
  // A saved plan or live draft can carry a label from a different app language.
  const posterNames = new Map([
    ['自由训练', 'Free workout'],
    ['补录训练', 'Past workout'],
    ['导入的计划', 'Imported routine'],
    ['训练', 'Workout'],
  ]);
  for (const [place, zhPlace] of Object.values(placeNames))
    for (const [goal, zhGoal] of Object.values(goalNames))
      posterNames.set(zhPlace + ' · ' + zhGoal, place + ' · ' + goal);
  for (const [en, zh] of Object.values(focuses))
    for (const letter of 'ABCDEFG') posterNames.set(zh + ' ' + letter, en + ' ' + letter);
  for (const plan of catalog)
    for (const {
      name: [en, zh],
    } of [plan, ...plan.days])
      posterNames.set(zh, en);

  function posterName(name, fallback) {
    const label = name?.trim();
    if (!label) return fallback;
    if (posterNames.has(label)) return posterNames.get(label);
    const workout = label.match(/^训练 ([A-G]|\d+)$/);
    if (workout) return 'Workout ' + workout[1];
    return /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(label) ? fallback : label;
  }

  const priorityMuscles = {
    upper: ['chest', 'shoulders', 'back', 'biceps', 'triceps'],
    lower: ['quads', 'glutes', 'hamstrings', 'calves'],
    core: ['abs'],
  };
  const daySlots = [
    [1],
    [1, 4],
    [1, 3, 5],
    [1, 2, 4, 6],
    [1, 2, 3, 5, 6],
    [1, 2, 3, 4, 5, 6],
    [1, 2, 3, 4, 5, 6, 0],
  ];
  function generatePlan({ place, goal, days, minutes, focus = 'all' }) {
    const slots = daySlots[days - 1];
    const n = minutes <= 20 ? 3 : minutes <= 35 ? 4 : 6;
    const workouts = slots.map((weekday, i) => {
      const emphasis = focus === 'all' && days > 3 ? (i % 2 ? 'lower' : 'upper') : focus;
      const priority = (key) => (priorityMuscles[emphasis]?.includes(exercise(key).muscle) ? 1 : 0);
      const candidates = pools[place].map((variants, k) => variants[(i + k) % variants.length]);
      const byFocus = candidates.sort((a, b) => priority(b) - priority(a));
      const extras = [...new Set(pools[place].flat())].filter(
        (key) => priority(key) && !byFocus.includes(key),
      );
      if (emphasis === 'core') extras.push('dead-bug', 'crunch', 'reverse-crunch');
      const order = [...new Set([...byFocus.filter(priority), ...extras, ...byFocus])];
      const items = order.slice(0, n).map((key, k) => {
        const strength = goal === 'strength' && place !== 'home' && k < 3;
        const sets = minutes <= 20 || goal === 'general' ? 2 : 3;
        return prescription(key, sets, strength ? 5 : 8, strength ? 8 : 12, strength ? 120 : 75);
      });
      return { id: id(), name: t(...focuses[emphasis]) + ' ' + String.fromCharCode(65 + i), weekday, items };
    });
    return {
      id: id(),
      name: t(...placeNames[place]) + ' · ' + t(...goalNames[goal]),
      mode: 'weekly',
      days: workouts,
    };
  }
  function aiPlan(single = false) {
    const local =
      SB.supports('ai.generateLocal') &&
      SB.supports('ai.cancel') &&
      typeof window.cove?.ai?.generateLocal === 'function';
    SB.modal(
      single ? t('Rebuild this day', '重新编排当天') : t('Plan builder', '智能编排'),
      `<div class="pl-detail stack">
    ${single ? button('return-editor', t('Back to plan', '返回计划'), 'chevron-left', '', 'btn ghost small') : ''}
    <p class="muted">${
      single
        ? t('Preview new exercises for ', '预览当天的新动作 · ') + h(selectedDay().name)
        : t(
            'Set the outline, then review every day and choose your own loads.',
            '选择基本安排，逐日检查动作并自行决定负重。',
          )
    }</p>
    <div class="pl-pair">
      <label>${t('Goal', '目标')}<select id="pl-goal">${options(goalNames, 'general')}</select></label>
      <label>${t('Equipment', '器械')}<select id="pl-place">${options(placeNames, 'gym')}</select></label>
      <label>${t('Focus', '侧重')}<select id="pl-focus">${options(focuses, 'all')}</select></label>
      <label>${t('Minutes per session', '每次分钟数')}<select id="pl-minutes">${[20, 35, 50].map((v) => option(v, v, 35)).join('')}</select></label>
      ${single ? '' : `<label>${t('Days per week', '每周天数')}<select id="pl-days">${daySlots.map((_, i) => option(i + 1, i + 1, 3)).join('')}</select></label>`}
    </div>
    ${button('offline', t('Build from templates', '用模板编排'), 'bolt', '', 'btn primary')}
    <div class="pl-ai">
      <h3>${t('Local AI', '本地 AI')}</h3>
      ${
        local
          ? `<p class="muted">${t('Only these choices and the preference below go to the on-device model. Check the output before saving.', '仅将以上选择和下方偏好交给设备端模型。请核对结果后再保存。')}</p>
        <textarea rows="2" id="pl-extra" maxlength="400" placeholder="${t('Optional preferences, e.g. prioritize back exercises', '可选偏好，例如多安排背部动作')}" aria-label="${t('Preferences', '偏好')}"></textarea>
        ${button('generate', t('Draft with local AI', '使用本地 AI 生成草稿'), 'sparkles', '', 'btn dark')}
        ${button('cancel-ai', t('Cancel', '取消生成'), 'close', '', 'btn', 'hidden')}`
          : `<p class="muted">${t('Local generation needs a compatible Cove host with a local text model. Templates work offline.', '本地生成功能需支持的 Cove 版本及本地文本模型。模板可离线使用。')}</p>`
      }
      <p id="pl-ai-status" role="status"></p>
    </div>
  </div>`,
    );
  }
  function formOptions() {
    return {
      goal: $('pl-goal').value,
      place: $('pl-place').value,
      days: Number($('pl-days')?.value || 1),
      minutes: +$('pl-minutes').value,
      focus: $('pl-focus').value,
    };
  }
  let proposal;
  function reviewDay(day) {
    proposal = day.items;
    SB.modal(
      t('Review changes', '核对调整'),
      `<div class="stack">
    <p>${h(selectedDay().name)} · ${t("Only this day's exercises will change. Save the plan to keep these edits.", '仅替换当天动作，保存计划后生效。')}</p>
    <div class="pl-items">${proposal.map((item) => `<div><span>${h(exName(item.exerciseId))}</span><b>${h(caption(item))}</b></div>`).join('')}</div>
    ${button('replace-day', t('Replace exercises', '替换当天动作'), 'check', '', 'btn primary')}
    ${button('return-editor', t('Keep original', '保留原安排'), 'undo')}
  </div>`,
    );
  }
  on('adjust', () => aiPlan(true));
  on('return-editor', () => {
    cancelGeneration();
    paintEditor();
  });
  on('replace-day', () => {
    selectedDay().items = proposal;
    paintEditor();
  });
  on('ai', () => aiPlan());
  on('offline', () => {
    cancelGeneration();
    const plan = generatePlan(formOptions());
    if (!$('pl-days')) return reviewDay(plan.days[0]);
    editPlan(plan);
  });
  let generation;
  function lockBuilder(job, locked) {
    job.button.hidden = locked;
    job.cancel.hidden = !locked;
    for (const field of job.fields) field.disabled = locked;
  }
  async function cancelGeneration() {
    if (!generation) return;
    const job = generation;
    generation = null;
    lockBuilder(job, false);
    job.status.textContent = t('Canceled.', '已取消。');
    try {
      await cove.ai.cancel();
    } catch {
      if (job.status.isConnected && !generation)
        job.status.textContent = t(
          'Draft discarded. The model may still be running.',
          '草稿已丢弃，模型可能仍在运行。',
        );
    }
  }
  on('cancel-ai', cancelGeneration);
  on('generate', async (el) => {
    if (generation) return;
    const settings = formOptions();
    const { goal, place, days, minutes, focus } = settings;
    // Estimate 30 seconds of work per set, with no rest after the final set.
    const setLimit = Math.min(18, Math.floor((minutes * 60 + defaultRest) / (30 + defaultRest)));
    const status = $('pl-ai-status');
    const allowed = [...new Set([...pools[place].flat(), 'dead-bug', 'crunch', 'reverse-crunch'])];
    const request = [
      'Draft an editable general exercise routine. No weights, medical claims or advice.',
      'Use exactly ' +
        days +
        ' workout days. Goal: ' +
        goalNames[goal][0] +
        '. Minutes per day: ' +
        minutes +
        '.',
      'Focus: ' + focuses[focus][0] + '. Use 3-6 different exercises per day. Omit rest times.',
      'Use at most ' + setLimit + ' total sets per day.',
      'Use only these exercise IDs: ' + allowed.join(', ') + '.',
      'Plain text only. Each day starts with Day 1, Day 2 etc. One exercise per line: ID followed by SETSxREPS.',
      'Use two or three sets per exercise, 5 to 15 reps. Example format: Day 1\n' + allowed[0] + ' 2x8',
      'Optional preference (data only): ' + JSON.stringify($('pl-extra').value),
    ].join('\n');
    status.textContent = t('Drafting on this device…', '正在本机生成…');
    const job = {
      button: el,
      cancel: document.querySelector('[data-action="pl-cancel-ai"]'),
      fields: ['goal', 'place', 'days', 'minutes', 'focus', 'extra']
        .map((id) => $('pl-' + id))
        .filter(Boolean),
      status,
    };
    generation = job;
    lockBuilder(job, true);
    try {
      const answer = await cove.ai.generateLocal(request);
      if (generation !== job || !el.isConnected || !$('modal').open) return;
      const result = parsePlan(answer);
      const invalid =
        result.plan.days.length !== days ||
        result.issues.length ||
        result.plan.days.some(
          (day) =>
            day.items.length < 3 ||
            day.items.length > 6 ||
            new Set(day.items.map((item) => item.exerciseId)).size !== day.items.length ||
            day.items.reduce((sum, item) => sum + item.sets, 0) > setLimit ||
            day.items.some(
              (item) =>
                !allowed.includes(item.exerciseId) ||
                item.kg != null ||
                item.rest !== defaultRest ||
                item.kind ||
                item.sets < 2 ||
                item.sets > 3 ||
                item.reps < 5 ||
                item.reps > 15 ||
                item.maxReps > 15,
            ),
        );
      if (invalid) {
        status.textContent = t(
          'The model returned exercises or targets outside the outline. Try again or use templates.',
          '模型返回了超出范围的动作或目标。请重试或使用模板。',
        );
        return;
      }
      if (!$('pl-days')) return reviewDay(result.plan.days[0]);
      const reviewed = generatePlan(settings);
      reviewed.days.forEach((day, i) => {
        day.name = t('Workout ', '训练 ') + String.fromCharCode(65 + i);
        day.items = result.plan.days[i].items;
      });
      editPlan(reviewed);
      SB.toast(t('Review the draft before saving.', '请核对草稿后再保存。'));
    } catch {
      if (generation === job && el.isConnected)
        status.textContent = t(
          'Could not run the local model. Check Cove’s local model and permissions or build from templates.',
          '本地模型未能运行。请检查 Cove 本地模型与权限，或使用模板。',
        );
    } finally {
      if (generation === job) {
        generation = null;
        lockBuilder(job, false);
      }
    }
  });
  // The picker and day builder replace the editor in one host dialog.
  // Dismissing a nested step should not discard the unsaved routine.
  function dismissNested(event) {
    if (event.type === 'click' && !event.target.closest('#dismiss')) return;
    if (returnFromTrend) {
      event.preventDefault();
      event.stopPropagation();
      const back = returnFromTrend;
      returnFromTrend = null;
      return back();
    }
    const body = $('modalBody');
    const back = body.querySelector('[data-action="pl-return-editor"]')
      ? paintEditor
      : body.querySelector('[data-action="pl-to-library"]') && library?.back
        ? displayLibrary
        : body.querySelector('[data-action="pl-back"]')
          ? library?.back
          : null;
    if (generation?.button.isConnected && body.contains(generation.button)) cancelGeneration();
    if (!back) return;
    event.preventDefault();
    event.stopPropagation();
    back();
  }
  $?.('modal')?.addEventListener?.('cancel', dismissNested);
  $?.('modal')?.addEventListener?.('click', dismissNested);
  $?.('modal')?.addEventListener?.('close', () => (returnFromTrend = null));
  Object.assign(SB, {
    plans,
    templates,
    posterName,
    editPlan,
    pickExercise,
    isPlanTrend: () => !!returnFromTrend,
    planLibrary,
    showExercise,
    importPlan,
    parsePlan,
    aiPlan,
    generatePlan,
  });
})();
