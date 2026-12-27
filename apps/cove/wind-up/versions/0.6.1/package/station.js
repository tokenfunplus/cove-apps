import { actText } from './playtext.js';
import { tr } from './language.js';
import { bills } from './bills.js';
import { caption, localDay } from './engine.js';

export const leaflet = bill => {
  const index=bills.findIndex(other=>bill.id && other.id===bill.id);
  const picture=document.createElement('img');
  picture.className='print';
  picture.src='art/print-'+(index<0 ? (bill.acts[0].puzzle ? 6 : 13) : index)+'.webp';
  picture.alt='';
  return picture;
};

export function stationery({el,button,actions,show,stamp,library,getState,writable,supports,ticketView,poolItem,editPool,
  draft,themesView,reviewButton,spin,undoAction}) {
  const count = n=>String(n).padStart(2,'0');
  const label = text=>el('p',text,'kicker');
  const helper = text=>el('p',text,'helper');

  function pages(page,total,open) {
    const bar=el('div',undefined,'turnPage');
    const prev=button('‹',()=>open(page-1));
    const next=button('›',()=>open(page+1));
    prev.setAttribute('aria-label',tr('Previous page'));
    next.setAttribute('aria-label',tr('Next page'));
    prev.disabled=page<=0;
    next.disabled=page+1>=total;
    const number=el('strong',count(page+1)+' / '+count(Math.max(1,total)));
    number.setAttribute('aria-label',tr('Page ')+(page+1)+tr(' of ')+Math.max(1,total));
    bar.append(prev,number,next);
    return bar;
  }
  function boxOffice(page=0) {
    const state=getState();
    const pool=state.pool;
    const current=state[state.mode];
    const tickets=el('div',undefined,'list ticketRail');
    const rack=el('section',undefined,'boxOffice');
    const limit=Math.ceil(pool.length/4);
    page=Math.max(0,Math.min(page,limit-1));
    for (const [slot,task] of pool.slice(page*4,page*4+4).entries()){
      const b=button('',()=>poolItem(task,page));
      b.dataset.ink=task.theme;
      const theme=el('div',undefined,'stub');
      theme.append(stamp(task.theme),el('small',caption(task)));
      const details=el('div');
      details.append(el('small',tr('No. ')+String(page*4+slot+1).padStart(3,'0')),el('span',task.title));
      b.title=task.title;
      b.append(theme,details);
      tickets.append(b);
    }
    const prompt=tr('Suggest six short daily challenges about ')+caption(current).split(' · ')[0].toLowerCase()+
      tr('. Give exactly six numbered lines and no introduction. Each task must be safe, take under five minutes and use only things already nearby. Avoid photographing strangers.');
    const tools=actions(
      button(tr('Themes'),themesView),
      supports('chat.addToDraft')&&button(tr('Ask Cove for ideas'),()=>draft(prompt,()=>boxOffice(page))),
      writable()&&pool.length&&button(tr('Spin my pool'),()=>spin({filter:'mine'})),
      writable()&&button(tr('Add tickets'),()=>editPool(),'primary')
    );
    const rail=el('div',undefined,'railHead');
    rail.append(label(count(pool.length)+tr(' of 60 tickets')),limit>1 ? pages(page,limit,boxOffice) : pool.length ? helper(tr('Pick a ticket to play or edit.')) : label(tr('Box office')));
    rack.append(rail);
    if (pool.length) rack.append(tickets);
    else {
      const card=el('div',undefined,'blankStock');
      const art=leaflet(bills[13]);
      card.append(art,el('h3',tr('Print your first tickets')),helper(tr('Write a list or bring one from Chat. Choose what goes on the wheel.')));
      if (writable()) card.append(button(tr('Try a sample list'),()=>editPool({sample:true,name:tr('Sample tickets'),theme:0,
        text:[tr('Catch a teacup in a sunbeam'),tr('Frame a paper moon'),tr('Turn a ribbon into a river'),tr('Find a face in a shadow')].join('\n')}),'link'));
      rack.append(card);
    }
    const undo=undoAction(page);
    if (undo) rack.append(undo);
    rack.append(tools);
    show(tr('My pool'),rack);
  }

  async function history(starred=false,dayFilter='',page=0) {
    const now=new Date();
    const {total,days}=await library().summary(localDay(now,-6),localDay(now));
    const month=key=>new Date(key+'T12:00:00').toLocaleDateString(tr('en-US'),{month:'short',day:'numeric'});
    const book=el('article',undefined,'ledgerBook');
    const left=el('section',undefined,'logSummary');
    const week=el('div',undefined,'week');
    const right=el('section',undefined,'logEntries');
    const list=el('div',undefined,'list logList');
    const collection=await library().spread(starred,dayFilter,page);
    page=collection.index;
    for(let i=-6;i<=0;i++){
      const day=localDay(now,i);
      const n=days.find(row=>row.day===day)?.count || 0;
      const cell=button('',()=>history(starred,dayFilter===day?'':day));
      cell.setAttribute('aria-label',month(day)+', '+n+(n===1?tr(' ticket'):tr(' tickets')));
      cell.setAttribute('aria-pressed',String(dayFilter===day));
      cell.title=day;
      cell.append(el('small',new Date(day+'T12:00:00').toLocaleDateString(tr('en-US'),{weekday:'short'})),el('b',n,n?'earned':''));
      week.append(cell);
    }
    const n=days.reduce((sum,d)=>sum+d.count,0);
    left.append(label(tr('Circus almanac')),el('h3',n+tr(' this week · ')+total+tr(' all time')),week,
      helper(dayFilter?tr('Tap the selected day to see the full collection.'):tr('Tap a day to see its tickets.')),
      actions(button(starred?tr('All tickets'):tr('★ Favorites'),()=>history(!starred,dayFilter)),total&&reviewButton()));
    for (const {ticket,note,favorite} of collection.rows) {
      const b=button('',()=>ticketView(ticket,true,{label:tr('History'),action:()=>history(starred,dayFilter,page)}));
      const info=el('span');
      info.append(el('strong',(favorite?'★ ':'')+actText(ticket).title),el('small',month(ticket.day)+' · '+caption(ticket)));
      if (note) info.append(el('em',note));
      b.title=actText(ticket).title;
      b.append(stamp(ticket.theme),info);
      list.append(b);
    }
    const head=label(dayFilter?month(dayFilter)+' · '+collection.total+tr(' saved'):collection.total+tr(' saved ')+(collection.total===1?tr('ticket'):tr('tickets')));
    if (!collection.total) {
      const empty=el('div',undefined,'memoryEmpty');
      empty.append(leaflet(bills[dayFilter?17:starred?15:4]),el('h3',dayFilter?tr('No tickets this day'):starred?tr('Your favorite moments'):tr('An unwritten page')),
        helper(dayFilter?tr('Choose a different day or return to all dates.'):starred?tr('Tap Favorite on a completed ticket to keep it here.'):tr('Finish your first ticket to start a collection.')));
      if (dayFilter) empty.append(button(tr('All dates'),()=>history(starred),'link'));
      list.append(empty);
    }
    right.append(head,list);
    if (collection.total && collection.total<=2) {
      const seal=el('div','★ Wind Up! ★','imprint');
      seal.setAttribute('aria-hidden','true');
      seal.append(el('small',collection.rows[0].ticket.day));
      right.append(seal);
    }
    if (collection.total>4) right.append(pages(page,Math.ceil(collection.total/4),i=>history(starred,dayFilter,i)));
    book.append(left,right);
    show(starred?tr('Favorites'):tr('History'),book);
  }
  return {boxOffice,history,pages};
}

export function treatment(dialog,heading,nodes) {
  const has=type=>nodes.some(n=>n?.classList?.contains(type));
  const desk= has('roomShell')?'room':has('ledgerBook')?'logbook':has('boxOffice')?'pool':
    has('billGrid')?'programs':has('playProgram')?'playProgram':has('choices')?'themes':
    has('hero')?'souvenir':[tr('Remove ticket?'),tr('Remove show?')].includes(heading)?'removal':
    [tr('Chat draft'),tr('Cove AI draft'),tr('Writing your show')].includes(heading)?'letter':
    [tr('Tour journal'),tr('My shows'),tr('Build a show')].includes(heading)?'binder':
    heading===tr('Ready to play')?'receipt':'clerk';
  dialog.className='parchment '+desk;
  dialog.dataset.tone=desk==='letter'||desk==='themes'||desk==='clerk'||desk==='pool'?'teal':'red';
}
