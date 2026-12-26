// Arcade and tour rules are opt-in. Classic games, replays and the recorded
// Double K.O. challenge continue to use the original eight-card draw pool.
globalThis.Circuit = (() => {
  'use strict';
  const names = Object.freeze(['Riptide','King Kelvin','Octoflux','Nova','Overdrive','Volt','Caldera']);
  const specials = Object.freeze(['bite','pride','encore','flare','rail','bolt','shell']);
  const list = rows => Object.freeze(rows.map(([name,text]) => Object.freeze({name,text})));
  const goals = list([
    ['Harbor Rescue','Block or heal to save 3 boats by round 4. One boat per beat.'],
    ['Sky Tower','Lead on stars after round 4 or reach 12 first. Ties favor HP.'],
    ['Final Relay','Drop both foes on one beat by round 6. A lone KO reboots at 2 HP.']
  ]);
  const events = list([
    ['High Tide','The camera holder heals 1 before each closer.'],
    ['Blackout','No camera star on openers.'],
    ['Meteor Shower','Attack combos hit for 1 extra.']
  ]);
  const perks = list([
    ['Second Take','Start with two Wild Cuts.'],
    ['Fast Track','Start with your signature.']
  ]);

  const signature = Roar.card;
  Object.assign(Roar.cards, {
    bite: signature('Tidal Bite','Hit 4 · Heal 1',{hit:4,heal:1}),
    pride: signature('Lionheart','Block 4 · 1 star',{block:4,stars:1}),
    encore: signature('Encore','1 star · Heal 3',{stars:1,heal:3}),
    flare: signature('Starflare','Hit 3 · 2 stars',{hit:3,stars:2}),
    rail: signature('Rail Cannon','Hit 3 · Block 2',{hit:3,block:2}),
    bolt: signature('Volt Hook','Hit 3 · Heal 2',{hit:3,heal:2}),
    shell: signature('Magma Shell','Hit 3 · Block 2',{hit:3,block:2})
  });

  function special(s,i) {
    const hero=s.crew[i];
    const path=s.branches?.[i];
    return path==null ? specials[hero] : Evolution.branches[hero][path].id;
  }

  function deck(s,i) {
    const base=s.branches ? Evolution.deck(s.crew[i]) : Roar.deck;
    const pack=s.packs?.[i];
    return pack==null ? base : [...base,...Packs.sets[pack].ids];
  }

  function create(hero=0,seed,opts={}) {
    const {stop=null,event=null,perk=null,branch=null,city=null,pack=null} = opts;
    if (![0,1,2,3,5].includes(hero)) throw new RangeError('Invalid hero.');
    for (const [key,value,count] of [
      ['stop',stop,goals.length],['event',event,events.length],['perk',perk,perks.length],
      ['branch',branch,2],['pack',pack,4]
    ]) {
      if (value===null) continue;
      if (!Number.isInteger(value) || value<0 || value>=count) throw new RangeError('Invalid '+key+'.');
    }
    const doom=city!=null;
    if (doom && (event!=null || branch==null || !Number.isInteger(city) || city<0 ||
        city>4 || Math.floor(city/2)!==stop)) throw new RangeError('Invalid city.');
    const board = Roar.start(seed,true);
    const rivals = hero>=3 ? [1,2] : [0,1,2].filter(i=>i!==hero);
    if (stop===1) rivals.reverse();
    const crew = stop===2 ? doom ? [hero,6,4] : [hero,4,hero===3?2:3]
      : branch!=null ? Evolution.crew(hero,board.seed) : [hero,...rivals];
    const players = board.players.map((p,i)=>({
      ...p,name:names[crew[i]],hp:stop!==2?12:doom?[12,12,6][i]:[12,8,7][i]
    }));
    const state = {
      ...board,players,circuit:true,crew,stop,event,perk,rescues:0,pack:null,packs:[null,null,null],
      bossPhase:stop===2?1:0,cutsLeft:perk===0?2:1,unlocked:[false,false,false]
    };
    if (doom) Object.assign(state,{doom,city,progress:0});
    const equipped=branch==null ? state : Evolution.equip(state,branch);
    return deal(pack!=null && (stop==null || doom) ? Packs.equip(equipped,pack) : equipped);
  }

  // Also used on the simulation board. Never spread hidden hands or RNG into
  // the public opener snapshot, even if more private fields are added later.
  function context(s) {
    const {stop,event,perk,rescues,bossPhase,cutsLeft} = s;
    const context = {circuit:true,crew:s.crew.slice(),stop,event,perk,rescues,bossPhase,cutsLeft,
      pack:s.pack??null,packs:s.packs?.slice()??[null,null,null],
      unlocked:s.unlocked.slice()};
    if (s.branches) context.branches=s.branches.slice();
    if (s.doom) Object.assign(context,{doom:true,city:s.city,progress:s.progress});
    return context;
  }

  function goal(s) {
    if (!s?.circuit || s.stop==null) return null;
    if (s.doom) return Apocalypse.goal(s);
    const progress = s.stop===0 ? s.rescues : s.stop===1 ? s.players[0].stars
      : s.players.slice(1).filter(p=>!p.hp).length;
    return {...goals[s.stop],limit:s.stop===2?6:4,progress,target:[3,12,2][s.stop],phase:s.bossPhase};
  }

  // A signature is issued at a deal, never halfway through a locked round.
  // Its issued flag persists after spending it, even if the fighter heals.
  function deal(state) {
    const unlocked = state.unlocked.slice();
    const players = state.players.map((p,i)=>{
      if (unlocked[i] || !p.hp) return p;
      if (state.round<4 && p.hp>6 && !(i===0 && state.perk===1)) return p;
      unlocked[i] = true;
      return {...p,hand:[...p.hand,special(state,i)]};
    });
    return {...state,unlocked,players};
  }

  // A final beat is not followed by a refill. Record only signatures that
  // actually reached the table, preserving the hands on prior snapshots.
  function retire(state,beats) {
    const players = state.players.map((p,i)=>{
      if (p.hand.length!==6 || !beats.some(b=>b.cards[i]===special(state,i))) return p;
      return {...p,hand:p.hand.slice(0,5)};
    });
    return {...state,players};
  }

  // High Tide heals separately from the card, and cannot earn rescue credit.
  function effect(s,seat,id,boosted=false,step=0) {
    const card = Roar.cards[id];
    const result = {...card};
    if (boosted) result[card.stat]++;
    if (s.packs?.[seat]!=null && Packs.active(s,seat,id,boosted,step)) {
      const {stat,amount}=Packs.bonus(id);
      result[stat]+=amount;
    }
    if (s.doom) return Apocalypse.effect(s,result,boosted);
    if (card.hit) {
      if (boosted && step===1 && s.event===2) result.hit++;
      if (seat===1 && s.bossPhase===2) result.hit++;
    }
    return result;
  }

  // A plan is made before either card is revealed. HP and the camera can
  // change on beat one. Quote the guaranteed value and the conditional gain
  // separately, without simulating the opponents' hidden plays.
  function forecast(s,seat,id,boosted=false,step=0) {
    const card=effect(s,seat,id,boosted,step);
    const pack=s.packs?.[seat];
    if (step===1 && pack>=2 && Packs.sets[pack].ids.includes(id)) {
      const {stat,amount}=Packs.bonus(id);
      if (Packs.active(s,seat,id,boosted,step)) card[stat]-=amount;
      card.conditional={stat,amount,pack};
    }
    return card;
  }

  // Called only with the newly created simultaneous reveal. Reboots occur
  // after steals, so a fighter who just fell cannot steal on the same beat.
  function resolve(b,step,tide) {
    const s = b.state;
    const [hero,boss,ally] = s.players;
    const lost = reason => ({winner:null,reason});
    const won = reason => ({winner:0,reason});
    const deadline = step===1 && s.round===(s.stop===2?6:4);
    if (s.stop===1) {
      if (s.result?.reason==='finale') s.result = {...s.result,reason:'lead'};
      if (!hero.hp && !s.result) s.result=lost('down');
      return;
    }
    // These two stops are objective races. Stars never end them early.
    for (const p of s.players) p.stars=Math.min(12,p.stars);
    if (!hero.hp) { s.result=lost('down'); return; }
    if (s.stop===0) {
      if (b.blocked[0] || b.healed[0]>Number(tide)) s.rescues++;
      s.result = s.rescues>=3 ? won('rescue')
        : !boss.hp && !ally.hp ? won('knockout')
        : deadline ? lost('time') : null;
      return;
    }
    if (boss.hp<=6) s.bossPhase=2;
    if (!boss.hp && !ally.hp) { s.result=won('double'); return; }
    if (!boss.hp || !ally.hp) {
      const revived = !boss.hp ? 1 : 2;
      b.reboot=[0,0,0];
      s.players[revived].hp=b.reboot[revived]=2;
    }
    s.result=deadline ? lost('time') : null;
  }

  // Score the objective, even when a classic points victory would be easier.
  // The boss and its wingman both want to keep one machine running.
  function score(s,seat) {
    const [hero,boss,ally] = s.players;
    if (s.result) return (s.result.winner===0)===(seat===0) ? 80 : -80;
    if (s.stop===0) {
      if (!seat) return 7*s.rescues+hero.hp+Math.min(5,hero.hp)-.25*(boss.hp+ally.hp);
      return 1.1*s.players[seat].hp - hero.hp - 1.5*s.rescues;
    }
    if (!seat) return 1.15*hero.hp + Math.min(5,hero.hp)
      - boss.hp - ally.hp - .9*Math.max(boss.hp,ally.hp) + (s.air===0?1:0);
    return .45*s.players[seat].hp + .25*Math.max(boss.hp,ally.hp) - 1.5*hero.hp;
  }

  return Object.freeze({names,specials,special,deck,goals,events,perks,create,goal,effect,forecast,context,deal,retire,resolve,score});
})();
