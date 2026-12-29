// All controls explore the answer's frozen data. Only the chosen index and
// trial flour weight travel to the panel, alongside Cove's original handoff.
(() => {
  const work = $('#work');
  const ingredientsPerPage = 5, stepsPerPage = 4;
  const copy = {
    next:'Next bake|后一炉|次の記録|다음 기록',
    prev:'Previous bake|前一炉|前の記録|이전 기록',
    more:'Next page|下一页|次のページ|다음 페이지',
    less:'Previous page|上一页|前のページ|이전 페이지',
    bad:'Use 10–10,000 g of flour.|面粉用量为 10 至 10,000 克。|粉量は10〜10,000 gで入力してください。|가루는 10~10,000 g으로 입력하세요.',
    empty:'This saved formula can’t be read. Reopen the bake in Doughlight.|无法读取这份配方快照。请在晨光面包房重新打开这条记录。|保存時の配合を読み込めません。Doughlightで記録を開き直してください。|저장한 배합을 읽을 수 없어요. Doughlight에서 기록을 다시 여세요.',
    temp:'Trial|试算|試算|미리 계산',
    actual:'Actual|实际|実績|실제',
    recorded:'Saved times · open a step for the method.|保存时的时间表，点开步骤可查看做法。|保存時の工程表。工程を開くと作り方を読めます。|저장한 일정이에요. 단계를 열어 만드는 법을 확인하세요.',
    note:'Baker’s notes|烘焙笔记|パン作りのメモ|베이킹 메모',
    open:'Open Doughlight|打开晨光面包房|Doughlightを開く|Doughlight 열기',
    room:'Room|室温|室温|실온',
    sent:'Check the preview in the panel.|请在侧栏检查预览。|パネルでプレビューを確認してください。|패널에서 미리 보기를 확인하세요.'
  };
  const label = key => copy[key].split('|')[['en','zh','ja','ko'].indexOf(lang)];
  let entries = [], selected = 0, identity, pending = false;
  let canTransfer = false, canOpen = false;
  const current = () => entries[selected];
  const blocked = () => pending || (canTransfer && current().invalid);
  const measured = min => min < 60 ? duration(min) :
    [duration(Math.floor(min/60)*60), round(min%60) ? duration(round(min%60)) : ''].filter(Boolean).join(' ');
  const setLang = value => {
    lang = value;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  };
  const validFlour = g => Number.isFinite(g) && g >= 10 && g <= 10000;
  const plain = value => typeof value === 'string' ? esc(value) : '';
  const arrow = (action, disabled) => {
    const right = action === 'more' || action === 'next';
    return `<button class="stub-arrow" type="button" data-card="${action}" aria-label="${label(action)}" ${disabled ? 'disabled' : ''}>
      <svg aria-hidden="true" viewBox="0 0 18 18"><path d="${right ? 'M6 4l5 5-5 5' : 'M12 4L7 9l5 5'}"/></svg></button>`;
  };
  function pager(index, count, record = false) {
    if (count < 2) return '';
    const before = record ? 'prev' : 'less', after = record ? 'next' : 'more';
    return '<span class="stub-pager">' + arrow(before, !index) + '<b>' + (index+1) + ' / ' + count + '</b>' +
      arrow(after, index + 1 === count) + '</span>';
  }
  function focusAgain(selector, alternative) {
    const target = $(selector) || $(alternative);
    (target?.disabled ? $(alternative) : target)?.focus({preventScroll:true});
  }
  function showError() {
    work.innerHTML = '<p class="stub-empty" role="alert">' + label('empty') + '</p>';
  }

  function render() {
    const entry = current();
    setLang(entry.data.lang);
    const { recipe:r, state, localTimes } = entry.data;
    const status = ['planned','active','paused','done'].includes(state) ? ' · ' + t(state) : '';
    work.innerHTML = `<article class="stub">
      <div class="stub-banner">
        <div class="stub-print"><img src="art/${r.art}.webp" alt=""></div>
        <div class="stub-heading">
          <div class="stub-line"><span>${t('snapshot')}${status}</span>${pager(selected,entries.length,true)}</div>
          <h1>${esc(r.name)}</h1>
          <div class="stub-baseline">${t('flour')} ${entry.base} g <span>◆</span> ${t('water')} ${round(liquid(r))}%</div>
        </div>
      </div>
      <div class="stub-tabs" role="group" aria-label="${t('snapshot')}">
        <button type="button" id="tab-formula" data-card="formula">${t('formula')}</button>
        <button type="button" id="tab-timing" data-card="timing">${t('timing')}</button>
      </div>
      <div class="stub-inset">${entry.data.compact?`<p class="hint">${t('compact')}</p>`:''}
        <div id="stub-scale">
          <label for="trial">${t('trial')}</label>
          <div class="stub-controls">
            <span class="stub-measure"><input id="trial" type="text" inputmode="decimal" maxlength="12" autocomplete="off"
              spellcheck="false" aria-describedby="stub-range" value="${esc(entry.text)}"><b>g</b></span>
            <output id="stub-ratio" for="trial"></output>
            <button type="button" id="reset" data-card="reset">${t('reset')}</button>
          </div>
          <div id="stub-range" role="alert" hidden>${label('bad')}</div>
        </div>
        <div id="stub-result"></div>
        <div class="stub-tear">
          <div><span>${t('out')}</span><strong>${plain(localTimes.at(-1))}</strong></div>
          ${!entry.data.compact && (canTransfer || canOpen) ? `<button id="continue" class="btn primary" type="button" data-card="continue">${canTransfer ? t('continue') : label('open')} ↗</button>` : ''}
        </div>
        <div role="status" id="stub-feedback"></div>
      </div>
    </article>`;
    refresh();
  }

  function showFormula(entry) {
    const {data:{recipe:r}, base, formulaPage} = entry;
    const result = $('#stub-result');
    const g = /^\d+(?:[.,]\d+)?$/.test(entry.text.trim()) ? Number(entry.text.trim().replace(',', '.')) : NaN;
    const valid = validFlour(g);
    $('#trial').setAttribute('aria-invalid',String(!valid));
    $('#stub-range').hidden = valid;
    $('#reset').disabled = entry.text === String(base);
    entry.flour = valid ? g : base;
    entry.invalid = !valid;
    const ratio = $('#stub-ratio');
    ratio.textContent = valid && g !== base ? label('temp') + ' ×' + round(g/base,3) : '×1';
    const batch = valid && g !== base ? scaled(r,g) : r;
    const first = formulaPage * ingredientsPerPage;
    result.innerHTML = table(batch) + pager(formulaPage,Math.ceil(batch.ingredients.length / ingredientsPerPage));
    // Keep the total for the whole batch on each page.
    $$('.ingredients > div:not(.sum)',result).forEach((row,i) => {
      if (i < first || i >= first + ingredientsPerPage) row.remove();
    });
  }
  function showSchedule(entry) {
    const { data:{ recipe:r, localTimes, actualMinutes, readings }, timingPage } = entry;
    const first = timingPage * stepsPerPage;
    const steps = r.steps.slice(first,first+stepsPerPage).map((step,offset) => {
      const index = first+offset;
      const actual = Array.isArray(actualMinutes) && Number.isFinite(actualMinutes[index]) && actualMinutes[index] >= 0;
      const elapsed = actual ? label('actual') + ' ' + measured(round(actualMinutes[index])) : duration(step.min);
      const how = step.how ? '<p>'+esc(step.how)+'</p>' : '';
      return `<details>
        <summary><span>${plain(localTimes[index])}</span><b>${esc(step.name)}</b><em>${elapsed}</em></summary>
        ${actual ? `<small>${t('plan')} · ${duration(step.min)}</small>` : ''}${how}
      </details>`;
    }).join('');
    const readouts = Array.isArray(readings) ? readings.map(reading => {
      if (!reading || typeof reading !== 'object') return '';
      const {step, roomC, rise} = reading;
      const values = [Number.isInteger(step) && r.steps[step-1] ? step + '. ' + esc(r.steps[step-1].name) : '',
        Number.isFinite(roomC) ? label('room')+' '+round(roomC)+'°C' : '',
        Number.isFinite(rise) ? '×'+round(rise) : ''].filter(Boolean);
      return values.length ? '<li>'+values.join(' · ')+'</li>' : '';
    }).join('') : '';
    const notes = [r.yield,r.desc,r.tip].filter(item => typeof item === 'string' && item).map(s => '<p>'+esc(s)+'</p>').join('');
    $('#stub-result').innerHTML = `<div class="stub-timeline">
      <p class="hint">${entry.data.compact?'':label('recorded')}</p>
      ${entry.invalid ? '<p class="hint">'+label('bad')+'</p>' : entry.flour !== entry.base ?
        '<p class="hint">'+label('temp')+' · '+t('flour')+' '+entry.flour+' g</p>' : ''}${steps}
      ${pager(timingPage,Math.ceil(r.steps.length / stepsPerPage))}
      ${readouts ? `<details><summary><b>${t('history')}</b></summary><ul>${readouts}</ul></details>` : ''}
      ${notes ? `<details><summary><b>${label('note')}</b></summary>${notes}</details>` : ''}
    </div>`;
  }
  function refresh() {
    const entry = current(), formula = entry.tab === 'formula';
    $('#stub-feedback').textContent = '';
    $('#stub-scale').hidden = !formula;
    $('#tab-formula').setAttribute('aria-pressed', String(formula));
    $('#tab-timing').setAttribute('aria-pressed', String(!formula));
    if (formula) showFormula(entry);
    else showSchedule(entry);
    if ($('#continue')) $('#continue').disabled = blocked();
  }
  async function handoff(entry) {
    if (pending || $('#continue')?.disabled) return;
    pending = true;
    $('#continue').disabled = true;
    try {
      const result = canTransfer
        ? await cove.ui.openPanelWithDraft(JSON.stringify({version:1, index:entry.index, flour:entry.flour}))
        : await cove.ui.openPanel();
      if (entry === current()) $('#stub-feedback').textContent = result?.ok && canTransfer
        ? label('sent') : result?.ok ? '' : t('trialError');
    } catch {
      if (entry === current()) $('#stub-feedback').textContent = t('trialError');
    } finally {
      pending = false;
      if ($('#continue')) $('#continue').disabled = blocked();
    }
  }
  work.addEventListener('input', event => {
    if (event.target.id !== 'trial' || event.isComposing) return;
    current().text = event.target.value;
    refresh();
  });
  work.addEventListener('keydown', event => {
    if (event.key === 'Escape' && event.target.id === 'trial') {
      event.preventDefault();
      if (!$('#reset').disabled) $('#reset').click();
    } else if (event.target.closest('.stub-tabs') && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const tab = $(current().tab === 'formula' ? '#tab-timing' : '#tab-formula');
      tab.click();
      tab.focus();
    }
  });
  work.addEventListener('click', event => {
    const action = event.target.closest('[data-card]')?.dataset.card;
    const entry = current();
    if (!entry || !action || event.target.closest('[data-card]').disabled) return;
    if (action === 'prev' || action === 'next') {
      selected += action === 'prev' ? -1 : 1;
      render();
      focusAgain('[data-card="'+action+'"]','.stub-banner button:enabled');
      window.scrollTo(0,0);
    } else if (action === 'more' || action === 'less') {
      entry[entry.tab+'Page'] += action === 'more' ? 1 : -1;
      refresh();
      focusAgain('[data-card="'+action+'"]','#stub-result button:enabled');
    } else if (action === 'timing' || action === 'formula') {
      if (entry.tab === action) return;
      entry.tab = action;
      refresh();
    } else if (action === 'reset') {
      entry.text = $('#trial').value = String(entry.base);
      refresh();
      $('#trial').select();
    } else if (action === 'continue') {
      handoff(entry);
    }
  });

  function receive(context) {
    const items = context.surface === 'inline' && context.snapshot?.items;
    const key = JSON.stringify(items || null);
    if (key === identity) return;
    identity = key;
    entries = [];
    selected = 0;
    canTransfer = supported('ui.openPanelWithDraft');
    canOpen = supported('ui.openPanel');
    if (Array.isArray(items)) {
      items.forEach((item,index) => {
        const data = parseCard(item);
        if (!data || data.localTimes.some(s => typeof s !== 'string') || !Number.isFinite(amount(data.recipe))) return;
        const base = round(amount(data.recipe,'flour'));
        if (!validFlour(base) || !Number.isFinite(liquid(data.recipe))) return;
        entries.push({data,index,base,flour:base,text:String(base),tab:'formula',formulaPage:0,timingPage:0});
      });
    }
    if (entries.length) render();
    else showError();
  }
  async function init() {
    await cove.ready;
    receive(cove.ui.getContext());
    cove.ui.onContextChange(receive);
    if (supported('ui.setInlineHeight')) {
      let last;
      new ResizeObserver(([box]) => {
        const height = Math.min(600,Math.max(120, Math.ceil(box.contentRect.height)));
        if (height === last) return;
        last = height;
        cove.ui.setInlineHeight(height).catch(() => {});
      }).observe(work);
    }
  }
  init().catch(showError);
})();
