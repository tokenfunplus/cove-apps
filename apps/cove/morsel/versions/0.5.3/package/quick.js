"use strict";
const icons = {
  snap:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  voiceMeal:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3',
  typeMeal:'M4 6h16M4 12h16M4 18h10',
  otherLog:'M4 12h.2m7.8 0h.2m7.8 0h.2',
};
function entryButton(action,label) {
  return btn(action,'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[action]+'"/></svg><span>'+label+'</span>',action==="snap" ? "primary" : "");
}
function quickEntry() {
  const ready = !phone() || connected();
  const latest=meals().find(m=>m.photo);
  const image='<img src="noodles.webp" width="300" height="300" alt="">';
  const art=latest ? '<button type="button" class="lastPicture mealPicture" aria-label="Review latest meal photo" data-a="edit" data-v="'+esc(latest.id)+'" data-picture="'+esc(latest.id)+'">'+image+'</button>' : image;
  return '<section class="instant"><div class="instantCopy"><small>' +
    (phone() ? '<span id="linkState">'+(ready?"Mac connected":"Reconnecting")+'</span>' : 'LOCAL ON YOUR MAC') +
    '</small><h2>'+(day===date() && meals().length ? "Another meal?" : "What did you eat?")+'</h2></div>'+art+
    '<div class="quickInput"><input id="quickName" aria-label="Food and portion" maxlength="120" placeholder="A bowl of beef noodles" enterkeyhint="go">' +
    btn("quickReview","Estimate","primary")+'</div><div class="quickLog">' +
    entryButton("snap",supports("images.recognize")?"Photo":"Send photo") +
    entryButton("typeMeal","Describe") +
    (supports("speech.transcribe") ? entryButton("voiceMeal","Voice") : "") +
    entryButton("otherLog","More") + '</div></section>';
}
act.quickReview = () => {
  const name = val("quickName");
  if (!name) {
    $("quickName").focus();
    return note("Enter a food, such as an apple.");
  }
  return reviewRequest(name);
};
function parseRequest(text) {
  const clean=text.trim().replace(/^(?:(?:please |help me )?(?:log |record )|i (?:had|ate) |(?:\u8bf7)?(?:\u5e2e\u6211)?(?:\u8bb0\u5f55|\u8bb0\u4e00\u4e0b)?(?:\u6211)?(?:\u4eca\u5929)?(?:\u5403\u4e86)?)/i,"");
  const cn=["\u65e9\u9910","\u5348\u9910","\u665a\u9910","\u52a0\u9910"];
  const match=clean.match(/^(breakfast|lunch|dinner|snack)\b|^(\u65e9\u9910|\u5348\u9910|\u665a\u9910|\u52a0\u9910)/i);
  if (!match) return {name:clean.trim() || text};
  const slot=match[1] ? slots.find(x=>x.toLowerCase()===match[1].toLowerCase()) : slots[cn.indexOf(match[2])];
  const rest=clean.slice(match[0].length).replace(/^[\s:\uff1a,]*(?:\u5403\u4e86|\u559d\u4e86|i (?:had|ate) )?/i,"").trim();
  return rest ? {name:rest,slot} : {name:text};
}
function reviewRequest(text) {
  const {name,slot}=parseRequest(text);
  if (/^(?:same as yesterday|like yesterday|\u548c\u6628\u5929\u4e00\u6837|\u540c\u6628\u5929)$/i.test(name)) {
    const previous=meals(shift(day,-1)).filter(m=>m.slot===(slot || currentSlot()));
    if (previous.length!==1) return note("Choose a meal from yesterday in Diary.");
    return editMeal(previous[0],true);
  }
  if (/[,\uff0c\u3001+;\n]|\s+and\s+|\u548c/iu.test(name) && !estimateMatch(name)) {
    act.typeMeal();
    $("words").value=name;
    if (slot) {
      draft.slot=slot;
      if ($("reviewSlot")) $("reviewSlot").value=slot;
    }
    return act.parse();
  }
  resetPhoto();
  draft = newMealDraft();
  if (slot) draft.slot=slot;
  showFoodForm(null,true,name);
}
document.addEventListener("keydown",event=>{
  if (event.target.id==="quickName" && event.key==="Enter" && !event.isComposing) {
    event.preventDefault();
    $("main").querySelector('[data-a="quickReview"]').click();
  }
});

function mealStrip() {
  return '<div id="mealStrip" aria-live="polite" hidden></div>';
}
function updateMealStrip(values) {
  const strip=$("mealStrip");
  if (!strip) return;
  strip.hidden=values.k==null;
  strip.innerHTML=keys.slice(0,4).map((key,i)=>'<div><small>'+labels[i]+'</small><b>'+
    (values[key]==null ? "—" : fmt(values[key])+(i ? " g":""))+"</b></div>").join("");
}
function waitingMeals() {
  const list=types("pendingMeal");
  if (!list.length) return "";
  return '<section class="card waitingMeals"><h3>Drafts on Mac</h3>'+list.map(m=>
    '<div class="row"><span><b translate="no">'+esc(m.name)+'</b><small>'+esc(pretty(m.day))+
    ' · '+fmt(nutrition(m).k)+' kcal</small></span>'+btn("resumeMeal","Continue","soft",m.id)+'</div>').join("")+'</section>';
}
// Saving a draft is explicit. A pending row never contributes to totals.
// Promote the same ID and revision so concurrent reviews cannot double-log.
async function keepMeal(meal) {
  const saved=validateMeal({...meal,kind:"pendingMeal"});
  delete saved.quick;
  await commit([saved],await beforeSave(saved));
  entryText="";
  if ($("quickName")) $("quickName").value="";
  close();
  note("Draft saved on Mac. Not counted yet.");
}
act.keepMeal=()=>$("quickSlot") ? prepareFood("",true) : keepMeal(reviewedMatches());
act.resumeMeal=key=>{
  const pending=get(key);
  if(pending?.kind!=="pendingMeal") throw Error("Already reviewed. Refresh the diary.");
  editMeal({...pending,kind:"meal"});
};
