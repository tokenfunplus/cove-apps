import {t,languages} from "./locale.js"
import {walks} from "./walks.js"
import {specimens,surface} from "./specimens.js"
import {layer} from "./press.js"

export function choices(options,value,name){
  const select=document.createElement("select")
  for(const [key,title] of Object.entries(options))select.add(new Option(t(title),key))
  select.value=value
  select.setAttribute("aria-label",t(name))
  return select
}

const opening=["tulip","monstera","sunflower","fern","gingko","lantern","lavender","clover","rose","buttercup","hearts","honesty"]
const keys=[...new Set([...opening,...walks.flatMap(w=>w.keys)])]
export const namesFor=key=>[...new Set([key,...Object.keys(languages).map(code=>t(specimens[key],code).toLowerCase())])]
export function filterPlants(walk,value){
  const pool=walk==="all"?keys:walks[Number(walk)]?.keys||[]
  const words=value.trim().toLowerCase().split(/\s+/u)
  return pool.filter(key=>words.every(word=>namesFor(key).some(label=>label.includes(word))))
}
export function inventory({el,btn,view,press,select,album,state={}}){
  const grid=el("div","","grid specimens")
  const bar=el("div","","plant-bar")
  const search=el("input")
  search.type="search"
  search.setAttribute("aria-label",t("Search plants"))
  search.placeholder=t("Try tulip or oak")
  search.value=state.query||""
  const opts={all:"All walks"}
  for(const [i,w] of walks.entries())opts["w"+i]=w.name
  const walk=choices(opts,state.walk||"all","Botanical walk")
  const filter=album?choices({all:"All specimens",new:"Unprinted",saved:"In Prints"},state.filter||"all","Specimen filter"):null
  const chips=el("div","","bank")
  const tally=el("span","","tally")
  tally.setAttribute("aria-live","polite")
  const line=el("div","","plant-line")
  const clear=btn(t("Clear filters"),()=>{
    search.value="";walk.value="all"
    if(filter)filter.value="all"
    for(const control of [walk,filter])control?.dispatchEvent(new Event("change"))
    search.focus()
  })
  let proof=!!state.proof,limit=state.limit||12
  for(const [show,label] of [[false,"Specimens"],[true,"Impressions"]]){
    const b=btn(t(label),()=>{proof=show;draw()})
    chips.append(b)
  }
  const more=btn(t("More plants"),()=>{
    const i=grid.children.length
    limit+=12;draw()
    grid.children[i]?.focus({preventScroll:true})
    grid.children[i]?.scrollIntoView({block:"nearest"})
  })
  bar.append(search,walk)
  if(filter){bar.classList.add("album-controls");bar.append(filter)}
  line.append(chips,tally,clear)
  view.append(bar,line,grid,more)
  function draw(){
    Object.assign(state,{query:search.value,walk:walk.value,limit,filter:filter?.value,proof})
    const found=filterPlants(walk.value.replace(/^w/,""),search.value).filter(key=>{
      if(!filter||filter.value==="all")return true
      return filter.value==="saved"?album.has(key):!album.has(key)
    })
    const visible=found.slice(0,limit)
    tally.textContent=visible.length+" / "+found.length
    more.hidden=found.length<=limit
    clear.hidden=!search.value&&walk.value==="all"&&(!filter||filter.value==="all")
    chips.children[0].setAttribute("aria-pressed",!proof)
    chips.children[1].setAttribute("aria-pressed",proof)
    grid.classList.toggle("impressions",proof)
    grid.replaceChildren()
    for(const key of visible){
      const name=t(specimens[key])
      const b=btn("",()=>select(key))
      b.dataset.plant=key
      b.setAttribute("aria-label",name)
      const img=press.plants[key]
      const k=265/Math.max(img.width,img.height)
      if(proof){
        const w=Math.min(.88,.84*img.width/img.height)
        b.append(press.rinse({time:270,size:"square",layers:[layer(key,.5,.5,w)]},255))
      }else{
        const c=surface(img.width*k,img.height*k)
        c.drawImage(img,0,0,c.canvas.width,c.canvas.height)
        b.append(c.canvas)
      }
      b.append(el("span",name))
      if(album){
        const n=album.get(key)
        b.append(el("small",n?"✓ "+n+t(" kept"):t("Unprinted")))
        b.classList.toggle("stamped",!!n)
      }
      grid.append(b)
    }
    if(!found.length)grid.append(el("p",filter?.value==="saved"&&!album.size?t("Save your first print to start the album."):t("No matches. Try a different plant or walk.")))
  }
  search.oninput=walk.onchange=()=>{limit=12;draw()}
  if(filter)filter.onchange=walk.onchange
  search.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==="Enter"){e.preventDefault();grid.querySelector("button")?.focus()}
    if(e.key==="Escape"&&search.value){e.preventDefault();search.value="";draw()}
  }
  draw()
}
