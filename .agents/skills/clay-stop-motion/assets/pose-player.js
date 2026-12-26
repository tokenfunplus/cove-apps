/* Discrete visual poses only. Keep application work outside draw and finish. */
function createClayPlayer({fps = 12, draw, now = () => performance.now(),
  schedule = setTimeout, cancel = clearTimeout}) {
  if (!Number.isFinite(fps) || fps <= 0 || typeof draw !== 'function') {
    throw new TypeError('Set a positive fps and a synchronous draw function')
  }
  let timer = null, generation = 0, running = false
  function stop() {
    generation++
    running = false
    if (timer !== null) cancel(timer)
    timer = null
  }
  function play(poses, finish) {
    if (!Array.isArray(poses) || !poses.length ||
        poses.some(p => !Number.isSafeInteger(p?.hold) || p.hold < 1)) {
      throw new TypeError('Each pose needs a positive integer hold')
    }
    stop()
    const token = generation, queue = poses.slice(), tick = 1000 / fps
    let i = 0, due = now()
    running = true
    function advance() {
      if (token !== generation) return
      timer = null
      if (i === queue.length) {
        running = false
        finish?.()
        return
      }
      const index = i++, pose = queue[index]
      try { draw(pose, index) }
      catch (error) {
        if (token === generation) stop()
        throw error
      }
      if (token !== generation) return
      // Recover a little drift without firing a burst of poses after a stall.
      const shown = now()
      due = Math.max(due, shown - (pose.contact ? 0 : Math.min(24, tick / 3))) + pose.hold * tick
      timer = schedule(advance, Math.max(1, Math.round(due - shown)))
    }
    advance()
  }
  return {play, stop, get playing() { return running }}
}
if (typeof module !== 'undefined' && module.exports) module.exports = {createClayPlayer}
