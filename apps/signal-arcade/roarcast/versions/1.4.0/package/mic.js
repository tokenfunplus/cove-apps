// Public calls use seat zero's hand for availability only. Resolution trusts
// the two revealed beats, never a selection, a preview of a cut or a refill.
globalThis.Mic = (() => {
  'use strict';
  const ids = Object.freeze([0, 1, 2, 3, 4, 5]);
  const rivals = [1, 2];
  const lang = () => Math.max(0, ['en', 'zh', 'ja', 'ko'].indexOf(globalThis.L10n?.lang));
  const text = row => row[lang()];
  const calls = [
    [
      ['Second Act','\u538b\u8f74\u767b\u573a','\u9006\u8ee2\u306e\u4e8c\u624b\u76ee','\ub450 \ubc88\uc9f8 \ubb34\ub300'],
      ['Show first, steal on two','\u5148\u79c0\u540e\u62a2\u955c','\u30b7\u30e7\u30fc\u304b\u3089\u596a\u53d6','\uc1fc \ub4a4\uc5d0 \ud0c8\ucde8'],
      ['Start off camera. Open with Show, stay off after beat one and take it on beat two.',
       '\u5f00\u5c40\u4e0d\u5728\u955c\u5934\u91cc\u3002\u9996\u62cd\u8868\u6f14\u4e14\u4e0d\u4e0a\u955c\uff0c\u7b2c\u4e8c\u62cd\u62a2\u955c\u3002','\u753b\u9762\u306e\u5916\u304b\u3089\u958b\u59cb\u3002\u521d\u624b\u306f\u30b7\u30e7\u30fc\u3067\u6620\u3089\u305a\u3001\u4e8c\u624b\u76ee\u3067\u30ab\u30e1\u30e9\u3092\u596a\u3046\u3002','\uce74\uba54\ub77c \ubc16\uc5d0\uc11c \uc2dc\uc791\ud574 \uccab \uc218\ub294 \uc1fc\ub85c \ubc84\ud2f0\uace0 \ub450 \ubc88\uc9f8 \uc218\uc5d0 \uce74\uba54\ub77c\ub97c \ube8f\uc790.']
    ], [
      ['Brick Wall','\u94dc\u5899\u94c1\u58c1','\u9244\u58c1','\ucca0\ubcbd'],
      ['Block 2 in one beat','\u5355\u62cd\u6321\u4f4f 2 \u70b9','\u4e00\u624b\u30672\u9632\u5fa1','\ud55c \ubc88\uc5d0 2 \ubc29\uc5b4'],
      ['Block at least 2 incoming damage on a single beat.','\u540c\u4e00\u62cd\u6321\u4f4f\u81f3\u5c11 2 \u70b9\u4f24\u5bb3\u3002','\u4e00\u624b\u3067\u5408\u8a082\u4ee5\u4e0a\u306e\u30c0\u30e1\u30fc\u30b8\u3092\u9632\u3050\u3002','\ud55c \ubc88\uc5d0 \ud53c\ud574\ub97c \ud569\uacc4 2 \uc774\uc0c1 \ub9c9\uc790.']
    ], [
      ['Double Exposure','\u4e00\u7bad\u53cc\u96d5','\u30c0\u30d6\u30eb\u30d2\u30c3\u30c8','\ub3d9\uc2dc \ud0c0\uaca9'],
      ['Hit both together','\u540c\u65f6\u4f24\u5230\u4e24\u4eba','\u4e8c\u4f53\u540c\u6642\u653b\u6483','\ub458 \ub2e4 \ud0c0\uaca9'],
      ['Deal damage to both rivals on the same beat.','\u540c\u4e00\u62cd\u5bf9\u4e24\u540d\u5bf9\u624b\u90fd\u9020\u6210\u4f24\u5bb3\u3002','\u4e00\u624b\u3067\u76f8\u624b\u4e8c\u4f53\u306b\u30c0\u30e1\u30fc\u30b8\u3092\u4e0e\u3048\u308b\u3002','\ud55c \ubc88\uc5d0 \ub450 \uc0c1\ub300 \ubaa8\ub450\uc5d0\uac8c \ud53c\ud574\ub97c \uc8fc\uc790.']
    ], [
      ['Spotlight Theft','\u9738\u5360\u955c\u5934','\u4e3b\u5f79\u5f37\u596a','\uc2dc\uc120 \uac15\ud0c8'],
      ['Take and hold','\u62a2\u955c\u5e76\u5b88\u4f4f','\u596a\u3063\u3066\u5b88\u308c','\ube8f\uace0 \uc9c0\ucf1c\ub77c'],
      ['Start off camera. Take it on beat one and hold it through beat two.','\u5f00\u5c40\u4e0d\u5728\u955c\u5934\u91cc\u3002\u9996\u62cd\u62a2\u955c\uff0c\u7b2c\u4e8c\u62cd\u5b88\u4f4f\u3002','\u753b\u9762\u306e\u5916\u304b\u3089\u958b\u59cb\u3002\u521d\u624b\u3067\u30ab\u30e1\u30e9\u3092\u596a\u3044\u3001\u4e8c\u624b\u76ee\u3082\u5b88\u308b\u3002','\uce74\uba54\ub77c \ubc16\uc5d0\uc11c \uc2dc\uc791\ud574 \uccab \uc218\uc5d0 \uce74\uba54\ub77c\ub97c \ube8f\uace0 \ub450 \ubc88\uc9f8 \uc218\uae4c\uc9c0 \uc9c0\ud0a4\uc790.']
    ], [
      ['Three-Star Turn','\u4e09\u661f\u8fde\u73e0','\u661f\u4e09\u3064','\ubcc4 \uc14b'],
      ['Gain 3 stars','\u62ff\u4e0b 3 \u661f','\u661f\u30923\u3064\u7372\u5f97','\ubcc4 3\uac1c \ud68d\ub4dd'],
      ['Gain at least 3 stars this round, including camera stars.','\u672c\u56de\u5408\u83b7\u5f97\u81f3\u5c11 3 \u661f\uff0c\u542b\u955c\u5934\u5956\u52b1\u3002','\u3053\u306e\u30e9\u30a6\u30f3\u30c9\u3067\u30ab\u30e1\u30e9\u306e\u5206\u3082\u542b\u3081\u661f\u30923\u3064\u4ee5\u4e0a\u7372\u5f97\u3059\u308b\u3002','\uc774\ubc88 \ub77c\uc6b4\ub4dc\uc5d0 \uce74\uba54\ub77c \ubcf4\ub108\uc2a4 \ud3ec\ud568 \ubcc4\uc744 3\uac1c \uc774\uc0c1 \uc5bb\uc790.']
    ], [
      ['Off-Camera Star','\u5e55\u540e\u660e\u661f','\u5f71\u306e\u30b9\u30bf\u30fc','\uc228\uc740 \uc2a4\ud0c0'],
      ['Gain 2 off camera','\u955c\u5916\u8d5a 2 \u661f','\u6620\u3089\u305a\u661f2\u3064','\ud654\uba74 \ubc16 \ubcc4 2\uac1c'],
      ['Start off camera, stay off after both beats and gain 2 or more stars.','\u5f00\u5c40\u548c\u4e24\u62cd\u7ed3\u675f\u65f6\u90fd\u4e0d\u5728\u955c\u5934\u91cc\uff0c\u83b7\u5f97\u81f3\u5c11 2 \u661f\u3002','\u958b\u59cb\u6642\u3068\u4e21\u65b9\u306e\u624b\u306e\u5f8c\u3067\u30ab\u30e1\u30e9\u306b\u6620\u3089\u305a\u3001\u661f\u30922\u3064\u4ee5\u4e0a\u7372\u5f97\u3059\u308b\u3002','\uc2dc\uc791\ud560 \ub54c\ubd80\ud130 \ub450 \uc218\uac00 \ub05d\ub0a0 \ub54c\uae4c\uc9c0 \uce74\uba54\ub77c \ubc16\uc5d0\uc11c \ubcc4\uc744 2\uac1c \uc774\uc0c1 \uc5bb\uc790.']
    ]
  ];
  function info(id) {
    if (!ids.includes(id)) return null;
    const [name, short, goal] = calls[id].map(text);
    return {id, name, short, goal:goal+text([' Survive the round.','\u672c\u56de\u5408\u5fc5\u987b\u5b58\u6d3b\u3002','\u30e9\u30a6\u30f3\u30c9\u7d42\u4e86\u307e\u3067\u751f\u304d\u6b8b\u308b\u3002',' \ub77c\uc6b4\ub4dc \ub05d\uae4c\uc9c0 \uc0b4\uc544\ub0a8\uc790.'])};
  }

  function judge(id, before, round) {
    const beats = round.beats;
    const last = beats.at(-1)?.state;
    const startOff = before.air !== 0;
    const firstOff = beats[0]?.state.air !== 0;
    const took = beats.length === 2 && last.air === 0;
    const gained = b => b.state.players[0].stars - before.players[0].stars;
    let beat = -1;
    if (last?.players[0].hp > 0) {
      switch (id) {
        case 0:
          if (startOff && firstOff && took && Roar.cards[beats[0].cards[0]]?.type === 'show') beat = 1;
          break;
        case 1: beat = beats.findIndex(b => b.blocked[0] >= 2); break;
        case 2:
          beat = beats.findIndex((b,n) => (n ? beats[n-1].state : before).air === 0 &&
            Roar.cards[b.cards[0]]?.hit && b.damage[1] && b.damage[2] &&
            (!b.reflected || Circuit.effect(before,0,b.cards[0],b.combo[0],n).hit > b.blocked[1]));
          break;
        case 3: if (startOff && !firstOff && took) beat = 1; break;
        case 4: beat = beats.findIndex(b => gained(b) >= 3); break;
        case 5:
          if (startOff && firstOff && beats.length === 2 && !took && gained(beats[1]) >= 2) beat = 1;
          break;
      }
    }
    return {id, won:beat >= 0, beat:beat >= 0 ? beat : Math.max(0, beats.length - 1)};
  }

  // A call must have a concrete witness. Replay legal card pairs against a
  // small set of hypothetical attacks, blocks and free shots, replacing every
  // hidden hand and the deal seed. A rare feasible call can be skipped.
  const pool = (s,i) => s.circuit ? Circuit.deck(s,i) : Roar.deck;
  const cache = new WeakMap();
  function possible(s) {
    if (!s?.players || s.challenge || s.result || !s.players[0].hp ||
        !rivals.some(i => s.players[i].hp)) return [];
    const hand = s.players[0].hand;
    const players = s.players.map(({name,hp,stars},i) => ({name,hp,stars,hand:i ? [] : hand}));
    const board = {...(s.circuit ? Circuit.context(s) : {seatOrder:s.seatOrder}), air:s.air, round:s.round, players, cutAvailable:s.cutAvailable, seed:1};
    const key = JSON.stringify(board);
    if (cache.get(s)?.key === key) return cache.get(s).list;
    const witnesses = new Map();
    const archetypes = [['snack','hype'], ['slam','shield'], ['shield','slam'],
      ['snack','rush'], ['hype','snack'], ['snack','shield'], ['rush','drain']];
    // Public pack lineups let us test both combo directions without consulting
    // an opponent's actual cards. Numbers index that seat's own expansion.
    if (s.pack!=null) archetypes.push([0,2],[3,1]);
    const pairs = hand.flatMap((a,i) => hand.flatMap((b,j) => i === j ? [] : [[i,j]]));
    for (const [opener,closer] of archetypes) {
      for (const seat of rivals) {
        const deck = pool(s,seat);
        const pair = typeof opener==='string' ? [opener,closer] :
          [opener,closer].map(n=>Packs.sets[s.packs[seat]].ids[n]);
        players[seat].hand = [...new Set([...pair,...deck].filter(id=>deck.includes(id)))].slice(0,5);
      }
      const plans = players.map(p => p.hp ? [0,1] : null);
      for (const pair of pairs) {
        plans[0] = pair;
        const result = Roar.play(board,plans);
        for (const id of ids) {
          if (!judge(id,board,result).won) continue;
          if (!witnesses.has(id)) witnesses.set(id,new Set());
          witnesses.get(id).add(pair.join());
        }
      }
    }
    const list = ids.filter(id => witnesses.has(id));
    cache.set(s,{key,list,witnesses});
    return list;
  }
  const eligible = (s,id) => possible(s).includes(id);

  function clean(saved) {
    return Array.from({length:7}, (_,i) => {
      const id = saved?.[i];
      return Number.isInteger(id) && id>0 && id<=6 ? id : 0;
    });
  }
  function begin(s, saved=[], mode='arcade') {
    if (!s?.circuit || s.challenge || s.mic || s.result ||
        (mode==='arcade' ? s.stop!=null || s.doom : mode!=='doom' || !s.doom)) return;
    s.mic = {id:null, round:0, trade:0, previous:clean(saved), events:clean()};
  }
  function active(s) {
    return !!s?.mic && ids.includes(s.mic.id) && s.mic.round === s.round && !s.mic.done;
  }
  function offers(s) {
    if (!s?.mic || s.mic.id !== null || s.adaptive?.bluffAt === s.round) return [];
    const list = possible(s).slice();
    // Rotate the two offers with each deal without using the private RNG.
    let roll = s.round + 7*s.crew[0] + s.air;
    for (const card of s.players[0].hand) {
      for (const c of card) roll = (Math.imul(31,roll) + c.charCodeAt(0)) >>> 0;
    }
    const picks = [];
    while (list.length && picks.length < 2) {
      picks.push(list.splice(roll % list.length,1)[0]);
      roll >>>= 8;
    }
    return picks;
  }
  function declare(s,id) {
    if (!offers(s).includes(id)) return false;
    s.mic = {...s.mic,id,round:s.round};
    return true;
  }

  // The last public memory per opposing character. No cards, free text or
  // seat numbers survive a match. A call takes precedence over a routine KO.
  function remember(s, round, outcome) {
    const events = s.mic.events.slice();
    for (const seat of rivals) {
      if (!s.players[seat].hp) continue;
      const hero = s.crew[seat];
      if (outcome) { events[hero] = outcome.won ? 1 : 2; continue; }
      if (events[hero]===1 || events[hero]===2) continue;
      for (let n=0; n<round.beats.length; n++) {
        const beat = round.beats[n], old = n ? round.beats[n-1].state : s;
        if (!old.players[seat].hp) break;
        if (!beat.state.players[seat].hp) events[hero]=3;
        else if (!beat.state.players[0].hp) events[hero]=4;
        else if (old.air===seat && beat.state.air===0) events[hero]=5;
        else if (old.air===0 && beat.state.air===seat) events[hero]=6;
      }
    }
    return events;
  }
  function memories(s) {
    if (!s?.mic) return clean();
    return s.mic.previous.map((id,i) => s.crew.slice(1).includes(i) ? s.mic.events[i] : id);
  }
  function resolve(before, round) {
    if (!before?.mic || !round?.beats?.length || round.state?.mic?.settled===before.round) return null;
    const outcome = active(before) ? judge(before.mic.id,before,round) : null;
    const next = round.state;
    const reward = outcome?.won && !next.result && next.round===before.round+1;
    next.mic = {...before.mic,settled:before.round,events:remember(before,round,outcome),
      done:before.mic.done || !!outcome,trade:reward ? next.round : 0};
    return outcome;
  }
  function trades(s) {
    if (!s?.mic?.trade || s.mic.trade!==s.round || s.result || !s.players[0].hp) return null;
    const hand = s.players[0].hand, deck = pool(s,0);
    const slots = hand.flatMap((id,i) => i<5 && deck.includes(id) ? [i] : []);
    const cards = deck.filter(id => !hand.includes(id));
    return slots.length && cards.length ? {slots,cards} : null;
  }
  function trade(s,index,id) {
    const legal = trades(s);
    if (!legal?.slots.includes(index) || !legal.cards.includes(id)) return false;
    const [hero,...rivals] = s.players;
    const hand = hero.hand.slice();
    hand[index] = id;
    s.players = [{...hero,hand},...rivals];
    s.mic = {...s.mic,trade:0};
    return true;
  }

  // Options are distinguished by opener. On round one a Show can establish
  // defense or points while leaving a boosted punch to steal the camera.
  function reason(s,pair) {
    const [a,b] = pair.map(i => s.players[0].hand[i]);
    const linked = Roar.combo(a,b);
    const first = Circuit.effect(s,0,a), last = Circuit.forecast(s,0,b,linked,1);
    const attack = n => text(['Hit ','\u653b\u51fb ','\u653b\u6483 ','\uacf5\uaca9 '])+n;
    const block = n => text(['Block ','\u683c\u6321 ','\u9632\u5fa1 ','\ubc29\uc5b4 '])+n;
    const heal = n => text(['Heal ','\u56de\u590d ','\u56de\u5fa9 ','\ud68c\ubcf5 '])+n;
    const stars = n => '+'+n+' \u2605';
    const stat = card => {
      if (card.conditional) {
        const {stat:key,amount}=card.conditional;
        const range=card[key]+'\u2013'+(card[key]+amount);
        const format={hit:attack,block,heal,stars};
        return (key===card.stat?'':format[card.stat](card[card.stat])+' / ')+format[key](range);
      }
      return card.hit ? attack(card.hit) : card.block ? block(card.block) :
        card.heal ? heal(card.heal) : stars(card.stars);
    };
    return stat(first)+' \u2192 '+stat(last)+(linked ? text([' combo',' \u8fde\u62db',' \u30b3\u30f3\u30dc',' \ucf64\ubcf4']) : '');
  }
  function quick(s) {
    if (!s?.circuit || s.result || !s.players[0].hp) return [];
    const order = Roar.rank(s,0);
    let priority;
    if (active(s)) {
      possible(s);
      priority = cache.get(s)?.witnesses.get(s.mic.id);
    }
    const types = ['hit','show'];
    const options = [];
    for (const type of types) {
      const choices = order.filter(([i]) => Roar.cards[s.players[0].hand[i]].type===type);
      if (!choices.length) continue;
      const winner = choices.find(pair => priority?.has(pair.join()));
      const pair = winner || choices[0];
      const opener = Roar.cards[s.players[0].hand[pair[0]]];
      const favor = type==='show' && s.round===1 && s.stop==null && (opener.stars || opener.block);
      const score = order.indexOf(pair) - (winner?50:0) - (favor ? 7.5 : 0);
      options.push({pair,type,score,reason:reason(s,pair)});
    }
    return options.sort((a,b)=>a.score-b.score).map(({pair,type,reason}) => ({pair,type,reason}));
  }

  // Give each rival a voice, then append what happened to this exact call.
  // The first column is also the compact pre-lock prediction in the HUD.
  const replies = [
    [
      ['I smell bait!', '\u6709\u9c7c\u9975\uff01', '\u30a8\u30b5\u306e\u5302\u3044\uff01','\ubbf8\ub07c \ub0c4\uc0c8!'],
      ['I took the bait!', '\u6211\u4e0a\u94a9\u4e86\uff01','\u91e3\u3089\u308c\u305f\uff01','\ub09a\uc600\uc5b4!'],
      ['Small fry!', '\u5c0f\u9c7c\u5e72\uff01','\u5c0f\u9b5a\u3081\uff01','\ud53c\ub77c\ubbf8\ub124!']
    ], [
      ['Try the king!', '\u6562\u6311\u6218\u738b\uff1f','\u738b\u306b\u6311\u3080\u304b\uff01','\uc655\uc5d0\uac8c \ub364\ubcbc?'],
      ['A royal move!', '\u6709\u738b\u8005\u98ce\u8303\uff01','\u738b\u306e\u5668\u3060\uff01','\uc655\ub2f5\uad70!'],
      ['Kneel!', '\u8dea\u4e0b\uff01','\u3072\u3056\u307e\u305a\u3051\uff01','\ubb34\ub98e \uafc7\uc5b4!']
    ], [
      ['Eight arms ready!', '\u516b\u722a\u5c31\u4f4d\uff01','\u516b\u672c\u3067\u884c\u304f\uff01','\ud314 \uc5ec\ub35f \uc900\ube44!'],
      ['All tangled up!', '\u89e6\u624b\u6253\u7ed3\u4e86\uff01','\u8155\u304c\u7d61\u3093\u3060\uff01','\ud314\uc774 \uaf2c\uc600\uc5b4!'],
      ['Gotcha!', '\u7f20\u4f4f\u4f60\u4e86\uff01','\u6355\u307e\u3048\u305f\uff01','\uc7a1\uc558\ub2e4!']
    ], [
      ['A little trick?', '\u53c8\u73a9\u82b1\u62db\uff1f','\u5c0f\u7d30\u5de5\u304b\u306a\uff1f','\ub610 \uc18d\uc784\uc218?'],
      ['Outfoxed!', '\u6bd4\u72d0\u72f8\u8fd8\u72e1\u733e\uff01','\u5316\u304b\u3055\u308c\u305f\uff01','\uc5ec\uc6b0\ubcf4\ub2e4 \ud55c \uc218 \uc704!'],
      ['Just a mirage!', '\u5e7b\u5f71\u800c\u5df2\uff01','\u5e7b\u3055\uff01','\uc2e0\uae30\ub8e8\uc600\uc9c0!']
    ], [
      ['Scan complete!', '\u626b\u63cf\u5b8c\u6210\uff01','\u8d70\u67fb\u5b8c\u4e86\uff01','\ubd84\uc11d \uc644\ub8cc!'],
      ['System error!', '\u7cfb\u7edf\u8fc7\u8f7d\uff01','\u30b7\u30b9\u30c6\u30e0\u7570\u5e38\uff01','\uc2dc\uc2a4\ud15c \uc624\ub958!'],
      ['Target denied!', '\u76ee\u6807\u62e6\u622a\uff01','\u76ee\u6a19\u3092\u963b\u6b62\uff01','\ubaa9\ud45c \ucc28\ub2e8!']
    ], [
      ['I hear a jab!', '\u542c\u89c1\u62f3\u98ce\u4e86\uff01','\u30b8\u30e3\u30d6\u304c\u805e\u3053\u3048\u308b\uff01','\uc7bd \uc18c\ub9ac\ub2e4!'],
      ['What a shock!', '\u88ab\u7535\u5230\u4e86\uff01','\u3057\u3073\u308c\u305f\uff01','\uc9dc\ub9bf\ud55c\ub370!'],
      ['Saved by the bell!', '\u94c3\u58f0\u6551\u4e86\u4f60\uff01','\u30b4\u30f3\u30b0\u306b\u6551\u308f\u308c\u305f\u306a\uff01','\uc885\uc774 \ub110 \uc0b4\ub838\uad70!']
    ], [
      ['Pressure rising!', '\u5ca9\u6d46\u6cb8\u817e\uff01','\u5674\u706b\u5bf8\u524d\uff01','\ubd84\ucd9c \uc9c1\uc804!'],
      ['My shell cracked!', '\u9f9f\u7532\u88c2\u4e86\uff01','\u7532\u7f85\u304c\u5272\u308c\u305f\uff01','\ub4f1\uaecd\uc9c8\uc774 \uae68\uc84c\uc5b4!'],
      ['Cold ashes!', '\u53ea\u5269\u7070\u4e86\uff01','\u7070\u306b\u306a\u3063\u305f\u306a\uff01','\uc7ac\ub9cc \ub0a8\uc558\ub124!']
    ]
  ];
  const payoff = [
    [['A last-second steal!', '\u538b\u54e8\u62a2\u955c\uff01','\u6700\u5f8c\u306b\u596a\u3063\u305f\uff01','\ub9c9\ud310\uc5d0 \ube8f\uacbc\uc5b4!'],['Too late!', '\u665a\u4e86\u4e00\u62cd\uff01','\u9045\u304b\u3063\u305f\u306a\uff01','\ud55c\ubc1c \ub2a6\uc5c8\uc5b4!']],
    [['What a wall!', '\u771f\u662f\u94c1\u58c1\uff01','\u306a\u3093\u3066\u58c1\u3060\uff01','\ucca0\ubcbd\uc774\ub124!'],['That wall fell!', '\u5899\u584c\u5566\uff01','\u58c1\u304c\u5d29\u308c\u305f\uff01','\ubcbd\uc774 \ubb34\ub108\uc84c\ub124!']],
    [['Two in one!', '\u4e00\u62db\u6253\u4fe9\uff01','\u4e8c\u4f53\u307e\u3068\u3081\u3066\uff01','\ub458\uc744 \ud55c \ubc88\uc5d0!'],['Missed the double!', '\u6ca1\u6253\u4e2d\u4fe9\uff01','\u540c\u6642\u306f\u7121\u7406\u304b\uff01','\ub458 \ub2e4\ub294 \ubb34\ub9ac\uc9c0!']],
    [['You owned the lens!', '\u5168\u662f\u4f60\u7684\u955c\u5934\uff01','\u72ec\u308a\u5360\u3081\u3060\uff01','\uce74\uba54\ub77c \ub3c5\uc810!'],['No monopoly!', '\u72ec\u5360\u5931\u8d25\uff01','\u72ec\u5360\u306a\u3089\u305a\uff01','\ub3c5\uc810 \uc2e4\ud328!']],
    [['So many stars!', '\u661f\u5149\u7206\u68da\uff01','\u661f\u3060\u3089\u3051\u3060\uff01','\ubcc4\uc774 \uc3df\uc544\uc838!'],['A star short?', '\u661f\u5149\u6563\u4e86\uff01','\u661f\u304c\u6d88\u3048\u305f\u306a\uff01','\ubcc4\ube5b\uc774 \uc84c\ub124!']],
    [['A star in hiding!', '\u5e55\u540e\u660e\u661f\uff01','\u5f71\u306e\u4e3b\u5f79\u3060\uff01','\uc228\uc740 \uc2a4\ud0c0\ub124!'],['Cover blown!', '\u85cf\u4e0d\u4f4f\u4e86\uff01','\u4f5c\u6226\u5931\u6557\uff01','\uc791\uc804 \uc2e4\ud328!']]
  ];
  function retort(s,seat,won=null) {
    const hero = s.crew?.[seat], id = s.mic?.id ?? s.call;
    if (!replies[hero] || !ids.includes(id)) return '';
    const bark = text(replies[hero][won==null?0:won?1:2]);
    if (won==null) return bark;
    return bark+text([' ','','',' '])+text(payoff[id][won?0:1]);
  }

  const flashbacks = [
    null,
    ['Called it last time. Again?', '\u4e0a\u56de\u5151\u73b0\u4e86\uff0c\u8fd8\u6562\u5417\uff1f','\u524d\u56de\u306e\u5ba3\u8a00\u3001\u307e\u305f\u6c7a\u3081\u308b\u304b\uff1f','\uc9c0\ub09c \uc120\uc5b8, \ub610 \ud574\ub0bc\uae4c?'],
    ['Last call flopped!', '\u4e0a\u56de\u5439\u8fc7\u5934\u4e86\u5427\uff01','\u524d\u56de\u306f\u5927\u53e3\u3060\u3051\uff01','\uc9c0\ub09c \uc120\uc5b8\uc740 \uc2e4\ud328\uc600\uc9c0!'],
    ['No more knockouts for me!', '\u8fd9\u6b21\u6211\u53ef\u4e0d\u5012\uff01','\u4eca\u5ea6\u306f\u5012\u308c\u306a\u3044\uff01','\uc774\ubc88\uc5d4 \uc548 \uc4f0\ub7ec\uc838!'],
    ['Down again like last time?', '\u8fd8\u60f3\u50cf\u4e0a\u6b21\u90a3\u6837\u5012\u4e0b\uff1f','\u524d\u307f\u305f\u3044\u306b\u5012\u308c\u308b\u304b\uff1f','\uc9c0\ub09c\ubc88\ucc98\ub7fc \ub610 \uc4f0\ub7ec\uc9c8\ub798?'],
    ['You stole my shot!', '\u4e0a\u56de\u4f60\u62a2\u4e86\u6211\u7684\u955c\u5934\uff01','\u524d\u306f\u30ab\u30e1\u30e9\u3092\u596a\u308f\u308c\u305f\uff01','\uc9c0\ub09c\ubc88\uc5d4 \ub124\uac00 \ube8f\uc5c8\uc9c0!'],
    ['I stole it once!', '\u4e0a\u56de\u6211\u5c31\u62a2\u8fc7\u4f60\u7684\u955c\u5934\uff01','\u524d\u306b\u3082\u596a\u3063\u305f\u305e\uff01','\uc9c0\ub09c\ubc88\uc5d0\ub3c4 \ub0b4\uac00 \ube8f\uc5c8\uc9c0!']
  ];
  function recall(s,seat) {
    if (s.round!==1 || !rivals.includes(seat)) return '';
    const row = flashbacks[s.mic?.previous?.[s.crew?.[seat]]];
    return row ? text(row) : '';
  }

  const setup = [
    ['A Show first, then a steal!', '\u5148\u79c0\u540e\u62a2\uff0c\u76ef\u4f4f\u7b2c\u4e8c\u62cd\uff01','\u30b7\u30e7\u30fc\u304b\u3089\u30ab\u30e1\u30e9\u3092\u596a\u3046\u305e\uff01','\uc1fc \ub2e4\uc74c\uc5d4 \uce74\uba54\ub77c \ud0c8\ucde8!'],
    ['Two damage against that wall!', '\u8fd9\u5835\u5899\uff0c\u6562\u6321\u4e24\u70b9\uff01','\u4e8c\u70b9\u9632\u3050\u9244\u58c1\u5ba3\u8a00\uff01','\ud53c\ud574 \ub458\uc744 \ub9c9\uc544 \ub0bc\uae4c!'],
    ['Both rivals in one blow?', '\u4e00\u62f3\u6253\u4fe9\uff0c\u6562\u4e0d\u6562\uff01','\u4e00\u6483\u3067\u4e8c\u4f53\u3092\u72d9\u3046\uff01','\ud55c \ubc29\uc5d0 \ub458 \ub2e4 \ub178\ub9b0\ub2e4!'],
    ['Grab the camera and keep it!', '\u955c\u5934\u62a2\u5230\u624b\uff0c\u8fd8\u5f97\u5b88\u4f4f\uff01','\u596a\u3063\u3066\u5b88\u308a\u5207\u308c\uff01','\uce74\uba54\ub77c\ub97c \ube8f\uace0 \uc9c0\ucf1c\ub77c!'],
    ['Three stars in one round?', '\u4e00\u56de\u5408\uff0c\u4e09\u9897\u661f\uff01','\u4e00\u30e9\u30a6\u30f3\u30c9\u3067\u661f\u4e09\u3064\uff01','\ud55c \ub77c\uc6b4\ub4dc\uc5d0 \ubcc4 \uc14b!'],
    ['Two stars out of sight?', '\u4e0d\u4e0a\u955c\uff0c\u4e5f\u8981\u62ff\u4e24\u661f\uff01','\u6620\u3089\u305a\u661f\u4e8c\u3064\u3092\u72d9\u3046\uff01','\ud654\uba74 \ubc16\uc5d0\uc11c \ubcc4 \ub450 \uac1c!']
  ];
  const triumph = [
    ['Stolen on beat two!', '\u7b2c\u4e8c\u62cd\uff0c\u62a2\u955c\u6210\u529f\uff01','\u4e8c\u624b\u76ee\u3067\u596a\u3063\u305f\uff01','\ub450 \ubc88\uc9f8 \uc218\uc5d0 \ube8f\uc5c8\ub2e4!'],
    ['That wall holds!', '\u94c1\u58c1\u6321\u4f4f\u4e86\uff01','\u9244\u58c1\u304c\u5b88\u3063\u305f\uff01','\ucca0\ubcbd\uc73c\ub85c \ub9c9\uc558\ub2e4!'],
    ['Both hit at once!', '\u4e00\u53d1\u547d\u4e2d\u4e24\u4e2a\uff01','\u4e8c\u4f53\u540c\u6642\u30d2\u30c3\u30c8\uff01','\ub458 \ub2e4 \ub9de\uc558\ub2e4!'],
    ['The lens stays put!', '\u62a2\u5230\u955c\u5934\uff0c\u5b88\u4f4f\u4e86\uff01','\u30ab\u30e1\u30e9\u3092\u5b88\u308a\u5207\u3063\u305f\uff01','\uce74\uba54\ub77c\ub97c \uc9c0\ucf1c \ub0c8\ub2e4!'],
    ['Three stars secured!', '\u4e09\u661f\u5230\u624b\uff01','\u661f\u4e09\u3064\u7372\u5f97\uff01','\ubcc4 \uc14b \ud68d\ub4dd!'],
    ['A star off camera!', '\u5e55\u540e\u660e\u661f\u8bde\u751f\uff01','\u5f71\u306e\u30b9\u30bf\u30fc\u8a95\u751f\uff01','\uc228\uc740 \uc2a4\ud0c0 \ud0c4\uc0dd!']
  ];
  const moments = {
    reversal:['A switch! Can that promise hold?', '\u4e34\u573a\u53d8\u62db\uff0c\u5ba3\u8a00\u8fd8\u7b97\u6570\u5417\uff1f','\u3053\u3053\u3067\u5909\u66f4\uff01\u5ba3\u8a00\u306f\u5b88\u308c\u308b\u304b\uff1f','\uc5ec\uae30\uc11c \uad50\uccb4! \uc57d\uc18d\uc744 \uc9c0\ud0ac\uae4c?'],
    failure:['Big call, no payoff!', '\u558a\u5f97\u54cd\uff0c\u53ef\u60dc\u6ca1\u5151\u73b0\uff01','\u5ba3\u8a00\u306f\u5b9f\u3089\u305a\uff01','\uc120\uc5b8\uc740 \ube57\ub098\uac14\ub2e4!'],
    win:['Called it! And won it!', '\u8bf4\u5230\u505a\u5230\uff0c\u62ff\u4e0b\u6bd4\u8d5b\uff01','\u5ba3\u8a00\u9054\u6210\u3001\u305d\u3057\u3066\u52dd\u5229\uff01','\uc120\uc5b8 \uc131\uacf5! \uc2b9\ub9ac\uae4c\uc9c0!'],
    loss:['The call lands, the win slips away!', '\u5151\u73b0\u5ba3\u8a00\uff0c\u80dc\u5229\u5374\u6e9c\u8d70\u4e86\uff01','\u5ba3\u8a00\u306f\u9054\u6210\u3001\u52dd\u5229\u306f\u9003\u3057\u305f\uff01','\uc120\uc5b8\uc740 \uc131\uacf5, \uc2b9\ub9ac\ub294 \ub193\ucce4\ub2e4!']
  };
  function call(s,stage) {
    const id=s.mic?.id ?? s.call;
    const row = stage==='setup' ? setup[id] : stage==='success' ? triumph[id] : moments[stage];
    return row ? text(row) : '';
  }
  function publicClaim(s) {
    if (!active(s)) return '';
    const [name,,condition] = calls[s.mic.id];
    return 'Public boast by '+Circuit.names[s.crew[0]]+' \u2014 '+name[0]+'. '+condition[0]+' Caller must survive. Try to deny it.';
  }

  return Object.freeze({ids,info,judge,eligible,begin,active,offers,declare,resolve,memories,trades,trade,quick,retort,call,recall,publicClaim,});
})();
