import {t,local} from './locale.js';
import {annual} from './poster.js';
import {openGlass} from './glass.js';
import {designs} from './tracery.js';
import {monthOf,localDay,pad,pretty,countLabel,countMoods,litLabel} from './calendar.js';

const $=id=>document.getElementById(id);
function button(label,click) {
  const el=document.createElement('button');
  el.textContent=label;
  el.type='button';
  el.onclick=click;
  return el;
}
const narrow=matchMedia('(max-width: 740px), (max-aspect-ratio: 10/11)');
const phrase=n=>countLabel(n,'pane');
const currentYear=()=>Number(localDay().slice(0,4));
const keyOf=(year,index)=>year+'-'+pad(index+1);

export function mountGallery({store,state,show,changeMonth,review,calendar,message}) {
  let displayed,ticket=0;
  const emptyArt=new Map();
  const current=()=>state().view==='hall';
  const hall=$('hall');
  const background=new Image();
  background.src='art/arcade.webp';

  async function open(date,keepLens=false) {
    const year=Number(date.slice(0,4));
    await paint({
      year,selected:Number(date.slice(-2))-1,lens:keepLens?displayed?.lens||'':''
    });
  }
  // Build an entire quarter offscreen. Keep the old view, its keyboard
  // focus and its controls intact until every pane has finished painting.
  async function paint(next,focus) {
    const token=++ticket;
    const origin=state().view;
    const valid=()=>token===ticket&&state().view===origin;
    const {year,selected,lens}=next;
    const launch=origin!=='hall';
    const label=$('openHall').lastChild;
    const waiting=setTimeout(()=>{if(valid()&&origin===undefined)label.textContent=t('Opening…');},350);
    hall.setAttribute('aria-busy','true');
    try {
      if(!next.rows) {
        const [rows,scenes]=await Promise.all([store.year(year),store.gallery(year),background.decode()]);
        if(!valid())return;
        next={...next,rows,scenes};
      }
      const {rows,scenes}=next;
      const step=narrow.matches?1:3;
      const first=selected-selected%step;
      const at=n=>keyOf(year,n);
      const groups=Array.from({length:12},(_,n)=>rows.filter(r=>monthOf(r.day)===at(n)));
      const hits=list=>list.filter(r=>!lens||lens===r.mood);
      const months=document.createDocumentFragment();
      const lenses=document.createDocumentFragment();
      const arches=document.createDocumentFragment();
      groups.forEach((list,n)=>{
        const title=pretty(at(n)+'-01',{month:'short'});
        const jump=button(title,()=>paint({...next,selected:n},['hallMonths',n]));
        jump.setAttribute('aria-pressed',String(n>=first&&n<first+step));
        jump.title=title+' · '+phrase(hits(list).length);
        if(hits(list).length)jump.className='lit';
        months.append(jump);
      });
      const ready=[];
      for(const m of [{name:'',count:rows.length},...countMoods(rows)]) {
        const index=lenses.childElementCount;
        const el=button((t(m.name)||t('All'))+' '+m.count,()=>{
          paint({...next,lens:m.name===lens?'':m.name},['hallLenses',index]);
        });
        if(m.name) {
          const img=new Image();
          img.src='art/'+m.stone+'.png';img.alt='';
          el.prepend(img);
          ready.push(img.decode());
        }
        el.setAttribute('aria-pressed',String(lens===m.name));
        lenses.append(el);
      }
      const jobs=[];
      for(let n=first;n<first+step;n++) {
        const date=at(n),list=groups[n],matches=hits(list);
        const scene=scenes.find(s=>s.month===date)?.scene;
        const design=designs.find(d=>d.key===scene)||designs[0];
        const arch=button('',async ()=>{
          if(await changeMonth(date)&&current()){
            const back=()=>open(date,true);
            if(list.length)review(back);
            else calendar(back);
          }
        });
        arch.className='arch'+(matches.length?' glowing':'');
        arch.disabled=date>monthOf(localDay());
        arch.dataset.month=date;
        const canvas=document.createElement('canvas');
        canvas.width=630;canvas.height=779;
        const title=document.createElement('strong');
        title.textContent=pretty(date+'-01',{month:'long'});
        const detail=document.createElement('span');
        detail.textContent=arch.disabled?t('Ahead'):!list.length?t('Clear glass'):
          lens?t(lens)+' · '+matches.length+' / '+phrase(list.length):litLabel(list.length);
        arch.title=t(design.name)+' · '+detail.textContent;
        arch.append(canvas,title,detail);
        arches.append(arch);
        jobs.push({canvas,design,matches});
      }
      await Promise.all([...ready,hang(jobs,valid)]);
      if(!valid())return;
      if(step!==(narrow.matches?1:3))return paint(next,focus);
      displayed=next;
      $('hallYear').textContent=year;
      $('olderHall').disabled=year===1000;
      $('newerHall').disabled=year>=currentYear();
      $('hallLeft').disabled=first===0;
      $('hallRight').disabled=first+step>=12;
      $('hallCaption').textContent=rows.length
        ?(lens?local('Only '+lens.toLowerCase()+' days are lit. ','仅点亮「'+t(lens)+'」的日子。','「'+t(lens)+'」の日だけ灯しています。','‘'+t(lens)+'’만 밝혔어요. '):'')+t('Open a window to revisit its month.')
        :t('Choose a past or current month to light your first pane.');
      $('makeYear').disabled=!hits(rows).length;
      $('arches').replaceChildren(arches);
      $('hallMonths').replaceChildren(months);
      $('hallLenses').replaceChildren(lenses);
      if(launch)show('hall',t('Year gallery'));
      if(focus)$(focus[0]).children[focus[1]]?.focus({preventScroll:true});
    } catch {
      if(valid())message(t('Could not hang these windows. Reconnect and try again.'));
    } finally {
      clearTimeout(waiting);
      if(token===ticket){
        hall.setAttribute('aria-busy','false');
        label.textContent=t('Year gallery');
      }
    }
  }
  async function hang(jobs,valid) {
    const image=document.createElement('canvas');
    image.width=1052;image.height=1024;
    let art=state().glass;
    const key=art.key;
    jobs.sort((a,b)=>Number(b.design.key===key)-Number(a.design.key===key));
    for(const {canvas,design,matches} of jobs) {
      const ctx=canvas.getContext('2d');
      const empty=!matches.length&&emptyArt.get(design.key);
      if(empty)ctx.drawImage(empty,0,0);
      else {
        if(art.key!==design.key)art=await openGlass(image,design.key);
        if(!valid())return;
        art.renderInto(image,matches);
        ctx.drawImage(image,65,5,922,895,0,0,630,779);
        if(!matches.length){
          const copy=document.createElement('canvas');
          copy.width=canvas.width;copy.height=canvas.height;
          copy.getContext('2d').drawImage(canvas,0,0);
          emptyArt.set(design.key,copy);
        }
      }
      canvas.dataset.ready='true';
    }
  }
  $('makeYear').onclick=()=>annual({state,show,message,...displayed,
    back:()=>open(keyOf(displayed.year,displayed.selected),true)});
  $('openHall').onclick=()=>open(state().month);
  $('yearHall').onclick=()=>open($('yearNumber').textContent+'-'+state().month.slice(-2));
  $('olderHall').onclick=()=>open(keyOf(displayed.year-1,displayed.selected),true);
  $('newerHall').onclick=()=>open(keyOf(displayed.year+1,displayed.selected),true);
  for(const [id,delta] of [['hallLeft',-1],['hallRight',1]])$(id).onclick=()=>{
    paint({...displayed,selected:displayed.selected+delta*(narrow.matches?1:3)});
  };
  narrow.addEventListener('change',()=>{if(current())paint({...displayed});});
}
