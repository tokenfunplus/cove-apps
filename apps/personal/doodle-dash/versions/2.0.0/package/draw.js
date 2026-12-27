(() => {
  const { $, game, dialog, context, supports, esc, button, tool, row, card, tab, book, form,
    feedback, clue, result, toast, show, celebrate, mount, play, canSave, save, exportSketch } = Dash;
  const {tools,attach} = Dash.paint || {};
  let pad, puzzle, phase = 'paint', strokes = [], hints = 0, solved = false, saved = false;
  let currentCard = -1, guesses = [], passDraft = '';
  const vision = () => supports('images.recognize') && context().imageInput === true;
  function controls() {
    for (const name of ['pass','vision','finish','save','shareArt']) {
      const btn = $(`[data-act="${name}"]`);
      if (btn) btn.disabled = !strokes.length || (name === 'save' && (!canSave() || saved));
    }
    const report = $('[data-act=report]');
    if (report) report.hidden = !Dash.artist?.hasReport;
    const btn = $('[data-act=save]');
    if (btn && btn.dataset.saved !== String(saved)) {
      btn.dataset.saved = saved;
      btn.innerHTML = icon(saved ? 'check' : 'save') + (saved ? 'Saved' : 'Save');
    }
  }
  function previewTools() {
    const canExport = !globalThis.cove || supports('media.export') || Dash.chatButton('chatArt');
    return row(canSave() ? button('save','Save','save') : '',
      canExport ? button('shareArt','Export','download') : '');
  }
  function open() {
    pad?.destroy(); pad = null;
    puzzle ||= Play.shuffle(puzzles)[0];
    if (phase === 'paint') {
      mount(book(`<span>Sketch pad</span><span class="mobile-prompt">Draw <b data-word>${esc(puzzle.word)}</b></span>
        ${currentCard < 0 ? '' : button('newCard','Next card','next','next-card')}
        ${button('choose','Pick a word','magic')}`, tools(),
        `<div class="artist-head">${tab('pen','Your turn')}${tab('timer','No timer')}</div>` +
        card(`<span class="kicker">Draw this</span><h2 class="word" data-word>${esc(puzzle.word)}</h2>
          ${vision() ? button('vision','Let Cove guess','magic','primary') : ''}
          ${button('pass','Pass & guess','duo',vision() ? 'gold' : 'primary')}
          ${button('finish',supports('ai.generateLocal')?'AI finish':'Finish sketch','brush','finish-btn')}
          ${vision() ? button('report','Artist report','star') : ''}
          ${previewTools()}
          <p class="fine" id="ai-answer" role="status">${vision() ? 'Cove sees the sketch only.' : 'Pass the screen to a friend.'}</p>`)));
      pad = attach(strokes, data => { strokes = data; saved = false; controls(); },puzzle.word);
      controls();
    } else if (phase === 'pass') {
      mount(`<section class="card lobby">${icon('duo')}<h2>Pass the screen!</h2>
        <p>The word is hidden. Hand the device to your partner.</p>
        ${button('ready','Ready to guess','search','primary wide')}
        ${button('back','Back to drawing','pen','link')}</section>`);
    } else {
      const done = phase === 'result';
      mount(book(`<span>Pass & guess</span>${tab('duo','Two players')}`,
        tab('tag',puzzle.category) + tool('replay','Replay drawing','replay'),
        `<div class="artist-head">${tab('search','Your turn')}</div>` +
        (done ? result(puzzle.word,0,solved ? 'You got it!' : 'The answer was…','Swap roles',
          button('passReport','Artist report','star','finish-btn') + previewTools() + button('back','Edit','pen')) : form(puzzle.word,hints,clue(puzzle,hints),'Reveal'))));
      play(strokes,0,!done);
      if (done) {
        controls();
        $('.result').classList.toggle('won',solved);
      } else {
        $('[data-act=hint]').disabled = hints >= 2;
        $('#guess').value = passDraft;
        $('#guess').oninput = e => { passDraft = e.target.value; };
      }
    }
  }
  const withArt = () => ({word:puzzle.word,strokes});
  function changeWord(item, index = -1) {
    if (!item) return;
    currentCard = index;
    Dash.artist?.reset();
    puzzle = item;
    strokes = []; saved = solved = false; hints = 0;
    phase = 'paint';
    dialog.close();
    open();
  }
  function choose() {
    show('Pick a word',`<div class="picks">
      ${Play.shuffle(puzzles.filter(p => p.word !== puzzle.word)).slice(0,6).map(p =>
        `<button data-act="pick" data-id="${puzzles.indexOf(p)}">${esc(p.word)}</button>`).join('')}
      </div>${row('<input id="custom" placeholder="Your own word" maxlength="24" aria-label="Your own word">',button('custom','Use',null,'gold'))}
      ${supports('ai.generateLocal') ? Dash.artist.themes() : ''}
      ${strokes.length ? '<p>Picking a word starts a blank page. Save this drawing first to keep it.</p>' : ''}`);
    $('#custom').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) actions.custom(); };
  }
  function use(text) {
    const word = text.trim();
    if (!Play.normalize(word)) { $('#note').textContent = 'Use at least one letter or number.'; return; }
    changeWord(puzzles.find(p => Play.correct(p,word)) || {word,category:'Custom',aliases:[]});
  }
  function advance() {
    if (currentCard < 0 || !Dash.artist?.deck) return changeWord(Play.shuffle(puzzles.filter(p => p.word !== puzzle.word))[0]);
    const index = (currentCard+1) % Dash.artist.deck.length;
    changeWord(Dash.artist.deck[index],index);
  }
  const actions = Dash.draw = {
    open, choose, ideas: () => Dash.artist.ideas(),
    async vision() {
      await Dash.artist.guess(puzzle,strokes,()=>celebrate());
      if (Dash.mode === 'draw') controls();
    },
    finish: () => Dash.finish.open(pad,puzzle),
    report: () => Dash.artist.report(),
    contextChanged() { if (context().phone) controls(); },
    localize() {
      if (phase === 'guess') $('.slots').outerHTML = Dash.slots(puzzle.word,hints);
    },
    leave() {
      pad?.destroy(); pad = null;
      Dash.artist?.cancel();
      game.inert = false;
    },
    cancel: () => Dash.artist.cancel(),
    custom: () => use($('#custom').value),
    idea: btn => changeWord(Dash.artist.pick(Number(btn.dataset.id))),
    useDeck: () => changeWord(Dash.artist.use(0),0),
    newCard() {
      if (!strokes.length || saved) return advance();
      show('Next card', '<p>Picking a word starts a blank page. Save this drawing first to keep it.</p>' +
        row(button('close','Keep drawing','pen'),button('next','Next card','next','gold')));
    },
    pick: btn => changeWord(puzzles[btn.dataset.id]),
    passReport: () => Dash.artist.report({guesses,puzzle,strokes,won:solved}),
    pass() { Dash.artist.cancel(); passDraft = ''; guesses = []; phase = 'pass'; hints = 0; open(); },
    back() { phase = 'paint'; open(); },
    ready() { phase = 'guess'; open(); Dash.voice?.say(Lang.t('Guess the picture.')); },
    hint() {
      hints++;
      feedback(clue(puzzle,hints));
      $('.slots').outerHTML = Dash.slots(puzzle.word,hints);
      $('[data-act=hint]').disabled = hints >= 2;
    },
    replay: () => play(strokes),
    submit(text) {
      const won = Play.correct(puzzle,text);
      guesses = [...guesses.slice(-4),{word:text,won}];
      if (!won) return feedback('Try another guess!',true);
      solved = true; phase = 'result'; open(); celebrate();
      Dash.voice?.say(Lang.t('You got it!'));
    },
    skip() { solved = false; phase = 'result'; open(); Dash.buddy.react('miss'); Dash.voice?.say(Lang.t('The answer was…')+' '+Lang.word(puzzle)); },
    next: advance,
    async save() {
      const item = withArt();
      if (!await save(item)) return;
      if (Dash.mode === 'draw' && strokes === item.strokes) { saved = true; controls(); }
    },
    shareArt() {
      show('Save & share', `<img class="export-thumb" alt="" src="${Play.still(strokes)}">` +
        row((!globalThis.cove || supports('media.export')) ? button('png','PNG','download') : '',
          Dash.comic.canVideo() ? button('video','Time-lapse','video','gold') : '') +
        (Dash.chatButton('chatArt') ? row(button('chatArt','Continue in Chat','chat','primary')) : ''));
    },
    video: () => Dash.comic.video(strokes,Lang.word(puzzle)),
    chatArt: () => Dash.artShare(withArt()),
    png() {
      if (globalThis.cove) return exportSketch(withArt());
      const anchor = document.createElement('a');
      anchor.href = Play.still(strokes);
      anchor.download = 'Doodle-Dash.png';
      anchor.click();
    }
  };
})();
