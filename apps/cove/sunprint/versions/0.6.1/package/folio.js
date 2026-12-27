import {t,zh,language} from "./locale.js"
// Each task has a place in the physical portfolio. Names are separate from user titles.
const desks={
  recipes:["Darkroom","Print recipes","clasp"],
  lettering:["Letterpress","Inscription","pen"],
  proof:["Darkroom","Final proof","clasp"],
  export:["Print room","Finished artwork","shears"],
  photo:["Darkroom","Contact negative","clasp"],
  archive:["Print room","Private collection","lens"],
  draft:["Correspondence","Chat draft","pen"],
  delivery:["Correspondence","From the web","shears"],
  cut:["Print room","Cutting table","shears"],
  test:["Darkroom","Exposure trials","clasp"],
  layers:["Glass frame","Layer order","clasp"],
  gather:["Herbarium","Field walks","lens"],
  bouquet:["Herbarium","Collected stems","twine"],
  study:["Fieldbook","Study plate","pen"],
  set:["Print room","Edition of three","twine"],
  sheet:["Print room","Cutting guide","shears"],
  book:["Botanical notes","Fieldbook","pen"],
  drawer:["Specimens","Botanical collection","lens"],
  guide:["Sunprint","Studio notes","twine"],
  ai:["Composition","Design brief","pen"],
  danger:["Collection","Review removal","wax"]
}

export function openFolio(kind){
  const [room,station,prop]=desks[kind]||desks.study
  const box=document.getElementById("box")
  box.dataset.desk=kind
  document.getElementById("imprint").textContent=t(room)+"   /   "+t(station)
  document.getElementById("ornament").className=prop
}

export function spread(view,picture,caption){
  const board=document.createElement("figure")
  const card=document.createElement("div")
  const mat=document.createElement("div")
  const label=document.createElement("figcaption")
  board.className="board"
  card.className="work-slip"
  mat.className="plate-mat"
  label.textContent=caption
  mat.append(picture)
  board.append(mat,label)
  const pair=document.createElement("div")
  pair.className="spread"
  pair.append(board,card)
  view.append(pair)
  return {card,board,label}
}

export function marker(text){
  const label=document.createElement("div")
  label.textContent=text
  label.className="engraved"
  return label
}

// Zoom the actual output raster. The viewport can be panned with arrows or touch.
export function magnify(picture,button){
  const frame=document.createElement("div")
  frame.className="loupe-window"
  picture.replaceWith(frame)
  frame.append(picture)
  const toggle=button(t("Inspect detail"),()=>{
    const active=frame.classList.toggle("zoomed")
    toggle.setAttribute("aria-pressed",active)
    toggle.textContent=active?t("Fit print"):t("Inspect detail")
    frame.tabIndex=active?0:-1
    if(active){
      frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2
      frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2
      frame.focus({preventScroll:true})
    }
  },"loupe")
  let anchor
  frame.onpointerdown=e=>{
    if(!frame.classList.contains("zoomed")||e.pointerType!=="mouse"||e.button!==0)return
    anchor={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop}
    frame.setPointerCapture(e.pointerId)
    e.preventDefault()
    frame.focus({preventScroll:true})
  }
  frame.onpointermove=e=>{
    if(!anchor||!frame.hasPointerCapture(e.pointerId))return
    frame.scrollLeft=anchor.left+anchor.x-e.clientX
    frame.scrollTop=anchor.top+anchor.y-e.clientY
  }
  frame.onlostpointercapture=()=>{anchor=null}
  frame.setAttribute("role","group")
  frame.setAttribute("aria-label",t("Output preview. Zoom in and use the arrow keys to pan."))
  toggle.setAttribute("aria-pressed","false")
  return toggle
}
