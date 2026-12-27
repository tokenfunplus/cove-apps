import {t,zh,language} from "./locale.js"
import {spread,marker} from "./folio.js"
import {walks,clues,bouquet,collectorPlate} from "./walks.js"
import {specimens,surface} from "./specimens.js"
import {formats} from "./press.js"
import {notes} from "./plans.js"

export function notebook({el,button,press,root,exit,load,canWrite,say,show,close,addLayer,glass}){
  let page=0, chosen=0, mode="look", quest, style=0, picked=[]
  const kept=new Map(), drafts=new Map()
  let valid=false, saving=false, writes=Promise.resolve(), ready=false, visit=0
  const narrow=()=>matchMedia("(max-width:769px)").matches
  function reveal(selector){
    if(narrow())root.querySelector(selector)?.scrollIntoView({block:"nearest"})
  }
  function remember(){
    if(!valid||!canWrite())return
    const data=JSON.stringify({picked,style})
    writes=writes.then(()=>cove.sql.execute("INSERT INTO gathering (id,picks) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET picks=excluded.picks",[data]))
      .catch(()=>say(t("These picks are available only until you close Sunprint.")))
  }
  const walk=()=>walks[page]
  const key=()=>walk().keys[chosen]
  function picture(id,h=800){
    const original=press.plants[id]
    const c=surface(h*original.width/original.height,h)
    c.drawImage(original,0,0,c.canvas.width,h)
    c.canvas.setAttribute("aria-hidden","true")
    return c.canvas
  }
  function specimenMenu(){
    const rail=el("div","","specimen-menu")
    const past=button("‹",()=>turn(-1))
    const next=button("›",()=>turn(1))
    past.setAttribute("aria-label",t("Previous walk"))
    next.setAttribute("aria-label",t("Next walk"))
    const name=button(t(walk().name)+" ⌄",()=>{
      const view=show(t("Choose a walk"),"gather")
      const list=el("div","","walk-list")
      const order=[...walks.keys()].sort((a,b)=>Number(b>=5)-Number(a>=5))
      order.forEach(i=>{
        const w=walks[i]
        if(i===5||i===0)list.append(marker(i===5?t("New walks"):t("First walks")))
        const b=button("",()=>{page=i;chosen=0;mode="look";close();draw();reveal(".specimens-page")})
        const labels=el("div")
        labels.append(el("h3",t(w.name)),el("small",t(w.season)+"   ·   "+w.keys.filter(k=>kept.has(k)).length+t(" of 6 mounted")))
        b.setAttribute("aria-label",t(w.name))
        b.append(picture(w.keys[0],190),labels)
        list.append(b)
      })
      view.append(list)
    })
    name.setAttribute("aria-label",t("Choose a walk"))
    rail.append(past,name,next)
    return rail
  }
  function turn(step){
    page=(page+step+walks.length)%walks.length
    chosen=0;mode="look";draw()
  }
  function quiz(){
    mode="clue"
    const unmounted=walk().keys.filter(k=>!kept.has(k))
    const pool=unmounted.length?unmounted:walk().keys
    quest=pool[(pool.indexOf(quest)+1)%pool.length]
    draw()
    reveal(".field-clue")
  }
  function match(i){
    const plant=walk().keys[i]
    if(mode==="clue"&&quest!==plant){
      const btn=root.querySelectorAll(".samples button")[i]
      btn.classList.add("tried")
      root.querySelector(".field-clue").textContent=t("That is ")+t(specimens[plant])+t(". Look again. ")+t(clues[quest])
      return
    }
    chosen=i
    mode=mode==="clue"?"found":"look"
    draw()
    reveal(".botanical")
  }
  function pick(){
    if(picked.includes(key()))picked=picked.filter(k=>k!==key())
    else if(picked.length<3)picked.push(key())
    else {say(t("Your bundle holds three plants. Open it to remove one."));return}
    remember()
    draw()
  }
  function bundle(){
    const desk=show(t("Your bundle"),"bouquet")
    const demo=el("div","","proof")
    const {card:view}=spread(desk,demo,t("Square study    /    ")+[t("Fan"),t("Diagonal"),t("Row")][style])
    const tabs=el("div","","bank")
    const row=el("div","","stems")
    for(const [i,name] of [t("Fan"),t("Diagonal"),t("Row")].entries()){
      const b=button(name,()=>{style=i;remember();bundle()},style===i?"primary":"")
      b.setAttribute("aria-pressed",style===i)
      tabs.append(b)
    }
    const design=bouquet(picked,style)
    demo.append(press.rinse(design,620))
    for(const k of picked){
      const change=button("",()=>{
        picked=picked.filter(item=>item!==k)
        remember()
        draw()
        if(picked.length)bundle()
        else close()
      })
      change.append(picture(k,180),el("span",t(specimens[k])),el("i","×"))
      change.setAttribute("aria-label",t(specimens[k])+" ×")
      row.append(change)
    }
    const tools=el("div","","row")
    tools.append(button(t("Arrange on glass"),()=>{close();load(design)},"primary"),button(t("Keep gathering"),close))
    view.append(marker(t("Arrange stems")),tabs,marker(t("Picked   /   ")+picked.length+t(" of 3")),row,tools)
    if(valid&&canWrite())view.append(el("p",t("Gather remembers these picks on this device. Remove a plant with × to make room.")))
  }
  function removeMount(id){
    const name=t(specimens[id])
    const question=language==="ja"?"「"+name+"」を標本帖から外しますか？":
      language==="ko"?"‘"+name+"’ 표본을 뗄까요?":t("Unmount ")+name+(zh()?"？":"?")
    const view=show(question,"danger")
    const tools=el("div","","row")
    tools.append(button(t("Cancel"),close),button(t("Unmount"),async()=>{
      if(saving||!canWrite())return
      saving=true
      try{
        await cove.sql.execute("DELETE FROM mounts WHERE specimen=?",[id])
        kept.delete(id);drafts.delete(id)
        if(root.classList.contains("notebook")){
          if(view.isConnected&&view.contains(tools))close()
          draw()
        }
      }catch{say(t("Could not unmount this specimen. Reopen Gather to retry."))}
      finally{saving=false}
    },"danger"))
    view.append(el("p",t("This will erase its field note and stamp. Saved prints and bundle picks stay in place.")),tools)
  }
  async function mount(){
    if(saving)return
    const id=key(), memo=drafts.get(id)??kept.get(id)??""
    if(!valid||!canWrite())return say(t("Reconnect to an editable Cove copy to mount plants."))
    if(kept.get(id)===memo)return removeMount(id)
    saving=true
    const b=root.querySelector(".mount")
    b.disabled=true
    try{
      await cove.sql.execute("INSERT INTO mounts (specimen,mounted,memo) VALUES (?,?,?) ON CONFLICT(specimen) DO UPDATE SET memo=excluded.memo",[id,Date.now(),memo])
      kept.set(id,memo)
      if(root.classList.contains("notebook")){
        if(mode==="found")mode="look"
        draw()
        say(t("Mounted · ")+t(specimens[id]),1500)
      }
    }catch{say(t("Could not save. Reopen Gather and check your collection."))}
    finally{saving=false;b.disabled=false}
  }
  function draw(){
    const id=key(), w=walk(), isPuzzle=mode==="clue"
    const focused=document.activeElement
    const target=Array.from(root.querySelectorAll("button")).indexOf(focused)
    root.replaceChildren()
    const left=el("article","","leaf-page botanical")
    const right=el("article","","leaf-page specimens-page")
    const intro=el("div","","folio-line")
    const back=button(t("‹  Press"),exit)
    back.setAttribute("aria-label",t("Back to press"))
    intro.append(back,el("span",t("Herbarium  /  ")+String(page+1).padStart(2,"0")))
    intro.append(button(t("Samples ↓"),()=>reveal(".specimens-page"),"samples-link"))
    left.append(intro)
    const art=el("div","","mounted")
    art.append(picture(isPuzzle?quest:id))
    if(isPuzzle)art.classList.add("riddle")
    else if(kept.has(id))art.append(el("span",t("Mounted"),"seal"))
    left.append(art,el("h2",isPuzzle?t("Name this specimen"):t(specimens[id])))
    if(isPuzzle){
      const clue=el("p",t(clues[quest]),"field-clue")
      clue.setAttribute("aria-live","polite")
      left.append(clue,button(t("Back to collecting"),()=>{mode="look";draw()},"book-link"))
    }else{
      left.append(el("p",mode==="found"?t("A match! Mount this specimen or try another."):t(notes[id]),"field-clue"))
      const note=el("input")
      note.type="text";note.maxLength=192;note.placeholder=t("Pencil a field note…")
      note.value=drafts.get(id)??kept.get(id)??""
      note.dir="auto";note.setAttribute("aria-label",t("Field note"))
      const buttons=el("div","","folio-tools")
      const save=button(kept.has(id)?t("Mounted ✓"):t("Mount"),mount,"mount ink-button")
      save.disabled=!valid||!canWrite()
      save.title=save.disabled?t("Mounting requires an editable Cove connection."):kept.has(id)?t("Click to unmount"):t("Keep with your note")
      note.oninput=()=>{
        note.value=Array.from(note.value).slice(0,96).join("")
        drafts.set(id,note.value)
        save.textContent=kept.has(id)?(kept.get(id)===note.value?t("Mounted ✓"):t("Save note")):t("Mount")
      }
      if(kept.has(id)&&note.value!==kept.get(id))save.textContent=t("Save note")
      const add=button(t("Use on glass"),()=>{
        const subject=bouquet([id]).layers[0], {w,h}=formats[glass().size]
        const img=press.plants[id]
        subject.w=Math.min(.91,.81*h/w*img.width/img.height)
        if(addLayer(subject))exit()
      },"bone-button")
      buttons.append(save,add)
      left.append(note,buttons)
    }
    const heads=el("div","","folio-line")
    const count=w.keys.filter(k=>kept.has(k)).length
    heads.append(el("span",t(w.season)+"   ·   "+count+"/6"),el("span",kept.size+t(" / 66 mounted")))
    right.append(heads,specimenMenu())
    const samples=el("div","","samples")
    for(const [i,k] of w.keys.entries()){
      const tile=button("",()=>match(i))
      tile.setAttribute("aria-pressed",!isPuzzle&&i===chosen)
      tile.setAttribute("aria-label",t(specimens[k]))
      tile.append(picture(k,315),el("span",t(specimens[k])))
      if(kept.has(k))tile.append(el("i","✓"))
      if(picked.includes(k))tile.append(el("em","✦"))
      samples.append(tile)
    }
    const footer=el("div","","folio-tools")
    const trail=button(isPuzzle?t("Another clue"):t("Field clues"),quiz,"book-link")
    footer.append(trail)
    if(!isPuzzle)footer.append(button(picked.includes(id)?t("Unpick"):t("+ Pick"),pick,"bone-button"))
    const bag=button(t("Bundle · ")+picked.length,bundle,"ink-button")
    bag.disabled=!picked.length
    footer.append(bag)
    const reward=button(count===6?t("Open collector’s plate ↗"):(zh()?"还差 ":"")+(6-count)+t(" to go for this walk’s collector plate"),()=>{
      const design=collectorPlate(w)
      const proof=el("div","","proof")
      proof.append(press.rinse(design,700))
      const view=show(t(w.piece))
      view.append(proof,el("p",t("All six specimens of ")+t(w.name)+t(" on a 4 × 6 print.")),button(t("Open on glass"),()=>{close();load(design)},"primary"))
    },"collector-link")
    reward.disabled=count!==6
    right.append(samples,footer,reward)
    root.append(left,right)
    if(target>=0)root.querySelectorAll("button")[target]?.focus({preventScroll:true})
  }
  return async()=>{
    root.className="notebook"
    mode="look"
    const current=++visit
    valid=false
    draw()
    try{
      await writes
      const rows=await cove.sql.query("SELECT specimen,memo FROM mounts LIMIT 100")
      if(!ready){
        const [basket]=await cove.sql.query("SELECT picks FROM gathering WHERE id=1")
        if(basket&&!picked.length){
          const old=JSON.parse(basket.picks)
          if(Array.isArray(old.picked))picked=old.picked.filter(k=>Object.hasOwn(specimens,k)).slice(0,3)
          if([0,1,2].includes(old.style))style=old.style
        }
        ready=true
      }
      if(current!==visit)return
      kept.clear()
      for(const row of rows)if(Object.hasOwn(specimens,row.specimen))kept.set(row.specimen,row.memo)
      valid=true
      if(root.classList.contains("notebook"))draw()
    }catch{say(t("Collecting is offline. You can still arrange a bundle."))}
  }
}
