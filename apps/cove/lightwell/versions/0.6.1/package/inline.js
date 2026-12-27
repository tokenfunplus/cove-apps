import {t,setLanguage,labelPage,labelLocale} from './locale.js';
import {bindPickers,syncPickers} from './pickers.js';
import {fullDay, moodOf, snapshotRows} from './calendar.js';

import {dailyPrompt, questions} from './journal.js';

const get = selector => document.querySelector(selector);
async function start() {
  await cove.ready;
  // Copy values once. Later context or live journal changes must not update a saved card.
  const snapshot=cove.ui.getContext().snapshot;
  const rows=snapshotRows(snapshot);
  // The card keeps its original language on reopen, independent of the live journal.
  const first=snapshot?.items?.[0];
  setLanguage(labelLocale(first?.detail)||labelLocale(typeof first?.content==='string'?first.content.split(' · ')[1]:''));
  const localize=labelPage(code=>{
    setLanguage(code);
    localize();
    syncPickers();
    if(rows.length) {
      draw();
      if(!handoff)open.textContent=t('Open Lightwell');
      get('#status').textContent='';
    } else get('#status').textContent=t('No saved panes in this selection.');
  });
  localize();
  bindPickers();
  if (!rows.length) {
    get('#status').textContent = t('No saved panes in this selection.');
    return;
  }
  get('#status').textContent = '';
  get('#card').hidden = false;
  let index = 0;
  const prompts = new Map();
  function draw() {
    const {day, mood} = rows[index];
    const stone = moodOf(mood);
    get('img').src = 'art/' + stone.stone + '.png';
    get('h2').textContent = t(mood);
    get('#date').textContent = fullDay(day);
    get('#cue').textContent = dailyPrompt(day,mood,prompts.get(day)).text;
    get('nav span').textContent = (index+1) + ' / ' + rows.length;
  }
  get('#newCue').onclick = () => {
    const {day,mood}=rows[index];
    const {position}=dailyPrompt(day,mood,prompts.get(day));
    prompts.set(day,(position+1)%questions[mood].length);
    draw();
  };
  get('nav').hidden = rows.length < 2;
  get('nav button:first-child').onclick = () => { index = (index + rows.length - 1) % rows.length; draw(); };
  get('nav button:last-child').onclick = () => { index = (index + 1) % rows.length; draw(); };
  draw();
  const handoff = cove.supports?.('ui.openPanelWithDraft');
  const open = get('#open');
  open.hidden = !handoff && !cove.supports?.('ui.openPanel');
  if (!handoff) open.textContent = t('Open Lightwell');
  open.onclick = async () => {
    try {
      const result = handoff ? await cove.ui.openPanelWithDraft(rows[index].day) : await cove.ui.openPanel();
      if (!result?.ok) throw new Error();
    } catch { get('#status').textContent = t('Could not open the panel. The saved selection is unchanged.'); }
  };
  if (cove.supports?.('ui.setInlineHeight')) {
    let last;
    new ResizeObserver(() => {
      const height = Math.ceil(get('main').getBoundingClientRect().height);
      if (last === height) return;
      last = height;
      cove.ui.setInlineHeight(height).catch(() => {});
    }).observe(get('main'));
  }
}
start().catch(() => { get('#status').textContent = t('Reopen the card to read the saved selection.'); });
