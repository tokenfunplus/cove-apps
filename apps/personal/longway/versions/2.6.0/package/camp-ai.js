// A single foreground conversation producer. The game may continue to play
// written dialogue while Cove is occupied. Never escalate a local request.
const CampAI = (() => {
  function create({ host, supports, available, save, status, language }) {
    let current = null,
      ready = null,
      phase = '',
      cooldown = 0,
      retryAfter = 0,
      failed = false,
      closing = null
    function report(next) {
      phase = next
      status(next)
    }
    function cancel() {
      ready = null
      const ticket = current
      current = null
      report('')
      if (!ticket?.admitted) return
      // cancel() operates on the App copy. Only release a request we own,
      // and serialize a later admission behind that release.
      const stopping = (async () => {
        try {
          await host.ai.cancel()
        } catch {}
      })()
      closing = stopping
      stopping.finally(() => {
        if (closing === stopping) closing = null
      })
    }
    function reset(s) {
      cancel()
      failed = false
      cooldown = 1.2
      if (s.autoCamp !== s.camps) {
        s.autoCamp = s.camps
        s.autoCount = 0
      } else if (s.autoCount) {
        // Opening the same saved camp cannot start another reviewed request.
        cooldown = 85
      }
    }
    function select(s, mode) {
      cancel()
      s.chatMode = mode
      failed = false
      cooldown = 0
      retryAfter = 0
      s.autoCamp = s.camps
      s.autoCount = 0
      if (mode) s.chatter = true
    }
    function take() {
      const picked = ready
      ready = null
      if (picked) report('')
      return picked
    }
    function failedRequest(s, mode) {
      failed = true
      // A dismissed external prompt must not pop up again at the next fire.
      if (mode === 2) {
        s.chatMode = 0
        save()
      } else retryAfter = Date.now() + 90000
      report(mode === 2 ? 'Review stopped' : 'Model resting')
    }
    async function request(s, topic) {
      const mode = s.chatMode
      const method = mode === 1 ? 'ai.generateLocal' : 'ai.generate'
      if (!supports(method)) return failedRequest(s, mode)
      const ticket = (current = { mode, camp: s.camps, guests: s.guests.join(','), topic })
      s.autoCount++
      cooldown = 85
      report('Preparing a conversation')
      try {
        // Claim this round before calling a model. If a different window
        // advanced the same save, the normal revision check will stop us.
        await save()
        if (current !== ticket) return
        if (
          !available() ||
          !s.chatter ||
          !s.camp ||
          s.chatMode !== mode ||
          ticket.camp !== s.camps ||
          ticket.guests !== s.guests.join(',')
        ) {
          current = null
          report('')
          return
        }
        const prompt = Roadside.request(s, topic, language())
        ticket.admitted = true
        ticket.seconds = 0
        const raw = mode === 1 ? await host.ai.generateLocal(prompt) : await host.ai.generate(prompt)
        if (current !== ticket) return
        if (
          !s.camp ||
          !s.chatter ||
          s.chatMode !== mode ||
          ticket.camp !== s.camps ||
          ticket.guests !== s.guests.join(',') ||
          !available()
        ) {
          report('')
          return
        }
        const lines = Roadside.parse(raw)
        if (!lines) throw Error('Expected dialogue turns')
        ready = { lines, topic, mode }
        report('Coming up by the fire')
      } catch {
        if (current === ticket) failedRequest(s, mode)
      } finally {
        if (current === ticket) current = null
      }
    }
    function tick(s, dt, topic) {
      if (!s.camp || !s.chatter || (s.chatMode !== 1 && s.chatMode !== 2) || !available()) {
        if (current || ready) cancel()
        return
      }
      // A stalled local model should not keep the camp waiting indefinitely.
      if (current?.admitted && current.mode === 1 && (current.seconds += dt) >= 75) {
        cancel()
        failedRequest(s, 1)
        return
      }
      if (failed || ready || current || closing || Date.now() < retryAfter) return
      cooldown = Math.max(0, cooldown - dt)
      if (cooldown || s.autoCount >= (s.chatMode === 1 ? 3 : 1)) return
      void request(s, topic)
    }
    return {
      reset,
      select,
      take,
      cancel,
      tick,
      get busy() {
        return !!current
      },
      get pending() {
        return !!ready
      },
      get stopping() {
        return closing
      },
      get phase() {
        return phase
      },
    }
  }
  return { create }
})()
