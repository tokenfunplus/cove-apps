import {t,languages} from "./locale.js"
// The same code-point budget applies to a frozen card, a live proof and a sheet.
export function excerpt(value){
  return Array.from(value.replace(/\r/g,"").trim().split("\n").slice(0,3).join("\n")).slice(0,96).join("")
}
export function complete(value){
  const text=value.trim()
  return !!text&&text===excerpt(text)
}
// Line wrapping changes the imprint only. Preserve the exact editable text and
// never split a grapheme between two lines of a dedication.
export function linesFor(text){
  const lines=text.split("\n")
  const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null
  while(lines.length<3){
    const rows=lines.map(s=>segmenter?Array.from(segmenter.segment(s),part=>part.segment):Array.from(s))
    const width=Math.max(...rows.map(r=>r.length))
    if(width<=32)break
    const i=rows.findIndex(r=>r.length===width),line=rows[i]
    const ideal=Math.round(width/Math.min(4-lines.length,Math.ceil(width/32)))
    let cut=ideal
    for(let d=0;d<7;d++){
      const edge=[ideal+d,ideal-d].find(j=>/\s/.test(line[j]||""))
      if(edge!==undefined){cut=edge+1;break}
    }
    lines.splice(i,1,line.slice(0,cut).join(""),line.slice(cut).join(""))
  }
  return lines
}
export function savedWords(item){
  const lines=item?.content?.split("\n")||[]
  const marks=[...new Set(Object.keys(languages).map(code=>t("Inscription — ",code)))]
  const mark=line=>marks.find(m=>line.startsWith(m))
  const at=lines.findIndex((line,i)=>i>0&&mark(line))
  if(at<0)return ""
  const words=[lines[at].slice(mark(lines[at]).length)]
  for(const line of lines.slice(at+1,at+3)){
    if(mark(line))break
    words.push(line)
  }
  return excerpt(words.join("\n"))
}
