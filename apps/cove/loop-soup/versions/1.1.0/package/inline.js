'use strict';
const $=id=>document.getElementById(id);
const keys=['en','zh','ja','ko'];
let lang='en',which=0,items=[],animation,showEnds=false,playing=false,index=0,still=false,selected;
const text=k=>words[lang][k];
function labels(){
  document.documentElement.lang=lang==='zh'?'zh-Hans':lang;
  $('language').textContent=({en:'EN',zh:'中',ja:'日',ko:'한'})[lang];
  $('language').setAttribute('aria-label',text('lang'));
  $('open').textContent=text('openPanel');
  $('toggle').textContent=text(playing?'pause':'play');
  $('ends').textContent=text(showEnds?'flipbook':'ends');
  $('ends').setAttribute('aria-pressed',showEnds);
  if(!selected)return;
  const {caption,mode,duration,fps,limit,plays}=selected;
  $('meta').textContent=mode&&fps?duration.toFixed(2)+text('seconds')+' · '+text(mode)+(plays>1?' · '+plays+'×':'')+' · '+fps+' fps'+(limit?' · '+text('budget')+' '+limit+' KiB':''):items[which].detail;
  $('line').textContent=text('caption')+' — '+(caption||text('none'));
  Array.from($('strip').children).forEach((b,i)=>{
    b.setAttribute('aria-label',text('frame')+' '+(i+1));
    b.firstChild.setAttribute('aria-label',text('frame')+' '+(i+1));
  });
}
function animate(){
  clearInterval(animation);labels();
  if(!selected?.image)return;
  const {image,duration}=selected;
  const w=image.width/4,h=image.height/3;
  const frame=i=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    c.getContext('2d').drawImage(image,i%4*w,Math.floor(i/4)*h,w,h,0,0,w,h);
    c.setAttribute('aria-label',text('frame')+' '+(i+1));return c;
  };
  if(!$('strip').children.length){
    for(let i=0;i<12;i++){
      const b=document.createElement('button');b.type='button';b.append(frame(i));
      b.onclick=()=>{index=i;showEnds=false;playing=false;animate()};
      $('strip').append(b);
    }
  }
  labels();
  const draw=()=>{
    Array.from($('strip').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    $('film').replaceChildren(frame(index));
  };
  $('film').classList.toggle('pair',showEnds);
  if(showEnds){$('film').replaceChildren(frame(11),frame(0));return}
  draw();
  if(playing)animation=setInterval(()=>{
    index=(index+1)%12;draw();
  },Math.min(700,Math.max(80,duration*1000/12)));
}
function cardFields(item){
  const lines=item.content.split('\n');
  const value=key=>lines.find(l=>l.startsWith(key+': ')||l.startsWith(key+' / '))?.split(': ').slice(1).join(': ');
  const direction=value('Playback direction')||item.detail?.split('·')[1]?.trim();
  const mode=['forward','reverse','bounce'].find(k=>keys.some(l=>words[l][k]===direction));
  const fps=Number(value('FPS')||item.detail?.match(/(\d+)\s*fps/i)?.[1]);
  const field=(lines[0].startsWith('Loop Soup #')?lines[3]:lines[0])?.match(/^Caption(?: \/ [^:]+)?: (.*)$/);
  let caption='';
  if(field){
    try{caption=JSON.parse(field[1])}catch{caption=field[1]}
  }else{
    const old=lines.slice(5).join('\n');
    const source=keys.find(l=>old.startsWith(words[l].caption+' — '));
    caption=source?old.slice(words[source].caption.length+3):old;
    if(source&&caption===words[source].none)caption='';
  }
  const limit=parseInt(value('Target file size (KiB)'),10);
  return {caption,mode,fps,limit,plays:Number(value('Plays'))||1,duration:parseFloat(value('Duration'))||parseFloat(item.detail)||2};
}
async function choose(i){
  clearInterval(animation);which=i;index=0;showEnds=false;playing=!still;
  const item=items[i];
  const {id}=savedReference(item.content);
  const target=selected={id};
  Object.assign(target,cardFields(item));
  const tag=' · #'+id;
  const stop=item.label.lastIndexOf(tag);
  $('title').textContent=target.limit&&stop>0?item.label.slice(0,stop+tag.length):item.label;
  $('tabs').hidden=items.length<2;
  [...$('tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  $('open').hidden=!id||!cove.supports('ui.openPanelWithDraft');
  $('strip').replaceChildren();
  $('film').hidden=$('toggle').hidden=$('ends').hidden=true;
  labels();
  const url=item.previews?.[0]?.image;
  if(!/^data:image\/(webp|png);base64,/.test(url))return;
  const image=new Image();image.src=url;
  try{await image.decode()}catch{return}
  if(target!==selected)return;
  selected.image=image;
  $('film').hidden=$('toggle').hidden=$('ends').hidden=false;
  animate();
}
(async()=>{
  await cove.ready;
  items=cove.ui.getContext().snapshot?.items||[];
  if(!items.length){$('card').textContent=text('noRecord');return}
  lang=savedReference(items[0].content).lang;
  still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  $('language').onclick=()=>{lang=keys[(keys.indexOf(lang)+1)%4];animate()};
  $('toggle').onclick=()=>{showEnds=false;playing=!playing;animate()};
  $('ends').onclick=()=>{showEnds=!showEnds;playing=false;animate()};
  $('open').onclick=async()=>{
    try{await cove.ui.openPanelWithDraft(selected.id)}catch{$('line').textContent=text('chatFail')}
  };
  items.forEach((item,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent='#'+(i+1);b.title=item.label;
    b.onclick=()=>choose(i);$('tabs').append(b);
  });
  await choose(0);
  if(cove.supports('ui.setInlineHeight')){
    let last;
    new ResizeObserver(()=>{
      const n=Math.min(600,$('card').offsetHeight+1);
      if(last!==n){last=n;cove.ui.setInlineHeight(n).catch(()=>{})}
    }).observe($('card'));
  }
})().catch(()=>{$('card').textContent=text('initFail')});
