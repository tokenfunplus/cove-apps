import {t} from "./locale.js"
import {edges,mixes} from "./styles.js"
import {spread,marker} from "./folio.js"
import {clock,tones} from "./press.js"
import {choices} from "./catalog.js"

// Nothing is committed until the reader applies a proof. The gallery always uses the current layers.
export function recipes({el,btn,show,press,original,apply,row}){
  const host=show(t("Print recipes"),"recipes")
  const proof=el("div","","proof")
  const {card,board,label}=spread(host,proof,"")
  const nav=el("div","","bank mix-pages")
  const grid=el("div","","mix-grid")
  const tools=el("div","","mix-tools")
  const print={...original}
  const tone=choices(Object.fromEntries(Object.entries(tones).map(([k,v])=>[k,v.name])),print.toner||"blue","Finish")
  const frame=choices(edges,print.frame||"plain","Border")
  const time=el("input")
  time.type="range";time.min=30;time.max=750;time.step=15;time.value=print.time
  time.setAttribute("aria-label",t("Exposure"))
  const caption=marker("")
  let active=-1,page=0
  function render(){
    print.time=+time.value;print.toner=tone.value;print.frame=frame.value
    caption.textContent=t("Exposure · ")+clock(print.time)
    proof.replaceChildren(press.rinse(print,720))
    label.textContent=(active>=0?t(mixes[active][0]):active===-1?t("Original"):t("Custom"))+"   /   "+t(tones[print.toner].name)
    for(const option of grid.children)option.setAttribute("aria-pressed",+option.dataset.mix===active)
  }
  function set(i){
    active=i
    const mix=mixes[i]
    tone.value=mix?.[2]||original.toner||"blue"
    frame.value=mix?.[3]||original.frame||"plain"
    time.value=mix?.[4]||original.time
    for(const select of [tone,frame])select.dispatchEvent(new Event("change"))
    render()
  }
  function pageOf(i){
    page=i
    for(const [n,tab] of [...nav.children].entries())tab.setAttribute("aria-pressed",page===n)
    grid.replaceChildren()
    for(let j=i*4;j<i*4+4;j++){
      const [name,,toner,frame,time]=mixes[j]
      const b=btn("",()=>set(j))
      b.dataset.mix=j
      b.setAttribute("aria-label",t(name))
      b.setAttribute("aria-pressed",active===j)
      b.append(press.rinse({...original,toner,frame,time},286),el("span",t(name)),el("small",clock(time)))
      grid.append(b)
    }
  }
  for(const [i,num] of ["I","II","III"].entries())nav.append(btn(num,()=>pageOf(i)))
  const actions=row(btn(t("Apply recipe"),()=>apply(print),"primary"),btn(t("Original"),()=>set(-1)))
  tools.append(tone,frame)
  board.append(caption,time,tools,actions)
  card.append(el("p",t("Choose a recipe to preview its finish, time and border on your print.")),nav,grid)
  tone.oninput=frame.oninput=time.oninput=()=>{active=-2;render()}
  pageOf(0)
  render()
}
