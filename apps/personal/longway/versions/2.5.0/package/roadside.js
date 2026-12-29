// A new crate and a new errand every half stage. The price list stays
// available along the road so passing the cart never costs a player a turn.
const Roadside = (() => {
  const routes = [
    [0, 1],
    [2, 3],
    [1, 2],
    [0, 3],
    [1, 3],
    [0, 2],
  ]
  const names = ['Ivo', 'Nell', 'Otto', 'Mora']
  const jobs = ['sound collector', 'traveling baker', 'toymaker', 'traveling merchant']
  const lamps = [
    ['Honey', 0xffb652],
    ['Seafoam', 0x60ffd6],
    ['Rose', 0xff7194],
    ['Iris', 0xc19cff],
  ]
  const goods = [
    'Flour sack',
    'Pine resin',
    'Sea charts',
    'Pear jam',
    'Reed mat',
    'Red clay',
    'Wool mittens',
    'Violet ink',
    'Paper lantern',
    'Lotus seeds',
    'First flush',
    'Spore paper',
    'Balloon silk',
    'Lens blank',
  ]
  function stopover(s, prior) {
    if (!s.layovers || s.camp || !s.pace) return false
    const k = Math.floor(prior / 600)
    const marker = k * 600 + 116 + Math.floor(Journey.rand(s.seed + k * 37) * 110)
    return prior < marker && s.meters >= marker
  }
  const mile = (s) => Math.floor(s.meters / 150)
  const leaves = (s) => s.leaves + s.blooms - s.tea * 3
  function stock(s) {
    const stop = mile(s)
    const options = Journey.regions.map((_, i) => i).filter((i) => i !== s.current)
    const missing = options.filter((i) => !(s.stamps & (1 << i)))
    const pool = missing.length && stop % 3 !== 2 ? missing : options
    const to = pool[Math.floor(Journey.rand(s.seed + stop * 71 + 29) * pool.length)]
    // A coprime stride visits every keepsake once per rotation.
    const item = (s.seed + stop * 11) % (Journey.regions.length * 3)
    return { stop, item, parcel: { to, from: s.current, item: goods[s.current], pay: 4 + (stop % 3) } }
  }
  function trade(s, key) {
    const offer = stock(s)
    const buy = (cost, run) => {
      if (s.coins < cost) return false
      s.coins -= cost
      run()
      s.trades++
      return true
    }
    switch (key) {
      case 'sell': {
        const extra = Object.keys(s.bag)
          .filter((k) => s.bag[k] > 1)
          .sort((a, b) => s.bag[b] - s.bag[a])[0]
        if (extra === undefined) return false
        s.bag[extra]--
        s.coins += 2
        s.trades++
        return true
      }
      case 'find':
        return (
          s.stock !== offer.stop &&
          buy(5, () => {
            s.stock = offer.stop
            s.bag[offer.item] = (s.bag[offer.item] || 0) + 1
          })
        )
      case 'tea':
        return buy(2, () => (s.leaves += 3))
      case 'pin':
        return !s.pin && buy(12, () => (s.pin = true))
      case 'press':
        return !s.press && buy(8, () => (s.press = true))
      case 'parcel':
        if (s.parcel) return false
        s.parcel = offer.parcel
        return true
      case 'return':
        if (!s.parcel) return false
        s.parcel = null
        return true
      default: {
        const i = lamps.findIndex((l) => l[0] === key)
        if (i < 0 || i === s.lamp) return false
        if (s.lamps & (1 << i)) {
          s.lamp = i
          return true
        }
        return buy(4, () => {
          s.lamps |= 1 << i
          s.lamp = i
        })
      }
    }
  }
  function invite(s) {
    Friends.ensure(s)
    const i = s.camps++ + s.seed
    s.guests = [...routes[i % routes.length]]
    if (Math.floor(i / routes.length) % 2) s.guests.reverse()
    Friends.meet(s)
    for (const id of s.guests) s.visits[id]++
  }
  // Public, authored scenery only. Avoid sending the inventory or any
  // text from the player's journal to the other travelers.
  const sights = [
    ['a slowly turning flour mill', 'lupines brushing a boot'],
    ['resin caught on a sleeve', 'a pine cone falling through branches'],
    ['a lighthouse beam on the sand', 'shells in the tide line'],
    ['a barrel smelling of cider', 'a pear rolling down the road'],
    ['a heron among the reeds', 'frog calls crossing the water'],
    ['the cool side of a red arch', 'a pebble striped with copper'],
    ['a fox print in fresh snow', 'snow melting on a mitten'],
    ['a pocket scented with lavender', 'bees low over purple flowers'],
    ['bamboo tapping against stone', 'a paper lantern in the gorge'],
    ['the reflection of a boat', 'water lilies near a causeway'],
    ['a pink petal in a tea bowl', 'a tiny bell under the tea pavilion'],
    ['a raindrop on a huge mushroom cap', 'golden spores drifting above moss'],
    ['a balloon basket over the sunflowers', 'silk streamers at a fair stall'],
    ['a telescope beside the observatory dome', 'a geode sparkling blue in pale sand'],
  ]
  function request(s, topic, language = 'English') {
    const locale = typeof TrailLanguage !== 'undefined' && language !== 'English' ? TrailLanguage : null
    const detail = sights[s.current][(s.camps + s.autoCount) % 2]
    const roles = s.guests
      .map(
        (i) =>
          (locale?.t(names[i]) ?? names[i]) + ' (' + jobs[i] + ', ' + TrailPost.context(s, i, locale) + ')',
      )
      .join(' and ')
    const cues = {
      home: 'one treasured thing from home',
      rumor: 'a curious rumor about the next bend',
      tea: 'sharing tea from a small tin',
      road: 'a mishap on the road',
    }
    return (
      'Write a conversation by the campfire between ' +
      roles +
      ' in ' +
      (locale?.region(s.current) ?? Journey.regions[s.current][0]) +
      '. Let one of them notice ' +
      detail +
      '. Keep their voices distinct. Use only revealed history. Speak with the warmth earned so far. They discuss ' +
      cues[topic] +
      '. Their shared memories of the player, who is quietly listening, are as follows. ' +
      s.guests.map((id) => Friends.facts(s, id, locale)).join('. ') +
      '. Draw on one of these memories if available. Avoid repeating an earlier topic. Remember who was there. Do not invent earlier meetings. Include a gentle surprise. Exactly eight alternating lines in ' +
      language +
      ', first speaker first. ' +
      (language === 'English' ? 'Under 14 words each.' : 'Keep each turn under 32 characters.') +
      ' Dialogue only, one line per turn, without names, stage directions, quotes or numbering.'
    )
  }
  function parse(text) {
    const turns = String(text)
      .split(/\n/)
      .map((a) =>
        a
          .trim()
          .replace(
            /^(?:[-*#\d.)\s]+)?(?:(?:Ivo|Nell|Otto|Mora|\u4f0a\u6c83|\u5185\u5c14|\u5965\u6258|\u83ab\u62c9|\u30a4\u30f4\u30a9|\u30cd\u30eb|\u30aa\u30c3\u30c8ー|\u30e2ー\u30e9|A|B)\s*[:\uff1a\u2014-]\s*)?/i,
            '',
          )
          .replace(/^["\u201c\u300c]|["\u201d\u300d]$/g, '')
          .trim(),
      )
      .filter(Boolean)
    if (turns.length < 4 || turns.length > 12 || turns.some((a) => a.length > 118 || /[<>]/.test(a)))
      return null
    return turns.slice(0, Math.min(10, turns.length - (turns.length % 2)))
  }
  return { stopover, names, jobs, lamps, mile, leaves, stock, trade, invite, request, parse }
})()
