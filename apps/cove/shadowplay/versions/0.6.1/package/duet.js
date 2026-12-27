import { roles, motions, scenes } from './play.js'
import { tr, local } from './language.js'
import { paint } from './stage.js'
import { listen, stopTake, silence } from './sound.js'

// The prompter never listens to the room. Partners take turns judging their own recall.
export function duet({ model, open, close, node, button, sheet, row, jump, booth, say }) {
  silence()
  open('Stage a duet')
  const cues = model.play.lines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => line.text.trim())
  let queue = cues,
    cursor = 0,
    memory = false,
    missed = [],
    done = []
  const header = node('div', sheet, '', 'duet-strip')
  const stage = node('canvas', sheet, '', 'duet-stage')
  stage.width = 864
  stage.height = 450
  const house = node('section', sheet, '', 'duet-copy')
  house.setAttribute('aria-live', 'polite')
  const bar = row(),
    foot = row()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame
  function artwork(line) {
    cancelAnimationFrame(frame)
    const since = performance.now()
    function draw(now) {
      if (!stage.isConnected) return
      const elapsed = (now - since) / 1000
      paint(stage, line, {
        t: elapsed,
        progress: Math.min(1, elapsed / line.seconds),
        reduced: reduced.matches,
      })
      if (!reduced.matches && elapsed < line.seconds) frame = requestAnimationFrame(draw)
    }
    draw(since)
  }
  function turn(reveal = false, focus = true) {
    stopTake()
    house.replaceChildren()
    bar.replaceChildren()
    foot.replaceChildren()
    header.replaceChildren()
    const current = queue[cursor]
    if (!current) {
      node('b', header, local('Curtain call', '谢幕'))
      node(
        'span',
        header,
        done.length - missed.length + ' / ' + done.length + local(' complete', ' 句通过'),
      )
      node(
        'h2',
        house,
        missed.length
          ? local('One more rehearsal?', '再来一遍？')
          : local('A bow for the cast!', '全体谢幕！'),
      )
      node(
        'p',
        house,
        missed.length
          ? local('Repeat only the lines you marked.', '只重练刚刚做了记号的台词。')
          : local(
              'Save your voices next, or swap parts and play again.',
              '去配音间留住自己的声音，或交换角色再演一遍。',
            ),
      )
      const restart = (list) => {
        queue = list
        cursor = 0
        missed = []
        done = []
        turn()
      }
      if (missed.length)
        button(bar, local('Retry marked lines', '重练标记台词'), () => restart([...missed]), true)
      button(bar, local('Swap and repeat', '换角再来'), () => restart(cues))
      button(
        bar,
        tr('Dubbing room'),
        () => {
          jump(cues[0].index)
          booth()
        },
        !missed.length,
      )
      button(foot, tr('Done'), close)
      bar.querySelector('button').focus()
      return
    }
    const { line, index } = current
    artwork(line)
    node('b', header, tr(roles[line.who]) + ' · ' + tr(motions[line.motion]))
    node('span', header, tr(scenes[line.scene]) + ' · ' + (cursor + 1) + ' / ' + queue.length)
    const hidden = memory && !reveal
    const prompt = node(
      'blockquote',
      house,
      hidden ? local('What comes next?', '下一句是什么？') : line.text,
    )
    prompt.dir = 'auto'
    const next = (flag) => {
      if (flag) missed.push(current)
      done.push(flag)
      cursor++
      turn()
    }
    node(
      'p',
      house,
      hidden
        ? cursor
          ? queue[cursor - 1].line.text
          : local('Say the opening line, then check it.', '先说出开场白，再揭晓台词。')
        : local(
            'Read aloud, then pass the part to your partner. No microphone needed.',
            '读完就交给搭档，不用打开麦克风。',
          ),
    )
    if (hidden) button(bar, local('Reveal line', '揭晓台词'), () => turn(true), true)
    else {
      button(
        bar,
        memory ? local('Got it', '记住了') : local('Pass the part', '交给下一位'),
        () => next(false),
        true,
      )
      button(bar, local('Mark for later', '标记重练'), () => next(true))
      if (line.take)
        button(bar, local('Hear take', '听原声'), () => {
          try {
            listen(line.take)
          } catch {
            say(local('Could not play this take.', '无法播放这段原声。'))
          }
        })
    }
    const prev = button(foot, tr('Previous line'), () => {
      if (done.pop()) missed.pop()
      cursor--
      turn()
    })
    prev.disabled = !cursor
    const mode = button(foot, local('Memory test', '背词挑战'), () => {
      memory = !memory
      turn()
    })
    mode.setAttribute('aria-pressed', String(memory))
    button(foot, tr('Dubbing room'), () => {
      jump(index)
      booth()
    })
    if (focus) bar.querySelector('button').focus({ preventScroll: true })
  }
  if (cues.length) turn(false, false)
  else {
    stage.hidden = true
    node(
      'p',
      house,
      local('Add dialogue in Script before rehearsing.', '请先在剧本中添加台词，再开始接戏。'),
    )
    button(bar, tr('Close'), close)
  }
}
