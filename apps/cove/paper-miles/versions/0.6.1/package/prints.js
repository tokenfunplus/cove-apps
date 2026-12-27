import {t} from "./language.js"
import {day,pad,displayKind} from "./journal.js"
import {mission,quests} from "./atlas.js"
import {printStamp,trails} from "./fieldcraft.js"

const asset = scene => "art/"+scene+".webp"
async function image(src) {
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = src
  await img.decode()
  return img
}
function canvas(width,height) {
  const el = document.createElement("canvas")
  el.width = width
  el.height = height
  return el.getContext("2d")
}
function crop(ctx, img, x,y,w,h) {
  const scale = Math.max(w/img.width,h/img.height)
  const sw=w/scale, sh=h/scale
  ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h)
}
export async function previewArt(scene,width=420) {
  const height=Math.round(width*2/3)
  const ctx=canvas(width,height)
  const bg=await image(asset(scene))
  crop(ctx,bg,0,0,width,height)
  if (scene==="shore") ctx.drawImage(await image(asset("engine")),width*.44,height*.35,width*.356,height*.375)
  return ctx.canvas.toDataURL("image/webp",.71)
}
export async function preparePhoto(file) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>24*1024*1024) throw Error("photo")
  const bitmap=await createImageBitmap(file)
  try {
    if (bitmap.width*bitmap.height>50000000) throw Error("size")
    const ratio=Math.min(1,1920/Math.max(bitmap.width,bitmap.height))
    const ctx=canvas(Math.max(1,Math.round(bitmap.width*ratio)),Math.max(1,Math.round(bitmap.height*ratio)))
    ctx.fillStyle="white"
    ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
    ctx.drawImage(bitmap,0,0,ctx.canvas.width,ctx.canvas.height)
    // Only re-encoded pixels go into the media library. No EXIF, path or GPS tags.
    return ctx.canvas.toDataURL("image/jpeg",.92)
  } finally { bitmap.close() }
}
export async function photoURL(id) {
  if (!cove.supports("media.get")) return null
  try { return (await cove.media.get({id}))?.dataUrl || null } catch { return null }
}

function splitLines(ctx, text, width) {
  const result=[]
  for (const para of text.split("\n")) {
    let line=""
    for (const word of para.split(/(\s+)/u)) {
      if (ctx.measureText(line+word).width>width && line) {
        result.push(line.trimEnd())
        line=""
      }
      if (ctx.measureText(word).width>width) {
        for (const ch of word) {
          if (ctx.measureText(line+ch).width>width) {
            result.push(line)
            line=""
          }
          line+=ch
        }
      } else if (line || word.trim()) line+=word
    }
    result.push(line)
  }
  return result
}

// Compose a printable page independently of the viewport and interface controls.
export async function keepsake(page,title,photos) {
  const [paper,art,...prints]=await Promise.all([image(asset("pulp")),image(asset(page.scene)),...photos.map(image)])
  const tmp=canvas(1,1)
  const titleFace=t("italic bold 79px Baskerville, Georgia, serif",'bold 76px "Songti SC", "STSong", serif')
  const captionFace=t('50px "Snell Roundhand", Georgia, serif','48px "Kaiti SC", "STKaiti", "Songti SC", serif')
  const bodyFace=t("34px Georgia, serif",'34px "Songti SC", "STSong", serif')
  tmp.font=titleFace
  const places=splitLines(tmp,page.place,1280)
  tmp.font=captionFace
  const captions=page.caption?splitLines(tmp,page.caption,1300):[]
  tmp.font=bodyFace
  const lines=page.story?splitLines(tmp,page.story,1240):[]
  const photoHeight = !prints.length?0:prints.length===1?620:400
  const q=mission(page.quest)
  const extra=q?218:0
  const top=1020
  const height=Math.min(8500,top+places.length*88+captions.length*66+photoHeight+lines.length*53+210+extra)
  const ctx=canvas(1500,height)
  ctx.fillStyle=ctx.createPattern(paper,"repeat")
  ctx.fillRect(0,0,1500,height)
  ctx.fillStyle="#fff9ed80"
  ctx.fillRect(0,0,1500,height)
  ctx.save()
  ctx.shadowColor="#45210c80"
  ctx.shadowBlur=19
  ctx.shadowOffsetY=12
  if (page.scene==="shore") {
    ctx.drawImage(art,40,21,1420,947)
    ctx.drawImage(await image(asset("engine")),666,353,506,355)
  } else {
    ctx.drawImage(art,63,49,1376,815)
    ctx.shadowBlur=0
    ctx.shadowOffsetY=0
    ctx.drawImage(await image(asset("binding")),40,21,1420,947)
  }
  ctx.restore()
  ctx.drawImage(await image(asset("crest")),57,32,260,176)
  ctx.fillStyle="#173d58"
  ctx.font=t("35px Baskerville, Georgia, serif",'35px "Songti SC", "STSong", serif')
  ctx.fillText((page.kind==="plan"?displayKind(page)+"  ·  ":"")+title,109,892,492)
  ctx.textAlign="right"
  ctx.fillText(page.visited?day(page.visited):"Paper Miles",1270,878,376)
  let y=top
  ctx.textAlign="center"
  ctx.font=titleFace
  for(const place of places) { ctx.fillText(place,750,y+36); y+=88 }
  ctx.font=captionFace
  for (const caption of captions) { ctx.fillText(caption,750,y+13); y+=66 }
  ctx.fillStyle="#c24b35"
  ctx.fillRect(678,y+4,144,4)
  y+=55
  if (prints.length) {
    const w=Math.min(930,1250/prints.length-25), h=photoHeight-86
    prints.forEach((pic,i)=>{
      ctx.save()
      ctx.translate(750+(w+25)*(i-(prints.length-1)/2),y+h/2+10)
      ctx.rotate(i%2?.029:-.024)
      ctx.shadowColor="#2f1c0866"
      ctx.shadowBlur=16
      ctx.shadowOffsetY=6
      ctx.fillStyle="#fffff7"
      ctx.fillRect(-w/2-12,-h/2-12,w+24,h+42)
      ctx.shadowColor="transparent"
      crop(ctx,pic,-w/2,-h/2,w,h)
      ctx.restore()
    })
    y+=photoHeight
  }
  ctx.textAlign="left"
  ctx.fillStyle="#352c24"
  ctx.font=bodyFace
  let clipped=false
  for (const line of lines) {
    if(y>height-142-extra) { ctx.fillText("…",130,y); clipped=true; break }
    ctx.fillText(line,130,y)
    y+=53
  }
  if(q) {
    const trail=trails[q.scene]
    ctx.save()
    ctx.strokeStyle=ctx.fillStyle=trail.color
    ctx.setLineDash([12,9])
    ctx.beginPath()
    ctx.moveTo(113,height-303)
    ctx.lineTo(1390,height-303)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.font="bold 25px monospace"
    ctx.fillText("PAPER MILES    /    "+t("TICKET ","票号 ")+pad(quests.indexOf(q)+1)+"    /    "+trail.name.toUpperCase(),130,height-236,960)
    ctx.font=t("italic bold 54px Baskerville, Georgia, serif",'bold 50px "Songti SC", serif')
    ctx.fillText(q.title,130,height-171,960)
    ctx.font=t("29px Georgia, serif",'29px "Songti SC", serif')
    ctx.fillText(t("Collected on ","收集于 ")+day(page.collected),130,height-114)
    printStamp(ctx,q.scene,1250,height-184,202)
    ctx.restore()
  }
  ctx.fillStyle="#17445a"
  ctx.fillRect(82,height-71,1336,2)
  return {dataUrl:ctx.canvas.toDataURL("image/jpeg",.93),clipped}
}

// files.save accepts up to 1 MiB of UTF-8 text on hosts without media export.
export async function illustratedDocument(dataUrl) {
  const img=await image(dataUrl)
  let width=img.width
  while(dataUrl.length>995000 && width>500) {
    width=Math.round(width*.85)
    const ctx=canvas(width,Math.round(width*img.height/img.width))
    ctx.drawImage(img,0,0,ctx.canvas.width,ctx.canvas.height)
    dataUrl=ctx.canvas.toDataURL("image/jpeg",.88)
  }
  if(dataUrl.length>995000) throw Error("print-size")
  return "!["+t("Paper Miles keepsake","Paper Miles 纪念页")+"]("+dataUrl+")\n"
}
