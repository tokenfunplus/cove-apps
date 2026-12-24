(() => {
  'use strict';
  const { t, h, icon, on, $ } = SB;
  const byDate = (a, b) => a.day.localeCompare(b.day) || a.started - b.started;
  const format = (x) => x.toLocaleString(SB.zh ? 'zh-CN' : 'en-US', { maximumFractionDigits: 1 });
  function compliance(rows) {
    let target = 0,
      done = 0,
      tracked = 0;
    for (const row of rows) {
      if (!row.prescribed?.length) continue;
      const due = new Map();
      tracked++;
      for (const { exerciseId, sets } of row.prescribed) {
        due.set(exerciseId, (due.get(exerciseId) || 0) + sets);
        target += sets;
      }
      for (const item of row.items) {
        const n = due.get(item.exerciseId) || 0;
        const matched = Math.min(n, item.sets.filter((v) => v.done && v.kind !== 'warm').length);
        done += matched;
        due.set(item.exerciseId, n - matched);
      }
    }
    return { target, done, tracked, percent: target ? Math.round((100 * done) / target) : null };
  }
  // Compare each observation to the entire preceding history, even outside the visible window.
  function timeline(exercises, start, end) {
    const out = [];
    for (const [id, points] of exercises) {
      const past = [];
      for (const pt of points) {
        if (pt.row.day > end) break;
        if (past.length && pt.row.day >= start) {
          const gains = SB.newBests(past, pt);
          if (gains.length) out.push({ id, row: pt.row, gains });
        }
        past.push(pt);
      }
    }
    return out.sort((a, b) => byDate(b.row, a.row));
  }
  Object.assign(SB, { compliance, timeline });
  const badge = (s) => `<span class="report-medal">${icon('trophy', 19)} ${s}</span>`;
  const button = (id, label, attrs = '') =>
    `<button class="btn small" data-action="report-${id}" ${attrs}>${label}</button>`;
  function list(points, limit = 8) {
    return (
      points
        .slice(0, limit)
        .map(
          ({
            id,
            row,
            gains,
          }) => `<button class="report-entry" data-action="pr-detail" data-key="${h(row.id)}">
    <span>${h(SB.date(row.day, { year: 'numeric', month: 'short', day: 'numeric' }))}</span>
    <div><strong>${h(SB.exName(id))}</strong><small>${h(gains.join(' · '))}</small></div>${icon('chevron-right', 16)}</button>`,
        )
        .join('') +
      (points.length > limit ? button('more', t('Show more', '查看更多'), `data-limit="${limit + 12}"`) : '')
    );
  }
  function selectedTimeline() {
    const { start, end } = SB.progressWindow();
    return timeline(SB.progressStats(SB.records('session').sort(byDate)).exercises, start, end);
  }
  on('report-more', (b) => {
    $('report-list').innerHTML = list(selectedTimeline(), +b.dataset.limit);
  });
  on('report-timeline', () => {
    const points = selectedTimeline();
    SB.modal(
      t('Record timeline', '纪录时间线'),
      `<div class="stack"><p>${t('Each entry beats an earlier workout. First results establish a baseline.', '每一项都超过了此前成绩，首次记录作为基准。')}</p>
  <div id="report-list">${list(points) || t('No new records in this period.', '本时段尚无新纪录。')}</div></div>`,
    );
  });
  on('report-plan', () => {
    const { start, end } = SB.progressWindow();
    const rows = SB.records('session')
      .filter((r) => r.day >= start && r.day <= end && r.prescribed?.length)
      .sort(byDate)
      .reverse();
    SB.modal(
      t('Plan completion', '计划完成率'),
      `<p class="pr-caption">${t('Working sets matched to the original exercises in saved workouts. Extra sets, substitutions and warm-ups do not fill a missing set. Older logs without a plan snapshot are excluded.', '按保存训练中原计划的动作匹配正式组。额外组、替代动作和热身组不抵扣缺少的组数。未记录计划快照的历史训练不参与统计。')}</p>
  ${rows
    .map((r) => {
      const c = compliance([r]);
      return `<button class="report-entry" data-action="pr-detail" data-key="${h(r.id)}"><span>${SB.date(r.day)}</span><b>${h(r.name)}</b><strong>${c.done} / ${c.target}</strong></button>`;
    })
    .join('')}`,
    );
  });
  SB.reportHeader = (_rows, report, exercises) => {
    const c = compliance(report.current),
      points = timeline(exercises, report.start, report.end);
    return `<div class="report-strip">
    <button data-action="report-timeline">${badge(points.length)}<span>${t('Record timeline', '纪录时间线')}${icon('chevron-right', 14)}</span></button>
    <button data-action="report-plan"><strong>${c.percent == null ? '—' : c.percent + '%'}</strong><span>${t('Plan completion', '计划完成率')}${c.target ? ` · ${c.done}/${c.target}` : ''}</span></button>
    <div><b>${t('Training poster', '训练海报')}</b><div>${button('open', t('Month', '月报'), 'data-span="month"')}${button('open', t('Year', '年报'), 'data-span="year"')}</div></div>
  </div>`;
  };
  function period(key) {
    const annual = key.length === 4;
    const start = annual ? key + '-01-01' : key + '-01';
    const end = annual ? key + '-12-31' : SB.shift(SB.shift(start, 32).slice(0, 7) + '-01', -1);
    const rows = SB.records('session')
      .filter((s) => s.day <= end)
      .sort(byDate);
    const current = rows.filter((s) => s.day >= start);
    const stats = SB.progressStats(current);
    const prs = timeline(SB.progressStats(rows).exercises, start, end);
    const most = [...stats.exercises].sort((a, b) => b[1].length - a[1].length)[0];
    const days = new Set(current.map((s) => s.day)).size;
    const points = Array.from({ length: annual ? 12 : +end.slice(-2) }, () => 0);
    for (const s of current)
      points[+(annual ? s.day.slice(5, 7) : s.day.slice(-2)) - 1] += SB.summary(s).work;
    return { key, start, end, annual, points, days, prs, most, totals: stats.totals };
  }
  SB.posterPeriod = period;
  function drawPoster(canvas, report) {
    const { annual, key, points, days, totals, prs, most } = report;
    const c = canvas.getContext('2d');
    const ink = '#13243e',
      red = '#d52c21',
      gold = '#ffcf35',
      paper = '#fff5d9',
      blue = '#1854b6';
    function box(x, y, w, ht, color) {
      c.fillStyle = color;
      c.fillRect(x, y, w, ht);
    }
    function line(s, x, y, size, max, color = ink, italic = false) {
      c.fillStyle = color;
      c.font =
        (italic ? 'italic ' : '') +
        '900 ' +
        size +
        'px "Avenir Next Condensed", "Arial Black", system-ui, sans-serif';
      c.fillText(String(s), x, y, max);
    }
    box(0, 0, 1080, 1350, ink);
    box(15, 15, 1050, 1320, paper);
    box(15, 15, 1050, 405, gold);
    for (let y = 28; y < 420; y += 14)
      for (let x = 580; x < 1060; x += 14) {
        c.beginPath();
        c.arc(x, y, (x - 560) / 130, 0, 2 * Math.PI);
        c.fillStyle = '#dc4e2a65';
        c.fill();
      }
    box(58, 53, 285, 64, ink);
    line('SETBOOK', 76, 101, 50, 246, paper, true);
    line(key.replace('-', ' / '), 673, 104, 66, 340, ink, true);
    line(
      annual ? t('YEAR IN REVIEW', '年度训练报告') : t('MONTH IN REVIEW', '月度训练报告'),
      45,
      273,
      165,
      977,
      ink,
      true,
    );
    line(t(days + ' ACTIVE DAYS', days + ' 天训练'), 60, 377, 63, 546, red, true);
    line(t(prs.length + ' RECORD EVENTS', prs.length + ' 次突破'), 638, 377, 53, 382, red, true);
    box(15, 420, 1050, 10, ink);
    [
      [totals.sessions, t('WORKOUTS', '训练次数')],
      [totals.sets, t('WORKING SETS', '正式组')],
      [totals.minutes, t('MINUTES', '训练分钟')],
      [format(SB.kg(totals.volume)), t('VOLUME', '容量') + ' · ' + SB.unit],
    ].forEach(([v, k], i) => {
      const x = 63 + (i % 2) * 515,
        y = 565 + Math.floor(i / 2) * 200;
      line(v, x, y, 121, 436, ink, true);
      line(k, x, y + 46, 34, 436, blue);
    });
    box(15, 850, 1050, 268, ink);
    line(
      t(annual ? 'SETS PER MONTH' : 'SETS PER DAY', annual ? '每月正式组数' : '每日正式组数'),
      62,
      911,
      36,
      900,
      paper,
    );
    const max = Math.max(1, ...points),
      width = 953 / points.length;
    points.forEach((v, i) => {
      const ht = v ? Math.max(6, (v / max) * 119) : 3;
      box(63 + i * width, 1053 - ht, width * 0.78, ht, v === max ? gold : v ? paper : '#60748e');
      if (annual || i % 5 === 0) line(i + 1, 63 + i * width, 1098, 24, 55, paper);
    });
    line(t('MOST PRACTICED', '最常训练'), 62, 1192, 39, 770, red);
    const name =
      most && !SB.get('exercise', most[0])
        ? SB.exName(most[0])
        : most
          ? t('Custom exercise', '自定义动作')
          : '—';
    line(name, 55, 1289, 83, 820, ink, true);
    line(most ? '×' + most[1].length : '', 882, 1289, 68, 136, blue);
  }
  function show(key) {
    const report = period(key),
      annual = report.annual;
    const title = t(annual ? 'Annual poster' : 'Monthly poster', annual ? '年度海报' : '月度海报');
    SB.modal(
      title,
      `<div class="stack">
    <div class="between"><button class="icon-btn" data-action="report-prev" data-key="${key}" aria-label="${t('Earlier', '上一期')}">${icon('chevron-left')}</button>
      <strong>${key}</strong>
      <button class="icon-btn" data-action="report-next" data-key="${key}" aria-label="${t('Later', '下一期')}" ${key >= SB.today().slice(0, key.length) ? 'disabled' : ''}>${icon('chevron-right')}</button></div>
    <canvas id="poster" width="1080" height="1350" role="img" aria-label="${h(title)}"></canvas>
    <p class="pr-caption">${report.totals.sessions ? t('Only the visible statistics and exercise label are included.', '仅包含图中统计和动作标签。') : t('No saved workouts in this period.', '此期间暂无已保存的训练。')}</p>
    ${SB.supports('media.export') ? button('save', icon('download', 16) + t('Save PNG', '保存 PNG'), `data-key="${key}"`) : `<small>${t('Open on a Mac with image export to save.', '请在支持导出图片的 Mac 上打开保存。')}</small>`}</div>`,
    );
    drawPoster($('poster'), report);
  }
  on('report-open', (b) => show(SB.progressWindow().end.slice(0, b.dataset.span === 'year' ? 4 : 7)));
  for (const [action, d] of [
    ['prev', -1],
    ['next', 1],
  ])
    on('report-' + action, (b) => {
      const key = b.dataset.key;
      show(key.length === 4 ? String(+key + d) : SB.shift(key + '-01', d < 0 ? -1 : 32).slice(0, 7));
    });
  on('report-save', (b) =>
    cove.media.export({
      name: 'Setbook-' + b.dataset.key + '.png',
      dataUrl: $('poster').toDataURL('image/png'),
    }),
  );
})();
