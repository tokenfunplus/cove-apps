'use strict'
const $ = id => document.getElementById(id)
const sampleZh = `# 风从海上来

## 早班渡轮

船离开码头的时候，卖报纸的人还没有收摊。他站在一摞旧木箱上，把最后一份晨报卷成筒，朝着甲板上一个穿蓝衬衫的男人扔过来。报纸在空中松开，像一只忽然学会飞的白鸟。

我在船尾找了个位置坐下。背后的城市渐渐低下去，楼顶的水箱、晾衣绳和起重机的长臂，最后都被海面上一道细细的银光抹平了。

## 岛上的钟

码头边的钟停在九点十七分。修表铺的门开着，师傅却说，那只钟是不用修的。

「船到了就是早上，船走了就是下午。」

他用镊子从一只怀表里夹出一颗蓝色的螺丝，轻轻放在白纸上。窗外，几个放暑假的孩子跑过，鞋底带走了街面上一小片积水。

## 灯塔以北

沿海岸往北走，路渐渐窄了。白色的灯塔藏在一片黑松林背后，每走几步，树叶间就露出一截朱红色的腰带。

守塔人把午饭摆在窗台上。一碟番茄，半块面包，两把小小的铝勺。我问还有谁要来，他朝窗外扬了扬下巴。过了一会儿，一只缺了两根尾羽的海鸥落在栏杆上。

> 风从海上来，翻过灯塔，又把一页书翻了过去。

## 写给岸边

下午我在邮局买了一张明信片。正面印着旧码头，背面只有四条淡蓝色的横线。我写下日期，又写下今天看见的三件事，刚好一行一件。

- 一张没有落进海里的报纸
- 一只永远指向早晨的钟
- 一顿留了座位的午饭

收信人的位置，我填了自己的名字。

## 回程的光

最后一班船开得很慢。快到对岸时，甲板上的人都站了起来，只有早上那个穿蓝衬衫的男人还坐在原处。他把报纸叠得很小，仔仔细细地塞进上衣口袋。

岸边第一盏路灯亮起，玻璃窗上浮出我的脸。隔着那层薄薄的倒影，我看见远处的灯塔第一次眨了眨眼。`

const sampleEn = `# A Wind from the Sea

## The first ferry

The newspaper seller was still at the pier when the ferry pulled away. Standing on a stack of old crates, he tossed the last morning paper to a man in a blue shirt on deck. Halfway across the water the paper opened like a white bird just learning to fly.

I found a seat at the stern. Behind us the city sank lower and lower. Rooftop water tanks, clotheslines and the long arms of cranes disappeared into a thin silver seam on the sea.

## Island time

The clock by the landing had stopped at seventeen minutes past nine. The watchmaker was in. He said that particular clock needed no repair.

“Morning is when the boat comes in. Afternoon is when it leaves.”

With tweezers he lifted a little blue screw out of a pocket watch and laid it on white paper. A few children ran past the window, carrying away a puddle on the soles of their shoes.

## North of the lighthouse

Follow the coast north and the road narrows. The white lighthouse stands behind a grove of black pines. Every few steps, a piece of its vermilion belt shows between the branches.

The keeper had set lunch on the sill. A plate of tomatoes, half a loaf, two little aluminum spoons. When I asked who else was coming he nodded at the window. After a while a gull with two tail feathers missing landed on the rail.

> A wind came in from the sea, passed over the lighthouse and turned a page of my book.

## A note to the shore

At the post office I bought a postcard. On the front was the old pier. On the back, four pale blue lines. I wrote the date, then three things I had seen, one to a line.

- A newspaper that missed the sea
- A clock that always points to morning
- A place laid for a guest

In the space for the name of the person who would receive it, I wrote my own.

## The light home

The last ferry was slow. As we drew near the other shore everyone stood up except the man in the blue shirt. He folded the newspaper into a small square and tucked it very carefully into his breast pocket.

The first streetlamp came on. My face appeared in the window. Through that faint reflection I saw the lighthouse blink for the first time.`

let headings = [], current = '', isSample = true, active = -1, busy = false, fontOffset = 0
let timer, available = {}, draft, lastCustom, samplePlace, settingsReady = false, savingLanguage = false
const root = document.documentElement
const narrow = matchMedia('(max-width:790px), (max-height:430px)')
function make(tag, text, name) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  if (name) node.className = name
  return node
}
function notice(message, duration=4500) {
  clearTimeout(timer)
  $('status').textContent = message
  if (duration) timer = setTimeout(() => $('status').textContent='', duration)
}

const tags = {
  paragraph:'p', emphasis:'em', strong:'strong', inlineCode:'code',
  blockquote:'blockquote', code:'pre', listItem:'li', thematicBreak:'hr', break:'br'
}
function renderNode(item, outline) {
  if (item.type==='definition') return document.createTextNode('')
  if (item.type==='image' || item.type==='imageReference') {
    return make('span', tr('[Image: ', '〔插图：')+(item.alt||tr('Image','图片'))+tr(']', '〕'), 'link')
  }
  if (item.type==='text' || item.type==='html') return document.createTextNode(item.value)
  const heading = item.type==='heading'
  let tag = tags[item.type] || 'span'
  if (heading) tag = 'h'+item.depth
  if (item.type==='list') tag = item.ordered?'ol':'ul'
  const node = make(tag,item.value)
  if (tag==='ol') node.start=item.start
  if (item.type==='link' || item.type==='linkReference') {
    node.className='link'
    node.title=item.url || item.identifier || ''
  }
  for (const child of item.children||[]) node.append(renderNode(child,outline))
  if (heading) {
    node.tabIndex=-1
    node.id='heading-'+outline.length
    const title=node.textContent.trim()||tr('Untitled','无标题')
    if (!node.textContent.trim()) node.textContent=title
    outline.push({node,title,depth:item.depth})
  }
  return node
}

const num = value => String(value).padStart(2,'0')
function articleMeta(meta, text, name, example) {
  const count = [...text.replace(/\s/g,'')].length
  const words = text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{L}\p{N}]+/gu)?.length || 0
  const minutes = Math.max(1, Math.ceil(words / 235))
  meta.replaceChildren(
    make('strong',example ? tr('Sample essay','示例文章') : name || tr('Pasted text','粘贴文本')),
    make('span',tr(words + (words === 1 ? ' word' : ' words'),count+' 字')),
    make('span',tr(minutes+' min read','约 '+minutes+' 分钟'))
  )
}

function updateLabels() {
  if (!headings.length) $('toc').textContent=tr('Add # or ## before a heading to include it in the outline.','用 # 或 ## 标记章节，即可生成大纲。')
  $('sample').lastElementChild.textContent=isSample?tr('Return to text','返回原文'):tr('Sample essay','示例文章')
  if ($('findCount').classList.contains('missing')) $('findCount').textContent=tr('No matches','未找到')
}

function showSample(place) {
  show(tr(sampleEn,sampleZh), '', true, place)
}

function show(text, name, example=false, place) {
  if (!text.trim()) throw Error('empty')
  if (text.includes('\0') || new TextEncoder().encode(text).length>1048576) throw Error('size')
  const tree = CommonMark.fromMarkdown(text.replace(/^\uFEFF/,''))
  const outline=[], article=document.createDocumentFragment()
  const meta = make('div',undefined,'meta')
  article.append(meta)
  for (const item of tree.children) article.append(renderNode(item,outline))
  const plainText = Array.from(article.childNodes, node=>node.textContent).join(' ')
  if (!plainText.trim() && !article.querySelector('hr')) throw Error('empty')
  articleMeta(meta,plainText,name,example)
  const list=document.createDocumentFragment()
  const base = outline.reduce((min,h)=>Math.min(min,h.depth),6)
  for (const [i,h] of outline.entries()) {
    const button = make('button')
    button.type='button'
    button.style.setProperty('--depth',h.depth-base)
    button.append(make('span',example ? (i ? num(i) : '✳') : num(i+1)),document.createTextNode(h.title))
    button.onclick=()=>jump(i)
    list.append(button)
    h.button=button
    if (example && i) h.node.prepend(make('span',num(i),'num'))
  }
  if (example) {
    const figure=make('figure'), picture=make('img'), caption=make('figcaption')
    picture.src='coast.webp'
    picture.width=2880
    picture.height=864
    picture.alt=tr('White sails pass a pine-covered headland and a lighthouse at sunset.','橙红落日下，白帆经过长着松树的海岬和灯塔。')
    caption.append(make('span',tr('Coastal notes · The island','海岸手记 · 岛屿篇')),make('i','Folio   Nº 01'))
    figure.append(picture,caption)
    outline[0].node.after(figure)
  }
  finder.close(false)
  excerpts.clear()
  headings=outline
  active=-1
  if (!example) lastCustom={text,name,plainText}
  draft=place?.draft
  current=text
  isSample=example
  $('article').replaceChildren(article)
  $('toc').replaceChildren(list)
  $('counter').textContent=num(outline.length)
  $('sample').hidden=!lastCustom
  updateLabels()
  $('sidebar').scrollTop=0
  setMenu(false)
  sync()
  window.scrollTo(0,place ? place.fraction*Math.max(0,root.scrollHeight-innerHeight) : 0)
  if (!place) $('reader').focus({preventScroll:true})
  update()
}
function update() {
  const max = root.scrollHeight-innerHeight
  const ratio = Math.round(max>1 ? scrollY/max*100 : 0)+'%'
  $('progress').style.width=ratio
  $('percent').textContent=ratio
  const readingLine = document.querySelector('header').offsetHeight + (narrow.matches ? 84 : 44)
  const threshold = Math.max(readingLine, finder.currentTop())
  let low=0,high=headings.length
  while(low<high) {
    const mid=(low+high)>>1
    if(headings[mid].node.getBoundingClientRect().top<=threshold) low=mid+1
    else high=mid
  }
  const atEnd = max>1 && scrollY>=max-2 && !finder.currentTop()
  selectHeading(atEnd && headings.length ? headings.length-1 : Math.max(0,low-1))
}
function selectHeading(i) {
  if (active===i) return
  headings[active]?.button.removeAttribute('aria-current')
  active=i
  const choice=headings[i]
  $('compactTitle').textContent=choice?.title||tr('Text','正文')
  if (!choice) return
  choice.button.setAttribute('aria-current','true')
  const side=$('sidebar')
  if (narrow.matches && !$('sidebar').classList.contains('show')) return
  if(choice.button.offsetTop<side.scrollTop || choice.button.offsetTop+choice.button.offsetHeight>side.scrollTop+side.clientHeight) {
    side.scrollTop=choice.button.offsetTop-side.clientHeight/2
  }
}
function jump(i) {
  setMenu(false)
  const h=headings[i]
  h.node.focus({preventScroll:true})
  if (i===0 && h.node.previousElementSibling?.className==='meta') window.scrollTo(0,0)
  else h.node.scrollIntoView({block:'start'})
  requestAnimationFrame(()=>selectHeading(i))
}
function setMenu(open) {
  $('sidebar').classList.toggle('show',open)
  $('contents').setAttribute('aria-expanded',String(open))
  if (open) {
    const target = headings[active]?.button || $('sidebar').querySelector('button:not([hidden]):enabled')
    target?.focus({preventScroll:true})
    if (target) $('sidebar').scrollTop = target.offsetTop - $('sidebar').clientHeight / 2
  }
}
function resize() {
  const group=$(narrow.matches?'smallControls':'wideControls')
  if (group!==$('type').parentElement) group.prepend($('type'))
  const shareGroup=$(narrow.matches?'smallControls':'wideShare')
  if (shareGroup!==$('share').parentElement) shareGroup.prepend($('share'))
  setMenu(false)
  adjustFont(0)
}
function adjustFont(step) {
  fontOffset=Math.max(-4,Math.min(8,fontOffset+step))
  root.style.setProperty('--body',((narrow.matches?17:19)+fontOffset)+'px')
  $('smaller').disabled=fontOffset<=-4
  $('larger').disabled=fontOffset>=8
  update()
}
function sync() {
  $('open').hidden=!available.open
  $('export').hidden=!available.save
  $('language').disabled=busy
  for (const id of ['paste','open','sample','share']) $(id).disabled=busy
  $('export').disabled=busy||!headings.length
}
function errorMessage(error, saving=false) {
  const reason=String(error.message || error)
  if (reason==='empty') return tr('Enter some text or open a different file.','没有可阅读的内容，请输入文字或选择其他文件。')
  if (/cancel|dismiss|取消/i.test(reason)) return tr('Canceled. Your text is unchanged.','操作已取消，文章未变。')
  if (/denied|permission|grant|not allowed|access|allow files\.(open|save) in app settings|权限|授权/i.test(reason)) return saving?
    tr('Allow file saving in Cove app settings and try again.','未获得导出权限。请在 Cove 的应用设置中允许保存文件，再试一次。'):
    tr('Allow file opening in Cove app settings, or paste your text.','未获得打开权限。请在 Cove 的应用设置中允许打开文件，或改用粘贴。')
  if (/size|too large|utf|limit|binary|exceed|过大|格式/i.test(reason)) return tr('Use a UTF-8 text file up to 1 MiB.','请使用 1 MiB 以内的 UTF-8 纯文本。')
  return saving?tr('Check file access and try exporting again.','未能导出，请检查文件权限后重试。'):tr('Check the file encoding or paste a shorter passage.','无法读取，请确认内容为 UTF-8 文本，或尝试粘贴较短的段落。')
}
async function fileTask(save) {
  if (busy) return
  setMenu(false)
  busy=true
  sync()
  notice(save?tr('Waiting for download confirmation…','等待确认下载…'):tr('Waiting for a file…','等待选择文件…'),0)
  try {
    if (save) {
      const min=headings.reduce((level,h)=>Math.min(level,h.depth),6)
      const text=headings.map(h=>'  '.repeat(h.depth-min)+h.title).join('\n')+'\n'
      const result=await cove.files.save({name:'folio-outline.txt',text})
      notice(result?.downloaded?tr('Outline download started.','已开始下载大纲 · '+headings.length+' 个标题'):tr('Download canceled.','已取消下载，文章未变。'))
    } else {
      const file=await cove.files.open()
      if (!file) return notice(tr('Canceled. Your text is unchanged.','已取消打开，文章未变。'))
      show(file.text,file.name)
      notice(tr('Opened for this window only.','已打开 · 文件仅在本次阅读中保留。'))
    }
  } catch(error) { notice(errorMessage(error,save),7500) }
  finally { busy=false;sync() }
}
$('paste').onclick=()=>{
  setMenu(false)
  $('source').value=draft ?? (isSample?'':current)
  $('source').dispatchEvent(new Event('input'))
  $('editor').showModal()
}
$('cancel').onclick=()=>$('editor').close()
$('editor').onclose=()=>{ if ($('editor').returnValue!=='read') draft=$('source').value; $('editor').returnValue='' }
$('source').oninput=()=>{
  $('hint').textContent=$('source').value.trim().length+tr(' characters',' 字符')
  $('read').disabled=!$('source').value.trim()
}
$('read').onclick=()=>{
  try {
    show($('source').value,'')
    $('editor').close('read')
    $('reader').focus({preventScroll:true})
  } catch(error) { $('hint').textContent=errorMessage(error) }
}
$('sample').onclick=()=>{
  const place={draft,fraction:scrollY/Math.max(1,root.scrollHeight-innerHeight)}
  if(isSample){
    samplePlace=place
    show(lastCustom.text,lastCustom.name,false,lastCustom.place)
  }else{
    lastCustom.place=place
    showSample(samplePlace)
  }
}
$('contents').onclick=()=>setMenu(!$('sidebar').classList.contains('show'))
$('smaller').onclick=()=>adjustFont(-2)
$('larger').onclick=()=>adjustFont(2)
$('open').onclick=()=>fileTask(false)
$('export').onclick=()=>fileTask(true)
document.addEventListener('keydown',e=>{
  if (!e.defaultPrevented && e.key==='Escape' && $('sidebar').classList.contains('show')) {
    setMenu(false)
    $('contents').focus()
  }
})
document.addEventListener('click',e=>{
  if (!e.target.closest('#sidebar,#contents')) setMenu(false)
})
window.addEventListener('scroll',update,{passive:true})
window.addEventListener('resize',update)
narrow.addEventListener('change',resize)
$('backTop').onclick=()=>{
  window.scrollTo(0,0)
  $('reader').focus({preventScroll:true})
}
function contextChanged(context) {
  available={
    open:!context.readOnly && cove.supports('files.open'),
    save:!context.readOnly && cove.supports('files.save'),
    draft:!context.readOnly && cove.supports('chat.addToDraft'),
    review:!context.readOnly && cove.supports('ui.reviewContext')
  }
  root.dataset.frame=context.surface
  root.dataset.width=context.width
  root.dataset.height=context.height
  excerpts.sync()
  sync()
}

$('language').onclick=async()=>{
  if (savingLanguage || busy) return
  savingLanguage=true
  notice('')
  translate(tr('zh','en'))
  if (isSample) {
    showSample({draft, fraction:scrollY/Math.max(1,root.scrollHeight-innerHeight)})
  } else {
    articleMeta($('article').querySelector('.meta'),lastCustom.plainText,lastCustom.name,false)
    updateLabels()
    if (!headings.length) $('compactTitle').textContent=tr('Text','正文')
  }
  // Keep focus on the language switch while its preference is being written.
  $('language').setAttribute('aria-busy','true')
  try {
    if (!settingsReady) throw Error('preferences')
    await languageStore.save(language)
  } catch {
    notice(tr('Language changed for this window only. Reopen Folio to retry saving.','语言仅在当前窗口生效。请重新打开 Folio 后重试保存。'))
  } finally {
    savingLanguage=false
    $('language').removeAttribute('aria-busy')
    sync()
  }
}

async function start() {
  resize()
  try {
    await cove.ready
    try {
      translate(await languageStore.load())
      settingsReady=true
    } catch {
      notice('Language settings are unavailable. Reopen Folio to try again.')
    }
    excerpts.register()
    contextChanged(cove.ui.getContext())
    cove.ui.onContextChange(contextChanged)
  } catch {
    notice(tr('Some Cove features are unavailable. Reopen Folio or paste text to read.','部分 Cove 功能不可用。请重新打开应用，或先粘贴文本阅读。'),0)
  }
  showSample()
  document.body.inert=false
  document.body.removeAttribute('aria-busy')
}
start()
