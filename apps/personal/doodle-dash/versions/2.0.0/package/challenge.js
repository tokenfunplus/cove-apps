(() => {
  const days = [
    ['Starlight sprint', 1, 18, 1, [0,3,4], 'Rocket'],
    ['Deep sea shadows', 2, 24, 0, [1,1,3], 'Whale'],
    ['Sugar rush', 3, 15, 2, [4,2,4], 'Donut'],
    ['After dark', 4, 28, 1, [3,2,3], 'Ghost'],
    ['Zero gravity', 1, 22, 1, [2,2,1], 'Saturn'],
    ['Coral reef crew', 2, 20, 2, [1,4,3], 'Crab'],
    ['Sweet escape', 3, 21, 0, [0,1,2], 'Ice cream']
  ];
  const utc = day => Date.parse(day+'T12:00:00Z');
  function plan(day, pool) {
    const [title,scene,seconds,hints,levels,sticker] = days[new Date(utc(day)).getUTCDay()];
    let seed = Math.floor(utc(day)/86400000);
    const items = pool.slice();
    const deck = levels.map(() => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return items.splice(Math.floor(seed / 2**32 * items.length),1)[0];
    });
    return {title,scene,seconds,hints,levels,sticker,deck,day};
  }
  const localDate = () => {
    const now = new Date();
    return new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  };
  const session = new Map();
  const withHost = () => Dash.store && Dash.context().connected !== false;
  async function records() {
    if (withHost()) {
      try {
        const data = await Dash.store.calendar();
        data.days.forEach(remember);
        return {day:data.day,days:[...session.values()]};
      } catch { /* The paired device can still play while reconnecting. */ }
    }
    return {day:localDate(),days:[...session.values()]};
  }
  function remember({day,points,solved}) {
    const old = session.get(day);
    session.set(day,{day,points:Math.max(old?.points || 0,points),solved:Math.max(old?.solved || 0,solved)});
  }
  async function save(day,points,solved) {
    remember({day,points,solved});
    if (Dash.canSave()) await Dash.store.recordDaily(day,points,solved);
  }
  function badge(day, earned) {
    const entry = plan(day,puzzles);
    const date = new Date(utc(day));
    const art = puzzles.find(p => p.word === entry.sticker);
    return `<figure title="${entry.sticker} · ${earned ? 'Collected' : 'Locked'}" class="stamp ${earned?'earned':''}">
      <div><img src="${Play.still(art.strokes)}" alt="${entry.sticker}"></div>
      <figcaption>${date.toLocaleDateString(document.documentElement.lang,{weekday:'short',timeZone:'UTC'})}</figcaption></figure>`;
  }
  function intro(entry,results) {
    const {button,tab:tag} = Dash;
    const {title,scene,day,sticker,hints,seconds,levels} = entry;
    const record = results.find(r => r.day === day);
    const got = record?.solved >= 2;
    const reward = puzzles.find(p => p.word === sticker);
    const week = Array.from({length:7},(_,i)=>new Date(utc(day)-(6-i)*86400000).toISOString().slice(0,10));
    const date = new Date(utc(day)).toLocaleDateString(document.documentElement.lang,{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});
    Dash.buddy?.scene(scene);
    Dash.mount(`<section class="daily-card card">
      <div class="prize"><img src="${Play.still(reward.strokes)}" alt="${sticker}"><b>${got?'Collected!':'Today’s sticker'}</b></div>
      <div class="brief"><span class="date-line">${icon('calendar')} ${date}</span>
      <h2>${title}</h2><p>Solve 2 of 3 to earn today’s sticker.</p>
      <div class="row">${tag('timer',seconds + 's each')} ${tag('hint',hints === 0 ? 'No hints' : hints === 1 ? '1 hint per round' : '2 hints per round')}</div>
      <p class="fine">${levels.map(n => Play.levels[n]).join(' · ')}</p>
      ${button('startDaily',record?'Play again':'Start challenge','bolt','primary wide')}
      ${record ? `<p>Best today · ${record.points} pts</p>` : ''}</div>
      <div class="sticker-week">${week.map(d=>badge(d,results.some(r=>r.day===d && r.solved>=2))).join('')}</div>
      ${!Dash.canSave()?'<small>Stickers last for this session. Enable Cove editing to keep them.</small>':''}
      </section>`);
  }
  globalThis.Daily = {plan,records,save,intro,localDate};
})();
