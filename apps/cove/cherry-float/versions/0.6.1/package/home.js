import {copy as put,attr,t,fragment} from './locale.js'
import {pantry,names,shelves,restrictions,plan,adapt} from './pantry.js'
import {count,flavor,scoop} from './menu.js'
import {savePantry,canSave,canRead,readPantry} from './cove.js'

export function home({el,button,pages,openPage,card,update,recipe,notice,getMix,getCount,vignette}){
  let current=pantry(),version=0,loaded=false
  async function refresh(){
    if(!canRead()||loaded)return
    const at=version
    try{
      const saved=await readPantry()
      if(at===version){current=pantry(saved);loaded=true}
    }catch{notice('Pantry could not be loaded. Your glass is unchanged.')}
  }
  function open(fromTicket=false){
    openPage('pantry','My pantry','Home bar · Shopping amounts')
    const draft=pantry(current)
    if(fromTicket)draft.n=getCount()
    const controls=el('div','counter')
    const countBox=el('output')
    const rows=el('div','inventory')
    const choices=el('div','preferences')
    const options=el('div','suggestions')
    const counter=by=>button(by<0?'−':'+',()=>{draft.n+=by;render()},'round')
    const minus=counter(-1),plus=counter(1)
    attr(minus,'aria-label','One fewer glass')
    attr(plus,'aria-label','One more glass')
    controls.append(minus,countBox,plus)
    const invalid=()=>rows.querySelector('input:invalid')
    const repair=()=>{
      const field=invalid()
      if(!field)return false
      field.focus({preventScroll:true})
      field.scrollIntoView({block:'center'})
      return true
    }
    const store=button('Save pantry',async()=>{
      if(repair())return
      store.disabled=true
      const profile=pantry(draft)
      try{
        await savePantry(profile)
        current=profile
        version++
        loaded=true
        notice('Pantry saved on this copy.')
      }catch{notice('Save unconfirmed. You can still plan this batch.')}
      finally{store.disabled=!canSave()}
    },'action primary')
    store.id='keep-pantry'
    store.disabled=!canSave()
    const status=el('p','aside')
    function use(mix,title){
      current=pantry(draft)
      version++
      update(mix,'menu',t(title),current.n)
      recipe()
    }
    function render(){
      minus.disabled=draft.n<=1
      plus.disabled=draft.n>=12
      put(countBox,count(draft.n))
      options.replaceChildren()
      put(fits,invalid()?'Check amounts':'See best fits')
      if(invalid()){
        put(status,'Correct the highlighted quantities to see suggestions.')
        return
      }
      const picks=plan(draft)
      const ready=picks.filter(item=>!item.missing.length).length
      put(status,ready?ready+' ready with these amounts. Choose a recipe to review.':'Choose a recipe below to see the exact quantities still needed.')
      if(fromTicket){
        const adjusted=adapt(getMix(),draft)
        options.append(card({name:'Adapt my glass',mix:adjusted,note:flavor(adjusted)},()=>use(adjusted,'')))
      }
      for(const item of picks.slice(0,5)){
        const note=item.missing.length?'Need '+item.missing.map(row=>row.qty+' '+row.title).join(', '):'Ready · '+flavor(item.mix)
        const title=item.name+(item.changed?' · adapted':'')
        options.append(card({name:title,note,mix:item.mix},()=>use(item.mix,title)))
      }
    }
    function quantities(){
      rows.replaceChildren()
      for(const [section,group,unit] of shelves){
        rows.append(el('h2','',section))
        const grid=el('div','pantry-grid')
        for(const id of group){
          const label=el('label')
          label.dataset.stock=id
          const plant=draft.plant
          const title=plant&&id==='milk'?'Oat drink':plant&&id==='cream'?'Coconut whip':names[id].title
          const field=el('input')
          field.type='number'
          field.inputMode='numeric'
          field.min='0'
          field.max='99999'
          attr(field,'placeholder','0')
          field.dataset.pantry=id
          field.value=draft.stock[id]||''
          label.classList.toggle('stocked',!!draft.stock[id])
          const warning=el('small','correction','Use a whole number from 0 to 99,999.')
          warning.id='warning-'+id
          warning.setAttribute('role','alert')
          warning.hidden=true
          field.setAttribute('aria-describedby',warning.id)
          field.oninput=()=>{
            warning.hidden=field.validity.valid
            field.setAttribute('aria-invalid',String(!warning.hidden))
            if(!warning.hidden){render();return}
            const value=field.valueAsNumber||0
            label.classList.toggle('stocked',!!value)
            if(value)draft.stock[id]=value
            else delete draft.stock[id]
            render()
          }
          label.append(el('span','',title+(unit?' · '+unit:'')),field,warning)
          grid.append(label)
        }
        rows.append(grid)
      }
    }
    for(const [id,copy] of Object.entries(restrictions)){
      const label=el('label')
      const box=el('input')
      box.type='checkbox'
      box.dataset.preference=id
      box.checked=draft[id]
      box.onchange=()=>{
        draft[id]=box.checked
        if(id==='plant'){
          for(const key of ['milk','cream',...Object.keys(scoop)])delete draft.stock[key]
          quantities()
          notice('Enter fresh amounts for the new base, scoops and cream.')
        }
        render()
      }
      label.append(box,fragment(copy))
      choices.append(label)
    }
    const reset=button('Undo changes',()=>open(fromTicket),'link')
    const foot=el('div','foot')
    const fits=button('See best fits',()=>{
      if(!repair())options.scrollIntoView({block:'start'})
    })
    foot.append(fits,reset,store)
    const badge=vignette(12,'Home bar','Choose your batch size and enter what you have on hand.')
    pages.append(badge,controls,choices,el('p','aside','Quantities are for this batch. Serving does not deduct stock. Changing plant swaps clears the affected amounts. Check ingredient labels.'),rows,
      el('h2','','Best fits'),status,options,foot)
    quantities()
    render()
  }
  return {open,refresh,invalidate(){loaded=false;version++},get value(){return current}}
}
