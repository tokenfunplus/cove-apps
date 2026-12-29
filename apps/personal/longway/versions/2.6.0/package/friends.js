// Store only game facts. A meeting, a stretch of path and a planned reunion
// have different lifetimes. None needs a transcript or a model to be available.
const Friends = (() => {
  const names = ['Ivo', 'Nell', 'Otto', 'Mora']
  const person = () => ({
    first: null,
    last: null,
    meters: 0,
    walks: 0,
    reunions: 0,
    wait: null,
    events: [],
    trips: [],
  })
  function add(s, id, kind, data = {}, r = s.current, m = s.meters) {
    const p = s.friends[id],
      last = p.events[0]
    if (
      last?.kind === kind &&
      last.m === Math.floor(m) &&
      last.r === r &&
      Object.keys(data).every((key) => last[key] === data[key])
    )
      return
    p.events.unshift({ kind, r, m: Math.floor(m), ...data })
    if (p.events.length > 12) {
      // Spare the last story, pot of tea, walk and reunion from falling
      // off the page when camp gossip changes the subject many times.
      const at = p.events.findLastIndex(
        (e, i) =>
          !['story', 'tea', 'part', 'again'].includes(e.kind) ||
          p.events.findIndex((v) => v.kind === e.kind) < i,
      )
      p.events.splice(at, 1)
    }
  }
  function ensure(s) {
    if (s.friends) return TrailPost.upgrade(s)
    s.friends = names.map(person)
    TrailPost.upgrade(s)
    // Earlier editions recorded named encounters, but did not track which
    // unnamed visitors had witnessed them. Only import known participants.
    for (const e of [...s.entries].reverse()) {
      if (e.type !== 'story') continue
      const t = TALES.find((t) => t.id === e.id)
      const id = names.indexOf(t?.who)
      if (id !== -1) {
        s.friends[id].first ??= e.r
        add(s, id, 'story', { story: t.id, choice: e.i }, e.r, e.m)
      }
    }
    if (s.camp && s.guests.length === 2) meet(s, false)
  }
  function eligible(s, at) {
    if (s.company) return -1
    let first = -1,
      earliest = Infinity
    for (let i = 0; i < s.friends.length; i++) {
      const wait = s.friends[i].wait
      if (wait && wait.r !== s.current && wait.after <= at && wait.after < earliest) {
        first = i
        earliest = wait.after
      }
    }
    return first
  }
  function returnTo(s, id, m) {
    const friend = s.friends[id],
      place = friend.wait.r
    friend.wait = null
    friend.reunions++
    add(s, id, 'again', { place }, s.current, m)
    return place
  }
  function meet(s, adjust = true) {
    const id = s.company?.id ?? eligible(s, s.meters)
    s.welcome = null
    if (adjust && id !== -1) {
      const others = [...new Set([...s.guests, 0, 1, 2, 3])].filter((i) => i !== id)
      s.guests = [id, others.find((i) => !s.friends[i].wait) ?? others[0]]
      if (!s.company) s.welcome = { id, place: returnTo(s, id, s.meters) }
    } else if (adjust) {
      // Keep a friend who just said goodbye out of the very next camp here.
      const ready = names.map((_, i) => i).filter((i) => !s.friends[i].wait)
      if (ready.length >= 2)
        s.guests = [...new Set([...s.guests.filter((i) => ready.includes(i)), ...ready])].slice(0, 2)
    }
    // Leave the first seat to a walking companion or a planned reunion.
    // After finding a keepsake, the friend can meet us at the next fire.
    const wish = s.errands?.active
    if (adjust && wish?.ready && !s.guests.includes(wish.id)) {
      const wait = s.friends[wish.id].wait
      if (!wait || (!s.welcome && wait.r !== s.current && s.meters >= wait.after)) s.guests[1] = wish.id
    }
    for (const guest of s.guests) {
      const p = s.friends[guest]
      p.first ??= s.current
      p.last = s.current
      if (!s.welcome && p.wait && p.wait.r !== s.current && p.wait.after <= s.meters) {
        s.welcome = { id: guest, place: returnTo(s, guest, s.meters) }
      }
      add(s, guest, 'camp', { with: s.guests.find((i) => i !== guest) })
    }
    if (s.welcome && s.guests[0] !== s.welcome.id) s.guests.reverse()
    if (!s.welcome && !s.company && !s.friends[s.guests[0]].reply && s.friends[s.guests[1]].reply)
      s.guests.reverse()
    s.invited = null
    if (!s.company && s.companions && s.camps >= s.nextWalk) {
      const choice = s.guests.filter((i) => !s.friends[i].wait)
      if (choice.length) s.invited = choice[Math.floor(Journey.rand(s.seed + 149 * s.camps) * choice.length)]
    }
  }
  function share(s, kind, data = {}) {
    if (s.camp) for (const id of s.guests) add(s, id, kind, data)
  }
  function start(s, id, m, reunion = null) {
    const duration = reunion !== null ? 44 : 68 + Math.floor(45 * Journey.rand(s.seed + 97 * s.camps + id))
    s.company = { id, start: m, end: m + duration, from: s.current, reunion }
    const p = s.friends[id]
    p.walks++
    p.trips.unshift({ from: m, to: m + duration })
    p.trips.length = Math.min(p.trips.length, 6)
    add(s, id, 'walk', {}, s.current, m)
  }
  function depart(s) {
    if (!s.company && s.companions && s.guests.includes(s.invited)) {
      start(s, s.invited, s.meters)
      s.nextWalk = s.camps + 2 + Math.floor(Journey.rand(s.seed + 19 * s.camps) * 2)
    }
    s.welcome = null
    s.invited = null
  }
  function part(s, m = s.meters) {
    const c = s.company
    if (!c) return
    const p = s.friends[c.id]
    p.trips[0].to = m
    const length = Math.max(0, m - c.start)
    p.meters += Math.round(length)
    p.last = s.current
    add(s, c.id, 'part', { from: c.from, distance: Math.round(length) }, s.current, m)
    // A short reunion does not schedule another reunion of its own.
    if (c.reunion === null && length > 0) p.wait = { r: s.current, after: m + 35 }
    s.company = null
    TrailPost.queue(s, c.id, m, s.current, length)
  }
  function deliverThrough(s, m) {
    if (s.nextPost >= 0 && m >= s.nextPost) TrailPost.deliver(s, m)
  }
  function advance(s, prior, end, away) {
    if (!s.friends) return
    // Process a long step in encounter order. A friend cannot drop a note
    // in the post while already walking at our side.
    // If the same traveler crosses the marker by our side, lengthen this
    // walk instead of recording a false parting, reunion and postcard.
    if (!away && s.companions && s.company && s.outing?.to === s.current && s.outing.id === s.company.id) {
      const c = s.company
      c.outing = true
      c.end = s.friends[c.id].trips[0].to = prior + 160
      s.crossing = s.leg
      Duets.stamp(s, c.id, prior)
    }
    if (s.company && end >= s.company.end) {
      prior = s.company.end
      deliverThrough(s, prior)
      part(s, prior)
    }
    // A reservation takes precedence over chance encounters but never cuts
    // another walk short. Catch-up stops at the marker until the player returns.
    if (!away && s.companions && !s.company && s.outing?.to === s.current) {
      const { id } = s.outing
      const p = s.friends[id]
      deliverThrough(s, prior)
      s.crossing = s.leg
      if (p.wait) returnTo(s, id, prior)
      else if (p.walks) p.reunions++
      start(s, id, prior)
      s.company.outing = true
      s.company.end = p.trips[0].to = prior + 160
      Duets.stamp(s, id, prior)
      if (s.company.end <= end) {
        deliverThrough(s, s.company.end)
        part(s, s.company.end)
      }
    }
    if (!away && !s.company && s.companions && s.crossing !== s.leg) {
      const target = s.leg * Journey.span + 48 + Math.floor(20 * Journey.rand(s.seed + s.leg * 79))
      if (end >= target) {
        const id = eligible(s, end)
        if (id >= 0) {
          const meetAt = Math.max(target, prior, s.friends[id].wait.after)
          if (meetAt <= (s.leg + 1) * Journey.span - 62) {
            deliverThrough(s, meetAt)
            s.crossing = s.leg
            start(s, id, meetAt, returnTo(s, id, meetAt))
            if (s.company.end <= end) {
              const finish = s.company.end
              deliverThrough(s, finish)
              part(s, finish)
            }
          }
        }
      }
    }
    deliverThrough(s, end)
  }
  function witnessed(s, e, t) {
    if (!s.friends) return
    for (const [id, p] of s.friends.entries()) {
      if (names[id] === t.who || e.witness === id || p.trips.some((a) => e.m >= a.from && e.m < a.to)) {
        p.first ??= e.r
        add(s, id, 'story', { story: t.id, choice: e.i }, e.r, e.m)
      }
    }
  }
  function nearby(s, kind, data = {}) {
    if (s.company) add(s, s.company.id, kind, data)
  }
  function facts(s, id, locale, at = Infinity) {
    const p = s.friends?.[id]
    if (!p) return ''
    const events = at === Infinity ? p.events : p.events.filter((e) => e.m <= at)
    const place = (r) => locale?.region(r) ?? Journey.regions[r]?.[0]
    const notes = []
    const together = s.duets?.[id]?.stamps?.find((e) => e.m <= at)
    if (together) notes.push('met for a planned walk in ' + place(together.r))
    if (at === Infinity && s.scarfId === id && together)
      notes.push('the player wears a scarf woven with the colors of our trips')
    const wish = s.errands && typeof Errands !== 'undefined' && Errands.fact(s, id, at)
    if (wish) notes.push(wish)
    const last = events.find((e) => e.kind === 'part')
    if (last)
      notes.push(
        'walked with the player for ' +
          last.distance +
          ' m from ' +
          place(last.from) +
          ' and parted in ' +
          place(last.r),
      )
    const tea = events.find((e) => e.kind === 'tea')
    if (tea) notes.push('shared flower tea in ' + place(tea.r))
    const story = events.find((e) => e.kind === 'story')
    if (story) {
      const option = (locale?.story(story.story) ?? TALES.find((a) => a.id === story.story))?.choices[
        story.choice
      ]
      if (option)
        notes.push('in ' + place(story.r) + ' the player chose to ' + option.label + '. ' + option.result)
    }
    const observed = events.find((e) => ['bloom', 'delivery'].includes(e.kind))
    if (observed)
      notes.push(
        'saw the player ' +
          (observed.kind === 'bloom' ? 'pick ' + Journey.flowers[observed.r] : 'deliver a parcel') +
          ' in ' +
          place(observed.r),
      )
    const talk = events.find((e) => e.kind === 'topic')
    if (talk)
      notes.push('talked about ' + ['the road', 'home', 'rumors', 'tea'][talk.topic] + ' at ' + place(talk.r))
    if (at === Infinity && s.company?.id === id)
      notes.unshift('currently walking with the player from ' + place(s.company.from))
    if (at === Infinity && s.welcome?.id === id)
      notes.unshift('meeting the player again here after parting in ' + place(s.welcome.place))
    if (p.first !== null && p.first !== s.current) notes.push('first met the player in ' + place(p.first))
    return (
      (locale?.t(names[id]) ?? names[id]) +
      (at === Infinity ? ' (camp visit ' + s.visits[id] + ') ' : ' ') +
      notes.slice(0, 5).join('. ')
    )
  }
  return { ensure, meet, depart, part, advance, witnessed, nearby, share, facts }
})()
