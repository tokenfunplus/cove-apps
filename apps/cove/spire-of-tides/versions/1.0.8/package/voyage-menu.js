import {lighthouse} from './map-art.js';
import {harborSignals, bellsRung, bellLabels, ferryStop, passageLog, savedVoyageScreen} from './ferry-log.js';
import {floorName} from './world.js';
import {setText} from './language-ui.js';
import {mountPrologue} from './prologue.js';

const headings = {pause:'航程菜单',title:'航程已保存',confirm:'从序章重新开始？'};

export function mountVoyageMenu({change, render, paused, blocked}) {
  const get = id => document.getElementById(id);
  const screen = get('voyage-screen'), shell = screen.closest('main');
  const prologue = get('prologue'), openPrologue = mountPrologue(prologue, () => persist('playing'));
  let state, revision, mode = '', transient = '', returnTo = '', confirmRevision;
  function choose(next) {
    transient = next;
    update(state,revision);
  }

  function update(run, currentRevision) {
    if (transient && revision !== currentRevision) transient = '';
    state = run;
    revision = currentRevision;
    const next = transient || savedVoyageScreen(state, revision);
    const changed = next !== mode;
    mode = next;
    screen.hidden = !mode;
    paused(Boolean(mode));
    if (!mode) {
      delete shell.dataset.voyage;
      if (changed) get('map').focus({preventScroll:true});
      return;
    }
    shell.dataset.voyage = mode;
    setText(get('floor-name'),'潮痕之塔');
    prologue.hidden = mode !== 'intro';
    screen.querySelector('.voyage-sheet').hidden = !prologue.hidden;
    if (changed) {
      get('voyage-error').textContent = '';
      screen.scrollTop = 0;
    }
    if (mode === 'intro') {
      if (changed) openPrologue();
      return;
    }
    screen.setAttribute('aria-labelledby','voyage-heading');
    setText(get('voyage-heading'),headings[mode]);
    const count = bellsRung(state);
    setText(get('voyage-meta'),'第 '+state.floor+' 层 · '+floorName(state.floor));
    const report = !state.finished && state.bosses.includes(50) ? harborSignals[5] : passageLog(count);
    setText(get('voyage-summary'),mode === 'confirm' ?
      '这会替换当前航程。楼层、装备、金币、印章和船具都将重置。' : report);
    get('voyage-continue').hidden = mode !== 'pause' && mode !== 'title';
    get('voyage-restart').hidden = get('voyage-continue').hidden;
    get('voyage-save').hidden = mode !== 'pause';
    get('voyage-cancel').hidden = get('voyage-confirm').hidden = mode !== 'confirm';
    if (changed) {
      (mode === 'confirm' ? get('voyage-cancel') : get('voyage-heading')).focus({preventScroll:true});
    }
    const banner = get('voyage-harbor');
    lighthouse(banner);
    const c = banner.getContext('2d'), x = 70+count*31;
    c.fillStyle='#182b31'; c.fillRect(x,79,19,3); c.fillRect(x+3,82,13,1); c.fillRect(x+11,72,1,7);
    c.fillStyle='#dbab6b'; c.fillRect(x+3,76,7,3); c.fillRect(x+12,72,4,2);
    c.fillStyle='#ffe5a5'; c.fillRect(x+5,76,2,2);
  }
  get('voyage-open').onclick = () => { if (state && !blocked()) choose('pause'); };
  async function persist(next, fresh = false) {
    const ok = await change(draft => { draft.voyageScreen = next; }, {fresh, deferRender:true});
    if (ok) { transient = ''; render(); }
  }
  get('voyage-continue').onclick = () => {
    if (mode === 'title') return persist('playing');
    transient = ''; render();
  };
  get('voyage-save').onclick = () => persist('title');
  get('voyage-restart').onclick = () => {
    returnTo = transient;
    confirmRevision = revision;
    choose('confirm');
  };
  get('voyage-cancel').onclick = () => { choose(returnTo); get('voyage-restart').focus(); };
  get('voyage-confirm').onclick = () => { if(mode === 'confirm' && confirmRevision === revision) return persist('intro',true); };
  return {
    update, get active() { return Boolean(mode); },
    escape() {
      if(mode === 'confirm') get('voyage-cancel').click();
      else if(mode === 'pause') get('voyage-continue').click();
    }
  };
}

export function renderFerryLog(summary,state,replay) {
  const count=bellsRung(state), book=document.createElement('details'), title=document.createElement('summary'), list=document.createElement('ol');
  book.className='ferry-log';
  title.textContent='渡船航迹';
  for(let i=0;i<=count;i++){
    const row=document.createElement('li'), stop=document.createElement('strong'), report=document.createElement('p');
    stop.textContent=bellLabels[i]+' · '+ferryStop(i);
    report.textContent=passageLog(i);
    row.append(stop,report);
    if(i>0){
      const button=document.createElement('button');
      button.type='button';button.textContent='回看这一幕';
      button.setAttribute('aria-label','回看这一幕 · '+ferryStop(i));
      button.onclick=()=>replay(i,button);row.append(button);
    }
    list.append(row);
  }
  book.append(title,list);summary.append(book);
}
