import {t,watch,languageNames,languageCode} from './locale.js'

let sequence=0
// Keep native option values for conversions and resets. The visible control
// and its modal list are sized to the current Cove frame.
export function picker(select,caption,labels,keycap){
  const key=select.dataset.field||select.id
  const trigger=keycap||document.createElement('button')
  trigger.type='button'
  if(!keycap)trigger.className='order-choice'
  trigger.dataset.pick=key
  trigger.setAttribute('aria-haspopup','listbox')
  trigger.setAttribute('aria-expanded','false')
  const options=Array.from(select.options)
  const text=i=>labels?t(labels[i]):t(options[i].text)
  const refresh=()=>{
    if(keycap){select.value=languageCode();trigger.lang=select.value}
    trigger.textContent=text(select.selectedIndex)
    trigger.setAttribute('aria-label',t(caption)+' · '+trigger.textContent)
  }
  select.hidden=true
  select.tabIndex=-1
  if(!keycap)select.after(trigger)
  watch(trigger,refresh)
  select.addEventListener('change',refresh)
  select.refresh=refresh
  function open(){
    if(document.querySelector('#choices')||select.disabled)return
    const modal=document.createElement('dialog')
    modal.id='choices'
    modal.setAttribute('aria-labelledby','choices-caption')
    const title=document.createElement('h2')
    title.textContent=t(caption)
    title.id='choices-caption'
    const cancel=document.createElement('button')
    cancel.type='button'
    cancel.textContent=t('Cancel')
    cancel.className='picker-cancel'
    const list=document.createElement('div')
    list.id='options-'+(++sequence)
    list.setAttribute('role','listbox')
    list.setAttribute('aria-labelledby',title.id)
    let index=select.selectedIndex
    const rows=options.map((option,i)=>{
      const row=document.createElement('button')
      row.type='button'
      row.setAttribute('role','option')
      row.setAttribute('aria-selected',String(i===select.selectedIndex))
      row.dataset.value=option.value
      if(keycap){row.lang=option.value;row.dataset.language=option.value}
      row.tabIndex=i===index?0:-1
      row.textContent=text(i)
      row.onclick=()=>{
        if(!modal.open)return
        dismiss()
        if(select.selectedIndex!==i){
          select.selectedIndex=i
          select.dispatchEvent(new Event('change',{bubbles:true}))
        }
      }
      list.append(row)
      return row
    })
    function focus(i){
      rows[index].tabIndex=-1
      index=(i+rows.length)%rows.length
      rows[index].tabIndex=0
      rows[index].focus({preventScroll:true})
      rows[index].scrollIntoView({block:'nearest'})
    }
    list.onkeydown=e=>{
      const next={ArrowDown:index+1,ArrowUp:index-1,ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:rows.length-1}[e.key]
      if(typeof next==='number'){e.preventDefault();focus(next)}
    }
    cancel.onclick=dismiss
    modal.oncancel=e=>{e.preventDefault();dismiss()}
    modal.onkeydown=e=>{
      if(e.key==='Tab'){
        e.preventDefault()
        if(document.activeElement===cancel)focus(index)
        else cancel.focus()
      }
    }
    modal.onclick=e=>{if(e.target===modal)dismiss()}
    // Release the ID and restore focus before the next keydown. Waiting for
    // the asynchronous close event can swallow an immediate reopen.
    function dismiss(){
      if(!modal.open)return
      modal.close()
      trigger.setAttribute('aria-expanded','false')
      trigger.removeAttribute('aria-controls')
      modal.remove()
      if(trigger.isConnected)trigger.focus({preventScroll:true})
    }
    trigger.setAttribute('aria-expanded','true')
    trigger.setAttribute('aria-controls',list.id)
    modal.append(title,list,cancel)
    document.body.append(modal)
    modal.showModal()
    focus(index)
  }
  trigger.onclick=open
  trigger.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}
  }
}

export function languageMenu(apply){
  const list=document.createElement('select')
  list.id='locale'
  for(const [code,name] of Object.entries(languageNames))list.append(new Option(name,code))
  list.onchange=()=>apply(list.value)
  picker(list,'Language',null,document.getElementById('language'))
}
