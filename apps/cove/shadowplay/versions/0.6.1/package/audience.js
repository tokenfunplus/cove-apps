import { tr } from './language.js'
import { paint } from './stage.js'
import { bills, route } from './playbills.js'
import { clock, length, maxLines } from './play.js'

export function audience({
  model,
  library,
  open,
  close,
  node,
  button,
  thumbnail,
  sheet,
  row,
  replace,
  load,
  changed,
  edit,
  start,
  save,
  notify,
  chat,
}) {
  const ticket = document.getElementById('ticket')
  let tour
  let history = []
  const attended = (bill, path) => history.some((r) => r.story === bill.id && r.trail === path)
  const paths = ['00', '01', '10', '11']
  const tally = (bill) => paths.filter((path) => attended(bill, path)).length
  const invite = (parent) => {
    const entry = button(parent, '', house)
    entry.className = 'marquee'
    node('b', entry, tr('Audience night'))
    node('small', entry, tr('Choose the ending · Ten interactive plays'))
    node('span', entry, '›')
  }
  function reset() {
    ticket.hidden = true
    tour = null
  }
  function mark(bill, path) {
    history = [
      { story: bill.id, trail: path },
      ...history.filter((r) => r.story !== bill.id || r.trail !== path),
    ]
    if (model.ready && library.canWrite())
      library
        .mark(bill.id, path)
        .catch(() => notify(tr('This choice is available for this session only.')))
  }
  let shelf = 0
  const fly = (title, line, variant = '') => {
    open(title, 'wharf')
    const display = node('div', sheet, '', 'playhouse ' + variant)
    const miniature = node('canvas', display, '', 'mini-stage')
    miniature.width = 576
    miniature.height = 300
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let last = -100
    const show = (now) => {
      if (!miniature.isConnected) return
      if (now - last > 60) {
        last = now
        paint(miniature, line, {
          t: now / 1000,
          progress: (now % 3600) / 3600,
          bare: true,
          reduced: reduced.matches,
        })
      }
      if (!reduced.matches) requestAnimationFrame(show)
    }
    show(performance.now())
    return node('div', display, '', 'dock')
  }
  function tickets(parent, labels) {
    const controls = node('div', parent, '', 'play-actions')
    for (const [name, fn, main] of labels) if (fn) button(controls, name, fn, main)
    return controls
  }
  function ticketCard(parent, bill, path, action) {
    const { last } = route(bill, path)
    const b = button(parent, '', action)
    b.className = 'silk-ticket'
    b.dataset.show = bill.id
    node('small', b, last.ending ? tr('Admit one · ') + bill.root.label : bill.genre)
    thumbnail(b, last.lines[0])
    node('b', b, last.ending || bill.root.label)
    node('span', b, last.ending ? tr('Replay this cut') : tally(bill) + tr(' / 4 endings'))
    return b
  }
  function count() {
    return bills.reduce((n, b) => n + tally(b), 0)
  }
  async function house() {
    const dock = fly(tr('Audience night'), bills[shelf * 5].root.lines[0], 'lobby')
    if (model.ready) {
      try {
        const saved = await library.history()
        if (!dock.isConnected) return
        history = [
          ...saved,
          ...history.filter((r) => !saved.some((s) => s.story === r.story && s.trail === r.trail)),
        ]
      } catch {
        if (dock.isConnected) node('p', dock, tr('Progress unavailable. You can still play.'))
      }
    }
    node(
      'span',
      dock.parentNode,
      count() + tr(' of ') + bills.length * 4 + tr(' endings found'),
      'score',
    )
    const tabs = tickets(dock, [
      [
        tr('Guest season'),
        () => {
          shelf = 0
          house()
        },
        shelf === 0,
      ],
      [
        tr('Classic tales'),
        () => {
          shelf = 1
          house()
        },
        shelf === 1,
      ],
      [tr('Ticket book'), () => album(0)],
    ])
    tabs.setAttribute('aria-label', tr('Programme'))
    const track = node('div', dock, '', 'play-rack')
    for (const b of bills.slice(shelf * 5, shelf * 5 + 5)) ticketCard(track, b, '', () => program(b))
  }
  function album(page) {
    const found = history.flatMap((r) => {
      const b = bills.find((b) => b.id === r.story)
      return b && /^[01]{2}$/.test(r.trail) ? [{ bill: b, path: r.trail }] : []
    })
    const dock = fly(
      tr('Ticket book'),
      found.length
        ? route(found[page * 5].bill, found[page * 5].path).last.lines[0]
        : bills[0].root.lines[0],
      'lobby',
    )
    node(
      'span',
      dock.parentNode,
      count() + tr(' of ') + bills.length * 4 + tr(' endings found'),
      'score',
    )
    tickets(dock, [
      [tr('All shows'), house],
      [tr('Previous'), page > 0 ? () => album(page - 1) : null],
      [tr('More tickets'), found.length > 5 * (page + 1) ? () => album(page + 1) : null],
    ])
    if (!found.length) {
      const empty = node('div', dock, '', 'empty-book')
      node('h2', empty, tr('Your first ticket awaits'))
      node(
        'p',
        empty,
        tr('Choose a show and vote twice. Each ending leaves an illustrated ticket here.'),
      )
      button(empty, tr('Browse shows'), house, true)
    } else {
      const rack = node('div', dock, '', 'play-rack')
      for (const { bill, path } of found.slice(page * 5, page * 5 + 5))
        ticketCard(rack, bill, path, () => begin(bill, path))
    }
  }
  function program(bill) {
    const dock = fly(bill.root.label, bill.root.lines[0], 'detail')
    const latest = history.find((r) => r.story === bill.id)
    node('p', dock, bill.root.lines[0].text, 'quote')
    tickets(dock, [
      [tr('All shows'), house],
      [tr('Play from start'), () => begin(bill, ''), true],
      [
        tr('Resume choice'),
        latest && latest.trail.length < 2 ? () => begin(bill, latest.trail, true) : null,
      ],
    ])
    node('span', dock.parentNode, tally(bill) + tr(' / 4 endings'), 'score')
    const list = node('div', dock, '', 'stubs')
    for (const path of paths) {
      const { beats, last } = route(bill, path)
      const found = attended(bill, path)
      const stub = button(list, '', () => begin(bill, path))
      stub.disabled = !found
      node('span', stub, found ? '✦' : '◇', 'stamp')
      node('b', stub, found ? last.ending : tr('Undiscovered'))
      node('small', stub, beats[1].label + ' · ' + (path[1] === '0' ? 'I' : 'II'))
    }
  }
  function begin(bill, path, resume = false) {
    replace(() => perform(bill, path, 0, resume))
  }
  function perform(bill, path, from = 0, resume = false, continuePlay = false) {
    const { play, last } = route(bill, path)
    const keepChanges = continuePlay && model.dirty
    if (continuePlay) {
      from = model.play.lines.length
      play.lines = [...model.play.lines, ...last.lines]
    }
    load({ play }, from)
    if (keepChanges) changed()
    tour = { bill, path }
    ticket.hidden = false
    ticket.textContent = last.ending
      ? tr('Curtain call')
      : tr('Audience vote · ') + (path.length + 1) + ' / 2'
    mark(bill, path)
    edit(false)
    close()
    if (resume) vote()
    else start()
  }
  function vote() {
    if (!tour) return
    const { bill, path } = tour
    const { beats, last, play } = route(bill, path)
    const dock = fly(
      last.ending || tr('Audience vote'),
      model.play.lines.at(-1),
      last.ending ? 'finale' : 'poll',
    )
    node(
      'span',
      dock.parentNode,
      last.ending ? tally(bill) + tr(' of 4 endings found') : tr('Choice ') + (path.length + 1) + ' / 2',
      'score',
    )
    if (last.ending) {
      const stub = node('div', dock, '', 'souvenir')
      thumbnail(stub, model.play.lines.at(-1))
      const copy = node('div', stub)
      node('small', copy, bill.root.label + ' · ' + clock(length(model.play)))
      node('p', copy, model.play.lines.at(-1).text)
      node('small', copy, tr('Admit one · ') + last.label)
      node('span', stub, '✦', 'stamp')
      tickets(dock, [
        [tr('Save this cut'), model.ready && library.canWrite() ? () => save() : null, true],
        [
          tr('Edit script'),
          () => {
            reset()
            close()
            edit(true)
          },
        ],
        [tr('Ask a director'), () => chat('ending')],
        [tr('Choose again'), () => begin(bill, path.slice(0, -1), true)],
        [tr('Ticket book'), () => album(0)],
        [tr('All shows'), house],
      ])
    } else {
      node('h2', dock, last.question, 'quote')
      const tray = node('div', dock, '', 'ballots')
      last.choices.forEach((choice, i) => {
        const next = path + i
        const btn = button(tray, '', () => {
          if (model.play.lines.length + choice.lines.length <= maxLines)
            perform(bill, next, 0, false, true)
          else replace(() => perform(bill, next, play.lines.length))
        })
        thumbnail(btn, choice.lines[0])
        const copy = node('div', btn)
        node('b', copy, choice.label)
        node('small', copy, attended(bill, next) ? tr('Revisit this path') : tr('Take this path'))
      })
      tickets(dock, [
        [tr('Replay scene'), () => startFromBeat(beats)],
        [tr('All shows'), house],
      ])
    }
  }
  function startFromBeat(beats) {
    const { bill, path } = tour
    replace(() =>
      perform(
        bill,
        path,
        beats.slice(0, -1).reduce((sum, b) => sum + b.lines.length, 0),
      ),
    )
  }
  ticket.onclick = vote
  function translate() {
    if (!tour) return
    const { bill, path } = tour
    const { play, last } = route(bill, path)
    if (!model.dirty && !model.id) model.play = play
    ticket.textContent = last.ending
      ? tr('Curtain call')
      : tr('Audience vote · ') + (path.length + 1) + ' / 2'
  }
  return { reset, vote, invite, house, translate }
}
