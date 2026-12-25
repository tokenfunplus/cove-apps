import {setLanguage,translate,interval,t} from './language.js'
import {date,isoDate} from './watering.js'
import {readSnapshot} from './schedule.js'

const $=id=>document.getElementById(id)
let cards=[],position=0

function display(step=0){
  if(!cards.length)return
  position=(position+step+cards.length)%cards.length
  const plant=cards[position]
  setLanguage(plant.language)
  translate()
  $('card-hero').className='k'+plant.kind
  $('card-art').src='art/'+plant.kind+'.svg'
  $('card-name').textContent=plant.name
  $('as-of').textContent=t('Saved ','保存于 ')+date(plant.asOf,true)
  $('card-interval').textContent=interval(plant.days)
  $('card-due').textContent=t('Next ','下次 ')+date(plant.due,true)
  $('card-history').replaceChildren()
  if(!plant.dates.length)$('card-history').textContent=t('No waterings recorded yet.','尚未记录浇水。')
  for(const day of plant.dates){
    const entry=document.createElement('time')
    entry.dateTime=isoDate(day)
    entry.textContent=date(day,true)
    $('card-history').append(entry)
  }
  $('pages').hidden=cards.length===1
  $('counter').textContent=(position+1)+' / '+cards.length
  $('loading').hidden=true
  document.querySelector('article').hidden=false
}

let previous=''
function accept(context){
  const value=JSON.stringify(context.snapshot??{})
  if(value===previous)return
  previous=value
  const items=context.snapshot?.items
  cards=Array.isArray(items)?items.map(readSnapshot).filter(Boolean):[]
  position=0
  document.querySelector('article').hidden=true
  $('loading').hidden=false
  $('loading').textContent=context.snapshot?.text||'No saved plant schedule is available.'
  display()
}

async function start(){
  await cove.ready
  $('next-card').onclick=()=>display(1)
  $('previous-card').onclick=()=>display(-1)
  if(cove.supports('ui.openPanel')){
    $('live').hidden=false
    $('live').onclick=async()=>{
      try{
        if(!(await cove.ui.openPanel()).ok)throw new Error('Panel unavailable')
      }catch{
        $('loading').hidden=false
        $('loading').textContent=t('Open Sprout from My apps to see your garden.','从「我的应用」打开 Sprout 即可查看花园。')
      }
    }
  }
  accept(cove.ui.getContext())
  cove.ui.onContextChange(accept)
  if(cove.supports('ui.setInlineHeight')){
    let previousHeight=0
    new ResizeObserver(()=>{
      const height=Math.min(600,Math.ceil($('snapshot').getBoundingClientRect().height))
      if(height!==previousHeight){
        previousHeight=height
        cove.ui.setInlineHeight(height).catch(()=>{})
      }
    }).observe($('snapshot'))
  }
}
start().catch(()=>{$('loading').textContent='Reopen this saved selection in Cove.'})
