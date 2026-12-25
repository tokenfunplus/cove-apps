'use strict';
(() => {
  const { t, h, $, icon, on, toast, id, today, exName, exercise } = SB;
  const live = () => SB.get('draft', 'current');
  const metric = (ex) => exercise(ex)?.mode;
  const timed = (ex) => ['time', 'distance'].includes(metric(ex));
  const loaded = (ex) => ['weight', 'assisted'].includes(metric(ex));
  // Only sessions earlier than the one being edited are valid comparisons.
  const earlier = (s, d) =>
    !d || (s.id !== (d.sid || d.id) && (s.day < d.day || (s.day === d.day && s.started < d.started)));
  function previous(ex, cutoff) {
    const before = typeof cutoff === 'string' ? SB.get('session', cutoff) : cutoff;
    const work = (v) => v.done && v.kind !== 'warm';
    let last;
    for (const s of SB.records('session')) {
      if (
        !earlier(s, before) ||
        s.id === cutoff ||
        (last && (last.day > s.day || (last.day === s.day && last.started >= s.started)))
      )
        continue;
      if (s.items.some((i) => i.exerciseId === ex && i.sets.some(work))) last = s;
    }
    return last?.items.filter((i) => i.exerciseId === ex).flatMap((i) => i.sets.filter(work)) || [];
  }
  const duration = (s) =>
    [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
      .slice(s < 3600 ? 1 : 0)
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
  const elapsed = (d) => Math.max(0, Math.floor(((d.ended || Date.now()) - d.started) / 1000));
  function describe(ex, v, unit = SB.unit) {
    if (!v) return '—';
    if (timed(ex)) return (v.km ? v.km + ' km · ' : '') + duration(v.seconds);
    return (v.kg != null ? (unit === 'kg' ? v.kg : SB.kg(v.kg)) + ' × ' : '') + v.reps;
  }
  function summary(d) {
    let done = 0,
      total = 0,
      work = 0,
      volume = 0;
    d.items.forEach((i) =>
      i.sets.forEach((s) => {
        total++;
        if (!s.done) return;
        done++;
        if (s.kind !== 'warm') work++;
        volume += SB.volume(i.exerciseId, s);
      }),
    );
    return { done, total, work, volume: +volume.toFixed(3) };
  }
  // Match working and drop sets independently, even across repeated exercise blocks.
  function historyFor(ex, draft, index) {
    const history = previous(ex, draft);
    const work = history.filter((v) => v.kind !== 'drop');
    const drop = history.filter((v) => v.kind === 'drop');
    const cursor = { work: 0, drop: 0 };
    for (const item of draft?.items?.slice(0, index) || []) {
      if (item.exerciseId !== ex) continue;
      for (const v of item.sets) if (v.kind !== 'warm') cursor[v.kind || 'work']++;
    }
    return {
      history,
      next(kind, fallback = false) {
        if (kind === 'warm') return null;
        const matches = kind === 'drop' ? drop : work;
        return matches[cursor[kind || 'work']++] ?? (fallback ? matches.at(-1) : null);
      },
    };
  }
  function fromItem(item, draft, index = draft?.index) {
    const ex = item.exerciseId;
    const kind = item.kind === 'drop' ? 'drop' : 'work';
    const past = historyFor(ex, draft?.day ? draft : undefined, index);
    const auto = inputs(ex).filter((key) => item[key] == null);
    const sets = Array.from({ length: item.sets || 1 }, () => {
      const last = past.next(kind, true);
      return {
        kind,
        done: false,
        kg: loaded(ex) ? (item.kg ?? last?.kg ?? null) : null,
        reps: timed(ex) ? 0 : (item.reps ?? last?.reps ?? 8),
        seconds: timed(ex) ? item.seconds || last?.seconds || 30 : 0,
        km: metric(ex) === 'distance' ? item.km || last?.km || 1 : 0,
        rpe: null,
        ...(auto.length ? { auto } : {}),
      };
    });
    return {
      exerciseId: ex,
      rest: item.rest ?? 90,
      note: '',
      group: item.group || '',
      target: item.reps || 0,
      maxReps: item.maxReps || 0,
      sets,
    };
  }
  function refreshPrefills(draft, exerciseId) {
    draft.items.forEach((row, index) => {
      if (exerciseId && row.exerciseId !== exerciseId) return;
      const history = historyFor(row.exerciseId, draft, index);
      for (const v of row.sets) {
        const last = history.next(v.kind, true);
        if (v.done || v.kind === 'warm') continue;
        for (const key of v.auto || [])
          v[key] = last?.[key] ?? { kg: null, reps: 8, seconds: 30, km: 1 }[key];
      }
    });
  }
  function targets(row) {
    const items = [];
    for (const v of row.sets) {
      if (!v.done || v.kind === 'warm') continue;
      const prev = items.at(-1);
      const kind = v.kind === 'drop' ? 'drop' : 'work';
      if (
        prev &&
        (prev.kind || 'work') === kind &&
        prev.sets < 50 &&
        inputs(row.exerciseId).every((key) => prev[key] === v[key])
      ) {
        prev.sets++;
        continue;
      }
      const { kg, reps, seconds, km } = v;
      items.push({
        exerciseId: row.exerciseId,
        sets: 1,
        kg,
        reps,
        seconds,
        km,
        rest: row.rest ?? 90,
        group: row.group || '',
        ...(kind === 'drop' ? { kind } : {}),
        ...(prev ? { continuation: true } : {}),
      });
    }
    return items;
  }
  const templateFrom = (d) => {
    const items = d.items.flatMap(targets);
    for (const item of items)
      if (
        item.group &&
        !items.some((peer) => peer.group === item.group && peer.exerciseId !== item.exerciseId)
      )
        item.group = '';
    return {
      id: id(),
      name: d.name,
      mode: 'cycle',
      days: [{ id: id(), name: d.name, weekday: 1, items }],
    };
  };
  let busy = false;
  async function exclusive(fn) {
    if (busy) return;
    busy = true;
    document.body.setAttribute('aria-busy', 'true');
    try {
      return await fn();
    } finally {
      busy = false;
      document.body.removeAttribute('aria-busy');
    }
  }
  async function open(base) {
    // Keep the review form available if saving fails. Navigation closes it on success.
    if (live()) {
      toast(t('Finish or discard your open workout first.', '请先完成或放弃进行中的训练。'));
      return SB.go('workout');
    }
    await exclusive(async () => {
      await SB.save('draft', {
        id: 'current',
        sid: id(),
        day: today(),
        started: Date.now(),
        index: 0,
        until: 0,
        ...base,
      });
      SB.go('workout');
    });
  }
  function start(plan, day) {
    const draft = {
      name: day.name,
      planId: plan?.id,
      dayId: day.id,
      ...(plan?.id ? { prescribed: day.items.map(({ exerciseId, sets }) => ({ exerciseId, sets })) } : {}),
      day: today(),
      started: Date.now(),
      items: [],
    };
    for (const target of day.items) {
      const i = fromItem(target, draft, draft.items.length);
      const prev = draft.items.at(-1);
      if (
        (target.continuation || target.kind === 'drop') &&
        prev?.exerciseId === i.exerciseId &&
        prev.rest === i.rest &&
        prev.group === i.group &&
        prev.sets.length + i.sets.length <= 50
      ) {
        prev.sets.push(...i.sets);
        if (prev.target !== i.target || prev.maxReps !== i.maxReps) prev.target = prev.maxReps = 0;
      } else draft.items.push(i);
    }
    return open(draft);
  }
  const repeat = (key) => {
    const d = SB.get('session', key);
    return open({
      name: d.name,
      items: d.items
        .map((i) => ({
          ...structuredClone(i),
          note: '',
          sets: i.sets.filter((v) => v.done).map((v) => ({ ...v, rpe: null, done: false })),
        }))
        .filter((i) => i.sets.length),
    });
  };
  function editSession(key, day) {
    const s = SB.get('session', key);
    if (s) return open({ ...structuredClone(s), id: 'current', sid: key, editing: true });
    const date = day || today();
    return open({
      name: t('Past workout', '补录训练'),
      editing: true,
      day: date,
      items: [],
      ended: Date.now(),
      started: Date.now() - 1800000,
    });
  }
  async function change(fn, { modal = false, scroll = false } = {}) {
    return exclusive(async () => {
      const next = structuredClone(live());
      if (!next) return;
      const original = next.index;
      if (fn(next, next.items[next.index]) === false) return;
      await SB.save('draft', next);
      if (modal) SB.close();
      SB.render();
      if (scroll === true || original !== next.index) window.scrollTo({ top: 0 });
      if (scroll === 'current' || scroll === 'added')
        document
          .querySelector(scroll === 'added' ? '.wk-row:last-child' : '.wk-current')
          ?.scrollIntoView({ block: 'nearest' });
      return true;
    });
  }
  const labels = () => ({
    warm: t('Warm-up', '热身组'),
    work: t('Working set', '正式组'),
    drop: t('Drop set', '递减组'),
  });
  function nextIndex(d) {
    const items = d.items,
      i = d.index;
    const remaining = (j) => items[j].sets.some((v) => !v.done);
    const group = items[i].group;
    const order = items.map((_, k) => (k + i + 1) % items.length);
    if (group) {
      const peer = order.find((j) => remaining(j) && items[j].group === group);
      if (peer != null) return peer;
    }
    return remaining(i) ? i : (order.find(remaining) ?? i);
  }
  function valid(ex, s) {
    if (timed(ex)) return s.seconds > 0 && (metric(ex) !== 'distance' || s.km > 0);
    return s.reps > 0 && (!loaded(ex) || (s.kg != null && s.kg >= 0));
  }
  function markSet(next, i, idx) {
    const set = i.sets[idx];
    set.done = !set.done;
    next.until = 0;
    next.last = null;
    if (!set.done || next.editing) return;
    next.last = [next.index, idx, Date.now()];
    const drop = i.sets[idx + 1]?.kind === 'drop' && !i.sets[idx + 1].done;
    const cursor = drop ? next.index : nextIndex(next);
    const pair = i.group && next.items[cursor].group === i.group && cursor > next.index;
    if (!pair && !drop && i.rest && next.items.some((row) => row.sets.some((v) => !v.done))) {
      next.until = Date.now() + i.rest * 1000;
      next.interval = i.rest;
    }
    next.index = cursor;
  }
  function toggle(idx) {
    const d = live(),
      item = d.items[d.index],
      s = item.sets[idx];
    if (!s.done && !valid(item.exerciseId, s))
      return keypad(
        idx,
        s.kg == null && loaded(item.exerciseId) ? 'kg' : timed(item.exerciseId) ? 'seconds' : 'reps',
      );
    return change((next, i) => markSet(next, i, idx), { scroll: 'current' });
  }
  on('wk-toggle', (el) => toggle(+el.dataset.i));
  on('wk-undo', () =>
    change(
      (d) => {
        if (!d.last) return false;
        const [i, k] = d.last;
        d.index = i;
        d.items[i].sets[k].done = false;
        d.last = null;
        d.until = 0;
      },
      { scroll: 'current' },
    ),
  );
  on('wk-adjust', (el) =>
    change((d) => {
      const delta = +el.dataset.s;
      d.until = delta ? Math.max(0, d.until + delta * 1000) : 0;
      if (delta > 0) d.interval += delta;
    }),
  );
  on('wk-index', (el) =>
    change(
      (d) => {
        d.index = +el.dataset.i;
      },
      { modal: true, scroll: true },
    ),
  );
  const btn = (a, text, i = '', cls = 'btn', attr = '') =>
    `<button class="${cls}" data-action="wk-${a}" data-i="${i}" ${attr}>${text}</button>`;
  const aria = (label) => `aria-label="${h(label)}" title="${h(label)}"`;
  on('wk-add', () =>
    SB.pickExercise((ex) =>
      change(
        (d) => {
          d.index = d.items.length;
          d.items.push(fromItem({ exerciseId: ex, sets: 1 }, d));
          d.last = null;
        },
        { scroll: true },
      ),
    ),
  );
  function replacement(d, i, ex, index = d.index) {
    if (i.sets.some((v) => v.done)) throw Error(t('This exercise has logged sets.', '这个动作已有完成组。'));
    const compatible = metric(i.exerciseId) === metric(ex);
    const newRow = fromItem({ exerciseId: ex, rest: i.rest, group: i.group, sets: i.sets.length }, d, index);
    if (!compatible) return newRow;
    newRow.target = i.target;
    newRow.maxReps = i.maxReps;
    const history = historyFor(ex, d, index);
    newRow.sets.forEach((v, k) => {
      const old = i.sets[k];
      v.kind = old.kind;
      if (loaded(ex)) v.kg = history.next(v.kind, true)?.kg ?? null;
      for (const key of inputs(ex))
        if (key !== 'kg') {
          v[key] = old[key];
          v.auto = v.auto?.filter((x) => x !== key);
        }
    });
    return newRow;
  }
  SB.replacement = replacement;
  on('wk-swap', () =>
    SB.pickExercise((ex) =>
      change(
        (d, i) => {
          d.items[d.index] = replacement(d, i, ex);
          refreshPrefills(d, i.exerciseId);
          if (i.exerciseId !== ex) refreshPrefills(d, ex);
          d.last = null;
        },
        { scroll: true },
      ),
    ),
  );
  on('wk-addset', () =>
    change(
      (d, i) => {
        if (i.sets.length >= 50) throw Error(t('Up to 50 sets per exercise.', '每个动作最多 50 组。'));
        const source =
          i.sets.findLast((v) => v.kind === 'work') || fromItem({ exerciseId: i.exerciseId }, d).sets[0];
        i.sets.push({ ...source, kind: 'work', done: false, rpe: null });
        refreshPrefills(d, i.exerciseId);
      },
      { scroll: 'added' },
    ),
  );
  on('wk-remove-set', (el) =>
    change(
      (d, i) => {
        i.sets.splice(+el.dataset.i, 1);
        refreshPrefills(d, i.exerciseId);
        d.last = null;
        d.until = 0;
      },
      { modal: true },
    ),
  );
  on('wk-move', (el) =>
    change(
      (d) => {
        const j = d.index;
        d.index += Number(el.dataset.i);
        d.items.splice(d.index, 0, ...d.items.splice(j, 1));
        refreshPrefills(d, d.items[d.index].exerciseId);
        d.last = null;
      },
      { modal: true },
    ),
  );
  on('wk-remove', async () => {
    if (
      !(await SB.confirm(
        t('Remove the exercise and all its sets from this workout?', '从本次训练移除此动作及所有组？'),
      ))
    )
      return;
    return change(
      (d) => {
        const [removed] = d.items.splice(d.index, 1);
        refreshPrefills(d, removed.exerciseId);
        d.index = Math.max(0, d.index - 1);
        d.until = 0;
        d.last = null;
      },
      { modal: true },
    );
  });
  on('wk-options', () => {
    const { index: k, items } = live(),
      i = items[k];
    SB.modal(
      exName(i.exerciseId),
      `<div class="stack">
      <label>${t('Rest after each set (seconds)', '组间休息（秒）')}<input id="wk-rest" type="number" min="0" max="3600" inputmode="numeric" value="${i.rest}"></label>
      <label>${t('Superset · pair with', '超级组 · 搭配动作')}<select id="wk-pair"><option value="">${t('None', '无')}</option>${items.map((other, j) => (j === k ? '' : `<option value="${j}" ${i.group && other.group === i.group ? 'selected' : ''}>${j + 1} · ${h(exName(other.exerciseId))}</option>`)).join('')}</select></label>
      <label>${t('Exercise note', '动作备注')}<textarea maxlength="500" id="wk-note">${h(i.note)}</textarea></label>
      ${btn('saveitem', t('Save changes', '保存修改'), '', 'btn primary')}
      <div class="row">${btn('move', icon('arrow-up') + t('Up', '上移'), -1, 'btn', k ? '' : 'disabled')}${btn('move', icon('arrow-down') + t('Down', '下移'), 1, 'btn', k < items.length - 1 ? '' : 'disabled')}</div>
      ${btn('swap', t('Replace exercise', '替换动作'), '', 'btn', i.sets.some((v) => v.done) ? 'disabled' : '')}
      ${btn('remove', t('Remove exercise', '移除动作'), '', 'btn danger')}
    </div>`,
    );
  });
  on('wk-saveitem', () =>
    change(
      (d, i) => {
        const input = $('wk-rest');
        if (!input.value || !input.reportValidity()) return false;
        i.rest = +input.value;
        i.note = $('wk-note').value.trim();
        const paired = $('wk-pair').value;
        if (!paired) i.group = '';
        else {
          const other = d.items[+paired];
          i.group = other.group =
            other.group ||
            [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((g) => !d.items.some((row) => row.group === g)) ||
            id();
        }
        for (const row of d.items)
          if (row.group && d.items.filter((r) => r.group === row.group).length === 1) row.group = '';
      },
      { modal: true },
    ),
  );
  on('wk-type', (el) => {
    const idx = +el.dataset.i,
      sets = live().items[live().index].sets,
      s = sets[idx];
    SB.modal(
      t('Set ', '第 ') + (idx + 1) + t(' details', ' 组'),
      `<div class="stack">
      <div class="sb-choices">${Object.entries(labels())
        .map(([k, title]) => btn('kind', title, k, 'chip ' + (s.kind === k ? 'active' : '')))
        .join('')}</div>
      <p>${t('Effort · RPE (optional)', '主观用力程度 · RPE（可选）')}</p>
      <div class="wk-rpe">${[null, 1, 2, 3, 4, 5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((v) => btn('rpe', v || '—', v || '', 'chip ' + (s.rpe === v ? 'active' : ''))).join('')}</div>
      ${btn('setdetails', t('Save', '保存'), idx, 'btn primary')}
      ${sets.length > 1 ? btn('remove-set', t('Remove set', '移除此组'), idx, 'btn danger') : ''}
    </div>`,
    );
  });
  for (const act of ['kind', 'rpe'])
    on('wk-' + act, (el) => {
      el.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === el));
    });
  on('wk-setdetails', (el) =>
    change(
      (d, i) => {
        const v = i.sets[+el.dataset.i];
        const kind = $('modalBody').querySelector('.sb-choices .active').dataset.i;
        if (v.kind !== kind) {
          v.kind = kind;
          refreshPrefills(d, i.exerciseId);
        }
        v.rpe = +$('modalBody').querySelector('.wk-rpe .active').dataset.i || null;
      },
      { modal: true },
    ),
  );
  const inputs = (ex) =>
    metric(ex) === 'distance'
      ? ['km', 'seconds']
      : timed(ex)
        ? ['seconds']
        : loaded(ex)
          ? ['kg', 'reps']
          : ['reps'];
  const units = () => ({ kg: SB.unit, reps: t('Reps', '次数'), seconds: t('Sec', '秒'), km: 'km' });
  const display = (s, k) => (k === 'kg' && s.kg != null ? SB.kg(s.kg) : s[k]);
  // Keep edits in the keypad until Apply. A set and its rest timer share one write.
  let pad;
  const integerField = (key) => key === 'reps' || key === 'seconds';
  function keypad(idx, key) {
    const d = live(),
      item = d.items[d.index],
      original = item.sets[idx];
    const keys = inputs(item.exerciseId);
    pad = {
      idx,
      original,
      keys,
      exerciseId: item.exerciseId,
      values: Object.fromEntries(keys.map((k) => [k, String(display(original, k) ?? '')])),
    };
    showPad(key);
  }
  function showPad(key, error = '') {
    const { idx, keys, values, original, exerciseId } = pad;
    pad.key = key;
    pad.fresh = true;
    const step = key === 'kg' ? SB.config().step || 2.5 : key === 'seconds' ? 5 : key === 'km' ? 0.1 : 1;
    const fields = keys
      .map((k) => {
        const label =
          k === 'kg' && metric(exerciseId) === 'assisted' ? t('Assist ', '辅助 ') + SB.unit : units()[k];
        const number = `<span ${key === k ? 'id="wk-value" aria-live="polite"' : ''} data-digits="${values[k].length}">${h(values[k]) || '—'}</span>`;
        return btn('field', `<small>${label}</small>${number}`, k, 'wk-field', `aria-pressed="${k === key}"`);
      })
      .join('');
    SB.modal(
      t('Set ', '第 ') + (idx + 1) + t('', ' 组') + '  ·  ' + exName(exerciseId),
      `<div class="stack wk-pad">
      <div class="wk-fields">${btn('inc', '−' + step, -step)}${fields}${btn('inc', '+' + step, step)}</div>
      <small id="wk-invalid" role="alert">${error}</small>
      <div class="wk-numbers">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0, '⌫'].map((k) => btn('num', k, k, 'btn', k === '.' && integerField(key) ? 'disabled' : k === '⌫' ? aria(t('Backspace', '退格')) : '')).join('')}</div>
      <div class="row">${btn('saveval', t('Apply', '应用'), '', 'btn dark')}${btn('saveval', t('Log set', '完成此组'), 'done', 'btn primary', original.done ? 'hidden' : '')}</div>
    </div>`,
    );
    const remaining = Math.ceil((live().until - Date.now()) / 1000);
    if (remaining > 0 && $('modalTitle')) {
      const clock = document.createElement('span');
      clock.id = 'wk-pad-rest';
      clock.setAttribute('role', 'timer');
      clock.setAttribute('aria-label', t('Rest', '休息'));
      clock.textContent = duration(remaining);
      $('modalTitle').prepend(clock);
    }
  }
  function updatePad(str) {
    pad.values[pad.key] = str;
    const output = $('wk-value');
    output.textContent = str || '—';
    output.dataset.digits = str.length;
    $('wk-invalid').textContent = '';
  }
  on('wk-value', (el) => keypad(+el.dataset.i, el.dataset.key));
  on('wk-field', (el) => showPad(el.dataset.i));
  function press(k) {
    if (k === '.' && integerField(pad.key)) return;
    const value = pad.values[pad.key];
    let str = pad.fresh ? '' : value;
    if (k === '⌫') str = value.slice(0, -1);
    else if (k === '.' && !str.includes('.')) str = (str || '0') + '.';
    else if (/^[0-9]$/.test(k) && str.length < 7) str += k;
    pad.fresh = false;
    updatePad(str);
  }
  on('wk-num', (el) => press(el.dataset.i));
  on('wk-inc', (el) => {
    const next = +(Number(pad.values[pad.key]) + Number(el.dataset.i)).toFixed(2);
    updatePad(String(Math.max(0, next)));
    pad.fresh = true;
  });
  document.addEventListener('keydown', (e) => {
    if (!$('modal').open || !$('wk-value') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[0-9.]$/.test(e.key) || e.key === 'Backspace') {
      e.preventDefault();
      press(e.key === 'Backspace' ? '⌫' : e.key);
    } else if (e.key === 'Enter' && document.activeElement.id === 'dismiss') {
      e.preventDefault();
      document.querySelector('[data-action="wk-saveval"]').click();
    }
  });
  on('wk-saveval', (el) => {
    const { idx, keys, values, original } = pad;
    const log = el.dataset.i === 'done',
      changes = {};
    for (const key of keys) {
      const str = values[key],
        n = Number(str);
      if (key === 'kg' && !str && original.kg == null && !log && pad.key !== 'kg') continue;
      if (
        !str ||
        !Number.isFinite(n) ||
        n < 0 ||
        n > 99999 ||
        (key !== 'kg' && !n) ||
        (integerField(key) && !Number.isInteger(n))
      ) {
        return showPad(key, t('Enter a valid value for ', '请填写有效数值 · ') + units()[key]);
      }
      // Avoid converting an untouched weight back from a rounded display value.
      if (n !== display(original, key)) changes[key] = key === 'kg' ? SB.toKg(n) : n;
    }
    return change(
      (d, item) => {
        const set = item.sets[idx];
        Object.assign(set, changes);
        if (set.auto) set.auto = set.auto.filter((key) => !(key in changes));
        if (set.kind === 'work' && changes.kg != null && original.kg == null) {
          for (const v of item.sets.slice(idx + 1))
            if (!v.done && v.kg == null && v.kind === 'work') {
              v.kg = changes.kg;
              if (v.auto) v.auto = v.auto.filter((key) => key !== 'kg');
            }
        }
        if (log && !set.done) markSet(d, item, idx);
      },
      { modal: true, scroll: log ? 'current' : false },
    );
  });

  function renderSets(d, i) {
    const ex = i.exerciseId,
      { history, next } = historyFor(ex, d, d.index),
      keys = inputs(ex);
    const pending = i.sets.findIndex((v) => !v.done);
    const rows = i.sets
      .map((v, k) => {
        const last = next(v.kind);
        const current = k === pending;
        return `<div class="wk-row ${v.done ? 'wk-done' : current ? 'wk-current' : ''}">
          ${btn('type', `<b>${v.kind === 'warm' ? 'W' : v.kind === 'drop' ? 'D' : k + 1}</b>${v.rpe ? `<small>@${v.rpe}</small>` : ''}`, k, 'wk-kind', aria(t('Set type & RPE', '组类型与 RPE')))}
          <span class="wk-past">${describe(ex, last)}</span>
          ${keys.map((key) => btn('value', display(v, key) ?? '—', k, 'wk-val', `data-key="${key}" data-digits="${String(display(v, key) ?? '—').length}" ${aria(t('Set ', '第 ') + (k + 1) + ' · ' + units()[key])}`)).join('')}
          ${btn('toggle', icon('check', 22), k, 'wk-tick', `aria-pressed="${v.done}" ${aria((v.done ? t('Undo set ', '取消完成 ') : t('Complete set ', '完成第 ')) + (k + 1) + t('', ' 组'))}`)}
        </div>`;
      })
      .join('');
    const volume = d.items
      .filter((item) => item.exerciseId === ex)
      .reduce((sum, item) => item.sets.reduce((a, v) => a + SB.volume(ex, v), sum), 0);
    const past = history.reduce((a, v) => a + SB.volume(ex, v), 0);
    const goal =
      i.target && !timed(ex)
        ? i.target + (i.maxReps > i.target ? '–' + i.maxReps : '') + t(' reps', ' 次')
        : '';
    const linked = d.items.some((peer) => peer !== i && peer.group && peer.group === i.group);
    return `<section class="panel wk-card">
      <div class="between">
        <div class="eyebrow">${t('Exercise', '动作')} ${String(d.index + 1).padStart(2, '0')} / ${String(d.items.length).padStart(2, '0')} ${linked ? t(' · Superset', ' · 超级组') : ''}</div>
        <div class="row">${btn('index', icon('chevron-left', 16), d.index - 1, 'icon-btn', aria(t('Previous', '上一个')) + (d.index === 0 ? ' disabled' : ''))}
        ${btn('index', icon('chevron-right', 16), d.index + 1, 'icon-btn', aria(t('Next', '下一个')) + (d.index === d.items.length - 1 ? ' disabled' : ''))}</div>
      </div>
      <div class="between wk-name"><h2>${h(exName(ex))}</h2>${btn('options', icon('more'), '', 'icon-btn', aria(t('Exercise options', '动作选项')))}</div>
      ${SB.workTools?.(ex) || ''}
      <div class="wk-caption">
        ${btn('details', icon('info', 15) + h(SB.muscleName(exercise(ex)?.muscle)), '', '')}
        ${goal ? `<span>${goal}</span>` : ''}
        ${btn('options', icon('timer', 15) + i.rest + 's', '', '')}
      </div>
      ${SB.get('exerciseMeta', ex)?.note ? `<p class="wk-note setup-note"><b>${t('Setup', '器械设置')}</b> · ${h(SB.get('exerciseMeta', ex).note)}</p>` : ''}
      ${i.note ? `<p class="wk-note">${h(i.note)}</p>` : ''}
      <div class="wk-sets" style="--cols:${keys.length}">
        <div class="wk-row wk-label"><span>${t('Set', '组')}</span><span>${t('Last', '上次')}</span>
        ${keys.map((key) => `<span>${key === 'kg' && metric(ex) === 'assisted' ? t('Assist ', '辅助 ') : ''}${units()[key]}</span>`).join('')}<span>${t('Done', '完成')}</span></div>
        ${rows}
      </div>
      <div class="wk-foot">
      ${btn('addset', icon('plus', 16) + t('Add set', '加一组'), '', 'sb-link wk-more')}
      ${btn(
        'type',
        t('Set type & RPE', '组类型与 RPE'),
        Math.max(
          0,
          i.sets.findIndex((v) => !v.done),
        ),
        'sb-link',
      )}
      ${loaded(ex) && metric(ex) !== 'assisted' ? `<div class="wk-volume"><span>${t('Volume', '动作容量')}</span><span>${past ? t('Last ', '上次 ') + SB.kg(past) + ' → ' : ''}<b>${SB.kg(volume)} ${SB.unit}</b></span></div>` : ''}</div>
    </section>`;
  }
  const list = (d) => `<div class="panel wk-list">
    <div class="between"><h3>${t('Workout order', '训练顺序')}</h3>${btn('add', icon('plus', 16) + t('Exercise', '添加动作'), '', 'btn small')}</div>
    ${d.items
      .map(
        (
          i,
          k,
        ) => `<button class="home-line ${k === d.index ? 'wk-selected' : ''}" data-action="wk-index" data-i="${k}">
      <span class="wk-index">${i.sets.every((s) => s.done) ? icon('check', 17) : String(k + 1).padStart(2, '0')}</span><b>${h(exName(i.exerciseId))}</b>
      <span class="meta">${i.sets.filter((v) => v.done).length}/${i.sets.length}</span></button>`,
      )
      .join('')}
  </div>`;
  function workout() {
    const d = live();
    if (!d) return '';
    const { total, done, volume } = summary(d);
    return `<div class="wk-area">
      <div class="between wk-head">
        ${btn('minimize', icon('chevron-down'), '', 'icon-btn', aria(t('Minimize', '最小化')))}
        <button data-action="wk-title" class="wk-title"><b>${h(d.name)} ${icon('edit', 14)}</b>
          <small><span id="wk-duration">${duration(elapsed(d))}</span> · ${done} / ${total} ${t(total === 1 ? 'set' : 'sets', '组')} · ${SB.kg(volume)} ${SB.unit}</small>
        </button>
        ${btn('finish', d.editing ? t('Save', '保存') : t('Finish', '结束'), '', 'btn ' + (total === done && done ? 'primary' : 'dark'))}
      </div>
      <div class="wk-track" style="--pieces:${total}"><i style="width:${(100 * done) / (total || 1)}%"></i></div>
      <div class="wk-grid"><div class="stack">${d.items.length ? renderSets(d, d.items[d.index]) : `<div class="panel empty">${SB.coachBar?.() || ''}<h2>${t('Choose your first exercise', '选择第一个动作')}</h2><br>${btn('add', icon('plus') + t('Add exercise', '添加动作'), '', 'btn primary')}</div>`}
        ${total && total === done ? btn('finish', icon('check') + t('Review workout', '查看训练总结'), '', 'btn primary') : ''}
      </div>
      <aside class="stack">${list(d)}
      <div class="row wk-exit">${btn('discard', d.editing ? t('Cancel changes', '取消修改') : t('Discard workout', '放弃训练'), '', 'btn ghost danger')}
      ${d.editing && SB.get('session', d.sid) ? btn('delete', t('Delete record', '删除记录'), '', 'btn ghost danger') : ''}</div>
      </aside></div>
      <div id="wk-dock"></div>
    </div>`;
  }
  on('wk-details', () => SB.showExercise(live().items[live().index].exerciseId));
  on('wk-minimize', () => SB.go('today'));
  on('wk-title', () => {
    const d = live();
    SB.modal(
      t('Workout details', '训练信息'),
      `<div class="stack">
      <label>${t('Workout name', '训练名称')}<input id="wk-name" maxlength="80" value="${h(d.name)}"></label>
      <label>${t('Date', '日期')}<input id="wk-date" type="date" max="${today()}" value="${d.day}"></label>
      ${d.editing ? `<label>${t('Minutes', '分钟')}<input id="wk-mins" type="number" min="0" max="1440" value="${Math.round(elapsed(d) / 60)}"></label>` : ''}
      ${btn('savetitle', t('Save details', '保存训练信息'), '', 'btn primary')}</div>`,
    );
  });
  on('wk-savetitle', () =>
    change(
      (d) => {
        const name = $('wk-name').value.trim(),
          day = $('wk-date').value;
        if (
          !name ||
          !day ||
          !$('wk-date').reportValidity() ||
          (d.editing && (!$('wk-mins').value || !$('wk-mins').reportValidity()))
        )
          throw Error(t('Check name, date and duration.', '请检查名称、日期和时长。'));
        const oldDay = d.day,
          oldStart = d.started;
        d.name = name;
        d.day = day;
        if (d.editing) d.started = d.ended - Number($('wk-mins').value) * 60000;
        if (oldDay !== day || oldStart !== d.started) refreshPrefills(d);
      },
      { modal: true },
    ),
  );
  on('wk-discard', async () => {
    if (await SB.confirm(t('Discard these unsaved workout changes?', '放弃本次训练编辑？'))) {
      await SB.remove('draft', 'current');
      SB.go('today');
    }
  });
  on('wk-delete', async () => {
    if (await SB.confirm(t('Delete this workout from history?', '从历史中删除本次训练？'))) {
      await SB.batch([
        { type: 'draft', id: 'current', value: null },
        { type: 'session', id: live().sid, value: null },
      ]);
      SB.go('progress');
    }
  });
  function achievements(d) {
    const now = SB.progressStats([d]).exercises;
    const history = SB.progressStats(SB.records('session').filter((s) => earlier(s, d))).exercises;
    const result = [];
    for (const [ex, [point]] of now) {
      const past = history.get(ex);
      if (!past) continue;
      const records = SB.newBests(past, point);
      if (records.length)
        result.push(
          `<div class="wk-achievement"><span class="wk-burst" aria-hidden="true">PR</span><div><b>${h(exName(ex))} · PR</b><small>${h(records.join(' · '))}</small></div></div>`,
        );
    }
    return result.join('');
  }
  function completedByExercise(d) {
    const byExercise = new Map();
    for (const item of d.items) {
      const sets = item.sets.filter((v) => v.done);
      if (!sets.length) continue;
      if (!byExercise.has(item.exerciseId)) byExercise.set(item.exerciseId, []);
      byExercise.get(item.exerciseId).push(...sets);
    }
    return [...byExercise];
  }
  function review(d, saved = false) {
    const { total, done, work, volume } = summary(d);
    return `<div class="stack">
      <div class="wk-recap"><div class="eyebrow">${h(d.day)}</div><h2>${h(d.name)}</h2>
        <div class="between"><span>${duration(elapsed(d))}</span><span>${work} ${t(work === 1 ? 'working set' : 'working sets', '个正式组')}</span><span>${SB.kg(volume)} ${SB.unit}</span></div>
      </div>
      ${achievements(d)}
      <div>${completedByExercise(d)
        .map(([ex, sets]) => {
          const past = previous(ex, d);
          const volume = (rows) => rows.reduce((sum, s) => sum + SB.volume(ex, s), 0);
          const delta =
            past.length && sets.some((s) => s.kind !== 'warm') ? SB.kg(volume(sets) - volume(past)) : 0;
          return `<div class="home-line"><div><b>${h(exName(ex))}</b><small>${sets.map((s) => (s.kind === 'warm' ? 'W ' : s.kind === 'drop' ? 'D ' : '') + describe(ex, s)).join(' · ')}</small></div>
          ${delta ? `<span class="meta">${delta > 0 ? '+' : ''}${delta} ${SB.unit}</span>` : ''}</div>`;
        })
        .join('')}</div>
      ${
        saved
          ? `<div class="stack">${btn('history', t('View in history', '查看历史'), d.id, 'btn dark')}${work ? btn('plan', t('Save as a plan', '另存为训练计划'), d.id) : ''}${btn('close', t('Done', '完成'), '', 'btn ghost')}</div>`
          : `${done < total ? `<p class="muted">${t('Unchecked sets will be left out.', '未勾选的组将不计入记录。')}</p>` : ''}
      ${!work && d.planId && !d.editing ? `<p class="muted">${t('Only warm-ups logged. Your plan will stay on this day.', '本次只记录了热身组，保存后计划仍停留在这一天。')}</p>` : ''}
      <label>${t('Session notes', '训练备注')}<textarea id="wk-journal" maxlength="1000">${h(d.note)}</textarea></label>
      ${btn('commit', t('Save workout', '保存训练'), '', 'btn primary')}${btn('close', t('Back to workout', '返回训练'), '', 'btn ghost')}`
      }
    </div>`;
  }
  on('wk-close', async () => {
    const journal = $('wk-journal');
    if (!journal || !live() || journal.value === (live().note || '')) return SB.close();
    if (SB.isStale() || !SB.canEdit()) {
      if (
        await SB.confirm(
          t(
            'Cannot save the note right now. Close and discard these note changes?',
            '当前无法保存备注，仍要关闭并放弃本次备注修改吗？',
          ),
        )
      )
        SB.close();
      return;
    }
    return change(
      (d) => {
        d.note = journal.value;
      },
      { modal: true },
    );
  });
  // Route the dialog close button and Escape through the same draft save.
  function dismissReview(event) {
    if (!$('wk-journal') || (event.type === 'click' && !event.target.closest('#dismiss'))) return;
    event.preventDefault();
    event.stopPropagation();
    $('modalBody').querySelector('[data-action="wk-close"]').click();
  }
  $('modal')?.addEventListener?.('cancel', dismissReview);
  $('modal')?.addEventListener?.('click', dismissReview);
  on('wk-history', (el) => {
    SB.go('progress');
    SB.historyDetail(el.dataset.i);
  });
  on('wk-plan', (el) => SB.planFromSession(el.dataset.i));
  on('wk-finish', () => {
    const d = live();
    if (!summary(d).done) return toast(t('Complete at least one set first.', '请先完成一组。'));
    SB.modal(t('Review workout', '确认训练'), review(d));
  });
  on('wk-commit', () =>
    exclusive(async () => {
      const d = live();
      const session = {
        id: d.sid,
        name: d.name,
        day: d.day,
        started: d.started,
        ended: d.ended || Date.now(),
        note: $('wk-journal').value.trim(),
        planId: d.planId,
        prescribed: d.prescribed,
        items: d.items
          .map((i) => ({ ...i, sets: i.sets.filter((v) => v.done).map(({ auto, ...set }) => set) }))
          .filter((i) => i.sets.length),
      };
      const batch = [
        { type: 'session', id: d.sid, value: session },
        { type: 'draft', id: 'current', value: null },
      ];
      const active = SB.get('pref', 'active'),
        p = SB.get('plan', d.planId);
      const index = p?.mode === 'cycle' && active?.planId === p.id ? SB.cycleIndex(p, active, d.day) : -1;
      if (!d.editing && index >= 0 && p.days[index]?.id === d.dayId && summary(session).work > 0) {
        batch.push({
          type: 'pref',
          id: 'active',
          value: { ...active, index: (index + 1) % p.days.length, completed: d.day },
        });
      }
      await SB.batch(batch);
      SB.go('today');
      SB.modal(t('Workout saved', '训练已保存'), review(session, true));
    }),
  );
  let lastLayout = '';
  function tick() {
    const d = live(),
      dock = $('wk-dock');
    if (!d) return;
    if ($('wk-duration')) $('wk-duration').textContent = duration(elapsed(d));
    const seconds = Math.ceil((d.until - Date.now()) / 1000);
    const padRest = $('wk-pad-rest');
    if (padRest && $('modal').open) {
      const text = seconds > 0 ? duration(seconds) : t('Ready', '休息结束');
      if (padRest.textContent !== text) padRest.textContent = text;
    }
    const undo = d.last && (seconds > 0 || Date.now() - d.last[2] < 9000);
    if ($('resume-clock')) $('resume-clock').textContent = duration(seconds > 0 ? seconds : elapsed(d));
    if (!dock) return;
    const rest = seconds > 0,
      layout = rest ? 'rest' : undo ? 'undo' : d.until ? 'ready' : '';
    if (!dock.firstChild || layout !== lastLayout) {
      lastLayout = layout;
      dock.hidden = !layout;
      if (!layout) return;
      dock.innerHTML = `<div class="wk-bar ${layout}">
        ${rest ? `<div class="wk-clock"><span id="wk-remaining"></span><small>${t('Rest', '休息')}</small></div>` : `<span role="status">${undo ? t('Set logged', '已记录本组') : t('Rest complete', '休息结束')}</span>`}
        ${rest ? [-15, 15].map((n) => btn('adjust', (n > 0 ? '+' : '−') + '15', '', 'wk-ctrl', `data-s="${n}" ${aria(n > 0 ? t('Add 15 seconds', '增加 15 秒') : t('Subtract 15 seconds', '减少 15 秒'))}`)).join('') : ''}
        ${undo ? btn('undo', icon('undo', 18), '', 'wk-ctrl', aria(t('Undo', '撤销'))) : ''}
        ${rest || !undo ? btn('adjust', rest ? t('Skip', '跳过') : icon('check'), '', 'wk-ctrl wk-skip', `data-s="0" ${aria(rest ? t('Skip rest', '跳过休息') : t('Dismiss', '知道了'))}`) : ''}
      </div>`;
    }
    if (rest) {
      const clock = $('wk-remaining');
      clock.classList.toggle('long', seconds >= 3600);
      clock.textContent = duration(seconds);
      dock.style.setProperty('--remain', (100 * seconds) / Math.max(1, d.interval) + '%');
    }
  }
  function afterWorkout() {
    lastLayout = '';
    tick();
  }
  Object.assign(SB, {
    workout,
    newDraft: open,
    changeWorkout: change,
    markSet,
    afterWorkout,
    live,
    tick,
    summary,
    duration,
    start,
    repeat,
    previous,
    editSession,
    planFromSession: (key) => {
      const plan = templateFrom(SB.get('session', key));
      if (!plan.days[0].items.length)
        return toast(t('This workout only has warm-ups.', '这次训练只有热身组。'));
      SB.editPlan(plan);
    },
    newWorkout: () => open({ name: t('Free workout', '自由训练'), items: [] }),
    describe,
    fromItem,
    nextIndex,
  });
})();
