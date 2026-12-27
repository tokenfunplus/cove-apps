import {newNames} from "./additions.js"
import {border} from "./styles.js"
import {t} from "./locale.js"
import {linesFor} from "./words.js"
import { decode, herbarium, surface, specimens } from "./specimens.js"

export const tones={
  blue:{name:"Prussian blue",ink:[4,38,77],highlight:[0,0,0]},
  teal:{name:"Sea glass",ink:[8,75,78],highlight:[-4,7,7]},
  violet:{name:"Iris",ink:[56,38,86],highlight:[4,1,12]},
  tea:{name:"Black tea",ink:[83,44,23],highlight:[8,2,-13]},
  moss:{name:"Verdigris",ink:[34,75,47],highlight:[3,6,-10]},
  slate:{name:"Slate blue",ink:[55,81,106],highlight:[-5,1,9]},
  copper:{name:"Copper",ink:[131,57,33],highlight:[10,3,-11]},
  plum:{name:"Damson",ink:[85,21,58],highlight:[7,-1,0]}
}
export const formats = {
  sheet: {name:"Sheet", w:2376, h:2160, dpi:360},
  bookmark: {name:"Bookmark", w:600, h:2400, dpi:300},
  portrait: {name:"4 × 6 photo", w:1600, h:2400, dpi:400},
  landscape: {name:"6 × 4 photo", w:2400, h:1600, dpi:400},
  square: {name:"Square", w:2200, h:2200, dpi:400}
}
export const clock = seconds => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2,"0")).join(":")
export const bound = (n,min,max) => Math.min(max,Math.max(min,n))
export const layer = (key,x=.5,y=.5,w=.45,angle=0) => ({key,x,y,w,angle,flip:false})
export function firstPair(){
  return [
    {size:"sheet", title:t("Woodland lace"),autoTitle:true, time:270, layers:[layer("fern",.52,.496,.93),layer("lace",.48,.695,.625)]},
    {size:"bookmark", title:t("Wild parsley"),autoTitle:true, time:270, layers:[layer("umbels",.51,.541,.97)]}
  ]
}
export const subject = l => specimens[l.key] || (l.key==="type" ? "Lettering" : "Photograph")
// Only the example papers and newly cleared stock have automatic titles.
// Older saved prints and hand-named plans keep their exact original words.
export function followSubjects(doc) {
  if(!doc.autoTitle)return
  const subjects=[...new Set(doc.layers.filter(l=>l.key!=="type").map(l=>l.key))]
  const example=firstPair().find(p=>p.layers.length===subjects.length&&p.layers.every(l=>subjects.includes(l.key)))
  const names=subjects.slice(0,2).map(key=>key==="photo"?t("Photo study"):t(subject({key})))
  doc.title=example?.title||names.join(" & ")||(doc.layers.length?t("Lettering"):t("Untitled"))
}
export function isExample(doc) {
  return firstPair().some(p=>JSON.stringify(p)===JSON.stringify(doc))
}
export function openPrint(pair,print) {
  // Reuse the matching sample slot, without displacing another working print.
  if(pair[0].size!==print.size&&pair[1].size===print.size&&isExample(pair[1]))pair.reverse()
  pair[0]=print
}
export function resized(doc, size) {
  const ratio = s => formats[s].w/formats[s].h
  const k = ratio(doc.size)/ratio(size)
  const scale = Math.sqrt(k)
  return {...doc,size,layers: doc.layers.map(l=>({...l,w:bound(l.w*scale,.045,6),
    x:bound(.5+(l.x-.5)*scale,.07,.93),y:bound(.5+(l.y-.5)/scale,.07,.93)}))}
}

// Keep the first impression on the coated area. Manual transforms stay unrestricted.
export function fitWords(l,size,source,target=l.w){
  const {w,h}=formats[size]
  const angle=l.angle*Math.PI/180
  const sin=Math.abs(Math.sin(angle)),cos=Math.abs(Math.cos(angle))
  const ratio=source.height/source.width
  const horizontal=2*(Math.min(l.x,1-l.x)-.055)
  const vertical=2*(Math.min(l.y,1-l.y)-.055)*h/w
  if(horizontal>0&&vertical>0)l.w=Math.min(target,horizontal/(cos+ratio*sin),vertical/(sin+ratio*cos))
  return l
}

export async function studio() {
  const [plants,grain,stock,brush] = await Promise.all([herbarium(),...["pigment.jpg","cotton.jpg","brush.png"].map(f=>decode("assets/"+f))])
  const photos = new Map()
  const masks = new Map(), negatives = new Map()
  const words = new Map()
  function source(l, raw=false) {
    if (l.key==="type") {
      const f = l.text+"|"+l.font+"|"+!!l.wrap
      if(!words.has(f)) {
        const face = l.font==="italic" ? "italic 118px Georgia,serif" : l.font==="sans" ? "110px system-ui" : "120px Palatino,Georgia,serif"
        const c=surface(32,32)
        c.font=face
        const lines=l.wrap?linesFor(l.text):l.text.split("\n")
        const width=Math.max(90,...lines.map(s=>c.measureText(s).width+44))
        const scale=Math.min(1,3000/width)
        c.canvas.width=Math.ceil(scale*width);c.canvas.height=Math.ceil(scale*(lines.length*151+20))
        c.scale(scale,scale); c.font=face; c.fillStyle="#655133"; c.textAlign="center"
        lines.forEach((s,i)=>c.fillText(s,width/2,128+i*151))
        if(words.size>=16) words.delete(words.keys().next().value)
        words.set(f,c.canvas)
      }
      return words.get(f)
    }
    if(!raw&&Object.hasOwn(newNames,l.key)){
      // Let variations in plant density survive exposure instead of producing solid paper cutouts.
      if(!negatives.has(l.key)){
        const img=plants[l.key],ctx=surface(img.width,img.height,true)
        ctx.drawImage(img,0,0)
        const image=ctx.getImageData(0,0,img.width,img.height),p=image.data
        for(let i=0;i<p.length;i+=4){
          const light=(.24*p[i]+.61*p[i+1]+.15*p[i+2])/255
          p[i+3]*=bound(1.09-.42*light,.71,1)
        }
        ctx.putImageData(image,0,0)
        negatives.set(l.key,ctx.canvas)
      }
      return negatives.get(l.key)
    }
    if(l.key!=="photo") return plants[l.key]
    const img=photos.get(l.asset).img
    if(raw) return img
    const id = l.asset+"|"+l.mode+"|"+l.contrast
    if(!masks.has(id)) {
      const c=surface(img.width,img.height,true)
      c.drawImage(img,0,0)
      const data=c.getImageData(0,0,img.width,img.height)
      const p=data.data
      for(let i=0; i<p.length; i+=4) {
        const lum=(.2126*p[i]+.7152*p[i+1]+.0722*p[i+2])/255
        const tone=l.mode==="negative"?1-lum:lum
        const v=l.mode==="silhouette"?1:l.mode==="stencil"?(lum < l.contrast/200 ? 1 : 0):bound(.5+(tone-.5)*l.contrast/100,0,1)
        p[i+3]*=v
      }
      c.putImageData(data,0,0)
      if(masks.size>=3) masks.delete(masks.keys().next().value)
      masks.set(id,c.canvas)
    }
    return masks.get(id)
  }
  function place(ctx,l,raw) {
    const img=source(l,raw)
    const {width:w,height:h}=ctx.canvas
    const a=w*l.w, b=a*img.height/img.width
    ctx.save()
    ctx.translate(l.x*w,l.y*h)
    ctx.rotate(l.angle*Math.PI/180)
    if(l.flip) ctx.scale(-1,1)
    if(l.key==="type"&&l.reserve){
      ctx.save()
      ctx.shadowColor="transparent"
      if(!raw)ctx.globalCompositeOperation="destination-out"
      ctx.fillStyle="#eee0c4"
      ctx.fillRect(-a*.53,-b*.57,a*1.06,b*1.14)
      ctx.restore()
    }
    ctx.drawImage(img,-a/2,-b/2,a,b)
    ctx.restore()
  }
  function hit(doc,x,y) {
    const probe=surface(11,11,true)
    const {w,h}=formats[doc.size]
    probe.scale(880,880)
    for(let i=doc.layers.length-1;i>=0;i--) {
      const l=doc.layers[i], img=source(l,true)
      const a=l.angle*Math.PI/180, dx=x-l.x,dy=(y-l.y)*h/w
      const X=(dx*Math.cos(a)+dy*Math.sin(a))*(l.flip?-1:1)
      const Y=dy*Math.cos(a)-dx*Math.sin(a), height=l.w*img.height/img.width
      if(Math.abs(X)>l.w/2+.01||Math.abs(Y)>height/2+.01) continue
      if(l.key==="type")return i
      probe.clearRect(0,0,1,1)
      probe.drawImage(img,-X-l.w/2+.006,-Y-height/2+.006,l.w,height)
      if(probe.getImageData(0,0,11,11).data.some((n,j)=>j%4===3&&n>30)) return i
    }
    return -1
  }
  function canvasFor(doc,max) {
    const {w,h}=formats[doc.size]
    const k=Math.min(1,max/Math.max(w,h))
    return surface(w*k,h*k,true)
  }
  // Keep the coating for the active press in memory while a plant is moving.
  let cached
  function coating(doc,max) {
    if(cached?.size===doc.size && cached.max===max) return cached
    const c=canvasFor(doc,max)
    const {width:w,height:h}=c.canvas
    function pattern(texture) {
      const k=Math.max(w,h)/1470
      c.save();c.scale(k,k)
      c.fillStyle=c.createPattern(texture,"repeat");c.fillRect(0,0,w/k+1,h/k+1)
      c.restore()
      return c.getImageData(0,0,w,h).data
    }
    const paper=pattern(stock),blue=pattern(grain)
    c.clearRect(0,0,w,h)
    const extra=doc.size==="bookmark"?w*.028:0
    c.drawImage(brush,-extra,doc.size==="bookmark"?-h*.013:0,w+extra*2,h)
    const edge=c.getImageData(0,0,w,h).data
    const mix={size:doc.size,max,paper,blue,edge}
    if(max>=860&&max<2000) cached=mix
    return mix
  }
  function before(doc,max=1260) {
    const c=canvasFor(doc,max), {width:w,height:h}=c.canvas
    const {paper}=coating(doc,max)
    const img=c.createImageData(w,h), p=img.data
    for(let i=0;i<p.length;i+=4) {
      p[i]=paper[i]-17; p[i+1]=paper[i+1]-9; p[i+2]=paper[i+2]-24; p[i+3]=255
    }
    c.putImageData(img,0,0)
    for(const l of doc.layers){
      c.shadowColor="#4d380a80"
      c.shadowOffsetX=-w*.004;c.shadowOffsetY=w*.005;c.shadowBlur=w*.008
      place(c,l,true)
    }
    return c.canvas
  }
  function rinse(doc,max=1260) {
    const c=canvasFor(doc,max), {width:w,height:h}=c.canvas
    const {paper,blue,edge:brushEdge}=coating(doc,max)
    const edge=border(c,doc.frame)||brushEdge
    if(edge!==brushEdge)c.clearRect(0,0,w,h)
    for(const l of doc.layers) place(c,l,false)
    const data=c.getImageData(0,0,w,h),p=data.data
    // Convert remaining light through the contact mask into a dye density.
    const tone=tones[doc.toner]||tones.blue
    const [r,g,b]=tone.ink, [hr,hg,hb]=tone.highlight
    const t=doc.time/270
    const density=Math.min(1,(1-Math.exp(-t*2.85))/.942)
    const extra=Math.max(0,Math.log(t))
    const depth=1-extra*.34
    const lut=Float32Array.from({length:256},(_,i)=>1-Math.pow(i/255,Math.pow(t,.52))*(.919-extra*.16))
    for(let i=0;i<p.length;i+=4){
      const d=density*lut[p[i+3]]*(edge[i+3]/255)
      const open=1-d
      const shade=(paper[i+1]-221)*.22
      p[i]=(paper[i]*.967+hr)*open+(blue[i]+shade+1+r-4)*d*depth
      p[i+1]=(paper[i+1]+hg)*open+(blue[i+1]+shade+g-38)*d*depth
      p[i+2]=(paper[i+2]*1.057+hb)*open+(blue[i+2]+shade+2+b-77)*d*depth
      p[i+3]=255
    }
    c.putImageData(data,0,0)
    return c.canvas
  }
  return {plants,before,rinse,source,hit,photos}
}
