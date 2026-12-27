import {tr} from './language.js';

// Store a deadline or a paused duration. Never write a tick to the database.
export function watch({state,save,perform,writable}) {
  const visible=new Map();
  const remaining=(clock,defaultMs)=>clock?.until ? Math.max(0,clock.until-Date.now()) : clock?.left ?? defaultMs;
  function tick() {
    for (const [node,paint] of visible) {
      if (!node.isConnected) visible.delete(node);
      else paint();
    }
  }
  setInterval(tick,300);
  document.addEventListener('visibilitychange',tick);

  function clock(ticket) {
    const duration=(ticket.minutes || 1)*60000;
    const box=document.createElement('section');
    box.className='windClock';
    box.setAttribute('aria-label',tr('Challenge timer'));
    const read=document.createElement('span');
    read.setAttribute('role','timer');
    const control=document.createElement('button'), reset=document.createElement('button');
    control.dataset.action='timer';
    reset.dataset.action='timer-reset';
    reset.textContent=tr('Reset timer');
    const stored=()=>state().clock?.id===ticket.id ? state().clock : null;
    async function update(clear) {
      const source=state(), current=stored();
      if (!writable() || source[source.mode].id!==ticket.id || source[source.mode].done) return;
      const ms=remaining(current,duration);
      const data=clear ? null : current?.until && ms>0 ? {id:ticket.id,left:ms} :
        {id:ticket.id,until:Date.now()+(ms||duration)};
      if (await save({...source,clock:data})) {
        tick();
        if (clear) control.focus({preventScroll:true});
      }
    }
    control.onclick=()=>perform(()=>update(false));
    reset.onclick=()=>perform(()=>update(true));
    box.append(read,control,reset);
    let last;
    function paint() {
      const current=stored();
      const seconds=Math.ceil(remaining(current,duration)/1000);
      const stamp=[seconds,current?.until,current?.left].join(':');
      if (last===stamp) return;
      last=stamp;
      const pad=n=>String(n).padStart(2,'0');
      read.textContent=seconds===0 ? tr('Time’s up') : pad(Math.floor(seconds/60))+':'+pad(seconds%60);
      reset.hidden=!current;
      control.textContent=tr(!current?'Start timer':!seconds?'Restart timer':current.until?'Pause timer':'Resume timer');
      box.classList.toggle('ticking',Boolean(current?.until && seconds>0));
    }
    paint();
    visible.set(box,paint);
    return box;
  }
  return clock;
}
