import { uiStrings } from './ui-strings.js';
import { editorStrings } from './editor-strings.js';
import { appStrings } from './app-strings.js';
import { careStrings } from './care-strings.js';
import { craneStrings } from './crane-strings.js';
import { personalities } from './registry.js';

const messages = { ...uiStrings, ...editorStrings, ...appStrings, ...careStrings, ...craneStrings };
const languages = ['en', 'zh', 'ja', 'ko'];
const listeners = new Set();
export let language = 'en';

function translate(source, locale) {
  return messages[source]?.[languages.indexOf(locale) - 1] ?? source;
}

export function t(source, values) {
  const text = translate(source, language);
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token);
}

export function personality(index, locale = language) {
  return translate(personalities[index], locale);
}

export function onLanguage(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function setLanguage(next) {
  language = languages.includes(next) ? next : 'en';
  for (const update of listeners) update(language);
}

// Capture only authored labels, before any toy names or other user input are inserted.
// Changing a text node in place leaves its sibling icons, inputs and canvases intact.
export function bindLanguage(initial, save) {
  const picker = document.getElementById('language');
  const label = document.getElementById('languageLabel');
  const bindings = [];
  for (const el of document.querySelectorAll('title, body *')) {
    if (el.matches('option, [data-lang], svg, svg *, script, style, #name')) continue;
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const key = node.data.trim().replace(/\s+/g, ' ');
      if (Object.hasOwn(messages, key)) bindings.push(() => (node.data = t(key)));
    }
    for (const attr of ['title', 'aria-label', 'placeholder', 'alt']) {
      const key = el.getAttribute(attr);
      if (key && Object.hasOwn(messages, key)) bindings.push(() => el.setAttribute(attr, t(key)));
    }
  }
  onLanguage((locale) => {
    document.documentElement.lang = locale === 'zh' ? 'zh-Hans' : locale;
    picker.value = locale;
    label.textContent = { en: 'EN', zh: '中文', ja: '日本語', ko: '한국어' }[locale];
    for (const update of bindings) update();
  });
  setLanguage(initial);
  picker.disabled = false;
  picker.onchange = () => {
    setLanguage(picker.value);
    save();
  };
}
