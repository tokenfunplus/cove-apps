(() => {
  'use strict';
  const { t, h, icon } = SB;
  let current, pending;
  const available = () => SB.supports('ai.generateLocal') && SB.supports('ai.cancel');
  const fmt = (n, digits = 1) => Number(n.toFixed(digits)).toLocaleString(SB.zh ? 'zh-CN' : 'en-US');
  const dayText = (d) => SB.date(d, { year: 'numeric', month: 'short', day: 'numeric' });
  const metrics = () => ({
    sessions: t('Workouts', '训练次数'),
    sets: t('Working sets', '正式组'),
    minutes: t('Minutes', '分钟'),
    volume: t('Volume', '容量'),
    rpe: t('Avg. RPE', '平均 RPE'),
    kg: t('Top load', '最大重量'),
    assistance: t('Least assistance', '最小助力'),
    reps: t('Best reps', '单组次数'),
    km: t('Distance', '距离'),
    seconds: t('Time', '时长'),
  });
  const value = (key, n) => {
    if (n == null) return '—';
    if (['kg', 'volume', 'assistance'].includes(key)) return fmt(SB.kg(n)) + ' ' + SB.unit;
    if (key === 'km') return fmt(n, 2) + ' km';
    if (key === 'seconds') return fmt(n) + ' ' + t('s', '秒');
    return fmt(n);
  };
  function summarize(dataset) {
    const stats = SB.progressStats(dataset);
    let rated = 0,
      sum = 0;
    for (const points of stats.exercises.values()) {
      for (const point of points) {
        rated += point.rpeCount;
        sum += point.rpeSum;
      }
    }
    return { ...stats, totals: { ...stats.totals, rpe: rated ? sum / rated : null } };
  }
  function review(sessionId) {
    const rows = SB.records('session')
      .slice()
      .sort((a, b) => a.day.localeCompare(b.day) || a.started - b.started);
    const { start, end, span } = SB.progressWindow();
    const index = rows.findIndex((s) => s.id === sessionId);
    const selected = sessionId
      ? rows.slice(index, index + 1)
      : rows.filter((row) => row.day >= start && row.day <= end);
    if (!selected.length || (sessionId && index < 0)) return null;
    const earlier = SB.shift(start, -span);
    const previous = sessionId
      ? rows.slice(0, index)
      : rows.filter((row) => row.day >= earlier && row.day < start);
    const now = summarize(selected),
      before = summarize(previous);
    const title = sessionId ? dayText(selected[0].day) : `${dayText(start)} – ${dayText(end)}`;
    const names = metrics();
    const pairs = [];
    const note = sessionId
      ? t('Compared with the last time you did each exercise.', '与每个动作上一次的训练记录对比。')
      : t(`Compared with the previous ${span} days.`, `与前 ${span} 天的记录对比。`);
    const summary = [
      `${now.totals.sets} ${t(now.totals.sets === 1 ? 'working set' : 'working sets', '正式组')}`,
      value('volume', now.totals.volume),
      `${now.totals.minutes} ${t('min', '分钟')}`,
    ];
    if (now.totals.rpe != null) summary.push('RPE ' + value('rpe', now.totals.rpe));
    if (!sessionId) {
      for (const key of Object.keys(now.totals)) {
        if (key === 'rpe' && now.totals.rpe == null && before.totals.rpe == null) continue;
        pairs.push([names[key], value(key, now.totals[key]), value(key, before.totals[key])]);
      }
    } else {
      for (const [id, points] of now.exercises) {
        const point = points[0],
          prior = before.exercises.get(id)?.at(-1);
        const metric = ['kg', 'assistance', 'km', 'seconds', 'reps', 'sets'].find((k) => point[k] != null);
        const name = SB.get('exercise', id) ? t('Custom exercise', '自定义动作') : SB.exName(id);
        const keys = [metric, point.volume ? 'volume' : 'sets'];
        if (metric === 'kg' && point.reps) keys.push('reps');
        for (const key of new Set(keys)) {
          pairs.push([`${name} · ${names[key]}`, value(key, point[key]), value(key, prior?.[key])]);
        }
      }
    }
    const muscles = Object.entries(now.muscles)
      .sort((a, b) => b[1] - a[1])
      .map(([key, sets]) => `${SB.muscleName(key)} ${sets}`);
    if (!muscles.length) return null;
    const headers = [t('Metric', '指标'), t('Current', '本次'), t('Previous', '上次')];
    return { title, summary: summary.join(' · '), note, headers, pairs, muscles: muscles.join(' · ') };
  }

  function prompt(data) {
    const task = t(
      'Write in English. In three short sentences, summarize the training log and one measurable change. Quote only supplied values. A dash means missing data. Do not infer a trend from one observation or offer medical, weight or load advice.',
      '用中文写三句简短的训练复盘，概括记录并指出一个有数据支持的变化。仅引用下列数值。破折号表示缺少数据，不根据单次数据推断趋势，不提供医疗、体重或负重建议。',
    );
    return [
      task,
      data.title,
      data.summary,
      t('Working sets by primary muscle', '各主要肌群正式组数'),
      data.muscles,
      data.note,
      data.headers.join(' | '),
      ...data.pairs.slice(0, 32).map((row) => row.join(' | ')),
    ].join('\n');
  }
  const modelButton = () =>
    `<button type="button" class="btn primary" data-action="pr-generate">${icon('sparkles', 17)}${t('Summarize on Mac', '在 Mac 上生成总结')}</button>`;
  SB.analyze = (sessionId) => {
    const data = review(sessionId);
    const title = t('Training review', '训练复盘');
    if (!data)
      return SB.modal(
        title,
        `<p class="empty">${t('No working sets in this selection.', '所选范围内没有正式组。')}</p>`,
      );
    current = data;
    SB.modal(
      title,
      `<div class="stack pr-analysis">
      <div><strong>${h(data.title)}</strong><p class="pr-caption">${h(data.summary)}</p></div>
      <div class="pr-focus"><strong>${t('Sets by primary muscle', '主要肌群组数')}</strong><p>${h(data.muscles)}</p></div>
      <div>
        <div class="pr-caption">${h(data.note)}</div>
        <table><thead><tr>${data.headers.map((label) => `<th scope="col">${h(label)}</th>`).join('')}</tr></thead>
        <tbody>${data.pairs.map(([label, now, previous]) => `<tr><th scope="row">${h(label)}</th><td>${h(now)}</td><td>${h(previous)}</td></tr>`).join('')}</tbody></table>
      </div>
      <div id="pr-model" class="stack" aria-live="polite">${
        available()
          ? `<p class="pr-caption">${t('Optional. Only the numbers and labels above go to the local model. Notes and photos stay out.', '可选，仅将以上数据和标签交给本机模型，不包含备注和照片。')}</p>${modelButton()}`
          : `<p class="pr-caption">${t('A local model summary is unavailable here. All statistics are calculated in Setbook.', '此处无法生成本机模型总结，统计数据均由 Setbook 计算。')}</p>`
      }</div>
      ${sessionId ? `<button type="button" class="btn ghost" data-action="pr-detail" data-key="${h(sessionId)}">${t('Back to workout', '返回训练详情')}</button>` : ''}
    </div>`,
    );
  };

  const live = (job) =>
    job.output.isConnected && document.getElementById('modal')?.open && current === job.data;
  async function cancel() {
    const job = pending;
    if (!job || job.cancelled) return;
    job.cancelled = true;
    try {
      await cove.ai.cancel();
    } catch {
      /* A completed or rejected generation may already have released its task. */
    }
    if (live(job)) job.output.innerHTML = modelButton();
    if (pending === job) pending = null;
  }
  SB.on('pr-cancel', cancel);
  document.addEventListener(
    'close',
    (event) => {
      if (event.target.id === 'modal' && pending) void cancel();
    },
    true,
  );
  SB.on('pr-generate', async () => {
    if (pending || !current || !available()) return;
    const output = document.getElementById('pr-model');
    const job = (pending = { output, data: current, cancelled: false });
    output.innerHTML = `<p>${t('Summarizing on this Mac…', '正在本机生成总结…')}</p>
      <button type="button" class="btn" data-action="pr-cancel">${t('Cancel', '取消')}</button>`;
    try {
      const result = await cove.ai.generateLocal(prompt(job.data));
      if (job.cancelled || !live(job)) return;
      if (typeof result !== 'string' || !result.trim()) throw Error('Empty local summary');
      output.innerHTML = `<strong>${t('Local model summary', '本机模型总结')}</strong><p class="pr-note"></p>`;
      output.querySelector('p').textContent = result.trim();
    } catch {
      if (!job.cancelled && live(job)) {
        output.innerHTML = `<p class="pr-caption">${t('No summary generated. Check AI access and select an installed on-device model in Cove.', '未生成总结，请检查 AI 权限并在 Cove 中选择已安装的本机模型。')}</p>${modelButton()}`;
      }
    } finally {
      if (pending === job) pending = null;
    }
  });
})();
