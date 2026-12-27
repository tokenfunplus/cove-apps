import {languageButton} from "./language.js"
import {languages} from "./locale.js"
import {t,localizeStatic,setLanguage,zh} from "./locale.js"
import {complete,savedWords,linesFor} from "./words.js"
// Translate only the stock and exposure fields made by this app.
// Third-party snapshot text and the saved title remain verbatim.
function facts(text=""){
  for(const key of ["Sheet","Square","Bookmark","4 × 6 photo","6 × 4 photo"]){
    for(const locale of Object.keys(languages)){
      const prefix=t(key,locale)+" · "
      if(!text.startsWith(prefix))continue
      const lines=text.slice(prefix.length).split("\n")
      if(!/^\d+ × \d+ px$/.test(lines[0])||lines.length!==2||!lines[1].startsWith(t("Exposure ",locale)))continue
      return t(key)+" · "+lines[0]+"\n"+t("Exposure ")+lines[1].slice(t("Exposure ",locale).length)
    }
  }
  return text
}
const $=selector=>document.querySelector(selector)
const translate=localizeStatic($("main"))
const status=message=>$("[role=status]").textContent=t(message)
try {
  await cove.ready
  const snapshot=structuredClone(cove.ui.getContext().snapshot??{})
  const items=snapshot.items?.filter(r=>typeof r?.content==="string")||[]
  const originals=items.map(savedWords)
  const drafts=originals.slice()
  const input=$("textarea")
  let current=0,pending=false
  function changed(){
    const words=drafts[current]||""
    const long=words.trim()&&!complete(words)
    $("#words-count").textContent=Array.from(words.trim()).length+" / 96   ·   "+words.trim().split("\n").length+t(" / 3 lines")
    $("#words-count").classList.toggle("invalid",!!long)
    input.setAttribute("aria-invalid",!!long)
    $("#carry").disabled=pending||!complete(words)
    $("#reset").hidden=originals[current]===words
    $("#trial").hidden=$("#reset").hidden||!complete(words)
    $("#trial").textContent=linesFor(words.trim()).join("\n")
    status(long?"Keep it to three lines and 96 characters.":"")
  }
  function render(){
    const item=items[current]
    if(!item){
      $("label").hidden=true
      $("#facts").textContent=snapshot.text||t("No print in this selection.")
      return
    }
    $("h2").textContent=item.label
    $("#facts").textContent=facts(item.detail||"")
    const valid=/^data:image\/(webp|png);base64,/.test(item.thumbnail)
    $("img").hidden=!valid
    if(valid)$("img").src=item.thumbnail
    input.value=drafts[current]
    $("nav").hidden=items.length<2
    $("nav span").textContent=(current+1)+" / "+items.length
    $("#previous").disabled=!current
    $("#next").disabled=current===items.length-1
    $("#carry").hidden=!cove.supports("ui.openPanelWithDraft")
    changed()
  }
  function locale(code){
    setLanguage(code)
    translate()
    document.title=t("Sunprint proofs")

    render()
  }
  locale(Object.keys(languages).find(code=>items.some(item=>item.detail?.includes("\n"+t("Exposure ",code))))||"en")
  languageButton($("#language"),locale)
  $("#previous").onclick=()=>{if(current>0){current--;render()}}
  $("#next").onclick=()=>{if(current<items.length-1){current++;render()}}
  input.oninput=()=>{drafts[current]=input.value;changed()}
  $("#reset").onclick=()=>{drafts[current]=originals[current];render();input.focus()}
  $("#carry").onclick=async()=>{
    if(pending||!complete(drafts[current]))return
    pending=true
    $("#carry").disabled=true
    try{
      const {ok}=await cove.ui.openPanelWithDraft(JSON.stringify({version:1,record:current,words:drafts[current].trim()}))
      if(!ok)throw Error()
      status("Draft opened for review.")
    }catch{status("Could not open the panel. The wording is still here.")}
    finally{pending=false;$("#carry").disabled=!complete(drafts[current])}
  }
  if(cove.supports("ui.setInlineHeight")){
    let last=0
    new ResizeObserver(()=>{
      const size=Math.min(600,Math.ceil($("main").getBoundingClientRect().height))
      if(size!==last){last=size;cove.ui.setInlineHeight(size).catch(()=>{})}
    }).observe($("main"))
  }
}catch{status("Reopen this print to try again.")}
