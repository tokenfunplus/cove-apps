import { tr, local } from './language.js'
// Voice takes live only in this copy. Chat and text exports use scoreOnly.
export const rate = 24000
export const maxTake = 20
export const limit = 90
export const scoreOnly = (play) => ({ ...play, lines: play.lines.map(({ take, ...cue }) => cue) })
export const usedSeconds = (play) =>
  play.lines.reduce((sec, l) => sec + (l.take?.pcm.length || 0) / rate, 0)
export const takeCount = (play) => play.lines.filter((l) => l.take).length

let audio, preview
const context = () => {
  if (!audio || audio.state === 'closed') audio = new AudioContext()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
  return audio
}

export function cut(samples, begin, end, gain = 1) {
  if (
    !samples?.length ||
    !Number.isFinite(gain) ||
    gain < 0 ||
    gain > 2 ||
    !(begin >= 0 && end > begin && end - begin <= maxTake + 0.0001)
  )
    throw Error(tr('Invalid selection'))
  const slice = samples.subarray(Math.round(begin * rate), Math.round(end * rate))
  if (slice.length < rate * 0.1) throw Error(tr('Short selection'))
  const pcm = new Int16Array(slice.length)
  for (let i = 0; i < slice.length; i++) {
    const factor = Math.min(i / 96, (slice.length - 1 - i) / 96, 1)
    pcm[i] = Math.round(factor * Math.min(32767, Math.max(-32768, 32767 * slice[i] * gain)))
  }
  return { pcm }
}

export async function readTake(file) {
  if (!file || file.size > 16 * 1024 * 1024 || !file.size)
    throw Error(tr('Choose a nonempty audio file up to 16 MiB.'))
  let decoded
  try {
    decoded = await context().decodeAudioData(await file.arrayBuffer())
  } catch {
    throw Error(tr('Cannot decode this file. Try a WAV, MP3 or M4A recording.'))
  }
  if (decoded.duration < 0.12 || decoded.duration > 120)
    throw Error(tr('Choose a recording between 0.12 and 120 seconds.'))
  const frames = Math.round(decoded.duration * rate)
  const offline = new OfflineAudioContext(1, frames, rate)
  const source = offline.createBufferSource()
  source.buffer = decoded
  source.connect(offline.destination)
  source.start()
  return (await offline.startRendering()).getChannelData(0).slice()
}
export function energy(take, sec) {
  if (!take || sec < 0) return 0
  const i = Math.floor(sec * rate)
  let sum = 0
  for (let n = i; n < i + 800 && n < take.pcm.length; n += 4) sum += take.pcm[n] ** 2
  return Math.min(1, Math.sqrt(sum / 200) / 3300)
}
function schedule(ctx, node, take, when, offset = 0) {
  if (!take || offset >= take.pcm.length / rate) return
  const buffer = ctx.createBuffer(1, take.pcm.length, rate)
  const channel = buffer.getChannelData(0)
  for (let i = 0; i < channel.length; i++) channel[i] = take.pcm[i] / 32768
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(node)
  source.start(when, offset)
  return source
}
export function stopTake() {
  if (!preview) return
  preview.onended = null
  preview.stop()
  preview.disconnect()
  preview = null
}
export function listen(take, offset = 0, finish) {
  stopTake()
  const ctx = context()
  preview = schedule(ctx, ctx.destination, take, ctx.currentTime, offset)
  if (preview)
    preview.onended = () => {
      preview = null
      finish?.()
    }
}
export function prepareMix(play, stream) {
  if (!takeCount(play)) return
  const ctx = context()
  const out = ctx.createMediaStreamDestination()
  const sources = []
  stream.addTrack(out.stream.getAudioTracks()[0])
  return {
    start() {
      let time = ctx.currentTime + 0.055
      const origin = time
      for (const l of play.lines) {
        if (l.take) sources.push(schedule(ctx, out, l.take, time))
        time += l.seconds
      }
      return () => Math.max(0, ctx.currentTime - origin)
    },
    stop() {
      for (const s of sources) {
        s.stop()
        s.disconnect()
      }
      out.disconnect()
    },
  }
}

// Only a deliberate press can start the local overture.
let music,
  epoch = 0
export function silence() {
  epoch++
  if (music) music.pause()
  const btn = document.querySelector('[data-music-toggle]')
  if (btn) mark(btn, false)
}
function mark(btn, on) {
  btn.setAttribute('aria-pressed', String(on))
  btn.title = tr('Lantern Overture · ') + (on ? tr('Pause music') : tr('Play music'))
  btn.setAttribute('aria-label', tr('Music · ') + btn.title)
  btn.querySelector('span').textContent = on ? tr('Music on') : tr('Music off')
}
export function musicControl(notify, pause) {
  const btn = document.querySelector('[data-music-toggle]')
  mark(btn, false)
  btn.onclick = async () => {
    if (music && !music.paused) return silence()
    pause()
    const id = ++epoch
    if (!music) {
      music = new Audio('theme.mp3')
      music.loop = true
      music.volume = 0.14
      music.onpause = () => {
        if (music.paused) mark(btn, false)
      }
      music.onerror = () => {
        silence()
        notify(tr('Lantern Overture is unavailable. You can still perform.'))
      }
    }
    try {
      await music.play()
      if (id === epoch && !document.hidden && !music.paused) mark(btn, true)
    } catch {
      if (id === epoch) {
        silence()
        notify(tr('Music could not start. Try again from the stage.'))
      }
    }
  }
  const end = () => {
    silence()
    stopTake()
  }
  window.addEventListener('pagehide', end)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) end()
  })
}

// A single approved clip can be reused outside the theatre on hosts with audio.save.
export function waveBytes({ pcm }) {
  const bytes = new ArrayBuffer(44 + pcm.byteLength)
  const view = new DataView(bytes)
  function tag(index, s) {
    for (let i = 0; i < s.length; i++) view.setUint8(index + i, s.charCodeAt(i))
  }
  tag(0, 'RIFF')
  view.setUint32(4, bytes.byteLength - 8, true)
  tag(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  tag(36, 'data')
  view.setUint32(40, pcm.byteLength, true)
  pcm.forEach((sample, index) => view.setInt16(44 + index * 2, sample, true))
  return bytes
}
