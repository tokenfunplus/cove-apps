// A fighter trades one Hit and one Show for two personal cards. Their branch
// determines which single-use card appears when the signature slot opens.
globalThis.Evolution = (() => {
  'use strict';
  const heroes = Object.freeze([0,1,2,3,5]);
  const decks = [], basics = [], branches = [];
  const owners = new Map();
  function kit(hero,removed,rows) {
    const cards=rows.map(([id,name,text,stats])=>{
      Roar.cards[id]=Roar.card(name,text,stats);
      owners.set(id,hero);
      return Object.freeze({id,name,text});
    });
    const personal=cards.slice(0,2).map(c=>c.id);
    basics[hero]=Object.freeze(personal);
    branches[hero]=Object.freeze(cards.slice(2));
    decks[hero]=Object.freeze(Roar.deck.map(id=>personal[removed.indexOf(id)]??id));
  }

  kit(0,['drain','pose'],[
    ['fin','Fin Rush','Hit 3 · Heal 1',{hit:3,heal:1}],
    ['ebb','Low Tide','Block 1 · Heal 2',{block:1,heal:2}],
    ['frenzy','Frenzy','Hit 5',{hit:5}],
    ['reef','Reef Wall','Block 3 · Heal 3',{block:3,heal:3}]
  ]);
  kit(1,['rush','pose'],[
    ['pounce','Pounce','Hit 1 · Block 2',{hit:1,block:2}],
    ['coronet','Coronet','Block 1 · 2 stars',{block:1,stars:2}],
    ['wildfire','Wildfire','Hit 3 · Block 3',{hit:3,block:3}],
    ['reign','Reign','Block 4 · 2 stars',{block:4,stars:2}]
  ]);
  kit(2,['blast','hype'],[
    ['inkjet','Ink Jet','Hit 1 · 2 stars',{hit:1,stars:2}],
    ['remix','Remix','Heal 2 · 1 star',{heal:2,stars:1}],
    ['vortex','Vortex','Hit 2 · 3 stars',{hit:2,stars:3}],
    ['ovation','Ovation','Heal 3 · 2 stars',{heal:3,stars:2}]
  ]);
  kit(3,['blast','pose'],[
    ['comet','Comet','Hit 3 · 1 star',{hit:3,stars:1}],
    ['orbit','Orbit','Block 2 · Heal 1',{block:2,heal:1}],
    ['meteor','Meteor','Hit 5 · 1 star',{hit:5,stars:1}],
    ['eclipse','Eclipse','Block 2 · 3 stars',{block:2,stars:3}]
  ]);
  kit(5,['rush','pose'],[
    ['jab','Arc Jab','Hit 2 · Block 1 · Heal 1',{hit:2,block:1,heal:1}],
    ['pulse','Pulse','Heal 1 · Block 1 · 1 star',{heal:1,block:1,stars:1}],
    ['thunder','Thunder','Hit 4 · Block 2',{hit:4,block:2}],
    ['dynamo','Dynamo','Heal 2 · 3 stars',{heal:2,stars:3}]
  ]);
  const deck = hero => decks[hero]??Roar.deck;
  const owner = id => owners.get(id)??-1;

  // Crew selection and path rolls do not consume the deal or rival streams.
  function roll(seed,salt) {
    let x=Math.imul((seed^salt)>>>0,0x9e3779b1);
    x=Math.imul(x^(x>>>16),0x85ebca6b);
    return (x^(x>>>13))>>>0;
  }
  function crew(hero,seed) {
    const pool=heroes.filter(id=>id!==hero);
    const first=pool.splice(roll(seed,17)%pool.length,1)[0];
    return [hero,first,pool[roll(seed,29)%pool.length]];
  }
  function equip(state,path) {
    const paths=state.crew.map((hero,i)=>!branches[hero]?null:i===0?path:roll(state.seed,73*i)%2);
    const players=state.players.map((p,i)=>{
      const hero=state.crew[i], personal=basics[hero];
      if (!personal) return p;
      const hand=p.hand.map(id=>deck(hero)[Roar.deck.indexOf(id)]);
      // Guarantee one exclusive without disturbing the 2/3 Hit/Show split.
      if (!hand.some(id=>personal.includes(id))) {
        const slot=roll(state.seed,101+i)%hand.length;
        hand[slot]=personal[Roar.cards[hand[slot]].hit?0:1];
      }
      return {...p,hand};
    });
    return {...state,players,branches:paths};
  }
  return Object.freeze({heroes,basics:Object.freeze(basics),branches:Object.freeze(branches),
    deck,owner,crew,equip});
})();
