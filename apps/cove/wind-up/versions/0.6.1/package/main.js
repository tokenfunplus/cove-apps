import { bindLanguage } from './locale-menu.js';
import { watch } from './clockwork.js';
import { actText, themeName, showText } from './playtext.js';
import { enhancePickers } from './picker.js';
import { tr, localizeStage, language } from './language.js';
import { stationery, treatment } from './station.js';
import { themes, candidates, replayTasks, caption, addPool, filterName, finish, itemFor, localDay, parseList, today, turn } from './engine.js';
import { attractions } from './attractions.js';
import { playbill } from './shows.js';
import { advance, lead, resolveAct } from './show-engine.js';
import { deliveries } from './deliveries.js';
import { Box, migrations } from './store.js';
import { mechanism } from './mechanism.js';

const $ = id => document.getElementById(id);
const dialog = $('drawer');
const supports = method => Boolean(cove.supports?.(method));
const clock = watch({state:()=>state,save,perform,writable:()=>writable()});
const stage = mechanism(() => perform(() => spin()));
let context, box, state, lastVersion, noticeTimer;
let busy = false, syncing = false, needsRefresh = false;
let editor = '', editorTheme = 0, pending = [], suggestionSeen = false;
const seen = new Set();
const draftNotes = new Map();
let opener, undoStep, temporaryLanguage;
function undoAction(page) {
  if (!undoStep || !writable() || undoStep.after!==JSON.stringify(state.pool)) return;
  const row=el('div',undefined,'undoStub');
  row.append(el('span',undoStep.edit ? tr('Ticket updated') : tr('Ticket removed')),
    button(tr('Undo'),async()=>{
      if (!undoStep || undoStep.after!==JSON.stringify(state.pool)) return;
      const {pool,filter}=undoStep;
      if (await save({...state,pool,filter})) {
        undoStep=null;
        render();
        poolView(page);
      }
    }));
  return row;
}
async function changePool(pool,filter,edit,back) {
  const before={pool:state.pool,filter:state.filter,edit,after:JSON.stringify(pool)};
  if (await save({...state,pool,filter})) {undoStep=before;render();back();}
}
const current = () => state[state.mode];
const onStage = () => state.mode === 'show';
const offline = () => context.phone && !context.connected;
const writable = () => !needsRefresh && !context.readOnly &&
  (!context.phone || (context.connected === true && context.phoneCanEdit === true)) && supports('sql.transaction');

const {boxOffice:poolView,history:showHistory,pages}=stationery({
  el, button, actions, show, stamp, library:()=>box, getState:()=>state, writable, supports, ticketView, poolItem,
  editPool, draft, themesView, reviewButton, spin, undoAction
});
const rooms = attractions({
  el, button, actions, stamp, show, save, dialog, supports, writable, getState:()=>state,
  library:()=>box, draft, ticketView, history:showHistory, theater:()=>theater, perform
});
const theater = playbill({
  rooms, pages,
  el, button, actions, input, stamp, show, save, present, dialog, error, notice, supports,
  writable, getState:()=>state, library:()=>box, phone:()=>context.phone, draft, editPool, ticketView, received
});
const browser = deliveries({
  supported:()=>supports('ui.acceptBrowserSelection'),
  acknowledge:id=>cove.ui.acceptBrowserSelection(id),
  handled:id=>box.delivered(id),
  offer:item=>{ pending.push(item); checkInbox(true); },
  notice
});

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function stamp(theme) {
  const image = el('img');
  image.alt = '';
  image.src = 'art/stamp-' + theme + '.png';
  return image;
}
function notice(message, duration = 3400) {
  clearTimeout(noticeTimer);
  $('progress').textContent = message;
  if (duration) noticeTimer = setTimeout(() => { $('progress').textContent = ''; }, duration);
}
function error(message) {
  if (dialog.open) {
    $('error').textContent = message;
    $('error').scrollIntoView({block:'nearest'});
  } else notice(message,5500);
}
function show(heading, ...nodes) {
  treatment(dialog,heading,nodes);
  $('heading').textContent = heading;
  $('heading').setAttribute('aria-label',heading);
  $('error').textContent = '';
  $('content').replaceChildren(...nodes);
  if (!dialog.open) dialog.showModal();
  enhancePickers(dialog);
  $('close').focus({preventScroll:true});
  dialog.scrollTop = 0;
}
function button(label, action, style) {
  const b = el('button',label,style);
  b.type='button';
  b.onclick = () => perform(action);
  return b;
}
function actions(...buttons) {
  const row = el('div',undefined,'actions');
  row.append(...buttons.filter(Boolean));
  return row;
}
function input(label, value, rows = 4) {
  const block = el('label',label);
  const field = el('textarea');
  field.rows = rows;
  field.value = value;
  block.append(field);
  return [block,field];
}
function availability() {
  const canSave = writable();
  for (const id of ['daily','random','key','spin','plunger','again','complete']) $(id).disabled = !canSave || busy;
  for (const id of ['slip','peek','more','themes','myTasks','shows','vault','prizes','chatDraft','incoming']) $(id).disabled = busy;
  $('past').disabled = offline() || busy;
  $('language').disabled = busy;
  $('chatDraft').hidden = !supports('chat.addToDraft') || offline();
  $('offline').hidden = canSave;
  $('offline').textContent = offline() ? tr('Disconnected. Reconnect to your Mac to save.') :
    needsRefresh ? tr('Refreshing saved tickets…') : tr('Read only. Enable editing on your Mac to play.');
  $('stage').setAttribute('aria-busy',String(busy));
}
function render() {
  language(temporaryLanguage || state.language || 'en');
  localizeStage();
  const item = actText(current());
  stage.reset(current());
  theater.prepare();
  $('shows').querySelector('span').textContent = onStage() && !state.run.closed ? tr('Act ')+item.act+'/'+item.of : tr('Shows');
  $('shows').classList.toggle('active',onStage());
  $('meta').textContent = [onStage() && lead(item.act-1,item.players), item.done && tr('Done'), caption(item)].filter(Boolean).join(' · ');
  $('taskTitle').textContent = item.title;
  $('tip').textContent = item.tip || '';
  $('tip').hidden = !item.tip;
  $('details').querySelector('.windClock')?.remove();
  if (!item.done && writable() && !onStage() && context.surface==='panel') $('tip').after(clock(item));
  $('more').textContent = item.done ? tr('View result') : tr('View ticket');
  $('complete').textContent = onStage() ? state.run.closed ? tr('Curtain call') : item.done ? tr('Next act') : item.puzzle ? tr('Play') : tr('Done') : item.done ? tr('Next ticket') : tr('Done');
  $('themes').querySelector('span').textContent = filterName(state.filter);
  $('daily').setAttribute('aria-pressed',String(state.mode === 'daily'));
  $('random').setAttribute('aria-pressed',String(state.mode === 'shuffle'));
  $('again').classList.toggle('duplicate',Boolean(item.done || (onStage() && state.run.closed)));
  $('again').querySelector('span').textContent = onStage() ? (state.run.closed?tr('End'):item.done?tr('Next'):tr('Pass')) : item.done ? tr('Next') : tr('Swap');
  $('announcement').textContent = [item.done ? tr('Completed') : tr('Ticket'), item.title, caption(item), item.tip].filter(Boolean).join('. ');
  availability();
}

async function perform(action) {
  if (busy || !state) return;
  const origin = document.activeElement;
  if (!dialog.open && origin?.matches('button')) opener=origin;
  busy = true;
  availability();
  $('error').textContent = '';
  try {
    await action();
  } catch {
    error(tr('Could not finish this action. Check Cove access and try again.'));
  } finally {
    busy = false;
    availability();
    if (!dialog.open && document.activeElement === document.body && origin?.isConnected) origin.focus({preventScroll:true});
    if (needsRefresh && !offline()) refresh();
  }
}
async function read() {
  const version = supports('sql.dataVersion') ? await cove.sql.dataVersion() : null;
  const loaded = new Box(cove.sql);
  const {value} = await loaded.open();
  if (syncing && (busy || (dialog.open && !needsRefresh))) return;
  box = loaded;
  state = today(value,localDay());
  // Anchor first use so a new local day can advance even without an earlier spin.
  if (!value.serial && writable() && !syncing) {
    try {
      state = await box.commit(state);
    } catch {
      state = today((await box.open()).value,localDay());
    }
  }
  lastVersion = version;
  needsRefresh = false;
  render();
}
async function refresh(force = false) {
  if (!state || busy || syncing || document.hidden || offline() || stage.dragging) return;
  if (dialog.open && !needsRefresh) return;
  syncing = true;
  try {
    const changed = force || needsRefresh || (state.mode === 'daily' && current().day !== localDay()) ||
      (supports('sql.dataVersion') && await cove.sql.dataVersion() !== lastVersion);
    if (changed && !busy && (!dialog.open || needsRefresh)) await read();
  } catch {
    needsRefresh = true;
    availability();
    error(tr('Unable to refresh tickets. Check the connection to Cove.'));
  } finally { syncing = false; }
}
async function save(next, done, changes) {
  if (!writable()) { error(tr('Saving is unavailable. Check your connection and editing access.')); return false; }
  try {
    state = await box.commit(next,done,changes);
    return true;
  } catch {
    needsRefresh = true;
    if (changes?.delivery) {
      try {
        if (await box.delivered(changes.delivery)) {
          const existing = pending.find(p=>p.delivery===changes.delivery);
          if (existing) await received(existing);
          dialog.close();
          notice(tr('Already reviewed in another panel. Refreshing the latest tickets.'));
          return false;
        }
      } catch { /* Read again after reconnecting. */ }
    }
    error(tr('Save not confirmed. Check the latest ticket and History before trying again.'));
    return false;
  }
}

async function present(next, stored=false) {
  if (!stored && !await save(next)) { stage.reset(current()); return; }
  if (!dialog.open || !dialog.classList.contains('room')) {
    dialog.close();
    await stage.spin(current());
  }
  render();
  if (state.run.closed && current().skipped) await theater.curtain();
  else await ticketView(current());
}
async function passAct() {
  if (!onStage()) return;
  if (state.run.closed) return theater.curtain();
  if (current().done) return present(advance(state,localDay()));
  const next = resolveAct(state,localDay(),true);
  if (!next.run.closed) return present(next);
  if (await save(next)) { render(); await theater.curtain(); }
}
async function spin(options, source = state) {
  if (onStage() && !options) {
    stage.reset(current());
    if (state.run.closed) return theater.curtain();
    if (!current().done) return ticketView(current());
    return present(advance(state,localDay()));
  }
  if (!writable()) { error(tr('Editing is unavailable.')); stage.reset(current()); return false; }
  const next = turn(source,localDay(),options);
  if (!await save(next)) { stage.reset(current()); return false; }
  dialog.close();
  await stage.spin(current());
  render();
  return true;
}
async function complete(choice) {
  if (onStage() && state.run.closed) return theater.curtain();
  if (onStage() && current().puzzle && choice!==current().answer && !current().done) return ticketView(current());
  if (current().done) return spin();
  if (state.mode === 'daily' && current().day !== localDay()) {
    dialog.close();
    await read();
    notice(tr('A new day has begun. Check today’s ticket.'));
    return;
  }
  const next = onStage()? resolveAct(state,localDay(),false,choice) : finish(state,localDay());
  if (!await save(next,next[next.mode])) return;
  if (!onStage() || !dialog.open) {
    dialog.close();
    await stage.celebrate(current());
  }
  render();
  await ticketView(current());
}
function liveAct(item,section) {
  const {run} = state;
  const message = el('p',lead(run.index,run.players)+(run.players>1?tr(' · Pass the screen after this act.'):''),'kicker');
  if (run.players>run.bill.acts.length) message.textContent+=' '+(run.players-run.bill.acts.length===1?tr('Player ')+run.players+tr(' directs.'):tr('The other players direct.'));
  const progress = el('div',undefined,'stubs');
  run.bill.acts.forEach((a,i)=>{
    const result=run.results[i];
    const stub = el('span',result ? result.skipped?'–':'★' : i+1,i===run.index?'here':'');
    stub.title=actText(a).title;
    progress.append(stub);
  });
  const puzzle = el('div',undefined,'answers');
  if (item.puzzle) {
    const feedback = el('p','','helper');
    feedback.setAttribute('role','status');
    item.choices.forEach((answer,index)=>{
      const pick = button(answer,()=>{
        if (!writable()) return error(tr('Editing is unavailable.'));
        if (index===item.answer) return complete(index);
        pick.disabled=true;
        feedback.textContent = tr('Try again. ')+item.hint;
      });
      puzzle.append(pick);
    });
    puzzle.append(button(tr('Hint'),()=>{feedback.textContent=item.hint;},'link'),feedback);
  }
  const bar = actions(button(tr('Playbill'),theater.shows),writable() && button(tr('Pass'),passAct),!item.puzzle && writable() && button(tr('Done'),()=>complete(),'primary'));
  const performance=rooms.actorControls(state.show);
  rooms.room(showText(run.bill).name,'theatre live',performance.scene,progress,message,section,puzzle,performance.controls,bar);
}
async function ticketView(item, history = false, returnTo) {
  if (item.skipped) return theater.curtain();
  const original=item;
  item=actText(original);
  const section = el('section',undefined,'hero');
  section.dataset.serial=tr('No. ')+String(item.id).padStart(4,'0');
  section.dataset.finished=String(item.done);
  section.append(stamp(item.theme), el('p',caption(item),'kicker'), el('h3',item.title));
  if (item.tip) section.append(el('p',item.tip));
  if (item.cue && item.done) section.append(el('p',item.cue.join(' · '),'twist'));
  if (!item.done && onStage() && !history) return liveAct(item,section);
  if (item.puzzle && item.done) section.append(el('strong',item.choices[item.answer]),el('p',item.why,'helper'));
  if (!item.done) {
    const hint = item.mode === 'daily' ? tr('Today’s ticket stays here until you finish it or swap it. Wind the key to swap.') :
      tr('Turn the key or tap the wheel for a different challenge.');
    if (writable()) section.append(clock(item));
    show(item.mode === 'daily' ? tr('Daily challenge') : tr('Shuffle'),section,el('p',hint,'helper'),
      actions(writable() && button(tr('Swap'),()=>spin()),shareButton(item),writable() && button(tr('Done'),complete,'primary')));
    return;
  }
  const row = await box.result(item.id);
  if (!row) { error(tr('This ticket is unavailable. Refresh History.')); return; }
  const [block, field] = input(tr('Reflection (optional)'),draftNotes.get(item.id) ?? row.note,3);
  field.placeholder = tr('What did you notice?');
  field.maxLength = 800;
  field.readOnly = !writable() || !supports('sql.execute');
  const saveNote = button(tr('Save reflection'), async () => {
    if (!writable() || !supports('sql.execute')) return error(tr('Editing is unavailable.'));
    const text = field.value.trim();
    try {
      await box.reflect(row,text);
    } catch {
      return error(tr('Save not confirmed. Check the latest note in History before trying again.'));
    }
    row.note = text;
    field.value = text;
    changed();
    status.textContent = tr('Reflection saved on this copy.');
  },'primary wide');
  const status = el('p',tr('Saved in History · ') + item.day,'helper');
  const active = !history && onStage();
  const encore = active ? state.run.closed ? tr('Curtain call') : tr('Next act') : tr('Next ticket');
  const again = history ? button(tr('Try again'),()=>{
    if (item.showName && theater.replay(original)) return;
    return spin({task:{theme:item.theme,title:original.title,tip:original.tip,minutes:item.minutes},mode:'shuffle',filter:item.theme});
  }) : button(encore,()=>spin(),active?'primary':'');
  const star = button(row.favorite?tr('★ Saved'):tr('☆ Favorite'),async ()=>{
    if (!writable()) return error(tr('Editing is unavailable.'));
    await box.star(row);
    star.textContent=row.favorite?tr('★ Saved'):tr('☆ Favorite');
    star.setAttribute('aria-pressed',String(!!row.favorite));
  });
  star.setAttribute('aria-pressed',String(!!row.favorite));
  const share = shareButton(original,() => row.note, () => ticketView(original,history,returnTo));
  const back = history && (returnTo ? button(returnTo.label || tr('Back'),returnTo.action || returnTo) : button(tr('History'),showHistory));
  function changed() {
    const dirty = field.value.trim() !== row.note;
    if (dirty) draftNotes.set(item.id, field.value);
    else draftNotes.delete(item.id);
    status.textContent = dirty ? tr('Save your reflection before leaving this ticket.') : tr('Saved in History · ') + item.day;
    saveNote.hidden = !dirty;
    again.disabled = dirty;
    if (share) share.disabled = dirty;
    if (back) back.disabled = dirty;
  }
  field.oninput = changed;
  changed();
  const buttons=actions(saveNote, back, writable() && supports('sql.execute') && star, share, writable() && again);
  if (active) rooms.room(tr('Bravo!'),'theatre',rooms.stage({actor:item.actor,index:item.act-1,players:item.players}),section,status,block,buttons);
  else show(history ? tr('Saved ticket') : tr('Bravo!'),section,status,block,buttons);
}
function shareButton(item, note = () => '', back = () => ticketView(item)) {
  return supports('chat.addToDraft') && button(tr('Chat draft'),()=>draft(itemFor(item,note()).content,back));
}
function reviewButton() {
  return supports('ui.reviewContext') && button(tr('Review in Chat'),async () => {
    try {
      if (!(await cove.ui.reviewContext()).ok) throw Error();
    } catch { error(tr('Review is unavailable. Check Chat access or choose this app with @ in Chat.')); }
  });
}
function draft(text, back) {
  const [label, field] = input(tr('Review your draft'),text,7);
  const where = context.surface === 'panel' ? tr('the opening conversation') : tr('New chat');
  const send = button(tr('Add to draft'),async () => {
    if (!field.value.trim()) return error(tr('Enter some text first.'));
    if (new TextEncoder().encode(field.value).length > 16384) return error(tr('Shorten the draft to 16 KiB or less.'));
    try {
      if (!supports('chat.addToDraft') || !(await cove.chat.addToDraft(field.value)).ok) throw Error();
      dialog.close();
      notice(tr('Added to your Chat draft. Nothing was sent.'));
    } catch { error(tr('Could not add to the draft. Check Chat access and reopen the original conversation.')); }
  },'primary');
  show(tr('Chat draft'),label,el('p',tr('This adds only the text above to ') + where + tr('. You decide when to send it.'),'helper'),
    actions(back && button(tr('Back'),back),send));
}
function themesView() {
  const choices = el('div',undefined,'choices');
  for (const filter of ['all','mine',0,1,2,3,4,5]) {
    const mine = filter === 'mine';
    const b = button('',()=>mine && !state.pool.length ? poolView() : spin({filter}), state.filter===filter?'selected':'');
    const text = el('span',filterName(filter));
    const count = candidates({...state,filter}).length;
    text.append(el('small',count ? count + (count===1?tr(' ticket'):tr(' tickets')) : tr('Add tickets')));
    if (typeof filter === 'number') b.append(stamp(filter));
    b.append(text);
    b.disabled = !writable();
    choices.append(b);
  }
  const about = current().done ? tr('Choose a theme to start a new shuffle. Your completed ticket stays in History.') :
    tr('Choose a theme to swap your ticket and set the wheel for future spins.');
  show(tr('Choose a theme'),el('p',about,'helper'),choices,actions(button(tr('Manage my pool'),poolView,'primary')));
}
function poolItem(task,page=0) {
  const back=()=>poolView(page);
  const section = el('section',undefined,'hero');
  section.append(stamp(task.theme),el('p',caption(task),'kicker'),el('h3',task.title));
  const edit = button(tr('Edit'),()=>{
    const [block, field] = input(tr('Challenge'),task.title,3);
    const label = el('label',tr('Wheel theme'));
    const choice = themeSelect(task.theme);
    label.append(choice);
    const update = button(tr('Save changes'),async ()=>{
      const title = field.value.trim().replace(/[\r\n]+/g,' ');
      const index = state.pool.indexOf(task);
      if (index < 0) return error(tr('This pool changed. Reopen it to see the latest tickets.'));
      const others = state.pool.filter(t=>t!==task);
      let updated;
      try { updated = addPool({...state,pool:others},[title],Number(choice.value)).pool.at(-1); }
      catch (e) { return error(e.message); }
      const pool = state.pool.with(index,updated);
      await changePool(pool,state.filter,true,back);
    },'primary');
    show(tr('Edit ticket'),block,label,el('p',tr('Changes apply to future draws. Your current ticket and History stay intact.'),'helper'),
      actions(button(tr('Cancel'),()=>poolItem(task,page)),update));
  });
  const remove = button(tr('Remove'),() => show(tr('Remove ticket?'),el('p',task.title),
    el('p',tr('Your current ticket and History will stay intact.'),'helper'),actions(button(tr('Keep it'),back),
      button(tr('Remove from pool'), async () => {
        const pool = state.pool.filter(t=>t!==task);
        const filter = state.filter === 'mine' && !pool.length ? 'all' : state.filter;
        await changePool(pool,filter,false,back);
      },'primary'))));
  show(tr('My ticket'),section,actions(button(tr('Back'),back),writable() && edit,writable() && !context.phone && remove,
    writable() && button(tr('Play now'),()=>spin({task,mode:'shuffle',filter:'mine'}),'primary')));
}
function themeSelect(value) {
  const theme = el('select');
  themes.forEach(({name},i)=>theme.add(new Option(themeName(i),String(i))));
  theme.value = String(value);
  return theme;
}
function editPool(incoming) {
  const [block,field] = input(tr('One challenge per line'),incoming?.text ?? editor,6);
  field.placeholder = tr('Draw a tiny map\nFind a hidden letter');
  const theme = themeSelect(incoming?.theme ?? editorTheme);
  const themeLabel = el('label',tr('Wheel theme'));
  themeLabel.append(theme);
  function update() {
    if (incoming) { incoming.originalText??=incoming.text; incoming.text = field.value; incoming.theme = Number(theme.value); }
    else { editor = field.value; editorTheme = Number(theme.value); }
  }
  field.oninput = ()=>{
    update();
    const message=$('error').textContent;
    if (message===tr('Write one short challenge per line.') || message===tr('Review up to 120 lines at a time.')) {
      const count=parseList(field.value, incoming?.name === 'List from Chat').length;
      if (count && count<=120) $('error').textContent='';
    }
  };
  theme.onchange=update;
  const review = button(tr('Review tickets'),() => {
    update();
    const titles = parseList(field.value, incoming?.name === 'List from Chat');
    if (!titles.length) return error(tr('Write one short challenge per line.'));
    if (titles.length > 120) return error(tr('Review up to 120 lines at a time.'));
    const picked = Number(theme.value);
    const list = el('div',undefined,'list cutTickets');
    const checks = titles.map(title => {
      const label = el('label');
      const check = el('input');
      check.type = 'checkbox';
      check.disabled = Array.from(title).length > 160;
      check.checked = !check.disabled;
      label.append(check,el('span',title + (check.disabled ? tr(' (over 160 characters)') : '')));
      list.append(label);
      return check;
    });
    const add = button(tr('Add to pool'),async () => {
      let next;
      try { next = addPool(state,titles.filter((_,i)=>checks[i].checked),picked); }
      catch (e) { return error(e.message); }
      const added = next.pool.length - state.pool.length;
      if (!await save(next,undefined,{delivery:incoming?.delivery})) return;
      if (incoming) await received(incoming);
      else editor = '';
      const message = added === 1 ? tr('1 ticket added.') : added + tr(' tickets added.');
      show(tr('Ready to play'),el('p',message+tr(' Spin from your pool or keep the current ticket.')),
        actions(button(tr('Keep ticket'),()=>dialog.close()),button(tr('Spin my pool'),()=>spin({filter:'mine'}),'primary')));
    },'primary');
    const program = button(tr('Make a show'),()=>{
      const acts = titles.filter((_,i)=>checks[i].checked).map(title=>({theme:picked,title}));
      if (!acts.length || acts.length>12) return error(tr('Choose 1 to 12 lines for a show.'));
      theater.preview({name:'My matinee',intro:'One act per line. Choose your players and check every act for safety.',acts},
        {incoming,store:true,back:reviewList});
    },'primary');
    const meter=el('p','','kicker counter');
    meter.setAttribute('role','status');
    function updateCount(){
      const amount=checks.filter(c=>c.checked).length;
      meter.textContent=amount+tr(' of ')+checks.length+tr(' selected');
    }
    list.onchange=updateCount;
    updateCount();
    const reviewList = ()=>show(tr('Review tickets'),el('p',themeName(picked) + tr(' · Choose up to 12 for a show or add to your pool. Repeats are skipped.'),'helper'),
      meter,list,actions(button(tr('Edit list'),()=>editPool(incoming)),add,program,incoming?.delivery && button(tr('Cancel import'),()=>decline(incoming),'link')));
    reviewList();
  },'primary');
  const origin = el('p',incoming?.delivery ? tr('From ')+incoming.domain+tr('. Review untrusted webpage text. Remove unsafe instructions and private details. Only selected lines are saved.') : tr('Paste an activity list or write a few acts for your own show.'),'helper');
  show(incoming ? tr(incoming.name) : tr('Add tickets'),origin,block,themeLabel,
    el('p',tr('Up to 160 characters each. Review before saving to this copy.'),'helper'),
    actions(incoming && !incoming.sample ? button(incoming.delivery?tr('Cancel import'):tr('Dismiss'),()=>decline(incoming)) : button(tr('Back'),poolView),review));
}
async function received(item) {
  dismiss(item);
  if (item.delivery) await browser.finish(item.delivery);
}
async function decline(item) {
  if (item.delivery && !await save(state,undefined,{delivery:item.delivery})) return;
  await received(item);
  dialog.close();
}
function dismiss(item) {
  pending = pending.filter(p=>p!==item);
  $('inbox').hidden = !pending.length;
}
function preview(item) {
  if (!item.tasks) return editPool(item);
  const list = el('div',undefined,'list');
  for (const task of item.tasks) {
    const play = button('',async () => {
      if (task.minutes && theater.replay(task,()=>dismiss(item))) return;
      if (await spin({task,mode:'shuffle',filter:task.theme})) dismiss(item);
    });
    play.disabled = !writable();
    const info = el('span',actText(task).title);
    info.append(el('small',caption(task)));
    play.append(stamp(task.theme),info);
    list.append(play);
  }
  show(tr('Play a saved ticket'),el('p',tr('Choose a challenge to play. Story tickets reopen the full show. The saved result stays in Chat.'),'helper'),list,
    actions(button(tr('Dismiss'),()=>{dismiss(item);dialog.close();})));
}

function receive(ctx) {
  if (ctx.surface !== 'panel') return;
  browser.receive(ctx.browserSelection);
  const wasEmpty = !pending.length;
  if (ctx.suggestedText?.text && !suggestionSeen) {
    suggestionSeen = true;
    pending.push({name:'List from Chat',text:ctx.suggestedText.text});
  }
  const reply = ctx.handoff;
  if (reply && !seen.has(reply.id)) {
    seen.add(reply.id);
    const tasks = replayTasks(reply);
    if (tasks.length) pending.push({tasks});
    else notice(tr('This card has no playable ticket. Choose another saved ticket.'));
  }
  checkInbox(wasEmpty);
}
function checkInbox(offer) {
  $('inbox').hidden = !pending.length;
  if (pending.length && offer && !busy && !dialog.open) preview(pending[0]);
}
async function boot() {
  await cove.ready;
  context = cove.ui.getContext();
  if (offline()) {
    notice(tr('Waiting for your Mac. Reconnect to load your tickets.'),0);
    let stop;
    await new Promise(resolve=>{
      stop = cove.ui.onContextChange(ctx=>{
        context = ctx;
        if (!offline()) resolve();
      });
    });
    stop?.();
  }
  if (!context.phone || supports('sql.migrate')) await cove.sql.migrate(migrations);
  await read();
  if (!context.phone) cove.actions.register('tickets.review',()=>box.review());
  bindLanguage(next=>perform(async()=>{
    if (writable()) {
      if (!await save({...state,language:next})) return;
      temporaryLanguage=null;
    } else temporaryLanguage=next;
    render();
    notice(temporaryLanguage?tr('Language changed for this view only.'):'');
  }));
  dialog.addEventListener('keydown',event=>{
    if (event.key!=='Tab' || event.defaultPrevented) return;
    const controls=[...dialog.querySelectorAll('button, textarea, input, [tabindex="0"]')].filter(el=>el.getClientRects().length && !el.disabled && el.tabIndex>=0);
    if (controls.length && document.activeElement===controls[event.shiftKey?0:controls.length-1]) {
      event.preventDefault();
      controls[event.shiftKey?controls.length-1:0].focus();
    }
  });
  dialog.addEventListener('cancel',()=>{
    if (dialog.querySelector('[aria-expanded=true]')) return;
    // Escape discards text typed during review, never the pending delivery.
    for (const delivery of pending) if (delivery.originalText!==undefined) {
      delivery.text=delivery.originalText;
      delete delivery.theme;
    }
    draftNotes.clear();
    editor='';
    editorTheme=0;
  });
  dialog.addEventListener('close',()=>{
    if (dialog.open) return;
    if (opener?.isConnected && !opener.disabled) opener.focus({preventScroll:true});
    opener=null;
  });
  $('close').onclick = () => dialog.close();
  $('daily').onclick = () => perform(() => state.mode === 'daily' ? ticketView(current()) : spin({mode:'daily'}));
  $('random').onclick = () => perform(() => spin({mode:'shuffle'}));
  $('shows').onclick = () => perform(theater.shows);
  $('vault').onclick = () => perform(()=>rooms.vault());
  $('prizes').onclick = () => perform(()=>rooms.shelf());
  $('again').onclick = () => perform(() => onStage()?passAct():spin());
  $('plunger').onclick = $('complete').onclick = () => perform(complete);
  $('slip').onclick = $('peek').onclick = $('more').onclick = () => perform(()=>ticketView(current()));
  $('themes').onclick = () => perform(themesView);
  $('myTasks').onclick = () => perform(()=>poolView());
  $('incoming').onclick = () => preview(pending[0]);
  $('past').onclick = () => perform(showHistory);
  $('chatDraft').onclick = () => perform(async () => {
    const item = current();
    const note = item.done ? (await box.result(item.id))?.note : '';
    draft(itemFor(item,note).content);
  });
  notice('');
  receive(context);
  cove.ui.onContextChange(ctx => {
    const reconnect = offline() && ctx.connected;
    context = ctx;
    if (reconnect) { needsRefresh = true; refresh(true); }
    availability();
    receive(ctx);
  });
  setInterval(refresh,4000);
  document.addEventListener('visibilitychange',()=>refresh(true));
  new ResizeObserver(()=>{ if (!busy) stage.print(current()); }).observe($('stage'));
}
boot().catch(()=>notice(tr('Unable to open Wind Up! Check your connection and reopen this copy in Cove.'),0));
