import { tr, t4, minuteSuffix } from './locale.js'
import { ribbon, bobbin } from './sampler.js'
import {
  shades,
  shift,
  monday,
  weekdays,
  daysOf,
  sum,
  localDate,
  labelDate,
  range,
  dateOK,
  duration,
  dates,
  digits,
} from './core.js'
import { budgetsFor, writeBudget, tick, setting, timerSetting } from './store.js'
import {
  measure,
  patterns,
  rhythms,
  hemPatches,
  minutesFor,
  total,
  distribute,
  planPrompt,
  parsePlan,
  adjustment,
  validMinutes,
} from './atelier.js'
import { canvas, drawDay, xGrid } from './loom.js'

const dayCount = (n) => n + (n === 1 ? tr(' day') : tr(' days'))

export function makeStudio(ui, sampler) {
  const {
    state,
    active,
    findThread,
    open,
    close,
    button,
    group,
    mainButton,
    desc,
    mark,
    el,
    chip,
    label,
    number,
    toggle,
    threadSelect,
    actions,
    pair,
    save,
    refresh,
    warn,
    area,
    pick,
    canWrite,
    supports,
    sheet,
    announce,
    entryView,
    dayView,
    summaryView,
    timerReview,
  } = ui

  function row(title, subtitle, thread, go) {
    const item = button('', go, 'row project')
    const copy = el('span', '', title)
    copy.append(el('small', '', subtitle))
    item.append(chip(thread), copy, mark('right'))
    return item
  }
  function grid(values, thread, sample) {
    const max = Math.max(1, ...values)
    return group(
      'woven',
      ...values.map((n, i) => {
        const scale = group('mini-bar')
        if (n) {
          const c = ribbon(thread, state.pal, 1, sample, true)
          c.style.height = Math.max(10, (n / max) * 100) + '%'
          scale.append(c)
        }
        return group('mini-day', scale, el('strong', '', weekdays[i]), el('small', '', n + minuteSuffix()))
      }),
    )
  }
  function focusList() {
    if (state.watch.activity) return timerReview()
    const saved = state.prefs.rhythm ? JSON.parse(state.prefs.rhythm) : null
    const thread = active()
    const list = group('rows')
    for (const [i, p] of rhythms.entries()) {
      const b = row(
        tr(p.name),
        p.focus + tr(' min × ') + p.rounds + (p.rounds > 1 ? ' · ' + p.rest + tr(' min breaks') : ''),
        state.threads[i % 5],
        () => focusEdit(p, thread.id),
      )
      list.append(b)
    }
    open(
      tr('Focus rhythms'),
      desc(
        tr('Choose a pace for ') +
          thread.name +
          tr('. The clock counts down each round. Only focus minutes go into your blanket.'),
      ),
      saved && mainButton(tr('Repeat last rhythm'), () => focusEdit(saved, findThread(saved.activity).id)),
      actions(
        button(tr('Custom rhythm'), () => focusEdit(rhythms[2], thread.id)),
        button(tr('Log by hand'), () => entryView(localDate())),
      ),
      list,
    )
  }
  function focusEdit(pattern, activity) {
    const thread = threadSelect(activity)
    const focus = number(pattern.focus, 1, 240),
      rest = number(pattern.rest, 0, 60),
      rounds = number(pattern.rounds, 1, 12)
    const sequence = group('sequence'),
      summary = desc('')
    function update() {
      sequence.replaceChildren()
      if (![focus, rest, rounds].every((n) => n.checkValidity())) {
        summary.textContent = tr('Check the duration of each round.')
        return
      }
      const count = Number(rounds.value)
      const minutes = count * Number(focus.value)
      const pause = Number(rest.value) * (count - 1)
      for (let i = 0; i < count; i++) {
        const sample = chip(findThread(thread.value))
        sample.style.flex = focus.value + ' 1 0'
        sequence.append(sample)
        if (i < count - 1 && pause) {
          const gap = el('span')
          gap.style.flex = rest.value + ' 1 0'
          sequence.append(gap)
        }
      }
      summary.textContent =
        duration(minutes * 60) +
        tr(' focus · ') +
        duration(pause * 60) +
        tr(' breaks · ') +
        duration((minutes + pause) * 60) +
        tr(' elapsed')
    }
    for (const c of [thread, focus, rest, rounds]) c.oninput = update
    update()
    const start = mainButton(tr('Start rhythm'), async () => {
      if (state.watch.activity) return warn(tr('Finish the current timer first.'))
      if (![focus, rest, rounds].every((n) => n.checkValidity()) || +focus.value * +rounds.value > 1440)
        return warn(
          tr('Use 1–240 minutes, 0–60 minute breaks and 1–12 rounds. Keep focus time within a day.'),
        )
      const rhythm = {
        name: pattern.name,
        hint: pattern.hint,
        activity: thread.value,
        focus: +focus.value,
        rounds: +rounds.value,
        rest: +rest.value,
      }
      const watch = { ...rhythm, date: localDate(), start: Date.now(), ms: 0 }
      // The revision check protects the timer even when another surface starts first.
      const command = tick(state.watch, watch)
      await save([timerSetting(state.watch, 'rhythm', JSON.stringify(rhythm)), command], {
        week: monday(watch.date),
        message: '',
        after: () =>
          announce(
            state.watch.start === watch.start
              ? tr('Rhythm started. Tap the clock for details.')
              : tr('Another timer changed. Check the clock.'),
          ),
      })
    })
    start.disabled = !canWrite()
    open(
      tr(pattern.name),
      desc(tr(pattern.hint)),
      sequence,
      summary,
      label(tr('Thread'), thread),
      pair(label(tr('Focus minutes'), focus), label(tr('Break minutes'), rest), label(tr('Rounds'), rounds)),
      desc(
        tr(
          'Rounds advance automatically, even with the app closed. The clock stops at the end. Review the time before saving.',
        ),
      ),
      actions(button(tr('All rhythms'), focusList), start),
    )
  }
  function focusStatus() {
    const w = state.watch
    const stage = measure(w)
    if (!w.focus) return ''
    return stage.done
      ? tr('Finished · Review ') + duration(stage.ms / 1000)
      : (stage.resting ? tr('Break') : tr('Focus')) +
          ' ' +
          (stage.index + 1) +
          tr(' of ') +
          w.rounds +
          ' · ' +
          digits(stage.remaining)
  }
  function budgetStrip(activity, goal, logged) {
    const m = group('meter')
    const strip = ribbon(activity, state.pal, logged / goal)
    m.append(strip)
    return m
  }
  function planOverview() {
    const week = state.week
    const list = group('rows')
    for (const saved of state.budgets) {
      const activity = findThread(saved.activity)
      const amount = total(saved.minutes) * 60
      const logged = sum(state.entries.filter((r) => r.activity === saved.activity))
      const delta = amount - logged
      const item = row(
        activity.name,
        duration(logged) +
          tr(' of ') +
          duration(amount) +
          ' · ' +
          (delta > 0
            ? duration(delta) + tr(' left')
            : delta < 0
              ? duration(-delta) + tr(' over')
              : tr('On target')),
        activity,
        () => editBudget(week, activity.id, saved.minutes),
      )
      item.querySelector('span').append(budgetStrip(activity, amount, logged))
      list.append(item)
    }
    const past = async () => {
      const saved = await budgetsFor(cove.sql, shift(week, -7))
      if (!saved.length) return warn(tr('No plans from the previous week. Pick a weekly pattern to start.'))
      open(
        tr('Reuse a plan'),
        desc(tr('Choose a thread to bring forward for ') + range(week, true) + '.'),
        group(
          'rows',
          ...saved.map((b) => {
            const a = findThread(b.activity)
            return row(a.name, duration(total(b.minutes) * 60), a, () => editBudget(week, a.id, b.minutes))
          }),
        ),
      )
    }
    open(
      tr('Week planner'),
      sampler.plan(
        state,
        list,
        group(
          'tool-rack',
          mainButton(tr('Weekly patterns'), () => patternBook(week)),
          button(tr('Set minutes'), () => editBudget(week, state.active)),
          button(tr('Reuse last week'), past),
          button(tr('Plan next week'), nextWeek),
          button(tr('Week archive'), archive),
        ),
      ),
    )
  }
  function forDay(date) {
    const day = dates(state.week).indexOf(date)
    const planned = state.budgets.filter((b) => b.minutes[day] > 0)
    if (!planned.length) return null
    return group(
      'rows',
      el('h3', '', date === localDate() ? tr('Today’s plan') : tr('Daily plan')),
      ...planned.map((p) => {
        const a = findThread(p.activity)
        const left =
          p.minutes[day] * 60 - sum(state.entries.filter((e) => e.date === date && e.activity === a.id))
        const timer = left > 0 && date === localDate() && !state.watch.activity && canWrite()
        return row(
          a.name,
          duration(p.minutes[day] * 60) +
            tr(' planned · ') +
            (left > 0 ? duration(left) + tr(' left') : tr('Complete')) +
            (timer ? tr(' · Start focus') : ''),
          a,
          () =>
            timer
              ? focusEdit(
                  {
                    name: 'Daily plan',
                    hint: 'Take one timed section of your plan. Adjust the length as needed.',
                    focus: Math.min(60, Math.ceil(left / 60)),
                    rest: 0,
                    rounds: 1,
                  },
                  a.id,
                )
              : editBudget(state.week, a.id, p.minutes),
        )
      }),
    )
  }
  function patternBook(week, index = 0) {
    const pattern = patterns[index]
    const rows = group('rows pattern-list')
    const tileFor = (p, i) => {
      const tiles = shades[findThread(p.activity).shade].patterns
      return tiles[i % tiles.length]
    }
    for (const [i, p] of patterns.entries()) {
      const item = row(
        tr(p.name),
        duration(total(p.minutes) * 60) + ' · ' + dayCount(p.minutes.filter(Boolean).length),
        findThread(p.activity),
        () => patternBook(week, i),
      )
      item.querySelector('canvas').replaceWith(chip(findThread(p.activity), tileFor(p, i)))
      item.setAttribute('aria-pressed', String(index === i))
      rows.append(item)
    }
    open(
      tr('Weekly patterns'),
      sampler.layout(
        group(
          'pattern-book',
          group(
            'pattern-preview',
            bobbin(findThread(pattern.activity), state.pal, true),
            el('h3', 'script-name', tr(pattern.name)),
            desc(tr(pattern.hint)),
            grid(pattern.minutes, findThread(pattern.activity), tileFor(pattern, index)),
            actions(
              button(tr('All plans'), planOverview),
              mainButton(tr('Use pattern'), () =>
                editBudget(week, pattern.activity, pattern.minutes, pattern.name),
              ),
            ),
          ),
          rows,
        ),
        'patterns',
      ),
    )
  }
  async function editBudget(week, id, proposed, origin = tr('Daily minutes'), stillValid = () => sheet.open) {
    if (!dateOK(week) || !dateOK(shift(week, 6))) return warn(tr('Choose a week in range.'))
    const saved = await budgetsFor(cove.sql, week)
    if (!stillValid()) return
    const savedFor = (activity) => saved.find((t) => t.activity === activity)?.minutes
    const activity = threadSelect(id)
    const controls = (proposed || savedFor(id) || Array(7).fill(0)).map((n) => number(n, 0, 1440))
    const summary = el('p', 'key'),
      holder = group(''),
      warning = desc('')
    const values = () => controls.map((c) => Number(c.value))
    const firstPlan = () =>
      week === state.week &&
      week === monday(localDate()) &&
      !state.entries.length &&
      !saved.length &&
      !state.watch.activity
    const update = () => {
      const v = values()
      const old = savedFor(activity.value)
      summary.textContent = validMinutes(v)
        ? duration(total(v) * 60) + tr(' planned')
        : tr('Check the daily minutes')
      const chosen = patterns.findIndex((p) => p.name === origin)
      const thread = findThread(activity.value)
      const tiles = shades[thread.shade].patterns
      holder.replaceChildren(
        grid(
          validMinutes(v) ? v : Array(7).fill(0),
          thread,
          chosen >= 0 ? tiles[chosen % tiles.length] : undefined,
        ),
      )
      warning.textContent = old
        ? tr('Saving replaces the existing ') +
          duration(total(old) * 60) +
          tr(' plan for this thread. Use zeroes to clear it.')
        : firstPlan()
          ? tr('Edit the minutes for each day. Saving selects this thread on the loom.')
          : tr('Choose a thread and edit the minutes for each day.')
    }
    controls.forEach((c) => (c.oninput = update))
    activity.onchange = update
    update()
    const apply = mainButton(tr('Save plan'), async () => {
      if (!controls.every((c) => c.checkValidity()) || !validMinutes(values()))
        return warn(tr('Use whole minutes from 0 to 1,440 for each day.'))
      if (!total(values()) && !savedFor(activity.value))
        return warn(tr('Add at least one minute to this plan.'))
      const current = (await budgetsFor(cove.sql, week)).find((b) => b.activity === activity.value)?.minutes
      if (JSON.stringify(current) !== JSON.stringify(savedFor(activity.value)))
        return warn(tr('This plan changed elsewhere. Reopen the week before saving.'))
      const changes = [writeBudget(week, activity.value, values()), setting('sample', 'off')]
      if (firstPlan()) changes.push(setting('active', activity.value))
      await save(changes, {
        week,
        after: planOverview,
        message: '',
      })
    })
    apply.disabled = !canWrite()
    open(
      tr(origin),
      sampler.layout(
        group(
          'budget-book',
          group('budget-head', el('strong', 'stitch-label', range(week, true)), summary),
          holder,
          group(
            'target-grid',
            ...controls.map((c, i) => label(weekdays[i] + ' · ' + Number(shift(week, i).slice(-2)), c)),
          ),
          group('budget-pick', label(tr('Thread'), activity), warning),
          actions(button(tr('Back'), planOverview), apply),
        ),
        'budget',
      ),
    )
  }
  async function archive() {
    const rows = await cove.sql.query(
      'SELECT date,SUM(seconds) AS seconds FROM stitches GROUP BY date ORDER BY date DESC LIMIT 140',
    )
    const weeks = [...new Set(rows.map((r) => monday(r.date)))].slice(0, 20)
    if (!weeks.length)
      return open(
        tr('Week archive'),
        desc(
          tr('Your first saved stitch opens the archive. Example time and plans stay out of your history.'),
        ),
        button(tr('Week planner'), planOverview),
      )
    const list = group('rows')
    for (const week of weeks) {
      const d = daysOf(week, rows)
      const chosen = week === state.week
      const item = row(
        range(week, true),
        duration(sum(d)) +
          ' · ' +
          dayCount(d.filter((x) => x.seconds).length) +
          (chosen ? tr(' · Open') : tr(' · Compare')),
        state.threads[weeks.indexOf(week) % 5],
        async () => {
          if (chosen) {
            close()
            return
          }
          await compare(week)
        },
      )
      list.append(item)
    }
    open(
      tr('Week archive'),
      desc(
        tr('Compare saved time with ') +
          range(state.week, true) +
          tr('. The archive shows the last 20 recorded weeks.'),
      ),
      list,
      button(tr('Week planner'), planOverview),
    )
  }
  async function compare(week) {
    const other = await cove.sql.query(
      'SELECT date,activity,SUM(seconds) AS seconds FROM stitches WHERE date>=? AND date<=? GROUP BY date,activity ORDER BY date,activity',
      [week, shift(week, 6)],
    )
    const days = [daysOf(state.week, state.entries), daysOf(week, other)]
    const max = Math.max(1, ...days.flat().map((d) => d.seconds))
    const graph = group('comparison')
    for (const [i, set] of days.entries()) {
      const cols = group('days')
      set.forEach((d, j) => {
        const node = group('mini-day')
        const holder = group('mini-bar')
        if (d.seconds) {
          const h = Math.max(9, Math.round((280 * d.seconds) / max))
          const c = canvas(xGrid[j + 1] - xGrid[j], h)
          const ctx = c.getContext('2d')
          ctx.translate(-xGrid[j], h - 776)
          drawDay(ctx, d, j, h, state.threads, state.pal)
          c.style.height = h / 2.8 + '%'
          holder.append(c)
        }
        node.append(holder, el('small', '', weekdays[j].slice(0, 2)))
        cols.append(node)
      })
      graph.append(
        group(
          'compare-week',
          el('strong', '', range(i ? week : state.week)),
          cols,
          el('h3', '', duration(sum(set))),
        ),
      )
    }
    const differences = group('rows')
    for (const a of state.threads) {
      const seconds = [state.entries, other].map((list) => sum(list.filter((r) => r.activity === a.id)))
      const gap = seconds[0] - seconds[1]
      if (seconds.some(Boolean))
        differences.append(
          group(
            'row',
            chip(a),
            el('span', '', a.name),
            el('strong', '', (gap > 0 ? '+' : gap < 0 ? '−' : '') + duration(Math.abs(gap))),
          ),
        )
    }
    open(
      tr('Compare weeks'),
      desc(tr('The selected week comes first. Both charts share a time scale.')),
      graph,
      desc(tr('Change from ') + range(week, true) + tr(' to ') + range(state.week, true)),
      differences,
      actions(
        button(tr('Back'), archive),
        mainButton(tr('Open week'), async () => {
          await refresh(week)
          close()
        }),
      ),
    )
  }

  let currentRequest = null
  function cancelGeneration() {
    if (!currentRequest) return
    const pending = currentRequest
    currentRequest = null
    pending.stop()
    if (supports('ai.cancel')) cove.ai.cancel().catch(() => {})
  }
  sheet.addEventListener('close', cancelGeneration)
  function nextWeek() {
    const week = state.week
    const target = shift(week, 7)
    if (!dateOK(shift(target, 6))) return warn(tr('Choose an earlier week.'))
    const selected = threadSelect(state.active)
    const historyPick = pick(
      [
        ['all', tr('All recorded time')],
        ['thread', tr('Selected thread only')],
        ['none', tr('No prior time')],
      ],
      'all',
    )
    const amount = number(150, 1, 10080)
    const strategy = pick(
      [
        ['steady', tr('Even sessions')],
        ['lighter', tr('Favor lighter days')],
        ['repeat', tr('Repeat busy days')],
      ],
      'lighter',
    )
    const availability = weekdays.map((name, i) => toggle(name, i < 5))
    const prompt = el('pre', 'proposal-text')
    const disclosure = el('details', 'prompt'),
      share = el('summary', '', tr('Review the exact request'))
    disclosure.append(share, prompt)
    const progress = desc('')
    progress.setAttribute('role', 'status')
    const form = el('fieldset', 'plan-fields')
    form.append(
      pair(label(tr('Thread'), selected), label(tr('Weekly minutes'), amount)),
      label(tr('Use prior totals'), historyPick),
      label(tr('Distribution'), strategy),
      el('strong', '', tr('Available days')),
      group('available', ...availability.map(([l]) => l)),
    )
    const previewGrid = group('forecast')
    const correction = group('plan-repair')
    correction.hidden = true
    function clearCorrection() {
      correction.hidden = true
      correction.replaceChildren()
      previewGrid.hidden = false
    }
    function suggestCorrection(proposal, options, activity) {
      const { original, scaled } = proposal
      const thread = findThread(activity)
      const used = total(original)
      const goal = options.amount
      const review = (v, title) =>
        editBudget(
          target,
          activity,
          v,
          title,
          () => sheet.open && correction.isConnected && !correction.hidden,
        )
      const heading = t4(
        'Cove suggested ' + used + ' minutes. Your target is ' + goal + ' minutes.',
        '模型建议 ' + used + ' 分钟，目标为 ' + goal + ' 分钟。',
        'Coveの提案は' + used + '分です。目標は' + goal + '分です。',
        'Cove의 제안은 ' + used + '분이에요. 목표는 ' + goal + '분이에요.',
      )
      const caption = el(
        'strong',
        'stitch-label',
        t4('Original suggestion', '原建议', '元の提案', '원래 제안'),
      )
      const revise = button(t4('Edit original', '编辑原建议', '元の提案を編集', '원래 제안 편집'), () =>
        review(original, tr('Review AI plan')),
      )
      progress.textContent = heading
      previewGrid.hidden = true
      correction.replaceChildren(caption, grid(original, thread))
      if (scaled) {
        const adjust = mainButton(
          t4(
            'Adjust to ' + goal + ' min',
            '调整至 ' + goal + ' 分钟',
            goal + '分に調整',
            goal + '분으로 조정',
          ),
          () =>
            review(
              scaled,
              t4('Review adjusted plan', '核对调整后的计划', '調整後のプランを確認', '조정한 계획 검토'),
            ),
        )
        correction.append(
          el(
            'strong',
            'stitch-label',
            t4(
              'Proportional split · Whole minutes',
              '按比例分配 · 整分钟',
              '比率を保って分単位で配分',
              '비율에 따라 분 단위로 배분',
            ),
          ),
          grid(scaled, thread),
          desc(
            t4(
              'Only the proposed days are used. You can edit either version before saving.',
              '只调整原建议中有安排的日期。两种方案都能编辑，保存前不会更改计划。',
              '提案にある日だけに配分します。どちらの案も保存前に編集できます。',
              '제안에 포함된 날짜에만 배분해요. 두 안 모두 저장하기 전에 편집할 수 있어요.',
            ),
          ),
          actions(revise, adjust),
        )
      } else {
        correction.append(
          desc(
            t4(
              'The proposed days cannot fit this target. Edit the original or build offline.',
              '原建议的日期不足以容纳目标时长。可编辑原建议，或使用离线生成。',
              '提案された日数では目標時間を収められません。元の提案を編集するか、オフラインで作成してください。',
              '제안된 날짜만으로는 목표 시간을 채울 수 없어요. 원래 제안을 편집하거나 오프라인에서 만들어 주세요.',
            ),
          ),
          revise,
        )
      }
      correction.hidden = false
      progress.scrollIntoView({ block: 'center' })
    }
    const options = () => ({
      week,
      amount: +amount.value,
      mode: strategy.value,
      enabled: availability.map(([, c]) => c.checked),
      history:
        historyPick.value === 'none'
          ? Array(7).fill(0)
          : minutesFor(week, state.entries, historyPick.value === 'all' ? null : selected.value),
    })
    function valid() {
      const settings = options()
      if (
        !amount.checkValidity() ||
        !settings.enabled.some(Boolean) ||
        settings.amount > settings.enabled.filter(Boolean).length * 1440
      ) {
        warn(tr('Choose available days and a whole number of minutes that fits them.'))
        return false
      }
      return settings
    }
    function preview() {
      clearCorrection()
      const o = options()
      prompt.textContent = o.enabled.some(Boolean) ? planPrompt(o) : tr('Choose at least one day.')
      const count = o.enabled.filter(Boolean).length
      previewGrid.replaceChildren()
      if (amount.validity.valid && count && o.amount <= count * 1440)
        previewGrid.append(
          el('strong', 'stitch-label', duration(o.amount * 60) + tr(' · Local preview')),
          grid(distribute(o.amount, o.enabled, o.history, o.mode), findThread(selected.value)),
        )
      else previewGrid.append(desc(tr('Choose at least one day and a valid number of minutes.')))
      share.textContent = tr('Review request · ') + total(o.history) + tr(' prior minutes')
      progress.textContent = ''
    }
    form.oninput = preview
    form.onchange = preview
    preview()
    const offline = mainButton(tr('Build offline'), () => {
      const o = valid()
      if (o)
        return editBudget(
          target,
          selected.value,
          distribute(o.amount, o.enabled, o.history, o.mode),
          tr('Review local plan'),
        )
    })
    const chat =
      supports('chat.addToDraft') &&
      button(tr('Plan in Chat'), () => {
        const o = valid()
        if (!o) return
        const draft = area(planPrompt(o), 9, 3500)
        const send = mainButton(tr('Add to Chat draft'), async () => {
          if (!draft.value.trim()) return warn(tr('Enter a request.'))
          if (send.disabled) return
          send.disabled = true
          try {
            const result = await cove.chat.addToDraft(draft.value)
            if (!result.ok) throw Error()
            state.chatTarget = draft.value.trim()===planPrompt(o).trim() ?
              { activity: selected.value, amount: o.amount, dates: dates(target).filter((_,i)=>o.enabled[i]) } : null
            close()
            announce(tr('Draft added. Send the reply back to Seven Threads to review the plan.'))
          } catch {
            warn(tr('Chat is unavailable. You can still use the offline planner.'))
          } finally {
            send.disabled = false
          }
        })
        open(
          tr('Plan in Chat'),
          desc(
            tr(
              'Review this draft before adding it to Chat. Choose Seven Threads on the reply, or paste the dated lines in Schedule and select Planned time.',
            ),
          ),
          label(tr('Editable request'), draft),
          actions(button(tr('Back'), nextWeek), send),
        )
      })
    const useAI = supports('ai.generate')
    const local = supports('ai.generateLocal')
    const model = pick(
      [
        ...(local ? [['local', tr('On this Mac only')]] : []),
        ...(useAI ? [['default', tr('Configured Cove model')]] : []),
      ],
      local ? 'local' : 'default',
    )
    const cancel = button(tr('Cancel generation'), cancelGeneration, 'danger')
    cancel.hidden = true
    function reset() {
      form.disabled = false
      offline.disabled = false
      if (chat) chat.disabled = false
      run.disabled = false
      model.disabled = false
      cancel.hidden = true
    }
    const run = button(tr('Generate with Cove'), async () => {
      const o = valid()
      if (!o || currentRequest) return
      const activity = selected.value
      const request = {
        stop() {
          reset()
          progress.textContent = tr('Generation canceled. The plan is unchanged.')
        },
      }
      clearCorrection()
      currentRequest = request
      form.disabled = true
      model.disabled = true
      run.disabled = true
      offline.disabled = true
      if (chat) chat.disabled = true
      cancel.hidden = false
      progress.textContent = tr('Waiting for Cove…')
      try {
        const text = await (model.value === 'local'
          ? cove.ai.generateLocal(planPrompt(o))
          : cove.ai.generate(planPrompt(o)))
        if (currentRequest !== request) return
        const values = parsePlan(text, o)
        if (!values) {
          const alternative = adjustment(text, o)
          if (alternative && sheet.open && form.isConnected)
            return suggestCorrection(alternative, o, activity)
          progress.textContent = tr(
            'The reply did not match the dates or total. Use Build offline to get an editable plan.',
          )
          return
        }
        if (sheet.open && form.isConnected)
          await editBudget(
            target,
            activity,
            values,
            tr('Review AI plan'),
            () => currentRequest === request && sheet.open && form.isConnected,
          )
      } catch {
        if (currentRequest === request)
          progress.textContent = tr(
            'No plan received. Check the model and permissions, or use Build offline.',
          )
      } finally {
        if (currentRequest === request) {
          currentRequest = null
          reset()
        }
      }
    })
    const ai = (useAI || local) && group('plan-ai', label(tr('Optional AI'), model), run, cancel)
    open(
      tr('Plan next week'),
      sampler.layout(
        group(
          'forecast-sheet',
          group('forecast-controls', el('strong', 'stitch-label', range(target, true)), form),
          group('forecast-output', previewGrid, actions(offline, chat), ai, progress, correction),
        ),
        'schedule',
      ),
      desc(
        tr(
          'Only these totals and planning choices are included when you ask Cove. No activity names, notes or source text.',
        ),
      ),
      disclosure,
    )
  }
  function selectedPatch() {
    const key = state.prefs['patch:' + state.week]
    if (!key) return
    return hemPatches(state.week, state.entries, state.budgets).find((p) => p.tile === key && p.earned)
  }
  function patchBook() {
    const week = state.week
    const patches = hemPatches(week, state.entries, state.budgets)
    const selected = selectedPatch()
    const list = group('patches')
    const assign = (tile) => save(setting('patch:' + week, tile), { message: '', after: ui.exportView })
    for (const patch of patches) {
      const current = selected?.tile === patch.tile
      const item = button('', () => assign(patch.tile), 'patch')
      item.setAttribute('aria-pressed', String(current))
      item.setAttribute('aria-label', tr('Pin ') + patch.name)
      item.disabled = !patch.earned || !canWrite()
      const status = patch.earned
        ? current
          ? tr('Pinned')
          : tr('Pin to print')
        : patch.progress + ' / ' + patch.target
      item.append(
        chip(patch, patch.tile),
        el('strong', '', patch.name),
        el('small', '', patch.description),
        el('span', 'patch-state', status),
      )
      if (!patch.earned) item.classList.add('locked')
      list.append(item)
    }
    open(
      tr('Hem patches'),
      desc(
        range(week, true) +
          ' · ' +
          patches.filter((p) => p.earned).length +
          tr(' of ') +
          patches.length +
          tr(' earned. Pin one to the foot of this week’s print. Only saved stitches count.'),
      ),
      list,
      selected && canWrite() && button(tr('Remove patch'), () => assign('')),
    )
  }
  return { focusList, focusStatus, planOverview, nextWeek, archive, forDay, patchBook, selectedPatch }
}
