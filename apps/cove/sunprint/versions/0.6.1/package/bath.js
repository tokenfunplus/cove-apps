import {t,zh,language} from "./locale.js"
import {clock,tones,bound} from "./press.js"
import {surface} from "./specimens.js"

export function bath({el,button,press,root,exit,load,glass,proof}){
  let doc, stage, amount, wash, original, final, tray, action, frame, wet
  const reduce=matchMedia("(prefers-reduced-motion: reduce)")
  function enter(){
    doc=structuredClone(glass())
    doc.toner=doc.toner||"blue"
    stage="test"
    root.className="bath"
    build()
  }
  function build(){
    cancelAnimationFrame(frame)
    root.replaceChildren()
    root.dataset.step=stage
    const exitBtn=button(t("‹  Press"),exit,"bath-exit")
    exitBtn.setAttribute("aria-label",t("Back to press"))
    tray=el("div","","tray")
    action=el("div","","wash-ticket")
    const heading={test:t("Test bath"),float:t("First light"),rinse:t("Wash the print"),lift:t("Lift the print"),dry:t("Drying line")}
    const kicker={test:t("I  /  Exposure"),float:t("II  /  Develop"),rinse:t("II  /  Develop"),lift:t("III  /  Rinse"),dry:t("IV  /  Finish")}
    action.append(el("small",kicker[stage]),el("h2",heading[stage]))
    root.append(tray,action,exitBtn)
    if(stage==="test"){
      const description=el("p",t("Choose a strip to set the exposure. Each shows the same design in a different light."))
      const samples=el("div","","wet-strips")
      const start=bound(doc.time-120,30,510)
      const options=[start,bound(doc.time,start+15,start+225),start+240]
      if(doc.time===30||doc.time===750)options[1]=start+120
      for(const [i,seconds] of options.entries()){
        const b=button("",()=>{
          doc.time=seconds
          for(const sibling of samples.children)sibling.setAttribute("aria-pressed",sibling===b)
          chosen.textContent=t("Exposure  ·  ")+clock(doc.time)
        },"wet-sample")
        b.setAttribute("aria-pressed",doc.time===seconds)
        b.setAttribute("aria-label",t("Choose ")+clock(seconds))
        const developed=press.rinse({...doc,time:seconds},850)
        const c=surface(230,740)
        const ratio=Math.max(740/developed.height,230/developed.width)
        c.drawImage(developed,(230-developed.width*ratio)/2,(740-developed.height*ratio)/2,developed.width*ratio,740)
        b.append(c.canvas,el("span",clock(seconds)))
        samples.append(b)
      }
      tray.append(samples)
      const chosen=el("strong",t("Exposure  ·  ")+clock(doc.time))
      action.append(description,chosen,button(t("Float print"),()=>{stage="float";build()},"wash-go"))
    }else if(stage==="dry"){
      const print=el("div","","dry-print")
      const colours=el("div","","toners")
      const details=el("strong")
      const develop=()=>{
        print.replaceChildren(press.rinse(doc,1280))
        for(const b of colours.children)b.setAttribute("aria-pressed",b.dataset.tone===doc.toner)
        details.textContent=t(tones[doc.toner].name)+"  ·  "+clock(doc.time)
      }
      for(const [key,ink] of Object.entries(tones)){
        const option=button("",()=>{doc.toner=key;develop()})
        option.setAttribute("aria-label",t(ink.name));option.title=t(ink.name)
        option.dataset.tone=key
        option.style.setProperty("--dye","rgb("+ink.ink.join(",")+")")
        colours.append(option)
      }
      tray.append(print)
      if(doc.size==="landscape")print.classList.add("wide")
      develop()
      action.append(el("p",t("Try a finish on the dry print.")),colours,details,
        button(t("Proof & save"),()=>{load(doc);proof()},"wash-go"),
        button(t("Apply to glass"),()=>load(doc),"book-link"))
    }else{
      const developed=press.rinse(doc,1150)
      const image=surface(developed.width,developed.height,true)
      image.drawImage(developed,0,0)
      final=image.getImageData(0,0,developed.width,developed.height)
      original=image.createImageData(developed.width,developed.height)
      for(let i=0;i<original.data.length;i+=4){
        const lum=final.data[i+1]
        original.data[i]=lum*.56+58
        original.data[i+1]=lum*.54+78
        original.data[i+2]=lum*.36+37
        original.data[i+3]=255
      }
      wash=image
      amount=0
      image.putImageData(original,0,0)
      wet=el("div","","soaking")
      wet.append(image.canvas)
      tray.append(wet)
      const progress=el("progress")
      progress.max=100;progress.value=0;progress.setAttribute("aria-label",t("Wash progress"))
      const percent=el("strong",t("0% washed"))
      percent.setAttribute("aria-live","polite")
      const hint=el("p",t("Swirl the water across the paper or use Agitate to release the blue."))
      const stir=button(t("Agitate"),()=>advance(20),"wash-go")
      const lift=button(t("Hang to dry"),()=>{stage="dry";build()},"wash-go")
      lift.hidden=true
      action.append(hint,progress,percent,stir,lift)
      let lastX,lastY,motion=0
      tray.onpointerdown=e=>{
        if(!e.isPrimary||amount>=100)return
        lastX=e.clientX;lastY=e.clientY
        tray.setPointerCapture(e.pointerId)
        ripple(e)
      }
      tray.onpointermove=e=>{
        if(!tray.hasPointerCapture(e.pointerId)||amount>=100)return
        const delta=Math.hypot(e.clientX-lastX,e.clientY-lastY)
        motion+=100*delta/(tray.clientWidth*2.4)
        lastX=e.clientX;lastY=e.clientY
        if(motion>=2){
          advance(Math.floor(motion))
          motion%=1
          if(tray.querySelectorAll("i").length<7)ripple(e)
        }
      }
      function advance(increment){
        amount=Math.min(100,amount+increment)
        stage=amount===100?"lift":"rinse"
        root.dataset.step=stage
        action.querySelector("h2").textContent=heading[stage]
        action.querySelector("small").textContent=kicker[stage]
        progress.value=amount
        percent.textContent=amount+t("% washed")
        if(amount===100){
          hint.textContent=t("The water runs clear. Lift the print to compare finishes.")
          stir.hidden=true;lift.hidden=false
          lift.focus({preventScroll:true})
        }
        cancelAnimationFrame(frame)
        frame=requestAnimationFrame(developing)
      }
    }
    if(stage!=="test"){
      action.append(button(t("Reset bath"),enter,"book-link"))
      action.querySelector(".wash-go").focus({preventScroll:true})
    }
  }
  function ripple(e){
    if(reduce.matches)return
    const rect=tray.getBoundingClientRect()
    const ring=el("i","","ripple")
    ring.style.left=(e.clientX-rect.x)+"px";ring.style.top=(e.clientY-rect.y)+"px"
    tray.append(ring)
    ring.addEventListener("animationend",()=>ring.remove(),{once:true})
  }
  function developing(){
    if(!wet?.isConnected)return
    const out=wash.createImageData(final.width,final.height)
    const t=amount/100, wave=4*t*(1-t)
    for(let y=0,i=0;y<out.height;y++){
      const line=t+.28*wave*Math.sin(7*y/out.height+t*3)
      for(let x=0;x<out.width;x++,i+=4){
        const w=bound(line+.17*wave*Math.sin(8*x/out.width+4*y/out.height),0,1)
        for(let j=0;j<3;j++)out.data[i+j]=original.data[i+j]*(1-w)+final.data[i+j]*w
        out.data[i+3]=255
      }
    }
    wash.putImageData(out,0,0)
    if(!reduce.matches)wet.style.transform="rotate("+(-3+5*t+Math.sin(t*24)*2)+"deg)"
  }
  return enter
}
