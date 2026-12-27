import { tr, local, words } from './language.js'
import {
  waveBytes,
  cut,
  listen,
  readTake,
  stopTake,
  rate,
  maxTake,
  limit,
  usedSeconds,
  takeCount,
} from './sound.js'
import { roles } from './play.js'

export function booth({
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
  canWrite,
  start,
}) {
  const play = model.play
  function show(index = model.i) {
    open(tr('Dubbing room'))
    const line = play.lines[index]
    const speaker = tr(roles[line.who])
    const rolesHere = [...new Set(play.lines.map((l) => l.who))]
    const rolesRow = node('div', sheet, '', 'cast-row')
    for (const r of rolesHere) {
      const group = play.lines.filter((l) => l.who === r)
      const next = play.lines.findIndex((l) => l.who === r && !l.take)
      const b = button(
        rolesRow,
        tr(roles[r]) + ' · ' + group.filter((l) => l.take).length + ' / ' + group.length,
        () => show(next >= 0 ? next : play.lines.findIndex((l) => l.who === r)),
      )
      b.setAttribute('aria-pressed', String(r === line.who))
    }
    const lines = node('div', sheet, '', 'verse')
    const prev = button(lines, '‹', () => show(index - 1))
    prev.setAttribute('aria-label', tr('Previous line'))
    prev.disabled = !index
    const script = node('div', lines)
    node(
      'small',
      script,
      tr('Line ') + (index + 1) + tr(' of ') + play.lines.length + '   ·   ' + speaker,
    )
    node('p', script, line.text || tr('Silent pause')).dir = 'auto'
    const next = button(lines, '›', () => show(index + 1))
    next.setAttribute('aria-label', tr('Next line'))
    next.disabled = index === play.lines.length - 1
    node(
      'p',
      sheet,
      takeCount(play) +
        tr(' voiced · ') +
        usedSeconds(play).toFixed(1) +
        ' / ' +
        limit +
        tr('s used · ') +
        maxTake +
        tr('s per line'),
      'quota',
    )
    const reel = node('div', sheet, '', 'sound-strip')
    const wave = node('canvas', reel)
    wave.width = 960
    wave.height = 132
    const status = node('span', reel)
    const controls = node('div', sheet, '', 'toolbar')
    const playSample = button(controls, words('Listen', '试听', '試聴', '미리 듣기'), () => {
      if (playing) {
        halt()
        return
      }
      try {
        listen(sample(), 0, halt)
        playing = true
        playSample.textContent = tr('Stop take')
      } catch {
        say(tr('Review the selected time range and try again.'))
      }
    })
    // beta.29 rejects audio.open in the manifest. Limit this fallback to an explicit file choice.
    const file = node('input', controls)
    file.type = 'file'
    file.accept =
      'audio/wav,audio/mpeg,audio/mp4,audio/flac,audio/webm,audio/ogg,.wav,.mp3,.m4a,.flac,.webm,.ogg'
    file.setAttribute('aria-label', tr('Choose a local voice file'))
    file.hidden = true
    const choose = button(
      controls,
      line.take ? tr('Replace voice') : tr('Choose voice file'),
      () => {
        halt()
        file.value = ''
        file.click()
      },
      true,
    )
    const revise = button(controls, tr('Edit take'), () =>
      editTake(Float32Array.from(line.take.pcm, (v) => v / 32768)),
    )
    revise.hidden = !line.take
    const erase = button(controls, tr('Remove take'), () => {
      const bar = node('div', controls, '', 'toolbar confirmation')
      erase.disabled = true
      revise.disabled = true
      choose.disabled = true
      node('b', bar, tr('Remove ') + speaker + tr('’s voice from this line?'))
      button(bar, tr('Keep take'), () => {
        bar.remove()
        erase.disabled = false
        revise.disabled = false
        choose.disabled = false
      })
      button(
        bar,
        tr('Remove voice'),
        () => {
          keep()
          delete line.take
          changed()
          refresh()
          jump(index)
          show(index)
        },
        true,
      ).classList.add('danger')
    })
    erase.hidden = !line.take
    const editor = node('div', sheet, '', 'mix')
    editor.hidden = true
    let from,
      to,
      gain,
      playing = false,
      samples,
      busy = false
    const led = node(
      'p',
      sheet,
      tr(
        'Record each part in Voice Memos or another recorder. Choose a file up to 16 MiB and 2 minutes. Only the attached excerpt is saved, locally.',
      ),
      'hint',
    )
    const bar = node('div', sheet, '', 'toolbar')
    if (line.take && sdk?.supports?.('audio.save')) {
      const exportTake = button(bar, local('Export take', '导出本句原声'), async () => {
        if (exportTake.disabled) return
        exportTake.disabled = true
        halt()
        try {
          const result = await sdk.audio.save({
            name: 'Shadowplay-' + roles[line.who] + '-' + (index + 1) + '.wav',
            bytes: waveBytes(line.take),
          })
          if (exportTake.isConnected)
            say(result?.downloaded ? tr('Export started.') : tr('Export cancelled.'))
        } catch {
          if (exportTake.isConnected) say(tr('Export unavailable. Check file permissions in Cove.'))
        } finally {
          exportTake.disabled = false
        }
      })
    }
    button(bar, tr('Type or transcribe'), () => {
      jump(index)
      mic()
    })
    button(bar, tr('Play from here'), () => {
      close()
      jump(index)
      start()
    })
    if (canWrite())
      button(
        bar,
        tr('Save play'),
        () => {
          jump(index)
          save()
        },
        !!takeCount(play),
      )
    const track = node('div', sheet, '', 'tracklist')
    node('h2', track, tr('Cast recordings'))
    for (const [n, cue] of play.lines.entries()) {
      const b = button(track, '', () => show(n))
      b.setAttribute('aria-pressed', String(index === n))
      node('b', b, n + 1 + ' · ' + tr(roles[cue.who]))
      node('span', b, cue.text || tr('Silent pause')).dir = 'auto'
      node('small', b, cue.take ? '✓ ' + (cue.take.pcm.length / rate).toFixed(1) + tr('s') : tr('Open'))
    }
    function halt() {
      stopTake()
      playing = false
      playSample.textContent = words('Listen', '试听', '試聴', '미리 듣기')
    }
    function sample() {
      return samples ? cut(samples, +from.value, +to.value, +gain.value / 100) : line.take
    }
    function draw() {
      const raw = samples || line.take?.pcm
      const ctx = wave.getContext('2d')
      ctx.clearRect(0, 0, 960, 132)
      const a = samples ? +from.value * rate : 0
      const z = samples ? +to.value * rate : raw?.length
      playSample.disabled = !raw
      status.textContent = raw
        ? (samples ? tr('Preview · ') : tr('Attached · ')) + ((z - a) / rate).toFixed(2) + tr('s')
        : tr('No recording on this line')
      for (let j = 0; j < 190; j++) {
        let h = 0
        const pos = Math.floor((j * (raw?.length || 0)) / 190)
        if (raw)
          for (let i = pos; i < ((j + 1) * raw.length) / 190; i += 4) h = Math.max(h, Math.abs(raw[i]))
        h = Math.max(1, Math.min(59, Math.sqrt(h / (samples ? 1 : 32768)) * 85))
        ctx.fillStyle = pos >= a && pos < z ? '#ffd477' : '#925232'
        ctx.fillRect(j * 5, 66 - h, 3, 2 * h)
      }
    }
    draw()
    file.onchange = async () => {
      if (!file.files?.length || busy) return
      busy = true
      choose.disabled = true
      erase.disabled = true
      revise.disabled = true
      say(tr('Reading the recording…'))
      let data
      try {
        data = await readTake(file.files[0])
      } catch (e) {
        if (editor.isConnected) say(e.message)
        return
      } finally {
        busy = false
        choose.disabled = false
        erase.disabled = false
        revise.disabled = false
      }
      if (editor.isConnected) editTake(data)
    }
    function editTake(data) {
      say('')
      halt()
      revise.hidden = true
      samples = data
      const duration = Math.floor((data.length / rate) * 100) / 100
      editor.replaceChildren()
      editor.hidden = false
      for (const b of [bar, led, erase, track]) b.hidden = true
      for (const b of [rolesRow, lines]) b.inert = true
      const buttons = node('div', editor, '', 'toolbar')
      let rangeError
      function slider(name, start, min, max, step, unit) {
        const label = node('label', editor, name)
        const value = node('output', label)
        const s = node('input', label)
        Object.assign(s, { type: 'range', min, max, step, value: start })
        s.setAttribute('aria-label', name)
        const print = () =>
          (value.textContent = Number(s.value).toFixed(unit === 's' ? 2 : 0) + tr(unit))
        s.oninput = () => {
          halt()
          print()
          update()
        }
        print()
        return s
      }
      from = slider(tr('Start'), 0, 0, duration - 0.1, 0.01, 's')
      to = slider(tr('End'), Math.min(duration, maxTake), 0.1, duration, 0.01, 's')
      gain = slider(tr('Volume'), 100, 10, 180, 5, '%')
      node(
        'p',
        editor,
        tr('Only this excerpt is kept. Use the arrows on each handle for fine adjustments.'),
        'hint',
      )
      button(buttons, tr('Discard preview'), () => show(index))
      const confirm = button(
        buttons,
        tr('Attach to ') + speaker,
        () => {
          if (rangeError) return
          const res = sample()
          if (!res.pcm.some((s) => Math.abs(s) > 30))
            return say(tr('This section sounds silent. Try a louder section.'))
          halt()
          keep()
          line.take = res
          line.seconds = Math.min(60, Math.ceil(res.pcm.length / rate + 0.12))
          changed()
          refresh()
          jump(index)
          show(index)
          say(tr('Voice attached to line ') + (index + 1) + tr('. Save the play to keep it.'))
        },
        true,
      )
      editor.append(buttons)
      function update() {
        const sec = +to.value - +from.value
        const projected = usedSeconds(play) - (line.take?.pcm.length || 0) / rate + sec
        rangeError =
          sec < 0.0999
            ? tr('Set the end after the start.')
            : sec > maxTake + 0.0001
              ? tr('Select up to 20 seconds.')
              : projected > limit
                ? tr('Trim this clip. A play holds 90 seconds of voice.')
                : ''
        draw()
        confirm.disabled = !!rangeError
        playSample.disabled = sec < 0.0999 || sec > maxTake + 0.0001
        say(rangeError)
      }
      update()
      editor.scrollIntoView({ block: 'nearest' })
    }
  }
  show()
}
