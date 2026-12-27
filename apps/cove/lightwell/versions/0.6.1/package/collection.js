import {syncPickers} from './pickers.js';
import {t,local} from './locale.js';
import {moods,moodOf,dayOf,monthOf,monthTitle,numberOf,firstSlot,lengthOf,pretty,fullDay,localDay,pad,countLabel,countMoods,litLabel} from './calendar.js';
import {detailLine,highlights,subjects} from './journal.js';
import {openGlass} from './glass.js';
import {designs} from './tracery.js';

const $ = id => document.getElementById(id);
const node = (tag, text) => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  return el;
};
function button(text,action) {
  const el = node('button',text);
  el.type = 'button';
  el.onclick = action;
  return el;
}
function gem(mood) {
  const icon = node('img');
  icon.src = 'art/' + mood.stone + '.png';
  icon.alt = '';
  return icon;
}

export function createCollection({store,show,close,calendar,review,goTo,changeMonth,state,setGlass,message}) {
  let selected, year, token=0, filters, before, story=[], index, timer;
  const is = id => state().view === id;
  function leave() {
    clearInterval(timer);
    timer = null;
    token++;
    selected = null;
    $('play').textContent = t('Play');
    $('storyNote').open = false;
  }
  function windows() {
    const {month,glass} = state();
    show('windows',t('Choose a window'));
    $('galleryIntro').textContent = monthTitle(month) + ' · '+local('One month, four stories','一个月，四个故事','ひと月、四つの物語','한 달, 네 가지 이야기');
    $('collection').replaceChildren();
    for (const design of designs) {
      const current = design.key === glass.key;
      const tile = button('',()=>exhibit(design));
      const art = node('img');
      art.src = 'art/' + design.key + '.webp';
      art.alt = t(design.caption);
      tile.setAttribute('aria-pressed',String(current));
      tile.dataset.scene = design.key;
      tile.append(art,node('span',t(design.name)),node('small',current ? t('In the frame') : t(design.caption)));
      $('collection').append(tile);
    }
  }
  async function exhibit(design) {
    const {glass,month,rows} = state();
    show('exhibit',t(design.name),windows);
    const stamp=++token;
    $('sample').hidden=true;
    $('sceneDescription').textContent = t(design.question);
    $('keepScene').disabled=true;
    $('keepScene').textContent=t('Preparing window…');
    try {
      const artwork = design.key===glass.key ? glass : await openGlass($('glass'),design.key);
      if (stamp!==token) return;
      selected = artwork;
      selected.renderInto($('sample'),rows);
      $('sample').hidden=false;
      $('keepScene').textContent = design.key===glass.key ? t('Return to window') : local('Use for '+monthTitle(month),'用于'+monthTitle(month),monthTitle(month)+'に使う',monthTitle(month)+'에 적용');
      $('keepScene').disabled=!state().writable && glass.key!==design.key;
      if ($('keepScene').disabled) message(t('Editing access is needed to change the window.'));
    } catch { message(t('Could not load this design. Try reopening the gallery.')); }
  }
  $('keepScene').onclick=async()=>{
    const {glass,month,writable}=state();
    if (!selected) return;
    if (glass.key===selected.key) return close();
    if (!writable) return message(t('Enable editing and reconnect before saving.'));
    const stamp=++token, design=selected;
    $('keepScene').disabled=true;
    try {
      await store.chooseScene(month,design.key);
      if (stamp!==token) return;
      setGlass(design);
      close();
      message(monthTitle(month) + ' · ' + t(designs.find(d=>d.key===design.key).name));
    } catch {
      if (stamp===token) {
        $('keepScene').disabled=false;
        message(t('Could not confirm the window change. Reopen the month to check.'));
      }
    }
  };
  async function yearbook(newYear=Number(state().month.slice(0,4))) {
    year=newYear;
    const current=Number(localDay().slice(0,4));
    show('year',t('Yearbook'));
    const stamp=++token;
    $('yearNumber').textContent=year;
    $('yearPrev').disabled=year<=1000;
    $('yearNext').disabled=year>=current;
    $('yearStats').textContent=t('Reading your colors…');
    $('yearGrid').replaceChildren();
    $('yearLegend').replaceChildren();
    $('yearHint').textContent='';
    try {
      const [entries,scenes]=await Promise.all([store.year(year),store.gallery(year)]);
      if (stamp!==token) return;
      const stats=highlights(entries);
      $('yearStats').textContent=litLabel(entries.length)+'  ·  '+countLabel(stats.notes,'note')+'  ·  '+countLabel(stats.stars,'favorite');
      const lookup=new Map(entries.map(r=>[r.day,r]));
      for (let i=1;i<=12;i++) {
        const key=year+'-'+pad(i);
        const days=entries.filter(r=>monthOf(r.day)===key).length;
        const tile=button('',async()=>{
          if (await changeMonth(key) && is('year')) calendar();
        });
        tile.dataset.month=key;
        const scene=scenes.find(item=>item.month===key)?.scene;
        const design=designs.find(item=>item.key===scene)||designs[0];
        tile.style.setProperty('--month-scene','url(art/'+design.key+'.webp)');
        tile.title=monthTitle(key)+' · '+t(design.name);
        if(days)tile.classList.add('litMonth');
        tile.setAttribute('aria-label',monthTitle(key)+', '+litLabel(days)+', '+t(design.name));
        if (state().month===key) tile.setAttribute('aria-current','date');
        tile.disabled=key>monthOf(localDay());
        const label=node('span',pretty(key+'-01',{month:'short'}));
        label.append(node('b',days || '–'));
        const grid=node('div');
        for(let n=1;n<=lengthOf(key);n++) {
          const date=dayOf(key,n);
          const dot=node('i');
          if(n===1) dot.style.gridColumnStart=firstSlot(key)+1;
          const row=lookup.get(date);
          if(row) {
            dot.style.backgroundImage='url(art/'+moodOf(row.mood).stone+'.png)';
            dot.title=fullDay(date)+' · '+t(row.mood);
          }
          grid.append(dot);
        }
        tile.append(label,grid);
        $('yearGrid').append(tile);
      }
      for (const mood of countMoods(entries)) {
        const legend=node('span',t(mood.name)+' '+mood.count);
        legend.prepend(gem(mood));
        $('yearLegend').append(legend);
      }
      $('yearHint').textContent=entries.length?t('Choose a month to revisit its calendar.'):t('Choose a month to add a memory. Clear days are welcome.');
    } catch { if(stamp===token) $('yearStats').textContent=t('Could not load this year. Reconnect and try again.'); }
  }
  $('yearPrev').onclick=()=>yearbook(year-1);
  $('yearNext').onclick=()=>yearbook(year+1);
  $('library').onclick=$('toYear').onclick=()=>yearbook();
  $('gallery').onclick=windows;

  $('chooseFeeling').add(new Option(t('Any mood'),''));
  for(const mood of moods) $('chooseFeeling').add(new Option(t(mood.name),mood.name));
  $('chooseSubject').add(new Option(t('Any tag'),''));
  for(const tag of subjects) $('chooseSubject').add(new Option(t(tag),tag));
  function archive(star) {
    show('archive',t('Find entries'),()=>yearbook(year));
    $('onlyStars').checked=star;
    $('query').value=$('chooseFeeling').value=$('chooseSubject').value='';
    search();
  }
  async function search(append=false) {
    syncPickers();
    const stamp=++token;
    if (!append) {
      filters={text:$('query').value,mood:$('chooseFeeling').value,tag:$('chooseSubject').value,star:$('onlyStars').checked};
      $('results').replaceChildren();
    }
    $('more').hidden=true;
    try {
      const result=await store.find({...filters,before:append?before:undefined});
      if(stamp!==token) return;
      for (const row of result.rows) {
        const card=node('article');
        card.className='memory';
        card.style.setProperty('--gem','url(art/'+moodOf(row.mood).stone+'.png)');
        const title=node('div');
        title.className='between';
        title.append(node('time',fullDay(row.day)),button(t('View pane'),()=>goTo(row.day)));
        const text=node('p',[t(row.mood),detailLine(row)].filter(Boolean).join(' · '));
        text.className='muted';
        card.append(title,text);
        if (row.note) {
          const details=node('details');
          const body=node('p',row.note);
          body.dir='auto';
          details.append(node('summary',t('Private note')),body);
          card.append(details);
        }
        $('results').append(card);
      }
      if (!$('results').childElementCount) $('results').append(node('p',t('No matching entries. Try another word or a different tag.')));
      before=result.rows.at(-1)?.day;
      $('more').hidden=!result.more;
    } catch { if(stamp===token) message(t('Could not read your journal. Reconnect and try again.')); }
  }
  $('find').onclick=()=>archive(false);
  $('favorites').onclick=()=>archive(true);
  $('search').onclick=()=>search();
  $('resetQuery').onclick=()=>{
    $('onlyStars').checked=false;
    $('query').value=$('chooseFeeling').value=$('chooseSubject').value='';
    search();
    $('query').focus();
  };
  $('more').onclick=()=>search(true);
  $('query').onkeydown=event=>{if(!event.isComposing && event.key==='Enter') search();};
  $('chooseFeeling').onchange=$('chooseSubject').onchange=$('onlyStars').onchange=()=>search();

  function frame(n) {
    const {glass}=state();
    index=n;
    const row=story[index];
    glass.renderInto($('storyGlass'),story.slice(0,index+1),numberOf(row.day),moodOf(row.mood));
    $('storyLabel').textContent=pretty(row.day)+' · '+t(row.mood);
    $('storyDetail').textContent=(index+1)+' / '+story.length+(detailLine(row)?' · '+detailLine(row):'');
    $('scrub').value=index+1;
    $('stepBack').disabled=!index;
    $('stepForward').disabled=index===story.length-1;
    $('storyNote').hidden=!row.note;
    $('storyNote').open=false;
    $('storyNote').querySelector('p').textContent=row.note;
    if(index===story.length-1) pause();
  }
  function pause() {
    clearInterval(timer);
    timer=null;
    $('play').textContent=index===story.length-1?t('Replay'):t('Play');
  }
  $('replay').onclick=()=>{
    story=[...state().rows];
    if(!story.length)return;
    show('story',monthTitle(state().month),review);
    $('scrub').max=story.length;
    $('play').hidden=$('scrub').hidden=story.length===1;
    frame(0);
  };
  $('play').onclick=()=>{
    if(timer) return pause();
    if(index===story.length-1) frame(0);
    $('play').textContent=t('Pause');
    timer=setInterval(()=>frame(index+1),1750);
  };
  $('visit').onclick=()=>{pause(); goTo(story[index].day);};
  $('storyNote').ontoggle=()=>{if($('storyNote').open) pause();};
  $('scrub').oninput=()=>{pause();frame(Number($('scrub').value)-1);};
  $('stepForward').onclick=()=>{pause();frame(index+1);};
  $('stepBack').onclick=()=>{pause();frame(index-1);};
  document.addEventListener('visibilitychange',()=>{ if (timer && document.hidden) pause(); });
  return {leave, windows, yearbook:()=>yearbook(year)};
}
