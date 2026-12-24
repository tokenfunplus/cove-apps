'use strict';
(() => {
  const { $, h, t, icon, on, today, shift, date } = SB;
  let page = 'today',
    todayShown,
    received = '',
    busy = false;
  const pending = new Map();
  const pages = () => [
    ['today', 'grid', t('Today', '今天')],
    ['plans', 'book', t('Plans', '计划')],
    ['progress', 'trend', t('Progress', '进步')],
    ['body', 'user', t('Body', '身体')],
    ['nutrition', 'food', t('Nutrition', '饮食')],
  ];
  function homePlan() {
    const active = SB.get('pref', 'active');
    const saved = SB.get('plan', active?.planId);
    const plan = saved || SB.templates()[0];
    const { days } = plan;
    const index =
      plan.mode === 'weekly'
        ? days.findIndex((d) => d.weekday === new Date().getDay())
        : saved
          ? SB.cycleIndex(plan, active, today())
          : 0;
    const day = days[index] || { name: t('Rest day', '休息日'), items: [] };
    return { plan, day, index, saved };
  }
  function week() {
    const now = today();
    const first = shift(now, -((new Date().getDay() + 6) % 7));
    const logs = SB.records('session').filter((s) => s.day >= first && s.day <= now);
    const trained = new Set(logs.map((s) => s.day));
    const days = Array.from({ length: 7 }, (_, n) => {
      const key = shift(first, n),
        log = trained.has(key);
      const weekday = SB.zh
        ? `<span><span class="week-prefix">周</span>${'一二三四五六日'[n]}</span>`
        : date(key, { weekday: 'short' });
      const label = date(key) + (log ? t(', workout saved', '，已训练') : '');
      return `<button data-action="home-date" data-day="${key}" aria-label="${label}" ${key === now ? 'aria-current="date"' : key > now ? 'disabled' : ''}>
        ${weekday}
        <b class="${key === now ? 'selected' : log ? 'logged' : ''}">${log ? icon('check', 16) : +key.slice(-2)}</b>
      </button>`;
    }).join('');
    const total = logs.reduce((a, s) => a + SB.summary(s).volume, 0),
      mins = Math.round(logs.reduce((a, s) => a + s.ended - s.started, 0) / 60000);
    return {
      strip: `<div class="week strip">${days}</div>`,
      card: `<section class="panel"><div class="between"><h2>${t('This week', '本周训练')}</h2>
      <button class="sb-link" data-action="nav" data-to="progress" aria-label="${t('Progress', '查看进步')}">${icon('arrow-right')}</button></div>
      <div class="week">${days}</div>
      <div class="week-data">${[
        [logs.length, t('Workouts', '训练次数')],
        [mins, t('Minutes', '分钟')],
        [Math.round(SB.kg(total)).toLocaleString(), t('Volume', '容量') + ' · ' + SB.unit],
      ]
        .map(([n, l]) => `<div><b>${n}</b><small>${l}</small></div>`)
        .join('')}</div>
    </section>`,
    };
  }
  function daily() {
    const day = today(),
      macro = SB.macroSummary(day),
      kg = SB.lastWeight();
    const protein =
      macro.protein == null
        ? t('Protein incomplete', '蛋白质数据不全')
        : Math.round(macro.protein) + t(' g protein', ' g 蛋白质');
    const meal =
      macro.kcal || SB.records('meal').some((m) => m.day === day)
        ? Math.round(macro.kcal) + ' kcal · ' + protein
        : t('Log a meal', '记录一餐');
    const entry = (act, sym, title, detail) => `<button class="home-log between" data-action="${act}">
      <div class="row"><span class="log-symbol ${act}">${icon(sym, 21)}</span><div><b>${title}</b><small>${detail}</small></div></div>
      <span class="icon-btn">${icon('plus', 18)}</span></button>`;
    return `<section class="panel"><h2>${t('Daily log', '日常记录')}</h2>
      ${entry('meal', 'food', t('Nutrition', '饮食'), meal)}
      ${entry('weight', 'scale', t('Body weight', '体重'), kg ? SB.kg(kg) + ' ' + SB.unit : t('Add measurement', '添加测量数据'))}</section>`;
  }
  function homeLine(i, k) {
    const ex = SB.exercise(i.exerciseId),
      prev = SB.previous(ex.id);
    const sets = Array.isArray(i.sets) ? i.sets.length : i.sets;
    const reps = i.seconds
      ? i.seconds + 's'
      : i.reps
        ? i.reps + (i.maxReps > i.reps ? '–' + i.maxReps : '')
        : '';
    return `<button class="home-line" data-action="ex" data-id="${h(ex.id)}">
      <span class="num">${String(k + 1).padStart(2, '0')}</span>
      <span class="pic">${SB.muscleThumb(ex.muscle)}</span>
      <div><b>${h(SB.exName(ex.id))}</b><small>${prev.length ? t('Last · ', '上次 · ') + prev.map((v) => SB.describe(ex.id, v)).join(' / ') : h(SB.muscleName(ex.muscle)) + ' · ' + h(SB.equipmentName(ex.equipment))}</small></div>
      <span class="meta">${i.kind === 'drop' ? t('Drop · ', '递减 · ') : ''}${sets} ${reps ? '× ' + reps : t(sets === 1 ? 'set' : 'sets', '组')}</span>${icon('chevron-right', 16)}
    </button>`;
  }
  function completedToday() {
    const sessions = SB.records('session')
      .filter((s) => s.day === today())
      .sort((a, b) => b.started - a.started);
    if (!sessions.length) return '';
    return `<section class="panel home-completed"><h2>${t('Completed today', '今天已完成')}</h2>
      ${sessions
        .map((s) => {
          const { work, volume } = SB.summary(s);
          return `<button class="home-line" data-action="view" data-id="${h(s.id)}">
          <span class="log-symbol">${icon('check', 19)}</span>
          <div><b>${h(s.name)}</b><small>${SB.duration(Math.max(0, Math.round((s.ended - s.started) / 1000)))} · ${work} ${t(work === 1 ? 'working set' : 'working sets', '个正式组')}</small></div>
          <span class="meta">${SB.kg(volume)} ${SB.unit}</span>${icon('chevron-right', 16)}
        </button>`;
        })
        .join('')}</section>`;
  }
  const portraits = ['power', 'sprint', 'strength', 'victory', 'cool', 'athlete', 'rest', 'legs'];
  function cover(items, rest) {
    const pinned = SB.config().cover;
    if (portraits.includes(pinned)) return pinned;
    const lower = items.filter((i) =>
      ['quads', 'calves', 'glutes', 'hamstrings'].includes(SB.exercise(i.exerciseId)?.muscle),
    );
    const group = rest
      ? ['cool', 'rest']
      : lower.length > items.length / 2
        ? ['strength', 'legs', 'sprint']
        : ['power', 'sprint', 'strength', 'victory', 'athlete'];
    const dateSeed = Math.floor(Date.parse(today()) / 86400000);
    return group[dateSeed % group.length];
  }
  function covers() {
    const chosen = SB.config().cover || 'auto';
    SB.modal(
      t('Poster artwork', '海报人物'),
      `<div class="stack"><p>${t('Rotate by workout and day or pick one illustration.', '按训练和日期轮换，也可以固定一张插画。')}</p>
      <button class="btn" aria-pressed="${chosen === 'auto'}" data-action="poster-pick" data-key="auto">${t('Automatic', '自动轮换')} ${chosen === 'auto' ? icon('check') : ''}</button>
      <div class="portrait-grid">${portraits.map((src, i) => `<button data-action="poster-pick" data-key="${src}" aria-pressed="${src === chosen}" aria-label="${t('Illustration ', '插画 ')}${i + 1}"><img alt="" data-portrait="${src}"></button>`).join('')}</div></div>`,
    );
    for (const img of document.querySelectorAll('[data-portrait]')) img.src = img.dataset.portrait + '.webp';
  }
  on('covers', covers);
  on('poster-pick', async (el) => {
    await SB.save('pref', { ...SB.config(), id: 'settings', cover: el.dataset.key });
    SB.close();
    render();
  });
  function home() {
    const { plan, day, saved, index } = homePlan(),
      active = SB.live(),
      items = active?.items || day.items;
    const rest = !active && !items.length;
    const artwork = cover(items, rest);
    const completed = completedToday(),
      weekly = week();
    const count = active ? SB.summary(active).total : items.reduce((a, i) => a + i.sets, 0);
    const tag = active ? 'In progress' : saved ? SB.posterName(plan.name, 'My plan') : 'Starter workout';
    const label = rest ? 'Rest day' : SB.posterName(active?.name || day.name, 'My workout');
    const restAction = plan.mode === 'cycle' ? 'Next day' : 'Choose';
    return `<div class="page-head home-title"><div><h1>${t('Today', '今天')}</h1><p class="muted">${date(today(), { weekday: 'long', month: 'long', day: 'numeric' })}</p></div>
      <button class="btn" data-action="new">${icon('plus', 17)} ${t('New workout', '新建训练')}</button></div>
      <div class="home-grid"><div class="stack">
        <section class="hero" data-cover="${artwork}" lang="en" translate="no">
          <img class="hero-art" alt="" data-src="${artwork}.webp">
          <svg viewBox="0 0 60 70" class="zap" aria-hidden="true"><g stroke="#14243c" stroke-linejoin="round" stroke-width="2"><path fill="#fff9e9" d="M38 46 10 21 21 14Z M48 40 41 5 54 8Z"/><path fill="#de3026" d="M34 57 4 52 9 40Z"/></g></svg>
          <div class="eyebrow"><span aria-hidden="true">★</span> <b title="${h(tag)}">${h(tag)}</b></div><h2 class="${label.length > 11 ? 'long' : label.length > 5 ? 'medium' : ''}" title="${h(label)}">${h(label)}</h2>
          <div class="row hero-meta">${
            rest
              ? 'No session today'
              : `<span>${icon('dumbbell', 16)}${items.length} ${items.length === 1 ? 'exercise' : 'exercises'}</span><span>${icon('chart', 16)}${count} ${count === 1 ? 'set' : 'sets'}</span>`
          }</div>
          <div class="row hero-actions">
            <button class="btn primary" data-action="begin">${active ? 'Resume' : rest ? restAction : 'Start'} ${icon('arrow-right', 19)}</button>
            <button class="icon-btn" data-action="home-more" aria-label="More options">${icon('more')}</button>
          </div>
        </section>
        ${label === 'My workout' && (active?.name || day.name) ? `<strong class="sb-original">${h(active?.name || day.name)}</strong>` : ''}
        ${weekly.strip}
        ${SB.coachBar?.() || ''}
        ${completed}
        ${
          rest && completed
            ? ''
            : `<section class="panel home-exercises"><div class="between"><h2>${t('Exercises', '训练动作')}</h2><button data-action="library" class="sb-link">${t('Library', '动作库')}${icon('chevron-right', 15)}</button></div>
        ${items.map(homeLine).join('') || `<div class="empty">${t('Explore your saved plans for another day.', '去计划中查看下一次训练安排。')}</div>`}</section>`
        }
      </div>
      <aside class="stack">${weekly.card}${daily()}
        <button class="ai-link between" data-action="ai"><span>${icon('sparkles')}${SB.supports('ai.generateLocal') ? t('Plan with local AI', '本地 AI 制定计划') : t('Plan builder', '智能编排')}</span>${icon('arrow-right', 18)}</button>
      </aside></div>`;
  }
  function theme() {
    const root = document.documentElement;
    const pref = SB.config().theme;
    root.dataset.theme =
      (pref && pref !== 'auto' ? pref : root.dataset.coveTheme) ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  function render() {
    theme();
    document.documentElement.lang = t('en', 'zh-CN');
    const live = SB.live();
    if (!live && page === 'workout') page = 'today';
    todayShown = today();
    const workout = page === 'workout';
    document.body.classList.toggle('in-workout', workout);
    $('topbar').innerHTML =
      `<button data-action="nav" data-to="today" class="brand" aria-label="Setbook"><img alt="Setbook" data-src="name.png"></button>
      ${page === 'today' ? `<div class="head-new"><button data-action="new">${icon('plus', 16)} ${t('Workout', '新建训练')}</button></div>` : ''}
      <button id="settings"  class="icon-btn" data-action="settings" aria-label="${t('Settings', '设置')}">${icon('settings')}</button>`;
    $('tabs').innerHTML = pages()
      .map(
        ([k, i, l]) =>
          `<button class="tab" data-action="nav" data-to="${k}" ${page === k ? 'aria-current="page"' : ''}>${icon(i, 18)}${l}</button>`,
      )
      .join('');
    $('page').innerHTML = page === 'today' ? home() : SB[page]();
    $('resume').innerHTML =
      live && !workout
        ? `<button class="wk-bar" data-action="nav" data-to="workout"><b>${t('Resume', '继续')} · ${h(live.name)}</b><span id="resume-clock"></span>${icon('arrow-right')}</button>`
        : '';
    SB['after' + page[0].toUpperCase() + page.slice(1)]?.();
    // The phone host resolves packaged files when assigning the src property.
    for (const img of document.querySelectorAll('img[data-src]')) img.src = img.dataset.src;
    SB.tick();
    status();
  }
  function go(dest) {
    SB.close();
    page = dest;
    render();
    window.scrollTo(0, 0);
  }
  function status() {
    const ctx = cove.ui.getContext();
    SB.recordState?.(ctx);
    const text =
      ctx.phone && !ctx.connected
        ? t('Connection lost. Keep this view open.', '连接中断，请保留此页面。')
        : !SB.canEdit()
          ? t('Read only. Enable editing when pairing.', '只读模式，配对时可启用编辑。')
          : SB.isStale()
            ? t('Save unconfirmed. Check records before retrying.', '保存未确认，重试前请核对记录。')
            : '';
    $('status').hidden = !text;
    $('status').innerHTML =
      text + (SB.isStale() ? ` <button data-action="refresh">${t('Refresh', '刷新')}</button>` : '');
  }
  Object.assign(SB, { render, go, status, homePlan });
  on('refresh', () => SB.sync(true));
  on('nav', (el) => go(el.dataset.to));
  on('begin', async () => {
    if (SB.live()) return go('workout');
    const { plan, day, index, saved } = homePlan();
    if (!day.items.length) {
      if (plan.mode === 'weekly') return go('plans');
      const n = plan.days
        .map((_, i) => (index + 1 + i) % plan.days.length)
        .find((k) => plan.days[k].items.length);
      await SB.save('pref', { id: 'active', planId: plan.id, index: n ?? 0 });
      return render();
    }
    if (!saved) {
      plan.id = SB.id();
      await SB.batch([
        { type: 'pref', id: 'active', value: { id: 'active', planId: plan.id, index } },
        { type: 'plan', id: plan.id, value: plan },
      ]);
    }
    return SB.start(plan, day);
  });
  on('home-date', (el) => {
    const day = el.dataset.day;
    const sessions = SB.records('session').filter((s) => s.day === day);
    if (sessions.length === 1) return SB.historyDetail(sessions[0].id);
    SB.modal(
      date(day),
      `<div class="stack">${sessions.map((s) => `<button class="btn" data-action="view" data-id="${h(s.id)}">${h(s.name)}</button>`).join('')}
      <button class="btn primary" data-action="backfill" data-day="${day}">${t('Log workout', '补录训练')}</button></div>`,
    );
  });
  on('view', (el) => SB.historyDetail(el.dataset.id));
  on('ex', (el) => SB.showExercise(el.dataset.id));
  on('weight', () => SB.logBody());
  on('meal', () => SB.addMeal());
  on('ai', () => SB.aiPlan());
  on('library', () => SB.planLibrary());
  on('free', () => SB.newWorkout());
  on('backfill', (el) => SB.editSession(null, el.dataset.day));
  on('edit-today', () => {
    const { plan, saved } = homePlan();
    SB.editPlan(saved ? plan : { ...plan, id: SB.id() });
  });
  on('plan-new', () => SB.editPlan());
  on('paste', () => SB.importPlan(''));
  on('last', (el) => SB.repeat(el.dataset.id));
  function tools(title, actions) {
    SB.modal(
      title,
      `<div class="stack sb-toolbox">${actions
        .filter(Boolean)
        .map(
          ([action, i, l, attrs = '']) =>
            `<button data-action="${action}" class="btn" ${attrs}>${icon(i)}${h(l)}</button>`,
        )
        .join('')}</div>`,
    );
  }
  function inbox() {
    const drafts = SB.records('inbox').reverse();
    SB.modal(
      t('Browser drafts', '浏览器草稿'),
      `<div class="stack sb-inbox">
      <p class="muted">${t('Saved in this copy. Deleting a draft keeps plans you already imported.', '保存在本地副本中。删除草稿不会影响已导入的计划。')}</p>
      ${
        drafts
          .map(
            (d) => `<div class="between">
        <button data-action="inbox-open" class="sb-link" data-id="${h(d.id)}">${h(d.text.trim().slice(0, 96))}</button>
        <button data-action="inbox-remove" class="icon-btn" aria-label="${t('Delete draft', '删除草稿')}" data-id="${h(d.id)}">${icon('trash', 18)}</button>
      </div>`,
          )
          .join('') || t('No drafts.', '暂无草稿。')
      }
    </div>`,
    );
  }
  on('inbox', inbox);
  on('inbox-open', (el) => SB.importPlan(SB.get('inbox', el.dataset.id).text));
  on('inbox-remove', async (el) => {
    if (!(await SB.confirm(t('Delete this draft?', '删除这条草稿？')))) return;
    await SB.remove('inbox', el.dataset.id);
    inbox();
  });
  on('home-more', () =>
    tools(t('Workout options', '训练选项'), [
      ['covers', 'image', t('Poster artwork', '海报人物')],
      ['edit-today', 'edit', t('Edit plan', '编辑计划')],
      ['nav', 'book', t('Choose a different plan', '切换训练计划'), 'data-to="plans"'],
      SB.records('inbox').length && ['inbox', 'book', t('Browser drafts', '浏览器草稿')],
      ['paste', 'download', t('Import workout text', '导入训练文本')],
      ['library', 'dumbbell', t('Exercise library', '动作库')],
    ]),
  );
  on('new', () => {
    if (SB.live()) return go('workout');
    const last = SB.records('session').sort((a, b) => b.day.localeCompare(a.day) || b.started - a.started)[0];
    tools(t('New workout', '新建训练'), [
      ['free', 'plus', t('Start empty workout', '开始自由训练')],
      last && ['last', 'history', t('Repeat · ', '重复 · ') + last.name, `data-id="${h(last.id)}"`],
      ['nav', 'book', t('Pick a template', '选择训练模板'), 'data-to="plans"'],
      ['plan-new', 'edit', t('Create a plan', '创建训练计划')],
      [
        'ai',
        'sparkles',
        SB.supports('ai.generateLocal')
          ? t('Plan with local AI', '本地 AI 制定计划')
          : t('Plan builder', '智能编排'),
      ],
      ['backfill', 'calendar', t('Log a past workout', '补录历史训练')],
    ]);
  });
  function settings() {
    const pref = SB.config();
    const group = (key, name, choices, current) =>
      `<div><h3>${name}</h3><div class="sb-choices" style="margin-top:10px">${choices.map(([value, label]) => `<button class="chip ${current === value ? 'active' : ''}" data-action="pref" data-key="${key}" data-value="${value}">${label}</button>`).join('')}</div></div>`;
    SB.modal(
      t('Settings', '设置'),
      `<div class="stack">
      ${group(
        'lang',
        t('Language', '语言'),
        [
          ['en', 'English'],
          ['zh', '简体中文'],
        ],
        t('en', 'zh'),
      )}
      ${group(
        'theme',
        t('Appearance', '外观'),
        [
          ['auto', t('Cove', '跟随 Cove')],
          ['light', t('Light', '浅色')],
          ['dark', t('Dark', '深色')],
        ],
        pref.theme || 'auto',
      )}
      ${group(
        'unit',
        t('Training weight', '训练重量'),
        [
          ['kg', 'kg'],
          ['lb', 'lb'],
        ],
        SB.unit,
      )}
      <button class="btn" data-action="covers">${icon('image')}${t('Poster artwork', '海报人物')}</button>
      <div><h3>${t('Weight increment', '重量步长')} · ${SB.unit}</h3><div class="row" style="margin-top:10px"><input id="increment" aria-label="${t('Weight increment', '重量步长')}" type="number" inputmode="decimal" required min="0.01" step="0.01" max="100" value="${pref.step || 2.5}"><button class="btn" data-action="save-step">${t('Apply', '应用')}</button></div></div>
      ${group(
        'share',
        t('Workout summaries for Chat', '聊天训练摘要'),
        [
          [false, t('Off', '关闭')],
          [true, t('Allow review', '允许手动选择')],
        ],
        !!pref.share,
      )}
      <p class="muted">${t('Records stay in this copy. To keep shared summaries local, enable “Only on this Mac” in Chat before sending. Photos, meals and personal notes are excluded.', '记录保存在此应用副本。分享摘要前请在聊天中启用“仅在此 Mac 上”，避免发送到外部模型。摘要不包含照片、饮食和个人备注。')}</p>
      ${SB.supports('files.save') ? `<button class="btn" data-action="export">${icon('download')}${t('Export training CSV', '导出训练 CSV')}</button><p class="muted">${t('Import these sets as a plan. A CSV cannot restore workout history or other app data.', '可将导出的组记录作为计划导入。CSV 无法还原训练历史或其他应用数据。')}</p>` : ''}
    </div>`,
    );
  }
  on('settings', settings);
  on('save-step', async () => {
    const field = $('increment');
    if (!field.reportValidity()) return;
    await SB.save('pref', { ...SB.config(), id: 'settings', step: +field.value });
    SB.toast(t('Increment saved.', '已保存重量步长。'));
  });
  on('pref', async (el) => {
    const { key, value } = el.dataset;
    await SB.save('pref', {
      ...SB.config(),
      id: 'settings',
      [key]: key === 'share' ? value === 'true' : value,
    });
    render();
    settings();
  });
  on('export', async () => {
    const rows = [['Day', 'Session', 'Exercise', 'Type', 'kg', 'Reps', 'Seconds', 'km', 'RPE']];
    for (const s of SB.records('session')) {
      for (const i of s.items) {
        const mode = SB.exercise(i.exerciseId)?.mode;
        const timed = mode === 'time' || mode === 'distance';
        for (const v of i.sets) {
          if (!v.done) continue;
          rows.push([
            s.day,
            s.name,
            SB.exName(i.exerciseId),
            v.kind || 'work',
            mode === 'weight' || mode === 'assisted' ? v.kg : null,
            timed ? null : v.reps,
            timed ? v.seconds : null,
            mode === 'distance' ? v.km : null,
            v.rpe,
          ]);
        }
      }
    }
    const csv = (v) =>
      '"' +
      String(v ?? '')
        .replace(/^\s*[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    await cove.files.save({
      name: 'setbook-' + today() + '.csv',
      text: rows.map((row) => row.map(csv).join(',')).join('\r\n'),
    });
  });
  async function drain() {
    if (!pending.size || busy || $('modal').open) return;
    const [key, { source, text, method }] = pending.entries().next().value;
    pending.delete(key);
    busy = true;
    try {
      let raw = text;
      if (source) {
        if (!SB.supports('ui.' + method)) return;
        raw = source.text ?? [source.headers, ...source.rows].map((row) => row.join('\t')).join('\n');
        if (!SB.get('inbox', key)) await SB.save('inbox', { id: key, text: raw });
        await cove.ui[method](key);
      }
      received = key;
      pending.delete(key);
      SB.importPlan(raw);
    } finally {
      busy = false;
    }
  }
  function receive(ctx) {
    const source = ctx.browserSelection || ctx.browserTable;
    const text = ctx.handoff?.text || ctx.suggestedText?.text;
    const key = source?.id || (text?.trim() && (ctx.handoff?.id || text));
    if (!key) {
      received = '';
      return;
    }
    if (key === received) return;
    const method = ctx.browserSelection ? 'acceptBrowserSelection' : 'acceptBrowserTable';
    pending.set(key, { source, text, method });
    drain().catch((error) => SB.toast(error.message));
  }
  async function boot() {
    try {
      await cove.ready;
      await SB.initStore();
      SB.initSharing?.();
      page = SB.live() ? 'workout' : 'today';
      render();
      new MutationObserver(theme).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-cove-theme'],
      });
      let disconnected = false;
      const check = () => SB.sync().catch(() => status());
      $('modal').addEventListener('close', () => {
        if (SB.isStale()) check();
        drain().catch((error) => SB.toast(error.message));
      });
      const context = (ctx) => {
        status();
        if (disconnected && ctx.connected) check();
        disconnected = ctx.phone && !ctx.connected;
        receive(ctx);
      };
      cove.ui.onContextChange(context);
      context(cove.ui.getContext());
      let counter = 0;
      setInterval(() => {
        SB.tick();
        if (++counter % 20 === 0 && !document.hidden) {
          if (todayShown !== today() && !$('modal').open && page === 'today') render();
          if (cove.ui.getContext().connected !== false) SB.sync().catch(() => status());
        }
      }, 250);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) SB.sync().catch(() => status());
      });
    } catch (error) {
      $('page').innerHTML =
        `<div class="panel stack"><h2>Setbook</h2><p>${h(error.message)}</p><button data-action="retry" class="btn dark">${t('Reload', '重新加载')}</button></div>`;
    }
  }
  on('retry', () => location.reload());
  boot();
})();
