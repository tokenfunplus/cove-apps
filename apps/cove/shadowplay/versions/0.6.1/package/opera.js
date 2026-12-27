import { tr, words } from './language.js'
import { clock, length, stories, roles, company, motions, scenes } from './play.js'
import { paint, portrait, bindStage } from './stage.js'

const titles = () => [
  words('Wu sheng · Spear', '武生 · 银枪', '武生・銀槍', '무생 · 은창'),
  words('Dan · Silk fan', '旦 · 团扇', '旦・団扇', '단 · 비단 부채'),
  words('Jing · Serpent spear', '净 · 蛇矛', '浄・蛇矛', '정 · 사모'),
  words('Chou · Oar', '丑 · 船桨', '丑・櫂', '축 · 노'),
]
export function opera({
  model,
  open,
  close,
  node,
  button,
  sheet,
  replace,
  load,
  edit,
  start,
  keep,
  changed,
  refresh,
  notify,
  tab,
}) {
  open('Peking opera', 'opera')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const options = stories.slice(5)
  let index = Math.max(0, model.original - 5),
    cue = 0,
    slot = 0,
    cast = [...(company(model.line) || [7, 9])]
  let set = model.line.scene,
    pose = { ...model.line.pose },
    setsChanged = false,
    castChanged = tab === 'cast'
  let hits = [],
    frame,
    view,
    when = 0
  const page = node('div', sheet, '', 'billboard')
  const tabs = node('div', page, '', 'act-tabs')
  const main = node('div', page, '', 'act-stage')
  const name = node('h2', main)
  const stage = node('canvas', main)
  stage.width = 1200
  stage.height = 625
  const line = node('div', main, '', 'recite')
  const prev = button(line, '‹', () => changeCue(-1)),
    copy = node('div', line),
    next = button(line, '›', () => changeCue(1))
  prev.setAttribute('aria-label', tr('Previous line'))
  next.setAttribute('aria-label', tr('Next line'))
  copy.setAttribute('aria-live', 'polite')
  const actions = node('div', main, '', 'act-actions')
  const right = node('div', page, '', 'act-list')
  const controls = {}
  for (const [id, title] of [
    ['plays', tr('Repertoire')],
    ['cast', words('Cast', '选角', '配役', '배역')],
    ['sets', tr('Sets')],
  ]) {
    const b = button(tabs, title, () => {
      tab = id
      if (tab === 'cast') castChanged = true
      draw()
    })
    b.dataset.tab = id
    controls[id] = b
  }
  function changeCue(step) {
    const n = options[index].lines.length
    cue = (cue + step + n) % n
    update()
  }
  function remap(l) {
    if (l.who === 2) return 2
    const old = company(l) || [0, 1]
    return cast[old.indexOf(l.who) === 1 && cast.length === 2 ? 1 : 0]
  }
  function customize(l) {
    const r = { ...l, pose: l === model.line ? { ...pose } : l.pose }
    if (setsChanged) r.scene = set
    if (castChanged) {
      r.who = remap(l)
      if (cast[0] === 0) delete r.cast
      else r.cast = [...cast]
      delete r.guest
    }
    return r
  }
  function apply(all) {
    keep()
    for (const l of all ? model.play.lines : [model.line]) {
      const target = customize(l)
      delete l.cast
      delete l.guest
      Object.assign(l, target)
    }
    changed()
    refresh()
    close()
    edit(true)
    notify(
      words(
        'Updated the casting and set. Undo in Script.',
        '已更新戏台，可在剧本中撤销。',
        '舞台を更新しました。台本で元に戻せます。',
        '무대를 변경했습니다. 대본에서 되돌릴 수 있어요.',
      ),
    )
  }
  function launch(run) {
    replace(() => {
      const play = options[index]
      load({ play, original: stories.indexOf(play) })
      close()
      edit(!run)
      if (run) start()
    })
  }
  function tick(now) {
    if (!stage.isConnected) return
    const t = Math.max(0, (now - when) / 1000)
    hits = paint(stage, view, { t, progress: (t % 4) / 4, reduced: reduced.matches })
    if (!reduced.matches) frame = requestAnimationFrame(tick)
  }
  function update() {
    cancelAnimationFrame(frame)
    const current = tab === 'plays',
      play = options[index]
    view = current ? play.lines[cue] : customize(model.line)
    name.textContent = current ? play.title : model.play.title
    prev.hidden = next.hidden = !current
    copy.replaceChildren()
    node(
      'b',
      copy,
      (current ? cue + 1 + ' / ' + play.lines.length + ' · ' : '') +
        tr(roles[view.who]) +
        ' · ' +
        tr(motions[view.motion]) +
        ' · ' +
        tr(scenes[view.scene]),
    )
    node('span', copy, view.text || tr('Silent pause')).dir = 'auto'
    for (const b of right.querySelectorAll('[data-show-index]'))
      b.setAttribute('aria-pressed', String(+b.dataset.showIndex === index))
    for (const b of right.querySelectorAll('[data-role]'))
      b.setAttribute('aria-pressed', String(cast[slot] === +b.dataset.role))
    for (const b of right.querySelectorAll('[data-slot]'))
      b.setAttribute('aria-pressed', String(slot === +b.dataset.slot))
    for (const b of right.querySelectorAll('[data-set]'))
      b.setAttribute('aria-pressed', String(set === +b.dataset.set))
    when = performance.now()
    tick(when)
  }
  function draw() {
    for (const [id, b] of Object.entries(controls)) b.setAttribute('aria-pressed', String(id === tab))
    right.replaceChildren()
    actions.replaceChildren()
    main.querySelector('.act-hint')?.remove()
    if (tab === 'plays') {
      for (const [i, play] of options.entries()) {
        const b = button(right, '', () => {
          index = i
          cue = 0
          update()
        })
        b.dataset.showIndex = i
        const art = node('canvas', b)
        art.width = 324
        art.height = 169
        paint(art, play.lines[0], { reduced: true })
        const label = node('span', b, play.title)
        node(
          'small',
          label,
          clock(length(play)) + ' · ' + play.lines[0].cast.map((r) => tr(roles[r])).join(' / '),
        )
      }
      button(actions, words('Edit script', '编辑剧本', '台本を編集', '대본 편집'), () =>
        launch(false),
      ).dataset.editShow = ''
      button(
        actions,
        words('Start the play', '开演', '開演', '공연 시작'),
        () => launch(true),
        true,
      ).dataset.playShow = ''
    } else {
      node(
        'b',
        right,
        words('Fit your current script', '为当前剧本选配', '現在の台本に適用', '현재 대본에 적용'),
      )
      if (tab === 'cast') {
        const seats = node('div', right, '', 'act-actions')
        for (const [i, title] of [
          words('Left', '左角', '左役', '왼쪽'),
          words('Right', '右角', '右役', '오른쪽'),
        ].entries()) {
          const b = button(seats, title, () => {
            slot = i
            update()
          })
          b.dataset.slot = i
        }
        const actors = node('div', right, '', 'players')
        for (let i = 7; i < roles.length; i++) {
          const b = button(actors, '', () => {
            if (!cast[0]) cast = [7, 9]
            if (slot === 1 && cast[0] === i && cast.length === 1) {
              cast = [i === 7 ? 9 : 7, i]
            } else if (cast[1 - slot] === i) cast.reverse()
            else cast[slot] = i
            castChanged = true
            update()
          })
          b.dataset.role = i
          const chip = node('canvas', b)
          chip.width = 244
          chip.height = 227
          portrait(chip, i)
          node('span', b, tr(roles[i]))
          node('small', b, titles()[i - 7])
        }
        const bar = node('div', right, '', 'act-actions')
        button(bar, words('Solo', '独角戏', '一人芝居', '독백극'), () => {
          cast = [cast[slot] || cast[0] || 7]
          slot = 0
          castChanged = true
          update()
        }).dataset.solo = ''
        button(bar, tr('Fox & Rabbit'), () => {
          cast = [0, 1]
          slot = 0
          castChanged = true
          update()
        })
      } else {
        const sets = node('div', right, '', 'opera-sets')
        for (let i = 0; i < scenes.length; i++) {
          const id = (i + 8) % scenes.length
          const b = button(sets, '', () => {
            set = id
            setsChanged = true
            update()
          })
          b.dataset.set = id
          const c = node('canvas', b)
          c.width = 320
          c.height = 167
          paint(c, { ...customize(model.line), scene: id }, { reduced: true })
          node('span', b, tr(scenes[id]))
        }
      }
      button(actions, tr('This line'), () => apply(false)).dataset.apply = 'cue'
      button(actions, tr('Whole play'), () => apply(true), true).dataset.apply = 'play'
      node(
        'small',
        main,
        words(
          'Recordings stay with their lines. Drag a puppet to pose this cue.',
          '录音随台词保留。拖动皮偶调整本句身段。',
          '録音は台詞ごとに残ります。人形を動かしてこの場面の姿勢を決めます。',
          '녹음은 대사에 남습니다. 인형을 끌어 이 장면의 자세를 바꾸세요.',
        ),
        'act-hint',
      )
    }

    update()
  }
  bindStage(stage, {
    hits: () => (tab === 'plays' ? [] : hits),
    human: () => !!company(view),
    begin: () => pose,
    pose: (fields) => {
      pose = { ...pose, ...fields }
      view.pose = pose
      if (reduced.matches) tick(performance.now())
    },
    end: () => {},
  })
  draw()
}
