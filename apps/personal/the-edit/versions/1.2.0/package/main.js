'use strict'
let S, slot=0, selected=-1, previous=null, focused=false
const items={}, portraits=[], B=button, two=n=>String(n).padStart(2,'0')
const categories=()=>T(['Outerwear','Top','Bottoms','Bag','Shoes','Accessory'],['外套','上衣','下装','手袋','鞋履','配饰'],['アウター','トップス','ボトムス','バッグ','靴','小物'])
const modes=()=>T(['Everyday','Work','Date','Travel','Evening'],['日常','通勤','约会','旅行','晚宴'],['日常','通勤','デート','旅','ディナー'])
const climates=()=>T(['Hot','Warm','Cool','Cold'],['炎热','温暖','微凉','寒冷'],['真夏','暖かい','涼しい','寒い'])
const symbols={
 heart:'M12 21 3.9 13A5.6 5.6 0 0 1 12 5.2 5.6 5.6 0 0 1 20.1 13Z',arrow:'M4 12H20M14 6l6 6-6 6',left:'M20 12H4M10 6l-6 6 6 6',up:'M6 18 18 6M7 6h11v11',down:'M6 9l6 6 6-6',
 pin:'M8 4V3h8v1m-7 0-1 7-3 3v1h14v-1l-3-3-1-7M12 15v6',spark:'M10 4Q9 12 2 13Q9 14 10 22Q11 14 18 13Q11 12 10 4M19 2v6m-3-3h6',
 plus:'M4 12H20M12 4V20',minus:'M4 12H20',check:'M4 12l5 5L20 6',undo:'M4 11a8 8 0 1 1 2 7M4 4v7h7',redo:'M20 11a8 8 0 1 0-2 7M20 4v7h-7',
 export:'M5 10H3v11h18V10h-2M12 15V2M7 7l5-5 5 5',globe:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',layers:'M2 9l10-6 10 6-10 6zM2 14l10 6 10-6',
 date:'M3 5h18v16H3zM7 2v6m10-6v6M3 10h18M8 15h3',hanger:'M9 5a3 3 0 1 1 4 3l-1 2L2 17v2h20v-2l-10-7',tune:'M3 7h9M16 7h5M3 17h5m4 0h9M12 4h4v6h-4zM8 14h4v6H8z',
 mix:'M3 6h3C11 6 13 18 18 18h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 zoom:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6M6 10h8M10 6v8',x:'M5 5l14 14M5 19 19 5',eye:'M1 12Q12 -4 23 12Q12 28 1 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
}
const I=(k,w=18,fill=false)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[k]}"/></svg>`
const icon=(a,k,label,c='')=>B(a,I(k),'icon '+c,label),present=id=>id!=null
const eq=(a,b)=>a.every((x,i)=>x===b[i]), matchLook=f=>looks.findIndex(row=>eq(row,f.outfit))
const lookNumber=f=>matchLook(f)+1||f.no
const titleOf=f=>stories[matchLook(f)]?.[lang]||modes()[f.mode]+T(' Edit','造型','コーデ')+' '+two(f.no)
const itemName=id=>S.meta[id]?.name||S.own[id]?.name||catalog[id]?.name[lang]||''
const color=id=>S.meta[id]?.color||catalog[id]?.color||'#bc9377'
const palette=f=>f.outfit.filter(present).map(color)
const swatches=f=>'<div class="dots">'+f.outfit.filter(present).map(id=>`<i title="${esc(itemName(id))}" style="--color:${color(id)}"></i>`).join('')+'</div>'
const itemSrc=id=>(catalog[id]||S.own[id]).src
const img=(id,lazy=false)=>`<img alt="${esc(itemName(id))}" draggable="false" ${lazy?'loading="lazy" ':''}crossorigin="anonymous" decoding="async" src="${itemSrc(id)}">`
const itemSlot=id=>catalog[id]?.slot??S.own[id].slot
const save=()=>db.save(S), clone=o=>JSON.parse(JSON.stringify(o))
const fav=()=>S.faves.findIndex(f=>eq(S.outfit,f.outfit))
const current=()=>clone({outfit:S.outfit,no:S.no,ref:S.ref,style:S.style,mode:S.mode,layout:S.layout,background:S.background,note:S.faves[fav()]?.note||''})
const frame=()=>({...current(),pins:[...S.pins]})
const undoStack=[],redoStack=[]
function remember(data=frame()){undoStack.push(data);if(undoStack.length>40)undoStack.shift();redoStack.length=0}
function loadFrame(f){
 Object.assign(S,{layout:null,style:0,ref:Math.max(0,matchLook(f)),background:0,pins:Array(6).fill(false)},clone(f))
 delete S.note;selected=-1;closeBox();save();mount()
}
function historyStep(back){
 const from=back?undoStack:redoStack,to=back?redoStack:undoStack
 if(from.length){to.push(frame());loadFrame(from.pop())}
}
function apply(outfit,mode=S.mode,ref=S.ref,reset=false,pins=S.pins,style=S.style){
 remember()
 if(!eq(outfit,S.outfit))S.no=++S.counter
 S.outfit=[...outfit];S.mode=mode;S.pins=[...pins];S.style=style
 if(S.layout&&!reset)S.layout=S.layout.map((pos,i)=>previous?.outfit[i]===outfit[i]?pos:null)
 S.ref=matchLook(S)>=0?matchLook(S):ref
 if(reset)S.layout=null
 selected=-1;closeBox();save();mount()
}
function useLook(i,style=S.style){
 apply(looks[i],scenes[i],i,true,Array(6).fill(false),style)
}
function browseLook(i,style){
 if(S.pins.some(Boolean))apply(looks[i].map((id,j)=>S.pins[j]?S.outfit[j]:id),scenes[i],i,false,S.pins,style)
 else useLook(i,style)
}
function step(d){
 const rows=styleLooks(S.style),at=rows.indexOf(S.ref)
 browseLook(rows[at<0?(d>0?0:rows.length-1):(at+d+rows.length)%rows.length],S.style)
}
function switchStyle(style){
 if(!style){
  if(!S.style)return
  remember();S.style=0;save();mount()
 }
 else if(style===S.style)step(1)
 else browseLook(styleLooks(style)[0],style)
}
function canvas(w,h){let v=document.createElement('canvas');v.width=w;v.height=h;return v}
const papers=['#f6f3ed','#eadcd2','#dee2dd','#c9d3dc','#292729','#f2e2e4']
// Centers, bounds and angle in a common 1220 × 1000 coordinate system.
function baseLayout(f){
 const short=f.outfit[0]==null, ids=f.outfit
 const low=!short&&items[ids[0]]?.naturalHeight/items[ids[0]]?.naturalWidth<1.65
 const shortHem=items[ids[2]]?.naturalHeight/items[ids[2]]?.naturalWidth<1.55
 return short?[[185,392,343,694,-7,1],[333,293,502,517,-5,3],[806,509,420,816,7,2],[351,755,394,365,-10,5],[1052,778,257,340,-10,6],[941,124,248,172,9,4]]
 :[[245,low?366:450,low?471:434,830,-7,1],[604,280,335,459,5,3],[901,shortHem?491:579,351,760,7,2],[low?395:460,low?747:741,low?416:377,390,-9,5],[1087,shortHem?817:777,242,315,-11,6],[934,111,272,171,10,4]]
}
// Replaced pieces use their own proportions once their photos have loaded.
function placements(f){
 if(!f.layout)return baseLayout(f)
 if(f.layout.includes(null)){
  const defaults=baseLayout(f)
  return f.layout.map((pos,i)=>pos||defaults[i])
 }
 return f.layout
}
const ordered=f=>[0,1,2,3,4,5].filter(i=>present(f.outfit[i])).sort((a,b)=>placements(f)[a][5]-placements(f)[b][5])
function fit(id,[x,y,w,h,r,z]){
 const im=items[id],s=Math.min(w/im.naturalWidth,h/im.naturalHeight)
 return [x,y,im.naturalWidth*s,im.naturalHeight*s,r,z]
}
function paintBoard(c,f,x,y,w,h){
 let scale=Math.min(w/1220,h/1000)
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x+w/2-610*scale,y+h/2-500*scale);c.scale(scale,scale)
 for(let i of ordered(f)){
  const id=f.outfit[i],[cx,cy,iw,ih,r]=fit(id,placements(f)[i])
  c.save();c.translate(cx,cy);c.rotate(r*Math.PI/180);c.shadowColor='#2f190d40';c.shadowOffsetY=scale*11;c.shadowBlur=scale*16;c.drawImage(items[id],-iw/2,-ih/2,iw,ih);c.restore()
 }
 c.restore()
}
function preview(f,w=440){
 const h=Math.round(w/1.22),v=canvas(w,h),c=v.getContext('2d')
 c.fillStyle=papers[f.background||0];c.fillRect(0,0,w,h);paintBoard(c,f,0,0,w,h);return v
}
function fillViews(fs){
 $$('#box canvas[data-view]').forEach((el,i)=>{
  const f=fs[i]
  el.width=440;el.height=Math.round(440/1.22)
  loadPieces(f).then(()=>{
   if(el.isConnected)el.replaceWith(preview(f))
  }).catch(()=>{if(el.isConnected)imageError()})
 })
}
function bindSelect(id,list,value,caption=''){
 return `<label class="select">${caption?'<span>'+caption+'</span>':''}<select id="${id}" aria-label="${caption||list[0]}">${list.map((x,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+x+'</option>').join('')}</select></label>`
}
function popup(title,content,kind=''){
 $('#box').className=kind;box(title,content)
}
// The host serves assets to an opaque-origin frame. Anonymous CORS keeps
// the canvases used by the lookbook and JPEG export readable.
function photo(src){
 const im=new Image()
 im.crossOrigin='anonymous'
 im.src=src
 return im.decode().then(()=>im)
}
const loading=new Map()
const imageError=()=>toast(T('A photo could not be opened.','无法打开图片。','写真を開けませんでした。'))
function loadPieces(f){
 return Promise.all(f.outfit.filter(present).map(id=>{
  if(items[id])return items[id]
  if(!loading.has(id)){
   const src=itemSrc(id)
   loading.set(id,photo(src).then(im=>{
    if(catalog[id]||S.own[id])items[id]=im
   }).finally(()=>loading.delete(id)))
  }
  return loading.get(id)
 }))
}


function place(node,i){
 const id=S.outfit[i], [x,y,w,h,r,z]=fit(id,placements(S)[i])
 node.style.cssText=`left:${(x-w/2)/12.2}%;top:${(y-h/2)/10}%;width:${w/12.2}%;height:${h/10}%;transform:rotate(${r}deg);z-index:${z}`
}
function animate(el,frames,time=450,delay=0){
 if(!reduced.matches&&el)el.animate(frames,{duration:time,easing:'cubic-bezier(.2,.76,.21,1)',delay,fill:'backwards'})
}
let renderId=0
function mount(force=false,focusedAction=document.activeElement?.dataset.a){
 const revision=++renderId
 if(S.outfit.some(id=>present(id)&&!items[id])){
  $('#app').inert=true
  loadPieces(S).then(()=>{
   if(renderId===revision)mount(force,focusedAction)
  }).catch(()=>{if(renderId===revision){
    $('#app').inert=false
    if(previous)loadFrame(previous)
    imageError()
   }})
  return
 }
 $('#app').inert=false
 if(S.layout)S.layout=placements(S)
 const m=matchLook(S),i=m<0?S.ref:m,liked=fav()>=0, f=frame(),last=previous
 const ref=stories[i],custom=m<0
 const outgoing=!reduced.matches&&last?$$('.board .garment').filter(el=>last.outfit[el.dataset.slot]!==S.outfit[el.dataset.slot]):[]
 const sub=custom?describe(S):ref[lang+3]
 const heart=liked?T('Saved','已收藏','保存済み'):T('Save look','收藏搭配','保存する')
 const nav=[['gallery',T('Editorial','灵感画报','特集')],['closet',T('Wardrobe','衣橱','クローゼット')],['book',T('Lookbook','搭配册','コーデ帳')+(S.faves.length?'<sup>'+S.faves.length+'</sup>':'')],['week',T('Planner','一周计划','週間予定')],['briefs',T('Challenges','造型挑战','お題')]]
 const shade=papers[S.background]
 const style=styleNames()[styleOf(i)]
 $('#app').innerHTML=`<header><div class="brand">The <em>Edit</em></div>
 <nav>${nav.map(([a,t])=>B(a,t,S.challenge!=null&&a==='briefs'?'on':'')).join('')}</nav>
 <section>${B('language',I('globe',16)+L())}${B('export',I('export',16)+T('Export','导出','書き出し'),'share')}</section></header>
 ${styleBar(S.style,"filter")}
 <div class="desk ${i>=12&&i<36?'street':''} ${focused?'focused':''}">
 <div class="cover">
 ${B('full'+i,'<img crossorigin="anonymous" draggable="false" alt="'+esc(ref[lang])+'" src="look'+i+'.webp">','picture',T('View street style','查看街拍','全身を見る'))}
 <div class="coverHead">${B('story'+i,I('grid',14)+T('In detail','造型解读','解説'),'glass')}${icon('full'+i,'expand',T('Enlarge','放大','拡大'),'glass')}</div>
 <div class="caption"><div><small>${custom?T('REFERENCE','灵感参考','参考写真'):style+' &nbsp; / &nbsp; '+modes()[scenes[i]]}</small><em>${esc(ref[0])}</em></div>
 ${icon('back','left',T('Previous look','上一套','前へ'))}${icon('next','arrow',T('Next look','下一套','次へ'))}</div></div>
 <section class="paper ${S.background===4?'dark':''}" style="--shade:${shade}">
 <div class="guide">${S.challenge!=null?B('progress',I('spark',16)+briefTitle()+' · '+progress(),'briefLink'):S.trip.length&&S.trip.length<3?B('capsule',I('hanger',16)+' '+T('Pack','行李箱','旅支度')+' '+S.trip.length+'/3','briefLink'):'<small>FLAT LAY &nbsp; / &nbsp; '+two(S.outfit.filter(present).length)+' PCS</small>'}
 ${B('story'+i,'<img crossorigin="anonymous" alt="" src="look'+i+'.webp">'+T('Street style','看街拍','スナップ')+I('up',13),'peek')}<span class="fill"></span>${icon('prev','undo',T('Undo','撤销','戻す'))}${icon('redo','redo',T('Redo','重做','やり直す'))}
 ${icon('paper','layers',T('Layout & paper','排版与底色','レイアウトと背景'))}${icon('focus','expand',T('Toggle focus','切换专注模式','集中モード'))}</div>
 <div class="mobileSteps">${icon('back','left',T('Previous look','上一套','前へ'))}${icon('next','arrow',T('Next look','下一套','次へ'))}</div>
 <div class="stageWrap"><div class="board"></div></div><div class="gesture"></div></section>
 <aside><div class="notes"><div class="kicker"><b></b> ${custom?'MY EDIT':style} &nbsp; Nº ${two(custom?S.no:i+1)}${custom?'':' / '+looks.length}</div>
 <h1>${titleOf(S)}</h1><p title="${esc(sub)}">${esc(sub)}</p>${swatches(S)}</div>
 <section class="lineup"><div class="row"><span class="fill">${T('In this look','造型单品','アイテム')}</span>${B('closet',T('Wardrobe','衣橱','一覧')+I('up',14))}</div>
 <div class="thumbs">${S.outfit.map((id,j)=>B('slot'+j,(id==null?I('plus',14):img(id))+(S.pins[j]?I('pin',13,true):''),'',categories()[j]+' · '+itemName(id))).join('')}</div></section>
 <div class="actions"><div class="row">${B('stylist',I('spark')+T('Style me','为我搭配','コーデ提案'),'primary fill')+B('love',I('heart',20,liked),'outline icon '+(liked?'loved':''),heart)}</div>
 <div class="row">${B('mix',I('mix',16)+T('Remix','换一套','おまかせ'),'outline fill')+B('plan',I('date',16)+T('Plan','排入日程','予定へ'),'outline fill')}</div>
 </div></aside></div>`
 $('[data-a=prev]').disabled=!undoStack.length;$('[data-a=redo]').disabled=!redoStack.length
 revealFilter($('.editions'))
 if(focusedAction?.startsWith('filter'))$('.editions [aria-pressed=true]').focus({preventScroll:true})
 const board=$('.board')
 for(const old of outgoing){
  const ghost=document.createElement('div');ghost.className='ghost';ghost.style.cssText=old.style.cssText
  const image=old.querySelector('img').cloneNode()
  ghost.append(image);board.append(ghost)
  animate(image,[{opacity:1},{opacity:0,transform:'translate(-4%,-6%) rotate(-4deg) scale(.92)'}],230)
  setTimeout(()=>ghost.remove(),220)
 }
 for(const j of ordered(f)){
  const id=S.outfit[j],btn=document.createElement('button')
  btn.type='button';btn.className='garment';btn.dataset.slot=j;btn.innerHTML=img(id)+(S.pins[j]?'<i>'+I('pin',14,true)+'</i>':'')
  btn.setAttribute('aria-label',itemName(id));btn.title=itemName(id)
  board.append(btn);place(btn,j);drag(btn,j)
  if(last?.outfit[j]!==id||force)animate(btn.querySelector('img'),[{opacity:0,transform:'translate(4%,10%) rotate(5deg) scale(.91)'},{opacity:1,transform:'translateY(-1.8%) rotate(-.7deg) scale(1.015)',offset:.64},{transform:'none'}],530,j*42)
  else if(!eq(placements(last)[j],placements(f)[j])){
   const old=btn.cloneNode(false);place(old,j);animate(btn,[Object.fromEntries(['left','top','width','height','transform'].map(k=>[k,old.style[k]])),{}],350)
  }
 }
 if(!last||last.ref!==i){
  const photo=$('.picture')
  if(last&&portraits[last.ref]){const old=portraits[last.ref].cloneNode();old.className='leaving';photo.prepend(old);animate(old,[{opacity:1},{opacity:0}],650);setTimeout(()=>old.remove(),660)}
  animate(photo.lastChild,[{opacity:0,transform:'scale(1.045)'},{opacity:1,transform:'scale(1)'}],700)
  animate($('.caption em'),[{opacity:0,transform:'translateY(14px)'},{}],430)
 }
 if(!last||!eq(last.outfit,S.outfit)){
  animate($('.notes'),[{opacity:0,transform:'translateY(8px)'},{}],405,55)
  $$('.dots i').forEach((e,j)=>animate(e,[{scale:0},{scale:1.13,offset:.7},{scale:1}],275,95+j*35))
 }
 if(last&&last.ref!==i)delete portraits[last.ref]
 portraits[i]=$('.picture img:last-child')
 let start;$('.picture').onpointerdown=e=>{start=e.clientX}
 $('.picture').onpointerup=e=>{if(Math.abs(start-e.clientX)>42){e.currentTarget.dataset.a='';step(start>e.clientX?1:-1)}}
 board.onpointerdown=e=>{if(e.target===board)selectPiece(-1)}
 previous=f;selectPiece(selected)
}
function selectPiece(j){
 selected=j;$$('.garment').forEach(el=>el.classList.toggle('selected',+el.dataset.slot===j))
 const g=$('.gesture')
 if(j<0){g.innerHTML=I('hanger',17)+T('Tap to swap · Drag to arrange','点按替换单品 · 拖动调整位置','タップで交換・ドラッグで移動');return}
 g.innerHTML=B('slot'+j,I('mix',15)+categories()[j],'switch')+icon('pin'+j,'pin',T('Pin for styling','推荐时锁定','固定'),S.pins[j]?'pinned':'')+
 icon('less','minus',T('Smaller','缩小','縮小'))+icon('more','plus',T('Larger','放大','拡大'))+
 icon('ccw','undo',T('Rotate left','左旋','左回転'))+icon('cw','redo',T('Rotate right','右旋','右回転'))+
 icon('front','layers',T('Bring forward','置顶','前面へ'))+icon('done','check',T('Done','完成','完了'))
}
function lift(layout,i){const top=Math.max(...layout.map(x=>x[5]));layout[i][5]=top+1}
function drag(btn,i){
 let d,swallow=false
 btn.onpointerdown=e=>{
  if(e.button!==0||d)return
  swallow=false
  const {width}=$('.board').getBoundingClientRect()
  d={id:e.pointerId,x:e.clientX,y:e.clientY,start:[...placements(S)[i]],scale:1220/width,old:frame()}
  btn.setPointerCapture(e.pointerId)
 }
 btn.onpointermove=e=>{
  if(!d||e.pointerId!==d.id)return
  const dx=e.clientX-d.x,dy=e.clientY-d.y
  if(!d.moved){
   if(Math.hypot(dx,dy)<5)return
   d.moved=true;selectPiece(i);S.layout??=baseLayout(S);lift(S.layout,i);btn.classList.add('lift')
  }
  const v=S.layout[i];v[0]=lim(Math.round(d.start[0]+dx*d.scale),62,1158);v[1]=lim(Math.round(d.start[1]+dy*d.scale),62,938);place(btn,i)
 }
 btn.onlostpointercapture=e=>{
  if(!d||e.pointerId!==d.id)return
  if(d.moved){swallow=true;remember(d.old);btn.classList.remove('lift');previous=frame();save();$('[data-a=prev]').disabled=false;$('[data-a=redo]').disabled=true}
  d=null
 }
 btn.onclick=e=>{if(!swallow||e.detail===0)drawer(i);swallow=false}
 btn.onkeydown=e=>{if(/^Arrow/.test(e.key)){e.preventDefault();selectPiece(i);adjust(e.key);$('.garment[data-slot="'+i+'"]').focus()}}
}
function adjust(a){
 remember();S.layout??=baseLayout(S)
 const v=S.layout[selected]
 if(a==='front')lift(S.layout,selected)
 else if(a==='less'||a==='more'){
  const scale=lim(a==='less'?1/1.1:1.1,108/v[2],Math.min(930/v[2],1050/v[3]))
  v[2]*=scale;v[3]*=scale
 }else if(a.startsWith('Arrow')){
  v[0]=lim(v[0]+(a==='ArrowLeft'?-10:a==='ArrowRight'?10:0),62,1158)
  v[1]=lim(v[1]+(a==='ArrowUp'?-10:a==='ArrowDown'?10:0),62,938)
 }else v[4]+=a==='ccw'?-5:5
 save();mount()
}


function lightbox(src,name){
 const pop=document.createElement('dialog')
 pop.className='lightbox';pop.setAttribute('aria-label',name)
 pop.innerHTML='<button class="inspect" aria-label="'+T('Zoom','缩放','ズーム')+'"><img crossorigin="anonymous" draggable="false" alt="'+esc(name)+'" src="'+src+'"></button><button class="exitZoom" aria-label="'+T('Close','关闭','閉じる')+'">'+I('x',21)+'</button>'
 document.body.append(pop);pop.showModal()
 pop.onclose=()=>pop.remove()
 const surface=pop.querySelector('.inspect'),photo=surface.querySelector('img')
 const pan=e=>{const {left,top,width,height}=surface.getBoundingClientRect()
  photo.style.transformOrigin=lim((e.clientX-left)*100/width,0,100)+'% '+lim((e.clientY-top)*100/height,0,100)+'%'
 }
 surface.onclick=e=>{pan(e);surface.classList.toggle('closer')}
 surface.onpointermove=pan
 pop.querySelector('.exitZoom').onclick=()=>pop.close()
}
function collectAnimation(){
 if(reduced.matches)return
 const board=$('.board').getBoundingClientRect(),target=$('[data-a=book]').getBoundingClientRect()
 const fly=preview(S,350);fly.className='collect';document.body.append(fly)
 const x=board.x+board.width*.47-80,y=board.y+board.height*.53-70
 fly.style.left=x+'px';fly.style.top=y+'px'
 const anim=fly.animate([{opacity:0,transform:'scale(.84) rotate(-6deg)'},{opacity:1,transform:'translateY(-12px) scale(1.07) rotate(-6deg)',offset:.27},{opacity:.94,offset:.72},{opacity:0,transform:'translate('+(target.x+target.width*.5-x-80)+'px,'+(target.y+target.height*.5-y-68)+'px) scale(.08) rotate(5deg)'}],{duration:670,easing:'cubic-bezier(.36,.04,.19,1)'})
 anim.onfinish=()=>fly.remove()
 animate($('[data-a=book]'),[{transform:'none'},{transform:'translateY(-3px) scale(1.12)',color:'#742036',offset:.55},{transform:'none'}],360,380)
}
function paperMenu(){
 popup(T('Layout & paper','排版与底色','レイアウトと背景'),'<div class="papers">'+papers.map((color,i)=>B('tint'+i,'<i style="background:'+color+'">'+(S.background===i?I('check'):'')+'</i>','',T('Paper','底色','背景')+' '+(i+1))).join('')+'</div><p>'+T('Drag to move an item. Tap it to resize, rotate or pin.','拖动单品调整位置，点按可缩放、旋转或锁定。','ドラッグで移動。タップでサイズ変更、回転、固定ができます。')+'</p>'+B('reset',T('Reset positions','重置排版','配置を戻す'),'outline')+' '+B('unpin',T('Unpin all','全部解锁','すべて解除'),'outline'))
}
listen(async a=>{
 const [,cmd,arg]=a.match(/^([a-z]+)(.*)$/i),id=+arg
 if(cmd==='language'){save();mount();return}
 if(cmd==='gallery')openGallery(S.style)
 else if(cmd==='filter')switchStyle(id)
 else if(cmd==='collection')collection(id,$('.capsule .trio')?tripSeason:issue.season)
 else if(cmd==='kit')collection(...arg.split('-').map(Number))
 else if(cmd==='fromkit')openGallery(id,null,tripSeason)
 else if(cmd==='tryday'){
  const [style,day]=arg.split('-').map(Number)
  const f=capsuleLooks(style,tripSeason)[day]
  apply(f.outfit,f.mode,f.ref,true,Array(6).fill(false),f.style)
 }
 else if(cmd==='schedule')tripSchedule(capsuleLooks(id,tripSeason))
 else if(cmd==='browse')gallery({style:id})
 else if(cmd==='quarter')gallery({season:id})
 else if(cmd==='page')gallery({page:id})
 else if(cmd==='unpick')gallery({piece:null})
 else if(cmd==='related')openGallery(0,id)
 else if(cmd==='resetissues')openGallery(0)
 else if(cmd==='resumegallery')gallery(null,true)
 else if(cmd==='full'||cmd==='loupe')lightbox(cmd==='full'?'look'+id+'.webp':itemSrc(id),cmd==='full'?stories[id][lang]:itemName(id))
 else if(cmd==='story')story(id)
 else if(cmd==='use')useLook(id,issue.style)
 else if(cmd==='next'||cmd==='back')step(cmd==='next'?1:-1)
 else if(cmd==='prev'||cmd==='redo')historyStep(cmd==='prev')
 else if(cmd==='paper')paperMenu()
 else if(cmd==='focus'){focused=!focused;mount()}
 else if(cmd==='reset'||cmd==='unpin'||cmd==='tint'){
  remember()
  if(cmd==='reset')S.layout=null
  if(cmd==='unpin')S.pins.fill(false)
  if(cmd==='tint')S.background=id
  closeBox();save();mount()
 }
 else if(cmd==='done')selectPiece(-1)
 else if(cmd==='arrange'){closeBox();selectPiece(slot)}
 else if(['less','more','cw','ccw','front'].includes(cmd))adjust(cmd)
 else if(cmd==='pin'){
  const j=arg===''?slot:id
  remember();S.pins[j]=!S.pins[j];closeBox();save();mount()
  toast(S.pins[j]?T('Pinned during recommendations','推荐时保留此项','提案時に固定します'):T('Unpinned','已解除锁定','固定を解除しました'))
 }
 else if(!handleStyle(cmd,arg)&&!handleJournal(cmd,arg))await handleWardrobe(cmd,arg)
})
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.composedPath().some(el=>el.tagName==='DIALOG'))return
 if(e.key==='Escape'){if(selected>=0)selectPiece(-1);else if(focused){focused=false;mount()}}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();historyStep(!e.shiftKey)}
})
;(async()=>{
 const first=galleryOrder[0]
 const base={style:0,outfit:[...looks[first]],uid:20,pins:Array(6).fill(false),own:{},mode:scenes[first],no:first+1,counter:looks.length,faves:[],week:{},meta:{},packed:{},layout:null,background:0,ref:first,temp:2,rain:false,tone:0,personal:false,completed:{},challenge:null,log:{},trip:[]}
 S={...base,...await db.open(base)}
 S.counter=Math.max(looks.length,S.counter)
 S.ref=matchLook(S)>=0?matchLook(S):S.ref
 $('#app').innerHTML='<div class="loader brand">The <em>Edit</em></div>'
 await Promise.all([loadPieces(S),photo('look'+S.ref+'.webp').then(im=>portraits[S.ref]=im)])
 mount()
})().catch(e=>{$('#app').textContent=T('Unable to open this wardrobe. Please reopen the app.','无法打开衣橱，请重新打开应用。','クローゼットを開けません。もう一度起動してください。');console.error(e.name)})

