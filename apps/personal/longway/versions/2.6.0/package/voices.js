// Cove owns approval, speech jobs, playback and the Stop button. Only
// public camp turns are eligible for automatic reading.
function trailVoices({ host, context, supports, sound, toast, allowed }) {
  const ids = ['ivo', 'nell', 'otto', 'mora']
  let pending = null
  let turning = false
  let quiet = false
  let serial = 0
  let stopping = null
  const role = (id) => (context().modelRoles?.includes(ids[id]) ? ids[id] : undefined)
  const managed = () => supports('speech.read') && !!context().speechNarrationAvailable
  const canRead = () => !!(managed() || supports('speech.speak'))
  const canAuto = () => supports('speech.setAutoplay') && canRead()
  const automatic = () => canAuto() && !!context().speechAutoplay
  const playing = (ctx) => ctx.speechPlayback === 'preparing' || ctx.speechPlayback === 'playing'
  const busy = () => !!pending || playing(context())
  function update(ctx) {
    sound.duck?.(ctx.speechPlayback === 'playing')
    if (ctx.speechPlayback === 'failed' && !quiet) {
      quiet = true
      toast('Voice unavailable. Check speech settings in Cove.')
    }
  }
  function stop() {
    serial++
    if (!busy() || !host?.speech?.stop) return
    pending = null
    if (!stopping)
      stopping = Promise.resolve()
        .then(() => host.speech.stop())
        .catch(() => {})
        .finally(() => {
          stopping = null
        })
  }
  async function choose(enabled) {
    if (!canAuto() || turning) return
    turning = true
    if (!enabled) stop()
    try {
      const answer = await host.speech.setAutoplay({ enabled })
      if (answer?.enabled === enabled) quiet = false
    } finally {
      turning = false
    }
  }
  function args(id, lang, text) {
    const assigned = role(id)
    const label = context().speechRoles?.find((r) => r.id === assigned)
    const compatible = !label?.languages?.length || label.languages.some((l) => l.split('-')[0] === lang)
    if (managed() && compatible)
      return [
        'read',
        {
          text,
          language: lang,
          tone: 'calm',
          rate: 0.96,
          ...(assigned ? { role: assigned } : {}),
        },
      ]
    if (supports('speech.speak'))
      return [
        'speak',
        {
          text,
          language: { en: 'en-US', zh: 'zh-CN', ja: 'ja-JP' }[lang],
          rate: 0.94,
        },
      ]
  }
  async function read(id, lang, text, auto = false) {
    if (!text || !canRead() || !allowed(auto)) return
    if (auto && (busy() || !automatic() || turning || quiet)) return
    if (busy()) stop()
    const ticket = ++serial
    if (stopping) await stopping
    if (ticket !== serial || !allowed(auto) || (auto && !automatic())) return
    const call = args(id, lang, text)
    if (!call) return toast('Voice unavailable. Check speech settings in Cove.')
    const [method, params] = call
    if (auto) params.autoplay = true
    pending = ticket
    try {
      const result = await host.speech[method](params)
      if (ticket === serial && auto && (result?.started === false || result?.accepted === false))
        quiet = true
    } catch {
      if (ticket === serial && !quiet) {
        quiet = true
        toast('Voice unavailable. Check speech settings in Cove.')
      }
    } finally {
      if (pending === ticket) pending = null
    }
  }
  return {
    role,
    read,
    busy,
    stop,
    update,
    automatic,
    canRead,
    canAuto,
    choose,
    reset() {
      quiet = false
    },
  }
}
