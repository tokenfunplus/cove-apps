import { tr } from './locale.js'
import { ready, designs, progress, medallion, sew, postcard } from './embroidery.js'
import { canvas, spool, palettes, drawDay, heights, xGrid, stitchedDigits } from './loom.js'
import { measure, rhythms, hemPatches, total } from './atelier.js'
import { duration, digits, elapsed, sum, localDate, monday, shift, range, weekdays, dateOK } from './core.js'
import { setting, tick, timerSetting } from './store.js'

export function makeScenes(ui, studio) {
  const { state, group, el, button, active, mark, save, canWrite } = ui
  const root = document.getElementById('scenes'),
    home = document.querySelector('main')
  const music = document.querySelector('[data-music-toggle]')
  let view = '',
    index = 0,
    selection = 0,
    result = null,
    pace = 'suggested',
    last = '',
    flipDirection = 0
  const piece = () => designs[index]
  const heading = (s) => el('h2', 'script', s)
  const small = (s) => el('p', 'detail', s)
  const tag = (s) => el('p', 'smallcaps', s)
  const link = (text, action, cls = 'textile') => button(text, action, cls)
  const call = (text, action) => button(text, action, 'textile solid')
  const key = (node, id) => Object.assign(node, { id })
  const stack = (...children) => group('seam', ...children)
  const pressed = (node, on) => {
    node.setAttribute('aria-pressed', String(on))
    return node
  }
  const arrow = (side, label, go) => {
    const b = link('', go, 'turn')
    b.setAttribute('aria-label', label)
    b.append(mark(side))
    return b
  }
  function back() {
    const target = view === 'studio' ? 'studio' : 'album'
    result = null
    view = ''
    home.querySelector('.loom').append(music)
    root.hidden = true
    root.replaceChildren()
    home.hidden = false
    document.getElementById(target).focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  async function show(next, at) {
    if (!view) {
      await ready()
      const saved = designs.findIndex((p) => p.id === (state.watch.design || state.prefs.hoop))
      index = Math.max(0, saved)
      selection = index
      pace = state.prefs.pace || 'suggested'
    }
    if (next === 'studio') {
      if (state.watch.design)
        index = Math.max(
          0,
          designs.findIndex((p) => p.id === state.watch.design),
        )
      else if (at != null) {
        index = at
        result = null
        pace = 'suggested'
      }
    }
    if (next === 'collection') selection = at ?? index
    if (next !== 'studio') result = null
    view = next
    home.hidden = true
    root.hidden = false
    render()
    root.querySelector('[aria-current]')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  function render() {
    if (!view) return
    if (state.watch.activity) {
      result = null
      const live = designs.findIndex((p) => p.id === state.watch.design)
      if (live >= 0) index = live
    } else if (result) result = state.entries.find((r) => r.id === result.id) || null
    const focused = root.contains(document.activeElement) ? document.activeElement.id : ''
    const nav = group('binding', key(link(tr('Loom'), back, 'return'), 'toLoom'))
    nav.firstChild.prepend(mark('left'))
    for (const [id, name, icon] of [
      ['studio', tr('Studio'), 'hoop'],
      ['weeks', tr('Weeks'), 'album'],
      ['goals', tr('Goals'), 'check'],
      ['collection', tr('Collection'), 'spool'],
    ]) {
      const b = key(
        link(name, () => show(id), 'tab'),
        'view-' + id,
      )
      if (view === id) b.setAttribute('aria-current', 'page')
      b.prepend(mark(icon))
      nav.append(b)
    }
    nav.append(music)
    root.dataset.view = view
    root.replaceChildren(nav, view === 'studio' ? workspace() : book())
    if (!canWrite()) root.append(small(tr('View only · Connect to your Mac and enable editing to save.')))
    last = ''
    draw()
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true })
  }
  function pattern(step) {
    if (state.watch.design) return
    index = (index + step + designs.length) % designs.length
    pace = 'suggested'
    result = null
    render()
  }
  function paceOptions() {
    return [
      {
        name: tr('Suggested · ') + piece().minutes + tr(' min'),
        focus: piece().minutes,
        rounds: 1,
        rest: 0,
        id: 'suggested',
      },
      { name: tr('20 sec · Quick reset'), focus: 1 / 3, rounds: 1, rest: 0, id: 'reset' },
      ...[1, 5, 10, 15, 25, 45, 60].map((focus) => ({
        name: focus + tr(' min'),
        focus,
        rounds: 1,
        rest: 0,
        id: String(focus),
      })),
      ...rhythms.map((r, i) => ({
        ...r,
        id: 'r' + i,
        name:
          tr(r.name) +
          ' · ' +
          r.focus +
          tr('m × ') +
          r.rounds +
          (r.rounds > 1 ? ' / ' + r.rest + tr('m rest') : ''),
      })),
    ]
  }
  const getPace = () => paceOptions().find((p) => p.id === pace) || paceOptions()[0]
  function begin() {
    if (state.watch.activity) return
    const { focus, rest, rounds } = getPace()
    const watch = {
      activity: state.active,
      date: localDate(),
      start: Date.now(),
      ms: 0,
      focus,
      rest,
      rounds,
      design: piece().id,
    }
    return save(
      [
        timerSetting(state.watch, 'hoop', watch.design),
        timerSetting(state.watch, 'pace', pace),
        tick(state.watch, watch),
      ],
      {
        message: '',
        week: monday(watch.date),
        after: () => {
          if (state.watch.start !== watch.start)
            ui.warn(tr('The timer changed in another window. Check the current session.'))
        },
      },
    )
  }
  function hold(review) {
    const t = state.watch
    if (!t.activity) return
    if (!t.start && review) return ui.timerReview()
    const next = t.start ? { ...t, start: null, ms: elapsed(t) } : { ...t, start: Date.now() }
    return save(tick(t, next), { message: '', after: review ? ui.timerReview : null })
  }
  function spoolPicker() {
    const groupNode = group('bobbin-row')
    const pool = state.threads.slice(0, 3)
    if (!pool.includes(active())) pool[2] = active()
    for (const thread of pool) {
      const b = pressed(
        link('', () => save(setting('active', thread.id), { message: '' }), 'bobbin'),
        thread.id === state.active,
      )
      const c = canvas(251, 120)
      spool(c.getContext('2d'), thread, state.pal, thread.id === state.active, true)
      b.append(c, el('span', '', thread.name))
      b.title = thread.name
      b.disabled = !canWrite()
      groupNode.append(b)
    }
    if (state.threads.length > 3) {
      const more = link(
        '•••',
        () => {
          const list = group('rows')
          for (const thread of state.threads) {
            const b = button(thread.name, () => save(setting('active', thread.id), { message: '' }))
            b.prepend(ui.chip(thread))
            b.firstChild.style.width = '46px'
            list.append(b)
          }
          ui.open(tr('Choose a thread'), list)
        },
        'more',
      )
      more.setAttribute('aria-label', tr('All threads'))
      more.disabled = !canWrite()
      groupNode.append(more)
    }
    return group('bobbin-list', tag(tr('Thread')), groupNode)
  }
  function timerDigits() {
    const c = key(canvas(262, 86), 'countdown')
    c.setAttribute('role', 'timer')
    return c
  }
  function workspace() {
    const w = state.watch,
      timed = !!w.activity,
      p = piece(),
      info = progress(p, state.collection)
    const hoop = key(canvas(760, 760), 'hoop')
    hoop.setAttribute('role', 'img')
    const title =
      w.design || result
        ? heading(p.name)
        : stack(
            key(
              arrow('left', tr('Previous design'), () => pattern(-1)),
              'designPrev',
            ),
            heading(p.name),
            key(
              arrow('right', tr('Next design'), () => pattern(1)),
              'designNext',
            ),
          )
    const contents = group(
      'letter',
      tag(
        result
          ? tr('In your album')
          : timed
            ? tr('Focus studio')
            : tr('Design ') + String(index + 1).padStart(2, '0') + ' / 09',
      ),
      title,
    )
    if (result) {
      contents.append(
        el('strong', 'digits', duration(result.seconds)),
        small(tr('Saved to ') + ui.findThread(result.activity).name),
        achievement(info),
        call(tr('Open collection'), () => show('collection', index)),
        link(tr('Another session'), () => {
          result = null
          render()
        }),
        link(tr('See this week'), () => show('weeks'), 'woven-link'),
      )
    } else if (!timed) {
      const hint = key(small(info.hint), 'invitation')
      const select = key(
        ui.pick(
          paceOptions().map((p) => [p.id, p.name]),
          getPace().id,
        ),
        'tempo',
      )
      select.setAttribute('aria-label', tr('Focus length and rounds'))
      select.onchange = () => {
        pace = select.value
        draw()
      }
      const start = key(call(tr('Start focus'), begin), 'begin')
      start.disabled = !canWrite()
      contents.append(
        hint,
        spoolPicker(),
        select,
        timerDigits(),
        start,
        link(tr('Explore all designs'), () => show('collection', index), 'woven-link'),
      )
    } else {
      const action = key(
        call('', () => hold(false)),
        'pauseFocus',
      )
      const review = key(
        link(tr('Review & save'), () => hold(true)),
        'reviewFocus',
      )
      action.disabled = review.disabled = !canWrite()
      contents.append(
        small(
          w.design
            ? w.focus === 1 / 3
              ? tr('Rest your eyes on something in the distance.')
              : info.hint
            : tr('An existing timer is open. Attach this design to count its saved time in your collection.'),
        ),
        group('timing', ui.chip(active()), el('strong', '', active().name)),
        key(tag(''), 'phase'),
        timerDigits(),
        key(small(''), 'completed'),
        action,
        review,
      )
      if (!w.design) {
        const attach = link(
          tr('Attach design'),
          () =>
            save([timerSetting(w, 'hoop', p.id), tick(w, { ...w, design: p.id })], {
              message: '',
              after: () => {
                if (state.watch.design !== p.id)
                  ui.warn(tr('Another window changed the timer. Check the current session.'))
              },
            }),
          'woven-link',
        )
        attach.disabled = !canWrite()
        contents.append(attach)
      }
    }
    return group('workspace', group('roundel', hoop), group('slip', contents))
  }
  function draw() {
    if (view !== 'studio') return
    const w = state.watch,
      p = piece(),
      live = !!w.activity,
      stage = measure(w)
    const seconds = Math.floor(stage.ms / 1000)
    const value = live ? (w.focus ? stage.remaining : seconds) : getPace().focus * 60
    const ratio = live ? Math.min(1, stage.ms / 60000 / (w.focus ? w.focus * w.rounds : p.minutes)) : 1
    const signature = [
      index,
      seconds,
      stage.remaining,
      stage.done,
      stage.index,
      value,
      stage.resting,
      w.revision,
    ].join('/')
    if (last === signature) return
    last = signature
    const hoop = root.querySelector('#hoop')
    const ink = palettes[state.pal].colors[active().shade]
    sew(hoop, p, ratio, ink, live)
    hoop.setAttribute(
      'aria-label',
      p.name + (live ? ' · ' + Math.floor(ratio * 100) + tr('% stitched') : tr(' embroidery')),
    )
    if (result) return
    const countdown = root.querySelector('#countdown')
    const ctx = countdown.getContext('2d')
    ctx.clearRect(0, 0, countdown.width, countdown.height)
    stitchedDigits(ctx, value, 131, 43)
    countdown.setAttribute('aria-label', digits(value))
    if (!live) {
      root.querySelector('#invitation').textContent =
        pace === 'reset'
          ? tr('Rest your eyes on something in the distance.')
          : progress(p, state.collection).hint
      return
    }
    const phase = stage.done
      ? tr('Finished')
      : !w.start
        ? tr('Paused')
        : stage.resting
          ? tr('Rest')
          : tr('Focus')
    root.querySelector('#phase').textContent =
      phase + (w.focus && w.rounds > 1 ? ' · ' + (stage.index + 1) + ' / ' + w.rounds : '')
    root.querySelector('#completed').textContent =
      duration(seconds) +
      tr(' focused') +
      (w.focus ? ' · ' + Math.floor(ratio * 100) + tr('% sewn') : tr(' · Open timer'))
    const holdButton = root.querySelector('#pauseFocus')
    holdButton.hidden = !!stage.done
    holdButton.textContent = w.start ? tr('Pause') : tr('Resume')
    root.querySelector('#reviewFocus').classList.toggle('solid', !!stage.done)
  }
  function saved(row, design) {
    if (view !== 'studio') return
    index = Math.max(
      0,
      designs.findIndex((p) => p.id === design),
    )
    result = row
    render()
  }
  function achievement(info) {
    const marks = group('rosettes')
    marks.setAttribute('aria-label', info.count + tr(' of 3 stars'))
    for (let n = 0; n < 3; n++) marks.append(el('span', n < info.count ? 'won' : '', '✦'))
    return group(
      'achievement',
      marks,
      small(
        duration(info.seconds) +
          tr(' saved · ') +
          (info.count === 3
            ? tr('All stars earned')
            : duration(info.target - info.seconds) + tr(' to next star')),
      ),
    )
  }
  function book() {
    const left = group('leaf verso'),
      right = group('leaf recto')
    if (view === 'collection') collection(left, right)
    else {
      const prev = key(
        arrow('left', tr('Earlier week'), () => turn(-7)),
        'earlier',
      )
      const next = key(
        arrow('right', tr('Later week'), () => turn(7)),
        'later',
      )
      prev.disabled = !dateOK(shift(state.week, -7))
      next.disabled = !dateOK(shift(state.week, 13))
      left.append(
        tag(view === 'weeks' ? (state.sample ? tr('Sample week') : tr('Week album')) : tr('Weekly plan')),
        stack(prev, heading(range(state.week, true)), next),
      )
      if (view === 'weeks') weeks(left, right)
      else goals(left, right)
    }
    const spread = group('spread', group('folio first', left), group('folio second', right))
    if (flipDirection) spread.classList.add(flipDirection > 0 ? 'forward' : 'backward')
    flipDirection = 0
    return spread
  }
  function turn(days) {
    flipDirection = days
    return ui.refresh(shift(state.week, days))
  }
  function weeks(left, right) {
    const graph = group('tapestry'),
      h = heights(state.days)
    state.days.forEach((day, i) => {
      const width = xGrid[i + 1] - xGrid[i]
      const c = canvas(width, 488)
      const ctx = c.getContext('2d')
      ctx.translate(-xGrid[i], -292)
      drawDay(ctx, day, i, h[i], state.threads, state.pal)
      const b = link('', () => ui.dayView(i), 'swatch-day')
      b.setAttribute('aria-label', weekdays[i] + ' · ' + duration(day.seconds))
      b.append(c, el('span', '', weekdays[i]))
      graph.append(b)
    })
    left.append(graph, link(tr('Browse saved weeks'), studio.archive, 'woven-link'))
    const rows = state.days.flatMap((d) => d.entries)
    const logged = sum(rows)
    const entries = state.threads
      .map((t) => ({ ...t, seconds: sum(rows.filter((r) => r.activity === t.id)) }))
      .filter((t) => t.seconds)
      .sort((a, b) => b.seconds - a.seconds)
    const comparison = logged - state.previous
    right.append(tag(state.sample ? tr('Sample totals') : tr('Time stitched')), heading(duration(logged)))
    if (!logged) {
      const image = medallion(designs[3])
      image.className = 'miniature'
      const add = call(tr('Log time'), () =>
        ui.entryView(state.week === monday(localDate()) ? localDate() : state.week),
      )
      add.disabled = !canWrite()
      right.append(
        image,
        small(tr('No saved stitches this week. Pick a day or begin a new log.')),
        stack(
          add,
          link(tr('This week'), () => ui.refresh(monday(localDate()))),
        ),
      )
      return
    }
    const counts = group('inventory')
    for (const t of entries.slice(0, 5)) {
      counts.append(group('tally', ui.chip(t), el('span', '', t.name), el('strong', '', duration(t.seconds))))
    }
    const note = state.sample
      ? tr('Sample only · Your album starts with a saved stitch.')
      : state.previous
        ? comparison
          ? duration(Math.abs(comparison)) +
            (comparison > 0 ? tr(' more') : tr(' less')) +
            tr(' than last week')
          : tr('Same total as last week')
        : tr('No stitches in the previous week.')
    const extra = entries.length > 5 ? ' + ' + (entries.length - 5) + tr(' more in Summary.') : ''
    right.append(
      counts,
      small(note + extra),
      stack(link(tr('Summary'), ui.summaryView), call(tr('Print week'), ui.exportView)),
    )
  }
  function goals(left, right) {
    if (!state.budgets.length) {
      const sample = medallion(designs[7])
      sample.className = 'miniature'
      left.append(sample, small(tr('Choose a weekly pattern or set minutes by day. Only saved time counts.')))
    } else {
      const bars = group('inventory')
      for (const plan of state.budgets.slice(0, 4)) {
        const actual = sum(state.entries.filter((r) => r.activity === plan.activity))
        const goal = total(plan.minutes) * 60
        const t = ui.findThread(plan.activity)
        const swatch = ui.chip(t)
        const c = canvas(1710, 65)
        const ctx = c.getContext('2d')
        ctx.fillStyle = ctx.createPattern(swatch, 'repeat-x')
        ctx.fillRect(0, 0, c.width * Math.min(1, actual / goal), 65)
        bars.append(
          group(
            'allocation',
            group(
              'tally',
              el('span', '', t.name),
              el('strong', '', duration(actual) + ' / ' + duration(goal)),
            ),
            group('track', c),
          ),
        )
      }
      if (state.budgets.length > 4)
        bars.append(small('+' + (state.budgets.length - 4) + tr(' in the planner')))
      left.append(bars)
    }
    left.append(stack(call(tr('Week planner'), studio.planOverview), link(tr('Next week'), studio.nextWeek)))
    const patches = hemPatches(state.week, state.entries, state.budgets)
    const grid = group('trophy-grid'),
      blurb = small(tr('Select a patch to see how to earn it.'))
    const amount = patches.filter((p) => p.earned).length
    const inspect = (patch, b) => {
      for (const node of grid.children) pressed(node, node === b)
      blurb.textContent = patch.name + ' · ' + patch.progress + '/' + patch.target + ' · ' + patch.description
    }
    patches.forEach((patch) => {
      const b = link('', () => inspect(patch, b), 'trophy')
      b.classList.toggle('faded', !patch.earned)
      b.setAttribute('aria-label', patch.name)
      b.append(ui.chip(patch, patch.tile))
      grid.append(b)
      if (patch.tile === studio.selectedPatch()?.tile) inspect(patch, b)
    })
    right.append(
      tag(tr('Hem patches')),
      heading(amount + tr(' of 8 earned')),
      grid,
      blurb,
      call(amount ? tr('Pin a patch') : tr('Explore patches'), studio.patchBook),
    )
  }
  function collection(left, right) {
    const p = designs[selection],
      info = progress(p, state.collection)
    const gallery = group('design-grid')
    let earned = 0
    for (const piece of designs) {
      const status = progress(piece, state.collection)
      earned += status.count
      const b = key(
        pressed(
          link(
            '',
            () => {
              selection = piece.index
              render()
            },
            'design',
          ),
          selection === piece.index,
        ),
        'piece-' + piece.id,
      )
      b.setAttribute('aria-label', piece.name + ' · ' + status.count + tr(' stars'))
      b.title = piece.name
      b.append(medallion(piece), el('span', '', status.count ? '✦'.repeat(status.count) : ''))
      gallery.append(b)
    }
    const cover = medallion(p)
    cover.className = 'miniature'
    left.append(tag(tr('All weeks · ') + earned + tr(' / 27 stars')), heading(tr('The collection')), gallery)
    const choose = call(
      state.watch.design
        ? tr('Return to timer')
        : state.watch.activity
          ? tr('Use this design')
          : tr('Stitch this design'),
      () => show('studio', selection),
    )
    right.append(
      tag(tr('Design ') + String(selection + 1).padStart(2, '0') + ' / 09'),
      heading(p.name),
      cover,
      small(info.hint),
      achievement(info),
      stack(
        choose,
        info.count ? link(tr('Postcard'), () => print(p, info.count)) : link(tr('How to earn'), guide),
      ),
    )
  }
  function guide() {
    ui.open(
      tr('Collecting stars'),
      ui.desc(
        tr(
          'Start focus in Studio and save your time. Short sessions add up across weeks. Editing or deleting a saved stitch also updates the collection.',
        ),
      ),
      ui.desc(
        tr(
          'Reach the suggested duration for one star, three times that for two, and six times for all three. A first star unlocks a printable postcard. Each star opens a new prompt until you reach the last.',
        ),
      ),
      group(
        'rows',
        ...designs.map((p) => {
          const c = medallion(p)
          c.style.width = '52px'
          const b = button(
            '',
            () => {
              selection = p.index
              ui.close()
              render()
            },
            'row',
          )
          b.append(
            c,
            el('span', '', p.name),
            el('strong', '', [1, 3, 6].map((n) => p.minutes * n).join(' / ') + tr(' min')),
          )
          return b
        }),
      ),
    )
  }
  function print(p, count) {
    const card = postcard(p, count)
    card.className = 'print'
    const image = new Image()
    image.alt = p.name + tr(' studio postcard')
    image.src = card.toDataURL('image/png')
    image.className = 'print'
    image.onerror = () => image.replaceWith(card)
    const download = ui.mainButton(tr('Export postcard'), async () => {
      download.disabled = true
      try {
        const res = await cove.media.export({ name: 'Seven-Threads-' + p.id + '.png', dataUrl: image.src })
        if (!res.downloaded) return ui.warn(tr('Export canceled.'))
        ui.close()
        ui.announce(tr('Export started.'))
      } catch {
        ui.warn(
          tr(
            'Export not confirmed. Allow file saving in this app’s Cove permissions or use the image menu to save a copy.',
          ),
        )
      } finally {
        download.disabled = false
      }
    })
    ui.open(
      tr('Studio postcard'),
      image,
      ui.desc(
        tr('900 × 996 PNG · Just the design and earned stars. Your activity, notes and times stay private.'),
      ),
      ui.supports('media.export') ? download : ui.desc(tr('Use the image menu to save a copy.')),
    )
  }
  document.addEventListener('keydown', (event) => {
    if (
      root.hidden ||
      ui.sheet.open ||
      state.busy ||
      event.target.closest('input,select,textarea,.choose-value,dialog') ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    )
      return
    const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (event.key === 'Escape') back()
    else if (delta) {
      event.preventDefault()
      if (view === 'studio') pattern(delta)
      else if (view === 'collection') {
        selection = (selection + delta + 9) % 9
        render()
        document.getElementById('piece-' + designs[selection].id)?.focus({ preventScroll: true })
      } else root.querySelector(delta < 0 ? '#earlier' : '#later').click()
    }
  })
  return { show, render, tick: draw, saved, isStudio: () => view === 'studio' }
}
