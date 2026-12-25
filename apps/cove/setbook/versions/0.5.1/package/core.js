'use strict';
const SB = (() => {
  const $ = (id) => document.getElementById(id);
  const symbols = {
    mic: 'M8 6a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
    pause: 'M8 4v16M16 4v16',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    check: 'm5 12 4 4L19 6',
    close: 'M6 6l12 12M18 6 6 18',
    'chevron-left': 'm15 5-7 7 7 7',
    'chevron-right': 'm9 5 7 7-7 7',
    'chevron-down': 'm5 9 7 7 7-7',
    'arrow-right': 'M4 12h16m-7-7 7 7-7 7',
    'arrow-up': 'M12 20V4m-7 7 7-7 7 7',
    'arrow-down': 'M12 4v16m-7-7 7 7 7-7',
    edit: 'm15 5 4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15z',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
    copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
    play: 'M6 4v16l14-8z',
    search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 6 5 5',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
    heart: 'M12 21S2 14 2 8a5.5 5.5 0 0 1 10-3A5.5 5.5 0 0 1 22 8c0 6-10 13-10 13Z',
    star: 'm12 2 3 6.4 7 1-5 5 1.2 7.1-6.2-3.3-6.2 3.3L7 14.4l-5-5 7-1z',
    calendar: 'M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM7 2v4m10-4v4M3 10h18M7 14h3',
    scale: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7 9q5-4 10 0l-3 4h-4ZM12 12l2-3',
    dumbbell: 'm7 17 10-10M3 13l8 8M1 16l7 7M13 3l8 8M16 1l7 7M2 22l2.5-2.5M22 2l-2 2',
    chart: 'M4 20V11m8 9V4m8 16v-6',
    flame: 'M12 22c-8 0-11-8-5-15l2 5q5-5 3-10c13 10 9 20 0 20z',
    bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',
    target: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 12h.1',
    food: 'M3 3v6q0 2 3 2t3-2V3M6 3v18M20 21V3q-6 1-6 11h6',
    camera: 'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
    image: 'M3 3h18v18H3zM4 17l6-6 5 5 3-3 3 3M15 8h.1',
    sparkles: 'M10 3Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-10Zm9-1v6m-3-3h6',
    download: 'M4 16v5h16v-5M12 3v13m-5-5 5 5 5-5',
    upload: 'M4 16v5h16v-5M12 16V3M7 8l5-5 5 5',
    settings:
      'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 16v-5m0-4v.2',
    history: 'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l4 2',
    undo: 'M3 10h11q7 0 7 9M9 4l-6 6 6 6',
    trophy: 'M7 3h10v7a5 5 0 1 1-10 0zM7 5H2q0 7 6 7m9-7h5q0 7-6 7m-4 3v6m-5 0h10',
    book: 'M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15',
    filter: 'M3 5h18m-15 7h12m-9 7h6',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    timer: 'M20.5 13a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM10 1h4M12 13l3-3m3-4 2-2',
    trend: 'M3 18l7-8 4 4 7-9M15 5h6v6',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21c0-9 16-9 16 0',
  };
  function icon(name, size = 20) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${name === 'more' ? 3.3 : 1.85}"><path d="${symbols[name] || symbols.plus}"/></svg>`;
  }
  const h = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const id = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('');
  const dayOf = (date) =>
    [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  const today = () => dayOf(new Date());
  function shift(day, n) {
    const date = new Date(day + 'T12:00:00');
    date.setDate(date.getDate() + n);
    return dayOf(date);
  }
  // Advance elapsed rest days only. Never consume a missed training day.
  function cycleIndex(plan, active, day) {
    const { days } = plan;
    let index = active.index;
    if (active.completed) {
      for (let n = 1; n <= days.length && !days[index]?.items.length && shift(active.completed, n) < day; n++)
        index = (index + 1) % days.length;
    }
    return index;
  }
  const config = () => api.get?.('pref', 'settings') || {};
  const t = (en, cn) => (api.zh ? cn : en);
  const date = (day, opts = { month: 'short', day: 'numeric' }) =>
    new Date(day + 'T12:00:00').toLocaleDateString(t('en-US', 'zh-CN'), opts);
  const actions = new Map();
  let timeout;
  function toast(text) {
    const el = $('toast');
    // A modal lives in the browser top layer.
    ($('modal').open ? $('modal') : document.body).append(el);
    el.textContent = text;
    el.hidden = false;
    clearTimeout(timeout);
    timeout = setTimeout(() => (el.hidden = true), 3800);
  }
  const close = () => $('modal').close();
  function modal(title, html, options = {}) {
    const el = $('modal');
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    $('dismiss').innerHTML = icon('close');
    $('dismiss').ariaLabel = t('Close', '关闭');
    el.classList.toggle('wide', !!options.wide);
    $('toast').hidden = true;
    if (!el.open) el.showModal();
    $('modalBody').scrollTop = 0;
  }
  const on = (name, fn) => actions.set(name, fn);
  const supports = (method) => !!window.cove?.supports?.(method);
  const canEdit = () => {
    const ctx = window.cove?.ui?.getContext() || {};
    return !ctx.readOnly && (!ctx.phone || (ctx.connected && ctx.phoneCanEdit === true));
  };
  async function confirm(message) {
    if (supports('ui.confirm')) return (await cove.ui.confirm({ title: 'Setbook', message })).confirmed;
    return new Promise((resolve) => {
      const d = document.createElement('dialog');
      d.className = 'sb-confirm';
      d.innerHTML = `<p>${h(message)}</p><div class="row"><button class="btn">${t('Cancel', '取消')}</button><button class="btn dark">${t('Confirm', '确认')}</button></div>`;
      d.onclick = (e) => {
        if (e.target.closest('button')) d.close(e.target.matches('.dark') ? 'ok' : '');
      };
      d.onclose = () => {
        resolve(d.returnValue === 'ok');
        d.remove();
      };
      document.body.append(d);
      d.showModal();
    });
  }
  document.addEventListener('click', async (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled || el.dataset.busy) return;
    const fn = actions.get(el.dataset.action);
    if (!fn) return;
    try {
      const result = fn(el, event);
      if (result?.then) {
        el.dataset.busy = '1';
        await result;
      }
    } catch (e) {
      toast(e.message || t('Action failed. Try again.', '操作未完成，请重试。'));
    } finally {
      delete el.dataset.busy;
    }
  });
  on('close', close);
  const api = {
    $,
    h,
    t,
    id,
    icon,
    modal,
    toast,
    confirm,
    close,
    on,
    supports,
    canEdit,
    dayOf,
    shift,
    cycleIndex,
    today,
    date,
    config,
    get zh() {
      return (config().lang || navigator.language).startsWith('zh');
    },
    get unit() {
      return config().unit || 'kg';
    },
    kg: (value) => +(Number(value) * (api.unit === 'lb' ? 2.20462262185 : 1)).toFixed(2),
    toKg: (value) => +(Number(value) / (api.unit === 'lb' ? 2.20462262185 : 1)).toFixed(5),
    volume(exerciseId, set) {
      if (
        !set.done ||
        set.kind === 'warm' ||
        ['assisted', 'distance', 'time'].includes(api.exercise(exerciseId)?.mode)
      )
        return 0;
      return (set.kg || 0) * (set.reps || 0);
    },
  };
  return api;
})();
