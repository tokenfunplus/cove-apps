import {uiLocales} from "./ui-locales.js"
import {stopById} from "./routes.js"
import {stamp,trails} from "./fieldcraft.js"

const ticketTypes = new Map([
  ["收藏","favorites"],
  ["回顾旅程","recap"],
  ["核对聊天草稿","draft"],
  ["分享回忆","share"],
  ["分享计划","share"],
  ["纪念页","print"],
  ["旅行照片","photos"],
  ["导入行程或笔记","notes"],
  ["核对书页","review"],
  ["核对网页摘录","review"],
  ["核对 Cove 内容","review"],
  ["Favorites","favorites"],["Journey recap","recap"],["Review Chat draft","draft"],
  ["Daily prompts","postmarks"],["Memory stamped","postmarks"],
  ["每日探索","postmarks"],["回忆已盖戳","postmarks"],
  ["Share a memory","share"],["Share a plan","share"],
  ["Keepsake page","print"],["Travel photos","photos"],
  ["From itinerary or notes","notes"],["Review pages","review"],
  ["Review browser clipping","review"],["Review from Cove","review"]
])

for(const [key,type] of [...ticketTypes]){
  for(const heading of uiLocales[key]??[])ticketTypes.set(heading,type)
}

// This printed stub belongs to the heading, outside the scrolling list of actions.
export function slip({sheet,make,pic,path,page,title}) {
  const trail=Object.keys(trails).find(id=>trails[id].name===title)
  const scene=trail || page?.scene || "shore"
  sheet.dataset.slip=trail?"trail":ticketTypes.get(title)||"contents"
  const stub=make("div",null,"slip-decoration")
  stub.setAttribute("aria-hidden","true")
  const print=pic(scene==="shore"?"art/shelf.webp":path(scene))
  stub.append(print,stamp(scene))
  sheet.querySelector(".sheethead").append(stub)
}

export function dressEntry(row,scene) {
  const print=document.createElement("img")
  print.alt=""
  const update=()=>{
    const id=Object.hasOwn(trails,scene.value)||stopById.has(scene.value)?scene.value:"shore"
    print.src=id==="shore"?"art/shelf.webp":"art/"+id+".webp"
  }
  scene.addEventListener("change",update)
  update()
  row.firstElementChild.append(print)
}
