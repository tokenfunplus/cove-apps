(() => {
  const $ = selector => document.querySelector(selector);
  const game = $('#game'), dialog = $('dialog');
  const store = globalThis.cove && new DashStore(cove);
  const context = () => globalThis.cove?.ui.getContext() || {};
  const supports = name => !!globalThis.cove?.supports?.(name);
  const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const button = (act, label, symbol, style = '') =>
    `<button type="button" data-act="${act}" class="${style}">${symbol ? icon(symbol) : ''}${label}</button>`;
  const tool = (act, title, symbol) =>
    `<button type="button" data-act="${act}" title="${title}" aria-label="${title}">${icon(symbol)}</button>`;
  const row = (...items) => `<div class="row">${items.join('')}</div>`;
  const card = content => `<section class="card"><div class="buddy" aria-hidden="true"></div>${content}</section>`;
  const stats = (score, streak) => `<div class="stats">
    <div>${icon('star')}<span>Score <b>${score}</b></span></div>
    <div>${icon('fire')}<span>Streak <b>${streak}</b></span></div></div>`;
  const tab = (symbol, text) => `<span class="tag">${icon(symbol)}${esc(text)}</span>`;
  const book = (bar, foot, side) => `<div class="pad">
    <div class="rings" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
    <div class="bar">${bar}</div>
    <div class="paper"><canvas width="1350" height="900" aria-label="Drawing board"></canvas>
      <div class="light" hidden></div><div class="overlay" hidden></div>
    </div>
    <div class="foot">${foot}</div>
    </div><aside>${side}</aside>`;
  const hud = (round, total, score, seconds) =>
    `<span class="round">Round ${round}<small> / ${total}</small></span>
      <span class="mobile-score">${icon('star')}${score}</span>
      <div class="meter"><div></div></div><span id="time">${icon('timer')}<b>${seconds}s</b></span>`;
  function clock(left, max) {
    $('#time b').textContent = Math.ceil(left) + 's';
    $('.meter div').style.width = (left / max) * 100 + '%';
    if (left <= 5 && !$('.bar').classList.contains('hurry') && !$('.result')) {
      Dash.buddy?.react('panic');
      if (left > 0) Dash.voice?.say(Lang.t('Five seconds!'));
    }
    $('.bar').classList.toggle('hurry', left <= 5);
  }
  function slots(word, hints) {
    const letters = Array.from(Lang.word({word}));
    const long = letters.length > 10;
    return `<div class="slots${long ? ' small' : ''}">${letters.map((c,i) => {
      const hidden = /[\p{L}\p{N}]/u.test(c);
      const show = hints >= 2 && (i === 0 || (i % 3 === 0 && i < letters.length - 1));
      return hidden ? `<i>${show ? esc(c.toUpperCase()) : ''}</i>` : `<span>${esc(c)}</span>`;
    }).join('')}</div>`;
  }
  const form = (word, hints, message = '', skip = 'Skip') => card(`
    <h2>What is it?</h2>
    ${slots(word, hints)}
    <p id="feedback" aria-live="polite">${esc(message)}</p>
    <div id="answer" role="group" aria-label="Guess a word">
      <input id="guess" aria-label="Your guess" placeholder="Type your guess…" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="48" enterkeyhint="send">
      <button data-act="send" class="primary" aria-label="Submit guess">${icon('enter')}</button>
    </div>
    ${row(button('hint','Hint','hint','gold'), button('skip',skip,'skip'))}`);
  function clue(puzzle, hints) {
    if (hints === 1) return puzzle.clue || `Try ${Array.from(Lang.word(puzzle)).length} characters.`;
    return hints ? 'A little head start!' : '';
  }
  function feedback(text, wrong = false) {
    $('#feedback').textContent = text;
    Dash.buddy?.react(wrong ? 'miss' : 'hint');
    if (!wrong) {
      Dash.voice?.say(Lang.t(text));
      return;
    }
    const input = $('#guess');
    input.select();
    $('#answer').classList.remove('shake');
    void input.offsetWidth;
    $('#answer').classList.add('shake');
    sfx('miss');
  }
  const result = (word, gain, title, next, extra = '') => card(`
    <span class="result ${gain ? 'won' : ''}">${title}</span>
    <h2 class="word" data-word>${esc(word)}</h2>
    ${gain ? `<strong class="gain">${icon('star')} +${gain} pts</strong>` : ''}
    ${extra}
    ${button('next',next,'next','primary wide reverse')}`);
  const handlers = {};
  let mode, ready = false, timer, stopReplay, toastTimer, sound = true, audio;
  let best = 0, cards = [];
  function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.hidden = true, 3400);
  }
  function show(title, html) {
    $('#sheet').innerHTML = `<div class="sheet-top"><h2 id="title">${title}</h2>${tool('close','Close','close')}</div>${html}<p id="note" role="status"></p>`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function sfx(kind) {
    if (!sound || !window.AudioContext) return;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const osc = audio.createOscillator(), gain = audio.createGain();
      const [from,to,len] = {win:[460,1150,.22],miss:[240,110,.16],tick:[600,350,.055]}[kind];
      const t = audio.currentTime;
      osc.frequency.setValueAtTime(from,t);
      osc.frequency.exponentialRampToValueAtTime(to,t+len);
      gain.gain.setValueAtTime(.065,t);
      gain.gain.exponentialRampToValueAtTime(.001,t+len);
      osc.connect(gain).connect(audio.destination);
      osc.start(); osc.stop(t+len);
    } catch { /* Sound effects are optional in a sandbox. */ }
  }
  function celebrate(streak = 1) {
    Dash.buddy?.react('win',streak);
    sfx('win');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#735bfa','#ffbf30','#ff7767','#30caa5','#ff81ce'];
    for (let i = 0; i < 38; ++i) {
      const p = document.createElement('i');
      p.style.cssText = `left:${Math.random()*100}%;background:${colors[i%5]};animation-delay:${Math.random()*.5}s;--spin:${Math.random()*900-450}deg`;
      $('#confetti').append(p);
      setTimeout(() => p.remove(), 2200);
    }
  }
  function mount(content) {
    Dash.comic?.stop();
    stopReplay?.();
    clearInterval(timer);
    game.innerHTML = content;
    Dash.buddy?.mount();
  }
  function play(strokes, level = 0, animate = true) {
    stopReplay?.();
    stopReplay = Play.replay($('.paper canvas'),strokes,level,animate);
  }
  function change(next) {
    if (next === mode) return;
    Dash[mode]?.leave?.();
    Dash.voice?.stop();
    if (mode === 'guess' || mode === 'daily') runs[mode] = run;
    run = runs[next];
    game.inert = false;
    dialog.close();
    mode = next;
    Dash.buddy?.scene(0);
    game.dataset.mode = mode;
    for (const el of document.querySelectorAll('[data-mode]')) {
      if (el.matches('button')) el.setAttribute('aria-pressed', el.dataset.mode === mode);
    }
    Dash[mode].open();
  }
  function status() {
    const ctx = context();
    const warning = !store ? '' : !ready ? 'Practice only. Reopen in Cove for saving and Duo.'
      : ctx.phone && !ctx.connected ? 'Reconnecting to Mac… Saving is paused.'
      : !store.canWrite ? 'Read only. Allow record editing on Mac to save and play Duo.' : '';
    $('#notice').hidden = !warning;
    if ($('#notice').textContent !== Lang.t(warning)) $('#notice').textContent = warning;
  }

  // The first puzzle is a warm-up until the first keystroke or hint.
  let run, entry, calendar;
  const runs = {};
  let remaining = [];
  function newRun(custom,daily) {
    let deck = custom;
    if (!deck) {
      if (remaining.length < 5) {
        const old = new Set(remaining);
        const fresh = Play.shuffle(puzzles.filter(item => !old.has(item)));
        if (!run && !best) fresh.unshift(...fresh.splice(fresh.indexOf(puzzles[0]),1));
        remaining.push(...fresh);
      }
      deck = remaining.splice(0,5);
    }
    run = {deck, daily, started:!!daily, custom:!!custom, i:0, score:0, streak:0, history:[], elapsed:0, hints:0};
    openGuess();
  }
  const current = () => run.deck[run.i];
  const level = () => run.daily?.levels[run.i] ?? (run.custom ? 0 : run.i);
  const seconds = () => run.daily?.seconds || Play.seconds(level());
  const maxHints = () => run.daily?.hints ?? 2;
  const activeLevel = () => run.hints >= 2 ? 0 : level();
  function openGuess() {
    if (!run) return newRun();
    if (run.summary) return summary();
    Dash.buddy?.scene(run.daily?.scene || run.i % 5);
    const puzzle = current(), time = seconds();
    const message = ['', 'All color has vanished!', 'Turn your head…', 'Move the light to explore.', run.daily ? 'Speed round' : 'Just 15 seconds!'][level()];
    const actions = run.done ?
      result(puzzle.word,run.gain,run.title,run.i + 1 === run.deck.length ? 'See results' : 'Next round') :
      form(puzzle.word,run.hints,clue(puzzle,run.hints) || message);
    mount(book(hud(run.i+1,run.deck.length,run.score,time),
      tab('tag', puzzle.category) + (level() > 0 ? tab('bolt', Play.levels[level()]) : '') +
        tool('replay','Replay drawing','replay'), stats(run.score,run.streak) + actions));
    clock(time-run.elapsed, time);
    play(puzzle.strokes,run.done ? 0 : activeLevel(),!run.done);
    if (run.done) return;
    if (!run.announced) {
      run.announced = true;
      Dash.voice?.say(Lang.t('Round '+(run.i+1)) + '. ' + Lang.t('Guess the picture.'));
    }
    $('[data-act=hint]').disabled = run.hints >= maxHints();
    const input = $('#guess');
    input.value = run.draft || '';
    input.oninput = () => { run.started = true; run.draft = input.value; };
    if (run.i && matchMedia('(pointer: fine)').matches) input.focus({preventScroll:true});
    let last = performance.now();
    timer = setInterval(() => {
      const now = performance.now();
      if (run.started && !document.hidden && !dialog.open) {
        run.elapsed = Math.min(time,run.elapsed + (now-last)/1000);
        clock(time-run.elapsed,time);
        if (run.elapsed >= time) finish(false, "Time’s up!");
      }
      last = now;
    }, 100);
  }
  function finish(win, title) {
    if (run.done) return;
    run.done = true;
    run.title = win ? (run.streak ? 'On fire!' : 'You got it!') : title;
    run.gain = win ? Play.points(seconds()-run.elapsed,run.hints,run.streak) : 0;
    run.history.push({puzzle:current(),gain:run.gain});
    run.streak = win ? run.streak + 1 : 0;
    run.score += run.gain;
    openGuess();
    if (win) celebrate(run.streak);
    else Dash.buddy?.react('miss');
    Dash.voice?.say(Lang.t(run.title)+' '+Lang.word(current()));
  }
  const chatAvailable = () => supports('chat.addToDraft') || supports('ui.reviewContext');
  const chatButton = act => chatAvailable() ? button(act,'Chat','chat') : '';
  const artShare = puzzle => Dash.share({history:[{puzzle,gain:0}],title:Lang.t('Artwork only')});
  function summary() {
    const count = run.history.filter(r => r.gain).length;
    const saved = canSave();
    if (!run.custom && run.score > best && saved && !run.summary) {
      const points = run.score;
      store.score(points).then(() => best = Math.max(best,points)).catch(() => toast('Score could not be saved. Check your copy.'));
      run.record = true;
    }
    if (!run.summary && run.daily) {
      Daily.save(run.daily.day,run.score,count).catch(() => toast('Score could not be saved. Check your copy.'));
    }
    const title = run.daily && count >= 2 ? 'Sticker earned!' : count === run.deck.length ? 'Perfect run!' : 'That’s a wrap!';
    const record = run.custom || !saved ? '' : run.record ? ' · New best!' : ' · Best ' + best;
    const subtitle = count+' of '+run.deck.length+' guessed'+record;
    if (!run.summary) Dash.voice?.say(Lang.t(title)+' '+Lang.t(run.score+' points'));
    run.summary = true;
    Dash.comic.open({history:run.history,score:run.score,title,subtitle,
      actions:row(run.daily ? button('stamps','Sticker book','calendar','primary') :
        button('again','Play again','replay','primary'),chatButton('share'))});
  }
  const canSave = () => ready && store.canWrite;
  async function reload() {
    if (!ready) return;
    const data = await store.load();
    best = data.best; cards = data.cards;
  }
  async function save(puzzle) {
    if (!canSave()) {
      toast('Allow editing on the Mac to save sketches.');
      return false;
    }
    await store.save(puzzle);
    toast('Saved to Sketchbook!');
    return true;
  }
  async function gallery() {
    show('Sketchbook','<p>Opening sketches…</p>');
    await reload();
    if (!dialog.open || $('#title').textContent !== Lang.t('Sketchbook')) return;
    show('Sketchbook',`<p>${icon('star')} Best solo score <b>${best}</b></p>` + (cards.length ?
      `<p>Replay your last 12 saves or hand a friend the mystery deck.</p>
        ${button('remix','Guess my sketches','magic','primary wide')}
        <div class="collection">${cards.map((item,i) => `<button data-act="watch" data-id="${i}">
          <img alt="" src="${Play.still(item.strokes)}"><span data-word>${esc(item.word)}</span></button>`).join('')}</div>` :
      `<p>Draw something in Draw or Duo, then tap Save. Your sketches become new puzzles you can play together.</p>
       ${button('draw','Start drawing','pen','primary')}`));
  }
  function exportSketch(puzzle) {
    return cove.media.export({name:'Doodle-Dash.png',dataUrl:Play.still(puzzle.strokes)});
  }
  const asPuzzle = item => ({aliases:[], ...puzzles.find(p => p.word === item.word), category:'Sketchbook', ...item});
  let preview, cancelPreview;
  dialog.addEventListener('close', () => cancelPreview?.());
  Object.assign(handlers, {
    send() {
      const input = $('#guess');
      const text = input.value.trim();
      if (Play.normalize(text)) return invoke('submit',$('#answer'),text);
      input.focus();
    },
    close: () => dialog.close(),
    language:Lang.choose,
    locale: btn => Lang.change(btn.lang),
    sound: () => Dash.voice.open(),
    toggleSound() {
      sound = !sound;
      updateSound();
      if (sound) sfx('tick');
    },
    gallery, draw: () => { dialog.close(); change('draw'); },
    watch(btn) {
      preview = cards[Number(btn.dataset.id)];
      show('<span data-word>'+esc(preview.word)+'</span>',`<div class="paper"><canvas width="900" height="600" aria-label="Saved drawing"></canvas></div>
        ${row(button('gallery','Back','book'),button('rewatch','Replay','replay'),supports('media.export') ? button('export','PNG','download'):'')}
        ${row(Dash.comic.canVideo() ? button('galleryVideo','Time-lapse','video') : '', chatButton('galleryChat'))}`);
      handlers.rewatch();
    },
    rewatch() {
      cancelPreview?.();
      cancelPreview = Play.replay($('#sheet canvas'),preview.strokes,0,true);
    },
    export: () => exportSketch(preview),
    galleryVideo: () => Dash.comic.video(preview.strokes,Lang.word(preview)),
    galleryChat: () => artShare(preview),
    remix() {
      dialog.close();
      if (mode !== 'guess') change('guess');
      newRun(Play.shuffle(cards.map(asPuzzle)));
    },
    help() {
      show('How to play',`<p><b>Guess</b> Type what you see in English, Chinese or Japanese. The first timer starts when you type or ask for a hint. The next four rounds start right away.</p>
        <p><b>Score</b> Get 50 points plus 2 per second left. Each win in a streak adds 10 more. Hints cost 25 points each. A second hint gives letters and removes the visual twist.</p>
        <p><b>Draw</b> Tap the split triangle for mirror ink. Sketch a word and pass the screen to a friend. In Cove, a local vision model can guess too. Save your favorites to play from Sketchbook.</p>
        <p><b>Duo</b> Choose Pair a Phone in Cove on your Mac. Scan the code on your phone or tablet, compare the six digits and allow editing for this copy. Open Duo on both screens.</p>
        <p><b>Daily</b> Solve 2 of 3 to earn today’s sticker.</p>
        <p><b>AI finish</b> Choose a local chat model for new strokes and themed decks. For an artist report, let a friend guess or enable image recognition.</p>
        <p><b>Studio</b> Tap the expand button for a full board. Tap with two fingers to undo. Hold the pen still to pick a color.</p>`);
    },
    again: () => newRun(run.custom ? Play.shuffle(run.deck) : undefined),
    share: () => Dash.share({history:run.history,score:run.score,title:Lang.t(run.daily ? 'Daily challenge' : 'Guess')})
  });
  const solo = {
    open: openGuess,
    localize() { if ($('#guess')) $('.slots').outerHTML = slots(current().word,run.hints); },
    replay: () => play(current().strokes, run.done ? 0 : activeLevel()),
    hint() {
      run.started = true;
      if (run.hints >= maxHints()) return;
      run.hints++;
      $('[data-act=hint]').disabled = run.hints >= maxHints();
      feedback(clue(current(),run.hints));
      if (run.hints === 2) {
        $('[data-act=hint]').disabled = true;
        $('.slots').outerHTML = slots(current().word,run.hints);
        play(current().strokes,0,false);
      }
      $('#guess').focus({preventScroll:true});
    },
    submit(text) {
      if (Play.correct(current(),text)) return finish(true);
      run.started = true;
      feedback(Play.normalize(text)[0] === Play.normalize(Lang.word(current()))[0] ?
        'Right first letter! Try again.' : 'Not quite. Try again!',true);
    },
    skip: () => finish(false,'The answer was…'),
    next() {
      if (run.i + 1 === run.deck.length) return summary();
      Object.assign(run,{i:run.i+1,hints:0,announced:false,started:true,elapsed:0,done:false,draft:''});
      openGuess();
    }
  };
  const daily = {
    ...solo,
    async open() {
      if (run && !run.summary) return openGuess();
      mount('<div class="card loading">Sharpening pencils…</div>');
      const data = await Daily.records();
      if (mode !== 'daily' || (run && !run.summary)) return;
      calendar = data;
      entry = Daily.plan(data.day,puzzles);
      Daily.intro(entry,data.days);
    },
    localize() {
      if ($('.daily-card')) Daily.intro(entry,calendar.days);
      else solo.localize();
    },
    stamps() { run = null; return daily.open(); },
    startDaily: () => newRun(entry.deck,entry)
  };
  function updateSound() {
    const btn = $('[data-act=sound]');
    btn.setAttribute('aria-pressed',sound);
    btn.innerHTML = icon(sound ? 'sound' : 'mute');
  }
  globalThis.Dash = { $,game,dialog,store,context,supports,esc,button,tool,row,card,stats,tab,book,
    hud,clock,slots,form,clue,feedback,result,toast,show,celebrate,mount,play,change,canSave,save,exportSketch,
    get mode() { return mode; }, guess:solo, daily, chatButton, artShare,
    sfx:{get enabled(){return sound;}, toggle:handlers.toggleSound} };
  async function invoke(key, el, ...args) {
    const handler = Dash[mode]?.[key] || handlers[key];
    if (typeof handler !== 'function' || el?.hasAttribute('aria-busy')) return;
    if (el) el.setAttribute('aria-busy','true');
    try {
      await handler(...args);
    } catch {
      const message = 'Could not finish. Check your connection and app permissions in Cove.';
      if (dialog.open) $('#note').textContent = message;
      else toast(message);
    } finally {
      el?.removeAttribute('aria-busy');
    }
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || !mode) return;
    if (btn.dataset.act !== 'sound') sfx('tick');
    if (btn.dataset.mode) change(btn.dataset.mode);
    else if (btn.dataset.act) invoke(btn.dataset.act,btn,btn);
  });
  document.addEventListener('keydown', e => {
    // Cove's sandbox disallows native form submissions, including implicit Enter.
    if (e.target.id === 'guess' && e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      $('[data-act=send]').click();
      return;
    }
    if (dialog.open || e.isComposing || !mode || e.target.matches('input,button,textarea')) return;
    if (e.key === 'Enter' && $('[data-act=next]')) $('[data-act=next]').click();
    else if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) $('#guess')?.focus();
  });
  document.addEventListener('DOMContentLoaded', async () => {
    updateSound();
    try {
      if (store) {
        await store.init();
        ready = true;
        best = await store.best();
        await Lang.load().catch(() => {});
        cove.ui.onContextChange(() => {
          status();
          Dash[mode]?.contextChanged?.();
        });
      }
    } catch { ready = false; }
    if (ready) Dash.registerChat?.();
    $('[data-act=gallery]').hidden = !ready;
    status();
    change('guess');
  });
})();
