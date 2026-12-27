import { tr, code, weekdays, weekLabels } from './locale.js'
export { weekdays }
export const shades = [
  ['Indigo', '#233f6a', 'daisies doves stars check snow lake'],
  ['Madder', '#a02417', 'berry spruce ruby flake nordic rose'],
  ['Ochre', '#c58014', 'honey braid amber corn'],
  ['Pine', '#244334', 'pines star twins'],
  ['Linen', '#d8b992', 'buds peony robin grove tulips mates bloom'],
  ['Plum', '#773f69', 'doves stars lake snow'],
  ['Lagoon', '#156667', 'star pines twins'],
  ['Heather', '#885079', 'rose flake ruby spruce'],
].map(([name, ink, patterns]) => ({ name, ink, patterns: patterns.split(' ') }))

export const defaults = ['Work', 'Walk', 'Read', 'Rest', 'Make'].map((name, shade) => ({
  id: 's' + shade,
  name,
  shade,
}))
const pad = (n) => String(n).padStart(2, '0')
export const localDate = (d = new Date()) =>
  [String(d.getFullYear()).padStart(4, '0'), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
export const asDate = (date) => new Date(date + 'T12:00:00')
export const dateOK = (date) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  localDate(asDate(date)) === date &&
  date >= '1001-01-01' &&
  date <= '9998-12-31'
export function shift(date, n) {
  const d = asDate(date)
  d.setDate(d.getDate() + n)
  return localDate(d)
}
export const monday = (date) => shift(date, -((asDate(date).getDay() + 6) % 7))
export const dates = (week) => weekdays.map((_, i) => shift(week, i))
export const labelDate = (date, full = false, locale = code) => {
  const d = asDate(date)
  if (locale === 'ko' && !full) return d.getMonth() + 1 + '월 ' + d.getDate() + '일'
  return d.toLocaleDateString(locale === 'en' ? 'en-US' : locale, {
    month: 'short',
    day: 'numeric',
    ...(full ? { weekday: 'short', year: 'numeric' } : {}),
  })
}
export function range(week, year = false, locale = code) {
  const end = shift(week, 6)
  const cross = week.slice(0, 4) !== end.slice(0, 4)
  const sameMonth = week.slice(0, 7) === end.slice(0, 7)
  const start = labelDate(week, false, locale)
  const finish = labelDate(end, false, locale)
  if (locale !== 'en') {
    const yearSuffix = locale === 'ko' ? '년 ' : '年'
    return (
      (year ? week.slice(0, 4) + yearSuffix : '') +
      start +
      (locale === 'ja' ? '〜' : ' – ') +
      (year && cross ? end.slice(0, 4) + yearSuffix : '') +
      (sameMonth ? Number(end.slice(-2)) + (locale === 'ko' ? '일' : '日') : finish)
    )
  }
  return (
    start +
    (year && cross ? ', ' + week.slice(0, 4) : '') +
    ' – ' +
    (sameMonth ? Number(end.slice(-2)) : finish) +
    (year ? ', ' + end.slice(0, 4) : '')
  )
}
const units = {
  en: ['h', 'm', 's', ' '],
  'zh-CN': ['时', '分', '秒', ''],
  ja: ['時間', '分', '秒', ''],
  ko: ['시간', '분', '초', ' '],
}
export function duration(seconds, locale = code) {
  const h = Math.floor(seconds / 3600),
    m = Math.floor(seconds / 60) % 60,
    s = seconds % 60
  const [hours, minutes, secs, space] = units[locale] || units.en
  return [h && h + hours, m && m + minutes, s && s + secs].filter(Boolean).join(space) || '0' + minutes
}
export function digits(seconds) {
  const h = Math.floor(seconds / 3600)
  return (h ? h + ':' : '') + pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60)
}
export const elapsed = (t, now = Date.now()) => t.ms + (t.start ? Math.max(0, now - t.start) : 0)
export const sum = (entries) => entries.reduce((n, r) => n + r.seconds, 0)
export function daysOf(week, rows) {
  return dates(week).map((date) => {
    const entries = rows.filter((r) => r.date === date)
    return { date, entries, seconds: sum(entries) }
  })
}
export function sample(week) {
  // Durations in minutes, in the order they are sewn from the hem.
  const plan = [
    'berry55 buds75 grove66 daisies55 honey59',
    'ruby56 peony81 star74 braid44 doves81 spruce64',
    'check50 robin76 braid40 grove62 snow38',
    'nordic73 tulips90 amber45 stars87 flake72 pines73 honey40',
    'lake50 rose68 twins63 mates75 honey37 daisies45',
    'grove80 berry55 bloom78 corn45 star79 rose63',
    'ruby64 stars66',
  ]
  return plan.flatMap((day, i) =>
    day.split(' ').map((value, k) => {
      const [, motif, n] = value.match(/^([a-z]+)(\d+)$/)
      const activity = defaults[shades.findIndex((s) => s.patterns.includes(motif))].id
      return {
        date: shift(week, i),
        id: 'example-' + i + '-' + k,
        activity,
        motif,
        seconds: Number(n) * 60,
        note: '',
      }
    }),
  )
}
const weekPrefixes = { en: 'Week of ', 'zh-CN': '周起始日 ', ja: '週の開始日 ', ko: '주 시작일 ' }
export function itemLanguage(item) {
  return (
    Object.keys(weekPrefixes).find(
      (key) => typeof item?.content === 'string' && item.content.startsWith(weekPrefixes[key]),
    ) || 'en'
  )
}
const fullDays = {
  en: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
  'zh-CN': weekLabels['zh-CN'],
  ja: weekLabels.ja.map(day => day+'曜日'),
  ko: weekLabels.ko.map(day => day+'요일'),
}
function recordedTime(seconds,locale) {
  const minutes = Math.floor(seconds/60)
  const rest = seconds%60
  return {
    en: minutes+(minutes===1?' minute':' minutes')+(rest?' '+rest+(rest===1?' second':' seconds'):'')+(seconds?'':' (no time recorded)'),
    'zh-CN': minutes+' 分钟'+(rest?' '+rest+' 秒':'')+(seconds?'':'（未记录）'),
    ja: minutes+'分'+(rest?rest+'秒':'')+(seconds?'':'（記録なし）'),
    ko: minutes+'분'+(rest?' '+rest+'초':'')+(seconds?'':' (기록 없음)'),
  }[locale]
}
export function weekItem(week, rows, locale = code) {
  const days = daysOf(week, rows)
  const count = days.filter((d) => d.seconds).length
  const time = duration(sum(days), locale)
  const detail = {
    en: time + ' recorded · ' + count + (count === 1 ? ' day' : ' days'),
    'zh-CN': '已记 ' + time + ' · ' + count + ' 天',
    ja: '合計' + time + ' · 記録日数' + count + '日',
    ko: '총 ' + time + ' · ' + count + '일 기록',
  }[locale]
  const content = [
    weekPrefixes[locale] + week + ' · ' + detail,
    ...days.map(
      (d, i) => fullDays[locale][i] + ' ' + recordedTime(d.seconds,locale),
    ),
  ].join('\n')
  return { label: range(week, true, locale), detail, content }
}
export function parseItem(item) {
  if (typeof item?.content !== 'string' || item.content.length > 1000) return
  const lines = item.content.split('\n')
  const first = lines.shift()
  const locale = itemLanguage(item)
  const week = first?.match(/^(?:Week of|周起始日|週の開始日|주 시작일) (\d{4}-\d{2}-\d{2}) · /)?.[1]
  if (!dateOK(week) || week !== monday(week) || lines.length !== 7) return
  const rows = []
  for (const [i, line] of lines.entries()) {
    const [minutes, rest=0] = (line.match(/\d+/g) || []).map(Number)
    const total = minutes*60+rest
    if (Number.isSafeInteger(total) && rest<60 && line === fullDays[locale][i]+' '+recordedTime(total,locale)) {
      if (total) rows.push({ date: shift(week, i), seconds: total, activity: defaults[i % 5].id })
      continue
    }
    // Historical cards used the short weekday plus a digital clock.
    const m = line.match(/^([^ ]+) (?:(\d{1,7}):)?([0-5]\d):([0-5]\d) \(/)
    if (!m || m[1] !== weekLabels[locale][i]) return
    const seconds = Number(m[2] || 0) * 3600 + Number(m[3]) * 60 + Number(m[4])
    if (seconds) rows.push({ date: shift(week, i), seconds, activity: defaults[i % 5].id })
  }
  return { week, rows }
}
export function reportText(week, rows, selected, byDay) {
  const included = selected.length ? rows.filter((r) => selected.some((a) => a.id === r.activity)) : rows
  const lines = [
    tr(
      'Draft a brief weekly reflection from the recorded time below. Describe the balance and suggest one adjustment for next week. Do not infer what happened in unlogged time.',
    ),
    '',
    range(week, true) +
      ' · ' +
      duration(sum(included)) +
      (selected.length ? tr(' across selected activities') : tr(' recorded')),
  ]
  for (const a of selected)
    lines.push(a.name + ' — ' + duration(sum(included.filter((r) => r.activity === a.id))))
  if (byDay)
    lines.push('', ...daysOf(week, included).map((d, i) => fullDays[code][i] + ' — ' + recordedTime(d.seconds,code)))
  return lines.join('\n')
}
