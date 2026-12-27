import { tr } from './language.js'
import { takeCount, prepareMix, energy } from './sound.js'
import { length, locate, roles } from './play.js'
import { paint } from './stage.js'

export function videoFormat(withVoice = false) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null
  if (withVoice)
    return ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp8,opus'].find((t) =>
      MediaRecorder.isTypeSupported(t),
    )
  return ['video/mp4;codecs=avc1.42E01F', 'video/webm;codecs=vp8', 'video/webm'].find((type) =>
    MediaRecorder.isTypeSupported(type),
  )
}

function wrap(c, text) {
  const rows = []
  let fragment = ''
  const segments = new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text)
  for (const { segment } of segments) {
    if (c.measureText(fragment + segment).width > 1040 && fragment) {
      rows.push(fragment.trim())
      fragment = ''
    }
    if (c.measureText(segment).width > 1040) {
      for (const { segment: unit } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(
        segment,
      )) {
        if (c.measureText(fragment + unit).width > 1040) {
          rows.push(fragment)
          fragment = ''
        }
        fragment += unit
      }
    } else fragment += segment
  }
  rows.push(fragment.trim())
  return rows
}

export function projection(canvas, play) {
  canvas.width = 1152
  canvas.height = 720
  const stage = document.createElement('canvas')
  stage.width = 1152
  stage.height = 600
  const c = canvas.getContext('2d')
  c.textAlign = 'center'
  c.font = '32px Georgia,serif'
  const subtitles = play.lines.map((l) => wrap(c, l.text))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (time) => {
    const { line, i, progress } = locate(play, time)
    paint(stage, line, {
      t: time,
      progress,
      reduced,
      level: line.take ? energy(line.take, progress * line.seconds) : null,
    })
    c.drawImage(stage, 0, 0)
    c.fillStyle = '#240d06'
    c.fillRect(0, 600, 1152, 120)
    c.font = 'bold 23px Georgia,serif'
    c.fillStyle = '#dca45f'
    c.fillText('—  ' + tr(roles[line.who]) + '  —', 576, 629)
    c.font = '32px Georgia,serif'
    c.fillStyle = '#fff2cb'
    const pages = Math.ceil(subtitles[i].length / 2)
    const begin = Math.min(pages - 1, Math.floor(progress * pages)) * 2
    const rows = subtitles[i].slice(begin, begin + 2)
    rows.forEach((row, j) => c.fillText(row, 576, (rows.length === 1 ? 684 : 664) + j * 38, 1090))
  }
}

// Attach the cast recordings to the stage, never capture the speaker or microphone.
export function record(canvas, draw, play, onProgress, signal) {
  const type = videoFormat(takeCount(play) > 0)
  if (!type || signal.aborted) throw Error(tr('Video unavailable.'))
  const stream = canvas.captureStream(24)
  let mix, soundTime
  const release = () => {
    mix?.stop()
    stream.getTracks().forEach((track) => track.stop())
  }
  let recorder
  try {
    mix = prepareMix(play, stream)
    recorder = new MediaRecorder(stream, {
      mimeType: type,
      videoBitsPerSecond: Math.max(650000, Math.min(2600000, 228000000 / length(play) - 112000)),
      audioBitsPerSecond: 96000,
    })
  } catch (error) {
    release()
    throw error
  }
  const total = length(play)
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0,
      frame,
      failed = false
    function stop() {
      cancelAnimationFrame(frame)
      if (recorder.state !== 'inactive') recorder.stop()
    }
    function fail() {
      failed = true
      stop()
      release()
      reject(Error(tr('Recording interrupted.')))
    }
    recorder.onerror = fail
    recorder.ondataavailable = ({ data }) => {
      size += data.size
      if (size > 32 * 1024 * 1024) fail()
      else chunks.push(data)
    }
    recorder.onstop = () => {
      signal.removeEventListener('abort', fail)
      release()
      if (failed || !size) return reject(Error(tr('No video.')))
      const reader = new FileReader()
      reader.onload = () =>
        resolve({
          name: 'Shadowplay.' + (type.includes('mp4') ? 'mp4' : 'webm'),
          dataUrl: reader.result,
        })
      reader.onerror = fail
      reader.readAsDataURL(new Blob(chunks, { type: type.split(';')[0] }))
    }
    signal.addEventListener('abort', fail, { once: true })
    let start,
      last = -100
    function tick(now) {
      if (start === undefined) start = now
      const elapsed = soundTime ? soundTime() : (now - start) / 1000
      if (soundTime && (now - start) / 1000 > elapsed + 4) return fail()
      if (elapsed >= total) return stop()
      if (now - last > 36) {
        last = now
        try {
          draw(elapsed)
        } catch {
          fail()
          return
        }
        onProgress(elapsed)
      }
      frame = requestAnimationFrame(tick)
    }
    try {
      recorder.start(1000)
      soundTime = mix?.start()
      frame = requestAnimationFrame(tick)
    } catch {
      fail()
    }
  })
}
