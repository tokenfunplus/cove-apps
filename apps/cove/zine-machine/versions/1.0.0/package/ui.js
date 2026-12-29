(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),main=$("#work"),mast=$("#mast"),modal=$("#modal");
const B=Bindery,{prefs,tr:t,supports:can}=B,{clamp}=Ink;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const art=n=>'<img src="art/'+n+'.webp" alt="" draggable="false">';
const paths={
  edit:"M3 21l5-1L21 7l-4-4L4 16Z M14 6l4 4M4 16l4 4",
  read:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  desktop:"M2 3h20v14H2zM8 21h8M12 17v4M8 10h8M13 7l3 3-3 3",
  print:"M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h1",
  shelf:"M3 4h5v17H3zM8 4h5v17H8zM14 5l4-1 4 16-4 1zM3 9h5m0 7h5",
  settings:"M3 6h5m4 0h9M3 18h10m4 0h4M10 3a3 3 0 1 0 .01 0M15 15a3 3 0 1 0 .01 0",
  lang:"M12 2a10 10 0 1 0 .01 0M12 2a17 17 0 0 1 0 20 17 17 0 0 1 0-20M2 12h20",
  on:"M3 9h4l6-5v16l-6-5H3zM17 8q4 4 0 8M20 5q6 7 0 14",
  off:"M3 9h4l6-5v16l-6-5H3zM17 9l5 6m0-6-5 6",
  new:"M3 12h18M12 3v18",next:"M3 12h18M13 4l8 8-8 8",prev:"M21 12H3m8-8-8 8 8 8",
  undo:"M9 4 2 11l7 7M3 11h10q8 0 8 9",
  redo:"M15 4l7 7-7 7M21 11H11q-8 0-8 9",close:"M5 5l14 14M5 19 19 5",
  saved:"M3 12l6 6L21 5",save:"M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-7h10v7",
  share:"M8 11l9-5M8 13l9 5M5 9a3 3 0 1 0 .01 0M19 2a3 3 0 1 0 .01 0M19 16a3 3 0 1 0 .01 0",
  image:"M2 4h20v16H2zM2 17l7-7 5 6 3-3 5 5M16 8h1",
  camera:"M2 7h5l2-3h6l2 3h5v13H2zM12 9a4 4 0 1 0 .01 0",
  chat:"M2 4h20v13H10l-6 4v-4H2zM7 10h1m4 0h1m4 0h1",
  script:"M3 3h8v8H3zM15 3h6v8h-6zM3 15h5v6H3zM12 15h9v6h-9z",
  say:"M6 18l-3 4 1-7Q1 13 2 8q2-8 14-5 9 3 5 11-3 6-15 4Z",
  burst:"M3 3l6 3 3-5 3 5 7-3-3 7 4 3-6 2 3 7-8-4-6 4 1-6-6-3 5-3z",
  box:"M2 6h20v12H2zM6 10h12m-12 4h7",title:"M4 8V4h16v4M12 4v16M8 20h8",
  left:"M3 5h18M3 10h12M3 15h18M3 20h9",center:"M3 5h18M6 10h12M3 15h18M7 20h10",
  right:"M3 5h18M9 10h12M3 15h18M12 20h9",
  turn:"M20 9A9 9 0 1 0 20 16M21 3v7h-7",swap:"M2 7h19l-5-5M22 17H3l5 5",
  pdf:"M12 2v13l6-6m-6 6L6 9M3 16v5h18v-5",again:"M8 8h13v13H8zM3 16V3h13",
  delete:"M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7",
  help:"M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.2",
  bolt:"M14 2 3 14h8l-1 8 11-13h-8Z",move:"M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"
};
const ico=id=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
function btn(action,icon="",key=action,cls="",options="",caption=""){
  const text=caption||t(key);
  return '<button type="button" class="'+cls+'" data-act="'+action+'" aria-label="'+esc(text)+'" title="'+esc(text)+'" '+options+'>'+(icon?ico(icon):"")+(cls.split(" ").includes("solo")?"":"<span>"+esc(text)+"</span>")+"</button>";
}
const solo=(a,i=a,key=a,cls="",opt="")=>btn(a,i,key,"solo "+cls,opt);
const state=x=>'aria-pressed="'+!!x+'"';
const disabled=x=>x?"disabled":"";
const head=key=>'<b class="label">'+esc(t(key))+'</b>';
const row=content=>'<div class="row">'+content+'</div>';
const columns=content=>'<div class="columns">'+content+'</div>';
const hint=key=>'<p class="hint">'+esc(t(key))+'</p>';
const track=(key,value,min,max,step)=>'<label class="track"><span>'+t(key)+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" data-field="'+key+'" value="'+value+'"></label>';
const pageName=i=>i===0?t("front"):i===7?t("back"):t("page")+" "+(i+1);
const cross='<i class="reg" aria-hidden="true"></i>';
const patches=(i)=>'<i class="samples" aria-hidden="true" style="--a:'+Ink.pairs[i][0]+';--b:'+Ink.pairs[i][1]+'"><i></i><i></i></i>';
const folio=i=>String(i).padStart(2,"0");
const plate=name=>'<div class="plate">'+art(name)+'</div>';
const safeFocus=()=>document.activeElement?.dataset?.act;
function focusAct(a){
  if(!a)return;
  const el=$$("[data-act]").find(b=>b.dataset.act===a&&(modal.open===modal.contains(b)));
  if(!el||el.disabled||!el.getClientRects().length)return;
  el.focus({preventScroll:true});
  if(modal.open)el.scrollIntoView({block:"nearest",inline:"nearest"});
}
let book,index=0,mode="edit",tab="line",spread=0,swap=false,dirty=false,inline=false,which=0,items=[],proofs=[];
let undo=[],redo=[],editKey="",stamp=0,saveTimer,writing,noticeTimer,busy=false,lastAction,step=0,modalName="",shelf=[],skip=0;
let scriptText="",lines=null,photos=[],target="inside",taps=0,run=0,pressing=false;
const current=()=>book.pages[index];
let editingClip=null,sourceKind="chat",draftStory=-1,unusedPhotos=[],selected=new Set(),offset=0;
const canPhoto=()=>can("media.put")&&can("media.get")&&B.writable();
const portable=()=>B.context.surface==="panel"&&!can("media.export")&&!can("ui.reviewContext")&&!can("chat.addToDraft");
const inaccessible=b=>!can("media.get")&&b.pages.some(p=>typeof p.art==="string");
const storyTitle=p=>p.text+(p.fx?" · "+p.fx.text:"");
const deliveries=new Set(),pending=[];
const audio=new Audio("loop.mp3");audio.loop=true;
let synth,active=false;
function music(){
  audio.volume=prefs.music/140;
  if(!active||!document.hasFocus()||document.hidden||prefs.mute||!prefs.music||inline)audio.pause();
  else if(audio.paused)audio.play().catch(()=>{});
}
function sound(type){
  if(prefs.mute||!prefs.effects||inline||!window.AudioContext)return;
  synth??=new AudioContext();
  if(synth.state==="suspended")synth.resume().catch(()=>{});
  const sec=type==="flip"?.17:type==="press"?.28:.042;
  const n=Math.round(synth.sampleRate*sec),sample=synth.createBuffer(1,n,synth.sampleRate),d=sample.getChannelData(0);
  let x=0;
  for(let i=0;i<n;i++){
    const p=i/n;
    x=.7*x+.3*(Math.random()*2-1);
    d[i]=x*.19*(type==="flip"?Math.sin(p*Math.PI)*(1-.45*Math.sin(14*p)):type==="press"?Math.pow(Math.cos(p*12),8)*(1-p):Math.pow(1-p,3));
  }
  const src=synth.createBufferSource();src.buffer=sample;src.connect(synth.destination);src.start();
}
for(const event of ["pointerdown","keydown"])addEventListener(event,()=>{active=true;music()},{once:true});
for(const event of ["focus","blur","visibilitychange"])addEventListener(event,()=>setTimeout(music,0));
function tell(k){
  const el=$("#toast"),error=["wrong","drop","noAccess","readOnly","noSave","failAI","externalAI","missing","length","ackFail","exportFail","prompt","trimHint","conflict"].includes(k);
  if(modal.open)modal.querySelector(".titlebar").after(el);
  else if(error&&$("aside"))$("aside .inner").prepend(el);
  else document.body.append(el);
  el.classList.toggle("error",error);
  el.textContent=t(k);el.classList.add("show");clearTimeout(noticeTimer);
  if(error&&el.closest("aside"))el.scrollIntoView({block:"nearest"});
  noticeTimer=setTimeout(()=>el.classList.remove("show"),error?8200:3200);
}
function problem(err,key="noAccess"){
  tell(["missing","wrong","noSave","readOnly","length","failAI"].includes(err?.message)?err.message:key);
}
function prefsUI(){
  document.documentElement.lang=prefs.language==="zh"?"zh-CN":prefs.language;
  document.documentElement.classList.toggle("still",prefs.motion);
  music();
}
function status(){
  const el=$("#status");
  if(!el)return;
  const key=!B.db?"session":!B.writable()?"readOnly":writing?"saving":dirty||!book.id?"save":"saved";
  el.innerHTML=btn("save",key==="saved"?"saved":"save",key,"quiet");
  for(const [k,list] of [["undo",undo],["redo",redo]]){
    const b=$('[data-act="'+k+'"]');if(b)b.disabled=!list.length;
  }
}
async function flush(){
  clearTimeout(saveTimer);
  if(writing){if(!await writing)return false;return flush()}
  if(!dirty||!B.db)return true;
  const version=stamp,activeBook=book;
  writing=B.save(structuredClone(book)).then(res=>{
    const {conflict,...record}=res;
    Object.assign(activeBook,record);
    if(activeBook===book&&version===stamp)dirty=false;
    if(conflict)tell("conflict");
    return true;
  }).catch(e=>{problem(e,"noSave");return false}).finally(()=>{writing=null;status()});
  status();
  return writing;
}
function photoIds(){
  return [...new Set([book,...undo,...redo].flatMap(b=>b.pages.map(p=>p.art)).filter(id=>typeof id==="string"))];
}
function hold(renew=false){
  return B.protect(photoIds(),renew).catch(()=>tell("noSave"));
}
function changed(){
  hold();
  stamp++;dirty=true;clearTimeout(saveTimer);
  saveTimer=setTimeout(flush,270);status();
}
function snapshot(){
  return {pages:structuredClone(book.pages),palette:book.palette,size:book.size,guides:book.guides,index};
}
function checkpoint(key=""){
  if(!key||key!==editKey){
    undo.push(snapshot());
    if(undo.length>80)undo.shift();
  }
  editKey=key;redo=[];
}
function restore(from,to){
  if(!from.length)return;
  const {index:i,...rest}=from.pop();
  to.push(snapshot());Object.assign(book,rest);index=i;editKey="";swap=false;
  changed();render();
}
async function openBook(b,save=false){
  if(!await flush())return;
  close();book=b;index=spread=0;undo=[];redo=[];mode="edit";tab="line";swap=false;editKey="";
  render();hold();if(save)changed();
}
function header(){
  mast.innerHTML='<button class="logo" data-act="help" aria-label="'+t("help")+'">'+art("logo")+'</button>'+
    '<nav>'+["edit","read","print"].map(k=>btn(k,k,k==="print"&&portable()?"layout":k,"nav",state(k===mode))).join("")+'</nav>'+
    '<div class="tools">'+btn("new","new","new","yellow")+btn("shelf","shelf","shelf","quiet collapse")+
    (portable()?solo("desktop","desktop","desktop","quiet"):solo("share","share","share","quiet"))+solo("mute",prefs.mute?"off":"on","mute","quiet",state(prefs.mute))+
    solo("settings","settings","settings","quiet")+'</div>';
  pendingBadge();
}
function queueCount(){
  const bar=$(".titlebar");
  if(!bar)return;
  bar.querySelector(".mailCount")?.remove();
  if(!pending.length)return;
  const badge=document.createElement("span");
  badge.className="mailCount";badge.setAttribute("role","status");
  badge.title=t("queued");badge.setAttribute("aria-label",t("queued")+" "+pending.length);
  badge.textContent="+"+pending.length;
  bar.append(badge);
}
function pendingBadge(){
  queueCount();
  if(drag)return;
  let badge=$("#inbox");
  if(!badge){badge=document.createElement("div");badge.id="inbox";mast.after(badge)}
  badge.hidden=!pending.length;
  badge.innerHTML=pending.length?btn("inbox","script","inbox","yellow","",t("inbox")+" · "+pending.length)+solo("discardNext","close","cancel"):"";
}
function bar(){
  return '<div class="bar">'+head("script")+'<span class="instruction">'+ico("move")+t(swap?"swapHint":"move")+'</span><div id="status"></div>'+
    solo("undo","undo","undo","quiet")+solo("redo","redo","redo","quiet")+'</div>';
}
function strip(){
  return '<section class="film">'+bar()+'<div class="strip">'+book.pages.map((p,i)=>
    '<button class="thumb" data-act="go-'+i+'" aria-label="'+esc(pageName(i)+" "+storyTitle(p))+'" '+state(i===index)+'><canvas aria-hidden="true"></canvas><b>'+(i+1)+'</b></button>'
  ).join("")+'</div></section>';
}
function editor(){
  const p=current();
  return '<section class="press">'+
    '<div class="stage"><div class="easel">'+solo("prev","prev","prev","arrow",disabled(!index))+
    '<div class="master"><canvas id="page" tabindex="0" aria-label="'+esc(pageName(index)+" "+storyTitle(p))+'"></canvas></div>'+
    solo("next","next","next","arrow",disabled(index===7))+'</div>'+
    '<button class="mascot" data-act="cat" aria-label="'+t("cat1")+'">'+art("cat")+'</button></div>'+
    '<aside><div class="inner">'+
    '<div class="issue">'+cross+'<h1>'+esc(pageName(index))+'</h1><span class="serial">0'+(index+1)+' / 08</span></div>'+
    '<div class="launch">'+(canPhoto()?btn("photos","image","photos","pink"):btn("art","script","art","pink"))+btn("chat",portable()?"edit":"chat",portable()?"excerpt":"chat")+'</div>'+
    '<div class="tabs">'+["line","image","fx"].map(k=>btn("tab-"+k,k==="line"?"say":k==="image"?"edit":"bolt",k,"",state(tab===k))).join("")+'</div>'+
    '<div class="controls">'+(tab==="line"?dialogue(p):tab==="fx"?effects(p):picture(p))+'</div>'+
    '<div class="inks">'+'<button class="proofButton" data-act="audition" title="'+t("audition")+'" aria-label="'+t("audition")+'">'+ico("script")+'<span>'+t("ink")+'</span></button>'+Ink.pairs.map(([a,b],i)=>solo("ink-"+i,"",["pink","blue","red","lime"][i],"swatch",state(i===book.palette)+' style="--a:'+a+';--b:'+b+'"')).join("")+'</div>'+
    hint(tab==="fx"?"fxHint":"hint")+(portable()?btn("desktop","desktop","desktop","yellow"):"")+'</div></aside></section>'+strip();
}
function dialogue(p){
  const kind=!index?"write":"line";
  return '<label class="entry"><textarea rows="2" id="words" aria-label="'+t(kind)+'" maxlength="64" placeholder="'+t(kind)+'">'+esc(p.text)+'</textarea><small id="len">'+p.text.length+'/64</small></label>'+
    '<div class="row style" role="group" aria-label="'+t("type")+'">'+["title","say","burst","box"].map(k=>solo("style-"+k,k,k,"",state(k===p.style))).join("")+
    '<i></i>'+["left","center","right"].map(k=>solo("align-"+k,k,k,"",state(k===p.align))).join("")+'</div>'+
    track("size",p.scale,.65,1.45,.05);
}
function effects(p){
  return '<div class="stamps">'+Array.from({length:6},(_,i)=>'<button data-act="stamp-'+i+'" aria-label="'+t("fx"+i)+'" '+state(p.fx?.kind===i)+'><canvas data-stamp="'+i+'"></canvas></button>').join("")+'</div>'+
    (p.fx?'<div class="wordmark"><input maxlength="12" id="fxWords" aria-label="'+t("fx")+'" value="'+esc(p.fx.text)+'">'+solo("dropStamp","delete","removeFx")+'</div>'+track("fxScale",p.fx.size,.65,1.55,.05):"");
}
function picture(p){
  return columns(btn("art","script")+btn("swap","swap","swap","",state(swap)))+track("zoom",p.zoom,1,3,.05)+
    row(btn("turn","turn")+btn("reset","prev"))+'<div class="micro">'+
    ["left","center","right"].map((d,i)=>solo("pan-"+i,d,d,"quiet")).join("")+'</div>';
}
let paintCycle=0;
async function paint(fast=false){
  const cycle=++paintCycle;
  const b=book,i=index;
  if(mode==="edit"){
    const artNode=$("#page");
    if(!fast)for(const el of $$("[data-stamp]"))Ink.swatch(el,+el.dataset.stamp,t("fx"+el.dataset.stamp),b.palette);
    const source=await Ink.render(b,i,820);
    if(cycle!==paintCycle)return;
    Ink.display(artNode,source);
    artNode.setAttribute("aria-label",pageName(i)+" "+storyTitle(b.pages[i]));
    if(source.missing)tell("missing");
    await Promise.all($$(".thumb").map(async(el,j)=>{
      if(fast&&j!==i)return;
      const small=await Ink.render(b,j,240);
      if(cycle!==paintCycle)return;
      Ink.display(el.querySelector("canvas"),small);
      el.setAttribute("aria-label",pageName(j)+" "+storyTitle(b.pages[j]));
    }));
  }else if(mode==="print"){
    const pages=await Promise.all(b.pages.map((_,j)=>Ink.render(b,j,510)));
    if(cycle===paintCycle)Ink.display($("#sheet"),Paper.sheet(pages,b.size,b.guides,2040));
    if(pages.some(c=>c.missing))tell("missing");
  }else{
    await Promise.all($$("[data-leaf]").map(async el=>{
      const j=Number(el.dataset.leaf);
      const leaf=proofs[j]||await Ink.render(b,j,850);
      if(cycle===paintCycle)Ink.display(el,leaf);
    }));
  }
}
function reader(){
  const pair=[ [0],[1,2],[3,4],[5,6],[7] ][spread];
  const dots='<div class="dots">'+[0,1,2,3,4].map((_,i)=>btn("spread-"+i,"","","",state(i===spread),["1","2–3","4–5","6–7","8"][i])).join("")+'</div>';
  return '<section class="reader"><div class="bookWrap">'+solo("prev","prev","prev","arrow",disabled(!spread))+
    '<div class="book '+(pair.length===2?"open":"")+'">'+pair.map(j=>
      '<canvas data-leaf="'+j+'" aria-label="'+esc(pageName(j)+" "+storyTitle(book.pages[j]))+'"></canvas>').join("")+
    '</div>'+solo("next",spread===4?"turn":"next",spread===4?"replay":"next","arrow")+'</div>'+
    '<div class="readfoot">'+dots+(inline&&can("ui.openPanelWithDraft")?btn("continue","edit","continue","pink"):
    inline?"":btn("toPage","edit","edit","yellow"))+'</div></section>';
}
function proofRack(){
  const colors=["pink","blue","red","lime"];
  const samples=Ink.pairs.map((_,i)=>'<button data-act="pair-'+i+'" class="sampleCard" '+state(i===book.palette)+'><canvas></canvas><span>'+patches(i)+t(colors[i])+'</span></button>').join("");
  popup("audition",'<div class="lineNote">'+head("ink")+hint("proofHint")+'</div><div class="proofRack">'+samples+'</div>',"proof",true);
  focusAct("pair-"+book.palette);
  const b=structuredClone(book);
  return Promise.all($$(".sampleCard canvas").map(async(c,i)=>{
    const proof=await Ink.render({...b,palette:i},index,374);Ink.display(c,proof);
  }));
}
function printer(){
  return '<section class="press"><div class="stage proof"><canvas id="sheet" aria-label="'+t("sheet")+'"></canvas>'+
    '<div class="key"><i></i>'+t("cut")+'<i></i>'+t("fold")+'</div></div>'+
    '<aside><div class="inner"><div class="issue"><h1>'+t("sheet")+'</h1>'+art("press")+'</div>'+
    '<div class="spec"><div class="specTitle">'+head("pickSize")+patches(book.palette)+cross+'</div>'+
    '<div class="stock">'+["A4","Letter"].map((size,i)=>'<button data-act="paper-'+size+'" '+state(size===book.size)+'><i aria-hidden="true"></i><span>'+size+'<small>'+(i?"11 × 8.5″":"297 × 210 mm")+'</small></span></button>').join("")+'</div>'+
    toggle("marks",book.guides)+'</div><div class="printTip">'+hint("printHint")+'</div>'+
    '<div class="stack">'+(can("media.export")?btn("pdf","pdf","pdf","pink")+btn("zip","image"):portable()?btn("desktop","save","desktop","pink")+hint("deskPath"):hint("noAccess"))+
    '<button class="lesson" data-act="guide">'+art("cut")+'<span>'+t("guide")+'</span>'+ico("next")+'</button></div></div></aside></section>';
}
function render(restoreFocus=true){
  const toast=$("#toast");toast.classList.remove("show");
  if(!modal.open)document.body.append(toast);
  const f=safeFocus(),scroll=$("aside")?.scrollTop||0;
  document.documentElement.style.setProperty("--ratio",Ink.ratio(book.size));
  main.className=mode;
  if(!inline)header();
  main.innerHTML=mode==="edit"?editor():mode==="read"?reader():printer();
  if($("aside")&&restoreFocus)$("aside").scrollTop=scroll;
  if(restoreFocus)focusAct(f);
  status();paint().catch(e=>problem(e));
}
function flip(n){
  const old=spread;spread=clamp(n,0,4);
  if(old===spread)return;
  sound("flip");render();
  const leaf=$(".book");
  leaf.classList.add(old<spread?"turning":"returning");
}
function go(n){
  if(n<0||n>7)return;
  editKey="";
  if(swap&&n!==index){
    checkpoint();
    swapPics(index,n);changed();swap=false;
  }else index=n;
  sound("flip");render();
}
function swapPics(a,b){
  for(const key of ["art","zoom","dx","dy","turn"]){
    const p=book.pages[a],q=book.pages[b];[p[key],q[key]]=[q[key],p[key]];
  }
}
function toggle(key,value){
  return '<button class="toggle" data-act="'+key+'" '+state(value)+'><span>'+t(key)+'</span><i></i></button>';
}

function close(){
  if(!modal.open)return;
  if(["chat","excerpt","fromWeb","checkAI","thinking"].includes(modalName)){scriptText="";editingClip=null;sourceKind="chat";draftStory=-1}
  if(modalName==="continue"){items=[];which=0}
  selected.clear();unusedPhotos=[];
  if(pressing&&can("ai.cancel"))cove.ai.cancel().catch(()=>{});
  run++;pressing=false;
  $("#toast").classList.remove("show");document.body.append($("#toast"));modal.close();modal.innerHTML="";modalName="";
  photos=[];lines=null;focusAct(lastAction);
  if(document.activeElement===document.body&&!inline)focusAct(mode);
}
function popup(k,content,decor="cat",wide=false,keep=false){
  const f=safeFocus(),scroll=modal.querySelector(".body")?.scrollTop||0;
  $("#toast").classList.remove("show");
  if(!modal.open)lastAction=f;
  document.body.append($("#toast"));
  modalName=k;
  const clipboard=["chat","excerpt","fromWeb"].includes(k);
  modal.className="station-"+k+(wide?" wide":"")+(clipboard?" manuscript":"")+
    (clipboard&&lines?" numbered":"")+(["delete","clearClips"].includes(k)?" danger":"");
  modal.innerHTML='<div class="titlebar">'+(decor?art(decor):cross)+'<h2 id="heading">'+esc(t(k))+'</h2><i class="rail" aria-hidden="true"></i>'+solo("close")+'</div><div class="body">'+content+"</div>";
  queueCount();
  if(!modal.open)modal.showModal();
  modal.querySelector(".body").scrollTop=keep?scroll:0;
  if(keep)focusAct(f);
  if(!modal.contains(document.activeElement))modal.querySelector("button")?.focus({preventScroll:true});
}
modal.addEventListener("cancel",e=>{e.preventDefault();if(!busy)close()});
function settings(keep){
  const langKeys=B.languages.map((l,i)=>btn("lang-"+l,"","","",state(prefs.language===l),["English","简体中文","日本語","한국어"][i])).join("");
  const panel='<div class="console"><div class="monitor">'+plate(prefs.mute||!prefs.music?"sleep":"listen")+
    '<div class="meter" aria-hidden="true"><i></i><b></b></div></div><div class="soundKeys">'+
    toggle("mute",prefs.mute)+toggle("effects",prefs.effects)+toggle("motion",prefs.motion)+'</div>'+
    '<div class="fader">'+track("music",prefs.music,0,100,1)+'<output for="level">'+prefs.music+'%</output></div></div>';
  const utilities=btn("help","help")+(!B.context.phone&&B.writable()?btn("clearClips","delete"):"")+
    (can("media.remove")&&!B.context.phone&&B.writable()?btn("cleanup","image"):"");
  popup("settings",panel+'<div class="keyBank">'+head("language")+'<div class="langs">'+langKeys+'</div></div><div class="utility">'+utilities+'</div>',null,false,keep);
  $('[data-field="music"]').id="level";
  volumeMeter();
}
function volumeMeter(){
  const meter=$(".meter");
  if(!meter)return;
  meter.style.setProperty("--vu",(prefs.mute?0:prefs.music)+"%");
  $(".fader output").textContent=prefs.music+"%";
  const src="art/"+(prefs.mute||!prefs.music?"sleep":"listen")+".webp";
  if($(".monitor img").getAttribute("src")!==src)$(".monitor img").src=src;
}
async function cleanup(start=0){
  if(!await flush())return;
  await B.protect(photoIds(),true);
  offset=Math.max(0,start);
  const results=await B.unused(offset);
  if(!results.length&&offset)return cleanup(offset-12);
  unusedPhotos=results.slice(0,12);
  selected.clear();
  popup("cleanup",'<div class="rollNote">'+hint("unusedHint")+'<strong aria-live="polite" id="picked">'+t("photosSelected")+'　00</strong></div>'+(unusedPhotos.length?
    '<div class="grid roll">'+unusedPhotos.map((_,i)=>'<button aria-pressed="false" data-act="purgePick-'+i+'" aria-label="'+t("image")+" "+(i+1)+'"><img alt=""><b>'+(i+1)+'</b></button>').join("")+'</div>'+
    (offset||results.length>12?columns(btn("roll-0","prev","prev","",disabled(!offset))+btn("roll-1","next","next","",disabled(results.length<13))):"")+
    columns(btn("close","","cancel")+btn("purge","delete","delete","pink","disabled")):'<p id="emptyRoll">'+t("clean")+'</p>'),"proof",true);
  const rows=unusedPhotos;
  // A slow or missing thumbnail must not trap focus or block cancellation.
  for(const [i,b] of $$(".roll button").entries()){
    b.disabled=true;
    cove.media.get({id:rows[i].media}).then(source=>{
      if(!b.isConnected)return;
      if(source)b.querySelector("img").src=source.dataUrl;
      else b.querySelector("img").alt=t("missing");
      b.disabled=false;
    }).catch(()=>{if(b.isConnected)b.querySelector("img").alt=t("missing")});
  }
}
async function purgeSelected(){
  const refs=photoIds();
  let missed=false;
  for(const i of selected){
    const photo=unusedPhotos[i];
    if(refs.includes(photo.media)||!await B.purge(photo))missed=true;
  }
  await cleanup(offset);
  tell(missed?"inUse":"purged");
}
function alertPanel(key,subject,warning,cancel,confirm){
  popup(key,'<div class="caution">'+plate("halt")+'<div class="warning">'+subject+hint(warning)+'</div></div>'+
    columns(cancel+confirm),null);
  const no=$(".caution + .columns button");
  const panel=modal.querySelector(".body");
  if(panel.scrollHeight<=panel.clientHeight)no?.focus();
}
function reviewRemoval(){
  const list=[...selected].map(i=>{
    const photo=$('[data-act="purgePick-'+i+'"] img');
    return '<span>'+(photo.getAttribute("src")?photo.outerHTML:ico("image"))+'<small>'+folio(i+1)+'</small></span>';
  });
  alertPanel("delete",'<h3>'+t("photosSelected")+' × '+selected.size+'</h3><div class="contact">'+list.join("")+'</div>',
    "purgeWarning",btn("close","","cancel"),btn("purgeYes","delete","delete","pink"));
}
function guide(){
  const badge='<span class="stepNum">'+folio(step+1)+'<small> / 06</small></span>';
  const tabs=[0,1,2,3,4,5].map(i=>'<button type="button" data-act="step-'+i+'" aria-label="'+(i+1)+' · '+esc(t("f"+i))+'" '+state(step===i)+'>'+folio(i+1)+'</button>').join("");
  popup("guide",'<div class="foldSheet"><div class="diagram">'+Paper.diagram(step)+'</div>'+
    '<section class="foldNote" aria-live="polite">'+badge+'<h3>'+t("f"+step)+'</h3><p>'+t("d"+step)+'</p></section></div>'+
    '<div class="stepper">'+tabs+'</div>'+
    columns(btn("step-"+(step-1),"prev","prev","prevStep",disabled(!step))+btn(step===5?"close":"step-"+(step+1),step===5?"saved":"next",step===5?"close":"next","pink nextStep")),"cut");
}
function help(){
  const pages=[[canPhoto()?"snap":"stack",canPhoto()?"photos":"art",canPhoto()?"tourStart":"tourArt"],["pen","line","tourWords"],["read","read",portable()?"tourDesk":"tourFinish"]];
  const panels=pages.map(([img,title,body],i)=>'<section>'+plate(img)+'<h3><b>'+folio(i+1)+'</b>'+t(title)+'</h3><p>'+t(body)+'</p></section>').join("");
  const keys=esc(t("shortcuts")).replace(/← →|⌘\s*\/\s*Ctrl ?Z|Esc/g,s=>'<kbd>'+s+'</kbd>');
  popup("help",'<div class="tourComic">'+panels+'</div><div class="keys"><p>'+keys+'</p>'+hint("hint")+'</div>'+
    columns(btn("new","new","new","pink")+btn("guide","read")),"logo",true);
}
async function gallery(k){
  const isShelf=k==="shelf",isArt=k==="art";
  let list=isArt?Array.from({length:40},(_,i)=>i):Stories.map((s,i)=>Ink.story(i,prefs.language));
  if(isShelf){
    if(!await flush())return;
    shelf=await B.list(13,skip);list=shelf.slice(0,12);
  }
  const order=isShelf||isArt?list.map((_,i)=>i):[list.length-1,...list.slice(0,-1).map((_,i)=>i)];
  const blocks=order.map(i=>{
    const item=list[i];
    if(isArt)return '<button class="pick" aria-label="'+t("image")+" "+(i+1)+'" data-act="artwork-'+i+'" '+state(current().art===i)+'>'+art(i)+'<small>'+folio(i+1)+'</small></button>';
    if(isShelf&&inaccessible(item))return '<article class="remote">'+art("press")+'<strong>'+esc(B.name(item))+'</strong>'+hint("deskPhoto")+'</article>';
    const name=esc(B.name(item));
    return '<article'+(!isShelf&&i===8?' class="fresh"':'')+'><button aria-label="'+name+'" data-shelf="'+i+'" class="pick" data-act="'+(isShelf?"open-":"story-")+i+'"><canvas></canvas><strong>'+name+'</strong></button>'+
      (isShelf?'<small>'+new Date(item.date).toLocaleDateString(prefs.language)+'</small>'+row(btn("copy-"+i,"again","again","solo","",t("again")+" · "+B.name(item))+(!B.context.phone?btn("remove-"+i,"delete","delete","solo","",t("delete")+" · "+B.name(item)):"")):
        '<div class="catalogTag" aria-hidden="true"><small>№ '+folio(i+1)+'</small>'+patches(item.palette)+'</div>')+'</article>';
  }).join("");
  const used=book.pages.map((p,i)=>typeof p.art==="string"?i:-1).filter(i=>i>=0);
  const extra=isArt&&used.length?head("reuse")+'<div class="grid drawer">'+used.map(i=>'<button class="pick" data-act="reuse-'+i+'" aria-label="'+pageName(i)+'"><canvas data-use="'+i+'"></canvas></button>').join("")+'</div>':"";
  const tops=isShelf?btn("new","new","new","yellow")+btn("again","again"):btn("blank","edit","empty")+btn("again","again");
  popup(k,extra+(isArt?"":'<div class="catalogTools">'+tops+'</div>')+
    '<div class="grid '+(isArt?"drawer":isShelf?"rack":"catalog")+'">'+blocks+'</div>'+
    (isShelf&&(skip||shelf.length>12)?columns(btn("older-0","prev","prev","",disabled(!skip))+btn("older-1","next","next","",disabled(shelf.length<13))):"")+
    (isShelf&&!list.length?hint("start"):""),isArt?"proof":isShelf?"stack":"pen",true);
  for(const el of $$("[data-use]")){
    const i=+el.dataset.use,b=structuredClone(book);b.pages[i].text="";
    drawCover(el,b,i,174);
  }
  if(!isArt)for(const el of $$("#modal canvas"))drawCover(el,list[+el.parentNode.dataset.shelf]);
}
function drawCover(el,b,i=0,width=380){
  Ink.render(b,i,width).then(c=>{
    if(el.isConnected)Ink.display(el,c);
  }).catch(()=>{if(el.isConnected)tell("missing")});
}
function draftBook(){
  return draftStory<0?structuredClone(book):Ink.story(draftStory,prefs.language);
}
function chat(keep=false){
  const edition=editingClip||draftStory>=0,base=draftBook();
  const heading=draftStory<0?t("currentBook"):B.name(base);
  const long=scriptText.length>64;
  const draftTools='<div class="sceneStrip"><canvas data-preview="0"></canvas><strong>'+esc(heading)+'</strong>'+btn("nextArt","next")+'</div>';
  const source='<label class="notePad">'+head("prompt")+'<textarea id="source" rows="4" maxlength="12000">'+esc(scriptText)+'</textarea></label>'+
    (editingClip?hint("excerptHint"):"")+'<button class="trim" data-act="trim" '+(long?"":"hidden")+'>'+t("trim")+'</button>'+
    '<div class="pairNote">'+ico("read")+hint("punchHint")+'</div>'+(can("ai.generate")?hint("aiHint"):"")+
    row((editingClip?btn("close","","cancel"):"")+btn("manual","script","manual","pink")+(can("ai.generate")?btn("make","bolt","make","yellow"):""));
  const draft=lines&&'<div class="slate">'+head("preview")+hint("tryInk")+'</div>'+draftTools+'<div class="drafts">'+lines.map((line,j)=>
    '<label><canvas data-preview="'+(j+1)+'"></canvas><span>'+folio(j+2)+'</span><textarea rows="1" aria-label="'+esc(pageName(j+1)+(j===4?" · "+t("reveal"):""))+'" data-draft="'+j+'" maxlength="64">'+esc(line)+'</textarea></label>').join("")+
    '</div><div class="row draftFoot">'+btn("source","prev","aiBack")+btn("apply","saved",edition?"copyOnly":"apply","pink")+'</div>';
  popup(sourceKind,draft||source,"pen",false,keep);
  $$(".drafts textarea").forEach(fitLine);
  for(const el of $$("[data-preview]")){
    const j=+el.dataset.preview;if(j)base.pages[j].text="";
    Ink.render(base,j,132).then(c=>Ink.display(el,c));
  }
  if(!keep)$("#source")?.focus({preventScroll:true});
}
function fitLine(el){
  if(CSS.supports("field-sizing","content"))return;
  el.style.height="auto";el.style.height=(el.scrollHeight+4)+"px";
}
function reviewLines(input){
  if(!Array.isArray(input)||!input.length||input.length>6||input.some(s=>typeof s!=="string"||s.length>64))throw Error("length");
  lines=draftBook().pages.slice(1,7).map((p,i)=>input[i]??p.text);
  chat(true);modal.querySelector(".body").scrollTop=0;modal.querySelector("[data-draft]")?.focus({preventScroll:true});
}
function splitText(){
  const input=scriptText.trim().split(/\n/).map(x=>x.trim());
  if(!input[0])return tell("prompt");
  const spans=[];
  for(let line of input){
    while(line.length>64){
      let n=line.slice(0,64).search(/[\s.,!?…。！？、，][^\s.,!?…。！？、，]*$/u)+1;
      if(n<28)n=/[\uD800-\uDBFF]/.test(line[63])?63:64;
      spans.push(line.slice(0,n).trim());line=line.slice(n).trim();
      if(spans.length>6)throw Error("length");
    }
    spans.push(line);
  }
  if(spans.length===1){
    const draft=draftBook().pages.slice(1,7).map(p=>p.text);
    draft[4]=spans[0];reviewLines(draft);
  }else reviewLines(spans);
}
function confirmModel(){
  if(!scriptText.trim())return tell("prompt");
  popup("checkAI",'<div class="pairNote">'+ico("bolt")+hint("aiLocal")+'</div>'+'<pre class="excerpt">'+esc(scriptText)+'</pre>'+
    row(btn("aiBack","prev")+btn("sendAI","bolt","sendAI","yellow")),"send");
}
async function generate(){
  if(!scriptText.trim())return tell("prompt");
  const id=++run;pressing=true;
  const prompt=t("aiInstruction")+"\n"+JSON.stringify(scriptText);
  popup("thinking",'<div class="intro loading">'+art("pen")+btn("close","close","cancel")+'</div>');
  try{
    const result=await cove.ai.generate(prompt);
    if(run!==id)return;
    const raw=result.trim();
    const parsed=JSON.parse(raw.slice(raw.indexOf("["),raw.lastIndexOf("]")+1));
    if(!Array.isArray(parsed)||parsed.length!==6||parsed.some(s=>typeof s!=="string"||!s.trim()||s.length>64))throw Error("failAI");
    reviewLines(parsed);
  }catch(err){if(run===id){chat();tell(/enable external/i.test(err?.message)?"externalAI":"failAI")}}
  finally{if(run===id)pressing=false}
}
function photoDialog(keep=false){
  const count=photos.length;
  if(count>1)target="inside";
  popup("photos",'<div class="rollHead">'+head("contactSheet")+'<b aria-live="polite">'+folio(count)+' / 06</b></div><div class="drop"><div class="negatives">'+Array.from({length:6},(_,i)=>photos[i]?
    '<button data-act="discard-'+i+'" aria-label="'+t("delete")+" "+(i+1)+'"><img alt="" src="'+photos[i]+'"><b>×</b></button>':
    '<i>'+folio(i+1)+'</i>').join("")+'</div><strong>'+t("drop")+'</strong></div>'+
    row((can("local.orient")?btn("choose","image","choose","",disabled(count>=6)):"")+
    (can("camera.capture")?btn("camera","camera","camera","",disabled(count>=6))+
    (!B.context.phone||B.context.cameraLooks?btn("three","camera","three","",disabled(count>3)):""):""))+
    columns(btn("target-only","","only","",state(target==="only")+" "+disabled(count>1))+btn("target-inside","","inside","",state(target==="inside")))+
    hint(target==="only"?"photoOne":"photoHint")+columns(btn("close","","cancel")+btn("use","saved","use","pink",disabled(!count))),"snap",false,keep);
}
function readFile(file){
  return new Promise((ok,no)=>{
    const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error("wrong"));r.readAsDataURL(file);
  });
}
async function normalize(url){
  const im=new Image();im.src=url;
  try{await im.decode()}catch{throw Error("wrong")}
  if(im.width*im.height>5e7)throw Error("wrong");
  const k=Math.min(1,2100/Math.max(im.width,im.height));
  const c=Ink.canvas(Math.max(1,Math.round(im.width*k)),Math.max(1,Math.round(im.height*k)));
  const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",.95);
}
async function ingest(files){
  if(!files.length||inline||busy||modal.open&&modalName!=="photos")return;
  if(!canPhoto())return tell(portable()?"deskNote":"noAccess");
  busy=true;
  try{
    if(!modal.open){target=files.length===1?"only":"inside";photos=[];photoDialog()}
    if(files.length+photos.length>6)return tell("drop");
    const batch=[];
    for(const f of files){
      if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>24*1024*1024)throw Error("wrong");
      batch.push(await normalize(await readFile(f)));
    }
    photos.push(...batch);photoDialog(true);
  }catch(e){problem(e,"wrong")}finally{busy=false}
}
async function applyPhotos(){
  if(!photos.length)return;
  const ids=[];
  for(const item of photos)ids.push(await B.addPhoto(item));
  checkpoint();index=target==="only"?index:1;
  ids.forEach((id,i)=>Object.assign(book.pages[index+i],Ink.blankCrop(id)));
  close();tab="image";changed();render();$(".master")?.classList.add("pressed");sound("press");
}
async function capture(k){
  const urls=[];
  if(k==="choose"){
    const result=await cove.local.orient();
    if(result)urls.push(result.dataUrl);
  }else{
    const shot=await cove.camera.capture({count:k==="three"?3:1});
    if(shot)urls.push(...shot.photos.map(p=>p.dataUrl));
  }
  if(!urls.length){tell("kept");return}
  const batch=[];
  for(const url of urls)batch.push(await normalize(url));
  photos.push(...batch);photoDialog(true);
}
function deskTicket(){
  const words=book.pages.slice(1,7).map(p=>p.text).join("\n");
  popup("desktop",'<div class="ticket"><canvas></canvas><div><h3>'+esc(B.name(book))+'</h3>'+head(book.id&&!dirty?"saved":"save")+'</div></div>'+
    (!book.id||dirty?btn("saveDesk","save","deskSave","pink"):"")+hint("deskPath")+
    '<label>'+head("textCopy")+'<textarea readonly id="deskText" rows="3">'+esc(words)+'</textarea></label>'+btn("selectWords","script","textCopy")+hint("deskNote"),"press");
  const el=$(".ticket canvas");Ink.render(book,0,240).then(c=>Ink.display(el,c));
}
function share(){
  popup("share",'<div class="parcel"><canvas></canvas><div><h3>'+esc(B.name(book))+'</h3>'+hint("shareHint")+'</div></div>'+
    '<div class="stack">'+(can("ui.reviewContext")?btn("review","read","review","pink"):"")+
    (can("chat.addToDraft")?btn("draft","chat"):"")+(can("media.export")?btn("zip","image"):"")+
    btn("print","print")+'</div>',"send");
  const cover=$(".parcel canvas");
  Ink.render(book,0,244).then(c=>Ink.display(cover,c));
}
async function exportBook(k){
  const id=++run;
  popup("exporting",'<div class="intro loading">'+art("press")+btn("close","close","cancel")+'</div>',"cat");
  try{
    const b=structuredClone(book),pages=await Ink.pages(b);
    const payload=k==="zip"?{name:"Zine-Machine.zip",files:pages.map((p,i)=>({name:"page-0"+(i+1)+".jpg",dataUrl:p.toDataURL("image/jpeg",.96)}))}:
      {name:"Zine-Machine-"+b.size+".pdf",dataUrl:await readFile(await Paper.pdf(pages,b.size,b.guides))};
    if(id!==run)return;
    close();busy=true;
    const r=await cove.media.export(payload);
    tell(r.downloaded?"exported":"kept");
    if(r.downloaded){
      sound("press");
      if($("#sheet")){
        $("#sheet").classList.add("printed");
        $("#sheet").addEventListener("animationend",e=>e.target.classList.remove("printed"),{once:true});
      }
    }
  }catch(e){if(id===run)close();problem(e,"exportFail")}
  finally{busy=false}
}
function duplicate(b){
  const next=structuredClone(b);delete next.id;delete next.rev;
  return openBook(next,true);
}
function edit(change){
  checkpoint();change();changed();render();
}
async function action(a){
  const [k,arg]=a.split("-"),n=Number(arg),p=current();
  if(inline&&!(["prev","next","spread","continue","issue"].includes(k)))return;
  if(["edit","read","print","toPage"].includes(k)){
    if(mode===k&&!modal.open)return;
    close();swap=false;editKey="";
    if(k==="read")spread=index===7?4:Math.ceil(index/2);
    if((k==="toPage"||k==="edit")&&mode==="read")index=spread?spread*2-1:0;
    mode=k==="toPage"?"edit":k;render(false);window.scrollTo(0,0);return;
  }
  switch(k){
    case "next":case "prev":{
      const d=k==="next"?1:-1;
      if(mode==="read")flip(spread===4&&d===1?0:spread+d);else go(index+d);
      break;
    }
    case "spread":flip(n);break;
    case "go":go(n);break;
    case "undo":restore(undo,redo);break;
    case "redo":restore(redo,undo);break;
    case "save":changed();if(await flush())tell(B.db?"saved":"session");break;
    case "audition":proofRack().catch(e=>{if(modalName==="audition")problem(e)});break;
    case "pair":close();if(book.palette!==n)edit(()=>book.palette=n);break;
    case "ink":edit(()=>book.palette=n);break;
    case "style":case "align":edit(()=>{p[k]=arg;if(k==="align")p.x=({left:.21,center:.5,right:.79})[arg]});break;
    case "turn":edit(()=>{p.turn=(p.turn+1)%4;p.dx=p.dy=0});break;
    case "reset":edit(()=>Object.assign(p,Ink.blankCrop(p.art)));break;
    case "pan":edit(()=>{p.dx=(1-n)*($("#page").pan?.x||0);if(n===1)p.dy=0});break;
    case "paper":edit(()=>book.size=arg);break;
    case "marks":edit(()=>book.guides=!book.guides);break;
    case "tab":tab=arg;swap=false;render();break;
    case "swap":swap=!swap;render();if(swap)tell("swapHint");break;
    case "close":close();break;
    case "settings":settings();break;
    case "help":help();break;
    case "lang":case "mute":case "effects":case "motion":{
      const key=k==="lang"?"language":k;
      await B.preference(key,k==="lang"?arg:!prefs[key]).catch(()=>tell("noSave"));
      if(k==="lang"&&!book.id&&!dirty&&book.story>=0){book=Ink.story(book.story,arg);undo=[];redo=[]}
      prefsUI();render();
      if(modal.open)settings(true);
      break;
    }
    case "cleanup":await cleanup();break;
    case "roll":await cleanup(offset+(n?12:-12));break;
    case "purgePick":{
      if(selected.has(n))selected.delete(n);else selected.add(n);
      $('[data-act="purgePick-'+n+'"]').setAttribute("aria-pressed",String(selected.has(n)));
      $('[data-act="purge"]').disabled=!selected.size;
      $("#picked").textContent=t("photosSelected")+"　"+folio(selected.size);
      break;
    }
    case "purge":
      if(selected.size)reviewRemoval();
      break;
    case "purgeYes":await purgeSelected();break;
    case "clearClips":
      alertPanel("clearClips","","clipWarning",btn("close","","cancel"),btn("confirmClear","delete","clearClips","pink"));break;
    case "confirmClear":
      await B.clearClips();
      for(let i=pending.length-1;i>=0;i--)if(!pending[i].card)pending.splice(i,1);
      pendingBadge();editingClip=null;scriptText="";close();tell("cleared");break;
    case "guide":step=0;guide();break;
    case "step":{
      const from=document.activeElement?.classList;
      const direction=from?.contains("nextStep")?".nextStep":from?.contains("prevStep")?".prevStep":null;
      step=n;guide();
      const target=direction&&modal.querySelector(direction+":enabled");
      if(target)target.focus();else focusAct("step-"+step);
      break;
    }
    case "share":share();break;
    case "desktop":deskTicket();break;
    case "saveDesk":
      changed();if(await flush()&&book.id)deskTicket();break;
    case "selectWords":$("#deskText").focus();$("#deskText").select();break;
    case "stamp":edit(()=>{
      p.fx={kind:n,text:t("fx"+n),x:p.fx?.x??.7,y:p.fx?.y??(p.y<.5?.82:.18),size:p.fx?.size??1};
    });sound("press");break;
    case "dropStamp":edit(()=>delete p.fx);break;
    case "review":
      changed();
      if(!await flush())break;
      close();if(!(await cove.ui.reviewContext()).ok)tell("noAccess");break;
    case "draft":{
      const words=book.pages.map((p,i)=>(i+1)+". "+p.text).join("\n");
      const r=await cove.chat.addToDraft(words);close();tell(r.ok?"sent":"noAccess");break;
    }
    case "zip":case "pdf":exportBook(k);break;
    case "new":case "art":case "shelf":skip=0;await gallery(k);break;
    case "older":skip+=n?12:-12;await gallery("shelf");break;
    case "reuse":close();edit(()=>Object.assign(p,Ink.blankCrop(book.pages[n].art)));break;
    case "artwork":close();edit(()=>Object.assign(p,Ink.blankCrop(n)));break;
    case "open":await openBook(shelf[n]);break;
    case "story":case "blank":await openBook(Ink.story(k==="blank"?-1:n,prefs.language));break;
    case "again":case "copy":await duplicate(k==="copy"?shelf[n]:book);tell("copy");break;
    case "remove":{
      const title=esc(B.name(shelf[n])),thumb=$('[data-act="open-'+n+'"] canvas');
      alertPanel("delete",'<div class="lostBook"><canvas></canvas><h3>'+title+'</h3></div>',"remove",
        btn("shelf","","cancel"),btn("delete-"+n,"delete","delete","pink"));
      if(thumb.width===380)Ink.display($(".lostBook canvas"),thumb);
      else drawCover($(".lostBook canvas"),shelf[n]);
      break;
    }
    case "delete":
      await B.remove(shelf[n]);
      if(book.id===shelf[n].id)await openBook(await latest());
      skip=0;await gallery("shelf");break;
    case "photos":photos=[];target="only";photoDialog();break;
    case "camera":case "three":case "choose":await capture(k);break;
    case "discard":photos.splice(n,1);photoDialog(true);break;
    case "target":target=arg;photoDialog(true);break;
    case "use":await applyPhotos();break;
    case "inbox":await unpack();break;
    case "discardNext":pending.shift();pendingBadge();break;
    case "chat":
      editingClip=null;scriptText="";sourceKind=portable()?"excerpt":"chat";draftStory=-1;lines=null;chat();break;
    case "source":lines=null;chat();break;
    case "trim":{
      const box=$("#source");
      if(box.selectionStart===box.selectionEnd)return tell("trimHint");
      scriptText=box.value.slice(box.selectionStart,box.selectionEnd);
      chat();break;
    }
    case "nextArt":{
      draftStory=draftStory<0?Stories.length-1:draftStory-1;
      chat(true);break;
    }
    case "manual":splitText();break;
    case "make":confirmModel();break;
    case "aiBack":chat();break;
    case "sendAI":generate();break;
    case "apply":{
      const draft=lines.slice(),id=editingClip;swap=false;
      if(id||draftStory>=0){
        if(!await flush())break;
        const next=draftBook();draft.forEach((line,i)=>next.pages[i+1].text=line);
        if(id){
          const saved=await B.saveClip(id,next);
          if(saved)await openBook(saved);else close();
          try{await B.accept(id)}
          catch{deliveries.delete("web:"+id);go(5);tell("ackFail");break}
        }else await openBook(next,true);
        go(5);tell("copy");
      }else{
        close();edit(()=>draft.forEach((line,i)=>book.pages[i+1].text=line));
        mode="edit";tab="line";
        go(5);
      }
      break;
    }
    case "cat":
      taps++;tell("cat"+Math.min(taps,3));
      if(taps>=3){
        taps=0;
        popup("cat3",'<div class="intro">'+plate("sleep")+'<p>'+t("bonus")+'</p></div>'+columns(btn("close","","cancel")+btn("bonus","new","new","pink")),"cat");
      }
      else $(".mascot").classList.toggle("poke");
      break;
    case "bonus":{
      const b=Ink.story(-1,prefs.language);
      [29,28,7,2,5,25,31,24].forEach((id,i)=>Object.assign(b.pages[i],{art:id,text:t("secret"+i)}));
      b.pages[7].y=.15;b.pages[5].y=.82;
      await openBook(b);break;
    }
    case "issue":await card(n);break;
    case "continue":
      if(!(await cove.ui.openPanelWithDraft(JSON.stringify({zine:which}))).ok)tell("noAccess");
      break;
    case "restore":{
      const b=await B.restore(items[which].content,true);
      if(inaccessible(b))return tell("deskPhoto");
      await openBook(b,true);break;
    }
  }
}

let drag=null,noClick=0;
document.addEventListener("click",async e=>{
  const el=e.target.closest("[data-act]");
  if(!el||el.disabled||busy||performance.now()<noClick||e.detail>1&&["again","copy","use","restore","bonus","apply","save"].includes(el.dataset.act.split("-")[0]))return;
  busy=true;editKey="";
  try{sound("tap");await action(el.dataset.act)}
  catch(err){problem(err)}
  finally{busy=false}
});
document.addEventListener("input",e=>{
  const el=e.target,p=current(),k=el.dataset.field;
  if(el.id==="source"&&modal.open)$("#toast").classList.remove("show");
  if(el.id==="words"){
    checkpoint("words");p.text=el.value;$("#len").textContent=p.text.length+"/64";changed();paint(true);
  }else if(el.id==="fxWords"&&p.fx){
    checkpoint("fxWords");p.fx.text=el.value;changed();paint(true);
  }else if(k==="fxScale"&&p.fx){
    checkpoint(k);p.fx.size=+el.value;changed();paint(true);
  }else if(el.id==="source"){
    scriptText=el.value;if($(".trim"))$(".trim").hidden=scriptText.length<=64;
    if(lines){lines=null;chat();$("#source").focus()}
  }else if(el.hasAttribute("data-draft")){lines[+el.dataset.draft]=el.value;fitLine(el)}
  else if(k==="music"){
    B.preference("music",+el.value).catch(()=>tell("noSave"));music();volumeMeter();
  }else if(k){
    checkpoint(k);p[k==="size"?"scale":k]=+el.value;
    if(k==="zoom")p.dx=p.dy=0;
    changed();paint(true);
  }
});
document.addEventListener("focusout",e=>{
  if(e.target.matches("input,textarea")){editKey="";if(dirty)flush()}
});
document.addEventListener("dragover",e=>e.preventDefault());
document.addEventListener("drop",e=>{e.preventDefault();ingest([...e.dataTransfer.files])});
document.addEventListener("paste",e=>{if(e.clipboardData.files.length){e.preventDefault();ingest([...e.clipboardData.files])}});
document.addEventListener("pointerdown",e=>{
  if(busy||modal.open||e.button!==0)return;
  const el=e.target.closest(".thumb,#page,.book");
  if(!el)return;
  const rect=el.getBoundingClientRect();
  const x=(e.clientX-rect.x)/rect.width,y=(e.clientY-rect.y)/rect.height,b=el.box;
  const hit=r=>r&&Math.abs(x-r.x)<=r.w/2&&Math.abs(y-r.y)<=r.h/2;
  const type=el.id==="page"?hit(el.stamp)?"fx":hit(b)?"text":"photo":el.matches(".book")?"flip":"move";
  drag={id:e.pointerId,el,type,x:e.clientX,y:e.clientY,rect,start:{...current()},from:el.matches(".thumb")?+el.dataset.act.split("-")[1]:index};
  el.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y,p=current();
  if(!d.moved&&Math.hypot(dx,dy)<6)return;
  if(!d.moved){
    d.moved=true;
    if(["text","photo","fx"].includes(d.type))checkpoint();
  }
  if(d.type==="move"){
    d.el.style.translate=dx+"px "+dy+"px";d.el.classList.add("moving");
    const dst=document.elementFromPoint(e.clientX,e.clientY)?.closest(".thumb");
    $$(".thumb").forEach(el=>el.classList.toggle("over",el===dst));
  }
  if(d.type==="fx"&&p.fx){
    const s=d.el.stamp;
    p.fx.x=clamp((d.start.actualX??=s.x)+dx/d.rect.width,.06,.94);
    p.fx.y=clamp((d.start.actualY??=s.y)+dy/d.rect.height,.05,.95);
    paint(true);
  }else if(d.type==="text"){
    const b=d.el.box;
    p.x=clamp((d.start.actualX??=b.x)+dx/d.rect.width,b.w/2+.07,.93-b.w/2);
    p.y=clamp((d.start.actualY??=b.y)+dy/d.rect.height,b.h/2+.08,.92-b.h/2);
    if(Math.abs(p.x-.5)<.025)p.x=.5;
    if(Math.abs(p.y-.5)<.025)p.y=.5;
    paint(true);
  }else if(d.type==="photo"&&d.el.pan){
    const pan=d.el.pan;
    p.dx=clamp(d.start.dx+dx/d.rect.width,-pan.x,pan.x);
    p.dy=clamp(d.start.dy+dy/d.rect.height,-pan.y,pan.y);paint(true);
  }
});
function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(pending.length)pendingBadge();
  const canceled=e.type==="pointercancel";
  if(d.moved)noClick=performance.now()+90;
  if(d.type==="move"&&d.moved){
    const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest(".thumb");
    d.el.style.translate="";d.el.classList.remove("moving");
    $$(".over").forEach(el=>el.classList.remove("over"));
    if(dest&&!canceled){
      const j=+dest.dataset.act.split("-")[1],i=d.from;
      if(j!==i)edit(()=>{
        if(swap)swapPics(i,j);
        else [book.pages[i],book.pages[j]]=[book.pages[j],book.pages[i]];
        swap=false;index=j;
      });
    }
  }else if(d.type==="flip"&&!canceled){
    const delta=e.clientX-d.x;
    if(d.moved&&Math.abs(delta)<20)return;
    const dir=d.moved?Math.sign(-delta):e.clientX<d.rect.x+d.rect.width/2&&spread>0?-1:1;
    flip(spread===4&&dir===1?0:spread+dir);
  }else if(["text","photo","fx"].includes(d.type)){
    if(d.moved){
      if(canceled)restore(undo,redo);
      else {changed();sound("tap")}
    }else if(!canceled&&d.type==="text"){tab="line";render();$("#words").select()}
    else if(!canceled&&d.type==="fx"){tab="fx";render();$("#fxWords")?.select()}
    else if(!canceled){tab="image";render()}
  }
}
addEventListener("pointerup",release);addEventListener("pointercancel",release);
document.addEventListener("keydown",e=>{
  if(busy||e.isComposing)return;
  const el=e.target,k=e.key,mod=e.metaKey||e.ctrlKey;
  if(mod&&k.toLowerCase()==="s"&&!inline&&!modal.open){
    e.preventDefault();action("save");return;
  }
  if(el.matches("input,textarea"))return;
  if(mod&&k.toLowerCase()==="z"&&!modal.open&&!inline){e.preventDefault();action(e.shiftKey?"redo":"undo");return}
  if(k==="Escape"&&swap&&!modal.open){swap=false;render();return}
  const d=k==="ArrowLeft"?-1:k==="ArrowRight"?1:0;
  const vertical=k==="ArrowUp"?-1:k==="ArrowDown"?1:0;
  if(!d&&!vertical)return;
  if(modal.open){
    if(modalName==="guide"&&d){e.preventDefault();step=clamp(step+d,0,5);guide();focusAct("step-"+step)}
    else{
      const els=$$("#modal button:not(:disabled)"),i=els.indexOf(el);
      if(i>=0){e.preventDefault();els[(i+d+vertical+els.length)%els.length].focus()}
    }
    return;
  }
  if(el.id==="page"&&mode==="edit"){
    e.preventDefault();
    const p=current();
    if(tab==="fx"&&!p.fx)return;
    checkpoint("nudge");
    if(tab==="fx"){p.fx.x=clamp(p.fx.x+d*.025,.06,.94);p.fx.y=clamp(p.fx.y+vertical*.025,.05,.95)}
    else if(tab==="line"){p.x=clamp(p.x+d*.025,.1,.9);p.y=clamp(p.y+vertical*.025,.1,.9)}
    else {p.dx+=d*.025;p.dy+=vertical*.025}
    changed();paint(true);return;
  }
  if(d&&mode!=="print"){
    e.preventDefault();
    if(e.shiftKey&&mode==="edit"&&book.pages[index+d]){
      const a=index;edit(()=>{[book.pages[a],book.pages[a+d]]=[book.pages[a+d],book.pages[a]];index+=d});
    }else action(d>0?"next":"prev");
    if(el.matches(".thumb"))focusAct("go-"+index);
  }
});
async function card(n){
  const item=items[n];
  which=n;spread=0;mode="read";proofs=[];
  book=await B.restore(item.content);
  prefs.language=book.language;prefsUI();
  if(book.hasPhotos){
    for(const preview of item.previews||[]){
      const im=new Image();im.src=preview.image;await im.decode();
      for(let j=0;j<4;j++){
        const c=Ink.canvas(im.width/2,im.height/2);
        c.getContext("2d").drawImage(im,-(j%2)*c.width,-(j>>1)*c.height);proofs.push(c);
      }
    }
    if(proofs.length!==8)throw Error("missing");
  }
  mast.innerHTML=items.length>1?row(items.map((_,i)=>btn("issue-"+i,"","","",state(i===n),String(i+1))).join("")):"";
  render();
}
function unpack(){
  if(modal.open||!pending.length)return;
  const entry=pending.shift();pendingBadge();
  if(entry.card){
    const {card,choice}=entry;items=card;which=choice;
    const title=JSON.parse(items[which].content)?.pages?.[0]||t("blank");
    popup("continue",'<div class="parcel">'+plate("send")+'<div><h3>'+esc(title)+'</h3>'+hint("copyHint")+'</div></div>'+
      columns(btn("close","","cancel")+btn("restore","again","again","pink")),null);
    return;
  }
  editingClip=entry.id||null;scriptText=entry.text;
  sourceKind=entry.id?"fromWeb":portable()?"excerpt":"chat";lines=null;draftStory=-1;
  chat();
}
function enqueue(entry){
  const interrupted=modal.open||busy||dirty||writing||pressing||drag||pending.length||document.activeElement?.matches("input,textarea");
  pending.push(entry);
  if(interrupted){pendingBadge();if(!modal.open&&!drag)tell("queued")}
  else unpack();
}
async function handleContext(ctx){
  if(!book||inline)return;
  if(ctx.phone)status();
  if(ctx.surface!=="panel")return;
  const h=ctx.handoff,b=ctx.browserSelection,s=ctx.suggestedText;
  if(h?.id&&!deliveries.has("card:"+h.id)&&h.snapshot?.items?.length){
    const choice=JSON.parse(h.text||"{}").zine??0,card=h.snapshot.items;
    if(!Number.isInteger(choice)||!card[choice]?.content)throw Error("noAccess");
    deliveries.add("card:"+h.id);
    enqueue({card,choice});
  }
  if(b?.format==="cove.browser-selection/1"&&typeof b.text==="string"&&b.id&&can("ui.acceptBrowserSelection")&&!deliveries.has("web:"+b.id)){
    deliveries.add("web:"+b.id);
    try{
      if(await B.received(b.id))await B.accept(b.id);
      else enqueue({id:b.id,text:b.text});
    }catch{deliveries.delete("web:"+b.id);tell("ackFail")}
  }
  if(s?.text&&s.text!==b?.text){
    // Keep only a session fingerprint to suppress repeated context notifications.
    let mark=31;
    for(let i=0;i<s.text.length;i++)mark=(Math.imul(mark,31)+s.text.charCodeAt(i))>>>0;
    const key="text:"+s.origin+":"+s.text.length+":"+mark;
    if(!deliveries.has(key)){deliveries.add(key);enqueue({text:s.text})}
  }
}
async function latest(){
  const b=(await B.list(1))[0];
  if(!b)return Ink.story(0,prefs.language);
  if(inaccessible(b)){
    setTimeout(()=>tell("shelfNote"),0);
    return Ink.story(8,prefs.language);
  }
  return b;
}
async function init(){
  await B.init();inline=B.context.surface==="inline";prefsUI();
  if(inline){
    document.body.classList.add("inline");items=B.context.snapshot?.items||[];
    if(items.length)await card(0);
    else main.textContent=B.context.snapshot?.text||t("start");
    if(can("ui.setInlineHeight"))cove.ui.setInlineHeight(items.length>1?418:368).catch(()=>{});
    return;
  }
  book=await latest();render();hold();
  setInterval(()=>hold(true),600000);
  window.cove?.ui.onContextChange(ctx=>handleContext(ctx).catch(e=>problem(e)));
  if(B.context.phone&&!B.writable())tell("readOnly");
  addEventListener("pagehide",()=>{flush();B.protect([]).catch(()=>{})});
  addEventListener("pageshow",()=>hold(true));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});
}
init().catch(e=>{if(!inline&&!book){book=Ink.story(0,"en");render()}problem(e,"noSave")});
})();
