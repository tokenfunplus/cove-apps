import { actText, lockText, showText } from './playtext.js';
import { tr } from './language.js';
import { locks, unlocks } from './locks.js';
import { bills } from './bills.js';
import { localDay } from './engine.js';

export const badges = ['Star','Moon','Heart','Leaf','Sun','Key'];
const troupe = ['Felix the Fox','Pip the Rabbit','Bruno the Bear'];
const cues = [
  ['The magician’s pause','Freeze for three seconds just before the big reveal.'],
  ['Tiny trumpet','Introduce your act with a two-word fanfare.'],
  ['Drum roll','Tap three quiet beats to start, and one to finish.'],
  ['The mirror','Repeat one gesture in reverse for the finale.'],
  ['Shadow show','Try one part without saying a word.'],
  ['A royal audience','Imagine the last row is full of visiting royalty. Give them a tiny bow.'],
  ['Pocket version','Make one part of your act as small as a matchbox.'],
  ['Moonlight','Give a familiar object a part in a midnight dream.'],
  ['Time machine','Perform the ending once slowly, then at normal speed.'],
  ['Lucky color','Hide a red detail in your act and see if anyone spots it.'],
  ['An unexpected guest','Give an imaginary mouse a walk-on part.'],
  ['In the clouds','Let one movement float as if there were no gravity.']
];
const flags = ['Magic','Fanfare','Rhythm','Moonlight'];

export function lockState(state,index) {
  const id=locks[index].id;
  const stored=state.vault?.entries?.[id];
  return stored || {code:[0,0,0],tries:0};
}
export function changeLock(state,index,code,action='turn') {
  const lock=locks[index];
  const entry = {...lockState(state,index),code:[...code]};
  if (action==='hint') entry.hint=true;
  if (action==='hide') entry.hint=false;
  if (action==='try') {
    entry.tries++;
    if (unlocks(lock,code)) { entry.date ||= localDay(); delete entry.replaying; }
  }
  if (action==='reset') { entry.code=[0,0,0]; entry.hint=false; }
  return {...state,vault:{index,entries:{...state.vault?.entries,[lock.id]:entry}}};
}

export function attractions(api) {
  const {el,button,show,actions,dialog,save,getState,writable,stamp,library,perform,ticketView,supports,draft}=api;
  const helper = text => el('p',text,'helper');
  const kicker = text => el('p',text,'kicker');
  const img = name => {
    const art = el('img');
    art.src='art/'+name;
    art.alt='';
    art.draggable=false;
    return art;
  };
  function medallion(index) {
    const medal=el('span',undefined,'medal token'+index);
    medal.title=tr(badges[index]);
    medal.setAttribute('role','img');
    medal.setAttribute('aria-label',tr(badges[index]));
    return medal;
  }
  function room(title,type,art,...nodes) {
    const shell=el('div',undefined,'roomShell '+type);
    const desk=el('section',undefined,'playDesk');
    desk.append(...nodes);
    const backdrop=el('div',undefined,'backdrop');
    backdrop.append(art);
    shell.append(backdrop,desk);
    show(title,shell);
  }
  function burst(parent,x,y) {
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i=0;i<14;i++) {
      const star = img('star.png');
      star.className='glitter';
      star.style.left=x+'%';
      star.style.top=y+'%';
      parent.append(star);
      const dx=Math.cos(i*2.4)*(30+i*4),dy=Math.sin(i*2.4)*(30+i*3);
      star.animate([
        {transform:'scale(0)',opacity:0},
        {transform:'translate('+dx+'px,'+(dy-24)+'px) rotate(80deg)',opacity:1,offset:.38},
        {transform:'translate('+(dx*1.45)+'px,'+(dy+65)+'px) rotate(285deg)',opacity:0}
      ],{duration:640+i*36,easing:'ease-out'}).onfinish=()=>star.remove();
    }
  }

  function stage({index=0,players=1,finale=false,interactive=false,actor=index%3,onCast}={}) {
    const scene=el('div',undefined,'sceneArt performance');
    scene.append(img('playhouse.webp'));
    const cast=[];
    const pool=el('div',undefined,'limelight');
    const ribbon=el('div',undefined,'stageRibbon');
    const label=el('span');
    const name=el('strong');
    ribbon.append(label,name);
    scene.append(pool,ribbon);
    function setLead(n,celebrate) {
      const saving=onCast?.(n);
      const places = ['center','right','left'];
      cast.forEach((b,i)=>{
        const place=places[(i+3-n)%3];
        b.dataset.place=place;
        if (interactive) b.setAttribute('aria-pressed',String(i===n));
      });
      scene.dataset.actor=n;
      scene.dataset.light=finale?'gold':String(index%3);
      name.textContent=finale?tr('The company'):tr(troupe[n]);
      label.textContent=finale?tr('Curtain call'):interactive ? (players>1?tr('Player ')+(index%players+1):tr('Solo'))+tr(' · Act ')+(index+1) : tr('Moonlight Theatre');
      if (celebrate) {
        burst(scene,50,40);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          cast[n].firstChild.animate([{transform:'rotate(0)'},{transform:'rotate(-9deg)'},{transform:'rotate(4deg)'},{transform:'rotate(0)'}],{duration:650});
        }
      }
      return saving;
    }
    for(let i=0;i<3;i++){
      const actor=interactive ? button('',()=>setLead(i,true),'actor') : el('div',undefined,'actor');
      if(interactive) {
        actor.setAttribute('aria-label',tr('Spotlight ')+tr(troupe[i]));
        actor.title=tr('Spotlight ')+tr(troupe[i]);
      }
      const figure=el('div',undefined,'marionette puppet'+i);
      actor.append(figure);
      scene.append(actor);
      cast.push(actor);
    }
    setLead(actor,false);
    if (finale) { scene.classList.add('finale'); burst(scene,50,34); }
    return scene;
  }
  function actorControls(item) {
    const data={actor:item.actor ?? (item.act-1)%3,cue:item.cue};
    const scene=stage({interactive:writable(),index:item.act-1,players:item.players,actor:data.actor,onCast:i=>{
      if(i===data.actor) return;
      data.actor=i;
      return persist();
    }});
    const controls=el('div',undefined,'cueBox');
    const instruction=helper(tr('Tap a puppet to choose the lead.'));
    const cueText=el('p',undefined,'twist');
    const persist=async()=>{
      const state=getState();
      if (!writable() || state.show.id!==item.id || state.show.done) return false;
      return save({...state,show:{...state.show,actor:data.actor,cue:data.cue}});
    };
    let cursor=(item.id*7+item.act)%cues.length;
    const clear=button(tr('Clear'),()=>{
      delete data.cue;
      cueText.hidden=clear.hidden=true;
      twist.textContent=tr('Add a twist');
      return persist();
    },'link');
    const twist=button(tr('Add a twist'),()=>{
      data.cue=cues[cursor++%cues.length];
      cueText.textContent=data.cue.map(tr).join(' · ');
      cueText.hidden=clear.hidden=false;
      twist.textContent=tr('Another twist');
      burst(scene,51,32);
      return persist();
    },'link');
    cueText.hidden=clear.hidden=true;
    if (data.cue) {
      cursor=cues.findIndex(c=>c[0]===data.cue[0])+1;
      cueText.textContent=data.cue.map(tr).join(' · ');
      cueText.hidden=clear.hidden=false;
      twist.textContent=tr('Another twist');
    }
    controls.hidden=!writable();
    controls.append(instruction);
    if (!item.puzzle) controls.append(twist,clear,cueText);
    return {controls,scene,data};
  }
  function displayCode(code) {
    const row=el('div',undefined,'codeRow');
    for(const slot of code) row.append(slot===null ? el('span','?','blankBadge') : medallion(slot));
    return row;
  }
  function puzzleArt(index,entry,check) {
    const cabinet=el('div',undefined,'sceneArt safe');
    cabinet.append(img('lockbox.webp'));
    for (const side of ['left','right']) cabinet.append(el('div',undefined,'owlEye '+side));
    const dials=el('div',undefined,'wheels');
    const code=[...entry.code];
    let turning=false;
    const key=button('',()=>check(code),'keyhole');
    key.title=tr('Try combination');
    key.setAttribute('aria-label',key.title);
    for (let i=0;i<3;i++){
      const wheel=el('div',undefined,'combination');
      const face=el('div',undefined,'dialFace');
      const pin=img('hub.png');
      const b=button('',()=>turn(1),'brassDial');
      let degrees=code[i]*60;
      const set = ()=>{
        face.style.transform='rotate('+(-degrees)+'deg)';
        b.setAttribute('aria-label',tr('Dial ')+(i+1)+', '+tr(badges[code[i]])+tr('. Turn clockwise'));
        b.title=tr('Dial ')+(i+1)+' · '+tr(badges[code[i]])+tr(' · Click, drag or use arrows');
        b.dataset.value=code[i];
        const tile=document.querySelector('[data-slot="'+i+'"]');
        if (tile) tile.replaceChildren(medallion(code[i]),el('span',tr(badges[code[i]])));
      };
      async function turn(delta) {
        if (!delta || turning || !writable()) return;
        turning=true;
        const old=code[i];
        degrees+=delta*60;
        code[i]=((old+delta)%6+6)%6;
        set();
        document.querySelector('.feedback')?.replaceChildren();
        try {
          if(!await save(changeLock(getState(),index,code))) {
            code[i]=old;
            degrees-=delta*60;
            set();
          }
        } finally { turning=false; }
      }
      const back=button('‹',()=>turn(-1),'nudge');
      back.setAttribute('aria-label',tr('Turn dial ')+(i+1)+tr(' back'));
      const forward=button('›',()=>turn(1),'nudge');
      forward.setAttribute('aria-label',tr('Turn dial ')+(i+1)+tr(' forward'));
      for (let j=0;j<6;j++) {
        const token=medallion(j);
        token.style.setProperty('--radial',j*60+'deg');
        face.append(token);
      }
      pin.className='pivot';
      face.append(pin);
      b.append(face);
      b.addEventListener('keydown',e=>{
        if (['ArrowRight','ArrowUp','ArrowLeft','ArrowDown'].includes(e.key)) {
          e.preventDefault();
          perform(()=>turn(['ArrowRight','ArrowUp'].includes(e.key)?1:-1));
        }
      });
      let drag;
      b.onpointerdown=e=>{
        if (!e.isPrimary || e.button!==0 || !writable()) return;
        const rect=b.getBoundingClientRect();
        const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
        drag={x,y,id:e.pointerId,start:Math.atan2(e.clientY-y,e.clientX-x),offset:0};
        b.setPointerCapture(e.pointerId);
      };
      b.onpointermove=e=>{
        if (e.pointerId!==drag?.id) return;
        const a=Math.atan2(e.clientY-drag.y,e.clientX-drag.x);
        drag.offset+=Math.atan2(Math.sin(a-drag.start),Math.cos(a-drag.start))*180/Math.PI;
        drag.start=a;
        face.style.transition='none';
        face.style.transform='rotate('+(drag.offset-degrees)+'deg)';
      };
      let ignoreClick=false;
      b.onpointercancel=b.onlostpointercapture=()=>{
        if (!drag) return;
        drag=null;face.style.transition='';set();
      };
      b.onpointerup=e=>{
        if (e.pointerId!==drag?.id) return;
        const delta=Math.round(-drag.offset/60);
        drag=null;
        face.style.transition='';
        ignoreClick=delta!==0;
        if (delta) perform(()=>turn(delta));
        else set();
      };
      b.onclick=e=>{
        if (!(ignoreClick && e.detail)) perform(()=>turn(1));
        ignoreClick=false;
      };
      b.disabled=back.disabled=forward.disabled=!writable();
      wheel.append(back,b,forward);
      dials.append(wheel);
      set();
    }
    key.disabled=!writable();
    cabinet.append(dials,key);
    return {cabinet,code};
  }
  async function visit(index,replay=false) {
    if (writable()) {
      const state=getState();
      const next=changeLock(state,index,lockState(state,index).code,replay?'reset':'turn');
      if (replay) next.vault.entries[locks[index].id].replaying=true;
      if (!await save(next)) return;
    }
    vault(index,replay);
  }
  function vault(index=getState().vault?.index||0,again=false,failed=false) {
    const puzzle=lockText(locks[index],index);
    const entry=lockState(getState(),index);
    const opened=Boolean(!again && entry.date && !entry.replaying);
    const progress=locks.filter((_,i)=>lockState(getState(),i).date).length;
    const head=kicker(tr('Lock ')+(index+1)+' / '+locks.length+' · '+puzzle.family);
    const section=el('section',undefined,'puzzleDesk');
    const diagram=el('div',undefined,'diagram');
    for(const row of puzzle.diagram) diagram.append(displayCode(row));
    section.append(head,el('h3',puzzle.name),diagram);
    async function check(code) {
      const won=unlocks(puzzle,code);
      if (!await save(changeLock(getState(),index,code,'try'))) return;
      vault(index,!won,!won);
    }
    const {cabinet,code}=puzzleArt(index,entry,check);
    if (opened) {
      cabinet.classList.add('unlocked');
      const reward=el('div',undefined,'reward');
      reward.append(medallion(index%6),el('strong',puzzle.name),el('span',tr('No. ')+String(index+1).padStart(2,'0')+' · '+entry.date));
      cabinet.append(reward);
      burst(cabinet,50,52);
      section.append(kicker(tr('Solved · ')+progress+tr(' of ')+locks.length),displayCode(puzzle.answer),el('p',puzzle.why));
      const next=locks.map((_,i)=>(index+i+1)%locks.length).find(i=>!lockState(getState(),i).date);
      section.append(actions(button(tr('Prizes'),()=>shelf(tr('Locks'),Math.floor(index/6))),next!==undefined&&button(tr('Next lock'),()=>visit(next),'primary')),
        actions(writable() && button(tr('Replay'),()=>visit(index,true),'link'),
          button(tr('All locks'),()=>shelf(tr('Locks'),0),'link')));
    } else {
      const feedback=el('p',failed?tr('Still locked. Try a different combination.'):'','feedback');
      feedback.setAttribute('role','status');
      const values=el('div',undefined,'picked');
      code.forEach((v,i)=>{
        const slot=el('div');
        slot.dataset.slot=i;
        slot.append(medallion(v),el('span',tr(badges[v])));
        values.append(slot);
      });
      section.append(el('p',puzzle.clue),helper(tr('Turn the dials to line up the symbols under the arrows.')),values,feedback);
      const hint=el('p',puzzle.hint,'hintBox');
      hint.hidden=!entry.hint;
      const reveal=button(entry.hint?tr('Hide hint'):tr('Hint'),()=>{
        hint.hidden=!hint.hidden;
        reveal.textContent=hint.hidden?tr('Hint'):tr('Hide hint');
        if (writable()) return save(changeLock(getState(),index,code,hint.hidden?'hide':'hint'));
      });
      const tryLock=button(tr('Unlock'),()=>check(code),'primary');
      tryLock.disabled=!writable();
      section.append(hint,actions(reveal,tryLock),
        actions(button(tr('All locks'),()=>shelf(tr('Locks'),Math.floor(index/6)),'link'),button(tr('Skip'),()=>visit((index+1)%locks.length),'link'),
          supports('chat.addToDraft')&&button(tr('Ask Chat'),()=>draft([
            tr('Give me a hint without revealing the answer.'),puzzle.name,puzzle.clue,
            ...puzzle.diagram.map(row=>row.map(i=>tr(badges[i])||'?').join(' · '))
          ].join('\n'),()=>vault(index,again)),'link')));
    }
    room(opened?tr('Treasure found'):tr('Owl Vault'),'vault',cabinet,section);
  }

  async function shelf(tab=tr('Shows'),page=0,chosen=0) {
    const state=getState();
    const art=el('div',undefined,'sceneArt shelf');
    art.append(img('cabinet.webp'));
    const rack=el('div',undefined,'rack');
    const desk=el('section',undefined,'catalogue');
    const tabs=actions(...[tr('Shows'),tr('Locks'),tr('Tickets')].map(t=>{
      const b=button(t,()=>shelf(t),tab===t?'primary':'');
      b.setAttribute('aria-pressed',String(t===tab));
      return b;
    }));
    const favorites=tab===tr('Tickets') ? await library().favorites(page) : null;
    if (favorites) page=favorites.index;
    const entries=tab===tr('Shows')?bills.map((b,i)=>({
      title:showText(b).name,icon:i%6,earned:state.cleared?.includes(b.id),body:showText(b).intro,
      action:()=>api.theater().preview(b,{back:()=>shelf(tab,page,chosen)}),label:tr('View program')
    })):tab===tr('Locks')?locks.map(lockText).map((l,i)=>({
      title:l.name,icon:i%6,earned:!!lockState(state,i).date,body:l.family+' · '+(lockState(state,i).date?tr('Unlocked ')+lockState(state,i).date:l.clue),
      action:()=>visit(i),label:lockState(state,i).date && !lockState(state,i).replaying?tr('See solution'):tr('Play lock')
    })):favorites.rows.map(({ticket,note})=>({
      title:actText(ticket).title,icon:ticket.theme,earned:true,body:note||actText(ticket).tip||ticket.day,action:()=>ticketView(ticket,true,()=>shelf(tab,page,chosen)),label:tr('Read ticket')
    }));
    const count=entries.filter(e=>e.earned).length;
    const visible=favorites ? entries : entries.slice(page*6,page*6+6);
    const title=tab===tr('Shows')?tr('Tour stars'):tab===tr('Locks')?tr('Owl medals'):tr('Favorite tickets');
    const detail=el('div',undefined,'prizeInfo');
    const pages=Math.max(1,Math.ceil((favorites?.total??entries.length)/6));
    function choose(i) {
      chosen=i;
      const item=visible[i];
      for(const [n,t] of [...rack.children].entries())t.setAttribute('aria-pressed',String(n===i));
      detail.replaceChildren(kicker(item.earned?tr('★ Collected'):tr('To collect')),el('h3',item.title),el('p',item.body,'result'),
        actions(button(item.label,item.action,'primary')));
    }
    for(const [i,item] of visible.entries()){
      const card=button('',()=>choose(i),'prizeCard');
      card.classList.toggle('earned',!!item.earned);
      card.setAttribute('aria-label',item.title);
      const token=tab===tr('Tickets')?stamp(item.icon):medallion(item.icon);
      card.append(el('span',String(page*6+i+1).padStart(2,'0')),token,el('strong',item.title));
      rack.append(card);
    }
    if (visible.length) choose(visible[chosen]?chosen:0);
    else {
      const empty=el('div',undefined,'keepsake');
      empty.append(img('star.png'),el('strong',tr('Your favorites')));
      art.append(empty);
      detail.append(el('p',tr('Finish a challenge and tap Favorite to hang a ticket here.')),actions(button(tr('History'),api.history,'primary')));
    }
    const prev=button('‹',()=>shelf(tab,page-1));
    const next=button('›',()=>shelf(tab,page+1));
    prev.setAttribute('aria-label',tr('Previous shelf'));next.setAttribute('aria-label',tr('Next shelf'));
    prev.disabled=page===0; next.disabled=page+1>=pages;
    const controls=el('div',undefined,'shelfPages');
    controls.append(prev,el('strong',tr('Shelf ')+(page+1)+' / '+pages),next);
    art.append(rack);
    controls.hidden=pages===1;
    desk.append(tabs,kicker(title+' · '+(favorites ? favorites.total : count+' / '+entries.length)),controls,detail);
    room(tr('Prize Cabinet'),'prizes',art,desk);
  }
  return {room,stage,actorControls,vault,shelf};
}
