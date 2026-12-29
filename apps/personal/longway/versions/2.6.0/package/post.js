// The trail clock runs whether the player is watching or catching up.
// Authored cards use stable indices. Kept model text retains its original language.
const TrailPost = (() => {
  function stage(s, id, at = s.meters) {
    const p = s.friends[id]
    if (p.first === null) return -1
    const walk = s.company?.id === id ? s.company : null
    const m = p.meters + (walk ? Math.max(0, Math.floor(Math.min(walk.end, at) - walk.start)) : 0)
    if (p.reunions >= 3 && m >= 275) return 4
    if ((p.reunions >= 2 && m >= 160) || (p.reunions && m >= 290)) return 3
    if (p.reunions || m >= 145) return 2
    if (m >= 24) return 1
    return 0
  }

  function queue(s, id, m, r, steps) {
    const p = s.friends[id]
    if (steps < 24 && !p.outbox) return
    const sent = p.sent || 0
    if (sent && !p.outbox) {
      if (m - p.lastSent < 410) return
      // Familiar friends are a little more likely to write. Never miss two
      // consecutive eligible opportunities just because the coin came up tails.
      const chance = stage(s, id, m) >= 3 ? 0.76 : 0.59
      if (!p.skipped && Journey.rand(s.seed + id * 97 + p.walks * 373) > chance) {
        p.skipped = true
        return
      }
    }
    const delay = 62 + Math.floor(Journey.rand(s.seed + 389 * id + 83 * sent) * 30)
    p.outbox = { from: r, due: Math.ceil(m) + delay, mark: Math.floor(m) }
    s.nextPost = s.nextPost < 0 ? p.outbox.due : Math.min(s.nextPost, p.outbox.due)
  }
  function upgrade(s) {
    // A v2.1 farewell may already be waiting for a reunion.
    if (s.postcards) return
    s.postcards = []
    s.postSerial = 0
    s.nextPost = -1
    for (const [id, p] of s.friends.entries()) {
      if (!p.wait || s.company?.id === id) continue
      const last = p.events.find((e) => e.kind === 'part')
      if (last) queue(s, id, last.m, last.r, last.distance)
    }
  }
  function destination(s, id, from) {
    const p = s.friends[id],
      scores = Journey.regions.map((_, r) => r)
    const eligible = scores.filter((r) => r !== s.current && r !== from)
    // Prefer new places, then the least recently visited on this route.
    const byAge = eligible.map((r) => s.postcards.findIndex((c) => c.id === id && c.r === r))
    const oldest = byAge.includes(-1) ? -1 : Math.max(...byAge)
    const pool = eligible.filter((r, i) => byAge[i] === oldest)
    return pool[Math.floor(Journey.rand(s.seed + 31 * id + 307 * (p.sent || 0)) * pool.length)]
  }
  function deliver(s, end) {
    if (s.nextPost < 0 || end < s.nextPost) return
    const items = s.friends
      .map((p, id) => ({ p, id }))
      .filter((t) => t.p.outbox)
      .sort((a, b) => a.p.outbox.due - b.p.outbox.due)
    for (const { p, id } of items) {
      const mail = p.outbox
      mail.due = Math.max(mail.due, (s.postcards[0]?.m ?? -140) + 140)
      if (mail.due > end) continue
      if (s.company?.id === id) {
        mail.due = Math.ceil(s.company.end) + 62
        continue
      }
      const m = Math.max(Math.floor(s.meters), mail.due)
      const r = destination(s, id, mail.from)
      const echo = p.events.find(
        (e) =>
          e.m <= mail.mark &&
          (p.lastSent === undefined || e.m > p.lastSent) &&
          ['story', 'tea', 'bloom'].includes(e.kind),
      )
      const memory = echo ? { kind: echo.kind, r: echo.r, story: echo.story, choice: echo.choice } : null
      const edition = s.postcards.some((c) => c.id === id && c.r === r)
      const card = {
        n: ++s.postSerial,
        id,
        r,
        from: mail.from,
        m,
        day: s.days,
        stage: stage(s, id, m),
        memory,
        edition: edition ? 1 : 0,
        read: false,
        reply: null,
      }
      s.postcards.unshift(card)
      // Mail never competes with photos, pending encounters or player writing.
      // Keep all original views. Retire only read return visits where possible.
      if (s.postcards.length > Journey.regions.length * 4 + 20) {
        let i = s.postcards.findLastIndex((c) => c.edition && c.read && !c.ink && c.n !== card.n)
        if (i < 0) i = s.postcards.findLastIndex((c) => c.edition && !c.ink?.reply && c.n !== card.n)
        if (i < 0) i = s.postcards.findLastIndex((c) => c.edition && c.read && c.n !== card.n)
        if (i < 0) i = s.postcards.findLastIndex((c) => c.edition && c.n !== card.n)
        if (i < 0) i = s.postcards.length - 1
        s.postcards.splice(i, 1)
      }
      p.sent = (p.sent || 0) + 1
      p.lastSent = m
      p.skipped = false
      p.outbox = null
    }
    s.nextPost = items.reduce(
      (d, { p }) => (p.outbox ? (d < 0 ? p.outbox.due : Math.min(d, p.outbox.due)) : d),
      -1,
    )
  }
  function reply(s, card, choice) {
    if (!card || card.reply !== null || (choice !== 0 && choice !== 1)) return false
    card.read = true
    card.reply = choice
    // Fold several replies mailed between visits into the next conversation.
    s.friends[card.id].reply = {
      choice,
      r: card.r,
      n: card.n,
      visit: s.visits[card.id],
      walk: s.friends[card.id].walks,
    }
    return true
  }
  function collect(s, id) {
    const p = s.friends[id],
      reply = p.reply
    if (!reply || (s.visits[id] === reply.visit && p.walks === reply.walk)) return null
    p.reply = null
    p.answer = reply
    return reply
  }
  function context(s, id, locale) {
    const p = s.friends[id],
      card = s.postcards.find((c) => c.id === id)
    const level = stage(s, id)
    const where = (r) => locale?.region(r) ?? Journey.regions[r][0]
    const text = [TravelerTales.voice(id, level)]
    if (card) {
      text.push(
        'mailed a postcard from ' +
          where(card.r) +
          (card.ink?.body ? '' : ' about this incident: ' + TravelerTales.story('en', card)),
      )
      const reply = p.reply || p.answer
      if (reply)
        text.push(
          'the player sent back ' +
            (reply.choice ? 'a sketch of pawprints' : 'a pressed flower') +
            ' for the card from ' +
            where(reply.r),
        )
    }
    return text.join('. ')
  }
  return { stage, queue, upgrade, deliver, reply, collect, context }
})()
