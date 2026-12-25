'use strict';

(() => {
  const { t, h, icon } = SB;
  let focus,
    registered = false;
  const bytes = (value) => new TextEncoder().encode(JSON.stringify(value)).length;
  const disabled = () =>
    t(
      'Workout sharing is off. Enable it in Setbook settings to review completed workouts for Chat.',
      '训练分享已关闭。如需在对话中预览已完成的训练，请在 Setbook 设置中开启。',
    );
  const noData = () => t('No completed working sets to share.', '没有可分享的已完成正式组。');
  const tooLong = () => t('This workout is too large for a saved Chat card.', '本次训练超出对话卡片的容量。');
  function record(s) {
    const { work, volume } = SB.summary(s);
    if (!work) return null;
    // Whitelist fields. Neither the live model nor the raw session goes into Chat.
    const items = [];
    for (const row of s.items) {
      const sets = row.sets.filter((x) => x.done && x.kind !== 'warm');
      if (!sets.length) continue;
      const ex = SB.exercise(row.exerciseId);
      const mode = ex?.mode || 'weight';
      const results = sets.map((x) => {
        const v = mode === 'time' || mode === 'distance' ? { seconds: x.seconds } : { reps: x.reps };
        if (mode === 'distance') v.km = x.km;
        if ((mode === 'weight' || mode === 'assisted') && x.kg != null) v.kg = x.kg;
        if (x.kind === 'drop') v.drop = true;
        return v;
      });
      const name = ex?.name || SB.exName(row.exerciseId);
      items.push({ name, zh: ex?.zh || name, mode, sets: results });
    }
    const minutes = Math.max(0, Math.round((s.ended - s.started) / 60000));
    const title = s.name || t('Workout', '训练');
    const content = JSON.stringify({
      format: 'setbook/1',
      day: s.day,
      title,
      minutes,
      workSets: work,
      volumeKg: volume,
      items,
      language: SB.zh ? 'zh' : 'en',
    });
    return {
      label: s.day + ' · ' + [...title].slice(0, 60).join(''),
      detail: work + t(' work sets', ' 正式组') + ' · ' + volume + ' kg\n' + minutes + t(' min', ' 分钟'),
      content,
    };
  }
  async function review() {
    if (SB.config().share !== true) return { text: disabled() };
    const current = focus && Date.now() < focus.until ? focus : null;
    if (current) {
      // Recheck the record if a second surface changed the selected session.
      const live = SB.get('session', current.id);
      if (!live || record(live)?.content !== current.item.content)
        return {
          text: t(
            'The workout changed. Reopen its saved version in Setbook.',
            '训练有更新，请重新打开已保存的训练。',
          ),
        };
      return { items: [current.item] };
    }
    const items = [];
    const recent = SB.records('session')
      .slice()
      .sort((a, b) => b.day.localeCompare(a.day) || b.started - a.started);
    let over = false;
    for (const session of recent) {
      const item = record(session);
      if (!item) continue;
      if (bytes({ items: [item] }) > 15000) {
        over = true;
        continue;
      }
      if (items.length >= 12 || bytes({ items: [...items, item] }) > 60000) break;
      items.push(item);
    }
    return items.length ? { items } : { text: over ? tooLong() : noData() };
  }
  SB.initSharing = () => {
    if (registered || !window.cove?.actions?.register) return;
    cove.actions.register('workouts.review', review);
    registered = true;
  };
  SB.share = (id) => {
    focus = null;
    const heading = t('Review for Chat', '对话预览');
    if (SB.config().share !== true) {
      SB.modal(
        heading,
        `<div class="stack"><p>${disabled()}</p>
        <button type="button" class="btn" data-action="settings">${icon('settings', 17)}${t('Review settings', '查看设置')}</button></div>`,
      );
      return;
    }
    const s = SB.get('session', id);
    const item = s && record(s);
    if (!item) return SB.toast(noData());
    if (bytes({ items: [item] }) > 15000) return SB.toast(tooLong());
    const data = JSON.parse(item.content);
    SB.modal(
      heading,
      `<div class="stack">
      <div><div class="eyebrow">${h(s.day)}</div><h3>${h(data.title)}</h3><p class="muted">${h(item.detail.replace('\n', ' · '))}</p></div>
      <div>${s.items
        .map((x) => {
          const sets = x.sets.filter((y) => y.done && y.kind !== 'warm');
          if (!sets.length) return '';
          return `<div class="home-line"><div><b>${h(SB.exName(x.exerciseId))}</b>
          <small>${h(sets.map((y) => (y.kind === 'drop' ? t('Drop ', '递减 ') : '') + SB.describe(x.exerciseId, y, 'kg')).join(' · '))}</small></div></div>`;
        })
        .join('')}</div>
      <p class="muted">${t(
        'Loads are in kg. Notes, meals, photos, measurements and warm-ups stay out of this snapshot. Select Only on this Mac in Chat before sending to keep the conversation local.',
        '重量单位为 kg。快照不含笔记、饮食、照片、身体数据或热身组。发送前请在对话中选择“仅在此 Mac 上”，确保对话仅在本机处理。',
      )}</p>
      ${
        SB.supports('ui.reviewContext')
          ? `<button id="review-workout" type="button" class="btn primary">${t('Review in Cove', '在 Cove 中核对')}${icon('arrow-right', 17)}</button>`
          : `<p>${t('Allow Chat access for this copy in Cove on Mac, then open @Setbook in Chat.', '请在 Mac 上为此副本授予对话权限，然后在对话中打开 @Setbook。')}</p>`
      }
    </div>`,
    );
    const button = document.getElementById('review-workout');
    if (!button) return;
    button.onclick = async () => {
      if (SB.config().share !== true) return SB.toast(disabled());
      button.disabled = true;
      focus = { id, item, until: Date.now() + 300000 };
      try {
        await cove.ui.reviewContext();
        if (button.isConnected) SB.close();
      } catch {
        focus = null;
        SB.toast(
          t(
            'Review is unavailable. Check the Chat permission in Cove.',
            '暂时无法预览，请检查 Cove 中的对话权限。',
          ),
        );
      } finally {
        button.disabled = false;
      }
    };
  };
})();
