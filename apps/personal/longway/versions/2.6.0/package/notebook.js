// A two-person notebook never supplies private text to a public action or a group prompt.
function makeNotebook({
  s,
  lang,
  language,
  who,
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
  prepare,
  stopAI,
  redraw,
  close,
}) {
  const D = Duets
  D.ensure(s)
  const t = (en, zh, ja) => ({ en, zh, ja })[lang()]
  const title = () => t('Between us', '\u4e24\u4eba\u624b\u5e10', '\u3075\u305f\u308a\u306e\u624b\u5e33')
  const whispers = () => t('Just us', '\u6084\u6084\u8bdd', '\u5185\u7dd2\u8a71')
  const outings = () => t('Our walks', '\u76f8\u7ea6\u540c\u884c', '\u5f85\u3061\u5408\u308f\u305b')
  const waiting = () => t('A folded note', '\u4e00\u5f20\u6298\u597d\u7684\u7eb8\u6761', '\u6298\u308a\u305f\u305f\u3093\u3060\u624b\u7d19')
  const short = (i) =>
    `<button class="duetShortcut" data-act="${launch(i)}" aria-label="${esc(who(i) + ' · ' + title())}">${icon(D.waiting(s, i) ? 'mail' : 'feather', 16)} ${D.waiting(s, i) ? waiting() : title()}</button>`

  const dots = ['#9a512f', '#a23d43', '#296568', '#60528a']
  const drafts = ['', '', '', '']
  let ticket = null,
    preview = null,
    card = null,
    current = -1,
    focus = 0
  const launch = (i, v = '', arg = '') => 'duet:' + i + ':' + v + ':' + arg
  const button = (i, v, caption, style = 'ghost', symbol = '', arg = '') =>
    btn(launch(i, v, arg), caption, style, symbol)
  const bound = (i) => s.friends[i]?.first != null
  const day = (n) => word('Day {0}', n)
  const field = (html) => '<div class="duetActions">' + html + '</div>'
  const hint = (text) => '<p class="sub duetHint">' + esc(text) + '</p>'
  const byline = (i) => word('From {0}', who(i))
  const ready = () => s.friends.findIndex((p, i) => D.waiting(s, i))

  const route = (i) => s.outing?.id === i
  const ticketTitle = (i) => (route(i) ? who(i) + ' · ' + label(s.outing.to) : outings())
  function link(i) {
    if (!bound(i)) return ''
    const d = s.duets[i]
    return `<button class="duetLink" data-act="${launch(i)}">
       <span class="postTile view${i}-${d.stamps[0]?.r ?? s.friends[i].first}"></span>
       <span><b>${title()}</b><small>${D.waiting(s, i) ? waiting() : route(i) ? ticketTitle(i) : whispers() + ' · ' + outings()}</small></span>${icon('next', 17)}</button>`
  }
  function banner(mode) {
    const i = mode === 'map' ? -1 : ready()
    if (i >= 0)
      return `<button class="duetLink" data-act="${launch(i)}">${portrait(i)}<span><b>${waiting()}</b><small>${byline(i)}</small></span>${icon('mail', 18)}</button>`
    if (s.outing) {
      const { id, to } = s.outing
      return `<button class="duetLink" data-act="${launch(id, 'walks')}">${portrait(id)}<span><b>${ticketTitle(id)}</b><small>${routeHint(to)}</small></span>${icon('flag', 18)}</button>`
    }
    return ''
  }
  const routeHint = (to) =>
    !s.companions
      ? t('Walking solo · plan paused', '\u72ec\u884c\u4e2d · \u7ea6\u5b9a\u4fdd\u7559', '\u3072\u3068\u308a\u65c5\u306e\u9593\u306f\u4fdd\u7559')
      : s.current === to
        ? t('Meet on the next free stretch', '\u7ee7\u7eed\u8d70，\u7a7a\u51fa\u4f4d\u7f6e\u5c31\u4f1a\u76f8\u9047', '\u4e00\u4eba\u3067\u6b69\u304d\u51fa\u3059\u3068\u5408\u6d41')
        : Journey.region(s, s.leg + 1) === to
          ? t('Next stop', '\u4e0b\u4e00\u7ad9\u89c1', '\u6b21\u306e\u5834\u6240\u3067\u5408\u6d41')
          : t('On a detour · plan kept', '\u7ed5\u8def\u4e2d · \u7ea6\u5b9a\u4fdd\u7559', '\u5bc4\u308a\u9053\u4e2d\u3082\u7d04\u675f\u306f\u6709\u52b9')
  function tabs(i, view) {
    return (
      '<nav class="duetTabs">' +
      [
        ['', t('Notes', '\u7eb8\u6761', '\u4fbf\u308a')],
        ['talk', whispers()],
        ['walks', outings()],
      ]
        .map(
          ([v, cap]) =>
            `<button data-act="${launch(i, v)}" aria-pressed="${view === v}">${cap}${!v && D.waiting(s, i) ? '<i></i>' : ''}</button>`,
        )
        .join('') +
      '</nav>'
    )
  }
  function page(i, view, html, heading = who(i)) {
    current = i
    const tone = dots[i]
    sheet(
      'duet',
      title() + '   /   ' + day(s.days),
      heading,
      `<section class="duet" style="--tone:${tone}">${tabs(i, view)}${html}
      <button data-act="friend:${i}" class="duetBack">${icon('left', 15)} ${who(i)} · ${word('Friends')}</button></section>`,
    )
    const paper = ui.querySelector('.paper')
    paper.style.setProperty('--scenery', 'var(--land' + (s.duets[i].stamps[0]?.r ?? s.current) + ')')
  }
  function leaf(i, n) {
    const q = D.topic(i, n.q, lang())
    return `<details class="duetDetail"><summary>${day(n.day)} · ${q[n.i + 1]}</summary><p>${q[0]}</p><blockquote>${q[n.i + 3]}${voiceButton(launch(i, 'noteVoice', n.q * 2 + n.i), i, true)}</blockquote></details>`
  }
  function notes(i, justRead = false) {
    const d = s.duets[i],
      n = d.notes[0],
      first = !justRead && D.fresh(s, i)
    const q = D.topic(i, first ? d.count : n.q, lang())
    let body = ''
    if (first) {
      body = field([0, 1].map((k) => button(i, 'choose', q[k + 1], 'ghost', '', k)).join(''))
    } else {
      body = `<div class="duetChoice">${icon('feather', 15)} ${q[n.i + 1]}</div>`
      if (n.read)
        body += `<blockquote>${q[n.i + 3]}${voiceButton(launch(i, 'noteVoice', n.q * 2 + n.i), i, true)}</blockquote>`
      else if (D.waiting(s, i))
        body += field(button(i, 'unfold', t('Unfold the note', '\u5c55\u5f00\u7eb8\u6761', '\u624b\u7d19\u3092\u958b\u304f'), 'primary', 'mail'))
    }
    const next = justRead && D.fresh(s, i)
    const left = first || next || D.waiting(s, i) ? 0 : Math.ceil(n.m + (n.read ? 600 : 180) - s.meters)
    if (next) body += field(button(i, '', t('Next page', '\u4e0b\u4e00\u9875', '\u6b21\u306e\u30daー\u30b8'), 'primary', 'next'))
    const subtitle = first
      ? t('A question for you', '\u6709\u4ef6\u4e8b\u60f3\u95ee\u4f60', '\u805e\u304d\u305f\u3044\u3053\u3068')
      : n.read
        ? t('In the margins', '\u5199\u5728\u9875\u8fb9', '\u4f59\u767d\u306b\u3072\u3068\u3053\u3068')
        : waiting()
    const index = first ? d.count + 1 : d.count
    const earlier = d.notes.filter((a) => a.read && (first || a !== n))
    const prior = first && earlier.find((a) => a.q === d.count % 6)
    const echo = prior
      ? hint(
          t(
            'Last time you chose “' + q[1 + prior.i] + '”. What about today?',
            '\u4e0a\u56de\u4f60\u9009\u4e86「' + q[1 + prior.i] + '」。\u4eca\u5929\u5462？',
            '\u524d\u306f「' + q[1 + prior.i] + '」\u3060\u3063\u305f\u306d。\u4eca\u65e5\u306f\u3069\u3046？',
          ),
        )
      : ''
    page(
      i,
      '',
      `<div class="duetLeaf"><div class="duetTop">${portrait(i)}<span>${subtitle}<small>${who(i)} · ${label(first ? s.current : n.r)}</small></span><em>№ ${String(index).padStart(2, '0')}</em></div>
       <p>${q[0]}${voiceButton(launch(i, 'askVoice', first ? d.count : n.q), i, true)}</p>${echo}${body}</div>` +
        (left > 0
          ? hint(
              n.read
                ? t(
                    'A new question tomorrow or in ' + left + ' m.',
                    '\u660e\u5929\u518d\u6765，\u6216\u518d\u8d70 ' + left + ' \u7c73，\u5c31\u6709\u65b0\u8bdd\u9898。',
                    '\u6b21\u306e\u8cea\u554f\u306f\u660e\u65e5、\u307e\u305f\u306f\u3042\u3068 ' + left + ' m。',
                  )
                : t(
                    'Come back tomorrow or walk ' + left + ' m to open the answer.',
                    '\u660e\u5929\u518d\u6765，\u6216\u518d\u8d70 ' + left + ' \u7c73，\u5c31\u80fd\u62c6\u5f00\u56de\u6761。',
                    '\u8fd4\u4e8b\u306f\u660e\u65e5、\u307e\u305f\u306f\u3042\u3068 ' + left + ' m \u3067\u958b\u3051\u307e\u3059。',
                  ),
            )
          : '') +
        (first
          ? hint(
              t(
                'Choose one. A little note will reach you tomorrow or in 180 m.',
                '\u9009\u4e00\u4e2a\u7b54\u6848。\u660e\u5929\u518d\u6765，\u6216\u518d\u8d70 180 \u7c73，\u5c31\u4f1a\u6536\u5230\u4e00\u5f20\u56de\u6761。',
                '\u3069\u3061\u3089\u304b\u9078\u3076\u3068、\u660e\u65e5\u304b 180 m \u5148\u3067\u8fd4\u4e8b\u304c\u5c4a\u304d\u307e\u3059。',
              ),
            )
          : '') +
        (earlier.length
          ? '<h3>' +
            t('Earlier pages', '\u7ffb\u7ffb\u65e7\u9875', '\u3053\u308c\u307e\u3067\u306e\u30daー\u30b8') +
            '</h3>' +
            earlier.map((a) => leaf(i, a)).join('')
          : ''),
    )
  }
  function scarf(i) {
    const threads = D.weave(i, s.duets[i].stamps)
    if (!threads) return ''
    const equipped = s.scarfId === i
    const name = [
      t('Echo', '\u56de\u58f0', '\u3053\u3060\u307e'),
      t('Berry jam', '\u8393\u679c\u9171', '\u30d9\u30eaー\u30b8\u30e3\u30e0'),
      t('Sea glass', '\u6d77\u73bb\u7483', '\u30b7ー\u30b0\u30e9\u30b9'),
      t('Ferry light', '\u6e21\u53e3\u706f', '\u6e21\u3057\u5834\u306e\u706f'),
    ][i]
    return (
      '<section class="duetWool"><div style="--yarn:' +
      threads.base +
      '">' +
      threads.yarn.map((c) => '<i style="background:' + c + '"></i>').join('') +
      '</div><strong>' +
      name +
      ' · ' +
      t('Scarf', '\u540c\u884c\u56f4\u5dfe', '\u65c5\u306e\u30de\u30d5\u30e9ー') +
      '</strong>' +
      hint(
        t(
          'One stripe for each place we meet.',
          '\u6bcf\u76f8\u7ea6\u53bb\u4e00\u4e2a\u65b0\u5730\u65b9，\u56f4\u5dfe\u4e0a\u5c31\u591a\u4e00\u9053\u989c\u8272。',
          '\u65b0\u3057\u3044\u5834\u6240\u3067\u4f1a\u3046\u305f\u3073\u306b\u8272\u304c\u4e00\u3064\u5897\u3048\u307e\u3059。',
        ),
      ) +
      button(
        i,
        'wear',
        equipped ? t('Take off', '\u6362\u56de\u539f\u6b3e', '\u5143\u306b\u623b\u3059') : t('Wear', '\u6234\u4e0a', '\u8eab\u306b\u3064\u3051\u308b'),
        equipped ? 'ghost' : 'primary',
        equipped ? 'check' : 'spark',
      ) +
      '</section>'
    )
  }
  function walks(i) {
    const d = s.duets[i],
      a = s.outing,
      to = a?.to
    const text = !s.companions
      ? t(
          'Turn on walking companions to meet on the trail.',
          '\u5f00\u542f\u540c\u884c\u540e，\u5c31\u80fd\u7ea6\u65c5\u4eba\u5728\u8def\u4e0a\u89c1\u9762。',
          '\u540c\u884c\u3092\u6709\u52b9\u306b\u3059\u308b\u3068\u5f85\u3061\u5408\u308f\u305b\u304c\u3067\u304d\u307e\u3059。',
        )
      : a
        ? ticketTitle(a.id) + ' · ' + routeHint(to)
        : t(
            'Pick your next stop. Your friend will walk 160 m with you. Away walks wait at the meeting place.',
            '\u9009\u4e00\u5904\u4f5c\u4e3a\u4e0b\u4e00\u7ad9，\u670b\u53cb\u4f1a\u966a\u4f60\u8d70 160 \u7c73。\u79bb\u5f00\u65f6，\u65c5\u7a0b\u4f1a\u505c\u5728\u7ea6\u5b9a\u5730\u70b9\u7b49\u4f60。',
            '\u6b21\u306e\u884c\u304d\u5148\u3067\u53cb\u9054\u3068160 m\u6b69\u304d\u307e\u3059。\u7559\u5b88\u4e2d\u306f\u5f85\u3061\u5408\u308f\u305b\u5834\u6240\u3067\u8db3\u3092\u6b62\u3081\u307e\u3059。',
          )
    let content =
      `<div class="duetTrip view${i}-${route(i) ? to : (d.stamps[0]?.r ?? s.current)}"><span>${outings()}<b>${d.stamps.length} / 14</b></span></div>` +
      hint(text)
    if (a)
      content += field(
        i !== a.id
          ? button(a.id, 'walks', who(a.id), 'ghost', 'next')
          : (s.current !== to && Journey.region(s, s.leg + 1) !== to
              ? button(i, 'redirect', t('Go next', '\u4e0b\u4e00\u7ad9\u8d74\u7ea6', '\u6b21\u306b\u5411\u304b\u3046'), 'primary', 'trail')
              : '') + button(i, 'drop', t('Cancel plan', '\u53d6\u6d88\u7ea6\u5b9a', '\u7d04\u675f\u3092\u53d6\u308a\u6d88\u3059')),
      )
    if (!s.companions) content += field(btn('book:friends', 'Walking companions', 'ghost', 'next'))
    content += scarf(i)
    if (d.stamps.length)
      content +=
        '<h3>' +
        t('Our latest print', '\u6700\u8fd1\u7684\u540c\u884c\u7eaa\u5ff5', '\u6700\u8fd1\u306e\u8a18\u5ff5\u7d75\u306f\u304c\u304d') +
        '</h3>' +
        printLink(i, d.stamps[0])
    content +=
      '<div class="duetAtlas">' +
      Journey.regions
        .map((_, r) => {
          const e = d.stamps.find((x) => x.r === r)
          const enabled = e || (!a && s.companions && s.current !== r)
          return `<button data-act="${launch(i, 'place', r)}" ${enabled ? '' : 'disabled'}><span class="place${r} stamp">${e ? icon('check', 15) : ''}</span><b>${label(r)}</b><small>${e ? day(e.day) : r === s.current ? word('Here now') : a?.to === r ? outings() : ''}</small></button>`
        })
        .join('') +
      '</div>'
    page(i, 'walks', content)
  }
  function printLink(i, e) {
    return `<button class="duetLink" data-act="${launch(i, 'place', e.r)}"><span class="postTile view${i}-${e.r}"></span><span><b>${label(e.r)}</b><small>${day(e.day)} · ${Journey.distance(e.m)}</small></span>${icon('next', 16)}</button>`
  }
  function place(i, r) {
    const e = s.duets[i].stamps.find((x) => x.r === r)
    const canPlan = !s.outing && s.companions && s.current !== r
    const note = e ? D.scene(i, r, lang()) : ''
    page(
      i,
      'walks',
      `<div class="duetArt view${i}-${r}"></div>` +
        (e
          ? `<div class="duetMeta">${who(i)} · ${day(e.day)} · ${Journey.distance(e.m)} · ×${e.visits}</div><blockquote>${note}${voiceButton(launch(i, 'sceneVoice', r), i, true)}</blockquote>` +
            field(
              button(i, 'print', t('Make a print', '\u5236\u4f5c\u7eaa\u5ff5\u5361', '\u7d75\u306f\u304c\u304d\u306b\u3059\u308b'), 'primary', 'mail', r) +
                (supports('images.generate')
                  ? button(
                      i,
                      'draw',
                      t('Paint with Cove', '\u7528 Cove \u7ed8\u56fe', 'Cove \u3067\u63cf\u304f'),
                      'ghost',
                      'spark',
                      r,
                    )
                  : ''),
            )
          : '') +
        (canPlan
          ? hint(
              t(
                'Sets the next stop. Your friend will meet you there, even if you take a detour.',
                '\u5c06\u8fd9\u91cc\u8bbe\u4e3a\u4e0b\u4e00\u7ad9。\u5373\u4f7f\u4e2d\u9014\u7ed5\u8def，\u7ea6\u5b9a\u4e5f\u4f1a\u4fdd\u7559。',
                '\u6b21\u306e\u884c\u304d\u5148\u306b\u8a2d\u5b9a\u3057\u307e\u3059。\u5bc4\u308a\u9053\u3057\u3066\u3082\u7d04\u675f\u306f\u6b8b\u308a\u307e\u3059。',
              ),
            ) +
            field(
              button(
                i,
                'plan',
                e
                  ? t('Meet here again', '\u518d\u7ea6\u4e00\u6b21', '\u307e\u305f\u3053\u3053\u3067\u4f1a\u3046')
                  : t('Meet me here', '\u7ea6\u5728\u8fd9\u91cc\u89c1', '\u3053\u3053\u3067\u4f1a\u3046'),
                e ? 'ghost' : 'primary',
                'flag',
                r,
              ),
            )
          : '') +
        field(button(i, 'walks', outings(), 'ghost', 'left')),
      label(r),
    )
  }
  function memory(i, e) {
    return `<article class="duetTalk"><small>${e.pin ? icon('flag', 15) : ''} ${day(e.day)} · ${label(e.r)}</small>
    <p dir="auto">${esc(e.ask)}</p><blockquote dir="auto">${esc(e.say)}${voiceButton(launch(i, 'say', e.no), i, true)}</blockquote>
    ${field(button(i, 'pin', e.pin ? t('Unpin', '\u53d6\u6d88\u7f6e\u9876', '\u56fa\u5b9a\u89e3\u9664') : t('Pin', '\u7f6e\u9876', '\u56fa\u5b9a'), 'ghost', 'flag', e.no) + (e.pin ? button(i, 'talk', t('Continue', '\u63a5\u7740\u804a', '\u7d9a\u304d\u3092\u8a71\u3059'), 'ghost', 'chat', e.no) : '') + button(i, 'forget', t('Forget', '\u5fd8\u8bb0', '\u5fd8\u308c\u308b'), 'ghost', '', e.no))}</article>`
  }
  function talk(i, error = '') {
    const rows = s.whispers[i]
    const canAI = supports('ai.generateLocal'),
      canSpeak = supports('speech.transcribe')
    let body = ''
    if (ticket) body = busy(i, 'talk')
    else if (preview) {
      body = `<div class="duetLeaf"><div class="duetTop">${portrait(i)}<b>${who(i)}</b><small>${t('On this Mac', '\u672c\u673a\u6a21\u578b', '\u3053\u306eMac')}</small></div>
      <p dir="auto">${esc(preview.ask)}</p><blockquote dir="auto">${esc(preview.say)}${voiceButton(launch(i, 'proof'), i, true)}</blockquote>
      ${field(button(i, 'keep', t('Remember this', '\u8bb0\u4e0b\u8fd9\u6bb5\u8bdd', '\u899a\u3048\u3066\u304a\u304f'), 'primary', 'book') + button(i, 'talk', t('Edit', '\u518d\u6539\u6539', '\u66f8\u304d\u76f4\u3059'), 'ghost', '', focus))}</div>`
    } else if (canAI) {
      const prompt = t('What’s on your mind?', '\u6709\u4ec0\u4e48\u60f3\u8bf4\u7ed9\u6211\u542c\u7684？', '\u4f55\u3092\u8a71\u305d\u3046\u304b？')
      const picked = rows.find((e) => e.no === focus && e.pin)
      const latest = picked || rows[0]
      const intro = latest ? esc(latest.say) : esc(D.topic(i, D.question(s, i), lang())[0])
      body =
        (picked
          ? '<div class="duetChoice">' +
            icon('flag', 15) +
            ' ' +
            day(picked.day) +
            ' · ' +
            label(picked.r) +
            '</div><blockquote dir="auto">' +
            esc(picked.ask) +
            '</blockquote>'
          : '') +
        `<div class="duetLead">${portrait(i)}<p dir="auto">${intro}</p></div>
        <textarea id="duetInput" rows="3" maxlength="280" dir="auto" placeholder="${prompt}" aria-label="${prompt}">${esc(drafts[i])}</textarea>
        <div class="duetCount"><small>0 / 280</small></div>` +
        field(
          button(
            i,
            'send',
            t('Ask ' + who(i), '\u548c' + who(i) + '\u804a\u804a', who(i) + '\u306b\u8a71\u3059'),
            'primary',
            'chat',
          ) + (canSpeak ? button(i, 'dictate', t('Dictate', '\u8bed\u97f3\u8f93\u5165', '\u97f3\u58f0\u5165\u529b'), 'ghost', 'mic') : ''),
        ) +
        hint(
          t(
            'Only on this Mac. The local model sees this friend’s pinned exchanges and three recent ones. Keep a reply to continue later.',
            '\u53ea\u7528\u672c\u673a\u6a21\u578b。\u5b83\u80fd\u770b\u5230\u4f60\u548c\u8fd9\u4f4d\u65c5\u4eba\u7f6e\u9876\u7684\u5bf9\u8bdd\u548c\u6700\u8fd1\u4e09\u6bb5\u8bb0\u5f55。\u8bb0\u4e0b\u540e，\u4e0b\u6b21\u8fd8\u80fd\u63a5\u7740\u804a。',
            '\u3053\u306eMac\u306e\u30e2\u30c7\u30eb\u3060\u3051\u3092\u4f7f\u3044\u307e\u3059。\u3053\u306e\u4eba\u3068\u306e\u56fa\u5b9a\u3057\u305f\u4f1a\u8a71\u3068\u76f4\u8fd1\u306e3\u4ef6\u3092\u53c2\u7167\u3057\u307e\u3059。\u6b8b\u3057\u305f\u8fd4\u4e8b\u306f\u6b21\u56de\u306b\u7d9a\u304d\u307e\u3059。',
          ),
        )
    } else
      body =
        hint(
          t(
            'Open the installed game in Cove with a local text model for a private conversation. Notes work offline.',
            '\u5728 Cove \u5b89\u88c5\u7248\u4e2d\u9009\u62e9\u672c\u673a\u6587\u5b57\u6a21\u578b，\u5c31\u80fd\u81ea\u7531\u4ea4\u8c08。\u79bb\u7ebf\u65f6\u4e5f\u53ef\u4ee5\u4ea4\u6362\u7eb8\u6761。',
            'Cove \u306b\u30a4\u30f3\u30b9\u30c8ー\u30eb\u3057、\u30edー\u30ab\u30eb\u306e\u8a00\u8a9e\u30e2\u30c7\u30eb\u3092\u9078\u3076\u3068\u81ea\u7531\u306b\u8a71\u305b\u307e\u3059。\u4fbf\u308a\u306f\u30aa\u30d5\u30e9\u30a4\u30f3\u3067\u3082\u5c4a\u304d\u307e\u3059。',
          ),
        ) + field(button(i, '', t('Trade notes', '\u4ea4\u6362\u7eb8\u6761', '\u4fbf\u308a\u3092\u4ea4\u308f\u3059'), 'primary', 'feather'))
    if (rows.length && !ticket && !preview)
      body +=
        '<h3>' +
        t('Kept pages', '\u8bb0\u4e0b\u7684\u8bdd', '\u6b8b\u3057\u305f\u4f1a\u8a71') +
        ' · ' +
        rows.length +
        '/10</h3>' +
        hint(
          t(
            'Pin up to three topics to revisit when you meet. The oldest unpinned page rolls off at ten.',
            '\u7f6e\u9876\u540e，\u91cd\u9022\u65f6\u65c5\u4eba\u4f1a\u6084\u6084\u95ee\u8d77。\u6700\u591a\u7f6e\u9876\u4e09\u6bb5，\u6ee1\u5341\u6bb5\u540e\u66ff\u6362\u6700\u65e9\u672a\u7f6e\u9876\u7684\u4e00\u6bb5。',
            '\u56fa\u5b9a\u3059\u308b\u3068\u518d\u4f1a\u306e\u6642\u306b\u8a71\u306e\u7d9a\u304d\u3092\u805e\u304b\u308c\u307e\u3059。\u56fa\u5b9a\u306f3\u4ef6\u307e\u3067。10\u4ef6\u3092\u8d85\u3048\u308b\u3068\u53e4\u3044\u672a\u56fa\u5b9a\u306e\u4f1a\u8a71\u304b\u3089\u5165\u308c\u66ff\u308f\u308a\u307e\u3059。',
          ),
        ) +
        [...rows]
          .sort((a, b) => Number(!!b.pin) - Number(!!a.pin))
          .map((e) => memory(i, e))
          .join('')
    page(i, 'talk', (error ? '<div role="status" class="duetError">' + esc(error) + '</div>' : '') + body)
    const input = ui.querySelector('#duetInput')
    if (input) {
      input.oninput = () => {
        drafts[i] = input.value
        ui.querySelector('.duetCount small').textContent = input.value.length + ' / 280'
        ui.querySelector('[data-act="' + launch(i, 'send') + '"]').disabled = !input.value.trim()
      }
      input.oninput()
    }
  }
  function busy(i, view) {
    const msg = t('Waiting for Cove…', '\u6b63\u5728\u7b49 Cove \u56de\u5e94…', 'Cove \u306e\u5fdc\u7b54\u3092\u5f85\u3063\u3066\u3044\u307e\u3059…')
    return (
      '<div class="duetLead" role="status">' +
      portrait(i) +
      msg +
      '</div>' +
      field(button(i, view, t('Cancel', '\u53d6\u6d88', '\u30ad\u30e3\u30f3\u30bb\u30eb'), 'ghost', 'close'))
    )
  }
  function cancel() {
    if (ticket) {
      clearTimeout(ticket.timer)
      if (ticket.admitted) void stopAI()
      ticket = null
    }
    preview = null
    card = null
  }
  function suspend() {
    if (!ticket) return
    const { i, v, r } = ticket
    cancel()
    if (v === 'send' || v === 'dictate') talk(i)
    else place(i, r)
  }
  async function request(i, v, r) {
    if (ticket || document.hidden || !editable()) return
    const ask = drafts[i].trim(),
      chat = v === 'send' || v === 'dictate'
    if (v === 'send' && (!ask || !supports('ai.generateLocal') || ask.length > 280)) return
    if (v === 'dictate' && !supports('speech.transcribe')) return
    const e = s.duets[i].stamps.find((n) => n.r === r)
    if (!chat && (!e || (v === 'draw' && !supports('images.generate')))) return
    const active = (ticket = { i, v, r })
    const valid = () =>
      ticket === active &&
      editable() &&
      !document.hidden &&
      ui.open &&
      ui.dataset.view === 'duet' &&
      current === i
    if (chat) talk(i)
    else page(i, 'walks', busy(i, 'walks'))
    try {
      if (v === 'send') {
        await prepare()
        if (!valid()) return
        const q = D.prompt(s, i, ask, language(), focus)
        active.admitted = true
        active.timer = setTimeout(() => {
          if (active === ticket) {
            suspend()
            toast(
              t(
                'No answer yet. Your draft is here.',
                '\u8fd8\u6ca1\u7b49\u5230\u56de\u7b54，\u8349\u7a3f\u8fd8\u5728。',
                '\u8fd4\u4e8b\u3092\u5f85\u3061\u307e\u3057\u305f。\u4e0b\u66f8\u304d\u306f\u6b8b\u3063\u3066\u3044\u307e\u3059。',
              ),
            )
          }
        }, 75000)
        const raw = await host.ai.generateLocal(q)
        if (!valid()) return
        active.admitted = false
        const say = Correspondence.parse(raw, false, true)
        if (!say) throw Error('Unusable reply')
        preview = { ask, say, lang: lang() }
        ticket = null
        talk(i)
      } else if (v === 'dictate') {
        const answer = await host.speech.transcribe()
        if (!valid()) return
        const input = answer?.text?.trim()
        let clipped = false
        if (input) {
          const all = [drafts[i], input].filter(Boolean).join(' ')
          clipped = all.length > 280
          drafts[i] = all.slice(0, 280).replace(/[\ud800-\udbff]$/, '')
        }
        ticket = null
        talk(
          i,
          clipped
            ? t(
                'Only the first 280 characters fit.',
                '\u624b\u5e10\u53ea\u653e\u5f97\u4e0b\u524d 280 \u4e2a\u5b57\u7b26。',
                '\u5148\u982d\u306e280\u6587\u5b57\u307e\u3067\u5165\u308a\u307e\u3057\u305f。',
              )
            : '',
        )
      } else {
        let drawing = null
        if (v === 'draw') {
          const result = await host.images.generate({ prompt: D.paint(i, r) })
          if (!valid()) return
          if (!result) {
            ticket = null
            return place(i, r)
          }
          if (!result.dataUrl?.startsWith('data:image/png;base64,')) throw Error('Expected a shared PNG')
          drawing = new Image()
          drawing.src = result.dataUrl
          await drawing.decode()
          if (!valid()) return
        }
        const dataUrl = await printCard({
          id: i,
          region: r,
          place: label(r),
          name: who(i),
          day: e.day,
          meters: e.m,
          lang: lang(),
          body: D.scene(i, r, lang()),
          drawing,
        })
        if (!valid()) return
        ticket = null
        card = { id: i, r, dataUrl }
        page(
          i,
          'walks',
          `<img class="card" src="${dataUrl}" alt="${esc(label(r))}">` +
            hint(
              t(
                'Only this shared view and its story are printed.',
                '\u5361\u4e0a\u53ea\u5370\u8fd9\u6b21\u540c\u884c\u7684\u753b\u9762\u548c\u6545\u4e8b。',
                '\u7d75\u306f\u304c\u304d\u306b\u306f\u666f\u8272\u3068\u540c\u884c\u306e\u601d\u3044\u51fa\u3060\u3051\u3092\u8f09\u305b\u307e\u3059。',
              ),
            ) +
            field(
              (supports('media.put') ? button(i, 'album', 'Keep in journal', 'primary', 'book', r) : '') +
                (!host || supports('media.export')
                  ? button(i, 'export', 'Export JPG', 'ghost', 'download', r)
                  : '') +
                button(i, 'place', 'Back', 'ghost', 'left', r),
            ),
          label(r),
        )
      }
    } catch {
      if (!valid()) return
      ticket = null
      if (chat)
        talk(
          i,
          v === 'send'
            ? t(
                'No reply. Check the on-device model and text permission. Your draft is still here.',
                '\u8fd8\u6ca1\u6536\u5230\u56de\u5e94。\u8bf7\u68c0\u67e5 Cove \u7684\u672c\u673a\u6a21\u578b\u548c\u6587\u5b57\u751f\u6210\u6743\u9650，\u8349\u7a3f\u8fd8\u5728。',
                '\u8fd4\u4e8b\u304c\u3042\u308a\u307e\u305b\u3093。\u30edー\u30ab\u30eb\u30e2\u30c7\u30eb\u3068\u6a29\u9650\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044。\u4e0b\u66f8\u304d\u306f\u6b8b\u3063\u3066\u3044\u307e\u3059。',
              )
            : t(
                'Could not transcribe. Check speech input in Cove.',
                '\u8f6c\u5199\u672a\u5b8c\u6210，\u8bf7\u68c0\u67e5 Cove \u7684\u8bed\u97f3\u8f6c\u5199\u8bbe\u7f6e。',
                'Cove \u306e\u6587\u5b57\u8d77\u3053\u3057\u8a2d\u5b9a\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044。',
              ),
        )
      else {
        place(i, r)
        toast(
          t(
            'Try the original print or check Cove’s image settings.',
            '\u53ef\u4ee5\u5148\u7528\u539f\u753b\u5236\u4f5c\u7eaa\u5ff5\u5361，\u6216\u68c0\u67e5 Cove \u7ed8\u56fe\u8bbe\u7f6e。',
            '\u5143\u306e\u7d75\u3092\u4f7f\u3046\u304b、Cove \u306e\u753b\u50cf\u8a2d\u5b9a\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044。',
          ),
        )
      }
    } finally {
      clearTimeout(active.timer)
      if (ticket === active) suspend()
    }
  }
  async function act(code) {
    const [, str, v, param] = code.split(':'),
      i = Number(str),
      k = Number(param)
    if (!bound(i)) return
    const d = s.duets[i],
      n = d.notes[0],
      rows = s.whispers[i],
      e = rows.find((x) => x.no === k)
    const own = current === i && ui.dataset.view === 'duet'
    if (['', 'walks', 'talk', 'place'].includes(v)) {
      cancel()
      if (v === 'walks') return walks(i)
      if (v === 'talk') {
        focus = k || 0
        return talk(i)
      }
      if (v === 'place') return place(i, k)
      return notes(i)
    }
    if (!own) return
    if (v === 'askVoice') return voices.read(i, lang(), D.topic(i, k, lang())[0])
    if (v === 'noteVoice') return voices.read(i, lang(), D.topic(i, Math.floor(k / 2), lang())[3 + (k % 2)])
    if (v === 'sceneVoice') return voices.read(i, lang(), D.scene(i, k, lang()))
    if (v === 'say' && e) return voices.read(i, e.lang, e.say)
    if (v === 'proof' && preview) return voices.read(i, preview.lang, preview.say)
    if (v === 'export' && card?.id === i && card.r === k)
      return TrailStore.exportPhoto('Longway-' + Roadside.names[i] + '-' + k + '.jpg', card.dataUrl)
    if (!editable()) return toast('Saving is unavailable. Open an editable copy to keep this change.')
    if (['send', 'dictate', 'print', 'draw'].includes(v)) return request(i, v, k)
    if (ticket) return
    if (v === 'choose' && D.choose(s, i, k)) notes(i)
    else if (v === 'unfold' && D.waiting(s, i)) {
      n.read = true
      notes(i, true)
    } else if (v === 'plan' && D.plan(s, i, k)) {
      close()
      toast(who(i) + ' · ' + label(k) + ' · ' + routeHint(k))
    } else if (v === 'redirect' && route(i) && s.outing.to !== s.current) {
      s.next = s.outing.to
      walks(i)
    } else if (v === 'drop' && route(i)) {
      s.outing = null
      walks(i)
    } else if (v === 'wear' && d.stamps.length) {
      s.scarfId = s.scarfId === i ? -1 : i
      walks(i)
    } else if (v === 'keep' && preview) {
      D.keep(s, i, preview)
      preview = null
      drafts[i] = ''
      focus = 0
      talk(i)
    } else if (v === 'pin' && e) {
      if (!D.pin(s, i, e))
        return toast(t('Unpin a page first.', '\u8bf7\u5148\u53d6\u6d88\u4e00\u6bb5\u7f6e\u9876。', '\u5148\u306b\u4e00\u3064\u56fa\u5b9a\u3092\u5916\u3057\u3066\u304f\u3060\u3055\u3044。'))
      if (!e.pin && focus === k) focus = 0
      const y = ui.querySelector('.paper').scrollTop
      talk(i)
      ui.querySelector('.paper').scrollTop = y
    } else if (v === 'forget' && e) {
      return page(
        i,
        'talk',
        hint(
          t(
            'Remove both lines from this notebook and future conversations?',
            '\u4ece\u624b\u5e10\u548c\u4eca\u540e\u7684\u5bf9\u8bdd\u8bb0\u5fc6\u4e2d\u79fb\u9664\u8fd9\u6bb5\u95ee\u7b54\u5417？',
            '\u3053\u306e\u3084\u308a\u3068\u308a\u3092\u624b\u5e33\u3068\u4eca\u5f8c\u306e\u4f1a\u8a71\u306e\u8a18\u61b6\u304b\u3089\u6d88\u3057\u307e\u3059\u304b？',
          ),
        ) +
          '<blockquote dir="auto">' +
          esc(e.ask) +
          '</blockquote>' +
          field(
            button(i, 'talk', 'Cancel') +
              button(i, 'erase', t('Forget this', '\u5fd8\u8bb0\u8fd9\u6bb5\u8bdd', '\u3053\u306e\u4f1a\u8a71\u3092\u5fd8\u308c\u308b'), 'primary', '', k),
          ),
      )
    } else if (v === 'erase' && e) {
      if (focus === k) focus = 0
      rows.splice(rows.indexOf(e), 1)
      talk(i)
    } else if (v === 'album' && card?.id === i && card.r === k) {
      if (s.photos.length >= 24) return toast('Your album is full. Export this postcard as a JPG.')
      const saved = card
      const { id } = await host.media.put({ dataUrl: saved.dataUrl })
      if (!editable() || card !== saved || !id) return
      if (!s.photos.some((p) => p.id === id))
        s.photos.unshift({ id, sender: i, r: k, at: Date.now(), m: d.stamps.find((x) => x.r === k).m })
      toast('Postcard kept in your journal.')
    } else return
    redraw()
    await save()
  }
  return { act, cancel, suspend, link, banner, ready, launch, title, short, outings }
}
