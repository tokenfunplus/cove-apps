// A saved answer owns its preview. Trial edits live only as long as the card is open.
(() => {
  const $ = q => document.querySelector(q)
  const labels = {
    language: ['English','简体中文','日本語','한국어'],
    change: ['Switch language','切换语言','言語を切り替える','언어 바꾸기'],
    add: ['Try a caption','试加短字','ひとことを試す','한마디 넣어 보기'],
    hint: ['Type a catchphrase','写一句口头禅','口ぐせを入力','말버릇을 적어 보세요'],
    finishes: ['Finish','材质','仕上げ','재질'],
    holo: ['Holo','闪膜','ホロ','홀로'],
    gloss: ['Gloss','亮面','光沢','유광'],
    matte: ['Matte','哑光','マット','무광'],
    preview: ['Shine is a screen effect only.','闪光效果仅供屏幕预览。','光沢は画面だけの効果です。','반짝임은 화면에만 보여요.'],
    flip: ['Details','详情','詳細','상세'],
    back: ['Preview','预览','プレビュー','미리보기'],
    reset: ['Reset trial','重置试贴','元に戻す','원래대로'],
    open: ['Remix in panel','到侧栏再创作','パネルでアレンジ','패널에서 편집'],
    app: ['Open app','打开应用','アプリを開く','앱 열기'],
    prev: ['Previous sticker','上一张','前のステッカー','이전 스티커'],
    next: ['Next sticker','下一张','次のステッカー','다음 스티커'],
    badType: ['Try different letters. This caption is blank.','这段字无法显示，请换个短句。','文字を表示できません。別の言葉を試してください。','글자가 보이지 않아요. 다른 문구를 써 보세요.'],
    missing: ['Only the saved notes are available.','这里只能查看当时的文字。','保存したメモだけを表示できます。','저장된 메모만 볼 수 있어요.'],
    empty: ['No saved sticker. Choose a sticker in Peel Club and attach it to a new message.','没有保存贴纸。请在 Peel Club 中选择贴纸，附到新消息里。','保存したステッカーがありません。Peel Club で選んで新しいメッセージに添付してください。','저장된 스티커가 없어요. Peel Club에서 스티커를 골라 새 메시지에 첨부하세요.'],
    failed: ['Reopen this answer to load the saved sticker.','请重新打开这条回复以载入贴纸。','この返信を開き直してください。','답변을 다시 열어 스티커를 불러오세요.'],
    blocked: ['Couldn’t open the panel. Your trial is still here.','侧栏未能打开。试贴还在这里。','パネルを開けません。試した内容はここに残っています。','패널을 열지 못했어요. 편집 내용은 여기에 남아 있어요.'],
    ideas: [
      ['Snack patrol','BRB!','Big mood'],
      ['零食巡逻队','马上回来','我本人'],
      ['おやつ係','またね！','わかる'],
      ['간식 순찰대','금방 와','내 마음'],
    ],
  }
  const languages = ['en','zh','ja','ko']
  const signature = /(?:^|\n)Peel Club · (en|zh|ja|ko)\s*$/
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const card = $('#saved-card'), proof = $('#proof'), front = $('#front')
  const caption = $('#caption'), sticker = $('#sticker'), open = $('#open')
  let locale = 0, index = 0, items, trial, canTransfer, ready, pending, invalidCaption, stamp, sequence = 0
  const trials = new Map()
  const t = key => labels[key][locale]
  function title(button, value) {
    button.title = value
    button.setAttribute('aria-label',value)
  }
  function localize() {
    document.documentElement.lang = ['en','zh-Hans','ja','ko'][locale]
    $('#language').textContent = t('language')
    title($('#language'), t('change') + ' · ' + labels.language[(locale+1)%4])
    for (const node of card.querySelectorAll('[data-msg]')) node.textContent = t(node.dataset.msg)
    for (const key of ['prev','next','reset']) title($('#'+key),t(key))
    $('#notes').setAttribute('aria-label', t('flip'))
    $('#finishes').setAttribute('aria-label',t('finishes'))
    caption.placeholder = t('hint')
    $('#suggestions').replaceChildren(...t('ideas').map(text => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = text
      b.onclick = () => {
        caption.value = trial.text === text ? '' : text
        edit()
      }
      return b
    }))
    sync()
  }
  function sync() {
    $('#counter').textContent = trial.text.length + ' / 24'
    for (const b of card.querySelectorAll('#suggestions button')) b.setAttribute('aria-pressed',trial.text === b.textContent)
    for (const b of card.querySelectorAll('button[data-finish]')) b.setAttribute('aria-pressed',trial.finish === b.dataset.finish)
    $('#flip').textContent = t(trial.notes ? 'back' : 'flip')
    $('#flip').setAttribute('aria-expanded',String(trial.notes))
    $('#flip').hidden = !ready
    $('#tools').hidden = !ready
    $('#reset').hidden = !ready
    $('#reset').disabled = !trial.text && trial.finish === trial.start && trial.variant === 0 && !trial.notes
    $('#open span').textContent = t(ready && canTransfer ? 'open' : 'app')
    open.hidden = !(ready && canTransfer || cove.supports('ui.openPanel'))
    front.hidden = trial.notes || !ready
    $('#notes').hidden = !front.hidden
    proof.toggleAttribute('data-notes',front.hidden)
    open.disabled = !!(pending || invalidCaption)
    $('#status').textContent = !ready ? t('missing') : invalidCaption ? t('badType') : ''
  }
  function edit() {
    trial.text = caption.value
    trial.notes = false
    trial.variant = 0
    sync()
    render()
  }
  async function show(i) {
    index = i
    const item = items[i]
    if (!trials.has(i)) {
      const detail = String(item.detail || '').trim().toLowerCase()
      const start = ['matte','gloss'].find(f => labels[f].some(label => detail.endsWith(label.toLowerCase()))) || 'holo'
      trials.set(i,{text:'',finish:start,start,notes:false,variant:0})
    }
    trial = trials.get(i)
    caption.value = trial.text
    $('#position').textContent = (i+1) + ' / ' + items.length
    $('#name').textContent = item.label || 'Peel Club'
    $('#detail').textContent = item.detail || ''
    const notes = String(item.content || '').replace(signature,'').trim()
    $('#notes').textContent = [item.label,item.detail].filter(part => part && !notes.includes(part)).concat(notes).join('\n')
    $('#notes').scrollTop = 0
    sticker.setAttribute('aria-label',item.label || 'Peel Club')
    await render()
  }

  // Reuse the physical preview renderer, strictly with the reviewed local rasters.
  async function render() {
    const run = ++sequence
    const item = items[index]
    const previews = Array.isArray(item.previews) ? item.previews.slice(0,2) : []
    const src = previews[trial.variant]?.image || item.thumbnail
    const flip = $('#switch')
    flip.hidden = previews.length < 2
    proof.toggleAttribute('data-many', !flip.hidden)
    if (!flip.hidden) flip.textContent = previews[trial.variant ? 0 : 1].label
    stamp = null
    open.disabled = true
    try {
      if (typeof src !== 'string' || src.length > 240000 ||
          !/^data:image\/(?:png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(src)) throw Error()
      const text = trial.variant ? '' : trial.text.trim()
      const layers = [{src, x:500, y:text?385:500, angle:0, size:text?710:946}]
      if (text) layers.push({text, x:500, y:820, angle:-5, size:610, style:'jelly', color:'#ec1668'})
      const draw = layers => Press.compose({layers,edge:0,line:0,paper:'#ffffff',stroke:'#ff3f92'},720)
      let result, invalid = false
      try {
        result = await draw(layers)
      } catch (err) {
        if (!text || sequence !== run) throw err
        result = await draw(layers.slice(0,1))
        invalid = true
      }
      if (sequence !== run) return
      invalidCaption = invalid
      stamp = Press.stamp(result.face,trial.variant ? 'matte' : trial.finish)
      proof.toggleAttribute('data-caption',!!text && !invalid)
      stamp.draw(sticker,rest(),.44)
      ready = true
    } catch {
      if (sequence !== run) return
      invalidCaption = ready = false
    }
    sync()
  }
  const rest = () => trial.variant || trial.text.trim() || trial.finish==='matte' ? 0 : .023
  let frame, spot = .44, lift = 0
  const scene = $('#scene')
  function tilt(x, y) {
    if (reduced.matches || !stamp || front.hidden || trial.variant) return
    front.style.setProperty('--x', -8*y + 'deg')
    front.style.setProperty('--y', 12*x + 'deg')
    spot = .44+x*.95+y*.45
    lift = trial.finish === 'matte' ? 0 : Math.max(rest(),.26*Math.max(0,x+y))
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0
      stamp?.draw(sticker,lift,spot)
    })
  }
  scene.onpointermove = e => {
    const box = scene.getBoundingClientRect()
    tilt((e.clientX-box.left)/box.width-.5,(e.clientY-box.top)/box.height-.5)
  }
  scene.onpointerleave = () => tilt(0,0)

  async function start() {
    await cove.ready
    const snapshot = cove.ui.getContext().snapshot
    items = Array.isArray(snapshot?.items) ? snapshot.items : []
    locale = Math.max(0,languages.indexOf(String(items[0]?.content).match(signature)?.[1]))
    if (!items.length) {
      $('#empty').textContent = snapshot?.text || t('empty')
      return
    }
    canTransfer = cove.supports('ui.openPanelWithDraft')
    $('#prev').onclick = () => show((index+items.length-1)%items.length)
    $('#next').onclick = () => show((index+1)%items.length)
    $('#language').onclick = () => {
      locale = (locale+1)%4
      localize()
    }
    $('#reset').onclick = () => {
      trials.delete(index)
      show(index)
      caption.focus()
    }
    $('#flip').onclick = () => {
      trial.notes = !trial.notes
      sync()
      if (trial.notes) $('#notes').focus({preventScroll:true})
    }
    $('#notes').onkeydown = e => {
      if (e.key === 'Escape' && ready) {
        trial.notes = false
        sync()
        $('#flip').focus()
      }
    }
    $('#switch').onclick = () => {
      trial.variant = trial.variant ? 0 : 1
      trial.notes = false
      render()
    }
    caption.oninput = edit
    for (const b of card.querySelectorAll('button[data-finish]')) b.onclick = () => {
      trial.finish = b.dataset.finish
      edit()
    }
    open.onclick = async () => {
      if (pending) return
      pending = open.disabled = true
      try {
        const result = ready && canTransfer
          ? await cove.ui.openPanelWithDraft(JSON.stringify({index, text: trial.text.trim(), finish: trial.finish}))
          : await cove.ui.openPanel()
        if (!result?.ok) throw Error()
      } catch {
        $('#status').textContent = t('blocked')
      } finally {
        pending = false
        open.disabled = !!invalidCaption
      }
    }
    await show(0)
    localize()
    $('#empty').hidden = true
    $('#proof nav').hidden = items.length === 1
    proof.hidden = $('#letter').hidden = false
  }
  function fit() {
    if (!cove.supports('ui.setInlineHeight')) return
    let last
    new ResizeObserver(() => {
      const height = Math.min(600,Math.max(120,Math.ceil(card.getBoundingClientRect().height)))
      if (last === height) return
      last = height
      cove.ui.setInlineHeight(height).catch(() => {})
    }).observe(card)
  }
  start().then(fit).catch(() => {
    $('#empty').hidden = false
    $('#empty').textContent = t('failed')
  })
})()
