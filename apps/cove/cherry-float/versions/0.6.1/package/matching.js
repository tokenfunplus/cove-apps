import {picker} from './picker.js'
import {copy as put,attr,t,fragment,languageCode,measureText} from './locale.js'
import {base,scoop,syrup,topping,flavor,label,readMix,ingredients,count,sweetness,servings} from './menu.js'
import {miniature} from './glass.js'
import {matchText,checkedSuggestion} from './match.js'
import {clip,parseAdvice,promptFor} from './advisor.js'
import {supports,canSave,canRead,delivered,keepSelection} from './cove.js'
import {adapt,due,pantryList,restrictions} from './pantry.js'

export function matching({el,button,pages,book,openPage,update,notice,getMix,pressed,kitchen,serving,vignette}){
  const launch=document.querySelector('#match')
  let note='',origin='',pending,active,running,queued=false,committing=false
  const seen=new Set(),stored=new Set(),acknowledged=new Set(),acknowledging=new Set()
  const canceled=new Set()
  const hasModel=()=>(supports('ai.generate')||supports('ai.generateLocal'))&&supports('ai.cancel')
  const canImport=()=>canSave()&&supports('sql.transaction')&&supports('ui.acceptBrowserSelection')

  function stop(){
    if(!running)return
    running=null
    if(supports('ai.cancel'))cove.ai.cancel().catch(()=>{})
  }
  async function acknowledge(id){
    if(acknowledged.has(id)||acknowledging.has(id)||!supports('ui.acceptBrowserSelection'))return
    acknowledging.add(id)
    try{
      if(!(await cove.ui.acceptBrowserSelection(id))?.ok)throw new Error()
      acknowledged.add(id)
      if(pending?.id===id){pending=null;launch.classList.remove('pending')}
    }catch{
      notice('Recipe saved. Reopen Match to retry the browser receipt.')
      launch.classList.add('pending')
    }finally{acknowledging.delete(id)}
  }
  async function receive(ctx){
    const ai=pages.querySelector('#ask-ai')
    if(ai)ai.hidden=!hasModel()
    const apply=pages.querySelector('#keep-selection')
    if(apply)apply.disabled=!canImport()||committing
    const selection=clip(ctx)
    if(!selection||!supports('ui.acceptBrowserSelection')||canceled.has(selection.id))return
    const id=selection.id
    if(acknowledged.has(id)||acknowledging.has(id))return
    if(stored.has(id)){await acknowledge(id);return}
    if(seen.has(id)||!canRead())return
    seen.add(id)
    try{
      if(await delivered(id)){
        stored.add(id)
        await acknowledge(id)
        return
      }
      pending=selection
      launch.classList.add('pending')
      offer()
    }catch{
      seen.delete(id)
      notice('Could not check that browser delivery. Reopen the selection to retry.')
    }
  }
  function offer(){
    if(book.open||serving()||committing)return
    if(pending&&!stored.has(pending.id)&&!canceled.has(pending.id))open(pending)
    else if(queued){queued=false;open()}
  }
  function cancel(){
    stop()
    if(active&&!committing&&!stored.has(active.id)){
      canceled.add(active.id)
      if(active.id===pending?.id)pending=null
      launch.classList.remove('pending')
    }
    active=null
  }
  book.addEventListener('close',()=>{
    if(book.open)return
    if(book.dataset.page==='match'&&!queued&&!pending)launch.classList.remove('pending')
    cancel()
    offer()
  })
  launch.onclick=()=>open(pending&&!stored.has(pending.id)?pending:null)
  function suggest(input){
    note=input.text.slice(0,12000)
    origin=input.origin==='answer'?'answer':'passage'
    launch.classList.add('pending')
    queued=true
    offer()
  }
  function open(selection=null){
    active=selection
    openPage('match',selection?'Review selection':'Find a float',
      selection?'Ask Cove · '+selection.domain:origin?'Shared '+origin:'Local flavor matching')
    const field=el('textarea')
    field.rows=selection?Math.max(4,Math.min(selection.text.split('\n').length,8)):4
    field.maxLength=12000
    attr(field,'placeholder','I have milk, matcha ice cream and wafers. Something lightly sweet.')
    field.id='tastes'
    field.value=selection?selection.text:note
    const results=el('div','results')
    const status=el('p','aside match-message')
    status.setAttribute('role','status')
    const ai=button('Use Cove AI',reviewAI,'action')
    ai.id='ask-ai'
    ai.hidden=!hasModel()
    const findButton=button('Find a match',find,'action primary full')
    const more=el('div','row')
    const aiReview=el('div','ai-review')
    const msg=el('label','intro',selection?'Only the recipe and delivery ID are saved.':origin?'Check the shared text. Edit it or review the match below.':'Which flavors or ingredients do you have?')
    msg.htmlFor='tastes'
    const paper=el('div','request-slip')
    const examples=el('div','examples')
    const revise=button('‹ Edit request',()=>{
      results.replaceChildren()
      put(status,'')
      revise.hidden=true
      paper.hidden=false
      field.focus({preventScroll:true})
      pages.scrollTop=0
    },'link revise')
    revise.hidden=true
    if(!selection&&!origin)for(const phrase of ['Less sweet, no cherry','Coffee & chocolate','Blue with a wafer']){
      examples.append(button(phrase,()=>{field.value=t(phrase);find()},'link'))
    }
    field.oninput=()=>{
      revise.hidden=true
      results.replaceChildren()
      aiReview.replaceChildren()
      put(status,'')
    }
    if(!selection&&pending&&stored.has(pending.id)){
      pages.append(button('Retry browser receipt',async()=>{
        await acknowledge(pending.id)
        if(!pending){launch.classList.remove('pending');open()}
      }))
    }
    more.append(ai)
    if(selection)more.append(button('Cancel import',()=>book.close(),'link'))
    else more.append(button('My pantry',()=>kitchen.open(),'link'))
    const requestTitle=selection?'From the browser':origin?'From Chat':'Make a request'
    paper.append(vignette(selection?2:5,requestTitle,selection?'Review the excerpt before matching.':'Use a menu description or what you have on hand.'),msg,field,examples,findButton,more,aiReview)
    pages.append(paper,revise,status,results)
    function find(auto=false){
      aiReview.replaceChildren()
      const local=matchText(field.value)
      if(!local.mix){
        put(status,local.error)
        results.replaceChildren(button('Build manually',()=>editor({mix:getMix(),n:1})))
        return
      }
      put(status,'Local match · Check the choices before using them.')
      editor(local,auto===true)
    }
    function reviewAI(){
      if(!field.value.trim()||field.value.length>4000){
        put(status,'Enter 1 to 4,000 characters for AI, or use local matching.')
        return
      }
      const p=kitchen.value
      const profile=[pantryList(p),...Object.keys(restrictions).filter(id=>p[id]).map(id=>restrictions[id]),count(p.n)].join(' · ')
      const extension=selection&&!supports('chat.addToDraft')
      const consent=el('label','stock-share')
      const include=el('input')
      include.type='checkbox'
      consent.append(include,fragment(' Include pantry · '+profile))
      const local=el('label','stock-share')
      const device=el('input')
      device.type='checkbox'
      device.checked=!supports('ai.generate')||Boolean(extension&&supports('ai.generateLocal'))
      device.disabled=device.checked
      local.hidden=!supports('ai.generateLocal')
      local.append(device,fragment(' Use only an on-device Cove model'))
      const confirm=button('Analyze with Cove',async()=>{
        if(running||!hasModel())return
        const token={}
        running=token
        const stopButton=button('Cancel analysis',()=>{
          stop()
          field.disabled=findButton.disabled=ai.disabled=false
          aiReview.replaceChildren()
          put(status,'Canceled. You can still match locally.')
        })
        field.disabled=findButton.disabled=ai.disabled=true
        aiReview.replaceChildren(stopButton)
        put(status,'Waiting for Cove…')
        try{
          const prompt=promptFor(field.value,include.checked?profile:null,languageCode())
          if(!supports(device.checked?'ai.generateLocal':'ai.generate'))throw new Error('Model unavailable')
          const raw=device.checked?await cove.ai.generateLocal(prompt):await cove.ai.generate(prompt)
          if(running!==token||!book.open||!pages.contains(field))return
          const parsed=parseAdvice(raw)
          const data=checkedSuggestion(field.value,parsed)
          if(!data?.mix){
            put(status,data?.error||'No usable recipe came back. Use Find a match to work locally.')
            return
          }
          put(status,data.localFallback?'The AI result did not fit this menu. Check the local match below, especially the syrup and toppings.':'Cove AI suggestion · Review every choice. '+data.reason)
          editor(data)
        }catch{
          if(running===token)put(status,extension?
            'No AI result. Ask Cove needs a managed local model. Use Find a match here or open Match in Cove to use your selected provider.':
            'No AI result. Check model access, or use Find a match offline.')
        }finally{
          if(running===token){
            running=null
            field.disabled=findButton.disabled=ai.disabled=false
            aiReview.replaceChildren()
            if(!paper.hidden)status.scrollIntoView({block:'nearest'})
          }
        }
      },'action primary')
      put(status,'')
      aiReview.replaceChildren(el('p','aside',extension?'In Ask Cove, analysis uses a managed local model. Only the reviewed text and checked details are included.':'Cove will send the text above and any checked details to its selected model. It may run outside your device.'),consent,local,confirm,
        button('Back',()=>{aiReview.replaceChildren();ai.focus()},'link'))
      aiReview.scrollIntoView({block:'nearest'})
    }
    function editor(data,automatic=false){
      revise.hidden=automatic
      paper.hidden=!automatic
      if(!automatic)pages.scrollTop=0
      if(data.note)status.append(fragment(()=>measureText(' '+data.note)))
      const profile=kitchen.value
      const original=data.mix
      let next=adapt(original,{...profile,plant:profile.plant||Boolean(original.plant)})
      let quantity=servings(data.n)?data.n:profile.n
      const title=el('h2','','Try this combination')
      const summary=el('div','combo')
      const amounts=el('p','aside')
      const check=el('div','recipe-fields')
      const garnishes=el('div','extras')
      const apply=button(selection?'Save & make':'Make this float',async()=>{
        if(running||committing)return
        const chosen=readMix(next)
        const batch=quantity
        if(selection){
          if(!canImport()){notice('Enable editing to keep a browser selection.');return}
          committing=true
          apply.disabled=true
          try{
            await keepSelection(selection.id,t(label(chosen)),chosen,batch)
            stored.add(selection.id)
            launch.classList.remove('pending')
            await acknowledge(selection.id)
          }catch{
            notice('Could not confirm the import. Retry to check the same delivery.')
            return
          }finally{
            committing=false
            apply.disabled=!canImport()
            if(!book.open)offer()
          }
          if(!book.open||!pages.contains(apply))return
        }else if(!queued){
          // A draft belongs to this dialog. Only an applied order can replace
          // the previous request. Closing the dialog drops uncommitted edits.
          note=field.value
          origin=''
          launch.classList.remove('pending')
        }
        active=null
        const have=new Set([...data.pantry||[]].filter(id=>original[id]===chosen[id]&&original.plant===chosen.plant))
        update(chosen,'menu',selection?t(label(chosen)):'',batch,have)
        if(selection){
          field.value=''
          if(!acknowledged.has(selection.id))notice('Recipe saved. Open Match to retry the browser receipt.')
          else notice('Saved · '+count(batch)+' · See Favorites in Cove.')
        }
      },'action primary full')
      if(selection){
        apply.id='keep-selection'
        apply.disabled=!canImport()
      }
      function render(){
        reset.hidden=quantity===firstCount&&JSON.stringify(readMix(next))===JSON.stringify(initial)
        const desc=el('div')
        desc.append(el('strong','',flavor(next)),el('span','',count(quantity)+' · '+next.ml+' ml syrup each'))
        summary.replaceChildren(miniature(next),desc)
        for(const b of garnishes.children)pressed(b,next.toppings.includes(b.dataset.id))
        const missing=due(next,quantity,profile).filter(x=>x.need)
        put(amounts,Object.keys(profile.stock).length?
          missing.length?'Still needed · '+missing.map(row=>row.qty+' '+row.title).join(', '):'Enough in your pantry.':
          ingredients(next,quantity).map(row=>row.qty+' '+row.title).join(' · '))
      }
      function choice(caption,key,choices,value,choose){
        const label=el('label','',caption)
        const select=el('select')
        select.dataset.field=key
        for(const [id,option] of Object.entries(choices))select.append(new Option(option.title||option,id))
        select.value=String(value)
        select.onchange=()=>{choose(select.value);render()}
        label.append(select)
        picker(select,caption)
        check.append(label)
      }
      for(const [key,group] of Object.entries({syrup,base,scoop})){
        choice(key,key,group,next[key],v=>{next[key]=v})
      }
      choice('Syrup pour','ml',sweetness,next.ml,v=>{next.ml=Number(v)})
      choice('Batch','n',Object.fromEntries(Array.from({length:12},(_,i)=>[i+1,count(i+1)])),quantity,v=>{quantity=Number(v)})
      choice('Swaps','plant',{false:'Standard',true:'Plant swaps'},Boolean(next.plant),v=>{next.plant=v==='true'})
      for(const [id,obj] of Object.entries(topping)){
        const b=button(obj.title,()=>{
          next.toppings=next.toppings.includes(id)?next.toppings.filter(x=>x!==id):[...next.toppings,id]
          render()
        },'choice')
        b.dataset.id=id
        garnishes.append(b)
      }
      const initial=readMix(next)
      const firstCount=quantity
      const reset=button('Undo edits',()=>{
        next=readMix(initial)
        quantity=firstCount
        for(const field of check.querySelectorAll('select')){
          const k=field.dataset.field
          field.value=String(k==='n'?quantity:k==='plant'?Boolean(next.plant):next[k])
          field.refresh()
        }
        render()
      },'link')
      const headings=el('div','row mix-heading')
      headings.append(title,reset)
      results.replaceChildren(headings,summary,check,garnishes,amounts,apply)
      if(selection)results.append(button('Cancel import',()=>book.close(),'link dismiss-import'))
      if(data.pantry?.size)results.append(el('p','aside','The shopping list checks off ingredients you said you have. Review before sharing.'))
      render()
      if(!automatic){title.tabIndex=-1;title.focus({preventScroll:true})}
    }
    if(!selection&&note)find(true)
  }
  return {receive,suggest}
}
