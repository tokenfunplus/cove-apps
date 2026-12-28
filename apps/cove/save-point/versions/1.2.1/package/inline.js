import {readCard,when} from './core.js'
const $=id=>document.getElementById(id)
let index=0,flipped=false,zh=false,entries=[]
const offsets=new Map()
const t=(en,cn)=>zh?cn:en
const key=()=>index+':'+flipped
function remember(){offsets.set(key(),$('text').scrollTop)}
function select(i){
  remember()
  index=i
  flipped=false
  $('selection').hidden=true
  draw()
}
function list(){
  $('pos').setAttribute('aria-expanded',String(!$('selection').hidden))
  if($('selection').hidden)return
  const buttons=entries.map(({point},i)=>{
    const b=document.createElement('button')
    const title=document.createElement('strong'),detail=document.createElement('span')
    title.textContent=(i+1)+' · '+point.name+' · '+(point.note?t('With note','含备注'):t('Step only','仅下一步'))
    detail.textContent=point.step
    b.type='button'
    b.append(title,detail)
    b.setAttribute('aria-current',String(index===i))
    b.onclick=()=>{select(i);$('pos').focus({preventScroll:true})}
    return b
  })
  $('selection').replaceChildren(...buttons)
  $('selection').scrollTop=buttons[index].offsetTop-buttons[0].offsetTop
}

function draw(){
  const point=entries[index].point
  document.documentElement.lang=zh?'zh-CN':'en'
  $('name').textContent=point.name
  $('mini-lang').textContent=t('中文','EN')
  $('mode').textContent=flipped?(point.note?t('Note','备注'):t('Saved','存档时间')):t('Next step','下一步')
  $('text').textContent=flipped?(point.note||when(point.stamp,zh)):point.step
  $('text').scrollTop=offsets.get(key())||0
  $('snapshot').classList.toggle('note',flipped)
  $('at').textContent=t('Saved · ','保存于 ')+when(point.stamp,zh)+(point.note?'':t(' · Step only',' · 仅分享了下一步'))
  $('view').hidden=!point.note
  $('view').textContent=flipped?t('See step','看下一步'):point.note?t('View note','看备注'):t('See time','看时间')
  $('view').setAttribute('aria-pressed',String(flipped))
  $('branch').textContent=t('Use a copy','使用副本')
  $('pages').hidden=entries.length<2
  $('prev').setAttribute('aria-label',t('Previous checkpoint','上个存档'))
  $('next').setAttribute('aria-label',t('Next checkpoint','下个存档'))
  $('pos').textContent=t('Browse ','选择存档 ')+(index+1)+' / '+entries.length+' '+($('selection').hidden?'▾':'▴')
  list()
  $('message').textContent=''
}
async function start(){
  await cove.ready
  const items=cove.ui.getContext().snapshot?.items
  entries=items?.map((item,i)=>({point:readCard(item),index:i})).filter(x=>x.point)
  if(!entries?.length)throw Error()
  zh=items[entries[0].index].label?.endsWith('含备注')||items[entries[0].index].label?.endsWith('仅下一步')
  $('view').onclick=()=>{remember();flipped=!flipped;draw()}
  $('mini-lang').onclick=()=>{remember();zh=!zh;draw()}
  $('pos').onclick=()=>{
    $('selection').hidden=!$('selection').hidden
    remember();draw()
    if(!$('selection').hidden)$('selection').children[index].focus({preventScroll:true})
  }
  function shift(n){select((index+n+entries.length)%entries.length)}
  $('prev').onclick=()=>shift(-1)
  $('next').onclick=()=>shift(1)
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||entries.length<2)return
    const inside=$('selection').contains(event.target)
    if(inside&&['ArrowUp','ArrowDown','Home','End'].includes(event.key)){
      event.preventDefault()
      const buttons=Array.from($('selection').children)
      const i=buttons.indexOf(event.target)
      const target=event.key==='Home'?0:event.key==='End'?buttons.length-1:i+(event.key==='ArrowUp'?-1:1)
      buttons[(target+buttons.length)%buttons.length].focus()
    }else if(event.key==='Escape'&&!$('selection').hidden){
      $('pos').click();$('pos').focus()
    }else if(['ArrowLeft','ArrowRight'].includes(event.key)){
      event.preventDefault()
      shift(event.key==='ArrowLeft'?-1:1)
      if(inside||event.target.hidden)$('pos').focus()
    }
  })
  if(cove.supports?.('ui.openPanelWithDraft')){
    $('branch').hidden=false
    $('branch').onclick=async()=>{
      try{
        const result=await cove.ui.openPanelWithDraft(JSON.stringify({index:entries[index].index}))
        if(!result?.ok)throw Error()
      }catch{$('message').textContent=t('Unable to open the panel. This card remains available.','无法打开侧栏，可继续查看卡片。')}
    }
  }
  draw()
  if(cove.supports?.('ui.setInlineHeight')){
    let height
    new ResizeObserver(()=>{
      const next=Math.min(600,Math.max(120,Math.ceil($('card').getBoundingClientRect().height)))
      if(next===height)return
      height=next
      cove.ui.setInlineHeight(height).catch(()=>{})
    }).observe($('card'))
  }
}
start().catch(()=>{
  $('name').textContent='Save Point'
  $('text').textContent='This checkpoint is unavailable.'
  $('mini-lang').hidden=true
})
