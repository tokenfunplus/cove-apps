import { arrangeDraft } from './model-draft.js';
import { actText, showText, themeName } from './playtext.js';
import { tr, locale } from './language.js';
import { leaflet } from './station.js';
import { bills } from './bills.js';
import { riddles } from './riddles.js';
import { localDay, themes } from './engine.js';
import { aiPrompt, begin, continuation, decodeIdeas, defaults, lead, mix, puzzleShow, totalTime } from './show-engine.js';

export function playbill(api) {
  const {el, button, actions, input, stamp, show, save, present, dialog, error, notice, supports,
    writable, getState, library, draft, editPool, ticketView, received} = api;
  const helper = message => el('p',message,'helper');
  const ribbon = message => el('p',message,'kicker');
  let prefs = defaults(), idea = '', generation;
  const time = bill => totalTime(bill) ? totalTime(bill)+tr(' min') : tr('Self-paced');
  const spotlight = () => bills[Math.floor(Date.parse(localDay())/86400000) % bills.length];

  // Decode the five playbill prints while the wheel is visible. Reuse the
  // actual images so opening the curtain does not trigger another fetch.
  const cards = [0,8,6,13].map(i=>leaflet(bills[i]));
  let posterBill, posterArt;
  function prepare() {
    const run=getState().run;
    const bill=run && !run.closed ? run.bill : spotlight();
    if (bill!==posterBill) {
      posterBill=bill;
      posterArt=leaflet(bill);
      posterArt.decode().catch(()=>{});
    }
  }
  for (const image of cards) image.decode().catch(()=>{});

  function select(label, options, current) {
    const block = el('label',label);
    const field = el('select');
    for (const [value,name] of options) field.add(new Option(name,String(value)));
    field.value = String(current);
    block.append(field);
    return [block,field];
  }
  function players(n=1,group=false) {
    return select(tr('Players'),[[1,tr('Solo')],[2,tr('2 players')],[3,tr('3 players')],[4,tr('4 players')]].slice(group?1:0),Math.max(group?2:1,n));
  }
  function card(theme,title,detail,action) {
    const b = button('',action);
    const text = el('span',title);
    text.append(el('small',detail));
    b.append(stamp(theme),text);
    return b;
  }
  function shows() {
    const state = getState();
    const {run} = state;
    const featured = spotlight();
    const kiosk = el('div',undefined,'kiosk');
    const poster = button('',()=>run && !run.closed ? resume() : preview(featured),'poster');
    const live = run && !run.closed;
    const bill = live ? run.bill : featured;
    const top = live ? tr('Resume · Act ')+(run.index+1)+tr(' of ')+bill.acts.length : tr('Today’s feature · ')+time(bill);
    prepare();
    poster.append(posterArt,el('span',top),el('strong',showText(bill).name),el('small',live ? actText(run.bill.acts[run.index]).title : showText(bill).intro));
    const choices = el('div',undefined,'choices');
    choices.append(
      card(2,tr('Solo stories'),tr('Three linked acts'),()=>catalog(false)),
      card(1,tr('Pass & play'),tr('2–4 players'),()=>catalog(true)),
      card(4,tr('Riddle Ring'),(state.solved?.length||0)+tr(' of ')+riddles.length+tr(' solved'),()=>preview(puzzleShow(riddles,state.solved,state.recent))),
      card(0,tr('Build a show'),supports('ai.generate')?tr('Mix or use Cove AI'):tr('Time & setting'),builder)
    );
    for(const [i,b] of [...choices.children].entries()) b.firstElementChild.replaceWith(cards[i]);
    kiosk.append(poster,choices);
    const trail = el('div',undefined,'trail');
    for (const b of bills) {
      const cleared = state.cleared?.includes(b.id);
      const star = el('span',cleared?'★':'☆');
      star.title = showText(b).name;
      trail.append(star);
    }
    kiosk.append(actions(button(tr('My shows'),saved),button(tr('Make from a list'),()=>editPool())),
      ribbon(tr('Tour · ')+(state.cleared?.length || 0)+tr(' of ')+bills.length+tr(' full shows')),trail);
    kiosk.append(actions(button(tr('Tour journal'),journal,'link'),run?.closed && button(tr('Last curtain call'),curtain,'link')));
    api.rooms.room(tr('Playbill'),'theatre',api.rooms.stage(),kiosk);
  }
  function catalog(group,filter=tr('All shows'),page=0) {
    const list=el('div',undefined,'list billGrid');
    const filters=actions(...[tr('All shows'),tr('Unplayed'),tr('Collected')].map(option=>{
      const b=button(option,()=>catalog(group,option),filter===option?'primary':'');
      b.setAttribute('aria-pressed',String(filter===option));
      return b;
    }),button(tr('Playbill'),shows));
    const earned=bill=>getState().cleared?.includes(bill.id);
    const selection=bills.filter(b=>b.group===group && (filter===tr('All shows')||(filter===tr('Collected')?earned(b):!earned(b))));
    const total=Math.ceil(selection.length/4);
    page=Math.max(0,Math.min(page,total-1));
    for (const bill of selection.slice(page*4,page*4+4)) {
      const b=button('',()=>preview(bill,{back:()=>catalog(group,filter,page)}));
      const card=el('div');
      card.append(ribbon((earned(bill)?tr('★ Collected'):group?tr('2–4 players'):tr('Solo'))+' · '+time(bill)),
        el('strong',showText(bill).name),el('small',showText(bill).intro));
      b.append(leaflet(bill),card);
      list.append(b);
    }
    if (!selection.length) {
      const empty=el('section',undefined,'emptyStage');
      empty.append(leaflet(bills[15]),el('h3',filter===tr('Collected')?tr('Your first star awaits'):tr('A full house!')),
        helper(filter===tr('Collected')?tr('Finish a full program to earn its first star.'):tr('You have played every program. Pick a favorite for an encore.')));
      list.append(empty);
    }
    const foot=el('footer',undefined,'playFoot');
    foot.append(helper(group?tr('Take turns on one device. A fourth player can direct the puppets.'):tr('Finish all three acts to earn a tour star. Passing an act never costs a star.')),
      api.pages(page,total,n=>catalog(group,filter,n)));
    show(group?tr('Pass & play'):tr('Solo stories'),filters,list,foot);
  }
  async function journal() {
    const list=el('div',undefined,'list');
    let cursor;
    const more=button(tr('Earlier performances'),page);
    async function page() {
      const entries=await library().journal(cursor);
      for (const row of entries) {
        cursor=row.ticket_id;
        const item=button('',async()=>curtain(await library().performance(row.ticket_id)));
        const name=el('span',locale!=='en'?showText((await library().performance(row.ticket_id)).bill).name:row.name);
        name.append(el('small',row.day));
        item.append(leaflet(bills.find(b=>b.name===row.name)||bills[15]),name);
        list.append(item);
      }
      more.hidden=entries.length<20;
    }
    await page();
    show(tr('Tour journal'),helper(cursor?tr('Choose a curtain call to read each player’s memories or replay the show.'):tr('Your first curtain call will appear here. You can pass an act and still keep the story.')),list,actions(more,button(tr('Playbill'),shows,'primary')));
  }
  async function saved() {
    const list = el('div',undefined,'list');
    let cursor;
    const more = button(tr('Older shows'),page);
    async function page() {
      const rows = await library().programs(cursor);
      for (const row of rows) {
        cursor = row.id;
        const b = button(locale!=='en'?showText(await library().program(row.id)).name:row.name,async ()=>preview(await library().program(row.id),{back:saved,stored:row.id}));
        b.prepend(leaflet(bills[13]));
        list.append(b);
      }
      more.hidden = rows.length<20;
    }
    await page();
    show(tr('My shows'),helper(cursor?tr('Choose a program to play it again.'):tr('Save a mix or turn a list from Chat or Ask Cove into a show.')),list,
      actions(more,button(tr('Playbill'),shows),button(tr('Build a show'),builder,'primary')));
  }
  function resume() {
    const state = getState();
    if (state.mode==='show') return ticketView(state.show);
    return present({...state,mode:'show'});
  }

  function preview(bill,{back=shows,store=false,incoming,stored=false,afterStart}={}) {
    const [people,count] = players(bill.players || 1,bill.group);
    const header = el('div',undefined,'overview');
    header.append(ribbon(bill.acts.length+tr(' acts · ')+time(bill)),helper(showText(bill).intro),people);
    const list = el('ol',undefined,'actlist');
    const names = [];
    for (const [i,act] of bill.acts.entries()) {
      const line = el('li');
      const detail = el('div');
      const name = el('strong');
      names.push(name);
      detail.append(name,el('small',act.puzzle?tr('Mystery ')+(i+1)+' · '+themeName(act.theme):actText(act).tip || themeName(act.theme)));
      line.append(stamp(act.theme),detail);
      list.append(line);
    }
    function roles() {
      names.forEach((name,i) => {
        const a=bill.acts[i];
        name.textContent = (Number(count.value)>1 ? lead(i,Number(count.value))+' · ' : '') +actText(a).title+(a.minutes?' · '+a.minutes+tr(' min'):'');
      });
    }
    count.onchange = roles;
    roles();
    const [title,field] = input(tr('Show name'),showText(bill).name,1);
    field.maxLength=60;
    field.className='short';
    const saveCopy = el('input');
    saveCopy.type = 'checkbox';
    saveCopy.checked = store;
    const toggle = el('label',tr('Save a copy in My shows'));
    toggle.className='saveCopy';
    toggle.prepend(saveCopy);
    const panel = el('div',undefined,'playProgram');
    const cover=el('div',undefined,'cover');
    cover.append(ribbon(bill.group?tr('Pass & play'):bill.acts[0].puzzle?tr('Mystery series'):bill.id?tr('Solo stories'):tr('Private performance')),
      leaflet(bill),el('h3',showText(bill).name),helper(showText(bill).intro));
    header.replaceChildren(ribbon(bill.acts.length+(bill.acts.length===1?tr(' act'):tr(' acts'))+' · '+time(bill)),people);
    panel.append(cover);
    if (store) {
      panel.append(title);
      field.oninput=()=>{cover.querySelector('h3').textContent=field.value.trim()||tr('Untitled');};
    }
    panel.append(header,list);
    if (store) panel.append(toggle);
    const run = getState().run;
    const replaces = run && !run.closed;
    if (replaces) panel.append(helper(tr('Starting replaces the paused show “')+showText(run.bill).name+tr('”. Completed tickets stay in History.')));
    if (bill.acts.length<4) {
      const direction=helper(tr('Extra players direct the puppets and choose the twists.'));
      panel.append(direction);
      count.onchange=()=>{ roles(); direction.hidden=Number(count.value)<=bill.acts.length; };
      count.onchange();
    }
    async function apply(play) {
      const name = field.value.trim().replace(/[\r\n]+/g,' ');
      if (!name) return error(tr('Give this show a name.'));
      const groupSize = Number(count.value);
      const renamed=store && name!==showText(bill).name;
      const program = {...bill,...renamed?{name,userNamed:true}:{},players:groupSize};
      const state = getState();
      const next = play ? begin(state,program,groupSize,localDay()) : state;
      const changes = {delivery:incoming?.delivery, bill:store && (saveCopy.checked || !play) ? program : undefined};
      if (!await save(next,undefined,changes)) return;
      if (incoming) await received(incoming);
      if (!play) { dialog.close(); notice(tr('Saved to My shows.')); return; }
      afterStart?.();
      await present(next,true);
    }
    const saveOnly = button(tr('Save only'),()=>apply(false));
    saveCopy.onchange = ()=>{saveOnly.hidden=!saveCopy.checked;};
    const remove = stored && writable() && !api.phone() && supports('sql.execute') && button(tr('Remove'),()=>{
      show(tr('Remove show?'),helper(tr('This removes “')+showText(bill).name+tr('” from My shows. The active game and completed tickets stay on this copy.')),
        actions(button(tr('Keep'),saved),button(tr('Remove show'),async ()=>{
          if (!writable() || api.phone()) return error(tr('Editing is unavailable.'));
          await library().removeProgram(stored,bill);
          await saved();
        },'primary')));
    });
    show(store?tr('Review show'):showText(bill).name,panel,actions(button(tr('Back'),back),remove,
      store && writable() && saveOnly,
      writable() && button(replaces?tr('Replace & play'):stored?tr('Play again'):tr('Start show'),()=>apply(true),'primary')));
  }

  function builder() {
    const grid = el('div',undefined,'formGrid');
    const [timeLabel,minutes] = select(tr('Time budget'),[3,5,10,15,20].map(n=>[n,n+tr(' minutes')]),prefs.minutes);
    const [setting,place] = select(tr('Setting'),[['desk',tr('At a desk')],['home',tr('Around home')],['window',tr('Near a window')]],prefs.place);
    const [pace,energy] = select(tr('Energy'),[['any',tr('Any pace')],['quiet',tr('Quiet')],['lively',tr('Lively')]],prefs.energy);
    const [people,count] = players(prefs.players);
    const [wheel,theme] = select(tr('Theme'),[['any',tr('All themes')],...themes.map((t,i)=>[i,themeName(i)])],prefs.theme);
    grid.append(timeLabel,setting,pace,people);
    function update() {
      prefs = {minutes:Number(minutes.value),place:place.value,energy:energy.value,theme:theme.value,players:Number(count.value)};
    }
    const local = button(tr('Mix local acts'),()=>{
      update();
      let bill;
      try { bill=mix(prefs,getState().recent); }
      catch(e) { return error(e.message); }
      preview(bill,{back:builder,store:true});
    },'primary');
    const panel = el('div',undefined,'showBuilder');
    panel.append(grid,wheel,helper(tr('Mix up to three acts. Shared games rotate the lead after each turn.')),actions(button(tr('Playbill'),shows),local));
    if (supports('ai.generate')) {
      const [block,field] = input(tr('Optional idea for Cove AI'),idea,2);
      field.maxLength = 300;
      field.placeholder = tr('A mystery told with paper boats');
      field.oninput = ()=>{ idea = field.value; };
      const make = button(tr('Write with Cove AI'),()=>{
        update();
        generate();
      });
      panel.append(el('hr'),block,helper(tr('Only the settings above and this idea go to your selected Cove model. Review the result before playing.')),actions(make));
    } else panel.append(helper(tr('Cove AI is unavailable here. Local mixes work offline.')));
    show(tr('Build a show'),panel);
  }
  function generate() {
    if (!supports('ai.generate') || generation) return error(tr('Use a local mix or try again later.'));
    const request = {prefs:{...prefs}};
    generation = request;
    show(tr('Writing your show'),helper(tr('Cove is drafting your acts. No tickets have been saved.')),actions(button(tr('Cancel'),()=>{
      cancel();
      builder();
    })));
    const failed = () => {
      if (generation!==request) return;
      generation=undefined;
      builder();
      error(tr('No show returned. Check your model or permissions, or choose Mix local acts.'));
    };
    try {
      cove.ai.generate(aiPrompt(request.prefs,idea)).then(text=>{
        if (request!==generation) return;
        if (typeof text!=='string' || !text.trim() || text.length>12000) return failed();
        generation=undefined;
        reviewIdeas(arrangeDraft(text,request.prefs),request.prefs);
      },failed);
    } catch { failed(); }
  }
  function cancel() {
    if (!generation) return;
    generation=undefined;
    if (supports('ai.cancel')) cove.ai.cancel().catch(()=>{});
  }
  dialog.addEventListener('close',cancel);
  function reviewIdeas({text,original,resize},settings) {
    const [block,field] = input(tr('Edit the proposed acts'),text,8);
    const review = button(tr('Review show'),()=>{
      let program;
      try { program=decodeIdeas(field.value,settings); }
      catch(e) { return error(e.message); }
      preview(program,{back:()=>reviewIdeas({text:field.value,original,resize},settings),store:true});
    },'primary');
    const comparison=[];
    if (original) {
      const source=el('details',undefined,'sourceSlip');
      const label=el('summary',resize ? tr('Times adjusted to fit · View original') : tr('Acts arranged · View original'));
      label.tabIndex=0;
      source.append(label,el('p',original));
      comparison.push(source);
    }
    show(tr('Cove AI draft'),helper(tr('Check each activity for safety and fit. Delete or rewrite any line.')),...comparison,block,
      helper(tr('One plain action per line, or minutes | theme | title | instruction. Budget ')+settings.minutes+tr(' min.')),
      actions(button(tr('Discard'),builder),review));
  }
  async function curtain(run=getState().run) {
    const back=()=>curtain(run);
    const {bill,results,players} = run;
    const count = results.filter(r=>!r.skipped).length;
    const panel = el('div',undefined,'hero');
    const star = el('img');
    star.alt='';
    star.src='art/star.png';
    panel.append(star,ribbon(showText(bill).name),el('h3',count+tr(' of ')+results.length+tr(' acts complete')));
    if (count===results.length && bill.id) panel.append(helper(tr('A gold star for your tour!')));
    const list = el('div',undefined,'list');
    for (const [i,r] of results.entries()) {
      const act = bill.acts[i];
      const row = !r.skipped && await library().result(r.ticket);
      const reflection = row?.note ? ' · '+row.note : tr(' · View ticket');
      const b = card(act.theme,actText(act).title,r.skipped?tr('Passed'):lead(i,players)+reflection,async ()=>{
        if (row) await ticketView(row.ticket,true,back);
      });
      b.disabled=r.skipped;
      list.append(b);
    }
    api.rooms.room(tr('Curtain call'),'theatre',api.rooms.stage({finale:true}),panel,list,actions(button(tr('Playbill'),shows),button(tr('Tour journal'),journal),button(tr('Replay'),()=>preview({...bill,players},{back})),
      supports('chat.addToDraft') && button(tr('Ask Chat for a sequel'),()=>draft(continuation(run),back),'primary wide')));
  }
  function replay(task,afterStart) {
    const mystery=riddles.find(r=>r.title===task.title && r.theme===task.theme);
    if (mystery) {
      preview({name:'The Riddle Ring',intro:'Return to a saved mystery.',acts:[{...mystery,puzzle:mystery.id}]},{afterStart});
      return true;
    }
    const bill=bills.find(b=>b.acts.some(a=>a.title===task.title && a.theme===task.theme));
    if (!bill) return false;
    preview(bill,{afterStart});
    return true;
  }
  return {prepare,shows,preview,curtain,replay};
}
