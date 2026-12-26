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
  ["Find Rowfold","打开成列","Choose Rowfold in Apps. In Chrome, click Pick from page and confirm the site.","点「小应用 → Rowfold」。实际使用时再点「点选网页」，确认连接网页。"],
  ["Pick a title","点一个书名","Select any book title. Rowfold finds the same field in every book.","点任意一本书的书名，看看其他两本会发生什么。"],
  ["Add a price","再点一个价格","Three titles matched. Select one price to fill the column.","3 个书名都已匹配。点一个价格，填满整列。"],
  ["Review the table","核对表格","Check all three rows. Only the practice table receives this sample. In Ask Cove, choose Review table, then Send to app.","核对三行书名和价格。这里只使用示例数据。实际采集时，点「核对表格」再点「发送到小应用」。"],
  ["Compare prices","试试双向定位","In this demo, click a row to find its book or a cover to find its row.","练习时，点表格中的行就能找到书，也可以点封面定位表格。"]
];
function node(tag,cls,text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function bookCover(title,art,i) {
  const cover=node("div","cover "+art);
  cover.setAttribute("aria-hidden","true");
  cover.append(node("strong","",title),node("i"),node("small","","FOLIO   /   0"+(i+1)));
  return cover;
}
export function guide({ get, openPractice }) {
  const panel = get("tour"), trigger = get("tour-open");
  const catalog = get("tour-rows"), sheet = get("tour-sheet");
  const demo = get("tour-demo"), dialog = get("setup");
  const send = get("tour-send");
  for (const [i,[title,price,art]] of books.entries()) {
    const item=node("div","sample-book");
    item.append(bookCover(title,art,i),node("b","",price));
    get("sample-shelf").append(item);
  }
  const puzzle = get("tour-extension");
  const inExtension = () => document.body.dataset.surface === "panel" && !cove.supports("ui.reviewContext");
  const live = () => cove.supports("browser.requestSession");
  const canPair = () => cove.supports("ui.openChromeSetup");
  let step = 0, selected = 0, returnFocus, first = 0;
  const pickTitle = 3, pickPrice = 4, review = 5, compare = 6;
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
      catalog.children[index].querySelector("button"),send,sheet.querySelector('[aria-pressed="true"]')][step];
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"nearest"});
  }
  function render() {
    const result = step===compare;
    const picking = step===pickTitle || step===pickPrice;
    const [name,cn,body,zhBody] = stages[step];
    get("tour-title").textContent = copy(name,cn);
    get("tour-note").textContent = copy(body,zhBody);
    get("tour-finish").hidden = !result;
    get("tour-finish").textContent = copy("On a connected page, use Locate to find an item. Turn on Follow page to match rows as you hover over items.", "连接网页后，点「定位」找到原商品。打开「跟随网页」，把鼠标移到商品上即可高亮表格中对应的行。");
    get("tour-dismiss").textContent = t("Close guide");
    get("tour-label").textContent = copy("Practice","模拟操作") + "   /   " + (step-first+1) + " / " + (stages.length-first);
    demo.dataset.step = step;
    get("tour-meter").replaceChildren(...stages.slice(first).map((_,i)=>node("i",i<=step-first ? "filled" : "")));
    send.hidden = step!==review;
    puzzle.disabled = step>1;
    puzzle.setAttribute("aria-expanded",String(step===1));
    puzzle.setAttribute("aria-label",step ? t("Extensions") : t("Start here") + " · " + t("Extensions"));
    get("tour-popup").hidden = step!==1;
    get("tour-select").hidden = step!==2;
    get("tour-use").hidden = !result;
    get("tour-replay").hidden = get("tour-rewind").hidden = step===first;
    const pair = get("tour-pair");
    pair.textContent = live() ? copy("Back to live picking","回到真实采集") :
      inExtension() ? copy("Return to Ask Cove","回到 Ask Cove") :
      t("Connect Ask Cove");
    catalog.replaceChildren();
    sheet.replaceChildren();
    sheet.hidden = step<pickTitle;
    for (const [i,[title,price,art]] of books.entries()) {
      const book=node(result?"button":"div","book");
      book.append(bookCover(title,art,i));
      if (result) {
        book.dataset.book = i;
        book.onclick = ()=>select(i);
      }
      for (const [j,value] of [title,price].entries()) {
        const active = picking && j===step-pickTitle;
        const cell = node(active?"button":"span",j?"cost":"book-title",value);
        if (active) cell.onclick = () => advance(step+1,i);
        book.append(cell);
      }
      catalog.append(book);
    }
    if (step>=pickTitle) for (const i of (result ? order : [0,1,2])) {
      const row = node(result?"button":"div","sheet-line");
      row.append(node("span","",step>=pickPrice ? books[i][0] : ""),node("b","",step>=review ? books[i][1] : ""));
      if (result) {
        row.dataset.book = i;
        row.onclick = ()=>select(i);
      }
      sheet.append(row);
    }
    if (result) select(selected);
  }
  function open(quick = false) {
    if (panel.hidden) returnFocus = document.activeElement;
    first = step = quick || inExtension() ? pickTitle : 0;
    selected = 0;
    render();
    panel.hidden = false;
    trigger.setAttribute("aria-expanded","true");
    (step===0 ? puzzle : catalog.querySelector("button")).focus({preventScroll:true});
    panel.scrollIntoView({block:"start"});
  }
  function close(focus = true) {
    if (panel.hidden) return;
    panel.hidden = true;
    trigger.setAttribute("aria-expanded","false");
    if (focus) (returnFocus?.isConnected && returnFocus.offsetWidth ? returnFocus : trigger).focus();
  }
  function setup() {
    get("setup-status").textContent = "";
    get("open-setup").hidden = !canPair();
    dialog.showModal();
    dialog.scrollTop = 0;
    get("setup-title").focus({preventScroll:true});
  }
  get("setup-close").onclick=()=>dialog.close();
  get("setup-demo").onclick=()=>{dialog.close();open(true);};
  get("open-setup").onclick=async()=>{
    const control = get("open-setup");
    control.disabled = true;
    // The host owns the code and the connection. A successful call only opens its dialog.
    let opened = false;
    try { opened = (await cove.ui.openChromeSetup()).ok; } catch { /* The Settings path stays visible. */ }
    control.disabled = false;
    get("setup-status").textContent = opened ?
      copy("Continue in Cove, then return here for step 3.", "请在 Cove 中完成配对，再回到这里查看第 3 步。") :
      copy("Use the Settings path above to open setup manually.", "请按上面的 Settings 路径手动打开配对设置。");
  };
  trigger.onclick = () => panel.hidden ? open() : close();
  puzzle.onclick=()=>advance(step===1?0:1);
  get("tour-ask").onclick=()=>advance(2);
  get("tour-select").onclick=()=>advance(pickTitle);
  send.onclick=()=>advance(compare);
  get("tour-dismiss").onclick=()=>close();
  get("tour-replay").onclick=()=>advance(first,0);
  get("tour-rewind").onclick=()=>advance(Math.max(first,step-1));
  get("tour-pair").onclick=()=>{
    if (inExtension()) {
      close(false);
      (live() && !get("web-pick").hidden && get("library").hidden ? get("web-pick") : trigger).focus();
      return;
    }
    setup();
  };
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
    if (step===1) advance(0);
    else close();
  });
  return {open,close,setup,refresh(){ if (!panel.hidden) render(); }};
}
