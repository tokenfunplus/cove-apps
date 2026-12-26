(() => {
  'use strict';

  const roster = [
    ['shark', 'opens with a hit and heals on the attack'],
    ['fire lion', 'plays for knockouts'],
    ['crafty octopus', 'plays for stars'],
    ['cosmic fox', 'mixes card types for a stronger closer'],
    ['robot boss', 'presses the attack on both beats'],
    ['electric boxing bat', 'throws back-to-back punches'],
    ['lava snapping turtle', 'guards the opener and attacks on the closer']
  ];

  function fighter(state, i) {
    const id = state.crew?.[i] ?? i;
    const [animal, style] = roster[id];
    const name = (state.crew && globalThis.Circuit?.names?.[id]) || state.players[i].name;
    return { name, animal, style };
  }

  // Give small models four complete legal plays, including any guard commitment.
  function choices(state, i) {
    const rank = state.adaptive ? Adaptive.rank : Roar.rank;
    return rank(state, i).slice(0, 4);
  }

  function describe(state, i, pair) {
    const moves = pair.map(n => state.players[i].hand[n]);
    return moves.map((id, step) => {
      const boosted = step === 1 && Roar.combo(...moves);
      if (!state.circuit) {
        const card = Roar.cards[id];
        return boosted ? card.text.replace(/\d+/, String(card[card.stat] + 1)) : card.text;
      }
      const { hit, block, heal, stars, conditional } = Circuit.forecast(state, i, id, boosted, step);
      const stats = [hit && 'Hit ' + hit, block && 'Block ' + block, heal && 'Heal ' + heal,
        stars && 'Stars ' + stars].filter(Boolean).join(' + ');
      if (!conditional) return stats;
      const {stat,amount,pack}=conditional;
      const when=pack===2 ? 'off camera' : 'at 6 HP or less';
      return stats + ' (+' + amount + ' ' + stat + ' if ' + when + ' after the opener)';
    }).join(' then ');
  }

  function objective(state) {
    if (state.doom) {
      const goal = Circuit.goal(state);
      return [goal.name + '. Stop ' + fighter(state,0).name + ' from meeting this goal. ' + goal.text,
        'Progress ' + goal.progress + '/' + goal.target + '. Knock out the hero or outlast the clock. Stars do not win.',
        'All card bonuses already included.', state.city===4 && 'Blocking an eruption reflects the blocked damage onto Caldera.',
        Apocalypse.warning(state)].filter(Boolean).join(' ');
    }
    if (state.stop === 0) {
      return `Harbor Rescue. Knock out ${fighter(state, 0).name} or survive and prevent three rescues through round 4. Rescues ${state.rescues}/3. Each beat the hero blocks damage or recovers HP with a card saves one boat. Stars do not win.`;
    }
    if (state.stop === 2) {
      return `Final Relay. Knock out ${fighter(state, 0).name} or avoid a simultaneous double knockout through round 6. A lone defeated rival revives at 2 HP. Stars do not win.`;
    }
    return (state.stop === 1 ? 'Sky Tower. ' : '') +
      'Win at 12 stars, last alive, or most stars after round ' + (state.stop === 1 ? '4' : '8') + '. HP breaks ties.';
  }

  function prompt(state, seats, options) {
    const { players, air, round } = state;
    const scores = players.map(({ hp, stars }, i) => {
      const { name } = fighter(state, i);
      const pack = state.packs?.[i]==null ? null : Packs.sets[state.packs[i]];
      const kit = pack ? ', ' + pack.name + ' pack (' + pack.trigger + ')' : '';
      return hp ? `${name} ${hp} HP, ${stars} stars${i === air ? ', On Air' : ''}${kit}` : name + ' is out';
    });
    const moves = seats.map(i => {
      const { name, style } = fighter(state, i);
      const kind = state.adaptive && Adaptive.tell(state, i)?.kind;
      const tactic = {
        bluff: 'expects a Hit and guards first if possible',
        read: 'saw two Hit openers and guards first if possible',
        grudge: 'seeks payback with a hard first hit',
        counter: 'plays for knockouts and sets up a heavy closer',
        stars: 'plays for stars and steals the spotlight',
        steal: 'tries to seize the camera on beat one',
        expectHit: 'saw two Hit closers and favors a late block',
        expectShow: 'saw two Show closers and favors a closing hit',
        claim: style + ' and tries to foil the public boast'
      }[kind] ?? style;
      const plays = options[i].map((pair, n) => `${n + 1}. ${describe(state, i, pair)}`);
      return [`${name} (${tactic})`, ...plays].join('\n');
    });
    const order = seats.map(i => fighter(state, i).name).join(' then ');
    return [
      'Play ROARCAST. Pick one move for each rival below to maximize its own chance to win.',
      'All monsters play the first card together, then the second. Bonuses are already included.',
      state.pack!=null && 'Pack traits apply only to pack cards. Bonuses marked "if" depend on the board after card one.',
      'On Air hits all others. Others hit On Air. Block applies per hit. The biggest unblocked hit steals On Air.',
      state.circuit ? (state.event === 1 ? 'On Air gains 1 star only after the second card.' : 'On Air gains 1 star after each card.')
        : 'On Air gains 1 star after each card. Max 12 HP. Win at 12 stars, last alive, or most stars after round 8.',
      state.circuit && 'Heal before hits, max 12 HP. ' + objective(state),
      state.event === 0 && 'High Tide heals the camera holder by 1 before card two.' +
        (state.stop === 0 ? ' This does not count as a rescue.' : ''),
      state.event === 2 && 'Meteor Shower adds 1 to combo attacks, already counted.',
      !state.doom && state.stop === 2 && (state.bossPhase === 2 ? 'Overdrive is powered up. Its extra Hit damage is already counted.'
        : 'Once Overdrive drops to 6 HP or less, its next attacks deal 1 extra damage.'),
      `Round ${round}. ${scores.join('. ')}.`,
      globalThis.Mic?.publicClaim(state),
      ...moves,
      seats.length === 1
        ? `Choose one move for ${order}. Return exactly one digit (1, 2, 3, or 4). No explanation.`
        : `Reply with only a JSON array of 2 move numbers from 1 to 4 in this order: ${order}. No explanation.`
    ].filter(Boolean).join('\n');
  }

  function readChoices(answer, count) {
    const invalid = new Error('The local model returned an invalid move.');
    if (typeof answer !== 'string' || answer.length > 256) throw invalid;
    const text = answer.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
    let picks;
    try {
      picks = JSON.parse(text);
    } catch {
      throw invalid;
    }
    if (count === 1 && !Array.isArray(picks)) picks = [picks];
    if (!Array.isArray(picks) || picks.length !== count) throw invalid;
    // Some local models put each seat's single move in its own array.
    if (picks.every(pick => Array.isArray(pick) && pick.length === 1)) picks = picks.flat();
    if (!picks.every(value =>
      (typeof value === 'number' || typeof value === 'string') && /^[1-4]$/.test(value)
    )) throw invalid;
    return picks;
  }

  async function plan(cove, state) {
    if (!cove?.supports?.('ai.generateLocal') || typeof cove.ai?.generateLocal !== 'function') {
      throw new Error('Open Roarcast in Cove with on-device generation available.');
    }
    const seats = [1, 2].filter(i => state.players[i].hp > 0);
    if (state.result || !seats.length) throw new Error('This match is over.');
    const options = [null, null, null];
    for (const i of seats) options[i] = choices(state, i);
    const answer = await cove.ai.generateLocal(prompt(state, seats, options));
    const picks = readChoices(answer, seats.length);
    const plans = [null, null, null];
    seats.forEach((seat, n) => { plans[seat] = options[seat][picks[n] - 1]; });
    return plans;
  }

  // A role can have its own model in Cove. Never omit the role on failure:
  // the unqualified generate method would use a different target.
  const busy = new WeakSet();
  function generate(cove, role, text, alive, timeout) {
    const ai = cove?.ai;
    if (!alive() || !ai?.generate || busy.has(ai) || !cove.supports?.('ai.generate') ||
        typeof role !== 'string' || !/^[a-z][a-z0-9-]{0,63}$/.test(role) ||
        !cove.ui?.getContext?.()?.modelRoles?.includes(role)) return '';
    busy.add(ai);
    return new Promise(resolve => {
      let stopped = false, replied = false, cancelled = false;
      const deadline = setTimeout(stop, timeout);
      const watch = setInterval(() => { if (!alive()) stop(); }, 80);
      function finish(value) {
        clearInterval(watch);
        clearTimeout(deadline);
        resolve(value);
      }
      function stop() {
        if (stopped) return;
        stopped = true;
        const release = () => {
          cancelled = true;
          if (replied) busy.delete(ai);
        };
        try { Promise.resolve(ai.cancel?.()).then(release, release); } catch { release(); }
        finish('');
      }
      function settled(answer) {
        // Cancellation is scoped to the App. Both requests must settle before
        // another role can start, even if we already returned the fallback.
        replied = true;
        if (!stopped || cancelled) busy.delete(ai);
        if (!stopped) finish(alive() ? answer : '');
      }
      try {
        Promise.resolve(ai.generate(text, {role})).then(settled, () => settled(''));
      } catch { settled(''); }
    });
  }

  async function cast(cove, state, ids, alive = () => true, onSeat = () => {}) {
    const plans = [null, null, null], fallback = [];
    if (state.result) return {plans, fallback};
    for (const i of [1, 2]) {
      if (!alive()) break;
      if (!state.players[i].hp) continue;
      onSeat(i);
      if (!alive()) break;
      const options = choices(state, i);
      const { name, animal } = fighter(state, i);
      const character = `You are ${name}, the ${animal}.` + (state.circuit ? '' : i === 1
        ? ' Press for a knockout and survive the counterattack.' : ' Steal the spotlight and build a star lead.');
      const request = character + '\n' + prompt(state, [i], {[i]: options});
      try {
        const answer = await generate(cove, ids?.[i-1], request, alive, 15000);
        if (!alive()) break;
        plans[i] = options[readChoices(answer, 1)[0] - 1];
      } catch {
        if (!alive()) break;
        plans[i] = options[0];
        fallback.push(i);
      }
    }
    return {plans, fallback};
  }

  const languages = {
    en: ['English', 48, /[a-z]/i],
    zh: ['Simplified Chinese', 18, /\p{Script=Han}/u],
    ja: ['Japanese', 22, /[\p{Script=Hiragana}\p{Script=Katakana}]/u],
    ko: ['Korean', 26, /\p{Script=Hangul}/u]
  };

  function reaction(text, lang) {
    if (typeof text !== 'string' || text.length > 128) return '';
    const line = text.trim();
    const [,limit,script] = languages[lang];
    if (line.length > limit || !script.test(line)) return '';
    // Only a short spoken reaction. Scores and damage numbers belong to the
    // game, so reject numeric claims, links, markup, labels and control text.
    if (!/^[\p{L}\p{M} ,!?'\u2019.\u3001\u3002\uff0c\uff01\uff1f\u2026\u30fc-]+$/u.test(line) ||
        /[a-z]\.[a-z]|\b(?:HP|points?|stars?|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|hundred)\b/i.test(line) ||
        /[\u96f6\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341\u767e\u5343]|\u4e00[\u70b9\u661f\u5206]/u
          .test(line.replaceAll('\u58a8\u516b\u722a', ''))) return '';
    return line;
  }

  async function comment(cove, b, before, role, lang, alive = () => true) {
    if (!role || !Object.hasOwn(languages, lang) || !alive()) return '';
    try {
      const [language,limit] = languages[lang];
      // Project only the revealed beat. Even the first beat's state can hold
      // the human's remaining hand, which must never become part of the prompt.
      const rosterState = b.state.crew ? b.state : before;
      const names = b.cards.map((_, i) => {
        const { name, animal } = fighter(rosterState, i);
        const label = rosterState.circuit ? animal : ['shark', 'lion', 'octopus'][i];
        return globalThis.L10n?.lang === lang ? L10n.t(name) + ' (' + label + ')' : label;
      });
      const facts = [];
      b.cards.forEach((id, i) => {
        if (!id) return;
        const events = [Roar.cards[id].name];
        if (b.combo[i]) events.push('combo');
        if (b.healed[i]) events.push('healed');
        if (b.blocked[i]) events.push('blocked');
        if (b.damage[i]) events.push('took a hit');
        if (b.reboot?.[i]) events.push('rebooted');
        else if (!b.state.players[i].hp) events.push('knocked out');
        else if (b.state.air === i) events.push(before.air === i ? 'held the spotlight' : 'stole the spotlight');
        facts.push(names[i] + ': ' + events.join(', '));
      });
      if (!facts.length) return '';
      const request = [
        'You are a ringside announcer for ROARCAST. React to one event just revealed, like an excited sports fan.',
        ...facts,
        'Reply only with one punchy exclamation in ' + language + ', at most ' + limit + ' characters.',
        'No numbers, scores, predictions, extra events, quotes, labels or formatting.'
      ].join('\n');
      const text = await generate(cove, role, request, alive, 4000);
      return alive() ? reaction(text, lang) : '';
    } catch { return ''; }
  }

  globalThis.Rival = { plan, cast, comment };
})();
