import {translate} from './translate.js';
import {readLanguage, writeLanguage} from './save.js';
import {mountPicker,syncPicker} from './picker.js';

let current = 'en';
const originals = new WeakMap();
const attributes = new WeakMap();
export const language = () => current;

// Keep the original message for an immediate switch, including currently open
// battle reports and NPC dialogue. Numeric counters and map pixels need no copy.
function localizeText(text) {
  const old = originals.get(text);
  const source = old && old.shown === text.data ? old.source : text.data;
  if (!/\p{Script=Han}/u.test(source)) return;
  const shown = translate(source, current);
  originals.set(text, {source, shown});
  if (text.data !== shown) text.data = shown;
}

export function localizeTree(root) {
  for (const el of [root, ...root.querySelectorAll('[title], [aria-label]')]) {
    if (!el.getAttribute || el.closest('[data-language-control]')) continue;
    for (const attr of ['aria-label', 'title']) {
      const value = el.getAttribute(attr);
      if (!value) continue;
      const entries = attributes.get(el) || {};
      const source = entries[attr]?.shown === value ? entries[attr].source : value;
      const shown = translate(source, current);
      entries[attr] = {source, shown};
      attributes.set(el, entries);
      if (shown !== value) el.setAttribute(attr, shown);
    }
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    if (!text.parentElement?.closest('script, style, [data-language-control], [data-verbatim]')) localizeText(text);
  }
}

export function setText(element, message) {
  element.textContent = message;
  if (element.firstChild) localizeText(element.firstChild);
}

export async function initLanguage(select, onChange, initial = 'en') {
  const inline = globalThis.cove?.ui?.getContext?.()?.surface === 'inline';
  let generation = 0;
  mountPicker(select,'语言');
  function apply(value) {
    current = value === 'zh' ? 'zh' : 'en';
    document.documentElement.lang = current === 'zh' ? 'zh-CN' : 'en';
    select.value = current;
    onChange(current);
    for(const picker of document.querySelectorAll('select[data-picker]'))syncPicker(picker);
    document.documentElement.removeAttribute('data-localizing');
  }
  async function sync() {
    const started = generation;
    const saved = await readLanguage();
    if (started === generation && saved !== current) apply(saved);
  }
  apply(inline ? initial : await readLanguage());
  if (!inline) {
    window.addEventListener('focus', () => sync().catch(console.error));
    window.addEventListener('storage', () => sync().catch(console.error));
  }
  select.disabled = false;
  syncPicker(select);
  select.addEventListener('change', async () => {
    const next = select.value;
    generation++;
    select.disabled = true;
    syncPicker(select);
    try {
      if (!inline) await writeLanguage(next);
      apply(next);
    } catch (error) {
      select.value = current;
      const notice = document.getElementById('status') || document.getElementById('error');
      if (notice) notice.textContent = current === 'zh' ? '未能保存语言设置，请重试。' : 'Could not save your language. Please try again.';
      console.error(error);
    } finally {
      generation++;
      select.disabled = false;
      syncPicker(select);
      if(document.activeElement===document.body)select.nextElementSibling.focus({preventScroll:true});
    }
  });
}
