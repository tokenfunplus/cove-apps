import { bindLanguage } from './locale-menu.js';
import { tr, language, languageSwitch } from './language.js';
const $ = id => document.getElementById(id);
async function open() {
  await cove.ready;
  const {snapshot} = cove.ui.getContext();
  const items = Array.isArray(snapshot?.items) ? snapshot.items.filter(i=>typeof i?.label === 'string' && i.label.trim()) : [];
  const initial=items[0]?.detail || snapshot?.text || '';
  language(/^(?:已完成|挑战|还没有)/.test(initial)?'zh-CN':
    /^(?:達成|お題|達成した)/.test(initial)?'ja':/^(?:완료|도전|아직)/.test(initial)?'ko':'en');
  let index = 0;
  function labels() {
    document.title=tr('Wind Up! Saved tickets');
    languageSwitch($('language'));
    $('prev').textContent=tr('Previous');
    $('next').textContent=tr('Next');
    $('panel').textContent=tr('Try in panel');
    $('flip').textContent=$('bodyText').hidden ? tr('Read') : tr('Fold');
    $('number').textContent=items.length ? tr('Ticket ')+(index+1)+tr(' of ')+items.length : 'Wind Up!';
    if (!items.length && !snapshot?.text) $('name').textContent=tr('No saved ticket');
  }
  bindLanguage(next=>{ language(next); labels(); $('status').textContent=''; });
  const supported = name => cove.supports?.(name);
  function display() {
    const item = items[index];
    $('name').textContent = item?.label || snapshot?.text || tr('No saved ticket');
    $('number').textContent = items.length ? tr('Ticket ') + (index+1) + tr(' of ') + items.length : 'Wind Up!';
    $('info').textContent = item?.detail || '';
    const prefix = [item?.label,item?.detail].join('\n');
    const text = item?.content || '';
    $('bodyText').textContent = text===prefix ? '' : text.startsWith(prefix+'\n') ? text.slice(prefix.length+1) : text;
    $('bodyText').hidden = true;
    $('flip').hidden = !$('bodyText').textContent;
    $('flip').textContent = tr('Read');
    $('prev').hidden = $('next').hidden = items.length < 2;
    $('panel').hidden = !item || !supported('ui.openPanelWithDraft');
    $('status').textContent = '';
  }
  $('flip').onclick = () => {
    $('bodyText').hidden = !$('bodyText').hidden;
    $('flip').textContent = $('bodyText').hidden ? tr('Read') : tr('Fold');
  };
  $('next').onclick = () => { index = (index+1)%items.length; display(); };
  $('prev').onclick = () => { index = (index+items.length-1)%items.length; display(); };
  $('panel').onclick = async () => {
    try {
      if (!(await cove.ui.openPanelWithDraft(String(index))).ok) throw Error();
    } catch { $('status').textContent = tr('Unable to open the panel. Try again.'); }
  };
  display();
  labels();
  if (supported('ui.setInlineHeight')) {
    let previous;
    const wrapper = document.querySelector('main');
    new ResizeObserver(()=>{
      const height = Math.ceil(wrapper.getBoundingClientRect().height);
      if (height === previous) return;
      previous = height;
      cove.ui.setInlineHeight(height).catch(()=>{});
    }).observe(wrapper);
  }
}
open().catch(()=>{ $('status').textContent = tr('Reopen this card in Cove.'); });
