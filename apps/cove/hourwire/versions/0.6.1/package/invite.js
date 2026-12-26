(() => {
  'use strict';

  // Never attach private drafts to objects that are persisted or shared.
  const drafts = new WeakMap();

  function pad(number) {
    return String(number).padStart(2, '0');
  }

  function invitation({ ms, cities, anchor, duration, h12 }, lang) {
    const zh = lang === 'zh';
    const tr = (en, cn) => zh ? cn : en;
    const when = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', {
      timeZone: 'UTC', year: 'numeric', month: 'short', weekday: 'short', day: 'numeric'
    });
    const date = value => when.format(Date.parse(value + 'T00:00Z'));
    const rows = cities.map(city => ({
      name: city[lang],
      start: HourTime.parts(ms, city.zone),
      end: HourTime.parts(ms + duration * 60000, city.zone),
      zone: city.zone
    }));
    const day = rows[anchor].start.date;
    const sameDay = rows.every(({ start, end }) => start.date === day && end.date === day);
    const warnings = [];
    function difference(minutes) {
      if (minutes < 60) return minutes + tr(' min', ' 分钟');
      const hours = Math.floor(minutes / 60);
      const rest = minutes % 60;
      return hours + tr(' h', ' 小时') + (rest ? ' ' + rest + tr(' min', ' 分钟') : '');
    }
    if (ms < Math.floor(Date.now() / 60000) * 60000) warnings.push(tr('This start time has passed.', '开始时间已过。'));
    const { conflicts } = HourTime.check(ms, duration, cities);
    for (const { index, early, late } of conflicts) {
      const city = rows[index].name;
      if (early) warnings.push(tr(city + ' starts ' + difference(early) + ' early.', city + ' 会提前 ' + difference(early) + ' 开始。'));
      if (late) warnings.push(tr(city + ' ends ' + difference(late) + ' late.', city + ' 会晚 ' + difference(late) + ' 结束。'));
    }
    if (!sameDay) warnings.push(tr('Local dates differ. Check each city.', '各地日期不同，请逐一核对。'));

    function clock({ minute, offset }, showOffset) {
      const hour = Math.floor(minute / 60);
      let text = (h12 ? (hour % 12 || 12) : pad(hour)) + ':' + pad(minute % 60);
      if (h12) text = zh ? (hour < 12 ? '上午' : '下午') + text : text + (hour < 12 ? ' AM' : ' PM');
      if (showOffset) {
        const n = Math.abs(offset);
        text += ' UTC' + (offset < 0 ? '−' : '+') + pad(Math.floor(n / 60)) + ':' + pad(n % 60);
      }
      return text;
    }

    for (const row of rows) {
      const { start, end, zone, name } = row;
      const changed = start.offset !== end.offset;
      const repeated = [start, end].some(t => HourTime.resolve(t.date, t.minute, zone).length > 1);
      if (changed) warnings.push(tr(name + ' changes its clock during this call.', name + ' 在通话期间会调整时钟。'));
      else if (repeated) warnings.push(tr(name + ' has a repeated hour. UTC offsets are included.', name + ' 有重复时段，已标注 UTC 时差。'));
      row.day = sameDay ? '' : date(start.date);
      row.time = clock(start, changed || repeated) + ' – ' +
        (start.date === end.date ? '' : date(end.date) + ' ') + clock(end, changed || repeated);
    }
    const prompt = zh ? '可以一起聊 ' + duration + ' 分钟吗？' :
      'Could we talk for ' + duration + (duration === 1 ? ' minute?' : ' minutes?');
    return { rows, warnings, prompt, day: sameDay ? date(day) : '' };
  }

  function open(options) {
    const { group, anchor, cities, duration, lang, h12, onReview } = options;
    const plan = { ms: Math.floor(options.ms / 60000) * 60000, cities, anchor, duration, h12 };
    const tr = (en, cn) => lang === 'zh' ? cn : en;
    const inPanel = HourHost.context().surface === 'panel';
    const canDraft = HourHost.supports('chat.addToDraft');
    const canReview = onReview && HourHost.supports('ui.reviewContext');
    const dialog = document.createElement('dialog');
    dialog.className = 'hw-invite';
    dialog.setAttribute('aria-labelledby', 'hw-invite-title');
    dialog.innerHTML = `
      <div class="hw-invite-titlebar">
        <h2 id="hw-invite-title"></h2>
        <button class="hw-invite-close" type="button" aria-label="Close">×</button>
      </div>
      <div class="hw-invite-body">
        <div class="hw-invite-toolbar">
          <label for="hw-invite-message"></label>
          <div class="hw-invite-language" role="group">
            <button type="button" data-lang="en" lang="en">EN</button>
            <button type="button" data-lang="zh" lang="zh-CN">中文</button>
          </div>
        </div>
        <div class="hw-invite-ticket">
          <textarea id="hw-invite-message" rows="2" maxlength="3000"></textarea>
          <div class="hw-invite-times">
            <div class="hw-invite-date"></div>
            <ul></ul>
          </div>
        </div>
        <p class="hw-invite-warning" role="note"></p>
        <div class="hw-invite-preview" hidden>
          <span></span>
          <button type="button" class="hw-invite-refresh"></button>
        </div>
        <textarea class="hw-invite-manual" rows="5" readonly hidden></textarea>
        <div class="hw-invite-actions">
          <button type="button" class="hw-invite-copy"></button>
          <button type="button" class="hw-invite-draft"></button>
        </div>
        <button type="button" class="hw-invite-review"></button>
        <p class="hw-invite-status" role="status"></p>
      </div>`;
    const find = selector => dialog.querySelector(selector);
    const close = find('.hw-invite-close');
    const message = find('#hw-invite-message');
    const date = find('.hw-invite-date');
    const list = find('ul');
    const warning = find('.hw-invite-warning');
    const preview = find('.hw-invite-preview');
    const refresh = find('.hw-invite-refresh');
    const manual = find('.hw-invite-manual');
    const status = find('.hw-invite-status');
    const draft = find('.hw-invite-draft');
    const review = find('.hw-invite-review');
    const copy = find('.hw-invite-copy');
    const choices = [...dialog.querySelectorAll('[data-lang]')];
    const recipients = JSON.stringify(cities.map(city => city.id).sort());
    const prior = drafts.get(group);
    const notes = prior?.recipients === recipients ? prior.notes : {};
    if (group) drafts.set(group, { recipients, notes });
    const timing = plan.ms + '/' + duration;
    let language = lang;
    let details;
    let lastAdded;
    let busy = false;

    find('h2').textContent = tr('Draft invite', '起草邀请');
    find('label').textContent = tr('Your message', '邀请正文');
    find('.hw-invite-language').setAttribute('aria-label', tr('Invitation language', '邀请语言'));
    close.setAttribute('aria-label', tr('Close', '关闭'));
    find('.hw-invite-preview span').textContent = tr(
      'Times changed. Check your message against the preview.', '时间有变，请核对正文和新时间。');
    refresh.textContent = tr('Refresh times', '更新时间');
    manual.setAttribute('aria-label', tr('Full invitation', '完整邀请'));
    copy.textContent = canDraft ? tr('Copy', '复制') : tr('Copy invitation', '复制邀请');
    draft.hidden = !canDraft;
    draft.textContent = inPanel ? tr('Add to chat draft', '添加到对话草稿') : tr('Add to new chat draft', '添加到新对话草稿');
    review.hidden = !canReview;
    review.textContent = tr('Review card · Times only ↗', '预览卡片 · 仅含时间 ↗');
    (canDraft ? draft : copy).classList.add('hw-invite-primary');

    function heading() {
      const length = duration + (language === 'zh' ? ' 分钟' : ' min');
      return [details.day, message.value === details.prompt ? '' : length].filter(Boolean).join(' · ');
    }

    function text() {
      const lines = details.rows.map(row => [row.name, row.day, row.time].filter(Boolean).join('  '));
      return [message.value.trim(), [heading(), ...lines].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
    }

    function buttons() {
      const stale = !!notes[language] && notes[language].timing !== timing;
      preview.hidden = !stale;
      message.readOnly = busy;
      for (const item of [...choices, refresh, review]) item.disabled = busy;
      copy.disabled = busy || stale;
      draft.disabled = busy || stale || lastAdded === text();
    }

    function changed() {
      date.textContent = heading();
      manual.hidden = true;
      status.textContent = '';
      buttons();
    }

    function render() {
      details = invitation(plan, language);
      for (const choice of choices) choice.setAttribute('aria-pressed', String(choice.dataset.lang === language));
      message.lang = language === 'zh' ? 'zh-CN' : 'en';
      message.value = notes[language]?.value ?? details.prompt;
      date.lang = list.lang = message.lang;
      list.replaceChildren(...details.rows.map(row => {
        const li = document.createElement('li');
        const city = document.createElement('strong');
        const when = document.createElement('span');
        city.textContent = row.name;
        when.textContent = row.time;
        if (row.day) {
          const day = document.createElement('small');
          day.textContent = row.day;
          city.append(day);
        }
        li.append(city, when);
        return li;
      }));
      warning.textContent = details.warnings.join(' ');
      warning.lang = message.lang;
      changed();
    }

    choices.forEach(choice => {
      choice.onclick = () => {
        if (language === choice.dataset.lang) return;
        language = choice.dataset.lang;
        render();
      };
    });
    message.oninput = () => {
      if (message.value === details.prompt) delete notes[language];
      else notes[language] = { value: message.value, timing: notes[language]?.timing ?? timing };
      changed();
    };
    refresh.onclick = () => {
      notes[language].timing = timing;
      changed();
      status.textContent = tr('Times updated. Your message is unchanged.', '时间已更新，正文保持不变。');
      (canDraft ? draft : copy).focus();
    };
    copy.onclick = async () => {
      busy = true;
      buttons();
      try {
        await navigator.clipboard.writeText(text());
        manual.hidden = true;
        status.textContent = tr('Invitation copied.', '邀请已复制。');
      } catch {
        manual.value = text();
        manual.hidden = false;
        manual.focus();
        manual.select();
        status.textContent = tr('Use Copy on the selected invitation, or press ⌘C / Ctrl+C.', '请选择“复制”，或按 ⌘C / Ctrl+C。');
      } finally {
        busy = false;
        buttons();
      }
    };
    draft.onclick = async () => {
      busy = true;
      buttons();
      try {
        const body = text();
        await HourHost.draft(body);
        lastAdded = body;
        status.textContent = tr('Added to the draft. Nothing was sent.', '已添加到草稿，尚未发送。');
      } catch {
        status.textContent = tr('Could not add to the draft. Check Chat access or copy the invitation.', '无法添加到草稿，请检查对话权限或复制邀请。');
      } finally {
        busy = false;
        buttons();
      }
    };
    review.onclick = async () => {
      busy = true;
      buttons();
      status.textContent = '';
      try { await onReview(); }
      catch { status.textContent = tr('Could not open card review. Check Chat access.', '无法预览卡片，请检查对话权限。'); }
      finally {
        busy = false;
        buttons();
      }
    };

    close.onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    };
    render();
    document.body.append(dialog);
    dialog.showModal();
    return new Promise(resolve => {
      dialog.addEventListener('close', () => {
        dialog.remove();
        resolve();
      }, { once: true });
    });
  }

  // History changes object identity, but must not overwrite the latest prose.
  function rememberDraft(source, target) {
    if (drafts.has(source)) drafts.set(target, drafts.get(source));
  }
  globalThis.HourInvite = { open, rememberDraft };
})();
