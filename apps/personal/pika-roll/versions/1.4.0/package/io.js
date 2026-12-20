// Cove beta.26 permits data: images inside the app. Its file tools accept
// text only, so the user saves the JPEG through the image's native menu.
;(() => {
  const labels = [
    {
      lang: 'en', title: 'Save your photo', preparing: 'Preparing JPEG…',
      photo: 'Finished photo', close: 'Close', done: 'Done',
      pointer: 'Right-click the photo or press and hold it.',
      action: 'Choose Save Image or Copy Image from the menu.',
      zoom: 'Actual size', fit: 'Fit photo', error: 'Couldn’t make a JPEG. Try a smaller photo.'
    },
    {
      lang: 'zh-Hans', title: '保存照片', preparing: '正在生成 JPEG…',
      photo: '处理后的照片', close: '关闭', done: '完成',
      pointer: '右键点击或长按照片。',
      action: '在菜单中选择“存储图像”或“复制图像”。',
      zoom: '原始大小', fit: '适应窗口', error: '无法生成 JPEG，请尝试尺寸较小的照片。'
    },
    {
      lang: 'ja', title: '写真を保存', preparing: 'JPEG を作成中…',
      photo: '仕上がった写真', close: '閉じる', done: '完了',
      pointer: '写真を右クリックまたは長押しします。',
      action: 'メニューから「画像を保存」または「画像をコピー」を選んでください。',
      zoom: '原寸表示', fit: '全体表示', error: 'JPEG を作成できませんでした。小さな写真でお試しください。'
    }
  ]

  const css = `
    :host { all:initial; color-scheme:light }
    * { box-sizing:border-box }
    [hidden] { display:none !important }
    dialog {
      --red:#c82840; --ink:#501e2b;
      width:min(1032px,calc(100vw - 36px)); max-width:none;
      max-height:calc(100vh - 36px); max-height:calc(100dvh - 36px);
      padding:0; border:1px solid #fae6dc; border-radius:24px; overflow:auto;
      margin:auto; color:var(--ink); background:#fffaf2;
      font:500 14px/1.45 ui-rounded,"Hiragino Sans","PingFang SC",system-ui,sans-serif;
      box-shadow:0 12px 64px #43031d40; text-align:start;
      overscroll-behavior:contain; -webkit-text-size-adjust:100%;
    }
    dialog.compact { width:min(570px,calc(100vw - 36px)) }
    dialog[open] { display:flex; flex-direction:column }
    dialog.ready { height:100vh; height:100dvh }
    dialog::backdrop { background:rgb(44 8 22 / .67); backdrop-filter:blur(6px) }
    header,footer { display:flex; flex:none; align-items:center; gap:14px; padding:16px 20px }
    header { padding-block:13px }
    .camera { width:43px; height:43px; flex:none; transform:rotate(-7deg) }
    .name { min-width:0; flex:1 }
    h2,p,figure { margin:0 }
    h2 { font:800 20px/1.3 ui-rounded,system-ui,sans-serif; letter-spacing:-.025em }
    .file { display:flex; flex-wrap:wrap; align-items:baseline; column-gap:8px; color:#80505a; font-size:12px }
    .file span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
    .file b { font-weight:600; font-variant-numeric:tabular-nums }
    button { cursor:pointer; flex:none; color:var(--red); border:0; background:#fce6e4;
      border-radius:24px; font-family:inherit; font-size:14px; line-height:1.3;
      font-weight:700; min-height:42px; padding:0 15px; display:flex; align-items:center;
      justify-content:center; gap:7px; touch-action:manipulation }
    button:hover { background:#ffd6d7 }
    button:active { transform:scale(.97) }
    button:focus-visible,img:focus-visible { outline:3px solid #a61a36; outline-offset:3px }
    button svg { width:19px; height:19px }
    .close { width:42px; padding:0 }
    .zoom { padding:0 12px; background:transparent; color:#9e2c42 }
    .done { color:white; background:var(--red); min-width:100px; min-height:44px; margin-left:auto }
    .done:hover { background:#ab1a36 }
    figure { display:flex; flex:1 1 0; overflow:auto; min-height:105px; padding:20px; isolation:isolate;
      background:radial-gradient(#e499a260 1px,transparent 1.2px) 0 0/13px 13px,#f9dcde;
      border-block:1px solid #f3cad0; overscroll-behavior:contain; touch-action:auto }
    img { display:block; flex:none; margin:auto; width:auto; height:auto; max-width:100%; max-height:100%;
      object-fit:contain; outline:5px solid #fff; box-shadow:0 5px 17px #72253733;
      -webkit-user-select:auto; user-select:auto; -webkit-touch-callout:default; -webkit-user-drag:element;
      touch-action:auto; pointer-events:auto }
    figure.actual img { max-width:none; max-height:none }
    .status { margin:auto; text-align:center; color:#7a2a3d; font-weight:650 }
    .guide { font-weight:750; font-size:15px }
    .actions { font-size:13px; margin-top:3px; color:#74424e }
    @media(max-width:610px) {
      dialog,dialog.compact { width:calc(100vw - 20px); max-height:calc(100vh - 24px);
        max-height:calc(100dvh - 24px); border-radius:19px }
      header,footer { padding:13px; gap:7px }
      h2 { font-size:17px }
      .camera { width:34px; height:34px }
      .zoom span { display:none }
      .zoom { padding:0; width:40px }
      .done { min-width:72px }
      .guide { font-size:14px }
      figure { padding:14px }
    }
    @media(max-width:400px) {
      .camera { display:none }
      .file span { max-width:100% }
      footer { flex-wrap:wrap }
      .done { width:100% }
    }
    @media(max-height:520px) {
      header,footer { padding:6px 12px }
      footer { flex-wrap:nowrap }
      .done { width:auto; min-height:38px }
      .camera { display:none }
      figure { padding:12px }
      .guide,.actions { font-size:12px }
      h2 { font-size:16px }
      .file span { display:none }
    }`

  // Preserve the JFIF/Exif header ahead of the optional JPEG COM segment.
  async function creditJpeg(blob, text) {
    if (!text) return blob
    const data = new TextEncoder().encode(text)
    const header = new Uint8Array(await blob.slice(0,6).arrayBuffer())
    if (header[0] !== 255 || header[1] !== 216 || data.length > 65533) return blob
    const offset = header[2] === 255 && (header[3] === 224 || header[3] === 225)
      ? 4 + header[4]*256 + header[5] : 2
    const length = data.length + 2
    const marker = Uint8Array.of(255,254,length >> 8,length & 255)
    return new Blob([blob.slice(0,offset),marker,data,blob.slice(offset)],{type:'image/jpeg'})
  }

  function jpeg(canvas, filename) {
    const credits = locationAttribution(filename)
    return new Promise((resolve,reject) => {
      canvas.toBlob(blob => {
        if (blob?.type !== 'image/jpeg') return reject()
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reader.onabort = () => reject()
        creditJpeg(blob,credits).then(image => reader.readAsDataURL(image)).catch(reject)
      },'image/jpeg',.96)
    })
  }

  let dismiss
  window.savePhoto = async function savePhoto(canvas, filename, lang = 0) {
    dismiss?.()
    const text = labels[lang] || labels[0]
    const host = document.createElement('div')
    const root = host.attachShadow({mode:'open'})
    // Only static markup and our own translation strings go into this template.
    root.innerHTML = `<style>${css}</style>
      <dialog lang="${text.lang}" class="compact" aria-labelledby="title" aria-describedby="help">
        <header>
          <svg class="camera" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#c82840" d="M4 16a5 5 0 0 1 5-5h5l2-4h15l2 4h6a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/>
            <circle cx="23" cy="25" r="10" fill="#fff9e9"/><circle cx="23" cy="25" r="7" fill="#642337"/>
            <circle cx="20" cy="22" r="2.2" fill="#ffc1cf"/><rect x="34" y="15" width="6" height="4" rx="1" fill="#ffdea3"/>
          </svg>
          <div class="name"><h2 id="title">${text.title}</h2><p class="file"><span></span><b></b></p></div>
          <button type="button" class="zoom" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round">
              <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/><path class="plus" d="M10 7v6"/>
            </svg><span></span>
          </button>
          <button type="button" class="close" aria-label="${text.close}">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"><path d="m6 6 12 12M6 18 18 6"/></svg>
          </button>
        </header>
        <figure>
          <p class="status" role="status">${text.preparing}</p>
          <img hidden alt="${text.photo}" tabindex="0" draggable="true" aria-describedby="help">
        </figure>
        <footer>
          <div id="help" hidden><p class="guide">${text.pointer}</p><p class="actions">${text.action}</p></div>
          <button type="button" class="done">${text.done}</button>
        </footer>
      </dialog>`
    const get = s => root.querySelector(s)
    const dialog = get('dialog'), image = get('img'), view = get('figure'), zoom = get('.zoom')
    const file = String(filename || 'Pika Roll').split(/[\\/]/).pop().replace(/\.(png|webp|jpe?g)$/i,'')+'.jpg'
    get('.file span').textContent = file
    get('.file span').title = file
    const cleanup = () => {
      if (dismiss === close) dismiss = undefined
      observer.disconnect()
      image.removeAttribute('src')
      host.remove()
    }
    const close = () => { dialog.close(); cleanup() }
    dismiss = close
    const observer = new ResizeObserver(() => {
      zoom.hidden = image.hidden || (image.naturalWidth <= view.clientWidth-40 && image.naturalHeight <= view.clientHeight-40)
    })
    const setZoom = full => {
      view.classList.toggle('actual',full)
      const label = full ? text.fit : text.zoom
      zoom.setAttribute('aria-label',label)
      zoom.title = get('.zoom span').textContent = label
      get('.plus').style.display = full ? 'none' : ''
      view.scrollLeft = (view.scrollWidth-view.clientWidth)/2
      view.scrollTop = (view.scrollHeight-view.clientHeight)/2
    }
    zoom.onclick = () => setZoom(!view.classList.contains('actual'))
    get('.done').onclick = get('.close').onclick = close
    dialog.onclose = cleanup
    dialog.onclick = event => {
      event.stopPropagation()
      if (event.target !== dialog) return
      const r = dialog.getBoundingClientRect()
      if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) close()
    }
    // Keep editor shortcuts and gesture handlers away from this preview.
    for (const key of ['keydown','pointerdown','contextmenu','touchstart','dragstart','paste']) {
      dialog.addEventListener(key,event=>event.stopPropagation())
    }
    // Dropping the preview back onto itself should not replace an editor photo.
    dialog.ondragover = dialog.ondrop = event => {
      event.stopPropagation()
      event.preventDefault()
    }
    document.body.append(host)
    dialog.showModal()
    try {
      const src = await jpeg(canvas,file)
      if (!dialog.open) return
      image.src = src
      await image.decode()
      if (!dialog.open) return
      const w = image.naturalWidth, h = image.naturalHeight
      get('.file b').textContent = 'JPEG · '+w+' × '+h
      dialog.classList.toggle('compact',w<=h)
      dialog.classList.add('ready')
      get('.status').hidden = true
      image.hidden = get('#help').hidden = false
      setZoom(false)
      observer.observe(view)
      if (root.activeElement === get('.close')) image.focus({preventScroll:true})
    } catch {
      if (dialog.open) get('.status').textContent = text.error
    }
  }
})()
