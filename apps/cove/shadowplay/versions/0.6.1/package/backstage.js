import { tr } from './language.js'
import { paint, bindStage, specimen } from './stage.js'
import { guests, props, dyes, scenes, roles, guestOf } from './play.js'

export function backstage({
  companyRoom,
  model,
  keep,
  open,
  close,
  node,
  button,
  sheet,
  changed,
  refresh,
  notify,
}) {
  open(tr('Backstage'), 'chest')
  const room = node('div', sheet, '', 'bench')
  const proof = node('div', room, '', 'proof')
  const name = node('h2', proof)
  const canvas = node('canvas', proof)
  canvas.width = 1152
  canvas.height = 600
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', tr('Costume fitting. Drag a puppet to adjust this line.'))
  const summary = node('p', proof)
  const trial = node('div', proof, '', 'fittings')
  const stage = button(trial, tr('Stage view'), () => {
    lit = !lit
    stage.textContent = lit ? tr('Lightbox') : tr('Stage view')
    draw()
  })
  button(trial, tr('Opera'), () => companyRoom('cast'))
  const speak = button(trial, tr('Give guest this line'), () => {
    line.who = line.who >= 3 ? (original.who < 3 ? original.who : 0) : line.guest + 2
    draw()
  })
  const tabs = node('div', room, '', 'drawers')
  const rack = node('div', room, '', 'instruments')
  const foot = node('div', room, '', 'bench-actions')
  const original = model.line
  let line = { ...structuredClone(original), guest: guestOf(original) }
  let lit = false,
    tab = 'guest',
    hits = [],
    offset = 0
  const choices = { guest: guests, prop: props, dye: dyes, scene: scenes }
  const names = { guest: tr('Cast'), prop: tr('Props'), dye: tr('Dyes'), scene: tr('Sets') }
  const controls = {}
  const touched = new Set()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const reset = button(foot, tr('Reset fitting'), () => {
    line = { ...structuredClone(original), guest: guestOf(original) }
    touched.clear()
    lit = false
    stage.textContent = tr('Stage view')
    draw()
    fill()
  })
  const clear = button(foot, tr('Remove guest'), () => {
    touched.add(tab)
    line[tab] = 0
    if (tab === 'guest' && line.who >= 3) line.who = 0
    draw()
    fill()
  })
  button(foot, tr('This line'), () => apply(false))
  button(foot, tr('Whole play'), () => apply(true), true)
  function apply(all) {
    keep()
    // Re-selecting the same fabric is enough to apply it to other lines.
    // Preserve untouched sets and props in a multi-scene score.
    const active = touched.size ? touched : new Set(['guest', 'dye', 'prop', 'scene'])
    for (const target of all ? model.play.lines : [original]) {
      for (const key of Object.keys(choices)) {
        if (target === original || active.has(key)) target[key] = line[key] || 0
      }
    }
    original.who = line.who
    original.pose = line.pose
    changed()
    refresh()
    close()
    notify(
      all
        ? tr('Fitting applied. Speaking guests keep their roles.')
        : tr('Fitting applied to line ') + (model.i + 1),
    )
  }
  function draw() {
    name.textContent = line.guest ? tr('Fox, Rabbit & ') + tr(guests[line.guest]) : tr('Fox & Rabbit')
    summary.textContent = [
      tr(scenes[line.scene]),
      tr(dyes[line.dye || 0]),
      line.prop ? tr(props[line.prop]) : null,
    ]
      .filter(Boolean)
      .join(' · ')
    speak.hidden = !line.guest
    speak.textContent = line.who >= 3 ? tr('Return line') : tr('Give guest this line')
    name.title = tr('Speaker · ') + tr(roles[line.who])
    if (line.who >= 3) summary.textContent += ' · ' + tr(roles[line.who]) + tr(' speaks')
    for (const [key, btn] of Object.entries(controls))
      btn.setAttribute('aria-pressed', String(tab === key))
    for (const b of rack.querySelectorAll('[data-pick]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.pick) === (line[tab] || 0)))
    clear.hidden = tab === 'scene'
    clear.textContent =
      tab === 'guest' ? tr('Remove guest') : tab === 'prop' ? tr('Remove prop') : tr('Original dye')
    clear.disabled = !line[tab] && !model.play.lines.some((c) => (tab === 'guest' ? guestOf(c) : c[tab]))
    reset.disabled =
      !touched.size &&
      JSON.stringify(line) === JSON.stringify({ ...structuredClone(original), guest: guestOf(original) })
    render(performance.now())
  }
  function fill() {
    rack.replaceChildren()
    const isSet = tab === 'scene'
    rack.classList.toggle('fabrics', isSet)
    for (const [index, value] of choices[tab].entries()) {
      if (!isSet && !index) continue
      const b = button(rack, '', () => {
        touched.add(tab)
        line[tab] = index
        if (tab === 'guest' && line.who >= 3) line.who = index + 2
        if (isSet) lit = true
        stage.textContent = lit ? tr('Lightbox') : tr('Stage view')
        draw()
      })
      b.dataset.pick = index
      const chip = node('canvas', b)
      chip.width = isSet ? 384 : 292
      chip.height = isSet ? 200 : 292
      if (isSet) paint(chip, { ...line, scene: index }, { reduced: true })
      else if (tab === 'dye') {
        const sample = document.createElement('canvas')
        sample.width = 768
        sample.height = 400
        paint(
          sample,
          { ...line, who: 0, pose: {}, guest: 0, prop: 0, dye: index },
          { bare: true, reduced: true },
        )
        chip.getContext('2d').drawImage(sample, 80, 48, 345, 345, 0, 0, 292, 292)
      } else specimen(chip.getContext('2d'), index - 1 + (tab === 'prop' ? 4 : 0), 146, 146, 276)
      node('span', b, tr(value))
    }
    draw()
  }
  for (const [key, label] of Object.entries(names)) {
    controls[key] = button(tabs, label, () => {
      tab = key
      fill()
    })
  }
  function render(now) {
    const t = now / 1000
    hits = paint(canvas, line, {
      t,
      progress: reduced.matches ? 0 : (t % 3.5) / 3.5,
      bare: !lit,
      reduced: reduced.matches,
    })
  }
  function frame(now) {
    if (!canvas.isConnected) return
    if (now - offset > 48) {
      offset = now
      render(now)
    }
    if (!reduced.matches) requestAnimationFrame(frame)
  }
  bindStage(canvas, {
    hits: () => hits,
    begin: () => line.pose,
    pose: (fields) => {
      Object.assign(line.pose, fields)
      draw()
    },
    end: draw,
  })
  fill()
  requestAnimationFrame(frame)
}
