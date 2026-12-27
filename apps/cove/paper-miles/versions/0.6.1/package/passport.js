import {trails,stamp} from "./fieldcraft.js"
import {mission,todayQuest,progressOf,quests} from "./atlas.js"
import {day,pad,today} from "./journal.js"
import {t} from "./language.js"

export const activity={
  get photo(){return t("Take a photo","拍张照片")},
  get write(){return t("Write a note","写段文字")},
  get either(){return t("Write or photograph","写几句或拍照")}
}
export function passportUI({db,make,body,foot,modal,btn,helper,editable,keep,begin,visit,place,library}) {
  const earned=progressOf(db.pages)
  const completed=scene=>quests.filter(q=>q.scene===scene && earned.has(q.id)).length
  const pinned=mission(db.head.pinned)
  const daily=todayQuest(today())
  const themes=Object.entries(trails)
  const progressLabel=n=>t(n+" of 5 prompts","已完成 "+n+" / 5 项","お題 "+n+" / 5 完了","주제 5개 중 "+n+"개 완료")
  function ticket(q,eyebrow,record=null) {
    const card=make("section",null,"rail-ticket")
    const trail=trails[q.scene]
    card.style.setProperty("--tone",trail.color)
    const face=make("div",null,"ticket-face")
    face.append(make("span",eyebrow,"ticket-cap"),make("h3",q.title))
    const note=record?[record.place,day(record.visited)].join("  ·  "):q.prompt
    face.append(make("p",note))
    if(record && record.caption) face.append(make("em",record.caption))
    const stub=make("div",null,"ticket-stub")
    stub.append(stamp(q.scene,true),make("b",trail.name),make("span","PM "+pad(quests.indexOf(q)+1)))
    card.append(face,stub)
    return card
  }
  function actions(q) {
    const row=make("div",null,"quest-actions")
    if(editable) {
      row.append(btn(earned.has(q.id)?t("Try again","再写一篇"):t("Start prompt","开始探索"),()=>begin(q),"pen","primary"))
      const active=pinned?.id===q.id
      row.append(btn(active?t("Unpin","取消置顶"):t("Keep for later","留待下次"),()=>keep(active?"":q.id),null,"secondary"))
    }
    for(const page of earned.get(q.id)||[]) row.append(btn(page.place,()=>visit(page),"book","secondary"))
    return row
  }
  function home(q=pinned||daily) {
    modal(t("Daily prompts","每日探索"))
    const count=themes.filter(([scene])=>completed(scene)).length
    const label=(q.id===pinned?.id?t("Pinned","已置顶"):q===daily?t("Today","今日"):t("Field note","旅途随记"))+" · "+activity[q.mode]
    body.append(ticket(q,label),actions(q))
    const strip=make("div",null,"bar")
    strip.append(make("h3",t("Prompt postmarks","探索邮戳")),make("span",count+" / "+themes.length+t(" collected"," 枚已收集","枚獲得","개 수집"),"helper"))
    const grid=make("div",null,"stamp-grid")
    for(const [scene,info] of themes) {
      const n=completed(scene)
      const button=btn("",()=>trail(scene),null,"stamp-cell")
      button.setAttribute("aria-label",info.name+" · "+progressLabel(n))
      button.append(stamp(scene,n>0),make("b",info.name),make("small",n===5?t("Complete","全部完成"):n+" / 5"))
      grid.append(button)
    }
    body.append(strip,grid,helper(t("Each design has five prompts. Save a memory to earn its postmark. Arrival stamps live in Passport under My visits.","每款邮戳都有五项探索。选一项，保存一段真实回忆，就能收集这枚邮戳。想盖到访章，请打开旅行护照里的“我的足迹”。")))
    let next=quests[(quests.indexOf(q)+1)%quests.length]
    const remaining=quests.filter(one=>one.id!==q.id && !earned.has(one.id))
    if(remaining.length) next=remaining.find(one=>quests.indexOf(one)>quests.indexOf(q)) || remaining[0]
    foot.append(btn(t("Journeys","我的旅程"),library,"book"))
    if(q!==daily) foot.append(btn(t("Today","今日"),()=>home(daily)))
    foot.append(btn(t("Another prompt","换一项"),()=>home(next),"next","secondary"))
  }
  function trail(scene) {
    const info=trails[scene]
    modal(info.name)
    const banner=make("div",null,"visa")
    banner.style.setProperty("--tone",info.color)
    const text=make("div")
    const n=completed(scene)
    text.append(make("span",n?t("Postmark collected","已收集邮戳"):t("Collect this postmark","收集这枚邮戳"),"ticket-cap"),make("h3",progressLabel(n)),helper(t("Try these anywhere, today or from your own memories.","无论身在何处，都可以记录今天，也可以翻出往日的回忆。")))
    banner.append(stamp(scene,n>0),text)
    body.append(banner)
    for(const q of quests.filter(one=>one.scene===scene)) {
      const entry=make("section",null,"quest")
      entry.append(make("span",pad(q.number)+"  /  "+activity[q.mode]+(earned.has(q.id)?t("  ·  Kept","  ·  已记录"):""),"ticket-cap"),make("h3",q.title),make("p",q.prompt),actions(q))
      body.append(entry)
    }
    foot.append(btn(t("All postmarks","全部邮戳"),()=>home(),"back","secondary"))
  }
  function celebrate(page) {
    const q=mission(page.quest)
    if(!q) return
    modal(t("Memory stamped","回忆已盖戳"))
    const n=completed(q.scene)
    body.append(ticket(q,t("Kept ","记录于 ","記録日 · ","기록일 · ")+day(page.collected),page),make("h3",trails[q.scene].name+"  ·  "+t(n+" of 5","已完成 "+n+" / 5 项",n+" / 5 完了",n+" / 5 완료")),helper(q.prompt))
    const next=quests.find(one=>one.scene===q.scene && !earned.has(one.id))
    if(next && editable) body.append(btn(t("Keep next prompt · ","留待下次 · ")+next.title,()=>keep(next.id),"plus","secondary"))
    foot.append(btn(t("Daily prompts","每日探索"),()=>home()),btn(t("Place stamp","去盖章"),()=>place(page),"passport"),btn(t("Read page","读这一页"),()=>visit(page),"book","primary"))
  }
  return {home,trail,celebrate}
}
