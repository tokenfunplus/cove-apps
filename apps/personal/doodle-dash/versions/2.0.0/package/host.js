(() => {
  const { $, context, supports, dialog, game, esc, button, show, toast } = Dash;
  const tr = text => Lang.t(text);
  const playbackError = 'Host unavailable. Check your local voice and permissions.';
  const unlock = 'Allow local speech in Cove. On a paired device, tap Enable voice in the toolbar.';
  const available = () => supports('speech.read') && supports('speech.stop') &&
    supports('speech.setAutoplay') && context().speechNarrationAvailable;
  // An installed copy's saved permission does not opt a player into narration.
  let enabled = false, speaking = false, sequence = 0, pending = false;
  function updateVoice() {
    const header = $('[data-act=sound]');
    const label = speaking ? 'Stop reading' : 'Sound & voice';
    if (!speaking) game.classList.remove('narrating');
    header.setAttribute('aria-label',label);
    header.title = label;
    header.classList.toggle('reading',speaking);
    header.classList.toggle('host-on',enabled);
    const panel = $('.voice-menu');
    if (!panel) return;
    const ctx = context();
    const toggle = panel.querySelector('[data-act=host]');
    toggle.innerHTML = icon(enabled ? 'mute' : 'audio') + tr(enabled ? 'Stop host' : 'Enable host');
    toggle.disabled = pending;
    toggle.hidden = !available();
    panel.querySelector('[data-act=stopHost]').hidden = !speaking;
    panel.querySelector('[data-act=forgetHost]').hidden = ctx.phone || !ctx.speechAutoplay || !supports('speech.setAutoplay');
    panel.classList.toggle('reading',speaking);
    const effects = panel.querySelector('[data-act=effects]');
    effects.innerHTML = icon(Dash.sfx.enabled ? 'sound' : 'mute') + tr(Dash.sfx.enabled ? 'Mute effects' : 'Turn on effects');
  }
  function warning(text) {
    if (dialog.open && $('.voice-menu')) $('#note').textContent = tr(text);
    else toast(tr(text));
  }
  function unavailable() {
    ++sequence;
    enabled = speaking = false;
    updateVoice();
    warning(context().phone ? unlock : playbackError);
  }
  async function stop() {
    ++sequence;
    if (!speaking) return;
    speaking = false;
    updateVoice();
    try { await cove.speech.stop(); }
    catch { warning(playbackError); }
  }
  // Only the newest game cue should play, even when synthesis finishes late.
  async function say(text) {
    if (!enabled || !available() || !text || document.hidden || context().connected === false) return;
    const id = ++sequence;
    try {
      if (speaking) await cove.speech.stop();
      if (id !== sequence || !enabled) return;
      speaking = true;
      updateVoice();
      const visualize = context().speechOutputLevelAvailable && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      const result = await cove.speech.read({text, language: Lang.id, autoplay:true, controls:'app',
        ...(visualize && {visualize:true})});
      if (id === sequence && !result?.accepted) unavailable();
    } catch {
      if (id === sequence) unavailable();
    }
  }
  function observeVoice(ctx) {
    if (!enabled) return;
    if (speaking && ctx.speechPlayback === 'playing' && ctx.speechOutputLevelAvailable) {
      game.classList.add('narrating');
      game.style.setProperty('--mouth',Math.max(.18,Math.min(1,Number(ctx.speechOutputLevel || 0)*3.5)));
    }
    if (ctx.connected === false || ctx.speechAutoplay === false) {
      enabled = false;
      stop();
    } else if (ctx.speechPlayback === 'failed' && speaking) {
      unavailable();
      return;
    } else if (ctx.speechPlayback === 'idle' && speaking) {
      speaking = false;
    } else return;
    updateVoice();
  }
  function open() {
    if (speaking) return stop();
    const help = context().phone ? unlock : available()
      ? 'Let a local voice announce rounds, hints and results. Cove may ask to remember automatic playback.'
      : 'Open in Cove to use a local voice.';
    show('Sound & voice',`<div class="voice-menu">
      <div class="voice-banner" aria-hidden="true"><i></i><i></i><i></i><span></span><i></i><i></i><i></i></div>
      <h3>Meet your host</h3><p>${help}</p>
      ${button('host','Enable host','audio','primary')}
      ${button('stopHost','Stop reading','mute','gold')}
      ${button('forgetHost','Forget voice approval',null,'link')}
      <div class="fx">${button('effects','Mute effects','sound','wide')}</div></div>`);
    const panel = $('.voice-menu');
    panel.onclick = async event => {
      const action = event.target.closest('button')?.dataset.act;
      if (!action) return;
      event.stopPropagation();
      $('#note').textContent = '';
      if (action === 'stopHost') return stop();
      if (action === 'effects') {
        Dash.sfx.toggle();
        return updateVoice();
      }
      if (pending) return;
      pending = true;
      updateVoice();
      try {
        if (action === 'forgetHost' || enabled) {
          enabled = false;
          await stop();
          if (action === 'forgetHost') await cove.speech.setAutoplay({enabled:false});
        } else {
          const ctx = context();
          // On a paired device this only checks if the trusted toolbar unlocked audio.
          const approved = !ctx.phone && ctx.speechAutoplay ||
            (await cove.speech.setAutoplay({enabled:true}))?.enabled;
          if (!approved) {
            if (ctx.phone) warning(unlock);
            return;
          }
          if (!panel.isConnected || !dialog.open) return;
          enabled = true;
          await say(tr('Host on. Let’s play!'));
        }
      } catch { unavailable(); }
      finally {
        pending = false;
        updateVoice();
      }
    };
    updateVoice();
  }
  Dash.voice = {open,stop,say};
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    if (context().phone) enabled = false;
    stop();
  });

  const encoder = new TextEncoder();
  const bytes = text => encoder.encode(text).length;
  // Cove checks JSON again after Go escapes HTML delimiters in the vector text.
  const recordSize = item => bytes(JSON.stringify(item).replace(/[<>&\u2028\u2029]/g,'______'));
  const clean = text => String(text).replace(/\s+/gu,' ').trim();
  const compact = text => Array.from(clean(text)).slice(0,95).join('');
  const tooLarge = () => Lang.pick('Too many strokes for Chat. Try a simpler sketch.',
    '\u7b14\u753b\u592a\u591a\uff0c\u8bf7\u9009\u4e00\u5e45\u7b80\u5355\u4e00\u70b9\u7684\u753b\u3002',
    '\u7dda\u304c\u591a\u3059\u304e\u307e\u3059\u3002\u3082\u3063\u3068\u30b7\u30f3\u30d7\u30eb\u306a\u7d75\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002');
  const chatError = () => Lang.pick('Open in Cove and allow Chat access. Check the draft has room.',
    '\u8bf7\u5728 Cove \u4e2d\u5141\u8bb8\u804a\u5929\u8bbf\u95ee\uff0c\u5e76\u786e\u4fdd\u8349\u7a3f\u7a7a\u95f4\u8db3\u591f\u3002',
    'Cove \u3067\u30c1\u30e3\u30c3\u30c8\u3092\u8a31\u53ef\u3057\u3001\u4e0b\u66f8\u304d\u306e\u7a7a\u304d\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002');

  // Compact neighboring points, preserving both ends, dots, and path order.
  // Only bounded numbers and validated paint can enter the generated SVG.
  function vector(strokes, step) {
    const parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect width="900" height="600" fill="white"/>'];
    const bound = (n,max) => Math.max(0,Math.min(max,Math.round(Number(n) || 0)));
    let style = '', data = '';
    const flush = () => {
      if (data) parts.push('<path '+style+' d="'+data+'"/>');
      data = '';
    };
    for (const {points,color,width,mirror} of strokes) {
      if (!points.length) continue;
      const stroke = /^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(color) ? color : '#202336';
      const next = 'stroke="'+stroke+'" stroke-width="'+Math.max(1,bound(width,100))+'"';
      if (next !== style) {
        flush();
        style = next;
      }
      const path = [];
      for (let i=0; i<points.length; i++) {
        const x = bound(points[i][0],900), y = bound(points[i][1],600);
        const prev = path.at(-1);
        if (prev && i !== points.length-1 && Math.hypot(x-prev[0],y-prev[1]) < step) continue;
        path.push([x,y]);
      }
      const draw = flip => 'M'+path.map(([x,y]) => (flip ? 900-x : x)+' '+y).join(' ') + (path.length === 1 ? 'h0' : '');
      data += draw(false);
      if (mirror) data += draw(true);
    }
    flush();
    return parts.join('')+'</svg>';
  }

  function prepare({puzzle,gain}, {score,title} = {}, limit = 14500) {
    if (!puzzle.strokes?.length) return null;
    const name = clean(Lang.word(puzzle)) || 'Sketch';
    const label = compact(name);
    const detail = ['Doodle Dash',title && compact(tr(title)),
      Number.isFinite(score) && tr(score+' points')].filter(Boolean).join(' · ');
    const caption = name + (Number.isFinite(score) && Number.isFinite(gain) ? ' (+'+tr(gain+' pts')+')' : '');
    const intro = detail+'\n'+caption+'\n';
    for (const step of [5,10,18,32,58,100,200,500,1200]) {
      const svg = vector(puzzle.strokes,step);
      const item = {label, detail, content:intro+svg};
      if (recordSize(item) < limit) return {item,svg,intro,puzzle};
    }
    return null;
  }
  function withPreview({item,puzzle}) {
    const limits = cove.actions.thumbnailLimits;
    if (!limits?.maxPreviews) return item;
    const side = Math.min(900,limits.maxPreviewSide ?? limits.maxSide);
    // Four candidates, each below its decoded-byte and proportional URL budgets.
    const maximum = Math.min(limits.maxPreviewBytes ?? limits.maxBytes,limits.totalPreviewURLBytes/4);
    const canvas = document.createElement('canvas');
    for (let width=side; width>=96; width=Math.floor(width*0.7)) {
      canvas.width = width;
      canvas.height = Math.round(width*2/3);
      const ctx = Play.canvasContext(canvas);
      ctx.fillStyle = 'white';
      ctx.fillRect(0,0,900,600);
      SketchPad.paint(ctx,puzzle.strokes);
      const image = canvas.toDataURL('image/png');
      if (image.length <= maximum) return {...item, previews:[{label:'Sketch', image}]};
    }
    return item;
  }
  let selected, registered = false;
  async function list() {
    if (selected?.screen?.isConnected) return {items:[withPreview(selected.record)]};
    // Only deliberate saves are candidates when no artwork was chosen for review.
    const {cards} = await Dash.store.load();
    const recent = cards.slice(0,4).map(puzzle => prepare({puzzle}, {}, 3800)).filter(Boolean);
    return {items:recent.map(withPreview)};
  }
  Dash.registerChat = () => {
    if (registered) return;
    if (!context().phone) {
      cove.actions.register('sketches.list',list);
      registered = true;
    }
    cove.ui.onContextChange(observeVoice);
  };
  Dash.share = ({history,score,title}) => {
    selected = null;
    const entries = history.filter(entry => entry.puzzle?.strokes?.length);
    if (!entries.length) return toast(tr('No saved sketches yet.'));
    const draft = supports('chat.addToDraft'), review = registered && supports('ui.reviewContext');
    const choices = entries.length > 1 && entries.map(({puzzle},index) =>
      `<button data-act="art" data-index="${index}" data-literal>
        <img src="${Play.still(puzzle.strokes)}" alt=""><span>${esc(Lang.word(puzzle))}</span></button>`).join('');
    show('Continue in Chat',`<div class="art-menu">
      ${entries.length > 1 ? '<p>Choose a sketch to include with the score.</p><div class="art-picker">'+choices+'</div>' : ''}
      <figure data-literal></figure>
      <p class="fine">The draft includes a simplified vector sketch. Nothing is sent automatically.</p>
      ${review ? button('reviewArt','Review artwork','check','primary') : ''}
      ${draft ? button('draftArt','Add to draft','chat',review ? '' : 'primary') : ''}
      ${!review && !draft ? '<p>'+chatError()+'</p>' : ''}
    </div>`);
    const panel = $('.art-menu'), preview = panel.querySelector('figure');
    let record;
    function select(index) {
      record = prepare(entries[index],{score,title},context().phone ? 7100 : 14500);
      for (const btn of panel.querySelectorAll('[data-index]')) btn.setAttribute('aria-pressed',Number(btn.dataset.index) === index);
      for (const btn of panel.querySelectorAll('button:not([data-index])')) btn.disabled = !record;
      preview.innerHTML = record ? record.svg+'<figcaption>'+esc(record.intro)+'</figcaption>' : '';
      $('#note').textContent = record ? '' : tooLarge();
    }
    select(0);
    panel.onclick = async event => {
      const btn = event.target.closest('button');
      if (!btn || panel.hasAttribute('aria-busy')) return;
      event.stopPropagation();
      if (btn.dataset.act === 'art') return select(Number(btn.dataset.index));
      if (!record) return;
      panel.setAttribute('aria-busy','true');
      const attach = btn.dataset.act === 'reviewArt';
      try {
        if (attach) selected = {record, screen:game.firstElementChild};
        const result = attach ? await cove.ui.reviewContext() : await cove.chat.addToDraft(record.item.content);
        if (!result?.ok) throw Error('Chat handoff declined.');
        if (panel.isConnected && dialog.open) dialog.close();
        if (!attach) toast(tr('Added to your Chat draft.'));
      } catch {
        if (selected?.record === record) selected = null;
        if (panel.isConnected) $('#note').textContent = chatError();
      } finally {
        panel.removeAttribute('aria-busy');
      }
    };
  };
})();
