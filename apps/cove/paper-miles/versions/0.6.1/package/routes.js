import {east} from "./east.js"
import {west} from "./west.js"

const order=["jiangnan","silkroad","iceland","nile","morocco","rockies","peru","zealand"]
const regions=[
  ["Jiangnan","江南","江南","강남"],["Silk Road","丝路","シルクロード","실크로드"],
  ["Iceland","冰岛","アイスランド","아이슬란드"],["Nile","尼罗河","ナイル","나일강"],
  ["Morocco","摩洛哥","モロッコ","모로코"],["Rockies","落基山","ロッキー","로키산맥"],
  ["Peru","秘鲁","ペルー","페루"],["New Zealand","新西兰","ニュージーランド","뉴질랜드"]
]
export const routes=order.map((id,i)=>({...east.concat(west).find(r=>r.id===id),region:regions[i]}))
export const stopById=new Map(routes.flatMap(route=>route.stops.map((stop,index)=>[stop.id,{...stop,index,route}])))
export const sampleIds=["japan","europe",...order]
export const newStops=[...stopById.values()]
export const stopText=(s,n)=>[s.en[n],s.zh[n],s.ja[n],s.ko[n]]
export const stopTitles=Object.fromEntries(routes.map(route=>[route.id,route.title]))

// A stop can also be found in an itinerary pasted from Chat, in any supported language.
const key=text=>text.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").normalize("NFC").replace(/[’']/g,"")
const names=newStops.flatMap(s=>stopText(s,0).map(place=>[key(place),s.id]))
export function routeScene(text){
  const normalized=key(text)
  for(const [name,id] of names){
    if(!normalized.includes(name))continue
    if(!/^[a-z]/.test(name) || new RegExp("(^|[^a-z])"+name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![a-z])").test(normalized))return id
  }
}
