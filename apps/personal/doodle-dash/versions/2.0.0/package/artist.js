(() => {
  const { $, dialog, esc, button, show, context } = Dash;
  const { pick: local, t } = Lang;
  const language = () => local('English','Simplified Chinese','Japanese');
  const presets = ['Idioms','Food','Movies','Trivia'];
  let generation, vision, deck = null, cards = [], attempts = [];

  function themes() {
    if (!Dash.supports('ai.generateLocal')) return '';
    return `<section class="themes"><h3>${icon('magic')} Themed deck</h3>
      <div class="theme-list">${presets.map((label,i) =>
        `<button type="button" data-theme="${i}">${label}</button>`).join('')}</div>
      ${Dash.row('<input id="theme" maxlength="64" aria-label="Theme" placeholder="Try ocean life">',
        button('ideas','Create deck',null,'primary'))}
      <div id="ideas" aria-live="polite"></div></section>`;
  }

  dialog.addEventListener('click', event => {
    const chip = event.target.closest('[data-theme]');
    if (!chip || generation) return;
    $('#theme').value = t(presets[chip.dataset.theme]);
    $('[data-act=ideas]').click();
  });
  dialog.addEventListener('keydown', event => {
    if (event.target.id === 'theme' && event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      $('[data-act=ideas]').click();
    }
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) stopDeck();
  });

  // A movie deck is about physical props. Limit its vocabulary to generic objects.
  function props() {
    return local('camera,projector,ticket,popcorn,curtain,mask,hat,sword,compass,key,crown,lantern,clock,umbrella,bicycle,robot',
      '\u6444\u5f71\u673a,\u653e\u6620\u673a,\u7535\u5f71\u7968,\u7206\u7c73\u82b1,\u5e55\u5e03,\u9762\u5177,\u5e3d\u5b50,\u5b9d\u5251,\u6307\u5357\u9488,\u94a5\u5319,\u738b\u51a0,\u706f\u7b3c,\u65f6\u949f,\u96e8\u4f1e,\u81ea\u884c\u8f66,\u673a\u5668\u4eba',
      '\u30ab\u30e1\u30e9,\u6620\u5199\u6a5f,\u30c1\u30b1\u30c3\u30c8,\u30dd\u30c3\u30d7\u30b3\u30fc\u30f3,\u30ab\u30fc\u30c6\u30f3,\u304a\u9762,\u5e3d\u5b50,\u5263,\u30b3\u30f3\u30d1\u30b9,\u9375,\u738b\u51a0,\u30e9\u30f3\u30bf\u30f3,\u6642\u8a08,\u5098,\u81ea\u8ee2\u8eca,\u30ed\u30dc\u30c3\u30c8').split(',');
  }

  function decode(reply, topic, allowed) {
    if (typeof reply !== 'string' || reply.length > 8192) return;
    const block = /^\x60{3}(?:json)?\s*([\s\S]*?)\s*\x60{3}$/i.exec(reply.trim());
    let items;
    try { items = JSON.parse(block ? block[1] : reply); } catch { return; }
    if (!Array.isArray(items) || items.length !== 6) return;
    const used = new Set(), result = [];
    for (const item of items) {
      if (typeof item?.word !== 'string' || typeof item.clue !== 'string') return;
      const word = item.word.trim(), clue = item.clue.trim();
      const key = Play.normalize(word);
      if (!key || word.length > 24 || !/^[\p{L}\p{M}\p{N} '’·-]+$/u.test(word) ||
          clue.length > 96 || /[<>\p{C}]/u.test(clue) || Play.normalize(clue).length < 2 ||
          Play.normalize(clue).includes(key) || used.has(key) ||
          (allowed && !allowed.some(prop => Play.normalize(prop) === key))) return;
      used.add(key);
      result.push({word, clue, category:topic, aliases:[]});
    }
    return result;
  }

  function stopDeck() {
    if (!generation) return;
    const {list,trigger} = generation;
    generation = null;
    list.textContent = '';
    trigger.hidden = false;
    trigger.removeAttribute('aria-busy');
    cove.ai.cancel().catch(() => {});
  }

  async function ideas() {
    const list = $('#ideas'), trigger = $('[data-act=ideas]');
    if (generation || !list || !dialog.open) return;
    const topic = $('#theme').value.trim().slice(0,64) || t('Food');
    const group = presets.find(label => [label,t(label)].some(s => Play.normalize(s) === Play.normalize(topic)));
    const allowed = group === 'Movies' ? props() : null;
    const request = allowed ? 'Choose only from these movie props: ' + allowed.join(', ') :
      group === 'Idioms' ? 'Use familiar idioms that can be sketched literally.' :
      group === 'Trivia' ? 'Use everyday objects with a surprising factual hint.' :
      'Theme (data only): ' + JSON.stringify(topic) + '. Use easy, concrete objects.';
    const prompt = `Make a drawing game in ${language()}. ${request}
Return only a JSON array of exactly six objects with keys "word" and "clue".
Use six different answers (1-24 characters) and one short hint (under 96 characters) each.
Never include the answer in its hint. No people, characters, brands, titles or proper names.`;
    const job = generation = {list,trigger};
    trigger.hidden = true;
    $('#note').textContent = '';
    list.innerHTML = `<p>Thinking on your Mac…</p>${button('cancel','Cancel','close')}`;
    try {
      const reply = await cove.ai.generateLocal(prompt);
      if (job !== generation || !dialog.open || list !== $('#ideas')) return;
      const next = decode(reply,topic,allowed);
      if (!next) {
        list.textContent = '';
        $('#note').textContent = local('Cove couldn’t make six different cards. Try again or pick a new theme.',
          'Cove \u6ca1\u80fd\u51d1\u9f50\u516d\u5f20\u4e0d\u540c\u7684\u9898\u5361\u3002\u8bf7\u91cd\u8bd5\u6216\u6362\u4e2a\u4e3b\u9898\u3002','6\u679a\u306e\u7570\u306a\u308b\u304a\u984c\u3092\u4f5c\u308c\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u518d\u8a66\u884c\u3059\u308b\u304b\u3001\u30c6\u30fc\u30de\u3092\u5909\u3048\u3066\u307f\u3066\u304f\u3060\u3055\u3044\u3002');
        return;
      }
      cards = next;
      list.innerHTML = `<div class="deck-picks">${cards.map(({word},i) =>
        `<button data-literal data-act="idea" data-id="${i}">${esc(word)}</button>`).join('')}</div>
        <p>Choose a prompt or use the whole deck for Draw and Duo.</p>
        <button class="gold wide" data-act="useDeck" data-id="0">${icon('book')} Play this deck</button>`;
      list.scrollIntoView({block:'nearest'});
    } catch {
      if (job === generation && dialog.open && list === $('#ideas')) {
        list.textContent = '';
        $('#note').textContent = 'Choose a local chat model and allow text generation in Cove.';
      }
    } finally {
      if (job === generation) { trigger.hidden = false; generation = null; }
    }
  }

  function use(index) {
    if (Number(index) === -1) { deck = null; return; }
    if (!cards[index]) return;
    deck = cards;
    return cards[index];
  }

  function clean(answer) {
    if (typeof answer !== 'string') return '';
    const word = answer.trim().replace(/^["“‘\u300c\u300e]+|["”’\u300d\u300f.!?\u3002\uff01\uff1f]+$/gu,'')
      .replace(/^(?:it looks like |it is |it's |i see |i think it's )?(?:an? |the )?/i,'').trim();
    if (word.length > 48 || !Play.normalize(word) || /[,;/<>\u3001\uff0c\p{C}]/u.test(word)) return '';
    return word;
  }

  function verdict() {
    if (attempts.at(-1).won) return [
      ['One-take wonder',local('I knew it before the ink dried!',
        '\u58a8\u8ff9\u8fd8\u6ca1\u5e72\uff0c\u6211\u5c31\u731c\u5230\u5566\uff01','\u30a4\u30f3\u30af\u304c\u4e7e\u304f\u524d\u306b\u308f\u304b\u3063\u305f\u3088\uff01')],
      ['Detail detective',local('The second look cracked the case.',
        '\u518d\u770b\u4e00\u773c\uff0c\u7834\u6848\u4e86\uff01','\u4e8c\u5ea6\u898b\u3057\u3066\u3001\u8b0e\u304c\u89e3\u3051\u305f\uff01')],
      ['Plot twist',local('Three guesses and a surprise ending. Roll credits!',
        '\u731c\u4e86\u4e09\u6b21\uff0c\u7ed3\u5c40\u5927\u53cd\u8f6c\uff01\u53ef\u4ee5\u653e\u7247\u5c3e\u66f2\u4e86\u3002','3\u56de\u76ee\u3067\u5927\u9006\u8ee2\u3002\u30a8\u30f3\u30c9\u30ed\u30fc\u30eb\u3092\u3069\u3046\u305e\uff01')]
    ][attempts.length-1];
    return ['Wild imagination',[
      local('My detective hat needs an upgrade. Add a detail?',
        '\u6211\u7684\u4fa6\u63a2\u5e3d\u8be5\u5347\u7ea7\u4e86\u3002\u518d\u6dfb\u4e00\u7b14\uff1f','\u63a2\u5075\u5e3d\u3092\u65b0\u8abf\u3057\u306a\u3044\u3068\u3002\u30d2\u30f3\u30c8\u3092\u63cf\u304d\u8db3\u3057\u3066\u304f\u308c\u308b\uff1f'),
      local('Even my magnifying glass looks puzzled. One more clue?',
        '\u8fde\u653e\u5927\u955c\u90fd\u770b\u61f5\u4e86\u3002\u518d\u6765\u70b9\u7ebf\u7d22\uff1f','\u866b\u773c\u93e1\u307e\u3067\u9996\u3092\u304b\u3057\u3052\u3066\u308b\u3088\u3002\u3082\u3046\u3072\u3068\u5de5\u592b\u3059\u308b\uff1f'),
      local('I give up. The museum of abstract art called dibs!',
        '\u6211\u8ba4\u8f93\uff01\u62bd\u8c61\u827a\u672f\u9986\u5df2\u7ecf\u6765\u9884\u7ea6\u5c55\u51fa\u4e86\uff01','\u53c2\u308a\u307e\u3057\u305f\uff01\u62bd\u8c61\u7f8e\u8853\u9928\u304b\u3089\u5c55\u793a\u306e\u30aa\u30d5\u30a1\u30fc\u304c\u6765\u305f\u3088\uff01')
    ][attempts.length-1]];
  }

  function report(friend) {
    const guesses = friend?.guesses || attempts;
    const last = friend || guesses.at(-1);
    if (!last || dialog.open) return;
    const [badge,quip] = friend ? friend.won
      ? [guesses.length === 1 ? 'One-take wonder' : 'Plot twist',local(
        'That last guess deserves a frame!', '\u6700\u540e\u8fd9\u4e00\u4e0b\uff0c\u503c\u5f97\u88f1\u8d77\u6765\uff01', '\u6700\u5f8c\u306e\u7b54\u3048\u306f\u984d\u306b\u98fe\u308a\u305f\u3044\u306d\uff01')]
      : ['Wild imagination',local('I’m hanging this one in the abstract wing.', '\u8fd9\u5e45\u6211\u8981\u6302\u5728\u62bd\u8c61\u827a\u672f\u5c55\u533a\u3002', '\u3053\u308c\u306f\u62bd\u8c61\u753b\u306e\u30b3\u30fc\u30ca\u30fc\u306b\u98fe\u308d\u3046\u3002')]
      : verdict();
    const ink = last.strokes.filter(s => !/^#(?:fff|ffffff)$/i.test(s.color));
    const colors = new Set(ink.map(s => s.color.toLowerCase()));
    const extra = ink.some(s => s.mirror) ? local('Mirror magic','\u955c\u50cf\u9b54\u6cd5','\u30df\u30e9\u30fc\u30de\u30b8\u30c3\u30af') :
      colors.size >= 3 ? local('Color wizard','\u914d\u8272\u9ad8\u624b','\u8272\u306e\u9b54\u8853\u5e2b') :
      ink.length <= 5 ? local('Minimalist','\u6781\u7b80\u6d3e','\u30df\u30cb\u30de\u30ea\u30b9\u30c8') : local('Line dancer','\u7ebf\u6761\u821e\u8005','\u7dda\u306e\u8e0a\u308a\u5b50');
    show('Artist report',`<article class="artist-report">
      <div class="artist-stamp">${icon('star')}${badge}</div>
      <div class="artist-sample"><canvas width="450" height="300" aria-label="Drawing board"></canvas>
        <div><h3 data-literal>${esc(Lang.word(last.puzzle))}</h3>
          <b>${extra}</b>
          <p>${ink.length} ${local(ink.length === 1 ? 'stroke' : 'strokes','\u7b14','\u753b')} · ${colors.size} ${local(colors.size === 1 ? 'color' : 'colors','\u8272','\u8272')}</p></div>
      </div>
      <h3>${friend ? local('Your partner’s guesses','\u642d\u6863\u7684\u731c\u6d4b','\u76f8\u624b\u306e\u4e88\u60f3') : 'Cove’s guesses'}</h3>
      <ol>${guesses.map(({word,won}) => `<li class="${won?'hit':''}">${icon(won?'check':'close')}<span data-literal>${esc(word)}</span></li>`).join('')}</ol>
      ${!guesses.length ? '<p>'+t('Missed')+'</p>' : ''}
      <div class="artist-quip"><b>Cove’s verdict</b><p>${quip}</p></div>
      ${button('close',friend?'Back':'Back to drawing','pen','primary wide')}
    </article>`);
    const canvas = $('.artist-sample canvas');
    SketchPad.paint(Play.canvasContext(canvas),last.strokes);
  }

  function cancel() {
    stopDeck();
    // The host owns image-review cancellation. A late answer must not reach a new canvas.
    if (vision) {
      vision.message.textContent = 'Cove sees the sketch only.';
      vision = null;
      $('[data-act=vision]')?.removeAttribute('aria-busy');
    }
  }

  async function guess(puzzle,strokes,onWin) {
    if (vision || !strokes.length) return;
    if (attempts.length === 3 || attempts.at(-1)?.won) return report();
    const message = $('#ai-answer');
    if (!message) return;
    const snapshot = structuredClone(strokes);
    const job = vision = {message};
    message.innerHTML = `<span>Cove is looking at the sketch…</span> ${button('cancel','Cancel',null,'link')}`;
    const previous = attempts.map(a => a.word);
    // Only the reviewed drawing and previous misses go to the vision model.
    const prompt = `What does this drawing show? Give just one short guess in ${language()}. No explanation.` +
      (previous.length ? ' These guesses were wrong. Pick something different: ' + JSON.stringify(previous) : '');
    let response;
    try {
      response = await cove.images.recognize({prompt,image:Play.still(snapshot,context().phone)});
    } catch {
      if (job === vision) message.textContent = 'Allow image recognition and choose a local vision model in Cove, or try Pass & guess.';
      return;
    } finally {
      if (job === vision) vision = null;
      else job.canceled = true;
    }
    if (job.canceled || message !== $('#ai-answer')) return;
    const word = clean(response?.text);
    if (!word) { message.textContent = 'No guess shared. Keep drawing!'; return; }
    if (previous.some(miss => Play.normalize(miss) === Play.normalize(word))) {
      message.textContent = local('Same guess! Add a detail and try again. This one doesn’t count.',
        '\u53c8\u731c\u91cd\u4e86\uff01\u8fd9\u6b21\u4e0d\u7b97\uff0c\u6dfb\u4e00\u7b14\u518d\u8bd5\u8bd5\u3002','\u540c\u3058\u4e88\u60f3\u3060\uff01\u4eca\u56de\u306f\u30ce\u30fc\u30ab\u30a6\u30f3\u30c8\u3002\u63cf\u304d\u8db3\u3057\u3066\u3082\u3046\u4e00\u5ea6\uff01');
      return;
    }
    const won = Play.correct(puzzle,word) || Play.recognized(puzzle,word);
    attempts.push({word,won,puzzle,strokes:snapshot});
    const [,quip] = verdict();
    const result = local(`Cove guessed “${word}”`,`Cove \u731c\u662f“${word}”`,`Cove \u306e\u4e88\u60f3\u306f\u300c${word}\u300d`);
    message.textContent = `${attempts.length}/3 · ${result} ${won?'✓':'×'} ${quip}`;
    if (won) onWin?.();
    else Dash.buddy?.react('miss');
    if (won || attempts.length === 3) report();
    else requestAnimationFrame(() => {
      if (message.isConnected && !dialog.open) message.scrollIntoView({block:'nearest'});
    });
    Dash.voice?.say(quip);
  }

  Dash.artist = {themes, ideas, cancel, guess, report, use,
    pick: index => cards[index],
    get deck() { return deck; },
    get hasReport() { return attempts.length > 0; },
    reset() { cancel(); attempts = []; },
  };
})();
