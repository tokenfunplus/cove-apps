(() => {
  'use strict';

  const names = ['Riptide', 'King Kelvin', 'Octoflux'];
  const seats = [0, 1, 2];
  const maxHP = 12;
  const goal = 12;
  const limit = 8;

  function card(name, text, effects) {
    const stat = Object.keys(effects)[0];
    return {
      name, text, stat, type: effects.hit ? 'hit' : 'show',
      bonus: '+1 ' + (stat === 'stars' ? 'star' : stat),
      hit: 0, block: 0, heal: 0, stars: 0, ...effects
    };
  }

  const cards = {
    slam:   card('Mega Slam',   'Hit 3',               { hit: 3 }),
    shield: card('Force Field', 'Block 3 per hit',     { block: 3 }),
    hype:   card('Hype Train',  'Gain 2 stars',        { stars: 2 }),
    blast:  card('Shock Wave',  'Hit 2 · +1 star',     { hit: 2, stars: 1 }),
    snack:  card('Power Snack', 'Heal 3 HP',           { heal: 3 }),
    rush:   card('Flash Rush',  'Hit 2 · Block 1',     { hit: 2, block: 1 }),
    drain:  card('Fang Club',   'Hit 2 · Heal 1',      { hit: 2, heal: 1 }),
    pose:   card('Power Pose',  'Block 2 · +1 star',   { block: 2, stars: 1 })
  };
  const deck = Object.freeze(Object.keys(cards));
  const combo = (a, b) => Boolean(cards[a] && cards[b] && cards[a].type !== cards[b].type);

  // Independent streams keep the deal reproducible regardless of AI calls.
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function draw(count, rng, previous = [], source = deck) {
    const pool = source.filter(id => !previous.includes(id));
    return Array.from({ length: count }, () => pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  }

  function start(seed = Math.floor(Math.random() * 4294967296), balanced = false) {
    const rng = random(seed);
    function opening(i) {
      if (!balanced) return i === 0 ? deck.slice(0, 5) : draw(5, rng);
      // Keep at least two ways to attack and two ways to set up a combo.
      for (;;) {
        const hand = draw(5, rng);
        const hits = hand.filter(id => cards[id].hit).length;
        if (hits === 2 || hits === 3) return hand;
      }
    }
    const players = names.map((name, i) => ({
      name, hp: maxHP, stars: 0, hand: opening(i)
    }));
    return { seed, players, round: 1, air: 1, result: null, cutAvailable: true };
  }

  // This fixed deal is the match in the gameplay clip. Rivals still respond to
  // the current board, so a different play changes the rest of the encounter.
  function doubleKO() {
    return { ...start(2648), challenge: true };
  }

  function verdict(players, live, finale) {
    const tie = { winner: null, reason: 'draw' };
    if (live.length === 0) return tie;
    if (live.length === 1) return { winner: live[0], reason: 'knockout' };
    const ratings = live.some(i => players[i].stars >= goal);
    if (!ratings && !finale) return null;
    const compare = (a, b) => players[b].stars - players[a].stars || players[b].hp - players[a].hp;
    const [first, second] = [...live].sort(compare);
    if (compare(first, second) === 0) return tie;
    return { winner: first, reason: ratings ? 'ratings' : 'finale' };
  }

  function beat(state, moves, step) {
    const { players, air, round } = state;
    const ids = moves.map((pair, i) => players[i].hp ? pair[step] : null);
    const boosted = ids.map((id, i) => step === 1 && combo(moves[i]?.[0], id));
    const effects = ids.map((id, i) => {
      if (!id) return { hit: 0, block: 0, heal: 0, stars: 0 };
      if (state.circuit) return Circuit.effect(state, i, id, boosted[i], step);
      const card = cards[id];
      return boosted[i] ? { ...card, [card.stat]: card[card.stat] + 1 } : card;
    });

    // The camera stays put until all simultaneous attacks have landed.
    const hits = [0, 0, 0];
    const damage = [0, 0, 0];
    const blocked = [0, 0, 0];
    const tide = state.circuit && state.event === 0 && step === 1 ? air : -1;
    const healed = players.map((p, i) => p.hp ? Math.min(maxHP - p.hp, effects[i].heal + Number(tide === i)) : 0);
    for (const i of seats) {
      if (i === air || !players[i].hp) continue;
      const guard = Math.min(effects[i].hit, effects[air].block);
      blocked[air] += guard;
      hits[i] = effects[i].hit - guard;
      damage[air] += hits[i];
      blocked[i] = Math.min(effects[air].hit, effects[i].block);
      damage[i] = effects[air].hit - blocked[i];
    }
    // Eruptions are a separate incoming hit. Reflected damage is simultaneous
    // but can never count as a camera steal.
    const hazard = state.doom && step === 1 ? Apocalypse.eruption(state,effects[0].block) : null;
    if (hazard) {
      blocked[0] += hazard.reflected;
      damage[0] += hazard.eruption - hazard.reflected;
      damage[1] += hazard.reflected;
    }
    const next = players.map((p, i) => {
      damage[i] = Math.min(p.hp + healed[i], damage[i]);
      return { ...p, hp: p.hp + healed[i] - damage[i], stars: p.stars + effects[i].stars };
    });
    const live = seats.filter(i => next[i].hp > 0);
    const thieves = live.filter(i => hits[i] > 0);
    const priority = i => ((state.seatOrder?.[i] ?? i) + (round - 1) * 2 + step) % 3;
    thieves.sort((a, b) => hits[b] - hits[a] || next[a].stars - next[b].stars ||
      next[a].hp - next[b].hp || priority(a) - priority(b));
    const holder = thieves[0] ?? (next[air].hp ? air : live[0] ?? air);
    if (next[holder].hp && !(state.circuit && state.event === 1 && step === 0)) next[holder].stars++;
    const tower = state.circuit && !state.doom && state.stop === 1;
    let result = verdict(next, live, round === (tower ? 4 : limit) && step === 1);
    if (state.challenge) {
      if (!next[0].hp) result = { winner: null, reason: 'down' };
      else if (!next[1].hp && !next[2].hp) result = { winner: 0, reason: 'double' };
      else if (!next[1].hp || !next[2].hp) result = { winner: null, reason: 'split' };
      else if (round === 3 && step === 1) result = { winner: null, reason: 'time' };
      else result = null;
    }
    const resolved = {
      cards: ids, combo: boosted, damage, blocked, healed,
      state: { ...state, players: next, air: holder, result }
    };
    if (hazard) Object.assign(resolved,hazard);
    if (state.doom) Apocalypse.resolve(resolved, step, air, hits);
    else if (state.circuit && state.stop != null) Circuit.resolve(resolved, step, tide === 0);
    return resolved;
  }

  function openRound(state, plans) {
    if (state.result) throw new Error('This match is over.');
    const slots = state.players.map(({ hp, hand }, i) => {
      if (!hp) return null;
      const pair = plans?.[i];
      const valid = index => Number.isInteger(index) && index >= 0 && index < hand.length;
      if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1] ||
          !valid(pair[0]) || !valid(pair[1])) {
        throw new Error('Pick two different cards from each active hand.');
      }
      return [...pair];
    });
    const openers = slots.map((pair, i) => pair && [state.players[i].hand[pair[0]]]);
    return { slots, first: beat(state, openers, 0) };
  }

  // This display snapshot contains no rival hands, deal seed or second beat.
  // Resolve from the original board and locked plans, even after a Wild Cut.
  function preview(state, plans) {
    const { first } = openRound(state, plans);
    const { round, air, result, cutAvailable } = first.state;
    const players = first.state.players.map(({ name, hp, stars, hand }, i) =>
      i === 0 ? { name, hp, stars, hand: [...hand] } : { name, hp, stars }
    );
    const context = state.circuit ? Circuit.context(first.state) : {};
    if (!state.circuit && state.crew) context.crew = state.crew.slice();
    return { ...first, state: { round, air, result, cutAvailable, players, ...context } };
  }

  function play(state, plans, { cut } = {}) {
    const { slots, first } = openRound(state, plans);
    if (cut !== undefined) {
      if (!state.cutAvailable || first.state.result || !first.state.players[0].hp) {
        throw new Error('Wild Cut is unavailable.');
      }
      if (!Number.isInteger(cut) || cut < 0 || cut >= state.players[0].hand.length || slots[0].includes(cut)) {
        throw new Error('Wild Cut needs an unselected card.');
      }
      slots[0][1] = cut;
    }
    function finish(beats) {
      const end = beats.at(-1).state;
      return { beats, state: end.circuit ? Circuit.retire(end, beats) : end };
    }
    if (first.state.result) return finish([first]);
    const moves = slots.map((pair, i) => pair && pair.map(index => state.players[i].hand[index]));
    const board = cut === undefined ? first.state : state.circuit
      ? { ...first.state, cutsLeft: state.cutsLeft - 1, cutAvailable: state.cutsLeft > 1 }
      : { ...first.state, cutAvailable: false };
    const second = beat(board, moves, 1);
    const beats = [first, second];
    if (second.state.result) return finish(beats);
    const rng = random(state.seed ^ Math.imul(state.round, 0x9e3779b9));
    const players = second.state.players.map((p, i) => {
      if (!p.hp) return state.circuit && p.hand.length === 6 ? { ...p, hand: p.hand.slice(0,5) } : p;
      const hand = [...p.hand];
      const pool = state.circuit ? Circuit.deck(state,i) : deck;
      const replacements = draw(2, rng, p.hand, pool);
      // A signature occupies a temporary sixth slot. Only refill normal cards.
      const used = state.circuit ? slots[i].filter(index => index < 5) : slots[i];
      used.forEach((index, j) => { hand[index] = replacements[j]; });
      if (state.circuit && used.length < 2) hand.pop();
      return { ...p, hand };
    });
    const next = { ...second.state, players, round: state.round + 1 };
    return { beats, state: state.circuit ? Circuit.deal(next) : next };
  }

  // Compare all ordered pairs against the same hypothetical rival plays.
  // Only the acting seat's hand is read. Each rival samples the full card pool.
  function rank(state, seat) {
    if (state.result || !state.players[seat].hp) return [];
    const { seed, round, air } = state;
    const players = state.players.map(({ hp, stars }) => ({ hp, stars }));
    const board = state.circuit ? { round, air, players, ...Circuit.context(state) } : { round, air, players };
    const hand = state.players[seat].hand;
    const rng = random(seed ^ Math.imul(3 * round + seat, 0x85ebca6b));
    const pools = seats.map(i => state.circuit ? Circuit.deck(state,i) : deck);
    const samples = Array.from({ length: 12 }, () => seats.map(i => {
      if (i === seat || !players[i].hp) return null;
      const pair = draw(2, rng, [], pools[i]);
      // Expect an early grab for the camera more often than a late hit.
      if (rng() < 0.7 && cards[pair[1]].hit) pair.reverse();
      return pair;
    }));
    // Kelvin sets up counterattacks. Octoflux wants to steal the first beat.
    const pressure = (state.crew?.[seat] ?? seat) === 1 ? 1.25 : 2.75;
    const options = [];
    for (const [a, opener] of hand.entries()) {
      for (const [b, closer] of hand.entries()) {
        if (a === b) continue;
        let score = 0;
        for (const moves of samples) {
          moves[seat] = [opener, closer];
          const first = beat(board, moves, 0).state;
          const end = first.result ? first : beat(first, moves, 1).state;
          score += end.doom ? Apocalypse.score(end, seat)
            : end.circuit && end.stop != null && end.stop !== 1
            ? Circuit.score(end, seat) : evaluate(end, seat);
        }
        score = score / samples.length + rng() * 6 + (cards[opener].hit ? pressure : 0);
        options.push({ score, pair: [a, b] });
      }
    }
    return options.sort((a, b) => b.score - a.score).map(option => option.pair);
  }

  const choose = (state, seat) => rank(state, seat)[0] ?? null;

  function evaluate({ players, air, result, crew }, seat) {
    const me = players[seat];
    // A decisive result must outweigh the largest nonterminal board score.
    if (result) return result.winner === seat ? 55 : result.winner === null ? 0 : -55;
    if (!me.hp) return -55;
    const hero = crew?.[seat] ?? seat;
    const attack = hero === 1 ? 1.3 : 1.05;
    const ratings = hero === 2 ? 1.5 : 1.4;
    let score = ratings * me.stars + me.hp + Math.min(5, me.hp) + (air === seat ? 0.8 : 0);
    for (const i of seats) {
      if (i === seat) continue;
      const p = players[i];
      if (p.hp) score -= attack * p.hp + 0.6 * p.stars + Math.max(0, p.stars - 8);
    }
    return score;
  }

  globalThis.Roar = { cards, deck, card, random, start, doubleKO, combo, rank, choose, preview, play };
})();
