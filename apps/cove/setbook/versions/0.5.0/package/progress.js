(() => {
  'use strict';
  const { t, h, icon } = SB;
  const state = {
    span: 28,
    offset: 0,
    day: '',
    muscle: '',
    secondary: false,
    metric: 'volume',
    historyPage: 0,
    month: '',
    recordLimit: 6,
  };
  const pageSize = 8;
  const compare = (a, b) => a.day.localeCompare(b.day) || (a.started || 0) - (b.started || 0);
  const sessions = () => SB.records('session').slice().sort(compare);
  const dateLabel = (day) => SB.date(day, { month: 'short', day: 'numeric', year: 'numeric' });
  const rangeText = (start, end) =>
    `${start.slice(0, 4) === end.slice(0, 4) ? SB.date(start) : dateLabel(start)} – ${dateLabel(end)}`;
  const setsText = (n) => `${n} ${t(n === 1 ? 'set' : 'sets', '组')}`;
  const format = (value, digits = 1) =>
    value == null || !Number.isFinite(value)
      ? '—'
      : Number(value.toFixed(digits)).toLocaleString(SB.zh ? 'zh-CN' : 'en-US');
  const num = (value) => (Number.isFinite(+value) ? +value : 0);
  const action = (id, label, key = '', cls = 'btn small', more = '') =>
    `<button type="button" class="${cls}" data-action="pr-${id}" data-key="${h(key)}" ${more}>${label}</button>`;
  const arrow = (id, key, label, disabled = false) =>
    action(
      id,
      icon(key < 0 ? 'chevron-left' : 'chevron-right', 17),
      key,
      'icon-btn pr-arrow',
      `aria-label="${label}"${disabled ? ' disabled' : ''}`,
    );
  const metricNames = () => ({
    sessions: t('Workouts', '训练次数'),
    sets: t('Sets', '组数'),
    volume: t('Volume', '训练容量'),
    minutes: t('Minutes', '训练分钟'),
    kg: t('Top load', '最大重量'),
    assistance: t('Least assistance', '最小助力'),
    reps: t('Most reps', '单组次数'),
    setVolume: t('Best set volume', '单组容量'),
    loadReps: t('Reps at load', '指定重量次数'),
    e1rm: t('Est. 1RM', '预估 1RM'),
    rpe: t('Avg. RPE', '平均 RPE'),
    km: t('Distance', '距离'),
    seconds: t('Time', '时长'),
  });
  const unit = (key) =>
    ({
      volume: SB.unit,
      setVolume: SB.unit,
      kg: SB.unit,
      assistance: SB.unit,
      e1rm: SB.unit,
      km: 'km',
      seconds: t('s', '秒'),
      minutes: t('min', '分钟'),
    })[key] || '';
  const display = (key, value) =>
    value == null
      ? null
      : ['kg', 'volume', 'setVolume', 'assistance', 'e1rm'].includes(key)
        ? SB.kg(value)
        : value;
  const precision = (key) => (key === 'km' ? 3 : ['kg', 'assistance'].includes(key) ? 2 : 1);
  const metric = (key, value) =>
    `${format(display(key, value), precision(key))}${value != null && unit(key) ? ' ' + unit(key) : ''}`;
  const valid = (set) => set.done && set.kind !== 'warm';
  const duration = (row) => Math.max(0, Math.round((num(row.ended) - num(row.started)) / 60000));
  // The estimate is intentionally limited to low-rep sets with a measured external load.
  function estimate(kg, reps) {
    if (!(kg > 0) || !Number.isInteger(reps) || reps < 1 || reps > 10) return null;
    return reps === 1 ? kg : kg * (1 + reps / 30);
  }

  function aggregate(rows) {
    const totals = { sessions: rows.length, sets: 0, volume: 0, minutes: 0 };
    const muscles = Object.create(null),
      secondary = Object.create(null),
      exercises = new Map();
    for (const row of rows) {
      totals.minutes += duration(row);
      const byExercise = new Map();
      for (const item of row.items) {
        const id = item.exerciseId;
        const ex = SB.exercise(id);
        const muscle = ex?.muscle || 'other';
        const helpers = [...new Set(ex?.secondary || [])].filter((key) => key !== muscle);
        for (const set of item.sets.filter(valid)) {
          const kg = num(set.kg),
            reps = num(set.reps),
            seconds = num(set.seconds),
            km = num(set.km);
          const volume = kg > 0 && reps > 0 ? num(SB.volume(id, set)) : 0;
          if (!byExercise.has(id))
            byExercise.set(id, { id, muscle, helpers, row, sets: 0, rpeCount: 0, rpeSum: 0 });
          const pt = byExercise.get(id);
          pt.sets++;
          if (reps > 0) pt.reps = Math.max(pt.reps || 0, reps);
          if (seconds > 0) pt.seconds = (pt.seconds || 0) + seconds;
          if (km > 0) pt.km = (pt.km || 0) + km;
          if (ex?.mode === 'assisted') {
            if (set.kg != null && set.kg !== '' && kg >= 0)
              pt.assistance = Math.min(pt.assistance ?? Infinity, kg);
          } else if (kg > 0 && !['time', 'distance'].includes(ex?.mode)) {
            pt.kg = Math.max(pt.kg || 0, kg);
            if (ex?.mode === 'weight') {
              const load = +kg.toFixed(3);
              if (load > 0 && reps > 0 && Number.isInteger(reps)) {
                pt.byLoad ??= new Map();
                pt.byLoad.set(load, Math.max(reps, pt.byLoad.get(load) || 0));
              }
              const score = estimate(kg, reps);
              if (score != null) pt.e1rm = Math.max(pt.e1rm || 0, score);
            }
          }
          if (volume > 0) {
            pt.volume = (pt.volume || 0) + volume;
            pt.setVolume = Math.max(pt.setVolume || 0, volume);
          }
          if (+set.rpe > 0 && +set.rpe <= 10) {
            pt.rpeSum += +set.rpe;
            pt.rpe = pt.rpeSum / ++pt.rpeCount;
          }
          totals.volume += volume;
          totals.sets++;
          muscles[muscle] = (muscles[muscle] || 0) + 1;
          for (const key of helpers) secondary[key] = (secondary[key] || 0) + 1;
        }
      }
      for (const [id, pt] of byExercise) {
        // Compare totals to the nearest metre, including split distances such as 0.1 + 0.2 km.
        if (pt.km != null) pt.km = +pt.km.toFixed(3);
        if (!exercises.has(id)) exercises.set(id, []);
        exercises.get(id).push(pt);
      }
    }
    return { totals, muscles, secondary, exercises };
  }
  SB.progressStats = aggregate;

  // Each point is one observation. The accessible slider lets keyboard and touch users inspect it.
  SB.progressPlot = (points, label, suffix = '', digits = 1, bars = false) => {
    if (!points.length) return `<div class="pr-blank">${t('No entries yet', '暂无记录')}</div>`;
    let first = Infinity,
      last = -Infinity;
    for (const { value } of points) {
      first = Math.min(first, value);
      last = Math.max(last, value);
    }
    const marks = points.map(({ value, day, through }, i) => ({
      x: bars
        ? ((i + 0.5) * 100) / points.length
        : points.length === 1
          ? 50
          : (i * 100) / (points.length - 1),
      y: bars
        ? 97 - (87 * value) / (last || 1)
        : last === first
          ? 50
          : 90 - ((value - first) * 80) / (last - first),
      text: `${through && day !== through ? rangeText(day, through) : dateLabel(day)} · ${format(value, digits)} ${suffix}`.trim(),
    }));
    const end = marks.at(-1);
    let series;
    if (bars) {
      const width = 68 / marks.length;
      series = marks
        .map(
          (m) =>
            `<rect x="${m.x - width / 2}" y="${m.y}" width="${width}" height="${97 - m.y}" fill="currentColor" rx="0.36"/>`,
        )
        .join('');
    } else {
      const path = marks.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
      const id = `pr-${SB.id()}`;
      series = `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".36"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
        ${marks.length > 1 ? `<polygon points="0,100 ${path} 100,100" fill="url(#${id})"/>` : ''}
        <polyline points="${path}" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none"/>`;
    }
    return `<div class="pr-plot">
      <div class="between pr-plot-title"><strong>${h(label)}</strong><output>${h(end.text)}</output></div>
      <div class="pr-graph" style="--pr-x:${end.x}%;--pr-y:${end.y}%;--pr-inset:${bars ? marks[0].x : 0}%">
        <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path stroke="currentColor" stroke-opacity=".2" stroke-dasharray="3 5" fill="none" vector-effect="non-scaling-stroke" d="M0 10H100 M0 50H100 M0 90H100"/>
          ${series}
        </svg><i></i>
        ${
          points.length > 1
            ? `<input class="pr-scrub" type="range" min="0" max="${points.length - 1}" value="${points.length - 1}"
          aria-label="${h(label)}" aria-valuetext="${h(end.text)}" data-points="${h(JSON.stringify(marks))}">`
            : ''
        }
      </div>
      <div class="between pr-axis"><span>${SB.date(points[0].day)}</span>
        <span>${format(first, digits)}${first !== last ? ' – ' + format(last, digits) : ''} ${h(suffix)}</span><span>${points.length > 1 ? SB.date(points.at(-1).through || points.at(-1).day) : ''}</span></div>
    </div>`;
  };
  document.addEventListener('input', (event) => {
    const slider = event.target;
    if (!slider.matches('.pr-scrub')) return;
    const plot = slider.closest('.pr-plot'),
      point = JSON.parse(slider.dataset.points)[slider.value];
    slider.setAttribute('aria-valuetext', point.text);
    plot.querySelector('output').textContent = point.text;
    slider.parentElement.style.setProperty('--pr-x', point.x + '%');
    slider.parentElement.style.setProperty('--pr-y', point.y + '%');
  });

  SB.progressWindow = () => {
    const { span, offset } = state;
    const end = SB.shift(SB.today(), offset * span);
    return { start: SB.shift(end, 1 - span), end, span };
  };
  function rangeReport(rows) {
    const { metric: key } = state;
    const { start, end, span } = SB.progressWindow(),
      earlier = SB.shift(start, -span);
    const current = rows.filter((s) => s.day >= start && s.day <= end);
    const summary = aggregate(current);
    const prev = aggregate(rows.filter((s) => s.day >= earlier && s.day < start)).totals;
    const period = span === 365 ? t('Monthly', '每月') : span > 28 ? t('Weekly', '每周') : t('Daily', '每日');
    const series = [];
    let day = start;
    while (day <= end) {
      const next =
        span === 365
          ? SB.shift(day.slice(0, 7) + '-01', 32).slice(0, 7) + '-01'
          : SB.shift(day, span > 28 ? 7 : 1);
      const through = next > end ? end : SB.shift(next, -1);
      const bucket = current.filter((s) => s.day >= day && s.day <= through);
      series.push({ day, through, value: display(key, aggregate(bucket).totals[key]) });
      day = next;
    }
    return { summary, prev, start, end, current, series, period };
  }

  function overview(report) {
    const {
      summary: { totals },
      prev,
      start,
      end,
      series,
      period,
    } = report;
    const change = (key) => {
      const delta = totals[key] - prev[key];
      const visible = +display(key, delta).toFixed(precision(key));
      return (visible > 0 ? '+' : '') + metric(key, visible ? delta : 0);
    };
    const cards = Object.entries(totals)
      .map(([key, value]) => {
        const active = key === state.metric;
        return action(
          'metric',
          `<span>${metricNames()[key]}</span><b>${format(display(key, value), 0)} <small>${key === 'volume' ? SB.unit : ''}</small></b>
        <small>${change(key)}</small>`,
          key,
          'pr-stat',
          `aria-pressed="${active}"`,
        );
      })
      .join('');
    return `<section class="pr-overview">
      <div class="between"><div class="row">${arrow('range', -1, t('Previous period', '上一周期'))}
      <strong>${rangeText(start, end)}</strong>${arrow('range', 1, t('Next period', '下一周期'), !state.offset)}</div></div>
      <div class="pr-stats">${cards}</div>
      <p class="pr-caption">${t(`Change vs. the previous ${state.span} days`, `与前 ${state.span} 天对比`)} <b class="pr-now-delta">${change(state.metric)}</b></p>
      ${
        totals.sessions
          ? SB.progressPlot(series, `${period} · ${metricNames()[state.metric]}`, unit(state.metric), 1, true)
          : `<div class="pr-blank">${icon('chart', 32)}<strong>${t('No workouts in this period', '此期间还没有训练')}</strong>${action('add', t('Log a workout', '补录训练'), end, 'btn primary small')}</div>`
      }
    </section>`;
  }

  function calendar(rows) {
    const counts = new Map();
    for (const row of rows) counts.set(row.day, (counts.get(row.day) || 0) + 1);
    const today = SB.today(),
      month = state.month || today.slice(0, 7) + '-01';
    const first = (new Date(month + 'T12:00:00').getDay() + 6) % 7;
    const days = [];
    for (let i = 0; i < first; i++) days.push('<span></span>');
    for (let i = 0; i < 31; i++) {
      const day = SB.shift(month, i);
      if (day.slice(0, 7) !== month.slice(0, 7)) break;
      const count = counts.get(day) || 0;
      const aria = `${dateLabel(day)} · ${count} ${t(count === 1 ? 'workout' : 'workouts', '次训练')}`;
      days.push(
        action(
          'day',
          i + 1,
          day,
          `pr-day${count ? ' pr-complete' : ''}${day === today ? ' pr-now' : ''}`,
          `aria-label="${aria}" aria-pressed="${state.day === day}" ${day > today ? 'disabled' : ''}`,
        ),
      );
    }
    return `<section class="panel pr-calendar">
      <div class="between">${arrow('month', -1, t('Previous month', '上个月'))}
        <h2>${SB.date(month, { year: 'numeric', month: 'long' })}</h2>
        ${arrow('month', 1, t('Next month', '下个月'), month.slice(0, 7) >= today.slice(0, 7))}</div>
      <div class="pr-dates">${[...t('MTWTFSS', '一二三四五六日')].map((s) => `<small>${s}</small>`).join('')}${days.join('')}</div>
      <div class="between pr-legend"><span>${t('Training day', '训练日')}</span>${action('add', icon('plus', 16) + t('Log workout', '补录'), state.day || today, 'btn small ghost')}</div>
    </section>`;
  }

  function annual({ current, start, end }) {
    const workouts = new Map();
    for (const row of current) {
      const stats = workouts.get(row.day) || { sets: 0, count: 0 };
      stats.count++;
      for (const item of row.items) stats.sets += item.sets.filter(valid).length;
      workouts.set(row.day, stats);
    }
    const months = new Map();
    for (let day = start; day <= end; day = SB.shift(day, 1)) {
      const month = day.slice(0, 7) + '-01';
      if (!months.has(month)) {
        const padding = ((new Date(month + 'T12:00:00').getDay() + 6) % 7) + Number(day.slice(8)) - 1;
        months.set(month, Array(padding).fill('<span></span>'));
      }
      const stats = workouts.get(day);
      const title = `${dateLabel(day)} · ${setsText(stats?.sets || 0)}`;
      const level = stats?.sets > 16 ? 3 : stats?.sets > 8 ? 2 : stats?.sets ? 1 : 0;
      months
        .get(month)
        .push(
          stats
            ? action(
                'day',
                '',
                day,
                `pr-cell pr-l${level}`,
                `title="${title}" aria-label="${title}" aria-pressed="${state.day === day}"`,
              )
            : `<span class="pr-cell" title="${title}"></span>`,
        );
    }
    return `<section class="panel pr-year"><div class="between pr-wrap">
        <h2>${t('Training calendar', '年度训练日历')}</h2>
        <strong>${workouts.size} ${t(workouts.size === 1 ? 'day trained' : 'days trained', '个训练日')}</strong>
      </div>
      <div class="pr-months">${[...months.entries()]
        .map(
          ([day, cells]) => `<div><small>${SB.date(day, { month: 'short', year: 'numeric' })}</small>
        <div class="pr-weekgrid">${cells.join('')}</div></div>`,
        )
        .join('')}</div>
      <div class="pr-intensity">${t('Working sets', '正式组')} ${['0', '1–8', '9–16', '17+'].map((v, i) => `<span><i class="pr-cell pr-l${i}"></i>${v}</span>`).join('')}</div>
    </section>`;
  }

  function distribution({ muscles: primary, secondary, exercises, totals }) {
    const muscles = state.secondary ? secondary : primary;
    const keys = [...new Set([...Object.keys(SB.muscles), ...Object.keys(muscles)])].sort(
      (a, b) => (muscles[b] || 0) - (muscles[a] || 0),
    );
    const max = Math.max(...Object.values(muscles), 1);
    const groups = keys
      .map((key) => {
        const count = muscles[key] || 0;
        return action(
          'muscle',
          `<span>${h(SB.muscleName(key))}</span><b>${count}</b>
        <i><i style="width:${(100 * count) / max}%"></i></i>`,
          key,
          'pr-muscle',
          `aria-pressed="${key === state.muscle}"`,
        );
      })
      .join('');
    const list = [];
    if (state.muscle) {
      for (const [id, points] of exercises) {
        if (state.secondary ? !points[0].helpers.includes(state.muscle) : points[0].muscle !== state.muscle)
          continue;
        list.push(
          action(
            'trend',
            `${h(SB.exName(id))} · ${setsText(points.reduce((sum, p) => sum + p.sets, 0))}`,
            id,
            'chip',
          ),
        );
      }
    }
    return `<section class="panel pr-panel">
      <div class="between"><h2>${t('Muscle groups', '肌群分布')}</h2><span class="muted">${setsText(totals.sets)}</span></div>
      <div class="pr-switch sb-choices">
        ${action('layer', t('Primary', '主要肌群'), 'primary', 'chip' + (!state.secondary ? ' active' : ''), `aria-pressed="${!state.secondary}"`)}
        ${action('layer', t('Secondary', '辅助肌群'), 'secondary', 'chip' + (state.secondary ? ' active' : ''), `aria-pressed="${state.secondary}"`)}
      </div>
      <p class="pr-caption">${state.secondary ? t('Each set can work several secondary muscles.', '同一组可能涉及多个辅助肌群。') : t('One primary muscle per set. Warm-ups excluded.', '每组统计一个主要肌群，不含热身组。')}</p>
      <div class="pr-map">${SB.muscleMap(muscles, state.muscle)}<div class="pr-muscles">${groups}</div></div>
      ${
        state.muscle
          ? `<div class="pr-selected"><div class="between">
        <strong>${h(SB.muscleName(state.muscle))}</strong>${action('muscle', icon('close', 16), '', 'icon-btn pr-arrow', `aria-label="${t('Clear filter', '清除筛选')}"`)}</div>
        <div class="pr-wrap">${list.join('') || t('No sets this period', '这一周期暂无记录')}</div></div>`
          : ''
      }
    </section>`;
  }

  const metricKeys = [
    'e1rm',
    'kg',
    'assistance',
    'reps',
    'volume',
    'setVolume',
    'km',
    'seconds',
    'sets',
    'rpe',
  ];
  const beats = (point, prior, key) => {
    // Ignore arithmetic noise from summing fractional loads and estimating one-rep maxes.
    const change = +(point[key] - prior[key]).toFixed(6);
    return key === 'assistance' || (key === 'seconds' && point.km != null) ? change < 0 : change > 0;
  };
  const best = (points, key) =>
    points.reduce((record, pt) => {
      if (pt[key] == null) return record;
      return !record || beats(pt, record, key) ? pt : record;
    }, null);
  SB.newBests = (past, point) => {
    const improvements = [];
    for (const key of ['kg', 'assistance', 'km', 'seconds', 'e1rm', 'volume']) {
      if (point[key] == null) continue;
      const race = key === 'seconds' && point.km != null;
      const prior = best(race ? past.filter((p) => p.km === point.km) : past, key);
      if (!prior || !beats(point, prior, key)) continue;
      const name = race
        ? t(`Fastest ${metric('km', point.km)}`, `${metric('km', point.km)} 最快用时`)
        : metricNames()[key];
      improvements.push(name + ' ' + metric(key, point[key]));
    }
    if (point.byLoad) {
      for (const [load, reps] of point.byLoad) {
        const previous = past.reduce((max, p) => Math.max(max, p.byLoad?.get(load) || 0), 0);
        if (previous && reps > previous)
          improvements.unshift(metric('kg', load) + ' × ' + reps + ' (+' + (reps - previous) + ')');
      }
    } else if (point.reps > best(past, 'reps')?.reps && point.assistance == null)
      improvements.unshift(metricNames().reps + ' ' + point.reps);
    return improvements.slice(0, 2);
  };
  function records(exercises) {
    const list = [];
    for (const [id, points] of exercises) {
      const key = metricKeys.find((k) => points.some((p) => p[k] != null));
      const champion = best(points, key);
      list.push({ id, key, champion });
    }
    list.sort((a, b) => compare(b.champion.row, a.champion.row));
    return `<section class="panel pr-panel"><div class="between"><h2>${t('Personal bests', '个人纪录')}</h2>
      ${action('pick', icon('search', 16) + t('Trends', '动作趋势'), '', 'btn small')}</div>
      <p class="pr-caption">${t('All time · Select an exercise to see its trend', '历史最佳，点击动作查看趋势')}</p>
      ${list
        .slice(0, state.recordLimit)
        .map(({ id, key, champion }) =>
          action(
            'trend',
            `<span class="pr-medal">${icon('trophy', 17)}</span>
        <span><strong>${h(SB.exName(id))}</strong><small>${metricNames()[key]} · ${dateLabel(champion.row.day)}</small></span>
        <b>${metric(key, champion[key])}</b>${icon('chevron-right', 15)}`,
            id,
            'pr-line',
          ),
        )
        .join('')}
      ${!list.length ? `<div class="pr-blank">${icon('trophy', 28)}${t('Complete a set to start tracking bests.', '完成一组训练后即可查看个人纪录。')}</div>` : ''}
      ${list.length > state.recordLimit ? action('more', t('Show more', '显示更多'), '', 'btn small ghost') : ''}
    </section>`;
  }

  function workoutRow(row) {
    const { totals } = aggregate([row]);
    return action(
      'detail',
      `<span class="pr-calendar-badge"><strong>${Number(row.day.slice(8))}</strong><small>${SB.date(row.day, { month: 'short' })}</small></span>
      <span><strong>${h(row.name)}</strong><small>${[metric('minutes', totals.minutes), `${setsText(totals.sets)}`, totals.volume ? metric('volume', totals.volume) : ''].filter(Boolean).join(' · ')}</small></span>
      ${icon('chevron-right', 16)}`,
      row.id,
      'pr-line',
    );
  }
  function history(rows) {
    const filtered = rows.filter((s) => !state.day || s.day === state.day).reverse();
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    state.historyPage = Math.min(pages - 1, state.historyPage);
    const start = state.historyPage * pageSize;
    return `<section class="panel pr-panel" id="pr-history">
      <div class="between pr-wrap"><h2>${t('Workout history', '训练历史')}</h2>
      ${
        state.day
          ? action('day', `${dateLabel(state.day)} ${icon('close', 15)}`, '', 'chip active')
          : `<span class="muted">${filtered.length} ${t(filtered.length === 1 ? 'workout' : 'workouts', '次训练')}</span>`
      }</div>
      ${
        filtered
          .slice(start, start + pageSize)
          .map(workoutRow)
          .join('') ||
        `<div class="pr-blank">${t('No workouts logged', '暂无已完成的训练')}${action('add', t('Log a workout', '补录训练'), state.day || SB.today())}</div>`
      }
      ${pages > 1 ? `<div class="pr-pager">${arrow('history', -1, t('Previous', '上一页'), !start)}${state.historyPage + 1} / ${pages} ${arrow('history', 1, t('Next', '下一页'), state.historyPage + 1 >= pages)}</div>` : ''}
    </section>`;
  }

  // Compare against every earlier session, including the ones outside the selected window.
  function highlight(exercises, { start, end }) {
    let top;
    for (const [exercise, points] of exercises) {
      const loads = new Map();
      for (const { row, byLoad } of points) {
        if (row.day > end) break;
        if (!byLoad) continue;
        for (const [load, reps] of byLoad) {
          const prior = loads.get(load);
          if (prior && reps > prior && row.day >= start && (!top || compare(row, top.row) > 0))
            top = { exercise, load, reps, prior, row };
          loads.set(load, Math.max(reps, prior || 0));
        }
      }
    }
    if (!top) return '';
    const { exercise, load, reps, prior, row } = top;
    const amount = SB.kg(load);
    const gain = reps - prior;
    const date = row.day.slice(0, 4) === SB.today().slice(0, 4) ? SB.date(row.day) : dateLabel(row.day);
    const shape = Array.from({ length: 32 }, (_, i) => {
      const r = i % 2 ? 48 : 61,
        angle = (i * Math.PI) / 16;
      return [64 + r * Math.cos(angle), 64 + r * Math.sin(angle)];
    }).join(' ');
    return `<button class="pr-highlight" data-action="pr-record" data-key="${h(exercise)}" data-load="${load}">
      <div><div class="pr-news">★ ${t('New personal best', '新个人纪录')} <time datetime="${h(row.day)}">· ${h(date)}</time></div>
        <h2>${h(SB.exName(exercise))}</h2>
        <div class="pr-big${String(amount).length + String(reps).length > 6 ? ' pr-long' : ''}">
          <span><strong>${amount}</strong> ${SB.unit}</span> <span>× <strong>${reps}</strong> ${t('reps', '次')}</span>
        </div>
        <div class="pr-beat">${t(`${gain} more ${gain === 1 ? 'rep' : 'reps'} at this load`, `同重量比原纪录多 ${gain} 次`)} ${icon('arrow-right', 17)}</div>
      </div>
      <div aria-hidden="true" class="pr-pop">
        <svg viewBox="0 0 128 128"><polygon points="${shape}" fill="var(--gold)" stroke="var(--navy)" stroke-width="3" /></svg><div>PR!</div>
      </div></button>`;
  }
  SB.progress = () => {
    const rows = sessions(),
      { exercises } = aggregate(rows),
      report = rangeReport(rows);
    return `<div class="pr-root stack">
      <div class="page-head pr-wrap"><div class="row pr-wrap"><h1>${t('Progress', '进步')}</h1>
        ${action('analysis', icon('sparkles', 16) + t('Review', '训练复盘'), '', 'btn small')}</div>
        <div class="pr-tabs">${[7, 28, 84, 365].map((n) => action('span', `${n}${t('D', '天')}`, n, 'chip' + (state.span === n ? ' active' : ''), `aria-pressed="${n === state.span}"`)).join('')}</div>
      </div>
      ${SB.reportHeader?.(rows, report, exercises) || ''}
      ${highlight(exercises, report)}<div class="pr-top">${overview(report)}${calendar(rows)}</div>
      ${state.span === 365 ? annual(report) : ''}
      <div class="pr-bottom">${distribution(report.summary)}${records(exercises)}</div>
      ${history(rows)}
    </div>`;
  };

  SB.trend = (id, chosen, limit = 8, selectedLoad = null, selectedKm = null) => {
    const points = aggregate(sessions()).exercises.get(id) || [];
    const names = metricNames();
    const keys = metricKeys.filter((k) => points.some((p) => p[k] != null));
    const loads = [...new Set(points.flatMap((pt) => (pt.byLoad ? [...pt.byLoad.keys()] : [])))].sort(
      (a, b) => b - a,
    );
    if (loads.length) keys.push('loadReps');
    const load = loads.includes(selectedLoad) ? selectedLoad : loads[0];
    const timed = points.filter((p) => p.km != null && p.seconds != null);
    const distances = [...new Set(timed.map((p) => p.km))].sort((a, b) => a - b);
    const km = distances.includes(selectedKm) ? selectedKm : timed.at(-1)?.km;
    if (distances.length) names.seconds = t('Time at distance', '指定距离用时');
    const key = keys.includes(chosen) ? chosen : keys[0];
    const race = key === 'seconds' && distances.length > 0;
    const filters = `data-load="${load ?? ''}" data-km="${km ?? ''}"`;
    const relevant = (
      key === 'loadReps'
        ? points.map((pt) => ({ ...pt, loadReps: pt.byLoad?.get(load) }))
        : race
          ? timed.filter((pt) => pt.km === km)
          : points
    ).filter((p) => p[key] != null);
    const latest = relevant.at(-1),
      champion = best(relevant, key);
    const note = {
      e1rm: t(
        'Epley estimate for 2–10 reps. Singles use actual weight.',
        '2–10 次使用 Epley 公式估算，单次直接使用实际重量。',
      ),
      rpe: t('Mean of recorded set ratings in each workout.', '每次训练中已填写的主观用力程度均值。'),
      assistance: t('Lower values indicate less assistance.', '数值越小代表助力越少。'),
      reps: t('Most reps in one set.', '每次训练的最高单组次数。'),
      setVolume: t('Best single set by load × reps.', '每次训练中重量乘次数最高的单组。'),
      loadReps: t('Most reps in one set at this load.', '所选重量下每次训练的最高单组次数。'),
      seconds: race
        ? t(
            'Fastest total time at this distance, excluding warm-ups.',
            '按每次训练的总距离比较最快用时，不含热身组。',
          )
        : t(
            'Longest total duration per workout, excluding warm-ups.',
            '比较单次训练的累计时长，不含热身组。',
          ),
    };
    const detail = latest
      ? `<div class="pr-wrap">${keys.map((k) => action('select-metric', names[k], id, 'chip' + (k === key ? ' active' : ''), `data-metric="${k}" ${filters} aria-pressed="${k === key}"`)).join('')}</div>
      ${
        key === 'loadReps'
          ? `<label class="pr-load">${t('Load', '重量')}
        <select id="pr-load" data-id="${h(id)}">${loads.map((n) => `<option value="${n}" ${n === load ? 'selected' : ''}>${SB.kg(n)} ${SB.unit}</option>`).join('')}</select></label>`
          : race
            ? `<label class="pr-load">${names.km}
        <select id="pr-distance" data-id="${h(id)}">${distances.map((n) => `<option value="${n}" ${n === km ? 'selected' : ''}>${metric('km', n)}</option>`).join('')}</select></label>`
            : ''
      }
      <div class="pr-trend-stats"><div><small>${t('Latest', '最近')}</small><b>${metric(key, latest[key])}</b></div>
        <div><small>${race ? t('Fastest', '最快') : key === 'rpe' ? t('Highest', '最高') : t('Best', '最佳')}</small><b>${metric(key, champion[key])}</b></div>
        <div><small>${t('Workouts', '训练次数')}</small><b>${relevant.length}</b></div></div>
      ${SB.progressPlot(
        relevant.map((p) => ({ day: p.row.day, value: display(key, p[key]) })),
        names[key],
        unit(key),
        precision(key),
      )}
      <p class="pr-caption">${note[key] || t('Per workout · Warm-ups excluded', '按每次训练统计，不含热身组')}</p>
      <div>${relevant
        .slice(-limit)
        .reverse()
        .map((pt) =>
          action(
            'detail',
            `<span><strong>${dateLabel(pt.row.day)}</strong><small>${h(pt.row.name)}</small></span>
        <b>${metric(key, pt[key])}</b>${icon('chevron-right', 16)}`,
            pt.row.id,
            'pr-line',
          ),
        )
        .join('')}</div>
      ${relevant.length > limit ? action('select-metric', t('Show more', '显示更多'), id, 'btn small', `data-metric="${key}" data-limit="${limit + 8}" ${filters}`) : ''}`
      : `<div class="pr-blank">${icon('chart', 28)}${t('Complete a working set to see this trend.', '完成正式组后即可查看此动作的趋势。')}</div>`;
    SB.modal(
      SB.exName(id),
      `<div class="stack">${detail}${SB.isPlanTrend?.() ? '' : action('exercise', icon('book', 16) + t('Exercise guide', '动作说明'), id, 'btn')}</div>`,
    );
  };

  function setLabel(id, set) {
    const data = [];
    if (set.kind === 'warm') data.push(t('Warm-up', '热身'));
    if (set.kind === 'drop') data.push(t('Drop', '递减'));
    if (set.kg != null && set.kg !== '' && (+set.kg > 0 || SB.exercise(id)?.mode === 'assisted')) {
      data.push((SB.exercise(id)?.mode === 'assisted' ? t('Assist ', '助力 ') : '') + metric('kg', +set.kg));
    }
    if (+set.reps > 0) data.push(`${set.reps} ${t(+set.reps === 1 ? 'rep' : 'reps', '次')}`);
    if (+set.seconds > 0) data.push(metric('seconds', +set.seconds));
    if (+set.km > 0) data.push(metric('km', +set.km));
    if (+set.rpe > 0) data.push('RPE ' + set.rpe);
    return h(data.join(' · '));
  }

  SB.historyDetail = (id) => {
    const row = SB.get('session', id);
    if (!row) return;
    const { totals } = aggregate([row]);
    const blocks = row.items
      .map((item) => {
        const ex = item.exerciseId;
        const lines = item.sets
          .map(
            (set, i) => `<div class="pr-set${!set.done ? ' pr-missed' : ''}"><span>${i + 1}</span>
        <span>${setLabel(ex, set)}</span>${set.done ? icon('check', 16) : t('Skipped', '未完成')}</div>`,
          )
          .join('');
        return `<div class="pr-item">${action('trend', `<strong>${h(SB.exName(ex))}</strong>${icon('chart', 18)}`, ex, 'pr-item-title')}
        ${lines}${item.note ? `<p class="pr-note">${h(item.note)}</p>` : ''}</div>`;
      })
      .join('');
    SB.modal(
      row.name,
      `<div class="stack">
      <div class="pr-caption">${[dateLabel(row.day), metric('minutes', totals.minutes), `${setsText(totals.sets)}`, metric('volume', totals.volume)].join(' · ')}</div>
      ${
        SB.isPlanTrend?.()
          ? ''
          : `<div class="pr-wrap">${action('repeat', icon('play', 16) + t('Repeat', '再练一次'), id, 'btn primary small')}
        ${action('edit', icon('edit', 16) + t('Edit', '编辑'), id)}
        ${action('plan', icon('copy', 16) + t('Save as plan', '存为计划'), id)}
        ${action('analysis', icon('sparkles', 16) + t('Review', '训练复盘'), id)}
        ${action('share', t('Share to chat', '发到对话'), id)}</div>`
      }
      ${blocks}${row.note ? `<p class="pr-note">${h(row.note)}</p>` : ''}
    </div>`,
    );
  };

  const update = (change) => {
    Object.assign(state, change);
    SB.render();
  };
  const on = (action, fn) => SB.on('pr-' + action, (el) => fn(el.dataset.key, el.dataset));
  on('range', (key) => update({ offset: Math.min(0, state.offset + Number(key)) }));
  on('span', (key) => update({ span: Number(key), offset: 0 }));
  on('metric', (key) => update({ metric: key }));
  on('layer', (key) => update({ secondary: key === 'secondary', muscle: '' }));
  on('muscle', (key) => update({ muscle: state.muscle === key ? '' : key }));
  on('month', (key) => {
    const start = state.month || SB.today().slice(0, 7) + '-01';
    update({ month: SB.shift(start, +key === 1 ? 31 : -1).slice(0, 7) + '-01', day: '', historyPage: 0 });
  });
  on('day', (key) => {
    update({ day: key === state.day ? '' : key, historyPage: 0 });
    if (key) document.getElementById('pr-history')?.scrollIntoView({ block: 'start' });
  });
  on('history', (key) => update({ historyPage: state.historyPage + Number(key) }));
  on('more', () => update({ recordLimit: state.recordLimit + 10 }));
  on('pick', () => SB.pickExercise((id) => SB.trend(id)));
  on('trend', (id) => SB.trend(id));
  on('record', (id, data) => SB.trend(id, 'loadReps', 8, Number(data.load)));
  on('detail', (id) => SB.historyDetail(id));
  on('select-metric', (id, data) =>
    SB.trend(id, data.metric, Number(data.limit) || 8, Number(data.load), Number(data.km)),
  );
  document.addEventListener('change', (event) => {
    const { id, dataset, value } = event.target;
    if (id === 'pr-load') SB.trend(dataset.id, 'loadReps', 8, Number(value));
    else if (id === 'pr-distance') SB.trend(dataset.id, 'seconds', 8, null, Number(value));
    else return;
    document.getElementById(id)?.focus();
  });
  on('exercise', (id) => SB.showExercise(id));
  on('add', (day) => SB.editSession(null, day));
  on('edit', (id) => SB.editSession(id));
  on('repeat', (id) => SB.repeat(id));
  on('plan', (id) => SB.planFromSession(id));
  on('share', (id) => SB.share(id));
  on('analysis', (id) => SB.analyze(id || undefined));
})();
