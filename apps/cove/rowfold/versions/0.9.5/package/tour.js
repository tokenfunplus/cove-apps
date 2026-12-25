import { t, zh } from "./locale.js";

// A local rehearsal. No pairing code or website access is used by the scene.
const books = [
  ["The Atlas of Trees", "£11.00", "forest"],
  ["Quiet Cities", "£9.75", "city"],
  ["Tide Pools", "£12.50", "sea"]
];
const order = books.map((_,i)=>i).sort((a,b)=>Number(books[a][1].slice(1))-Number(books[b][1].slice(1)));
const copy = (en,cn) => zh() ? cn : en;
const stages = [
  ["Open Extensions","打开扩展菜单","Click the puzzle piece in the sample browser. You can practice without connecting Chrome.","点模拟浏览器上的拼图图标。练习时不用连接真实浏览器。"],
  ["Choose Ask Cove","选择 Ask Cove","Click Ask Cove in the menu to open the side panel for this tab.","点菜单里的 Ask Cove，为当前标签页打开侧栏。"],
  ["Find Rowfold","打开成列","Choose Rowfold in Apps. In Chrome, click Pick from page and confirm the site.","点击下方 Apps → Rowfold。在真实侧栏里再点「点选网页」，确认网站。"],
  ["Pick a title","点一个书名","Select any book title. Rowfold finds the same field in every book.","点任意一本书的书名，看看其他两本会发生什么。"],
  ["Add a price","再点一个价格","Three titles matched. Select one price to fill the column.","3 个书名都已匹配。点一个价格，填满整列。"],
  ["Compare prices","试试双向定位","Select a row to find its book, or select a book to find its row.","点表格里的行找到对应的书，也可以反过来点封面定位表格。"]
];
function node(tag,cls,text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
export function guide({ get, onComplete, openPractice }) {
  const panel = get("tour"), trigger = get("tour-open");
  const catalog = get("tour-rows"), sheet = get("tour-sheet");
  const demo = get("tour-demo"), help = get("tour-help");
  const puzzle = get("tour-extension");
  const inExtension = () => document.body.dataset.surface === "panel" && !cove.supports("ui.reviewContext");
  const live = () => cove.supports("browser.requestSession");
  const canPair = () => cove.supports("ui.openChromeSetup");
  let step = 0, selected = 0, firstUse = false, returnFocus, path = 0;
  function select(index) {
    selected = index;
    for (const group of [catalog,sheet]) {
      for (const button of group.querySelectorAll("[data-book]")) {
        button.setAttribute("aria-pressed",String(Number(button.dataset.book)===selected));
      }
    }
  }
  function advance(next, index=selected) {
    selected = index;
    step = next;
    render();
    const target = [puzzle,get("tour-ask"),get("tour-select"),catalog.querySelector("button"),
      catalog.children[index].querySelector("button"),sheet.querySelector("button")][step];
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"nearest"});
  }
  function render() {
    const result = step===5;
    const picking = step===3 || step===4;
    const [name,cn,body,zhBody] = stages[step];
    get("tour-title").textContent = copy(name,cn);
    get("tour-note").textContent = step===2 && !live() ?
      copy("Choose Rowfold to practice. If Chrome has no Pick from page button, select text and right-click Ask Cove.", "点下方 Rowfold 练习点选。实际使用时若没有「从网页选取」，可选中文字并右键点击 Ask Cove。") : copy(body,zhBody);
    get("tour-finish").hidden = !result;
    get("tour-finish").textContent = live() ?
      copy("On a real page, enable Save source links before sending to return to a book later.", "实际采集时，发送前打开「保存来源链接」，以后就能点书名回到原页。") :
      copy("For selected text, choose Use in Mini App → Include page link → Rowfold. This keeps the page address only.", "选中文字后，在 Ask Cove 点「发送到小应用」→「附上网页链接」→ Rowfold。这样会保留页面地址，不含行位置。");
    get("tour-dismiss").textContent = t(firstUse && !result ? "Skip guide" : "Close guide");
    get("tour-label").textContent = (step<2 ? copy("Practice","模拟操作") : step===2 ? "Ask Cove" : "Rowfold") +
      "   /   0"+Math.max(1,step-1);
    demo.dataset.step = step;
    for (const [i,el] of [...get("tour-meter").children].entries()) el.classList.toggle("filled",i<=step-2 || !i);
    puzzle.setAttribute("aria-expanded",String(step===1));
    puzzle.setAttribute("aria-label",step ? t("Extensions") : t("Start here") + " · " + t("Extensions"));
    get("tour-popup").hidden = step!==1;
    get("tour-select").hidden = step!==2;
    get("tour-use").hidden = !result;
    get("tour-replay").hidden = !step;
    get("tour-rewind").hidden = !step;
    const pair = get("tour-pair");
    pair.textContent = live() ? copy("Back to live picking","回到真实采集") :
      inExtension() ? copy("Return to Ask Cove","回到 Ask Cove") :
      canPair() ? copy("Connect my Chrome ↗","连接我的 Chrome ↗") : copy("How to connect Chrome","如何连接 Chrome");
    catalog.replaceChildren();
    sheet.replaceChildren();
    sheet.hidden = step<3;
    for (const [i,[title,price,art]] of books.entries()) {
      const book=node(result?"button":"div","book");
      const cover=node("div","cover "+art);
      cover.setAttribute("aria-hidden","true");
      cover.append(node("strong","",title),node("i"),node("small","","FOLIO   /   0"+(i+1)));
      book.append(cover);
      if (result) {
        book.dataset.book = i;
        book.onclick = ()=>select(i);
      }
      for (const [j,value] of [title,price].entries()) {
        const active = picking && j===step-3;
        const cell = node(active?"button":"span",j?"cost":"book-title",value);
        if (active) cell.onclick = () => advance(step+1,i);
        book.append(cell);
      }
      catalog.append(book);
    }
    if (step>=3) for (const i of (result ? order : [0,1,2])) {
      const row = node(result?"button":"div","sheet-line");
      row.append(node("span","",step>=4 ? books[i][0] : ""),node("b","",result ? books[i][1] : ""));
      if (result) {
        row.dataset.book = i;
        row.onclick = ()=>select(i);
      }
      sheet.append(row);
    }
    if (result) select(selected);
  }
  function open(initial = false) {
    firstUse = initial;
    returnFocus = initial ? trigger : document.activeElement;
    step = inExtension() ? 3 : 0;
    help.hidden = true;
    render();
    panel.hidden = false;
    trigger.setAttribute("aria-expanded","true");
    if (!initial) (step===0 ? puzzle : catalog.querySelector("button")).focus({preventScroll:true});
    panel.scrollIntoView({block:"start"});
  }
  function close(focus = true) {
    if (panel.hidden) return;
    panel.hidden = true;
    trigger.setAttribute("aria-expanded","false");
    if (firstUse) onComplete();
    firstUse = false;
    if (focus) (returnFocus?.isConnected && returnFocus.offsetWidth ? returnFocus : trigger).focus();
  }
  function showPath(index) {
    const route = ["My apps","Cove Chat","Settings","General","Chrome extension","Create pairing code"];
    const hints = [
      ["Choose My apps at the top left of the standalone window.","在独立窗口左上角点 My apps。"],
      ["Use the back link at the top left of My apps.","在应用列表左上角点 Cove Chat。"],
      ["Choose Settings in the Cove Chat sidebar.","在 Cove Chat 侧栏打开 Settings。"],
      ["Select General. You can skip model setup.","选择 General。无需配置模型。"],
      ["Choose Chrome extension to jump to pairing.","点击 Chrome extension 跳到配对区域。"],
      ["Create the code in Cove. Paste it into Ask Cove within five minutes and click Connect.","在 Cove 创建配对码，5 分钟内粘贴到 Ask Cove 并点 Connect。"]
    ];
    path=index;
    help.hidden=false;
    const list = get("help-path");
    list.replaceChildren(...route.map((name,i)=>{
      const button = node("button","",name);
      button.setAttribute("aria-pressed",String(index===i));
      button.onclick=()=>{showPath(i);list.children[i].focus();};
      return button;
    }));
    get("help-note").textContent = copy(...hints[index]);
  }
  trigger.onclick = () => panel.hidden ? open() : close();
  puzzle.onclick=()=>advance(step===1?0:1);
  get("tour-ask").onclick=()=>advance(2);
  get("tour-select").onclick=()=>advance(3);
  get("tour-dismiss").onclick=()=>close();
  get("tour-replay").onclick=()=>advance(0,0);
  get("tour-rewind").onclick=()=>advance(Math.max(0,step-1));
  get("tour-pair").onclick=async()=>{
    if (inExtension()) {
      close(false);
      (live() && !get("web-pick").hidden && get("library").hidden ? get("web-pick") : trigger).focus();
      return;
    }
    if (canPair()) {
      try { if ((await cove.ui.openChromeSetup()).ok) return; } catch { /* Keep the manual route available. */ }
    }
    showPath(0);
    get("help-heading").focus();
    help.scrollIntoView({block:"nearest"});
  };
  get("help-close").onclick=()=>{help.hidden=true;get("tour-pair").focus();};
  get("tour-paste").onclick=()=>{
    close(false);
    if (get("intake").hidden) get("import").click();
    get("paste").focus();
  };
  get("tour-use").onclick=()=>openPractice({
    headers:[t("Book"),t("Price")],rows:books.map(([name,price])=>[name,price]),sources:books.map(()=>t("Sample"))
  },()=>close(false));
  document.addEventListener("keydown",event=>{
    if (event.key!=="Escape" || event.isComposing || panel.hidden || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    if (!help.hidden) get("help-close").click();
    else if (step===1) advance(0);
    else close();
  });
  return {open,close,refresh(){ if (!panel.hidden) {render(); if (!help.hidden) showPath(path);} }};
}
