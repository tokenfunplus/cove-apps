;(() => {
  // Work only from the immutable source pixels. An edge-connected mask keeps
  // white details enclosed by a dark garment intact, even at high tolerance.
  function edgeMask(source) {
    const {width:w,height:h,data} = source
    const count = w*h
    const output = new ImageData(w,h)
    const seen = new Uint8Array(count), queue = new Int32Array(count)
    return tolerance => {
      output.data.set(data)
      seen.fill(0)
      const limit = Math.round(tolerance*1.32)+10
      let end = 0
      function visit(i) {
        if (seen[i]) return
        seen[i] = 1
        const p = i*4
        const distance = 255-Math.min(data[p],data[p+1],data[p+2])
        if (data[p+3] && distance>limit) return
        output.data[p+3] = data[p+3]*Math.max(0,(distance-limit+10)/10)
        queue[end++] = i
      }
      for (let x=0; x<w; x++) { visit(x); visit(count-w+x) }
      for (let i=0; i<count; i+=w) { visit(i); visit(i+w-1) }
      for (let start=0; start<end; start++) {
        const i = queue[start]
        if (i>=w) visit(i-w)
        if (i<count-w) visit(i+w)
        if (i%w) visit(i-1)
        if (i%w<w-1) visit(i+1)
      }
      return output
    }
  }

  function bounds({width:w,height:h,data}) {
    let left=w,top=h,right=-1,bottom=-1
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      if (!data[4*(y*w+x)+3]) continue
      if (x<left) left=x
      if (x>right) right=x
      if (y<top) top=y
      if (y>bottom) bottom=y
    }
    return right<left ? null : [left,top,right-left+1,bottom-top+1]
  }

  // Include the data URL prefix and base64 overhead in the storage budget.
  // Browsers without a WebP encoder return PNG, which also preserves alpha.
  function encode(preview,rect) {
    const out = document.createElement('canvas')
    const [x,y,w,h] = rect
    let scale = Math.min(1,720/Math.max(w,h))
    for (let i=0; i<10; i++) {
      out.width = Math.max(1,Math.round(w*scale))
      out.height = Math.max(1,Math.round(h*scale))
      const ctx = out.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(preview,x,y,w,h,0,0,out.width,out.height)
      const url = out.toDataURL('image/webp',i===0 ? .93 : .86)
      if (!/^data:image\/(webp|png);base64,/.test(url)) break
      if (url.length<120000) return url
      scale *= Math.min(.92,.94*Math.sqrt(119999/url.length))
    }
    return null
  }

  function readPhoto(file) {
    return new Promise((resolve,reject)=>{
      if (!file || file.size>25000000 || !/^image\/(jpeg|png|webp|avif|gif|heic|heif|bmp)$/i.test(file.type)) return reject()
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onabort = reader.onerror = () => reject()
      reader.readAsDataURL(file)
    })
  }

  const styles = `
    #box:has(.closet-import) { background:#fffdf7; color:#24191a; --accent:#6b162c; max-height:94dvh }
    #box:has(.closet-import) h2 { font:500 30px/1.18 var(--serif,Georgia,serif); margin-bottom:20px }
    .closet-import { display:grid; gap:14px; clear:both; --line:#d8cbc0 }
    .closet-import [hidden] { display:none !important }
    .closet-import button { min-height:43px; border-radius:4px; font-size:14px; font-weight:600; padding:8px 14px }
    .closet-import .wine { background:#6b162c; color:#fffdf7 }
    .closet-import .quiet { color:#6b162c; border:1px solid var(--line) }
    .closet-import .area { background:#f6f1e9; border:1px dashed #a8867d; border-radius:5px;
      padding:clamp(20px,5vh,41px) 14px; display:grid; text-align:center; gap:10px; justify-items:center }
    .closet-import .area svg { color:#6b162c; width:77px }
    .closet-import strong { font-size:16px; font-weight:580 }
    .closet-import small { color:#6d584f; font-size:13px; line-height:1.45; display:block }
    .closet-import .stage { height:clamp(135px,33dvh,312px); display:grid; place-items:center; padding:13px;
      border:1px solid var(--line); border-radius:4px; background:repeating-conic-gradient(#f5f1ec 0 25%,#fffdf7 0 50%) 50%/22px 22px }
    .closet-import:has(.cut:checked) .stage { height:clamp(135px,calc(92dvh - 490px),312px) }
    .closet-import canvas { display:block; width:100%; height:100%; min-height:0; min-width:0; object-fit:contain }
    .closet-import.drag .area,.closet-import.drag .stage { outline:2px solid #6b162c; outline-offset:3px }
    .closet-import .sources { display:flex; gap:8px; flex-wrap:wrap }
    .closet-import .sources button { flex:auto }
    .closet-import .fields,.closet-import label { display:grid; gap:7px; font-size:14px }
    .closet-import .fields { gap:13px }
    .closet-import .check { display:flex; gap:9px; align-items:center }
    .closet-import .name { color:#24191a; font-size:16px; width:100%; padding:10px 12px; border-radius:4px; border:1px solid var(--line); background:#fff }
    .closet-import input { margin:0; accent-color:#6b162c }
    .closet-import input[type=checkbox] { width:18px; height:18px }
    .closet-import input[type=range] { width:100%; height:26px }
    .closet-import .tol { padding:12px 14px; background:#f6f1e9; border-radius:4px }
    .closet-import output { float:right; font-variant-numeric:tabular-nums; color:#6b162c }
    .closet-import .message { color:#81273c; font-size:14px }
    .closet-import .message:empty { display:none }
    .closet-import .foot { display:flex; justify-content:flex-end; padding-top:13px; border-top:1px solid var(--line); gap:8px }
    .closet-import .foot .wine { flex:1 }
    @media(max-width:435px) { #box:has(.closet-import) h2 { font-size:24px; line-height:1.45 } }
    @media(max-height:560px) { .closet-import { gap:9px } .closet-import .area { padding:12px } }
  `
  let cancelLast
  window.addPiece = function addPiece(slot) {
    cancelLast?.()
    const category = T(
      ['Outerwear','Top','Bottoms','Bag','Shoes','Accessory'],
      ['外套','上衣','下装','包袋','鞋履','配饰'],
      ['アウター','トップス','ボトムス','バッグ','シューズ','アクセサリー']
    )[slot]
    const choose = T('Choose photo','选择照片','写真を選ぶ')
    const busy = T('Preparing preview…','正在生成预览…','プレビューを作成中…')
    box(T('Add to closet','添加到衣橱','アイテムを追加'),`
      <style>${styles}</style>
      <div class="closet-import">
        <input hidden class="file" type="file" accept="image/*">
        <div class="area">
          <svg viewBox="0 0 86 56" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
            <path d="M36 11a7 7 0 1 1 11 6q-4 2-4 6L6 43q-5 5 2 5h70q7 0 2-5L43 23"/>
            <path d="M67 6v14M60 13h14"/>
          </svg>
          <strong>${T('Drop or paste a photo','拖入或粘贴照片','写真をドロップまたはペースト')}</strong>
          <small>JPG · PNG · WebP &nbsp; / &nbsp; 25 MB</small>
        </div>
        <div class="stage" hidden><canvas role="img" aria-label="${T('Piece preview','单品预览','アイテムのプレビュー')}"></canvas></div>
        <div class="sources">
          <button type="button" class="pick wine">${choose}</button>
          <button type="button" class="cove quiet" hidden>${T('Cut out with Cove','用 Cove 抠图','Cove で切り抜く')}</button>
        </div>
        <small class="host-help" hidden>${T('Cove opens its own photo picker. Review the cutout before sharing it with The Edit.','Cove 会打开单独的照片选择器。确认抠图效果后再将结果交给 The Edit。','Cove で別途写真を選びます。切り抜きを確認してから The Edit に渡せます。')}</small>
        <div class="fields" hidden>
          <label class="check"><input type="checkbox" class="cut">${T('Remove white background','去除白色背景','白い背景を取り除く')}</label>
          <label class="tol" hidden>
            <span><output>20</output>${T('Tolerance','容差','許容度')}</span>
            <input type="range" min="0" max="100" value="20">
            <small>${T('Only light areas connected to the outer edge change.','只处理与图片边缘相连的浅色区域。','画像の端につながる明るい部分だけを取り除きます。')}</small>
          </label>
          <label>${T('Piece name','单品名称','アイテム名')}<input class="name" type="text" maxlength="42" autocomplete="off" value="${category}"></label>
        </div>
        <div class="message" role="status"></div>
        <div class="foot">
          <button type="button" class="cancel">${T('Cancel','取消','キャンセル')}</button>
          <button type="button" class="save wine" hidden>${T('Add to closet','添加到衣橱','追加する')}</button>
        </div>
      </div>`)
    return new Promise(resolve => {
      const dialog = document.querySelector('#box')
      const root = dialog.querySelector('.closet-import')
      const el = name => root.querySelector(name)
      const file = el('.file'), pick = el('.pick'), coveButton = el('.cove')
      const preview = el('canvas'), ctx = preview.getContext('2d',{willReadFrequently:true})
      const cut = el('.cut'), slider = el('[type=range]'), save = el('.save'), status = el('.message')
      const listeners = new AbortController()
      let source, remove, rect, loading = false, finished = false
      function finish(result) {
        if (finished) return
        finished = true
        listeners.abort()
        observer.disconnect()
        if (root.isConnected) {
          if (dialog.open) closeBox()
          preview.width = 0
          root.remove()
        }
        if (cancelLast === cancel) cancelLast = undefined
        resolve(result)
      }
      const cancel = () => finish(null)
      cancelLast = cancel
      const observer = new MutationObserver(()=>{if (!root.isConnected) cancel()})
      observer.observe(dialog,{childList:true})
      const on = (target,key,fn) => target.addEventListener(key,fn,{signal:listeners.signal})
      on(dialog,'close',()=>{if(!dialog.open) cancel()})
      el('.cancel').onclick = cancel

      function render() {
        const data = cut.checked ? remove(Number(slider.value)) : source
        ctx.putImageData(data,0,0)
        rect = bounds(data)
        el('.tol').hidden = !cut.checked
        el('output').textContent = slider.value
        save.disabled = loading || !rect
        status.textContent = rect ? '' : T('No visible item. Lower the tolerance or choose another photo.','未发现可见单品，请调低容差或选择其他照片。','アイテムが見えません。許容度を下げるか別の写真を選んでください。')
      }
      function submit() {
        if (!rect || loading || finished) return
        const src = encode(preview,rect)
        if (src) finish({name:el('.name').value.trim() || category,src})
        else status.textContent = T('Try a smaller image.','请尝试小一点的图片。','小さな画像をお試しください。')
      }
      async function load(item,host=false) {
        if (finished || loading) return
        loading = save.disabled = pick.disabled = coveButton.disabled = true
        status.textContent = host ? T('Choose a photo in Cove…','请在 Cove 中选择照片…','Cove で写真を選んでください…') : busy
        try {
          const result = host ? await window.cove.images.removeBackground() : null
          if (finished || (host && !result)) { status.textContent=''; return }
          const src = host ? result.dataUrl : await readPhoto(item)
          if (host && !/^data:image\/png;base64,/i.test(src)) throw Error()
          const image = new Image()
          image.src = src
          await image.decode()
          if (finished) return
          const {naturalWidth:w,naturalHeight:h} = image
          const scale = Math.min(1,900/Math.max(w,h))
          preview.width = Math.max(1,Math.round(w*scale))
          preview.height = Math.max(1,Math.round(h*scale))
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(image,0,0,preview.width,preview.height)
          source = ctx.getImageData(0,0,preview.width,preview.height)
          remove = edgeMask(source)
          cut.checked = false
          slider.value = '20'
          el('.area').hidden = el('.host-help').hidden = true
          el('.stage').hidden = el('.fields').hidden = save.hidden = false
          pick.className = 'pick quiet'
          pick.textContent = T('Replace photo','更换照片','写真を変更')
          render()
        } catch {
          status.textContent = host
            ? T('Check the Cove permission and local model, or choose a photo here.','请检查 Cove 权限和本地模型，或直接选择照片。','Cove の権限とローカルモデルを確認するか、ここで写真を選んでください。')
            : T('Choose a JPG, PNG or WebP up to 25 MB.','请选择 25 MB 以内的 JPG、PNG 或 WebP 照片。','25 MB 以下の JPG、PNG、WebP を選んでください。')
        } finally {
          loading = pick.disabled = coveButton.disabled = false
          save.disabled = !rect
        }
      }
      cut.onchange = slider.oninput = render
      save.onclick = submit
      el('.name').onkeydown = e=>{ if (e.key==='Enter' && !e.isComposing) submit() }
      pick.onclick = () => file.click()
      file.onchange = () => {
        if (file.files[0]) load(file.files[0])
        file.value = ''
      }
      on(document,'paste',e=>{
        const photo = Array.from(e.clipboardData?.files || []).find(f=>f.type.startsWith('image/'))
        if (photo) { e.preventDefault(); load(photo) }
      })
      on(document,'dragover',e=>{ e.preventDefault(); root.classList.add('drag') })
      on(document,'dragleave',()=>root.classList.remove('drag'))
      on(document,'drop',e=>{
        e.preventDefault()
        root.classList.remove('drag')
        load(e.dataTransfer?.files[0])
      })
      coveButton.onclick = () => load(null,true)
      const host = window.cove
      if (host) Promise.resolve(host.ready).then(()=>{
        if (finished || !host.supports?.('images.removeBackground') || !host.images?.removeBackground) return
        coveButton.hidden = false
        el('.host-help').hidden = !!source
      }).catch(()=>{})
    })
  }
})()
