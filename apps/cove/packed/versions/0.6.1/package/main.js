import {languageMenu} from "./choices.js";
import {t,local,locale,captureLabels,raw,caption,missing,display,summary as localSummary,guest} from "./lang.js";
import {count, toggle, MAX_ITEMS, MAX_TRIPS, MAX_NAME, validQty, validName,
  clean, presets, preset, labels, suggest, missingNote, readHandoff, artFor} from "./kit.js";
import {storage, steps, editable} from "./store.js";
import {element as el, toy, renderKit} from "./tray.js";

import {travelDesk} from "./travel-ui.js";
import {webInbox} from "./browser.js";
import {planSummary, gapRows, mergeRows, owner, peopleFor, bag, bags, itemLabel, suggestedPlan, plannedRows} from "./travel.js";

import {stations} from "./scenes.js";
import {heading,block,headingStrip,figure,story,loanTicket,presetCard,previewCard,makeShelf,control as field} from "./counter.js";
let scenes, desk, inbox, activeDelivery;
const $ = selector => document.querySelector(selector);
const sheet = $("#sheet"), paper = $("#paper"), actions = $("#actions");
let host, db, context, kit, trips = [], page = 0, saving = false;
let stale = false, syncing = false, version, undo, toastTimer;
let pending = null, lastActivation, lastSource;
const supports = name => !!host.supports?.(name);
const writable = () => editable(context) && !stale;

function button(text, click, cls = "") {
  const b = el("button", text, cls);
  b.type = "button";
  b.onclick = () => { if (!saving) click(); };
  return b;
}

function input(value, max = MAX_NAME) {
  const node = el("input");
  node.value = value;
  node.maxLength = max;
  node.autocomplete = "off";
  return node;
}
function number(n, min = 1) {
  const node = input(n);
  node.type = "number";
  node.min = min;
  node.max = 99;
  node.inputMode = "numeric";
  return node;
}
function line(...nodes) {
  const block = el("div",undefined,"row");
  block.append(...nodes);
  return block;
}
function tip(text) {return el("p",text,"hint");}
let draftChanged=()=>false, lastField, discardPrompt, priorEdits=false;
paper.addEventListener("focusin",event=>{
  if(event.target.matches("input,textarea,select")) lastField=event.target;
});
// Leave the original controls mounted so their values, selection and scroll survive.
function guardDraft(proceed, leaving=false) {
  if (saving || discardPrompt) return;
  if (!draftChanged() && !(leaving && priorEdits)) return proceed();
  const focus=lastField?.isConnected?lastField:document.activeElement;
  const popup=el("dialog",undefined,"choice-book draft-check");
  discardPrompt=popup;
  const title=el("h2","Unsaved changes");
  title.id="draft-title";
  const note=el("p",activeDelivery?"Your edits will be lost. The original selection will stay in your inbox.":"Leave without saving your changes?");
  note.id="draft-note";
  popup.setAttribute("aria-labelledby",title.id);
  popup.setAttribute("aria-describedby",note.id);
  function finish(discard){
    popup.close();
    popup.remove();
    discardPrompt=null;
    if(discard) proceed();
    else if(focus?.isConnected) focus.focus();
  }
  const keep=button("Keep editing",()=>finish(false),"keep");
  const discard=button("Discard changes",()=>finish(true));
  popup.append(block("strip-title",title),block("draft-slip",figure("case"),note),block("draft-buttons",keep,discard));
  popup.oncancel=event=>{event.preventDefault();finish(false);};
  popup.onkeydown=event=>{
    if(event.key==="Tab"){
      event.preventDefault();
      (document.activeElement===keep?discard:keep).focus();
    }
  };
  document.body.append(popup);
  popup.showModal();
  keep.focus();
}
function open(title, back, edited=false) {
  priorEdits=edited;
  lastField=null;
  draftChanged=()=>false;
  // Form controls are built synchronously by each caller after open().
  if(title!=="By bag")queueMicrotask(()=>{
    const values=()=>JSON.stringify([...paper.querySelectorAll("input,textarea,select")].map(node=>
      node.type==="checkbox"?node.checked:node.value));
    const initial=values();
    draftChanged=()=>values()!==initial;
  });
  heading(sheet,title);
  paper.replaceChildren();
  paper.className="";
  paper.scrollTop = 0;
  actions.replaceChildren();
  $("#alert").hidden = true;
  hideToast();
  if (back) actions.append(button("Back",()=>guardDraft(back,!paper.classList.contains("review-paper"))));
  if (!sheet.open) sheet.showModal();
  $("#close").focus({preventScroll:true});
}
function close() {
  guardDraft(()=>{
    desk?.cancel();
    activeDelivery=null;
    sheet.close();
    if (stale) refresh();
  },true);
}
function error(text,node) {
  text=t(text);
  if (!sheet.open) { toast(text); return; }
  $("#alert").textContent = text;
  $("#alert").hidden = false;
  if(node){
    node.setAttribute("aria-invalid","true");
    node.setAttribute("aria-describedby","alert");
    node.focus();
    node.scrollIntoView({block:"nearest"});
    node.addEventListener("input",()=>{
      node.removeAttribute("aria-invalid");
      node.removeAttribute("aria-describedby");
      if($("#alert").textContent===text)$("#alert").hidden=true;
    },{once:true});
  }
}
function hideToast() {
  clearTimeout(toastTimer);
  $("#toast").hidden = true;
  undo = null;
}
function toast(text, previous) {
  text=t(text);
  hideToast();
  $("#status").textContent = text;
  $("#toast span").textContent = text;
  $("#undo").hidden = !previous;
  $("#toast").hidden = false;
  undo = previous;
  toastTimer = setTimeout(hideToast, previous ? 6000 : 3400);
}
function drawStep() {
  const area=$("#beside");
  area.hidden=context.surface!=="panel"||$(".board").hidden;
  if(area.hidden)return;
  const next=kit.items.find(i=>i.done<i.qty), piece=$("#piece");
  piece.disabled=!writable();
  piece.replaceChildren();
  if(next){
    const label=caption(next,peopleFor(kit));
    piece.append(toy(next.art),block("piece-copy",el("small",local("Next · ","下一件 · ","次は · ","다음 · ")+t(bags[bag(next)])),el("b",raw(label))),el("strong","+1"));
    piece.title=local("Pack one "+label,"装入一件 "+label,label+"を1つ入れる",label+" 하나 넣기");
    piece.onclick=()=>{
      if(saving||!kit.items.includes(next))return;
      const items=kit.items.map(i=>i===next?{...i,done:i.done+1}:i);
      save({...kit,items},{message:local("Packed "+label,"已装入 "+label,label+"を入れました",label+" 담았어요"),go:Math.floor(kit.items.indexOf(next)/6),animate:true,reversible:true});
    };
  }else{
    const name=kit.items.length?desk.checkLabel():"Add item";
    piece.append(toy(kit.items.length?"jet":"gift"),el("b",name));
    piece.title=t(name);
    piece.onclick=()=>kit.items.length?desk.checks():addItem();
  }
}
function paint(animate = false) {
  page = Math.max(0,Math.min(page, Math.ceil(kit.items.length / 6)-1));
  renderKit(kit, page, writable(), toggleAt, addItem, animate);
  scenes?.paint();
  drawStep();
  const disconnected = context.phone && !context.connected;
  $("#notice").hidden = writable();
  $("#notice span").textContent = t(disconnected ? "Offline · packing paused" : syncing ? "Checking saved kit…" :
    stale ? "Kit may have changed" : "View only · edit on your Mac");
  $("#refresh").hidden = disconnected || syncing || !stale;
  updateInbox();
}

function blocked() {
  return !writable() || saving;
}
async function save(next, {message, back, go, animate = false, reversible = false, delivery} = {}) {
  if (blocked()) return;
  if (next.rev === 0 && trips.length >= MAX_TRIPS) return error("Remove a trip before creating another.");
  if (next.items.length > MAX_ITEMS) return error("A kit holds up to 60 different items.");
  const before = kit;
  saving = true;
  sheet.setAttribute("aria-busy","true");
  try {
    kit = await db.save(next,delivery?.id);
    if (delivery) {
      activeDelivery = null;
      inbox.acknowledge(delivery);
    }
    trips = [{id:kit.id,name:kit.name,...count(kit.items)},...trips.filter(t=>t.id !== kit.id)];
    if (go !== undefined) page = go;
    paint(animate);
    const {packed,total} = count(kit.items);
    $("#status").textContent = t(packed + " of " + total + " packed");
    hideToast();
    if (back && writable()) back();
    else {
      sheet.close();
      if (message) toast(message, reversible ? before : null);
      else if (total > 0 && packed === total && animate) toast("All packed for " + kit.name + "!");
    }
    return true;
  } catch {
    stale = true;
    paint();
    if (delivery) activeDelivery=null;
    error("Save unconfirmed. Close and reload the kit to check the saved list.");
    return false;
  } finally {
    saving = false;
    sheet.removeAttribute("aria-busy");
  }
}
// Serialize rapid taps, including two taps on the same pocket.
const taps = [];
let draining = false;
async function toggleAt(n, back) {
  if (!writable() || (saving && !draining)) return;
  taps.push({n, back});
  if (draining) return;
  draining = true;
  try {
    while (taps.length) {
      const tap = taps.shift();
      const items = kit.items.slice();
      items[tap.n] = toggle(items[tap.n]);
      const changed=items[tap.n],previous=kit.items[tap.n];
      const undoRow=!tap.back&&previous.qty>1;
      if (!await save({...kit,items},{animate:true,back:tap.back,reversible:undoRow,
        message:undoRow?display(changed)+" · "+changed.done+"/"+changed.qty:undefined})) break;
    }
  } finally {
    taps.length = 0;
    draining = false;
  }
}
function step(direction) {
  const trays = Math.max(1,Math.ceil(kit.items.length / 6));
  page = (page + direction + trays) % trays;
  paint();
}
async function selectTrip(id) {
  if (saving) return;
  if (id === kit.id) return close();
  const remember = writable();
  saving = true;
  hideToast();
  try {
    if (remember) await db.remember(id);
    sheet.close();
    stale = true;
    paint();
  } catch {
    error("Could not switch trips. Reload and try again.");
    stale = true;
    return;
  } finally { saving = false; }
  await refresh(id);
}
let readNumber = 0;
async function refresh(id, force = true) {
  if (saving || (!force && syncing) || (context.phone && !context.connected)) return;
  const attempt = ++readNumber;
  const before = kit;
  syncing = true;
  try {
    const current = supports("sql.dataVersion") ? await host.sql.dataVersion().catch(()=>null) : null;
    if (!force && current !== null && current === version) return;
    const available = await db.list();
    const target = id ?? kit?.id;
    const selected = available.find(t => t.id === target) ?? available[0];
    if (!selected) throw new Error("No kits.");
    const latest = await db.get(selected.id);
    if (attempt !== readNumber || saving || before !== kit || (!force && sheet.open) || (context.phone && !context.connected)) return;
    if (!latest) throw new Error("Kit unavailable.");
    trips = available;
    if (kit?.id !== latest.id || kit?.rev !== latest.rev) {
      if (kit?.id !== latest.id) page = 0;
      kit = latest;
      hideToast();
    }
    stale = false;
    version = current;
  } catch {
    stale = true;
    if (!kit) throw new Error("Could not load kits.");
  } finally {
    if (attempt === readNumber) {
      syncing = false;
      if (kit) paint();
    }
  }
}

function quickPack() {
  const {packed,total} = count(kit.items);
  open("Quick pack");
  const progress = el("progress");
  progress.max = total || 1;
  progress.value = packed;
  const counter=story(total&&packed===total?"jet":"scale",packed+" of "+total+" packed",raw(kit.name),"quick-ticket");
  progress.setAttribute("aria-label",t("Packing progress"));
  counter.lastElementChild.append(progress);
  paper.append(counter);
  paper.append(line(button("By bag",()=>desk.organize()),button(desk.checkLabel(),desk.checks)));
  if (!total) paper.append(story("gift","Six empty pockets","Choose Add item to pick your first miniature.","empty-slip"));
  if (packed === total && total) paper.append(tip("Everything is in the kit. Have a good trip!"));
  for (const [index,item] of kit.items.entries()) {
    if (item.done === item.qty) continue;
    const row = button("",()=>toggleAt(index,quickPack),"list-button");
    row.disabled = !writable();
    row.append(figure(item.art), el("span",raw(caption(item,peopleFor(kit)))), el("strong","+" + (item.qty-item.done)));
    paper.append(row);
  }
  if (packed < total) paper.append(button("Review missing items in Chat",chatMenu,"wide-button"));
  const setAll = full => save({...kit,items:kit.items.map(i=>({...i,done:full ? i.qty : 0}))},
    {message:full ? "All packed!" : "Kit unpacked", animate:true,reversible:true});
  if (writable() && packed) actions.append(button("Unpack all",()=>setAll(false)));
  if (writable() && packed < total) actions.append(button("Pack all",()=>setAll(true),"primary"));
  if (writable() && !total) actions.append(button("Add item",addItem,"primary"));
}

function tripsMenu() {
  open("Trips");
  if (writable()) {
    const plan=button("",()=>desk.planner(true),"travel-ticket");
    const label=el("div");
    label.append(el("strong","Plan a trip"),el("small","Days, weather, activities and travelers"));
    plan.append(figure("jet"),label);
    paper.append(plan);
  }
  for (const trip of trips) {
    const row = button("",()=>selectTrip(trip.id),"list-button");
    row.append(figure(trip.packed===trip.total && trip.total?"passport":"case"),el("span",raw(trip.name)),el("small",trip.packed + " / " + trip.total));
    if (trip.id === kit.id) row.setAttribute("aria-current","true");
    paper.append(row);
  }
  if (writable()) actions.append(button("Reuse kit",()=>newTrip(true)),button("New trip",()=>newTrip(false),"primary"));
}
function emptyTrip(name, items) {
  return {name,items,id:crypto.randomUUID(),rev:0};
}
function newTrip(reuse) {
  open(reuse ? "Reuse kit" : "New trip", tripsMenu);
  const name = input("");
  name.placeholder = t("Trip name");
  paper.append(field("Destination or trip",name));
  let chosen = "City break";
  if (reuse) paper.append(loanTicket(kit),tip("Copy the items and quantities with everything unpacked."));
  else {
    paper.append(headingStrip("Choose a kit","01"));
    const grid = el("div",undefined,"presets");
    const preview = tip("");
    function choose(title) {
      chosen = title;
      for (const btn of grid.children) btn.setAttribute("aria-pressed", btn.dataset.title === chosen);
      preview.textContent = t(preset(title).map(i => display(i) + (i.qty > 1 ? " ×" + i.qty : "")).join(", ") || "Start with six empty pockets.");
    }
    for (const title of Object.keys(presets)) {
      const b = button("",()=>choose(title));
      b.setAttribute("aria-label",t(title));
      b.dataset.title=title;
      b.append(presetCard(title));
      grid.append(b);
    }
    preview.classList.add("packing-slip");
    paper.append(grid, preview);
    choose(chosen);
  }
  const create = button("Create trip",()=>{
    const title = clean(name.value);
    if (!validName(title)) return error("Enter a trip name.",name);
    const items = reuse ? kit.items.map(i=>({...i,done:0})) : preset(chosen);
    const next=emptyTrip(title,items);
    if(reuse && kit.plan) next.plan={settings:kit.plan.settings,people:kit.plan.people};
    save(next,{go:0,message:"Kit ready"});
  },"primary");
  actions.append(create);
  enter(name,create);
  name.focus();
}
function enter(node, submit) {
  node.addEventListener("keydown",event=>{
    if (event.key === "Enter" && !event.isComposing) {event.preventDefault();submit.click();}
  });
}

function confirmRemoval(title, message, back, proceed) {
  open(title,back);
  paper.append(story("warning",title==="Remove trip?"?"Delete this trip":"Return to shelf",message,"danger-slip"));
  actions.append(button("Remove",proceed,"danger"));
}
async function removeTrip() {
  if (blocked()) return;
  saving = true;
  try {
    await db.remove(kit);
    sheet.close();
    stale = true;
  } catch { error("Removal unconfirmed. Close and reload to check the saved trips.");stale = true; }
  finally { saving = false; }
  if (!sheet.open) await refresh();
}

function editKit(restore) {
  const can = writable();
  open(can ? "Edit kit" : "View kit");
  const banner=loanTicket(kit);
  if(can)banner.append(button("Rename",rename));
  paper.append(banner);
  if(Array.isArray(restore?.items)&&can)paper.append(block("restorer",el("span",restore.name+" removed"),
    button("Undo removal",()=>save({...kit,items:restore.items},{back:editKit}))));
  if (kit.plan?.settings) paper.append(tip(localSummary(planSummary(kit.plan.settings))));
  const tools=block("tools");
  for(const [text,click,art] of [
    ...(can?[["Trip planner",()=>desk.planner(),"map"],["Check for gaps",desk.gapCheck,"binoculars"]]:[]),
    ["By bag",()=>desk.organize(),"bag"],[desk.checkLabel(),desk.checks,"keys"],["Quick pack",quickPack,"case"],["Cove Chat",chatMenu,"radio"]
  ]){
    const b=button(text,click);b.prepend(toy(art));tools.append(b);
  }
  paper.append(tools);
  if (!kit.items.length) paper.append(story("gift","No pieces yet","Choose Add item or use Trip planner.","empty-slip"));
  else paper.append(headingStrip("Packing list",String(kit.items.length).padStart(2,"0")));
  for (const [index,item] of kit.items.entries()) {
    const row = el("div",undefined,"edit-row");
    const check = button(item.done === item.qty ? "✓" : item.done ? "−" : "",()=>{
      const pos = paper.scrollTop;
      toggleAt(index,()=>{editKit();paper.scrollTop=pos;paper.querySelectorAll(".check")[index].focus({preventScroll:true});});
    },"check");
    check.setAttribute("aria-label",t((item.done === item.qty ? "Unpack " : "Pack ") + display(item)));
    check.setAttribute("aria-pressed",item.done === item.qty ? "true" : item.done ? "mixed" : "false");
    const edit = button("",()=>editItem(index,editKit),"list-button");
    const title=el("span",raw(caption(item,peopleFor(kit))));
    title.append(el("small",bags[bag(item)],"bag-label"));
    edit.append(figure(item.art),title,el("small",item.done+" / "+item.qty));
    check.disabled = edit.disabled = !can;
    row.append(check,edit);
    paper.append(row);
  }
  if (can && trips.length > 1 && !context.phone) {
    paper.append(button("Remove this trip",()=>confirmRemoval("Remove trip?",kit.name + " and its packing list will be deleted.",editKit,removeTrip),"link red"));
  }
  actions.append(button("Trips",tripsMenu));
  if (can) actions.append(button("Add item",()=>editItem(-1,editKit),"primary"));
}
function rename() {
  open("Rename trip",editKit);
  const name = input(kit.name);
  paper.append(loanTicket(kit),field("Trip name",name));
  const update = button("Save",()=>{
    const title = clean(name.value);
    if (!validName(title)) return error("Enter a trip name.");
    save({...kit,name:title},{back:editKit});
  },"primary");
  actions.append(update);
  enter(name,update);
  name.select();
}
function addItem() {editItem(-1);}
function editItem(index,back,draft) {
  const adding = index < 0;
  if (adding && kit.items.length >= MAX_ITEMS) return error("This kit already has 60 items.");
  open(adding ? "Add item" : "Edit item",back);
  const item = draft??kit.items[index];
  const name = input(item?display(item):""), qty = number(item?.qty ?? 1), done = number(item?.done ?? 0,0);
  name.placeholder = t("Choose a miniature or type a name");
  const preview=previewCard();
  const stock=block("stock",field("Item name",name),line(field("Quantity",qty),field("Packed",done)));
  paper.append(block("worktop",preview.box,stock));
  const assign=desk.assignment(item || {art:"gift"},stock);
  const grid = el("div",undefined,"collection");
  let selected = item?.art ?? "gift", manual = false, named=!!item?.custom;
  let catalogName=!named?item?.name:null;
  function refreshCard(){
    preview.draw(selected,name.value,qty.value,done.value);
  }
  function highlight(art) {
    selected = art;
    refreshCard();
    assign.guess(art);
    for (const node of grid.children) node.setAttribute("aria-pressed",node.dataset.art === art);
  }
  for (const [art,label] of Object.entries(labels)) {
    const b = button("",()=>{
      if (!clean(name.value) || (!named&&name.value===t(labels[selected]))) {
        name.value = art === "gift" ? "" : t(label);
        catalogName=label;
        named=false;
      }
      manual = true;
      highlight(art);
      if (!name.value) name.focus();
    });
    b.dataset.art = art;
    b.title = t(label);
    b.setAttribute("aria-label",t(label));
    b.append(toy(art));
    grid.append(b);
  }
  highlight(selected);
  name.oninput = ()=>{named=true;if (!manual) highlight(artFor(name.value));else refreshCard();};
  qty.oninput = ()=>{
    if(validQty(qty.valueAsNumber)){
      done.max=qty.value;
      if(done.valueAsNumber>qty.valueAsNumber)done.value=qty.value;
    }
    refreshCard();
  };
  done.max=qty.value;
  done.oninput=refreshCard;
  paper.append(makeShelf({grid,button}));
  if (!adding && !context.phone) {
    paper.append(button("Remove item",()=>{
      const original=kit.items[index];
      const draft={custom:named,name:named?name.value:catalogName||name.value,qty:qty.value,done:done.value,art:selected,...assign()};
      const before={name:display(original),items:kit.items};
      confirmRemoval("Remove item?",display(original)+" will be removed from this kit.",()=>editItem(index,back,draft),
        ()=>save({...kit,items:kit.items.filter((_,i)=>i!==index)},{back:()=>editKit(before)}));
    },"link red"));
  }
  const submit = button(adding ? "Add to kit" : "Save item",()=>{
    const entry = {name:!named && clean(name.value) && catalogName?catalogName:clean(name.value),...(named?{custom:true}:{}),art:selected,qty:qty.valueAsNumber,done:done.valueAsNumber,...assign()};
    if (!validName(entry.name)) return error("Enter an item name.",name);
    if (!validQty(entry.qty)) return error("Choose a quantity from 1 to 99.",qty);
    if (!Number.isInteger(entry.done) || entry.done < 0 || entry.done > entry.qty) return error("Packed must be between 0 and the quantity.",done);
    const items = kit.items.slice();
    const n = adding ? items.length : index;
    items[n] = entry;
    save({...kit,items},{go:Math.floor(n/6),back:adding ? undefined : back,message:adding ? "Added to " + kit.name : undefined,reversible:adding});
  },"primary");
  actions.append(submit);
  for (const node of [name,qty,done]) enter(node,submit);
  if (adding && !context.phone) name.focus();
}

function draftNote(note,back,label="Missing items") {
  if (back) open("Review draft",back);
  paper.append(story("radio",label==="Question for Chat"?"Ask Cove":raw(kit.name),back?"Edit before adding to Chat.":"Check your kit or review a draft.","mail-ticket"));
  if (note) {
    const text = el("textarea");
    text.rows = Math.min(15,Math.max(4,note.split("\n").reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/42)),0)));
    text.value = note;
    paper.append(field(label,text));
    if (supports("chat.addToDraft")) {
      const draft = button("Add to draft",async()=>{
        if (!text.value.trim() || new TextEncoder().encode(text.value).length > 16384) return error("Enter a note up to 16 KiB.");
        draft.disabled = true;
        try {
          const result = await host.chat.addToDraft(text.value);
          if (!result?.ok) throw new Error();
          if (draft.isConnected) { sheet.close();toast("Added to your Chat draft"); }
        } catch {
          if (draft.isConnected) error("Could not update the draft. Reopen from Chat or copy your note.");
        } finally { draft.disabled = false; }
      },"primary");
      paper.append(tip(context.surface === "panel" ? "Add this note to the opening chat. You send it when ready." : "Add this note to a new chat. You send it when ready."), draft);
    } else paper.append(tip("Copy this note to Chat, or enable Chat access in Cove."));
  } else paper.append(tip(kit.items.length ? "Everything is packed." : "Your kit is empty."));
}

function chatMenu() {
  open("Cove Chat");
  const labeled=kit.items.map(i=>({...i,name:caption(i,peopleFor(kit))}));
  draftNote(missing({...kit,items:labeled}));
  if (writable()) {
    paper.append(button("Check for gaps",desk.gapCheck));
    if (supports("chat.addToDraft")) paper.append(button("Ask Chat to review",()=>{
      const setup=kit.plan?.settings ? localSummary(planSummary(kit.plan.settings)) : "";
      draftNote([local("What is missing for "+kit.name+"? Suggest only additional items, one per line with quantities.","去"+kit.name+"还缺什么？请只建议额外物品，每行一件并附数量。","「"+kit.name+"」の旅に足りない物はありますか？追加分だけを、数量と一緒に1行に1品ずつ提案してください。","‘"+kit.name+"’ 여행에 더 필요한 물건이 있나요? 추가할 물건만 수량과 함께 한 줄에 하나씩 추천해 주세요."),setup,
        t("Already on my list"),...labeled.map(i=>"- "+i.qty+" × "+i.name)].filter(Boolean).join("\n"),chatMenu,"Question for Chat");
      paper.append(tip("After the answer, choose PACKED! in Chat to review suggestions before merging."));
    }));
    paper.append(el("h3","From an itinerary or list"),tip("Paste text here or choose PACKED! after a Chat answer. Suggestions stay local until you add them."));
    paper.append(button("Find items",()=>importText(""),"wide-button"));
  }
  if (supports("ui.reviewContext")) paper.append(button("Review saved kits in Chat",async()=>{
    try {
      const result = await host.ui.reviewContext();
      if (!result?.ok) throw new Error();
    } catch { error("Review is unavailable. Open PACKED! with @ in Chat."); }
  },"wide-button"));
}
function importText(source) {
  open("Find items",chatMenu,!!source);
  const text = el("textarea");
  text.rows = 7;
  text.maxLength = 12000;
  text.value = source;
  text.placeholder = t("A weekend in Kyoto, rain on Sunday…\n\nOr paste one item per line.");
  paper.append(story("map","From your itinerary","Paste notes or an equipment list."),field("Itinerary or packing list",text),tip("Local matching checks the text for travel items and activities. You choose what to keep."));
  const preview = button("Review items",()=>{
    if (!text.value.trim()) return error("Paste a list or an itinerary.");
    reviewSuggestions(text.value);
  },"primary");
  actions.append(preview);
  text.focus();
}
function reviewSuggestions(text,delivery) {
  reviewRows({heading:"Review items",source:text,delivery,base:kit,edited:delivery?text!==delivery.text:sheet.open,
    back:()=>delivery ? webPreview(delivery,text) : importText(text)});
}

function reviewRows({heading,source,rows,base,back,delivery,settings,onMerge,edited}) {
  open(heading,back,edited??(sheet.open&&(draftChanged()||priorEdits)));
  const includePlan=el("input");
  includePlan.type="checkbox";
  const includeLabel=el("label",undefined,"add-plan");
  const planText=el("span");
  includeLabel.append(includePlan,planText);
  let detected;
  const select=el("select");
  select.append(new Option(t("Add to "+base.name),"current"),new Option(t("Create a new trip"),"new"));
  const name=input("");
  const nameField=field("New trip name",name);
  const drafts=new Map();
  const info=tip(""), list=block("manifest-list"), summary=el("strong",undefined,"summary");
  let controls=[];
  const currentItems=()=>select.value==="new" ? [] : base.items;
  let apply;
  const checked=()=>controls.filter(r=>r.check.checked).map(({title,qty,original})=>{
    const untouched=title.value===display(original);
    const name=untouched?original.name:clean(title.value);
    return {...original,name,...(!untouched?{custom:true}:{}),qty:qty.valueAsNumber,done:0,art:name===original.name ? original.art : artFor(name)};
  });
  function update() {
    const chosen=checked();
    const result=mergeRows(currentItems(),chosen);
    summary.textContent=t(chosen.length+" selected · "+result.items.length+" / "+MAX_ITEMS+" slots");
    summary.classList.toggle("red",result.items.length>MAX_ITEMS);
    if(apply)apply.disabled=!settings&&!chosen.length;
  }
  const bulk=button("Select all",()=>{controls.forEach(r=>r.check.checked=true);update();});
  const none=button("Clear",()=>{controls.forEach(r=>r.check.checked=false);update();});
  const tools=line(bulk,none);
  tools.classList.add("review-tools");
  if (source) paper.append(field("Destination",select),nameField,includeLabel);
  if(settings)paper.append(story("jet",raw(base.name),localSummary(planSummary(settings))));
  else if(!source)paper.append(story("tote",raw(base.name),"Select the pieces to add or update."));
  if (delivery) paper.append(tip("Ask Cove · "+delivery.domain));
  paper.append(info,tools,list);
  function load() {
    nameField.hidden=select.value!=="new";
    paper.classList.add("review-paper");
    detected=source ? suggestedPlan(source,select.value==="new" ? null : base.plan?.settings || (base.plan?.people && {days:3,wash:0,routes:[],weather:[],people:base.plan.people})) : null;
    includeLabel.hidden=!detected;
    if(detected) planText.textContent=t(local("Add basics & use this plan · ","补齐基础物品并使用此计划 · ","必需品を追加して計画を適用 · ","기본 준비물을 추가하고 계획 적용 · ")+localSummary(planSummary(detected)));
    const usePlan=includePlan.checked && detected;
    const people=(settings || usePlan)?.people || peopleFor(base);
    const all=source ? gapRows(usePlan ? plannedRows(source,detected) : suggest(source),currentItems()) : rows;
    info.textContent=t(all.length ? "Edit totals before saving. Matches keep the higher quantity." :
      settings ? "You have all the essentials. Save your settings to use next time." : "No new matches. Edit the list or try another trip.");
    list.replaceChildren();
    info.hidden=!all.length;
    if(!all.length)list.append(story("binoculars","Nothing new",info.textContent,"empty-slip"));
    tools.hidden=!all.length;
    let space=MAX_ITEMS-currentItems().length;
    controls=all.map((entry,index)=>{
      const id=source ? JSON.stringify([select.value,includePlan.checked,entry.name,entry.person]) : index;
      if(drafts.has(id)) {
        const row=drafts.get(id);
        list.append(row.group);
        return row;
      }
      const check=el("input");
      check.type="checkbox";
      check.checked=space>0;
      space--;
      check.setAttribute("aria-label",t("Include "+display(entry)));
      const title=input(display(entry)),qty=number(entry.qty);
      title.setAttribute("aria-label",t("Item name"));
      qty.setAttribute("aria-label",t("Quantity"));
      const rationale=[entry.person===-1?t("Shared"):entry.person!==undefined?guest(owner(entry,people)):"",entry.person!==undefined ? t(bags[bag(entry)]) : "",localSummary(entry.reason||"")].filter(Boolean).join(" · ");
      const group=el("div",undefined,"candidate");
      const badge=figure(entry.art);
      title.addEventListener("input",()=>badge.replaceChildren(toy(clean(title.value)===display(entry)?entry.art:artFor(title.value))));
      group.append(check,badge,title,qty,el("small",raw(rationale)));
      list.append(group);
      const row={check,title,qty,group,original:entry};
      drafts.set(id,row);
      return row;
    });
    update();
  }
  includePlan.onchange=select.onchange=load;
  list.oninput=update;
  load();
  apply=button(settings?"Save plan":"Add selected",async()=>{
    const additions=checked();
    if (!settings && !additions.length) return error("Choose at least one item.");
    const bad=controls.find(r=>r.check.checked&&(!validName(clean(r.title.value))||!validQty(r.qty.valueAsNumber)));
    if(bad)return error("Check the names and quantities (1–99).",!validName(clean(bad.title.value))?bad.title:bad.qty);
    const fresh=select.value==="new";
    const title=clean(name.value);
    if (fresh && !validName(title)) return error("Name the new trip.");
    const {items,changed,first}=mergeRows(currentItems(),additions);
    if (items.length>MAX_ITEMS) return error("Choose fewer items to fit the 60 available slots.");
    if (!settings && !changed) return error("These quantities are already covered.");
    const next=fresh ? emptyTrip(title,items) : {...base,items};
    if (settings) next.plan={...base.plan,settings};
    else if(includePlan.checked && detected) next.plan={...next.plan,settings:detected};
    if(onMerge) onMerge(next,additions);
    await save(next,{delivery,go:changed?Math.floor(first/6):0,
      message:settings?"Plan saved":changed+" items updated"});
  },"primary");
  actions.prepend(summary);
  actions.append(apply);
  update();
}

function updateInbox(auto=false) {
  const web=inbox?.next();
  const incoming=$("#incoming");
  incoming.hidden=(!pending && !web) || !writable();
  incoming.textContent=t(web ? (inbox.needsReceipt(web) ? "Retry browser receipt" : "Review Ask Cove selection") :
    pending?.kit ? "Review saved kit" : "Review suggestions");
  if(auto && web && writable() && !sheet.open && !saving) openBrowser();
}
async function openBrowser() {
  const entry=inbox.next();
  if(!entry || !writable() || saving) return;
  if(inbox.needsReceipt(entry)) return inbox.acknowledge(entry);
  try {
    const decision=await db.decision(entry.id);
    if(decision) return inbox.acknowledge(entry);
    if(!sheet.open && writable() && !saving) webPreview(entry,entry.text);
  } catch {toast("Could not check this selection. Retry when connected.");}
}
function webPreview(entry,value) {
  activeDelivery=entry;
  open("Ask Cove",null,value!==entry.text);
  const text=el("textarea");
  text.rows=7;
  text.maxLength=12000;
  text.value=value;
  paper.append(story("radio",entry.domain || "Browser selection","Ask Cove · Browser delivery"),
    tip("Review the selection locally. The page text and link are not saved or sent to AI."),
    field(entry.table?"Equipment from the table":"Selected passage",text));
  if(entry.truncated) paper.append(tip("Showing the first 12,000 characters of the table."));
  actions.append(button("Dismiss",dismissDelivery),button("Review items",()=>{
    if(!text.value.trim()) return error("Enter a list or dismiss the selection.");
    reviewSuggestions(text.value,entry);
  },"primary"));
}
async function dismissDelivery() {
  const entry=activeDelivery;
  saving=true;
  try {
    await db.dismiss(entry.id);
    activeDelivery=null;
    sheet.close();
    inbox.acknowledge(entry);
  } catch {
    activeDelivery=null;
    sheet.close();
    toast("Dismissal unconfirmed. Reopen the browser selection to retry.");
  } finally { saving=false; }
}
function previewCopy(source) {
  open("Saved kit");
  const name = input(source.name);
  paper.append(tip("Save this snapshot as a separate trip. Your current kit will stay as it is."),field("New trip name",name));
  for (const item of source.items) paper.append(line(figure(item.art),el("span",raw(caption(item,peopleFor(source)))),el("strong",item.done + "/" + item.qty)));
  const matches=source.name===kit.name && source.items.length===kit.items.length && peopleFor(source).length===peopleFor(kit).length &&
    source.items.every((item,n)=>item.name===kit.items[n].name && item.qty===kit.items[n].qty &&
      (peopleFor(kit).length===1 || item.person===(kit.items[n].person??0)));
  if (matches && source.items.some((i,n)=>i.done!==kit.items[n].done)) {
    actions.append(button("Compare with current",()=>{
      open("Review changes",()=>previewCopy(source));
      paper.append(tip("Apply these packed quantities to "+kit.name+"? Your names, bags and planned totals stay the same."));
      const items=kit.items.map((item,n)=>{
        const done=source.items[n].done;
        if (done!==item.done) paper.append(line(toy(item.art),el("span",raw(caption(item,peopleFor(kit)))),el("strong",item.done+" → "+done)));
        return {...item,done};
      });
      actions.append(button("Apply to current",()=>save({...kit,items},{animate:true,message:"Updated packing progress",reversible:true}),"primary"));
    }));
  }
  actions.append(button("Save as new trip",()=>{
    const title = clean(name.value);
    if (!validName(title)) return error("Enter a trip name.");
    save({...emptyTrip(title,source.items),plan:source.plan},{go:0,message:"Saved a new kit"});
  },"primary"));
}
function acceptPreview() {
  if (!pending || !writable()) return;
  const source = pending;
  pending = null;
  $("#incoming").hidden = true;
  if (source.kit) previewCopy(source.kit);
  else reviewSuggestions(source.text);
}
function receive(ctx) {
  if (ctx.surface !== "panel") return;
  const delivery = ctx.handoff;
  if (delivery && Number.isInteger(delivery.id) && delivery.id !== lastActivation) {
    lastActivation = delivery.id;
    const source = readHandoff(delivery);
    if (source) pending = {kit:source};
    else error("This saved kit could not be read.");
  } else if (typeof ctx.suggestedText?.text === "string" && ctx.suggestedText.text.trim() && lastSource !== ctx.suggestedText.text) {
    lastSource = ctx.suggestedText.text;
    pending = {text:lastSource.slice(0,12000)};
  }
  if (!pending) return;
  if (!saving && !sheet.open && writable()) acceptPreview();
  else paint();
}

function contextChanged(next) {
  const lost = editable(context) && !editable(next);
  const reconnected = next.phone && next.connected && !context.connected;
  const granted = !editable(context) && editable(next);
  context = next;
  if(kit)drawStep();
  if (lost || (context.phone && !context.connected)) {
    desk.cancel();
    discardPrompt?.remove();
    discardPrompt=null;
    activeDelivery=null;
    ++readNumber;
    syncing = false;
    stale = context.phone && !context.connected;
    if (sheet.open) sheet.close();
    hideToast();
    paint();
  } else if (reconnected || granted) {
    stale = true;
    paint();
    if (!saving) refresh();
  }
  receive(next);
  inbox.receive(next);
}

async function start() {
  host = window.cove;
  await host.ready;
  context = host.ui.getContext();
  db = storage(host);
  if (context.phone && !context.connected) {
    $("#loading").textContent = t("Offline · waiting for your Mac…");
    await new Promise(resolve=>{
      const stop = host.ui.onContextChange(next=>{
        if (next.connected) {
          context = next;
          queueMicrotask(()=>{stop?.();resolve();});
        }
      });
    });
  }
  if (!context.phone && !context.readOnly) await host.sql.migrate(steps);
  captureLabels();
  const code=await db.language().catch(()=>"en");
  locale(code);
  if (!context.phone && supports("actions.register")) {
    host.actions.register("trips.review",db.review);
    host.actions.register("library.resume",db.resume);
  }
  desk=travelDesk({current:()=>kit,open,save,button,field,line,input,number,tip,actions,paper,error,
    emptyTrip,editKit,tripsMenu,editable:writable,chatMenu,draft:draftNote,review:reviewRows,supports,host,reuse:()=>newTrip(true)});
  scenes=stations({current:()=>kit,save,button,open,paper,actions,close,desk,editable:writable,review:reviewRows,
    tripsMenu,hideToast,toast,drawStep});
  let languagePending=false;
  const change=button("",()=>{if(!languagePending)languageMenu(change,switchLanguage)});
  async function switchLanguage(next){
    if(languagePending)return;
    languagePending=true;
    hideToast();
    locale(next);
    if(kit){scenes.paint(true);paint();}
    try {await db.setLanguage(next);}
    catch {toast(t("Language changed for this view only."));}
    finally {languagePending=false;}
  }
  change.dataset.action="toggle-language";
  change.dataset.languageToggle="";
  $("#stations").append(change);
  if(context.surface==="panel"){
    $("#app").dataset.panel="true";
    $("#app").prepend($("#stations"));
  }
  locale(code);
  $("#inspect").onclick=()=>desk.organize();
  inbox=webInbox(host,db,updateInbox,toast);
  await refresh();
  $("#loading").hidden = true;
  $("#app").hidden = false;
  $("#trips").onclick = tripsMenu;
  $("#meter").onclick = quickPack;
  $("#edit").onclick = ()=>editKit();
  $("#chat").onclick = chatMenu;
  $("#add").onclick = addItem;
  $("#close").onclick = close;
  $("#prev").onclick = ()=>step(-1);
  $("#next").onclick = ()=>step(1);
  $("#refresh").onclick = ()=>refresh();
  $("#incoming").onclick = ()=>inbox.next() ? openBrowser() : acceptPreview();
  $("#undo").onclick = ()=>{
    if (undo && kit.id === undo.id) save({...kit,items:undo.items},{animate:true,message:"Restored kit"});
  };
  sheet.oncancel = event=>{event.preventDefault();close();};
  sheet.onclick = event=>{
    if (event.target !== sheet) return;
    const r = sheet.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  };
  document.addEventListener("keydown",event=>{
    if (event.defaultPrevented || saving || sheet.open || event.altKey || event.metaKey || event.ctrlKey) return;
    if (scenes.key(event)) return;
    if (["ArrowLeft","ArrowRight"].includes(event.key) && kit.items.length > 6) {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
      $(event.key === "ArrowRight" ? "#next" : "#prev").focus();
    }
    if (event.key === "Escape") hideToast();
  });
  receive(context);
  inbox.receive(context);
  host.ui.onContextChange(contextChanged);
  setInterval(()=>{
    if (!document.hidden && !sheet.open && !saving && supports("sql.dataVersion") && !stale) refresh(null,false);
  },3000);
}
start().catch(()=>{
  $("#loading").textContent = t("Could not open the kit. Reconnect and reopen PACKED! in Cove.");
  $("#loading").hidden = false;
});
