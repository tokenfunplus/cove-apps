import { tr } from './locale.js'
import { canvas, drawDay, xGrid, spool, stitchedDigits, swatch } from './loom.js'
import { daysOf, sum, duration, digits, weekdays, range, dateOK, labelDate } from './core.js'

// Reuse the home loom's actual threads and stitches for every preview.
export function bobbin(thread, pal, chosen = false) {
  const c = canvas(251, 120)
  c.className = 'thread-reel'
  c.setAttribute('aria-hidden', 'true')
  spool(c.getContext('2d'), thread, pal, chosen, true)
  return c
}

export function ribbon(thread, pal, part = 1, motif, vertical = false) {
  const fabric = canvas(126, 66)
  swatch(fabric.getContext('2d'), thread, pal, motif)
  const c = vertical ? canvas(126, 396) : canvas(1260, 66)
  const ctx = c.getContext('2d')
  ctx.fillStyle = ctx.createPattern(fabric, 'repeat')
  ctx.fillRect(0, 0, c.width * Math.max(0, Math.min(1, part)), c.height)
  return c
}

// Keep decorative assets decoded before the first sheet opens, including a
// direct delivery from Ask Cove. Cut the linen away from the embroidered badges
// so that the same coloured stitches can sit on both light and dark cloth.
const plates = []
const badges = []
export async function prepareCloth() {
  await Promise.all(
    ['ticket', 'calendar', 'ledger', 'trimmings'].map(async (name) => {
      const img = new Image()
      if (name === 'trimmings') img.crossOrigin = 'anonymous'
      img.src = 'art/' + name + '.webp'
      plates.push(img)
      await img.decode()
      if (name !== 'trimmings') return
      const size = img.naturalWidth / 3
      for (let k = 0; k < 9; k++) {
        const art = canvas(size, size),
          ctx = art.getContext('2d')
        ctx.drawImage(img, (k % 3) * size, Math.floor(k / 3) * size, size, size, 0, 0, size, size)
        const pixels = ctx.getImageData(0, 0, size, size)
        const p = pixels.data
        for (let n = 0; n < p.length; n += 4) {
          const r = p[n],
            g = p[n + 1],
            b = p[n + 2]
          p[n + 3] = Math.max(0, Math.min(255, (231 - g) * 6))
          if (Math.max(r, g, b) - Math.min(r, g, b) > 56) p[n + 3] = 255
        }
        ctx.putImageData(pixels, 0, 0)
        if (k === 2) {
          // An embroidered clock-face emblem for rhythm sheets.
          ctx.save()
          ctx.translate(202, 246)
          ctx.fillStyle = '#163356'
          ctx.strokeStyle = '#193455'
          ctx.lineWidth = 14
          ctx.lineCap = 'round'
          for (let i = 0; i < 12; i++) {
            ctx.fillRect(-4, -79, 8, i % 3 ? 10 : 17)
            ctx.rotate(Math.PI / 6)
          }
          ctx.beginPath()
          ctx.moveTo(-36, -24)
          ctx.lineTo(0, 0)
          ctx.lineTo(44, -32)
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(0, 0, 11, 0, Math.PI * 2)
          ctx.fillStyle = '#ac331a'
          ctx.fill()
          ctx.restore()
        }
        badges.push(art)
      }
    }),
  )
}

export function motif(index) {
  const node = document.createElement('span')
  node.className = 'finial'
  node.setAttribute('aria-hidden', 'true')
  const source = badges[index]
  if (source) {
    const image = canvas(300, 300)
    image.getContext('2d').drawImage(source, 0, 0, 300, 300)
    node.append(image)
  }
  return node
}

export function dress(sheet, body, title) {
  const kind = body.firstElementChild?.dataset.layout
  const gallery = body.querySelector('.patches,.comparison,.print')
  const post =
    /Chat|Ask Cove|report|Schedule|entries|plans|聊天|周报|日程|核对|确认计划|レポート|予定表|スケジュール|確認|일정|보고서|검토|확인/i.test(
      title,
    )
  const timing =
    /^Timing |^Switch to |rhythm|timer|计时|节奏|专注|計測|リズム|集中|タイマー|切り替え|타이머|리듬|집중|측정/i.test(
      title,
    ) || body.querySelector('.sequence')
  const plans = kind === 'schedule' || kind === 'patterns' || kind === 'plans' || kind === 'budget'
  const album =
    kind === 'week' ||
    gallery ||
    /archive|summary|weeks|patches|blanket|时间毯|绣章|往周记录|周总结|周次对比|週のまとめ|週を比較|過去の週|ワッペン|ブランケット|주간 요약|주간 비교|지난주|보관함|패치|담요/i.test(
      title,
    )
  const plate = album
    ? 'ledger'
    : plans || post || /plan|week|Confirm|计划|周|确认|プラン|週|計画|계획|주간/i.test(title)
      ? 'calendar'
      : 'ticket'
  sheet.dataset.plate = plate
  sheet.dataset.size =
    kind ||
    (gallery && title !== tr('Studio postcard') && title !== tr('Time blanket')
      ? 'gallery'
      : title === tr('Thread box')
        ? 'threads'
        : title === tr('Focus rhythms')
          ? 'rhythms'
          : body.querySelector('.proposal')
            ? 'proposals'
            : 'card')
  const symbol =
    kind === 'week'
      ? 0
      : kind === 'entry'
        ? 7
        : plans
          ? 6
          : post
            ? 5
            : timing
              ? 2
              : album
                ? 4
                : /thread|绣线|针线|糸|실/i.test(title)
                  ? 1
                  : body.querySelector('.danger')
                    ? 8
                    : 3
  const header = sheet.querySelector('header')
  header.querySelector('.finial')?.remove()
  header.prepend(motif(symbol))
}

const layout = (box, type) => {
  box.dataset.layout = type
  return box
}
export function makeSampler(ui) {
  const { state, el, group, button, findThread, dayView } = ui
  const caption = (s) => el('strong', 'stitch-label', s)
  const heading = (s) => el('h3', 'script-name', s)
  const detail = (s) => el('p', 'needle-note', s)
  function week(rows, sorted) {
    const week = state.week,
      base = sum(rows),
      pal = state.pal
    const graph = group('days week-tapestry')
    const headline = el('strong', 'thread-total')
    const line = detail('')
    const all = button(tr('All threads'), () => select(''), 'clear-thread')
    const counts = group('thread-totals')
    const filter = group('thread-filters', group('subhead', caption(tr('Pick a thread')), all), counts)
    let picked = ''
    function select(id) {
      picked = id
      const days = daysOf(week, id ? rows.filter((r) => r.activity === id) : rows)
      const max = Math.max(...days.map((d) => d.seconds)),
        n = days.filter((d) => d.seconds).length
      const peak = weekdays[days.findIndex((d) => d.seconds === max)]
      headline.textContent =
        (id ? findThread(id).name + ' · ' : '') +
        duration(sum(days)) +
        ' · ' +
        n +
        (n === 1 ? tr(' day') : tr(' days'))
      line.textContent = base
        ? tr('Peak · ') +
          peak +
          ' ' +
          duration(max) +
          tr('   /   Active-day average · ') +
          duration(Math.round(sum(days) / n))
        : tr('Choose a day to log your first stitch.')
      all.hidden = !id
      graph.replaceChildren()
      for (const b of counts.children) b.setAttribute('aria-pressed', String(b.dataset.thread === id))
      days.forEach((d, i) => {
        const b = button('', () => dayView(i), 'review-day')
        const column = group('column')
        if (d.seconds) {
          const h = Math.max(12, Math.round((d.seconds / max) * 430))
          const c = canvas(xGrid[i + 1] - xGrid[i], h)
          const g = c.getContext('2d')
          g.translate(-xGrid[i], h - 776)
          drawDay(g, d, i, h, state.threads, pal)
          c.style.height = h / 4.3 + '%'
          column.append(c)
        } else column.append(el('span', 'vacant', '+'))
        b.title = labelDate(d.date, true) + ' · ' + duration(d.seconds)
        b.append(
          column,
          el('strong', '', weekdays[i]),
          el('span', 'dayTime', d.seconds ? duration(d.seconds) : '—'),
        )
        graph.append(b)
      })
    }
    for (const a of sorted) {
      const b = button('', () => select(picked === a.id ? '' : a.id), 'thread-detail')
      b.dataset.thread = a.id
      b.setAttribute('aria-label', tr('Filter by ') + a.name)
      const share = Math.round((a.seconds * 100) / base)
      b.append(
        bobbin(a, pal),
        el('span', 'thread-name', a.name),
        el('small', 'share', share + '%'),
        el('strong', '', duration(a.seconds)),
      )
      counts.append(b)
    }
    select('')
    headline.setAttribute('aria-live', 'polite')
    const chart = group('review-chart', caption(range(week, true)), headline, graph, line)
    return layout(
      group(
        'week-review',
        chart,
        base
          ? filter
          : group(
              'before-logging',
              motif(4),
              heading(tr('An open week')),
              detail(tr('Your saved time will fill this blanket.')),
            ),
      ),
      'week',
    )
  }
  function entry({ day, activity, mins, sec, choices, getTile, shortcuts, fields, notes, buttons }) {
    const reel = group('entry-thread'),
      label = el('strong', 'thread-name')
    const stamp = canvas(262, 86)
    const strip = group('entry-sample')
    const date = caption(''),
      durationText = el('span', 'length')
    const spoolRack = group('rack')
    const preview = group('sewing-card', date, reel, label, strip, stamp, durationText, spoolRack)
    const body = group('record-fields', ...fields)
    const redraw = () => {
      const thread = findThread(activity.value)
      reel.replaceChildren(bobbin(thread, state.pal, true))
      label.textContent = thread.name
      const valid = mins.validity.valid && sec.validity.valid
      const seconds = valid ? Number(mins.value) * 60 + Number(sec.value) : 0
      const pen = stamp.getContext('2d')
      pen.clearRect(0, 0, 262, 86)
      stitchedDigits(pen, seconds, 131, 43)
      stamp.setAttribute('role', 'img')
      stamp.setAttribute('aria-label', digits(seconds))
      date.textContent = dateOK(day.value) ? labelDate(day.value, true) : tr('Choose a date')
      durationText.textContent =
        valid && seconds ? duration(seconds) + ' · ' + tr(getTile()) : tr('Enter a duration')
      const art = canvas(2048, 146),
        c = art.getContext('2d')
      const motif = canvas(256, 146)
      swatch(motif.getContext('2d'), thread, state.pal, getTile())
      c.fillStyle = c.createPattern(motif, 'repeat-x')
      c.fillRect(0, 0, art.width, art.height)
      strip.replaceChildren(art)
      for (const b of shortcuts.children)
        b.setAttribute('aria-pressed', String(seconds === Number.parseInt(b.textContent) * 60))
      for (const b of spoolRack.children)
        b.setAttribute('aria-pressed', String(b.dataset.thread === thread.id))
    }
    for (const thread of state.threads.slice(0, 5)) {
      const select = button(
        '',
        () => {
          activity.value = thread.id
          activity.dispatchEvent(new Event('change'))
        },
        'thread-knot',
      )
      select.title = thread.name
      select.setAttribute('aria-label', tr('Choose ') + thread.name)
      select.dataset.thread = thread.id
      select.append(ui.chip(thread))
      spoolRack.append(select)
    }
    for (const field of [day, mins, sec]) field.addEventListener('input', redraw)
    activity.addEventListener('change', redraw)
    choices.addEventListener('click', redraw)
    shortcuts.addEventListener('click', redraw)
    redraw()
    return layout(group('entry-layout', group('sewing-spread', preview, body), notes, buttons), 'entry')
  }
  function plan(state, list, controls) {
    const total = state.budgets.reduce((n, p) => n + p.minutes.reduce((a, b) => a + b, 0), 0)
    const recorded = sum(state.entries.filter((r) => state.budgets.some((b) => b.activity === r.activity)))
    const values = weekdays.map((_, i) => state.budgets.reduce((n, p) => n + p.minutes[i], 0))
    const max = Math.max(1, ...values)
    const days = group('woven plan-overview')
    values.forEach((value, i) => {
      const bar = group('mini-bar plan-bar')
      for (const p of state.budgets) {
        if (!p.minutes[i]) continue
        const texture = ribbon(findThread(p.activity), state.pal, 1, undefined, true)
        texture.style.height = (p.minutes[i] * 100) / max + '%'
        bar.append(texture)
      }
      days.append(
        group(
          'mini-day',
          bar,
          el('strong', '', weekdays[i]),
          el('small', '', value ? duration(value * 60) : '—'),
        ),
      )
    })
    const chart = group(
      'review-chart',
      caption(range(state.week, true)),
      el('strong', 'thread-total', duration(total * 60) + tr(' planned')),
      days,
      detail(duration(recorded) + tr(' logged on planned threads')),
    )
    const copy = state.budgets.length
      ? group('thread-filters', caption(tr('Actual · Planned')), list)
      : group(
          'before-logging',
          heading(tr('Plan your week')),
          detail(tr('Choose a ready-made pattern, set minutes by hand or reuse a week you liked.')),
        )
    return layout(
      group(
        'planner-layout',
        group(
          'week-review',
          total
            ? chart
            : group('empty-week', caption(range(state.week, true)), motif(4), caption(tr('No budget yet'))),
          copy,
        ),
        controls,
      ),
      'plans',
    )
  }
  function dailyStrip(day) {
    const strip = canvas(1024, 72)
    strip.className = 'day-ribbon'
    strip.setAttribute('aria-hidden', 'true')
    const c = strip.getContext('2d')
    let elapsed = 0,
      x = 0
    for (const r of day.entries) {
      elapsed += r.seconds
      const end = Math.round((elapsed * 1024) / day.seconds)
      if (end <= x) continue
      const cloth = ui.chip(findThread(r.activity), r.motif)
      c.fillStyle = c.createPattern(cloth, 'repeat')
      c.fillRect(x, 0, Math.max(1, end - x - 2), 72)
      x = end
    }
    return strip
  }
  return { week, entry, plan, layout, dailyStrip }
}
