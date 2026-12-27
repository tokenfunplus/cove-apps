import {t,raw} from "./lang.js";
import {element as el,toy} from "./tray.js";
import {labels,count,preset} from "./kit.js";

export const families=[
  ["Travel","case passport bag wallet ticketpass map keys tote compass book"],
  ["Wear","shoe shirt socks coat cap trousers underwear pajamas swim scarf gloves shades"],
  ["Tech","camera phones charger laptop phone battery adapter cable memory tripod clock"],
  ["Outdoors","bottle umbrella tent sleeping lamp binoculars goggles snorkel towels sun snack"],
  ["Comfort","pouch laundry aid mask pillow brush teddy plugs gift"]
];
const tickets=[
  ["Accessory","Add item","Edit item","Souvenir"],
  ["Inventory","Edit kit","View kit","Quick pack","By bag","Move gear"],
  ["Departure","Plan a trip","Trip planner","Your packing plan","New trip","Trips","Reuse kit","Rename trip"],
  ["Check out","Last check","Return sweep","Home stamp","Late additions"],
  ["Airmail","Cove Chat","Review draft","Ask Cove","Find items","Review items","Check for gaps","AI suggestions","Local suggestions"],
  ["Receipt","Saved kit","Review changes"],
  ["Caution","Remove item?","Remove trip?","Switch rooms?"],
  ["Play set","Room challenges"]
];

export function heading(sheet,title){
  const family=tickets.find(group=>group.slice(1).includes(title))?.[0]||"Outing";
  sheet.dataset.family=family.toLowerCase().replaceAll(" ","-");
  sheet.dataset.form=title.toLowerCase().replace(/[?]/g,"").replaceAll(" ","-");
  sheet.querySelector("#series").textContent=t(family);
  sheet.querySelector("#heading").textContent=t(title);
}

export function block(cls,...nodes){
  const box=el("div",undefined,cls);
  box.append(...nodes);
  return box;
}
export function headingStrip(title,index){
  const row=el("h3",undefined,"chapter");
  row.append(el("b",index),el("span",title));
  return row;
}
export function figure(art){
  const image=typeof art==="number"?el("img"):toy(art);
  if(typeof art==="number"){
    image.src="art/case-"+art+".webp";
    image.alt="";
    image.draggable=false;
  }
  return block("mold",image);
}

export function story(art,title,detail,style=""){
  const label=block("print-copy",el("strong",title),el("small",detail));
  return block("dispatch "+style,figure(art),label);
}

export function control(label,node){
  const wrapper=el(node.type==="number"?"div":"label",undefined,"field");
  wrapper.append(el("span",label,"caption"));
  node.setAttribute("aria-label",t(label));
  if(node.type==="number"){
    const buttons=[-1,1].map(delta=>{
      const b=el("button",delta===1?"+":"−","dial");
      b.type="button";
      b.setAttribute("aria-label",t((delta===1?"Increase ":"Decrease ")+label));
      b.onclick=e=>{
        e.preventDefault();
        const previous=Number.isFinite(node.valueAsNumber)?node.valueAsNumber:Number(node.min);
        node.value=String(Math.min(Number(node.max),Math.max(Number(node.min),Math.round(previous+delta))));
        node.dispatchEvent(new Event("input",{bubbles:true}));
      };
      return b;
    });
    wrapper.append(block("dial-bank",buttons[0],node,buttons[1]));
  }else if(node.tagName==="SELECT"){
    const base=el("span",undefined,"selector");
    base.append(node);
    wrapper.append(base);
  }else wrapper.append(node);
  return wrapper;
}

export function makeShelf({button,grid}){
  const bar=block("catalog-tabs");
  const tally=el("small");
  const shelf=block("rack",block("rack-head",el("h3","Miniatures"),tally),bar,grid);
  const buttons=[];
  const tabs=[["All",Object.keys(labels).join(" ")],...families];
  for(const [name,values] of tabs){
    const toggle=button(name,()=>{
      const items=values.split(" ");
      for(const node of grid.children)node.hidden=!items.includes(node.dataset.art);
      for(const b of buttons)b.setAttribute("aria-pressed",String(b===toggle));
      tally.textContent=t(items.length+" pieces");
    });
    buttons.push(toggle);
    bar.append(toggle);
  }
  buttons[0].setAttribute("aria-pressed","true");
  tally.textContent=t(Object.keys(labels).length+" pieces");
  return shelf;
}

export function previewCard(){
  const serial=el("small",undefined,"serial");
  const stamp=el("strong",undefined,"punch-count");
  const name=el("b",undefined,"part-title");
  const mold=figure("gift");
  const box=block("catalog-preview",serial,mold,name,stamp);
  box.setAttribute("aria-hidden","true");
  let last;
  function draw(art,label,qty,done){
    if(art!==last){
      mold.replaceChildren(toy(art));
      last=art;
    }
    serial.textContent=t("Nº "+String(Object.keys(labels).indexOf(art)+1).padStart(2,"0"));
    name.textContent=label.trim()||t(labels[art]);
    const total=Number(qty),packed=Number(done);
    const ok=Number.isInteger(total)&&total>0&&total<=99&&Number.isInteger(packed)&&packed>=0&&packed<=total;
    stamp.textContent=t(ok?packed+" / "+total:"Check");
  }
  return {box,draw};
}

export function loanTicket(kit){
  const {packed,total}=count(kit.items);
  return story("scale",raw(kit.name),packed+" of "+total+" packed","log-ticket");
}
export function presetCard(title){
  const covers={"City break":0,Beach:2,Hiking:1,Business:5,"Long flight":3,"Rainy days":"umbrella","Kyoto classics":"case","Empty kit":"gift"};
  const pieces=countPreset(title);
  const card=block("choice",figure(covers[title]),block("choice-name",el("b",title),el("small",pieces?pieces+" pieces":"Start fresh")));
  return card;
}
function countPreset(title){return count(preset(title)).total;}
