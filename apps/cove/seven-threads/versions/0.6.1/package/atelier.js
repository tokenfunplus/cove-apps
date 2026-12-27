import { tr } from './locale.js'
import { elapsed, weekdays, sum, shift, daysOf, dates, monday, dateOK } from './core.js'

// Time spent in pauses between rounds is never charged to a project.
export function measure(w, now = Date.now()) {
  const ms = elapsed(w, now)
  if (!w.focus) return { ms }
  const work = w.focus * 60000,
    pause = w.rest * 60000,
    period = work + pause
  const end = w.rounds * period - pause
  const at = Math.min(ms, end)
  const index = Math.min(Math.floor(at / period), w.rounds - 1)
  const inRound = at - index * period
  const done = at === end
  const resting = !done && inRound >= work
  return {
    ms: index * work + Math.min(work, inRound),
    index,
    resting,
    done,
    remaining: Math.ceil(((resting ? period : work) - inRound) / 1000),
    progress: at / end,
  }
}
export const rhythms = [
  ['First stitch', 10, 2, 2, 'Choose one small task. Clear the first obstacle, then finish one piece.'],
  [
    'Chapter pair',
    20,
    3,
    2,
    'Read a chapter or section. Close the book and write down what stayed with you.',
  ],
  ['Steady hands', 25, 5, 4, 'Outline, make, test and refine. Stand up between rounds.'],
  ['Long seam', 50, 10, 2, 'Protect a quiet hour for a hard problem. Use the second pass for revision.'],
  ['Studio morning', 40, 10, 3, 'Collect references, make several studies, then finish one.'],
  ['Walking loop', 15, 0, 1, 'Leave the screen behind. Choose a landmark and walk back a different way.'],
  ['Quiet close', 12, 3, 2, 'Tidy one space. Leave the first step of tomorrow’s work ready.'],
  ['Practice ladder', 8, 2, 3, 'Warm up, repeat one difficult detail, then try the whole piece.'],
  ['Desk reset', 5, 0, 1, 'File loose papers, clear the desktop and choose one next action.'],
  ['Letter hour', 18, 3, 3, 'Sort replies by urgency, write the important ones and archive what is done.'],
].map(([name, focus, rest, rounds, hint]) => ({ name, focus, rest, rounds, hint }))

// Each pattern is a seven-day allocation, transferable to any activity.
export const patterns = [
  [
    'Morning pages',
    'Make room for a page before opening your inbox. Keep Sunday free.',
    4,
    [15, 15, 15, 15, 15, 30, 0],
  ],
  [
    'A book a week',
    'Read in short sittings and leave a long stretch for the ending.',
    2,
    [25, 25, 25, 25, 25, 60, 45],
  ],
  [
    'Lantern walks',
    'Try a different route every other day. Take a longer walk on Saturday.',
    1,
    [20, 0, 20, 0, 20, 50, 0],
  ],
  [
    'Maker weekend',
    'Collect materials midweek. Leave Saturday for making and Sunday for finishing.',
    4,
    [0, 0, 15, 0, 20, 120, 60],
  ],
  ['Quiet evenings', 'Keep the last half hour free of tasks on busy days.', 3, [30, 30, 30, 30, 30, 0, 0]],
  [
    'Deep work',
    'Reserve longer blocks early in the week. Keep Friday short for review.',
    0,
    [120, 120, 90, 90, 45, 0, 0],
  ],
  [
    'Slow restart',
    'Begin with ten minutes. Add five on each weekday and leave space to recover.',
    0,
    [10, 15, 20, 25, 30, 0, 0],
  ],
  [
    'Exam review',
    'Alternate study and recall. Test yourself on Friday and revisit gaps on Sunday.',
    2,
    [45, 20, 45, 20, 60, 0, 30],
  ],
  [
    'Sketchbook',
    'Draw the same object six times, then finish a favorite on Sunday.',
    4,
    [10, 10, 10, 10, 10, 10, 40],
  ],
  [
    'Lunch outside',
    'Take one midday walk on each workday, even on a busy Friday.',
    1,
    [25, 25, 25, 25, 15, 0, 0],
  ],
  [
    'A single commission',
    'Research, prototype and build. Hold Thursday for feedback and Friday for delivery.',
    0,
    [60, 90, 180, 45, 90, 0, 0],
  ],
  [
    'Unplanned Sunday',
    'Reserve a slow hour for something with no output to measure.',
    3,
    [0, 0, 0, 0, 0, 0, 60],
  ],
].map(([name, hint, slot, minutes]) => ({ name, hint, activity: 's' + slot, minutes }))

export const total = (values) => values.reduce((a, b) => a + b, 0)
export const minutesFor = (week, entries, id) =>
  daysOf(
    week,
    entries.filter((e) => !id || e.activity === id),
  ).map((d) => Math.round(d.seconds / 60))
export const clockText = (n) =>
  n == null ? '' : String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
export const readMinute = (s) => (s ? Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5)) : null)
export function conflict(row, other) {
  if (row.date !== other.date) return ''
  const a = row.startMinute,
    b = other.startMinute
  if (a === b && row.activity === other.activity && row.seconds === other.seconds)
    return tr('Possible duplicate')
  if (a != null && b != null && a < b + other.seconds / 60 && b < a + row.seconds / 60)
    return tr('Time overlap')
  return ''
}
export function evaluateImport(rows, existing) {
  const checked = []
  return rows.map((row, i) => {
    const matches = [...existing, ...checked].map((other) => conflict(row, other))
    const issue = matches.includes(tr('Possible duplicate'))
      ? tr('Possible duplicate')
      : matches.find(Boolean) || ''
    if (row.keep !== false && !(row.keep === undefined && issue)) checked.push(row)
    return issue
  })
}
export function groupTargets(rows) {
  const result = []
  for (const row of rows) {
    const week = monday(row.date)
    let budget = result.find((b) => b.week === week && b.activity === row.activity)
    if (!budget) {
      budget = { week, activity: row.activity, minutes: Array(7).fill(0) }
      result.push(budget)
    }
    budget.minutes[dates(week).indexOf(row.date)] += row.seconds / 60
  }
  return result
}
export function validMinutes(values) {
  return (
    Array.isArray(values) &&
    values.length === 7 &&
    values.every((m) => Number.isInteger(m) && m >= 0 && m <= 1440)
  )
}
// Allocate whole minutes with daily caps and deterministic largest remainders.
export function distribute(weekMinutes, enabled, history, mode) {
  if (
    !Number.isInteger(weekMinutes) ||
    weekMinutes < 1 ||
    weekMinutes > 1440 * enabled.filter(Boolean).length
  )
    return
  const weights = history.map((n, i) =>
    enabled[i] ? (mode === 'steady' ? 1 : mode === 'lighter' ? 1 / (30 + n) : 30 + n) : 0,
  )
  return allocate(weekMinutes, weights)
}
function allocate(weekMinutes, weights) {
  const result = weekdays.map(() => 0)
  let left = weekMinutes
  while (left > 0) {
    const quota = weights.map((w) => (left * w) / total(weights))
    const capped = quota.findIndex((n) => n >= 1440)
    if (capped >= 0) {
      result[capped] = 1440
      weights[capped] = 0
      left -= 1440
      continue
    }
    quota.forEach((n, i) => {
      result[i] += Math.floor(n)
      left -= Math.floor(n)
    })
    const order = quota.map((n, i) => ({ i, rest: n % 1 })).sort((a, b) => b.rest - a.rest)
    for (let k = 0; k < left; k++) result[order[k].i]++
    break
  }
  return result
}
export function planPrompt({ week, amount, mode, enabled, history }) {
  const target = shift(week, 7)
  return [
    tr('Seven Threads plan'),
    tr(
      'Design a single weekly time budget. Return just one line per available date, with the ISO date and whole minutes followed by m. Omit zero days. Each date may appear once. No line may exceed 1440 minutes.',
    ),
    tr(
      'Format each line as YYYY-MM-DD Nm. Replace N with whole minutes. Check that all lines add up to the exact target.',
    ),
    tr('Target total in minutes: ') + amount,
    tr('Available dates: ') +
      dates(target)
        .filter((_, i) => enabled[i])
        .join(', '),
    tr('Preference: ') +
      {
        steady: tr('Keep sessions similar in length.'),
        lighter: tr('Favor days with less recorded time.'),
        repeat: tr('Favor days with more recorded time.'),
      }[mode],
    tr('Prior recorded minutes, Monday to Sunday: ') +
      history.join(', ') +
      tr('. Zero means unrecorded. Do not infer availability.'),
  ].join('\n')
}
// Ignore only a single, introductory plan label. Never interpret arbitrary prose as a heading.
function planHeading(line) {
  if (line.length > 96) return false
  if (
    [
      'Seven Threads plan',
      'Seven Threads 周计划',
      'Seven Threads 週間プラン',
      'Seven Threads 주간 계획',
    ].includes(line)
  )
    return true
  if (!/[:：]$/.test(line)) return false
  const title = line.slice(0, -1).trimEnd().replace(/ +/g, ' ')
  return (
    /^(?:Seven Threads ?)?(?:週間|来週の|今週の)?(?:時間配分|プラン|予定|計画|スケジュール)$/.test(title) ||
    /^(?:Seven Threads )?(?:주간 |다음 주 |이번 주 )?(?:시간 배분|시간 계획|계획|일정)$/.test(title) ||
    /^(?:(?:here(?:['’]s| is)|below is) )?(?:(?:a|your|the) )?(?:(?:suggested|proposed|recommended) )?(?:(?:weekly|next week['’]s|seven threads) )?(?:time budget(?: plan)?|budget plan|plan|schedule)(?: based on (?:the |your )?seven threads plan)?$/i.test(
      title,
    ) ||
    /^(?:以下是|这是|下面是)?(?:为[你您]制定的|(?:根据|基于) ?Seven Threads ?(?:周)?计划(?:制定|生成)?的)?(?:[你您]的)?(?:Seven Threads ?)?(?:每周|本周|下周|一周|周)?(?:时间)?(?:预算(?:计划)?|安排|计划|规划)(?:如下)?$/i.test(
      title,
    )
  )
}

function readProposal(text, options) {
  if (typeof text !== 'string' || text.length > 12000) return
  const values = Array(7).fill(0)
  const seen = new Set()
  const days = dates(shift(options.week, 7))
  let headingAllowed = true
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || /^```(?:text)?$/.test(trimmed)) continue
    if (headingAllowed && planHeading(trimmed)) {
      headingAllowed = false
      continue
    }
    headingAllowed = false
    // The prompt specifies minutes. A missing unit is unambiguous only on a bare ISO-date row.
    const hit =
      line.match(/^(\d{4}-\d{2}-\d{2}) (\d{1,4})$/) ||
      line.match(
        /^\s*(?:[-*]\s*)?(\d{4}-\d{2}-\d{2})(?:\s*[:：]\s*|\s+)(\d{1,4})\s*(?:m|min|minutes?|分(?:钟)?|분)\s*$/i,
      )
    if (!hit) return
    const i = days.indexOf(hit[1])
    if (i < 0 || !options.enabled[i] || seen.has(i)) return
    seen.add(i)
    values[i] = Number(hit[2])
  }
  if (validMinutes(values) && total(values) > 0) return values
}

// Keep strict acceptance separate from the opt-in correction preview.
export function parsePlan(text, options) {
  const values = readProposal(text, options)
  if (values && total(values) === options.amount) return values
}

export function adjustment(text, options) {
  const original = readProposal(text, options)
  const { amount } = options
  if (!original || total(original) === amount || !Number.isInteger(amount) || amount < 1) return
  // Never add a day the model omitted. Offer a manual review if these days
  // alone cannot hold the requested total within the 24-hour limit.
  const scaled = amount <= 1440 * original.filter(Boolean).length ? allocate(amount, original.slice()) : null
  return { original, scaled }
}

// Patches are earned from saved work. Recomputing keeps edits and deletions honest.
export function hemPatches(week, entries, budgets) {
  const days = daysOf(week, entries)
  const byThread = new Map()
  for (const day of days) {
    for (const entry of day.entries) {
      if (!byThread.has(entry.activity)) byThread.set(entry.activity, new Set())
      byThread.get(entry.activity).add(day.date)
    }
  }
  const bestReturn = Math.max(0, ...Array.from(byThread.values(), (s) => s.size))
  const completed = budgets.filter(
    (b) => sum(entries.filter((e) => e.activity === b.activity)) >= total(b.minutes) * 60,
  )
  const busiest = Math.max(...days.map((d) => new Set(d.entries.map((r) => r.activity)).size))
  const littleDays = days.filter((day) =>
    day.entries.some((r) => r.seconds >= 60 && r.seconds <= 15 * 60),
  ).length
  const count = days.filter((day) => day.seconds > 0).length
  const bookends = Number(days[0].seconds > 0) + Number(days[6].seconds > 0)
  const longest = Math.floor(Math.max(0, ...days.flatMap((d) => d.entries.map((r) => r.seconds))) / 60)
  return [
    [tr('First bloom'), tr('Save a stitch of your own.'), 4, 'bloom', count, 1],
    [tr('Kindred birds'), tr('Use two threads on the same day.'), 0, 'doves', busiest, 2],
    [tr('Small joys'), tr('Find 1–15 minutes on three different days.'), 2, 'honey', littleDays, 3],
    [tr('Deep roots'), tr('Stay with a single task for 45 minutes.'), 3, 'pines', longest, 45],
    [tr('Returning robin'), tr('Return to one thread on four days.'), 4, 'robin', bestReturn, 4],
    [tr('Full basket'), tr('Reach the weekly budget of one thread.'), 1, 'nordic', completed.length, 1],
    [tr('Bookends'), tr('Stitch on Monday and Sunday.'), 3, 'twins', bookends, 2],
    [tr('Seven stars'), tr('Leave a stitch on every day of the week.'), 0, 'stars', count, 7],
  ].map(([name, description, shade, tile, progress, target]) => ({
    name,
    description,
    shade,
    tile,
    progress: Math.min(progress, target),
    target,
    earned: progress >= target,
  }))
}
