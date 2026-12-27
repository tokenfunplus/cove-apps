import { dateOK, localDate } from './core.js'

// Parse one session per line. Only proposed rows leave this module.
const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const chineseDays = '\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u65e5\u5929'
const japaneseDays = '\u6708\u706b\u6c34\u6728\u91d1\u571f\u65e5'
const koreanDays = '\uc6d4\ud654\uc218\ubaa9\uae08\ud1a0\uc77c'
const datePattern = /\b(\d{4})(?:[-/.]|[\u5e74\ub144]\s*)(\d{1,2})(?:[-/.]|[\u6708\uc6d4]\s*)(\d{1,2})[\u65e5\uc77c]?(?!\d)/gu
// Single-letter weekdays must be separate tokens, never parts of words or dates.
const dayPattern =
  /\b(?:mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?|today|tomorrow|yesterday)\b\.?|(?:\u5468|\u661f\u671f|\u793c\u62dc)[\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u65e5\u5929]|[\u4eca\u6628\u660e][\u5929\u65e5]|\uc624\ub298|\ub0b4\uc77c|\uc5b4\uc81c|[\u6708\u706b\u6c34\u6728\u91d1\u571f\u65e5]\u66dc\u65e5?|[\uc6d4\ud654\uc218\ubaa9\uae08\ud1a0\uc77c]\uc694\uc77c|(?<![\p{L}\p{N}])[\u6708\u706b\u6c34\u6728\u91d1\u571f\u65e5\uc6d4\ud654\uc218\ubaa9\uae08\ud1a0\uc77c](?![\p{L}\p{N}])/giu
const relativeDays = {
  today: 0,
  tomorrow: 1,
  yesterday: -1,
  '\u4eca\u65e5': 0,
  '\u660e\u65e5': 1,
  '\u6628\u65e5': -1,
  '\uc624\ub298': 0,
  '\ub0b4\uc77c': 1,
  '\uc5b4\uc81c': -1,
  '\u4eca\u5929': 0,
  '\u660e\u5929': 1,
  '\u6628\u5929': -1,
}
const hourRange =
  /(?<![\w:./])(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?\s*(?:[-\u2012-\u2014\u2212~\u81f3\u5230]|to)\s*(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?(?![\w:./])/giu
// Convert prefixed meridiems on clock ranges only, leaving activity text alone.
const localizedRange =
  /(\u5348\u524d|\u5348\u5f8c|\uc624\uc804|\uc624\ud6c4)\s*(\d{1,2}:\d{2})\s*[-~\u2012-\u2014\u2212]\s*(?:(\u5348\u524d|\u5348\u5f8c|\uc624\uc804|\uc624\ud6c4)\s*)?(\d{1,2}:\d{2})(?!\d)/gu
function suffixRange(_, first, from, last, to) {
  const suffix = (token) => /\u5348\u5f8c|\uc624\ud6c4/u.test(token) ? 'pm' : 'am'
  const end = !last && parseInt(to, 10) > 12 ? '' : suffix(last || first)
  return from + suffix(first) + '-' + to + end
}
const timeSpan =
  /(?<![\w.:+\-])(?:(\d{1,4}(?:\.\d{1,2})?)\s*(?:hours?\b|hrs?\b|h(?![a-z])|\u6642\u9593|\uc2dc\uac04|\u5c0f\u65f6)(?:\s*(?:and\s+)?(\d{1,4})\s*(?:m(?:in(?:ute)?s?)?\b|\ubd84|\u5206\u949f?))?(?!\d)|(\d{1,4})\s*(?:m(?:in(?:ute)?s?)?\b|\ubd84|\u5206\u949f?))/giu

// UTC arithmetic on calendar dates keeps a local weekday intact across DST.
function shift(date, days) {
  const value = Date.parse(date + 'T00:00:00Z') + days * 86400000
  if (!Number.isFinite(value)) return null
  const result = new Date(value).toISOString().slice(0, 10)
  return /^\d{4}-/.test(result) ? result : null
}

function readDay(line, monday, today, fallback) {
  const dates = [...line.matchAll(datePattern)]
  if (dates.length > 1) return null
  let date = fallback
  if (dates.length) {
    const [, y, m, d] = dates[0]
    date = [y, m.padStart(2, '0'), d.padStart(2, '0')].join('-')
    if (date < '1001-01-01' || date > '9998-12-31' || shift(date, 0) !== date) return null
    line = line.replace(datePattern, ' ')
  }
  // Partial calendar dates must not turn into weekday labels.
  if (/\d[\u5e74\u6708\u65e5\ub144\uc6d4\uc77c]|\d\s*[\u6708\uc6d4]\s*\d+\s*[\u65e5\uc77c]/u.test(line)) return null
  const days = [...line.matchAll(dayPattern)]
  if (days.length > 1 || /[\u6765\u5148\u518d]\u9031|(?:\ub2e4\uc74c|\uc9c0\ub09c)\s*\uc8fc/u.test(line)) return null
  if (days.length && /\b(?:next|last)\s+|[\u4e0b\u4e0a](?:\u5468|\u661f\u671f)/iu.test(line)) return null
  if (days.length) {
    const day = days[0][0].toLowerCase().replace('.', '')
    const offset = relativeDays[day]
    if (offset != null) {
      if (dates.length && date !== shift(today, offset)) return null
      date = shift(today, offset)
    } else {
      let index = Math.max(
        weekdays.indexOf(day.slice(0, 3)),
        japaneseDays.indexOf(day[0]),
        koreanDays.indexOf(day[0]),
      )
      if (index < 0) index = Math.min(6, chineseDays.indexOf(day.at(-1)))
      if (index < 0) return null
      if (dates.length && (new Date(date).getUTCDay() + 6) % 7 !== index) return null
      if (!dates.length) date = shift(monday, index)
    }
    line = line.replace(dayPattern, ' ')
  }
  // Do not silently interpret an ambiguous numeric or written date as today.
  if (
    /\b\d{1,2}\/\d{1,2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}\b(?!:)/iu.test(
      line,
    )
  )
    return null
  return { date, line, heading: !!(dates.length || days.length) && !/[\p{L}\p{N}]/u.test(line) }
}

function rangeClock([, start, sm = '0', am, end, em = '0', pm]) {
  if (+sm > 59 || +em > 59 || +start > 23 || +end > 24 || (+end === 24 && +em)) return null
  if ((am && (+start < 1 || +start > 12)) || (pm && (+end < 1 || +end > 12))) return null
  const hour = (h, suffix) => (suffix ? (+h % 12) + (/p/i.test(suffix) ? 12 : 0) : +h)
  let from = hour(start, am) * 60 + +sm
  const to = hour(end, pm) * 60 + +em
  // "4-5 pm" and "11-1 pm" both end at the explicit meridiem.
  if (!am && pm && +start <= 12) {
    from %= 720
    if (from + 720 <= to) from += 720
  }
  return { from, to }
}

// Named abbreviations and IANA zones are intentionally outside the fixed-offset picker.
const namedZone =
  /\b(?:[PMCE][SD]T|[PMCE]T|AK[SD]T|HST|BST|CET|CEST|EET|EEST|WET|WEST|IST|JST|KST|HKT|SGT|PHT|A[EWCS][SD]T|NZ[SD]T|MSK|(?:America|Europe|Asia|Pacific|Australia|Africa|Atlantic|Indian|Antarctica)\/[a-z_]+)\b/iu
const offsetToken =
  /(?:\b(?:UTC|GMT)(?:\s*[+-]\d[\d:.]*)?(?!\s*[+-]\S)|\bZ\b|(?<![\w.])[+-]\d[\d:.]*)(?![\w:])/giu

function zoneMinutes(zone) {
  if (/^local$/i.test(zone)) return 'local'
  if (/^(?:Z|UTC|GMT)$/i.test(zone)) return 0
  const match = /^(?:(?:GMT|UTC)\s*)?([+-])(\d{1,2})(?:(?::|(?<=\d\d))(\d{2}))?$/i.exec(zone)
  if (!match) return null
  const [, sign, h, m = '0'] = match
  if (+h > 14 || +m > 59 || (+h === 14 && +m !== 0)) return null
  return (sign === '-' ? -1 : 1) * (+h * 60 + +m)
}

function readZone(rest, zone) {
  const matches = [...rest.matchAll(offsetToken)]
  if (matches.length > 1 || namedZone.test(rest)) return null
  if (matches.length) {
    zone = matches[0][0]
    rest = rest.replace(offsetToken, ' ')
  }
  if (/\b(?:UTC|GMT)\b|[+-]\d+:\d+/i.test(rest)) return null
  const offset = zoneMinutes(zone)
  return offset === null ? null : { offset, rest }
}

function localInstant(date, minutes) {
  if (minutes === 1440) {
    date = shift(date, 1)
    minutes = 0
  }
  const d = new Date(date + 'T00:00:00')
  d.setHours(Math.floor(minutes / 60), minutes % 60)
  const sameClock = (value) =>
    localDate(value) === date && value.getHours() * 60 + value.getMinutes() === minutes
  // Reject skipped and repeated wall times instead of silently guessing a DST offset.
  if (!sameClock(d)) return NaN
  const change = new Date(+d + 86400000).getTimezoneOffset() - d.getTimezoneOffset()
  if (change > 0 && sameClock(new Date(+d + change * 60000))) return NaN
  return +d
}

function timedEntry(match, date, offset) {
  const clock = rangeClock(match)
  if (!clock || clock.to <= clock.from) return null
  const instant = (minute) =>
    offset === 'local'
      ? localInstant(date, minute)
      : Date.parse(date + 'T00:00:00Z') + (minute - offset) * 60000
  const from = new Date(instant(clock.from))
  const until = instant(clock.to)
  const minutes = (until - from) / 60000
  const day = localDate(from)
  // A midnight finish belongs wholly to the preceding day.
  if (!Number.isInteger(minutes) || day !== localDate(new Date(until - 1)) || !dateOK(day)) return null
  return { date: day, minutes, startMinute: from.getHours() * 60 + from.getMinutes() }
}

const aliases = {
  work: /\b(?:working|meeting|office)\b|(?<!\u624b)\u4ed5\u4e8b|\u4f1a\u8b70|\u52e4\u52d9|\u696d\u52d9|\uc5c5\ubb34|\ud68c\uc758|\uadfc\ubb34|\uc9c1\uc7a5|\u5de5\u4f5c|\u4f1a\u8bae/iu,
  walk: /\b(?:walking|stroll|hike)\b|\u6563\u6b69|\u30a6\u30a9\u30fc\u30ad\u30f3\u30b0|\uc0b0\ucc45|\uac77\uae30|\uac77\ub2e4|\ub3c4\ubcf4|\u6563\u6b65|\u6b65\u884c/iu,
  read: /\b(?:reading|book)\b|\u8aad\u66f8|\u672c\u3092\u8aad\u3080|\ub3c5\uc11c|\ucc45\s*\uc77d\uae30|\u9605\u8bfb|\u8bfb\u4e66|\u770b\u4e66/iu,
  rest: /\b(?:resting|nap|break|sleep)\b|\u4f11\u61a9|\u4f11\u307f|\u663c\u5bdd|\u7761\u7720|\ud734\uc2dd|\uc26c\uae30|\ub0ae\uc7a0|\uc218\uba74|\u4f11\u606f|\u5348\u7761/iu,
  make: /\b(?:making|crafting|drawing|sewing)\b|\u624b\u4ed5\u4e8b|\u5275\u4f5c|\u5236\u4f5c|\u88fd\u4f5c|\u624b\u82b8|\u3082\u306e\u3065\u304f\u308a|\ub9cc\ub4e4\uae30|\ucc3d\uc791|\uacf5\uc608|\uc81c\uc791|\ubc14\ub290\uc9c8|\u521b\u4f5c|\u624b\u5de5/iu,
}

function chooseActivity(note, activities) {
  const label = note.toLowerCase()
  const words = label.split(/[^a-z0-9]+/)
  const match =
    activities
      .filter(({ name, rawName }) =>
        [name, rawName || name].some((n) => {
          const key = n.toLowerCase()
          return /^[a-z0-9]+$/.test(key) ? words.includes(key) : label.includes(key)
        }),
      )
      .sort((a, b) => b.name.length - a.name.length)[0] ??
    activities.find(({ name, rawName }) => aliases[(rawName || name).toLowerCase()]?.test?.(label))
  return match?.id ?? activities[0].id
}

// Suggest a unit only for plain date-plus-number plans. Keep normal imports strict.
export function minuteProposal(text) {
  if (typeof text !== 'string' || text.length>12000) return
  const rows = text.trim().split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  if (!rows.length || rows.length>7) return
  const dates = new Set()
  let missing = false
  const fixed = []
  for (const row of rows) {
    const hit = row.match(/^(\d{4}-\d{2}-\d{2})\s+([1-9]\d{0,3})(?:\s*(m|min|minutes?|分(?:钟)?|분))?$/i)
    if (!hit || !dateOK(hit[1]) || dates.has(hit[1]) || +hit[2]>1440) return
    dates.add(hit[1])
    if (!hit[3]) missing = true
    fixed.push(hit[1]+' '+hit[2]+'m')
  }
  if (missing) return fixed.join('\n')
}

export function parseSchedule(text, monday, activities, today, zone = 'local') {
  const result = { rows: [], unmatched: 0, overflow: false }
  if (typeof text !== 'string' || !activities.length) return result
  let fallback = today >= monday && today <= shift(monday, 6) ? today : monday
  for (const raw of text.split(/\r\n?|\n/u)) {
    const line = raw
      .trim()
      .replace(/^(?:(?:[-*+\u2022]|\d+[.)])\s+)?(?:\[[ xX]\]\s+)?/, '')
      .replace(/[*\x60]/g, '')
      .replace(/[\uff10-\uff19]/g, (d) => String(d.charCodeAt(0) - 0xff10))
      .replace(/\uff1a/g, ':')
      .replace(/(\d\s*(?:\u6642\u9593|\uc2dc\uac04))\s*(?:\u534a|\ubc18)(?![\p{L}\p{N}])/gu, '$1 30m')
      .replace(/[\uff5e\u301c]/g, '~')
      .replace(localizedRange, suffixRange)
      .replace(/(\d{1,2}:\d{2})(Z|UTC|GMT)\b/gi, '$1 $2')
    if (!line || /^[-|: ]+$/.test(line)) continue
    const day = readDay(line, monday, today, fallback)
    if (day?.heading) {
      fallback = day.date
      continue
    }
    if (!day?.date) {
      if (!/:\d|[ap]\.?m\b|\d\s*(?:h|m|\u6642\u9593|\uc2dc\uac04|\ubd84|\u5c0f\u65f6|\u5206)/i.test(line)) fallback = null
      result.unmatched++
      continue
    }
    const ranges = [...day.line.matchAll(hourRange)]
    const spans = [...day.line.matchAll(timeSpan)]
    // A bare range inside a title could be page numbers or quantities.
    const embeddedRange =
      ranges.length &&
      !/[:ap]/i.test(ranges[0][0]) &&
      /[\p{L}\p{N}]/u.test(day.line.slice(0, ranges[0].index))
    const rangeOfAmounts =
      ranges.length && /^\s*(?:\u6642\u9593|\uc2dc\uac04|\u5206|\ubd84)/u.test(day.line.slice(ranges[0].index + ranges[0][0].length))
    if (embeddedRange || rangeOfAmounts || ranges.length + spans.length !== 1) {
      result.unmatched++
      continue
    }
    const zoneInfo = readZone(day.line.replace(ranges[0]?.[0] ?? spans[0][0], ' '), zone)
    if (!zoneInfo || /\d{1,2}:\d{2}|\d\s*[-\u2013\u2014~]\s*$/.test(zoneInfo.rest)) {
      result.unmatched++
      continue
    }
    const timing = ranges.length
      ? timedEntry(ranges[0], day.date, zoneInfo.offset)
      : {
          date: day.date,
          minutes: Math.round(60 * Number(spans[0][1] || 0)) + Number(spans[0][2] || spans[0][3] || 0),
        }
    if (!timing || timing.minutes < 1 || timing.minutes > 1440) {
      result.unmatched++
      continue
    }
    if (result.rows.length >= 24) {
      result.overflow = true
      break
    }
    const note = zoneInfo.rest
      .replace(/\(\s*\)|\uff08\s*\uff09/g, '')
      .replace(/^[\s|#:,.\u2013\u2014-]+|[\s|:,\u2013\u2014-]+$/g, '')
      .replace(/\s+/g, ' ')
      .slice(0, 160)
      .replace(/[\ud800-\udbff]$/, '')
    result.rows.push({ ...timing, activity: chooseActivity(note, activities), note })
  }
  return result
}

// Only project schedule fields from a reviewed table. Links, page details,
// browser anchors, notes and unrelated columns never enter the draft.
const columnNames = {
  date: [
    '\u65e5\u4ed8',
    '\u65e5\u306b\u3061',
    '\u66dc\u65e5',
    '\u65e5\u4ed8\u66dc\u65e5',
    '\u5e74\u6708\u65e5',
    '\ub0a0\uc9dc',
    '\uc694\uc77c',
    '\uc77c\uc790',
    '\ub0a0\uc9dc\uc694\uc77c',
    'date',
    'startdate',
    'day',
    'weekday',
    'dayofweek',
    'dateday',
    'daydate',
    '\u65e5\u671f',
    '\u661f\u671f',
    '\u5468\u51e0',
  ],
  start: [
    '\u958b\u59cb',
    '\u958b\u59cb\u6642\u523b',
    '\u59cb\u696d',
    '\u59cb\u696d\u6642\u523b',
    '\uc2dc\uc791',
    '\uc2dc\uc791\uc2dc\uac04',
    '\uc2dc\uc791\uc2dc\uac01',
    '\uc2dc\uc791\uc2dc',
    'start',
    'starttime',
    'starts',
    'startsat',
    'begins',
    'begin',
    'begintime',
    'from',
    'fromtime',
    'clockin',
    'timein',
    '\u5f00\u59cb',
    '\u5f00\u59cb\u65f6\u95f4',
    '\u958b\u59cb\u6642\u9593',
  ],
  end: [
    '\u7d42\u4e86',
    '\u7d42\u4e86\u6642\u9593',
    '\u7d42\u4e86\u6642\u523b',
    '\u7d42\u696d',
    '\u7d42\u696d\u6642\u523b',
    '\uc885\ub8cc',
    '\uc885\ub8cc\uc2dc\uac04',
    '\uc885\ub8cc\uc2dc\uac01',
    '\ub05d',
    '\ub05d\uc2dc\uac04',
    'end',
    'endtime',
    'ends',
    'endsat',
    'finish',
    'finishtime',
    'to',
    'totime',
    'until',
    'clockout',
    'timeout',
    '\u7ed3\u675f',
    '\u7ed3\u675f\u65f6\u95f4',
    '\u7d50\u675f\u6642\u9593',
  ],
  time: [
    '\u6642\u9593\u5e2f',
    '\u6642\u523b',
    '\uc2dc\uac04',
    '\uc2dc\uac04\ub300',
    '\uad6c\uac04',
    'time',
    'timerange',
    'timeslot',
    'period',
    'when',
    '\u65f6\u95f4',
    '\u65f6\u6bb5',
    '\u6642\u9593',
  ],
  duration: [
    '\u6240\u8981\u6642\u9593',
    '\u6240\u8981\u6642\u9593\u5206',
    '\u7d4c\u904e\u6642\u9593',
    '\u6240\u8981\u5206',
    '\u5408\u8a08\u5206',
    '\u6642\u9593\u5206',
    '\u6240\u8981\u5206\u6570',
    '\uc18c\uc694\uc2dc\uac04',
    '\uc18c\uc694\ubd84',
    '\uc18c\uc694\uc2dc\uac04\ubd84',
    '\uc18c\uc694\uc2dc\uac04\ubd84\ub2e8\uc704',
    '\uae30\uac04',
    '\uc2dc\uac04\ubd84',
    '\ucd1d\uc2dc\uac04',
    '\ucd1d\ubd84',
    'duration',
    'length',
    'durationmin',
    'durationmins',
    'durationminutes',
    'totalminutes',
    'totaltime',
    '\u65f6\u957f',
    '\u65f6\u957f\u5206\u949f',
    '\u6642\u9577',
  ],
  minutes: [
    '\u5206',
    '\u5206\u6570',
    '\ubd84',
    'minutes',
    'min',
    'mins',
    'm',
    '\u5206\u949f',
    '\u5206\u9418',
  ],
  hours: [
    '\u6240\u8981\u6642\u9593\u6642\u9593',
    '\u6642\u9593\u6570',
    '\uc2dc\uac04\uc218',
    '\uc18c\uc694\uc2dc\uac04\uc2dc\uac04',
    'hours',
    'h',
    'hr',
    'hrs',
    'durationhours',
    'durationh',
    'totalhours',
    '\u5c0f\u65f6',
    '\u5de5\u65f6',
  ],
  activity: [
    '\u4e88\u5b9a',
    '\u4e88\u5b9a\u540d',
    '\u6d3b\u52d5',
    '\u6d3b\u52d5\u540d',
    '\u5185\u5bb9',
    '\u4f5c\u696d',
    '\u4f5c\u696d\u540d',
    '\u30bf\u30b9\u30af',
    '\u30a4\u30d9\u30f3\u30c8',
    '\u30bf\u30a4\u30c8\u30eb',
    '\u4ef6\u540d',
    '\u9805\u76ee',
    '\u7a2e\u985e',
    '\u30ab\u30c6\u30b4\u30ea',
    '\ud65c\ub3d9',
    '\ud65c\ub3d9\uba85',
    '\uc77c\uc815',
    '\uc77c\uc815\uba85',
    '\uc5c5\ubb34',
    '\uc791\uc5c5',
    '\uc791\uc5c5\uba85',
    '\uc81c\ubaa9',
    '\ub0b4\uc6a9',
    '\ud56d\ubaa9',
    '\ubd84\ub958',
    '\uce74\ud14c\uace0\ub9ac',
    'activity',
    'activityname',
    'task',
    'event',
    'title',
    'name',
    'category',
    'subject',
    'project',
    'eventname',
    'taskname',
    '\u6d3b\u52a8',
    '\u4efb\u52a1',
    '\u4e8b\u9879',
    '\u9879\u76ee',
    '\u540d\u79f0',
    '\u6807\u9898',
    '\u6d3b\u52d5',
  ],
  zone: [
    '\u30bf\u30a4\u30e0\u30be\u30fc\u30f3',
    '\u30bf\u30a4\u30e0\u30be\u30fc\u30f3\u540d',
    '\ud45c\uc900\uc2dc\uac04\ub300',
    '\uc2dc\uac04\ub300\uc124\uc815',
    '\ud0c0\uc784\uc874',
    'timezone',
    'zone',
    'tz',
    'utcoffset',
    'offset',
    '\u65f6\u533a',
    '\u6642\u5340',
  ],
}

function durationText(value, unit) {
  if (/^\d+(?:\.\d{1,2})?$/.test(value)) return (unit === 'm' ? Math.round(+value) : value) + unit
  const clock = /^(\d{1,2}):([0-5]\d)(?::00)?$/.exec(value)
  if (clock) return +clock[1] * 60 + +clock[2] + 'm'
  return value
}

function tableLine(row, columns) {
  if (Object.values(columns).some((index) => row[index] === null)) return ''
  const cell = (key) => (row[columns[key]] ?? '').trim().replace(/\s+/gu, ' ')
  const date = cell('date')
    .replace(/[\uff10-\uff19]/g, (d) => String(d.charCodeAt(0) - 0xff10))
  if (columns.date !== undefined) {
    // Calendar exports often append a parenthesized weekday to the ISO date.
    const suffix = date.replace(datePattern, '').trim().replace(/^[(\uff08](.*)[)\uff09]$/, '$1')
    const count = date.match(datePattern)?.length || 0
    if (count > 1 || (suffix ? suffix.match(dayPattern)?.[0] !== suffix : !count)) return ''
  }
  const start = cell('start'),
    end = cell('end')
  const zone = cell('zone')
  if (zone && zoneMinutes(zone) === null) return ''
  let time
  if (start || end) {
    if (!start || !end) return ''
    const clock = (value) => value.replace(/^(\d{1,2}:\d{2}):00\b/, '$1')
    time = clock(start) + '-' + clock(end)
  } else if (cell('time')) {
    time = cell('time')
  } else if (cell('duration')) {
    time = durationText(cell('duration'), 'm')
  } else {
    time = [durationText(cell('hours'), 'h'), durationText(cell('minutes'), 'm')].filter(Boolean).join(' ')
  }
  if (!time) return ''
  return [date, time, zone, cell('activity')].filter(Boolean).join(' ')
}

export function tableText(table) {
  const result = { text: '', truncated: false, skipped: 0 }
  if (
    table?.format !== 'cove.browser-table/1' ||
    !Array.isArray(table.rows) ||
    table.rows.length > 500 ||
    !Array.isArray(table.headers) ||
    !table.headers.length ||
    table.headers.length > 12 ||
    !table.headers.every((header) => typeof header === 'string')
  )
    return result
  const headers = table.headers.map((header) =>
    header.toLowerCase().replace(/[\s_()[\]./\uFF08\uFF09-]+/gu, ''),
  )
  const columns = {}
  for (const [key, names] of Object.entries(columnNames)) {
    const name = names.find((name) => headers.includes(name))
    if (name) columns[key] = headers.indexOf(name)
  }
  // A Korean time-slot heading may denote a zone next to start and end columns.
  if (headers[columns.time] === '\uc2dc\uac04\ub300' && (columns.start !== undefined || columns.end !== undefined)) {
    columns.zone ??= columns.time
    delete columns.time
  }
  // A separate minutes column disambiguates hours from a range.
  if (columns.minutes !== undefined && ['\u6642\u9593', '\uc2dc\uac04'].includes(headers[columns.time])) {
    columns.hours = columns.time
    delete columns.time
  }
  for (const row of table.rows) {
    const valid =
      Array.isArray(row) &&
      row.length === headers.length &&
      row.every((value) => value === null || typeof value === 'string')
    const line = valid ? tableLine(row, columns) : ''
    if (!line) {
      result.skipped++
      continue
    }
    const addition = (result.text ? '\n' : '') + line
    if (result.text.length + addition.length > 12000) {
      result.truncated = true
      break
    }
    result.text += addition
  }
  return result
}
