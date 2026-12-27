import { duet } from './duet.js'
import { opera } from './opera.js'
import { tr, local, chinese, words, currentLocale } from './language.js'
import { booth as openBooth } from './booth.js'
import { takeCount, scoreOnly, silence, stopTake, rate, usedSeconds } from './sound.js'
import { backstage } from './backstage.js'
import { audience } from './audience.js'
import { workshop } from './workshop.js'
import { directorDraft } from './director.js'
import { projection, record, videoFormat } from './film.js'
import {
  stories,
  company,
  setRole,
  nextTurn,
  motions,
  scenes as sets,
  roles,
  cue,
  parseText,
  transcript,
  estimate,
  maxLines,
  length,
  clock,
  valid,
} from './play.js'
import { paint } from './stage.js'
import { bytes, snapshot, sections } from './library.js'

const countLabel = (count, singular) =>
  count + ' ' + tr(singular) + (currentLocale() !== 'en' || count === 1 ? '' : 's')
const $ = (id) => document.getElementById(id)
const dialog = document.querySelector('dialog')
const sheet = $('sheet')
function node(tag, parent, text, style) {
  const el = document.createElement(tag)
  if (text !== undefined) el.textContent = text
  if (style) el.className = style
  parent.append(el)
  return el
}
function say(text) {
  $('message').textContent = text
}
function button(parent, text, fn, primary = false) {
  const el = node('button', parent, text, primary ? 'primary' : '')
  if ([tr('Delete play'), tr('Discard and switch')].includes(text)) el.classList.add('danger')
  el.onclick = fn
  return el
}
function row() {
  return node('div', sheet, '', 'toolbar')
}
function select(title, choices, key) {
  const el = node('select', node('label', sheet, title))
  Object.entries(choices).forEach(([k, v]) => el.add(new Option(v, k)))
  el.value = key
  return el
}
function field(title, text, max = 80, lines = 0) {
  const el = node(lines ? 'textarea' : 'input', node('label', sheet, title))
  el.value = text
  el.maxLength = max
  if (title === tr('Play title') || title === tr('Working title')) {
    const synchronize = () => {
      $('folio-title').textContent = el.value.trim() || tr('Untitled play')
    }
    synchronize()
    el.addEventListener('input', synchronize)
  }
  el.dir = 'auto'
  if (lines) el.rows = lines
  return el
}
function thumbnail(parent, line) {
  const canvas = node('canvas', parent)
  canvas.width = 384
  canvas.height = 200
  paint(canvas, line, { reduced: true })
}

export function sheets({
  model,
  library,
  sdk,
  voice,
  notify,
  refresh,
  changed,
  keep,
  select: jump,
  load,
  edit,
  start,
  pause,
}) {
  const supports = (name) => model.ready && !!sdk.supports?.(name)
  const season = audience({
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
  })
  const desk = workshop({
    sdk,
    model,
    supports,
    library,
    open,
    close,
    node,
    field,
    select,
    sheet,
    button,
    row,
    say,
    preview,
    notify,
    replace,
    load,
    edit,
    dialog,
  })
  let renderJob
  let recording = null,
    serial = 0,
    incoming,
    previousId,
    received = false,
    offline = false
  function booth() {
    openBooth({
      sdk,
      model,
      open,
      close,
      sheet,
      node,
      button,
      say,
      refresh,
      changed,
      keep,
      jump,
      mic,
      save,
      canWrite: () => model.ready && library.canWrite(),
      start,
    })
  }
  function addVoicePortal(copy) {
    const portal = button(sheet, '', booth)
    portal.className = 'studio-door'
    node('b', portal, tr('Dubbing room'))
    node('small', portal, copy)
    node('span', portal, '›')
    return portal
  }
  function open(title, room = '') {
    if (title === tr('Director’s table')) title = 'Director’s table'
    if (title === tr('Review web selection')) title = 'Review web selection'
    if (title === tr('Dubbing room')) title = 'Dubbing room'
    if (room || /Voice|Dubbing|Export stage|Review script/.test(title)) silence()
    dialog.className = 'paper ' + (room ? 'room ' + room : 'folio')
    if (!room) {
      const kind = /Voice &|Dubbing|Stage a duet/.test(title)
        ? 0
        : /Library|saved play/.test(title)
          ? 1
          : /Import|Review|Chat|Director|Working/.test(title)
            ? 2
            : /Voices/.test(title)
              ? 4
              : /Export/.test(title)
                ? 5
                : 3
      dialog.dataset.kind = kind
      dialog.dataset.action = /Delete|Leave/.test(title)
        ? 'warn'
        : title === 'Scenes'
          ? 'sets'
          : title === 'Library'
            ? 'library'
            : title === 'Save performance'
              ? 'save'
              : 'standard'
      dialog.style.setProperty('--across', (kind % 3) * 50 + '%')
      dialog.style.setProperty('--down', (kind > 2 ? 100 : 0) + '%')
      $('folio-tag').textContent = [
        tr('The recording booth'),
        tr('The repertoire'),
        tr('The writing desk'),
        tr('By lantern light'),
        tr('The orchestra'),
        tr('The projection room'),
      ][kind]
      $('folio-title').textContent = model.play.title
      $('folio-state').textContent =
        countLabel(model.play.lines.length, 'line') +
        '  ·  ' +
        clock(model.total) +
        '  ·  ' +
        takeCount(model.play) +
        tr(' voiced')
      if (title === 'Director’s table')
        $('folio-state').textContent = tr('Adapt a passage or continue a scene')
      if (title === 'Review web selection')
        $('folio-state').textContent = tr('Ask Cove · Review before adapting')
      if (title === 'Review a saved play') $('folio-state').textContent = tr('Choose a play to preview')
      $('plate-extra').replaceChildren()
      if (kind === 0 || kind === 4) {
        const chips = node('div', $('plate-extra'), '', 'billing')
        for (const actor of new Set(model.play.lines.map((l) => l.who))) {
          const group = model.play.lines.filter((l) => l.who === actor)
          const tag = node('span', chips, tr(roles[actor]))
          node('b', tag, group.filter((l) => l.take).length + ' / ' + group.length)
        }
      }
      if (kind === 3 || kind === 5) thumbnail($('plate-extra'), model.line)
      if (kind === 1 && title === 'Library') {
        const copy = node(
          'p',
          $('plate-extra'),
          words(
            'Ten plays · Ten interactive stories',
            '十部短剧 · 十部互动剧目',
            '短編十本・参加型十本',
            '단편 열 편 · 참여극 열 편',
          ),
        )
        copy.className = 'tagline'
      }
    }
    pause()
    sheet.replaceChildren()
    sheet.scrollTop = 0
    say('')
    $('heading').textContent = tr(title)
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    $('dismiss').focus()
    serial++
  }
  function close() {
    stopTake()
    desk.cancel()
    renderJob?.abort()
    renderJob = null
    sheet.replaceChildren()
    serial++
    dialog.close()
  }
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return
    const stops = [...dialog.querySelectorAll('button,input,textarea,[tabindex]')].filter(
      (el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length && !el.closest('[inert]'),
    )
    if (!stops.length) return e.preventDefault()
    const first = stops[0],
      last = stops.at(-1)
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    }
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  })
  $('dismiss').onclick = close
  dialog.oncancel = (e) => {
    e.preventDefault()
    if ($('dismiss').disabled) return
    close()
  }
  dialog.onclose = () => {
    if (recording) {
      if (recording.mic) sdk.speech.stopRecording().catch(() => {})
      recording = null
    }
  }
  function replace(action) {
    if (!model.dirty) return action()
    open('Leave this script?')
    node(
      'p',
      sheet,
      tr('You have unsaved changes. Save them in your library before switching, or discard them.'),
    )
    const bar = row()
    button(bar, tr('Keep editing'), close)
    if (library?.canWrite() && model.ready) button(bar, tr('Save first'), () => save(action))
    button(bar, tr('Discard and switch'), action, true)
  }
  const companyRoom = (tab = 'plays') =>
    opera({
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
    })
  function scenes() {
    open('Scenes')
    const grid = node('div', sheet, '', 'grid')
    let chosen = model.line.scene
    const buttons = sets.map((name, i) => {
      const btn = button(grid, '', () => {
        chosen = i
        buttons.forEach((b, n) => b.setAttribute('aria-pressed', n === i))
      })
      btn.setAttribute('aria-pressed', i === chosen)
      thumbnail(btn, { ...model.line, scene: i, light: 100 })
      node('span', btn, tr(name))
      return btn
    })
    const label = node('label', sheet)
    const output = node('span', label)
    const range = node('input', label)
    Object.assign(range, { type: 'range', min: 45, max: 125, value: model.line.light })
    range.oninput = () => {
      output.textContent = tr('Lamp brightness · ') + range.value + '%'
      buttons.forEach((b, i) =>
        paint(b.firstChild, { ...model.line, scene: i, light: +range.value }, { reduced: true }),
      )
    }
    range.oninput()
    function apply(lines) {
      keep()
      for (const line of lines) {
        line.scene = chosen
        line.light = +range.value
      }
      changed()
      refresh()
      close()
    }
    const bar = row()
    button(bar, tr('This line'), () => apply([model.line]))
    button(bar, tr('Whole play'), () => apply(model.play.lines), true)
    season.invite(sheet)
    node('h2', sheet, tr('Repertoire'))
    node('p', sheet, tr('Try a complete play with a different setting.'))
    repertory()
  }
  function repertory() {
    for (const play of stories) {
      const b = button(sheet, '', () =>
        replace(() => {
          load({ play, original: stories.indexOf(play) })
          close()
          notify(play.title + ' · ' + clock(length(play)))
        }),
      )
      b.className = 'item'
      thumbnail(b, play.lines[0])
      const info = node('span', b, play.title)
      node(
        'small',
        info,
        countLabel(play.lines.length, 'line') +
          ' · ' +
          clock(length(play)) +
          ' · ' +
          tr(sets[play.lines[0].scene]),
      )
    }
  }
  function save(after) {
    if (!model.ready || !library.canWrite()) return notify(tr('Saving is unavailable on this device.'))
    open('Save performance')
    const title = field(tr('Play title'), model.play.title)
    title.addEventListener('input', () => say(''))
    node(
      'p',
      sheet,
      countLabel(model.play.lines.length, 'line') +
        ' · ' +
        clock(model.total) +
        tr(' · Poses, lamps and timing are saved in this copy. ') +
        (takeCount(model.play)
          ? countLabel(takeCount(model.play), 'voice take') +
            ' (' +
            usedSeconds(model.play).toFixed(1) +
            tr('s) · Stored in this library. Chat and script exports omit audio.')
          : tr('No voice files attached.')),
    )
    const bar = row()
    let pending = false
    async function commit(copy) {
      if (pending) return
      const play = { ...model.play, title: title.value.trim() }
      if (!valid(scoreOnly(play))) {
        title.focus()
        return say(tr('Enter a title up to 80 characters and check the script.'))
      }
      pending = true
      title.disabled = true
      bar.inert = true
      say(tr('Saving performance…'))
      $('dismiss').disabled = true
      const key = serial
      try {
        const record = await library.save(play, copy ? null : model.id, model.revision)
        if (key !== serial) return
        if (!record) return say(tr('This play changed elsewhere. Save a copy to keep your edits.'))
        Object.assign(model, record, { dirty: false })
        model.original = -1
        model.play.title = play.title
        refresh()
        close()
        notify(tr('Saved to Library'))
        after?.()
      } catch {
        say(
          tr(
            'Save failed. Check edit access and library space. Export a movie to keep your performance.',
          ),
        )
      } finally {
        pending = false
        title.disabled = false
        bar.inert = false
        $('dismiss').disabled = false
      }
    }
    if (model.id) button(bar, tr('Save a copy'), () => commit(true))
    button(bar, model.id ? tr('Update play') : tr('Save to Library'), () => commit(false), true)
    title.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) commit(false)
    }
    title.focus()
  }

  function movie() {
    open('Export stage')
    const canvas = node('canvas', sheet)
    const draw = projection(canvas, model.play)
    const key = serial
    const time = Math.min(model.total, model.time)
    draw(time)
    silence()
    const voiced = takeCount(model.play)
    const available = videoFormat(voiced > 0)
    node(
      'p',
      sheet,
      available
        ? (voiced
            ? tr('Render ') + countLabel(voiced, 'recorded line') + tr(' with captions (')
            : tr('Render a silent, captioned movie (')) +
            clock(model.total) +
            tr('). Keep this view open. Cove reviews the finished file before export.')
        : tr('Movie recording is unavailable here. Export the current frame with captions.'),
    )
    node(
      'p',
      sheet,
      tr('Only attached voices are included. Cove speech and foyer music stay out of the movie.'),
      'hint',
    )
    if (sdk.ui.getContext().phone)
      node(
        'p',
        sheet,
        tr('Video needs Local HTTPS pairing. For standard pairing, choose a still.'),
        'hint',
      )
    const bar = row()
    async function send(file) {
      try {
        const response = await sdk.media.export(file)
        if (key === serial) say(response.downloaded ? tr('Export started.') : tr('Export cancelled.'))
      } catch {
        if (key === serial)
          say(tr('Could not confirm the export. Check your destination and file permissions.'))
      }
    }
    const still = button(bar, tr('Export still'), () => {
      try {
        draw(time)
        send({ name: 'Shadowplay.png', dataUrl: canvas.toDataURL('image/png') })
      } catch {
        say(tr('Image unavailable. Use Export script in Library.'))
      }
    })
    if (!available) return
    const render = button(
      bar,
      tr('Render movie'),
      async () => {
        renderJob = new AbortController()
        const stop = () => renderJob?.abort()
        const hide = () => {
          if (document.hidden) stop()
        }
        const cancel = button(bar, tr('Cancel'), stop)
        render.hidden = true
        still.disabled = true
        document.addEventListener('visibilitychange', hide)
        try {
          const file = await record(
            canvas,
            draw,
            model.play,
            (t) => say(tr('Rendering ') + clock(t) + ' / ' + clock(model.total)),
            renderJob.signal,
          )
          if (key !== serial) return
          say(tr('Ready to review · ') + file.name)
          button(bar, tr('Review movie in Cove'), () => send(file), true)
        } catch {
          if (key === serial) {
            say(
              tr('Rendering stopped. Keep this view open and the file under 32 MiB, or export a still.'),
            )
            draw(time)
            render.hidden = false
          }
        } finally {
          document.removeEventListener('visibilitychange', hide)
          if (key === serial) renderJob = null
          still.disabled = false
          cancel.remove()
        }
      },
      true,
    )
  }

  async function catalog() {
    open('Library')
    const door = button(sheet, '', () => companyRoom())
    door.className = 'marquee opera-door'
    node('b', door, tr('Peking opera'))
    node(
      'small',
      door,
      tr('Zhao Yun') + ' · ' + tr('Bai Suzhen') + ' · ' + tr('Zhang Fei') + ' · ' + tr('Ferryman Qiao'),
    )
    node('span', door, '›')
    season.invite(sheet)
    const key = serial
    const bar = row()
    button(
      bar,
      tr('New play'),
      () =>
        replace(() => {
          load({ play: { title: tr('Untitled play'), lines: [cue()] } })
          edit(true)
          close()
          $('words').focus()
        }),
      true,
    )
    button(bar, tr('Import'), () => paste())
    button(bar, tr('Director’s table'), () => desk.studio())
    if (supports('files.save'))
      button(bar, tr('Export script'), async () => {
        try {
          const result = await sdk.files.save({
            name: 'shadowplay.json',
            text: JSON.stringify(scoreOnly(model.play), null, 2),
          })
          if (key === serial)
            say(result.downloaded ? tr('Script download started.') : tr('Export cancelled.'))
        } catch {
          say(tr('Export unavailable. Check file permissions in Cove.'))
        }
      })
    if (supports('media.export')) button(bar, tr('Export stage'), movie)
    if (takeCount(model.play))
      node(
        'p',
        sheet,
        tr('Script files contain no audio. Choose Export stage for a voiced movie.'),
        'hint',
      )
    node('h2', sheet, tr('Saved here'))
    const items = node('div', sheet)
    const more = button(sheet, tr('Show older plays'), () => list())
    more.hidden = true
    let cursor
    async function list() {
      more.hidden = true
      try {
        if (!model.ready) throw Error()
        const data = await library.list(cursor)
        if (serial !== key) return
        if (!data.length)
          node(
            'p',
            items,
            cursor ? tr('All plays shown.') : tr('Your saved plays will appear here.'),
            'blank-shelf',
          )
        for (const record of data) {
          const { id, title, revision, updated } = record
          const item = node('div', items, '', 'toolbar saved-play')
          const b = button(item, '', async () => {
            try {
              const production = await library.get(id)
              if (serial === key)
                replace(() => {
                  load(production)
                  close()
                  notify(tr('Opened from Library'))
                })
            } catch {
              say(tr('Could not open this play. Refresh Library and try again.'))
            }
          })
          b.style.flex = '1'
          b.style.overflowWrap = 'anywhere'
          node('span', b, title).dir = 'auto'
          node(
            'small',
            b,
            (record.dubbed ? tr(' · Voiced · ') : ' · ') +
              new Date(updated).toLocaleDateString(local('en-US', 'zh-CN')),
          )
          if (library.canWrite() && !sdk.ui.getContext().phone)
            button(item, tr('Delete'), () => {
              open('Delete play?')
              $('folio-title').textContent = title
              $('folio-state').textContent =
                (record.dubbed ? tr('Includes voice takes · ') : tr('Saved · ')) +
                new Date(updated).toLocaleDateString(local('en-US', 'zh-CN'))
              $('plate-extra').replaceChildren()
              const selection = serial
              library
                .get(id, false)
                .then((saved) => {
                  if (serial === selection && saved.revision === revision)
                    thumbnail($('plate-extra'), saved.play.lines[0])
                })
                .catch(() => {})
              node(
                'p',
                sheet,
                tr('Permanently delete “') +
                  title +
                  '”' +
                  (record.dubbed ? tr(' and its voice takes') : '') +
                  tr(' from this library?'),
              ).style.overflowWrap = 'anywhere'
              const bar = row()
              button(bar, tr('Cancel'), catalog)
              button(
                bar,
                tr('Delete play'),
                async () => {
                  try {
                    if (!(await library.remove(id, revision)))
                      return say(tr('This record changed. Reopen Library first.'))
                    if (model.id === id) {
                      model.id = null
                      model.revision = null
                      changed()
                    }
                    catalog()
                  } catch {
                    say(tr('Could not confirm deletion. Check Library and your access.'))
                  }
                },
                true,
              )
            })
        }
        cursor = data.at(-1)
        more.hidden = data.length < 12
      } catch {
        node('p', items, tr('Library unavailable. Reopen in Cove to retry.'))
      }
    }
    list()
    node('h2', sheet, tr('Repertoire'))
    repertory()
  }

  function importPlay(play, index = 0) {
    replace(() => {
      load({ play }, index)
      changed()
      edit(true)
      close()
      incoming = null
      $('inbox').hidden = true
    })
  }
  function paste(input = '', title = tr('New play')) {
    open('Import script')
    $('folio-state').textContent = tr('Enter one line per speaker')
    const name = field(tr('Play title'), title)
    const area = field(tr('Dialogue'), input, 36000, 7)
    area.placeholder = tr('Fox: Where is the moon?\nRabbit: Look down.')
    node(
      'p',
      sheet,
      words(
        'One turn per line. Start with a name and a colon.',
        '每行一句，在角色名后加冒号。',
        '一行に一つの台詞。役名の後にコロンを付けます。',
        '한 줄에 대사 하나씩, 배역 뒤에 콜론을 붙이세요.',
      ) +
        ' ' +
        roles.map(tr).join(' · '),
      'hint',
    )
    const summary = node('p', sheet)
    const parse = () => parseText(area.value, name.value.trim() || tr('New play'), model.line.scene)
    area.oninput = () => {
      try {
        const play = parse()
        summary.textContent = countLabel(play.lines.length, 'line') + ' · ' + clock(length(play))
        $('folio-state').textContent = summary.textContent
      } catch (e) {
        summary.textContent = e.message
        $('folio-state').textContent = tr('Enter one line per speaker')
      }
    }
    if (input) area.oninput()
    button(row(), tr('Storyboard or adapt'), () => desk.studio(area.value, name.value, 'adapt'))
    const bar = row()
    const key = serial
    if (supports('files.open'))
      button(bar, tr('Open file'), async () => {
        try {
          const file = await sdk.files.open()
          if (!file || key !== serial) return
          if (/\.json$/i.test(file.name)) {
            const play = JSON.parse(file.text)
            if (!valid(play)) throw Error()
            return preview(play)
          }
          if (file.text.length > 36000)
            return say(tr('Choose a shorter passage of up to 36,000 characters.'))
          area.value = file.text
          area.oninput()
        } catch {
          say(tr('Use a text script or a Shadowplay JSON export. Check file access in Cove.'))
        }
      })
    button(
      bar,
      tr('Review lines'),
      () => {
        try {
          preview(parse())
        } catch (e) {
          say(e.message)
        }
      },
      true,
    )
  }
  function preview(play, index = 0, { web, back, generated } = {}) {
    open('Review script')
    const name = field(tr('Play title'), play.title)
    const summary = node(
      'p',
      sheet,
      countLabel(play.lines.length, 'line') +
        ' · ' +
        clock(length(play)) +
        (generated ? tr(' · AI draft · Review all directions.') : '') +
        (web ? tr(' · Save to confirm this delivery with Ask Cove.') : tr(' · Review before staging.')),
    )
    const showButtons = () => {
      const bar = row()
      if (back) button(bar, tr('Back to source'), back)
      if (web) {
        const submit = button(
          bar,
          tr('Save reviewed script'),
          () => {
            play.title = name.value.trim() || tr('Web adaptation')
            desk.collect(web, play, submit)
          },
          true,
        )
        button(bar, tr('Cancel'), close)
        return
      }
      if (play.lines.length + model.play.lines.length <= maxLines)
        button(bar, tr('Append'), () => {
          const start = model.play.lines.length
          keep()
          model.play.lines.push(...play.lines)
          changed()
          refresh()
          jump(start)
          edit(true)
          close()
          incoming = null
          $('inbox').hidden = true
        })
      button(
        bar,
        tr('Open as new'),
        () => {
          play.title = name.value.trim() || tr('New play')
          importPlay(play, index)
        },
        true,
      )
    }
    showButtons()
    let animation
    updateDuration()
    function updateDuration() {
      $('folio-state').textContent =
        countLabel(play.lines.length, 'line') + ' · ' + clock(length(play)) + tr(' · Draft')
      summary.textContent = summary.textContent.replace(/\d+:\d+/, clock(length(play)))
    }
    play.lines.forEach((line, i) => {
      const top = node('div', sheet, '', 'cue-title')
      const label = node('label', top, tr('Line ') + (i + 1))
      const seconds = node('small', top, line.seconds + tr('s'))
      const preview = node('div', sheet, '', 'playbill')
      preview.hidden = true
      const playLine = button(top, tr('Try cue'), () => {
        if (animation) animation()
        const stage = node('canvas', preview)
        stage.width = 768
        stage.height = 400
        const words = node('p', preview, line.text || tr('Silent pause'))
        words.dir = 'auto'
        preview.hidden = false
        let frame
        const stop = () => {
          cancelAnimationFrame(frame)
          preview.hidden = true
          preview.replaceChildren()
          playLine.textContent = tr('Try cue')
          playLine.onclick = start
          animation = null
        }
        const start = playLine.onclick
        animation = stop
        playLine.textContent = tr('Stop')
        playLine.onclick = stop
        const begin = performance.now()
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
        function show(now) {
          if (!preview.isConnected) {
            stop()
            return
          }
          const t = Math.max(0, now - begin) / 1000
          if (t >= line.seconds) {
            stop()
            return
          }
          paint(stage, line, { t, progress: t / line.seconds, reduced })
          frame = requestAnimationFrame(show)
        }
        show(begin)
      })
      const group = node('div', sheet, '', 'two')
      group.style.gridTemplateColumns = 'minmax(100px,1fr) minmax(0,2.4fr)'
      const role = node('select', group)
      role.setAttribute('aria-label', tr('Speaker ') + (i + 1))
      roles.forEach((r, i) => role.add(new Option(tr(r), i)))
      role.value = line.who
      const words = node('textarea', group)
      words.setAttribute('aria-label', label.textContent)
      Object.assign(words, { value: line.text, rows: 2, maxLength: 240, dir: 'auto' })
      words.oninput = () => {
        line.text = words.value.replace(/[\r\n]+/g, ' ')
        line.seconds = estimate(line.text)
        seconds.textContent = line.seconds + tr('s')
        updateDuration()
      }
      const blocking = node('div', sheet, '', 'two directions')
      for (const [key, choices] of [
        ['scene', sets],
        ['motion', motions],
      ]) {
        const choice = node('select', blocking)
        choice.setAttribute('aria-label', (key === 'scene' ? tr('Set ') : tr('Action ')) + (i + 1))
        choices.forEach((value, index) => choice.add(new Option(tr(value), index)))
        choice.value = line[key]
        choice.onchange = () => (line[key] = +choice.value)
      }
      const motion = blocking.lastChild
      motion.disabled = line.who === 2
      role.onchange = () => {
        setRole(line, +role.value)
        motion.disabled = line.who === 2
        if (motion.disabled) {
          line.motion = 0
          motion.value = '0'
        }
      }
    })
    if (play.lines.length > 3) showButtons()
  }

  function chat(brief = 'share') {
    open('Chat')
    node(
      'p',
      sheet,
      tr(
        'Share a passage or answer with Shadowplay from Chat, or paste dialogue here. Nothing is sent automatically.',
      ),
    )
    const options = row()
    button(options, tr('Paste script'), () => paste())
    button(options, tr('Director’s table'), () => desk.studio())
    if (incoming) button(options, tr('Review incoming'), receive)
    if (supports('ui.reviewContext'))
      button(options, tr('Review saved plays'), async () => {
        try {
          const { ok } = await sdk.ui.reviewContext()
          if (ok) close()
          else say(tr('Review was not opened.'))
        } catch {
          say(tr('Review unavailable. Check Chat access in Cove.'))
        }
      })
    if (!supports('chat.addToDraft')) {
      node('p', sheet, tr('Adding to a Chat draft is unavailable in this view.'))
      return
    }
    node('h2', sheet, tr('Add to a draft'))
    const parts = sections(model.play)
    const choices = { line: tr('Current line') }
    parts.forEach(
      (_, i) => (choices[i] = parts.length === 1 ? tr('Full script') : tr('Script part ') + (i + 1)),
    )
    const choice = select(tr('Include'), choices, '0')
    const direction = select(
      tr('Ask Chat to'),
      {
        share: tr('Share as reference'),
        ending: tr('Write a different ending'),
        next: tr('Continue this scene'),
        rehearse: tr('Direct a faster duet'),
      },
      brief,
    )
    node(
      'p',
      sheet,
      tr(
        'Review the draft in Chat before sending. Share its answer back to Shadowplay to audition or append the new lines.',
      ),
      'hint',
    )
    const text = field(tr('Review and edit'), '', 16384, 6)
    direction.onchange = choice.onchange = () => {
      const source =
        model.play.title +
        '\n' +
        (choice.value === 'line' ? transcript({ lines: [model.line] }) : parts[choice.value].content)
      text.value = directorDraft(direction.value, source)
    }
    choice.onchange()
    const submit = button(
      row(),
      tr('Add to Chat draft'),
      async () => {
        if (!text.value.trim() || bytes(text.value) > 16384)
          return say(tr('Use a nonempty excerpt up to 16 KiB.'))
        submit.disabled = true
        const key = serial
        try {
          const { ok } = await sdk.chat.addToDraft(text.value)
          if (!ok) throw Error()
          if (key === serial) close()
          notify(tr('Added to draft. Review it in Chat.'))
        } catch {
          say(tr('Could not add to the draft. Reopen from the intended chat.'))
        } finally {
          submit.disabled = false
        }
      },
      true,
    )
  }

  function voices() {
    open('Voices')
    addVoicePortal(tr('Attach and trim your own recordings'))
    node(
      'p',
      sheet,
      tr(
        'Attached voices play first. Choose how to perform the remaining lines. Captions work offline.',
      ),
    )
    const engines = voice.engines()
    if (!engines[voice.engine]) voice.engine = 'captions'
    const engine = select(tr('Performance'), engines, voice.engine)
    engine.onchange = () => (voice.engine = engine.value)
    if (Object.keys(engines).length > 1) {
      const language = select(
        tr('Reading and transcription language'),
        { auto: tr('Detect per line'), en: tr('English'), zh: tr('Chinese'), ja: tr('Japanese') },
        voice.language,
      )
      language.onchange = () => (voice.language = language.value)
      node(
        'p',
        sheet,
        tr(
          'Dubbing starts when you press Play. Each line needs review unless automatic reading is approved. Missing voices fall back to captions.',
        ),
        'hint',
      )
      if (engines.managed) {
        const ids = sdk.ui.getContext().modelRoles || []
        node('h2', sheet, tr('Cove voice roles'))
        node(
          'p',
          sheet,
          words(
            'Assign voices in Cove settings. Unassigned parts use the default voice.',
            '在 Cove 设置中分配角色声音，未分配时使用默认声音。',
            'Cove の設定で役ごとの声を選びます。未設定なら既定の声を使います。',
            'Cove 설정에서 배역별 목소리를 정하세요. 지정하지 않으면 기본 음성이 나옵니다.',
          ),
          'hint',
        )
        node(
          'p',
          sheet,
          roles
            .map(
              (r) =>
                tr(r) +
                ' · ' +
                (ids.includes(r.toLowerCase().replaceAll(' ', '-'))
                  ? local('assigned', '已指定')
                  : local('default', '默认')),
            )
            .join('   /   '),
        )
      }
      if (supports('speech.setAutoplay')) {
        const approved = !!sdk.ui.getContext().speechAutoplay
        button(
          row(),
          approved ? tr('Turn off automatic reading') : tr('Allow automatic reading…'),
          async () => {
            try {
              await sdk.speech.setAutoplay({ enabled: !approved })
              voices()
            } catch {
              say(tr('Automatic reading could not be changed.'))
            }
          },
        )
      }
    } else
      node(
        'p',
        sheet,
        tr('Only captions are available here. Check speech permissions and local voices in Cove.'),
      )
    button(row(), tr('Done'), close, true)
  }
  function mic() {
    open('Voice & dialogue')
    const portal = addVoicePortal(tr('Use your own voice · Import a recording'))
    const canRecord = supports('speech.record') && supports('speech.stopRecording')
    const canFile = supports('speech.transcribe')
    node(
      'p',
      sheet,
      canRecord || canFile
        ? tr(
            'Cove microphone input becomes text. For your actual voice, use a recording in the Dubbing room.',
          )
        : tr(
            'Type a line below. Recording needs a supported Cove view, microphone access and a transcription model.',
          ),
    )
    const who = select(tr('Speaker'), roles.map(tr), model.line.who)
    const area = field(tr('Review dialogue'), model.line.text, 240, 4)
    let rec, stop, file
    const meter = node('meter', sheet)
    Object.assign(meter, { id: 'level', min: 0, max: 5, value: 0, hidden: true })
    meter.setAttribute('aria-label', tr('Microphone level'))
    const status = node('p', sheet, '', 'hint')
    const bar = row()
    const reasons = {
      model_required: tr('Install a local transcription model in Cove.'),
      no_signal: tr('No microphone signal. Try again.'),
      no_speech: tr('No speech detected. Try again.'),
      no_transcript: tr('No words recognized. Try again.'),
      microphone_unavailable: tr('Microphone unavailable. Check access.'),
    }
    async function capture(isMic) {
      if (recording) return
      say('')
      const session = { mic: isMic, status, meter }
      recording = session
      silence()
      const locked = [rec, file, apply, add, area, who, portal].filter(Boolean)
      locked.forEach((b) => (b.disabled = true))
      status.textContent = isMic ? tr('Opening microphone…') : tr('Choose audio in Cove.')
      if (isMic) {
        stop.hidden = false
        meter.hidden = false
      }
      try {
        const result = isMic
          ? await sdk.speech.record(voice.language === 'auto' ? {} : { language: voice.language })
          : await sdk.speech.transcribe()
        if (recording !== session) return
        if (result?.text?.trim()) {
          if (result.text.length > 240) {
            recording = null
            return paste(tr(roles[who.value]) + ': ' + result.text)
          }
          area.value = result.text.trim().replace(/[\r\n]+/g, ' ')
          say(tr('Review the transcription before using it.'))
        } else say(reasons[result?.reason] || tr('No transcript returned. You can type a line.'))
      } catch {
        if (recording === session)
          say(tr('Transcription unavailable. Check Cove access and the local model, or type below.'))
      } finally {
        if (recording === session) {
          recording = null
          status.textContent = ''
          locked.forEach((b) => (b.disabled = false))
          if (stop) stop.hidden = true
          meter.hidden = true
        }
      }
    }
    if (canRecord) {
      rec = button(bar, tr('Record & transcribe'), () => capture(true))
      stop = button(
        bar,
        tr('Stop recording'),
        async () => {
          try {
            await sdk.speech.stopRecording()
          } catch {
            say(tr('Could not stop the microphone. Close this window to cancel.'))
          }
        },
        true,
      )
      stop.hidden = true
    }
    if (canFile) file = button(bar, tr('Transcribe file'), () => capture(false))
    function use(add) {
      if (!area.value.trim()) return say(tr('Enter a line first.'))
      const text = area.value.trim().replace(/[\r\n]+/g, ' ')
      const line = model.line
      keep()
      if (add) {
        model.play.lines.splice(++model.i, 0, nextTurn(line, text, +who.value))
      } else {
        setRole(line, +who.value)
        Object.assign(line, {
          text,
          seconds: line.take ? line.seconds : estimate(text),
        })
      }
      changed()
      refresh()
      jump(model.i)
      close()
      edit(true)
    }
    const actions = row()
    const add =
      model.play.lines.length < maxLines ? button(actions, tr('Insert after'), () => use(true)) : null
    const apply = button(actions, tr('Replace line ') + (model.i + 1), () => use(false), true)
  }
  function help() {
    open('Working the puppets')
    for (const [title, copy] of [
      [
        tr('Set a pose'),
        tr(
          'Drag a hip or its long rod to move a puppet. Turn a head, a shoulder, a paw, the fox’s tail or the rabbit’s ears. Each line remembers its own pose.',
        ),
      ],
      [
        tr('Cast two voices'),
        tr(
          'In Voices, open the Dubbing room. Choose a recording for Fox, trim the waveform and attach it. Switch to Rabbit for the other voice. Save the play, then use Library and Export stage to make a voiced movie.',
        ),
      ],
      [
        tr('Rehearse'),
        tr(
          'Open Script to choose a line, speaker, action and duration. The score shows dialogue timing. Drag it to seek. Voices adds optional dubbing.',
        ),
      ],
      [
        tr('Peking opera'),
        words(
          'Open Opera to play a scene. In Cast, choose the left or right actor, or perform solo. F and R select the left and right puppets. C and V turn a wrist. Sing is a stage gesture. Attach your own singing in the Dubbing room.',
          '从京戏开演，在选角中安排左右角色或独角戏。F、R 选择左角、右角，C、V 转腕。唱段为表演身段，可在配音间加入自己的唱腔。',
          '京劇で演目を選び、配役で左右の役や一人芝居を決めます。F と R で左右の役を選択し、C と V で手首を回します。歌う動作に合わせて吹き替え室で自分の歌声を追加できます。',
          '경극에서 공연을 고르고 배역에서 왼쪽과 오른쪽 인물 또는 독백극을 선택하세요. F와 R로 인물을 골라 C와 V로 손목을 돌립니다. 노래 동작에 맞춰 더빙실에서 직접 부른 노래를 넣으세요.',
        ),
      ],
      [
        tr('Use the keyboard'),
        tr(
          'Focus the stage. F selects Fox and R selects Rabbit. Use arrows to move, A / D for head, W / S for arm, Q / E for shoulder and Z / X for tail or ears. C / V turn the fox’s wrist. Space plays or pauses. Escape stops.',
        ),
      ],
      [
        tr('Backstage'),
        tr(
          'Pick a guest puppet, a prop or a new dye. Use This line or Whole play to apply the design. Select a guest in Speaker to give them dialogue. G selects the guest for the arrow keys.',
        ),
      ],
      [
        tr('Audience night'),
        tr(
          'Choose Audience and pick a show. Vote twice in each show. Your route is remembered when writing is available. Save a cut to keep your edits.',
        ),
      ],
      [
        tr('Direct a new scene'),
        tr(
          'Open Director’s table in Library to stage prose or write a sequel. In Chat, pick a direction and review the draft. Share an answer back to append the new dialogue.',
        ),
      ],
      [
        tr('Keep a play'),
        tr(
          'Save stores a local copy. Find it in Library. Import a new script from Chat or a file. Review every outgoing draft in Chat.',
        ),
      ],
    ]) {
      node('h2', sheet, title)
      node('p', sheet, copy)
    }
    if (supports('ui.requestExpand') && sdk.ui.getContext().surface === 'panel')
      button(row(), tr('Expand panel'), async () => {
        try {
          if ((await sdk.ui.requestExpand()).ok) close()
          else say(tr('More room is unavailable.'))
        } catch {
          say(tr('Could not expand this panel.'))
        }
      })
  }
  function receive() {
    if (!incoming) return
    if (incoming.text) return paste(incoming.text)
    if (incoming.plays.length === 1) return preview(incoming.plays[0], incoming.index)
    open('Review a saved play')
    incoming.plays.forEach((play) => (button(sheet, play.title, () => preview(play)).className = 'item'))
  }
  function context(ctx) {
    if (
      ['preparing', 'playing'].includes(ctx.speechPlayback) ||
      ['recording', 'opening'].includes(ctx.speechRecording)
    )
      silence()
    voice.context(ctx)
    if (recording?.mic) {
      recording.status.textContent =
        {
          opening: tr('Opening microphone…'),
          recording: tr('Recording…'),
          transcribing: tr('Transcribing locally…'),
        }[ctx.speechRecording] || ''
      recording.meter.value = ctx.speechInputLevel || 0
    }
    $('save').disabled = !model.ready || !library.canWrite()
    if (ctx.phone) {
      if (ctx.connected === false && !offline) {
        offline = true
        $('connection').hidden = false
      }
      if (ctx.connected && offline) {
        offline = false
        $('connection').hidden = true
        const id = model.id,
          revision = model.revision
        if (id)
          library
            .get(id)
            .then((row) => {
              if (model.id === id && row.revision !== revision)
                notify(tr('Saved play changed. Reopen Library or save a copy.'))
            })
            .catch(() => notify(tr('Check Library before saving again.')))
      }
    }
    if (ctx.surface !== 'panel') return
    desk.browser(ctx)
    if (ctx.suggestedText?.text && !received) {
      received = true
      incoming = { text: ctx.suggestedText.text }
      $('inbox').hidden = false
      if (!model.dirty && !dialog.open) receive()
    }
    if (ctx.handoff && ctx.handoff.id !== previousId) {
      previousId = ctx.handoff.id
      try {
        const plays = ctx.handoff.snapshot.items.map(snapshot)
        if (!plays.length) throw Error()
        let trial
        try {
          trial = JSON.parse(ctx.handoff.text)
        } catch {}
        const play = plays[trial?.item]
        const chosen =
          play &&
          Number.isInteger(trial?.item) &&
          Number.isInteger(trial?.line) &&
          play.lines[trial.line]
        incoming = { plays: chosen ? [play] : plays, index: chosen ? trial.line : 0 }
        $('inbox').hidden = false
        if (!dialog.open && !model.dirty) receive()
      } catch {
        notify(tr('Could not read the saved selection. Your script is unchanged.'))
      }
    }
  }
  return {
    booth,
    duet: () => duet({ model, open, close, node, button, sheet, row, jump, booth, say }),
    translate: () => {
      season.translate()
      desk.translate()
    },
    audience: season.house,
    opera: () => companyRoom(),
    chest: () =>
      company(model.line)
        ? companyRoom('cast')
        : backstage({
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
          }),
    curtain: season.vote,
    resetTour: season.reset,
    studio: () => desk.studio(),
    context,
    receive,
    scenes,
    save,
    mic,
    library: catalog,
    paste,
    chat,
    voices,
    help,
  }
}
