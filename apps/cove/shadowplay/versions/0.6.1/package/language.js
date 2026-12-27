import { zh } from './catalog.js'
import { ja } from './ja.js'
import { ko } from './ko.js'
import { operaZh } from './opera-scores.js'
import { extraJa, extraKo } from './opera-locales.js'
import { syncPickers } from './pickers.js'

const labels = { en: 'English', 'zh-CN': '简体中文', ja: '日本語', ko: '한국어' }
let language = 'en'
export const currentLocale = () => language
export const words = (a, b, c, d) => ({ en: a, 'zh-CN': b, ja: c, ko: d })[language]
const dictionaries = { 'zh-CN': [operaZh, zh], ja: [ja, extraJa], ko: [ko, extraKo] }
export const chinese = () => language === 'zh-CN'
export function translate(key, locale) {
  for (const dict of dictionaries[locale] || []) if (Object.hasOwn(dict, key)) return dict[key]
  return key
}
export const tr = (key) => translate(key, language)
export const local = (english, simplified) => (chinese() ? simplified : tr(english))
export function setLocale(next) {
  language = Object.hasOwn(labels, next) ? next : 'en'
  if (typeof document !== 'undefined') document.documentElement.lang = language
}
export function bindLanguage(redraw, save) {
  const old = document.querySelector('[data-action="toggle-language"]')
  const selector = document.createElement('select')
  selector.id = 'language'
  for (const [value, label] of Object.entries(labels)) selector.add(new Option(label, value))
  old.replaceWith(selector)
  syncPickers()
  const toggle = selector.nextElementSibling
  toggle.dataset.action = 'toggle-language'
  toggle.dataset.languageToggle = ''
  const staticCopy = []
  for (const el of document.querySelectorAll('body *,title')) {
    if (el.closest('select,.silk-select')) continue
    for (const n of el.childNodes) {
      if (n.nodeType !== Node.TEXT_NODE) continue
      const key = n.data.trim()
      if (!Object.hasOwn(zh, key) && !Object.hasOwn(operaZh, key)) continue
      staticCopy.push(() => (n.data = tr(key)))
    }
    for (const name of ['title', 'aria-label']) {
      const source = el.getAttribute(name)
      if (source && (Object.hasOwn(zh, source) || Object.hasOwn(operaZh, source)))
        staticCopy.push(() => el.setAttribute(name, tr(source)))
    }
  }
  function apply(next) {
    setLocale(next)
    staticCopy.forEach((fn) => fn())
    selector.value = language
    selector.setAttribute(
      'aria-label',
      words('Language', '语言', '言語', '언어') + ' · ' + labels[language],
    )
    selector.title = 'English · 简体中文 · 日本語 · 한국어'
    syncPickers()
    redraw()
  }
  let touched = false,
    queue = Promise.resolve()
  selector.onchange = () => {
    touched = true
    const next = selector.value
    apply(next)
    if (save) queue = queue.then(() => save(next)).catch(() => {})
  }
  selector.setAttribute('aria-label', 'Language · English')
  selector.title = 'English · 简体中文 · 日本語 · 한국어'
  syncPickers()
  return (next) => {
    if (!touched) apply(next)
  }
}
