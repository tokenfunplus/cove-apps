(() => {
  'use strict';

  const { addDays, nextValid, parts, resolve, windows } = HourTime;

  // All bands share one reference day. Its actual length can differ from 24h,
  // down to zero when a civil date was skipped entirely.
  function day(date, zone, duration, cities) {
    const start = nextValid(date, 0, zone);
    const end = nextValid(addDays(date, 1), 0, zone);
    const ranges = cities.some(city => city.hours) ? windows(date, zone, duration, cities).ranges : [];
    const bands = cities.map(city => city.hours ? windows(date, zone, duration, [city]).ranges : null);
    return { date, start, end, ranges, bands };
  }

  // A repeat is defined by the reference city's clock, independent of
  // duration and preferences. Keep the original occurrence on a folded hour.
  function week(ms, zone, _duration, _cities) {
    const first = parts(ms, zone);
    return [0, 7, 14, 21].map(delta => {
      const date = addDays(first.date, delta);
      return { date, choices: delta ? resolve(date, first.minute, zone) : [ms] };
    });
  }

  function nearest(ms, ranges) {
    let best = null, distance = Infinity;
    for (const [a, b] of ranges) {
      const candidate = Math.min(b, Math.max(ms, a));
      const gap = Math.abs(candidate - ms);
      if (gap < distance || (gap === distance && candidate > best)) {
        best = candidate;
        distance = gap;
      }
    }
    return best;
  }

  const pad = n => String(n).padStart(2, '0');
  function poll(slots, { cities, anchor = 0, h12, lang = 'en' }) {
    if (!slots.length) return '';
    const zh = lang === 'zh';
    const formatter = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', {
      timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric', weekday: 'short'
    });
    const date = value => formatter.format(Date.parse(value + 'T00:00Z'));

    function clock({ minute, offset }, showOffset) {
      const hour = Math.floor(minute / 60);
      let text = (h12 ? hour % 12 || 12 : pad(hour)) + ':' + pad(minute % 60);
      if (h12) text = zh ? (hour < 12 ? '上午' : '下午') + text : text + (hour < 12 ? ' AM' : ' PM');
      if (showOffset) {
        const n = Math.abs(offset);
        text += ' UTC' + (offset < 0 ? '−' : '+') + pad(Math.floor(n / 60)) + ':' + pad(n % 60);
      }
      return text;
    }

    const prompt = slots.length === 1
      ? (zh ? '这个时间方便通话吗？' : 'Would this time work for a call?')
      : (zh ? '哪些时间方便通话？请回复所有合适的选项字母。'
        : 'Which times work for a call? Reply with the letters of all that fit.');
    const options = slots.slice(0, 3).map(({ ms, duration }, i) => {
      const rows = cities.map(city => ({
        name: city[lang] || city.en || city.zone, zone: city.zone,
        start: parts(ms, city.zone), end: parts(ms + duration * 60000, city.zone)
      }));
      const localDate = rows[anchor].start.date;
      const same = rows.every(({ start, end }) => start.date === localDate && end.date === localDate);
      const title = ['ABC'[i], duration + (zh ? ' 分钟' : ' min')];
      if (same) title.push(date(localDate));
      const lines = rows.map(({ name, start, end, zone }) => {
        const offsets = start.offset !== end.offset ||
          [start, end].some(p => resolve(p.date, p.minute, zone).length > 1);
        return name + '  ' + (same ? '' : date(start.date) + ' ') + clock(start, offsets) + ' – ' +
          (start.date === end.date ? '' : date(end.date) + ' ') + clock(end, offsets);
      });
      return [title.join(' · '), ...lines].join('\n');
    });
    return [prompt, ...options].join('\n\n');
  }

  globalThis.HourPlanTime = Object.freeze({ day, week, nearest, poll });
})();
