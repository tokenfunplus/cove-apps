;(async () => {
  'use strict'
  const $ = (id) => document.getElementById(id)
  const { region, span, distance } = Journey
  const L = TrailLanguage,
    word = L.t
  let regions, coats, flowers, FINDS, lang
  const modelLanguage = () => ({ en: 'English', zh: 'Simplified Chinese', ja: 'Japanese' })[lang]
  function language(value) {
    ;({ regions, coats, flowers, finds: FINDS, lang } = L.use(value))
    for (const [id, label] of [
      ['road', 'A traveler and a fox on a woodland trail. Drag to look around. Double-click to center.'],
      ['foxFriend', 'Greet your fox'],
      ['bloom', 'Pick a wildflower'],
      ['shop', 'Visit the traveling merchant'],
      ['cart', 'Trade with Mora'],
    ])
      $(id).setAttribute('aria-label', word(label))
    $('cart').title = word('Trade with Mora')
  }
  const { host, supports, readonly } = TrailStore
  const esc = (t) =>
    String(t)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
  const ui = $('sheet'),
    canvas = $('road'),
    notice = $('notice')
  let timer,
    warning = false,
    world,
    s,
    photo = false,
    snap = '',
    draft = '',
    anchor,
    task = null,
    climate = {},
    prevHud = '',
    lastDS = '',
    deferred = 0,
    blocked = false,
    foxTap = 0
  let snapDetails,
    asleep = false,
    idleAt = performance.now(),
    savingPhoto = false
  function wake() {
    idleAt = performance.now()
    if (asleep) {
      asleep = false
      $('hud').classList.remove('quiet')
    }
  }
  for (const event of ['keydown', 'pointermove', 'pointerdown', 'wheel', 'focusin'])
    document.addEventListener(event, wake, { passive: true })
  const circular = (act, key, title) =>
    `<button class="round" data-act="${act}" title="${word(title)}" aria-label="${word(title)}">${icon(key)}</button>`
  const btn = (act, label, style = 'ghost', key = '') =>
    `<button class="${style}" data-act="${act}">${key ? icon(key, 18) : ''}${word(label)}</button>`
  const row = (act, key, title, desc, on = false) =>
    `<button class="entry row ${on ? 'selected' : ''}" data-act="${act}"><div class="badge">${icon(key)}</div><div class="info"><strong>${esc(word(title))}</strong><div class="sub">${esc(word(desc))}</div></div>${icon(on ? 'check' : 'next', 17)}</button>`
  const label = (id) => regions[id][0]
  const story = L.story
  const date = (t) =>
    new Date(t).toLocaleDateString(L.locale(), { month: 'short', day: 'numeric', year: 'numeric' })
  const near = () => region(s, s.leg + 1)
  const movable = () => !s.camp && !photo && !ui.open && !warning && !blocked
  const pace = () => (movable() ? [0, 1.4, 2.8][s.pace] : 0)
  const optional = (name) => !host || supports(name)
  function toast(text) {
    clearTimeout(timer)
    if (ui.open) ui.append(notice)
    else document.body.append(notice)
    notice.textContent = word(text)
    timer = setTimeout(() => {
      notice.textContent = ''
    }, 3700)
  }
  function warn(message) {
    $('status').textContent = word(message)
    $('status').hidden = false
  }
  function save() {
    if (readonly() || warning || blocked) return
    const now = Date.now()
    Journey.checkDay(s, now)
    if (!deferred) s.at = Math.max(s.at, now)
    return TrailStore.save(s).catch((e) => {
      warning = true
      notebook?.suspend()
      cancelPen()
      model.cancel()
      warn(e.message)
    })
  }
  function hud(force = false) {
    const state = [
      s.resting,
      notebook.ready(),
      s.outing?.id,
      s.company?.id,
      s.errands.active?.id,
      s.errands.active?.ready,
      s.blooms,
      s.coins,
      s.parcel?.to,
      Math.abs((s.meters % 150) - 31) < 11,
      s.tea,
      s.camp,
      s.pace,
      s.leg,
      s.postSerial,
      s.pending.length,
      s.count,
      trailSound.nature,
      trailSound.music,
    ].join(',')
    const weather = climate.weather > 0.45 ? 'rain' : climate.night > 0.5 ? 'moon' : 'sun'
    const location = distance(s.meters) + weather + s.days + s.current
    if (location !== lastDS || force) {
      $('place').innerHTML =
        `${dialArt}<small>${icon(weather, 17)} ${word('Day {0}', String(s.days).padStart(2, '0'))}<i></i>${distance(s.meters)}</small><strong>${label(s.current)}</strong><div class="meter"><b style="width:${((s.meters % span) / span) * 100}%"></b></div>`
      $('place').title =
        word('Next stop') + ' · ' + label(near()) + ' · ' + distance(span - (s.meters % span))
      $('place').style.setProperty('--bearing', Math.round(15 + Math.sin(s.meters / 12) * 23) + 'deg')
      lastDS = location
    }
    if (state === prevHud && !force) return
    prevHud = state
    const post = $('post'),
      unread = s.postcards.filter((c) => !c.read)
    post.hidden = !unread.length
    if (unread.length) {
      const letter = unread[0]
      post.dataset.act = 'mail:' + letter.n
      const title = word('{0} sent a postcard', personName(letter.id))
      post.setAttribute('aria-label', title)
      post.innerHTML =
        '<span class="postTile' +
        viewClass(letter) +
        '"></span><span>' +
        title +
        '</span><b>' +
        unread.length +
        '</b>'
    }
    const shopButton = $('shop')
    const nearby = Math.abs((s.meters % 150) - 31) < 11 && !s.camp
    shopButton.innerHTML =
      icon('wagon', 18) +
      (nearby ? '<span>' + word('Mora') + '</span>' : '') +
      coin +
      s.coins +
      (s.parcel ? icon('mail', 14) : '')
    shopButton.dataset.near = nearby ? 'yes' : ''
    shopButton.title =
      word('Mora’s wagon') + ' · ' + word('{0} coins', s.coins) + (s.parcel ? ' · ' + label(s.parcel.to) : '')
    $('tools').innerHTML =
      circular('sound', trailSound.music || trailSound.nature ? 'sound' : 'mute', 'Sound') +
      circular('camera', 'camera', 'Take a postcard') +
      circular('settings', 'settings', 'Settings')
    $('walk').innerHTML =
      `<button class="go" data-act="play" aria-label="${word(s.pace && !s.camp ? 'Pause' : 'Walk')}">${icon(!s.pace || s.camp ? 'play' : 'pause')}</button>` +
      btn('pace', s.pace === 2 ? '2×' : '1×', 'pace') +
      btn('camp', badgeArt('camp') + '<span>' + word(s.camp ? 'Leave camp' : 'Camp') + '</span>', 'camp')
    $('walk')
      .querySelector('.camp')
      .setAttribute('aria-label', word(s.camp ? 'Leave camp' : 'Camp'))
    $('walk').querySelector('.pace').title = word('Change walking speed')
    $('inventory').dataset.fold = notebook.ready() >= 0 ? 'yes' : ''
    $('inventory').dataset.waiting = s.pending.length || ''
    $('inventory').dataset.wish = s.errands.active ? (s.errands.active.ready ? 'found' : 'open') : ''
    $('inventory').innerHTML = [
      ['map', 'Map'],
      ['pack', 'Satchel'],
      ['book', 'Journal'],
    ]
      .map(([id, name]) => btn(id, '<span class="round">' + badgeArt(id) + '</span>' + word(name), 'labeled'))
      .join('')
    const found = s.errands.active?.ready && Errands.near(s, s.errands.active.id)
    const handover = found
      ? btn('wish:' + s.errands.active.id, word('Show {0}', personName(s.errands.active.id)), 'jump', 'spark')
      : ''
    $('prompt').innerHTML = s.camp
      ? btn('circle', s.resting ? 'Short rest' : 'Fireside', 'jump', 'chat') +
        (handover || btn('tea', 'Tea', 'jump', 'camp'))
      : handover ||
        (s.pending.length
          ? btn(
              'meet',
              `${badgeArt('mail')}${esc(story(s.pending.at(-1).id).title)} ${s.pending.length > 1 ? '<b>' + s.pending.length + '</b>' : icon('next', 15)}`,
              'jump letter-jump',
            )
          : '')
  }
  function markers() {
    if (
      !asleep &&
      s.quiet &&
      !(s.camp && s.chatter) &&
      roadTime <= 0 &&
      !s.resting &&
      !ui.open &&
      !photo &&
      performance.now() - idleAt > 20000
    ) {
      asleep = true
      $('hud').classList.add('quiet')
    }
    const { bloom, fox, cart, heads } = climate
    const friendTarget = $('walkingFriend')
    if (
      !s.camp &&
      s.company &&
      (friendTarget.dataset.act !== 'friend:' + s.company.id || friendTarget.lang !== lang)
    ) {
      friendTarget.lang = lang
      friendTarget.dataset.act = 'friend:' + s.company.id
      friendTarget.setAttribute('aria-label', personName(s.company.id))
    }
    const head = s.camp && speaker >= 0 && heads?.[s.guests.indexOf(speaker)]
    const voice = $('voice')
    voice.hidden =
      !head || ui.open || photo || head.z > 1 || Math.abs(head.x) > 0.9 || head.y > 0.48 || head.y < -0.4
    if (!voice.hidden) {
      voice.style.left = 50 + head.x * 50 + '%'
      voice.style.top = 50 - head.y * 50 + '%'
    }
    for (const [node, pos] of [
      [$('bloom'), bloom],
      [$('foxFriend'), fox],
      [$('cart'), cart],
      [friendTarget, !s.camp && s.company && heads?.friend],
    ]) {
      node.hidden = !pos || photo || ui.open || pos.z > 1 || Math.abs(pos.x) > 0.93 || Math.abs(pos.y) > 0.8
      if (!node.hidden) {
        node.style.left = 50 + pos.x * 50 + '%'
        node.style.top = 50 - pos.y * 50 + '%'
        if (node.id === 'cart') node.style.width = node.style.height = pos.size + 'px'
      }
    }
    if (bloom) {
      $('bloom').dataset.act = 'pick:' + bloom.index
      $('bloom').title = word('Pick a wildflower') + ' · ' + flowers[s.current]
    }
  }
  function welcome(gain) {
    if (!gain) return
    const post = s.entries[0]?.type === 'post'
    const w = wishes.active()
    if (w?.ready && s.errands.active.found * span > s.meters - gain)
      return toast(word('{0} found', w.item) + ' · ' + wishes.hint(w))
    toast(
      word('{0} covered {1} while you were away.', s.fox, distance(gain)) +
        (post ? ' ' + word('A note is waiting in the journal.') : ''),
    )
  }
  function sheet(id, over, title, html) {
    if (id !== 'duet') notebook?.cancel()
    voices.stop()
    if (id !== 'mail') {
      proof = null
      if (pen && !pen.aside) cancelPen()
    }
    const restore = notice.parentNode === ui && notice.textContent && id === ui.dataset.view
    if (notice.parentNode === ui) notice.remove()
    if (id !== 'write' && task) {
      task = null
      void stopAI()
    }
    print = null
    ui.dataset.view = id
    if (!ui.open) {
      anchor = document.activeElement
      ui.showModal()
    }
    ui.innerHTML = `<div class="paper"><button class="close" aria-label="${word('Close')}" data-act="close">${icon('close')}</button><small>${esc(word(over))}</small><h1 id="heading">${esc(word(title))}</h1>${html}</div>`
    if (restore) ui.append(notice)
    const paper = ui.querySelector('.paper')
    paper.style.setProperty('--scenery', 'var(--land' + s.current + ')')
    paper.style.setProperty('--merchant', 'var(--portrait)')
    // Keep the exit reachable after scrolling through a long collection.
    const dismiss = ui.querySelector('.close')
    if (
      ['pack', 'sound', 'map', 'duet', 'friend'].includes(id) &&
      paper.scrollHeight > paper.clientHeight + 1
    )
      ui.prepend(dismiss)
    dismiss.focus({ preventScroll: true })
  }
  function close() {
    notebook?.cancel()
    voices.stop()
    proof = null
    if (pen && !pen.aside) cancelPen()
    if (task) {
      task = null
      void stopAI()
    }
    print = null
    ui.dataset.view = ''
    document.body.append(notice)
    ui.close()
    ui.replaceChildren()
    anchor?.focus({ preventScroll: true })
    if (deferred && !photo) {
      const gain = Journey.resume(s, deferred)
      deferred = 0
      save()
      welcome(gain)
    }
    hud()
  }
  ui.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  ui.onclick = (e) => {
    if (e.target === ui) close()
  }
  const total = () => Object.keys(s.bag).length
  const R = Roadside
  const coin = '<i class="coin" aria-hidden="true"></i>'
  function shop(tab = 'wares') {
    const stock = R.stock(s)
    const parcel = s.parcel || stock.parcel
    const same = ui.dataset.view === 'shop' && ui.dataset.shelf === tab
    const scroll = same ? ui.querySelector('.paper').scrollTop : 0
    const sell = Object.keys(s.bag)
      .filter((k) => s.bag[k] > 1)
      .sort((a, b) => s.bag[b] - s.bag[a])[0]
    const item = (id, art, name, hint, cost, owned = false) => {
      const locked = owned || cost > s.coins
      return (
        '<button class="row entry ware" data-act="trade:' +
        id +
        '" ' +
        (locked ? 'disabled' : '') +
        '><span class="art">' +
        art +
        '</span><span class="info"><strong>' +
        word(name) +
        '</strong><span class="sub">' +
        word(hint) +
        '</span></span><span class="price">' +
        (owned ? word(owned) : typeof cost === 'string' ? word(cost) : coin + cost) +
        '</span></button>'
      )
    }
    const tagged = (key) => '<span class="badge">' + icon(key, 23) + '</span>'
    const tabs = [
      ['wares', 'Goods'],
      ['glass', 'Lanterns'],
      ['parcel', 'Parcels'],
    ]
    const head =
      '<nav class="tabs">' +
      tabs.map(([id, t]) => btn('shop:' + id, t, 'tab ' + (id === tab ? 'on' : ''))).join('') +
      '</nav>'
    let list
    if (tab === 'parcel') {
      const stamps = regions
        .map(
          ([name], i) =>
            '<span title="' +
            name +
            '" class="place' +
            i +
            (s.stamps & (1 << i) ? ' stamped' : '') +
            '" role="img" aria-label="' +
            name +
            (s.stamps & (1 << i) ? ' delivered' : ' unmarked') +
            '"></span>',
        )
        .join('')
      list =
        '<div class="row entry"><span class="stamp place' +
        parcel.to +
        '"></span><span class="info"><strong>' +
        word(parcel.item) +
        '</strong><span class="sub">' +
        word('To {0} · {1} coins on arrival', label(parcel.to), parcel.pay) +
        '</span></span></div><p class="fable">' +
        word(
          s.parcel
            ? 'The twine is holding. I can take the long way round.'
            : '“Could you give this a lift? I promised it a window seat.”',
        ) +
        '</p><div class="actions">' +
        (s.parcel
          ? btn('route:' + parcel.to, 'Head there next', 'primary', 'map') + btn('trade:return', 'Hand back')
          : btn('trade:parcel', 'Take parcel', 'primary', 'pack')) +
        '</div><p class="sub">' +
        word(
          'Pick a route on the map or arrive in your own time. No deadline or penalty. {0} delivered.',
          s.deliveries,
        ) +
        '</p><strong>' +
        word('Postmarks') +
        ' · ' +
        regions.filter((_, i) => s.stamps & (1 << i)).length +
        '/' +
        regions.length +
        '</strong><div class="postmarks">' +
        stamps +
        '</div>'
    } else if (tab === 'glass') {
      list =
        R.lamps
          .map(([name, color], i) => {
            const hex = '#' + color.toString(16).padStart(6, '0')
            return item(
              name,
              '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="#294641"/><path d="M20 22V17a10 10 0 0 1 20 0v5" fill="none" stroke="#e2ae67" stroke-width="3"/><path fill="' +
                hex +
                '" d="M18 22h24v24H18z"/><path fill="#d8964d" d="m14 22 8-9h16l8 9v2H14zM16 43h28l2 7H14z"/><path fill="#fff8de" d="M30 25q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8"/></svg>',
              name + ' glass',
              i ? 'A colored glow after dusk.' : 'Warm amber light.',
              s.lamps & (1 << i) ? 'Fit' : 4,
              s.lamp === i ? 'Fitted' : false,
            )
          })
          .join('') +
        '<div class="actions">' +
        btn('light:3', 'Use night light', 'ghost', 'moon') +
        '</div>'
    } else {
      list =
        item(
          'find',
          findArt(stock.item),
          FINDS[stock.item].name,
          word(
            'From {0} · New crate in {1} m',
            label(Math.floor(stock.item / 3)),
            Math.ceil(150 - (s.meters % 150)),
          ),
          5,
          s.stock === stock.stop ? 'Sold' : false,
        ) +
        item(
          'sell',
          sell === undefined ? tagged('pack') : findArt(+sell),
          'Sell one spare',
          sell === undefined
            ? 'Your last copy always stays with you.'
            : FINDS[sell].name + ' · ' + word('{0} held', s.bag[sell]),
          '+2 coins',
          sell === undefined ? 'None' : false,
        ) +
        item('tea', tagged('camp'), 'Tea tin', 'Enough for one shared pot.', 2) +
        item(
          'press',
          tagged('feather'),
          'Flower press',
          'Double tea from every new bloom.',
          8,
          s.press ? 'Owned' : false,
        ) +
        item(
          'pin',
          tagged('flag'),
          'Courier pin',
          'Earn one coin at each new stage.',
          12,
          s.pin ? 'Owned' : false,
        ) +
        '<p class="sub">' +
        word('Earn a coin with every encounter. Mora also pays for deliveries and spare keepsakes.') +
        '</p>'
    }
    sheet('shop', word('{0} coins  /  {1} trades', s.coins, s.trades), 'Mora’s wagon', head + list)
    ui.dataset.shelf = tab
    ui.querySelector('.paper').scrollTop = scroll
  }
  const topics = ['road', 'home', 'rumor', 'tea']
  const personName = (id) => word(R.names[id])
  const portrait = (id) => '<i aria-hidden="true" class="portrait friend' + id + '"></i>'
  let restSeconds = 0,
    lines = [],
    topic = 'road',
    remaining = 0,
    turn = 0,
    lead = 0,
    sequence = 0,
    generated = false,
    speaker = -1,
    history = [],
    roadTime = 0,
    asideTime = 0,
    roadId = -1
  const model = CampAI.create({
    host,
    supports,
    save,
    language: modelLanguage,
    available: () =>
      !!host && !document.hidden && !blocked && !warning && !readonly() && !task && !pen && !stopping,
    status: (phase) => {
      if (!s) return
      const info = $('aiState')
      if (info) info.textContent = aiStatus()
      if (ui.open && ['circle', 'settings'].includes(ui.dataset.view)) {
        const pane = ui.querySelector('.conversation')
        if (pane?.matches?.('section')) pane.outerHTML = autoControls()
      }
      if (phase === 'Model resting') toast('Model unavailable. Check the model and permission in Cove.')
      if (phase === 'Review stopped') toast('Review stopped')
      updateChatBadge(phase)
    },
  })
  function updateChatBadge(phase) {
    const badge = $('generating')
    if (badge)
      badge.textContent =
        phase === 'Preparing a conversation'
          ? word('AI is preparing the next story')
          : phase === 'Coming up by the fire'
            ? word('Next story ready')
            : ''
  }
  function aiStatus() {
    if (model.phase) return word(model.phase)
    if (!s.chatter) return word('Quiet fire')
    if (generated && speaker !== -1) return word(generated)
    return word(s.chatMode === 1 ? 'On-device auto' : s.chatMode === 2 ? 'Cove model' : 'Offline stories')
  }
  function autoControls() {
    const local = supports('ai.generateLocal'),
      remote = supports('ai.generate')
    if (!local && !remote)
      return (
        '<p class="sub">' +
        word(
          host
            ? 'Allow text generation in Cove and select an on-device model there.'
            : 'Offline stories follow your journey. Open this game in Cove for optional AI conversations.',
        ) +
        '</p>'
      )
    const pick = (id, key, title) =>
      '<button class="step ' +
      (s.chatMode === id ? 'on' : '') +
      '" aria-pressed="' +
      (s.chatMode === id) +
      '" data-act="' +
      key +
      '">' +
      word(title) +
      '</button>'
    return (
      '<section class="option conversation"><div class="row"><strong>' +
      word('Campfire chat') +
      '</strong><span id="aiState">' +
      esc(aiStatus()) +
      '</span></div><div class="row">' +
      pick(0, 'stories', 'Stories') +
      (local ? pick(1, 'local', 'On-device auto') : '') +
      (remote ? pick(2, 'model', 'Cove model') : '') +
      '</div><p class="sub">' +
      word(
        'Choose once for future camps. On-device auto uses a local Cove model. External prompts need review each time.',
      ) +
      ' ' +
      word(
        'Prompts include roles, places, topics, shared events and in-game mail. Your own letters stay private.',
      ) +
      '</p>' +
      (model.phase === 'Preparing a conversation'
        ? btn('stories', 'Stop and use stories', 'ghost', 'pause')
        : '') +
      (model.phase === 'Model resting'
        ? '<p class="sub">' +
          word('Allow text generation in Cove and select an on-device model there.') +
          '</p>' +
          btn('local', 'Try again', 'ghost', 'spark')
        : '') +
      '</section>'
    )
  }
  function bubble(id, text, byline, action, side) {
    const node = $('talk')
    node.innerHTML =
      '<span>' +
      portrait(id) +
      esc(personName(id)) +
      '<small>' +
      esc(byline) +
      '</small><small id="generating"></small></span><span>' +
      esc(text) +
      '</span>'
    updateChatBadge(model.phase)
    node.dataset.side = String(side)
    node.dataset.act = action
    node.hidden = false
  }
  function timeToRead(line) {
    return Math.max(4.6, 1.8 + line.length / (lang === 'en' ? 15 : 6))
  }
  function muteBubble() {
    voices.stop()
    asideTime = 0
    $('talk').hidden = true
    $('talk').textContent = ''
    $('talk').dataset.act = 'circle'
    speaker = roadId = -1
    roadTime = 0
  }
  function showLine() {
    if (!s.chatter || !s.camp || !lines[turn]) return muteBubble()
    speaker = s.guests[(turn + lead) % 2]
    const line = lines[turn]
    remaining = timeToRead(line)
    history.unshift({ id: speaker, name: personName(speaker), line, generated })
    void voices.read(speaker, lang, line, true)
    history.length = Math.min(18, history.length)
    bubble(speaker, line, word(generated || R.jobs[speaker]), 'circle', (turn + lead) % 2)
    if (turn === 1 && generated) {
      Friends.share(s, 'topic', { topic: topics.indexOf(topic) })
      save()
    }
  }
  function chat(start, custom = null, source = false, offset = 0) {
    asideTime = 0
    lead = offset
    topic = start
    const n = s.camps * 7 + sequence++
    lines =
      custom ||
      (lang === 'en' ? Fireside.turns(s, s.guests, topic, n) : campLanguage(lang, s, s.guests, topic, n))
    generated = source
    turn = 0
    showLine()
  }
  function aside(ids, camp) {
    if (document.hidden || !editable() || !s.chatter) return false
    const memory = s.letterNo && Correspondence.recall(s, ids, lang)
    const reminder = !memory && Duets.reminder(s, ids, lang)
    if (!memory && !reminder) return false
    const line = memory ? memory.line : reminder.line
    const id = memory ? memory.card.id : reminder.id
    const linger = Math.max(9, timeToRead(line))
    wake()
    if (camp) {
      speaker = id
      asideTime = linger
    } else {
      roadId = id
      roadTime = linger
    }
    bubble(
      id,
      line,
      memory ? word('About your letter') : notebook.title(),
      memory ? 'mail:' + memory.card.n : notebook.launch(id, 'talk', reminder.no),
      camp ? s.guests.indexOf(id) : 1,
    )
    save()
    return true
  }
  function campStart() {
    voices.reset()
    if (s.guests.length !== 2) R.invite(s)
    model.reset(s)
    topic = 'road'
    restSeconds = s.resting ? 56 : 0
    history = []
    lines = []
    generated = false
    sequence = 0
    muteBubble()
    if (!s.chatter || aside(s.guests, true)) return
    const glance = !document.hidden && !ui.open && editable() && Errands.notice(s, s.guests, lang)
    if (glance) {
      chat('road', [glance.line], false, s.guests.indexOf(glance.id))
      asideTime = remaining
      save()
      return
    }
    campOpening()
  }
  function campOpening() {
    const first = s.guests[0],
      p = s.friends[first],
      rank = stageOf(first)
    const reply = TrailPost.collect(s, first)
    if (reply) {
      const lines = [
        TravelerTales.answer(lang, first, reply.choice),
        word('I see. A little secret between you two.'),
      ]
      if (s.welcome)
        lines.push(...FriendLines.reunion(lang, first, s.guests[1], label(s.welcome.place), p.reunions))
      chat('road', lines)
      save()
      return
    }
    if (s.welcome) {
      const { id, place } = s.welcome
      const lines = FriendLines.reunion(lang, id, s.guests[1], label(place), s.friends[id].reunions)
      if (rank > (p.spoken ?? 0)) lines.push(...TravelerTales.fire(lang, id, rank))
      chat('road', lines)
      return
    }
    const open = topics[(s.camps - 1) % 3]
    if (rank >= 1 && rank > (p.spoken ?? 0)) {
      p.spoken = rank
      chat('home', TravelerTales.fire(lang, first, rank))
    } else if (!s.chatMode && s.visits[first] === 1) {
      chat(open, TravelerTales.fire(lang, first, 0))
    } else chat(open, s.chatMode ? FriendLines.opening(lang, first, s.visits[first]) : null)
  }
  function roadLine(kind) {
    const c = s.company
    if (!c || !s.chatter) return
    if ((kind === 'join' || kind === 'again') && aside([c.id], false)) return
    if (kind === 'join' && c.outing) {
      wake()
      roadId = c.id
      const text =
        Duets.scene(c.id, c.from, lang).split(lang === 'en' ? '. ' : '。')[0] + (lang === 'en' ? '.' : '。')
      roadTime = Math.max(8, timeToRead(text))
      return bubble(c.id, text, notebook.outings(), notebook.launch(c.id, 'place', c.from), 1)
    }
    const id = c.id,
      p = s.friends[id],
      serial = p.walks + s.seed
    const rank = stageOf(id)
    const reply = kind === 'join' || kind === 'again' ? TrailPost.collect(s, id) : null
    let line
    const glance =
      !reply &&
      !document.hidden &&
      editable() &&
      (kind === 'join' || kind === 'again') &&
      Errands.notice(s, [id], lang)
    if (glance) {
      line = glance.line
      save()
    } else if (reply) line = TravelerTales.answer(lang, id, reply.choice)
    else if (kind === 'road' && s.scarfId === id && s.duets[id].seen !== s.duets[id].stamps.length) {
      line = Duets.notice(s, id, lang)
      save()
    } else if (kind === 'road' && rank > (p.spoken ?? 0)) {
      p.spoken = rank
      line = TravelerTales.leaf(lang, id, rank)
    } else if (kind === 'join' && rank >= 3 && p.walks % 2 === 1) {
      line = TravelerTales.leaf(lang, id, rank)
    } else if (kind === 'road') {
      const prior = p.events.find(
        (e) => (e.kind === 'story' || e.kind === 'tea') && (e.m >= Math.floor(c.start) || serial % 3 !== 0),
      )
      if (prior?.kind === 'story') {
        const item = story(prior.story).choices[prior.choice].item
        line = FriendLines.keepsake(lang, id, FINDS[item].name, label(prior.r), serial)
      } else if (prior) line = FriendLines.say(lang, id, 'tea', label(prior.r), serial)
    }
    line ||= FriendLines.say(lang, id, kind, label(kind === 'again' ? c.reunion : c.from), serial)
    wake()
    roadId = id
    roadTime = timeToRead(line)
    bubble(
      id,
      line,
      kind === 'road'
        ? TravelerTales.level(lang, rank)
        : word(kind === 'again' ? 'Together again' : kind === 'bye' ? 'Until next time' : 'Walking together'),
      'friend:' + id,
      1,
    )
  }
  function depart() {
    const prior = s.company
    model.cancel()
    s.resting = s.camp = false
    history = []
    lines = []
    generated = false
    muteBubble()
    Friends.depart(s)
    if (s.company) roadLine(prior ? 'road' : 'join')
    else toast('Back on the trail.')
  }
  function roadTick(dt, prior, previous) {
    if (ui.open || photo) return
    const c = s.company
    if (roadTime > 0 && (roadTime -= dt) <= 0) muteBubble()
    if (!c) {
      if (roadId !== -1) muteBubble()
      return
    }
    if (c !== previous) roadLine(c.reunion !== null ? 'again' : 'join')
    else {
      const mid = c.start + (c.end - c.start) * 0.43
      const readingLetter = roadTime > 0 && /^(mail|duet):/.test($('talk').dataset.act)
      if (!readingLetter && prior < mid && s.meters >= mid) roadLine('road')
      if (prior < c.end - 14 && s.meters >= c.end - 14) roadLine('bye')
    }
  }
  function talkTick(dt) {
    if (!s.camp || ui.open || photo || asleep) return
    if (s.resting) {
      restSeconds -= dt
      const holding = s.chatter && ((generated && turn < lines.length) || model.pending || model.busy)
      if (restSeconds <= 0 && (!holding || restSeconds <= -35)) {
        depart()
        save()
        return
      }
    }
    if (!s.chatter) return
    if (asideTime > 0) {
      if (voices.busy()) return
      asideTime -= dt
      if (asideTime <= 0) campOpening()
      return
    }
    if (!generated && !pen && !stopping) model.tick(s, dt, topic)
    remaining -= dt
    if (voices.busy()) {
      remaining = Math.max(remaining, 0.52)
      return
    }
    if (remaining > 0) return
    if (turn >= lines.length || (turn === lines.length - 1 && model.pending)) {
      const next = model.take()
      if (next) return chat(next.topic, next.lines, next.mode === 1 ? 'Local AI' : 'Cove AI')
      return chat(topics[(topics.indexOf(topic) + 1) % 3])
    }
    turn++
    showLine()
    if (turn === lines.length) remaining = model.pending ? 1.4 : 6
  }
  function friendBadge(id) {
    const p = s.friends[id],
      here = s.company?.id === id
    const hint = here
      ? word('Walking together')
      : s.camp && s.invited === id
        ? word('Joining you next')
        : p.first !== null
          ? TravelerTales.level(lang, stageOf(id))
          : word('Not met yet')
    return (
      '<button class="guest' +
      (here || (s.camp && s.invited === id) ? ' together' : '') +
      '" data-act="friend:' +
      id +
      '">' +
      portrait(id) +
      '<span><b>' +
      personName(id) +
      '</b><small>' +
      hint +
      '</small></span></button>'
    )
  }
  function eventText(e) {
    const at = label(e.r)
    switch (e.kind) {
      case 'camp':
        return word('Shared a fire with {0}', personName(e.with))
      case 'tea':
        return word('Brewed flower tea together')
      case 'topic':
        return word('Talked about {0}', word(['The road', 'Home', 'Rumors', 'Tea'][e.topic]))
      case 'walk':
        return word('Set off together')
      case 'part':
        return word('Walked {0} together from {1}', distance(e.distance), label(e.from))
      case 'again':
        return word('Met again after {0}', label(e.place))
      case 'bloom':
        return word('Picked {0}', flowers[e.r])
      case 'delivery':
        return word('Delivered a parcel together')
      case 'story': {
        const t = story(e.story)
        return t.title + ' · ' + t.choices[e.choice].label
      }
      default:
        return at
    }
  }
  const stageOf = (id) => TrailPost.stage(s, id)
  const chapterNames = [
    'The first impression',
    'My early years',
    'Why I travel',
    'Just between us',
    'A place for you',
  ]
  function record(id) {
    const level = stageOf(id)
    if (level < 0) return ''
    const part = (i) =>
      '<div class="leaf"><small>' +
      word(chapterNames[i]) +
      '</small><p>' +
      esc(TravelerTales.leaf(lang, id, i)) +
      '</p></div>'
    return (
      '<section class="folio">' +
      part(level) +
      (level > 0
        ? '<details><summary>' +
          word('In their own words') +
          '</summary>' +
          Array.from({ length: level }, (_, k) => part(k)).join('') +
          '</details>'
        : '') +
      (level < 4
        ? '<div class="sub">' +
          word('There’s more to this story. Walk together and meet again to hear it.') +
          '</div>'
        : '') +
      '</section>'
    )
  }
  const collectMail = (id) => (id === undefined ? s.postcards : s.postcards.filter((c) => c.id === id))
  const viewClass = (c) => ' view' + c.id + '-' + c.r
  function mailBadge(id) {
    const notes = collectMail(id)
    const unread = notes.filter((c) => !c.read).length
    const title = id === undefined ? word('Mail from the road') : word('Postcards from {0}', personName(id))
    if (!notes.length && id !== undefined) return ''
    return (
      '<button class="postShelf" data-act="inbox' +
      (id === undefined ? '' : ':' + id) +
      '"><span class="postTile' +
      (notes.length ? viewClass(notes[0]) : ' place9') +
      '"></span><span><b>' +
      title +
      '</b><small>' +
      word('{0} postcards', notes.length) +
      '</small></span>' +
      (unread ? '<em>' + word('{0} unread', unread) + '</em>' : '') +
      icon('next', 17) +
      '</button>'
    )
  }
  function inbox(id) {
    const cards = collectMail(id)
    const title = id === undefined ? word('Mail from the road') : word('Postcards from {0}', personName(id))
    const list = cards.length
      ? '<div class="mailTray">' +
        cards
          .map(
            (c) =>
              '<button class="envelope" data-act="mail:' +
              c.n +
              (id === undefined ? '' : ':' + id) +
              '"><span class="postTile' +
              viewClass(c) +
              '">' +
              (c.read
                ? c.ink?.reply || mailDrafts.has(c.n)
                  ? '<em class="postStatus">' +
                    icon(c.ink?.reply ? 'mail' : 'feather', 14) +
                    word(c.ink?.reply ? 'Sent' : 'Draft') +
                    '</em>'
                  : ''
                : '<em>' + word('New') + '</em>') +
              '</span><strong>' +
              esc(label(c.r)) +
              '</strong><small>' +
              personName(c.id) +
              ' · ' +
              word('Day {0}', c.day) +
              '</small></button>',
          )
          .join('') +
        '</div>'
      : '<p class="fable">' +
        word('Your next letter might come from a friend you walked with. Keep going after you say goodbye.') +
        '</p>'
    sheet(
      'inbox',
      word('{0} postcards', cards.length),
      title,
      '<div class="mailBack">' +
        btn(
          id === undefined ? 'book:friends' : 'friend:' + id,
          id === undefined ? 'Friends' : personName(id),
          'ghost',
          'left',
        ) +
        '</div>' +
        list,
    )
  }
  const mailDrafts = new Map()
  const cardByNo = (n) => s.postcards.find((c) => c.n === n)
  const senderFilter = () => (ui.dataset.sender === '' ? undefined : Number(ui.dataset.sender))
  const backToCard = (c) => 'mail:' + c.n + (ui.dataset.sender ? ':' + ui.dataset.sender : '')
  const editable = () => !readonly() && !warning && !blocked
  const mailPane = (c) => ui.open && ui.dataset.view === 'mail' && ui.dataset.card === String(c.n)
  let pen = null,
    proof = null,
    stopping = null
  function stopAI() {
    const release = (async () => {
      try {
        await host.ai.cancel()
      } catch {}
    })()
    stopping = release
    release.finally(() => {
      if (stopping === release) stopping = null
    })
    return release
  }
  function cancelPen() {
    const current = pen
    if (!current) return
    pen = null
    clearTimeout(current.timeout)
    if (current.admitted) void stopAI()
  }
  function stopMail() {
    if (!pen) return
    const c = pen.card
    cancelPen()
    if (mailPane(c)) refreshMail(c)
  }
  function refreshMail(c) {
    const top = ui.querySelector('.paper').scrollTop
    showMail(c, senderFilter())
    ui.querySelector('.paper').scrollTop = top
  }
  async function writeCard(c, mode, aside = false) {
    const local = mode === 1
    if (!c || !editable() || document.hidden || task || !supports(local ? 'ai.generateLocal' : 'ai.generate'))
      return
    if (aside && (!local || !s.autoMail || !c.ink?.reply || c.ink.reply.sealed)) return
    if (!aside && (c.ink?.body || c.ink?.reply || !mailPane(c))) return
    if (pen) cancelPen()
    if (model.busy) model.cancel()
    const ticket = (pen = { card: c, aside, mode })
    const reply = c.ink?.reply
    const valid = () =>
      pen === ticket &&
      editable() &&
      !document.hidden &&
      cardByNo(c.n) === c &&
      (aside ? s.autoMail && c.ink?.reply === reply && !reply.heard : mailPane(c))
    proof = null
    if (mailPane(c)) refreshMail(c)
    try {
      await Promise.all([model.stopping, stopping, save()])
      if (!valid()) return
      const prompt = Correspondence.prompt(s, c, modelLanguage(), local, aside)
      const originalLang = lang
      ticket.admitted = true
      ticket.timeout = setTimeout(
        () => {
          if (pen !== ticket) return
          stopMail()
          if (!aside) toast('The original postcard is still here. Check Cove or try again.')
        },
        local ? 65000 : 150000,
      )
      // Named roles only apply to the explicit, reviewed generation path.
      // generateLocal has no role option and cannot contact a remote model.
      const role = voices.role(c.id)
      const raw = local
        ? await host.ai.generateLocal(prompt)
        : await host.ai.generate(prompt, role ? { role } : undefined)
      if (!valid()) return
      const text = Correspondence.parse(raw, aside)
      if (!text) throw Error('Unusable postcard')
      if (aside) {
        reply.line = text
        reply.lang = originalLang
        save()
      } else proof = { card: c, body: text, mode, lang: originalLang }
    } catch {
      if (pen === ticket && !aside) ticket.failed = true
    } finally {
      clearTimeout(ticket.timeout)
      if (pen === ticket) {
        pen = null
        if (mailPane(c)) refreshMail(c)
        if (ticket.failed) toast('The original postcard is still here. Check Cove or try again.')
      }
    }
  }
  let wishes, notebook
  const voices = trailVoices({
    host,
    context: TrailStore.context,
    supports,
    sound: trailSound,
    toast,
    allowed: (auto) =>
      !document.hidden &&
      !blocked &&
      !warning &&
      (!auto || (s?.camp && s.chatter && !ui.open && !photo && !readonly() && !asideTime)),
  })
  function voiceButton(action, id, small = false) {
    if (!voices.canRead()) return ''
    const title = word('Listen to {0}', personName(id))
    return small
      ? '<button class="readTurn" data-act="' +
          action +
          '" aria-label="' +
          esc(title) +
          '" title="' +
          esc(title) +
          '">' +
          icon('sound', 15) +
          '</button>'
      : btn(action, title, 'ghost', 'sound')
  }
  function voiceOptions() {
    if (!voices.canAuto()) return ''
    const enabled = voices.automatic()
    return (
      row(
        'voiced:' + Number(!enabled),
        'chat',
        'Campfire voices',
        enabled
          ? 'Read each campfire line aloud. Tap to turn off.'
          : 'Hear the travelers speak at camp. Off until you approve.',
        enabled,
      ) +
      '<details class="penTools"><summary>' +
      word('Give each traveler a voice') +
      '</summary><p class="sub">' +
      word(
        'In Cove, add a role for each traveler using the IDs below. Their voices and requested postcard models can differ. Automatic writing stays on this Mac.',
      ) +
      '</p>' +
      R.names
        .map((name, i) => {
          const id = name.toLowerCase()
          const role = TrailStore.context().speechRoles?.find((v) => v.id === id)
          return (
            '<div class="roleNote"><b>' +
            esc(personName(i)) +
            '</b><code>' +
            id +
            '</code><span>' +
            esc(role?.voice || role?.model || word('Default voice')) +
            '</span></div>'
          )
        })
        .join('') +
      '</details>'
    )
  }
  function noteBody(c) {
    if (c.ink?.body) return c.ink.body
    const e = c.memory
    const item = e?.kind === 'story' ? FINDS[story(e.story).choices[e.choice].item].name : ''
    return TravelerTales.story(lang, c) + '\n\n' + TravelerTales.afterword(lang, c, label, item)
  }
  let print
  async function printPreview(c) {
    if (!c || !mailPane(c) || proof || (pen?.card === c && !pen.aside)) return
    const pane = ui.querySelector('.mailCard')
    const dataUrl = await printCard({
      id: c.id,
      region: c.r,
      place: label(c.r),
      name: personName(c.id),
      day: c.day,
      meters: c.m,
      body: noteBody(c),
      lang,
      noteLang: c.ink?.lang || lang,
    })
    if (!pane.isConnected || !mailPane(c) || document.hidden) return
    const back = backToCard(c)
    sheet(
      'print',
      label(c.r),
      word('From {0}', personName(c.id)),
      '<img class="card" src="' +
        dataUrl +
        '" alt="' +
        esc(word('From {0}', personName(c.id))) +
        '"><p class="sub">' +
        word('Only the front and the sender’s note are printed. Your reply stays in the journal.') +
        '</p><div class="actions">' +
        btn(back, 'Back', 'ghost', 'left') +
        (supports('media.put') && editable()
          ? btn('printKeep:' + c.n, 'Keep in journal', 'primary', 'book')
          : '') +
        (optional('media.export') ? btn('printSave:' + c.n, 'Export JPG', 'ghost', 'download') : '') +
        '</div>',
    )
    print = { n: c.n, dataUrl, filter: senderFilter() }
  }
  function aiMailOptions(c) {
    if (!editable()) return ''
    if (pen?.card === c)
      return (
        '<div class="penState" role="status">' +
        icon('feather', 16) +
        word(pen.aside ? 'Folding your letter' : '{0} is writing…', personName(c.id)) +
        btn('stopMail', 'Cancel') +
        '</div>'
      )
    if (proof?.card === c)
      return (
        '<div class="actions proof">' +
        btn('keepMail:' + c.n, 'Keep this version', 'primary', 'check') +
        btn('original:' + c.n, 'Read the original') +
        '</div>'
      )
    if (c.ink?.body || c.ink?.reply || (!supports('ai.generateLocal') && !supports('ai.generate'))) return ''
    return (
      '<details class="penTools"><summary>' +
      icon('spark', 16) +
      word('A card in their own words') +
      '</summary><p class="sub">' +
      word(
        'Local AI can use the last three replies to this traveler. Cove model asks for review before external use and leaves out your replies.',
      ) +
      '</p><div class="actions">' +
      (supports('ai.generateLocal') ? btn('pen:' + c.n + ':1', 'Local AI', 'primary', 'feather') : '') +
      (supports('ai.generate') ? btn('pen:' + c.n + ':2', 'Cove model', 'ghost', 'spark') : '') +
      '</div></details>'
    )
  }
  function replyPanel(c) {
    const r = c.ink?.reply
    if (!r)
      return editable()
        ? btn('writeback:' + c.n, mailDrafts.has(c.n) ? 'Finish reply' : 'Write back', 'primary', 'feather')
        : ''
    return (
      '<div class="myReply"><div class="replyHead">' +
      icon('mail', 18) +
      word('Your reply · day {0}', r.day) +
      '<span>' +
      word(r.sealed ? 'Sealed' : r.heard ? 'Remembered' : 'Sent') +
      '</span></div>' +
      '<p dir="auto">' +
      esc(r.text) +
      '</p>' +
      (r.heard && r.line
        ? '<blockquote class="remembered">' + portrait(c.id) + '<span>' + esc(r.line) + '</span></blockquote>'
        : '') +
      (editable() ? btn('eraseAsk:' + c.n, 'Forget reply', 'forgetReply') : '') +
      '</div>'
    )
  }
  function compose(c) {
    if (!c || c.ink?.reply) return
    const saved = mailDrafts.get(c.n)
    const who = personName(c.id)
    sheet(
      'writeback',
      word('Mail from the road') + '  /  ' + label(c.r),
      word('To {0}', who),
      '<div class="stationery"><div class="letterhead">' +
        portrait(c.id) +
        '<span>' +
        esc(c.ink?.body || TravelerTales.story(lang, c)) +
        '</span></div>' +
        '<textarea id="mailReply" dir="auto" aria-label="' +
        word('Write back') +
        '" maxlength="' +
        Correspondence.limit +
        '" placeholder="' +
        esc(word('Dear {0},', who)) +
        '"></textarea>' +
        '<div class="replyFoot"><span>' +
        label(s.current) +
        ' · ' +
        word('Day {0}', s.days) +
        '</span><span id="remaining"></span></div></div>' +
        '<label class="sealed"><input type="checkbox" id="sealed">' +
        word('Keep it sealed') +
        '</label>' +
        '<p class="sub" id="privacy"></p><div class="actions">' +
        btn('sendMail:' + c.n, 'Send reply', 'primary', 'mail') +
        btn(backToCard(c), 'Back to card', 'ghost', 'left') +
        '</div>',
    )
    const field = $('mailReply'),
      sealed = $('sealed')
    field.value = saved?.text || ''
    sealed.checked = !!saved?.sealed
    const change = () => {
      $('remaining').textContent = field.value.length + ' / ' + Correspondence.limit
      $('privacy').textContent = word(
        sealed.checked
          ? 'Saved here only. Never used in prompts or conversation.'
          : '{0} may mention a few words when you meet again. Only on-device mail can use this reply.',
        who,
      )
      ui.querySelector('[data-act^="sendMail:"]').disabled = !field.value.trim()
      if (field.value) mailDrafts.set(c.n, { text: field.value, sealed: sealed.checked })
      else mailDrafts.delete(c.n)
    }
    field.oninput = sealed.onchange = change
    change()
    field.focus({ preventScroll: true })
  }
  function showMail(c, filter) {
    if (!c) return inbox()
    const auto = !c.read && editable() && s.autoMail && supports('ai.generateLocal')
    if (!c.read && editable()) {
      c.read = true
      save()
      hud(true)
    }
    const who = personName(c.id),
      name = label(c.r)
    const byline = word('Received on day {0}', c.day)
    const authored = proof?.card === c ? proof : c.ink
    const note =
      '<div class="ink">' +
      (authored?.body
        ? '<small class="source">' +
          icon('spark', 13) +
          word(authored.mode === 1 ? 'Local AI' : 'Cove AI') +
          '</small>'
        : '') +
      '<p>' +
      (authored?.body ? esc(authored.body) : esc(noteBody(c)).replace('\n\n', '</p><p>')) +
      '</p><div class="signed"><i></i>' +
      who +
      '</div></div>'
    const answer =
      c.reply === null
        ? !readonly() && !warning && !blocked
          ? '<div class="reply"><div class="actions">' +
            btn('reply:' + c.n + ':0', 'Press a flower', 'ghost', 'flower') +
            btn('reply:' + c.n + ':1', 'Draw pawprints', 'ghost', 'paws') +
            '</div></div>'
          : ''
        : '<div class="deliveredNote">' +
          icon(c.reply ? 'paws' : 'flower', 24) +
          word(c.reply ? 'You sent a sketch of fox tracks.' : 'You sent a pressed flower.') +
          '</div>'
    const front =
      '<div class="mailArt' +
      viewClass(c) +
      '" role="img" aria-label="' +
      esc(word('{0} in {1}', who, name)) +
      '"><span class="print">' +
      esc(name) +
      '</span>' +
      '<span class="postage">' +
      portrait(c.id) +
      '<small>LW</small></span><span class="cancelMark"><b>LONGWAY</b><i>' +
      String(c.day).padStart(3, '0') +
      '</i>' +
      icon('trail', 17) +
      '</span></div>'
    sheet(
      'mail',
      byline,
      word('From {0}', who),
      '<article class="mailCard">' +
        front +
        (pen?.card === c && !pen.aside
          ? '<div class="penLines" aria-hidden="true"><i></i><i></i><i></i></div>'
          : note) +
        '</article>' +
        (proof?.card === c || (pen?.card === c && !pen.aside)
          ? ''
          : '<div class="cardTools">' +
            voiceButton('readCard:' + c.n, c.id) +
            btn('printCard:' + c.n, 'Print preview', 'ghost', 'mail') +
            '</div>') +
        aiMailOptions(c) +
        (proof?.card === c || (pen?.card === c && !pen.aside)
          ? ''
          : '<section class="letters">' + replyPanel(c) + answer + '</section>') +
        '<div class="actions">' +
        btn('inbox' + (filter === undefined ? '' : ':' + filter), 'Mail from the road', 'ghost', 'left') +
        btn('friend:' + c.id, who, 'primary', 'book') +
        '</div>',
    )
    ui.dataset.sender = filter ?? ''
    ui.dataset.card = String(c.n)
    if (auto) void writeCard(c, 1)
  }
  function profile(id) {
    const p = s.friends[id],
      c = s.company,
      together = c?.id === id
    const inCamp = s.camp && s.guests.includes(id)
    const meters = p.meters + (together ? Math.floor(s.meters - c.start) : 0)
    const intro =
      '<div class="friendHero">' +
      portrait(id) +
      '<div><strong>' +
      word(R.jobs[id]) +
      (p.first === null
        ? ''
        : '<span class="bond">' + esc(TravelerTales.level(lang, stageOf(id))) + '</span>') +
      '</strong><p class="sub">' +
      (p.first === null ? word('You may meet at a future camp.') : word('First met in {0}', label(p.first))) +
      '</p>' +
      (p.first === null ? '' : '<div class="temper">' + esc(TravelerTales.nature(lang, id)) + '</div>') +
      '</div></div>'
    const facts =
      '<div class="counters">' +
      [
        [s.visits[id], 'Campfires'],
        [distance(meters), 'Side by side'],
        [p.reunions, 'Reunions'],
      ]
        .map(([n, t]) => '<div><b>' + n + '</b><small>' + word(t) + '</small></div>')
        .join('') +
      '</div>'
    const plan = together
      ? '<p class="sub">' +
        word('Walking together for another {0}.', distance(Math.ceil(c.end - s.meters))) +
        '</p>'
      : p.wait
        ? '<p class="sub">' +
          word('We said goodbye in {0}. Watch for me beyond the next bend.', label(p.wait.r)) +
          '</p>'
        : ''
    const memories = p.events
      .map(
        (e) =>
          '<div class="memory"><i class="stamp place' +
          e.r +
          '"></i><div><small>' +
          label(e.r) +
          ' · ' +
          distance(e.m) +
          '</small><strong>' +
          esc(eventText(e)) +
          '</strong></div></div>',
      )
      .join('')
    sheet(
      'friend',
      word('Friends'),
      personName(id),
      intro +
        facts +
        plan +
        notebook.link(id) +
        '<div class="actions">' +
        (inCamp && !c && s.companions
          ? btn(
              'invite:' + id,
              s.invited === id ? 'Leave solo this time' : 'Walk together',
              'primary',
              'trail',
            )
          : '') +
        (inCamp ? btn('about:' + id, 'Tell me your story', 'ghost', 'chat') : '') +
        btn(inCamp ? 'circle' : 'book:friends', inCamp ? 'Fireside' : 'Friends', 'ghost', 'left') +
        '</div>' +
        wishes.forFriend(id) +
        record(id) +
        mailBadge(id) +
        memories,
    )
  }
  function circle() {
    const names = s.guests.map(personName).join(lang === 'en' ? ' & ' : lang === 'zh' ? ' \u548c ' : ' \u3068 ')
    const transcript = history
      .map(
        ({ id, name, line, generated }, i) =>
          '<p class="dialogue"><b>' +
          esc(name) +
          (generated ? ' · ' + word(generated) : '') +
          '</b> ' +
          esc(line) +
          voiceButton('turn:' + i, id, true) +
          '</p>',
      )
      .join('')
    sheet(
      'circle',
      word('By the fire') + '  /  ' + label(s.current),
      names,
      '<div class="guestList">' +
        s.guests.map(friendBadge).join('') +
        '</div><div class="duetShortcuts">' +
        s.guests.map(notebook.short).join('') +
        '</div>' +
        wishes.banner(true) +
        (s.resting
          ? '<div class="actions">' +
            btn('stay', 'Stay by the fire', 'primary', 'camp') +
            '</div><p class="sub">' +
            word(
              'Walking resumes in {0} seconds after you close this page.',
              Math.max(0, Math.ceil(restSeconds)),
            ) +
            '</p>'
          : '') +
        '<div class="actions">' +
        btn('listen', s.chatter ? 'Quiet fire' : 'Let them talk', 'primary', s.chatter ? 'pause' : 'play') +
        btn('tea', 'Brew tea', 'ghost', 'camp') +
        btn('shop', 'Trade', 'ghost', 'wagon') +
        '</div>' +
        autoControls() +
        voiceOptions() +
        '<div class="option"><strong>' +
        word('Suggest a topic') +
        '</strong><div class="row">' +
        ['The road', 'Home', 'Rumors'].map((v, i) => btn('topic:' + i, v, 'step')).join('') +
        '</div></div>' +
        (transcript ? '<strong>' + word('Overheard tonight') + '</strong>' + transcript : ''),
    )
  }
  function map(filter = 0) {
    const counts = regions.map(
      (_, i) => FINDS.slice(i * 3, i * 3 + 3).filter((_, j) => s.bag[i * 3 + j]).length,
    )
    const visible = (i) => filter === 0 || (filter === 1 ? i >= 10 : counts[i] < 3)
    sheet(
      'map',
      word('Stage {0}', 1 + s.leg) + '  /  ' + distance(s.meters),
      'The road ahead',
      `<div class="sub">${word('Next stop in {0} m. Choose where the trail leads.', Math.ceil(span - (s.meters % span)))}</div>${s.parcel ? row('shop:parcel', 'mail', word(s.parcel.item) + ' → ' + label(s.parcel.to), word('Delivery') + ' · ' + word('{0} coins', s.parcel.pay)) : ''}` +
        notebook.banner('map') +
        wishes.banner(false) +
        '<div class="trailFilters">' +
        ['All places', 'New trails', 'Missing finds']
          .map(
            (title, i) =>
              `<button data-act="atlas:${i}" class="step ${i === filter ? 'on' : ''}" aria-pressed="${i === filter}">${word(title)}</button>`,
          )
          .join('') +
        '</div>' +
        (!counts.some((_, i) => visible(i))
          ? '<p class="fable">' + word('You have all the keepsakes.') + '</p>'
          : '') +
        '<div class="atlas">' +
        regions
          .map(([name, blurb], i) => {
            if (!visible(i)) return ''
            const here = i === s.current,
              next = i === near(),
              discovered = !!(s.home & (1 << i))
            const finds = counts[i]
            return `<button data-act="route:${i}" class="entry row ${next ? 'selected' : ''}" title="${blurb}">
          <span class="stamp place${i}"><b>${String(i + 1).padStart(2, '0')}</b>${s.parcel?.to === i ? icon('mail', 21) : ''}${wishes.pin(i)}</span>
          <span class="info"><strong>${name}</strong><span class="sub">${word(here ? 'Here now' : next ? 'Up next' : discovered ? 'Visited' : 'Unexplored')} · ${word('{0}/3 finds', finds)}</span></span>
          ${icon(here ? 'trail' : next ? 'check' : 'next', 19)}</button>`
          })
          .join('') +
        '</div>',
    )
  }
  function meet(id = s.pending.at(-1)?.id) {
    const mark = s.pending.find((p) => p.id === id)
    if (!mark) return book()
    const t = story(id)
    sheet(
      'meet',
      label(mark.r) + '  /  ' + distance(mark.m),
      t.title,
      `<div class="scene-strip place${mark.r}"></div><p class="fable">${esc(t.text)}</p><div>${t.choices.map((c, i) => btn('choice:' + id + ':' + i, esc(c.label), 'choice')).join('')}</div>
        <div class="actions">${btn('close', 'Decide later', 'ghost', 'book')}${readBtn()}</div>`,
    )
  }
  function result(e, back) {
    e = L.page(e)
    const t = story(e.id),
      c = t.choices[e.i],
      find = FINDS[c.item]
    sheet(
      'result',
      label(e.r) + '  /  ' + distance(e.m),
      e.title,
      `<div class="sub">${esc(c.label)}</div><p class="fable">${esc(e.body)}</p>
      <button class="row entry" data-act="pack:${c.item}"><div class="art" style="margin:0;width:65px">${findArt(c.item)}</div><div class="info"><strong>${find.name}</strong><div class="sub">${word('In your satchel · {0} held', s.bag[c.item])}${back ? '' : ' · ' + word('+1 coin')}</div></div>${icon('next')}</button>
      <div class="actions">${btn(back ? 'book' : 'close', back ? 'Journal' : 'Back to the trail', 'primary')}${readBtn()}${supports('chat.addToDraft') ? btn('share', 'Add to Chat', 'ghost', 'share') : ''}</div>`,
    )
  }
  function pack(n = -1) {
    const scroll = ui.dataset.view === 'pack' ? ui.querySelector('.paper').scrollTop : 0
    const index =
      n >= 0
        ? n
        : Math.max(
            0,
            FINDS.findIndex((_, i) => s.bag[i]),
          )
    const found = FINDS[index],
      origin = Math.floor(index / 3),
      amount = total()
    sheet(
      'pack',
      word('{0} of {1} keepsakes', amount, FINDS.length),
      'Satchel',
      `<div class="grid">${FINDS.map((f, i) => `<button class="find ${s.bag[i] ? '' : 'missing'} ${i === index ? 'picked' : ''}" aria-label="${f.name}" title="${f.name}" data-act="pack:${i}">${findArt(i)}</button>`).join('')}</div>
      <strong>${found.name} ${s.bag[index] ? ' × ' + s.bag[index] : ''}</strong><p class="sub">${s.bag[index] ? found.note : word('Look for this on a walk through {0}. Open an encounter to collect a keepsake.', label(origin))}</p>
      ${!s.bag[index] && origin !== s.current ? '<div class="actions findRoute">' + btn('route:' + origin, 'Head there next', 'ghost', 'map') + '</div>' : ''}
      <div class="option"><strong>${word('{0} blooms · {1} of {2} regions', s.blooms, s.flowers.filter(Boolean).length, regions.length)}</strong><div class="sub">${word('Tap a glowing bloom to add a bead for its region. Three leaves per pot. Enough for {0} pots.', Math.floor(R.leaves(s) / 3))}</div>
      <div class="sub">${s.flowers
        .map((v, i) => (v ? flowers[i] + ' × ' + v : ''))
        .filter(Boolean)
        .join(' · ')}</div></div>
      <div class="option"><div class="row"><strong>${word('Coat')} · ${coats[s.coat][0]}</strong><span class="sub">${coats.find((c) => c[2] > amount) ? word('Next color at {0} finds', coats.find((c) => c[2] > amount)[2]) : word('All colors')}</span></div>
      <div class="swatches">${coats.map(([name, c, min], i) => `<button data-act="coat:${i}" title="${name}" aria-label="${name}" class="swatch ${i === s.coat ? 'on' : ''}" style="background:${c}" ${amount < min ? 'disabled' : ''}>${amount < min ? min : ''}</button>`).join('')}</div></div>` +
        wishes.pocket(),
    )
    const paper = ui.querySelector('.paper')
    paper.scrollTop = scroll
    const picked = paper.querySelector('.find.picked')
    if (n >= 0) {
      picked.focus({ preventScroll: true })
      const bottom = paper.getBoundingClientRect().bottom
      const last = paper.querySelector('.findRoute') || paper.querySelector('.grid + strong + .sub')
      const clipped = last.getBoundingClientRect().bottom - bottom
      if (clipped > 0)
        paper.scrollTop += Math.min(
          clipped + 24,
          Math.max(0, picked.getBoundingClientRect().top - paper.getBoundingClientRect().top - 58),
        )
    }
  }
  const readBtn = () => (voices.canRead() ? btn('read', 'Read aloud', 'ghost', 'sound') : '')
  const pageText = (e) =>
    label(e.r) +
    '  ·  ' +
    distance(e.m) +
    '  ·  ' +
    date(e.at) +
    '\n' +
    e.title +
    '\n' +
    (e.id ? story(e.id).text + '\n' + story(e.id).choices[e.i].label + '\n' : '') +
    e.body
  function book(tab = 'all') {
    const tabs = [
      ['all', 'Log'],
      ['friends', 'Friends'],
      ['letter', 'Letters'],
      ['photos', 'Postcards'],
    ]
    let pages = ''
    if (tab === 'friends') {
      pages =
        notebook.banner() +
        wishes.banner(true) +
        mailBadge() +
        '<div class="guestList roster">' +
        R.names.map((_, i) => friendBadge(i)).join('') +
        '</div><p class="sub">' +
        word(
          'A familiar face may walk beside you after camp. Tap a portrait to see what you remember together.',
        ) +
        '</p>' +
        option('companions', 'Walking companions', ['Solo', 'Sometimes'], Number(s.companions))
    } else if (tab === 'photos') {
      pages = s.photos
        .map((p, i) =>
          p.sender === undefined
            ? row('photo:' + i, 'camera', label(p.r), date(p.at) + '  ·  ' + distance(p.m))
            : '<button class="entry row" data-act="photo:' +
              i +
              '"><span class="postTile view' +
              p.sender +
              '-' +
              p.r +
              '"></span><div class="info"><strong>' +
              word('From {0}', personName(p.sender)) +
              '</strong><div class="sub">' +
              label(p.r) +
              ' · ' +
              distance(p.m) +
              '</div></div>' +
              icon('next', 17) +
              '</button>',
        )
        .join('')
      if (!pages)
        pages =
          '<p class="sub">' +
          word(
            'Frame a view from the trail. The Cove edition keeps up to 24 postcards here. You can also export a JPG.',
          ) +
          '</p>'
      pages =
        mailBadge() +
        pages +
        '<div class="actions">' +
        btn('camera', 'Take a postcard', 'primary', 'camera') +
        '</div>'
    } else {
      if (tab === 'all')
        pages =
          notebook.banner() +
          (s.entries[0]?.type === 'post'
            ? row(
                'entry:0',
                'feather',
                L.page(s.entries[0]).title,
                word('On your return') + ' · ' + date(s.entries[0].at),
              )
            : '') +
          s.pending
            .map((p) =>
              row('meet:' + p.id, 'mail', story(p.id).title, word('Waiting') + '  ·  ' + label(p.r)),
            )
            .join('')
      if (tab === 'all' && s.postcards.some((c) => !c.read)) pages = mailBadge() + pages
      if (tab === 'all' && s.pending.length === 12)
        pages =
          '<div class="sub">' +
          word('Twelve encounters are waiting. Open one to make room for new mail.') +
          '</div>' +
          pages
      if (!pages && tab === 'all' && !s.entries.length)
        pages =
          '<p class="sub">' +
          word(
            'The first bend is just ahead. If something catches your eye, open the little envelope. Unopened encounters wait here.',
          ) +
          '</p>'
      pages +=
        '<div class="actions">' +
        btn('write', 'Write a letter', 'primary', 'feather') +
        (optional('files.save') ? btn('export', 'Export log', 'ghost', 'download') : '') +
        '</div>'
      pages += s.entries
        .map((e, i) =>
          (tab === 'all' && !(i === 0 && e.type === 'post')) || e.type === tab
            ? row(
                'entry:' + i,
                e.type === 'letter' || e.type === 'post'
                  ? 'feather'
                  : e.type === 'story'
                    ? 'book'
                    : e.type === 'camp'
                      ? 'camp'
                      : 'flag',
                L.page(e).title,
                distance(e.m) + '  ·  ' + date(e.at),
              )
            : '',
        )
        .join('')
    }
    sheet(
      'book',
      word('{0} days together  /  {1} encounters', s.days, s.count),
      'Journal',
      '<div class="tabs">' +
        tabs.map(([id, t]) => btn('book:' + id, t, 'tab ' + (id === tab ? 'on' : ''))).join('') +
        '</div>' +
        pages,
    )
  }
  function entry(i) {
    const e = L.page(s.entries[i])
    if (e.type === 'story') return result(e, true)
    sheet(
      'entry',
      label(e.r) + '  /  ' + date(e.at),
      e.title,
      '<p class="fable">' +
        esc(e.body) +
        '</p><div class="actions">' +
        btn('book', 'Journal', 'primary', 'left') +
        readBtn() +
        (supports('chat.addToDraft') ? btn('share', 'Add to Chat', 'ghost', 'share') : '') +
        (e.type === 'letter' ? btn('removeAsk:' + i, 'Remove') : '') +
        '</div>',
    )
  }
  function letter() {
    cancelPen()
    model.cancel()
    sheet(
      'write',
      word('From {0}', label(s.current)),
      'A letter home',
      '<p class="sub">' +
        word('Leave a line for your future self. Only the text you choose to share leaves this book.') +
        '</p>' +
        '<textarea id="draft" maxlength="460" aria-label="' +
        word('Letter') +
        '" placeholder="' +
        word('Today, on the road…') +
        '">' +
        esc(draft) +
        '</textarea>' +
        '<div class="actions">' +
        btn('keep', 'Keep letter', 'primary', 'feather') +
        (supports('ai.generate') ? btn('generate', 'Draft with Cove', 'ghost', 'spark') : '') +
        '</div>' +
        (supports('ai.generate')
          ? '<p class="sub">' +
            word(
              'Cove uses this landscape and your latest story. Your own writing stays out of the prompt.',
            ) +
            '</p>'
          : ''),
    )
    $('draft').oninput = () => {
      draft = $('draft').value
    }
  }
  async function generate(button) {
    if (task) {
      task = null
      button.textContent = word('Draft with Cove')
      await stopAI()
      return
    }
    const token = (task = {})
    const latest = s.entries.find((e) => e.type === 'story')
    button.textContent = word('Cancel drafting')
    try {
      await Promise.all([model.stopping, stopping])
      if (task !== token) return
      const body = await host.ai.generate(
        'Write a tender postcard in first person, in plain ' +
          modelLanguage() +
          ', no heading. Under 55 words. Include one tangible detail and a small surprise. I am walking through ' +
          label(s.current) +
          ' with a fox. ' +
          regions[s.current][1] +
          (latest ? ' Earlier, this happened. ' + L.page(latest).body : ''),
      )
      if (task !== token) return
      const preview = document.createElement('p')
      preview.className = 'sub'
      preview.id = 'reply'
      preview.textContent = body.slice(0, 460)
      $('reply')?.remove()
      $('apply')?.remove()
      button.parentNode.after(preview)
      preview.insertAdjacentHTML('afterend', btn('apply', 'Use this draft'))
      preview.nextElementSibling.id = 'apply'
    } catch {
      if (task === token) toast('Cove could not draft a letter. Check the model and App permission.')
    } finally {
      if (task === token) {
        task = null
        button.textContent = word('Draft with Cove')
      }
    }
  }
  function option(key, title, choices, current) {
    return (
      '<div class="option"><div class="row"><strong>' +
      word(title) +
      '</strong></div><div class="row">' +
      choices.map((v, i) => btn(key + ':' + i, v, 'step ' + (i === current ? 'on' : ''))).join('') +
      '</div></div>'
    )
  }
  const lights = ['Cycle', 'Day', 'Sunset', 'Night'],
    weather = ['Cycle', 'Clear', 'Showers']
  function settings() {
    const unsubmitted = ui.dataset.view === 'settings' ? $('fox')?.value : undefined
    const scroll = ui.dataset.view === 'settings' ? ui.querySelector('.paper').scrollTop : 0
    sheet(
      'settings',
      'Longway  /  2.5.0',
      'Trail settings',
      option('lang', 'Language', ['English', '\u7b80\u4f53\u4e2d\u6587', '\u65e5\u672c\u8a9e'], L.codes.indexOf(lang)) +
        autoControls() +
        (supports('ai.generateLocal')
          ? option('autoMail', 'AI postcards', ['By request', 'On-device auto'], Number(!!s.autoMail)) +
            '<p class="sub">' +
            word(
              'When you open new mail or send a reply, a local model can write a postcard or prepare a private greeting. Choose which postcards to keep.',
            ) +
            '</p>'
          : '') +
        option('layovers', 'Camp stops', ['Manual', 'Occasional'], Number(s.layovers)) +
        '<p class="sub">' +
        word('Occasional stops bring the travelers together for a minute every 600 m while you watch.') +
        '</p>' +
        option('companions', 'Walking companions', ['Solo', 'Sometimes'], Number(s.companions)) +
        option('light', 'Light', lights, lights.indexOf(s.light)) +
        option('weather', 'Weather', weather, weather.indexOf(s.weather)) +
        option('away', 'When away', ['Stay here', 'Keep walking'], Number(s.away)) +
        '<p class="sub">' +
        word('While walking, cover up to 2.4 km between visits. Pausing or setting up camp keeps you here.') +
        '</p>' +
        option('motion', 'Motion', ['Full', 'Reduced'], Number(s.motion)) +
        option('budget', 'Graphics', ['Detailed', 'Power saver'], Number(s.budget)) +
        option('quiet', 'Controls', ['Always show', 'Hide after 20s'], Number(s.quiet)) +
        '<div class="option"><label for="fox">' +
        word('Name your fox') +
        '</label><div class="row"><input id="fox" maxlength="24" value="' +
        esc(unsubmitted ?? s.fox) +
        '">' +
        btn('name', 'Save') +
        '</div></div>' +
        '<div class="actions">' +
        btn('help', 'How to walk') +
        btn('center', 'Reset view', 'ghost', 'focus') +
        '</div>',
    )
    ui.querySelector('.paper').scrollTop = scroll
  }
  const covers = [0, 0, 9, 8, 6, 10, 11, 12, 13]
  let playing = 0
  function nowPlaying() {
    const index = playing
    for (const disc of ui.querySelectorAll('.tracklist i'))
      disc.classList.toggle('audible', disc.parentElement.dataset.act === 'score:' + index)
  }
  function playingLabel() {
    playing = trailSound.selection(s, climate)
    return word('Playing · {0}', word(trailSound.titles[playing]))
  }
  function sound() {
    const scroll = ui.dataset.view === 'sound' ? ui.querySelector('.paper').scrollTop : 0
    sheet(
      'sound',
      'Headphones welcome',
      'Sounds of the road',
      row('audio:nature', 'trail', 'Field sounds', 'Birds, footsteps, rain and the fire', trailSound.nature) +
        row(
          'audio:music',
          'sound',
          'Music',
          trailSound.failed
            ? 'Track unavailable. Tap to restart.'
            : trailSound.music
              ? playingLabel()
              : 'Eight instrumental pieces',
          trailSound.music,
        ) +
        '<label class="row option">' +
        word('Music volume') +
        '<input type="range" min="0" max="100" id="volume" value="' +
        s.volume +
        '"><output id="level">' +
        s.volume +
        '%</output></label>' +
        '<div class="tracklist">' +
        trailSound.titles
          .map(
            (
              name,
              i,
            ) => `<button data-act="score:${i}" class="step ${i === s.score ? 'on' : ''}" aria-pressed="${i === s.score}">
            ${i ? '<i class="place' + covers[i] + '" aria-hidden="true"></i>' : icon('trail', 17)}
            <span>${word(name)}</span></button>`,
          )
          .join('') +
        '</div>' +
        '<p class="sub">' +
        word('Follow the landscape or choose a piece to repeat. Each visit starts quietly.') +
        '</p>' +
        voiceOptions(),
    )
    $('volume').style.setProperty('--cv-pct', s.volume + '%')
    ui.querySelector('.paper').scrollTop = scroll
    if (trailSound.music) nowPlaying()
  }
  function camera(active) {
    photo = active
    if (active) voices.stop()
    if (!active && deferred) close()
    $('hud').hidden = active
    $('camera').hidden = !active
    $('camera').innerHTML = active
      ? `<header><small>${word('Drag to look around')}</small>${circular('cancel', 'close', 'Exit camera')}</header>
      <footer>${circular('center', 'focus', 'Reset view')}${btn('capture', 'Take postcard', 'pod', 'camera')}</footer>`
      : ''
  }
  function capture() {
    world.render(s, 0, 0, true)
    const card = document.createElement('canvas'),
      p = card.getContext('2d')
    const w = 1200,
      h = Math.round((w * canvas.height) / canvas.width)
    card.width = w + 76
    card.height = h + 176
    p.fillStyle = '#fff9e8'
    p.fillRect(0, 0, card.width, card.height)
    p.drawImage(canvas, 38, 38, w, h)
    p.fillStyle = '#203e31'
    p.font = 'italic 76px Instrument, Georgia'
    p.fillText(label(s.current), 38, h + 128)
    p.font = '24px Geist'
    p.textAlign = 'right'
    p.fillText('LONGWAY   /   ' + distance(s.meters) + '   /   ' + date(Date.now()), w + 38, h + 116)
    snapDetails = { at: Date.now(), m: s.meters, r: s.current }
    snap = card.toDataURL('image/jpeg', 0.9)
    postcard()
  }
  function postcard(i = -1) {
    sheet(
      'postcard',
      'Longway  /  Postcard',
      i === -1
        ? 'A view to keep'
        : s.photos[i].sender === undefined
          ? label(s.photos[i].r)
          : word('From {0}', personName(s.photos[i].sender)),
      '<img alt="' +
        esc(word('A view from the trail')) +
        '" class="card" src="' +
        snap +
        '"><div class="actions">' +
        (i === -1 && supports('media.put') && !readonly() ? btn('album', 'Keep in journal', 'primary') : '') +
        (optional('media.export') ? btn('download', 'Export JPG', 'ghost', 'download') : '') +
        (i === -1
          ? btn('cancel', 'Done')
          : btn('book:photos', 'Album') + (!readonly() ? btn('forgetAsk:' + i, 'Remove') : '')) +
        '</div>',
    )
  }
  async function act(button) {
    if (button.dataset.act.startsWith('duet:')) return notebook.act(button.dataset.act)
    const [id, a, b] = button.dataset.act.split(':')
    const n = Number(a)
    const editing = [
      'takeWish',
      'finishWish',
      'dropWish',
      'pinWish',
      'voiced',
      'trade',
      'pen',
      'autoMail',
      'keepMail',
      'writeback',
      'sendMail',
      'eraseAsk',
      'erase',
      'reply',
      'invite',
      'companions',
      'local',
      'model',
      'pick',
      'brew',
      'choice',
      'keep',
      'removeAsk',
      'remove',
      'album',
      'printKeep',
      'forget',
      'route',
      'name',
      'coat',
      'away',
    ]
    if ((readonly() || warning || blocked) && editing.includes(id))
      return toast('Saving is unavailable. Open an editable copy to keep this change.')
    switch (id) {
      case 'shop':
        return shop(a)
      case 'trade': {
        if (!R.trade(s, a)) return toast('That offer has passed.')
        shop(ui.dataset.shelf)
        if (a === 'parcel') toast('Delivery accepted. Choose your next stop on the map.')
        else if (a === 'return') toast('Mora takes the parcel back.')
        else if (a === 'tea') toast('A fresh tin for the campfire.')
        else if (a === 'find') toast('Added to your satchel.')
        break
      }
      case 'voiced': {
        await voices.choose(!!n)
        if (button.isConnected) {
          if (ui.dataset.view === 'sound') sound()
          else circle()
        }
        return
      }
      case 'turn': {
        const v = history[n]
        if (v && ui.dataset.view === 'circle') return voices.read(v.id, lang, v.line)
        return
      }
      case 'readCard': {
        const c = cardByNo(n)
        if (c && mailPane(c)) return voices.read(c.id, c.ink?.lang || lang, noteBody(c))
        return
      }
      case 'printCard':
        return printPreview(cardByNo(n))
      case 'printSave':
        if (print?.n === n && ui.dataset.view === 'print')
          return TrailStore.exportPhoto(
            'Longway-' + R.names[cardByNo(n).id] + '-' + n + '.jpg',
            print.dataUrl,
          )
        return
      case 'wishes':
        return wishes.shelf()
      case 'wish':
        return wishes.show(n)
      case 'kept':
        return wishes.kept(n, Number(b))
      case 'ask':
        return voices.read(n, lang, wishes.next(n)?.ask)
      case 'thanks':
        return voices.read(n, lang, wishes.history(n)[Number(b)]?.reply)
      case 'shareWish': {
        const w = wishes.history(n)[Number(b)]
        if (!w || ui.dataset.view !== 'kept') return
        await host.chat.addToDraft(TrailStore.memento(w).content)
        return toast('Added to your Chat draft.')
      }
      case 'takeWish': {
        if (!Errands.accept(s, n, Number(b))) return
        const w = wishes.active()
        if (!w.ready) s.next = w.to
        wishes.show(n)
        break
      }
      case 'pinWish': {
        if (ui.dataset.view !== 'kept' || !Errands.pin(s, n, Number(b))) return
        wishes.kept(n, Number(b))
        toast(s.pinWish < 0 ? 'Back in the book.' : 'Pinned to your pack.')
        break
      }
      case 'finishWish': {
        const w = Errands.finish(s, n, lang)
        if (!w) return
        wishes.kept(n, wishes.history(n).length - 1, true)
        break
      }
      case 'setAside':
        return wishes.confirm(n)
      case 'dropWish':
        if (ui.dataset.view !== 'setAside' || s.errands.active?.id !== n) return
        Errands.cancel(s)
        wishes.shelf()
        break
      case 'inbox':
        return inbox(a === undefined ? undefined : n)
      case 'mail':
        return showMail(
          s.postcards.find((c) => c.n === n),
          b === undefined ? undefined : Number(b),
        )
      case 'autoMail':
        s.autoMail = !!n
        if (!n) cancelPen()
        settings()
        break
      case 'pen':
        return writeCard(cardByNo(n), Number(b))
      case 'stopMail':
        return stopMail()
      case 'keepMail':
      case 'original': {
        const card = cardByNo(n)
        if (proof?.card !== card || !card) return
        if (id === 'keepMail') {
          card.ink = { body: proof.body, mode: proof.mode, lang: proof.lang }
          save()
        }
        proof = null
        return refreshMail(card)
      }
      case 'writeback':
        return compose(cardByNo(n))
      case 'sendMail': {
        const c = cardByNo(n)
        if (!Correspondence.send(s, c, $('mailReply').value, $('sealed').checked)) return
        const r = c.ink.reply
        showMail(c, senderFilter())
        ui.querySelector('.myReply')?.scrollIntoView({ block: 'nearest' })
        await save()
        if (!editable()) {
          if (mailPane(c)) toast('Could not confirm this save. Copy your reply before reopening.')
          return
        }
        mailDrafts.delete(n)
        if (mailPane(c)) toast(word('Your reply is on its way to {0}.', personName(c.id)))
        if (s.autoMail && !r.sealed && c.ink?.reply === r && !pen && !task && !model.busy)
          void writeCard(c, 1, true)
        return
      }
      case 'eraseAsk': {
        const c = cardByNo(n)
        if (!c?.ink?.reply) return
        return sheet(
          'erase',
          word('To {0}', personName(c.id)),
          'Forget this reply?',
          '<p>' +
            word('Remove your words and future reminders. Postcards already kept stay as they are.') +
            '</p><div class="actions">' +
            btn(backToCard(c), 'Cancel') +
            btn('erase:' + n, 'Forget reply', 'primary') +
            '</div>',
        )
      }
      case 'erase': {
        if (ui.dataset.view !== 'erase') return
        const c = cardByNo(n)
        if (!c?.ink?.reply) return
        cancelPen()
        Correspondence.forget(c)
        if ($('talk').dataset.act === 'mail:' + n) {
          muteBubble()
          if (s.camp && s.chatter) campOpening()
        }
        showMail(c, senderFilter())
        break
      }
      case 'reply': {
        const card = s.postcards.find((c) => c.n === n)
        if (!TrailPost.reply(s, card, Number(b))) return
        const paper = ui.querySelector('.paper')
        const scroll = paper.scrollTop
        showMail(card, ui.dataset.sender === '' ? undefined : Number(ui.dataset.sender))
        ui.querySelector('.paper').scrollTop = scroll
        break
      }
      case 'friend':
        return profile(n)
      case 'about':
        if (s.camp && s.guests.includes(n)) {
          s.chatter = true
          close()
          chat('home', TravelerTales.fire(lang, n, stageOf(n)), false, s.guests.indexOf(n))
          s.friends[n].spoken = stageOf(n)
        }
        break
      case 'invite':
        if (!s.company && s.camp && s.guests.includes(n) && s.companions) {
          s.invited = s.invited === n ? null : n
          circle()
        }
        break
      case 'companions':
        s.companions = !!n
        if (!s.companions) {
          s.invited = null
          if (s.company) Friends.part(s)
          if (!s.camp) muteBubble()
        }
        if (ui.dataset.view === 'settings') settings()
        else book('friends')
        break
      case 'circle':
        return circle()
      case 'listen':
        s.chatter = !s.chatter
        close()
        if (s.chatter) chat(topic)
        else {
          model.cancel()
          muteBubble()
        }
        break
      case 'topic':
        model.cancel()
        s.chatter = true
        close()
        chat(topics[n])
        break
      case 'local':
      case 'model':
      case 'stories': {
        const mode = id === 'local' ? 1 : id === 'model' ? 2 : 0
        if (mode && mode === s.chatMode && s.chatter && model.phase !== 'Model resting') {
          if (ui.dataset.view === 'circle') close()
          return
        }
        cancelPen()
        model.select(s, mode)
        if (s.camp) {
          if (mode && !s.welcome) {
            const first = s.guests[0]
            chat(topic, FriendLines.opening(lang, first, s.visits[first]))
          } else if (generated || !$('talk').innerHTML || $('talk').hidden) chat(topic)
          if (ui.dataset.view === 'circle') {
            close()
            if (mode) {
              model.tick(s, 0, topic)
              if (model.busy) return
            }
          } else settings()
        } else settings()
        break
      }
      case 'stay':
        s.resting = false
        close()
        break
      case 'layovers':
        s.layovers = !!n
        if (!n) s.resting = false
        settings()
        break
      case 'lang':
        s.lang = L.codes[n]
        language(s.lang)
        if (s.camp) campStart()
        else muteBubble()
        hud(true)
        settings()
        break
      case 'budget':
        s.budget = !!n
        settings()
        break
      case 'score':
        s.score = n
        if (!trailSound.music) await trailSound.toggle('music')
        else trailSound.tick(s, climate, 0, 0)
        if (button.isConnected && ui.dataset.view === 'sound') sound()
        break
      case 'pick': {
        if (!Journey.pick(s, n)) return toast('That flower has passed. More are growing ahead.')
        toast(
          word('Picked {0}', flowers[s.current]) +
            ' · ' +
            (s.flowers[s.current] === 1
              ? word('A new bead on your pack!')
              : R.leaves(s) >= 3
                ? word('Tea is ready at camp.')
                : word('{0} gathered', s.blooms)),
        )
        break
      }
      case 'greet': {
        const greetings = [
          'flicks one ear in your direction.',
          'drops a little pine needle at your feet.',
          'has found your shadow.',
          'blinks twice. You blink twice back.',
          'wags a white-tipped tail.',
        ]
        return toast(s.fox + (lang === 'en' ? ' ' : '') + word(greetings[foxTap++ % greetings.length]))
      }
      case 'tea': {
        const left = R.leaves(s)
        return sheet(
          'tea',
          'At the fire',
          'Tea for the circle',
          '<p class="fable">' +
            word('{0} noses a little tin of dried flowers.', esc(s.fox)) +
            ' ' +
            (left < 3
              ? word(
                  'Pick {0} more leaves on the walk or buy a tea tin from Mora. Look for a glowing ring among the wildflowers.',
                  3 - left,
                )
              : word('There’s enough for a pot. The kettle is already warm.')) +
            '</p><div class="actions">' +
            (left < 3
              ? btn('shop', 'Visit Mora', 'primary', 'wagon') + btn('camp', 'Keep walking')
              : btn('brew', 'Brew with 3 leaves', 'primary')) +
            btn('book', 'Journal') +
            '</div>',
        )
      }
      case 'brew':
        if (!s.camp || R.leaves(s) < 3) return
        s.tea++
        Friends.share(s, 'tea')
        if (s.chatter) chat('tea')
        Journey.dispatch(s, 'camp')
        entry(0)
        break
      case 'close':
        close()
        return
      case 'play':
        s.pace = s.camp || s.pace === 0 ? 1 : 0
        if (s.camp) depart()
        break
      case 'camp':
        s.resting = false
        if (ui.open) close()
        s.pace = s.pace || 1
        if (!s.camp) {
          s.camp = true
          R.invite(s)
          campStart()
        } else depart()
        break
      case 'pace':
        s.pace = s.pace === 2 ? 1 : 2
        if (s.camp) depart()
        break
      case 'center':
        world.center()
        if (ui.open) close()
        break
      case 'atlas':
        map(n)
        ui.querySelector('[data-act="atlas:' + n + '"]').focus({ preventScroll: true })
        return
      case 'map':
        return map()
      case 'route':
        if (n === s.current) {
          toast('You are here. Choose another destination.')
          return
        }
        s.next = n
        close()
        toast(word('Next stop') + ' · ' + label(n))
        break
      case 'meet':
        return meet(a)
      case 'choice': {
        const e = Journey.choose(s, a, Number(b))
        if (!e) return
        result(e, false)
        break
      }
      case 'pack':
        return pack(a === undefined ? -1 : n)
      case 'coat':
        s.coat = n
        close()
        toast(word('Coat') + ' · ' + coats[n][0])
        break
      case 'book':
        return book(a)
      case 'entry':
        return entry(n)
      case 'removeAsk':
        if (s.entries[n]?.type !== 'letter') return
        return sheet(
          'erase',
          'Letter',
          'Remove this letter?',
          `<p>${word('This will remove it from your journal.')}</p><div class="actions">${btn('entry:' + n, 'Cancel')}${btn('remove:' + n, 'Remove letter', 'primary')}</div>`,
        )
      case 'remove':
        if (s.entries[n]?.type !== 'letter' || ui.dataset.view !== 'erase') return
        s.entries.splice(n, 1)
        book('letter')
        break
      case 'write':
        return letter()
      case 'keep': {
        if (!draft.trim()) return toast('Write a few words first.')
        if (s.entries.filter((e) => e.type === 'letter').length >= 90)
          return toast('The book holds 90 letters. Export your log and remove a letter first.')
        const newLetter = {
          type: 'letter',
          title: 'Letter from ' + Journey.regions[s.current][0],
          body: draft.trim(),
        }
        if (!TrailStore.fits([...s.entries.filter((e) => e.type === 'letter'), newLetter]))
          return toast('The journal is full. Export it and remove an older letter to make room.')
        Journey.entry(s, newLetter)
        draft = ''
        book('letter')
        break
      }
      case 'generate':
        return generate(button)
      case 'apply':
        draft = $('reply').textContent
        letter()
        break
      case 'share':
        await host.chat.addToDraft($('heading').textContent + '\n' + ui.querySelector('.fable').textContent)
        return toast('Added to your Chat draft.')
      case 'read':
        return voices.read(null, lang, ui.querySelector('.fable').textContent)
      case 'export':
        await TrailStore.exportText(
          '# Longway\n\n' +
            TrailStore.pages(s).items[0].content +
            '\n\n' +
            [
              ...s.entries.map(L.page).map(pageText),
              ...TrailStore.memories(s).map((item) => item.content),
            ].join('\n\n'),
        )
        return
      case 'sound':
        return sound()
      case 'audio':
        await trailSound.toggle(a)
        hud()
        if (button.isConnected && ui.dataset.view === 'sound') sound()
        return
      case 'settings':
        return settings()
      case 'light':
        s.light = lights[n]
        if (ui.dataset.view === 'shop') close()
        else settings()
        break
      case 'weather':
        s.weather = weather[n]
        settings()
        break
      case 'away':
        s.away = !!n
        settings()
        break
      case 'quiet':
        s.quiet = !!n
        wake()
        settings()
        break
      case 'motion':
        s.motion = !!n
        settings()
        break
      case 'name':
        s.fox = $('fox').value.trim() || 'Pipkin'
        close()
        toast(word('Your fox is called {0}.', s.fox))
        break
      case 'help':
        return sheet(
          'help',
          'Longway',
          'A path without an end',
          '<p>' +
            word(
              'The walk starts on its own. Tap a glowing flower to gather it. Three flowers brew a pot of tea at camp. Tap your fox to say hello. Look for envelopes as you go. Each encounter offers two choices and something to tuck into your satchel. Revisit a place to meet familiar faces.',
            ) +
            '</p><p>' +
            word(
              'Tap the wagon to trade with Mora or carry a parcel. Every encounter earns one coin. Camp to hear travelers talk. Tap a line to review the conversation or suggest a topic.',
            ) +
            '</p><p>' +
            word(
              'Open Travelers’ wishes by the fire. Choose a trail, bring a memento back to your friend and pin it to your pack.',
            ) +
            '</p><p>' +
            word(
              'Choose the next landscape on the map, change coats in the satchel and keep letters in your journal.',
            ) +
            '</p><p>' +
            word(
              'Drag to look around. Scroll to zoom. Double-click to center. Press Space to pause, C to camp or P to frame a postcard.',
            ) +
            '</p><p class="sub">' +
            word(
              'The log keeps your latest 120 encounters and 32 arrivals. Your letters have 90 separate spaces.',
            ) +
            '</p>' +
            btn('close', 'Back to the trail', 'primary'),
        )
      case 'camera':
        close()
        return camera(true)
      case 'capture':
        return capture()
      case 'cancel':
        close()
        return camera(false)
      case 'download':
        return TrailStore.exportPhoto('Longway-' + Math.floor(snapDetails.m) + '.jpg', snap)
      case 'album':
      case 'printKeep': {
        const fromMail = id === 'printKeep'
        if (fromMail && (print?.n !== n || ui.dataset.view !== 'print')) return
        if (!fromMail && !photo) return
        if (s.photos.length >= 24) return toast('Your album is full. Export this postcard as a JPG.')
        if (savingPhoto) return toast('Another postcard is still being stored.')
        savingPhoto = true
        const c = fromMail && cardByNo(n)
        const details = fromMail ? { sender: c.id, r: c.r, at: Date.now(), m: c.m } : snapDetails
        const filter = print?.filter
        try {
          const { id } = await host.media.put({ dataUrl: fromMail ? print.dataUrl : snap })
          if (!editable()) return
          if (!s.photos.some((p) => p.id === id)) s.photos.unshift({ id, ...details })
          await save()
          if (!warning && button.isConnected) {
            if (fromMail) showMail(c, filter)
            else {
              close()
              camera(false)
            }
            toast('Postcard kept in your journal.')
          }
        } finally {
          savingPhoto = false
        }
        return
      }
      case 'photo': {
        const details = s.photos[n]
        const result = await host.media.get({ id: details.id })
        if (!button.isConnected) return
        if (!result)
          return sheet(
            'missing',
            'Album',
            'Missing postcard',
            '<p>' +
              word('The file is missing from this copy.') +
              '</p><div class="actions">' +
              btn('book:photos', 'Album') +
              btn('forgetAsk:' + n, 'Remove entry') +
              '</div>',
          )
        snapDetails = details
        snap = result.dataUrl
        return postcard(n)
      }
      case 'forgetAsk':
        return sheet(
          'forget',
          'Postcards',
          'Remove this entry?',
          '<p>' +
            word('Free a spot in the journal. The original stays in this copy’s Cove photo library.') +
            '</p><div class="actions">' +
            btn('book:photos', 'Cancel') +
            btn('forget:' + n, 'Remove entry', 'primary') +
            '</div>',
        )
      case 'forget':
        s.photos.splice(n, 1)
        book('photos')
        break
    }
    if (!s.camp) s.resting = false
    hud()
    save()
  }
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'volume') return
    s.volume = Number(e.target.value)
    e.target.style.setProperty('--cv-pct', s.volume + '%')
    $('level').textContent = s.volume + '%'
    trailSound.volume?.()
  })
  document.addEventListener('change', (e) => {
    if (e.target.id === 'volume') save()
  })
  document.addEventListener('click', async (e) => {
    const button = e.target.closest('[data-act]')
    if (!button || button.disabled || !s) return
    if (button.dataset.act !== 'generate' && !['model', 'local'].includes(button.dataset.act))
      button.disabled = true
    try {
      await act(button)
    } catch {
      toast('Could not finish. Check the App permissions or try again.')
    } finally {
      button.disabled = false
    }
  })
  document.addEventListener('keydown', (e) => {
    if (ui.open || e.repeat || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'Escape' && photo) return camera(false)
    if (e.key === ' ' && document.activeElement?.matches('button')) return
    const binding = photo ? { ' ': 'capture' } : { ' ': 'play', c: 'camp', p: 'camera', j: 'book', m: 'map' }
    const id = binding[e.key.toLowerCase()]
    if (id) {
      e.preventDefault()
      document.querySelector('[data-act="' + id + '"]')?.click()
    }
  })
  try {
    language()
    $('opening').querySelector('small').textContent = word('PACKING THE SATCHEL')
    const initial = await TrailStore.start()
    s = initial.s
    Friends.ensure(s)
    Errands.ensure(s)
    language(s.lang)
    notebook = makeNotebook({
      s,
      lang: () => lang,
      language: modelLanguage,
      who: personName,
      portrait,
      word,
      esc,
      btn,
      sheet,
      ui,
      label,
      toast,
      save,
      editable,
      host,
      supports,
      voices,
      voiceButton,
      stopAI,
      close,
      redraw: () => hud(true),
      prepare: async () => {
        if (pen) cancelPen()
        if (model.busy) model.cancel()
        await Promise.all([model.stopping, stopping, save()])
      },
    })
    wishes = makeWishes({
      s,
      lang: () => lang,
      sheet,
      btn,
      word,
      esc,
      label,
      portrait,
      who: personName,
      edit: editable,
      speak: voiceButton,
      share: supports('chat.addToDraft'),
      coin,
    })
    if (initial.fresh && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      s.motion = true
      s.pace = 0
    }
    if (initial.local || readonly()) warn('Preview only. Changes in this view will not be saved.')
    const priorDay = s.days,
      gain = Journey.resume(s, Date.now())
    if (host?.actions?.register && !TrailStore.context().phone)
      host.actions.register('walk.pages', () => TrailStore.pages(s))
    try {
      world = makeWorld(canvas)
    } catch {
      throw Error('The trail needs WebGL 2. Enable graphics acceleration and reopen Longway.')
    }
    await document.fonts.ready
    if (s.camp) campStart()
    climate = world.render(s, 0, pace(), false, true, false, speaker)
    trailSound.tick(s, climate, 0, 0)
    hud(true)
    $('opening').hidden = true
    welcome(gain)
    $('foxFriend').dataset.act = 'greet'
    const incoming = TrailStore.context().suggestedText?.text
    if (incoming) {
      draft = incoming.slice(0, 460)
      letter()
      if (incoming.length > 460) toast('Only the first 460 characters fit on this page.')
    }
    let last = performance.now(),
      checkpoint = last
    if (initial.fresh || gain || s.days !== priorDay || (s.pace && !s.camp)) save()
    function frame(t) {
      requestAnimationFrame(frame)
      if (document.hidden) return
      const lag = t - last
      if (lag < (ui.open ? 190 : s.motion ? (s.camp || !s.pace ? 140 : 65) : s.budget ? 49 : 30)) return
      const dt = Math.min(0.35, lag * 0.001),
        speed = pace(),
        before = s.pending.length,
        prior = s.meters,
        previous = s.company,
        previousPost = s.postSerial,
        delivered = s.deliveries,
        finding = s.errands.active && !s.errands.active.ready,
        planBefore = s.outing,
        leg = s.leg
      last = t
      if (speed > 0) {
        Journey.advance(s, speed * dt)
        if (R.stopover(s, prior)) {
          s.camp = s.resting = true
          wake()
          R.invite(s)
          campStart()
          save()
        }
      }
      if (s.camp) talkTick(dt)
      else roadTick(dt, prior, previous)
      climate = world.render(s, dt, speed, photo, false, ui.open, speaker) || climate
      trailSound.tick(s, climate, speed, dt)
      if (ui.dataset.view === 'sound' && trailSound.music && playing !== trailSound.selection(s, climate)) {
        ui.querySelector('[data-act="audio:music"] .sub').textContent = playingLabel()
        nowPlaying()
      }
      hud()
      markers()
      if (planBefore && !s.outing && s.company?.outing) {
        if (previous === s.company) roadLine('join')
        wake()
        toast(personName(s.company.id) + ' · ' + notebook.outings() + ' · ' + label(s.current))
      }
      if (previousPost !== s.postSerial && mailDrafts.size)
        for (const n of mailDrafts.keys()) if (!cardByNo(n)) mailDrafts.delete(n)
      if (s.pending.length !== before || previousPost !== s.postSerial) wake()
      if (finding && s.errands.active?.ready) {
        const w = wishes.active()
        wake()
        toast(
          word('{0} found', w.item) +
            ' · ' +
            wishes.hint(w) +
            (delivered !== s.deliveries
              ? ' · +' + word('{0} coins', s.entries.find((e) => e.type === 'parcel').pay)
              : ''),
        )
      } else if (delivered !== s.deliveries) {
        const parcel = s.entries.find((e) => e.type === 'parcel')
        toast(L.page(parcel).title + ' · +' + word('{0} coins', parcel.pay))
      } else if (s.leg !== leg)
        toast(word('Welcome to {0}', label(s.current)) + (s.pin ? ' · ' + word('+1 coin') : ''))
      if (
        previousPost !== s.postSerial ||
        planBefore !== s.outing ||
        previous !== s.company ||
        t - checkpoint > 8000 ||
        before !== s.pending.length ||
        s.leg !== leg
      ) {
        if (!deferred && (speed > 0 || Journey.checkDay(s, Date.now()))) save()
        checkpoint = t
      }
    }
    document.addEventListener('visibilitychange', () => {
      trailSound.hide(document.hidden)
      if (document.hidden) {
        notebook.suspend()
        voices.stop()
        stopMail()
        model.cancel()
        if (!deferred && s.pace && !s.camp) save()
      } else {
        last = performance.now()
        if ((ui.open || photo) && !warning) deferred = Date.now()
        else if (!warning) {
          const prior = s.days,
            dist = Journey.resume(s, Date.now())
          if (dist || prior !== s.days) {
            hud()
            welcome(dist)
            save()
          }
        }
      }
    })
    window.addEventListener('pagehide', () => {
      notebook.cancel()
      voices.stop()
      cancelPen()
      model.cancel()
      if (!document.hidden && !deferred && s.pace && !s.camp) save()
    })
    host?.ui?.onContextChange?.((ctx) => {
      voices.update(ctx)
      if (readonly()) {
        notebook.suspend()
        cancelPen()
        voices.stop()
      }
      if (ctx.phone && ctx.connected === false) {
        notebook.suspend()
        cancelPen()
        model.cancel()
        blocked = true
        warn('Connection lost. Reopen the trail to continue saving.')
      }
    })
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      warning = true
      notebook?.suspend()
      cancelPen()
      model.cancel()
      warn('Graphics paused. Reopen Longway to resume.')
    })
    requestAnimationFrame(frame)
  } catch (e) {
    $('opening').innerHTML =
      '<p>' +
      word('Longway could not open.') +
      '</p><p>' +
      esc(word(e.message?.includes('WebGL') ? e.message : 'Reopen the App to reconnect to your journey.')) +
      '</p>'
  }
})()
