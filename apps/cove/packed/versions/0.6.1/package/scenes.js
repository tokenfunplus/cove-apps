import {t,raw,guest,display} from "./lang.js";
import {story} from "./counter.js";
import {element as el, toy} from "./tray.js";
import {labels,count} from "./kit.js";
import {defaults,peopleFor,departureItems,gapRows,lateItems} from "./travel.js";
import {cases,contents,title,stamp,stampId,round,play,stars,answer,visibleItems,places} from "./collections.js";

const stationsList=[["My kit","case"],["Carousel","tote"],["Hotel hunt","keys"],["Passport","passport"]];
const series=["Day trippers","Off the clock","On the move"];
const number=n=>String(n+1).padStart(2,"0");
function picture(n) {
  const image=el("img");
  image.src="art/case-"+n+".webp";
  image.alt="";
  image.draggable=false;
  return image;
}
function wrap(cls,...nodes) {
  const box=el("div",undefined,cls);
  box.append(...nodes);
  return box;
}
export function stations(ui) {
  const {current,save,button,editable,review,desk}=ui;
  const stage=document.querySelector("#play"), board=document.querySelector(".board");
  const tabs=document.querySelector("#stations");
  let mode=0, belt=0, active=null, side=0, traveler=0, spread=0, playing=false, hint=false;
  let lastId,lastVersion,screen,beltKey,recover,warning="";
  const skipped=new Set();
  const record=(plan)=>save({...current(),plan});
  const label=(name,click,cls="")=>button(name,click,"key "+cls);
  function go(i) {
    if(mode!==i)ui.hideToast();
    mode=i;
    if(i!==2)playing=false;
    warning="";
    draw();
  }
  for(const [n,[name,icon]] of stationsList.entries()) {
    const b=button(name,()=>go(n));
    b.prepend(toy(icon));
    tabs.append(b);
  }
  function paint(force=false){
    const kit=current();
    if(lastId!==kit.id){
      lastId=kit.id;
      active=null;side=traveler=spread=belt=mode=0;
      playing=hint=false;recover=null;
    }
    const version=kit.rev+"."+editable();
    if(!force && lastVersion===version && screen===kit)return;
    screen=kit;
    lastVersion=version;
    draw();
  }
  function draw(){
    const focus=stage.contains(document.activeElement)?document.activeElement.getAttribute("aria-label")||document.activeElement.textContent:null;
    for(const [i,[name]] of stationsList.entries()){
      const tab=tabs.children[i];
      tab.lastChild.textContent=t(name);
      tab.setAttribute("aria-pressed",String(i===mode));
    }
    board.hidden=!!mode;
    ui.drawStep();
    stage.hidden=!mode;
    stage.replaceChildren();
    stage.className=["","airport","hotel","booklet"][mode];
    stage.setAttribute("aria-label",t(stationsList[mode][0]));
    if(mode!==1)beltKey=null;
    if(!mode)return;
    if(mode===1)airport();
    if(mode===2)hotel();
    if(mode===3)booklet();
    if(focus){
      const matching=[...stage.querySelectorAll("button,select")].find(b=>(b.getAttribute("aria-label")||b.textContent)===focus);
      (matching||stage.querySelector("button"))?.focus({preventScroll:true});
    }
  }
  function sign(top,sub,tail){
    const trip=button(raw(current().name),ui.tripsMenu,"trip-link");
    trip.title=t("Switch trip");
    const title=wrap("destination",el("small",top),el("strong",sub));
    const tag=wrap("counter",trip,el("b",tail));
    tag.setAttribute("aria-live","polite");
    stage.append(wrap("marquee",title,tag));
  }
  function pageButton(left,fn,name) {
    const b=label(left?"‹":"›",fn,"arrow");
    b.setAttribute("aria-label",t(name));
    return b;
  }
  function pager(page,total,action,topic){
    const bar=wrap("pager");
    for(let i=0;i<total;i++){
      const b=button(number(i),()=>action(i));
      b.setAttribute("aria-label",t(topic+" "+(i+1)));
      b.setAttribute("aria-pressed",String(i===page));
      bar.append(b);
    }
    return bar;
  }
  function choose(n,variant=0){
    belt=Math.floor(n/4);active=n;side=variant;skipped.clear();
    go(1);
  }
  function turn(i){
    active=null;belt=(i+3)%3;draw();
  }
  function plan(){
    const kit=current(),saved=kit.plan?.settings;
    const settings={...defaults(),...saved,people:peopleFor(kit)};
    if(active!==null)settings.routes=[...new Set([...(saved?.routes||[]),title(active)])];
    desk.planner(false,{settings});
  }
  function airport(){
    const kit=current(),planData=kit.plan||{},editions=planData.editions||[];
    const full=active===null, n=active;
    stage.classList.toggle("unlatched",!full);
    const key=[belt,n,side].join("/");
    const beltRow=wrap(key===beltKey?"belt":"belt roll");
    beltKey=key;
    const tools=wrap("rail");
    const planner=label("Trip planner",plan);
    planner.disabled=!editable();
    if(full){
      sign("KIT CAROUSEL   /   "+number(belt),series[belt],editions.length+" / 24 sets");
      for(let i=4*belt;i<4*belt+4;i++){
        const tile=button("",()=>choose(i),"tin");
        tile.setAttribute("aria-label",t(title(i)));
        const cover=wrap("lid",picture(i));
        const earned=[0,1].filter(k=>editions.includes(stampId(i,k))).length;
        if(earned)cover.append(el("b",earned+" / 2","claimed"));
        tile.append(cover,el("span",title(i)));
        beltRow.append(tile);
      }
      stage.append(wrap("strip",el("b","Open a case to choose your gear"),el("small","2 sets inside each")));
      tools.append(pageButton(true,()=>turn(belt-1),"Previous carousel"),pager(belt,3,turn,"Carousel"),
        planner,pageButton(false,()=>turn(belt+1),"Next carousel"));
    }else{
      const travelers=peopleFor(kit);
      if(traveler>=travelers.length)traveler=0;
      const rows=contents(n,side,traveler);
      const selected=()=>rows.filter(i=>!skipped.has(i.art));
      const heading=cases[n][side*2];
      sign("CASE "+number(n)+"   /   "+title(n).toUpperCase(),heading,editions.includes(stampId(n,side))?"Collected":"New set");
      const tabs=wrap("variants");
      for(const v of [0,1]){
        const b=label(cases[n][v*2],()=>choose(n,v));
        b.setAttribute("aria-pressed",String(side===v));
        tabs.append(b);
      }
      stage.append(wrap("strip",tabs,el("small",cases[n][4])));
      const close=label("All cases",()=>turn(belt));
      const who=el("select");
      who.setAttribute("aria-label",t("Pack for"));
      for(const [index,p] of ["Shared",...travelers].entries())who.append(new Option(index===0?t(p):guest(p),index-1));
      who.value=String(traveler);
      who.onchange=()=>{traveler=Number(who.value);draw();};
      function merge(){
        const remaining=gapRows(selected(),kit.items);
        if(!remaining.length){
          record(stamp(planData,n,side));
          return;
        }
        review({heading,base:kit,rows:remaining,back:ui.close,
          onMerge:next=>{next.plan=stamp(next.plan,n,side);}});
      }
      const gaps=gapRows(selected(),kit.items);
      const complete=!gaps.length && editions.includes(stampId(n,side));
      const add=label(!selected().length?"Pick gear":gaps.length?"Review "+gaps.length:complete?"Open my kit":"Collect stamp",
        complete?()=>go(0):merge,"go");
      add.disabled=(!editable()&&!complete)||!selected().length;
      for(const row of rows){
        const picked=!skipped.has(row.art);
        const present=!gapRows([row],kit.items).length;
        const b=button("",()=>{
          if(picked)skipped.add(row.art);else skipped.delete(row.art);
          draw();
        },"gear");
        b.setAttribute("aria-label",t(row.name));
        b.setAttribute("aria-pressed",String(picked));
        b.append(wrap("lid",toy(row.art),el("b",!picked?"+":present?"✓":"×"+row.qty,"claimed")),
          el("span",row.name));
        if(present)b.title=t("Already on the list");
        beltRow.append(b);
      }
      tools.append(close,planner,who,add);
    }
    stage.append(beltRow,tools);
  }

  function playRound(n) {
    if(!editable())return;
    playing=true;warning="";
    const plan=current().plan||{};
    record({...plan,game:round(n)});
  }
  function challenges() {
    const plan=current().plan||{},game=plan.game;
    ui.open("Room challenges");
    ui.paper.append(el("p","Follow five clues in order. Collect three stars for a perfect round. Hints and misses cost stars. Practice never changes your luggage.","hint"));
    if(game && game.found<5)ui.paper.append(label("Resume "+cases[game.n][0]+" · "+game.found+"/5",()=>{
      ui.close();playing=true;draw();
    },"primary"),el("p","Starting another round replaces your unfinished game. Best scores stay in this trip.","hint"));
    const grid=wrap("challenge-grid");
    for(const [n,card] of cases.entries()){
      const s=plan.scores?.[n]||0;
      const b=button("",()=>{ui.close();playRound(n);});
      b.setAttribute("aria-label",t("Play "+card[0]));
      b.disabled=!editable();
      b.append(picture(n),wrap("",el("strong",card[0]),el("small",s?"★".repeat(s)+"☆".repeat(3-s):"Play round")));
      grid.append(b);
    }
    ui.paper.append(grid);
  }
  function huntBoard(){
    const kit=current(),plan=kit.plan||{},game=plan.game;
    const n=game.n,finished=game.found===5,answerArt=answer(game);
    sign("ROOM CHALLENGE   /   "+number(n),cases[n][0],game.found+" / 5 found");
    const tools=wrap("rail");
    const quit=label("My luggage",()=>{playing=false;warning="";draw();});
    const pick=label("Challenges",challenges);
    if(finished){
      const again=label("Play again",()=>playRound(n));
      const next=label("Next room",()=>playRound((n+1)%cases.length),"go");
      again.disabled=next.disabled=!editable();
      stage.append(wrap("prize",picture(n),el("small","ROOM CLEARED"),el("strong",cases[n][0]),
        el("b","★".repeat(stars(game))+"☆".repeat(3-stars(game))),
        el("span",game.mistakes+" misses · "+game.hints+" hints · Best "+plan.scores[n]+" / 3")));
      tools.append(quit,pick,again,next);
    }else{
      const found=contents(n).slice(0,game.found).map(i=>i.art);
      const items=game.pieces.flatMap((art,index)=>found.includes(art)?[]:[{art,index,spot:places.flat()[index],name:labels[art]}]);
      scatter(items,i=>{
        warning=i.art===answerArt?"":"Try again";
        return record(play(plan,i.art)).then(saved=>saved&&i.art===answerArt);
      },i=>game.shown&&i.art===answerArt);
      const clue=cases[n][5][game.found];
      const help=label("Hint",()=>{warning="";record(play(plan,"hint"));});
      help.disabled=!editable()||game.shown;
      stage.append(wrap("clue",el("b",game.shown?labels[answerArt]:warning||"Clue "+(game.found+1)),el("span",clue)));
      tools.append(quit,pick,el("small",game.mistakes+" misses"),help);
    }
    stage.append(tools);
  }
  function scatter(items,onPick,highlight){
    const area=wrap("room");
    for(const item of items){
      const b=button("",()=>{
        const prev=current().rev;
        const icon=b.querySelector("img");
        const origin=stage.getBoundingClientRect(),rect=icon.getBoundingClientRect();
        Promise.resolve(onPick(item)).then(success=>{
          if(!success||current().rev!==prev+1||mode!==2||!stage.isConnected)return;
          const ghost=toy(item.art);
          ghost.className="flight";
          Object.assign(ghost.style,{left:rect.left-origin.left+"px",top:rect.top-origin.top+"px",
            width:rect.width+"px",height:rect.height+"px"});
          stage.append(ghost);
          setTimeout(()=>ghost.remove(),520);
        });
      },"hidden-object");
      b.title=display(item);
      b.setAttribute("aria-label",display(item));
      b.style.left=item.spot[0]+"%";b.style.top=item.spot[1]+"%";
      b.classList.toggle("lit",!!highlight(item));
      b.disabled=!editable();
      b.append(toy(item.art),el("span",raw(display(item))));
      if(item.qty>1)b.append(el("b","×"+(item.qty-item.done)));
      area.append(b);
    }
    stage.append(area);
  }
  function hotel(){
    const kit=current(),plan=kit.plan||{};
    if(playing&&plan.game)return huntBoard();
    const preview=!plan.returnItems;
    const list=plan.returnItems||departureItems(kit);
    const {packed,total}=count(list);
    const complete=!preview && packed===total;
    const additions=!preview&&editable()?count(lateItems(kit)).total:0;
    const game=plan.game,canResume=game&&game.found<5;
    sign(preview?"CHECKOUT   /   PREVIEW":"RETURN JOURNEY",complete?"Welcome home!":"Hotel hunt",preview?total+" packed":packed+" / "+total+" found");
    const tools=wrap("rail");
    const practice=label(canResume?"Resume game":"Play clues",()=>canResume?(playing=true,draw()):challenges());
    const checklist=label(additions?"Review +"+additions:desk.checkLabel(),()=>desk.checks(true),"go");
    const reset=label("Undo",async()=>{
      const {index,done}=recover;
      recover=null;
      await record({...plan,returnItems:list.map((i,k)=>index===k?{...i,done}:i)});
    });
    reset.disabled=!editable()||recover?.rev!==kit.rev;
    if(!complete){
      const items=visibleItems(list).map(({index,spot})=>({...list[index],index,spot}));
      const first=items[0];
      const hidden=list.filter(i=>i.done<i.qty).length-items.length;
      const target=first?display(first):"";
      const short=target.length>34?target.slice(0,33)+"…":target;
      const prompt=hidden>0?hidden+" more waiting":"Pack one at a time";
      const help=label(hint?"Hide labels":"Show labels",()=>{hint=!hint;draw();});
      scatter(items,i=>{
        if(preview)return desk.checks(true);
        recover={index:i.index,done:i.done,rev:kit.rev+1};
        return record({...plan,returnItems:list.map((row,n)=>i.index===n?{...row,done:row.done+1}:row)});
      },()=>hint);
      stage.append(wrap("clue",el("b",preview?"Before you go":prompt),el("span",preview?
        total?"Finish Last check to lock in what you took.":"Pack something first or try a practice round.":
        "Tap "+short+" or any item you have found.")));
      if(preview&&total)tools.append(practice,help,label("My kit",()=>go(0)),checklist);
      else if(preview)tools.append(practice,label("Pack now",()=>go(0),"go"));
      else tools.append(practice,help,reset,checklist);
    }else{
      stage.append(wrap("prize",toy("case"),el("small","RETURN JOURNEY"),el("strong","Back home"),el("b","✓ "+total+" / "+total),el("span",additions?additions+" packed later · review below":"Everything accounted for")));
      tools.append(practice,reset,label("Passport",()=>go(3)),checklist);
    }
    stage.append(tools);
  }

  function leaf(n){spread=(n+4)%4;draw();}
  function booklet(){
    const kit=current(),plan=kit.plan||{},editions=plan.editions||[],scores=plan.scores||{};
    const challenges=spread>=2;
    const earned=Object.values(scores).reduce((a,b)=>a+b,0);
    const summary=challenges?earned+" / 36 stars":editions.length+" / 24 sets";
    for(const page of [0,1]){
      const head=wrap("folio-head",el("small",page?summary:raw(kit.name)),el("strong",page?challenges?"Best rounds":"Outings":"My passport"));
      const leaf=wrap("leaf",head);
      for(let j=0;j<3;j++){
        const n=spread%2*6+page*3+j;
        const card=cases[n];
        const row=wrap("entry");
        const edition=side=>editions.includes(stampId(n,side));
        const unlocked=challenges?scores[n]:edition(0)||edition(1);
        const logo=wrap("postage",picture(n));
        logo.classList.toggle("faded",!unlocked);
        const detail=wrap("details",el("strong",number(n)+"  "+title(n)));
        if(challenges){
          const score=scores[n]||0;
          const b=button("★".repeat(score)+"☆".repeat(3-score)+"  "+(score?"Replay":"Play"),()=>{
            if(plan.game&&plan.game.found<5&&plan.game.n!==n)return challengeSwitch(n);
            if(plan.game?.n===n&&plan.game.found<5){playing=true;go(2);return;}
            mode=2;playRound(n);
          });
          b.disabled=!editable();
          detail.append(el("small",card[0]),b);
        }else for(const side of [0,1]){
          const b=button((edition(side)?"✓ ":"+ ")+card[side*2],()=>choose(n,side));
          if(edition(side))b.classList.add("inked");
          detail.append(b);
        }
        row.append(logo,detail);
        leaf.append(row);
      }
      stage.append(leaf);
    }
    const tip=el("small",challenges?"Play to earn stars":"Add gear to earn stamps");
    const tools=wrap("rail",pageButton(true,()=>leaf(spread-1),"Previous spread"),tip,
      pager(spread,4,leaf,"Spread"),label(challenges?"Sets":"Games",()=>leaf(challenges?0:2)),pageButton(false,()=>leaf(spread+1),"Next spread"));
    stage.append(tools);
  }
  function challengeSwitch(n){
    ui.open("Switch rooms?");
    ui.paper.append(story("warning","Change challenge","This replaces your unfinished round. Your best scores are saved.","danger-slip"));
    ui.actions.append(button("Keep playing",()=>{ui.close();playing=true;go(2);}),
      button("Switch rooms",()=>{ui.close();mode=2;playRound(n);},"primary"));
  }
  function key(event){
    if(!mode)return false;
    if(event.target.tagName==="SELECT")return true;
    if(event.key==="Escape"){
      if(mode===1&&active!==null)turn(belt);
      else if(playing){playing=false;draw();}
      else go(0);
      tabs.children[mode].focus();
    }else if(["ArrowLeft","ArrowRight"].includes(event.key)){
      const dir=event.key==="ArrowLeft"?-1:1;
      if(mode===1)active===null?turn(belt+dir):choose((active+dir+12)%12);
      if(mode===3)leaf(spread+dir);
    }else return true;
    event.preventDefault();
    return true;
  }
  return {paint,key};
}
