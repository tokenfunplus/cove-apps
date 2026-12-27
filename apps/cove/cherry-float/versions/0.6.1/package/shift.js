import {copy as put,attr,t} from './locale.js'
import {specials,seasons,schedule,judge,score} from './shop.js'
import {stamps,stamp,canSave,resumeOrder,storeOrder} from './cove.js'
import {setGlass} from './glass.js'
import {flavor} from './menu.js'
import {request} from './sweets.js'

export function shop({el,button,book,pages,openPage,update,recipe,getMix,pastries,notice}){
  const pin=button('',showOrder,'guest-pin')
  pin.hidden=true
  document.querySelector('.cafe').append(pin)
  let shift,active,writes=Promise.resolve()
  const grades=new Map()
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n)
  const grade=id=>grades.get(id)||{today:0,best:0}
  const served=()=>shift.lineup.filter(id=>grade(id).today).length
  function checkpoint(clear=false){
    if((!active&&!clear)||!canSave())return
    const ticket=active?{id:active.person.id,misses:active.misses,hints:active.hints,date:active.date,mix:getMix()}:null
    writes=writes.then(()=>storeOrder(ticket)).catch(()=>notice('Order available for this session. Could not save your place.'))
  }
  async function refresh(){
    const day=schedule()
    if(shift?.date!==day.date){grades.clear();shift=day}
    try{
      for(const row of await stamps(day.date)){
        if(day.date!==shift.date)return
        const old=grade(row.guest)
        grades.set(row.guest,{best:Math.max(row.best,old.best),today:Math.max(row.today,old.today)})
      }
      await writes
      const pending=await resumeOrder()
      if(pending?.date===day.date&&specials[pending.id])return pending
    }catch{
      // A shift can still be played for this session.
    }
  }
  function portrait(person){
    const img=el('img','portrait')
    img.src='art/guest-'+person.id+'.webp'
    attr(img,'alt','')
    return img
  }
  function guestRow(person,pending,resume){
    const waiting=pending?.id===person.id||active?.person.id===person.id
    const entry=grade(person.id)
    const b=button('',waiting?resume:()=>start(person),'guest')
    const copy=el('div','name-tag')
    copy.append(el('strong','',person.guest),el('span','',person.job),el('span','grade',waiting?'Resume  ›':entry.today?stars(entry.today):'Take order  ›'))
    b.append(portrait(person),copy)
    return b
  }
  async function lobby(){
    openPage('shift','Today’s shift','Cherry Float · Customer counter')
    const stage=el('section','shift-view')
    pages.append(stage)
    const [pending]=await Promise.all([refresh(),pastries.refresh()])
    if(!stage.isConnected||!book.open)return
    const count=served()
    const earned=shift.lineup.reduce((sum,id)=>sum+grade(id).today,0)
    const row=el('div','visitors')
    function resume(){
      if(!active){
        active={person:specials[pending.id],misses:pending.misses,hints:pending.hints,date:pending.date}
        sign()
        update(pending.mix)
      }
      showOrder()
    }
    for(const id of shift.lineup)row.append(guestRow(specials[id],pending,resume))
    const completed=[...grades.values()].filter(x=>x.best).length
    const foot=el('div','shift-foot')
    const report=el('div','report')
    report.append(el('b','',count+' of 3 served   ·   '+earned+' / 9 stars'),el('span','',!canSave()?'Practice mode · Progress lasts for this session.':count===3?'Shift complete! A new trio visits tomorrow.':'Pick a guest, read their clues and serve a float.'))
    foot.append(report)
    if(pending||active){
      const person=active?.person||specials[pending.id]
      foot.append(button('Resume '+person.guest,resume,'shelf-button resume'))
    }
    foot.append(button('Stamp book · '+completed+'/16',album,'shelf-button primary'))
    stage.append(row,foot)
  }
  function album(){
    openPage('album','Stamp book',pastries.total+' of 16 dessert seals')
    pages.append(button('‹ Today’s shift',lobby,'link'),el('p','aside','Play any order. Match the float to sign a recipe, then find the dessert to earn a heart.'))
    for(const [season,title] of seasons.entries()){
      const list=el('div','album')
      for(const person of specials.filter(guest=>guest.season===season)){
        const best=grade(person.id).best
        const b=button('',()=>best?keepsake(person):start(person),'stamp'+(best?' signed':''))
        b.append(portrait(person),el('strong','',person.guest),el('span','',best?stars(best):'Practice'))
        if(pastries.has(person.id)){
          const seal=el('i','heart','♥')
          attr(seal,'aria-label','Dessert seal')
          b.append(seal)
        }
        list.append(b)
      }
      pages.append(el('h2','',title),list)
    }
  }
  function scene(person,title,body,mix,item){
    const layout=el('div','customer')
    const art=el('div','seat')
    art.append(portrait(person))
    if(mix)art.append(setGlass(mix))
    if(item){
      const img=el('img','reward')
      img.src='art/pastry-'+item.id+'.webp'
      attr(img,'alt',item.name)
      art.append(img)
    }
    const paper=el('div','tear-sheet')
    paper.append(el('strong','subhead',title),el('p','hand','“'+body+'”'),el('span','signature','— '+person.guest))
    layout.append(art,paper)
    pages.append(layout)
    return paper
  }
  function keepsake(person){
    openPage('souvenir',person.name,person.guest+' · '+stars(grade(person.id).best))
    const item=pastries.has(person.id)?request(person).sweet:null
    const letter=scene(person,'Signed recipe',person.reply,person.mix,item)
    const actions=el('div','row')
    actions.append(button(item?'Make this set':'Serve dessert',()=>item?pair(person,item):pastries.open(person),'action primary'),
      button('Make at home',()=>loadRecipe(person)),button('Replay order',()=>start(person)),button('Stamp book',album,'link'))
    letter.append(el('p','intro',person.note),actions)
  }
  function sign(){
    pin.replaceChildren(el('small','','ORDER '+(active.person.id+1).toString().padStart(2,'0')),
      el('strong','',active.person.guest),el('span','','Read clue ›'))
    attr(pin,'aria-label','Read '+active.person.guest+'’s order')
    pin.hidden=false
  }
  function end(){
    if(!active)return
    active=null
    pin.hidden=true
    checkpoint(true)
  }
  function start(person){
    active={person,misses:0,hints:0,date:shift.date}
    sign()
    checkpoint()
    showOrder()
  }
  function showOrder(){
    if(!active)return
    const {person,misses,hints}=active
    openPage('order',person.guest+'’s order',person.job+' · '+stars(score(misses,hints)))
    const note=scene(person,'Order No. '+String(person.id+1).padStart(2,'0'),person.order)
    note.append(el('p','intro','Choose a syrup bottle and tap dishes to toggle toppings. Set sweetness under Base, then press Serve.'))
    const list=el('div','hints')
    const fields=judge(person,getMix()).marks
    for(const [field,,target] of fields.slice(0,hints))list.append(el('p','',field+' · '+target))
    const controls=el('div','row')
    controls.append(button('Mix at counter',()=>book.close(),'action primary'))
    if(hints<fields.length)controls.append(button('Another clue',()=>{active.hints++;checkpoint();showOrder()}))
    controls.append(button('End order',()=>{end();lobby()},'link'))
    note.append(list,controls,el('p','aside','Tap the pinned order to read it again. Each extra clue or retry costs one star, down to one.'))
  }
  function loadRecipe(person){
    end()
    update(person.mix,'menu',t(person.name),1)
    recipe()
  }
  function pair(person,item){
    pastries.build(item,{dish:item.id,name:t(person.name),mix:person.mix,n:1,extra:''})
  }
  function bonus(person,item,thanks,already){
    openPage('bonus',item.name,person.guest+' · '+(already?'Favorite dessert':'Dessert seal earned'))
    const paper=scene(person,'♥  Perfect pairing',thanks,person.mix,item)
    const status=el('p','intro','Dessert seal · This session only')
    const actions=el('div','row')
    actions.append(button('Make this set',()=>pair(person,item),'action primary'),button('Stamp book',album),button('Back to shift',lobby,'link'))
    paper.append(status,actions)
    return status
  }
  function result(){
    const {person,misses,hints,date}=active
    const {marks,hits,correct}=judge(person,getMix())
    if(!correct){
      active.misses++
      checkpoint()
      openPage('retry',hits+' of 5 matched',person.guest+' · Taste check')
      const note=scene(person,'Taste check',person.order,getMix())
      for(const [field,ok,target] of marks){
        const row=el('div','mark'+(ok?' hit':''))
        row.append(el('b','',(ok?'✓ ':'↺ ')+field),el('span','',ok?'Just right':misses>=1?'Try '+target:'Try again'))
        note.append(row)
      }
      const controls=el('div','row')
      controls.append(button('Try again',()=>book.close(),'action primary'),button('Read ticket',showOrder),button('End order',()=>{end();lobby()},'link'))
      note.append(el('p','aside',misses?'Use the suggestions above for your next pour.':'Keep the green checks. After one more try, the guest will explain each change.'),controls)
      return
    }
    const earned=score(misses,hints)
    const old=grade(person.id)
    grades.set(person.id,{today:Math.max(earned,old.today),best:Math.max(earned,old.best)})
    end()
    openPage('win',person.name,person.guest+' · '+stars(earned))
    const letter=scene(person,stars(earned)+'   Signed recipe',person.reply,person.mix)
    const status=el('p','aside','Practice stamp · This session only')
    const controls=el('div','row')
    const next=shift.lineup.find(id=>!grade(id).today)
    controls.append(button('Serve dessert',()=>pastries.open(person),'action primary'))
    if(next!==undefined)controls.append(button('Next guest',()=>start(specials[next])))
    else controls.append(button('View stamp book',album))
    controls.append(button('Get recipe',()=>loadRecipe(person)),button('Finish shift',lobby,'link'))
    letter.append(el('h2','',served()===3?'Shift complete':shift.lineup.includes(person.id)?served()+' of 3 daily guests served':'Practice order complete'),el('p','intro',flavor(person.mix)),status,controls)
    if(canSave()){
      put(status,'Stamping your book…')
      stamp(date,person.id,earned).then(()=>{put(status,'Recipe collected · Best score '+stars(grade(person.id).best))})
        .catch(()=>{put(status,'Could not confirm the stamp. Your result is available here for this session.')})
    }
  }
  return {lobby,showOrder,result,end,bonus,checkpoint,get active(){return Boolean(active)}}
}
