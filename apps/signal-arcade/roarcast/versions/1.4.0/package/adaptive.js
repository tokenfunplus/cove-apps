// Arcade and Tour rivals get one public read before plans lock. Nobody sees the player's hand.
globalThis.Adaptive = (() => {
  'use strict';
  const rivals = [1, 2];
  const styles = ['bite', 'counter', 'stars', 'combo', 'rage', 'volley', 'shell'];

  function memory(saved, crew=[]) {
    // Keep legacy five-entry saves round-trippable until a new rival appears.
    const count = saved?.length===5 && crew.every(i => i<5) ? 5 : styles.length;
    return styles.slice(0,count).map((_, id) => Number.isInteger(saved?.[id]) ? Math.max(0, Math.min(2, saved[id])) : 0);
  }

  function begin(state, saved, mode) {
    if (!state.circuit || state.challenge || !['arcade','tour','doom'].includes(mode) ||
        !Array.isArray(state.crew) || state.crew.length !== 3 ||
        !state.crew.every(id => Number.isInteger(id) && styles[id])) return;
    state.adaptive = { mode, grudges: memory(saved,state.crew), readAt: 0, bluffAt: 0 };
  }

  // Use only revealed openers. Store a fresh object on each board so the
  // replay keeps its original tells even when the next turn changes them.
  function next(state, history = []) {
    const old = state.adaptive;
    if (!old || state.result || old.turn === state.round) return;
    let hits = 0;
    for (let n = history.length - 1; n >= 0 && hits < 2; n--) {
      const move = history[n];
      if (move.n !== 0) continue;
      if (Roar.cards[move.b.cards[0]]?.type !== 'hit') break;
      hits++;
    }
    let readAt = hits === 2 ? old.readAt : 0;
    if (!readAt && hits === 2 && state.players[0].hp && state.air !== 0 && state.crew[state.air] === 1) {
      readAt = state.round;
    }
    // A closer read is made by one living opponent, once per streak. Only
    // finished public beats count. An actual Wild Cut beats the queued card.
    let prediction = null;
    if (state.mic) {
      const seen = [];
      for (let i=history.length-1;i>=0 && seen.length<3;i--) {
        if (history[i].n===1) seen.push(Roar.cards[history[i].b.cards[0]]?.type);
      }
      if (seen[0] && seen[0]===seen[1] && seen[0]!==seen[2]) {
        const live = rivals.filter(i=>state.players[i].hp && !(i===state.air && readAt===state.round));
        const seat = live.includes(state.air) ? state.air : live[0];
        if (seat) prediction = {seat,type:seen[0]};
      }
    }
    state.adaptive = { ...old, turn: state.round, readAt, prediction };
  }

  function canBluff(state) {
    const current = state.adaptive;
    return !!current && !state.result && !globalThis.Mic?.active(state) && !current.bluffAt && current.readAt !== state.round &&
      state.players[0].hp > 0 && state.air !== 0 && state.players[state.air].hp > 0;
  }

  // One public fake Hit per match. The UI disallows this after scouting.
  function bluff(state) {
    if (!canBluff(state)) return false;
    state.adaptive = { ...state.adaptive, bluffAt: state.round, target: state.air };
    return true;
  }

  // Compute from the starting snapshot. A player KO and a later final bell
  // for the same match must never pay down a grudge twice.
  function finish(state, saved) {
    const current = state.adaptive;
    if (!current) return memory(saved);
    const scores = current.grudges.slice();
    const winner = state.result?.winner;
    const loss = !state.players[0].hp || rivals.includes(winner) || state.result?.reason === 'time';
    const change = loss ? -1 : winner === 0 ? 1 : 0;
    for (const seat of rivals) {
      const id = state.crew[seat];
      scores[id] = Math.min(2, Math.max(0, scores[id] + change));
    }
    return scores;
  }

  function intent(state, seat) {
    const current = state.adaptive;
    if (!current || state.result || !rivals.includes(seat) || !state.players[seat].hp) return null;
    const id = state.crew[seat];
    if (seat === current.target && current.bluffAt === state.round) return 'bluff';
    if (seat === state.air && current.readAt === state.round && id === 1) return 'read';
    if (globalThis.Mic?.active(state)) return 'claim';
    if (current.turn===state.round && current.prediction?.seat===seat) {
      return current.prediction.type==='hit' ? 'expectHit' : 'expectShow';
    }
    if (state.round === 1 && current.grudges[id]) return 'grudge';
    const chase = state.air !== seat && state.players.some((p,i)=>i!==seat && p.hp && p.stars>=10);
    if (id === 2 && (state.stop === 0 || state.stop === 2 || chase)) return 'steal';
    return styles[id];
  }

  function rank(state, seat) {
    const order = Roar.rank(state, seat);
    const kind = intent(state, seat);
    if (!kind || !order.length) return order;
    const hero = state.crew[seat];
    const hand = state.players[seat].hand;
    const defend = kind === 'bluff' || kind === 'read';
    const heat = state.adaptive.grudges[hero];
    // The engine already prices survival, transfers and Tour goals. Move
    // preferred cards up a few places without replacing its entire ranking.
    const scored = order.map((pair, index) => {
      const [a, b] = pair.map(n => hand[n]);
      const linked = Roar.combo(a, b);
      const first = Circuit.effect(state, seat, a);
      const last = Circuit.effect(state, seat, b, linked, 1);
      let score = -index;
      if (defend) {
        score += 1.6 * first.block + 0.8 * first.heal + 0.6 * last.hit;
      } else if (kind === 'grudge') {
        score += (1 + heat) * first.hit + 0.5 * last.hit;
      } else if (kind === 'stars') {
        score += 1.2 * (first.stars + last.stars);
      } else if (kind === 'combo') {
        score += 3 * Number(linked) + 0.7 * last.hit;
      } else if (kind === 'counter') {
        score += 0.5 * last.hit;
      } else if (kind === 'bite') {
        score += first.hit + 0.6 * first.heal;
      } else if (kind==='volley') {
        score += first.hit + (first.hit && last.hit ? 2.5 : 0);
      } else if (kind==='shell') {
        score += first.block + 1.15*last.hit;
      } else if (kind==='expectHit') {
        score += 2.1*last.block + .55*first.hit;
      } else if (kind==='expectShow') {
        score += 1.8*last.hit;
      } else if (kind==='claim') {
        // The mic reveals a goal, never a pair. Give each personality a
        // modest counterweight while leaving survival to the base ranker.
        score += [1.45*last.block + last.hit,
          1.8*first.stars + last.stars - .45*(first.hit+last.hit),
          1.25*(first.block + last.block) + first.hit,
          1.8*first.block + last.hit,
          first.hit + .8*last.hit,
          first.hit + last.hit + .5*first.stars][state.mic.id];
        if (hero===2) score += .5*(first.stars+last.stars);
        if (hero===5) score += .5*last.hit;
        if (hero===6) score += .6*first.block;
      } else {
        score += kind === 'rage' ? first.hit + last.hit : 1.5 * first.hit;
      }
      // All four model options must respect a visible guard tell. Each
      // legal opener has four distinct closers, even with just one guard.
      const guard = defend ? (first.block ? 2 : first.heal ? 1 : 0) : 0;
      return { pair, score, guard };
    });
    return scored.sort((a, b) => b.guard - a.guard || b.score - a.score).map(row => row.pair);
  }

  function choose(state, seat) {
    return rank(state, seat)[0] ?? null;
  }

  // English source followed by Chinese, Japanese and Korean, as in Sideline.
  const language = () => Math.max(0, ['en', 'zh', 'ja', 'ko'].indexOf(globalThis.L10n?.lang));
  const payback = [
    ['Bite for bite!', '\u8fd9\u53e3\u8fd8\u7ed9\u4f60\uff01', '\u565b\u307f\u8fd4\u3059\u305e\uff01', '\uc774\ubc88\uc5d4 \ub0b4\uac00 \ubb38\ub2e4!'],
    ['My crown back!', '\u738b\u51a0\u8fd8\u6211\uff01', '\u738b\u51a0\u3092\u8fd4\u305b\uff01', '\uc655\uad00 \ub0b4\ub194!'],
    ['Eightfold payback!', '\u516b\u500d\u5949\u8fd8\uff01', '\u516b\u500d\u8fd4\u3057\u3060\uff01', '\uc5ec\ub35f \ubc30\ub85c \uac1a\uc9c0!'],
    ['Stars remember!', '\u661f\u661f\u90fd\u8bb0\u7740\u5462\uff01', '\u661f\u306f\u5fd8\u308c\u306a\u3044\uff01', '\ubcc4\uc740 \uae30\uc5b5\ud574!'],
    ['Rematch loaded!', '\u590d\u4ec7\u5df2\u5c31\u7eea\uff01', '\u518d\u6226\u6e96\u5099\u5b8c\u4e86\uff01', '\uc7ac\ub300\uacb0 \uc900\ube44 \uc644\ub8cc!'],
    ['One more round!', '\u518d\u6253\u4e00\u56de\u5408\uff01', '\u3082\u3046\u4e00\u30e9\u30a6\u30f3\u30c9\uff01', '\ud55c \ud310 \ub354!'],
    ['Lava remembers!', '\u8fd9\u7b14\u8d26\u8fd8\u70eb\u7740\uff01', '\u6eb6\u5ca9\u306f\u5fd8\u308c\u3093\uff01', '\uc6a9\uc554\uc740 \uc78a\uc9c0 \uc54a\uc544!']
  ];
  const tells = {
    volley: [
      ['One-two!', '\u5de6\u53f3\u5f00\u5f13\uff01', '\u30ef\u30f3\u30c4\u30fc\uff01', '\uc6d0\ud22c!'],
      ['Likes two punches in a row. Block early or steal the camera.','\u504f\u7231\u8fde\u7eed\u51fa\u62f3\u3002\u5c3d\u65e9\u683c\u6321\u6216\u62a2\u955c\u3002','\u9023\u6253\u3092\u72d9\u3046\u3002\u65e9\u3081\u306b\u5b88\u308b\u304b\u30ab\u30e1\u30e9\u3092\u596a\u304a\u3046\u3002','\uc5f0\ud0c0\ub97c \ub178\ub824\uc694. \uba3c\uc800 \ub9c9\uac70\ub098 \uce74\uba54\ub77c\ub97c \ube8f\uc73c\uc138\uc694.']
    ],
    shell: [
      ['Shell up!', '\u7532\u58f3\u8fce\u51fb\uff01', '\u7532\u7f85\u3067\u53d7\u3051\u308b\uff01', '\ub4f1\uaecd\uc9c8 \ubc29\uc5b4!'],
      ['Favors an opening block and a closing strike.', '\u7231\u5148\u9632\u540e\u653b\u3002', '\u521d\u624b\u3067\u5b88\u308a\u3001\u4e8c\u624b\u76ee\u3067\u653b\u6483\u3092\u72d9\u3046\u3002', '\uba3c\uc800 \ub9c9\uace0 \ub450 \ubc88\uc9f8 \uc218\uc5d0 \uacf5\uaca9\ud574\uc694.']
    ],
    expectHit: [
      ['Another punch?', '\u8fd8\u60f3\u51fa\u62f3\uff1f','\u307e\u305f\u30d1\u30f3\u30c1\uff1f','\ub610 \uc8fc\uba39\uc774\uc57c?'],
      ['Two Hit closers in a row. Expect a late guard.', '\u4f60\u8fde\u7eed\u4e24\u6b21\u653b\u51fb\u6536\u62db\uff0c\u5bf9\u624b\u51c6\u5907\u5728\u7b2c\u4e8c\u62cd\u683c\u6321\u3002','\u4e8c\u56de\u9023\u7d9a\u3067\u653b\u6483\u7de0\u3081\u3060\u3002\u4e8c\u624b\u76ee\u306e\u9632\u5fa1\u306b\u6ce8\u610f\u3002','\ub450 \ubc88 \uc5f0\uc18d \uacf5\uaca9\uc73c\ub85c \ub05d\ub0c8\uc5b4\uc694. \ub450 \ubc88\uc9f8 \uc218 \ubc29\uc5b4\uc5d0 \uc8fc\uc758\ud558\uc138\uc694.']
    ],
    expectShow: [
      ['Another Show?', '\u53c8\u60f3\u8868\u6f14\uff1f','\u307e\u305f\u30b7\u30e7\u30fc\uff1f','\ub610 \uc1fc\uc57c?'],
      ['Two Show closers in a row. Expect a late punch.', '\u4f60\u8fde\u7eed\u4e24\u6b21\u8868\u6f14\u6536\u62db\uff0c\u5bf9\u624b\u51c6\u5907\u5728\u7b2c\u4e8c\u62cd\u51fa\u62f3\u3002','\u4e8c\u56de\u9023\u7d9a\u3067\u30b7\u30e7\u30fc\u7de0\u3081\u3060\u3002\u4e8c\u624b\u76ee\u306e\u653b\u6483\u306b\u6ce8\u610f\u3002','\ub450 \ubc88 \uc5f0\uc18d \uc1fc\ub85c \ub05d\ub0c8\uc5b4\uc694. \ub450 \ubc88\uc9f8 \uc218 \uacf5\uaca9\uc5d0 \uc8fc\uc758\ud558\uc138\uc694.']
    ],
    bluff: [
      ['Guard up!', '\u9632\u4f4f\u4f60\uff01', '\u5b88\u308b\u305e\uff01', '\ub9c9\uc544 \uc8fc\uc9c0!'],
      ['Your fake Hit draws a guard if possible. Try a Show.', '\u4f6f\u653b\u8ba9\u5bf9\u624b\u4f18\u5148\u683c\u6321\u3002\u8bd5\u8bd5\u8868\u6f14\u724c\u3002', '\u30d5\u30a7\u30a4\u30f3\u30c8\u3067\u76f8\u624b\u306f\u30ac\u30fc\u30c9\u512a\u5148\u3002\u30b7\u30e7\u30fc\u3092\u72d9\u304a\u3046\u3002', '\ud398\uc778\ud2b8\uc5d0 \uc0c1\ub300\uac00 \ubc29\uc5b4\ub97c \uc6b0\uc120\ud574\uc694. \uc1fc\ub97c \ub178\ub824 \ubcf4\uc138\uc694.']
    ],
    read: [
      ['Another punch?', '\u53c8\u60f3\u51fa\u62f3\uff1f', '\u307e\u305f\u30d1\u30f3\u30c1\u304b\uff1f', '\ub610 \ud380\uce58\ub0d0?'],
      ['Two Hit openers in a row. Kelvin will guard if he can.', '\u8fde\u7eed\u4e24\u6b21\u653b\u51fb\u8d77\u624b\uff0c\u72ee\u738b\u4f1a\u4f18\u5148\u683c\u6321\u3002', '\u521d\u624b\u304c2\u56de\u9023\u7d9a\u3067\u653b\u6483\u3002\u7345\u5b50\u738b\u306f\u30ac\u30fc\u30c9\u3092\u512a\u5148\u3002', '\uccab \uc218\uac00 \ub450 \ubc88 \ub2e4 \uacf5\uaca9\uc774\uc5c8\uc5b4\uc694. \ubd88\uaf43\uc0ac\uc790\uac00 \ubc29\uc5b4\ub97c \uc6b0\uc120\ud574\uc694.']
    ],
    grudge: [
      null,
      ['You beat this rival before. Expect a hard opening hit.', '\u8fd9\u4f4d\u5bf9\u624b\u8f93\u7ed9\u8fc7\u4f60\uff0c\u5f53\u5fc3\u8d77\u624b\u91cd\u51fb\u3002', '\u524d\u306b\u5012\u3057\u305f\u76f8\u624b\u3060\u3002\u521d\u624b\u306e\u5f37\u6253\u306b\u6ce8\u610f\u3002', '\uc804\uc5d0 \uc774\uae34 \uc0c1\ub300\uc608\uc694. \uccab \uc218\ubd80\ud130 \uac15\ud0c0\ub97c \uc870\uc2ec\ud558\uc138\uc694.']
    ],
    bite: [
      ['First bite!', '\u5148\u54ac\u4e00\u53e3\uff01', '\u3072\u3068\u565b\u307f\u3060\uff01', '\ud55c\uc785\ub9cc!'],
      ['Favors an opening strike. Watch for lifesteal.', '\u504f\u7231\u653b\u51fb\u8d77\u624b\uff0c\u5f53\u5fc3\u5438\u8840\u3002', '\u521d\u624b\u306f\u653b\u6483\u72d9\u3044\u3002\u4f53\u529b\u5438\u53ce\u306b\u6ce8\u610f\u3002', '\uacf5\uaca9\uc73c\ub85c \uc2dc\uc791\ud558\uae38 \uc88b\uc544\ud574\uc694. \ud761\ud608\uc5d0 \uc8fc\uc758\ud558\uc138\uc694.']
    ],
    counter: [
      ['Try me!', '\u653e\u9a6c\u8fc7\u6765\uff01', '\u6765\u3044\uff01', '\ub364\ubcbc!'],
      ['Favors a heavy closer. Save your block for beat two.', '\u6536\u62db\u504f\u7231\u91cd\u51fb\uff0c\u683c\u6321\u53ef\u4ee5\u7559\u5230\u7b2c\u4e8c\u62cd\u3002', '\u7de0\u3081\u306b\u5f37\u6253\u3092\u72d9\u3046\u3002\u30ac\u30fc\u30c9\u306f2\u679a\u76ee\u306b\u6e29\u5b58\u3002', '\uac15\ud55c \ub9c8\ubb34\ub9ac\ub97c \ub178\ub824\uc694. \ubc29\uc5b4\ub97c \ub450 \ubc88\uc9f8 \uc218\uc5d0 \uc544\uaef4 \ub450\uc138\uc694.']
    ],
    stars: [
      ['Stars are mine!', '\u661f\u661f\u5f52\u6211\uff01', '\u661f\u306f\u3082\u3089\u3046\uff01', '\ubcc4\uc740 \ub0b4 \uac70\uc57c!'],
      ['Chases stars. Stealing the camera slows the race.', '\u504f\u7231\u8ffd\u661f\u3002\u62a2\u8d70\u955c\u5934\uff0c\u62d6\u6162\u5f97\u661f\u901f\u5ea6\u3002', '\u30b9\u30bf\u30fc\u72d9\u3044\u3002\u30ab\u30e1\u30e9\u3092\u596a\u3063\u3066\u5f97\u70b9\u3092\u6291\u3048\u3088\u3046\u3002', '\ubcc4\uc744 \ub178\ub824\uc694. \uce74\uba54\ub77c\ub97c \ube7c\uc557\uc544 \ub4dd\uc810\uc744 \ub9c9\uc73c\uc138\uc694.']
    ],
    steal: [
      ['My close-up!', '\u955c\u5934\u7ed9\u6211\uff01', '\u6620\u305b\uff01', '\ub0a0 \ucc0d\uc5b4!'],
      ['Favors a Hit to grab the camera on beat one.', '\u504f\u7231\u653b\u51fb\u8d77\u624b\uff0c\u62a2\u5148\u593a\u955c\u3002', '\u521d\u624b\u306e\u653b\u6483\u3067\u30ab\u30e1\u30e9\u3092\u72d9\u3046\u3002', '\uccab \uc218\uc5d0 \uacf5\uaca9\ud574 \uce74\uba54\ub77c\ub97c \ub178\ub824\uc694.']
    ],
    combo: [
      ['Count to two!', '\u6570\u5230\u4e8c\uff01', '\u4e8c\u624b\u3067\u6c7a\u3081\u308b\uff01', '\ub450 \uc218\uba74 \ub3fc!'],
      ['Favors combos. Expect a different type on beat two.', '\u504f\u7231\u8fde\u62db\uff0c\u7b2c\u4e8c\u62cd\u53ef\u80fd\u6362\u724c\u578b\u3002', '\u30b3\u30f3\u30dc\u72d9\u3044\u30022\u679a\u76ee\u306f\u5225\u30bf\u30a4\u30d7\u306b\u6ce8\u610f\u3002', '\ucf64\ubcf4\ub97c \ub178\ub824\uc694. \ub450 \ubc88\uc9f8 \uc218\ub294 \ub2e4\ub978 \uc720\ud615\uc77c \uc218 \uc788\uc5b4\uc694.']
    ],
    rage: [
      ['Weapons hot!', '\u706b\u529b\u5168\u5f00\uff01', '\u5168\u7832\u8d77\u52d5\uff01', '\ud654\ub825 \uc804\uac1c!'],
      ['Favors back-to-back hits. Keep a guard ready.', '\u504f\u7231\u8fde\u7eed\u653b\u51fb\uff0c\u7559\u597d\u683c\u6321\u3002', '\u9023\u7d9a\u653b\u6483\u3092\u597d\u3080\u3002\u30ac\u30fc\u30c9\u3092\u7528\u610f\u3057\u3088\u3046\u3002', '\uc5f0\uc18d \uacf5\uaca9\uc744 \uc88b\uc544\ud574\uc694. \ubc29\uc5b4\ub97c \uc900\ube44\ud558\uc138\uc694.']
    ]
  };

  // The hero controls the voice even if a rematch moves them to a new seat.
  const lines = [
    [
      ['Smell blood?', '\u95fb\u5230\u8840\u5473\u6ca1\uff1f', '\u8840\u306e\u306b\u304a\u3044\uff1f', '\ud53c \ub0c4\uc0c8 \ub098\uc9c0?'],
      ['Crunch!', '\u560e\u5623\u8106\uff01', '\u30ac\u30d6\u30c3\uff01', '\uc640\uc0ad!'],
      ['Tough hide!', '\u76ae\u591f\u539a\u5427\uff01', '\u786c\u3044\u3060\u308d\uff01', '\ub2e8\ub2e8\ud558\uc9c0!'],
      ['Bite back!', '\u54ac\u56de\u6765\u554a\uff01', '\u565b\u307f\u8fd4\u305b\uff01', '\ubb3c\uc5b4 \ubd10!']
    ],
    [
      ['Bow to me!', '\u5411\u6211\u4f4e\u5934\uff01', '\u3072\u308c\u4f0f\u305b\uff01', '\ubb34\ub98e \uafc7\uc5b4!'],
      ['Stay down!', '\u8db4\u4e0b\u5427\uff01', '\u5bdd\u3066\u3044\u308d\uff01', '\uc5ce\ub4dc\ub824!'],
      ['Mane intact!', '\u9b03\u6bdb\u90fd\u6ca1\u4e71\uff01', '\u305f\u3066\u304c\u307f\u7121\u50b7\uff01', '\uac08\uae30\ub3c4 \uba40\uca61\ud574!'],
      ['Face the king!', '\u76f4\u9762\u72ee\u738b\uff01', '\u738b\u306b\u6311\u3080\u304b\uff01', '\uc655\uc744 \ub611\ubc14\ub85c \ubd10!']
    ],
    [
      ['Pick an arm!', '\u9009\u6761\u89e6\u624b\u5427\uff01', '\u3069\u306e\u8155\u304c\u3044\u3044\uff1f', '\uc5b4\ub290 \ud314\ub85c \ud560\uae4c?'],
      ['Ink splat!', '\u55b7\u4f60\u4e00\u8138\uff01', '\u30b9\u30df\u307e\u307f\u308c\uff01', '\uba39\ubb3c \uc138\ub840!'],
      ['Nice miss!', '\u6253\u504f\u5566\uff01', '\u306f\u305a\u308c\uff01', '\ube57\ub098\uac14\uc9c0!'],
      ['Eyes up here!', '\u770b\u8fd9\u8fb9\uff01', '\u3053\u3063\u3061\u3060\u3088\uff01', '\uc5ec\uae38 \ubd10!']
    ],
    [
      ['See my tail?', '\u770b\u89c1\u5c3e\u5df4\u6ca1\uff1f', '\u3057\u3063\u307d\u898b\u3048\u305f\uff1f', '\uaf2c\ub9ac \ubcf4\uc600\uc5b4?'],
      ['Starstruck!', '\u773c\u5192\u91d1\u661f\u5427\uff01', '\u661f\u304c\u898b\u3048\u305f\uff1f', '\ubcc4\uc774 \ubcf4\uc774\uc9c0?'],
      ['A mirage!', '\u90a3\u662f\u5e7b\u5f71\uff01', '\u6b8b\u50cf\u3060\u3088\uff01', '\uc794\uc0c1\uc774\uc57c!'],
      ['Catch a comet!', '\u8ffd\u5f97\u4e0a\u5f57\u661f\uff1f', '\u5f57\u661f\u3092\u8ffd\u3048\uff01', '\ud61c\uc131\uc744 \uc7a1\uc544 \ubd10!']
    ],
    [
      ['Calibrating\u2026', '\u6821\u51c6\u4e2d\u2026', '\u7167\u6e96\u88dc\u6b63\u4e2d\u2026', '\uc870\uc900 \uc911\u2026'],
      ['Direct hit!', '\u6b63\u4e2d\u76ee\u6807\uff01', '\u76f4\u6483\uff01', '\uc9c1\uaca9!'],
      ['Armor holds!', '\u88c5\u7532\u5b8c\u597d\uff01', '\u88c5\u7532\u5065\u5728\uff01', '\uc7a5\uac11 \uc774\uc0c1 \ubb34!'],
      ['Target locked!', '\u5df2\u9501\u5b9a\uff01', '\u6a19\u7684\u6355\u6349\uff01', '\ud45c\uc801 \uace0\uc815!']
    ], [
      ['Ding ding!', '\u94c3\u54cd\u5f00\u6253\uff01','\u30b4\u30f3\u30b0\u3060\uff01','\ub561\ub561!'],
      ['Lights out!', '\u65ad\u7535\u4e86\u5427\uff01','\u6d88\u706f\uff01','\ubd88 \uaebc!'],
      ['Good footwork!', '\u770b\u6211\u95ea\u6b65\uff01','\u30b9\u30c6\u30c3\u30d7\u3060\uff01','\uc2a4\ud15d \ubd10!'],
      ['Gloves up!', '\u4e3e\u8d77\u62f3\u5957\uff01','\u69cb\u3048\u308d\uff01','\uc8fc\uba39 \uc62c\ub824!']
    ], [
      ['Hear the rumble?', '\u542c\u5230\u5ca9\u6d46\u4e86\u5417\uff1f','\u5730\u9cf4\u308a\u304c\u805e\u3053\u3048\u308b\u304b\uff1f','\ub545\uc774 \uc6b8\ub9ac\uc9c0?'],
      ['Burn!', '\u70e7\u8d77\u6765\uff01','\u71c3\u3048\u308d\uff01','\ud0c0\uc62c\ub77c!'],
      ['Solid rock!', '\u786c\u5982\u78d0\u77f3\uff01','\u5ca9\u306e\u3054\u3068\u3057\uff01','\ubc14\uc704\ucc98\ub7fc!'],
      ['Feeling the heat?', '\u70ed\u4e0d\u70ed\uff1f','\u71b1\u3044\u304b\uff1f','\ub728\uac81\uc9c0?']
    ]
  ];

  function tell(state, seat) {
    const kind = intent(state, seat);
    if (!kind) return null;
    if (kind==='claim') return {kind,text:Mic.retort(state,seat),hint:Mic.info(state.mic.id).goal};
    const [title, hint] = tells[kind];
    const lang = language();
    const memory = globalThis.Mic?.recall?.(state,seat);
    return { kind, text: (title ?? payback[state.crew[seat]])[lang], hint: memory ? memory+' '+hint[lang] : hint[lang] };
  }

  function taunt(state, seat, reason) {
    if (!state.adaptive || !lines[state.crew[seat]]) return '';
    if (seat && (reason==='idle' || reason==='tap')) {
      const kind = intent(state,seat);
      if (kind==='claim') return Mic.retort(state,seat);
      if (kind==='expectHit' || kind==='expectShow') return tells[kind][0][language()];
      const past = globalThis.Mic?.recall?.(state,seat);
      if (past) return past;
      if (kind==='grudge') return payback[state.crew[seat]][language()];
    }
    const line = ['idle', 'hit', 'guard', 'tap'].indexOf(reason);
    return line < 0 ? '' : lines[state.crew[seat]][line][language()];
  }

  return Object.freeze({ begin, next, rank, choose, canBluff, bluff, finish, tell, taunt });
})();
