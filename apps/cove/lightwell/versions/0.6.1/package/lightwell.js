import {t,local,setLanguage,language,labelPage} from './locale.js';
import {moods, moodOf, pad, localDay, lengthOf, monthOf, numberOf, dayOf, shiftMonth, shiftDay,
  pretty, monthTitle, firstSlot, fullDay, litLabel, countMoods, summarize, snapshotRows, recordLine, reflectionInput, canEdit} from './calendar.js';
import {bindPickers,syncPickers} from './pickers.js';
import {makeStore, noteLimit, journalExcerpt} from './store.js';
import {openGlass} from './glass.js';
import {designs} from './tracery.js';
import {details,detailLine,sameDetails,shades,questions,dailyPrompt,subjects,energy,energyLabel,highlights} from './journal.js';
import {createCollection} from './collection.js';
import {taskOf,mountWalks} from './walks.js';
import {mountGallery} from './hall.js';
import {mountPairs} from './pairs.js';
import {mountPress} from './press.js';
import {watchPassages} from './passages.js';

const $ = id => document.getElementById(id);
const supports = method => Boolean(cove.supports?.(method));
const make = (name, text) => {
  const element = document.createElement(name);
  if (text != null) element.textContent = text;
  return element;
};
const bind = (id, handler) => {
  $(id).onclick = () => Promise.resolve().then(handler).catch(() => message(t('Could not finish that step. Please try again.')));
};
const chooseTone=name=>local('Choose '+name,'选择'+name,name+'を選ぶ',name+' 선택');
const asset = mood => 'art/' + mood.stone + '.png';
const drafts = new Map();
const book = $('book');
const translatePage=labelPage(changeLanguage);
let changingLanguage=false, temporaryLanguage=false, undoRecord, openedDay, originalEdit;
function setLabels(code) {
  setLanguage(code);
  translatePage();
  for(const el of $('stones').children){
    el.title=t(el.dataset.mood);
    el.setAttribute('aria-label',el.title);
  }
  for(const el of $('inkStones').children){
    el.querySelector('span').textContent=t(el.dataset.tone);
    el.setAttribute('aria-label',chooseTone(t(el.dataset.tone)));
  }
  for(const el of document.querySelectorAll('.chips button[data-key]'))el.textContent=t(el.dataset.key);
  for(const [i,el] of [...$('energy').children].entries()){
    el.title=t(energy[i]);
    el.setAttribute('aria-label',energyLabel(el.title));
  }
  for(const o of $('chooseMonth').options)o.textContent=pretty('2024-'+o.value+'-01',{month:'long'});
  for(const id of ['chooseFeeling','chooseSubject']){
    for(const o of $(id).options)o.textContent=t(o.value||(id==='chooseFeeling'?'Any mood':'Any tag'));
  }
  if(offer)$('incoming').textContent=t(offer.day?'View saved day from Chat':'Review text from Chat');
  $('clipDelivery').textContent=$('clipDelivery').dataset.confirm==='yes'?t('Confirm receipt with Ask Cove'):t('Review browser passage');
  syncPickers();
}
async function changeLanguage(next){
  if(changingLanguage||busy){setLabels(language());return;}
  changingLanguage=true;
  setLabels(next);
  $('notice').hidden=true;
  render();
  try {
    temporaryLanguage=true;
    if(canEdit(ctx)){await store.rememberLanguage(next);temporaryLanguage=false;}
    else message(local('Read only. This language applies to this view only.','只读状态下，语言仅在本次打开时生效。','閲覧のみ。この言語は今回だけ適用されます。','읽기 전용이라 지금 열린 화면에만 적용돼요.'));
  } catch {
    message(local('Language changed for this view. Could not save your preference.','语言已切换，但暂时无法保存偏好。','言語を切り替えましたが、設定を保存できませんでした。','언어를 바꿨지만 설정을 저장하지 못했어요.'));
  } finally { changingLanguage=false; }
}
function cues(){
  const canUndo=Boolean(undoRecord&&undoRecord.day===day&&saved()?.revision===undoRecord.revision&&!changed()&&writable()&&(!ctx.phone||undoRecord.before));
  $('takeBack').hidden=!canUndo;
  $('dayCue').hidden=canUndo;
  $('takeBack').textContent='↶ '+local('Undo last save','撤销这次保存','直前の保存を取り消す','마지막 저장 취소');
  $('dayCue').textContent=saved()?'✧  '+local('Revisit this day','回看这一天','この日を振り返る','이날 돌아보기'):
    changed()?'✧  '+local('Add a private note','加一句私密笔记','自分だけのメモを書く','비공개 메모 쓰기'):local('Pick a gem, then light a pane','选一颗宝石，再点亮一格','宝石を選んで窓を灯す','보석을 골라 창을 밝혀 보세요');
  $('dayCue').title=dailyPrompt(day,current().mood,current().question).text;
}
async function undoSave(){
  if(!undoRecord||!writable()||changed()||undoRecord.day!==day||saved()?.revision!==undoRecord.revision)return;
  if(ctx.phone&&!undoRecord.before)return;
  const {before}=undoRecord;
  const currentRecord=saved();
  busy=true;render();
  let restored;
  try {
    restored=before?await store.save({...before,revision:currentRecord.revision}):await store.clear(currentRecord);
  } catch { stale=true; }
  finally {busy=false;}
  undoRecord=undefined;
  await load(month);render();
  message(restored?local('Save undone.','已撤销保存。','保存を取り消しました。','저장을 취소했어요.'):local('Could not undo. Check the latest entry.','无法撤销，请重新核对当天记录。','取り消せません。最新の記録を確認してください。','취소하지 못했어요. 최근 기록을 확인하세요.'));
}
let today = localDay(), day = today, month = monthOf(day), rows = [];
let glass, store, ctx, view, previousView, request = 0, busy = false, stale = false;
let printing, picked = [], generation = 0, generating = false, offer, lastHandoff, suggestionSeen;
let noticeTimer, version, collection, checkPassages, refreshPress;
const state = () => ({month,day,rows,glass,view,writable:writable(),phone:ctx.phone});
const saved = () => rows.find(row => row.day === day);
const current = () => drafts.get(day) || saved() || {day, mood:'Calm', note:'',...details('Calm')};
const writable = () => canEdit(ctx) && !stale && !busy;
const changed = () => Boolean(drafts.get(day));
const issue = () => {
  if (ctx.phone && !ctx.connected) return t('Disconnected. Reconnect to the Mac to save.');
  if (stale) return t('Checking saved panes. Reopen Lightwell if this continues.');
  if (!canEdit(ctx)) return t('Read only. To edit, check access on the Mac.');
  return '';
};
function message(text) {
  const output = book.open ? $('status') : $('notice');
  output.textContent = text;
  output.hidden = !text;
  if (!book.open) {
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { output.hidden = true; }, 3600);
  }
}
function animateGlass() {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('glass').animate([{filter:'brightness(1.1)'}, {filter:'none'}], {duration:490, easing:'ease-out'});
    $('glint').animate([{scale:.25}, {scale:1.25}, {scale:.4}], {duration:610});
  }
}
function paint() {
  const active = month === monthOf(day) && (!book.open || ['write','clear','conflict','receive'].includes(view));
  const mood = moodOf(current().mood);
  const n = numberOf(day);
  glass.draw(rows, active ? n : null, mood);
  const panes=glass.geometry;
  $('glint').hidden = !active;
  $('glint').style.left = panes[n-1][0] / 10.52 + '%';
  $('glint').style.top = panes[n-1][1] / 10.24 + '%';
  const preview=changed()||!saved();
  $('glass').setAttribute('aria-label',monthTitle(month)+' · '+t('Stained glass calendar')+' · '+litLabel(rows.length)+
    (active?' · '+fullDay(day)+' · '+t(mood.name)+(preview?local(' preview','，预览',' プレビュー',' 미리 보기'):''):''));
}
function render() {
  cues();
  const record = current();
  const hasChanges = changed() || !saved();
  $('dateText').textContent = pretty(day, {month: pretty(day).length > 7 ? 'short' : 'long', day:'numeric'});
  $('weekday').textContent = (day === today ? t('Today') : pretty(day, {weekday:'long'})) + ' · ' + day.slice(0,4);
  $('date').setAttribute('aria-label', fullDay(day) + ' · '+t('Open calendar'));
  $('previous').disabled = day <= '1000-01-01' || busy;
  $('next').disabled = day >= today || busy;
  for (const stone of $('stones').children) stone.setAttribute('aria-pressed', String(stone.dataset.mood === record.mood));
  $('feeling').textContent = t(record.shade || record.mood);
  $('feeling').classList.toggle('specific',Boolean(record.shade));
  $('feeling').setAttribute('aria-label',t(record.mood) + (record.shade ? ', '+t(record.shade) : '') + local('. Open journal','，打开日记','、日記を開く',', 일기 열기'));
  $('light').disabled = !writable();
  $('light').firstElementChild.textContent = busy ? t('Saving…') : issue() ? t('Read only') : !saved() ? t('Light a pane') : hasChanges ? t('Save edits') : t('Pane lit ✓');
  $('light').title = hasChanges ? t('Save this mood and note') : t('Open the saved pane');
  $('note').classList.toggle('filled', Boolean(record.note));
  $('note').title = (record.note ? t('View private note') : t('Write a private note')) + (changed() ? ' · '+t('Unsaved') : '');
  if (view === 'write' && book.open) renderWrite();
  paint();
}
function edit(fields) {
  const next = {...current(), ...fields};
  if (fields.mood && fields.mood !== current().mood) {
    next.shade='';
    next.question=null;
  }
  const savedRow = saved();
  if (savedRow && next.mood === savedRow.mood && next.note === savedRow.note && sameDetails(savedRow,next) && (savedRow.walk || '')===(next.walk || '')) drafts.delete(day);
  else drafts.set(day, next);
}
function buildStones() {
  for (const mood of moods) {
    const button = make('button');
    button.type = 'button';
    button.className = 'stone';
    button.dataset.mood = mood.name;
    button.setAttribute('aria-label', t(mood.name));
    button.title = t(mood.name);
    button.style.backgroundImage = 'url(' + asset(mood) + ')';
    button.onclick = () => {
      if (busy) return;
      edit({mood:mood.name});
      render();
      animateGlass();
      if (issue()) message(issue());
    };
    $('stones').append(button);
    const tone=make('button');
    const image=make('img');
    image.src=asset(mood);
    image.alt='';
    tone.type='button';
    tone.setAttribute('aria-label',chooseTone(t(mood.name)));
    tone.dataset.tone=mood.name;
    tone.append(image,make('span',t(mood.name)));
    tone.onclick=()=>{
      if(!writable())return;
      edit({mood:mood.name});
      render();
    };
    $('inkStones').append(tone);
  }
}
function glassDay(event) {
  const rect = $('glass').getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  const n = glass.hit(x * 1052, y * 1024);
  if (!n || n > lengthOf(month)) return null;
  return {key:dayOf(month,n), x,y};
}
function bindGlass() {
  const tip = $('hover');
  $('glass').onpointermove = event => {
    if (event.pointerType === 'touch') return;
    const hit = glassDay(event);
    tip.hidden = !hit;
    $('glass').style.cursor = hit && hit.key <= today ? 'pointer' : 'default';
    if (!hit) return;
    const entry = rows.find(row => row.day === hit.key);
    tip.value = pretty(hit.key) + ' · ' + (t(entry?.mood) || (hit.key > today ? t('Ahead') : local('Clear','留白','透明','투명')));
    tip.style.left = Math.min(76, Math.max(24, hit.x*100)) + '%';
    tip.style.top = Math.max(9, hit.y*100 - 8) + '%';
  };
  $('glass').onpointerleave = () => { tip.hidden = true; };
  $('glass').onclick = event => {
    const hit = glassDay(event);
    tip.hidden = true;
    if (!hit) return;
    if (hit.key > today) return message(local('This pane belongs to '+pretty(hit.key)+'.','这一格属于'+pretty(hit.key)+'。','このガラスは'+pretty(hit.key)+'のものです。',pretty(hit.key)+'의 유리예요.'));
    goTo(hit.key);
  };
  $('glass').onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      calendar();
    }
  };
}
async function readWindow(key) {
  const [records,scene] = await Promise.all([store.month(key),store.scene(key)]);
  const id=designs.find(item=>item.key===scene)?.key || 'window';
  const art=glass?.key===id ? glass : await openGlass($('glass'),id);
  return [art,records];
}
// A visibility or SQLite notification can arrive while another scene decodes.
// Only a newer explicit selection should supersede that navigation.
let loadingMonth=0;
async function load(key, selectDay) {
  if (busy || (ctx.phone && !ctx.connected)) {
    if (!busy) message(issue());
    return false;
  }
  const token = ++request;
  loadingMonth=token;
  try {
    const [art,records] = await readWindow(key);
    if (token !== request || (ctx.phone && !ctx.connected)) return false;
    month = key;
    glass=art;
    rows = records;
    if (selectDay) day = selectDay;
    stale = false;
    return true;
  } catch {
    if (token === request) message(t('Could not read this month. Reconnect or reopen Lightwell.'));
    return false;
  } finally {
    if (loadingMonth===token) loadingMonth=0;
  }
}
async function goTo(key) {
  if (key > today || key < '1000-01-01' || busy || generating) return;
  if (month !== monthOf(key) && !await load(monthOf(key),key)) return;
  ++request;
  day = key;
  if (book.open) closeBook();
  render();
  animateGlass();
  if (changed()) message(local('Unsaved preview for '+pretty(day)+'.',pretty(day)+'的修改尚未保存。',pretty(day)+'の変更は未保存です。',pretty(day)+' 기록은 아직 저장되지 않았어요.'));
}
function show(id, title, backTo) {
  if(!book.open){
    openedDay=day;
    originalEdit=drafts.get(day);
  }
  collection?.leave();
  view = id;
  book.dataset.room = ['hall','press','annual'].includes(id) ? id : '';
  book.dataset.leaf=id;
  book.dataset.cover=book.dataset.room?'room':
    ['write','draft'].includes(id)?'ledger':
    ['pairing','archive','clear','conflict','clip','clippings','memories','trail','receive'].includes(id)?'paper':'case';
  previousView = backTo;
  $('status').hidden = $('notice').hidden = true;
  $('heading').textContent = t(title);
  $('back').hidden = !backTo;
  for (const page of $('pages').children) page.hidden = page.id !== id;
  $('monthBar').hidden = !['month','almanac'].includes(id);
  if (!book.open) book.showModal();
  book.scrollTop = 0;
  $("pages").scrollTop=0;
  $('close').focus({preventScroll:true});
  syncPickers();
  paint();
}
function closeBook() {
  if (busy) return;
  ++request;
  if (generating) cancelGeneration();
  collection?.leave();
  book.close();
  view = previousView = undefined;
  if (month !== monthOf(day)) {
    const key = dayOf(month, Math.min(numberOf(day),lengthOf(month)));
    day = key > today ? today : key;
  }
  render();
}
function renderWrite() {
  const entry = current();
  const task=taskOf(entry.walk);
  $('prompt').textContent=task ? task.title+' · '+task.question : dailyPrompt(day,entry.mood,entry.question).text;
  $('another').hidden=Boolean(task);
  $('removeWalk').hidden=!task || !writable();
  $('journalWalks').textContent=task?t('Change exercise'):t('Explore window walks');
  $('ledgerDay').textContent=fullDay(day);
  for(const gem of $('inkStones').children){
    gem.disabled=!writable();
    gem.setAttribute('aria-pressed',String(gem.dataset.tone===entry.mood));
  }
  $('noteMood').textContent=t(entry.mood);
  $('noteGem').src=asset(moodOf(entry.mood));
  $('star').textContent=entry.star?t('Favorited'):t('Favorite');
  $('star').setAttribute('aria-pressed',String(entry.star));
  $('energyLabel').textContent=t(energy[entry.level-1]) || t('Optional');
  $('tagCount').textContent=entry.tags.length+local(' of 3',' / 3',' / 3',' / 3');
  if ($('nuances').dataset.stone!==entry.mood) {
    $('nuances').dataset.stone=entry.mood;
    $('nuances').replaceChildren();
    for (const shade of shades[entry.mood]) chip('nuances',shade,()=>({shade:current().shade===shade?'':shade}));
  }
  for (const button of $('write').querySelectorAll('.chips button,.levels button,#star,#another')) {
    button.disabled=!writable();
    const key=button.dataset.key;
    if(!key) continue;
    if (button.parentElement.id==='subjects') {
      button.setAttribute('aria-pressed',String(entry.tags.includes(key)));
      if(entry.tags.length===3 && !entry.tags.includes(key)) button.disabled=true;
    } else if (button.parentElement.id==='nuances') button.setAttribute('aria-pressed',String(entry.shade===key));
    else button.setAttribute('aria-pressed',String(entry.level===Number(key)));
  }
  if ($('entry').value !== entry.note) $('entry').value = entry.note;
  $('entry').readOnly = !writable();
  $('length').textContent = entry.note.length + ' / ' + noteLimit;
  $('saveNote').disabled = !writable() || (Boolean(saved()) && !changed());
  $('saveNote').textContent = busy ? t('Saving…') : !saved() ? t('Light pane & save') : changed() ? t('Save changes') : t('Saved');
  $('remove').hidden = !saved() || ctx.phone || !writable();
  $('revert').hidden = !changed() || busy;
  $('writeAccess').textContent = issue();
  $('writeAccess').hidden = !issue();
  $('editHelp').textContent = (changed() ? t('Unsaved edits last until you close the app.') : t('Choose any color on this page.'));
}
function chip(id,key,change) {
  const button=make('button',t(key));
  button.type='button';
  button.dataset.key=key;
  button.onclick=()=>{
    if(!writable())return;
    edit(change());
    renderWrite();
  };
  $(id).append(button);
  return button;
}
function journalTools() {
  for (const tag of subjects) chip('subjects',tag,()=>{
    const tags=current().tags;
    return {tags:tags.includes(tag)?tags.filter(item=>item!==tag):[...tags,tag]};
  });
  energy.forEach((label,index)=>{
    const level=index+1;
    const button=chip('energy',level,()=>({level:current().level===level?0:level}));
    button.title=t(label);
    button.setAttribute('aria-label',energyLabel(t(label)));
    button.replaceChildren();
    for(let i=1;i<=5;i++) {
      const bar=make('i');
      bar.style.height=5+i*2+'px';
      if(i>level) bar.className='off';
      button.append(bar);
    }
  });
  bind('star',()=>{if(writable()) {edit({star:!current().star});renderWrite();}});
  bind('another',()=>{
    if (!writable()) return;
    const {question,mood}=current();
    edit({question:(dailyPrompt(day,mood,question).position+1)%questions[mood].length});
    renderWrite();
  });
}
function note() {
  show('write', fullDay(day));
  renderWrite();
  if (writable() && !matchMedia('(pointer: coarse)').matches && $('pages').scrollHeight<=$('pages').clientHeight) $('entry').focus({preventScroll:true});
}
function conflict() {
  show('conflict', t('A newer entry'));
  $('theirVersion').textContent = saved() ? [t(saved().mood),detailLine(saved()),saved().note].filter(Boolean).join('\n') : t('Clear glass');
  $('myVersion').textContent = [t(current().mood),detailLine(current()),current().note].filter(Boolean).join('\n');
}
async function write(clear = false) {
  if (!writable()) return message(issue());
  if (clear && (!saved() || ctx.phone)) return;
  if (!clear && saved() && !changed()) return note();
  const record = current();
  const before=saved();
  if (record.revision !== saved()?.revision) return conflict();
  ++request;
  busy = true;
  render();
  let result;
  try {
    result = clear ? await store.clear(record) : await store.save(record);
    if (result) {
      undoRecord=clear?undefined:{before,day,revision:result.revision};
      drafts.delete(day);
      rows = rows.filter(row => row.day !== day);
      if (!clear) rows.push(result);
      rows.sort((a,b) => a.day.localeCompare(b.day));
    }
  } catch {
    // The host may have committed before a lost acknowledgement. Reread, never retry.
    stale = true;
  } finally {
    busy = false;
  }
  if (!result) {
    const ambiguous = stale;
    const ok = await load(month);
    render();
    if (!ok || ambiguous) {
      if (view === 'clear') note();
      return message(t('Could not confirm the change. Check the saved pane before trying again.'));
    }
    return conflict();
  }
  if (book.open) closeBook();
  render();
  animateGlass();
  message(clear ? t('Pane cleared.') : pretty(day)+' · '+t(record.mood)+local(' saved','已保存',' を保存しました',' 저장됨'));
}
function buildMonths() {
  for (let n = 1; n <= 12; n++) {
    $('chooseMonth').add(new Option(pretty('2024-' + pad(n) + '-01', {month:'long'}), pad(n)));
  }
  for (let year = Number(today.slice(0,4)); year >= 1000; year--) {
    $('chooseYear').add(new Option(year, year));
  }
}
function renderMonthBar() {
  $('chooseMonth').value = month.slice(-2);
  $('chooseYear').value = month.slice(0,4);
  for (const item of $('chooseMonth').options) item.disabled = month.slice(0,4) + '-' + item.value > monthOf(today);
  syncPickers();
  $('nextMonth').disabled = month >= monthOf(today);
  $('prevMonth').disabled = month === '1000-01';
}
async function changeMonth(next) {
  if (next > monthOf(today)) next = monthOf(today);
  const ok = await load(next);
  renderMonthBar();
  if (ok && book.open) {
    if (view === 'month') renderReview();
    if (view === 'almanac') renderCalendar();
    paint();
  }
  return ok;
}
function renderCalendar() {
  renderMonthBar();
  const grid = $('dates');
  grid.replaceChildren();
  for (let n = 1; n <= lengthOf(month); n++) {
    const key = dayOf(month,n);
    const row = rows.find(item => item.day === key);
    const tile = make(key <= today ? 'button' : 'span', n);
    if (n === 1) tile.style.gridColumnStart = firstSlot(month) + 1;
    if (key <= today) {
      tile.type = 'button';
      tile.dataset.day = key;
      tile.onclick = () => goTo(key);
      tile.title = fullDay(key) + ' · ' + (t(row?.mood) || (local('Clear','留白','透明','투명'))) + (row?.note ? ' · '+t('Private note') : '');
      tile.setAttribute('aria-pressed', String(key === day));
      tile.setAttribute('aria-label', tile.title);
      if (key === today) tile.setAttribute('aria-current','date');
      if (row) {
        tile.className = 'lit' + (row.note ? ' marked' : '') + (row.star ? ' pinned' : '');
        tile.style.backgroundImage = 'url(' + asset(moodOf(row.mood)) + ')';
      }
    }
    grid.append(tile);
  }
  $('litCount').textContent = local(rows.length+' of '+lengthOf(month)+' panes lit','已点亮 '+rows.length+' / '+lengthOf(month)+' 格','点灯 '+rows.length+' / '+lengthOf(month),rows.length+' / '+lengthOf(month)+'칸 밝힘');
}
function calendar(backTo) {
  if (busy) return;
  show('almanac', t('Calendar'),backTo);
  renderCalendar();
}
function renderReview() {
  renderMonthBar();
  $('summary').textContent = summarize(rows);
  $('clearMonth').hidden=!!rows.length;
  $('bars').hidden=!rows.length;
  $('bars').replaceChildren();
  const counts=countMoods(rows);
  const capacity=Math.max(6,...counts.map(m=>m.count));
  for (const mood of counts) {
    const bar = make('button');
    bar.type = 'button';
    bar.disabled = mood.count === 0;
    bar.title = local('Revisit '+mood.name+' days','重温'+t(mood.name)+'的日子','「'+t(mood.name)+'」の日を振り返る','‘'+t(mood.name)+'’ 기록 돌아보기');
    bar.onclick = () => memories(mood);
    const icon = make('img');
    icon.src = asset(mood);
    icon.alt = '';
    const fill = make('i');
    fill.className='countChain';
    fill.setAttribute('aria-hidden','true');
    fill.style.setProperty('--slots',Math.min(11,capacity));
    fill.style.setProperty('--glass','url('+asset(mood)+')');
    for(let i=0;i<mood.count;i++)fill.append(make('b'));
    bar.append(icon,make('span',t(mood.name)),fill,make('span',mood.count));
    $('bars').append(bar);
  }
  const empty=lengthOf(month)-rows.length;
  $('totals').textContent=litLabel(rows.length)+' · '+local(empty+' clear',empty+' 格留白',empty+'枚は透明',empty+'칸 비어 있음')+' · '+monthTitle(month);
  $('threads').replaceChildren();
  const stats=highlights(rows);
  if(stats.popular.length) $('threads').append(make('p',local('Often tagged · ','常用标签 · ','よく使うタグ · ','자주 쓴 태그 · ')+stats.popular.map(item=>t(item.name)+' ('+item.count+')').join(' · ')));
  const levels=stats.levels.filter(level=>level.count);
  if(levels.length) $('threads').append(make('p',t('Energy')+' · '+levels.map(level=>t(level.label)+' ('+level.count+')').join(' · ')));
  $('replay').disabled=$('reflect').disabled = $('viewArt').disabled = !rows.length;
  $('context').hidden = !supports('ui.reviewContext');
}
function review(backTo) {
  if (busy) return;
  show('month', t('Monthly review'),backTo);
  renderReview();
}
function memories(mood) {
  show('memories', local(mood.name+' days',t(mood.name)+'的日子','「'+t(mood.name)+'」の日','‘'+t(mood.name)+'’ 기록'), review);
  $('memoryMonth').textContent = monthTitle(month) + ' · ' + t(mood.question);
  $('journal').replaceChildren();
  for (const row of rows.filter(item => item.mood === mood.name)) {
    const article = make('article');
    article.className = 'memory';
    const heading = make('div');
    heading.className = 'between';
    const label = make('time', pretty(row.day, {weekday:'short',month:'short',day:'numeric'}));
    label.dateTime = row.day;
    const open = make('button',t('View pane'));
    open.type = 'button';
    open.setAttribute('aria-label',local('View '+fullDay(row.day),'查看'+fullDay(row.day),fullDay(row.day)+'を見る',fullDay(row.day)+' 보기'));
    open.onclick = () => goTo(row.day);
    heading.append(label, open);
    article.append(heading);
    article.style.setProperty('--gem','url('+asset(moodOf(row.mood))+')');
    if(detailLine(row)) article.append(make('p',detailLine(row)));
    if (row.note) {
      const details = make('details');
      const text = make('p',row.note);
      text.dir = 'auto';
      details.append(make('summary',t('Private note')),text);
      article.append(details);
    }
    $('journal').append(article);
  }
}
function print() {
  if (!rows.length) return;
  show('print', monthTitle(month), review);
  const png = supports('media.export');
  const dataUrl = glass.portrait(rows, month, !png);
  const title = 'Lightwell-' + month;
  printing = png ? {name:title + '.png', dataUrl} : {name:title + '.md', text:'![Lightwell, ' + monthTitle(month) + '](' + dataUrl + ')'};
  $('portrait').src = dataUrl;
  $('printCaption').textContent=local(
    rows.length+' saved '+(rows.length===1?'pane':'panes')+' · 1052 × 1024. Private notes and unsaved edits stay out of the print.',
    '已保存 '+rows.length+' 格 · 1052 × 1024。窗画不包含私密笔记和未保存的修改。',
    '保存したガラス'+rows.length+'枚 · 1052 × 1024。非公開メモや未保存の変更は窓絵に入りません。',
    '저장한 '+rows.length+'칸 · 1052 × 1024. 비공개 메모와 저장하지 않은 변경 사항은 창 그림에 담기지 않아요.'
  )+(png?'':local(' This host can save the picture as a JPEG embedded in Markdown.','此处可保存为嵌有 JPEG 图片的 Markdown 文件。','JPEG画像を埋め込んだMarkdownで保存できます。',' JPEG 이미지를 담은 Markdown으로 저장할 수 있어요.'));
  $('export').textContent = png ? t('Export PNG') : t('Save picture in Markdown');
  $('export').hidden = !png && !supports('files.save');
  $('noExport').hidden = !$('export').hidden;
}
function select() {
  show('select', monthTitle(month), review);
  picked = [];
  $('choices').replaceChildren();
  $('selectionCount').textContent=t('Select any saved day to begin.');
  $('prepare').disabled = true;
  $('prepare').textContent = t('Review selection');
  for (const {day:key, mood} of rows) {
    const choice = make('label');
    const box = make('input');
    box.type = 'checkbox';
    box.value = key;
    const icon = make('img');
    icon.src = asset(moodOf(mood));
    icon.alt = '';
    choice.append(box, icon, make('span', pretty(key,{month:'short',day:'numeric'}) + ' · ' + t(mood)));
    $('choices').append(choice);
    box.onchange = () => {
      if (box.checked) picked.push({day:key,mood});
      else picked = picked.filter(row => row.day !== key);
      picked.sort((a,b) => a.day.localeCompare(b.day));
      $('selectionCount').textContent=picked.length?local(picked.length+' of '+rows.length+' selected','已选 '+picked.length+' / '+rows.length+' 天','選択 '+picked.length+' / '+rows.length,picked.length+' / '+rows.length+'일 선택'):t('Select any saved day to begin.');
      $('prepare').disabled = !picked.length;
      $('prepare').textContent = picked.length ? t('Review selection')+' (' + picked.length + ')' : t('Review selection');
    };
  }
}
let previousDraft;
function draftControls() {
  $('compare').hidden=previousDraft===undefined;
  $('compare').disabled=generating;
  $('generate').hidden = generating || !supports('ai.generateLocal');
  $('stop').hidden = !generating || !supports('ai.cancel');
  $('reply').readOnly = generating;
  $('toNote').disabled=generating || !writable() || !$('reply').value.trim();
  $('attach').hidden = !supports('chat.addToDraft');
  $('attach').disabled = generating || !$('reply').value.trim();
  $('back').disabled = generating;
  $('input').previousElementSibling.textContent=t('Review the prompt before generating on device. Only these dates and mood words are shared from your journal. Cove may retain the result in task history.');
  if (!supports('ai.generateLocal')) {
    $('input').previousElementSibling.textContent = t('Review the selected dates and edit the draft below. On-device generation is unavailable here.');
  }
  $('draftInfo').textContent = supports('chat.addToDraft') ? t('Only the edited draft is added. You decide when to send it in Chat.') : t('Chat access is unavailable. You can still copy the draft.');
}
function draft(question,backTo) {
  if (!picked.length) return;
  show('draft', t('Reflection'), backTo||(() => show('select', monthTitle(month), review)));
  $('inkPalette').replaceChildren();
  for(const record of picked) {
    const gem=new Image();
    gem.src=asset(moodOf(record.mood));
    gem.alt='';
    const stone=make('span');
    stone.append(gem,make('span',(question?fullDay(record.day):pretty(record.day,{month:'short',day:'numeric'}))+' · '+t(record.mood)));
    $('inkPalette').append(stone);
  }
  $('input').scrollTop=0;
  $('reply').scrollTop=0;
  $('input').textContent = reflectionInput(picked,question?'contrast':$('focus').value)+(question?'\n\n'+question:'');
  const destination = question?fullDay(picked.at(-1).day):pretty(picked.at(-1).day);
  $('toNote').textContent=local('Use in the '+destination+' journal entry','写入'+destination+'的日记',destination+'の日記に使う',destination+' 일기에 쓰기');
  previousDraft=undefined;
  $('reply').value = question?picked.map(recordLine).join('\n')+'\n\n'+question:localReflection(picked,$('focus').value);
  draftControls();
}
async function generate() {
  if (generating || !supports('ai.generateLocal') || !picked.length) return;
  const token = ++generation;
  generating = true;
  draftControls();
  message(t('Writing a reflection on this device…'));
  try {
    const result = await cove.ai.generateLocal($('input').textContent);
    if (token !== generation) return;
    if (typeof result !== 'string' || !result.trim() || result.length > 3800) throw new Error();
    previousDraft=$('reply').value;
    $('reply').value = result.trim();
    $('reply').scrollTop=0;
    message(t('Draft ready. Check the wording before adding it to Chat.'));
  } catch {
    if (token === generation) message(t('No reflection returned. Check your on-device model and access, or use the editable draft.'));
  } finally {
    if (token === generation) {
      generating = false;
      draftControls();
    }
  }
}
function cancelGeneration() {
  if (!generating) return;
  generation++;
  generating = false;
  if (supports('ai.cancel')) cove.ai.cancel().catch(() => {});
  draftControls();
  message(t('Stopped waiting for the reflection.'));
}
async function attach() {
  const text = $('reply').value.trim();
  if (generating || !text || !supports('chat.addToDraft')) return;
  $('attach').disabled = true;
  try {
    if (!(await cove.chat.addToDraft(text))?.ok) throw new Error();
    message(t('Added to your editable Chat draft. Nothing was sent.'));
  } catch {
    message(t('Could not add the draft. Reopen Lightwell in the intended Chat or copy the text.'));
    $('attach').disabled = false;
  }
}
function localReflection(records,focus) {
  const first=records[0], last=records.at(-1);
  const ideas = {
    Bright:t('Take a photo of one small thing you want to remember tomorrow. What might you look for?'),
    Tender:t('Write a one-line thank-you tomorrow, even if you keep it for yourself. Who comes to mind?'),
    Calm:t('Set aside a minute after breakfast tomorrow to notice the light. Where would you sit?'),
    Heavy:t('Leave a little space between two tasks tomorrow. Which task could wait?'),
    Quiet:t('Take a familiar route tomorrow and look for one new detail. Where could you start?')
  };
  const question=focus==='tomorrow' ? ideas[last.mood] :
    focus==='contrast' && records.length>1 ? local(
      'Think of '+pretty(first.day)+' and '+pretty(last.day)+'. What stayed with you from those two days?',
      '想想'+pretty(first.day)+'和'+pretty(last.day)+'。这两天里，有哪个瞬间留在了心里？',
      pretty(first.day)+'と'+pretty(last.day)+'を思い出してみましょう。何が心に残っていますか？',
      pretty(first.day)+' 그리고 '+pretty(last.day)+'을 떠올려 보세요. 무엇이 마음에 남았나요?'):
    dailyPrompt(last.day,last.mood).text;
  return records.map(recordLine).join('\n')+'\n\n'+question;
}
async function insert(text,key=day) {
  if (monthOf(key)!==month) {
    await goTo(key);
    if(day!==key || monthOf(key)!==month) return;
  }
  const record=drafts.get(key) || rows.find(row=>row.day===key);
  const next=[record?.note,text].filter(Boolean).join('\n');
  if(!writable()) return message(issue());
  if(next.length>noteLimit) return message(t('Shorten the passage to fit the 1,200-character journal entry.'));
  if(key!==day) await goTo(key);
  if(day!==key) return;
  const before=drafts.get(key);
  edit({note:next});
  note();
  openedDay=key;
  originalEdit=before;
  message(t('Appended to the unsaved note. Review it before saving.'));
  revealPassage();
}
function revealPassage() {
  const field=$('entry');
  field.scrollTop=field.scrollHeight;
  if (matchMedia('(max-width:900px)').matches) {
    field.scrollIntoView({block:'center',behavior:'instant'});
  }
}
function receive(ctx) {
  checkPassages?.(ctx);
  if (ctx.surface !== 'panel') return;
  const prior = offer;
  if (ctx.suggestedText && ctx.suggestedText.text!==suggestionSeen && typeof ctx.suggestedText.text === 'string') {
    suggestionSeen = ctx.suggestedText.text;
    const text = ctx.suggestedText.text;
    if (text.trim() && text.length <= 12000) offer = {text};
  }
  if (ctx.handoff && ctx.handoff.id !== lastHandoff) {
    lastHandoff = ctx.handoff.id;
    const entries = snapshotRows(ctx.handoff.snapshot);
    const selected = entries.find(row => row.day === ctx.handoff.text) || entries[0];
    if (selected && selected.day <= today) offer = {...selected};
  }
  if (offer) {
    $('incoming').textContent = t(offer.day?'View saved day from Chat':'Review text from Chat');
    $('incoming').hidden = false;
    if (prior !== offer && view === 'receive') showOffer();
  }
}
function showOffer() {
  if (!offer) return;
  show('receive', t('From Chat'));
  $('source').textContent = offer.day ? t('This is the saved selection. The live pane may have changed.') :
    local('Review this text before adding it to the private note for '+fullDay(day)+'.','请先核对这段话，再加入'+fullDay(day)+'的私密笔记。',fullDay(day)+'の非公開メモに加える前に内容を確認してください。',fullDay(day)+' 비공개 메모에 추가하기 전에 글을 확인하세요.');
  $('suggestion').hidden = !offer.day;
  $('suggestion').textContent = offer.day ? recordLine(offer) : '';
  $('excerpt').hidden = $('excerptCount').hidden = !!offer.day;
  $('accept').textContent = offer.day ? t('Open live day') : t('Append to unsaved note');
  $('accept').disabled = false;
  $('resetExcerpt').hidden = true;
  if (offer.day) return;
  $('resetExcerpt').textContent=local('Restore original text','还原原文','元の文章に戻す','원문 복원');
  $('excerpt').value=offer.edited ?? offer.text;
  $('excerpt').oninput=()=>{
    offer.edited=$('excerpt').value;
    updateExcerpt();
  };
  $('resetExcerpt').onclick=()=>{
    $('excerpt').value=offer.text;
    $('excerpt').oninput();
    $('excerpt').focus();
  };
  updateExcerpt();
}
function updateExcerpt() {
  if (!offer || offer.day) return;
  const value=$('excerpt').value;
  const {text,fits}=journalExcerpt(current().note,value);
  $('accept').disabled = !writable() || !fits;
  $('resetExcerpt').hidden = value===offer.text;
  $('excerptCount').textContent = local('Journal entry','日记','日記','일기')+' · '+text.length+' / '+noteLimit;
  message(issue() || (text.length>noteLimit ? local(
    'Trim the text above to fit the entry. The original Chat message stays unchanged.',
    '请在上方删减文字，原对话不会改变。',
    '上の文章を短くしてください。元のチャットは変わりません。',
    '위 글을 줄여 주세요. 채팅 원문은 바뀌지 않아요.'
  ):''));
}
function dismiss() {
  $('incoming').hidden = true;
  offer = null;
  closeBook();
}
function accept() {
  if (!offer) return;
  const pending = offer;
  if (pending.day) {
    dismiss();
    return goTo(pending.day);
  }
  const {text,fits} = journalExcerpt(current().note,$('excerpt').value);
  if (!fits || !writable()) return;
  const before=drafts.get(day);
  edit({note:text});
  dismiss();
  note();
  originalEdit=before;
  revealPassage();
}
function wire() {
  collection=createCollection({store,show,close:closeBook,calendar,review,goTo,changeMonth,state,setGlass:art=>{glass=art;},message});
  checkPassages=watchPassages({store,show,close:closeBook,state,message,insert,yearbook:collection.yearbook});
  mountWalks({store,show,edit,note,state,goTo,message,collection});
  mountGallery({store,state,show,changeMonth,review,calendar,message});
  refreshPress=mountPress({store,state,show,message});
  journalTools();
  buildStones();
  buildMonths();
  bindPickers();
  mountPairs({store,show,review,calendar,state,message,reflect:(dates,question,backTo)=>{
    picked=dates;
    draft(question,backTo);
  }});
  bind('takeBack',undoSave);
  bind('dayCue',note);
  bindGlass();
  bind('jumpInk',()=>{$('entry').focus({preventScroll:true});$('entry').scrollIntoView({block:'center'});});
  bind('pickFirst',calendar);
  bind('previous', () => goTo(shiftDay(day,-1)));
  bind('next', () => goTo(shiftDay(day,1)));
  bind('date', calendar);
  bind('light', () => write());
  bind('note', note);
  bind('feeling',note);
  bind('toNote',()=>insert($('reply').value.trim(),picked.at(-1).day));
  bind('calendar', calendar);
  bind('review', review);
  bind('close', closeBook);
  bind('back', () => previousView?.());
  bind('today', () => goTo(today));
  bind('prevMonth', () => changeMonth(shiftMonth(month,-1)));
  bind('nextMonth', () => changeMonth(shiftMonth(month,1)));
  $('chooseMonth').onchange = $('chooseYear').onchange = () => changeMonth($('chooseYear').value + '-' + $('chooseMonth').value);
  bind('toMonth', review);
  bind('toCalendar', calendar);
  bind('viewArt', print);
  bind('export', async () => {
    $('export').disabled = true;
    try {
      const result = printing.dataUrl ? await cove.media.export(printing) : await cove.files.save(printing);
      message(result?.downloaded ? t('Export started. Check your download destination.') : t('Export canceled.'));
    } catch {
      message(t('Export could not be confirmed. Check your downloads and file saving access.'));
    } finally {
      $('export').disabled = false;
    }
  });
  bind('reflect', select);
  bind('prepare', draft);
  bind('generate', generate);
  bind('stop', cancelGeneration);
  bind('attach', attach);
  $('reply').oninput = draftControls;
  bind('compare',()=>{
    if(generating || previousDraft===undefined) return;
    [previousDraft,$('reply').value]=[$('reply').value,previousDraft];
    $('reply').scrollTop=0;
    draftControls();
    message(t('Previous version restored. Switch again to compare.'));
  });
  bind('context', async () => {
    try {
      if (!(await cove.ui.reviewContext())?.ok) throw new Error();
    } catch { message(t('Open @Lightwell in Chat to choose recent panes.')); }
  });
  bind('incoming', showOffer);
  bind('accept', accept);
  bind('dismiss', dismiss);
  $('entry').oninput = () => {
    edit({note:$('entry').value});
    renderWrite();
  };
  bind('saveNote', () => write());
  bind('revert', () => { drafts.delete(day); render(); });
  bind('remove', () => {
    show('clear',t('Clear pane?'),note);
    const icon=make('img');
    icon.src=asset(moodOf(saved().mood));icon.alt='';
    $('erasePane').replaceChildren(icon,make('span',t(saved().mood)));
    $('clearText').textContent = local('Return '+fullDay(day)+' to clear glass?','让'+fullDay(day)+'的玻璃恢复透明？',fullDay(day)+'のガラスを透明に戻しますか？',fullDay(day)+'의 창을 다시 투명하게 할까요?');
    $('keep').focus();
  });
  bind('keep', note);
  bind('erase', () => write(true));
  bind('useNew', () => { drafts.delete(day); closeBook(); });
  bind('useMine', () => {
    drafts.set(day, {...current(), revision:saved()?.revision});
    note();
  });
  book.oncancel = event => {
    event.preventDefault();
    if(busy)return;
    if(['write','clear','conflict'].includes(view)&&day===openedDay){
      if(originalEdit)drafts.set(day,originalEdit);
      else drafts.delete(day);
    }
    closeBook();
  };
  book.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    const controls=[...book.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea,summary,[tabindex="0"]')].filter(el=>el.getClientRects().length&&el.tabIndex>=0);
    if(!controls.length)return;
    if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus();}
    else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus();}
  });
  document.addEventListener('keydown', event => {
    if ($('chooser').open || event.isComposing || event.altKey || event.metaKey || event.ctrlKey || busy) return;
    if (!book.open && ['ArrowRight', 'ArrowLeft'].includes(event.key)) {
      event.preventDefault();
      goTo(shiftDay(day,event.key === 'ArrowRight' ? 1 : -1));
    }
    if (book.open && view === 'almanac' && event.target.dataset.day) {
      const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];
      if (!delta) return;
      event.preventDefault();
      const key = shiftDay(event.target.dataset.day, delta);
      $('dates').querySelector('[data-day="' + key + '"]')?.focus();
    }
  });
}
async function refresh(force = false) {
  if (busy || loadingMonth || document.hidden || (ctx.phone && !ctx.connected)) return;
  const now = localDay();
  if (now !== today) {
    const follow = day === today && !book.open && !changed();
    today = now;
    if (follow) await goTo(today);
    render();
  }
  try {
    const beforeRefresh=request;
    const token = supports('sql.dataVersion') ? await cove.sql.dataVersion() : undefined;
    if (!force && !stale && (!token || token === version)) return;
    if ($('chooser').open) return;
    if (!changingLanguage && !temporaryLanguage && !book.open) {
      const code=await store.language().catch(()=>language());
      if (!changingLanguage && !temporaryLanguage && !book.open && code!==language()) setLabels(code);
    }
    if (book.open && !['almanac','month','write'].includes(view) && !stale) return;
    if (loadingMonth || request!==beforeRefresh || $('chooser').open) return;
    if (!await load(month)) return;
    version = token;
    if (view === 'almanac') renderCalendar();
    if (view === 'month') renderReview();
    render();
  } catch {
    if (force) message(t('Reconnect to the Mac to refresh saved panes.'));
  }
}
function contextChange(next) {
  const recovered = ctx.phone && !ctx.connected && next.connected;
  ctx = {...next};
  if (ctx.phone && !ctx.connected) {
    ++request;
    stale = true;
  }
  receive(ctx);
  refreshPress?.();
  if (view === 'draft') draftControls();
  if (view === 'receive') updateExcerpt();
  if (view === 'month') $('context').hidden = !supports('ui.reviewContext');
  render();
  if (recovered) refresh(true);
}
async function start() {
  await cove.ready;
  ctx = {...cove.ui.getContext()};
  store = makeStore(cove.sql);
  if (ctx.phone && !ctx.connected) {
    $('startup').textContent = t('Reconnect to the Mac to open your window.');
    await new Promise(resolve => {
      const off = cove.ui.onContextChange(next => {
        if (!next.connected) return;
        ctx = {...next};
        queueMicrotask(() => { off(); resolve(); });
      });
    });
  }
  if (!ctx.phone || supports('sql.migrate')) await store.start();
  setLanguage(await store.language().catch(()=>'en'));
  translatePage();
  if (supports('actions.register')) cove.actions.register('panes.review', () => store.review());
  if (supports('sql.dataVersion')) version = await cove.sql.dataVersion().catch(() => undefined);
  [glass, rows] = await readWindow(month);
  wire();
  setLabels(language());
  render();
  $('startup').hidden = true;
  $('atelier').inert = false;
  receive(ctx);
  refreshPress?.();
  cove.ui.onContextChange(contextChange);
  document.addEventListener('visibilitychange', () => refresh(true));
  setInterval(refresh, 6000);
  if (issue()) message(issue());
}
start().catch(() => {
  $('startup').textContent = t('Could not open Lightwell. Check the connection to Cove and reopen the app.');
});
