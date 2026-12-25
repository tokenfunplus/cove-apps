import { messages, traditionalNames } from './messages.js';
import { glosses } from './glosses.js';

export const languageNames = {
  en: 'English',
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
  ja: '日本語',
  fr: 'Français',
};
export let language = 'en';
export function setLanguage(value) {
  language = Object.hasOwn(languageNames, value) ? value : 'en';
}
export function t(key, values = {}) {
  return (messages[language][key] ?? messages.en[key] ?? key).replace(
    /\{(\w+)\}/g,
    (_, k) => values[k] ?? '',
  );
}
export const count = (n) => t(n === 1 ? 'one' : 'count', { n });
export const displayName = (name) =>
  language === 'zh-Hant' ? traditionalNames[name] || name : name;
export const gloss = (name) => (language === 'en' ? glosses[name] || '' : '');
export function caption(name) {
  return [displayName(name), gloss(name)].filter(Boolean).join(' · ');
}
export const searchWords = (name, group, object) =>
  [
    traditionalNames[name],
    glosses[name],
    ...Object.values(messages).flatMap((m) => [m[group], m[object]]),
  ].filter(Boolean);
const reasonKeys = [
  'exact',
  'material',
  'lightest',
  'lift',
  'bold',
  'softAccent',
  'darkRole',
  'greyRole',
  'middle',
  'paleUse',
  'deepUse',
  'midUse',
];
export function translatedReason(reason) {
  if (!reason) return '';
  for (const key of reasonKeys)
    if (
      Object.values(messages).some((m) => m[key] === reason) ||
      reason.endsWith(messages['zh-Hans'][key])
    )
      return t(key);
  if (reason.startsWith('与「') && reason.endsWith('」的器物或色名相符。')) return t('material');
  return reason;
}
export function applyLanguage() {
  document.documentElement.lang = language;
  document
    .querySelectorAll('[data-msg]')
    .forEach((node) => (node.textContent = t(node.dataset.msg)));
  for (const [data, attr] of [
    ['hint', 'placeholder'],
    ['label', 'aria-label'],
  ])
    document
      .querySelectorAll('[data-' + data + ']')
      .forEach((n) => n.setAttribute(attr, t(n.dataset[data])));
  const picker = document.getElementById('language');
  if (!picker.options.length) {
    for (const [id, label] of Object.entries(languageNames)) picker.add(new Option(label, id));
  }
  picker.value = language;
}
