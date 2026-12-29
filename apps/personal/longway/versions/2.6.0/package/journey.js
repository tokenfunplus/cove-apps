// Distance is the only clock for the road. Scenery, daylight and mail can all
// be reconstructed after a long absence without running a background job.
const Journey = (() => {
  const span = 300
  const regions = [
    ['Lupine Vale', 'Long shadows, blue flowers and the turning sails of flour mills.'],
    ['Pine Hollow', 'Under the tall trees even our steps sound different.'],
    ['Saltwater Reach', 'The tide has scattered little mirrors along the strand.'],
    ['Cider Hill', 'Pears are ripening faster than the pickers can work.'],
    ['Heron Fen', 'The reeds lean over to hear the frogs sing.'],
    ['Copper Bluffs', 'Sand the color of cinnamon, cool shade beneath the rocks.'],
    ['Snowbell Pass', 'The fox is the first to put a paw in the new snow.'],
    ['Violet Downs', 'There is lavender in the seams of my coat.'],
    ['Lantern Gorge', 'The bamboo clicks together in the breeze. Stone arches hold the last light.'],
    ['Mirror Isles', 'A causeway threads the islands. A second sky is floating under my boots.'],
    ['Blossom Terraces', 'The wind is steeping a few pink petals in each cup.'],
    ['Mooncap Wood', 'A tiny light wakes beneath each cap as my boots brush the moss.'],
    ['Sunwheel Fields', 'The sunflowers have competition. A dozen little suns are filling with hot air.'],
    ['Starfall Ridge', 'The roof rolls back and the telescope takes its first look at the evening.'],
  ]
  const coats = [
    ['Marigold', '#f4a02e', 0],
    ['Harbor', '#228da2', 1],
    ['Berry', '#bc3548', 3],
    ['Moss', '#587e49', 6],
    ['Heather', '#935ba3', 10],
    ['Cloud', '#ffefd8', 16],
    ['Midnight', '#29385e', 24],
    ['Sea glass', '#83e4bc', 27],
    ['Petal', '#ff9ba9', 30],
    ['Jade', '#008775', 33],
    ['Moonlight', '#bda1ff', 36],
    ['Saffron', '#ffdc49', 39],
    ['Deep sky', '#3553ad', 42],
  ]
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))
  function rand(i) {
    i = Math.imul(i ^ (i >>> 16), 0x21f0aaad)
    i = Math.imul(i ^ (i >>> 15), 0x735a2d97)
    return ((i ^ (i >>> 15)) >>> 0) / 4294967296
  }
  function upgrade(s) {
    // Preserve the original keys and all numbered stories, photos and finds.
    while (s.flowers.length < regions.length) s.flowers.push(0)
    const fields = {
      coins: 6,
      trades: 0,
      visits: [0, 0, 0, 0],
      guests: [],
      camps: 0,
      lamps: 1,
      lamp: 0,
      deliveries: 0,
      parcel: null,
      stock: -1,
      press: false,
      pin: false,
      leaves: 0,
      budget: false,
      chatter: true,
      score: 0,
      volume: 65,
      layovers: false,
      resting: false,
      stamps: 0,
      chatMode: 0,
      autoCamp: -1,
      autoCount: 0,
      companions: true,
      company: null,
      welcome: null,
      invited: null,
      nextWalk: 1,
      crossing: -1,
    }
    for (const [k, v] of Object.entries(fields)) if (!(k in s)) s[k] = v
    return s
  }
  function fresh(now) {
    return upgrade({
      v: 1,
      at: now,
      born: now,
      meters: 0,
      seed: Math.floor(Math.random() * 1e7),
      pace: 1,
      camp: false,
      coat: 0,
      light: 'Cycle',
      weather: 'Cycle',
      motion: false,
      quiet: false,
      away: true,
      fox: 'Pipkin',
      reads: {},
      outcomes: {},
      bag: {},
      pending: [],
      entries: [],
      days: 1,
      lastDay: day(now),
      blooms: 0,
      lastBloom: -1,
      flowers: Array(regions.length).fill(0),
      tea: 0,
      photos: [],
      next: null,
      leg: 0,
      current: 0,
      trail: [0],
      count: 0,
      home: 1,
      lastPost: 0,
    })
  }
  function day(t) {
    const d = new Date(t)
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
  }
  // The first circuit reaches the wood and observatory after dark and
  // crosses the terraces and balloon fair during the day on Cycle.
  const route = [0, 1, 11, 8, 10, 2, 9, 3, 12, 4, 13, 5, 6, 7]
  function region(s, leg) {
    if (leg === s.leg) return s.current
    if (leg < s.leg) return s.trail.at(-1 - (s.leg - leg)) ?? 0
    if (leg === s.leg + 1 && s.next !== null) return s.next
    const prev = leg === s.leg + 1 ? s.current : region(s, leg - 1)
    // Each pass has a different itinerary, with every region represented.
    const index = (Math.floor(leg / route.length) * 3 + leg) % route.length
    return route[index] === prev ? route[(index + 1) % route.length] : route[index]
  }
  function entry(s, data) {
    const e = { m: Math.floor(s.meters), r: s.current, at: Date.now(), ...data }
    s.entries.unshift(e)
    // Keep user writing separate from the rolling field log.
    const limits = { letter: 90, story: 120, arrival: 32, camp: 32, post: 32, parcel: 20 }
    s.entries = s.entries.filter((a) => --limits[a.type] >= 0)
    return e
  }
  function offer(s, r, mark) {
    if (s.pending.length >= 12) return
    const eligible = TALES.filter(
      (t) =>
        t.region === r &&
        (!t.who || !s.pending.some((p) => TALES.find((a) => a.id === p.id)?.who === t.who)) &&
        (!t.who || (t.requires ? s.outcomes[t.who] === t.requires : !s.outcomes[t.who])) &&
        !s.pending.some((p) => p.id === t.id),
    )
    const score = (t) =>
      (s.reads[t.id] || 0) * 10 - (t.requires ? 3 : 0) + rand(s.seed + mark * 103 + TALES.indexOf(t))
    const t = eligible.sort((a, b) => score(a) - score(b))[0]
    if (t) s.pending.push({ id: t.id, m: mark, r })
  }
  function choose(s, id, i) {
    const index = s.pending.findIndex((p) => p.id === id)
    if (index < 0) return
    const t = TALES.find((a) => a.id === id),
      c = t.choices[i]
    const { m, r, witness } = s.pending.splice(index, 1)[0]
    s.reads[id] = (s.reads[id] || 0) + 1
    // Remember one thread per friend. Finishing it opens a fresh path next time.
    if (t.who) s.outcomes[t.who] = TALES.some((a) => a.requires === id + ':' + i) ? id + ':' + i : null
    s.bag[c.item] = (s.bag[c.item] || 0) + 1
    s.count++
    s.coins++
    const outcome = entry(s, { type: 'story', m, r, id, i, witness, title: t.title, body: c.result })
    if (s.friends) Friends.witnessed(s, outcome, t)
    return outcome
  }
  function advance(s, distance, away = false) {
    const end = s.meters + distance
    while (s.meters < end) {
      // A planned meeting waits at the marker, even across several days away.
      if (away && s.companions && s.outing?.to === s.current) break
      const start = s.leg * span,
        segmentEnd = Math.min(end, start + span)
      const pendingCount = s.pending.length
      for (const pos of [s.leg === 0 ? 17 : 38, 137, 243]) {
        const mark =
          start + pos + (s.leg === 0 && pos === 17 ? 0 : Math.floor(rand(s.seed + pos + s.leg * 615) * 24))
        if (s.meters < mark && segmentEnd >= mark) offer(s, s.current, mark)
      }
      if (s.friends) {
        Friends.advance(s, s.meters, segmentEnd, away)
        // A sealed encounter can be opened months later. Remember who was
        // there even if that walk has rolled out of the recent trips list.
        for (let i = pendingCount; i < s.pending.length; i++) {
          const e = s.pending[i]
          const partner = s.friends.findIndex((p) => p.trips.some((t) => e.m >= t.from && e.m < t.to))
          if (partner >= 0) e.witness = partner
        }
      }
      s.meters = segmentEnd
      if (s.meters >= start + span) {
        s.current = region(s, s.leg + 1)
        s.leg++
        if (s.errands && typeof Errands !== 'undefined') Errands.arrive(s)
        if (s.pin) s.coins++
        s.next = null
        s.trail = [...s.trail.slice(-15), s.current]
        s.home |= 1 << s.current
        entry(s, { type: 'arrival', title: regions[s.current][0], body: regions[s.current][1] })
        if (s.parcel?.to === s.current) {
          const { item, pay, from } = s.parcel
          s.coins += pay
          if (s.company) Friends.nearby(s, 'delivery')
          s.stamps |= 1 << s.current
          s.deliveries++
          s.parcel = null
          entry(s, {
            type: 'parcel',
            pay,
            title: item + ' delivered',
            body:
              'From ' +
              regions[from][0] +
              ' to ' +
              regions[s.current][0] +
              '. ' +
              pay +
              ' coins tucked into my pocket. ' +
              receipts[s.current],
          })
        }
      }
    }
  }
  const receipts = [
    'The miller stamped my sleeve with a floury thumb.',
    'I left it in a hollow trunk. An unseen hand rang a bell.',
    'The lighthouse keeper waved a blue flag from the gallery.',
    'They gave me the first slice of a pear, cut with a penknife.',
    'The ferryman took it without waking the heron in the bow.',
    'It made the last few feet in a bucket on a pulley.',
    'The innkeeper held it close to the stove to thaw the knot.',
    'A long line of bees escorted the parcel to the door.',
    'A paper lantern went up on the bridge as a receipt.',
    'Two identical boats turned up. One was a reflection.',
    'The tea picker tucked a single pink petal behind the string.',
    'A little snail on the doorstep signed for it in silver.',
    'They hauled it up into a striped balloon on a long ribbon.',
    'A telescope turned and nodded to me from the dome.',
  ]
  const flowers = [
    'lupine',
    'wood violet',
    'sea pink',
    'apple blossom',
    'water mint',
    'desert poppy',
    'snowbell',
    'lavender',
    'wild orchid',
    'water lily',
    'cherry blossom',
    'star moss',
    'sunflower',
    'alpine aster',
  ]
  function bloom(s) {
    const index = Math.floor((s.meters + 38) / 48)
    return { index, at: index * 48 + 9, available: index !== s.lastBloom }
  }
  function pick(s, index) {
    const plant = bloom(s)
    if (!plant.available || index !== plant.index || Math.abs(s.meters - plant.at) > 12) return false
    s.lastBloom = index
    s.blooms++
    if (s.press) s.leaves++
    s.flowers[s.current]++
    if (s.company) Friends.nearby(s, 'bloom')
    return true
  }
  function checkDay(s, now) {
    if (day(now) !== s.lastDay && now >= s.at) {
      s.days++
      s.lastDay = day(now)
      return true
    }
    return false
  }
  const thoughts = [
    'I can tell which way the wind is blowing by the ear that folds over.',
    'I found a pebble in my boot and put it back where I think it came from.',
    'A long red thread has come loose from my scarf. Someone will build a very soft nest.',
    'I tried counting every shade of green until I ran out of fingers.',
    'We shared our shade with a beetle carrying twice its weight.',
    'A cart passed us with a little dog asleep at the reins. It seemed to know the way.',
    'I read a page from the old atlas aloud. The fox stayed for the names of all the islands.',
    'One cloud has followed us for an hour. I am starting to wonder if it wants directions.',
    'I mended a small hole in my pocket. The crumbs can come with us the rest of the way.',
    'We waited for the echo to finish before setting off again.',
    'I tried to remember the tune you hummed. By the end I had a new one.',
    'The left boot squeaks on every fourth step. The right one has yet to join in.',
    'I took a wrong turn to find the source of a whistle. It was a gap in a gate.',
    'A pair of finches took a dust bath in my footprints.',
    'We found a bench with no view, sat down and discovered a perfect view of the sky.',
    'We have been a little convoy today. Me, the fox and a yellow butterfly.',
    'There was a place in the path where our two shadows made a single curious animal.',
    'Someone has left a small pile of clean socks under a stone. I put my spare pair on top.',
    'The first thing out of my bag this morning was an entire map folded into a boat.',
    'A fallen leaf caught a ride on my hat. It saw more of the road than I did.',
  ]
  function dispatch(s, type, gain = 0) {
    const isCamp = type === 'camp',
      n = isCamp ? s.tea : s.days,
      local = regions[s.current][0]
    const line = thoughts[(s.seed + n * 7 + (isCamp ? 9 : 0)) % thoughts.length]
    const object = s.entries.find((e) => e.type === 'story')
    const detail = object
      ? ' I still have the ' +
        FINDS[TALES.find((t) => t.id === object.id).choices[object.i].item].name.toLowerCase() +
        ' from ' +
        regions[object.r][0] +
        '.'
      : ''
    const opener = isCamp
      ? 'The kettle is singing. ' + s.fox + ' has curled up on my spare blanket.'
      : s.fox + ' and I walked another ' + distance(gain) + '. ' + regions[s.current][1]
    return entry(s, {
      type,
      title: (isCamp ? 'Tea at ' : 'A note from ') + local,
      body: opener + '\n\n' + line + detail,
    })
  }
  function resume(s, now) {
    const seconds = Math.max(0, (now - s.at) / 1000)
    let gain = 0
    checkDay(s, now)
    if (seconds > 60 && s.away && !s.camp && s.pace) {
      gain = Math.floor(Math.min(2400, seconds * 0.075))
      const before = s.meters
      advance(s, gain, true)
      gain = Math.floor(s.meters - before + 1e-7)
      if (gain >= 90 && s.lastPost !== s.lastDay) {
        dispatch(s, 'post', gain)
        s.lastPost = s.lastDay
      }
    }
    s.at = Math.max(s.at, now)
    return gain
  }
  const distance = (n) => (n >= 1000 ? (n / 1000).toFixed(2) + ' km' : Math.floor(n) + ' m')
  return {
    span,
    bloom,
    pick,
    checkDay,
    flowers,
    dispatch,
    thoughts,
    regions,
    coats,
    clamp,
    rand,
    fresh,
    upgrade,
    day,
    region,
    entry,
    choose,
    advance,
    resume,
    distance,
  }
})()
