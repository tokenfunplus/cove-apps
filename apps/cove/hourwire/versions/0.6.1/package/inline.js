(async () => {
  'use strict';

  const $ = id => document.getElementById(id);
  let zh = navigator.language.startsWith('zh');
  const tr = (en, chinese) => zh ? chinese : en;
  try {
    await cove.ready;
    const saved = HourHost.readProposal(HourHost.context().snapshot);
    const { ms, duration, cities, anchor, h12 } = saved;
    let shift = 0;
    zh = saved.lang === 'zh';
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    const unit = tr(' min', ' 分钟');
    const day = new Intl.DateTimeFormat(document.documentElement.lang, {
      timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });
    const date = stamp => day.format(Date.parse(stamp.slice(0, 10) + 'T00:00Z'));
    function clock(stamp) {
      if (!h12) return stamp.slice(11, 16);
      const hour = Number(stamp.slice(11, 13));
      const label = (hour % 12 || 12) + stamp.slice(13, 16);
      return zh ? (hour < 12 ? '上午' : '下午') + label : label + (hour < 12 ? ' AM' : ' PM');
    }

    function row(city) {
      const name = document.createElement('strong');
      const time = document.createElement('span');
      const meta = document.createElement('small');
      const label = document.createElement('div');
      const li = document.createElement('li');
      const { start, end } = city;
      const next = start.slice(0, 10) !== end.slice(0, 10);
      const offset = 'UTC' + start.slice(16);
      name.textContent = city[saved.lang];
      time.textContent = clock(start) + ' – ' + clock(end);
      const details = [date(start)];
      if (next) details.push(' → ' + date(end));
      details.push(' · ' + offset);
      if (end.slice(16) !== start.slice(16)) details.push(' → UTC' + end.slice(16));
      meta.textContent = details.join('');
      label.append(time, meta);
      li.append(name, label);
      return li;
    }

    function render(delta) {
      const next = shift + delta;
      let clocks;
      try {
        // A reset reuses the stored wall clocks, even after time-zone rule changes.
        clocks = next === 0 ? cities :
          cities.map(city => HourHost.withTimes(city, ms + next * 60000, duration));
        $('cities').replaceChildren(...clocks.map(row));
        shift = next;
      } catch {
        $('error').textContent = tr('Could not calculate this trial.', '无法计算这个试排时间。');
        return;
      }
      $('status').textContent = shift === 0
        ? tr('Saved proposal', '已保存的提议')
        : tr('Trial ', '试排 ') + (shift > 0 ? '+' : '') + shift + unit +
          ' · ' + cities[anchor][saved.lang] + ' ' + clock(clocks[anchor].start);
      $('earlier').disabled = shift <= -1440;
      $('later').disabled = shift >= 1440;
      $('reset').disabled = shift === 0;
      $('error').textContent = '';
    }

    $('duration').textContent = duration + unit;
    $('earlier').textContent = '−15' + unit;
    $('earlier').onclick = () => render(-15);
    $('later').textContent = '+15' + unit;
    $('later').onclick = () => render(15);
    $('reset').textContent = tr('Reset', '重置');
    $('reset').onclick = () => render(-shift);

    const transfer = HourHost.supports('ui.openPanelWithDraft');
    if (transfer || HourHost.supports('ui.openPanel')) {
      const open = $('open');
      open.hidden = false;
      open.textContent = transfer ? tr('Continue in Hourwire ↗', '在 Hourwire 中继续 ↗')
        : tr('Open without trial ↗', '打开应用，不带入试排 ↗');
      open.onclick = async () => {
        open.disabled = true;
        $('error').textContent = '';
        try {
          const result = transfer
            ? await cove.ui.openPanelWithDraft(JSON.stringify({ version: 1, shift }))
            : await cove.ui.openPanel();
          if (!result?.ok) throw Error('Panel unavailable.');
        } catch {
          $('error').textContent = tr('Could not open the panel. Your trial is still here.', '无法打开侧栏。试排结果仍在这里。');
        } finally {
          open.disabled = false;
        }
      };
    }
    render(0);
    $('call').hidden = false;
    if (HourHost.supports('ui.setInlineHeight') && globalThis.ResizeObserver) {
      let height = 0;
      const main = document.querySelector('main');
      new ResizeObserver(() => {
        const next = Math.min(600, Math.max(120, main.offsetHeight));
        if (next === height) return;
        height = next;
        cove.ui.setInlineHeight(height).catch(() => {});
      }).observe(main);
    }
  } catch {
    $('error').textContent = tr('This saved call is unavailable. Open Hourwire to prepare a new proposal.',
      '无法读取这次通话。打开 Hourwire 可重新提议时间。');
  }
})();
