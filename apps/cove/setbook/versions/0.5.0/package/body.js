(() => {
  'use strict';
  const { h, t, icon } = SB;
  const state = { metric: 'kg', limit: 8, period: 7 };
  const pendingPhotos = new Set();
  const checks = () => SB.records('photoCheck');
  const pending = () => pendingPhotos.size || checks().length;
  const uploadGrace = 120000;
  const entries = () =>
    SB.records('body')
      .slice()
      .sort((a, b) => a.day.localeCompare(b.day) || (a.created || 0) - (b.created || 0));
  const label = (day) => SB.date(day, { year: 'numeric', month: 'short', day: 'numeric' });
  const btn = (action, text, key = '', cls = 'btn small', attr = '') =>
    `<button type="button" data-action="bd-${action}" class="${cls}" data-key="${h(key)}" ${attr}>${text}</button>`;
  const on = (key, fn) => SB.on('bd-' + key, (el) => fn(el.dataset.key, el));
  const validNum = (value) => typeof value === 'number' && Number.isFinite(value);
  const customKey = (field) => 'custom' + JSON.stringify([field.name, field.unit]);
  const fields = () =>
    [
      ['kg', t('Weight', '体重'), SB.unit],
      ['fat', t('Body fat', '体脂率'), '%'],
      ['waist', t('Waist', '腰围')],
      ['chest', t('Chest', '胸围')],
      ['hips', t('Hips', '臀围')],
      ['shoulders', t('Shoulders', '肩围')],
      ['arm', t('Upper arm', '上臂围')],
      ['thigh', t('Thigh', '大腿围')],
      ['calf', t('Calf', '小腿围')],
      ['neck', t('Neck', '颈围')],
      ['forearm', t('Forearm', '前臂围')],
      ['height', t('Height', '身高')],
    ].map(([key, name, unit = 'cm']) => ({ key, name, unit }));
  const customFields = (row) => (Array.isArray(row.custom) ? row.custom : []);
  const num = (value) => Number(value.toFixed(2)).toLocaleString(SB.zh ? 'zh-CN' : 'en-US');
  const valueText = (value, unit) => `${num(value)} ${h(unit)}`;
  SB.lastWeight = () =>
    entries()
      .reverse()
      .find((row) => validNum(row.kg) && row.kg > 0)?.kg ?? null;

  function measurements(rows) {
    const groups = new Map(fields().map((field) => [field.key, { ...field, points: [] }]));
    for (const row of rows) {
      for (const [key, group] of groups) {
        if (validNum(row[key]) && !key.startsWith('custom')) {
          group.points.push({ day: row.day, value: key === 'kg' ? SB.kg(row[key]) : row[key] });
        }
      }
      for (const field of customFields(row)) {
        if (!validNum(field.value)) continue;
        const key = customKey(field);
        if (!groups.has(key)) groups.set(key, { key, name: field.name, unit: field.unit, points: [] });
        groups.get(key).points.push({ day: row.day, value: field.value });
      }
    }
    return [...groups.values()].filter((group) => group.points.length);
  }
  SB.bodySeries = measurements;

  // Average within each recorded day first so extra weigh-ins do not bias the period.
  SB.bodyMeans = (points, span = 7, end = SB.today()) => {
    const start = SB.shift(end, 1 - span),
      prior = SB.shift(start, -span);
    const days = new Map();
    for (const { day, value } of points) {
      if (day < prior || day > end || !validNum(value)) continue;
      const data = days.get(day) || { sum: 0, count: 0 };
      days.set(day, { sum: data.sum + value, count: data.count + 1 });
    }
    const slices = [[], []];
    for (const [day, { sum, count }] of days) slices[day >= start ? 1 : 0].push(sum / count);
    return slices.map((values) => ({
      average: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null,
      days: values.length,
    }));
  };

  function trends(groups) {
    const active = groups.find((group) => group.key === state.metric) || groups[0];
    if (!active)
      return `<section class="bd-empty panel">
      <span class="bd-icon">${icon('scale', 36)}</span><h2>${t('Start with one measurement', '从一个数据开始')}</h2>
      <p>${t('Record your weight or a measurement you care about. Your next entry will show the change.', '先记录体重或想关注的围度，下次填写就能看到变化。')}</p>
      ${btn('log', icon('plus', 17) + t('Add measurements', '添加数据'), '', 'btn primary')}</section>`;
    const { points, name, unit } = active;
    const last = points.at(-1);
    const [before, now] = SB.bodyMeans(points, state.period);
    const delta = before.average !== null && now.average !== null ? now.average - before.average : null;
    const average = (mean) => (mean.average === null ? '—' : valueText(mean.average, unit));
    return `<section class="bd-trends panel">
      <div class="bd-labels">${groups.map((group) => btn('metric', h(group.name), group.key, `chip${group === active ? ' active' : ''}`, `aria-pressed="${group === active}"`)).join('')}</div>
      <div class="bd-reading"><b>${num(last.value)}</b><span>${h(unit)}</span></div>
        <p class="pr-caption">${t('Last reading', '最近一次')} · ${label(last.day)}</p>
      ${SB.progressPlot(points, name, unit, 2)}
      <div class="bd-compare">
        <div class="between pr-wrap"><h2>${t('Daily averages', '日均值')}</h2>
          <div class="pr-wrap">${[7, 28, 90].map((n) => btn('period', n + t('D', '天'), n, 'chip' + (n === state.period ? ' active' : ''), `aria-pressed="${n === state.period}"`)).join('')}</div></div>
        <div class="bd-means">
          <div><small>${t('Last', '近')} ${state.period} ${t('days', '天')}</small><b>${average(now)}</b></div>
          <div><small>${t('Prior', '前')} ${state.period} ${t('days', '天')}</small><b>${average(before)}</b></div>
          <div><small>${t('Change', '变化')}</small><b>${delta === null ? '—' : (delta > 0 ? '+' : '') + valueText(delta, unit)}</b></div>
        </div>
        <p class="pr-caption">${t(`${now.days} of ${state.period} days recorded. Missing days are excluded.`, `近 ${state.period} 天有 ${now.days} 天记录，未记录的日期不参与平均。`)}</p>
      </div>
    </section>`;
  }

  function details(row) {
    const values = [];
    for (const { key, name, unit } of fields()) {
      if (validNum(row[key]))
        values.push(`${name} ${valueText(key === 'kg' ? SB.kg(row[key]) : row[key], unit)}`);
    }
    for (const field of customFields(row)) {
      if (validNum(field.value)) values.push(`${h(field.name)} ${valueText(field.value, field.unit)}`);
    }
    return values.join(' · ');
  }

  SB.body = () => {
    const rows = entries(),
      groups = measurements(rows),
      photos = rows.filter((row) => row.photoId);
    return `<div class="bd-page stack">
      <div class="page-head pr-wrap"><h1>${t('Body', '身体数据')}</h1>
        <div class="pr-wrap">${SB.supports('health.receive') ? btn('receive', t('From Shortcut', '从快捷指令导入')) : ''}
          ${btn('log', icon('plus', 18) + t('New entry', '新记录'), '', 'btn primary')}</div>
      </div>
      <div class="bd-grid">
        ${trends(groups)}
        <div class="stack">
          <section class="bd-photos panel">
            <div class="between"><h2>${t('Progress photos', '体态照片')}</h2>${icon('camera', 21)}</div>
            <p class="pr-caption">${t('Stored privately in this copy on your Mac. Photos are excluded from data backups.', '照片保存在 Mac 上的本应用副本内，数据备份不包含照片。')}</p>
            <div class="pr-wrap">${photos.length ? btn('photos', icon('image', 17) + `${t('View', '查看')} (${photos.length})`) : ''}
              ${SB.supports('camera.capture') && SB.supports('media.put') ? btn('prepare', icon('plus', 17) + t('Add photo', '添加照片'), '', 'btn small primary') : ''}</div>
            ${pending() && SB.supports('media.remove') ? `<p class="pr-caption">${t('Check pending photos and remove only those without a saved entry. New uploads have two minutes to finish.', '有照片待核对。上传满两分钟后，只清理没有记录引用的照片。')}</p>${btn('check-photos', t('Check unused photos', '核对并清理照片'))}` : ''}
            ${!SB.supports('camera.capture') || !SB.supports('media.put') ? `<p class="pr-caption">${t('Camera access and editing permission are required to save photos.', '拍照保存需要相机和编辑权限。')}</p>` : ''}
          </section>
          ${
            groups.length
              ? `<section class="panel bd-last"><h2>${t('Latest readings', '最新数据')}</h2>
            ${groups
              .map(({ name, points, unit, key }) =>
                btn(
                  'metric',
                  `<span>${h(name)}<small>${label(points.at(-1).day)}</small></span>
              <strong>${valueText(points.at(-1).value, unit)}</strong>`,
                  key,
                  'pr-line',
                ),
              )
              .join('')}</section>`
              : ''
          }
        </div>
      </div>
      ${
        rows.length
          ? `<section class="panel bd-log"><h2>${t('Measurement log', '测量记录')}</h2>
        ${rows
          .slice(-state.limit)
          .reverse()
          .map((row) =>
            btn(
              'edit',
              `<span><strong>${label(row.day)}</strong>
          <small>${details(row)}</small>${row.note ? `<small>${h(row.note)}</small>` : ''}</span>
          ${row.photoId ? icon('image', 18) : ''}${icon('edit', 16)}`,
              row.id,
              'pr-line',
            ),
          )
          .join('')}
        ${rows.length > state.limit ? btn('more', t('Show more', '显示更多')) : ''}
      </section>`
          : ''
      }
    </div>`;
  };

  function customInput(field = {}) {
    const remove = t('Remove field', '移除此项');
    return `<div class="bd-custom">
      <label>${t('Name', '名称')}<input data-field="name" maxlength="40" value="${h(field.name)}"></label>
      <label>${t('Value', '数值')}<input data-field="value" type="number" step="any" inputmode="decimal" value="${h(field.value)}"></label>
      <label>${t('Unit', '单位')}<input data-field="unit" maxlength="12" value="${h(field.unit)}"></label>
      ${btn('remove-field', icon('close', 16), '', 'icon-btn', `aria-label="${remove}"`)}
    </div>`;
  }
  const editor = () => document.getElementById('bd-editor');
  const photoBox = () => document.getElementById('bd-photo');
  const picture = (data, alt) => `<img class="bd-picture" alt="${h(alt)}" src="${h(data)}">`;
  const validPhoto = (data) =>
    typeof data === 'string' && /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(data);
  const missing = () => t('Photo unavailable on this Mac.', '此 Mac 上找不到这张照片。');
  async function loadPhoto(row, target) {
    target.textContent = t('Loading photo…', '正在读取照片…');
    let data;
    if (SB.supports('media.get')) {
      try {
        data = (await cove.media.get({ id: row.photoId }))?.dataUrl;
      } catch {
        /* The library may be missing or disconnected. */
      }
    }
    if (!target.isConnected || target.dataset.loading !== row.photoId) return;
    if (!validPhoto(data)) target.textContent = missing();
    else target.innerHTML = picture(data, label(row.day));
  }

  function openEditor(day, row, focusPhoto = false) {
    const editing = !!row?.id;
    const canPhoto = SB.supports('camera.capture') && SB.supports('media.put');
    const values = fields()
      .map(({ key, name, unit }) => {
        const value = row?.[key];
        const initial = validNum(value) ? (key === 'kg' ? SB.kg(value) : value) : '';
        return `<label>${name} <span>${unit}</span><input data-measure="${key}" type="number" min="0" step="any" inputmode="decimal" value="${initial}" ${key === 'fat' ? 'max="100"' : ''}></label>`;
      })
      .join('');
    const extra = editing
      ? customFields(row)
      : measurements(entries())
          .filter((g) => g.key.startsWith('custom'))
          .slice(-12)
          .map((g) => ({ name: g.name, unit: g.unit }));
    const photoSection =
      canPhoto || row?.photoId
        ? `<div class="bd-photo-input">
      <div id="bd-photo" data-loading="${h(row?.photoId)}"></div>
      <div class="pr-wrap">
        ${canPhoto ? btn('capture', icon('camera', 17) + t('Take photo', '拍照')) : ''}
        ${btn('clear-photo', t('Remove photo', '移除照片'), '', 'btn small', row?.photoId ? '' : 'hidden')}
      </div>
      <p class="pr-caption">${t('Saving stores this photo on your Mac. It stays out of chat.', '保存后照片将存入 Mac，不会发送到聊天。')}</p></div>`
        : '';
    SB.modal(
      editing ? t('Edit entry', '编辑记录') : t('New entry', '新记录'),
      `<div id="bd-editor" class="stack" data-id="${h(row?.id)}">
      <label>${t('Date', '日期')}<input id="bd-day" type="date" max="${SB.today()}" value="${h(day)}" required></label>
      ${focusPhoto ? photoSection : ''}
      <div class="bd-fields">${values}</div>
      <div><div id="bd-custom-fields">${extra.map(customInput).join('')}</div>
        ${btn('add-field', icon('plus', 16) + t('Custom measurement', '自定义指标'))}</div>
      ${!focusPhoto ? photoSection : ''}
      <label>${t('Notes', '备注')}<textarea id="bd-note" rows="2" maxlength="500">${h(row?.note)}</textarea></label>
      <div class="between pr-wrap bd-save-row">${editing ? btn('delete', icon('trash', 16) + t('Delete', '删除'), row.id, 'btn danger small') : ''}
        ${btn('save', icon('check', 17) + t('Save to Mac', '保存到 Mac'), '', 'btn primary')}</div>
    </div>`,
    );
    if (row?.photoId) loadPhoto(row, photoBox());
  }

  SB.logBody = (day = SB.today()) => openEditor(day);
  on('log', () => SB.logBody());
  on('edit', (id) => {
    const row = SB.get('body', id);
    if (row) openEditor(row.day, row);
  });
  on('prepare', () => openEditor(SB.today(), undefined, true));
  on('metric', (key, button) => {
    state.metric = key;
    const scroll = button.closest('.bd-last');
    SB.render();
    if (scroll) document.querySelector('.bd-trends')?.scrollIntoView({ block: 'nearest' });
  });
  on('period', (key) => {
    state.period = +key;
    SB.render();
  });
  on('more', () => {
    state.limit += 8;
    SB.render();
  });
  on('add-field', () => {
    const list = document.getElementById('bd-custom-fields');
    if (list.children.length >= 32)
      return SB.toast(t('Up to 32 custom measurements per entry.', '每条记录最多包含 32 项自定义指标。'));
    list.insertAdjacentHTML('beforeend', customInput());
    const added = list.lastElementChild;
    added.querySelector('input').focus({ preventScroll: true });
    added.scrollIntoView({ block: 'center' });
  });
  on('remove-field', (_, el) => el.closest('.bd-custom').remove());
  on('capture', async () => {
    if (!SB.canEdit()) return SB.toast(t('Enable editing on your Mac first.', '请先在 Mac 上允许编辑。'));
    const box = photoBox();
    const result = await cove.camera.capture({ count: 1 });
    if (!result || !box.isConnected || !validPhoto(result.photos?.[0]?.dataUrl)) return;
    box.dataset.loading = '';
    box.dataset.new = '1';
    box.innerHTML = picture(result.photos[0].dataUrl, t('Unsaved photo', '未保存的照片'));
    editor().querySelector('[data-action="bd-clear-photo"]').hidden = false;
  });
  on('clear-photo', (_, el) => {
    const box = photoBox();
    box.dataset.loading = '';
    box.dataset.new = '';
    box.dataset.removed = '1';
    box.replaceChildren();
    el.hidden = true;
  });
  on('receive', async () => {
    const result = await cove.health.receive();
    if (!result) return;
    const kg = result.values?.kg;
    if (!validNum(kg) || kg <= 0)
      return SB.toast(t('No weight in the selected data.', '所选数据中没有体重。'));
    openEditor(result.day, { kg });
  });

  function readEditor(form, prior) {
    const day = form.querySelector('#bd-day');
    if (!day.checkValidity() || day.value > SB.today())
      throw Error(t('Choose today or an earlier date.', '请选择今天或更早的日期。'));
    const row = { id: prior?.id || SB.id(), created: prior?.created || Date.now(), day: day.value };
    let found = false;
    for (const field of form.querySelectorAll('[data-measure]')) {
      if (!field.checkValidity()) {
        field.focus();
        throw Error(t('Check the measurement range.', '请检查测量值范围。'));
      }
      if (!field.value) continue;
      const key = field.dataset.measure,
        value = field.valueAsNumber;
      if (!Number.isFinite(value) || value > 9999 || (value === 0 && key !== 'fat')) {
        field.focus();
        throw Error(t('Enter a valid measurement.', '请填写有效的测量值。'));
      }
      row[key] =
        key === 'kg' ? (validNum(prior?.kg) && value === SB.kg(prior.kg) ? prior.kg : SB.toKg(value)) : value;
      found = true;
    }
    const seen = new Set();
    for (const line of form.querySelectorAll('.bd-custom')) {
      const name = line.querySelector('[data-field="name"]').value.trim();
      const unit = line.querySelector('[data-field="unit"]').value.trim();
      const input = line.querySelector('[data-field="value"]');
      if (!input.value && !input.validity.badInput) continue;
      if (!name || !Number.isFinite(input.valueAsNumber) || Math.abs(input.valueAsNumber) > 999999) {
        throw Error(t('Give each measurement a name and a number.', '请为每项自定义指标填写名称和数值。'));
      }
      if (seen.has(name.toLowerCase()))
        throw Error(t('Use each measurement name once per entry.', '每条记录中相同的指标只能填写一次。'));
      seen.add(name.toLowerCase());
      (row.custom ??= []).push({ name, unit, value: input.valueAsNumber });
      found = true;
    }
    const note = form.querySelector('#bd-note').value.trim();
    if (note) row.note = note;
    const photo = photoBox();
    if (prior?.photoId && !photo?.dataset.removed) row.photoId = prior.photoId;
    if (!found && !row.photoId && !photo?.dataset.new)
      throw Error(t('Add a measurement or photo to save.', '请先添加一项测量值或一张照片。'));
    return row;
  }

  async function releasePhoto(id, checkId = '') {
    if (!id) return true;
    // Media is deduplicated. Another client may have referenced the same photo
    // since this editor opened, or our write may have committed without a reply.
    let resolved = false;
    try {
      const [row] = await cove.sql.query(
        "SELECT COUNT(*) AS refs FROM entries WHERE (kind='body' OR (kind='photoCheck' AND id<>?)) AND doc IS NOT NULL AND json_extract(doc,'$.photoId')=?",
        [checkId, id],
      );
      const refs = row?.refs;
      if (Number.isSafeInteger(refs) && refs > 0) resolved = true;
      else if (refs === 0 && SB.canEdit() && SB.supports('media.remove')) {
        await cove.media.remove({ id });
        resolved = true;
      }
      if (resolved && checkId) await SB.remove('photoCheck', checkId);
    } catch {
      // Retry in this view only after reconnecting. Never infer zero references from a failed read.
      resolved = false;
    }
    if (resolved || checkId) pendingPhotos.delete(id);
    else if (SB.supports('media.remove')) pendingPhotos.add(id);
    return resolved;
  }
  const photoWarning = () =>
    SB.supports('media.remove')
      ? t(
          'A photo may remain on your Mac. Reconnect, refresh Body and check unused photos.',
          '照片可能仍保存在 Mac 上。请重新连接并刷新身体数据，再核对并清理照片。',
        )
      : t(
          'A photo may remain on your Mac. Reconnect, check the saved entry on your Mac and review unused photos in Body.',
          '照片可能仍保存在 Mac 上。请重新连接，在 Mac 上核对保存的记录，并到身体数据页检查未使用的照片。',
        );
  on('check-photos', async () => {
    if (!SB.canEdit() || !SB.supports('media.remove')) throw Error(photoWarning());
    let waiting = false;
    for (const check of checks()) {
      if (check.uploaded && Date.now() - check.uploaded < uploadGrace) {
        waiting = true;
        continue;
      }
      // Claim the marker with a revision change before testing for references.
      // A delayed phone transaction can no longer commit against its old revision.
      await SB.save('photoCheck', { ...check, claim: SB.id() });
      await releasePhoto(check.photoId, check.id);
    }
    for (const id of [...pendingPhotos]) await releasePhoto(id);
    SB.render();
    if (waiting)
      SB.toast(t('Check recent uploads again in two minutes.', '请两分钟后再核对最近上传的照片。'));
    else SB.toast(pending() ? photoWarning() : t('Photo check complete.', '照片核对完成。'));
  });
  async function commitEditor(deleting) {
    const form = editor();
    if (!form || form.dataset.saving) return;
    if (!SB.canEdit()) throw Error(t('Enable editing and check your connection.', '请允许编辑并检查连接。'));
    const prior = SB.get('body', form.dataset.id);
    const row = deleting ? null : readEditor(form, prior);
    const photo = photoBox();
    const newData = photo?.dataset.new ? photo.querySelector('img')?.src : null;
    const removesPhoto = prior?.photoId && (!row?.photoId || newData);
    if (removesPhoto && !SB.supports('media.remove')) {
      throw Error(
        t(
          'To remove or replace a saved photo, open this entry on your Mac.',
          '请在 Mac 上移除或替换已保存的照片。',
        ),
      );
    }
    form.dataset.saving = '1';
    try {
      if (deleting || removesPhoto) {
        const prompt = deleting
          ? t('Delete this entry and its unshared photo?', '确认删除本条记录及仅用于本条记录的照片？')
          : t(
              'Remove the previous photo if no other entry uses it?',
              '若原照片无其他记录使用，确认将其移除？',
            );
        if (!(await SB.confirm(prompt)) || !form.isConnected) return;
      }
      if (newData && !deleting) {
        if (SB.isStale?.())
          throw Error(
            t('Close the editor and refresh before saving a photo.', '保存照片前请先关闭编辑器并刷新。'),
          );
        const { id } = await cove.media.put({ dataUrl: newData });
        row.photoId = id;
      }
      const upload =
        newData && !deleting && !SB.supports('media.remove')
          ? { id: SB.id(), photoId: row.photoId, uploaded: Date.now() }
          : null;
      const old =
        prior?.photoId && prior.photoId !== row?.photoId ? { id: SB.id(), photoId: prior.photoId } : null;
      try {
        // Phones cannot delete media. Persist the upload before submitting the edit
        // so a conflict leaves a check visible on the Mac, even after closing the phone.
        if (upload) await SB.save('photoCheck', upload);
        const edits = [{ type: 'body', id: deleting ? prior.id : row.id, value: row }];
        if (upload) edits.push({ type: 'photoCheck', id: upload.id, value: null });
        if (old) edits.push({ type: 'photoCheck', id: old.id, value: old });
        await SB.batch(edits);
      } catch (error) {
        if (upload || (newData && !deleting && !(await releasePhoto(row.photoId)))) {
          SB.render();
          throw Error(error.message + ' ' + photoWarning());
        }
        throw error;
      }
      if (form.isConnected) SB.close();
      const cleaned = !old || (await releasePhoto(old.photoId, old.id));
      SB.render();
      if (!cleaned) SB.toast(photoWarning());
    } finally {
      delete form.dataset.saving;
    }
  }
  on('delete', () => commitEditor(true));
  on('save', () => commitEditor(false));

  function photos(left = 0, right = Infinity) {
    const rows = entries().filter((row) => row.photoId);
    if (!rows.length) return;
    const end = Math.min(right, rows.length - 1);
    const frame = (position, first) => {
      const row = rows[position];
      const shiftButton = (step) =>
        btn(
          'move',
          icon(step === 1 ? 'chevron-right' : 'chevron-left', 15),
          step,
          'icon-btn pr-arrow',
          `aria-label="${step === 1 ? t('Newer photo', '较新照片') : t('Earlier photo', '较早照片')}" data-side="${first ? 'left' : 'right'}" ${rows[position + step] ? '' : 'disabled'}`,
        );
      return `<div class="bd-frame"><div class="between">${shiftButton(-1)}<strong>${position + 1} / ${rows.length}</strong>${shiftButton(1)}</div>
        <div data-frame="${position}" data-loading="${h(row.photoId)}"></div>
        <small>${label(row.day)}</small>
        <div class="pr-wrap">${btn('edit', icon('edit', 15) + t('Edit', '编辑'), row.id)}
          ${SB.supports('media.export') ? btn('export', icon('download', 15), row.id, 'icon-btn pr-arrow', `aria-label="${t('Export photo', '导出照片')}"`) : ''}</div>
        </div>`;
    };
    SB.modal(
      t('Progress photos', '体态照片'),
      `${rows.length > 1 ? `<div class="photo-toggle">${btn('wipe', t('Slide to compare', '滑动对比'))}</div>` : ''}
      <div id="bd-comparison" data-left="${left}" data-right="${end}">
      ${frame(left, true)}${rows.length > 1 ? frame(end, false) : ''}</div>`,
      { wide: true },
    );
    const frames = document.querySelectorAll('#bd-comparison [data-frame]');
    for (const target of frames) loadPhoto(rows[+target.dataset.frame], target);
  }
  on('wipe', () => {
    const { left, right } = document.getElementById('bd-comparison').dataset;
    const rows = entries().filter((row) => row.photoId);
    const a = rows[left],
      b = rows[right];
    if (!a || !b || a.id === b.id) return SB.toast(t('Pick two different photos.', '请选择两张不同的照片。'));
    SB.modal(
      t('Slide to compare', '滑动对比'),
      `<div class="stack" id="bd-comparison" data-wipe>
      <div class="between"><b>${h(label(a.day))}</b><b>${h(label(b.day))}</b></div>
      <div class="wipe-stage"><div data-loading="${h(b.photoId)}"></div><div data-loading="${h(a.photoId)}"></div>
        <input type="range" min="0" max="100" value="50" aria-label="${t('Photo divider', '照片分界线')}"></div>
      ${btn('pairs', t('Side by side', '并排查看'), left, 'btn', `data-right="${right}"`)}</div>`,
      { wide: true },
    );
    const stage = document.querySelector('.wipe-stage');
    stage.querySelector('input').oninput = (e) => stage.style.setProperty('--cut', e.target.value + '%');
    loadPhoto(b, stage.children[0]);
    loadPhoto(a, stage.children[1]);
  });
  on('pairs', (key, button) => photos(+key, +button.dataset.right));
  on('photos', () => photos());
  on('move', (step, button) => {
    const { left, right } = document.getElementById('bd-comparison').dataset;
    photos(
      +left + (button.dataset.side === 'left' ? +step : 0),
      +right + (button.dataset.side === 'right' ? +step : 0),
    );
  });
  on('export', async (id, button) => {
    const row = SB.get('body', id);
    const dataUrl = button.closest('.bd-frame').querySelector('img')?.src;
    if (!validPhoto(dataUrl)) throw Error(missing());
    const name = 'Setbook-' + row.day + (dataUrl.startsWith('data:image/png') ? '.png' : '.jpg');
    await cove.media.export({ name, dataUrl });
  });
  document.addEventListener(
    'close',
    (event) => {
      if (event.target.id === 'modal') {
        document.querySelectorAll('#bd-photo img, #bd-comparison img').forEach((img) => img.remove());
      }
    },
    true,
  );
})();
