(() => {
  'use strict'
  const host = window.StitchHost
  const {clamp, samples, scan, detect, segments, paint, slices} = window.ScrollTools
  const covers = window.ScrollTools.coverHistory()
  const $ = id => document.getElementById(id)
  const app = $('app'), dialog = $('dialog'), fileInput = $('files')
  const canvas = () => document.createElement('canvas')
  const text = (en, zh) => chinese ? zh : en
  const tick = () => new Promise(resolve => requestAnimationFrame(resolve))
  const limit = 12
  const px = n => n.toLocaleString('en-US') + ' px'
  const pad = n => String(n).padStart(2,'0')
  let chinese = false, busy = false, toastTimer, clue = '', seen = new Set()
  let preset, shots = [], index = 0, seam = 0, joins = [], hints = []
  let step = 'home', width = 0, height = 0, top = 0, bottom = 0, parts = [], demo = false, split = false
  let stored = false, zoom = false, before = false, cancelDrag
  const defaultCuts=()=>({by:'count',count:3,rows:1200})
  let mode='stitch', pending='stitch', board, cuts=defaultCuts()
  const single=key=>key==='redact'||key==='split'
  const currentTask=()=>tasks().find(([key])=>mode===key)[1]
  function setup(key){
    mode=key
    cuts=defaultCuts()
    board={layout:'grid',columns:Math.min(2,shots.length),cell:Math.min(960,Math.max(80,Math.min(...shots.map(s=>s.w)))),gap:12,border:12,ratio:0,color:'#fff6de'}
    size()
    if(key==='collage')return go('collage')
    if(!single(key))return go('arrange')
    updateParts()
    split=key==='split'
    go(split?'save':'mask')
  }
  function sample(key){
    const {poster,trip,pass}=window.ScrollAlbum
    if(key==='stitch')return example()
    shots=key==='collage'?[0,1,2,3].map(poster):[key==='split'?trip(text):pass(text)]
    demo=true
    setup(key)
  }
  function choose(key){
    pending=key
    fileInput.multiple=!single(key)
    fileInput.click()
  }
  const savePref = (key,value) => host.keepPref(key,value).catch(storageError)

  function say(message,hold=false) {
    clearTimeout(toastTimer)
    $('status').textContent = message
    $('status').hidden = !message
    if (!hold) toastTimer = setTimeout(()=> $('status').hidden=true, 5000)
  }
  function storageError() {
    say(text('Could not save locally. Keep this window open and check Cove access.','本地保存失败，请保留窗口并检查 Cove 权限。'))
  }
  async function working(message, task) {
    if (busy) return
    busy = true
    app.inert = true
    app.setAttribute('aria-busy','true')
    say(message,true)
    try {
      await tick()
      const result = await task()
      say(result || '')
    } catch (e) {
      say(e?.friendly || text('Could not finish. Check access or try smaller images.','没有完成。请检查权限或尝试较小的图片。'))
    } finally {
      busy = false
      app.inert = false
      app.setAttribute('aria-busy','false')
    }
  }
  function problem(en,zh) { throw {friendly:text(en,zh)} }

  const button = (action, label, cls='', attr='') =>
    '<button type="button" data-act="'+action+'" class="'+cls+'" '+attr+'>'+label+'</button>'
  const icon = (action, symbol, title, disabled=false) =>
    button(action,symbol,'square','aria-label="'+title+'" title="'+title+'"'+(disabled?' disabled':''))
  const seal = '<span class="seal" aria-hidden="true">綴</span>'
  const back = label => button('back','‹ '+label,'subtle')
  const count = (x,n) => pad(x+1)+' / '+pad(n)
  const main = (action,title) => button(action,title,'primary')
  const lang = () => button('lang',text('简体中文','English'),'chip','lang="'+text('zh-Hans','en')+'"')
  const tools = () => '<div class="tools">'+
    (step!=='home' ? button('restart',text('New','新建'),'chip') : '')+
    (host.live() ? button('proofs',text('Proofs','留样'),'chip') : '')+lang()+'</div>'
  const reference = () => clue ? '<div class="clue"><details><summary>'+text('Reference text','对照文字')+'</summary><p id="clue"></p>'+
    button('forget',text('Clear references','清除全部对照文字'),'subtle')+'</details></div>' : ''
  const tasks=()=>[
    ['stitch',text('Stitch screenshots','截图拼接'),text('Match overlaps and trim fixed bars.','自动匹配重叠，裁去固定栏。'),text('Add shots','选择截图'),text('Try a chat','聊天示例')],
    ['collage',text('Photo collage','照片拼图'),text('Build a grid or compare before and after.','网格排版，或对比前后效果。'),text('Add photos','选择照片'),text('Try four views','四景示例')],
    ['redact',text('Hide details','隐私遮盖'),text('Cover names, codes and repeated text.','遮住姓名、条码和重复文字。'),text('Open image','打开图片'),text('Try a ticket','船票示例')],
    ['split',text('Split a scroll','长图切片'),text('Cut by height or count into numbered PNGs.','按高度或数量切成有序小图。'),text('Open scroll','打开长图'),text('Try a trip plan','行程示例')]
  ]
  function home() {
    return '<section class="landing">'+tools()+
      '<div class="title"><h1>'+seal+text('Scroll Stitch','长图渡')+'</h1>'+
      '<p>'+text('Screenshot &amp; photo studio','截图与照片工坊')+'</p></div>'+
      '<div class="tasks">'+tasks().map(([key,title,detail,add,sample])=>{
        const suffix=key==='stitch'?'':'-'+key
        return '<article class="task" data-task="'+key+'">'+
          '<div class="vignette '+key+'" aria-hidden="true"><canvas id="v-'+key+'"></canvas></div>'+
          '<div class="brief"><h2>'+title+'</h2><p>'+detail+'</p></div>'+
          '<div class="launch">'+button('add'+suffix,add,key==='stitch'?'primary':'secondary','aria-label="'+title+' · '+add+'"')+
          button('sample'+suffix,sample+' →','subtle')+'</div></article>'
      }).join('')+'</div><p class="tip">'+text('Drop or paste images · PNG, JPEG or WebP · Up to 12 per project','可拖入或粘贴图片 · 支持 PNG、JPEG 和 WebP · 最多 12 张')+'</p></section>'+reference()
  }
  function illustrate(){
    const {poster,pass,trip}=window.ScrollAlbum
    const chat=chatSheet(),ticket=pass(text),tour=trip(text)
    function picture(key,draw){
      const c=$('v-'+key)
      c.width=360;c.height=212
      const ctx=c.getContext('2d')
      draw(ctx)
    }
    picture('stitch',ctx=>{
      for(let i=0;i<3;i++){
        ctx.save()
        ctx.translate(178+12*(i===1?1:-1),52+54*i)
        ctx.rotate([-.08,.04,-.05][i])
        ctx.fillStyle='#fdf5df'
        ctx.strokeStyle='#997b54';ctx.lineWidth=2
        ctx.fillRect(-137,-40,274,80);ctx.strokeRect(-137,-40,274,80)
        ctx.drawImage(chat,0,188*(i+2)+15,660,165,-132,-35,264,69)
        ctx.restore()
      }
    })
    picture('collage',ctx=>{
      ctx.translate(180,106);ctx.rotate(-.045)
      ctx.fillStyle='#fff7e4';ctx.fillRect(-124,-95,248,190)
      for(let i=0;i<4;i++)ctx.drawImage(poster(i).image,-116+i%2*119,-87+Math.floor(i/2)*89,113,84)
    })
    picture('redact',ctx=>{
      ctx.translate(180,106);ctx.rotate(.065)
      ctx.drawImage(ticket.image,-117,-95,234,191)
      ctx.fillStyle='#171719'
      ctx.fillRect(-108,-9,85,16);ctx.fillRect(-108,30,88,16)
    })
    picture('split',ctx=>{
      for(let i=0;i<3;i++){
        ctx.save();ctx.translate(72+i*106,86+i*17);ctx.rotate(-.075)
        ctx.fillStyle='#fff6df';ctx.fillRect(-52,-65,104,130)
        ctx.drawImage(tour.image,0,i*900,720,900,-48,-61,96,120)
        ctx.fillStyle='#a7311c';ctx.fillRect(-48,38,37,28)
        ctx.fillStyle='#fff6df';ctx.font='bold 20px Georgia';ctx.fillText(pad(i+1),-41,59)
        ctx.restore()
      }
    })
  }

  function receive(id,value) {
    if (seen.has(id)) return
    seen.add(id)
    clue=value
    if (app.children.length) {
      const last=app.querySelector('.clue')
      if (!last) app.insertAdjacentHTML('beforeend',reference())
      if ($('clue')) $('clue').textContent=clue
      say(text('Reference ready. Choose the screenshots separately.','对照文字已收到，请另选截图。'))
    }
  }

  function showDialog(title,body,actions) {
    dialog.innerHTML = '<h2 id="dialog-title">'+title+'</h2>'+body+'<div class="pair">'+actions+'</div>'
    if(!dialog.open)dialog.showModal()
  }
  function confirm(title,message,action,label) {
    showDialog(title,'<p>'+message+'</p>',button('cancel',text('Cancel','取消'))+main(action,label))
  }
  function clear() {
    for(const shot of shots)shot.image.close?.()
    shots=[]; joins=[]; covers.reset(); hints=[]; parts=[]
    seam=index=top=bottom=height=width=0
    stored=demo=zoom=before=split=false
    mode=pending='stitch';fileInput.multiple=true;cuts=defaultCuts()
    go('home')
  }

  function chatSheet() {
    const sheet=canvas()
    sheet.width=660;sheet.height=1890
    const c=sheet.getContext('2d')
    c.fillStyle='#fcf5df';c.fillRect(0,0,660,1890)
    const messages=[
      ['Mira Chen','陈明','Morning! Is 10:30 good?','早上好！十点半可以吗？'],
      ['You','你','Works for me.','好呀。'],
      ['Mira Chen','陈明','The old bridge is closed.','老桥今天不开放。'],
      ['Mira Chen','陈明','Meet at River Gate','在临江门见'],
      ['You','你','See you there!','不见不散！'],
      ['Mira Chen','陈明','Look for a little red sail.','留意一面红帆。'],
      ['You','你','I’ll bring the map.','我会把地图带上。'],
      ['Mira Chen','陈明','It’s sunny by the pier.','码头边阳光很好。'],
      ['You','你','Already on my way.','已经在路上了。'],
      ['Mira Chen','陈明','I saved you a seat.','我留了一个座位。']
    ]
    messages.forEach(([name,cn,msg,zh],i)=>{
      const mine=name==='You',x=mine?620:40,y=65+188*i
      c.textAlign=mine?'right':'left'
      c.fillStyle=mine?'#476154':'#a43820';c.font='600 26px system-ui'
      c.fillText(text(name,cn),x,y)
      c.font='35px Georgia, serif'
      const line=text(msg,zh),w=c.measureText(line).width+54
      c.fillStyle=mine?'#1e5250':'#e8dec1'
      c.beginPath()
      c.roundRect(mine?x-w:x,y+16,w,80,15);c.fill()
      c.fillStyle=mine?'#fff7e1':'#29251e'
      c.fillText(line,mine?x-27:x+27,y+68)
    })
    return sheet
  }
  function example(){
    const sheet=chatSheet()
    shots=[0,505,1010].map(y=>{
      const image=canvas()
      image.width=660;image.height=880
      image.getContext('2d').drawImage(sheet,0,-y)
      return {image,w:660,h:880}
    })
    demo=true
    size()
    findSeams()
  }

  function size() {
    width=Math.min(...shots.map(s=>s.w))
    for (const s of shots) s.height=Math.round(s.h*width/s.w)
    const shortest=Math.min(...shots.map(s=>s.height))
    top=clamp(top,0,shortest-1)
    bottom=clamp(bottom,0,shortest-top-1)
    index=clamp(index,0,shots.length-1)
    joins=[];parts=[];covers.reset();hints=[]
    stored=split=false
  }
  const sizeError=()=>problem('Choose up to 12 screenshots, each under 24 MiB.','最多选择 12 张截图，每张不超过 24 MiB。')
  async function insert(files,key) {
    if (!files.length || busy) return
    await working(text('Opening images…','正在打开图片…'),async()=>{
      if(single(key)&&files.length!==1)problem('Choose one image for this tool.','请为此工具选择一张图片。')
      if(files.length+(demo?0:shots.length)>limit)sizeError()
      const additions=[]
      try {
        let pixels=demo?0:shots.reduce((n,s)=>n+s.w*s.h,0)
        for(const file of files){
          if(file.size>24*1024*1024)sizeError()
          if(!/^image\/(?:png|jpeg|webp)$/i.test(file.type))
            problem('Choose PNG, JPEG or WebP images.','请选择 PNG、JPEG 或 WebP 图片。')
          // The installed host forbids blob URLs. Decode the selected bytes directly.
          let image
          try {image=await createImageBitmap(file)}catch{problem('Could not open this image. Try a PNG copy.','无法打开图片，请换成 PNG 副本。')}
          const {width:w,height:h}=image
          additions.push({image,w,h})
          pixels+=w*h
          if (w<8 || h<8 || w>8192 || h>16000 || pixels>40000000)
            problem('Use 8–8192 px wide images up to 16000 px tall and 40 MP total.','宽度限 8–8192 像素，高度限 16000 像素，总计最多 4000 万像素。')
        }
        const next=demo?additions:shots.concat(additions)
        const narrow=Math.min(...next.map(s=>s.w))
        if(key==='stitch'&&next.some(s=>Math.round(s.h*narrow/s.w)<8))
          problem('These widths differ too much. Use similarly sized screenshots.','图片宽度相差太大，请使用相近宽度。')
        if(demo)top=bottom=0
        demo=false
        shots=next
      } catch(error) {
        for(const shot of additions)shot.image.close()
        throw error
      }
      index=shots.length-additions.length
      if(step==='home'||mode!=='collage'||shots.length===additions.length)setup(key)
      else {if(shots.length-additions.length===1)board.columns=2;size();go('collage')}
      if(single(key))return
      return text('Added '+additions.length+' · Check the reading order.','已添加 '+additions.length+' 张，请核对阅读顺序。')
    })
  }

  function findSeams() {
    const strips = shots.map(s=>{
      const c=canvas()
      c.width=samples; c.height=s.height
      const ctx=c.getContext('2d')
      ctx.drawImage(s.image,0,0,c.width,c.height)
      const h=c.height-top-bottom
      return scan(ctx.getImageData(0,top,c.width,h).data,h)
    })
    joins=[]
    for(let i=1;i<shots.length;i++){
      const found=detect(strips[i-1],strips[i])
      const cap=strips[i-1].h-(joins[i-2]?.head || 0)-1
      const guess=found.tail<=cap?found:{tail:0,head:0,found:false}
      joins.push({...guess,guess})
    }
    seam=0; before=false
    updateParts()
    go(joins.length?'join':'mask')
  }
  function updateParts(){
    parts=segments(shots,joins,top,bottom)
    height=parts.at(-1).y+parts.at(-1).height
    stored=false
  }
  function move(delta) {
    const next=index+delta
    if(next<0||next>=shots.length)return
    ;[shots[index],shots[next]]=[shots[next],shots[index]]
    index=next
    render('shot-'+index)
  }
  function dropShot() {
    shots.splice(index,1)[0].image.close?.()
    if(mode==='collage')board.columns=Math.min(board.columns,shots.length)
    if(!shots.length)return clear()
    size()
    render('shot-'+index)
  }
  const control=(key,label,v,min,max)=>'<div class="range"><label for="'+key+'">'+label+'</label><output id="'+key+'-read">'+px(v)+'</output>'+
    icon(key+'-minus','−',label+' −1')+'<input id="'+key+'" type="range" aria-label="'+label+'" value="'+v+'" min="'+min+'" max="'+max+'" step="1">'+icon(key+'-plus','+',label+' +1')+'</div>'
  function film(){
    return '<div class="film">'+
      shots.map((s,i)=>button('shot-'+i,'<canvas id="mini'+i+'"></canvas><span>'+pad(i+1)+'</span>','shot','aria-pressed="'+(i===index)+'"')).join('')+
      (shots.length<limit?button('add','＋','more','aria-label="'+text('Add shots','添加截图')+'"'):'')+'</div>'+
      '<div class="adjust">'+icon('left','←',text('Move earlier','往前移'),!index)+'<b>'+pad(index+1)+'</b>'+icon('right','→',text('Move later','往后移'),index===shots.length-1)+
      button('drop',text('Remove','移除'),'subtle')+'</div>'
  }
  const choice=(action,title,selected)=>button(action,title,'narrow','aria-pressed="'+selected+'"')
  const numberField=(id,title,value,min,max)=>'<label>'+title+
    '<input type="number" inputmode="numeric" id="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'"></label>'
  function collage(){
    const {layout,cell,gap,border,ratio,color,columns}=board
    return '<section class="paper arrange"><div class="row"><h2>'+text('Photo order','照片顺序')+'</h2><b>'+shots.length+' / 12</b></div>'+
      film()+'<div class="trim-window"><canvas id="collage"></canvas></div><p id="dimensions" aria-live="polite"></p></section>'+
      '<section class="paper rack"><h2>'+text('Photo collage','照片拼图')+'</h2><div class="choices">'+
      [['grid',text('Grid','网格')],['compare',text('Before / after','前后对比')],['row',text('Horizontal','横向')],['column',text('Vertical','纵向')]]
      .map(([id,title])=>choice('layout-'+id,title,layout===id)).join('')+'</div>'+
      (layout==='compare'?'<p class="minor">'+text('Pair photos in order. Each pair exports with Before and After labels.','按顺序两两配对，导出时会标注“之前”和“之后”。')+'</p>':'')+
      '<div class="options">'+
      (layout==='grid'?numberField('columns',text('Columns','列数'),columns,1,Math.min(6,shots.length)):'')+
      numberField('cell',text('Photo width · px','单图宽度 · px'),cell,8,4096)+
      '<label>'+text('Framing','取景')+'<select id="ratio">'+[[0,text('Full image','完整图片')],[1,text('Crop 1:1','裁切 1:1')],[.75,text('Crop 4:3','裁切 4:3')],[4/3,text('Crop 3:4','裁切 3:4')]]
      .map(([value,name])=>'<option value="'+value+'" '+(ratio===value?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
      numberField('gap',text('Gap · px','间隔 · px'),gap,0,240)+numberField('border',text('Border · px','边距 · px'),border,0,240)+
      '<label>'+text('Background','背景')+'<input type="color" id="color" value="'+color+'"></label></div>'+
      '<div class="pair">'+button('fit',text('Fit within 1080 px','适配 1080 像素'),'subtle')+button('reset-board',text('Reset','重置'),'subtle')+'</div>'+
      main('compose',text('Review privacy →','检查隐私 →'))+'</section>'
  }
  function layoutPlan(){
    return window.ScrollTools.compose(shots,{...board,labels:[text('Before','之前'),text('After','之后')]})
  }
  function drawCollage(){
    const plan=layoutPlan(), c=$('collage')
    const odd=board.layout==='compare'&&shots.length%2
    const blocked=!plan.valid||odd
    app.querySelector('[data-act=compose]').disabled=!!blocked
    const notice=$('dimensions')
    notice.textContent=plan.width+' × '+plan.height+' px'
    notice.classList.toggle('notice',!!blocked)
    if(!plan.valid)notice.textContent+=text(' · Reduce photo width or crop to fit 8192 px wide and 40 MP.',' · 请缩小单图宽度或裁切至 8192 像素宽、4000 万像素以内。')
    else if(odd)notice.textContent+=text(' · Add or remove a photo to complete each pair.',' · 请添加或移除一张照片以完成配对。')
    c.hidden=!plan.valid
    if(plan.valid)paint(c,plan.parts,plan.width,[],0,0,plan.width,plan.height,Math.min(1,1300/plan.width,1400/plan.height))
  }
  function composeBoard(){
    const plan=layoutPlan()
    if(!plan.valid||board.layout==='compare'&&shots.length%2)return
    ;({parts,width,height}=plan)
    go('mask')
  }
  function arrange() {
    const mixed=shots.some(s=>s.w!==width)
    const max=Math.min(...shots.map(s=>s.height))-1
    return '<section class="paper arrange"><div class="row"><h2>'+text('Reading order','阅读顺序')+'</h2><b>'+shots.length+' / 12</b></div>'+film()+'<div class="trim-window"><canvas id="trim-photo"></canvas></div></section>'+
      '<section class="paper rack"><h2>'+text('Trim shared bars','裁掉固定栏')+'</h2><p>'+text('Cut the same number of pixels from every screenshot.','从每张截图裁去相同高度的顶栏和底栏。')+'</p>'+
      (mixed?'<p class="notice">'+text('Mixed widths. All images will fit '+px(width)+' wide.','宽度不同，所有图片将缩放至 '+px(width)+'。')+'</p>':'')+
      control('top',text('Top','顶部'),top,0,max-bottom)+control('bottom',text('Bottom','底部'),bottom,0,max-top)+
      '<div class="pair">'+button('trim-zero',text('Reset','重置'),'subtle')+
      (host.live()?button('preset',text('Remember trim','记住裁切'),'subtle'):'')+'</div>'+
      (preset&&preset.w===width?button('reuse',text('Apply saved trim','应用上次裁切')+' · '+preset.top+' / '+preset.bottom,'narrow'):'')+
      main('join',shots.length===1?text('Cover details →','遮盖信息 →'):text('Find overlaps →','查找重叠 →'))+'</section>'
  }
  function trimPreview(){
    const s=shots[index], c=$('trim-photo')
    const scale=Math.min(1,800/width,1500/s.height)
    c.width=Math.round(width*scale);c.height=Math.round(s.height*scale)
    const ctx=c.getContext('2d')
    ctx.drawImage(s.image,0,0,c.width,c.height)
    ctx.fillStyle='rgba(124,32,16,.68)'
    ctx.fillRect(0,0,c.width,top*scale)
    ctx.fillRect(0,c.height-bottom*scale,c.width,bottom*scale)
  }
  function drawFilm(){
    shots.forEach((s,i)=>{
      const c=$('mini'+i); c.width=120;c.height=144
      const scale=Math.min(c.width/s.w,c.height/s.h)
      c.getContext('2d').drawImage(s.image,(c.width-s.w*scale)/2,0,s.w*scale,s.h*scale)
    })
    if(step==='arrange')trimPreview()
  }


  function joinView() {
    const j=joins[seam]
    const p=parts[seam],q=parts[seam+1]
    const next=seam===joins.length-1?text('Review privacy →','检查隐私 →'):text('Next seam →','下一处接缝 →')
    return '<section class="paper viewer"><div class="row pager">'+icon('prev','‹',text('Previous seam','上一处'),!seam)+
      '<b>'+text('Seam ','接缝 ')+count(seam,joins.length)+'</b>'+icon('next','›',text('Next seam','下一处'),seam===joins.length-1)+'</div>'+
      '<div class="seam"><canvas id="joint"></canvas><div class="guide"><span id="sail" role="slider" tabindex="0" aria-orientation="vertical" aria-label="'+text('Trim the next shot','裁切下一张截图')+'" title="'+text('Drag up to trim the next shot','上拖裁去下一张截图的顶部')+'"></span></div></div>'+
      '<div class="row"><b id="saving"></b>'+button('before',before?text('After','拼接后'):text('Before','原图'),'narrow','aria-pressed="'+before+'"')+'</div></section>'+
      '<section class="paper rack"><h2>'+text('Check the seam','核对接缝')+'</h2><p id="confidence"></p>'+
      control('tail',text('End of ','图 ')+pad(seam+1)+text('',' 的底端'),j.tail,0,j.tail+p.height-1)+
      control('head',text('Start of ','图 ')+pad(seam+2)+text('',' 的顶端'),j.head,0,j.head+q.height-1)+
      '<div class="pair">'+button('plain',text('No overlap','无重叠'),'subtle')+button('auto',text('Reset match','还原匹配'),'subtle')+'</div>'+
      main('approve',next)+back(text('Order & trim','顺序与裁切'))+'</section>'
  }
  function drawJoin() {
    const joint=$('joint'), j=joins[seam]
    const original=before?segments(shots,joins.map((o,i)=>i===seam?{}:o),top,bottom):parts
    const half=Math.min(Math.round(width*.41),Math.max(original[seam].height,original[seam+1].height))
    const at=original[seam+1].y
    const scale=Math.min(1,1280/width)
    paint(joint,original,width,[],0,at-half,width,half*2,scale)
    $('saving').textContent=before?text('Original edges','原图边缘'):text('Trimmed ','共去除 ')+px(j.head+j.tail)
    $('confidence').textContent=!j.found?text('No clear match. Check both edges or keep both shots.','未找到可靠接缝。请手动裁切，或保留两张完整截图。'):
      text('Check each line appears once. Drag the sail to adjust.','请确认每行只出现一次。拖动朱帆可微调。')
    if (j.head!==j.guess.head||j.tail!==j.guess.tail)
      $('confidence').textContent=text('Adjusted by hand. Check both edges for missing lines.','已手动微调，请核对接缝两端是否丢行。')
    const sail=$('sail')
    sail.setAttribute('aria-valuemin','0')
    sail.setAttribute('aria-valuemax',$('head').max)
    sail.setAttribute('aria-valuenow',j.head)
    sail.setAttribute('aria-valuetext',px(j.head))
  }
  function bindSail(){
    const sail=$('sail')
    let drag
    sail.onpointerdown=e=>{
      if(drag||e.button!==0)return
      const box=$('joint').getBoundingClientRect()
      drag={id:e.pointerId,y:e.clientY,value:+$('head').value,scale:Math.max(width/box.width,$('joint').height/box.height)}
      sail.setPointerCapture(e.pointerId)
    }
    sail.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      const dy=drag.y-e.clientY
      sail.style.translate='0 '+clamp(-dy,-42,42)+'px'
      range('head',drag.value+dy*drag.scale)
    }
    sail.onlostpointercapture=()=>{drag=null;sail.style.translate=''}
    sail.onkeydown=e=>{
      const v=+$('head').value
      const next={ArrowUp:v+1,ArrowRight:v+1,ArrowLeft:v-1,ArrowDown:v-1,PageUp:v+10,PageDown:v-10,Home:0,End:+$('head').max}[e.key]
      if(next!==undefined){e.preventDefault();range('head',next)}
    }
  }
  function range(key,value){
    const el=$(key)
    if(!el)return
    const n=clamp(value,+el.min,+el.max)
    el.value=n
    $(key+'-read').textContent=px(n)
    if(step==='arrange'){
      if(key==='top')top=n
      else bottom=n
      const max=Math.min(...shots.map(s=>s.height))-1
      $('bottom').max=max-top
      $('top').max=max-bottom
      trimPreview()
    } else if(step==='join'){
      joins[seam][key]=n
      if(before){
        before=false
        const toggle=app.querySelector('[data-act="before"]')
        toggle.textContent=text('Before','原图');toggle.setAttribute('aria-pressed','false')
      }
      updateParts()
      drawJoin()
    }
  }
  function changeSeam(n,focus){
    seam=clamp(n,0,joins.length-1)
    before=false
    render(focus)
  }
  function rewind(){
    covers.reset();hints=[];stored=false
    parts=[];split=false;cuts=defaultCuts()
    if(mode==='collage')return go('collage')
    if(joins.length)updateParts()
    go(joins.length?'join':'arrange')
  }
  const cutSettings=()=>window.ScrollTools.cutPlan(width,height,cuts)
  // Keep one RGBA export canvas within 64 MB, independent of the smaller
  // working strips used for previews. The encoded file has a separate byte cap.
  const requiresSplit=()=>width*height>16000000||height>16000
  const splitPlan=()=>split?cutSettings().list:[{y:0,height}]
  function cutControls(plan){
    const {minCount,maxCount,minRows,maxRows,count,rows}=cutSettings()
    const byCount=cuts.by==='count'
    return (split?'<div class="choices">'+choice('by-count',text('Equal parts','平均分片'),byCount)+
      choice('by-height',text('Fixed height','固定高度'),!byCount)+'</div><div class="options cuts">'+
      (byCount?numberField('split-count',text('Files','张数'),count,minCount,maxCount):
        numberField('split-height',text('Height · px','高度 · px'),rows,minRows,maxRows))+
      '<span>'+text('Range ','范围 ')+(byCount?minCount+'–'+maxCount:minRows+'–'+maxRows)+'</span></div>':'')+
      '<div id="slices">'+sliceList(plan)+'</div>'
  }
  function sliceList(plan){
    return '<p class="minor">'+text('ZIP of '+plan.length+' numbered PNGs. Select a slice to check its edges.','ZIP 包含 '+plan.length+' 张有序 PNG。选择分片核对边缘。')+'</p>'+
      '<div class="slice-list">'+plan.map((p,i)=>button('slice-'+i,'<canvas id="slice-'+i+'"></canvas><b>'+pad(i+1)+'</b><span>'+width+' × '+p.height+'</span>','slice')).join('')+'</div>'
  }
  function refreshCuts(){
    $('slices').innerHTML=sliceList(splitPlan())
    $('layer').querySelectorAll('.divider').forEach(el=>el.remove())
    drawCuts()
  }
  function editCut(el,commit){
    const key=el.id==='split-count'?'count':'rows'
    const value=clamp(+el.value,+el.min,+el.max)
    if(commit)el.value=value
    cuts.edited=true
    if(cuts[key]===value)return
    cuts[key]=value
    refreshCuts()
  }
  function drawCuts(){
    const plan=splitPlan()
    if(plan.length<=1)return
    const layer=$('layer')
    for(const [i,p] of plan.entries()){
      paint($('slice-'+i),parts,width,covers.boxes,0,p.y,width,p.height,Math.min(1,128/width,110/p.height))
      const line=document.createElement('span')
      line.className='divider'
      line.style.top=p.y/height*100+'%'
      line.textContent=pad(i+1)
      layer.append(line)
    }
  }
  function inspectSlice(i){
    const pan=$('pan'),layer=$('layer')
    pan.scrollTop=splitPlan()[i].y*layer.clientHeight/height-50
    pan.scrollIntoView({block:'nearest'})
    pan.focus({preventScroll:true})
  }
  const dim=()=>width+' × '+height+' px'
  function stage(save) {
    return '<section class="paper viewport"><div class="row"><b>'+dim()+'</b>'+
        button('zoom',zoom?text('Fit width','适配宽度'):'1:1','narrow','aria-pressed="'+zoom+'"')+'</div>'+
        '<div class="pan" id="pan" tabindex="0" role="region" aria-label="'+text('Image preview','图片预览')+'" '+(save?'':'aria-describedby="mask-help"')+'><div id="layer"></div></div>'+
        '<div class="row caption"><div class="cover-nav">'+
        icon('previous-cover','‹',text('Previous cover','上一个遮盖')+'  [')+
        button('center-cover','<span id="covered" aria-live="polite"></span>','subtle','title="'+text('Center selected cover','定位已选遮盖')+'"')+
        icon('next-cover','›',text('Next cover','下一个遮盖')+'  ]')+'</div>'+
        (save?button('back',text('Edit covers','编辑遮盖'),'subtle'):'<div class="pair">'+
          button('undo',text('Undo','撤销'),'narrow','title="⌘ / Ctrl + Z" aria-keyshortcuts="Meta+Z Control+Z"')+
          button('redo',text('Redo','重做'),'narrow','title="⌘ / Ctrl + Shift + Z" aria-keyshortcuts="Meta+Shift+Z Control+Shift+Z Control+Y"')+'</div>')+'</div></section>'
  }
  function maskView(){
    return stage(false)+'<section class="paper rack"><h2>'+text('Hide details','隐去私密信息')+'</h2><p>'+
      text('Drag to draw or move a cover. A solid cover replaces those pixels in the saved image.','拖动可绘制或移动遮盖。保存时，遮盖区域的像素将被纯色替换。')+'</p>'+
      button('box',text('＋ Add a cover','＋ 添加遮盖'),'secondary')+
      '<div class="box-tools" id="box-tools" hidden><div class="row"><b>'+text('Selected cover · px','已选遮盖 · 像素')+'</b>'+button('delete',text('Remove','删除'),'subtle')+'</div><div class="coords">'+
      ['x','y','w','h'].map((key,i)=>'<label>'+[text('Left','左'),text('Top','上'),text('Width','宽'),text('Height','高')][i]+
        '<input id="mask-'+key+'" type="number" step="1" inputmode="numeric"></label>').join('')+'</div>'+
      button('repeats',text('Find identical areas','查找相同区域'),'narrow')+
      '<p class="minor" id="mask-help">'+text('Switch covers with [ ]. Use arrows to move. Hold Shift for 10 px.','按 [ ] 切换遮盖。方向键移动，按住 Shift 移动 10 像素。')+'</p></div>'+
      (host.can('local.layout')?button('find',text('Find text on screen','识别可见文字'),'subtle')+
        '<p class="minor">'+text('Optional local review. Check all suggestions before covering.','可选本机识别。请逐处检查建议。')+'</p>':'')+
      '<div id="hint-list" hidden></div>'+main('finish',text('Preview →','预览 →'))+
      (single(mode)?'':back(mode==='collage'?text('Edit layout','编辑排版'):joins.length?text('Check seams','检查接缝'):text('Order & trim','顺序与裁切')))+'</section>'
  }
  function saveView(){
    const plan=splitPlan()
    const required=requiresSplit()
    return stage(true)+'<section class="paper rack"><h2>'+((split||plan.length>1)?text('Numbered slices','有序分片'):text('Export image','导出图片'))+'</h2>'+
      '<p>'+text('Review the entire image at 1:1. Only the image and solid covers are exported.','请以原尺寸检查全图。仅导出图片和实色遮盖。')+'</p>'+
      (required?'<p class="minor">'+text('Above 16 MP or 16,000 px tall, export as numbered PNGs. Choose the split below.','超过 1600 万像素或高度超过 16000 像素，请在下方选择切片方式。')+'</p>':
        height>1&&(split||host.can('media.export'))?'<label class="check"><input type="checkbox" id="split" '+(split?'checked':'')+'>'+text('Split into PNG files','拆分为多张 PNG')+'</label>':'')+
      (plan.length>1?cutControls(plan):'')+
      (window.cove&&!host.can('media.export')?'<p class="minor">'+text('Open the installed app in Cove and allow file saving to export.','请在 Cove 中打开已安装的应用，并允许保存文件后导出。')+'</p>':
        main('save',plan.length>1?text('Save ZIP','保存 ZIP'):text('Save PNG','保存 PNG')))+
      (host.live()?button('keep',stored?text('View saved proof','查看留样'):text('Keep preview for Chat','留样供聊天选用'),'secondary')+
        '<p class="minor">'+text('Keeps a small flattened image on this device. You choose whether to share it.','保存一张已合并遮盖的小图，是否分享由你决定。')+'</p>':'')+
      back(text('Privacy','检查隐私'))+'</section>'
  }
  function visible(){
    const pan=$('pan'), layer=$('layer'), r=width/layer.clientWidth
    const y=clamp(pan.scrollTop*r,0,height-1), x=clamp(pan.scrollLeft*r,0,width-1)
    return {x,y,w:clamp(pan.clientWidth*r,1,width-x),h:clamp(pan.clientHeight*r,1,height-y)}
  }
  function drawPage(){
    const layer=$('layer')
    layer.style.width=zoom?width+'px':'min('+width+'px,100%)'
    layer.className=step==='mask'?'editable':''
    const scale=Math.min(1,Math.max(800,Math.ceil(layer.clientWidth*2))/width)
    const rows=slices(width,height,4000)
    for(const p of rows){
      // The editor moves overlays without repainting the whole scroll. The
      // export preview, like the actual file, has the covers baked into it.
      const c=paint(canvas(),parts,width,step==='save'?covers.boxes:[],0,p.y,width,p.height,scale)
      c.style.height=p.height/height*100+'%'
      layer.append(c)
    }
    layer.style.aspectRatio=width+' / '+height
    layer.style.height='auto'
    bindPaint()
    drawMasks()
    if(step==='mask')showHints()
    else drawCuts()
  }

  function position(el,box) {
    Object.assign(el.style,{left:box.x/width*100+'%',top:box.y/height*100+'%',width:box.w/width*100+'%',height:box.h/height*100+'%'})
  }

  function drawMasks(){
    const {boxes,selected,current}=covers
    const ctrl=name=>app.querySelector('[data-act="'+name+'"]')
    $('covered').textContent=current?text('Cover ','遮盖 ')+count(selected,boxes.length):text('No covers','未添加遮盖')
    ctrl('previous-cover').disabled=ctrl('next-cover').disabled=boxes.length<2
    ctrl('center-cover').disabled=!current
    const layer=$('layer')
    layer.querySelectorAll('.cover,.review-mark').forEach(el=>el.remove())
    if(step==='save'){
      if(current){
        const n=document.createElement('span')
        n.className='review-mark'
        position(n,current)
        layer.append(n)
      }
      return
    }
    boxes.forEach((box,i)=>{
      const n=document.createElement('span')
      n.className='cover'+(selected===i?' chosen':'')
      n.dataset.index=i
      position(n,box)
      layer.append(n)
    })
    $('box-tools').hidden=!current
    ctrl('undo').disabled=!covers.canUndo
    ctrl('redo').disabled=!covers.canRedo
    if(current)for(const key of ['x','y','w','h']){
      const input=$('mask-'+key)
      input.value=current[key]
      input.min=key==='x'||key==='y'?0:1
      input.max={x:width-current.w,y:height-current.h,w:width-current.x,h:height-current.y}[key]
    }
  }
  function changed(center=true){
    stored=false
    hints=[]
    showHints()
    drawMasks()
    if(center)focusBox()
  }
  function editBox(input){
    if(!covers.current)return
    const key=input.id.slice(5)
    if(input.value!==''&&covers.update({...covers.current,[key]:clamp(+input.value,+input.min,+input.max)}))changed()
    else input.value=covers.current[key]
  }
  function putBox(box,center=true){
    if(covers.boxes.length>=100){say(text('Limit of 100 covers reached.','最多可添加 100 个遮盖。'));return}
    covers.add(box)
    changed(center)
    $('pan').focus({preventScroll:true})
  }
  async function repeatCovers(){
    const box=covers.current
    if(!box)return
    const {x,y,w,h}=box
    if(w*h>2000000||h>8000)
      problem('Choose a smaller area around a name or avatar.','请缩小范围，只框住姓名或头像。')
    const strip=canvas()
    function pixels(start,rows){
      paint(strip,parts,width,[],x,start,w,rows)
      const data=strip.getContext('2d').getImageData(0,0,w,rows).data
      return new Uint32Array(data.buffer,data.byteOffset,data.byteLength/4)
    }
    const scan=window.ScrollTools.repeatScanner(pixels(y,h),w)
    if(!scan)problem('Select a clear detail rather than a blank area.','请框选清晰细节，避开空白区域。')
    const matches=[]
    let frame=performance.now()
    for(const slice of slices(w,height,2048)){
      for(const top of scan(pixels(slice.y,slice.height))){
        if(Math.abs(top-y)<h||top<(matches.at(-1)?.y??-h)+h)continue
        if(covers.boxes.some(b=>b.x<=x&&b.x+b.w>=x+w&&b.y<=top&&b.y+b.h>=top+h))continue
        if(matches.length+covers.boxes.length>=100)
          problem('Too many matches. Try a more distinct area.','匹配位置太多，请框选更有辨识度的区域。')
        matches.push({...box,y:top})
      }
      if(performance.now()-frame>25){await tick();frame=performance.now()}
    }
    strip.width=1
    if(!matches.length)return text('No new exact matches in this column. Check other positions by hand.','同一列没有新的完全匹配。其他位置仍需手动检查。')
    const count=matches.length
    const apply=document.createElement('button')
    apply.className='primary'
    apply.type='button'
    apply.textContent=text('Cover '+count+(count===1?' match':' matches'),'遮住这 '+count+' 处')
    apply.onclick=()=>{
      dialog.close()
      if(covers.current!==box)return
      covers.addMatches(matches)
      changed()
      $('pan').focus({preventScroll:true})
      say(text('Review each cover with [ ] or undo the batch.','按 [ ] 逐处检查，也可以整批撤销。'))
    }
    showDialog(text('Cover repeats?','一起遮盖重复位置？'),
      '<p>'+text('Found '+count+' more in the same column. Only identical pixels match. Check other sizes and positions manually.','在同一列找到另外 '+count+' 处相同像素。大小或位置不同的内容仍需手动检查。')+'</p>',
      button('cancel',text('Cancel','取消')))
    apply.id='apply-repeats'
    dialog.querySelector('.pair').append(apply)
  }
  function navigate(delta){
    const n=covers.boxes.length
    if(!n)return
    covers.select((covers.selected+delta+n)%n)
    drawMasks()
    focusBox()
  }
  function focusBox(){
    const box=covers.current,pan=$('pan')
    if(!box||!pan)return
    const r=$('layer').clientWidth/width
    pan.scrollTo({top:r*(box.y+box.h/2)-pan.clientHeight/2,left:r*(box.x+box.w/2)-pan.clientWidth/2})
  }
  function moved(box,dx,dy){
    return {...box,x:clamp(box.x+dx,0,width-box.w),y:clamp(box.y+dy,0,height-box.h)}
  }
  function bindPaint(){
    if(step!=='mask')return
    const layer=$('layer')
    let drag
    const point=e=>{
      const rect=layer.getBoundingClientRect()
      return {x:clamp((e.clientX-rect.x)/rect.width*width,0,width),
        y:clamp((e.clientY-rect.y)/rect.height*height,0,height)}
    }
    const target=end=>{
      const {start,original}=drag,dx=end.x-start.x,dy=end.y-start.y
      if(original)return moved(original,dx,dy)
      return {x:Math.min(start.x,end.x),y:Math.min(start.y,end.y),w:Math.abs(dx),h:Math.abs(dy)}
    }
    layer.onpointerdown=e=>{
      if(drag||e.button!==0)return
      const index=Number(e.target.dataset.index)
      const original=covers.boxes[index]
      if(e.pointerType==='touch'&&!original)return
      e.preventDefault()
      $('pan').focus({preventScroll:true})
      layer.setPointerCapture(e.pointerId)
      const start=point(e)
      let el
      if(original){
        covers.select(index)
        drawMasks()
        el=layer.querySelector('.chosen')
      }else{
        el=document.createElement('span')
        el.className='cover chosen'
        layer.append(el)
      }
      drag={id:e.pointerId,start,el,original}
      cancelDrag=()=>{
        const {id}=drag
        drag=cancelDrag=null
        if(layer.hasPointerCapture(id))layer.releasePointerCapture(id)
        drawMasks()
      }
    }
    layer.onpointermove=e=>{if(drag?.id===e.pointerId)position(drag.el,target(point(e)))}
    layer.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return
      const {original,el}=drag
      const box=target(point(e))
      drag=cancelDrag=null
      if(original){
        if(covers.update(box))changed(false)
        else drawMasks()
      }else{
        el.remove()
        if(box.w>=2&&box.h>=2)putBox(box,false)
      }
    }
    layer.onpointercancel=layer.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()}
  }

  async function findText(){
    const r=visible()
    const sample=paint(canvas(),parts,width,covers.boxes,r.x,r.y,r.w,r.h,Math.min(1,1800/Math.max(r.w,r.h)))
    let result
    try{result=await host.find(sample.toDataURL('image/png'))}catch{
      problem('Check local layout access and model availability, or draw a cover by hand.','请检查本机排版识别权限及模型，也可手动遮盖。')
    }
    if(!result)return text('Text review canceled.','已取消文字识别。')
    const ref=clue.trim().toLowerCase()
    hints=[]
    for(const row of (result.regions||[])){
      if(!Array.isArray(row.box)||row.box.length!==4||!row.box.every(Number.isFinite))continue
      const [x,y,u,v]=row.box
      const left=clamp(x*r.w+r.x-3,0,width-1),right=clamp(u*r.w+r.x+3,0,width)
      const up=clamp(y*r.h+r.y-3,0,height-1),down=clamp(v*r.h+r.y+3,0,height)
      if(right<=left||down<=up)continue
      const name=String(row.text||row.label||'').slice(0,160)
      hints.push({name,match:!!(ref&&name.length>2&&(name.toLowerCase().includes(ref)||ref.includes(name.toLowerCase()))),
        box:{x:left,y:up,w:right-left,h:down-up}})
    }
    hints=hints.sort((a,b)=>Number(b.match)-Number(a.match)).slice(0,12)
    showHints()
    return hints.length?text('Choose a suggested area to cover.','选择要遮盖的区域。'):text('No regions found. Draw a cover by hand.','未找到区域，可手动遮盖。')
  }
  function showHints(){
    const list=$('hint-list')
    list.hidden=!hints.length
    list.replaceChildren()
    hints.forEach((hint,i)=>{
      const choice=document.createElement('button')
      choice.className='narrow'
      choice.textContent=(hint.match?'★ ':'')+text('Cover ','遮盖 ')+(hint.name||pad(i+1))
      choice.dataset.act='hint-'+i;choice.type='button'
      list.append(choice)
    })
  }

  async function save(){
    const plan=splitPlan()
    if(plan.length>36||(!host.can('media.export')&&plan.length>1))
      problem('Use fewer screenshots or open this app in Cove to export a ZIP.','请减少截图数量或在 Cove 中导出 ZIP。')
    const files=[]
    let bytes=0
    for(const [i,p]of plan.entries()){
      const c=paint(canvas(),parts,width,covers.boxes,0,p.y,width,p.height)
      const dataUrl=c.toDataURL('image/png')
      c.width=1
      const size=(dataUrl.length-dataUrl.indexOf(',')-1)*.75-(dataUrl.endsWith('==')?2:dataUrl.endsWith('=')?1:0)
      bytes+=size
      if(plan.length===1&&(!dataUrl.startsWith('data:image/png;base64,')||size>32*1048576)){
        split=true
        cuts.count=cutSettings().minCount
        render()
        problem('The single PNG exceeds the export limit. Review the slices and save a ZIP.','单张 PNG 超出导出限制，请检查分片后保存 ZIP。')
      }
      if(!dataUrl.startsWith('data:image/png;base64,')||size>32*1048576||bytes>96*1048576)
        problem('Image too large. Try shorter slices or fewer screenshots.','图片过大，请缩短分片或减少截图。')
      files.push({name:'Scroll-Stitch'+(plan.length>1?'-'+pad(i+1):'')+'.png',dataUrl})
      await tick()
    }
    let saved
    try{saved=await host.save(files)}catch{problem('Check file access and your destination before retrying.','请检查保存权限和目标位置再重试。')}
    return saved?text('Export requested. Check the destination.','已提交导出，请查看保存位置。'):text('Export canceled. Your edits are intact.','已取消导出，编辑内容仍在。')
  }
  async function keep(){
    const preview=paint(canvas(),parts,width,covers.boxes,0,0,width,height,Math.min(1,1024/Math.max(width,height)))
    const title=(demo?text('Example','示例'):currentTask())+' · '+new Date().toLocaleString(chinese?'zh-CN':'en-US',{dateStyle:'medium',timeStyle:'short'})
    const detail=dim()+' · '+text('Covers ','遮盖 ')+covers.boxes.length
    const content=currentTask()+' · '+text(shots.length+' image(s). '+detail+'. Check the visible contents before forwarding.',
      shots.length+' 张图片。'+detail+'。转发前请检查成品。')
    try{await host.store({label:title,detail,content},preview)}catch{problem('Preview not saved. Check local storage or try a shorter scroll.','未保存留样。请检查本地存储或缩短长图。')}
    stored=true
    render()
    return text('Preview kept. Select it in Chat to share.','留样已保存，可在聊天中选中分享。')
  }
  async function proofs(){
    const records=await host.records()
    showDialog(text('Saved proofs','已保存留样'),
      '<p>'+text('The last four flattened previews stay on this device. Saving a fifth replaces the oldest.','本机保留最近四张已合并遮盖的留样，第五张会替换最旧一张。')+'</p><div id="proofs"></div>'+
      (!records.length?'<p>'+text('Use Keep preview after checking your image.','完成检查后，点“留样供聊天选用”。')+'</p>':''),
      button('cancel',text('Close','关闭'))+(records.length&&host.can('ui.reviewContext')?main('review',text('Review in Chat','聊天中核对')):''))
    for(const record of records){
      const row=document.createElement('article')
      const img=new Image();img.src=record.thumb;img.alt=''
      const title=document.createElement('p')
      title.textContent=record.label+'\n'+record.detail
      const drop=document.createElement('button')
      drop.type='button'
      drop.textContent=text('Delete','删除')
      drop.onclick=async()=>{
        if(!drop.dataset.armed){drop.dataset.armed='yes';drop.textContent=text('Confirm','确认');return}
        try{await host.remove(record.id);stored=false;render();await proofs()}catch{storageError()}
      }
      row.append(img,title,drop);$('proofs').append(row)
    }
  }


  function go(newStep){
    const review=(step==='mask'&&newStep==='save')||(step==='save'&&newStep==='mask')
    if(newStep==='save'&&!split&&requiresSplit()){
      split=true
      cuts.count=cutSettings().minCount
    }
    step=newStep
    if(!review)zoom=false
    hints=[]
    render()
    if(review)focusBox()
    window.scrollTo(0,0)
    if(step!=='home')app.querySelector('h1')?.focus({preventScroll:true})
  }
  function render(focus){
    document.documentElement.lang=chinese?'zh-Hans':'en'
    const frame=$('pan')
    const pos=frame?{x:frame.scrollLeft/frame.scrollWidth,y:frame.scrollTop/frame.scrollHeight}:null
    if(step==='home'){
      app.innerHTML=home();illustrate()
    }else{
      const steps=single(mode)?[]:mode==='collage'?['collage']:['arrange','join']
      steps.push('mask','save')
      const titles={arrange:text('Order','排列'),join:text('Join','拼接'),collage:text('Layout','排版'),
        mask:text('Hide','遮盖'),save:mode==='split'?text('Split & save','切片与保存'):text('Save','保存')}
      const names=steps.map(s=>titles[s]), num=steps.indexOf(step)
      app.innerHTML='<div class="desk"><header><h1 tabindex="-1">'+seal+text('Scroll Stitch','长图渡')+'</h1>'+tools()+'</header>'+
        '<div class="trail">'+names.map((v,i)=>'<span class="'+(num===i?'current':'')+'">'+v+'</span>').join('')+'</div>'+
        '<div class="workspace">'+({arrange,collage,join:joinView,mask:maskView,save:saveView}[step])()+'</div>'+
        '<footer>'+(demo?text('Example · ','示例 · '):'')+text('Originals stay in this window until closed.','原始截图仅在本窗口内保留，关闭后清除。')+'</footer></div>'+reference()
      if(step==='arrange'||step==='collage')drawFilm()
      if(step==='collage')drawCollage()
      if(step==='join'){drawJoin();bindSail()}
      if(step==='mask'||step==='save'){
        drawPage()
        if(pos){$('pan').scrollLeft=pos.x*$('pan').scrollWidth;$('pan').scrollTop=pos.y*$('pan').scrollHeight}
      }
    }
    if($('clue'))$('clue').textContent=clue
    if(focus) app.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true})
  }
  async function act(key){
    if(busy)return
    cancelDrag?.()
    if(key!=='keep-confirm' && key!=='clear' && key!=='rewind' && key!=='proceed' && key!=='cancel' && key!=='review' && dialog.open)return
    if(dialog.open)dialog.close()
    say('')
    const d=key.match(/^(head|tail|top|bottom)-(plus|minus)$/)
    if(d)return range(d[1],+$(d[1]).value+(d[2]==='plus'?1:-1))
    if(key.startsWith('layout-')){board.layout=key.slice(7);render(key);return}
    if(key.startsWith('slice-'))return inspectSlice(Number(key.slice(6)))
    if(key.startsWith('shot-')){index=Number(key.slice(5));render(key);return}
    if(key.startsWith('hint-')){putBox(hints[Number(key.slice(5))].box);return}
    switch(key) {
      case 'lang': chinese=!chinese;savePref('lang',chinese?'zh':'en');render(key);break
      case 'sample':sample('stitch');break
      case 'sample-collage':case 'sample-redact':case 'sample-split':sample(key.slice(7));break
      case 'add':choose(mode);break
      case 'add-collage':case 'add-redact':case 'add-split':choose(key.slice(4));break
      case 'restart': confirm(text('Start over?','重新开始？'),text('Clear this window’s images and edits. Exported files and saved proofs stay intact.','清除窗口里的截图和编辑。已导出文件及留样不受影响。'),'clear',text('Clear','清除'));break
      case 'clear':clear();break
      case 'proofs':try{await proofs()}catch{storageError()}break
      case 'forget':try{
        await host.forget()
        clue='';app.querySelector('.clue')?.remove()
      }catch{storageError()}break
      case 'compose':composeBoard();break
      case 'reset-board':setup('collage');break
      case 'fit':{
        const cols=Math.min(shots.length,{grid:board.columns,compare:2,row:shots.length,column:1}[board.layout])
        const overhead=2*board.border+(cols-1)*board.gap
        if(overhead+cols*8>1080){
          const scale=(1080-cols*8)/overhead
          board.border=Math.floor(board.border*scale)
          board.gap=Math.floor(board.gap*scale)
        }
        board.cell=Math.floor((1080-2*board.border-(cols-1)*board.gap)/cols)
        render(key);break
      }
      case 'by-count':case 'by-height':cuts.by=key.slice(3);render(key);break
      case 'left':move(-1);break
      case 'right':move(1);break
      case 'drop':dropShot();break
      case 'trim-zero':top=bottom=0;render(key);break
      case 'reuse':top=preset.top;bottom=preset.bottom;size();render(key);break
      case 'preset':
        preset={top,bottom,w:width}
        try{await host.keepPref('trim',JSON.stringify(preset));render(key);say(text('Trim saved for this width.','已记住此宽度下的裁切设置。'))}
        catch{storageError()}break
      case 'join':await working(text('Matching screenshot edges…','正在比对截图边缘…'),async()=>findSeams());break
      case 'prev':changeSeam(seam-1,'prev');break
      case 'next':changeSeam(seam+1,'next');break
      case 'approve':
        if(seam===joins.length-1)go('mask')
        else changeSeam(seam+1,'approve')
        break
      case 'plain':case 'auto':
        if(key==='auto'){
          const guess=joins[seam].guess
          if(guess.head>+$('head').max||guess.tail>+$('tail').max){
            say(text('Check the neighboring trim first. This match would remove an entire screenshot.','请先检查相邻裁切，此匹配会丢失整张截图。'))
            break
          }
          Object.assign(joins[seam],guess)
        }else Object.assign(joins[seam],{head:0,tail:0})
        before=false;updateParts();render(key);break
      case 'before':before=!before;render(key);break
      case 'back':
        if(step==='save')go('mask')
        else if(step==='mask'){
          if(covers.boxes.length)confirm(text('Change the composition?','重新排版？'),text('This removes the covers because the image may move.','画面位置可能改变，已有的遮盖将被清除。'),'rewind',text('Clear covers','清除遮盖'))
          else rewind()
        }else go('arrange')
        break
      case 'rewind':rewind();break
      case 'zoom':zoom=!zoom;render(key);focusBox();break
      case 'undo':if(covers.undo())changed();break
      case 'redo':if(covers.redo())changed();break
      case 'delete':if(covers.remove())changed();break
      case 'previous-cover':navigate(-1);break
      case 'next-cover':navigate(1);break
      case 'center-cover':navigate(0);$('pan').focus({preventScroll:true});break
      case 'box':{
        const r=visible()
        if(demo&&mode==='redact'&&!covers.boxes.length){
          putBox({x:32,y:266,w:245,h:50});break
        }
        if(demo&&mode==='stitch'&&r.x<=32&&r.w>=220&&r.y<=34&&!covers.boxes.length&&width===660&&top===0){
          putBox({x:32,y:34,w:180,h:40})
          break
        }
        const w=Math.max(1,Math.floor(r.w*.43)),h=Math.max(1,Math.floor(r.h*.11))
        const x=r.x+Math.floor((r.w-w)/2),mid=r.y+Math.floor((r.h-h)/2)
        // Prefer a free row near the middle when adding several covers.
        const y=[0,1,-1,2,-2,3,-3,4,-4].map(n=>mid+n*Math.ceil(h*1.15)).find(y=>
          y>=r.y&&y+h<=r.y+r.h&&!covers.boxes.some(b=>x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y))
        putBox({x,y:y??mid,w,h},false)
        break
      }
      case 'repeats':await working(text('Checking this column…','正在核对这一列…'),repeatCovers);break
      case 'find':await working(text('Waiting for local review…','等待本机审核…'),findText);break
      case 'finish':go('save');break
      case 'save':await working(text('Preparing the export…','准备导出…'),save);break
      case 'keep':
        if(stored){await proofs();break}
        confirm(text('Keep a small preview?','保留小图？'),text('All visible pixels may appear in Chat if you share this proof. The latest four proofs stay on this device.','分享时，聊天中能看到留样中的所有可见内容。本机保存最近四张。'),'keep-confirm',text('Keep preview','保留留样'))
        break
      case 'keep-confirm':await working(text('Saving preview…','保存留样…'),keep);break
      case 'review':
        try{if(!(await host.review())?.ok)say(text('Open this app from Chat and review its saved records.','请从聊天中打开应用，并核对已保存的记录。'))}
        catch{say(text('Check Chat access or choose @Scroll Stitch from Chat.','请检查聊天权限或在聊天中选择 @Scroll Stitch。'))}
        break
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]')
    if(b)act(b.dataset.act).catch(()=>say(text('Could not finish. Try again.','操作失败，请重试。')))
  })
  app.addEventListener('input',e=>{
    const el=e.target
    if(el.type==='range')range(el.id,+el.value)
    // Update before pointerdown on Save, or the list can move the button on blur.
    if(el.id==='split-count'||el.id==='split-height')editCut(el,false)
  })
  app.addEventListener('wheel',e=>{
    if(e.target.type!=='range'||document.activeElement!==e.target)return
    e.preventDefault();range(e.target.id,+e.target.value-Math.sign(e.deltaY))
  },{passive:false})
  app.addEventListener('change',e=>{
    const el=e.target
    if(step==='collage'){
      if(el.type==='number')el.value=clamp(+el.value,+el.min,+el.max)
      board[el.id]=el.type==='color'?el.value:+el.value
      drawCollage()
    }
    if(el.id==='split'){
      split=el.checked
      if(split&&mode!=='split'&&!cuts.edited)cuts.count=Math.max(2,Math.ceil(height/2400))
      render();$('split')?.focus()
    }
    if(el.id==='split-count'||el.id==='split-height')editCut(el,true)
    if(e.target.id.startsWith('mask-'))editBox(e.target)
  })
  fileInput.onchange=()=>{const files=Array.from(fileInput.files);fileInput.value='';insert(files,pending)}
  window.addEventListener('dragover',e=>{e.preventDefault()})
  const incoming=(items,target)=>{
    if(step==='home')insert(items,target?.closest('.task')?.dataset.task||'stitch')
    else if(step==='arrange'||step==='collage')insert(items,mode)
    else say(text('Start a new project to open more images.','请新建项目后再打开图片。'))
  }
  window.addEventListener('drop',e=>{e.preventDefault();if(!dialog.open)incoming(Array.from(e.dataTransfer.files),e.target)})
  window.addEventListener('paste',e=>{if(e.clipboardData?.files?.length&&!dialog.open){e.preventDefault();incoming(Array.from(e.clipboardData.files),e.target)}})
  document.addEventListener('keydown',e=>{
    if(busy||dialog.open||e.isComposing||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return
    if(step!=='mask'&&step!=='save')return
    if(cancelDrag){
      if(e.key==='Escape'){e.preventDefault();cancelDrag()}
      return
    }
    const key=e.key.toLowerCase()
    if(e.ctrlKey||e.metaKey){
      if(step==='mask'&&(key==='z'||key==='y')){
        e.preventDefault()
        act(key==='y'||e.shiftKey?'redo':'undo')
      }
      return
    }
    if(!covers.current)return
    if(key==='['||key===']'){e.preventDefault();navigate(key==='['?-1:1);return}
    if(step!=='mask')return
    if(key==='delete'||key==='backspace'){
      e.preventDefault()
      if(!e.repeat)act('delete')
      return
    }
    if(e.target!==$('pan'))return
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!delta)return
    e.preventDefault()
    const by=e.shiftKey?10:1
    if(covers.update(moved(covers.current,delta[0]*by,delta[1]*by)))changed()
  })

  ;(async()=>{
    try{
      const prefs=await host.init(receive,storageError)
      chinese=prefs.lang==='zh'
      if(prefs.trim){
        const v=JSON.parse(prefs.trim)
        if([v?.w,v?.top,v?.bottom].every(Number.isInteger))preset=v
      }
    }catch{storageError()}
    render()
    app.setAttribute('aria-busy','false')
  })()
})()
