import {uiLocales} from "./ui-locales.js"

const languages=[["en","English","EN"],["zh-CN","简体中文","中"],["ja","日本語","日"],["ko","한국어","한"]]
let code="en"
export function setLanguage(next){
  code=languages.find(([key])=>key===next)?.[0]??"en"
  if(typeof document!=="undefined")document.documentElement.lang=code
}
export const locale=()=>code
export const zh=()=>code==="zh-CN"
export function t(english,chinese,japanese,korean){
  if(code==="en")return english
  if(zh())return chinese
  const index=code==="ja"?0:1
  return (index===0?japanese:korean)??uiLocales[english]?.[index]??english
}

// The same picker serves the book, panel and read-only postcard.
export function languagePicker(button,onChange){
  const update=()=>{
    const [,name,short]=languages.find(([key])=>key===code)
    button.lang=code
    button.textContent=short+" ▾"
    button.setAttribute("aria-label",t("Language","语言","言語","언어")+" · "+name)
    button.setAttribute("aria-haspopup","dialog")
    button.title=languages.map(([,label])=>label).join(" · ")
  }
  button.onclick=()=>{
    if(button.hasAttribute("aria-busy")||document.querySelector("dialog[open]"))return
    const sheet=document.createElement("dialog")
    sheet.id="lang-sheet"
    const label=t("Language","语言","言語","언어")
    sheet.setAttribute("aria-label",label)
    const head=document.createElement("div")
    head.className="lang-head"
    const close=document.createElement("button")
    close.textContent="×"
    close.setAttribute("aria-label",t("Close","关闭","閉じる","닫기"))
    close.onclick=()=>sheet.close()
    head.append(label,close)
    sheet.append(head)
    for(const [key,name,short] of languages){
      const entry=document.createElement("button")
      entry.dataset.locale=key
      entry.lang=key
      entry.setAttribute("aria-pressed",String(code===key))
      entry.setAttribute("aria-label",name)
      const mark=document.createElement("span")
      mark.textContent=short
      entry.append(mark,name)
      entry.onclick=()=>{
        sheet.close()
        if(key!==code)onChange(key)
      }
      sheet.append(entry)
    }
    sheet.onkeydown=e=>{
      e.stopPropagation()
      const i=languages.findIndex(([key])=>key===e.target.dataset.locale)
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        e.preventDefault()
        sheet.querySelectorAll("[data-locale]")[(i+(e.key==="ArrowDown"?1:3))%4].focus()
      }
    }
    sheet.onclose=()=>{sheet.remove();button.focus({preventScroll:true})}
    sheet.onclick=e=>{if(e.target===sheet){
      const r=sheet.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()
    }}
    document.body.append(sheet)
    sheet.showModal()
    sheet.querySelector("[aria-pressed=true]").focus()
  }
  update()
  return update
}

// Capture the static control captions once, before any personal data is rendered.
export function labelControls(root){
  const labels={
    "Opening Paper Miles…":"正在打开 Paper Miles……","Review from Cove":"核对 Cove 内容","Retry browser receipt":"重试浏览器回执","Changes available · Reload":"有新修改 · 重新载入",
    "Journeys":"旅程","Book":"绘本","Explore map":"探索地图","Map":"地图","Stamp passport":"在护照上盖章","Passport":"护照","Pages":"目录","Favorite":"收藏","Edit page":"编辑游记","Edit":"编辑","Share and export":"分享与导出","Share":"分享","Expand panel":"展开侧栏","Travel desk":"旅行书桌",
    "Paper Miles journeys":"Paper Miles 旅程","Open photos":"查看照片","Read memory":"阅读回忆","Plan":"计划","Pull to read memory":"拉开纸签，阅读游记","PULL":"拉开","Add memory":"添加回忆","Previous page":"上一页","Previous page (Left arrow)":"上一页（左方向键）","Next page":"下一页","Next page (Right arrow)":"下一页（右方向键）","All pages":"所有书页","Daily prompts":"每日探索","Tuck away":"收起","Close":"关闭"
  }
  const update=[]
  for(const el of root.querySelectorAll("button,[aria-label],button span,button b,#boot,#planTag")){
    for(const attr of ["title","aria-label"]){
      const value=el.getAttribute(attr)
      if(Object.hasOwn(labels,value))update.push(()=>el.setAttribute(attr,t(value,labels[value])))
    }
    for(const node of el.childNodes){
      if(node.nodeType!==3)continue
      const value=node.data.trim()
      if(Object.hasOwn(labels,value))update.push(()=>node.data=t(value,labels[value]))
    }
  }
  return ()=>{ for(const apply of update)apply() }
}
