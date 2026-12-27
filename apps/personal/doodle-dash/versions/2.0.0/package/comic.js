(() => {
  const {game, mount, esc, supports, context} = Dash;
  let disposeBook, closeClip;

  const key = (action, label, content) =>
    `<button type="button" data-comic="${action}" aria-label="${label}" title="${label}">${content}</button>`;
  const hasInk = puzzle => !!puzzle.strokes?.length;
  const tint = ['#ffda48','#73e4c4','#fe9dbb','#a898ff','#81d8ff'];

  function chapter({puzzle, gain, caption}, index) {
    const text = caption || puzzle.clue || puzzle.category;
    return `<div class="comic-art">
      <b class="comic-label">Round ${index+1}</b>
      <div class="comic-frame">${hasInk(puzzle) ?
        `<canvas width="900" height="600" aria-label="${esc(puzzle.word)}"></canvas><i class="nib" hidden></i>` :
        '<p>No strokes this round</p>'}</div>
    </div>
    <div class="comic-story">
      <span class="comic-tag">${icon(gain ? 'star' : 'skip')}${gain ? '+' + esc(gain) + ' pts' : 'Missed'}</span>
      <h2 class="comic-word" data-word>${esc(puzzle.word)}</h2>
      ${text ? `<p>${esc(text)}</p>` : ''}
      ${hasInk(puzzle) && canVideo() ? key('video','Export time-lapse',icon('video')+' Time-lapse') : ''}
    </div>`;
  }

  function finale({history, score, title, subtitle, actions = ''}) {
    const tiles = history.map(({puzzle,gain}, i) =>
      `<button type="button" data-round="${i}" aria-label="Round ${i+1}, ${esc(puzzle.word)}, ${esc(gain)} points">
        <canvas width="270" height="180" aria-hidden="true"></canvas>
        <span data-word>${esc(puzzle.word)} <b>${gain ? '+' + esc(gain) : '–'}</b></span>
      </button>`).join('');
    return `<div class="comic-art"><div class="comic-tiles" style="--columns:${history.length <= 1 ? 1 : history.length <= 4 ? 2 : 3}">${tiles}</div></div>
      <div class="comic-story comic-finale">
        <div class="comic-pal" aria-hidden="true"></div>
        <h2 tabindex="-1">${esc(title)}</h2>
        <strong class="total">${icon('star')}${esc(score)} points</strong>
        <p>${esc(subtitle)}</p>
        <div class="comic-actions">${actions}</div>
      </div>`;
  }

  // The two halves rotate around one spine. A narrow screen shows a single leaf.
  function turn(outgoing, incoming, forward) {
    outgoing.inert = true;
    outgoing.setAttribute('aria-hidden','true');
    outgoing.classList.add('turning');
    const side = forward ? 1 : 0;
    const single = getComputedStyle(incoming).display !== 'grid';
    const front = single ? outgoing : outgoing.children[side];
    const back = single ? incoming : incoming.children[1-side];
    const angle = forward ? 91 : -91;
    const frame = degree => ({transform:`perspective(1200px) rotateY(${degree}deg)`,
      filter:`brightness(${degree ? .72 : 1})`});
    front.animate([frame(0),frame(-angle)],{duration:235,easing:'ease-in',fill:'forwards'});
    const animation = back.animate([frame(angle),frame(0)],{delay:220,duration:275,easing:'ease-out',fill:'backwards'});
    back.style.zIndex = 3;
    animation.onfinish = () => { outgoing.remove(); back.style.zIndex = ''; };
  }

  function open(options) {
    const {history} = options;
    mount(`<section class="comic" aria-label="Match comic">
      <div class="comic-cover"><div class="comic-stage"></div></div>
      <div class="comic-controls">
        ${key('prev','Previous page',icon('next'))}
        ${key('pause','Pause comic','')}
        ${key('next','Next page',icon('next'))}
        <span role="status"></span>
        ${key('results','Skip to results','Results ' + icon('skip'))}
      </div></section>`);
    const root = game.querySelector('.comic');
    const stage = root.querySelector('.comic-stage');
    const control = name => root.querySelector(`[data-comic="${name}"]`);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const events = new AbortController();
    const end = history.length;
    let page = -1, playing = !reduced, raf, elapsed, last, render;
    disposeBook = () => { cancelAnimationFrame(raf); events.abort(); };

    function controls() {
      const done = page === end;
      control('prev').disabled = page === 0;
      control('next').disabled = done;
      control('results').hidden = done;
      const pause = control('pause');
      pause.innerHTML = done ? icon('replay') + ' Replay' : playing ? '<i class="comic-pause"></i>' : '<i class="comic-play"></i>';
      pause.title = done ? 'Replay comic' : playing ? 'Pause comic' : 'Play comic';
      pause.setAttribute('aria-label',pause.title);
      pause.disabled = !end;
      root.querySelector('[role=status]').textContent = done ? 'The end' : `${page+1} / ${end}`;
    }

    function tick(now) {
      if (!document.hidden && !document.querySelector('dialog[open]')) {
        elapsed += Math.min(100, now - last);
        if (elapsed >= 3650) return show(page + 1);
        if (!reduced && elapsed < 2750) render(Math.min(1,elapsed/2600));
      }
      last = now;
      raf = requestAnimationFrame(tick);
    }

    function show(index, auto = playing) {
      if (index < 0 || index > end) return;
      cancelAnimationFrame(raf);
      stage.querySelector('.turning')?.remove();
      const old = stage.firstElementChild;
      const leaf = document.createElement('div');
      leaf.className = 'comic-spread';
      leaf.style.setProperty('--tint',tint[index % tint.length]);
      const done = index === end;
      const item = history[index];
      leaf.innerHTML = done ? finale(options) : chapter(item,index);
      stage.append(leaf);
      if (old) {
        if (reduced) old.remove();
        else turn(old,leaf,index > page);
      }
      page = index;
      playing = !done && auto;
      controls();
      if (done) {
        leaf.querySelectorAll('canvas').forEach((canvas,i) => {
          const {puzzle} = history[i];
          if (hasInk(puzzle)) SketchPad.paint(Play.canvasContext(canvas),puzzle.strokes);
        });
        return;
      }
      const canvas = leaf.querySelector('canvas');
      const nib = leaf.querySelector('.nib');
      const sample = canvas && Play.timeline(item.puzzle.strokes);
      render = progress => {
        if (!canvas) return;
        const ink = sample(progress);
        SketchPad.paint(Play.canvasContext(canvas),ink);
        const tip = ink.at(-1)?.points.at(-1);
        nib.hidden = !tip || progress === 1;
        if (!nib.hidden) {
          nib.style.left = tip[0]/9 + '%';
          nib.style.top = tip[1]/6 + '%';
        }
      };
      elapsed = 0;
      last = performance.now();
      render(playing && !reduced ? .001 : 1);
      if (playing) raf = requestAnimationFrame(tick);
    }

    root.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-round')) return show(Number(btn.dataset.round),false);
      switch (btn.dataset.comic) {
        case 'prev': return show(page-1,false);
        case 'next': return show(page+1,false);
        case 'results':
          show(end);
          return stage.lastElementChild.querySelector('h2').focus({preventScroll:true});
        case 'pause':
          if (page === end) return show(0,true);
          playing = !playing;
          controls();
          if (!playing) return cancelAnimationFrame(raf);
          last = performance.now();
          raf = requestAnimationFrame(tick);
          break;
        case 'video': {
          const {puzzle} = history[page];
          video(puzzle.strokes,puzzle.word);
        }
      }
    }, {signal:events.signal});
    show(0);
  }

  function format() {
    if (!globalThis.MediaRecorder?.isTypeSupported || !HTMLCanvasElement.prototype.captureStream) return;
    return ['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp8','video/mp4','video/webm']
      .find(type => MediaRecorder.isTypeSupported(type));
  }
  function canVideo() {
    return (!globalThis.cove || supports('media.export')) && !!format();
  }

  function video(strokes, word) {
    if (closeClip) return;
    const panel = document.createElement('dialog');
    panel.className = 'clip';
    panel.setAttribute('aria-label','Export drawing time-lapse');
    panel.innerHTML = `<div class="sheet-top"><h2>Time-lapse</h2><button data-clip="cancel" aria-label="Close">${icon('close')}</button></div>
      <canvas width="900" height="600" aria-label="${esc(word)}"></canvas>
      <progress aria-label="Video progress" max="1" value="0"></progress>
      <p role="status">Drawing your video…</p>
      ${context().phone ? '<p class="fine">Pair via Local HTTPS for video. Standard pairing supports PNG.</p>' : ''}
      <div class="row"><button data-clip="back">Cancel</button>
      <button data-clip="save" class="primary" hidden></button></div>`;
    const canvas = panel.querySelector('canvas');
    const progress = panel.querySelector('progress');
    const status = panel.querySelector('[role=status]');
    const save = panel.querySelector('[data-clip=save]');
    const back = panel.querySelector('[data-clip=back]');
    document.body.append(panel);
    panel.showModal();
    let recorder, stream, raf, file, finished = false;
    const release = () => {
      cancelAnimationFrame(raf);
      if (recorder?.state === 'recording') recorder.stop();
      stream?.getTracks().forEach(t => t.stop());
    };
    const dismiss = closeClip = () => {
      if (closeClip !== dismiss) return;
      closeClip = null;
      document.removeEventListener('visibilitychange',visibility);
      release();
      panel.close();
      panel.remove();
    };
    function fallback(message) {
      if (!panel.open) return;
      finished = true;
      release();
      progress.hidden = true;
      status.textContent = message;
      save.hidden = !!globalThis.cove && !supports('media.export');
      save.disabled = false;
      save.textContent = 'Save PNG';
      back.textContent = 'Close';
      const ctx = Play.canvasContext(canvas);
      ctx.fillStyle = 'white';
      ctx.fillRect(0,0,900,600);
      SketchPad.paint(ctx,strokes);
      file = {name:'Doodle-Dash.png',dataUrl:Play.still(strokes)};
    }
    function visibility() {
      if (!finished && document.hidden) fallback('Recording paused when you left. Try again or save a PNG.');
    }
    document.addEventListener('visibilitychange',visibility);
    panel.oncancel = dismiss;
    back.onclick = panel.querySelector('[data-clip=cancel]').onclick = dismiss;
    // Phone export needs a new user gesture after the render has finished.
    save.onclick = async () => {
      save.disabled = true;
      try {
        if (globalThis.cove) {
          const response = await cove.media.export(file);
          if (!response?.downloaded) { save.disabled = false; return; }
        } else {
          const link = document.createElement('a');
          link.download = file.name;
          link.href = file.dataUrl;
          link.click();
        }
        dismiss();
        Dash.toast('Export started.');
      } catch {
        if (file.name.endsWith('.png')) {
          status.textContent = 'Check the destination and file saving permission in Cove.';
          save.disabled = false;
        } else fallback('Check the destination before trying again. You can also save a PNG.');
      }
    };

    if (!canVideo()) return fallback('Video is unavailable here. Try saving a PNG instead.');
    const mimeType = format();
    const type = mimeType.split(';')[0];
    try {
      const chunks = [];
      const sample = Play.timeline(strokes);
      const ctx = canvas.getContext('2d',{alpha:false});
      stream = canvas.captureStream(24);
      recorder = new MediaRecorder(stream,{mimeType,videoBitsPerSecond:2400000});
      recorder.ondataavailable = ({data}) => { if (data.size) chunks.push(data); };
      recorder.onerror = () => fallback('Could not make a video. Try saving a PNG instead.');
      recorder.onstop = () => {
        if (!panel.open || finished) return;
        finished = true;
        release();
        const blob = new Blob(chunks,{type});
        if (!blob.size || blob.size > 32*1048576) return fallback('Use a PNG for this drawing.');
        const reader = new FileReader();
        reader.onerror = () => fallback('Could not prepare the file. Save a PNG instead.');
        reader.onload = () => {
          if (!panel.open) return;
          const suffix = type.split('/')[1];
          const name = word.normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,40);
          file = {name:`Doodle-Dash-${name}.${suffix}`, dataUrl:reader.result};
          status.textContent = `${suffix.toUpperCase()} · ${Math.ceil(blob.size/1024)} KB`;
          back.textContent = 'Close';
          progress.hidden = true;
          save.hidden = false;
          save.textContent = 'Save video';
          save.focus({preventScroll:true});
        };
        reader.readAsDataURL(blob);
      };
      const start = performance.now();
      function draw(now) {
        if (finished || !panel.open) return;
        progress.value = Math.min(1,(now-start)/5500);
        ctx.fillStyle = '#fff';
        ctx.fillRect(0,0,900,600);
        SketchPad.paint(ctx,sample(Math.min(1,progress.value*1.2)));
        if (progress.value < 1) raf = requestAnimationFrame(draw);
        else recorder.stop();
      }
      recorder.start();
      draw(start);
    } catch {
      fallback('Recording is unavailable in this browser. Try saving a PNG instead.');
    }
  }

  Dash.comic = {open, video, canVideo, stop() {
    disposeBook?.();
    disposeBook = null;
    closeClip?.();
  }};
})();
