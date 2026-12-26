// Doom Tour. A saved route seed fixes both forks and the deals in each city.
// Neither rerolling a branch nor returning from the lobby changes the draw.
globalThis.Apocalypse = (() => {
  'use strict';
  const cities = Object.freeze([
    ['Beacon Bay','Hold the camera for 3 beats by round 4. Each hold heals 1.',4,3],
    ['Echo Park','Land 3 combos by round 4. Combos heal 1.',4,3],
    ['Iron Mile','Block 5 damage by round 5. All attacks hit 1 harder.',5,5],
    ['Shock Alley','Deal 12 damage by round 5. Attack combos hit 1 harder.',5,12],
    ['Crater City','KO Caldera by round 6. Reflect eruptions with Block on even closers, then every closer at 6 HP.',6,12]
  ].map(([name,text,limit,target])=>Object.freeze({name,text,limit,target})));

  function options(seed,stop) {
    if (![0,1,2].includes(stop)) throw new RangeError('Invalid stop.');
    if (stop===2) return [4];
    const pair=[stop*2,stop*2+1];
    return (seed>>>stop)&1 ? pair.reverse() : pair;
  }
  function create(hero=0,seed=Math.floor(Math.random()*4294967296),opts={}) {
    const {stop=0,choice=0,branch=0,perk=null,pack=null}=opts;
    const pair=options(seed,stop);
    if (!Number.isInteger(choice) || choice<0 || choice>=pair.length) throw new RangeError('Invalid choice.');
    const city=pair[choice];
    const fightSeed=(seed^Math.imul(city+1,0x9e3779b9))>>>0;
    return Circuit.create(hero,fightSeed,{stop,city,branch,perk,pack});
  }
  function goal(s) {
    return {...cities[s.city],phase:s.bossPhase,progress:s.progress};
  }
  function erupting(s) {
    return s.city===4 && (s.bossPhase===2 || s.round%2===0);
  }
  function warning(s) {
    return s?.doom && !s.result && erupting(s) ? 'Eruption · Block 2 to reflect!' : '';
  }
  function eruption(s,block) {
    return erupting(s) ? {eruption:2,reflected:Math.min(block,2)} : null;
  }
  function effect(s,card,boosted) {
    if (s.city===1 && boosted) card.heal++;
    if (card.hit && (s.city===2 || (s.city===3 && boosted))) card.hit++;
    return card;
  }

  // A hold is counted after steals and only a survivor can receive its heal.
  // For a shared target, credit just the player's own unblocked attack,
  // capped at damage actually suffered by that target.
  function resolve(b,step,previousAir,hits) {
    const s=b.state;
    const [hero,boss,ally]=s.players;
    const {target,limit}=cities[s.city];
    for (const p of s.players) p.stars=Math.min(12,p.stars);
    switch(s.city) {
      case 0: {
        const holder=s.players[s.air];
        if (holder.hp && holder.hp<12) {
          holder.hp++;
          b.healed[s.air]++;
        }
        if (s.air===0 && hero.hp) s.progress++;
        break;
      }
      case 1:
        if (b.combo[0]) s.progress++;
        break;
      case 2:
        s.progress+=b.blocked[0];
        break;
      case 3:
        s.progress+=previousAir===0 ? b.damage[1]+b.damage[2] : Math.min(hits[0],b.damage[previousAir]);
        break;
      case 4:
        if (boss.hp<=6) s.bossPhase=2;
        s.progress=12-boss.hp;
        break;
    }
    s.progress=Math.min(target,s.progress);
    s.result=!hero.hp ? {winner:null,reason:'down'}
      : !boss.hp && (!ally.hp || s.city===4) ? {winner:0,reason:'knockout'}
      : s.progress===target ? {winner:0,reason:'city'}
      : step===1 && s.round===limit ? {winner:null,reason:'time'} : null;
  }

  function score(s,seat) {
    if (s.result) return (s.result.winner===0)===(seat===0) ? 80 : -80;
    const [hero,boss,ally]=s.players;
    if (seat) {
      const me=s.players[seat];
      if (!me.hp) return -24;
      return 0.65*me.hp-1.4*hero.hp+(s.city===4?0.35*boss.hp:0);
    }
    const survival=hero.hp+Math.min(5,hero.hp);
    if (s.city===4) return survival-2.4*boss.hp-0.65*ally.hp+(s.air!==2?1:0);
    const progress=[8,8,4,2][s.city]*s.progress;
    return survival+progress-0.5*(boss.hp+ally.hp);
  }
  return Object.freeze({cities,create,options,goal,warning,eruption,effect,resolve,score});
})();
