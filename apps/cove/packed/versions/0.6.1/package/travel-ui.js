import {t,currentLanguage,local,summary as localSummary,raw,guest,display,caption,missing} from "./lang.js";
import {figure,story,block,headingStrip} from "./counter.js";
import {element as el} from "./tray.js";
import {clean,validName,validQty,count,toggle,artFor,missingNote,suggest} from "./kit.js";
import {bags,weather,routes,bag,person,owner,peopleFor,itemLabel,defaults,detect,buildList,gapRows,
  planSummary,rooms,departureChecks,departureItems,lateItems,gapPrompt,parseAI} from "./travel.js";

function choices(labels,value) {
  const node=el("select");
  for(const [n,label] of labels.entries()) node.append(new Option(t(label),n));
  node.value=String(value);
  return node;
}
function labelFor(kit) {
  const list=kit.plan?.returnItems;
  return !list ? "Last check" : list.every(i=>i.qty===i.done) ? "Home stamp" : "Return sweep";
}
function ticket(title,subtitle,art) {
  return story(art,title,subtitle);
}

export function travelDesk(ui) {
  const {current,open,save,button,field,line,input,number,tip,actions,paper,error,
    emptyTrip,editKit,tripsMenu,editable,chatMenu,draft,review,supports,host} = ui;
  let operation;
  function planner(fresh=false, previous) {
    const kit=current();
    const settings=structuredClone(previous?.settings || (!fresh && kit.plan?.settings) || {...defaults(),people:fresh?["Me"]:peopleFor(kit)});
    open(fresh ? "Plan a trip" : "Trip planner",fresh ? tripsMenu : editKit);
    const title=input(previous?.title ?? (fresh ? "" : kit.name));
    title.placeholder=t("Trip name");
    const days=number(settings.days), wash=number(settings.wash,0);
    days.max=60;
    wash.max=30;
    const example=el("textarea");
    example.rows=2;
    example.maxLength=12000;
    example.value=previous?.source || "";
    example.placeholder=t("5 nights in Kyoto, hiking, rain, laundry every 3 days");
    const people=choices(["Solo","Two travelers","Three travelers","Four travelers"],settings.people.length-1);
    const guests=el("div",undefined,"guests");
    const names=Array.from({length:4},(_,n)=>input(guest(settings.people[n] || (n ? "Traveler "+(n+1) : "Me")),20));
    function drawNames() {
      guests.replaceChildren();
      names.slice(0,Number(people.value)+1).forEach((node,n)=>guests.append(field("Traveler "+(n+1),node)));
    }
    people.onchange=drawNames;
    drawNames();
    const forecast=el("div",undefined,"forecast"), options=el("div",undefined,"route-grid");
    function switches(group,flags,all) {
      group.replaceChildren();
      for (const [name,art] of all) {
        const b=button(name,()=>{
          const index=flags.indexOf(name);
          if(index<0) flags.push(name); else flags.splice(index,1);
          b.setAttribute("aria-pressed",String(flags.includes(name)));
        });
        b.setAttribute("aria-pressed",String(flags.includes(name)));
        if(art)b.prepend(figure(group===options?routes.findIndex(r=>r[0]===name):art));
        group.append(b);
      }
    }
    const draw=()=>{
      switches(forecast,settings.weather,Object.keys(weather).map(k=>[k,({Rain:"umbrella",Cold:"scarf",Heat:"sun",Wind:"coat"})[k]]));
      switches(options,settings.routes,routes);
    };
    draw();
    const summary=tip("");
    function updateSummary() {
      const cycle=Math.min(days.valueAsNumber, wash.valueAsNumber || days.valueAsNumber);
      summary.textContent=t(Number.isInteger(cycle) && cycle>0 && cycle<=60 ?
        "Pack for "+cycle+" day"+(cycle===1?"":"s")+" between washes."+(days.valueAsNumber>2?" Add one spare pair of socks and underwear.":"") : "");
    }
    days.oninput=wash.oninput=updateSummary;
    updateSummary();
    const info=tip("Optional. Only your chosen settings are saved.");
    const notes=block("fold",headingStrip("Itinerary","01"),field("Trip name",title),
      field("Itinerary & weather",example),button("Read details locally",()=>{
        if (!clean(example.value)) return error("Enter an itinerary or a weather description.");
        const match=detect(example.value);
        if (match.days) days.value=match.days;
        if (match.party) {people.value=match.party-1;drawNames();}
        if (match.wash!==undefined) wash.value=match.wash;
        if (match.routes.length) settings.routes=match.routes;
        if (match.weather.length) settings.weather=match.weather;
        draw();
        updateSummary();
        info.textContent=localSummary(t([match.days && match.days+" days",match.party && match.party+" travelers",match.wash!==undefined && (match.wash ? "Wash every "+match.wash+" days" : "No laundry"),
          ...match.routes,...match.weather].filter(Boolean).join(" · ") || "No obvious matches. Choose your settings below."));
      }), info,headingStrip("Packing cycle","02"),
      line(field("Days",days),field("Wash every (days)",wash)),tip("Use 0 for no laundry."),summary,
      headingStrip("Travelers","03"),field("Party",people),guests);
    const activity=block("fold",headingStrip("Weather","04"),forecast,headingStrip("Activities","05"),options);
    paper.append(block("foldout",notes,activity));
    actions.append(button("Preview kit",()=>{
      const label=clean(title.value);
      if (!validName(label)) return error("Enter a trip name.",title);
      settings.days=days.valueAsNumber;
      settings.wash=wash.valueAsNumber;
      if(!Number.isInteger(settings.days) || settings.days<1 || settings.days>60 ||
        !Number.isInteger(settings.wash) || settings.wash<0 || settings.wash>30) return error("Choose 1–60 days and a wash interval of 0–30 days.");
      settings.people=names.slice(0,Number(people.value)+1).map((input,n)=>{
        const original=settings.people[n]||(n?"Traveler "+(n+1):"Me");
        return input.value===guest(original)?original:clean(input.value);
      });
      if (settings.people.some(name=>!name) || new Set(settings.people).size!==settings.people.length) return error("Give each traveler a distinct name.");
      if(!fresh && kit.items.some(i=>person(i)>=settings.people.length)) return error("Reassign the other travelers’ items first, or plan a new trip.");
      const base=fresh ? emptyTrip(label,[]) : {...kit,name:label};
      const rows=gapRows(buildList(settings),base.items);
      review({heading:"Your packing plan",rows,base,settings,back:()=>planner(fresh,{title:label,settings,source:example.value})});
    },"primary"));
  }

  function assignment(item,wrap) {
    const people=peopleFor(current());
    const who=choices(["Shared",...people.map(p=>raw(guest(p)))],person(item)+1);
    const where=choices(bags,bag(item));
    wrap.append(line(field("Traveler",who),field("Bag",where)));
    let fixed=!!item.name;
    where.onchange=()=>{fixed=true;};
    const read=()=>({person:Number(who.value)-1,bag:Number(where.value)});
    read.guess=art=>{
      if(fixed)return;
      const carry={compass:3,tripod:3,tote:3,aid:3,binoculars:3,keys:0,plugs:0,mask:0,clock:0,memory:1,teddy:1,pillow:1};
      where.value=String(carry[art]??bag({art}));
    };
    return read;
  }
  function countControl(item,label,change) {
    const full=item.done===item.qty, multiple=item.qty>1;
    const b=button("",()=>change(toggle(item).done,true),"list-button");
    b.setAttribute("aria-pressed",item.done && !full?"mixed":String(full));
    b.disabled=!editable();
    b.append(figure(item.art),el("span",raw(label)),el("strong",full&&!multiple?"✓":item.done+"/"+item.qty));
    if(!multiple || !editable()) return b;
    b.title=t(full?"Clear count for "+label:"Mark all "+label);
    const minus=button("−",()=>change(item.done-1)),plus=button("+",()=>change(item.done+1));
    minus.disabled=!item.done;
    plus.disabled=full;
    minus.setAttribute("aria-label",t("One fewer "+label));
    plus.setAttribute("aria-label",t("One more "+label));
    const row=line(minus,b,plus);
    row.classList.add("piece-controls");
    return row;
  }
  function organize(selected=0,restore) {
    const kit=current(), people=peopleFor(kit);
    open("By bag",editKit);
    const who=choices(["Everyone","Shared",...people.map(p=>raw(guest(p)))],selected);
    who.onchange=()=>organize(Number(who.value));
    const visible=item=>!selected || person(item)===selected-2;
    const {packed,total}=count(kit.items.filter(visible));
    paper.append(ticket(raw(kit.name),packed+" / "+total+" packed · "+(total-packed)+" left","bag"),field("Traveler",who));
    if(total&&editable())paper.append(button("Move gear",()=>moveGear(selected),"move"));
    if (!total) paper.append(story("tote","No items assigned","Choose a traveler and bag in Edit item.","empty-slip"));
    for(const [index,name] of bags.entries()) {
      const members=kit.items.filter(i=>visible(i) && bag(i)===index);
      if (!members.length) continue;
      const stats=count(members);
      const block=el("section",undefined,"bag-group");
      block.append(line(headingStrip(name,"0"+(index+1)),el("strong",stats.packed+" / "+stats.total)));
      for(const item of members) {
        block.append(countControl(item,caption(item,people),(done,toggled)=>{
          const at=kit.items.indexOf(item);
          // Keep the starting partial count through repeated all/none taps.
          const before=toggled&&restore?.toggled&&restore.at===at?restore.done:item.done;
          const undo=before!==done?{at,done:before,toggled}:undefined;
          const items=kit.items.map(i=>i===item?{...i,done}:i);
          redraw({...kit,items},()=>organize(selected,undo));
        }));
      }
      if(editable()) {
        const complete=stats.packed===stats.total;
        const all=button(complete?"Bag packed ✓":"Pack this bag",()=>{
          const items=kit.items.map(i=>members.includes(i)?{...i,done:i.qty}:i);
          save({...kit,items},{message:local(name+" packed",t(name)+"已装好",t(name)+"は準備完了",t(name)+" 완료"),reversible:true,animate:true});
        });
        all.disabled=complete;
        block.append(all);
      }
      paper.append(block);
    }
    if(restore && editable()) {
      const {at,done}=restore;
      const item=kit.items[at];
      const undo=button("Undo "+done+"/"+item.qty,()=>{
        const items=kit.items.map(i=>i===item?{...i,done}:i);
        redraw({...kit,items},()=>organize(selected));
      },"undo-count");
      undo.title=t("Restore "+caption(item,people)+" to "+done+"/"+item.qty);
      actions.append(undo);
    }
    actions.append(button(labelFor(kit),checks,"primary"));
  }
  function moveGear(selected){
    const kit=current(),people=peopleFor(kit);
    open("Move gear",()=>organize(selected));
    const traveler=choices(["Keep traveler","Shared",...people.map(p=>raw(guest(p)))],0);
    const target=choices(["Keep bag",...bags],0);
    const picked=new Set();
    const visible=kit.items.filter(i=>!selected||person(i)===selected-2);
    const summary=el("strong",undefined,"summary");
    const transfer=button("Move selected",()=>{
      const items=kit.items.map(i=>picked.has(i)?{...i,
        bag:target.value==="0"?bag(i):Number(target.value)-1,
        person:traveler.value==="0"?person(i):Number(traveler.value)-2}:i);
      save({...kit,items},{message:"Moved "+count([...picked]).total+" pieces",reversible:true,go:Math.floor(kit.items.findIndex(i=>picked.has(i))/6)});
    },"primary");
    const rows=[];
    function update(){
      const total=count([...picked]).total;
      summary.textContent=t(total+" selected");
      transfer.disabled=!total||![...picked].some(i=>
        (target.value!=="0"&&Number(target.value)-1!==bag(i))||(traveler.value!=="0"&&Number(traveler.value)-2!==person(i)));
      rows.forEach((b,n)=>b.setAttribute("aria-pressed",String(picked.has(visible[n]))));
    }
    traveler.onchange=target.onchange=update;
    paper.append(story("tote","Change assignment","Choose a destination and tap the pieces to move. Packed counts stay the same."),
      line(field("Traveler",traveler),field("Bag",target)),
      line(button("Select all",()=>{visible.forEach(i=>picked.add(i));update();}),button("Clear",()=>{picked.clear();update();})));
    for(const item of visible){
      const b=button("",()=>{
        if(picked.has(item))picked.delete(item);else picked.add(item);
        update();
      },"list-button");
      b.append(figure(item.art),block("move-label",el("b",raw(caption(item,people))),el("small",bags[bag(item)],"bag-label")),el("strong","×"+item.qty));
      rows.push(b);
      paper.append(b);
    }
    actions.append(summary,transfer);
    update();
  }
  function redraw(next,view) {
    const offset=paper.scrollTop;
    const index=[...paper.querySelectorAll("button")].indexOf(document.activeElement);
    return save(next,{back:()=>{
      view();
      paper.scrollTop=offset;
      const target=paper.querySelectorAll("button")[index];
      const control=target?.disabled?target.closest(".piece-controls")?.querySelector(".list-button"):target;
      control?.focus({preventScroll:true});
    }});
  }

  function checks(fromRoom=false) {
    const kit=current();
    const plan=kit.plan || {};
    if(plan.returnItems) return sweep();
    open("Last check",editKit);
    const {packed,total}=count(kit.items);
    const tasks=departureChecks(kit);
    const marked=plan.checked || [];
    const done=tasks.filter(t=>marked.includes(t)).length;
    paper.append(ticket("Before you leave",packed+" of "+total+" items · "+done+"/"+tasks.length+" checks","passport"));
    if(packed<total) {
      paper.append(tip((total-packed)+" still to pack. Your return list will only include the "+packed+" already packed."),button("Review by bag",()=>organize()));
    }
    for (const task of tasks) {
      const on=marked.includes(task);
      const b=button("",()=>{
        const checked=on ? marked.filter(t=>t!==task) : [...marked,task];
        redraw({...kit,plan:{...plan,checked}},()=>checks(fromRoom));
      },"list-button task");
      b.setAttribute("aria-pressed",String(on));
      b.disabled=!editable();
      b.append(el("strong",on ? "✓" : "○"),el("span",task));
      paper.append(b);
    }
    paper.append(tip("Finish these checks to freeze a return list. You can still edit your outgoing kit separately."));
    if(editable()) {
      const leave=button("Start return list",()=>{
        const returnItems=departureItems(kit);
        save({...kit,plan:{...plan,returnItems}},{back:fromRoom?undefined:sweep});
      },"primary");
      leave.disabled=!packed || done!==tasks.length;
      actions.append(leave);
    }
  }
  function sweep() {
    const kit=current(), plan=kit.plan, list=plan.returnItems;
    const {packed,total}=count(list);
    const home=total===packed;
    const amend=items=>redraw({...kit,plan:{...plan,returnItems:items}},sweep);
    open(home ? "Home stamp" : "Return sweep",editKit);
    if (home) paper.append(el("div","BACK HOME","stamp"));
    paper.append(ticket(raw(kit.name),packed+" / "+total+" recovered",home?"case":"pouch"),
      tip(home?"Everything you took is accounted for. Reuse the outgoing kit for your next trip.":
        "Check what came with you, room by room. The outgoing checklist stays intact."));
    const extra=lateItems(kit);
    if(extra.length && editable()){
      paper.append(button("Review late additions · "+count(extra).total,()=>{
        open("Late additions",sweep);
        paper.append(ticket("Packed later","Keep your recovered items and souvenirs.","tote"),
          tip("These quantities are above your return list. Include only what you actually took. Renamed items may appear again."));
        const toggles=extra.map(i=>{
          const b=button("",()=>{b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));},"list-button");
          b.setAttribute("aria-pressed","true");
          b.append(figure(i.art),el("span",raw(display(i))),el("strong","+"+i.qty));
          paper.append(b);
          return b;
        });
        actions.append(button("Include selected",()=>{
          const chosen=extra.filter((i,n)=>toggles[n].getAttribute("aria-pressed")==="true");
          if(!chosen.length)return error("Choose at least one item.");
          const items=list.map(i=>({...i}));
          for(const fresh of chosen){
            const existing=items.find(i=>!i.souvenir&&i.name===fresh.name&&i.qty+fresh.qty<=99);
            if(existing)existing.qty+=fresh.qty;
            else items.push(fresh);
          }
          if(items.length>80)return error("Choose fewer items. The return list can hold 80 entries.");
          save({...kit,plan:{...plan,returnItems:items}},{back:sweep});
        },"primary"));
      }));
    }
    for(const [n,[title,clue]] of rooms.entries()) {
      const entries=list.filter(i=>i.room===n);
      if(!entries.length) continue;
      const group=el("section",undefined,"bag-group");
      group.append(headingStrip(title,"0"+(n+1)),tip(clue));
      for (const i of entries) {
        group.append(countControl(i,display(i),done=>amend(list.map(t=>t===i?{...i,done}:t))));
      }
      paper.append(group);
    }
    if (editable() && list.length<80) paper.append(button("Add a souvenir",()=>{
      open("Souvenir",sweep);
      const name=input(""), qty=number(1);
      paper.append(story("gift","New souvenir","Only added to your return list."),field("Item",name),field("Quantity",qty));
      actions.append(button("Add to return list",()=>{
        const label=clean(name.value);
        if(!validName(label)||!validQty(qty.valueAsNumber)) return error("Enter a name and quantity from 1 to 99.");
        amend([...list,{name:label,art:artFor(label),qty:qty.valueAsNumber,done:0,room:4,souvenir:true}]);
      },"primary"));
    }));
    if(home && editable()) actions.append(button("Reuse kit",()=>ui.reuse(),"primary"));
    else if(!home) actions.append(button("Review missing",()=>draft(
      missing({name:kit.name+local(" · return journey"," · 返程"," · 帰り道"," · 귀가"),items:list.map(i=>({...i,name:display(i)}))}),sweep),"primary"));
  }

  function gapCheck(previous) {
    const kit=current();
    const settings=kit.plan?.settings;
    open("Check for gaps",chatMenu);
    const details=el("textarea");
    details.rows=3;
    details.maxLength=2000;
    details.value=previous?.details??(settings ? localSummary(planSummary(settings)) : "");
    details.placeholder=t("6 nights in a mountain cabin. Hiking and photography.");
    const inventory=el("textarea");
    inventory.rows=4;
    inventory.maxLength=6000;
    inventory.value=previous?.inventory??kit.items.map(i=>i.qty+" × "+caption(i,peopleFor(kit))).join("\n");
    let target;
    const back=()=>gapCheck({details:details.value,inventory:inventory.value,target:target?.value});
    const result=tip("");
    const local=button("Check locally",()=>{
      const found=detect(details.value);
      const options=settings || defaults();
      const config={...options,days:found.days??options.days,wash:found.wash??options.wash,
        routes:found.routes.length?found.routes:options.routes,weather:found.weather.length?found.weather:options.weather};
      const proposed=gapRows(buildList(config),kit.items);
      const extras=suggest(details.value,[...kit.items,...proposed]).filter(i=>i.reason!=="List");
      review({heading:"Local suggestions",base:kit,rows:[...proposed,...extras],back});
    });
    paper.append(ticket("One more look","Local rules work without a model.","binoculars"),
      field("Trip details",details),field("Existing items for AI",inventory),result);
    actions.append(local);
    const canLocal=supports("ai.generateLocal"), canAI=supports("ai.generate");
    if ((!canAI && !canLocal) || !supports("ai.cancel")) {
      inventory.parentElement.hidden=true;
      result.textContent=t("AI is unavailable here. Check locally against the trip details and saved kit.");
      return;
    }
    target=choices(["On this device","Cove’s selected model"],canLocal?0:1);
    if(previous?.target==="1"&&canAI)target.value="1";
    target.options[0].disabled=!canLocal;
    target.options[1].disabled=!canAI;
    const explanation=tip("");
    target.onchange=()=>{
      explanation.textContent=t(target.value==="0" ?
        "Only the two fields above are included. A local model is required." :
        "The two fields above will go to your selected model, which may be remote. Remove anything private first.");
    };
    target.onchange();
    paper.append(field("AI target",target),explanation);
    const send=button("Ask AI",async()=>{
      if (operation) {cancel();return;}
      if (!clean(details.value)) return error("Describe your trip before asking AI.");
      const useLocal=target.value==="0";
      const method=useLocal?"generateLocal":"generate";
      if(!supports("ai."+method) || !supports("ai.cancel")) return error("AI access changed. Check locally instead.");
      const job={reset};
      operation=job;
      function reset() {
        operation=null;
        send.textContent=t("Ask AI");
        local.disabled=details.disabled=target.disabled=inventory.disabled=false;
        for(const node of actions.children) node.disabled=false;
      }
      for(const node of actions.children) node.disabled=node!==send;
      details.disabled=inventory.disabled=target.disabled=true;
      result.textContent=t("Checking your kit…");
      send.textContent=t("Cancel");
      try {
        const response=await host.ai[method](gapPrompt(details.value,inventory.value,currentLanguage()));
        if(operation!==job) return;
        const rows=parseAI(response,kit.items);
        reset();
        if(!rows.length) {result.textContent=t("No new items found. Try a local check.");return;}
        review({heading:"AI suggestions",base:kit,rows,back});
      } catch {
        if (operation!==job) return;
        reset();
        result.textContent=t("No usable AI response. Try a local check or another configured model.");
      }
    },"primary");
    jobStatus=result;
    actions.append(send);
  }
  let jobStatus;
  function cancel() {
    if(!operation) return;
    operation.reset();
    jobStatus.textContent=t("Check canceled. Your kit has not changed.");
    host.ai.cancel().catch(()=>{});
  }
  return {planner,organize,checks,gapCheck,cancel,assignment,checkLabel:()=>labelFor(current())};
}
