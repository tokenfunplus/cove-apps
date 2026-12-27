import {displayKind} from "./journal.js"
import {t,setLanguage,languagePicker} from "./language.js"

const element = selector => document.querySelector(selector)
const card = element("#card")
const back = element(".back")
const openButton = element("#open")
const language = element("[data-action=toggle-language]")
const statusLine = element("#status")
const picture = element(".picture img")
const locales = ["en","zh-CN","ja","ko"]
let pages = []
let position = 0
let transfer = false
let message = ["Opening the postcard…","正在打开明信片…","ポストカードを開いています…","엽서를 여는 중…"]
let pickedLanguage = false

// Keep the saved title, notes, captions and journey names exactly as attached.
function readPages(snapshot) {
  if (!Array.isArray(snapshot?.items)) return []
  return snapshot.items.flatMap((item, index) => {
    if (typeof item?.content !== "string" || !item.content.trim()) return []
    const [place,caption,date,...body] = item.content.split(/\r?\n/)
    const kind = /^Page type · (Memory|Plan|Example|Notes)$/.exec(body[0])?.[1]
    if (kind) body.shift()
    const detail = typeof item.detail === "string" && item.detail.trim() ? item.detail : date || ""
    // Only the saved, matching type suffix carries locale information.
    // Never infer a language from a traveler's own text.
    const type = kind && {kind:kind.toLowerCase()}
    const savedLocale = type && locales.find(code=>detail.endsWith(" · "+displayKind(type,code)))
    const art = typeof item.thumbnail === "string" && /^data:image\/(?:png|webp);base64,/i.test(item.thumbnail)
    return [{index,place,caption,detail,type,savedLocale,story:body.join("\n"),image:art?item.thumbnail:null}]
  })
}

function status(...labels) {
  message = labels
  renderStatus()
}

function renderStatus() {
  statusLine.textContent = message.length?t(...message):""
}

function textSide() {
  const page = pages[position]
  let detail = page.detail
  // Localize only the type suffix supplied by pages.list, even on an older card.
  if (page.savedLocale) detail = detail.slice(0,-displayKind(page.type,page.savedLocale).length)+displayKind(page.type)
  document.querySelectorAll(".detail").forEach(el => el.textContent = detail)
  element("#story").textContent = page.story || t("No travel note on this page.","这一页还没有游记。","このページにはまだ旅の記録がありません。","이 페이지에는 아직 여행 기록이 없어요.")
}

function flipLabel() {
  element("#flip").textContent = card.classList.contains("turned")
    ? t("See picture","看插画","絵を見る","그림 보기") : t("Read note","读游记","旅の記録を読む","여행기 읽기")
}

function translate() {
  document.title = t("Paper Miles postcards","Paper Miles 旅行明信片","Paper Miles 旅のポストカード","Paper Miles 여행 엽서")
  updateLanguage()
  card.setAttribute("aria-label",t("Saved postcard","已保存的明信片","保存したポストカード","저장한 엽서"))
  back.setAttribute("aria-label",t("Travel note","游记","旅の記録","여행기"))
  element("nav").setAttribute("aria-label",t("Postcard controls","明信片操作","ポストカードの操作","엽서 넘기기"))
  element("#prev").setAttribute("aria-label",t("Previous postcard","上一张明信片","前のポストカード","이전 엽서"))
  element("#next").setAttribute("aria-label",t("Next postcard","下一张明信片","次のポストカード","다음 엽서"))
  openButton.textContent = transfer?t("Review as a new page →","预览为新书页 →","新しいページでプレビュー →","새 페이지로 미리 보기 →"):t("Open App","打开应用","アプリを開く","앱 열기")
  flipLabel()
  renderStatus()
}

const updateLanguage = languagePicker(language,code=>{
  pickedLanguage=true
  setLanguage(code)
  translate()
  if (pages.length) {
    const top = back.scrollTop
    textSide()
    back.scrollTop = top
  }
})

function showPage(offset = 0) {
  position = (position + offset + pages.length) % pages.length
  const page = pages[position]
  element("#place").textContent = element("#title").textContent = page.place
  element("#caption").textContent = element("#line").textContent = page.caption || ""
  textSide()
  back.scrollTop = 0
  picture.hidden = !page.image
  if (page.image) picture.src = page.image
  else picture.removeAttribute("src")
  element("#position").textContent = `${position + 1} / ${pages.length}`
  status()
}

picture.onerror = () => { picture.hidden = true }
element("#prev").onclick = () => showPage(-1)
element("#next").onclick = () => showPage(1)
element("#flip").onclick = () => {
  const reading = card.classList.toggle("turned")
  element(".front").inert = reading
  back.inert = !reading
  flipLabel()
  if (reading) back.focus({preventScroll:true})
}

card.addEventListener("keydown", event => {
  if (pages.length < 2 || event.altKey || event.metaKey || event.ctrlKey) return
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault()
    showPage(event.key === "ArrowRight" ? 1 : -1)
  }
})

openButton.onclick = async () => {
  openButton.disabled = true
  status()
  try {
    const result = transfer
      ? await cove.ui.openPanelWithDraft(JSON.stringify({ index: pages[position].index }))
      : await cove.ui.openPanel()
    if (!result?.ok) status("The panel did not open. Try again.","面板未能打开，请重试。","パネルが開きませんでした。もう一度お試しください。","패널이 열리지 않았어요. 다시 시도해 주세요.")
  } catch {
    status("Could not open Paper Miles. The saved postcard is still here.","无法打开 Paper Miles。明信片仍保存在这里。","Paper Miles を開けませんでした。ポストカードはここに保存されています。","Paper Miles를 열지 못했어요. 저장한 엽서는 여기에 그대로 있어요.")
  } finally {
    openButton.disabled = false
  }
}

async function start() {
  translate()
  await cove.ready
  let lastHeight
  if (cove.supports("ui.setInlineHeight")) {
    new ResizeObserver(([entry]) => {
      const height = Math.min(600, Math.max(120, Math.ceil(entry.target.getBoundingClientRect().height)))
      if (height === lastHeight) return
      lastHeight = height
      cove.ui.setInlineHeight(height).catch(() => {})
    }).observe(element("main"))
  }
  function refresh(context) {
    if (!pages.length) {
      pages = readPages(context.snapshot)
      if (!pages.length) {
        status("No saved postcards in this selection.","所选内容里没有明信片。","選択した内容にポストカードはありません。","선택한 항목에 저장된 엽서가 없어요.")
        return
      }
      if(!pickedLanguage)setLanguage(pages[0].savedLocale||"en")
      showPage()
      element("#pager").hidden = pages.length === 1
      card.hidden = false
    }
    transfer = cove.supports("ui.openPanelWithDraft")
    openButton.hidden = !transfer && !cove.supports("ui.openPanel")
    translate()
  }
  refresh(cove.ui.getContext())
  cove.ui.onContextChange(refresh)
}

start().catch(() => {
  status("Could not load the postcard. Reopen the saved selection.","无法载入明信片。请重新打开已保存的内容。","ポストカードを読み込めませんでした。保存した内容をもう一度開いてください。","엽서를 불러오지 못했어요. 저장한 항목을 다시 열어 주세요.")
})
