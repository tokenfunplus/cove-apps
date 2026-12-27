import { tr } from './locale.js'
// A single music button travels between the loom and the studio binding.
// Its state belongs to the current page only. Timers never trigger playback.
export function attachMusic(announce) {
  const toggle = document.querySelector('[data-music-toggle]')
  const state = toggle.querySelector('small')
  let audio
  let request = 0
  function display(playing, busy = false) {
    toggle.setAttribute('aria-pressed', String(playing))
    toggle.setAttribute('aria-busy', String(busy))
    toggle.title = (busy ? tr('Cancel') : playing ? tr('Pause') : tr('Play')) + ' A Quiet Stitch'
    state.textContent = busy ? '…' : playing ? tr('On') : tr('Off')
  }
  function stop() {
    request++
    audio?.pause()
    display(false)
  }
  function failed() {
    stop()
    audio = null
    announce(tr('Music unavailable. Try again or continue in silence.'))
  }
  toggle.addEventListener('click', async () => {
    if ((audio && !audio.paused) || toggle.getAttribute('aria-busy') === 'true') return stop()
    if (document.hidden) return
    const attempt = ++request
    display(false, true)
    try {
      if (!audio) {
        const track = new Audio('theme.mp3')
        audio = track
        track.volume = 0.18
        track.loop = true
        track.onpause = () => {
          if (track === audio && track.paused) display(false)
        }
        track.onerror = () => {
          if (track === audio) failed()
        }
      }
      await audio.play()
      if (attempt !== request || audio.paused) return
      if (document.hidden) return stop()
      display(true)
      announce(tr('Now playing · A Quiet Stitch'))
    } catch {
      if (attempt === request) failed()
    }
  })
  window.addEventListener('pagehide', stop)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  // Cove can also hide a mounted panel without hiding the entire window.
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop()
    }).observe(document.documentElement)
  return () => display(Boolean(audio && !audio.paused), toggle.getAttribute('aria-busy') === 'true')
}
