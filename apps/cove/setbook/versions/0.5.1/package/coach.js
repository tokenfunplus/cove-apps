(() => {
  'use strict';
  const { t, h, icon, $ } = SB;
  const on = (key, fn) => SB.on('coach-' + key, fn);
  const button = (task, title, cls = 'btn', more = '') =>
    `<button type="button" class="${cls}" data-action="coach-${task}" ${more}>${title}</button>`;
  const canAI = () => SB.supports('ai.generateLocal') && SB.supports('ai.cancel');
  const recorder = () => SB.supports('speech.record') && SB.supports('speech.stopRecording');
  const canSpeak = () => recorder() || SB.supports('speech.transcribe');
  const logLink = () =>
    button(
      'log',
      icon(canSpeak() ? 'mic' : 'edit', 17) +
        t(canSpeak() ? 'Voice log' : 'Quick log', canSpeak() ? '语音记组' : '快速记组'),
      'btn small',
    );
  const askLink = () => button('ask', icon('sparkles', 17) + t('Coach', '本地教练'), 'btn small coach-ask');
  SB.coachBar = () =>
    `<div class="coach-bar">${logLink()}${askLink()}${button('tune', icon('timer', 16) + t('Adapt', '调整训练'), 'btn small')}</div>`;
  SB.workTools = (
    id,
  ) => `<div class="work-tools">${logLink()}${askLink()}${SB.motion.has(id) ? `<button class="btn small" data-action="wk-details">${icon('play', 15)}${t('Demo', '演示')}</button>` : ''}
${button('swap', icon('copy', 16) + t('Swap', '替换'), 'btn small')}</div>`;
  const zhDigits = '零一二三四五六七八九';
  function chinese(word) {
    const [all, frac] = word.replaceAll('两', '二').split('点');
    let n = 0,
      d = 0;
    for (const ch of all) {
      const u = { 十: 10, 百: 100, 千: 1000 }[ch];
      if (u) {
        n += (d || 1) * u;
        d = 0;
      } else d = d * 10 + zhDigits.indexOf(ch);
    }
    return String(n + d) + (frac ? '.' + [...frac].map((c) => zhDigits.indexOf(c)).join('') : '');
  }
  const words =
    'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(
      ' ',
    );
  function normalize(s) {
    return s
      .normalize('NFKC')
      .trim()
      .toLowerCase()
      .replace(
        /[零一二两三四五六七八九十百千]+(?:点[零一二三四五六七八九]+)?(?=\s*(?:公斤|千克|磅|次|秒|个|组|分钟|天|周|个月))/g,
        chinese,
      )
      .replace(/\b(thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/g, (w) =>
        String(('thirty forty fifty sixty seventy eighty ninety'.split(' ').indexOf(w) + 3) * 10),
      )
      .replace(/\b[a-z]+\b/g, (w) => (words.includes(w) ? String(words.indexOf(w)) : w));
  }
  function identify(line) {
    const matches = [];
    for (const ex of SB.exercises()) {
      for (const alias of [ex.name, ex.zh, ...(ex.aliases || [])]) {
        if (!alias) continue;
        const name = normalize(alias),
          i = line.indexOf(name);
        if (
          i < 0 ||
          (/[a-z]/.test(name) &&
            (/[a-z]/.test(line[i - 1] || '') || /[a-z]/.test(line[i + name.length] || '')))
        )
          continue;
        matches.push({ id: ex.id, name, i });
      }
    }
    return matches.sort((a, b) => b.name.length - a.name.length)[0];
  }
  const invalid = () =>
    Error(
      t(
        'Check each line. Include an exercise, explicit weight unit when needed, and reps or seconds.',
        '请逐行核对动作、重量单位和次数或秒数。',
      ),
    );
  function parseLog(input, current) {
    const lines = normalize(input)
      .split(/[;\n。；]+/)
      .filter((s) => s.trim());
    if (!lines.length || lines.length > 12) throw invalid();
    return lines.map((line) => {
      const m = identify(line),
        id = m?.id || current,
        mode = SB.exercise(id)?.mode;
      if (!mode || mode === 'distance' || /[-−+]\s*\d|\d\s*[,，]\d/.test(line)) throw invalid();
      if (m) line = line.slice(0, m.i) + ' ' + line.slice(m.i + m.name.length);
      const read = (regex, convert = (x) => +x) => {
        const found = line.match(regex);
        if (!found) return null;
        line = line.replace(regex, ' ');
        return convert(found[1], found[2]);
      };
      const rest = read(
        /(?:rest(?:\s+for)?|休息)\s*(\d+)\s*(minutes?|mins?|分钟|秒钟?|seconds?|secs?|s)/,
        (n, u) => +n * (/^(m|分)/.test(u) ? 60 : 1),
      );
      const weight = read(
        /(\d+(?:\.\d+)?)\s*(公斤|千克|kg|kilograms?|kilos?|lbs?|pounds?|磅)/,
        (n, u) => +(Number(n) / (/^(lb|pound|磅)/.test(u) ? 2.20462262185 : 1)).toFixed(5),
      );
      const sets = read(/(\d+)\s*(?:组|sets?\b|[x×]\s*(?=\d))/) ?? 1;
      if (sets > 20) throw invalid();
      const secs = read(/(\d+)\s*(?:秒钟?|seconds?|secs?|s\b)/);
      const reps = read(/(?:[×x]\s*)?(\d+)\s*(?:次|个|reps?|下|$)/);
      const extra = line
        .replace(/\b(?:i|did|of|for|at|and|with|log|each|by)\b|做了|一共|每组|做|共|[，、,!\s]/g, '')
        .replace(/\.$/, '');
      if (
        extra ||
        sets < 1 ||
        rest > 3600 ||
        weight > 99999 ||
        secs > 99999 ||
        reps > 99999 ||
        ['weight', 'assisted'].includes(mode) !== (weight !== null) ||
        (mode === 'time' ? !secs || reps != null : !reps || secs != null)
      )
        throw invalid();
      return { exerciseId: id, sets, kg: weight, reps: reps || 0, seconds: secs || 0, rest };
    });
  }
  SB.parseQuickLog = parseLog;
  // Preview a new value object. No database writes or timer starts before confirmation.
  function logged(base, rows) {
    const d = base
      ? structuredClone(base)
      : {
          name: t('Quick workout', '快速训练'),
          items: [],
          index: 0,
          day: SB.today(),
          started: Date.now(),
          until: 0,
        };
    const changes = [];
    for (const r of rows) {
      for (let n = 0; n < r.sets; n++) {
        const pending = (v) => !v.done && v.kind === 'work';
        let index = d.items.findIndex(
          (it, i) => i === d.index && it.exerciseId === r.exerciseId && it.sets.some(pending),
        );
        if (index < 0)
          index = d.items.findIndex((it) => it.exerciseId === r.exerciseId && it.sets.some(pending));
        if (index < 0)
          index = d.items.findLastIndex((it) => it.exerciseId === r.exerciseId && it.sets.length < 50);
        if (index < 0) {
          index = d.items.length;
          d.items.push(SB.fromItem({ ...r, sets: 1 }, d, index));
        }
        const item = d.items[index];
        let at = item.sets.findIndex(pending);
        if (at < 0) {
          at = item.sets.length;
          item.sets.push({ kind: 'work', done: false, rpe: null, km: 0 });
        }
        const set = item.sets[at];
        Object.assign(set, { kg: r.kg, reps: r.reps, seconds: r.seconds, done: true, auto: [] });
        changes.push({ index, at, rest: r.rest });
      }
    }
    const last = changes.at(-1);
    d.index = last.index;
    const row = d.items[d.index];
    row.sets[last.at].done = false;
    const original = row.rest;
    row.rest = last.rest ?? original;
    SB.markSet(d, row, last.at);
    row.rest = original;
    if (!d.editing && last.rest && !d.until && !d.items.some((i) => i.sets.some((v) => !v.done))) {
      d.interval = last.rest;
      d.until = Date.now() + last.rest * 1000;
    }
    return d;
  }
  SB.quickDraft = logged;
  const descr = (r) =>
    `${h(SB.exName(r.exerciseId))} · ${r.sets} × ${r.kg != null ? SB.kg(r.kg) + ' ' + SB.unit + ' × ' : ''}${r.seconds ? r.seconds + 's' : r.reps}${r.rest == null ? '' : ' · ' + t('Rest ', '休息 ') + r.rest + 's'}`;
  let review, recording, model;
  const live = (job) => job && job.field.isConnected && $('modal').open;
  function preview(base, draft, lines, mode = 'log') {
    const root = $('coach-output');
    review = { base, draft, root };
    root.innerHTML = `<div class="coach-result">
    <b>${mode === 'log' ? t('Mark as completed', '将标记为已完成') : t('Review changes', '确认调整')}</b>
    ${lines.map((x) => `<div>${x}</div>`).join('')}
    <small>${base ? t('This workout only. The saved plan stays unchanged.', '仅修改本次训练，已保存的计划保持不变。') : t('Opens a new workout draft. Finish it to save to history.', '将建立训练草稿，结束训练后才会保存到历史。')}</small>
    ${button('apply', t('Confirm workout', '确认并进入训练'), 'btn primary')}</div>`;
  }
  on('apply', async () => {
    if (!review || !review.root.isConnected || SB.live() !== review.base || !SB.canEdit() || SB.isStale())
      throw Error(t('Reopen the preview after refreshing.', '请刷新后重新预览。'));
    const { draft, base } = review;
    const now = Date.now();
    if (!base) draft.started = now;
    if (draft.last && draft.last[2] !== base?.last?.[2]) {
      if (draft.until) draft.until = now + draft.interval * 1000;
      draft.last[2] = now;
    }
    if (base) {
      const saved = await SB.changeWorkout((d) => Object.assign(d, draft), { modal: true, scroll: true });
      if (saved) SB.go('workout');
    } else await SB.newDraft(draft);
  });
  function invalidate() {
    review = null;
    if ($('coach-output')) $('coach-output').replaceChildren();
  }
  function message(s) {
    const el = $('coach-message');
    if (el) el.textContent = s;
  }
  function openPanel(tab, prompt = '', seed = '') {
    review = null;
    const logging = tab === 'log';
    const example = logging
      ? t('Bench press 60 kg 8 reps rest 90s', '卧推六十公斤八次，休息九十秒')
      : t('How has my bench press changed over 90 days?', '过去三个月我的卧推进步了多少？');
    SB.modal(
      t('Local coach', '本地教练'),
      `<div class="stack coach-panel">
    <div class="sb-choices">${[
      ['log', t('Log sets', '记组')],
      ['ask', t('History', '查历史')],
      ['tune', t('Adapt workout', '调整训练')],
    ]
      .map(([k, label]) =>
        button(k, label, 'chip ' + (tab === k ? 'active' : ''), `aria-pressed="${tab === k}"`),
      )
      .join('')}</div>
    ${
      prompt ||
      `<label>${logging ? t('One exercise per line. Use kg or lb.', '每行一个动作，重量请标明单位。') : t('Ask about a movement or your recent training.', '询问一个动作或近期训练。')}
      <textarea id="coach-text" maxlength="1400" rows="3" placeholder="${example}">${h(seed)}</textarea></label>
      <div class="coach-actions">${canSpeak() ? button('mic', icon('mic', 18) + t('Record', '录音'), 'btn', 'id="coach-mic"') : ''}
      ${button('example', t('Example', '示例'), 'btn small', `data-value="${h(example)}"`)}
      ${button(logging ? 'parse' : 'stats', logging ? t('Preview', '核对记录') : t('Check history', '查看数据'), 'btn primary', 'id="coach-submit"')}</div>
      ${!canSpeak() ? `<small>${t('Type here or enable local transcription in Cove for voice input.', '可直接输入，也可在 Cove 开启本机转写以使用语音。')}</small>` : ''}`
    }
    <div id="coach-message" role="status"></div>
    <div id="coach-output"></div></div>`,
    );
    const panel = document.querySelector('.coach-panel');
    stopJob();
    panel.oninput = () => {
      invalidate();
      message('');
    };
  }
  on('example', (el) => {
    invalidate();
    $('coach-text').value = el.dataset.value;
    message('');
  });
  on('log', () => openPanel('log'));
  on('ask', () => openPanel('ask'));
  on('parse', () => {
    invalidate();
    message('');
    const base = SB.live(),
      current = base?.items[base.index]?.exerciseId;
    try {
      const rows = parseLog($('coach-text').value, current);
      preview(base, logged(base, rows), rows.map(descr));
    } catch (error) {
      message(error.message);
    }
  });
  function stopJob() {
    const r = recording,
      m = model;
    if (r && !live(r)) {
      recording = null;
      if (r.manual) void cove.speech.stopRecording().catch(() => {});
    }
    if (m && !live(m)) {
      model = null;
      void cove.ai.cancel().catch(() => {});
    }
  }
  document.addEventListener('close', stopJob, true);
  SB.recordState = (ctx) => {
    if (recording?.manual && live(recording) && ctx.speechRecording)
      message(
        t('Recording', '正在录音') + ' ' + '▮'.repeat(Math.min(5, Math.max(0, +ctx.speechInputLevel || 0))),
      );
  };
  on('mic', (el) => {
    if (recording) {
      if (recording.manual && live(recording)) {
        message(t('Transcribing…', '正在转写…'));
        return cove.speech.stopRecording();
      }
      return;
    }
    const field = $('coach-text'),
      manual = recorder();
    const job = (recording = { field, manual });
    invalidate();
    const panel = el.closest('.coach-panel');
    const lock = (flag) =>
      panel.querySelectorAll('button,textarea').forEach((b) => (b.disabled = flag && (b !== el || !manual)));
    lock(true);
    message(t('Waiting for local transcription…', '等待本机转写…'));
    el.textContent = t('Stop', '停止');
    // Start synchronously in the click handler. Keep the stop control available.
    void (async () => {
      try {
        const result = await (manual
          ? cove.speech.record({ language: SB.zh ? 'zh' : 'en' })
          : cove.speech.transcribe());
        if (recording !== job || !live(job)) return;
        if (!result?.text?.trim())
          return message(
            t(
              'No text received. Check microphone access and the local transcription model.',
              '未收到文字，请检查麦克风权限及本地转写模型。',
            ),
          );
        const transcript = [field.value, result.text.trim()].filter(Boolean).join('\n');
        if (transcript.length > 1400) return message(t('Use a shorter recording.', '请录制更短的内容。'));
        field.value = transcript;
        message(t('Review the transcript before continuing.', '请核对转写内容。'));
      } catch {
        if (live(job))
          message(
            t(
              'Voice input unavailable. Check permissions or type instead.',
              '录音不可用，请检查权限或改为输入。',
            ),
          );
      } finally {
        if (recording === job) {
          recording = null;
          lock(false);
          el.innerHTML = icon('mic', 18) + t('Record', '录音');
        }
      }
    })();
  });

  function history(question) {
    const q = normalize(question),
      ex = identify(q)?.id;
    const period = q.match(/(\d+)\s*(days?|weeks?|months?|天|周|个月)/);
    const span = period
      ? +period[1] * (/^(w|周)/.test(period[2]) ? 7 : /^(m|个)/.test(period[2]) ? 30 : 1)
      : 28;
    if (span < 1 || span > 365) throw Error(t('Choose 1 to 365 days.', '请选择 1 至 365 天。'));
    const end = SB.today(),
      start = SB.shift(end, 1 - span);
    const rows = SB.records('session')
      .filter((s) => s.day >= start && s.day <= end)
      .sort((a, b) => a.day.localeCompare(b.day) || a.started - b.started);
    const stats = SB.progressStats(rows);
    const points = ex ? stats.exercises.get(ex) || [] : rows;
    const title = (ex ? SB.exName(ex) : t('All exercises', '全部动作')) + ' · ' + start + ' – ' + end;
    if (!points.length) return { title, lines: [] };
    const total = stats.totals;
    const lines = [points.length + t(' workouts', ' 次训练')];
    if (ex) {
      for (const pt of points.length === 1 ? points : [points[0], points.at(-1)]) {
        const metrics = [pt.row.day, pt.sets + t(' sets', ' 组')];
        if (pt.kg != null) metrics.push(t('Top ', '最高 ') + SB.kg(pt.kg) + ' ' + SB.unit);
        if (pt.assistance != null)
          metrics.push(t('Min assist ', '最低辅助 ') + SB.kg(pt.assistance) + ' ' + SB.unit);
        if (pt.reps) metrics.push(t('Best reps ', '最高次数 ') + pt.reps);
        if (pt.volume) metrics.push(t('Volume ', '容量 ') + SB.kg(pt.volume) + ' ' + SB.unit);
        if (pt.seconds) metrics.push(pt.seconds + 's');
        if (pt.km) metrics.push(pt.km + ' km');
        lines.push(metrics.join(' · '));
      }
      if (points.length > 1) {
        const gains = SB.newBests(points.slice(0, -1), points.at(-1));
        if (gains.length) lines.push(t('Latest period bests · ', '本期新纪录 · ') + gains.join(' / '));
      }
    } else {
      lines.push(
        total.sets +
          t(' working sets', ' 个正式组') +
          ' · ' +
          total.minutes +
          ' min · ' +
          SB.kg(total.volume) +
          ' ' +
          SB.unit,
      );
      for (const [k, v] of Object.entries(stats.muscles))
        lines.push(SB.muscleName(k) + ' · ' + v + t(' sets', ' 组'));
    }
    return { title, lines };
  }
  SB.coachHistory = history;
  async function local(prompt, accept) {
    if (model || !canAI()) return;
    const field = $('coach-text'),
      job = (model = { field }),
      panel = field.closest('.coach-panel');
    const buttons = [...panel.querySelectorAll('button:not([disabled]),textarea:not([disabled])')];
    buttons.forEach((b) => (b.disabled = true));
    $('coach-message').innerHTML =
      t('On this Mac… ', '本机生成中… ') + button('cancel', t('Cancel', '取消'), 'btn small');
    try {
      const result = await cove.ai.generateLocal(prompt);
      if (model !== job || !live(job)) return;
      if (job.cancelled) return message(t('Cancelled', '已取消'));
      if (typeof result !== 'string' || !result.trim()) throw Error();
      message('');
      accept(result.trim());
    } catch {
      if (live(job) && model === job && !job.cancelled)
        message(
          t(
            'No usable reply. Check the installed local model or use the controls below.',
            '暂无可用结果。请检查本机模型，或使用下方控件。',
          ),
        );
    } finally {
      if (model === job) model = null;
      buttons.forEach((b) => (b.disabled = false));
    }
  }
  on('cancel', async () => {
    if (!model) return;
    const job = model;
    job.cancelled = true;
    try {
      await cove.ai.cancel();
    } finally {
      if (model === job) message(t('Cancelled', '已取消'));
    }
  });
  on('stats', () => {
    invalidate();
    message('');
    const data = history($('coach-text').value);
    $('coach-output').innerHTML = `<div class="coach-result"><b>${h(data.title)}</b>
    ${data.lines.map((x) => `<div>${h(x)}</div>`).join('') || t('No workouts in this range.', '所选时间内没有训练记录。')}
    ${
      canAI() && data.lines.length
        ? `<small>${t('Only your question and the figures above go to the local model.', '只把问题和上面的统计发给本机模型。')}</small>
      ${button('explain', t('Ask local AI', '请本地 AI 解读'), 'btn primary')}<div id="coach-answer" aria-live="polite"></div>`
        : ''
    }</div>`;
  });
  on('explain', () => {
    const q = $('coach-text').value,
      data = history(q);
    return local(
      [
        t('Reply in English.', '用中文回答。'),
        'Answer the question in three sentences from the supplied training figures only. Give the dates, distinguish different metrics, never infer a trend from one observation. If unavailable, say so. No medical, load, calorie or diet advice.',
        JSON.stringify({ question: q, ...data }),
      ].join('\n'),
      (answer) => {
        $('coach-answer').textContent = answer.slice(0, 1800);
      },
    );
  });
  on('swap', () => {
    const base = SB.live();
    if (!base) return;
    const current = base.items[base.index];
    if (current.sets.some((s) => s.done))
      return SB.toast(
        t('Keep logged sets. Add another exercise instead.', '已记录的组会保留，请添加新动作。'),
      );
    const options = SB.alternatives(current.exerciseId);
    SB.modal(
      t('Replace exercise', '替换动作'),
      `<div class="stack"><strong>${h(SB.exName(current.exerciseId))}</strong>
    <p>${t('Same primary muscle and tracking type. Review equipment and load before logging.', '按主要肌群和记录类型匹配。记录前请核对器械和重量。')}</p>
    ${options
      .slice(0, 6)
      .map((e) =>
        button(
          'choose',
          h(SB.exName(e.id)) + ' · ' + h(SB.equipmentName(e.equipment)),
          'btn',
          `data-key="${h(e.id)}"`,
        ),
      )
      .join('')}
    <button class="btn" data-action="wk-swap">${t('All exercises', '全部动作')}</button>
    <div id="coach-output"></div></div>`,
    );
  });
  on('choose', (el) => {
    const base = SB.live(),
      d = structuredClone(base),
      row = d.items[d.index];
    const next = SB.replacement(d, row, el.dataset.key);
    d.items[d.index] = next;
    d.last = null;
    const changes = [
      h(SB.exName(row.exerciseId)) + ' → ' + h(SB.exName(next.exerciseId)),
      next.sets.length + t(' sets', ' 组') + ' · ' + next.rest + 's',
      next.sets.map((v) => h(SB.describe(next.exerciseId, v))).join(' / '),
    ];
    preview(base, d, changes, 'swap');
    $('coach-output').scrollIntoView({ block: 'nearest' });
  });
  function tuned(base, minutes, gear) {
    const d = structuredClone(base);
    const budget = minutes * 60;
    if (d.editing) throw Error(t('Adapt a new workout instead of a saved one.', '请对新的训练进行调整。'));
    let elapsed = 0,
      previousRest = 0;
    const changes = [],
      kept = [];
    for (let i = 0; i < d.items.length; i++) {
      let item = d.items[i];
      const ex = SB.exercise(item.exerciseId);
      if (item.group || item.sets.some((s) => s.done || s.kind !== 'work'))
        throw Error(
          t(
            'Adapt before logging. Grouped, warm-up and drop sets need manual editing.',
            '请在开始记录前调整，超级组、热身组和递减组需手动编辑。',
          ),
        );
      if (gear && ex.equipment !== gear && ex.equipment !== 'body') {
        // Bodyweight substitutions use their own tracking type and never inherit a load.
        const options =
          gear === 'body' && ex.mode === 'weight'
            ? SB.exercises().filter(
                (e) => e.muscle === ex.muscle && e.mode === 'body' && e.equipment === 'body',
              )
            : SB.alternatives(item.exerciseId, gear);
        const choice = options.find((e) => !kept.some((x) => x.exerciseId === e.id));
        if (!choice) {
          changes.push(t('Omit ', '略过 ') + h(SB.exName(ex.id)));
          continue;
        }
        item = SB.replacement(d, item, choice.id, i);
        d.items[i] = item;
        changes.push(h(SB.exName(ex.id)) + ' → ' + h(SB.exName(choice.id)));
      }
      const sets = item.sets.length;
      for (let j = 0; j < sets; j++) {
        const seconds = item.sets[j].seconds || 30;
        if (elapsed + previousRest + seconds > budget) {
          item.sets.length = j;
          break;
        }
        elapsed += previousRest + seconds;
        previousRest = item.rest;
      }
      if (item.sets.length) kept.push(item);
      changes.push(
        h(SB.exName(item.exerciseId)) + ' · ' + sets + ' → ' + item.sets.length + t(' sets', ' 组'),
      );
    }
    if (!kept.length)
      throw Error(t('No match. Change time or equipment.', '没有合适的动作，请更改时长或器械。'));
    d.items = kept;
    d.index = 0;
    d.last = null;
    d.until = 0;
    changes.unshift(t('Estimated ', '预计 ') + Math.ceil(elapsed / 60) + ' min');
    return { draft: d, changes };
  }
  SB.tuned = tuned;
  on('tune', () => {
    openPanel(
      'tune',
      `<p>${t('Adjust a single workout before logging. Allow 30 seconds per untimed set plus rests.', '在记组前调整单次训练。非计时组按每组 30 秒加休息时间估算。')}</p>
    <label>${t('Minutes available', '可用分钟')}<input type="number" id="coach-min" min="1" max="180" value="20"></label>
    <label>${t('Equipment', '器械')}<select id="coach-gear"><option value="">${t('As planned', '按原计划')}</option>
    ${['body', 'dumbbell', 'barbell', 'kettlebell', 'band'].map((k) => `<option value="${k}">${h(SB.equipmentName(k))}${k === 'body' ? '' : t(' + bodyweight', ' + 自重')}</option>`).join('')}</select></label>
    ${
      canAI()
        ? `<label>${t('Optional request for local AI', '可选的本机 AI 需求')}<textarea rows="2" id="coach-text" maxlength="320" placeholder="${t('20 minutes with dumbbells', '今天只有哑铃和二十分钟')}"></textarea></label>
      ${button('interpret', t('Fill controls with local AI', '让本地 AI 填写选项'), 'btn')}`
        : ''
    }
    ${button('adjust', t('Preview workout', '预览训练'), 'btn primary')}`,
    );
  });
  on('interpret', () => {
    const question = $('coach-text').value.trim();
    if (!question) return message(t('Enter your request first.', '请先输入需求。'));
    invalidate();
    return local(
      'Extract only stated time in minutes (integer 1 to 180) and equipment from the request. Respond as JSON only. Allowed gear: "body", "dumbbell", "barbell", "band", "kettlebell". Omit absent keys. Example {"minutes":20,"gear":"dumbbell"}\n' +
        JSON.stringify(question),
      (text) => {
        const fields = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
        if (
          !fields ||
          typeof fields !== 'object' ||
          !Object.keys(fields).length ||
          Object.keys(fields).some((k) => !['minutes', 'gear'].includes(k))
        )
          throw Error();
        if (
          'minutes' in fields &&
          (!Number.isInteger(fields.minutes) || fields.minutes < 1 || fields.minutes > 180)
        )
          throw Error();
        if ('gear' in fields && !['body', 'dumbbell', 'barbell', 'band', 'kettlebell'].includes(fields.gear))
          throw Error();
        if (fields.minutes) $('coach-min').value = fields.minutes;
        if (fields.gear) $('coach-gear').value = fields.gear;
        message(t('Review time and equipment, then preview.', '请核对时间和器械，再预览。'));
      },
    );
  });
  on('adjust', () => {
    invalidate();
    message('');
    const minutes = +$('coach-min').value,
      gear = $('coach-gear').value;
    if (minutes < 1 || minutes > 180 || !Number.isInteger(minutes))
      return message(t('Use 1 to 180 minutes.', '请输入 1 至 180 分钟。'));
    const base = SB.live(),
      { day: today, saved } = SB.homePlan();
    const original = base || {
      name: today.name,
      items: [],
      day: SB.today(),
      started: Date.now(),
      ...(saved
        ? {
            planId: saved.id,
            dayId: today.id,
            prescribed: today.items.map(({ exerciseId, sets }) => ({ exerciseId, sets })),
          }
        : {}),
    };
    if (!base)
      for (const it of today.items) original.items.push(SB.fromItem(it, original, original.items.length));
    if (!original.items.length) return message(t('Start a routine first.', '请先选择有训练动作的计划。'));
    const { draft, changes } = tuned(original, minutes, gear);
    preview(base, draft, changes, 'adjust');
  });
})();
