(() => {
  const { $, game, store, context, esc, button, tool, row, card, stats, tab, book, hud, clock,
    form, feedback, clue, result, toast, celebrate, mount, play, canSave, save, paint } = Dash;
  const rounds = 6, seconds = 60;
  const me = () => context().phone ? 'phone' : 'mac';
  const other = device => device === 'phone' ? 'mac' : 'phone';
  const device = id => id === 'phone' ? 'device' : 'Mac';
  const word = state => state.prompts?.[state.i] || puzzles[state.deck[state.i]];
  const pairing = 'Choose Pair a Phone in Cove on your Mac. Scan the code on your phone or tablet, compare the six digits and allow editing for this copy. Open Duo on both screens.';
  let pages, themed = false;
  let snapshot, stopWatch, pad, tick, deadline, screen, pending, interrupted;
  const timeLeft = () => deadline ? Math.max(0,(deadline - performance.now())/1000) : seconds;
  const exit = () => button('exit','End game',null,'link');
  function reset() {
    clearInterval(tick);
    pad?.destroy(); pad = null;
    screen = null;
  }
  function open() {
    reset();
    themed = !!Dash.artist?.deck;
    game.inert = false;
    stopWatch?.();
    snapshot = null;
    interrupted = !canSave();
    if (!canSave()) {
      mount(`<section class="card lobby">${icon('duo')}<h2>Ready for two?</h2>
        <p>${pairing}</p>
        ${button('draw','Play on one screen','duo','primary wide')}</section>`);
      return;
    }
    mount('<div class="card loading">Checking the shared board…</div>');
    stopWatch = store.watch(update, problem);
  }
  function problem() {
    reset();
    game.inert = false;
    interrupted = true;
    mount(`<div class="card lobby"><h2>Sync paused</h2>
      <p>Check your connection and reload the last saved board. Some recent strokes may be missing.</p>
      ${button('reload','Reload board','replay','primary wide')}</div>`);
  }
  function lobby(state) {
    Dash.buddy.scene(0);
    const waiting = state?.phase === 'waiting';
    const creator = state?.host === me();
    const canJoin = waiting && !creator;
    const label = device(other(me()));
    const role = state?.drawer === me() ? 'draw' : 'guess';
    const deckChoice = !waiting && Dash.artist?.deck ? '<div class="duo-deck">'+
      tab('book',themed?'Themed deck':'Classic')+button('themeDuo',themed?'Use classic deck':'Use in Duo','replay','link')+'</div>' : '';
    const actions = waiting ? (canJoin ? button('join',`Join & ${role}`,'duo','primary wide') :
      button('end','Cancel invitation','close')) :
      row(button('artist','Draw first','pen','gold'),button('player','Guess first','search','primary'));
    mount(`<section class="card lobby">
      <div class="pair">${icon('phone')}<span>✦</span>${icon('mac')}</div>
      <h2>${canJoin ? 'Partner ready!' : waiting ? 'Waiting for your ' + label + '…' : 'Two screens, one team'}</h2>
      <p>${waiting ? (canJoin ? `You ${role} first. Swap after each round.` :
        `Open Duo on your ${label} and tap Join. You’ll ${role} first.`) :
        'Take turns drawing and guessing for six rounds, with 60 seconds per sketch.'}</p>
      ${deckChoice}
      ${actions}
      <div class="pair-tip"><b>Playing with a phone or tablet</b><p>${pairing}</p></div>
      ${button('draw','Play on one screen instead',null,'link')}
      </section>`);
  }
  function update(data) {
    if (interrupted || Dash.mode !== 'duo' || !canSave()) return;
    snapshot = data;
    const state = data.state;
    const key = state ? state.turn + state.phase : 'empty';
    const changed = screen !== key;
    if (changed) {
      game.inert = false;
      reset(); screen = key;
      if (!state || state.phase === 'waiting') return lobby(state);
      Dash.buddy.scene(state.i % 5);
      if (state.phase === 'finished') return final(state);
      if (state.phase === 'result') return reveal(state);
    }
    if (state?.phase !== 'play') return;
    deadline = data.started ? performance.now() + data.started + seconds*1000 - data.now : 0;
    if (changed) startTurn(state);
    if (pad) {
      $('#when').hidden = !!data.started;
      const recent = state.guesses.slice(-3);
      const feed = $('#feed');
      if (recent.length) {
        const text = recent.join(' · ');
        if (text !== feed.textContent) Dash.buddy.react('miss');
        feed.dataset.literal = '';
        feed.textContent = text;
      } else feed.textContent = 'Guesses will appear here.';
    } else {
      SketchPad.paint(Play.canvasContext($('.paper canvas')),data.strokes);
      $('.overlay').hidden = !!data.strokes.length;
      $('[data-act=hint]').disabled = !data.started || state.hints >= 2;
      $('#guess').disabled = !data.started;
      $('#answer button').disabled = !data.started;
      if (state.hints) $('.slots').outerHTML = Dash.slots(word(state).word,state.hints);
    }
    updateClock();
  }
  function startTurn(state) {
    const drawing = state.drawer === me();
    const puzzle = word(state);
    const actions = drawing ? card(`<span class="kicker">Draw for your ${device(other(me()))}</span>
      <h2 class="word" data-word>${esc(puzzle.word)}</h2><p id="when" class="fine">The clock starts on your first stroke.</p>
      <div id="feed" aria-live="polite"></div>${button('skip','Reveal','skip')}`) :
      form(puzzle.word,state.hints,clue(puzzle,state.hints),'Reveal');
    mount(book(hud(state.i+1,rounds,state.score,seconds),
      drawing ? paint.tools() : tab('tag',puzzle.category) + tab(state.drawer,'Live'),
      stats(state.score,state.streak) + actions) + exit());
    Dash.voice?.say(Lang.t('Round '+(state.i+1))+'. '+Lang.t(drawing?'Draw this':'Guess the picture.'));
    if (drawing) {
      pad = paint.attach(snapshot.strokes,strokes => store.ink(state.turn,strokes),puzzle.word);
    } else {
      $('.overlay').textContent = 'Waiting for the first stroke…';
    }
    tick = setInterval(updateClock,150);
  }
  function updateClock() {
    if (!snapshot || snapshot.state?.phase !== 'play' || interrupted) return;
    const left = timeLeft();
    clock(left,seconds);
    if (!left && !pending && canSave() && !document.hidden) finish(false,'Time’s up!').catch(problem);
  }
  function reveal(state) {
    const puzzle = word(state);
    mount(book(hud(state.i+1,rounds,state.score,state.time),
      tab('tag',puzzle.category) + tool('replay','Replay drawing','replay'),
      stats(state.score,state.streak) + result(puzzle.word,state.gain,state.title,
        state.i === rounds-1 ? 'See results' : 'Swap roles',
        snapshot.strokes.length ? button('keep','Save sketch','save') : '')) + exit());
    clock(state.time,seconds);
    play(snapshot.strokes,0,false);
    if (state.gain) celebrate(state.streak);
    else Dash.buddy.react('miss');
    Dash.voice?.say(Lang.t(state.title)+' '+Lang.word(puzzle));
  }
  async function final(state) {
    const rev = snapshot.rev;
    const history = await store.comic(rev);
    if (Dash.mode !== 'duo' || interrupted || snapshot?.rev !== rev) return;
    pages = {history,score:state.score,
      title:state.wins === rounds ? 'Dream team!' : 'Team score'};
    Dash.comic.open({...pages,subtitle:state.wins+' of '+rounds+' guessed',
      actions:row(button('end','Finish','check'),button('again','Rematch','replay','primary'),
        pages.history.length ? Dash.chatButton('pairChat') : '')});
  }
  async function write(next, resetInk = false) {
    if (pending || game.inert || !canSave()) return false;
    const rev = snapshot.rev;
    const token = pending = store.set(rev,next,resetInk);
    try {
      const ok = await token;
      // A guess can follow a hint before the next database poll. Advance the
      // acknowledged revision now and let the watcher paint the new screen.
      if (ok && pending === token && snapshot?.rev === rev) {
        if (next?.turn === snapshot.state?.turn && next?.phase === 'play' && snapshot.state.phase === 'play') {
          snapshot = {...snapshot,rev:rev+1,state:next};
        } else {
          // Ignore double taps on a completed turn until both ink and state reload.
          game.inert = true;
        }
      }
      if (!ok) toast('Your partner just updated the board.');
      return ok;
    } catch {
      if (Dash.mode === 'duo' && pending === token) problem();
      return false;
    } finally {
      if (pending === token) pending = null;
    }
  }
  function create(drawer) {
    return write({host:me(),drawer,turn:crypto.randomUUID(),phase:'waiting',
      prompts:themed && Dash.artist?.deck ? Play.shuffle(Dash.artist.deck).map(({word,clue}) =>
        ({word,clue,category:'Themed deck',aliases:[]})) : undefined,
      deck:Play.shuffle(puzzles.map((_,i) => i)).slice(0,rounds),
      i:0,score:0,streak:0,wins:0,hints:0,guesses:[]},true);
  }
  function finish(win,title) {
    const state = snapshot.state;
    if (state?.phase !== 'play') return;
    const time = Math.ceil(timeLeft());
    const gain = win ? Play.points(time,state.hints,state.streak) : 0;
    return write({...state,phase:'result',time,gain,title,score:state.score+gain,
      streak:win ? state.streak+1 : 0,wins:state.wins+Number(win)});
  }
  Dash.duo = {
    open, reload:open,
    localize() {
      if ($('#guess') && snapshot?.state) $('.slots').outerHTML = Dash.slots(word(snapshot.state).word,snapshot.state.hints);
    },
    pairChat: () => Dash.share({...pages,title:Lang.t(pages.title)}),
    themeDuo() { themed = !themed; lobby(snapshot.state); },
    leave() { reset(); stopWatch?.(); stopWatch = null; pending = null; },
    contextChanged() {
      if (!canSave() && snapshot) {
        interrupted = true;
        reset();
        game.inert = true;
      } else if (canSave() && interrupted) {
        game.inert = false;
        open();
      }
    },
    artist: () => create(me()),
    player: () => create(other(me())),
    join: () => write({...snapshot.state,phase:'play'},true),
    async submit(text) {
      // A quick Enter can arrive while a hint is still being saved.
      const turn = screen;
      if (pending) await pending;
      if (turn !== screen || game.inert || snapshot?.state?.phase !== 'play') return;
      const state = snapshot.state;
      if (!timeLeft()) return finish(false,'Time’s up!');
      if (Play.correct(word(state),text)) return finish(true,'You got it!');
      const ok = await write({...state,guesses:[...state.guesses.slice(-2),text]});
      if (ok && $('#guess')) feedback('Try another guess!',true);
    },
    async hint() {
      const state = snapshot.state;
      if (state.hints === 2) return;
      const hints = state.hints+1;
      if (await write({...state,hints}) && $('#guess')) feedback(clue(word(state),hints));
    },
    skip: () => finish(false,'The answer was…'),
    async next() {
      const {state,rev} = snapshot;
      if (state.phase !== 'result') return;
      await store.turnPage(rev,state,word(state).word);
      if (snapshot?.rev !== rev || Dash.mode !== 'duo') return;
      if (state.i + 1 === rounds) return write({...state,phase:'finished'},true);
      return write({...state,turn:crypto.randomUUID(),phase:'play',i:state.i+1,
        drawer:other(state.drawer),hints:0,guesses:[]},true);
    },
    replay: () => play(snapshot.strokes),
    async keep(btn) {
      if (!await save({word:word(snapshot.state).word,strokes:snapshot.strokes})) return;
      btn.textContent = 'Saved'; btn.disabled = true;
    },
    again: () => create(other(snapshot.state.drawer)),
    async exit() {
      const rev = snapshot.rev;
      if (Dash.supports('ui.confirm') && !(await cove.ui.confirm({title:Lang.t('End the game?'),message:Lang.t('Both screens will leave this match. Saved sketches stay in Sketchbook.')})).confirmed) return;
      if (snapshot?.rev === rev) return write(null,true);
    },
    end: () => write(null,true),
  };
})();
