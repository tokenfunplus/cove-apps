import {picker} from './picker.js'
import {copy as put,attr,t,draftText} from './locale.js'
import {readSet,sweets,garnishes,request,plateItems,directions,setTicket,pairIdeas,setNeeds,shoppingDraft} from './sweets.js'
import {flavor,count,label,ticket} from './menu.js'
import {setGlass} from './glass.js'
import {saveSet,removeSet,sets,canSave,canRead,canDelete,supports,stampSweet,sweetStamps} from './cove.js'
import {adapt} from './pantry.js'

export function patisserie({el,button,pressed,pages,book,openPage,getMix,getCount,getName,notice,kitchen,reviewText,update,vignette,removal}){
  let shelf=0,guest=null,current=null,shift,plated=false,tabIndex=0
  const souvenirs=new Set()
  const checked=new Set()
  async function refresh(){
    if(!canRead())return
    try{
      for(const {guest} of await sweetStamps())souvenirs.add(guest)
    }catch{notice('Dessert stamps unavailable. Reopen the stamp book to check.')}
  }
  function dish(id,extra=''){
    const model=el('div','plated')
    // Each garnish rests on the model, with coordinates relative to the saucer.
    const [width,height,left,bottom]=[
      [370,333,52,67],[355,333,30,59],[353,333,46,72],[370,333,57,55],
      [355,384,51,58],[388,384,52,64],[317,384,45,67],[388,384,51,47],
      [371,369,45,73],[369,369,54,64],[321,369,41,59],[387,369,29,24]
    ][id]
    model.style.cssText='--ratio:'+width/height+';--left:'+left+'%;--bottom:'+bottom+'%'
    const img=el('img','sweet')
    attr(img,'alt',sweets[id].name)
    img.src='art/pastry-'+id+'.webp'
    model.append(img)
    if(extra){
      const garnish=el('img','finish '+extra)
      attr(garnish,'alt',garnishes[extra].title)
      garnish.src='art/'+(extra==='cream'?'whip':extra)+'.png'
      model.append(garnish)
    }
    return model
  }
  function open(person=null){
    guest=person
    shelf=0
    display()
  }
  function display(message=''){
    openPage('showcase',guest?'One more wish':'Sweet cabinet',guest?guest.guest+' · Dessert request':'Cherry Float · Food models')
    const view=el('div','case-view')
    const glass=el('div','case-glass')
    const controls=el('div','case-foot')
    const tag=el('div','dessert-tag')
    const target=guest?request(guest):null
    const tabs=el('div','switchboard')
    for(const [idx,text] of ['First six','Next six'].entries()){
      const tab=button(text,()=>{shelf=idx;display()},'shelf-button')
      pressed(tab,idx===shelf)
      tabs.append(tab)
    }
    const clue=guest?'“'+target.clue+'”':'Choose a model to build a dessert set.'
    tag.append(el('span','',message||clue))
    tag.setAttribute('role','status')
    if(message)tag.append(button('Read clue',()=>display(),'thin'))
    for(const item of sweets.slice(shelf*6,shelf*6+6)){
      const b=button('',()=>{
        if(!guest)return build(item)
        if(item.id!==target.sweet.id){
          b.classList.add('missed')
          pressed(b,false)
          tag.replaceChildren(el('span','',item.name+'? “'+target.clue+'”'))
          return
        }
        collect(guest,item)
      },'pastry')
      b.dataset.dish=item.id
      attr(b,'aria-label',item.name)
      const name=el('span','name-tag',item.name)
      b.append(dish(item.id),name)
      glass.append(b)
    }
    const more=button(guest?'Back to shift':'My sets',guest?()=>shift.lobby():library,'shelf-button')
    if(!guest&&current)tag.append(button('Resume set',()=>table(plated,tabIndex),'shelf-button resume-set'))
    controls.append(tabs,tag,more)
    view.append(glass,controls)
    pages.append(view)
  }
  function collect(person,item){
    const already=souvenirs.has(person.id)
    souvenirs.add(person.id)
    const saved=shift.bonus(person,item,request(person).thanks,already)
    if(canSave()){
      stampSweet(person.id,item.id).then(()=>{put(saved,'Dessert seal · '+souvenirs.size+' of 16 collected')})
        .catch(()=>{put(saved,'Dessert seal kept for this session. Could not confirm saving.')})
    }
  }
  function build(item,existing){
    current=existing?readSet(existing):{
      dish:item.id,name:getName()||t(label(getMix())),mix:getMix(),n:getCount(),extra:''
    }
    table(false)
  }
  function model(){
    const scene=el('div','still-life')
    scene.append(setGlass(current.mix),dish(current.dish,current.extra))
    attr(scene,'aria-label',()=>current.name+' + '+t(sweets[current.dish].name))
    return scene
  }
  function table(ready,index=0){
    plated=ready
    tabIndex=index
    const sweet=sweets[current.dish]
    openPage(ready?'platter':'pair',sweet.name,ready?'Order ready · '+count(current.n):'Blossom table · No. '+String(sweet.id+1).padStart(2,'0'))
    const layout=el('div','terrace')
    const art=el('div','setting')
    const menu=el('div','tear-sheet')
    const controls=el('div','row')
    function draw(){art.replaceChildren(model())}
    draw()
    if(!ready){
      checked.clear()
      menu.append(el('p','pair-note',sweet.story))
      const choice=el('label','pair-choice','Float pairing')
      const select=el('select')
      select.id='pairing'
      const candidates=[{name:getName()||t(label(getMix())),mix:getMix()},sweet.recommended,...pairIdeas.filter(x=>x.name!==sweet.recommended.name)]
      select.append(new Option('My glass · '+candidates[0].name,'0'),new Option('House pick · '+sweet.recommended.name,'1'))
      candidates.slice(2).forEach((x,i)=>select.append(new Option(x.name,String(i+2))))
      let index=candidates.findIndex(x=>x.name===current.name&&JSON.stringify(x.mix)===JSON.stringify(current.mix))
      if(index<0){
        index=candidates.length
        candidates.push({name:current.name,mix:current.mix,saved:true})
        select.append(new Option('Saved · '+current.name,String(index)))
      }
      select.value=String(index)
      const caption=el('p','aside',flavor(current.mix))
      select.onchange=()=>{
        const pick=candidates[select.selectedIndex]
        current.name=pick===candidates[0]||pick.saved?pick.name:t(pick.name)
        current.mix=pick.mix
        put(caption,flavor(current.mix))
        draw()
      }
      choice.append(select)
      picker(select,'Float pairing',candidates.map((entry,i)=>i===0?()=>t('My glass')+' · '+entry.name:i===1?'House pick · '+entry.name:entry.saved?()=>t('Saved')+' · '+entry.name:entry.name))
      const profile=kitchen.value
      const prefs=el('div','swap-line')
      if(profile.plant||profile.gentle||profile.waferFree){
        const swap=button('Apply pantry swaps',()=>{
          const mix=adapt(current.mix,profile)
          if(JSON.stringify(mix)!==JSON.stringify(current.mix)){
            current.mix=mix
            current.name=t(label(mix))
            table(false)
          }else notice('This float already matches your pantry preferences.')
        },'link')
        prefs.append(swap,el('span','aside','Float only. Check the dessert ingredients separately.'))
      }
      const top=el('div','extras')
      for(const [id,finish] of Object.entries(garnishes)){
        const b=button(finish.title,()=>{
          current.extra=current.extra===id?'':id
          for(const chip of top.children)pressed(chip,current.extra===chip.dataset.finish)
          draw()
        },'choice')
        b.dataset.finish=id
        pressed(b,current.extra===id)
        top.append(b)
      }
      const scale=el('div','counter')
      const output=el('output')
      const minus=button('−',()=>{current.n--;resize()},'round')
      const plus=button('+',()=>{current.n++;resize()},'round')
      attr(minus,'aria-label','One fewer set')
      attr(plus,'aria-label','One more set')
      function resize(){
        put(output,current.n+(current.n===1?' set':' sets'))
        minus.disabled=current.n===1
        plus.disabled=current.n===12
      }
      scale.append(minus,output,plus)
      resize()
      controls.append(button('Cabinet',()=>openShelf(sweet.id)),button('Plate the set',()=>table(true),'action primary'))
      menu.append(choice,caption,prefs,el('strong','subhead','Extra garnish'),top,scale,controls)
    }else{
      const sub=el('strong','pair-heading',()=>current.name+' + '+t(sweet.name))
      const text=el('p','aside',flavor(current.mix))
      const order=el('div','recipe-copy')
      const tabs=el('div','tabs')
      const dessert=button('Dessert',()=>show(0),'choice')
      const float=button('Float',()=>show(1),'choice')
      const list=button('Shopping',()=>show(2),'choice')
      tabs.append(dessert,float,list)
      let shopping=false
      const needs=setNeeds(current,kitchen.value)
      const share=button('Review in Chat',()=>{
        reviewText(shopping?'Set shopping list':'Dessert set',shopping?shoppingDraft(current,needs,checked):setTicket(current),()=>table(true,tabIndex),current.name)
      })
      share.hidden=!supports('chat.addToDraft')
      function show(i){
        tabIndex=i
        shopping=i===2
        for(const [idx,t] of Array.from(tabs.children).entries())pressed(t,idx===i)
        order.replaceChildren()
        share.disabled=false
        if(i===0){
          for(const part of plateItems(current)) order.append(el('div','plate-line',part))
          order.append(el('p','',directions(current)))
        }else if(i===1){
          const text=ticket(current.name,current.mix,current.n)
          order.append(el('p','',()=>draftText(text,current.name)))
        }else{
          const note=el('p','aside')
          order.append(note)
          function updateShopping(){
            const pending=needs.some(({key})=>!checked.has(key))
            share.disabled=!pending
            put(note,pending?'Pantry deducted. Check what you already have. Only unchecked items go to Chat.':'Everything is on hand.')
          }
          for(const {key,qty,title} of needs){
            const row=el('label','ingredient')
            const have=el('input')
            have.type='checkbox'
            have.checked=checked.has(key)
            have.onchange=()=>{
              if(have.checked)checked.add(key)
              else checked.delete(key)
              updateShopping()
            }
            row.append(have,el('span','',title),el('i'),el('b','',qty))
            order.append(row)
          }
          updateShopping()
        }
      }
      show(index)
      const save=button('Save set',async()=>{
        save.disabled=true
        save.dataset.busy='true'
        try{
          const {changes}=await saveSet(current)
          save.dataset.saved='true'
          put(save,changes?'Saved ✓':'Already saved')
        }catch{
          save.disabled=!canSave()
          notice('Check My sets before trying to save again.')
        }finally{delete save.dataset.busy}
      },'action primary')
      save.id='save-set'
      share.id='share-set'
      save.disabled=!canSave()
      controls.append(save,share,button('Adjust',()=>table(false),'link'))
      const more=el('div','row')
      more.append(button('My sets',library,'link'),button('Mix this float',()=>update(current.mix,'menu',current.name,current.n),'link'))
      menu.append(sub,text,tabs,order,controls,more)
    }
    layout.append(art,menu)
    pages.append(layout)
  }
  function openShelf(id){guest=null;shelf=Math.floor(id/6);display()}
  async function library(){
    openPage('sets','My sets','Dessert cabinet · Pairings')
    const status=el('p','intro','Opening your recipe box…')
    const gallery=el('div','set-gallery')
    const empty=vignette(3,'Reserve your table','Choose a sweet from the cabinet and pair it with a float.')
    empty.hidden=true
    let before
    const more=button('Older sets',load,'action full')
    more.hidden=true
    pages.append(button('‹ Dessert cabinet',()=>open(),'link'),status,empty,gallery,more)
    async function load(){
      more.disabled=true
      try{
        const rows=await sets(before)
        if(!status.isConnected)return
        if(!before)empty.hidden=!!rows.length
        put(status,!canRead()?'Reopen this copy in Cove for saved sets.':!rows.length&&!before?'Plate a float and a dessert, then save them as a set.':'Select a saved set to remake it or share the recipes.')
        for(const entry of rows){
          const box=el('article')
          const b=button('',()=>{current=readSet(entry);checked.clear();table(true)},'saved-set')
          b.append(dish(entry.dish,entry.extra),el('strong','',sweets[entry.dish].name),el('span','',()=>entry.name+' · '+t(count(entry.n))))
          box.append(b)
          if(canDelete()){
            const remove=button('×',async()=>{
              if(!await removal(remove,entry,{image:dish(entry.dish,entry.extra),title:sweets[entry.dish].name}))return
              remove.disabled=true
              try{if(await removeSet(entry.id)&&pages.contains(remove))await library()}
              catch{notice('Reopen My sets to check this change.')}
              finally{remove.disabled=false}
            },'round remove')
            attr(remove,'aria-label',lang=>lang==='ja'?entry.name+'のセットを削除':lang==='ko'?entry.name+' 세트 삭제':lang==='zh-CN'?'移除套餐 '+entry.name:'Remove '+entry.name+' set')
            box.append(remove)
          }
          gallery.append(box)
          before=entry.id
        }
        more.hidden=rows.length<16
      }catch{put(status,'Could not open the recipe box.')}
      finally{more.disabled=false}
    }
    await load()
  }
  return {open,build,library,refresh,has:id=>souvenirs.has(id),get total(){return souvenirs.size},bind:other=>{shift=other}}
}
