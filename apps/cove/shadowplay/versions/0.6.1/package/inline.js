import { bindLanguage } from './language.js'
import { installPickers, syncPickers } from './pickers.js'
import { tr, local } from './language.js'
import { snapshot } from './library.js'
import { roles } from './play.js'
import { loaded, paint } from './stage.js'

const $ = (id) => document.getElementById(id)
const sdk = window.cove
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const choice = $('selection')
let frame
let plays = [],
  index = 0,
  running = false,
  elapsed = 0,
  last = 0
function selected() {
  return plays[Number(choice.value)]
}
function render() {
  const play = selected()
  const line = play.lines[index]
  $('previous').disabled = index === 0
  $('next').disabled = index === play.lines.length - 1
  $('perform').textContent = running ? tr('Pause') : tr('Play')
  $('reading').textContent =
    index +
    1 +
    ' / ' +
    play.lines.length +
    ' · ' +
    tr(roles[line.who]) +
    ' · ' +
    (line.text || tr('Silent pause'))
  $('reading').scrollTop = 0
  paint($('stage'), line, { reduced: motion.matches })
}
function jump(to) {
  cancelAnimationFrame(frame)
  index = to
  running = false
  elapsed = 0
  render()
}
function tick(now) {
  if (!running) return
  const lines = selected().lines
  elapsed += (now - last) / 1000
  last = now
  if (elapsed >= lines[index].seconds) {
    if (index === lines.length - 1) return jump(0)
    index++
    elapsed = 0
    render()
  }
  paint($('stage'), lines[index], {
    t: now / 1000,
    progress: elapsed / lines[index].seconds,
    reduced: motion.matches,
  })
  frame = requestAnimationFrame(tick)
}
async function init() {
  await Promise.all([sdk.ready, loaded])
  const items = structuredClone(sdk.ui.getContext().snapshot?.items)
  if (!items?.length) throw Error()
  plays = items.map(snapshot)
  installPickers()
  const setLanguage = bindLanguage(() => {
    const current = choice.value || '0'
    choice.replaceChildren()
    plays.forEach(({ title, lines }, i) =>
      choice.add(
        new Option(
          title + ' · ' + lines.length + local(lines.length === 1 ? ' line' : ' lines', ' 句台词'),
          i,
        ),
      ),
    )
    choice.value = current
    if (!$('continue').hidden)
      $('continue').textContent = sdk.supports('ui.openPanelWithDraft') ? tr('In panel') : tr('Open App')
    syncPickers()
    render()
  })
  const detail = items[0].detail || ''
  setLanguage(
    detail.includes('句台词')
      ? 'zh-CN'
      : detail.includes('行の台詞')
        ? 'ja'
        : detail.includes('줄의 대사')
          ? 'ko'
          : 'en',
  )
  choice.onchange = () => jump(0)
  $('previous').onclick = () => jump(index - 1)
  $('next').onclick = () => jump(index + 1)
  $('perform').onclick = () => {
    cancelAnimationFrame(frame)
    running = !running
    render()
    if (running) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  const draft = sdk.supports('ui.openPanelWithDraft')
  if (draft || sdk.supports('ui.openPanel')) {
    $('continue').hidden = false
    $('continue').textContent = draft ? tr('In panel') : tr('Open App')
    $('continue').onclick = async () => {
      try {
        const result = draft
          ? await sdk.ui.openPanelWithDraft(JSON.stringify({ item: Number(choice.value), line: index }))
          : await sdk.ui.openPanel()
        if (!result.ok) throw Error()
        jump(index)
      } catch {
        $('message').textContent = tr('Could not open the panel. The saved play is still here.')
      }
    }
  }
  if (sdk.supports('ui.setInlineHeight')) {
    let height = 0
    new ResizeObserver(([entry]) => {
      const size = Math.ceil(entry.target.getBoundingClientRect().height) + 16
      if (height !== size) {
        height = size
        sdk.ui.setInlineHeight(size).catch(() => {})
      }
    }).observe(document.querySelector('article'))
  }
  jump(0)
}
init().catch(() => {
  document.querySelector('article').textContent = tr(
    'This selection cannot be played. Use View saved data for the original text.',
  )
})
