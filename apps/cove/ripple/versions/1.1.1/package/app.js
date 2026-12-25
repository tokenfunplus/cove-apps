(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { icon, t } = Labels;
  const { canvas, guide, transfer, compose, output, object } = RipplePrint;
  const { base, parse, create, kinds, palettes, daily, day } = Recipe;
  const db = RippleStore;
  const host = window.cove;
  const supported = (k) => host?.supports(k);
  const phone = () => !!host?.ui.getContext().phone;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const tools = ['drop', 'comb', 'swirl'];
  const pool = $('pool'),
    mask = $('mask'),
    pen = mask.getContext('2d');
  const pop = $('pop'),
    content = $('contents');
  let work,
    engine,
    mode = 'paint',
    patterns = [],
    view = 'one',
    ink = 3,
    tool = 0,
    spent = 0;
  let lastId = '',
    galleryPage = 0,
    archive = null,
    returnTo = '',
    savePending = false,
    locked = false;
  let sound = true,
    audio,
    toastTimer,
    hintTimer,
    received = 0;
  let past = [],
    future = [],
    stroke = null,
    frame = 0,
    dip,
    drag,
    angleKey = 0,
    lastTick = 0,
    inMotion = false;
  let grip = null,
    progress = 0,
    turn = 0,
    dipFrame = 0,
    auto = false,
    prevTime = 0;
  let frozen,
    wet,
    wetAt = 0,
    priorPrint = null,
    soloKind = 'fan';
  const dialogUI = { make, button, modal, row, back: paletteDialog };
  const rituals = RippleRituals.create({
    ui: dialogUI,
    content,
    pop,
    swatches,
    getWork: () => work,
    apply: changeBath,
    notify,
    phone,
    poster,
  });
  const describe = (w = activeWork(), pats = activePatterns()) =>
    RippleImpressions.describe(w, pats, Labels.lang);
  let lift = null,
    liftFrame = 0;
  let cardWork = null,
    recipeConsent = false;
  const activeWork = () => archive?.work ?? work;
  const activePatterns = () => archive?.patterns ?? patterns;
  const defaultView = (w) => (w.pair ? 'both' : 'one');
  const typeName = (w) => t(w.pair ? 'pair' : w.kind);
  const bathName = (b) =>
    b.date
      ? t('today') + ' · ' + b.date.slice(5).replace('-', '/')
      : b.palette === -2
        ? t('custom')
        : palettes[b.palette][Labels.lang];
  const newId = () =>
    Array.from(crypto.getRandomValues(new Uint32Array(3)), (x) => x.toString(36)).join('-');
  function fresh(bath, kind = 'fan', pair = false, stamps = ['', '']) {
    return {
      id: newId(),
      created: Date.now(),
      kind,
      pair,
      bath,
      title: bathName(bath),
      stamps,
      ops: [],
      dips: [],
    };
  }
  function make(tag, text, cls = '') {
    const node = document.createElement(tag);
    node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function button(text, handler, cls = 'row') {
    const b = make('button', text, cls);
    b.type = 'button';
    b.onclick = handler;
    return b;
  }
  function row(key, handler, cls = 'row') {
    const b = button(t(key), handler, cls);
    b.id = 'option-' + key;
    content.append(b);
    return b;
  }
  function swatches(parent, colors) {
    parent.replaceChildren(
      ...colors.map((color) => {
        const i = make('i');
        i.style.backgroundColor = color;
        return i;
      }),
    );
  }
  function ping(freq = 500, volume = 0.044) {
    if (!sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const osc = audio.createOscillator(),
        gain = audio.createGain(),
        n = audio.currentTime;
      osc.frequency.setValueAtTime(freq, n);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, n + 0.15);
      gain.gain.setValueAtTime(0.0001, n);
      gain.gain.exponentialRampToValueAtTime(volume, n + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, n + 0.51);
      osc.connect(gain).connect(audio.destination);
      osc.start();
      osc.stop(n + 0.55);
    } catch {}
  }
  function say(txt = '', ms = 3300) {
    clearTimeout(hintTimer);
    $('message').textContent = txt;
    if (ms) hintTimer = setTimeout(() => ($('message').textContent = ''), ms);
  }
  function notify(key, ms = 3200) {
    clearTimeout(toastTimer);
    $('toast').textContent = key ? t(key) : '';
    if (ms) toastTimer = setTimeout(() => notify('', 0), ms);
  }
  function modal(key, ...children) {
    stopLift();
    $('heading').textContent = t(key);
    content.replaceChildren(...children);
    pop.dataset.dialog = key;
    if (mode === 'dip' && (grip || auto)) pauseDip();
    if (!pop.open) pop.showModal();
    pop.scrollTop = 0;
  }
  function confirmBox(key, msg, done, action = key) {
    modal(key, make('p', t(msg)));
    row(
      action,
      () => {
        pop.close();
        done();
      },
      'button',
    );
    row('cancel', () => pop.close());
  }
  $('close').onclick = () => pop.close();
  pop.addEventListener('click', (e) => {
    if (e.target !== pop) return;
    const r = pop.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      pop.close();
  });
  function saveDraft(overwrite = false) {
    if (!db.autoSave || !work || locked || stroke || (!overwrite && !$('conflict').hidden)) return;
    const stage =
      mode === 'dip' ? { dip, progress, turn, scale: Number($('scale').value), priorPrint } : null;
    const data = { work, lang: Labels.lang, sound, lastId, ink, tool, soloKind, stage };
    const write = overwrite ? db.overwriteDraft(data) : db.setDraft(data);
    write
      .then(() => {
        if (overwrite) {
          $('conflict').hidden = true;
          notify('savedDraft');
        }
      })
      .catch((error) => {
        if (error.name === 'DraftConflict') $('conflict').hidden = false;
        else notify('draftError');
      });
  }
  function restoreStage(stage) {
    if (
      !stage ||
      !Number.isInteger(stage.scale) ||
      stage.scale < 38 ||
      stage.scale > 96 ||
      !Number.isFinite(stage.progress) ||
      stage.progress < 0 ||
      stage.progress >= 1 ||
      !Number.isFinite(stage.turn) ||
      Math.abs(stage.turn) > 2.8 ||
      !Array.isArray(stage.dip?.turns) ||
      stage.dip.turns.length !== Math.round(stage.progress * 100) + 1
    )
      return null;
    try {
      const check = project(stage.dip, stage.turn);
      const restored = parse({ ...work, dips: [...work.dips, check] }, true).dips.at(-1);
      restored.turns = stage.dip.turns.slice();
      let previous = null;
      if (stage.priorPrint) {
        const { id, created, dips, lastId } = stage.priorPrint;
        const valid = parse({ ...work, id, created, dips });
        previous = { id, created, dips: valid.dips, lastId: lastId === id ? id : '' };
      }
      return { ...stage, dip: restored, priorPrint: previous };
    } catch {
      return null;
    }
  }
  function historyUI() {
    $('undo').disabled = !past.length;
    $('redo').disabled = !future.length;
  }
  function snap() {
    return {
      state: engine.snapshot(),
      work: { ...work, ops: work.ops.slice() },
      ink,
      tool,
    };
  }
  function record() {
    past.push(snap());
    if (past.length > 14) past.shift();
    future = [];
    historyUI();
    return past.at(-1);
  }
  function step(from, to) {
    if (!from.length || stroke || mode !== 'paint') return;
    to.push(snap());
    const old = from.pop();
    if (work.bath === old.work.bath) work.ops = old.work.ops;
    else work = { ...old.work };
    ink = old.ink;
    tool = old.tool;
    spent = Recipe.logSize(work.ops);
    engine.restore(old.state);
    ui();
    paint();
    say();
    wake();
    saveDraft();
  }
  function changeBath(bath, meta = {}) {
    if (stroke) return;
    cancelAnimationFrame(rippleId);
    pen.clearRect(0, 0, mask.width, mask.height);
    if (work.bath.w !== bath.w || work.bath.h !== bath.h) {
      past = [];
      future = [];
    } else record();
    if (meta.pair && !work.pair) soloKind = work.kind;
    const stamps = work.duet ? ['', ''] : work.stamps;
    work = { ...fresh(bath, work.kind, work.pair, stamps), ...meta };
    if (meta.season !== undefined) work.title = RippleCalendar.edition(meta.season, Labels.lang).title;
    if (meta.fortune) work.title = t('personal');
    lastId = '';
    ink = bath.colors.length === 3 ? 0 : 3;
    tool = spent = 0;
    engine = create(bath);
    inMotion = false;
    fit();
    paint();
    ui();
    saveDraft();
    say(
      bath.empty ? t('start') : meta.fortune ? t('dailyLater') : meta.pair ? t('duetHint') : work.title,
    );
  }
  function addAction(a) {
    const ops = work.ops;
    spent += Recipe.cost(a);
    // Replace the last item rather than mutating history snapshots.
    if (a[0] === 3 && ops.at(-1)?.[0] === 3) ops[ops.length - 1] = [3, ops.at(-1)[1] + a[1]];
    else ops.push(a);
  }
  const room = () => spent <= Recipe.maxCost - 8 && work.ops.length < 2700;
  function paint() {
    pool.getContext('2d').drawImage(engine.canvas, 0, 0);
  }
  function wake() {
    inMotion = true;
    if (!frame) frame = requestAnimationFrame(loop);
  }
  function loop(now) {
    frame = 0;
    if (mode !== 'paint' || locked || !inMotion) return;
    const dt = now - lastTick;
    if (dt >= 39) {
      lastTick = now;
      if (stroke?.tool === 0) {
        grow(now);
        if (stroke.radius >= stroke.max) return;
      } else if (!pop.open && room() && engine.tick()) {
        addAction([3, 1]);
        paint();
      } else {
        inMotion = false;
        if (!stroke) saveDraft();
        return;
      }
    }
    frame = requestAnimationFrame(loop);
  }
  pop.addEventListener('close', () => {
    if (mode === 'paint') wake();
    if (mode === 'dip') gripLabel();
  });
  function selectTool(n, tip = true) {
    tool = n;
    tools.forEach((id, i) => $(id).setAttribute('aria-pressed', i === n));
    if (tip) {
      say(t(['start', 'tip1', 'tip2'][n]));
      saveDraft();
    }
  }
  function paintWells() {
    const colors = work.bath.colors;
    $('colors').replaceChildren(
      ...colors.map((hex, index) => {
        const b = button(
          '',
          () => {
            if (stroke) return;
            ink = index;
            selectTool(0, false);
            paintWells();
            ping(404 + index * 47, 0.024);
            saveDraft();
          },
          'well',
        );
        b.style.setProperty('--paint', hex);
        b.title = b.ariaLabel = t('ink') + ' ' + (index + 1) + ' · ' + hex.toUpperCase();
        b.setAttribute('aria-pressed', index === ink);
        return b;
      }),
    );
  }
  function fit() {
    const { w, h } = work.bath;
    if (pool.width !== w || pool.height !== h) {
      pool.width = w;
      pool.height = h;
    }
    if (mask.width !== w || mask.height !== h) {
      mask.width = w;
      mask.height = h;
    }
  }
  function bounds() {
    const r = pool.getBoundingClientRect(),
      s = Math.max(r.width / pool.width, r.height / pool.height);
    const w = r.width / s,
      h = r.height / s;
    return { r, s, w, h, x: (pool.width - w) / 2, y: (pool.height - h) / 2 };
  }
  function point(e) {
    const { r, s, x, y } = bounds();
    return [
      clamp(Math.round((e.clientX - r.left) / s + x), 0, pool.width - 1),
      clamp(Math.round((e.clientY - r.top) / s + y), 0, pool.height - 1),
    ];
  }
  // A glass bead follows the mouse just above the surface. The contact rings
  // are a separate overlay, so they never become part of a print or undo state.
  let rippleId = 0;
  function rings(x, y, amount = 0) {
    cancelAnimationFrame(rippleId);
    const start = performance.now(),
      s = clamp(1 / bounds().s, 0.68, 2.2);
    const surface = engine;
    const wave = (now) => {
      if (mode !== 'paint' || surface !== engine) return;
      const k = clamp((now - start) / 820, 0, 1);
      pen.clearRect(0, 0, mask.width, mask.height);
      if (k >= 1) return;
      RippleOptics.refract(pen, engine.pixels(), x, y, amount, k, s);
      rippleId = requestAnimationFrame(wave);
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) rippleId = requestAnimationFrame(wave);
  }
  function bead(x, y) {
    if (mode !== 'paint' || tool || stroke) return;
    cancelAnimationFrame(rippleId);
    pen.clearRect(0, 0, mask.width, mask.height);
    const s = clamp(1 / bounds().s, 0.68, 2.2);
    pen.save();
    pen.translate(x, y);
    pen.scale(s, s);
    pen.fillStyle = '#4a250751';
    pen.beginPath();
    pen.ellipse(0, 1, 5, 2.6, 0, 0, Math.PI * 2);
    pen.fill();
    for (let i = 1; i < 4; i++) {
      pen.beginPath();
      pen.ellipse(0, 0, i * 7.3, i * 2.6, 0, 0, Math.PI * 2);
      pen.strokeStyle = '#30170845';
      pen.lineWidth = 2;
      pen.stroke();
      pen.strokeStyle = '#fff5d9af';
      pen.lineWidth = 0.84;
      pen.stroke();
    }
    pen.translate(0, -21);
    const g = pen.createRadialGradient(-3, -4, 0, 0, 0, 11);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.25, work.bath.colors[ink]);
    g.addColorStop(0.78, work.bath.colors[ink]);
    g.addColorStop(1, '#37220d');
    pen.fillStyle = g;
    pen.strokeStyle = '#ffefc4';
    pen.lineWidth = 0.9;
    pen.beginPath();
    pen.arc(0, 0, 10.6, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = '#ffffffdf';
    pen.beginPath();
    pen.ellipse(-4, -4, 2.7, 1.5, -0.67, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  pool.onpointerleave = () => {
    if (mode === 'paint' && !stroke) pen.clearRect(0, 0, mask.width, mask.height);
  };
  function grow(now) {
    const s = stroke;
    const radius = Math.max(1, Math.round(s.max * (0.33 + 0.67 * clamp((now - s.start) / 1110, 0, 1))));
    if (radius === s.radius) return;
    if (s.radius) engine.restore(s.state);
    s.radius = radius;
    engine.drop(s.x, s.y, radius, s.ink);
    paint();
  }
  function begin(x, y, id) {
    if (mode !== 'paint' || stroke || locked) return;
    if (!room()) {
      notify('limit');
      return;
    }
    const { state } = record(),
      b = bounds();
    stroke = {
      id,
      tool,
      ink,
      x,
      y,
      state,
      start: performance.now(),
      radius: 0,
      max: Math.round(Math.min(b.w, b.h) * 0.19),
    };
    say();
    cancelAnimationFrame(rippleId);
    pen.clearRect(0, 0, mask.width, mask.height);
    if (!tool) {
      grow(stroke.start);
      ping(360 + ink * 39);
    }
    wake();
  }
  function line(x, y, tap = false) {
    const s = stroke;
    if (!s || !s.tool) return;
    const dist = Math.hypot(x - s.x, y - s.y);
    if (dist < 4 && !tap) return;
    const segments = Math.max(1, Math.ceil(dist / 112));
    const ox = s.x,
      oy = s.y;
    for (let i = 1; i <= segments; i++) {
      if (!room()) {
        notify('limit');
        break;
      }
      const nx = Math.round(ox + ((x - ox) * i) / segments),
        ny = Math.round(oy + ((y - oy) * i) / segments);
      const a = [s.tool, s.x, s.y, nx, ny];
      Recipe.apply(engine, a);
      addAction(a);
      s.x = nx;
      s.y = ny;
      s.moved = true;
    }
    paint();
    wake();
  }
  function finish() {
    if (!stroke) return;
    if (!stroke.tool) {
      addAction([0, stroke.x, stroke.y, stroke.radius, stroke.ink]);
      rings(stroke.x, stroke.y, stroke.radius);
    } else if (!stroke.moved) line(stroke.x, stroke.y, true);
    stroke = null;
    saveDraft();
    wake();
  }
  pool.onpointerdown = (e) => {
    if (e.button || stroke || drag || locked) return;
    pool.setPointerCapture(e.pointerId);
    if (mode === 'dip' && !auto && !grip && progress === 0) {
      drag = e.pointerId;
      position(...point(e));
    } else begin(...point(e), e.pointerId);
  };
  pool.onpointermove = (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) bead(...point(e));
    if (drag === e.pointerId && progress === 0) position(...point(e));
    if (stroke?.id === e.pointerId) line(...point(e));
  };
  pool.onpointerup =
    pool.onpointercancel =
    pool.onlostpointercapture =
      (e) => {
        if (stroke?.id === e.pointerId) finish();
        if (drag === e.pointerId) {
          drag = null;
          saveDraft();
        }
      };
  function showBlank(c, kind, pair, pattern, season = work.season) {
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const scale = c.width / 1000;
    if (pair) {
      object(g, c.width * 0.34, c.height * 0.43, scale * 0.64, 0.3, 'fan', pattern, '', 0, season);
      object(g, c.width * 0.66, c.height * 0.62, scale * 0.64, -0.3, 'fan', pattern, '', 0, season);
    } else object(g, c.width / 2, c.height / 2, scale, 0, kind, pattern, '', 0, season);
  }
  function calendarUI() {
    const d = day(),
      index = RippleCalendar.term(d),
      current = RippleCalendar.edition(index, Labels.lang);
    $('today').setAttribute('aria-pressed', work.bath.date === d || work.fortune === d);
    swatches($('today').querySelector('.swatches'), daily(d));
    $('season').querySelector('span').textContent = current.label;
    $('today').querySelector('.mini-luck').textContent = t('shortLuck');
    $('season').title = $('season').ariaLabel = t('seasons') + ' · ' + current.label;
    $('season').setAttribute('aria-pressed', index === work.season);
  }
  function ui() {
    const editing = mode === 'paint',
      dipping = mode === 'dip',
      result = mode === 'result',
      gallery = mode === 'gallery';
    $('studio').hidden = !editing && !dipping;
    $('art').hidden = !result;
    $('galleryView').hidden = !gallery;
    $('studio').classList.toggle('dipping', dipping);
    $('blank').disabled = dipping;
    $('framing').hidden = !dipping;
    $('remount').hidden = !result;
    $('serial').hidden = !result;
    $('season').hidden = !editing;
    $('duet').hidden = !editing || !work.pair;
    $('remount').disabled = savePending;
    $('twin').hidden = !editing;
    $('twin').setAttribute('aria-pressed', work.pair);
    $('studio').classList.toggle('paired', work.pair);
    $('gallery').disabled = savePending;
    $('label').disabled = $('sign').disabled = $('edit').disabled = $('redoDip').disabled = savePending;
    $('footPaint').hidden = !editing;
    $('footDip').hidden = !dipping;
    $('footResults').hidden = !result;
    $('galleryFoot').hidden = !gallery;
    $('today').hidden = !editing;
    $('gallery').hidden = gallery || dipping;
    $('sound').innerHTML = icon(sound ? 'audio' : 'mute');
    $('sound').setAttribute('aria-pressed', sound);
    if (editing || dipping) {
      calendarUI();
      for (const id of ['kind', 'choose']) {
        $(id).replaceChildren(document.createTextNode(typeName(work)));
        $(id).insertAdjacentHTML('beforeend', icon('down'));
      }
      if (!dipping) showBlank($('blank').querySelector('canvas'), work.kind, work.pair, null);
      paintWells();
      historyUI();
      selectTool(tool, false);
    }
    if (result) {
      const w = activeWork(),
        saved = (!!archive && !archive.copy) || lastId === w.id;
      const info = describe(w);
      $('serial').textContent = info.serial;
      $('remount').innerHTML = icon(w.pair ? 'frame' : 'switch') + t(w.pair ? 'pairPhoto' : 'remount');
      $('remount').title = t(w.pair ? 'pairPhoto' : 'remount');
      const insight = $('insight');
      insight.replaceChildren(make('span', info.bond || info.verse));
      insight.insertAdjacentHTML('beforeend', icon('down'));
      $('label').replaceChildren(make('span', w.title));
      $('label').insertAdjacentHTML('beforeend', icon('pencil'));
      $('edit').innerHTML = icon('left') + t(archive ? 'gallery' : 'edit');
      $('redoDip').hidden = false;
      $('redoDip').title = $('redoDip').ariaLabel = t(archive ? 'retry' : 'redoDip');
      $('remove').hidden = !archive || archive.copy || phone() || db.readOnly;
      $('collect').disabled = saved || savePending;
      $('collect').setAttribute('aria-pressed', saved);
      $('collect').innerHTML = icon('heart') + t(saved ? 'saved' : savePending ? 'working' : 'collect');
      $('share').hidden = !supported('ui.reviewContext');
      variants();
      display();
    }
  }
  function variants() {
    const w = activeWork();
    $('variant').replaceChildren(
      ...(w.pair ? ['both', 'left', 'right', 'w1', 'w2'] : ['one', 'wall']).map((k) => {
        const b = button(
          k === 'one' ? typeName(w) : t(k),
          () => {
            view = k;
            variants();
            display();
          },
          '',
        );
        b.setAttribute('aria-pressed', view === k);
        b.dataset.view = k;
        return b;
      }),
    );
  }
  function display(light = 0) {
    if (mode !== 'result') return;
    const c = $('reveal'),
      b = c.getBoundingClientRect(),
      s = Math.min(2, devicePixelRatio, 2200 / Math.max(1, b.width, b.height));
    const w = Math.round(b.width * s),
      h = Math.round(b.height * s);
    if (!w || !h) return;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    if (lift) {
      lift.effect.draw(c, lift.phase);
      return;
    }
    compose(c, activeWork(), activePatterns(), view, light);
  }
  let shine = 0;
  $('reveal').onpointermove = (e) => {
    if (shine || lift) return;
    const r = $('reveal').getBoundingClientRect();
    shine = requestAnimationFrame(() => {
      shine = 0;
      display(clamp((2 * (e.clientX - r.left)) / r.width - 1, -1, 1));
    });
  };
  function position(x, y) {
    const b = bounds(),
      size = Math.max(16, Math.round((Math.min(b.w, b.h) * Number($('scale').value)) / 100)),
      r = size / 2 + 1;
    dip = {
      x: Math.round(clamp(x, b.x + r, b.x + b.w - r)),
      y: Math.round(clamp(y, b.y + r, b.y + b.h - r)),
      size,
      turns: [0],
    };
    wet = null;
    drawDip();
  }
  function project(at, angle) {
    const turns = at.turns.slice();
    while (turns.length < 101) turns.push(Math.round(angle * 100));
    return { ...at, turns };
  }
  function gripLabel() {
    $('grip').querySelector('span').textContent = t(
      auto ? 'pauseDip' : progress && !grip ? 'resume' : 'grip',
    );
    $('restart').hidden = !progress || !!grip || auto;
    $('scale').disabled = !!progress || !!grip || auto;
    $('scaleValue').textContent = $('scale').value + '%';
  }
  function drawDip(force = false) {
    const now = performance.now();
    // Forecast unseen rows with the current angle. Never show the other player's print.
    if (force || !wet || (progress && now - wetAt >= 60)) {
      wetAt = now;
      wet = transfer(
        engine.canvas,
        project(dip, turn),
        work.bath,
        force && progress ? Math.min(dip.size, 600) : 304,
        frozen,
      ).dest;
      if ($('blank').offsetWidth) showBlank($('blank').querySelector('canvas'), work.kind, false, wet);
    }
    pen.clearRect(0, 0, mask.width, mask.height);
    guide(pen, work.kind, dip, progress, turn, wet, work.season);
    $('progress').style.transform = 'scaleX(' + progress + ')';
    $('dip-info').textContent =
      (work.pair ? t(work.dips.length ? 'last' : 'first') + ' · ' : '') +
      Math.round(progress * 100) +
      '%';
    if (!auto && !grip) gripLabel();
  }
  function fitDip() {
    // After rotating a device, keep a partly printed object in view without
    // moving it to another area of the bath.
    const b = bounds();
    const r = dip.size / 2;
    if (dip.x - r >= b.x && dip.x + r <= b.x + b.w && dip.y - r >= b.y && dip.y + r <= b.y + b.h)
      return centerBath();
    for (const c of [pool, mask]) {
      const x = pool.width - b.w,
        y = pool.height - b.h;
      const offset = (v, dimension, extent) =>
        dimension > 0.001 ? clamp((v - extent / 2) / dimension, 0, 1) : 0.5;
      const small = dip.size > b.w || dip.size > b.h;
      c.style.objectFit = small ? 'contain' : '';
      c.style.objectPosition = small
        ? ''
        : offset(dip.x, x, b.w) * 100 + '% ' + offset(dip.y, y, b.h) * 100 + '%';
    }
  }
  function centerBath() {
    for (const c of [pool, mask]) {
      c.style.objectPosition = '';
      c.style.objectFit = '';
    }
  }
  function pauseDip() {
    cancelAnimationFrame(dipFrame);
    grip = drag = null;
    auto = false;
    angleKey = prevTime = 0;
    drawDip(true);
    say(t(progress ? 'pause' : 'tip3'), 0);
    saveDraft();
  }
  function stopDip() {
    cancelAnimationFrame(dipFrame);
    grip = drag = null;
    prevTime = turn = progress = angleKey = 0;
    auto = false;
    centerBath();
    frozen = wet = null;
    pen.clearRect(0, 0, mask.width, mask.height);
  }
  function startDip(second = false, stage = null) {
    if (stroke || locked || archive || savePending) return;
    if (work.bath.empty && !work.ops.some((op) => op[0] === 0)) {
      notify('plain');
      return;
    }
    stopDip();
    if (stage) priorPrint = stage.priorPrint;
    else if (!second) {
      const { dips, created, id } = work;
      priorPrint = mode === 'result' ? { dips, created, id, lastId } : null;
      patterns = [];
      work.dips = [];
      work.id = newId();
      lastId = '';
    }
    mode = 'dip';
    ui();
    frozen = engine.canvas.getContext('2d').getImageData(0, 0, pool.width, pool.height).data;
    if (stage) {
      $('scale').value = stage.scale;
      dip = stage.dip;
      progress = stage.progress;
      turn = stage.turn;
      if (progress) {
        fitDip();
        drawDip(true);
      } else position(dip.x, dip.y);
    } else {
      $('scale').value = 82;
      position(pool.width * (work.pair ? (second ? 0.62 : 0.38) : 0.5), pool.height / 2);
    }
    say(t(progress ? 'pause' : 'tip3'), 0);
    saveDraft();
    if (second && !progress) {
      modal('waiting', make('p', t('explain')));
      row('second', () => pop.close(), 'button');
    }
  }
  function animateDip(now) {
    if (mode !== 'dip' || (!grip && !auto)) return;
    const dt = prevTime ? Math.min(65, now - prevTime) : 0;
    prevTime = now;
    progress = Math.min(1, progress + dt / 2750);
    turn = clamp(turn + angleKey * dt * 0.0014, -2.8, 2.8);
    while (dip.turns.length <= Math.round(progress * 100)) dip.turns.push(Math.round(turn * 100));
    if (progress < 1) drawDip();
    if (progress < 1) {
      dipFrame = requestAnimationFrame(animateDip);
      return;
    }
    work.dips.push(dip);
    stopDip();
    ping(513);
    setTimeout(() => ping(730, 0.032), 180);
    if (work.pair && work.dips.length === 1) {
      startDip(true);
      return;
    }
    priorPrint = null;
    work.created = Date.now();
    patterns = work.dips.map((p) => transfer(engine.canvas, p, work.bath));
    if (!work.manualTitle) work.title = describe(work, patterns).title;
    reveal(true);
    saveDraft();
    if (work.fortune) rituals.seal(work, patterns);
  }
  function stopLift() {
    if (!lift) return;
    cancelAnimationFrame(liftFrame);
    lift = null;
    $('skip').hidden = true;
    $('art').classList.remove('lifting');
    display();
  }
  function playLift() {
    const started = performance.now();
    lift = { effect: RippleLift.create(work, patterns, engine.canvas), phase: 0 };
    $('skip').hidden = false;
    $('art').classList.add('lifting');
    display();
    let sounded = false;
    const advance = (now) => {
      if (!lift || mode !== 'result') return stopLift();
      lift.phase = clamp((now - started) / 2200, 0, 1);
      if (lift.phase >= 1) return stopLift();
      if (lift.phase > 0.59 && !sounded) {
        sounded = true;
        ping(880, 0.016);
      }
      try {
        display();
      } catch {
        return stopLift();
      }
      liftFrame = requestAnimationFrame(advance);
    };
    liftFrame = requestAnimationFrame(advance);
  }
  function reveal(freshPrint = false) {
    mode = 'result';
    view = defaultView(activeWork());
    ui();
    say();
    const c = $('reveal');
    c.classList.remove('entrance');
    void c.offsetWidth;
    if (freshPrint && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      try {
        playLift();
      } catch {
        stopLift();
        display();
      }
    } else c.classList.add('entrance');
  }
  function runDip(e) {
    if (mode !== 'dip' || grip || pop.open || drag != null) return;
    if (auto) return pauseDip();
    if (e) {
      $('grip').setPointerCapture(e.pointerId);
      grip = { id: e.pointerId, x: e.clientX, angle: turn, start: performance.now(), moved: false };
    } else auto = true;
    gripLabel();
    say();
    ping(292, 0.02);
    prevTime = 0;
    cancelAnimationFrame(dipFrame);
    dipFrame = requestAnimationFrame(animateDip);
  }
  $('grip').onpointerdown = (e) => {
    if (!e.button) {
      e.preventDefault();
      runDip(e);
    }
  };
  $('grip').onpointermove = (e) => {
    if (grip?.id !== e.pointerId) return;
    const diff = (e.clientX - grip.x) / Math.min(window.innerWidth * 0.36, 370);
    if (Math.abs(diff) > 0.02) grip.moved = true;
    turn = clamp(grip.angle + diff * 3.6, -2.8, 2.8);
  };
  $('grip').onpointerup =
    $('grip').onpointercancel =
    $('grip').onlostpointercapture =
      (e) => {
        if (grip?.id !== e.pointerId) return;
        if (e.type === 'pointerup' && !grip.moved && performance.now() - grip.start < 280) auto = true;
        else return pauseDip();
        grip = null;
        gripLabel();
      };
  $('grip').onclick = (e) => {
    if (!e.detail) runDip();
  };
  function leaveDip() {
    if (grip || auto) pauseDip();
    if (work.pair && work.dips.length) confirmBox('discard', 'discardText', edit, 'discardConfirm');
    else edit();
  }
  function edit() {
    if (archive) return browse(galleryPage);
    stopDip();
    if (priorPrint) {
      const { lastId: saved, ...original } = priorPrint;
      Object.assign(work, original);
      lastId = saved;
      priorPrint = null;
      patterns = work.dips.map((p) => transfer(engine.canvas, p, work.bath));
      reveal();
      saveDraft();
      return;
    }
    mode = 'paint';
    patterns = [];
    work.dips = [];
    work.id = newId();
    lastId = '';
    ui();
    paint();
    say();
    saveDraft();
    wake();
  }
  function leaveResult() {
    if (savePending) return notify('notSaved');
    if (!archive?.copy && (archive || work.id === lastId)) return edit();
    const go = archive ? 'gallery' : 'continue';
    modal('unsavedTitle', make('p', t('unsaved')));
    if (!db.readOnly)
      row(
        'keepFirst',
        () => {
          pop.close();
          collect(edit);
        },
        'button',
      );
    row(go, () => {
      pop.close();
      edit();
    });
    row('cancel', () => pop.close());
  }
  function choose() {
    if (mode !== 'paint' || stroke) return;
    modal('objects');
    const grid = make('div', null, 'grid');
    const side = Math.min(pool.width, pool.height),
      texture = canvas(380, 380);
    texture
      .getContext('2d')
      .drawImage(
        engine.canvas,
        (pool.width - side) / 2,
        (pool.height - side) / 2,
        side,
        side,
        0,
        0,
        380,
        380,
      );
    for (const k of ['fan', 'pair', ...kinds.slice(1)]) {
      const b = button(
        t(k),
        () => {
          if (!work.pair) soloKind = work.kind;
          if (k !== 'pair' && work.duet) {
            work.stamps = ['', ''];
            delete work.duet;
          }
          work.kind = k === 'pair' ? 'fan' : k;
          work.pair = k === 'pair';
          pop.close();
          ui();
          saveDraft();
          say(work.pair ? t('pairTip') : typeName(work));
          ping();
        },
        'pick',
      );
      const c = canvas(220, 308);
      showBlank(c, k === 'pair' ? 'fan' : k, k === 'pair', texture);
      b.setAttribute('aria-pressed', (work.pair ? 'pair' : work.kind) === k);
      b.dataset.kind = k;
      b.prepend(c);
      grid.append(b);
    }
    content.append(grid, make('p', t('pairTip')));
  }
  function paletteDialog() {
    modal('palette');
    for (const index of [-1, ...palettes.keys()]) {
      const b = base(index, pool.width, pool.height);
      const r = button(bathName(b), () => {
        pop.close();
        changeBath(b);
      });
      r.setAttribute('aria-pressed', b.palette === work.bath.palette && b.date === work.bath.date);
      const list = make('span', null, 'swatches');
      swatches(list, b.colors);
      r.append(list);
      content.append(r);
    }
    const custom = row(
      'custom',
      () =>
        RippleStudio.mix({
          bath: work.bath,
          ink,
          ui: dialogUI,
          apply: (b) => {
            pop.close();
            changeBath(b);
          },
        }),
      'outlined',
    );
    custom.insertAdjacentHTML('afterbegin', icon('mix'));
    const duo = row('romance', rituals.romance, 'outlined');
    duo.insertAdjacentHTML('afterbegin', icon('hearts'));
    const bar = make('div', null, 'names palette-top');
    bar.append(custom, duo);
    content.prepend(bar);
    content.append(make('p', t('change')));
  }
  function poster() {
    if (host && !supported('media.export')) {
      modal('poster', make('p', t('unsupported')));
      return;
    }
    RippleStudio.poster({
      work: activeWork(),
      patterns: activePatterns(),
      save: savePng,
      ui: dialogUI,
    });
  }
  function clearBath() {
    modal('clear');
    for (const key of ['fresh', 'reset'])
      row(key, () => {
        pop.close();
        const next = base(
          work.bath.palette,
          pool.width,
          pool.height,
          key === 'fresh',
          work.bath.colors,
        );
        if (work.fortune) next.seed = work.bath.seed;
        changeBath(next, { season: work.season, fortune: work.fortune });
      });
  }
  function soundSwitch() {
    sound = !sound;
    ui();
    saveDraft();
    ping();
  }
  function help() {
    modal('help', make('p', t('how')), make('p', t('how2')), make('p', t('modesHelp')));
    row(sound ? 'soundOn' : 'soundOff', () => {
      soundSwitch();
      help();
    });
    row('lang', () => {
      const original = bathName(work.bath);
      Labels.apply(1 - Labels.lang);
      if (work.title === original && !work.dips.length) work.title = bathName(work.bath);
      say();
      ui();
      if (mode === 'dip') drawDip(true);
      saveDraft();
      if (mode === 'gallery') browse(galleryPage);
      help();
    });
    if (!host && !archive?.copy && mode !== 'dip' && !savePending) row('import', pickFile);
    if (host) content.append(make('p', t('videoHelp')));
  }
  function sign() {
    const w = activeWork();
    modal('sign');
    const form = make('div');
    const field = (key, value, length) => {
      const label = make('label', t(key)),
        input = make('input');
      input.id = 'input-' + key;
      input.value = value;
      input.maxLength = length;
      input.autocomplete = 'off';
      label.append(input);
      form.append(label);
      return input;
    };
    const title = field('title', w.title, 32);
    const suggested = describe(w).title;
    const use = button(
      t('titleHint') + ' · ' + suggested,
      () => {
        title.value = suggested;
      },
      'suggested',
    );
    use.title = t('useTitle');
    form.append(use);
    const first = field(w.pair ? 'stamp1' : 'stamp', w.stamps[0], 8);
    const second = w.pair ? field('stamp2', w.stamps[1], 8) : null;
    const clean = (input) => input.value.replace(/[\x00-\x1f\x7f-\x9f]/g, '').trim();
    const seal = (input) => [...clean(input)].slice(0, 4).join('');
    const save = make('button', t('apply'), 'button');
    save.id = 'apply';
    form.append(make('p', t('stampHint')), save);
    form.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) save.click();
    };
    save.onclick = (e) => {
      e.preventDefault();
      const edits = {
        title: clean(title) || suggested,
        manualTitle: !!clean(title) && clean(title) !== suggested,
        stamps: [seal(first), second ? seal(second) : ''],
      };
      pop.close();
      if (edits.title === w.title && edits.stamps.every((stamp, i) => stamp === w.stamps[i])) return;
      if (archive) {
        archive.work = { ...w, ...edits, id: archive.copy ? w.id : newId(), created: Date.now() };
        archive.copy = true;
      } else {
        Object.assign(work, edits);
        if (lastId === work.id) work.id = newId();
        saveDraft();
      }
      ui();
    };
    content.append(form);
    first.focus();
  }
  function preview(w, pats) {
    return output(w, pats, defaultView(w), true).toDataURL('image/jpeg', 0.89);
  }
  async function collect(afterSave) {
    if (savePending || locked) return;
    if (db.readOnly) {
      notify('readOnly');
      return;
    }
    const w = structuredClone(activeWork());
    if (phone()) {
      modal('phone', make('p', w.title));
      row(
        'collect',
        () => {
          pop.close();
          save();
        },
        'button',
      );
      return;
    }
    await save();
    async function save() {
      savePending = true;
      let saved = false;
      ui();
      try {
        await db.save(w, preview(w, activePatterns()));
        if (work.id === w.id) {
          lastId = w.id;
          saveDraft();
        }
        if (archive?.work.id === w.id) archive.copy = false;
        saved = true;
        notify('saved');
      } catch {
        notify('storeError');
      } finally {
        savePending = false;
        ui();
        if (saved && typeof afterSave === 'function') afterSave();
      }
    }
  }
  async function restorePrint(w) {
    const bar = make('progress');
    bar.max = 1;
    bar.value = 0;
    bar.ariaLabel = t('loading');
    const abort = new AbortController();
    modal('loading', bar);
    row('cancel', () => pop.close());
    const stop = () => {
      if (!pop.open) abort.abort();
    };
    pop.addEventListener('close', stop);
    try {
      const engine = await Recipe.build(w, {
        signal: abort.signal,
        onProgress: (value) => (bar.value = value),
      });
      if (!pop.open || !bar.isConnected) return null;
      return engine;
    } catch (error) {
      if (abort.signal.aborted) return null;
      throw error;
    } finally {
      pop.removeEventListener('close', stop);
      if (pop.open && bar.isConnected) pop.close();
    }
  }
  async function openWork(id) {
    if (locked) return;
    locked = true;
    notify('opening', 0);
    try {
      const w = parse(await db.get(id));
      notify('');
      const bath = await restorePrint(w);
      if (!bath) return;
      archive = { work: w, patterns: w.dips.map((p) => transfer(bath.canvas, p, w.bath)) };
      notify('');
      reveal();
    } catch {
      notify('loadError');
    } finally {
      locked = false;
    }
  }
  async function browse(page = 0) {
    if (locked || savePending) return;
    if (stroke) finish();
    stopLift();
    if (mode !== 'gallery' && !archive) returnTo = mode;
    archive = null;
    mode = 'gallery';
    ui();
    galleryPage = page;
    const shelf = $('shelf');
    shelf.replaceChildren();
    shelf.scrollTop = 0;
    $('count').textContent = '';
    $('pageNumber').textContent = '';
    $('prev').disabled = $('next').disabled = true;
    try {
      const rows = await db.list(12 * page, 13);
      if (mode !== 'gallery' || page !== galleryPage) return;
      if (page && !rows.length) return browse(page - 1);
      $('prev').disabled = !page;
      $('next').disabled = rows.length <= 12;
      $('pageNumber').textContent = String(page + 1).padStart(2, '0');
      $('count').textContent = rows.length
        ? page * 12 + 1 + ' – ' + (page * 12 + Math.min(rows.length, 12))
        : '';
      if (!rows.length) {
        const section = make('div', null, 'empty'),
          blank = canvas(300, 420);
        showBlank(blank, 'fan', false, null);
        section.append(
          blank,
          make('h2', t('empty')),
          make('p', t('emptyHint'), 'sm'),
          button(t('studio'), leaveGallery, 'button'),
        );
        shelf.append(section);
        return;
      }
      for (const item of rows.slice(0, 12)) {
        const el = button('', () => openWork(item.id), 'piece');
        const image = make('img');
        image.alt = typeName(item);
        const date = new Date(item.created).toLocaleDateString(Labels.lang ? 'zh-CN' : 'en-US');
        el.append(image, make('span', item.title), make('small', typeName(item) + ' · ' + date));
        el.append(make('small', RippleImpressions.serialFor(item.id), 'number'));
        shelf.append(el);
        let url = await db.preview(item.id).catch(() => null);
        if (!el.isConnected) return;
        if (!url) {
          try {
            const w = parse(await db.get(item.id)),
              bath = await Recipe.build(w);
            url = preview(
              w,
              w.dips.map((p) => transfer(bath.canvas, p, w.bath, 490)),
            );
          } catch {
            image.alt = t('loadError');
          }
        }
        if (url) image.src = url;
      }
    } catch {
      notify('galleryError');
    }
  }
  function leaveGallery() {
    if (locked) return;
    mode = returnTo || 'paint';
    view = defaultView(work);
    archive = null;
    ui();
    if (mode === 'paint') wake();
  }
  function remove() {
    const id = archive.work.id;
    confirmBox('remove', 'removeText', async () => {
      try {
        await db.remove(id);
        if (id === lastId) {
          lastId = '';
          saveDraft();
        }
        browse(galleryPage);
      } catch {
        notify('storeError');
      }
    });
  }
  function download(blob, name) {
    const link = make('a');
    link.download = name;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
  async function exportPng() {
    const w = activeWork();
    await savePng(output(w, activePatterns(), view), w.kind + '-' + view);
  }
  async function savePair() {
    const work = structuredClone(activeWork()),
      patterns = activePatterns();
    const name = 'Ripple-Twin-Fans.zip';
    const images = [
      ['both', 'Pair'],
      ['w1', 'Left-wallpaper'],
      ['w2', 'Right-wallpaper'],
    ];
    const files = [];
    pop.close();
    notify('saving', 0);
    $('save').disabled = true;
    try {
      for (const [variant, part] of images) {
        const c = output(work, patterns, variant);
        const name = 'Ripple-' + part + '.png';
        if (host) files.push({ name, dataUrl: c.toDataURL('image/png') });
        else files.push({ name, blob: await new Promise((r) => c.toBlob(r, 'image/png')) });
        // Release each large surface before rendering the next.
        c.width = c.height = 1;
      }
      if (host) {
        const result = await host.media.export({ name, files });
        if (result?.downloaded === false) return notify('cancelled');
      } else download(await RippleEncoder.zip(files), name);
      notify('exported');
    } catch {
      notify('fail');
    } finally {
      $('save').disabled = false;
    }
  }
  async function savePng(c, tag) {
    const name = 'Ripple-' + tag + '.png';
    pop.close();
    notify('saving', 0);
    try {
      if (host) {
        const result = await host.media.export({ name, dataUrl: c.toDataURL('image/png') });
        if (result?.downloaded === false) return notify('cancelled');
      } else {
        const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
        if (!blob) throw Error();
        download(blob, name);
      }
      notify('exported');
    } catch {
      notify('fail');
    }
  }
  function replayFile() {
    const w = activeWork(),
      name = 'Ripple-' + w.kind + '.json';
    const text = JSON.stringify({ format: 'ripple/1', work: w });
    pop.close();
    if (host)
      host.files
        .save({ name, text })
        .then((result) => notify(result?.downloaded === false ? 'cancelled' : 'exported'))
        .catch(() => notify('fail'));
    else download(new Blob([text], { type: 'application/json' }), name);
  }
  function pickFile() {
    const file = make('input');
    file.type = 'file';
    file.accept = '.json';
    file.onchange = () => openFile(file.files?.[0]);
    file.click();
  }
  async function openFile(f) {
    if (!f || locked || savePending || archive?.copy) return;
    try {
      if (f.size > 110 * 1024) throw Error();
      const data = JSON.parse(await f.text());
      if (data?.format !== 'ripple/1') throw Error();
      const w = parse(data.work);
      locked = true;
      const bath = await restorePrint(w);
      if (!bath) return;
      const editor = { work: w, patterns: w.dips.map((p) => transfer(bath.canvas, p, w.bath)) };
      notify('');
      play(false, editor);
    } catch {
      pop.close();
      notify('bad');
    } finally {
      locked = false;
    }
  }
  function exportMenu() {
    modal('save');
    if (!host || supported('media.export')) {
      const dims =
        view === 'both'
          ? '2160 × 1620'
          : ['one', 'left', 'right'].includes(view)
            ? '1440 × 1920'
            : '1170 × 2535';
      row('image', exportPng).append(make('small', dims + ' · PNG'));
      if (activeWork().pair) row('pairSet', savePair).append(make('small', '3 PNG · ZIP'));
      row('poster', poster).append(make('small', '1440 × 1920 · PNG'));
    }
    if (!host) row('movie', () => play(true));
    if (!host || supported('files.save')) row('recipe', replayFile);
    if (host) content.append(make('p', t(supported('files.save') ? 'videoHelp' : 'unsupported')));
  }
  function play(encode = false, source = null) {
    const w = source?.work ?? activeWork(),
      pats = source?.patterns ?? activePatterns();
    const screen = canvas(720, 900),
      bar = make('div', null, 'progress');
    screen.className = 'player';
    modal(encode ? 'movie' : 'replay', screen, bar);
    const abort = new AbortController();
    let paused = false,
      speed = 1,
      resume;
    const end = () => {
      abort.abort();
      resume?.();
      pop.removeEventListener('close', onClose);
    };
    // A previous dialog can deliver its close event after the player opens.
    const onClose = () => {
      if (!pop.open) end();
    };
    pop.addEventListener('close', onClose);
    const timeline = RippleReplay.create(w, pats, screen);
    const next = async (index) => {
      if (abort.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      await timeline.paint(index);
      bar.style.transform = 'scaleX(' + (index + 1) / timeline.frames + ')';
    };
    const status = make('p', encode ? t('wait') : '');
    content.append(status);
    const controls = make('div', null, 'seg themes');
    if (!encode) {
      const toggle = button(
        '',
        () => {
          paused = !paused;
          toggle.textContent = t(paused ? 'play' : 'pauseReplay');
          if (!paused) resume?.();
        },
        '',
      );
      toggle.textContent = t('pauseReplay');
      toggle.id = 'toggle-play';
      const rate = button(
        '1×',
        () => {
          speed = speed === 2 ? 0.5 : speed === 0.5 ? 1 : 2;
          rate.textContent = speed + '×';
        },
        '',
      );
      rate.id = 'speed';
      rate.title = t('speed');
      controls.append(toggle, rate);
      content.append(controls);
    }
    async function playFrames() {
      for (let n = 0; n < timeline.frames; n++) {
        if (paused && !abort.signal.aborted) await new Promise((r) => (resume = r));
        const start = performance.now();
        await next(n);
        await new Promise((r) =>
          setTimeout(r, Math.max(0, 1000 / (timeline.fps * speed) - (performance.now() - start))),
        );
      }
    }
    async function recordFrames() {
      const blob = await RippleEncoder.encode(
        screen,
        timeline.frames,
        timeline.fps,
        next,
        abort.signal,
      );
      if (!abort.signal.aborted)
        download(blob, 'Ripple-' + w.kind + (blob.type.includes('mp4') ? '.mp4' : '.webm'));
    }
    const again = () => {
      end();
      play(false, source);
    };
    if (!encode && !host)
      row('movie', () => {
        end();
        play(true, source);
      });
    if (source && !encode)
      row('view', () => {
        end();
        pop.close();
        if (!archive && mode !== 'gallery') returnTo = mode;
        // Imported files always become independent copies. Their IDs are untrusted.
        archive = { work: { ...source.work, id: newId() }, patterns: source.patterns, copy: true };
        reveal();
      });
    if (host && supported('files.save')) {
      row('recipe', replayFile);
      content.append(make('p', t('videoHelp')));
    }
    (encode ? recordFrames() : playFrames())
      .then(() => {
        if (abort.signal.aborted) return;
        controls.remove();
        status.textContent = encode ? t('ok') : '';
        row('again', again);
      })
      .catch(() => {
        if (!abort.signal.aborted) status.textContent = t(encode ? 'videoFail' : 'bad');
      });
  }
  function share() {
    const label = make('label', t('allowRecipe')),
      check = make('input');
    check.type = 'checkbox';
    label.prepend(check);
    modal('share', make('p', t('chatHint')), label);
    row(
      'review',
      async () => {
        cardWork = structuredClone(activeWork());
        recipeConsent = check.checked;
        pop.close();
        try {
          const res = await host.ui.reviewContext();
          if (!res.ok) throw Error();
        } catch {
          cardWork = null;
          recipeConsent = false;
          notify('chatError');
        }
      },
      'button',
    );
  }
  function webp(c) {
    let image = c.toDataURL('image/webp', 0.84);
    if (!image.startsWith('data:image/webp') || image.length > 163000) {
      const small = canvas(210, Math.round((210 * c.height) / c.width));
      small.getContext('2d').drawImage(c, 0, 0, small.width, small.height);
      image = small.toDataURL('image/png');
    }
    return image;
  }
  async function items() {
    const selected = cardWork,
      include = recipeConsent;
    cardWork = null;
    recipeConsent = false;
    const prints = [];
    if (selected) prints.push(selected);
    else
      for (const row of await db.list(0, 4)) {
        try {
          prints.push(parse(await db.get(row.id)));
        } catch {
          /* An unreadable work must not hide other prints. */
        }
      }
    const result = [];
    let previewBytes = 0;
    for (const w of prints) {
      const item = {
        label: w.title,
        detail: typeName(w) + ' · ' + bathName(w.bath) + ' · ' + (Labels.lang ? 'zh' : 'en'),
        content: typeName(w) + ' · ' + w.title + '\n' + w.bath.colors.join(' '),
      };
      if (selected === w && include) item.content += '\nRipple/1 ' + JSON.stringify(w.bath);
      if (host.actions.thumbnailLimits?.maxPreviews >= 2) {
        const same = w.id === activeWork().id && mode === 'result';
        let pats;
        if (same) pats = activePatterns();
        else {
          const sim = await Recipe.build(w);
          pats = w.dips.map((p) => transfer(sim.canvas, p, w.bath, 440));
        }
        const images = (w.pair ? ['left', 'right'] : ['one']).map((v, i) => ({
          image: webp(output(w, pats, v, true)),
          selected: i === 0,
          label: v === 'one' ? typeName(w) : t(v),
        }));
        const bytes = images.reduce((sum, p) => sum + p.image.length, 0);
        if (
          images.every((p) => p.image.length < 137000) &&
          previewBytes + bytes <= host.actions.thumbnailLimits.totalPreviewURLBytes
        ) {
          item.previews = images;
          previewBytes += bytes;
        }
      }
      result.push(item);
    }
    return result.length ? { items: result } : { text: t('emptyHint') };
  }
  function context(ctx) {
    if (mode === 'result') $('remove').hidden = !archive || archive.copy || phone() || db.readOnly;
    const h = ctx.handoff;
    if (ctx.surface !== 'panel' || !h?.text || h.id === received || !work || locked) return;
    received = h.id;
    try {
      if (!h.snapshot?.items?.some((i) => i.content.endsWith('\nRipple/1 ' + h.text))) return;
      const bath = Recipe.parseBase(JSON.parse(h.text));
      const list = make('div', null, 'swatches');
      swatches(list, bath.colors);
      modal('remix', list, make('p', t('remixHint')));
      row(
        'remix',
        () => {
          pop.close();
          stopDip();
          priorPrint = null;
          archive = null;
          patterns = [];
          mode = 'paint';
          changeBath(bath);
        },
        'button',
      );
    } catch {
      notify('bad');
    }
  }
  function bind() {
    $('choose').onclick = $('blank').onclick = $('kind').onclick = choose;
    $('more').onclick = paletteDialog;
    $('clear').onclick = clearBath;
    $('undo').onclick = () => step(past, future);
    $('redo').onclick = () => step(future, past);
    tools.forEach((id, i) => ($(id).onclick = () => selectTool(i)));
    $('today').onclick = rituals.today;
    $('season').onclick = rituals.seasonal;
    $('duet').onclick = rituals.romance;
    $('serial').onclick = $('insight').onclick = () => rituals.story(activeWork(), activePatterns());
    $('skip').onclick = stopLift;
    document.addEventListener('pointerdown', () => stopLift(), { capture: true });
    document.addEventListener(
      'keydown',
      (e) => {
        if (lift && e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          stopLift();
        }
        if (lift) stopLift();
      },
      true,
    );
    $('help').onclick = help;
    $('sound').onclick = soundSwitch;
    $('dip').onclick = () => startDip();
    $('redoDip').onclick = () => {
      if (!archive) {
        if (work.id === lastId) startDip();
        else {
          modal('redoDip', make('p', t('redipHint')));
          if (!db.readOnly)
            row(
              'keepRedip',
              () => {
                pop.close();
                collect(() => startDip());
              },
              'button',
            );
          row('redoDip', () => {
            pop.close();
            startDip();
          });
          row('cancel', () => pop.close());
        }
        return;
      }
      const source = archive.work;
      confirmBox('retry', 'remixHint', async () => {
        locked = true;
        notify('opening', 0);
        try {
          notify('');
          const original = await restorePrint(source);
          if (!original) return;
          work = { ...source, created: Date.now(), id: newId(), dips: [] };
          archive = null;
          engine = original;
          lastId = '';
          past = [];
          future = [];
          patterns = [];
          spent = Recipe.logSize(work.ops);
          ink = 0;
          tool = 0;
          mode = 'paint';
          fit();
          paint();
          ui();
          notify('');
        } catch {
          notify('loadError');
        } finally {
          locked = false;
          saveDraft();
        }
      });
    };
    $('back').onclick = leaveDip;
    $('scale').oninput = () => position(dip.x, dip.y);
    $('scale').onchange = () => saveDraft();
    $('restart').onclick = () => {
      progress = turn = 0;
      centerBath();
      position(dip.x, dip.y);
      say(t('tip3'), 0);
      saveDraft();
    };
    $('conflict').onclick = () =>
      confirmBox('conflict', 'conflictText', () => saveDraft(true), 'overwrite');
    $('remount').onclick = () =>
      activeWork().pair
        ? poster()
        : RippleStudio.remount({
            work: activeWork(),
            patterns: activePatterns(),
            ui: dialogUI,
            apply: (kind) => {
              pop.close();
              const w = activeWork();
              if (w.kind === kind) return;
              w.kind = kind;
              if (!w.manualTitle) w.title = describe(w).title;
              w.id = newId();
              w.created = Date.now();
              if (archive) archive.copy = true;
              else saveDraft();
              view = 'one';
              ui();
              ping();
            },
          });
    $('edit').onclick = leaveResult;
    $('label').onclick = $('sign').onclick = sign;
    $('save').onclick = exportMenu;
    $('collect').onclick = () => collect();
    $('twin').onclick = () => {
      if (stroke) return;
      if (!work.pair) soloKind = work.kind;
      if (work.pair && work.duet) {
        work.stamps = ['', ''];
        delete work.duet;
      }
      work.kind = work.pair ? soloKind : 'fan';
      work.pair = !work.pair;
      ui();
      saveDraft();
      ping();
      say(work.pair ? t('duetTip') : t(work.kind));
    };
    $('gallery').onclick = () => (archive?.copy ? leaveResult() : browse());
    $('leave').onclick = leaveGallery;
    $('prev').onclick = () => browse(galleryPage - 1);
    $('next').onclick = () => browse(galleryPage + 1);
    $('remove').onclick = remove;
    $('share').onclick = share;
    $('replay').onclick = () => play();
    if (host) host.actions.register('prints.list', items);
    let cursor;
    pool.onkeydown = (e) => {
      if (mode !== 'paint') return;
      const { x, y, w, h } = bounds();
      cursor ??= [Math.round(pool.width / 2), Math.round(pool.height / 2)];
      const dx = +(e.key === 'ArrowRight') - +(e.key === 'ArrowLeft'),
        dy = +(e.key === 'ArrowDown') - +(e.key === 'ArrowUp');
      if (!dx && !dy && ![' ', 'Enter'].includes(e.key)) return;
      e.preventDefault();
      const old = cursor;
      cursor = [
        clamp(cursor[0] + dx * 28, Math.ceil(x), Math.floor(x + w - 1)),
        clamp(cursor[1] + dy * 28, Math.ceil(y), Math.floor(y + h - 1)),
      ];
      if ((!dx && !dy) || (tool && e.shiftKey)) {
        begin(...old, 'key');
        line(...cursor);
        finish();
      }
      pen.clearRect(0, 0, mask.width, mask.height);
      pen.beginPath();
      pen.arc(...cursor, 14, 0, Math.PI * 2);
      pen.lineWidth = 3;
      pen.strokeStyle = '#fff';
      pen.stroke();
    };
    pool.onblur = () => {
      if (mode === 'paint') pen.clearRect(0, 0, mask.width, mask.height);
    };
    document.addEventListener('keydown', (e) => {
      if (pop.open || locked) return;
      if (mode === 'paint' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) step(future, past);
        else step(past, future);
      }
      if (e.key === 'Escape') {
        if (mode === 'dip') leaveDip();
        else if (mode === 'result') leaveResult();
        else if (mode === 'gallery') leaveGallery();
      }
      if (mode === 'dip' && e.target !== $('scale')) {
        if (!progress && !auto && !grip && e.target === pool && e.key.startsWith('Arrow')) {
          e.preventDefault();
          position(
            dip.x + 20 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')),
            dip.y + 20 * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')),
          );
          saveDraft();
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          angleKey = e.key === 'ArrowLeft' ? -1 : 1;
          if (!auto && !grip) runDip();
        }
        if (!e.repeat && e.key === ' ' && e.target.tagName !== 'BUTTON') {
          e.preventDefault();
          runDip();
        }
      }
    });
    document.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') angleKey = 0;
    });
    window.addEventListener('resize', () => {
      if (mode === 'dip') {
        if (!progress) position(dip.x, dip.y);
        else {
          fitDip();
          drawDip(true);
        }
      }
      if (mode === 'result') display();
    });
    window.addEventListener('blur', () => {
      angleKey = 0;
      if (mode === 'dip' && (grip || auto)) pauseDip();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (stroke) finish();
        if (mode === 'dip' && (grip || auto)) pauseDip();
        else if (inMotion) saveDraft();
      } else if (mode === 'paint') ui();
    });
    setInterval(() => {
      if (mode === 'paint' && !document.hidden) {
        calendarUI();
      }
    }, 60000);
  }
  async function start() {
    document.querySelector('main').inert = true;
    Labels.apply();
    say(t('opening'), 0);
    locked = true;
    let data;
    try {
      await db.init();
      if (db.temporary) notify('temporary', 6000);
      if (db.autoSave) data = await db.getDraft();
      if (data) {
        work = parse(data.work, true);
        Labels.apply(data.lang);
        if (kinds.includes(data.soloKind)) soloKind = data.soloKind;
        sound = data.sound !== false;
        ink = clamp(data.ink | 0, 0, work.bath.colors.length - 1);
        tool = clamp(data.tool | 0, 0, 2);
        lastId = data.lastId === work.id ? work.id : '';
        engine = await Recipe.build(work);
        spent = Recipe.logSize(work.ops);
      }
    } catch {
      notify(db.readOnly ? 'noStorage' : 'draftError', 6500);
      work = data = null;
    }
    if (!host) {
      document.addEventListener('dragover', (e) => e.preventDefault());
      document.addEventListener('drop', (e) => {
        e.preventDefault();
        if (!pop.open && !locked && mode !== 'dip' && !stroke) openFile(e.dataTransfer?.files?.[0]);
      });
      const media = matchMedia('(prefers-color-scheme: dark)');
      const setTheme = () =>
        (document.documentElement.dataset.coveTheme = media.matches ? 'dark' : 'light');
      setTheme();
      media.addEventListener('change', setTheme);
    }
    if (!work) {
      const portrait = pool.clientHeight > pool.clientWidth;
      const bath = portrait ? base(0, 700, 980) : base(0, 1000, 680);
      bath.seed = 51;
      work = fresh(bath);
      engine = create(bath);
    }
    locked = false;
    fit();
    paint();
    bind();
    ui();
    document.querySelector('main').inert = false;
    if (work.dips.length === (work.pair ? 2 : 1)) {
      patterns = work.dips.map((p) => transfer(engine.canvas, p, work.bath));
      reveal();
    } else if (work.dips.length || data?.stage) {
      const stage = restoreStage(data?.stage);
      if (stage || work.dips.length) startDip(!!work.dips.length, stage);
      else say(t('recovered'));
    } else {
      say(t(data ? 'recovered' : 'start'));
      if (data) wake();
    }
    if (host) {
      context(host.ui.getContext());
      host.ui.onContextChange(context);
    }
  }
  start().catch(() => notify('loadError', 0));
})();
