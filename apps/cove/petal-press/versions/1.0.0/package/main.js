let year = Tokyo.rows.find(row=>row.start.startsWith('2024'));
let groups = new Map();
let active = '';
let original = '', pressed = '', printImage;
let pending, revision = 0, opened = false;
const photoObservers = new Set();
const fields = ['tree','date','note'];
let stage = '';
const selected = () => groups.get(active) || [];
function today() {
  const now = new Date();
  return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
function node(tag,text,cls) {
  const item = document.createElement(tag);
  item.textContent = text;
  if (cls) item.className = cls;
  return item;
}
function paint() {
  const visits = selected();
  const alt = 'Tokyo '+year.start.slice(0,4)+' · '+Seasons.format(year.start)+' to '+Seasons.format(year.end)+
    ' · '+Seasons.interval(Seasons.elapsed(year.start,year.end))+'. '+Seasons.summary(visits);
  el('alt').textContent=alt;
  el('print').setAttribute('aria-label',alt);
  illustrate(el('print'),year,visits,printImage);
  for (const button of el('years').children) button.setAttribute('aria-pressed',button.dataset.year===year.start);
}
for (const row of Tokyo.rows) {
  const name = row.start.slice(0,4);
  const button = node('button','','year');
  button.dataset.year=row.start;
  const track=node('span','','track'), range=node('i','');
  const distance = Seasons.elapsed(row.start,row.end);
  range.style.left=Seasons.elapsed(name+'-03-14',row.start)/21*100+'%';
  range.style.width=distance/21*100+'%';
  track.append(range);
  button.append(node('span',name),track,node('span',distance+' d'));
  button.setAttribute('aria-label',name+', '+Seasons.format(row.start)+' to '+Seasons.format(row.end)+', '+Seasons.interval(distance));
  button.onclick=()=>{ year=row; paint(); };
  el('years').append(button);
}
function draft() {
  return {tree_id:el('tree').value.trim(),observed_on:el('date').value,stage,note:el('note').value.trim()};
}
function updateSave() {
  const v = draft();
  const duplicate = groups.get(Seasons.key(v))?.some(item=>item.observed_on===v.observed_on);
  const error = Seasons.valid(v,today()) || (duplicate ? 'A visit already exists for this tree and date.' : '');
  el('validation').textContent=error;
  el('save').disabled=!!error || !canWrite() || (!!(original || pressed) && !has('media.put'));
}
function change() { pending=undefined; updateSave(); }
function selectStage(value) {
  stage=value;
  for (const button of el('stages').children) button.setAttribute('aria-pressed',stage===button.textContent);
  change();
}
for (const value of Seasons.stages) {
  const button=node('button',value);
  button.onclick=()=>selectStage(value);
  button.setAttribute('aria-pressed','false');
  el('stages').append(button);
}
el('date').max=today();
for (const id of fields) el(id).oninput=change;
function showDraft() {
  const value=pressed || original;
  el('discard').hidden=el('preview').hidden=!value;
  if (value) el('preview').src=value;
  else el('preview').removeAttribute('src');
  el('photoInfo').textContent=value ?
    (pressed && original ? 'Saving adds both the photo and the pressed blossom to this Mac.' : 'Saving adds this image to this Mac.') :
    'Photos are optional. Confirm the date yourself.';
  change();
}
async function readPhoto(id) {
  if (!id || !has('media.get')) return null;
  try { return (await cove.media.get({id}))?.dataUrl || null; }
  catch { return null; }
}
function photoButton(v) {
  const label=node('button','Export photo');
  label.onclick=()=>void work(async()=>{
    const dataUrl=await readPhoto(v.photo_id || v.cutout_id);
    if (!dataUrl) return tell('Photo unavailable. The dated visit is still saved.');
    const ext=dataUrl.startsWith('data:image/png') ? '.png' : '.jpg';
    downloadResult(await cove.media.export({name:'visit-'+v.observed_on+ext,dataUrl}));
  },'Could not export the photo. Check file access.');
  return label;
}
async function showVisits() {
  const current=++revision;
  el('export').disabled=true;
  for (const observer of photoObservers) observer.disconnect();
  photoObservers.clear();
  const visits=selected();
  printImage=undefined;
  el('visits').replaceChildren();
  el('trees').replaceChildren();
  if (!visits.length) el('visits').append(node('p','Your first visit will appear here.'));
  for (const [key,group] of groups) {
    const v=group[0];
    const button=node('button',v.tree_id+' · '+v.observed_on.slice(0,4));
    button.setAttribute('aria-pressed',key===active);
    button.onclick=()=>{
      active=key;
      if (!el('tree').value) el('tree').value=v.tree_id;
      change();
      void showVisits();
    };
    el('trees').append(button);
  }
  paint();
  const illustrated = visits.findLast(v=>v.cutout_id) || visits.findLast(v=>v.photo_id);
  for (const [i,v] of visits.entries()) {
    const item=node('article','','visit');
    item.append(node('strong',Seasons.format(v.observed_on)+' · '+v.stage));
    if (i) item.append(node('p',Seasons.interval(Seasons.elapsed(visits[i-1].observed_on,v.observed_on))+' since the last visit'));
    if (v.note) item.append(node('p',v.note));
    if (v.photo_id || v.cutout_id) {
      const frame=node('div','Loading photo…');
      item.append(frame);
      if (has('media.export')) item.append(photoButton(v));
      const show=async()=>{
        const dataUrl=await readPhoto(v.cutout_id) || await readPhoto(v.photo_id);
        if (current!==revision) return;
        if (!dataUrl) { frame.textContent='Photo unavailable. The observation remains in your journal.'; return; }
        const photo=new Image();
        photo.alt='Visit on '+v.observed_on;
        photo.src=dataUrl;
        try { await photo.decode(); } catch { frame.textContent='The photo could not be displayed.'; return; }
        if (current!==revision) return;
        frame.replaceChildren(photo);
        if (v===illustrated) { printImage=photo; paint(); }
      };
      if (v===illustrated || !window.IntersectionObserver) await show();
      else {
        const observer=new IntersectionObserver(entries=>{
          if (entries[0]?.isIntersecting) { observer.disconnect(); photoObservers.delete(observer); void show(); }
        });
        photoObservers.add(observer);
        observer.observe(frame);
      }
    }
    if (current!==revision) return;
    el('visits').append(item);
  }
  el('export').disabled=false;
}
const rows=()=>cove.sql.query(Seasons.recent);
async function refresh() {
  groups=Seasons.group(await rows());
  if (!groups.has(active)) active=groups.keys().next().value || '';
  if (!opened) {
    const suggestion=cove.ui.getContext().suggestedText?.text;
    if (suggestion) {
      el('note').value=suggestion.slice(0,600);
      el('note').insertAdjacentElement('beforebegin',node('p',suggestion.length>600 ?
        'Review the first 600 characters from Chat. Longer text was omitted.' : 'Review the text from Chat before saving.'));
    }
    opened=true;
  }
  await showVisits();
}
async function choices() {
  const records=Seasons.group(await rows());
  return [...records.values()].slice(0,20).map(visits=>({
    label:visits[0].tree_id+' · '+visits[0].observed_on.slice(0,4),
    content:Seasons.summary(visits),
  }));
}
async function resume() {
  const [v]=await rows();
  return v ? v.tree_id+' · '+v.stage+' · '+v.observed_on : 'Tokyo 2024 · Six days between first flowering and full bloom.';
}
action('camera',async()=>{
  const capture=await cove.camera.capture({count:1});
  if (!capture?.photos[0]) return tell('No photo shared. Your draft is unchanged.');
  original=capture.photos[0].dataUrl;
  pressed='';
  showDraft();
  tell('Review the photo before saving your visit.');
},'Camera unavailable. Check permissions or save a text-only visit.');
action('cut',async()=>{
  const result=await cove.local.cutout(original ? {image:original} : {});
  if (!result) return tell('No cutout shared. Your draft is unchanged.');
  pressed=result.dataUrl;
  showDraft();
  tell('Review the pressed blossom before saving.');
},'Cutout unavailable. Check local model access or continue without a cutout.');
el('discard').onclick=()=>{ original=pressed=''; showDraft(); tell('Draft photo discarded.'); };
action('save',async()=>{
  const v=draft();
  if (!canWrite() || Seasons.valid(v,today())) return;
  pending ??= {...v,token:crypto.randomUUID(),photo_id:'',cutout_id:''};
  if (original && !pending.photo_id) pending.photo_id=(await cove.media.put({dataUrl:original})).id;
  if (pressed && !pending.cutout_id) pending.cutout_id=(await cove.media.put({dataUrl:pressed})).id;
  if (!canWrite()) return tell('Reconnect and check editing access. Shared media may already be on the Mac.');
  await cove.sql.execute(Seasons.insert,Seasons.params(pending));
  active=Seasons.key(v);
  original=pressed='';
  el('date').value=el('note').value='';
  showDraft(); selectStage('');
  tell('Visit saved on this Mac.');
  try { await refresh(); } catch { tell('Visit saved. Refresh to update the card.'); }
},'Save unconfirmed. Media may already be on the Mac. Refresh to check for a visit before retrying.');
action('export',async()=>{
  downloadResult(await cove.media.export({name:'petal-press-'+year.start.slice(0,4)+'.png',dataUrl:el('print').toDataURL('image/png')}));
},'Could not export the card. Check file access.');
action('share',async()=>{ await cove.ui.reviewContext(); },'Open beside Chat and check the sharing grant.');
action('refresh',async()=>{ await refresh(); tell('Journal refreshed.'); },'Could not refresh your journal. Check the connection.');
paint();
connect(refresh,choices,resume).catch(()=>tell('Could not open this journal. Reopen it in Cove on the Mac.'));
