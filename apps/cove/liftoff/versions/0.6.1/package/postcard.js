import {dateLabel, progress} from "./clock.js"
import {missions} from "./missions.js"

function text(g, value, y, size, face, color, maxWidth) {
  g.fillStyle = color
  g.font = face.replace("SIZE",size+"px")
  g.fillText(value,1056,y,maxWidth)
}

function titleLines(g, title) {
  const lines = [""]
  g.font = "bold italic 57px Georgia, serif"
  const words = title.split(/(\s+)/)
  const parts = words.flatMap(s => g.measureText(s).width > 607 ? Array.from(s) : [s])
  for (const word of parts) {
    if (g.measureText(lines.at(-1)+word).width > 607 && lines.at(-1).trim()) lines.push("")
    lines[lines.length-1] += word
  }
  return lines.map(line=>line.trim()).filter(Boolean)
}

// Freeze the dial and the scene together. The private journal is never drawn.
export function postcard(canvas, scene, m, target, now) {
  const g = canvas.getContext("2d")
  const p = progress(target,now)
  const theme = missions[m.theme]
  const cream = g.createLinearGradient(0,0,1440,800)
  cream.addColorStop(0,"#fff1ce")
  cream.addColorStop(.57,"#ffe8c6")
  cream.addColorStop(1,"#e9bf8f")
  g.fillStyle = cream
  g.fillRect(0,0,1440,800)
  g.save()
  g.scale(.8,.8)
  scene.paintCard(g,theme.hue)
  g.restore()
  g.fillStyle = cream
  g.fillRect(641,0,20,800)
  g.strokeStyle = "#a97146"
  g.lineWidth = 3
  g.setLineDash([10,11])
  g.beginPath()
  g.moveTo(657,0)
  g.lineTo(657,800)
  g.stroke()
  g.textAlign = "center"
  g.textBaseline = "middle"
  const serif = "bold italic SIZE Georgia, serif"
  const sans = "bold SIZE sans-serif"
  const ink = "#442412", orange = "#a7330c"
  text(g,"✦   " + theme.name.toUpperCase().split("").join(" ") + "   ✦",77,24,sans,orange,590)

  const title = titleLines(g,m.title)
  const lineHeight = Math.min(64,158/title.length)
  for (let i=0;i<title.length;i++) text(g,title[i],184+(i-(title.length-1)/2)*lineHeight,lineHeight*.92,serif,ink,627)
  const rim = g.createLinearGradient(0,292,0,562)
  ;["#fff9ea","#a87653","#e7d8c3","#4a2813","#f4dac2"].forEach((c,i)=>rim.addColorStop(i/4,c))
  function box(x,y,w,h,r,fill) {
    g.beginPath()
    g.roundRect(x,y,w,h,r)
    g.fillStyle = fill
    g.fill()
  }
  box(707,287,697,282,51,rim)
  box(716,296,679,264,42,"#241a13")
  const paper = g.createLinearGradient(0,316,0,491)
  paper.addColorStop(0,"#241f1c")
  paper.addColorStop(.52,"#392f28")
  paper.addColorStop(1,"#211b15")
  p.values.forEach((v,i)=>{
    const x = 744+i*215
    box(x-5,315,202,184,17,"#0d0806")
    box(x,320,192,174,12,paper)
    g.fillStyle = "#ffe4bb"
    g.font = "140px Impact, sans-serif"
    g.fillText(v,x+96,418,166)
    box(x,405,192,4,0,"#090603")
    g.fillStyle = "#f7d5a5"
    g.font = "bold 28px sans-serif"
    g.fillText(p.units[i],x+96,528)
  })
  text(g,p.label,630,43,serif,orange,605)
  text(g,dateLabel(target),699,34,sans,ink,610)
  text(g,m.zone.replaceAll("_"," "),743,25,sans,"#714421",606)
}
