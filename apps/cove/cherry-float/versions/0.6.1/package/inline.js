import {picker,languageMenu} from './picker.js'
import {copy as put,fragment,initCopy,setLanguage} from './locale.js'
import {count,ingredients,unpack,savedCount} from './menu.js'
import {miniature} from './glass.js'

const $=selector=>document.querySelector(selector)
initCopy()
languageMenu(setLanguage)
const status=$('#status')
async function open(){
  await cove.ready
  const supports=method=>Boolean(cove.supports?.(method))
  const snapshot=cove.ui.getContext().snapshot
  const records=Array.isArray(snapshot?.items)?snapshot.items:[]
  // Read the language from the frozen quantity, including the pre-0.6 format.
  // Inline trials never read preferences from the live database.
  const heading=records[0]?.detail||''
  if(/^\d+ 杯/.test(heading))setLanguage('zh-CN')
  else if(/^\d+杯/.test(heading))setLanguage('ja')
  else if(/^\d+잔/.test(heading))setLanguage('ko')
  const choices=records.flatMap((item,index)=>{
    const recipe=unpack(item)
    return recipe?[{index,n:savedCount(item),...recipe}]:[]
  })
  if(supports('ui.setInlineHeight')){
    let previous
    const size=new ResizeObserver(entries=>{
      const h=Math.ceil(entries[0].target.getBoundingClientRect().height+14)
      if(h===previous||!h)return
      previous=h
      cove.ui.setInlineHeight(h).catch(()=>{})
    })
    size.observe($('main'))
  }
  if(!choices.length){
    put(status,'No readable floats in this saved selection.')
    return
  }
  put(status,'')
  const select=$('#choice')
  select.hidden=choices.length===1
  for(const entry of choices)select.append(new Option(entry.name))
  if(choices.length>1)picker(select,'Saved float',choices.map(entry=>()=>entry.name))
  let n=1
  const current=()=>choices[select.selectedIndex]
  function amounts(){
    $('#minus').disabled=n<=1
    $('#plus').disabled=n>=12
    put($('output'),count(n))
    $('#amounts').replaceChildren(...ingredients(current().mix,n).map(({title,qty})=>{
      const line=document.createElement('div')
      line.className='ingredient'
      const value=document.createElement('b')
      put(value,qty)
      line.append(fragment(title),document.createElement('i'),value)
      return line
    }))
  }
  $('#minus').onclick=()=>{n--;amounts()}
  $('#plus').onclick=()=>{n++;amounts()}
  function render(){
    n=current().n
    put($('.eyebrow'),'Saved · '+count(n)+' · Try a batch')
    $('h1').textContent=current().name
    $('#picture').replaceChildren(miniature(current().mix))
    amounts()
  }
  select.onchange=render
  $('section').hidden=false
  render()
  const next=$('#continue')
  const transfer=supports('ui.openPanelWithDraft')
  next.hidden=!(transfer||supports('ui.openPanel'))
  if(!transfer)put(next,'Open app')
  next.onclick=async()=>{
    try{
      const result=transfer?await cove.ui.openPanelWithDraft(JSON.stringify({v:1,index:current().index,n})):await cove.ui.openPanel()
      if(!result?.ok)throw new Error()
      put(status,'')
    }catch{put(status,'Could not open the panel. Your trial is still here.')}
  }
}
open().catch(()=>{put(status,'Reopen this card in Cove to view the saved recipe.')})
