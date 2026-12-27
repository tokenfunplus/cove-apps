import { tr, t4, badClock } from './locale.js'
import { monday, shift, dateOK, localDate, duration, range } from './core.js'
import { parseSchedule, tableText, minuteProposal } from './schedule.js'
import { clockText, readMinute, evaluateImport, groupTargets, validMinutes, total } from './atelier.js'
import { receipt, priorReceipt, matchLog, budgetsFor, writeBudget, add, uid, setting } from './store.js'

function deliveryFor(payload, table) {
  const format = table ? 'cove.browser-table/1' : 'cove.browser-selection/1'
  if (
    !payload ||
    payload.format !== format ||
    typeof payload.id !== 'string' ||
    !/^[\w-]{1,96}$/.test(payload.id)
  )
    return
  if (!table && (typeof payload.text !== 'string' || payload.text.length > 12000 || !payload.text.trim()))
    return
  const { text, skipped, truncated } = table ? tableText(payload) : { text: payload.text }
  return {
    id: payload.id,
    method: table ? 'acceptBrowserTable' : 'acceptBrowserSelection',
    table,
    text,
    skipped,
    truncated,
    domain: typeof payload.domain === 'string' ? payload.domain.slice(0, 180) : '',
    planned: true,
  }
}
export function importer(ui, studio) {
  const {
    state,
    sheet,
    supports,
    renderNotice,
    warn,
    announce,
    open,
    button,
    mainButton,
    desc,
    label,
    number,
    threadSelect,
    pick,
    pair,
    input,
    group,
    toggle,
    actions,
    active,
    save,
    area,
    canWrite,
    close,
    dateField,
    el,
  } = ui
  const queue = [],
    openIds = new Set(),
    activeReceipts = new Set(),
    acknowledged = new Set(),
    retry = new Map()
  async function acknowledge(item) {
    if (!item?.id || acknowledged.has(item.id)) return
    try {
      if (!supports('ui.' + item.method)) throw Error()
      const result = await cove.ui[item.method](item.id)
      if (!result?.ok) throw Error()
      acknowledged.add(item.id)
      retry.delete(item.id)
    } catch {
      retry.set(item.id, item)
      announce(tr('Already handled. Reopen the browser panel to retry acknowledgment.'))
    }
    renderNotice()
  }
  function advance() {
    if (state.pending || !queue.length) return
    state.pending = queue.shift()
    renderNotice()
    if (!sheet.open && !state.handoff && !state.busy) scheduleView(state.pending)
  }
  function finish(item) {
    if (!item) return
    if (state.pending === item) state.pending = null
    if (item.id) {
      openIds.delete(item.id)
      acknowledge({ id: item.id, method: item.method })
    }
    renderNotice()
    advance()
  }
  async function receive(item) {
    if (!item || acknowledged.has(item.id) || activeReceipts.has(item.id) || openIds.has(item.id)) return
    activeReceipts.add(item.id)
    try {
      if (await priorReceipt(cove.sql, item.id))
        return await acknowledge({ id: item.id, method: item.method })
      openIds.add(item.id)
      queue.push(item)
      advance()
    } catch {
      announce(tr('Could not check the browser delivery. Reopen the panel to retry.'))
    } finally {
      activeReceipts.delete(item.id)
    }
  }
  function context(host) {
    if (host.surface !== 'panel') return
    if (supports('ui.acceptBrowserSelection')) receive(deliveryFor(host.browserSelection, false))
    if (supports('ui.acceptBrowserTable')) receive(deliveryFor(host.browserTable, true))
    const suggestion = host.suggestedText
    if (state.received !== suggestion?.text && typeof suggestion?.text === 'string' && suggestion.text.trim()) {
      state.received = suggestion.text
      queue.push({
        text: suggestion.text.slice(0, 12000),
        chat: true,
        planned:
          suggestion.origin === 'answer' || !!minuteProposal(suggestion.text) ||
          /seven threads(?:\s*の)?\s*(plan|周计划|週間プラン|週間計画|주간 계획)/i.test(suggestion.text),
      })
      advance()
    }
  }
  function notice(n) {
    if (state.pending) n.append(button(tr('Review schedule'), () => scheduleView(state.pending)))
    if (retry.size)
      n.append(button(tr('Retry acknowledgment'), () => acknowledge(retry.values().next().value)))
  }
  function scheduleView(item = state.pending, previous = {}) {
    const source = area(previous.text ?? item?.text ?? '', 5, 12000)
    source.placeholder = tr('Paste a schedule here…')
    const target = item?.chat && item.planned ? state.chatTarget : null
    const defaultThread = threadSelect(previous.activity || target?.activity || state.active)
    const mode = pick(
      [
        ['log', tr('Recorded time')],
        ['plan', tr('Planned time')],
      ],
      previous.mode || (item?.planned ? 'plan' : 'log'),
    )
    const zone = pick(
      [
        ['local', tr('Local time')],
        ['UTC', 'UTC'],
        ...Array.from({ length: 105 }, (_, i) => {
          const offset = (i - 48) * 15
          const value = (offset < 0 ? '-' : '+') + clockText(Math.abs(offset))
          return [value, 'UTC' + value]
        }).filter(([v]) => v !== '+00:00'),
      ],
      previous.zone || 'local',
    )
    const [unitHint, acceptMinutes] = toggle(t4(
      'These numbers have no unit. Treat them as minutes.',
      '数字缺少单位。确认按分钟读取。','単位のない数字を分として扱う。','단위 없는 숫자를 분으로 읽기',
    ))
    function checkUnits(){
      unitHint.hidden = mode.value!=='plan' || !minuteProposal(source.value)
      acceptMinutes.checked = false
    }
    mode.addEventListener('change',checkUnits)
    const parse = mainButton(tr('Review entries'), async () => {
      const candidate = mode.value === 'plan' && minuteProposal(source.value)
      if (candidate && !acceptMinutes.checked) {
        acceptMinutes.focus()
        return warn(t4('Confirm minutes above or add units to the schedule.', '请先确认分钟单位，或在日程中注明单位。','分として確認するか、単位を入力してください。','분 단위를 확인하거나 일정에 단위를 추가하세요.'))
      }
      const chosen = state.threads.find((a) => a.id === defaultThread.value) || active()
      const ordered = [chosen, ...state.threads.filter((a) => a !== chosen)]
      const result = parseSchedule(candidate || source.value, state.week, ordered, localDate(), zone.value)
      if (!result.rows.length)
        return warn(tr('No durations found. Try “Mon 9:00–10:30 Work” or “Tue Read 45m”.'))
      const before = { text: source.value, mode: mode.value, zone: zone.value, activity: defaultThread.value }
      parse.disabled = true
      try {
        const existing = mode.value === 'log' ? await matchLog(cove.sql, result.rows) : []
        if (!source.isConnected || !sheet.open) return
        if (
          source.value !== before.text ||
          mode.value !== before.mode ||
          zone.value !== before.zone ||
          defaultThread.value !== before.activity
        )
          return warn(tr('The source changed. Review it again.'))
        review(result, before, item, existing)
      } finally {
        parse.disabled = !source.value.trim()
      }
    })
    const example =
      !item &&
      button(tr('Try an example'), () => {
        source.value = tr('Mon 09:00–10:30 Work\nTue Walk 30m\nFri Read 1h 15m')
        mode.value = 'plan'
        mode.dispatchEvent(new Event('change'))
        source.dispatchEvent(new Event('input'))
        source.focus()
      })
    source.oninput = () => {
      checkUnits()
      parse.disabled = !source.value.trim()
      if (example) example.hidden = !parse.disabled
    }
    source.oninput()
    const dismiss = async () => {
      if (item.id) {
        if (!(await priorReceipt(cove.sql, item.id))) {
          if (!canWrite()) return warn(tr('Reconnect to dismiss the delivery.'))
          await cove.sql.execute(
            'INSERT INTO deliveries(id,outcome) VALUES(?,?) ON CONFLICT(id) DO NOTHING',
            [item.id, 'dismissed'],
          )
        }
      }
      close()
      finish(item)
    }
    const setup =
      state.host.surface === 'page' &&
      supports('ui.openChromeSetup') &&
      button(tr('Connect Ask Cove'), async () => {
        const r = await cove.ui.openChromeSetup()
        if (!r.ok) warn(tr('Open Chrome extension settings in Cove.'))
      })
    const message = item?.id
      ? (item.table ? tr('Table') : tr('Selection')) +
        tr(' from ') +
        (item.domain || 'Ask Cove') +
        tr('. Check the text before importing. Dismiss keeps only the delivery ID and status.')
      : item?.chat
        ? tr('Shared from Chat. Review dates and threads before saving.')
        : tr(
            'Paste one entry per line, such as “Mon 9:00–10:30 Work” or “Tue Read 45m”. Ask Cove also accepts selected text and tables.',
          )
    open(
      item?.id ? tr('From Ask Cove') : item?.chat ? tr('From Chat') : tr('Schedule'),
      !item &&
        actions(
          button(tr('Week planner'), studio.planOverview),
          button(tr('Focus rhythms'), studio.focusList),
        ),
      desc(message),
      item?.table &&
        (!item.text || item.skipped || item.truncated) &&
        desc(
          (item.skipped || 0) +
            tr(' rows skipped. ') +
            (item.truncated ? tr('Preview limited to 12,000 characters. ') : '') +
            tr('Use date, activity and start/end or minutes columns.'),
        ),
      label(tr('Schedule'), source),
      group('pair import-fields', label(tr('Save as'), mode), label(tr('Source time'), zone)),
      unitHint,
      label(tr('Default thread for unmatched activities'), defaultThread),
      desc(tr('Weekdays use ') + range(state.week, true) + tr('. Ranges convert to local time.')),
      actions(item ? button(tr('Dismiss'), dismiss) : example, parse),
      !item && setup,
    )
  }
  function review({ rows, unmatched, overflow }, previous, item, existing) {
    const planning = previous.mode === 'plan'
    const localRows = rows.map((r) => ({ ...r, seconds: r.minutes * 60, startMinute: r.startMinute ?? null }))
    const issues = evaluateImport(localRows, existing)
    const cards = rows.map((r, i) => {
      const [l, keep] = toggle(tr('Entry ') + (i + 1), !issues[i])
      const day = dateField(r.date),
        thread = threadSelect(r.activity),
        minutes = number(r.minutes, 1, 1440)
      const time = input('time', clockText(r.startMinute))
      const note = input('text', r.note, { maxLength: 160, placeholder: tr('Optional') })
      const status = el('small', 'conflict', issues[i] ? issues[i] + tr(' · skipped') : '')
      const node = group(
        'proposal',
        l,
        status,
        group('pair import-fields', label(tr('Date'), day), label(tr('Minutes'), minutes)),
        pair(label(tr('Thread'), thread), label(tr('Local start'), time)),
        planning ? desc(r.note) : label(tr('Private note'), note),
      )
      return { day, thread, minutes, time, note, keep, status, node }
    })
    const output = desc('')
    const target = planning && item?.chat ? state.chatTarget : null
    const targetCheck = desc('')
    const values = () =>
      cards.map((c) => ({
        date: c.day.value,
        seconds: Number(c.minutes.value) * 60,
        activity: c.thread.value,
        startMinute: readMinute(c.time.value),
        note: c.note.value.trim(),
        keep: c.keep.checked,
      }))
    function check() {
      const entries = values()
      const updated = evaluateImport(entries, existing)
      const kept = entries.filter((r) => r.keep)
      output.textContent =
        kept.length + tr(' selected · ') + duration(kept.reduce((a, r) => a + r.seconds, 0))
      if (target) {
        const diff = kept.reduce((n,r)=>n+r.seconds/60,0) - target.amount
        const mismatch = kept.some(r => !target.dates.includes(r.date) || r.activity!==target.activity)
        targetCheck.textContent = t4('Last Chat target','上次对话计划目标','直前のチャットの目標','최근 채팅 목표')+
          ' · '+duration(target.amount*60)+(diff || mismatch ? ' · '+t4('Check total, dates and thread','请核对总时长、日期和活动','合計・日付・糸を確認','합계, 날짜와 실을 확인하세요'):' ✓')
      }
      cards.forEach((card, i) => {
        card.status.textContent = updated[i]
          ? updated[i] + (card.keep.checked ? tr(' · selected') : tr(' · skipped'))
          : ''
        card.node.classList.toggle('skipped', !card.keep.checked)
      })
    }
    cards.forEach((c) => (c.node.oninput = check))
    check()
    const commit = mainButton(planning ? tr('Review plan') : tr('Save selected'), async () => {
      const selected = values().filter((r) => r.keep)
      if (!selected.length) return warn(tr('Select at least one entry.'))
      const invalid = cards.find(
        (c) =>
          c.keep.checked &&
          (!dateOK(c.day.value) ||
            !dateOK(monday(c.day.value)) ||
            !dateOK(shift(monday(c.day.value), 6)) ||
            !c.minutes.checkValidity() ||
            !c.time.checkValidity()),
      )
      if (invalid && !invalid.time.checkValidity()) return warn(badClock())
      if (invalid) return warn(tr('Check dates and use 1 to 1,440 whole minutes per entry.'))
      if (selected.some((r) => r.startMinute != null && r.startMinute + r.seconds / 60 > 1440))
        return warn(tr('Split overnight entries across two days or clear the start time.'))
      commit.disabled = true
      try {
        if (item?.id && (await priorReceipt(cove.sql, item.id))) {
          close()
          finish(item)
          return announce(tr('This delivery was already handled.'))
        }
        if (!planning) existing = await matchLog(cove.sql, selected)
        if (!commit.isConnected || !sheet.open) return
        if (JSON.stringify(selected) !== JSON.stringify(values().filter((r) => r.keep)))
          return warn(tr('The selection changed. Check it before saving.'))
        check()
        const problems = evaluateImport(selected, existing)
        if (problems.some(Boolean)) {
          const [allow, approved] = toggle(tr('Count the selected time anyway'))
          const old = commit.parentElement.querySelector('.override')
          if (!old) {
            allow.classList.add('override')
            commit.before(allow)
            for (const c of cards) c.node.addEventListener('input', () => (approved.checked = false))
            return warn(
              tr('Selected times may overlap or repeat. Edit or uncheck the flagged rows, or confirm below.'),
            )
          }
          if (!old.querySelector('input').checked) return warn(tr('Review the flagged times before saving.'))
        }
        const batch = selected.map((r) => add({ ...r, id: uid() }))
        const finishSave = (statements, planned = false) =>
          save(
            [
              ...statements,
              setting('sample', 'off'),
              ...(item?.id ? [receipt(item.id, planned ? 'planned' : 'recorded')] : []),
            ],
            {
              week: monday(selected[0].date),
              message: planned ? tr('Plan saved.') : selected.length + tr(' saved.'),
              after: () => {
                finish(item)
                if (planned) studio.planOverview()
              },
            },
          )
        if (!planning) return finishSave(batch)
        const budgets = groupTargets(selected)
        if (budgets.some((b) => !validMinutes(b.minutes)))
          return warn(tr('A thread exceeds 24 hours on one day. Reduce the selected time.'))
        const byWeek = new Map()
        for (const b of budgets)
          if (!byWeek.has(b.week)) byWeek.set(b.week, await budgetsFor(cove.sql, b.week))
        if (!commit.isConnected || !sheet.open) return
        if (JSON.stringify(selected) !== JSON.stringify(values().filter((r) => r.keep)))
          return warn(tr('The selection changed. Review the updated plan.'))
        const preview = budgets.map((b) => {
          const old = byWeek.get(b.week).find((a) => a.activity === b.activity)
          return group(
            'row',
            el('span', '', findName(b.activity) + ' · ' + range(b.week, true)),
            el(
              'strong',
              '',
              (old ? duration(total(old.minutes) * 60) + ' → ' : '') + duration(total(b.minutes) * 60),
            ),
          )
        })
        const nodes = [...document.getElementById('body').children]
        open(
          tr('Confirm plans'),
          desc(
            tr(
              'These weekly budgets replace the listed threads only. Notes and start times stay out of the plan. No time will be logged.',
            ),
          ),
          group('rows', ...preview),
          actions(
            button(tr('Back'), () => open(tr('Review entries'), ...nodes)),
            mainButton(tr('Save plans'), () =>
              finishSave(
                budgets.map((b) => writeBudget(b.week, b.activity, b.minutes)),
                true,
              ),
            ),
          ),
        )
      } finally {
        commit.disabled = !canWrite()
      }
    })
    function findName(id) {
      return state.threads.find((t) => t.id === id)?.name || tr('Thread')
    }
    commit.disabled = !canWrite()
    open(
      tr('Review ') + rows.length + (rows.length === 1 ? tr(' entry') : tr(' entries')),
      desc(
        planning
          ? tr('Each selected duration contributes to a daily budget.')
          : tr('Save completed time only. Duplicates and overlapping time ranges start unchecked.'),
      ),
      unmatched > 0 &&
        desc(unmatched + tr(' unrecognized line(s) skipped. Check time zones and split overnight ranges.')),
      overflow && desc(tr('Only the first 24 matches are shown. Import the rest separately.')),
      button(tr('Edit schedule'), () => scheduleView(item, previous)),
      ...cards.map((c) => c.node),
      output,
      target && targetCheck,
      commit,
    )
  }
  return { context, notice, scheduleView }
}
