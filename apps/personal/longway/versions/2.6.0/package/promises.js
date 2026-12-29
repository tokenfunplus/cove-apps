// A folded page for an active wish. Only the chosen route and game facts
// are saved. The text and miniature paintings follow the current language.
function makeWishes({ s, lang, sheet, btn, word, esc, label, portrait, who, edit, speak, share, coin }) {
  const active = () => Errands.active(s, lang())
  const history = (id) => Errands.history(s, id, lang())
  const next = (id) => Errands.offer(s, id, lang())
  const accessible = (id) => Errands.near(s, id)
  const count = () => s.friends.reduce((n, _, i) => n + history(i).length, 0)
  const star = icon('spark', 18)
  const name = (w) =>
    who(w.id) +
    '  /  ' +
    word('Chapter {0}', w.chapter + 1) +
    (w.round ? '  /  ' + word('The other path') : '')
  const actions = (...list) => '<div class="actions">' + list.join('') + '</div>'
  const quote = (id, text) =>
    '<div class="wishVoice">' +
    portrait(id) +
    '<div><b>' +
    esc(who(id)) +
    '</b><p>' +
    esc(text) +
    '</p></div></div>'
  const tag = (w) =>
    '<div class="wishTag">' +
    souvenir(w) +
    '<div><small>' +
    esc(label(w.to)) +
    '</small><strong>' +
    esc(w.item) +
    '</strong></div></div>'
  const album = () => btn('wishes', 'All wishes', 'ghost', 'book')
  function hint(w) {
    if (!w.ready) return word('Look in {0}', label(w.to))
    if (accessible(w.id)) return word('Show {0}', who(w.id))
    const wait = s.friends[w.id].wait
    return wait && (wait.r === s.current || wait.after > s.meters)
      ? word('Look for {0} at a fire farther down the trail.', who(w.id))
      : word('Meet {0} at the next campfire.', who(w.id))
  }
  function ribbon(action, top, bottom, id) {
    return (
      '<button class="wishRibbon" data-act="' +
      action +
      '">' +
      (id === undefined ? '<i>' + star + '</i>' : portrait(id)) +
      '<span><b>' +
      esc(top) +
      '</b><span>' +
      esc(bottom) +
      '</span></span>' +
      icon('next', 16) +
      '</button>'
    )
  }
  function banner(always) {
    const w = active()
    if (w) return ribbon('wish:' + w.id, w.title, hint(w), w.id)
    if (!always) return ''
    const n = count()
    return ribbon(
      'wishes',
      word('Travelers’ wishes'),
      n
        ? word('{0} of 24 mementos', n)
        : word('Choose a trail for a friend. Bring back a little piece of it.'),
    )
  }
  function forFriend(id) {
    const w = active()
    if (w?.id === id) return banner()
    const n = history(id).length
    if (!n && !accessible(id)) return ''
    const offer = next(id)
    return ribbon(
      'wish:' + id,
      word('Travelers’ wishes'),
      accessible(id) && offer && !w ? offer.title : word('{0} of 6 mementos', n),
    )
  }
  function shelf() {
    const w = active()
    const groups = s.friends
      .map((p, id) => {
        const past = history(id)
        const open = accessible(id) && !w && next(id)
        const title =
          w?.id === id
            ? hint(w)
            : open
              ? open.title
              : !next(id)
                ? word('Both paths complete')
                : word('Ask at a campfire or on a walk together.')
        return (
          '<section class="wishShelf">' +
          ribbon('wish:' + id, who(id) + '  ·  ' + past.length + ' / 6', title, id) +
          (past.length
            ? '<div class="miniatures">' +
              past
                .map(
                  (v, i) =>
                    '<button class="' +
                    (s.pinWish === Errands.number(v) ? 'pinned' : '') +
                    '" data-act="kept:' +
                    id +
                    ':' +
                    i +
                    '" title="' +
                    esc(v.item) +
                    '" aria-label="' +
                    esc(v.item) +
                    '">' +
                    souvenir(v) +
                    '</button>',
                )
                .join('') +
              '</div>'
            : '') +
          '</section>'
        )
      })
      .join('')
    sheet(
      'wishes',
      word('{0} of 24 mementos', count()),
      'Travelers’ wishes',
      '<p class="sub">' +
        word(
          count() === 24
            ? 'All 24 are here. Pick one to wear on your next walk.'
            : 'Follow one wish at a time. There is no hurry.',
        ) +
        '</p>' +
        groups +
        actions(btn(s.camp ? 'circle' : 'book:friends', s.camp ? 'Fireside' : 'Friends', 'ghost', 'left')),
    )
  }
  function pastList(id) {
    const past = history(id)
    if (!past.length) return ''
    return (
      '<section class="wishHistory"><small>' +
      word('{0} of 6 mementos', past.length) +
      '</small>' +
      past
        .map(
          (w, i) =>
            '<button data-act="kept:' + id + ':' + i + '">' + tag(w) + icon('next', 17) + '</button>',
        )
        .join('') +
      '</section>'
    )
  }
  function show(id) {
    const w = active()
    if (w?.id === id) {
      const ready = w.ready
      const found = ready && accessible(id)
      const route = Journey.region(s, s.leg + 1) === w.to
      const main = ready
        ? tag(w) + '<p class="fable">' + esc(w.arrival) + '</p>'
        : quote(id, w.ask) +
          '<div class="chosenTrail place' +
          w.to +
          '"><strong>' +
          esc(label(w.to)) +
          '</strong><span>' +
          esc(w.label) +
          '</span></div>'
      sheet(
        'wish',
        name(w),
        w.title,
        main +
          (found
            ? ''
            : '<p class="sub">' +
              esc(
                ready
                  ? hint(w)
                  : route
                    ? word(
                        'Next stop in {0}',
                        Journey.distance(Math.ceil(Journey.span - (s.meters % Journey.span))),
                      )
                    : word('Look in {0}', label(w.to)),
              ) +
              '</p>') +
          actions(
            found && edit()
              ? btn('finishWish:' + id, word('Show {0}', who(id)), 'primary', 'spark')
              : !ready && !route && edit()
                ? btn('route:' + w.to, word('Head to {0}', label(w.to)), 'primary', 'flag')
                : s.camp
                  ? btn('camp', 'Leave camp', 'primary', 'trail')
                  : ready && !s.friends[id].wait
                    ? btn('camp', 'Camp', 'primary', 'camp')
                    : btn('close', 'Back to the trail', 'primary', 'trail'),
            !ready ? speak('ask:' + id, id) : '',
            album(),
          ) +
          (edit() ? btn('setAside:' + id, 'Set this wish aside', 'foldWish') : '') +
          pastList(id),
      )
      return
    }
    const offer = next(id)
    if (!offer || !accessible(id) || w) {
      sheet(
        'wish',
        word('Travelers’ wishes'),
        who(id),
        '<p class="sub">' +
          (!offer
            ? word('Both paths complete')
            : w
              ? word('Follow one wish at a time. There is no hurry.')
              : word('Ask at a campfire or on a walk together.')) +
          '</p>' +
          (w ? banner() : '') +
          pastList(id) +
          actions(album(), btn('friend:' + id, who(id), 'ghost', 'left')),
      )
      return
    }
    const choices = offer.choices
      .map(
        (c) =>
          '<button class="wishChoice" data-act="takeWish:' +
          id +
          ':' +
          c.index +
          '"' +
          (!edit() ? ' disabled' : '') +
          '><span class="place' +
          c.to +
          '"></span><span><b>' +
          esc(label(c.to)) +
          '</b><span>' +
          esc(c.label) +
          '</span></span>' +
          icon('next', 16) +
          '</button>',
      )
      .join('')
    sheet(
      'wish',
      name(offer),
      offer.title,
      quote(id, offer.ask) +
        '<div class="wishChoices">' +
        choices +
        '</div><p class="sub">' +
        word('Your choice sets the next stop unless you’re already there.') +
        '</p>' +
        actions(speak('ask:' + id, id), album(), btn('close', 'Decide later')) +
        pastList(id),
    )
  }
  function kept(id, i, fresh = false) {
    const w = history(id)[i]
    if (!w) return shelf()
    sheet(
      'kept',
      name(w),
      w.title,
      '<div class="wishScene view' +
        id +
        '-' +
        w.to +
        '"><span>' +
        esc(label(w.to)) +
        '</span></div>' +
        '<div class="wishPrize">' +
        souvenir(w) +
        '<div><strong>' +
        esc(w.item) +
        '</strong><span>' +
        (fresh ? coin + ' +' + w.reward + '  ·  ' : '') +
        Journey.distance(w.m) +
        '</span></div></div><p class="wishArrival">' +
        esc(w.arrival) +
        '</p>' +
        quote(w.id, w.reply) +
        actions(
          edit()
            ? btn(
                'pinWish:' + id + ':' + i,
                s.pinWish === Errands.number(w) ? 'Unpin from pack' : 'Pin to pack',
                'ghost',
                'pack',
              )
            : '',
          speak('thanks:' + id + ':' + i, id),
          share ? btn('shareWish:' + id + ':' + i, 'Add to Chat', 'ghost', 'share') : '',
        ) +
        actions(album(), btn('close', 'Back to the trail', 'primary', 'trail')),
    )
  }
  function confirm(id) {
    const w = active()
    if (!w || w.id !== id) return
    sheet(
      'setAside',
      who(id),
      'Set this wish aside?',
      '<p>' +
        word(
          'You can start this chapter again together. The route stays as it is. Earlier mementos are yours to keep.',
        ) +
        '</p>' +
        actions(btn('wish:' + id, 'Cancel'), btn('dropWish:' + id, 'Set aside', 'primary')),
    )
  }
  function pin(i) {
    const wish = s.errands.active
    if (!wish || wish.ready || active().to !== i) return ''
    return '<i class="wishPin" title="' + esc(who(wish.id)) + '">' + star + '</i>'
  }
  function pocket() {
    const n = count()
    if (!n) return ''
    const id = Math.floor(s.pinWish / 6)
    const list = history(id)
    const i = list.findIndex((w) => Errands.number(w) === s.pinWish)
    if (i < 0) return ribbon('wishes', word('Pin to pack'), word('{0} of 24 mementos', n))
    return (
      '<button class="pinnedItem" data-act="kept:' +
      id +
      ':' +
      i +
      '">' +
      tag(list[i]) +
      icon('next', 17) +
      '</button>'
    )
  }
  return { pocket, show, kept, confirm, pin, shelf, banner, forFriend, hint, history, active, next }
}
