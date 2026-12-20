'use strict'
// Keep both layers private until Done. Stroke objects are immutable once drawn.
function decorate(index=-1,drawMode=false){
  const original=roll(),where=S.pick,limit=30
  let pieces=copy(original.stickers),lines=original.lines.slice()
  let pos=pieces[index]?index:-1,group=pos<0?2:Math.min(8,Math.floor(pieces[pos].id/6))
  let zoomed=false,focus=pieces[pos]?.y??340,drag=null,paintJob=0,changing=''
  const history=[[],[]],forward=[[],[]],colors=['#fffdf3','#ff86b6','#ed2354','#ff905b','#ffe157','#70d990','#54dbe9','#608df4','#aa7be9','#9d6550','#522740','#241e2b']
  const colorNames=tr('Cream|Pink|Cherry|Peach|Lemon|Mint|Aqua|Blue|Lilac|Mocha|Plum|Black','奶油|粉红|樱桃|蜜桃|柠檬|薄荷|青绿|蓝色|丁香|摩卡|梅子|黑色','クリーム|ピンク|チェリー|ピーチ|レモン|ミント|アクア|ブルー|ライラック|モカ|プラム|黒')
  const brushes=tr('Fine pen|Marker|Neon|Stardust','签字笔|马克笔|霓虹笔|星光笔','ペン|マーカー|ネオン|星くず')
  let brush=0,ink=colors[2],width=14
  const title=T('Stickers & ink','贴纸与涂鸦','シールとお絵かき')
  const make=(key,body,label='',klass='')=>'<button type="button" class="'+klass+'" data-dc="'+key+'"'+(label?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+body+'</button>'
  const range=(key,label,min,max)=>'<label class="dc-range"><span>'+label+'</span><input type="range" data-dc-range="'+key+'" min="'+min+'" max="'+max+'"><output></output></label>'
  const symbols={
    flip:'M12 3v18M8 6 2 18h6ZM16 6l6 12h-6Z',
    clone:'M9 9h12v12H9zM5 15H3V3h12v2M12 15h6m-3-3v6',
    front:'M12 15V4m-5 5 5-5 5 5M4 20h16M4 15h3m10 0h3',
    back:'M12 9v11m-5-5 5 5 5-5M4 4h16M4 9h3m10 0h3',
    draw:'M3 17 17 3l4 4L7 21H3ZM14 6l4 4M11 21h10',
    zoom:'M10 7v6m-3-3h6m3 6 5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
    fit:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7'
  }
  const icon=key=>symbols[key]?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>':I(key==='delete'?'trash':key,18)
  const tools=tr('Flip|Copy|Front|Back|Delete','翻转|复制|置顶|置底|删除','反転|複製|最前面|最背面|削除')
  const clear=T('Clear stickers','清空贴纸','シールを消す')
  const mode=T('Stickers','贴纸','シール'),pens=T('Draw','涂鸦','お絵かき')
  const zoomName=T('Zoom in','局部放大','拡大')
  modal(title,`<div class="dc-root">
    <div class="dc-desk">
      <div class="dc-window"><canvas class="dc-main" width="800" height="2200" tabindex="0" aria-label="${esc(title)}"></canvas></div>
      <div class="dc-focus">${make('zoom',icon('zoom')+'2×',zoomName)}${[0,1,2,3].map(i=>make('frame'+i,num(i),T('Photo ','照片 ','写真 ')+num(i))).join('')}</div>
    </div>
    <div class="dc-tray">
      <div class="dc-tabs">${make('stickers',icon('heart')+mode)}${make('draw',icon('draw')+pens)}</div>
      <div class="dc-scroll">
        <div class="dc-stickers">
          <div class="dc-groups">${decals().map((s,i)=>make('group'+i,s)).join('')}</div>
          <div class="dc-grid"></div>
          <div class="dc-order">${make('prev','‹',T('Previous sticker','上个贴纸','前のシール'))}<strong aria-live="polite"></strong>${make('next','›',T('Next sticker','下个贴纸','次のシール'))}${make('clear',clear)}</div>
          <div class="dc-settings">
            ${range('size',T('Size','大小','サイズ'),60,490)}
            ${range('angle',T('Angle','角度','角度'),-180,180)}
            <div class="dc-tools">${['flip','clone','front','back','delete'].map((key,i)=>make(key,icon(key)+'<span>'+tools[i]+'</span>',tools[i])).join('')}</div>
          </div>
        </div>
        <div class="dc-draw">
          <div class="dc-brushes">${brushes.map((s,i)=>make('brush'+i,'<canvas width="280" height="76"></canvas>'+s)).join('')}</div>
          <div class="dc-palette">${colors.map((s,i)=>make('ink'+i,'<i style="background:'+s+'"></i>',colorNames[i])).join('')}</div>
          ${range('width',T('Width','笔粗','太さ'),4,60)}
          <div class="dc-tools"><label class="dc-custom"><input type="color" value="${ink}">${T('Custom color','自选颜色','色を選ぶ')}</label>${make('clearDraw',icon('trash')+T('Clear ink','清空涂鸦','絵を消す'))}</div>
          <p class="dc-note">${T('Draw on the strip. Choose a photo number for a closer view.','在照片条上画画。点照片编号可放大细节。','写真に直接描けます。番号を選ぶと拡大できます。')}</p>
        </div>
      </div>
    </div>
    <div class="dc-footer">
      ${make('undo',icon('undo'),T('Undo','撤销','元に戻す'))}${make('redo',icon('redo'),T('Redo','重做','やり直す'))}
      <span class="dc-count"></span>
      ${make('cancel',T('Cancel','取消','キャンセル'))}${make('done',icon('check')+T('Done','完成','完了'))}
    </div>
  </div>`,'wide')
  const dialog=$('#box'),root=dialog.querySelector('.dc-root')
  const get=s=>root.querySelector(s),key=k=>get('[data-dc="'+k+'"]'),slider=k=>get('[data-dc-range="'+k+'"]')
  const view=get('.dc-window'),v=get('.dc-main'),c=v.getContext('2d')
  const base=paint(cv(800,2200),where,{clean:true}),paper=cv(800,2200),pc=paper.getContext('2d')
  const press=(k,on)=>key(k).setAttribute('aria-pressed',String(on))
  function bake(){
    pc.drawImage(base,0,0)
    for(const l of lines)line(pc,l)
  }
  function repaint(){
    if(paintJob)return
    paintJob=requestAnimationFrame(()=>{
      paintJob=0
      c.drawImage(paper,0,0)
      if(drag?.stroke)line(c,drag.stroke)
      for(const s of pieces)cut(c,s.id,s.x,s.y,s.s,s.r,s.flip)
      const s=pieces[pos]
      if(!s||drawMode)return
      c.save();c.translate(s.x,s.y);c.rotate(s.r)
      const side=s.s+18
      boxPath(c,-side/2,-side/2,side,side,23)
      c.strokeStyle='#ffffff';c.lineWidth=10;c.stroke()
      c.strokeStyle='#e62850';c.setLineDash([16,10]);c.lineWidth=6;c.stroke();c.restore()
    })
  }
  function middle(){return (view.scrollTop+view.clientHeight/2)*2200/v.offsetHeight}
  function fit(y=focus){
    v.style.width=Math.min(view.clientWidth,view.clientHeight*8/22*(zoomed?2:1))+'px'
    view.scrollTop=zoomed?y*v.offsetHeight/2200-view.clientHeight/2:0
    const name=zoomed?T('Full strip','完整照片条','全体を表示'):zoomName
    const factor=Math.min(2,Math.round(view.clientWidth*22/(view.clientHeight*8)*10)/10)
    key('zoom').innerHTML=icon(zoomed?'fit':'zoom')+(zoomed?1:factor)+'×'
    key('zoom').title=name;key('zoom').setAttribute('aria-label',name)
    press('zoom',zoomed);markFrame()
  }
  function markFrame(){
    if(zoomed)focus=middle()
    // The end photos cannot be centered when the visible area spans two shots.
    const half=1100*view.clientHeight/v.offsetHeight
    const distances=[0,1,2,3].map(n=>Math.abs(focus-lim(283+496*n,half,2200-half)))
    const closest=distances.indexOf(Math.min(...distances))
    for(let i=0;i<4;i++)press('frame'+i,zoomed&&i===closest)
  }
  function reveal(){
    const s=pieces[pos]
    if(s){focus=s.y;if(zoomed)fit(focus)}
  }
  function groups(){
    decals().forEach((_,i)=>press('group'+i,i===group))
    const ids=Array.from({length:group===8?8:6},(_,i)=>6*group+i)
    get('.dc-grid').style.setProperty('--dc-cols',group===8?'4':'3')
    get('.dc-grid').innerHTML=ids.map(id=>make('add'+id,'<canvas width="208" height="164"></canvas>',stickerName(id))).join('')
    for(const id of ids)cut(key('add'+id).firstChild.getContext('2d'),id,104,79,148)
  }
  function samples(){
    brushes.forEach((_,i)=>{
      const a=key('brush'+i).firstChild.getContext('2d')
      a.clearRect(0,0,280,76)
      const pts=Array.from({length:i===3?19:45},(_,j)=>{
        const t=j/(i===3?18:44)
        return [32+216*t,40+14*Math.sin(t*8-.7)]
      })
      line(a,{kind:i,ink,size:[8,26,10,12][i],pts})
      press('brush'+i,brush===i)
    })
    colors.forEach((s,i)=>press('ink'+i,s===ink))
    get('.dc-custom input').value=ink
  }
  function meter(k,value,suffix=''){
    const el=slider(k)
    el.value=value;el.nextElementSibling.textContent=value+suffix
  }
  function sync(){
    const s=pieces[pos],full=pieces.length>=limit
    const title=s?stickerName(s.id):T('Pick a sticker','请选择贴纸','シールを選択')
    get('.dc-order strong').textContent=title
    get('.dc-count').innerHTML='<span>'+(drawMode?pens:mode)+' · </span>'+(drawMode?lines.length:pieces.length+' / '+limit)
    for(const k of ['prev','next','clear'])key(k).disabled=!pieces.length
    for(const k of ['flip','clone','front','back','delete'])key(k).disabled=!s
    key('clone').disabled=!s||full
    key('front').disabled=!s||pos===pieces.length-1;key('back').disabled=!s||pos===0
    key('clearDraw').disabled=!lines.length
    key('undo').disabled=!history[+drawMode].length
    key('redo').disabled=!forward[+drawMode].length
    slider('angle').disabled=slider('size').disabled=!s
    meter('angle',s?Math.round(s.r*180/Math.PI):0,'°');meter('size',s?s.s:210);meter('width',width)
    press('flip',!!s?.flip)
    for(const el of root.querySelectorAll('[data-dc^=add]')){
      el.disabled=full;el.setAttribute('aria-pressed',String(s?.id===+el.dataset.dc.slice(3)))
    }
    repaint()
  }
  function tab(){
    get('.dc-draw').hidden=!drawMode
    get('.dc-stickers').hidden=drawMode
    press('draw',drawMode);press('stickers',!drawMode)
    v.style.cursor=drawMode?'crosshair':'grab'
    get('.dc-scroll').scrollTop=0
    sync()
  }
  const snapshot=()=>drawMode?lines.slice():{pieces:copy(pieces),pos}
  function record(){
    const i=+drawMode
    history[i].push(snapshot());if(history[i].length>60)history[i].shift()
    forward[i].length=0
  }
  function step(back){
    const i=+drawMode,from=(back?history:forward)[i],to=(back?forward:history)[i]
    if(!from.length)return
    to.push(snapshot())
    if(drawMode){lines=from.pop();bake()}
    else{const s=from.pop();pieces=s.pieces;pos=s.pos;reveal()}
    sync()
  }
  function place(s,x,y){
    s.x=Math.round(lim(x,22,778));s.y=Math.round(lim(y,22,2178))
  }
  function add(id,source){
    if(pieces.length>=limit)return
    record()
    const n=pieces.length%4
    const s=source?{...source}:{id,x:[407,579,240,374][n],y:0,s:210,r:0,flip:false}
    if(source)place(s,s.x+(s.x>625?-106:106),s.y+(s.y>1940?-85:85))
    else place(s,s.x,(zoomed?middle():[785,1280,285,1770][n])+[12,125,-112,69][n])
    pos=pieces.push(s)-1
    tone('pop');sync();reveal()
  }
  function commit(){
    const decorated=JSON.stringify(pieces)!==JSON.stringify(original.stickers)
    const drawn=lines.length!==original.lines.length||lines.some((l,i)=>l!==original.lines[i])
    if(decorated||drawn){
      const before=snapState()
      original.stickers=pieces;original.lines=lines
      remember(before)
    }
    closeBox();refresh('pop')
    if(decorated)progress('decorate')
    if(drawn)progress('draw')
  }
  root.addEventListener('click',e=>{
    const k=e.target.closest('[data-dc]')?.dataset.dc
    if(!k||drag)return
    const n=parseInt(k.replace(/^\D+/,''),10),s=pieces[pos]
    if(k==='done')return commit()
    if(k==='cancel')return closeBox()
    if(k==='stickers'||k==='draw'){drawMode=k==='draw';return tab()}
    if(k==='undo'||k==='redo')return step(k==='undo')
    if(k==='zoom'){zoomed=!zoomed;return fit(zoomed?s?.y??focus:focus)}
    if(k.startsWith('frame')){zoomed=true;return fit(283+496*n)}
    if(k.startsWith('group')){group=n;groups();return sync()}
    if(k.startsWith('add'))return add(n)
    if(k.startsWith('brush')){brush=n;return samples()}
    if(k.startsWith('ink')){ink=colors[n];return samples()}
    if(k==='prev'||k==='next'){
      pos=pos<0?(k==='prev'?pieces.length-1:0):(pos+(k==='prev'?-1:1)+pieces.length)%pieces.length
      reveal();return sync()
    }
    if(k==='clearDraw'){record();lines=[];bake();return sync()}
    if(k==='clear'){record();pieces=[];pos=-1;return sync()}
    if(!s)return
    if(k==='clone')return add(s.id,s)
    record()
    if(k==='flip')s.flip=!s.flip
    else if(k==='delete'){pieces.splice(pos,1);pos=Math.min(pieces.length-1,pos)}
    else if(k==='front'){pieces.splice(pos,1);pos=pieces.push(s)-1}
    else if(k==='back'){pieces.splice(pos,1);pieces.unshift(s);pos=0}
    sync();reveal()
  })
  root.addEventListener('input',e=>{
    const el=e.target,k=el.dataset.dcRange,s=pieces[pos]
    if(el.type==='color'){ink=el.value;return samples()}
    if(k==='width')width=+el.value
    else if(s&&k){
      if(changing!==k){record();changing=k}
      if(k==='size')s.s=+el.value
      else s.r=+el.value*Math.PI/180
    }
    sync()
  })
  root.addEventListener('change',()=>changing='')
  const point=e=>{
    const box=v.getBoundingClientRect()
    return [Math.round((e.clientX-box.left)*800/box.width),Math.round((e.clientY-box.top)*2200/box.height)]
  }
  function hit(x,y){
    for(let i=pieces.length-1;i>=0;i--){
      const s=pieces[i],a=Math.cos(s.r),b=Math.sin(s.r),dx=x-s.x,dy=y-s.y
      const im=art['st'+s.id],ratio=im?.naturalWidth/im?.naturalHeight||1
      const padding=Math.min(34,9*800/v.clientWidth)
      if(Math.abs(dx*a+dy*b)<=s.s*Math.min(1,ratio)/2+padding&&Math.abs(dy*a-dx*b)<=s.s*Math.min(1,1/ratio)/2+padding)return i
    }
    return -1
  }
  v.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return
    const [x,y]=point(e)
    if(drawMode)drag={id:e.pointerId,stroke:{kind:brush,ink,size:width,pts:[[x,y]]}}
    else{
      pos=hit(x,y);sync()
      const s=pieces[pos]
      if(!s)return
      drag={id:e.pointerId,dx:x-s.x,dy:y-s.y,x,y}
      v.style.cursor='grabbing'
    }
    v.setPointerCapture(e.pointerId);repaint()
  })
  function move(e){
    if(e.pointerId!==drag?.id)return
    const [x,y]=point(e)
    if(drag.stroke){
      const {pts,kind,size}=drag.stroke,[px,py]=pts.at(-1)
      const distance=Math.hypot(x-px,y-py),gap=kind===3?Math.max(8,size*1.1):2
      if(distance<gap)return
      const steps=kind===3?Math.floor(distance/gap):1
      for(let i=1;i<=steps;i++)pts.push([Math.round(px+i*(x-px)/steps),Math.round(py+i*(y-py)/steps)])
    }else{
      if(!drag.changed){
        if(Math.hypot(x-drag.x,y-drag.y)<5)return
        record();drag.changed=true
      }
      place(pieces[pos],x-drag.dx,y-drag.dy)
      if(zoomed){
        const rect=view.getBoundingClientRect()
        if(e.clientY<rect.top+18)view.scrollTop-=9
        if(e.clientY>rect.bottom-18)view.scrollTop+=9
      }
    }
    repaint()
  }
  function finish(e){
    if(e.pointerId!==drag?.id)return
    if(e.type==='pointerup')move(e)
    if(drag.stroke){record();lines.push(drag.stroke);bake()}
    drag=null;v.style.cursor=drawMode?'crosshair':'grab'
    sync()
  }
  v.addEventListener('pointermove',move)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(type,finish)
  view.addEventListener('scroll',markFrame)
  const resize=new ResizeObserver(()=>fit())
  resize.observe(view)
  dialog.addEventListener('close',()=>{resize.disconnect();cancelAnimationFrame(paintJob)},{once:true})
  bake();groups();samples();tab();fit()
}
