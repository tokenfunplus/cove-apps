(() => {
  'use strict';

  // Give small models complete legal moves, with combo effects already counted.
  function describe(hand, [first, second]) {
    const a = hand[first], b = hand[second];
    const closer = Roar.cards[b];
    const effect = Roar.combo(a, b)
      ? closer.text.replace(/\d+/, String(closer[closer.stat] + 1))
      : closer.text;
    return Roar.cards[a].text + ' then ' + effect;
  }

  function prompt({ players, air, round }, seats, options) {
    const scores = players.map(({ name, hp, stars }, i) =>
      hp ? `${name} ${hp} HP, ${stars} stars${i === air ? ', On Air' : ''}` : name + ' is out'
    );
    const moves = seats.map(i => {
      const { name, hand } = players[i];
      const style = i === 1 ? 'plays for knockouts' : 'plays for stars';
      const choices = options[i].map((pair, n) => `${n + 1}. ${describe(hand, pair)}`);
      return [`${name} (${style})`, ...choices].join('\n');
    });
    const order = seats.map(i => players[i].name).join(' then ');
    return [
      'Play ROARCAST. Pick one move for each rival below to maximize its own chance to win.',
      'All monsters play the first card together, then the second. Bonuses are already included.',
      'On Air hits all others. Others hit On Air. Block applies per hit. The biggest unblocked hit steals On Air.',
      'On Air gains 1 star after each card. Max 12 HP. Win at 12 stars, last alive, or most stars after round 8.',
      `Round ${round}. ${scores.join('. ')}.`,
      ...moves,
      seats.length === 1
        ? `Choose one move for ${order}. Return exactly one digit (1, 2, 3, or 4). No explanation.`
        : `Reply with only a JSON array of 2 move numbers from 1 to 4 in this order: ${order}. No explanation.`
    ].join('\n');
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
    for (const i of seats) options[i] = Roar.rank(state, i).slice(0, 4);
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
      const options = Roar.rank(state, i).slice(0, 4);
      const character = i === 1
        ? 'You are King Kelvin, the fire lion. Press for a knockout and survive the counterattack.'
        : 'You are Octoflux, the crafty octopus. Steal the spotlight and build a star lead.';
      const request = character + '\n' + prompt(state, [i], {[i]: options});
      try {
        const answer = await generate(cove, ids?.[i-1], request, alive, 15000);
        if (!alive()) break;
        plans[i] = options[readChoices(answer, 1)[0] - 1];
      } catch {
        if (!alive()) break;
        plans[i] = Roar.choose(state, i);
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
      const names = ['shark', 'lion', 'octopus'].map((animal, i) =>
        globalThis.L10n?.lang === lang ? L10n.name(i) + ' (' + animal + ')' : animal);
      const facts = [];
      b.cards.forEach((id, i) => {
        if (!id) return;
        const events = [Roar.cards[id].name];
        if (b.combo[i]) events.push('combo');
        if (b.healed[i]) events.push('healed');
        if (b.blocked[i]) events.push('blocked');
        if (b.damage[i]) events.push('took a hit');
        if (!b.state.players[i].hp) events.push('knocked out');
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
