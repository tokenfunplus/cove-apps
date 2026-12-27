import {choices,inventory} from "./catalog.js"
import {edges} from "./styles.js"
import {seasonOf,bySeason} from "./plans.js"
import {t,zh,language} from "./locale.js"
import {spread,marker,magnify} from "./folio.js"
import {clock,fitWords,formats,layer,resized,tones} from "./press.js"
import {specimens,surface} from "./specimens.js"
import {challenge,daily,inspired,inscription,notes,papers,chatProposal,parsePlan,plates,printSheet,requestPlan,seasons,suites} from "./plans.js"
import {browserInbox,deleteEdition,restore,saveEdition,supports} from "./records.js"
import {printPNG} from "./png.js"

import {excerpt,complete as limits} from "./words.js"
export function fieldbook({$,element:el,button:btn,row,show,close,say,lock,glass,load,press,addLayer,canRead,canWrite,lettering,draft}){
  const albumState={}
  let newCollection=true
  let season=seasonOf(daily().plate), album=new Map(), completed=new Set()
  let editing=null, currentDelivery=null, waiting=false
  let lastSection="Seasons", aiJob=null
  const today=()=>daily()
  const makePreview=(doc,px=265)=>press().rinse(doc,px)
  const navs={Seasons:catalog,Album:herbarium,Sets:sets,Compose:()=>compose()}
  const section=(name,fn)=>{
    const view=show(t("Fieldbook"),"book")
    view.dataset.section=name
    const tabs=el("div","","book-tabs")
    for(const [title,route] of Object.entries(navs)){
      const button=btn(t(title),()=>route())
      button.setAttribute("aria-pressed",name===title)
      tabs.append(button)
    }
    lastSection=name
    view.append(tabs)
    if(fn)fn(view)
    return view
  }
  async function countPrints(){
    const plants=new Map(),days=new Set()
    let before=Number.MAX_SAFE_INTEGER
    if(canRead())for(;;){
      const saved=await cove.sql.query("SELECT id,layout FROM prints WHERE id < ? ORDER BY id DESC LIMIT 8",[before])
      for(const {id,layout} of saved){
        const design=JSON.parse(layout)
        for(const key of new Set(design.layers.map(l=>l.key))){
          if(Object.hasOwn(specimens,key))plants.set(key,(plants.get(key)||0)+1)
        }
        if(challenge(design.study,design)?.done)days.add(design.study.date)
        before=id
      }
      if(saved.length<8)break
    }
    album=plants;completed=days
  }
  function progress(view){
    const status=el("p",t("Counting prints…"),"progress")
    view.append(status)
    countPrints().then(()=>{
      if(!status.isConnected)return
      status.textContent=canRead()?album.size+t(" of ")+Object.keys(specimens).length+t(" specimens printed  ·  ")+completed.size+(completed.size===1?t(" daily study kept"):t(" daily studies kept")):t("Open Prints in Cove to track your studies.")
      if(completed.has(today().date)){
        if(glass().study?.date===today().date&&challenge(glass().study,glass())?.done)view.querySelector(".study-check")?.remove()
        const mark=view.querySelector(".today .kicker")
        if(mark)mark.textContent=t("Today · Completed")
      }
    }).catch(()=>status.textContent=t("Reopen the fieldbook to refresh your collection."))
  }
  function catalog(){
    const view=section("Seasons")
    const study=today(), plate=plates[study.plate], task=challenge(study,plate)
    const dailyCard=el("div","","today")
    const copy=el("div")
    copy.append(el("small",t("Today · ")+study.date,"kicker"),el("h3",task.title),el("p",task.instruction),
      btn(t("Start daily study"),()=>review({...structuredClone(plate),study},catalog),"primary"))
    dailyCard.append(makePreview(plate),copy)
    view.append(dailyCard)
    if(glass().study){const task=challenge(glass().study,glass());view.append(el("p",t("On the glass · ")+(task.done?t("Ready to rinse and save."):task.instruction),"study-check"))}
    progress(view)
    const tabs=el("div","","season-rail")
    for(const [i,name] of seasons.entries()){
      const option=btn(t(name),()=>{season=i;catalog()})
      option.setAttribute("aria-pressed",season===i)
      tabs.append(option)
    }
    view.append(tabs)
    const grid=el("div","","recipe-grid")
    for(const plate of bySeason(season).sort((a,b)=>Number(!!b.frame)-Number(!!a.frame))){
      const b=btn("",()=>review(plate,catalog))
      b.append(makePreview(plate,340),el("strong",t(plate.title)),el("small",t(formats[plate.size].name)+" · "+clock(plate.time)))
      grid.append(b)
    }
    view.append(grid)
  }
  async function herbarium(){
    const view=section("Album")
    const info=el("p",t("A saved print puts a stamp beside each plant you used. Pick a specimen for a composition tip."))
    view.append(info)
    try{await countPrints()}catch{info.textContent=t("Could not update stamps. You can still use the plants.")}
    if(!info.isConnected)return
    info.textContent=album.size+" / "+Object.keys(specimens).length+t(" printed")+" · "+info.textContent
    inventory({el,btn,view,press:press(),select:studyPlant,album,state:albumState})
  }
  function studyPlant(key){
    const view=section("Album")
    const {w,h}=formats[glass().size]
    const img=press().plants[key]
    const motif=layer(key,.5,.49,Math.min(.89,.82*h/w*img.width/img.height))
    const trial={size:glass().size,title:t(specimens[key]),time:270,layers:[motif]}
    const pair=el("div","","pair")
    pair.append(press().before(trial,410),makePreview(trial,410))
    view.append(pair,el("h3",t(specimens[key])),el("p",t(notes[key])))
    view.append(row(btn(t("Add to glass"),()=>addLayer(motif),"primary"),btn(t("New study"),()=>review(trial,()=>studyPlant(key))),btn(t("Album index"),herbarium)))
    const related=plates.filter(p=>p.layers.some(l=>l.key===key))
    if(related.length){
      view.append(el("h3",t("Try it in a plate")),row(...related.map(p=>btn(t(p.title),()=>review(p,()=>studyPlant(key))))))
    }
  }

  function review(initial,back,from=""){
    let doc=structuredClone(initial)
    if(!from)doc.title=t(doc.title)
    const view=show(from||doc.title,"study")
    const proof=el("div","","plan-proof")
    const controls=el("div","","plan-controls")
    const wrap=el("div","","plan-wrap")
    wrap.append(proof,controls)
    const title=el("input")
    title.value=doc.title;title.maxLength=64;title.setAttribute("aria-label",t("Design title"))
    const frame=choices(edges,doc.frame||"plain","Border")
    const ink=choices(Object.fromEntries(Object.entries(tones).map(([k,v])=>[k,v.name])),doc.toner||"blue","Finish")
    const appearance=el("div","","mix-tools")
    appearance.append(ink,frame)
    const focus=choices(specimens,doc.layers[0].key,t("Lead specimen"))
    const note=el("p","","craft-note")
    const text=el("textarea")
    text.rows=2;text.dir="auto";text.placeholder=t("Optional inscription")
    text.setAttribute("aria-label",t("Design inscription"))
    text.value=doc.layers.find(l=>l.key==="type")?.text||""
    const exposure=el("input")
    exposure.type="range";exposure.min=30;exposure.max=750;exposure.step=15;exposure.value=doc.time
    const time=el("label")
    const timeLabel=el("span")
    time.append(timeLabel,exposure)
    const details=el("small")
    const place=btn(t("Edit on glass"),()=>{
      if(text.value.trim()&&!limits(text.value.trim()))return say(t("Use at most 96 characters over three lines."))
      load(doc)
      say(doc.study?t("Your study is on the glass. Rinse to check your progress."):t("Ready to edit. Undo restores the previous print."))
    },"primary")
    let textY=.88
    function draw(){
      doc.title=title.value.trim()||t("Untitled study")
      doc.time=+exposure.value
      doc.layers[0].key=focus.value
      doc.frame=frame.value;doc.toner=ink.value
      doc=inscription(doc,excerpt(text.value),textY)
      const type=doc.layers.find(l=>l.key==="type")
      if(type)fitWords(type,doc.size,press().source(type))
      timeLabel.textContent=t("Exposure · ")+clock(doc.time)
      details.textContent=t(formats[doc.size].name)+" · "+doc.layers.length+t(" layers")
      const task=challenge(doc.study,doc)
      note.textContent=task?(task.done?t("Ready to save. "):"")+task.instruction:t(notes[focus.value])
      proof.replaceChildren(makePreview(doc,570),details)
    }
    for(const input of [title,focus,text,exposure,frame,ink])input.oninput=draw
    const tools=row(btn(t("Mirror layout"),()=>{
      for(const l of doc.layers)if(l.key!=="type"){l.flip=!l.flip;l.x=1-l.x;l.angle=-l.angle}
      draw()
    }),btn(t("Move text"),()=>{textY=textY>.5?.13:.88;draw()}))
    controls.append(marker(t("Plate title")),title,marker(t("Lead specimen")),focus,note,time,appearance,marker(t("Inscription")),text,tools)
    view.append(wrap,row(place,btn(t("Back"),back)))
    if(doc.study)view.append(el("p",t("Keep the ")+t(specimens[initial.layers[0].key])+t(" in the design. Save the finished study in Prints to record this day.")))
    draw()
  }

  function compose(seed="",format=glass().size){
    const view=section("Compose")
    const brief=el("textarea")
    brief.rows=3;brief.maxLength=800;brief.dir="auto"
    brief.placeholder=t("A sprig of pine and berries in winter light")
    brief.setAttribute("aria-label",t("Composition idea"))
    brief.value=Array.from(seed).slice(0,800).join("")
    const size=choices(Object.fromEntries(Object.entries(formats).map(([key,item])=>[key,item.name])),format,t("Composition size"))
    const gallery=el("div","","recipe-grid sketches")
    const retry=()=>compose(brief.value,size.value)
    function local(){
      gallery.replaceChildren()
      for(let i=0;i<3;i++){
        const plan=inspired(brief.value,size.value,i)
        const b=btn("",()=>review(plan,retry))
        b.append(makePreview(plan,272),el("strong",t(plan.title)))
        gallery.append(b)
      }
    }
    const actions=row(btn(t("Sketch locally"),local,"primary"))
    size.onchange=local
    if(supports("ai.generate")||supports("ai.generateLocal")){
      actions.append(btn(t("Design with Cove"),()=>aiReview(brief.value,size.value,retry)))
    }
    if(supports("chat.addToDraft")){
      actions.append(btn(t("Ask Chat"),()=>{
        const idea=brief.value,stock=size.value
        draft(false,null,requestPlan(idea,stock),retry,t("Back to sketches"),
          (view,text,tools)=>showBrief(view,idea,stock,text,tools))
      }))
    }
    view.append(marker(t("A note for the press")),el("p",t("Name a season or plant for three local layouts. Open a sketch to tune the print.")),brief,size,actions,gallery)
    if(supports("chat.addToDraft"))view.append(el("p",t("To bring a layout back from Chat, share its JSON answer with Sunprint and review the proof here.")))
    local()
    if(canRead())clippings(view)
  }

  function showBrief(view,idea,size,request,tools,mode=null){
    const {name,w,h}=formats[size]
    const proof=el("div","","proof")
    proof.append(makePreview(inspired(idea,size,0),610))
    const {card,board}=spread(view,proof,t("Local sketch   /   ")+t(name)+" · "+w+" × "+h)
    const note=el("blockquote",idea||t("No wording supplied"),"brief-idea")
    note.dir="auto"
    card.append(marker(t("Your idea")),note,marker(t("The design")),el("p",t("Arrange one to five plants, suggest an exposure and leave room for a short inscription.")))
    if(mode)card.append(marker(t("Model destination")),mode)
    else card.append(marker(t("Destination")),el("h3",t("Cove Chat draft")))
    const privacy=mode?t("Only your idea, paper size and layout instructions go to the selected model. Review its proposal before placing it."):t("Only the written request goes into your draft. Review it in Chat before sending.")
    card.append(el("p",privacy))
    board.append(el("small",t("This image and your photos stay here.")))
    const details=el("details","","letter-fold")
    const summary=el("summary",mode?t("Read the full model request"):t("Review and edit the full draft"))
    if(!mode)request.oninput=()=>{summary.textContent=t("Review your edited draft")}
    details.append(summary,request)
    view.append(details,tools)
  }

  function aiReview(idea,size,back){
    const view=show(t("Review design request"),"ai")
    const methods={}
    if(supports("ai.generateLocal"))methods.generateLocal=t("On this device")
    if(supports("ai.generate"))methods.generate=t("Configured Cove model")
    if(!Object.keys(methods).length){back();say(t("Cove AI is unavailable. Choose a local sketch."));return}
    const mode=choices(methods,Object.keys(methods)[0],t("Model destination"))
    const prompt=requestPlan(idea,size)
    const body=el("pre",prompt,"prompt")
    const send=btn(t("Generate layout"),async()=>{
      const method=mode.value
      if(!supports("ai."+method))return say(t("This model option is unavailable. Use a local sketch."))
      const job={}
      aiJob=job
      send.disabled=true;mode.disabled=true;backButton.disabled=true;cancel.hidden=false
      say(t("Composing a new plate…"),0)
      try{
        const result=await cove.ai[method](prompt)
        if(job!==aiJob||!send.isConnected)return
        aiJob=null
        const plan=parsePlan(result)
        if(plan.size!==size)throw Error("Wrong paper")
        review(plan,back,t("Cove proposal"))
      }catch{
        if((aiJob===job||aiJob===null)&&send.isConnected){
          aiJob=null
          send.disabled=false;mode.disabled=false;backButton.disabled=false;cancel.hidden=true
          say(t("No usable layout returned. Check model access or choose a local sketch."),0)
        }
      }
    },"primary")
    const cancel=btn(t("Cancel generation"),()=>{
      cancelAI()
      back()
      say(t("Generation canceled. The glass is unchanged."))
    })
    const backButton=btn(t("Local sketches"),back)
    cancel.hidden=true
    showBrief(view,idea,size,body,row(send,cancel,backButton),mode)
  }
  function cancelAI(){
    if(!aiJob)return
    aiJob=null
    if(supports("ai.cancel"))cove.ai.cancel().catch(()=>{})
  }
  $("box").addEventListener("close",cancelAI)

  async function clippings(view,before=Number.MAX_SAFE_INTEGER){
    const slot=el("div","","clip-list")
    view.append(slot)
    try{
      const records=await cove.sql.query("SELECT delivery,words,created FROM clippings WHERE words<>? AND created<? ORDER BY created DESC LIMIT 7",["",before])
      if(!slot.isConnected)return
      if(before===Number.MAX_SAFE_INTEGER)slot.append(el("h3",t("Web clippings")))
      if(!records.length&&before===Number.MAX_SAFE_INTEGER)slot.append(el("p",t("In Ask Cove, send selected text to Sunprint. Keep just the lines you want to print.")))
      for(const record of records.slice(0,6)){
        const entry=el("div","","snippet")
        const tools=row(btn(t("Lettering"),()=>lettering(null,record.words,t("Web clipping"))),btn(t("Use as idea"),()=>compose(record.words)))
        if(canWrite()&&!cove.ui.getContext().phone){
          tools.append(btn(t("Forget"),()=>{
            const confirm=show(t("Forget this clipping?"),"danger")
            confirm.append(el("p",record.words),row(btn(t("Cancel"),()=>compose()),btn(t("Forget text"),async()=>{
              try{
                await cove.sql.execute("UPDATE clippings SET words=? WHERE delivery=?",["",record.delivery])
                compose()
              }catch{say(t("Could not remove this clipping."))}
            },"danger")))
          }))
        }
        entry.append(el("p",record.words),tools)
        slot.append(entry)
      }
      if(records.length>6){
        const older=btn(t("More clippings"),()=>{older.remove();clippings(view,records[5].created)})
        slot.append(older)
      }
    }catch{if(slot.isConnected)slot.append(el("p",t("Clippings are unavailable right now.")))}
  }

  const inbox=browserInbox({
    pending:d=>{
      currentDelivery=d
      waiting=false
      $("web").hidden=false
      $("web").textContent=t("Review selection")
    },
    acknowledged:()=>{
      currentDelivery=null
      waiting=false
      $("web").hidden=true
    },
    error:()=>{
      waiting=true
      $("web").hidden=false
      $("web").textContent=t("Retry receipt")
    }
  })
  function reviewWeb(){
    if(waiting)return inbox.retry()
    const d=currentDelivery
    if(!d)return
    const view=show(t("Review web selection"),"delivery")
    const raw=el("textarea")
    raw.value=d.text;raw.readOnly=true;raw.rows=5;raw.dir="auto";raw.setAttribute("aria-label",t("Original selection"))
    const selected=el("textarea")
    selected.value=excerpt(d.text);selected.rows=3;selected.dir="auto";selected.setAttribute("aria-label",t("Clipping to keep"))
    const choose=btn(t("Use highlighted text"),()=>{
      if(raw.selectionEnd<=raw.selectionStart)return say(t("Highlight part of the original selection first."))
      selected.value=excerpt(raw.value.slice(raw.selectionStart,raw.selectionEnd))
    })
    const decide=async keep=>{
      const words=keep?selected.value.trim():""
      if(keep&&!limits(words))return say(t("Keep one to three lines, up to 96 characters."))
      if(!canWrite())return say(t("Connect to an editable copy to finish this delivery."))
      lock(true)
      try{
        const saved=await inbox.decide(d.id,words)
        lock(false)
        if(!saved||!keep){
          close()
          say(waiting?t("Decision kept. Retry the receipt."):t("Selection dismissed."))
          return
        }
        const next=show(t("Clipping kept"),"delivery")
        next.append(el("p",saved,"snippet"),row(
          btn(t("Place lettering"),()=>lettering(null,saved,t("Web clipping")),"primary"),
          btn(t("Compose from text"),()=>compose(saved)),
          btn(t("Done"),close)))
        if(waiting)say(t("Saved locally. Use Retry receipt to acknowledge delivery."),0)
      }catch{say(t("Could not confirm this delivery. Reopen Review selection to check it."))}
      finally{lock(false)}
    }
    view.append(el("p",d.domain||t("Ask Cove selection")),raw,choose,el("h3",t("Your clipping")),selected,
      el("p",t("Keep up to three lines and 96 characters. Only this edited text is saved. Dismissing keeps a delivery ID only. Nothing goes to a model.")),
      row(btn(t("Keep clipping"),()=>decide(true),"primary"),btn(t("Dismiss selection"),()=>decide(false)),btn(t("Later"),close)))
  }
  $("web").onclick=reviewWeb

  function sets(){
    const view=section("Sets")
    if(editing)view.append(btn(t("Continue · ")+editing.title,edition,"primary"))
    if(canRead())savedSets(view)
    view.append(el("p",t("Make a trio of 2 × 8 inch bookmarks. Choose a starter set, then change the artwork or add names.")))
    const grid=el("div","","recipe-grid trios")
    const switcher=el("div","","bank collection-switch")
    for(const [isNew,label] of [[true,"New collection"],[false,"First collection"]]){
      const b=btn(t(label),()=>{newCollection=isNew;populate()})
      switcher.append(b)
    }
    view.append(switcher)
    function populate(){
      switcher.firstChild.setAttribute("aria-pressed",newCollection)
      switcher.lastChild.setAttribute("aria-pressed",!newCollection)
      grid.replaceChildren()
      for(const [title,...docs] of (newCollection?suites.slice(8):suites.slice(0,8))){
      const b=btn("",()=>{
        editing={title:t(title),docs:structuredClone(docs).map(doc=>({...doc,title:t(doc.title)})),paper:"a4",index:0}
        edition()
      })
      const group=el("div","","fanned")
      group.append(...docs.map(doc=>makePreview(doc,260)))
      b.append(group,el("strong",t(title)))
      grid.append(b)
      }
    }
    populate()
    view.append(grid)
  }
  async function savedSets(view,before=Number.MAX_SAFE_INTEGER){
    const section=el("div")
    view.append(section)
    try{
      const records=await cove.sql.query("SELECT id,title FROM editions WHERE id<? ORDER BY id DESC LIMIT 7",[before])
      if(!section.isConnected||!records.length)return
      if(before===Number.MAX_SAFE_INTEGER)section.append(el("h3",t("Saved sets")))
      for(const {id,title} of records.slice(0,6)){
        const open=btn(title,async()=>{
          lock(true)
          try{
            const [record]=await cove.sql.query("SELECT trio FROM editions WHERE id=?",[id])
            const docs=[]
            const trio=JSON.parse(record.trio)
            for(const data of trio.docs||trio)docs.push(await restore(JSON.stringify(data),press().photos))
            if(docs.length!==3)throw Error("Incomplete set")
            editing={title,docs,index:0,paper:trio.paper==="letter"?"letter":"a4"}
            edition()
          }catch{say(t("Could not open this set. Check the local media library."))}
          finally{lock(false)}
        })
        const r=row(open)
        if(canWrite()&&!cove.ui.getContext().phone){
          r.append(btn(t("Remove"),()=>{
            const view=show(t("Delete this set?"),"danger")
            view.append(el("p",t("Remove “")+title+t("” and any photos unique to this set? Prints stay in your library.")),
              row(btn(t("Cancel"),sets),btn(t("Delete set"),async()=>{
                lock(true)
                try{await deleteEdition(id);sets()}catch{say(t("Check saved sets before trying again."))}
                finally{lock(false)}
              },"danger")))
          }))
        }
        section.append(r)
      }
      if(records.length>6){
        const more=btn(t("Older sets"),()=>{more.remove();savedSets(view,records[5].id)})
        section.append(more)
      }
    }catch{if(section.isConnected)section.append(el("p",t("Saved sets could not be read.")))}
  }
  function edition(){
    const set=editing
    const view=show(t("Bookmark set"),"set")
    const name=el("input")
    name.setAttribute("aria-label",t("Set name"));name.maxLength=64;name.value=set.title
    name.oninput=()=>{set.title=name.value.trim()||t("Untitled trio")}
    const group=el("div","","set-preview")
    const current=set.docs[set.index]
    const word=el("textarea")
    word.rows=2;word.placeholder=t("Optional dedication");word.dir="auto";word.setAttribute("aria-label",t("Bookmark lettering"))
    word.value=current.layers.find(l=>l.key==="type")?.text||""
    const controls=el("div","","slot-tools")
    const stamp=el("small")
    const update=()=>{
      group.replaceChildren()
      for(const [i,doc] of set.docs.entries()){
        const b=btn("",()=>{set.index=i;edition()})
        b.setAttribute("aria-pressed",i===set.index)
        b.setAttribute("aria-label",t("Select bookmark ")+(i+1))
        b.append(makePreview(doc,530),el("span",["I","II","III"][i]))
        group.append(b)
      }
      stamp.textContent=t("Bookmark ")+(set.index+1)+" · "+clock(set.docs[set.index].time)
    }
    const exposure=el("input")
    exposure.type="range";exposure.min=30;exposure.max=750;exposure.step=15;exposure.value=current.time
    exposure.setAttribute("aria-label",t("Bookmark exposure"))
    exposure.oninput=()=>{set.docs[set.index].time=+exposure.value;update()}
    const originalWidth=current.layers.find(l=>l.key==="type")?.w||.76
    word.oninput=()=>{
      if(word.value.trim().length&&!limits(word.value.trim())){
        say(t("Only three lines and 96 characters will fit."))
        word.value=excerpt(word.value)
      }
      const doc=set.docs[set.index]
      if(!doc.layers.some(l=>l.key==="type")&&doc.layers.length===18){
        word.value=""
        return say(t("Remove a layer on the glass to make space for lettering."))
      }
      const lettering=doc.layers.find(l=>l.key==="type")
      if(lettering&&word.value.trim())Object.assign(lettering,{text:word.value.trim(),wrap:true})
      else if(lettering)doc.layers.splice(doc.layers.indexOf(lettering),1)
      else if(word.value.trim())set.docs[set.index]=inscription(doc,word.value,.91)
      const type=set.docs[set.index].layers.find(l=>l.key==="type")
      if(type)fitWords(type,"bookmark",press().source(type),originalWidth)
      update()
    }
    const place=btn(t("Use current print"),()=>{
      if(!glass().layers.length)return say(t("The glass is empty."))
      const trial=structuredClone(glass().size==="bookmark"?glass():resized(glass(),"bookmark"))
      const number=set.index+1
      const question=language==="ja"?"しおり "+number+" を差し替えますか？":
        language==="ko"?number+"번 책갈피를 교체할까요?":t("Replace bookmark ")+number+(zh()?"？":"?")
      const preview=show(question,"cut")
      const pair=el("div","","pair")
      pair.append(makePreview(set.docs[set.index],540),makePreview(trial,540))
      preview.append(pair,el("p",t("Current strip on the left, new crop on the right. Other bookmarks stay in place.")),
        row(btn(t("Replace strip"),()=>{set.docs[set.index]=trial;edition()},"primary"),btn(t("Cancel"),edition)))
    })
    const edit=btn(t("Edit strip on glass"),()=>{
      load(set.docs[set.index])
      say(t("Return to Fieldbook → Sets and use the current print to replace this strip."),5500)
    })
    const inks=choices(Object.fromEntries(Object.entries(tones).map(([k,t])=>[k,t.name])),current.toner||"blue",t("Bookmark finish"))
    inks.onchange=()=>{set.docs[set.index].toner=inks.value;update()}
    const edge=choices(edges,current.frame||"plain","Bookmark border")
    edge.onchange=()=>{set.docs[set.index].frame=edge.value;update()}
    const pair=el("div","","mix-tools")
    pair.append(inks,edge)
    const match=btn(t("Repeat the finish and border"),()=>{
      for(const doc of set.docs){doc.toner=inks.value;doc.frame=edge.value}
      update()
      say(t("The three bookmarks now share one finish."))
    })
    controls.append(stamp,exposure,marker(t("Ink finish")+" / "+t("Border")),pair,row(match),marker(t("Lettering")),word,row(place,edit))
    const layout=el("div","","set-layout")
    layout.append(group,controls)
    update()
    const paper=choices({a4:t("A4 · 210 × 297 mm"),letter:t("US Letter · 8.5 × 11 in")},set.paper,t("Sheet size"))
    paper.onchange=()=>{set.paper=paper.value}
    const save=btn(t("Save set"),async()=>{
      if(!set.docs.every(canWrite))return say(t("This set needs editable storage and access to its photos."))
      lock(true)
      try{
        await saveEdition(set.title,set.docs,press().photos,set.paper)
        say(t("Saved in Fieldbook → Sets. Saving again makes a new copy."))
      }catch{say(t("Check saved sets before retrying."))}
      finally{lock(false)}
    })
    const tools=row(btn(t("Print sheet"),sheet,"primary"))
    if(set.docs.every(canWrite))tools.append(save)
    tools.append(btn(t("All sets"),sets))
    const stock=el("div","","set-stock")
    stock.append(marker(t("Print stock")),paper,tools)
    view.append(marker(t("Edition title")),name,layout,stock,el("p",t("Select a strip to edit. Save the set, including any photos, before switching sets or leaving.")))
  }
  function sheet(){
    const {docs,paper}=editing,format=papers[paper]
    const desk=show(t(format.name)+t(" print sheet"),"sheet")
    const proof=el("div","","proof print-page")
    proof.append(printSheet(press(),docs,format))
    const {card:view}=spread(desk,proof,t("Three bookmarks   /   2 × 8 in"))
    view.append(marker(t("Trim at the marks")),el("p",format.w+" × "+format.h+" px · 300 ppi","facts"),
      el("p",t("Print at 100% on ")+t(format.name)+t(" paper. Check that the bar measures one inch, then cut along the outside marks. Each strip is 2 × 8 inches.")))
    let url
    async function output(download){
      lock(true)
      say(t("Preparing the full sheet…"),0)
      try{
        if(!url)url=await printPNG(printSheet(press(),docs,format,true),format)
        if(download){
          const result=await cove.media.export({name:"Sunprint-"+paper+"-trio.png",dataUrl:url})
          say(result.downloaded?t("PNG export started."):t("Export canceled."))
        }else{
          const image=el("img")
          image.alt=t("Three printable bookmarks");image.src=url
          await image.decode()
          proof.replaceChildren(image)
          say(t("Full PNG ready. Right-click or hold the sheet to save where supported."))
        }
      }catch{say(t("Could not output this sheet. Check file access and try again."))}
      finally{lock(false)}
    }
    const tools=row(btn(t("Open sheet PNG"),()=>output(false),"primary"),magnify(proof,btn))
    if(supports("media.export"))tools.append(btn(t("Export sheet"),()=>output(true)))
    tools.append(btn(t("Back to set"),edition))
    view.append(tools)
  }
  return {
    open:()=>glass().study?catalog():navs[lastSection](), compose, sets,
    keepPhotos:()=>editing?.docs||[],
    receive:ctx=>{if(canRead())return inbox.receive(ctx)},
    reviewAnswer(text){
      const reply=chatProposal(text)
      if(!reply)return false
      const preview=plan=>review(plan,()=>compose("",plan.size),t("Chat proposal"))
      if(reply.plan){preview(reply.plan);return true}
      const view=show(t("Chat proposal"),"ai")
      if(reply.missing){
        view.append(el("p",t("Choose a replacement for each unknown plant before previewing.")))
        const previewButton=btn(t("Preview layout"),()=>{
          preview(reply.resolve(picks.map(select=>select.value)))
        },"primary")
        previewButton.disabled=true
        const picks=reply.missing.map(({index,name})=>{
          const label=el("label",(index+1)+" · "+name)
          const picker=choices({"":"Choose a plant",...specimens},"",label.textContent)
          picker.onchange=()=>previewButton.disabled=picks.some(select=>!select.value)
          label.append(picker)
          view.append(label)
          return picker
        })
        view.append(previewButton)
      }else{
        const message=el("p",t("This layout is incomplete or unsupported. Edit the reply or start with a local sketch."))
        message.setAttribute("role","alert")
        const source=el("textarea")
        source.rows=6;source.value=text;source.maxLength=12000
        source.setAttribute("aria-label",t("Chat proposal"))
        const retry=btn(t("Preview layout"),()=>{
          const updated=chatProposal(source.value)
          if(updated?.plan)return preview(updated.plan)
          if(updated?.missing)return this.reviewAnswer(source.value)
          say(message.textContent)
          source.focus()
        },"primary")
        view.append(message,source,retry)
      }
      view.append(row(btn(t("Local sketches"),()=>compose()),btn(t("Cancel"),close)))
      return true
    },
    studyStatus(doc){
      const task=challenge(doc.study,doc)
      if(!task)return null
      return task.done?t("Study complete · Save this print to keep the day."):t("Today’s study · Keep ")+task.stem+". "+task.instruction
    }
  }
}
