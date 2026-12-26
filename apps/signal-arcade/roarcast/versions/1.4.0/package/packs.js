// Optional four-card pools for Arcade and Doom Tour. The catalog order also
// indexes the artwork. Every trigger is evaluated against the pre-beat board.
globalThis.Packs=(()=>{
  'use strict';
  const catalog=new Map();
  function set(name,trigger,rows) {
    const ids=rows.map(([id,title,text,stats,stat,amount])=>{
      Roar.cards[id]=Roar.card(title,text,stats);
      catalog.set(id,{index:catalog.size,bonus:Object.freeze({stat,amount})});
      return id;
    });
    return Object.freeze({name,trigger,ids:Object.freeze(ids)});
  }
  const sets=Object.freeze([
    set('Storm Circuit','Combo closer',[
      ['arcbolt','Arc Bolt','Hit 2',{hit:2},'hit',1],
      ['twincoil','Twin Coil','Hit 2 · Block 1',{hit:2,block:1},'block',1],
      ['fluxwall','Flux Wall','Block 2 · 1 star',{block:2,stars:1},'block',1],
      ['jumpstart','Jump Start','Heal 2 · 1 star',{heal:2,stars:1},'stars',1]
    ]),
    set('Deep Freeze','Opener',[
      ['icicle','Ice Lance','Hit 3',{hit:3},'hit',1],
      ['frostbite','Frostbite','Hit 1 · Block 1',{hit:1,block:1},'hit',1],
      ['glacier','Glacier','Block 2',{block:2},'block',2],
      ['snowbell','Snow Bell','1 star · Heal 1',{stars:1,heal:1},'stars',1]
    ]),
    set('Starfall','Off camera',[
      ['quasar','Quasar','Hit 2 · 1 star',{hit:2,stars:1},'hit',1],
      ['gravity','Gravity Well','Hit 1 · Heal 1',{hit:1,heal:1},'heal',1],
      ['stardust','Stardust','1 star · Block 1',{stars:1,block:1},'block',1],
      ['moonwalk','Moonwalk','Heal 2 · Block 1',{heal:2,block:1},'block',1]
    ]),
    set('Last Blaze','6 HP or less',[
      ['firefang','Fire Fang','Hit 2',{hit:2},'hit',2],
      ['cinder','Cinder Fist','Hit 2 · Heal 1',{hit:2,heal:1},'hit',1],
      ['phoenix','Phoenix','Heal 2 · 1 star',{heal:2,stars:1},'heal',2],
      ['magma','Magma Guard','Block 2 · Heal 1',{block:2,heal:1},'block',1]
    ])
  ]);
  const index=id=>catalog.get(id)?.index??-1;
  const bonus=id=>catalog.get(id)?.bonus??null;
  function active(s,i,id,boosted=false,step=0) {
    const pack=s.packs?.[i];
    if (pack==null || Math.floor(index(id)/4)!==pack || !s.players[i]?.hp) return false;
    if (pack===0) return step===1 && !!boosted;
    if (pack===1) return step===0;
    if (pack===2) return s.air!==i;
    return s.players[i].hp<=6;
  }

  function equip(s,pack) {
    const rng=Roar.random(Math.imul(s.seed^0x9e3779b9,0x85ebca6b));
    const rivals=sets.map((_,i)=>i).filter(i=>i!==pack);
    const pick=list=>list.splice(Math.floor(rng()*list.length),1)[0];
    const packs=[pack,pick(rivals),pick(rivals)];
    // Swap one normal Hit and one normal Show. A balanced five has at least
    // two of each type and at most one personal card of either type.
    const players=s.players.map((p,i)=>{
      const hand=p.hand.slice();
      const ids=sets[packs[i]].ids;
      for (const [n,type] of ['hit','show'].entries()) {
        const slots=hand.flatMap((id,j)=>Roar.cards[id].type===type &&
          (!s.branches || Evolution.owner(id)<0)?[j]:[]);
        hand[pick(slots)]=ids[n*2+Math.floor(rng()*2)];
      }
      return {...p,hand};
    });
    return {...s,players,pack,packs};
  }
  return Object.freeze({sets,index,bonus,active,equip});
})();
