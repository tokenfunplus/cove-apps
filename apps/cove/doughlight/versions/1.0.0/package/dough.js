// Recipe math and wall-clock transitions. Timers never advance a step on their own.
const MIN = 60000;
const sum = values => values.reduce((a,b)=>a+b,0);
const amount = (recipe, kind) => sum(recipe.ingredients.filter(i=>!kind || i.kind===kind).map(i=>i.g));
const liquid = r => amount(r,'water') * 100 / amount(r,'flour');
const total = r => sum(r.steps.map(s=>s.min));
const round = (value, digits=2) => Number(value.toFixed(digits));
function scaled(recipe, flour, percent=liquid(recipe)) {
  const base = amount(recipe,'flour'), water = amount(recipe,'water');
  return {...recipe, ingredients:recipe.ingredients.map(i=>({...i, g:i.g * (
    i.kind==='water' ? flour*percent/(100*water) : flour/base
  )}))};
}
function newPlan(recipe, target) {
  return {recipe,target, state:'planned', elapsed:0, anchor:null, actual:[], checks:[], extra:0,
    index:0, logs:[], notes:'', rating:0};
}
function schedule(b, now=Date.now()) {
  const times = b.actual.map(a=>a.start);
  let cursor = b.target - total(b.recipe)*MIN;
  if (b.state==='done') return [...times,b.finished];
  if (b.state!=='planned') {
    times.push(b.start);
    cursor = (b.anchor ?? now) + (b.recipe.steps[b.index].min + b.extra)*MIN - b.elapsed;
  }
  for (let i=times.length; i<b.recipe.steps.length; i++) {
    times.push(cursor);
    cursor += b.recipe.steps[i].min*MIN;
  }
  return [...times,cursor];
}
function elapsed(b,now) { return b.elapsed + (b.anchor===null?0:Math.max(0,now-b.anchor)); }
function transition(b, action, now=Date.now(), val) {
  const n = structuredClone(b);
  if (action==='start' && b.state==='planned') {
    n.state='active'; n.anchor=n.start=now;
  } else if (action==='pause' && b.state==='active') {
    n.elapsed=elapsed(b,now); n.anchor=null; n.state='paused';
  } else if (action==='resume' && b.state==='paused') {
    n.anchor=now; n.state='active';
  } else if (['active','paused'].includes(b.state)) {
    const used=elapsed(b,now);
    if (action==='extend') n.extra=used/MIN+val-b.recipe.steps[b.index].min;
    if (action==='next') {
      n.actual.push({start:b.start, end:now, ms:val??used});
      n.elapsed=n.extra=0;
      n.start=n.anchor=now;
      n.index++;
      if (n.index===n.recipe.steps.length) {
        n.state='done'; n.finished=now; n.anchor=null;
      } else n.state='active';
    }
  }
  return n;
}
function nextMorning(r,now=Date.now()) {
  const day=new Date(now+total(r)*MIN);
  day.setHours(9,0,0,0);
  if (+day<now+total(r)*MIN) day.setDate(day.getDate()+1);
  return +day;
}
const esc = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (selector,root=document)=>root.querySelector(selector);
const $$ = (selector,root=document)=>Array.from(root.querySelectorAll(selector));
const supported = method=>!!window.cove?.supports?.(method);
const pad = number=>String(number).padStart(2,'0');
const clock = ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
const dateLabel = (ms,year=false)=>new Date(ms).toLocaleDateString(lang==='zh'?'zh-CN':lang,{month:'short',day:'numeric',weekday:'short',...(year?{year:'numeric'}:{})});
const stamp = ms=>dateLabel(ms)+' · '+clock(ms);
const duration = min=>[min>=60?Math.floor(min/60)+t('h'):'',min%60||!min?(min%60)+t('m'):''].filter(Boolean).join(' ');
const gramLabel=g=>round(g,g<1?3:2)+' g';
function table(r,check=false,checks=[]) {
  const flour=amount(r,'flour');
  return `<div class="ingredients">${r.ingredients.map(({name,g},i)=>{
    const row=`<span>${esc(name)}</span><small>${round(100*g/flour)}%</small><b>${gramLabel(g)}</b>`;
    return check?`<label><input type="checkbox" data-check="${i}" ${checks.includes(i)?'checked':''}>${row}</label>`:`<div>${row}</div>`;
  }).join('')}<div class="sum"><strong>${t('allIn')}</strong><b>${round(amount(r))} g</b></div></div>`;
}
function parseCard(item) {
  try {
    const p=JSON.parse(item.content), r=p.recipe;
    if(!['zh','en','ja','ko'].includes(p.lang) || p.version!==1 || !r.name || typeof r.name!=='string'
      || !Number.isInteger(r.art) || r.art<0 || r.art>11 || !Array.isArray(r.steps) || !Array.isArray(r.ingredients)
      || r.steps.length>24 || !r.steps.length || r.ingredients.length>24 || amount(r,'flour')<9.99
      || r.ingredients.some(i=>!['flour','water','other'].includes(i.kind)||!Number.isFinite(i.g)||i.g<=0||typeof i.name!=='string')
      || r.steps.some(s=>!Number.isInteger(s.min)||s.min<1||s.min>2880||typeof s.name!=='string'||typeof s.how!=='string')
      || !Array.isArray(p.localTimes) || p.localTimes.length!==r.steps.length+1) return null;
    return p;
  } catch { return null; }
}

